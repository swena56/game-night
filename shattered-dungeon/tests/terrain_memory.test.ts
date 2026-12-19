import { describe, expect, it } from 'vitest';
import { TileType, type GameState } from '../src/core/types';
import { terrainSurface, validateTerrainMemory } from '../src/render/terrainMemory';

const state = () => ({
  config: { seed: 'run-a' }, hero: { id: 'hero-a' },
  floors: { 1: { depth: 1, seed: 12, width: 2, height: 2, tiles: [
    { explored: true }, { explored: false }, { explored: true }, { explored: true },
  ] } },
} as unknown as GameState);
const snapshot = () => ({ version: 1, runSeed: 'run-a', viewerId: 'hero-a', floors: [
  { depth: 1, seed: 12, width: 2, height: 2, types: [TileType.Grass + 1, TileType.Water + 1, 255, TileType.DoorClosed + 1] },
] });

describe('checkpoint terrain memory', () => {
  it('restores only valid previously explored terrain without changing the checkpoint', () => {
    const game = state(), saved = snapshot();
    expect(validateTerrainMemory(saved, game)[0].types).toEqual([TileType.Grass + 1, 0, 0, TileType.DoorClosed + 1]);
    expect(saved.floors[0].types[1]).toBe(TileType.Water + 1);
    expect(game.floors[1].tiles[1].explored).toBe(false);
  });
  it('validates water depths and observed shoreline edges against explored tiles', () => {
    const saved = snapshot();
    saved.floors[0].types = [TileType.Water + 1, TileType.Floor + 1, TileType.Floor + 1, TileType.Wall + 1];
    const memory = { ...saved, floors: [{ ...saved.floors[0], depths: [[0, 0.6], [1, 1], [3, 9]],
      shores: [[0, 2, false], [0, 1, false], [0, 3, false], [0, 2, false]] }] };
    const [floor] = validateTerrainMemory(memory, state());
    expect(floor.depths).toEqual([[0, 0.6]]);
    expect(floor.shores).toEqual([[0, 2, false]]);
    expect([terrainSurface(TileType.Wall), terrainSurface(TileType.Water), terrainSurface(TileType.Lava), terrainSurface(TileType.Floor), terrainSurface(TileType.Chasm)]).toEqual([1, 2, 4, 8, 0]);
    const legacy = validateTerrainMemory(saved, state())[0];
    expect(legacy.depths).toEqual([]); expect(legacy.shores).toEqual([]);
  });
  it('rejects another run, viewer, floor seed, dimensions, and malformed data', () => {
    for (const change of [
      (s: ReturnType<typeof snapshot>) => { s.runSeed = 'other'; },
      (s: ReturnType<typeof snapshot>) => { s.viewerId = 'other'; },
      (s: ReturnType<typeof snapshot>) => { s.floors[0].seed++; },
      (s: ReturnType<typeof snapshot>) => { s.floors[0].width++; },
      (s: ReturnType<typeof snapshot>) => { s.floors[0].types.pop(); },
    ]) {
      const saved = snapshot(); change(saved);
      expect(validateTerrainMemory(saved, state())).toEqual([]);
    }
    expect(validateTerrainMemory(null, state())).toEqual([]);
    const damaged = state();
    (damaged.floors[1] as unknown as { tiles: unknown }).tiles = null;
    expect(validateTerrainMemory(snapshot(), damaged)).toEqual([]);
  });
});
