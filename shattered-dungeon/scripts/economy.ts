/**
 * Seeded economy sweep: npx tsx scripts/economy.ts [runs=12] [--immortal] [--policy careful|strong] [--depth 25]
 *   [--classes warrior,mage] [--ascension 0] [--prefix ECO] [--from 0] [--json out.json]
 * --immortal keeps the hero alive so the whole descent is measured; without it the numbers are a real run's.
 */
import { writeFileSync } from 'node:fs';
import type { HeroClass } from '../src/core/types';
import { ALL_CLASSES } from '../src/sim/balanceBot';
import { economyReport, simulateEconomy } from '../src/sim/economySim';

const args = process.argv.slice(2);
const flag = (n: string) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const runs = Number(/^\d+$/.test(args[0] ?? '') ? args[0] : 12);
const from = Number(flag('--from') ?? 0);
const classes = (flag('--classes')?.split(',') as HeroClass[] | undefined) ?? ALL_CLASSES;
const opts = {
  immortal: args.includes('--immortal'), policy: flag('--policy') as 'careful' | 'strong' | undefined,
  maxDepth: Number(flag('--depth') ?? 25), ascension: Number(flag('--ascension') ?? 0),
};
const t0 = Date.now();
const all = [];
for (let i = from; i < from + runs; i++) all.push(simulateEconomy(`${flag('--prefix') ?? 'ECO'}-${i}`, classes[i % classes.length], opts));
const r = economyReport(all);
const out = flag('--json');
if (out) writeFileSync(out, JSON.stringify({ opts, report: r, runs: all.map(({ run, ...x }) => ({ ...x, turns: run.turns, cause: run.cause })) }, null, 1));

const pct = (a: number, b: number) => `${b ? Math.round((100 * a) / b) : 0}%`;
console.log(`${r.runs} runs, ${r.wins} wins, average deepest ${r.avgDeepest}, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
console.log(`per run: earned ${r.earnedPerRun}g (resale+salvage ${Math.round(r.resaleShare * 100)}%), spent ${r.spentPerRun}g (${Math.round(r.spentShare * 100)}%), final purse mean ${r.endPurse.mean} median ${r.endPurse.median} max ${r.endPurse.max}`);
console.log(`merchants on visited floors ${r.merchantsPerRun}/run, visited ${r.visitsPerRun}/run`);
console.log('\nfloor runs  loot resale salvage spent stolen purse');
for (const f of r.perFloor) console.log(`${String(f.depth).padStart(5)} ${String(f.runs).padStart(4)} ${[f.loot, f.resale, f.salvage, f.spent, f.stolen, f.purse].map((x) => String(x).padStart(6)).join(' ')}`);
console.log('\nmerchant floor: purse on arrival → on leaving');
for (const v of r.avgPurseAtMerchant) console.log(`  ${String(v.depth).padStart(2)}: ${v.purse} → ${v.left}, wares on the tables worth ${v.tables} (${v.visits} visits)`);
console.log('\naffordable on arrival:');
for (const [c, a] of Object.entries(r.affordability).sort()) console.log(`  ${c.padEnd(18)} ${pct(a.affordable, a.offered).padStart(4)} of ${a.offered}`);
console.log('\nspent on:');
for (const [c, s] of Object.entries(r.spentBy).sort((a, b) => b[1].gold - a[1].gold)) console.log(`  ${c.padEnd(18)} ${String(s.gold).padStart(6)}g in ${s.count}`);
console.log('\nclass:');
for (const [c, p] of Object.entries(r.perClass)) console.log(`  ${c.padEnd(9)} ${p.runs} runs ${p.wins} wins  earned ${p.earned}  spent ${p.spent}  purse ${p.endPurse}  gear +${p.gearLevels}`);
