/**
 * Floor set pieces shared by solo and co-op, placed last from their own generator so nothing else on a floor moves:
 *
 *  - #2621 shortcut: iron bars in the wall between two places that are a long walk apart. You can see through them from
 *    both sides, and lift them from either; then the way back is short for good.
 *  - #2623 breathing room: a side room full of spores with one clear patch that moves on a fixed beat. Something is
 *    lying at the back of it. Follow the patch, or hold your breath and run.
 *  - #2625 fading explorer: some wounded explorers have a deadline, told on arrival with the walk to them.
 *
 *  - #2626 power room: three wall sockets share a little power; there is never enough for all of them.
 *  - #2628 region exits: a boss's exit room has two stairs, one short and rough, one long and well supplied.
 *
 * Never in matches. The sluice that floods one room as it drains another (#2624) is in vaults.ts.
 */
import { compass } from '../darkOmens';
import { createItemFromTemplate } from '../content';
import { getTile, inBounds, isPassable } from '../fov';
import { findPath } from '../pathfinding';
import { SeededRNG } from '../rng';
import { claimedRooms } from '../worldPlaces';
import { tickSeeps } from '../seeps';
import type { DelveCtx } from './delve';
import { DIRS_4, TileType, type DungeonFloor, type Hero, type LogEntry, type RoomRect } from '../types';

type Log = (text: string, tone: LogEntry['tone']) => void;

export interface Shortcut {
  x: number;
  y: number;
  /** Steps between its two sides the long way round, when the floor was made. */
  saves: number;
  seen?: boolean;
  opened?: boolean;
}

export interface BreathingRoom {
  roomId: number;
  /** Centres of the clear patch, visited in turn. */
  stops: { x: number; y: number }[];
  /** Counts turns while someone is near. */
  beat: number;
  seen?: boolean;
}

/** Turns the clear patch stays before it moves on. */
export const BREATH_TURNS = 4;
const SHORTCUT_MIN_SAVING = 22;

const at = (f: DungeonFloor, x: number, y: number) => y * f.width + x;

let spQueue = new Int32Array(4096);
let spDist = new Int32Array(4096);
let spStamp = new Uint32Array(4096);
let spGen = 1;

/** Steps from one tile to every other over walkable ground (secret and locked ways don't count), -1 where none. */
function walkFrom(f: DungeonFloor, x: number, y: number): Int32Array {
  const w = f.width;
  const tiles = f.tiles;
  const len = tiles.length;
  const dist = new Int32Array(len).fill(-1);
  if (spQueue.length < len) {
    spQueue = new Int32Array(len);
    spDist = new Int32Array(len);
    spStamp = new Uint32Array(len);
    spGen = 1;
  }
  const q = spQueue;
  const start = y * w + x;
  dist[start] = 0;
  q[0] = start;
  let head = 0;
  let tail = 1;
  while (head < tail) {
    const i = q[head++];
    const nextD = dist[i] + 1;
    for (let k = 0; k < 4; k++) {
      const n = k === 0 ? i - w : k === 1 ? i + 1 : k === 2 ? i + w : i - 1;
      if (n < 0 || n >= len || dist[n] >= 0) continue;
      const t = tiles[n].type;
      if (!isPassable(t) || t === TileType.Lava) continue;
      dist[n] = nextD;
      q[tail++] = n;
    }
  }
  return dist;
}

/** Steps from `fromIdx` to `toIdx` over walkable ground (secret and locked ways don't count), -1 if unreachable. */
function walkDistBetween(f: DungeonFloor, fromIdx: number, toIdx: number): number {
  if (fromIdx === toIdx) return 0;
  const w = f.width;
  const tiles = f.tiles;
  const len = tiles.length;
  if (spQueue.length < len) {
    spQueue = new Int32Array(len);
    spDist = new Int32Array(len);
    spStamp = new Uint32Array(len);
    spGen = 1;
  }
  if (spGen >= 0xfffffff0) {
    spStamp.fill(0);
    spGen = 1;
  }
  const gen = spGen++;
  const q = spQueue;
  const dist = spDist;
  const stamp = spStamp;
  stamp[fromIdx] = gen;
  dist[fromIdx] = 0;
  q[0] = fromIdx;
  let head = 0;
  let tail = 1;
  while (head < tail) {
    const i = q[head++];
    const nextD = dist[i] + 1;
    // 4-way neighbors matching walkFrom
    for (let k = 0; k < 4; k++) {
      const n = k === 0 ? i - w : k === 1 ? i + 1 : k === 2 ? i + w : i - 1;
      if (n < 0 || n >= len || stamp[n] === gen) continue;
      const t = tiles[n].type;
      if (!isPassable(t) || t === TileType.Lava) continue;
      if (n === toIdx) return nextD;
      stamp[n] = gen;
      dist[n] = nextD;
      q[tail++] = n;
    }
  }
  return -1;
}

