import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createHeroModel } from '../src/render/models';

describe('warrior shield', () => {
  it('keeps the inset face clear of the rim after the shield parts are merged', () => {
    const shield = createHeroModel('warrior').shieldPivot!;
    // Sample inside the inset but away from its boss and rivets. Transform the
    // ray with the pivot so this measures geometry in the shield's own frame.
    shield.updateWorldMatrix(true, true);
    const origin = shield.localToWorld(new THREE.Vector3(0.11, 0.04, 1));
    const direction = new THREE.Vector3(0, 0, -1).transformDirection(shield.matrixWorld);
    const hits = new THREE.Raycaster(origin, direction).intersectObject(shield, true);
    const depths = hits.map((hit) => shield.worldToLocal(hit.point.clone()).z);
    expect(depths.some((z) => Math.abs(z - 0.068) < 0.0001)).toBe(true);
    expect(depths.some((z) => Math.abs(z - 0.062) < 0.0001)).toBe(true);
    expect(Math.max(...depths)).toBeGreaterThan(0.062 + 0.004);
  });
});
