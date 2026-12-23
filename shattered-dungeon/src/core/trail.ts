import { getTile } from './fov';
import { TileType, type DungeonFloor } from './types';

/** TODO #20: how many turns a cinder footprint glows. */
export const TRAIL_TURNS = 12;

/** Leave a cinder footprint on the tile just walked off, when the torch burns Bright. */
export function leaveTrail(floor: DungeonFloor, x: number, y: number, bright: boolean): void {
  if (!bright) return;
  const c = getTile(floor, x, y);
  if (!c || c.type === TileType.Wall) return;
  if (!c.trail) (floor.trailIdx ??= []).push(y * floor.width + x);
  c.trail = TRAIL_TURNS;
}

/** Each turn the footprints fade; a spent one is removed. Only the tiles that carry one are visited. */
export function fadeTrails(floor: DungeonFloor): void {
  const list = floor.trailIdx;
  if (!list || list.length === 0) return;
  let keep = 0;
  for (const i of list) {
    const t = floor.tiles[i];
    if (!t?.trail) continue;
    t.trail -= 1;
    if (t.trail > 0) list[keep++] = i;
    else delete t.trail;
  }
  list.length = keep;
}
