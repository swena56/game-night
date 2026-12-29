import * as THREE from 'three';
import { TileType, type DungeonFloor, type RegionId, type RoomRect } from '../core/types';
import { CompactInstancedMesh } from './compactInstances';
import type { DetailInst, DetailItem } from './environmentDetails';
import { caskGeometry, crateGeometry } from './floorPieces';
import { BevelBox } from './modelKit';
import { buildLandmarkParts, buildStoryParts } from './worldProps';

/**
 * Room purposes: every room "once served a purpose", and its props say which. A room is given a theme from a hash of
 * the floor seed and its rectangle (so co-op players see the same dungeon), weighted by region: the Sunken Cisterns
 * are mostly flooded chambers and storerooms, the Iron Gaol guard posts and cells, the deeper regions collapsed
 * halls, burial chambers and shrines.
 *
 * Everything here is cosmetic. Props stand against the walls (inside the outer third of an edge tile) and never on a
 * door's approach, so they never hide an item, a trap or a foe and never change what is walkable. The renderer shows
 * a prop once its tile is explored, dims it when remembered and hides wall-hung ones while the wall is cut away.
 *
 * Besides props a theme yields light (candles, braziers: warm halos the renderer flickers), emitters (water dripping
 * from the vault, dust sifting from a broken ceiling, motes rising from a shrine, brazier embers) and damp floor for
 * ground mist. Cracked flagstones and displaced stones are scattered over every floor, more where it collapsed.
 */

export type RoomTheme = 'plain' | 'storage' | 'flooded' | 'shrine' | 'guardpost' | 'collapsed' | 'burial' | 'cells' | 'camp' | 'ritual';

export interface ThemeEmitter {
  kind: 'drip' | 'dust' | 'magic' | 'ember';
  x: number;
  y: number;
  z: number;
  /** tile the emitter belongs to: it runs only while that tile is in view */
  idx: number;
  color: number;
}

export interface ThemeGlow {
  x: number;
  y: number;
  z: number;
  idx: number;
  color: number;
  size: number;
  /** 0 = steady, 1 = full flame flicker */
  flick: number;
}

export interface ThemeBuild {
  themes: Map<number, RoomTheme>;
  insts: DetailInst[];
  emitters: ThemeEmitter[];
  glows: ThemeGlow[];
  /** floor tiles that carry ground mist (damp rooms) */
  mist: { x: number; z: number; idx: number; scale: number }[];
}

interface WallRef {
  x: number;
  y: number;
  h: number;
}

const WEIGHTS: Record<RegionId, Partial<Record<RoomTheme, number>>> = {
  // camp = an expedition that got this far and no further; ritual = a chalk circle someone drew down here
  sewers: { flooded: 4, storage: 3, plain: 2, shrine: 1, guardpost: 1, collapsed: 1, burial: 0.5, camp: 1.2, ritual: 0.3 },
  prison: { cells: 4, guardpost: 3, plain: 2, storage: 1.5, burial: 1, collapsed: 1, flooded: 0.5, camp: 1, ritual: 0.6 },
  caves: { collapsed: 4, plain: 2, flooded: 1.5, burial: 1.5, storage: 1, shrine: 1, camp: 1.5, ritual: 0.8 },
  metropolis: { shrine: 3, burial: 2.5, plain: 2, storage: 1.5, guardpost: 1.5, collapsed: 1, camp: 0.8, ritual: 1.5 },
  halls: { burial: 3, shrine: 3, collapsed: 2.5, plain: 1.5, guardpost: 1, storage: 0.5, camp: 0.6, ritual: 2 },
};

/** Supernatural tint for shrine motes and candle-lit idols, per region. */
const MAGIC_HEX: Record<RegionId, number> = {
  sewers: 0x9fe8d8,
  prison: 0xb8c4ff,
  caves: 0x8ff0ff,
  metropolis: 0xffd88a,
  halls: 0xff7a6a,
};

const DIRS: [number, number][] = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];

function hash(a: number, b: number, c: number, d: number): number {
  let h = (a * 374761393 + b * 668265263 + c * 2246822519 + d * 3266489917) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function seedNum(floor: DungeonFloor): number {
  const s = (floor as { seed?: unknown }).seed;
  return typeof s === 'number' ? s >>> 0 : floor.depth * 7919;
}

/** Special rooms whose purpose is already known: a hoard is kept in a storeroom, a barricade was a guard post. */
const SPECIAL: Partial<Record<RoomRect['kind'], RoomTheme>> = {
  treasure: 'storage',
  shop: 'storage',
  barricade_vault: 'guardpost',
  chasm_vault: 'collapsed',
  secret: 'burial',
  puzzle_vault: 'burial',
  elite_sanctum: 'shrine',
  alchemy: 'shrine',
  library: 'shrine',
  exit: 'shrine',
  boss: 'shrine',
  garden: 'flooded',
};

/** Phase 4 room archetypes → the dressing that sells them (grand halls and caverns keep the regional mix). */
const FEATURE_THEME: Partial<Record<NonNullable<RoomRect['feature']>, RoomTheme>> = {
  collapsed: 'collapsed',
  armory: 'guardpost',
  nest: 'storage',
  ritual: 'ritual',
  sanctuary: 'shrine',
  crypt: 'burial',
  cells: 'cells',
  flooded: 'flooded',
};

const THEMED_KINDS = new Set<RoomRect['kind']>(['standard', 'trap', 'statue', 'timed_arena', 'cursed_vault']);

/** The theme of every room on the floor (room id → theme). Deterministic for a floor seed. */
export function assignRoomThemes(floor: DungeonFloor): Map<number, RoomTheme> {
  const out = new Map<number, RoomTheme>();
  const seed = seedNum(floor);
  const W = floor.width;
  for (const r of floor.rooms) {
    const fixed = SPECIAL[r.kind];
    if (fixed) {
      out.set(r.id, fixed);
      continue;
    }
    // world building: a landmark or a storytelling scene is the room's story; wall clutter would only crowd it
    if (r.landmark || r.story) {
      out.set(r.id, 'plain');
      continue;
    }
    // phase 4 archetypes dress themselves to match what they are
    const byFeature = r.feature ? FEATURE_THEME[r.feature] : undefined;
    if (byFeature) {
      out.set(r.id, byFeature);
      continue;
    }
    if (!THEMED_KINDS.has(r.kind)) {
      out.set(r.id, 'plain');
      continue;
    }
    let water = 0;
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (floor.tiles[y * W + x]?.type === TileType.Water) water++;
    const wetShare = water / (r.w * r.h);
    if (wetShare >= 0.18 && hash(r.x, r.y, seed, 7) < (floor.region === 'sewers' ? 0.85 : 0.5)) {
      out.set(r.id, 'flooded');
      continue;
    }
    const weights = WEIGHTS[floor.region] ?? WEIGHTS.sewers;
    // deeper into a region the place has fallen further: more collapse, fewer intact rooms
    const decay = (((floor.depth - 1) % 5) + 5) % 5 / 4;
    const entries = (Object.entries(weights) as [RoomTheme, number][]).map(([t, w]): [RoomTheme, number] =>
      [t, t === 'collapsed' ? w * (1 + decay * 0.7) : t === 'plain' ? w * (1 - decay * 0.4) : t === 'camp' ? w * (1 + decay * 0.5) : w]);
    // small rooms can't hold a burial chamber or a shrine convincingly
    const small = r.w * r.h < 12;
    const usable = entries.filter(([t]) => !(small && (t === 'burial' || t === 'shrine' || t === 'ritual')));
    const total = usable.reduce((s, [, w]) => s + w, 0);
    let pick = hash(r.x * 3 + r.w, r.y * 5 + r.h, seed, floor.depth) * total;
    let theme: RoomTheme = 'plain';
    for (const [t, w] of usable) {
      pick -= w;
      if (pick <= 0) {
        theme = t;
        break;
      }
    }
    out.set(r.id, theme);
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------------
// Prop kit geometry: a few unit primitives, each instanced once per material class

type GeoKey = 'box' | 'cyl' | 'ball' | 'rock' | 'ring' | 'cone' | 'slab' | 'cask' | 'crate';
type MatKey = 'wood' | 'stone' | 'iron' | 'bone' | 'cloth' | 'wax' | 'dark' | 'clay' | 'glass' | 'glow' | 'timber';

interface Part {
  geo: GeoKey;
  mat: MatKey;
  m: THREE.Matrix4;
  col: THREE.Color;
  idx: number;
  cut?: number[];
}

const GEOS: Record<GeoKey, () => THREE.BufferGeometry> = {
  box: () => new BevelBox(1, 1, 1),
  slab: () => new THREE.BoxGeometry(1, 1, 1),
  cyl: () => new THREE.CylinderGeometry(0.5, 0.5, 1, 12),
  ball: () => new THREE.SphereGeometry(0.5, 12, 8),
  rock: () => new THREE.DodecahedronGeometry(0.5, 0),
  ring: () => new THREE.TorusGeometry(0.5, 0.12, 6, 14),
  cone: () => new THREE.ConeGeometry(0.5, 1, 8),
  // whole props baked into one piece, standing on y = 0 (use with 'timber', which reads their painted shades)
  cask: caskGeometry,
  crate: crateGeometry,
};

const MATS: Record<MatKey, () => THREE.Material> = {
  // Casks and crates are baked from cutBox (already flat-faceted), so omit flatShading to share the
  // instanced vertexColors PBR program with niches and floor pieces.
  timber: () => new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.84, metalness: 0.05 }),
  wood: () => new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86, metalness: 0 }),
  stone: () => new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.93, metalness: 0.02, flatShading: false }),
  iron: () => new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0.7 }),
  bone: () => new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75 }),
  cloth: () => new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }),
  wax: () => new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, emissive: 0x3a2a12, emissiveIntensity: 0.6 }),
  dark: () => new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 }),
  clay: () => new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }),
  // world building: falling water and glassware, and the few things down here that shine by themselves
  glass: () => new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.55, depthWrite: false }),
  glow: () => new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }),
};

