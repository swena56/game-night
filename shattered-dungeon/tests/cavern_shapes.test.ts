import { describe, expect, it } from 'vitest';
import { carveCavern } from '../src/core/variety';
import { SeededRNG } from '../src/core/rng';
import { DIRS_4, TileType, type RoomRect, type TileCell } from '../src/core/types';
import { generateFloor } from '../src/core/dungeon';
import { hashSeed } from '../src/core/rng';

describe('cavern room shapes', () => {
  it('keeps small caverns organic, connected, and large enough to explore', () => {
    for (const size of [5, 6, 7, 8, 9]) for (let seed = 1; seed <= 100; seed++) {
      const width = size + 4;
      const tiles: TileCell[] = Array.from({ length: width * width }, () => ({
        type: TileType.Wall, visible: false, explored: false, fire: 0, toxicGas: 0, paralyticGas: 0, variant: 0, roomId: -1,
      }));
      const room: RoomRect = { id: 0, x: 2, y: 2, w: size, h: size, kind: 'standard', feature: 'cavern' };
      carveCavern({ tiles, width, height: width }, new SeededRNG(seed), room);
      const floor = tiles.map((t, i) => t.roomId === 0 && t.type === TileType.Floor ? i : -1).filter((i) => i >= 0);
      expect(room.feature, `${size} / ${seed}`).toBe('cavern');
      expect(floor.length, `${size} / ${seed}`).toBeGreaterThanOrEqual(Math.ceil(size * size * 0.45));
      expect(floor.length, `${size} / ${seed}`).toBeLessThan(size * size);
      const center = (2 + Math.floor(size / 2)) * width + 2 + Math.floor(size / 2);
      const seen = new Set([center]), queue = [center];
      for (let i = 0; i < queue.length; i++) for (const d of DIRS_4) {
        const next = queue[i] + d.dy * width + d.dx;
        if (tiles[next]?.roomId === 0 && !seen.has(next)) { seen.add(next); queue.push(next); }
      }
      expect(seen.size, `${size} / ${seed}`).toBe(floor.length);
    }
  });

  it('populates nest rooms with their hoard and a brood', () => {
    let nests = 0;
    for (const depth of [2, 7, 12, 17, 22]) for (let seed = 0; seed < 60; seed++) {
      let id = 0;
      const floor = generateFloor(depth, hashSeed(`features-${depth}-${seed}`), 'normal', () => `n${id++}`);
      for (const room of floor.rooms.filter((r) => r.feature === 'nest')) {
        nests++;
        const loot = floor.groundItems.filter((g) => floor.tiles[g.y * floor.width + g.x].roomId === room.id);
        expect(loot.some((a) => a.item.templateId === 'gold' && loot.some((b) => a !== b && a.x === b.x && a.y === b.y)), `depth ${depth} seed ${seed}`).toBe(true);
        expect(floor.enemies.some((e) => floor.tiles[e.y * floor.width + e.x].roomId === room.id), `depth ${depth} seed ${seed}`).toBe(true);
      }
    }
    expect(nests).toBeGreaterThan(10);
  }, 30000);
});
