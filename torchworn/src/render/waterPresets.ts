import * as THREE from 'three';
import { TileType, type DungeonFloor, type RoomRect } from '../core/types';
import type { RoomTheme } from './roomThemes';

/**
 * What kind of water lies in a pool. Every preset runs through the same shader (waterMaterial.ts): the table is
 * uploaded once as uniform arrays and each pool carries its preset's number in the shore field, so a clear spring and
 * a stagnant crypt pool on one floor still share one material and one draw call.
 */
export type WaterPresetId = 'sewer' | 'crypt' | 'spring' | 'flooded' | 'deep' | 'corrupt';

export interface WaterPreset {
  label: string;
  /** colour of the water body once light has been absorbed (linear albedo: keep it dark) */
  deep: number;
  /** silt, algae or scum drifting on the surface, and how much of the surface it covers (0..1) */
  film: number;
  filmCover: number;
  /** absorption per tile of depth: how fast the bed disappears */
  turbidity: number;
  /** the least the body ever covers the bed, even at the very edge (0 clear .. 1 opaque) */
  opacity: number;
  /** ripple steepness and how fast the layers travel */
  wave: number;
  speed: number;
  roughness: number;
  /** light patterns on a shallow bed */
  caustics: number;
  /** strength of mirrored surroundings and torch glints */
  sheen: number;
  /** broken pale line where the water laps stone */
  foam: number;
  /** faint inner light; zero for every ordinary water */
  glow: number;
  glowColor: number;
  /** ambient events near the hero, per second: drops from the vault, and gas bubbling up */
  drips: number;
  bubbles: number;
  /** droplets thrown up by splashes */
  splash: number;
}

export const WATER_PRESET_IDS: readonly WaterPresetId[] = ['sewer', 'crypt', 'spring', 'flooded', 'deep', 'corrupt'];

export const WATER_PRESETS: Record<WaterPresetId, WaterPreset> = {
  sewer: {
    label: 'Murky sewer water', deep: 0x1c3a2f, film: 0x3b4028, filmCover: 0.42, turbidity: 6.5, opacity: 0.4,
    wave: 0.62, speed: 0.75, roughness: 0.24, caustics: 0.1, sheen: 0.8, foam: 0.5, glow: 0, glowColor: 0,
    drips: 0.35, bubbles: 0.3, splash: 0x66766a,
  },
  crypt: {
    label: 'Stagnant crypt water', deep: 0x16282d, film: 0x34372f, filmCover: 0.55, turbidity: 8, opacity: 0.5,
    wave: 0.3, speed: 0.35, roughness: 0.18, caustics: 0, sheen: 1, foam: 0.12, glow: 0, glowColor: 0,
    drips: 0.22, bubbles: 0.08, splash: 0x5f6a6c,
  },
  spring: {
    label: 'Clear underground spring', deep: 0x15454f, film: 0x000000, filmCover: 0, turbidity: 2.4, opacity: 0.1,
    wave: 0.8, speed: 1, roughness: 0.14, caustics: 0.7, sheen: 0.9, foam: 0.45, glow: 0, glowColor: 0,
    drips: 0.3, bubbles: 0.05, splash: 0x93adb2,
  },
  flooded: {
    label: 'Flooded chamber', deep: 0x22393a, film: 0x37342a, filmCover: 0.24, turbidity: 5, opacity: 0.3,
    wave: 0.7, speed: 0.8, roughness: 0.2, caustics: 0.18, sheen: 0.9, foam: 0.4, glow: 0, glowColor: 0,
    drips: 0.75, bubbles: 0.1, splash: 0x76837f,
  },
  deep: {
    label: 'Deep subterranean pool', deep: 0x0a2739, film: 0x000000, filmCover: 0, turbidity: 4.6, opacity: 0.25,
    wave: 0.5, speed: 0.5, roughness: 0.12, caustics: 0.22, sheen: 1.15, foam: 0.25, glow: 0, glowColor: 0,
    drips: 0.3, bubbles: 0.03, splash: 0x7690a0,
  },
  corrupt: {
    label: 'Corrupted water', deep: 0x2b1842, film: 0x33203a, filmCover: 0.34, turbidity: 7.5, opacity: 0.5,
    wave: 0.75, speed: 0.55, roughness: 0.22, caustics: 0, sheen: 0.9, foam: 0.2, glow: 0.055, glowColor: 0x6a3f9a,
    drips: 0.15, bubbles: 0.6, splash: 0x7a6690,
  },
};

/** Pools at least this big, in the regions that have them, are bottomless rather than knee-deep. */
const DEEP_POOL_TILES = 26;