const C = {
  wood: 0x6b4a2e,
  woodDark: 0x4a3220,
  woodPale: 0x8a6a48,
  iron: 0x4b4f55,
  rust: 0x6a4632,
  stone: 0x7a7c7e,
  stoneDark: 0x55585c,
  bone: 0xd2c8ad,
  cloth: 0x7d6e52,
  straw: 0x9a8448,
  wax: 0xe9dcc0,
  clay: 0x7c5640,
  niche: 0x24282c,
};

/** Builds parts in a wall-anchored local frame: origin on the wall face at the tile's edge, +z into the room. */
class Kit {
  readonly parts: Part[] = [];
  private base = new THREE.Matrix4();
  private o = new THREE.Object3D();
  idx = 0;
  cut: number[] | undefined;
  constructor(private stoneHex: number) {}

  /** Anchor on the wall face of tile (x,y) whose wall lies in direction (dx,dy). */
  at(x: number, y: number, dx: number, dy: number, idx: number, cut?: number[]): this {
    this.base.makeRotationY(Math.atan2(-dx, -dy)).setPosition(x + dx * 0.5, 0, y + dy * 0.5);
    this.idx = idx;
    this.cut = cut;
    return this;
  }

  /** Anchor at a free point (yaw about y). */
  atPoint(px: number, pz: number, yaw: number, idx: number): this {
    this.base.makeRotationY(yaw).setPosition(px, 0, pz);
    this.idx = idx;
    this.cut = undefined;
    return this;
  }

  put(geo: GeoKey, mat: MatKey, hex: number, p: [number, number, number], s: [number, number, number] | number, r: [number, number, number] = [0, 0, 0], hung = false): void {
    const o = this.o;
    o.position.set(p[0], p[1], p[2]);
    o.rotation.set(r[0], r[1], r[2]);
    if (typeof s === 'number') o.scale.setScalar(s);
    else o.scale.set(s[0], s[1], s[2]);
    o.updateMatrix();
    const m = this.base.clone().multiply(o.matrix);
    this.parts.push({ geo, mat, m, col: new THREE.Color(hex), idx: this.idx, cut: hung ? this.cut : undefined });
  }

  /** World position of a local point (for glows and emitters). */
  world(p: [number, number, number]): THREE.Vector3 {
    return new THREE.Vector3(p[0], p[1], p[2]).applyMatrix4(this.base);
  }

  get stone(): number {
    return this.stoneHex;
  }
}

type Rand = (salt: number) => number;

function tone(hex: number, r: number, spread = 0.2): number {
  return new THREE.Color(hex).multiplyScalar(1 - spread / 2 + r * spread).getHex();
}

// --- storage --------------------------------------------------------------------------------------------------------
function crateStack(k: Kit, r: Rand): void {
  const n = 1 + Math.floor(r(1) * 3);
  let y = 0;
  for (let i = 0; i < n; i++) {
    const s = (i === 0 ? 0.38 : 0.3) + r(2 + i) * 0.06;
    const x = (r(5 + i) - 0.5) * 0.3;
    const hex = tone(i % 2 ? C.woodPale : C.wood, r(9 + i));
    k.put('crate', 'timber', hex, [x, y, 0.06 + s / 2], s, [0, (r(12 + i) - 0.5) * 0.5, 0]);
    y += s * 1.05;
    if (r(20 + i) < 0.35) break;
  }
  if (r(30) < 0.5) {
    // a crate that split open, its lid boards on the floor
    k.put('slab', 'wood', tone(C.woodPale, r(31)), [0.35, 0.012, 0.45], [0.4, 0.02, 0.08], [0, r(32) * 3, 0]);
    k.put('slab', 'wood', tone(C.wood, r(33)), [0.3, 0.012, 0.36], [0.36, 0.02, 0.07], [0, r(34) * 3, 0]);
  }
}

function sacks(k: Kit, r: Rand): void {
  const n = 2 + Math.floor(r(1) * 3);
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 0.2 + (r(2 + i) - 0.5) * 0.06;
    const s = 0.2 + r(6 + i) * 0.06;
    const hex = tone(C.cloth, r(9 + i), 0.3);
    k.put('ball', 'cloth', hex, [x, s * 0.42, 0.14 + r(12 + i) * 0.06], [s, s * 0.85, s * 0.9]);
    k.put('ball', 'cloth', hex, [x, s * 0.88, 0.14 + r(12 + i) * 0.06], [s * 0.35, s * 0.3, s * 0.35]);
  }
  if (r(20) < 0.5) {
    // a slit sack spilling grain
    k.put('ball', 'cloth', C.straw, [0.15, 0.01, 0.38], [0.32, 0.02, 0.2], [0, r(21) * 3, 0]);
  }
}

