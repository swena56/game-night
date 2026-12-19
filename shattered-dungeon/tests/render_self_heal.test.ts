import { describe, expect, it, vi } from 'vitest';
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
    recenter: () => calls.push('recenter'),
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
});
