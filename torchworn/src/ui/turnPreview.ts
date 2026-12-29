import { chebyshev, getTile, hasLineOfSight, inBounds } from '../core/fov';
import { kickOutcome, kickSetup } from '../core/combatTactics';
import { effectiveStance, isGuttering, noticeRange } from '../core/light';
import { revealedByLight } from '../core/senses';
import { findPath } from '../core/pathfinding';
import { TileType, type DungeonFloor, type GameState } from '../core/types';

export interface HazardTickPreview {
  x: number;
  y: number;
  kind: 'fire' | 'toxic' | 'paralytic' | 'lava' | 'trap' | 'chasm' | 'windup';
  label: string;
}

export interface DangerArcEnemy {
  id: string;
  name: string;
  x: number;
  y: number;
  distance: number;
  alreadyAlert: boolean;
}

export interface TurnPreview {
  mode: 'move' | 'attack' | 'blocked';
  targetX: number;
  targetY: number;
  path: { x: number; y: number }[];
  steps: number;
  oilCost: number;
  hazardTicks: HazardTickPreview[];
  newLosEnemies: DangerArcEnemy[];
  attackTarget?: { id: string; name: string; hp: number; maxHp: number };
  tacticalNote?: string;
}

function collectTileHazards(floor: DungeonFloor, x: number, y: number): HazardTickPreview[] {
  const cell = getTile(floor, x, y);
  if (!cell) return [];
  const out: HazardTickPreview[] = [];
  if (cell.type === TileType.Lava) out.push({ x, y, kind: 'lava', label: 'Lava' });
  if (cell.type === TileType.TrapRevealed) out.push({ x, y, kind: 'trap', label: cell.trap?.kind ? `${cell.trap.kind} trap` : 'Trap' });
  if (cell.type === TileType.Chasm) out.push({ x, y, kind: 'chasm', label: 'Chasm' });
  if (cell.fire > 0) out.push({ x, y, kind: 'fire', label: 'Fire' });
  if (cell.toxicGas > 0) out.push({ x, y, kind: 'toxic', label: 'Toxic gas' });
  if (cell.paralyticGas > 0) out.push({ x, y, kind: 'paralytic', label: 'Paralytic gas' });
  return out;
}

/**
 * #91: Compute an interactive turn-preview & danger-arc indicator when hovering a move or attack tile.
 * Returns exact path, estimated torch oil cost, hazard ticks along the path, and enemies that will gain line-of-sight.
 */
export function computeTurnPreview(state: GameState, targetX: number, targetY: number): TurnPreview | null {
  const floor = state.floors[state.currentDepth];
  if (!floor || !inBounds(floor, targetX, targetY)) return null;
  const { hero } = state;
  if (targetX === hero.x && targetY === hero.y) return null;

  const targetTile = getTile(floor, targetX, targetY);
  if (!targetTile || (!targetTile.visible && !targetTile.explored)) return null;

  const visible = floor.enemies.filter((e) => e.hp > 0 && getTile(floor, e.x, e.y)?.visible);
  const enemyAtTarget = visible.find((e) => e.x === targetX && e.y === targetY);
  const occupied = new Set<number>();
  for (const e of visible) {
    if (e !== enemyAtTarget) {
      occupied.add(e.y * floor.width + e.x);
    }
  }

  const levitating = hero.statuses.some((s) => s.kind === 'levitation');
  const path = findPath(floor, hero.x, hero.y, targetX, targetY, {
    levitating,
    avoidHazards: true,
    exploredOnly: true,
    allowGoalOccupied: Boolean(enemyAtTarget),
    occupied,
  });

  if (path.length === 0) {
    return {
      mode: 'blocked',
      targetX,
      targetY,
      path: [],
      steps: 0,
      oilCost: 0,
      hazardTicks: [],
      newLosEnemies: [],
    };
  }

  const steps = path.length;
  const stance = effectiveStance(hero);
  const oilPerTurn = isGuttering(hero) ? 0 : stance === 'bright' ? 1 : stance === 'low' ? 0.5 : 0;
  const oilCost = Math.round(steps * oilPerTurn * 10) / 10;

  const hazardTicks: HazardTickPreview[] = [];
  for (const step of path) {
    hazardTicks.push(...collectTileHazards(floor, step.x, step.y));
    for (const e of visible) {
      if (e.isAlly || !e.windup) continue;
      if (e.windup.tiles.some((wt) => wt.x === step.x && wt.y === step.y)) {
        hazardTicks.push({ x: step.x, y: step.y, kind: 'windup', label: `${e.name}: ${e.windup.name}` });
      }
    }
  }

  // Danger-arc: enemies that do not currently have LOS (or are beyond notice range) at hero's position,
  // but will gain LOS at the hovered destination tile.
  const nRange = noticeRange(hero, revealedByLight(floor, hero), false, floor);
  const newLosEnemies: DangerArcEnemy[] = [];
  for (const e of visible) {
    const distNow = chebyshev(e.x, e.y, hero.x, hero.y);
    const hadLosNow = hasLineOfSight(floor, e.x, e.y, hero.x, hero.y) && distNow <= Math.max(nRange, 8);
    const distAtTarget = chebyshev(e.x, e.y, targetX, targetY);
    const hasLosAtTarget = hasLineOfSight(floor, e.x, e.y, targetX, targetY) && distAtTarget <= Math.max(nRange, 8);
    if (!hadLosNow && hasLosAtTarget) {
      newLosEnemies.push({
        id: e.id,
        name: e.name,
        x: e.x,
        y: e.y,
        distance: distAtTarget,
        alreadyAlert: e.aiState === 'hunting',
      });
    }
  }

  let tacticalNote: string | undefined;
  if (enemyAtTarget && !enemyAtTarget.isAlly) {
    const wetAt = (x: number, y: number) => getTile(floor, x, y)?.type === TileType.Water;
    const lightning = [hero.equipment.weapon, ...hero.inventory].some((i) => (i?.templateId === 'wand_lightning' || i?.imbuedWand === 'wand_lightning') && (i.charges ?? 0) > 0);
    const wet = lightning && wetAt(enemyAtTarget.x, enemyAtTarget.y)
      ? visible.filter((e) => !e.isAlly && wetAt(e.x, e.y) && chebyshev(e.x, e.y, enemyAtTarget.x, enemyAtTarget.y) <= 4).length
      : 0;
    const kSetup = kickSetup(floor, hero, enemyAtTarget, { heroes: [hero] });
    if (kSetup?.now) tacticalNote = `Kick now: ${kSetup.label}`;
    else if (wet >= 2) tacticalNote = `⚡ Lightning spreads to ${wet} wet foes`;
    else if (chebyshev(hero.x, hero.y, enemyAtTarget.x, enemyAtTarget.y) <= 1) {
      const kOut = kickOutcome(floor, hero.x, hero.y, enemyAtTarget, { heroes: [hero] });
      if (kOut.kind === 'wall' || kOut.kind === 'door' || kOut.kind === 'foe' || kOut.kind === 'basin') tacticalNote = `Kick: ${kOut.label}`;
    }
  }

  return {
    mode: enemyAtTarget ? 'attack' : 'move',
    targetX,
    targetY,
    path,
    steps,
    oilCost,
    hazardTicks,
    newLosEnemies,
    attackTarget: enemyAtTarget
      ? { id: enemyAtTarget.id, name: enemyAtTarget.name, hp: enemyAtTarget.hp, maxHp: enemyAtTarget.maxHp }
      : undefined,
    ...(tacticalNote ? { tacticalNote } : {}),
  };
}
