/**
 * This player's aids (core/aids.ts), told to the party server for their own hero: once at the start of a run, and again
 * whenever they change them on the first floor. The choice stays on this device between parties.
 */
import { useEffect, useRef } from 'react';
import { sanitizeAids, type AidId } from '../core/aids';
import type { CoopGameState, PlayerCommand } from '../core/coopTypes';

/** The aids to send now, or null when the server already has them or would not take them. */
export function aidsToSend(cs: CoopGameState | null, playerId: string | undefined, mine: readonly AidId[] | undefined): AidId[] | null {
  const me = cs && playerId ? cs.heroes[playerId] : undefined;
  if (!cs || !me || me.dead || cs.match || cs.status !== 'playing') return null;
  const want = sanitizeAids(mine);
  if (!me.aids) return want.length ? want : null;
  return cs.currentDepth === 1 && want.join() !== me.aids.join() ? want : null;
}

export function usePartyAids(cs: CoopGameState | null, playerId: string | undefined, mine: readonly AidId[] | undefined, send: (cmd: PlayerCommand) => Promise<unknown> | void): void {
  // a server from before the aids refuses them: three tries for one choice, then leave it
  const tries = useRef({ key: '', n: 0 });
  const next = aidsToSend(cs, playerId, mine);
  const key = next && cs ? `${cs.roomCode}|${cs.settings.seed}|${next.join()}` : '';
  useEffect(() => {
    if (!next) { tries.current = { key: '', n: 0 }; return; }
    if (tries.current.key !== key) tries.current = { key, n: 0 };
    if (tries.current.n >= 3) return;
    const t = window.setTimeout(() => { tries.current.n++; void send({ type: 'choose_aids', aids: next }); }, tries.current.n ? 4000 : 0);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, cs?.stateRevision]);
}
