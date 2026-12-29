/**
 * Gameplay depth phase 3: talent paths. Each class has three paths; a path's first tier is the class talent it already
 * had (3 ranks, its old effects unchanged), and tiers 2 and 3 are one-rank nodes that change how you play
 * (finishing one path closes the last tier of the others). Keystones at levels 6 and 12 are a choice of two, the same for every class, and both lean on the torch.
 *
 * The draft still offers three picks per level, but only nodes whose path is open: tier N needs a rank in tier N-1.
 * Every effect is a pure rule here or a small hook in shared code (combat, light, tactics, food), so solo and co-op
 * play the same.
 */
import { weaponFamily } from './loot';
import { hasRelic, relicRegenMult } from './relics';
import type { Hero, HeroClass, SubclassId } from './types';

export interface PathNodeDef {
  id: string;
  name: string;
  desc: string;
}

export interface TalentPathDef {
  id: string;
  name: string;
  blurb: string;
  /** tier 1 (an existing class talent id, 3 ranks), tier 2, tier 3 (1 rank each) */
  tiers: [string, PathNodeDef, PathNodeDef];
}

export interface KeystoneDef extends PathNodeDef {
  level: 6 | 12 | 18;
  heroClass?: HeroClass;
}

export interface InfusionDef extends PathNodeDef {
  id: 'infuse_vigor' | 'infuse_charges' | 'infuse_moment' | 'infuse_flame';
  preview: (rank: number) => string;
}

export const ABYSSAL_INFUSIONS: readonly InfusionDef[] = [
  { id: 'infuse_vigor', name: 'Abyssal Vigor', desc: 'Gain +6 Max HP and +1 Armor per rank.', preview: (r) => `Infusion · +${r * 6} HP, +${r} Armor` },
  { id: 'infuse_charges', name: 'Arcane Reservoir', desc: 'Gain +1 Max Weapon Art Charge and +1 Wand Charge per rank.', preview: (r) => `Infusion · +${r} Art & Wand Charge` },
  { id: 'infuse_moment', name: 'Relentless Edge', desc: 'Weapon Art Moments, flanks, and critical hits deal +10% damage per rank.', preview: (r) => `Infusion · +${r * 10}% Tactical DMG` },
  { id: 'infuse_flame', name: 'Undying Wick', desc: 'Torch oil burns 8% slower and sanity drains 10% slower per rank.', preview: (r) => `Infusion · -${Math.min(40, r * 8)}% Oil & Sanity Drain` },
];

const P = (id: string, name: string, desc: string): PathNodeDef => ({ id, name, desc });

