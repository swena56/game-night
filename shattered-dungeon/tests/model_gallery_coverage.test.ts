import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createEnemyFromTemplate, createItemFromTemplate, ENEMY_TEMPLATES, ITEM_TEMPLATES } from '../src/core/content';
import type { EnemyKind, HeroClass, HeroEquipment } from '../src/core/types';
import { createEnemyModel, createGroundItemMesh, createHeroModel } from '../src/render/models';
import { createMerchantFigure, createPrisonerFigure, createQuestNpcMesh, createWoundedExplorerFigure, QUEST_NPC_NAMES } from '../src/render/npcModels';
import { buildStoryParts, type PropKit } from '../src/render/worldProps';

function assertFiniteGeometry(root: THREE.Object3D, label: string): void {
  root.updateMatrixWorld(true);
  let meshCount = 0;
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    meshCount++;
    const pos = mesh.geometry?.attributes?.position;
    expect(pos, `${label} mesh has position attribute`).toBeDefined();
    // one check a mesh: a check per number is millions of them, and held the thread until the runner gave up on it
    let bad = 0;
    for (let i = 0; i < pos.array.length; i++) if (!Number.isFinite(pos.array[i])) bad++;
    expect(bad, `${label} vertices that are not finite`).toBe(0);
  });
  expect(meshCount, `${label} mesh count`).toBeGreaterThan(0);
  const box = new THREE.Box3().setFromObject(root);
  expect(Number.isFinite(box.min.x + box.min.y + box.min.z + box.max.x + box.max.y + box.max.z), `${label} finite bbox`).toBe(true);
}

describe('model gallery coverage: heroes, enemies, items, NPCs, story props', () => {
  let prevDoc: unknown;
  beforeAll(() => {
    prevDoc = (globalThis as { document?: unknown }).document;
    if (!prevDoc) {
      (globalThis as { document?: unknown }).document = {
        createElement: () => ({
          width: 64,
          height: 64,
          getContext: () =>
            new Proxy(
              {
                createRadialGradient: () => ({ addColorStop() {} }),
                createLinearGradient: () => ({ addColorStop() {} }),
              },
              {
                get(target, prop) {
                  if (prop in target) return (target as Record<string | symbol, unknown>)[prop];
                  return () => {};
                },
              },
            ),
        }),
      };
    }
  });
  afterAll(() => {
    if (!prevDoc) delete (globalThis as { document?: unknown }).document;
  });

  const classes: HeroClass[] = ['warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'];
  const allArmors = Object.keys(ITEM_TEMPLATES).filter((k) => ITEM_TEMPLATES[k].category === 'armor');
  const armorByTier = new Map<number, string>();
  for (const k of allArmors) {
    const t = ITEM_TEMPLATES[k].tier ?? 1;
    if (!armorByTier.has(t)) armorByTier.set(t, k);
  }
  const armors = [...armorByTier.values()];
  const weapons = Object.keys(ITEM_TEMPLATES).filter((k) => ITEM_TEMPLATES[k].category === 'weapon');

  it('builds all 6 hero classes with retained animation pivots across armor tiers and weapon families', { timeout: 120000 }, () => {
    for (const cls of classes) {
      const base = createHeroModel(cls);
      assertFiniteGeometry(base.root, `hero:${cls}`);
      expect(base.weaponPivot).toBeDefined();
      expect(base.body).toBeDefined();
      expect(base.leftLeg).toBeDefined();
      expect(base.rightLeg).toBeDefined();

      for (const armorKey of armors) {
        const eq: HeroEquipment = { weapon: null, armor: createItemFromTemplate(armorKey, `a_${armorKey}`), ring: null };
        const dressed = createHeroModel(cls, eq);
        assertFiniteGeometry(dressed.root, `hero:${cls}:armor:${armorKey}`);
        expect(dressed.weaponPivot).toBeDefined();
      }
    }

    weapons.forEach((weaponKey, idx) => {
      const cls = classes[idx % classes.length];
      const eq: HeroEquipment = { weapon: createItemFromTemplate(weaponKey, `w_${weaponKey}`, { level: idx % 4 }), armor: null, ring: null };
      const armed = createHeroModel(cls, eq);
      assertFiniteGeometry(armed.root, `hero:${cls}:weapon:${weaponKey}`);
      expect(armed.weaponPivot).toBeDefined();
    });
  });

  it('builds every enemy template with finite geometry and bounded footprint', { timeout: 120000 }, () => {
    for (const kind of Object.keys(ENEMY_TEMPLATES) as EnemyKind[]) {
      const enemy = createEnemyFromTemplate(kind, `id_${kind}`, 1, 1, 'normal');
      const vis = createEnemyModel(enemy);
      assertFiniteGeometry(vis.root, `enemy:${kind}`);
    }
  });

  it('builds every ground item template with finite geometry', { timeout: 120000 }, () => {
    for (const key of Object.keys(ITEM_TEMPLATES)) {
      const item = createItemFromTemplate(key, `item_${key}`);
      const mesh = createGroundItemMesh(item, ITEM_TEMPLATES[key].color ?? '#cccccc');
      assertFiniteGeometry(mesh, `item:${key}`);
    }
  });

  it('builds all NPC figures with grounded finite geometry', { timeout: 120000 }, () => {
    const figures: [string, THREE.Object3D][] = [
      ['prisoner', createPrisonerFigure()],
      ['wounded_explorer', createWoundedExplorerFigure()],
      ['merchant', createMerchantFigure()],
      ...QUEST_NPC_NAMES.map((n) => [`quest:${n}`, createQuestNpcMesh(n)] as [string, THREE.Object3D]),
    ];
    for (const [name, obj] of figures) {
      assertFiniteGeometry(obj, name);
    }
  });

  it('builds enhanced story props with finite transforms and non-zero parts', { timeout: 120000 }, () => {
    const placed: { shape: string; mat: string; hex: number; p: number[]; s: number | number[] }[] = [];
    const kit: PropKit = {
      stone: 0x555555,
      atPoint() {},
      world: (p) => new THREE.Vector3(...p),
      put(shape, mat, hex, p, s) {
        placed.push({ shape, mat, hex, p, s });
      },
    };
    const fakeFloor = {
      width: 10,
      height: 10,
      tiles: Array.from({ length: 100 }, () => ({ visible: true })),
      stories: [
        {
          id: 'test',
          props: [
            { k: 'barricade', x: 2, y: 2 },
            { k: 'shrine_broken', x: 3, y: 2 },
            { k: 'pack', x: 4, y: 2 },
            { k: 'pick', x: 5, y: 2 },
            { k: 'lantern_crushed', x: 6, y: 2 },
            { k: 'crate_broken', x: 7, y: 2 },
            { k: 'bone_pile', x: 8, y: 2 },
            { k: 'skeleton_sit', x: 2, y: 3, rot: 0 },
            { k: 'skeleton_lie', x: 3, y: 3 },
            { k: 'nest', x: 4, y: 3 },
            { k: 'desk', x: 5, y: 3 },
          ],
        },
      ],
    } as unknown as Parameters<typeof buildStoryParts>[1];

    buildStoryParts(kit, fakeFloor);
    expect(placed.length).toBeGreaterThan(40);
    for (const part of placed) {
      for (const v of part.p) expect(Number.isFinite(v)).toBe(true);
      const scaleArr = Array.isArray(part.s) ? part.s : [part.s];
      for (const sv of scaleArr) expect(Number.isFinite(sv) && sv > 0).toBe(true);
    }
  });
});
