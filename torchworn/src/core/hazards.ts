/**
 * Reactive dungeon: what each creature makes of ground that hurts.
 *
 *   wary        it won't walk into flame or thick gas if it can wait or go round. Caught in it, it steps out, still
 *               beside you if there is room. In your sight with nothing to do but wait, it gets out of your sight
 *   relentless  the mindless and the made: they come straight through and pay for it
 *   at home     flame-dwellers cross fire as if it were floor; constructs don't breathe
 *
 * Terror overrides all of it: a terrified creature runs from you and looks at nothing else (ai.ts moveAwayFrom).
 * Rules on the floor's own state with no random draws. Bosses, The Hollow and competitive matches don't use them.
 */
import { DIRS_8, TileType, type DungeonFloor, type Enemy, type EnemyKind, type Hero, type TileCell } from './types';
import { chebyshev, getTile, hasLineOfSight, isPassable } from './fov';
import { FIREPROOF, GASPROOF } from './senses';
import { hasStatus } from './status';
import { diagonalBlocked } from './pathfinding';

/** Gas this thick does damage (environment.ts); thinner wisps are only unpleasant. */
export const GAS_HURTS = 0.8;

export const RELENTLESS: ReadonlySet<EnemyKind> = new Set<EnemyKind>([
  'skeleton', 'slime', 'swarm', 'golem', 'gaol_bulwark', 'spark_automaton', 'clockwork_repairer', 'mimic',
]);

/** Turns a wary foe waits for its way to clear before it comes through regardless. */
export const HOLD_LIMIT = 4;

/** What this kind can ignore, for the pathfinder. */
export function immunities(kind: EnemyKind): { fire: boolean; gas: boolean } {
  return { fire: FIREPROOF.has(kind), gas: GASPROOF.has(kind) };
}

/** Would standing here hurt this kind of creature for a reason that will pass (flame, gas, a crack about to breathe)? */
export function hurtsHere(kind: EnemyKind, cell: TileCell | null | undefined): boolean {
  if (!cell) return false;
  return ((cell.fire > 0 || cell.heat === 1) && !FIREPROOF.has(kind)) || (cell.toxicGas > GAS_HURTS && !GASPROOF.has(kind));
}

/** Ground no creature with its wits steps onto by choice, passing or not. */
export function shuns(kind: EnemyKind, cell: TileCell): boolean {
  return hurtsHere(kind, cell) || (cell.type === TileType.Lava && !FIREPROOF.has(kind)) || cell.type === TileType.TrapRevealed;
}

function openTo(e: Enemy, floor: DungeonFloor, hero: Hero, x: number, y: number): boolean {
  const c = getTile(floor, x, y);
  if (!c || !isPassable(c.type) || shuns(e.kind, c) || (hero.x === x && hero.y === y)) return false;
  if (diagonalBlocked(floor, e.x, e.y, x - e.x, y - e.y)) return false;
  return !floor.enemies.some((o) => o.hp > 0 && o.id !== e.id && o.x === x && o.y === y);
}

/** A wary foe standing in flame or gas: the tile it steps out to, nearest the hero first. Null: nothing better beside it. */
export function stepOut(e: Enemy, floor: DungeonFloor, hero: Hero): { x: number; y: number } | null {
  if (RELENTLESS.has(e.kind) || hasStatus(e.statuses, 'rooted') || !hurtsHere(e.kind, getTile(floor, e.x, e.y))) return null;
  let best: { x: number; y: number; d: number } | null = null;
  for (const d of DIRS_8) {
    const x = e.x + d.dx;
    const y = e.y + d.dy;
    if (!openTo(e, floor, hero, x, y)) continue;
    const far = chebyshev(x, y, hero.x, hero.y);
    if (!best || far < best.d) best = { x, y, d: far };
  }
  return best && { x: best.x, y: best.y };
}

/** Is this foe's way barred by flame or gas it would rather wait out? */
export function barred(e: Enemy, floor: DungeonFloor, x: number, y: number): boolean {
  return !RELENTLESS.has(e.kind) && hurtsHere(e.kind, getTile(floor, x, y)) && !hurtsHere(e.kind, getTile(floor, e.x, e.y));
}

/**
 * One turn of waiting for the way to clear. 'go' when its patience is spent; a tile to slip to when it can be seen
 * waiting and somewhere beside it is out of sight (never nearer the hero); null to stand where it is.
 */
export function holdBack(e: Enemy, floor: DungeonFloor, hero: Hero): 'go' | { x: number; y: number } | null {
  e.held = (e.held ?? 0) + 1;
  if (e.held > HOLD_LIMIT) return 'go';
  if (!hasLineOfSight(floor, e.x, e.y, hero.x, hero.y, 9)) return null;
  const here = chebyshev(e.x, e.y, hero.x, hero.y);
  for (const d of DIRS_8) {
    const x = e.x + d.dx;
    const y = e.y + d.dy;
    if (openTo(e, floor, hero, x, y) && chebyshev(x, y, hero.x, hero.y) >= here && !hasLineOfSight(floor, x, y, hero.x, hero.y, 9)) return { x, y };
  }
  return null;
}

/** One line for the inspect card, or null for a creature with nothing unusual about it. */
export function hazardLine(kind: EnemyKind): string | null {
  if (FIREPROOF.has(kind)) return 'walks through fire';
  if (RELENTLESS.has(kind)) return 'comes straight through fire and gas';
  return null;
}
