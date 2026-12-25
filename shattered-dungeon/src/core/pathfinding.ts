import { DIRS_8, TileType, type DungeonFloor } from './types';
import { knownGaze } from './regionMechanics';
import { getTile, inBounds, isPassable, isSolid } from './fov';

export interface PathOptions {
  levitating?: boolean;
  avoidHazards?: boolean;
  ignoreEnemies?: boolean;
  allowGoalOccupied?: boolean;
  occupied?: Set<number>;
  /** Tiles to strongly avoid routing through unless no alternate route exists (e.g., teammates in corridors). */
  softOccupied?: Set<number>;
  /** When true, intermediate path tiles must already be explored (strict fog-of-war compliance). */
  exploredOnly?: boolean;
  maxSteps?: number;
  /** Hazards this walker can ignore (hazards.ts immunities). */
  immune?: { fire: boolean; gas: boolean };
  /** Extra step cost per tile (phase 5: areas a teammate asked bots to avoid). Never applied to the goal. */
  extraCost?: Map<number, number>;
}

/** A diagonal step from (x,y) is blocked when either orthogonal neighbour is solid (no cutting past a wall corner). */
export function diagonalBlocked(floor: DungeonFloor, x: number, y: number, dx: number, dy: number): boolean {
  if (dx === 0 || dy === 0) return false;
  const a1 = getTile(floor, x + dx, y);
  const a2 = getTile(floor, x, y + dy);
  return Boolean((a1 && isSolid(a1.type)) || (a2 && isSolid(a2.type)));
}

const DIAGONAL_COST = 1.05;

/** Extra cost of stepping onto a tile that hurts. */
function hazardCost(cell: DungeonFloor['tiles'][number], levitating: boolean, immune?: PathOptions['immune']): number {
  let cost = 0;
  if (cell.fire > 0 && !immune?.fire) cost += 12;
  if ((cell.heat ?? 0) > 0 && !immune?.fire) cost += 8;
  if (cell.toxicGas > 0 && !immune?.gas) cost += 10;
  if (cell.paralyticGas > 0) cost += 10;
  if (cell.type === TileType.TrapRevealed) cost += 15;
  if (cell.type === TileType.Lava && !levitating) cost += 25;
  return cost;
}

/** What a route costs as findPath counts it, hazards avoided (the goal's own hazard is free, as there). */
export function pathCost(floor: DungeonFloor, startX: number, startY: number, path: { x: number; y: number }[], levitating = false): number {
  let cost = 0;
  let x = startX;
  let y = startY;
  path.forEach((p, i) => {
    cost += p.x !== x && p.y !== y ? DIAGONAL_COST : 1;
    if (i < path.length - 1) cost += hazardCost(floor.tiles[p.y * floor.width + p.x], levitating);
    x = p.x;
    y = p.y;
  });
  return cost;
}

/**
 * 8-directional A* pathfinding with corner-cutting protection and hazard weighting.
 * Returns array of steps EXCLUDING start and INCLUDING goal, or [] if unreachable.
 */
