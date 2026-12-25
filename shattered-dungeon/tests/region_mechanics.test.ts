/** Regional mechanics: running water, drop gates, waking crystal, watchers and breathing stone, on the real engines. */
import { describe, expect, it } from 'vitest';
import { stage, type Stage } from '../src/sim/ecoScenarios';
import { BIOMES, REGION_IDS } from '../src/core/biomes';
import { CoopEngine } from '../src/core/coopEngine';
import { kickOutcome } from '../src/core/combatTactics';
import { generateFloor } from '../src/core/dungeon';
import { frostBurst } from '../src/core/environment';
import { getTile } from '../src/core/fov';
import { isLit } from '../src/core/actions/delve';
import { findPath } from '../src/core/pathfinding';
import { bumpWorks, currentAt, describeWorks, gazeOf, GATE_HOLDS, settleWorks, SHOVE_SWEEP, VENT_BEAT, VENT_WARNS, WAKE_TURNS, type RegionWorks } from '../src/core/regionMechanics';
import { hasStatus } from '../src/core/status';
import { packTiles, unpackTiles } from '../src/core/wire';
import { TileType, type DungeonFloor } from '../src/core/types';

const logs = (s: Stage) => s.eng.state.log.map((l) => l.text).join('\n');
const put = (s: Stage, works: RegionWorks) => { s.floor.works = works; };
const wait = (s: Stage, n: number) => { for (let i = 0; i < n; i++) s.eng.waitTurn(); };

/** Marks a..h become water running a -> b -> ... */
function river(s: Stage, marks: string): void {
  const i = [...marks].map((m) => { const p = s.at(m); getTile(s.floor, p.x, p.y)!.type = TileType.Water; return p.y * s.floor.width + p.x; });
  put(s, { kind: 'current', flow: i.slice(1).map((to, k) => [i[k], to] as [number, number]) });
}

describe('running water', () => {
  const MAP = ['##########', '#........#', '#@abcdef.#', '#........#', '##########'];

  it('carries whoever stands still, never whoever walks', () => {
    const s = stage(MAP, []);
    river(s, 'abcdef');
    const h = s.eng.state.hero;
    s.eng.moveOrAct(1, 0);
    expect({ x: h.x, y: h.y }).toEqual(s.at('a'));
    s.eng.moveOrAct(1, 0);
    expect({ x: h.x, y: h.y }).toEqual(s.at('b'));
    s.eng.moveOrAct(-1, 0); // upstream is only walking
    expect({ x: h.x, y: h.y }).toEqual(s.at('a'));
    wait(s, 1);
    expect({ x: h.x, y: h.y }).toEqual(s.at('b'));
    wait(s, 6);
    expect({ x: h.x, y: h.y }).toEqual(s.at('f')); // where it ends
    expect(logs(s)).toMatch(/current carries you/);
  });

  it('takes a shoved foe further, as the preview says; a crab holds fast; ice stops it', () => {
    const s = stage(['##########', '#@xabcd..#', '##########'], [{ mark: 'x', kind: 'gnoll', state: 'hunting' }]);
    river(s, 'abcd');
    const h = s.eng.state.hero;
    const e = s.foes.x;
    const o = kickOutcome(s.floor, h.x, h.y, e);
    expect(o).toMatchObject({ kind: 'current', x: s.at('a').x + SHOVE_SWEEP });
    expect(kickOutcome(s.floor, h.x, h.y, { ...e, kind: 'crab' }).kind).not.toBe('current');
    frostBurst(s.floor, s.at('b').x, s.at('b').y, 2, h, s.eng.events);
    expect(currentAt(s.floor, s.at('a').x, s.at('a').y)).toBeNull();
  });
});

