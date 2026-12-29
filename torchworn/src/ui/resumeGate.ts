/**
 * Session hydration gate (QoL update, 2026-12-20).
 *
 * A page opens with a fresh engine (turn 0, floor 1, a Sanctuary boon offer) while the saved run is still being read
 * from IndexedDB, or, in a Game Night co-op room, before the server's first state arrives. Anything drawn from that
 * placeholder (the Sanctuary, the first-floor tips, context tips) flashed up for a moment and then vanished, and a tap
 * or key in that window took a turn on the placeholder, which also stopped the saved run from loading.
 *
 * Nothing that depends on the run's state is shown, and no input is taken, until the session is ready:
 *  - solo: the saved slot was read (restored, or there was nothing to restore);
 *  - a Game Night co-op seat: the co-op server's first state arrived, or it gave up and the run went solo.
 *
 * Torchworn is turn-based, so nothing else happens on a page going to the background: no pause, no resume prompt.
 */
export interface ResumeGateInput {
  /** The saved solo slot has been read (or there is none, or a test map was loaded). */
  soloHydrated: boolean;
  /** This page joins a co-op room automatically (Game Night seat). */
  coopExpected: boolean;
  /** The co-op server's state has arrived. */
  coopArrived: boolean;
  /** The co-op server could not be reached: the page carries on solo. */
  coopFailed: boolean;
}

export function sessionReady(g: ResumeGateInput): boolean {
  if (g.coopExpected) return g.coopArrived || (g.coopFailed && g.soloHydrated);
  return g.soloHydrated;
}

/** The longest the page waits on storage before showing the fresh run anyway (a stuck IndexedDB must not trap it). */
export const HYDRATE_TIMEOUT_MS = 6000;
/** The longest a co-op seat waits on the server's first state before playing on solo. */
export const COOP_HYDRATE_TIMEOUT_MS = 12000;
