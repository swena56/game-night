/**
 * Whole five-floor runs for the access checks (roadmap TW-304): npx tsx scripts/accessRuns.ts out.json [seeds=12] [--from 1] [--class warrior] [--agent strategist]
 * Plays seeds until an automated player wins, and keeps the winning run that needs the fewest actions as a list of what was
 * done. tests/torchworn_keyboard_run.js plays that list again in the real page, with key presses only.
 */
import * as fs from 'fs';
import { replayBundle, simulate, type SimResult } from '../src/sim/simHarness';
import { setupOf, writeRunCode } from '../src/core/runCode';
import type { HeroClass } from '../src/core/types';

const args = process.argv.slice(2);
const flag = (n: string, d: string) => (args.includes(n) ? args[args.indexOf(n) + 1] : d);
const out = args[0], seeds = Number(/^\d+$/.test(args[1] ?? '') ? args[1] : 12);
const heroClass = flag('--class', 'warrior') as HeroClass, agent = flag('--agent', 'strategist');

const from = Number(flag('--from', '1'));

let best: SimResult | null = null;
for (let i = from; i < from + seeds; i++) {
  const r = simulate({ seed: `ACCESS-${i}`, heroClass, agent, maxDepth: 5, keepHistory: true, checkEvery: 0, loreKnown: [] }); // a run code plays with no pages known
  const n = r.history?.actions.length ?? 0;
  console.log(`ACCESS-${i} ${heroClass} ${agent}: ${r.run?.won ? 'won' : `fell on floor ${r.run?.diedOn}`}, ${r.run?.turns} turns, ${n} actions`);
  if (r.run?.won && r.history && (!best || n < best.history!.actions.length)) best = r;
}
if (!best?.history) { console.log('no win'); process.exit(1); }
const kinds: Record<string, number> = {};
for (const a of best.history.actions) kinds[a.m] = (kinds[a.m] ?? 0) + 1;
console.log(`kept ${best.history.engineConfig.seed}: ${best.history.actions.length} actions\n${Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', ')}`);
// where the hero stands after each action, so that a replay through the page can say where it first went another way
const after: [turn: number, depth: number, x: number, y: number, hp: number][] = [];
// a player says what a scroll is read over, where a bot leaves it to the rules
const readOver = new Map<number, string>();
let bag = new Map<string, string>(), unknown = new Set<string>(), levels = new Map<string, number>();
// a bot may ask for what the rules refuse (a full pouch); the page greys that button out
const refused = new Set<number>();
const again = replayBundle(best.history, undefined, (eng, a, result) => {
  const s = eng.state;
  if (a.m === 'buyShopItem' && result === false) refused.add(after.length);
  const mine = [...s.hero.inventory, ...Object.values(s.hero.equipment).filter((i) => !!i)];
  const read = a.m === 'useItem' && a.a.length === 1 ? bag.get(String(a.a[0])) : undefined;
  if (read === 'scroll_identify' || read === 'scroll_upgrade') {
    const told = mine.find((i) => (read === 'scroll_identify' ? i.identified && unknown.has(i.id) : i.level > (levels.get(i.id) ?? Infinity)));
    if (told) readOver.set(after.length, told.id);
  }
  bag = new Map(mine.map((i) => [i.id, i.templateId]));
  levels = new Map(mine.map((i) => [i.id, i.level]));
  unknown = new Set(mine.filter((i) => !i.identified).map((i) => i.id));
  after.push([s.turn, s.currentDepth, s.hero.x, s.hero.y, s.hero.hp]);
});
if (!again.ok) { console.log('the run does not repeat itself'); process.exit(1); }
const code = writeRunCode(setupOf(best.history.engineConfig));
console.log(code);
fs.writeFileSync(out, JSON.stringify({ code, heroClass, agent, actions: best.history.actions.map((a, i) => ({ m: a.m, a: readOver.has(i) ? [...a.a, readOver.get(i)] : a.a, after: after[i], ...(refused.has(i) ? { refused: true } : {}) })) }));