describe('drop gates', () => {
  const MAP = ['###########', '#....#....#', '#.@..g..x.#', '#...w#....#', '###########'];
  const gate = (s: Stage) => {
    const g = s.at('g'); const w = s.at('w');
    getTile(s.floor, w.x, w.y)!.type = TileType.IronBars;
    put(s, { kind: 'gate', gates: [{ x: g.x, y: g.y, wx: w.x, wy: w.y }] });
    return getTile(s.floor, g.x, g.y)!;
  };
  const drop = (s: Stage) => bumpWorks({ floor: s.floor, heroes: [s.eng.state.hero], events: s.eng.events, log: () => {} }, s.eng.state.hero, s.at('w').x, s.at('w').y);

  it('falls when the winch is worked, can be seen through, and climbs back by itself', () => {
    const s = stage(MAP, []);
    const c = gate(s);
    s.eng.moveOrAct(1, 0); // beside the winch
    s.eng.moveOrAct(1, 1); // into it
    expect(c.type).toBe(TileType.IronBars);
    expect(getTile(s.floor, s.at('x').x, s.at('x').y)!.visible).toBe(true);
    wait(s, GATE_HOLDS + 1);
    expect(c.type).toBe(TileType.Floor);
    expect(drop(s)).toBe('free'); // still winding
  });

  it('pins a foe standing in the gateway instead of closing', () => {
    const s = stage(MAP, [{ mark: 'x', kind: 'gnoll', state: 'hunting' }]);
    const c = gate(s);
    Object.assign(s.foes.x, s.at('g'));
    expect(drop(s)).toBe('turn');
    expect(c.type).toBe(TileType.Floor);
    expect(hasStatus(s.foes.x.statuses, 'rooted')).toBe(true);
  });

  it('beasts wait, hands lift it sooner, a brute tears it out for good', () => {
    const held = (kind: 'rat' | 'skeleton' | 'brute') => {
      const s = stage(MAP, [{ mark: 'x', kind, state: 'hunting' }]);
      const c = gate(s);
      Object.assign(s.foes.x, { x: s.at('g').x + 1, y: s.at('g').y });
      drop(s);
      let n = 0;
      while (c.type === TileType.IronBars && n < 40) { wait(s, 1); n++; }
      return { n, left: s.floor.works!.gates!.length };
    };
    const rat = held('rat');
    const guard = held('skeleton');
    const brute = held('brute');
    expect(guard.n).toBeLessThan(rat.n);
    expect(brute.n).toBeLessThan(guard.n);
    expect([rat.left, guard.left, brute.left]).toEqual([1, 1, 0]);
  });

  it('never shuts on a hero, and either side can heave it up', () => {
    const s = stage(MAP, []);
    const c = gate(s);
    const h = s.eng.state.hero;
    Object.assign(h, s.at('g'));
    expect(drop(s)).toBe('free');
    Object.assign(h, { x: s.at('g').x + 1, y: s.at('g').y });
    drop(s);
    expect(c.type).toBe(TileType.IronBars);
    s.eng.moveOrAct(-1, 0);
    expect(c.type).toBe(TileType.Floor);
  });
});

describe('waking crystal', () => {
  const MAP = ['##############', '#.@a....b....#', '#............#', '##############'];
  const crystals = (s: Stage) => { for (const m of 'ab') { const p = s.at(m); getTile(s.floor, p.x, p.y)!.type = TileType.Crystal; } put(s, { kind: 'resonance' }); };

  it('takes a Bright torch, passes it on, lights the ground, and sleeps again', () => {
    const s = stage(MAP, []);
    crystals(s);
    const b = s.at('b');
    expect(isLit(s.floor, b.x + 1, b.y + 1)).toBe(false);
    wait(s, 2);
    expect(Object.keys(s.floor.works!.glow!)).toHaveLength(2);
    expect(isLit(s.floor, b.x + 1, b.y + 1)).toBe(true);
    s.eng.state.hero.torchStance = 'doused';
    wait(s, WAKE_TURNS + 2);
    expect(s.floor.works!.glow).toBeUndefined();
  });

  it('stays dark for a dim torch', () => {
    const s = stage(MAP, [], { torch: 'low' });
    crystals(s);
    wait(s, 3);
    expect(s.floor.works!.glow).toBeUndefined();
  });
});