export const CLASS_PATHS: Record<HeroClass, TalentPathDef[]> = {
  warrior: [
    { id: 'bulwark', name: 'Bulwark', blurb: 'Hold the line behind the sigil.', tiers: ['warrior_iron_will',
      P('war_shield_bash', 'Shield Bash', 'A kick that staggers a foe also gives you +2 shielding.'),
      P('war_unbroken', 'Unbroken', 'Near misses never hurt you while your Aegis Sigil is at full shielding.')] },
    { id: 'breaker', name: 'Breaker', blurb: 'Put foes into walls, then punish them.', tiers: ['warrior_arms_mastery',
      P('war_wallbreaker', 'Wallbreaker', 'Your kick slams (into walls, doors or other foes) deal double damage.'),
      P('war_punish', 'Punish', 'Your opening bonus on pinned or staggered foes is +60% instead of +30%.')] },
    { id: 'ember_oath', name: 'Ember Oath', blurb: 'A bright flame feeds the sigil.', tiers: ['warrior_hearty_meal',
      P('war_ember_oath', 'Ember Oath', 'While your torch burns Bright, your Aegis Sigil recharges twice as fast.'),
      P('war_bonfire', 'Bonfire Heart', 'Kindling a sconce refills your shielding and gives +50 more oil.')] },
  ],
  mage: [
    { id: 'pyre', name: 'Pyre', blurb: 'Fire on fire.', tiers: ['mage_arms_mastery',
      P('mage_pyre', 'Pyre', 'Your melee and thrown hits on burning foes deal +3 damage.'),
      P('mage_kindler', 'Kindler', 'While Bright, your melee and thrown hits have a 15% chance to set foes alight.')] },
    { id: 'ward', name: 'Ward', blurb: 'Barriers born of timing.', tiers: ['mage_iron_will',
      P('mage_glimmer', 'Glimmer Ward', 'Staggering a foe with a kick gives you +2 shielding.'),
      P('mage_frostbind', 'Frostbind', 'Slowed or chilled foes can never graze you: their near misses miss.')] },
    { id: 'hearth', name: 'Hearth', blurb: 'Make the oil last.', tiers: ['mage_hearty_meal',
      P('mage_lamp_sense', 'Lamp Sense', 'A Low torch burns only a quarter as fast as Bright.'),
      P('mage_starlit', 'Starlit', 'With the torch doused you still see 3 tiles.')] },
  ],
  rogue: [
    { id: 'gloomwalker', name: 'Gloomwalker', blurb: 'Own the dark.', tiers: ['rogue_iron_will',
      P('rogue_gloomwalk', 'Gloomwalker', 'Doused and out of firelight, foes notice you only when right beside you.'),
      P('rogue_from_dark', 'From the Dark', 'Surprise blows while doused deal +50% instead of +25%.')] },
    { id: 'knifework', name: 'Knifework', blurb: 'Steel that flies.', tiers: ['rogue_arms_mastery',
      P('rogue_flick', 'Flick', 'Thrown weapons deal +3 damage.'),
      P('rogue_opening_cut', 'Opening Cut', 'Surprise hits leave the foe bleeding.')] },
    { id: 'cutpurse', name: 'Cutpurse', blurb: 'Live off the dungeon.', tiers: ['rogue_hearty_meal',
      P('rogue_scavenger', 'Scavenger', 'Kindling a sconce gives you double oil.'),
      P('rogue_nimble', 'Nimble', '+3 dodge while your torch is not Bright.')] },
  ],
  huntress: [
    { id: 'deadeye', name: 'Deadeye', blurb: 'See it, hit it.', tiers: ['huntress_arms_mastery',
      P('hunt_lit_mark', 'Marked by Light', 'While Bright, your attacks are 15% more accurate.'),
      P('hunt_patience', "Hunter's Patience", 'Your opening bonus on pinned or staggered foes is +60% instead of +30%.')] },
    { id: 'grove', name: 'Grove', blurb: 'Tough as old roots.', tiers: ['huntress_iron_will',
      P('hunt_thick_hide', 'Thick Hide', '+1 to both ends of your armour roll.'),
      P('hunt_regrowth', 'Regrowth', 'You regenerate health every 6 turns instead of every 10.')] },
    { id: 'forager', name: 'Forager', blurb: 'Nothing goes to waste.', tiers: ['huntress_hearty_meal',
      P('hunt_tallow', 'Tallow Render', 'Eating food also adds 60 oil to your torch.'),
      P('hunt_keen_nose', 'Keen Nose', 'A Low torch still lets you see as far as Bright.')] },
  ],
  duelist: [
    { id: 'riposte', name: 'Riposte', blurb: 'Make them pay for missing.', tiers: ['duelist_iron_will',
      P('duel_riposte', 'Riposte', 'Near misses against you deal nothing and give you +2 shielding.'),
      P('duel_poise', 'Poise', '+3 dodge while at most one foe stands next to you.')] },
    { id: 'tempo', name: 'Tempo', blurb: 'Keep the arts flowing.', tiers: ['duelist_arms_mastery',
      P('duel_tempo', 'Tempo', 'A flanking or opening blow restores 1 weapon charge (once per 5 turns).'),
      P('duel_flourish', 'Flourish', 'Your flank bonus is +40% instead of +20%.')] },
    { id: 'focus', name: 'Focus', blurb: 'Precision over power.', tiers: ['duelist_hearty_meal',
      P('duel_steady', 'Steady Hand', 'Your attacks are 10% more accurate.'),
      P('duel_kickstep', 'Kickstep', 'Foes you stagger steady themselves in 2 turns instead of 4.')] },
  ],
  cleric: [
    { id: 'beacon', name: 'Beacon', blurb: 'Your light is a refuge.', tiers: ['cleric_iron_will',
      P('cler_beacon', 'Beacon', 'While Bright, you and allies within 3 tiles regain 1 HP every 8 turns.'),
      P('cler_radiance', 'Radiance', 'While Bright, light-shy foes take +25% damage from you.')] },
    { id: 'lantern_oath', name: 'Lantern Oath', blurb: 'Oil as sacrament.', tiers: ['cleric_arms_mastery',
      P('cler_blessed_oil', 'Blessed Oil', 'Lamp oil goes 50% further and heals you for 5.'),
      P('cler_sanctuary', 'Sanctuary', 'Kindling a sconce heals you for 20% of your max HP.')] },
    { id: 'hearthkeeper', name: 'Hearthkeeper', blurb: 'A slow, steady flame.', tiers: ['cleric_hearty_meal',
      P('cler_slow_burn', 'Slow Burn', 'A Bright torch burns a quarter slower.'),
      P('cler_ember_mend', 'Ember Mend', 'Food heals you 50% more.')] },
  ],
};

