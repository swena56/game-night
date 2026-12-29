/**
 * What the fights of the first floors cost, and why (1.10): damage by floor, fights that cost nothing, and for each kind
 * of foe how often it got a blow in before it died. `scripts/earlyGame.ts --cost` prints it.
 */
import { chebyshev } from '../core/fov';
import { temperOf } from '../core/foeMind';
import type { DungeonFloor, EnemyKind, HeroClass } from '../core/types';
import { FIGHT_GAP } from './metrics';
import { simulateSteps } from './simHarness';

export interface KindCost { met: number; killed: number; asleep: number; silent: number; blows: number; surprised: number; afar: number; swings: number; hits: number; damage: number }
export interface EarlyFloor { depth: number; damage: number; turns: number; level: number; fights: number; free: number; maxHp: number; died: boolean; kinds: Record<string, KindCost> }
export interface EarlyRun { seed: string; heroClass: HeroClass; floors: EarlyFloor[]; diedOn: number | null; problem: string | null }

/** Play one run until it dies or walks below floor `deep`. */
export function playEarly(seed: string, heroClass: HeroClass, agent: string, deep: number): EarlyRun {
  const floors: EarlyFloor[] = [];
  let at: EarlyFloor | null = null;
  let taken = 0, began = 0, hooked = false, past = false;
  let fight: { hurt: boolean; last: number } | null = null;
  const seen = new Set<string>(), swung = new Set<string>();
  const kindOf = new Map<string, EnemyKind>(), stateOf = new Map<string, string>(), blows = new Map<string, number>(), first = new Map<string, string>();
  const row = (k: string): KindCost => (at!.kinds[k] ??= { met: 0, killed: 0, asleep: 0, silent: 0, blows: 0, surprised: 0, afar: 0, swings: 0, hits: 0, damage: 0 });
  const endFight = () => { if (fight && at) { at.fights++; if (!fight.hurt) at.free++; } fight = null; };

  const steps = simulateSteps({ seed, heroClass, agent, maxTurns: 9000, checkEvery: 0 }, (eng) => {
    const s = eng.state, h = s.hero, floor = eng.getFloor();
    if (!hooked) {
      hooked = true;
      eng.events.subscribe((ev) => {
        if (!at) return;
        if (ev.type === 'attack' && ev.defenderId === h.id) {
          const k = row(kindOf.get(ev.attackerId) ?? 'unknown');
          swung.add(ev.attackerId);
          k.swings++;
          if (ev.hit) { k.hits++; k.damage += ev.damage; }
        } else if (ev.type === 'attack' && ev.attackerId === h.id) {
          if (!first.has(ev.defenderId)) {
            first.set(ev.defenderId, stateOf.get(ev.defenderId) ?? 'unseen');
            const k = row(kindOf.get(ev.defenderId) ?? 'unknown');
            if (ev.surprise) k.surprised++;
            if (chebyshev(eng.state.hero.x, eng.state.hero.y, ev.x, ev.y) > 1) k.afar++;
          }
          blows.set(ev.defenderId, (blows.get(ev.defenderId) ?? 0) + 1);
        } else if (ev.type === 'death' && !ev.isHero) {
          const k = row(kindOf.get(ev.actorId) ?? 'unknown');
          k.killed++;
          if (first.get(ev.actorId) === 'sleeping') k.asleep++;
          if (!swung.has(ev.actorId)) k.silent++;
          k.blows += blows.get(ev.actorId) ?? 0;
        }
      });
    }
    if (!at || at.depth !== s.currentDepth) {
      endFight();
      // side floors have numbers of their own, above 1000, and belong to no row here
      if (s.currentDepth > 1000) { at = null; return; }
      if (s.currentDepth > deep) { past = true; return; }
      at = floors.find((f) => f.depth === s.currentDepth) ?? null;
      if (!at) floors.push(at = { depth: s.currentDepth, damage: 0, turns: 0, level: h.level, fights: 0, free: 0, maxHp: h.maxHp, died: false, kinds: {} });
      taken = h.damageTaken; began = s.turn;
      for (const m of [seen, swung]) m.clear();
      for (const m of [kindOf, stateOf, blows, first]) m.clear();
    }
    at.damage += h.damageTaken - taken; at.turns += s.turn - began; at.level = h.level; at.maxHp = h.maxHp;
    const hurt = h.damageTaken > taken;
    taken = h.damageTaken; began = s.turn;
    let hunted = false;
    for (const e of floor.enemies) {
      kindOf.set(e.id, e.kind); stateOf.set(e.id, e.aiState);
      if (e.isAlly || e.hp <= 0 || !floor.tiles[e.y * floor.width + e.x]?.visible) continue;
      if (!seen.has(e.id)) { seen.add(e.id); row(e.kind).met++; }
      if (e.aiState === 'hunting') hunted = true;
    }
    if (hunted) { fight ??= { hurt: false, last: s.turn }; fight.last = s.turn; }
    if (fight) { if (hurt) fight.hurt = true; if (s.turn - fight.last > FIGHT_GAP) endFight(); }
  });
  let died: number | null = null, problem: string | null = null;
  for (;;) {
    const r = steps.next();
    if (past) break;
    if (!r.done) continue;
    died = r.value.run?.diedOn ?? null;
    problem = r.value.problem?.reason.kind ?? (r.value.capped ? 'capped' : null);
    break;
  }
  endFight();
  const last = floors.find((f) => f.depth === died);
  if (last) last.died = true;
  return { seed, heroClass, floors, diedOn: died, problem };
}

