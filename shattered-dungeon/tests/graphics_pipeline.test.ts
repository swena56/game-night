import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { GRAPHICS_PRESETS, lowerGraphicsQuality, resolveGraphicsSettings, sanitizeGraphicsOverrides } from '../src/render/graphicsQuality';
import { createWaterMaterial, lappingFoam } from '../src/render/waterMaterial';
import { wetStoneAlpha } from '../src/render/tileBlend';

describe('graphics quality budgets', () => {
  it('raises shadow, torch and particle capacity without changing the fallback order', () => {
    expect(GRAPHICS_PRESETS.ultra.shadowSize).toBeGreaterThan(GRAPHICS_PRESETS.high.shadowSize);
    expect(GRAPHICS_PRESETS.ultra.torches).toBeGreaterThan(GRAPHICS_PRESETS.high.torches);
    expect(GRAPHICS_PRESETS.ultra.postProcessing).toBe(true);
    expect(['ultra', 'high', 'medium', 'low'].map((q) => lowerGraphicsQuality(q as 'ultra' | 'high' | 'medium' | 'low')))
      .toEqual(['high', 'medium', 'low', 'low']);
  });
});

describe('advanced graphics settings', () => {
  const desktop = { pixelRatio: 2, mobile: false, software: false, maxSamples: 4 };
  it('applies independent overrides while retaining the other preset values', () => {
    expect(resolveGraphicsSettings('high', { resolutionScale: 0.75, pixelRatio: 1.5, shadowSize: 512, particleQuality: 'low', torchBudget: 2, postProcessing: false, atmosphere: false }, desktop))
      .toEqual({ pixelRatio: 1.125, shadowSize: 512, particleQuality: 'low', textureDetail: 'detailed', torchBudget: 2, postProcessing: false, postSamples: 0, atmosphere: false, ambientOcclusion: true, reflections: true, modelDetail: 'adaptive' });
    expect(resolveGraphicsSettings('low', { postProcessing: true, postSamples: 2 }, desktop)).toMatchObject({ postSamples: 2, textureDetail: 'shared' });
    expect(resolveGraphicsSettings('low', { textureDetail: 'detailed' }, desktop).textureDetail).toBe('detailed');
  });
  it('honors mobile, software, and hardware sample limits', () => {
    const options = { pixelRatio: 2, shadowSize: 2048, postProcessing: true, postSamples: 4 };
    expect(resolveGraphicsSettings('ultra', options, { ...desktop, mobile: true })).toMatchObject({ pixelRatio: 1, shadowSize: 2048, postProcessing: true, postSamples: 0 });
    expect(resolveGraphicsSettings('ultra', options, { ...desktop, software: true })).toMatchObject({ pixelRatio: 1, shadowSize: 0, postProcessing: false, postSamples: 0 });
    expect(resolveGraphicsSettings('high', options, { ...desktop, maxSamples: 2 }).postSamples).toBe(2);
  });
  it('ignores invalid values in stored preferences', () => {
    expect(sanitizeGraphicsOverrides({ resolutionScale: -5, shadowSize: 9000, particleQuality: 'invalid', torchBudget: 99, postProcessing: 'false', atmosphere: false }))
      .toEqual({ atmosphere: false });
  });
});

describe('connected water material', () => {
  it('composes world-space water coordinates with the existing visibility lightmap', () => {
    const color = new THREE.Texture(), normal = new THREE.Texture();
    const light = { uTileLight: { value: new THREE.Texture() as THREE.Texture | null }, uTileSize: { value: new THREE.Vector2(20, 20) } };
    const time = { value: 3 };
    const material = createWaterMaterial(color, normal, light, time);
    const shader = {
      uniforms: {} as Record<string, unknown>,
      vertexShader: '#include <common>\n#include <uv_vertex>\n#include <project_vertex>',
      fragmentShader: '#include <common>\n#include <color_fragment>',
    };
    material.onBeforeCompile(shader as never, {} as THREE.WebGLRenderer);
    expect(shader.uniforms.uWaterTime).toBe(time);
    expect(shader.uniforms.uTileLight).toBe(light.uTileLight);
    expect(shader.vertexShader).toContain('instanceMatrix * waterWorld');
    expect(shader.vertexShader).toContain('waterWorld.xz * 0.24');
    expect(shader.fragmentShader).toContain('texture2D(uTileLight, vTileUv)');
    expect(material.normalMap).toBe(normal);
    expect(material.transparent).toBe(false);
    expect(material.customProgramCacheKey()).toBe('tileLight-water-v4');
    material.dispose(); color.dispose(); normal.dispose(); light.uTileLight.value?.dispose();
  });
});

