/**
 * Phase 7 deterministic QA sweep. `npx tsx scripts/qaSweep.ts solo 40` / `modes 6` / `determinism 10`.
 * Prints one line per run, then any invariant errors, and a summary with timing.
 */
import { ALL_CLASSES } from '../src/sim/balanceBot';
import { ALL_MODES, partyFor, runModeCheck, runSoloCheck } from '../src/sim/qaSweep';

const [what = 'solo', nArg = '10', depthArg] = process.argv.slice(2);
const n = Number(nArg);
let bad = 0;
const t0 = Date.now();
if (what === 'solo') {
  const stats: Record<string, { runs: number; won: number; deep: number; stuck: number }> = {};
  for (let i = 0; i < n; i++) {
    const cls = ALL_CLASSES[i % ALL_CLASSES.length];
    const r = runSoloCheck(`QA-${i}`, cls, { maxDepth: Number(depthArg ?? 25), every: 3 });
    const s = (stats[cls] ??= { runs: 0, won: 0, deep: 0, stuck: 0 });
    s.runs++;
    s.won += r.won ? 1 : 0;
    s.deep += r.deepest;
    s.stuck += r.stuck ? 1 : 0;
    if (r.errors.length) {
      bad++;
      console.log(`✗ ${r.seed} ${cls}: ${r.errors.slice(0, 5).join(' || ')}`);
    }
    if (r.stuck) console.log(`  stuck ${r.seed} ${cls} d${r.deepest} t${r.turns}`);
  }
  for (const [c, s] of Object.entries(stats)) console.log(`${c.padEnd(10)} runs ${s.runs} won ${s.won} avg depth ${(s.deep / s.runs).toFixed(1)} stuck ${s.stuck}`);
} else if (what === 'modes') {
  for (let i = 0; i < n; i++) {
    for (const mode of ALL_MODES) {
      const size = mode === 'coop' ? 1 + (i % 4) : 2 + (i % 3);
      const r = runModeCheck(`QAM-${i}`, mode, partyFor(i, size), { roundTripAt: 40 });
      console.log(
        `${r.errors.length ? '✗' : '✓'} ${r.seed} ${mode.padEnd(11)} p${r.party} ticks ${r.ticks} d${r.depth} ${r.status} win ${r.winner ?? '-'} stall ${r.stalls}/${r.longestStall} tick ${r.avgTickMs}/${r.maxTickMs}ms`
      );
      if (r.errors.length) {
        bad++;
        console.log('   ' + r.errors.slice(0, 4).join('\n   '));
      }
    }
  }
} else if (what === 'determinism') {
  for (let i = 0; i < n; i++) {
    const a = runSoloCheck(`QD-${i}`, ALL_CLASSES[i % ALL_CLASSES.length], { maxDepth: 4, maxTurns: 1200, every: 50 });
    const b = runSoloCheck(`QD-${i}`, ALL_CLASSES[i % ALL_CLASSES.length], { maxDepth: 4, maxTurns: 1200, every: 50 });
    if (a.hash !== b.hash) {
      bad++;
      console.log(`✗ solo ${a.seed} differs`);
    }
    const mode = ALL_MODES[i % ALL_MODES.length];
    const c = runModeCheck(`QD-${i}`, mode, partyFor(i, 3), { maxTicks: 400 });
    const d = runModeCheck(`QD-${i}`, mode, partyFor(i, 3), { maxTicks: 400 });
    if (c.hash !== d.hash) {
      bad++;
      console.log(`✗ ${mode} ${c.seed} differs`);
    }
  }
}
console.log(`${what}: ${bad} failing runs, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
process.exitCode = bad ? 1 : 0;
