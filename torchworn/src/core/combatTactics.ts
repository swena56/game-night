import { ICE_SLIDE } from './elements';
import { currentAt, drifts, SHOVE_SWEEP, sweptTo } from './regionMechanics';
import { temperOf } from './foeMind';
import { chebyshev, isSolid } from './fov';
import { weaponFamily, type WeaponFamily } from './loot';
import { diagonalBlocked } from './pathfinding';
import { applyStatus, hasStatus, removeStatus } from './status';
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

/**
 * Find the best adjacent hostile target step `{ dx, dy }` when the player triggers Wait,
 * returning `null` if no valid melee target is in range (or the hero is paralyzed).
 */
export function findWaitAttackStep(
  hero: Pick<Hero, 'x' | 'y' | 'statuses' | 'lastTargetEnemyId'>,
  floor: DungeonFloor,
): { dx: number; dy: number } | null {
  if (hasStatus(hero.statuses, 'paralysis')) return null;
  let best: Enemy | null = null;
  let bestScore = Infinity;
  for (const e of floor.enemies) {
    if (e.hp <= 0 || e.isAlly) continue;
    const dx = e.x - hero.x;
    const dy = e.y - hero.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== 1) continue;
    if (diagonalBlocked(floor, hero.x, hero.y, dx, dy)) continue;
    const isLast = hero.lastTargetEnemyId && e.id === hero.lastTargetEnemyId ? -10000 : 0;
    const diagPenalty = Math.abs(dx) + Math.abs(dy) === 2 ? 0.5 : 0;
    const score = isLast + e.hp + diagPenalty;
    if (score < bestScore) {
      bestScore = score;
      best = e;
    }
  }
  return best ? { dx: best.x - hero.x, dy: best.y - hero.y } : null;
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

function inFrontArc(
  hero: Pick<Hero, 'x' | 'y' | 'facingX' | 'facingY'>,
  fromX: number,
  fromY: number,
): boolean {
  const fx = hero.facingX ?? 0;
  const fy = hero.facingY ?? 0;
  const dx = fromX - hero.x;
  const dy = fromY - hero.y;
  if ((!fx && !fy) || (!dx && !dy)) return false;
  return (fx * dx + fy * dy) / (Math.hypot(fx, fy) * Math.hypot(dx, dy)) >= SHIELD_ARC_DOT;
}

/** Is this foe's tile inside a raised shield's arc? Only shield-bearers (Vanguard) with the shield up have one. */
export function heroShieldCovers(
  hero: Pick<Hero, 'x' | 'y' | 'maxShield' | 'shieldUp' | 'facingX' | 'facingY'>,
  fromX: number,
  fromY: number
): boolean {
  return hero.maxShield > 0 && Boolean(hero.shieldUp) && inFrontArc(hero, fromX, fromY);
}

