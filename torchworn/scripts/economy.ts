/**
 * Seeded economy sweep: npx tsx scripts/economy.ts [runs=12] [--immortal] [--policy careful|strong] [--depth 25]
 *   [--classes warrior,mage] [--ascension 0] [--prefix ECO] [--from 0] [--json out.json]
 *   --strategy balanced|cautious|aggressive|stealth|conserve|specialist   how it plays and what it buys
 *   --compare   the same seeds under every strategy, one line each
 *   --jobs 3   split the seeds over this many processes (each needs about 450 MB)
 * --immortal keeps the hero alive so the whole descent is measured; without it the numbers are a real run's.
 */
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { HeroClass } from '../src/core/types';
import { ALL_CLASSES } from '../src/sim/balanceBot';
import { economyReport, simulateEconomy, STRATEGIES, strategyRow, type EconomyRun, type Strategy } from '../src/sim/economySim';

const args = process.argv.slice(2);
const flag = (n: string) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const runs = Number(/^\d+$/.test(args[0] ?? '') ? args[0] : 12);
const from = Number(flag('--from') ?? 0);
const classes = (flag('--classes')?.split(',') as HeroClass[] | undefined) ?? ALL_CLASSES;
const strategy = flag('--strategy') as Strategy | undefined;
if (strategy && !STRATEGIES[strategy]) throw new Error(`No such strategy: ${strategy}`);
const opts = {
  immortal: args.includes('--immortal'), policy: flag('--policy') as 'careful' | 'strong' | undefined,
  maxDepth: Number(flag('--depth') ?? 25), ascension: Number(flag('--ascension') ?? 0),
};
const play = (s: Strategy | undefined, at: number): EconomyRun => {
  const how = s ? { policy: STRATEGIES[s].policy, shopPlan: STRATEGIES[s].shopPlan } : {};
  return simulateEconomy(`${flag('--prefix') ?? 'ECO'}-${at}`, classes[at % classes.length], { ...opts, ...how });
};
// one job is one seed under one strategy; every job is its own seeded run, so how they are split changes nothing
const plans: (Strategy | undefined)[] = args.includes('--compare') ? (Object.keys(STRATEGIES) as Strategy[]) : [strategy];
const work = plans.flatMap((s) => Array.from({ length: runs }, (_, n) => ({ s, at: from + n })));
const jobs = Math.max(1, Math.min(work.length, Number(flag('--jobs') ?? 1)));
const slice = flag('--slice')?.split('/').map(Number);
if (slice) {
  const mine = work.flatMap((w, i) => (i % slice[1] === slice[0] ? [{ i, r: play(w.s, w.at) }] : []));
  writeFileSync(flag('--slice-out')!, JSON.stringify(mine));
  process.exit(0);
}
const t0 = Date.now();
let all: EconomyRun[];
if (jobs === 1) all = work.map((w) => play(w.s, w.at));
else {
  const dir = mkdtempSync(join(tmpdir(), 'torchworn-eco-'));
  await Promise.all(Array.from({ length: jobs }, (_, j) => new Promise<void>((resolve, reject) => {
    const child = spawn(process.execPath, [...process.execArgv, ...process.argv.slice(1), '--slice', `${j}/${jobs}`, '--slice-out', join(dir, `${j}.json`)], { stdio: ['ignore', 'ignore', 'inherit'] });
    child.on('error', reject);
    child.on('exit', (code) => (code ? reject(new Error(`slice ${j} exited ${code}`)) : resolve()));
  })));
  all = Array.from({ length: jobs }, (_, j) => JSON.parse(readFileSync(join(dir, `${j}.json`), 'utf8')) as { i: number; r: EconomyRun }[]).flat().sort((a, b) => a.i - b.i).map((x) => x.r);
  rmSync(dir, { recursive: true });
}
if (args.includes('--compare')) {
  const table = Object.fromEntries(plans.map((s, n) => {
    const { shortOf, ...row } = strategyRow(all.slice(n * runs, (n + 1) * runs));
    return [s, { ...row, shortOf: Object.entries(shortOf).map(([k, v]) => `${k} ${v}`).join(', ') }];
  }));
  console.table(table);
  if (flag('--json')) writeFileSync(flag('--json')!, JSON.stringify(table, null, 1));
  process.exit(0);
}
const r = economyReport(all);
const out = flag('--json');
if (out) writeFileSync(out, JSON.stringify({ opts, report: r, runs: all.map(({ run, ...x }) => ({ ...x, turns: run.turns, cause: run.cause })) }, null, 1));

