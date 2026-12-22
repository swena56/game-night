/**
 * Relics (gameplay depth round 2, phase 3): run-defining finds with a real upside and a real downside.
 *
 * A relic is not an item in the pack: it is kept on the hero for the run (`hero.runRelics`; `relics` is the PvP relic-carry field), so it can't be dropped,
 * sold or stolen, and every hook asks `hasRelic(hero, id)`. You choose one of three after each boss falls, and a
 * Champion's Seal can offer a choice in place of its gear. You hold at most RELIC_SLOTS (two from the level 12
 * keystone on), so a later pick may replace an earlier one.
 *
 * Hooks live in shared code (combat, light, talentPaths, food/consumables, ai, enemyMoves), so solo and co-op play
 * the same; competitive matches never offer relics.
 */
import { hashSeed, SeededRNG } from './rng';
import type { HeroClass } from './types';

export interface RelicDef {
  id: string;
  name: string;
  icon: string;
  up: string;
  down: string;
  /** Only in the pool once unlocked at the Hearth (phase 4). */
  locked?: boolean;
  /** #41: Cross-class synergy relic bridging two archetypes. */
  synergy?: [HeroClass, HeroClass];
  /** #44: Optional high-risk Pact relic. */
  pact?: boolean;
}

export const RELIC_DEFS: readonly RelicDef[] = [
  { id: 'cinder_heart', name: 'Cinder Heart', icon: '❤️‍🔥', up: 'Your torch never gutters out: it stops at 1 oil.', down: 'Potions of Healing heal only 70% of your health.' },
  { id: 'iron_boot', name: 'Iron Boot', icon: '🥾', up: 'Your kick slams hit twice as hard and stagger a foe again sooner.', down: 'Your near misses are misses: you never graze.' },
  { id: 'glass_lantern', name: 'Glass Lantern', icon: '🏮', up: 'While your torch is Bright, you deal +20% damage.', down: 'While Bright, foes notice you from 2 tiles further.' },
  { id: 'bloodied_crown', name: 'Bloodied Crown', icon: '👑', up: 'Below half health you deal +25% damage.', down: 'You heal naturally at half the speed.' },
  { id: 'thorned_vow', name: 'Thorned Vow', icon: '🌹', up: 'A foe that hits you in melee takes 2 + depth/3 damage.', down: 'Food and potions heal you 25% less.' },
  { id: 'quicksilver', name: 'Quicksilver Vial', icon: '💧', up: 'You move 20% faster.', down: 'Your torch burns 40% more oil.' },
  { id: 'moth_wing', name: 'Moth Wing', icon: '🦋', up: 'Doused, you dodge 25% more and strike from the dark even harder.', down: 'Bright, you take 20% more damage.' },
  { id: 'grave_salt', name: 'Grave Salt', icon: '🧂', up: 'Every foe you kill heals you 2 + depth/5 HP.', down: 'Food fills you but heals nothing.' },
  { id: 'anchor_stone', name: 'Anchor Stone', icon: '⚓', up: 'Nothing can throw you back, pull you or root you.', down: 'You move 10% slower.' },
  { id: 'ember_tongue', name: 'Ember Tongue', icon: '👅', up: 'Your melee hits set foes burning one time in four.', down: 'Your torch burns 25% more oil.' },
  { id: 'opening_gambit', name: 'Opening Gambit', icon: '♟️', up: 'Your first hit on each foe deals +60%.', down: 'Every hit after the first deals 10% less.' },
  { id: 'heavy_heart', name: 'Heavy Heart', icon: '🪨', up: '+6 max health and +1 armor.', down: 'You hit 12% less often.' },
  // Hearth unlocks (phase 4)
  { id: 'warden_key', name: "Warden's Key", icon: '🗝️', up: '+1 armor.', down: 'You deal 10% less damage.', locked: true },
  { id: 'hunters_eye', name: "Stalker's Eye", icon: '👁️', up: 'You hit 15% more often.', down: 'You dodge 10% less.', locked: true },
  { id: 'ember_lung', name: 'Ember Lung', icon: '🫁', up: 'Your torch burns 40% less oil.', down: 'You take 15% more damage.', locked: true },
  // #41 Cross-class synergy relics
  { id: 'aegis_conduit', name: 'Aegis Conduit', icon: '💠', synergy: ['warrior', 'mage'], up: 'Excess shield beyond max converts into +1 Wand/Spell power per 3 excess (up to +5) for your next zap.', down: 'Your wands and spells recharge 20% slower.' },
  { id: 'gale_fletching', name: 'Gale Fletching', icon: '🪶', synergy: ['huntress', 'rogue'], up: 'Ranged or surprise crits refresh Cloak/Dash cooldown by 1 turn and grant 2 turns of Haste.', down: '-1 armor.' },
  { id: 'blood_canticle', name: 'Blood Canticle', icon: '🩸', synergy: ['warrior', 'cleric'], up: 'Healing above max HP converts 50% of overflow into shielding (up to 10).', down: 'Healing potions restore 15% less HP.' },
  { id: 'arcane_duel', name: 'Runed Rapier-Knot', icon: '⚡', synergy: ['duelist', 'mage'], up: 'Expending a Weapon Art grants +25% wand/staff damage for 4 turns; wand zaps restore 1 weapon charge (6t cd).', down: 'You take 10% more damage while at 0 weapon charges.' },
  { id: 'shadow_warden', name: 'Vigilant Shroud', icon: '🌘', synergy: ['rogue', 'cleric'], up: 'While Doused or Invisible, radiant bolts and surprise strikes deal +20% damage and inflict Vulnerable (2t).', down: 'Your torch burns 20% more oil.' },
  // #44 Optional Pact relics (high upside, steep downside; excluded from standard pool)
  { id: 'pact_crimson_edge', name: 'Crimson Pact', icon: '🗡️', pact: true, locked: true, up: '+35% melee damage.', down: 'Healing potions restore 30% less HP.' },
  { id: 'pact_hollow_vessel', name: 'Hollow Vessel', icon: '🏺', pact: true, locked: true, up: '+10 max health and +2 armor.', down: 'You cannot gain shielding from any source.' },
  { id: 'pact_glass_cannon', name: 'Glass Covenant', icon: '🔮', pact: true, locked: true, up: '+40% damage from all attacks and wands.', down: 'You take 30% more damage from all sources.' },
  { id: 'pact_blood_lantern', name: 'Ashen Vow', icon: '🕯️', pact: true, locked: true, up: 'Every kill restores 15 torch oil and +1 weapon or wand charge.', down: 'Taking this pact permanently sacrifices 10% of your max HP.' },
];

