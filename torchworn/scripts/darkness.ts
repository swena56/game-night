/**
 * How long can a hero last without a torch, and how far is the nearest help? (docs/darkness.md)
 *
 *   npx tsx scripts/darkness.ts [seeds=6]
 *
 * For real generated floors in each region: turns from full sanity to each state while standing in full dark; steps from
 * a random dark tile to the nearest steady light, along walkable ground; the share of the floor that is dark with no
 * torch; supplies and marks per floor; and a walk with no torch (explore toward the stairs) with the lowest sanity met.
 */
import { generateFloor } from '../src/core/dungeon';
import { getTile, isPassable } from '../src/core/fov';
import { illuminationAt, isSafeGround } from '../src/core/illumination';
import { REGION_DARK, SANITY } from '../src/core/sanity';
import { findPath } from '../src/core/pathfinding';
import type { DungeonFloor } from '../src/core/types';

const seeds = Number(process.argv[2] ?? 6);
const lines = [80, 60, 40, 20, 0];

function litMap(f: DungeonFloor): Uint8Array {
  const out = new Uint8Array(f.width * f.height); // 0 wall, 1 dark/dim, 2 weak, 3 steady+
  for (let y = 0; y < f.height; y++) for (let x = 0; x < f.width; x++) {
    const c = getTile(f, x, y);
    if (!c || !isPassable(c.type) || !isSafeGround(f, x, y)) continue;
    const b = illuminationAt(f, x, y).band;
    out[y * f.width + x] = b === 'steady' || b === 'warm' ? 3 : b === 'weak' ? 2 : 1;
  }
  return out;
}

/** Steps to the nearest steady light from every walkable tile. */
function toLight(f: DungeonFloor, lit: Uint8Array): Int16Array {
  const d = new Int16Array(lit.length).fill(-1);
  const q: number[] = [];
  lit.forEach((v, i) => { if (v === 3) { d[i] = 0; q.push(i); } });
  for (let k = 0; k < q.length; k++) {
    const i = q[k], x = i % f.width, y = Math.floor(i / f.width);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const c = getTile(f, x + dx, y + dy), j = (y + dy) * f.width + x + dx;
      if (!c || d[j] >= 0 || !isPassable(c.type)) continue;
      d[j] = d[i] + 1;
      q.push(j);
    }
  }
  return d;
}
const pct = (a: number[], p: number) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))] ?? 0;

console.log('region      depth  turns in full dark to 80/60/40/20/0   dark%  steps to light p50/p90/max   walk: turns, lowest sanity p50/worst   candles cordials marks');
for (const depth of [1, 3, 7, 12, 17, 22]) {
  let region = '', darkShare = 0, candles = 0, cordials = 0, marks = 0;
  const steps: number[] = [], low: number[] = [], walkLen: number[] = [];
  for (let s = 0; s < seeds; s++) {
    let n = 0;
    const f = generateFloor(depth, 9000 + s * 31 + depth, 'normal', () => `i${n++}`);
    region = f.region;
    const lit = litMap(f);
    const d = toLight(f, lit);
    let walk = 0, dark = 0;
    lit.forEach((v, i) => { if (v) { walk++; if (v < 3) { dark++; if (d[i] >= 0) steps.push(d[i]); } } });
    darkShare += dark / walk / seeds;
    candles += f.groundItems.filter((g) => g.item.templateId === 'vigil_candle').length / seeds;
    cordials += f.groundItems.filter((g) => g.item.templateId === 'wick_cordial').length / seeds;
    marks += (f.spectral?.length ?? 0) / seeds;
    // the whole way to the stairs with a dead torch, from full sanity
    const path = findPath(f, f.entrance.x, f.entrance.y, f.exit.x, f.exit.y, { avoidHazards: true });
    let v = 100, turns = 0, min = 100;
    for (const p of path) {
      const b = illuminationAt(f, p.x, p.y).band;
      const r = SANITY.rate[b];
      if (r < 0) { if (turns++ >= SANITY.grace) v += r * REGION_DARK[f.region].drain * (depth <= 2 ? 0.7 : 1); }
      else turns = Math.max(0, turns - SANITY.graceRecovery);
      min = Math.min(min, (v = Math.max(0, v)));
    }
    low.push(min);
    walkLen.push(path.length);
  }
  const rate = 2 * REGION_DARK[region as 'halls'].drain * (depth <= 2 ? 0.7 : 1);
  const t = lines.map((l) => SANITY.grace + Math.ceil((100 - l) / rate)).join('/');
  console.log(`${region.padEnd(11)} ${String(depth).padStart(4)}   ${t.padEnd(34)}  ${(darkShare * 100).toFixed(0).padStart(4)}%  ${pct(steps, 0.5)}/${pct(steps, 0.9)}/${Math.max(...steps)}`.padEnd(90) + `  ${pct(walkLen, 0.5)}, ${pct(low, 0.5).toFixed(0)}/${Math.min(...low).toFixed(0)}`.padEnd(38) + `  ${candles.toFixed(1)} ${cordials.toFixed(1)} ${marks.toFixed(1)}`);
}
