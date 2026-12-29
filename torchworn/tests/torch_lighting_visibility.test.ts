import { describe, expect, it } from 'vitest';
import { TileType, type DungeonFloor } from '../src/core/types';
import { bakeVisibleTorches, releaseHiddenTorchLights, torchHeat, torchLightKey } from '../src/render/torchLighting';

function floor(): DungeonFloor {
  return { width: 7, height: 3, tiles: Array.from({ length: 21 }, () => ({ type: TileType.Floor, visible: true, explored: true })) } as DungeonFloor;
}

describe('torch visibility', () => {
  it('provides a bounded shared heat signal and honors reduced motion', () => {
    for (let t = 0; t < 100; t += 0.05) {
      expect(Math.abs(torchHeat(t, 1.7, false))).toBeLessThan(1.5);
      expect(torchHeat(t, 1.7, true)).toBe(0);
    }
    expect(torchHeat(1, 0, false)).not.toBe(torchHeat(1, 1.7, false));
  });
  it('never bakes light from an unseen source, and responds when it becomes visible', () => {
    const f = floor();
    const torch = { x: 1, y: 1 };
    f.tiles[8].visible = false;
    const hidden = bakeVisibleTorches(f, [torch]);
    expect([...hidden.strength].every((value) => value === 0)).toBe(true);
    expect(hidden.visibleTiles[0].size).toBe(0);
    const before = torchLightKey(f, [torch]);
    f.tiles[8].visible = true;
    expect(torchLightKey(f, [torch])).not.toBe(before);
    const visible = bakeVisibleTorches(f, [torch]);
    expect(visible.strength[8]).toBeCloseTo(1);
    expect(visible.strength[9]).toBeGreaterThan(0);
  });

  it('stops baked light behind a closed door and updates when the door opens', () => {
    const f = floor();
    const torch = { x: 1, y: 1 };
    f.tiles[10].type = TileType.DoorClosed;
    const closedKey = torchLightKey(f, [torch]);
    expect(bakeVisibleTorches(f, [torch]).visibleTiles[0].has(11)).toBe(false);
    f.tiles[10].type = TileType.DoorOpen;
    expect(torchLightKey(f, [torch])).not.toBe(closedKey);
    expect(bakeVisibleTorches(f, [torch]).visibleTiles[0].has(11)).toBe(true);
  });

  it('distinguishes blocker arrangements with the same old count and checksum', () => {
    const f = floor();
    f.tiles[1].type = f.tiles[4].type = TileType.Wall;
    const first = torchLightKey(f, [{ x: 0, y: 0 }]);
    f.tiles[1].type = f.tiles[4].type = TileType.Floor;
    f.tiles[2].type = f.tiles[3].type = TileType.Wall;
    expect(torchLightKey(f, [{ x: 0, y: 0 }])).not.toBe(first);
  });

  it('immediately extinguishes hidden pooled lights without changing visible sources', () => {
    const hidden = { torch: 0, level: 0.7, light: { intensity: 4 } };
    const visible = { torch: 1, level: 1, light: { intensity: 6 } };
    const wanted = new Set([0, 1]);
    expect(releaseHiddenTorchLights([hidden, visible], [{ flame: { visible: false } }, { flame: { visible: true } }], wanted)).toBe(true);
    expect(hidden).toEqual({ torch: -1, level: 0, light: { intensity: 0 } });
    expect(visible.light.intensity).toBe(6);
    expect([...wanted]).toEqual([1]);
  });
});
