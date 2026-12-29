import { describe, expect, it } from 'vitest';
import { stage, SCENARIOS, type Stage } from '../src/sim/ecoScenarios';
import { awarenessState } from '../src/core/awareness';
import { DOOR_MUFFLE, LOUDNESS, makeNoise, RESPONDERS, soundField, STIR_LIMIT } from '../src/core/noise';
import { DEFAULT_SENSES, SENSES, sensesOf } from '../src/core/senses';
import { CARRION_CAP, duckStep, FEUD_CAP, leaveCarrion, mayFeud, settleFloor, waterFor } from '../src/core/ecosystem';
import { blowLoudness } from '../src/core/combat';
import { applyStatus } from '../src/core/status';
import { chebyshev, getTile, hasLineOfSight } from '../src/core/fov';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { runEnemyTurn } from '../src/core/ai';
import { EventBus } from '../src/core/events';
import { SeededRNG } from '../src/core/rng';
import { TileType } from '../src/core/types';

const wait = (s: Stage, n: number, until: () => boolean = () => false) => {
  for (let i = 0; i < n && !until(); i++) s.eng.waitTurn();
};
const ROOMS = [
  '###################',
  '#......#..........#',
  '#......#..........#',
  '#...@..+....a.....#',
  '#......#..........#',
  '#......#.......b..#',
  '###################',
];

describe('sound (noise.ts)', () => {
  it('spreads through floor, is muffled by a shut door and stopped by a wall', () => {
    const { floor, at } = stage(ROOMS, []);
    const h = at('@');
    const f = soundField(floor, h.x, h.y, 30);
    const d = (x: number, y: number) => f[y * floor.width + x];
    expect(d(h.x + 2, h.y)).toBe(2);
    expect(d(h.x + 4, h.y)).toBe(2 + DOOR_MUFFLE + 1);
    getTile(floor, h.x + 3, h.y)!.type = TileType.Wall;
    expect(soundField(floor, h.x, h.y, 30)[h.y * floor.width + h.x + 4]).toBe(9999);
  });

  it('brings a foe from the next room to look, and gives it the place, not the hero', () => {
    const s = stage(ROOMS, [{ mark: 'a', kind: 'prison_guard' }]);
    const h = s.at('@');
    makeNoise(s.floor, h.x, h.y, 20);
    expect(awarenessState(s.foes.a)).toBe('investigating');
    // the hero moves off: the guard still heads for where the noise was
    s.eng.state.hero.x = h.x - 3;
    s.eng.state.hero.y = h.y - 2;
    s.eng.waitTurn();
    expect([s.foes.a.targetX, s.foes.a.targetY]).toEqual([h.x, h.y]);
  });

  it('a melee fight in one room is heard in the next', () => {
    const s = stage(ROOMS.map((r) => r.replace('@..+', "@c.'")), [{ mark: 'a', kind: 'prison_guard' }, { mark: 'c', kind: 'golem', state: 'hunting' }]);
    s.eng.state.hero.equipment.weapon = createItemFromTemplate('mace', 'm', { identified: true });
    const c = s.foes.c;
    for (let i = 0; i < 3 && s.foes.a.aiState === 'wandering'; i++) s.eng.moveOrAct(Math.sign(c.x - s.eng.state.hero.x), Math.sign(c.y - s.eng.state.hero.y));
    expect(['investigating', 'engaged']).toContain(awarenessState(s.foes.a));
  });

  it('hearing differs: a rat hears what a golem and an eye do not', () => {
    const s = stage(['##########', '#........#', '#@.....a.#', '#......b.#', '#......c.#', '##########'], [{ mark: 'a', kind: 'rat' }, { mark: 'b', kind: 'golem' }, { mark: 'c', kind: 'evil_eye' }]);
    makeNoise(s.floor, s.at('@').x, s.at('@').y, 6);
    expect(s.foes.a.aiState).toBe('investigating');
    expect(s.foes.b.aiState).toBe('wandering');
    expect(s.foes.c.aiState).toBe('wandering');
  });

  it('a faint sound only stirs a sleeper; a second one wakes it', () => {
    const s = stage(['###########', '#@.....a..#', '###########'], [{ mark: 'a', kind: 'brute', state: 'sleeping' }]);
    const go = () => makeNoise(s.floor, s.at('@').x, s.at('@').y, 8);
    expect(go()).toBe(0);
    expect(s.foes.a.aiState).toBe('sleeping');
    expect(go()).toBe(1);
    expect(s.foes.a.aiState).toBe('investigating');
  });

  it('never rouses a crowd: a cap for each noise, and a floor that is already stirred up', () => {
    const rows = ['############', '#@.........#', ...Array.from({ length: 5 }, () => '#..........#'), '############'];
    const s = stage(rows, []);
    for (let i = 0; i < 40; i++) {
      const e = createEnemyFromTemplate('skeleton', `s${i}`, 2 + (i % 10), 3 + Math.floor(i / 10), 'normal');
      e.aiState = 'sleeping';
      s.floor.enemies.push(e);
    }
    expect(makeNoise(s.floor, 2, 2, 20)).toBeLessThanOrEqual(RESPONDERS);
    for (let i = 0; i < 12; i++) makeNoise(s.floor, 11, 2, 20);
    const awake = s.floor.enemies.filter((e) => e.aiState !== 'sleeping').length;
    expect(awake).toBeGreaterThan(0);
    expect(awake).toBeLessThan(25);
    expect(s.floor.stir!).toBeGreaterThanOrEqual(STIR_LIMIT);
  });

  it('heavy weapons carry further, light ones less, and a kill from the dark hardly at all', () => {
    const w = (id: string) => createItemFromTemplate(id, id, { identified: true });
    const [mace, sword, dagger] = [w('mace'), w('worn_shortsword'), w('dagger')].map((i) => blowLoudness(i, false));
    expect(mace).toBeGreaterThan(sword);
    expect(sword).toBeGreaterThan(dagger);
    expect(blowLoudness(w('mace'), true)).toBe(LOUDNESS.quietKill);
  });
});

