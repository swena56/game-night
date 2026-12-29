import { TileType, type DungeonFloor } from './types';

/** Where a shop's merchant stands: the far corner of the room, on the first bare floor tile that holds no stall. */
export function merchantSpot(floor: DungeonFloor, room: { x: number; y: number; w: number; h: number }): { x: number; y: number } | null {
  // before anyone has met them, a shop from an older save has no stall list: its wares mark the stalls
  const stalls = new Set((floor.merchant ? floor.merchant.slots : floor.shopItems).map((s) => s.y * floor.width + s.x));
  for (let y = room.y + room.h - 2; y > room.y; y--) {
    for (let x = room.x + room.w - 2; x > room.x; x--) {
      const i = y * floor.width + x;
      if (floor.tiles[i]?.type === TileType.Floor && !stalls.has(i)) return { x, y };
    }
  }
  return null;
}
