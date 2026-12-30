/**
 * World building, placed: landmarks (one big memorable set piece a floor, now and then) and storytelling scenes
 * (small arrangements of remains and belongings that show what happened in a room).
 *
 * Both run after everything else in generateStandardFloor, each from its own seeded stream, so they never shift the
 * layout, loot or foes the rest of the generator rolls. Co-op and solo generate floors with the same code, so every
 * player sees the same places. A landmark may turn a few floor tiles into statue, water, crystal or chasm, always
 * through the same reachability guard as the rest of the generator; scene props never change a tile and are walked
 * over like rubble.
 */
import { freshFirst } from './recentRooms';
import { createItemFromTemplate } from './content';
import { isPassable } from './fov';
import { hashSeed, SeededRNG } from './rng';
import { COMMISSION_CHANCE, LORE_SETS, LORE_SET_CHANCE, REGIONAL_ROOMS, RIVALS, RIVAL_CHANCE, ROOM_CHANCE, SMALL_SCENES, newRoomState, regionalScene, setEntry, type RoomState } from './regionalRooms';
import { DIRS_4, TileType, type DungeonFloor, type Item, type RegionId, type RoomRect } from './types';
import { roomOpenings, tryBlock } from './variety';

// ---------------------------------------------------------------------------------------------------------------
// Landmarks
// ---------------------------------------------------------------------------------------------------------------

export type LandmarkSound = 'falls' | 'bell' | 'wind' | 'chime' | 'hush' | 'choir' | 'breath';

export interface LandmarkDef {
  id: string;
  region: RegionId;
  name: string;
  /** The journal entry it unlocks (worldLore.ts). */
  entry: string;
  /** Layout, rows. '.' floor kept · 'X' the landmark's solid body (statue tile, drawn as the landmark) · 'G' iron
   *  gate · '~' water · '"' tall grass · ',' grass · '*' crystal · 'C' chasm · 'B' bookshelf · 'l' the lectern (floor)
   *  · 'b' a bridge stub (floor). */
  rows: string[];
  /** The line read when it first comes into view. */
  caption: string;
  sound: LandmarkSound;
  minDepth?: number;
}

export const LANDMARKS: readonly LandmarkDef[] = [
  { id: 'weeping_culvert', region: 'sewers', name: 'The Weeping Culvert', entry: 'lm_weeping_culvert', sound: 'falls',
    rows: ['.~~~.', '~~X~~', '.~~~.'],
    caption: 'Water falls out of the dark overhead into a round pool. A soot line climbs the stone beside it.' },
  { id: 'sunken_bell', region: 'sewers', name: 'The Sunken Bell', entry: 'lm_sunken_bell', sound: 'bell', minDepth: 2,
    rows: ['.~~~.', '~~X~~', '.~~~.'],
    caption: 'A great bronze bell lies half-drowned in a pool, its clapper chained fast.' },
  { id: 'warden_gate', region: 'prison', name: "The Wardens' Gate", entry: 'lm_warden_gate', sound: 'wind',
    rows: ['XXGXX'],
    caption: 'A gatehouse stands alone in the hall, locked, with no wall on either side of it.' },
  { id: 'gaol_beacon', region: 'prison', name: 'The Gaol Beacon', entry: 'lm_gaol_beacon', sound: 'wind',
    rows: ['...', '.X.', '...'],
    caption: 'A lamp column as tall as the cell blocks rises into the dark. It is cold.' },
  { id: 'broken_span', region: 'caves', name: 'The Broken Span', entry: 'lm_broken_span', sound: 'wind',
    rows: ['.CC.', 'bCCb', '.CC.'],
    caption: 'A stone bridge once crossed this drop. Its two halves end over nothing.' },
  { id: 'glimmer_garden', region: 'caves', name: 'The Glimmer Garden', entry: 'lm_glimmer_garden', sound: 'chime',
    rows: [',""",', '"*~*"', ',""",'],
    caption: 'Pale stalks crowd a spring, all leaning toward the crystal light.' },
  { id: 'sovereign_likeness', region: 'metropolis', name: "The Sovereign's Likeness", entry: 'lm_sovereign_likeness', sound: 'hush',
    rows: ['....', '.XX.', '.XX.', '....'],
    caption: 'A king in stone, twice your height, holds out an empty hand.' },
  { id: 'quiet_library', region: 'metropolis', name: 'The Quiet Library', entry: 'lm_quiet_library', sound: 'hush',
    rows: ['B.B.B', '..l..', 'B.B.B'],
    caption: 'Shelves stand in silent rows around a lectern. Every lamp-niche is empty.' },
  { id: 'ember_choir', region: 'halls', name: 'The Ember Choir', entry: 'lm_ember_choir', sound: 'choir',
    rows: ['X...X', '..X..', 'X...X'],
    caption: 'Figures kneel in a ring around a cold brazier, mouths open on the same note.' },
  { id: 'heart_gate', region: 'halls', name: 'The Heart Gate', entry: 'lm_heart_gate', sound: 'breath', minDepth: 22,
    rows: ['.....', '.X.X.', '.....'],
    caption: 'An arch of black glass stands in the empty hall, split by a glowing crack. Warm air breathes through it.' },
];

export const LANDMARK_CHANCE = 0.55;

export interface PlacedLandmark {
  id: string;
  roomId: number;
  /** Top-left of the stamp, and its size as placed (the layout may be turned). */
  x: number;
  y: number;
  w: number;
  h: number;
  /** The layout as placed (rows), so the renderer can find the body, gate, lectern and bridge stubs. */
  rows: string[];
  found: boolean;
}

export interface StoryProp {
  k: StoryPropKind;
  /** Floor position in tiles (fractions allowed: candles sit between tiles). */
  x: number;
  y: number;
  /** Facing, radians. */
  r: number;
  /** Which of several alike (the red, green or blue valve). */
  v?: number;
}

