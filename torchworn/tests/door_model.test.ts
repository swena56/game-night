import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createDoorMesh, createNicheGeometry, DOOR_SWING, type DoorKind } from '../src/render/doorModel';
import { cutBox } from '../src/render/bakedParts';

const meshes = (o: THREE.Object3D) => {
  const out: THREE.Mesh[] = [];
  o.traverse((c) => (c as THREE.Mesh).isMesh && out.push(c as THREE.Mesh));
  return out;
};
const tris = (o: THREE.Object3D) => meshes(o).reduce((n, m) => n + m.geometry.attributes.position.count / 3, 0);

describe('door models', () => {
  for (const kind of ['wood', 'locked', 'boss'] as DoorKind[]) {
    it(`${kind}: many parts in few draws, everything shared`, () => {
      for (const seed of [0, 1, 2, 77]) {
        const { root } = createDoorMesh(kind, seed);
        const all = meshes(root);
        expect(all.length).toBeLessThanOrEqual(4); // was 22, or 26 locked
        expect(tris(root)).toBeLessThanOrEqual(1600);
        expect(all.reduce((n, m) => n + (m.geometry.userData.parts as number), 0)).toBeGreaterThan(25);
        for (const m of all) {
          expect(m.geometry.userData.shared).toBe(true);
          expect((m.material as THREE.Material).userData.shared).toBe(true);
        }
      }
    });

    it(`${kind}: the shut leaf fills the opening, and an open one stays clear of it`, () => {
      const { root, hinge } = createDoorMesh(kind, 1);
      const box = () => new THREE.Box3().setFromObject(hinge, true);
      root.updateMatrixWorld(true);
      expect(box().min.x).toBeLessThan(-0.39);
      expect(box().max.x).toBeGreaterThan(0.39);
      expect(box().max.x).toBeLessThan(0.5);
      expect(box().min.y).toBeGreaterThanOrEqual(0);
      expect(box().max.y).toBeLessThan(1.07); // under the arch
      hinge.rotation.y = DOOR_SWING;
      root.updateMatrixWorld(true);
      expect(box().max.x).toBeLessThan(-0.2);
    });
  }

  it('every region dresses its doorway in one more draw, clear of the leaf', () => {
    for (const region of ['sewers', 'prison', 'caves', 'metropolis', 'halls'] as const) {
      for (const kind of ['wood', 'locked', 'boss'] as const) {
        const { root } = createDoorMesh(kind, 2, undefined, region);
        expect(meshes(root).length).toBeLessThanOrEqual(5);
        expect(tris(root)).toBeLessThanOrEqual(1800);
        const g = (root.children[1] as THREE.Mesh).geometry;
        g.computeBoundingBox();
        expect(g.boundingBox!.min.y).toBeGreaterThanOrEqual(0);
        expect(Math.max(g.boundingBox!.max.x, -g.boundingBox!.min.x)).toBeLessThan(0.6);
        expect(g.userData.shared).toBe(true);
      }
    }
  });

  it('faces point outwards with finite normals', () => {
    for (const g of [cutBox(1, 0.4, 0.2), cutBox(0.2, 0.2, 0.3, 0.02, 0.8), createNicheGeometry()]) {
      const n = g.attributes.normal.array;
      for (let i = 0; i < n.length; i++) expect(Number.isFinite(n[i])).toBe(true);
    }
    const g = cutBox(1, 0.4, 0.2);
    expect(g.attributes.position.count / 3).toBe(44);
    const p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) expect(p.getX(i) * n.getX(i) + p.getY(i) * n.getY(i) + p.getZ(i) * n.getZ(i)).toBeGreaterThan(0);
  });

  it('a niche is one geometry with colours, the size the wall expects', () => {
    const g = createNicheGeometry();
    expect(g.attributes.color).toBeDefined();
    g.computeBoundingBox();
    expect(g.boundingBox!.max.x).toBeLessThan(0.3);
    expect(g.attributes.position.count / 3).toBeLessThan(700);
    // the dark recess (the first box) stands clear of the wall face, 2 cm out from the niche's origin
    let front = -1;
    for (let i = 0; i < 36; i++) front = Math.max(front, g.attributes.position.getZ(i));
    expect(front).toBeGreaterThan(0.03);
  });
});
