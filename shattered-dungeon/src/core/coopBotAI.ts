import { withoutWardedBoss } from './bossStages';
import { wayOut } from './bossMarks';
import { sharePool } from './elements';
import { canFit, isImportantPickup, leastUseful } from './inventoryRules';
import type { EvalContext } from './itemEval';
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
import { diagonalBlocked, findPath } from './pathfinding';
import { stepRoundShield } from './ai';
import { WIND_REGIONS } from './wind';
import { weaponArtBlock } from './actions/heroActions';
import { getWeaponFamilyArt } from './content';

import { hasStatus } from './status';
import { getWeaponDamageRange } from './content';
import { isPinned, kickPays } from './combatTactics';
import { TORCH_DIM, TORCH_LOW, torchFuel } from './light';
import { HUNGER_LABEL, HUNGER_PECKISH, hungerBlocksRegen, hungerOf, hungerStage, isStarving } from './hunger';
import { botTalentScore, openTalents } from './talentPaths';
import {
  avoidCostMap,
  inAvoidArea,
  isFragile as roleIsFragile,
  personalityParams,
  roleOf,
  steeringOrderFor,
  type PartyRole,
} from './coopParty';
import type { PartyAlert, PartyOrder } from './coopTypes';

export interface BotDecision {
  command: PlayerCommand;
  label: string;
  mode: BotMode;
  objective: BotObjective | null;
  destination: { x: number; y: number } | null;
  targetX?: number;
  targetY?: number;
  reason: string;
  /** Phase 5: a line the bot says to the party (requests, acknowledgements); the engine rate-limits it. */
  say?: { text: string; kind: PartyAlert['kind'] };
  /** Phase 5: the bot asks the other bots to come and help (becomes a short 'help' order). */
  callForHelp?: boolean;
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
  'wand_tides',
  'wand_briars',
  'wand_dawn',
  'wand_hush',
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

/**
 * Bot ↔ bot swaps only when they don't set the other bot back toward its own goal. Three bots regrouping through a
 * corridor mouth used to trade places in a ring forever, each swap undoing the last (phase 4 and phase 5 sims).
 * Shared by the planner and the engine so a planned swap is never refused.
 */
export function botSwapAllowed(hero: CoopHero, ally: CoopHero): boolean {
  if (!hero.isBot || !ally.isBot) return true;
  const bs = ally.botState;
  const kind = bs?.objective?.kind;
  if (!bs?.destination || kind === 'wait' || kind === 'guard' || bs.mode === 'wait' || bs.mode === 'yield') return true;
  const dest = bs.destination;
  // strictly closer: on a tie two bots heading the same way through a doorway traded places back and forth forever
  const d2 = (x: number, y: number) => (x - dest.x) ** 2 + (y - dest.y) ** 2;
  return d2(hero.x, hero.y) < d2(ally.x, ally.y);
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
  // Phase 5: areas a teammate asked bots to keep out of cost extra, so bots route round them when they can
  const extraCost = hero.isBot ? avoidCostMap(state, floor.width, floor.height) : undefined;

  // Pass 1: Strict A* avoiding hazards and all occupied tiles, staying strictly within explored map
  let path = findPath(floor, hero.x, hero.y, tx, ty, {
    levitating: lev,
    avoidHazards: true,
    occupied: hardOccupied,
    allowGoalOccupied: opts.allowGoalOccupied ?? false,
    exploredOnly: true,
    maxSteps: maxExpansions,
    extraCost,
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
      extraCost,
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
      if ((hero.isBot && !other.isBot && other.connected) || !botSwapAllowed(hero, other)) {
        // Bots never swap a connected human player backward, nor a bot that is further along its own way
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
      extraCost,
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

const BOT_FOOD = ['oil_flask', 'ration', 'trail_jerky', 'mystery_meat'];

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
  maxDist: number,
  /** The interaction the bot is already walking to: it keeps it over a longer reach, so a sconce whose route leads
   *  away first (it sits behind a wall) doesn't drop out of range one step later and flip the bot back and forth. */
  current?: { x?: number; y?: number } | null
): { x: number; y: number; standX: number; standY: number; key: string; label: string } | null {
  const reach = (x: number, y: number) => (current && current.x === x && current.y === y ? maxDist + 14 : maxDist);
  let best: { x: number; y: number; standX: number; standY: number; key: string; label: string; d: number } | null = null;
  // wind and blackouts put lamps out again and again: there they are worth the walk only for the oil (bots relit them for ever)
  const lampsLast = !WIND_REGIONS.has(floor.region) && floor.modifier !== 'blackout';
  for (const s of floor.sconces ?? []) {
    if (!lampsLast && torchFuel(hero) > TORCH_DIM) continue;
    if (s.lit) continue;
    const key = `sconce:${s.x},${s.y}`;
    if (blacklist.has(key) || claimed.has(key)) continue;
    if (!getTile(floor, s.fx, s.fy)?.explored) continue;
    const d = chebyshev(hero.x, hero.y, s.fx, s.fy);
    if (d > reach(s.x, s.y)) continue;
    if (!best || d < best.d) best = { x: s.x, y: s.y, standX: s.fx, standY: s.fy, key, label: 'Relight sconce', d };
  }
  const ex = floor.explorer;
  const food = hero.inventory.filter((i) => BOT_FOOD.includes(i.templateId)).reduce((n, i) => n + i.quantity, 0);
  if (ex && ex.state === 'waiting' && food >= 2 && getTile(floor, ex.x, ex.y)?.explored) {
    const key = `explorer:${ex.x},${ex.y}`;
    if (!blacklist.has(key) && !claimed.has(key)) {
      const d = chebyshev(hero.x, hero.y, ex.x, ex.y);
      if (d <= reach(ex.x, ex.y)) {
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
  /** sx/sy: the reachable tile the search found it from (where to stand to open it). */
  chests: { x: number; y: number; dist: number; sx: number; sy: number }[];
  lockedDoors: { x: number; y: number; dist: number; sx: number; sy: number }[];
  stairsReachable: boolean;
  stairsDist: number;
} {
  const w = floor.width;
  const h = floor.height;
  const lev = hasStatus(hero.statuses, 'levitation');
  const distGrid = new Int16Array(w * h).fill(-1);
  const startIdx = hero.y * w + hero.x;
  distGrid[startIdx] = 0;
  const cell0Room = floor.tiles[startIdx].roomId;

  const queue: number[] = [startIdx];
  let qHead = 0;

  const frontiers: { x: number; y: number; dist: number }[] = [];
  const lockedDoors: { x: number; y: number; dist: number; sx: number; sy: number }[] = [];
  const lockedSeen = new Set<number>();
  const chests: { x: number; y: number; dist: number; sx: number; sy: number }[] = [];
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
      if (!blacklist.has(tileKey) && !claimedTargets.has(tileKey) && !occupied.has(idx) && !(hero.isBot && inAvoidArea(state, cx, cy))) {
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
          chests.push({ x: nx, y: ny, dist: d + 1, sx: cx, sy: cy });
        }
      }
      if (hasKeys && nCell.type === TileType.DoorLocked && (nx === cx || ny === cy) && nCell.explored && !lockedSeen.has(nIdx)) {
        const dKey = `door:${nx},${ny}`;
        const tKey = `tile:${nx},${ny}`;
        if (!blacklist.has(dKey) && !blacklist.has(tKey)) {
          lockedSeen.add(nIdx);
          lockedDoors.push({ x: nx, y: ny, dist: d + 1, sx: cx, sy: cy });
        }
      }

      if (distGrid[nIdx] !== -1) continue;
      if (!nCell.explored) continue;
      if (!isPassable(nCell.type, lev)) continue;
      if (nCell.type === TileType.Lava && !lev) continue;
      // the spore room (#2623) is a timing puzzle: a person's choice, never a bot's errand
      if (floor.breathing && nCell.roomId === floor.breathing.roomId && cell0Room !== floor.breathing.roomId) continue;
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
    if (gi.cached) continue; // a teammate's stash is theirs to fetch (#2616)
    const gIdx = gi.y * w + gi.x;
    const d = distGrid[gIdx];
    if (d <= 0) continue;
    const cell = floor.tiles[gIdx];
    if (!cell?.explored || cell.type === TileType.Chasm || cell.type === TileType.Lava) continue;
    const iKey = `item:${gi.x},${gi.y}`;
    const tKey = `tile:${gi.x},${gi.y}`;
    if (blacklist.has(iKey) || blacklist.has(tKey) || claimedTargets.has(iKey)) continue;
    if (occupied.has(gIdx)) continue;
    if (hero.isBot && inAvoidArea(state, gi.x, gi.y)) continue;
    // inventory overhaul: an item that won't fit in a full pack is left where it is (walking to it again and again stalled the bot)
    if (!canFit(hero, gi.item) && !(hero.isBot && isImportantPickup(hero, gi.item, botEvalCtx(state)) && leastUseful(hero, botEvalCtx(state)))) continue;
    // Loot courtesy (phase 5): a bot leaves an item a person is standing next to for that person
    if (
      hero.isBot &&
      state.heroOrder.some((id) => {
        const o = state.heroes[id];
        return o && o.id !== hero.id && !o.isBot && o.connected && !o.dead && !o.downed && chebyshev(o.x, o.y, gi.x, gi.y) <= 1;
      })
    ) {
      continue;
    }
    let priority = 10;
    if (gi.item.templateId === 'amulet_of_yendor') priority = 100;
    else if (gi.item.templateId === 'iron_key') priority = 35;
    else if (gi.item.category === 'fuel' && !state.match && torchFuel(hero) <= 250) priority = 30;
    else if (gi.item.category === 'potion' || gi.item.category === 'scroll') priority = 20;
    else if (gi.item.category === 'weapon' || gi.item.category === 'armor' || gi.item.category === 'ring' || gi.item.category === 'wand') priority = 22;
    else if (gi.item.category === 'gold') priority = 14;
    items.push({ x: gi.x, y: gi.y, dist: d, priority, name: gi.item.name });
  }

  // Phase 5 party objective: relic shards a person could see glinting on explored ground
  const po = state.partyObjective;
  if (po && !po.done && po.depth === floor.depth) {
    for (const sh of po.shards) {
      if (sh.found) continue;
      const sIdx = sh.y * w + sh.x;
      const d = distGrid[sIdx];
      if (d <= 0 || !floor.tiles[sIdx]?.explored) continue;
      const key = `item:${sh.x},${sh.y}`;
      if (blacklist.has(key) || claimedTargets.has(key) || occupied.has(sIdx)) continue;
      items.push({ x: sh.x, y: sh.y, dist: d, priority: 40, name: 'Relic Shard' });
    }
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
        !a.readyForStairs && // standing on the stairs, not waiting to pass: making way for them kept a follower in the doorway for ever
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

/** Choose a tactical kick target: into a chasm, lava or trap, or a wall/foe slam that staggers (phase 1). */
function findTacticalKick(floor: DungeonFloor, hero: CoopHero, adjEnemies: Enemy[], turn: number): Enemy | null {
  return adjEnemies.find((e) => kickPays(floor, hero.x, hero.y, e, turn)) ?? null;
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
      // a firepot from two tiles off would catch the thrower's friends as well
      (i) => i.category === 'thrown' && i.templateId !== 'smoke_bomb' && !(i.templateId === 'firepot' && dist < 4)
    );
    if (thrown) return { kind: 'throw', item: thrown };
  }
  return null;
}

// ---------------------------------------------------------------------------
// Phase 5 tactical helpers: threat, openings, flanks, escort and formation
// ---------------------------------------------------------------------------

/** How dangerous a foe is to the party: shooters, elites and bosses first (what a marksman or caster aims at). */
export function threatScore(e: Enemy): number {
  let s = (e.minDmg + e.maxDmg) / 2;
  if (e.aiRole === 'ranged') s += 6;
  if (e.isElite) s += 5;
  if (e.isBoss) s += 8;
  if (e.aiRole === 'coward') s -= 2;
  return s;
}

/** A foe that can't fight back properly this turn: the opening allies should strike (paralysed, rooted, crippled). */
export { isPinned };

function livingAllies(state: CoopGameState, self: CoopHero): CoopHero[] {
  return state.heroOrder
    .map((id) => state.heroes[id])
    .filter((a): a is CoopHero => Boolean(a) && a.id !== self.id && !a.dead && !a.downed);
}

/** Rough damage this hero deals in one blow, for "will my teammate already finish it" checks. */
function expectedBlow(hero: CoopHero): number {
  const w = hero.equipment.weapon;
  const avg = w ? ((w.minDmg ?? 1) + (w.maxDmg ?? 4)) / 2 + (w.level ?? 0) : 2;
  return Math.max(1, avg * 0.75);
}

/** The key a bot's objective reserves, so other bots pick something else (phase 5 objective reservations). */
export function reservationKey(obj: BotObjective | null | undefined): string | undefined {
  if (!obj || obj.x === undefined || obj.y === undefined) return undefined;
  switch (obj.kind) {
    case 'item':
      return `item:${obj.x},${obj.y}`;
    case 'chest':
      return `chest:${obj.x},${obj.y}`;
    case 'frontier':
      return `tile:${obj.x},${obj.y}`;
    case 'locked_door':
      return `door:${obj.x},${obj.y}`;
    case 'interact':
      return obj.label.startsWith('Relight') ? `sconce:${obj.x},${obj.y}` : `explorer:${obj.x},${obj.y}`;
    default:
      return undefined;
  }
}

/**
 * The teammate this bot should keep close to: hurt and fragile first, people before bots. Never another guardian
 * or front-liner (two guardian bots used to escort each other round in circles).
 */
function pickWard(state: CoopGameState, hero: CoopHero): CoopHero | null {
  const allies = livingAllies(state, hero).filter(
    (a) => !(a.isBot && (a.personality === 'guardian' || roleOf(a) === 'vanguard') && a.hp > a.maxHp * 0.5)
  );
  let best: CoopHero | null = null;
  let bestScore = -Infinity;
  let currentScore = -Infinity;
  const bs = hero.botState;
  for (const a of allies) {
    const hpR = a.hp / Math.max(1, a.maxHp);
    const score = (1 - hpR) * 10 + (roleIsFragile(a) ? 4 : 0) + (!a.isBot && a.connected ? 3 : 0) - chebyshev(hero.x, hero.y, a.x, a.y) * 0.15;
    if (a.id === bs?.wardId) currentScore = score;
    if (score > bestScore) {
      bestScore = score;
      best = a;
    }
  }
  // stay with the current ward unless someone clearly needs it more (no running back and forth between two)
  if (bs?.wardId && currentScore > -Infinity && bestScore - currentScore < 4) best = allies.find((a) => a.id === bs.wardId) ?? best;
  if (bs) bs.wardId = best?.id;
  return best;
}

/**
 * The tile next to `foe` that is furthest from the ally already fighting it: stepping there flanks (the engine's
 * +20% flank bonus) instead of queueing behind the ally.
 */
function flankTile(
  floor: DungeonFloor,
  hero: CoopHero,
  foe: Enemy,
  engagedBy: CoopHero,
  occupied: Set<number>
): { x: number; y: number } | null {
  const lev = hasStatus(hero.statuses, 'levitation');
  let best: { x: number; y: number; score: number } | null = null;
  for (const d of DIRS_8) {
    const nx = foe.x + d.dx;
    const ny = foe.y + d.dy;
    const cell = getTile(floor, nx, ny);
    if (!cell || !cell.explored || !isPassable(cell.type, lev)) continue;
    if (!(nx === hero.x && ny === hero.y) && occupied.has(ny * floor.width + nx)) continue;
    if (isTileHazard(floor, nx, ny, lev) > 0) continue;
    const score = chebyshev(nx, ny, engagedBy.x, engagedBy.y) * 3 - chebyshev(hero.x, hero.y, nx, ny);
    if (!best || score > best.score) best = { x: nx, y: ny, score };
  }
  return best ? { x: best.x, y: best.y } : null;
}

/**
 * Formation slot near the leader: a free tile 1-2 steps away that isn't a doorway and isn't hugging another bot,
 * so a party doesn't pile into one corridor behind a person. Vanguards take the slot nearest the unexplored side.
 */
function formationSlot(
  state: CoopGameState,
  floor: DungeonFloor,
  hero: CoopHero,
  leader: CoopHero,
  occupied: Set<number>,
  role: PartyRole
): { x: number; y: number } | null {
  const lev = hasStatus(hero.statuses, 'levitation');
  const others = livingAllies(state, hero).filter((a) => a.id !== leader.id);
  let best: { x: number; y: number; score: number } | null = null;
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (dx === 0 && dy === 0) continue;
      const nx = leader.x + dx;
      const ny = leader.y + dy;
      const cell = getTile(floor, nx, ny);
      if (!cell || !cell.explored || !isPassable(cell.type, lev)) continue;
      if (!(nx === hero.x && ny === hero.y) && occupied.has(ny * floor.width + nx)) continue;
      if (!hasClearLOS(floor, leader.x, leader.y, nx, ny)) continue;
      let score = chebyshev(hero.x, hero.y, nx, ny);
      if (isDoorwayOrChoke(floor, nx, ny)) score += 8;
      score += isTileHazard(floor, nx, ny, lev);
      for (const o of others) if (chebyshev(o.x, o.y, nx, ny) <= 1) score += 2.5;
      // fragile roles like the second ring, front-liners the first
      const ring = Math.max(Math.abs(dx), Math.abs(dy));
      if (role === 'vanguard' || role === 'bladedancer') score += ring === 1 ? 0 : 1;
      else score += ring === 2 ? 0 : 0.8;
      if (!best || score < best.score) best = { x: nx, y: ny, score };
    }
  }
  return best ? { x: best.x, y: best.y } : null;
}

const AOE_WANDS = new Set(['wand_fireblast', 'wand_lightning', 'wand_blast_wave']);

/**
 * What a bot could hand a teammate right now: a healing draught to someone hurt who has none, food to someone
 * starving who has none, or gear it carries but won't use that suits the teammate better. Bots only ever give
 * from their own pack.
 */
function findShareOffer(
  state: CoopGameState,
  hero: CoopHero,
  maxDist: number
): { ally: CoopHero; item: Item; why: string } | null {
  if (!hero.isBot) return null;
  const allies = livingAllies(state, hero)
    .filter((a) => chebyshev(hero.x, hero.y, a.x, a.y) <= maxDist)
    .sort((a, b) => chebyshev(hero.x, hero.y, a.x, a.y) - chebyshev(hero.x, hero.y, b.x, b.y));
  if (allies.length === 0) return null;
  const myHp = hero.hp / Math.max(1, hero.maxHp);
  const heals = hero.inventory.filter((i) => i.templateId === 'potion_healing' && isItemKnown(state, i));
  const healCount = heals.reduce((n, i) => n + i.quantity, 0);
  // (phase 2: what keeps a teammate going is lamp oil now)
  const foods = hero.inventory.filter((i) => i.category === 'fuel');
  const foodCount = foods.reduce((n, i) => n + i.quantity, 0);
  const support = roleOf(hero) === 'support';
  for (const a of allies) {
    const aHp = a.hp / Math.max(1, a.maxHp);
    const aHeals = a.inventory.some((i) => i.templateId === 'potion_healing' && isItemKnown(state, i));
    if (heals.length > 0 && !aHeals && aHp <= 0.5 && (healCount >= 2 || (support && myHp >= 0.75 && aHp <= 0.35))) {
      return { ally: a, item: heals[0], why: `${a.playerName} is hurt with no healing draught` };
    }
    const aFood = a.inventory.some((i) => i.category === 'fuel');
    if (foods.length > 0 && !aFood && torchFuel(a) <= 200 && ((foodCount >= 2 && torchFuel(hero) > 200) || torchFuel(hero) > 330)) {
      return { ally: a, item: foods[0], why: `${a.playerName}'s torch is low with no oil` };
    }
    for (const g of hero.inventory) {
      if ((g.category !== 'weapon' && g.category !== 'armor') || !g.identified || (g.cursed && g.cursedKnown)) continue;
      const slot = g.category === 'weapon' ? 'weapon' : 'armor';
      const mine = hero.equipment[slot];
      if (gearScore(g, hero.strength) > (mine ? gearScore(mine, hero.strength) : -1) + 0.5) continue; // I'll use it
      if ((g.strReq ?? 10) > a.strength) continue;
      const theirs = a.equipment[slot];
      if (theirs?.cursed) continue;
      if (gearScore(g, a.strength) > (theirs ? gearScore(theirs, a.strength) : -1) + 1.5) {
        return { ally: a, item: g, why: `${g.name} suits ${a.playerName} better` };
      }
    }
  }
  return null;
}

/** A hero standing in the way of an order's point (the order is a tactical objective, not a blind command). */
function orderPoint(state: CoopGameState, order: PartyOrder): { x: number; y: number } | null {
  if (order.x !== undefined && order.y !== undefined) return { x: order.x, y: order.y };
  const issuer = state.heroes[order.issuerId];
  if (issuer && !issuer.dead) return { x: issuer.x, y: issuer.y };
  return null;
}

/**
 * Main structured decision engine for autonomous bots (and disconnected human AI takeover).
 */
/** Nothing can be done slantwise past a wall corner, not even opening a chest: take the square step round it first. */
function roundTheCorner(d: BotDecision, { state, floor, hero }: BotEvaluationContext): BotDecision {
  const c = d.command;
  if (c.type !== 'move' || !diagonalBlocked(floor, hero.x, hero.y, c.dx, c.dy)) return d;
  const free = (dx: number, dy: number) => {
    const x = hero.x + dx, y = hero.y + dy;
    const t = getTile(floor, x, y);
    return Boolean(t && isPassable(t.type, false) && !isTileHazard(floor, x, y, false)
      && !floor.enemies.some((e) => e.hp > 0 && e.x === x && e.y === y)
      && !state.heroOrder.some((id) => { const h = state.heroes[id]; return !h.dead && h.x === x && h.y === y; }));
  };
  const step = free(c.dx, 0) ? { dx: c.dx, dy: 0 } : free(0, c.dy) ? { dx: 0, dy: c.dy } : null;
  return step ? { ...d, command: { type: 'move', ...step }, targetX: hero.x + step.dx, targetY: hero.y + step.dy } : d;
}

/** Turns a bot stands guard over foes it can't get at before it gives them up. */
const GUARD_LIMIT = 4;

/**
 * A foe shut in a vault hunts for ever and can be seen through the bars, and a party stood guard over it for ever. After a
 * few idle turns the ones no walk leads to are written off, until the bot is hurt or they are at its elbow.
 */
function writeOff(bs: BotRuntimeState, d: BotDecision, state: CoopGameState, floor: DungeonFloor, hero: CoopHero): void {
  if (bs.beyond && hero.hp < (bs.hpWas ?? 0)) bs.beyond = undefined;
  bs.hpWas = hero.hp;
  if (d.command.type !== 'wait' || state.turnMode !== 'combat') { bs.held = 0; return; }
  bs.held = (bs.held ?? 0) + 1;
  if (bs.held < GUARD_LIMIT) return;
  bs.held = 0;
  bs.beyond = floor.enemies
    .filter((e) => e.hp > 0 && !e.isAlly && getTile(floor, e.x, e.y)?.visible && !findPath(floor, hero.x, hero.y, e.x, e.y, { ignoreEnemies: true, avoidHazards: false, exploredOnly: true }).length)
    .map((e) => e.id);
}

export function evaluateBotDecision(ctx: BotEvaluationContext): BotDecision {
  const { state, hero, floor } = ctx;
  const d = roundTheCorner(evaluateBotDecisionInner(ctx), ctx);
  if (hero.botState) writeOff(hero.botState, d, state, floor, hero);
  if (!hero.isBot || d.say) return d;
  // Requests (phase 5): a bot asks for what it lacks. Voice only: nobody's pack is touched without them.
  const bs = hero.botState;
  if (!bs || state.turnId - (bs.lastSayTurn ?? -999) <= 80) return d;
  if (torchFuel(hero) <= TORCH_LOW && !hero.inventory.some((i) => i.category === 'fuel')) {
    return { ...d, say: { text: `My torch is nearly out — anyone have lamp oil to spare?`, kind: 'request' } };
  }
  const hurt = hero.hp <= hero.maxHp * 0.4;
  const noHeal = !hero.inventory.some((i) => i.templateId === 'potion_healing' && isItemKnown(state, i));
  if (hurt && noHeal && state.turnMode === 'exploration') {
    const giver = state.heroOrder
      .map((id) => state.heroes[id])
      .find((a) => a && a.id !== hero.id && !a.dead && a.inventory.some((i) => i.templateId === 'potion_healing' && i.quantity >= 2));
    if (giver) return { ...d, say: { text: `${giver.playerName}, could you spare a healing draught?`, kind: 'request' } };
  }
  return d;
}

function evaluateBotDecisionInner(ctx: BotEvaluationContext): BotDecision {
  const { state, floor, hero } = ctx;
  const bs = ensureBotState(hero, floor.depth);
  const blacklist = new Set(bs.blacklistedTargets);
  const claimedTargets = ctx.claimedTargets ?? new Set<string>();
  // Objective reservations (phase 5): what the other bots are already going for stays theirs across ticks, so two
  // bots never race for one item or keep trading targets turn by turn
  const othersFrontiers: { x: number; y: number }[] = [];
  bs.lastTurn = state.turnId;
  {
    for (const id of state.heroOrder) {
      const o = state.heroes[id];
      // any AI-driven teammate (bot, or a disconnected person's stand-in) that decided recently
      if (!o || o.id === hero.id || o.dead || o.downed || !o.botState || state.turnId - (o.botState.lastTurn ?? -99) > 3) continue;
      const key = reservationKey(o.botState?.objective);
      if (key) claimedTargets.add(key);
      const ob = o.botState?.objective;
      if (ob?.kind === 'frontier' && ob.x !== undefined && ob.y !== undefined) othersFrontiers.push({ x: ob.x, y: ob.y });
    }
    const mine = reservationKey(bs.objective);
    if (mine) claimedTargets.delete(mine);
  }
  const { hardOccupied } = buildOccupancySets(state, floor, hero, ctx.reservedTiles);
  const lev = hasStatus(hero.statuses, 'levitation');

  const isFragile = hero.heroClass === 'mage' || hero.heroClass === 'huntress' || hero.heroClass === 'rogue';
  const isRangedClass = hero.heroClass === 'mage' || hero.heroClass === 'huntress';
  // Phase 5: a bot's role (its class's job in a party) and personality (its priorities) shape every choice below.
  // Disconnected people keep the plain class-based play they always had.
  const role = roleOf(hero);
  const pers = personalityParams(state, hero);
  const healThreshold = hero.isBot ? Math.max(pers.healAt, isFragile ? 0.47 : 0.4) : isFragile ? 0.5 : 0.42;
  const order = hero.isBot ? steeringOrderFor(state, hero) : null;
  bs.orderId = order?.id;
  const orderPt = order ? orderPoint(state, order) : null;
  const say = (text: string, kind: PartyAlert['kind'] = 'order'): BotDecision['say'] => ({ text, kind });
  const acked = new Set(bs.ackedOrders ?? []);
  const firstHearing = Boolean(order && !acked.has(order.id));
  if (order && firstHearing) bs.ackedOrders = [...(bs.ackedOrders ?? []).slice(-8), order.id];

  // Visible hostile enemies ONLY (strictly respects fog of war and ignores allied wards/corrupted allies)
  // (a boss behind its stage ward can't be hurt, so while a ward source is in view the bots leave the boss alone)
  const visibleHostiles = withoutWardedBoss(floor.enemies.filter((e) => e.hp > 0 && !e.isAlly && Boolean(getTile(floor, e.x, e.y)?.visible)
    && !(bs.beyond?.includes(e.id) && chebyshev(hero.x, hero.y, e.x, e.y) > 1)))
    .sort((a, b) => {
      // Prioritize enemies threatening adjacent allies or lowest HP, then distance
      const da = chebyshev(hero.x, hero.y, a.x, a.y);
      const db = chebyshev(hero.x, hero.y, b.x, b.y);
      if (da !== db) return da - db;
      return a.hp - b.hp;
    });
  // Focus fire (party order) and coordination: foes a teammate's queued blow will already finish this round are
  // left alone, so the whole party doesn't swing at a corpse
  const focusId = order?.kind === 'attack' ? order.targetId : undefined;
  const focus = focusId ? visibleHostiles.find((e) => e.id === focusId) : undefined;
  const doomed = (e: Enemy) => claimedTargets.has(`kill:${e.id}`) && visibleHostiles.length > 1;

  const adjEnemies = visibleHostiles.filter((e) => chebyshev(hero.x, hero.y, e.x, e.y) === 1);

  // ---------------------------------------------------------------------------
  // 0b. ROUND 2 WIND-UPS: off a foe's marked tiles before it lands (next to the foe if possible, to punish it)
  // ---------------------------------------------------------------------------
  if (!state.match) {
    const marked = new Set<number>();
    for (const e of floor.enemies) if (e.hp > 0 && !e.isAlly) for (const t of e.windup?.tiles ?? []) marked.add(t.y * floor.width + t.x);
    if (marked.has(hero.y * floor.width + hero.x)) {
      const winder = floor.enemies.find((e) => e.hp > 0 && e.windup?.tiles.some((t) => t.x === hero.x && t.y === hero.y));
      let best: { dx: number; dy: number; d: number } | null = null;
      for (const d of DIRS_8) {
        const nx = hero.x + d.dx;
        const ny = hero.y + d.dy;
        if (marked.has(ny * floor.width + nx) || !canStepTo(floor, hero, nx, ny, hardOccupied) || isTileHazard(floor, nx, ny, lev) > 0) continue;
        const dd = winder ? chebyshev(nx, ny, winder.x, winder.y) : 0;
        if (!best || dd < best.d) best = { dx: d.dx, dy: d.dy, d: dd };
      }
      if (!best) {
        // a guardian's marks can be several steps deep: take the first step of the shortest way out
        const way = wayOut(floor, hero, floor.enemies.flatMap((e) => (e.hp > 0 && !e.isAlly ? e.windup?.tiles ?? [] : [])));
        if (way?.length && canStepTo(floor, hero, way[0].x, way[0].y, hardOccupied)) best = { dx: way[0].x - hero.x, dy: way[0].y - hero.y, d: 0 };
      }
      if (best) {
        const tx = hero.x + best.dx;
        const ty = hero.y + best.dy;
        return finalize(bs, {
          command: { type: 'move', dx: best.dx, dy: best.dy },
          label: 'Bot: Dodge wind-up',
          mode: 'retreat',
          objective: { kind: 'hazard_escape', x: tx, y: ty, label: 'Dodging a wind-up' },
          destination: { x: tx, y: ty },
          targetX: tx,
          targetY: ty,
          reason: `Stepping off ${winder?.name ?? 'a foe'}'s marked tiles`,
        });
      }
    }
  }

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
  // 3. TORCH & FOOD (phase 2: oil keeps the torch alive; food is a heal, eaten when hurt with nobody adjacent)
  // ---------------------------------------------------------------------------
  const fuelLeft = torchFuel(hero);
  if (fuelLeft <= TORCH_DIM + 40 || (adjEnemies.length === 0 && fuelLeft <= TORCH_LOW)) {
    const oil = hero.inventory.find((i) => i.category === 'fuel');
    if (oil) {
      return finalize(bs, {
        command: { type: 'use_item', itemId: oil.id },
        label: `Bot: Refuel with ${oil.name}`,
        mode: 'heal',
        objective: null,
        destination: null,
        reason: `Torch at ${Math.round(fuelLeft)}; pouring ${oil.name}`,
      });
    }
  }
  // Hunger round: no oil left and a full belly → render a meal into the torch
  if (!state.match && adjEnemies.length === 0 && fuelLeft <= TORCH_DIM && hungerOf(hero) < HUNGER_PECKISH && !hero.inventory.some((i) => i.category === 'fuel')) {
    const spare = hero.inventory.find((i) => i.category === 'food');
    if (spare) {
      return finalize(bs, {
        command: { type: 'render_food', itemId: spare.id },
        label: `Bot: Render ${spare.name} into oil`,
        mode: 'heal',
        objective: null,
        destination: null,
        reason: `Torch at ${Math.round(fuelLeft)} and no oil; rendering ${spare.name}`,
      });
    }
  }
  // Hunger: eat once Hungry with no foe adjacent (raw haunch only when starving)
  if (!state.match && adjEnemies.length === 0 && hungerBlocksRegen(hero)) {
    const food =
      hero.inventory.find((i) => i.category === 'food' && i.templateId !== 'mystery_meat') ??
      (isStarving(hero) ? hero.inventory.find((i) => i.templateId === 'mystery_meat') : undefined);
    if (food) {
      return finalize(bs, {
        command: { type: 'use_item', itemId: food.id },
        label: `Bot: Eat ${food.name}`,
        mode: 'heal',
        objective: null,
        destination: null,
        reason: `${HUNGER_LABEL[hungerStage(hero)]}; eating ${food.name}`,
      });
    }
  }
  if (adjEnemies.length === 0 && hpRatio < 0.6) {
    const food = hero.inventory.find((i) => i.category === 'food' && i.templateId !== 'mystery_meat');
    if (food) {
      return finalize(bs, {
        command: { type: 'use_item', itemId: food.id },
        label: `Bot: Eat ${food.name}`,
        mode: 'heal',
        objective: null,
        destination: null,
        reason: `HP ${Math.round(hpRatio * 100)}%; eating ${food.name}`,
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
      // a healing draught gets them up in one action: worth it when they'd bleed out before a two-action revive
      const draught = hero.inventory.find((i) => i.templateId === 'potion_healing' && isItemKnown(state, i));
      const slowRevive = roleOf(hero) !== 'support' && !(ally.reviveBy?.heroId === hero.id && ally.reviveBy.progress >= 1);
      const useDraught = Boolean(draught) && slowRevive && ally.bleedoutTurns <= 3;
      return finalize(bs, {
        command: useDraught ? { type: 'revive', targetHeroId: ally.id, itemId: draught!.id } : { type: 'revive', targetHeroId: ally.id },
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

  // 5b. Hand a hurt teammate a healing draught (bots only, from their own pack), even mid-fight when they're close
  if (hero.isBot) {
    const offer = findShareOffer(state, hero, 2);
    if (offer && offer.item.category !== 'weapon' && offer.item.category !== 'armor') {
      return finalize(bs, {
        command: { type: 'give_item', targetHeroId: offer.ally.id, itemId: offer.item.id },
        label: `Bot: Give ${offer.item.name}`,
        mode: 'support',
        objective: { kind: 'share', targetId: offer.ally.id, x: offer.ally.x, y: offer.ally.y, label: `Giving ${offer.item.name} to ${offer.ally.playerName}` },
        destination: null,
        reason: `Sharing ${offer.item.name}: ${offer.why}`,
        say: say(`Here, ${offer.ally.playerName}: take my ${offer.item.name}.`, 'request'),
      });
    }
  }

  // 5c. Retreat order: disengage toward the person who called it (never into a wall of foes)
  if (order?.kind === 'retreat' && orderPt && visibleHostiles.length > 0) {
    const step = computeBotPathStep(state, floor, hero, orderPt.x, orderPt.y, {
      allowGoalOccupied: true,
      reservedTiles: ctx.reservedTiles,
      allowSwapWithAlly: true,
    });
    const nearest = visibleHostiles[0];
    const tx = step ? hero.x + step.dx : hero.x;
    const ty = step ? hero.y + step.dy : hero.y;
    const safer = step && chebyshev(tx, ty, nearest.x, nearest.y) >= chebyshev(hero.x, hero.y, nearest.x, nearest.y);
    const fallback = !safer ? findRetreatStep(state, floor, hero, visibleHostiles, hardOccupied) : null;
    const mv = safer ? step : fallback;
    if (mv && chebyshev(hero.x, hero.y, orderPt.x, orderPt.y) > 1) {
      return finalize(bs, {
        command: { type: 'move', dx: mv.dx, dy: mv.dy },
        label: 'Bot: Fall Back',
        mode: 'order',
        objective: { kind: 'order', x: orderPt.x, y: orderPt.y, label: 'Falling back' },
        destination: { x: orderPt.x, y: orderPt.y },
        targetX: hero.x + mv.dx,
        targetY: hero.y + mv.dy,
        reason: `Retreat order from ${order.issuerName}`,
        say: firstHearing ? say('Falling back!') : undefined,
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 6. TACTICAL RETREAT WHEN OVERWHELMED (Critically low HP, no heals, melee threat)
  // ---------------------------------------------------------------------------
  const retreatAt = hero.isBot ? pers.retreatAt : 0.3;
  const noHeals = !hero.inventory.some((i) => i.templateId === 'potion_healing' && isItemKnown(state, i)) && hero.dewVial < 2;
  // calling for help once a fight turns bad (the other bots answer it like a person's Help! order)
  const wantsHelp = hero.isBot && visibleHostiles.length > 0 && hpRatio <= retreatAt + 0.08 && noHeals;
  if (hpRatio <= retreatAt && adjEnemies.length > 0 && (adjEnemies.length >= 2 || hpRatio <= retreatAt - 0.08)) {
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
        callForHelp: wantsHelp,
        say: wantsHelp ? say(`I'm in trouble — need help!`, 'help') : undefined,
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 7. CLASS-SPECIFIC COMBAT EVALUATION
  // ---------------------------------------------------------------------------
  if (visibleHostiles.length > 0) {
    const allies = livingAllies(state, hero);
    const holding = order?.kind === 'hold';
    const defendPt = order?.kind === 'defend' ? orderPt : null;
    const helpPt = order?.kind === 'help' ? orderPt : null;
    if (order?.kind === 'attack' && focus && firstHearing && hpRatio < retreatAt + 0.05) {
      // too hurt to charge: say so instead of throwing the bot away
      bs.ackedOrders = [...(bs.ackedOrders ?? []), order.id];
    }
    const chargeOk = !(order?.kind === 'attack' && hpRatio < retreatAt + 0.05);

    // 7-0. Vanguard intercept: a foe on a fragile or hurt teammate is the vanguard's first job
    if ((role === 'vanguard' || pers.escort > 0) && adjEnemies.length === 0 && !holding) {
      const threatened = allies
        .filter((a) => roleIsFragile(a) || a.hp < a.maxHp * 0.5)
        .flatMap((a) => visibleHostiles.filter((e) => chebyshev(e.x, e.y, a.x, a.y) <= 1).map((e) => ({ a, e })))
        .filter(({ e }) => !doomed(e))
        .sort((p1, p2) => chebyshev(hero.x, hero.y, p1.e.x, p1.e.y) - chebyshev(hero.x, hero.y, p2.e.x, p2.e.y))[0];
      if (threatened && chebyshev(hero.x, hero.y, threatened.e.x, threatened.e.y) <= 8 + pers.engageBonus) {
        const step = computeBotPathStep(state, floor, hero, threatened.e.x, threatened.e.y, {
          allowGoalOccupied: true,
          reservedTiles: ctx.reservedTiles,
          allowSwapWithAlly: true,
        });
        if (step) {
          return finalize(bs, {
            command: { type: 'move', dx: step.dx, dy: step.dy },
            label: `Bot: Intercept ${threatened.e.name}`,
            mode: 'combat',
            objective: { kind: 'guard', targetId: threatened.e.id, x: threatened.e.x, y: threatened.e.y, label: `Protecting ${threatened.a.playerName}` },
            destination: { x: threatened.e.x, y: threatened.e.y },
            targetX: hero.x + step.dx,
            targetY: hero.y + step.dy,
            reason: `${threatened.e.name} is on ${threatened.a.playerName}; stepping in`,
          });
        }
      }
    }

    // 7-1. Guardian escort: never wander more than a few tiles from the teammate it looks after
    if (pers.escort > 0 && !holding && !defendPt) {
      const ward = pickWard(state, hero);
      // only when the ward is actually threatened or hurt: otherwise the guardian fights like anyone (it used to
      // step toward a foe, then back to its ward, forever)
      const wardThreat = ward
        ? visibleHostiles.some((e) => chebyshev(e.x, e.y, ward.x, ward.y) <= 3) ||
          // (hurt, and somebody is awake to hurt them more: with only a sleeper in view the guard walked out and back for ever)
          (ward.hp < ward.maxHp * 0.5 && visibleHostiles.some((e) => e.aiState !== 'sleeping'))
        : false;
      if (ward && wardThreat && chebyshev(hero.x, hero.y, ward.x, ward.y) > pers.escort + 1 && adjEnemies.length === 0) {
        const goal = findNearestAdjacentTile(floor, hero, ward.x, ward.y, hardOccupied) ?? { x: ward.x, y: ward.y };
        const step = computeBotPathStep(state, floor, hero, goal.x, goal.y, {
          allowGoalOccupied: true,
          reservedTiles: ctx.reservedTiles,
          allowSwapWithAlly: true,
        });
        if (step) {
          return finalize(bs, {
            command: { type: 'move', dx: step.dx, dy: step.dy },
            label: `Bot: Guard ${ward.playerName}`,
            mode: 'combat',
            objective: { kind: 'guard', targetId: ward.id, x: ward.x, y: ward.y, label: `Guarding ${ward.playerName}` },
            destination: goal,
            targetX: hero.x + step.dx,
            targetY: hero.y + step.dy,
            reason: `Guardian: staying within ${pers.escort} of ${ward.playerName}`,
          });
        }
      }
    }

    // 7a. Bladedancer Weapon Ability
    if (hero.heroClass === 'duelist' && hero.weaponCharges > 0) {
      // by the art's own reach: a sweep only lands on the next tile, and asking for more cost the bot its turn, every turn
      const reach = getWeaponFamilyArt(hero.equipment.weapon).range;
      const inReach = visibleHostiles.filter((e) => weaponArtBlock(floor, hero, reach, e.x, e.y) === null && !doomed(e));
      const artTarget =
        (focus && inReach.includes(focus) ? focus : undefined) ??
        inReach.find((e) => isPinned(e) || allies.some((a) => chebyshev(a.x, a.y, e.x, e.y) <= 1)) ??
        inReach[0];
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
    if (isRangedClass && adjEnemies.length > 0 && !holding) {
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

    // 7c. Tactical Kick into trap / chasm / lava, or a staggering wall/foe slam (any class from phase 1; Vanguard always)
    if (adjEnemies.length > 0 && (hero.heroClass === 'warrior' || (!state.match && hero.hp > hero.maxHp * 0.3))) {
      const kickTarget = findTacticalKick(floor, hero, adjEnemies, state.turnId);
      // a foe one blow from death is worth hitting, not moving; and two kicks running only chase it round the room
      const blow = hero.equipment.weapon ? getWeaponDamageRange(hero.equipment.weapon).min : 1;
      if (kickTarget && kickTarget.hp > blow && bs.lastCommandType !== 'kick') {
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
        // ordered focus first, then an opening (pinned foe), then foes a teammate's blow won't already finish
        if (focus && (a.id === focus.id) !== (b.id === focus.id)) return a.id === focus.id ? -1 : 1;
        if (isPinned(a) !== isPinned(b)) return isPinned(a) ? -1 : 1;
        if (doomed(a) !== doomed(b)) return doomed(a) ? 1 : -1;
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
      if (target.hp <= expectedBlow(hero)) claimedTargets.add(`kill:${target.id}`);
      // a skirmisher doesn't trade blows with a crowd: slip out to a flank when two or more are on it
      if (role === 'skirmisher' && adjEnemies.length >= 2 && hpRatio < 0.6 && !holding) {
        const out = findRetreatStep(state, floor, hero, visibleHostiles, hardOccupied);
        if (out) {
          return finalize(bs, {
            command: { type: 'move', dx: out.dx, dy: out.dy },
            label: 'Bot: Slip Away',
            mode: 'combat',
            objective: { kind: 'enemy', targetId: target.id, x: target.x, y: target.y, label: 'Disengaging to flank' },
            destination: { x: hero.x + out.dx, y: hero.y + out.dy },
            targetX: hero.x + out.dx,
            targetY: hero.y + out.dy,
            reason: `Skirmisher: ${adjEnemies.length} foes on me; slipping out to re-flank`,
          });
        }
      }
      // a raised tower shield stops most of a blow from the front: go round it
      const round = holding ? null : stepRoundShield(floor, hero.x, hero.y, target, (x, y) => hardOccupied.has(y * floor.width + x) || isTileHazard(floor, x, y, false) > 0);
      if (round) {
        return finalize(bs, {
          command: { type: 'move', dx: round.x - hero.x, dy: round.y - hero.y },
          label: 'Bot: Step Round Shield',
          mode: 'combat',
          objective: { kind: 'enemy', targetId: target.id, x: target.x, y: target.y, label: `Flanking ${target.name}` },
          destination: round,
          targetX: round.x,
          targetY: round.y,
          reason: `${target.name}'s shield faces me; stepping round it`,
        });
      }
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

    // 7f. Ranged engagement (Bow, Staff, Wands, Thrown weapons). Marksmen and casters shoot the most dangerous foe;
    // others the nearest. A caster saves its charges when a teammate is about to finish the foe anyway.
    const rangedOrder = [...visibleHostiles].filter((e) => !doomed(e));
    if (role === 'marksman' || role === 'caster') {
      rangedOrder.sort((a, b) => threatScore(b) - threatScore(a) || chebyshev(hero.x, hero.y, a.x, a.y) - chebyshev(hero.x, hero.y, b.x, b.y));
    }
    if (focus && !doomed(focus)) {
      rangedOrder.splice(rangedOrder.indexOf(focus), 1);
      rangedOrder.unshift(focus);
    }
    // a zap or throw ends the Smokeweave Mantle: under it, close for the surprise blow instead (as the solo bot does)
    const mantled = hero.statuses.some((st) => st.kind === 'invisibility' && st.source === 'cloak');
    for (const target of mantled ? [] : rangedOrder) {
      const dist = chebyshev(hero.x, hero.y, target.x, target.y);
      if (dist > 7 || !hasClearLOS(floor, hero.x, hero.y, target.x, target.y)) continue;
      if (defendPt && chebyshev(target.x, target.y, defendPt.x, defendPt.y) > 6) continue;
      const engagedByAlly = allies.some((a) => chebyshev(a.x, a.y, target.x, target.y) <= 1);
      if (role === 'caster' && engagedByAlly && target.hp <= 2 && rangedOrder.length > 1) continue;
      let ranged = findRangedAttackItem(hero, dist, isRangedClass);
      // blast a pack with an area wand when no teammate stands in it
      if (ranged?.kind === 'zap' && role === 'caster') {
        const packed = visibleHostiles.filter((e) => chebyshev(e.x, e.y, target.x, target.y) <= 1).length >= 2;
        const aoe = hero.inventory.find((i) => AOE_WANDS.has(i.templateId) && (i.charges ?? 0) > 0 && dist <= 6);
        if (packed && aoe && !engagedByAlly && !allies.some((a) => chebyshev(a.x, a.y, target.x, target.y) <= 2)) {
          ranged = { kind: 'zap', item: aoe };
        }
      }
      // element reactions: lightning into the pool you are wading in jolts you too
      if (ranged?.kind === 'zap' && ranged.item.templateId === 'wand_lightning' && sharePool(floor, hero.x, hero.y, target.x, target.y)) ranged = null;
      if (ranged) {
        const blow = ranged.kind === 'zap' ? 4 : 2;
        if (target.hp <= blow) claimedTargets.add(`kill:${target.id}`);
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

    // 7g. Hold / defend orders: stay on the spot (or go back to it) instead of chasing
    if (holding || defendPt) {
      const anchor = defendPt ?? (holding && order?.x !== undefined && order.y !== undefined ? { x: order.x, y: order.y } : null);
      if (anchor && chebyshev(hero.x, hero.y, anchor.x, anchor.y) > (defendPt ? 2 : 0)) {
        const step = computeBotPathStep(state, floor, hero, anchor.x, anchor.y, {
          allowGoalOccupied: true,
          reservedTiles: ctx.reservedTiles,
          allowSwapWithAlly: true,
        });
        if (step) {
          return finalize(bs, {
            command: { type: 'move', dx: step.dx, dy: step.dy },
            label: defendPt ? 'Bot: Back to Post' : 'Bot: Hold',
            mode: 'order',
            objective: { kind: 'order', x: anchor.x, y: anchor.y, label: defendPt ? 'Defending the spot' : 'Holding position' },
            destination: anchor,
            targetX: hero.x + step.dx,
            targetY: hero.y + step.dy,
            reason: `${order!.kind} order from ${order!.issuerName}`,
          });
        }
      }
      const nearPost = defendPt ? visibleHostiles.filter((e) => chebyshev(e.x, e.y, defendPt.x, defendPt.y) <= 4) : [];
      if (holding || nearPost.length === 0) {
        return finalize(bs, {
          command: { type: 'wait' },
          label: holding ? 'Bot: Hold Position' : 'Bot: Guard Post',
          mode: 'order',
          objective: { kind: 'order', x: hero.x, y: hero.y, label: holding ? 'Holding position' : 'Defending the spot' },
          destination: null,
          reason: `${order!.kind} order from ${order!.issuerName}: nothing in reach`,
          say: firstHearing ? say(holding ? 'Holding here.' : 'Guarding this spot.') : undefined,
        });
      }
    }

    // 7h. Fragile roles with nothing to shoot don't walk into melee a front-liner is already handling
    if (role !== 'vanguard' && role !== 'bladedancer' && hero.isBot && adjEnemies.length === 0 && !helpPt) {
      const nearest = visibleHostiles[0];
      const frontHeld = allies.some(
        (a) => !roleIsFragile(a) && chebyshev(a.x, a.y, nearest.x, nearest.y) <= 1 && a.hp > a.maxHp * 0.4
      );
      if ((role === 'caster' || role === 'marksman' || role === 'support') && frontHeld && chebyshev(hero.x, hero.y, nearest.x, nearest.y) <= 3) {
        return finalize(bs, {
          command: { type: 'wait' },
          label: 'Bot: Backline',
          mode: 'combat',
          objective: { kind: 'guard', x: hero.x, y: hero.y, label: 'Holding the back line' },
          destination: null,
          reason: `Front line holds ${nearest.name}; ${role} stays back`,
        });
      }
    }

    // 7i. Advance toward a reachable visible enemy: the ordered focus, foes on a Help! caller, flanks for skirmishers
    const advanceOrder = [...visibleHostiles];
    if (helpPt) advanceOrder.sort((a, b) => chebyshev(a.x, a.y, helpPt.x, helpPt.y) - chebyshev(b.x, b.y, helpPt.x, helpPt.y));
    if (focus && chargeOk) {
      advanceOrder.splice(advanceOrder.indexOf(focus), 1);
      advanceOrder.unshift(focus);
    }
    const chaseRange = 12 + pers.engageBonus;
    // two passes: foes within this bot's chase range first, then anything reachable (holding still while a far foe
    // stays in view froze whole combats)
    const passes = [...advanceOrder.filter((t) => chebyshev(hero.x, hero.y, t.x, t.y) <= chaseRange || t === focus), ...advanceOrder];
    for (const target of passes) {
      const eKey = `enemy:${target.id}`;
      if (blacklist.has(eKey) && visibleHostiles.length > 1) continue;
      if (doomed(target)) continue;
      // skirmishers and bladedancers go round to the far side of a foe a teammate already holds
      const holder = role === 'skirmisher' || role === 'bladedancer'
        ? allies.find((a) => chebyshev(a.x, a.y, target.x, target.y) <= 1)
        : undefined;
      const flank = holder ? flankTile(floor, hero, target, holder, hardOccupied) : null;
      const goal = flank ?? { x: target.x, y: target.y };
      const step = computeBotPathStep(state, floor, hero, goal.x, goal.y, {
        allowGoalOccupied: !flank,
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
          reason: flank
            ? `Flanking ${target.name} opposite ${holder!.playerName}`
            : `Advancing ${step.pathLength} tiles toward visible ${target.name}`,
          say: focus === target && firstHearing ? say(`On it — going for the ${target.name}.`) : undefined,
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

  const exitExploredEarly = Boolean(getTile(floor, floor.exit.x, floor.exit.y)?.explored);
  // Bots treat the nearest living connected human as leader; a human evaluating AI never mutually chases another human.
  // Phase 5: a Follow order makes its giver the leader; an Explore order lets the bot roam free.
  const issuer = order ? state.heroes[order.issuerId] : undefined;
  const nearestHuman = hero.isBot
    ? connectedLivingHumans.sort(
        (a, b) => chebyshev(hero.x, hero.y, a.x, a.y) - chebyshev(hero.x, hero.y, b.x, b.y)
      )[0] ?? null
    : null;
  // a starving bot with no food forages on its own rather than guarding a leader who isn't moving on
  const desperate = hero.isBot && torchFuel(hero) <= 120 && !hero.inventory.some((i) => i.category === 'fuel');
  // a guardian with no person to follow treats its ward as the leader, so its loot and scouting stay near them
  const guardianWard = hero.isBot && pers.escort > 0 && !nearestHuman ? pickWard(state, hero) : null;
  const leader: CoopHero | null =
    desperate || order?.kind === 'explore' || (order?.kind === 'stairs' && !exitExploredEarly)
      ? null
      : order?.kind === 'follow' && issuer && !issuer.dead && !issuer.downed
        ? issuer
        : nearestHuman ?? guardianWard;
  const following = order?.kind === 'follow' && leader === issuer;
  const leash = following ? 3 : pers.leash;
  const lootRange = following ? 2 : pers.lootRange;
  const regroupAt = following ? 4 : pers.regroupAt;

  const humanWaitingAtStairs = connectedLivingHumans.find(
    (h) =>
      h.readyForStairs ||
      getTile(floor, h.x, h.y)?.type === TileType.StairsDown
  );

  const scan = findExplorationCandidates(state, floor, hero, hardOccupied, blacklist, claimedTargets);
  const bossBlocksExit = floor.depth % 5 === 0 && !floor.bossDefeated;
  const exitCell = getTile(floor, floor.exit.x, floor.exit.y);
  const exitExplored = Boolean(exitCell?.explored);

  const tryHeadToStairs = (reasonOverride?: string, ordered = false): BotDecision | null => {
    if (state.turnMode !== 'exploration' || bossBlocksExit || !exitExplored) return null;
    const stairTarget = humanWaitingAtStairs
      ? { x: humanWaitingAtStairs.x, y: humanWaitingAtStairs.y }
      : floor.exit;
    const distToStairs = chebyshev(hero.x, hero.y, stairTarget.x, stairTarget.y);

    // If standing on StairsDown and ready to descend (bot-only, human waiting at stairs, or human driving themselves), descend!
    if (hero.x === floor.exit.x && hero.y === floor.exit.y && exitCell?.type === TileType.StairsDown) {
      if (!hero.isBot || connectedLivingHumans.length === 0 || Boolean(humanWaitingAtStairs) || ordered) {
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
      // Close right up when there is room: two tiles off can be the mouth of the only way in, with a teammate still behind.
      const beside = distToStairs === 2 ? findNearestAdjacentTile(floor, hero, stairTarget.x, stairTarget.y, hardOccupied) : null;
      const closer = beside && computeBotPathStep(state, floor, hero, beside.x, beside.y, { allowGoalOccupied: false, reservedTiles: ctx.reservedTiles });
      if (closer && closer.pathLength <= 2) {
        return finalize(bs, {
          command: { type: 'move', dx: closer.dx, dy: closer.dy },
          label: 'Bot: Close up at Stairs',
          mode: 'stairs',
          objective: { kind: 'stairs', x: stairTarget.x, y: stairTarget.y, label: 'Closing up at the stairs' },
          destination: beside,
          targetX: hero.x + closer.dx,
          targetY: hero.y + closer.dy,
          reason: `Making room for the others to reach ${humanWaitingAtStairs!.playerName}`,
        });
      }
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

  // 10-0. Party orders out of combat: tactical objectives, weighed against what the bot can actually do
  if (order && state.turnMode === 'exploration') {
    const goTo = (pt: { x: number; y: number }, label: string, why: string, near = 1): BotDecision | null => {
      if (chebyshev(hero.x, hero.y, pt.x, pt.y) <= near) return null;
      const goal = hardOccupied.has(pt.y * floor.width + pt.x) || near > 0
        ? findNearestAdjacentTile(floor, hero, pt.x, pt.y, hardOccupied) ?? pt
        : pt;
      const step = computeBotPathStep(state, floor, hero, goal.x, goal.y, {
        allowGoalOccupied: true,
        reservedTiles: ctx.reservedTiles,
        allowSwapWithAlly: true,
      });
      if (!step) {
        bs.pathFails = (bs.pathFails ?? 0) + 1;
        return null;
      }
      return finalize(bs, {
        command: { type: 'move', dx: step.dx, dy: step.dy },
        label: `Bot: ${label}`,
        mode: 'order',
        objective: { kind: 'order', x: pt.x, y: pt.y, label },
        destination: goal,
        targetX: hero.x + step.dx,
        targetY: hero.y + step.dy,
        reason: why,
        say: firstHearing ? say(order.kind === 'help' ? 'Coming!' : 'On my way.') : undefined,
      });
    };
    const from = order.issuerName;
    if (order.kind === 'stairs') {
      const d = tryHeadToStairs(`Stairs order from ${from}`, true);
      if (d) return d.say || !firstHearing ? d : { ...d, say: say('Heading for the stairs.') };
    } else if ((order.kind === 'regroup' || order.kind === 'help' || order.kind === 'defend') && orderPt) {
      const d = goTo(orderPt, order.kind === 'regroup' ? 'Regroup' : order.kind === 'help' ? `Help ${from}` : 'To Post', `${order.kind} order from ${from}`, order.kind === 'defend' ? 1 : 2);
      if (d) return d;
      if (order.kind !== 'help') {
        return finalize(bs, {
          command: { type: 'wait' },
          label: order.kind === 'regroup' ? 'Bot: Regrouped' : 'Bot: Guard Post',
          mode: 'order',
          objective: { kind: 'order', x: orderPt.x, y: orderPt.y, label: order.kind === 'regroup' ? 'Regrouped' : 'Defending the spot' },
          destination: null,
          reason: `${order.kind} order from ${from}: in place`,
          say: firstHearing ? say(order.kind === 'regroup' ? 'Here.' : 'Guarding this spot.') : undefined,
        });
      }
    } else if (order.kind === 'hold') {
      const anchor = order.x !== undefined && order.y !== undefined ? { x: order.x, y: order.y } : null;
      const d = anchor ? goTo(anchor, 'Hold', `Hold order from ${from}`, 0) : null;
      if (d) return d;
      return finalize(bs, {
        command: { type: 'wait' },
        label: 'Bot: Hold Position',
        mode: 'order',
        objective: { kind: 'order', x: hero.x, y: hero.y, label: 'Holding position' },
        destination: null,
        reason: `Hold order from ${from}`,
        say: firstHearing ? say('Holding here.') : undefined,
      });
    } else if (order.kind === 'collect' && order.x !== undefined && order.y !== undefined) {
      const ox = order.x;
      const oy = order.y;
      const there = floor.groundItems.some((g) => g.x === ox && g.y === oy) || Boolean(state.partyObjective?.shards.some((sh) => !sh.found && sh.x === ox && sh.y === oy));
      const cell = getTile(floor, ox, oy);
      const unsafe = isTileHazard(floor, ox, oy, lev) >= 18 || cell?.type === TileType.Chasm;
      if (there && !unsafe) {
        const step = computeBotPathStep(state, floor, hero, ox, oy, {
          allowGoalOccupied: false,
          reservedTiles: ctx.reservedTiles,
          allowSwapWithAlly: true,
        });
        if (step) {
          claimedTargets.add(`item:${ox},${oy}`);
          return finalize(bs, {
            command: { type: 'move', dx: step.dx, dy: step.dy },
            label: 'Bot: Fetch Item',
            mode: 'order',
            objective: { kind: 'item', x: ox, y: oy, label: 'Fetching the item' },
            destination: { x: ox, y: oy },
            targetX: hero.x + step.dx,
            targetY: hero.y + step.dy,
            reason: `Collect order from ${from}`,
            say: firstHearing ? say('Fetching it.') : undefined,
          });
        }
      }
      if (firstHearing) {
        // impossible or dangerous: say why instead of trying blindly
        return finalize(bs, {
          command: { type: 'wait' },
          label: 'Bot: Cannot Fetch',
          mode: 'wait',
          objective: null,
          destination: null,
          reason: unsafe ? 'Item sits in a hazard' : there ? 'No safe path to the item' : 'Nothing there to fetch',
          say: say(unsafe ? "Too dangerous to grab that." : there ? "I can't reach that." : "There's nothing there."),
        });
      }
    }
  }

  // 10a. Immediate Stairs Gathering if a human teammate is already waiting at the stairs
  if (humanWaitingAtStairs) {
    const stairDecision = tryHeadToStairs();
    if (stairDecision) return stairDecision;
  }

  // 10a2. Share gear a teammate can use better (bots only): walk it over if they're close
  if (hero.isBot && state.turnMode === 'exploration') {
    const offer = findShareOffer(state, hero, 10);
    if (offer) {
      const d = chebyshev(hero.x, hero.y, offer.ally.x, offer.ally.y);
      if (d <= 2) {
        return finalize(bs, {
          command: { type: 'give_item', targetHeroId: offer.ally.id, itemId: offer.item.id },
          label: `Bot: Give ${offer.item.name}`,
          mode: 'support',
          objective: { kind: 'share', targetId: offer.ally.id, x: offer.ally.x, y: offer.ally.y, label: `Giving ${offer.item.name}` },
          destination: null,
          reason: `Sharing: ${offer.why}`,
          say: say(`${offer.ally.playerName}, take this ${offer.item.name} — ${offer.item.category === 'weapon' || offer.item.category === 'armor' ? 'it suits you better' : 'you need it more'}.`, 'request'),
        });
      }
      const goal = findNearestAdjacentTile(floor, hero, offer.ally.x, offer.ally.y, hardOccupied);
      const step = goal
        ? computeBotPathStep(state, floor, hero, goal.x, goal.y, { allowGoalOccupied: true, reservedTiles: ctx.reservedTiles, allowSwapWithAlly: true })
        : null;
      if (step && step.pathLength <= 12) {
        return finalize(bs, {
          command: { type: 'move', dx: step.dx, dy: step.dy },
          label: `Bot: Bring ${offer.item.name}`,
          mode: 'support',
          objective: { kind: 'share', targetId: offer.ally.id, x: offer.ally.x, y: offer.ally.y, label: `Bringing ${offer.item.name} to ${offer.ally.playerName}` },
          destination: goal,
          targetX: hero.x + step.dx,
          targetY: hero.y + step.dy,
          reason: `Delivering: ${offer.why}`,
        });
      }
    }
  }

  // 10b. Regroup if far behind human leader
  if (leader && chebyshev(hero.x, hero.y, leader.x, leader.y) > regroupAt) {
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
      // a door is worked from in front of it: from the corner the key never reaches the lock
      const d = Math.abs(hero.x - door.x) + Math.abs(hero.y - door.y);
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
      // stand where the search reached it from: the nearest neighbour as the crow flies may be behind the door
      const adj = hardOccupied.has(door.sy * floor.width + door.sx)
        ? findNearestAdjacentTile(floor, hero, door.x, door.y, hardOccupied)
        : { x: door.sx, y: door.sy };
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
  if (state.turnMode === 'exploration' && !following) {
    let interact = findDelveInteraction(floor, hero, blacklist, claimedTargets, leader ? Math.min(6, lootRange) : 9,
      bs.objective?.kind === 'interact' ? bs.objective : null);
    // finish the chest or pickup it is already walking to when that is nearer: a sconce whose route leads away from the chest
    // used to pull the bot off it, then drop out of reach and send it back, forever (COOPSIM-1, 2026-12-12)
    const goal = bs.objective?.kind === 'chest' || bs.objective?.kind === 'item' ? bs.objective : null;
    const goalLive =
      goal &&
      goal.x !== undefined &&
      goal.y !== undefined &&
      (goal.kind === 'chest'
        ? floor.chests.some((c) => !c.opened && c.x === goal.x && c.y === goal.y)
        : floor.groundItems.some((g) => g.x === goal.x && g.y === goal.y));
    if (interact && goal && goalLive && chebyshev(hero.x, hero.y, goal.x!, goal.y!) <= chebyshev(hero.x, hero.y, interact.standX, interact.standY)) {
      interact = null;
    }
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
    const maxChestDist = leader ? lootRange + 2 : 40;
    for (const ch of scan.chests) {
      if (ch.dist > maxChestDist) break;
      // a hexed chest (its runes are plain to see) is only worth it at good health
      if (floor.chests.some((c) => c.cursed && c.x === ch.x && c.y === ch.y) && hero.hp < hero.maxHp * (hero.isBot ? pers.gambleAt : 0.7)) continue;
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
      const adj = hardOccupied.has(ch.sy * floor.width + ch.sx)
        ? findNearestAdjacentTile(floor, hero, ch.x, ch.y, hardOccupied)
        : { x: ch.sx, y: ch.sy };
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
    const maxItemDist = leader ? lootRange : 40;
    const prevItem = bs.objective?.kind === 'item' ? bs.objective : null;
    const items = [...scan.items];
    const keepItem = prevItem ? items.find((it) => it.x === prevItem.x && it.y === prevItem.y) : undefined;
    if (keepItem) {
      items.splice(items.indexOf(keepItem), 1);
      items.unshift(keepItem);
    }
    for (const item of items) {
      // relic shards are a party objective: worth a longer walk
      const isShard = item.name === 'Relic Shard';
      if (item.dist > maxItemDist + (isShard ? 10 : 0)) continue;
      if (leader && chebyshev(leader.x, leader.y, item.x, item.y) > lootRange + 2 + (isShard ? 10 : 0)) continue;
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
  if (state.turnMode === 'exploration' && scan.frontiers.length > 0 && !following) {
    // Prefer frontiers reasonably close to leader (if present), otherwise nearest frontier.
    // Phase 5: keep the frontier already chosen while it's still one (no flip-flopping between two equal ones)
    const prev = bs.objective?.kind === 'frontier' ? bs.objective : null;
    const keep = prev ? scan.frontiers.find((f) => f.x === prev.x && f.y === prev.y) : undefined;
    const rankedFrontiers: { x: number; y: number; dist: number }[] = leader
      ? [...scan.frontiers].sort((a, b) => {
          const scoreA = a.dist + Math.max(0, chebyshev(leader.x, leader.y, a.x, a.y) - (leash - 5)) * 1.5;
          const scoreB = b.dist + Math.max(0, chebyshev(leader.x, leader.y, b.x, b.y) - (leash - 5)) * 1.5;
          return scoreA - scoreB;
        })
      : [...scan.frontiers];
    if (othersFrontiers.length > 0) {
      // fan out: a frontier right next to another bot's is worth less than a fresh direction
      const crowd = (f: { x: number; y: number }) => (othersFrontiers.some((o) => chebyshev(o.x, o.y, f.x, f.y) <= 4) ? 8 : 0);
      rankedFrontiers.sort((a, b) => a.dist + crowd(a) - (b.dist + crowd(b)));
    }
    if (keep) {
      rankedFrontiers.splice(rankedFrontiers.indexOf(keep), 1);
      rankedFrontiers.unshift(keep);
    }

    for (const f of rankedFrontiers.slice(0, 6)) {
      if (leader && chebyshev(leader.x, leader.y, f.x, f.y) > leash) continue;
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
    // Phase 5 formation: each bot takes its own slot round the leader instead of everyone queueing behind them
    const slot = hero.isBot ? formationSlot(state, floor, hero, leader, hardOccupied, role) : null;
    const atSlot = slot && slot.x === hero.x && slot.y === hero.y;
    if (dist > 2 || (slot && !atSlot && dist > 1 && chebyshev(hero.x, hero.y, slot.x, slot.y) <= 3 && isDoorwayOrChoke(floor, hero.x, hero.y))) {
      const regroupGoal = slot ?? findNearestAdjacentTile(floor, hero, leader.x, leader.y, hardOccupied) ?? {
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

  // 10g2. Explorer personality: search dead ends for secrets once the obvious ways are mapped
  if (
    hero.isBot &&
    state.turnMode === 'exploration' &&
    (hero.personality ?? '') === 'explorer' &&
    bs.lastCommandType !== 'search' &&
    !blacklist.has(`search:${hero.x},${hero.y}`)
  ) {
    const walls = DIRS_4.filter((d) => {
      const c = getTile(floor, hero.x + d.dx, hero.y + d.dy);
      return !c || isSolid(c.type);
    }).length;
    if (walls >= 3) {
      addBlacklist(bs, `search:${hero.x},${hero.y}`);
      return finalize(bs, {
        command: { type: 'search' },
        label: 'Bot: Search Dead End',
        mode: 'explore',
        objective: { kind: 'search', x: hero.x, y: hero.y, label: 'Searching a dead end' },
        destination: null,
        reason: 'Explorer: a dead end often hides a secret door',
      });
    }
  }

  // 10h. The way on is hidden: walk the walls that border unmapped ground and search there (a search covers 2
  // tiles around), instead of searching the same spot over and over. Uses only what the party has mapped.
  if (state.turnMode === 'exploration' && !exitExplored) {
    const spot = pickSearchSpot(state, floor, hero);
    if (spot && spot.dist === 0) {
      bs.searched!.push(hero.y * floor.width + hero.x);
      return finalize(bs, {
        command: { type: 'search' },
        label: 'Bot: Search Secrets',
        mode: 'explore',
        objective: { kind: 'search', x: hero.x, y: hero.y, label: 'Searching for hidden doors' },
        destination: null,
        reason: 'Exit not found yet; searching walls by unmapped ground for a hidden door',
      });
    }
    if (spot) {
      const step = computeBotPathStep(state, floor, hero, spot.x, spot.y, { reservedTiles: ctx.reservedTiles, allowSwapWithAlly: true });
      if (step) {
        return finalize(bs, {
          command: { type: 'move', dx: step.dx, dy: step.dy },
          label: 'Bot: Hunt Secret Door',
          mode: 'explore',
          objective: { kind: 'search', x: spot.x, y: spot.y, label: 'Checking walls for hidden doors' },
          destination: { x: spot.x, y: spot.y },
          targetX: hero.x + step.dx,
          targetY: hero.y + step.dy,
          reason: `Exit not found yet; heading to search the walls at (${spot.x},${spot.y})`,
        });
      }
      // a teammate in the corridor is only a short hold-up; ground we can't reach at all is crossed off
      if (findPath(floor, hero.x, hero.y, spot.x, spot.y, { exploredOnly: true }).length === 0) bs.searched!.push(spot.y * floor.width + spot.x);
      else {
        return finalize(bs, {
          command: { type: 'wait' },
          label: 'Bot: Wait Turn',
          mode: 'wait',
          objective: { kind: 'search', x: spot.x, y: spot.y, label: 'Waiting for the corridor' },
          destination: { x: spot.x, y: spot.y },
          reason: `Waiting for a teammate to clear the way to (${spot.x},${spot.y})`,
        });
      }
    }
  }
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

  // 10j2. Nor on the short way down (or the exit stairs while waiting for a human teammate): step onto a free neighbour
  const botBlockingExit =
    hero.isBot &&
    hero.x === floor.exit.x &&
    hero.y === floor.exit.y &&
    connectedLivingHumans.length > 0 &&
    !humanWaitingAtStairs;
  if (state.turnMode === 'exploration' && getTile(floor, hero.x, hero.y)?.type === TileType.StairsDown && (hero.x !== floor.exit.x || hero.y !== floor.exit.y || botBlockingExit)) {
    const off = DIRS_8.find((d) => {
      const x = hero.x + d.dx, y = hero.y + d.dy, t = getTile(floor, x, y)?.type;
      return t !== undefined && t !== TileType.StairsDown && isPassable(t, false) && !isTileHazard(floor, x, y, false) && !hardOccupied.has(y * floor.width + x) && !diagonalBlocked(floor, hero.x, hero.y, d.dx, d.dy);
    });
    if (off) {
      return finalize(bs, {
        command: { type: 'move', dx: off.dx, dy: off.dy }, label: 'Bot: Step off the stairs', mode: 'wait',
        objective: { kind: 'wait', label: 'Stepping off the stairs' }, destination: null,
        reason: botBlockingExit ? 'Clearing exit stairs so teammates can step down' : 'Not going down here: standing on stairs reads as waiting to',
      });
    }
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

/**
 * Where to search next for a hidden door: the nearest mapped floor tile with walls in reach (2 tiles) that border
 * ground nobody has mapped, away from spots this bot or another already searched. dist 0 = search here.
 */
export function pickSearchSpot(state: CoopGameState, floor: DungeonFloor, hero: CoopHero): { x: number; y: number; dist: number } | null {
  const bs = hero.botState!;
  if (bs.searchedDepth !== state.currentDepth) {
    bs.searched = [];
    bs.searchedDepth = state.currentDepth;
  }
  const searched: number[] = [];
  for (const id of state.heroOrder) {
    const o = state.heroes[id];
    if (o?.botState?.searchedDepth === state.currentDepth) searched.push(...(o.botState.searched ?? []));
  }
  const W = floor.width;
  const covered = (x: number, y: number) => searched.some((k) => Math.max(Math.abs((k % W) - x), Math.abs(Math.floor(k / W) - y)) <= 1);
  const promise = (x: number, y: number): number => {
    let n = 0;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const c = getTile(floor, x + dx, y + dy);
        if (!c || !c.explored || !isSolid(c.type)) continue;
        // a mapped wall with unmapped ground right behind it
        if (DIRS_4.some((d) => {
          const b = getTile(floor, x + dx + d.dx, y + dy + d.dy);
          return Boolean(b) && !b!.explored;
        })) n++;
      }
    }
    return n;
  };
  const seen = new Set<number>([hero.y * W + hero.x]);
  let frontier = [{ x: hero.x, y: hero.y }];
  for (let dist = 0; frontier.length > 0 && dist <= 80; dist++) {
    const next: { x: number; y: number }[] = [];
    for (const c of frontier) {
      if (!covered(c.x, c.y) && promise(c.x, c.y) >= 3) return { x: c.x, y: c.y, dist };
      for (const d of DIRS_4) {
        const nx = c.x + d.dx;
        const ny = c.y + d.dy;
        const k = ny * W + nx;
        if (seen.has(k)) continue;
        const t = getTile(floor, nx, ny);
        if (!t || !t.explored || !isPassable(t.type, false) || t.type === TileType.Chasm) continue;
        seen.add(k);
        next.push({ x: nx, y: ny });
      }
    }
    frontier = next;
  }
  return null;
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
    // gameplay depth phase 3: follow the class's bot path, then keystones and other open nodes
    const open = openTalents(hero, []).sort((a, b) => botTalentScore(hero, a) - botTalentScore(hero, b));
    if (open.length) return { type: 'spend_talent', talentId: open[0] };
  }
  return null;
}

/** Identification as the co-op engine sees it, for pack decisions. */
function botEvalCtx(state: { identifiedTemplates: string[] }): EvalContext {
  return { known: (i) => i.identified || state.identifiedTemplates.includes(i.templateId) };
}
