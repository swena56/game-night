import { wornRing } from './equipment';
import { radiantBlow, sigilMight } from './aegis';
import { isStarving, STARVING_DAMAGE } from './hunger';
import { TileType, type DungeonFloor, type Enemy, type Hero, type Item } from './types';
import { hasEdge, weaponFamily } from './loot';
import { CRIT_MULT, gearStat, type GearMoment } from './gearMods';
import { footing, shatterImpact } from './elements';
import { adjacentHostiles, artifactArmor, artifactDamageMult, artifactSpeedMult, governorWard, stormglassJolts } from './legendaries';
import { hasRelic, relicAccuracyMult, relicArmor, relicDamageMult, relicDodgeMult, relicSpeedMult, relicTakenMult } from './relics';
import { isSolid } from './fov';
import { spendBrace } from './combatTactics';
import { getTile } from './fov';
import type { SeededRNG } from './rng';
import { DARK_SURPRISE_MULT, effectiveStance, GUTTER_ACC, isGuttering, SHY_ACC_BRIGHT, SHY_ACC_DARK } from './light';
import { accuracyMultFor, dodgeBonusFor, has, infusionRank } from './talentPaths';
import { inSteam } from './elements';
import { inPyreLight, PYRE_MULT } from './capstones';
import { isLit } from './actions/delve';
import { LIGHT_SHY } from './variety';
import { LOUDNESS } from './noise';
import { getActiveSynergiesForHero, getArmorDrRange, getArmorTrait, getItemStrengthReq, getWeaponDamageRange, talentRank, ownTalent } from './content';
import { applyStatus, getStatus, hasStatus, removeStatus } from './status';
import { foeThrough } from './lateFoes';

export interface AttackOutcome {
  hit: boolean;
  surprise: boolean;
  crit: boolean;
  damage: number;
  blockedByShield: number;
  vampiricHeal?: number;
  shockArc?: boolean;
  thornsReflect?: boolean;
  note?: string;
  /** a near miss that still clips: GRAZE_SHARE of the damage, no procs, never a crit */
  graze?: boolean;
  /** the blow's poise broke the foe's wind-up (TODO #1) */
  windupBroken?: boolean;
  /** the blow left the foe with an affliction it did not have */
  afflicted?: boolean;
}

/** Poise a weapon's blow carries (TODO #1): heavy weapons break a foe's wind-up; a greataxe is heavier than a hand axe. */
export function weaponPoise(weapon: Pick<Item, 'templateId'> | null | undefined): number {
  const fam = weaponFamily(weapon);
  if (fam === 'mace') return 3;
  if (fam === 'axe') return /great/i.test(weapon?.templateId ?? '') ? 4 : 2;
  return 0;
}

/**
 * How far this blow is heard (noise.ts). Heavy weapons ring out, light ones and bare hands don't, and finishing a foe
 * that never saw it coming hardly makes a sound, whatever it was done with.
 */
export function blowLoudness(weapon: Pick<Item, 'templateId'> | null | undefined, quietKill: boolean, hero?: Hero): number {
  const worn = hero ? gearStat(hero, 'noise') : 0; // Hushed, Clamour Pact
  if (quietKill) return Math.max(1, LOUDNESS.quietKill + worn);
  const base = weaponPoise(weapon) >= 2 ? LOUDNESS.heavyWeapon : !weapon || weaponFamily(weapon) === 'dagger' ? LOUDNESS.lightWeapon : LOUDNESS.weapon;
  return Math.max(2, base + worn);
}

/** A foe weakened to this grade hits a quarter less hard. Weaker grades (a bright torch, fear) only show it is shaken. */
export const SAPPED = 2;

/** How far a zap is heard: thunder, fire and force carry; frost, thorns and whispers don't. */
export function zapLoudness(effect: string): number {
  if (/fireblast|lightning|blast_wave|disintegration/.test(effect)) return LOUDNESS.loudSpell;
  if (effect === 'wand_hush') return 1;
  if (/frost|regrowth|corruption|warding|bow|tides/.test(effect)) return LOUDNESS.quietSpell;
  return LOUDNESS.spell;
}

/** Poise a foe needs to absorb before a wind-up breaks: bigger foes are harder to rock. Bosses never break. */
export function windupPoiseThreshold(enemy: Pick<Enemy, 'maxHp'>): number {
  return enemy.maxHp >= 30 ? 4 : 3;
}

/** Does this blow break the foe's wind-up? Only a landed full hit with enough poise, on a foe that is winding up. */
export function poiseBreaksWindup(weapon: Pick<Item, 'templateId'> | null | undefined, enemy: Pick<Enemy, 'maxHp' | 'isBoss' | 'windup'>): boolean {
  if (!enemy.windup || enemy.isBoss) return false;
  const poise = weaponPoise(weapon);
  return poise > 0 && poise >= windupPoiseThreshold(enemy);
}

/** A roll that misses but lands within this share of the defence roll grazes instead of whiffing. */
export const GRAZE_BAND = 0.8;
/** A graze deals this share of the rolled damage. */
export const GRAZE_SHARE = 0.35;

/**
 * Fraction of excess overkill damage carried onto an adjacent foe for heavy sweeping weapons.
 * Axes cleave 50%, maces/hammers/heavy weapons (delayMod >= 1.2) cleave 40%; lighter weapons do not cleave.
 */
export function cleaveRatio(weapon: Item | null | undefined): number {
  if (!weapon || weapon.category !== 'weapon') return 0;
  const fam = weaponFamily(weapon);
  if (fam === 'axe') return 0.5;
  if (fam === 'mace' || (weapon.delayMod ?? 1) >= 1.2) return 0.4;
  return 0;
}

