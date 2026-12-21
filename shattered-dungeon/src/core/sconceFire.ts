import { chebyshev, getTile, isSolid } from './fov';
import type { DungeonFloor } from './types';

/**
 * TODO #17: a fire bolt that flies past an unlit wall sconce (within a tile of it, before a wall stops it) lights the
 * sconce from afar, so the room's light changes mid-fight. Returns how many sconces it lit.
 */
export function igniteSconcesAlong(floor: DungeonFloor, line: readonly { x: number; y: number }[], log: (text: string, tone?: 'info' | 'positive') => void): number {
  let lit = 0;
  for (const p of line) {
    const cell = getTile(floor, p.x, p.y);
    if (!cell || isSolid(cell.type)) break;
    for (const s of floor.sconces ?? []) {
      if (s.lit || chebyshev(p.x, p.y, s.x, s.y) > 1) continue;
      s.lit = true;
      lit++;
      log(`🔥 The fire bolt catches the wall sconce on its way past: it blazes up.`, 'positive');
    }
  }
  return lit;
}
