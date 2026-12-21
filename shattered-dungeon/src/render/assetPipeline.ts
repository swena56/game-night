import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { sharedMat } from './modelKit';

/**
 * Centralized 3D Asset Pipeline & Procedural PBR Material System for Torchworn.
 *
 * Design goals:
 * - Standardizes scale (1 unit = 1 tile, +z = forward, y = 0 floor), origin, and attachment points.
 * - Separates visual models from gameplay collision (visuals live purely under render/).
 * - Supports centralized caching, cloning, and safe disposal (preserving shared materials/geometries).
 * - Supports programmatic GLB/glTF export and external GLB override registration so future
 *   Blender-authored assets can replace any procedural asset without touching gameplay logic.
 * - Provides deterministic procedural PBR normal + roughness maps (via DataTexture, no DOM required)
 *   for forged metal, aged wood, pebbled leather, and carved stone/bone.
 */

export type AssetCategory = 'hero' | 'enemy' | 'weapon' | 'armor' | 'prop' | 'architecture' | 'item';

export interface AssetBudget {
  maxTriangles: number;
  maxDrawCalls: number;
}

export const ASSET_BUDGETS: Record<AssetCategory, AssetBudget> = {
  hero: { maxTriangles: 8000, maxDrawCalls: 42 },
  enemy: { maxTriangles: 10500, maxDrawCalls: 24 },
  weapon: { maxTriangles: 1500, maxDrawCalls: 14 },
  armor: { maxTriangles: 2400, maxDrawCalls: 10 },
  prop: { maxTriangles: 3200, maxDrawCalls: 16 },
  architecture: { maxTriangles: 1600, maxDrawCalls: 4 },
  item: { maxTriangles: 1500, maxDrawCalls: 14 },
};

export interface AssetMetrics {
  triangles: number;
  drawCalls: number;
  geometries: number;
  materials: number;
}

/** Deterministic seeded PRNG (Mulberry32). */
export function seededRng(seed: number): () => number {
  let a = seed >>> 0 || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Measure triangle count and draw calls of an Object3D subtree. */
export function measureAsset(root: THREE.Object3D): AssetMetrics {
  let triangles = 0;
  let drawCalls = 0;
  const geos = new Set<THREE.BufferGeometry>();
  const mats = new Set<THREE.Material>();
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;
    drawCalls++;
    geos.add(mesh.geometry);
    const idx = mesh.geometry.index;
    const pos = mesh.geometry.attributes.position;
    if (idx) triangles += Math.floor(idx.count / 3);
    else if (pos) triangles += Math.floor(pos.count / 3);
    const m = mesh.material;
    if (Array.isArray(m)) m.forEach((x) => mats.add(x));
    else if (m) mats.add(m);
  });
  return { triangles, drawCalls, geometries: geos.size, materials: mats.size };
}

/** Safely dispose non-shared geometries and materials in an Object3D subtree. */
export function disposeAsset(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && !mesh.geometry.userData?.shared) {
      mesh.geometry.dispose();
    }
    const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
    if (Array.isArray(mat)) {
      for (const m of mat) {
        if (m && !m.userData?.shared) m.dispose();
      }
    } else if (mat && !mat.userData?.shared) {
      mat.dispose();
    }
  });
}

/** Clone a cached template asset, sharing immutable geometries & shared materials. */
export function cloneAsset<T extends THREE.Object3D>(template: T): T {
  const cloned = template.clone(true) as T;
  cloned.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh && mesh.geometry) {
      mesh.geometry.userData.shared = true;
    }
  });
  return cloned;
}

// ---------------------------------------------------------------------------
// Asset Registry + GLB/glTF Pipeline
// ---------------------------------------------------------------------------

interface RegisteredAsset {
  key: string;
  category: AssetCategory;
  build: () => THREE.Object3D;
  cached?: THREE.Object3D;
  externalGlb?: THREE.Group;
}

const ASSET_REGISTRY = new Map<string, RegisteredAsset>();

export function registerAsset(key: string, category: AssetCategory, build: () => THREE.Object3D): void {
  const existing = ASSET_REGISTRY.get(key);
  ASSET_REGISTRY.set(key, {
    key,
    category,
    build,
    externalGlb: existing?.externalGlb,
  });
}

/**
 * Register a pre-loaded GLB/glTF Group (e.g. from Blender) to override a procedural asset
 * without modifying any gameplay or scene code.
 */
export function registerExternalAssetOverride(key: string, glbRoot: THREE.Group): void {
  const existing = ASSET_REGISTRY.get(key);
  if (existing) {
    existing.externalGlb = glbRoot;
    existing.cached = undefined;
  } else {
    ASSET_REGISTRY.set(key, {
      key,
      category: 'prop',
      build: () => cloneAsset(glbRoot),
      externalGlb: glbRoot,
    });
  }
}

export function clearExternalAssetOverride(key: string): void {
  const entry = ASSET_REGISTRY.get(key);
  if (entry) {
    entry.externalGlb = undefined;
    entry.cached = undefined;
  }
}