/** Is this foe's tile inside a braced hero's front arc? Universal counterpart to heroShieldCovers for Brace. */
export function heroBracedCovers(
  hero: Pick<Hero, 'x' | 'y' | 'statuses' | 'facingX' | 'facingY'>,
  fromX: number,
  fromY: number
): boolean {
  return hasStatus(hero.statuses, 'braced') && inFrontArc(hero, fromX, fromY);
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

/** #2592: where a kick would send this foe, by the rules both engines' shoves follow. */
export interface KickOutcome {
  /** The tile it ends on: its own when it can't be moved. */
  x: number;
  y: number;
  kind: 'unknown' | 'blocked' | 'heavy' | 'wall' | 'door' | 'foe' | 'chasm' | 'lava' | 'trap' | 'basin' | 'fall' | 'ice' | 'current' | 'open';
  label: string;
}

const KICK_LABEL: Record<KickOutcome['kind'], string> = {
  unknown: 'landing out of sight',
  blocked: 'blocked, slam in place',
  heavy: "too heavy, won't move",
  wall: 'into the wall',
  door: 'into the door',
  foe: 'into another foe',
  chasm: 'into the chasm',
  lava: 'into lava',
  trap: 'onto a trap',
  basin: 'into the basin',
  fall: 'off the ledge',
  ice: 'skidding across the ice',
  current: 'into the current, and away',
  open: 'back one tile',
};

export function isTooHeavy(e: Enemy): boolean {
  return e.isBoss || e.kind === 'golem' || e.kind === 'gaol_bulwark' || e.scale >= 1.2;
}

type Position = { x: number; y: number };
type KickView = { heroes: readonly Position[] };

/** For player previews, stop at unseen ground and account for other heroes. Rival heroes
 * follow kickHero's one-step rules, without monster weight, sliding or drift. */
export function kickOutcome(
  floor: DungeonFloor, fromX: number, fromY: number, e: Enemy | Hero,
  view?: KickView, slid = 0
): KickOutcome {
  const at = (kind: KickOutcome['kind'], x = e.x, y = e.y): KickOutcome => ({ x, y, kind, label: KICK_LABEL[kind] });
  const monster = 'isBoss' in e;
  if (monster && isTooHeavy(e)) return at('heavy');
  const x = e.x + Math.sign(e.x - fromX);
  const y = e.y + Math.sign(e.y - fromY);
  const dest = x < 0 || y < 0 || x >= floor.width || y >= floor.height ? undefined : floor.tiles[y * floor.width + x];
  if (view && !dest?.visible) return at('unknown');
  if (!dest || isSolid(dest.type)) return at('wall');
  if (dest.type === TileType.DoorClosed) return at('door');
  if (view?.heroes.some((h) => h.x === x && h.y === y)) return at('blocked');
  if (dest.visible && floor.enemies.some((o) => o.hp > 0 && o.x === x && o.y === y)) return at('foe');
  if (dest.type === TileType.Chasm) return at('chasm', x, y);
  if (dest.type === TileType.Lava) return at('lava', x, y);
  if (dest.type === TileType.TrapRevealed) return at('trap', x, y); // a hidden trap stays a surprise
  if (!monster) return at('open', x, y);
  if (dest.type === TileType.Basin) return at('basin', x, y);
  if (floor.tiles[e.y * floor.width + e.x]?.type === TileType.Ledge && dest.type !== TileType.Ledge) return at('fall', x, y);
  // ice carries it on, into whatever is at the far side
  if (dest.type === TileType.Ice && slid < ICE_SLIDE) {
    const on = kickOutcome(floor, e.x, e.y, { ...e, x, y }, view, slid + 1);
    return on.kind === 'open' ? { ...on, kind: 'ice', label: KICK_LABEL.ice } : on;
  }
  if (currentAt(floor, x, y) && drifts(e)) {
    const to = sweptTo(floor, view?.heroes ?? [{ x: fromX, y: fromY }], x, y, SHOVE_SWEEP, !!view);
    if (view && !floor.tiles[to.y * floor.width + to.x]?.visible) return at('unknown');
    if (to.x !== x || to.y !== y) return at('current', to.x, to.y);
  }
  return at('open', x, y);
}

/** What the ground does to a foe that lands on it: worth walking round for. */
export const NASTY: ReadonlySet<KickOutcome['kind']> = new Set<KickOutcome['kind']>(['chasm', 'lava', 'trap', 'fall']);

/**
 * Where a kick would drop this foe somewhere bad: `now` when the hero already stands right for it. Null when the ground
 * offers nothing, or nobody could stand on the far side. The kick button says what a kick does from here; this says that
 * another side is better (roadmap TW-403).
 */
export function kickSetup(floor: DungeonFloor, hero: Position, e: Enemy, view?: KickView): { x: number; y: number; now: boolean; label: string; out: KickOutcome } | null {
  let best: { x: number; y: number; now: boolean; out: KickOutcome; d: number } | null = null;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const x = e.x + dx, y = e.y + dy;
      const t = floor.tiles[y * floor.width + x];
      const now = x === hero.x && y === hero.y;
      if (!t || x < 0 || x >= floor.width) continue;
      if (!now && (!t.visible || isSolid(t.type) || t.type === TileType.Chasm || t.type === TileType.Lava || t.type === TileType.TrapRevealed || t.fire > 0 || floor.enemies.some((o) => o.hp > 0 && o.x === x && o.y === y))) continue;
      const out = kickOutcome(floor, x, y, e, view);
      if (!NASTY.has(out.kind)) continue;
      const onto = floor.tiles[out.y * floor.width + out.x];
      if (!onto?.visible) continue; // nothing the hero can't see
      const d = Math.max(Math.abs(x - hero.x), Math.abs(y - hero.y));
      if (!best || d < best.d) best = { x, y, now, out, d };
    }
  }
  return best && { x: best.x, y: best.y, now: best.now, label: best.out.label, out: best.out };
}

