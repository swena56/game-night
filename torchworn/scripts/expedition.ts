/**
 * Expedition report (dungeon identity round, 2026-12-20): plays seeded careful-bot runs and rolls the per-floor rows
 * (balanceBot FloorStat) up by depth: how many runs reach each floor, how long it takes, what it costs (damage,
 * healing, oil) and what the hero has to show for it (pack size, gear score, level). Writes JSON and a markdown
 * table, so a balance change can be judged floor by floor instead of by one win rate.
 *
 *   npx tsx scripts/expedition.ts --runs 10 --out /tmp/exp.json --md docs/expedition-report.md
 *   npx tsx scripts/expedition.ts --runs 10 --compare /tmp/before.json      (prints deltas)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { runBalance, type RunResult } from '../src/sim/balanceBot';

const arg = (name: string, def: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : def;
};
const runs = Number(arg('runs', '10'));
const out = arg('out', 'expedition-report.json');
const md = arg('md', '');
const compare = arg('compare', '');
const maxDepth = Number(arg('floors', '25'));

export interface DepthRow {
  depth: number;
  reached: number;
  died: number;
  turns: number;
  damage: number;
  heals: number;
  oil: number;
  refills: number;
  inventory: number;
  gear: number;
  hpPct: number;
  level: number;
}

export function rollUp(all: RunResult[]): { rows: DepthRow[]; wins: number; runs: number } {
  const by = new Map<number, DepthRow & { n: number }>();
  for (const r of all) {
    for (const f of r.floors ?? []) {
      const row = by.get(f.depth) ?? { depth: f.depth, reached: 0, died: 0, turns: 0, damage: 0, heals: 0, oil: 0, refills: 0, inventory: 0, gear: 0, hpPct: 0, level: 0, n: 0 };
      row.n++;
      row.reached++;
      if (f.died) row.died++;
      row.turns += f.turns;
      row.damage += f.damageTaken;
      row.heals += f.heals;
      row.oil += f.oilBurned;
      row.refills += f.refills;
      row.inventory += f.inventory;
      row.gear += f.gear;
      row.hpPct += f.hpPct;
      row.level += f.level;
      by.set(f.depth, row);
    }
  }
  const r1 = (v: number) => +v.toFixed(1);
  const rows = [...by.values()]
    .sort((a, b) => a.depth - b.depth)
    .map(({ n, ...row }) => ({
      ...row,
      turns: Math.round(row.turns / n),
      damage: r1(row.damage / n),
      heals: r1(row.heals / n),
      oil: Math.round(row.oil / n),
      refills: r1(row.refills / n),
      inventory: r1(row.inventory / n),
      gear: r1(row.gear / n),
      hpPct: +(row.hpPct / n).toFixed(2),
      level: r1(row.level / n),
    }));
  return { rows, wins: all.filter((r) => r.won).length, runs: all.length };
}

function table(rows: DepthRow[], prev?: DepthRow[]): string {
  const head = '| Floor | Reached | Died | Turns | Damage taken | Heals | Oil burned | Refills | Pack | Gear | HP left | Level |\n|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|';
  const d = (v: number, p: number | undefined) => (p === undefined ? `${v}` : `${v} (${v - p >= 0 ? '+' : ''}${+(v - p).toFixed(1)})`);
  return [
    head,
    ...rows.map((r) => {
      const p = prev?.find((x) => x.depth === r.depth);
      return `| ${r.depth} | ${d(r.reached, p?.reached)} | ${d(r.died, p?.died)} | ${d(r.turns, p?.turns)} | ${d(r.damage, p?.damage)} | ${r.heals} | ${r.oil} | ${r.refills} | ${r.inventory} | ${r.gear} | ${Math.round(r.hpPct * 100)}% | ${r.level} |`;
    }),
  ].join('\n');
}

if (process.argv[1]?.endsWith('expedition.ts')) {
  const { runs: all, report } = runBalance(runs, undefined, ['normal'], { maxDepth });
  const sum = rollUp(all);
  writeFileSync(out, JSON.stringify({ generatedAt: new Date().toISOString(), runsPerClass: runs, ...sum, perClass: report.perClass }, null, 2));
  const prev = compare ? (JSON.parse(readFileSync(compare, 'utf8')) as { rows: DepthRow[]; wins: number; runs: number }) : undefined;
  const text = `Careful bot, normal, ${sum.runs} runs (seeds BAL-normal-<class>-0…${runs - 1}): **${sum.wins} wins**${prev ? ` (before: ${prev.wins}/${prev.runs})` : ''}.\n\n${table(sum.rows, prev?.rows)}\n`;
  console.log(text);
  if (md) writeFileSync(md, text);
  console.log(`${report.seconds}s -> ${out}`);
}
