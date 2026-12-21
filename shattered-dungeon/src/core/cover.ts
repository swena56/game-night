import { getTile } from './fov';
import { spawnOilSlick, spawnSteam } from './elements';
import { TileType, type DungeonFloor } from './types';

/**
 * TODO #4: a heavy blow smashes a crate. The crate turns to open floor, its splinters-and-oil spill over the tiles
 * around it, and a short smoke cloud rises from the wreck (steam blocks sight for a few turns).
 */
export function smashCrate(floor: DungeonFloor, x: number, y: number): boolean {
  const cell = getTile(floor, x, y);
  if (!cell || cell.type !== TileType.Crate) return false;
  cell.type = TileType.Floor;
  spawnOilSlick(floor, x, y, 1);
  spawnSteam(floor, x, y);
  return true;
}