describe('watchers', () => {
  const MAP = ['###########', '#o.......@#', '#.........#', '#####+#####', '#...x.....#', '###########'];
  const watch = (s: Stage) => { const o = s.at('o'); getTile(s.floor, o.x, o.y)!.type = TileType.Statue; put(s, { kind: 'watcher', watchers: [{ x: o.x, y: o.y, dx: 1, dy: 0 }] }); };

  it('calls the guard on a carried flame, and lets the dark go by', () => {
    for (const torch of ['bright', 'doused'] as const) {
      const s = stage(MAP, [{ mark: 'x', kind: 'gnoll' }], { torch });
      watch(s);
      s.eng.moveOrAct(-1, 0);
      s.eng.moveOrAct(-1, 0);
      expect(/bell begins to ring/.test(logs(s))).toBe(torch === 'bright');
      expect(Boolean(s.floor.works!.watchers![0].rest)).toBe(torch === 'bright');
    }
  });

  it('is blocked by a crate or steam, and blind once broken', () => {
    const s = stage(MAP, []);
    watch(s);
    const o = s.floor.works!.watchers![0];
    const n = gazeOf(s.floor, o).length;
    getTile(s.floor, o.x + 3, o.y)!.type = TileType.Crate;
    expect(gazeOf(s.floor, o).length).toBeLessThan(n);
    getTile(s.floor, o.x, o.y)!.type = TileType.Floor;
    expect(gazeOf(s.floor, o)).toEqual([]);
  });

  it('a planned walk goes round ground known to be watched', () => {
    const s = stage(['###########', '#o........#', '#.........#', '#@.......x#', '###########'], []);
    watch(s);
    const o = s.floor.works!.watchers![0];
    o.seen = true;
    const line = new Set(gazeOf(s.floor, o));
    const path = findPath(s.floor, s.at('@').x, s.at('@').y, s.at('x').x, s.at('x').y, { avoidHazards: true });
    expect(path.some((p) => line.has(p.y * s.floor.width + p.x))).toBe(false);
  });
});

describe('breathing stone', () => {
  const MAP = ['#########', '#@..v...#', '#.......#', '#########'];
  const vent = (s: Stage) => { const v = s.at('v'); put(s, { kind: 'vent', vents: [{ x: v.x, y: v.y, off: 0 }] }); return getTile(s.floor, v.x, v.y)!; };

  it('always glows before it burns, burns one turn, and keeps its beat', () => {
    const s = stage(MAP, []);
    const c = vent(s);
    const seen: string[] = [];
    for (let i = 0; i < VENT_BEAT * 3; i++) { wait(s, 1); seen.push(c.fire > 0 ? 'F' : c.heat ? 'h' : '.'); }
    const line = seen.join('');
    expect(line.match(/F/g)).toHaveLength(3);
    expect(line).not.toMatch(/FF/);
    for (let i = line.indexOf('F'); i >= 0; i = line.indexOf('F', i + 1)) expect(line.slice(i - VENT_WARNS, i)).toBe('h'.repeat(VENT_WARNS));
  });

  it('frost chokes it, and heat steers routes', () => {
    const s = stage(MAP, []);
    const c = vent(s);
    frostBurst(s.floor, s.at('v').x, s.at('v').y, 1, s.eng.state.hero, s.eng.events);
    let fired = false;
    for (let i = 0; i < VENT_BEAT + 2; i++) { wait(s, 1); fired ||= c.fire > 0; }
    expect(fired).toBe(false);
    c.heat = 1;
    const path = findPath(s.floor, s.at('@').x, s.at('@').y, s.at('v').x + 3, s.at('v').y, { avoidHazards: true });
    expect(path.some((p) => p.x === s.at('v').x && p.y === s.at('v').y)).toBe(false);
  });
});

