/**
 * Sealed ways: hidden places that answer to the world instead of to searching. Each is shut in a manner that says what
 * would open it, and the answer is always something the dungeon already does: fire, frost, lightning, steam, darkness,
 * noise. Learn a seal once and you know it for good; nothing about it is kept but what the player remembers.
 *
 *   wax seam      warmth: a burning tile, or a Bright torch held close for a few turns
 *   fevered door  cold: anything that bursts with frost
 *   dead contact  a spark: lightning on it, or through the pool before it
 *   blind glass   mist: steam, from fire meeting water or ice
 *   night door    darkness: stand by it with your own light out
 *   hollow wall   sound: something loud, close by (knocking will do)
 *
 * Rules:
 *  - Never needed. A way leads to a small room or joins two places that already join; it is solid rock on every map
 *    and to every check until it opens, so it can't be counted, blocked or lost behind.
 *  - Never a matter of luck. Four of the six can be forced by hand, at a price, and lose the fragile half of what is
 *    behind them; the other two need only the torch put out, or a fist.
 *  - Never a wall-tapping game. Passing close is enough to notice one. Searching does nothing here.
 *  - Settled when the floor is made, from its own seeded stream, with ids of its own, so nothing else on the floor moves.
 */
import { createItemFromTemplate } from './content';
import type { DelveCtx } from './actions/delve';
import { chebyshev, getTile, hasLineOfSight, isPassable } from './fov';
import { wornAffixes } from './gearMods';
import { illuminationAt } from './illumination';
import { effectiveStance, torchFuel } from './light';
import { makeNoise } from './noise';
import { hashSeed, SeededRNG } from './rng';
import { isFrayed } from './hiddenSigns';
import { findSite } from './secretChambers';
import { DIRS_4, TileType, type DungeonFloor, type Hero, type RegionId } from './types';
import type { SealedWay, SealId, WayAnswer } from './wayAnswers';
import { claimedTiles } from './worldPlaces';

export type { SealedWay, SealId, WayAnswer } from './wayAnswers';

export interface SealDef {
  id: SealId;
  name: string;
  answers: WayAnswer;
  regions: readonly RegionId[];
  minDepth: number;
  weight: number;
  /** Said once, on noticing it: what is odd, and nothing about what to do. */
  sense: string;
  /** Inspect text: a second look, which is where the hint is. */
  look: string;
  /** Said when bumped unanswered. With `force`, the offer; without, a nudge. */
  touch: string;
  force?: 'pry' | 'burn' | 'knock';
  opens: string;
  forced?: string;
  /** Journal entry: what was learned about how it works. */
  entry: string;
  /** What captions say when it is first noticed. */
  caption: string;
}

const ALL: readonly RegionId[] = ['sewers', 'prison', 'caves', 'metropolis', 'halls'];

