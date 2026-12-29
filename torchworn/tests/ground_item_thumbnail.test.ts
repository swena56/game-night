import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import type { Item } from '../src/core/types';
import { createGroundItemMesh } from '../src/render/models';
import { createItemFromTemplate } from '../src/core/content';
import { LEGENDARY_DEFS } from '../src/core/legendaryData';

const item: Item = {
  id: 'item', templateId: 'artifact_test', name: 'Artifact', category: 'wand',
  quantity: 1, stackable: false, level: 0, identified: true, cursed: false,
  cursedKnown: false, value: 1, color: '#aabbcc', description: '',
};

describe('ground item thumbnail effects', () => {
  it('gives every named legendary a dedicated model while retaining its rarity effects', () => {
    for (const def of LEGENDARY_DEFS) {
      const root = createGroundItemMesh(createItemFromTemplate(def.id, def.id), def.color);
      const model = root.getObjectByName(`ground:${def.id}`);
      expect(model, def.id).toBeDefined();
      expect(model!.children.length, def.id).toBeGreaterThan(0);
      expect(root.children.filter((child) => child.userData.isAura), def.id).toHaveLength(2);
    }
  });

  it('shows studded gloves as a glove rather than the sword fallback', () => {
    const root = createGroundItemMesh(createItemFromTemplate('studded_gloves', 'gloves'), '#aabbcc');
    expect(root.getObjectByName('studded_gloves')).toBeDefined();
  });

  it('uses recognizable models for identified tools and classic artifacts', () => {
    for (const id of ['artifact_chains', 'artifact_hourglass', 'artifact_chalice', 'artifact_horn', 'artifact_bell', 'artifact_lantern', 'artifact_censer', 'spirit_bow', 'holy_tome', 'cloak_of_shadows', 'lore_page', 'throwing_knife', 'fishing_spear', 'pickaxe', 'throwing_bola', 'smoke_bomb', 'caltrops']) {
      const model = createGroundItemMesh(createItemFromTemplate(id, id), '#cccccc').getObjectByName(`ground:${id}`);
      expect(model, id).toBeDefined();
      expect(model!.children.length, id).toBeGreaterThan(0);
    }
  });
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
