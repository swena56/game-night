import {
  DIRS_4,
  DIRS_8,
  TileType,
  type DungeonFloor,
  type Enemy,
  type Item,
} from './types';
import type {
  BotMode,
  BotObjective,
  BotRuntimeState,
  CoopGameState,
  CoopHero,
  PlayerCommand,
} from './coopTypes';
import { bresenhamLine, chebyshev, getTile, inBounds, isPassable, isSolid } from './fov';
import { findPath } from './pathfinding';
import { hasStatus } from './status';
import { classTalentId, type TalentSlot } from './content';

export interface BotDecision {
  command: PlayerCommand;
  label: string;
  mode: BotMode;
  objective: BotObjective | null;
  destination: { x: number; y: number } | null;
  targetX?: number;
  targetY?: number;
  reason: string;
}

export interface BotEvaluationContext {
  state: CoopGameState;
  floor: DungeonFloor;
  hero: CoopHero;
  /** Tiles reserved by earlier-acting heroes/bots during the same tick or combat round. */
  reservedTiles?: Set<number>;
  /** Item coordinates already claimed as an objective by another bot this tick. */
  claimedTargets?: Set<string>;
}

const OFFENSIVE_WANDS = new Set([
  'mages_staff',
  'wand_magic_missile',
  'wand_fireblast',
  'wand_frost',
  'wand_lightning',
  'wand_disintegration',
  'wand_blast_wave',
  'wand_corruption',
]);

const MAX_BLACKLIST = 14;
const RECENT_POS_WINDOW = 6;

export function createInitialBotState(depth: number): BotRuntimeState {
  return {
    mode: 'explore',
    objective: null,
    destination: null,
    recentPositions: [],
    stuckCount: 0,
    blacklistedTargets: [],
    lastDecisionReason: 'Initialized on floor',
    floorDepth: depth,
  };
}

export function ensureBotState(hero: CoopHero, depth: number): BotRuntimeState {
  if (!hero.botState || hero.botState.floorDepth !== depth) {
    hero.botState = createInitialBotState(depth);
  }
  return hero.botState;
}

export function objectiveKey(obj: BotObjective | null | undefined): string | undefined {
  if (!obj) return undefined;
  if (obj.kind === 'enemy' && obj.targetId) return `enemy:${obj.targetId}`;
  if (obj.kind === 'item' && obj.x !== undefined && obj.y !== undefined) return `item:${obj.x},${obj.y}`;
  if (obj.kind === 'chest' && obj.x !== undefined && obj.y !== undefined) return `chest:${obj.x},${obj.y}`;
  if (obj.kind === 'locked_door' && obj.x !== undefined && obj.y !== undefined) return `door:${obj.x},${obj.y}`;
  if (obj.x !== undefined && obj.y !== undefined) return `tile:${obj.x},${obj.y}`;
  return undefined;
}

export function recordBotOutcome(
  hero: CoopHero,
  depth: number,
  prevX: number,
  prevY: number,
  command: PlayerCommand,
  succeeded: boolean,
  targetKey?: string
): { unstuckTriggered: boolean; reason?: string } {
  const bs = ensureBotState(hero, depth);
  const resolvedKey = targetKey ?? objectiveKey(bs.objective);
  bs.lastCommandType = command.type;

  if (!succeeded) {
    bs.stuckCount++;
    if (resolvedKey) addBlacklist(bs, resolvedKey);
    if (bs.destination) addBlacklist(bs, `tile:${bs.destination.x},${bs.destination.y}`);
    bs.objective = null;
    bs.destination = null;
    bs.lastDecisionReason = `Command ${command.type} rejected; invalidating objective (stuck=${bs.stuckCount})`;
    return { unstuckTriggered: true, reason: bs.lastDecisionReason };
  }

  // Record movement history to detect tile oscillation (A <-> B loops)
  if (command.type === 'move') {
    const moved = hero.x !== prevX || hero.y !== prevY;
    if (moved) {
      bs.recentPositions.push({ x: hero.x, y: hero.y });
      if (bs.recentPositions.length > RECENT_POS_WINDOW) {
        bs.recentPositions.shift();
      }
      if (detectOscillation(bs.recentPositions)) {
        bs.stuckCount++;
        if (resolvedKey) addBlacklist(bs, resolvedKey);
        if (bs.destination) addBlacklist(bs, `tile:${bs.destination.x},${bs.destination.y}`);
        bs.objective = null;
        bs.destination = null;
        bs.recentPositions = [{ x: hero.x, y: hero.y }];
        bs.lastDecisionReason = `Oscillation loop detected; blacklisting destination and re-planning`;
        return { unstuckTriggered: true, reason: bs.lastDecisionReason };
      }
      bs.stuckCount = 0;
    } else {
      // Move command succeeded (e.g. melee attack or yield) — only count stuck if not attacking
      if (bs.mode !== 'combat') {
        bs.stuckCount++;
        if (bs.stuckCount >= 2) {
          if (resolvedKey) addBlacklist(bs, resolvedKey);
          if (bs.destination) addBlacklist(bs, `tile:${bs.destination.x},${bs.destination.y}`);
          bs.objective = null;
          bs.destination = null;
          bs.lastDecisionReason = `No progress for ${bs.stuckCount} steps; clearing objective`;
          return { unstuckTriggered: true, reason: bs.lastDecisionReason };
        }
      } else {
        bs.stuckCount = 0;
      }
    }
  } else {
    // Non-move action (attack/item/revive/wait) resets movement stuck counter unless repeated wait while stuck
    if (command.type !== 'wait') {
      bs.stuckCount = 0;
    }
  }

  return { unstuckTriggered: false };
}

function addBlacklist(bs: BotRuntimeState, key: string): void {
  if (!bs.blacklistedTargets.includes(key)) {
    bs.blacklistedTargets.push(key);
    if (bs.blacklistedTargets.length > MAX_BLACKLIST) {
      bs.blacklistedTargets.shift();
    }
  }
}

function detectOscillation(positions: { x: number; y: number }[]): boolean {
  const n = positions.length;
  if (n < 4) return false;
  const a = positions[n - 1];
  const b = positions[n - 2];
  const c = positions[n - 3];
  const d = positions[n - 4];
  // Strict A-B-A-B cycle
  if (a.x === c.x && a.y === c.y && b.x === d.x && b.y === d.y && (a.x !== b.x || a.y !== b.y)) {
    return true;
  }
  // 6-tile loop confined to <= 2 unique positions
  if (n >= 6) {
    const uniq = new Set(positions.map((p) => `${p.x},${p.y}`));
    if (uniq.size <= 2) return true;
  }
  return false;
}

function isItemKnown(state: CoopGameState, item: Item): boolean {
  return item.identified || state.identifiedTemplates.includes(item.templateId);
}

function gearScore(item: Item, strength: number): number {
  if (item.cursed && item.cursedKnown) return -999;
  const penalty = Math.max(0, (item.strReq ?? 10) - strength) * 4;
  if (item.category === 'weapon') {
    const avg = ((item.minDmg ?? 1) + (item.maxDmg ?? 4)) / 2;
    return avg + item.level * 1.8 + (item.tier ?? 1) * 0.5 - penalty;
  }
  if (item.category === 'armor') {
    return (item.maxDr ?? (item.tier ?? 1) * 2) + item.level * (item.tier ?? 1) - penalty;
  }
  return 0;
}

function hasClearLOS(floor: DungeonFloor, x0: number, y0: number, x1: number, y1: number): boolean {
  const line = bresenhamLine(x0, y0, x1, y1);
  for (let i = 1; i < line.length - 1; i++) {
    const t = getTile(floor, line[i].x, line[i].y);
    if (!t || isSolid(t.type) || t.type === TileType.DoorClosed || t.type === TileType.DoorLocked) {
      return false;
    }
  }
  return true;
}

function isTileHazard(floor: DungeonFloor, x: number, y: number, levitating: boolean): number {
  const cell = getTile(floor, x, y);
  if (!cell) return 999;
  let score = 0;
  if (cell.fire > 0) score += 20;
  if (cell.toxicGas > 0.5) score += 12 + cell.toxicGas;
  if (cell.paralyticGas > 0.5) score += 15 + cell.paralyticGas;
  if (cell.type === TileType.Lava && !levitating) score += 30;
  if (cell.type === TileType.TrapRevealed && !levitating) score += 18;
  return score;
}

function canStepTo(
  floor: DungeonFloor,
  hero: CoopHero,
  nx: number,
  ny: number,
  occupied: Set<number>
): boolean {
  if (!inBounds(floor, nx, ny)) return false;
  const dx = nx - hero.x;
  const dy = ny - hero.y;
  if (Math.abs(dx) > 1 || Math.abs(dy) > 1 || (dx === 0 && dy === 0)) return false;
  const cell = getTile(floor, nx, ny);
  if (!cell) return false;
  const lev = hasStatus(hero.statuses, 'levitation');
  if (!isPassable(cell.type, lev)) return false;
  if (occupied.has(ny * floor.width + nx)) return false;
  if (dx !== 0 && dy !== 0) {
    const a1 = getTile(floor, hero.x + dx, hero.y);
    const a2 = getTile(floor, hero.x, hero.y + dy);
    if ((a1 && isSolid(a1.type)) || (a2 && isSolid(a2.type))) return false;
  }
  return true;
}

function buildOccupancySets(
  state: CoopGameState,
  floor: DungeonFloor,
  self: CoopHero,
  reservedTiles?: Set<number>
): {
  hardOccupied: Set<number>;
  heroOccupied: Set<number>;
  enemyOccupied: Set<number>;
} {
  const w = floor.width;
  const heroOccupied = new Set<number>();
  const enemyOccupied = new Set<number>();
  const hardOccupied = new Set<number>();

  for (const hid of state.heroOrder) {
    if (hid === self.id) continue;
    const other = state.heroes[hid];
    if (other && !other.dead) {
      const idx = other.y * w + other.x;
      heroOccupied.add(idx);
      hardOccupied.add(idx);
    }
  }
  for (const e of floor.enemies) {
    if (e.hp > 0 && getTile(floor, e.x, e.y)?.visible) {
      const idx = e.y * w + e.x;
      enemyOccupied.add(idx);
      hardOccupied.add(idx);
    }
  }
  if (reservedTiles) {
    for (const idx of reservedTiles) {
      hardOccupied.add(idx);
    }
  }
  return { hardOccupied, heroOccupied, enemyOccupied };
}

