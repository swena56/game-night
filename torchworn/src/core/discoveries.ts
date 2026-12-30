/**
 * Placing discoveries: the last thing the generator does to a floor, from their own seeded streams, so nothing that was
 * there before moves. Only a strange room changes a tile; it is checked against the floor's own rules and taken back if
 * it breaks one.
 */
import { placeEcho } from './echoes';
import { placeSigns } from './hiddenSigns';
import { placeStrangeRoom } from './strangeRooms';
import { TileType, type DungeonFloor } from './types';
import { placeSealedWay } from './sealedWays';
import { placeVeiled } from './veiled';
import { placeLateScene } from './worldPlaces';

export function placeDiscoveries(floor: DungeonFloor, floorSeed: number, allocId: () => string, valid: (f: DungeonFloor) => boolean, recent?: readonly string[]): void {
  placeVeiled(floor, floorSeed, allocId);
  placeStrangeRoom(floor, floorSeed, allocId, recent);
  const s = floor.strange;
  if (s && !valid(floor)) {
    floor.tiles[s.y * floor.width + s.x].type = TileType.Floor;
    floor.rooms[s.roomId].story = undefined;
    floor.campfires = floor.campfires?.filter((c) => c.id !== `kept_${s.x}_${s.y}`);
    floor.strange = undefined;
  }
  const late = placeLateScene(floor, floorSeed, allocId);
  if (late.length) floor.stories = [...(floor.stories ?? []), ...late];
  placeEcho(floor, floorSeed);
  placeSigns(floor, floorSeed, allocId);
  placeSealedWay(floor, floorSeed);
}
