import * as THREE from 'three';

/** Shared cosmetic projectile shape and trajectory; no gameplay state or outcome is inferred here. */
export type ProjectileStyle = 'arrow' | 'bolt' | 'fire' | 'magic' | 'lightning' | 'frost' | 'corruption';
export const PROJECTILE_DURATION = 0.22;
// Phase 7 §6: every shot used to build (and dispose) its own geometry and material. Shots now share two
// geometries and one material per colour, marked userData.shared so disposeObject leaves them alone.
let elongatedGeo: THREE.BufferGeometry | null = null;
let roundGeo: THREE.BufferGeometry | null = null;
const materials = new Map<number, THREE.MeshBasicMaterial>();
function shared<T extends { userData: Record<string, unknown> }>(x: T): T {
  x.userData.shared = true;
  return x;
}
export function createProjectileMesh(color: number, style?: ProjectileStyle): THREE.Mesh {
  const elongated = style === 'arrow' || style === 'bolt' || style === 'lightning';
  if (elongated && !elongatedGeo) elongatedGeo = shared(new THREE.CylinderGeometry(0.035, 0.055, 0.42, 6).rotateX(Math.PI / 2));
  if (!elongated && !roundGeo) roundGeo = shared(new THREE.SphereGeometry(0.11, 8, 8));
  let mat = materials.get(color);
  if (!mat) {
    // a bounded cache: projectile colours come from a small fixed palette, but never let it grow without limit
    if (materials.size >= 64) {
      for (const m of materials.values()) m.dispose();
      materials.clear();
    }
    mat = shared(new THREE.MeshBasicMaterial({ color }));
    materials.set(color, mat);
  }
  return new THREE.Mesh(elongated ? elongatedGeo! : roundGeo!, mat);
}
export function positionProjectile(mesh: THREE.Object3D, from: THREE.Vector3, to: THREE.Vector3, progress: number): void {
  const t = Math.max(0, Math.min(1, progress));
  mesh.position.lerpVectors(from, to, t);
  mesh.position.y += Math.sin(t * Math.PI) * 0.45;
}
