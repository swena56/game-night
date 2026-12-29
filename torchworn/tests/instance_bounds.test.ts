import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { instancesMoved } from '../src/render/compactInstances';

describe('instanced scenery bounds (#2781)', () => {
  it('draws scenery revealed after the first frame, even when the first pieces are off screen', () => {
    const mesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 0.5, 1), new THREE.MeshBasicMaterial(), 2);
    const hidden = new THREE.Matrix4().makeScale(0.0001, 0.0001, 0.0001).setPosition(0, -10, 0);
    const at = (x: number, z: number) => new THREE.Matrix4().setPosition(x, 0.5, z);
    const camera = new THREE.PerspectiveCamera(45, 0.55, 0.1, 100);
    camera.position.set(45, 8, 45);
    camera.lookAt(40, 0, 40);
    camera.updateMatrixWorld();
    const view = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));

    mesh.setMatrixAt(0, at(2, 2));
    mesh.setMatrixAt(1, hidden);
    instancesMoved(mesh);
    expect(view.intersectsObject(mesh)).toBe(false); // first draw: nothing here yet

    mesh.setMatrixAt(1, at(40, 40));
    const version = mesh.instanceMatrix.version;
    instancesMoved(mesh);
    expect(mesh.instanceMatrix.version).toBeGreaterThan(version);
    expect(view.intersectsObject(mesh)).toBe(true);
  });
});
