import * as THREE from 'three';

/**
 * Selective image-based reflections for forged metal (overhaul brief §1).
 *
 * The dungeon has no sky, so a full environment map would wash stone, cloth and leather in light that has no
 * source. Instead only clearly metallic materials (metalness ≥ METAL_THRESHOLD) receive a dim gradient cube:
 * warm amber from above (torch height), cold grey-blue at the horizon and near-black below. It gives blades,
 * plate and iron fittings a believable sheen without lifting the scene's darkness.
 *
 * The cube is built from small canvases rather than a PMREM render target, so every WebGL context (gameplay, the
 * inventory thumbnail renderer, the model gallery) can upload and pre-filter it itself. It is uniform and contains
 * no scene information, so it cannot reveal hidden tiles, actors or rival heroes.
 */
export const METAL_THRESHOLD = 0.5;
export const METAL_ENV_INTENSITY = 0.42;

type RGB = readonly [number, number, number];
/** sRGB 0–255. */
export const ENV_TOP: RGB = [118, 86, 54];
export const ENV_HORIZON_HIGH: RGB = [66, 62, 60];
export const ENV_HORIZON_LOW: RGB = [20, 24, 31];
export const ENV_BOTTOM: RGB = [9, 11, 15];

/** Environment colour for a direction's height, -1 (straight down) .. 1 (straight up). */
export function envColorAt(y: number): RGB {
  const t = Math.max(-1, Math.min(1, y));
  const mix = (a: RGB, b: RGB, k: number): RGB => [
    Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k),
  ];
  if (t >= 0.35) return mix(ENV_HORIZON_HIGH, ENV_TOP, (t - 0.35) / 0.65);
  if (t >= -0.15) return mix(ENV_HORIZON_LOW, ENV_HORIZON_HIGH, (t + 0.15) / 0.5);
  return mix(ENV_BOTTOM, ENV_HORIZON_LOW, (t + 1) / 0.85);
}

const FACE = 16;

/** Cube face order is +X, -X, +Y, -Y, +Z, -Z. Side faces run from y = 1 (top row) to y = -1. */
function buildCube(): THREE.CubeTexture | null {
  if (typeof document === 'undefined') return null;
  const faces: HTMLCanvasElement[] = [];
  for (let f = 0; f < 6; f++) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = FACE;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const img = ctx.createImageData(FACE, FACE);
    for (let py = 0; py < FACE; py++) {
      for (let px = 0; px < FACE; px++) {
        const u = (px + 0.5) / FACE * 2 - 1, v = 1 - (py + 0.5) / FACE * 2;
        // Height of the direction through this texel, normalised over the unit cube.
        const dir = f === 2 ? [u, 1, -v] : f === 3 ? [u, -1, v] : [1, v, u];
        const y = dir[1] / Math.hypot(dir[0], dir[1], dir[2]);
        const c = envColorAt(y);
        const o = (py * FACE + px) * 4;
        img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    faces.push(canvas);
  }
  const cube = new THREE.CubeTexture(faces);
  cube.colorSpace = THREE.SRGBColorSpace;
  cube.needsUpdate = true;
  return cube;
}

let sharedCube: THREE.CubeTexture | null | undefined;
/** One cube per page; it is tiny (6 × 16² texels) and shared by every material that uses it. */
export function metalEnvironmentTexture(): THREE.CubeTexture | null {
  if (sharedCube === undefined) sharedCube = buildCube();
  return sharedCube;
}

/** Applies or removes the metal environment on materials as they are drawn. */
export class MetalReflections {
  private owned = new WeakSet<THREE.Material>();
  enabled = true;

  constructor(private texture: () => THREE.Texture | null = metalEnvironmentTexture) {}

  /** Cheap enough to call for every draw: one comparison for non-metals, a WeakSet lookup otherwise. */
  apply(material: THREE.Material): void {
    const m = material as THREE.MeshStandardMaterial;
    if (!m.isMeshStandardMaterial || m.metalness < METAL_THRESHOLD) return;
    // A builder's own environment map (none today) always wins.
    if (m.envMap && !this.owned.has(m)) return;
    const want = this.enabled ? this.texture() : null;
    if (m.envMap === want) return;
    m.envMap = want;
    m.envMapIntensity = METAL_ENV_INTENSITY;
    m.needsUpdate = true;
    this.owned.add(m);
  }
}
