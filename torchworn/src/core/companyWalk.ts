/**
 * Companies that walk together (roadmap section 20, TW-802).
 *
 * A wandering company has a leader: whoever of it is after something, or else the first of it still alive. The rest stay
 * within two tiles of the leader, queueing where the way is narrow, and it waits a while for any that fall behind. When it dies the next one leads. A
 * company found asleep keeps its own beds: those go home one by one, as any sleeper does (awareness.ts).
 */
import { chebyshev } from './fov';
import type { DungeonFloor, Enemy } from './types';

/** How near the leader the others keep. */
export const KEEP_WITHIN = 2;
/** Farther behind than this and the leader stands still for them. The last of four in single file is this far back. */
const STRAGGLING = 4;
/** Turns it waits before it goes on for as many, so one that is stuck can't hold the rest. */
export const LEADER_PATIENCE = 10;

export type CompanyTurn = { lead: Enemy } | 'wait' | null;

/** A calm foe's place in its company this turn: whom it goes with, or 'wait' for a leader with stragglers. Null: as it pleases. */
export function companyTurn(e: Enemy, floor: DungeonFloor): CompanyTurn {
  if (!e.companyId || e.homeRest) return null;
  const up = floor.enemies.filter((o) => o.companyId === e.companyId && o.hp > 0 && !o.isAlly && !o.homeRest && (o.aiState === 'wandering' || o.aiState === 'investigating' || o.aiState === 'hunting'));
  const lead = up.find((o) => o.aiState !== 'wandering') ?? up[0];
  if (lead && lead.id !== e.id) return { lead };
  if (!up.some((o) => o.id !== e.id && chebyshev(o.x, o.y, e.x, e.y) > STRAGGLING)) {
    delete e.companyWait;
    return null;
  }
  const n = e.companyWait ?? 0;
  e.companyWait = (n + 1) % (LEADER_PATIENCE * 2);
  return n < LEADER_PATIENCE ? 'wait' : null;
}

/** The others of its company who are about their calm business: it plans its way as if they weren't there. */
export function calmMates(e: Enemy, floor: DungeonFloor): Enemy[] {
  return e.companyId ? floor.enemies.filter((o) => o.id !== e.id && o.companyId === e.companyId && o.hp > 0 && !o.isAlly && o.aiState === 'wandering') : [];
}