function barrels(k: Kit, r: Rand): void {
  const n = 1 + Math.floor(r(1) * 2);
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 0.36;
    const hex = tone(C.woodDark, r(2 + i));
    if (i === 1 && r(5) < 0.5) {
      // tipped over, staves sprung
      k.put('cask', 'timber', hex, [x, 0.17, 0.1], 1, [Math.PI / 2, 0, r(6) - 0.5]);
      k.put('slab', 'wood', hex, [x + 0.2, 0.01, 0.55], [0.06, 0.02, 0.36], [0, r(7) * 3, 0]);
      continue;
    }
    k.put('cask', 'timber', hex, [x, 0, 0.2], 1, [0, r(8 + i) * 6, 0]);
  }
  if (r(10) < 0.5) k.put('ring', 'cloth', 0x8a7550, [0.42, 0.02, 0.42], [0.2, 0.2, 0.5], [Math.PI / 2, 0, 0]); // rope coil
}

// --- flooded ----------------------------------------------------------------------------------------------------------
function drainage(k: Kit, r: Rand): void {
  // a rusted outflow pipe through the wall and the green stain beneath it
  k.put('cyl', 'iron', C.rust, [(r(1) - 0.5) * 0.4, 0.34, 0.06], [0.16, 0.18, 0.16], [Math.PI / 2, 0, 0], true);
  k.put('ring', 'iron', 0x5a3a2a, [(r(1) - 0.5) * 0.4, 0.34, 0.15], [0.18, 0.18, 0.3], [0, 0, 0], true);
  k.put('ball', 'cloth', 0x2f4a32, [(r(1) - 0.5) * 0.4, 0.008, 0.2], [0.3, 0.015, 0.22]);
}

function mineral(k: Kit, r: Rand): void {
  // pale calcite crust where the water ran for centuries
  for (let i = 0; i < 4; i++) {
    k.put('rock', 'stone', tone(0xb8b4a6, r(i)), [(r(4 + i) - 0.5) * 0.7, 0.02 + r(8 + i) * 0.35, 0.025], [0.12, 0.06 + r(12 + i) * 0.1, 0.04], [0, 0, r(16 + i)], true);
  }
}

// --- shrine -----------------------------------------------------------------------------------------------------------
function altar(k: Kit, r: Rand, glows: ThemeGlow[], emitters: ThemeEmitter[], magic: number): void {
  const st = k.stone;
  k.put('box', 'stone', tone(st, r(1), 0.1), [0, 0.2, 0.22], [0.72, 0.4, 0.34]);
  k.put('box', 'stone', tone(st, r(2), 0.1) , [0, 0.43, 0.22], [0.84, 0.06, 0.42]);
  k.put('slab', 'cloth', r(3) < 0.5 ? 0x5a2230 : 0x2c3a5a, [0, 0.462, 0.22], [0.26, 0.012, 0.44]);
  k.put('slab', 'cloth', r(3) < 0.5 ? 0x5a2230 : 0x2c3a5a, [0, 0.3, 0.442], [0.26, 0.3, 0.008]);
  // the idol: a weathered, hooded figure on the altar's back edge
  k.put('cyl', 'stone', tone(st, r(4), 0.1), [0, 0.6, 0.1], [0.16, 0.26, 0.14]);
  k.put('ball', 'stone', tone(st, r(5), 0.1), [0, 0.78, 0.1], [0.12, 0.13, 0.12]);
  k.put('cone', 'stone', tone(st, r(6), 0.1), [0, 0.84, 0.09], [0.16, 0.12, 0.15]);
  // offering bowl
  k.put('cyl', 'iron', 0x6a5a3a, [0, 0.49, 0.3], [0.16, 0.04, 0.16]);
  // candles of uneven height, each with a warm halo
  const n = 3 + Math.floor(r(7) * 3);
  for (let i = 0; i < n; i++) {
    const cx = (i / (n - 1) - 0.5) * 0.68 + (r(8 + i) - 0.5) * 0.04;
    const ch = 0.05 + r(14 + i) * 0.1;
    const cz = 0.16 + (i % 2) * 0.14;
    k.put('cyl', 'wax', C.wax, [cx, 0.465 + ch / 2, cz], [0.035, ch, 0.035]);
    const p = k.world([cx, 0.5 + ch, cz]);
    glows.push({ x: p.x, y: p.y, z: p.z, idx: k.idx, color: 0xffb35a, size: 0.55, flick: 0.9 });
  }
  const top = k.world([0, 0.9, 0.12]);
  emitters.push({ kind: 'magic', x: top.x, y: top.y, z: top.z, idx: k.idx, color: magic });
  glows.push({ x: top.x, y: 0.75, z: top.z, idx: k.idx, color: magic, size: 1.1, flick: 0.15 });
  // two worn kneeling stones in front
  for (const sx of [-0.22, 0.22]) k.put('cyl', 'stone', tone(st, r(20), 0.15), [sx, 0.02, 0.62], [0.2, 0.04, 0.16]);
}

function candles(k: Kit, r: Rand, glows: ThemeGlow[]): void {
  const n = 2 + Math.floor(r(1) * 4);
  for (let i = 0; i < n; i++) {
    const cx = (r(2 + i) - 0.5) * 0.6;
    const cz = 0.06 + r(8 + i) * 0.16;
    const ch = 0.04 + r(14 + i) * 0.12;
    k.put('cyl', 'wax', C.wax, [cx, ch / 2, cz], [0.04, ch, 0.04]);
    k.put('cyl', 'wax', C.wax, [cx, 0.003, cz], [0.09, 0.006, 0.09]); // puddled wax
    if (r(20 + i) < 0.7) {
      const p = k.world([cx, ch + 0.03, cz]);
      glows.push({ x: p.x, y: p.y, z: p.z, idx: k.idx, color: 0xffb35a, size: 0.5, flick: 1 });
    }
  }
}

// --- abandoned expedition ---------------------------------------------------------------------------------------------
/** A bedroll left unrolled against the wall, a pack beside it. */
function bedroll(k: Kit, r: Rand): void {
  const yaw = (r(1) - 0.5) * 0.3;
  k.put('slab', 'cloth', tone(0x5d5440, r(2), 0.3), [0, 0.02, 0.3], [0.78, 0.04, 0.34], [0, yaw, 0]);
  k.put('cyl', 'cloth', tone(0x6f6248, r(3), 0.3), [-0.36, 0.07, 0.3], [0.12, 0.34, 0.12], [Math.PI / 2, yaw, 0]); // rolled head end
  // the pack, slumped, straps undone
  k.put('box', 'cloth', tone(0x5a4630, r(4), 0.25), [0.42, 0.13, 0.12], [0.24, 0.26, 0.16], [0.12, (r(5) - 0.5) * 0.6, 0.05]);
  k.put('slab', 'cloth', 0x3f3122, [0.42, 0.27, 0.13], [0.24, 0.02, 0.17], [0.3, 0, 0]);
  if (r(6) < 0.6) {
    // a few loose pages, curling
    for (let i = 0; i < 3; i++) k.put('slab', 'wax', tone(0xcfc3a3, r(7 + i), 0.2), [0.1 + r(10 + i) * 0.4, 0.006, 0.45 + r(13 + i) * 0.12], [0.1, 0.004, 0.13], [0, r(16 + i) * 3, 0]);
  }
}