/** #2593: a braced hero takes this share of the next blow from the front; the brace is then spent. */
export const BRACE_KEEP = 0.55;
/** The brace holds through the foes' next turn and one more. */
export const BRACE_TURNS = 2;

/** Set the feet toward (tx, ty) and brace. The status carries the expiry; facing carries the direction. */
export function braceHero(hero: Hero, tx: number, ty: number): void {
  const dx = Math.sign(tx - hero.x);
  const dy = Math.sign(ty - hero.y);
  if (dx || dy) {
    hero.facingX = dx;
    hero.facingY = dy;
  }
  applyStatus(hero.statuses, 'braced', BRACE_TURNS, 1, 'brace');
}

/** The foes whose marked blows are about to land where the hero stands, the nearest first. */
export function marksOnHero(floor: DungeonFloor, hero: Pick<Hero, 'x' | 'y'>): Enemy[] {
  return floor.enemies
    .filter((e) => e.hp > 0 && !e.isAlly && Boolean(e.windup?.tiles.some((t) => t.x === hero.x && t.y === hero.y)))
    .sort((a, b) => chebyshev(a.x, a.y, hero.x, hero.y) - chebyshev(b.x, b.y, hero.x, hero.y));
}

/** Whom a brace is set against: whoever has marked the hero's tile, or else the nearest. One rule for both engines, the button and the bots. */
export function braceAgainst<F extends { x: number; y: number }>(floor: DungeonFloor, hero: Pick<Hero, 'x' | 'y'>, near: F | undefined): Enemy | F | undefined {
  return marksOnHero(floor, hero).find((e) => floor.tiles[e.y * floor.width + e.x]?.visible) ?? near;
}

/** Take the brace off a landed blow: the reduced damage when it came from the front, else the damage unchanged. */
export function spendBrace(hero: Hero, fromX: number, fromY: number, damage: number): { damage: number; spent: boolean } {
  if (damage <= 0 || !heroBracedCovers(hero, fromX, fromY)) return { damage, spent: false };
  removeStatus(hero.statuses, 'braced');
  return { damage: Math.max(1, Math.round(damage * BRACE_KEEP)), spent: true };
}

/** TW-804: plain Weapon Art multiplier vs situational Moment multiplier. */
export const WEAPON_ART_BASE_MULT = 1.15;
export const WEAPON_ART_MOMENT_MULT = 1.8;
/**
 * In a match an art is worth the same every time, as before Moments: a duel has no second foe, no ally to flank with and
 * nobody asleep, so the dagger's Moment hardly ever came and the Nightblade fell from 43% to 18% of its bot duels.
 */
export const WEAPON_ART_MATCH_MULT: Record<WeaponFamily, number> = { sword: 1.25, spear: 1.45, axe: 1.65, dagger: 1.85, mace: 1.35 };

export interface WeaponArtMomentResult {
  active: boolean;
  reason: string;
}

/** Whom a sword's sweep also catches: foes in reach that stand beside the hero or beside the one it is aimed at. */
export function sweepExtras<E extends Enemy>(floor: DungeonFloor, hero: Pick<Hero, 'x' | 'y'>, target: Pick<Enemy, 'id' | 'x' | 'y'>, foes: readonly E[]): E[] {
  return foes.filter(
    (e) =>
      e.id !== target.id &&
      e.hp > 0 &&
      !e.isAlly &&
      ((chebyshev(hero.x, hero.y, e.x, e.y) <= 1 && !diagonalBlocked(floor, hero.x, hero.y, e.x - hero.x, e.y - hero.y)) ||
        (chebyshev(target.x, target.y, e.x, e.y) <= 1 && !diagonalBlocked(floor, target.x, target.y, e.x - target.x, e.y - target.y))),
  );
}

/** Not guards, but an axe was made for them. */
const THICK_HIDED: ReadonlySet<Enemy['kind']> = new Set<Enemy['kind']>(['brute', 'golem']);

