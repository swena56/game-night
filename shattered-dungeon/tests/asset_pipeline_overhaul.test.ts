import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createHeroModel, createGroundItemMesh, createEnemyModel } from '../src/render/models';
import { createEnemyFromTemplate, createItemFromTemplate, ITEM_TEMPLATES } from '../src/core/content';
import type { HeroClass } from '../src/core/types';
import {
  ASSET_BUDGETS,
  clearExternalAssetOverride,
  disposeAsset,
  exportAssetToGLB,
  getPbrMaps,
  instantiateAsset,
  loadAssetFromGLB,
  measureAsset,
  registerAsset,
  registerExternalAssetOverride,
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

  it('supports asset registration, cloning, external GLB override, and disposal', () => {
    registerAsset('test_dagger', 'weapon', () => buildWeaponMesh({ templateId: 'dagger', level: 1 }));
    const inst = instantiateAsset('test_dagger');
    expect(inst).not.toBeNull();
    assertFiniteGeometry(inst!);

    const override = new THREE.Group();
    override.add(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), new THREE.MeshStandardMaterial()));
    registerExternalAssetOverride('test_dagger', override);
    const overridden = instantiateAsset('test_dagger');
    expect(overridden).not.toBeNull();
    const metrics = measureAsset(overridden!);
    expect(metrics.triangles).toBe(12);

    clearExternalAssetOverride('test_dagger');
    disposeAsset(inst!);
    disposeAsset(overridden!);
  });

  it('round-trips a procedural mesh through GLB export and GLTFLoader', async () => {
    const origFR = globalThis.FileReader;
    if (!origFR) {
      (globalThis as unknown as { FileReader: unknown }).FileReader = class {
        result: ArrayBuffer | string | null = null;
        onloadend: (() => void) | null = null;
        readAsArrayBuffer(blob: Blob) {
          blob.arrayBuffer().then((buf) => { this.result = buf; this.onloadend?.(); });
        }
        readAsDataURL(blob: Blob) {
          blob.arrayBuffer().then((buf) => {
            const b64 = Buffer.from(buf).toString('base64');
            this.result = `data:${blob.type || 'application/octet-stream'};base64,${b64}`;
            this.onloadend?.();
          });
        }
      };
    }
    try {
      const group = new THREE.Group();
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.65, 0.02),
        new THREE.MeshStandardMaterial({ color: 0xb4bec9, metalness: 0.8, roughness: 0.32 })
      );
      const guard = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.03, 0.05),
        new THREE.MeshStandardMaterial({ color: 0xd6a642, metalness: 0.85, roughness: 0.25 })
      );
      group.add(blade, guard);
      const glb = await exportAssetToGLB(group);
      expect(glb.byteLength).toBeGreaterThan(100);
      const loaded = await loadAssetFromGLB(glb);
      assertFiniteGeometry(loaded);
      expect(measureAsset(loaded).triangles).toBe(24);
    } finally {
      if (!origFR) delete (globalThis as unknown as { FileReader?: unknown }).FileReader;
    }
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
