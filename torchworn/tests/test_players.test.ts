/** TW-921: what the test players can do that a person can: open a locked door, creep past the Sleepers, shut a door on a beast. */
import { describe, expect, it } from 'vitest';
import { stepsOnto } from '../src/core/actions/vaults';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { generateFloor } from '../src/core/dungeon';
import { isLatched } from '../src/core/doors';
import { GameEngine } from '../src/core/engine';
import { TileType, type EnemyKind } from '../src/core/types';
import { frontier, doorAgainst, quietStep } from '../src/sim/agents';
import { wayToLockedDoor } from '../src/sim/balanceBot';
import { watchRun } from '../src/sim/metrics';

const KEYS: Record<string, TileType> = { '#': TileType.Wall, '.': TileType.Floor, L: TileType.DoorLocked, O: TileType.DoorOpen, '@': TileType.Floor, e: TileType.Floor };

/** Foes put on a floor by hand get no turns until the turn order knows them. */
const schedule = (eng: GameEngine, id: string) => (eng as unknown as { scheduler: { add(id: string, at: number): void } }).scheduler.add(id, eng.state.time + 0.5);

/** A drawn floor: @ the hero, e a foe, L a locked door, O an open one. */
function draw(rows: string[], kind: EnemyKind = 'rat') {
  const eng = new GameEngine({ seed: 'PLAYERS', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  eng.skipStartBoon();
  const f = eng.getFloor(), h = eng.state.hero;
  for (const t of f.tiles) Object.assign(t, { type: TileType.Wall, explored: true, visible: true, fire: 0, toxicGas: 0, oil: 0, roomId: 0 });
  Object.assign(f, { enemies: [], barrels: [], chests: [], groundItems: [], sconces: [], puzzles: [], treasuries: [], stories: [], signs: undefined, works: undefined, seeps: [], sleepers: undefined, situation: undefined, explorer: undefined, inscription: undefined });
  rows.forEach((row, y) => [...row].forEach((c, x) => {
    f.tiles[(y + 2) * f.width + x + 2].type = KEYS[c];
    if (c === '@') Object.assign(h, { x: x + 2, y: y + 2 });
    if (c === 'e') f.enemies.push(Object.assign(createEnemyFromTemplate(kind, 'foe', x + 2, y + 2, 'normal'), { aiState: 'hunting', alerted: true, targetX: h.x, targetY: h.y }));
  }));
  return { eng, f, h };
}

describe('a locked door', () => {
  it('is walked up to and opened from across the room, though no route ends on it', () => {
    const { eng, f, h } = draw(['########', '#@.....#', '#......L', '########']);
    h.inventory.push(createItemFromTemplate('iron_key', 'k', { keyDepth: f.depth }));
    const door = f.tiles.findIndex((t) => t.type === TileType.DoorLocked);
    expect(eng.planPathTo(door % f.width, (door / f.width) | 0)).toEqual([]);
    for (let i = 0; i < 12 && f.tiles[door].type === TileType.DoorLocked; i++) {
      const way = wayToLockedDoor(eng)!;
      eng.moveOrAct(way.next.x - h.x, way.next.y - h.y);
    }
    expect(f.tiles[door].type).toBe(TileType.DoorOpen);
  });

  it('is entered only from straight in front, past no corner', () => {
    const { f } = draw(['########', '#......#', '#.....@L', '#......#', '########']);
    const at = f.tiles.findIndex((t) => t.type === TileType.DoorLocked), x = at % f.width, y = (at / f.width) | 0;
    expect(stepsOnto(f, x, y).filter((p) => f.tiles[p.y * f.width + p.x].type === TileType.Floor)).toEqual([{ x: x - 1, y }]);
  });

  it('is no goal when there is no way to it, nor when it has not been seen', () => {
    const shut = draw(['########', '#@.#...L', '########']);
    expect(wayToLockedDoor(shut.eng)).toBeNull();
    const unseen = draw(['########', '#@.....L', '########']);
    for (const t of unseen.f.tiles) if (t.type === TileType.DoorLocked) t.explored = false;
    expect(wayToLockedDoor(unseen.eng)).toBeNull();
  });
});

describe('a door against a beast', () => {
  const room = ['############', '#....#.....#', '#..e.O@....#', '#....#.....#', '############'];
  it('is shut when it stands between them, and holds a beast', () => {
    const { eng, f } = draw(room);
    expect(doorAgainst(eng, f.enemies)).toBe('shut');
    expect(eng.closeDoor()).toBe(true);
    expect(f.tiles.some(isLatched)).toBe(true);
  });
  it('is stepped through first when the hero is on the near side', () => {
    const { eng, f, h } = draw(['############', '#....#.....#', '#e.@.O.....#', '#....#.....#', '############']);
    h.x += 1;
    expect(doorAgainst(eng, f.enemies)).toEqual({ x: h.x + 1, y: h.y });
  });
  it('is no help when there is another way round, or the beast is at the heels', () => {
    const round = draw(['############', '#....#.....#', '#..e.O@....#', '#....#.....#', '#..........#', '############']);
    expect(doorAgainst(round.eng, round.f.enemies)).toBeNull();
    const close = draw(['############', '#....#.....#', '#..e@O.....#', '#....#.....#', '############']);
    expect(doorAgainst(close.eng, close.f.enemies)).toBeNull();
  });
});

describe.each([['the Sleepers', 'sleepers', 'sleeping'], ['a guard post', 'guardPost', 'wandering']] as const)('past %s', (_, place, calm) => {
  it('goes in to the find and out again, and nobody notices', () => {
    let visits = 0, quiet = 0, taken = 0;
    for (let s = 0; s < 150 && visits < 8; s++) {
      let n = 0;
      const f = generateFloor(4 + (s % 4), 7000 + s * 31, 'normal', () => `id${n++}`);
      if (f.enemies.some((e) => e.isBoss)) continue;
      if (!f[place]) continue;
      const eng = new GameEngine({ seed: `CREEP-${s}`, heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
      eng.skipStartBoon();
      const nap = f[place]!;
      nap.clued = true;
      f.enemies = f.enemies.filter((e) => (place === 'guardPost' ? f.guardPost!.guards!.includes(e.id) : e.aiState === 'sleeping' && f.tiles[e.y * f.width + e.x].roomId === nap.roomId));
      for (const t of f.tiles) t.explored = true;
      eng.state.floors[eng.state.currentDepth] = f;
      for (const e of f.enemies) schedule(eng, e.id);
      const h = eng.state.hero;
      Object.assign(h, { x: f.entrance.x, y: f.entrance.y, hp: 9999, maxHp: 9999, torchStance: 'doused', sneaking: true });
      eng.recomputeFOV();
      const finds = f.groundItems.filter((g) => f.tiles[g.y * f.width + g.x].roomId === nap.roomId).length;
      let steps = 0;
      for (let way = quietStep(eng); way && steps < 200; way = quietStep(eng), steps++) eng.moveOrAct(way.next.x - h.x, way.next.y - h.y);
      if (!steps) continue;
      visits++;
      if (f.enemies.every((e) => e.aiState === calm)) quiet++;
      if (f.groundItems.filter((g) => f.tiles[g.y * f.width + g.x].roomId === nap.roomId).length < finds) taken++;
      expect(steps).toBeLessThan(200);
    }
    expect(visits).toBeGreaterThanOrEqual(5);
    expect(quiet).toBeGreaterThanOrEqual(visits - 1);
    expect(taken).toBeGreaterThanOrEqual(visits - 1);
  }, 20_000);
});

describe('a torch that is out', () => {
  it('counts as put out on purpose only while there is oil', () => {
    const { eng, h } = draw(['#####', '#.@.#', '#####']);
    const book = watchRun(eng);
    const wait = (n: number) => { for (let i = 0; i < n; i++) { eng.waitTurn(); book.tick(); } };
    wait(2);
    eng.setTorchStance('doused');
    book.tick();
    wait(3);
    h.torchFuel = 0;
    wait(4);
    const { dark } = book.finish();
    expect(dark.douses).toBe(1);
    expect(dark.dousedTurns).toBeGreaterThanOrEqual(3);
    expect(dark.dousedTurns).toBeLessThanOrEqual(4);
    expect(dark.torchOutTurns).toBe(4);
  });
});

describe('somebody in the only passage', () => {
  it('is a way on when nothing else is left, and no wall to search for ever', () => {
    const eng = new GameEngine({ seed: 'PASSAGE-1', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    const f = eng.getFloor();
    const at = (x: number, y: number) => f.tiles[y * f.width + x];
    const foe = f.enemies[0];
    f.enemies = [foe];
    for (const t of f.tiles) Object.assign(t, { type: TileType.Wall, explored: true });
    // a corridor from the hero at 5,5 to the dark at 12,5, with a foe in the middle of it
    for (let x = 5; x <= 12; x++) at(x, 5).type = TileType.Floor;
    at(12, 5).explored = false;
    Object.assign(eng.state.hero, { x: 5, y: 5 });
    Object.assign(foe, { x: 8, y: 5, hp: 10 });
    expect(frontier(eng, new Set(), -1)).toBeNull();
    expect(frontier(eng, new Set(), -1, true)).toEqual({ x: 11, y: 5 });
    at(9, 5).type = TileType.Lava;
    expect(frontier(eng, new Set(), -1, true)).toBeNull();
    expect(frontier(eng, new Set(), -1, true, true)).toEqual({ x: 11, y: 5 });
  });
});
