import { describe, expect, it } from 'vitest';
import { GameEngine, migrateSaveState } from '../src/core/engine';
import { createEnemyFromTemplate, createItemFromTemplate } from '../src/core/content';
import { environmentLitTiles, illuminationAt, LIGHT_PROFILES, torchStrength } from '../src/core/illumination';
import { runEnemyTurn } from '../src/core/ai';
import { MIND_FLOOR } from '../src/core/encounter';
import { EventBus } from '../src/core/events';
import { SeededRNG } from '../src/core/rng';
import { darknessMult, REGION_DARK, SANITY, TORCH_STEADIES, sanityOf, sanityOutlook, sanityState, sanityTier, tickSanity } from '../src/core/sanity';
import { CUE_EVERY, psycheCue } from '../src/core/psyche';
import { floorBudget, HOLLOW, hollowSpot, inRealLight, maxStage } from '../src/core/hollow';
import { gloamSight, visibleMarks } from '../src/core/spectral';
import { generateFloor } from '../src/core/dungeon';
import { applyStatus } from '../src/core/status';
import { shadowcastTiles } from '../src/core/fov';
import { TORCH_MAX } from '../src/core/light';
import { CoopEngine } from '../src/core/coopEngine';
import { TileType, type DungeonFloor, type RegionId } from '../src/core/types';

