import { createItemFromTemplate } from './content';
import type { DungeonFloor, TileCell } from './types';

/** Search once per shelf, leaving any find at the searcher's feet for normal pickup rules. */
export function searchBookshelf(
  floor: DungeonFloor, cell: TileCell, x: number, y: number,
  rng: { chance(probability: number): boolean; pick<T>(items: readonly T[]): T },
  allocId: () => string,
): 'searched' | 'empty' | 'scroll' {
  if (cell.bookshelfSearched) return 'searched';
  cell.bookshelfSearched = true;
  if (!rng.chance(0.3)) return 'empty';
  const template = rng.pick(['scroll_identify', 'scroll_remove_curse', 'scroll_magic_mapping', 'scroll_teleport', 'scroll_lullaby']);
  floor.groundItems.push({ x, y, item: createItemFromTemplate(template, allocId()) });
  return 'scroll';
}
