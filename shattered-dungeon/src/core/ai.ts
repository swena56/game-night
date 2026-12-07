import { DIRS_8, TileType, type DungeonFloor, type Enemy, type Hero } from './types';
import { chebyshev, getTile, hasLineOfSight, isPassable } from './fov';
import { findPath } from './pathfinding';
import type { SeededRNG } from './rng';
import type { EventBus } from './events';
import { applyStatus, getAttackDelayMultiplier, getMoveSpeedMultiplier, hasStatus } from './status';
import { resolveEnemyAttack } from './combat';
import { igniteArea, releaseGas, triggerTrap, type EnvDamageCallback } from './environment';

export interface EnemyTurnResult {
  timeSpent: number;
}

/**
 * Executes a single turn for an enemy according to its AI state and species mechanics.
 * Returns the action time cost consumed on the scheduler.
 */
export function runEnemyTurn(
  enemy: Enemy,
  floor: DungeonFloor,
  hero: Hero,
  rng: SeededRNG,
  events: EventBus,
  cb: EnvDamageCallback
): EnemyTurnResult {
  if (enemy.hp <= 0) return { timeSpent: 1 };

  // Paralysis skips turn
  if (hasStatus(enemy.statuses, 'paralysis')) {
    return { timeSpent: 1 };
  }

  // Goo special: regenerates 1 HP per turn while standing in water!
  const standingCell = getTile(floor, enemy.x, enemy.y);
  if (enemy.kind === 'goo' && standingCell?.type === TileType.Water && enemy.hp < enemy.maxHp) {
    enemy.hp = Math.min(enemy.maxHp, enemy.hp + 1);
    events.emit({ type: 'heal', targetId: enemy.id, amount: 1, x: enemy.x, y: enemy.y });
  }

  const dist = chebyshev(enemy.x, enemy.y, hero.x, hero.y);
  const heroInvisible = hasStatus(hero.statuses, 'invisibility');
  const canSeeHero =
    !heroInvisible &&
    dist <= 8 &&
    hasLineOfSight(floor, enemy.x, enemy.y, hero.x, hero.y, 8);

  // State transitions
  if (hasStatus(enemy.statuses, 'terror')) {
    enemy.aiState = 'fleeing';
  } else if (canSeeHero) {
    if (enemy.aiState === 'sleeping') {
      enemy.aiState = 'hunting';
      enemy.alerted = true;
      if (enemy.isBoss && !floor.bossAwakened) {
        floor.bossAwakened = true;
        const bossCries: Partial<Record<Enemy['kind'], string>> = {
          goo: 'The Goo stirs in the murky water! "GLURP-GLURP!"',
          tengu: 'Tengu emerges from the shadows! "You have come far, intruder..."',
          dm300: 'DM-300 powers up with a deafening roar! "INTRUDER DETECTED."',
          dwarf_king: 'The King of Dwarves rises from his throne! "Kneel before the undead court!"',
          yog_dzewa: 'Yog-Dzewa opens its colossal eye! Reality trembles around you!',
        };
        cb.addLog(bossCries[enemy.kind] ?? `${enemy.name} awakens!`, 'boss');
      }
    } else {
      enemy.aiState = 'hunting';
    }
    enemy.targetX = hero.x;
    enemy.targetY = hero.y;
  } else if (enemy.aiState === 'hunting' && enemy.targetX === null) {
    enemy.aiState = 'wandering';
  }

  // Sleeping enemies stay asleep unless woken
  if (enemy.aiState === 'sleeping') {
    return { timeSpent: 1 };
  }

  // Telegraphed charge attacks (Goo Pump-Up, DM-300 Overdrive, Evil Eye Deathgaze, Yog Cosmic Blast)
  if (enemy.pumpedUp > 0 && (enemy.kind === 'goo' || enemy.kind === 'dm300' || enemy.kind === 'evil_eye' || enemy.kind === 'yog_dzewa')) {
    if (enemy.pumpedUp === 1) {
      enemy.pumpedUp = 2;
      events.emit({ type: 'boss_telegraph', enemyId: enemy.id, x: enemy.x, y: enemy.y, stage: 2 });
      cb.addLog(`${enemy.name} is fully charged! Take cover or move away NOW!`, 'boss');
      return { timeSpent: 1 };
    }
    enemy.pumpedUp = 0;
    const isRangedBlast = enemy.kind === 'evil_eye' || enemy.kind === 'yog_dzewa';
    const range = isRangedBlast ? 6 : 2;
    const blastColor =
      enemy.kind === 'goo' ? '#39ff14' : enemy.kind === 'dm300' ? '#f59e0b' : '#f43f5e';
    events.emit({ type: 'explosion', x: isRangedBlast ? hero.x : enemy.x, y: isRangedBlast ? hero.y : enemy.y, radius: 2, color: blastColor });
    if (enemy.kind === 'dm300') {
      releaseGas(floor, enemy.x, enemy.y, 2, 6);
    }
    if (dist <= range && hasLineOfSight(floor, enemy.x, enemy.y, hero.x, hero.y, range + 1)) {
      const outcome = resolveEnemyAttack(enemy, hero, rng, { isPumpSmash: true });
      events.emit({
        type: 'attack',
        attackerId: enemy.id,
        defenderId: hero.id,
        damage: outcome.damage,
        hit: outcome.hit,
        surprise: false,
        crit: true,
        x: hero.x,
        y: hero.y,
      });
      if (outcome.damage > 0) {
        cb.damageHero(outcome.damage, `${enemy.name} (charged blast)`);
      }
      cb.addLog(
        `${enemy.name} unleashes a devastating blast for ${outcome.damage} damage${outcome.blockedByShield ? ` (${outcome.blockedByShield} shielded)` : ''}!`,
        'boss'
      );
    } else {
      cb.addLog(`You dodged ${enemy.name}'s charged attack!`, 'positive');
    }
    return { timeSpent: 1 };
  }

  // Fleeing behavior (Terror or Scorpio kiting)
  if (enemy.aiState === 'fleeing' || (enemy.kind === 'scorpio' && canSeeHero && dist <= 2)) {
    return moveAwayFrom(enemy, hero.x, hero.y, floor, hero, events, rng, cb);
  }

  // Ranged attackers & Boss ranged abilities (when dist > 1 and in LOS)
  const isRanged =
    enemy.kind === 'dm100' ||
    enemy.kind === 'shaman' ||
    enemy.kind === 'dwarf_warlock' ||
    enemy.kind === 'scorpio' ||
    enemy.kind === 'tengu' ||
    enemy.kind === 'evil_eye' ||
    enemy.kind === 'yog_dzewa';

  if (canSeeHero && dist > 1 && dist <= 6 && !hasStatus(enemy.statuses, 'charm')) {
    // Evil Eye / Yog-Dzewa start charging Deathgaze / Cosmic Blast from range!
    if ((enemy.kind === 'evil_eye' || enemy.kind === 'yog_dzewa') && rng.chance(0.35)) {
      enemy.pumpedUp = 1;
      events.emit({ type: 'boss_telegraph', enemyId: enemy.id, x: enemy.x, y: enemy.y, stage: 1 });
      cb.addLog(`${enemy.name} begins charging a deadly beam! Break line of sight!`, 'boss');
      return { timeSpent: 1 };
    }

    // Prison Guard chain-pull!
    if (enemy.kind === 'prison_guard' && dist <= 4 && enemy.oozeCooldown <= 0 && rng.chance(0.5)) {
      enemy.oozeCooldown = 6;
      const pullX = enemy.x + Math.sign(hero.x - enemy.x);
      const pullY = enemy.y + Math.sign(hero.y - enemy.y);
      const pullCell = getTile(floor, pullX, pullY);
      if (pullCell && isPassable(pullCell.type, false) && !floor.enemies.some((e) => e.x === pullX && e.y === pullY)) {
        const ox = hero.x;
        const oy = hero.y;
        hero.x = pullX;
        hero.y = pullY;
        applyStatus(hero.statuses, 'crippled', 2, 1, 'chains');
        events.emit({ type: 'actor_moved', actorId: hero.id, fromX: ox, fromY: oy, toX: pullX, toY: pullY });
        cb.addLog('The Prison Guard hooks you with heavy chains and drags you close!', 'danger');
        return { timeSpent: 1 };
      }
    }

    if (isRanged) {
      // Tengu occasionally teleports across the arena and drops fire!
      if (enemy.kind === 'tengu' && rng.chance(0.3)) {
        const spots: { x: number; y: number }[] = [];
        for (let y = 9; y <= 19; y++) {
          for (let x = 6; x <= 20; x++) {
            const c = getTile(floor, x, y);
            if (c?.type === TileType.Floor && chebyshev(x, y, hero.x, hero.y) >= 3) {
              spots.push({ x, y });
            }
          }
        }
        if (spots.length > 0) {
          const dst = rng.pick(spots);
          const ox = enemy.x;
          const oy = enemy.y;
          enemy.x = dst.x;
          enemy.y = dst.y;
          events.emit({ type: 'actor_moved', actorId: enemy.id, fromX: ox, fromY: oy, toX: dst.x, toY: dst.y });
          igniteArea(floor, hero.x, hero.y, 1);
          cb.addLog('Tengu vanishes in smoke and hurls a fire bomb at your feet!', 'boss');
          return { timeSpent: 1 };
        }
      }

      const boltColor =
        enemy.kind === 'dm100'
          ? '#38bdf8'
          : enemy.kind === 'dwarf_warlock'
            ? '#e879f9'
            : enemy.kind === 'tengu'
              ? '#f97316'
              : '#fbbf24';
      events.emit({ type: 'projectile', fromX: enemy.x, fromY: enemy.y, toX: hero.x, toY: hero.y, color: boltColor });
      const outcome = resolveEnemyAttack(enemy, hero, rng);
      if (outcome.hit && outcome.damage > 0) {
        cb.damageHero(outcome.damage, enemy.name);
        if (enemy.kind === 'shaman' || enemy.kind === 'dwarf_warlock') {
          applyStatus(hero.statuses, 'weakness', 5, 1, enemy.name);
        } else if (enemy.kind === 'scorpio') {
          applyStatus(hero.statuses, 'crippled', 4, 1, enemy.name);
        }
        cb.addLog(`${enemy.name} hits you from afar for ${outcome.damage} damage!`, 'combat');
      } else {
        cb.addLog(`You dodged ${enemy.name}'s ranged shot.`, 'info');
      }
      return { timeSpent: enemy.attackDelay };
    }
  }

  if (enemy.oozeCooldown > 0) enemy.oozeCooldown--;

  // Attack if adjacent and can see hero
  if (canSeeHero && dist === 1 && !hasStatus(enemy.statuses, 'charm')) {
    // Goo / DM-300 telegraphed Pump-Up / Overdrive
    if ((enemy.kind === 'goo' || enemy.kind === 'dm300') && enemy.pumpedUp === 0 && rng.chance(0.32)) {
      enemy.pumpedUp = 1;
      events.emit({ type: 'boss_telegraph', enemyId: enemy.id, x: enemy.x, y: enemy.y, stage: 1 });
      cb.addLog(
        enemy.kind === 'goo'
          ? 'The Goo begins pumping itself up! Step back or break line of sight!'
          : 'DM-300 vents steam and charges an overdrive slam! Move back!',
        'boss'
      );
      return { timeSpent: 1 };
    }

    const outcome = resolveEnemyAttack(enemy, hero, rng);
    events.emit({
      type: 'attack',
      attackerId: enemy.id,
      defenderId: hero.id,
      damage: outcome.damage,
      hit: outcome.hit,
      surprise: false,
      crit: outcome.crit,
      x: hero.x,
      y: hero.y,
    });

    if (!outcome.hit) {
      cb.addLog(`You dodged ${enemy.name}'s attack.`, 'info');
    } else {
      if (outcome.damage > 0) {
        cb.damageHero(outcome.damage, enemy.name);
        // Species & Elite on-hit specials
        if (enemy.kind === 'bat' || enemy.eliteAffix === 'vampiric') {
          const heal = Math.max(1, Math.round(outcome.damage * 0.5));
          enemy.hp = Math.min(enemy.maxHp, enemy.hp + heal);
          events.emit({ type: 'heal', targetId: enemy.id, amount: heal, x: enemy.x, y: enemy.y });
        } else if (enemy.kind === 'spinner') {
          applyStatus(hero.statuses, 'poison', 5, 2, enemy.name);
        } else if (enemy.kind === 'succubus' && rng.chance(0.4)) {
          applyStatus(hero.statuses, 'charm', 4, 1, enemy.name);
        } else if (enemy.kind === 'burning_fist') {
          applyStatus(hero.statuses, 'burning', 4, 2, enemy.name);
        } else if (enemy.kind === 'thief' && hero.gold > 0) {
          const stolen = Math.min(hero.gold, rng.int(10, 25));
          hero.gold -= stolen;
          enemy.aiState = 'fleeing';
          cb.addLog(`The Crazy Thief snatches ${stolen}g and bolts!`, 'danger');
        }
      }
      const extra = [
        outcome.blockedByShield > 0 ? `${outcome.blockedByShield} shielded` : '',
        outcome.note ? outcome.note : '',
      ]
        .filter(Boolean)
        .join(', ');
      cb.addLog(
        `${enemy.name} hits you for ${outcome.damage} damage${extra ? ` (${extra})` : ''}.`,
        outcome.damage > 0 ? 'combat' : 'info'
      );
    }

    const delay = enemy.attackDelay * getAttackDelayMultiplier(enemy.statuses);
    return { timeSpent: delay };
  }

  // Hunting / Investigating: move toward target
  if (enemy.aiState === 'hunting' || enemy.aiState === 'investigating') {
    if (enemy.targetX !== null && enemy.targetY !== null) {
      if (enemy.x === enemy.targetX && enemy.y === enemy.targetY) {
        enemy.targetX = null;
        enemy.targetY = null;
        enemy.aiState = 'wandering';
        return { timeSpent: 1 };
      }

      const occupied = buildOccupiedSet(floor, hero, enemy.id);
      const path = findPath(floor, enemy.x, enemy.y, enemy.targetX, enemy.targetY, {
        occupied,
        avoidHazards: true,
        allowGoalOccupied: true,
      });

      if (path.length > 0) {
        const next = path[0];
        if (!(next.x === hero.x && next.y === hero.y) && !occupied.has(next.y * floor.width + next.x)) {
          return stepEnemy(enemy, next.x, next.y, floor, hero, rng, events, cb);
        }
      }
    }
  }

  // Wandering: occasional random step
  if (rng.chance(0.55)) {
    const occupied = buildOccupiedSet(floor, hero, enemy.id);
    const dirs = rng.shuffle([...DIRS_8]);
    for (const d of dirs) {
      const nx = enemy.x + d.dx;
      const ny = enemy.y + d.dy;
      const cell = getTile(floor, nx, ny);
      if (!cell || !isPassable(cell.type, false)) continue;
      if (cell.type === TileType.TrapRevealed || cell.fire > 0) continue;
      if (occupied.has(ny * floor.width + nx)) continue;
      return stepEnemy(enemy, nx, ny, floor, hero, rng, events, cb);
    }
  }

  return { timeSpent: 1 };
}

