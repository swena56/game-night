/**
 * Headless gameplay simulation: batches, single runs, replays and comparisons, on the real engine.
 *
 *   npm run simulate -- --runs 1000 --agent balanced            a batch
 *   npm run simulate -- --runs 200 --agent all --workers 3      every agent, 200 runs in all
 *   npm run simulate -- --runs 168 --agent all --share 3        a new dungeon for every three agents, not one for all of them
 *   npm run simulate -- --seed 827194 --agent explorer --trace  one run, turn by turn
 *   npm run simulate -- --replay data/sim-failures/x.json       reproduce a failure [--trace] [--until step]
 *   npm run simulate -- --minimize sim-failures/x.json          cut a failure down to the commands that cause it [--out file]
 *   npm run simulate -- --config sim-configs/omens.json         a batch whose options are kept in the repository; more options win over it
 *   npm run simulate -- --compare before.json after.json        the same seeds under two versions
 *   npm run simulate:balance | simulate:regression                every agent for the dashboard | runs that once broke a rule
 *
 * What to play: --suite file.json (a list of runs), or --runs N, --seed S (one run), --prefix P, --agent a,b|all|personalities, --classes a,b, --difficulty normal|hard,
 *   --ascension N, --challenges a,b|each, --unlocks none|all, --depth N (floors in the run), --turns N (limit)
 * Starting kit: --weapon T --armor T --ring T --level N --items T,T --start-depth N --gold N --sanity N --torch N
 * Experiments: --tune foeDamage=1.1,torchBurn=0.9 (core/tuning.ts; --knobs lists them)
 * How: --workers N, --timeout seconds a run, --verify N (replay every Nth run and compare; 0 = failures only),
 *   --resume N (save, close and reopen every Nth run at about 40 moments; it must play on the same)
 * Output: --json file, --csv file, --dashboard (keep the report and its bundles for dev/sim-dashboard.html), --bundles dir, --max-bundles N, --log quiet|normal|verbose
 *
 * Exits 1 when a run broke a rule, hung or would not replay. Win rates never fail a batch: see balanceBand.ts.
 * The older form still works: simulate.ts [runs] --policy careful|strong|rogue.
 */
import { fork, execFileSync, type ChildProcess } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { cpus, freemem, tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSync } from 'esbuild';
import { CHALLENGE_DEFS } from '../src/core/content';
import { KNOBS, TUNING_VERSION, tuningErrors, type Tuning } from '../src/core/tuning';
import type { GameConfig, HeroClass } from '../src/core/types';
import { AGENTS, PERSONALITIES } from '../src/sim/agents';
import { ALL_CLASSES } from '../src/sim/balanceBot';
import { buildReport, compareRuns, runsCsv, type ReportFile, type RunRow } from '../src/sim/report';
import { minimize } from '../src/sim/minimize';
import { configError, replayBundle, SEVERITY, SIM_HARNESS_VERSION, simulate, type SimBundle, type SimConfig, type SimSetup } from '../src/sim/simHarness';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
/** Options kept in a file come first, so that the ones typed win (`flag` reads the last). */
const configAt = args.indexOf('--config');
if (configAt >= 0) {
  const { options } = JSON.parse(readFileSync(args[configAt + 1] ?? '', 'utf8')) as { options: Record<string, string | number | boolean> };
  args.splice(configAt, 2);
  args.unshift(...Object.entries(options).flatMap(([k, v]) => (v === true ? [`--${k}`] : v === false ? [] : [`--${k}`, String(v)])));
}
const has = (n: string) => args.includes(n);
const flag = (n: string) => { const i = args.lastIndexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const list = (n: string) => flag(n)?.split(',').map((x) => x.trim()).filter(Boolean);
const die = (msg: string): never => { console.error(msg); process.exit(2); };
const num = (n: string, d: number, min = 0) => {
  const v = flag(n);
  if (v === undefined) return d;
  const x = Number(v);
  return Number.isFinite(x) && x >= min ? x : die(`${n} ${v}: expected a number from ${min}`);
};
const KNOWN = new Set(['--runs', '--seed', '--prefix', '--agent', '--classes', '--policy', '--difficulty', '--ascension', '--challenges', '--unlocks', '--depth', '--turns', '--weapon', '--armor', '--ring', '--level',
  '--items', '--start-depth', '--gold', '--sanity', '--torch', '--tune', '--knobs', '--workers', '--timeout', '--verify', '--json', '--csv', '--bundles', '--max-bundles', '--log', '--trace', '--replay', '--until', '--compare', '--dashboard', '--suite', '--minimize', '--out', '--resume', '--config', '--share', '--help']);
for (const a of args) if (a.startsWith('--') && !KNOWN.has(a)) die(`Unknown option ${a}. Known: ${[...KNOWN].join(' ')}`);

if (has('--help')) {
  console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('*/')[0].replace(/^\/\*\*|^ \* ?/gm, ''));
  console.log(`Agents:\n${Object.values(AGENTS).map((a) => `  ${a.id.padEnd(12)} ${a.what} (${a.sight})`).join('\n')}`);
  process.exit(0);
}
if (has('--knobs')) {
  for (const [k, d] of Object.entries(KNOBS)) console.log(`${k.padEnd(12)} ${d.min}-${d.max}  ${d.what}  (${d.source})`);
  process.exit(0);
}