/** A cold fire ring: stones round a bed of ash and charred sticks. */
function coldFire(k: Kit, r: Rand): void {
  const cz = 0.42;
  k.put('cyl', 'dark', 0x2a2522, [0, 0.006, cz], [0.32, 0.012, 0.32]);
  const n = 7;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r(1);
    k.put('rock', 'stone', tone(C.stoneDark, r(2 + i)), [Math.cos(a) * 0.2, 0.035, cz + Math.sin(a) * 0.2], [0.09, 0.07, 0.08], [r(9 + i), r(12 + i) * 3, 0]);
  }
  for (let i = 0; i < 3; i++) k.put('cyl', 'dark', 0x1c1816, [(r(20 + i) - 0.5) * 0.12, 0.025, cz + (r(23 + i) - 0.5) * 0.12], [0.028, 0.26, 0.028], [Math.PI / 2, r(26 + i) * 3, 0.2]);
  // a dented pot left on its side
  if (r(30) < 0.6) k.put('cyl', 'iron', C.iron, [0.34, 0.07, 0.2], [0.16, 0.14, 0.16], [Math.PI / 2 - 0.2, r(31) * 3, 0]);
}

/** Expedition gear: a snuffed lantern, a planted broken blade, a coil of rope. */
function campGear(k: Kit, r: Rand): void {
  // lantern, glass long gone dark
  k.put('box', 'iron', C.iron, [-0.25, 0.09, 0.14], [0.11, 0.16, 0.11]);
  k.put('cone', 'iron', C.iron, [-0.25, 0.2, 0.14], [0.08, 0.07, 0.08]);
  k.put('ring', 'iron', C.rust, [-0.25, 0.25, 0.14], [0.05, 0.05, 0.05]);
  // a broken sword driven into a crack, the grave-marker of someone's last stand
  if (r(1) < 0.55) {
    k.put('slab', 'iron', 0x8a8e94, [0.18, 0.18, 0.18], [0.05, 0.34, 0.012], [0, 0, (r(2) - 0.5) * 0.25]);
    k.put('slab', 'iron', C.rust, [0.18, 0.36, 0.18], [0.18, 0.03, 0.03], [0, 0, (r(2) - 0.5) * 0.25]);
    k.put('cyl', 'wood', C.woodDark, [0.18, 0.43, 0.18], [0.025, 0.12, 0.025]);
  } else {
    k.put('ring', 'cloth', 0x8a7550, [0.2, 0.02, 0.3], [0.2, 0.2, 0.5], [Math.PI / 2, 0, 0]);
  }
}

// --- ritual chamber ---------------------------------------------------------------------------------------------------
/** A chalk circle on the floor with candle stubs at its points: flat, so it never hides what lies on it. */
function chalkCircle(k: Kit, r: Rand, radius: number, glows: ThemeGlow[], hex: number): void {
  k.put('ring', 'bone', hex, [0, 0.006, 0], [radius, radius, 0.05], [Math.PI / 2, 0, 0]);
  k.put('ring', 'bone', hex, [0, 0.006, 0], [radius * 0.72, radius * 0.72, 0.035], [Math.PI / 2, 0, 0]);
  const n = 5;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r(1);
    const px = Math.cos(a) * radius * 0.5;
    const pz = Math.sin(a) * radius * 0.5;
    // the star's strokes, chalk on stone
    const b = ((i + 2) / n) * Math.PI * 2 + r(1);
    const qx = Math.cos(b) * radius * 0.5;
    const qz = Math.sin(b) * radius * 0.5;
    const len = Math.hypot(qx - px, qz - pz);
    k.put('slab', 'bone', hex, [(px + qx) / 2, 0.005, (pz + qz) / 2], [len, 0.003, 0.025], [0, -Math.atan2(qz - pz, qx - px), 0]);
    // a candle stub at each point, most burnt out
    const ch = 0.03 + r(4 + i) * 0.05;
    k.put('cyl', 'wax', C.wax, [px, ch / 2, pz], [0.035, ch, 0.035]);
    if (r(10 + i) < 0.35) {
      const p = k.world([px, ch + 0.025, pz]);
      glows.push({ x: p.x, y: p.y, z: p.z, idx: k.idx, color: 0xffa94d, size: 0.42, flick: 1 });
    }
  }
}

// --- guard post -------------------------------------------------------------------------------------------------------
function weaponRack(k: Kit, r: Rand): void {
  for (const sx of [-0.3, 0.3]) k.put('box', 'wood', C.woodDark, [sx, 0.32, 0.1], [0.05, 0.64, 0.05]);
  k.put('box', 'wood', C.woodDark, [0, 0.56, 0.1], [0.66, 0.05, 0.05]);
  k.put('box', 'wood', C.woodDark, [0, 0.12, 0.1], [0.66, 0.04, 0.05]);
  const n = 1 + Math.floor(r(1) * 3); // the rest were taken when the post was abandoned
  for (let i = 0; i < n; i++) {
    const x = -0.18 + i * 0.18;
    const lean = (r(2 + i) - 0.5) * 0.12;
    k.put('cyl', 'wood', C.wood, [x, 0.44, 0.13], [0.024, 0.86, 0.024], [0.08, 0, lean]);
    k.put('cone', 'iron', C.iron, [x - lean * 0.45, 0.92, 0.165], [0.045, 0.12, 0.03], [0.08, 0, lean]);
  }
  if (r(9) < 0.6) {
    // a fallen spear
    k.put('cyl', 'wood', C.wood, [0.05, 0.02, 0.5], [0.024, 0.9, 0.024], [0, r(10) * 0.6 - 0.3, Math.PI / 2]);
  }
}

function overturnedTable(k: Kit, r: Rand): void {
  const yaw = (r(1) - 0.5) * 0.5;
  k.put('box', 'wood', tone(C.wood, r(2)), [0, 0.26, 0.3], [0.78, 0.5, 0.05], [0, yaw, 0]);
  for (const sx of [-0.3, 0.3])
    for (const sy of [0.08, 0.44]) k.put('cyl', 'wood', C.woodDark, [sx, sy, 0.12], [0.04, 0.34, 0.04], [Math.PI / 2, 0, 0]);
  // stool on its side and a dented helmet
  k.put('cyl', 'wood', C.woodPale, [0.4, 0.1, 0.58], [0.2, 0.04, 0.2], [Math.PI / 2, r(3), 0]);
  k.put('ball', 'iron', C.iron, [-0.32, 0.05, 0.56], [0.16, 0.13, 0.17], [0.3, r(4) * 3, 0]);
  // dice and a tankard, the last game the guards played
  k.put('slab', 'bone', C.bone, [-0.05, 0.015, 0.6], 0.03, [0, r(5), 0]);
  k.put('slab', 'bone', C.bone, [0.02, 0.015, 0.64], 0.03, [0, r(6), 0]);
  k.put('cyl', 'iron', 0x6a5f50, [0.15, 0.06, 0.52], [0.07, 0.11, 0.07], [Math.PI / 2, 0, r(7)]);
}

function brazier(k: Kit, r: Rand, glows: ThemeGlow[], emitters: ThemeEmitter[], lit: boolean): void {
  const z = 0.3;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    k.put('cyl', 'iron', C.iron, [Math.cos(a) * 0.09, 0.2, z + Math.sin(a) * 0.09], [0.022, 0.42, 0.022], [Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25]);
  }
  k.put('cyl', 'iron', 0x3a3d42, [0, 0.42, z], [0.3, 0.09, 0.3]);
  k.put('ring', 'iron', 0x3a3d42, [0, 0.46, z], [0.3, 0.3, 0.25], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 4; i++) k.put('rock', 'dark', lit ? 0x5a1a08 : 0x2a2420, [(r(1 + i) - 0.5) * 0.14, 0.48, z + (r(5 + i) - 0.5) * 0.14], 0.07);
  const p = k.world([0, 0.52, z]);
  if (lit) {
    glows.push({ x: p.x, y: p.y + 0.05, z: p.z, idx: k.idx, color: 0xff8a2a, size: 1.4, flick: 1 });
    emitters.push({ kind: 'ember', x: p.x, y: p.y, z: p.z, idx: k.idx, color: 0xffa040 });
  } else {
    glows.push({ x: p.x, y: p.y, z: p.z, idx: k.idx, color: 0xa83a10, size: 0.45, flick: 0.4 }); // the last coals
  }
}

