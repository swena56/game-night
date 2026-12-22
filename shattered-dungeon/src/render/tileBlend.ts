import * as THREE from 'three';

/**
 * Phase 7: per-tile effects used to show hard square boundaries (each floor/water tile carried one flat instance
 * colour for visible / remembered / torch light, so light pools and fog-of-war stepped tile by tile). Light now lives
 * in a floor-sized lightmap texel-per-tile, sampled with bilinear filtering by world position, so it blends smoothly
 * across neighbouring tiles. Pure helpers here are unit-tested headlessly.
 */

/** Light is stored at half scale so values up to 2.0 (torch-warmed tiles) fit in 8 bits. */
export const TILE_LIGHT_SCALE = 2.0;

export interface TileLightmap {
  width: number;
  height: number;
  data: Uint8Array;
  /** 1 where a tile wrote light this frame (others are filled from neighbours) */
  set: Uint8Array;
  texture: THREE.DataTexture;
}

export function createTileLightmap(width: number, height: number): TileLightmap {
  const data = new Uint8Array(width * height * 4);
  const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.UnsignedByteType);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;
  return { width, height, data, set: new Uint8Array(width * height), texture };
}

export function clearTileLightmap(lm: TileLightmap): void {
  lm.set.fill(0);
}

export function writeTileLight(lm: TileLightmap, idx: number, c: THREE.Color, waterDepth = 0): void {
  const o = idx * 4;
  lm.data[o] = Math.max(0, Math.min(255, Math.round((c.r / TILE_LIGHT_SCALE) * 255)));
  lm.data[o + 1] = Math.max(0, Math.min(255, Math.round((c.g / TILE_LIGHT_SCALE) * 255)));
  lm.data[o + 2] = Math.max(0, Math.min(255, Math.round((c.b / TILE_LIGHT_SCALE) * 255)));
  // Alpha carries last-seen water depth; RGB remains the linear light map.
  lm.data[o + 3] = Math.round(Math.max(0, Math.min(1, waterDepth)) * 255);
  lm.set[idx] = 1;
}

/**
 * Texels with no floor (walls, unexplored) take the average of their lit 8-neighbours, so bilinear sampling at a
 * room's edge doesn't fade the floor toward black along every wall (that would darken the dungeon globally).
 */
export function finishTileLightmap(lm: TileLightmap): void {
  const { width: w, height: h, data, set } = lm;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (set[i]) continue;
      let r = 0, g = 0, b = 0, a = 0, n = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const j = ny * w + nx;
          if (!set[j]) continue;
          r += data[j * 4];
          g += data[j * 4 + 1];
          b += data[j * 4 + 2];
          a += data[j * 4 + 3];
          n++;
        }
      }
      const o = i * 4;
      if (n > 0) {
        data[o] = Math.round(r / n);
        data[o + 1] = Math.round(g / n);
        data[o + 2] = Math.round(b / n);
        data[o + 3] = Math.round(a / n);
      } else {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      }
    }
  }
  lm.texture.needsUpdate = true;
}

/** Read back the decoded light of one texel (tests / debugging). */
export function readTileLight(lm: TileLightmap, idx: number): [number, number, number] {
  const o = idx * 4;
  const k = TILE_LIGHT_SCALE / 255;
  return [lm.data[o] * k, lm.data[o + 1] * k, lm.data[o + 2] * k];
}

/**
 * Patch a lit, instanced material so its diffuse colour is multiplied by the tile lightmap sampled at the fragment's
 * world XZ (tile centres sit on texel centres, so light interpolates across tile borders instead of stepping).
 */