export function placeSetPieces(floor: DungeonFloor, floorSeed: number, allocId: () => string, taken: Set<number>): void {
  const rng = new SeededRNG((floorSeed ^ 0x51d7c3a1) >>> 0);
  const rolls = { shortcut: rng.next(), breath: rng.next(), deadline: rng.next(), power: rng.next() };
  if (rolls.shortcut < 0.4) placeShortcut(floor, rng, taken);
  if (floor.depth >= 6 && rolls.breath < 0.6) placeBreathingRoom(floor, rng, allocId, taken);
  if (floor.depth >= 4 && rolls.power < 0.2) placePowerRoom(floor, rng, taken);
  if (floor.explorer && rolls.deadline < 0.5) {
    const path = findPath(floor, floor.entrance.x, floor.entrance.y, floor.explorer.x, floor.explorer.y, { allowGoalOccupied: true });
    if (path.length) floor.explorer.turnsLeft = 70 + path.length * 3;
  }
}

function placeShortcut(floor: DungeonFloor, rng: SeededRNG, taken: Set<number>): void {
  const open = (x: number, y: number) => {
    const t = getTile(floor, x, y);
    if (t?.type !== TileType.Floor) return false;
    const r = floor.rooms[t.roomId];
    return !r || (['standard', 'entrance', 'exit', 'library', 'garden'].includes(r.kind) && !r.template);
  };
  const rock = (x: number, y: number) => {
    const t = getTile(floor, x, y);
    return (t?.type === TileType.Wall || t?.type === TileType.Void) && !taken.has(at(floor, x, y));
  };
  // a straight cut through 1-5 tiles of wall, with solid wall along both sides of it
  const spots: { cut: { x: number; y: number }[]; from: number; to: number }[] = [];
  for (let y = 1; y < floor.height - 1; y++) for (let x = 1; x < floor.width - 1; x++) {
    for (const [dx, dy] of [[1, 0], [0, 1]]) {
      if (!open(x, y) || !rock(x + dx, y + dy)) continue;
      const cut: { x: number; y: number }[] = [];
      for (let k = 1; k <= 6; k++) {
        const cx = x + dx * k;
        const cy = y + dy * k;
        if (!inBounds(floor, cx, cy)) break;
        if (cut.length && open(cx, cy)) {
          spots.push({ cut, from: at(floor, x, y), to: at(floor, cx, cy) });
          break;
        }
        if (cut.length === 5 || !rock(cx, cy) || !rock(cx + dy, cy + dx) || !rock(cx - dy, cy - dx)) break;
        cut.push({ x: cx, y: cy });
      }
    }
  }
  let best: (Shortcut & { cut: { x: number; y: number }[] }) | null = null;
  for (const s of rng.shuffle(spots).slice(0, 40)) {
    const walk = walkDistBetween(floor, s.from, s.to);
    const saves = walk - s.cut.length - 1;
    const bars = s.cut[Math.floor(s.cut.length / 2)];
    if (walk > 0 && saves >= SHORTCUT_MIN_SAVING && (!best || saves > best.saves)) best = { ...bars, saves, cut: s.cut };
  }
  if (!best) return;
  floor.shortcut = { x: best.x, y: best.y, saves: best.saves };
  for (const c of best.cut) {
    const t = floor.tiles[at(floor, c.x, c.y)];
    t.type = c.x === best.x && c.y === best.y ? TileType.IronBars : TileType.Floor;
    t.roomId = -1;
    // the sides of the cut must be drawn as wall, not left as empty rock
    for (const d of DIRS_4) {
      const side = getTile(floor, c.x + d.dx, c.y + d.dy);
      if (side?.type === TileType.Void) side.type = TileType.Wall;
    }
    taken.add(at(floor, c.x, c.y));
  }
}

