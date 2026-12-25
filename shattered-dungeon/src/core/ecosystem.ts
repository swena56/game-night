/**
 * Living dungeon: what creatures do about each other and about the ground.
 *
 *   carrion   a body draws scavengers, who eat, mend a little and pay less attention while they do
 *   fire      beasts won't go near an open flame; anything alight runs for water if it is close and has the wits
 *   feuds     rival factions fight when they meet (ai.ts), but only so many may die of it (FEUD_CAP)
 *   cover     hurt shooters duck out of sight between shots
 *   absence   a floor you left settles down: fires die, gas clears, hunters go home
 *
 * Everything is a plain rule on the floor's own state: no random draws, no loot, no experience, nothing off-floor.
 */
import { DIRS_8, TileType, type DungeonFloor, type Enemy, type EnemyKind, type Hero } from './types';
import { chebyshev, getTile, hasLineOfSight, isPassable } from './fov';
import { hasStatus } from './status';
import { ENEMY_FACTIONS } from './ecology';
import { settleNoise } from './noise';
import { settleWorks } from './regionMechanics';
import { FIREPROOF } from './senses';

// ---- carrion --------------------------------------------------------------------------------------------------

export const SCAVENGERS: ReadonlySet<EnemyKind> = new Set<EnemyKind>(['rat', 'albino_rat', 'fetid_rat', 'scavenger', 'crab', 'swarm', 'dwarf_ghoul']);
export const CARRION_TURNS = 60;
export const CARRION_CAP = 6;
export const CARRION_RANGE = 7;
/** Feeding mends this share of full health a turn, up to MEAL_LIMIT of it. */
export const MEAL_SHARE = 0.08;
export const MEAL_LIMIT = 0.8;
/** Turns of eating in one body. */
const MEAL = 12;

/** A foe died here: leave something to eat, unless it was made of stone, spirit or clockwork. */
export function leaveCarrion(floor: DungeonFloor, e: Enemy): void {
  if (floor.plainSenses || e.isAlly || e.isBoss || e.summonerId) return;
  const f = ENEMY_FACTIONS[e.kind];
  if (f === 'clockwork' || f === 'undead' || f === 'boss' || e.kind === 'swarm' || e.kind === 'slime') return;
  const t = getTile(floor, e.x, e.y)?.type;
  if (t === TileType.Lava || t === TileType.Chasm || t === TileType.Water) return;
  const list = (floor.carrion ??= []);
  if (list.some((c) => c.x === e.x && c.y === e.y)) return;
  list.push({ x: e.x, y: e.y, turns: CARRION_TURNS });
  if (list.length > CARRION_CAP) list.shift();
}

/** Is this calm scavenger eating right now? It is easier to creep up on. */
export function isFeeding(e: Enemy, floor: DungeonFloor): boolean {
  return e.aiState === 'wandering' && SCAVENGERS.has(e.kind) && Boolean(floor.carrion?.some((c) => c.x === e.x && c.y === e.y));
}

/**
 * A calm scavenger's interest in a body it can see. 'eat' when it stands on one (and has eaten), a tile to walk to, or
 * null when there is nothing for it.
 */
export function carrionTurn(e: Enemy, floor: DungeonFloor): 'eat' | { x: number; y: number } | null {
  if (!floor.carrion?.length || !SCAVENGERS.has(e.kind) || e.goingHome) return null;
  const here = floor.carrion.find((c) => c.x === e.x && c.y === e.y);
  if (here) {
    here.turns -= CARRION_TURNS / MEAL;
    if (here.turns <= 0) floor.carrion = floor.carrion.filter((c) => c !== here);
    const cap = Math.floor(e.maxHp * MEAL_LIMIT);
    if (e.hp < cap) e.hp = Math.min(cap, e.hp + Math.max(1, Math.round(e.maxHp * MEAL_SHARE)));
    return 'eat';
  }
  let best: { x: number; y: number } | null = null;
  let bestD = CARRION_RANGE + 1;
  for (const c of floor.carrion) {
    const d = chebyshev(e.x, e.y, c.x, c.y);
    if (d >= bestD || floor.enemies.some((o) => o.hp > 0 && o.id !== e.id && o.x === c.x && o.y === c.y)) continue;
    if (!hasLineOfSight(floor, e.x, e.y, c.x, c.y, CARRION_RANGE)) continue;
    best = { x: c.x, y: c.y };
    bestD = d;
  }
  return best;
}

// ---- fire -----------------------------------------------------------------------------------------------------