export type StoryPropKind =
  | 'skeleton_sit' | 'skeleton_lie' | 'skeleton_kneel' | 'barricade' | 'candle_out' | 'shrine_broken' | 'bedroll'
  | 'cold_fire' | 'pack' | 'page' | 'chains' | 'tally' | 'pick' | 'lantern_crushed' | 'rubble' | 'alembic' | 'stain'
  | 'crate_broken' | 'chalk_circle' | 'bone_pile' | 'nest' | 'lamp_pole' | 'desk' | 'table_long' | 'goblet'
  | 'chair_turned' | 'shoes'
  | 'grave_open' | 'shield' | 'machine' | 'candle_heap' | 'brazier_cold' | 'portrait' | 'torch_stub' | 'vigil_lamp'
  // the solid thing in the middle of a strange room, drawn by discoveryModels.ts
  | 'focal'
  // the regional rooms (regionalRooms.ts)
  | 'cabinet' | 'gauge' | 'figure' | 'ghost' | 'eggs' | 'nameplates' | 'nameplate' | 'chart' | 'valve' | 'oven' | 'booth'
  | 'hooks' | 'target' | 'bench' | 'specimen' | 'tray' | 'fossil' | 'lift' | 'glassroot' | 'limb' | 'press' | 'clock'
  | 'mirror' | 'fern' | 'brazier' | 'boat' | 'mask' | 'crown' | 'plate' | 'telescope' | 'mural' | 'knots' | 'artwork';

export interface PlacedStory {
  id: string;
  roomId: number;
  /** The scene's middle (where the camera and the inspect text point). */
  x: number;
  y: number;
  props: StoryProp[];
  found: boolean;
  /** A regional room's own state (actions/regional.ts). */
  room?: RoomState;
  /** The travelling artisan's camp: 'new' until someone has spoken to her. */
  commission?: 'new' | 'met';
  /** A secret door the scene points to (a stash the dead kept), marked on the map when the scene is read. */
  lead?: { x: number; y: number };
}

function landmarkRng(floorSeed: number): SeededRNG {
  return new SeededRNG((floorSeed ^ 0x1a4d3a2b) >>> 0);
}

function storyRng(floorSeed: number): SeededRNG {
  return new SeededRNG((floorSeed ^ 0x2c7f19e5) >>> 0);
}

const SOFT = new Set<TileType>([TileType.Floor, TileType.Water, TileType.Grass, TileType.HighGrass, TileType.Embers]);
const BODY: Record<string, TileType> = { X: TileType.Statue, G: TileType.IronBars, '*': TileType.Crystal, B: TileType.Bookshelf, C: TileType.Chasm };
const OPEN: Record<string, TileType> = { '~': TileType.Water, '"': TileType.HighGrass, ',': TileType.Grass };

/** Every tile something already stands on, or that must stay clear (stairs, sconce fronts, patrol routes). */
export function occupiedTiles(floor: DungeonFloor): Set<number> {
  const w = floor.width;
  const s = new Set<number>();
  const add = (x: number, y: number) => s.add(y * w + x);
  add(floor.entrance.x, floor.entrance.y);
  add(floor.exit.x, floor.exit.y);
  for (const e of floor.enemies) {
    add(e.x, e.y);
    e.patrol?.forEach((p) => add(p.x, p.y));
  }
  floor.groundItems.forEach((g) => add(g.x, g.y));
  floor.chests.forEach((c) => add(c.x, c.y));
  floor.shrines?.forEach((c) => add(c.x, c.y));
  floor.barrels?.forEach((c) => add(c.x, c.y));
  floor.sconces?.forEach((c) => add(c.fx, c.fy));
  floor.rituals?.forEach((c) => add(c.x, c.y));
  if (floor.explorer) add(floor.explorer.x, floor.explorer.y);
  if (floor.questNpc) {
    add(floor.questNpc.x, floor.questNpc.y);
    if (floor.questNpc.prisonerX !== undefined && floor.questNpc.prisonerY !== undefined) add(floor.questNpc.prisonerX, floor.questNpc.prisonerY);
  }
  floor.shopItems.forEach((c) => add(c.x, c.y));
  for (let i = 0; i < floor.tiles.length; i++) {
    const t = floor.tiles[i].type;
    if (t === TileType.StairsDown || t === TileType.StairsUp || t === TileType.AlchemyPot || t === TileType.Pedestal || t === TileType.PressurePlate || t === TileType.TrapHidden || t === TileType.TrapRevealed) s.add(i);
  }
  return s;
}

/** occupiedTiles, plus everything later stages put down: wall pieces and the floor before them, stations, levers, scenes. */
export function claimedTiles(floor: DungeonFloor): Set<number> {
  const s = occupiedTiles(floor);
  const add = (x: unknown, y: unknown) => {
    if (typeof x === 'number' && typeof y === 'number') s.add(Math.round(y) * floor.width + Math.round(x));
  };
  const mark = (v: unknown) => {
    if (!v || typeof v !== 'object') return;
    const p = v as Record<string, unknown>;
    add(p.x, p.y);
    add(p.fx, p.fy);
    add(p.ex, p.ey);
    add(p.gateX, p.gateY);
    add(p.leverX, p.leverY);
    add(p.searchX, p.searchY);
  };
  for (const v of Object.values(floor)) {
    if (v === floor.tiles) continue; // thousands of them, and none says where it is
    Array.isArray(v) ? v.forEach(mark) : mark(v);
  }
  mark(floor.chamber?.door);
  floor.power?.sockets.forEach(mark);
  floor.breathing?.stops.forEach(mark);
  for (const t of floor.echoRooms ?? []) for (const e of t.echoes) add(e.x, e.y), add(e.trapX, e.trapY);
  if (floor.twin) [floor.twin.a, floor.twin.b, floor.twin.meet].forEach(mark);
  if (floor.inscription) {
    const m = floor.inscription;
    const dx = Math.sign(m.searchX - m.fx);
    const dy = Math.sign(m.searchY - m.fy);
    const steps = Math.abs(m.searchX - m.fx) + Math.abs(m.searchY - m.fy);
    for (let step = 0; step <= steps; step++) add(m.fx + step * dx, m.fy + step * dy);
  }
  for (const st of floor.stories ?? []) for (const t of storyTiles(st, floor.width)) s.add(t);
  // lever and valve tiles, whatever put them there
  floor.tiles.forEach((t, i) => (t.type === TileType.LeverOff || t.type === TileType.LeverOn) && s.add(i));
  return s;
}