export const SEALS: readonly SealDef[] = [
  { id: 'wax_seam', name: 'Waxed Seam', answers: 'heat', regions: ['sewers', 'prison', 'metropolis'], minDepth: 2, weight: 3, entry: 'way_wax_seam',
    sense: 'One line of mortar in this wall is yellow, and smells of old candles.',
    look: 'A seam packed with candle wax from the floor to well over your head. A thumbprint is pressed into it, as if it had been soft once.',
    touch: 'The wax is hard as horn. You could dig it out with a blade: loud work, and hard on anything delicate behind it. Dig?',
    force: 'pry',
    opens: 'The wax sweats, runs, and lets go. A slab swings in on a dry little room.', forced: 'You hack the wax out in lumps. The slab drops flat with a crash, and something behind it breaks.',
    caption: 'Wax ticking as it cools' },
  { id: 'fevered_door', name: 'Fevered Door', answers: 'cold', regions: ['caves', 'metropolis', 'halls'], minDepth: 11, weight: 3, entry: 'way_fevered_door',
    sense: 'The air wavers in front of this stretch of wall. The stone is ticking, like a pan left on the fire.',
    look: 'An iron door, swollen tight in its frame by some heat behind it. It would sit loose enough if it were ever let to cool.',
    touch: 'It is hot enough to take the skin off. You could put your shoulder to it all the same, and pay for it (15% of your health). Push?',
    force: 'burn',
    opens: 'Frost runs over the iron. It shrinks in its frame with a long groan, and hangs open.', forced: 'You throw yourself at it until it gives. It costs you skin, and the heat has spoiled the best of what was kept here.',
    caption: 'Hot iron ticking' },
  { id: 'dead_contact', name: 'Dead Contact', answers: 'spark', regions: ['prison', 'caves', 'metropolis'], minDepth: 4, weight: 2, entry: 'way_dead_contact',
    sense: 'Two copper plates are let into this wall, green with age. The hair on your arm lifts as you pass.',
    look: 'Copper plates with a gap between them, and a bar behind that something used to draw back. Whatever ran in the copper has long since run out.',
    touch: 'Dead. The bar behind could be levered up by hand: loud work, and rough on whatever it holds. Lever it?',
    force: 'pry',
    opens: 'The spark jumps the gap. Deep in the wall a bar slides back, as smoothly as if it were done every day.', forced: 'The bar comes up screaming, and lets go all at once. Glass breaks somewhere behind it.',
    caption: 'A faint hum in the wall' },
  { id: 'blind_glass', name: 'Blind Glass', answers: 'mist', regions: ['sewers', 'caves', 'halls'], minDepth: 3, weight: 2, entry: 'way_blind_glass',
    sense: 'A tall pane of black glass is set in the wall here. It gives back your torch, and not you.',
    look: 'Black glass, dry and very clean. Low down there is the ghost of a handprint, the kind that shows when a window is breathed on.',
    touch: 'Your breath blooms on it and is gone; it would need a good deal more. Or it is only glass. Break it? The noise will carry, and there are fine things behind.',
    force: 'pry',
    opens: 'The steam settles on the glass, and a door is drawn there in a hundred old fingermarks. You push where they pushed.', forced: 'It goes in one long crash. Some of what stood behind it goes too.',
    caption: 'Glass, singing very faintly' },
  { id: 'night_door', name: 'Night Door', answers: 'dark', regions: ['prison', 'caves', 'halls'], minDepth: 3, weight: 3, entry: 'way_night_door',
    sense: 'Your torchlight seems to stop a little short of this wall, as if it had been asked to.',
    look: 'Plain stone, and cold. The nearer you hold the flame the plainer it gets.',
    touch: 'Stone, and nothing but stone, for as long as you hold a light to it.',
    opens: 'Your eyes give up, and the wall does too. There is a pale outline, then a doorway, and it stays when you look straight at it.',
    caption: 'A sound like someone holding their breath' },
  { id: 'hollow_wall', name: 'Hollow Wall', answers: 'sound', regions: ALL, minDepth: 2, weight: 2, entry: 'way_hollow_wall',
    sense: 'Your footsteps come back from this wall a moment late.',
    look: 'A thin skin of masonry, and a space behind it. It hums when you speak, and dust comes down.',
    touch: 'A few good knocks would bring it down. So would any other racket. Other things have ears too. Knock?',
    force: 'knock',
    opens: 'The whole wall rings, like a struck bowl, and comes down in one sheet.',
    caption: 'Your footsteps, a moment late' },
];
export const sealDef = (id: string): SealDef | undefined => SEALS.find((s) => s.id === id);

/** Chance to try, on a standard floor from depth 2. Rather fewer than half of those find a wall that will do. */
export const WAY_CHANCE = 0.7;
/** Of those, the share that would rather be a passage, where one fits. */
export const PASSAGE_SHARE = 0.45;
/** A passage has to save at least this many steps. */
export const PASSAGE_WORTH = 12;
export const PASSAGE_MAX = 9;
/** A floor with this many hidden or strange things already gets no sealed way, so they never crowd together. */
export const CROWDED = 4;
/** Turns of warmth or darkness it takes. */
export const WARM_TURNS = 3;
export const DARK_TURNS = 3;
export const BURN_SHARE = 0.15;
const PRY_LOUDNESS = 10;
const KNOCK_LOUDNESS = 8;

