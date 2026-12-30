/**
 * The win band: a careful bot should win 31-51% of full Normal runs: where the game stood on 2026-12-30 (docs/balance-report.md).
 *   npx tsx scripts/balanceBand.ts [runs per class=20] [--prefix BAND] [--jobs 3] [--json out.json]
 * Plays 6 classes x 20 seeds in parallel processes and exits 1 when the win rate is outside the band or a run never
 * ends. 120 runs is the point: at a true 41% they pass about 97 times in 100, where 16 runs would fail 3 times in 10.
 * A class under 10% is only reported, as 20 runs can't prove that: re-run it with more before changing it.
 */
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ALL_CLASSES } from '../src/sim/balanceBot';
import type { ReportFile } from '../src/sim/report';

const args = process.argv.slice(2);
const flag = (n: string) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const perClass = Number(args.find((a, i) => /^\d+$/.test(a) && !args[i - 1]?.startsWith('--')) ?? 20);
const prefix = flag('--prefix') ?? 'BAND';
const jobs = Number(flag('--jobs') ?? 3);
const [LOW, HIGH] = [0.31, 0.51];

const dir = mkdtempSync(join(tmpdir(), 'torchworn-band-'));
const queue = [...ALL_CLASSES];
const rows: { heroClass: string; won: number; runs: number; stuck: number; causes: Record<string, number>; diedOn: Record<number, number> }[] = [];

async function worker(): Promise<void> {
  for (let c = queue.shift(); c; c = queue.shift()) {
    const out = join(dir, `${c}.json`);
    await new Promise<void>((resolve, reject) => {
      const child = spawn(process.execPath, [...process.execArgv, 'scripts/simulate.ts', String(perClass), '--classes', c!, '--prefix', `${prefix}-${c}`, '--workers', '1', '--bundles', 'sim-failures', '--json', out], { stdio: ['ignore', 'ignore', 'inherit'] });
      child.on('error', reject);
      child.on('exit', () => resolve()); // exit 1 only means a run got stuck; that is counted below
    });
    const { report: r, rows: played } = JSON.parse(readFileSync(out, 'utf8')) as ReportFile;
    const s = { won: r.total.won, runs: r.total.runs, causes: r.causes };
    const stuck = r.total.capped + r.total.problems;
    const diedOn: Record<number, number> = {};
    for (const p of played) if (p.diedOn) diedOn[p.diedOn] = (diedOn[p.diedOn] ?? 0) + 1;
    rows.push({ heroClass: c, won: s.won, runs: s.runs, stuck, causes: s.causes, diedOn });
    console.log(`${c.padEnd(9)} ${s.won}/${s.runs}${stuck ? `  ${stuck} never ended` : ''}${s.won / s.runs < 0.1 ? '  under 10%: check on fresh seeds' : ''}`);
  }
}

await Promise.all(Array.from({ length: jobs }, worker));
rmSync(dir, { recursive: true });
const won = rows.reduce((a, r) => a + r.won, 0);
const runs = rows.reduce((a, r) => a + r.runs, 0);
const stuck = rows.reduce((a, r) => a + r.stuck, 0);
const rate = won / runs;
// a run whose process was killed leaves no row: that is a failed measurement, not a smaller one
const lost = perClass * ALL_CLASSES.length - runs;
const ok = rows.length === ALL_CLASSES.length && lost === 0 && rate >= LOW && rate <= HIGH && stuck === 0;
console.log(`total     ${won}/${runs} = ${Math.round(rate * 100)}% (band ${LOW * 100}-${HIGH * 100}%)${stuck ? `, ${stuck} never ended` : ''}${lost ? `, ${lost} lost (out of memory?): run it again` : ''}: ${ok ? 'OK' : 'FAILED'}`);
// where they died, each run in a dungeon of its own: a jump here is the floor's, not one unlucky dungeon's
const diedOn: Record<number, number> = {};
for (const r of rows) for (const [d, n] of Object.entries(r.diedOn)) diedOn[+d] = (diedOn[+d] ?? 0) + n;
console.log(`died on   ${Object.entries(diedOn).map(([d, n]) => `${d}:${n}`).join('  ') || 'nowhere'}`);
const json = flag('--json');
if (json) writeFileSync(json, JSON.stringify({ date: new Date().toISOString(), prefix, won, runs, rate: +rate.toFixed(3), stuck, diedOn, classes: rows }, null, 1));
process.exitCode = ok ? 0 : 1;
