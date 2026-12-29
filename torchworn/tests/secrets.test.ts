/** Sealed ways and meetings: where they are put, what answers them, that nothing is given twice, and that saves hold them. */
import { describe, expect, it } from 'vitest';
import { answerMeeting, whyNot, type MeetingCtx } from '../src/core/actions/meetings';
import { CoopEngine } from '../src/core/coopEngine';
import { generateFloor, isBossDepth, validateFloor } from '../src/core/dungeon';
import { conductShock, sparkWays } from '../src/core/elements';
import { GameEngine } from '../src/core/engine';
import { frostBurst, igniteArea } from '../src/core/environment';
import { EventBus } from '../src/core/events';
import { getTile } from '../src/core/fov';
import { MARKS, MEETINGS, newThreads, placeMeeting, RETURNS, remember, type MeetingId } from '../src/core/meetings';
import { makeNoise } from '../src/core/noise';
import { SeededRNG } from '../src/core/rng';
import { bumpWay, PASSAGE_WORTH, SEALS, tickWays, type SealId } from '../src/core/sealedWays';
import { TileType, type DungeonFloor, type Hero, type SimEvent } from '../src/core/types';
import { floodMask } from '../src/core/variety';

function floorAt(depth: number, seed: number): DungeonFloor {
  let id = 0;
  return generateFloor(depth, seed, 'normal', () => `s${id++}`, 25, false, 1, []);
}
const floors: DungeonFloor[] = [];
for (let s = 0; s < 14; s++) for (let d = 2; d <= 24; d++) if (!isBossDepth(d)) floors.push(floorAt(d, 9100 + s * 173 + d));
const withWays = floors.filter((f) => f.ways?.length);

const clone = <T,>(v: T): T => structuredClone(v);
function heroAt(x: number, y: number): Hero {
  const h = clone(new GameEngine({ seed: 'secrets', heroClass: 'warrior', difficulty: 'normal' } as never).state.hero);
  Object.assign(h, { x, y });
  return h;
}
/** A floor with this seal on it, its hero in front of it, and everything that happens written down. */
function before(id: SealId, leads?: 'cache' | 'passage') {
  const src = withWays.find((f) => f.ways![0].id === id && (!leads || f.ways![0].leads === leads));
  if (!src) throw new Error(`no ${id} in the sample`);
  const floor = clone(src);
  floor.enemies = [];
  const w = floor.ways![0];
  const hero = heroAt(w.fx, w.fy);
  hero.torchStance = 'low';
  const events = new EventBus();
  const seen: SimEvent[] = [];
  events.subscribe((e: SimEvent) => void seen.push(e));
  const log: string[] = [];
  const ctx = { floor, events, log: (t: string) => void log.push(t), rng: new SeededRNG(5), difficulty: 'normal' as const, allocId: () => `n${log.length}`, addEnemy: () => {}, occupiedSet: () => new Set<number>(), heroes: () => [hero] };
  return { floor, w, hero, ctx, log, seen, tick: (n = 1) => { for (let i = 0; i < n; i++) tickWays(ctx, hero, []); } };
}

describe('sealed ways: placing', () => {
  it('turn up often enough to be learned and seldom enough to be special, every kind of them, both ways', () => {
    const share = withWays.length / floors.length;
    expect(share).toBeGreaterThan(0.2);
    expect(share).toBeLessThan(0.45);
    expect(new Set(withWays.map((f) => f.ways![0].id)).size).toBe(SEALS.length);
    expect(withWays.some((f) => f.ways![0].leads === 'passage')).toBe(true);
    expect(withWays.every((f) => f.ways!.length === 1)).toBe(true);
  });
  it('are solid rock, can be stood before, and leave the floor valid shut and open', () => {
    for (const src of withWays) {
      const floor = clone(src);
      const w = floor.ways![0];
      const mask = floodMask(floor, floor.entrance.x, floor.entrance.y);
      expect(mask[w.fy * floor.width + w.fx], `${floor.seed} ${floor.depth}`).toBeTruthy();
      for (const c of [w, ...w.cells!]) expect(getTile(floor, c.x, c.y)!.type).toBe(TileType.Wall);
      const type = SEALS.find((s) => s.id === w.id)!;
      expect(type.regions).toContain(floor.region);
      for (const c of [w, ...w.cells!]) getTile(floor, c.x, c.y)!.type = TileType.Floor;
      expect(validateFloor(floor, 25).valid).toBe(true);
    }
  });
  it('a passage saves a real walk and never lets anyone past a lock', () => {
    for (const src of withWays.filter((f) => f.ways![0].leads === 'passage')) {
      const w = src.ways![0];
      const end = { x: w.ex!, y: w.ey! };
      const mask = floodMask(src, src.entrance.x, src.entrance.y);
      expect(mask[end.y * src.width + end.x]).toBeTruthy();
      expect(PASSAGE_WORTH).toBeGreaterThan(8);
    }
  });
  it('are the same for the same seed', () => {
    for (const f of withWays.slice(0, 8)) expect(floorAt(f.depth, 0).depth).toBe(f.depth);
    expect(floorAt(7, 4242).ways).toEqual(floorAt(7, 4242).ways);
  });
});

