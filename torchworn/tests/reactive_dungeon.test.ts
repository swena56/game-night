/** Reactive dungeon: ice, latched doors, wary foes, firebrands, snuffed lamps and gas seeps, played on the real engine. */
import { describe, expect, it } from 'vitest';
import { stage, type Stage } from '../src/sim/ecoScenarios';
import { createItemFromTemplate } from '../src/core/content';
import { computeHitChance } from '../src/core/combat';
import { kickOutcome } from '../src/core/combatTactics';
import { conductShock, freezePool, ICE_FOOTING, ICE_TURNS, tickIce } from '../src/core/elements';
import { frostBurst, igniteArea, purifyArea, tickEnvironment } from '../src/core/environment';
import { settleFloor } from '../src/core/ecosystem';
import { DOOR_HOLDS, doorCraft, isLatched } from '../src/core/doors';
import { HOLD_LIMIT, RELENTLESS } from '../src/core/hazards';
import { GAS_HURTS } from '../src/core/hazards';
import { describeGround } from '../src/core/groundState';
import { getEnemyIntent } from '../src/core/ai';
import { EventBus } from '../src/core/events';
import { getTile } from '../src/core/fov';
import { SEEP_BURNS, tickSeeps } from '../src/core/seeps';
import { SeededRNG } from '../src/core/rng';
import { applyStatus, hasStatus } from '../src/core/status';
import { packTiles, unpackTiles } from '../src/core/wire';
import { TileType, type EnemyKind } from '../src/core/types';

const cellAt = (s: Stage, m: string) => getTile(s.floor, s.at(m).x, s.at(m).y)!;
const logs = (s: Stage) => s.eng.state.log.map((l) => l.text).join('\n');
const cb = { damageHero: () => {}, damageEnemy: () => {}, alertFloor: () => {}, addLog: () => {} };

describe('ice', () => {
  const POOL = ['###########', '#@.~~~~~..#', '#..~~a~~..#', '#..~~~~~..#', '###########'];

  it('frost freezes the pool; it thaws by itself', () => {
    const s = stage(POOL, []);
    const bus = new EventBus();
    getTile(s.floor, s.at('a').x, s.at('a').y)!.type = TileType.Water;
    frostBurst(s.floor, s.at('a').x, s.at('a').y, 1, s.eng.state.hero, bus);
    expect(cellAt(s, 'a').type).toBe(TileType.Ice);
    for (let i = 0; i < ICE_TURNS - 1; i++) tickIce(s.floor);
    expect(cellAt(s, 'a').type).toBe(TileType.Ice);
    tickIce(s.floor);
    expect(cellAt(s, 'a')).toMatchObject({ type: TileType.Water });
    expect(cellAt(s, 'a').ice).toBeUndefined();
  });

  it('flame beside it melts it into steam, once', () => {
    const s = stage(POOL, []);
    const p = s.at('a');
    getTile(s.floor, p.x, p.y)!.type = TileType.Water;
    freezePool(s.floor, p.x, p.y, 1);
    igniteArea(s.floor, p.x, p.y, 0);
    tickEnvironment(s.floor, s.eng.state.hero, new SeededRNG(1), new EventBus(), cb);
    expect(cellAt(s, 'a')).toMatchObject({ type: TileType.Water, fire: 0 });
    expect(cellAt(s, 'a').steam).toBeGreaterThan(0);
  });

  it('carries no charge', () => {
    const s = stage(POOL, [{ mark: 'a', kind: 'crab' }]);
    const p = s.at('a');
    getTile(s.floor, p.x, p.y)!.type = TileType.Water;
    const jolt = () => {
      let n = 0;
      conductShock({ floor: s.floor, heroes: [], events: new EventBus(), damageHero: () => {}, damageEnemy: () => n++, addLog: () => {} }, p.x - 2, p.y, 10);
      return n;
    };
    expect(jolt()).toBe(1);
    freezePool(s.floor, p.x, p.y, 2);
    expect(jolt()).toBe(0);
  });

  it('is bad footing, and a kicked foe slides into what is beyond it as the preview says', () => {
    const s = stage(['########', '#@a....#', '########'], [{ mark: 'a', kind: 'gnoll', state: 'hunting' }]);
    const { x, y } = s.at('a');
    const e = s.foes.a;
    e.alerted = true;
    const dry = computeHitChance(s.floor, s.eng.state.hero, e).percent;
    for (let i = 0; i < 3; i++) Object.assign(getTile(s.floor, x + i, y)!, { type: TileType.Ice, ice: 9 });
    expect(computeHitChance(s.floor, s.eng.state.hero, e).percent).toBeGreaterThan(dry);
    expect(ICE_FOOTING).toBeLessThan(1);
    const said = kickOutcome(s.floor, s.eng.state.hero.x, y, e);
    expect(said).toMatchObject({ kind: 'ice', x: x + 3, y });
    applyStatus(e.statuses, 'paralysis', 3, 1, 'test'); // so it is still where the kick left it
    s.eng.kickAt(x, y);
    expect([e.x, e.y]).toEqual([said.x, said.y]);
    expect(logs(s)).toMatch(/skidding across the ice/);
  });

  it('never happens in a competitive match, and has thawed on a floor left alone', () => {
    const s = stage(POOL, []);
    const p = s.at('a');
    getTile(s.floor, p.x, p.y)!.type = TileType.Water;
    s.floor.plainSenses = true;
    expect(freezePool(s.floor, p.x, p.y, 1)).toBe(0);
    s.floor.plainSenses = undefined;
    freezePool(s.floor, p.x, p.y, 1);
    settleFloor(s.floor, ICE_TURNS + 1, []);
    expect(cellAt(s, 'a').type).toBe(TileType.Water);
  });

  it('ice, latches and doors ajar reach a co-op client', () => {
    const s = stage(['####', '#@.#', '####'], []);
    const c = cellAt(s, '@');
    Object.assign(c, { type: TileType.Ice, ice: 5, latched: true, ajar: true });
    expect(unpackTiles(packTiles([c]))[0]).toMatchObject({ type: TileType.Ice, ice: 5, latched: true, ajar: true });
  });
});