/** How near a hero has to be to notice one. Weariness, and a nose for such things, reach further. */
export const WAY_SENSE = { plain: 2, frayed: 4, keen: 7 } as const;

/** Brimstone in the torch, or a Delver charm on the hand. */
export const isKeen = (h: Hero): boolean =>
  (h.oilTurns?.brimstone ?? 0) > 0 || wornAffixes(h).some((a) => a.id === 'charm_delver');

// ---- placing ----------------------------------------------------------------------------------------------------

/** Hidden and strange things already on a floor. */
export function oddities(floor: DungeonFloor): number {
  return [floor.chamber, floor.strange, floor.veiled, floor.wayside, floor.guttering, floor.landmark, floor.breathing, floor.power].filter(Boolean).length;
}

type P = { x: number; y: number };

/** Steps from (x, y) over ground anyone can walk, with every lock shut and no lava. -1 out of reach. */
function walk(floor: DungeonFloor, x: number, y: number): Int32Array {
  const { width: w, height: h, tiles } = floor;
  const dist = new Int32Array(w * h).fill(-1);
  dist[y * w + x] = 0;
  const q = [y * w + x];
  for (let i = 0; i < q.length; i++) {
    const cx = q[i] % w, cy = (q[i] / w) | 0;
    for (const d of DIRS_4) {
      const nx = cx + d.dx, ny = cy + d.dy, n = ny * w + nx;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h || dist[n] !== -1) continue;
      const t = tiles[n].type;
      if (!isPassable(t, false) || t === TileType.Lava || t === TileType.CollapsingBridge) continue;
      dist[n] = dist[q[i]] + 1;
      q.push(n);
    }
  }
  return dist;
}

/** A straight way through the rock from one ordinary room to somewhere a real walk away. */
function findPassage(floor: DungeonFloor, rng: SeededRNG, taken: Set<number>): { door: P; front: P; end: P; cells: P[] } | null {
  const w = floor.width;
  const at = (p: P) => (p.x > 0 && p.y > 0 && p.x < w - 1 && p.y < floor.height - 1 ? floor.tiles[p.y * w + p.x] : undefined);
  const home = walk(floor, floor.entrance.x, floor.entrance.y);
  const entrance = at(floor.entrance)?.roomId;
  const plain = new Set(floor.rooms.filter((r) => r.kind === 'standard' && !r.template).map((r) => r.id));
  const open = (p: P) => { const c = at(p); return !!c && c.type === TileType.Floor && plain.has(c.roomId) && home[p.y * w + p.x] >= 0; };
  // it may come out in a passage as well as a room, but never into anything special
  const special = new Set(floor.rooms.filter((r) => !plain.has(r.id)).map((r) => r.id));
  const outlet = (p: P) => { const c = at(p); return !!c && c.type === TileType.Floor && !special.has(c.roomId) && home[p.y * w + p.x] >= 0; };
  const starts: { front: P; d: { dx: number; dy: number } }[] = [];
  for (const r of floor.rooms) {
    if (!plain.has(r.id) || r.id === entrance || r.landmark || r.story) continue;
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
      if (!open({ x, y }) || taken.has(y * w + x)) continue;
      for (const d of DIRS_4) if (d.dx <= 0 && d.dy <= 0 && at({ x: x + d.dx, y: y + d.dy })?.type === TileType.Wall) starts.push({ front: { x, y }, d });
    }
  }
  let tried = 0;
  for (const { front, d } of rng.shuffle(starts)) {
    const cells: P[] = [];
    let end: P | null = null;
    for (let k = 1; k <= PASSAGE_MAX + 1; k++) {
      const p = { x: front.x + d.dx * k, y: front.y + d.dy * k };
      const c = at(p);
      if (!c) break;
      if (c.type !== TileType.Wall) {
        if (k >= 4 && outlet(p) && !taken.has(p.y * w + p.x)) end = p;
        break;
      }
      // both sides solid all the way, and nothing hung on, cut in or kept for either end
      if (taken.has(p.y * w + p.x) || at({ x: p.x + d.dy, y: p.y + d.dx })?.type !== TileType.Wall || at({ x: p.x - d.dy, y: p.y - d.dx })?.type !== TileType.Wall) break;
      cells.push(p);
    }
    if (!end) continue;
    if (tried++ > 12) return null;
    const steps = walk(floor, front.x, front.y)[end.y * w + end.x];
    if (steps - cells.length - 1 < PASSAGE_WORTH) continue;
    return { door: cells[0], front, end, cells: cells.slice(1) };
  }
  return null;
}

