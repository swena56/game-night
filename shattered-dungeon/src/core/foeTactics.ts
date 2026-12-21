/**
 * Foe tactics (dungeon identity round, 2026-12-20): two behaviours the audit found missing.
 *
 *   Stalking   predators (hounds, gilded ghouls, shade fencers) that see a strong, brightly lit hero hang back at the
 *              edge of the light instead of charging. They close in the moment the hero looks weak: the torch is
 *              turned down or guttering, the hero is under half health, another foe is already on them, or the
 *              stalker is hurt. Patience runs out after STALK_PATIENCE turns either way, so a stalker never
 *              stalls a fight forever. The intent card says "Stalking" so it reads as a choice, not a bug.
 *
 *   Refuge     a fleeing foe runs somewhere that makes sense instead of straight away: toward an awake packmate it
 *              can rouse (it cries out once when it gets there), or, for a light-shy foe, into the nearest dark.
 *              Each step must not bring it closer to the hero; with no refuge it backs straight off as before.
 *
 * Both are pure rules (no random draws), so seeded runs stay reproducible and co-op lockstep is unaffected.
 * Competitive matches skip them (ai.ts checks opts.competitive).
 */
import { DIRS_8, TileType, type DungeonFloor, type Enemy, type EnemyKind, type Hero } from './types';
import { chebyshev, getTile, isPassable } from './fov';
import { effectiveStance, isGuttering } from './light';
import { applyStatus, hasStatus } from './status';
import type { EventBus } from './events';
import { LIGHT_SHY } from './variety';
import { isLit } from './actions/delve';

export const STALKERS: ReadonlySet<EnemyKind> = new Set<EnemyKind>(['gnoll', 'dwarf_ghoul', 'shade_duelist']);
export const STALK_PATIENCE = 6;
/** The ring a stalker keeps: no nearer than MIN, no farther than MAX. */
export const STALK_MIN = 3;
export const STALK_MAX = 5;

const patience = new WeakMap<Enemy, number>();
const cried = new WeakSet<Enemy>();

/** Why a stalker would commit now, or null when it would keep stalking. Exported for tests and the intent card. */
export function stalkerOpening(enemy: Enemy, floor: DungeonFloor, hero: Hero): string | null {
  if (effectiveStance(hero) !== 'bright' || isGuttering(hero)) return 'your light is low';
  if (hero.hp <= hero.maxHp * 0.5) return 'you are hurt';
  if (enemy.hp < enemy.maxHp) return 'it is wounded and angry';
  if ((patience.get(enemy) ?? 0) >= STALK_PATIENCE) return 'its patience ran out';
  const engaged = floor.enemies.some((o) => o.id !== enemy.id && o.hp > 0 && !o.isAlly && o.aiState !== 'sleeping' && chebyshev(o.x, o.y, hero.x, hero.y) <= 1);
  if (engaged) return 'you are busy with another';
  return null;
}

/** True when this foe would spend its turn stalking rather than attacking (no side effects). */
export function isStalking(enemy: Enemy, floor: DungeonFloor, hero: Hero, canSeeHero: boolean, dist: number): boolean {
  if (!STALKERS.has(enemy.kind) || enemy.isBoss || enemy.isAlly || !canSeeHero) return false;
  if (enemy.aiState !== 'hunting' || enemy.windup || hasStatus(enemy.statuses, 'charm')) return false;
  if (dist < 2 || dist > STALK_MAX + 2) return false;
  return stalkerOpening(enemy, floor, hero) === null;
}

function freeTile(floor: DungeonFloor, hero: Hero, x: number, y: number, selfId: string): boolean {
  const c = getTile(floor, x, y);
  if (!c || !isPassable(c.type, false) || c.fire > 0 || c.type === TileType.TrapRevealed || c.type === TileType.Lava || c.type === TileType.Chasm) return false;
  if (hero.x === x && hero.y === y) return false;
  return !floor.enemies.some((e) => e.hp > 0 && e.id !== selfId && e.x === x && e.y === y);
}

/**
 * The stalker's step this turn: a tile that keeps it in the ring around the hero, preferring the dark, or null to
 * hold still. Counts a turn of patience.
 */
export function stalkStep(enemy: Enemy, floor: DungeonFloor, hero: Hero): { x: number; y: number } | null {
  patience.set(enemy, (patience.get(enemy) ?? 0) + 1);
  const d0 = chebyshev(enemy.x, enemy.y, hero.x, hero.y);
  const score = (x: number, y: number) => {
    const d = chebyshev(x, y, hero.x, hero.y);
    const ring = d < STALK_MIN ? (STALK_MIN - d) * 3 : d > STALK_MAX ? d - STALK_MAX : 0;
    return ring + (isLit(floor, x, y) ? 0.5 : 0);
  };
  let best: { x: number; y: number; s: number } | null = null;
  const here = score(enemy.x, enemy.y);
  for (const d of DIRS_8) {
    const nx = enemy.x + d.dx;
    const ny = enemy.y + d.dy;
    if (!freeTile(floor, hero, nx, ny, enemy.id)) continue;
    const s = score(nx, ny);
    if (s < here - 0.01 && (!best || s < best.s)) best = { x: nx, y: ny, s };
  }
  if (best) return best;
  // already in the ring: circle sideways now and then so it reads as prowling (by the turn count, no roll)
  if (d0 >= STALK_MIN && d0 <= STALK_MAX && (patience.get(enemy) ?? 0) % 2 === 0) {
    for (const d of DIRS_8) {
      const nx = enemy.x + d.dx;
      const ny = enemy.y + d.dy;
      if (chebyshev(nx, ny, hero.x, hero.y) !== d0 || !freeTile(floor, hero, nx, ny, enemy.id)) continue;
      return { x: nx, y: ny };
    }
  }
  return null;
}