/** An empty, unlit stone hall at this depth, hero in the middle, nobody else about. */
function hall(depth = 12, region: RegionId = 'caves') {
  const eng = new GameEngine({ seed: `SAN-${depth}`, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
  const floor = eng.getFloor();
  Object.assign(floor, { depth, region, torches: [], sconces: [], flares: [], campfires: [], stations: [], enemies: [], groundItems: [], chests: [], shrines: [], barrels: [], ambushes: [], encounters: [], vignettes: [], stories: [], landmark: undefined, chamber: undefined, spectral: undefined, modifier: undefined, inscription: undefined, wayside: undefined, explorer: undefined, questNpc: undefined, guttering: undefined, challengeRooms: [], puzzles: [], hollow: undefined });
  for (let y = 0; y < floor.height; y++) for (let x = 0; x < floor.width; x++) {
    const t = floor.tiles[y * floor.width + x];
    const edge = x === 0 || y === 0 || x === floor.width - 1 || y === floor.height - 1;
    Object.assign(t, { type: edge ? TileType.Wall : TileType.Floor, roomId: 0, fire: 0, toxicGas: 0, paralyticGas: 0, trap: undefined, steam: 0, oil: 0 });
  }
  floor.rooms = [{ id: 0, x: 1, y: 1, w: floor.width - 2, h: floor.height - 2, kind: 'standard' }];
  const hero = eng.state.hero;
  hero.x = Math.floor(floor.width / 2);
  hero.y = Math.floor(floor.height / 2);
  hero.statuses = [];
  hero.sanity = 100;
  eng.recomputeFOV();
  return { eng, floor, hero, at: (dx: number, dy: number) => floor.tiles[(hero.y + dy) * floor.width + hero.x + dx] };
}
const dark = (h: { hero: { torchFuel?: number } }) => { h.hero.torchFuel = 0; };

describe('logical illumination', () => {
  it('falls off with distance, stops at the radius, and is blocked by walls, shut doors and steam', () => {
    const h = hall();
    dark(h);
    h.floor.sconces = [{ id: 's', x: h.hero.x + 1, y: h.hero.y, fx: h.hero.x + 1, fy: h.hero.y, lit: true, roomId: 0 }];
    const at = (d: number) => illuminationAt(h.floor, h.hero.x + 1 - d, h.hero.y).brightness;
    expect(at(0)).toBeGreaterThan(at(2));
    expect(at(2)).toBeGreaterThan(at(4));
    expect(at(LIGHT_PROFILES.sconce.radius + 1)).toBe(0);
    for (const block of [TileType.Wall, TileType.DoorClosed]) {
      h.at(-1, 0).type = block;
      expect(illuminationAt(h.floor, h.hero.x - 2, h.hero.y).brightness).toBe(0);
    }
    h.at(-1, 0).type = TileType.Floor;
    h.at(-1, 0).steam = 3;
    expect(illuminationAt(h.floor, h.hero.x - 2, h.hero.y).brightness).toBe(0);
  });

  it('adds overlapping lights, never past full, and counts one of each kind', () => {
    const h = hall();
    dark(h);
    h.at(1, 0).type = TileType.Lava;
    const one = illuminationAt(h.floor, h.hero.x, h.hero.y);
    for (const [dx, dy] of [[1, 1], [1, -1], [0, 1], [0, -1]]) h.at(dx, dy).type = TileType.Lava;
    expect(illuminationAt(h.floor, h.hero.x, h.hero.y).comfort).toBeCloseTo(one.comfort, 5);
    h.floor.torches = [{ x: h.hero.x - 1, y: h.hero.y }];
    const two = illuminationAt(h.floor, h.hero.x, h.hero.y);
    expect(two.comfort).toBeGreaterThan(one.comfort);
    expect(two.brightness).toBeLessThanOrEqual(1);
  });

  it('tells seeing from safety: crystal is bright and cold, a torch is both', () => {
    const h = hall();
    dark(h);
    h.at(1, 0).type = TileType.Crystal;
    expect(illuminationAt(h.floor, h.hero.x, h.hero.y).band).toBe('weak');
    h.hero.torchFuel = TORCH_MAX;
    expect(illuminationAt(h.floor, h.hero.x, h.hero.y, { hero: h.hero }).band).toBe('warm');
  });

  it('weakens a carried torch as the oil runs out, with no jitter', () => {
    const h = hall();
    const s = [450, 90, 60, 30, 5].map((f) => torchStrength({ ...h.hero, torchFuel: f }));
    for (let i = 1; i < s.length; i++) expect(s[i]).toBeLessThanOrEqual(s[i - 1]);
    expect(s[0]).toBe(1);
    expect(torchStrength({ ...h.hero, torchFuel: 0 })).toBe(0);
    expect(new Set(Array.from({ length: 20 }, () => sanityOutlook(h.floor, h.hero).rate)).size).toBe(1);
  });

  it('keeps lava, wall torches and burning foes visible from the dark, and never through a wall', () => {
    const h = hall();
    dark(h);
    h.at(6, 0).type = TileType.Lava;
    h.floor.torches = [{ x: h.hero.x - 6, y: h.hero.y }];
    const foe = createEnemyFromTemplate('rat', 'r', h.hero.x, h.hero.y - 5);
    applyStatus(foe.statuses, 'burning', 5, 1, 'test');
    h.floor.enemies.push(foe);
    h.eng.recomputeFOV();
    expect(h.at(6, 0).visible).toBe(true);
    expect(h.at(-6, 0).visible).toBe(true);
    expect(h.at(0, -5).visible).toBe(true);
    expect(h.at(4, 4).visible).toBe(false);
    for (let dy = -8; dy <= 8; dy++) h.at(4, dy).type = TileType.Wall;
    const seen = shadowcastTiles(h.floor, h.hero.x, h.hero.y, 8);
    expect(environmentLitTiles(h.floor, h.hero.x, h.hero.y, 8, seen).has(h.hero.y * h.floor.width + h.hero.x + 6)).toBe(false);
  });
});

describe('sanity', () => {
  it('has five states at the agreed lines', () => {
    const tiers = [100, 80, 79, 60, 59, 40, 39, 20, 19, 0].map(sanityTier);
    expect(tiers).toEqual([0, 0, 1, 1, 2, 2, 3, 3, 4, 4]);
  });

  it('gives a grace period, then costs 2 a turn in full dark (scaled by region)', () => {
    const h = hall();
    dark(h);
    for (let i = 0; i < SANITY.grace; i++) tickSanity(h.floor, h.hero);
    expect(sanityOf(h.hero)).toBe(100);
    tickSanity(h.floor, h.hero);
    expect(sanityOf(h.hero)).toBeCloseTo(100 - 2 * REGION_DARK.caves.drain, 5);
  });

  it('one step into light does not reset the grace', () => {
    const h = hall();
    dark(h);
    for (let i = 0; i < 12; i++) tickSanity(h.floor, h.hero);
    const before = sanityOf(h.hero);
    h.hero.torchFuel = 60;
    h.hero.torchStance = 'low';
    tickSanity(h.floor, h.hero);
    dark(h);
    tickSanity(h.floor, h.hero);
    expect(sanityOf(h.hero)).toBeLessThan(before);
  });

  it('never moves without a committed turn', () => {
    const h = hall();
    dark(h);
    h.hero.sanity = 55;
    const snap = JSON.stringify([h.hero.sanity, h.hero.darkTurns, h.eng.state.turn]);
    h.eng.recomputeFOV();
    for (let i = 0; i < 50; i++) sanityOutlook(h.floor, h.hero);
    h.eng.setTorchStance('low');
    h.eng.inspectTile(h.hero.x + 1, h.hero.y);
    expect(JSON.stringify([h.hero.sanity, h.hero.darkTurns, h.eng.state.turn])).toBe(snap);
    h.eng.waitTurn();
    expect(h.hero.darkTurns).toBe(1);
  });

  it('mends by a healthy torch, holds by firelight, and free comfort runs out', () => {
    const h = hall();
    h.hero.sanity = 50;
    tickSanity(h.floor, h.hero);
    expect(sanityOf(h.hero)).toBeCloseTo(51.5, 5);
    dark(h);
    h.floor.torches = [{ x: h.hero.x + 1, y: h.hero.y }];
    tickSanity(h.floor, h.hero);
    expect(sanityOf(h.hero)).toBeCloseTo(51.5, 5);
    h.floor.campfires = [{ id: 'c', x: h.hero.x, y: h.hero.y + 1, roomId: 0 }];
    h.hero.sanity = 20;
    for (let i = 0; i < 200; i++) tickSanity(h.floor, h.hero);
    expect(sanityOf(h.hero)).toBeCloseTo(20 + SANITY.solacePerFloor, 0);
    expect(sanityOutlook(h.floor, h.hero).trend).toBe('steady');
  });

  it('resistances stack but never switch the dark off', () => {
    const h = hall();
    Object.assign(h.hero, { heroClass: 'rogue', sanityWard: 10, talents: { rogue_gloomwalk: 1, ks_gloomborn: 1 } });
    h.hero.equipment.ring = createItemFromTemplate('ring_gloam', 'g');
    expect(darknessMult(h.hero)).toBe(SANITY.minResist);
  });

  it('candle and cordial work from the bag and cost one each', () => {
    const h = hall();
    dark(h);
    h.hero.sanity = 30;
    h.hero.inventory.push(createItemFromTemplate('vigil_candle', 'vc'), createItemFromTemplate('wick_cordial', 'wc'));
    expect(h.eng.useItem('wc')).toBe(true);
    expect(sanityOf(h.hero)).toBeCloseTo(65, 0);
    expect(h.eng.useItem('vc')).toBe(true);
    const now = sanityOf(h.hero);
    h.eng.waitTurn();
    expect(sanityOf(h.hero)).toBeGreaterThan(now);
    expect(h.hero.inventory.some((i) => i.id === 'vc' || i.id === 'wc')).toBe(false);
  });

  it('turns an old dread meter into sanity, once', () => {
    const h = hall();
    const raw = JSON.parse(JSON.stringify(h.eng.state));
    delete raw.hero.sanity;
    raw.hero.dread = 30;
    const s = migrateSaveState(raw);
    expect(s.hero.sanity).toBe(70);
    expect('dread' in s.hero).toBe(false);
  });
});

describe('what the mind makes up', () => {
  it('starts below Composed, comes more often as sanity falls, repeats exactly and never twice running', () => {
    const h = hall();
    const run = (v: number) => {
      h.hero.sanity = v;
      return Array.from({ length: 240 }, (_, t) => psycheCue(h.floor, h.hero, t + 1)).filter(Boolean).map((c) => c!.kind);
    };
    expect(run(100)).toEqual([]);
    const counts = [70, 50, 30, 10].map((v) => run(v).length);
    for (let i = 1; i < 4; i++) expect(counts[i]).toBeGreaterThan(counts[i - 1]);
    expect(run(10)).toEqual(run(10));
    expect(CUE_EVERY[4]).toBeGreaterThanOrEqual(5);
    for (const v of [70, 50, 30, 10]) run(v).forEach((k, i, a) => i && expect(k).not.toBe(a[i - 1]));
  });

  it('never touches health, items, foes or the random stream', () => {
    const h = hall();
    h.hero.sanity = 5;
    const snap = () => JSON.stringify([h.hero, h.floor.enemies, h.floor.groundItems, h.eng.state.rngState]);
    const before = snap();
    for (let t = 1; t < 100; t++) psycheCue(h.floor, h.hero, t);
    expect(snap()).toBe(before);
  });
});

describe('The Hollow', () => {
  /** Wait in the dark until `stop`, healing so only the dark is on trial. */
  function wait(h: ReturnType<typeof hall>, turns: number, stop: () => boolean): number {
    for (let i = 0; i < turns; i++) {
      if (stop()) return i;
      h.hero.hp = h.hero.maxHp;
      h.hero.hunger = 0;
      h.eng.waitTurn();
    }
    return turns;
  }
  const hollow = (f: DungeonFloor) => f.enemies.find((e) => e.kind === 'hollow');

  it('escalates in order: a warning, a shape, a follower, then a hunter', () => {
    const h = hall(12);
    dark(h);
    wait(h, 120, () => hollow(h.floor)?.hollow?.phase === 'hunt');
    const log = h.eng.state.log.map((l) => l.text).join('\n');
    const order = ['has noticed', 'stands watching', 'is following', 'stops following'].map((t) => log.indexOf(t));
    expect(order.every((i) => i >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(hollow(h.floor)!.hollow!.phase).toBe('hunt');
  });

  it('comes only to dark, safe ground at a distance, and only so deep and so often', () => {
    const h = hall(12);
    dark(h);
    wait(h, 120, () => Boolean(hollow(h.floor)));
    const e = hollow(h.floor)!;
    expect(Math.max(Math.abs(e.x - h.hero.x), Math.abs(e.y - h.hero.y))).toBeGreaterThanOrEqual(HOLLOW.minDist - 1);
    expect(inRealLight(h.floor, e.x, e.y, [h.hero])).toBe(false);
    expect([1, 2].map(maxStage)).toEqual([1, 1]);
    expect(floorBudget(5)).toBe(0);
    const shallow = hall(2, 'sewers');
    dark(shallow);
    wait(shallow, 200, () => false);
    expect(hollow(shallow.floor)).toBeUndefined();
    expect(shallow.eng.state.status).toBe('playing');
  });

  it('is sent away by real light in a few turns', () => {
    const h = hall(12);
    dark(h);
    wait(h, 120, () => hollow(h.floor)?.hollow?.phase === 'hunt');
    h.hero.torchFuel = TORCH_MAX;
    h.hero.torchStance = 'bright';
    const n = wait(h, 40, () => !hollow(h.floor));
    expect(n).toBeLessThan(40);
    expect(h.hero.kills).toBe(0);
  });

  it('gives no experience, gold, loot or kill, and no more than the floor allows', () => {
    const h = hall(12);
    dark(h);
    let slain = 0;
    const before = [h.hero.exp, h.hero.level, h.hero.gold, h.hero.kills];
    for (let i = 0; i < 1500; i++) {
      h.hero.hp = h.hero.maxHp;
      h.hero.hunger = 0;
      h.hero.sanity = 0;
      const e = hollow(h.floor);
      if (e) {
        h.eng['applyDamageToEnemy'](e, 999, 'test', false);
        slain++;
      }
      h.eng.waitTurn();
    }
    expect(slain).toBe(floorBudget(12));
    expect([h.hero.exp, h.hero.level, h.hero.gold, h.hero.kills]).toEqual(before);
    expect(h.floor.groundItems).toEqual([]);
  });

  it('is one creature across a save and load, and replays the same', () => {
    const h = hall(12);
    dark(h);
    wait(h, 120, () => Boolean(hollow(h.floor)));
    const saved = JSON.parse(JSON.stringify(h.eng.state));
    const a = new GameEngine(saved.config, migrateSaveState(JSON.parse(JSON.stringify(saved))));
    const b = new GameEngine(saved.config, migrateSaveState(JSON.parse(JSON.stringify(saved))));
    expect(a.getFloor().enemies.filter((e) => e.kind === 'hollow').length).toBe(1);
    expect(a.state.hero.sanity).toBe(h.hero.sanity);
    for (let i = 0; i < 15; i++) { a.waitTurn(); b.waitTurn(); }
    expect(JSON.stringify(a.state)).toBe(JSON.stringify(b.state));
    expect(a.getFloor().hollow!.count).toBe(1);
  });

  it('can be seen coming from the dark, wherever there is a clear line to it', () => {
    const h = hall(12);
    dark(h);
    const e = createEnemyFromTemplate('hollow', 'h', h.hero.x + 6, h.hero.y);
    const rat = createEnemyFromTemplate('rat', 'r', h.hero.x - 6, h.hero.y);
    h.floor.enemies.push(e, rat);
    h.eng.recomputeFOV();
    expect(h.eng.getVisibleEnemies().map((v) => v.id)).toEqual(['h']);
    h.at(3, 0).type = TileType.Wall;
    h.eng.recomputeFOV();
    expect(h.at(6, 0).visible).toBe(false);
  });

  it('finds no spot when every reachable tile is lit', () => {
    const h = hall(12);
    dark(h);
    for (let y = 3; y < h.floor.height; y += 3) for (let x = 3; x < h.floor.width; x += 3) h.floor.torches.push({ x, y });
    expect(hollowSpot({ floor: h.floor, turn: 5, occupiedSet: () => new Set(), heroes: () => [h.hero] }, h.hero)).toBeNull();
  });
});

describe('what the dark is good for', () => {
  it('shows a mark only to a hero with their own light out, and reads it once', () => {
    const h = hall(12);
    h.floor.spectral = [{ x: h.hero.x + 2, y: h.hero.y, kind: 'veil', read: false }];
    expect(gloamSight(h.floor, h.hero)).toBe(false);
    h.hero.torchStance = 'doused';
    expect(visibleMarks(h.floor, h.hero).length).toBe(1);
    h.eng.moveOrAct(1, 0);
    h.eng.moveOrAct(1, 0);
    expect(h.floor.spectral[0].read).toBe(true);
    expect(h.hero.sanityWard).toBeGreaterThan(20);
    expect(visibleMarks(h.floor, h.hero)).toEqual([]);
  });

  it('places supplies and marks without moving anything else, the same for a seed', () => {
    let marks = 0;
    for (const d of [1, 3, 7, 9, 12, 14, 18, 22, 24]) {
      const make = () => { let n = 0; return generateFloor(d, 7000 + d, 'normal', () => `i${n++}`); };
      const a = make();
      expect(JSON.stringify(a.spectral ?? null)).toBe(JSON.stringify(make().spectral ?? null));
      for (const m of a.spectral ?? []) {
        marks++;
        expect(a.tiles[m.y * a.width + m.x].type).toBe(TileType.Floor);
      }
      if (d === 1) expect(a.groundItems.some((g) => g.item.templateId === 'vigil_candle')).toBe(true);
    }
    expect(marks).toBeGreaterThan(2);
  }, 60_000);
});

describe('co-op', () => {
  const settings = { seed: 'SANCOOP', difficulty: 'normal' as const, maxPlayers: 4, maxDepth: 25, hardcore: false, lootMode: 'free_for_all' as const, turnTimerSec: 0, isPublic: false, roomName: 'S' };
  function party() {
    const eng = new CoopEngine('SAN', settings, [{ playerId: 'a', name: 'A', heroClass: 'warrior' }, { playerId: 'b', name: 'B', heroClass: 'warrior' }]);
    const floor = eng.getFloor();
    Object.assign(floor, { depth: 12, region: 'caves', torches: [], sconces: [], flares: [], campfires: [], stations: [], enemies: [], groundItems: [], ambushes: [], landmark: undefined, chamber: undefined });
    for (let y = 1; y < floor.height - 1; y++) for (let x = 1; x < floor.width - 1; x++) Object.assign(floor.tiles[y * floor.width + x], { type: TileType.Floor, roomId: 0, fire: 0, steam: 0, trap: undefined });
    floor.rooms = [{ id: 0, x: 1, y: 1, w: floor.width - 2, h: floor.height - 2, kind: 'standard' }];
    const [a, b] = [eng.state.heroes.a, eng.state.heroes.b];
    Object.assign(a, { x: 6, y: 6, sanity: 60 });
    Object.assign(b, { x: 7, y: 6, sanity: 60 });
    return { eng, floor, a, b, tick: () => (eng as any).tickPartyAndEnvironment() };
  }

  it("keeps each hero's sanity apart, and an ally's torch helps", () => {
    const { a, b, floor, tick } = party();
    a.torchFuel = 0;
    tick();
    expect(sanityOf(b)).toBeGreaterThan(60);
    expect(sanityOutlook(floor, a, [b]).rate).toBeGreaterThan(sanityOutlook(floor, a, []).rate);
    b.x = 30;
    b.y = 20;
    for (let i = 0; i < 20; i++) tick();
    expect(sanityOf(a)).toBeLessThan(55);
    expect(sanityOf(b)).toBeGreaterThan(80);
  });

  it('sends a Hollow after the one in the dark, once, with no reward, and takes it away with its hero', () => {
    const { eng, a, b, floor, tick } = party();
    a.torchFuel = 0;
    b.x = 30;
    b.y = 20;
    a.sanity = 30;
    const here = () => floor.enemies.filter((e) => e.kind === 'hollow');
    for (let i = 0; i < 100 && !here().length; i++) tick();
    expect(here().length).toBe(1);
    expect(here()[0].hollow!.heroId).toBe('a');
    const copy = CoopEngine.fromState(JSON.parse(JSON.stringify(eng.state)));
    expect(copy.getFloor().enemies.filter((e) => e.kind === 'hollow').length).toBe(1);
    expect(copy.state.heroes.a.sanity).toBe(a.sanity);
    const before = [a.exp, a.gold, a.kills, floor.groundItems.length];
    (eng as any).damageEnemy(here()[0], 999, a, true);
    expect(here().length).toBe(0);
    expect([a.exp, a.gold, a.kills, floor.groundItems.length]).toEqual(before);
  });
});

it('names every state for the HUD', () => {
  expect(sanityState({ sanity: 10 }).label).toBe('Fractured');
});

describe('a torch steadies you only so far', () => {
  const settle = (h: ReturnType<typeof hall>, turns = 80) => { for (let i = 0; i < turns; i++) tickSanity(h.floor, h.hero); return sanityOf(h.hero); };

  it('mends fully in the first region and up to a line in each later one, lower the deeper', () => {
    const lines = (['sewers', 'prison', 'caves', 'metropolis', 'halls'] as RegionId[]).map((region, i) => {
      const h = hall(3 + i * 5, region);
      h.hero.sanity = 50;
      h.hero.torchFuel = TORCH_MAX;
      return settle(h);
    });
    expect(lines[0]).toBe(100);
    for (let i = 1; i < 5; i++) {
      expect(lines[i]).toBeLessThan(lines[i - 1]);
      expect(lines[i]).toBeGreaterThanOrEqual(Object.values(TORCH_STEADIES)[i]);
      expect(lines[i]).toBeLessThan(Object.values(TORCH_STEADIES)[i] + 3);
    }
  });

  it('never takes anything away, says why it stops, and a fire does the rest out of the floor\'s comfort', () => {
    const h = hall(22, 'halls');
    h.hero.torchFuel = TORCH_MAX;
    h.hero.sanity = 90;
    expect(settle(h, 10)).toBe(90);
    expect(sanityOutlook(h.floor, h.hero).reason).toMatch(/a fire would do more/);
    h.floor.sconces = [{ id: 's', x: h.hero.x + 1, y: h.hero.y, fx: h.hero.x + 1, fy: h.hero.y, lit: true, roomId: 0 }];
    expect(settle(h)).toBe(100);
    expect(h.floor.solace![h.hero.id]).toBeCloseTo(10, 0);
  });

  it('a Veil Siren that hurts frays the mind, never past the floor, and not in a match', () => {
    const run = (competitive: boolean) => {
      const h = hall(17, 'metropolis');
      const foe = createEnemyFromTemplate('succubus', 'siren', h.hero.x + 1, h.hero.y);
      Object.assign(foe, { aiState: 'hunting', alerted: true, accuracy: 999 });
      h.floor.enemies = [foe];
      let hits = 0;
      for (let t = 0; t < 60; t++) {
        Object.assign(foe, { x: h.hero.x + 1, y: h.hero.y, statuses: [] });
        h.hero.hp = h.hero.maxHp = 9999;
        const before = h.hero.hp;
        runEnemyTurn(foe, h.floor, h.hero, new SeededRNG(t), new EventBus(), { damageHero: (n) => { h.hero.hp -= n; }, damageEnemy: () => {}, alertFloor: () => {}, addLog: () => {} }, { competitive });
        if (h.hero.hp < before) hits++;
      }
      return { hits, mind: sanityOf(h.hero) };
    };
    const real = run(false);
    expect(real.hits).toBeGreaterThan(0);
    expect(real.mind).toBeLessThan(100);
    expect(real.mind).toBeGreaterThanOrEqual(MIND_FLOOR);
    expect(run(true).mind).toBe(100);
  });
});
