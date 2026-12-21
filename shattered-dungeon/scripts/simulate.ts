/**
 * Headless gameplay simulation sweep (production readiness §6).
 *   npx tsx scripts/simulate.ts [runs=12] [--classes warrior,mage] [--policy careful|strong|rogue]
 *     [--difficulty normal|hard] [--depth 25] [--turns 20000] [--ascension 0] [--unlocks none|all]
 *     [--prefix SIM] [--bundles dir] [--json out.json]
 * Prints survival, floor reach, causes of death, damage, healing, torch oil, refused actions, stalls/loops and
 * timing. Each failing run's bundle is written to --bundles (default data/sim-failures) and immediately replayed
 * to confirm it reproduces. Replay a bundle: npx tsx scripts/simulate.ts --replay data/sim-failures/<file>.json
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ALL_CLASSES } from '../src/sim/balanceBot';
import { replayBundle, simulate, type SimBundle, type SimResult } from '../src/sim/simHarness';
import type { HeroClass } from '../src/core/types';

const args = process.argv.slice(2);
const flag = (n: string) => {
  const i = args.indexOf(n);
  return i >= 0 ? args[i + 1] : undefined;
};

const replayPath = flag('--replay');
if (replayPath) {
  const b = JSON.parse(readFileSync(replayPath, 'utf8')) as SimBundle;
  const r = replayBundle(b);
  console.log(`${b.reason.kind} at step ${b.reason.step} (turn ${b.reason.turn}, floor ${b.reason.depth}): ${b.reason.detail}`);
  console.log(`replayed ${r.applied} actions → ${r.ok ? 'identical state ✓' : `DIFFERENT state (${r.hash} vs ${b.hash})`}`);
  console.log(r.engine.state.log.slice(-12).map((l) => '  ' + l.text).join('\n'));
  process.exit(r.ok ? 0 : 1);
}

const runs = Number(args.find((a) => /^\d+$/.test(a)) ?? 12);
const classes = (flag('--classes')?.split(',') as HeroClass[] | undefined) ?? ALL_CLASSES;
const policy = flag('--policy') as 'careful' | 'strong' | 'rogue' | undefined;
const difficulty = (flag('--difficulty') as 'normal' | 'hard' | undefined) ?? 'normal';
const maxDepth = Number(flag('--depth') ?? 25);
const maxTurns = Number(flag('--turns') ?? 20000);
const ascension = Number(flag('--ascension') ?? 0);
const unlocks = flag('--unlocks') as 'none' | 'all' | undefined;
const prefix = flag('--prefix') ?? 'SIM';
const bundleDir = flag('--bundles') ?? 'data/sim-failures';
const jsonOut = flag('--json');

const t0 = Date.now();
const results: SimResult[] = [];
for (let i = 0; i < runs; i++) {
  const heroClass = classes[i % classes.length];
  const r = simulate({ seed: `${prefix}-${i}`, heroClass, policy, difficulty, maxDepth, maxTurns, ascension, unlocks });
  results.push(r);
  const run = r.run;
  const tag = r.problem ? `✗ ${r.problem.reason.kind}` : run?.won ? '★ won' : run?.diedOn ? `† floor ${run.diedOn}` : `· turn cap`;
  console.log(`${tag.padEnd(14)} ${r.config.seed.padEnd(10)} ${heroClass.padEnd(9)} deepest ${String(run?.deepest ?? r.problem?.reason.depth ?? '?').padStart(2)}  turns ${String(run?.turns ?? r.problem?.reason.turn ?? '?').padStart(5)}  ${(r.ms / 1000).toFixed(1)} s${run?.cause ? `  (${run.cause})` : ''}`);
  if (r.problem) {
    mkdirSync(bundleDir, { recursive: true });
    const file = `${bundleDir}/${r.config.seed}-${heroClass}-${r.problem.reason.kind}.json`;
    writeFileSync(file, JSON.stringify(r.problem));
    const rp = replayBundle(r.problem);
    console.log(`   ${r.problem.reason.detail}\n   bundle ${file} — replay ${rp.ok ? 'reproduces ✓' : 'DIVERGES ✗'}`);
  }
}

const n = results.length;
const done = results.filter((r) => r.run);
const sum = (f: (r: SimResult) => number) => results.reduce((a, r) => a + f(r), 0);
const avg = (f: (r: SimResult) => number) => (done.length ? done.reduce((a, r) => a + f(r), 0) / done.length : 0);
const causes: Record<string, number> = {};
for (const r of done) if (r.run?.cause) causes[r.run.cause] = (causes[r.run.cause] ?? 0) + 1;
const invalid: Record<string, number> = {};
for (const r of results) for (const [k, v] of Object.entries(r.invalid)) invalid[k] = (invalid[k] ?? 0) + v;
const spent: Record<string, number> = {};
for (const r of results) for (const [k, v] of Object.entries(r.refusedButSpent)) spent[k] = (spent[k] ?? 0) + v;
const problems: Record<string, number> = {};
for (const r of results) if (r.problem) problems[r.problem.reason.kind] = (problems[r.problem.reason.kind] ?? 0) + 1;
const reach: Record<number, number> = {};
for (const r of done) for (let d = 1; d <= (r.run?.deepest ?? 0); d++) reach[d] = (reach[d] ?? 0) + 1;

const summary = {
  runs: n,
  config: { classes, policy: policy ?? 'careful', difficulty, maxDepth, maxTurns, ascension, unlocks: unlocks ?? 'none', prefix },
  won: done.filter((r) => r.run?.won).length,
  died: done.filter((r) => r.run?.diedOn).length,
  turnCapped: done.filter((r) => !r.run?.won && !r.run?.diedOn).length,
  avgDeepest: +avg((r) => r.run?.deepest ?? 0).toFixed(1),
  floorReach: Object.fromEntries(Object.entries(reach).map(([d, k]) => [d, +(k / n).toFixed(2)])),
  causes,
  avgDamageDealt: Math.round(avg((r) => r.run?.damageDealt ?? 0)),
  avgDamageTaken: Math.round(avg((r) => r.run?.damageTaken ?? 0)),
  avgHealing: Math.round(avg((r) => r.run?.healingConsumed ?? 0)),
  avgTorchOil: Math.round(avg((r) => r.run?.torchOilUsed ?? 0)),
  refusedActions: invalid,
  refusedButTurnSpent: spent,
  refusedPerRun: +(sum((r) => Object.values(r.invalid).reduce((a, b) => a + b, 0)) / n).toFixed(1),
  problems,
  avgSeconds: +(sum((r) => r.ms) / n / 1000).toFixed(1),
  totalSeconds: Math.round((Date.now() - t0) / 1000),
};
console.log(JSON.stringify(summary, null, 1));
if (jsonOut) writeFileSync(jsonOut, JSON.stringify({ date: new Date().toISOString(), ...summary }, null, 1));
process.exitCode = Object.keys(problems).length ? 1 : 0;
