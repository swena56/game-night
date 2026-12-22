import { describe, expect, it } from 'vitest';
import { isValidCommand } from '../server/roomManager';
import { breachTargets, TWIN_CHANCE } from '../src/core/actions/party';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { CoopEngine } from '../src/core/coopEngine';
import type { PlayerCommand } from '../src/core/coopTypes';
import { generateFloor } from '../src/core/dungeon';
import { getTile } from '../src/core/fov';
import { findPath } from '../src/core/pathfinding';
import { TileType, type DungeonFloor } from '../src/core/types';
import { inspectFloor } from '../src/sim/floorValidator';

const party = (n = 2) =>
  new CoopEngine('TEAM', { seed: 'TEAMWORK', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'T' },
    [{ playerId: 'p1', name: 'Ann', heroClass: 'warrior' as const }, { playerId: 'p2', name: 'Bo', heroClass: 'mage' as const }, { playerId: 'p3', name: 'Cy', heroClass: 'rogue' as const }].slice(0, n));

/** An open hall: a wall with a door across the middle, the party on the left. */
function hall(eng: CoopEngine) {
  const f = eng.getFloor();
  f.enemies = [];
  f.groundItems = [];
  f.chests = [];
  f.barrels = [];
  f.explorer = undefined;
  for (let y = 1; y < f.height - 1; y++) for (let x = 1; x < f.width - 1; x++) {
    const t = getTile(f, x, y)!;
    t.type = x > 3 && x < 20 && y > 3 && y < 12 ? TileType.Floor : TileType.Wall;
    t.trap = undefined;
    if (x === 11) t.type = y === 7 ? TileType.DoorClosed : TileType.Wall;
  }
  const put = (id: string, x: number, y: number) => Object.assign(eng.state.heroes[id], { x, y });
  put('p1', 8, 7);
  put('p2', 9, 7);
  if (eng.state.heroes.p3) put('p3', 8, 8);
  return f;
}
function foe(eng: CoopEngine, x: number, y: number) {
  const e = createEnemyFromTemplate('rat', `foe${x}${y}`, x, y, 'normal');
  e.hp = e.maxHp = 500;
  e.minDmg = e.maxDmg = 0;
  eng.getFloor().enemies.push(e);
  (eng as unknown as { scheduler: { add: (id: string, t: number) => void } }).scheduler.add(e.id, eng.state.time + 0.5);
  return e;
}
function fight(eng: CoopEngine) {
  const e = foe(eng, 6, 7);
  e.aiState = 'hunting';
  eng.recomputeAllFOV();
  eng.updateTurnMode();
  expect(eng.state.turnMode).toBe('combat');
  return e;
}
const send = (eng: CoopEngine, id: string, cmd: PlayerCommand) => {
  expect(isValidCommand(cmd), cmd.type).toBe(true);
  return eng.handlePlayerCommand(id, cmd);
};
const said = (eng: CoopEngine) => eng.state.log.map((l) => l.text).join('\n');
const pos = (eng: CoopEngine, id: string) => [eng.state.heroes[id].x, eng.state.heroes[id].y];

describe('the server lets every merchant service through', () => {
  it.each(['temper', 'enchant', 'identify', 'uncurse', 'restock', 'hold', 'scout', 'bargain'])('%s', (service) => {
    expect(isValidCommand({ type: 'shop_service', service, price: 10 })).toBe(true);
  });
  it('and nothing else', () => expect(isValidCommand({ type: 'shop_service', service: 'steal', price: 0 })).toBe(false));
});

describe('quick slots', () => {
  it('a pin is kept by the server and moves rather than doubles', () => {
    const eng = party();
    const h = eng.state.heroes.p1;
    const id = h.inventory[0].id;
    send(eng, 'p1', { type: 'set_quickslot', index: 2, itemId: id });
    expect(h.quickslots[2]).toBe(id);
    send(eng, 'p1', { type: 'set_quickslot', index: 0, itemId: id });
    expect(h.quickslots.filter((q) => q === id)).toHaveLength(1);
    expect(send(eng, 'p1', { type: 'set_quickslot', index: 1, itemId: 'nope' }).ok).toBe(false);
  });
});