export const DECOY_THROW = P('rogue_decoy_throw', 'Decoy Throw',
  'With your torch deliberately doused, throw a knife onto an empty tile to draw one foe toward the sound.');

export const WALLBREAKER_VARIANTS = {
  berserker: 'Bloodrager: a kick that staggers its target in a slam grants 4 Rage.',
  gladiator: 'Pit Fighter: a kick that staggers its target in a slam grants 2 Combo.',
} as const;

export function pathFollowUp(hero: Pick<Hero, 'heroClass' | 'talents'>, id: string): string | undefined {
  const path = CLASS_PATHS[hero.heroClass].find(({ tiers }) => tiers[0] === id || tiers[1].id === id);
  if (!path) return undefined;
  const next = path.tiers[path.tiers[0] === id ? 1 : 2];
  if (next === path.tiers[2] && (finishedPath(hero) || has(hero, DECOY_THROW.id))) {
    return `${next.name} is closed by your chosen capstone.`;
  }
  return `Opens ${next.name}. ${next.desc}${next === path.tiers[2] ? ' Taking it closes the other capstones.' : ''}`;
}

export const KEYSTONES: readonly KeystoneDef[] = [
  { level: 6, id: 'ks_flamekeeper', name: 'Flamekeeper', desc: 'A Bright torch no longer gives you away from afar: foes notice it no further than a Low one. It burns 25% more oil.' },
  { level: 6, id: 'ks_gloomborn', name: 'Gloomborn', desc: 'Doused, you see 3 tiles and have +20% dodge.' },
  { level: 12, id: 'ks_emberheart', name: 'Ember Heart', desc: 'Once every three floors, a blow that would drop you leaves you at 1 HP instead, burning 150 oil (needs 150).' },
  { level: 12, id: 'ks_wildfire', name: 'Wildfire', desc: 'Your hits on burning foes deal +30%, and while Bright, foes that hit you in melee may catch fire (20%).' },
];

