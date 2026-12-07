/**
 * Balance report (#2585 item 9): `npm run balance -- --runs 80` plays seeded bot runs for every class on normal and
 * hard and writes balance-report.json (deaths by floor and cause, win rate and average floor per class, item
 * pickup/use rates). 80 runs per class and difficulty take about 1.5 minutes on the single-core dev box; the
 * report's suggested 500 take about 9.
 */
import { writeFileSync } from 'node:fs';
import { runBalance } from '../src/sim/balanceBot';

const arg = (name: string, def: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : def;
};
const runs = Number(arg('runs', '80'));
const out = arg('out', 'balance-report.json');
const policy = arg('policy', 'careful') as 'careful' | 'strong';
const { report } = runBalance(runs, undefined, undefined, { policy });
writeFileSync(out, JSON.stringify(report, null, 2));
const rows = Object.entries(report.perClass).map(([k, v]) => `${k.padEnd(16)} win ${(v.winRate * 100).toFixed(1)}%  floor ${v.avgFloor}`);
console.log(rows.join('\n'));
const df = Object.entries(report.deathsByFloor).map(([f, n]) => `${f}:${n}`).join(' ');
const dot = Object.entries(report.deathsByCause)
  .filter(([c]) => /gas|bleeding|burning|ooze|starvation|poison/.test(c))
  .reduce((n, [, v]) => n + v, 0);
const deaths = Object.values(report.deathsByFloor).reduce((a, b) => a + b, 0);
console.log(`deaths by floor ${df}`);
console.log(`damage-over-time deaths ${dot}/${deaths} (${deaths ? Math.round((dot / deaths) * 100) : 0}%)`);
console.log(`${report.seconds}s, ${runs * 12} runs (${policy}) -> ${out}`);
