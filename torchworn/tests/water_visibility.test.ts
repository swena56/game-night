import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { TileType, type DungeonFloor, type TileCell } from '../src/core/types';
import { inferredWaterDepth, observeWaterTiles, rememberedShoreline, rememberedWaterDepth } from '../src/render/waterVisibility';
import { createTileLightmap, finishTileLightmap, writeTileLight } from '../src/render/tileBlend';

function cell(type: TileType, visible = true, explored = true): TileCell {
  return { type, visible, explored, fire: 0, toxicGas: 0, paralyticGas: 0, variant: 0, roomId: 0 };
}

describe('water visibility', () => {
  it('does not create a shore from an undiscovered neighbour, and remembers the last observed bank', () => {
    const water = cell(TileType.Water), other = cell(TileType.Floor, false, false);
    expect(rememberedShoreline(water, other, false)).toBe(false);
    other.type = TileType.Wall;
    expect(rememberedShoreline(water, other, false)).toBe(false);
    other.type = TileType.Floor; other.visible = other.explored = true;
    expect(rememberedShoreline(water, other, false)).toBe(true);
    other.visible = false; other.type = TileType.Water;
    expect(rememberedShoreline(water, other, true)).toBe(true);
    other.visible = true;
    expect(rememberedShoreline(water, other, true)).toBe(false);
    other.type = TileType.DoorSecret;
    expect(rememberedShoreline(water, other, false)).toBe(false);
    water.explored = false;
    expect(rememberedShoreline(water, other, true)).toBe(false);
  });

  it('forgets an old edge when either visible tile disproves it, without reading the hidden tile', () => {
    const source = cell(TileType.Floor, true), neighbour = cell(TileType.Floor, false);
    expect(rememberedShoreline(source, neighbour, true)).toBe(false);
    source.visible = false; source.type = TileType.Water;
    neighbour.visible = true; neighbour.type = TileType.Water;
    expect(rememberedShoreline(source, neighbour, true)).toBe(false);
    neighbour.type = TileType.Floor;
    expect(rememberedShoreline(source, neighbour, false)).toBe(false);
  });

  it('uses only last-seen depth and forgets it if exploration is revoked', () => {
    const water = cell(TileType.Water);
    water.waterDepth = 2;
    expect(rememberedWaterDepth(water, 0)).toBe(1);
    water.visible = false; water.waterDepth = 1;
    expect(rememberedWaterDepth(water, 1)).toBe(1);
    water.visible = true;
    expect(rememberedWaterDepth(water, 1)).toBe(0);
    water.waterDepth = NaN;
    expect(rememberedWaterDepth(water, 1)).toBe(0);
    water.explored = false;
    expect(rememberedWaterDepth(water, 1)).toBe(0);
  });

  it('infers depth from observed water only and keeps hidden terrain changes private', () => {
    const tiles = Array.from({ length: 9 }, () => cell(TileType.Water));
    const floor = { width: 3, height: 3, tiles } as DungeonFloor;
    const memory = new Uint8Array(tiles.length);
    tiles[1].visible = tiles[1].explored = false;
    observeWaterTiles(floor, memory);
    expect(inferredWaterDepth(memory, 3, 3, 1, 1)).toBe(0.6);
    tiles[1].type = TileType.Floor;
    observeWaterTiles(floor, memory);
    expect(inferredWaterDepth(memory, 3, 3, 1, 1)).toBe(0.6);
    tiles[1].type = TileType.Water; tiles[1].visible = tiles[1].explored = true;
    observeWaterTiles(floor, memory);
    expect(inferredWaterDepth(memory, 3, 3, 1, 1)).toBe(1);
    tiles[1].visible = false; tiles[1].type = TileType.Floor;
    observeWaterTiles(floor, memory);
    expect(inferredWaterDepth(memory, 3, 3, 1, 1)).toBe(1);
    tiles[1].visible = true;
    observeWaterTiles(floor, memory);
    expect(inferredWaterDepth(memory, 3, 3, 1, 1)).toBe(0.6);
    expect(rememberedWaterDepth(tiles[4], 0, 0.6)).toBe(0.6);
    tiles[4].waterDepth = 1;
    expect(rememberedWaterDepth(tiles[4], 1, 0.6)).toBe(0);
  });

  it('stores depth in the otherwise unused lightmap alpha and interpolates its boundary', () => {
    const map = createTileLightmap(3, 1), white = new THREE.Color(1, 1, 1);
    writeTileLight(map, 0, white, 0);
    writeTileLight(map, 2, white, 1);
    finishTileLightmap(map);
    expect([map.data[3], map.data[7], map.data[11]]).toEqual([0, 128, 255]);
    map.texture.dispose();
  });
});
