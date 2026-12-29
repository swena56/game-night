import { describe, expect, it } from 'vitest';
import { bountyLabel, evaluateBounty, rollFloorBounty } from '../src/core/bounty';
import { getHeroAttackDelay } from '../src/core/combat';
import { createEnemyFromTemplate, createItemFromTemplate, getWeaponDamageRange } from '../src/core/content';
import { CoopEngine } from '../src/core/coopEngine';
import { GameEngine } from '../src/core/engine';
import { getTile, hasLineOfSight } from '../src/core/fov';
import { generateFloor } from '../src/core/dungeon';
import { hashSeed } from '../src/core/rng';
import { TileType, type Item } from '../src/core/types';
import { gearTrial, upgradePreview } from '../src/ui/upgradePreview';

/** A run standing in an empty, plain 15x15 hall. */
function hall(): GameEngine {
  const eng = new GameEngine({ seed: 'last-requests', heroClass: 'mage', difficulty: 'normal', maxDepth: 25 });
  eng.skipStartBoon();
  const f = eng.getFloor();
  f.enemies = [];
  f.groundItems = [];
  for (const t of f.tiles) if (t.type !== TileType.Void) t.type = TileType.Wall;
  for (let y = 3; y < 18; y++) for (let x = 3; x < 18; x++) Object.assign(getTile(f, x, y)!, { type: TileType.Floor, trap: undefined, explored: true });
  Object.assign(eng.state.hero, { x: 10, y: 10, hp: 200, maxHp: 200 });
  eng.recomputeFOV();
  return eng;
}
const give = (eng: GameEngine, tpl: string, extra: Partial<Item> = {}) => {
  const item = { ...createItemFromTemplate(tpl, `t_${tpl}`, { identified: true }), ...extra } as Item;
  eng.state.hero.inventory.push(item);
  return item;
};
const add = (eng: GameEngine, kind: Parameters<typeof createEnemyFromTemplate>[0], x: number, y: number) => {
  const e = createEnemyFromTemplate(kind, `${kind}_${x}_${y}`, x, y, 'normal');
  e.aiState = 'hunting';
  eng.getFloor().enemies.push(e);
  (eng as unknown as { scheduler: { add(id: string, at: number): void } }).scheduler.add(e.id, eng.state.time + 1);
  return e;
};
const said = (eng: { state: { log: { text: string }[] } }) => eng.state.log.map((l) => l.text).join('\n');

describe('#2610 stillglass ward', () => {
  it('stops lines both ways, refuses your own shot without spending it, and runs out', () => {
    const eng = hall();
    const f = eng.getFloor();
    const ward = give(eng, 'stillglass_ward');
    const knife = give(eng, 'throwing_knife', { quantity: 3 });
    expect(hasLineOfSight(f, 10, 10, 15, 10)).toBe(true);
    expect(eng.useItem(ward.id)).toBe(true);
    expect(eng.state.hero.inventory.some((i) => i.templateId === 'stillglass_ward')).toBe(false);
    expect(hasLineOfSight(f, 10, 10, 15, 10)).toBe(false);
    expect(hasLineOfSight(f, 15, 10, 10, 10)).toBe(false);
    const turn = eng.state.turn;
    expect(eng.throwItem(knife.id, 15, 10)).toBe(false);
    expect([knife.quantity, eng.state.turn]).toEqual([3, turn]);
    expect(said(eng)).toMatch(/stillglass stops that/);
    for (let i = 0; i < 9; i++) eng.waitTurn();
    expect(hasLineOfSight(f, 10, 10, 15, 10)).toBe(true);
    expect(eng.throwItem(knife.id, 15, 10)).toBe(true);
  });
});

describe('#2619 lampblack salt', () => {
  it('burns charges for oil at the stated rate, and costs nothing when it cannot', () => {
    const eng = hall();
    const h = eng.state.hero;
    for (const i of h.inventory) if (i.charges) i.charges = 0;
    if (h.equipment.weapon?.charges) h.equipment.weapon.charges = 0;
    const salt = give(eng, 'lampblack_salt');
    h.torchFuel = 100;
    eng.useItem(salt.id);
    expect(h.inventory.some((i) => i.id === salt.id)).toBe(true);
    const wand = give(eng, 'wand_frost', { charges: 2, maxCharges: 3 });
    eng.useItem(salt.id);
    expect(wand.charges).toBe(0);
    expect(h.torchFuel).toBeGreaterThan(240);
    expect(h.torchFuel).toBeLessThanOrEqual(250);
    expect(h.inventory.some((i) => i.id === salt.id)).toBe(false);
  });
});

