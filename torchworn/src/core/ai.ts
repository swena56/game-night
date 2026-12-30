import { workingArtifact } from './equipment';
import { coverStep, decide, holdStep, noteChoice, QUAIL_TURNS, RAGE_TURNS, tickMind, type Decision } from './foeMind';
import type { DeedSource } from './chronicle';
import { shakeMind } from './encounter';
import { questOnKill } from './quests';
import { MIND_BITE } from './sanity';
import { inPyreLight } from './capstones';
import { foeStep } from './lateFoes';
import { knob } from './tuning';
import { advanceMimicAction } from './combatTactics';
import { DIRS_4, DIRS_8, TileType, type DungeonFloor, type Enemy, type Hero } from './types';
import { relicThorns, relicUnmovable } from './relics';
import { gearStat } from './gearMods';
import { mirrorclothReflects } from './legendaries';
import { dragReaches, chebyshev, getTile, hasLineOfSight, inBounds, isPassable } from './fov';
import { findPath } from './pathfinding';
import type { SeededRNG } from './rng';
import type { EventBus } from './events';
import { applyStatus, getAttackDelayMultiplier, getMoveSpeedMultiplier, hasStatus, removeStatus } from './status';
import { resolveEnemyAttack } from './combat';
import { igniteArea, releaseGas, triggerTrap, type EnvDamageCallback } from './environment';
import { inSteam } from './elements';
import { getActiveSynergiesForHero, createEnemyFromTemplate, getEnemyAIRole } from './content';
import { areRivalFactions } from './ecology';
import { calmMates, companyTurn, KEEP_WITHIN } from './companyWalk';
import { LIGHT_DRAWN, LIGHT_SHY } from './variety';
import { hollowStep, inRealLight } from './hollow';
import { effectiveStance, noticeRange } from './light';
import { makeNoise } from './noise';
import { flameInSight, revealedByLight, sensesOf, vigilance } from './senses';
import { AWARENESS_INFO, awarenessState, beginSearch, BLIND_LIMIT, disengage, homeward, notice, searchTurn, settleIn, trackHeading } from './awareness';
import { balksAtFire, carrionTurn, duckStep, isFeeding, mayFeud, waterFor } from './ecosystem';
import { isLit, litTiles } from './actions/delve';
import { wardOf } from './encounters';
/** Welds in a Clockwork Repairer's toolbox. */
const REPAIRER_PARTS = 5;
/** Mends a Gilded Chaplain has in it. Two of them could keep an armoured gaoler standing for ever (REL-9). */
const CHAPLAIN_MENDS = 5;
/** Mends and wards an acolyte has in it. Without an end, a shield in a corridor with one behind it held for ever (seed PH-45: 2,800 turns). */
const ACOLYTE_RITES = 5;
/** Notes a shard caller has in it: with no end to them, a hero in a corridor could kill mites for ever. */
const CALLER_NOTES = 8;
/** An Ember Stinger's ordinary spine, as a share of a full blow: the heavy one is marked first. */
const LIGHT_SPINE = 0.6;
import { advanceBossPhase, BOSS_SCRIPTS, holdArena, isScriptedBoss, runBossScript } from './bossScripts';
import { at as byStage } from './encounterShapes';
import { holdsWard, tickStageWard, WARDED_CAST_DMG, wardStatus } from './bossStages';
import { barred, holdBack, immunities, shuns, stepOut } from './hazards';
import { doorCraft, isLatched, meetDoor, shutBehind } from './doors';
import { SNUFF_REACH, sconceToSnuff } from './snuffers';
import { cryForHelp, isStalking, refugeFor, refugeStep, resetStalk, stalkerOpening, stalkStep } from './foeTactics';
import { foeMoveInfo, resolveWindup, swarmMult, thiefSteal, tryFoeMove, type MoveBystander } from './enemyMoves';

export interface EnemyTurnResult {
  timeSpent: number;
}

export interface EnemyTurnOptions {
  /** Competitive matches keep all-or-nothing hits (gameplay depth phase 1 grazes are PvE only). */
  noGraze?: boolean;
  enemyDmgMult?: number;
  phaseThreshold?: number;
  allocId?: () => string;
  /** Competitive matches: foes keep their PvP tuning (no round 2 signature moves). */
  competitive?: boolean;
  /** Co-op: the other heroes a telegraphed move can also catch on its marked tiles. */
  bystanders?: MoveBystander[];
  /** Time until a hero can act again, from now. */
  readyIn?: (heroId: string) => number;
  /** The run so far (encounterTies.ts). */
  run?: () => DeedSource;
}

/** A noise at (x, y) that carries `radius` tiles (noise.ts). Returns how many sleepers it woke. */
export function propagateNoise(floor: DungeonFloor, x: number, y: number, radius: number, events?: EventBus): number {
  return makeNoise(floor, x, y, radius, events);
}

/**
 * When an enemy spots the hero, it calls out to sleeping allies within earshot.
 */
function alertNearbySleepers(
  floor: DungeonFloor,
  source: Enemy,
  heroX: number,
  heroY: number,
  events: EventBus
): void {
  const call = floor.plainSenses ? 4 : vigilance(floor.region).call;
  const woken = propagateNoise(floor, source.x, source.y, call, events);
  if (woken > 0) {
    for (const e of floor.enemies) {
      if (e.hp > 0 && !e.isAlly && e.aiState === 'investigating' && chebyshev(e.x, e.y, source.x, source.y) <= call) {
        e.targetX = heroX;
        e.targetY = heroY;
      }
    }
  }
  if (source.companyId && !floor.plainSenses) {
    for (const mate of floor.enemies) {
      if (mate.id !== source.id && mate.hp > 0 && !mate.isAlly && mate.companyId === source.companyId && (mate.aiState === 'sleeping' || mate.aiState === 'wandering')) {
        mate.aiState = 'investigating';
        mate.targetX = heroX;
        mate.targetY = heroY;
        mate.alerted = true;
      }
    }
  }
}

/**
 * Triggers a boss's Phase 2 transformation at <= phaseThreshold HP (default 50%).
 */
export function checkBossPhaseTransition(
  enemy: Enemy,
  floor: DungeonFloor,
  hero: Hero,
  rng: SeededRNG,
  events: EventBus,
  cb: EnvDamageCallback,
  opts: EnemyTurnOptions = {}
): boolean {
  if (!enemy.isBoss || (enemy.bossPhase ?? 1) >= 2 || enemy.hp <= 0) return false;
  const threshold = opts.phaseThreshold ?? 0.5;
  if (enemy.hp > enemy.maxHp * threshold) return false;

  enemy.bossPhase = 2;
  events.emit({ type: 'boss_phase', enemyId: enemy.id, phase: 2, x: enemy.x, y: enemy.y, name: enemy.name });
  events.emit({ type: 'explosion', x: enemy.x, y: enemy.y, radius: 2, color: enemy.accentColor || '#f59e0b' });

  const bossRoom = floor.rooms.find((r) => r.kind === 'boss');

  if (enemy.kind === 'mire_sovereign') {
    // Flood extra cistern tiles with water
    let flooded = 0;
    for (let dy = -3; dy <= 3 && flooded < 10; dy++) {
      for (let dx = -3; dx <= 3 && flooded < 10; dx++) {
        const c = getTile(floor, enemy.x + dx, enemy.y + dy);
        if (c && c.type === TileType.Floor && rng.chance(0.45)) {
          c.type = TileType.Water;
          flooded++;
        }
      }
    }
    cb.addLog('PHASE II: The Mire Sovereign swells violently, flooding the cistern with caustic water!', 'boss');
  } else if (enemy.kind === 'razor_phantom') {
    // Ignite a ring of fire hazards across the boss arena
    if (bossRoom) {
      for (let i = 0; i < 4; i++) {
        const fx = rng.int(bossRoom.x + 1, bossRoom.x + bossRoom.w - 2);
        const fy = rng.int(bossRoom.y + 1, bossRoom.y + bossRoom.h - 2);
        if (chebyshev(fx, fy, hero.x, hero.y) >= 2) {
          igniteArea(floor, fx, fy, 1);
        }
      }
    }
    cb.addLog('PHASE II: Vex ignites the arena and readies his Shuriken Volley!', 'boss');
  } else if (enemy.kind === 'ironclad_colossus') {
    // Activate up to 2 inactive pylons & vent toxic steam
    let activated = 0;
    for (const t of floor.tiles) {
      if (t.type === TileType.PylonInactive && activated < 2) {
        t.type = TileType.PylonActive;
        activated++;
      }
    }
    releaseGas(floor, enemy.x, enemy.y, 2, 6);
    cb.addLog('PHASE II: The Ironclad Colossus enters OVERCLOCK! Corner pylons flare to life!', 'boss');
  } else if (enemy.kind === 'sovereign_auric') {
    // Summon 2 undead ghoul retainers in the throne hall
    const alloc = opts.allocId ?? (() => `summon_${Math.floor(rng.next() * 1e9)}`);
    let spawned = 0;
    if (bossRoom) {
      for (let tries = 0; tries < 24 && spawned < 2; tries++) {
        const sx = rng.int(bossRoom.x + 1, bossRoom.x + bossRoom.w - 2);
        const sy = rng.int(bossRoom.y + 1, bossRoom.y + bossRoom.h - 2);
        const c = getTile(floor, sx, sy);
        if (
          c &&
          c.type === TileType.Floor &&
          !(sx === hero.x && sy === hero.y) &&
          !floor.enemies.some((e) => e.hp > 0 && e.x === sx && e.y === sy)
        ) {
          const ghoul = createEnemyFromTemplate('dwarf_ghoul', alloc(), sx, sy, 'normal');
          ghoul.aiState = 'hunting';
          ghoul.alerted = true;
          ghoul.targetX = hero.x;
          ghoul.targetY = hero.y;
          floor.enemies.push(ghoul);
          spawned++;
        }
      }
    }
    enemy.pumpedUp = 1;
    events.emit({ type: 'boss_telegraph', enemyId: enemy.id, x: enemy.x, y: enemy.y, stage: 1 });
    cb.addLog('PHASE II: Sovereign Auric summons his undead court and charges a Necrotic Nova!', 'boss');
  } else if (enemy.kind === 'vaelor') {
    if (bossRoom) {
      for (let i = 0; i < 4; i++) {
        const fx = rng.int(bossRoom.x + 1, bossRoom.x + bossRoom.w - 2);
        const fy = rng.int(bossRoom.y + 1, bossRoom.y + bossRoom.h - 2);
        if (chebyshev(fx, fy, hero.x, hero.y) >= 2) {
          igniteArea(floor, fx, fy, 1);
        }
      }
    }
    enemy.pumpedUp = 1;
    events.emit({ type: 'boss_telegraph', enemyId: enemy.id, x: enemy.x, y: enemy.y, stage: 1 });
    cb.addLog('PHASE II: Vaelor tears reality open — Cosmic Cataclysm intensifies!', 'boss');
  }
  return true;
}

/**
 * Executes a turn for a Corrupted Ally or Arcane Ward.
 * Never attacks heroes or fellow allies; attacks hostile enemies and follows owner.
 */
function runAllyTurn(
  ally: Enemy,
  floor: DungeonFloor,
  hero: Hero,
  rng: SeededRNG,
  events: EventBus,
  cb: EnvDamageCallback
): EnemyTurnResult {
  if (ally.allyTurnsLeft !== undefined) {
    ally.allyTurnsLeft -= 1;
    if (ally.allyTurnsLeft <= 0) {
      ally.hp = 0;
      floor.enemies = floor.enemies.filter((e) => e.id !== ally.id); // gone, not left on the floor (and in saves) at 0 HP
      events.emit({ type: 'explosion', x: ally.x, y: ally.y, radius: 1, color: '#a855f7' });
      events.emit({ type: 'death', actorId: ally.id, x: ally.x, y: ally.y, isHero: false, isBoss: false });
      cb.addLog(`${ally.name} dissipates in a wisp of violet smoke.`, 'info');
      // it was a foe once: what it carried (a vault's key, perhaps) stays behind, and whoever wanted it gone is content
      for (const item of ally.carriedItems ?? []) floor.groundItems.push({ x: ally.x, y: ally.y, item });
      const quest = questOnKill(floor, ally);
      if (quest) cb.addLog(`📜 ${quest}`, 'positive');
      return { timeSpent: 1 };
    }
  }

  // Pick a hostile target: prefer hero's last attacked enemy, else nearest hostile within 7 tiles
  const hostiles = floor.enemies.filter((e) => e.hp > 0 && !e.isAlly && e.id !== ally.id);
  let target: Enemy | null = null;
  if (hero.lastTargetEnemyId) {
    const preferred = hostiles.find((e) => e.id === hero.lastTargetEnemyId);
    if (preferred && chebyshev(ally.x, ally.y, preferred.x, preferred.y) <= 8) {
      target = preferred;
    }
  }
  if (!target) {
    let bestD = 999;
    for (const h of hostiles) {
      const d = chebyshev(ally.x, ally.y, h.x, h.y);
      if (d <= 7 && d < bestD && hasLineOfSight(floor, ally.x, ally.y, h.x, h.y, 7)) {
        bestD = d;
        target = h;
      }
    }
  }

  // A conjured Arcane Ward stands still and shoots
  if (ally.kind === 'arcane_ward') {
    if (target && chebyshev(ally.x, ally.y, target.x, target.y) <= 6) {
      events.emit({ type: 'projectile', fromX: ally.x, fromY: ally.y, toX: target.x, toY: target.y, color: '#2dd4bf', style: 'magic' });
      const baseDmg = Math.max(1, rng.int(ally.minDmg, ally.maxDmg) - rng.int(0, Math.max(0, target.dr)));
      const dmg = Math.max(1, Math.round(baseDmg * 1.25));
      cb.damageEnemy(target, dmg, ally.name);
      if (target.hp > 0) applyStatus(target.statuses, 'vulnerable', 2, 1, 'Arcane Ward');
      cb.addLog(`Arcane Ward zaps ${target.name} for ${dmg} damage!`, 'positive');
    }
    return { timeSpent: 1 };
  }

  if (target) {
    const tDist = chebyshev(ally.x, ally.y, target.x, target.y);
    if (tDist === 1) {
      const dmg = Math.max(1, rng.normalInt(ally.minDmg, ally.maxDmg) - rng.int(0, Math.max(0, target.dr)));
      events.emit({
        type: 'attack',
        attackerId: ally.id,
        defenderId: target.id,
        damage: dmg,
        hit: true,
        surprise: false,
        crit: false,
        x: target.x,
        y: target.y,
      });
      cb.damageEnemy(target, dmg, `${ally.name} (ally)`);
      cb.addLog(`Allied ${ally.name} strikes ${target.name} for ${dmg} damage!`, 'positive');
      return { timeSpent: ally.attackDelay };
    }
    const occupied = buildOccupiedSet(floor, hero, ally.id);
    const path = findPath(floor, ally.x, ally.y, target.x, target.y, {
      occupied,
      avoidHazards: true,
      allowGoalOccupied: true,
    });
    if (path.length > 0) {
      const next = path[0];
      if (!occupied.has(next.y * floor.width + next.x)) {
        return stepEnemy(ally, next.x, next.y, floor, hero, rng, events, cb);
      }
    }
  }

  // Follow hero when idle and more than 2 tiles away
  const heroDist = chebyshev(ally.x, ally.y, hero.x, hero.y);
  if (heroDist > 2) {
    const occupied = buildOccupiedSet(floor, hero, ally.id);
    const path = findPath(floor, ally.x, ally.y, hero.x, hero.y, {
      occupied,
      avoidHazards: true,
      allowGoalOccupied: true,
    });
    if (path.length > 0) {
      const next = path[0];
      if (!occupied.has(next.y * floor.width + next.x)) {
        return stepEnemy(ally, next.x, next.y, floor, hero, rng, events, cb);
      }
    }
  }

  return { timeSpent: 1 };
}

