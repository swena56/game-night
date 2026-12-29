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
const SQRT2_MINUS_1 = Math.SQRT2 - 1;

// Reusable scratch buffers for findPath (zero Map/Set/Array.splice allocations per call).
// Uses generation stamps so clearing is O(1) and a binary min-heap keyed by (fScore, insertOrder)
// so equal-f ties break in exact FIFO insertion order, matching the original linear scan identically.
let bufCap = 0;
let gScoreBuf = new Float64Array(0);
let fScoreBuf = new Float64Array(0);
let cameFromBuf = new Int32Array(0);
let orderBuf = new Uint32Array(0);
let stampBuf = new Uint32Array(0);
let heapBuf = new Int32Array(0);
let heapPosBuf = new Int32Array(0);
let stampGen = 1;

function ensurePathBuffers(size: number): void {
  if (size <= bufCap) return;
  const cap = Math.max(size, 4096);
  gScoreBuf = new Float64Array(cap);
  fScoreBuf = new Float64Array(cap);
  cameFromBuf = new Int32Array(cap);
  orderBuf = new Uint32Array(cap);
  stampBuf = new Uint32Array(cap);
  heapBuf = new Int32Array(cap);
  heapPosBuf = new Int32Array(cap);
  bufCap = cap;
  stampGen = 1;
}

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
  const w = floor.width;
  const h = floor.height;
  if (goalX < 0 || goalY < 0 || goalX >= w || goalY >= h) return [];

  const startIdx = startY * w + startX;
  const goalIdx = goalY * w + goalX;
  const levitating = opts.levitating ?? false;
  const avoidHazards = opts.avoidHazards ?? true;
  const allowGoalOccupied = opts.allowGoalOccupied ?? true;
  const ignoreEnemies = opts.ignoreEnemies ?? false;
  const occupied = opts.occupied;
  // the phase 4 wounded explorer sits on their tile: walk round them (bumping them is how you talk to them)
  const ex = floor.explorer;
  const exIdx = ex && ex.state === 'waiting' && !(ex.x === goalX && ex.y === goalY) ? ex.y * w + ex.x : -1;
  const softOccupied = opts.softOccupied;
  const extraCost = opts.extraCost;
  const immune = opts.immune;
  const exploredOnly = opts.exploredOnly ?? false;

  const tiles = floor.tiles;
  const goalCell = tiles[goalIdx];
  if (!isPassable(goalCell.type, levitating) && !allowGoalOccupied) {
    return [];
  }

  // a hero (foes always say what they are immune to) goes round ground a watcher is known to stare along
  const watched = avoidHazards && !immune ? knownGaze(floor) : null;

  const totalTiles = w * h;
  ensurePathBuffers(totalTiles);
  if (stampGen >= 0xfffffff0) {
    stampBuf.fill(0);
    stampGen = 1;
  }
  const closedGen = stampGen;
  const openGen = stampGen + 1;
  stampGen += 2;

  const gScore = gScoreBuf;
  const fScore = fScoreBuf;
  const cameFrom = cameFromBuf;
  const order = orderBuf;
  const stamp = stampBuf;
  const heap = heapBuf;
  const heapPos = heapPosBuf;

  let heapSize = 1;
  let nextOrder = 1;

  const hDx0 = startX >= goalX ? startX - goalX : goalX - startX;
  const hDy0 = startY >= goalY ? startY - goalY : goalY - startY;
  gScore[startIdx] = 0;
  fScore[startIdx] = (hDx0 > hDy0 ? hDx0 + SQRT2_MINUS_1 * hDy0 : hDy0 + SQRT2_MINUS_1 * hDx0);
  cameFrom[startIdx] = -1;
  order[startIdx] = nextOrder++;
  stamp[startIdx] = openGen;
  heap[0] = startIdx;
  heapPos[startIdx] = 0;

  let expansions = 0;
  const maxExpansions = opts.maxSteps ?? totalTiles * 2;

  while (heapSize > 0 && expansions < maxExpansions) {
    expansions++;
    const current = heap[0];
    heapSize--;
    if (heapSize > 0) {
      const moved = heap[heapSize];
      const movedF = fScore[moved];
      const movedO = order[moved];
      let pos = 0;
      const half = heapSize >> 1;
      while (pos < half) {
        let child = (pos << 1) + 1;
        const right = child + 1;
        let childIdx = heap[child];
        let childF = fScore[childIdx];
        let childO = order[childIdx];
        if (right < heapSize) {
          const rightIdx = heap[right];
          const rightF = fScore[rightIdx];
          const rightO = order[rightIdx];
          if (rightF < childF || (rightF === childF && rightO < childO)) {
            child = right;
            childIdx = rightIdx;
            childF = rightF;
            childO = rightO;
          }
        }
        if (movedF < childF || (movedF === childF && movedO < childO)) break;
        heap[pos] = childIdx;
        heapPos[childIdx] = pos;
        pos = child;
      }
      heap[pos] = moved;
      heapPos[moved] = pos;
    }

    if (current === goalIdx) {
      const path: { x: number; y: number }[] = [];
      let cur = current;
      while (cur !== startIdx) {
        const cx = cur % w;
        path.push({ x: cx, y: (cur - cx) / w });
        const prev = cameFrom[cur];
        if (prev < 0) break;
        cur = prev;
      }
      path.reverse();
      return path;
    }

    stamp[current] = closedGen;
    const cx = current % w;
    const cy = (current - cx) / w;
    const curG = gScore[current];

    for (let d = 0; d < 8; d++) {
      const dir = DIRS_8[d];
      const dx = dir.dx;
      const dy = dir.dy;
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const nIdx = ny * w + nx;
      const st = stamp[nIdx];
      if (st === closedGen) continue;

      const cell = tiles[nIdx];
      const isGoal = nIdx === goalIdx;

      if (!isGoal) {
        if (exploredOnly && !cell.explored) continue;
        if (!isPassable(cell.type, levitating)) continue;
        if (!ignoreEnemies && (nIdx === exIdx || (occupied !== undefined && occupied.has(nIdx)))) continue;
      } else if (!isPassable(cell.type, levitating) && !(allowGoalOccupied && !isSolid(cell.type))) {
        continue;
      }

      // Prevent diagonal corner cutting through solid walls
      if (dx !== 0 && dy !== 0) {
        if (isSolid(tiles[cy * w + nx].type) || isSolid(tiles[ny * w + cx].type)) continue;
      }

      let stepCost = dx !== 0 && dy !== 0 ? DIAGONAL_COST : 1.0;
      if (!isGoal) {
        if (softOccupied !== undefined && softOccupied.has(nIdx)) stepCost += 6;
        if (extraCost !== undefined) stepCost += extraCost.get(nIdx) ?? 0;
        if (avoidHazards) stepCost += hazardCost(cell, levitating, immune) + (watched !== null && watched.has(nIdx) ? 4 : 0);
      }

      const tentativeG = curG + stepCost;
      if (st !== openGen) {
        cameFrom[nIdx] = current;
        gScore[nIdx] = tentativeG;
        const hDx = nx >= goalX ? nx - goalX : goalX - nx;
        const hDy = ny >= goalY ? ny - goalY : goalY - ny;
        const f = tentativeG + (hDx > hDy ? hDx + SQRT2_MINUS_1 * hDy : hDy + SQRT2_MINUS_1 * hDx);
        fScore[nIdx] = f;
        const o = nextOrder++;
        order[nIdx] = o;
        stamp[nIdx] = openGen;
        // Sift up new entry
        let pos = heapSize++;
        while (pos > 0) {
          const parent = (pos - 1) >> 1;
          const parentIdx = heap[parent];
          const pF = fScore[parentIdx];
          if (pF < f || (pF === f && order[parentIdx] < o)) break;
          heap[pos] = parentIdx;
          heapPos[parentIdx] = pos;
          pos = parent;
        }
        heap[pos] = nIdx;
        heapPos[nIdx] = pos;
      } else if (tentativeG < gScore[nIdx]) {
        cameFrom[nIdx] = current;
        gScore[nIdx] = tentativeG;
        const hDx = nx >= goalX ? nx - goalX : goalX - nx;
        const hDy = ny >= goalY ? ny - goalY : goalY - ny;
        const f = tentativeG + (hDx > hDy ? hDx + SQRT2_MINUS_1 * hDy : hDy + SQRT2_MINUS_1 * hDx);
        fScore[nIdx] = f;
        const o = order[nIdx];
        // Decrease-key: sift up from current position
        let pos = heapPos[nIdx];
        while (pos > 0) {
          const parent = (pos - 1) >> 1;
          const parentIdx = heap[parent];
          const pF = fScore[parentIdx];
          if (pF < f || (pF === f && order[parentIdx] < o)) break;
          heap[pos] = parentIdx;
          heapPos[parentIdx] = pos;
          pos = parent;
        }
        heap[pos] = nIdx;
        heapPos[nIdx] = pos;
      }
    }
  }

  return [];
}
