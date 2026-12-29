import type { DungeonFloor } from './types';
import { TileType } from './types';
import { findPath } from './pathfinding';
import { getHeroMoveDelay } from './combat';
import { hasStatus } from './status';
import type { Hero } from './types';

/** Add, edit or remove one reminder without revealing unknown tiles or spending a turn. */
export function setFloorMapNote(floor: DungeonFloor, x: number, y: number, label: string): boolean {
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= floor.width || y >= floor.height || !floor.tiles[y * floor.width + x]?.explored || typeof label !== 'string') return false;
  const text = label.replace(/\s+/g, ' ').trim().slice(0, 60);
  const notes = floor.mapNotes ?? [];
  const remaining = notes.filter((n) => n.x !== x || n.y !== y);
  if (text && remaining.length >= 100) return false;
  floor.mapNotes = text ? [...remaining, { x, y, label: text }] : remaining;
  return true;
}

/** Estimate the known route; never routes through unexplored tiles or conceals visible hazards. */
export function knownRouteEstimate(floor: DungeonFloor, hero: Hero, x: number, y: number): { turns: number; hazardous: boolean; path: { x: number; y: number }[] } | null {
  if (x < 0 || y < 0 || x >= floor.width || y >= floor.height || !floor.tiles[y * floor.width + x]?.explored) return null;
  if (x === hero.x && y === hero.y) return { turns: 0, hazardous: false, path: [] };
  const occupied = new Set(floor.enemies.filter((e) => e.hp > 0 && floor.tiles[e.y * floor.width + e.x]?.visible).map((e) => e.y * floor.width + e.x));
  if (occupied.has(y * floor.width + x)) return null;
  const path = findPath(floor, hero.x, hero.y, x, y, { exploredOnly: true, allowGoalOccupied: false, occupied, levitating: hasStatus(hero.statuses, 'levitation') });
  if (!path.length) return null;
  const hazardous = path.some((p) => {
    const t = floor.tiles[p.y * floor.width + p.x];
    return t.fire > 0 || t.toxicGas > 0 || t.paralyticGas > 0 || t.type === TileType.TrapRevealed || t.type === TileType.Lava;
  });
  return { turns: Math.max(1, Math.ceil(path.length * getHeroMoveDelay(hero))), hazardous, path };
}