/** Roadmap §20 (TW-807): level-18 class keystones — two turn-shaping capstones per hero. */
export const CLASS_KEYSTONES: Record<HeroClass, [KeystoneDef, KeystoneDef]> = {
  warrior: [
    { level: 18, heroClass: 'warrior', id: 'ks_bastion_counter', name: 'Bastion Counter', desc: 'Bracing a blow throws its attacker back 1 tile and costs it a turn (guardians only stand their ground).' },
    { level: 18, heroClass: 'warrior', id: 'ks_iron_vanguard', name: 'Iron Vanguard', desc: 'Weapon Arts spend up to 6 Shielding to deal +1.5× that shield as bonus damage.' },
  ],
  mage: [
    { level: 18, heroClass: 'mage', id: 'ks_conduit_arc', name: 'Conduit Arc', desc: 'Zapping a foe in water, oil, ice or gas gives the charge back, once every 4 turns.' },
    { level: 18, heroClass: 'mage', id: 'ks_rift_surge', name: 'Rift Surge', desc: 'Every 3rd wand cast fires a free arcane spark at the nearest foe within 4 tiles.' },
  ],
  rogue: [
    { level: 18, heroClass: 'rogue', id: 'ks_fade_to_black', name: 'Fade to Black', desc: 'A kill with your torch Low or Doused, or unseen, hides you for 2 turns, once every 6 turns.' },
    { level: 18, heroClass: 'rogue', id: 'ks_serrated_edge', name: 'Serrated Edge', desc: 'Flanking and thrown hits inflict 3 turns of Bleeding (2/turn).' },
  ],
  huntress: [
    { level: 18, heroClass: 'huntress', id: 'ks_piercing_volley', name: 'Piercing Volley', desc: 'Thornwood Bow shots against rooted or crippled foes pierce to hit the next foe in line.' },
    { level: 18, heroClass: 'huntress', id: 'ks_briar_warden', name: 'Briar Warden', desc: 'Eating a seed or springing a trap wraps you in bark: +3 armour for 4 turns.' },
  ],
  duelist: [
    { level: 18, heroClass: 'duelist', id: 'ks_slipstream', name: 'Slipstream', desc: 'Using a Weapon Art grants 1 turn of Haste for a brisk follow-up or retreat.' },
    { level: 18, heroClass: 'duelist', id: 'ks_counter_cadence', name: 'Counter Cadence', desc: 'Cleanly dodging a melee blow restores 1 Weapon Art half-charge and +1 Combo.' },
  ],
  cleric: [
    { level: 18, heroClass: 'cleric', id: 'ks_sunlit_pyre', name: 'Sunlit Pyre', desc: 'Foes in firelight, or within 3 tiles of your Bright torch, take 15% more from you and cannot heal.' },
    { level: 18, heroClass: 'cleric', id: 'ks_ashen_vigil', name: 'Ashen Vigil', desc: 'Kindling a sconce or pouring oil ends bleeding and poison and gives 6 shielding.' },
  ],
};

export const ALL_KEYSTONES: readonly KeystoneDef[] = [
  ...KEYSTONES,
  ...(Object.values(CLASS_KEYSTONES).flat() as KeystoneDef[]),
];

export function keystonesFor(heroClass: HeroClass, level: 6 | 12 | 18): KeystoneDef[] {
  if (level === 18) return [...(CLASS_KEYSTONES[heroClass] ?? [])];
  return KEYSTONES.filter((k) => k.level === level);
}

const NODE_BY_ID = new Map<string, { node: PathNodeDef; cls: HeroClass; path: TalentPathDef; tier: 2 | 3 }>();
for (const [cls, paths] of Object.entries(CLASS_PATHS) as [HeroClass, TalentPathDef[]][]) {
  for (const p of paths) {
    NODE_BY_ID.set(p.tiers[1].id, { node: p.tiers[1], cls, path: p, tier: 2 });
    NODE_BY_ID.set(p.tiers[2].id, { node: p.tiers[2], cls, path: p, tier: 3 });
  }
}

export function getPathNode(id: string): PathNodeDef | undefined {
  return (id === DECOY_THROW.id ? DECOY_THROW : NODE_BY_ID.get(id)?.node) ?? ALL_KEYSTONES.find((k) => k.id === id) ?? ABYSSAL_INFUSIONS.find((i) => i.id === id);
}

export function isKeystone(id: string): boolean {
  return id.startsWith('ks_');
}

export function isInfusion(id: string): boolean {
  return id.startsWith('infuse_');
}

export function has(hero: { talents?: Record<string, number> }, id: string): boolean {
  return (hero.talents?.[id] ?? 0) > 0;
}