/** Nowhere to give ground: a wall, a shut door or another foe right behind it, seen from the hero. */
export function backedUp(floor: DungeonFloor, hero: Pick<Hero, 'x' | 'y'>, e: Enemy): boolean {
  const x = e.x + Math.sign(e.x - hero.x);
  const y = e.y + Math.sign(e.y - hero.y);
  const t = x < 0 || y < 0 || x >= floor.width || y >= floor.height ? undefined : floor.tiles[y * floor.width + x];
  return !t || isSolid(t.type) || t.type === TileType.DoorClosed || floor.enemies.some((o) => o.hp > 0 && o.id !== e.id && !o.isAlly && o.x === x && o.y === y);
}

/**
 * TW-804: True when the weapon family's signature tactical condition ("Moment") holds on `target`,
 * elevating the Weapon Art from 115% + utility to a 180% peak strike.
 */
export function weaponArtMoment(
  floor: DungeonFloor,
  hero: Hero,
  target: Enemy,
  opts?: {
    surprise?: boolean;
    allies?: readonly Hero[];
    extraTargets?: readonly Enemy[];
  },
): WeaponArtMomentResult {
  const fam = weaponFamily(hero.equipment.weapon) ?? 'sword';
  if (fam === 'sword') {
    return sweepExtras(floor, hero, target, opts?.extraTargets ?? floor.enemies).length > 0
      ? { active: true, reason: 'Moment: two foes in one sweep (180%)' }
      : { active: false, reason: 'Moment: catch a second foe beside you or your target for 180%' };
  }
  if (fam === 'spear') {
    if (Boolean(target.windup) || (target.pumpedUp ?? 0) > 0) {
      return { active: true, reason: 'Moment: catching a wind-up (180%)' };
    }
    const dist = chebyshev(hero.x, hero.y, target.x, target.y);
    const dx = Math.sign(target.x - hero.x);
    const dy = Math.sign(target.y - hero.y);
    const mid = dist === 2
      ? floor.enemies.find((e) => e.hp > 0 && !e.isAlly && e.x === hero.x + dx && e.y === hero.y + dy && e.id !== target.id)
      : undefined;
    if (mid) return { active: true, reason: 'Moment: 2 foes lined up (180%)' };
    const coming = dist === 2 && target.aiState === 'hunting' && !isPinned(target);
    return coming
      ? { active: true, reason: 'Moment: meeting it as it comes (180%)' }
      : { active: false, reason: 'Moment: meet a foe two tiles off, winding up, or in line with another for 180%' };
  }
  if (fam === 'axe') {
    const hardened =
      hasStatus(target.statuses, 'barkskin') ||
      (target.shield ?? 0) > 0 ||
      Boolean(target.stageWard) ||
      Boolean(target.adaptiveGuard) ||
      // a guard with somebody at its side to guard
      (temperOf(target.kind) === 'defender' && floor.enemies.some((e) => e.id !== target.id && e.hp > 0 && !e.isAlly && chebyshev(e.x, e.y, target.x, target.y) <= 2)) ||
      THICK_HIDED.has(target.kind);
    return hardened
      ? { active: true, reason: 'Moment: splitting a guard or shell (180%)' }
      : { active: false, reason: 'Moment: strike a guard beside the one it guards, a brute or golem, or a foe behind a shield, shell or ward, for 180%' };
  }
  if (fam === 'dagger') {
    const surprise =
      opts?.surprise ??
      (target.aiState === 'sleeping' || !target.alerted || hasStatus(hero.statuses, 'invisibility'));
    const flanked =
      soloFlank(floor, target) ||
      Boolean(opts?.allies?.some((h) => h.id !== hero.id && h.hp > 0 && chebyshev(h.x, h.y, target.x, target.y) <= 1));
    return surprise || flanked
      ? { active: true, reason: surprise ? 'Moment: unseen ambush (180%)' : 'Moment: flanked opening (180%)' }
      : { active: false, reason: 'Moment: ambush or flank your target for 180%' };
  }
  const offBalance = isPinned(target) || (target.recoveryTurns ?? 0) > 0 || Boolean(target.riposteReady);
  if (offBalance) return { active: true, reason: 'Moment: crushing an off-balance foe (180%)' };
  return backedUp(floor, hero, target)
    ? { active: true, reason: 'Moment: it has nowhere to give (180%)' }
    : { active: false, reason: 'Moment: smash a foe that is off balance or backed against something for 180%' };
}

