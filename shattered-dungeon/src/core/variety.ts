/**
 * Phase 4: dungeon variety and replayability.
 *
 * A layer on top of the standard floor generator (dungeon.ts). It never touches the generator's own random stream:
 * every decision here draws from `vrng`, a separate generator seeded from the floor seed, so a floor where no
 * feature fires is laid out exactly as before.
 *
 * Stages, in the order generateStandardFloor calls them:
 *   A  planGrandHall      a large central chamber offered to room placement
 *   B  assignFeatures     room archetypes (cavern, collapsed, armory, nest, ritual, sanctuary, crypt, cells, flooded)
 *      carveCavern        organic room shapes, carved instead of the rectangle
 *   C  addSecretShortcuts hidden passages that close a loop between two rooms
 *      addRewardAlcoves   dead-end spurs ending in a stash (some behind a hidden door)
 *   D  populateVariety    contents, sconces, dark rooms, encounters (ambush, patrol, rivals, explorer, cursed chest)
 *
 * Every change that can block movement goes through `tryBlock`, which undoes it if any tile that could be reached
 * before can no longer be reached.
 */
import { applyEliteAffix, createEnemyFromTemplate, createItemFromTemplate } from './content';
import { SeededRNG } from './rng';
import { ENCOUNTER_CHANCE, encounterPool, encounterRng } from './encounters';
import {
  DIRS_4,
  TileType,
  type Chest,
  type Enemy,
  type EnemyKind,
  type ExplorerData,
  type GroundItem,
  type Item,
  type RegionId,
  type RoomFeature,
  type RoomRect,
  type SconceData,
  type ShrineData,
  type TileCell,
} from './types';

export interface RegionProfile {
  /** Display name used in flavour text. */
  name: string;
  grandHall: number;
  cavern: number;
  collapsed: number;
  dark: number;
  flooded: number;
  cells: number;
  crypt: number;
  armory: number;
  nest: number;
  ritual: number;
  sanctuary: number;
  shortcuts: [number, number];
  alcoves: [number, number];
  ambush: number;
  rivals: number;
  explorer: number;
  cursedChest: number;
  /** The clue a hero sees when an ambush room first comes into view. */
  ambushClue: string;
  nestKinds: EnemyKind[];
  ambushKinds: EnemyKind[];
}

/**
 * Each region leans on different archetypes and encounters, so the five stretches of the descent play differently:
 * flooded cisterns and drainage, cell blocks with restless prisoners, open caverns and nests, crypts and rituals,
 * and lightless halls where fire is the main tool.
 */
export const REGION_PROFILE: Record<RegionId, RegionProfile> = {
  sewers: {
    name: 'Sunken Cisterns',
    grandHall: 0.45,
    cavern: 0.08,
    collapsed: 0.12,
    dark: 0.08,
    flooded: 0.45,
    cells: 0,
    crypt: 0,
    armory: 0.15,
    nest: 0.4,
    ritual: 0.05,
    sanctuary: 0.3,
    shortcuts: [1, 2],
    alcoves: [1, 2],
    ambush: 0.3,
    rivals: 0.15,
    explorer: 0.4,
    cursedChest: 0.1,
    ambushClue: 'Fresh gnaw-marks and a sour musk: something nests in that chamber.',
    nestKinds: ['rat', 'rat', 'albino_rat'],
    ambushKinds: ['rat', 'gnoll', 'crab'],
  },
  prison: {
    name: 'Iron Gaol',
    grandHall: 0.55,
    cavern: 0.04,
    collapsed: 0.18,
    dark: 0.15,
    flooded: 0.1,
    cells: 0.55,
    crypt: 0.1,
    armory: 0.4,
    nest: 0.1,
    ritual: 0.12,
    sanctuary: 0.3,
    shortcuts: [1, 2],
    alcoves: [1, 2],
    ambush: 0.45,
    rivals: 0.3,
    explorer: 0.4,
    cursedChest: 0.2,
    ambushClue: 'Chains rattle somewhere in the cells ahead, though nothing moves.',
    nestKinds: ['skeleton', 'thief'],
    ambushKinds: ['skeleton', 'skeleton', 'prison_guard'],
  },
  caves: {
    name: 'Crystal Warren',
    grandHall: 0.35,
    cavern: 0.7,
    collapsed: 0.25,
    dark: 0.2,
    flooded: 0.2,
    cells: 0,
    crypt: 0.05,
    armory: 0.1,
    nest: 0.55,
    ritual: 0.15,
    sanctuary: 0.35,
    shortcuts: [1, 3],
    alcoves: [1, 3],
    ambush: 0.45,
    rivals: 0.25,
    explorer: 0.45,
    cursedChest: 0.2,
    ambushClue: 'Webbing and cracked bones line the cavern mouth. It is too quiet.',
    nestKinds: ['bat', 'bat', 'spinner'],
    ambushKinds: ['bat', 'brute', 'spinner'],
  },
  metropolis: {
    name: 'Gilded Underhold',
    grandHall: 0.7,
    cavern: 0.05,
    collapsed: 0.2,
    dark: 0.3,
    flooded: 0.05,
    cells: 0.05,
    crypt: 0.5,
    armory: 0.35,
    nest: 0.15,
    ritual: 0.35,
    sanctuary: 0.35,
    shortcuts: [1, 3],
    alcoves: [1, 2],
    ambush: 0.4,
    rivals: 0.3,
    explorer: 0.35,
    cursedChest: 0.35,
    ambushClue: 'Burial niches gape open ahead, and the dust on the floor is disturbed.',
    nestKinds: ['dwarf_ghoul', 'dwarf_ghoul'],
    ambushKinds: ['dwarf_ghoul', 'dwarf_ghoul', 'monk_enemy'],
  },
  halls: {
    name: 'Ashen Sanctum',
    grandHall: 0.6,
    cavern: 0.15,
    collapsed: 0.3,
    dark: 0.45,
    flooded: 0,
    cells: 0,
    crypt: 0.3,
    armory: 0.2,
    nest: 0.2,
    ritual: 0.5,
    sanctuary: 0.4,
    shortcuts: [2, 3],
    alcoves: [1, 3],
    ambush: 0.5,
    rivals: 0.3,
    explorer: 0.3,
    cursedChest: 0.4,
    ambushClue: 'The ash on the floor ahead stirs without a draught. Something is waiting.',
    nestKinds: ['succubus', 'scorpio'],
    ambushKinds: ['succubus', 'scorpio', 'shade_duelist'],
  },
};

/** Foes that shun firelight: lighting a sconce scatters them, and they fight badly standing in it. */
export const LIGHT_SHY: ReadonlySet<EnemyKind> = new Set<EnemyKind>([
  'bat',
  'thief',
  'silt_lurker',
  'spinner',
  'shade_duelist',
  'succubus',
  'dwarf_ghoul',
]);

