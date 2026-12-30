/**
 * How long the rules take, against budgets set from a measured baseline (scripts/perf-budget.json).
 *   npm run perf                 measure and compare; exits 1 when something is over budget
 *   npm run perf -- --baseline   measure and write a new baseline (only on purpose, on a quiet machine)
 *   npm run perf -- --json out.json
 *
 * Times are divided by a fixed piece of arithmetic timed on the same machine, so a slow computer is not mistaken for slow
 * code. A budget is twice the baseline for the median and three times it for the high percentiles: this catches a rule that
 * has become several times slower, not a few percent. It says nothing about drawing: see docs/render-profile.md.
 *
 * A 99th percentile is the second to fourth slowest of a few hundred samples, so one pause of the garbage collector or of
 * the machine can put it over. Whatever is over is therefore measured again, up to three times in all, and only a row that
 * is over every time counts: a slow rule is slow each time, and a pause lands somewhere else.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { generateFloor } from '../src/core/dungeon';
import { GameEngine } from '../src/core/engine';
import { computeTorchFOV } from '../src/core/actions/delve';
import { runEnemyTurn } from '../src/core/ai';
import { tickEnvironment } from '../src/core/environment';
import { EventBus } from '../src/core/events';
import { isPassable } from '../src/core/fov';
import { findPath } from '../src/core/pathfinding';
import { hashSeed, SeededRNG } from '../src/core/rng';
import { execute, plausibleCommands } from '../src/sim/commands';
import { quantile } from '../src/sim/report';
import { InvariantWatch } from '../src/sim/invariants';

const FILE = fileURLToPath(new URL('./perf-budget.json', import.meta.url));
const args = process.argv.slice(2);
const now = () => performance.now();

/** Milliseconds for a fixed amount of work: the yardstick. */
function yardstick(): { ms: number; wobble: number } {
  const times: number[] = [];
  for (let k = -6; k < 24; k++) { // the first rounds only warm the engine up
    const t = now();
    let x = 1;
    const a = new Uint32Array(4096);
    for (let i = 0; i < 3_000_000; i++) { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; a[x & 4095] ^= x; }
    if (a[0] === 1) console.log('');
    // and some of what a turn is made of: small objects and text. Arithmetic alone does not notice a machine short of memory
    const things = Array.from({ length: 4000 }, (_, i) => ({ id: `t${i}`, x: i % 42, y: (i / 42) | 0, on: i % 3 === 0 }));
    if ((JSON.parse(JSON.stringify(things)) as typeof things).filter((o) => o.on).length === 1) console.log('');
    if (k >= 0) times.push(now() - t);
  }
  return { ms: quantile(times, 0.5), wobble: quantile(times, 0.75) / quantile(times, 0.1) };
}

type Sample = { p50: number; p95: number; p99: number; n: number };
const sample = (xs: number[]): Sample => ({ p50: quantile(xs, 0.5), p95: quantile(xs, 0.95), p99: quantile(xs, 0.99), n: xs.length });

function measure(): Record<string, Sample> {
  const out: Record<string, number[]> = { 'turn, floors 1-10': [], 'turn, floors 11-25': [], 'refused command': [], 'make a floor': [], 'find a path': [], 'hero\'s sight': [], 'one foe\'s turn': [], 'environment, quiet': [], 'environment, fire and gas': [], 'save, floor 25 of a long run': [], 'save': [], 'load': [], 'check the rules': [] };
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
    // the parts of a turn, on a copy of the floor so that the run above is not disturbed
    const { floor: f2, hero: h2 } = structuredClone({ floor, hero: e.state.hero });
    const bus = new EventBus();
    const cb = { damageHero: () => {}, damageEnemy: () => {}, alertFloor: () => {}, addLog: () => {} };
    const side = new SeededRNG(hashSeed(`parts|${depth}|${cls}`));
    for (let i = 0; i < 12; i++) {
      let t = now();
      tickEnvironment(f2, h2, side, bus, cb);
      out['environment, quiet'].push(now() - t);
      t = now();
      computeTorchFOV(f2, h2.x, h2.y, 5, 8);
      out["hero's sight"].push(now() - t);
    }
    for (const f of f2.enemies.filter((x) => !x.isBoss && x.hp > 0)) for (let i = 0; i < 2; i++) {
      f.aiState = 'hunting';
      const t = now();
      runEnemyTurn(f, f2, h2, side, bus, cb);
      out["one foe's turn"].push(now() - t);
    }
    f2.tiles.forEach((c, i) => { if (isPassable(c.type, false) && i % 3 === 0) { c.fire = 4; c.toxicGas = 0.8; } });
    for (let i = 0; i < 4; i++) {
      const t = now();
      tickEnvironment(f2, h2, side, bus, cb);
      out['environment, fire and gas'].push(now() - t);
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
  // a run keeps every floor it has seen, and the whole of it is written each time it is saved
  const long = new GameEngine({ seed: 'PERF-LONG', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
  long.skipStartBoon();
  for (let d = 2; d <= 25; d++) long.debugJumpFloor(d);
  for (let i = 0; i < 40; i++) {
    const t = now();
    JSON.stringify(long.exportState());
    out['save, floor 25 of a long run'].push(now() - t);
  }
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, sample(v)]));
}