const game = (() => {
  const v = JSON.parse(readFileSync(join(here, '../package.json'), 'utf8')).version as string;
  try {
    const git = (...a: string[]) => execFileSync('git', a, { cwd: here, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    return `${v}+${git('rev-parse', '--short', 'HEAD')}${git('status', '--porcelain', '--', '../src') ? '.dirty' : ''}`;
  } catch { return v; }
})();

const pct = (x: number) => `${Math.round(x * 100)}%`;
const traceLine = (eng: Parameters<NonNullable<Parameters<typeof replayBundle>[2]>>[0], what: string) => {
  const { hero: h, turn, currentDepth } = eng.state;
  const foes = eng.getVisibleEnemies().filter((e) => !e.isAlly && e.hp > 0).map((e) => `${e.kind} ${e.hp}/${e.maxHp} ${e.aiState}`).join(', ');
  return `t${String(turn).padStart(5)} d${currentDepth} ${`${h.x},${h.y}`.padEnd(6)} hp ${`${h.hp}/${h.maxHp}`.padEnd(8)} oil ${String(Math.round(h.torchFuel ?? 0)).padStart(3)} mind ${String(Math.round(h.sanity ?? 100)).padStart(3)} gold ${String(h.gold).padStart(5)}  ${what}${foes ? `   [${foes}]` : ''}`;
};
/** Walk a tape again and print every command that did something, with what the log said. */
function trace(tape: Parameters<typeof replayBundle>[0], until?: number) {
  let logged = 0;
  return replayBundle(tape, until, (eng, a, r) => {
    console.log(traceLine(eng, `${a.m}(${a.a.map((x) => JSON.stringify(x)).join(', ')})${r === false ? ' refused' : r instanceof Error ? ` THREW ${r.message}` : ''}`));
    const log = eng.state.log;
    const fresh = log.length > logged ? log.slice(logged) : log.slice(-1);
    for (const l of fresh.slice(-4)) console.log(`          ${l.text}`);
    logged = log.length;
  });
}

const replayPath = flag('--replay');
if (replayPath) {
  const b = JSON.parse(readFileSync(replayPath, 'utf8')) as SimBundle;
  const until = flag('--until') ? num('--until', 0) : undefined;
  const r = has('--trace') ? trace(b, until) : replayBundle(b, until);
  console.log(`${b.reason.kind} at step ${b.reason.step} (turn ${b.reason.turn}, floor ${b.reason.depth}): ${b.reason.detail}`);
  if (b.game && b.game !== game) console.log(`recorded on ${b.game}, replayed on ${game}`);
  console.log(`replayed ${r.applied} commands → ${until !== undefined ? 'stopped where asked' : r.ok ? 'identical state ✓' : `DIFFERENT state (${r.hash} vs ${b.hash})${r.strayed ? `, first apart by step ${r.strayed.step}, turn ${r.strayed.turn}` : ''}`}`);
  if (!has('--trace')) console.log(r.engine.state.log.slice(-12).map((l) => '  ' + l.text).join('\n'));
  process.exit(r.ok || until !== undefined ? 0 : 1);
}

const big = flag('--minimize');
if (big) {
  const b = JSON.parse(readFileSync(big, 'utf8')) as SimBundle;
  const m = minimize(b, num('--timeout', 60, 1) * 1000);
  if (typeof m === 'string') die(`Not cut down: ${m}`);
  else {
    const file = flag('--out') ?? big.replace(/\.json$/, '.min.json');
    writeFileSync(file, JSON.stringify({ ...m.bundle, game }));
    console.log(`${m.from} commands → ${m.to} in ${m.tries} tries${m.note ? ` (${m.note})` : ''}\n${m.bundle.reason.detail}`);
    for (const a of m.bundle.actions.slice(0, 30)) console.log(`  ${a.m}(${a.a.map((x) => JSON.stringify(x)).join(', ')})`);
    console.log(`wrote ${file}: npm run simulate -- --replay ${file} --trace`);
  }
  process.exit(0);
}

if (has('--compare')) {
  const i = args.indexOf('--compare');
  const [a, b] = [args[i + 1], args[i + 2]].map((f) => JSON.parse(readFileSync(f ?? die('--compare needs two report files'), 'utf8')) as ReportFile);
  const c = compareRuns(a.rows, b.rows);
  console.log(`${a.head.game} (${a.head.command})\n${b.head.game} (${b.head.command})\n${c.pairs} pairs, ${c.unpaired} runs without a partner\n${c.verdict}`);
  console.log(`wins ${c.wins.before} → ${c.wins.after} (lost ${c.wins.onlyBefore}, gained ${c.wins.onlyAfter}, p ${c.wins.p})`);
  for (const [k, m] of Object.entries(c.means)) console.log(`${k.padEnd(16)} ${String(m.before).padStart(8)} → ${String(m.after).padStart(8)}   ${m.change > 0 ? '+' : ''}${m.change} ± ${m.plusMinus}${Math.abs(m.change) > m.plusMinus && m.plusMinus ? ' *' : ''}`);
  process.exit(0);
}

// ---------------------------------------------------------------- what to play

const one = flag('--seed');
const positional = args.find((a, i) => /^\d+$/.test(a) && !args[i - 1]?.startsWith('--'));
const suite = flag('--suite') ? (JSON.parse(readFileSync(flag('--suite')!, 'utf8')) as { runs: (SimConfig & { why: string })[] }).runs : undefined;
const runs = suite ? suite.length : one !== undefined ? 1 : num('--runs', Number(positional ?? 12), 1);
const classes = (list('--classes') as HeroClass[] | undefined) ?? ALL_CLASSES;
for (const c of classes) if (!ALL_CLASSES.includes(c)) die(`No class "${c}" (known: ${ALL_CLASSES.join(', ')})`);
const asked = list('--agent');
const agents = !asked ? [{ careful: 'balanced', strong: 'practised', rogue: 'nightblade' }[flag('--policy') ?? 'careful'] ?? die(`No policy "${flag('--policy')}"`)]
  : asked.flatMap((a) => (a === 'all' ? Object.keys(AGENTS) : a === 'personalities' ? PERSONALITIES : [a]));
const tuning = Object.fromEntries((list('--tune') ?? []).map((kv) => { const [k, v] = kv.split('='); return [k, Number(v)]; })) as Partial<Tuning>;
const bad = tuningErrors(tuning);
if (bad.length) die(bad.join('\n'));
const setup: SimSetup = {
  ...(flag('--weapon') ? { weapon: flag('--weapon') } : {}), ...(flag('--armor') ? { armor: flag('--armor') } : {}), ...(flag('--ring') ? { ring: flag('--ring') } : {}),
  ...(has('--level') ? { level: num('--level', 0) } : {}), ...(list('--items') ? { items: list('--items') } : {}), ...(has('--start-depth') ? { depth: num('--start-depth', 1, 1) } : {}),
  ...(has('--gold') ? { gold: num('--gold', 0) } : {}), ...(has('--sanity') ? { sanity: num('--sanity', 100) } : {}), ...(has('--torch') ? { torch: num('--torch', 0) } : {}),
};
const timeout = num('--timeout', 180, 1);
const prefix = flag('--prefix') ?? 'SIM';
// How many agents meet the same dungeon and hero, so that they can be compared: all of them, unless --share says fewer.
// Fewer is wider: 168 runs of 17 agents are ten dungeons, and one hard dungeon then colours every figure.
const share = Math.min(agents.length, num('--share', agents.length, 1));
const configs: SimConfig[] = suite ? suite.map(({ why: _why, ...c }) => ({ ...c, maxMs: timeout * 1000 })) : Array.from({ length: runs }, (_, i) => ({
  seed: one ?? `${prefix}-${Math.floor(i / share)}`,
  heroClass: classes[Math.floor(i / share) % classes.length], agent: agents[i % agents.length],
  difficulty: (flag('--difficulty') as 'normal' | 'hard' | undefined) ?? 'normal', maxDepth: num('--depth', 25, 1), maxTurns: num('--turns', 20000, 1), ascension: num('--ascension', 0),
  unlocks: flag('--unlocks') as 'none' | 'all' | undefined, maxMs: timeout * 1000,
  // `each`: one omen a run, in turn, the same for every agent on that seed
  ...(flag('--challenges') === 'each' ? { challenges: [CHALLENGE_DEFS[Math.floor(i / share) % CHALLENGE_DEFS.length].id] } : list('--challenges') ? { challenges: list('--challenges') as GameConfig['challenges'] } : {}),
  ...(Object.keys(tuning).length ? { tuning } : {}), ...(Object.keys(setup).length ? { setup } : {}),
}));
for (const c of suite ? configs : configs.slice(0, agents.length)) { const e = configError(c); if (e) die(e); }

const boardDir = join(here, '../dev/reports');
const bundleDir = flag('--bundles') ?? (has('--dashboard') ? join(boardDir, 'bundles') : 'data/sim-failures');
const maxBundles = num('--max-bundles', 40);
const verify = num('--verify', 25);
const resume = num('--resume', 0);
const log = flag('--log') ?? (runs > 60 ? 'quiet' : 'normal');
let bundles = 0;
function keep(bundle: SimBundle, name: string): string | undefined {
  if (bundles >= maxBundles) return undefined;
  bundles++;
  mkdirSync(bundleDir, { recursive: true });
  const file = join(bundleDir, `${name.replace(/[^\w.-]/g, '_')}.json`);
  writeFileSync(file, JSON.stringify({ ...bundle, game }));
  return file;
}

if (has('--trace')) {
  const r = simulate({ ...configs[0], keepHistory: true });
  const rp = trace(r.history!);
  if (r.problem) console.log(`${r.problem.reason.kind}: ${r.problem.reason.detail}\nbundle ${keep(r.problem, `${r.config.seed}-${r.config.agent}-${r.problem.reason.kind}`)}`);
  console.log(r.run?.won ? 'won' : r.run?.diedOn ? `died: ${r.run.cause}` : 'stopped', `after ${r.turnMs.turns} turns; replay ${rp.ok ? 'identical ✓' : 'DIFFERS ✗'}`);
  process.exit(rp.ok && !r.problem ? 0 : 1);
}

// ---------------------------------------------------------------- the pool

// a worker grows to about 600 MB over long runs: never start more than the machine can hold
const room = Math.max(1, Math.min(cpus().length - 1, Math.floor(freemem() / 700e6)));
// one plain bundle for every worker: a batch plays the code as it was at the start, whatever is edited meanwhile, and runs
// without the loader's per-call cost
const workDir = mkdtempSync(join(tmpdir(), 'torchworn-sim-'));
const workerFile = join(workDir, 'worker.mjs');
buildSync({ entryPoints: [join(here, 'simWorker.ts')], bundle: true, platform: 'node', format: 'esm', target: 'node22', outfile: workerFile, logLevel: 'error' });
process.on('exit', () => rmSync(workDir, { recursive: true, force: true }));
const workers = Math.min(runs, has('--workers') ? Math.max(1, num('--workers', 1)) : room);
const t0 = Date.now();
const rows: (RunRow | undefined)[] = new Array(configs.length);
const broken: string[] = [];
let next = 0;
let finished = 0;
let stopping = false;

function show(row: RunRow, reproduces: boolean | undefined) {
  if (log === 'quiet' && !row.problem) {
    if (finished % Math.max(1, Math.round(runs / 20)) === 0) console.log(`${finished}/${runs}  ${Math.round((Date.now() - t0) / 1000)} s`);
    return;
  }
  const tag = row.problem ? `✗ ${row.problem.kind}` : row.won ? '★ won' : row.diedOn ? `† floor ${row.diedOn}` : '· turn cap';
  console.log(`${tag.padEnd(17)} ${row.seed.padEnd(12)} ${row.agent.padEnd(11)} ${row.heroClass.padEnd(9)} deepest ${String(row.deepest).padStart(2)}  turns ${String(row.turns).padStart(5)}  ${(row.ms / 1000).toFixed(1)} s${row.cause ? `  (${row.cause})` : ''}`);
  if (row.problem) console.log(`   ${SEVERITY[row.problem.kind]}: ${row.problem.detail.slice(0, 300)}${row.problem.bundle ? `\n   ${join(bundleDir, row.problem.bundle)}` : ''}${reproduces === undefined ? '' : reproduces ? ' — reproduces ✓' : ' — replay DIFFERS ✗'}`);
  if (log === 'verbose') console.log(`   fights ${row.metrics.combat.fights}, gold ${row.metrics.economy.found} found ${row.metrics.economy.spent} spent, lowest sanity ${row.metrics.dark.lowest}, ${row.turnMs.p99} ms p99 turn`);
}

function lane(): Promise<void> {
  return new Promise((resolve) => {
    let child: ChildProcess;
    let job = -1;
    let played = 0;
    let timer: NodeJS.Timeout | undefined;
    const give = () => {
      clearTimeout(timer);
      job = -1;
      if (stopping || next >= configs.length) { child.removeAllListeners('exit'); child.disconnect(); resolve(); return; }
      if (played >= 40) { // a fresh process now and then keeps memory flat over long batches
        child.removeAllListeners('exit');
        child.disconnect();
        start();
        return;
      }
      played++;
      job = next++;
      child.send({ id: job, config: configs[job], verify: verify > 0 && job % verify === 0, resume: resume > 0 && job % resume === 0 });
      // the run watches its own clock between decisions; this is for one that never comes back
      timer = setTimeout(() => child.kill('SIGKILL'), (timeout * (resume ? 5 : 1) + 30) * 1000);
    };
    const start = () => {
      played = 0;
      child = fork(workerFile, [], { execArgv: ['--max-old-space-size=1400'], serialization: 'advanced' });
      child.on('message', (m: { ready?: boolean; id: number; row?: RunRow; bundle?: SimBundle | null; reproduces?: boolean; strayed?: { step: number }; error?: string }) => {
        if (m.ready) { give(); return; }
        finished++;
        const c = configs[m.id];
        if (m.row) {
          const row: RunRow = { ...m.row, game };
          if (m.bundle && row.problem) {
            const kept = keep(m.bundle, `${c.seed}-${c.agent}-${c.heroClass}-${row.problem.kind}`);
            row.problem.bundle = kept && basename(kept);
            row.problem.reproduces = m.reproduces;
          }
          if (m.reproduces === false) broken.push(`${c.seed} ${c.agent} ${c.heroClass}: the replay ended in a different state${m.strayed ? ` (apart by step ${m.strayed.step})` : ''}`);
          rows[m.id] = row;
          show(row, row.problem ? m.reproduces : undefined);
        } else broken.push(`${c.seed} ${c.agent} ${c.heroClass}: ${m.error}`);
        give();
      });
      child.on('exit', (code, sig) => {
        clearTimeout(timer);
        if (job >= 0) {
          finished++;
          broken.push(`${configs[job].seed} ${configs[job].agent} ${configs[job].heroClass}: the process ended (${sig ?? code}) — hung, or out of memory. Run it alone with --seed ${configs[job].seed}`);
        }
        if (stopping || next >= configs.length) resolve(); else start();
      });
    };
    start();
  });
}
process.on('SIGINT', () => { console.log('stopping after the runs in hand…'); stopping = true; });
await Promise.all(Array.from({ length: workers }, lane));

const got = rows.filter((r): r is RunRow => Boolean(r));
const report = buildReport(got);
const seconds = Math.round((Date.now() - t0) / 1000);
const head = { made: new Date().toISOString(), game, tuningVersion: TUNING_VERSION, harness: SIM_HARNESS_VERSION, command: args.map((a) => (a.includes('/') ? basename(a) : a)).join(' '), seconds, workers, complete: got.length === configs.length, planned: configs.length };
const save = (file: string | undefined, text: () => string) => { if (!file) return; mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, text()); console.log(`wrote ${file}`); };
save(flag('--json'), () => JSON.stringify({ head, report, rows: got } satisfies ReportFile));
save(flag('--csv'), () => runsCsv(got));
if (has('--dashboard')) {
  save(join(boardDir, `${head.made.slice(0, 16).replace(/[:T]/g, '-')}-${prefix}.json`), () => JSON.stringify({ head, report, rows: got } satisfies ReportFile));
  // bounded: the newest reports and bundles only
  for (const [dir, most] of [[boardDir, 20], [join(boardDir, 'bundles'), 60]] as const) {
    try {
      const old = readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => join(dir, f)).sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs).slice(most);
      for (const f of old) rmSync(f);
    } catch { /* no bundles kept yet */ }
  }
}

