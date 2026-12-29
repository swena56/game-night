import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createEnemyFromTemplate } from '../src/core/content';
import { buildMonster } from '../src/render/monsterModels';

const KINDS = ['crab', 'swarm', 'mire_sovereign', 'evil_eye', 'vaelor', 'mimic', 'spark_automaton', 'slime', 'spinner', 'arcane_ward',
  // TW-501: the twelve rebuilt for 1.6
  'bat', 'dwarf_ghoul', 'monk_enemy', 'skeleton', 'scavenger', 'thief', 'necromancer', 'shaman', 'dwarf_warlock', 'cinder_herald', 'cultist_acolyte'] as const;

describe('sculpted monster models (round 2)', () => {
  it.each(KINDS)('%s builds finite geometry with a sensible footprint', (kind) => {
    const body = new THREE.Group();
    const enemy = createEnemyFromTemplate(kind, kind, 1, 1);
    expect(buildMonster({ body, enemy, main: new THREE.MeshStandardMaterial(), accent: new THREE.MeshStandardMaterial() })).toBe(true);
    body.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(body);
    expect(Number.isFinite(box.min.x + box.min.y + box.min.z + box.max.x + box.max.y + box.max.z)).toBe(true);
    const size = box.getSize(new THREE.Vector3());
    expect(size.y).toBeGreaterThan(0.1);
    expect(size.y).toBeLessThan(1.6);
    expect(Math.max(size.x, size.z)).toBeLessThan(1.8);
    let meshes = 0;
    body.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) meshes++;
      const g = (o as THREE.Mesh).geometry as THREE.BufferGeometry | undefined;
      if (g?.attributes.position) for (const v of g.attributes.position.array) expect(Number.isFinite(v)).toBe(true);
    });
    expect(meshes).toBeGreaterThan(4);
  });

  it('fills the shrieker\'s wings: a bare outline extrudes to nothing', () => {
    const body = new THREE.Group();
    const enemy = createEnemyFromTemplate('bat', 'bat', 1, 1);
    buildMonster({ body, enemy, main: new THREE.MeshStandardMaterial(), accent: new THREE.MeshStandardMaterial() });
    const wings = body.children.filter((o) => (o as THREE.Mesh).geometry.type === 'ShapeGeometry') as THREE.Mesh[];
    expect(wings).toHaveLength(2);
    const up = wings.map((w) => {
      const n = w.geometry.attributes.normal;
      expect(w.geometry.index!.count).toBeGreaterThan(30);
      return Math.sign(n.getY(0));
    });
    expect(up[0]).toBe(up[1]); // both lit from the same side
  });
});