describe('#2627 floor bounties for explorers', () => {
  it('both turn up, survey counts rooms, and one sprung trap ends the other', () => {
    const seen = new Set<string>();
    const eng = hall();
    for (let s = 0; s < 40; s++) {
      const f = generateFloor(4, hashSeed(`B${s}`), 'normal', () => `b${s}_${Math.random()}`);
      const b = rollFloorBounty(`B${s}`, f, eng.state.hero, 0)!;
      seen.add(b.kind);
      if (b.kind === 'survey') {
        expect(evaluateBounty(b, f, eng.state.hero, 1)).toBe('active');
        expect(bountyLabel(b)).toMatch(/0\/\d+ rooms|1\/\d+ rooms/);
        for (const t of f.tiles) t.explored = true;
        expect(evaluateBounty(b, f, eng.state.hero, 1)).toBe('done');
      } else if (b.kind === 'unsprung') {
        expect(evaluateBounty(b, f, eng.state.hero, 1)).toBe('active');
        expect(evaluateBounty(b, f, eng.state.hero, 1, true)).toBe('done');
        f.tiles.find((t) => t.type === TileType.TrapHidden || t.type === TileType.TrapRevealed)!.type = TileType.TrapTriggered;
        expect(evaluateBounty(b, f, eng.state.hero, 1, true)).toBe('failed');
      }
    }
    expect([...seen]).toEqual(expect.arrayContaining(['survey', 'unsprung']));
  }, 30000);
});

describe('#2609 rivals and #2608 thieves', () => {
  it('the survivor of a clash is stronger', () => {
    const eng = hall();
    const gnoll = add(eng, 'gnoll', 15, 10);
    const guard = add(eng, 'prison_guard', 16, 10);
    guard.hp = 1;
    guard.dr = 0;
    const was = { hp: gnoll.maxHp, dmg: gnoll.maxDmg };
    for (let i = 0; i < 6 && guard.hp > 0; i++) eng.waitTurn();
    expect(guard.hp).toBeLessThanOrEqual(0);
    expect(gnoll.maxHp).toBeGreaterThan(was.hp);
    expect(gnoll.maxDmg).toBe(was.dmg + 1);
  });

  it('a thief with goods runs for stairs you know, says so, and takes them down', () => {
    const eng = hall();
    const f = eng.getFloor();
    getTile(f, 17, 17)!.type = TileType.StairsDown;
    f.exit = { x: 17, y: 17 };
    const thief = add(eng, 'scavenger', 14, 14);
    thief.carriedItems = [createItemFromTemplate('potion_haste', 'loot', { identified: true })];
    for (let i = 0; i < 12 && f.enemies.length; i++) eng.waitTurn();
    expect(f.enemies).toHaveLength(0);
    expect(said(eng)).toMatch(/making for the stairs/);
    expect(said(eng)).toMatch(/gone down the stairs with/);
    expect(f.groundItems).toHaveLength(0);
  });
});

describe('#2620 and #2613 before you commit', () => {
  it('the upgrade preview matches what the upgrade then does', () => {
    const eng = hall();
    const h = eng.state.hero;
    const axe = createItemFromTemplate('hand_axe', 'axe', { identified: true });
    h.equipment.weapon = axe;
    const text = upgradePreview(h, axe).join(' ');
    const slow = getHeroAttackDelay(h).toFixed(2);
    axe.level += 1;
    const r = getWeaponDamageRange(axe);
    expect(text).toContain(`→ ${r.min}–${r.max}`);
    const now = getHeroAttackDelay(h).toFixed(2);
    if (now !== slow) expect(text).toContain(`${slow} → ${now}`);
  });

  it('a trial changes nothing worn', () => {
    const eng = hall();
    const h = eng.state.hero;
    const worn = h.equipment.weapon;
    const rows = gearTrial(h, createItemFromTemplate('hand_axe', 'axe', { identified: true }));
    expect(rows.length).toBeGreaterThan(0);
    expect(h.equipment.weapon).toBe(worn);
  });
});

describe('co-op follows the same ward rule', () => {
  it('refuses a throw across the ring with a reason', () => {
    const eng = new CoopEngine('WARD', { maxPlayers: 4, difficulty: 'normal', seed: 'WARD', maxDepth: 25, isPublic: false, roomName: 'w' } as ConstructorParameters<typeof CoopEngine>[1], [
      { playerId: 'a', name: 'A', heroClass: 'warrior' }, { playerId: 'b', name: 'B', heroClass: 'mage' },
    ] as ConstructorParameters<typeof CoopEngine>[2]);
    const f = eng.getFloor();
    f.enemies = [];
    eng.recomputeAllFOV();
    eng.updateTurnMode();
    const h = eng.state.heroes.a;
    const dir = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([dx, dy]) => getTile(f, h.x + dx, h.y + dy)?.type === TileType.Floor)!;
    getTile(f, h.x + dir[0], h.y + dir[1])!.ward = 5;
    const knife = { ...createItemFromTemplate('throwing_knife', 'k', { identified: true }), quantity: 2 } as Item;
    h.inventory.push(knife);
    const res = eng.handlePlayerCommand('a', { type: 'throw_item', itemId: 'k', tx: h.x + dir[0] * 2, ty: h.y + dir[1] * 2 });
    expect(res.error ?? '').toMatch(/stillglass/);
    expect(knife.quantity).toBe(2);
  });
});
