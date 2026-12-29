import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { disposeMaterial, ownedTexture } from '../src/render/scene';

describe('per-object textures are freed with their material (soak leak fix)', () => {
  it('disposes owned maps, keeps shared ones', () => {
    const owned = ownedTexture(new THREE.Texture());
    const shared = new THREE.Texture();
    let ownedFreed = 0, sharedFreed = 0;
    owned.addEventListener('dispose', () => ownedFreed++);
    shared.addEventListener('dispose', () => sharedFreed++);
    disposeMaterial(new THREE.MeshBasicMaterial({ map: shared, alphaMap: owned }));
    expect(ownedFreed).toBe(1);
    expect(sharedFreed).toBe(0);
  });
});