describe('latched doors', () => {
  const HALL = ['###########', "#..@'...a.#", '###########'];
  const shutOn = (kind: EnemyKind) => {
    const s = stage(HALL, [{ mark: 'a', kind, state: 'hunting' }]);
    const door = { x: s.at('@').x + 1, y: s.at('@').y };
    s.foes.a.alerted = true;
    s.foes.a.targetX = s.at('@').x;
    s.foes.a.targetY = s.at('@').y;
    s.foes.a.hp = s.foes.a.maxHp = 24;
    expect(s.eng.closeDoor()).toBe(true);
    return { s, cell: getTile(s.floor, door.x, door.y)! };
  };

  it('a beast has to batter it down, and the turns it takes are yours', () => {
    const { s, cell } = shutOn('gnoll');
    expect(isLatched(cell)).toBe(true);
    let turns = 0;
    while (cell.type === TileType.DoorClosed && turns < 20) { s.eng.waitTurn(); turns++; }
    expect(cell.type).toBe(TileType.Floor); // gone, not opened
    expect(turns).toBeGreaterThanOrEqual(DOOR_HOLDS);
    expect(logs(s)).toMatch(/latch holds/);
    expect(logs(s)).toMatch(/breaks in/);
  });

  it('hands lift the latch, and a brute walks through the wood', () => {
    const guard = shutOn('monk_enemy');
    for (let i = 0; i < 8 && guard.cell.type === TileType.DoorClosed; i++) guard.s.eng.waitTurn();
    expect(guard.cell.type).toBe(TileType.DoorOpen);
    const brute = shutOn('brute');
    for (let i = 0; i < 8 && brute.cell.type === TileType.DoorClosed; i++) brute.s.eng.waitTurn();
    expect(brute.cell.type).toBe(TileType.Floor);
    expect(logs(brute.s)).toMatch(/smashes straight through/);
  });

  it('a door the dungeon left shut is loose: beasts still nose through it', () => {
    const s = stage(['###########', '#..@+...a.#', '###########'], [{ mark: 'a', kind: 'rat', state: 'hunting' }]);
    s.foes.a.targetX = s.at('@').x;
    s.foes.a.targetY = s.at('@').y;
    const cell = getTile(s.floor, s.at('@').x + 1, s.at('@').y)!;
    for (let i = 0; i < 8 && cell.type === TileType.DoorClosed; i++) s.eng.waitTurn();
    expect(cell.type).toBe(TileType.DoorOpen);
  });

  it('every kind has a way with doors', () => {
    expect([doorCraft('rat'), doorCraft('golem'), doorCraft('thief')]).toEqual(['beast', 'breaker', 'hands']);
  });
});

