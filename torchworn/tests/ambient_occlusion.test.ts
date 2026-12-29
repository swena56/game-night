import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { TileType, type DungeonFloor } from '../src/core/types';
import { createWallOcclusion, updateWallOcclusion } from '../src/render/ambientOcclusion';
import { applyTileLightmap } from '../src/render/tileBlend';

function floor(): DungeonFloor {
  return { width: 3, height: 3, tiles: Array.from({ length: 9 }, () => ({ type: TileType.Floor, visible: true, explored: true })) } as DungeonFloor;
}

describe('known-wall ambient occlusion', () => {
  it('records only the edges beside known walls and updates when doors change', () => {
    const f = floor(), map = createWallOcclusion(3, 3), offset = 4 * 4;
    f.tiles[3].type = TileType.Wall;
    f.tiles[5].type = TileType.DoorClosed;
    expect(updateWallOcclusion(map, f)).toBe(true);
    expect([...map.data.slice(offset, offset + 4)]).toEqual([255, 255, 0, 0]);
    const version = map.texture.version;
    expect(updateWallOcclusion(map, f)).toBe(false);
    expect(map.texture.version).toBe(version);
    f.tiles[5].type = TileType.DoorOpen;
    expect(updateWallOcclusion(map, f)).toBe(true);
    expect([...map.data.slice(offset, offset + 4)]).toEqual([255, 0, 0, 0]);
    map.texture.dispose();
  });

  it('does not disclose an undiscovered neighbour or reveal a secret door differently from a wall', () => {
    const f = floor(), map = createWallOcclusion(3, 3), offset = 4 * 4;
    f.tiles[3].visible = f.tiles[3].explored = false;
    f.tiles[3].type = TileType.Wall;
    updateWallOcclusion(map, f);
    const hiddenWall = [...map.data];
    f.tiles[3].type = TileType.Floor;
    updateWallOcclusion(map, f);
    expect([...map.data]).toEqual(hiddenWall);
    f.tiles[3].explored = f.tiles[3].visible = true;
    f.tiles[3].type = TileType.DoorSecret;
    updateWallOcclusion(map, f);
    expect(map.data[offset]).toBe(255);
    f.tiles[3].type = TileType.Wall;
    expect(updateWallOcclusion(map, f)).toBe(false);
    map.texture.dispose();
  });

  it('retains a last-seen wall or door when it changes out of view', () => {
    const f = floor(), map = createWallOcclusion(3, 3), westEdge = 4 * 4;
    f.tiles[3].type = TileType.DoorClosed;
    updateWallOcclusion(map, f);
    expect(map.data[westEdge]).toBe(255);
    f.tiles[3].visible = false; f.tiles[3].type = TileType.DoorOpen;
    expect(updateWallOcclusion(map, f)).toBe(false);
    expect(map.data[westEdge]).toBe(255);
    f.tiles[3].visible = true;
    expect(updateWallOcclusion(map, f)).toBe(true);
    expect(map.data[westEdge]).toBe(0);
    map.texture.dispose();
  });

  it('multiplies ambient light only and composes with the existing tile-light shader', () => {
    const material = new THREE.MeshStandardMaterial();
    const light = { uTileLight: { value: null }, uTileSize: { value: new THREE.Vector2(3, 3) } };
    const ao = { uWallOcclusion: { value: null }, uWallOcclusionStrength: { value: 0.42 } };
    applyTileLightmap(material, light, ao);
    const shader = { uniforms: {} as Record<string, unknown>, vertexShader: '#include <common>\n#include <project_vertex>', fragmentShader: '#include <common>\n#include <color_fragment>\n#include <aomap_fragment>' };
    material.onBeforeCompile(shader as never, {} as THREE.WebGLRenderer);
    expect(shader.uniforms.uWallOcclusionStrength).toBe(ao.uWallOcclusionStrength);
    expect(shader.fragmentShader).toContain('reflectedLight.indirectDiffuse *= 1.0 - wallAo * uWallOcclusionStrength');
    expect(shader.fragmentShader).toContain('texture2D(uTileLight, vTileUv)');
    expect(material.customProgramCacheKey()).toBe('tileLight-wallAO-v1');
    material.dispose();
  });
});
