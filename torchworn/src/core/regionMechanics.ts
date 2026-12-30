/**
 * What each region's ground does: one signature mechanic apiece, shared by solo and co-op.
 *
 *   Cisterns   running water   stand still in it and it carries you; shove something in and it goes further
 *   Gaol       drop gates      bars you bring down behind you: seen and shot through, not walked through
 *   Warren     waking crystal  torchlight or a spark wakes one, it wakes the next, and the cavern is lit for a while
 *   Underhold  watchers        statues with a line of sight that call the guard on anyone carrying a flame across it
 *   Sanctum    breathing stone cracks that glow two turns and breathe fire for one, in time with your own steps
 *
 * What they have in common, and has to stay true of a new one:
 *   - it can be seen before it matters, and its tile says what it does
 *   - it never hurts anyone who had no choice: there is always a way round, a way to wait it out or a way to stop it
 *   - it works on foes by the same rule, so it is worth using as well as avoiding
 *   - it moves only when a turn is taken, draws no random numbers, and lives in floor.works, which saves and travels
 *
 * Competitive matches have none of this.
 */
import { BIOMES, type MechanicId } from './biomes';
import { doorCraft } from './doors';
import type { EventBus } from './events';
import { chebyshev, getTile, hasLineOfSight, isPassable, isSolid, isTileOpaque } from './fov';
import { effectiveStance } from './light';
import { signWalk } from './lightPockets';
import { LOUDNESS, makeNoise } from './noise';
import { hashSeed, SeededRNG } from './rng';
import { applyStatus, hasStatus } from './status';
import { DIRS_4, TileType, type DungeonFloor, type Enemy, type EnemyKind, type Hero, type RoomRect } from './types';
import { tryBlock } from './variety';
import { claimedTiles } from './worldPlaces';

export interface Gate {
  x: number;
  y: number;
  /** The winch, worked by walking into it. */
  wx: number;
  wy: number;
  /** Turns until it has climbed back up. Absent: it is up. */
  down?: number;
  /** Turns until the winch is wound and it can fall again. */
  winding?: number;
}

export interface Watcher {
  x: number;
  y: number;
  dx: number;
  dy: number;
  /** Turns until it looks again after calling. */
  rest?: number;
  /** A hero has seen it, so routes can be planned round its stare. */
  seen?: boolean;
}

export interface Vent {
  x: number;
  y: number;
  /** Where in the beat this crack is. */
  off: number;
  /** Turns it stays frozen shut. */
  iced?: number;
}

export interface RegionWorks {
  kind: MechanicId;
  /** Running water: from tile, to tile. */
  flow?: [number, number][];
  /** Who was in the water at the end of last turn, and where. */
  stood?: Record<string, number>;
  gates?: Gate[];
  /** Waking crystals: tile, turns left. */
  glow?: Record<number, number>;
  watchers?: Watcher[];
  vents?: Vent[];
  beat?: number;
}

export interface WorksCtx {
  floor: DungeonFloor;
  heroes: Hero[];
  /** Co-op: whose turn this was. One player's turn is not another's, so nobody else counts as having stood still. */
  acted?: ReadonlySet<string>;
  events: EventBus;
  log: (text: string, tone: 'info' | 'positive' | 'danger' | 'combat') => void;
}

const nameOf = (h: Hero) => (h as { playerName?: string }).playerName;
const idx = (f: DungeonFloor, x: number, y: number) => y * f.width + x;

// ---- running water --------------------------------------------------------------------------------------------

/** Turns of standing still are carried a step each; a shove sends a body this many steps down at once. */
export const SHOVE_SWEEP = 2;
/** Built for it, or too heavy to shift. */
export const HOLDS_FAST: ReadonlySet<EnemyKind> = new Set<EnemyKind>(['crab', 'slime', 'silt_lurker', 'golem', 'gaol_bulwark']);

const flowCache = new WeakMap<object, Map<number, number>>();
function flowMap(floor: DungeonFloor): Map<number, number> | null {
  const f = floor.works?.flow;
  if (!f?.length) return null;
  let m = flowCache.get(f);
  if (!m) flowCache.set(f, (m = new Map(f)));
  return m;
}

/** Where the current at (x, y) runs to, or null where there is none (or it is frozen). */
export function currentAt(floor: DungeonFloor, x: number, y: number): { x: number; y: number } | null {
  const to = flowMap(floor)?.get(idx(floor, x, y));
  if (to === undefined || getTile(floor, x, y)?.type !== TileType.Water) return null;
  return { x: to % floor.width, y: Math.floor(to / floor.width) };
}

