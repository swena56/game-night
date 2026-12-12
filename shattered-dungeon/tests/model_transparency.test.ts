import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createEnemyFromTemplate } from '../src/core/content';
import { buildMonster } from '../src/render/monsterModels';
import { createQuestNpcMesh } from '../src/render/npcModels';

function materialWithColor(root: THREE.Object3D, color: number): THREE.MeshStandardMaterial {
  let found: THREE.MeshStandardMaterial | undefined;
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      const standard = material as THREE.MeshStandardMaterial;
      if (standard.isMeshStandardMaterial && standard.color.getHex() === color) found = standard;
    }
  });
  expect(found).toBeDefined();
  return found!;
}

describe('translucent character details', () => {
  it.each([
    ['succubus', 0xf9a8d4],
    ['shade_duelist', 0x1e1b4b],
  ] as const)('%s does not write transparent details into the depth buffer', (kind, color) => {
    const body = new THREE.Group();
    const enemy = createEnemyFromTemplate(kind, kind, 1, 1);
    expect(buildMonster({ body, enemy, main: new THREE.MeshStandardMaterial(), accent: new THREE.MeshStandardMaterial() })).toBe(true);
    const material = materialWithColor(body, color);
    expect(material.transparent).toBe(true);
    expect(material.depthTest).toBe(true);
    expect(material.depthWrite).toBe(false);
  });

  it('keeps the widow veil from occluding other translucent effects', () => {
    const material = materialWithColor(createQuestNpcMesh("Turnkey's Widow"), 0x0d0b0f);
    expect(material.transparent).toBe(true);
    expect(material.depthTest).toBe(true);
    expect(material.depthWrite).toBe(false);
  });
});
