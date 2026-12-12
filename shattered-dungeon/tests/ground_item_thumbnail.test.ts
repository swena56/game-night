import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import type { Item } from '../src/core/types';
import { createGroundItemMesh } from '../src/render/models';

const item: Item = {
  id: 'item', templateId: 'artifact_test', name: 'Artifact', category: 'wand',
  quantity: 1, stackable: false, level: 0, identified: true, cursed: false,
  cursedKnown: false, value: 1, color: '#aabbcc', description: '',
};

describe('ground item thumbnail effects', () => {
  it('can exclude the rarity halo and artifact beam while keeping the item model', () => {
    const root = createGroundItemMesh(item, item.color);
    const effects: THREE.Object3D[] = [];
    root.traverse((child) => {
      if (child.name === 'aura' || child.userData.isAura) effects.push(child);
    });
    expect(effects).toHaveLength(2);
    const originalHeight = new THREE.Box3().setFromObject(root).getSize(new THREE.Vector3()).y;
    effects.forEach((effect) => effect.removeFromParent());
    const remainingHeight = new THREE.Box3().setFromObject(root).getSize(new THREE.Vector3()).y;
    expect(root.children.length).toBeGreaterThan(0);
    expect(originalHeight).toBeGreaterThan(1);
    expect(remainingHeight).toBeLessThan(0.5);
  });
});