export function findPath(
  floor: DungeonFloor,
  startX: number,
  startY: number,
  goalX: number,
  goalY: number,
  opts: PathOptions = {}
): { x: number; y: number }[] {
  if (startX === goalX && startY === goalY) return [];
  if (!inBounds(floor, goalX, goalY)) return [];

  const w = floor.width;
  const startIdx = startY * w + startX;
  const goalIdx = goalY * w + goalX;
  const levitating = opts.levitating ?? false;
  const avoidHazards = opts.avoidHazards ?? true;
  const allowGoalOccupied = opts.allowGoalOccupied ?? true;
  const occupied = new Set<number>(opts.occupied ?? []);
  // the phase 4 wounded explorer sits on their tile: walk round them (bumping them is how you talk to them)
  const ex = floor.explorer;
  if (ex && ex.state === 'waiting' && !(ex.x === goalX && ex.y === goalY)) occupied.add(ex.y * floor.width + ex.x);
  const softOccupied = opts.softOccupied;
  const exploredOnly = opts.exploredOnly ?? false;

  // a hero (foes always say what they are immune to) goes round ground a watcher is known to stare along
  const watched = avoidHazards && !opts.immune ? knownGaze(floor) : null;

  const goalCell = floor.tiles[goalIdx];
  if (!isPassable(goalCell.type, levitating) && !allowGoalOccupied) {
    return [];
  }

  const gScore = new Map<number, number>();
  const fScore = new Map<number, number>();
  const cameFrom = new Map<number, number>();
  const open: number[] = [startIdx];
  const inOpen = new Set<number>([startIdx]);
  const closed = new Set<number>();

  const heuristic = (ax: number, ay: number, bx: number, by: number) => {
    const dx = Math.abs(ax - bx);
    const dy = Math.abs(ay - by);
    return Math.max(dx, dy) + (Math.SQRT2 - 1) * Math.min(dx, dy);
  };

  gScore.set(startIdx, 0);
  fScore.set(startIdx, heuristic(startX, startY, goalX, goalY));

  let expansions = 0;
  const maxExpansions = opts.maxSteps ?? floor.width * floor.height * 2;

  while (open.length > 0 && expansions < maxExpansions) {
    expansions++;
    let bestPos = 0;
    let bestF = fScore.get(open[0]) ?? Infinity;
    for (let i = 1; i < open.length; i++) {
      const f = fScore.get(open[i]) ?? Infinity;
      if (f < bestF) {
        bestF = f;
        bestPos = i;
      }
    }

    const current = open[bestPos];
    open.splice(bestPos, 1);
    inOpen.delete(current);

    if (current === goalIdx) {
      const path: { x: number; y: number }[] = [];
      let cur = current;
      while (cur !== startIdx) {
        path.push({ x: cur % w, y: Math.floor(cur / w) });
        const prev = cameFrom.get(cur);
        if (prev === undefined) break;
        cur = prev;
      }
      path.reverse();
      return path;
    }

    closed.add(current);
    const cx = current % w;
    const cy = Math.floor(current / w);
    const curG = gScore.get(current) ?? Infinity;

    for (const dir of DIRS_8) {
      const nx = cx + dir.dx;
      const ny = cy + dir.dy;
      if (!inBounds(floor, nx, ny)) continue;
      const nIdx = ny * w + nx;
      if (closed.has(nIdx)) continue;

      const cell = floor.tiles[nIdx];
      const isGoal = nIdx === goalIdx;

      if (!isGoal && exploredOnly && !cell.explored) continue;
      if (!isGoal && !isPassable(cell.type, levitating)) continue;
      if (isGoal && !isPassable(cell.type, levitating) && !(allowGoalOccupied && !isSolid(cell.type))) {
        continue;
      }
      if (!isGoal && !opts.ignoreEnemies && occupied.has(nIdx)) continue;

      // Prevent diagonal corner cutting through solid walls
      if (diagonalBlocked(floor, cx, cy, dir.dx, dir.dy)) continue;

      let stepCost = dir.dx !== 0 && dir.dy !== 0 ? DIAGONAL_COST : 1.0;
      if (!isGoal && softOccupied?.has(nIdx)) {
        stepCost += 6;
      }
      if (!isGoal && opts.extraCost) stepCost += opts.extraCost.get(nIdx) ?? 0;
      if (avoidHazards && !isGoal) stepCost += hazardCost(cell, levitating, opts.immune) + (watched?.has(nIdx) ? 4 : 0);

      const tentativeG = curG + stepCost;
      if (tentativeG < (gScore.get(nIdx) ?? Infinity)) {
        cameFrom.set(nIdx, current);
        gScore.set(nIdx, tentativeG);
        fScore.set(nIdx, tentativeG + heuristic(nx, ny, goalX, goalY));
        if (!inOpen.has(nIdx)) {
          open.push(nIdx);
          inOpen.add(nIdx);
        }
      }
    }
  }

  return [];
}