type Quantile = 'p50' | 'p95' | 'p99';
const QS: Quantile[] = ['p50', 'p95', 'p99'];
type Row = { ms: Record<Quantile, number>; units: Record<Quantile, number>; n: number };
const each = (f: (q: Quantile) => number) => ({ p50: f('p50'), p95: f('p95'), p99: f('p99') });

function round() {
  const quietBefore = yardstick();
  const got = measure();
  const quietAfter = yardstick();
  const unit = quietBefore.ms;
  /** Something else was using the machine: the slowest turns are then its doing, and only the medians are judged. */
  if (args.includes('--why')) console.log(JSON.stringify({ quietBefore, quietAfter }));
  const busy = Math.max(quietBefore.wobble, quietAfter.wobble) > 1.5 || quietAfter.ms > quietBefore.ms * 1.3 || quietBefore.ms > quietAfter.ms * 1.3;
  const rows: Record<string, Row> = Object.fromEntries(Object.entries(got).map(([k, s]) => [k, { ms: each((q) => +s[q].toFixed(3)), units: each((q) => +(s[q] / unit).toFixed(4)), n: s.n }]));
  global.gc?.();
  return { made: new Date().toISOString().slice(0, 10), yardstickMs: +unit.toFixed(2), heapMb: Math.round(process.memoryUsage().heapUsed / 1e6), busy, rows };
}

let report = round();
if (args.includes('--baseline')) {
  if (report.busy) { console.error('the machine is busy: no baseline is written from this'); process.exit(2); }
  writeFileSync(FILE, JSON.stringify(report, null, 1) + '\n');
  console.log(`wrote ${FILE}`);
}
const base = JSON.parse(readFileSync(FILE, 'utf8')) as Omit<typeof report, 'busy'>;

/** Prints one round, and returns what was over its budget in it. */
function judge(r: typeof report): Set<string> {
  const over = new Set<string>();
  console.log(`yardstick ${r.yardstickMs.toFixed(1)} ms (baseline machine ${base.yardstickMs} ms), heap ${r.heapMb} MB\n${''.padEnd(30)}${['median', '95th', '99th'].map((h) => h.padStart(10)).join('')}   ms, and the share of its budget used`);
  for (const [k, row] of Object.entries(r.rows)) {
    const b = base.rows[k];
    const cells = QS.map((q) => {
      const share = b ? row.units[q] / Math.max(0.002, b.units[q] * (q === 'p50' ? 2 : 3)) : 0;
      if (share > 1 && (q === 'p50' || !r.busy)) over.add(`${k}, ${q}`);
      return `${row.ms[q].toFixed(2)} ${share > 1 ? '✗' : ''}${Math.round(share * 100)}%`.padStart(14);
    });
    console.log(`${k.padEnd(30)}${cells.join('')}   n ${row.n}`);
  }
  if (r.busy) console.log('the machine was busy while this ran: medians are judged, the slow tails are only shown');
  return over;
}

let over = judge(report);
for (let n = 2; n <= 3 && over.size; n++) {
  console.log(`\nover budget: ${[...over].join('; ')}. Measured again, round ${n} of 3`);
  report = round();
  const again = judge(report);
  over = new Set([...over].filter((x) => again.has(x)));
}
if (args.includes('--json')) writeFileSync(args[args.indexOf('--json') + 1], JSON.stringify({ ...report, over: [...over] }, null, 1));
console.log(over.size ? `over budget in all three rounds: ${[...over].join('; ')}` : 'within budget');
process.exitCode = over.size ? 1 : 0;