/** Open tiles no walk from the entrance gets to: a barred vault, a cave pocket cut off from the rest of its room. */
function sealedOffTiles(floor: DungeonFloor): number[] {
  const { width: w, tiles } = floor;
  const opens = (t: TileType) => t === TileType.DoorLocked || t === TileType.DoorSecret || t === TileType.BossExitLocked;
  const seen = new Set([floor.entrance.y * w + floor.entrance.x]);
  for (const i of seen) {
    const x = i % w;
    for (const n of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
      const t = tiles[n]?.type;
      if (t !== undefined && (isPassable(t, false) || opens(t))) seen.add(n);
    }
  }
  return tiles.flatMap((t, i) => (isPassable(t.type, false) && !seen.has(i) ? [i] : []));
}

/** Rooms that already have a purpose of their own (section 4, set pieces, the room a valve floods). */
export function claimedRooms(floor: DungeonFloor): Set<number> {
  const s = new Set<number>();
  const own = [...(floor.treasuries ?? []), ...(floor.echoRooms ?? []), ...(floor.campfires ?? []), ...(floor.transitionRoom ? [floor.transitionRoom] : []), ...(floor.breathing ? [floor.breathing] : []), ...(floor.power ? [floor.power] : []), ...(floor.sleepers ? [floor.sleepers] : []), ...(floor.guardPost ? [floor.guardPost] : [])];
  for (const o of own) s.add(o.roomId);
  if (floor.branchStairs) s.add(floor.tiles[floor.branchStairs.y * floor.width + floor.branchStairs.x].roomId);
  for (const p of floor.puzzles ?? []) if ('floodRoomId' in p && p.floodRoomId !== undefined) s.add(p.floodRoomId);
  return s;
}

/** Rooms a landmark or a scene may use: plain chambers, not the start, not a handcrafted room or a special one. */
export function usableRooms(floor: DungeonFloor, anyFeature = false): RoomRect[] {
  const entranceRoom = floor.tiles[floor.entrance.y * floor.width + floor.entrance.x]?.roomId;
  const ambush = new Set((floor.ambushes ?? []).map((a) => a.roomId));
  const ritual = new Set((floor.rituals ?? []).map((a) => a.roomId));
  return floor.rooms.filter(
    (r) =>
      r.kind === 'standard' &&
      !r.template &&
      r.id !== entranceRoom &&
      !ambush.has(r.id) &&
      !ritual.has(r.id) &&
      (anyFeature ? r.feature !== 'ritual' : !r.feature || r.feature === 'grand_hall' || r.feature === 'cavern' || r.feature === 'collapsed')
  );
}

function turn(rows: string[]): string[] {
  return [...rows[0]].map((_, i) => rows.map((row) => row[i]).join(''));
}

/** Place at most one landmark on a standard floor. */
export function placeLandmark(floor: DungeonFloor, floorSeed: number): PlacedLandmark | null {
  const rng = landmarkRng(floorSeed);
  if (!rng.chance(LANDMARK_CHANCE)) return null;
  const pool = LANDMARKS.filter((l) => l.region === floor.region && floor.depth >= (l.minDepth ?? 1));
  if (pool.length === 0) return null;
  const occupied = occupiedTiles(floor);
  // the region's other landmark gets a turn when the first can't stand anywhere
  for (const def of rng.shuffle([...pool])) {
    const placed = placeOne(floor, def, occupied, rng);
    if (placed) return placed;
  }
  return null;
}

function placeOne(floor: DungeonFloor, def: LandmarkDef, occupied: Set<number>, rng: SeededRNG): PlacedLandmark | null {
  // the biggest rooms first: a landmark wants space around it, and a shuffle among near-equals keeps runs varied
  const rooms = usableRooms(floor, true).sort((a, b) => b.w * b.h - a.w * a.h);
  const top = rng.shuffle(rooms.slice(0, 3)).concat(rooms.slice(3));
  for (const r of top) {
    for (const rows of [def.rows, turn(def.rows)]) {
      const w = rows[0].length;
      const h = rows.length;
      // room to walk round it: at least one free row or column beside the layout
      if (r.w < w + 1 || r.h < h + 1) continue;
      // from the middle outward, so it stands as centrally as the room's contents allow
      const mx = r.x + (r.w - w) / 2;
      const my = r.y + (r.h - h) / 2;
      const spots: { x: number; y: number }[] = [];
      for (let oy = r.y; oy <= r.y + r.h - h; oy++) for (let ox = r.x; ox <= r.x + r.w - w; ox++) spots.push({ x: ox, y: oy });
      spots.sort((a, b) => Math.abs(a.x - mx) + Math.abs(a.y - my) - (Math.abs(b.x - mx) + Math.abs(b.y - my)) || a.y - b.y || a.x - b.x);
      for (const o of spots.slice(0, 9)) {
        if (!stamp(floor, r, rows, o.x, o.y, occupied)) continue;
        r.landmark = def.id;
        return { id: def.id, roomId: r.id, x: o.x, y: o.y, w, h, rows, found: false };
      }
    }
  }
  return null;
}

function stamp(floor: DungeonFloor, r: RoomRect, rows: string[], ox: number, oy: number, occupied: Set<number>): boolean {
  const W = floor.width;
  const at = (x: number, y: number) => floor.tiles[y * W + x];
  const openings = new Set(roomOpenings(floor, r).map((p) => p.y * W + p.x));
  for (let j = 0; j < rows.length; j++) {
    for (let i = 0; i < rows[j].length; i++) {
      const x = ox + i;
      const y = oy + j;
      const c = at(x, y);
      if (!c || c.roomId !== r.id || !SOFT.has(c.type)) return false;
      const ch = rows[j][i];
      if (ch !== '.' && occupied.has(y * W + x)) return false;
      // nothing solid right in front of a doorway
      if (BODY[ch] !== undefined && DIRS_4.some((d) => openings.has((y + d.dy) * W + (x + d.dx)))) return false;
      // and never against the room's own wall, so there is always a way round it
      if (BODY[ch] !== undefined && DIRS_4.some((d) => at(x + d.dx, y + d.dy)?.roomId !== r.id)) return false;
    }
  }
  const saved: { i: number; t: TileType }[] = [];
  const set = (x: number, y: number, t: TileType) => {
    saved.push({ i: y * W + x, t: at(x, y).type });
    at(x, y).type = t;
  };
  const undo = () => {
    for (let k = saved.length - 1; k >= 0; k--) floor.tiles[saved[k].i].type = saved[k].t;
  };
  const solid: Record<string, { x: number; y: number }[]> = {};
  rows.forEach((row, j) =>
    [...row].forEach((ch, i) => {
      if (OPEN[ch] !== undefined) set(ox + i, oy + j, OPEN[ch]);
      else if (BODY[ch] !== undefined) (solid[ch] ??= []).push({ x: ox + i, y: oy + j });
    })
  );
  for (const [ch, cells] of Object.entries(solid)) {
    const before = cells.map((p) => at(p.x, p.y).type);
    if (!tryBlock(floor, floor.entrance.x, floor.entrance.y, cells, BODY[ch])) {
      undo();
      return false;
    }
    cells.forEach((p, k) => saved.push({ i: p.y * W + p.x, t: before[k] }));
  }
  return true;
}