/** The room's walkable tiles, if nothing else on the floor is reached only through it. */
function sideRoom(floor: DungeonFloor, r: RoomRect): number[] | null {
  const all = walkFrom(floor, floor.entrance.x, floor.entrance.y);
  const queue = [at(floor, floor.entrance.x, floor.entrance.y)];
  const seen = new Set(queue);
  for (const i of queue) for (const d of DIRS_4) {
    const n = i + d.dy * floor.width + d.dx;
    if (seen.has(n) || all[n] < 0 || floor.tiles[n].roomId === r.id) continue;
    seen.add(n);
    queue.push(n);
  }
  const inside: number[] = [];
  for (let i = 0; i < all.length; i++) {
    if (all[i] < 0) continue;
    if (floor.tiles[i].roomId === r.id) inside.push(i);
    else if (!seen.has(i)) return null;
  }
  return inside;
}

function placeBreathingRoom(floor: DungeonFloor, rng: SeededRNG, allocId: () => string, taken: Set<number>): void {
  const roomOf = (p: { x: number; y: number }) => floor.tiles[at(floor, p.x, p.y)].roomId;
  const busyRooms = new Set([
    roomOf(floor.entrance),
    roomOf(floor.exit),
    // foes with a job stay put; an ordinary sleeper is moved out below
    ...floor.enemies.filter((e) => e.patrol?.length || e.ambushRoom !== undefined || e.isElite || e.isBoss).map(roomOf),
    ...floor.enemies.flatMap((e) => e.patrol ?? []).map(roomOf),
    ...[floor.perilousStairs, floor.branchStairs, floor.explorer, floor.questNpc, ...floor.shopItems, ...(floor.shrines ?? []), ...(floor.barrels ?? [])].flatMap((p) => (p ? [roomOf(p)] : [])),
    ...[floor.wayside, floor.power, floor.landmark, ...(floor.ambushes ?? []), ...(floor.rituals ?? [])].flatMap((p) => (p ? [p.roomId] : [])),
  ]);
  for (const id of claimedRooms(floor)) busyRooms.add(id);
  const plainFeature = (r: RoomRect) => !r.feature || r.feature === 'grand_hall' || r.feature === 'cavern' || r.feature === 'collapsed';
  const rooms = rng.shuffle(floor.rooms.filter((r) => r.kind === 'standard' && !r.template && plainFeature(r) && !r.story && !r.landmark && r.w >= 5 && r.h >= 5 && !busyRooms.has(r.id)));
  const ground = (i: number) => floor.tiles[i].type === TileType.Floor || floor.tiles[i].type === TileType.Grass;
  for (const r of rooms) {
    const inside = sideRoom(floor, r);
    if (!inside) continue;
    const walk = walkFrom(floor, floor.entrance.x, floor.entrance.y);
    const open = inside.filter(ground).map((i) => ({ x: i % floor.width, y: Math.floor(i / floor.width), d: walk[i] }));
    if (open.length < 20) continue;
    open.sort((a, b) => a.d - b.d);
    const free = open.filter((p) => !taken.has(at(floor, p.x, p.y)));
    const prize = free[free.length - 1];
    if (!prize) continue;
    // the patch walks from the doorway to the prize and back, two tiles at a time, so each stop overlaps the last
    const route = [open[0], ...findPath(floor, open[0].x, open[0].y, prize.x, prize.y, { avoidHazards: false })];
    if (route.length < 5 || route.some((p) => roomOf(p) !== r.id || !ground(at(floor, p.x, p.y)))) continue;
    const way = route.filter((_, i) => i % 2 === 0).map(({ x, y }) => ({ x, y }));
    floor.breathing = { roomId: r.id, stops: [...way, ...way.slice(1, -1).reverse()], beat: 0 };
    const tpl = rng.pick(['scroll_upgrade', 'potion_strength', 'scroll_enchantment']);
    floor.groundItems.push({ x: prize.x, y: prize.y, item: createItemFromTemplate(tpl, allocId(), { identified: true }) });
    taken.add(at(floor, prize.x, prize.y));
    // nothing sleeps in the spores: whoever was here has the nearest free floor outside
    const out = floor.tiles.map((t, i) => i).filter((i) => floor.tiles[i].type === TileType.Floor && walk[i] > 8 && floor.rooms[floor.tiles[i].roomId]?.kind === 'standard' && floor.tiles[i].roomId !== r.id && !taken.has(i));
    for (const e of floor.enemies.filter((o) => roomOf(o) === r.id)) {
      out.sort((a, b) => Math.hypot((a % floor.width) - e.x, Math.floor(a / floor.width) - e.y) - Math.hypot((b % floor.width) - e.x, Math.floor(b / floor.width) - e.y));
      const to = out.shift();
      if (to === undefined) break;
      e.x = to % floor.width;
      e.y = Math.floor(to / floor.width);
      taken.add(to);
    }
    return;
  }
}

