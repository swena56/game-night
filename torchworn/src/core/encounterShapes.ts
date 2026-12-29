/**
 * The shapes a guardian's attacks can take on the floor. Each returns exactly the tiles that will be struck: the marks a
 * player sees and the tiles the blow lands on are the same list, so a shape can't lie.
 *
 * Anything that flies or sweeps out from the boss stops at cover (pillars, statues, braziers, pylons, walls). A shape
 * that `breaks` cover also marks the piece it will bring down.
 */
import { TileType, type DungeonFloor, type RoomRect } from './types';
import { chebyshev, getTile, hasLineOfSight, isPassable, isSolid, shotReaches } from './fov';
import { illuminationAt } from './illumination';
import { lineTiles, openForStrike, type MoveCtx } from './enemyMoves';

export type Tiles = { x: number; y: number }[];
/** One number for every stage, or one per stage. */
export type ByStage = number | readonly [number, number, number];

export type Shape =
  /** Everything within `r` of the boss that isn't behind cover. */
  | { k: 'ring'; r: ByStage }
  /** A straight shot at the hero, `len` tiles long, to the first cover. */
  | { k: 'ray'; len: ByStage }
  /** A charge along a row, column or diagonal: only when the hero is lined up. */
  | { k: 'lane'; len: ByStage }
  /** A fan of about 50 degrees either side of the hero, out to `r`. */
  | { k: 'fan'; r: ByStage }
  /** A square round the hero. */
  | { k: 'square'; r: ByStage }
  /** Four arms, from the boss or from the hero. */
  | { k: 'cross'; at: 'self' | 'hero'; r: ByStage }
  /** Every tile in the arena the boss can see, within `r`: cover is the way out. */
  | { k: 'gaze'; r: ByStage }
  /** Standing water in the arena. */
  | { k: 'water'; r: ByStage }
  /** Arena ground no fire lights, within `r` of the hero: any steady light is the way out. */
  | { k: 'dark'; r: ByStage };

export const at = (v: ByStage, stage: number): number => (typeof v === 'number' ? v : v[Math.max(0, Math.min(2, stage - 1))]);

export function bossRoom(floor: DungeonFloor): RoomRect | undefined {
  return floor.rooms.find((r) => r.kind === 'boss');
}

/** Arena ground of the given kinds (plain floor unless told otherwise). */
export function arenaTiles(floor: DungeonFloor, types: readonly TileType[] = [TileType.Floor]): Tiles {
  const room = bossRoom(floor);
  const out: Tiles = [];
  if (!room) return out;
  for (let y = room.y; y < room.y + room.h; y++) {
    for (let x = room.x; x < room.x + room.w; x++) {
      const t = getTile(floor, x, y);
      if (t && t.roomId === room.id && types.includes(t.type)) out.push({ x, y });
    }
  }
  return out;
}

/** Every arena tile a hero can stand on, whatever it is made of. */
export function arenaGround(floor: DungeonFloor): Tiles {
  const room = bossRoom(floor);
  const out: Tiles = [];
  if (!room) return out;
  for (let y = room.y; y < room.y + room.h; y++) {
    for (let x = room.x; x < room.x + room.w; x++) {
      const t = getTile(floor, x, y);
      if (t && t.roomId === room.id && isPassable(t.type, false) && t.type !== TileType.Lava && t.type !== TileType.Chasm) out.push({ x, y });
    }
  }
  return out;
}

export function arenaSconces(floor: DungeonFloor) {
  const room = bossRoom(floor);
  return (floor.sconces ?? []).filter((s) => !room || s.roomId === room.id);
}

/**
 * Lit by the place itself: sconces, wall torches, braziers, open fire, lava, a thrown flare. A hero's own torch never
 * counts, so a hero whose torch has died has the same safe ground as everyone else.
 */
export function placeLit(floor: DungeonFloor, x: number, y: number): boolean {
  const { band } = illuminationAt(floor, x, y);
  return band === 'steady' || band === 'warm';
}

function clear(floor: DungeonFloor, x0: number, y0: number, x: number, y: number, r: number): boolean {
  return hasLineOfSight(floor, x0, y0, x, y, r + 1) && shotReaches(floor, x0, y0, x, y);
}