/** Beasts that keep a tile clear of an open flame. */
export const FEARS_FIRE: ReadonlySet<EnemyKind> = new Set<EnemyKind>(['rat', 'albino_rat', 'fetid_rat', 'gnoll', 'scavenger', 'bat', 'swarm', 'spinner', 'silt_lurker']);

const besideFire = (floor: DungeonFloor, x: number, y: number) =>
  (getTile(floor, x, y)?.fire ?? 0) > 0 || DIRS_8.some((d) => (getTile(floor, x + d.dx, y + d.dy)?.fire ?? 0) > 0);

/** Would this step take a beast up to a flame it isn't already beside? */
export function balksAtFire(e: Enemy, floor: DungeonFloor, x: number, y: number): boolean {
  return FEARS_FIRE.has(e.kind) && besideFire(floor, x, y) && !besideFire(floor, e.x, e.y);
}

const DOUSE_RANGE = 4;

/** Something burning, with the wits to know water, heads for the nearest it can see. Null: none close, or no wits. */
export function waterFor(e: Enemy, floor: DungeonFloor): { x: number; y: number } | null {
  if (!hasStatus(e.statuses, 'burning') || FIREPROOF.has(e.kind) || e.isBoss) return null;
  const f = ENEMY_FACTIONS[e.kind];
  if (f === 'undead' || f === 'clockwork') return null;
  let best: { x: number; y: number } | null = null;
  let bestD = DOUSE_RANGE + 1;
  for (let y = e.y - DOUSE_RANGE; y <= e.y + DOUSE_RANGE; y++) {
    for (let x = e.x - DOUSE_RANGE; x <= e.x + DOUSE_RANGE; x++) {
      const d = chebyshev(e.x, e.y, x, y);
      if (d === 0 || d >= bestD || getTile(floor, x, y)?.type !== TileType.Water) continue;
      if (floor.enemies.some((o) => o.hp > 0 && o.id !== e.id && o.x === x && o.y === y) || !hasLineOfSight(floor, e.x, e.y, x, y, DOUSE_RANGE)) continue;
      best = { x, y };
      bestD = d;
    }
  }
  return best;
}

// ---- feuds ----------------------------------------------------------------------------------------------------

/** Foes that may die to rival foes on one floor. Past it they still snarl, but the floor keeps its fights for you. */
export const FEUD_CAP = 2;
/** Feuds only play out this near a hero, so nothing is settled out of earshot. */
export const FEUD_NEAR = 14;
/** A rival this badly hurt backs out of a territorial fight. */
export const FEUD_YIELD = 0.35;

export function mayFeud(e: Enemy, floor: DungeonFloor, hero: Hero): boolean {
  return (floor.feuds ?? 0) < FEUD_CAP && chebyshev(e.x, e.y, hero.x, hero.y) <= FEUD_NEAR && e.hp > e.maxHp * FEUD_YIELD;
}

// ---- cover ----------------------------------------------------------------------------------------------------

/** Shooters with the sense to use cover. The others stand and shoot. */
export const DUCKERS: ReadonlySet<EnemyKind> = new Set<EnemyKind>(['scorpio', 'chain_binder', 'dwarf_warlock', 'shaman']);

/**
 * A hurt shooter that has just fired steps out of sight, then comes back to fire again: always shot, duck, shot, so it
 * can be timed and cornered. Returns the tile to duck to, or null to stand and shoot.
 */
export function duckStep(e: Enemy, floor: DungeonFloor, hero: Hero, dist: number): { x: number; y: number } | null {
  if (!DUCKERS.has(e.kind) || e.hp > e.maxHp * 0.5 || dist < 3) return null;
  if (e.ducked !== false) return null; // hasn't shot since it last ducked
  for (const d of DIRS_8) {
    const x = e.x + d.dx;
    const y = e.y + d.dy;
    const c = getTile(floor, x, y);
    if (!c || !isPassable(c.type) || c.fire > 0 || c.type === TileType.Lava || c.type === TileType.TrapRevealed) continue;
    if (chebyshev(x, y, hero.x, hero.y) < dist || hasLineOfSight(floor, x, y, hero.x, hero.y, 9)) continue;
    if (floor.enemies.some((o) => o.hp > 0 && o.x === x && o.y === y)) continue;
    return { x, y };
  }
  return null;
}

// ---- scent ----------------------------------------------------------------------------------------------------

export const SCENT_LENGTH = 30;

