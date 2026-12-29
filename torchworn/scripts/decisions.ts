/**
 * Ways of answering what the dungeon offers, played on the same seeds: does one always win?
 *   npx tsx scripts/decisions.ts [seeds per class=4] [--classes warrior,mage] [--strategy refuse,careful,bold,needs] [--from 0] [--json out.json]
 * The careful balance bot plays the run; between its decisions, when nothing hostile is in sight, it walks over to a
 * meeting it has seen and answers it the way the strategy would. `refuse` never answers anything.
 */
import { writeFileSync } from 'node:fs';
import { whyNot } from '../src/core/actions/meetings';
import { GameEngine } from '../src/core/engine';
import { torchFuel } from '../src/core/light';
import { meetingDef } from '../src/core/meetings';
import { sanityOf } from '../src/core/sanity';
import type { HeroClass } from '../src/core/types';
import { ALL_CLASSES, botGameSteps } from '../src/sim/balanceBot';

const args = process.argv.slice(2);
const flag = (n: string) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const seeds = Number(/^\d+$/.test(args[0] ?? '') ? args[0] : 4), from = Number(flag('--from') ?? 0);
const classes = (flag('--classes')?.split(',') ?? ALL_CLASSES) as HeroClass[];

/** Best first. An answer that can't be given is passed over; none left means walking away. */
const CAREFUL: Record<string, string[]> = {
  chained_man: ['look'], cold_camp: ['rest', 'bury'], procession: ['aside'], counting_engine: ['pour', 'coin'], unpaid_table: ['some'], blind_whelp: ['feed', 'follow'], still_place: ['listen'],
  thirsty_lamp: ['steel'], cage: ['bars'], lender: [], freed_man: ['knife'], collector: ['settle', 'mind'], whelp_grown: ['dig'], seventh_guest: ['parcel'], lender_back: ['pay', 'bleed'],
};
const BOLD: Record<string, string[]> = {
  ...CAREFUL, chained_man: ['free'], cold_camp: ['search'], procession: ['name'], unpaid_table: ['all'], blind_whelp: ['chase'], still_place: ['weapon', 'listen'], cage: ['open'], lender: ['edge'], collector: ['refuse'], lender_back: ['deeper'], thirsty_lamp: ['steel', 'blood'],
};
type Pick_ = (id: string, e: GameEngine) => string[];
const STRATEGIES: Record<string, Pick_> = {
  refuse: () => [],
  careful: (id) => CAREFUL[id] ?? [],
  bold: (id) => BOLD[id] ?? [],
  needs: (id, e) => {
    const h = e.state.hero, hurt = h.hp < h.maxHp * 0.6, dim = torchFuel(h) < 150, shaken = sanityOf(h) < 45, caster = h.heroClass === 'mage' || h.heroClass === 'cleric';
    switch (id) {
      case 'cold_camp': return hurt || shaken ? ['rest'] : ['search'];
      case 'thirsty_lamp': return hurt && !dim ? ['oil', 'steel'] : dim && !hurt ? ['blood', 'steel'] : ['steel'];
      case 'lender': return dim ? ['wick'] : caster ? ['voice'] : ['edge'];
      case 'lender_back': return h.gold > 400 ? ['pay'] : ['bleed', 'pay'];
      case 'cage': return hurt ? ['bars'] : ['feed', 'open'];
      case 'chained_man': return dim ? ['free'] : ['look'];
      case 'unpaid_table': return h.gold > 300 ? ['leave_coin'] : ['some'];
      case 'still_place': return shaken ? ['listen'] : ['weapon', 'listen'];
      case 'freed_man': return hurt ? ['meal'] : ['knife'];
      default: return CAREFUL[id] ?? [];
    }
  },
};
interface Row { strategy: string; cls: string; seed: string; won: boolean; depth: number; placed: number; answered: string[]; gold: number; stuck: boolean; cause?: string }
const rows: Row[] = [];
for (const strategy of flag('--strategy')?.split(',') ?? Object.keys(STRATEGIES)) for (const cls of classes) for (let s = from; s < from + seeds; s++) {
  const seed = `CHOICE-${cls}-${s}`;
  const eng = new GameEngine({ seed, heroClass: cls, difficulty: 'normal', maxDepth: 25 } as never);
  const it = botGameSteps(seed, cls, 'normal', { engine: eng, policy: 'careful', maxDepth: 25, maxTurns: 60000 } as never);
  const answered: string[] = [], left = new Set<string>(), tries = new Map<string, number>();
  let result: { stuck?: boolean } = {};
  for (;;) {
    const r = it.next();
    if (r.done) { result = r.value as never; break; }
    const f = eng.getFloor(), m = f.meeting, h = eng.state.hero;
    if (!m || m.done || !m.found || strategy === 'refuse' || eng.state.status !== 'playing' || left.has(f.seed + m.id) || eng.getVisibleEnemies().some((e) => !e.isAlly)) continue;
    const say = STRATEGIES[strategy](m.id, eng).find((o) => !whyNot(m.id, o, h, h.gold, f.depth));
    const key = f.seed + m.id, t = (tries.get(key) ?? 0) + 1;
    tries.set(key, t);
    if (!say || t > 40) { if (t > 40 || !say) left.add(key); continue; }
    if (eng.getAdjacentMeeting()) { if (eng.answerMeeting(say)) answered.push(`${m.id}:${say}`); else left.add(key); continue; }
    const step = [-1, 0, 1].flatMap((dx) => [-1, 0, 1].map((dy) => eng.planPathTo(m.x + dx, m.y + dy))).filter((p) => p.length).sort((a, b) => a.length - b.length)[0]?.[0];
    if (!step) { left.add(key); continue; }
    eng.moveOrAct(Math.sign(step.x - h.x), Math.sign(step.y - h.y));
  }
  rows.push({ strategy, cls, seed, won: eng.state.status === 'victory', depth: eng.getFloor().depth, placed: eng.state.threads?.met.length ?? 0, answered, gold: eng.state.hero.gold, stuck: Boolean(result.stuck) });
}
const mean = (a: number[]) => (a.length ? a.reduce((p, q) => p + q, 0) / a.length : 0).toFixed(1);
for (const strategy of new Set(rows.map((r) => r.strategy))) {
  const r = rows.filter((q) => q.strategy === strategy), n = new Map<string, number>();
  for (const a of r.flatMap((q) => q.answered)) n.set(a, (n.get(a) ?? 0) + 1);
  console.log(`${strategy}: won ${r.filter((q) => q.won).length}/${r.length}, mean floor ${mean(r.map((q) => q.depth))}, met ${mean(r.map((q) => q.placed))}, answered ${mean(r.map((q) => q.answered.length))}, purse ${mean(r.map((q) => q.gold))}, stuck ${r.filter((q) => q.stuck).length}`);
  console.log(`  ${[...n].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ')}`);
}
if (flag('--json')) writeFileSync(flag('--json')!, JSON.stringify(rows));