/** Where the clear patch is now, where it goes next, and in how many turns. */
export function breathNow(b: BreathingRoom): { now: { x: number; y: number }; next: { x: number; y: number }; inTurns: number } {
  const i = Math.floor(b.beat / BREATH_TURNS) % b.stops.length;
  return { now: b.stops[i], next: b.stops[(i + 1) % b.stops.length], inTurns: BREATH_TURNS - (b.beat % BREATH_TURNS) };
}

/** Bars hit from either side. Returns true when the bump was handled and cost a turn. */
export function liftShortcut(floor: DungeonFloor, x: number, y: number, log: Log): boolean {
  const s = floor.shortcut;
  if (!s || s.opened || s.x !== x || s.y !== y) return false;
  s.opened = true;
  floor.tiles[at(floor, x, y)].type = TileType.DoorOpen;
  log(`You lift the bars out of their sockets: a shortcut, ${s.saves} steps saved.`, 'positive');
  return true;
}

/** Once a turn, before gas and fire move. */
export function tickSetPieces(floor: DungeonFloor, heroes: Hero[], log: Log, drop: (floor: DungeonFloor) => void = () => {}): void {
  tickSeeps(floor, heroes, log);
  const s = floor.shortcut;
  if (s && !s.seen && getTile(floor, s.x, s.y)?.visible) {
    s.seen = true;
    log('Loose bars stand in the wall here, with another room behind them. They would lift out from either side.', 'info');
  }

  const b = floor.breathing;
  const room = b && floor.rooms[b.roomId];
  if (b && room) {
    const near = heroes.some((h) => h.x >= room.x - 4 && h.x < room.x + room.w + 4 && h.y >= room.y - 4 && h.y < room.y + room.h + 4);
    if (near) {
      b.beat++;
      const { now } = breathNow(b);
      for (let y = room.y; y < room.y + room.h; y++) for (let x = room.x; x < room.x + room.w; x++) {
        const t = floor.tiles[at(floor, x, y)];
        if (t.roomId !== room.id || !isPassable(t.type)) continue;
        t.toxicGas = Math.max(Math.abs(x - now.x), Math.abs(y - now.y)) <= 1 ? 0 : 2;
      }
      if (!b.seen && getTile(floor, now.x, now.y)?.visible) {
        b.seen = true;
        log(`Spores choke this room, all but one clear patch. It moves every ${BREATH_TURNS} turns, to the ring already marked.`, 'danger');
      }
    }
  }

  const ex = floor.explorer;
  if (ex?.turnsLeft !== undefined && ex.state === 'waiting') {
    ex.turnsLeft--;
    if (ex.turnsLeft === 30) log(`${ex.name}'s calls are growing weak: about 30 turns left.`, 'danger');
    if (ex.turnsLeft <= 0) {
      // too late: their pack is still there to be found, but what they knew is gone
      floor.groundItems.push({ x: ex.x, y: ex.y, item: ex.reward });
      floor.explorer = undefined;
      drop(floor);
      log(`The calling has stopped. ${ex.name} is gone.`, 'danger');
    }
  }
}

/** Arriving on a floor with a deadline: who is calling, from where, and the two ways to reach them. */
export function rescueCall(floor: DungeonFloor, hero: { x: number; y: number }): string | null {
  const ex = floor.explorer;
  if (ex?.turnsLeft === undefined || ex.state !== 'waiting') return null;
  const foes = floor.enemies.filter((e) => e.hp > 0 && !e.isAlly);
  const near = (x: number, y: number) => foes.filter((e) => Math.max(Math.abs(e.x - x), Math.abs(e.y - y)) <= 3);
  const past = (path: { x: number; y: number }[]) => new Set(path.flatMap((p) => near(p.x, p.y))).size;
  const direct = findPath(floor, hero.x, hero.y, ex.x, ex.y, { allowGoalOccupied: true });
  const halo = new Set<number>();
  for (const e of foes) for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) halo.add(at(floor, e.x + dx, e.y + dy));
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) halo.delete(at(floor, ex.x + dx, ex.y + dy));
  const around = findPath(floor, hero.x, hero.y, ex.x, ex.y, { allowGoalOccupied: true, occupied: halo });
  const n = past(direct);
  const ways = !direct.length
    ? ''
    : n === 0
      ? ` About ${direct.length} steps, and nothing stirs on the way.`
      : around.length > direct.length
        ? ` The direct way is about ${direct.length} steps, past ${n} ${n === 1 ? 'foe' : 'foes'}; ${around.length} going round them.`
        : ` About ${direct.length} steps, past ${n} ${n === 1 ? 'foe' : 'foes'}.`;
  return `${ex.name} is calling from the ${compass(ex.x - hero.x, ex.y - hero.y)}, bleeding: ${ex.turnsLeft} turns left. Bring food, oil or a healing draught.${ways}`;
}

