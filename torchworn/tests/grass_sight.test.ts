import { describe, expect, it } from 'vitest';
import { computeFOV, GRASS_SIGHT, hasLineOfSight, shadowcastTiles } from '../src/core/fov';
import { TileType, type DungeonFloor } from '../src/core/types';

const W = 21;
function room(rows: (x: number, y: number) => TileType): DungeonFloor {
  const tiles = Array.from({ length: W * W }, (_, i) => ({ type: rows(i % W, Math.floor(i / W)), visible: false, explored: false, roomId: 0 }));
  return { width: W, height: W, tiles, enemies: [] } as unknown as DungeonFloor;
}
const field = () => room(() => TileType.HighGrass);
const at = (x: number, y: number) => y * W + x;

describe('sight through tall grass (#2788)', () => {
  it('shows three tiles around from inside a field, and no further', () => {
    const seen = shadowcastTiles(field(), 10, 10, 8);
    for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 0]]) {
      expect(seen.has(at(10 + dx * 3, 10 + dy * 3))).toBe(true);
      expect(seen.has(at(10 + dx * 4, 10 + dy * 4))).toBe(false);
    }
    expect(computeFOV(field(), 10, 10, 8)).toEqual(seen);
  });

  it('sees past a thin strip but not a thick one', () => {
    const strip = (n: number) => room((x) => (x > 10 && x <= 10 + n ? TileType.HighGrass : TileType.Floor));
    expect(shadowcastTiles(strip(GRASS_SIGHT), 10, 10, 8).has(at(16, 10))).toBe(true);
    expect(shadowcastTiles(strip(GRASS_SIGHT + 1), 10, 10, 8).has(at(16, 10))).toBe(false);
  });

  it('is the same both ways, and agrees with aiming', () => {
    const f = room((x, y) => ((x * 7 + y * 13) % 5 < 2 ? TileType.HighGrass : TileType.Floor));
    for (let y = 5; y < 16; y++) for (let x = 5; x < 16; x++) {
      const line = hasLineOfSight(f, 10, 10, x, y);
      if (x === 10 || y === 10 || Math.abs(x - 10) === Math.abs(y - 10)) expect(hasLineOfSight(f, x, y, 10, 10)).toBe(line);
      if (line && Math.hypot(x - 10, y - 10) <= 8) expect(shadowcastTiles(f, 10, 10, 8).has(at(x, y))).toBe(true);
    }
  });

  it('leaves walls and steam alone', () => {
    const f = room((x) => (x === 12 ? TileType.Wall : TileType.HighGrass));
    expect(shadowcastTiles(f, 10, 10, 8).has(at(13, 10))).toBe(false);
    expect(hasLineOfSight(f, 10, 10, 13, 10)).toBe(false);
    const g = field();
    g.tiles[at(11, 10)].steam = 3;
    expect(hasLineOfSight(g, 10, 10, 12, 10)).toBe(false);
  });
});