/** Tiles from (x0, y0) through (tx, ty) for `len`, up to the first solid thing. `breaks` adds a pillar that stops it. */
export function rayTiles(floor: DungeonFloor, x0: number, y0: number, tx: number, ty: number, len: number, breaks = false): Tiles {
  const out: Tiles = [];
  const dx = Math.abs(tx - x0);
  const dy = Math.abs(ty - y0);
  if (!dx && !dy) return out;
  const sx = x0 < tx ? 1 : -1;
  const sy = y0 < ty ? 1 : -1;
  let err = dx - dy;
  let cx = x0;
  let cy = y0;
  while (out.length < len) {
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      cx += dx ? sx : 0;
    }
    if (e2 < dx) {
      err += dx;
      cy += dy ? sy : 0;
    }
    if (!openForStrike(floor, cx, cy)) break;
    const type = getTile(floor, cx, cy)!.type;
    if (isSolid(type)) {
      if (breaks && type === TileType.Pillar) out.push({ x: cx, y: cy });
      break;
    }
    out.push({ x: cx, y: cy });
  }
  return out;
}

function aligned(dx: number, dy: number): boolean {
  return dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy);
}

/** The tiles a shape covers from here, or null when it can't be used. */
export function shapeTiles(c: MoveCtx, shape: Shape, breaks = false): Tiles | null {
  const { floor, enemy: e, hero: h } = c;
  const stage = e.bossPhase ?? 1;
  const open = (x: number, y: number) => openForStrike(floor, x, y) && !isSolid(getTile(floor, x, y)!.type);
  /** Pillars standing on the edge of the shape come down with it. */
  const wreck = (tiles: Tiles, r: number): Tiles => {
    if (!breaks) return tiles;
    for (const p of arenaTiles(floor, [TileType.Pillar])) if (chebyshev(p.x, p.y, e.x, e.y) <= r && hasLineOfSight(floor, e.x, e.y, p.x, p.y, r + 1)) tiles.push(p);
    return tiles;
  };
  switch (shape.k) {
    case 'ring': {
      const r = at(shape.r, stage);
      const out: Tiles = [];
      for (let y = e.y - r; y <= e.y + r; y++) for (let x = e.x - r; x <= e.x + r; x++) if ((x !== e.x || y !== e.y) && open(x, y) && clear(floor, e.x, e.y, x, y, r)) out.push({ x, y });
      return wreck(out, r);
    }
    case 'ray':
      return rayTiles(floor, e.x, e.y, h.x, h.y, at(shape.len, stage), breaks);
    case 'lane': {
      if (!aligned(h.x - e.x, h.y - e.y)) return null;
      const line = lineTiles(floor, e.x, e.y, h.x, h.y, at(shape.len, stage));
      const stop = line.findIndex((p) => isSolid(getTile(floor, p.x, p.y)!.type));
      return stop < 0 ? line : line.slice(0, breaks && getTile(floor, line[stop].x, line[stop].y)!.type === TileType.Pillar ? stop + 1 : stop);
    }
    case 'fan': {
      const r = at(shape.r, stage);
      const out: Tiles = [];
      const ax = h.x - e.x;
      const ay = h.y - e.y;
      const al = Math.hypot(ax, ay) || 1;
      for (let y = e.y - r; y <= e.y + r; y++) {
        for (let x = e.x - r; x <= e.x + r; x++) {
          const dx = x - e.x;
          const dy = y - e.y;
          if ((!dx && !dy) || (dx * ax + dy * ay) / (Math.hypot(dx, dy) * al) < 0.64) continue;
          if (open(x, y) && clear(floor, e.x, e.y, x, y, r)) out.push({ x, y });
        }
      }
      return out;
    }
    case 'square': {
      const r = at(shape.r, stage);
      const out: Tiles = [];
      for (let y = h.y - r; y <= h.y + r; y++) for (let x = h.x - r; x <= h.x + r; x++) if (open(x, y)) out.push({ x, y });
      return out;
    }
    case 'cross': {
      const r = at(shape.r, stage);
      const [cx, cy] = shape.at === 'self' ? [e.x, e.y] : [h.x, h.y];
      const out: Tiles = shape.at === 'hero' && open(cx, cy) ? [{ x: cx, y: cy }] : [];
      for (const [ux, uy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        for (let i = 1; i <= r && open(cx + ux * i, cy + uy * i); i++) out.push({ x: cx + ux * i, y: cy + uy * i });
      }
      return out;
    }
    case 'gaze': {
      const r = at(shape.r, stage);
      return arenaGround(floor)
        .filter((p) => (p.x !== e.x || p.y !== e.y) && chebyshev(p.x, p.y, e.x, e.y) <= r && clear(floor, e.x, e.y, p.x, p.y, r));
    }
    case 'water':
      return arenaTiles(floor, [TileType.Water]).filter((p) => chebyshev(p.x, p.y, e.x, e.y) <= at(shape.r, stage));
    case 'dark':
      return arenaGround(floor)
        .filter((p) => chebyshev(p.x, p.y, h.x, h.y) <= at(shape.r, stage) && !placeLit(floor, p.x, p.y));
  }
}
