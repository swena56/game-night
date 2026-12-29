/**
 * Floor plans: how a whole floor is laid out, before any room gets a purpose.
 *
 * Every region used to share one plan (rooms scattered in the dark and joined by the shortest way), so a floor of the
 * Gaol had the shape of a floor of the Warren. A plan now sets down the piece the rest of the floor hangs from:
 *
 *   Cisterns   canal      one channel across the floor, banks either side, stone crossings
 *              basin      a round cistern with an island and four dry spokes
 *   Gaol       cellblock  a long gallery, cells on both sides, a drop gate across the middle
 *              rotunda    a watch hall with cells all round it
 *   Warren     warren     one great lobed cavern, everything else grown round it, tunnels that wander
 *              mine       straight propped galleries cut through the rock
 *   Underhold  avenue     a street and a square, houses mirrored on both sides
 *              court      forecourt, nave and sanctum on one axis, chapels either side
 *   Sanctum    causeway   roads over a lake of fire
 *              span       the same, over nothing at all
 *
 * The generator then scatters ordinary rooms in what space is left and joins everything up exactly as it always has, so
 * keys, vaults, puzzles, loot and foes need to know nothing about plans. The old layout stays in the mix as 'classic',
 * and floor 1 and competitive matches always use it.
 *
 * A plan draws from its own seeded stream. Pieces are worked out in (u, v) along and across the plan's axis, then laid
 * either way round.
 */
import { BIOMES, type PlanId, type ShapeId } from './biomes';
import { isPassable } from './fov';
import { crossRoomContains } from './roomShapes';
import { SeededRNG } from './rng';
import { TileType, type DungeonFloor, type RegionId, type RoomFeature, type RoomRect } from './types';

export interface PlanRoom {
  /** `id` is its place in the plan until the generator gives it a real one. */
  rect: RoomRect;
  /** Tiles to open, and what they start as. */
  tiles: Map<number, TileType>;
  /** Joined to the floor only through its plan link: no other passage may dig into it. */
  closed: boolean;
}

export interface FloorPlan {
  id: PlanId;
  rooms: PlanRoom[];
  /** Openings between two of the plan's rooms. */
  links: { a: number; b: number; cells: number[] }[];
  /** Rock that later passages keep out of: party walls between cells and houses. */
  keep: Set<number>;
  /** Solid things to stand up once the passages are dug, each only if it cuts nothing off. */
  props: { i: number; type: TileType }[];
  /** Running water: each tile and the one it runs to. */
  flow: [number, number][];
  /** A drop gate, and the winch beside it. */
  gates: { gate: number; winch: number }[];
}

export function planRng(floorSeed: number): SeededRNG {
  return new SeededRNG((floorSeed ^ 0x3c91f0a7) >>> 0);
}

/** Rooms of a plan that are one long or open hall: never the way in or the way down, and never given another purpose. */
const HALLS: ReadonlySet<RoomFeature> = new Set<RoomFeature>(['canal', 'basin', 'cellblock', 'rotunda', 'great_cavern', 'gallery', 'avenue', 'court', 'gulf']);
export const isPlanHall = (r: Pick<RoomRect, 'feature'>): boolean => Boolean(r.feature && HALLS.has(r.feature));

export function pickPlan(rng: SeededRNG, region: RegionId, depth: number): PlanId {
  return depth <= 1 ? 'classic' : rng.weightedPick(BIOMES[region].plans);
}

class Draft {
  readonly plan: FloorPlan;
  constructor(id: PlanId, readonly W: number, readonly H: number, readonly turned: boolean) {
    this.plan = { id, rooms: [], links: [], keep: new Set(), props: [], flow: [], gates: [] };
  }
  /** Tile index of (u, v). */
  at(u: number, v: number): number {
    return this.turned ? u * this.W + v : v * this.W + u;
  }
  /** A room whose bounding box is (u, v, uw, vh); `inside` says which of its tiles are open and as what. */
  room(u: number, v: number, uw: number, vh: number, feature: RoomFeature | undefined, closed: boolean, inside: (u: number, v: number) => TileType | null = () => TileType.Floor): number {
    const id = this.plan.rooms.length;
    const tiles = new Map<number, TileType>();
    for (let b = v; b < v + vh; b++) for (let a = u; a < u + uw; a++) {
      const t = inside(a, b);
      if (t !== null) tiles.set(this.at(a, b), t);
    }
    const rect: RoomRect = this.turned ? { id, x: v, y: u, w: vh, h: uw, kind: 'standard' } : { id, x: u, y: v, w: uw, h: vh, kind: 'standard' };
    if (feature) rect.feature = feature;
    this.plan.rooms.push({ rect, tiles, closed });
    if (closed) for (let b = v - 1; b <= v + vh; b++) for (let a = u - 1; a <= u + uw; a++) this.plan.keep.add(this.at(a, b));
    return id;
  }
  link(a: number, b: number, ...cells: [number, number][]): void {
    this.plan.links.push({ a, b, cells: cells.map(([u, v]) => this.at(u, v)) });
  }
  prop(type: TileType, ...cells: [number, number][]): void {
    for (const [u, v] of cells) this.plan.props.push({ i: this.at(u, v), type });
  }
}