/** Find the first legal candidate enemy in range where the active weapon family's Moment triggers. */
export function pickWeaponArtMomentTarget<E extends Enemy>(
  floor: DungeonFloor,
  hero: Hero,
  range: number,
  candidates: readonly E[],
  opts?: {
    isSurprise?: (e: E) => boolean;
    allies?: readonly Hero[];
  },
): E | null {
  for (const e of candidates) {
    if (e.hp <= 0 || e.isAlly) continue;
    if (chebyshev(hero.x, hero.y, e.x, e.y) > range) continue;
    if (weaponArtMoment(floor, hero, e, { surprise: opts?.isSurprise?.(e), allies: opts?.allies }).active) {
      return e;
    }
  }
  return null;
}

/**
 * TW-804: An opening blow (flank, stagger, recovery, riposte) refunds half a Weapon Art charge,
 * turning two openings into +1 charge cleanly across both solo and co-op.
 */
export function awardOpeningCharge(
  hero: Hero,
  log?: (text: string, tone: 'positive' | 'info') => void,
): boolean {
  if (hero.maxWeaponCharges <= 0 || hero.weaponCharges >= hero.maxWeaponCharges) return false;
  if (!hero.artHalfCharge) {
    hero.artHalfCharge = true;
    log?.('⚡ Opening pressed (½ art charge gathered).', 'info');
    return false;
  }
  hero.artHalfCharge = false;
  hero.weaponCharges += 1;
  log?.('⚡ Openings paid back +1 Weapon Art charge!', 'positive');
  return true;
}

/** #2605: what sets this foe off, in plain words, for the inspect card. Null when nothing does. */
export function describeEnemyTrigger(enemy: Enemy): string | null {
  const t: Partial<Record<NonNullable<Enemy['eliteAffix']>, string>> = {
    explosive: 'When it dies: explodes across the tiles around it.',
    vampiric: 'When it hits you: heals for up to half the damage.',
    regenerating: 'Each turn: regrows 2 HP, unless burning or corroded.',
    blinking: 'When struck in melee: teleports away, unless rooted.',
    summoner: 'When bloodied: calls one minion.',
    volatile: 'When struck: throws sparks onto nearby tiles. Explodes on death.',
    mirror_carapace: 'When shot or zapped: throws 35% of it back, until staggered.',
    blood_scent: 'When you bleed or drop below 60% HP: hits 30% harder.',
    echo: 'Repeats your last action one turn late: strike and it strikes, step and it only steps, wait and it waits.',
  };
  const out = enemy.eliteAffix ? t[enemy.eliteAffix] : undefined;
  if (out) return out;
  if (enemy.adaptiveGuard) return 'When hit twice from the same side: turns its guard there (-25%). A new angle breaks it (+15%).';
  if (enemy.kind === 'swarm') return 'When hit in melee: splits in two.';
  if (enemy.kind === 'skeleton') return 'When it dies: bursts into bone shards.';
  return null;
}

/**
 * Is kicking this adjacent foe worth a turn? True when it lands in a chasm, lava or revealed trap, or when it slams
 * into a wall, door or another foe AND would stagger (not steadied, not already pinned). Used by the bots.
 */
export function kickPays(floor: DungeonFloor, fromX: number, fromY: number, e: Enemy, turn: number): boolean {
  if (e.isAlly || isTooHeavy(e)) return false;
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
  // across ice it is what it slides into that counts
  if (dest.type === TileType.Ice && !floor.enemies.some((o) => o.hp > 0 && o.x === tx && o.y === ty)) {
    const end = kickOutcome(floor, fromX, fromY, e).kind;
    return end === 'chasm' || end === 'lava' || end === 'trap' || end === 'basin' || ((end === 'wall' || end === 'door' || end === 'foe') && !isPinned(e) && (e.staggerReadyAt ?? -Infinity) <= turn);
  }
  const blocked = isSolid(dest.type) || dest.type === TileType.DoorClosed || floor.enemies.some((o) => o.hp > 0 && o.x === tx && o.y === ty);
  return blocked && !isPinned(e) && (e.staggerReadyAt ?? -Infinity) <= turn;
}