describe('#2631 trading places in a fight', () => {
  it('happens only when both agree', () => {
    const eng = party();
    hall(eng);
    fight(eng);
    send(eng, 'p1', { type: 'party_ask', kind: 'swap', targetHeroId: 'p2' });
    expect([pos(eng, 'p1'), pos(eng, 'p2')]).toEqual([[8, 7], [9, 7]]);
    send(eng, 'p2', { type: 'party_answer', targetHeroId: 'p1', yes: false });
    expect(eng.state.offers).toEqual([]);
    expect(send(eng, 'p2', { type: 'party_answer', targetHeroId: 'p1', yes: true }).ok).toBe(false);
    send(eng, 'p1', { type: 'party_ask', kind: 'swap', targetHeroId: 'p2' });
    expect(send(eng, 'p2', { type: 'party_answer', targetHeroId: 'p1', yes: true }).ok).toBe(true);
    expect([pos(eng, 'p1'), pos(eng, 'p2')]).toEqual([[9, 7], [8, 7]]);
  });
});

describe('#2632 giving a turn away', () => {
  it('the friend acts twice before the foe acts again, once per fight', () => {
    const eng = party();
    hall(eng);
    fight(eng);
    send(eng, 'p1', { type: 'hand_turn', targetHeroId: 'p2' });
    send(eng, 'p2', { type: 'wait' });
    expect(eng.getEligibleHeroIds()).toEqual(['p2']);
    send(eng, 'p2', { type: 'wait' });
    expect(eng.getEligibleHeroIds().sort()).toEqual(['p1', 'p2']);
    send(eng, 'p1', { type: 'hand_turn', targetHeroId: 'p2' });
    send(eng, 'p2', { type: 'wait' });
    expect(said(eng)).toMatch(/already given a turn away this fight/);
    expect(eng.getEligibleHeroIds()).toHaveLength(2);
  });
});

describe('#2633 breach', () => {
  it('needs two, staggers what is behind the door, and keeps the order they got ready in', () => {
    const eng = party();
    const f = hall(eng);
    Object.assign(eng.state.heroes.p1, { x: 10, y: 6 });
    Object.assign(eng.state.heroes.p2, { x: 10, y: 7 });
    const inside = foe(eng, 14, 7);
    inside.aiState = 'sleeping';
    eng.recomputeAllFOV();
    eng.updateTurnMode();
    send(eng, 'p2', { type: 'breach', x: 11, y: 7 });
    expect(getTile(f, 11, 7)!.type).toBe(TileType.DoorClosed);
    send(eng, 'p1', { type: 'breach', x: 11, y: 7 });
    expect(getTile(f, 11, 7)!.type).toBe(TileType.DoorOpen);
    expect(inside.statuses.some((s) => s.kind === 'paralysis' && s.source === 'stagger')).toBe(true);
    expect(eng.state.breach!.ready).toEqual(['p2', 'p1']);
    expect(said(eng)).toMatch(/Order: Bo, then Ann/);
    expect(eng.state.turnMode).toBe('combat');
  });
  it('catches nobody on your own side of the door', () => {
    const eng = party();
    const f = hall(eng);
    foe(eng, 6, 7);
    expect(breachTargets(f, { x: 11, y: 7 }, { x: 10, y: 7 })).toEqual([]);
  });
});