function buildOccupiedSet(floor: DungeonFloor, hero: Hero, ignoreId: string): Set<number> {
  const set = new Set<number>();
  set.add(hero.y * floor.width + hero.x);
  for (const e of floor.enemies) {
    if (e.id !== ignoreId && e.hp > 0) {
      set.add(e.y * floor.width + e.x);
    }
  }
  return set;
}

function stepEnemy(
  enemy: Enemy,
  nx: number,
  ny: number,
  floor: DungeonFloor,
  hero: Hero,
  rng: SeededRNG,
  events: EventBus,
  cb: EnvDamageCallback
): EnemyTurnResult {
  const fromX = enemy.x;
  const fromY = enemy.y;
  enemy.x = nx;
  enemy.y = ny;

  const cell = getTile(floor, nx, ny);
  if (cell?.type === TileType.DoorClosed) {
    cell.type = TileType.DoorOpen;
    events.emit({ type: 'door_toggled', x: nx, y: ny, open: true });
  }

  events.emit({ type: 'actor_moved', actorId: enemy.id, fromX, fromY, toX: nx, toY: ny });

  if (cell && (cell.type === TileType.TrapHidden || cell.type === TileType.TrapRevealed)) {
    triggerTrap(floor, nx, ny, { isHero: false, enemy }, hero, rng, events, cb);
  }

  const speed = enemy.moveSpeed * getMoveSpeedMultiplier(enemy.statuses);
  return { timeSpent: Math.max(0.25, 1.0 / speed) };
}

