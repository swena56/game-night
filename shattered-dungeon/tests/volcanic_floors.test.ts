import { describe, expect, it } from 'vitest';
import { TileType, type DungeonFloor, type TileCell } from '../src/core/types';
import { generateFloor } from '../src/core/dungeon';
import { bakeLavaLight, createLavaMask, lavaDistances, placeFissures, updateLavaMask } from '../src/render/volcanic';

function cell(type: TileType): TileCell {
  return { type, visible: true, explored: true, fire: 0, toxicGas: 0, paralyticGas: 0, variant: 0, roomId: 0 };
}

/** 24×16 room walled round, with a 4×3 lava pool at x 4..7, y 6..8 and a wall stub at x 14. */
function poolFloor(): DungeonFloor {
  const W = 24, H = 16;
  const tiles: TileCell[] = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const edge = x === 0 || y === 0 || x === W - 1 || y === H - 1;
    const lava = x >= 4 && x <= 7 && y >= 6 && y <= 8;
    const stub = x === 14 && y >= 3 && y <= 12;
    tiles.push(cell(edge || stub ? TileType.Wall : lava ? TileType.Lava : TileType.Floor));
  }
  return { width: W, height: H, depth: 22, seed: 7, region: 'halls', tiles } as unknown as DungeonFloor;
}

describe('volcanic floors', () => {
  it('measures ground steps to the nearest lava without passing walls', () => {
    const f = poolFloor();
    const d = lavaDistances(f, 4);
    expect(d[7 * 24 + 4]).toBe(0);
    expect(d[7 * 24 + 3]).toBe(1);
    expect(d[7 * 24 + 9]).toBe(2);
    expect(d[7 * 24 + 12]).toBe(255); // 5 steps away: past the limit
    expect(d[7 * 24 + 14]).toBe(255); // a wall is never ground
  });

  it('gathers fissures along the banks, radiating away from the lava, never crowded or on lava/walls', () => {
    let near = 0, far = 0, outward = 0, total = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const f = poolFloor();
      const dist = lavaDistances(f, 4);
      const spots = placeFissures(f, seed);
      const taken = new Set(spots.map((s) => s.idx));
      for (const s of spots) {
        const t = f.tiles[s.idx].type;
        expect(t === TileType.Lava || t === TileType.Wall).toBe(false);
        expect(taken.has(s.idx - 1) && taken.has(s.idx)).toBe(false);
        if (dist[s.idx] <= 2) near++;
        else far++;
        if (dist[s.idx] === 1) {
          // direction from the pool centre to the tile should agree with the crack's heading
          const x = s.idx % 24, y = Math.floor(s.idx / 24);
          const dx = x - 5.5, dy = y - 7;
          if (Math.cos(s.angle) * dx + Math.sin(s.angle) * dy > 0) outward++;
          total++;
        }
        expect(s.heat).toBeGreaterThan(0);
        expect(s.heat).toBeLessThanOrEqual(1);
      }
    }
    // ~22 bank tiles vs ~250 far tiles per floor, yet the banks hold most of the cracks
    expect(near).toBeGreaterThan(far);
    expect(outward / Math.max(1, total)).toBeGreaterThan(0.8);
  });

  it('keeps fissures sparse on real Ashen Sanctum floors', () => {
    for (const depth of [21, 22, 23, 24]) {
      let id = 1;
      const f = generateFloor(depth, 1000 + depth, 'normal', () => `e${id++}`, 25, false, 1, []);
      const ground = f.tiles.filter((t) => t.type === TileType.Floor).length;
      const spots = placeFissures(f, f.seed);
      expect(spots.length / ground).toBeLessThan(0.1);
    }
  });

  it('warms only stone beside known lava, saturating instead of stacking', () => {
    const f = poolFloor();
    const known = (i: number) => f.tiles[i].type === TileType.Lava;
    const l = bakeLavaLight(f, known);
    expect(l[7 * 24 + 5]).toBe(0); // the lava itself
    expect(l[7 * 24 + 3]).toBeGreaterThan(0.4);
    expect(l[7 * 24 + 11]).toBe(0); // beyond reach
    for (const v of l) expect(v).toBeLessThanOrEqual(1);
    // nothing known, nothing lit: hidden lava never shows through its glow
    expect(Math.max(...bakeLavaLight(f, () => false))).toBe(0);
  });

  it('marks the bank mask only when known lava changes', () => {
    const mask = createLavaMask(4, 1);
    expect(updateLavaMask(mask, 4, (i) => i === 2)).toBe(true);
    expect(Array.from(mask.data.slice(8, 12))).toEqual([255, 255, 255, 255]);
    expect(mask.data[0]).toBe(0);
    expect(updateLavaMask(mask, 4, (i) => i === 2)).toBe(false);
  });
});
