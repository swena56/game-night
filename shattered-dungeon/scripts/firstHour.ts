/**
 * What a first run is taught, and when (roadmap TW-105): npx tsx scripts/firstHour.ts [runs=12] [--depth 4] [--from 0] [--agent beginner]
 * Plays seeded runs and shows each tip under the rules of the interface: one at a time, not in a fight unless it is about
 * the fight. Prints the floor and turn each comes at, how many come close together, and how many a floor asks to be read.
 */
import { simulate } from '../src/sim/simHarness';
import { ALL_CLASSES } from '../src/sim/balanceBot';
import { CONTEXT_TIPS, nextContextTip, paceAfter, tipMayInterrupt, type TipPace } from '../src/ui/contextTips';

const args = process.argv.slice(2);
const flag = (n: string) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const runs = Number(/^\d+$/.test(args[0] ?? '') ? args[0] : 12);
const maxDepth = Number(flag('--depth') ?? 4);
const from = Number(flag('--from') ?? 0);
const agent = flag('--agent') ?? 'beginner';

interface Shown { id: string; depth: number; turn: number; words: number }
const all: Shown[][] = [];
let died = 0;
for (let n = from; n < from + runs; n++) {
  const shown: Shown[] = [];
  let pace: TipPace | null = null;
  const r = simulate({ seed: `FIRST-${n}`, heroClass: ALL_CLASSES[n % ALL_CLASSES.length], agent, maxDepth, unlocks: 'none', maxTurns: 4000, checkEvery: 0 }, (eng) => {
    const tip = nextContextTip(eng.state, shown.map((s) => s.id), args.includes('--unpaced') ? undefined : pace);
    if (!tip || (!tipMayInterrupt(tip.id) && eng.getVisibleEnemies().some((e) => !e.isAlly && e.aiState !== 'sleeping'))) return;
    pace = paceAfter(tip.id, eng.state, pace);
    shown.push({ id: tip.id, depth: eng.state.currentDepth, turn: eng.state.turn, words: tip.body.split(/\s+/).length });
  });
  if (r.run?.diedOn) died++;
  all.push(shown);
}
const mid = (xs: number[]) => (xs.length ? [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] : NaN);
console.log(`${runs} runs, ${agent}, floors 1 to ${maxDepth}; ${died} died`);
console.log('tip                  seen  floor (middle)  turn (middle)');
for (const t of CONTEXT_TIPS) {
  const at = all.flatMap((s) => s.filter((x) => x.id === t.id));
  console.log(`${t.id.padEnd(20)} ${String(at.length).padStart(4)}  ${String(mid(at.map((x) => x.depth))).padStart(5)}  ${String(mid(at.map((x) => x.turn))).padStart(13)}`);
}
for (let d = 1; d <= maxDepth; d++) {
  const per = all.map((s) => s.filter((x) => x.depth === d));
  console.log(`floor ${d}: ${(per.flat().length / runs).toFixed(1)} tips a run, ${Math.round(per.flat().reduce((a, x) => a + x.words, 0) / runs)} words, most ${Math.max(...per.map((p) => p.length))}`);
}
const gaps = all.flatMap((s) => s.slice(1).map((x, i) => x.turn - s[i].turn));
console.log(`within 5 turns of the last one: ${Math.round((100 * gaps.filter((g) => g <= 5).length) / Math.max(1, gaps.length))}%, within 20: ${Math.round((100 * gaps.filter((g) => g <= 20).length) / Math.max(1, gaps.length))}%`);