function taken(floor: DungeonFloor, heroes: readonly { x: number; y: number }[], x: number, y: number): boolean {
  return floor.enemies.some((e) => e.hp > 0 && e.x === x && e.y === y) || heroes.some((h) => h.x === x && h.y === y);
}

/** Where a body let go at (x, y) ends up after `steps` of current. */
export function sweptTo(floor: DungeonFloor, heroes: readonly { x: number; y: number }[], x: number, y: number, steps: number, preview = false): { x: number; y: number } {
  let at = { x, y };
  for (let i = 0; i < steps; i++) {
    const next = currentAt(floor, at.x, at.y);
    const c = next && getTile(floor, next.x, next.y);
    // Report the fog boundary to the preview without testing what lies beyond it.
    if (preview && next && !c?.visible) return next;
    if (!next || !c || !isPassable(c.type) || c.type === TileType.Ice || c.fire > 0 || taken(floor, heroes, next.x, next.y)) break;
    at = next;
  }
  return at;
}

export const drifts = (e: Enemy): boolean => !e.isBoss && !e.anchored && e.kind !== 'hollow' && !HOLDS_FAST.has(e.kind) && !hasStatus(e.statuses, 'levitation');

/** A shove put this foe in the current: it goes on down. Returns whether it moved. */
export function sweepFoe(floor: DungeonFloor, e: Enemy, heroes: readonly { x: number; y: number }[], events: EventBus): boolean {
  if (!drifts(e)) return false;
  const to = sweptTo(floor, heroes, e.x, e.y, SHOVE_SWEEP);
  if (to.x === e.x && to.y === e.y) return false;
  events.emit({ type: 'actor_moved', actorId: e.id, fromX: e.x, fromY: e.y, toX: to.x, toY: to.y });
  events.emit({ type: 'region_fx', kind: 'sweep', x: to.x, y: to.y });
  e.x = to.x;
  e.y = to.y;
  return true;
}

function tickCurrent(ctx: WorksCtx, w: RegionWorks): boolean {
  const { floor, heroes, events } = ctx;
  const was = w.stood ?? {};
  const now: Record<string, number> = {};
  let moved = false;
  const carry = (a: { id: string; x: number; y: number }): boolean => {
    if (!currentAt(floor, a.x, a.y)) return false;
    let went = false;
    if (was[a.id] === idx(floor, a.x, a.y)) {
      const to = sweptTo(floor, heroes, a.x, a.y, 1);
      if (to.x !== a.x || to.y !== a.y) {
        events.emit({ type: 'actor_moved', actorId: a.id, fromX: a.x, fromY: a.y, toX: to.x, toY: to.y });
        a.x = to.x;
        a.y = to.y;
        went = true;
      }
    }
    now[a.id] = idx(floor, a.x, a.y);
    return went;
  };
  for (const h of heroes) {
    if (ctx.acted && !ctx.acted.has(h.id)) {
      if (was[h.id] !== undefined) now[h.id] = was[h.id];
      continue;
    }
    if (h.hp <= 0 || (h as { downed?: boolean }).downed || hasStatus(h.statuses, 'levitation') || hasStatus(h.statuses, 'rooted')) continue;
    if (carry(h)) {
      moved = true;
      events.emit({ type: 'region_fx', kind: 'sweep', x: h.x, y: h.y });
      const who = nameOf(h);
      ctx.log(`🌊 The current carries ${who ?? 'you'} along.`, 'info');
    }
  }
  for (const e of floor.enemies) {
    if (e.hp <= 0 || e.isAlly || e.aiState === 'sleeping' || !drifts(e) || hasStatus(e.statuses, 'rooted')) continue;
    if (carry(e) && getTile(floor, e.x, e.y)?.visible) events.emit({ type: 'region_fx', kind: 'sweep', x: e.x, y: e.y });
  }
  w.stood = Object.keys(now).length ? now : undefined;
  return moved;
}

// ---- drop gates -----------------------------------------------------------------------------------------------

/** Turns a fallen gate takes to climb back by itself. */
export const GATE_HOLDS = 14;
/** Turns to wind the winch again after it is up. */
export const GATE_WINDS = 20;
/** Turns a foe is pinned when the gate comes down on it. */
export const GATE_PINS = 3;
/** Each creature with hands at the bars takes this many extra turns off the climb. */
export const GATE_HAULED = 2;

export const gateAt = (floor: DungeonFloor, x: number, y: number): Gate | undefined => floor.works?.gates?.find((g) => g.x === x && g.y === y);

