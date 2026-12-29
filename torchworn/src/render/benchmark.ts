/**
 * On-device benchmark summary (graphics overhaul §16). The renderer samples real rendered-frame intervals; this
 * turns them into numbers comparable with the brief's targets: stable 60 FPS on capable devices, 30 FPS fallback.
 */
export interface FrameSummary {
  frames: number;
  avgMs: number;
  p95Ms: number;
  p99Ms: number;
  fps: number;
  over33: number;
  over50: number;
  /** '60' = meets the 60 FPS target, '30' = meets only the fallback, 'below' = neither. */
  meets: '60' | '30' | 'below';
}

export function summarizeFrames(intervalsMs: readonly number[]): FrameSummary {
  const xs = intervalsMs.filter((v) => Number.isFinite(v) && v > 0 && v < 1000).sort((a, b) => a - b);
  if (xs.length === 0) return { frames: 0, avgMs: 0, p95Ms: 0, p99Ms: 0, fps: 0, over33: 0, over50: 0, meets: 'below' };
  const pct = (p: number) => xs[Math.min(xs.length - 1, Math.floor(xs.length * p))];
  const avg = xs.reduce((a, b) => a + b, 0) / xs.length;
  const p95 = pct(0.95);
  const round = (v: number) => Math.round(v * 10) / 10;
  // Display refresh jitter puts many 60 Hz frames at 16.7–17.5 ms; allow that, but require a steady tail.
  const meets = avg <= 17.5 && p95 <= 20 ? '60' : avg <= 34 && p95 <= 40 ? '30' : 'below';
  return {
    frames: xs.length, avgMs: round(avg), p95Ms: round(p95), p99Ms: round(pct(0.99)), fps: round(1000 / avg),
    over33: xs.filter((v) => v > 33.4).length, over50: xs.filter((v) => v > 50).length, meets,
  };
}

export interface BenchmarkResult {
  quality: string;
  seconds: number;
  frames: FrameSummary;
  cpuMs: number;
  gpuMs: number | null;
  calls: number;
  triangles: number;
  resolution: string;
  memoryMiB: number;
  peakParticles: number;
}

export function formatBenchmark(device: { userAgent: string; gpu: string; dpr: number; viewport: string }, results: BenchmarkResult[]): string {
  const lines = [
    `Torchworn benchmark ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`,
    `GPU: ${device.gpu}`,
    `Device: ${device.userAgent}`,
    `Viewport ${device.viewport} @ DPR ${device.dpr}`,
  ];
  for (const r of results) {
    const f = r.frames;
    const verdict = f.meets === '60' ? 'meets 60 FPS' : f.meets === '30' ? 'meets 30 FPS fallback' : 'BELOW 30 FPS';
    lines.push(
      `${r.quality.toUpperCase()} (${r.seconds}s, ${r.resolution}): ${f.fps} fps, avg ${f.avgMs} ms, p95 ${f.p95Ms} ms, p99 ${f.p99Ms} ms, >33ms ${f.over33}, >50ms ${f.over50} — ${verdict}`,
      `  CPU ${r.cpuMs} ms · GPU ${r.gpuMs === null ? 'n/a' : `${r.gpuMs.toFixed(1)} ms`} · ${r.calls} draws · ${(r.triangles / 1000).toFixed(0)}k tris · ≈${r.memoryMiB.toFixed(1)} MiB · ${r.peakParticles} peak particles`,
    );
  }
  return lines.join('\n');
}