/**
 * Full-budget, fog-of-war-compliant pathfinding step toward (tx, ty).
 * Uses proper A* expansion budget (never capped at 40 nodes), retries without hazard avoidance
 * if a choke hazard is the only route, and supports corridor-swap fallback in exploration mode.
 */
export function computeBotPathStep(
  state: CoopGameState,
  floor: DungeonFloor,
  hero: CoopHero,
  tx: number,
  ty: number,
  opts: {
    allowGoalOccupied?: boolean;
    reservedTiles?: Set<number>;
    allowSwapWithAlly?: boolean;
  } = {}
): { dx: number; dy: number; pathLength: number; viaSwap?: boolean } | null {
  if (hero.x === tx && hero.y === ty) return null;
  const lev = hasStatus(hero.statuses, 'levitation');
  const { hardOccupied, heroOccupied, enemyOccupied } = buildOccupancySets(state, floor, hero, opts.reservedTiles);
  const maxExpansions = Math.max(800, floor.width * floor.height * 2);

  // Pass 1: Strict A* avoiding hazards and all occupied tiles, staying strictly within explored map
  let path = findPath(floor, hero.x, hero.y, tx, ty, {
    levitating: lev,
    avoidHazards: true,
    occupied: hardOccupied,
    allowGoalOccupied: opts.allowGoalOccupied ?? false,
    exploredOnly: true,
    maxSteps: maxExpansions,
  });

  // Pass 2: If blocked by hazard in a choke, allow walking through hazards to avoid permanent stall
  if (path.length === 0) {
    path = findPath(floor, hero.x, hero.y, tx, ty, {
      levitating: lev,
      avoidHazards: false,
      occupied: hardOccupied,
      allowGoalOccupied: opts.allowGoalOccupied ?? false,
      exploredOnly: true,
      maxSteps: maxExpansions,
    });
  }

  if (path.length > 0) {
    const next = path[0];
    const nextIdx = next.y * floor.width + next.x;
    if (!hardOccupied.has(nextIdx) || (opts.allowGoalOccupied && next.x === tx && next.y === ty)) {
      return {
        dx: Math.sign(next.x - hero.x),
        dy: Math.sign(next.y - hero.y),
        pathLength: path.length,
      };
    }
  }

  // Pass 3: If blocked ONLY by swappable allies (bots/disconnected, or any ally for a human) in a 1-tile corridor
  if (opts.allowSwapWithAlly && state.turnMode === 'exploration') {
    const hardForSwap = new Set<number>(enemyOccupied);
    const softForSwap = new Set<number>();
    for (const hid of state.heroOrder) {
      if (hid === hero.id) continue;
      const other = state.heroes[hid];
      if (!other || other.dead) continue;
      const idx = other.y * floor.width + other.x;
      if (hero.isBot && !other.isBot && other.connected) {
        // Bots never swap a connected human player backward
        hardForSwap.add(idx);
      } else {
        softForSwap.add(idx);
      }
    }
    const softPath = findPath(floor, hero.x, hero.y, tx, ty, {
      levitating: lev,
      avoidHazards: true,
      occupied: hardForSwap,
      softOccupied: softForSwap,
      allowGoalOccupied: opts.allowGoalOccupied ?? false,
      exploredOnly: true,
      maxSteps: maxExpansions,
    });
    if (softPath.length > 0) {
      const next = softPath[0];
      const nextIdx = next.y * floor.width + next.x;
      if (!hardForSwap.has(nextIdx)) {
        const allyBlocking = softForSwap.has(nextIdx);
        return {
          dx: Math.sign(next.x - hero.x),
          dy: Math.sign(next.y - hero.y),
          pathLength: softPath.length,
          viaSwap: allyBlocking,
        };
      }
    }
  }

  return null;
}

/** True when (x, y) is a doorway tile or a 1-tile corridor chokepoint where parking blocks teammates. */
export function isDoorwayOrChoke(floor: DungeonFloor, x: number, y: number): boolean {
  const cell = getTile(floor, x, y);
  if (!cell) return false;
  if (cell.type === TileType.DoorOpen || cell.type === TileType.DoorClosed) return true;
  const n = getTile(floor, x, y - 1);
  const s = getTile(floor, x, y + 1);
  const w = getTile(floor, x - 1, y);
  const e = getTile(floor, x + 1, y);
  const nSolid = !n || isSolid(n.type);
  const sSolid = !s || isSolid(s.type);
  const wSolid = !w || isSolid(w.type);
  const eSolid = !e || isSolid(e.type);
  // Horizontal 1-tile choke (walls north & south, open east & west) or vertical 1-tile choke
  if ((nSolid && sSolid && !wSolid && !eSolid) || (wSolid && eSolid && !nSolid && !sSolid)) {
    return true;
  }
  return false;
}

/** Find an adjacent open passable tile next to (tx, ty) that is closest to hero, unoccupied, and avoids doorways/chokes. */
function findNearestAdjacentTile(
  floor: DungeonFloor,
  hero: CoopHero,
  tx: number,
  ty: number,
  occupied: Set<number>
): { x: number; y: number } | null {
  const lev = hasStatus(hero.statuses, 'levitation');
  let best: { x: number; y: number; score: number } | null = null;
  for (const d of DIRS_8) {
    const nx = tx + d.dx;
    const ny = ty + d.dy;
    const cell = getTile(floor, nx, ny);
    if (!cell || !cell.explored || !isPassable(cell.type, lev)) continue;
    if (occupied.has(ny * floor.width + nx) && !(nx === hero.x && ny === hero.y)) continue;
    const dist = chebyshev(hero.x, hero.y, nx, ny);
    const chokePenalty = isDoorwayOrChoke(floor, nx, ny) ? 10 : 0;
    const hazardPenalty = isTileHazard(floor, nx, ny, lev);
    const score = dist + chokePenalty + hazardPenalty;
    if (!best || score < best.score) best = { x: nx, y: ny, score };
  }
  return best ? { x: best.x, y: best.y } : null;
}

const BOT_FOOD = ['ration', 'trail_jerky', 'pasty', 'mystery_meat'];

/**
 * Phase 4: the nearest thing worth bumping that the bot has actually seen: a cold sconce whose front tile is explored,
 * or the wounded explorer once the bot carries two or more food items (it keeps one for itself). Bots never read
 * hidden state: no secret doors, no ambush flags.
 */
function findDelveInteraction(
  floor: DungeonFloor,
  hero: CoopHero,
  blacklist: Set<string>,
  claimed: Set<string>,
  maxDist: number
): { x: number; y: number; standX: number; standY: number; key: string; label: string } | null {
  let best: { x: number; y: number; standX: number; standY: number; key: string; label: string; d: number } | null = null;
  for (const s of floor.sconces ?? []) {
    if (s.lit) continue;
    const key = `sconce:${s.x},${s.y}`;
    if (blacklist.has(key) || claimed.has(key)) continue;
    if (!getTile(floor, s.fx, s.fy)?.explored) continue;
    const d = chebyshev(hero.x, hero.y, s.fx, s.fy);
    if (d > maxDist) continue;
    if (!best || d < best.d) best = { x: s.x, y: s.y, standX: s.fx, standY: s.fy, key, label: 'Relight sconce', d };
  }
  const ex = floor.explorer;
  const food = hero.inventory.filter((i) => BOT_FOOD.includes(i.templateId)).reduce((n, i) => n + i.quantity, 0);
  if (ex && ex.state === 'waiting' && food >= 2 && getTile(floor, ex.x, ex.y)?.explored) {
    const key = `explorer:${ex.x},${ex.y}`;
    if (!blacklist.has(key) && !claimed.has(key)) {
      const d = chebyshev(hero.x, hero.y, ex.x, ex.y);
      if (d <= maxDist) {
        // stand on any open neighbour; the one nearest the bot
        let stand: { x: number; y: number } | null = null;
        for (const dir of DIRS_8) {
          const nx = ex.x + dir.dx;
          const ny = ex.y + dir.dy;
          const c = getTile(floor, nx, ny);
          if (!c || !c.explored || !isPassable(c.type, false)) continue;
          if (!stand || chebyshev(hero.x, hero.y, nx, ny) < chebyshev(hero.x, hero.y, stand.x, stand.y)) stand = { x: nx, y: ny };
        }
        if (d === 1) stand = { x: hero.x, y: hero.y };
        if (stand && (!best || d < best.d)) best = { x: ex.x, y: ex.y, standX: stand.x, standY: stand.y, key, label: 'Help the explorer', d };
      }
    }
  }
  return best;
}

/**
 * BFS over explored passable tiles to find the nearest exploration frontier, chest, locked door, or loot.
 * Strictly respects fog of war: only expands through explored tiles!
 */