const t = report.total;
console.log(`\n${game}: ${t.runs} runs in ${seconds} s on ${workers} worker${workers === 1 ? '' : 's'} (${report.speed.turnsPerSecond} turns/s each)`);
console.log(`won ${t.won} (${pct(t.winRate)}, 95% ${pct(t.ci[0])}-${pct(t.ci[1])}), median floor ${t.medianDeepest}, ${t.capped} at the turn limit`);
for (const [k, g] of Object.entries(Object.keys(report.byAgent).length > 1 ? report.byAgent : report.byClass)) console.log(`  ${k.padEnd(12)} ${String(g.won).padStart(4)}/${String(g.runs).padEnd(4)} ${pct(g.winRate).padStart(4)} (${pct(g.ci[0])}-${pct(g.ci[1])})  median floor ${g.medianDeepest}`);
for (const [k, l] of Object.entries(report.leanings)) console.log(`  ${k.padEnd(12)} finished ${String(l.wins).padStart(3)}: flame ${l.flame}, dark ${l.dark}, rest ${l.rest}  →  ${Object.entries(l.to).map(([a, n]) => `${a} ${n}`).join(', ')}`);
console.log('deaths:', Object.entries(report.causes).slice(0, 8).map(([k, v]) => `${k} ${v}`).join(', ') || 'none');
console.log(`turn ${report.speed.turnP50} ms median, ${report.speed.turnP95} p95, ${report.speed.turnP99} p99, ${report.speed.worstTurn} worst`);
if (Object.keys(report.problems).length) console.log('problems:', JSON.stringify(report.problems));
for (const b of broken.slice(0, 20)) console.log(`✗ ${b}`);
if (!Object.keys(report.problems).length && !broken.length) console.log('no broken rules, hangs or replays that differ');
process.exitCode = broken.length || Object.keys(report.problems).length ? 1 : 0;
