import { TileType, type DungeonFloor, type TileCell } from './types';

export function isOpaque(tile: TileType): boolean {
  return (
    tile === TileType.Void ||
    tile === TileType.Wall ||
    tile === TileType.DoorClosed ||
    tile === TileType.DoorLocked ||
    tile === TileType.DoorSecret ||
    tile === TileType.HighGrass ||
    tile === TileType.Barricade ||
    tile === TileType.Bookshelf ||
    tile === TileType.BossExitLocked ||
    tile === TileType.SealedDoor
  );
}

/** #2599: a shut door stops a projectile; one left ajar lets it through the gap. */
export function stopsProjectile(cell: TileCell): boolean {
  if ((cell.ward ?? 0) > 0) return true;
  return (isSolid(cell.type) && cell.type !== TileType.IronBars) || (cell.type === TileType.DoorClosed && !cell.ajar);
}

/** #2599: a door ajar shows only what lies straight through the gap, so it blocks every slanted line. */
function gapOpen(cell: TileCell, straight: boolean): boolean {
  return straight && cell.type === TileType.DoorClosed && Boolean(cell.ajar) && (cell.steam ?? 0) <= 0;
}

/** True when a tile cell blocks sight (opaque terrain or an active steam/mist cloud). */
export function isTileOpaque(cell: TileCell): boolean {
  return isOpaque(cell.type) || (cell.steam ?? 0) > 0;
}

/**
 * Tall grass thins sight instead of ending it (#2788): a line passes this many grass tiles, and the next one hides what
 * is behind it. From inside a field you see three tiles around you. The rule is the same for heroes and foes, so whoever
 * can be seen can see back.
 */
export const GRASS_SIGHT = 2;

/** Tall grass and nothing else in the way (steam over the grass still blocks). */
function isThinGrass(cell: TileCell): boolean {
  return cell.type === TileType.HighGrass && (cell.steam ?? 0) <= 0;
}

export function isPassable(tile: TileType, levitating = false): boolean {
  if (
    tile === TileType.Void ||
    tile === TileType.Wall ||
    tile === TileType.DoorLocked ||
    tile === TileType.DoorSecret ||
    tile === TileType.Barricade ||
    tile === TileType.Bookshelf ||
    tile === TileType.Crate ||
    tile === TileType.Mirror ||
    tile === TileType.Pillar ||
    tile === TileType.Brazier ||
    tile === TileType.IronBars ||
    tile === TileType.Crystal ||
    tile === TileType.PylonInactive ||
    tile === TileType.PylonActive ||
    tile === TileType.Statue ||
    tile === TileType.BossExitLocked ||
    tile === TileType.PushBlock ||
    tile === TileType.VaultGate ||
    tile === TileType.SealedDoor
  ) {
    return false;
  }
  if (tile === TileType.Chasm && !levitating) {
    return false;
  }
  return true;
}

export function isSolid(tile: TileType): boolean {
  return (
    tile === TileType.Void ||
    tile === TileType.Wall ||
    tile === TileType.DoorLocked ||
    tile === TileType.DoorSecret ||
    tile === TileType.Barricade ||
    tile === TileType.Bookshelf ||
    tile === TileType.Crate ||
    tile === TileType.Mirror ||
    tile === TileType.Pillar ||
    tile === TileType.Brazier ||
    tile === TileType.IronBars ||
    tile === TileType.Crystal ||
    tile === TileType.PylonInactive ||
    tile === TileType.PylonActive ||
    tile === TileType.Statue ||
    tile === TileType.BossExitLocked ||
    tile === TileType.PushBlock ||
    tile === TileType.VaultGate ||
    tile === TileType.SealedDoor
  );
}

export function inBounds(floor: DungeonFloor, x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < floor.width && y < floor.height;
}

/** The alchemy pot within reach of (x, y), if there is one. */
export function potNear(floor: DungeonFloor, x: number, y: number): { x: number; y: number } | null {
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (getTile(floor, x + dx, y + dy)?.type === TileType.AlchemyPot) return { x: x + dx, y: y + dy };
  return null;
}

