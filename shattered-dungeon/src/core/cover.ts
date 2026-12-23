import { getTile } from './fov';
import { igniteArea } from './environment';
import { spawnOilSlick, spawnSteam } from './elements';
import { TileType, type DungeonFloor } from './types';

/**
 * TODO #4: destructible cover. A heavy blow (poise 3+) or a blast turns a crate, pillar, brazier or bookshelf into open
 * floor with a short sensory payoff: splinters and oil, rubble and dust, a toppled brazier that lights its oil, or a
 * smoke cloud that blocks sight for a few turns.
 */
export const COVER_TYPES: ReadonlySet<TileType> = new Set([TileType.Crate, TileType.Pillar, TileType.Brazier, TileType.Bookshelf]);

export function isCover(type: TileType): boolean {
  return COVER_TYPES.has(type);
}

/** What a light blow says when it bounces off cover that needs a heavy blow. */
export const COVER_HINT: Partial<Record<TileType, string>> = {
  [TileType.Crate]: 'A sturdy crate blocks the way. A mace or greataxe could smash it open.',
  [TileType.Pillar]: 'A stone pillar blocks the way. A mace or greataxe could crack it apart.',
  [TileType.Brazier]: 'A brazier blocks the way. A mace or greataxe could knock it over.',
};

/** Smash one piece of cover to open floor. Returns the log line, or null when the tile is not cover. */
export function smashCover(floor: DungeonFloor, x: number, y: number): string | null {
  const cell = getTile(floor, x, y);
  if (!cell || !COVER_TYPES.has(cell.type)) return null;
  const type = cell.type;
  cell.type = TileType.Floor;
  if (type === TileType.Crate && floor.mimicDisguises?.length) {
    const idx = floor.mimicDisguises.findIndex((m) => m.x === x && m.y === y);
    if (idx !== -1) floor.mimicDisguises.splice(idx, 1);
  }
  switch (type) {
    case TileType.Crate:
      spawnOilSlick(floor, x, y, 1);
      spawnSteam(floor, x, y);
      return '💥 The crate bursts into splinters: oil spills across the floor and smoke rises.';
    case TileType.Bookshelf:
      spawnSteam(floor, x, y, 2);
      return '📚 The bookshelf splits apart in a spray of splinters and loose pages.';
    case TileType.Pillar:
      spawnSteam(floor, x, y, 2);
      return '🪨 The pillar cracks and crumbles into rubble, kicking up dust.';
    default:
      // a brazier: the coals scatter onto the oil that spilled under it
      igniteArea(floor, x, y, 1);
      spawnOilSlick(floor, x, y, 1);
      return '🔥 The brazier topples: coals scatter and the oil catches fire!';
  }
}

/** A blast takes out cover around it (within radius). Returns the log lines for what broke. */
export function smashCoversAround(floor: DungeonFloor, cx: number, cy: number, radius: number): string[] {
  const out: string[] = [];
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const line = smashCover(floor, cx + dx, cy + dy);
      if (line) out.push(line);
    }
  }
  return out;
}