// ---------------------------------------------------------------------------------------------------------------
// Storytelling scenes
// ---------------------------------------------------------------------------------------------------------------

type Spot = 'door' | 'wall' | 'corner' | 'center';

export interface PropSpec {
  k: StoryPropKind;
  at: Spot | { near: number; d?: number };
  /** Face the room's middle (default), away from it, or toward the prop it stands near. */
  face?: 'in' | 'out' | 'near';
}

export interface StoryDef {
  id: string;
  /** The journal entry it unlocks. */
  entry: string;
  regions: RegionId[];
  minDepth?: number;
  props: PropSpec[];
  /** Candles and the like set in a ring round the first prop: count and radius in tiles. */
  ring?: { k: StoryPropKind; n: number; radius: number };
  /** The line read when it first comes into view. With a lead, `leadLine` replaces it when a stash is marked. */
  line: string;
  leadLine?: string;
  reward?: { chance: number; pool: string[]; on: number };
}

export const STORY_SCENES: readonly StoryDef[] = [
  { id: 'last_stand', entry: 'last_stand', regions: ['sewers', 'prison', 'caves', 'metropolis'], minDepth: 2,
    props: [{ k: 'barricade', at: 'door', face: 'in' }, { k: 'skeleton_sit', at: { near: 0, d: 1 }, face: 'near' }, { k: 'skeleton_sit', at: { near: 0, d: 1 }, face: 'near' }, { k: 'skeleton_lie', at: { near: 0, d: 2 } }],
    line: 'Remains slump behind a barricade, but it faces into the room, not out.',
    reward: { chance: 0.35, pool: ['potion_healing', 'oil_flask', 'throwing_knife'], on: 1 } },
  { id: 'nine_camp', entry: 'nine_camp', regions: ['sewers', 'prison', 'caves', 'metropolis', 'halls'],
    props: [{ k: 'cold_fire', at: 'center' }, { k: 'bedroll', at: { near: 0, d: 1 } }, { k: 'bedroll', at: { near: 0, d: 1 } }, { k: 'bedroll', at: { near: 0, d: 2 } }, { k: 'pack', at: { near: 0, d: 1 } }, { k: 'page', at: { near: 0, d: 1 } }],
    line: 'An abandoned camp: bedrolls round a fire that was never lit, and a page weighed down by a stone.',
    leadLine: 'An abandoned camp. The page under the stone mentions a stash "where they will not look": the spot is marked on your map.',
    reward: { chance: 0.3, pool: ['ration', 'trail_jerky', 'oil_flask'], on: 4 } },
  { id: 'wick_vigil', entry: 'wick_vigil', regions: ['sewers', 'prison', 'metropolis'],
    props: [{ k: 'shrine_broken', at: 'center' }], ring: { k: 'candle_out', n: 8, radius: 1.05 },
    line: 'A broken shrine ringed by candles, every wick pinched out by hand.' },
  { id: 'fallen_lamplighter', entry: 'fallen_lamplighter', regions: ['sewers', 'prison', 'caves'],
    props: [{ k: 'skeleton_lie', at: 'wall' }, { k: 'lamp_pole', at: { near: 0, d: 1 } }, { k: 'lantern_crushed', at: { near: 0, d: 1 } }],
    line: 'A lamplighter lies where she fell, pole beside her, the lamp already put out.',
    reward: { chance: 0.45, pool: ['oil_flask', 'oil_flask_large'], on: 2 } },
  { id: 'wick_cell', entry: 'wick_cell', regions: ['prison'],
    props: [{ k: 'chains', at: 'wall', face: 'in' }, { k: 'skeleton_sit', at: { near: 0, d: 1 }, face: 'in' }, { k: 'tally', at: { near: 0, d: 1 } }],
    line: 'Empty shackles hang under a ringed flame scratched into the stone, and words beneath it.' },
  { id: 'roll_call', entry: 'roll_call', regions: ['prison'],
    props: [{ k: 'desk', at: 'wall', face: 'in' }, { k: 'skeleton_sit', at: { near: 0, d: 1 }, face: 'near' }, { k: 'page', at: { near: 0, d: 1 } }],
    line: "A Warden's desk, the roll still open, every name struck through but one.",
    reward: { chance: 0.3, pool: ['scroll_magic_mapping', 'iron_key'], on: 2 } },
  { id: 'last_dig', entry: 'last_dig', regions: ['caves', 'prison'],
    props: [{ k: 'rubble', at: 'corner' }, { k: 'skeleton_lie', at: { near: 0, d: 1 } }, { k: 'pick', at: { near: 0, d: 1 } }, { k: 'lantern_crushed', at: { near: 0, d: 2 } }],
    line: 'Picks and a crushed lantern under fallen stone. The tunnel they dug slopes down.',
    reward: { chance: 0.3, pool: ['stone_blink', 'throwing_stone'], on: 1 } },
  { id: 'wax_laboratory', entry: 'wax_laboratory', regions: ['caves', 'metropolis'],
    props: [{ k: 'table_long', at: 'wall', face: 'in' }, { k: 'stain', at: { near: 0, d: 1 } }, { k: 'alembic', at: { near: 0, d: 0 } }, { k: 'alembic', at: { near: 0, d: 0 } }],
    line: 'A workbench of alembics crusted with tallow and something darker.',
    reward: { chance: 0.5, pool: ['potion_healing', 'potion_haste', 'potion_shielding', 'potion_frost', 'potion_liquid_flame'], on: 1 } },
  { id: 'broken_cache', entry: 'broken_cache', regions: ['sewers', 'prison', 'caves'],
    props: [{ k: 'crate_broken', at: 'corner' }, { k: 'crate_broken', at: { near: 0, d: 1 } }, { k: 'crate_broken', at: { near: 0, d: 2 } }],
    line: 'Supply crates split open and the oil taken. The coin was left where it fell.',
    reward: { chance: 1, pool: ['gold'], on: 1 } },
  { id: 'feeding_ground', entry: 'feeding_ground', regions: ['sewers', 'caves', 'halls'],
    props: [{ k: 'bone_pile', at: 'corner' }, { k: 'nest', at: { near: 0, d: 1 } }, { k: 'bone_pile', at: { near: 0, d: 2 } }, { k: 'stain', at: { near: 0, d: 1 } }],
    line: 'Bones heaped in a corner, dragged here from somewhere else. Some are fresh.' },
  { id: 'unfinished_feast', entry: 'unfinished_feast', regions: ['metropolis'],
    props: [{ k: 'table_long', at: 'center' }, { k: 'goblet', at: { near: 0, d: 0 } }, { k: 'goblet', at: { near: 0, d: 0 } }, { k: 'chair_turned', at: { near: 0, d: 1 }, face: 'out' }],
    line: 'A long table laid for a court. The chair at its head faces away, toward the deep.',
    reward: { chance: 0.5, pool: ['gold'], on: 3 } },
  { id: 'choir_marks', entry: 'choir_marks', regions: ['halls', 'metropolis'], minDepth: 18,
    props: [{ k: 'chalk_circle', at: 'center' }], ring: { k: 'skeleton_kneel', n: 4, radius: 1.1 },
    line: 'A broken circle chalked on the stone, bones kneeling round its edge, heads bowed to the floor.' },
  { id: 'pilgrims_rest', entry: 'pilgrims_rest', regions: ['halls'],
    props: [{ k: 'shoes', at: 'wall' }, { k: 'shoes', at: { near: 0, d: 1 } }, { k: 'shoes', at: { near: 0, d: 1 } }, { k: 'pack', at: { near: 0, d: 2 } }],
    line: 'Shoes stand in a neat row along the wall, filled with ash.',
    reward: { chance: 0.35, pool: ['potion_purification', 'potion_frost'], on: 3 } },
  { id: 'petition_line', entry: 'petition_line', regions: ['metropolis'],
    props: [{ k: 'desk', at: 'wall', face: 'in' }, { k: 'chair_turned', at: { near: 0, d: 1 }, face: 'out' }, { k: 'shoes', at: { near: 0, d: 1 } }, { k: 'page', at: { near: 0, d: 0 } }],
    line: "A clerk's desk and a row of shoes left in queue. The ledger is open to the night the lamps went out.",
    reward: { chance: 0.35, pool: ['scroll_identify', 'scroll_magic_mapping', 'gold'], on: 0 } },
  { id: 'gilded_oath', entry: 'gilded_oath', regions: ['metropolis'],
    props: [{ k: 'shrine_broken', at: 'center' }, { k: 'goblet', at: { near: 0, d: 1 } }, { k: 'candle_out', at: { near: 0, d: 1 } }, { k: 'skeleton_kneel', at: { near: 0, d: 1 }, face: 'near' }],
    line: 'A courtly plinth cracked down the middle, a tipped goblet and a kneeling figure before it.',
    reward: { chance: 0.35, pool: ['potion_shielding', 'potion_purification', 'gold'], on: 1 } },
];

