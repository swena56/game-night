/**
 * Why a run ended, told from what happened and nothing else. `deathReport` reads the engine's own cause, the last blows
 * it recorded and the hero as they stood; it never guesses at what should have been done. `recordHeroDamage` keeps the
 * blows, so an old save with none simply has less to say.
 */
import { needsOf } from './chronicle';
import { chebyshev } from './fov';
import { STATUS_META } from './status';
import type { GameState, StatusKind } from './types';

export interface DeathReport {
  /** "Slain by gnoll brute on Floor 3", as the engine wrote it. */
  cause: string;
  /** What did it, in lower case: 'gnoll brute', 'poison'. */
  source: string;
  /** Facts that stood at the moment of death, most telling first. */
  conditions: string[];
  /** Health lost over the last blows recorded, and over how many turns. */
  lost: number;
  turns: number;
  /** The heaviest of them. */
  worst?: { source: string; amount: number };
}

/** Ailments worth naming: ones that hurt, or that kept the hero from getting away. */
const TELLING: readonly StatusKind[] = ['poison', 'burning', 'bleeding', 'corrosion', 'rooted', 'paralysis', 'slow', 'crippled', 'blindness', 'weakness'] as StatusKind[];

export function deathSource(cause: string): string {
  const m = /^(?:Slain|Party defeated) by (.+?) on Floor \d+/i.exec(cause.trim());
  return (m ? m[1] : cause || 'unknown').trim().toLowerCase().slice(0, 40) || 'unknown';
}

export function deathReport(state: GameState): DeathReport {
  const hero = state.hero;
  const need = needsOf(hero);
  const blows = state.runStats?.recentHarm ?? [];
  const lost = blows.reduce((n, b) => n + b.amount, 0);
  const worst = blows.reduce<{ source: string; amount: number } | undefined>((w, b) => (!w || b.amount > w.amount ? { source: b.source, amount: b.amount } : w), undefined);
  const out: string[] = [];
  const floor = state.floors[state.currentDepth];
  const close = (floor?.enemies ?? []).filter((e) => e.hp > 0 && !e.isAlly && chebyshev(e.x, e.y, hero.x, hero.y) <= 2).length;
  if (close >= 2) out.push(`${close} foes stood within two steps`);
  if (need.torch === 'out') out.push('Your torch had burnt out');
  else if (need.torch === 'doused') out.push('Your torch was out by choice');
  if (need.sanity < 20) out.push('Your mind had come apart');
  else if (need.sanity < 40) out.push('Your mind was badly frayed');
  if (need.hungry) out.push('You were starving');
  const ails = (hero.statuses ?? []).filter((s) => TELLING.includes(s.kind) && s.kind !== deathSource(state.causeOfDeath)).map((s) => STATUS_META[s.kind]?.label ?? s.kind);
  if (ails.length) out.push(`You were suffering: ${[...new Set(ails)].join(', ').toLowerCase()}`);
  const vials = need.healing.reduce((n, i) => n + (i.quantity ?? 1), 0);
  if (vials) out.push(`${vials} healing ${vials === 1 ? 'potion was' : 'potions were'} still in your pack`);
  return {
    cause: state.causeOfDeath,
    source: deathSource(state.causeOfDeath),
    conditions: out.slice(0, 5),
    lost,
    turns: blows.length ? Math.max(1, blows[blows.length - 1].turn - blows[0].turn + 1) : 0,
    worst,
  };
}
