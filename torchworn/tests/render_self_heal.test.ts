import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { DungeonRenderer } from '../src/render/scene';

/** The renderer's crash recovery (render crash self-heal), driven on a stand-in: WebGL isn't available here. */
function fakeRenderer(opts: { quality?: string; rebuildThrows?: boolean } = {}) {
  const calls: string[] = [];
  const fake = {
    frameErrorTimes: [] as number[],
    recoverySteps: 0,
    lastFrameErrorAt: 0,
    crashed: false,
    gfxQuality: opts.quality ?? 'high',
    postEnabled: (opts.quality ?? 'high') === 'high' || opts.quality === 'ultra',
    builtDepth: 3,
    setGraphicsQuality: (q: string) => {
      calls.push(`quality:${q}`);
      fake.gfxQuality = q;
    },
    resetProps: () => calls.push('resetProps'),
    rebuildFloor: () => {
      calls.push('rebuildFloor');
      if (opts.rebuildThrows) throw new Error('still broken');
    },
    syncEntities: () => calls.push('syncEntities'),
    rig: { recenter: () => calls.push('recenter') },
    poke: () => calls.push('poke'),
    callbacks: { onRenderRecover: vi.fn(), onRenderCrash: vi.fn() },
  };
  const proto = DungeonRenderer.prototype as unknown as Record<string, (this: unknown, ...a: unknown[]) => void>;
  Object.assign(fake, { giveUp: proto.giveUp });
  const fail = (err: unknown = new Error('boom')) => proto.onFrameError.call(fake, err);
  return { fake, calls, fail };
}

describe('renderer self-heal', () => {
  it('ignores one or two stray frame errors', () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { fake, calls, fail } = fakeRenderer();
    fail();
    fail();
    expect(calls).toEqual([]);
    expect(fake.crashed).toBe(false);
    expect(fake.callbacks.onRenderRecover).not.toHaveBeenCalled();
    errSpy.mockRestore();
  });

  it('rebuilds in place on a streak, dropping High to Medium, then asks the host after a second streak', () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { fake, calls, fail } = fakeRenderer({ quality: 'high' });
    fail();
    fail();
    fail();
    expect(calls).toEqual(['quality:medium', 'resetProps', 'rebuildFloor', 'syncEntities', 'recenter', 'poke']);
    expect(fake.builtDepth).toBe(-1);
    expect(fake.callbacks.onRenderRecover).toHaveBeenCalledWith('medium');
    expect(fake.crashed).toBe(false);
    fail();
    fail();
    fail();
    expect(fake.crashed).toBe(true);
    expect(fake.callbacks.onRenderCrash).toHaveBeenCalledTimes(1);
    errSpy.mockRestore();
  });

  it('disables custom bloom during recovery without raising a Low preset', () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { fake, calls, fail } = fakeRenderer({ quality: 'low' });
    fake.postEnabled = true;
    fail(); fail(); fail();
    expect(calls[0]).toBe('quality:low');
    expect(fake.callbacks.onRenderRecover).toHaveBeenCalledWith('low');
    errSpy.mockRestore();
  });

  it('keeps the quality when not on High, and hands over at once when the rebuild itself fails', () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { fake, calls, fail } = fakeRenderer({ quality: 'low', rebuildThrows: true });
    fail();
    fail();
    fail();
    expect(calls).not.toContain('quality:medium');
    expect(fake.callbacks.onRenderRecover).not.toHaveBeenCalled();
    expect(fake.crashed).toBe(true);
    expect(fake.callbacks.onRenderCrash).toHaveBeenCalledTimes(1);
    errSpy.mockRestore();
  });

  it('clears retained ProgramKeeper entries on context loss and disposes preview path markers cleanly', () => {
    const clear = vi.fn();
    const forget = vi.fn();
    const again = vi.fn(); // every shader is gone: the next picture is a first one
    const disposals: string[] = [];
    const fakeMat = new THREE.MeshBasicMaterial();
    fakeMat.dispose = () => disposals.push('mat');
    const fakeGeo = new THREE.CircleGeometry(0.1, 6);
    fakeGeo.dispose = () => disposals.push('geo');
    const marker = new THREE.Mesh(fakeGeo, fakeMat);
    const stepGeo = new THREE.BufferGeometry();
    const stepMat = new THREE.MeshBasicMaterial();
    stepGeo.userData.shared = true;
    stepMat.userData.shared = true;
    const fake = {
      overlayGroup: new THREE.Group(),
      pathMarkers: [marker],
      previewPath: [],
      previewStepGeo: stepGeo,
      previewStepMat: stepMat,
      contextLost: false,
      contextLossCount: 0,
      autoGov: null,
      programKeeper: { clear },
      shaderWarmup: { reset: forget },
      firstPicture: { restart: again },
      dropRehearsal: vi.fn(),
      gpuTimer: null,
      recoveryBanner: { show: vi.fn(), hide: vi.fn() },
      callbacks: { onContextLost: vi.fn() },
      armContextWatch: vi.fn(),
      renderer: { info: { programs: [], memory: { textures: 0, geometries: 0 }, render: { calls: 0, triangles: 0 } } },
      pool: { live: 0 },
      lodCulled: 0,
      engine: { getFloor: () => ({ depth: 1 }) },
      scene: new THREE.Scene(),
      gfxQuality: 'low',
      graphicsOverrides: {},
      gpuNameCached: 'Mali',
      elapsed: 1,
      recentEvents: [],
    };
    fake.overlayGroup.add(marker);
    DungeonRenderer.prototype.setPreviewPath.call(fake, [{ x: 1, y: 2 }]);
    expect(disposals).toEqual(['geo', 'mat']);
    expect(fake.pathMarkers).toHaveLength(1);
    const proto = DungeonRenderer.prototype as unknown as { handleContextLost: (e: Event) => void };
    proto.handleContextLost.call(fake, { preventDefault: vi.fn() } as unknown as Event);
    expect(again).toHaveBeenCalledTimes(1);
    expect(clear).toHaveBeenCalledOnce();
    expect(forget).toHaveBeenCalledOnce();
  });
});