function raise(ctx: WorksCtx, g: Gate, line: string | null): void {
  const c = getTile(ctx.floor, g.x, g.y);
  if (c) c.type = TileType.Floor;
  delete g.down;
  g.winding = GATE_WINDS;
  ctx.events.emit({ type: 'region_fx', kind: 'gate_up', x: g.x, y: g.y });
  if (line) ctx.log(line, 'info');
}

/**
 * A hero walks into the winch or the bars. 'turn': done, and it cost the turn. 'free': only something to read.
 * Null: nothing of ours there.
 */
export function bumpWorks(ctx: WorksCtx, hero: Hero, x: number, y: number): 'turn' | 'free' | null {
  const { floor } = ctx;
  for (const g of floor.works?.gates ?? []) {
    if (g.x === x && g.y === y && g.down) {
      raise(ctx, g, '⛓️ You get your shoulder under the bars and heave the gate up. Everything near hears it.');
      makeNoise(floor, x, y, LOUDNESS.weapon, ctx.events);
      return 'turn';
    }
    if (g.wx !== x || g.wy !== y) continue;
    if (g.down) {
      ctx.log(`⛓️ The gate is climbing: ${g.down} turns to go. The bars themselves will lift sooner.`, 'info');
      return 'free';
    }
    if (g.winding) {
      ctx.log(`⛓️ The winch is still winding itself: ${g.winding} turns.`, 'info');
      return 'free';
    }
    if (ctx.heroes.some((h) => h.x === g.x && h.y === g.y) || floor.groundItems.some((i) => i.x === g.x && i.y === g.y)) {
      ctx.log('⛓️ Something is lying in the gateway. The gate would jam.', 'info');
      return 'free';
    }
    ctx.events.emit({ type: 'region_fx', kind: 'gate_down', x: g.x, y: g.y });
    makeNoise(floor, g.x, g.y, LOUDNESS.smash, ctx.events);
    const under = floor.enemies.find((e) => e.hp > 0 && e.x === g.x && e.y === g.y);
    if (under) {
      g.winding = GATE_WINDS;
      if (!under.isBoss) applyStatus(under.statuses, 'rooted', GATE_PINS, 1, 'the gate');
      ctx.log(`⛓️ The gate comes down on ${under.name} and pins it there!`, 'positive');
      return 'turn';
    }
    const c = getTile(floor, g.x, g.y);
    if (c) c.type = TileType.IronBars;
    g.down = GATE_HOLDS;
    ctx.log(`⛓️ The gate drops. It will hold for about ${GATE_HOLDS} turns, less if something with hands wants through.`, 'positive');
    return 'turn';
  }
  return null;
}

function tickGates(ctx: WorksCtx, w: RegionWorks): void {
  for (const g of [...(w.gates ?? [])]) {
    if (g.winding && --g.winding <= 0) delete g.winding;
    if (!g.down) continue;
    const at = ctx.floor.enemies.filter((e) => e.hp > 0 && !e.isAlly && (e.aiState === 'hunting' || e.aiState === 'investigating') && chebyshev(e.x, e.y, g.x, g.y) <= 2);
    const seen = getTile(ctx.floor, g.x, g.y)?.visible;
    const breaker = at.find((e) => doorCraft(e.kind) === 'breaker' && chebyshev(e.x, e.y, g.x, g.y) <= 1);
    if (breaker) {
      raise(ctx, g, seen ? `⛓️ ${breaker.name} tears the gate out of its slots!` : null);
      w.gates = w.gates!.filter((o) => o !== g);
      ctx.events.emit({ type: 'region_fx', kind: 'gate_broken', x: g.x, y: g.y });
      makeNoise(ctx.floor, g.x, g.y, LOUDNESS.smash, ctx.events);
      continue;
    }
    g.down -= 1 + GATE_HAULED * Math.min(2, at.filter((e) => doorCraft(e.kind) === 'hands').length);
    if (g.down <= 0) raise(ctx, g, seen ? '⛓️ The gate grinds back up into the arch.' : null);
  }
}

// ---- waking crystal -------------------------------------------------------------------------------------------

export const WAKE_TURNS = 24;
/** How near a Bright torch, a flame or a spark has to be. */
export const WAKE_NEAR = 2;
/** How far one crystal's light wakes another, and what the light loses on the way. */
export const WAKE_REACH = 5;
export const WAKE_FADES = 4;
/** How far a waking crystal lights the ground. */
export const GLOW_RADIUS = 4;