/** Foes drawn to fire: a freshly lit sconce pulls them in to look. */
export const LIGHT_DRAWN: ReadonlySet<EnemyKind> = new Set<EnemyKind>([
  'swarm',
  'spark_automaton',
  'cinder_herald',
  'evil_eye',
  'golem',
]);

/** Radius (Chebyshev) a lit sconce lights, in tiles. */
export const SCONCE_RADIUS = 4;

export function varietyRng(floorSeed: number): SeededRNG {
  return new SeededRNG((floorSeed ^ 0x7a4e5b1d) >>> 0);
}

// ---------------------------------------------------------------------------------------------------------------
// Small grid helpers
// ---------------------------------------------------------------------------------------------------------------

export interface Grid {
  tiles: TileCell[];
  width: number;
  height: number;
}

const idx = (g: Grid, x: number, y: number) => y * g.width + x;
const inside = (g: Grid, x: number, y: number) => x >= 1 && y >= 1 && x < g.width - 1 && y < g.height - 1;

/** Tiles a hero can stand on or walk through for connectivity (doors and secrets count: they open). */
function connects(t: TileType): boolean {
  return (
    t !== TileType.Void &&
    t !== TileType.Wall &&
    t !== TileType.Bookshelf &&
    t !== TileType.IronBars &&
    t !== TileType.Crystal &&
    t !== TileType.PylonInactive &&
    t !== TileType.PylonActive &&
    t !== TileType.Statue &&
    // cover (TODO #4, #19): left out of this list, a statue could be set beside a brazier and shut a passage between them
    t !== TileType.Crate &&
    t !== TileType.Pillar &&
    t !== TileType.Brazier &&
    t !== TileType.Mirror &&
    t !== TileType.Chasm &&
    t !== TileType.PushBlock &&
    t !== TileType.Barricade &&
    t !== TileType.VaultGate &&
    t !== TileType.SealedDoor
  );
}

/** Flood fill over `connects` tiles. Returns a mask (1 = reached). */
export function floodMask(g: Grid, sx: number, sy: number): Uint8Array {
  const seen = new Uint8Array(g.width * g.height);
  const start = idx(g, sx, sy);
  if (!connects(g.tiles[start].type)) return seen;
  seen[start] = 1;
  const q = [start];
  for (let h = 0; h < q.length; h++) {
    const cur = q[h];
    const cx = cur % g.width;
    const cy = (cur / g.width) | 0;
    for (const d of DIRS_4) {
      const nx = cx + d.dx;
      const ny = cy + d.dy;
      if (nx < 0 || ny < 0 || nx >= g.width || ny >= g.height) continue;
      const ni = ny * g.width + nx;
      if (seen[ni] || !connects(g.tiles[ni].type)) continue;
      seen[ni] = 1;
      q.push(ni);
    }
  }
  return seen;
}

/**
 * Set `cells` to `type` unless that cuts something off: every tile reachable from (sx, sy) before must still be
 * reachable after (apart from the changed cells themselves). Returns whether the change was kept.
 */
export function tryBlock(g: Grid, sx: number, sy: number, cells: { x: number; y: number }[], type: TileType): boolean {
  const before = floodMask(g, sx, sy);
  const saved = cells.map((c) => g.tiles[idx(g, c.x, c.y)].type);
  for (const c of cells) g.tiles[idx(g, c.x, c.y)].type = type;
  const after = floodMask(g, sx, sy);
  const changed = new Set(cells.map((c) => idx(g, c.x, c.y)));
  let ok = true;
  for (let i = 0; i < before.length; i++) {
    if (before[i] && !after[i] && !changed.has(i)) {
      ok = false;
      break;
    }
  }
  if (!ok) cells.forEach((c, i) => (g.tiles[idx(g, c.x, c.y)].type = saved[i]));
  return ok;
}

/** Floor tiles of a room (type Floor, the room's id). */
export function roomFloor(g: Grid, r: RoomRect): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (let y = r.y; y < r.y + r.h; y++) {
    for (let x = r.x; x < r.x + r.w; x++) {
      const c = g.tiles[idx(g, x, y)];
      if (c.roomId === r.id && c.type === TileType.Floor) out.push({ x, y });
    }
  }
  return out;
}

/** Walkable tiles just outside a room that touch its floor: the doorways and corridor mouths. */
export function roomOpenings(g: Grid, r: RoomRect): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  const seen = new Set<number>();
  for (let y = r.y - 1; y <= r.y + r.h; y++) {
    for (let x = r.x - 1; x <= r.x + r.w; x++) {
      if (x < 0 || y < 0 || x >= g.width || y >= g.height) continue;
      const c = g.tiles[idx(g, x, y)];
      if (c.roomId === r.id || !connects(c.type)) continue;
      const touches = DIRS_4.some((d) => {
        const nx = x + d.dx;
        const ny = y + d.dy;
        if (nx < 0 || ny < 0 || nx >= g.width || ny >= g.height) return false;
        return g.tiles[idx(g, nx, ny)].roomId === r.id;
      });
      if (touches && !seen.has(idx(g, x, y))) {
        seen.add(idx(g, x, y));
        out.push({ x, y });
      }
    }
  }
  return out;
}

function centerOf(r: RoomRect) {
  return { x: Math.floor(r.x + r.w / 2), y: Math.floor(r.y + r.h / 2) };
}

const cheb = (ax: number, ay: number, bx: number, by: number) => Math.max(Math.abs(ax - bx), Math.abs(ay - by));

// ---------------------------------------------------------------------------------------------------------------
// Stage A: grand hall
// ---------------------------------------------------------------------------------------------------------------

/** A large central chamber (most regions, often): placed right after the entrance room if it fits. */
export function planGrandHall(
  vrng: SeededRNG,
  region: RegionId,
  width: number,
  height: number,
  partySize: number
): { w: number; h: number; x: number; y: number } | null {
  if (!vrng.chance(Math.min(0.9, REGION_PROFILE[region].grandHall + (partySize >= 3 ? 0.15 : 0)))) return null;
  const w = vrng.int(10, partySize >= 3 ? 13 : 12);
  const h = vrng.int(8, partySize >= 3 ? 11 : 10);
  const x = Math.floor(width / 2 - w / 2) + vrng.int(-3, 3);
  const y = Math.floor(height / 2 - h / 2) + vrng.int(-3, 3);
  return { w, h, x: Math.max(2, Math.min(width - w - 3, x)), y: Math.max(2, Math.min(height - h - 3, y)) };
}

// ---------------------------------------------------------------------------------------------------------------
// Stage B: archetypes and organic shapes
// ---------------------------------------------------------------------------------------------------------------

/**
 * Give some plain rooms an archetype. Only 'standard' rooms (and the grand hall) are eligible; vaults, shops and
 * puzzle rooms keep their own purpose. Contextual rules: cells and crypts are regional, nests and ambushes stay
 * away from the entrance, a sanctuary is never right beside the entrance.
 */