type Builder = (d: Draft, rng: SeededRNG, U: number, V: number, party: number) => void;

const BUILD: Record<Exclude<PlanId, 'classic'>, Builder> = {
  canal(d, rng, U, V) {
    const from = 4;
    const to = U - 5;
    const mid = rng.int(Math.floor(V * 0.36), Math.floor(V * 0.6));
    // the channel wanders by a tile at a time, never twice in quick succession
    const line: number[] = [];
    let off = rng.int(-1, 1);
    let run = rng.int(4, 7);
    for (let u = from; u <= to; u++) {
      if (--run <= 0) {
        off = Math.max(-2, Math.min(2, off + (off === 2 ? -1 : off === -2 ? 1 : rng.chance(0.5) ? 1 : -1)));
        run = rng.int(4, 7);
      }
      line[u] = mid + off;
    }
    const straight: number[] = [];
    for (let u = from + 3; u <= to - 3; u++) if (line[u - 1] === line[u] && line[u] === line[u + 1]) straight.push(u);
    const crossings: number[] = [];
    for (const u of rng.shuffle(straight)) if (crossings.length < 3 && crossings.every((c) => Math.abs(c - u) >= 8)) crossings.push(u);
    const wet = (u: number, v: number) => Math.abs(v - line[u]) <= 1 && !crossings.includes(u);
    d.room(from, mid - 4, to - from + 1, 9, 'canal', false, (u, v) => (Math.abs(v - line[u]) > 2 ? null : wet(u, v) ? TileType.Water : TileType.Floor));
    const way = rng.chance(0.5) ? 1 : -1;
    for (let u = from; u <= to; u++) for (let k = -1; k <= 1; k++) {
      const next = u + way;
      if (!wet(u, line[u] + k) || next < from || next > to) continue;
      d.plan.flow.push([d.at(u, line[u] + k), d.at(next, line[next] + k)]);
    }
  },

  basin(d, rng, U, V, party) {
    const rx = party >= 3 ? 8 : 7;
    const ry = party >= 3 ? 7 : 6;
    const cu = rng.int(rx + 5, U - rx - 6);
    const cv = rng.int(ry + 5, V - ry - 6);
    const far = (u: number, v: number) => ((u - cu) / (rx + 0.4)) ** 2 + ((v - cv) / (ry + 0.4)) ** 2;
    const wet = (u: number, v: number) => u !== cu && v !== cv && far(u, v) > 0.12 && far(u, v) <= 0.66;
    d.room(cu - rx, cv - ry, rx * 2 + 1, ry * 2 + 1, 'basin', false, (u, v) => (far(u, v) > 1 ? null : wet(u, v) ? TileType.Water : TileType.Floor));
    // it turns, slowly, one way
    const spin = rng.chance(0.5) ? 1 : -1;
    for (let v = cv - ry; v <= cv + ry; v++) for (let u = cu - rx; u <= cu + rx; u++) {
      if (!wet(u, v)) continue;
      const tu = -(v - cv) * spin;
      const tv = (u - cu) * spin;
      let best: { u: number; v: number; s: number } | null = null;
      for (let dv = -1; dv <= 1; dv++) for (let du = -1; du <= 1; du++) {
        if ((!du && !dv) || far(u + du, v + dv) > 0.66 || far(u + du, v + dv) <= 0.12) continue;
        const s = (du * tu + dv * tv) / (Math.hypot(du, dv) * Math.hypot(tu, tv)) - Math.abs(far(u + du, v + dv) - far(u, v));
        if (!best || s > best.s) best = { u: u + du, v: v + dv, s };
      }
      if (best && best.s > 0.3) d.plan.flow.push([d.at(u, v), d.at(best.u, best.v)]);
    }
    for (const su of [-1, 1]) for (const sv of [-1, 1]) d.prop(TileType.Pillar, [cu + su * (rx - 3), cv + sv * (ry - 3)]);
  },

  cellblock(d, rng, U, V, party) {
    const n = Math.min(party >= 3 ? 7 : 5, Math.floor((U - 12) / 5));
    const L = n * 5 + 1;
    const u0 = rng.int(4, U - 5 - L);
    const v0 = rng.int(10, V - 11);
    const gate = u0 + 5 * rng.int(2, n - 2);
    const hall = d.room(u0, v0 - 1, L, 3, 'cellblock', false, (u, v) => (u === gate && v !== v0 ? null : TileType.Floor));
    for (const side of [-1, 1]) {
      const gap = rng.int(0, n - 1);
      for (let i = 0; i < n; i++) {
        if (i === gap) continue; // where a passage can come in
        const u = u0 + 1 + i * 5;
        const cell = d.room(u, side < 0 ? v0 - 6 : v0 + 3, 4, 4, undefined, true);
        d.link(hall, cell, [u + rng.int(1, 2), v0 + side * 2]);
      }
    }
    d.plan.gates.push({ gate: d.at(gate, v0), winch: d.at(gate + (rng.chance(0.5) ? 1 : -1), v0 + (rng.chance(0.5) ? 1 : -1)) });
  },

  rotunda(d, rng, U, V) {
    const cu = rng.int(14, U - 15);
    const cv = rng.int(14, V - 15);
    const hall = d.room(cu - 6, cv - 6, 13, 13, 'rotunda', false, (u, v) => (Math.abs(u - cu) + Math.abs(v - cv) <= 9 ? TileType.Floor : null));
    const slots = [-1, 1].flatMap((end) => [-1, 1].flatMap((side) => [[end, side, 0], [end, side, 1]]));
    const empty = rng.int(2, 3);
    rng.shuffle(slots);
    for (const [end, side, turned] of slots.slice(empty)) {
      // a cell off the north or south face, or (turned) off the east or west one
      const along = side < 0 ? -5 : 2;
      const out = end < 0 ? -11 : 8;
      const cell = turned ? d.room(cu + out, cv + along, 4, 4, undefined, true) : d.room(cu + along, cv + out, 4, 4, undefined, true);
      d.link(hall, cell, turned ? [cu + end * 7, cv + side * 3] : [cu + side * 3, cv + end * 7]);
    }
    // the watch post in the middle: four posts to stand between
    for (const su of [-1, 1]) for (const sv of [-1, 1]) d.prop(TileType.Pillar, [cu + su, cv + sv]);
  },

  warren(d, rng, U, V, party) {
    const w = party >= 3 ? 21 : 17;
    const h = party >= 3 ? 17 : 14;
    const u0 = rng.int(4, U - 5 - w);
    const v0 = rng.int(4, V - 5 - h);
    const cu = u0 + Math.floor(w / 2);
    const cv = v0 + Math.floor(h / 2);
    // lobes, each starting inside one already there, so the cavern is always in one piece
    const lobes = [{ u: cu, v: cv, r: 3.2 }];
    for (let tries = 0; tries < 60 && lobes.length < 9; tries++) {
      const from = rng.pick(lobes);
      const r = 2 + rng.next() * 1.9;
      const a = rng.next() * Math.PI * 2;
      const u = from.u + Math.cos(a) * (from.r + 0.4);
      const v = from.v + Math.sin(a) * (from.r + 0.4);
      if (u - r < u0 || v - r < v0 || u + r > u0 + w - 1 || v + r > v0 + h - 1) continue;
      lobes.push({ u, v, r });
    }
    d.room(u0, v0, w, h, 'great_cavern', false, (u, v) => (lobes.some((l) => Math.hypot(u - l.u, v - l.v) <= l.r) ? TileType.Floor : null));
    // crystal where two lobes meet, stone teeth inside the big ones
    for (const l of lobes.slice(1)) {
      if (rng.chance(0.6)) d.prop(TileType.Crystal, [Math.round(l.u + (rng.next() - 0.5) * l.r), Math.round(l.v + (rng.next() - 0.5) * l.r)]);
      if (l.r > 3 && rng.chance(0.5)) d.prop(TileType.Pillar, [Math.round(l.u), Math.round(l.v)]);
    }
  },

  mine(d, rng, U, V) {
    const L = U - 10;
    const v0 = rng.int(Math.floor(V * 0.38), Math.floor(V * 0.58));
    const main = d.room(5, v0 - 1, L, 3, 'gallery', false);
    for (let u = 8, k = rng.int(0, 1); u < 5 + L - 2; u += 5, k++) d.prop(TileType.Pillar, [u, v0 + (k % 2 ? 1 : -1)]);
    // two drifts off it, one each way
    const spots = [rng.int(9, Math.floor(U / 2) - 3), rng.int(Math.floor(U / 2) + 3, U - 11)];
    if (rng.chance(0.5)) spots.reverse();
    ([-1, 1] as const).forEach((side, i) => {
      const u = spots[i];
      const room = side < 0 ? v0 - 5 : V - v0 - 6;
      const len = Math.min(room, rng.int(8, 12));
      if (len < 6) return;
      const drift = d.room(u - 1, side < 0 ? v0 - 2 - len : v0 + 3, 3, len, 'gallery', false);
      d.link(main, drift, [u, v0 + side * 2]);
      for (let k = 3; k < len - 1; k += 4) d.prop(TileType.Pillar, [u + (k % 8 === 3 ? 1 : -1), v0 + side * (2 + k)]);
    });
    for (let k = 0; k < 2; k++) d.prop(TileType.Crystal, [rng.int(7, U - 8), v0 + (rng.chance(0.5) ? 1 : -1)]);
  },

  avenue(d, rng, U, V) {
    const cu = Math.floor(U / 2);
    const cv = rng.int(11, V - 12);
    const street = d.room(cu - 17, cv - 5, 35, 11, 'avenue', false, (u, v) =>
      Math.abs(v - cv) <= 2 || (Math.abs(u - cu) <= 4 && Math.abs(v - cv) <= 5) ? TileType.Floor : null);
    // the same houses face each other across the street; one pair is missing, where the lanes come in
    const plots = [-1, 1].flatMap((end) => [9, 15].map((k) => end * k));
    const missing = rng.pick(plots);
    for (const k of plots) {
      if (k === missing) continue;
      for (const side of [-1, 1]) {
        const house = d.room(cu + k - 2, side < 0 ? cv - 8 : cv + 4, 5, 5, undefined, true);
        d.link(street, house, [cu + k, cv + side * 3]);
      }
    }
    for (const k of [6, 12]) for (const end of [-1, 1]) for (const side of [-2, 2]) d.prop(TileType.Statue, [cu + end * k, cv + side]);
    for (const su of [-2, 2]) for (const sv of [-3, 3]) d.prop(TileType.Statue, [cu + su, cv + sv]);
  },

  court(d, rng, U, V) {
    const cu = Math.floor(U / 2);
    const cv = rng.int(13, V - 14);
    const nave = d.room(cu - 6, cv - 4, 13, 9, 'court', false);
    for (const end of [-1, 1]) {
      const hall = d.room(end < 0 ? cu - 15 : cu + 9, cv - 3, 7, 7, 'court', false);
      const gap: [number, number][] = [];
      for (const k of [7, 8]) for (const v of [-1, 0, 1]) gap.push([cu + end * k, cv + v]);
      d.link(nave, hall, ...gap);
      for (const su of [-2, 2]) for (const sv of [-2, 2]) d.prop(TileType.Statue, [cu + end * 12 + su, cv + sv]);
    }
    const bare = rng.int(0, 1); // one pair of chapels, or two
    for (const end of bare ? [rng.chance(0.5) ? -1 : 1] : [-1, 1]) for (const side of [-1, 1]) {
      const chapel = d.room(end < 0 ? cu - 6 : cu + 2, side < 0 ? cv - 10 : cv + 6, 5, 5, undefined, true);
      d.link(nave, chapel, [cu + end * 4, cv + side * 5]);
    }
    for (const k of [-4, 0, 4]) for (const side of [-2, 2]) d.prop(TileType.Statue, [cu + k, cv + side]);
  },

  causeway: (d, rng, U, V, party) => gulf(d, rng, U, V, party, TileType.Lava),
  span: (d, rng, U, V, party) => gulf(d, rng, U, V, party, TileType.Chasm),
};

