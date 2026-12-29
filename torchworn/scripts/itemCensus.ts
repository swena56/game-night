/**
 * What becomes of every item: npx tsx scripts/itemCensus.ts eco.json [more.json …]
 * Reads files written by `scripts/economy.ts … --json` and prints, by category, how often each item was found, sold,
 * used up or put on. Items no run turned up are listed at the end.
 */
import { readFileSync } from 'node:fs';
import { ITEM_TEMPLATES } from '../src/core/content';
import type { EconomyReport } from '../src/sim/economySim';

const reports = process.argv.slice(2).map((f) => (JSON.parse(readFileSync(f, 'utf8')) as { report: EconomyReport }).report);
const runs = reports.reduce((n, r) => n + r.runs, 0);
const all: EconomyReport['census'] = {};
const used: Record<string, number> = {};
for (const r of reports) {
  for (const [k, c] of Object.entries(r.census)) {
    const e = (all[k] ??= { found: 0, sold: 0, gone: 0, left: 0, worn: 0, runs: 0 });
    for (const f of Object.keys(e) as (keyof typeof e)[]) e[f] += c[f];
  }
  for (const [k, v] of r.usedPerRun) used[k] = (used[k] ?? 0) + v * r.runs;
}
const byKind = new Map<string, string[]>();
for (const t of Object.values(ITEM_TEMPLATES)) byKind.set(t.category, [...(byKind.get(t.category) ?? []), t.templateId]);
console.log(`${runs} runs`);
for (const [kind, ids] of byKind) {
  console.log(`\n${kind.padEnd(28)} runs found  sold  gone  left  worn  used`);
  for (const id of ids.sort((a, b) => (all[b]?.found ?? 0) - (all[a]?.found ?? 0))) {
    const c = all[id];
    if (c) console.log(`${id.padEnd(28)} ${[c.runs, c.found, c.sold, c.gone, c.left, c.worn, Math.round(used[id] ?? 0)].map((x) => String(x).padStart(5)).join(' ')}`);
  }
}
console.log(`\nnever seen: ${Object.keys(ITEM_TEMPLATES).filter((id) => !all[id]).join(', ') || 'none'}`);
