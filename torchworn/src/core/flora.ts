import { bresenhamLine, chebyshev, getTile, hasLineOfSight, isPassable } from './fov';
import { TileType, type DungeonFloor, type Hero } from './types';

/** TODO #15: how far a luminous tile lights the tiles around it. */
export const GLOW_RADIUS: Partial<Record<TileType, number>> = {
  [TileType.Fungus]: 1,
  [TileType.Crystal]: 2,
  // TODO #19: a mirror relays light into the corners beside it
  [TileType.Mirror]: 2,
};
/** A glowing tile lights its neighbours only within this many tiles of the hero, and only in line of sight. */
export const FLORA_SIGHT = 9;
/** Turns the puff-shroom's spores dim the torch. */
export const SPORE_TURNS = 6;

/** Light the neighbourhoods of visible glowing tiles near the hero, so the glow shows through the dark. */
export function lightFlora(floor: DungeonFloor, hx: number, hy: number): void {
  for (const i of floraGlow(floor, hx, hy)) {
    floor.tiles[i].visible = true;
    floor.tiles[i].explored = true;
  }
}

/** The tiles those glowing ones show to somebody at (hx, hy). Co-op keeps sight per hero, so it needs the list. */
export function floraGlow(floor: DungeonFloor, hx: number, hy: number): number[] {
  const out: number[] = [];
  for (let y = hy - FLORA_SIGHT; y <= hy + FLORA_SIGHT; y++) {
    for (let x = hx - FLORA_SIGHT; x <= hx + FLORA_SIGHT; x++) {
      const src = getTile(floor, x, y);
      const r = src ? GLOW_RADIUS[src.type] : undefined;
      if (!r || chebyshev(x, y, hx, hy) > FLORA_SIGHT || !hasLineOfSight(floor, hx, hy, x, y, FLORA_SIGHT)) continue;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (getTile(floor, x + dx, y + dy)) out.push((y + dy) * floor.width + x + dx);
        }
      }
    }
  }
  return out;
}

/** Stepping on a puff-shroom: it bursts into spores (the shroom is spent). Returns true when it burst. */
export function burstPuffShroom(hero: Hero, floor: DungeonFloor, x: number, y: number): boolean {
  const t = getTile(floor, x, y);
  if (!t || t.type !== TileType.PuffShroom) return false;
  t.type = TileType.Floor;
  hero.sporeTurns = SPORE_TURNS;
  return true;
}

/**
 * TODO #19: a beam hitting a mirror turns 90 degrees into the open side and carries on with the range it has left.
 * `from` is the tile before the mirror, `mirror` the mirror's tile. Returns the new line (starting on the mirror), or
 * null when neither side is open.
 */
export function bounceBeam(floor: DungeonFloor, from: { x: number; y: number }, mirror: { x: number; y: number }, remaining: number): { x: number; y: number }[] | null {
  const dx = Math.sign(mirror.x - from.x);
  const dy = Math.sign(mirror.y - from.y);
  const options = dx && dy ? [{ x: dx, y: -dy }, { x: -dx, y: dy }] : dx ? [{ x: 0, y: 1 }, { x: 0, y: -1 }] : [{ x: 1, y: 0 }, { x: -1, y: 0 }];
  for (const o of options) {
    const side = getTile(floor, mirror.x + o.x, mirror.y + o.y);
    if (side && isPassable(side.type, false)) {
      return bresenhamLine(mirror.x, mirror.y, mirror.x + o.x * Math.max(2, remaining), mirror.y + o.y * Math.max(2, remaining));
    }
  }
  return null;
}
