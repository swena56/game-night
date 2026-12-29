import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createHeroModel, createGroundItemMesh, createEnemyModel } from '../src/render/models';
import { createEnemyFromTemplate, createItemFromTemplate, ITEM_TEMPLATES } from '../src/core/content';
import type { HeroClass } from '../src/core/types';
import {
  ASSET_BUDGETS,
  getPbrMaps,
  measureAsset,
  seededRng,
} from '../src/render/assetPipeline';
import { buildGroundArmorMesh, buildWeaponMesh, classifyWeaponFamily } from '../src/render/weaponModels';

function assertFiniteGeometry(root: THREE.Object3D): void {
  const box = new THREE.Box3().setFromObject(root);
  expect(Number.isFinite(box.min.x)).toBe(true);
  expect(Number.isFinite(box.min.y)).toBe(true);
  expect(Number.isFinite(box.min.z)).toBe(true);
  expect(Number.isFinite(box.max.x)).toBe(true);
  expect(Number.isFinite(box.max.y)).toBe(true);
  expect(Number.isFinite(box.max.z)).toBe(true);
  expect(box.isEmpty()).toBe(false);
}

describe('Asset pipeline & PBR materials', () => {
  it('generates deterministic procedural PBR normal and roughness maps without DOM', () => {
    for (const kind of ['metal', 'wood', 'leather', 'stone', 'bone', 'cloth'] as const) {
      const maps = getPbrMaps(kind);
      expect(maps.normal).toBeInstanceOf(THREE.DataTexture);
      expect(maps.roughness).toBeInstanceOf(THREE.DataTexture);
      expect(maps.normal.image.width).toBe(128);
      expect(maps.roughness.image.width).toBe(128);
    }
  });

  it('produces deterministic seeded random sequences', () => {
    const a = seededRng(42);
    const b = seededRng(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

});

describe('Hero, weapon, and enemy model quality overhaul', () => {
  const classes: HeroClass[] = ['warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'];

  it('builds all 6 hero classes within triangle and draw-call budgets with preserved pivots', () => {
    for (const c of classes) {
      const vis = createHeroModel(c);
      assertFiniteGeometry(vis.root);
      expect(vis.leftLeg).toBeDefined();
      expect(vis.rightLeg).toBeDefined();
      expect(vis.weaponPivot).toBeDefined();
      if (c === 'warrior') expect(vis.shieldPivot).toBeDefined();
      const metrics = measureAsset(vis.body);
      expect(metrics.triangles).toBeLessThanOrEqual(ASSET_BUDGETS.hero.maxTriangles);
      expect(metrics.drawCalls).toBeLessThanOrEqual(ASSET_BUDGETS.hero.maxDrawCalls);
    }
  });

  it('builds distinct crafted weapon families for both equipped heroes and ground items', () => {
    const weaponIds = Object.keys(ITEM_TEMPLATES).filter((k) => ITEM_TEMPLATES[k].category === 'weapon');
    expect(weaponIds.length).toBeGreaterThan(5);
    const signatures = new Set<string>();
    for (const id of weaponIds) {
      const fam = classifyWeaponFamily(id);
      const item = createItemFromTemplate(id, `ground_${id}`, { level: 2 });
      const ground = createGroundItemMesh(item, ITEM_TEMPLATES[id].color ?? '#cbd5e1');
      assertFiniteGeometry(ground);
      const m = measureAsset(ground);
      expect(m.triangles).toBeLessThanOrEqual(ASSET_BUDGETS.item.maxTriangles);
      signatures.add(`${fam}:${m.triangles}`);
    }
    expect(signatures.size).toBeGreaterThan(4);
  });

  it('builds ground armor cuirasses across tiers 1..5 within budget', () => {
    const mat = new THREE.MeshStandardMaterial({ color: 0x8899aa, metalness: 0.7, roughness: 0.4 });
    for (let tier = 1; tier <= 5; tier++) {
      const armor = buildGroundArmorMesh(tier, mat);
      assertFiniteGeometry(armor);
      expect(measureAsset(armor).triangles).toBeLessThanOrEqual(ASSET_BUDGETS.armor.maxTriangles);
    }
  });

  it('builds overhauled common enemies within budget', () => {
    // Minimal 2D canvas stub for sprite textures in Node
    const origDoc = globalThis.document;
    if (!origDoc) {
      const fakeCtx = {
        fillStyle: '', strokeStyle: '', font: '', textAlign: '', textBaseline: '', lineWidth: 1, lineCap: '',
        fillRect: () => {}, clearRect: () => {}, beginPath: () => {}, arc: () => {}, fill: () => {}, stroke: () => {},
        moveTo: () => {}, lineTo: () => {}, fillText: () => {}, strokeText: () => {},
      };
      (globalThis as unknown as { document: unknown }).document = {
        createElement: () => ({ width: 64, height: 64, getContext: () => fakeCtx }),
      };
    }
    try {
      for (const kind of ['skeleton', 'prison_guard', 'slime', 'rat', 'gnoll'] as const) {
        const enemy = createEnemyFromTemplate(kind, `e_${kind}`, 1, 1, 'normal');
        const vis = createEnemyModel(enemy);
        assertFiniteGeometry(vis.root);
        const metrics = measureAsset(vis.body);
        expect(metrics.triangles).toBeLessThanOrEqual(ASSET_BUDGETS.enemy.maxTriangles);
      }
    } finally {
      if (!origDoc) delete (globalThis as unknown as { document?: unknown }).document;
    }
  });
});