/**
 * Executes a single turn for an enemy according to its AI state, role, and species mechanics.
 * Returns the action time cost consumed on the scheduler.
 */
export function runEnemyTurn(
  enemy: Enemy,
  floor: DungeonFloor,
  hero: Hero,
  rng: SeededRNG,
  events: EventBus,
  cb: EnvDamageCallback,
  opts: EnemyTurnOptions = {}
): EnemyTurnResult {
  const hp = hero.hp;
  const out = enemyTurn(enemy, floor, hero, rng, events, cb, opts);
  const bite = opts.competitive || enemy.isAlly ? 0 : MIND_BITE[enemy.kind] ?? 0;
  if (bite && hero.hp > 0 && hero.hp < hp) {
    const lost = Math.round(shakeMind(hero, bite));
    if (lost >= 1) cb.addLog(`🌑 ${enemy.name} frays ${hero.name ? `${hero.name}'s` : 'the'} mind (−${lost} sanity).`, 'danger');
  }
  return out;
}

function enemyTurn(
  enemy: Enemy,
  floor: DungeonFloor,
  hero: Hero,
  rng: SeededRNG,
  events: EventBus,
  cb: EnvDamageCallback,
  opts: EnemyTurnOptions
): EnemyTurnResult {
  if (enemy.hp <= 0) return { timeSpent: 1 };
  // the living dungeon's senses, searching and ecology (awareness.ts, ecosystem.ts); matches keep the old ones
  const living = !opts.competitive && !enemy.isBoss && !enemy.isAlly && enemy.kind !== 'hollow';
  if (opts.competitive) floor.plainSenses = true;
  if (living) settleIn(enemy);

  // A ward source rooted to its tile (Vaelor's Heart Shards)
  if (enemy.anchored) return { timeSpent: 1 };

  // Staged bosses (bossStages.ts): a finished stage gives way to the next one, and the ward between them runs, even
  // while the boss is stunned or reeling, so the fight can't stall at a stage line. Matches keep the old two phases.
  const scripted = enemy.isBoss && !enemy.isAlly && !opts.competitive && isScriptedBoss(enemy.kind);
  if (scripted) {
    holdArena(floor, enemy, hero);
    const stageCtx = { enemy, floor, hero, rng, events, cb, dmgMult: 1, noGraze: opts.noGraze, canSeeHero: false, dist: chebyshev(enemy.x, enemy.y, hero.x, hero.y), bystanders: opts.bystanders, allocId: opts.allocId, readyIn: opts.readyIn };
    if (!enemy.stageWard && advanceBossPhase(stageCtx, opts.phaseThreshold)) return { timeSpent: 1 };
    const ward = tickStageWard(stageCtx);
    if (ward === 'broken' || ward === 'faded') return { timeSpent: 1 };
  }

  // Paralysis skips turn (and a stagger or stun breaks any wind-up)
  if (hasStatus(enemy.statuses, 'paralysis')) {
    if (enemy.windup) {
      const attack = enemy.windup.name ?? 'wind-up';
      enemy.windup = undefined;
      cb.addLog(`${enemy.name}'s ${attack} is interrupted!`, 'positive');
    }
    return { timeSpent: 1 };
  }

  // Corrupted allies & Arcane Wards run dedicated ally AI (never attack hero!)
  if (enemy.isAlly) {
    return runAllyTurn(enemy, floor, hero, rng, events, cb);
  }

  // Phase 4 ambushers lie still until the ambush springs (actions/delve.ts afterHeroStep) or something wakes them
  if (enemy.ambushRoom !== undefined && enemy.aiState === 'sleeping') {
    return { timeSpent: 1 };
  }

  // The Hollow, following (hollow.ts): it keeps its distance in the dark and never strikes. What turns it hostile or
  // sends it away is settled on the world turn; frightened by light, it runs like anything else.
  if (enemy.kind === 'hollow' && enemy.hollow?.phase === 'stalk' && !hasStatus(enemy.statuses, 'terror')) {
    return hollowStalkTurn(enemy, floor, hero, rng, events, cb);
  }

  // Boss safe recovery window after big charged attacks
  if ((enemy.recoveryTurns ?? 0) > 0) {
    enemy.recoveryTurns = (enemy.recoveryTurns ?? 1) - 1;
    return { timeSpent: 1 };
  }

  // #2607: an Echo elite does what the hero did a turn ago
  if (enemy.aiState !== 'sleeping' && enemy.aiState !== 'fleeing') {
    const echoed = advanceMimicAction(enemy, hero.lastHeroAction);
    if (echoed === 'wait') return { timeSpent: 1 };
    if (echoed === 'move' && chebyshev(enemy.x, enemy.y, hero.x, hero.y) <= 1) return { timeSpent: 1 };
  }

  if (enemy.isBoss && !scripted) checkBossPhaseTransition(enemy, floor, hero, rng, events, cb, opts);

  // Mire Sovereign special: regenerates 1 HP per turn while standing in water!
  const standingCell = getTile(floor, enemy.x, enemy.y);
  if (enemy.kind === 'mire_sovereign' && standingCell?.type === TileType.Water && enemy.hp < enemy.maxHp && !inPyreLight(hero, floor, enemy)) {
    enemy.hp = Math.min(enemy.maxHp, enemy.hp + 1);
    events.emit({ type: 'heal', targetId: enemy.id, amount: 1, x: enemy.x, y: enemy.y });
  }

  const role = enemy.aiRole ?? getEnemyAIRole(enemy.kind);
  let dist = chebyshev(enemy.x, enemy.y, hero.x, hero.y);
  const heroInvisible = hasStatus(hero.statuses, 'invisibility');
  // a blinded foe (Smoke Bomb, #2760) can't see the hero at any range
  // the torch (phase 2): how far this foe can pick the hero out depends on the flame (and on standing in firelight);
  // a foe already on the hunt keeps looking a little further
  const heroLit = living ? dist <= 12 && revealedByLight(floor, hero) : isLit(floor, hero.x, hero.y);
  const shadowMelded = effectiveStance(hero) === 'doused' && !heroLit && !hasStatus(hero.statuses, 'burning');
  let lightRange = noticeRange(hero, heroLit, LIGHT_DRAWN.has(enemy.kind), floor);
  // some creatures don't need your light to find you
  if (living) lightRange = Math.max(lightRange, sensesOf(enemy.kind).darkSight);
  const spotRange = shadowMelded ? lightRange : Math.min(8, enemy.aiState === 'hunting' ? lightRange + 2 : lightRange);
  // The Hollow hunts a mind, not a light: the dark hides nobody from it
  const sensed = enemy.kind === 'hollow' && enemy.hollow?.phase === 'hunt' && dist <= 12;
  const rawCanSeeHero = sensed ||
    !heroInvisible &&
    !hasStatus(enemy.statuses, 'blindness') &&
    dist <= Math.max(spotRange, lightRange) &&
    hasLineOfSight(floor, enemy.x, enemy.y, hero.x, hero.y, Math.max(8, lightRange));

  // Stealth check: sneaking, doused, or shrouded in steam avoids waking sleeping enemies at dist >= 2 (and often at dist 1 for Nightblade)
  let canSeeHero = rawCanSeeHero;
  if (canSeeHero && enemy.aiState === 'sleeping' && (hero.sneaking || effectiveStance(hero) === 'doused' || inSteam(floor, hero.x, hero.y))) {
    const rogueBonus =
      hero.heroClass === 'rogue' ||
      hero.subclass === 'assassin' ||
      hero.equipment.armor?.glyph === 'camouflage';
    if (dist >= 2) {
      canSeeHero = false;
    } else if (rogueBonus && rng.chance(0.75)) {
      canSeeHero = false;
    }
  }

  const prevState = enemy.aiState;
  if (living) {
    if (enemy.aiState === 'hunting') {
      enemy.search = undefined;
      enemy.goingHome = undefined;
      enemy.restIn = undefined;
    }
    // at the edge of its senses a foe looks twice before it is sure (and one that is eating hardly looks at all)
    const range = isFeeding(enemy, floor) ? Math.ceil(lightRange / 2) : lightRange;
    const glimpsed = canSeeHero;
    canSeeHero = notice(enemy, canSeeHero, dist, range, vigilance(floor.region).sure, events);
    if (glimpsed && !canSeeHero && enemy.aiState !== 'sleeping' && !hasStatus(enemy.statuses, 'terror')) return { timeSpent: 1 };
    if (canSeeHero) trackHeading(enemy, hero);
  }

  // A guardian doesn't run: fear only makes its blows falter for a moment. It fled for up to a quarter of a fight
  if (scripted && hasStatus(enemy.statuses, 'terror')) {
    removeStatus(enemy.statuses, 'terror');
    applyStatus(enemy.statuses, 'weakness', 3, 1, 'fear');
    if (enemy.aiState === 'fleeing') enemy.aiState = 'hunting';
    cb.addLog(`${enemy.name} falters, but does not run.`, 'info');
  }

  // State transitions
  if (hasStatus(enemy.statuses, 'terror')) {
    enemy.aiState = 'fleeing';
  } else if (canSeeHero) {
    // Low-HP cowardice check (weak / coward enemies flee at <= 25% HP, then rally after 4 turns)
    const isWeak = role === 'coward' || (!enemy.isBoss && enemy.maxHp <= 20 && role !== 'bruiser');
    if (isWeak && enemy.hp <= enemy.maxHp * 0.25 && (enemy.fleeTurns ?? 0) === 0 && enemy.aiState !== 'fleeing') {
      enemy.aiState = 'fleeing';
      enemy.fleeTurns = 4;
      cb.addLog(`${enemy.name} panics at low health and flees!`, 'info');
    } else if (enemy.aiState === 'fleeing' && !hasStatus(enemy.statuses, 'terror')) {
      enemy.fleeTurns = Math.max(0, (enemy.fleeTurns ?? 1) - 1);
      if (enemy.fleeTurns <= 0 || dist >= 5) {
        enemy.aiState = 'hunting';
        enemy.fleeTurns = -1; // already rallied once
        cb.addLog(`${enemy.name} regains its nerve and returns to the fight!`, 'info');
      }
    } else if (enemy.aiState === 'sleeping' || enemy.aiState === 'wandering' || enemy.aiState === 'investigating') {
      enemy.aiState = 'hunting';
      const newlyAlerted = !enemy.alerted || prevState === 'sleeping';
      enemy.alerted = true;
      if (newlyAlerted) {
        events.emit({ type: 'enemy_alert', enemyId: enemy.id, state: 'alert', x: enemy.x, y: enemy.y });
        alertNearbySleepers(floor, enemy, hero.x, hero.y, events);
      }
      if (enemy.isBoss && !floor.bossAwakened) {
        floor.bossAwakened = true;
        const bossCries: Partial<Record<Enemy['kind'], string>> = {
          mire_sovereign: 'The Mire Sovereign stirs in the murky water! "GLURP-GLURP!"',
          razor_phantom: 'Vex emerges from the shadows! "You have come far, intruder..."',
          ironclad_colossus: 'The Ironclad Colossus powers up with a deafening roar! "INTRUDER DETECTED."',
          sovereign_auric: 'The Sovereign Auric rises from his throne! "Kneel before the undead court!"',
          vaelor: 'Vaelor opens its colossal eye! Reality trembles around you!',
        };
        cb.addLog(bossCries[enemy.kind] ?? `${enemy.name} awakens!`, 'boss');
      }
    } else {
      enemy.aiState = 'hunting';
    }
    enemy.targetX = hero.x;
    enemy.targetY = hero.y;
  } else if (enemy.aiState === 'fleeing' && !hasStatus(enemy.statuses, 'terror')) {
    if (enemy.kind === 'scavenger' && (enemy.carriedItems?.length ?? 0) > 0) {
      enemy.fleeTurns = Math.max(1, enemy.fleeTurns ?? 1);
    } else {
      enemy.fleeTurns = Math.max(0, (enemy.fleeTurns ?? 1) - 1);
      if (enemy.fleeTurns <= 0) {
        enemy.aiState = 'hunting';
        enemy.fleeTurns = -1;
      }
    }
  } else if (living && enemy.aiState === 'hunting') {
    // out of sight: it makes for where it last saw you, and searches from there (or from here, if it can't get there).
    // Put your light out beyond its reach and it has lost you at once: a blow from the dark is a surprise again
    enemy.lostFor = (enemy.lostFor ?? 0) + 1;
    if (enemy.targetX === null || enemy.targetY === null || (enemy.x === enemy.targetX && enemy.y === enemy.targetY) || enemy.lostFor > BLIND_LIMIT || (shadowMelded && dist > lightRange)) {
      beginSearch(enemy, floor, events);
    }
  } else if (living && enemy.aiState === 'investigating' && !hasStatus(enemy.statuses, 'terror')) {
    if (!enemy.search) enemy.search = { left: 24, x: enemy.targetX ?? enemy.x, y: enemy.targetY ?? enemy.y, step: 0, arrived: false };
    if (!enemy.search.arrived && enemy.x === enemy.targetX && enemy.y === enemy.targetY) beginSearch(enemy, floor, events);
    else if (!searchTurn(enemy, floor)) {
      disengage(enemy, events);
      if (getTile(floor, enemy.x, enemy.y)?.visible) cb.addLog(`${enemy.name} gives up the search and turns back.`, 'info');
      return { timeSpent: 1 };
    }
    if (enemy.targetX === null) return { timeSpent: 1 }; // it stands and listens
  } else if (enemy.aiState === 'hunting' && (enemy.targetX === null || (shadowMelded && dist > lightRange))) {
    if (enemy.targetX !== null) {
      enemy.aiState = 'investigating';
    } else {
      enemy.aiState = 'wandering';
    }
    events.emit({ type: 'enemy_alert', enemyId: enemy.id, state: 'lost', x: enemy.x, y: enemy.y });
  }

  // Sleeping enemies stay asleep unless woken
  if (enemy.aiState === 'sleeping') {
    return { timeSpent: 1 };
  }

  // Phase 4 elite tactical modifiers (turn-start)
  if (enemy.blinkCooldown && enemy.blinkCooldown > 0) enemy.blinkCooldown--;
  if (enemy.eliteAffix === 'regenerating' && enemy.hp < enemy.maxHp && !hasStatus(enemy.statuses, 'burning') && !hasStatus(enemy.statuses, 'corrosion') && !inPyreLight(hero, floor, enemy)) {
    const heal = Math.min(2, enemy.maxHp - enemy.hp);
    enemy.hp += heal;
    events.emit({ type: 'heal', targetId: enemy.id, amount: heal, x: enemy.x, y: enemy.y });
  }
  if (enemy.eliteAffix === 'coordinated') {
    for (const ally of floor.enemies) {
      if (ally.id !== enemy.id && ally.hp > 0 && !ally.isAlly && chebyshev(enemy.x, enemy.y, ally.x, ally.y) <= 3) {
        applyStatus(ally.statuses, 'rallied', 2, 1, 'commander');
      }
    }
  }
  if (enemy.eliteAffix === 'summoner' && !enemy.summonedMinion && enemy.hp <= Math.floor(enemy.maxHp * 0.5) && opts.allocId) {
    enemy.summonedMinion = true;
    for (const d of DIRS_8) {
      const sx = enemy.x + d.dx;
      const sy = enemy.y + d.dy;
      const sc = getTile(floor, sx, sy);
      if (sc && isPassable(sc.type, false) && !(sx === hero.x && sy === hero.y) && !floor.enemies.some((o) => o.hp > 0 && o.x === sx && o.y === sy)) {
        const minionKind = floor.depth <= 5 ? 'rat' : floor.depth <= 10 ? 'skeleton' : floor.depth <= 15 ? 'bat' : floor.depth <= 20 ? 'dwarf_ghoul' : 'succubus';
        const m = createEnemyFromTemplate(minionKind, opts.allocId(), sx, sy, 'normal');
        m.summonerId = enemy.id;
        m.aiState = 'hunting';
        m.alerted = true;
        m.targetX = hero.x;
        m.targetY = hero.y;
        floor.enemies.push(m);
        cb.addLog(`🕸️ ${enemy.name} summons a ${m.name}!`, 'danger');
        break;
      }
    }
  }
  if (enemy.eliteAffix === 'shadow_bound' && canSeeHero) {
    if (effectiveStance(hero) === 'bright' && dist <= 5) {
      applyStatus(enemy.statuses, 'weakness', 2, 1, 'bright torch');
    }
  }

  const phaseBoost = enemy.isBoss && (enemy.bossPhase ?? 1) >= 3 ? 1.3 : enemy.isBoss && (enemy.bossPhase ?? 1) >= 2 ? 1.15 : 1.0;
  // regular foes hit harder the deeper they live, to keep pace with a late hero's gear (docs/balance-report.md)
  const lateStep = !opts.competitive && !enemy.isBoss ? foeStep(floor, enemy).dmg : 1;
  const shadowBonus = enemy.eliteAffix === 'shadow_bound' && effectiveStance(hero) !== 'bright' ? 1.2 : 1;
  const bloodFrenzy =
    enemy.eliteAffix === 'blood_scent' && (hero.hp <= hero.maxHp * 0.6 || hasStatus(hero.statuses, 'bleeding'))
      ? 1.3
      : 1;
  if (bloodFrenzy > 1) applyStatus(enemy.statuses, 'rallied', 2, 1, 'blood-scent');
  let dmgMult = (opts.enemyDmgMult ?? 1.0) * knob(enemy.isBoss ? 'bossDamage' : 'foeDamage') * phaseBoost * lateStep * shadowBonus * bloodFrenzy;

  // Round 2 boss scripts: land a stored wind-up, or start the next move of the rotation
  if (scripted && enemy.aiState !== 'fleeing') {
    const res = runBossScript({ enemy, floor, hero, rng, events, cb, dmgMult: holdsWard(enemy) ? dmgMult * WARDED_CAST_DMG : dmgMult, noGraze: opts.noGraze, canSeeHero, dist, bystanders: opts.bystanders, allocId: opts.allocId, readyIn: opts.readyIn, run: opts.run });
    if (enemy.hp <= 0) return { timeSpent: 1 };
    if (res && !res.free) return res;
    // behind its ward a boss only casts its marked moves; the fight is with whatever holds the ward up
    if (holdsWard(enemy)) return { timeSpent: 1 };
    // an attack marked just now leaves it free to strike or shoot, but it doesn't walk away from its own mark
    if (enemy.windup && dist > 1 && enemy.kind !== 'razor_phantom' && enemy.kind !== 'vaelor') return { timeSpent: 1 };
    // its ordinary blows carry no warning, so a guardian's weight is in the ones that do
    dmgMult *= byStage(BOSS_SCRIPTS[enemy.kind as keyof typeof BOSS_SCRIPTS].basic ?? 1, enemy.bossPhase ?? 1);
  }

  // Telegraphed charge attacks (Mire Sovereign Pump-Up, Ironclad Colossus Overdrive, Sovereign Auric Nova, Evil Eye Deathgaze, Vaelor Cosmic Blast)
  if (
    enemy.pumpedUp > 0 &&
    (enemy.kind === 'mire_sovereign' ||
      enemy.kind === 'ironclad_colossus' ||
      enemy.kind === 'sovereign_auric' ||
      enemy.kind === 'evil_eye' ||
      enemy.kind === 'vaelor')
  ) {
    if (enemy.pumpedUp === 1) {
      enemy.pumpedUp = 2;
      events.emit({ type: 'boss_telegraph', enemyId: enemy.id, x: enemy.x, y: enemy.y, stage: 2 });
      cb.addLog(`${enemy.name} is fully charged! Take cover or move away NOW!`, 'boss');
      return { timeSpent: 1 };
    }
    enemy.pumpedUp = 0;
    const isRangedBlast = enemy.kind === 'evil_eye' || enemy.kind === 'vaelor';
    const isPhase2 = (enemy.bossPhase ?? 1) >= 2;
    const range = isRangedBlast ? (isPhase2 ? 7 : 6) : enemy.kind === 'ironclad_colossus' && isPhase2 ? 3 : 2;
    const blastColor =
      enemy.kind === 'mire_sovereign'
        ? '#39ff14'
        : enemy.kind === 'ironclad_colossus'
          ? '#f59e0b'
          : enemy.kind === 'sovereign_auric'
            ? '#a855f7'
            : '#f43f5e';
    events.emit({
      type: 'explosion',
      x: isRangedBlast ? hero.x : enemy.x,
      y: isRangedBlast ? hero.y : enemy.y,
      radius: range >= 3 ? 3 : 2,
      color: blastColor,
    });
    if (enemy.kind === 'ironclad_colossus') {
      // phase 6: half the old 6, which filled the arena and caused most floor-15 deaths (docs/balance-report.md)
      releaseGas(floor, enemy.x, enemy.y, 2, 3);
    }
    if (dist <= range && hasLineOfSight(floor, enemy.x, enemy.y, hero.x, hero.y, range + 1)) {
      const outcome = resolveEnemyAttack(enemy, hero, rng, { noGraze: opts.noGraze, floor, isPumpSmash: true, dmgMult });
      cb.onStruck?.(enemy, outcome);
      events.emit({
        type: 'attack',
        attackerId: enemy.id,
        defenderId: hero.id,
        damage: outcome.damage,
        hit: outcome.hit,
        graze: outcome.graze,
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
    // Safe recovery window after big charged attacks!
    if (enemy.isBoss) {
      enemy.recoveryTurns = 1;
      cb.addLog(`${enemy.name} is momentarily off-balance! Counterattack now (+25% dmg)!`, 'positive');
    }
    return { timeSpent: 1 };
  }

  // Dungeon identity round: predators stalk a strong, brightly lit hero from the edge of the light (foeTactics.ts)
  if (!opts.competitive) {
    if (!canSeeHero) resetStalk(enemy);
    if (isStalking(enemy, floor, hero, canSeeHero, dist)) {
      if (!enemy.stalking) {
        enemy.stalking = true;
        cb.addLog(`${enemy.name} circles at the edge of your light, waiting for an opening.`, 'danger');
      }
      const step = stalkStep(enemy, floor, hero);
      return step ? stepEnemy(enemy, step.x, step.y, floor, hero, rng, events, cb) : { timeSpent: 1 };
    }
    if (enemy.stalking) {
      enemy.stalking = undefined;
      const why = stalkerOpening(enemy, floor, hero);
      if (canSeeHero && why) cb.addLog(`${enemy.name} sees its chance (${why}) and closes in!`, 'danger');
    }
  }

  // Round 2 signature moves: a stored wind-up lands now on the tiles it marked; otherwise maybe start one
  if (!opts.competitive && !scripted) { // a guardian's wind-up belongs to its script, above
    const moveCtx = { enemy, floor, hero, rng, events, cb, dmgMult, noGraze: opts.noGraze, canSeeHero, dist, bystanders: opts.bystanders, allocId: opts.allocId };
    if (enemy.windup) return resolveWindup(moveCtx);
    const moved = tryFoeMove(moveCtx);
    if (moved && !moved.free) return moved;
    // a free move took no time: the foe fights on this turn from where things stand now (a beckon moved the hero)
    if (moved?.free) dist = chebyshev(enemy.x, enemy.y, hero.x, hero.y);
  } else if (enemy.windup && !scripted) {
    enemy.windup = undefined;
  }

  // Round 2 set pieces: a guard holds the tile between the hero and its ward until the hero closes in
  if (enemy.wardId && canSeeHero && dist > 1 && !hasStatus(enemy.statuses, 'charm') && enemy.aiState !== 'fleeing') {
    const ward = wardOf(floor.enemies, enemy);
    if (ward && chebyshev(ward.x, ward.y, hero.x, hero.y) > 1) {
      const gx = ward.x + Math.sign(hero.x - ward.x);
      const gy = ward.y + Math.sign(hero.y - ward.y);
      if (enemy.x === gx && enemy.y === gy) {
        if (enemy.kind === 'gaol_bulwark') {
          enemy.facingX = Math.sign(hero.x - enemy.x);
          enemy.facingY = Math.sign(hero.y - enemy.y);
        }
        return { timeSpent: 1 };
      }
      const occupied = buildOccupiedSet(floor, hero, enemy.id);
      const gCell = getTile(floor, gx, gy);
      if (gCell && isPassable(gCell.type, false) && !occupied.has(gy * floor.width + gx)) {
        const path = findPath(floor, enemy.x, enemy.y, gx, gy, { occupied, avoidHazards: true, immune: immunities(enemy.kind) });
        if (path.length > 0 && path.length <= 6) return stepEnemy(enemy, path[0].x, path[0].y, floor, hero, rng, events, cb);
      }
    }
  }

  // Reactive dungeon: nobody with their wits stands in fire or gas, and some would rather have your light out
  if (living && enemy.aiState !== 'fleeing' && !hasStatus(enemy.statuses, 'charm')) {
    const out = stepOut(enemy, floor, hero);
    if (out) return stepEnemy(enemy, out.x, out.y, floor, hero, rng, events, cb);
    const flame = sconceToSnuff(enemy, floor, hero);
    if (flame) {
      if (chebyshev(enemy.x, enemy.y, flame.fx, flame.fy) <= 1) {
        flame.lit = false;
        flame.snuffed = true;
        enemy.snuffedOne = true;
        events.emit({ type: 'sconce_snuffed', x: flame.fx, y: flame.fy });
        cb.addLog(`🌑 ${enemy.name} pinches out the sconce. The dark closes in.`, 'danger');
        return { timeSpent: 1 };
      }
      const occupied = buildOccupiedSet(floor, hero, enemy.id);
      const way = findPath(floor, enemy.x, enemy.y, flame.fx, flame.fy, { occupied, avoidHazards: true, immune: immunities(enemy.kind) });
      const next = way[0];
      if (next && way.length <= SNUFF_REACH + 2 && !occupied.has(next.y * floor.width + next.x) && !barred(enemy, floor, next.x, next.y)) {
        return stepEnemy(enemy, next.x, next.y, floor, hero, rng, events, cb);
      }
    }
  }

  // Positional roles (#2585 item 3): bulwark facing, burrower, summoner, healer
  if (!hasStatus(enemy.statuses, 'charm')) {
    const roleRes = runPositionalRole(enemy, floor, hero, rng, events, cb, opts, canSeeHero, dist);
    if (roleRes) return roleRes;
  }

  // What kind of creature it is: roar, lose heart, cover a friend, wait for you to come out, or come on (foeMind.ts)
  if (living) tickMind(enemy, floor);
  if (living && canSeeHero && enemy.aiState === 'hunting' && !hasStatus(enemy.statuses, 'charm')) {
    const d = decide(enemy, floor, hero, dist);
    noteChoice(enemy, d);
    const res = actOn(d, enemy, floor, hero, rng, events, cb);
    if (res) return res;
  }

  // Alight, with water close by: it breaks off to put itself out
  if (living && enemy.aiState !== 'fleeing' && !(canSeeHero && dist === 1)) {
    const water = waterFor(enemy, floor);
    const path = water ? findPath(floor, enemy.x, enemy.y, water.x, water.y, { occupied: buildOccupiedSet(floor, hero, enemy.id), avoidHazards: true, immune: immunities(enemy.kind) }) : [];
    // a path may end on whoever stands in that water
    if (path.length > 0 && path.length <= 5 && !(path[0].x === hero.x && path[0].y === hero.y)) return stepEnemy(enemy, path[0].x, path[0].y, floor, hero, rng, events, cb);
  }

  // Territorial faction infighting (#23): rival dungeon ecologies aggro each other in the same chamber
  if (!opts.competitive && !enemy.isBoss && !enemy.isAlly && enemy.aiState !== 'fleeing' && !hasStatus(enemy.statuses, 'charm')) {
    const rivalRes = !mayFeud(enemy, floor, hero) ? null : tryFactionInfighting(enemy, floor, hero, rng, events, cb, canSeeHero, dist, dmgMult);
    if (rivalRes) return rivalRes;
  }

  // Fleeing behavior (Terror, cowardice, or Scorpio kiting)
  if (enemy.aiState === 'fleeing') {
    // a frightened (not terrified) foe runs somewhere that makes sense: to a packmate it can rouse, or into the dark
    if (!opts.competitive && !hasStatus(enemy.statuses, 'terror')) {
      const refuge = refugeFor(enemy, floor, hero);
      if (refuge) {
        if (refuge.kind === 'ally' && chebyshev(enemy.x, enemy.y, refuge.x, refuge.y) <= 2) {
          const woke = cryForHelp(enemy, floor, hero);
          if (woke.length) {
            cb.addLog(`${enemy.name} shrieks for help, and ${woke.length === 1 ? woke[0].name : `${woke.length} others`} stir!`, 'danger');
            events.emit({ type: 'enemy_alert', enemyId: enemy.id, state: 'alert', x: enemy.x, y: enemy.y });
          }
        }
        const step = refugeStep(enemy, floor, hero, refuge);
        if (step) return stepEnemy(enemy, step.x, step.y, floor, hero, rng, events, cb);
      }
    }
    return moveAwayFrom(enemy, hero.x, hero.y, floor, hero, events, rng, cb);
  }

  // Ranged attackers & Boss ranged abilities
  const isRanged =
    role === 'ranged' ||
    enemy.kind === 'razor_phantom' ||
    enemy.kind === 'vaelor' ||
    (enemy.kind === 'mire_sovereign' && (enemy.bossPhase ?? 1) >= 2);

  // Ranged kiting: keep 2–3 tiles away when hero closes in!
  if (
    canSeeHero &&
    role === 'ranged' &&
    !hasStatus(enemy.statuses, 'charm') &&
    (dist === 1 || (enemy.kind === 'scorpio' && dist <= 2))
  ) {
    // a shooter gave ground at the hero's own speed for ever, so only a wall ever caught it. Now two steps wind it, and
    // it holds where it is until it has struck back up close or the hero has fallen behind. Guardians keep their own footwork.
    if (enemy.isBoss || (enemy.backSteps ?? 0) < BACK_STEPS) {
      const kiteRes = tryRangedKiteStep(enemy, hero, floor, events, rng, cb);
      if (kiteRes) {
        if (!enemy.isBoss) {
          enemy.backSteps = (enemy.backSteps ?? 0) + 1;
          if (enemy.backSteps >= BACK_STEPS) enemy.recoveryTurns = 1;
        }
        return kiteRes;
      }
    }
  }

  if (canSeeHero && dist > 1 && dist <= 6 && !hasStatus(enemy.statuses, 'charm')) {
    // Evil Eye / Vaelor start charging Deathgaze / Cosmic Blast from range!
    if ((enemy.kind === 'evil_eye' || (enemy.kind === 'vaelor' && !scripted)) && rng.chance(0.35)) {
      enemy.pumpedUp = 1;
      events.emit({ type: 'boss_telegraph', enemyId: enemy.id, x: enemy.x, y: enemy.y, stage: 1 });
      cb.addLog(`${enemy.name} begins charging a deadly beam! Break line of sight!`, 'boss');
      return { timeSpent: 1 };
    }

    // Chain Warden (prison_guard) chain-pull!
    if (enemy.kind === 'prison_guard' && dist <= 4 && enemy.oozeCooldown <= 0 && !relicUnmovable(hero) && dragReaches(floor, enemy.x, enemy.y, hero.x, hero.y) && rng.chance(0.5)) {
      enemy.oozeCooldown = 6;
      const pullX = enemy.x + Math.sign(hero.x - enemy.x);
      const pullY = enemy.y + Math.sign(hero.y - enemy.y);
      const pullCell = getTile(floor, pullX, pullY);
      if (pullCell && isPassable(pullCell.type, false) && !floor.enemies.some((e) => e.hp > 0 && e.x === pullX && e.y === pullY)) {
        const ox = hero.x;
        const oy = hero.y;
        hero.x = pullX;
        hero.y = pullY;
        applyStatus(hero.statuses, 'crippled', 2, 1, 'chains');
        events.emit({ type: 'actor_moved', actorId: hero.id, fromX: ox, fromY: oy, toX: pullX, toY: pullY });
        cb.addLog(`${enemy.name} hooks you with heavy chains and drags you close!`, 'danger');
        return { timeSpent: 1 };
      }
    }

    if (living && isRanged) {
      const duck = duckStep(enemy, floor, hero, dist);
      if (duck) {
        enemy.ducked = true;
        cb.addLog(`${enemy.name} ducks out of sight.`, 'info');
        return stepEnemy(enemy, duck.x, duck.y, floor, hero, rng, events, cb);
      }
      enemy.ducked = false; // about to shoot
      if (dist > 3) enemy.backSteps = 0; // the chase fell behind: it has its breath back
    }

    if (isRanged) {
      // Mire Sovereign Phase 2: Ooze Lob at distance 2..5
      if (enemy.kind === 'mire_sovereign') {
        if (dist <= 5 && enemy.oozeCooldown <= 0) {
          enemy.oozeCooldown = 3;
          events.emit({
            type: 'projectile',
            fromX: enemy.x,
            fromY: enemy.y,
            toX: hero.x,
            toY: hero.y,
            color: '#39ff14',
            style: 'corruption',
          });
          const outcome = resolveEnemyAttack(enemy, hero, rng, { noGraze: opts.noGraze, floor, dmgMult: dmgMult * 0.85 });
          cb.onStruck?.(enemy, outcome);
          if (outcome.hit && outcome.damage > 0) {
            cb.damageHero(outcome.damage, 'Mire Sovereign (ooze lob)');
            applyStatus(hero.statuses, 'corrosion', 6, 1, 'Mire Sovereign');
            cb.addLog(`Mire Sovereign hurls a glob of clinging acid for ${outcome.damage} damage!`, 'boss');
          } else {
            cb.addLog('You sidestep the Mire Sovereign\'s caustic glob!', 'info');
          }
          return { timeSpent: enemy.attackDelay };
        }
      } else {
        // Vex teleports across the boss arena dynamically using the boss RoomRect!
        if (enemy.kind === 'razor_phantom' && !scripted && rng.chance(0.32)) {
          const bossRoom = floor.rooms.find((r) => r.kind === 'boss');
          const minX = bossRoom ? bossRoom.x + 1 : 6;
          const maxX = bossRoom ? bossRoom.x + bossRoom.w - 2 : 20;
          const minY = bossRoom ? bossRoom.y + 1 : 9;
          const maxY = bossRoom ? bossRoom.y + bossRoom.h - 2 : 19;
          const spots: { x: number; y: number }[] = [];
          for (let y = minY; y <= maxY; y++) {
            for (let x = minX; x <= maxX; x++) {
              const c = getTile(floor, x, y);
              if (
                c &&
                (c.type === TileType.Floor || c.type === TileType.Water || c.type === TileType.Grass) &&
                chebyshev(x, y, hero.x, hero.y) >= 3 &&
                !floor.enemies.some((e) => e.hp > 0 && e.x === x && e.y === y)
              ) {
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
            cb.addLog('Vex vanishes in smoke and hurls a fire bomb at your feet!', 'boss');
            return { timeSpent: 1 };
          }
        }

        const { color: boltColor, style: boltStyle } = getEnemyProjectileStyle(enemy.kind);
        // the chain needs a few shots to reel back in, so a rooted hero can still close in or break line of sight
        if (enemy.kind === 'chain_binder' && enemy.oozeCooldown > 0) enemy.oozeCooldown--;
        const shots = enemy.kind === 'razor_phantom' && (enemy.bossPhase ?? 1) >= 2 ? 2 : 1;
        for (let s = 0; s < shots; s++) {
          events.emit({
            type: 'projectile',
            fromX: enemy.x,
            fromY: enemy.y,
            toX: hero.x,
            toY: hero.y,
            color: boltColor,
            style: boltStyle,
          });
          // Mirrorcloth Mantle (legendary): one magic bolt in four comes back at the caster. PvE only.
          if (!opts.noGraze && mirrorclothReflects(hero, boltStyle, rng.next())) {
            // the caster's own bolt, through its own hide (no hero armor, shields or wards are touched)
            const dealt = Math.max(1, Math.round(rng.int(enemy.minDmg, enemy.maxDmg) * dmgMult) - rng.int(0, enemy.dr));
            events.emit({ type: 'projectile', fromX: hero.x, fromY: hero.y, toX: enemy.x, toY: enemy.y, color: '#e2e8f0', style: boltStyle });
            cb.damageEnemy(enemy, dealt, 'mirrorcloth');
            cb.addLog(`🪞 Your Mirrorcloth Mantle turns ${enemy.name}'s bolt back on it for ${dealt}!`, 'positive');
            if (enemy.hp <= 0) break;
            continue;
          }
          const outcome = resolveEnemyAttack(enemy, hero, rng, { noGraze: opts.noGraze, floor,
            // the stinger's weight is in the spine it warns of (enemyMoves.ts)
            dmgMult: shots > 1 ? dmgMult * 0.72 : enemy.kind === 'scorpio' && !opts.competitive ? dmgMult * LIGHT_SPINE : dmgMult,
          });
          cb.onStruck?.(enemy, outcome);
          if (outcome.hit && outcome.damage > 0) {
            cb.damageHero(outcome.damage, enemy.name);
            if (outcome.graze) {
              // grazed by the shot: no rider effect
            } else if (enemy.kind === 'shaman' || enemy.kind === 'dwarf_warlock') {
              applyStatus(hero.statuses, 'weakness', 5, 1, enemy.name);
            } else if (enemy.kind === 'scorpio' && opts.competitive) {
              applyStatus(hero.statuses, 'crippled', 4, 1, enemy.name);
            } else if (enemy.kind === 'chain_binder' && enemy.oozeCooldown <= 0 && !hasStatus(hero.statuses, 'rooted') && !relicUnmovable(hero)) {
              // phase 7 audit: it re-rooted on every hit, a lock the tooltip's "close in fast" couldn't beat
              applyStatus(hero.statuses, 'rooted', 2, 1, enemy.name);
              enemy.oozeCooldown = 3;
              cb.addLog(`${enemy.name}'s chain wraps your legs: you're rooted for 2 turns!`, 'danger');
            }
            cb.addLog(`${enemy.name} ${outcome.graze ? 'grazes you from afar' : 'hits you from afar'} for ${outcome.damage} damage!`, 'combat');
          } else {
            cb.addLog(`You dodged ${enemy.name}'s ranged shot.`, 'info');
          }
        }
        if (shots > 1) {
          enemy.recoveryTurns = 1;
        }
        return { timeSpent: enemy.attackDelay };
      }
    }
  }

  if (enemy.oozeCooldown > 0) enemy.oozeCooldown--;

  // Attack if adjacent and can see hero
  if (canSeeHero && dist === 1 && !hasStatus(enemy.statuses, 'charm')) {
    // Mire Sovereign / Ironclad Colossus / Sovereign Auric Phase 2 telegraphed charge
    const canCharge =
      enemy.kind === 'mire_sovereign' ||
      enemy.kind === 'ironclad_colossus' ||
      (enemy.kind === 'sovereign_auric' && (enemy.bossPhase ?? 1) >= 2);
    if (canCharge && !scripted && enemy.pumpedUp === 0 && rng.chance(0.32)) {
      enemy.pumpedUp = 1;
      events.emit({ type: 'boss_telegraph', enemyId: enemy.id, x: enemy.x, y: enemy.y, stage: 1 });
      cb.addLog(
        enemy.kind === 'mire_sovereign'
          ? 'The Mire Sovereign begins pumping itself up! Step back or break line of sight!'
          : enemy.kind === 'sovereign_auric'
            ? 'Sovereign Auric channels a Necrotic Nova! Step back!'
            : 'The Ironclad Colossus vents steam and charges an overdrive slam! Move back!',
        'boss'
      );
      return { timeSpent: 1 };
    }

    enemy.backSteps = 0;
    const meleeMult = opts.competitive ? 1 : swarmMult(enemy, floor, hero);
    const outcome = resolveEnemyAttack(enemy, hero, rng, { noGraze: opts.noGraze, floor, dmgMult: dmgMult * meleeMult });
    events.emit({
      type: 'attack',
      attackerId: enemy.id,
      defenderId: hero.id,
      damage: outcome.damage,
      hit: outcome.hit,
      graze: outcome.graze,
      surprise: false,
      crit: outcome.crit,
      x: hero.x,
      y: hero.y,
    });

    if (!outcome.hit) {
      cb.addLog(outcome.note === 'wraithweave' ? `👻 ${enemy.name}'s blow passes through your Wraithweave.` : `You dodged ${enemy.name}'s attack.`, 'info');
    } else {
      if (outcome.note === 'undying') cb.addLog(`💀 Undying! Your armor holds back ${enemy.name}'s killing blow.`, 'positive');
      if (outcome.note === 'braced') cb.addLog(`▣ You meet ${enemy.name}'s blow braced: it lands at half force.`, 'positive');
      if (outcome.note === 'governor') cb.addLog(`⚙️ The Colossus Governor catches the blow: half of it, and a shield for 3 turns. (Once per floor.)`, 'positive');
      if (outcome.damage > 0) {
        cb.damageHero(outcome.damage, enemy.name);
        // round 2: Thorned Vow bites back
        // (none of this once the blow has killed: a kill from beyond the grave could level the hero up and heal the corpse)
        const alive = hero.hp > 0;
        const vow = opts.competitive || !alive ? 0 : relicThorns(hero, floor.depth);
        if (vow > 0 && enemy.hp > 0) cb.damageEnemy(enemy, vow, 'Thorned Vow');
        // Briar-Forged armour, and the Aegis Reflector pairing on top of it
        const briar = gearStat(hero, 'thorns', { floor, classic: opts.competitive }) + (getActiveSynergiesForHero(hero).some((s) => s.id === 'aegis_reflector') ? 2 : 0);
        if (alive && briar > 0 && enemy.hp > 0) cb.damageEnemy(enemy, briar, 'Thorns');
        // Ember Censer (phase 4): melee attackers may catch fire
        if (enemy.hp > 0 && workingArtifact(hero, 'artifact_censer') && rng.chance(0.25)) {
          applyStatus(enemy.statuses, 'burning', 3, 1, 'Ember Censer');
          cb.addLog(`🔥 Your Ember Censer sets ${enemy.name} alight!`, 'combat');
        }
        if (outcome.graze) {
          // a graze only clips: no bite, venom, charm or theft rides on it
        } else if (enemy.kind === 'bat' || enemy.eliteAffix === 'vampiric') {
          // half of the blow before its depth made it stronger: healing by the full blow, a vampiric Gaol Bulwark never fell
          const heal = inPyreLight(hero, floor, enemy) ? 0 : Math.max(1, Math.round((outcome.damage * 0.5) / lateStep));
          enemy.hp = Math.min(enemy.maxHp, enemy.hp + heal);
          if (heal > 0) events.emit({ type: 'heal', targetId: enemy.id, amount: heal, x: enemy.x, y: enemy.y });
        } else if (enemy.kind === 'spinner') {
          applyStatus(hero.statuses, 'poison', 5, 2, enemy.name);
        } else if (enemy.kind === 'succubus' && rng.chance(0.4)) {
          applyStatus(hero.statuses, 'charm', 4, 1, enemy.name);
        } else if (enemy.kind === 'burning_fist') {
          applyStatus(hero.statuses, 'burning', 4, 2, enemy.name);
        } else if (enemy.kind === 'thief' && !opts.competitive) {
          thiefSteal(enemy, hero, rng, cb, opts.allocId);
        } else if (enemy.kind === 'thief' && hero.gold > 0) {
          const stolen = Math.min(hero.gold, rng.int(10, 25));
          hero.gold -= stolen;
          enemy.aiState = 'fleeing';
          enemy.fleeTurns = 5;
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
    cb.onStruck?.(enemy, outcome);

    const delay = enemy.attackDelay * getAttackDelayMultiplier(enemy.statuses);
    return { timeSpent: delay };
  }

  // Hunting / Investigating: move toward target (with Pack Flanking!)
  if (enemy.aiState === 'hunting' || enemy.aiState === 'investigating') {
    if (enemy.targetX !== null && enemy.targetY !== null) {
      if (enemy.x === enemy.targetX && enemy.y === enemy.targetY) {
        if (living) return { timeSpent: 1 }; // the search takes over next turn
        enemy.targetX = null;
        enemy.targetY = null;
        enemy.aiState = 'wandering';
        events.emit({ type: 'enemy_alert', enemyId: enemy.id, state: 'lost', x: enemy.x, y: enemy.y });
        return { timeSpent: 1 };
      }

      const occupied = buildOccupiedSet(floor, hero, enemy.id);
      let goalX = enemy.targetX;
      let goalY = enemy.targetY;

      // Pack Flanking: if another packmate is already adjacent to the hero, pick an opposite-side tile!
      if (role === 'pack' && canSeeHero && dist > 1 && dist <= 5) {
        const flankSpot = pickPackFlankTile(enemy, hero, floor, occupied);
        if (flankSpot) {
          goalX = flankSpot.x;
          goalY = flankSpot.y;
        }
      }

      const path = findPath(floor, enemy.x, enemy.y, goalX, goalY, {
        occupied,
        avoidHazards: true,
        immune: immunities(enemy.kind),
        allowGoalOccupied: goalX === hero.x && goalY === hero.y,
      });

      if (path.length > 0) {
        const next = path[0];
        if (living && balksAtFire(enemy, floor, next.x, next.y)) return { timeSpent: 1 }; // beasts wait out a flame
        // the rest with any sense wait a little for flame or gas to clear, out of your sight if they can
        if (living && barred(enemy, floor, next.x, next.y)) {
          const hold = holdBack(enemy, floor, hero);
          if (hold !== 'go') return hold ? stepEnemy(enemy, hold.x, hold.y, floor, hero, rng, events, cb) : { timeSpent: 1 };
        } else if (enemy.held) enemy.held = undefined;
        // light-shy foes look for you as far as the edge of the light, and no further unless they have seen you
        if (living && enemy.aiState === 'investigating' && LIGHT_SHY.has(enemy.kind) && isLit(floor, next.x, next.y) && !isLit(floor, enemy.x, enemy.y)) return { timeSpent: 1 };
        if (!(next.x === hero.x && next.y === hero.y) && !occupied.has(next.y * floor.width + next.x)) {
          return stepEnemy(enemy, next.x, next.y, floor, hero, rng, events, cb);
        }
      }
    }
  }

  // shut out by its own side in a narrow place, a hunter waits its turn. It used to wander off at random
  if (living && enemy.aiState === 'hunting' && enemy.targetX !== null && enemy.targetY !== null) {
    // being shot at from somewhere there is no way to reach: it gets out of sight instead of standing there
    if (canSeeHero && dist > 1 && enemy.hp < enemy.maxHp && !findPath(floor, enemy.x, enemy.y, enemy.targetX, enemy.targetY, { ignoreEnemies: true, allowGoalOccupied: true, immune: immunities(enemy.kind) }).length) {
      const away = coverStep(enemy, floor, hero);
      if (away) return stepEnemy(enemy, away.x, away.y, floor, hero, rng, events, cb);
    }
    return { timeSpent: 1 };
  }

  // one of a company goes with its leader, and a leader waits for those behind (TW-802)
  const company = living && enemy.aiState === 'wandering' ? companyTurn(enemy, floor) : null;
  if (company === 'wait') return { timeSpent: 1 };
  const lead = company?.lead;
  if (lead) enemy.goingHome = undefined;

  // Living dungeon: a calm scavenger goes to a body; a light-drawn creature goes to look at a flame
  if (living && enemy.aiState === 'wandering' && !lead) {
    const food = carrionTurn(enemy, floor);
    if (food === 'eat') return { timeSpent: 1 };
    if (food) {
      const occupied = buildOccupiedSet(floor, hero, enemy.id);
      const path = findPath(floor, enemy.x, enemy.y, food.x, food.y, { occupied, avoidHazards: true, immune: immunities(enemy.kind) });
      if (path.length > 0 && path.length <= 10 && !occupied.has(path[0].y * floor.width + path[0].x)) return stepEnemy(enemy, path[0].x, path[0].y, floor, hero, rng, events, cb);
    }
    if (LIGHT_DRAWN.has(enemy.kind) && !enemy.goingHome) {
      const flame = flameInSight(floor, enemy.x, enemy.y, 7);
      if (flame && chebyshev(enemy.x, enemy.y, flame.x, flame.y) > 2) {
        const occupied = buildOccupiedSet(floor, hero, enemy.id);
        const path = findPath(floor, enemy.x, enemy.y, flame.x, flame.y, { occupied, avoidHazards: true, immune: immunities(enemy.kind) });
        const next = path[0];
        if (next && (getTile(floor, next.x, next.y)?.fire ?? 0) <= 0 && !occupied.has(next.y * floor.width + next.x)) return stepEnemy(enemy, next.x, next.y, floor, hero, rng, events, cb);
      }
    }
  }

  // Phase 4 patrols walk their loop of rooms; guardians drift back to their post
  if (enemy.aiState === 'wandering') {
    const home = living ? homeward(enemy) : null;
    if ((enemy.aiState as string) === 'sleeping') return { timeSpent: 1 }; // settled down to rest again
    const goal = lead ? (chebyshev(enemy.x, enemy.y, lead.x, lead.y) > KEEP_WITHIN ? { x: lead.x, y: lead.y } : null) : (home ?? wanderGoal(enemy));
    if (goal) {
      const occupied = buildOccupiedSet(floor, hero, enemy.id);
      // reuse the walk planned last turn while its next tile is still open (a full search every turn was costly)
      const to = goal.y * floor.width + goal.x;
      let path = enemy.route?.to === to ? enemy.route.steps.map((i) => ({ x: i % floor.width, y: Math.floor(i / floor.width) })) : [];
      if (path.length && Math.max(Math.abs(path[0].x - enemy.x), Math.abs(path[0].y - enemy.y)) !== 1) path = [];
      // a mate in the way is waited for or changed places with, never walked round: a corridor full of them sent the last one off across the floor
      const mates = living ? calmMates(enemy, floor) : [];
      const through = new Set(occupied);
      for (const m of mates) through.delete(m.y * floor.width + m.x);
      const nextOpen = (p: { x: number; y: number }) => {
        const c = getTile(floor, p.x, p.y);
        return Boolean(c && isPassable(c.type, false) && c.fire <= 0 && !through.has(p.y * floor.width + p.x));
      };
      if (!path.length || !nextOpen(path[0])) path = findPath(floor, enemy.x, enemy.y, goal.x, goal.y, { occupied: through, avoidHazards: true, immune: immunities(enemy.kind), allowGoalOccupied: Boolean(lead) });
      if (path.length > 0 && nextOpen(path[0])) {
        const mate = mates.find((m) => m.x === path[0].x && m.y === path[0].y);
        if (mate && (lead || hasStatus(mate.statuses, 'rooted') || hasStatus(mate.statuses, 'paralysis'))) return { timeSpent: 1 };
        if (mate) {
          const from = { x: enemy.x, y: enemy.y };
          const step = stepEnemy(enemy, mate.x, mate.y, floor, hero, rng, events, cb);
          if (enemy.x === mate.x && enemy.y === mate.y && !(enemy.x === from.x && enemy.y === from.y)) {
            events.emit({ type: 'actor_moved', actorId: mate.id, fromX: mate.x, fromY: mate.y, toX: from.x, toY: from.y });
            mate.x = from.x;
            mate.y = from.y;
            mate.route = undefined;
          }
          return step;
        }
        enemy.route = { to, steps: path.slice(1).map((p) => p.y * floor.width + p.x) };
        return stepEnemy(enemy, path[0].x, path[0].y, floor, hero, rng, events, cb);
      }
      enemy.route = undefined;
      if (home && !path.length) {
        // cut off from home: this will do instead
        enemy.homeX = enemy.x;
        enemy.homeY = enemy.y;
      }
      if (enemy.patrol?.length) enemy.patrolIdx = ((enemy.patrolIdx ?? 0) + 1) % enemy.patrol.length; // blocked: next leg
      return { timeSpent: 1 };
    }
  }

  // Wandering: occasional random step
  if (rng.chance(0.55)) {
    const occupied = buildOccupiedSet(floor, hero, enemy.id);
    const dirs = rng.shuffle([...DIRS_8]);
    const shy = LIGHT_SHY.has(enemy.kind) && floor.sconces?.some((s) => s.lit) ? litTiles(floor) : null;
    for (const d of dirs) {
      const nx = enemy.x + d.dx;
      const ny = enemy.y + d.dy;
      const cell = getTile(floor, nx, ny);
      if (!cell || !isPassable(cell.type, false)) continue;
      if (cell.type === TileType.TrapRevealed || cell.fire > 0) continue;
      if (occupied.has(ny * floor.width + nx)) continue;
      // light-shy creatures keep to the dark
      if (shy?.has(ny * floor.width + nx)) continue;
      if (lead && chebyshev(nx, ny, lead.x, lead.y) > Math.max(KEEP_WITHIN, chebyshev(enemy.x, enemy.y, lead.x, lead.y))) continue;
      // guardians never wander more than 3 tiles from their post
      if (enemy.guardX !== undefined && enemy.guardY !== undefined && chebyshev(nx, ny, enemy.guardX, enemy.guardY) > (enemy.guardBeat ?? 3)) continue;
      return stepEnemy(enemy, nx, ny, floor, hero, rng, events, cb);
    }
  }

  return { timeSpent: 1 };
}

/** Carry out a choice. Null when it is to press on: the ordinary turn does that. */
function actOn(d: Decision, enemy: Enemy, floor: DungeonFloor, hero: Hero, rng: SeededRNG, events: EventBus, cb: EnvDamageCallback): EnemyTurnResult | null {
  const was = enemy.mind?.last;
  if (d.act !== 'press' || was) enemy.mind = { ...enemy.mind, last: d.act };
  const m = enemy.mind;
  const seen = getTile(floor, enemy.x, enemy.y)?.visible;
  if (!m || d.act === 'press') {
    if (was === 'hold' && seen) cb.addLog(`${enemy.name} has waited long enough, and comes in after you.`, 'danger');
    return null;
  }
  switch (d.act) {
    case 'rage':
      m.raged = true;
      applyStatus(enemy.statuses, 'rallied', RAGE_TURNS, 1, 'rage');
      applyStatus(enemy.statuses, 'vulnerable', RAGE_TURNS, 1, 'rage');
      events.emit({ type: 'status_applied', targetId: enemy.id, kind: 'rallied', x: enemy.x, y: enemy.y });
      cb.addLog(`💢 ${enemy.name} throws back its head and roars. It has forgotten how to defend itself!`, 'danger');
      return { timeSpent: 1 };
    case 'quail':
      m.quailed = true;
      enemy.aiState = 'fleeing';
      enemy.fleeTurns = QUAIL_TURNS;
      cb.addLog(`${enemy.name} looks round, finds it is alone, and breaks off.`, 'positive');
      return moveAwayFrom(enemy, hero.x, hero.y, floor, hero, events, rng, cb);
    case 'screen': {
      m.screened = (m.screened ?? 0) + 1;
      if (was !== 'screen' && seen) cb.addLog(`${enemy.name} moves to stand in your way (${d.why}).`, 'info');
      const to = d.to!;
      if (enemy.x === to.x && enemy.y === to.y) {
        enemy.facingX = Math.sign(hero.x - enemy.x);
        enemy.facingY = Math.sign(hero.y - enemy.y);
        return { timeSpent: 1 };
      }
      const occupied = buildOccupiedSet(floor, hero, enemy.id);
      const path = findPath(floor, enemy.x, enemy.y, to.x, to.y, { occupied, avoidHazards: true, immune: immunities(enemy.kind) });
      return path.length > 0 && path.length <= 6 && !barred(enemy, floor, path[0].x, path[0].y) ? stepEnemy(enemy, path[0].x, path[0].y, floor, hero, rng, events, cb) : null;
    }
    case 'trail':
      return { timeSpent: 1 };
    case 'hold': {
      m.held = (m.held ?? 0) + 1;
      if (was !== 'hold' && seen) cb.addLog(`${enemy.name} won't follow you in there. It waits where there is room.`, 'info');
      const step = holdStep(enemy, floor, hero);
      return step ? stepEnemy(enemy, step.x, step.y, floor, hero, rng, events, cb) : { timeSpent: 1 };
    }
  }
}

function getEnemyProjectileStyle(kind: Enemy['kind']): {
  color: string;
  style: 'arrow' | 'bolt' | 'fire' | 'magic' | 'lightning' | 'frost' | 'corruption' | 'poison' | 'shadow' | 'holy' | 'arcane' | 'blast' | 'disintegration';
} {
  if (kind === 'shaman') return { color: '#a855f7', style: 'arcane' };
  if (kind === 'spark_automaton') return { color: '#38bdf8', style: 'lightning' };
  if (kind === 'dwarf_warlock') return { color: '#e879f9', style: 'shadow' };
  if (kind === 'razor_phantom') return { color: '#f97316', style: 'fire' };
  if (kind === 'scorpio') return { color: '#f8fafc', style: 'arrow' };
  if (kind === 'chain_binder') return { color: '#a1a1aa', style: 'bolt' };
  if (kind === 'bog_chanter') return { color: '#84cc16', style: 'poison' };
  return { color: '#fbbf24', style: 'bolt' };
}

/**
 * Picks an adjacent tile around the hero that maximizes angular spread from existing adjacent packmates.
 */
function pickPackFlankTile(
  enemy: Enemy,
  hero: Hero,
  floor: DungeonFloor,
  occupied: Set<number>
): { x: number; y: number } | null {
  const adjacentAllies = floor.enemies.filter(
    (e) => e.hp > 0 && !e.isAlly && e.id !== enemy.id && chebyshev(e.x, e.y, hero.x, hero.y) === 1
  );
  if (adjacentAllies.length === 0) return null;

  let best: { x: number; y: number } | null = null;
  let bestScore = -1e9;
  for (const d of DIRS_8) {
    const tx = hero.x + d.dx;
    const ty = hero.y + d.dy;
    const cell = getTile(floor, tx, ty);
    if (!cell || !isPassable(cell.type, false) || cell.fire > 0) continue;
    if (occupied.has(ty * floor.width + tx)) continue;

    // Score: prefer opposite side of existing adjacent allies (lower dot product = better flank)
    let spreadScore = 0;
    for (const a of adjacentAllies) {
      const adx = a.x - hero.x;
      const ady = a.y - hero.y;
      const dot = adx * d.dx + ady * d.dy;
      spreadScore += -dot * 3;
    }
    const distPenalty = chebyshev(enemy.x, enemy.y, tx, ty) * 0.7;
    const score = spreadScore - distPenalty;
    if (score > bestScore) {
      bestScore = score;
      best = { x: tx, y: ty };
    }
  }
  return best;
}

/** How many steps a shooter gives before it has to stand. */
export const BACK_STEPS = 2;

/**
 * Ranged kiting: step to a tile at dist 2–3 from hero that keeps LOS if possible.
 */
function tryRangedKiteStep(
  enemy: Enemy,
  hero: Hero,
  floor: DungeonFloor,
  events: EventBus,
  rng: SeededRNG,
  cb: EnvDamageCallback
): EnemyTurnResult | null {
  const occupied = buildOccupiedSet(floor, hero, enemy.id);
  const curDist = chebyshev(enemy.x, enemy.y, hero.x, hero.y);
  let best: { x: number; y: number } | null = null;
  let bestScore = -1e9;
  for (const d of DIRS_8) {
    const nx = enemy.x + d.dx;
    const ny = enemy.y + d.dy;
    const cell = getTile(floor, nx, ny);
    if (!cell || !isPassable(cell.type, false) || cell.fire > 0) continue;
    if (occupied.has(ny * floor.width + nx)) continue;
    const nd = chebyshev(nx, ny, hero.x, hero.y);
    if (nd <= curDist) continue;
    const keepsLos = hasLineOfSight(floor, nx, ny, hero.x, hero.y, 6);
    const idealBonus = nd >= 2 && nd <= 3 ? 4 : 1;
    const score = (keepsLos ? 10 : 0) + idealBonus + nd;
    if (score > bestScore) {
      bestScore = score;
      best = { x: nx, y: ny };
    }
  }
  if (!best) return null;
  return stepEnemy(enemy, best.x, best.y, floor, hero, rng, events, cb);
}

/**
 * Gaol Bulwark (#2585 item 3): is a blow from (fromX, fromY) coming at the shield? The shield covers the 3 tiles in
 * front (within 45° of where it faces) while its guard is up.
 */
export function isShieldFacing(enemy: Enemy, fromX: number, fromY: number): boolean {
  if (enemy.kind !== 'gaol_bulwark' || enemy.guardDown || enemy.hp <= 0) return false;
  if (hasStatus(enemy.statuses, 'paralysis')) return false;
  const fx = enemy.facingX ?? 0;
  const fy = enemy.facingY ?? 0;
  const dx = fromX - enemy.x;
  const dy = fromY - enemy.y;
  if ((!fx && !fy) || (!dx && !dy)) return false;
  const dot = (fx * dx + fy * dy) / (Math.hypot(fx, fy) * Math.hypot(dx, dy));
  return dot >= 0.7;
}

/**
 * The step that brings (x, y) round a raised tower shield, still beside its bearer: for the bots, who used to stand in
 * front of one and hit the shield for dozens of turns. Null when the way in is already open, or there is no room.
 */
export function stepRoundShield(floor: DungeonFloor, x: number, y: number, foe: Enemy, bad?: (x: number, y: number) => boolean): { x: number; y: number } | null {
  if (chebyshev(x, y, foe.x, foe.y) !== 1 || !isShieldFacing(foe, x, y)) return null;
  for (const d of DIRS_8) {
    const nx = x + d.dx;
    const ny = y + d.dy;
    if (chebyshev(nx, ny, foe.x, foe.y) !== 1 || isShieldFacing(foe, nx, ny)) continue;
    const cell = getTile(floor, nx, ny);
    if (!cell || !isPassable(cell.type, false) || cell.type === TileType.Lava || floor.enemies.some((e) => e.hp > 0 && e.x === nx && e.y === ny)) continue;
    if (!bad?.(nx, ny)) return { x: nx, y: ny };
  }
  return null;
}

/** Brimstone Warden aura (phase 4): is this foe within 2 tiles of a living warden other than itself? */
export function isWarded(floor: DungeonFloor, enemy: Enemy): boolean {
  return floor.enemies.some(
    (w) => w.kind === 'brimstone_warden' && w.id !== enemy.id && w.hp > 0 && !w.isAlly && chebyshev(w.x, w.y, enemy.x, enemy.y) <= 2
  );
}

function freeTilesAround(floor: DungeonFloor, hero: Hero, cx: number, cy: number, ignoreId: string): { x: number; y: number }[] {
  const occupied = buildOccupiedSet(floor, hero, ignoreId);
  const out: { x: number; y: number }[] = [];
  for (const d of DIRS_8) {
    const x = cx + d.dx;
    const y = cy + d.dy;
    const c = getTile(floor, x, y);
    if (!c || !isPassable(c.type, false) || occupied.has(y * floor.width + x)) continue;
    if (c.type === TileType.Lava || c.type === TileType.TrapRevealed || c.fire > 0) continue;
    out.push({ x, y });
  }
  return out;
}

/** Territorial faction infighting (#23): attack or close in on a rival-faction foe in the same chamber. */
function tryFactionInfighting(
  enemy: Enemy,
  floor: DungeonFloor,
  hero: Hero,
  rng: SeededRNG,
  events: EventBus,
  cb: EnvDamageCallback,
  canSeeHero: boolean,
  heroDist: number,
  dmgMult: number
): EnemyTurnResult | null {
  let rival: Enemy | null = null;
  let rDist = 6;
  for (const e of floor.enemies) {
    if (e.id === enemy.id || e.hp <= 0 || e.isAlly || e.isBoss) continue;
    const d = chebyshev(enemy.x, enemy.y, e.x, e.y);
    if (d >= rDist) continue;
    if (!areRivalFactions(enemy.kind, e.kind)) continue;
    if (!hasLineOfSight(floor, enemy.x, enemy.y, e.x, e.y, 5)) continue;
    rival = e;
    rDist = d;
  }
  if (!rival) return null;
  // If hero is already adjacent or closer than the rival, prioritize the hero
  if (canSeeHero && heroDist <= rDist) return null;
  if (rDist === 1) {
    const dmg = Math.max(1, Math.round(rng.int(enemy.minDmg, enemy.maxDmg) * dmgMult) - rng.int(0, rival.dr));
    events.emit({ type: 'attack', attackerId: enemy.id, defenderId: rival.id, damage: dmg, hit: true, graze: false, surprise: false, crit: false, x: rival.x, y: rival.y });
    cb.damageEnemy(rival, dmg, enemy.name);
    if (rival.hp <= 0) floor.feuds = (floor.feuds ?? 0) + 1;
    if (rival.hp <= 0 && (enemy.rivalsBeaten ?? 0) < 2) {
      // #2609: whichever survives is the stronger for it (twice at most)
      enemy.rivalsBeaten = (enemy.rivalsBeaten ?? 0) + 1;
      const more = Math.max(2, Math.round(enemy.maxHp * 0.2));
      enemy.maxHp += more;
      enemy.hp = Math.min(enemy.maxHp, enemy.hp + more * 2);
      enemy.minDmg += 1;
      enemy.maxDmg += 1;
      if (getTile(floor, enemy.x, enemy.y)?.visible) cb.addLog(`💪 ${enemy.name} stands over its rival, and is the stronger for it: +${more} health, +1 damage.`, 'danger');
    }
    if (canSeeHero || getTile(floor, enemy.x, enemy.y)?.visible || getTile(floor, rival.x, rival.y)?.visible) {
      cb.addLog(`⚔️ ${enemy.name} clashes with ${rival.name} for ${dmg} damage!`, 'info');
    }
    return { timeSpent: enemy.attackDelay };
  }
  const occupied = buildOccupiedSet(floor, hero, enemy.id);
  const path = findPath(floor, enemy.x, enemy.y, rival.x, rival.y, { occupied, avoidHazards: true, immune: immunities(enemy.kind) });
  if (path.length > 0) return stepEnemy(enemy, path[0].x, path[0].y, floor, hero, rng, events, cb);
  return null;
}

/** Species moves for the positional roles; returns null when the enemy should take its normal turn. */
function runPositionalRole(
  enemy: Enemy,
  floor: DungeonFloor,
  hero: Hero,
  rng: SeededRNG,
  events: EventBus,
  cb: EnvDamageCallback,
  opts: EnemyTurnOptions,
  canSeeHero: boolean,
  dist: number
): EnemyTurnResult | null {
  switch (enemy.kind) {
    case 'gaol_bulwark': {
      enemy.guardDown = false;
      if (!canSeeHero) return null;
      const sx = Math.sign(hero.x - enemy.x);
      const sy = Math.sign(hero.y - enemy.y);
      if (dist > 1 || enemy.facingX === undefined) {
        // marching toward you, shield first
        enemy.facingX = sx;
        enemy.facingY = sy;
        return null;
      }
      if (!isShieldFacing(enemy, hero.x, hero.y)) {
        // you slipped round its flank: turning the heavy shield takes its whole turn and leaves it open
        enemy.facingX = sx;
        enemy.facingY = sy;
        enemy.guardDown = true;
        cb.addLog(`${enemy.name} hauls its shield round to face you. Its guard is down!`, 'positive');
        return { timeSpent: 1 };
      }
      return null;
    }
    case 'silt_lurker': {
      if (enemy.oozeCooldown > 0) enemy.oozeCooldown--;
      if (!canSeeHero || dist < 2 || dist > 6 || enemy.oozeCooldown > 0 || hasStatus(enemy.statuses, 'rooted')) return null;
      if (!rng.chance(0.6)) return null;
      const spots = freeTilesAround(floor, hero, hero.x, hero.y, enemy.id);
      if (spots.length === 0) return null;
      const dst = rng.pick(spots);
      const fromX = enemy.x;
      const fromY = enemy.y;
      enemy.x = dst.x;
      enemy.y = dst.y;
      enemy.oozeCooldown = 5;
      events.emit({ type: 'actor_moved', actorId: enemy.id, fromX, fromY, toX: dst.x, toY: dst.y });
      cb.addLog(`${enemy.name} burrows through the silt and erupts right beside you!`, 'danger');
      return { timeSpent: 1 };
    }
    case 'shard_caller': {
      if (enemy.oozeCooldown > 0) enemy.oozeCooldown--;
      if (!canSeeHero) return null;
      const mites = floor.enemies.filter((e) => e.hp > 0 && e.summonerId === enemy.id).length;
      if (enemy.oozeCooldown <= 0 && mites < 4 && dist <= 7 && (floor.plainSenses || (enemy.tally?.notes ?? 0) < CALLER_NOTES)) {
        const spots = rng.shuffle(freeTilesAround(floor, hero, enemy.x, enemy.y, enemy.id)).slice(0, mites <= 2 ? 2 : 1);
        if (spots.length > 0) {
          const alloc = opts.allocId ?? (() => `mite_${Math.floor(rng.next() * 1e9)}`);
          for (const p of spots) {
            const mite = createEnemyFromTemplate('bat', alloc(), p.x, p.y);
            mite.name = 'Crystal Mite';
            mite.maxHp = mite.hp = Math.max(6, Math.round(mite.maxHp * 0.4));
            mite.exp = 0;
            mite.color = '#67e8f9';
            mite.summonerId = enemy.id;
            mite.aiState = 'hunting';
            mite.alerted = true;
            mite.targetX = hero.x;
            mite.targetY = hero.y;
            floor.enemies.push(mite);
          }
          enemy.oozeCooldown = 5;
          events.emit({ type: 'explosion', x: enemy.x, y: enemy.y, radius: 1, color: '#67e8f9' });
          cb.addLog(`${enemy.name} sings a crystal note: ${spots.length} mite${spots.length > 1 ? 's' : ''} crack out of the walls!`, 'danger');
          const notes = ((enemy.tally ??= {}).notes = (enemy.tally.notes ?? 0) + 1);
          if (notes === CALLER_NOTES && !floor.plainSenses) cb.addLog(`${enemy.name}'s voice cracks. No more will come.`, 'positive');
          return { timeSpent: 1 };
        }
      }
      // hang back behind the swarm
      if (dist <= 3) return moveAwayFrom(enemy, hero.x, hero.y, floor, hero, events, rng, cb);
      return null;
    }
    case 'cinder_herald': {
      // Halls native (phase 4): marks a 3×3 around you, erupts on its next turn; step out of the square
      if (enemy.oozeCooldown > 0) enemy.oozeCooldown--;
      if (enemy.markX !== undefined && enemy.markY !== undefined) {
        const mx = enemy.markX;
        const my = enemy.markY;
        enemy.markX = undefined;
        enemy.markY = undefined;
        enemy.oozeCooldown = 3;
        events.emit({ type: 'explosion', x: mx, y: my, radius: 1, color: '#fb923c' });
        if (chebyshev(hero.x, hero.y, mx, my) <= 1) {
          const dmg = rng.int(enemy.minDmg + 2, enemy.maxDmg + 4);
          cb.damageHero(dmg, `${enemy.name}'s sigil`);
          applyStatus(hero.statuses, 'burning', 3, 1, enemy.name);
          cb.addLog(`The sigil erupts under you for ${dmg} damage!`, 'danger');
        } else {
          cb.addLog(`${enemy.name}'s sigil erupts on empty stone. You stepped clear!`, 'positive');
        }
        for (const e of floor.enemies) {
          if (e.id !== enemy.id && e.hp > 0 && chebyshev(e.x, e.y, mx, my) <= 1) cb.damageEnemy(e, Math.round(enemy.maxDmg * 0.6), `${enemy.name}'s sigil`);
        }
        return { timeSpent: 1 };
      }
      if (canSeeHero && dist <= 6 && enemy.oozeCooldown <= 0) {
        enemy.markX = hero.x;
        enemy.markY = hero.y;
        cb.addLog(`${enemy.name} brands the ground around you with a burning sigil. Move out of the square!`, 'danger');
        return { timeSpent: 1 };
      }
      if (canSeeHero && dist <= 2) return moveAwayFrom(enemy, hero.x, hero.y, floor, hero, events, rng, cb);
      return null;
    }
    case 'shade_duelist': {
      // Halls native (phase 4): lunge, then slip back; pinned against walls it has to keep fighting
      if (!canSeeHero) {
        enemy.struckLast = false;
        return null;
      }
      if (dist === 1 && enemy.struckLast) {
        enemy.struckLast = false;
        const fromX = enemy.x;
        const fromY = enemy.y;
        const res = moveAwayFrom(enemy, hero.x, hero.y, floor, hero, events, rng, cb);
        if (enemy.x !== fromX || enemy.y !== fromY) {
          cb.addLog(`${enemy.name} slips back out of reach. Corner it!`, 'info');
          return res;
        }
        return null; // cornered: it stands and fights
      }
      enemy.struckLast = dist === 1;
      return null;
    }
    case 'brimstone_warden': {
      // Halls native (phase 4): its aura (see wardedReduction) shields nearby foes; it hangs back behind them
      if (canSeeHero && dist <= 2 && floor.enemies.some((e) => e.id !== enemy.id && e.hp > 0 && !e.isAlly && chebyshev(e.x, e.y, enemy.x, enemy.y) <= 2)) {
        return moveAwayFrom(enemy, hero.x, hero.y, floor, hero, events, rng, cb);
      }
      return null;
    }
    case 'gilded_chaplain': {
      if (enemy.oozeCooldown > 0) enemy.oozeCooldown--;
      if (enemy.oozeCooldown <= 0 && (floor.plainSenses || (enemy.tally?.mends ?? 0) < CHAPLAIN_MENDS)) {
        const wounded = floor.enemies
          .filter(
            (e) =>
              e.id !== enemy.id &&
              e.hp > 0 &&
              !e.isAlly &&
              e.hp < e.maxHp * 0.65 &&
              chebyshev(e.x, e.y, enemy.x, enemy.y) <= 4 &&
              hasLineOfSight(floor, enemy.x, enemy.y, e.x, e.y, 4)
          )
          .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
        if (wounded) {
          const amount = Math.max(4, Math.round(wounded.maxHp * 0.3));
          wounded.hp = Math.min(wounded.maxHp, wounded.hp + amount);
          enemy.oozeCooldown = 3;
          events.emit({ type: 'projectile', fromX: enemy.x, fromY: enemy.y, toX: wounded.x, toY: wounded.y, color: '#fde68a', style: 'magic' });
          events.emit({ type: 'heal', targetId: wounded.id, amount, x: wounded.x, y: wounded.y });
          cb.addLog(`${enemy.name} mends ${wounded.name} for ${amount} HP. Focus the chaplain!`, 'danger');
          const mends = ((enemy.tally ??= {}).mends = (enemy.tally.mends ?? 0) + 1);
          if (mends === CHAPLAIN_MENDS && !floor.plainSenses) cb.addLog(`${enemy.name}'s light gutters out. It can mend no more.`, 'positive');
          return { timeSpent: 1 };
        }
      }
      // stays in the backline behind frontline allies
      if (canSeeHero && dist <= 2 && floor.enemies.some((e) => e.id !== enemy.id && e.hp > 0 && !e.isAlly && chebyshev(e.x, e.y, hero.x, hero.y) <= 4)) {
        return moveAwayFrom(enemy, hero.x, hero.y, floor, hero, events, rng, cb);
      }
      return null;
    }
    case 'cultist_acolyte': {
      // #22: Backline healer & ward-buffer
      const spent = (): EnemyTurnResult => {
        const rites = ((enemy.tally ??= {}).mends = (enemy.tally.mends ?? 0) + 1);
        if (rites === ACOLYTE_RITES && !floor.plainSenses) cb.addLog(`${enemy.name}'s chant breaks off. It has no more rites to give.`, 'positive');
        return { timeSpent: 1 };
      };
      if (enemy.oozeCooldown > 0) enemy.oozeCooldown--;
      if (enemy.oozeCooldown <= 0 && (floor.plainSenses || (enemy.tally?.mends ?? 0) < ACOLYTE_RITES)) {
        const allies = floor.enemies.filter(
          (e) =>
            e.id !== enemy.id &&
            e.hp > 0 &&
            !e.isAlly &&
            chebyshev(e.x, e.y, enemy.x, enemy.y) <= 5 &&
            hasLineOfSight(floor, enemy.x, enemy.y, e.x, e.y, 5)
        );
        const wounded = allies.filter((e) => e.hp < e.maxHp * 0.75).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
        if (wounded) {
          const amount = Math.max(4, Math.round(wounded.maxHp * 0.25));
          wounded.hp = Math.min(wounded.maxHp, wounded.hp + amount);
          enemy.oozeCooldown = 3;
          events.emit({ type: 'projectile', fromX: enemy.x, fromY: enemy.y, toX: wounded.x, toY: wounded.y, color: '#c084fc', style: 'magic' });
          events.emit({ type: 'heal', targetId: wounded.id, amount, x: wounded.x, y: wounded.y });
          cb.addLog(`🕯️ ${enemy.name} chants and mends ${wounded.name} for ${amount} HP!`, 'danger');
          return spent();
        }
        const unshielded = allies.find((e) => (e.shield ?? 0) === 0);
        if (unshielded) {
          const ward = Math.max(6, Math.round(unshielded.maxHp * 0.3));
          unshielded.shield = ward;
          unshielded.maxShield = Math.max(unshielded.maxShield ?? 0, ward);
          enemy.oozeCooldown = 3;
          events.emit({ type: 'projectile', fromX: enemy.x, fromY: enemy.y, toX: unshielded.x, toY: unshielded.y, color: '#a855f7', style: 'magic' });
          cb.addLog(`🕯️ ${enemy.name} raises a dark ward (+${ward} shield) around ${unshielded.name}!`, 'danger');
          return spent();
        }
      }
      if (canSeeHero && dist <= 2 && floor.enemies.some((e) => e.id !== enemy.id && e.hp > 0 && !e.isAlly && chebyshev(e.x, e.y, hero.x, hero.y) <= 5)) {
        return moveAwayFrom(enemy, hero.x, hero.y, floor, hero, events, rng, cb);
      }
      return null;
    }
    case 'clockwork_repairer': {
      // #22: Backline mechanical repairer & shield-charger
      if (enemy.oozeCooldown > 0) enemy.oozeCooldown--;
      // it carries parts for so many welds: without an end to them, a hero who couldn't reach it could never win either
      if (enemy.oozeCooldown <= 0 && (floor.plainSenses || (enemy.tally?.welds ?? 0) < REPAIRER_PARTS)) {
        const mechKinds = new Set(['spark_automaton', 'golem', 'prison_guard', 'gaol_bulwark', 'ironclad_colossus']);
        const allies = floor.enemies
          .filter(
            (e) =>
              e.id !== enemy.id &&
              e.hp > 0 &&
              !e.isAlly &&
              chebyshev(e.x, e.y, enemy.x, enemy.y) <= 4 &&
              hasLineOfSight(floor, enemy.x, enemy.y, e.x, e.y, 4)
          )
          .sort((a, b) => (mechKinds.has(b.kind) ? 1 : 0) - (mechKinds.has(a.kind) ? 1 : 0) || a.hp / a.maxHp - b.hp / b.maxHp);
        const target = allies.find((e) => e.hp < e.maxHp * 0.8 || (e.shield ?? 0) < 4);
        if (target) {
          const repair = target.hp < target.maxHp ? Math.max(4, Math.round(target.maxHp * 0.2)) : 0;
          if (repair > 0) {
            target.hp = Math.min(target.maxHp, target.hp + repair);
            events.emit({ type: 'heal', targetId: target.id, amount: repair, x: target.x, y: target.y });
          }
          const shield = Math.max(6, Math.round(target.maxHp * 0.35));
          target.shield = Math.max(target.shield ?? 0, shield);
          target.maxShield = Math.max(target.maxShield ?? 0, target.shield);
          enemy.oozeCooldown = 3;
          const welds = ((enemy.tally ??= {}).welds = (enemy.tally.welds ?? 0) + 1);
          events.emit({ type: 'projectile', fromX: enemy.x, fromY: enemy.y, toX: target.x, toY: target.y, color: '#38bdf8', style: 'lightning' });
          cb.addLog(`🔧 ${enemy.name} welds ${target.name}${repair > 0 ? ` (+${repair} HP)` : ''} and charges a ${target.shield}-pt shield!`, 'danger');
          if (welds === REPAIRER_PARTS && !floor.plainSenses) cb.addLog(`🔧 ${enemy.name} rattles an empty toolbox. It has no parts left.`, 'positive');
          return { timeSpent: 1 };
        }
      }
      if (canSeeHero && dist <= 2 && floor.enemies.some((e) => e.id !== enemy.id && e.hp > 0 && !e.isAlly && chebyshev(e.x, e.y, hero.x, hero.y) <= 5)) {
        return moveAwayFrom(enemy, hero.x, hero.y, floor, hero, events, rng, cb);
      }
      return null;
    }
    case 'scavenger': {
      // #24: Darts in to snatch dropped gold or potions, then flees toward dark alcoves unless cornered
      const carried = enemy.carriedItems ?? [];
      if (carried.length > 0) {
        if (enemy.aiState !== 'fleeing') {
          enemy.aiState = 'fleeing';
          enemy.fleeTurns = 10;
        }
        // #2608: with a way out it can reach before you, it makes for the stairs, and takes the goods with it
        const out = getTile(floor, floor.exit.x, floor.exit.y)?.type === TileType.StairsDown && getTile(floor, floor.exit.x, floor.exit.y)?.explored ? floor.exit : null;
        if (out && !opts.competitive) {
          if (chebyshev(enemy.x, enemy.y, out.x, out.y) <= 1) {
            floor.enemies = floor.enemies.filter((e) => e.id !== enemy.id);
            cb.addLog(`🎒 ${enemy.name} is gone down the stairs with ${carried.map((c) => c.name).join(' and ')}.`, 'danger');
            return { timeSpent: 1 };
          }
          const way = findPath(floor, enemy.x, enemy.y, out.x, out.y, { occupied: buildOccupiedSet(floor, hero, enemy.id), avoidHazards: true, immune: immunities(enemy.kind), allowGoalOccupied: true });
          if (way.length && way.length <= 30 && way.length < chebyshev(hero.x, hero.y, out.x, out.y) + 4 && chebyshev(way[0].x, way[0].y, hero.x, hero.y) > 1) {
            if (!enemy.bolting) {
              enemy.bolting = true;
              if (getTile(floor, enemy.x, enemy.y)?.visible) cb.addLog(`🎒 ${enemy.name} is making for the stairs. Cut it off, or let it go.`, 'danger');
            }
            return stepEnemy(enemy, way[0].x, way[0].y, floor, hero, rng, events, cb);
          }
        }
        // Flee toward nearest unlit tile farther from hero; if cornered (dist === 1 and no escape), fight!
        const darkGoal = refugeFor(enemy, floor, hero);
        if (darkGoal) {
          const step = refugeStep(enemy, floor, hero, darkGoal);
          if (step) return stepEnemy(enemy, step.x, step.y, floor, hero, rng, events, cb);
        }
        const ox = enemy.x;
        const oy = enemy.y;
        const fleeRes = moveAwayFrom(enemy, hero.x, hero.y, floor, hero, events, rng, cb);
        if (enemy.x !== ox || enemy.y !== oy) return fleeRes;
        // Cornered: turn and fight!
        return null;
      }
      // Look for ground items within 7 tiles (ignore cursed tithe gold and progression/quest items)
      const lootIdx = floor.groundItems
        .map((g, idx) => ({ g, idx, d: chebyshev(enemy.x, enemy.y, g.x, g.y) }))
        .filter((x) => {
          const it = x.g.item;
          if (x.d > 7) return false;
          if (it.cursed && it.templateId === 'gold') return false;
          if (it.category === 'key') return false;
          if (it.templateId === 'amulet_of_yendor' || it.templateId === 'relic_shard' || it.templateId === 'lore_page') return false;
          return true;
        })
        .sort((a, b) => a.d - b.d)[0];
      if (lootIdx) {
        const { g, idx } = lootIdx;
        if (g.x === enemy.x && g.y === enemy.y) {
          floor.groundItems.splice(idx, 1);
          (enemy.carriedItems ??= []).push(g.item);
          enemy.aiState = 'fleeing';
          enemy.fleeTurns = 10;
          cb.addLog(`🎒 ${enemy.name} snatches ${g.item.name} and bolts for the shadows!`, 'danger');
          return { timeSpent: 1 };
        }
        const occupied = buildOccupiedSet(floor, hero, enemy.id);
        const path = findPath(floor, enemy.x, enemy.y, g.x, g.y, { occupied, avoidHazards: true, immune: immunities(enemy.kind) });
        // a path may end on an occupied goal: never step onto whoever is standing on the loot
        if (path.length > 0 && !occupied.has(path[0].y * floor.width + path[0].x)) {
          const res = stepEnemy(enemy, path[0].x, path[0].y, floor, hero, rng, events, cb);
          if (enemy.x === g.x && enemy.y === g.y) {
            const curIdx = floor.groundItems.indexOf(g);
            if (curIdx !== -1) {
              floor.groundItems.splice(curIdx, 1);
              (enemy.carriedItems ??= []).push(g.item);
              enemy.aiState = 'fleeing';
              enemy.fleeTurns = 10;
              cb.addLog(`🎒 ${enemy.name} snatches ${g.item.name} and bolts for the shadows!`, 'danger');
            }
          }
          return res;
        }
      }
      return null;
    }
    case 'necromancer': {
      // #26: Revives bone piles left by slain undead within 6 tiles
      if (enemy.oozeCooldown > 0) enemy.oozeCooldown--;
      if (enemy.oozeCooldown <= 0) {
        const occupied = buildOccupiedSet(floor, hero, enemy.id);
        let bestPile: { x: number; y: number; kind: Enemy['kind']; d: number } | null = null;
        for (let dy = -6; dy <= 6; dy++) {
          for (let dx = -6; dx <= 6; dx++) {
            const x = enemy.x + dx;
            const y = enemy.y + dy;
            const cell = getTile(floor, x, y);
            // `occupied` leaves out the necromancer itself: it would raise the pile it stands on into its own tile
            if (!cell?.bonePile || (dx === 0 && dy === 0) || occupied.has(y * floor.width + x)) continue;
            if (!hasLineOfSight(floor, enemy.x, enemy.y, x, y, 6)) continue;
            const d = chebyshev(enemy.x, enemy.y, x, y);
            if (!bestPile || d < bestPile.d) bestPile = { x, y, kind: cell.bonePile, d };
          }
        }
        if (bestPile) {
          const cell = getTile(floor, bestPile.x, bestPile.y)!;
          const alloc = opts.allocId ?? (() => `necro_${Math.floor(rng.next() * 1e9)}`);
          const revived = createEnemyFromTemplate(bestPile.kind, alloc(), bestPile.x, bestPile.y, 'normal');
          revived.hp = Math.max(4, Math.round(revived.maxHp * 0.7));
          revived.exp = Math.max(1, Math.floor(revived.exp * 0.5));
          revived.aiState = 'hunting';
          revived.alerted = true;
          revived.targetX = hero.x;
          revived.targetY = hero.y;
          floor.enemies.push(revived);
          cell.bonePile = undefined;
          enemy.oozeCooldown = 4;
          events.emit({ type: 'explosion', x: bestPile.x, y: bestPile.y, radius: 1, color: '#a855f7' });
          cb.addLog(`💀 ${enemy.name} raises the bone pile into a ${revived.name}!`, 'danger');
          return { timeSpent: 1 };
        }
      }
      if (canSeeHero && dist <= 2 && floor.enemies.some((e) => e.id !== enemy.id && e.hp > 0 && !e.isAlly && chebyshev(e.x, e.y, hero.x, hero.y) <= 5)) {
        return moveAwayFrom(enemy, hero.x, hero.y, floor, hero, events, rng, cb);
      }
      return null;
    }
    default:
      return null;
  }
}

/**
 * Where a wandering phase 4 patroller or guardian is heading: the next waypoint of its loop (advanced on arrival),
 * or its post when it has strayed more than 3 tiles. Null for ordinary wanderers.
 */
function wanderGoal(enemy: Enemy): { x: number; y: number } | null {
  if (enemy.patrol && enemy.patrol.length >= 2) {
    let i = (enemy.patrolIdx ?? 0) % enemy.patrol.length;
    if (chebyshev(enemy.x, enemy.y, enemy.patrol[i].x, enemy.patrol[i].y) <= 1) {
      i = (i + 1) % enemy.patrol.length;
      enemy.patrolIdx = i;
    }
    return enemy.patrol[i];
  }
  if (enemy.guardX !== undefined && enemy.guardY !== undefined && chebyshev(enemy.x, enemy.y, enemy.guardX, enemy.guardY) > (enemy.guardBeat ?? 3)) {
    return { x: enemy.guardX, y: enemy.guardY };
  }
  return null;
}

function buildOccupiedSet(floor: DungeonFloor, hero: Hero, ignoreId: string): Set<number> {
  const set = new Set<number>();
  set.add(hero.y * floor.width + hero.x);
  const ex = floor.explorer;
  if (ex && ex.state === 'waiting') set.add(ex.y * floor.width + ex.x);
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
  if (hasStatus(enemy.statuses, 'rooted')) {
    return { timeSpent: 1 };
  }
  // a latched door stops a beast (doors.ts); one with nothing to chase turns back and makes do with where it is
  const met = meetDoor(enemy, floor, nx, ny, events, (t, tone) => cb.addLog(t, tone));
  if (met === 'shut') {
    enemy.goingHome = undefined;
    enemy.homeX = enemy.x;
    enemy.homeY = enemy.y;
    if (enemy.patrol?.length) enemy.patrolIdx = ((enemy.patrolIdx ?? 0) + 1) % enemy.patrol.length;
  }
  if (met !== 'open') return { timeSpent: 1 };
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
  if (shutBehind(enemy, floor, fromX, fromY, hero, events)) cb.addLog(`🚪 ${enemy.name} slams the door behind it.`, 'info');

  if (cell && (cell.type === TileType.TrapHidden || cell.type === TileType.TrapRevealed)) {
    triggerTrap(floor, nx, ny, { isHero: false, enemy }, hero, rng, events, cb);
  }

  const speed = enemy.moveSpeed * getMoveSpeedMultiplier(enemy.statuses);
  return { timeSpent: Math.max(0.25, 1.0 / speed) };
}

/** A following Hollow's turn: hold a ring of 4 to 6 tiles round its hero, and never step into real light. */
function hollowStalkTurn(enemy: Enemy, floor: DungeonFloor, hero: Hero, rng: SeededRNG, events: EventBus, cb: EnvDamageCallback): EnemyTurnResult {
  const want = hollowStep(enemy, floor, hero);
  if (want === 'hold') return { timeSpent: 1 };
  const occupied = buildOccupiedSet(floor, hero, enemy.id);
  const now = chebyshev(enemy.x, enemy.y, hero.x, hero.y);
  let next: { x: number; y: number } | null = null;
  if (want === 'closer') {
    next = findPath(floor, enemy.x, enemy.y, hero.x, hero.y, { avoidHazards: true, occupied, allowGoalOccupied: true })[0] ?? null;
  } else {
    let best = now;
    for (const d of DIRS_8) {
      const nx = enemy.x + d.dx, ny = enemy.y + d.dy;
      const c = getTile(floor, nx, ny);
      if (!c || !isPassable(c.type, false) || c.type === TileType.Lava || c.fire > 0 || occupied.has(ny * floor.width + nx)) continue;
      const far = chebyshev(nx, ny, hero.x, hero.y);
      if (far > best) {
        best = far;
        next = { x: nx, y: ny };
      }
    }
  }
  if (!next || occupied.has(next.y * floor.width + next.x) || (next.x === hero.x && next.y === hero.y) || inRealLight(floor, next.x, next.y, [hero])) return { timeSpent: 1 };
  return stepEnemy(enemy, next.x, next.y, floor, hero, rng, events, cb);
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
    // blind terror runs through anything; a foe that merely wants to live looks where it is going
    if (!floor.plainSenses && !hasStatus(enemy.statuses, 'terror') && shuns(enemy.kind, cell)) continue;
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
  'spark_automaton',
  'shaman',
  'dwarf_warlock',
  'scorpio',
  'chain_binder',
  'bog_chanter',
  'razor_phantom',
  'evil_eye',
  'vaelor',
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
 * Computes the set of 3D floor tiles threatened next turn by visible, active hostile enemies.
 */
export function computeEnemyTelegraphs(floor: DungeonFloor, hero: Hero): EnemyTelegraphTile[] {
  const byKey = new Map<number, EnemyTelegraphTile>();
  const heroInvisible = hasStatus(hero.statuses, 'invisibility');

  const put = (
    x: number,
    y: number,
    kind: EnemyTelegraphTile['kind'],
    severity: EnemyTelegraphTile['severity'],
    sourceEnemyId: string
  ) => {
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
    if (enemy.hp <= 0 || enemy.isAlly) continue;
    const eCell = getTile(floor, enemy.x, enemy.y);
    // a guardian's marks show even when the dark hides the guardian: an attack nobody could see coming isn't a warning
    const guardian = enemy.isBoss && Boolean(enemy.windup?.turns);
    if (!eCell?.visible && !guardian) continue;
    if (enemy.aiState === 'sleeping' || enemy.aiState === 'fleeing') continue;
    if ((enemy.recoveryTurns ?? 0) > 0) continue;
    if (hasStatus(enemy.statuses, 'paralysis') || hasStatus(enemy.statuses, 'charm')) continue;

    // Round 2 signature moves: the wind-up lands on exactly these tiles next turn
    if (enemy.windup) {
      // a longer wind-up is a warning until its last turn, and marks that only call something up stay one
      const now = (enemy.windup.turns ?? 1) <= 1 && enemy.windup.pose !== 'command';
      for (const t of enemy.windup.tiles) put(t.x, t.y, 'aoe', now ? 'critical' : 'warning', enemy.id);
      continue;
    }

    const dist = chebyshev(enemy.x, enemy.y, hero.x, hero.y);
    const canSeeHero = !heroInvisible && dist <= 8 && hasLineOfSight(floor, enemy.x, enemy.y, hero.x, hero.y, 8);

    // Cinder Herald sigil (phase 4): the marked 3×3 erupts on its next turn
    if (enemy.kind === 'cinder_herald' && enemy.markX !== undefined && enemy.markY !== undefined) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) put(enemy.markX + dx, enemy.markY + dy, 'aoe', 'critical', enemy.id);
      continue;
    }

    // 1. Charged AoE slam (Mire Sovereign / Ironclad Colossus / Sovereign Auric)
    if (enemy.pumpedUp > 0 && (enemy.kind === 'mire_sovereign' || enemy.kind === 'ironclad_colossus' || enemy.kind === 'sovereign_auric')) {
      const sev: EnemyTelegraphTile['severity'] = enemy.pumpedUp >= 2 ? 'critical' : 'warning';
      const rad = enemy.kind === 'ironclad_colossus' && (enemy.bossPhase ?? 1) >= 2 ? 3 : 2;
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          if (dx === 0 && dy === 0) continue;
          const tx = enemy.x + dx;
          const ty = enemy.y + dy;
          if (hasLineOfSight(floor, enemy.x, enemy.y, tx, ty, rad + 1)) {
            put(tx, ty, 'aoe', sev, enemy.id);
          }
        }
      }
      continue;
    }

    // 2. Charged Deathgaze / Cosmic Blast beam (Evil Eye / Vaelor)
    if (enemy.pumpedUp > 0 && (enemy.kind === 'evil_eye' || enemy.kind === 'vaelor') && canSeeHero && dist <= 7) {
      const sev: EnemyTelegraphTile['severity'] = enemy.pumpedUp >= 2 ? 'critical' : 'warning';
      for (const pt of traceLineTiles(enemy.x, enemy.y, hero.x, hero.y)) {
        put(pt.x, pt.y, 'aoe', sev, enemy.id);
      }
      continue;
    }

    // 3. Ranged line-of-fire telegraph
    if (
      canSeeHero &&
      dist > 1 &&
      dist <= 6 &&
      (RANGED_KINDS.has(enemy.kind) || (enemy.kind === 'mire_sovereign' && (enemy.bossPhase ?? 1) >= 2 && dist <= 5))
    ) {
      for (const pt of traceLineTiles(enemy.x, enemy.y, hero.x, hero.y)) {
        put(pt.x, pt.y, 'ranged', 'warning', enemy.id);
      }
      continue;
    }

    // 4. Chain Warden (prison_guard) chain-pull telegraph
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

/** What a foe means to do next, for the board pips and the inspect card (gameplay depth phase 1). */
export type EnemyIntentKind = 'ally' | 'stunned' | 'recover' | 'sleep' | 'flee' | 'charge' | 'windup' | 'melee' | 'ranged' | 'pull' | 'search' | 'hunt' | 'wander' | 'stalk';

export interface EnemyIntent {
  kind: EnemyIntentKind;
  label: string;
}

/**
 * Next-turn intent for one foe, from the given hero's point of view. Pure rules, no randomness, so the board pip,
 * the inspect card and the bots all agree.
 */
export function getEnemyIntent(enemy: Enemy, floor: DungeonFloor, hero: Hero): EnemyIntent {
  if (enemy.isAlly) return { kind: 'ally', label: `🤝 Allied (${enemy.allyTurnsLeft ?? 0} turns left)` };
  if (hasStatus(enemy.statuses, 'paralysis')) {
    const staggered = enemy.statuses.some((s) => s.kind === 'paralysis' && s.source === 'stagger');
    return { kind: 'stunned', label: staggered ? '💫 Staggered — hit it now for +30%!' : 'Paralyzed (skipping turn)' };
  }
  if (hasStatus(enemy.statuses, 'rooted')) return { kind: 'stunned', label: 'Rooted (unable to move)' };
  if (hasStatus(enemy.statuses, 'charm')) return { kind: 'stunned', label: 'Charmed (docile)' };
  const ward = wardStatus(floor, enemy);
  if (ward && !enemy.windup) return { kind: 'hunt', label: `🛡️ Warded: destroy ${ward.label} first (${ward.turns} turns)` };
  if ((enemy.recoveryTurns ?? 0) > 0) return { kind: 'recover', label: '😮‍💨 Recovering — counterattack for +25% dmg!' };
  if (enemy.aiState === 'sleeping') return { kind: 'sleep', label: 'Sleeping — sneak attack ready' };
  if (enemy.windup) {
    const info = foeMoveInfo(enemy.kind);
    const name = enemy.windup.name ?? info?.name ?? 'Wind-up';
    const icon = enemy.windup.icon ?? info?.icon ?? '⚠️';
    const n = enemy.windup.turns ?? 1;
    return { kind: 'windup', label: `${icon} ${name} ${n > 1 ? `in ${n} turns` : 'next turn'}: ${enemy.windup.counter ?? 'get off the marked tiles!'}` };
  }
  if (enemy.aiState === 'fleeing') return { kind: 'flee', label: 'Fleeing from you' };
  if (enemy.pumpedUp >= 2) {
    return {
      kind: 'charge',
      label: enemy.kind === 'evil_eye' || enemy.kind === 'vaelor' ? '⚡ FIRING DEATH BEAM NEXT TURN!' : '💥 UNLEASHING SLAM NEXT TURN!',
    };
  }
  if (enemy.pumpedUp === 1) {
    return {
      kind: 'charge',
      label: enemy.kind === 'evil_eye' || enemy.kind === 'vaelor' ? '⚠️ Charging beam — break LOS!' : '⚠️ Charging area slam — step back!',
    };
  }
  if (enemy.anchored) return { kind: 'hunt', label: '🔗 Holds up the ward: destroy it' };
  const dist = chebyshev(enemy.x, enemy.y, hero.x, hero.y);
  if (enemy.eliteAffix === 'echo' && enemy.queuedMimicAction && dist <= 2) {
    const next = enemy.queuedMimicAction;
    return next === 'wait' || next === 'move'
      ? { kind: 'recover', label: next === 'wait' ? '🔁 Echoes your wait: stands still' : '🔁 Echoes your step: will not strike' }
      : { kind: 'melee', label: '🔁 Echoes your attack: will strike' };
  }
  const canSeeHero = !hasStatus(hero.statuses, 'invisibility') && dist <= 8 && hasLineOfSight(floor, enemy.x, enemy.y, hero.x, hero.y, 8);
  if (canSeeHero && dist === 1) return { kind: 'melee', label: '⚔️ Will strike you in melee' };
  if (isStalking(enemy, floor, hero, canSeeHero, dist)) return { kind: 'stalk', label: '🐾 Stalking — waits for your light to dim or for you to tire' };
  if (canSeeHero && dist > 1 && enemy.aiState === 'hunting' && !enemy.isBoss && enemy.kind !== 'hollow' && !floor.plainSenses) {
    const d = decide(enemy, floor, hero, dist);
    if (d.act === 'rage') return { kind: 'recover', label: '💢 About to roar: it loses a turn, and its guard' };
    if (d.act === 'hold') return { kind: 'stalk', label: '🐾 Waiting for you to come out of the passage' };
    if (d.act === 'screen') return { kind: 'hunt', label: `🛡️ Standing in your way: ${d.why}` };
    if (d.act === 'trail') return { kind: 'hunt', label: '✨ Keeping behind the others' };
    if (d.act === 'quail') return { kind: 'flee', label: '💨 Alone, and losing heart' };
  }
  if (canSeeHero && dist > 1 && dist <= 6 && RANGED_KINDS.has(enemy.kind)) return { kind: 'ranged', label: '🏹 Will fire ranged attack' };
  if (canSeeHero && enemy.kind === 'prison_guard' && dist > 1 && dist <= 4 && enemy.oozeCooldown <= 0 && dragReaches(floor, enemy.x, enemy.y, hero.x, hero.y)) return { kind: 'pull', label: '⛓️ Ready to chain-pull you' };
  if (sconceToSnuff(enemy, floor, hero)) return { kind: 'hunt', label: '🌑 Making for the sconce, to put it out' };
  if ((enemy.held ?? 0) > 0) return { kind: 'hunt', label: '✋ Waiting for the way to clear' };
  if (enemy.aiState === 'hunting' && doorCraft(enemy.kind) !== 'hands' && DIRS_8.some((d) => isLatched(getTile(floor, enemy.x + d.dx, enemy.y + d.dy)))) return { kind: 'hunt', label: '🚪 Trying to break down the door' };
  const mind = awarenessState(enemy);
  const label = isFeeding(enemy, floor) ? '🍖 Feeding: it pays little attention' : `${AWARENESS_INFO[mind].icon} ${AWARENESS_INFO[mind].label}`;
  return { kind: mind === 'engaged' ? 'hunt' : mind === 'investigating' || mind === 'searching' || mind === 'suspicious' ? 'search' : 'wander', label };
}

/**
 * Human-readable next-turn intent label for the Enemy Inspect Card.
 */
export function getEnemyIntentLabel(enemy: Enemy, floor: DungeonFloor, hero: Hero): string {
  return getEnemyIntent(enemy, floor, hero).label;
}