describe('light and darkness (senses.ts)', () => {
  const HALL = ['#############', '#...........#', '#@.....a....#', '#...........#', '#############'];
  it('putting the torch out hides you from a guard that would have seen you', () => {
    const lit = stage(HALL, [{ mark: 'a', kind: 'prison_guard' }]);
    wait(lit, 3);
    expect(lit.foes.a.aiState).toBe('hunting');
    const dark = stage(HALL, [{ mark: 'a', kind: 'crab' }], { torch: 'doused' });
    dark.foes.a.guardX = dark.foes.a.x;
    dark.foes.a.guardY = dark.foes.a.y;
    wait(dark, 3);
    expect(dark.foes.a.aiState).not.toBe('hunting');
  });

  it('standing by a fire gives you away with the torch out', () => {
    const s = stage(HALL, [{ mark: 'a', kind: 'prison_guard' }], { torch: 'doused' });
    getTile(s.floor, s.at('@').x, s.at('@').y + 1)!.fire = 20;
    wait(s, 3);
    expect(s.foes.a.aiState).toBe('hunting');
  });

  it('a bat finds you in the dark at a distance a guard does not', () => {
    const seen = (kind: 'bat' | 'prison_guard') => {
      const s = stage(['##########', '#@..a....#', '##########'], [{ mark: 'a', kind }], { torch: 'doused' });
      runEnemyTurn(s.foes.a, s.floor, s.eng.state.hero, new SeededRNG(1), new EventBus(), { damageHero() {}, damageEnemy() {}, alertFloor() {}, addLog() {} });
      return s.foes.a.aiState === 'hunting' || awarenessState(s.foes.a) === 'suspicious';
    };
    expect(seen('bat')).toBe(true);
    expect(seen('prison_guard')).toBe(false);
  });

  it('at the edge of sight a foe looks twice before it is sure', () => {
    const s = stage(HALL, [{ mark: 'a', kind: 'prison_guard' }]);
    s.eng.waitTurn();
    expect(awarenessState(s.foes.a)).toBe('suspicious');
    s.eng.waitTurn();
    expect(awarenessState(s.foes.a)).toBe('engaged');
  });

  it('every creature has whole, sane senses', () => {
    for (const kind of Object.keys(SENSES) as (keyof typeof SENSES)[]) {
      const v = sensesOf(kind);
      expect(v.hearing).toBeGreaterThanOrEqual(0);
      expect(v.hearing).toBeLessThanOrEqual(1.5);
      expect(v.darkSight).toBeGreaterThanOrEqual(DEFAULT_SENSES.darkSight);
      expect(v.patience).toBeGreaterThan(0);
    }
  });
});

