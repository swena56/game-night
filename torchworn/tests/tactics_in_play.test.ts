import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { CoopEngine } from '../src/core/coopEngine';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { kickOutcome } from '../src/core/combatTactics';
import { resolveEnemyAttack } from '../src/core/combat';
import { hasLineOfSight } from '../src/core/fov';
import { applyStatus, hasStatus } from '../src/core/status';
import { SeededRNG } from '../src/core/rng';
import { TileType, type DungeonFloor, type Enemy } from '../src/core/types';
import { isValidCommand } from '../server/roomManager';

/** A walled 11×7 room around the hero with nothing else in it. */
function arena(seed = 'TACTICS'): { eng: GameEngine; floor: DungeonFloor; set: (x: number, y: number, t: TileType) => void } {
  const eng = new GameEngine({ heroClass: 'mage', seed, difficulty: 'normal', maxDepth: 25 });
  const floor = eng.getFloor();
  floor.enemies = [];
  floor.groundItems = [];
  floor.chests = [];
  const set = (x: number, y: number, t: TileType) => {
    const c = floor.tiles[y * floor.width + x];
    c.type = t;
    c.trap = undefined;
    c.fire = 0;
  };
  for (let y = 1; y <= 9; y++) for (let x = 1; x <= 13; x++) set(x, y, x === 1 || y === 1 || x === 13 || y === 9 ? TileType.Wall : TileType.Floor);
  eng.state.hero.x = 5;
  eng.state.hero.y = 5;
  eng.state.boonOffer = undefined;
  eng.recomputeFOV();
  return { eng, floor, set };
}
function foe(eng: GameEngine, floor: DungeonFloor, kind: Parameters<typeof createEnemyFromTemplate>[0], x: number, y: number): Enemy {
  const e = createEnemyFromTemplate(kind, `foe-${x}-${y}`, x, y, 'normal');
  e.aiState = 'hunting';
  e.alerted = true;
  floor.enemies.push(e);
  (eng as unknown as { scheduler: { add: (id: string, t: number) => void } }).scheduler.add(e.id, eng.state.time);
  return e;
}

describe('door ajar (#2599)', () => {
  it('a shut door stops a throw, an ajar one lets it through and shows only the straight lane', () => {
    const { eng, floor, set } = arena();
    for (let y = 2; y <= 8; y++) set(7, y, TileType.Wall);
    set(7, 5, TileType.DoorClosed);
    eng.state.hero.x = 6;
    eng.recomputeFOV();
    const e = foe(eng, floor, 'golem', 10, 5);
    e.aiState = 'sleeping';
    const throwOne = () => {
      const knife = createItemFromTemplate('throwing_knife', `k${Math.random()}`, { identified: true });
      eng.state.hero.inventory.push(knife);
      eng.throwItem(knife.id, 10, 5);
      return floor.groundItems.pop()?.x ?? (e.hp < e.maxHp ? 10 : -1);
    };
    expect(hasLineOfSight(floor, 6, 5, 10, 5)).toBe(false);
    expect(throwOne()).toBe(6);
    expect(eng.toggleDoorAjar(7, 5)).toBe(true);
    expect(hasLineOfSight(floor, 6, 5, 10, 5)).toBe(true);
    expect(hasLineOfSight(floor, 6, 4, 10, 6)).toBe(false);
    expect(floor.tiles[5 * floor.width + 9].visible).toBe(true);
    expect(floor.tiles[3 * floor.width + 10].visible).toBe(false);
    expect(throwOne()).toBeGreaterThanOrEqual(8);
  });
});

describe('brace (#2593)', () => {
  it('softens one blow from the front, not from behind, and runs out', () => {
    const { eng, floor } = arena();
    const hero = eng.state.hero;
    hero.defenseSkill = -100;
    hero.equipment.armor = null;
    const front = foe(eng, floor, 'golem', 6, 5);
    const back = foe(eng, floor, 'golem', 4, 5);
    const hit = (e: Enemy) => {
      for (let i = 0; i < 40; i++) {
        const o = resolveEnemyAttack(e, hero, new SeededRNG(900 + i), { noGraze: true });
        if (o.hit) return o.damage;
      }
      return -1;
    };
    const plain = hit(front);
    hero.facingX = 1;
    hero.facingY = 0;
    applyStatus(hero.statuses, 'braced', 2, 1);
    expect(hit(back)).toBe(plain);
    expect(hasStatus(hero.statuses, 'braced')).toBe(true);
    expect(hit(front)).toBe(Math.round(plain * 0.55));
    expect(hasStatus(hero.statuses, 'braced')).toBe(false);
  });
  it('costs a turn and needs a foe in sight', () => {
    const { eng, floor } = arena();
    const t = eng.state.turn;
    expect(eng.brace()).toBe(false);
    expect(eng.state.turn).toBe(t);
    foe(eng, floor, 'rat', 8, 5);
    expect(eng.brace()).toBe(true);
    expect(eng.state.turn).toBeGreaterThan(t);
  });
});