function moveAwayFrom(
  enemy: Enemy,
  tx: number,
  ty: number,
  floor: DungeonFloor,
  hero: Hero,
  events: EventBus,
  rng: SeededRNG,
  cb: EnvDamageCallback
): EnemyTurnResult {
  const occupied = buildOccupiedSet(floor, hero, enemy.id);
  let best: { x: number; y: number } | null = null;
  let bestDist = chebyshev(enemy.x, enemy.y, tx, ty);
  for (const d of DIRS_8) {
    const nx = enemy.x + d.dx;
    const ny = enemy.y + d.dy;
    const cell = getTile(floor, nx, ny);
    if (!cell || !isPassable(cell.type, false)) continue;
    if (occupied.has(ny * floor.width + nx)) continue;
    const dist = chebyshev(nx, ny, tx, ty);
    if (dist > bestDist) {
      bestDist = dist;
      best = { x: nx, y: ny };
    }
  }
  if (best) {
    return stepEnemy(enemy, best.x, best.y, floor, hero, rng, events, cb);
  }
  return { timeSpent: 1 };
}

export interface EnemyTelegraphTile {
  x: number;
  y: number;
  kind: 'aoe' | 'ranged' | 'melee';
  severity: 'critical' | 'warning';
  sourceEnemyId: string;
}

