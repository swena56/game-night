import * as THREE from 'three';

/** All explored chasm bottoms share one draw, while retaining their individual tile positions. */
export function createChasmRims(
  tiles: readonly { x: number; y: number }[],
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(geometry, material, tiles.length);
  const matrix = new THREE.Matrix4();
  tiles.forEach(({ x, y }, i) => {
    mesh.setMatrixAt(i, matrix.makeTranslation(x, -0.14, y));
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
  return mesh;
}