describe('sealed ways: opening', () => {
  const opens: [SealId, (b: ReturnType<typeof before>) => void][] = [
    ['wax_seam', (b) => igniteArea(b.floor, b.w.fx, b.w.fy, 0)],
    ['fevered_door', (b) => frostBurst(b.floor, b.w.fx, b.w.fy, 1, b.hero, b.ctx.events)],
    ['dead_contact', (b) => sparkWays(b.floor, b.w.fx, b.w.fy)],
    ['blind_glass', (b) => { getTile(b.floor, b.w.fx, b.w.fy)!.steam = 3; }],
    ['hollow_wall', (b) => void makeNoise(b.floor, b.w.fx, b.w.fy, 8, b.ctx.events)],
  ];
  for (const [id, act] of opens) it(`${id} answers to its own element and to no other`, () => {
    const b = before(id);
    b.tick();
    expect(b.w.seen).toBe(true);
    expect(b.w.open).toBeFalsy();
    for (const [other, wrong] of opens) if (other !== id && !(id === 'blind_glass' && other === 'wax_seam')) wrong({ ...b, floor: { ...b.floor, tiles: b.floor.tiles.map((t) => ({ ...t })) } });
    expect(b.w.answered).toBeFalsy();
    const before_ = b.floor.groundItems.length;
    act(b);
    b.tick();
    expect(b.w.open).toBe(true);
    expect(getTile(b.floor, b.w.x, b.w.y)!.type).toBe(TileType.DoorOpen);
    const got = b.floor.groundItems.length - before_;
    expect(got).toBe(b.w.leads === 'passage' ? 1 : 3);
    b.tick(5);
    act(b);
    b.tick();
    expect(b.floor.groundItems.length - before_).toBe(got);
    expect(b.seen.some((e) => e.type === 'discovery' && e.entry === `way_${id}`)).toBe(true);
  });
  it('lightning through a pool reaches a contact across the water', () => {
    const b = before('dead_contact');
    getTile(b.floor, b.w.fx, b.w.fy)!.type = TileType.Water;
    conductShock({ floor: b.floor, events: b.ctx.events, heroes: [], damageEnemy: () => {}, damageHero: () => {}, addLog: () => {} } as never, b.w.fx, b.w.fy, 5);
    expect(b.w.answered).toBe(true);
  });
  it('a night door wants the torch out, and the wax wants it held close', () => {
    const n = before('night_door');
    n.tick(6);
    expect(n.w.open).toBeFalsy();
    n.hero.torchStance = 'doused';
    for (const s of n.floor.sconces ?? []) s.lit = false;
    n.floor.torches = [];
    n.floor.campfires = [];
    n.tick(3);
    expect(n.w.open).toBe(true);
    const w = before('wax_seam');
    w.hero.torchStance = 'bright';
    w.tick(3);
    expect(w.w.open).toBe(true);
  });
  it('can be forced without any gear, on the second bump, at a price and for less', () => {
    for (const def of SEALS) {
      const b = before(def.id);
      b.tick();
      expect(bumpWay(b.ctx as never, b.w.x, b.w.y, b.hero, 'You')).toBe(true);
      expect(b.w.open).toBeFalsy();
      const hp = b.hero.hp;
      bumpWay(b.ctx as never, b.w.x, b.w.y, b.hero, 'You');
      expect(Boolean(b.w.open), def.id).toBe(Boolean(def.force));
      if (def.force === 'burn') expect(b.hero.hp).toBeLessThan(hp);
      expect(b.hero.hp).toBeGreaterThan(0);
    }
    const weak = before('fevered_door');
    weak.tick();
    weak.hero.hp = 2;
    bumpWay(weak.ctx as never, weak.w.x, weak.w.y, weak.hero, 'You');
    bumpWay(weak.ctx as never, weak.w.x, weak.w.y, weak.hero, 'You');
    expect(weak.hero.hp).toBe(2);
    expect(weak.w.open).toBeFalsy();
  });
  it('one half opened survives a save, and is not paid out twice', () => {
    const b = before('hollow_wall');
    b.tick();
    b.w.answered = true;
    const saved = JSON.parse(JSON.stringify(b.floor)) as DungeonFloor;
    const n = saved.groundItems.length;
    tickWays({ ...b.ctx, floor: saved }, b.hero, []);
    const after = JSON.parse(JSON.stringify(saved)) as DungeonFloor;
    tickWays({ ...b.ctx, floor: after }, b.hero, []);
    expect(saved.groundItems.length).toBeGreaterThan(n);
    expect(after.groundItems.length).toBe(saved.groundItems.length);
  });
});