const RANGED_KINDS = new Set<Enemy['kind']>([
  'dm100',
  'shaman',
  'dwarf_warlock',
  'scorpio',
  'tengu',
  'evil_eye',
  'yog_dzewa',
]);

function traceLineTiles(x0: number, y0: number, x1: number, y1: number): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [];
  let cx = x0;
  let cy = y0;
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  for (let steps = 0; steps < 24; steps++) {
    if (cx !== x0 || cy !== y0) pts.push({ x: cx, y: cy });
    if (cx === x1 && cy === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      cx += sx;
    }
    if (e2 < dx) {
      err += dx;
      cy += sy;
    }
  }
  return pts;
}

/**
 * Computes the set of 3D floor tiles threatened next turn by visible, active enemies:
 * - Charged AoE slams (Goo / DM-300): full radius-2 blast zone (critical)
 * - Charged beams (Evil Eye / Yog-Dzewa): line of fire to hero + target tile (critical)
 * - Ranged casters/archers in LOS: line-of-fire tiles to hero (warning)
 * - Adjacent melee attackers: hero's tile (warning)
 */
export function computeEnemyTelegraphs(floor: DungeonFloor, hero: Hero): EnemyTelegraphTile[] {
  const byKey = new Map<number, EnemyTelegraphTile>();
  const heroInvisible = hasStatus(hero.statuses, 'invisibility');

  const put = (x: number, y: number, kind: EnemyTelegraphTile['kind'], severity: EnemyTelegraphTile['severity'], sourceEnemyId: string) => {
    const cell = getTile(floor, x, y);
    if (!cell || !cell.explored || cell.type === TileType.Wall || cell.type === TileType.Void || cell.type === TileType.DoorSecret) {
      return;
    }
    const key = y * floor.width + x;
    const prev = byKey.get(key);
    if (!prev || (severity === 'critical' && prev.severity !== 'critical') || (kind === 'aoe' && prev.kind !== 'aoe')) {
      byKey.set(key, { x, y, kind, severity, sourceEnemyId });
    }
  };

  for (const enemy of floor.enemies) {
    if (enemy.hp <= 0) continue;
    const eCell = getTile(floor, enemy.x, enemy.y);
    if (!eCell?.visible) continue;
    if (enemy.aiState === 'sleeping' || enemy.aiState === 'fleeing') continue;
    if (hasStatus(enemy.statuses, 'paralysis') || hasStatus(enemy.statuses, 'charm')) continue;

    const dist = chebyshev(enemy.x, enemy.y, hero.x, hero.y);
    const canSeeHero = !heroInvisible && dist <= 8 && hasLineOfSight(floor, enemy.x, enemy.y, hero.x, hero.y, 8);

    // 1. Charged AoE slam (Goo / DM-300)
    if (enemy.pumpedUp > 0 && (enemy.kind === 'goo' || enemy.kind === 'dm300')) {
      const sev: EnemyTelegraphTile['severity'] = enemy.pumpedUp >= 2 ? 'critical' : 'warning';
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx === 0 && dy === 0) continue;
          const tx = enemy.x + dx;
          const ty = enemy.y + dy;
          if (hasLineOfSight(floor, enemy.x, enemy.y, tx, ty, 3)) {
            put(tx, ty, 'aoe', sev, enemy.id);
          }
        }
      }
      continue;
    }

    // 2. Charged Deathgaze / Cosmic Blast beam (Evil Eye / Yog-Dzewa)
    if (enemy.pumpedUp > 0 && (enemy.kind === 'evil_eye' || enemy.kind === 'yog_dzewa') && canSeeHero && dist <= 6) {
      const sev: EnemyTelegraphTile['severity'] = enemy.pumpedUp >= 2 ? 'critical' : 'warning';
      for (const pt of traceLineTiles(enemy.x, enemy.y, hero.x, hero.y)) {
        put(pt.x, pt.y, 'aoe', sev, enemy.id);
      }
      continue;
    }

    // 3. Ranged line-of-fire telegraph
    if (canSeeHero && dist > 1 && dist <= 6 && RANGED_KINDS.has(enemy.kind)) {
      for (const pt of traceLineTiles(enemy.x, enemy.y, hero.x, hero.y)) {
        put(pt.x, pt.y, 'ranged', 'warning', enemy.id);
      }
      continue;
    }

    // 4. Prison Guard chain-pull telegraph
    if (canSeeHero && enemy.kind === 'prison_guard' && dist > 1 && dist <= 4 && enemy.oozeCooldown <= 0) {
      for (const pt of traceLineTiles(enemy.x, enemy.y, hero.x, hero.y)) {
        put(pt.x, pt.y, 'ranged', 'warning', enemy.id);
      }
      continue;
    }

    // 5. Adjacent melee threat
    if (canSeeHero && dist === 1) {
      put(hero.x, hero.y, 'melee', 'warning', enemy.id);
    }
  }

  return Array.from(byKey.values());
}

