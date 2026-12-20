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