const crystalsNear = (floor: DungeonFloor, x: number, y: number, r: number): number[] => {
  const out: number[] = [];
  for (let ty = Math.max(0, y - r); ty <= Math.min(floor.height - 1, y + r); ty++) {
    for (let tx = Math.max(0, x - r); tx <= Math.min(floor.width - 1, x + r); tx++) {
      if (floor.tiles[idx(floor, tx, ty)].type === TileType.Crystal && hasLineOfSight(floor, x, y, tx, ty, r + 1)) out.push(idx(floor, tx, ty));
    }
  }
  return out;
};

/** Light or lightning at (x, y): every crystal within `r` wakes. Returns how many had been asleep. */
export function wakeCrystals(floor: DungeonFloor, x: number, y: number, r: number, events?: EventBus): number {
  const w = floor.works;
  if (w?.kind !== 'resonance') return 0;
  let n = 0;
  for (const i of crystalsNear(floor, x, y, r)) {
    if (!w.glow?.[i]) {
      n++;
      events?.emit({ type: 'region_fx', kind: 'crystal', x: i % floor.width, y: Math.floor(i / floor.width) });
    }
    (w.glow ??= {})[i] = WAKE_TURNS;
  }
  return n;
}

/** Tiles of the crystals now awake. */
export function glowing(floor: DungeonFloor): number[] {
  const g = floor.works?.glow;
  return g ? Object.keys(g).map(Number).filter((i) => floor.tiles[i]?.type === TileType.Crystal) : [];
}

function tickCrystals(ctx: WorksCtx, w: RegionWorks): boolean {
  const { floor } = ctx;
  const before = Object.keys(w.glow ?? {}).length;
  for (const [k, t] of Object.entries({ ...(w.glow ?? {}) })) {
    const i = Number(k);
    if (t <= 1 || floor.tiles[i]?.type !== TileType.Crystal) delete w.glow![i];
    else w.glow![i] = t - 1;
  }
  // what is awake wakes what it shines on, a little fainter each time, one crystal to the next each turn
  for (const [k, t] of Object.entries({ ...(w.glow ?? {}) })) {
    if (t - 1 <= WAKE_FADES) continue;
    const i = Number(k);
    for (const j of crystalsNear(floor, i % floor.width, Math.floor(i / floor.width), WAKE_REACH)) {
      if (j === i || w.glow![j]) continue;
      w.glow![j] = t - WAKE_FADES;
      ctx.events.emit({ type: 'region_fx', kind: 'crystal', x: j % floor.width, y: Math.floor(j / floor.width) });
    }
  }
  let woke = 0;
  for (const h of ctx.heroes) if (h.hp > 0 && effectiveStance(h) === 'bright') woke += wakeCrystals(floor, h.x, h.y, WAKE_NEAR, ctx.events);
  floor.tiles.forEach((t, i) => { if (t.fire > 0) wakeCrystals(floor, i % floor.width, Math.floor(i / floor.width), 1, ctx.events); });
  if (woke && !before) ctx.log('💎 The crystal takes the light of your torch and holds it. Further in, another answers.', 'info');
  const after = Object.keys(w.glow ?? {}).length;
  if (!after) delete w.glow;
  return after !== before;
}

// ---- watchers -------------------------------------------------------------------------------------------------

export const GAZE_REACH = 7;
export const GAZE_RESTS = 16;
export const GAZE_CALLS = 13;
/** At most this many answer. */
export const GAZE_ANSWER = 3;

/** The floor a watcher stares along, nearest first. A shut door, a crate, steam or a body of stone ends it. */
export function gazeOf(floor: DungeonFloor, w: Watcher): number[] {
  const out: number[] = [];
  if (floor.tiles[idx(floor, w.x, w.y)]?.type !== TileType.Statue) return out; // broken: it sees nothing
  for (let k = 1; k <= GAZE_REACH; k++) {
    const c = getTile(floor, w.x + w.dx * k, w.y + w.dy * k);
    if (!c || isSolid(c.type) || isTileOpaque(c) || (c.steam ?? 0) > 0) break;
    out.push(idx(floor, w.x + w.dx * k, w.y + w.dy * k));
  }
  return out;
}

/** Tiles under a stare a hero has already found, for planning a route. */
export function knownGaze(floor: DungeonFloor): Set<number> | null {
  const list = floor.works?.watchers?.filter((w) => w.seen && !w.rest);
  return list?.length ? new Set(list.flatMap((w) => gazeOf(floor, w))) : null;
}

