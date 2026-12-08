import { TileType, type DungeonFloor, type Enemy, type Item } from './types';

/** #2590: Single turn entry for the 'Final turns' Run Summary recap. */
export interface FinalTurnEntry {
  turn: number;
  hpBefore: number;
  hpAfter: number;
  action: string;
  events: string[];
}

export function pushFinalTurn(
  history: FinalTurnEntry[],
  entry: FinalTurnEntry,
  maxEntries = 5,
): FinalTurnEntry[] {
  const next = [...history, entry];
  return next.length > maxEntries ? next.slice(next.length - maxEntries) : next;
}

/** #2591: Weapon speed comparison relative to an enemy's action speed. */
export interface WeaponSpeedComparison {
  currentDelay: number;
  candidateDelay: number;
  delta: number;
  enemyDoubleActs: boolean;
  summary: string;
}

export function compareWeaponSpeed(
  current: (Item & { attackDelay?: number; delay?: number }) | undefined,
  candidate: Item & { attackDelay?: number; delay?: number },
  enemySpeed = 1.0,
): WeaponSpeedComparison {
  const currentDelay = current?.attackDelay ?? current?.delay ?? 1.0;
  const candidateDelay = candidate.attackDelay ?? candidate.delay ?? 1.0;
  const delta = Number((candidateDelay - currentDelay).toFixed(2));
  const enemyDoubleActs = candidateDelay >= 2.0 / Math.max(0.25, enemySpeed);
  let summary = 'Same attack speed';
  if (delta > 0.05) {
    summary = enemyDoubleActs
      ? `Slower (+${delta}t) — nearby foes may act twice between swings`
      : `Slower (+${delta}t per swing)`;
  } else if (delta < -0.05) {
    summary = `Faster (${delta}t per swing)`;
  }
  return { currentDelay, candidateDelay, delta, enemyDoubleActs, summary };
}

/** #2592: Knockback landing tile preview. */
export interface KnockbackPreview {
  path: Array<{ x: number; y: number }>;
  landing: { x: number; y: number };
  collision: 'none' | 'wall' | 'chasm' | 'actor';
  bonusDamage: number;
}

export function previewKnockback(
  level: DungeonFloor,
  fromX: number,
  fromY: number,
  targetX: number,
  targetY: number,
  distance: number,
): KnockbackPreview {
  const dx = Math.sign(targetX - fromX);
  const dy = Math.sign(targetY - fromY);
  const path: Array<{ x: number; y: number }> = [];
  let cx = targetX;
  let cy = targetY;

  if (dx === 0 && dy === 0) {
    return { path, landing: { x: cx, y: cy }, collision: 'none', bonusDamage: 0 };
  }

  for (let step = 0; step < distance; step++) {
    const nx = cx + dx;
    const ny = cy + dy;
    if (nx < 0 || ny < 0 || nx >= level.width || ny >= level.height) {
      return { path, landing: { x: cx, y: cy }, collision: 'wall', bonusDamage: 4 };
    }
    const tile = level.tiles[ny * level.width + nx];
    if (!tile || tile.type === TileType.Wall || tile.type === TileType.DoorClosed || tile.type === TileType.DoorLocked || tile.type === TileType.Barricade) {
      return { path, landing: { x: cx, y: cy }, collision: 'wall', bonusDamage: 4 };
    }
    if (level.enemies.some((e) => e.hp > 0 && e.x === nx && e.y === ny)) {
      return { path, landing: { x: cx, y: cy }, collision: 'actor', bonusDamage: 3 };
    }
    cx = nx;
    cy = ny;
    path.push({ x: cx, y: cy });
    if (tile.type === TileType.Chasm) {
      return { path, landing: { x: cx, y: cy }, collision: 'chasm', bonusDamage: 0 };
    }
  }

  return { path, landing: { x: cx, y: cy }, collision: 'none', bonusDamage: 0 };
}

/** #2593: Defensive brace state & frontal damage mitigation. */
export interface BraceState {
  activeUntilTurn: number;
  reductionRatio: number;
}

export function createDefensiveBrace(currentTurn: number, duration = 2, reductionRatio = 0.45): BraceState {
  return {
    activeUntilTurn: currentTurn + duration,
    reductionRatio,
  };
}

export function applyBraceToIncomingHit(
  brace: BraceState | null,
  currentTurn: number,
  rawDamage: number,
): { damage: number; consumed: boolean } {
  if (!brace || currentTurn > brace.activeUntilTurn || rawDamage <= 0) {
    return { damage: rawDamage, consumed: false };
  }
  const reduced = Math.max(1, Math.round(rawDamage * (1 - brace.reductionRatio)));
  return { damage: reduced, consumed: true };
}

/** #2598: Preview a thrown item's impact area, clipped by solid walls. */
export function previewThrowImpact(
  level: DungeonFloor,
  centerX: number,
  centerY: number,
  radius: number,
): Array<{ x: number; y: number }> {
  const affected: Array<{ x: number; y: number }> = [];
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      if (Math.abs(dx) + Math.abs(dy) > radius + (radius >= 2 ? 1 : 0)) continue;
      const x = centerX + dx;
      const y = centerY + dy;
      if (x < 0 || y < 0 || x >= level.width || y >= level.height) continue;
      const tile = level.tiles[y * level.width + x];
      if (!tile || tile.type === TileType.Wall || tile.type === TileType.DoorClosed || tile.type === TileType.DoorLocked) continue;
      affected.push({ x, y });
    }
  }
  return affected;
}

/** #2605: Readable description of an enemy's reactive trigger / affix. */
export function describeEnemyTrigger(enemy: Enemy): string | null {
  switch (enemy.eliteAffix) {
    case 'explosive':
      return 'Reactive: Explodes on death (step back before landing the killing blow)';
    case 'vampiric':
      return 'Reactive: Heals on every melee hit landed';
    case 'shielded':
      return 'Reactive: Absorbs initial hits with a regenerating barrier';
    case 'swift':
      return 'Reactive: Moves and strikes faster than normal foes';
    default:
      if (enemy.isBoss) {
        return 'Boss: Telegraphs heavy area attacks — watch highlighted tiles';
      }
      return null;
  }
}