/** The half worth being gentle for, and the half that survives anything. */
const FINE = ['scroll_enchantment', 'scroll_magic_mapping', 'potion_haste', 'potion_shielding', 'potion_invisibility', 'potion_purification'];
const STURDY = ['oil_flask', 'vigil_candle', 'smoke_bomb', 'trail_jerky', 'stone_blink', 'scroll_identify'];

/** At most one sealed way on a standard floor. */
export function placeSealedWay(floor: DungeonFloor, floorSeed: number): void {
  const rng = new SeededRNG(hashSeed(`${floorSeed}:ways`));
  if (floor.depth < 2 || !rng.chance(WAY_CHANCE) || oddities(floor) >= CROWDED) return;
  const pool = SEALS.filter((s) => s.regions.includes(floor.region) && floor.depth >= s.minDepth);
  if (!pool.length) return;
  const def = rng.weightedPick(pool.map((s) => ({ item: s, weight: s.weight })));
  const taken = claimedTiles(floor);
  for (const s of [...(floor.sconces ?? []), ...floor.torches, ...(floor.weakWalls ?? [])]) taken.add(s.y * floor.width + s.x);
  // only ground a hero can really stand on: not a cave pocket, not the far side of a lock
  walk(floor, floor.entrance.x, floor.entrance.y).forEach((d, i) => { if (d < 0 && isPassable(floor.tiles[i].type, false)) taken.add(i); });
  // the rock kept for a forgotten door is spoken for
  const kept = (floor.veiled?.cells ?? []).map((c) => floor.tiles[c.y * floor.width + c.x]);
  for (const t of kept) t.type = TileType.Floor;
  // and nobody can stand in it (MAIN-53, floor 14)
  for (const c of floor.veiled?.cells ?? []) taken.add(c.y * floor.width + c.x);
  let n = 0;
  const make = (tpl: string, quantity = 1) => createItemFromTemplate(tpl, `way${floorSeed.toString(36)}_${n++}`, { identified: true, quantity });
  const way = (() => {
    // the far end of a night door or a hollow wall may as well be somewhere useful; so may any other
    const passage = () => {
      const p = findPassage(floor, rng, taken);
      if (!p) return null;
      const mid = p.cells[Math.floor((p.cells.length - 1) / 2)];
      return { leads: 'passage' as const, door: p.door, front: p.front, end: p.end, cells: p.cells, finds: [{ ...mid, item: make(rng.pick(STURDY)) }] };
    };
    const first = rng.chance(PASSAGE_SHARE) ? passage() : undefined;
    if (first) return first;
    const site = findSite(floor, rng, taken, true) as unknown as { door: P; clue: P; _hall: P; _cells: P[] } | null;
    if (!site) return first === undefined ? passage() : null;
    const { door, clue, _hall: hall, _cells: cells } = site;
    const far = [...cells].sort((a, b) => chebyshev(b.x, b.y, hall.x, hall.y) - chebyshev(a.x, a.y, hall.x, hall.y) || a.y - b.y || a.x - b.x);
    const breaks = def.force === 'pry' || def.force === 'burn';
    return {
      leads: 'cache' as const, door, front: clue, cells: [hall, ...cells],
      finds: [
        { ...far[0], item: make(rng.pick(FINE)), ...(breaks ? { fragile: true } : {}) },
        { ...far[1], item: make(rng.pick(STURDY)) },
        { ...far[2], item: make('gold', 15 + floor.depth * 4) },
      ],
    };
  })();
  for (const t of kept) t.type = TileType.Wall;
  if (!way) return;
  const { door, front } = way;
  floor.ways = [{ id: def.id, answers: def.answers, leads: way.leads, x: door.x, y: door.y, fx: front.x, fy: front.y, roomId: floor.tiles[front.y * floor.width + front.x].roomId, ...('end' in way ? { ex: way.end.x, ey: way.end.y } : {}), cells: way.cells, finds: way.finds }];
}