function findExplorationCandidates(
  state: CoopGameState,
  floor: DungeonFloor,
  hero: CoopHero,
  occupied: Set<number>,
  blacklist: Set<string>,
  claimedTargets: Set<string>
): {
  frontiers: { x: number; y: number; dist: number }[];
  items: { x: number; y: number; dist: number; priority: number; name: string }[];
  chests: { x: number; y: number; dist: number }[];
  lockedDoors: { x: number; y: number; dist: number }[];
  stairsReachable: boolean;
  stairsDist: number;
} {
  const w = floor.width;
  const h = floor.height;
  const lev = hasStatus(hero.statuses, 'levitation');
  const distGrid = new Int16Array(w * h).fill(-1);
  const startIdx = hero.y * w + hero.x;
  distGrid[startIdx] = 0;

  const queue: number[] = [startIdx];
  let qHead = 0;

  const frontiers: { x: number; y: number; dist: number }[] = [];
  const lockedDoors: { x: number; y: number; dist: number }[] = [];
  const lockedSeen = new Set<number>();
  const chests: { x: number; y: number; dist: number }[] = [];
  const chestByTile = new Map<number, boolean>();
  for (const ch of floor.chests) {
    if (!ch.opened) chestByTile.set(ch.y * w + ch.x, true);
  }
  const hasKeys = (state.sharedKeys[floor.depth] ?? 0) > 0;

  while (qHead < queue.length) {
    const idx = queue[qHead++];
    const d = distGrid[idx];
    const cx = idx % w;
    const cy = (idx / w) | 0;

    // Check if this explored passable tile borders unexplored non-wall/non-void tiles
    if (!(cx === hero.x && cy === hero.y)) {
      const tileKey = `tile:${cx},${cy}`;
      if (!blacklist.has(tileKey) && !claimedTargets.has(tileKey) && !occupied.has(idx)) {
        const cell = floor.tiles[idx];
        let touchesUnexplored = false;
        for (const dir of DIRS_8) {
          const nx = cx + dir.dx;
          const ny = cy + dir.dy;
          const nb = getTile(floor, nx, ny);
          if (nb && !nb.explored && isPassable(nb.type, lev) && nb.type !== TileType.Lava) {
            touchesUnexplored = true;
            break;
          }
        }
        // Closed doors bordering unexplored space are high-priority room entries
        if (touchesUnexplored || (cell.type === TileType.DoorClosed && hasUnexploredNearby(floor, cx, cy))) {
          frontiers.push({ x: cx, y: cy, dist: d });
        }
      }
    }

    // Expand 8 directions
    for (const dir of DIRS_8) {
      const nx = cx + dir.dx;
      const ny = cy + dir.dy;
      if (!inBounds(floor, nx, ny)) continue;
      const nIdx = ny * w + nx;
      const nCell = floor.tiles[nIdx];

      // Detect adjacent explored chests and locked doors
      if (chestByTile.has(nIdx) && nCell.explored) {
        const cKey = `chest:${nx},${ny}`;
        const tKey = `tile:${nx},${ny}`;
        if (!blacklist.has(cKey) && !blacklist.has(tKey) && !claimedTargets.has(cKey) && !lockedSeen.has(-nIdx - 1)) {
          lockedSeen.add(-nIdx - 1);
          chests.push({ x: nx, y: ny, dist: d + 1 });
        }
      }
      if (hasKeys && nCell.type === TileType.DoorLocked && nCell.explored && !lockedSeen.has(nIdx)) {
        const dKey = `door:${nx},${ny}`;
        const tKey = `tile:${nx},${ny}`;
        if (!blacklist.has(dKey) && !blacklist.has(tKey)) {
          lockedSeen.add(nIdx);
          lockedDoors.push({ x: nx, y: ny, dist: d + 1 });
        }
      }

      if (distGrid[nIdx] !== -1) continue;
      if (!nCell.explored) continue;
      if (!isPassable(nCell.type, lev)) continue;
      if (nCell.type === TileType.Lava && !lev) continue;
      if (dir.dx !== 0 && dir.dy !== 0) {
        const a1 = getTile(floor, cx + dir.dx, cy);
        const a2 = getTile(floor, cx, cy + dir.dy);
        if ((a1 && isSolid(a1.type)) || (a2 && isSolid(a2.type))) continue;
      }

      distGrid[nIdx] = d + 1;
      queue.push(nIdx);
    }
  }

  // Evaluate explored reachable ground items
  const items: { x: number; y: number; dist: number; priority: number; name: string }[] = [];
  for (const gi of floor.groundItems) {
    const gIdx = gi.y * w + gi.x;
    const d = distGrid[gIdx];
    if (d <= 0) continue;
    const cell = floor.tiles[gIdx];
    if (!cell?.explored || cell.type === TileType.Chasm || cell.type === TileType.Lava) continue;
    const iKey = `item:${gi.x},${gi.y}`;
    const tKey = `tile:${gi.x},${gi.y}`;
    if (blacklist.has(iKey) || blacklist.has(tKey) || claimedTargets.has(iKey)) continue;
    if (occupied.has(gIdx)) continue;
    let priority = 10;
    if (gi.item.templateId === 'amulet_of_yendor') priority = 100;
    else if (gi.item.templateId === 'iron_key') priority = 35;
    else if (gi.item.category === 'food' && hero.hunger >= 200) priority = 28;
    else if (gi.item.category === 'potion' || gi.item.category === 'scroll') priority = 20;
    else if (gi.item.category === 'weapon' || gi.item.category === 'armor' || gi.item.category === 'ring' || gi.item.category === 'wand') priority = 22;
    else if (gi.item.category === 'gold') priority = 14;
    items.push({ x: gi.x, y: gi.y, dist: d, priority, name: gi.item.name });
  }

  const exitIdx = floor.exit.y * w + floor.exit.x;
  const exitCell = floor.tiles[exitIdx];
  const stairsDist = exitCell?.explored ? distGrid[exitIdx] : -1;

  frontiers.sort((a, b) => a.dist - b.dist);
  items.sort((a, b) => b.priority - a.priority || a.dist - b.dist);
  chests.sort((a, b) => a.dist - b.dist);
  lockedDoors.sort((a, b) => a.dist - b.dist);

  return {
    frontiers,
    items,
    chests,
    lockedDoors,
    stairsReachable: stairsDist >= 0,
    stairsDist,
  };
}

function hasUnexploredNearby(floor: DungeonFloor, x: number, y: number): boolean {
  for (const d of DIRS_8) {
    const nb = getTile(floor, x + d.dx, y + d.dy);
    if (nb && !nb.explored && isPassable(nb.type, false) && nb.type !== TileType.Lava) {
      return true;
    }
  }
  return false;
}

/**
 * Check if hero is standing in a doorway or 1-tile chokepoint and should proactively step aside
 * so teammates (especially humans) can pass freely without getting blocked.
 * Works in both exploration (any nearby human within 4 tiles, or proactively stepping into a room)
 * and combat (when a human is within 3 tiles behind a doorway).
 */
function tryYieldDoorway(
  state: CoopGameState,
  floor: DungeonFloor,
  hero: CoopHero,
  occupied: Set<number>,
  opts: { allowCombat?: boolean; visibleHostiles?: Enemy[]; evenWithoutHuman?: boolean } = {}
): BotDecision | null {
  const here = getTile(floor, hero.x, hero.y);
  if (!here) return null;
  const onDoorTile = here.type === TileType.DoorOpen || here.type === TileType.DoorClosed;
  const onChoke = isDoorwayOrChoke(floor, hero.x, hero.y);
  if (!onDoorTile && !onChoke) return null;

  if (state.turnMode === 'combat' && !opts.allowCombat) return null;
  if (state.turnMode === 'combat' && !onDoorTile) return null;

  const nearbyHumans = state.heroOrder
    .map((id) => state.heroes[id])
    .filter(
      (a) =>
        a &&
        a.id !== hero.id &&
        !a.isBot &&
        a.connected &&
        !a.dead &&
        !a.downed &&
        chebyshev(hero.x, hero.y, a.x, a.y) <= (state.turnMode === 'combat' ? 3 : 4)
    )
    .sort((a, b) => chebyshev(hero.x, hero.y, a.x, a.y) - chebyshev(hero.x, hero.y, b.x, b.y));

  // Only proactively interrupt our route to yield a doorway when a human teammate is nearby (or when parking/waiting).
  if (nearbyHumans.length === 0 && !opts.evenWithoutHuman) return null;
  // On a non-door corridor choke, only yield if a human is within 2 tiles (or when parking/waiting).
  if (!onDoorTile && !opts.evenWithoutHuman && chebyshev(hero.x, hero.y, nearbyHumans[0].x, nearbyHumans[0].y) > 2) {
    return null;
  }

  const nearestHuman = nearbyHumans[0] ?? null;
  const lev = hasStatus(hero.statuses, 'levitation');
  const hostiles = opts.visibleHostiles ?? [];

  let best: { dx: number; dy: number; score: number } | null = null;
  for (const d of DIRS_8) {
    const nx = hero.x + d.dx;
    const ny = hero.y + d.dy;
    if (!canStepTo(floor, hero, nx, ny, occupied)) continue;
    if (isTileHazard(floor, nx, ny, lev) > 0) continue;
    const cell = getTile(floor, nx, ny);
    if (!cell || isDoorwayOrChoke(floor, nx, ny)) continue;

    // Count passable neighbors (room interiors have openness >= 3)
    const openness = DIRS_4.filter((dd) => {
      const c = getTile(floor, nx + dd.dx, ny + dd.dy);
      return Boolean(c && isPassable(c.type, lev));
    }).length;
    if (openness < 3) continue;

    let score = openness * 4;
    if (nearestHuman) {
      // Strongly prefer stepping AWAY from the human (i.e. clearing into the room ahead instead of backing into them!)
      const distBefore = chebyshev(hero.x, hero.y, nearestHuman.x, nearestHuman.y);
      const distAfter = chebyshev(nx, ny, nearestHuman.x, nearestHuman.y);
      score += (distAfter - distBefore) * 6;
    }
    // In combat, avoid stepping adjacent to extra enemies if fragile, and reward keeping LOS to foes
    if (state.turnMode === 'combat' && hostiles.length > 0) {
      const minFoeDist = hostiles.reduce((m, e) => Math.min(m, chebyshev(nx, ny, e.x, e.y)), 99);
      const isRanged = hero.heroClass === 'mage' || hero.heroClass === 'huntress';
      if (isRanged && minFoeDist <= 1) score -= 12;
      if (hasClearLOS(floor, nx, ny, hostiles[0].x, hostiles[0].y)) score += 6;
    }

    if (!best || score > best.score) {
      best = { dx: d.dx, dy: d.dy, score };
    }
  }
  if (!best) return null;

  return {
    command: { type: 'move', dx: best.dx, dy: best.dy },
    label: 'Bot: Clear Doorway',
    mode: 'yield',
    objective: { kind: 'yield', x: hero.x + best.dx, y: hero.y + best.dy, label: 'Clearing doorway' },
    destination: { x: hero.x + best.dx, y: hero.y + best.dy },
    targetX: hero.x + best.dx,
    targetY: hero.y + best.dy,
    reason: nearestHuman
      ? `Clearing doorway/choke so ${nearestHuman.playerName} can pass`
      : 'Stepping off doorway threshold into open room',
  };
}

