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

export interface RelicDef {
  id: string;
  name: string;
  icon: string;
  up: string;
  down: string;
  /** Only in the pool once unlocked at the Hearth (phase 4). */
  locked?: boolean;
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
];

/** What a bot takes from an offer: sturdy, always-on relics first; ones that need a playstyle last. */
const BOT_RELIC_ORDER = ['heavy_heart', 'warden_key', 'hunters_eye', 'ember_lung', 'cinder_heart', 'thorned_vow', 'bloodied_crown', 'iron_boot', 'opening_gambit', 'glass_lantern', 'anchor_stone', 'quicksilver', 'ember_tongue', 'grave_salt', 'moth_wing'];
export function botRelicPick(offer: readonly string[]): string | undefined {
  return [...offer].sort((a, b) => (BOT_RELIC_ORDER.indexOf(a) + 99) % 99 - (BOT_RELIC_ORDER.indexOf(b) + 99) % 99)[0];
}

/** The relics a run can be offered: the base set, plus any unlocked ones (daily and shared runs pass none). */
export function relicPool(unlocked: readonly string[] = []): RelicDef[] {
  return RELIC_DEFS.filter((r) => !r.locked || unlocked.includes(r.id));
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
export function rollRelicOffer(seed: string, depth: number, held: readonly string[] = [], pool: readonly RelicDef[] = RELIC_DEFS): string[] {
  const rng = new SeededRNG((hashSeed(seed) ^ hashSeed(`relic-${depth}`)) >>> 0);
  return rng.shuffle(pool.map((r) => r.id).filter((id) => !held.includes(id))).slice(0, 3);
}

/**
 * Take a relic. When every slot is full, `replace` names the relic to give up (the first is replaced if omitted).
 * Returns the relic given up, if any.
 */
export function takeRelic(hero: { runRelics?: string[]; level?: number; maxHp: number; hp: number }, id: string, replace?: string): string | null {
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
    }
  }
  relics.push(id);
  if (id === 'heavy_heart') {
    hero.maxHp += 6;
    hero.hp += 6;
  }
  return lost;
}

// ---------------------------------------------------------------------------------------------------------------
// Rules the hooks call (all pure, so both engines agree)
// ---------------------------------------------------------------------------------------------------------------

type R = { runRelics?: string[] };

/** Multiplier on torch oil burn. */
export function relicBurnMult(hero: R): number {
  return (hasRelic(hero, 'quicksilver') ? 1.4 : 1) * (hasRelic(hero, 'ember_tongue') ? 1.25 : 1) * (hasRelic(hero, 'ember_lung') ? 0.6 : 1);
}

/** Lowest the torch can burn to (Cinder Heart keeps 1 oil, so it never gutters). */
export function relicFuelFloor(hero: R): number {
  return hasRelic(hero, 'cinder_heart') ? 1 : 0;
}

/** Multiplier on healing from food and potions. */
export function relicHealMult(hero: R): number {
  return hasRelic(hero, 'thorned_vow') ? 0.75 : 1;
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
export function relicDamageMult(hero: R & { hp: number; maxHp: number }, stance: string, firstHit: boolean): number {
  let m = 1;
  if (hasRelic(hero, 'glass_lantern') && stance === 'bright') m *= 1.2;
  if (hasRelic(hero, 'bloodied_crown') && hero.hp < hero.maxHp * 0.5) m *= 1.25;
  if (hasRelic(hero, 'opening_gambit')) m *= firstHit ? 1.6 : 0.9;
  if (hasRelic(hero, 'warden_key')) m *= 0.9;
  return m;
}

/** Multiplier on damage the hero takes. */
export function relicTakenMult(hero: R, stance: string): number {
  return (hasRelic(hero, 'moth_wing') && stance === 'bright' ? 1.2 : 1) * (hasRelic(hero, 'ember_lung') ? 1.15 : 1);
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
  return (hasRelic(hero, 'heavy_heart') ? 1 : 0) + (hasRelic(hero, 'warden_key') ? 1 : 0);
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
