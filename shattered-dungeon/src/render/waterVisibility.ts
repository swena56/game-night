import { TileType, type DungeonFloor, type TileCell } from '../core/types';
import { drawnType } from './terrainMemory';

/** Remember a bank only after both adjoining cells have been visible together. */
export function rememberedShoreline(source: TileCell | undefined, neighbour: TileCell | undefined, previous: boolean): boolean {
  if (!source?.explored || !neighbour?.explored) return false;
  const liquid = drawnType(source.type) === TileType.Water || source.type === TileType.Lava;
  const bank = drawnType(neighbour.type) !== TileType.Water && neighbour.type !== TileType.Lava &&
    neighbour.type !== TileType.Wall && neighbour.type !== TileType.DoorSecret && neighbour.type !== TileType.Void;
  // Either visible tile can invalidate an old edge; creating a new edge still requires seeing both together.
  if ((source.visible && !liquid) || (neighbour.visible && !bank)) return false;
  if (!source.visible || !neighbour.visible) return previous;
  return liquid && bank;
}

/** Cache only what the player has actually seen: 0 unknown, 1 non-water, 2 water. */
export function observeWaterTiles(floor: DungeonFloor, memory: Uint8Array): void {
  if (memory.length !== floor.tiles.length) throw new Error('Water observation dimensions do not match the floor');
  for (let i = 0; i < memory.length; i++) {
    const cell = floor.tiles[i];
    if (!cell?.explored) memory[i] = 0;
    else if (cell.visible) memory[i] = drawnType(cell.type) === TileType.Water ? 2 : 1;
  }
}

const CARDINAL_NEIGHBOURS = [[-1, 0], [1, 0], [0, -1], [0, 1]] as const;

/** A visual depth approximation for water without explicit depth, based solely on remembered neighbours. */
export function inferredWaterDepth(memory: Uint8Array, width: number, height: number, x: number, y: number): number {
  let waterNeighbours = 0;
  for (const [dx, dy] of CARDINAL_NEIGHBOURS) {
    const nx = x + dx, ny = y + dy;
    if (nx >= 0 && ny >= 0 && nx < width && ny < height && memory[ny * width + nx] === 2) waterNeighbours++;
  }
  return waterNeighbours >= 4 ? 1 : waterNeighbours === 3 ? 0.6 : waterNeighbours === 2 ? 0.2 : 0;
}

/** Keep the last visible depth; hidden changes never alter remembered water. */
export function rememberedWaterDepth(cell: TileCell | undefined, previous: number, inferred = 0): number {
  if (!cell?.explored) return 0;
  if (!cell.visible) return previous;
  if (cell.waterDepth === undefined) return Number.isFinite(inferred) ? Math.max(0, Math.min(1, inferred)) : 0;
  return typeof cell.waterDepth === 'number' && Number.isFinite(cell.waterDepth) && cell.waterDepth > 1 ? 1 : 0;
}