/** The highest rank a talent id may reach: 3 for tier-1 and universal talents, 1 for path nodes and keystones, 5 for infusions. */
export function maxRankOf(id: string): number {
  if (isInfusion(id)) return 5;
  return NODE_BY_ID.has(id) || id === DECOY_THROW.id || isKeystone(id) ? 1 : 3;
}

/**
 * May this hero take one more rank of `id` now? Path nodes need the tier before them, nodes of another class are
 * closed, and a keystone needs its level and excludes the other keystone of that level.
 */
export function canTake(hero: Pick<Hero, 'talents' | 'heroClass' | 'level'>, id: string): boolean {
  const cur = hero.talents[id] ?? 0;
  if (cur >= maxRankOf(id)) return false;
  if (isInfusion(id)) return hero.level >= 18;
  if (isKeystone(id)) {
    const k = ALL_KEYSTONES.find((x) => x.id === id);
    if (!k || hero.level < k.level) return false;
    if (k.heroClass && k.heroClass !== hero.heroClass) return false;
    return !keystonesFor(hero.heroClass, k.level).some((o) => o.id !== id && has(hero, o.id));
  }
  if (id === DECOY_THROW.id) {
    return hero.heroClass === 'rogue' && has(hero, 'rogue_gloomwalk') && has(hero, 'rogue_flick') && !finishedPath(hero);
  }
  const n = NODE_BY_ID.get(id);
  if (!n) return true; // tier-1 class talents and universal talents keep their old rules
  if (n.cls !== hero.heroClass) return false;
  if (n.tier === 3 && (finishedPath(hero) || has(hero, DECOY_THROW.id))) return false;
  const prev = n.tier === 2 ? n.path.tiers[0] : n.path.tiers[1].id;
  return (hero.talents[prev] ?? 0) > 0;
}

/**
 * The path this hero has finished, if any. A path is a commitment (roadmap TW-303): its last tier closes the last tier of
 * the other two. A long run used to take all nine. Heroes saved with two finished paths keep both.
 */
export function finishedPath(hero: Pick<Hero, 'talents' | 'heroClass'>): TalentPathDef | undefined {
  return (CLASS_PATHS[hero.heroClass] ?? []).find((p) => (hero.talents[p.tiers[2].id] ?? 0) > 0);
}

export function canPinTalent(hero: Hero, id: string): boolean {
  return (NODE_BY_ID.has(id) || id === DECOY_THROW.id) && canTake(hero, id);
}

/** A keystone waiting to be chosen (its level reached, neither option taken). */
export function pendingKeystoneLevel(hero: Pick<Hero, 'talents' | 'level' | 'heroClass'>): 6 | 12 | 18 | null {
  for (const lvl of [6, 12, 18] as const) {
    if (hero.level >= lvl && !keystonesFor(hero.heroClass, lvl).some((k) => has(hero, k.id))) return lvl;
  }
  return null;
}

export function infusionRank(hero: { talents?: Record<string, number> }, id: InfusionDef['id']): number {
  return hero.talents?.[id] ?? 0;
}

// ---------------------------------------------------------------------------------------------------------------
// Shared rule hooks (pure; the engines and combat call these)
// ---------------------------------------------------------------------------------------------------------------

/** Opening (+30%) and flank (+20%) multipliers for this hero. */
export function openingBonusFor(hero: Pick<Hero, 'talents'> & { equipment?: Hero['equipment'] }): number {
  return (has(hero, 'war_punish') || has(hero, 'hunt_patience') ? 0.6 : 0.3) + knifeWork(hero);
}
export function flankBonusFor(hero: Pick<Hero, 'talents'> & { equipment?: Hero['equipment'] }): number {
  return (has(hero, 'duel_flourish') ? 0.4 : 0.2) + knifeWork(hero);
}
/** Round 2 dagger trait (Knife Work): flank and opening bonuses are +10% larger. */
function knifeWork(hero: { equipment?: Hero['equipment'] }): number {
  return weaponFamily(hero.equipment?.weapon) === 'dagger' ? 0.1 : 0;
}

