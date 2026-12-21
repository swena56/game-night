/**
 * Procedural generation sweep (production readiness §5).
 *   npx tsx scripts/validateFloors.ts [seeds=200] [--out docs/floor-validation.json] [--prefix VF]
 * Each seed covers depths 1–25 (every region and boss), party sizes 1–4, perilous floors, and every 5th seed
 * the 10-floor run. Prints a per-rule / per-region summary; writes every failing case (seed, depth, generator
 * version, reasons) to --out. Exit code 1 when any floor has an issue.
 */
import { writeFileSync } from 'node:fs';
import { checkFloorCase, floorCases, GENERATOR_VERSION, type FloorReport } from '../src/sim/floorValidator';

const args = process.argv.slice(2);
const flag = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const seeds = Number(args.find((a) => /^\d+$/.test(a)) ?? 200);
const out = flag('--out');
const prefix = flag('--prefix') ?? 'VF';

const t0 = Date.now();
const cases = floorCases(seeds, prefix);
const failing: FloorReport[] = [];
const byRule: Record<string, number> = {};
const byRegion: Record<string, { floors: number; bad: number; fallback: number; retries: number; ms: number }> = {};
const byWarning: Record<string, number> = {};
let fallbacks = 0, slowest = 0;
for (const c of cases) {
  const r = checkFloorCase(c);
  const reg = (byRegion[r.region] ??= { floors: 0, bad: 0, fallback: 0, retries: 0, ms: 0 });
  reg.floors++;
  reg.ms += r.ms;
  reg.retries += r.attempts - 1;
  if (r.fallback) {
    reg.fallback++;
    fallbacks++;
  }
  slowest = Math.max(slowest, r.ms);
  for (const rule of new Set(r.warnings.map((i) => i.rule))) byWarning[rule] = (byWarning[rule] ?? 0) + 1;
  if (r.issues.length) {
    reg.bad++;
    failing.push(r);
    for (const rule of new Set(r.issues.map((i) => i.rule))) byRule[rule] = (byRule[rule] ?? 0) + 1;
  }
}
const secs = (Date.now() - t0) / 1000;
console.log(`generator ${GENERATOR_VERSION}: ${cases.length} floors from ${seeds} seeds in ${secs.toFixed(1)} s (slowest ${slowest.toFixed(0)} ms)`);
for (const [region, s] of Object.entries(byRegion)) {
  console.log(`  ${region.padEnd(11)} floors ${String(s.floors).padStart(5)}  failing ${String(s.bad).padStart(4)}  fallback ${s.fallback}  retries ${s.retries}  avg ${(s.ms / s.floors).toFixed(1)} ms`);
}
console.log(`failing floors: ${failing.length} (${((failing.length / cases.length) * 100).toFixed(2)}%), fallback layouts: ${fallbacks}`);
for (const [rule, n] of Object.entries(byRule).sort((a, b) => b[1] - a[1])) console.log(`  ${rule.padEnd(14)} ${n}`);
for (const [rule, n] of Object.entries(byWarning)) console.log(`  (${rule}) ${n} floors`);
for (const f of failing.slice(0, 12)) console.log(`  ✗ ${f.seed} d${f.depth}/${f.maxDepth}${f.perilous ? ' perilous' : ''} p${f.partySize}: ${f.issues.map((i) => `${i.rule}: ${i.detail}`).join(' | ')}`);
if (out) {
  writeFileSync(out, JSON.stringify({ generator: GENERATOR_VERSION, date: new Date().toISOString(), seeds, floors: cases.length, seconds: secs, byRegion, byRule, byWarning, fallbacks, failing }, null, 1));
  console.log(`wrote ${out}`);
}
process.exitCode = failing.length ? 1 : 0;