function tickWatchers(ctx: WorksCtx, w: RegionWorks, lit: (x: number, y: number) => boolean): void {
  const { floor } = ctx;
  for (const o of w.watchers ?? []) {
    if (!o.seen && getTile(floor, o.x, o.y)?.visible) o.seen = true;
    if (o.rest) {
      if (--o.rest <= 0) delete o.rest;
      continue;
    }
    const line = gazeOf(floor, o);
    const caught = ctx.heroes.find((h) => h.hp > 0 && line.includes(idx(floor, h.x, h.y)) && !hasStatus(h.statuses, 'invisibility') && (effectiveStance(h) !== 'doused' || lit(h.x, h.y)));
    if (!caught) continue;
    o.rest = GAZE_RESTS;
    o.seen = true;
    ctx.events.emit({ type: 'region_fx', kind: 'watcher', x: o.x, y: o.y, toX: caught.x, toY: caught.y });
    ctx.log(`👁️ A gilded head turns to follow ${nameOf(caught) ?? 'your'}${nameOf(caught) ? "'s" : ''} flame, and somewhere a bell begins to ring.`, 'danger');
    makeNoise(floor, caught.x, caught.y, GAZE_CALLS, ctx.events, { responders: GAZE_ANSWER });
  }
}

// ---- breathing stone ------------------------------------------------------------------------------------------

/** Turns from one breath to the next: quiet, then VENT_WARNS turns aglow, then one of fire. */
export const VENT_BEAT = 9;
export const VENT_WARNS = 2;
export const VENT_FROZEN = 25;

function tickVents(ctx: WorksCtx, w: RegionWorks): void {
  const { floor } = ctx;
  w.beat = (w.beat ?? 0) + 1;
  for (const v of w.vents ?? []) {
    const c = getTile(floor, v.x, v.y);
    if (!c) continue;
    delete c.heat;
    if (v.iced) {
      if (--v.iced <= 0) delete v.iced;
      continue;
    }
    const left = VENT_BEAT - 1 - ((w.beat + v.off) % VENT_BEAT);
    if (left === 0) {
      c.fire = Math.max(c.fire, 2); // the environment takes one off before it burns anybody: one turn of flame
      ctx.events.emit({ type: 'region_fx', kind: 'vent', x: v.x, y: v.y });
    } else if (left <= VENT_WARNS) c.heat = left;
  }
}

/** Frost over a crack stops its breath. */
export function freezeVents(floor: DungeonFloor, x: number, y: number, r: number, events?: EventBus): void {
  for (const v of floor.works?.vents ?? []) {
    if (chebyshev(v.x, v.y, x, y) > r) continue;
    v.iced = VENT_FROZEN;
    delete getTile(floor, v.x, v.y)?.heat;
    events?.emit({ type: 'ice_changed', x: v.x, y: v.y, frozen: true });
  }
}

// ---- every turn -----------------------------------------------------------------------------------------------

/**
 * Once a world turn, before gas and fire move. `lit` answers whether firelight falls on a tile. Returns whether what
 * a hero sees may have changed (someone was carried, or the light did).
 */
export function tickWorks(ctx: WorksCtx, lit: (x: number, y: number) => boolean): boolean {
  const w = ctx.floor.works;
  if (!w || ctx.floor.plainSenses) return false;
  teach(ctx, w);
  switch (w.kind) {
    case 'current': return tickCurrent(ctx, w);
    case 'gate': tickGates(ctx, w); return false;
    case 'resonance': return tickCrystals(ctx, w);
    case 'watcher': tickWatchers(ctx, w, lit); return false;
    case 'vent': tickVents(ctx, w); return false;
  }
}

/** A floor left alone for `away` turns: gates climb, crystals sleep, frost thaws. The cracks have lost count and start over. */
export function settleWorks(floor: DungeonFloor, away: number): void {
  const w = floor.works;
  if (!w) return;
  delete w.stood;
  for (const g of w.gates ?? []) {
    if (g.down && (g.down -= away) <= 0) {
      const c = getTile(floor, g.x, g.y);
      if (c) c.type = TileType.Floor;
      delete g.down;
    }
    if (g.winding && (g.winding -= away) <= 0) delete g.winding;
  }
  for (const [k, t] of Object.entries(w.glow ?? {})) if (t <= away) delete w.glow![Number(k)]; else w.glow![Number(k)] = t - away;
  if (w.glow && !Object.keys(w.glow).length) delete w.glow;
  for (const o of w.watchers ?? []) if (o.rest && (o.rest -= away) <= 0) delete o.rest;
  for (const v of w.vents ?? []) {
    delete getTile(floor, v.x, v.y)?.heat;
    if (v.iced && (v.iced -= away) <= 0) delete v.iced;
  }
}

