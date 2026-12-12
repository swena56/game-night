import type { DungeonFloor, HeroClass, Item, ItemCategory } from './types';
import { TileType } from './types';
import { findPath } from './pathfinding';
import { getHeroMoveDelay } from './combat';
import { hasStatus } from './status';
import type { Hero } from './types';

/** #2611: Reserved backpack slot for a critical consumable category. */
export interface ReservedSlotRule {
  slotIndex: number;
  category: ItemCategory;
  label: string;
}

export function shouldRouteToReservedSlot(item: Item, rule: ReservedSlotRule | null): boolean {
  if (!rule) return false;
  return item.category === rule.category;
}

/** #2612: Salvage vs resale comparison for an item. */
export interface SalvageComparison {
  resaleGold: number;
  salvageScrap: number;
  salvageArcaneDust: number;
  recommended: 'sell' | 'salvage';
}

export function previewSalvage(item: Item): SalvageComparison {
  const tier = ('tier' in item && typeof item.tier === 'number' ? item.tier : 1);
  const upgrade = ('upgrade' in item && typeof item.upgrade === 'number' ? item.upgrade : 0);
  const baseValue = Math.max(10, tier * 20 + upgrade * 15);
  const resaleGold = Math.floor(baseValue * 0.5);
  const salvageScrap = Math.max(1, tier + upgrade);
  const salvageArcaneDust = item.category === 'wand' || item.category === 'ring' || upgrade > 0 ? Math.max(1, upgrade + 1) : 0;
  return {
    resaleGold,
    salvageScrap,
    salvageArcaneDust,
    recommended: salvageArcaneDust > 0 ? 'salvage' : 'sell',
  };
}

/** #2617: Shop item reservation against a small deposit. */
export interface ShopReservation {
  itemId: string;
  itemName: string;
  region: string;
  depositPaid: number;
  remainingPrice: number;
}

export function reserveShopItem(
  item: Item,
  fullPrice: number,
  region: string,
  depositRate = 0.25,
): ShopReservation {
  const depositPaid = Math.max(5, Math.ceil(fullPrice * depositRate));
  return {
    itemId: item.id,
    itemName: item.name,
    region,
    depositPaid,
    remainingPrice: Math.max(0, fullPrice - depositPaid),
  };
}

/** #2627: Optional floor contract for exploration variety. */
export interface FloorContract {
  id: string;
  depth: number;
  title: string;
  objective: 'explore_pct' | 'no_traps' | 'clear_elites';
  target: number;
  progress: number;
  rewardGold: number;
  completed: boolean;
  failed: boolean;
}

export function createFloorContract(depth: number, seedHash: number): FloorContract {
  const variant = Math.abs(seedHash + depth) % 3;
  if (variant === 0) {
    return {
      id: `contract-${depth}-explore`,
      depth,
      title: 'Surveyor’s Pact',
      objective: 'explore_pct',
      target: 80,
      progress: 0,
      rewardGold: 40 + depth * 10,
      completed: false,
      failed: false,
    };
  }
  if (variant === 1) {
    return {
      id: `contract-${depth}-traps`,
      depth,
      title: 'Light-Footed',
      objective: 'no_traps',
      target: 1,
      progress: 0,
      rewardGold: 50 + depth * 10,
      completed: false,
      failed: false,
    };
  }
  return {
    id: `contract-${depth}-elites`,
    depth,
    title: 'Bounty Hunter',
    objective: 'clear_elites',
    target: 1,
    progress: 0,
    rewardGold: 60 + depth * 12,
    completed: false,
    failed: false,
  };
}

/** #2629: Player map notes / revisit markers. */
export interface MapMarker {
  id: string;
  depth: number;
  x: number;
  y: number;
  label: string;
}

export function upsertMapMarker(markers: MapMarker[], marker: MapMarker): MapMarker[] {
  const filtered = markers.filter(
    (m) => !(m.depth === marker.depth && m.x === marker.x && m.y === marker.y),
  );
  return [...filtered, marker];
}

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

/** #2630: Estimate safe-route turn cost between two tiles. */
export function estimateSafeRouteTurns(
  from: { x: number; y: number },
  to: { x: number; y: number },
  level?: DungeonFloor,
): number {
  const chebyshev = Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y));
  if (!level) return chebyshev;
  // Slightly penalize if destination is currently unexplored
  const tile = level.tiles[to.y * level.width + to.x];
  return tile && !tile.explored ? Math.ceil(chebyshev * 1.25) : chebyshev;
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

/** #2637: Short expedition mode configuration. */
export const SHORT_EXPEDITION_CONFIG = {
  maxDepth: 5,
  capstoneBossDepth: 5,
  xpMultiplier: 1.8,
  lootTierBoost: 1,
  label: 'Short Expedition (5 Floors)',
} as const;

/** #2640: Saved run seed bookmark. */
export interface SeedBookmark {
  id: string;
  seed: string;
  heroClass: HeroClass;
  note: string;
  createdAt: string;
}

export function createSeedBookmark(seed: string, heroClass: HeroClass, note: string): SeedBookmark {
  return {
    id: `bm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    seed,
    heroClass,
    note: note.trim().slice(0, 120),
    createdAt: new Date().toISOString(),
  };
}
