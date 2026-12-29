/**
 * What a sealed way answers to (sealedWays.ts), and the one call the rest of the game makes when something that might
 * answer one happens. Kept apart from the ways themselves so that fire, frost, lightning and noise can report here
 * without knowing anything about secrets.
 */
import { chebyshev, hasLineOfSight } from './fov';
import type { DungeonFloor, Item } from './types';

export type WayAnswer = 'heat' | 'cold' | 'spark' | 'mist' | 'dark' | 'sound';
export type SealId = 'wax_seam' | 'fevered_door' | 'dead_contact' | 'blind_glass' | 'night_door' | 'hollow_wall';

export interface SealedWay {
  id: SealId;
  /** Copied from its definition, so an event can be matched without a lookup. */
  answers: WayAnswer;
  /** A small room, or a passage through to another part of the floor. */
  leads: 'cache' | 'passage';
  /** The wall tile it is in, and the floor in front of it. */
  x: number;
  y: number;
  fx: number;
  fy: number;
  /** Where a passage comes out. */
  ex?: number;
  ey?: number;
  roomId: number;
  /** Noticed: said once, marked on the map, and can be inspected and bumped. */
  seen?: boolean;
  /** Turns of a slow answer so far (warmth, darkness). */
  worked?: number;
  /** Something has answered it; it opens at the end of the turn. */
  answered?: boolean;
  /** Forced by hand: whatever was fragile is lost. */
  forced?: boolean;
  open?: boolean;
  /** Heroes told what forcing it costs (their next bump does it). */
  asked?: string[];
  /** Solid rock until it opens. */
  cells?: { x: number; y: number }[];
  finds?: { x: number; y: number; item: Item; fragile?: boolean }[];
}

/** A noise at least this loud, this close, sets a hollow wall ringing. */
export const RING_LOUDNESS = 7;
export const RING_REACH = 3;

/** Something of this kind happened within `reach` of (x, y). Any sealed way there that wants it is answered. */
export function answerWays(floor: DungeonFloor, x: number, y: number, reach: number, what: WayAnswer): void {
  for (const w of floor.ways ?? []) {
    if (w.open || w.answered || w.answers !== what) continue;
    if (chebyshev(x, y, w.fx, w.fy) > reach && !(x === w.x && y === w.y)) continue;
    if (reach > 1 && !hasLineOfSight(floor, x, y, w.fx, w.fy, reach + 1)) continue;
    w.answered = true;
  }
}