/** Shared hit roll: 'hit', 'graze' (near miss) or 'miss'. Consumes exactly the two rolls the old check did. */
export function rollHit(rng: SeededRNG, acc: number, def: number): 'hit' | 'graze' | 'miss' {
  const a = rng.float(0, acc);
  const d = rng.float(0, def);
  if (a >= d) return 'hit';
  return a >= d * GRAZE_BAND ? 'graze' : 'miss';
}

export function willSurpriseAttack(floor: DungeonFloor, hero: Hero, enemy: Enemy): boolean {
  const heroCell = getTile(floor, hero.x, hero.y);
  const enemyCell = getTile(floor, enemy.x, enemy.y);
  const shadowMelded = effectiveStance(hero) === 'doused' && !isLit(floor, hero.x, hero.y) && !hasStatus(hero.statuses, 'burning');
  return (
    enemy.aiState === 'sleeping' ||
    !enemy.alerted ||
    Boolean((hero.sneaking || shadowMelded) && enemy.aiState !== 'hunting') ||
    hasStatus(hero.statuses, 'invisibility') ||
    enemyCell?.type === TileType.DoorOpen ||
    heroCell?.type === TileType.HighGrass
  );
}

export function getEffectiveStrength(hero: Hero): number {
  let str = hero.strength;
  const mightRing = wornRing(hero, 'ring_might');
  if (mightRing) {
    str += 1 + mightRing.level;
  }
  if (hasStatus(hero.statuses, 'weakness')) {
    str = Math.max(6, str - 2);
  }
  return str;
}

export function getHeroAttackDelay(hero: Hero): number {
  const weapon = hero.equipment.weapon;
  let delay = weapon?.delayMod ?? 1.0;
  const effStr = getEffectiveStrength(hero);
  if (weapon) {
    const req = getItemStrengthReq(weapon);
    if (effStr < req) {
      // Heavy weapon penalty (rule)
      delay *= Math.pow(1.2, req - effStr);
    }
  }
  const furorRing = wornRing(hero, 'ring_furor');
  if (furorRing) {
    delay /= 1 + 0.15 * (furorRing.level + 1);
  }
  if (hasStatus(hero.statuses, 'slow')) delay *= 1.35;
  return Math.max(0.25, delay);
}

export function getHeroMoveDelay(hero: Hero): number {
  let speed = 1.0;
  const hasteRing = wornRing(hero, 'ring_haste');
  if (hasteRing) {
    speed *= 1 + 0.2 * (hasteRing.level + 1);
  }
  if (hero.equipment.armor) {
    const req = getItemStrengthReq(hero.equipment.armor);
    const effStr = getEffectiveStrength(hero);
    if (effStr < req) {
      speed /= Math.pow(1.2, req - effStr);
    }
  }
  if (hero.equipment.armor?.glyph === 'swiftness') {
    speed *= 1.2;
  }
  if (hero.subclass === 'freerunner') speed *= 1.35;
  speed *= relicSpeedMult(hero) * artifactSpeedMult(hero) * gearStat(hero, 'speed'); // round 2: Quicksilver, Anchor Stone; Colossus Governor
  if (hasEdge(hero.equipment.armor, 'swift')) speed *= 1.1; // round 2 upgrade edge
  if (hasStatus(hero.statuses, 'haste')) speed *= 3.0;
  if (hasStatus(hero.statuses, 'crippled')) speed *= 0.5;
  if (hasStatus(hero.statuses, 'slow')) speed *= 0.65;
  let delay = Math.max(0.2, 1.0 / speed);
  if (hero.sneaking) {
    const sneakPenalty =
      hero.heroClass === 'rogue' || hero.subclass === 'assassin' || hero.subclass === 'freerunner' ? 1.05 : 1.35;
    delay *= sneakPenalty;
  }
  return delay;
}

/**
 * Exact hit probability (%) for UI Combat Readability (#2582 item 9).
 * Matches resolveHeroAttack's Uniform(0, acc) >= Uniform(0, def) roll.
 */
/**
 * The Thornwood (spirit) bow's damage range at a hero level: endless arrows that never miss, so it scales gently. From
 * level 13 it grows faster, to keep pace with the tougher foes of floors 11 on (lateFoes.ts).
 */
export function spiritBowRange(level: number): { min: number; max: number } {
  const late = Math.floor(Math.max(0, level - 12) * 0.5);
  return { min: 2 + Math.floor(level / 3) + late, max: 6 + Math.floor(level / 2) + late };
}

/** The Ember Psalter's Guiding Light bolt at a hero level (it never misses and recharges, so it scales gently). */
export function psalterRange(level: number): { min: number; max: number } {
  return { min: 2 + Math.floor(level * 0.75), max: 5 + level };
}

export function computeHitChance(
  floor: DungeonFloor,
  hero: Hero,
  enemy: Enemy,
  thrownItem?: Item
): { percent: number; surprise: boolean } {
  const surprise = willSurpriseAttack(floor, hero, enemy);
  if (surprise) return { percent: 100, surprise: true };
  const weapon = thrownItem ?? hero.equipment.weapon;
  const effStr = getEffectiveStrength(hero);
  const keenEye = hero.talents['keen_eye'] ?? 0;
  let acc = (hero.attackSkill + keenEye * 2) * (weapon?.accuracyMod ?? 1.0);
  const accuracyRing = wornRing(hero, 'ring_accuracy');
  if (accuracyRing) {
    acc *= 1 + 0.18 * (accuracyRing.level + 1);
  }
  const sharpshootingRing = wornRing(hero, 'ring_sharpshooting');
  if (thrownItem && sharpshootingRing) {
    acc *= 1 + 0.15 * (sharpshootingRing.level + 1);
  }
  if (weapon) {
    const req = getItemStrengthReq(weapon);
    if (effStr < req) {
      acc /= Math.pow(1.5, req - effStr);
    }
  }
  if (isGuttering(hero)) acc *= GUTTER_ACC;
  acc *= accuracyMultFor(hero, effectiveStance(hero) === 'bright') * gearStat(hero, 'accuracy', { floor });
  const def = Math.max(0.01, enemy.defenseSkill * footing(floor, enemy.x, enemy.y));
  const prob = acc >= def ? 1 - def / (2 * acc) : acc / (2 * def);
  return { percent: Math.max(5, Math.min(99, Math.round(prob * 100))), surprise: false };
}