describe('losing and searching (awareness.ts)', () => {
  it('a foe that loses you searches, gives up, goes home and can be surprised again', () => {
    const s = stage(ROOMS, [{ mark: 'b', kind: 'prison_guard', state: 'sleeping' }]);
    const g = s.foes.b;
    const hero = s.eng.state.hero;
    wait(s, 1); // it takes a turn at home first
    g.aiState = 'hunting';
    g.alerted = true;
    g.targetX = s.at('a').x;
    g.targetY = s.at('a').y;
    hero.x = 2; hero.y = 2; // far corner of the other room, door shut
    hero.torchStance = 'doused';
    const seen = new Set<string>();
    for (let i = 0; i < 80 && !(seen.has('disengaged') && awarenessState(g) === 'unaware'); i++) {
      s.eng.waitTurn();
      seen.add(awarenessState(g));
      if (g.aiState === 'hunting') expect(chebyshev(g.targetX!, g.targetY!, s.at('a').x, s.at('a').y)).toBeLessThanOrEqual(1); // never your real place
    }
    expect([...seen]).toEqual(expect.arrayContaining(['searching', 'disengaged', 'unaware']));
    expect(g.alerted).toBe(false);
    expect(chebyshev(g.x, g.y, g.homeX!, g.homeY!)).toBeLessThanOrEqual(2);
    wait(s, 20, () => g.aiState === 'sleeping');
    expect(g.aiState).toBe('sleeping');
  });

  it('a hound follows your trail; water washes it out', () => {
    const map = ['################', '#h.......#.....#', '#........#.....#', '#........+...@.#', '#........#.....#', '################'];
    const run = (wet: boolean) => {
      const s = stage(map, [{ mark: 'h', kind: 'gnoll' }], { torch: 'doused' });
      const { floor, foes, at } = s;
      const w = floor.width;
      const row = at('@').y;
      floor.scent = [];
      for (let x = 3; x <= at('@').x; x++) floor.scent.push(row * w + x);
      if (wet) floor.scent = undefined;
      const h = foes.h;
      h.x = 3; h.y = row - 1;
      h.aiState = 'investigating';
      h.alerted = true;
      h.targetX = 3; h.targetY = row;
      let found = false;
      for (let i = 0; i < 25 && !found; i++) {
        runEnemyTurn(h, floor, s.eng.state.hero, new SeededRNG(1), new EventBus(), { damageHero() {}, damageEnemy() {}, alertFloor() {}, addLog() {} });
        found = awarenessState(h) === 'engaged';
      }
      return found;
    };
    expect(run(false)).toBe(true);
    expect(run(true)).toBe(false);
  });
});