// ---------------------------------------------------------------------------------------------------------------
// #2626: a room with a little power left in it
// ---------------------------------------------------------------------------------------------------------------

export type SocketKind = 'lights' | 'exit' | 'chest';
export interface PowerRoom {
  roomId: number;
  left: number;
  sockets: { kind: SocketKind; x: number; y: number; fx: number; fy: number; on?: boolean }[];
  /** Heroes told what a socket does (their next bump on it spends). */
  asked: string[];
}

export const POWER_START = 3;
export const POWER_SOCKETS: Record<SocketKind, { cost: number; name: string; does: string }> = {
  lights: { cost: 1, name: 'lamp socket', does: 'lights every sconce on this floor' },
  exit: { cost: 1, name: 'gate socket', does: 'marks the way down and lifts any loose bars' },
  chest: { cost: 2, name: 'strongbox socket', does: 'opens the strongbox beside it' },
};

function placePowerRoom(floor: DungeonFloor, rng: SeededRNG, taken: Set<number>): void {
  const entranceRoom = floor.tiles[at(floor, floor.entrance.x, floor.entrance.y)].roomId;
  const claimed = claimedRooms(floor);
  const rooms = rng.shuffle(floor.rooms.filter((r) => r.kind === 'standard' && !claimed.has(r.id) && r.id !== entranceRoom && !r.landmark && !r.story && !r.template && r.id !== floor.breathing?.roomId && r.id !== floor.wayside?.roomId));
  for (const r of rooms) {
    // three clear stretches of the same wall, so all three choices are read together
    for (const [side, dx, dy] of rng.shuffle([[r.y, 0, -1], [r.y + r.h - 1, 0, 1], [r.x, -1, 0], [r.x + r.w - 1, 1, 0]] as [number, number, number][])) {
      const spots: { x: number; y: number; fx: number; fy: number }[] = [];
      for (let k = 0; k < (dy ? r.w : r.h); k++) {
        const fx = dy ? r.x + k : side;
        const fy = dy ? side : r.y + k;
        const front = getTile(floor, fx, fy);
        const wall = getTile(floor, fx + dx, fy + dy);
        if (front?.type !== TileType.Floor || front.roomId !== r.id || wall?.type !== TileType.Wall) continue;
        if (taken.has(at(floor, fx, fy)) || taken.has(at(floor, fx + dx, fy + dy))) continue;
        spots.push({ x: fx + dx, y: fy + dy, fx, fy });
      }
      if (spots.length < 3) continue;
      const pick = [spots[0], spots[Math.floor(spots.length / 2)], spots[spots.length - 1]];
      const kinds: SocketKind[] = ['lights', 'exit', 'chest'];
      floor.power = { roomId: r.id, left: POWER_START, asked: [], sockets: pick.map((p, i) => ({ ...p, kind: kinds[i] })) };
      for (const p of pick) taken.add(at(floor, p.x, p.y)).add(at(floor, p.fx, p.fy));
      return;
    }
  }
}

