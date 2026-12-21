import { getTile } from './fov';
import { TileType, type DungeonFloor } from './types';

/** TODO #20: how many turns a cinder footprint glows. */
export const TRAIL_TURNS = 12;

/** Leave a cinder footprint on the tile just walked off, when the torch burns Bright. */
export function leaveTrail(floor: DungeonFloor, x: number, y: number, bright: boolean): void {
  if (!bright) return;
  const c = getTile(floor, x, y);
  if (c && c.type !== TileType.Wall) c.trail = TRAIL_TURNS;
}

/** Each turn the footprints fade; a spent one is removed. */
export function fadeTrails(floor: DungeonFloor): void {
  for (const t of floor.tiles) {
    if (!t.trail) continue;
    t.trail -= 1;
    if (t.trail <= 0) delete t.trail;
  }
}