/** Instantiate an asset by key (uses external GLB override if present, else procedural builder). */
export function instantiateAsset(key: string): THREE.Object3D | null {
  const entry = ASSET_REGISTRY.get(key);
  if (!entry) return null;
  if (entry.externalGlb) return cloneAsset(entry.externalGlb);
  if (!entry.cached) {
    entry.cached = entry.build();
  }
  return cloneAsset(entry.cached);
}

/** Export any procedural Three.js Object3D to a standard GLB (or glTF JSON in Node without FileReader) buffer. */
export function exportAssetToGLB(root: THREE.Object3D): Promise<ArrayBuffer> {
  const exporter = new GLTFExporter();
  const binary = typeof FileReader !== 'undefined';
  return new Promise((resolve, reject) => {
    exporter.parse(
      root,
      (result) => {
        if (result instanceof ArrayBuffer) resolve(result);
        else {
          const json = JSON.stringify(result);
          resolve(new TextEncoder().encode(json).buffer);
        }
      },
      (err) => reject(err),
      { binary }
    );
  });
}

/** Parse a binary GLB ArrayBuffer into a Three.js Group. */
export function loadAssetFromGLB(buffer: ArrayBuffer): Promise<THREE.Group> {
  const loader = new GLTFLoader();
  return new Promise((resolve, reject) => {
    loader.parse(
      buffer,
      '',
      (gltf) => resolve(gltf.scene),
      (err) => reject(err)
    );
  });
}

// ---------------------------------------------------------------------------
// Procedural PBR Surface Maps (DataTexture-based, deterministic, zero-DOM)
// ---------------------------------------------------------------------------

export type PbrSurfaceKind = 'metal' | 'wood' | 'leather' | 'stone' | 'bone' | 'cloth';

interface PbrMapSet {
  normal: THREE.DataTexture;
  roughness: THREE.DataTexture;
}

const PBR_CACHE = new Map<PbrSurfaceKind, PbrMapSet>();

function heightFieldToNormalAndRoughness(
  size: number,
  height: Float32Array,
  roughBase: number,
  roughSpread: number,
  normalStrength: number
): PbrMapSet {
  const nData = new Uint8Array(size * size * 4);
  const rData = new Uint8Array(size * size * 4);

  const sample = (x: number, y: number): number => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return height[wy * size + wx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const hL = sample(x - 1, y);
      const hR = sample(x + 1, y);
      const hU = sample(x, y - 1);
      const hD = sample(x, y + 1);
      const dx = (hL - hR) * normalStrength;
      const dy = (hU - hD) * normalStrength;
      const dz = 1.0;
      const len = Math.hypot(dx, dy, dz) || 1;
      const idx = (y * size + x) * 4;
      nData[idx] = Math.round(((dx / len) * 0.5 + 0.5) * 255);
      nData[idx + 1] = Math.round(((dy / len) * 0.5 + 0.5) * 255);
      nData[idx + 2] = Math.round(((dz / len) * 0.5 + 0.5) * 255);
      nData[idx + 3] = 255;

      const hC = sample(x, y);
      // Crevices & scratches are rougher/duller; raised worn edges catch torchlight
      const rough = Math.max(0.08, Math.min(1.0, roughBase + (0.5 - hC) * roughSpread));
      const rb = Math.round(rough * 255);
      rData[idx] = rData[idx + 1] = rData[idx + 2] = rb;
      rData[idx + 3] = 255;
    }
  }

  const makeTex = (data: Uint8Array) => {
    const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    normal: makeTex(nData),
    roughness: makeTex(rData),
  };
}

/**
 * Get shared procedural PBR normal + roughness maps for a material surface kind.
 * Built once per surface kind and shared across all models to avoid texture bloat.
 */
