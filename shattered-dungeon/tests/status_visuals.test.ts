import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import type { StatusKind } from '../src/core/types';
import { statusMarks, updateStatusMarks } from '../src/render/statusVisuals';
const statuses = (...kinds: StatusKind[]) => kinds.map((kind) => ({ kind, duration: 2, power: 1 }));
describe('persistent status marks', () => {
  it('keeps harmful stacked conditions distinct and order independent', () => {
    const first = statusMarks(statuses('healing', 'poison', 'burning', 'paralysis'));
    expect(first).toEqual(statusMarks(statuses('paralysis', 'burning', 'poison', 'healing')));
    expect(new Set(first.map((m) => m.shape)).size).toBe(4);
    expect(new Set(first.map((m) => m.color)).size).toBe(4);
  });
  it('reuses one mesh and hides it after statuses expire', () => {
    const root = new THREE.Group();
    updateStatusMarks(root, statuses('burning', 'poison'));
    expect(root.children).toHaveLength(1);
    const mark = root.children[0] as THREE.Mesh;
    expect(mark.visible).toBe(true);
    updateStatusMarks(root, statuses('burning'));
    expect(root.children[0]).toBe(mark);
    updateStatusMarks(root, []);
    expect(mark.visible).toBe(false);
    mark.geometry.dispose(); (mark.material as THREE.Material).dispose();
  });
});
