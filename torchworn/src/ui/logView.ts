import type { HarmEvent } from '../core/runStats';
import type { LogEntry } from '../core/types';

/** One row of the event feed: a log line, with repeats of the same text folded into a count. */
export interface LogRow {
  id: number;
  text: string;
  tone: LogEntry['tone'];
  count: number;
  turn: number;
}

/** How much a line matters when the collapsed feed has room for only a few. */
const TONE_PRIORITY: Record<LogEntry['tone'], number> = {
  danger: 5,
  boss: 5,
  loot: 4,
  positive: 3,
  combat: 2,
  info: 1,
  system: 0,
};

/** Lines that are only noise in the collapsed feed (they stay in the full history). */
const ROUTINE = /^\[DEBUG\]|^You (wait|search)\b|^Auto-explore/;

/** Fold consecutive lines with the same text into one row with a count. */
export function foldRepeats(entries: readonly LogEntry[]): LogRow[] {
  const rows: LogRow[] = [];
  for (const e of entries) {
    const last = rows[rows.length - 1];
    if (last && last.text === e.text && last.tone === e.tone) {
      last.count++;
      last.id = e.id;
      last.turn = e.turn;
    } else {
      rows.push({ id: e.id, text: e.text, tone: e.tone, count: 1, turn: e.turn });
    }
  }
  return rows;
}

/**
 * The collapsed feed: at most `slots` whole rows, in time order. The newest row always shows; the others are picked
 * from a short recent window by importance, so a "Poisoned!" or a rare find is not pushed out by routine hits.
 */
export function collapsedRows(log: readonly LogEntry[], slots = 3, window = 8): LogRow[] {
  const recent = foldRepeats(log.slice(-window * 2)).slice(-window);
  if (recent.length <= slots) return recent;
  const newest = recent[recent.length - 1];
  const rest = recent.slice(0, -1).map((r, i) => ({ r, i, score: (ROUTINE.test(r.text) ? -3 : TONE_PRIORITY[r.tone]) + i * 0.35 }));
  rest.sort((a, b) => b.score - a.score);
  const keep = rest.slice(0, slots - 1).sort((a, b) => a.i - b.i).map((x) => x.r);
  return [...keep, newest];
}

/**
 * What the last turn cost, when it cost enough to ask "what was that?": more than one source, or a quarter of full health.
 * Undefined once a turn has gone by without harm. `turn` is the turn now; blows land just before it is counted.
 */
export function turnRecap(harm: readonly HarmEvent[] | undefined, turn: number, maxHp: number): string | undefined {
  const last = harm?.[harm.length - 1];
  if (!last || turn - last.turn > 1) return undefined;
  const by = new Map<string, number>();
  for (const h of harm!) if (h.turn === last.turn) by.set(h.source, (by.get(h.source) ?? 0) + h.amount);
  const total = [...by.values()].reduce((a, b) => a + b, 0);
  if (by.size < 2 && total < maxHp / 4) return undefined;
  const parts = [...by].sort((a, b) => b[1] - a[1]).map(([who, n]) => `${who} ${n}`);
  return `Last turn: ${total} health lost (${parts.join(', ')})`;
}

/**
 * A bargain just put to the hero (wayside.ts, discovery.ts) and what was said since, for as long as it is news: the
 * closed log shows these whole, so nobody accepts a price they could not read. Undefined when there is none.
 */
export function offerRows(log: readonly LogEntry[]): LogRow[] | undefined {
  const last = log[log.length - 1];
  for (let i = log.length - 1; last && i >= 0 && log[i].turn >= last.turn - 1; i--) {
    if (log[i].text.includes('(Bump again to accept')) return foldRepeats([log[i], ...log.slice(i + 1).slice(-2)]);
  }
  return undefined;
}

/** A notice or log line without the emoji it opens with: its colour and place already say what kind it is. */
export function plainLine(text: string): string {
  return text.replace(/^(?:[\p{Extended_Pictographic}\p{Regional_Indicator}][\uFE0F\u200D\u{1F3FB}-\u{1F3FF}]*)+\s*/u, '');
}
