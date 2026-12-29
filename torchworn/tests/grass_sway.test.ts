import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { swayGrass } from '../src/render/grassSway';

describe('grass animation', () => {
  it('keeps moss and mushrooms finite and restores the blade pose for reduced motion', () => {
    const group = new THREE.Group();
    const moss = new THREE.Object3D(), mushroom = new THREE.Object3D(), blade = new THREE.Object3D();
    blade.userData.sway = 0.4;
    blade.userData.swayBase = -0.2;
    group.add(moss, mushroom, blade);
    swayGrass(group, 1, false);
    expect(Number.isFinite(moss.rotation.z)).toBe(true);
    expect(Number.isFinite(mushroom.rotation.z)).toBe(true);
    expect(blade.rotation.z).not.toBe(-0.2);
    swayGrass(group, 1, true);
    expect(blade.rotation.z).toBe(-0.2);
  });
});