// ---- playing ----------------------------------------------------------------------------------------------------

export interface WayCtx {
  floor: DungeonFloor;
  events: DelveCtx['events'];
  log: (text: string, tone: 'info' | 'positive' | 'danger' | 'loot') => void;
  onDiscover?: (hero: Hero) => void;
}

const NOTE = 'Something about this wall';

/** Point one out: say what is odd, mark it, and let the ear and the captions have it too. */
export function noticeWay(ctx: Pick<WayCtx, 'floor' | 'events' | 'log'>, w: SealedWay): void {
  const def = sealDef(w.id);
  if (!def || w.seen || w.open) return;
  w.seen = true;
  const { floor } = ctx;
  const wall = getTile(floor, w.x, w.y);
  if (wall) wall.explored = true;
  floor.mapNotes = [...(floor.mapNotes ?? []).filter((n) => n.x !== w.fx || n.y !== w.fy), { x: w.fx, y: w.fy, label: NOTE }];
  ctx.log(`🧱 ${def.sense}`, 'info');
  ctx.events.emit({ type: 'way_sensed', x: w.fx, y: w.fy, seal: w.id });
}

/** One turn near the floor's sealed ways, for one hero. */
export function tickWays(ctx: WayCtx, hero: Hero, allies: readonly Hero[]): void {
  const { floor } = ctx;
  for (const w of floor.ways ?? []) {
    if (w.open) continue;
    const def = sealDef(w.id);
    if (!def) continue;
    const d = chebyshev(hero.x, hero.y, w.fx, w.fy);
    if (!w.seen) {
      const reach = isKeen(hero) ? WAY_SENSE.keen : isFrayed(hero) ? WAY_SENSE.frayed : WAY_SENSE.plain;
      if (d <= reach && (isKeen(hero) || hasLineOfSight(floor, hero.x, hero.y, w.fx, w.fy, reach + 1))) noticeWay(ctx, w);
    }
    const near = [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => getTile(floor, w.fx + dx, w.fy + dy)));
    if (w.answers === 'heat') {
      if (near.some((t) => t && t.fire > 0)) w.answered = true;
      else if (d <= 1 && effectiveStance(hero) === 'bright' && torchFuel(hero) > 0) slowly(ctx, w, WARM_TURNS, 'The wax by your torch has started to shine.');
    } else if (w.answers === 'mist') {
      if (near.some((t) => (t?.steam ?? 0) > 0)) w.answered = true;
    } else if (w.answers === 'dark' && d <= 1 && effectiveStance(hero) === 'doused') {
      const band = illuminationAt(floor, w.fx, w.fy, { hero, allies }).band;
      if (band === 'dark' || band === 'dim') slowly(ctx, w, DARK_TURNS, 'Without the light, the wall is not quite where it was.');
    }
    if (w.answered) openWay(ctx, w, hero);
  }
}

/** Counted for the party, not the hero, and never lost by stepping away. */
function slowly(ctx: WayCtx, w: SealedWay, need: number, sign: string): void {
  w.worked = (w.worked ?? 0) + 1;
  if (w.worked >= need) w.answered = true;
  else if (w.worked === 1) ctx.log(`🧱 ${sign}`, 'info');
}

