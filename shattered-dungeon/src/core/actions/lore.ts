/**
 * A torn page found on the floor. It is read, not carried: it goes to the journal and never takes a slot. All three of a
 * region make whoever is on that run a little hardier. One rule for a hero alone and for a party (in a party the page used
 * to land in somebody's pack, where it could be neither read, sold nor salvaged).
 */
import { LORE_PAGES, REGION_META } from '../content';
import type { Hero, LogEntry } from '../types';

export const LORE_HP = 2;

export interface LoreCtx {
  state: { lorePages?: string[] };
  /** Pages known before this run, when it began with any. */
  known: readonly string[];
  /** Everybody whom a finished region strengthens. Nobody in a match: a page is no weapon. */
  readers: () => Hero[];
  /** Writes it down for good, wherever the journal of the people playing is kept. */
  journal: (id: string) => void;
  log: (text: string, tone: LogEntry['tone']) => void;
}

/** Returns the page's title. */
export function readLorePage(ctx: LoreCtx, id: string): string {
  const lore = LORE_PAGES.find((p) => p.id === id);
  ctx.journal(id);
  const had = [...ctx.known, ...(ctx.state.lorePages ?? [])];
  const isNew = !had.includes(id);
  if (isNew) (ctx.state.lorePages ??= []).push(id);
  ctx.log(`📜 Found Lore Page: "${lore?.title ?? 'Ancient Note'}" (added to Journal).`, 'positive');
  const readers = ctx.readers();
  if (readers.length && isNew && lore && LORE_PAGES.every((p) => p.region !== lore.region || p === lore || had.includes(p.id))) {
    for (const h of readers) {
      h.maxHp += LORE_HP;
      h.hp = Math.min(h.maxHp, h.hp + LORE_HP);
    }
    ctx.log(`✨ Region Lore Complete (${REGION_META[lore.region].name})! Permanent +${LORE_HP} Max HP bonus!`, 'positive');
  }
  return lore?.title ?? 'Lore Page';
}
