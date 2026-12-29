import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import type { GameConfig } from '../src/core/types';

describe('the copy an autosave takes', () => {
  it('is equal to the run on every floor and shares nothing with it', () => {
    const e = new GameEngine({ seed: 'SAVE-COPY', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 } as GameConfig);
    let traps = 0;
    for (let d = 1; d <= 25; d++) {
      e.debugJumpFloor(d);
      const floor = e.getFloor();
      const copy = e.exportSaveState().floors[d];
      expect(JSON.stringify(copy)).toBe(JSON.stringify(floor));
      floor.tiles.forEach((tile, i) => {
        expect(copy.tiles[i]).not.toBe(tile);
        // whatever a tile holds that is not a plain value needs a copy of its own (copyFloor)
        for (const [key, value] of Object.entries(tile)) {
          if (value === null || typeof value !== 'object') continue;
          traps++;
          if (copy.tiles[i][key as 'trap'] === value) throw new Error(`the copy shares the tile's ${key}`);
        }
      });
      expect(copy.enemies[0]).not.toBe(floor.enemies[0]);
    }
    expect(traps).toBeGreaterThan(20);
  });
});
