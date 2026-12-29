import React, { useEffect, useRef, useState } from 'react';
import type { LogEntry } from '../core/types';
import { turnReport, type Heard } from './spoken';

/** Tones worth interrupting a screen reader for; routine combat and loot lines stay in the visible log. */
const ANNOUNCE_TONES = new Set<LogEntry['tone']>(['danger', 'boss', 'positive']);

/** Strip the emoji the log uses as decoration so screen readers don't read "skull" before every line. */
export function announceText(text: string): string {
  return text
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Pick the new lines to announce: after `lastId`, newest three at most, and only the important tones unless `all`. */
export function linesToAnnounce(log: LogEntry[], lastId: number, all = false): string[] {
  return log
    .filter((e) => e.id > lastId && (all || ANNOUNCE_TONES.has(e.tone)))
    .slice(all ? -5 : -3)
    .map((e) => announceText(e.text))
    .filter(Boolean);
}

/** One message from sentences that may or may not end in a mark. */
const spoken = (parts: readonly string[]): string => parts.map((p) => (/[.!?…"”]$/.test(p) ? p : `${p}.`)).join(' ');

/**
 * A visually hidden polite live region (polish plan phase 3): reads important new log lines aloud.
 * The backlog present when it mounts (a restored save) is skipped.
 *
 * `now` is given with "Speak every turn" on: then every line is read, with what else the turn changed. `aside` is what the
 * page says outside the log (a refused action, a tip): a region that arrives together with its words is often not read, so
 * they are said here.
 */
export const LogAnnouncer: React.FC<{ log: LogEntry[]; aside?: string | null; now?: Heard; maxHp?: number }> = ({ log, aside, now, maxHp = 0 }) => {
  const lastId = useRef<number | null>(null);
  const before = useRef<Heard | null>(null);
  const said = useRef(0);
  const [msg, setMsg] = useState('');
  const newest = log.length ? log[log.length - 1].id : 0;
  const say = (parts: readonly string[]) => {
    // the same words twice running are no change to the page, so nothing would be read: a space tells them apart
    if (parts.length) setMsg(spoken(parts) + (said.current++ % 2 ? '\u00a0' : ''));
  };
  const turn = now && JSON.stringify([now.depth, now.x, now.y, now.hp, now.shield, [...now.foes]]);
  useEffect(() => {
    if (lastId.current === null || newest < lastId.current) {
      lastId.current = newest;
      before.current = now ?? null;
      if (now) say(turnReport(null, now, maxHp));
      return;
    }
    const parts = linesToAnnounce(log, lastId.current, Boolean(now));
    lastId.current = newest;
    if (now) parts.push(...turnReport(before.current, now, maxHp));
    before.current = now ?? null;
    say(parts);
  }, [newest, turn]);
  useEffect(() => { if (aside) say([announceText(aside)]); }, [aside]);
  return (
    <div className="spd-sr-only" role="status" aria-live="polite" aria-atomic="true" data-testid="announcer">
      {msg}
    </div>
  );
};
