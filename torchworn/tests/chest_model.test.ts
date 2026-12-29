import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { buildChest, CHEST_D, CHEST_LID_OPEN, CHEST_OPEN_DURATION, CHEST_RIM_Y, CHEST_W, chestLidAngle } from '../src/render/chestModel';
import { createChestMesh } from '../src/render/models';

const meshSig = (root: THREE.Object3D) => {
  const out: string[] = [];
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) out.push(`${(m.material as THREE.Material).uuid}:${m.geometry.attributes.position.count}`);
  });
  return out.sort().join('|');
};

describe('treasure chest model', () => {
  it('keeps the old footprint and a low, readable height', () => {
    const { root } = buildChest();
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root);
    expect(box.max.x - box.min.x).toBeLessThanOrEqual(0.66);
    expect(box.max.z - box.min.z).toBeLessThanOrEqual(0.46);
    expect(box.min.y).toBeGreaterThanOrEqual(-0.001);
    expect(box.max.y).toBeGreaterThan(0.4);
    expect(box.max.y).toBeLessThan(0.5);
  });

  it('opens by turning the lid only: closed and open are the same geometry', () => {
    const shut = createChestMesh(false), open = createChestMesh(true);
    expect(meshSig(open)).toBe(meshSig(shut));
    expect((shut.userData.chestLid as THREE.Object3D).rotation.x).toBe(0);
    expect((open.userData.chestLid as THREE.Object3D).rotation.x).toBeCloseTo(CHEST_LID_OPEN);
  });

  it('a dormant mimic is the very same chest', () => {
    expect(meshSig(createChestMesh(false, true))).toBe(meshSig(createChestMesh(false)));
    // wakened, it grows a mouth
    expect(meshSig(createChestMesh(true, true))).not.toBe(meshSig(createChestMesh(true)));
  });

  it('the lid never dips into the box as it swings on its hinges', () => {
    const { root, lid } = buildChest();
    const v = new THREE.Vector3();
    const bad: string[] = [];
    for (let a = 0; a >= CHEST_LID_OPEN - 0.08; a -= 0.1) {
      lid.rotation.x = a;
      root.updateMatrixWorld(true);
      lid.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        const p = m.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld);
          const inside = Math.abs(v.x) < CHEST_W / 2 - 0.01 && Math.abs(v.z) < CHEST_D / 2 - 0.01 && v.y < CHEST_RIM_Y - 0.003;
          if (inside && bad.length < 5) bad.push(`angle ${a.toFixed(2)} vertex ${v.toArray().map((n) => n.toFixed(3))}`);
        }
      });
    }
    expect(bad).toEqual([]);
  });

  it('swings open with weight: starts shut, settles open, no jumps, small overshoot', () => {
    expect(chestLidAngle(0)).toBe(0);
    expect(chestLidAngle(CHEST_OPEN_DURATION + 0.1)).toBe(CHEST_LID_OPEN);
    let prev = 0, min = 0;
    for (let t = 0; t <= CHEST_OPEN_DURATION + 0.05; t += 0.01) {
      const a = chestLidAngle(t);
      expect(Number.isFinite(a)).toBe(true);
      expect(Math.abs(a - prev)).toBeLessThan(0.15);
      min = Math.min(min, a);
      prev = a;
    }
    expect(min).toBeLessThan(CHEST_LID_OPEN); // it knocks past the stop
    expect(min).toBeGreaterThan(CHEST_LID_OPEN - 0.1);
    // slow off the mark: still nearly shut a tenth of a second in
    expect(chestLidAngle(0.1)).toBeGreaterThan(-0.08);
  });
});