/** Some part of the mechanic is in sight. */
function inSight(floor: DungeonFloor, w: RegionWorks): boolean {
  const see = (x: number, y: number) => Boolean(getTile(floor, x, y)?.visible);
  switch (w.kind) {
    case 'current': return Boolean(w.flow?.some(([i]) => floor.tiles[i]?.visible));
    case 'gate': return Boolean(w.gates?.some((g) => see(g.wx, g.wy)));
    case 'resonance': return floor.tiles.some((t) => t.type === TileType.Crystal && t.visible);
    case 'watcher': return Boolean(w.watchers?.some((o) => see(o.x, o.y)));
    case 'vent': return Boolean(w.vents?.some((v) => see(v.x, v.y)));
  }
}

/** Said once in a run, the first time a hero sets eyes on it. */
function teach(ctx: WorksCtx, w: RegionWorks): void {
  const fresh = ctx.heroes.filter((h) => !h.lessons?.includes(w.kind));
  if (!fresh.length || !inSight(ctx.floor, w)) return;
  for (const h of fresh) h.lessons = [...(h.lessons ?? []), w.kind];
  const m = BIOMES[ctx.floor.region].mechanic;
  ctx.log(`${m.icon} ${m.name}. ${m.rule}`, 'info');
}

// ---- what a tile says -----------------------------------------------------------------------------------------

export function describeWorks(floor: DungeonFloor, x: number, y: number): { title: string; detail: string } | null {
  const w = floor.works;
  if (!w) return null;
  const to = currentAt(floor, x, y);
  if (to) {
    const way = `${to.y < y ? 'north' : to.y > y ? 'south' : ''}${to.x < x ? 'west' : to.x > x ? 'east' : ''}`;
    return { title: 'Running Water', detail: `It runs ${way}. Stand still in it and it carries you a step a turn; shove a foe in and it goes ${SHOVE_SWEEP} further. It carries a charge, and frost stops it.` };
  }
  for (const g of w.gates ?? []) {
    if (g.wx === x && g.wy === y) {
      return { title: 'Gate Winch', detail: g.down ? `The gate is down for ${g.down} more turns.` : g.winding ? `Winding itself: ${g.winding} turns until the gate can fall again.` : 'Walk into it to drop the gate. A foe in the gateway is pinned under it.' };
    }
    if (g.x === x && g.y === y) {
      return g.down
        ? { title: 'Fallen Gate', detail: `Climbs back in ${g.down} turns. You can see and shoot through it. Walk into it to heave it up (loud). Hands raise it sooner, brutes tear it out, beasts can't pass.` }
        : { title: 'Gateway', detail: 'A gate hangs in the arch. The winch beside it brings it down.' };
    }
  }
  if (w.kind === 'resonance' && getTile(floor, x, y)?.type === TileType.Crystal) {
    const t = w.glow?.[idx(floor, x, y)];
    return t
      ? { title: 'Waking Crystal', detail: `Lights the ground round it for ${t} more turns. What hides from light keeps off; everything else sees you better.` }
      : { title: 'Sleeping Crystal', detail: 'A Bright torch beside it, a flame or a spark wakes it, and it wakes any other it can see.' };
  }
  for (const o of w.watchers ?? []) {
    if (o.x === x && o.y === y) return { title: 'Watcher of the Court', detail: o.rest ? `Its head is still turned. It looks again in ${o.rest} turns.` : 'Stares along one line of floor. A flame carried across it rings the bell. Douse your torch, go unseen, block the line, or break it.' };
    if (o.seen && !o.rest && gazeOf(floor, o).includes(idx(floor, x, y))) return { title: 'Watched Ground', detail: 'A statue stares along here. Cross it dark and nothing happens.' };
  }
  const v = w.vents?.find((o) => o.x === x && o.y === y);
  if (v) {
    if (v.iced) return { title: 'Frozen Crack', detail: `Frost holds its breath in for ${v.iced} more turns.` };
    const left = VENT_BEAT - 1 - (((w.beat ?? 0) + v.off) % VENT_BEAT);
    return { title: 'Breathing Crack', detail: `Breathes fire ${left === 0 ? 'now' : `in ${left} turn${left === 1 ? '' : 's'}`}, for one turn, then every ${VENT_BEAT}. Frost chokes it.` };
  }
  return null;
}

// ---- setting it up --------------------------------------------------------------------------------------------

const PLAIN: ReadonlySet<RoomRect['kind']> = new Set(['standard', 'exit', 'statue']);