/** Foes with nobody within four tiles in the same room, and groups in which everybody fights alike. */
export function standing(floor: DungeonFloor): { foes: number; alone: number; groups: number; oneRole: number } {
  const foes = floor.enemies.filter((e) => !e.isBoss && !e.isAlly);
  const room = (e: { x: number; y: number }) => floor.tiles[e.y * floor.width + e.x].roomId;
  const done = new Set<string>();
  let alone = 0, groups = 0, oneRole = 0;
  for (const e of foes) {
    if (done.has(e.id)) continue;
    const g = [e];
    done.add(e.id);
    for (const a of g) for (const b of foes) if (!done.has(b.id) && room(a) === room(b) && chebyshev(a.x, a.y, b.x, b.y) <= 4) { done.add(b.id); g.push(b); }
    if (g.length === 1) { alone++; continue; }
    groups++;
    if (new Set(g.map((x) => temperOf(x.kind))).size === 1) oneRole++;
  }
  return { foes: foes.length, alone, groups, oneRole };
}

const median = (v: number[]): number => { const s = [...v].sort((a, b) => a - b); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : 0; };
const pct = (a: number, b: number): string => (b ? `${Math.round((100 * a) / b)}%` : '-');

export function costTables(runs: EarlyRun[], deep: number): string {
  const out = ['floor  runs  damage median/mean/worst tenth  of health  fights  free  died  level  turns'];
  const kinds: Record<string, Record<string, KindCost>> = { '1-5': {}, '6-8': {}, '9+': {} };
  for (let d = 1; d <= deep; d++) {
    const fs = runs.flatMap((r) => r.floors.filter((f) => f.depth === d));
    if (!fs.length) continue;
    const sum = (f: (x: EarlyFloor) => number) => fs.reduce((n, x) => n + f(x), 0);
    const dmg = fs.map((f) => f.damage).sort((a, b) => a - b);
    out.push(`${String(d).padStart(5)}  ${String(fs.length).padStart(4)}  ${`${Math.round(median(dmg))} / ${Math.round(sum((f) => f.damage) / fs.length)} / ${Math.round(dmg[Math.floor(dmg.length * 0.9)])}`.padStart(31)}  ${`${Math.round(100 * median(fs.map((f) => f.damage / f.maxHp)))}%`.padStart(9)}  ${(sum((f) => f.fights) / fs.length).toFixed(1).padStart(6)}  ${pct(sum((f) => f.free), sum((f) => f.fights)).padStart(4)}  ${String(fs.filter((f) => f.died).length).padStart(4)}  ${(sum((f) => f.level) / fs.length).toFixed(1).padStart(5)}  ${String(Math.round(sum((f) => f.turns) / fs.length)).padStart(5)}`);
    for (const f of fs) for (const [k, v] of Object.entries(f.kinds)) {
      const t = (kinds[d <= 5 ? '1-5' : d <= 8 ? '6-8' : '9+'][k] ??= { met: 0, killed: 0, asleep: 0, silent: 0, blows: 0, surprised: 0, afar: 0, swings: 0, hits: 0, damage: 0 });
      for (const q of Object.keys(t) as (keyof KindCost)[]) t[q] += v[q];
    }
  }
  const early = runs.flatMap((r) => r.floors.filter((f) => f.depth <= 5));
  out.push(`fights on floors 1-5 that cost nothing: ${pct(early.reduce((n, f) => n + f.free, 0), early.reduce((n, f) => n + f.fights, 0))}; dead on floors 1-3: ${runs.filter((r) => r.diedOn && r.diedOn <= 3).length} of ${runs.length}`);
  for (const [band, ks] of Object.entries(kinds)) {
    const rows = Object.entries(ks).filter(([, v]) => v.met >= Math.max(3, runs.length / 20)).sort((a, b) => b[1].damage - a[1].damage).slice(0, 14);
    if (!rows.length) continue;
    const all = Object.values(ks).reduce((n, v) => n + v.damage, 0);
    out.push('', `floors ${band}`.padEnd(20) + '  met  killed  hit asleep  first by surprise  from afar  never struck  blows to kill  swings  landed  a hit  share of damage');
    for (const [k, v] of rows) out.push(`${k.padEnd(20)}${String(v.met).padStart(5)}  ${String(v.killed).padStart(6)}  ${pct(v.asleep, v.killed).padStart(10)}  ${pct(v.surprised, v.killed).padStart(17)}  ${pct(v.afar, v.killed).padStart(9)}  ${pct(v.silent, v.killed).padStart(12)}  ${(v.blows / Math.max(1, v.killed)).toFixed(1).padStart(13)}  ${String(v.swings).padStart(6)}  ${pct(v.hits, v.swings).padStart(6)}  ${(v.damage / Math.max(1, v.hits)).toFixed(1).padStart(5)}  ${pct(v.damage, all).padStart(15)}`);
  }
  for (const r of runs) if (r.problem) out.push(`${r.seed} ${r.heroClass}: ${r.problem}`);
  return out.join('\n');
}
