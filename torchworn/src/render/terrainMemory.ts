import { TileType, type GameState } from '../core/types';

/** Checkpoint-only cosmetic memory. It never becomes part of the authoritative game state. */
export interface TerrainMemoryFloor {
  depth: number;
  seed: number;
  width: number;
  height: number;
  types: number[];
  /** Sparse tile-indexed depths and edges observed together, optional for older checkpoints. */
  depths?: [number, number][];
  shores?: [number, number, boolean][];
}
export interface TerrainMemorySnapshot {
  version: 1;
  runSeed: string;
  viewerId: string;
  floors: TerrainMemoryFloor[];
}

/** Bit flags for the renderable surface at a terrain type. */
/** What the ground pass draws for a tile: under its ice a pool is still a pool, with the slab laid over it as a prop. */
export const drawnType = (type: TileType): TileType => (type === TileType.Ice ? TileType.Water : type);

export function terrainSurface(type: number): number {
  if (type === TileType.Wall || type === TileType.DoorSecret) return 1;
  if (type === TileType.Water || type === TileType.Ice) return 2; // ice is a slab over the same pool
  if (type === TileType.Lava) return 4;
  if (type === TileType.Void || type === TileType.Chasm || type < 0) return 0;
  return 8;
}

/** Reject mismatched runs/viewers and never restore knowledge on an unexplored tile. */
export function validateTerrainMemory(raw: unknown, state: GameState): TerrainMemoryFloor[] {
  if (!raw || typeof raw !== 'object') return [];
  const snapshot = raw as Partial<TerrainMemorySnapshot>;
  if (snapshot.version !== 1 || snapshot.runSeed !== state.config.seed || snapshot.viewerId !== state.hero.id || !Array.isArray(snapshot.floors)) return [];
  const result: TerrainMemoryFloor[] = [];
  const seen = new Set<number>();
  for (const entry of snapshot.floors) {
    if (!entry || !Number.isInteger(entry.depth) || seen.has(entry.depth)) continue;
    const floor = state.floors[entry.depth];
    if (!floor || floor.seed !== entry.seed || floor.width !== entry.width || floor.height !== entry.height ||
        !Number.isInteger(floor.width) || !Number.isInteger(floor.height) || floor.width <= 0 || floor.height <= 0 ||
        !Array.isArray(floor.tiles) || floor.tiles.length !== floor.width * floor.height ||
        !Array.isArray(entry.types) || entry.types.length !== floor.tiles.length) continue;
    const types = Array.from(entry.types, (value, i) => floor.tiles[i]?.explored && Number.isInteger(value) && value > 0 && value <= TileType.SealedDoor + 1 ? value : 0);
    const depths: [number, number][] = [];
    const depthSeen = new Set<number>();
    if (Array.isArray(entry.depths) && entry.depths.length <= floor.tiles.length) for (const item of entry.depths) {
      if (!Array.isArray(item) || item.length !== 2) continue;
      const [idx, depth] = item;
      if (!Number.isInteger(idx) || idx < 0 || idx >= types.length || depthSeen.has(idx) || types[idx] !== TileType.Water + 1 ||
          typeof depth !== 'number' || !Number.isFinite(depth) || depth < 0 || depth > 1) continue;
      depthSeen.add(idx); depths.push([idx, depth]);
    }
    const shores: [number, number, boolean][] = [];
    const shoreSeen = new Set<string>();
    if (Array.isArray(entry.shores) && entry.shores.length <= floor.tiles.length * 4) for (const item of entry.shores) {
      if (!Array.isArray(item) || item.length !== 3) continue;
      const [source, neighbour, lava] = item;
      if (!Number.isInteger(source) || !Number.isInteger(neighbour) || source < 0 || neighbour < 0 || source >= types.length || neighbour >= types.length ||
          !types[source] || !types[neighbour] || typeof lava !== 'boolean' ||
          Math.abs(source % floor.width - neighbour % floor.width) + Math.abs(Math.floor(source / floor.width) - Math.floor(neighbour / floor.width)) !== 1) continue;
      const key = `${source}:${neighbour}`;
      if (shoreSeen.has(key)) continue;
      shoreSeen.add(key); shores.push([source, neighbour, lava]);
    }
    result.push({ depth: floor.depth, seed: floor.seed, width: floor.width, height: floor.height, types, depths, shores });
    seen.add(entry.depth);
  }
  return result;
}
