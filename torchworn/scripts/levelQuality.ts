/** Reproducible survey: node --import tsx scripts/levelQuality.ts [seeds per region and party size]. */
import { generateFloor } from '../src/core/dungeon';
import { hashSeed } from '../src/core/rng';
import { DIRS_4, TileType, type DungeonFloor } from '../src/core/types';

function reachable(f: DungeonFloor, avoidLava = false): Set<number> {
  // Assume optional doors are eventually opened; chasms still require levitation and are excluded.
  const blocked = new Set([TileType.Void, TileType.Wall, TileType.Chasm, TileType.Statue, TileType.Bookshelf,
    TileType.IronBars, TileType.Crystal, TileType.PylonInactive, TileType.PylonActive]);
  if (avoidLava) blocked.add(TileType.Lava);
  const start = f.entrance.y * f.width + f.entrance.x;
  const seen = new Set<number>([start]);
  const queue = [start];
  for (let i = 0; i < queue.length; i++) {
    const at = queue[i];
    const x = at % f.width, y = Math.floor(at / f.width);
    for (const { dx, dy } of DIRS_4) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= f.width || ny >= f.height) continue;
      const next = ny * f.width + nx;
      if (!seen.has(next) && !blocked.has(f.tiles[next].type)) { seen.add(next); queue.push(next); }
    }
  }
  return seen;
}

/** Number of corridor tiles whose loss cuts the normal route to the exit. */
function exitChokepoints(f: DungeonFloor): number {
  const blocked = new Set([TileType.Void, TileType.Wall, TileType.Chasm, TileType.Lava, TileType.DoorLocked,
    TileType.DoorSecret, TileType.Barricade, TileType.SealedDoor, TileType.VaultGate, TileType.PushBlock,
    TileType.Statue, TileType.Bookshelf, TileType.IronBars, TileType.Crystal, TileType.PylonInactive, TileType.PylonActive]);
  const start = f.entrance.y * f.width + f.entrance.x, end = f.exit.y * f.width + f.exit.x;
  const path = (skip = -1) => {
    const prev = new Int32Array(f.tiles.length).fill(-1);
    const queue = [start]; prev[start] = start;
    for (let i = 0; i < queue.length && prev[end] < 0; i++) {
      const at = queue[i], x = at % f.width, y = Math.floor(at / f.width);
      for (const { dx, dy } of DIRS_4) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= f.width || ny >= f.height) continue;
        const n = ny * f.width + nx;
        if (n !== skip && prev[n] < 0 && !blocked.has(f.tiles[n].type)) { prev[n] = at; queue.push(n); }
      }
    }
    return prev;
  };
  const prev = path();
  if (prev[end] < 0) return 0;
  let count = 0;
  for (let n = prev[end]; n !== start; n = prev[n]) {
    if (f.tiles[n].roomId === -1 && path(n)[end] < 0) count++;
  }
  return count;
}

const samples = Math.max(1, Number(process.argv[2]) || 10);
const counts = { floors: 0, fallback: 0, unreachableItems: 0, unreachableShops: 0, unreachableEnemies: 0, duplicateItemLocations: 0, nonNestItemStacks: 0, lavaOnlyExits: 0, exitCorridorChokepoints: 0, bridgeVaults: 0, emptyPuzzleRooms: 0 };
const examples: string[] = [];
for (const depth of [2, 7, 12, 17, 22]) for (const party of [1, 4]) for (let seed = 0; seed < samples; seed++) {
  let id = 0;
  const label = `quality-${depth}-${party}-${seed}`;
  const floor = generateFloor(depth, hashSeed(label), 'normal', () => `q${id++}`, 25, false, party);
  counts.floors++;
  counts.bridgeVaults += (floor.puzzles ?? []).filter((p) => p.kind === 'bridge').length;
  counts.emptyPuzzleRooms += floor.rooms.filter((r) => r.kind === 'puzzle_vault' && !(floor.puzzles ?? []).some((p) => p.roomId === r.id)).length;
  if (floor.width === 32 && floor.height === 16) counts.fallback++;
  const reach = reachable(floor);
  const index = (p: { x: number; y: number }) => p.y * floor.width + p.x;
  const items = floor.groundItems.filter((p) => !reach.has(index(p)) && floor.rooms[floor.tiles[index(p)].roomId]?.kind !== 'chasm_vault');
  const shops = floor.shopItems.filter((p) => !reach.has(index(p)));
  const enemies = floor.enemies.filter((p) => !reach.has(index(p)));
  counts.unreachableItems += items.length;
  counts.unreachableShops += shops.length;
  counts.unreachableEnemies += enemies.length;
  const positions = new Set<number>();
  for (const item of floor.groundItems) {
    const i = index(item);
    if (positions.has(i)) {
      counts.duplicateItemLocations++;
      if (floor.rooms[floor.tiles[i].roomId]?.feature !== 'nest') counts.nonNestItemStacks++;
    }
    positions.add(i);
  }
  if (!reachable(floor, true).has(index(floor.exit))) counts.lavaOnlyExits++;
  counts.exitCorridorChokepoints += exitChokepoints(floor);
  if ((items.length || shops.length || enemies.length) && examples.length < 8)
    examples.push(`${label}: items ${items.map((p) => `${p.item.templateId}@${p.x},${p.y} tile=${floor.tiles[index(p)].type} room=${floor.rooms[floor.tiles[index(p)].roomId]?.kind}`).join('; ')}; enemies ${enemies.map((p) => `${p.kind}@${p.x},${p.y} tile=${floor.tiles[index(p)].type} room=${floor.rooms[floor.tiles[index(p)].roomId]?.kind}`).join('; ')}; ${shops.length} shop items`);
}
console.log(JSON.stringify({ samplesPerRegionParty: samples, ...counts, examples }, null, 2));