/** Cut it through and leave what was behind it. */
export function openWay(ctx: WayCtx, w: SealedWay, hero: Hero): boolean {
  const def = sealDef(w.id);
  const { floor } = ctx;
  const at = (p: P) => floor.tiles[p.y * floor.width + p.x];
  if (!def || w.open) return false;
  w.open = w.seen = true;
  floor.mapNotes = (floor.mapNotes ?? []).filter((n) => n.x !== w.fx || n.y !== w.fy || n.label !== NOTE);
  const finds = w.finds ?? [];
  const cells = w.cells ?? [];
  w.cells = w.finds = undefined;
  if (at(w)?.type !== TileType.Wall || !cells.length || cells.some((c) => at(c)?.type !== TileType.Wall)) {
    // something has been dug here since: what it kept is lying in front of it instead
    floor.groundItems.push(...finds.map((f) => ({ x: w.fx, y: w.fy, item: f.item })));
    ctx.log('🧱 It opens on a fall of rubble, and what was kept behind it rolls out at your feet.', 'loot');
    return true;
  }
  at(w).type = TileType.DoorOpen;
  at(w).explored = true;
  for (const c of cells) at(c).type = TileType.Floor;
  floor.groundItems.push(...finds.filter((f) => !(w.forced && f.fragile)).map(({ x, y, item }) => ({ x, y, item })));
  ctx.log(`🧱 ${w.forced && def.forced ? def.forced : def.opens}${w.leads === 'passage' ? ' A passage runs on into the dark, and there is moving air at the far end.' : ''}`, 'positive');
  ctx.events.emit({ type: 'way_opened', x: w.x, y: w.y, seal: w.id, forced: Boolean(w.forced) });
  // knowing how it works is the reward for having worked it out
  if (!w.forced || !def.forced) ctx.events.emit({ type: 'discovery', entry: def.entry, x: w.x, y: w.y });
  ctx.onDiscover?.(hero);
  return true;
}

/** A hero walked into one. The first bump says what could be done by hand; a second by the same hero does it. */
export function bumpWay(ctx: DelveCtx, x: number, y: number, hero: Hero, heroName: string): boolean {
  const w = ctx.floor.ways?.find((q) => q.x === x && q.y === y && q.seen && !q.open);
  const def = w && sealDef(w.id);
  if (!w || !def) return false;
  const { floor } = ctx;
  if (!def.force) {
    ctx.log(`🧱 ${def.touch}`, 'info');
    return true;
  }
  if (!w.asked?.includes(hero.id)) {
    w.asked = [...(w.asked ?? []), hero.id];
    ctx.log(`🧱 ${def.name}: ${def.touch} (Bump again to do it, or leave it and think.)`, 'info');
    return true;
  }
  if (def.force === 'burn') {
    const cost = Math.max(1, Math.round(hero.maxHp * BURN_SHARE));
    if (hero.hp <= cost * 1.5) {
      ctx.log('🧱 Not as you are. It would finish you.', 'info');
      return true;
    }
    hero.hp -= cost;
    ctx.events.emit({ type: 'damage', targetId: hero.id, amount: cost, source: 'hot iron', x: hero.x, y: hero.y });
    ctx.log(`🔥 ${heroName === 'You' ? 'You lose' : `${heroName} loses`} ${cost} health to the iron.`, 'danger');
  }
  makeNoise(floor, w.fx, w.fy, def.force === 'knock' ? KNOCK_LOUDNESS : PRY_LOUDNESS, ctx.events);
  if (def.force !== 'knock') w.forced = true;
  openWay(ctx, w, hero);
  return true;
}

/** Inspect text for a wall with something about it. */
export function describeWay(floor: DungeonFloor, x: number, y: number): { title: string; detail: string } | null {
  const w = floor.ways?.find((q) => q.seen && !q.open && q.x === x && q.y === y);
  const def = w && sealDef(w.id);
  return def ? { title: `🧱 ${def.name}`, detail: def.look } : null;
}
