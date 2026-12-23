/**
 * Procedural generation sweep.
 *   npx tsx scripts/validateFloors.ts [seeds=200] [--out floors.json] [--prefix VF] [--workers 2]
 * Each seed covers depths 1–25 (every region and boss), party sizes 1–4, perilous floors, and every 5th seed the 10-floor
 * run. Prints rules, regions and what floors offer; writes every failing case (seed, depth, generator version, reasons)
 * to --out. Exit code 1 when any floor breaks a rule. Workers share the cases out; the result does not depend on them.
 */
import { fork } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkFloorCase, floorCases, GENERATOR_VERSION, type FloorReport, type Supplies } from '../src/sim/floorValidator';

const args = process.argv.slice(2);
const flag = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const seeds = Number(/^\d+$/.test(args[0] ?? '') ? args[0] : 200);
const out = flag('--out');
const prefix = flag('--prefix') ?? 'VF';

interface Region { floors: number; bad: number; fallback: number; retries: number; ms: number; supplies: Record<keyof Supplies, number>; noFood: number; noOil: number }
interface Part { cases: number; failing: FloorReport[]; byRule: Record<string, number>; byWarning: Record<string, number>; byRegion: Record<string, Region>; fallbacks: number; slowest: number }

function run(part: number, of: number): Part {
  const res: Part = { cases: 0, failing: [], byRule: {}, byWarning: {}, byRegion: {}, fallbacks: 0, slowest: 0 };
  floorCases(seeds, prefix).forEach((c, i) => {
    if (i % of !== part) return;
    const r = checkFloorCase(c);
    res.cases++;
    const reg = (res.byRegion[r.region] ??= { floors: 0, bad: 0, fallback: 0, retries: 0, ms: 0, supplies: { food: 0, oil: 0, healing: 0, gear: 0, gold: 0, chests: 0, foes: 0, merchant: 0, flames: 0, secrets: 0 }, noFood: 0, noOil: 0 });
    reg.floors++;
    reg.ms += r.ms;
    reg.retries += r.attempts - 1;
    for (const k of Object.keys(r.supplies) as (keyof Supplies)[]) reg.supplies[k] += r.supplies[k];
    if (!r.supplies.food) reg.noFood++;
    if (!r.supplies.oil) reg.noOil++;
    if (r.fallback) { reg.fallback++; res.fallbacks++; }
    res.slowest = Math.max(res.slowest, r.ms);
    for (const rule of new Set(r.warnings.map((w) => w.rule))) res.byWarning[rule] = (res.byWarning[rule] ?? 0) + 1;
    if (r.issues.length) {
      reg.bad++;
      res.failing.push(r);
      for (const rule of new Set(r.issues.map((w) => w.rule))) res.byRule[rule] = (res.byRule[rule] ?? 0) + 1;
    }
  });
  return res;
}

if (flag('--part')) {
  const [part, of] = flag('--part')!.split('/').map(Number);
  process.send!(run(part, of), () => process.exit(0));
} else {
  const t0 = Date.now();
  const workers = Math.max(1, Number(flag('--workers') ?? 1));
  let parts: Part[];
  if (workers === 1) parts = [run(0, 1)];
  else {
    const { buildSync } = await import('esbuild'); // not in a worker, which has no node_modules beside it
    const dir = mkdtempSync(join(tmpdir(), 'torchworn-floors-'));
    process.on('exit', () => rmSync(dir, { recursive: true, force: true }));
    const file = join(dir, 'floors.mjs');
    buildSync({ entryPoints: [fileURLToPath(import.meta.url)], bundle: true, platform: 'node', format: 'esm', target: 'node22', outfile: file, external: ['esbuild'], logLevel: 'error' });
    parts = await Promise.all(Array.from({ length: workers }, (_, i) => new Promise<Part>((ok, fail) => {
      const p = fork(file, [String(seeds), '--prefix', prefix, '--part', `${i}/${workers}`], { execArgv: [], serialization: 'advanced' });
      let got: Part | undefined;
      p.on('message', (m) => { got = m as Part; });
      p.on('exit', (code) => (got ? ok(got) : fail(new Error(`part ${i} ended with code ${code} and no result`))));
    })));
  }
  const add = (a: Record<string, number>, b: Record<string, number>) => { for (const [k, v] of Object.entries(b)) a[k] = (a[k] ?? 0) + v; };
  const all = parts.reduce((a, b) => {
    a.cases += b.cases; a.failing.push(...b.failing); a.fallbacks += b.fallbacks; a.slowest = Math.max(a.slowest, b.slowest);
    add(a.byRule, b.byRule); add(a.byWarning, b.byWarning);
    for (const [k, r] of Object.entries(b.byRegion)) {
      const o = a.byRegion[k];
      if (!o) { a.byRegion[k] = r; continue; }
      add(o.supplies, r.supplies);
      for (const f of ['floors', 'bad', 'fallback', 'retries', 'ms', 'noFood', 'noOil'] as const) o[f] += r[f];
    }
    return a;
  });
  all.failing.sort((a, b) => a.seed.localeCompare(b.seed, undefined, { numeric: true }) || a.depth - b.depth);
  const secs = (Date.now() - t0) / 1000;
  console.log(`generator ${GENERATOR_VERSION}: ${all.cases} floors from ${seeds} seeds in ${secs.toFixed(1)} s (slowest ${all.slowest.toFixed(0)} ms)`);
  for (const [region, s] of Object.entries(all.byRegion)) {
    const per = (k: keyof Supplies) => (s.supplies[k] / s.floors).toFixed(1);
    console.log(`  ${region.padEnd(11)} floors ${String(s.floors).padStart(5)}  failing ${String(s.bad).padStart(4)}  fallback ${s.fallback}  retries ${s.retries}  avg ${(s.ms / s.floors).toFixed(1)} ms`);
    console.log(`  ${''.padEnd(11)} per floor: food ${per('food')}, oil ${per('oil')}, healing ${per('healing')}, gear ${per('gear')}, gold ${per('gold')}, foes ${per('foes')}, flames ${per('flames')}, secrets ${per('secrets')}; merchant on ${Math.round((100 * s.supplies.merchant) / s.floors)}%, no food on ${Math.round((100 * s.noFood) / s.floors)}%, no oil on ${Math.round((100 * s.noOil) / s.floors)}%`);
  }
  console.log(`failing floors: ${all.failing.length} (${((all.failing.length / all.cases) * 100).toFixed(2)}%), fallback layouts: ${all.fallbacks}`);
  for (const [rule, n] of Object.entries(all.byRule).sort((a, b) => b[1] - a[1])) console.log(`  ${rule.padEnd(14)} ${n}`);
  for (const [rule, n] of Object.entries(all.byWarning)) console.log(`  (${rule}) ${n} floors`);
  for (const f of all.failing.slice(0, 12)) console.log(`  ✗ ${f.seed} d${f.depth}/${f.maxDepth}${f.perilous ? ' perilous' : ''} p${f.partySize}: ${f.issues.map((i) => `${i.rule}: ${i.detail}`).join(' | ')}`);
  if (out) {
    writeFileSync(out, JSON.stringify({ generator: GENERATOR_VERSION, date: new Date().toISOString(), seeds, floors: all.cases, seconds: secs, byRegion: all.byRegion, byRule: all.byRule, byWarning: all.byWarning, fallbacks: all.fallbacks, failing: all.failing }, null, 1));
    console.log(`wrote ${out}`);
  }
  process.exitCode = all.failing.length ? 1 : 0;
}
