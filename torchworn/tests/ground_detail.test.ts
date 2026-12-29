import { describe, expect, it } from 'vitest';
import { TileType } from '../src/core/types';
import { generateFloor } from '../src/core/dungeon';
import { placeFissures } from '../src/render/volcanic';
import { buildGroundDetail, distanceFrom, GROUND_DETAIL_REGIONS, placeGroundDetail } from '../src/render/groundDetail';

function floorAt(depth: number, seed: number) {
  let n = 0;
  return generateFloor(depth, seed, 'normal', () => `g${n++}`);
}

const GROUND = new Set([TileType.Floor, TileType.Embers, TileType.Grass, TileType.TrapHidden, TileType.TrapRevealed, TileType.TrapTriggered, TileType.PressurePlate]);

describe('ground detail (every region as detailed as the Ashen Sanctum)', () => {
  it('covers each region about as densely as the halls fissures, only on open ground, never side by side', () => {
    const density = (spots: { idx: number }[], f: ReturnType<typeof floorAt>) => spots.length / f.tiles.filter((t) => GROUND.has(t.type)).length;
    let halls = 0;
    for (const s of [11, 12, 13]) {
      const f = floorAt(22, s);
      halls += density(placeFissures(f, f.seed), f) / 3;
    }
    for (const [region, depth] of [['sewers', 3], ['prison', 8], ['caves', 13], ['metropolis', 18]] as const) {
      let d = 0;
      for (const s of [11, 12, 13]) {
        const f = floorAt(depth, s);
        expect(f.region).toBe(region);
        const spots = placeGroundDetail(f, f.seed);
        expect(spots).toEqual(placeGroundDetail(f, f.seed)); // deterministic: every viewer sees the same floor
        for (const sp of spots) {
          expect(GROUND.has(f.tiles[sp.idx].type)).toBe(true);
          expect(sp.variant).toBeGreaterThanOrEqual(0);
          expect(sp.variant).toBeLessThanOrEqual(3);
          expect(Number.isFinite(sp.angle) && Number.isFinite(sp.x) && Number.isFinite(sp.z)).toBe(true);
        }
        d += density(spots, f) / 3;
      }
      expect(d, region).toBeGreaterThan(halls * 0.9);
      expect(d, region).toBeLessThan(0.3);
    }
    expect(GROUND_DETAIL_REGIONS).not.toContain('halls');
  });

  it('gathers marks along the wall foot and streaks run away from the wall', () => {
    let foot = 0, open = 0, footTiles = 0, openTiles = 0;
    for (const s of [1, 2, 3, 4]) {
      const f = floorAt(8, s);
      const wd = distanceFrom(f, (t) => t === TileType.Wall, 3);
      for (let i = 0; i < f.tiles.length; i++) {
        if (!GROUND.has(f.tiles[i].type)) continue;
        if (wd[i] <= 1) footTiles++;
        else if (wd[i] >= 3) openTiles++;
      }
      for (const sp of placeGroundDetail(f, f.seed)) {
        if (wd[sp.idx] <= 1) foot++;
        else if (wd[sp.idx] >= 3) open++;
      }
    }
    expect(foot / footTiles).toBeGreaterThan((open / openTiles) * 2.5);
  });

  it('builds without a canvas (tests, workers) by skipping the layer', () => {
    const f = floorAt(13, 5);
    expect(buildGroundDetail(f, f.seed, { value: 1 })).toBeNull();
  });
});
