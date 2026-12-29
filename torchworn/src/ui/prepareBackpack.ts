import type { GameEngine } from '../core/engine';

type Pictures = typeof import('../render/itemThumbnails');

let asked = false;
let pictures: Pictures | null = null;

/**
 * Get the backpack ready while nothing happens in the dungeon, one step at a time: its code, then the pictures of the
 * hero and of what they carry. Left to the first opening, that opening took over 700 ms. True when a step was taken.
 */
export function prepareBackpack(engine: GameEngine): boolean {
  if (!asked) {
    asked = true;
    // either may fail to load on a bad connection: opening the backpack asks again, and says so if it can't
    void import('./PromptHost').catch(() => undefined);
    void import('../render/itemThumbnails').then((m) => { pictures = m; }).catch(() => undefined);
    'b'.localeCompare('a'); // the browser reads its sorting rules at the first comparison, which takes 20 ms
    return true;
  }
  return pictures?.prepareBackpackPictures(engine.state.hero, (item) => engine.getItemDisplayColor(item)) ?? false;
}