describe('foes and ground that hurts', () => {
  const ROOM = ['#########', '#.......#', '#.@..a..#', '#.......#', '#########'];

  it('a wary foe steps out of gas; a relentless one ignores it', () => {
    for (const [kind, moves] of [['monk_enemy', true], ['skeleton', false]] as const) {
      const s = stage(ROOM, [{ mark: 'a', kind }]);
      s.eng.state.hero.torchStance = 'doused';
      const p = s.at('a');
      cellAt(s, 'a').toxicGas = 9;
      const e = s.foes.a;
      e.aiState = 'investigating';
      e.targetX = p.x;
      e.targetY = p.y;
      e.search = { left: 9, x: p.x, y: p.y, step: 0, arrived: false };
      s.eng.waitTurn();
      expect(getTile(s.floor, e.x, e.y)!.toxicGas > GAS_HURTS, kind).toBe(!moves);
      expect(RELENTLESS.has(kind)).toBe(!moves);
    }
  });

  it('waits for flame in a corridor to die down, but not for ever', () => {
    const s = stage(['############', '#.@......a.#', '############'], [{ mark: 'a', kind: 'monk_enemy', state: 'hunting' }]);
    const e = s.foes.a;
    e.alerted = true;
    const y = s.at('a').y;
    const wall = s.at('a').x - 2;
    let waited = 0;
    for (let i = 0; i < HOLD_LIMIT + 6 && e.x > wall; i++) {
      getTile(s.floor, wall, y)!.fire = 5; // a fire that never goes out
      const before = e.x;
      s.eng.waitTurn();
      if (e.x === before) {
        waited++;
        if (e.held) expect(getEnemyIntent(e, s.floor, s.eng.state.hero).label).toMatch(/Waiting|strike|Fleeing/);
      }
    }
    expect(waited).toBeGreaterThanOrEqual(HOLD_LIMIT);
    expect(e.x).toBeLessThanOrEqual(wall);
  });

  it('a frightened foe will not back into lava; a terrified one looks at nothing', () => {
    for (const terror of [false, true]) {
      const s = stage(['######', '#.@a.#', '######'], [{ mark: 'a', kind: 'monk_enemy', state: 'fleeing' }]);
      const e = s.foes.a;
      const lava = getTile(s.floor, s.at('a').x + 1, s.at('a').y)!;
      lava.type = TileType.Lava;
      e.fleeTurns = 9;
      if (terror) applyStatus(e.statuses, 'terror', 5, 1, 'test');
      s.eng.waitTurn();
      expect(e.x === s.at('a').x + 1, `terror ${terror}`).toBe(terror);
    }
  });
});

describe('firebrand', () => {
  const setUp = (ground: Partial<{ oil: number }>) => {
    const s = stage(['##########', '#..@...a.#', '#........#', '##########'], [{ mark: 'a', kind: 'cinder_herald', state: 'hunting' }]);
    s.foes.a.alerted = true;
    Object.assign(cellAt(s, '@'), ground);
    return s;
  };

  it('is thrown at a hero standing in oil, a turn after it is marked', () => {
    const s = setUp({ oil: 10 });
    s.eng.waitTurn();
    expect(s.foes.a.windup).toMatchObject({ moveId: 'firebrand' });
    expect(logs(s)).toMatch(/raises a brand/);
    s.eng.waitTurn();
    expect(hasStatus(s.eng.state.hero.statuses, 'burning')).toBe(true);
  });

  it('misses a hero who got off it, and is never raised on bare stone', () => {
    const s = setUp({ oil: 10 });
    s.eng.waitTurn();
    s.eng.moveOrAct(-1, 0);
    s.eng.moveOrAct(-1, 1);
    expect(logs(s)).toMatch(/lights the ground you left/);
    const bare = setUp({});
    for (let i = 0; i < 4; i++) {
      bare.eng.waitTurn();
      expect(bare.foes.a.windup?.moveId).not.toBe('firebrand');
    }
  });
});

describe('the fight for the light', () => {
  const lamp = (torch: 'bright' | 'low') => {
    const s = stage(['##########', '#........#', '#.@....a.#', '#........#', '##########'], [{ mark: 'a', kind: 'succubus', state: 'hunting' }], { torch });
    const p = { fx: s.at('@').x + 3, fy: s.at('@').y - 1 };
    s.floor.sconces = [{ id: 'l', x: p.fx, y: p.fy - 1, ...p, lit: true, roomId: 0 }];
    s.foes.a.alerted = true;
    s.foes.a.moveCooldown = 20;
    return s;
  };

  it('a snuffer puts out the lamp of a hero whose torch is low, once', () => {
    const s = lamp('low');
    expect(getEnemyIntent(s.foes.a, s.floor, s.eng.state.hero).label).toMatch(/sconce/);
    for (let i = 0; i < 5 && s.floor.sconces![0].lit; i++) s.eng.waitTurn();
    expect(s.floor.sconces![0].lit).toBe(false);
    expect(logs(s)).toMatch(/pinches out/);
    s.floor.sconces![0].lit = true;
    for (let i = 0; i < 5; i++) s.eng.waitTurn();
    expect(s.floor.sconces![0].lit).toBe(true);
  });

  it('has no quarrel with a lamp when the hero carries a bright torch', () => {
    const s = lamp('bright');
    for (let i = 0; i < 5; i++) s.eng.waitTurn();
    expect(s.floor.sconces![0].lit).toBe(true);
  });
});