// --- collapsed --------------------------------------------------------------------------------------------------------
function rubbleHeap(k: Kit, r: Rand, emitters: ThemeEmitter[]): void {
  const st = k.stone;
  const n = 8 + Math.floor(r(1) * 7);
  for (let i = 0; i < n; i++) {
    const ang = r(2 + i) * Math.PI;
    const d = Math.sqrt(r(30 + i)) * 0.5;
    const s = 0.1 + r(60 + i) * 0.2 * (1 - d);
    k.put('rock', 'stone', tone(st, r(90 + i), 0.3), [Math.cos(ang) * d * 0.9, s * 0.35, 0.05 + Math.sin(ang) * d * 0.75], [s, s * 0.7, s * 0.9], [r(120 + i) * 3, r(150 + i) * 6, 0]);
  }
  if (r(200) < 0.6) {
    // a fallen column drum
    k.put('cyl', 'stone', tone(st, r(201), 0.1), [(r(202) - 0.5) * 0.3, 0.16, 0.48], [0.32, 0.42, 0.32], [Math.PI / 2, 0, r(203) * 3]);
  } else {
    // a ceiling beam that came down and leans against the wall
    k.put('box', 'wood', C.woodDark, [(r(204) - 0.5) * 0.3, 0.45, 0.32], [0.12, 1.0, 0.12], [0.62, 0, (r(205) - 0.5) * 0.4]);
  }
  const p = k.world([0, 1.15, 0.3]);
  emitters.push({ kind: 'dust', x: p.x, y: p.y, z: p.z, idx: k.idx, color: 0xb8ad98 });
}

// --- burial -----------------------------------------------------------------------------------------------------------
function sarcophagus(k: Kit, r: Rand): void {
  const st = k.stone;
  k.put('box', 'stone', tone(st, r(1), 0.1), [0, 0.18, 0.24], [0.9, 0.36, 0.4]);
  k.put('box', 'stone', tone(st, r(1), 0.1), [0, 0.03, 0.24], [0.96, 0.06, 0.46]); // plinth
  const ajar = r(2) < 0.45;
  // lid with a carved effigy; sometimes slid aside by something from within
  k.put('box', 'stone', tone(st, r(3), 0.08), [ajar ? 0.14 : 0, 0.39, ajar ? 0.3 : 0.24], [0.94, 0.07, 0.46], [0, ajar ? 0.22 : 0, 0]);
  k.put('box', 'stone', tone(st, r(4), 0.1), [ajar ? 0.14 : 0, 0.45, ajar ? 0.3 : 0.24], [0.6, 0.05, 0.16], [0, ajar ? 0.22 : 0, 0]);
  k.put('ball', 'stone', tone(st, r(5), 0.1), [(ajar ? 0.14 : 0) - 0.32, 0.47, ajar ? 0.27 : 0.24], [0.1, 0.06, 0.12]);
  if (ajar) k.put('slab', 'dark', C.niche, [-0.2, 0.425, 0.2], [0.5, 0.005, 0.26]);
}

function loculi(k: Kit, r: Rand): void {
  // burial niches cut into the wall, two rows; some still hold a skull
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 2; col++) {
      const x = (col - 0.5) * 0.44;
      const y = 0.36 + row * 0.36;
      // a cut-stone surround (sill and lintel proud of the wall) around a shadowed hollow
      k.put('slab', 'stone', tone(k.stone, r(40 + row * 2 + col), 0.1), [x, y - 0.115, 0.02], [0.42, 0.04, 0.05], [0, 0, 0], true);
      k.put('slab', 'stone', tone(k.stone, r(44 + row * 2 + col), 0.1), [x, y + 0.115, 0.02], [0.42, 0.04, 0.05], [0, 0, 0], true);
      k.put('slab', 'dark', C.niche, [x, y, 0.005], [0.34, 0.19, 0.02], [0, 0, 0], true);
      if (r(row * 2 + col) < 0.6) {
        k.put('ball', 'bone', C.bone, [x + (r(5 + col) - 0.5) * 0.1, y - 0.04, 0.04], [0.08, 0.075, 0.09], [0, 0, 0], true);
        k.put('slab', 'dark', 0x1a1612, [x + (r(5 + col) - 0.5) * 0.1 - 0.018, y - 0.035, 0.082], [0.018, 0.018, 0.005], [0, 0, 0], true);
        k.put('slab', 'dark', 0x1a1612, [x + (r(5 + col) - 0.5) * 0.1 + 0.018, y - 0.035, 0.082], [0.018, 0.018, 0.005], [0, 0, 0], true);
      }
    }
  }
}

function urnsAndBones(k: Kit, r: Rand): void {
  const n = 1 + Math.floor(r(1) * 3);
  for (let i = 0; i < n; i++) {
    const x = (r(2 + i) - 0.5) * 0.6;
    const z = 0.1 + r(6 + i) * 0.1;
    if (r(10 + i) < 0.3) {
      k.put('ball', 'clay', tone(C.clay, r(14 + i)), [x, 0.06, z + 0.1], [0.2, 0.14, 0.17], [0, 0, Math.PI / 2]); // shattered, lying
      k.put('slab', 'clay', tone(C.clay, r(18 + i)), [x + 0.14, 0.008, z + 0.22], [0.08, 0.012, 0.06], [0, r(22 + i) * 3, 0]);
    } else {
      k.put('ball', 'clay', tone(C.clay, r(14 + i)), [x, 0.12, z], [0.2, 0.22, 0.2]);
      k.put('cyl', 'clay', tone(C.clay, r(14 + i)), [x, 0.25, z], [0.1, 0.06, 0.1]);
    }
  }
  // a skull and long bones
  k.put('ball', 'bone', C.bone, [0.2, 0.04, 0.42], [0.08, 0.075, 0.09], [0.3, r(30) * 3, 0]);
  for (let i = 0; i < 3; i++) k.put('cyl', 'bone', tone(C.bone, r(31 + i)), [(r(34 + i) - 0.5) * 0.5, 0.012, 0.32 + r(37 + i) * 0.2], [0.022, 0.24, 0.022], [Math.PI / 2, 0, r(40 + i) * 3]);
}

// --- cells ------------------------------------------------------------------------------------------------------------
function cellCorner(k: Kit, r: Rand): void {
  // a straw pallet, a slop bucket and chains hanging from a ring in the wall
  for (let i = 0; i < 5; i++) k.put('ball', 'cloth', tone(C.straw, r(i), 0.3), [(r(5 + i) - 0.5) * 0.6, 0.02, 0.22 + (r(10 + i) - 0.5) * 0.18], [0.3, 0.05, 0.22], [0, r(15 + i) * 3, 0]);
  if (r(20) < 0.6) {
    k.put('cyl', 'wood', C.woodDark, [0.35, 0.09, 0.12], [0.16, 0.18, 0.16]);
    k.put('ring', 'iron', C.rust, [0.35, 0.17, 0.12], [0.16, 0.16, 0.2], [Math.PI / 2, 0, 0]);
  }
  const cx = (r(21) - 0.5) * 0.3;
  k.put('ring', 'iron', C.rust, [cx, 0.78, 0.03], [0.1, 0.1, 0.2], [0, 0, 0], true);
  for (let i = 0; i < 4; i++) {
    k.put('ring', 'iron', C.iron, [cx, 0.68 - i * 0.075, 0.04], [0.06, 0.09, 0.2], [0, i % 2 ? Math.PI / 2 : 0, 0], true);
  }
  k.put('ring', 'iron', C.iron, [cx + 0.02, 0.36, 0.06], [0.12, 0.12, 0.25], [1.2, 0, 0], true); // the open cuff
}