/** Leave a hero's scent on the tile they stand on. Wading through water washes the trail away behind them. */
export function layScent(floor: DungeonFloor, hero: Hero): void {
  if (floor.plainSenses) return;
  if (getTile(floor, hero.x, hero.y)?.type === TileType.Water) {
    floor.scent = undefined;
    return;
  }
  const i = hero.y * floor.width + hero.x;
  const trail = (floor.scent ??= []);
  if (trail[trail.length - 1] === i) return;
  const had = trail.indexOf(i);
  if (had >= 0) trail.splice(had, 1);
  trail.push(i);
  if (trail.length > SCENT_LENGTH) trail.shift();
}

// ---- time ------------------------------------------------------------------------------------------------------

/** Once per world turn on the floor the heroes are on. */
export function tickEcosystem(floor: DungeonFloor, heroes: readonly Hero[], now: number): void {
  floor.tendedAt = now;
  if (floor.plainSenses) return;
  settleNoise(floor);
  for (const h of heroes) if (h.hp > 0) layScent(floor, h);
  if (floor.carrion?.length) {
    for (const c of floor.carrion) c.turns--;
    floor.carrion = floor.carrion.filter((c) => c.turns > 0 && (getTile(floor, c.x, c.y)?.fire ?? 0) <= 0);
  }
}

/** Turns away before the foes left behind have given up and gone home. */
export const SETTLE_AFTER = 15;

/**
 * The heroes are back on a floor they left `away` turns ago. Nothing was simulated meanwhile, so work out what the time
 * did: flames and gas are gone if they had long enough, and whoever was hunting has gone home. What was opened, broken,
 * taken or killed stays that way, wounds and all.
 */
export function settleFloor(floor: DungeonFloor, away: number, heroes: readonly { x: number; y: number }[]): void {
  if (floor.plainSenses || away <= 0) return;
  for (const c of floor.tiles) {
    if (c.fire > 0) {
      const left = c.fire - away;
      if (left <= 0) {
        if (c.type === TileType.Grass || c.type === TileType.HighGrass || c.type === TileType.Barricade || c.type === TileType.Crate || c.type === TileType.DoorClosed || c.type === TileType.DoorOpen) c.type = TileType.Embers;
        c.fire = 0;
      } else c.fire = left;
    }
    if (c.toxicGas > 0 && away >= 8) c.toxicGas = 0;
    if ((c.steam ?? 0) > 0) c.steam! > away ? (c.steam! -= away) : delete c.steam;
    if (c.type === TileType.Ice && (c.ice = (c.ice ?? 0) - away) <= 0) {
      c.type = TileType.Water;
      delete c.ice;
    }
    if ((c.oil ?? 0) > 0) c.oil! > away ? (c.oil! -= away) : delete c.oil;
  }
  for (const f of floor.flares ?? []) f.turns -= away;
  if (floor.flares) floor.flares = floor.flares.filter((f) => f.turns > 0);
  if (floor.carrion) floor.carrion = floor.carrion.map((c) => ({ ...c, turns: c.turns - away })).filter((c) => c.turns > 0);
  settleWorks(floor, away);
  floor.scent = undefined;
  floor.stir = undefined;
  if (away < SETTLE_AFTER) return;
  const taken = new Set(heroes.map((h) => h.y * floor.width + h.x));
  for (const e of floor.enemies) if (e.hp > 0) taken.add(e.y * floor.width + e.x);
  for (const e of floor.enemies) {
    if (e.hp <= 0 || e.isAlly || e.isBoss || e.anchored || e.kind === 'hollow' || e.aiState === 'sleeping') continue;
    if ((e.carriedItems?.length ?? 0) > 0) continue; // a thief with your things keeps running
    e.aiState = e.homeRest && away >= SETTLE_AFTER * 2 ? 'sleeping' : 'wandering';
    e.targetX = null;
    e.targetY = null;
    e.search = undefined;
    e.awareness = undefined;
    e.lostFor = undefined;
    e.windup = undefined;
    e.goingHome = undefined;
    e.alerted = false;
    e.fleeTurns = 0;
    if (e.homeX === undefined || e.homeY === undefined) continue;
    const home = e.homeY * floor.width + e.homeX;
    const c = floor.tiles[home];
    if (taken.has(home) || !isPassable(c.type) || c.type === TileType.Lava) continue;
    if (heroes.some((h) => chebyshev(h.x, h.y, e.homeX!, e.homeY!) <= 2)) continue; // never drop one on top of the stairs
    taken.delete(e.y * floor.width + e.x);
    taken.add(home);
    e.x = e.homeX;
    e.y = e.homeY;
  }
}
