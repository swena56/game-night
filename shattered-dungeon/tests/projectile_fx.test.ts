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
    mesh.geometry.dispose(); (mesh.material as THREE.Material).dispose();
  });
  it('uses the gameplay projectile silhouette for arrows and magic', () => {
    const arrow = createProjectileMesh(0xffffff, 'arrow');
    const magic = createProjectileMesh(0xffffff, 'fire');
    expect(arrow.geometry.type).toBe('CylinderGeometry');
    expect(magic.geometry.type).toBe('SphereGeometry');
    arrow.geometry.dispose(); magic.geometry.dispose();
    (arrow.material as THREE.Material).dispose(); (magic.material as THREE.Material).dispose();
  });
});