/**
 * Scenes placed after the shop, the treasury and the stairs have had their pick of rooms (placeLateScene): on a small floor
 * an early scene can take the one room a merchant would have used.
 */
export const LATE_SCENES: readonly StoryDef[] = [
  { id: 'sluice_engine', entry: 'sc_sluice_engine', regions: ['sewers'],
    props: [{ k: 'machine', at: 'wall', face: 'in' }, { k: 'stain', at: { near: 0, d: 1 } }, { k: 'skeleton_sit', at: { near: 0, d: 1 }, face: 'near' }, { k: 'rubble', at: { near: 0, d: 2 } }],
    line: 'A pump lies in pieces, beaten apart with its own handles. It used to keep the lower stair dry.',
    reward: { chance: 0.35, pool: ['oil_flask', 'throwing_stone'], on: 2 } },
  { id: 'drowned_watch', entry: 'sc_drowned_watch', regions: ['sewers', 'prison', 'caves'], minDepth: 2,
    props: [{ k: 'barricade', at: 'door', face: 'in' }, { k: 'pack', at: { near: 0, d: 1 } }, { k: 'skeleton_sit', at: { near: 0, d: 1 }, face: 'near' }, { k: 'lantern_crushed', at: { near: 0, d: 2 } }],
    line: 'A door wedged shut with packs and bedframes. The lanterns beside it are full, and none was ever lit.',
    reward: { chance: 0.5, pool: ['oil_flask', 'vigil_candle'], on: 3 } },
  { id: 'opened_graves', entry: 'sc_opened_graves', regions: ['prison', 'caves', 'halls'],
    props: [{ k: 'grave_open', at: 'wall', face: 'in' }, { k: 'grave_open', at: { near: 0, d: 2 }, face: 'in' }, { k: 'torch_stub', at: { near: 0, d: 1 } }, { k: 'torch_stub', at: { near: 1, d: 1 } }],
    line: 'Graves stand open, their lids set neatly to one side. There is a spent torch beside each.' },
  { id: 'shield_wall', entry: 'sc_shield_wall', regions: ['prison', 'metropolis'],
    props: [{ k: 'shield', at: 'center' }, { k: 'shield', at: { near: 0, d: 1 } }, { k: 'skeleton_lie', at: { near: 0, d: 1 } }, { k: 'skeleton_lie', at: { near: 0, d: 2 } }],
    line: 'A line of shields, still locked together, facing the way down. There is not a dent in any of them.',
    reward: { chance: 0.3, pool: ['throwing_knife', 'potion_shielding'], on: 3 } },
  { id: 'wax_hoard', entry: 'sc_wax_hoard', regions: ['caves', 'sewers', 'halls'], minDepth: 3,
    props: [{ k: 'candle_heap', at: 'corner' }, { k: 'nest', at: { near: 0, d: 1 } }, { k: 'candle_heap', at: { near: 0, d: 1 } }],
    line: 'Hundreds of candle ends, sorted by size and piled round a small nest. None has been chewed.',
    reward: { chance: 0.5, pool: ['vigil_candle'], on: 2 } },
  { id: 'scraped_faces', entry: 'sc_scraped_faces', regions: ['metropolis'],
    props: [{ k: 'portrait', at: 'wall', face: 'in' }, { k: 'portrait', at: { near: 0, d: 2 }, face: 'in' }, { k: 'chair_turned', at: { near: 0, d: 1 }, face: 'out' }],
    line: 'Portraits in good frames, each with its name. Where the faces should be there is only bare board.' },
  { id: 'cold_ring', entry: 'sc_cold_ring', regions: ['halls'],
    props: [{ k: 'chalk_circle', at: 'center' }], ring: { k: 'brazier_cold', n: 5, radius: 1.15 },
    line: 'Braziers in a ring, each drowned with sand. One set of handprints goes all the way round.' },
  { id: 'last_light', entry: 'sc_last_light', regions: ['halls', 'metropolis'], minDepth: 17,
    props: [{ k: 'stain', at: 'center' }], ring: { k: 'torch_stub', n: 9, radius: 0.95 },
    line: 'Torch stubs, burnt down to the grip, ring a bare patch of floor just big enough for one.',
    reward: { chance: 0.4, pool: ['oil_flask'], on: 0 } },
];

