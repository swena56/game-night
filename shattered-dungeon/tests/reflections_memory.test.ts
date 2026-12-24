import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { envColorAt, ENV_BOTTOM, ENV_TOP, METAL_ENV_INTENSITY, MetalReflections } from '../src/render/environmentReflections';
import { estimateResourceMemory, formatMiB, geometryBytes, textureBytes } from '../src/render/resourceMemory';
import { resolveGraphicsSettings, sanitizeGraphicsOverrides } from '../src/render/graphicsQuality';
import { createWaterMaterial, createWaterUniforms } from '../src/render/waterMaterial';
import { WaterDisturbances } from '../src/render/waterDisturbance';

const desktop = { pixelRatio: 2, mobile: false, software: false, maxSamples: 4 };

describe('selective metal reflections', () => {
  it('runs warm above, cold and dark below, never brighter than the torch-height colour', () => {
    expect(envColorAt(1)).toEqual(ENV_TOP);
    expect(envColorAt(-1)).toEqual(ENV_BOTTOM);
    const lum = (y: number) => envColorAt(y).reduce((a, b) => a + b, 0);
    for (let y = -1; y < 1; y += 0.1) expect(lum(y)).toBeLessThanOrEqual(lum(y + 0.1) + 1);
    const horizon = envColorAt(-0.1);
    expect(horizon[2]).toBeGreaterThan(horizon[0]); // cool at eye level
  });

  it('touches only metals, leaves builder maps alone and can be switched off', () => {
    const env = new THREE.CubeTexture();
    const r = new MetalReflections(() => env);
    const iron = new THREE.MeshStandardMaterial({ metalness: 0.85, roughness: 0.4 });
    const stone = new THREE.MeshStandardMaterial({ metalness: 0.05, roughness: 0.9 });
    const custom = new THREE.MeshStandardMaterial({ metalness: 1, envMap: new THREE.CubeTexture() });
    const basic = new THREE.MeshBasicMaterial();
    for (const m of [iron, stone, custom, basic]) r.apply(m);
    expect(iron.envMap).toBe(env);
    expect(iron.envMapIntensity).toBe(METAL_ENV_INTENSITY);
    expect(stone.envMap).toBeNull();
    expect(custom.envMap).not.toBe(env);
    const v = iron.version;
    r.apply(iron);
    expect(iron.version).toBe(v); // no recompiles on repeat draws
    r.enabled = false;
    r.apply(iron);
    r.apply(custom);
    expect(iron.envMap).toBeNull();
    expect(custom.envMap).not.toBeNull();
  });

  it('is a preset setting: off on Low, on above, overridable', () => {
    expect(resolveGraphicsSettings('low', {}, desktop).reflections).toBe(false);
    expect(resolveGraphicsSettings('medium', {}, desktop).reflections).toBe(true);
    expect(resolveGraphicsSettings('ultra', { reflections: false }, desktop).reflections).toBe(false);
    expect(resolveGraphicsSettings('high', {}, { ...desktop, mobile: true }).reflections).toBe(false);
    expect(resolveGraphicsSettings('high', { reflections: true }, { ...desktop, mobile: true }).reflections).toBe(true);
    expect(sanitizeGraphicsOverrides({ reflections: 'yes' })).toEqual({});
  });

  it('water sheen follows the shared reflection uniform', () => {
    const reflection = { value: 0 };
    const u = createWaterUniforms(new WaterDisturbances().uniforms);
    u.uWaterReflection = reflection;
    const mat = createWaterMaterial(u, { uTileLight: { value: null }, uTileSize: { value: new THREE.Vector2(1, 1) } });
    const shader = { uniforms: {} as Record<string, THREE.IUniform>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader } as THREE.WebGLProgramParametersWithUniforms;
    mat.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
    expect(shader.uniforms.uWaterReflection).toBe(reflection);
    expect(shader.fragmentShader).toContain('uWaterReflection > 0.5');
  });
});

describe('resource memory estimate', () => {
  it('counts texels, mips, cubes and unique geometry once', () => {
    const t = new THREE.DataTexture(new Uint8Array(64 * 64 * 4), 64, 64);
    t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
    expect(textureBytes(t)).toBe(Math.round(64 * 64 * 4 * 4 / 3));
    const nearest = new THREE.DataTexture(new Uint8Array(16), 2, 2);
    expect(textureBytes(nearest)).toBe(16);
    const geo = new THREE.BoxGeometry();
    const scene = new THREE.Scene();
    const mat = new THREE.MeshStandardMaterial({ map: t, normalMap: t });
    scene.add(new THREE.Mesh(geo, mat), new THREE.Mesh(geo, mat));
    const inst = new THREE.InstancedMesh(geo, mat, 10);
    scene.add(inst);
    const est = estimateResourceMemory(scene);
    expect(est.textures).toBe(1);
    expect(est.geometries).toBe(1);
    expect(est.textureBytes).toBe(textureBytes(t));
    expect(est.geometryBytes).toBe(geometryBytes(geo) + 10 * 16 * 4);
    expect(formatMiB(3 * 1024 * 1024)).toBe('3.0 MiB');
  });
});