/**
 * Hero melee (or thrown weapon) attack against an enemy.
 */
function chebyshevDist(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
}

/** Gale Fletching: a ranged or surprise crit gives back a mantle charge and a burst of speed. */
export function galeFletching(hero: Hero): void {
  if (!hasRelic(hero, 'gale_fletching')) return;
  const cloak = hero.inventory.find((it) => it.templateId === 'cloak_of_shadows');
  if (cloak && (cloak.charges ?? 0) < (cloak.maxCharges ?? 0)) cloak.charges = (cloak.charges ?? 0) + 1;
  applyStatus(hero.statuses, 'haste', 2, 1, 'Gale Fletching');
}

export function resolveHeroAttack(
  hero: Hero,
  enemy: Enemy,
  rng: SeededRNG,
  /** `floor`: PvE callers pass it so position-based legendaries (Brinkdancer, Stormglass) can read the room. */
  opts: { surprise: boolean; thrownItem?: Item; noGraze?: boolean; floor?: DungeonFloor; pvp?: boolean }
): AttackOutcome {
  // Attacking breaks invisibility
  removeStatus(hero.statuses, 'invisibility');

  const weapon = opts.thrownItem ?? hero.equipment.weapon;
  const effStr = getEffectiveStrength(hero);
  const keenEye = hero.talents['keen_eye'] ?? 0;
  let acc = (hero.attackSkill + keenEye * 2) * (weapon?.accuracyMod ?? 1.0);
  const accuracyRing = wornRing(hero, 'ring_accuracy');
  if (accuracyRing) {
    acc *= 1 + 0.18 * (accuracyRing.level + 1);
  }
  const sharpshootingRing = wornRing(hero, 'ring_sharpshooting');
  if (opts.thrownItem && sharpshootingRing) {
    acc *= 1 + 0.15 * (sharpshootingRing.level + 1);
  }
  if (weapon) {
    const req = getItemStrengthReq(weapon);
    if (effStr < req) {
      acc /= Math.pow(1.5, req - effStr);
    }
  }

  if (isGuttering(hero)) acc *= GUTTER_ACC; // phase 2: fighting blind with a dead torch
  acc *= accuracyMultFor(hero, effectiveStance(hero) === 'bright'); // phase 3 path talents
  acc *= relicAccuracyMult(hero); // round 2: Heavy Heart
  if (hero.subclass === 'berserker' && hero.hp < hero.maxHp * 0.5) acc *= 1.15;
  if (opts.thrownItem && hero.subclass === 'freerunner') acc *= 1.15;
  if (!opts.thrownItem && hasEdge(weapon, 'keen')) acc *= 1.15; // round 2 upgrade edges
  else if (!opts.thrownItem && hasEdge(weapon, 'vicious')) acc *= 1.1;
  // what worn gear knows about this blow; matches only see the properties they have always had
  const classic = Boolean(opts.noGraze || opts.pvp);
  const moment: GearMoment = { floor: opts.floor, foe: enemy, surprise: opts.surprise, classic };
  acc *= gearStat(hero, 'accuracy', moment);
  const ailments = enemy.statuses.length;
  let def = enemy.defenseSkill * footing(opts.floor, enemy.x, enemy.y);
  if (opts.floor && inSteam(opts.floor, enemy.x, enemy.y)) def *= 1.25;
  let roll = opts.surprise ? 'hit' : rollHit(rng, acc, def);
  if (roll === 'graze' && opts.noGraze) roll = 'miss'; // PvP duels keep their own tuning
  if (roll === 'graze' && hasRelic(hero, 'iron_boot')) roll = 'miss'; // round 2: Iron Boot never grazes
  if (roll === 'miss') {
    return { hit: false, surprise: opts.surprise, crit: false, damage: 0, blockedByShield: 0 };
  }
  const graze = roll === 'graze';

  let minD = 1;
  let maxD = Math.max(4, effStr - 6);
  if (weapon) {
    const range = getWeaponDamageRange(weapon);
    minD = range.min;
    maxD = range.max;
    const req = getItemStrengthReq(weapon);
    if (effStr > req) {
      maxD += effStr - req; // excess strength bonus
    }
  }

  // Dagger/Dirk/Throwing Knife surprise attack bonus
  const isAssassinBlade =
    weapon &&
    (/^(dagger|dirk)(_|$)/.test(weapon.templateId) || weapon.templateId === 'throwing_knife');
  let raw = opts.surprise && isAssassinBlade
    ? rng.normalInt(Math.round((minD + maxD) * 0.65), maxD + 2)
    : rng.normalInt(minD, maxD);

  // Talent & subclass bonuses
  // surprise-strike talents: warrior +1, rogue +2 per rank (other classes' arms talents power their own tools)
  const lethal = ownTalent(hero, 'warrior', 'arms_mastery') + ownTalent(hero, 'rogue', 'arms_mastery') * 2;
  if (lethal > 0 && opts.surprise) raw += lethal;
  if (hero.subclass === 'berserker' && hero.rage > 0) {
    raw = Math.round(raw * (1 + Math.min(0.45, hero.rage * 0.015)));
  }
  if (hero.subclass === 'gladiator' && hero.comboCount > 0) {
    raw += Math.min(8, hero.comboCount);
  }
  if (hero.subclass === 'assassin' && opts.surprise && hasStatus(hero.statuses, 'invisibility')) {
    raw = Math.round(raw * 1.45);
  }
  if (hero.subclass === 'battlemage' && weapon?.templateId === 'mages_staff') {
    raw += 2 + weapon.level;
  }
  if (hero.subclass === 'paladin') {
    raw += 4;
    if (enemy.isElite || enemy.isBoss || /skeleton|ghoul|shade|succubus/i.test(enemy.kind)) {
      raw = Math.round(raw * 1.2);
    }
  }
  if (!opts.thrownItem && !classic) raw = Math.round(raw * sigilMight(hero)) + radiantBlow(hero); // aegis.ts
  if (hero.subclass === 'warlock') {
    const debuffs = enemy.statuses.filter((s) =>
      ['burning', 'poison', 'bleeding', 'slow', 'weakness', 'vulnerable', 'corrosion', 'rooted', 'paralysis'].includes(s.kind)
    ).length;
    if (debuffs >= 2) raw = Math.round(raw * 1.25);
  }
  if (opts.thrownItem && hero.subclass === 'freerunner') {
    raw = Math.round(raw * 1.25);
  }
  if (opts.thrownItem && sharpshootingRing) {
    raw += 2 + sharpshootingRing.level * 2;
  }
  const activeSynergies = getActiveSynergiesForHero(hero);
  let rangedCrit = false;
  if (opts.surprise && activeSynergies.some((s) => s.id === 'phantom_striker')) {
    raw = Math.round(raw * 1.25);
  }
  if (opts.thrownItem && activeSynergies.some((s) => s.id === 'deadeye_volley') && rng.chance(0.25)) {
    raw = Math.round(raw * 1.4);
    rangedCrit = true;
  }
  if (!opts.thrownItem && activeSynergies.some((s) => s.id === 'frostbite_execution') && (hasStatus(enemy.statuses, 'slow') || hasStatus(enemy.statuses, 'rooted'))) {
    raw = Math.round(raw * 1.3);
  }
  if (!opts.thrownItem && activeSynergies.some((s) => s.id === 'ember_monk')) {
    raw += 2;
  }
  if (activeSynergies.some((s) => s.id === 'cursed_pact')) {
    raw = Math.round(raw * 1.15);
  }
  if (activeSynergies.some((s) => s.id === 'torch_warden')) {
    raw += 2;
  }
  // Phase 2: a blow out of the dark (doused torch) lands harder
  if (opts.surprise && effectiveStance(hero) === 'doused') raw = Math.round(raw * (has(hero, 'rogue_from_dark') ? 1.5 : DARK_SURPRISE_MULT));
  // Gloam Ring: with your own flame out, every blow is heavier (PvE only)
  const gloam = wornRing(hero, 'ring_gloam');
  if (gloam && !opts.pvp && !opts.noGraze && effectiveStance(hero) === 'doused') raw = Math.round(raw * (1.15 + 0.05 * gloam.level));
  // Phase 3 path talents
  if (opts.thrownItem && has(hero, 'rogue_flick')) raw += 3;
  const enemyBurning = hasStatus(enemy.statuses, 'burning');
  if (enemyBurning && has(hero, 'mage_pyre')) raw += 3;
  if (enemyBurning && has(hero, 'ks_wildfire')) raw = Math.round(raw * 1.3);
  if (LIGHT_SHY.has(enemy.kind) && has(hero, 'cler_radiance') && effectiveStance(hero) === 'bright') raw = Math.round(raw * 1.25);
  // Level-18 Class Keystones (TW-807): Sunlit Pyre, Serrated Edge
  if (!opts.noGraze && !opts.pvp && inPyreLight(hero, opts.floor, enemy)) {
    raw = Math.round(raw * PYRE_MULT);
  }
  if (!opts.noGraze && !opts.pvp && opts.thrownItem && has(hero, 'ks_serrated_edge')) {
    applyStatus(enemy.statuses, 'bleeding', 3, 2, 'Serrated Edge');
  }
  // Hunger: a starving hero's blows land softer
  if (isStarving(hero)) raw = Math.max(1, Math.round(raw * STARVING_DAMAGE));
  // Boss recovery window counterattack bonus!
  if ((enemy.recoveryTurns ?? 0) > 0) {
    raw = Math.round(raw * 1.25);
  }

  // Enemy damage reduction (+ a crab's shell, round 2)
  // TODO #8: a sundered foe has no armour plates left, and every blow bites 20% deeper
  const sundered = !opts.pvp && !opts.noGraze && hasStatus(enemy.statuses, 'sundered'); // PvE only: matches and PvP keep their tuning
  const shell = getStatus(enemy.statuses, 'barkskin');
  const pierce = hero.equipment.weapon?.templateId === 'weapon_riveters_pike' ? 2 : 0; // it finds the rivet line
  const enemyDr = sundered ? 0 : Math.max(0, enemy.dr - pierce) + (shell ? Math.round(shell.power) : 0);
  if (sundered) raw = Math.round(raw * 1.2);
  const drRoll = enemyDr > 0 ? rng.int(shell ? Math.round(shell.power) : 0, enemyDr) : 0;
  // round 2 & synergy relics: Glass Lantern, Bloodied Crown, Opening Gambit, Vigilant Shroud
  raw = Math.round(raw * relicDamageMult(hero, effectiveStance(hero), !enemy.touched));
  if (!opts.noGraze && !opts.pvp && hasRelic(hero, 'shadow_warden') && (effectiveStance(hero) === 'doused' || hasStatus(hero.statuses, 'invisibility')) && opts.surprise) {
    applyStatus(enemy.statuses, 'vulnerable', 2, 1, 'Vigilant Shroud');
  }
  // legendary artifacts: Gloamreaver (the dark), Brinkdancer (surrounded); PvP keeps its tuning
  if (!opts.noGraze && !opts.pvp) raw = Math.round(raw * artifactDamageMult(hero, effectiveStance(hero), chebyshevDist(hero, enemy), adjacentHostiles(opts.floor, hero.x, hero.y)));
  enemy.touched = true;
  // round 2 weapon family traits (PvE only)
  if (!opts.thrownItem && !opts.noGraze) {
    const fam = weaponFamily(hero.equipment.weapon);
    const shelled = hasStatus(enemy.statuses, 'barkskin') || (enemy.shield ?? 0) > 0;
    if (fam === 'spear' && (enemy.windup || enemy.pumpedUp > 0)) raw = Math.round(raw * 1.2);
    else if (fam === 'axe' && shelled) {
      raw = Math.round(raw * 1.2);
      removeStatus(enemy.statuses, 'barkskin');
    } else if (fam === 'mace' && (hasStatus(enemy.statuses, 'paralysis') || (enemy.recoveryTurns ?? 0) > 0)) raw = Math.round(raw * 1.2);
    else if (fam === 'sword' && hero.riposte) raw = Math.round(raw * 1.2);
  }
  if (!opts.thrownItem) hero.riposte = false;
  // Mirror Shackle: non-Moment strikes deal 10% less (Weapon Art Moments get +25% in heroActions)
  if (!opts.noGraze && !opts.pvp && hasRelic(hero, 'mirror_shackle')) raw = Math.round(raw * 0.9);
  const infMoment = infusionRank(hero, 'infuse_moment');
  if (infMoment > 0 && opts.surprise) raw = Math.round(raw * (1 + 0.1 * infMoment));
  // worn properties, then one critical roll for all of them together
  let gearCrit = false;
  if (!opts.thrownItem) {
    raw = Math.round(raw * gearStat(hero, 'damage', moment));
    const critChance = gearStat(hero, 'crit', moment);
    if (critChance > 0 && rng.chance(critChance)) {
      raw = Math.round(raw * (CRIT_MULT + gearStat(hero, 'critBonus', moment) + 0.1 * infMoment));
      gearCrit = true;
    }
  }
  const famForShatter = weaponFamily(weapon);
  const isHeavyImpact = !opts.thrownItem && (famForShatter === 'mace' || famForShatter === 'axe');
  const shatter = shatterImpact(enemy, isHeavyImpact);
  if (shatter.mult > 1) {
    raw = Math.round(raw * shatter.mult);
  }
  let finalDmg = Math.max(0, raw - drRoll);

  // Slime heavy-hit cap (classic mechanic: slimes resist huge single hits)
  if (enemy.kind === 'slime' && finalDmg > 5) {
    finalDmg = Math.round(5 + (finalDmg - 5) * 0.4);
  }

  if (hasStatus(enemy.statuses, 'vulnerable')) {
    finalDmg = Math.round(finalDmg * 1.33);
  }

  // TODO #1: heavy weapons carry poise; a full hit that meets the foe's threshold breaks its wind-up
  let windupBroken = false;
  if (!opts.thrownItem && poiseBreaksWindup(weapon, enemy)) {
    enemy.windup = undefined;
    windupBroken = true;
  }

  let note: string | undefined;
  // TODO #8: a mace's blunt blow that lands sunders the foe's armour plates for the next few turns
  if (!opts.thrownItem && !opts.pvp && !opts.noGraze && weaponFamily(hero.equipment.weapon) === 'mace') applyStatus(enemy.statuses, 'sundered', 3, 1, hero.equipment.weapon?.name ?? 'mace');
  let vampiricHeal = 0;
  let shockArc = false;
  if (graze) {
    return { hit: true, graze: true, surprise: false, crit: false, damage: Math.max(1, Math.round(finalDmg * GRAZE_SHARE)), blockedByShield: 0, note: 'graze' };
  }
  // Phase 3: Kindler sets foes alight from a bright torch; Opening Cut makes surprise hits bleed
  if (has(hero, 'mage_kindler') && effectiveStance(hero) === 'bright' && rng.chance(0.15)) {
    applyStatus(enemy.statuses, 'burning', 4, 2, 'kindler');
    note = 'ignited';
  }
  if (opts.surprise && has(hero, 'rogue_opening_cut')) {
    applyStatus(enemy.statuses, 'bleeding', 4, 2, 'opening cut');
    note = note ?? 'bleeding';
  }
  // round 2: Sundering edge
  if (!opts.thrownItem && hasEdge(weapon, 'sundering') && rng.chance(0.2)) {
    applyStatus(enemy.statuses, 'vulnerable', 2, 1, 'sundering');
    note = note ?? 'sundered';
  }
  // round 2: Ember Tongue (melee)
  if (!note && !opts.thrownItem && hasRelic(hero, 'ember_tongue') && rng.chance(0.25)) {
    applyStatus(enemy.statuses, 'burning', 4, 2, 'ember tongue');
    note = 'ignited';
  }
  // Weapon enchantments
  if (note) {
    // a path talent already marked the blow
  } else if (weapon?.enchant === 'blazing' && rng.chance(0.35)) {
    applyStatus(enemy.statuses, 'burning', 4, 2, 'blazing');
    note = 'ignited';
  } else if (weapon?.enchant === 'chilling' && rng.chance(0.35)) {
    applyStatus(enemy.statuses, 'slow', 4, 1, 'chilling');
    note = 'chilled';
  } else if (weapon?.enchant === 'venomous' && rng.chance(0.35)) {
    applyStatus(enemy.statuses, 'poison', 5, 2, 'venomous');
    note = 'poisoned';
  } else if (weapon?.enchant === 'vampiric' && rng.chance(0.45)) {
    vampiricHeal = Math.max(1, Math.round(finalDmg * 0.3));
    note = `vampiric +${vampiricHeal}`;
  } else if (weapon?.enchant === 'shocking' && rng.chance(0.45)) {
    shockArc = true;
    note = 'shocking';
  }
  // #52: Elemental rune socketed into weapon (25% proc chance, independent of weapon enchant)
  if (!opts.thrownItem && weapon?.socketedRune && rng.chance(0.25)) {
    if (weapon.socketedRune === 'ember') {
      applyStatus(enemy.statuses, 'burning', 3, 2, 'ember rune');
      note = note ?? 'ember rune';
    } else if (weapon.socketedRune === 'frost') {
      applyStatus(enemy.statuses, 'slow', 3, 1, 'frost rune');
      note = note ?? 'frost rune';
    } else if (weapon.socketedRune === 'venom') {
      applyStatus(enemy.statuses, 'poison', 4, 2, 'venom rune');
      note = note ?? 'venom rune';
    } else if (weapon.socketedRune === 'storm') {
      shockArc = true;
      note = note ?? 'storm rune';
    }
  }
  // Stormglass Phial: standing in water, every melee hit jolts the pool
  if (!shockArc && !opts.thrownItem && !opts.noGraze && !opts.pvp && stormglassJolts(hero, opts.floor, TileType.Water)) {
    shockArc = true;
    note = note ?? 'stormglass';
  }

  // Bloodsong, Leech Pact: every hit heals a share of the damage
  const life = opts.thrownItem ? 0 : gearStat(hero, 'life', moment);
  if (life > 0 && finalDmg > 0) {
    const heal = Math.max(1, Math.round(finalDmg * life * gearStat(hero, 'mend', { classic })));
    vampiricHeal += heal;
    if (!note) note = `drained +${heal}`;
  }
  if (gearCrit && !note) note = 'critical';
  const crit = (opts.surprise && Boolean(isAssassinBlade)) || rangedCrit || gearCrit;
  if (!opts.noGraze && !opts.pvp && (crit || opts.surprise)) galeFletching(hero);
  return {
    hit: true,
    surprise: opts.surprise,
    crit,
    damage: Math.max(1, finalDmg),
    blockedByShield: 0,
    vampiricHeal,
    shockArc,
    note,
    ...(windupBroken ? { windupBroken } : {}),
    ...(enemy.statuses.length > ailments ? { afflicted: true } : {}),
  };
}