export function applyTileLightmap(mat: THREE.Material, uniforms: { uTileLight: { value: THREE.Texture | null }; uTileSize: { value: THREE.Vector2 } },
  wallOcclusion?: { uWallOcclusion: { value: THREE.Texture | null }; uWallOcclusionStrength: { value: number } }): void {
  mat.userData.tileLight = true;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTileLight = uniforms.uTileLight;
    shader.uniforms.uTileSize = uniforms.uTileSize;
    if (wallOcclusion) {
      shader.uniforms.uWallOcclusion = wallOcclusion.uWallOcclusion;
      shader.uniforms.uWallOcclusionStrength = wallOcclusion.uWallOcclusionStrength;
    }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform vec2 uTileSize;\nvarying vec2 vTileUv;')
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        {
          vec4 tlw = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            tlw = instanceMatrix * tlw;
          #endif
          tlw = modelMatrix * tlw;
          vTileUv = (tlw.xz + 0.5) / uTileSize;
        }`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D uTileLight;\nvarying vec2 vTileUv;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>\n  diffuseColor.rgb *= texture2D(uTileLight, vTileUv).rgb * ${TILE_LIGHT_SCALE.toFixed(1)};`
      );
    if (wallOcclusion) {
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          uniform sampler2D uWallOcclusion;
          uniform float uWallOcclusionStrength;
          uniform vec2 uTileSize;`)
        .replace('#include <aomap_fragment>', `#include <aomap_fragment>
          if (uWallOcclusionStrength > 0.0) {
            vec2 wallAoWorld = vTileUv * uTileSize - 0.5;
            vec2 wallAoCell = floor(wallAoWorld + 0.5);
            vec2 wallAoLocal = fract(wallAoWorld + 0.5);
            vec4 wallAoEdges = texture2D(uWallOcclusion, (wallAoCell + 0.5) / uTileSize);
            vec4 wallAoFalloff = 1.0 - smoothstep(vec4(0.0), vec4(0.28),
              vec4(wallAoLocal.x, 1.0 - wallAoLocal.x, wallAoLocal.y, 1.0 - wallAoLocal.y));
            float wallAo = max(max(wallAoEdges.r * wallAoFalloff.r, wallAoEdges.g * wallAoFalloff.g),
                               max(wallAoEdges.b * wallAoFalloff.b, wallAoEdges.a * wallAoFalloff.a));
            reflectedLight.indirectDiffuse *= 1.0 - wallAo * uWallOcclusionStrength;
          }`);
    }
  };
  mat.customProgramCacheKey = () => wallOcclusion ? 'tileLight-wallAO-v1' : 'tileLight';
}

/**
 * Soft mist puff alpha (0..1) on a size×size grid: overlapping radial puffs multiplied by a feather that reaches
 * exactly 0 at the border, so overlapping mist quads never show a square edge.
 */
export function mistAlpha(size: number): Float32Array {
  const out = new Float32Array(size * size);
  const puffs: [number, number, number, number][] = [
    [0.5, 0.5, 0.46, 0.65],
    [0.34, 0.4, 0.3, 0.42],
    [0.66, 0.58, 0.3, 0.42],
  ];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size;
      const v = (y + 0.5) / size;
      let a = 0;
      for (const [cx, cy, r, s] of puffs) {
        const d = Math.hypot(u - cx, v - cy) / r;
        if (d < 1) {
          const f = 1 - d;
          a = a + s * f * f * (1 - a);
        }
      }
      // radial feather: 1 in the middle, 0 at the inscribed circle, so corners and edges are fully clear
      const rd = Math.hypot(u - 0.5, v - 0.5) * 2;
      const feather = rd >= 1 ? 0 : 1 - rd * rd * (3 - 2 * rd);
      out[y * size + x] = a * feather;
    }
  }
  return out;
}

/**
 * Shore strip alpha: v fades from the bank (0) to open liquid (1) [as alphaMap luminance], u feathers at both ends so
 * strips meeting at a corner (and slightly overlapping) cross-fade instead of ending in a hard line.
 */
export function shoreAlpha(w: number, h: number): Float32Array {
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const v = (y + 0.5) / h;
    // opaque at the bank edge, fading toward open liquid
    const across = Math.max(0, 1 - v / 0.95);
    for (let x = 0; x < w; x++) {
      const u = (x + 0.5) / w;
      const edge = Math.min(u, 1 - u) / 0.12;
      const along = edge >= 1 ? 1 : edge * edge * (3 - 2 * edge);
      out[y * w + x] = across * across * along;
    }
  }
  return out;
}

/** Wet stone beside water: darkest at the waterline, drying out over the band; strip ends feather like the shore. */
export function wetStoneAlpha(w: number, h: number): Float32Array {
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const v = (y + 0.5) / h;
    const across = Math.max(0, 1 - v);
    for (let x = 0; x < w; x++) {
      const u = (x + 0.5) / w;
      const edge = Math.min(u, 1 - u) / 0.14;
      const along = edge >= 1 ? 1 : edge * edge * (3 - 2 * edge);
      out[y * w + x] = Math.pow(across, 1.6) * along;
    }
  }
  return out;
}

/** Paint a greyscale alpha field into a canvas texture (white RGB + alpha, and luminance = alpha for alphaMap use). */
export function alphaFieldTexture(field: Float32Array, w: number, h: number, asLuminance: boolean): THREE.Texture {
  const px = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const a = Math.round(Math.max(0, Math.min(1, field[i])) * 255);
    px[i * 4] = px[i * 4 + 1] = px[i * 4 + 2] = asLuminance ? a : 255;
    px[i * 4 + 3] = asLuminance ? 255 : a;
  }
  const tex = new THREE.DataTexture(px, w, h, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Compute wet-surface sheen intensity (0..1) on stone tiles adjacent to water pools and during damp Cisterns drips.
 */
export function computeTileWetness(
  floor: { width: number; height: number; region?: string; tiles: readonly { type: number; visible: boolean }[] },
  waterType: number,
  x: number,
  y: number,
  activeDripBoost = 0,
): number {
  if (x < 0 || y < 0 || x >= floor.width || y >= floor.height) return 0;
  const center = floor.tiles[y * floor.width + x];
  if (!center || !center.visible || center.type === waterType) return 0;
  let wetness = floor.region === 'sewers' ? 0.22 : 0;
  let adjWater = false;
  let diagWater = false;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= floor.width || ny >= floor.height) continue;
      const nt = floor.tiles[ny * floor.width + nx];
      if (nt && nt.type === waterType) {
        if (dx === 0 || dy === 0) adjWater = true;
        else diagWater = true;
      }
    }
  }
  if (adjWater) wetness = Math.max(wetness, 0.72);
  else if (diagWater) wetness = Math.max(wetness, 0.36);
  if (activeDripBoost > 0) wetness += activeDripBoost;
  return Math.max(0, Math.min(1, wetness));
}