/** Choose a tactical kick target if kicking shoves the enemy into a chasm, lava, trap, or wall. */
function findTacticalKick(floor: DungeonFloor, hero: CoopHero, adjEnemies: Enemy[]): Enemy | null {
  for (const e of adjEnemies) {
    if (e.isBoss || e.kind === 'golem' || e.kind === 'gaol_bulwark' || e.scale >= 1.2) continue;
    const kdx = Math.sign(e.x - hero.x);
    const kdy = Math.sign(e.y - hero.y);
    const dest = getTile(floor, e.x + kdx, e.y + kdy);
    if (!dest) continue;
    if (
      dest.type === TileType.Chasm ||
      dest.type === TileType.Lava ||
      dest.type === TileType.TrapRevealed ||
      isSolid(dest.type)
    ) {
      return e;
    }
  }
  return null;
}

/** Evaluate whether a ranged/caster class should kite 1 step back from a melee enemy. */
function findKiteStep(
  floor: DungeonFloor,
  hero: CoopHero,
  nearestEnemy: Enemy,
  allEnemies: Enemy[],
  occupied: Set<number>
): { dx: number; dy: number } | null {
  const lev = hasStatus(hero.statuses, 'levitation');
  let best: { dx: number; dy: number; score: number } | null = null;
  for (const d of DIRS_8) {
    const nx = hero.x + d.dx;
    const ny = hero.y + d.dy;
    if (!canStepTo(floor, hero, nx, ny, occupied)) continue;
    if (isTileHazard(floor, nx, ny, lev) > 0) continue;
    const distFromTarget = chebyshev(nx, ny, nearestEnemy.x, nearestEnemy.y);
    if (distFromTarget < 2) continue;
    // Don't kite directly into another enemy
    const minOtherDist = allEnemies.reduce((m, e) => Math.min(m, chebyshev(nx, ny, e.x, e.y)), 99);
    if (minOtherDist <= 1) continue;
    const losBonus = hasClearLOS(floor, nx, ny, nearestEnemy.x, nearestEnemy.y) ? 10 : 0;
    const score = distFromTarget * 3 + minOtherDist * 2 + losBonus;
    if (!best || score > best.score) best = { dx: d.dx, dy: d.dy, score };
  }
  return best ? { dx: best.dx, dy: best.dy } : null;
}

/** Find a safe retreat step away from visible hostile threats. */
function findRetreatStep(
  state: CoopGameState,
  floor: DungeonFloor,
  hero: CoopHero,
  threats: Enemy[],
  occupied: Set<number>
): { dx: number; dy: number } | null {
  const lev = hasStatus(hero.statuses, 'levitation');
  const healthyAllies = state.heroOrder
    .map((id) => state.heroes[id])
    .filter((a) => a && a.id !== hero.id && !a.dead && !a.downed && a.hp > a.maxHp * 0.5);
  let best: { dx: number; dy: number; score: number } | null = null;
  const curMinDist = threats.reduce((m, e) => Math.min(m, chebyshev(hero.x, hero.y, e.x, e.y)), 99);

  for (const d of DIRS_8) {
    const nx = hero.x + d.dx;
    const ny = hero.y + d.dy;
    if (!canStepTo(floor, hero, nx, ny, occupied)) continue;
    const hazard = isTileHazard(floor, nx, ny, lev);
    if (hazard > 0) continue;
    const minThreatDist = threats.reduce((m, e) => Math.min(m, chebyshev(nx, ny, e.x, e.y)), 99);
    if (minThreatDist <= curMinDist) continue;
    let allyBonus = 0;
    if (healthyAllies.length > 0) {
      const nearestAllyDist = healthyAllies.reduce((m, a) => Math.min(m, chebyshev(nx, ny, a.x, a.y)), 99);
      allyBonus = Math.max(0, 6 - nearestAllyDist);
    }
    const score = minThreatDist * 5 + allyBonus;
    if (!best || score > best.score) best = { dx: d.dx, dy: d.dy, score };
  }
  return best ? { dx: best.dx, dy: best.dy } : null;
}

/** Select the best available offensive ranged item (bow, staff, wand, or thrown weapon). */
function findRangedAttackItem(
  hero: CoopHero,
  dist: number,
  preferRanged: boolean
): { kind: 'zap' | 'throw'; item: Item } | null {
  if (hero.heroClass === 'huntress') {
    const bow = hero.inventory.find((i) => i.templateId === 'spirit_bow');
    if (bow && dist >= 2 && dist <= 7) return { kind: 'zap', item: bow };
  }
  if (
    hero.equipment.weapon?.templateId === 'mages_staff' &&
    (hero.equipment.weapon.charges ?? 0) > 0 &&
    dist <= 6 &&
    (dist >= 2 || preferRanged)
  ) {
    return { kind: 'zap', item: hero.equipment.weapon };
  }
  const offensiveWand = hero.inventory.find(
    (i) => OFFENSIVE_WANDS.has(i.templateId) && (i.charges ?? 0) > 0 && dist <= 6
  );
  if (offensiveWand && (dist >= 2 || preferRanged)) {
    return { kind: 'zap', item: offensiveWand };
  }
  const bow = hero.inventory.find((i) => i.templateId === 'spirit_bow');
  if (bow && dist >= 2 && dist <= 7) return { kind: 'zap', item: bow };

  if (dist >= 2 && dist <= 5) {
    const thrown = hero.inventory.find(
      (i) => i.category === 'thrown' && i.templateId !== 'smoke_bomb'
    );
    if (thrown) return { kind: 'throw', item: thrown };
  }
  return null;
}

/**
 * Main structured decision engine for autonomous bots (and disconnected human AI takeover).
 */
