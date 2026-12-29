/**
 * A run set aside: one long run can wait while a short one is played (docs/ROADMAP.md, TW-103). It is moved, never copied,
 * so no run can be played twice. There is one place for it in each room, beside that room's own slot.
 */
import { alreadyOver } from './settle';
import { deleteGameSlot, loadGameSlot, saveGameSlot } from './storage';
import type { GameState } from '../core/types';

export const asideSlot = (slotKey: string): string => `${slotKey}_aside`;

/** Put this run away. False, with nothing changed, when storage would not take it. The caller starts the next run. */
export const setAside = (slotKey: string, run: GameState): Promise<boolean> => saveGameSlot(asideSlot(slotKey), run);

/**
 * Swap: the run set aside goes into the slot, and `current` (if there is one worth keeping) takes its place.
 * Every step leaves both runs stored somewhere, so a failure on the way loses neither.
 */
export async function bringBack(slotKey: string, current: GameState | null): Promise<boolean> {
  const back = await loadGameSlot(asideSlot(slotKey));
  if (!back || back.status !== 'playing' || alreadyOver(back)) {
    if (back) await deleteGameSlot(asideSlot(slotKey));
    return false;
  }
  if (current && !(await saveGameSlot(slotKey, current))) return false;
  if (!(await saveGameSlot(slotKey, back))) return false;
  if (!current) await deleteGameSlot(asideSlot(slotKey));
  else if (!(await saveGameSlot(asideSlot(slotKey), current))) {
    await saveGameSlot(slotKey, current); // as it was: the other run is still set aside
    return false;
  }
  return true;
}