/** Kick slam damage multiplier. */
export function slamMultFor(hero: Pick<Hero, 'talents'> & { runRelics?: string[] }): number {
  return (has(hero, 'war_wallbreaker') ? 2 : 1) * (hasRelic(hero, 'iron_boot') ? 2 : 1); // round 2: Iron Boot
}

/** Turns a staggered foe stays steadied for this hero's kicks. */
export function staggerGuardFor(hero: Pick<Hero, 'talents'> & { runRelics?: string[] }, base: number): number {
  return has(hero, 'duel_kickstep') || hasRelic(hero, 'iron_boot') ? 2 : base;
}

/** Shielding gained when this hero's kick staggers a foe. */
export function staggerShieldFor(hero: Pick<Hero, 'talents'>): number {
  return (has(hero, 'war_shield_bash') ? 2 : 0) + (has(hero, 'mage_glimmer') ? 2 : 0);
}

/** Accuracy multiplier from paths (Marked by Light needs a Bright torch: the caller passes the stance). */
export function accuracyMultFor(hero: Pick<Hero, 'talents'>, bright: boolean): number {
  let m = 1;
  if (bright && has(hero, 'hunt_lit_mark')) m *= 1.15;
  if (has(hero, 'duel_steady')) m *= 1.1;
  return m;
}

/** Dodge (defence skill) bonus from paths. */
export function dodgeBonusFor(hero: Pick<Hero, 'talents'>, stance: 'bright' | 'low' | 'doused', adjacentFoes: number): { flat: number; mult: number } {
  let flat = 0;
  let mult = 1;
  if (stance !== 'bright' && has(hero, 'rogue_nimble')) flat += 3;
  if (adjacentFoes <= 1 && has(hero, 'duel_poise')) flat += 3;
  if (stance === 'doused' && has(hero, 'ks_gloomborn')) mult *= 1.2;
  return { flat, mult };
}

/** Torch burn multiplier for a stance. */
export function burnMultFor(hero: { talents?: Record<string, number> }, stance: 'bright' | 'low' | 'doused'): number {
  const inf = Math.max(0.6, 1 - 0.08 * infusionRank(hero, 'infuse_flame'));
  if (stance === 'low' && has(hero, 'mage_lamp_sense')) return 0.5 * inf; // 0.5 burn * 0.5 = a quarter of Bright
  if (stance !== 'bright') return inf;
  // Slow Burn saves a quarter; the Flamekeeper keystone's hidden flame costs a quarter more
  return (has(hero, 'cler_slow_burn') ? 0.75 : 1) * (has(hero, 'ks_flamekeeper') ? 1.25 : 1) * inf;
}

/** Oil from kindling a sconce, and the extra effects that ride on it. */
export function kindleFor(hero: Pick<Hero, 'talents'>, base: number): { oil: number; refillShield: boolean; healShare: number } {
  let oil = base;
  if (has(hero, 'rogue_scavenger')) oil *= 2;
  if (has(hero, 'war_bonfire')) oil += 50;
  return { oil, refillShield: has(hero, 'war_bonfire'), healShare: has(hero, 'cler_sanctuary') ? 0.2 : 0 };
}

/** Natural regeneration interval. */
export function regenEveryFor(hero: Pick<Hero, 'talents'> & { runRelics?: string[] }, base: number): number {
  const every = has(hero, 'hunt_regrowth') ? Math.max(3, Math.round((base * 6) / 10)) : base;
  return every * relicRegenMult(hero); // round 2: Bloodied Crown
}

/** Aegis Sigil recharge interval. */
export function sealRegenEveryFor(hero: Pick<Hero, 'talents'>, base: number, bright: boolean): number {
  return bright && has(hero, 'war_ember_oath') ? Math.max(1, Math.round(base / 2)) : base;
}

/** Tempo: a flanking or opening blow restores a weapon charge, once per 5 turns. Returns whether it fired. */
export function tryTempo(hero: Hero, turn: number, log: (text: string, tone: 'positive') => void): boolean {
  if (!has(hero, 'duel_tempo') || (hero.tempoReadyAt ?? -Infinity) > turn) return false;
  if (hero.weaponCharges >= hero.maxWeaponCharges) return false;
  hero.weaponCharges += 1;
  hero.tempoReadyAt = turn + 5;
  log('⚔️ Tempo! You regain a weapon charge.', 'positive');
  return true;
}