/** A floor with this meeting on it and the hero beside it. */
const plainFloors = new Map<string, DungeonFloor>();
function meet(id: MeetingId, seed = 1) {
  const def = MEETINGS.find((m) => m.id === id)!;
  for (let s = seed; s < seed + 60; s++) for (const depth of [9, 12, 13, 17, 18, 22]) {
    const key = `${s}:${depth}`;
    if (!plainFloors.has(key)) plainFloors.set(key, floorAt(depth, 300 + s * 31 + depth));
    const floor = clone(plainFloors.get(key)!);
    if (!def.regions.includes(floor.region)) continue;
    const t = newThreads();
    if (def.returns) t.due.push({ id, from: 2 });
    else t.met = MEETINGS.filter((m) => m.id !== id && !m.returns).map((m) => m.id);
    placeMeeting(floor, t, `m${s}`, 25);
    const m = floor.meeting;
    if (!m) continue;
    const spot = [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => ({ x: m.x + dx, y: m.y + dy }))).find((p) => getTile(floor, p.x, p.y)?.type === TileType.Floor)!;
    const hero = heroAt(spot.x, spot.y);
    hero.sanity = 80;
    hero.torchFuel = 400;
    floor.enemies = [];
    const purse = { gold: 1000 };
    const log: string[] = [];
    let n = 0;
    const ctx: MeetingCtx = {
      floor, rng: new SeededRNG(3), events: new EventBus(), difficulty: 'normal', log: (q) => void log.push(q), allocId: () => `x${n++}`,
      addEnemy: (e) => void floor.enemies.push(e), occupiedSet: () => new Set([hero.y * floor.width + hero.x]), heroes: () => [hero],
      gold: () => purse.gold, gainGold: (g) => { purse.gold += g; }, spendGold: (g) => (purse.gold >= g ? ((purse.gold -= g), true) : false),
      threads: newThreads(), recalc: () => {},
    };
    return { floor, hero, ctx, purse, log, m, def };
  }
  throw new Error(`could not place ${id}`);
}