/** An island in the middle of something nobody can stand on, and two crooked roads through it, wall to wall. */
function gulf(d: Draft, rng: SeededRNG, U: number, V: number, party: number, over: TileType): void {
  const w = party >= 3 ? 25 : 21;
  const h = party >= 3 ? 19 : 15;
  const u0 = rng.int(5, U - 6 - w);
  const v0 = rng.int(5, V - 6 - h);
  const cu = u0 + Math.floor(w / 2);
  const cv = v0 + Math.floor(h / 2);
  const road = new Set<string>();
  const lay = (pts: [number, number][]) => {
    for (let k = 1; k < pts.length; k++) {
      let [u, v] = pts[k - 1];
      for (;;) {
        for (const [a, b] of [[u, v], [u + 1, v], [u, v + 1], [u + 1, v + 1]]) if (a < u0 + w && b < v0 + h) road.add(`${a},${b}`);
        if (u === pts[k][0] && v === pts[k][1]) break;
        u += Math.sign(pts[k][0] - u);
        if (u === pts[k][0]) v += Math.sign(pts[k][1] - v);
      }
    }
  };
  const jog = (span: number) => rng.int(2, span - 4);
  const [va, vb] = [v0 + jog(h), v0 + jog(h)];
  const [ua, ub] = [u0 + jog(w), u0 + jog(w)];
  const bend = Math.floor(w / 4);
  lay([[u0, va], [cu - bend, va], [cu - bend, cv], [cu, cv]]);
  lay([[cu, cv], [cu + bend, cv], [cu + bend, vb], [u0 + w - 1, vb]]);
  lay([[ua, v0], [ua, cv - 4], [cu, cv - 4], [cu, cv]]);
  lay([[cu, cv], [cu, cv + 4], [ub, cv + 4], [ub, v0 + h - 1]]);
  const isle = (u: number, v: number) => Math.abs(u - cu) + Math.abs(v - cv) <= 4 && Math.abs(u - cu) <= 3 && Math.abs(v - cv) <= 3;
  d.room(u0, v0, w, h, 'gulf', false, (u, v) => (isle(u, v) || road.has(`${u},${v}`) ? TileType.Floor : over));
  for (const su of [-2, 2]) for (const sv of [-2, 2]) d.prop(TileType.Statue, [cu + su, cv + sv]);
}