export function evaluateBotDecision(ctx: BotEvaluationContext): BotDecision {
  const { state, floor, hero } = ctx;
  const bs = ensureBotState(hero, floor.depth);
  const blacklist = new Set(bs.blacklistedTargets);
  const claimedTargets = ctx.claimedTargets ?? new Set<string>();
  const { hardOccupied } = buildOccupancySets(state, floor, hero, ctx.reservedTiles);
  const lev = hasStatus(hero.statuses, 'levitation');

  const isFragile = hero.heroClass === 'mage' || hero.heroClass === 'huntress' || hero.heroClass === 'rogue';
  const isRangedClass = hero.heroClass === 'mage' || hero.heroClass === 'huntress';
  const healThreshold = isFragile ? 0.5 : 0.42;

  // Visible hostile enemies ONLY (strictly respects fog of war and ignores allied wards/corrupted allies)
  const visibleHostiles = floor.enemies
    .filter((e) => e.hp > 0 && !e.isAlly && Boolean(getTile(floor, e.x, e.y)?.visible))
    .sort((a, b) => {
      // Prioritize enemies threatening adjacent allies or lowest HP, then distance
      const da = chebyshev(hero.x, hero.y, a.x, a.y);
      const db = chebyshev(hero.x, hero.y, b.x, b.y);
      if (da !== db) return da - db;
      return a.hp - b.hp;
    });

  const adjEnemies = visibleHostiles.filter((e) => chebyshev(hero.x, hero.y, e.x, e.y) === 1);

  // ---------------------------------------------------------------------------
  // 1. IMMEDIATE HAZARD ESCAPE (Fire / Gas / Lava)
  // ---------------------------------------------------------------------------
  const currentHazard = isTileHazard(floor, hero.x, hero.y, lev);
  if (currentHazard > 0) {
    let bestSafe: { dx: number; dy: number; hazard: number } | null = null;
    for (const d of DIRS_8) {
      const nx = hero.x + d.dx;
      const ny = hero.y + d.dy;
      if (!canStepTo(floor, hero, nx, ny, hardOccupied)) continue;
      const hScore = isTileHazard(floor, nx, ny, lev);
      if (hScore < currentHazard && (!bestSafe || hScore < bestSafe.hazard)) {
        bestSafe = { dx: d.dx, dy: d.dy, hazard: hScore };
      }
    }
    if (bestSafe) {
      const tx = hero.x + bestSafe.dx;
      const ty = hero.y + bestSafe.dy;
      return finalize(bs, {
        command: { type: 'move', dx: bestSafe.dx, dy: bestSafe.dy },
        label: 'Bot: Escape Hazard',
        mode: 'retreat',
        objective: { kind: 'hazard_escape', x: tx, y: ty, label: 'Escaping hazard' },
        destination: { x: tx, y: ty },
        targetX: tx,
        targetY: ty,
        reason: `Escaping tile hazard (score ${currentHazard} -> ${bestSafe.hazard})`,
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 2. EMERGENCY SURVIVAL: HEALING & SELF-DEFENSE
  // ---------------------------------------------------------------------------
  const hpRatio = hero.hp / Math.max(1, hero.maxHp);
  if (hpRatio <= healThreshold) {
    const healPot = hero.inventory.find(
      (i) => i.templateId === 'potion_healing' && isItemKnown(state, i)
    );
    if (healPot) {
      return finalize(bs, {
        command: { type: 'use_item', itemId: healPot.id },
        label: 'Bot: Heal Potion',
        mode: 'heal',
        objective: null,
        destination: null,
        reason: `HP low (${hero.hp}/${hero.maxHp}); drinking known Healing Potion`,
      });
    }
    if (hero.dewVial >= 2 && hero.hp < hero.maxHp) {
      return finalize(bs, {
        command: { type: 'drink_dew' },
        label: 'Bot: Drink Aether',
        mode: 'heal',
        objective: null,
        destination: null,
        reason: `HP low (${hero.hp}/${hero.maxHp}); drinking Aether vial (${hero.dewVial} drops)`,
      });
    }
    const shieldPot = hero.inventory.find(
      (i) => i.templateId === 'potion_shielding' && isItemKnown(state, i)
    );
    if (shieldPot && visibleHostiles.length > 0 && hero.shield < 4) {
      return finalize(bs, {
        command: { type: 'use_item', itemId: shieldPot.id },
        label: 'Bot: Shield Potion',
        mode: 'heal',
        objective: null,
        destination: null,
        reason: `HP low in combat; drinking Shielding Potion`,
      });
    }
    // Lampbearer self-shield aura
    if (hero.heroClass === 'cleric' && hero.shield < 4) {
      const tome = hero.inventory.find((i) => i.templateId === 'holy_tome' && (i.charges ?? 0) > 0);
      if (tome) {
        return finalize(bs, {
          command: { type: 'zap_item', itemId: tome.id, tx: hero.x, ty: hero.y },
          label: 'Bot: Shield Aura',
          mode: 'heal',
          objective: { kind: 'ally_support', x: hero.x, y: hero.y, label: 'Casting Shield of Light' },
          destination: null,
          targetX: hero.x,
          targetY: hero.y,
          reason: `HP low; radiating Shield of Light`,
        });
      }
    }
    // Nightblade emergency smoke cloak
    if (hero.heroClass === 'rogue' && adjEnemies.length > 0 && !hasStatus(hero.statuses, 'invisibility')) {
      const cloak = hero.inventory.find((i) => i.templateId === 'cloak_of_shadows' && (i.charges ?? 0) > 0);
      if (cloak) {
        return finalize(bs, {
          command: { type: 'activate_cloak' },
          label: 'Bot: Smoke Vanish',
          mode: 'retreat',
          objective: null,
          destination: null,
          reason: `Low HP in melee; activating Smokeweave Mantle`,
        });
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. HUNGER MANAGEMENT
  // ---------------------------------------------------------------------------
  if (hero.hunger >= 320 || (adjEnemies.length === 0 && hero.hunger >= 260 && hpRatio < 0.85)) {
    const food = hero.inventory.find((i) => i.category === 'food');
    if (food) {
      return finalize(bs, {
        command: { type: 'use_item', itemId: food.id },
        label: `Bot: Eat ${food.name}`,
        mode: 'heal',
        objective: null,
        destination: null,
        reason: `Hunger ${hero.hunger}; eating ${food.name}`,
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 4. RESCUE DOWNED TEAMMATE
  // ---------------------------------------------------------------------------
  const downedAllies = state.heroOrder
    .map((id) => state.heroes[id])
    .filter((a) => a && a.id !== hero.id && a.downed && !a.dead)
    .sort((a, b) => a.bleedoutTurns - b.bleedoutTurns || chebyshev(hero.x, hero.y, a.x, a.y) - chebyshev(hero.x, hero.y, b.x, b.y));

  for (const ally of downedAllies) {
    const dist = chebyshev(hero.x, hero.y, ally.x, ally.y);
    if (dist <= 1) {
      return finalize(bs, {
        command: { type: 'revive', targetHeroId: ally.id },
        label: `Bot: Revive ${ally.playerName}`,
        mode: 'rescue',
        objective: { kind: 'downed_ally', targetId: ally.id, x: ally.x, y: ally.y, label: `Reviving ${ally.playerName}` },
        destination: { x: ally.x, y: ally.y },
        targetX: ally.x,
        targetY: ally.y,
        reason: `Adjacent to downed teammate ${ally.playerName}; reviving immediately`,
      });
    }
    const rescueStep = computeBotPathStep(state, floor, hero, ally.x, ally.y, {
      allowGoalOccupied: true,
      reservedTiles: ctx.reservedTiles,
      allowSwapWithAlly: true,
    });
    if (rescueStep) {
      const tx = hero.x + rescueStep.dx;
      const ty = hero.y + rescueStep.dy;
      return finalize(bs, {
        command: { type: 'move', dx: rescueStep.dx, dy: rescueStep.dy },
        label: `Bot: Rescue ${ally.playerName}`,
        mode: 'rescue',
        objective: { kind: 'downed_ally', targetId: ally.id, x: ally.x, y: ally.y, label: `Rescuing ${ally.playerName}` },
        destination: { x: ally.x, y: ally.y },
        targetX: tx,
        targetY: ty,
        reason: `Pathing ${rescueStep.pathLength} tiles to rescue downed ${ally.playerName}`,
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 5. SUPPORT INJURED TEAMMATES (Lampbearer Shield / Nightblade Smoke Cloak)
  // ---------------------------------------------------------------------------
  if (visibleHostiles.length > 0) {
    if (hero.heroClass === 'cleric') {
      const tome = hero.inventory.find((i) => i.templateId === 'holy_tome' && (i.charges ?? 0) > 0);
      if (tome) {
        const needyAlly = state.heroOrder
          .map((id) => state.heroes[id])
          .filter(
            (a) =>
              a &&
              a.id !== hero.id &&
              !a.dead &&
              !a.downed &&
              a.shield < 4 &&
              a.hp <= a.maxHp * 0.65 &&
              chebyshev(hero.x, hero.y, a.x, a.y) <= 5
          )
          .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
        if (needyAlly) {
          const d = chebyshev(hero.x, hero.y, needyAlly.x, needyAlly.y);
          // Self-cast radiates to allies within 2 tiles AND shields self!
          const castX = d <= 2 ? hero.x : needyAlly.x;
          const castY = d <= 2 ? hero.y : needyAlly.y;
          return finalize(bs, {
            command: { type: 'zap_item', itemId: tome.id, tx: castX, ty: castY },
            label: `Bot: Shield ${needyAlly.playerName}`,
            mode: 'combat',
            objective: { kind: 'ally_support', targetId: needyAlly.id, x: castX, y: castY, label: `Shielding ${needyAlly.playerName}` },
            destination: null,
            targetX: castX,
            targetY: castY,
            reason: `Supporting injured ally ${needyAlly.playerName} with Ember Psalter`,
          });
        }
      }
    }
    if (hero.heroClass === 'rogue') {
      const cloak = hero.inventory.find((i) => i.templateId === 'cloak_of_shadows' && (i.charges ?? 0) > 0);
      if (cloak) {
        const adjacentInjured = state.heroOrder
          .map((id) => state.heroes[id])
          .find(
            (a) =>
              a &&
              a.id !== hero.id &&
              !a.dead &&
              !a.downed &&
              a.hp <= a.maxHp * 0.5 &&
              !hasStatus(a.statuses, 'invisibility') &&
              chebyshev(hero.x, hero.y, a.x, a.y) <= 1
          );
        if (adjacentInjured) {
          return finalize(bs, {
            command: { type: 'activate_cloak' },
            label: `Bot: Cloak ${adjacentInjured.playerName}`,
            mode: 'combat',
            objective: { kind: 'ally_support', targetId: adjacentInjured.id, label: `Smoke-cloaking ${adjacentInjured.playerName}` },
            destination: null,
            reason: `Protecting injured adjacent ally ${adjacentInjured.playerName} with Smoke Bomb`,
          });
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 6. TACTICAL RETREAT WHEN OVERWHELMED (Critically low HP, no heals, melee threat)
  // ---------------------------------------------------------------------------
  if (hpRatio <= 0.3 && adjEnemies.length > 0 && (adjEnemies.length >= 2 || hpRatio <= 0.22)) {
    const retreat = findRetreatStep(state, floor, hero, visibleHostiles, hardOccupied);
    if (retreat) {
      const tx = hero.x + retreat.dx;
      const ty = hero.y + retreat.dy;
      return finalize(bs, {
        command: { type: 'move', dx: retreat.dx, dy: retreat.dy },
        label: 'Bot: Retreat',
        mode: 'retreat',
        objective: { kind: 'enemy', x: tx, y: ty, label: 'Retreating from danger' },
        destination: { x: tx, y: ty },
        targetX: tx,
        targetY: ty,
        reason: `Critically low HP (${hero.hp}/${hero.maxHp}) next to ${adjEnemies.length} foe(s); retreating`,
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 7. CLASS-SPECIFIC COMBAT EVALUATION
  // ---------------------------------------------------------------------------
  if (visibleHostiles.length > 0) {
    // 7a. Bladedancer Weapon Ability (range <= 2)
    if (hero.heroClass === 'duelist' && hero.weaponCharges > 0) {
      const artTarget = visibleHostiles.find((e) => chebyshev(hero.x, hero.y, e.x, e.y) <= 2);
      if (artTarget) {
        return finalize(bs, {
          command: { type: 'duelist_ability', tx: artTarget.x, ty: artTarget.y },
          label: `Bot: Weapon Art (${artTarget.name})`,
          mode: 'combat',
          objective: { kind: 'enemy', targetId: artTarget.id, x: artTarget.x, y: artTarget.y, label: `Weapon Art on ${artTarget.name}` },
          destination: { x: artTarget.x, y: artTarget.y },
          targetX: artTarget.x,
          targetY: artTarget.y,
          reason: `Unleashing Bladedancer Weapon Art on ${artTarget.name}`,
        });
      }
    }

    // 7b. Ranged class kiting when a melee foe closes to distance 1 (if safe kite tile exists & has ranged ammo)
    if (isRangedClass && adjEnemies.length > 0) {
      const hasRanged = findRangedAttackItem(hero, 2, true);
      if (hasRanged) {
        const kite = findKiteStep(floor, hero, adjEnemies[0], visibleHostiles, hardOccupied);
        if (kite && bs.stuckCount === 0) {
          const tx = hero.x + kite.dx;
          const ty = hero.y + kite.dy;
          return finalize(bs, {
            command: { type: 'move', dx: kite.dx, dy: kite.dy },
            label: `Bot: Kite ${adjEnemies[0].name}`,
            mode: 'combat',
            objective: { kind: 'enemy', targetId: adjEnemies[0].id, x: tx, y: ty, label: `Kiting ${adjEnemies[0].name}` },
            destination: { x: tx, y: ty },
            targetX: tx,
            targetY: ty,
            reason: `Ranged class (${hero.heroClass}) kiting back from adjacent ${adjEnemies[0].name}`,
          });
        }
      }
    }

    // 7c. Vanguard tactical Kick into trap / chasm / lava / wall
    if (hero.heroClass === 'warrior' && adjEnemies.length > 0) {
      const kickTarget = findTacticalKick(floor, hero, adjEnemies);
      if (kickTarget) {
        return finalize(bs, {
          command: { type: 'kick', tx: kickTarget.x, ty: kickTarget.y },
          label: `Bot: Kick ${kickTarget.name}`,
          mode: 'combat',
          objective: { kind: 'enemy', targetId: kickTarget.id, x: kickTarget.x, y: kickTarget.y, label: `Kicking ${kickTarget.name}` },
          destination: { x: kickTarget.x, y: kickTarget.y },
          targetX: kickTarget.x,
          targetY: kickTarget.y,
          reason: `Tactical kick on ${kickTarget.name} into hazard/wall`,
        });
      }
    }

    // 7d. Melee attack adjacent enemy (prefer flanked targets for +20% bonus, then lowest HP)
    if (adjEnemies.length > 0) {
      const sortedAdj = [...adjEnemies].sort((a, b) => {
        const aFlanked = state.heroOrder.some(
          (id) =>
            id !== hero.id &&
            state.heroes[id] &&
            !state.heroes[id].dead &&
            !state.heroes[id].downed &&
            chebyshev(state.heroes[id].x, state.heroes[id].y, a.x, a.y) <= 1
        )
          ? 1
          : 0;
        const bFlanked = state.heroOrder.some(
          (id) =>
            id !== hero.id &&
            state.heroes[id] &&
            !state.heroes[id].dead &&
            !state.heroes[id].downed &&
            chebyshev(state.heroes[id].x, state.heroes[id].y, b.x, b.y) <= 1
        )
          ? 1
          : 0;
        if (aFlanked !== bFlanked) return bFlanked - aFlanked;
        return a.hp - b.hp;
      });
      const target = sortedAdj[0];
      return finalize(bs, {
        command: { type: 'move', dx: Math.sign(target.x - hero.x), dy: Math.sign(target.y - hero.y) },
        label: `Bot: Attack ${target.name}`,
        mode: 'combat',
        objective: { kind: 'enemy', targetId: target.id, x: target.x, y: target.y, label: `Attacking ${target.name}` },
        destination: { x: target.x, y: target.y },
        targetX: target.x,
        targetY: target.y,
        reason: `Melee strike on adjacent ${target.name} (${target.hp}/${target.maxHp} HP)`,
      });
    }

    // 7e. If standing on a doorway tile while a human teammate is right behind us, step clear of the doorway first
    // (unless adjacent to a melee foe we need to strike immediately)
    if (adjEnemies.length === 0 && hero.isBot) {
      const combatYield = tryYieldDoorway(state, floor, hero, hardOccupied, {
        allowCombat: true,
        visibleHostiles,
      });
      if (combatYield) return finalize(bs, combatYield);
    }

    // 7f. Ranged engagement (Bow, Staff, Wands, Thrown weapons)
    for (const target of visibleHostiles) {
      const dist = chebyshev(hero.x, hero.y, target.x, target.y);
      if (dist > 7 || !hasClearLOS(floor, hero.x, hero.y, target.x, target.y)) continue;
      const ranged = findRangedAttackItem(hero, dist, isRangedClass);
      if (ranged) {
        return finalize(bs, {
          command:
            ranged.kind === 'zap'
              ? { type: 'zap_item', itemId: ranged.item.id, tx: target.x, ty: target.y }
              : { type: 'throw_item', itemId: ranged.item.id, tx: target.x, ty: target.y },
          label: `Bot: ${ranged.kind === 'zap' ? 'Zap' : 'Throw'} ${target.name}`,
          mode: 'combat',
          objective: { kind: 'enemy', targetId: target.id, x: target.x, y: target.y, label: `Shooting ${target.name}` },
          destination: { x: target.x, y: target.y },
          targetX: target.x,
          targetY: target.y,
          reason: `Ranged ${ranged.kind} (${ranged.item.name}) at ${target.name} (dist=${dist})`,
        });
      }
    }

    // 7f. Nightblade cloak ambush before closing distance
    if (
      hero.heroClass === 'rogue' &&
      !hasStatus(hero.statuses, 'invisibility') &&
      chebyshev(hero.x, hero.y, visibleHostiles[0].x, visibleHostiles[0].y) <= 3 &&
      visibleHostiles[0].hp >= 12
    ) {
      const cloak = hero.inventory.find((i) => i.templateId === 'cloak_of_shadows' && (i.charges ?? 0) > 1);
      if (cloak) {
        return finalize(bs, {
          command: { type: 'activate_cloak' },
          label: 'Bot: Ambush Cloak',
          mode: 'combat',
          objective: { kind: 'enemy', targetId: visibleHostiles[0].id, label: 'Cloaking for ambush' },
          destination: null,
          reason: `Cloaking for surprise strike against ${visibleHostiles[0].name}`,
        });
      }
    }

    // 7g. Advance toward nearest reachable visible enemy
    for (const target of visibleHostiles) {
      const eKey = `enemy:${target.id}`;
      if (blacklist.has(eKey) && visibleHostiles.length > 1) continue;
      const step = computeBotPathStep(state, floor, hero, target.x, target.y, {
        allowGoalOccupied: true,
        reservedTiles: ctx.reservedTiles,
        allowSwapWithAlly: true,
      });
      if (step) {
        const tx = hero.x + step.dx;
        const ty = hero.y + step.dy;
        return finalize(bs, {
          command: { type: 'move', dx: step.dx, dy: step.dy },
          label: `Bot: Advance (${target.name})`,
          mode: 'combat',
          objective: { kind: 'enemy', targetId: target.id, x: target.x, y: target.y, label: `Engaging ${target.name}` },
          destination: { x: target.x, y: target.y },
          targetX: tx,
          targetY: ty,
          reason: `Advancing ${step.pathLength} tiles toward visible ${target.name}`,
        });
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 8. CLEAR DOORWAY FIRST IF A HUMAN TEAMMATE IS NEARBY (never pause on a doorway to swap gear!)
  // ---------------------------------------------------------------------------
  if (hero.isBot && state.turnMode === 'exploration') {
    const yieldDecision = tryYieldDoorway(state, floor, hero, hardOccupied);
    if (yieldDecision) {
      return finalize(bs, yieldDecision);
    }
  }

  // ---------------------------------------------------------------------------
  // 8b. EQUIPMENT, STRENGTH, UPGRADES, AND MAPPING (OUT OF IMMEDIATE MELEE)
  // ---------------------------------------------------------------------------
  if (adjEnemies.length === 0) {
    // Drink identified Strength Potion immediately
    const strPot = hero.inventory.find((i) => i.templateId === 'potion_strength' && isItemKnown(state, i));
    if (strPot) {
      return finalize(bs, {
        command: { type: 'use_item', itemId: strPot.id },
        label: 'Bot: Drink Strength',
        mode: 'loot',
        objective: null,
        destination: null,
        reason: 'Drinking identified Potion of Strength',
      });
    }

    // Equip strictly better weapon
    if (!hero.equipment.weapon?.cursed) {
      const curWep = hero.equipment.weapon ? gearScore(hero.equipment.weapon, hero.strength) : -1;
      const betterWep = hero.inventory
        .filter((i) => i.category === 'weapon' && !(i.cursed && i.cursedKnown) && (i.strReq ?? 10) <= hero.strength)
        .sort((a, b) => gearScore(b, hero.strength) - gearScore(a, hero.strength))[0];
      if (betterWep && gearScore(betterWep, hero.strength) > curWep + 0.5) {
        return finalize(bs, {
          command: { type: 'equip_item', itemId: betterWep.id },
          label: `Bot: Equip ${betterWep.name}`,
          mode: 'loot',
          objective: null,
          destination: null,
          reason: `Equipping better weapon ${betterWep.name}`,
        });
      }
    }

    // Equip strictly better armor
    if (!hero.equipment.armor?.cursed) {
      const curArm = hero.equipment.armor ? gearScore(hero.equipment.armor, hero.strength) : -1;
      const betterArm = hero.inventory
        .filter((i) => i.category === 'armor' && !(i.cursed && i.cursedKnown) && (i.strReq ?? 10) <= hero.strength)
        .sort((a, b) => gearScore(b, hero.strength) - gearScore(a, hero.strength))[0];
      if (betterArm && gearScore(betterArm, hero.strength) > curArm + 0.5) {
        return finalize(bs, {
          command: { type: 'equip_item', itemId: betterArm.id },
          label: `Bot: Equip ${betterArm.name}`,
          mode: 'loot',
          objective: null,
          destination: null,
          reason: `Equipping better armor ${betterArm.name}`,
        });
      }
    }

    // Equip ring if slot empty
    if (!hero.equipment.ring) {
      const ring = hero.inventory.find((i) => i.category === 'ring' && !(i.cursed && i.cursedKnown));
      if (ring) {
        return finalize(bs, {
          command: { type: 'equip_item', itemId: ring.id },
          label: `Bot: Equip ${ring.name}`,
          mode: 'loot',
          objective: null,
          destination: null,
          reason: `Equipping ${ring.name} into empty ring slot`,
        });
      }
    }

    // Read identified Scroll of Upgrade on primary gear
    const upg = hero.inventory.find((i) => i.templateId === 'scroll_upgrade' && isItemKnown(state, i));
    if (upg) {
      const wep = hero.equipment.weapon;
      const arm = hero.equipment.armor;
      const targetItem = wep && arm ? (arm.level < wep.level ? arm : wep) : wep ?? arm;
      if (targetItem) {
        return finalize(bs, {
          command: { type: 'use_item', itemId: upg.id, targetItemId: targetItem.id },
          label: `Bot: Upgrade ${targetItem.name}`,
          mode: 'loot',
          objective: null,
          destination: null,
          reason: `Upgrading ${targetItem.name} with Scroll of Upgrade`,
        });
      }
    }

    // Read Magic Mapping if floor is still mostly unexplored
    const mapScroll = hero.inventory.find((i) => i.templateId === 'scroll_magic_mapping' && isItemKnown(state, i));
    if (mapScroll && state.turnMode === 'exploration') {
      const exploredCount = floor.tiles.filter((t) => t.explored).length;
      if (exploredCount < floor.tiles.length * 0.45) {
        return finalize(bs, {
          command: { type: 'use_item', itemId: mapScroll.id },
          label: 'Bot: Magic Mapping',
          mode: 'explore',
          objective: null,
          destination: null,
          reason: 'Reading Scroll of Magic Mapping to reveal floor layout for party',
        });
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 9. EXPLORATION, PARTY OBJECTIVES, LOOT, CHESTS, & STAIRS PROGRESSION
  // ---------------------------------------------------------------------------
  const connectedLivingHumans = state.heroOrder
    .map((id) => state.heroes[id])
    .filter((a) => a && a.id !== hero.id && !a.isBot && a.connected && !a.dead && !a.downed);

  // Bots treat the nearest living connected human as leader; a human evaluating AI never mutually chases another human
  const leader = hero.isBot
    ? connectedLivingHumans.sort(
        (a, b) => chebyshev(hero.x, hero.y, a.x, a.y) - chebyshev(hero.x, hero.y, b.x, b.y)
      )[0] ?? null
    : null;

  const humanWaitingAtStairs = connectedLivingHumans.find(
    (h) =>
      h.readyForStairs ||
      getTile(floor, h.x, h.y)?.type === TileType.StairsDown
  );

  const scan = findExplorationCandidates(state, floor, hero, hardOccupied, blacklist, claimedTargets);
  const bossBlocksExit = floor.depth % 5 === 0 && !floor.bossDefeated;
  const exitCell = getTile(floor, floor.exit.x, floor.exit.y);
  const exitExplored = Boolean(exitCell?.explored);

  const tryHeadToStairs = (reasonOverride?: string): BotDecision | null => {
    if (state.turnMode !== 'exploration' || bossBlocksExit || !exitExplored) return null;
    const stairTarget = humanWaitingAtStairs
      ? { x: humanWaitingAtStairs.x, y: humanWaitingAtStairs.y }
      : floor.exit;
    const distToStairs = chebyshev(hero.x, hero.y, stairTarget.x, stairTarget.y);

    // If standing on StairsDown and ready to descend (bot-only, human waiting at stairs, or human driving themselves), descend!
    if (hero.x === floor.exit.x && hero.y === floor.exit.y && exitCell?.type === TileType.StairsDown) {
      if (!hero.isBot || connectedLivingHumans.length === 0 || Boolean(humanWaitingAtStairs)) {
        return finalize(bs, {
          command: { type: 'stairs' },
          label: 'Bot: Descend Stairs',
          mode: 'stairs',
          objective: { kind: 'stairs', x: floor.exit.x, y: floor.exit.y, label: 'Descending stairs' },
          destination: { x: floor.exit.x, y: floor.exit.y },
          targetX: floor.exit.x,
          targetY: floor.exit.y,
          reason: reasonOverride ?? 'At floor exit and ready to descend with party',
        });
      }
    }

    // If another hero is standing directly on stairs, stand adjacent so we gather cleanly without colliding
    const stairsOccupiedByOther = hardOccupied.has(stairTarget.y * floor.width + stairTarget.x);
    if (stairsOccupiedByOther && distToStairs <= 2 && Boolean(humanWaitingAtStairs)) {
      return finalize(bs, {
        command: { type: 'wait' },
        label: 'Bot: Ready at Stairs',
        mode: 'stairs',
        objective: { kind: 'stairs', x: stairTarget.x, y: stairTarget.y, label: 'Ready at stairs' },
        destination: null,
        reason: `Gathered within ${distToStairs} tiles of ${humanWaitingAtStairs!.playerName} at stairs`,
      });
    }

    const goalPos = stairsOccupiedByOther
      ? findNearestAdjacentTile(floor, hero, stairTarget.x, stairTarget.y, hardOccupied) ?? stairTarget
      : stairTarget;

    const step = computeBotPathStep(state, floor, hero, goalPos.x, goalPos.y, {
      allowGoalOccupied: true,
      reservedTiles: ctx.reservedTiles,
      allowSwapWithAlly: true,
    });
    if (step) {
      const tx = hero.x + step.dx;
      const ty = hero.y + step.dy;
      return finalize(bs, {
        command: { type: 'move', dx: step.dx, dy: step.dy },
        label: 'Bot: Head to Stairs',
        mode: 'stairs',
        objective: { kind: 'stairs', x: stairTarget.x, y: stairTarget.y, label: 'Heading to stairs' },
        destination: { x: stairTarget.x, y: stairTarget.y },
        targetX: tx,
        targetY: ty,
        reason:
          reasonOverride ??
          (humanWaitingAtStairs
            ? `Regrouping at stairs with ${humanWaitingAtStairs.playerName}`
            : `Floor cleared; heading to Stairs Down (${step.pathLength} tiles)`),
      });
    }
    return null;
  };

  // 10a. Immediate Stairs Gathering if a human teammate is already waiting at the stairs
  if (humanWaitingAtStairs) {
    const stairDecision = tryHeadToStairs();
    if (stairDecision) return stairDecision;
  }

  // 10b. Regroup if far behind human leader (distance > 9)
  if (leader && chebyshev(hero.x, hero.y, leader.x, leader.y) > 9) {
    const regroupGoal = findNearestAdjacentTile(floor, hero, leader.x, leader.y, hardOccupied) ?? {
      x: leader.x,
      y: leader.y,
    };
    const step = computeBotPathStep(state, floor, hero, regroupGoal.x, regroupGoal.y, {
      allowGoalOccupied: true,
      reservedTiles: ctx.reservedTiles,
      allowSwapWithAlly: true,
    });
    if (step) {
      const tx = hero.x + step.dx;
      const ty = hero.y + step.dy;
      return finalize(bs, {
        command: { type: 'move', dx: step.dx, dy: step.dy },
        label: `Bot: Regroup (${leader.playerName})`,
        mode: 'regroup',
        objective: { kind: 'regroup', targetId: leader.id, x: leader.x, y: leader.y, label: `Regrouping with ${leader.playerName}` },
        destination: { x: regroupGoal.x, y: regroupGoal.y },
        targetX: tx,
        targetY: ty,
        reason: `Too far from ${leader.playerName} (${chebyshev(hero.x, hero.y, leader.x, leader.y)} tiles); regrouping`,
      });
    }
  }

  // 10c. Unlock reachable explored locked door when party holds a key
  if (state.turnMode === 'exploration' && scan.lockedDoors.length > 0) {
    for (const door of scan.lockedDoors) {
      const d = chebyshev(hero.x, hero.y, door.x, door.y);
      if (d === 1) {
        return finalize(bs, {
          command: { type: 'move', dx: door.x - hero.x, dy: door.y - hero.y },
          label: 'Bot: Unlock Door',
          mode: 'explore',
          objective: { kind: 'locked_door', x: door.x, y: door.y, label: 'Unlocking iron door' },
          destination: { x: door.x, y: door.y },
          targetX: door.x,
          targetY: door.y,
          reason: `Unlocking iron door at (${door.x},${door.y}) with shared key`,
        });
      }
      const adj = findNearestAdjacentTile(floor, hero, door.x, door.y, hardOccupied);
      if (adj) {
        const step = computeBotPathStep(state, floor, hero, adj.x, adj.y, {
          allowGoalOccupied: false,
          reservedTiles: ctx.reservedTiles,
          allowSwapWithAlly: true,
        });
        if (step) {
          return finalize(bs, {
            command: { type: 'move', dx: step.dx, dy: step.dy },
            label: 'Bot: To Locked Door',
            mode: 'explore',
            objective: { kind: 'locked_door', x: door.x, y: door.y, label: 'Approaching locked door' },
            destination: { x: door.x, y: door.y },
            targetX: hero.x + step.dx,
            targetY: hero.y + step.dy,
            reason: `Approaching locked door at (${door.x},${door.y})`,
          });
        }
      }
    }
  }

  // 10c2. Phase 4 clues a person could see: relight a cold sconce in view-range, help the explorer with spare food
  if (state.turnMode === 'exploration') {
    const interact = findDelveInteraction(floor, hero, blacklist, claimedTargets, leader ? 6 : 9);
    if (interact) {
      const { x, y, standX, standY, key, label } = interact;
      if (hero.x === standX && hero.y === standY) {
        claimedTargets.add(key);
        return finalize(bs, {
          command: { type: 'move', dx: x - hero.x, dy: y - hero.y },
          label: `Bot: ${label}`,
          mode: 'loot',
          objective: { kind: 'interact', x, y, label },
          destination: { x: standX, y: standY },
          targetX: x,
          targetY: y,
          reason: `${label} at (${x},${y})`,
        });
      }
      const step = computeBotPathStep(state, floor, hero, standX, standY, {
        allowGoalOccupied: false,
        reservedTiles: ctx.reservedTiles,
        allowSwapWithAlly: true,
      });
      if (step) {
        claimedTargets.add(key);
        return finalize(bs, {
          command: { type: 'move', dx: step.dx, dy: step.dy },
          label: `Bot: ${label}`,
          mode: 'loot',
          objective: { kind: 'interact', x, y, label },
          destination: { x: standX, y: standY },
          targetX: hero.x + step.dx,
          targetY: hero.y + step.dy,
          reason: `Heading to: ${label} at (${x},${y})`,
        });
      }
    }
  }

  // 10d. Open nearby explored unopened chests
  if (state.turnMode === 'exploration' && scan.chests.length > 0) {
    const maxChestDist = leader ? 10 : 40;
    for (const ch of scan.chests) {
      if (ch.dist > maxChestDist) break;
      // a hexed chest (its runes are plain to see) is only worth it at good health
      if (floor.chests.some((c) => c.cursed && c.x === ch.x && c.y === ch.y) && hero.hp < hero.maxHp * 0.7) continue;
      const d = chebyshev(hero.x, hero.y, ch.x, ch.y);
      if (d === 1) {
        claimedTargets.add(`chest:${ch.x},${ch.y}`);
        return finalize(bs, {
          command: { type: 'move', dx: ch.x - hero.x, dy: ch.y - hero.y },
          label: 'Bot: Open Chest',
          mode: 'loot',
          objective: { kind: 'chest', x: ch.x, y: ch.y, label: 'Opening chest' },
          destination: { x: ch.x, y: ch.y },
          targetX: ch.x,
          targetY: ch.y,
          reason: `Opening treasure chest at (${ch.x},${ch.y})`,
        });
      }
      const adj = findNearestAdjacentTile(floor, hero, ch.x, ch.y, hardOccupied);
      if (adj) {
        const step = computeBotPathStep(state, floor, hero, adj.x, adj.y, {
          allowGoalOccupied: false,
          reservedTiles: ctx.reservedTiles,
          allowSwapWithAlly: true,
        });
        if (step) {
          claimedTargets.add(`chest:${ch.x},${ch.y}`);
          return finalize(bs, {
            command: { type: 'move', dx: step.dx, dy: step.dy },
            label: 'Bot: Seek Chest',
            mode: 'loot',
            objective: { kind: 'chest', x: ch.x, y: ch.y, label: 'Approaching chest' },
            destination: { x: ch.x, y: ch.y },
            targetX: hero.x + step.dx,
            targetY: hero.y + step.dy,
            reason: `Moving toward treasure chest at (${ch.x},${ch.y})`,
          });
        }
      }
    }
  }

  // 10e. Collect useful explored ground loot
  if (state.turnMode === 'exploration' && scan.items.length > 0) {
    const maxItemDist = leader ? 8 : 40;
    for (const item of scan.items) {
      if (item.dist > maxItemDist) continue;
      if (leader && chebyshev(leader.x, leader.y, item.x, item.y) > 10) continue;
      const step = computeBotPathStep(state, floor, hero, item.x, item.y, {
        allowGoalOccupied: false,
        reservedTiles: ctx.reservedTiles,
        allowSwapWithAlly: true,
      });
      if (step) {
        claimedTargets.add(`item:${item.x},${item.y}`);
        const tx = hero.x + step.dx;
        const ty = hero.y + step.dy;
        return finalize(bs, {
          command: { type: 'move', dx: step.dx, dy: step.dy },
          label: `Bot: Loot ${item.name}`,
          mode: 'loot',
          objective: { kind: 'item', x: item.x, y: item.y, label: `Collecting ${item.name}` },
          destination: { x: item.x, y: item.y },
          targetX: tx,
          targetY: ty,
          reason: `Collecting ${item.name} at (${item.x},${item.y}) (dist=${step.pathLength})`,
        });
      }
    }
  }

  // 10f. Autonomous Exploration of Unexplored Frontiers & Closed Doors!
  if (state.turnMode === 'exploration' && scan.frontiers.length > 0) {
    // Prefer frontiers reasonably close to leader (if present), otherwise nearest frontier
    const rankedFrontiers = leader
      ? [...scan.frontiers].sort((a, b) => {
          const scoreA = a.dist + Math.max(0, chebyshev(leader.x, leader.y, a.x, a.y) - 7) * 1.5;
          const scoreB = b.dist + Math.max(0, chebyshev(leader.x, leader.y, b.x, b.y) - 7) * 1.5;
          return scoreA - scoreB;
        })
      : scan.frontiers;

    for (const f of rankedFrontiers.slice(0, 6)) {
      if (leader && chebyshev(leader.x, leader.y, f.x, f.y) > 12) continue;
      const step = computeBotPathStep(state, floor, hero, f.x, f.y, {
        allowGoalOccupied: false,
        reservedTiles: ctx.reservedTiles,
        allowSwapWithAlly: true,
      });
      if (step) {
        claimedTargets.add(`tile:${f.x},${f.y}`);
        const tx = hero.x + step.dx;
        const ty = hero.y + step.dy;
        return finalize(bs, {
          command: { type: 'move', dx: step.dx, dy: step.dy },
          label: 'Bot: Explore',
          mode: 'explore',
          objective: { kind: 'frontier', x: f.x, y: f.y, label: 'Exploring dungeon' },
          destination: { x: f.x, y: f.y },
          targetX: tx,
          targetY: ty,
          reason: `Exploring frontier (${f.x},${f.y}) (${step.pathLength} steps away)`,
        });
      }
    }
  }

  // 10f-2. All reachable local exploration/loot done -> head to floor exit if discovered!
  // (For bots with an active human who isn't at stairs yet, wait for human unless bot-only or floor is completely explored)
  if (!hero.isBot || connectedLivingHumans.length === 0) {
    const stairDecision = tryHeadToStairs('No reachable unexplored frontiers remain; heading to Stairs Down');
    if (stairDecision) return stairDecision;
  }

  // 10g. Follow / Regroup with leader if no local frontier or in combat waiting for allies
  if (leader) {
    const dist = chebyshev(hero.x, hero.y, leader.x, leader.y);
    if (dist > 2) {
      const regroupGoal = findNearestAdjacentTile(floor, hero, leader.x, leader.y, hardOccupied) ?? {
        x: leader.x,
        y: leader.y,
      };
      const step = computeBotPathStep(state, floor, hero, regroupGoal.x, regroupGoal.y, {
        allowGoalOccupied: true,
        reservedTiles: ctx.reservedTiles,
        allowSwapWithAlly: true,
      });
      if (step) {
        const tx = hero.x + step.dx;
        const ty = hero.y + step.dy;
        // Avoid parking on a doorway tile right next to the human when we're already close
        const targetIsDoor = getTile(floor, tx, ty)?.type === TileType.DoorOpen;
        if (!(targetIsDoor && dist <= 3)) {
          return finalize(bs, {
            command: { type: 'move', dx: step.dx, dy: step.dy },
            label: `Bot: Follow ${leader.playerName}`,
            mode: 'regroup',
            objective: { kind: 'regroup', targetId: leader.id, x: leader.x, y: leader.y, label: `Following ${leader.playerName}` },
            destination: { x: regroupGoal.x, y: regroupGoal.y },
            targetX: tx,
            targetY: ty,
            reason: `Following ${leader.playerName} (${dist} tiles away)`,
          });
        }
      }
    }
  }

  // 10h. Secret Door Search Fallback when floor has unexplored areas unreachable (e.g., hidden door to exit)
  if (state.turnMode === 'exploration' && !exitExplored && bs.stuckCount < 3) {
    // Look for an explored tile adjacent to a wall that might hide a secret door
    if (bs.lastCommandType !== 'search') {
      return finalize(bs, {
        command: { type: 'search' },
        label: 'Bot: Search Secrets',
        mode: 'explore',
        objective: { kind: 'search', x: hero.x, y: hero.y, label: 'Searching for hidden doors' },
        destination: null,
        reason: 'Exit not yet discovered and no open frontiers; searching for secret doors',
      });
    }
  }

  // 10i. If blacklist grew large and prevented all moves, clear blacklist once to recover cleanly
  if (bs.blacklistedTargets.length > 0 && bs.stuckCount >= 2) {
    bs.blacklistedTargets = [];
    bs.stuckCount = 0;
  }

  // 10j. Never park/guard directly on a doorway or 1-tile choke if an open room tile is adjacent!
  if (hero.isBot && state.turnMode === 'exploration') {
    const parkYield = tryYieldDoorway(state, floor, hero, hardOccupied, { evenWithoutHuman: true });
    if (parkYield) return finalize(bs, parkYield);
  }

  // 10k. Intentional tactical wait / guard
  return finalize(bs, {
    command: { type: 'wait' },
    label: state.turnMode === 'combat' ? 'Bot: Hold Position' : 'Bot: Guard Party',
    mode: 'wait',
    objective: { kind: 'wait', label: state.turnMode === 'combat' ? 'Holding position' : 'Guarding party' },
    destination: null,
    reason:
      state.turnMode === 'combat'
        ? 'No immediate clear attack or move; holding tactical position'
        : 'All local objectives complete; guarding party',
  });
}

function finalize(bs: BotRuntimeState, decision: BotDecision): BotDecision {
  bs.mode = decision.mode;
  bs.objective = decision.objective;
  bs.destination = decision.destination;
  bs.lastDecisionReason = decision.reason;
  return decision;
}

/** Pick free progression upgrades (subclass & talents) for bots automatically. */
export function pickBotFreeProgression(hero: CoopHero): PlayerCommand | null {
  if (hero.level >= 3 && hero.subclass === 'none') {
    const preferred: Record<CoopHero['heroClass'], CoopHero['subclass']> = {
      warrior: 'berserker',
      mage: 'battlemage',
      rogue: 'assassin',
      huntress: 'sniper',
      duelist: 'champion',
      cleric: 'paladin',
    };
    return { type: 'choose_subclass', subclassId: preferred[hero.heroClass] };
  }
  if (hero.talentPoints > 0) {
    const order: TalentSlot[] =
      hero.heroClass === 'warrior' || hero.heroClass === 'cleric'
        ? ['iron_will', 'hearty_meal', 'arms_mastery']
        : ['arms_mastery', 'iron_will', 'hearty_meal'];
    for (const tid of order.map((slot) => classTalentId(hero.heroClass, slot))) {
      if ((hero.talents[tid] ?? 0) < 3) {
        return { type: 'spend_talent', talentId: tid };
      }
    }
  }
  return null;
}