describe('#2634 twin levers', () => {
  const floors: DungeonFloor[] = [];
  let n = 0;
  for (let s = 0; s < 40; s++) floors.push(generateFloor(4 + (s % 3) * 4, 31 + s * 7919, 'normal', () => `t${n++}`, 25, false, 2));
  const twins = floors.filter((f) => f.twin);
  it('are on some party floors, a real walk apart, and never alone', () => {
    expect(twins.length).toBeGreaterThan(3);
    expect(twins.length).toBeLessThan(floors.length * TWIN_CHANCE * 2);
    for (const f of twins) {
      const t = f.twin!;
      for (const p of [t.a, t.b]) expect(findPath(f, t.meet.x, t.meet.y, p.x, p.y).length).toBeGreaterThanOrEqual(5);
      expect(inspectFloor(f, 25, 2).filter((i) => !i.rule.startsWith('warn:'))).toEqual([]);
    }
    for (let s = 0; s < 10; s++) expect(generateFloor(4, 31 + s * 7919, 'normal', () => `u${n++}`).twin).toBeUndefined();
  });
  it('take two different heroes', () => {
    const eng = party();
    const f = structuredClone(twins[0]);
    f.enemies = [];
    f.depth = 1;
    eng.state.floors[1] = f;
    const t = f.twin!;
    const pull = (id: string, p: { x: number; y: number }) => {
      const s = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([dx, dy]) => getTile(f, p.x + dx, p.y + dy)!.type === TileType.Floor)!;
      Object.assign(eng.state.heroes[id], { x: p.x + s[0], y: p.y + s[1] });
      send(eng, id, { type: 'move', dx: -s[0], dy: -s[1] });
    };
    const other = eng.state.heroes.p2;
    Object.assign(other, { x: t.meet.x, y: t.meet.y });
    eng.recomputeAllFOV();
    eng.updateTurnMode();
    pull('p1', t.a);
    pull('p1', t.b);
    expect(t.done).toBeFalsy();
    pull('p2', t.b);
    expect(t.done).toBe(true);
    expect(f.groundItems.filter((g) => g.x === t.meet.x && g.y === t.meet.y)).toHaveLength(2);
  });
});

describe('#2635 two hands on one thing', () => {
  it('asks both again once, then lets them insist', () => {
    const eng = party();
    const f = hall(eng);
    fight(eng);
    f.groundItems.push({ x: 9, y: 8, item: createItemFromTemplate('ration', 'r1') });
    const go = () => {
      send(eng, 'p1', { type: 'move', dx: 1, dy: 1 });
      return send(eng, 'p2', { type: 'move', dx: 0, dy: 1 });
    };
    expect(go().resolved).toBe(false);
    expect(Object.values(eng.state.intents).some((i) => i.confirmed)).toBe(false);
    expect(eng.state.intents.p1.label).toMatch(/also Bo/);
    expect(said(eng)).toMatch(/both going for the same item/);
    expect(go().resolved).toBe(true);
  });
  it('two heroes on one foe is not a clash', () => {
    const eng = party();
    hall(eng);
    fight(eng);
    Object.assign(eng.state.heroes.p1, { x: 7, y: 7 });
    Object.assign(eng.state.heroes.p2, { x: 7, y: 8 });
    send(eng, 'p1', { type: 'move', dx: -1, dy: 0 });
    expect(send(eng, 'p2', { type: 'move', dx: -1, dy: -1 }).resolved).toBe(true);
  });
});

describe('#2636 straight to hand', () => {
  it('fills a free quick slot, and needs a yes when they are full', () => {
    const eng = party();
    hall(eng);
    eng.recomputeAllFOV();
    eng.updateTurnMode();
    const [a, b] = [eng.state.heroes.p1, eng.state.heroes.p2];
    const potion = createItemFromTemplate('potion_healing', 'heal1');
    a.inventory.push(potion);
    b.inventory = [createItemFromTemplate('ration', 'b9')];
    b.quickslots = [b.inventory[0].id, null, null, null];
    expect(send(eng, 'p1', { type: 'give_item', targetHeroId: 'p2', itemId: 'heal1', quick: true }).ok).toBe(true);
    const got = b.inventory.find((i) => i.templateId === 'potion_healing')!;
    expect(b.quickslots[1]).toBe(got.id);

    for (const [i, t] of ['ration', 'oil_flask'].entries()) {
      b.inventory.push(createItemFromTemplate(t, `b${i}`));
      b.quickslots[i + 2] = `b${i}`;
    }
    a.inventory.push(createItemFromTemplate('scroll_magic_mapping', 'tp'));
    const full = send(eng, 'p1', { type: 'give_item', targetHeroId: 'p2', itemId: 'tp', quick: true });
    expect(full.ok).toBe(false);
    expect(full.error).toMatch(/quick slots are full/);
    send(eng, 'p1', { type: 'party_ask', kind: 'hand', targetHeroId: 'p2', itemId: 'tp' });
    expect(send(eng, 'p2', { type: 'party_answer', targetHeroId: 'p1', yes: true }).ok).toBe(true);
    expect(b.quickslots[3]).toBe('tp');
    expect(b.inventory.some((i) => i.id === 'b1')).toBe(true);
  });
});