/** First scene on a floor, and a second one. */
export const STORY_CHANCE: [number, number] = [0.7, 0.3];

/** Place up to two storytelling scenes (never two of the same kind). Rewards go on the floor as normal items. */
export function placeStoryScenes(floor: DungeonFloor, floorSeed: number, allocId: () => string): PlacedStory[] {
  const usedRooms = new Set<number>();
  if (floor.landmark) usedRooms.add(floor.landmark.roomId);
  const occupied = occupiedTiles(floor);
  for (const i of sealedOffTiles(floor)) occupied.add(i);
  return placeScenes(floor, STORY_SCENES, STORY_CHANCE, storyRng(floorSeed), occupied, usedRooms, allocId);
}

export const LATE_SCENE_CHANCE = 0.5;

/** One more scene in whatever room is left, from its own stream. */
export function placeLateScene(floor: DungeonFloor, floorSeed: number, allocId: () => string): PlacedStory[] {
  const rng = new SeededRNG(hashSeed(`${floorSeed}:late-scene`));
  const usedRooms = claimedRooms(floor);
  for (const s of [...(floor.stories ?? []), ...(floor.strange ? [floor.strange] : []), ...(floor.landmark ? [floor.landmark] : []), ...(floor.guttering ? [floor.guttering] : []), ...(floor.wayside ? [floor.wayside] : [])]) usedRooms.add(s.roomId);
  if (!rng.chance(LATE_SCENE_CHANCE)) return [];
  // little room is left by now, so when the scene drawn fits nowhere another may
  const occupied = claimedTiles(floor);
  for (const i of sealedOffTiles(floor)) occupied.add(i);
  // a ring needs the most open floor and seldom fits, so where it does, it goes first
  for (const def of rng.shuffle([...LATE_SCENES]).sort((a, b) => Number(!!b.ring) - Number(!!a.ring))) {
    const placed = placeScenes(floor, [def], [1], rng, occupied, usedRooms, allocId);
    if (placed.length) return placed;
  }
  return [];
}

function placeScenes(floor: DungeonFloor, scenes: readonly StoryDef[], chances: readonly number[], rng: SeededRNG, occupied: Set<number>, usedRooms: Set<number>, allocId: () => string): PlacedStory[] {
  const out: PlacedStory[] = [];
  const pool = scenes.filter((s) => s.regions.includes(floor.region) && floor.depth >= (s.minDepth ?? 1));
  for (const chance of chances) {
    if (!rng.chance(chance)) break;
    const left = pool.filter((s) => !out.some((o) => o.id === s.id));
    if (left.length === 0) break;
    const def = rng.pick(left);
    const plainRooms = usableRooms(floor).filter((r) => !usedRooms.has(r.id) && r.w >= 4 && r.h >= 4);
    const fallbackRooms = usableRooms(floor, true).filter(
      (r) => !usedRooms.has(r.id) && r.w >= 4 && r.h >= 4 && !plainRooms.some((p) => p.id === r.id)
    );
    const rooms = [...rng.shuffle(plainRooms), ...rng.shuffle(fallbackRooms)];
    for (const r of rooms) {
      const placed = arrange(floor, r, def, occupied, rng);
      if (!placed) continue;
      usedRooms.add(r.id);
      r.story = def.id;
      if (def.reward && rng.chance(def.reward.chance)) {
        const p = placed.props[Math.min(def.reward.on, placed.props.length - 1)];
        const tx = Math.round(p.x);
        const ty = Math.round(p.y);
        const tid = rng.pick(def.reward.pool);
        const item = createItemFromTemplate(tid, allocId(), tid === 'gold' ? { quantity: rng.int(30, 60) + floor.depth * 3 } : {}) as Item;
        if (!occupied.has(ty * floor.width + tx)) {
          floor.groundItems.push({ x: tx, y: ty, item });
          occupied.add(ty * floor.width + tx);
        }
      }
      if (def.leadLine) {
        const lead = nearestSecretDoor(floor, placed.x, placed.y);
        if (lead) placed.lead = lead;
      }
      out.push(placed);
      break;
    }
  }
  return out;
}

/**
 * The regional rooms and the smaller scenes that go with them (a document from a set, a rival's camp, the artisan).
 * Their own stream, so the ordinary scenes of a seed stay where they were. At most one of each kind to a floor.
 */