/** Is every tile a hero can walk to still in reach with these ones closed, by the same ground: dry-shod or over lava? */
function goesRound(floor: DungeonFloor, cells: { x: number; y: number }[]): boolean {
  const W = floor.width;
  const shut = new Set(cells.map((c) => idx(floor, c.x, c.y)));
  const spread = (skip: ReadonlySet<number>, lava: boolean): Set<number> => {
    const from = idx(floor, floor.entrance.x, floor.entrance.y);
    const seen = new Set([from]);
    const q = [from];
    for (let i = q.pop(); i !== undefined; i = q.pop()) {
      for (const n of [i + 1, i - 1, i + W, i - W]) {
        const t = floor.tiles[n]?.type;
        if (t === undefined || seen.has(n) || skip.has(n) || (!lava && t === TileType.Lava) || !(isPassable(t) || t === TileType.DoorSecret || t === TileType.DoorLocked)) continue;
        seen.add(n);
        q.push(n);
      }
    }
    return seen;
  };
  return [false, true].every((lava) => {
    const round = spread(shut, lava);
    for (const i of spread(new Set(), lava)) if (!shut.has(i) && !round.has(i)) return false;
    return true;
  });
}

/** Give a finished floor its region's mechanic. The caller checks the floor and takes it back if it broke a rule. */
export function placeWorks(floor: DungeonFloor, floorSeed: number): void {
  const kind = BIOMES[floor.region].mechanic.id;
  const rng = new SeededRNG(hashSeed(`${floorSeed}:works`));
  const w: RegionWorks = { kind };
  const { width: W, tiles } = floor;
  const busy = claimedTiles(floor);
  for (const i of signWalk(floor)) busy.add(i);
  const start = floor.entrance;
  const plainRoom = (id: number) => {
    const r = floor.rooms[id];
    return Boolean(r && id !== floor.sleepers?.roomId && id !== floor.guardPost?.roomId && PLAIN.has(r.kind) && !r.landmark && !r.story && !r.template && r.feature !== 'ritual' && r.feature !== 'sanctuary');
  };
  const free = (i: number) => tiles[i]?.type === TileType.Floor && !busy.has(i);

  if (kind === 'current') {
    const flow = (floor.plan?.flow ?? []).filter(([a, b]) => tiles[a].type === TileType.Water && (tiles[b].type === TileType.Water || tiles[b].type === TileType.Floor));
    if (!flow.length) {
      // no great channel here: the drains that cross some rooms run instead
      for (const r of floor.rooms) {
        if (!plainRoom(r.id) || r.feature === 'flooded') continue;
        const y = r.y + Math.floor(r.h / 2);
        const row: number[] = [];
        for (let x = r.x; x < r.x + r.w; x++) if (tiles[idx(floor, x, y)].type === TileType.Water && tiles[idx(floor, x, y)].roomId === r.id) row.push(idx(floor, x, y));
        const whole = row.length >= 4 && row[row.length - 1] - row[0] === row.length - 1;
        if (!whole) continue;
        if (rng.chance(0.5)) row.reverse();
        for (let k = 0; k + 1 < row.length; k++) flow.push([row[k], row[k + 1]]);
      }
    }
    if (flow.length) w.flow = flow;
  }

  if (kind === 'gate') {
    const gates: Gate[] = [];
    const hang = (gate: number, winch: number): boolean => {
      if (!free(winch) || busy.has(gate) || !tryBlock(floor, start.x, start.y, [{ x: winch % W, y: Math.floor(winch / W) }], TileType.Pillar)) return false;
      tiles[winch].type = TileType.IronBars; // solid, and seen past; the renderer sets the winch on it
      tiles[gate].type = TileType.Floor;
      gates.push({ x: gate % W, y: Math.floor(gate / W), wx: winch % W, wy: Math.floor(winch / W) });
      return true;
    };
    for (const g of floor.plan?.gates ?? []) if (tiles[g.gate].type === TileType.Floor) hang(g.gate, g.winch);
    const doors: number[] = [];
    for (let i = W; i < tiles.length - W; i++) if (tiles[i].type === TileType.DoorClosed && tiles[i].roomId === -1) doors.push(i);
    for (const i of rng.shuffle(doors)) {
      if (gates.length >= 2) break;
      const x = i % W;
      const y = Math.floor(i / W);
      if (gates.some((g) => chebyshev(g.x, g.y, x, y) < 8) || chebyshev(start.x, start.y, x, y) < 5) continue;
      for (const d of DIRS_4) {
        const inner = tiles[idx(floor, x + d.dx, y + d.dy)];
        if (inner.roomId < 0 || !plainRoom(inner.roomId)) continue;
        const beside = [1, -1].map((k) => idx(floor, x + d.dx + d.dy * k, y + d.dy + d.dx * k)).filter((j) => tiles[j].roomId === inner.roomId);
        if (beside.some((j) => hang(i, j))) break;
      }
    }
    if (gates.length) w.gates = gates;
  }

  if (kind === 'resonance') {
    // enough of them, near enough each other, for one to answer another
    let n = tiles.filter((t) => t.type === TileType.Crystal).length;
    const spots: number[] = [];
    for (let i = W; i < tiles.length - W; i++) {
      if (!free(i) || !plainRoom(tiles[i].roomId)) continue;
      const walls = [1, -1, W, -W].filter((k) => tiles[i + k].type === TileType.Wall).length;
      if (walls === 2 && !(tiles[i + 1].type === tiles[i - 1].type)) spots.push(i); // tucked in a corner
    }
    const put: number[] = [];
    for (const i of rng.shuffle(spots)) {
      if (n >= 9) break;
      const p = { x: i % W, y: Math.floor(i / W) };
      if (put.some((j) => chebyshev(j % W, Math.floor(j / W), p.x, p.y) < 3)) continue;
      if (!tryBlock(floor, start.x, start.y, [p], TileType.Crystal)) continue;
      put.push(i);
      n++;
    }
    if (n < 2) return;
  }

  if (kind === 'watcher') {
    const out: Watcher[] = [];
    const stare = (x: number, y: number): Watcher | null => {
      let best: { w: Watcher; n: number } | null = null;
      for (const d of rng.shuffle([...DIRS_4])) {
        const o: Watcher = { x, y, dx: d.dx, dy: d.dy };
        const line = gazeOf(floor, o);
        if (line.includes(idx(floor, floor.exit.x, floor.exit.y)) || line.some((i) => tiles[i].roomId === tiles[idx(floor, start.x, start.y)].roomId)) continue;
        if (line.length >= 4 && (!best || line.length > best.n)) best = { w: o, n: line.length };
      }
      return best?.w ?? null;
    };
    const statues: number[] = [];
    for (let i = 0; i < tiles.length; i++) if (tiles[i].type === TileType.Statue && plainRoom(tiles[i].roomId)) statues.push(i);
    for (const i of rng.shuffle(statues)) {
      if (out.length >= 3) break;
      const x = i % W;
      const y = Math.floor(i / W);
      if (out.some((o) => chebyshev(o.x, o.y, x, y) < 9)) continue;
      const o = stare(x, y);
      if (o) out.push(o);
    }
    // too few statues with anything to look at: the Court put more along its walls
    const niches: number[] = [];
    for (let i = W; i < tiles.length - W; i++) if (free(i) && plainRoom(tiles[i].roomId) && [1, -1, W, -W].some((k) => tiles[i + k].type === TileType.Wall)) niches.push(i);
    for (const i of rng.shuffle(niches)) {
      if (out.length >= 2) break;
      const x = i % W;
      const y = Math.floor(i / W);
      if (out.some((o) => chebyshev(o.x, o.y, x, y) < 9) || !tryBlock(floor, start.x, start.y, [{ x, y }], TileType.Statue)) continue;
      const o = stare(x, y);
      if (o) out.push(o);
      else tiles[i].type = TileType.Floor;
    }
    if (out.length) w.watchers = out;
  }

  if (kind === 'vent') {
    const vents: Vent[] = [];
    const rooms = rng.shuffle(floor.rooms.filter((r) => plainRoom(r.id) && r.feature !== 'gulf' && r.w * r.h >= 12 && tiles[idx(floor, start.x, start.y)].roomId !== r.id));
    for (const r of rooms) {
      if (vents.length >= 16) break;
      const along = r.w >= r.h;
      const long = along ? r.w : r.h;
      const across = along ? r.h : r.w;
      const off = rng.int(0, VENT_BEAT - 1);
      // a crooked crack across the short way of the room
      let u = Math.floor(long / 2) + rng.int(-1, 1);
      const cells: { x: number; y: number }[] = [];
      for (let v = 0; v < across; v++) {
        const p = along ? { x: r.x + u, y: r.y + v } : { x: r.x + v, y: r.y + u };
        if (free(idx(floor, p.x, p.y)) && tiles[idx(floor, p.x, p.y)].roomId === r.id) cells.push(p);
        if (rng.chance(0.4)) u = Math.max(1, Math.min(long - 2, u + (rng.chance(0.5) ? 1 : -1)));
      }
      // leave one end of it cold: there is always a way past, whatever the beat
      while (cells.length >= 2) {
        if (goesRound(floor, [...vents, ...cells])) break;
        cells.pop();
      }
      if (cells.length >= 2) for (const c of cells) vents.push({ ...c, off });
    }
    if (vents.length) w.vents = vents;
  }

  if (w.flow || w.gates || w.watchers || w.vents || kind === 'resonance') floor.works = w;
}