export function assignFeatures(vrng: SeededRNG, region: RegionId, rooms: RoomRect[], depth: number, partySize: number): void {
  const p = REGION_PROFILE[region];
  const entrance = rooms[0];
  const ec = centerOf(entrance);
  const plain = rooms.filter((r) => r.kind === 'standard' && !r.feature);
  vrng.shuffle(plain);
  const far = (r: RoomRect, d: number) => {
    const c = centerOf(r);
    return cheb(c.x, c.y, ec.x, ec.y) >= d;
  };
  const take = (pred: (r: RoomRect) => boolean): RoomRect | undefined => {
    const i = plain.findIndex(pred);
    return i >= 0 ? plain.splice(i, 1)[0] : undefined;
  };
  const big = (r: RoomRect) => r.w >= 5 && r.h >= 5;
  const tryFeature = (chance: number, feature: RoomFeature, pred: (r: RoomRect) => boolean) => {
    if (!vrng.chance(chance)) return;
    const r = take(pred);
    if (r) r.feature = feature;
  };
  tryFeature(p.cells, 'cells', (r) => big(r) && r.w >= 6);
  tryFeature(p.crypt, 'crypt', (r) => big(r) && far(r, 8));
  tryFeature(p.armory, 'armory', (r) => big(r));
  tryFeature(p.nest, 'nest', (r) => big(r) && far(r, 10));
  tryFeature(depth >= 2 ? p.ritual : 0, 'ritual', (r) => big(r) && r.w >= 6);
  tryFeature(Math.min(0.85, p.sanctuary + (partySize >= 2 ? 0.2 : 0)), 'sanctuary', (r) => big(r) && far(r, 8));
  tryFeature(p.flooded, 'flooded', (r) => big(r));
  // organic shapes take whatever is left
  for (const r of plain) {
    if (r.feature) continue;
    if (big(r) && vrng.chance(p.cavern)) r.feature = 'cavern';
    else if (big(r) && vrng.chance(p.collapsed)) r.feature = 'collapsed';
  }
  // dark rooms: never the entrance, never a sanctuary; crypts and rituals are always dark
  for (const r of rooms) {
    if (r.id === entrance.id || r.kind === 'shop' || r.kind === 'exit' || r.feature === 'sanctuary') continue;
    if (r.feature === 'crypt' || r.feature === 'ritual') r.dark = true;
    else if ((r.kind === 'standard' || r.kind === 'secret') && far(r, 7) && vrng.chance(p.dark)) r.dark = true;
  }
}

/**
 * Carve an organic cavern into the room rectangle (cellular automaton), keep the part joined to the centre, and
 * grow undersized caves from their connected edge so small rooms do not silently become rectangles.
 */
export function carveCavern(g: Grid, vrng: SeededRNG, r: RoomRect): void {
  const w = r.w;
  const h = r.h;
  let open = new Uint8Array(w * h);
  for (let i = 0; i < open.length; i++) open[i] = vrng.chance(0.62) ? 1 : 0;
  const c = { x: Math.floor(w / 2), y: Math.floor(h / 2) };
  for (let step = 0; step < 4; step++) {
    const next = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let n = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            const nx = x + dx;
            const ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
            n += open[ny * w + nx];
          }
        }
        next[y * w + x] = n >= 5 || (open[y * w + x] && n >= 4) ? 1 : 0;
      }
    }
    open = next;
  }
  // a solid heart so corridors (which aim at the centre) and the room's contents have room
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const x = c.x + dx;
    const y = c.y + dy;
    if (x >= 0 && y >= 0 && x < w && y < h) open[y * w + x] = 1;
  }
  // keep only the part joined to the centre
  const keep = new Uint8Array(w * h);
  const q = [c.y * w + c.x];
  keep[q[0]] = 1;
  for (let i = 0; i < q.length; i++) {
    const cx = q[i] % w;
    const cy = (q[i] / w) | 0;
    for (const d of DIRS_4) {
      const nx = cx + d.dx;
      const ny = cy + d.dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const ni = ny * w + nx;
      if (keep[ni] || !open[ni]) continue;
      keep[ni] = 1;
      q.push(ni);
    }
  }
  if (q.length < w * h * 0.45) {
    const target = Math.ceil(w * h * (0.52 + vrng.next() * 0.12));
    while (q.length < target) {
      const edge: number[] = [];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (keep[i]) continue;
        if (DIRS_4.some((d) => {
          const nx = x + d.dx, ny = y + d.dy;
          return nx >= 0 && ny >= 0 && nx < w && ny < h && keep[ny * w + nx] === 1;
        })) edge.push(i);
      }
      if (!edge.length) break;
      const i = vrng.pick(edge);
      keep[i] = 1;
      q.push(i);
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!keep[y * w + x]) continue;
      const cell = g.tiles[idx(g, r.x + x, r.y + y)];
      cell.type = TileType.Floor;
      cell.roomId = r.id;
    }
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Stage C: hidden passages and reward alcoves
// ---------------------------------------------------------------------------------------------------------------

const LEAF_KINDS = new Set<RoomRect['kind']>([
  'treasure',
  'secret',
  'barricade_vault',
  'chasm_vault',
  'cursed_vault',
  'timed_arena',
  'elite_sanctum',
  'puzzle_vault',
  'shop',
]);

/** BFS walking distance over tiles that are open without searching (secret doors stay shut). */
function walkDist(g: Grid, sx: number, sy: number): Int32Array {
  const dist = new Int32Array(g.width * g.height).fill(-1);
  const s = idx(g, sx, sy);
  dist[s] = 0;
  const q = [s];
  for (let h = 0; h < q.length; h++) {
    const cur = q[h];
    const cx = cur % g.width;
    const cy = (cur / g.width) | 0;
    for (const d of DIRS_4) {
      const nx = cx + d.dx;
      const ny = cy + d.dy;
      if (nx < 0 || ny < 0 || nx >= g.width || ny >= g.height) continue;
      const ni = ny * g.width + nx;
      const t = g.tiles[ni].type;
      if (dist[ni] !== -1 || !connects(t) || t === TileType.DoorSecret || t === TileType.DoorLocked) continue;
      dist[ni] = dist[cur] + 1;
      q.push(ni);
    }
  }
  return dist;
}

/**
 * Hidden passages: a short tunnel through 1–3 wall tiles between two rooms that are far apart on foot, opened by a
 * secret door at one end. Finding one turns a long walk into a loop, a flank, or an escape route.
 */
