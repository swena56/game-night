import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createHeroModel } from '../src/render/models';
import { ITEM_TEMPLATES, createItemFromTemplate } from '../src/core/content';
import type { HeroClass, HeroEquipment } from '../src/core/types';

const HEROES: HeroClass[] = ['warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'];
const HEADS = Object.keys(ITEM_TEMPLATES).filter((k) => ITEM_TEMPLATES[k].category === 'head');
const dressed = (c: HeroClass, armor: string, head: string | null) => createHeroModel(c, {
  weapon: null, ring: null, armor: createItemFromTemplate(armor, 'a'), head: head ? createItemFromTemplate(head, 'h') : null,
} as HeroEquipment);

const box = (c: HeroClass, armor: string, head: string) => new THREE.Box3().setFromObject(dressed(c, armor, head).body);
/** Height, width and depth from above the shoulders: what tells two heroes in the same helmet apart. */
const top = (c: HeroClass, head: string) => {
  const pts: number[] = [], v = new THREE.Vector3(), root = dressed(c, 'mail_armor', head).body;
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return;
    const p = m.geometry.getAttribute('position');
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); if (v.y > 0.9) pts.push(v.x, v.y, v.z); }
  });
  return pts.map((n) => n.toFixed(2)).sort().join();
};

describe('a hero shows through the armour', () => {
  it('knows the kinds of headwear', () => expect(HEADS.length).toBeGreaterThanOrEqual(8));

  for (const head of HEADS) it(`six heroes in ${head} have six shapes`, () => {
    expect(new Set(HEROES.map((c) => top(c, head))).size).toBe(HEROES.length);
  });

  it('nobody grows out of their tile', () => {
    for (const c of HEROES) for (const head of HEADS) {
      const b = box(c, 'plate_armor', head);
      expect(b.max.y, `${c} ${head}`).toBeLessThan(1.45);
      expect(b.min.y, `${c} ${head}`).toBeGreaterThan(-0.05);
    }
  });
});
