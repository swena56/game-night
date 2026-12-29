import type { DungeonFloor } from './types';

/** TODO #18: a blackout cycle: the braziers (wall sconces) gutter out for BLACKOUT_LENGTH turns of every BLACKOUT_PERIOD. */
export const BLACKOUT_PERIOD = 40;
export const BLACKOUT_LENGTH = 10;

/**
 * On a blackout floor the wall sconces are snuffed for part of every cycle, so the hero relies on their own torch and
 * on whatever light they bring. Called once per turn. Returns whether the sconces are out this turn.
 */
export function tickBlackout(floor: DungeonFloor, turn: number, log: (text: string, tone?: 'info' | 'danger') => void): boolean {
  if (floor.modifier !== 'blackout') return false;
  const phase = ((turn % BLACKOUT_PERIOD) + BLACKOUT_PERIOD) % BLACKOUT_PERIOD;
  if (phase >= BLACKOUT_LENGTH) {
    if (phase === BLACKOUT_LENGTH) log('🌑 The braziers flicker back to life.', 'info');
    return false;
  }
  if (phase === 0) log('🌑 Every brazier gutters out. Only your own flame is left.', 'danger');
  for (const s of floor.sconces ?? []) s.lit = false;
  return true;
}
