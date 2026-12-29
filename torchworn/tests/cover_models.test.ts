import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import {
  createBasinMesh, createBrazierMesh, createCrateMesh, createFungusMesh, createLedgeMesh, createMirrorMesh, createPillarMesh,
  createPuffShroomMesh, LEDGE_TOP,
} from '../src/render/coverModels';

const MODELS: Record<string, (seed: number) => THREE.Group> = {
  crate: (s) => createCrateMesh(s),
  mimic: (s) => createCrateMesh(s, true),
  pillar: createPillarMesh,
  brazier: createBrazierMesh,
  mirror: () => createMirrorMesh(),
  ledge: createLedgeMesh,
  basin: createBasinMesh,
  fungus: createFungusMesh,
  puff: createPuffShroomMesh,
};

describe('cover and flora tile models', () => {
  for (const [name, make] of Object.entries(MODELS)) {
    it(`${name}: many parts, few draws, shared materials, fits its tile`, () => {
      for (const seed of [0, 7, 412]) {
        const g = make(seed);
        let parts = 0;
        let draws = 0;
        g.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (!mesh.isMesh) return;
          draws++;
          parts += (mesh.userData.mergedParts as number | undefined) ?? 1;
          expect((mesh.material as THREE.Material).userData.shared).toBe(true);
        });
        expect(parts).toBeGreaterThanOrEqual(8);
        expect(draws).toBeLessThanOrEqual(7);
        const box = new THREE.Box3().setFromObject(g);
        for (const v of [box.min.x, box.min.z, box.max.x, box.max.z]) expect(Math.abs(v)).toBeLessThan(0.62);
        expect(box.min.y).toBeGreaterThan(-0.06);
      }
    });
  }

  it('the ledge top is where actors stand', () => {
    const top = new THREE.Box3().setFromObject(createLedgeMesh(3)).max.y;
    expect(Math.abs(top - LEDGE_TOP)).toBeLessThan(0.02);
  });
});
