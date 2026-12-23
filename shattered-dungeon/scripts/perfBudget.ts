/**
 * How long the rules take, against budgets set from a measured baseline (scripts/perf-budget.json).
 *   npm run perf                 measure and compare; exits 1 when something is over budget
 *   npm run perf -- --baseline   measure and write a new baseline (only on purpose, on a quiet machine)
 *   npm run perf -- --json out.json
 *
 * Times are divided by a fixed piece of arithmetic timed on the same machine, so a slow computer is not mistaken for slow
 * code. A budget is twice the baseline for the median and three times it for the high percentiles: this catches a rule that
 * has become several times slower, not a few percent. It says nothing about drawing: see docs/render-profile.md.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { generateFloor } from '../src/core/dungeon';
import { GameEngine } from '../src/core/engine';
import { findPath } from '../src/core/pathfinding';
import { hashSeed, SeededRNG } from '../src/core/rng';
import { execute, plausibleCommands } from '../src/sim/commands';
import { quantile } from '../src/sim/report';
import { InvariantWatch } from '../src/sim/invariants';

const FILE = fileURLToPath(new URL('./perf-budget.json', import.meta.url));
const args = process.argv.slice(2);
const now = () => performance.now();

/** Milliseconds for a fixed amount of work: the yardstick. */
function yardstick(): number {
  const times: number[] = [];
  for (let k = 0; k < 9; k++) {
    const t = now();
    let x = 1;
    const a = new Uint32Array(4096);
    for (let i = 0; i < 3_000_000; i++) { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; a[x & 4095] ^= x; }
    if (a[0] === 1) console.log('');
    times.push(now() - t);
  }
  return quantile(times, 0.5);
}

type Sample = { p50: number; p95: number; p99: number; n: number };
const sample = (xs: number[]): Sample => ({ p50: quantile(xs, 0.5), p95: quantile(xs, 0.95), p99: quantile(xs, 0.99), n: xs.length });

function measure(): Record<string, Sample> {
  const out: Record<string, number[]> = { 'turn, floors 1-10': [], 'turn, floors 11-25': [], 'refused command': [], 'make a floor': [], 'find a path': [], 'save': [], 'load': [], 'check the rules': [] };
  // warm the code up first: the first calls time the compiler
  for (let d = 1; d <= 25; d += 3) generateFloor(d, hashSeed(`warm|${d}`), 'normal', (() => { let n = 0; return () => `w${n++}`; })(), 25, false, 1);
  for (const depth of [1, 3, 6, 8, 11, 13, 16, 18, 21, 23]) for (const cls of ['warrior', 'mage', 'huntress'] as const) {
    const e = new GameEngine({ seed: `PERF-${depth}-${cls}`, heroClass: cls, difficulty: 'normal', maxDepth: 25 });
    e.skipStartBoon();
    e.confirmDangers = false;
    if (depth > 1) e.debugJumpFloor(depth);
    e.state.hero.maxHp = e.state.hero.hp = 5000; // it is the clock being tested, not the hero
    const rng = new SeededRNG(hashSeed(`perf|${depth}|${cls}`));
    const floor = e.getFloor();
    // everyone awake: the dear case
    for (const f of floor.enemies) if (!f.isBoss) f.aiState = 'hunting';
    const spots = floor.rooms.map((r) => ({ x: r.x + (r.w >> 1), y: r.y + (r.h >> 1) }));
    for (let i = 0; i < 130 && e.state.status === 'playing' && e.state.currentDepth === depth; i++) {
      const c = rng.pick(plausibleCommands(e).filter((o) => o.m !== 'useStairs' && o.m !== 'restUntilHealed'));
      const t = now();
      const o = execute(e, c);
      const ms = now() - t;
      if (i > 5 && o.turns === 1) out[depth <= 10 ? 'turn, floors 1-10' : 'turn, floors 11-25'].push(ms);
      else if (i > 5 && !o.ok) out['refused command'].push(ms);
      const to = rng.pick(spots);
      const p = now();
      findPath(floor, e.state.hero.x, e.state.hero.y, to.x, to.y, { avoidHazards: true });
      if (i > 5) out['find a path'].push(now() - p);
    }
    for (let i = 0; i < 6; i++) {
      let t = now();
      const text = JSON.stringify(e.exportState());
      out.save.push(now() - t);
      t = now();
      GameEngine.fromState(JSON.parse(text));
      out.load.push(now() - t);
      t = now();
      new InvariantWatch().check(e, false);
      out['check the rules'].push(now() - t);
      t = now();
      let n = 0;
      generateFloor(depth, hashSeed(`perf|${depth}|${cls}|${i}`), 'normal', () => `p${n++}`, 25, false, 1);
      out['make a floor'].push(now() - t);
    }
  }
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, sample(v)]));
}

const unit = yardstick();
const got = measure();
const rows = Object.fromEntries(Object.entries(got).map(([k, s]) => [k, { ms: { p50: +s.p50.toFixed(3), p95: +s.p95.toFixed(3), p99: +s.p99.toFixed(3) }, units: { p50: +(s.p50 / unit).toFixed(4), p95: +(s.p95 / unit).toFixed(4), p99: +(s.p99 / unit).toFixed(4) }, n: s.n }]));
global.gc?.();
const heapMb = Math.round(process.memoryUsage().heapUsed / 1e6);
const report = { made: new Date().toISOString().slice(0, 10), yardstickMs: +unit.toFixed(2), heapMb, rows };
if (args.includes('--json')) writeFileSync(args[args.indexOf('--json') + 1], JSON.stringify(report, null, 1));
if (args.includes('--baseline')) {
  writeFileSync(FILE, JSON.stringify(report, null, 1) + '\n');
  console.log(`wrote ${FILE}`);
}
const base = JSON.parse(readFileSync(FILE, 'utf8')) as typeof report;
let over = 0;
console.log(`yardstick ${unit.toFixed(1)} ms (baseline machine ${base.yardstickMs} ms), heap ${heapMb} MB\n${''.padEnd(22)}${['median', '95th', '99th'].map((h) => h.padStart(10)).join('')}   ms, and the share of its budget used`);
for (const [k, r] of Object.entries(rows)) {
  const b = base.rows[k];
  const cells = (['p50', 'p95', 'p99'] as const).map((q) => {
    const share = b ? r.units[q] / Math.max(0.002, b.units[q] * (q === 'p50' ? 2 : 3)) : 0;
    if (share > 1) over++;
    return `${r.ms[q].toFixed(2)} ${share > 1 ? '✗' : ''}${Math.round(share * 100)}%`.padStart(14);
  });
  console.log(`${k.padEnd(22)}${cells.join('')}   n ${r.n}`);
}
console.log(over ? `${over} over budget` : 'within budget');
process.exitCode = over ? 1 : 0;