/**
 * Enemy attack against the hero (includes Vanguard Aegis Sigil shield & armor DR).
 */
/** The most of a hero's max health one blow from a guardian can take (runs only; matches keep their tuning). */
export const GUARDIAN_ARMOR_LIMIT = 0.6;
export const GUARDIAN_BLOW = { marked: 0.55, plain: 0.35 };

export function resolveEnemyAttack(
  enemy: Enemy,
  hero: Hero,
  rng: SeededRNG,
  opts: { isPumpSmash?: boolean; dmgMult?: number; floor?: DungeonFloor; noGraze?: boolean } = {}
): AttackOutcome {
  const isSmash = Boolean(opts.isPumpSmash);
  let acc = isSmash ? enemy.attackSkill * 2.5 : enemy.attackSkill;
  // Round 2: a shaman's drum
  if (hasStatus(enemy.statuses, 'rallied')) acc *= 1.25;
  // Phase 2: light-shy foes flinch from a bright torch and thrive against a doused one
  if (LIGHT_SHY.has(enemy.kind) && !opts.noGraze /* competitive matches keep their tuning */) {
    const st = effectiveStance(hero);
    if (st === 'bright') acc *= SHY_ACC_BRIGHT;
    else if (st === 'doused') acc *= SHY_ACC_DARK;
  }
  const shadowStep = hero.talents['shadow_step'] ?? 0;
  let def = hero.defenseSkill + shadowStep * 2 + (hero.subclass === 'freerunner' ? 3 : 0) + (hero.subclass === 'gladiator' && hero.comboCount >= 3 ? 2 : 0);
  const evasionRing = wornRing(hero, 'ring_evasion');
  if (evasionRing) {
    def *= 1 + 0.15 * (evasionRing.level + 1);
  }
  def *= relicDodgeMult(hero, effectiveStance(hero)) * footing(opts.floor, hero.x, hero.y); // round 2: Moth Wing
  const moment: GearMoment = {
    floor: opts.floor,
    foe: enemy,
    heavyBlow: isSmash || Boolean(enemy.isElite || enemy.isBoss),
    fromAfar: chebyshevDist(enemy, hero) > 1,
    classic: opts.noGraze,
  };
  def *= gearStat(hero, 'dodge', moment);
  const enemySynergies = getActiveSynergiesForHero(hero);
  if (enemySynergies.some((s) => s.id === 'ember_monk') || enemySynergies.some((s) => s.id === 'aegis_reflector')) {
    def *= 1.12;
  }
  if (getArmorTrait(hero.equipment.armor) === 'evasive' && opts.floor) {
    // +1 evasion per open tile around the hero (#2585 item 7): strong in rooms, weak in corridors
    const f = opts.floor;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const t = f.tiles[(hero.y + dy) * f.width + hero.x + dx];
        if (t && !isSolid(t.type) && !f.enemies.some((e) => e.hp > 0 && e.x === hero.x + dx && e.y === hero.y + dy)) def += 1;
      }
    }
  }
  if (hero.equipment.armor) {
    const req = getItemStrengthReq(hero.equipment.armor);
    const effStr = getEffectiveStrength(hero);
    if (effStr < req) {
      def /= Math.pow(1.4, req - effStr);
    }
  }
  // Phase 3 path talents: Nimble, Poise, Gloomborn
  {
    const adj = opts.floor
      ? opts.floor.enemies.filter((e) => e.hp > 0 && !e.isAlly && Math.max(Math.abs(e.x - hero.x), Math.abs(e.y - hero.y)) <= 1).length
      : 1;
    const b = dodgeBonusFor(hero, effectiveStance(hero), adj);
    def = (def + b.flat) * b.mult;
  }
  if (opts.floor && inSteam(opts.floor, hero.x, hero.y)) {
    def *= 1.25;
  }

  let roll = isSmash ? 'hit' : rollHit(rng, acc, def);
  if (roll === 'graze' && opts.noGraze) roll = 'miss';
  // Phase 3: near misses that never land: Unbroken (while the sigil holds), Frostbind (slowed foes), Riposte
  if (roll === 'graze' && !opts.noGraze) {
    if ((has(hero, 'war_unbroken') && hero.maxShield > 0 && hero.shield >= hero.maxShield) || (has(hero, 'mage_frostbind') && hasStatus(enemy.statuses, 'slow'))) roll = 'miss';
    else if (has(hero, 'duel_riposte')) {
      hero.shield += 2;
      return { hit: false, surprise: false, crit: false, damage: 0, blockedByShield: 0, note: 'riposte' };
    }
  }
  // round 2 Riposte: a sword-bearer who is cleanly missed hits back harder next time (PvE)
  if (roll === 'miss' && !opts.noGraze && weaponFamily(hero.equipment.weapon) === 'sword') hero.riposte = true;
  // Level-18 Bladedancer keystone: Counter Cadence grants Combo & half Weapon Art charge on clean dodge
  if (roll === 'miss' && !opts.noGraze && has(hero, 'ks_counter_cadence')) {
    hero.comboCount = (hero.comboCount ?? 0) + 1;
    if (hero.weaponCharges < hero.maxWeaponCharges) {
      if (hero.artHalfCharge) {
        hero.artHalfCharge = false;
        hero.weaponCharges += 1;
      } else {
        hero.artHalfCharge = true;
      }
    }
  }
  if (roll === 'miss') {
    return { hit: false, surprise: false, crit: false, damage: 0, blockedByShield: 0 };
  }
  const graze = roll === 'graze';

  let raw = rng.normalInt(enemy.minDmg, enemy.maxDmg);
  if (isSmash) {
    raw = rng.normalInt(Math.round(enemy.minDmg * 2.0), Math.round(enemy.maxDmg * 2.0));
  }
  if (opts.dmgMult && opts.dmgMult !== 1) {
    raw = Math.max(1, Math.round(raw * opts.dmgMult));
  }

  // Armor DR + Barkskin
  let minDr = 0;
  let maxDr = 0;
  if (hero.equipment.armor) {
    const r = getArmorDrRange(hero.equipment.armor);
    minDr = r.min;
    maxDr = r.max;
  }
  const bark = getStatus(hero.statuses, 'barkskin');
  if (bark) {
    maxDr += Math.round(bark.power);
  }
  if (has(hero, 'hunt_thick_hide')) {
    minDr += 1;
    maxDr += 1;
  }
  const vigor = infusionRank(hero, 'infuse_vigor') + (opts.noGraze ? 0 : getStatus(hero.statuses, 'barkskin')?.power ?? 0);
  minDr += relicArmor(hero) + (hasEdge(hero.equipment.armor, 'tempered') ? 1 : 0) + vigor; // round 2: Heavy Heart, Tempered, Abyssal Vigor
  maxDr += relicArmor(hero) + (hasEdge(hero.equipment.armor, 'tempered') ? 1 : 0) + vigor;
  if (!opts.noGraze) {
    // legendary artifacts that cost armor (Stormglass, Brinkdancer); never below zero
    minDr = Math.max(0, minDr + artifactArmor(hero));
    maxDr = Math.max(0, maxDr + artifactArmor(hero));
  } else {
    minDr = Math.max(0, minDr);
    maxDr = Math.max(0, maxDr);
  }
  let drRoll = maxDr > 0 ? rng.int(minDr, maxDr) : 0;
  // armour turns only part of a guardian's blow, or late-game plate would make its plain attacks nothing
  if (enemy.isBoss && !opts.noGraze) drRoll = Math.min(drRoll, Math.floor(raw * GUARDIAN_ARMOR_LIMIT));
  // and only part of an ordinary foe's, on the floors where it used to turn nearly all of it
  else if (opts.floor && !opts.noGraze) drRoll = Math.min(drRoll, Math.floor(raw * (1 - foeThrough(opts.floor, enemy))));
  if (!opts.noGraze && (getStatus(enemy.statuses, 'weakness')?.power ?? 0) >= SAPPED) raw = Math.round(raw * 0.75);
  let dmg = Math.max(0, raw - drRoll);

  if (hasStatus(hero.statuses, 'vulnerable')) {
    dmg = Math.round(dmg * 1.33);
  }
  dmg = Math.round(dmg * relicTakenMult(hero, effectiveStance(hero))); // round 2: Moth Wing
  if (graze) dmg = hasEdge(hero.equipment.armor, 'warded') ? 0 : Math.round(dmg * GRAZE_SHARE); // round 2: Warded
  // worn properties
  const armor = hero.equipment.armor;
  if (dmg > 0) {
    const phase = graze ? 0 : gearStat(hero, 'phase', moment);
    if (phase > 0 && rng.chance(phase)) {
      return { hit: false, surprise: false, crit: false, damage: 0, blockedByShield: 0, note: 'wraithweave' };
    }
    dmg = Math.round(dmg * gearStat(hero, 'taken', moment));
    const flat = gearStat(hero, 'flatTaken', moment);
    // half the blow always gets through (matches: at least 1), or many small foes could never hurt a Bulwark
    if (flat) dmg = Math.max(moment.classic ? 1 : Math.ceil(dmg / 2), dmg + flat);
  }

  // #2593: a braced hero meets a blow from the front
  let braced = false;
  if (!graze && dmg > 0) {
    const b = spendBrace(hero, enemy.x, enemy.y, dmg);
    dmg = b.damage;
    braced = b.spent;
  }

  // a guardian never ends a fight in one blow: a marked attack takes at most this share of max health, a plain one less
  if (enemy.isBoss && !opts.noGraze) dmg = Math.min(dmg, Math.ceil(hero.maxHp * (isSmash ? GUARDIAN_BLOW.marked : GUARDIAN_BLOW.plain)));

  // Colossus Governor: once per floor, a blow that would leave you under a quarter of your health is halved
  let governed = false;
  if (!opts.noGraze && opts.floor) {
    const ward = governorWard(hero, dmg, opts.floor.depth);
    if (ward.fired) {
      dmg = ward.dmg;
      applyStatus(hero.statuses, 'shielding', 3, 2, 'governor');
      governed = true;
    }
  }
  // Absorb with Vanguard Aegis Sigil shield first
  let blockedByShield = 0;
  if (hero.shield > 0 && dmg > 0) {
    blockedByShield = Math.min(hero.shield, dmg);
    hero.shield -= blockedByShield;
    dmg -= blockedByShield;
  }

  // Undying armour: once per floor, a killing blow leaves the wearer at 1 health
  let undying = false;
  if (dmg >= hero.hp && hero.hp > 1 && opts.floor && gearStat(hero, 'deathward', moment) > 0 && hero.undyingFloor !== opts.floor.depth) {
    hero.undyingFloor = opts.floor.depth;
    dmg = hero.hp - 1;
    undying = true;
  }

  // Armor Glyph of Viscosity: defers 30% of heavy hits into a 3-turn trickle
  let viscous = false;
  if (!graze && !undying && armor?.glyph === 'viscosity' && dmg >= 4) {
    const deferred = Math.max(1, Math.floor(dmg * 0.3));
    dmg -= deferred;
    const perTurn = Math.max(1, Math.round(deferred / 3));
    applyStatus(hero.statuses, 'bleeding', 3, perTurn, 'viscosity');
    viscous = true;
  }

  if (graze) return { hit: true, graze: true, surprise: false, crit: false, damage: dmg, blockedByShield, note: undying ? 'undying' : 'graze' };

  let note: string | undefined = undying ? 'undying' : governed ? 'governor' : viscous ? 'viscosity' : braced ? 'braced' : undefined;
  // Enemy on-hit special effects
  if (enemy.kind === 'albino_rat' && rng.chance(0.5)) {
    applyStatus(hero.statuses, 'bleeding', 4, 2, enemy.name);
    note = 'bleeding';
  } else if ((enemy.kind === 'slime' || enemy.kind === 'mire_sovereign') && rng.chance(enemy.kind === 'mire_sovereign' ? 0.55 : 0.35)) {
    applyStatus(hero.statuses, 'corrosion', 10, 1, enemy.name);
    note = 'clinging acid';
  }

  // Phase 3 Wildfire: in a bright torch's light, a foe that strikes you up close may catch fire
  if (
    has(hero, 'ks_wildfire') && !opts.noGraze && effectiveStance(hero) === 'bright' &&
    Math.max(Math.abs(enemy.x - hero.x), Math.abs(enemy.y - hero.y)) <= 1 && rng.chance(0.2)
  ) {
    applyStatus(enemy.statuses, 'burning', 4, 2, 'wildfire');
  }
  // Armor Glyph of Thorns: bleeds melee attackers!
  let thornsReflect = false;
  if (hero.equipment.armor?.glyph === 'thorns' && rng.chance(0.4)) {
    applyStatus(enemy.statuses, 'bleeding', 4, 2, 'thorns');
    thornsReflect = true;
  }
  // Thorns armour trait (#2585 item 7)
  if (!thornsReflect && getArmorTrait(hero.equipment.armor) === 'thorns' && rng.chance(0.3)) {
    applyStatus(enemy.statuses, 'bleeding', 3, 1 + Math.floor((hero.equipment.armor!.tier ?? 1) / 2), 'barbs');
    thornsReflect = true;
  }

  return {
    hit: true,
    surprise: false,
    crit: isSmash,
    damage: dmg,
    blockedByShield,
    thornsReflect,
    note,
  };
}

