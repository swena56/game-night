import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import type { StatusKind } from '../src/core/types';
import { STATUS_META } from '../src/core/status';
import { STATUS_VISUAL_KINDS, statusMarks, updateStatusMarks } from '../src/render/statusVisuals';
const statuses = (...kinds: StatusKind[]) => kinds.map((kind) => ({ kind, duration: 2, power: 1 }));
describe('persistent status marks', () => {
  it('provides every HUD status with a matching actor color and a descriptive label', () => {
    const kinds = Object.keys(STATUS_META) as StatusKind[];
    expect([...STATUS_VISUAL_KINDS].sort()).toEqual([...kinds].sort());
    for (const kind of kinds) {
      const meta = STATUS_META[kind];
      const [mark] = statusMarks(statuses(kind));
      expect(meta.shape.trim()).not.toBe('');
      expect(meta.label.trim()).not.toBe('');
      expect(meta.description.trim()).not.toBe('');
      expect(mark.color).toBe(Number.parseInt(meta.color.slice(1), 16));
      expect(mark.shape).toBeTruthy();
    }
  });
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
    const positions = mark.geometry.getAttribute('position');
    for (let i = 0; i < positions.count; i++) expect(positions.getY(i)).toBeGreaterThan(0.5);
    updateStatusMarks(root, statuses('burning'));
    expect(root.children[0]).toBe(mark);
    updateStatusMarks(root, [{ kind: 'burning', duration: 0, power: 1 }]);
    expect(mark.visible).toBe(false);
    mark.geometry.dispose(); (mark.material as THREE.Material).dispose();
  });
  it('distinguishes poison from corrosion and ignores expired conditions', () => {
    const marks = statusMarks([...statuses('poison', 'corrosion'), { kind: 'burning', duration: 0, power: 1 }]);
    expect(marks.map((mark) => mark.kind)).toEqual(['poison', 'corrosion']);
    expect(marks[0].shape).not.toBe(marks[1].shape);
  });
});
