import * as THREE from 'three';

/**
 * three.js draws a see-through, two-sided material twice, back faces then front faces, and works its shader program
 * out again for each. That order only matters when the two sides look different. Rings, auras, sigils and glows are one
 * flat unlit colour (or additive, where order never matters), and a tile marker is a single quad, with nothing behind
 * itself: one pass gives the same picture.
 *
 * Decide before the first draw: by the time a material is being drawn, the shaders for both passes are already made.
 */
export function drawInOnePass(scene: THREE.Object3D): void {
  scene.traverseVisible((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh && !Array.isArray(mesh.material) && needsOnePass(mesh.material, mesh.geometry)) mesh.material.forceSinglePass = true;
  });
}

export function needsOnePass(material: THREE.Material, geometry: THREE.BufferGeometry): boolean {
  if (!material.transparent || material.forceSinglePass || material.side !== THREE.DoubleSide || material.depthWrite) return false;
  const m = material as THREE.MeshBasicMaterial;
  if (!m.isMeshBasicMaterial) return false;
  const oneColour = !m.map && !m.alphaMap && !m.vertexColors && !m.envMap;
  const quad = geometry.type === 'PlaneGeometry' && geometry.attributes.position?.count === 4;
  return oneColour || quad || m.blending === THREE.AdditiveBlending;
}