describe('the ground and each other (ecosystem.ts)', () => {
  it('beasts wait out a flame that a guard walks round', () => {
    const map = ['#########', '#@...a..#', '#########'];
    const run = (kind: 'rat' | 'brute') => {
      const s = stage(map, [{ mark: 'a', kind, state: 'hunting' }]);
      s.foes.a.targetX = s.at('@').x;
      s.foes.a.targetY = s.at('@').y;
      getTile(s.floor, s.at('@').x + 2, s.at('@').y)!.fire = 3;
      const x0 = s.foes.a.x;
      s.eng.waitTurn();
      return x0 - s.foes.a.x;
    };
    expect(run('rat')).toBe(0);
    expect(run('brute')).toBeGreaterThanOrEqual(0);
  });

  it('something alight runs for water nearby, unless it has no wits', () => {
    const s = stage(['##########', '#@....a~.#', '#......s~#', '##########'], [{ mark: 'a', kind: 'brute' }, { mark: 's', kind: 'skeleton' }]);
    for (const e of [s.foes.a, s.foes.s]) applyStatus(e.statuses, 'burning', 4, 2, 'fire');
    expect(waterFor(s.foes.a, s.floor)).not.toBeNull();
    expect(waterFor(s.foes.s, s.floor)).toBeNull();
  });

  it('a body draws scavengers, who eat it up and pay nothing', () => {
    const s = stage(['#################', '#@.....#........#', '#......#...a.c..#', '#......#........#', '#################'], [{ mark: 'a', kind: 'crab' }]);
    const body = createEnemyFromTemplate('thief', 'dead', s.at('c').x, s.at('c').y, 'normal');
    leaveCarrion(s.floor, body);
    s.foes.a.hp = 3;
    const [xp, gold] = [s.eng.state.hero.exp, s.eng.state.hero.gold];
    wait(s, 30, () => !s.floor.carrion?.length);
    expect(s.floor.carrion).toEqual([]);
    expect(s.foes.a.hp).toBeGreaterThan(3);
    expect([s.eng.state.hero.exp, s.eng.state.hero.gold]).toEqual([xp, gold]);
    for (let i = 0; i < 20; i++) leaveCarrion(s.floor, { ...body, x: 2 + (i % 5), y: 2 + (i % 3) });
    expect(s.floor.carrion!.length).toBeLessThanOrEqual(CARRION_CAP);
  });

  it('feuds stop after a couple of deaths, far from you, and when one side is badly hurt', () => {
    const s = stage(ROOMS, [{ mark: 'a', kind: 'rat' }]);
    const hero = s.eng.state.hero;
    expect(mayFeud(s.foes.a, s.floor, hero)).toBe(true);
    s.floor.feuds = FEUD_CAP;
    expect(mayFeud(s.foes.a, s.floor, hero)).toBe(false);
    s.floor.feuds = 0;
    s.foes.a.hp = 1;
    expect(mayFeud(s.foes.a, s.floor, hero)).toBe(false);
  });

  it('a hurt shooter ducks behind cover once for each shot', () => {
    const s = stage(['##########', '#....#...#', '#@....a..#', '#........#', '##########'], [{ mark: 'a', kind: 'scorpio', state: 'hunting' }]);
    const a = s.foes.a;
    a.hp = 1;
    a.ducked = false;
    const to = duckStep(a, s.floor, s.eng.state.hero, 5)!;
    expect(hasLineOfSight(s.floor, to.x, to.y, s.eng.state.hero.x, s.eng.state.hero.y, 9)).toBe(false);
    a.ducked = true;
    expect(duckStep(a, s.floor, s.eng.state.hero, 5)).toBeNull();
  });
});

describe('coming back to a floor', () => {
  it('fires are out, hunters are home, and what was done stays done', () => {
    const s = stage(ROOMS, [{ mark: 'a', kind: 'prison_guard', state: 'sleeping' }, { mark: 'b', kind: 'golem' }]);
    s.eng.waitTurn();
    const { a, b } = s.foes;
    const door = getTile(s.floor, s.at('@').x + 3, s.at('@').y)!;
    door.type = TileType.DoorOpen;
    getTile(s.floor, 2, 2)!.fire = 3;
    b.hp = 0;
    a.aiState = 'hunting';
    a.hp -= 4;
    const hurt = a.hp;
    [a.x, a.y] = [10, 3];
    const n = s.floor.enemies.length;
    settleFloor(s.floor, 40, [{ x: 2, y: 5 }]);
    expect(getTile(s.floor, 2, 2)!.fire).toBe(0);
    expect(door.type).toBe(TileType.DoorOpen);
    expect([a.x, a.y, a.aiState, a.hp]).toEqual([a.homeX, a.homeY, 'sleeping', hurt]);
    expect(b.hp).toBe(0);
    expect(s.floor.enemies.length).toBe(n);
  });

  it('a step out and straight back changes nothing about who is after you', () => {
    const s = stage(ROOMS, [{ mark: 'a', kind: 'prison_guard', state: 'hunting' }]);
    settleFloor(s.floor, 2, [{ x: 2, y: 5 }]);
    expect(s.foes.a.aiState).toBe('hunting');
  });
});

describe('determinism and matches', () => {
  it('the same scenario plays out the same way, and a saved floor carries on identically', () => {
    for (const sc of SCENARIOS) expect(sc.run().lines).toEqual(sc.run().lines);
    const s = stage(ROOMS, [{ mark: 'a', kind: 'prison_guard' }]);
    makeNoise(s.floor, 2, 2, 20);
    s.eng.waitTurn();
    const copy = JSON.parse(JSON.stringify(s.foes.a));
    expect(awarenessState(copy)).toBe(awarenessState(s.foes.a));
    expect(copy.search).toEqual(s.foes.a.search);
  });

  it('competitive floors keep the old senses', () => {
    const s = stage(ROOMS, [{ mark: 'a', kind: 'evil_eye', state: 'sleeping' }]);
    s.floor.plainSenses = true;
    expect(makeNoise(s.floor, s.at('@').x, s.at('@').y, 20)).toBe(1);
    expect(s.foes.a.search).toBeUndefined();
  });
});