export interface ThreatRating {
  level: 'easy' | 'even' | 'deadly';
  /** hero swings to kill it, and its swings to kill the hero, from expected (average) hits */
  turnsToKill: number;
  turnsToDie: number;
}

/**
 * How dangerous a foe is for the hero as geared right now (#2589 item 9): expected damage per swing both ways
 * (hit chance x average damage after armour), then turns to kill each other. Deadly = it wins the race, even = close.
 */
export function estimateThreat(floor: DungeonFloor, hero: Hero, enemy: Enemy): ThreatRating {
  const heroHit = computeHitChance(floor, hero, enemy).percent / 100;
  const weapon = hero.equipment.weapon;
  let minD = 1;
  let maxD = Math.max(4, getEffectiveStrength(hero) - 6);
  if (weapon) {
    const r = getWeaponDamageRange(weapon);
    minD = r.min;
    maxD = r.max + Math.max(0, getEffectiveStrength(hero) - getItemStrengthReq(weapon));
  }
  const enemyDr = enemy.dr ?? 0;
  const heroDmg = Math.max(0.5, heroHit * Math.max(0.5, (minD + maxD) / 2 - enemyDr / 2));

  const acc = Math.max(0.01, enemy.attackSkill);
  const def = Math.max(0.01, hero.defenseSkill * footing(floor, hero.x, hero.y));
  const enemyHit = acc >= def ? 1 - def / (2 * acc) : acc / (2 * def);
  let armorAvg = 0;
  if (hero.equipment.armor) {
    const r = getArmorDrRange(hero.equipment.armor);
    armorAvg = (r.min + r.max) / 2;
  }
  const enemyDmg = Math.max(0, enemyHit * Math.max(0.3, (enemy.minDmg + enemy.maxDmg) / 2 - armorAvg));

  const turnsToKill = Math.ceil(enemy.hp / heroDmg);
  const heroPool = hero.hp + hero.shield;
  const turnsToDie = enemyDmg > 0 ? Math.ceil(heroPool / enemyDmg) : 99;
  const level = turnsToDie <= turnsToKill ? 'deadly' : turnsToDie <= turnsToKill * 2.5 ? 'even' : 'easy';
  return { level, turnsToKill, turnsToDie: Math.min(99, turnsToDie) };
}
