import { describe, expect, it } from 'vitest';
import { formatBenchmark, summarizeFrames } from '../src/render/benchmark';

describe('on-device benchmark summary', () => {
  it('classifies against the 60 FPS target and the 30 FPS fallback', () => {
    expect(summarizeFrames(Array(300).fill(16.7)).meets).toBe('60');
    const hitchy = [...Array(270).fill(16.7), ...Array(30).fill(30)];
    expect(summarizeFrames(hitchy).meets).toBe('30'); // p95 over 20 ms
    expect(summarizeFrames(Array(100).fill(33.3)).meets).toBe('30');
    const slow = summarizeFrames(Array(100).fill(55));
    expect(slow.meets).toBe('below');
    expect(slow.over50).toBe(100);
    expect(summarizeFrames([]).frames).toBe(0);
    expect(summarizeFrames([16.7, NaN, -1, 5000]).frames).toBe(1);
  });

  it('formats a pasteable report', () => {
    const text = formatBenchmark({ userAgent: 'UA', gpu: 'Some GPU', dpr: 2, viewport: '390×844' }, [{
      quality: 'high', seconds: 25, frames: summarizeFrames(Array(100).fill(16.7)), cpuMs: 3.2, gpuMs: 6.1,
      calls: 92, triangles: 213000, resolution: '780×1688', memoryMiB: 12.3, peakParticles: 400,
    }]);
    expect(text).toContain('GPU: Some GPU');
    expect(text).toContain('HIGH (25s, 780×1688): 59.9 fps');
    expect(text).toContain('meets 60 FPS');
    expect(text).toContain('GPU 6.1 ms');
  });
});