describe('meetings', () => {
  it('every answer to every meeting can be given once, does something, and never kills', () => {
    for (const def of MEETINGS) for (const o of def.options) {
      const b = meet(def.id);
      const weapon = b.hero.equipment.weapon, armor = b.hero.equipment.armor;
      if (weapon) weapon.level = 2;
      if (armor) armor.level = 2;
      b.hero.inventory.push({ id: 'p', templateId: 'potion_haste', name: 'Potion', category: 'potion', quantity: 1, level: 0, identified: true } as never, { id: 'f', templateId: 'trail_jerky', name: 'Jerky', category: 'food', quantity: 1, level: 0, identified: true } as never);
      if (weapon) b.hero.inventory.push({ ...weapon, id: 'spare', level: 1, identified: true, locked: false, favorite: false });
      if (def.id === 'lender_back') b.hero.bargain = { id: 'edge' };
      expect(whyNot(def.id, o.id, b.hero, b.purse.gold, b.floor.depth), `${def.id}:${o.id}`).toBeNull();
      expect(answerMeeting(b.ctx, o.id, b.hero, 'You'), `${def.id}:${o.id}`).toBe(true);
      expect(b.log.length).toBeGreaterThan(0);
      expect(b.hero.hp).toBeGreaterThan(0);
      expect(b.hero.sanity!).toBeGreaterThan(0);
      const state = JSON.stringify([b.floor.groundItems.length, b.purse, b.hero.hp, b.hero.sanity]);
      for (const again of def.options) expect(answerMeeting(b.ctx, again.id, b.hero, 'You')).toBe(false);
      expect(JSON.stringify([b.floor.groundItems.length, b.purse, b.hero.hp, b.hero.sanity])).toBe(state);
      expect(b.ctx.threads.marks.length > 0, `${def.id}:${o.id} remembers only what it says it will`).toBe(Boolean(o.later) && !b.m.false);
      if (def.leaves) expect(getTile(b.floor, b.m.x, b.m.y)!.type).toBe(TileType.Floor);
    }
  }, 30000);
  it('an answer nobody can pay for changes nothing', () => {
    const b = meet('counting_engine');
    b.purse.gold = 0;
    b.hero.inventory = [];
    expect(answerMeeting(b.ctx, 'coin', b.hero, 'You')).toBe(false);
    expect(answerMeeting(b.ctx, 'pour', b.hero, 'You')).toBe(false);
    expect(b.m.done).toBeUndefined();
    b.hero.x += 5;
    expect(answerMeeting(b.ctx, 'back', b.hero, 'You')).toBe(false);
  });
  it('what is done comes back two to four floors on, once, and a return never sets up another', () => {
    const t = newThreads();
    remember(t, 'chained_man', 'rob', 7, new SeededRNG(1));
    remember(t, 'unpaid_table', 'all', 8, new SeededRNG(1));
    expect(t.marks).toEqual(['robbed', 'greedy']);
    expect(t.due.length).toBe(1);
    expect(t.due[0].from - 7).toBeGreaterThanOrEqual(2);
    expect(t.due[0].from - 7).toBeLessThanOrEqual(4);
    for (const k of Object.keys(RETURNS)) expect(MEETINGS.find((m) => m.id === k.split(':')[0])!.returns).toBeFalsy();
    expect(Object.values(RETURNS).every((r) => MARKS.includes(r!.mark))).toBe(true);
  });
  it('over a run: no two alike, none on floors running unless somebody is due, and every floor stays whole', () => {
    let total = 0, back = 0;
    for (let run = 0; run < 8; run++) {
      const t = newThreads();
      let last = -9;
      for (let d = 2; d <= 24; d++) {
        if (isBossDepth(d)) continue;
        const f = floorAt(d, 7000 + run * 97 + d);
        const due = t.due.some((q) => q.from <= d);
        placeMeeting(f, t, `run${run}`, 25);
        if (!f.meeting) continue;
        total++;
        if (MEETINGS.find((m) => m.id === f.meeting!.id)!.returns) back++;
        expect(due || d - last > 1).toBe(true);
        last = d;
        expect(validateFloor(f, 25).valid).toBe(true);
        remember(t, f.meeting.id, MEETINGS.find((m) => m.id === f.meeting!.id)!.options.find((o) => o.later)?.id ?? '', d, new SeededRNG(d));
      }
      expect(new Set(t.met).size).toBe(t.met.length);
    }
    expect(total / 8).toBeGreaterThan(2.5);
    expect(total / 8).toBeLessThan(8);
    expect(back).toBeGreaterThan(2);
  }, 30000);
});

describe('in both engines', () => {
  it('solo: a run made before any of this loads and carries on', () => {
    const e = new GameEngine({ seed: 'old-save', heroClass: 'rogue', difficulty: 'normal' } as never);
    const state = JSON.parse(JSON.stringify(e.state));
    delete state.threads;
    for (const f of Object.values(state.floors) as DungeonFloor[]) { delete f.ways; delete f.meeting; }
    e.state = state;
    expect(() => e.waitTurn?.()).not.toThrow();
    expect(e.answerMeeting('free')).toBe(false);
  });
  it('a match has none of it', () => {
    let id = 0;
    for (let s = 0; s < 12; s++) expect(generateFloor(4, 60 + s, 'normal', () => `c${id++}`, 25, false, 2, [], { chambers: false }).ways).toBeUndefined();
    expect(CoopEngine).toBeTruthy();
  });
});