/** A hero bumped the wall at a socket: first what it does and what is left, then the spend. */
export function bumpSocket(ctx: DelveCtx, hero: Hero, x: number, y: number): boolean {
  const { floor, log } = ctx;
  const p = floor.power;
  const s = p?.sockets.find((o) => o.x === x && o.y === y);
  if (!p || !s) return false;
  const def = POWER_SOCKETS[s.kind];
  if (s.on) {
    log(`The ${def.name} is already lit.`, 'info');
    return true;
  }
  const key = `${hero.id}:${s.kind}`;
  if (!p.asked.includes(key)) {
    p.asked.push(key);
    const others = p.sockets.filter((o) => !o.on && o !== s).map((o) => `${POWER_SOCKETS[o.kind].name} ${POWER_SOCKETS[o.kind].cost}`).join(', ');
    log(`A ${def.name}: ${def.cost} power ${def.does}. The room has ${p.left} left.${others ? ` (Also here: ${others}.)` : ''} Bump again to spend it.`, 'info');
    return true;
  }
  if (p.left < def.cost) {
    log(`The ${def.name} needs ${def.cost} power and the room has ${p.left}. It stays dark.`, 'info');
    return true;
  }
  p.left -= def.cost;
  s.on = true;
  if (s.kind === 'lights') {
    let n = 0;
    for (const sc of floor.sconces ?? []) if (!sc.lit) { sc.lit = true; n++; }
    log(`Lamps catch all through the floor${n ? ` (${n} lit)` : ''}. ${p.left} power left.`, 'positive');
  } else if (s.kind === 'exit') {
    getTile(floor, floor.exit.x, floor.exit.y)!.explored = true;
    floor.exitSensed = true;
    if (floor.shortcut && !floor.shortcut.opened) liftShortcut(floor, floor.shortcut.x, floor.shortcut.y, () => {});
    log(`Something heavy turns over far below. The way down is on your map. ${p.left} power left.`, 'positive');
  } else {
    const item = createItemFromTemplate(ctx.rng.pick(['scroll_upgrade', 'potion_strength', 'scroll_enchantment']), ctx.allocId(), { identified: true });
    floor.groundItems.push({ x: s.fx, y: s.fy, item });
    log(`The strongbox springs open: ${item.name}. ${p.left} power left.`, 'loot');
  }
  ctx.events.emit({ type: 'state_updated' });
  return true;
}

// ---------------------------------------------------------------------------------------------------------------
// #2628: two ways out of a region
// ---------------------------------------------------------------------------------------------------------------

/** What the floor below gets for the way down that was taken from a boss's exit room. */
export function applyRegionRoute(floor: DungeonFloor, short: boolean, floorSeed: number, allocId: () => string): string {
  const rng = new SeededRNG((floorSeed ^ 0x26a80f1d) >>> 0);
  const path = findPath(floor, floor.entrance.x, floor.entrance.y, floor.exit.x, floor.exit.y);
  if (short) {
    // the shaft drops past most of the floor: the straight way on is known, and a rougher crowd is on it
    for (const s of path) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const t = getTile(floor, s.x + dx, s.y + dy);
      if (t && t.type !== TileType.DoorSecret && t.type !== TileType.TrapHidden) t.explored = true;
    }
    floor.exitSensed = true;
    return `The collapsed shaft: you can see the way on, about ${path.length} steps.`;
  }
  const busy = new Set([...floor.groundItems, ...floor.enemies, ...floor.chests, floor.exit, floor.entrance].map((o) => at(floor, o.x, o.y)));
  const reach = walkFrom(floor, floor.entrance.x, floor.entrance.y);
  const spots = rng.shuffle(floor.tiles.map((t, i) => ({ t, i })).filter(({ t, i }) => t.type === TileType.Floor && floor.rooms[t.roomId]?.kind === 'standard' && reach[i] > 12 && !busy.has(i)));
  const supplies = ['ration', 'oil_flask', 'oil_flask'];
  supplies.forEach((id, k) => {
    const s = spots[k];
    if (s) floor.groundItems.push({ x: s.i % floor.width, y: Math.floor(s.i / floor.width), item: createItemFromTemplate(id, allocId()) });
  });
  return 'The supply gallery: a longer walk, with food and lamp oil left about this floor.';
}

/** #2622: what jumping into a chasm gives up, judged only by what has been seen. */
export function previewFall(floor: DungeonFloor): string {
  const seen = (x: number, y: number) => !!getTile(floor, x, y)?.explored;
  const rooms = floor.rooms.filter((r) => !seen(r.x + Math.floor(r.w / 2), r.y + Math.floor(r.h / 2))).length;
  const left = floor.groundItems.filter((g) => seen(g.x, g.y)).length + floor.chests.filter((c) => !c.opened && seen(c.x, c.y)).length;
  const parts = [rooms ? `${rooms} ${rooms === 1 ? 'room' : 'rooms'} here still unseen` : '', left ? `${left} ${left === 1 ? 'find' : 'finds'} you have seen but not taken` : ''].filter(Boolean);
  return `You land somewhere in the middle of the floor, not at its stairs, so the way back must be found.${parts.length ? ` You would leave behind ${parts.join(' and ')}.` : ' You have seen this floor through.'}`;
}
