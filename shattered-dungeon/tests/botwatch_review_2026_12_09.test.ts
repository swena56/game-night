import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { createStairsMesh, tintPerilousStairs } from '../src/render/models';
import { createMerchantFigure, createShopRugMesh, createShopStallMesh, STALL_TOP } from '../src/render/npcModels';

const meshes = (o: THREE.Object3D) => {
  const out: THREE.Mesh[] = [];
  o.traverse((c) => (c as THREE.Mesh).isMesh && out.push(c as THREE.Mesh));
  return out;
};

describe('botwatch review 2026-12-09', () => {
  it('perilous stairs only recolour the glowing accent, not the whole flight', () => {
    const stairs = createStairsMesh(true, 'sewers');
    const before = meshes(stairs).map((m) => (m.material as THREE.MeshStandardMaterial).color.getHex());
    tintPerilousStairs(stairs);
    const after = meshes(stairs).map((m) => (m.material as THREE.MeshStandardMaterial).color.getHex());
    const red = after.filter((c) => c === 0x7f1d1d).length;
    expect(red).toBeGreaterThan(0);
    // treads, risers, stringers and trim keep their stone and wood colours
    expect(red).toBeLessThan(after.length / 3);
    expect(after.filter((c, i) => c !== before[i]).length).toBe(red);
  });

  it('the shop has a merchant who turns to the hero, and a stall under each ware', () => {
    const merchant = createMerchantFigure();
    expect(merchant.userData.idle).toBe(true);
    expect(merchant.userData.glow).toBeTruthy();
    expect(merchant.children.length).toBeGreaterThanOrEqual(2);

    const stall = createShopStallMesh(84, 140, 2);
    const box = new THREE.Box3().setFromObject(stall);
    expect(box.max.y).toBeGreaterThanOrEqual(STALL_TOP - 0.01);
    expect(box.max.x - box.min.x).toBeLessThan(0.8);
    // a sold stall is an empty table
    const parts = meshes(createShopStallMesh()).reduce((n, m) => n + ((m.userData.mergedParts as number | undefined) ?? 1), 0);
    expect(parts).toBeGreaterThan(4);
    expect(meshes(createShopRugMesh(4, 2)).length).toBe(3);
  });

  it('the dev test map carries a shop, a fire patch and perilous stairs to check those looks', () => {
    const eng = new GameEngine({ seed: 'TESTMAP', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    eng.debugLoadTestMap(1);
    const f = eng.getFloor();
    expect(f.rooms.some((r) => r.kind === 'shop')).toBe(true);
    expect(f.merchant?.kind).toBe('arcanist'); // the one with every service (economy overhaul)
    expect(f.shopItems.length).toBeGreaterThanOrEqual(8);
    expect(f.shopItems.filter((s) => s.isDeal)).toHaveLength(1);
    expect(f.perilousStairs).toEqual(f.exit);
    expect(f.tiles.some((t) => t.fire > 0)).toBe(true);
    // walking into the market corner opens the shop
    eng.state.hero.x = 26;
    eng.state.hero.y = 12;
    expect(eng.isInShop()).toBe(true);
  });
});