const pct = (a: number, b: number) => `${b ? Math.round((100 * a) / b) : 0}%`;
console.log(`${r.runs} runs, ${r.wins} wins, average deepest ${r.avgDeepest}, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
console.log(`per run: earned ${r.earnedPerRun}g (resale+salvage ${Math.round(r.resaleShare * 100)}%), spent ${r.spentPerRun}g (${Math.round(r.spentShare * 100)}%), final purse mean ${r.endPurse.mean} median ${r.endPurse.median} max ${r.endPurse.max}`);
console.log(`merchants on visited floors ${r.merchantsPerRun}/run, visited ${r.visitsPerRun}/run`);
console.log('\nfloor runs  loot resale salvage spent stolen purse');
for (const f of r.perFloor) console.log(`${String(f.depth).padStart(5)} ${String(f.runs).padStart(4)} ${[f.loot, f.resale, f.salvage, f.spent, f.stolen, f.purse].map((x) => String(x).padStart(6)).join(' ')}`);
console.log('\nregion        runs earned  spent  purse  gear  junk  full unlit shaken  oil+ mind+');
for (const g of r.regions) console.log(`${g.region.padEnd(13)} ${String(g.runs).padStart(4)} ${[g.earned, g.spent, g.purse].map((x) => String(x).padStart(6)).join(' ')} ${String(g.gear).padStart(5)} ${[g.gearJunk, g.full, g.unlit, g.shaken].map((x) => `${Math.round(100 * x)}%`.padStart(5)).join(' ')} ${String(g.oilIn).padStart(6)} ${String(g.sanityIn).padStart(5)}`);
console.log(`gear picked up by tier: ${Object.entries(r.gearByTier).map(([k, v]) => `${k} ${(v / r.runs).toFixed(1)}`).join(', ')} per run`);
const packed = Object.values(r.packWhenFull).reduce((a, b) => a + b, 0) || 1;
const byKind: Record<string, number> = {};
for (const [k, v] of Object.entries(r.packWhenFull)) byKind[k.split(':')[0]] = (byKind[k.split(':')[0]] ?? 0) + v;
const top = (o: Record<string, number>, n: number) => Object.entries(o).sort((x, y) => y[1] - x[1]).slice(0, n).map(([k, v]) => `${k} ${((100 * v) / packed).toFixed(1)}%`).join(', ');
console.log(`a full pack holds: ${top(byKind, 12)}\n  most often: ${top(r.packWhenFull, 30)}`);
console.log(`used per run: ${r.usedPerRun.slice(0, 24).map(([k, v]) => `${k} ${v}`).join(', ')}`);
console.log(`short of, at death: ${Object.entries(r.shortOf).map(([k, v]) => `${k} ${v}`).join(', ') || 'nothing'} (${r.runs - r.wins} runs not won)`);
console.log('\nmerchant floor: purse on arrival → on leaving');
for (const v of r.avgPurseAtMerchant) console.log(`  ${String(v.depth).padStart(2)}: ${v.purse} → ${v.left}, wares on the tables worth ${v.tables} (${v.visits} visits)`);
console.log('\naffordable on arrival:');
for (const [c, a] of Object.entries(r.affordability).sort()) console.log(`  ${c.padEnd(18)} ${pct(a.affordable, a.offered).padStart(4)} of ${a.offered}`);
console.log('\nspent on:');
for (const [c, s] of Object.entries(r.spentBy).sort((a, b) => b[1].gold - a[1].gold)) console.log(`  ${c.padEnd(18)} ${String(s.gold).padStart(6)}g in ${s.count}`);
console.log('\nclass:');
for (const [c, p] of Object.entries(r.perClass)) console.log(`  ${c.padEnd(9)} ${p.runs} runs ${p.wins} wins  earned ${p.earned}  spent ${p.spent}  purse ${p.endPurse}  gear +${p.gearLevels}`);
