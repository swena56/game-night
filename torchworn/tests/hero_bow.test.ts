import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createHeroModel } from '../src/render/models';
import { poseBowString } from '../src/render/bowString';
import type { Item } from '../src/core/types';

describe('huntress bow', () => {
  it.each([1, 3, 5])('keeps its grip at the off-hand glove with tier %i armor', (tier) => {
    const armor = { tier } as Item;
    const hero = createHeroModel('huntress', { armor, weapon: null, ring: null });
    const bow = hero.body.getObjectByName('huntressBow')!;
    const glove = hero.body.getObjectByName('offHandGlove')!;
    expect(bow).toBeDefined();
    expect(glove).toBeDefined();
    hero.root.updateMatrixWorld(true);
    expect(bow.getWorldPosition(new THREE.Vector3()).distanceTo(glove.getWorldPosition(new THREE.Vector3()))).toBeLessThan(1e-6);
    expect(new THREE.Box3().setFromObject(bow).min.y).toBeGreaterThan(0);
  });
  it('keeps the two halves of its string and the arrow apart, so that it can be drawn', () => {
    const string = createHeroModel('huntress', { armor: null, weapon: null, ring: null }).body.getObjectByName('bowString')!;
    expect(string.children).toHaveLength(3);
    const [top, bottom, arrow] = string.children;
    poseBowString(string, 1);
    expect(arrow.visible).toBe(true);
    const drawn = arrow.position.z;
    poseBowString(string, 0);
    expect(arrow.visible).toBe(false);
    expect(drawn).toBeLessThan(arrow.position.z);
    expect(top.position.y).toBeGreaterThan(bottom.position.y);
  });
});