/** Forget a stalker's patience when it loses the hero. */
export function resetStalk(enemy: Enemy): void {
  patience.delete(enemy);
}

const REFUGE_RANGE = 10;

/**
 * Where a fleeing foe runs: an awake packmate it can rouse, or (light-shy foes) the nearest dark tile out of the
 * hero's sight line of fire. Null: no sensible refuge, back straight off.
 */
export function refugeFor(enemy: Enemy, floor: DungeonFloor, hero: Hero): { x: number; y: number; kind: 'ally' | 'dark' } | null {
  let best: { x: number; y: number; d: number } | null = null;
  for (const o of floor.enemies) {
    if (o.id === enemy.id || o.hp <= 0 || o.isAlly || o.aiState === 'fleeing' || o.isBoss) continue;
    const d = chebyshev(o.x, o.y, enemy.x, enemy.y);
    if (d > REFUGE_RANGE || chebyshev(o.x, o.y, hero.x, hero.y) < 3) continue;
    // the packmate must be farther from the hero than the fleeing foe is, or running to it means running past the hero
    if (chebyshev(o.x, o.y, hero.x, hero.y) <= chebyshev(enemy.x, enemy.y, hero.x, hero.y) || d >= chebyshev(o.x, o.y, hero.x, hero.y)) continue;
    if (!best || d < best.d) best = { x: o.x, y: o.y, d };
  }
  if (best) return { x: best.x, y: best.y, kind: 'ally' };
  if (LIGHT_SHY.has(enemy.kind) && isLit(floor, enemy.x, enemy.y)) {
    let dark: { x: number; y: number; d: number } | null = null;
    for (let r = 1; r <= 6 && !dark; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
          const x = enemy.x + dx;
          const y = enemy.y + dy;
          if (!freeTile(floor, hero, x, y, enemy.id) || isLit(floor, x, y)) continue;
          if (chebyshev(x, y, hero.x, hero.y) < chebyshev(enemy.x, enemy.y, hero.x, hero.y)) continue;
          const d = chebyshev(x, y, hero.x, hero.y);
          if (!dark || d > dark.d) dark = { x, y, d };
        }
      }
    }
    if (dark) return { x: dark.x, y: dark.y, kind: 'dark' };
  }
  return null;
}

/**
 * One step toward the refuge that does not bring the foe closer to the hero, or null when none does.
 */
export function refugeStep(enemy: Enemy, floor: DungeonFloor, hero: Hero, goal: { x: number; y: number }): { x: number; y: number } | null {
  const d0 = chebyshev(enemy.x, enemy.y, hero.x, hero.y);
  const g0 = chebyshev(enemy.x, enemy.y, goal.x, goal.y);
  let best: { x: number; y: number; g: number; h: number } | null = null;
  for (const d of DIRS_8) {
    const nx = enemy.x + d.dx;
    const ny = enemy.y + d.dy;
    if (!freeTile(floor, hero, nx, ny, enemy.id)) continue;
    const h = chebyshev(nx, ny, hero.x, hero.y);
    const g = chebyshev(nx, ny, goal.x, goal.y);
    if (h < d0 || g >= g0) continue;
    if (!best || g < best.g || (g === best.g && h > best.h)) best = { x: nx, y: ny, g, h };
  }
  return best ? { x: best.x, y: best.y } : null;
}

/**
 * A fleeing foe that reached a packmate rouses it toward the hero, once. Returns the packmates it woke.
 */
export function cryForHelp(enemy: Enemy, floor: DungeonFloor, hero: Hero): Enemy[] {
  if (cried.has(enemy)) return [];
  const woke: Enemy[] = [];
  for (const o of floor.enemies) {
    if (o.id === enemy.id || o.hp <= 0 || o.isAlly || o.isBoss || chebyshev(o.x, o.y, enemy.x, enemy.y) > 2) continue;
    if (o.aiState === 'hunting' || o.aiState === 'fleeing') continue;
    o.aiState = 'investigating';
    o.targetX = hero.x;
    o.targetY = hero.y;
    o.alerted = true;
    woke.push(o);
  }
  if (woke.length) cried.add(enemy);
  return woke;
}

/** Enemy kinds that act as pack alphas, commanders, or banner-bearers. */
export const LEADER_KINDS: ReadonlySet<EnemyKind> = new Set<EnemyKind>([
  'bell_ringer',
  'bog_chanter',
]);

/**
 * Swarm leader morale breaks: when a pack's alpha, elite, or commander falls,
 * awake lesser minions within 6 tiles panic and flee for 2 turns.
 */
export function breakSwarmMorale(
  floor: DungeonFloor,
  slain: Pick<Enemy, 'id' | 'x' | 'y' | 'kind' | 'isElite' | 'isBoss' | 'isAlly'>,
  events?: EventBus
): number {
  if (slain.isAlly) return 0;
  if (!slain.isElite && !slain.isBoss && !LEADER_KINDS.has(slain.kind)) return 0;
  let panicked = 0;
  for (const other of floor.enemies) {
    if (other.id === slain.id || other.hp <= 0 || other.isAlly || other.isBoss || other.isElite) continue;
    if (other.aiState === 'sleeping') continue;
    if (chebyshev(other.x, other.y, slain.x, slain.y) > 6) continue;
    applyStatus(other.statuses, 'terror', 2, 1, 'morale break');
    other.aiState = 'fleeing';
    other.fleeTurns = 2;
    events?.emit({ type: 'status_applied', targetId: other.id, kind: 'terror', x: other.x, y: other.y });
    panicked++;
  }
  return panicked;
}
