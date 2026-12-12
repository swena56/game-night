/**
 * The Hearth (gameplay depth round 2, phase 4): between-run progression that adds options, not power.
 *
 * A run earns embers for how deep it went, the bosses it felled and the Omens (challenge modifiers) it took on. Embers
 * buy unlocks at the Hearth. Every unlock only widens a pool: more starting boons on offer, more relics a boss can
 * drop, more set-piece encounters, an alternate starting kit for a class. Nothing raises a number on the hero.
 *
 * Fairness: the daily run and any shared seed use the base pools (`unlocksFor` with `shared`), so everyone sees the
 * same offers. In co-op the host's unlocks travel with the room settings.
 *
 * This module is pure; storage lives in save/storage.ts (`spd_hearth_v1`).
 */
import type { ChallengeId, HeroClass } from './types';

export type UnlockKind = 'boon' | 'relic' | 'encounter' | 'kit';

export interface UnlockDef {
  id: string;
  kind: UnlockKind;
  /** What it opens: a boon, relic or encounter id, or a hero class for a kit. */
  target: string;
  name: string;
  icon: string;
  desc: string;
  cost: number;
}

export const HEARTH_UNLOCKS: readonly UnlockDef[] = [
  { id: 'boon_lamplighter', kind: 'boon', target: 'lamplighter', name: "Lamplighter's Pack", icon: '🕯️', desc: 'A starting boon: two flasks of oil and a ration.', cost: 30 },
  { id: 'boon_slinger', kind: 'boon', target: 'slinger', name: "Slinger's Pouch", icon: '🪨', desc: 'A starting boon: six stones and two bolas.', cost: 30 },
  { id: 'boon_scholar', kind: 'boon', target: 'scholar', name: "Scholar's Satchel", icon: '📚', desc: 'A starting boon: identify and mapping scrolls.', cost: 40 },
  { id: 'relic_warden_key', kind: 'relic', target: 'warden_key', name: "Warden's Key", icon: '🗝️', desc: 'A relic bosses can offer: +1 armor, 10% less damage.', cost: 50 },
  { id: 'relic_hunters_eye', kind: 'relic', target: 'hunters_eye', name: "Stalker's Eye", icon: '👁️', desc: 'A relic bosses can offer: hit more often, dodge less.', cost: 50 },
  { id: 'relic_ember_lung', kind: 'relic', target: 'ember_lung', name: 'Ember Lung', icon: '🫁', desc: 'A relic bosses can offer: oil lasts, but you take more damage.', cost: 60 },
  { id: 'enc_shell_bank', kind: 'encounter', target: 'x_shell_bank', name: 'Shell Bank', icon: '🦀', desc: 'A new set piece in the Sewers: crabs guarding a fetid vole.', cost: 25 },
  { id: 'enc_thieves_den', kind: 'encounter', target: 'x_thieves_den', name: "Thieves' Den", icon: '🗝️', desc: 'A new set piece in the Gaol: sleeping cutpurses after your oil.', cost: 35 },
  { id: 'enc_rookery', kind: 'encounter', target: 'x_rookery', name: 'Rookery', icon: '🦇', desc: 'A new set piece in the Caves: a dark roost of bats.', cost: 45 },
  { id: 'kit_warrior', kind: 'kit', target: 'warrior', name: 'Vanguard: Skirmisher kit', icon: '🛡️', desc: 'Start with stones and a bola in place of the healing potion.', cost: 40 },
  { id: 'kit_mage', kind: 'kit', target: 'mage', name: 'Runecaster: Lantern kit', icon: '🔮', desc: 'Start with two oil flasks in place of the Liquid Flame.', cost: 40 },
  { id: 'kit_rogue', kind: 'kit', target: 'rogue', name: 'Nightblade: Cutpurse kit', icon: '🗡️', desc: 'Start with caltrops and a bola in place of the healing potion.', cost: 40 },
  { id: 'kit_huntress', kind: 'kit', target: 'huntress', name: 'Thornstalker: Trapper kit', icon: '🏹', desc: 'Start with caltrops and stones in place of the seeds.', cost: 40 },
  { id: 'kit_duelist', kind: 'kit', target: 'duelist', name: 'Bladedancer: Scout kit', icon: '⚔️', desc: 'Start with a mapping scroll in place of the healing potion.', cost: 40 },
  { id: 'kit_cleric', kind: 'kit', target: 'cleric', name: 'Lampbearer: Pilgrim kit', icon: '✝️', desc: 'Start with two rations and oil in place of the healing potion.', cost: 40 },
];

export const UNLOCK_BY_ID: ReadonlyMap<string, UnlockDef> = new Map(HEARTH_UNLOCKS.map((u) => [u.id, u]));

