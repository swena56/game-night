import * as THREE from 'three';

/**
 * The shore field: a small floor-wide texture that tells the water (and the stone beside it) how far the nearest bank
 * is. Adjacent water tiles have no edge between them in it, so a pool is shaded as one body and nothing in the shader
 * knows where a tile ends. It is baked from what this viewer has SEEN, never from the live floor: an unseen neighbour
 * counts as open water, whatever it really is, so a shoreline can't give away hidden ground.
 *
 *   R  signed distance to the nearest edge of any kind (positive in water, negative on dry ground)
 *   G  the same, to walkable ground only: pools shelve up toward ground but stay deep against a wall
 *   B  1 on walls, for the mirrored masonry
 *   A  the pool's preset
 */
export const FIELD_RES = 4;
export const FIELD_BIAS = 0.75;
export const FIELD_SPAN = 3;
const REACH = 3;

/** What a tile is to the water: unknown, dry ground, something solid, a wall, or water. */
export enum Shore { Unknown = 0, Ground = 1, Solid = 2, Wall = 3, Water = 4 }

export interface WaterField {
  width: number;
  height: number;
  kinds: Uint8Array;
  presets: Uint8Array;
  data: Uint8Array;
  texture: THREE.DataTexture;
  baked: boolean;
}

export function createWaterField(width: number, height: number): WaterField {
  const w = width * FIELD_RES, h = height * FIELD_RES;
  const data = new Uint8Array(w * h * 4);
  const texture = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.UnsignedByteType);
  texture.magFilter = texture.minFilter = THREE.LinearFilter;
  texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.generateMipmaps = false;
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;
  return { width, height, kinds: new Uint8Array(width * height), presets: new Uint8Array(width * height).fill(255), data, texture, baked: false };
}

const encode = (d: number) => Math.max(0, Math.min(255, Math.round(((d + FIELD_BIAS) / FIELD_SPAN) * 255)));
/** Distance from a point to the unit tile centred on (tx, ty). */
const tileDistance = (px: number, pz: number, tx: number, ty: number) =>
  Math.hypot(Math.max(0, Math.abs(px - tx) - 0.5), Math.max(0, Math.abs(pz - ty) - 0.5));

/** Rebake if the known shoreline changed; true when it did. `kindOf` is asked once per tile. */
export function updateWaterField(field: WaterField, kindOf: (idx: number) => Shore, presets: Uint8Array): boolean {
  const { width: W, height: H, kinds, data } = field;
  let changed = !field.baked;
  for (let i = 0; i < kinds.length; i++) {
    const k = kindOf(i);
    if (kinds[i] !== k) { kinds[i] = k; changed = true; }
    if (field.presets[i] !== presets[i]) { field.presets[i] = presets[i]; changed = true; }
  }
  if (!changed) return false;
  field.baked = true;
  const land: number[] = []; // x, y, kind
  const wet: number[] = []; // x, y, preset
  const row = W * FIELD_RES * 4;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const kind = kinds[y * W + x];
    land.length = wet.length = 0;
    let near = kind === Shore.Water;
    for (let dy = -1; !near && dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < W && ny < H && kinds[ny * W + nx] === Shore.Water) near = true;
    }
    const isWall = kind === Shore.Wall ? 255 : 0;
    const asLand = kind === Shore.Ground || kind === Shore.Solid || kind === Shore.Wall;
    if (near) {
      for (let dy = -REACH; dy <= REACH; dy++) for (let dx = -REACH; dx <= REACH; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const j = ny * W + nx, k = kinds[j];
        if (k === Shore.Water) { if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) wet.push(nx, ny, field.presets[j]); }
        else if (k !== Shore.Unknown) land.push(nx, ny, k);
      }
    }
    for (let sy = 0; sy < FIELD_RES; sy++) for (let sx = 0; sx < FIELD_RES; sx++) {
      const o = (y * FIELD_RES + sy) * row + (x * FIELD_RES + sx) * 4;
      if (!near) {
        // out of reach of any water: dry, and an unknown tile is nothing at all
        data[o] = data[o + 1] = 0;
        data[o + 2] = isWall;
        data[o + 3] = 0;
        continue;
      }
      const px = x - 0.5 + (sx + 0.5) / FIELD_RES, pz = y - 0.5 + (sy + 0.5) / FIELD_RES;
      let toWater = Infinity, preset = 0;
      for (let k = 0; k < wet.length; k += 3) {
        const d = tileDistance(px, pz, wet[k], wet[k + 1]);
        if (d < toWater) { toWater = d; preset = wet[k + 2]; }
      }
      let edge = FIELD_SPAN - FIELD_BIAS, ground = edge;
      for (let k = 0; k < land.length; k += 3) {
        const d = tileDistance(px, pz, land[k], land[k + 1]);
        if (d < edge) edge = d;
        if (land[k + 2] === Shore.Ground && d < ground) ground = d;
      }
      if (asLand) edge = -toWater;
      if (kind === Shore.Ground) ground = -toWater;
      data[o] = encode(edge);
      data[o + 1] = encode(ground);
      data[o + 2] = isWall;
      data[o + 3] = Math.round(((Math.min(7, preset) + 0.5) / 8) * 255);
    }
  }
  field.texture.needsUpdate = true;
  return true;
}

/** Decode one texel (tests, debugging): edge and ground distance in tiles, wall flag, preset number. */
export function readWaterField(field: WaterField, x: number, z: number): { edge: number; ground: number; wall: boolean; preset: number } {
  const tx = Math.max(0, Math.min(field.width * FIELD_RES - 1, Math.floor((x + 0.5) * FIELD_RES)));
  const ty = Math.max(0, Math.min(field.height * FIELD_RES - 1, Math.floor((z + 0.5) * FIELD_RES)));
  const o = (ty * field.width * FIELD_RES + tx) * 4;
  const d = (v: number) => (v / 255) * FIELD_SPAN - FIELD_BIAS;
  return { edge: d(field.data[o]), ground: d(field.data[o + 1]), wall: field.data[o + 2] > 127, preset: Math.floor((field.data[o + 3] / 255) * 8) };
}