export function getPbrMaps(kind: PbrSurfaceKind): PbrMapSet {
  const cached = PBR_CACHE.get(kind);
  if (cached) return cached;

  const S = 128;
  const h = new Float32Array(S * S);
  const rnd = seededRng(
    kind === 'metal' ? 101 : kind === 'wood' ? 202 : kind === 'leather' ? 303 : kind === 'stone' ? 404 : kind === 'bone' ? 505 : 606
  );

  if (kind === 'metal') {
    // Hammered & brushed forged metal with subtle micro-scratches
    for (let y = 0; y < S; y++) {
      const rowNoise = (rnd() - 0.5) * 0.08;
      for (let x = 0; x < S; x++) {
        const u = (x / S) * Math.PI * 2;
        const v = (y / S) * Math.PI * 2;
        const hammer = Math.sin(u * 4 + Math.cos(v * 3)) * Math.cos(v * 5 + Math.sin(u * 2)) * 0.14;
        h[y * S + x] = 0.55 + hammer + rowNoise + (rnd() - 0.5) * 0.05;
      }
    }
    // Fine battle scratches
    for (let i = 0; i < 28; i++) {
      let sx = rnd() * S;
      let sy = rnd() * S;
      const ang = (rnd() - 0.5) * 1.4;
      const len = 8 + rnd() * 24;
      for (let k = 0; k < len; k++) {
        const ix = ((Math.floor(sx) % S) + S) % S;
        const iy = ((Math.floor(sy) % S) + S) % S;
        h[iy * S + ix] -= 0.25;
        sx += Math.cos(ang);
        sy += Math.sin(ang);
      }
    }
    const maps = heightFieldToNormalAndRoughness(S, h, 0.42, 0.34, 1.8);
    PBR_CACHE.set(kind, maps);
    return maps;
  }

  if (kind === 'wood') {
    // Weathered oak grain running along U
    const rows = new Float32Array(S);
    for (let y = 0; y < S; y++) rows[y] = rnd();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const u = x / S;
        const v = y / S;
        const warp = Math.sin(u * Math.PI * 4) * 0.025 + Math.cos(u * Math.PI * 2 + v * 6) * 0.015;
        const vy = ((Math.floor((v + warp) * S) % S) + S) % S;
        const grain = Math.pow(Math.abs(Math.sin((v + warp) * 16 * Math.PI + rows[vy] * 2)), 8);
        h[y * S + x] = 0.65 - grain * 0.35 + (rows[vy] - 0.5) * 0.14 + (rnd() - 0.5) * 0.04;
      }
    }
    const maps = heightFieldToNormalAndRoughness(S, h, 0.82, 0.24, 2.2);
    PBR_CACHE.set(kind, maps);
    return maps;
  }

  if (kind === 'leather') {
    // Pebbled leather pores and creases
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const u = (x / S) * Math.PI * 2;
        const v = (y / S) * Math.PI * 2;
        const pebble = Math.sin(u * 11 + Math.sin(v * 7)) * Math.cos(v * 11 + Math.cos(u * 5)) * 0.18;
        const crease = Math.abs(Math.sin(u * 3 + v * 2)) < 0.08 ? -0.18 : 0;
        h[y * S + x] = 0.55 + pebble + crease + (rnd() - 0.5) * 0.08;
      }
    }
    const maps = heightFieldToNormalAndRoughness(S, h, 0.78, 0.26, 2.0);
    PBR_CACHE.set(kind, maps);
    return maps;
  }

  if (kind === 'bone') {
    // Subtle porous marrow and longitudinal striations
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const u = (x / S) * Math.PI * 2;
        const v = (y / S) * Math.PI * 2;
        const stria = Math.sin(u * 14) * 0.08 + Math.cos(v * 4) * 0.06;
        const pore = rnd() < 0.03 ? -0.25 : 0;
        h[y * S + x] = 0.6 + stria + pore + (rnd() - 0.5) * 0.06;
      }
    }
    const maps = heightFieldToNormalAndRoughness(S, h, 0.64, 0.28, 1.5);
    PBR_CACHE.set(kind, maps);
    return maps;
  }

  if (kind === 'cloth') {
    // Woven linen/wool threads
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const warp = Math.sin((x / S) * Math.PI * 32) * 0.12;
        const weft = Math.sin((y / S) * Math.PI * 32) * 0.12;
        h[y * S + x] = 0.55 + warp + weft + (rnd() - 0.5) * 0.05;
      }
    }
    const maps = heightFieldToNormalAndRoughness(S, h, 0.88, 0.16, 1.4);
    PBR_CACHE.set(kind, maps);
    return maps;
  }

  // 'stone': pitted weathered masonry
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const u = (x / S) * Math.PI * 2;
      const v = (y / S) * Math.PI * 2;
      const pit = Math.sin(u * 5 + Math.cos(v * 4) * 1.5) * Math.cos(v * 6 + Math.sin(u * 3) * 1.5) * 0.22;
      const grit = (rnd() - 0.5) * 0.16;
      h[y * S + x] = 0.55 + pit + grit;
    }
  }
  const maps = heightFieldToNormalAndRoughness(S, h, 0.88, 0.22, 2.4);
  PBR_CACHE.set(kind, maps);
  return maps;
}

/**
 * Create or fetch a shared PBR MeshStandardMaterial with surface-appropriate normal & roughness maps.
 */
export function sharedPbrMat(
  key: string,
  surface: PbrSurfaceKind,
  color: number,
  opts: { metalness?: number; roughness?: number; normalScale?: number; emissive?: number; emissiveIntensity?: number } = {}
): THREE.MeshStandardMaterial {
  return sharedMat(`pbr_${key}`, () => {
    const maps = getPbrMaps(surface);
    const ns = opts.normalScale ?? (surface === 'metal' ? 0.35 : surface === 'cloth' ? 0.3 : 0.55);
    return new THREE.MeshStandardMaterial({
      color,
      normalMap: maps.normal,
      normalScale: new THREE.Vector2(ns, ns),
      roughnessMap: maps.roughness,
      roughness: opts.roughness ?? (surface === 'metal' ? 0.85 : 1.0),
      metalness: opts.metalness ?? (surface === 'metal' ? 0.78 : 0.04),
      ...(opts.emissive !== undefined ? { emissive: opts.emissive, emissiveIntensity: opts.emissiveIntensity ?? 0.5 } : {}),
    });
  });
}