/**
 * Is what a hero must get to on foot really open to them: the stairs, and every lever, with no key, no secret door found,
 * nobody pushed past and (to the stairs) no trap crossed? `tryBlock` keeps places connected but counts a hidden door or
 * lava as a connection.
 */
export function routesOpen(floor: DungeonFloor): boolean {
  const { width: w, tiles } = floor;
  const at = (p: { x: number; y: number }) => p.y * w + p.x;
  const spread = (shut = -1, traps = true): Set<number> => {
    const seen = new Set([at(floor.entrance)]);
    for (const i of seen) {
      for (const n of [i + 1, i - 1, i + w, i - w]) {
        const t = tiles[n]?.type;
        if (t === undefined || n === shut || t === TileType.Chasm || t === TileType.Lava || !isPassable(t, false)) continue;
        if (!traps && (t === TileType.TrapHidden || t === TileType.TrapRevealed)) continue;
        seen.add(n);
      }
    }
    return seen;
  };
  const open = spread();
  for (const p of floor.puzzles ?? []) if (p.leverX !== undefined && p.leverY !== undefined && !open.has(p.leverY * w + p.leverX)) return false;
  if (floor.enemies.some((e) => e.isBoss)) return true; // the guardian's own doors shut and open the way
  const exit = at(floor.exit);
  return spread(-1, false).has(exit) && (floor.explorer?.state !== 'waiting' || spread(at(floor.explorer)).has(exit));
}