export function addSecretShortcuts(g: Grid, vrng: SeededRNG, rooms: RoomRect[], region: RegionId): number {
  const [lo, hi] = REGION_PROFILE[region].shortcuts;
  const want = vrng.int(lo, hi);
  type Cand = { cells: { x: number; y: number }[]; a: number; b: number; gain: number };
  const cands: Cand[] = [];
  for (const r of rooms) {
    if (LEAF_KINDS.has(r.kind)) continue;
    // one walk from the room's first floor tile serves every candidate leaving this room
    const tilesA = roomFloor(g, r);
    if (tilesA.length === 0) continue;
    const dist = walkDist(g, tilesA[0].x, tilesA[0].y);
    for (const t of tilesA) {
      for (const d of DIRS_4) {
        const cells: { x: number; y: number }[] = [];
        let x = t.x + d.dx;
        let y = t.y + d.dy;
        let hit: TileCell | null = null;
        while (cells.length <= 3 && inside(g, x, y)) {
          const c = g.tiles[idx(g, x, y)];
          if (c.type === TileType.Wall && c.roomId === -1) {
            cells.push({ x, y });
            x += d.dx;
            y += d.dy;
            continue;
          }
          hit = c;
          break;
        }
        if (!hit || cells.length < 1 || cells.length > 3) continue;
        if (hit.type !== TileType.Floor || hit.roomId < 0 || hit.roomId === r.id) continue;
        const other = rooms[hit.roomId];
        if (!other || LEAF_KINDS.has(other.kind)) continue;
        // the tunnel's sides must be solid, so it reads as a passage and never opens into a third space
        const px = d.dy !== 0 ? 1 : 0;
        const py = d.dx !== 0 ? 1 : 0;
        const sidesSolid = cells.every(
          (c) =>
            g.tiles[idx(g, c.x + px, c.y + py)].type === TileType.Wall && g.tiles[idx(g, c.x - px, c.y - py)].type === TileType.Wall
        );
        if (!sidesSolid) continue;
        const from = dist[idx(g, t.x, t.y)];
        const to = dist[idx(g, x, y)];
        const walked = to < 0 ? -1 : Math.max(0, to - Math.max(0, from));
        const gain = walked < 0 ? 99 : walked - (cells.length + 1);
        if (gain >= 12) cands.push({ cells, a: r.id, b: hit.roomId, gain });
      }
    }
  }
  cands.sort((p, q) => q.gain - p.gain || p.cells[0].y - q.cells[0].y || p.cells[0].x - q.cells[0].x);
  let made = 0;
  const usedPairs = new Set<string>();
  for (const c of cands) {
    if (made >= want) break;
    const key = c.a < c.b ? `${c.a}:${c.b}` : `${c.b}:${c.a}`;
    if (usedPairs.has(key)) continue;
    // still all wall (an earlier shortcut may have used a neighbour)
    if (!c.cells.every((p) => g.tiles[idx(g, p.x, p.y)].type === TileType.Wall)) continue;
    usedPairs.add(key);
    const hiddenEnd = vrng.chance(0.5) ? 0 : c.cells.length - 1;
    c.cells.forEach((p, i) => {
      const cell = g.tiles[idx(g, p.x, p.y)];
      cell.type = i === hiddenEnd ? TileType.DoorSecret : TileType.Floor;
      cell.roomId = -1;
    });
    made++;
  }
  return made;
}

export interface Alcove {
  mouth: { x: number; y: number };
  nook: { x: number; y: number };
  hidden: boolean;
  roomId: number;
}

/**
 * Optional dead ends: a spur dug 3–6 tiles out of a room into solid rock, ending in a nook with a stash. About half
 * hide behind a secret door; the rest are open corridors that lead nowhere obvious, a choice to spend turns on.
 */
export function addRewardAlcoves(g: Grid, vrng: SeededRNG, rooms: RoomRect[], region: RegionId): Alcove[] {
  const [lo, hi] = REGION_PROFILE[region].alcoves;
  const want = vrng.int(lo, hi);
  const out: Alcove[] = [];
  const order = rooms.filter((r) => !LEAF_KINDS.has(r.kind) && r.kind !== 'entrance');
  vrng.shuffle(order);
  const solid = (x: number, y: number) => {
    if (!inside(g, x, y)) return false;
    const c = g.tiles[idx(g, x, y)];
    return c.type === TileType.Wall && c.roomId === -1;
  };
  for (const r of order) {
    if (out.length >= want) break;
    const edge = roomFloor(g, r);
    vrng.shuffle(edge);
    let made = false;
    for (const t of edge) {
      if (made) break;
      for (const d of vrng.shuffle([...DIRS_4])) {
        const len = vrng.int(3, 6);
        const path: { x: number; y: number }[] = [];
        let ok = true;
        for (let i = 1; i <= len + 1; i++) {
          const x = t.x + d.dx * i;
          const y = t.y + d.dy * i;
          // the spur, its sides and one tile beyond its end must all be untouched rock
          const px = d.dy !== 0 ? 1 : 0;
          const py = d.dx !== 0 ? 1 : 0;
          if (!solid(x, y) || !solid(x + px, y + py) || !solid(x - px, y - py)) {
            ok = false;
            break;
          }
          if (i <= len) path.push({ x, y });
        }
        if (!ok || !solid(t.x + d.dx * (len + 2), t.y + d.dy * (len + 2))) continue;
        const hidden = vrng.chance(0.5);
        path.forEach((p, i) => {
          const cell = g.tiles[idx(g, p.x, p.y)];
          cell.type = i === 0 && hidden ? TileType.DoorSecret : TileType.Floor;
          cell.roomId = -1;
        });
        out.push({ mouth: path[0], nook: path[path.length - 1], hidden, roomId: r.id });
        made = true;
        break;
      }
    }
  }
  return out;
}

/** Name prefix for a tradeoff variant (kept when saved names are refreshed from templates). */
export const TRADEOFF_PREFIX: Record<NonNullable<Item['tradeoff']>, string> = {
  brutal: 'Brutal',
  balanced: 'Balanced',
  quick: 'Quick',
  heavy: 'Reinforced',
  light: 'Light',
};

// ---------------------------------------------------------------------------------------------------------------
// Tradeoff gear
// ---------------------------------------------------------------------------------------------------------------

/**
 * Gear with a trade instead of a flat upgrade: heavier hitting but slower, lighter but weaker, and so on. Returns the
 * item, renamed so the trade shows in its name, with the trade spelled out in the description.
 */