/** What a bot takes from an offer: sturdy, always-on relics first; ones that need a playstyle last. */
const BOT_RELIC_ORDER = ['heavy_heart', 'warden_key', 'hunters_eye', 'ember_lung', 'cinder_heart', 'thorned_vow', 'bloodied_crown', 'iron_boot', 'opening_gambit', 'glass_lantern', 'anchor_stone', 'quicksilver', 'ember_tongue', 'grave_salt', 'moth_wing', 'aegis_conduit', 'blood_canticle', 'gale_fletching', 'arcane_duel', 'shadow_warden'];
export function botRelicPick(offer: readonly string[]): string | undefined {
  return [...offer].sort((a, b) => (BOT_RELIC_ORDER.indexOf(a) + 99) % 99 - (BOT_RELIC_ORDER.indexOf(b) + 99) % 99)[0];
}

/** The relics a run can be offered: the base set, plus any unlocked ones (daily and shared runs pass none). */
export function relicPool(unlocked: readonly string[] = [], includePact = false): RelicDef[] {
  return RELIC_DEFS.filter((r) => (includePact && r.pact) || ((!r.locked || unlocked.includes(r.id)) && !r.pact));
}

/** #41: Cross-class synergy relics, optionally filtered by one or both classes. */
export function synergyRelicsFor(c1?: HeroClass, c2?: HeroClass): RelicDef[] {
  return RELIC_DEFS.filter((r) => {
    if (!r.synergy) return false;
    if (c1 && c2) return (r.synergy[0] === c1 && r.synergy[1] === c2) || (r.synergy[0] === c2 && r.synergy[1] === c1);
    if (c1) return r.synergy.includes(c1);
    return true;
  });
}

/** #44: All Pact relics. */
export function pactRelics(): RelicDef[] {
  return RELIC_DEFS.filter((r) => Boolean(r.pact));
}

/** #44: Roll up to 3 optional Pact relics for a Pact offer. */
export function rollPactOffer(seed: string, depth: number, held: readonly string[] = []): string[] {
  const rng = new SeededRNG((hashSeed(seed) ^ hashSeed(`pact-${depth}`)) >>> 0);
  return rng.shuffle(pactRelics().map((r) => r.id).filter((id) => !held.includes(id))).slice(0, 3);
}

export const RELIC_BY_ID: ReadonlyMap<string, RelicDef> = new Map(RELIC_DEFS.map((r) => [r.id, r]));

/** Relics a hero may hold at once (a second slot from the level 12 keystone tier). */
export function relicSlots(hero: { level?: number }): number {
  return (hero.level ?? 1) >= 12 ? 2 : 1;
}

export function hasRelic(hero: { runRelics?: string[] } | null | undefined, id: string): boolean {
  return Boolean(hero?.runRelics?.includes(id));
}

/**
 * Three relics on offer, from the run seed and the floor, never ones the hero holds. `pool` lets unlocks (phase 4)
 * add relics; daily and shared runs pass the base pool so everyone sees the same three.
 */
