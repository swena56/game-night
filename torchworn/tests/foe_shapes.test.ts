import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { createEnemyFromTemplate } from '../src/core/content';
import type { Enemy, EnemyKind } from '../src/core/types';
import { createEnemyModel, foeShapeReady, prepareFoeShape } from '../src/render/models';
import { disposeObject } from '../src/render/sceneResources';

const pen = new Proxy({}, { get: (_, k) => (k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 1 }) : () => undefined), set: () => true });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => pen }) });

const foe = (kind: EnemyKind, id = kind as string): Enemy => createEnemyFromTemplate(kind, id, 1, 1, 'normal');
const meshes = (o: THREE.Object3D): THREE.Mesh[] => {
  const out: THREE.Mesh[] = [];
  o.traverse((m) => (m as THREE.Mesh).isMesh && out.push(m as THREE.Mesh));
  return out;
};

describe('creatures of one kind share their shape', () => {
  it('the second has the same geometry, on joints of its own', () => {
    const a = createEnemyModel(foe('skeleton', 'a'));
    const b = createEnemyModel(foe('skeleton', 'b'));
    const skinned = (m: THREE.Object3D) => meshes(m).filter((x) => (x as THREE.SkinnedMesh).isSkinnedMesh) as THREE.SkinnedMesh[];
    expect(skinned(a.body).length).toBeGreaterThan(0);
    expect(skinned(b.body).map((m) => m.geometry)).toEqual(skinned(a.body).map((m) => m.geometry));
    expect(skinned(b.body)[0].skeleton).not.toBe(skinned(a.body)[0].skeleton);
    a.joints!.armR!.rotation.x = 1;
    expect(b.joints!.armR!.rotation.x).toBe(0);
    expect(b.joints!.armR!.userData.rest).toBeInstanceOf(THREE.Vector3);
    // the joint that moves is the one the mesh follows
    expect(skinned(b.body)[0].skeleton.bones).toContain(b.joints!.armR);
  });

  it('one that falls leaves the shape to the others', () => {
    const a = createEnemyModel(foe('brute', 'a'));
    const b = createEnemyModel(foe('brute', 'b'));
    const freed = vi.fn();
    for (const m of meshes(b.body)) m.geometry.addEventListener('dispose', freed);
    disposeObject(a.root);
    expect(freed).not.toHaveBeenCalled();
  });

  it('can be made ready before the first one is seen, but not for a mimic, whose lid is its own', () => {
    const wraith = foe('gnoll');
    expect(foeShapeReady(wraith)).toBe(false);
    prepareFoeShape(wraith);
    expect(foeShapeReady(wraith)).toBe(true);
    const [one, two] = [createEnemyModel(foe('mimic', 'm1')), createEnemyModel(foe('mimic', 'm2'))];
    expect(foeShapeReady(foe('mimic'))).toBe(true); // nothing to prepare
    expect(one.body.userData.mimicLid).toBeInstanceOf(THREE.Object3D);
    expect(two.body.userData.mimicLid).not.toBe(one.body.userData.mimicLid);
    let own = false;
    two.body.traverse((o) => { own ||= o === two.body.userData.mimicLid; });
    expect(own).toBe(true);
  });

  it('a shape long unused is freed, and with the last creature that wears it', () => {
    const old = createEnemyModel(foe('crab', 'old'));
    const worn = meshes(old.body)[0].geometry;
    const freed = vi.fn();
    worn.addEventListener('dispose', freed);
    // the same kind in other colours is another shape
    for (let i = 0; i < 24; i++) prepareFoeShape({ ...foe('crab'), color: `#0000${(16 + i).toString(16)}` });
    expect(freed).toHaveBeenCalledTimes(1);
    expect(foeShapeReady(foe('crab'))).toBe(false);
    disposeObject(old.root);
    expect(freed).toHaveBeenCalledTimes(2);
  });
});
