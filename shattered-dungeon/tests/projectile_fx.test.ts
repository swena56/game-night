import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createProjectileMesh, positionProjectile } from '../src/render/projectileFx';

describe('shared projectile presentation', () => {
  it('travels between endpoints with an arcing trajectory', () => {
    const mesh = createProjectileMesh(0xffffff, 'arrow');
    const from = new THREE.Vector3(0, 0.55, 0), to = new THREE.Vector3(2, 0.35, 0);
    positionProjectile(mesh, from, to, 0);
    expect(mesh.position.toArray()).toEqual(from.toArray());
    positionProjectile(mesh, from, to, 0.5);
    expect(mesh.position.x).toBe(1);
    expect(mesh.position.y).toBeGreaterThan(from.y);
    positionProjectile(mesh, from, to, 1);
    expect(mesh.position.distanceTo(to)).toBeLessThan(1e-12);
  });
  it('uses the gameplay projectile silhouette for arrows and magic', () => {
    const arrow = createProjectileMesh(0xffffff, 'arrow');
    const magic = createProjectileMesh(0xffffff, 'fire');
    expect(arrow.geometry.type).toBe('CylinderGeometry');
    expect(magic.geometry.type).toBe('SphereGeometry');
  });
  it('shots share geometry and one material per colour, marked so disposal leaves them alone', () => {
    const a = createProjectileMesh(0xff0000, 'arrow');
    const b = createProjectileMesh(0xff0000, 'bolt');
    const c = createProjectileMesh(0x00ff00, 'arrow');
    expect(a.geometry).toBe(b.geometry);
    expect(a.material).toBe(b.material);
    expect(c.material).not.toBe(a.material);
    expect(a.geometry.userData.shared).toBe(true);
    expect((a.material as THREE.Material).userData.shared).toBe(true);
  });
});

it('uses school-specific arcs that arrive exactly at the target', () => {
  const from = new THREE.Vector3(0, 0.55, 0);
  const to = new THREE.Vector3(4, 0.35, 0);
  const bolt = new THREE.Object3D();
  const fire = new THREE.Object3D();
  positionProjectile(bolt, from, to, 0.5, 'lightning');
  positionProjectile(fire, from, to, 0.5, 'fire');
  expect(fire.position.y).toBeGreaterThan(bolt.position.y);
  positionProjectile(fire, from, to, 1, 'fire');
  expect(fire.position.distanceTo(to)).toBeLessThan(1e-10);
});
