import { expect, it } from 'vitest';
import * as THREE from 'three';
import { createWardenAura, positionWardenAura } from '../src/render/models';

it('keeps the warden aura aligned with its 5-by-5 tile range through animation', () => {
  const root = new THREE.Group();
  const aura = createWardenAura();
  root.add(aura);
  root.position.set(4.3, 0, 6.8);
  root.rotation.set(0.2, 0, -0.1);
  positionWardenAura(root, aura, 4, 7);
  root.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(aura);
  expect(bounds.min.x).toBeCloseTo(1.5);
  expect(bounds.max.x).toBeCloseTo(6.5);
  expect(bounds.min.z).toBeCloseTo(4.5);
  expect(bounds.max.z).toBeCloseTo(9.5);
  expect(bounds.min.y).toBeCloseTo(0.03);
  expect(bounds.max.y).toBeCloseTo(0.03);
  const ray = new THREE.Raycaster(new THREE.Vector3(4, 2, 7), new THREE.Vector3(0, -1, 0));
  expect(ray.intersectObject(aura)).toHaveLength(0);
  ray.ray.origin.x = 6.45;
  expect(ray.intersectObject(aura).length).toBeGreaterThan(0);
});