/** Lay out a floor, or null for the classic scatter. */
export function planFloor(rng: SeededRNG, id: PlanId, W: number, H: number, party: number): FloorPlan | null {
  if (id === 'classic') return null;
  const turned = rng.chance(0.5);
  const d = new Draft(id, W, H, turned);
  BUILD[id](d, rng, turned ? H : W, turned ? W : H, party);
  return d.plan;
}

/** Does an ordinary w x h room of this shape include (x, y)? Its middle always is, and nothing under 5 tiles is shaped. */
export function shapeContains(shape: ShapeId, x: number, y: number, w: number, h: number, turn: number): boolean {
  if (Math.min(w, h) < 5) return true;
  switch (shape) {
    case 'round':
      return ((x + 0.5 - w / 2) / (w / 2)) ** 2 + ((y + 0.5 - h / 2) / (h / 2)) ** 2 <= 1.04;
    case 'cut': {
      const a = turn & 1 ? x : w - 1 - x;
      const b = turn & 2 ? y : h - 1 - y;
      return a + b >= 2 && w - 1 - a + (h - 1 - b) >= 2;
    }
    case 'cross':
      return Math.min(w, h) < 6 || crossRoomContains(x, y, w, h);
    case 'tee': {
      if (Math.min(w, h) < 6) return true;
      const [a, b, aw, bh] = turn & 1 ? [y, x, h, w] : [x, y, w, h];
      const stem = turn & 2 ? b < bh - Math.ceil(bh * 0.55) : b >= Math.ceil(bh * 0.55);
      return !stem || (a >= 2 && a < aw - 2);
    }
    default:
      return true;
  }
}