export function applyTradeoff(item: Item, vrng: SeededRNG): Item {
  if (item.category === 'weapon') {
    const kind = vrng.pick(['brutal', 'balanced', 'quick'] as const);
    item.tradeoff = kind;
    if (kind === 'brutal') {
      item.maxDmg = (item.maxDmg ?? 4) + 3;
      item.minDmg = (item.minDmg ?? 1) + 1;
      item.delayMod = Math.round(((item.delayMod ?? 1) + 0.2) * 100) / 100;
      item.name = `Brutal ${item.name}`;
      item.description = `${item.description} Brutal: hits much harder, but every swing is slower.`;
    } else if (kind === 'balanced') {
      item.accuracyMod = Math.round(((item.accuracyMod ?? 1) + 0.25) * 100) / 100;
      item.maxDmg = Math.max((item.minDmg ?? 1) + 1, (item.maxDmg ?? 4) - 2);
      item.name = `Balanced ${item.name}`;
      item.description = `${item.description} Balanced: rarely misses, but its best blows are lighter.`;
    } else {
      item.delayMod = Math.max(0.6, Math.round(((item.delayMod ?? 1) - 0.2) * 100) / 100);
      item.maxDmg = Math.max((item.minDmg ?? 1) + 1, (item.maxDmg ?? 4) - 3);
      item.name = `Quick ${item.name}`;
      item.description = `${item.description} Quick: strikes fast, but each blow is weaker.`;
    }
  } else if (item.category === 'armor') {
    const kind = vrng.pick(['heavy', 'light'] as const);
    item.tradeoff = kind;
    if (kind === 'heavy') {
      item.maxDr = (item.maxDr ?? 2) + 3;
      item.strReq = (item.strReq ?? 10) + 2;
      item.name = `Reinforced ${item.name}`;
      item.description = `${item.description} Reinforced: soaks far more damage, but needs 2 more Strength.`;
    } else {
      item.maxDr = Math.max(1, (item.maxDr ?? 2) - 2);
      item.strReq = Math.max(8, (item.strReq ?? 10) - 2);
      item.name = `Light ${item.name}`;
      item.description = `${item.description} Light: needs 2 less Strength, but stops less.`;
    }
  }
  return item;
}

// ---------------------------------------------------------------------------------------------------------------
// Stage D: contents and encounters
// ---------------------------------------------------------------------------------------------------------------

export interface VarietyCtx extends Grid {
  vrng: SeededRNG;
  region: RegionId;
  depth: number;
  partySize: number;
  difficulty: 'normal' | 'hard';
  rooms: RoomRect[];
  entrance: { x: number; y: number };
  exit: { x: number; y: number };
  enemies: Enemy[];
  groundItems: GroundItem[];
  chests: Chest[];
  shrines: ShrineData[];
  torches: { x: number; y: number }[];
  quietRoomIds: Set<number>;
  usedCoords: Set<string>;
  alcoves: Alcove[];
  allocId: () => string;
  /** The floor's spawn table. */
  table: { item: EnemyKind; weight: number }[];
  /** Round 2: unlocked extra set pieces (phase 4 Hearth); empty for daily/shared runs. */
  extraEncounters?: readonly string[];
  /** Kinds sitting this run out (cast.ts): set pieces built round one of them stay away too. */
  away?: ReadonlySet<EnemyKind>;
}

export interface VarietyResult {
  sconces: SconceData[];
  explorer?: ExplorerData;
  ambushes: { roomId: number; sprung: boolean; clued: boolean }[];
  rituals: { roomId: number; done: boolean; x: number; y: number; reward: Item }[];
  encounters: { id: string; roomId: number; clued: boolean }[];
}

const GEAR_POOLS: Record<RegionId, string[]> = {
  sewers: ['dagger', 'hand_axe', 'spear', 'leather_armor', 'hide_wraps'],
  prison: ['hand_axe', 'spear', 'sword', 'mace', 'studded_jack', 'mail_armor'],
  caves: ['sword', 'mace', 'longsword', 'sai', 'mail_armor', 'scale_armor'],
  metropolis: ['longsword', 'runic_blade', 'war_hammer', 'scale_armor', 'lamellar_coat'],
  halls: ['greatsword', 'war_hammer', 'runic_blade', 'plate_armor', 'thornplate'],
};

const RARE_POOL = [
  'ring_might',
  'ring_haste',
  'ring_evasion',
  'ring_accuracy',
  'ring_regeneration',
  'wand_magic_missile',
  'wand_fireblast',
  'wand_frost',
  'wand_lightning',
  'artifact_lantern',
  'artifact_hourglass',
  'artifact_chalice',
  'scroll_upgrade',
];

