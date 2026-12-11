// CPU/JS-heap soak only; this does not create a renderer or measure GPU memory.
// Run with: node --expose-gc --import tsx scripts/effects-soak.ts
import { performance } from 'node:perf_hooks';
import { emitEffect, seededRandom } from '../src/render/effects';
import { ParticlePool } from '../src/render/particles';

if (!global.gc) throw new Error('Run with --expose-gc for comparable heap samples');
const pool = new ParticlePool(1000, 0);
const positions = pool.points.geometry.getAttribute('position').array;
const random = seededRandom(42);
const times = new Float64Array(60 * 60 * 10);
const heaps: number[] = [];
let peak = 0;
for (let frame = 0; frame < 60 * 60 * 10; frame++) {
  const start = performance.now();
  if (frame % 12 === 0) {
    for (let i = 0; i < 10; i++) emitEffect(pool, i % 2 ? 'fire' : 'critical', { x: i, z: 0, random });
  }
  pool.update(1 / 60, 40);
  times[frame] = performance.now() - start;
  peak = Math.max(peak, pool.live);
  if ((frame + 1) % (60 * 60 * 2) === 0) {
    global.gc();
    heaps.push(process.memoryUsage().heapUsed);
  }
}
pool.update(10, 40);
if (pool.live !== 0 || positions !== pool.points.geometry.getAttribute('position').array) throw new Error('Pool failed cleanup or buffer reuse');
times.sort((a, b) => a - b);
console.log(JSON.stringify({ simulatedMinutes: 10, effectsPerSecond: 50, capacity: pool.capacity, peakParticles: peak,
  finalParticles: pool.live, frameCpuP95Ms: times[Math.floor(times.length * 0.95)],
  frameCpuP99Ms: times[Math.floor(times.length * 0.99)], heapAfterGcBytesEveryTwoMinutes: heaps,
  caveat: 'Node CPU and JavaScript heap only; not rendering, GPU, mobile, or total process memory.' }, null, 2));
pool.dispose();
