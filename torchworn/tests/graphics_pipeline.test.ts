import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { GRAPHICS_PRESETS, lowerGraphicsQuality, resolveGraphicsSettings, sanitizeGraphicsOverrides } from '../src/render/graphicsQuality';
import { lappingFoam } from '../src/render/waterMaterial';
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
    expect(resolveGraphicsSettings('ultra', options, { ...desktop, mobile: true })).toMatchObject({ pixelRatio: 1.5, shadowSize: 2048, postProcessing: true, postSamples: 0 });
    const phone = { ...desktop, pixelRatio: 2.6, mobile: true };
    expect(resolveGraphicsSettings('ultra', {}, phone).pixelRatio).toBe(1); // a preset alone never sharpens a phone
    expect(resolveGraphicsSettings('low', {}, { ...phone, sharp: true }).pixelRatio).toBe(1.5);
    expect(resolveGraphicsSettings('medium', { resolutionScale: 0.75 }, { ...phone, sharp: true }).pixelRatio).toBe(1.125);
    expect(resolveGraphicsSettings('low', {}, { ...desktop, sharp: true }).pixelRatio).toBe(1); // a phone's step only
    expect(resolveGraphicsSettings('low', {}, { ...phone, pixelRatio: 1, sharp: true }).pixelRatio).toBe(1);
    expect(resolveGraphicsSettings('ultra', options, { ...desktop, software: true })).toMatchObject({ pixelRatio: 1, shadowSize: 0, postProcessing: false, postSamples: 0 });
    expect(resolveGraphicsSettings('high', options, { ...desktop, maxSamples: 2 }).postSamples).toBe(2);
  });
  it('ignores invalid values in stored preferences', () => {
    expect(sanitizeGraphicsOverrides({ resolutionScale: -5, shadowSize: 9000, particleQuality: 'invalid', torchBudget: 99, postProcessing: 'false', atmosphere: false }))
      .toEqual({ atmosphere: false });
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