// --- architecture -------------------------------------------------------------------------------------------------------
function pilaster(k: Kit, h: number): void {
  const st = k.stone;
  k.put('box', 'stone', tone(st, 0.4, 0.1), [0, 0.06, 0.06], [0.36, 0.12, 0.2], [0, 0, 0], true);
  k.put('cyl', 'stone', tone(st, 0.6, 0.1), [0, h / 2, 0.04], [0.24, h - 0.2, 0.24], [0, 0, 0], true);
  k.put('box', 'stone', tone(st, 0.5, 0.1), [0, h - 0.08, 0.06], [0.36, 0.1, 0.2], [0, 0, 0], true);
}

function banner(k: Kit, hex: number, r: Rand): void {
  k.put('cyl', 'wood', C.woodDark, [0, 0.98, 0.04], [0.025, 0.5, 0.025], [0, 0, Math.PI / 2], true);
  const len = 0.5 + r(1) * 0.2;
  k.put('slab', 'cloth', hex, [0, 0.98 - len / 2, 0.035], [0.4, len, 0.012], [0.03, 0, 0], true);
  // a torn, frayed lower edge
  k.put('cone', 'cloth', hex, [-0.1, 0.98 - len - 0.04, 0.035], [0.18, 0.1, 0.012], [Math.PI, 0, 0], true);
  k.put('cone', 'cloth', hex, [0.1, 0.98 - len - 0.02, 0.035], [0.18, 0.06, 0.012], [Math.PI, 0, 0], true);
}

const BANNER_HEX: Record<RegionId, number> = {
  sewers: 0x2f4a3a,
  prison: 0x3a3f4f,
  caves: 0x3a4a5a,
  metropolis: 0x7a5a1a,
  halls: 0x5a1a1a,
};

const STONE_HEX: Record<RegionId, number> = {
  sewers: 0x7a8288,
  prison: 0x737a84,
  caves: 0x7e766c,
  metropolis: 0x8a8478,
  halls: 0x5e4a4c,
};

// ---------------------------------------------------------------------------------------------------------------------

interface Slot {
  x: number;
  y: number;
  dx: number;
  dy: number;
  idx: number;
  wall: number;
}

const DOORISH = new Set<TileType>([
  TileType.DoorClosed,
  TileType.DoorOpen,
  TileType.DoorLocked,
  TileType.BossExitLocked,
  TileType.SealedDoor,
  TileType.VaultGate,
]);
/** Ground a prop may stand at the edge of. Traps count as floor so a prop never gives a hidden trap away. */
const GROUND = new Set<TileType>([
  TileType.Floor,
  TileType.Grass,
  TileType.TrapHidden,
  TileType.TrapRevealed,
  TileType.TrapTriggered,
]);