describe('the works as a whole', () => {
  it('every region has one mechanic of its own with a rule to read', () => {
    expect(new Set(REGION_IDS.map((r) => BIOMES[r].mechanic.id)).size).toBe(5);
    for (const r of REGION_IDS) expect(BIOMES[r].mechanic.rule.length).toBeGreaterThan(30);
  });

  it('is taught once', () => {
    const s = stage(['######', '#@.v.#', '######'], []);
    put(s, { kind: 'vent', vents: [{ ...s.at('v'), off: 0 }] });
    wait(s, 5);
    expect(logs(s).split(BIOMES[s.floor.region].mechanic.rule).length - 1).toBe(1);
  });

  it('survives a save and the wire', () => {
    let id = 0;
    const f = generateFloor(8, 104729, 'normal', () => `i${id++}`, 25);
    const back = JSON.parse(JSON.stringify(f)) as DungeonFloor;
    expect(back.works).toEqual(f.works);
    f.tiles[50].heat = 2;
    expect(unpackTiles(packTiles(f.tiles))[50].heat).toBe(2);
  });

  it('settles while nobody is there', () => {
    const s = stage(['#####', '#@.g#', '#####'], []);
    const g = s.at('g');
    getTile(s.floor, g.x, g.y)!.type = TileType.IronBars;
    put(s, { kind: 'gate', gates: [{ x: g.x, y: g.y, wx: 1, wy: 1, down: 5 }] });
    settleWorks(s.floor, 40);
    expect(getTile(s.floor, g.x, g.y)!.type).toBe(TileType.Floor);
    expect(describeWorks(s.floor, g.x, g.y)!.title).toBe('Gateway');
  });

  it("in co-op a teammate's turn is not yours: waiting beside you never lets the water have you", () => {
    const eng = new CoopEngine('REG2', { seed: 'REG2', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'R' }, [{ playerId: 'p1', name: 'Ann', heroClass: 'warrior' }, { playerId: 'p2', name: 'Bo', heroClass: 'mage' }]);
    const f = (eng as unknown as { getFloor(): DungeonFloor }).getFloor();
    const W = f.width, { p1, p2 } = eng.state.heroes;
    const row = f.tiles.findIndex((_, i) => [0, 1, 2, 3].every((k) => f.tiles[i + k]?.type === TileType.Floor) && Math.floor(i / W) === Math.floor((i + 3) / W));
    f.enemies = [];
    for (let k = 0; k < 4; k++) f.tiles[row + k].type = TileType.Water;
    f.works = { kind: 'current', flow: [1, 2, 3].map((k) => [row + k, row + k - 1] as [number, number]) };
    Object.assign(p1, { x: (row + 1) % W, y: Math.floor(row / W) });
    Object.assign(p2, { x: f.entrance.x, y: f.entrance.y });
    for (let k = 2; k <= 3; k++) { // upstream, a step at a time, with the other waiting twice after each
      expect(eng.handlePlayerCommand('p1', { type: 'move', dx: 1, dy: 0 }).ok).toBe(true);
      for (let i = 0; i < 2; i++) eng.handlePlayerCommand('p2', { type: 'wait' });
      expect(p1.y * W + p1.x).toBe(row + k);
    }
    eng.handlePlayerCommand('p1', { type: 'wait' }); // their own standing still
    expect(p1.y * W + p1.x).toBe(row + 2);
  });

  it('runs by the same rules in co-op', () => {
    const eng = new CoopEngine('REG', { seed: 'REG', difficulty: 'normal', maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all', turnTimerSec: 0, isPublic: false, roomName: 'R' }, [{ playerId: 'p1', name: 'Ann', heroClass: 'warrior' }]);
    const f = (eng as unknown as { getFloor(): DungeonFloor }).getFloor();
    const h = eng.state.heroes.p1;
    const spot = f.tiles.findIndex((t, i) => t.type === TileType.Floor && f.tiles[i + 1].type === TileType.Floor && !f.enemies.some((e) => e.y * f.width + e.x === i + 1));
    f.enemies = [];
    f.tiles[spot].type = f.tiles[spot + 1].type = TileType.Water;
    f.works = { kind: 'current', flow: [[spot, spot + 1]] };
    Object.assign(h, { x: spot % f.width, y: Math.floor(spot / f.width) });
    for (let i = 0; i < 3; i++) eng.handlePlayerCommand('p1', { type: 'wait' });
    expect(h.y * f.width + h.x).toBe(spot + 1);
  });
});
