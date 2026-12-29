/**
 * A foe shoved one tile (#2585 item 10), for both engines: into a wall, a door or another foe for a small slam, into a
 * chasm, lava, a basin or a trap for what those do, off a ledge for a fall, along ice until something stops it. Bosses and
 * other heavyweights don't budge. There were two copies, and the party's had no ledges and no basins.
 */
import { STAGGER_GUARD_TURNS, isTooHeavy, staggerSlammed } from '../combatTactics';
import { ICE_SLIDE } from '../elements';
import type { EventBus } from '../events';
import { getTile, isSolid } from '../fov';
import { sweepFoe } from '../regionMechanics';
import { applyStatus } from '../status';
import { has, slamMultFor, staggerGuardFor, staggerShieldFor } from '../talentPaths';
import { TileType, type DungeonFloor, type Enemy, type Hero } from '../types';

export interface ShoveCtx {
  floor: DungeonFloor;
  hero: Hero;
  /** Everybody living, for the current that may carry the foe off. */
  heroes: Hero[];
  events: EventBus;
  turn: number;
  /** Who shoves, for the log: "Your kick", "Ana". */
  by: string;
  /** The hero's talents count: a kick, outside competitive matches. */
  talents: boolean;
  subclassTalents?: boolean;
  log: (text: string, tone: 'info' | 'positive' | 'combat') => void;
  foeAt: (x: number, y: number) => Enemy | undefined;
  heroAt: (x: number, y: number) => boolean;
  hurt: (e: Enemy, amount: number, source: string) => void;
  springTrap: (e: Enemy, x: number, y: number) => void;
}

export { isTooHeavy };

export function shoveFoe(ctx: ShoveCtx, enemy: Enemy, dx: number, dy: number, slid = 0): void {
  if (!dx && !dy) return;
  const { floor, hero, by, log, talents } = ctx;
  if (isTooHeavy(enemy)) {
    log(`${enemy.name} is too heavy to budge.`, 'info');
    return;
  }
  const tx = enemy.x + dx;
  const ty = enemy.y + dy;
  const dest = getTile(floor, tx, ty);
  // phase 3 paths: Wallbreaker doubles kick slams, Kickstep shortens the steady guard, Shield Bash/Glimmer shield you
  const slam = (2 + Math.floor(floor.depth / 3)) * (talents ? slamMultFor(hero) : 1);
  const guard = talents ? staggerGuardFor(hero, STAGGER_GUARD_TURNS) : STAGGER_GUARD_TURNS;
  const onStagger = (staggered: boolean) => {
    const gain = talents && staggered ? staggerShieldFor(hero) : 0;
    if (gain <= 0) return;
    hero.shield += gain;
    log(`🛡️ The stagger braces ${by === 'Your kick' ? 'you' : by}: +${gain} shielding.`, 'positive');
  };
  const rewardSubclass = (staggered: boolean) => {
    if (!staggered || !talents || !ctx.subclassTalents || hero.heroClass !== 'warrior' || !has(hero, 'war_wallbreaker')) return;
    if (hero.subclass === 'berserker' && hero.rage < 30) {
      const gain = Math.min(4, 30 - hero.rage);
      hero.rage += gain;
      log(`Wallbreaker: +${gain} Rage.`, 'positive');
    }
    if (hero.subclass === 'gladiator' && hero.comboCount < 8) {
      const gain = Math.min(2, 8 - hero.comboCount);
      hero.comboCount += gain;
      log(`Wallbreaker: +${gain} Combo.`, 'positive');
    }
  };
  // Resolve first. Protection, lethal damage and the stagger guard can all change the result.
  const impact = (e: Enemy, hp: number, staggered: boolean) =>
    `${Math.max(0, hp - Math.max(0, e.hp))} damage${e.hp <= 0 ? ', defeated' : staggered ? ', staggered' : ''}`;
  const other = ctx.foeAt(tx, ty);
  const hp = enemy.hp;
  if (!dest || isSolid(dest.type) || dest.type === TileType.DoorClosed || ctx.heroAt(tx, ty)) {
    const obstacle = dest?.type === TileType.DoorClosed ? 'the door' : !dest || isSolid(dest.type) ? 'the wall' : 'a hero';
    ctx.hurt(enemy, slam, 'slam');
    const staggered = staggerSlammed(enemy, ctx.turn, guard);
    log(`${by} slams ${enemy.name} into ${obstacle} (${impact(enemy, hp, staggered)}).`, 'combat');
    onStagger(staggered);
    if (obstacle !== 'a hero') rewardSubclass(staggered);
    return;
  }
  if (other) {
    const k = Math.max(1, slam - 1);
    const otherHp = other.hp;
    ctx.hurt(enemy, k, 'slam');
    if (other.hp > 0) ctx.hurt(other, k, 'slam');
    const a = staggerSlammed(enemy, ctx.turn, guard);
    const b = staggerSlammed(other, ctx.turn, guard);
    log(`${by} knocks ${enemy.name} (${impact(enemy, hp, a)}) into ${other.name} (${impact(other, otherHp, b)}).`, 'combat');
    onStagger(a || b);
    rewardSubclass(a);
    return;
  }
  const fromX = enemy.x;
  const fromY = enemy.y;
  // TODO #3: a foe shoved off a raised ledge takes a fall's impact when it lands on lower ground
  const offLedge = floor.tiles[fromY * floor.width + fromX]?.type === TileType.Ledge;
  enemy.x = tx;
  enemy.y = ty;
  ctx.events.emit({ type: 'actor_moved', actorId: enemy.id, fromX, fromY, toX: tx, toY: ty, shoved: true });
  if (dest.type === TileType.Chasm) {
    log(`${by} sends ${enemy.name} tumbling into the chasm!`, 'positive');
    ctx.hurt(enemy, enemy.hp + 999, 'the chasm');
  } else if (dest.type === TileType.Lava) {
    applyStatus(enemy.statuses, 'burning', 5, 2 + Math.floor(floor.depth / 4), 'lava');
    ctx.hurt(enemy, slam * 2, 'lava');
    log(`${by} shoves ${enemy.name} into lava (${impact(enemy, hp, false)}).`, 'positive');
  } else if (dest.type === TileType.TrapHidden || dest.type === TileType.TrapRevealed) {
    log(`${by} shoves ${enemy.name} onto a trap!`, 'positive');
    ctx.springTrap(enemy, tx, ty);
  } else if (dest.type === TileType.Basin) {
    applyStatus(enemy.statuses, 'rooted', 2, 1, 'the basin');
    log(`${by} sinks ${enemy.name} into the basin: stuck for a while!`, 'positive');
    ctx.hurt(enemy, Math.max(1, slam - 1), 'basin');
  } else if (offLedge && dest.type !== TileType.Ledge) {
    log(`${by} knocks ${enemy.name} off the ledge! It hits the ground hard.`, 'positive');
    ctx.hurt(enemy, slam, 'fall');
  } else if (dest.type === TileType.Ice && slid < ICE_SLIDE) {
    if (slid === 0) log(`❄️ ${by} sends ${enemy.name} skidding across the ice.`, 'combat');
    shoveFoe(ctx, enemy, dx, dy, slid + 1);
  } else if (sweepFoe(floor, enemy, ctx.heroes, ctx.events)) {
    log(`🌊 ${by} puts ${enemy.name} in the current, and it is carried off.`, 'combat');
  } else if (slid === 0) {
    log(`${by} knocks ${enemy.name} back.`, 'combat');
  }
}
