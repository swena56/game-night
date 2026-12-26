import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { TileType, type DungeonFloor } from '../src/core/types';
import { createLightMask, fillLightMask, maskAllows, patchPointLightMaterial, PointLightOcclusion } from '../src/render/pointLightOcclusion';
import { bakeVisibleTorches, torchLightKey } from '../src/render/torchLighting';
import { observeVisualTopology } from '../src/render/visualTopology';

function floor(): DungeonFloor {
  return { width: 7, height: 3, tiles: Array.from({ length: 21 }, () => ({ type: TileType.Floor, visible: true, explored: true })) } as DungeonFloor;
}

describe('point light masks', () => {
  it('blocks the hero and torch lights behind a closed door, and restores them when it opens', () => {
    const f = floor(), mask = createLightMask(f.width, f.height);
    f.tiles[10].type = TileType.DoorClosed;
    fillLightMask(mask, f, [{ x: 1, y: 1 }, { x: 1, y: 1 }, { x: 1, y: 1 }]);
    for (const slot of [0, 1, 2]) {
      expect(maskAllows(mask, 9, slot)).toBe(true);
      expect(maskAllows(mask, 11, slot)).toBe(false);
    }
    f.tiles[10].type = TileType.DoorOpen;
    fillLightMask(mask, f, [{ x: 1, y: 1 }, { x: 1, y: 1 }, { x: 1, y: 1 }]);
    for (const slot of [0, 1, 2]) expect(maskAllows(mask, 11, slot)).toBe(true);
    mask.texture.dispose();
  });

  it('uses last-observed blockers for both direct and baked light when a door changes out of view', () => {
    const f = floor(), mask = createLightMask(f.width, f.height), memory = new Uint8Array(f.tiles.length), source = { x: 1, y: 1 };
    f.tiles[10].type = TileType.DoorClosed;
    observeVisualTopology(f, memory);
    const beforeKey = torchLightKey(f, [source], memory);
    fillLightMask(mask, f, [source], memory);
    expect(maskAllows(mask, 11, 0)).toBe(false);
    expect(bakeVisibleTorches(f, [source], 5.5, memory).visibleTiles[0].has(11)).toBe(false);
    f.tiles[10].visible = false; f.tiles[10].type = TileType.DoorOpen;
    observeVisualTopology(f, memory);
    expect(torchLightKey(f, [source], memory)).toBe(beforeKey);
    fillLightMask(mask, f, [source], memory);
    expect(maskAllows(mask, 11, 0)).toBe(false);
    expect(bakeVisibleTorches(f, [source], 5.5, memory).visibleTiles[0].has(11)).toBe(false);
    f.tiles[10].visible = true;
    observeVisualTopology(f, memory);
    expect(torchLightKey(f, [source], memory)).not.toBe(beforeKey);
    fillLightMask(mask, f, [source], memory);
    expect(maskAllows(mask, 11, 0)).toBe(true);
    expect(bakeVisibleTorches(f, [source], 5.5, memory).visibleTiles[0].has(11)).toBe(true);
    mask.texture.dispose();
  });

  it('packs high-numbered torch slots independently and leaves unused slots dark', () => {
    const f = floor(), mask = createLightMask(f.width, f.height);
    const sources = Array.from({ length: 10 }, (_, i) => i === 8 ? { x: 1, y: 1 } : null);
    fillLightMask(mask, f, sources);
    expect(maskAllows(mask, 8, 8)).toBe(true);
    expect(maskAllows(mask, 8, 0)).toBe(false);
    expect(maskAllows(mask, 8, 9)).toBe(false);
    mask.texture.dispose();
  });

  it('does not expose unknown terrain through either mask or baked lighting', () => {
    const f = floor(), mask = createLightMask(f.width, f.height), source = { x: 1, y: 1 };
    f.tiles[10].visible = false;
    f.tiles[10].explored = false;
    f.tiles[10].type = TileType.Floor;
    const key = torchLightKey(f, [source]);
    fillLightMask(mask, f, [source]);
    const firstMask = [...mask.data];
    const firstBake = [...bakeVisibleTorches(f, [source]).strength];
    f.tiles[10].type = TileType.Wall;
    fillLightMask(mask, f, [source]);
    expect([...mask.data]).toEqual(firstMask);
    expect([...bakeVisibleTorches(f, [source]).strength]).toEqual(firstBake);
    expect(torchLightKey(f, [source])).toBe(key);
    mask.texture.dispose();
  });

  it('composes the patch with existing material hooks and disables it outside the game scene', () => {
    const game = new THREE.Scene(), other = new THREE.Scene(), material = new THREE.MeshStandardMaterial();
    const oldCompile = vi.fn(), oldRender = vi.fn(), renderDirect = vi.fn();
    material.onBeforeCompile = oldCompile;
    material.onBeforeRender = oldRender;
    material.customProgramCacheKey = () => 'original';
    const renderer = { renderBufferDirect: renderDirect } as unknown as THREE.WebGLRenderer;
    const occlusion = new PointLightOcclusion(renderer, game);
    const f = floor();
    occlusion.update(f, { x: 1, y: 1 }, [], torchLightKey(f, []));
    patchPointLightMaterial(material, renderer, game);
    const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: '#include <common>\n#include <project_vertex>', fragmentShader: '#include <common>\n#include <lights_fragment_begin>' };
    material.onBeforeCompile(shader as never, renderer);
    expect(oldCompile).toHaveBeenCalledOnce();
    expect(shader.vertexShader).toContain('instanceMatrix * pointMaskWorld');
    expect(shader.fragmentShader).toContain('pointMaskVisibility(float(UNROLLED_LOOP_INDEX))');
    // Mask texture is sampled once per fragment outside the unrolled point-light loop, and occluded/zero lights skip RE_Direct.
    expect(shader.fragmentShader.split('texture2D( uPointMask').length - 1).toBe(1);
    expect(shader.fragmentShader).toContain('if ( directLight.visible ) { RE_Direct(');
    expect(shader.uniforms.uPointMaskEnabled.value).toBe(1);
    expect(material.customProgramCacheKey()).toBe('original|point-mask-v2');
    material.onBeforeRender(renderer, other, new THREE.Camera(), new THREE.BufferGeometry(), new THREE.Mesh(), new THREE.Group());
    expect(oldRender).toHaveBeenCalledOnce();
    expect(shader.uniforms.uPointMaskEnabled.value).toBe(0);
    material.onBeforeRender(renderer, game, new THREE.Camera(), new THREE.BufferGeometry(), new THREE.Mesh(), new THREE.Group());
    expect(shader.uniforms.uPointMaskEnabled.value).toBe(1);
    // A model builder can replace the shader on a shared material later; the next draw must reapply
    // occlusion without nesting the old render hook or leaving the old shader cache key behind.
    const replacement = vi.fn();
    material.onBeforeCompile = replacement;
    material.customProgramCacheKey = () => 'updated-model';
    patchPointLightMaterial(material, renderer, game);
    const updated = { uniforms: {}, vertexShader: '#include <common>\n#include <project_vertex>', fragmentShader: '#include <common>\n#include <lights_fragment_begin>' };
    material.onBeforeCompile(updated as never, renderer);
    expect(replacement).toHaveBeenCalledOnce();
    expect(material.customProgramCacheKey()).toBe('updated-model|point-mask-v2');
    oldRender.mockClear();
    material.onBeforeRender(renderer, game, new THREE.Camera(), new THREE.BufferGeometry(), new THREE.Mesh(), new THREE.Group());
    expect(oldRender).toHaveBeenCalledOnce();
    occlusion.dispose(); material.dispose();
  });

  it('declares its shader names once when a hook already contains the patch (hot reload, wrapped materials)', () => {
    const game = new THREE.Scene(), material = new THREE.MeshStandardMaterial();
    const renderer = { renderBufferDirect: vi.fn() } as unknown as THREE.WebGLRenderer;
    const occlusion = new PointLightOcclusion(renderer, game);
    const f = floor();
    occlusion.update(f, { x: 1, y: 1 }, [], torchLightKey(f, []));
    patchPointLightMaterial(material, renderer, game);
    const patchedOnce = material.onBeforeCompile;
    material.onBeforeCompile = (shader, r) => patchedOnce.call(material, shader, r);
    patchPointLightMaterial(material, renderer, game);
    const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: '#include <common>\n#include <project_vertex>', fragmentShader: '#include <common>\n#include <lights_fragment_begin>\n#include <opaque_fragment>' };
    material.onBeforeCompile(shader as never, renderer);
    const count = (text: string, part: string) => text.split(part).length - 1;
    expect(count(shader.vertexShader, 'varying vec2 vPointMaskWorld')).toBe(1);
    expect(count(shader.vertexShader, 'vec4 pointMaskWorld =')).toBe(1);
    expect(count(shader.fragmentShader, 'uniform sampler2D uPointMask;')).toBe(1);
    // the outer patch's uniforms are the live ones: leaving the game scene switches them off
    material.onBeforeRender(renderer, new THREE.Scene(), new THREE.Camera(), new THREE.BufferGeometry(), new THREE.Mesh(), new THREE.Group());
    expect(shader.uniforms.uPointMaskEnabled.value).toBe(0);
    occlusion.dispose(); material.dispose();
  });

  it('does not duplicate the cache key suffix when patching a cloned patched material', () => {
    const game = new THREE.Scene();
    const base = new THREE.MeshStandardMaterial();
    base.customProgramCacheKey = () => 'base-key';
    const renderer = { renderBufferDirect: vi.fn() } as unknown as THREE.WebGLRenderer;
    const occlusion = new PointLightOcclusion(renderer, game);
    patchPointLightMaterial(base, renderer, game);
    expect(base.customProgramCacheKey()).toBe('base-key|point-mask-v2');
    const cloned = base.clone();
    cloned.customProgramCacheKey = base.customProgramCacheKey;
    patchPointLightMaterial(cloned, renderer, game);
    expect(cloned.customProgramCacheKey()).toBe('base-key|point-mask-v2');
    occlusion.dispose(); base.dispose(); cloned.dispose();
  });
});
