import React, { useEffect, useRef, useState } from 'react';
import type { LogEntry } from '../core/types';

/** Tones worth interrupting a screen reader for; routine combat and loot lines stay in the visible log. */
const ANNOUNCE_TONES = new Set<LogEntry['tone']>(['danger', 'boss', 'positive']);

/** Strip the emoji the log uses as decoration so screen readers don't read "skull" before every line. */
export function announceText(text: string): string {
  return text
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Pick the new lines to announce: after `lastId`, important tones only, newest three at most. */
export function linesToAnnounce(log: LogEntry[], lastId: number): string[] {
  return log
    .filter((e) => e.id > lastId && ANNOUNCE_TONES.has(e.tone))
    .slice(-3)
    .map((e) => announceText(e.text))
    .filter(Boolean);
}

/**
 * A visually hidden polite live region (polish plan phase 3): reads important new log lines aloud.
 * The backlog present when it mounts (a restored save) is skipped.
 */
export const LogAnnouncer: React.FC<{ log: LogEntry[] }> = ({ log }) => {
  const lastId = useRef<number | null>(null);
  const [msg, setMsg] = useState('');
  const newest = log.length ? log[log.length - 1].id : 0;
  useEffect(() => {
    if (lastId.current === null || newest < lastId.current) {
      lastId.current = newest;
      return;
    }
    if (newest === lastId.current) return;
    const lines = linesToAnnounce(log, lastId.current);
    lastId.current = newest;
    if (lines.length) setMsg(lines.join('. '));
  }, [newest, log]);
  return (
    <div className="spd-sr-only" role="status" aria-live="polite" aria-atomic="true">
      {msg}
    </div>
  );
};
