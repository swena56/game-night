import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import type { StatusKind } from '../src/core/types';
import { STATUS_META } from '../src/core/status';
import { createHeroModel } from '../src/render/models';
import { harmColor, STATUS_VISUAL_KINDS, statusMarks, updateStatusMarks } from '../src/render/statusVisuals';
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
  it('rings a foe for the worst harm only, never for a boon', () => {
    const boons = (Object.keys(STATUS_META) as StatusKind[]).filter((k) => STATUS_META[k].positive);
    expect(boons.length).toBeGreaterThan(5);
    expect(harmColor(statuses(...boons))).toBeNull();
    expect(harmColor([{ kind: 'burning', duration: 0, power: 1 }])).toBeNull();
    expect(harmColor(statuses('poison', 'haste', 'burning'))).toBe(0xf97316);
    for (const k of Object.keys(STATUS_META) as StatusKind[]) if (!STATUS_META[k].positive) expect(harmColor(statuses(k)), k).not.toBeNull();
  });
  it('a hero carries no ring, and marks only for harm', () => {
    for (const heroClass of ['warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'] as const) expect(createHeroModel(heroClass).statusRing).toBeUndefined();
    const root = new THREE.Group();
    updateStatusMarks(root, statuses('healing', 'haste', 'braced'), true);
    expect(root.children).toHaveLength(0);
    updateStatusMarks(root, statuses('healing', 'burning'), true);
    expect(root.children[0].userData.signature).toBe('burning');
    updateStatusMarks(root, statuses('healing'), true);
    expect(root.children[0].visible).toBe(false);
  });

  it('passes over an effect it does not know, from another version, instead of losing the view', () => {
    const odd = [{ kind: 'gone_since', duration: 5, power: 1 }] as unknown as Parameters<typeof harmColor>[0];
    const root = new THREE.Group();
    expect(harmColor(odd)).toBeNull();
    expect(() => { updateStatusMarks(root, odd); updateStatusMarks(root, odd, true); }).not.toThrow();
    expect(root.children).toHaveLength(0);
  });
});
