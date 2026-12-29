import { isOpaque } from '../core/fov';
import { TileType, type DungeonFloor } from '../core/types';

/** Light passes tall grass, as sight does (fov.ts GRASS_SIGHT); a bookshelf or barricade stops it. */
export function isOpaqueProp(type: TileType): boolean {
  return type !== TileType.HighGrass && isOpaque(type);
}

/** 0 unknown, 1 open, 2 opaque prop, 3 wall or door. */
export function isVisualWall(type: TileType): boolean {
  return type === TileType.Wall || type === TileType.DoorSecret || type === TileType.DoorClosed ||
    type === TileType.DoorLocked || type === TileType.BossExitLocked || type === TileType.SealedDoor;
}

/** Record blocker changes only while they are visible; hidden state must not alter visual lighting. */
export function observeVisualTopology(floor: DungeonFloor, memory: Uint8Array): void {
  if (memory.length !== floor.tiles.length) throw new Error('Visual topology dimensions do not match the floor');
  for (let i = 0; i < memory.length; i++) {
    const cell = floor.tiles[i];
    if (!cell?.explored) memory[i] = 0;
    else if (cell.visible) memory[i] = isVisualWall(cell.type) ? 3 : isOpaqueProp(cell.type) ? 2 : 1;
  }
}