export function placeRegionalScenes(floor: DungeonFloor, floorSeed: number, allocId: () => string, recent?: readonly string[]): PlacedStory[] {
  const rng = new SeededRNG((floorSeed ^ 0x51d3b7a9) >>> 0);
  const out: PlacedStory[] = [];
  if (floor.rooms.some((r) => r.kind === 'boss')) return out;
  const occupied = claimedTiles(floor);
  for (const i of sealedOffTiles(floor)) occupied.add(i);
  const used = new Set<number>([...(floor.stories ?? []).map((s) => s.roomId), ...claimedRooms(floor)]);
  if (floor.landmark) used.add(floor.landmark.roomId);
  if (floor.guttering) used.add(floor.guttering.roomId);
  const roomsFor = (size: number) => rng.shuffle(usableRooms(floor, true).filter((r) => !used.has(r.id) && r.w >= size && r.h >= size));
  const place = (def: StoryDef, size: number): PlacedStory | null => {
    for (const r of roomsFor(size)) {
      const s = arrange(floor, r, def, occupied, rng);
      if (!s) continue;
      used.add(r.id);
      r.story = def.id;
      for (const t of storyTiles(s, floor.width)) occupied.add(t);
      return s;
    }
    return null;
  };
  if (rng.chance(ROOM_CHANCE)) {
    for (const def of freshFirst(rng.shuffle(REGIONAL_ROOMS.filter((d) => d.regions.includes(floor.region) && floor.depth >= (d.minDepth ?? 1))), recent, floorSeed)) {
      const s = place(def, 4);
      if (!s) continue;
      s.room = newRoomState(def, rng);
      if (def.away && !placeAway(floor, s, def.away.k, occupied, used, rng)) {
        used.delete(s.roomId);
        delete floor.rooms[s.roomId].story;
        continue;
      }
      out.push(s);
      break;
    }
  }
  const small: StoryDef[] = [];
  const set = LORE_SETS.find((l) => l.region === floor.region);
  // neighbouring floors carry different parts, so one run can gather most of a set
  if (set && rng.chance(LORE_SET_CHANCE)) small.push(regionalScene(setEntry(set.id, (floor.depth + rng.int(0, 1) * 2) % set.parts.length))!);
  const camps = RIVALS.flatMap((r) => r.camps.map((c, i) => ({ id: `camp_${r.id}_${i + 1}`, region: c.region }))).filter((c) => c.region === floor.region);
  if (camps.length && rng.chance(RIVAL_CHANCE)) small.push(regionalScene(rng.pick(camps).id)!);
  if (rng.chance(COMMISSION_CHANCE)) small.push(SMALL_SCENES.find((s) => s.id === `artisan_${floor.region}`)!);
  for (const def of small) {
    const s = place(def, 3);
    if (!s) continue;
    if (def.id.startsWith('artisan_')) s.commission = 'new';
    if (def.reward && rng.chance(def.reward.chance)) {
      const p = s.props[def.reward.on];
      floor.groundItems.push({ x: Math.round(p.x), y: Math.round(p.y), item: createItemFromTemplate(rng.pick(def.reward.pool), allocId()) as Item });
    }
    out.push(s);
  }
  return out;
}

/** The thing a room is waiting for, left on plain ground in another room. */
function placeAway(floor: DungeonFloor, s: PlacedStory, k: StoryPropKind, occupied: Set<number>, used: Set<number>, rng: SeededRNG): boolean {
  for (const r of rng.shuffle(usableRooms(floor, true).filter((q) => !used.has(q.id)))) {
    const openings = new Set(roomOpenings(floor, r).map((p) => p.y * floor.width + p.x));
    const spots: { x: number; y: number }[] = [];
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
      const i = y * floor.width + x;
      const t = floor.tiles[i];
      if (t.roomId !== r.id || t.type !== TileType.Floor || occupied.has(i) || openings.has(i)) continue;
      if (DIRS_4.some((d) => openings.has((y + d.dy) * floor.width + x + d.dx))) continue;
      spots.push({ x, y });
    }
    if (!spots.length) continue;
    const at = rng.pick(spots);
    s.room!.away = at;
    s.room!.awayProp = { k, ...at, r: 0 };
    occupied.add(at.y * floor.width + at.x);
    used.add(r.id);
    return true;
  }
  return false;
}

function nearestSecretDoor(floor: DungeonFloor, x: number, y: number): { x: number; y: number } | undefined {
  let best: { x: number; y: number } | undefined;
  let bd = Infinity;
  for (let i = 0; i < floor.tiles.length; i++) {
    if (floor.tiles[i].type !== TileType.DoorSecret) continue;
    const tx = i % floor.width;
    const ty = (i / floor.width) | 0;
    const d = Math.abs(tx - x) + Math.abs(ty - y);
    if (d < bd) {
      bd = d;
      best = { x: tx, y: ty };
    }
  }
  return best;
}