export function rollRelicOffer(seed: string, depth: number, held: readonly string[] = [], pool: readonly RelicDef[] = relicPool()): string[] {
  const rng = new SeededRNG((hashSeed(seed) ^ hashSeed(`relic-${depth}`)) >>> 0);
  return rng.shuffle(pool.map((r) => r.id).filter((id) => !held.includes(id))).slice(0, 3);
}

/**
 * Take a relic. When every slot is full, `replace` names the relic to give up (the first is replaced if omitted).
 * Returns the relic given up, if any.
 */
export function takeRelic(hero: { runRelics?: string[]; level?: number; maxHp: number; hp: number; shield?: number }, id: string, replace?: string): string | null {
  if (!RELIC_BY_ID.has(id)) return null;
  const relics = hero.runRelics ?? (hero.runRelics = []);
  if (relics.includes(id)) return null;
  let lost: string | null = null;
  if (relics.length >= relicSlots(hero)) {
    const i = replace && relics.includes(replace) ? relics.indexOf(replace) : 0;
    lost = relics.splice(i, 1)[0] ?? null;
    if (lost === 'heavy_heart') {
      hero.maxHp = Math.max(1, hero.maxHp - 6);
      hero.hp = Math.min(hero.hp, hero.maxHp);
    } else if (lost === 'pact_hollow_vessel') {
      hero.maxHp = Math.max(1, hero.maxHp - 10);
      hero.hp = Math.min(hero.hp, hero.maxHp);
    }
  }
  relics.push(id);
  if (id === 'heavy_heart') {
    hero.maxHp += 6;
    hero.hp += 6;
  } else if (id === 'pact_hollow_vessel') {
    hero.maxHp += 10;
    hero.hp += 10;
    if (hero.shield !== undefined) hero.shield = 0;
  } else if (id === 'pact_blood_lantern') {
    const cut = Math.max(1, Math.round(hero.maxHp * 0.1));
    hero.maxHp = Math.max(1, hero.maxHp - cut);
    hero.hp = Math.min(hero.hp, hero.maxHp);
  }
  return lost;
}

// ---------------------------------------------------------------------------------------------------------------
// Rules the hooks call (all pure, so both engines agree)
// ---------------------------------------------------------------------------------------------------------------

type R = { runRelics?: string[] };

/** Multiplier on torch oil burn. */
export function relicBurnMult(hero: R): number {
  return (
    (hasRelic(hero, 'quicksilver') ? 1.4 : 1) *
    (hasRelic(hero, 'ember_tongue') ? 1.25 : 1) *
    (hasRelic(hero, 'ember_lung') ? 0.6 : 1) *
    (hasRelic(hero, 'shadow_warden') ? 1.2 : 1)
  );
}

/** Lowest the torch can burn to (Cinder Heart keeps 1 oil, so it never gutters). */
export function relicFuelFloor(hero: R): number {
  return hasRelic(hero, 'cinder_heart') ? 1 : 0;
}

/** Multiplier on healing from food and potions. */
export function relicHealMult(hero: R): number {
  return hasRelic(hero, 'thorned_vow') ? 0.75 : 1;
}

/** Multiplier on Potion of Healing restoration (Cinder Heart, Blood Canticle, Crimson Pact). */
export function relicPotionHealMult(hero: R): number {
  return (
    (hasRelic(hero, 'cinder_heart') ? 0.7 : 1) *
    (hasRelic(hero, 'blood_canticle') ? 0.85 : 1) *
    (hasRelic(hero, 'pact_crimson_edge') ? 0.7 : 1)
  );
}

/** Multiplier on natural regeneration's interval (higher is slower). */
export function relicRegenMult(hero: R): number {
  return hasRelic(hero, 'bloodied_crown') ? 2 : 1;
}

/** Multiplier on movement speed (higher is faster). */
export function relicSpeedMult(hero: R): number {
  return (hasRelic(hero, 'quicksilver') ? 1.2 : 1) * (hasRelic(hero, 'anchor_stone') ? 0.9 : 1);
}

/** Damage multiplier on the hero's blows. `firstHit`: the hero has not hit this foe before. */
export function relicDamageMult(
  hero: R & { hp: number; maxHp: number; statuses?: { kind: string }[] },
  stance: string,
  firstHit: boolean,
  isMelee = true
): number {
  let m = 1;
  if (hasRelic(hero, 'glass_lantern') && stance === 'bright') m *= 1.2;
  if (hasRelic(hero, 'bloodied_crown') && hero.hp < hero.maxHp * 0.5) m *= 1.25;
  if (hasRelic(hero, 'opening_gambit')) m *= firstHit ? 1.6 : 0.9;
  if (hasRelic(hero, 'warden_key')) m *= 0.9;
  if (hasRelic(hero, 'pact_glass_cannon')) m *= 1.4;
  if (isMelee && hasRelic(hero, 'pact_crimson_edge')) m *= 1.35;
  const hidden = stance === 'doused' || Boolean(hero.statuses?.some((s) => s.kind === 'invisibility'));
  if (hasRelic(hero, 'shadow_warden') && hidden && firstHit) m *= 1.2;
  return m;
}

