/**
 * Three aids for players who want a gentler dungeon (roadmap TW-304). Chosen before a run and fixed for all of it.
 * A run with an aid counts like any other, with two exceptions: it opens no Ascension level and goes on no board.
 * In a party each player chooses for themselves, and only their own hero is changed.
 */
import type { Hero } from './types';

export type AidId = 'thick_skin' | 'long_wick' | 'calm_mind';
export interface AidDef { id: AidId; name: string; desc: string }

export const AIDS: readonly AidDef[] = [
  { id: 'thick_skin', name: 'Thick Skin', desc: 'Everything that hurts you hurts a quarter less.' },
  { id: 'long_wick', name: 'Long Wick', desc: 'Your torch burns a third slower.' },
  { id: 'calm_mind', name: 'Calm Mind', desc: 'The dark costs you half the sanity.' },
];

export function sanitizeAids(raw: unknown): AidId[] {
  return Array.isArray(raw) ? AIDS.filter((a) => raw.includes(a.id)).map((a) => a.id) : [];
}

/** A party hero's choice: as often as they like on the first floor, and once later, for somebody who joins on the way down. */
export function chooseAids(hero: Hero, raw: unknown, depth: number): boolean {
  if (depth > 1 && hero.aids) return false;
  hero.aids = sanitizeAids(raw);
  hero.aid = aidMults(hero.aids);
  return true;
}

export function aidMults(ids: readonly AidId[]): Hero['aid'] {
  if (!ids.length) return undefined;
  return {
    hurt: ids.includes('thick_skin') ? 0.75 : undefined,
    burn: ids.includes('long_wick') ? 0.67 : undefined,
    drain: ids.includes('calm_mind') ? 0.5 : undefined,
  };
}
