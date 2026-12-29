/**
 * How long partners wait, and why (roadmap TW-405). waitCause names what holds one hero up right now; the party server
 * asks it about everybody a few times a second and adds up the seconds. Totals only: no names, no rooms, no moves.
 */
import { chebyshev } from './fov';
import type { CoopGameState, CoopHero } from './coopTypes';

export const WAIT_CAUSES = ['turn', 'away', 'recovering', 'stairs', 'draft', 'downed', 'fallen'] as const;
export type WaitCause = (typeof WAIT_CAUSES)[number];

/** Each cause as the end of "waiting ...", for the party's own summary and the report. */
export const WAIT_LABEL: Record<WaitCause, string> = {
  turn: 'for somebody to choose their action',
  away: 'for somebody who had put the game down',
  recovering: 'for their own slower action to finish',
  stairs: 'at the stairs for the others',
  draft: 'for the others to pick a reward',
  downed: 'to be helped up',
  fallen: 'to come back after falling',
};

/** Nobody has touched the game for this long: the party is having supper, and none of it counts. */
export const BREAK_MS = 120_000;
/** Somebody who has done nothing for this long is away, not thinking. */
export const AWAY_MS = 30_000;

/** `away`: who has put the game down. `roams`: whose fight this is not, and who may go on meanwhile (#81). */
export interface WaitContext { away?(id: string): boolean; roams?(id: string): boolean }

/** What keeps this hero from acting, or null while the next move is theirs. */
export function waitCause(cs: CoopGameState, heroId: string, { away = () => false, roams = () => false }: WaitContext = {}): WaitCause | null {
  const me = cs.heroes[heroId];
  if (!me || cs.status !== 'playing') return null;
  if (me.dead) return 'fallen';
  if (me.downed) return 'downed';
  const up = cs.heroOrder.map((id) => cs.heroes[id]).filter((h): h is CoopHero => Boolean(h) && !h.dead && !h.downed);
  const on = (others: CoopHero[], why: WaitCause): WaitCause => (others.length > 0 && others.every((h) => away(h.id)) ? 'away' : why);

  if (cs.rush && !cs.rush.drafts[heroId]?.length) {
    const picking = up.filter((h) => cs.rush!.drafts[h.id]?.length);
    if (picking.length) return on(picking, 'draft');
  }
  if (cs.turnMode === 'combat') {
    const turn = cs.eligibleHeroIds ?? [];
    if (turn.includes(heroId)) {
      if (!cs.intents[heroId]?.confirmed) return null;
      return on(up.filter((h) => h.id !== heroId && turn.includes(h.id) && !cs.intents[h.id]?.confirmed), 'turn');
    }
    return roams(heroId) ? null : 'recovering';
  }
  if (me.readyForStairs) {
    const missing = up.filter((h) => h.id !== heroId && !h.isBot && h.connected && !h.readyForStairs && chebyshev(h.x, h.y, me.x, me.y) > 2);
    if (missing.length) return on(missing, 'stairs');
  }
  return null;
}

export interface WaitSummary {
  /** People who played (no bots), and the minutes they played for, breaks left out. */
  people: number;
  minutes: number;
  /** Share of everybody's time spent waiting, 0 to 1. */
  share: number;
  /** Seconds of waiting by cause, all people together. */
  causes: Partial<Record<WaitCause, number>>;
  /** The longest single wait. */
  longest?: { cause: WaitCause; seconds: number };
}

/** The cause that took the most time. */
export const mainCause = (w: Pick<WaitSummary, 'causes'>): WaitCause | undefined =>
  WAIT_CAUSES.filter((c) => (w.causes[c] ?? 0) > 0).sort((a, b) => w.causes[b]! - w.causes[a]!)[0];

/** Roadmap TW-701: beyond this share, the main cause gets fixed before anything else is built for groups. */
export const WAIT_LIMIT = 0.25;