export function getTile(floor: DungeonFloor, x: number, y: number) {
  if (!inBounds(floor, x, y)) return null;
  return floor.tiles[y * floor.width + x];
}

const OCTANT_TRANSFORMS: readonly [number, number, number, number][] = [
  [1, 0, 0, 1],
  [0, 1, 1, 0],
  [0, -1, 1, 0],
  [-1, 0, 0, 1],
  [-1, 0, 0, -1],
  [0, -1, -1, 0],
  [0, 1, -1, 0],
  [1, 0, 0, -1],
];

/**
 * Recursive shadowcasting FOV.
 * Marks visible tiles on the floor and marks newly seen tiles as explored.
 */
export function computeFOV(
  floor: DungeonFloor,
  originX: number,
  originY: number,
  radius: number,
  markExplored = true
): Set<number> {
  const visible = shadowcastTiles(floor, originX, originY, radius);
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    let through = false;
    for (let i = 1; i <= radius; i++) {
      const cell = getTile(floor, originX + dx * i, originY + dy * i);
      if (!cell) break;
      if (through) visible.add((originY + dy * i) * floor.width + originX + dx * i);
      if (gapOpen(cell, true)) through = true;
      else if (isTileOpaque(cell)) break;
    }
  }
  for (let i = 0; i < floor.tiles.length; i++) {
    const isVis = visible.has(i);
    floor.tiles[i].visible = isVis;
    if (isVis && markExplored) {
      floor.tiles[i].explored = true;
    }
  }
  return visible;
}

/**
 * The tiles a point at (originX, originY) can see within `radius`, by the same rules as vision, without touching the
 * floor's visible/explored flags. The renderer uses it to keep light from passing through walls (#2584).
 */
export function shadowcastTiles(floor: DungeonFloor, originX: number, originY: number, radius: number, blocks?: (cell: TileCell, x: number, y: number) => boolean): Set<number> {
  if (blocks) return castShadows(floor, originX, originY, radius, blocks);
  const visible = castShadows(floor, originX, originY, radius, isTileOpaque);
  let grass = false;
  for (const i of visible) if (isThinGrass(floor.tiles[i])) { grass = true; break; }
  if (!grass) return visible;
  // what could be seen if the grass weren't there, kept only where few enough blades stand in the way
  const w = floor.width;
  for (const i of castShadows(floor, originX, originY, radius, (cell) => isTileOpaque(cell) && !isThinGrass(cell))) {
    if (visible.has(i)) continue;
    const line = bresenhamLine(originX, originY, i % w, Math.floor(i / w));
    let blades = 0;
    for (let k = 1; k < line.length - 1; k++) if (isThinGrass(floor.tiles[line[k].y * w + line[k].x])) blades++;
    if (blades <= GRASS_SIGHT) visible.add(i);
  }
  return visible;
}

function castShadows(floor: DungeonFloor, originX: number, originY: number, radius: number, blocks: (cell: TileCell, x: number, y: number) => boolean): Set<number> {
  const visible = new Set<number>();
  const r2 = radius * radius;

  const mark = (x: number, y: number) => {
    if (!inBounds(floor, x, y)) return;
    const idx = y * floor.width + x;
    visible.add(idx);
  };

  mark(originX, originY);

  const castLight = (
    row: number,
    startSlope: number,
    endSlope: number,
    xx: number,
    xy: number,
    yx: number,
    yy: number
  ) => {
    if (startSlope < endSlope) return;
    let nextStart = startSlope;

    for (let j = row; j <= radius; j++) {
      let blocked = false;
      for (let dx = -j, dy = -j; dx <= 0; dx++) {
        const lSlope = (dx - 0.5) / (dy + 0.5);
        const rSlope = (dx + 0.5) / (dy - 0.5);
        if (rSlope > nextStart) continue;
        if (lSlope < endSlope) break;

        const mapX = originX + dx * xx + dy * xy;
        const mapY = originY + dx * yx + dy * yy;
        if (!inBounds(floor, mapX, mapY)) continue;

        if (dx * dx + dy * dy <= r2) {
          mark(mapX, mapY);
        }

        const cell = floor.tiles[mapY * floor.width + mapX];
        const opaque = blocks(cell, mapX, mapY);

        if (blocked) {
          if (opaque) {
            nextStart = rSlope;
          } else {
            blocked = false;
            startSlope = nextStart;
          }
        } else if (opaque && j < radius) {
          blocked = true;
          castLight(j + 1, startSlope, lSlope, xx, xy, yx, yy);
          nextStart = rSlope;
        }
      }
      if (blocked) break;
    }
  };

  for (const [xx, xy, yx, yy] of OCTANT_TRANSFORMS) {
    castLight(1, 1.0, 0.0, xx, xy, yx, yy);
  }

  return visible;
}