/** Pick the water for one pool from where it lies. */
export function choosePreset(floor: Pick<DungeonFloor, 'region' | 'modifier' | 'eclipse'>, size: number, room?: Pick<RoomRect, 'kind' | 'feature'>, theme?: RoomTheme): WaterPresetId {
  if (floor.eclipse || floor.region === 'halls') return 'corrupt';
  if (theme === 'ritual' || room?.feature === 'ritual' || room?.kind === 'cursed_vault') return 'corrupt';
  if (room?.kind === 'garden' || room?.feature === 'sanctuary') return 'spring';
  if (theme === 'burial' || room?.feature === 'crypt') return 'crypt';
  if (floor.modifier === 'flooded' || room?.feature === 'flooded') return 'flooded';
  if (floor.region === 'sewers') return 'sewer';
  if (size >= DEEP_POOL_TILES) return 'deep';
  if (floor.region === 'prison') return 'crypt';
  if (floor.region === 'caves') return 'spring';
  return 'deep';
}

/**
 * The preset number of every tile in `wet`, 255 elsewhere. Tiles that touch, corners included, are one pool with one
 * preset, so the look never changes in the middle of a body of water.
 */
export function assignWaterPresets(floor: DungeonFloor, wet: (idx: number) => boolean, themes?: ReadonlyMap<number, RoomTheme>): Uint8Array {
  const { width: W, height: H, tiles } = floor;
  const out = new Uint8Array(W * H).fill(255);
  const stack: number[] = [];
  const pool: number[] = [];
  for (let start = 0; start < tiles.length; start++) {
    if (out[start] !== 255 || !wet(start)) continue;
    pool.length = 0;
    stack.push(start);
    out[start] = 254;
    const votes = new Map<number, number>();
    while (stack.length) {
      const i = stack.pop()!;
      pool.push(i);
      const roomId = tiles[i].roomId;
      if (roomId >= 0) votes.set(roomId, (votes.get(roomId) ?? 0) + 1);
      const x = i % W, y = (i / W) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const j = ny * W + nx;
        if (out[j] !== 255 || !wet(j)) continue;
        out[j] = 254;
        stack.push(j);
      }
    }
    let home = -1, best = 0;
    for (const [id, n] of votes) if (n > best) { best = n; home = id; }
    const room = home >= 0 ? floor.rooms.find((r) => r.id === home) : undefined;
    const id = WATER_PRESET_IDS.indexOf(choosePreset(floor, pool.length, room, themes?.get(home)));
    for (const i of pool) out[i] = id;
  }
  return out;
}

/** Solid scenery that can stand in a pool: the water closes round its foot instead of leaving a dry slab under it. */
const STANDS_IN_WATER = new Set<TileType>([TileType.Statue, TileType.Pillar, TileType.Crystal, TileType.Mirror]);

/**
 * Whether the prop on this tile is seen to stand in water: water on two sides or more and no dry ground beside it.
 * `known` gives the type this viewer last saw on a tile, or -1.
 */
export function standsInWater(known: (x: number, y: number) => number, x: number, y: number): boolean {
  if (!STANDS_IN_WATER.has(known(x, y))) return false;
  let water = 0;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const t = known(x + dx, y + dy);
    if (t === TileType.Water) water++;
    else if (t >= 0 && t !== TileType.Wall && t !== TileType.DoorSecret && !STANDS_IN_WATER.has(t)) return false;
  }
  return water >= 2;
}

/** The preset table as uniform arrays: (deep, turbidity) (film, cover) (wave, speed, rough, caustics) (opacity, sheen, foam, glow) glow colour. */
export function presetUniforms(): Record<'uWpDeep' | 'uWpFilm' | 'uWpMotion' | 'uWpLook', { value: THREE.Vector4[] }> & { uWpGlow: { value: THREE.Vector3[] } } {
  const c = new THREE.Color();
  const list = WATER_PRESET_IDS.map((id) => WATER_PRESETS[id]);
  return {
    uWpDeep: { value: list.map((p) => { c.setHex(p.deep); return new THREE.Vector4(c.r, c.g, c.b, p.turbidity); }) },
    uWpFilm: { value: list.map((p) => { c.setHex(p.film); return new THREE.Vector4(c.r, c.g, c.b, p.filmCover); }) },
    uWpMotion: { value: list.map((p) => new THREE.Vector4(p.wave, p.speed, p.roughness, p.caustics)) },
    uWpLook: { value: list.map((p) => new THREE.Vector4(p.opacity, p.sheen, p.foam, p.glow)) },
    uWpGlow: { value: list.map((p) => { c.setHex(p.glowColor); return new THREE.Vector3(c.r, c.g, c.b); }) },
  };
}