export function buildRoomThemes(floor: DungeonFloor, walls: readonly WallRef[], force?: Map<number, RoomTheme>): ThemeBuild {
  const W = floor.width;
  const H = floor.height;
  const seed = seedNum(floor);
  const themes = force ?? assignRoomThemes(floor);
  const region = floor.region;
  const kit = new Kit(STONE_HEX[region] ?? STONE_HEX.sewers);
  const glows: ThemeGlow[] = [];
  const emitters: ThemeEmitter[] = [];
  const mist: ThemeBuild['mist'] = [];
  const magic = MAGIC_HEX[region] ?? 0xb8c4ff;
  const ambushRooms = new Set((floor.ambushes ?? []).map((a) => a.roomId));
  const encounterByRoom = new Map((floor.encounters ?? []).map((e) => [e.roomId, e.id]));

  const wallAt = new Map<number, number>();
  walls.forEach((w, i) => wallAt.set(w.y * W + w.x, i));
  const typeAt = (x: number, y: number): TileType | null => (x < 0 || y < 0 || x >= W || y >= H ? null : floor.tiles[y * W + x].type);
  const isWall = (x: number, y: number) => {
    const t = typeAt(x, y);
    return t === TileType.Wall || t === TileType.DoorSecret;
  };
  // tiles gameplay objects stand on: no prop at their edge (a crate against a chest reads as one object)
  const busy = new Set<number>();
  const mark = (x: number, y: number) => busy.add(y * W + x);
  for (const c of floor.chests ?? []) mark(c.x, c.y);
  for (const s of floor.shrines ?? []) mark(s.x, s.y);
  for (const b of floor.barrels ?? []) mark(b.x, b.y);
  if (floor.questNpc) mark(floor.questNpc.x, floor.questNpc.y);
  for (const t of floor.torches ?? []) mark(t.x, t.y);
  mark(floor.entrance.x, floor.entrance.y);
  mark(floor.exit.x, floor.exit.y);

  const nearDoor = (x: number, y: number): boolean => {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (DOORISH.has(typeAt(x + dx, y + dy) as TileType)) return true;
    return false;
  };

  const slotsOf = (r: RoomRect): Slot[] => {
    const out: Slot[] = [];
    for (let y = r.y; y < r.y + r.h; y++) {
      for (let x = r.x; x < r.x + r.w; x++) {
        const t = typeAt(x, y);
        if (t === null || !GROUND.has(t)) continue;
        const idx = y * W + x;
        if (busy.has(idx) || nearDoor(x, y)) continue;
        for (const [dx, dy] of DIRS) {
          if (!isWall(x + dx, y + dy)) continue;
          const wall = wallAt.get((y + dy) * W + (x + dx));
          if (wall === undefined) continue;
          out.push({ x, y, dx, dy, idx, wall });
        }
      }
    }
    return out;
  };

  for (const r of floor.rooms) {
    const theme = themes.get(r.id) ?? 'plain';
    const slots = slotsOf(r);
    const R = (s: Slot, salt: number): Rand => (k) => hash(s.x * 13 + s.dx + 7, s.y * 17 + s.dy + 11, seed + salt, k);
    const used = new Set<number>();
    const take = (s: Slot): boolean => {
      if (used.has(s.idx)) return false;
      used.add(s.idx);
      return true;
    };
    const use = (s: Slot, hung = true) => kit.at(s.x, s.y, s.dx, s.dy, s.idx, hung ? [s.wall] : undefined);
    const area = r.w * r.h;

    // Architecture: important and large rooms get engaged columns along their walls (and banners between them)
    const grand = r.kind === 'boss' || r.kind === 'elite_sanctum' || r.kind === 'exit' || area >= 42;
    if (grand && r.kind !== 'secret') {
      const step = r.kind === 'boss' ? 2 : 3;
      for (const s of slots) {
        const along = s.dx === 0 ? s.x - r.x : s.y - r.y;
        if (along % step !== 1) continue;
        // not in the corners: those already carry the wall's corner pilaster
        if (s.dx === 0 && (s.x === r.x || s.x === r.x + r.w - 1)) continue;
        if (s.dy === 0 && (s.y === r.y || s.y === r.y + r.h - 1)) continue;
        const wh = walls[s.wall]?.h ?? 1.1;
        use(s);
        pilaster(kit, Math.min(1.12, wh));
        used.add(s.idx);
      }
      if (r.kind === 'boss' || region === 'metropolis' || region === 'halls') {
        for (const s of slots) {
          const along = s.dx === 0 ? s.x - r.x : s.y - r.y;
          if (along % 3 !== 2 || used.has(s.idx)) continue;
          if (hash(s.x, s.y, seed, 77) < 0.5) continue;
          use(s);
          banner(kit, BANNER_HEX[region], R(s, 8));
        }
      }
    }

    // The entrance landing: a lit brazier or two for the comfort of the first steps
    if (r.kind === 'entrance') {
      const picks = slots.filter((s) => hash(s.x, s.y, seed, 31) < 0.35).slice(0, 2);
      for (const s of picks) {
        if (!take(s)) continue;
        use(s, false);
        brazier(kit, R(s, 3), glows, emitters, true);
      }
      continue;
    }

    const pick = (rate: number, salt: number) => slots.filter((s) => !used.has(s.idx) && hash(s.x * 3 + s.dx, s.y * 3 + s.dy, seed, salt) < rate);

    switch (theme) {
      case 'storage': {
        for (const s of pick(0.42, 101)) {
          if (!take(s)) continue;
          use(s, false);
          const k = hash(s.x, s.y, seed, 102);
          if (k < 0.4) crateStack(kit, R(s, 1));
          else if (k < 0.7) barrels(kit, R(s, 2));
          else sacks(kit, R(s, 3));
        }
        break;
      }
      case 'flooded': {
        for (const s of pick(0.22, 201)) {
          if (!take(s)) continue;
          use(s);
          if (hash(s.x, s.y, seed, 202) < 0.45) drainage(kit, R(s, 1));
          else mineral(kit, R(s, 2));
        }
        // water runs down from the vault along the walls
        for (const s of pick(0.3, 203)) {
          const wh = walls[s.wall]?.h ?? 1.1;
          emitters.push({ kind: 'drip', x: s.x + s.dx * 0.38, y: wh + 0.05, z: s.y + s.dy * 0.38, idx: s.idx, color: 0xa8c8d8 });
        }
        for (let y = r.y; y < r.y + r.h; y++) {
          for (let x = r.x; x < r.x + r.w; x++) {
            const t = typeAt(x, y);
            if (t === null || t === TileType.Wall || t === TileType.Void || t === TileType.Chasm) continue;
            if (hash(x, y, seed, 204) < 0.45) mist.push({ x: x + (hash(x, y, seed, 205) - 0.5) * 0.4, z: y + (hash(x, y, seed, 206) - 0.5) * 0.4, idx: y * W + x, scale: 1.7 + hash(x, y, seed, 207) * 0.9 });
          }
        }
        break;
      }
      case 'shrine': {
        // the altar stands against the middle of the longest wall
        const mids = slots
          .filter((s) => !used.has(s.idx))
          .map((s) => {
            const along = s.dx === 0 ? s.x - (r.x + (r.w - 1) / 2) : s.y - (r.y + (r.h - 1) / 2);
            const len = s.dx === 0 ? r.w : r.h;
            return { s, score: Math.abs(along) - len * 0.5 };
          })
          .sort((a, b) => a.score - b.score);
        if (mids.length) {
          const s = mids[0].s;
          take(s);
          use(s, false);
          altar(kit, R(s, 1), glows, emitters, magic);
        }
        for (const s of pick(0.2, 301)) {
          if (!take(s)) continue;
          use(s, false);
          candles(kit, R(s, 2), glows);
        }
        break;
      }
      case 'guardpost': {
        let n = 0;
        for (const s of pick(0.3, 401)) {
          if (!take(s)) continue;
          use(s, false);
          const k = n++ % 3;
          if (k === 0) weaponRack(kit, R(s, 1));
          else if (k === 1) overturnedTable(kit, R(s, 2));
          else brazier(kit, R(s, 3), glows, emitters, hash(s.x, s.y, seed, 402) < 0.4);
        }
        break;
      }
      case 'collapsed': {
        const heaps = pick(0.24, 501);
        heaps.slice(0, Math.max(1, Math.floor(area / 14))).forEach((s) => {
          if (!take(s)) return;
          use(s, false);
          rubbleHeap(kit, R(s, 1), emitters);
        });
        break;
      }
      case 'burial': {
        let n = 0;
        for (const s of pick(0.36, 601)) {
          if (!take(s)) continue;
          const k = n++ % 3;
          if (k === 0) {
            use(s, false);
            sarcophagus(kit, R(s, 1));
          } else if (k === 1) {
            use(s);
            loculi(kit, R(s, 2));
            use(s, false);
            urnsAndBones(kit, R(s, 3));
          } else {
            use(s, false);
            candles(kit, R(s, 4), glows);
          }
        }
        break;
      }
      case 'cells': {
        for (const s of pick(0.26, 701)) {
          if (!take(s)) continue;
          use(s);
          cellCorner(kit, R(s, 1));
        }
        break;
      }
      case 'camp': {
        // one expedition, laid out along a wall: bedroll, the cold fire, their gear
        const spots = pick(0.5, 1001).slice(0, 3);
        spots.forEach((s, i) => {
          if (!take(s)) return;
          use(s, false);
          if (i === 0) bedroll(kit, R(s, 1));
          else if (i === 1) coldFire(kit, R(s, 2));
          else campGear(kit, R(s, 3));
        });
        break;
      }
      case 'ritual': {
        // the circle on the floor in the middle of the room, candles and bones along the walls
        const cx = Math.round(r.x + (r.w - 1) / 2);
        const cy = Math.round(r.y + (r.h - 1) / 2);
        const t = typeAt(cx, cy);
        if (t !== null && GROUND.has(t)) {
          kit.atPoint(r.x + (r.w - 1) / 2, r.y + (r.h - 1) / 2, hash(cx, cy, seed, 1101) * Math.PI, cy * W + cx);
          const radius = Math.min(1.25, Math.max(0.7, Math.min(r.w, r.h) * 0.3));
          chalkCircle(kit, (k) => hash(cx, cy, seed + 1102, k), radius, glows, region === 'halls' ? 0x9a4a3c : 0xd8d2c2);
          emitters.push({ kind: 'magic', x: cx, y: 0.3, z: cy, idx: cy * W + cx, color: magic });
        }
        let n = 0;
        for (const s of pick(0.22, 1103)) {
          if (!take(s)) continue;
          use(s, false);
          if (n++ % 2 === 0) candles(kit, R(s, 4), glows);
          else urnsAndBones(kit, R(s, 5));
        }
        break;
      }
      default:
        break;
    }

    // Visual tells for ambush rooms and set-piece encounters
    if (ambushRooms.has(r.id)) {
      let placed = 0;
      for (const s of pick(0.35, 930)) {
        if (placed >= 2) break;
        if (!take(s)) continue;
        use(s, false);
        if (placed % 2 === 0) urnsAndBones(kit, R(s, 91));
        else rubbleHeap(kit, R(s, 92), emitters);
        placed++;
      }
    }
    const encId = encounterByRoom.get(r.id);
    if (encId) {
      for (const s of pick(0.5, 940)) {
        if (!take(s)) continue;
        use(s, false);
        if (encId === 'shield_wall' || encId === 'war_band' || encId === 'stone_guard') {
          weaponRack(kit, R(s, 93));
        } else if (encId === 'crypt_court' || encId === 'ember_choir') {
          candles(kit, R(s, 94), glows);
        } else {
          urnsAndBones(kit, R(s, 95));
        }
        break;
      }
    }
    if (r.kind === 'puzzle_vault') {
      for (const p of floor.puzzles ?? []) {
        if (p.roomId !== r.id) continue;
        const pts: [number | undefined, number | undefined][] = [
          [p.leverX, p.leverY],
          [p.plateX, p.plateY],
          [p.gateX, p.gateY],
        ];
        for (const [px, py] of pts) {
          if (px === undefined || py === undefined || px < 0 || py < 0 || px >= W || py >= H) continue;
          emitters.push({ kind: 'magic', x: px, y: 0.35, z: py, idx: py * W + px, color: magic });
        }
      }
    }
  }

  // Corridor landmarks: sparse wall-anchored accents along hallways (never near doorways or busy tiles)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = y * W + x;
      const cell = floor.tiles[idx];
      if (!cell || cell.roomId !== -1 || !GROUND.has(cell.type) || busy.has(idx) || nearDoor(x, y)) continue;
      if (hash(x, y, seed, 811) >= 0.08) continue;
      for (const [dx, dy] of DIRS) {
        if (!isWall(x + dx, y + dy)) continue;
        const wall = wallAt.get((y + dy) * W + (x + dx));
        if (wall === undefined) continue;
        const R: Rand = (k) => hash(x * 13 + dx + 7, y * 17 + dy + 11, seed + 813, k);
        const roll = hash(x, y, seed, 812);
        kit.at(x, y, dx, dy, idx, [wall]);
        if ((region === 'sewers' || region === 'prison') && roll < 0.5) {
          drainage(kit, R);
        } else if (region === 'caves' && roll < 0.5) {
          mineral(kit, R);
        } else if ((region === 'metropolis' || region === 'halls') && roll < 0.35) {
          candles(kit, R, glows);
        } else {
          const wh = walls[wall]?.h ?? 1.1;
          pilaster(kit, Math.min(1.08, wh));
        }
        break;
      }
    }
  }

  // Cracked flagstones and displaced stones over the whole floor (corridors too), most where a room fell in
  const roomTheme = (idx: number): RoomTheme => {
    const rid = floor.tiles[idx]?.roomId;
    return rid === undefined || rid < 0 ? 'plain' : (themes.get(rid) ?? 'plain');
  };
  const cracks: DetailItem[] = [];
  const o = new THREE.Object3D();
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const t = typeAt(x, y);
      if (t === null || !GROUND.has(t)) continue;
      const idx = y * W + x;
      const th = roomTheme(idx);
      const rate = th === 'collapsed' ? 0.5 : th === 'shrine' ? 0.04 : 0.13;
      if (hash(x, y, seed, 901) < rate) {
        o.position.set(x + (hash(x, y, seed, 902) - 0.5) * 0.3, 0.003, y + (hash(x, y, seed, 903) - 0.5) * 0.3);
        o.rotation.set(-Math.PI / 2, 0, hash(x, y, seed, 904) * 6.28);
        const s = 0.55 + hash(x, y, seed, 905) * 0.5;
        o.scale.set(s, s, 1);
        o.updateMatrix();
        cracks.push({ idx, m: o.matrix.clone() });
      }
      if (hash(x, y, seed, 910) < (th === 'collapsed' ? 0.25 : 0.05) && !nearDoor(x, y) && !busy.has(idx)) {
        // a flagstone lifted at one edge (by roots, frost or something below)
        const ex = (hash(x, y, seed, 911) - 0.5) * 0.6;
        const ez = (hash(x, y, seed, 912) - 0.5) * 0.6;
        kit.atPoint(x + ex, y + ez, hash(x, y, seed, 913) * 6.28, idx);
        kit.put('slab', 'stone', tone(new THREE.Color(kit.stone).multiplyScalar(0.62).getHex(), hash(x, y, seed, 914), 0.25), [0, 0.006, 0], [0.26, 0.03, 0.2], [0.07, 0, 0.04]);
        if (th === 'collapsed') kit.put('rock', 'stone', tone(kit.stone, hash(x, y, seed, 915), 0.25), [0.16, 0.03, 0.05], 0.08);
      }
    }
  }

  // World building: storytelling scenes and the floor's landmark, on the same instanced kit
  buildStoryParts(kit, floor);
  buildLandmarkParts(kit, floor, glows, emitters, mist);

  // Batch parts into one InstancedMesh per geometry + material class
  const groups = new Map<string, Part[]>();
  for (const p of kit.parts) {
    const key = `${p.geo}|${p.mat}`;
    let g = groups.get(key);
    if (!g) groups.set(key, (g = []));
    g.push(p);
  }
  const insts: DetailInst[] = [];
  const hidden = new THREE.Matrix4().makeScale(0.0001, 0.0001, 0.0001).setPosition(0, -10, 0);
  for (const [key, parts] of groups) {
    const [geo, mat] = key.split('|') as [GeoKey, MatKey];
    const inst = new CompactInstancedMesh(GEOS[geo](), MATS[mat](), parts.length);
    // Only larger solid furniture casts directional shadows; tiny bones/balls/candles/rings skip the shadow pass.
    inst.castShadow = (geo === 'box' || geo === 'crate' || geo === 'cask') && mat !== 'wax' && mat !== 'glass' && mat !== 'glow';
    inst.receiveShadow = true;
    inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    inst.name = `theme:${key}`;
    const items: DetailItem[] = parts.map((p, i) => {
      inst.setMatrixAt(i, hidden);
      inst.setColorAt(i, p.col);
      return { idx: p.idx, m: p.m, cut: p.cut, col: p.col };
    });
    insts.push({ inst, items });
  }
  if (cracks.length) {
    const g = new THREE.PlaneGeometry(1, 1);
    const tex = crackTexture();
    const mat = new THREE.MeshStandardMaterial({
      color: 0x0c0d0e,
      ...(tex ? { alphaMap: tex } : {}),
      transparent: true,
      opacity: tex ? 0.7 : 0,
      roughness: 1,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const inst = new CompactInstancedMesh(g, mat, cracks.length);
    inst.name = 'theme:cracks';
    inst.receiveShadow = true;
    inst.renderOrder = 1;
    inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    cracks.forEach((_, i) => inst.setMatrixAt(i, hidden));
    insts.push({ inst, items: cracks });
  }

  return { themes, insts, emitters, glows, mist };
}

let crackTex: THREE.CanvasTexture | null | undefined;
/** Branching hairline cracks (white on black: alphaMap reads the green channel). */
function crackTexture(): THREE.CanvasTexture | null {
  if (crackTex !== undefined) return crackTex;
  crackTex = null;
  if (typeof document === 'undefined') return null;
  try {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    if (!g || typeof g.fillRect !== 'function') return null;
    g.fillStyle = '#000';
    g.fillRect(0, 0, 128, 128);
    g.strokeStyle = '#fff';
    g.lineCap = 'round';
    let s = 12345;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const branch = (x: number, y: number, a: number, len: number, w: number, depth: number) => {
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x, y);
      for (let i = 0; i < len; i++) {
        a += (rnd() - 0.5) * 0.9;
        x += Math.cos(a) * 4;
        y += Math.sin(a) * 4;
        g.lineTo(x, y);
        if (depth < 2 && rnd() < 0.08) {
          g.stroke();
          branch(x, y, a + (rnd() < 0.5 ? 0.9 : -0.9), len * 0.4, w * 0.6, depth + 1);
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(x, y);
        }
      }
      g.stroke();
    };
    branch(20, 64, -0.1, 24, 2.2, 0);
    branch(64, 30, 1.6, 14, 1.6, 1);
    crackTex = new THREE.CanvasTexture(c);
  } catch {
    crackTex = null;
  }
  return crackTex;
}
