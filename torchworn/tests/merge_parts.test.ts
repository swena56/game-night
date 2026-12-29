import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';

const bake = vi.hoisted(() => ({ off: false }));
vi.mock('../src/render/mergeParts', async (original) => {
  const real = await original<typeof import('../src/render/mergeParts')>();
  return {
    ...real,
    mergeParts: (root: THREE.Object3D, joints?: THREE.Object3D[]) => (bake.off ? root : real.mergeParts(root, joints)),
    cachedModel: (key: string, build: () => THREE.Group) => (bake.off ? build() : real.cachedModel(key, build)),
  };
});

import { mergeParts } from '../src/render/mergeParts';
import { createBarrelMesh, createHeroModel } from '../src/render/models';
import { createShopStallMesh } from '../src/render/npcModels';
import { createItemFromTemplate } from '../src/core/content';
import type { HeroClass, HeroEquipment } from '../src/core/types';
import { lookAt } from './paintedLook';

const CLASSES: HeroClass[] = ['warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'];

const meshesOf = (root: THREE.Object3D): THREE.Mesh[] => {
  const out: THREE.Mesh[] = [];
  root.traverse((o) => (o as THREE.Mesh).isMesh && out.push(o as THREE.Mesh));
  return out;
};

/** Every triangle of a model where it stands, with its normals and the look of its material, in an order of its own. */
function triangles(root: THREE.Object3D): string[] {
  root.updateMatrixWorld(true);
  const out: string[] = [];
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();
  for (const mesh of meshesOf(root)) {
    const mat = mesh.material as THREE.MeshStandardMaterial;
    const g = mesh.geometry;
    const toWorld = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld);
    const count = g.index ? g.index.count : g.attributes.position.count;
    for (let i = 0; i < count; i += 3) {
      const corners = [0, 1, 2].map((k) => {
        const at = g.index ? g.index.getX(i + k) : i + k;
        v.fromBufferAttribute(g.attributes.position, at).applyMatrix4(mesh.matrixWorld);
        n.fromBufferAttribute(g.attributes.normal, at).applyMatrix3(toWorld).normalize();
        return [...v.toArray(), ...n.toArray()].map((c) => (Math.round(c * 1000) / 1000 + 0).toFixed(3)).join(',');
      });
      const look = lookAt(mesh, g.index ? g.index.getX(i) : i);
      out.push(`${mat.type}${look.color}${look.glow}${mat.side}${mesh.castShadow} ${corners.join(' ')}`);
    }
  }
  return out.sort();
}

/** Rounding can fall either way after the parts are baked, so a few triangles may differ in their last digit. */
function sameShape(before: string[], after: string[], what: string): void {
  expect(after.length, what).toBe(before.length);
  const left = new Map<string, number>();
  for (const t of before) left.set(t, (left.get(t) ?? 0) + 1);
  const close = (a: string, b: string) => {
    const x = a.split(/[ ,]/), y = b.split(/[ ,]/);
    return x[0] === y[0] && x.every((c, i) => i === 0 || Math.abs(Number(c) - Number(y[i])) < 0.0025);
  };
  const strays = after.filter((t) => {
    const n = left.get(t) ?? 0;
    if (n > 0) left.set(t, n - 1);
    return n === 0;
  });
  const missing = [...left].flatMap(([t, n]) => Array<string>(n).fill(t));
  for (const t of strays) {
    const i = missing.findIndex((other) => close(t, other));
    expect(i, `${what}: a triangle that was not there before: ${t}`).toBeGreaterThanOrEqual(0);
    missing.splice(i, 1);
  }
}

function bothWays(build: () => THREE.Object3D): { before: THREE.Object3D; after: THREE.Object3D } {
  bake.off = true;
  const before = build();
  bake.off = false;
  return { before, after: build() };
}

describe('baking a model into fewer draws', () => {
  it('leaves every triangle of a hero where it was, and draws fewer meshes', () => {
    const gear: HeroEquipment = {
      weapon: createItemFromTemplate('sword', 'w'),
      armor: null,
      ring: null,
      hands: createItemFromTemplate('gloves_cutpurse', 'h'),
    } as HeroEquipment;
    for (const cls of CLASSES) {
      for (const equipment of cls === 'huntress' ? [undefined, gear] : [undefined]) {
        const { before, after } = bothWays(() => createHeroModel(cls, equipment).root);
        sameShape(triangles(before), triangles(after), `${cls}${equipment ? ' with gear' : ''}`);
        expect(meshesOf(after).length, cls).toBeLessThan(meshesOf(before).length * 0.75);
      }
    }
  });

  it('does the same for kegs and market stalls, whose copies share one geometry', () => {
    for (const build of [() => createBarrelMesh('oil'), () => createBarrelMesh('explosive'), () => createShopStallMesh(84, 140, 2), () => createShopStallMesh(), () => createShopStallMesh(9, undefined, 0, true)]) {
      const { before, after } = bothWays(build);
      sameShape(triangles(before), triangles(after), before.name || 'keg');
      expect(meshesOf(after).length).toBeLessThan(meshesOf(before).length * 0.6);
    }
    const [a, b] = [createBarrelMesh('oil'), createBarrelMesh('oil')];
    expect(meshesOf(a).map((m) => m.geometry)).toEqual(meshesOf(b).map((m) => m.geometry));
    expect(meshesOf(a).every((m) => m.geometry.userData.shared)).toBe(true);
    expect(a).not.toBe(b);
  });

  it('keeps apart what moves, has a name, is see-through or is mirrored', () => {
    const iron = new THREE.MeshStandardMaterial({ color: 0x445566 });
    const glass = new THREE.MeshStandardMaterial({ color: 0x99ccff, transparent: true });
    const box = () => new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), iron);
    const root = new THREE.Group();
    const leg = new THREE.Group();
    leg.position.x = 0.3;
    leg.add(box(), box());
    const loose = new THREE.Group();
    loose.position.y = 0.5;
    loose.add(box());
    const lid = box();
    lid.name = 'lid';
    const posed = box();
    posed.userData.swing = 1;
    const mirrored = box();
    mirrored.scale.x = -1;
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glass);
    const pane2 = pane.clone();
    const hidden = box();
    hidden.visible = false;
    root.add(box(), leg, loose, lid, posed, mirrored, pane, pane2, hidden);
    mergeParts(root, [leg]);
    expect(leg.parent).toBe(root);
    expect(leg.children).toHaveLength(1);
    expect(loose.parent).toBeNull();
    for (const kept of [lid, posed, mirrored, pane, pane2, hidden]) expect(kept.parent).toBe(root);
    const baked = root.children.filter((c) => c.userData.mergedParts) as THREE.Mesh[];
    expect(baked.map((m) => m.userData.mergedParts)).toEqual([2]);
    expect(new THREE.Box3().setFromObject(baked[0]).max.y).toBeCloseTo(0.6);
  });
});
