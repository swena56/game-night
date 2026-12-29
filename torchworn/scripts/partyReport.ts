/**
 * What the party server wrote down (server/partyLog.ts): npx tsx scripts/partyReport.ts [folder=data/coop-saves] [--since 2027-01-01]
 * How long people waited in co-op runs and why (TW-405, TW-701), and how often each mode was started by month (TW-704).
 */
import * as fs from 'fs';
import { PartyLog, type PartyLine } from '../server/partyLog';
import { mainCause, WAIT_CAUSES, WAIT_LABEL, WAIT_LIMIT, type WaitCause } from '../src/core/waiting';

const args = process.argv.slice(2);
const at = args.indexOf('--since');
const since = at >= 0 ? args[at + 1] ?? '' : '';
const dir = args.find((a, i) => !a.startsWith('--') && (at < 0 || i !== at + 1)) ?? 'data/coop-saves';
const log = new PartyLog(dir);
const pct = (n: number) => `${Math.round(n * 100)}%`;

const lines = (fs.existsSync(log.waitingFile) ? fs.readFileSync(log.waitingFile, 'utf-8').split('\n') : [])
  .flatMap((l) => { try { return l ? [JSON.parse(l) as PartyLine] : []; } catch { return []; } })
  .filter((l) => l.day >= since);
if (!lines.length) console.log(`No party runs written down in ${dir}${since ? ` since ${since}` : ''}.`);
for (const l of lines) {
  const why = mainCause(l);
  console.log(`${l.day}  ${l.people} people, ${l.minutes} min, floor ${l.floor} of ${l.floors}, ${l.end}: waited ${pct(l.share)}${why ? `, mostly ${WAIT_LABEL[why]}` : ''}${l.longest ? `; longest ${l.longest.seconds} s (${l.longest.cause})` : ''}`);
}
if (lines.length) {
  // people play for about as long as one another, so a run weighs by its people and its minutes
  const seats = lines.reduce((n, l) => n + l.people * l.minutes, 0);
  const share = lines.reduce((n, l) => n + l.share * l.people * l.minutes, 0) / seats;
  const sum = Object.fromEntries(WAIT_CAUSES.map((c) => [c, lines.reduce((n, l) => n + (l.causes[c] ?? 0), 0)])) as Record<WaitCause, number>;
  const all = Object.values(sum).reduce((a, b) => a + b, 0) || 1;
  console.log(`\nAll ${lines.length} runs: ${pct(share)} of the time spent waiting (limit ${pct(WAIT_LIMIT)}${share > WAIT_LIMIT ? `: fix "${WAIT_LABEL[mainCause({ causes: sum })!]}" first` : ''})`);
  for (const c of [...WAIT_CAUSES].sort((a, b) => sum[b] - sum[a])) if (sum[c]) console.log(`  ${pct(sum[c] / all).padStart(4)}  ${WAIT_LABEL[c]}`);
}
const modes = log.modes();
for (const month of Object.keys(modes).sort()) {
  console.log(`\nStarted in ${month} (with two people or more)`);
  for (const [mode, c] of Object.entries(modes[month]).sort((a, b) => b[1].matches - a[1].matches)) console.log(`  ${mode.padEnd(14)} ${String(c.matches).padStart(4)}  (${c.together})`);
}