/** Bresenham line between (x0, y0) and (x1, y1), inclusive. */
export function bresenhamLine(
  x0: number,
  y0: number,
  x1: number,
  y1: number
): { x: number; y: number }[] {
  const points: { x: number; y: number }[] = [];
  let cx = x0;
  let cy = y0;
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;

  while (true) {
    points.push({ x: cx, y: cy });
    if (cx === x1 && cy === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      cx += sx;
    }
    if (e2 < dx) {
      err += dx;
      cy += sy;
    }
  }
  return points;
}

/** True if there is an unobstructed line of sight between (x0,y0) and (x1,y1). */
export function hasLineOfSight(
  floor: DungeonFloor,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  maxRange = 12
): boolean {
  if (Math.hypot(x1 - x0, y1 - y0) > maxRange) return false;
  const pts = bresenhamLine(x0, y0, x1, y1);
  // Steam clouds on either endpoint block ranged targeting (distance >= 2) while leaving adjacent melee open.
  if (pts.length > 2) {
    const start = getTile(floor, pts[0].x, pts[0].y);
    const end = getTile(floor, pts[pts.length - 1].x, pts[pts.length - 1].y);
    if ((start?.steam ?? 0) > 0 || (end?.steam ?? 0) > 0) return false;
  }
  let blades = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const cell = getTile(floor, pts[i].x, pts[i].y);
    if (cell && isThinGrass(cell) && (cell.ward ?? 0) <= 0) {
      if (++blades > GRASS_SIGHT) return false;
      continue;
    }
    if (!cell || (cell.ward ?? 0) > 0 || (isTileOpaque(cell) && !gapOpen(cell, x0 === x1 || y0 === y1))) return false;
  }
  return true;
}

/**
 * True if a shot from (x0,y0) gets as far as (x1,y1). Crates, pillars, statues and the like stop a shot without hiding
 * what stands behind them, so a foe in plain sight can still be out of reach.
 */
export function shotReaches(floor: DungeonFloor, x0: number, y0: number, x1: number, y1: number): boolean {
  return bresenhamLine(x0, y0, x1, y1).slice(1).every((p) => {
    const cell = getTile(floor, p.x, p.y);
    return !!cell && !stopsProjectile(cell);
  });
}

/**
 * True if nothing solid stands between two tiles, so a chain can drag a body from one to the other. A vault gate can be seen
 * through: a hero hooked past one was sealed in, for good without its key. Nor does a chain slip slantwise between two solid
 * corners: that led through a wall beside a gate or a hidden door.
 */
export function dragReaches(floor: DungeonFloor, x0: number, y0: number, x1: number, y1: number): boolean {
  const solid = (x: number, y: number) => {
    const cell = getTile(floor, x, y);
    return !cell || isSolid(cell.type);
  };
  const line = bresenhamLine(x0, y0, x1, y1);
  return line.every((p, i) => {
    if (i > 0 && i < line.length - 1 && solid(p.x, p.y)) return false;
    const q = line[i - 1];
    return !q || q.x === p.x || q.y === p.y || !(solid(q.x, p.y) && solid(p.x, q.y));
  });
}

export function chebyshev(x0: number, y0: number, x1: number, y1: number): number {
  return Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
}