/** Lay a scene's props out in a room on free, plain ground. Returns null when the room can't hold it. */
export function arrange(floor: DungeonFloor, r: RoomRect, def: StoryDef, occupied: Set<number>, rng: SeededRNG): PlacedStory | null {
  const W = floor.width;
  const free = (x: number, y: number) => {
    const c = floor.tiles[y * W + x];
    return !!c && c.roomId === r.id && (c.type === TileType.Floor || c.type === TileType.Grass || c.type === TileType.Embers) && !occupied.has(y * W + x);
  };
  const isWall = (x: number, y: number) => {
    const c = floor.tiles[y * W + x];
    return !c || c.type === TileType.Wall || c.type === TileType.Void;
  };
  const openings = roomOpenings(floor, r);
  const doorSet = new Set(openings.map((p) => p.y * W + p.x));
  const tiles: { x: number; y: number }[] = [];
  for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (free(x, y)) tiles.push({ x, y });
  if (tiles.length < 8) return null;
  // props stay off the doorway tiles themselves and the tile in front of each, so a scene never narrows a way in
  const nearDoor = (x: number, y: number) => DIRS_4.some((d) => doorSet.has((y + d.dy) * W + (x + d.dx)));
  const wallCount = (x: number, y: number) => DIRS_4.filter((d) => isWall(x + d.dx, y + d.dy)).length;
  const cx = r.x + (r.w - 1) / 2;
  const cy = r.y + (r.h - 1) / 2;
  const taken = new Set<number>();
  const props: StoryProp[] = [];
  const faceTo = (x: number, y: number, tx: number, ty: number) => Math.atan2(tx - x, ty - y);
  // Set against a wall, a thing stands square to it: turned to the room's middle, a flat panel hung in the corner of the eye
  // at any angle (#2797). In a corner it takes the wall that leaves it looking into the room.
  const offWall = (x: number, y: number): number | null => {
    const walls = DIRS_4.filter((d) => isWall(x + d.dx, y + d.dy));
    if (!walls.length) return null;
    const looks = (d: { dx: number; dy: number }) => -d.dx * (cx - x) - d.dy * (cy - y);
    const back = walls.reduce((a, d) => (looks(d) > looks(a) ? d : a));
    return Math.atan2(-back.dx, -back.dy);
  };
  for (const spec of def.props) {
    let cands: { x: number; y: number }[] = [];
    const ok = (t: { x: number; y: number }) => !taken.has(t.y * W + t.x) && !doorSet.has(t.y * W + t.x);
    if (typeof spec.at === 'string') {
      if (spec.at === 'door') {
        // against a wall beside a way in (never in front of it): the scene reads as a defence without narrowing the door
        cands = tiles.filter((t) => ok(t) && !nearDoor(t.x, t.y) && wallCount(t.x, t.y) >= 1 && openings.some((o) => Math.max(Math.abs(o.x - t.x), Math.abs(o.y - t.y)) <= 2));
      } else if (spec.at === 'corner') cands = tiles.filter((t) => ok(t) && wallCount(t.x, t.y) >= 2 && !nearDoor(t.x, t.y));
      else if (spec.at === 'wall') cands = tiles.filter((t) => ok(t) && wallCount(t.x, t.y) >= 1 && !nearDoor(t.x, t.y));
      else {
        // near the middle; a scene with a ring needs every tile round its centre free, and none of them in front of a way in
        const ringOk = (t: { x: number; y: number }) => !def.ring || [-1, 0, 1].every((dy) => [-1, 0, 1].every((dx) => free(t.x + dx, t.y + dy) && !doorSet.has((t.y + dy) * W + t.x + dx) && !nearDoor(t.x + dx, t.y + dy)));
        cands = tiles.filter((t) => ok(t) && !nearDoor(t.x, t.y) && ringOk(t)).sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy)).slice(0, 4);
      }
    } else {
      const base = props[spec.at.near];
      if (!base) return null;
      const d = spec.at.d ?? 1;
      if (d === 0) {
        // on the same tile (a goblet on the table)
        props.push({ k: spec.k, x: base.x + rng.float(-0.25, 0.25), y: base.y + rng.float(-0.2, 0.2), r: rng.float(0, Math.PI * 2) });
        continue;
      }
      cands = tiles.filter((t) => ok(t) && !nearDoor(t.x, t.y) && Math.max(Math.abs(t.x - base.x), Math.abs(t.y - base.y)) === d);
    }
    if (cands.length === 0) return null;
    const t = rng.pick(cands);
    taken.add(t.y * W + t.x);
    let rot: number;
    const v = props.filter((q) => q.k === spec.k).length; // the first, second or third of its kind here
    if (spec.face === 'near' && typeof spec.at !== 'string') rot = faceTo(t.x, t.y, props[spec.at.near].x, props[spec.at.near].y);
    else if (spec.face === 'out') rot = faceTo(cx, cy, t.x, t.y);
    else if (spec.k === 'skeleton_lie' || spec.k === 'bedroll' || spec.k === 'stain' || spec.k === 'pick' || spec.k === 'rubble' || spec.k === 'bone_pile') rot = rng.float(0, Math.PI * 2);
    else rot = (spec.at === 'wall' || spec.at === 'corner' ? offWall(t.x, t.y) : null) ?? faceTo(t.x, t.y, cx, cy);
    props.push({ k: spec.k, x: t.x, y: t.y, r: rot, ...(v ? { v } : {}) });
  }
  if (def.ring) {
    const c = props[0];
    for (let i = 0; i < def.ring.n; i++) {
      const a = (i / def.ring.n) * Math.PI * 2 + rng.float(-0.12, 0.12);
      const x = c.x + Math.cos(a) * def.ring.radius;
      const y = c.y + Math.sin(a) * def.ring.radius;
      const tx = Math.round(x);
      const ty = Math.round(y);
      // a ring prop may share a tile with the scene but never sit on a wall, a doorway, the tile in front of one, or something else
      if (!free(tx, ty) || doorSet.has(ty * W + tx) || nearDoor(tx, ty)) return null;
      props.push({ k: def.ring.k, x, y, r: Math.atan2(c.x - x, c.y - y) });
    }
  }
  const mid = props[0];
  return { id: def.id, roomId: r.id, x: Math.round(mid.x), y: Math.round(mid.y), props, found: false };
}

export function landmarkDef(id: string): LandmarkDef | undefined {
  return LANDMARKS.find((l) => l.id === id);
}

export function storyDef(id: string): StoryDef | undefined {
  return STORY_SCENES.find((s) => s.id === id) ?? LATE_SCENES.find((s) => s.id === id) ?? regionalScene(id);
}

/** Tiles under a scene's props (rounded), for inspect text and tests. */
export function storyTiles(s: PlacedStory, width: number): Set<number> {
  const all = s.room?.awayProp ? [...s.props, s.room.awayProp] : s.props;
  return new Set(all.map((p) => Math.round(p.y) * width + Math.round(p.x)));
}

// ---------------------------------------------------------------------------------------------------------------
// Rare events, decided when the floor is made (their own stream), played out in actions/delve.ts
// ---------------------------------------------------------------------------------------------------------------

export const GUTTERING_CHANCE = 0.12;
export const VIGIL_CHANCE = 0.18;
/** What lighting a vigil lamp takes from the hero's own torch, and what a guttering chamber does to it. */
export const VIGIL_FUEL = 60;
export const GUTTER_FUEL = 25;

export function placeRareEvents(floor: DungeonFloor, floorSeed: number): void {
  const rng = new SeededRNG((floorSeed ^ 0x3e91c0d7) >>> 0);
  const sconces = floor.sconces ?? [];
  // a chamber where every flame bows toward the deep and goes out, the first time anyone walks in
  if (floor.depth >= 3 && rng.chance(GUTTERING_CHANCE)) {
    const rooms = usableRooms(floor).filter((r) => sconces.some((s) => s.roomId === r.id) && r.id !== floor.landmark?.roomId);
    if (rooms.length) floor.guttering = { roomId: rng.pick(rooms).id, done: false };
  }
  // one cold sconce is a Wick vigil lamp
  if (floor.depth >= 2 && rng.chance(VIGIL_CHANCE)) {
    const cands = sconces.filter((s) => s.roomId !== floor.guttering?.roomId && !floor.rituals?.some((r) => r.roomId === s.roomId));
    if (cands.length) {
      const s = rng.pick(cands);
      s.vigil = true;
      s.lit = false;
    }
  }
}
