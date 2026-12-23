/**
 * What the dark is good for. A few floors carry a mark no light can show: a hero sees it only with their own flame out
 * and little other light at their feet, within a few tiles. Stepping onto it in the dark reads it, once.
 *
 *   way     shows the floor's secret doors and hidden traps
 *   cache   something left here by someone who did not want it found by lamplight
 *   veil    the dark looks after you for a while: sanity barely falls, and you go unseen for a few turns
 *
 * Marks and the darkness supplies are placed after the floor is finished, from their own seeded stream, so the rest of
 * the floor is exactly what it was.
 */
import { createItemFromTemplate } from './content';
import type { EventBus } from './events';
import { chebyshev, getTile, hasLineOfSight, isPassable } from './fov';
import { illuminationAt, isSafeGround, type LightBand } from './illumination';
import { effectiveStance } from './light';
import { hashSeed, SeededRNG } from './rng';

import { applyStatus } from './status';
import { TileType, type DungeonFloor, type Hero, type Item } from './types';

export type SpectralKind = 'way' | 'cache' | 'veil';
export interface SpectralMark {
  x: number;
  y: number;
  kind: SpectralKind;
  read: boolean;
  item?: Item;
}

export const MARK_SIGHT = 5;
const VEIL_WARD = 30;
const VEIL_HIDE = 6;

const SHOWS: ReadonlySet<LightBand> = new Set<LightBand>(['dark', 'dim', 'weak']);

/** Can this hero see marks right now? Their own flame must be out, and no real light may reach them. */
export function gloamSight(floor: DungeonFloor, hero: Hero, allies: readonly Hero[] = []): boolean {
  if (!floor.spectral?.length || effectiveStance(hero) !== 'doused') return false;
  return SHOWS.has(illuminationAt(floor, hero.x, hero.y, { hero, allies }).band);
}

/** The unread marks this hero can see. */
export function visibleMarks(floor: DungeonFloor, hero: Hero, allies: readonly Hero[] = []): SpectralMark[] {
  if (!gloamSight(floor, hero, allies)) return [];
  return floor.spectral!.filter((m) => !m.read && chebyshev(m.x, m.y, hero.x, hero.y) <= MARK_SIGHT && hasLineOfSight(floor, hero.x, hero.y, m.x, m.y, MARK_SIGHT + 2));
}

/** After a hero moves: read the mark underfoot, if they are in the dark to read it. */
export function readMark(floor: DungeonFloor, hero: Hero, allies: readonly Hero[], events: EventBus, log: (t: string, tone: 'info' | 'positive' | 'loot') => void): boolean {
  const m = floor.spectral?.find((s) => !s.read && s.x === hero.x && s.y === hero.y);
  if (!m || !gloamSight(floor, hero, allies)) return false;
  m.read = true;
  events.emit({ type: 'spectral_read', x: m.x, y: m.y });
  if (m.kind === 'cache' && m.item) {
    floor.groundItems.push({ x: m.x, y: m.y, item: m.item });
    log(`🌘 The mark opens like a lid. Someone hid ${m.item.name} here, where lamplight would never find it.`, 'loot');
    m.item = undefined;
  } else if (m.kind === 'veil') {
    hero.sanityWard = Math.max(hero.sanityWard ?? 0, VEIL_WARD);
    applyStatus(hero.statuses, 'invisibility', VEIL_HIDE, 1, 'the veil');
    log(`🌘 The mark folds over you like a cloak. For a while the dark is on your side: unseen for ${VEIL_HIDE} turns, and easy in it for ${VEIL_WARD}.`, 'positive');
  } else {
    let found = 0;
    for (const t of floor.tiles) {
      if (t.type === TileType.DoorSecret) t.type = TileType.DoorClosed;
      else if (t.type === TileType.TrapHidden) t.type = TileType.TrapRevealed;
      else continue;
      t.explored = true;
      found++;
    }
    log(found ? `🌘 The mark shows you the floor the way the dark knows it: ${found} hidden thing${found === 1 ? '' : 's'} found.` : '🌘 The mark shows you the floor the way the dark knows it. Nothing on it is hidden from you now.', 'positive');
  }
  return true;
}