/** Beacon: true on the turns a bright torch mends (every 8 turns). */
export const BEACON_EVERY = 8;
export function beaconTick(hero: Hero, turn: number, bright?: boolean): boolean {
  if (!has(hero, 'cler_beacon') || turn % BEACON_EVERY !== 0) return false;
  const lit = bright ?? ((hero.torchStance ?? 'bright') === 'bright' && (hero.torchFuel ?? 1) > 0);
  return lit;
}

/** Ember Heart (level-12 keystone): once every three floors, a killing blow leaves you at 1 HP for 150 oil. */
export const EMBERHEART_COST = 150;
export const EMBERHEART_FLOORS = 3;
export function tryEmberHeart(hero: Hero, depth: number, amount: number): boolean {
  if (!has(hero, 'ks_emberheart') || hero.hp <= 0 || hero.hp - amount > 0) return false;
  if (hero.emberHeartFloor !== undefined && depth < hero.emberHeartFloor + EMBERHEART_FLOORS) return false;
  if ((hero.torchFuel ?? 0) < EMBERHEART_COST) return false;
  hero.emberHeartFloor = depth;
  hero.torchFuel = (hero.torchFuel ?? 0) - EMBERHEART_COST;
  return true;
}

/** Food: Tallow Render adds oil, Ember Mend heals more. */
export function foodTalents(hero: Pick<Hero, 'talents'>): { oil: number; healMult: number } {
  return { oil: has(hero, 'hunt_tallow') ? 60 : 0, healMult: has(hero, 'cler_ember_mend') ? 1.5 : 1 };
}

/** Lamp oil: Blessed Oil goes further and heals. */
export function oilTalents(hero: Pick<Hero, 'talents'>): { mult: number; heal: number } {
  return has(hero, 'cler_blessed_oil') ? { mult: 1.5, heal: 5 } : { mult: 1, heal: 0 };
}

// ---------------------------------------------------------------------------------------------------------------
// Bots: a path each class leans into, then the rest
// ---------------------------------------------------------------------------------------------------------------

/** The path a bot follows first per class (bots keep a bright torch and kick when it pays, so these suit them). */
export const BOT_PATH: Record<HeroClass, string> = {
  warrior: 'bulwark', mage: 'pyre', rogue: 'knifework', huntress: 'deadeye', duelist: 'focus', cleric: 'beacon',
};
const BOT_KEYSTONES = ['ks_emberheart', 'ks_flamekeeper'];
const BOT_GENERAL = ['arms_mastery', 'iron_will', 'second_wind', 'hearty_meal', 'keen_eye', 'forager', 'arcane_surge', 'shadow_step'];

/** Lower is better: keystones the bot likes, then its path in tier order, then other paths' nodes, then the rest. */
export function botTalentScore(hero: Pick<Hero, 'heroClass'>, id: string): number {
  const k = BOT_KEYSTONES.indexOf(id);
  if (k >= 0) return k;
  if (isKeystone(id)) return 5;
  const path = (CLASS_PATHS[hero.heroClass] ?? []).find((p) => p.id === BOT_PATH[hero.heroClass]);
  if (path) {
    const t = [path.tiers[0], path.tiers[1].id, path.tiers[2].id].indexOf(id);
    if (t >= 0) return 10 + t;
  }
  if (NODE_BY_ID.has(id)) return 20 + (NODE_BY_ID.get(id)!.tier - 2);
  const g = BOT_GENERAL.findIndex((t) => id === t || id.endsWith(`_${t}`));
  return 30 + (g < 0 ? BOT_GENERAL.length : g);
}