/**
 * #2594: Evaluate adaptive melee guard for an incoming strike from direction `(dx, dy)`.
 * Repeated hits from the same angle are mitigated (-25%); switching angles breaks the guard (+15%) and resets it.
 */
export function evaluateAdaptiveGuard(
  enemy: Pick<Enemy, 'adaptiveGuard' | 'lastHitDir'>,
  dx: number,
  dy: number,
): { multiplier: number; state: 'none' | 'fresh' | 'adapted' | 'broken' } {
  if (!enemy.adaptiveGuard) return { multiplier: 1, state: 'none' };
  const ndx = Math.sign(dx);
  const ndy = Math.sign(dy);
  const prev = enemy.lastHitDir;
  if (!prev) {
    enemy.lastHitDir = { dx: ndx, dy: ndy, streak: 1 };
    return { multiplier: 1, state: 'fresh' };
  }
  if (prev.dx === ndx && prev.dy === ndy) {
    prev.streak += 1;
    return { multiplier: 0.75, state: 'adapted' };
  }
  enemy.lastHitDir = { dx: ndx, dy: ndy, streak: 1 };
  return { multiplier: 1.15, state: 'broken' };
}

/**
 * #2606: When a charging enemy slams into solid stone, its armor cracks (Sundered for 3 turns).
 */
export function applyChargeStoneCrash(enemy: Pick<Enemy, 'statuses'>, floor: DungeonFloor, x: number, y: number): boolean {
  const tile = floor.tiles[y * floor.width + x];
  if (!tile || tile.type !== TileType.Wall) return false;
  applyStatus(enemy.statuses, 'sundered', 3, 1, 'stone_crash');
  return true;
}

/**
 * #2607: Determine the delayed mirrored action for a mimic foe based on the hero's last action.
 */
export function advanceMimicAction(
  enemy: Pick<Enemy, 'eliteAffix' | 'queuedMimicAction'>,
  heroLastAction: Hero['lastHeroAction'],
): 'attack' | 'move' | 'wait' | 'cast' | null {
  if (enemy.eliteAffix !== 'echo') return null;
  const toExecute = enemy.queuedMimicAction ?? 'wait';
  enemy.queuedMimicAction = heroLastAction ?? 'wait';
  return toExecute;
}

export type BossAntechamberChoice = 'heal' | 'charges' | 'ward';

/** #2603: Limited pre-boss recovery options outside boss doors. */
export const BOSS_ANTECHAMBER_CHOICES: Record<BossAntechamberChoice, { label: string; summary: string }> = {
  heal: { label: 'Bind Wounds', summary: 'Recover 35% of your max HP.' },
  charges: { label: 'Channel Focus', summary: '+2 charges to your weapon and wands.' },
  ward: { label: 'Raise Ward', summary: '12 shielding for the fight ahead.' },
};

export type RegionPrepChoice = 'traversal' | 'defense';

/** #2604: Post-boss follow-up preparation tied to the upcoming region. */
export const REGION_PREP_CHOICES: Record<
  'prison' | 'caves' | 'metropolis' | 'halls',
  Record<RegionPrepChoice, { label: string; summary: string }>
> = {
  prison: {
    traversal: { label: "Turnkey's Floor Plan", summary: '+30 torch oil, and every trap on this floor is marked.' },
    defense: { label: 'Gaol Ward', summary: '+4 max HP and 8 shielding.' },
  },
  caves: {
    traversal: { label: 'Torchbearer Pack', summary: '+70 torch oil for the unlit galleries.' },
    defense: { label: 'Stonehide Tonic', summary: '+4 max HP and a Potion of Purification against cave gas.' },
  },
  metropolis: {
    traversal: { label: 'Clockwork Key', summary: '+30 torch oil and +1 charge to your weapon and wands.' },
    defense: { label: 'Arcane Grounding', summary: '+5 max HP and 8 shielding.' },
  },
  halls: {
    traversal: { label: 'Ashen Crossing', summary: '+30 torch oil and a Potion of Levitation to cross the magma.' },
    defense: { label: 'Demonbane Vow', summary: '+8 max HP.' },
  },
};
