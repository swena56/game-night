import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { generateSewerFloor } from '../src/core/dungeon';
import { REGION_META } from '../src/core/content';
import { hashSeed } from '../src/core/rng';
import { TileType, type RegionId } from '../src/core/types';
import { buildEnvironmentDetails } from '../src/render/environmentDetails';
import { createPrisonerFigure, createQuestNpcMesh, QUEST_NPC_NAMES } from '../src/render/npcModels';
import { sigilDecal } from '../src/render/decals';

/** Wall refs the way the renderer builds them (cell + weathered height). */
function wallsOf(floor: ReturnType<typeof generateSewerFloor>) {
  const walls: { x: number; y: number; h: number }[] = [];
  for (let y = 0; y < floor.height; y++) {
    for (let x = 0; x < floor.width; x++) {
      const t = floor.tiles[y * floor.width + x].type;
      if (t === TileType.Wall || t === TileType.DoorSecret) walls.push({ x, y, h: 1.1 });
    }
  }
  return walls;
}

describe('environment details (rubble, moss, seepage, roots, cobwebs...)', () => {
  const depths: Record<RegionId, number> = { sewers: 2, prison: 7, caves: 12, metropolis: 17, halls: 22 };
  for (const [region, depth] of Object.entries(depths) as [RegionId, number][]) {
    it(`dresses ${region} floors deterministically and only from open tiles`, () => {
      let id = 0;
      const floor = generateSewerFloor(depth, hashSeed(`ATMOS-${region}`), 'normal', () => `e${id++}`);
      const walls = wallsOf(floor);
      const a = buildEnvironmentDetails(floor, walls);
      const b = buildEnvironmentDetails(floor, walls);
      expect(a.length).toBeGreaterThan(2);
      // same seed, same dressing for every player in a shared run
      expect(a.map((d) => d.items.length)).toEqual(b.map((d) => d.items.length));
      expect(a[0].items[0].m.elements).toEqual(b[0].items[0].m.elements);
      for (const d of a) {
        expect(d.inst.count).toBe(d.items.length);
        for (const it of d.items) {
          const t = floor.tiles[it.idx].type;
          // a prop belongs to (shows with) an open tile, never to a wall
          expect(t === TileType.Wall || t === TileType.Void).toBe(false);
          for (const w of it.cut ?? []) expect(w).toBeLessThan(walls.length);
        }
      }
    });
  }
});

describe('quest NPC figures', () => {
  it('builds a distinct figure for every quest-giver, turned toward the hero rather than spun', () => {
    expect(QUEST_NPC_NAMES).toContain('Drowned Lamplighter');
    const sizes = new Set<string>();
    for (const name of QUEST_NPC_NAMES) {
      const g = createQuestNpcMesh(name);
      expect(g.name).toBe(`npc:${name}`);
      expect(g.userData.idle).toBe(true);
      expect(g.userData.bob).toBeUndefined();
      const box = new THREE.Box3().setFromObject(g);
      const size = box.getSize(new THREE.Vector3());
      // about hero height, standing on the floor
      expect(size.y).toBeGreaterThan(0.6);
      expect(size.y).toBeLessThan(1.6);
      expect(box.min.y).toBeGreaterThan(-0.05);
      let verts = 0;
      g.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) verts += m.geometry.attributes.position.count;
      });
      sizes.add(`${verts}`);
    }
    // no two are the same model
    expect(sizes.size).toBe(QUEST_NPC_NAMES.length);
    // every quest-giver the dungeon can place has its own figure
    for (const n of ['Sluice Warden', "Turnkey's Widow", 'Lost Cartographer', 'Ashen Fencing Master', 'Exiled Rodwright', 'Ogre Smith', 'Grinning Broker']) {
      expect(QUEST_NPC_NAMES).toContain(n);
    }
  });

  it('keeps the shackled prisoner still', () => {
    expect(createPrisonerFigure().userData.idle).toBe(false);
  });

  it('gives the lantern and candle bearers a flame to flicker', () => {
    expect(createQuestNpcMesh('Drowned Lamplighter').userData.glow).toBeTruthy();
    expect(createQuestNpcMesh("Turnkey's Widow").userData.glow).toBeTruthy();
  });
});

describe('ground sigils', () => {
  it('fall back to a thin ring where there is no canvas, and stay tintable', () => {
    const s = sigilDecal('status', 0xf97316, 0.4, 0.78);
    const mat = s.material as THREE.MeshBasicMaterial;
    mat.color.setHex(0x22c55e);
    expect(mat.color.getHex()).toBe(0x22c55e);
    expect(mat.transparent).toBe(true);
    expect(mat.depthWrite).toBe(false);
  });
});

describe('cold fill without blue patches', () => {
  it('keeps every region ambient sky low in saturation (no saturated blue fill)', () => {
    for (const meta of Object.values(REGION_META)) {
      if (meta.id === 'halls') continue; // the ashen sanctum is lit red by its lava
      const c = new THREE.Color(meta.ambientSky);
      const hsl = { h: 0, s: 0, l: 0 };
      c.getHSL(hsl);
      expect(hsl.s).toBeLessThan(0.2);
      // and the ground bounce is warm (reflected torchlight), not blue
      const g = new THREE.Color(meta.ambientGround);
      expect(g.r).toBeGreaterThanOrEqual(g.b);
    }
  });
});
