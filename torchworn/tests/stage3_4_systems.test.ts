import { describe, expect, it } from 'vitest';
import { breathNow, BREATH_TURNS, POWER_START, previewFall, rescueCall } from '../src/core/actions/setpieces';
import { describeForks } from '../src/core/dungeon';
import { generateFloor } from '../src/core/dungeon';
import { CoopEngine } from '../src/core/coopEngine';
import { GameEngine } from '../src/core/engine';
import { getTile, hasLineOfSight, isPassable } from '../src/core/fov';
import { findPath } from '../src/core/pathfinding';
import { TileType, type DungeonFloor } from '../src/core/types';
import { inspectFloor } from '../src/sim/floorValidator';

let n = 0;
const make = (depth: number, seed: number) => generateFloor(depth, seed, 'normal', () => `s${n++}`);
const floors: DungeonFloor[] = [];
for (const d of [2, 4, 7, 8, 12, 17, 22]) for (let s = 0; s < 40; s++) floors.push(make(d, d * 7919 + s * 104729));
const having = <K extends keyof DungeonFloor>(k: K) => floors.filter((f) => f[k] !== undefined);

/** A real run standing on a generated floor. */
function standOn(floor: DungeonFloor, x: number, y: number): GameEngine {
  const eng = new GameEngine({ seed: 'SETPIECE', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  const f = structuredClone(floor);
  f.enemies = [];
  eng.state.floors[f.depth] = f;
  eng.state.currentDepth = f.depth;
  Object.assign(eng.state.hero, { x, y, hp: 500, maxHp: 500 });
  eng.recomputeFOV();
  return eng;
}
const logs = (e: GameEngine) => e.state.log.map((l) => l.text).join('\n');
const sides = (f: DungeonFloor, x: number, y: number) => {
  const horiz = isPassable(getTile(f, x - 1, y)!.type) && isPassable(getTile(f, x + 1, y)!.type);
  return horiz ? [[x - 1, y], [x + 1, y]] : [[x, y - 1], [x, y + 1]];
};

describe('placement', () => {
  it('every set piece turns up, on some floors only, and the floors stay sound', () => {
    for (const k of ['shortcut', 'power'] as const) {
      expect(having(k).length, k).toBeGreaterThan(3);
      expect(having(k).length, k).toBeLessThan(floors.length * 0.6);
    }
    expect(having('breathing').length).toBeGreaterThan(0);
    expect(floors.filter((f) => f.explorer?.turnsLeft !== undefined).length).toBeGreaterThan(3);
    for (const f of floors) expect(inspectFloor(f).filter((i) => !i.rule.startsWith('warn:')), `${f.depth}/${f.seed}`).toEqual([]);
  });
  it('matches get none of them', () => {
    for (let s = 0; s < 12; s++) {
      const f = generateFloor(8, s * 7919, 'normal', () => `m${n++}`, 25, false, 1, [], { chambers: false });
      expect([f.shortcut, f.breathing, f.power, f.regionExit]).toEqual([undefined, undefined, undefined, undefined]);
    }
  });
});

describe('#2621 shortcut', () => {
  it.each([0, 1])('is seen through, and lifts out from side %i for good', (side) => {
    const f = having('shortcut')[0];
    const { x, y } = f.shortcut!;
    const [a, b] = sides(f, x, y);
    expect(hasLineOfSight(f, a[0], a[1], b[0], b[1])).toBe(true);
    const before = findPath(f, a[0], a[1], b[0], b[1]).length;
    expect(before).toBeGreaterThan(10);
    const from = [a, b][side];
    const eng = standOn(f, from[0], from[1]);
    eng.moveOrAct(x - from[0], y - from[1]);
    const now = eng.getFloor();
    expect(findPath(now, a[0], a[1], b[0], b[1]).length).toBe(2);
    expect(logs(eng)).toMatch(/steps saved/);
  });
});

describe('#2622 the jump', () => {
  it('says what is left behind, and lands away from the stairs', () => {
    const f = floors[0];
    const eng = standOn(f, f.entrance.x, f.entrance.y);
    expect(previewFall(eng.getFloor())).toMatch(/still unseen/);
    eng.fallIntoChasm();
    const below = eng.getFloor();
    expect(below.depth).toBe(f.depth + 1);
    const h = eng.state.hero;
    expect([h.x, h.y]).not.toEqual([below.entrance.x, below.entrance.y]);
    expect(findPath(below, h.x, h.y, below.exit.x, below.exit.y).length).toBeGreaterThan(5);
    expect(findPath(below, h.x, h.y, below.entrance.x, below.entrance.y).length).toBeGreaterThan(5);
  });
});

describe('#2623 breathing room', () => {
  it('auto-explore never walks you into it', () => {
    const f = floors.find((o) => o.breathing)!;
    const room = f.rooms[f.breathing!.roomId];
    const eng = standOn(f, f.entrance.x, f.entrance.y);
    for (const t of eng.getFloor().tiles) t.explored = true;
    const inside = (p: { x: number; y: number }) => getTile(f, p.x, p.y)!.roomId === room.id;
    eng.getFloor().groundItems = eng.getFloor().groundItems.filter(inside);
    expect(eng.getFloor().groundItems.length).toBeGreaterThan(0);
    const to = eng.findAutoExploreTarget();
    expect(to === null || !inside(to)).toBe(true);
  });

  it('the patch can be followed to the prize unharmed; standing still cannot be survived for long', () => {
    for (const f of having('breathing')) {
      const stops = f.breathing!.stops;
      const run = (follow: boolean) => {
        const eng = standOn(f, stops[0].x, stops[0].y);
        for (let t = 0; t < BREATH_TURNS * stops.length; t++) {
          const h = eng.state.hero;
          const { now, next, inTurns } = breathNow(eng.getFloor().breathing!);
          const inNow = (p: { x: number; y: number }) => Math.max(Math.abs(p.x - now.x), Math.abs(p.y - now.y)) <= 1;
          const want = inTurns <= 2 ? next : now;
          const step = follow ? findPath(eng.getFloor(), h.x, h.y, want.x, want.y, { avoidHazards: false })[0] : undefined;
          if (step && (inNow(step) || inTurns === 1)) eng.moveOrAct(step.x - h.x, step.y - h.y);
          else eng.waitTurn();
        }
        return { hurt: 500 - eng.state.hero.hp, took: eng.state.hero.inventory.length };
      };
      expect(run(true).hurt, `${f.depth}/${f.seed}`).toBe(0);
      expect(run(false).hurt).toBeGreaterThan(20);
    }
  });
});

describe('#2624 sluice', () => {
  it('names the room it will flood, then floods that one and drains the other', () => {
    const f = floors.find((o) => o.puzzles?.some((p) => p.kind === 'sluice' && p.floodRoomId !== undefined))!;
    expect(f).toBeDefined();
    const p = f.puzzles!.find((o) => o.kind === 'sluice')! as Extract<NonNullable<DungeonFloor['puzzles']>[number], { kind: 'lever' | 'sluice' }>;
    const water = (fl: DungeonFloor, id: number) => fl.tiles.filter((t) => t.roomId === id && t.type === TileType.Water).length;
    const eng = standOn(f, p.leverX - 1, p.leverY);
    expect(logs(eng)).toMatch(/The water will run into a room to the/);
    const dry = water(eng.getFloor(), p.floodRoomId!);
    eng.moveOrAct(1, 0);
    expect(water(eng.getFloor(), p.roomId)).toBe(0);
    expect(water(eng.getFloor(), p.floodRoomId!)).toBeGreaterThan(dry + 5);
  });
});

describe('#2625 fading explorer', () => {
  const f = floors.find((o) => o.explorer?.turnsLeft !== undefined)!;
  it('is announced with the time left and the way there', () => {
    expect(rescueCall(f, f.entrance)).toMatch(/\d+ turns left.*steps/);
  });
  it('runs out on player turns only, leaving the pack behind', () => {
    const eng = standOn(f, f.entrance.x, f.entrance.y);
    const ex = eng.getFloor().explorer!;
    ex.turnsLeft = 2;
    eng.waitTurn();
    expect(eng.getFloor().explorer?.turnsLeft).toBe(1);
    eng.waitTurn();
    expect(eng.getFloor().explorer).toBeUndefined();
    expect(eng.getFloor().groundItems.some((g) => g.item.id === ex.reward.id)).toBe(true);
  });
});

describe('#2626 power room', () => {
  it('states each cost first, and cannot pay for everything', () => {
    const f = having('power')[0];
    const at = (k: string) => f.power!.sockets.find((s) => s.kind === k)!;
    const chest = at('chest');
    const eng = standOn(f, chest.fx, chest.fy);
    const bump = (s: typeof chest) => {
      eng.state.hero.x = s.fx;
      eng.state.hero.y = s.fy;
      eng.moveOrAct(s.x - s.fx, s.y - s.fy);
    };
    bump(chest);
    expect(eng.getFloor().power!.left).toBe(POWER_START);
    expect(logs(eng)).toMatch(/2 power opens the strongbox.*lamp socket 1/);
    bump(chest);
    expect(eng.getFloor().power!.left).toBe(1);
    expect(eng.getFloor().groundItems.some((g) => g.x === chest.fx && g.y === chest.fy)).toBe(true);
    for (const k of ['lights', 'exit']) for (let i = 0; i < 2; i++) bump(at(k));
    expect(eng.getFloor().power!.left).toBe(0);
    expect(eng.getFloor().power!.sockets.filter((s) => s.on)).toHaveLength(2);
    expect(eng.getFloor().exitSensed).toBeFalsy();
  });
});

describe('#2628 region exits', () => {
  const leave = (short: boolean) => {
    const eng = new GameEngine({ seed: 'ROUTES', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const boss = generateFloor(5, 4242, 'normal', () => `b${n++}`);
    expect(boss.regionExit).toBe(true);
    boss.enemies = [];
    boss.bossDefeated = true;
    eng.state.floors[5] = boss;
    eng.state.currentDepth = 5;
    const to = short ? boss.perilousStairs! : boss.exit;
    Object.assign(eng.state.hero, { x: to.x, y: to.y });
    expect(describeForks(eng.getDescents())).toMatch(/supply gallery.*collapsed shaft/);
    eng.useStairs();
    return eng;
  };
  const count = (e: GameEngine, id: string) => e.getFloor().groundItems.filter((g) => g.item.templateId === id).length;
  it('the short way shows the route and brings an elite; the long way brings supplies', () => {
    const short = leave(true);
    const long = leave(false);
    expect(short.getFloor().depth).toBe(6);
    expect(short.getFloor().exitSensed).toBe(true);
    expect(short.getFloor().modifier).toBeDefined();
    expect(short.getFloor().enemies.some((e) => e.isElite)).toBe(true);
    expect(long.getFloor().exitSensed).toBeFalsy();
    expect(count(long, 'oil_flask')).toBeGreaterThanOrEqual(2);
    expect(count(long, 'ration')).toBeGreaterThanOrEqual(1);
  });
  it('the last floor has only one way on', () => {
    expect(generateFloor(25, 99, 'normal', () => `e${n++}`).regionExit).toBeUndefined();
    expect(generateFloor(5, 99, 'normal', () => `e${n++}`, 5).regionExit).toBeUndefined();
  });
});

describe('co-op shares the same rules', () => {
  const party = (f: DungeonFloor, x: number, y: number) => {
    const eng = new CoopEngine('SETP', { seed: 'COOPSET', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'T' }, [{ playerId: 'p1', name: 'Ann', heroClass: 'warrior' }]);
    const g = structuredClone(f);
    g.enemies = [];
    g.depth = 1;
    eng.state.floors[1] = g;
    Object.assign(eng.state.heroes.p1, { x, y });
    return eng;
  };
  it('lifts bars and spends power', () => {
    const f = having('shortcut')[0];
    const [a] = sides(f, f.shortcut!.x, f.shortcut!.y);
    const eng = party(f, a[0], a[1]);
    eng.handlePlayerCommand('p1', { type: 'move', dx: f.shortcut!.x - a[0], dy: f.shortcut!.y - a[1] });
    expect(eng.getFloor().shortcut!.opened).toBe(true);
    const g = having('power')[0];
    const s = g.power!.sockets[0];
    const two = party(g, s.fx, s.fy);
    for (let i = 0; i < 2; i++) two.handlePlayerCommand('p1', { type: 'move', dx: s.x - s.fx, dy: s.y - s.fy });
    expect(two.getFloor().power!.left).toBe(POWER_START - 1);
    expect(two.getFloor().sconces!.every((c) => c.lit)).toBe(true);
  });
});