describe('water contact shading', () => {
  it('keeps water animation, visibility lighting and ambient occlusion in the same material', () => {
    const color = new THREE.Texture(), normal = new THREE.Texture();
    const light = { uTileLight: { value: null }, uTileSize: { value: new THREE.Vector2(10, 10) } };
    const ao = { uWallOcclusion: { value: null }, uWallOcclusionStrength: { value: 0.42 } };
    const material = createWaterMaterial(color, normal, light, { value: 0 }, ao);
    const shader = { uniforms: {} as Record<string, unknown>, vertexShader: '#include <common>\n#include <uv_vertex>\n#include <project_vertex>', fragmentShader: '#include <common>\n#include <color_fragment>\n#include <aomap_fragment>\n#include <lights_fragment_end>' };
    material.onBeforeCompile(shader as never, {} as THREE.WebGLRenderer);
    expect(shader.uniforms.uWallOcclusionStrength).toBe(ao.uWallOcclusionStrength);
    expect(shader.vertexShader).toContain('waterWorld.xz * 0.24');
    expect(shader.fragmentShader).toContain('reflectedLight.indirectDiffuse *= 1.0 - wallAo * uWallOcclusionStrength');
    expect(shader.fragmentShader).toContain('texture2D(uTileLight, vTileUv).a');
    expect(shader.fragmentShader).toContain('waterFresnel * waterKnownLight');
    expect(material.customProgramCacheKey()).toBe('tileLight-water-wallAO-v4');
    material.dispose(); color.dispose(); normal.dispose();
  });

  it('looks into the pool: a parallax bed, depth absorption, caustics and a two-layer ripple, Low drops the extras', () => {
    const color = new THREE.Texture(), normal = new THREE.Texture(), bed = new THREE.Texture();
    const light = { uTileLight: { value: null }, uTileSize: { value: new THREE.Vector2(10, 10) } };
    const detail = { value: 0 };
    const material = createWaterMaterial(color, normal, light, { value: 0 }, undefined, { value: 1 }, bed, detail);
    const shader = {
      uniforms: {} as Record<string, unknown>, defines: {} as Record<string, string>,
      vertexShader: '#include <common>\n#include <uv_vertex>\n#include <project_vertex>',
      fragmentShader: '#include <common>\n#include <color_fragment>\n#include <normal_fragment_maps>\n#include <lights_fragment_end>',
    };
    material.onBeforeCompile(shader as never, {} as THREE.WebGLRenderer);
    expect(shader.defines.WATER_BED).toBe('');
    expect((shader.uniforms.uWaterBed as { value: THREE.Texture }).value).toBe(bed);
    expect(shader.uniforms.uWaterDetail).toBe(detail);
    expect(shader.fragmentShader).toContain('wv.xz / max(wv.y, 0.35) * bedDepth'); // parallax
    expect(shader.fragmentShader).toContain('exp(-bedDepth'); // Beer-Lambert absorption
    expect(shader.fragmentShader).toContain('waterCaustic(');
    expect(shader.fragmentShader).toContain('uWaterDetail > 0.5'); // Low skips caustics + second ripple layer
    expect(shader.fragmentShader).toContain('texture2D(normalMap, vWaterUv2)');
    expect(shader.fragmentShader).toContain('directSpecular *=');
    expect(shader.fragmentShader).not.toContain('#include <normal_fragment_maps>');
    expect(material.customProgramCacheKey()).toBe('tileLight-water-v4-bed');
    material.dispose(); color.dispose(); normal.dispose(); bed.dispose();
  });
});

describe('shoreline', () => {
  it('wet stone is darkest at the waterline and dries out across the band', () => {
    const f = wetStoneAlpha(16, 32);
    const mid = (y: number) => f[y * 16 + 8];
    expect(mid(0)).toBeGreaterThan(0.9);
    expect(mid(16)).toBeLessThan(mid(0));
    expect(mid(31)).toBeLessThan(0.05);
    expect(f[0]).toBeLessThan(mid(0)); // strip ends feather
  });

  it('foam laps in patches instead of a solid outline', () => {
    const mat = new THREE.MeshBasicMaterial();
    const time = { value: 2 };
    lappingFoam(mat, time);
    const shader = { uniforms: {} as Record<string, unknown>, vertexShader: '#include <common>\n#include <project_vertex>', fragmentShader: '#include <common>\n#include <alphamap_fragment>' };
    mat.onBeforeCompile(shader as never, {} as THREE.WebGLRenderer);
    expect(shader.uniforms.uWaterTime).toBe(time);
    expect(shader.fragmentShader).toContain('diffuseColor.a *= smoothstep');
    mat.dispose();
  });
});

describe('device defaults', () => {
  it('selects Medium on a phone but preserves an explicitly saved Ultra preference', async () => {
    const { vi } = await import('vitest');
    const { loadPrefs } = await import('../src/save/storage');
    try {
      vi.stubGlobal('navigator', { userAgent: 'Android Mobile', maxTouchPoints: 5 });
      vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) });
      vi.stubGlobal('localStorage', { getItem: () => null });
      expect(loadPrefs().gfxQuality).toBe('medium');
      vi.stubGlobal('localStorage', { getItem: () => JSON.stringify({ gfxQuality: 'ultra' }) });
      expect(loadPrefs().gfxQuality).toBe('ultra');
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