describe('kick preview (#2592) matches the kick', () => {
  it.each([
    ['wall', TileType.Wall],
    ['chasm', TileType.Chasm],
    ['lava', TileType.Lava],
    ['open', TileType.Floor],
  ] as const)('%s', (kind, tile) => {
    const { eng, floor, set } = arena();
    set(7, 5, tile);
    const e = foe(eng, floor, 'gnoll', 6, 5);
    e.hp = e.maxHp = 200;
    e.moveSpeed = 0.01;
    applyStatus(e.statuses, 'paralysis', 5, 1);
    const out = kickOutcome(floor, 5, 5, e);
    expect(out.kind).toBe(kind);
    eng.kickAt(6, 5);
    expect({ x: e.x, y: e.y }).toEqual({ x: out.x, y: out.y });
  });
});

describe('foes that can be read', () => {
  it('a charge that hits stone cracks the charger (#2606)', () => {
    const { eng, floor } = arena();
    const hero = eng.state.hero;
    hero.x = 11;
    const e = foe(eng, floor, 'gnoll', 9, 5);
    e.windup = { moveId: 'gnoll', tiles: [{ x: 10, y: 5 }, { x: 11, y: 5 }, { x: 12, y: 5 }], fromX: 9, fromY: 5, threatenedHeroIds: [] };
    hero.x = 11;
    hero.y = 2;
    eng.waitTurn();
    expect(e.x).toBe(12);
    expect(hasStatus(e.statuses, 'sundered')).toBe(true);
  });
  it('an Echo elite holds still the turn after a wait and strikes after a strike (#2607)', () => {
    const { eng, floor } = arena();
    const hero = eng.state.hero;
    hero.maxHp = hero.hp = 500;
    const e = foe(eng, floor, 'gnoll', 6, 5);
    e.hp = e.maxHp = 500;
    e.eliteAffix = 'echo';
    e.moveCooldown = 99;
    let swings = 0;
    eng.events.subscribe((ev) => { if (ev.type === 'attack' && ev.attackerId === e.id) swings++; });
    eng.waitTurn(); // primes the echo
    swings = 0;
    for (let i = 0; i < 4; i++) eng.waitTurn();
    expect(swings).toBe(0);
    for (let i = 0; i < 4; i++) eng.moveOrAct(1, 0);
    expect(swings).toBeGreaterThan(0);
  });
});

describe('preparations (#2603, #2604)', () => {
  it('are offered once on a boss floor and on entering a region, and outlast a stat recalculation', () => {
    const { eng } = arena('PREP');
    const goDown = () => {
      const f = eng.getFloor();
      f.bossDefeated = true;
      eng.state.hero.x = f.exit.x;
      eng.state.hero.y = f.exit.y;
      f.tiles[f.exit.y * f.width + f.exit.x].type = TileType.StairsDown;
      f.enemies = [];
      expect(eng.useStairs()).toBe(true);
    };
    for (let d = 1; d < 5; d++) goDown();
    expect(eng.state.hero.prepOffer?.kind).toBe('antechamber');
    eng.state.hero.hp = 5;
    expect(eng.choosePrep('nonsense')).toBe(false);
    expect(eng.choosePrep('heal')).toBe(true);
    expect(eng.state.hero.hp).toBeGreaterThan(5);
    expect(eng.choosePrep('ward')).toBe(false);
    goDown();
    expect(eng.state.hero.prepOffer).toMatchObject({ kind: 'region', region: 'prison' });
    const max = eng.state.hero.maxHp;
    eng.choosePrep('defense');
    const armor = eng.state.hero.equipment.armor;
    if (armor) eng.unequipSlot('armor');
    expect(eng.state.hero.maxHp).toBe(max + 4);
  });
});

describe('co-op has the same tools', () => {
  it('accepts the commands off the wire and resolves them', () => {
    expect(isValidCommand({ type: 'crack_door', x: 3, y: 4 })).toBe(true);
    expect(isValidCommand({ type: 'choose_prep', choice: 'x'.repeat(200) })).toBe(false);
    const eng = new CoopEngine('PREP', { seed: 'COOPTAC', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'T' }, [
      { playerId: 'p1', name: 'Ann', heroClass: 'warrior' },
      { playerId: 'p2', name: 'Bo', heroClass: 'mage' },
    ]);
    const floor = eng.getFloor();
    const h = eng.state.heroes.p1;
    floor.enemies = [];
    for (const [dx, t] of [[1, TileType.DoorClosed], [-1, TileType.Floor]] as const) floor.tiles[h.y * floor.width + h.x + dx].type = t;
    eng.state.heroes.p2.x = h.x - 1;
    eng.state.heroes.p2.y = h.y;
    const cmd = { type: 'crack_door', x: h.x + 1, y: h.y } as const;
    expect(isValidCommand(cmd)).toBe(true);
    eng.handlePlayerCommand('p1', cmd);
    expect(floor.tiles[h.y * floor.width + h.x + 1].ajar).toBe(true);
    h.prepOffer = { kind: 'antechamber', depth: 5 };
    h.shield = 0;
    eng.handlePlayerCommand('p1', { type: 'choose_prep', choice: 'ward' });
    expect(h.shield).toBe(12);
    expect(h.prepOffer).toBeUndefined();
  });
});
