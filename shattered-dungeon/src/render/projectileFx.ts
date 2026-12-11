import * as THREE from 'three';

/** Shared cosmetic projectile shape and trajectory; no gameplay state or outcome is inferred here. */
export type ProjectileStyle = 'arrow' | 'bolt' | 'fire' | 'magic' | 'lightning' | 'frost' | 'corruption';
export const PROJECTILE_DURATION = 0.22;
export function createProjectileMesh(color: number, style?: ProjectileStyle): THREE.Mesh {
  const elongated = style === 'arrow' || style === 'bolt' || style === 'lightning';
  const geometry = elongated ? new THREE.CylinderGeometry(0.035, 0.055, 0.42, 6) : new THREE.SphereGeometry(0.11, 8, 8);
  if (elongated) geometry.rotateX(Math.PI / 2);
  return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color }));
}
export function positionProjectile(mesh: THREE.Object3D, from: THREE.Vector3, to: THREE.Vector3, progress: number): void {
  const t = Math.max(0, Math.min(1, progress));
  mesh.position.lerpVectors(from, to, t);
  mesh.position.y += Math.sin(t * Math.PI) * 0.45;
}
