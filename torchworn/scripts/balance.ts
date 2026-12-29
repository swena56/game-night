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
const policy = arg('policy', 'careful') as 'careful' | 'strong' | 'rogue';
if (!['careful', 'strong', 'rogue'].includes(policy)) throw new Error('--policy must be careful, strong, or rogue');
const ascension = Number(arg('ascension', '0'));
const difficulty = arg('difficulty', 'all');
const maxDepth = Number(arg('floors', '25'));
const unlocks = arg('unlocks', 'none') as 'none' | 'all';
if (!['none', 'all'].includes(unlocks)) throw new Error('--unlocks must be none or all');
if (!['all', 'normal', 'hard'].includes(difficulty)) throw new Error('--difficulty must be all, normal, or hard');
const difficulties: ('normal' | 'hard')[] = difficulty === 'all' ? ['normal', 'hard'] : [difficulty as 'normal' | 'hard'];
const { report } = runBalance(runs, undefined, difficulties, { policy, ascension, maxDepth, unlocks });
writeFileSync(out, JSON.stringify(report, null, 2));
const rows = Object.entries(report.perClass).map(([k, v]) => `${k.padEnd(16)} win ${(v.winRate * 100).toFixed(1)}%  floor ${v.avgFloor}  turns/floor ${v.turnsPerFloor ?? '?'}`);
console.log(rows.join('\n'));
const df = Object.entries(report.deathsByFloor).map(([f, n]) => `${f}:${n}`).join(' ');
const dot = Object.entries(report.deathsByCause)
  .filter(([c]) => /gas|bleeding|burning|ooze|starvation|poison/.test(c))
  .reduce((n, [, v]) => n + v, 0);
const deaths = Object.values(report.deathsByFloor).reduce((a, b) => a + b, 0);
console.log(`deaths by floor ${df}`);
// boss share per region (phase 6 band: under 40% each)
for (let g = 1; g <= 5; g++) {
  const all = [1, 2, 3, 4, 5].reduce((n, k) => n + (report.deathsByFloor[(g - 1) * 5 + k] ?? 0), 0);
  if (all) console.log(`region ${g}: boss ${report.deathsByFloor[g * 5] ?? 0}/${all} (${Math.round(((report.deathsByFloor[g * 5] ?? 0) / all) * 100)}%)`);
}
console.log(`damage-over-time deaths ${dot}/${deaths} (${deaths ? Math.round((dot / deaths) * 100) : 0}%)`);
console.log(`${report.seconds}s, ${runs * 6 * difficulties.length} runs (${policy}, ${difficulty}, unlocks ${unlocks}) -> ${out}`);