/** Every talent id this hero could take a rank of right now (class tiers, path nodes, universal, keystones). */
export function openTalents(hero: Pick<Hero, 'talents' | 'heroClass' | 'level'>, universalIds: readonly string[]): string[] {
  const paths = CLASS_PATHS[hero.heroClass] ?? [];
  const ids = [
    ...KEYSTONES.map((k) => k.id),
    ...(CLASS_KEYSTONES[hero.heroClass] ?? []).map((k) => k.id),
    ...paths.flatMap((p) => [p.tiers[0], p.tiers[1].id, p.tiers[2].id]),
    ...universalIds,
  ];
  const open = ids.filter((id) => canTake(hero, id));
  if (open.length > 0) return open;
  return ABYSSAL_INFUSIONS.map((i) => i.id).filter((id) => canTake(hero, id));
}

// ---------------------------------------------------------------------------------------------------------------
// #45: Subclass visual aura & title badges (consumed by 3D hero model & UI)
// ---------------------------------------------------------------------------------------------------------------

export interface SubclassVisualDef {
  id: Exclude<SubclassId, 'none'>;
  auraColor: string;
  lanternHue: string;
  weaponTrailColor: string;
  mantleStyle: 'spiked' | 'layered' | 'rune' | 'shadow' | 'leaf' | 'radiant';
  emissiveIntensity: number;
}

export const SUBCLASS_VISUALS: Record<Exclude<SubclassId, 'none'>, SubclassVisualDef> = {
  berserker: { id: 'berserker', auraColor: '#ef4444', lanternHue: '#fb7185', weaponTrailColor: '#dc2626', mantleStyle: 'spiked', emissiveIntensity: 0.7 },
  gladiator: { id: 'gladiator', auraColor: '#f59e0b', lanternHue: '#fbbf24', weaponTrailColor: '#f97316', mantleStyle: 'layered', emissiveIntensity: 0.55 },
  battlemage: { id: 'battlemage', auraColor: '#38bdf8', lanternHue: '#7dd3fc', weaponTrailColor: '#0ea5e9', mantleStyle: 'rune', emissiveIntensity: 0.75 },
  warlock: { id: 'warlock', auraColor: '#a855f7', lanternHue: '#c084fc', weaponTrailColor: '#9333ea', mantleStyle: 'shadow', emissiveIntensity: 0.75 },
  assassin: { id: 'assassin', auraColor: '#6366f1', lanternHue: '#818cf8', weaponTrailColor: '#4f46e5', mantleStyle: 'shadow', emissiveIntensity: 0.6 },
  freerunner: { id: 'freerunner', auraColor: '#2dd4bf', lanternHue: '#5eead4', weaponTrailColor: '#14b8a6', mantleStyle: 'layered', emissiveIntensity: 0.55 },
  sniper: { id: 'sniper', auraColor: '#22c55e', lanternHue: '#4ade80', weaponTrailColor: '#16a34a', mantleStyle: 'layered', emissiveIntensity: 0.6 },
  warden: { id: 'warden', auraColor: '#10b981', lanternHue: '#34d399', weaponTrailColor: '#059669', mantleStyle: 'leaf', emissiveIntensity: 0.65 },
  champion: { id: 'champion', auraColor: '#eab308', lanternHue: '#fde047', weaponTrailColor: '#ca8a04', mantleStyle: 'spiked', emissiveIntensity: 0.65 },
  monk: { id: 'monk', auraColor: '#06b6d4', lanternHue: '#67e8f9', weaponTrailColor: '#0891b2', mantleStyle: 'rune', emissiveIntensity: 0.6 },
  priest: { id: 'priest', auraColor: '#fef08a', lanternHue: '#fef9c3', weaponTrailColor: '#facc15', mantleStyle: 'radiant', emissiveIntensity: 0.8 },
  paladin: { id: 'paladin', auraColor: '#facc15', lanternHue: '#fde68a', weaponTrailColor: '#eab308', mantleStyle: 'radiant', emissiveIntensity: 0.75 },
};

export function getSubclassVisual(subclass: SubclassId | undefined | null): SubclassVisualDef | null {
  if (!subclass || subclass === 'none') return null;
  return SUBCLASS_VISUALS[subclass] ?? null;
}