export function populateVariety(ctx: VarietyCtx): VarietyResult {
  const { vrng, rooms, region } = ctx;
  const p = REGION_PROFILE[region];
  const res: VarietyResult = { sconces: [], ambushes: [], rituals: [], encounters: [] };
  const key = (x: number, y: number) => `${x},${y}`;
  const free = (x: number, y: number) => {
    const c = ctx.tiles[idx(ctx, x, y)];
    return (
      c.type === TileType.Floor &&
      !ctx.usedCoords.has(key(x, y)) &&
      !ctx.groundItems.some((gi) => gi.x === x && gi.y === y) &&
      !ctx.chests.some((ch) => ch.x === x && ch.y === y) &&
      !ctx.shrines.some((s) => s.x === x && s.y === y) &&
      !(x === ctx.entrance.x && y === ctx.entrance.y) &&
      !(x === ctx.exit.x && y === ctx.exit.y)
    );
  };
  const interior = (r: RoomRect) => {
    const ops = roomOpenings(ctx, r);
    return roomFloor(ctx, r).filter((t) => free(t.x, t.y) && ops.every((o) => cheb(o.x, o.y, t.x, t.y) >= 2));
  };
  const spawn = (kind: EnemyKind, x: number, y: number, state: Enemy['aiState']): Enemy => {
    const e = createEnemyFromTemplate(kind, ctx.allocId(), x, y, ctx.difficulty);
    e.aiState = state;
    ctx.usedCoords.add(key(x, y));
    ctx.enemies.push(e);
    return e;
  };
  const tableKind = (): EnemyKind => {
    for (let i = 0; i < 6; i++) {
      const k = vrng.weightedPick(ctx.table);
      if (k !== 'burning_fist') return k;
    }
    return ctx.table[0].item;
  };
  const gear = (level = 0): Item => applyTradeoff(createItemFromTemplate(vrng.pick(GEAR_POOLS[region]), ctx.allocId(), { level, identified: true }), vrng);
  const rare = (level = 1): Item => {
    const tpl = vrng.pick(RARE_POOL);
    return createItemFromTemplate(tpl, ctx.allocId(), { level: tpl.startsWith('ring_') || tpl.startsWith('wand_') ? level : 0 });
  };
  const partyExtra = ctx.partySize >= 3 ? 2 : ctx.partySize === 2 ? 1 : 0;

  // -- room archetype contents ---------------------------------------------------------------------------------
  for (const r of rooms) {
    const c = centerOf(r);
    switch (r.feature) {
      case 'grand_hall': {
        // a colonnade: pillars on a 3-tile grid two in from the walls, kept only where they block nothing
        for (let y = r.y + 2; y <= r.y + r.h - 3; y += 3) {
          for (let x = r.x + 2; x <= r.x + r.w - 3; x += 3) {
            if (cheb(x, y, c.x, c.y) <= 1 || !free(x, y)) continue;
            tryBlock(ctx, ctx.entrance.x, ctx.entrance.y, [{ x, y }], TileType.Statue);
          }
        }
        break;
      }
      case 'collapsed': {
        // fallen masonry: rubble clusters and a crack into the dark below
        const tiles = interior(r);
        vrng.shuffle(tiles);
        let clusters = 0;
        for (const t of tiles) {
          if (clusters >= 3) break;
          const cells = [t, { x: t.x + 1, y: t.y }, { x: t.x, y: t.y + 1 }].filter((q) => free(q.x, q.y) && ctx.tiles[idx(ctx, q.x, q.y)].roomId === r.id);
          if (cells.length < 2) continue;
          if (tryBlock(ctx, ctx.entrance.x, ctx.entrance.y, cells, TileType.Wall)) clusters++;
        }
        const crack = tiles.find((t) => free(t.x, t.y) && ctx.tiles[idx(ctx, t.x, t.y)].type === TileType.Floor);
        if (crack) {
          const line = [crack, { x: crack.x + 1, y: crack.y }].filter((q) => free(q.x, q.y));
          tryBlock(ctx, ctx.entrance.x, ctx.entrance.y, line, TileType.Chasm);
        }
        break;
      }
      case 'flooded': {
        // most of the floor under shallow water: fire won't spread, burning is doused, lightning finds you
        for (const t of roomFloor(ctx, r)) {
          if (free(t.x, t.y) && vrng.chance(0.7)) ctx.tiles[idx(ctx, t.x, t.y)].type = TileType.Water;
        }
        break;
      }
      case 'cells': {
        // a row of barred niches along the top wall, open to the room below; restless prisoners lie inside
        let cellsMade = 0;
        for (let x = r.x + 1; x < r.x + r.w - 1 && cellsMade < 3; x += 2) {
          const niche = { x, y: r.y };
          const bars = [{ x: x - 1, y: r.y }, { x: x + 1, y: r.y }];
          const inRoom = (q: { x: number; y: number }) => ctx.tiles[idx(ctx, q.x, q.y)].roomId === r.id;
          if (!inRoom(niche) || !free(niche.x, niche.y) || !bars.every((q) => inRoom(q) && free(q.x, q.y))) continue;
          if (!inRoom({ x, y: r.y + 1 })) continue;
          const fresh = bars.filter((q) => ctx.tiles[idx(ctx, q.x, q.y)].type !== TileType.IronBars);
          if (fresh.length && !tryBlock(ctx, ctx.entrance.x, ctx.entrance.y, fresh, TileType.IronBars)) continue;
          cellsMade++;
          ctx.usedCoords.add(key(niche.x, niche.y));
          if (region === 'prison' && !ctx.quietRoomIds.has(r.id) && vrng.chance(0.6) && cheb(x, r.y, ctx.entrance.x, ctx.entrance.y) >= 8) {
            const e = spawn('skeleton', niche.x, niche.y, 'sleeping');
            e.name = 'Restless Prisoner';
          } else if (vrng.chance(0.5)) {
            ctx.groundItems.push({ x: niche.x, y: niche.y, item: createItemFromTemplate('gold', ctx.allocId(), { quantity: vrng.int(15, 40) }) });
          }
        }
        break;
      }
      case 'armory': {
        // racks of tradeoff gear: a choice, not a straight upgrade; a guard dozes among them past the first region
        const spots = interior(r);
        vrng.shuffle(spots);
        const n = 2 + (vrng.chance(0.4) ? 1 : 0);
        for (let i = 0; i < Math.min(n, spots.length); i++) {
          ctx.groundItems.push({ x: spots[i].x, y: spots[i].y, item: gear(vrng.chance(0.3) ? 1 : 0) });
        }
        if (ctx.depth >= 3 && spots.length > n && !ctx.quietRoomIds.has(r.id)) {
          const g = spawn(tableKind(), spots[n].x, spots[n].y, 'sleeping');
          g.guardX = g.x;
          g.guardY = g.y;
        }
        break;
      }
      case 'nest': {
        // a brood asleep around a hoard: sneak in, or wake the lot
        if (ctx.quietRoomIds.has(r.id)) break;
        const spots = interior(r).filter((t) => cheb(t.x, t.y, c.x, c.y) <= 2);
        vrng.shuffle(spots);
        const hoard = spots.shift();
        if (!hoard) break;
        ctx.groundItems.push({ x: hoard.x, y: hoard.y, item: createItemFromTemplate('gold', ctx.allocId(), { quantity: vrng.int(30, 70) }) });
        ctx.groundItems.push({ x: hoard.x, y: hoard.y, item: vrng.chance(0.5) ? rare(1) : gear(1) });
        const brood = Math.min(spots.length, 2 + Math.min(2, Math.floor(ctx.depth / 8)) + (partyExtra > 0 ? 1 : 0));
        for (let i = 0; i < brood; i++) spawn(vrng.pick(p.nestKinds), spots[i].x, spots[i].y, 'sleeping');
        break;
      }
      case 'ritual': {
        // a dark altar ringed by cold sconces: light them all and the offering rises
        const spot = free(c.x, c.y) ? c : interior(r)[0];
        if (!spot) break;
        ctx.tiles[idx(ctx, spot.x, spot.y)].type = TileType.Pedestal;
        ctx.usedCoords.add(key(spot.x, spot.y));
        res.rituals.push({ roomId: r.id, done: false, x: spot.x, y: spot.y, reward: rare(2) });
        break;
      }
      case 'sanctuary': {
        // a quiet spring: one draught heals everyone gathered round it; nothing spawns here
        const spot = free(c.x, c.y) ? c : interior(r)[0];
        if (!spot) break;
        ctx.shrines.push({ id: ctx.allocId(), x: spot.x, y: spot.y, kind: 'spring', used: false });
        ctx.usedCoords.add(key(spot.x, spot.y));
        ctx.quietRoomIds.add(r.id);
        break;
      }
      case 'crypt': {
        // a sealed tomb: a guardian sleeps beside a (sometimes cursed) sarcophagus chest
        const spots = interior(r);
        if (spots.length < 2) break;
        const chestAt = spots.find((t) => cheb(t.x, t.y, c.x, c.y) <= 1) ?? spots[0];
        const guardAt = spots.find((t) => cheb(t.x, t.y, chestAt.x, chestAt.y) === 1 && free(t.x, t.y));
        const chest: Chest = {
          id: ctx.allocId(),
          x: chestAt.x,
          y: chestAt.y,
          opened: false,
          locked: false,
          items: [rare(1), createItemFromTemplate('gold', ctx.allocId(), { quantity: vrng.int(40, 90) })],
        };
        ctx.usedCoords.add(key(chestAt.x, chestAt.y));
        if (guardAt && !ctx.quietRoomIds.has(r.id)) {
          const g = spawn(tableKind(), guardAt.x, guardAt.y, 'sleeping');
          if (ctx.depth >= 4) applyEliteAffix(g, vrng.pick(['shielded', 'vampiric', 'swift'] as const));
          g.name = `Tomb Guardian (${g.name})`;
          g.guardX = g.x;
          g.guardY = g.y;
          chest.guardId = g.id;
        }
        ctx.chests.push(chest);
        break;
      }
      default:
        break;
    }
  }

  // -- dark rooms: no torches, an extra cache for the brave ----------------------------------------------------
  for (const r of rooms) {
    if (!r.dark) continue;
    for (let i = ctx.torches.length - 1; i >= 0; i--) {
      const t = ctx.torches[i];
      if (t.x >= r.x && t.x < r.x + r.w && t.y >= r.y && t.y < r.y + r.h) ctx.torches.splice(i, 1);
    }
    if (r.feature === 'crypt' || r.feature === 'ritual') continue;
    const spot = interior(r)[0];
    if (spot) ctx.groundItems.push({ x: spot.x, y: spot.y, item: vrng.chance(0.5) ? rare(1) : createItemFromTemplate('gold', ctx.allocId(), { quantity: vrng.int(30, 70) }) });
  }

  // -- sconces: cold wall sconces a hero can relight ---------------------------------------------------------
  const sconceTaken = new Set<number>();
  const addSconces = (r: RoomRect, n: number) => {
    const spots: { x: number; y: number; fx: number; fy: number }[] = [];
    for (const t of roomFloor(ctx, r)) {
      for (const d of DIRS_4) {
        const wx = t.x + d.dx;
        const wy = t.y + d.dy;
        if (!inside(ctx, wx, wy)) continue;
        const wc = ctx.tiles[idx(ctx, wx, wy)];
        if (wc.type !== TileType.Wall || sconceTaken.has(idx(ctx, wx, wy))) continue;
        spots.push({ x: wx, y: wy, fx: t.x, fy: t.y });
      }
    }
    vrng.shuffle(spots);
    let made = 0;
    for (const s of spots) {
      if (made >= n) break;
      // spread them out
      if (res.sconces.some((o) => o.roomId === r.id && cheb(o.x, o.y, s.x, s.y) < 3)) continue;
      sconceTaken.add(idx(ctx, s.x, s.y));
      res.sconces.push({ id: ctx.allocId(), x: s.x, y: s.y, fx: s.fx, fy: s.fy, lit: false, roomId: r.id });
      made++;
    }
  };
  for (const r of rooms) {
    if (r.kind === 'boss' || r.kind === 'entrance' || (LEAF_KINDS.has(r.kind) && r.kind !== 'secret')) continue;
    if (r.feature === 'ritual') addSconces(r, r.w * r.h >= 49 ? 4 : 3);
    else if (r.dark) addSconces(r, 2);
    else if (vrng.chance(0.3)) addSconces(r, 1);
  }
  // a ritual needs at least two sconces to be a ritual; otherwise the altar just holds its offering
  for (const rit of res.rituals) {
    if (res.sconces.filter((s) => s.roomId === rit.roomId).length < 2) {
      rit.done = true;
      ctx.groundItems.push({ x: rit.x, y: rit.y, item: rit.reward });
    }
  }

  // -- reward alcoves ------------------------------------------------------------------------------------------
  for (const a of ctx.alcoves) {
    ctx.usedCoords.add(key(a.nook.x, a.nook.y));
    if (a.hidden || vrng.chance(0.5)) {
      ctx.chests.push({
        id: ctx.allocId(),
        x: a.nook.x,
        y: a.nook.y,
        opened: false,
        locked: false,
        cursed: ctx.depth >= 3 && vrng.chance(p.cursedChest * 0.5),
        items: [a.hidden ? rare(1) : vrng.chance(0.5) ? gear(0) : rare(0), createItemFromTemplate('gold', ctx.allocId(), { quantity: vrng.int(20, 60) })],
      });
    } else {
      const tpl = vrng.pick(['potion_healing', 'oil_flask', 'scroll_upgrade', 'stone_blink', 'potion_haste', 'trail_jerky']);
      ctx.groundItems.push({ x: a.nook.x, y: a.nook.y, item: createItemFromTemplate(tpl, ctx.allocId()) });
    }
  }

  // -- encounters ----------------------------------------------------------------------------------------------
  const eligible = (r: RoomRect, minDist: number) => {
    const c = centerOf(r);
    return (
      (r.kind === 'standard' || r.kind === 'exit') &&
      !ctx.quietRoomIds.has(r.id) &&
      r.feature !== 'sanctuary' &&
      cheb(c.x, c.y, ctx.entrance.x, ctx.entrance.y) >= minDist
    );
  };

  // Ambush: a group lies in wait, springing when someone walks in; a clue shows when the room comes into view.
  if (ctx.depth >= 2 && vrng.chance(p.ambush)) {
    const cand = rooms.filter((r) => eligible(r, 10) && r.w >= 5 && r.h >= 5 && r.feature !== 'nest' && r.feature !== 'crypt');
    const r = cand.length ? vrng.pick(cand) : undefined;
    if (r) {
      const spots = interior(r);
      vrng.shuffle(spots);
      const n = Math.min(spots.length, 2 + Math.min(1, Math.floor(ctx.depth / 10)) + partyExtra);
      if (n >= 2) {
        for (let i = 0; i < n; i++) {
          const e = spawn(vrng.pick(p.ambushKinds), spots[i].x, spots[i].y, 'sleeping');
          e.ambushRoom = r.id;
        }
        res.ambushes.push({ roomId: r.id, sprung: false, clued: false });
      }
    }
  }

  // Patrols: a wandering sentry walks a loop between rooms instead of milling about.
  const patrolRooms = rooms.filter((r) => !LEAF_KINDS.has(r.kind) && r.kind !== 'entrance' && r.feature !== 'sanctuary');
  const routeFrom = (start: RoomRect): { x: number; y: number }[] => {
    const sc = centerOf(start);
    const near = patrolRooms
      .filter((o) => o.id !== start.id)
      .map((o) => ({ o, d: cheb(centerOf(o).x, centerOf(o).y, sc.x, sc.y) }))
      .filter((q) => q.d <= 18)
      .sort((a, b) => a.d - b.d)
      .slice(0, 2)
      .map((q) => q.o);
    const pts = [start, ...near].map((rr) => {
      const cc = centerOf(rr);
      const walk = ctx.tiles[idx(ctx, cc.x, cc.y)].type;
      if (connects(walk)) return cc;
      return roomFloor(ctx, rr)[0] ?? cc;
    });
    return pts.length >= 2 ? pts : [];
  };
  // none on the first floor: it stays the gentle start it was tuned to be (#2589 item 1)
  const patrols = ctx.depth >= 2 ? 1 + (ctx.partySize >= 3 ? 1 : 0) : 0;
  const GARRISON_PATROL_KINDS = new Set<EnemyKind>(['prison_guard', 'gaol_bulwark', 'chain_binder', 'bell_ringer', 'monk_enemy', 'golem']);
  const walkers = ctx.enemies.filter((e) => !e.isBoss && e.ambushRoom === undefined && e.guardX === undefined && (e.aiState === 'wandering' || GARRISON_PATROL_KINDS.has(e.kind)));
  vrng.shuffle(walkers);
  walkers.sort((a, b) => (GARRISON_PATROL_KINDS.has(b.kind) ? 1 : 0) - (GARRISON_PATROL_KINDS.has(a.kind) ? 1 : 0));
  for (let i = 0; i < Math.min(patrols, walkers.length); i++) {
    const e = walkers[i];
    const home = rooms[ctx.tiles[idx(ctx, e.x, e.y)].roomId];
    if (!home) continue;
    const route = routeFrom(home);
    if (route.length >= 2) {
      e.aiState = 'wandering';
      e.patrol = route;
      e.patrolIdx = 1;
    }
  }

  // Rival delvers: a pair of armed adventurers on the same hunt, carrying what they have found.
  if (ctx.depth >= 3 && vrng.chance(p.rivals)) {
    const cand = rooms.filter((r) => eligible(r, 12));
    const r = cand.length ? vrng.pick(cand) : undefined;
    const spots = r ? interior(r) : [];
    if (r && spots.length >= 2) {
      const route = routeFrom(r);
      const kinds: EnemyKind[] = ['thief', tableKind()];
      for (let i = 0; i < 2; i++) {
        const e = spawn(kinds[i], spots[i].x, spots[i].y, 'wandering');
        e.name = i === 0 ? 'Rival Cutpurse' : `Rival Delver`;
        e.description = 'Another delver after the same prize. They will not share it.';
        e.carriedItems = [i === 0 ? createItemFromTemplate('gold', ctx.allocId(), { quantity: vrng.int(40, 90) }) : gear(1)];
        if (route.length >= 2) {
          e.patrol = route;
          e.patrolIdx = 1;
        }
      }
    }
  }

  // A wounded explorer: give food or a healing draught, and they mark the floor's secrets and share their pack.
  if (ctx.depth >= 2 && vrng.chance(p.explorer)) {
    const cand = rooms.filter((r) => (r.kind === 'standard' || r.feature === 'sanctuary') && r.id !== 0);
    vrng.shuffle(cand);
    for (const r of cand) {
      const spot = interior(r).find((t) => cheb(t.x, t.y, ctx.entrance.x, ctx.entrance.y) >= 6);
      if (!spot) continue;
      ctx.usedCoords.add(key(spot.x, spot.y));
      res.explorer = {
        id: ctx.allocId(),
        name: vrng.pick(['Wounded Cartwright', 'Bleeding Sellsword', 'Lost Novice', 'Limping Scout', 'Hurt Lampwright']),
        x: spot.x,
        y: spot.y,
        state: 'waiting',
        askedBy: [],
        reward: vrng.chance(0.5) ? rare(1) : gear(1),
      };
      break;
    }
  }

  // Cursed chests: richer loot that calls up a guardian. Never in the entrance room.
  if (ctx.depth >= 3 && vrng.chance(p.cursedChest)) {
    const cand = rooms.filter((r) => eligible(r, 8) || (r.dark && r.id !== 0));
    const r = cand.length ? vrng.pick(cand) : undefined;
    const spot = r ? interior(r)[0] : undefined;
    if (spot) {
      ctx.usedCoords.add(key(spot.x, spot.y));
      ctx.chests.push({
        id: ctx.allocId(),
        x: spot.x,
        y: spot.y,
        opened: false,
        locked: false,
        cursed: true,
        items: [rare(2), createItemFromTemplate('gold', ctx.allocId(), { quantity: vrng.int(60, 120) })],
      });
    }
  }

  // Round 2 set pieces: a designed group whose moves work together. Rolled from a forked generator so the rest of
  // the floor is unchanged, and paid for by removing as many ordinary wanderers far from it.
  {
    const erng = encounterRng(vrng);
    const roll = erng.chance(ENCOUNTER_CHANCE);
    const pool = encounterPool(region, ctx.extraEncounters ?? [], ctx.away);
    if (ctx.depth >= 2 && roll && pool.length && !rooms.some((r) => r.kind === 'boss')) {
      const def = erng.pick(pool);
      const taken = new Set(res.ambushes.map((a) => a.roomId));
      const cand = rooms.filter(
        (r) => eligible(r, 10) && r.w >= 5 && r.h >= 5 && !taken.has(r.id) && r.feature !== 'nest' && r.feature !== 'crypt'
      );
      const r = cand.length ? erng.pick(cand) : undefined;
      const c = r ? centerOf(r) : undefined;
      const spots = r && c ? interior(r).sort((a, b) => cheb(a.x, a.y, c.x, c.y) - cheb(b.x, b.y, c.x, c.y)) : [];
      const members = [...def.members];
      // a bigger party meets a bigger group: more of the plain members
      const plain = def.members.filter((m) => !m.role);
      for (let i = 0; i < partyExtra && plain.length; i++) members.push(plain[i % plain.length]);
      if (r && spots.length >= members.length) {
        const route = def.stance === 'patrol' ? routeFrom(r) : [];
        const group: Enemy[] = [];
        // the ward takes the most central spot, the guard the next
        const ordered = [...members].sort((a, b) => (a.role === 'ward' ? -2 : a.role === 'guard' ? -1 : 0) - (b.role === 'ward' ? -2 : b.role === 'guard' ? -1 : 0));
        ordered.forEach((m, i) => {
          const e = spawn(m.kind, spots[i].x, spots[i].y, def.stance === 'sleeping' ? 'sleeping' : 'wandering');
          e.encounterId = def.id;
          if (def.stance === 'post') {
            e.guardX = e.x;
            e.guardY = e.y;
          } else if (route.length >= 2) {
            e.patrol = route;
            e.patrolIdx = 1;
          }
          group.push(e);
        });
        const ward = group.find((e, i) => ordered[i].role === 'ward');
        if (ward) group.forEach((e, i) => ordered[i].role === 'guard' && (e.wardId = ward.id));
        if (def.dark) r.dark = true;
        res.encounters.push({ id: def.id, roomId: r.id, clued: false });
        // most of the floor's danger budget is kept: drop a third as many plain wanderers far from the set piece
        // (measured 2026-12-12: dropping one for one made floors easier, as a sleeping or posted group is easier to
        // pick apart than the same foes wandering)
        const spare = ctx.enemies.filter(
          (e) =>
            !e.isBoss &&
            !e.encounterId &&
            e.ambushRoom === undefined &&
            e.guardX === undefined &&
            !e.patrol &&
            !e.carriedItems?.length &&
            c !== undefined &&
            cheb(e.x, e.y, c.x, c.y) >= 12
        );
        erng.shuffle(spare);
        for (const e of spare.slice(0, Math.floor(group.length / 3))) {
          const i = ctx.enemies.indexOf(e);
          if (i >= 0) ctx.enemies.splice(i, 1);
          ctx.usedCoords.delete(key(e.x, e.y));
        }
      }
    }
  }

  // Never anything awake next to where heroes arrive.
  for (const e of ctx.enemies) {
    if (!e.isBoss && cheb(e.x, e.y, ctx.entrance.x, ctx.entrance.y) <= 5 && e.aiState !== 'sleeping') e.aiState = 'sleeping';
  }
  return res;
}