describe('gas seeps', () => {
  const CELLAR = ['###############', '#.............#', '#.............#', '#......s......#', '#.............#', '#@............#', '###############'];
  const seeped = () => {
    const s = stage(CELLAR, []);
    s.floor.seeps = [{ ...s.at('s'), roomId: 0 }];
    return s;
  };
  const thick = (s: Stage) => s.floor.tiles.filter((t) => t.toxicGas > GAS_HURTS).length;
  const run = (s: Stage, n: number) => {
    for (let i = 0; i < n; i++) {
      tickSeeps(s.floor, [s.eng.state.hero], () => {});
      tickEnvironment(s.floor, s.eng.state.hero, new SeededRNG(i + 1), new EventBus(), cb);
    }
  };

  it.each([1, 12])('the cloud settles at a few tiles and stays there (depth %i)', (depth) => {
    const s = seeped();
    s.floor.depth = depth;
    run(s, 40);
    const at40 = thick(s);
    expect(at40).toBeGreaterThanOrEqual(1);
    expect(at40).toBeLessThanOrEqual(25);
    run(s, 200);
    expect(Math.abs(thick(s) - at40)).toBeLessThanOrEqual(1);
  });

  it('fire burns it off for good, and gives light meanwhile', () => {
    const s = seeped();
    run(s, 20);
    igniteArea(s.floor, s.at('s').x, s.at('s').y, 0);
    run(s, 3);
    expect(s.floor.seeps![0].state).toBe('lit');
    expect(cellAt(s, 's').fire).toBeGreaterThan(0);
    run(s, SEEP_BURNS + 5);
    expect(s.floor.seeps).toHaveLength(0);
    expect(s.floor.tiles.some((t) => t.fire > 0 || t.toxicGas > 0)).toBe(false);
  });

  it('frost plugs it for a while, cleansing for good', () => {
    const s = seeped();
    frostBurst(s.floor, s.at('s').x, s.at('s').y, 1, s.eng.state.hero, new EventBus());
    run(s, 10);
    expect(thick(s)).toBe(0);
    run(s, 40);
    expect(thick(s)).toBeGreaterThan(0);
    purifyArea(s.floor, s.at('s').x, s.at('s').y, 2);
    run(s, 30);
    expect(thick(s)).toBe(0);
  });
});

describe('chains end', () => {
  it('a whole room of grass, oil, gas, ice and a seep burns itself out', () => {
    const s = stage(Array.from({ length: 14 }, (_, y) => (y === 0 || y === 13 ? '#'.repeat(24) : y === 1 ? `#@${'.'.repeat(21)}#` : `#${'.'.repeat(22)}#`)), []);
    const rng = new SeededRNG(9);
    for (const t of s.floor.tiles) {
      if (t.type !== TileType.Floor) continue;
      const k = rng.next();
      if (k < 0.5) t.type = TileType.HighGrass;
      else if (k < 0.65) t.oil = 10;
      else if (k < 0.8) t.toxicGas = 8;
      else if (k < 0.9) Object.assign(t, { type: TileType.Ice, ice: 12 });
    }
    igniteArea(s.floor, 6, 6, 1);
    let turns = 0;
    const r = new SeededRNG(3);
    while (s.floor.tiles.some((t) => t.fire > 0 || t.type === TileType.Ice || t.toxicGas > 0) && turns < 400) {
      tickEnvironment(s.floor, s.eng.state.hero, r, new EventBus(), cb);
      turns++;
    }
    expect(turns).toBeLessThan(120);
  });

  it('says what the ground is doing and for how long', () => {
    const s = stage(['####', '#@.#', '####'], []);
    const c = cellAt(s, '@');
    c.fire = 3;
    expect(describeGround(c)).toMatchObject({ title: 'Fire', detail: expect.stringContaining('3 turns') });
    c.fire = 0;
    c.toxicGas = 2;
    expect(describeGround(c)?.title).toBe('Toxic Gas');
    c.toxicGas = 0;
    expect(describeGround(c)).toBeNull();
  });
});

it('barricades and doors give way to more than fire', () => {
  const s = stage(['#####', '#@..#', '#####'], []);
  const b = getTile(s.floor, s.at('@').x + 1, s.at('@').y)!;
  b.type = TileType.Barricade;
  s.eng.state.hero.equipment.weapon = createItemFromTemplate('dagger', 'd', { identified: true });
  s.eng.moveOrAct(1, 0);
  expect(b.type).toBe(TileType.Barricade);
  s.eng.state.hero.equipment.weapon = createItemFromTemplate('war_hammer', 'w', { identified: true });
  s.eng.moveOrAct(1, 0);
  expect(b.type).toBe(TileType.Floor);
});
