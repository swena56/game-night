/**
 * Does a long session keep more and more? (rules only; tests/shattered_render_soak.js asks it of the drawing)
 *   npm run memory [-- --rounds 8] [--json out.json]
 *
 * One process opens a run, walks it through floors of every region with a listener attached, saves and loads it, drops it, and
 * starts again. After each round the garbage is collected and what is left is measured. Growth is the slope over the
 * later rounds, so what the first rounds load once does not count. Also: how a single run's save grows floor by floor.
 */
import { writeFileSync } from 'node:fs';
import { GameEngine } from '../src/core/engine';
import { hashSeed, SeededRNG } from '../src/core/rng';
import { execute, plausibleCommands } from '../src/sim/commands';

const args = process.argv.slice(2);
const flag = (n: string) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const rounds = Number(flag('--rounds') ?? 8);
if (!global.gc) { console.error('run it with --expose-gc (npm run memory)'); process.exit(2); }
/** kB kept a round that is still called flat: V8's own bookkeeping moves by about this much. */
const FLAT_KB = 150;

const heap = () => { global.gc!(); global.gc!(); return process.memoryUsage().heapUsed / 1024; };
const DEPTHS = [1, 4, 7, 9, 12, 14, 17, 19, 22, 24];
let saves: number[] = [];
function round(k: number): void {
  let e = new GameEngine({ seed: `MEM-${k}`, heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
  e.confirmDangers = false;
  e.skipStartBoon();
  let seen = 0;
  const off = e.events.subscribe(() => { seen++; });
  const rng = new SeededRNG(hashSeed(`mem|${k}`));
  saves = [];
  for (const d of DEPTHS) {
    if (d > 1) e.debugJumpFloor(d);
    e.state.hero.maxHp = e.state.hero.hp = 5000;
    for (let i = 0; i < 60 && e.state.status === 'playing'; i++) execute(e, rng.pick(plausibleCommands(e).filter((c) => c.m !== 'useStairs')));
    const text = JSON.stringify(e.exportState());
    saves.push(Math.round(text.length / 1024));
    if (d === 12) e = GameEngine.fromState(JSON.parse(text)); // a page closed and opened again
    e.confirmDangers = false;
  }
  off();
}
round(-1); // the first fills caches and tables
const kept: number[] = [];
const t0 = performance.now();
for (let k = 0; k < rounds; k++) { round(k); kept.push(heap()); }
const late = kept.slice(Math.floor(kept.length / 3));
const mx = (late.length - 1) / 2, my = late.reduce((a, b) => a + b, 0) / late.length;
const slope = late.reduce((s, y, x) => s + (x - mx) * (y - my), 0) / Math.max(1, late.reduce((s, _y, x) => s + (x - mx) ** 2, 0));
const perFloor = saves.map((s, i) => (i ? s - saves[i - 1] : s));
console.log(`heap after each of ${rounds} runs of ${DEPTHS.length} floors, MB: ${kept.map((k) => (k / 1024).toFixed(1)).join(' ')}`);
console.log(`growth ${slope.toFixed(0)} kB a run (flat is under ${FLAT_KB}); ${((performance.now() - t0) / 1000).toFixed(0)} s`);
console.log(`one run's save, kB: ${DEPTHS.map((d, i) => `floor ${d} ${saves[i]}`).join(', ')} (about ${Math.round(perFloor.slice(1).reduce((a, b) => a + b, 0) / (perFloor.length - 1))} a floor)`);
const ok = slope < FLAT_KB;
if (flag('--json')) writeFileSync(flag('--json')!, JSON.stringify({ rounds, keptKb: kept.map(Math.round), slopeKb: +slope.toFixed(1), saves, ok }, null, 1));
console.log(ok ? 'flat' : 'it keeps growing: something outlives its run');
process.exitCode = ok ? 0 : 1;
