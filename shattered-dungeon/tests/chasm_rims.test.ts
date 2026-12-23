import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createChasmRims } from '../src/render/chasmRims';
import { CHASM_DEPTH } from '../src/render/floorPieces';

describe('chasm rim batching', () => {
  it('places each recessed tile in one instanced mesh with a usable culling bound', () => {
    const geometry = new THREE.BoxGeometry(0.96, 0.16, 0.96);
    const material = new THREE.MeshBasicMaterial();
    const tiles = [{ x: 2, y: 4 }, { x: 11, y: 8 }, { x: 7, y: 3 }];
    const mesh = createChasmRims(tiles, geometry, material);
    expect(mesh.count).toBe(tiles.length);
    const matrix = new THREE.Matrix4();
    const position = new THREE.Vector3();
    tiles.forEach(({ x, y }, index) => {
      mesh.getMatrixAt(index, matrix);
      position.setFromMatrixPosition(matrix);
      expect(position.x).toBe(x);
      expect(position.y).toBeCloseTo(-CHASM_DEPTH);
      expect(position.z).toBe(y);
      expect(mesh.boundingSphere!.containsPoint(position)).toBe(true);
    });
    mesh.dispose(); geometry.dispose(); material.dispose();
  });
});