/** Multiplier on wand/spell damage from cross-class & pact relics. */
export function relicSpellDamageMult(hero: R & { arcaneDuelTurns?: number; statuses?: { kind: string }[] }, stance: string): number {
  let m = 1;
  if (hasRelic(hero, 'pact_glass_cannon')) m *= 1.4;
  if (hasRelic(hero, 'arcane_duel') && (hero.arcaneDuelTurns ?? 0) > 0) m *= 1.25;
  const hidden = stance === 'doused' || Boolean(hero.statuses?.some((s) => s.kind === 'invisibility'));
  if (hasRelic(hero, 'shadow_warden') && hidden) m *= 1.2;
  return m;
}

/** Multiplier on damage the hero takes. */
export function relicTakenMult(hero: R & { weaponCharges?: number }, stance: string): number {
  return (
    (hasRelic(hero, 'moth_wing') && stance === 'bright' ? 1.2 : 1) *
    (hasRelic(hero, 'ember_lung') ? 1.15 : 1) *
    (hasRelic(hero, 'pact_glass_cannon') ? 1.3 : 1) *
    (hasRelic(hero, 'arcane_duel') && (hero.weaponCharges ?? 1) <= 0 ? 1.1 : 1)
  );
}

/** Multiplier on the hero's dodge (defense). */
export function relicDodgeMult(hero: R, stance: string): number {
  return (hasRelic(hero, 'moth_wing') && stance === 'doused' ? 1.25 : 1) * (hasRelic(hero, 'hunters_eye') ? 0.9 : 1);
}

/** Multiplier on the hero's accuracy. */
export function relicAccuracyMult(hero: R): number {
  return (hasRelic(hero, 'heavy_heart') ? 0.88 : 1) * (hasRelic(hero, 'hunters_eye') ? 1.15 : 1);
}

/** Extra armor (added to both ends of the armor roll). */
export function relicArmor(hero: R): number {
  return (
    (hasRelic(hero, 'heavy_heart') ? 1 : 0) +
    (hasRelic(hero, 'warden_key') ? 1 : 0) +
    (hasRelic(hero, 'pact_hollow_vessel') ? 2 : 0) -
    (hasRelic(hero, 'gale_fletching') ? 1 : 0)
  );
}

/** Wand recharge rate multiplier (Aegis Conduit slows recharge by 20%). */
export function relicWandRechargeMult(hero: R): number {
  return hasRelic(hero, 'aegis_conduit') ? 0.8 : 1;
}

/** True when Hollow Vessel blocks all shielding gains. */
export function relicShieldBlocked(hero: R | null | undefined): boolean {
  return hasRelic(hero, 'pact_hollow_vessel');
}

/** Record excess shielding beyond maxShield for Aegis Conduit (+1 spell power per 3 excess, up to +5). */
export function recordExcessShield(hero: R & { excessShieldSpellBonus?: number }, excess: number): number {
  if (!hasRelic(hero, 'aegis_conduit') || excess <= 0) return 0;
  const gain = Math.max(1, Math.floor(excess / 3));
  hero.excessShieldSpellBonus = Math.min(5, (hero.excessShieldSpellBonus ?? 0) + gain);
  return hero.excessShieldSpellBonus;
}

/** Shielding gained from overflow healing via Blood Canticle (50% of overflow, up to 10). */
export function relicOverflowShield(hero: R, overflowHp: number): number {
  if (!hasRelic(hero, 'blood_canticle') || overflowHp <= 0 || relicShieldBlocked(hero)) return 0;
  return Math.min(10, Math.max(1, Math.round(overflowHp * 0.5)));
}

/** Can things throw, pull or root this hero? */
export function relicUnmovable(hero: R | null | undefined): boolean {
  return hasRelic(hero, 'anchor_stone');
}

/** How far further a Bright torch gives the hero away. */
export function relicNoticeBonus(hero: R, stance: string): number {
  return hasRelic(hero, 'glass_lantern') && stance === 'bright' ? 2 : 0;
}

/** HP healed on a kill (Grave Salt). */
export function relicKillHeal(hero: R, depth: number): number {
  return hasRelic(hero, 'grave_salt') ? 2 + Math.floor(depth / 5) : 0;
}

/** Thorns damage to a melee attacker (Thorned Vow). */
export function relicThorns(hero: R, depth: number): number {
  return hasRelic(hero, 'thorned_vow') ? 2 + Math.floor(depth / 3) : 0;
}