/** The alternate starting kits: one starting item swapped for these (a sidegrade, not more stuff). */
export const ALT_KITS: Record<HeroClass, { drop: string[]; add: { tpl: string; qty?: number }[] }> = {
  warrior: { drop: ['potion_healing'], add: [{ tpl: 'throwing_stone', qty: 3 }, { tpl: 'throwing_bola', qty: 1 }] },
  mage: { drop: ['potion_liquid_flame'], add: [{ tpl: 'oil_flask', qty: 2 }] },
  rogue: { drop: ['potion_healing'], add: [{ tpl: 'caltrops', qty: 1 }, { tpl: 'throwing_bola', qty: 1 }] },
  huntress: { drop: ['seed_sungrass', 'seed_earthroot'], add: [{ tpl: 'caltrops', qty: 1 }, { tpl: 'throwing_stone', qty: 3 }] },
  duelist: { drop: ['potion_healing'], add: [{ tpl: 'scroll_magic_mapping', qty: 1 }] },
  cleric: { drop: ['potion_healing'], add: [{ tpl: 'ration', qty: 2 }, { tpl: 'oil_flask', qty: 1 }] },
};

/** The starting kit for a class, with the alternate kit's swap made when it is chosen. */
export function startKit(base: readonly { tpl: string; qty?: number }[], heroClass: HeroClass, alt: boolean): { tpl: string; qty?: number }[] {
  const k = ALT_KITS[heroClass];
  if (!alt || !k) return [...base];
  return [...base.filter((e) => !k.drop.includes(e.tpl)), ...k.add];
}

export interface HearthSave {
  embers: number;
  /** Embers ever earned (for the recap and the title line). */
  earned: number;
  unlocked: string[];
  /** Classes the player has set to start with their alternate kit. */
  altKits?: string[];
}

export function emptyHearth(): HearthSave {
  return { embers: 0, earned: 0, unlocked: [] };
}

/** Omen payout: each challenge (Omen) taken adds this share to the run's embers. */
export const OMEN_EMBER_SHARE = 0.3;

/**
 * Embers for a finished run: a point per floor reached, 12 per boss felled, 25 for the win, then +30% per Omen.
 * Boss Rush and competitive matches earn none (the caller skips them).
 */
export function runEmbers(r: { deepest: number; bossesFelled: number; victory: boolean; omens: readonly ChallengeId[] | number }): number {
  const base = Math.max(0, r.deepest) + 12 * Math.max(0, r.bossesFelled) + (r.victory ? 25 : 0);
  const omens = typeof r.omens === 'number' ? r.omens : r.omens.length;
  return Math.round(base * (1 + OMEN_EMBER_SHARE * omens));
}

/** Bosses felled on the way to `deepest` (each region's last floor holds one; passing it means it fell). */
export function bossesFelledBy(deepest: number, maxDepth: number, victory: boolean): number {
  if (victory) return Math.floor(maxDepth / 5);
  return Math.max(0, Math.floor((deepest - 1) / 5));
}

export function canBuy(save: HearthSave, id: string): boolean {
  const u = UNLOCK_BY_ID.get(id);
  return Boolean(u && !save.unlocked.includes(id) && save.embers >= u.cost);
}

/** Spend embers on an unlock; returns the new save (unchanged if it can't be bought). */
export function buyUnlock(save: HearthSave, id: string): HearthSave {
  if (!canBuy(save, id)) return save;
  const u = UNLOCK_BY_ID.get(id)!;
  return { ...save, embers: save.embers - u.cost, unlocked: [...save.unlocked, id] };
}

/** The cheapest unlock not yet owned (the recap's "next unlock" line). */
export function nextUnlock(save: HearthSave): UnlockDef | null {
  return [...HEARTH_UNLOCKS].filter((u) => !save.unlocked.includes(u.id)).sort((a, b) => a.cost - b.cost)[0] ?? null;
}

export interface RunUnlocks {
  boons: string[];
  relics: string[];
  encounters: string[];
  /** Classes whose alternate kit is unlocked. */
  kits: string[];
}

/** What a run may draw on. A shared seed (daily, typed-in seed, a co-op guest's) gets the base pools only. */
export function unlocksFor(save: HearthSave | null | undefined, shared = false): RunUnlocks {
  const out: RunUnlocks = { boons: [], relics: [], encounters: [], kits: [] };
  if (!save || shared) return out;
  for (const id of save.unlocked) {
    const u = UNLOCK_BY_ID.get(id);
    if (!u) continue;
    if (u.kind === 'boon') out.boons.push(u.target);
    else if (u.kind === 'relic') out.relics.push(u.target);
    else if (u.kind === 'encounter') out.encounters.push(u.target);
    else out.kits.push(u.target);
  }
  return out;
}

/** Everything unlocked (balance harness `--unlocks all`). */
export function allUnlocks(): RunUnlocks {
  return unlocksFor({ embers: 0, earned: 0, unlocked: HEARTH_UNLOCKS.map((u) => u.id) });
}

/** Shape-check unlock lists from the wire or storage: known ids only, short. */
export function cleanUnlockList(v: unknown, known: (id: string) => boolean): string[] {
  if (!Array.isArray(v)) return [];
  return v.filter((x): x is string => typeof x === 'string' && x.length <= 40 && known(x)).slice(0, 40);
}
