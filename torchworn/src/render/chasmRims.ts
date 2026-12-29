import * as THREE from 'three';
import { CHASM_DEPTH } from './floorPieces';

/** All explored chasm bottoms share one draw, at the foot of the chasm's sides (createChasmEdges). */
export function createChasmRims(
  tiles: readonly { x: number; y: number }[],
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(geometry, material, tiles.length);
  const matrix = new THREE.Matrix4();
  tiles.forEach(({ x, y }, i) => {
    mesh.setMatrixAt(i, matrix.makeTranslation(x, -CHASM_DEPTH, y));
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
  return mesh;
}
