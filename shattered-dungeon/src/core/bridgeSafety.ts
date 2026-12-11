import { isPassable } from './fov';
import { DIRS_4, TileType, type DungeonFloor } from './types';

/** Whether a hero has a non-lava route back to either staircase, with the bridge already treated as collapsed. */
export function hasBridgeEscape(floor: DungeonFloor, x: number, y: number): boolean {
  const { width, height, tiles } = floor;
  const seen = new Uint8Array(width * height);
  const start = y * width + x;
  if (x < 0 || y < 0 || x >= width || y >= height || !isPassable(tiles[start].type, false)) return false;
  const queue = [start];
  seen[start] = 1;
  for (let i = 0; i < queue.length; i++) {
    const at = queue[i], cx = at % width, cy = Math.floor(at / width);
    if ((cx === floor.entrance.x && cy === floor.entrance.y) || (cx === floor.exit.x && cy === floor.exit.y)) return true;
    for (const { dx, dy } of DIRS_4) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      const next = ny * width + nx, type = tiles[next].type;
      if (!seen[next] && type !== TileType.Lava && isPassable(type, false)) { seen[next] = 1; queue.push(next); }
    }
  }
  return false;
}
