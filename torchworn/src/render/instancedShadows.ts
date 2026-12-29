import * as THREE from 'three';

const depthMaterial = () => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
let plainDepth: THREE.MeshDepthMaterial | null = null;
let colouredDepth: THREE.MeshDepthMaterial | null = null;

/**
 * Give instanced shadow casters depth materials of their own. three.js draws every caster with one shared material, and
 * switching it between an instanced mesh, one with instance colours and a plain mesh works out its program again each
 * time, several times a frame.
 */
export function splitInstancedShadowMaterials(group: THREE.Object3D): void {
  group.traverse((o) => {
    if ((o as THREE.InstancedMesh).isInstancedMesh) ownShadowMaterial(o as THREE.InstancedMesh);
  });
}

/** Call again when a mesh gets its first instance colour: that changes which of the two it belongs to. */
export function ownShadowMaterial(mesh: THREE.InstancedMesh): void {
  const current = mesh.customDepthMaterial;
  if (!mesh.castShadow || (current && current !== plainDepth && current !== colouredDepth)) return;
  // cut-out materials need their own alpha test in the shadow pass: three.js already keeps a copy for each
  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  if (mats.some((m) => m.alphaTest > 0)) return;
  mesh.customDepthMaterial = mesh.instanceColor ? (colouredDepth ??= depthMaterial()) : (plainDepth ??= depthMaterial());
}
