/**
 * May this version go out? Runs every gate that a machine can check, on the exact commit, and writes one record of it.
 *   npm run check:release                    everything (about 40 minutes on four cores)
 *   npm run check:release -- --quick         without the full unit suite, the big batches and the browser scripts
 *   npm run check:release -- --only floors,perf     some of them
 *   npm run check:release -- --out file.json        where the record goes (default release-gate.json)
 *
 * Exit 1 when a gate fails, a critical or high issue is open in docs/known-issues.json, or uncommitted game files make the
 * result about something nobody can check out. It can't see what only people can do: docs/RELEASE_CRITERIA.md lists that.
 * Heavy gates run one after another, light ones two at a time; perf always runs alone.
 */
import { execFileSync, spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (n: string) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const quick = args.includes('--quick');
const only = flag('--only')?.split(',');
const git = (...a: string[]) => execFileSync('git', a, { cwd: here }).toString().trim();

interface Gate { id: string; what: string; run: string; slow?: boolean; alone?: boolean }
const GATES: Gate[] = [
  { id: 'types', what: 'Types', run: 'npm run typecheck' },
  { id: 'content', what: 'Content', run: 'npx tsx scripts/validateContent.ts 2' },
  { id: 'old-faults', what: 'Runs that once broke a rule', run: 'npm run simulate:regression' },
  { id: 'floors', what: '1,080 floors', run: 'npx tsx scripts/validateFloors.ts 40 --workers 2' },
  { id: 'dependencies', what: 'Known holes in dependencies', run: 'npm run audit:deps' },
  { id: 'units-fast', what: 'Unit and integration tests, without the balance suites', run: 'npm run test:fast', alone: true },
  { id: 'perf', what: 'Speed of the rules', run: 'npm run perf', alone: true },
  { id: 'memory', what: 'Memory over a long session', run: 'npm run memory -- --rounds 24', alone: true },
  { id: 'units-slow', what: 'Balance and expedition suites', run: 'npx vitest run tests/balance_ tests/phase6_balance tests/expedition', slow: true, alone: true },
  { id: 'floors-many', what: '10,800 floors', run: 'npx tsx scripts/validateFloors.ts 400 --workers 3 --prefix RC', slow: true, alone: true },
  { id: 'agents', what: 'Every agent, full runs, saved and reopened', run: 'npx tsx scripts/simulate.ts --runs 60 --agent all --workers 3 --timeout 420 --prefix RC --verify 5 --resume 5 --bundles sim-failures --log quiet', slow: true, alone: true },
  { id: 'browser', what: 'Browser: main regression', run: 'node ../tests/torchworn_browser.js', slow: true, alone: true },
  { id: 'browser-match', what: 'Browser: match modes', run: 'node ../tests/torchworn_phase6_browser.js', slow: true, alone: true },
  { id: 'pictures', what: 'Fixed pictures', run: 'node ../tests/torchworn_visual.js', slow: true, alone: true },
];
const bad = only?.filter((x) => !GATES.some((g) => g.id === x));
if (bad?.length) { console.error(`no gate called ${bad.join(', ')}; there are: ${GATES.map((g) => g.id).join(' ')}`); process.exit(2); }

interface Outcome { id: string; what: string; run: string; result: 'pass' | 'fail' | 'not run'; seconds: number; tail?: string }
const outcomes: Outcome[] = [];
function run(g: Gate): Promise<void> {
  return new Promise((done) => {
    const t = Date.now();
    const p = spawn(g.run, { cwd: here, shell: true });
    let text = '';
    const keep = (b: Buffer) => { text = (text + b.toString()).slice(-4000); };
    p.stdout.on('data', keep);
    p.stderr.on('data', keep);
    p.on('close', (code) => {
      const seconds = Math.round((Date.now() - t) / 1000);
      outcomes.push({ id: g.id, what: g.what, run: g.run, result: code === 0 ? 'pass' : 'fail', seconds, ...(code === 0 ? {} : { tail: text.slice(-1500) }) });
      console.log(`${code === 0 ? 'pass' : 'FAIL'}  ${g.what} (${seconds} s)${code === 0 ? '' : `\n${text.slice(-1500)}`}`);
      done();
    });
  });
}

const commit = git('rev-parse', '--short', 'HEAD');
const dirty = git('status', '--porcelain', '--', '.', '../static/games/torchworn*') !== '';
const version = (JSON.parse(readFileSync(join(here, 'package.json'), 'utf8')) as { version: string }).version;
// the build id sits in the entry's own file since the bundle was split; torchworn.js names that file
const games = join(here, '../static/games');
const entry = /torchworn-chunk-gameNightEntry-[\w-]+\.js/.exec(readFileSync(join(games, 'torchworn.js'), 'utf8'))?.[0] ?? 'torchworn.js';
const stamp = /\d+\.\d+\.\d+\+[0-9a-f]{7,}(\.dirty)?/.exec(readFileSync(join(games, entry), 'utf8'))?.[0] ?? 'none';
console.log(`Torchworn ${version}, commit ${commit}${dirty ? ' with uncommitted changes' : ''}, bundle ${stamp}`);

const chosen = GATES.filter((g) => (only ? only.includes(g.id) : !(quick && g.slow)));
const light = chosen.filter((g) => !g.alone);
await Promise.all([0, 1].map(async () => { for (let g = light.shift(); g; g = light.shift()) await run(g); }));
for (const g of chosen.filter((x) => x.alone)) await run(g);
for (const g of GATES) if (!chosen.includes(g)) outcomes.push({ id: g.id, what: g.what, run: g.run, result: 'not run', seconds: 0 });

interface Issue { id: string; severity: 'critical' | 'high' | 'medium' | 'low'; what: string; state: 'open' | 'accepted' | 'fixed' }
const issues = JSON.parse(readFileSync(join(here, 'docs/known-issues.json'), 'utf8')) as Issue[];
const blockers = issues.filter((i) => i.state === 'open' && (i.severity === 'critical' || i.severity === 'high'));
const failed = outcomes.filter((o) => o.result === 'fail');
const stale = !stamp.endsWith(commit) && git('diff', '--name-only', stamp.split('+')[1]?.replace('.dirty', '') ?? commit, '--', 'src') !== '';
const why = [...failed.map((f) => `${f.what} failed`), ...blockers.map((b) => `${b.severity} issue open: ${b.id}, ${b.what}`), ...(dirty ? ['uncommitted changes'] : []), ...(stamp === 'none' ? ['the bundle has no build id'] : stale ? ['the bundle was built from other source'] : [])];
const missing = outcomes.filter((o) => o.result === 'not run');
const verdict = why.length ? 'no' : missing.length ? 'not decided: some gates were not run' : 'the machine gates are met; the ones for people remain';
const out = flag('--out') ?? 'release-gate.json';
writeFileSync(resolve(here, out), JSON.stringify({ made: new Date().toISOString(), version, commit, dirty, bundle: stamp, verdict, why, outcomes, issues: issues.filter((i) => i.state !== 'fixed') }, null, 1) + '\n');
console.log(`\nMay it go out? ${verdict}${why.map((w) => `\n  ✗ ${w}`).join('')}${missing.length ? `\n  not run: ${missing.map((m) => m.id).join(', ')}` : ''}\nwrote ${out}`);
process.exitCode = why.length ? 1 : 0;
