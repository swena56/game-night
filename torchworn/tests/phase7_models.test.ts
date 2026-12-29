import { coloursOf } from './paintedLook';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { generateSewerFloor } from '../src/core/dungeon';
import { hashSeed } from '../src/core/rng';
import { TileType, type DungeonFloor, type RegionId } from '../src/core/types';
import { buildRoomThemes } from '../src/render/roomThemes';
import { buildEnvironmentDetails } from '../src/render/environmentDetails';
import { createBridgeMesh, createPressurePlateMesh, createPushBlockMesh, createStairsMesh } from '../src/render/models';

const depths: Record<RegionId, number> = { sewers: 2, prison: 7, caves: 12, metropolis: 17, halls: 22 };
const REGIONS = Object.keys(depths) as RegionId[];

function wallsOf(floor: DungeonFloor) {
  const walls: { x: number; y: number; h: number }[] = [];
  for (let y = 0; y < floor.height; y++) {
    for (let x = 0; x < floor.width; x++) {
      const t = floor.tiles[y * floor.width + x].type;
      if (t === TileType.Wall || t === TileType.DoorSecret) walls.push({ x, y, h: 1.1 });
    }
  }
  return walls;
}

/** How far a point sits inside solid rock: 0 on open ground, up to 0.5 at the middle of a wall face, more if buried. */
function rockDepth(floor: DungeonFloor, px: number, pz: number): number {
  const tx = Math.round(px);
  const ty = Math.round(pz);
  const solid = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= floor.width || y >= floor.height) return true;
    const t = floor.tiles[y * floor.width + x].type;
    return t === TileType.Wall || t === TileType.DoorSecret || t === TileType.Void;
  };
  if (!solid(tx, ty)) return 0;
  const ox = px - tx;
  const oz = pz - ty;
  let best = Infinity;
  if (!solid(tx + 1, ty)) best = Math.min(best, 0.5 - ox);
  if (!solid(tx - 1, ty)) best = Math.min(best, 0.5 + ox);
  if (!solid(tx, ty + 1)) best = Math.min(best, 0.5 - oz);
  if (!solid(tx, ty - 1)) best = Math.min(best, 0.5 + oz);
  return best;
}

describe('phase 7 models: clipping', () => {
  for (const region of REGIONS) {
    it(`${region}: wall dressing and room props never sit deep inside rock`, () => {
      const bad: string[] = [];
      for (const seed of ['A', 'B', 'C']) {
        let id = 0;
        const floor = generateSewerFloor(depths[region], hashSeed(`CLIP-${region}-${seed}`), 'normal', () => `e${id++}`);
        const walls = wallsOf(floor);
        const sets = [...buildEnvironmentDetails(floor, walls), ...buildRoomThemes(floor, walls).insts];
        const p = new THREE.Vector3();
        for (const d of sets) {
          for (const it of d.items) {
            p.setFromMatrixPosition(it.m);
            if (p.y > 0.95) continue; // moss and loose stones lying on a wall top
            const depth = rockDepth(floor, p.x, p.z);
            // wall-hung things (banners, shackles, roots) sit just behind the face; nothing belongs further in
            if (depth > 0.3) bad.push(`${seed} ${d.inst.name || d.inst.geometry.type} at ${p.x.toFixed(2)},${p.z.toFixed(2)} depth ${depth.toFixed(2)}`);
          }
        }
      }
      expect(bad.slice(0, 10)).toEqual([]);
    });
  }
});

describe('phase 7 models: stairs and props', () => {
  for (const region of REGIONS) {
    for (const down of [true, false]) {
      it(`${region} ${down ? 'down' : 'up'} stairs stay on their tile and cost few draw calls`, () => {
        const g = createStairsMesh(down, region);
        const box = new THREE.Box3().setFromObject(g);
        expect(box.min.x).toBeGreaterThanOrEqual(-0.52);
        expect(box.max.x).toBeLessThanOrEqual(0.52);
        expect(box.min.z).toBeGreaterThanOrEqual(-0.52);
        expect(box.max.z).toBeLessThanOrEqual(0.52);
        if (down) {
          // #2770: cut into the floor - it goes below ground and stands no more than a thin rim above it
          expect(box.min.y).toBeLessThan(-0.5);
          expect(box.min.y).toBeGreaterThanOrEqual(-0.8);
          expect(box.max.y).toBeLessThanOrEqual(region === 'prison' ? 0.11 : 0.02);
        } else {
          expect(box.min.y).toBeGreaterThanOrEqual(-0.01);
        }
        let meshes = 0;
        g.traverse((o) => {
          if ((o as THREE.Mesh).isMesh) meshes++;
        });
        expect(meshes).toBeLessThanOrEqual(12);
        // a glowing marker that perilous stairs can recolour
        let glow = 0;
        g.traverse((o) => {
          const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
          if (m?.emissive && m.emissiveIntensity > 0) glow++;
        });
        expect(glow).toBeGreaterThan(0);
      });
    }
  }

  it('regions get their own stair stone', () => {
    const colours = REGIONS.map((r) => {
      const hexes: string[] = [];
      createStairsMesh(true, r).traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
        if (m?.color && m.emissive?.getHex() === 0) hexes.push(...coloursOf(o as THREE.Mesh));
      });
      return hexes.sort().join(',');
    });
    expect(new Set(colours).size).toBe(REGIONS.length);
  });

  it('plate, push block and bridge are built from several parts', () => {
    for (const make of [createPressurePlateMesh, createPushBlockMesh, createBridgeMesh]) {
      let parts = 0;
      make().traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh) parts += (mesh.userData.mergedParts as number | undefined) ?? 1;
      });
      expect(parts).toBeGreaterThanOrEqual(6);
    }
  });
});