/**
 * Human-readable next-turn intent label for the Enemy Inspect Card.
 */
export function getEnemyIntentLabel(enemy: Enemy, floor: DungeonFloor, hero: Hero): string {
  if (hasStatus(enemy.statuses, 'paralysis')) return 'Paralyzed (skipping turn)';
  if (hasStatus(enemy.statuses, 'charm')) return 'Charmed (docile)';
  if (enemy.aiState === 'sleeping') return 'Sleeping — sneak attack ready';
  if (enemy.aiState === 'fleeing') return 'Fleeing from you';
  if (enemy.pumpedUp >= 2) {
    return enemy.kind === 'evil_eye' || enemy.kind === 'yog_dzewa'
      ? '⚡ FIRING DEATH BEAM NEXT TURN!'
      : '💥 UNLEASHING SLAM NEXT TURN!';
  }
  if (enemy.pumpedUp === 1) {
    return enemy.kind === 'evil_eye' || enemy.kind === 'yog_dzewa'
      ? '⚠️ Charging beam — break LOS!'
      : '⚠️ Charging area slam — step back!';
  }
  const dist = chebyshev(enemy.x, enemy.y, hero.x, hero.y);
  const canSeeHero = !hasStatus(hero.statuses, 'invisibility') && dist <= 8 && hasLineOfSight(floor, enemy.x, enemy.y, hero.x, hero.y, 8);
  if (canSeeHero && dist === 1) return '⚔️ Will strike you in melee';
  if (canSeeHero && dist > 1 && dist <= 6 && RANGED_KINDS.has(enemy.kind)) return '🏹 Will fire ranged attack';
  if (canSeeHero && enemy.kind === 'prison_guard' && dist > 1 && dist <= 4 && enemy.oozeCooldown <= 0) return '⛓️ Ready to chain-pull you';
  if (enemy.aiState === 'hunting') return '🎯 Hunting — closing distance';
  return '🚶 Wandering';
}
