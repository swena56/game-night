import { ENEMY_TEMPLATES } from '../core/content';
import { TEMPER_INFO, TEMPERS } from '../core/foeMind';
import { foeMoveInfo, type FoeMoveInfo } from '../core/enemyMoves';
import type { EnemyKind } from '../core/types';
import type { FoeKnowledge } from '../save/profile';
import { RULES_REFERENCE, searchRulesReference, type RuleEntry } from './accessibility';

export interface BestiaryEntry {
  kind: EnemyKind;
  name: string;
  hp: number;
  minDmg: number;
  maxDmg: number;
  dr: number;
  exp: number;
  isBoss: boolean;
  isElite: boolean;
  description: string;
  move?: FoeMoveInfo;
  temper?: (typeof TEMPER_INFO)[keyof typeof TEMPER_INFO];
  resistances: string[];
  weaknesses: string[];
  discovered: boolean;
  metThisRun: boolean;
  /** 1 seen, 2 beaten (its numbers), 3 its ways learnt (weaknesses, its move). profile.ts foeKnowledge. */
  known: FoeKnowledge;
}

export function deriveEnemyTraits(kind: EnemyKind, description: string): { resistances: string[]; weaknesses: string[] } {
  const k = kind.toLowerCase();
  const d = description.toLowerCase();
  const resistances = new Set<string>();
  const weaknesses = new Set<string>();

  if (/fire|ember|burning|cinder|brimstone|flame|blaze/.test(k) || /fire|flame|ember/.test(d)) {
    resistances.add('Fire');
    weaknesses.add('Frost');
    weaknesses.add('Water');
  }
  if (/frost|ice|chill/.test(k) || /frost|ice|frozen/.test(d)) {
    resistances.add('Frost');
    weaknesses.add('Fire');
  }
  if (/skeleton|wraith|ghoul|necromancer|zombie|shade|spectral/.test(k) || /undead|bone|spectral/.test(d)) {
    resistances.add('Poison');
    resistances.add('Bleed');
    weaknesses.add('Fire');
    weaknesses.add('Arcane');
  }
  if (/slime|ooze|bog|toxic|spider|scorpion|scorpio/.test(k) || /venom|toxic|acid/.test(d)) {
    resistances.add('Poison');
    weaknesses.add('Fire');
  }
  if (/clockwork|golem|automaton|construct|repairer/.test(k) || /metal|stone|clockwork|armor/.test(d)) {
    resistances.add('Bleed');
    resistances.add('Poison');
    weaknesses.add('Lightning');
  }
  if (/crab|bog|marsh|water/.test(k) || /wet|water|swamp/.test(d)) {
    weaknesses.add('Lightning');
  }
  if (resistances.size === 0) resistances.add('None');
  if (weaknesses.size === 0) weaknesses.add('Physical');
  return { resistances: [...resistances], weaknesses: [...weaknesses] };
}

/** How well a kind is known, given whether it has been seen. Left out, everything seen is known in full. */
export type Knowledge = (kind: EnemyKind, seen: boolean) => FoeKnowledge;
const full: Knowledge = (_k, seen) => (seen ? 3 : 0);

export function buildBestiaryEntries(discovered: readonly EnemyKind[], thisRun: readonly EnemyKind[] = [], knowledge: Knowledge = full): BestiaryEntry[] {
  const seenSet = new Set<EnemyKind>([...discovered, ...thisRun]);
  const runSet = new Set<EnemyKind>(thisRun);
  return (Object.keys(ENEMY_TEMPLATES) as EnemyKind[]).map((kind) => {
    const t = ENEMY_TEMPLATES[kind];
    const traits = deriveEnemyTraits(kind, t.description);
    return {
      kind,
      name: t.name,
      hp: t.maxHp,
      minDmg: t.minDmg,
      maxDmg: t.maxDmg,
      dr: t.dr,
      exp: t.exp,
      isBoss: t.isBoss,
      isElite: t.isElite,
      description: t.description,
      move: foeMoveInfo(kind),
      temper: TEMPERS[kind] && TEMPER_INFO[TEMPERS[kind]],
      resistances: traits.resistances,
      weaknesses: traits.weaknesses,
      discovered: seenSet.has(kind),
      metThisRun: runSet.has(kind),
      known: knowledge(kind, seenSet.has(kind)),
    };
  });
}

/**
 * #96: Searchable in-game Bestiary.
 * Filters by name, description, move name/counter, resistances, or weaknesses.
 */
export function searchBestiary(
  query: string,
  opts: { discovered: readonly EnemyKind[]; thisRun?: readonly EnemyKind[]; onlyDiscovered?: boolean; knowledge?: Knowledge },
): BestiaryEntry[] {
  const entries = buildBestiaryEntries(opts.discovered, opts.thisRun, opts.knowledge);
  const q = query.trim().toLowerCase();
  return entries.filter((entry) => {
    if (opts.onlyDiscovered && !entry.discovered) return false;
    if (!q) return true;
    if (!entry.discovered) return false;
    const hay = [
      entry.name,
      entry.kind,
      entry.description,
      // a search finds nothing the page would not show
      ...(entry.known >= 3 ? [entry.move?.name ?? '', entry.move?.text ?? '', entry.move?.counter ?? '', ...entry.resistances, ...entry.weaknesses] : []),
    ]
      .join(' ')
      .toLowerCase();
    return q.split(/\s+/).every((tok) => hay.includes(tok));
  });
}

export function searchCodexAndRules(
  query: string,
  discovered: readonly EnemyKind[],
  knowledge?: Knowledge,
): { rules: RuleEntry[]; monsters: BestiaryEntry[] } {
  const rules = query.trim() ? searchRulesReference(query) : RULES_REFERENCE;
  const monsters = searchBestiary(query, { discovered, onlyDiscovered: true, knowledge });
  return { rules, monsters };
}
