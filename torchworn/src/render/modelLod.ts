import * as THREE from 'three';
import type { GraphicsQuality } from './graphicsQuality';

/**
 * Model level of detail by projected size (overhaul brief §12, §13).
 *
 * Character and creature models are assembled from many small primitives: rivets, buckles, teeth, fingers, gems.
 * When a part's projected diameter falls below a few pixels, drawing it costs a draw call but adds nothing anyone can
 * see. This pass moves such parts to a layer the cameras do not render. It never changes `visible`, so game code
 * that shows or hides parts (weapon swaps, status pieces) is unaffected, and the decision reverses as soon as
 * the part is large enough again.
 *
 * Kept regardless of size: emissive parts (eyes, runes, embers, status glows), transparent parts (rings, barriers,
 * telegraphs), anything tagged `userData.lodKeep`, and parts larger than MAX_FINE_RADIUS. Silhouettes and gameplay
 * indicators therefore survive at every quality.
 */
export const LOD_LAYER = 7;
export const MAX_FINE_RADIUS = 0.07;

/** Minimum projected diameter in device pixels; 0 = always full detail. */
export const LOD_PIXELS: Record<GraphicsQuality, number> = { low: 3, medium: 1.5, high: 1, ultra: 0 };

const sphere = new THREE.Sphere();
const scale = new THREE.Vector3();
const tmpPos = new THREE.Vector3();
const tmpQuat = new THREE.Quaternion();

function isFine(mesh: THREE.Mesh): number {
  if ((mesh as THREE.InstancedMesh).isInstancedMesh || mesh.userData.lodKeep) return 0;
  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  for (const m of mats) {
    if (!m || m.transparent) return 0;
    const e = (m as THREE.MeshStandardMaterial).emissive;
    if (e && (m as THREE.MeshStandardMaterial).emissiveIntensity > 0 && e.r + e.g + e.b > 0.02) return 0;
  }
  const geo = mesh.geometry;
  if (!geo) return 0;
  if (!geo.boundingSphere) geo.computeBoundingSphere();
  sphere.copy(geo.boundingSphere!);
  mesh.matrixWorld.decompose(tmpPos, tmpQuat, scale);
  const r = sphere.radius * Math.max(Math.abs(scale.x), Math.abs(scale.y), Math.abs(scale.z));
  return r > 0 && r <= MAX_FINE_RADIUS ? r : 0;
}

/**
 * Applies LOD to one model root. pixelsPerUnit is the screen height in device pixels of one world unit at the
 * model's position. Returns how many parts are currently culled.
 */
export function applyModelLod(root: THREE.Object3D, pixelsPerUnit: number, thresholdPx: number): number {
  let culled = 0;
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    const onLod = mesh.layers.isEnabled(LOD_LAYER) && !mesh.layers.isEnabled(0);
    const r = thresholdPx > 0 ? isFine(mesh) : 0;
    const hide = r > 0 && r * 2 * pixelsPerUnit < thresholdPx;
    if (hide) {
      if (!onLod) mesh.layers.set(LOD_LAYER);
      culled++;
    } else if (onLod) {
      mesh.layers.set(0);
    }
  });
  return culled;
}

/** Device pixels per world unit at a point for either camera type. */
export function pixelsPerUnitAt(camera: THREE.Camera, point: THREE.Vector3, bufferHeight: number): number {
  const ortho = camera as THREE.OrthographicCamera;
  if (ortho.isOrthographicCamera) return bufferHeight / Math.max(1e-6, (ortho.top - ortho.bottom) / ortho.zoom);
  const persp = camera as THREE.PerspectiveCamera;
  const d = Math.max(0.01, persp.position.distanceTo(point));
  return bufferHeight / (2 * Math.tan(THREE.MathUtils.degToRad(persp.fov / 2)) * d / persp.zoom);
}
