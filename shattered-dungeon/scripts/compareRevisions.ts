/**
 * What changed between two versions of the game, played on the same seeds by the same agents.
 *   npx tsx scripts/compareRevisions.ts <before> [after=the files as they are] [--json out.json] [--floors 20] [simulate options]
 *   npx tsx scripts/compareRevisions.ts HEAD~5 --runs 120 --agent strategist,balanced
 *
 * Each revision is unpacked into a folder of its own and played with its own rules and its own simulator, at the same time
 * and with the same number of processes, so that the machine treats both alike. Nothing is checked out here. Revisions
 * from before 2026-12-23 have no simulator to run. Rules out: a win rate is never called changed on a handful of runs.
 */
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compareReports, compareRuns, type ReportFile, type Shift } from '../src/sim/report';

const root = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const take = (n: string) => { const i = args.indexOf(n); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
const out = take('--json');
const floors = Number(take('--floors') ?? 0);
const firstOption = args.findIndex((a) => a.startsWith('--'));
const refs = firstOption < 0 ? args : args.slice(0, firstOption);
const options = firstOption < 0 ? [] : args.slice(firstOption);
if (!refs[0] || refs.length > 2) { console.error('compareRevisions.ts <before> [after] [simulate options]'); process.exit(2); }
if (!options.includes('--runs')) options.push('--runs', '60');
if (!options.includes('--agent')) options.push('--agent', 'strategist,balanced');
if (!options.includes('--workers')) options.push('--workers', '1');

const scratch = mkdtempSync(join(tmpdir(), 'torchworn-compare-'));
process.on('exit', () => rmSync(scratch, { recursive: true, force: true }));

/** The game's folder at a revision; the working files when none is named. */
function unpack(ref: string | undefined, name: string): string {
  if (!ref) return root;
  const dir = join(scratch, name);
  execFileSync('mkdir', ['-p', dir]);
  const git = (a: string[], extra = {}) => execFileSync('git', a, { cwd: root, maxBuffer: 1 << 30, ...extra });
  const top = git(['rev-parse', '--show-toplevel']).toString().trim();
  const tar = git(['archive', '--format=tar', ref, 'shattered-dungeon/src', 'shattered-dungeon/scripts', 'shattered-dungeon/package.json', 'shattered-dungeon/tsconfig.json'], { cwd: top });
  execFileSync('tar', ['-x', '-C', dir], { input: tar });
  const at = join(dir, 'shattered-dungeon');
  symlinkSync(join(root, 'node_modules'), join(at, 'node_modules'));
  if (!existsSync(join(at, 'scripts/simWorker.ts'))) throw new Error(`${ref} has no simulator to play it with`);
  return at;
}
const run = (dir: string, script: string, a: string[]) => new Promise<string>((ok, fail) => {
  const p = spawn(process.execPath, ['--import', 'tsx', join(dir, 'scripts', script), ...a], { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'] });
  let text = '';
  p.stdout.on('data', (d) => { text += d; });
  p.stderr.on('data', (d) => { text += d; });
  p.on('exit', (code) => (code === 0 || code === 1 ? ok(text) : fail(new Error(`${script} in ${dir} ended with ${code}:\n${text.slice(-1500)}`)))); // 1 = it found broken rules, which is a result
});

const dirs = [unpack(refs[0], 'before'), unpack(refs[1], 'after')];
const names = [refs[0], refs[1] ?? 'the files as they are'];
const files = ['before', 'after'].map((n) => join(scratch, `${n}.json`));
await Promise.all(dirs.map((d, i) => run(d, 'simulate.ts', [...options, '--log', 'quiet', '--json', files[i], '--bundles', join(scratch, `bundles-${i}`)])));
const [a, b] = files.map((f) => JSON.parse(readFileSync(f, 'utf8')) as ReportFile);
const pairs = compareRuns(a.rows, b.rows);
const shifts = compareReports(a.rows, b.rows);

let floorRows: { floors: number; failing: number; fallbacks: number; seconds: number }[] = [];
if (floors) {
  const fs = ['fa', 'fb'].map((n) => join(scratch, `${n}.json`));
  await Promise.all(dirs.map((d, i) => run(d, 'validateFloors.ts', [String(floors), '--out', fs[i]])));
  floorRows = fs.map((f) => { const r = JSON.parse(readFileSync(f, 'utf8')); return { floors: r.floors, failing: r.failing.length, fallbacks: r.fallbacks, seconds: r.seconds }; });
}

console.log(`before: ${names[0]}   after: ${names[1]}\n${options.join(' ')}\n`);
console.log(`${pairs.pairs} runs share a seed, agent and hero${pairs.unpaired ? `; ${pairs.unpaired} have no partner` : ''}. ${a.rows.filter((r) => b.rows.some((x) => x.hash === r.hash)).length} ended in the very same state.`);
console.log(`wins ${pairs.wins.before} → ${pairs.wins.after} (lost ${pairs.wins.onlyBefore}, gained ${pairs.wins.onlyAfter}, p ${pairs.wins.p}): ${pairs.verdict}\n`);
const all = Object.entries(shifts) as [string, Shift[]][];
for (const [group, rows] of all) {
  const few = rows.filter((r) => r.verdict === 'too few').length;
  const keep = group === 'foes' || group === 'weapons' || group === 'guardians' ? rows.filter((r) => r.verdict === 'changed') : rows;
  console.log(`${group}${few ? `  (${few} with too few to compare)` : ''}`);
  if (!keep.length) console.log('  no difference shown');
  for (const r of keep) console.log(`  ${r.verdict === 'changed' ? '*' : ' '} ${r.what.padEnd(44)} ${String(r.before).padStart(8)} → ${String(r.after).padStart(8)}   n ${r.n.join(', ')}  ${r.verdict}`);
}
if (floorRows.length) console.log(`floors: broken ${floorRows[0].failing}/${floorRows[0].floors} → ${floorRows[1].failing}/${floorRows[1].floors}, plain layouts ${floorRows[0].fallbacks} → ${floorRows[1].fallbacks}, ${floorRows[0].seconds} s → ${floorRows[1].seconds} s`);
const looked = all.reduce((n, [, r]) => n + r.filter((x) => x.verdict !== 'too few').length, 0);
console.log(`\n* differs at 1 in 100. ${looked} measures were compared, so about ${Math.max(1, Math.round(looked / 100))} would be starred by chance alone. Nothing here changes the game.`);
if (out) { writeFileSync(out, JSON.stringify({ before: { ref: names[0], head: a.head }, after: { ref: names[1], head: b.head }, pairs, shifts, floors: floorRows }, null, 1)); console.log(`wrote ${out}`); }