/** Reachable plain floor in rooms and passages, away from everything already placed. */
export function openGround(floor: DungeonFloor): { x: number; y: number; roomId: number }[] {
  const w = floor.width;
  const taken = new Set<number>();
  const mark = (p?: { x: number; y: number } | null) => p && taken.add(p.y * w + p.x);
  for (const l of [floor.groundItems, floor.chests, floor.enemies, floor.shrines, floor.barrels, floor.campfires, floor.stations, floor.shopItems, floor.puzzles as unknown as { x: number; y: number }[]]) for (const p of l ?? []) mark(p);
  for (const p of [floor.entrance, floor.exit, floor.questNpc, floor.explorer, floor.perilousStairs, floor.branchStairs, floor.wayside as unknown as { x: number; y: number }]) mark(p);
  for (const s of floor.sconces ?? []) taken.add(s.fy * w + s.fx);
  // a wall inscription's walk (from the reading spot to the search spot, in a straight line) stays clear
  const ins = floor.inscription;
  if (ins) for (let y = Math.min(ins.fy, ins.searchY); y <= Math.max(ins.fy, ins.searchY); y++) for (let x = Math.min(ins.fx, ins.searchX); x <= Math.max(ins.fx, ins.searchX); x++) taken.add(y * w + x);
  const seen = new Set([floor.entrance.y * w + floor.entrance.x]);
  const queue = [...seen];
  const out: { x: number; y: number; roomId: number }[] = [];
  for (let qi = 0; qi < queue.length; qi++) {
    const i = queue[qi];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = (i % w) + dx, y = Math.floor(i / w) + dy, j = y * w + x;
      const c = getTile(floor, x, y);
      if (!c || seen.has(j) || !isPassable(c.type) || c.type === TileType.Lava || c.type === TileType.Chasm || c.type === TileType.SealedDoor) continue;
      seen.add(j);
      queue.push(j);
      if (c.type !== TileType.Floor || taken.has(j) || !isSafeGround(floor, x, y)) continue;
      const kind = floor.rooms[c.roomId]?.kind;
      if (kind && !['standard', 'entrance', 'exit', 'library', 'garden'].includes(kind)) continue;
      out.push({ x, y, roomId: c.roomId });
    }
  }
  return out;
}

/** One pass at the end of floor generation: a mark on some floors, and something to help with the dark. */
export function placeDarkness(floor: DungeonFloor, floorSeed: number, allocId: () => string): void {
  const rng = new SeededRNG(hashSeed(`${floorSeed}:gloam`));
  const ground = openGround(floor);
  if (!ground.length) return;
  const put = (templateId: string, quantity = 1) => {
    const at = ground.splice(rng.int(0, ground.length - 1), 1)[0];
    if (at) floor.groundItems.push({ x: at.x, y: at.y, item: createItemFromTemplate(templateId, allocId(), { quantity, identified: true }) });
  };
  // floor 1 always has a candle, so the first dark stretch has an answer; then about every other floor
  if (floor.depth === 1 || rng.chance(0.5)) put('vigil_candle');
  if (floor.depth >= 3 && rng.chance(0.3)) put('wick_cordial');
  if (floor.depth < 3 || !rng.chance(Math.min(0.75, 0.45 + floor.depth * 0.012))) return;
  // the darkest third of a spread of the ground, by the dungeon's own light (a sample: lighting every tile is slow)
  const step = Math.max(1, Math.floor(ground.length / 60));
  const byLight = ground.filter((_, i) => i % step === 0).map((g) => ({ ...g, b: illuminationAt(floor, g.x, g.y).brightness })).sort((a, b) => a.b - b.b || a.y - b.y || a.x - b.x);
  const dark = byLight.slice(0, Math.max(1, Math.floor(byLight.length / 3))).filter((g) => g.b < 0.3 && chebyshev(g.x, g.y, floor.entrance.x, floor.entrance.y) >= 6);
  if (!dark.length) return;
  const at = rng.pick(dark);
  const kind = rng.weightedPick<SpectralKind>([{ item: 'way', weight: 4 }, { item: 'cache', weight: 4 }, { item: 'veil', weight: 2 }]);
  const mark: SpectralMark = { x: at.x, y: at.y, kind, read: false };
  if (kind === 'cache') {
    const ring = floor.depth >= 8 && rng.chance(0.4);
    mark.item = ring
      ? createItemFromTemplate('ring_gloam', allocId(), { level: floor.depth >= 16 ? 1 : 0, identified: true })
      : createItemFromTemplate(rng.pick(['wick_cordial', 'potion_healing', 'scroll_identify', 'scroll_magic_mapping', 'oil_lumen']), allocId(), { identified: true });
  }
  floor.spectral = [mark];
}

