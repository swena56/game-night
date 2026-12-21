import { isSolid } from './fov';
import { applyStatus, hasStatus } from './status';
import { TileType, type DungeonFloor, type Enemy, type Hero, type Item } from './types';

/** Gameplay depth phase 1: positioning rewards shared by solo and co-op. */
export const FLANK_BONUS = 0.2;
export const OPENING_BONUS = 0.3;
/** Turns a foe loses after being kicked into a wall, a door or another foe. */
export const SLAM_STAGGER_TURNS = 1;

/** A foe that can't fight back properly this turn: paralysed (or staggered), rooted or crippled. */
export function isPinned(e: Enemy): boolean {
  return hasStatus(e.statuses, 'paralysis') || hasStatus(e.statuses, 'rooted') || hasStatus(e.statuses, 'crippled');
}

/** After a stagger, a foe can't be staggered again for this many turns, so kicks never chain into a lock. */
export const STAGGER_GUARD_TURNS = 4;

/**
 * A slammed foe reels for a turn (the kick into a wall/foe is a real play, not just chip damage). Returns whether it
 * staggered: not when dead, a boss, or still steadied from its last stagger.
 */
export function staggerSlammed(enemy: Enemy, turn: number, guard = STAGGER_GUARD_TURNS): boolean {
  if (enemy.hp <= 0 || enemy.isBoss) return false;
  if ((enemy.staggerReadyAt ?? -Infinity) > turn) return false;
  applyStatus(enemy.statuses, 'paralysis', SLAM_STAGGER_TURNS, 1, 'stagger');
  enemy.staggerReadyAt = turn + guard;
  return true;
}

/** TODO #2: a shield's arc covers the 3 tiles in front, the same cone a tower shield uses. */
export const SHIELD_ARC_DOT = 0.7;
/** A wind-up that lands inside a raised shield's arc keeps this share of its damage. */
export const SHIELD_BLOCK_KEEP = 0.5;

/** Is this foe's tile inside a raised shield's arc? Only shield-bearers (Vanguard) with the shield up have one. */
export function heroShieldCovers(
  hero: Pick<Hero, 'x' | 'y' | 'maxShield' | 'shieldUp' | 'facingX' | 'facingY'>,
  fromX: number,
  fromY: number
): boolean {
  if (!(hero.maxShield > 0) || !hero.shieldUp) return false;
  const fx = hero.facingX ?? 0;
  const fy = hero.facingY ?? 0;
  const dx = fromX - hero.x;
  const dy = fromY - hero.y;
  if ((!fx && !fy) || (!dx && !dy)) return false;
  return (fx * dx + fy * dy) / (Math.hypot(fx, fy) * Math.hypot(dx, dy)) >= SHIELD_ARC_DOT;
}

/** Flank (+20%) and opening (+30%) multiply onto a landed blow; each adds at least 1. */
export function applyTacticalBonus(
  damage: number,
  flank: boolean,
  opening: boolean,
  bonus: { flank: number; opening: number } = { flank: FLANK_BONUS, opening: OPENING_BONUS }
): number {
  let d = damage;
  if (flank) d = Math.max(d + 1, Math.round(d * (1 + bonus.flank)));
  if (opening) d = Math.max(d + 1, Math.round(d * (1 + bonus.opening)));
  return d;
}

/** Solo flank: one of the hero's allies (a thrall, a charmed foe) also stands next to the target. */
export function soloFlank(floor: DungeonFloor, enemy: Enemy): boolean {
  return floor.enemies.some(
    (a) => a.isAlly && a.hp > 0 && a.id !== enemy.id && Math.max(Math.abs(a.x - enemy.x), Math.abs(a.y - enemy.y)) <= 1
  );
}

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
    case 'regenerating':
      return 'Reactive: Regrows 2 HP/turn unless burning or corroded';
    case 'blinking':
      return 'Reactive: Teleports after a melee hit (root or use range)';
    case 'coordinated':
      return 'Aura: Rallies nearby allies for +25% accuracy';
    case 'summoner':
      return 'Reactive: Summons a minion when bloodied';
    case 'shadow_bound':
      return 'Light-sensitive: Stronger in dark, weakened by Bright torch';
    default:
      if (enemy.isBoss) {
        return 'Boss: Telegraphs heavy area attacks — watch highlighted tiles';
      }
      return null;
  }
}

/**
 * Is kicking this adjacent foe worth a turn? True when it lands in a chasm, lava or revealed trap, or when it slams
 * into a wall, door or another foe AND would stagger (not steadied, not already pinned). Used by the bots.
 */
export function kickPays(floor: DungeonFloor, fromX: number, fromY: number, e: Enemy, turn: number): boolean {
  if (e.isBoss || e.isAlly || e.kind === 'golem' || e.kind === 'gaol_bulwark' || e.scale >= 1.2) return false;
  const dx = Math.sign(e.x - fromX);
  const dy = Math.sign(e.y - fromY);
  if (!dx && !dy) return false;
  const tx = e.x + dx;
  const ty = e.y + dy;
  const dest = floor.tiles[ty * floor.width + tx];
  if (!dest) return false;
  if (dest.type === TileType.Chasm || dest.type === TileType.Lava || dest.type === TileType.TrapRevealed || dest.type === TileType.Basin) return true;
  // TODO #3: shoving a foe off a ledge is a fall
  const onLedge = floor.tiles[e.y * floor.width + e.x]?.type === TileType.Ledge;
  if (onLedge && dest.type !== TileType.Ledge) return true;
  const blocked = isSolid(dest.type) || dest.type === TileType.DoorClosed || floor.enemies.some((o) => o.hp > 0 && o.x === tx && o.y === ty);
  return blocked && !isPinned(e) && (e.staggerReadyAt ?? -Infinity) <= turn;
}
