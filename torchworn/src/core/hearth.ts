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
import type { ChallengeId, HeroClass, SubclassId } from './types';

export type UnlockKind = 'boon' | 'relic' | 'encounter' | 'kit' | 'mode';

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
  // Tier-2 Hearth horizontal expansion (more relics, standalone/endless modes)
  { id: 'relic_mirror_shackle', kind: 'relic', target: 'mirror_shackle', name: 'Mirror Shackle', icon: '🔗', desc: 'A relic guardians can offer: Moments hit far harder and feed the torch, everything else hits softer.', cost: 65 },
  { id: 'relic_torch_lens', kind: 'relic', target: 'torch_lens', name: "Torch-Eater's Lens", icon: '🔎', desc: 'A relic guardians can offer: surprise and critical blows give oil and nerve, and a Bright torch burns faster.', cost: 65 },
  { id: 'relic_echoing_bell', kind: 'relic', target: 'echoing_bell', name: 'Echoing Bell', icon: '🔔', desc: 'A relic guardians can offer: elite and guardian kills refill your art and shield you, and foes notice you sooner.', cost: 70 },
  { id: 'mode_abyssal_start', kind: 'mode', target: 'abyssal_start', name: 'Abyssal Gate Charter', icon: '🌀', desc: 'Opens the Abyssal Descent (floor 26 on, at level 20) before you have ever finished the full one.', cost: 80 },
];

export const UNLOCK_BY_ID: ReadonlyMap<string, UnlockDef> = new Map(HEARTH_UNLOCKS.map((u) => [u.id, u]));

/** #42: Alternate starting loadouts per class (weapon + item kit), unlocked via Hearth or milestones. */
export interface AltLoadoutDef {
  heroClass: HeroClass;
  unlockId: string;
  name: string;
  desc: string;
  milestoneDesc: string;
  /** Alternate starting weapon template (or null to keep base weapon + extra spell/wand). */
  weapon: string | null;
  drop: string[];
  add: { tpl: string; qty?: number }[];
}

export const ALT_LOADOUTS: Record<HeroClass, AltLoadoutDef> = {
  warrior: {
    heroClass: 'warrior',
    unlockId: 'kit_warrior',
    name: 'Vanguard: Skirmisher Loadout',
    desc: 'Start with a Spear, stones, and a bola in place of the shortsword and healing potion.',
    milestoneDesc: 'Reach Floor 5 or spend 40 Embers.',
    weapon: 'spear',
    drop: ['potion_healing'],
    add: [{ tpl: 'throwing_stone', qty: 3 }, { tpl: 'throwing_bola', qty: 1 }],
  },
  mage: {
    heroClass: 'mage',
    unlockId: 'kit_mage',
    name: 'Runecaster: Pyromancer Loadout',
    desc: 'Start with a Wand of Cinders and two oil flasks in place of the Liquid Flame.',
    milestoneDesc: 'Defeat 1 boss or spend 40 Embers.',
    weapon: null,
    drop: ['potion_liquid_flame'],
    add: [{ tpl: 'wand_fireblast', qty: 1 }, { tpl: 'oil_flask', qty: 2 }],
  },
  rogue: {
    heroClass: 'rogue',
    unlockId: 'kit_rogue',
    name: 'Nightblade: Cutpurse Loadout',
    desc: 'Start with a Dirk, caltrops, and a bola in place of the dagger and healing potion.',
    milestoneDesc: 'Reach Floor 5 or spend 40 Embers.',
    weapon: 'dirk',
    drop: ['potion_healing'],
    add: [{ tpl: 'caltrops', qty: 1 }, { tpl: 'throwing_bola', qty: 1 }],
  },
  huntress: {
    heroClass: 'huntress',
    unlockId: 'kit_huntress',
    name: 'Thornstalker: Trapper Loadout',
    desc: 'Start with Sai, caltrops, and stones in place of studded knuckles and seeds.',
    milestoneDesc: 'Defeat 1 boss or spend 40 Embers.',
    weapon: 'sai',
    drop: ['seed_sungrass', 'seed_earthroot'],
    add: [{ tpl: 'caltrops', qty: 1 }, { tpl: 'throwing_stone', qty: 3 }],
  },
  duelist: {
    heroClass: 'duelist',
    unlockId: 'kit_duelist',
    name: 'Bladedancer: Cleaver Loadout',
    desc: 'Start with a Hand Axe and a mapping scroll in place of the rapier and healing potion.',
    milestoneDesc: 'Reach Floor 5 or spend 40 Embers.',
    weapon: 'hand_axe',
    drop: ['potion_healing'],
    add: [{ tpl: 'scroll_magic_mapping', qty: 1 }],
  },
  cleric: {
    heroClass: 'cleric',
    unlockId: 'kit_cleric',
    name: 'Lampbearer: Pilgrim Loadout',
    desc: 'Start with a Mace, two rations, and oil in place of the cudgel and healing potion.',
    milestoneDesc: 'Defeat 1 boss or spend 40 Embers.',
    weapon: 'mace',
    drop: ['potion_healing'],
    add: [{ tpl: 'ration', qty: 2 }, { tpl: 'oil_flask', qty: 1 }],
  },
};

/** The alternate starting kits: one starting item swapped for these (a sidegrade, not more stuff). */
export const ALT_KITS: Record<HeroClass, { drop: string[]; add: { tpl: string; qty?: number }[] }> = {
  warrior: { drop: ALT_LOADOUTS.warrior.drop, add: ALT_LOADOUTS.warrior.add },
  mage: { drop: ALT_LOADOUTS.mage.drop, add: ALT_LOADOUTS.mage.add },
  rogue: { drop: ALT_LOADOUTS.rogue.drop, add: ALT_LOADOUTS.rogue.add },
  huntress: { drop: ALT_LOADOUTS.huntress.drop, add: ALT_LOADOUTS.huntress.add },
  duelist: { drop: ALT_LOADOUTS.duelist.drop, add: ALT_LOADOUTS.duelist.add },
  cleric: { drop: ALT_LOADOUTS.cleric.drop, add: ALT_LOADOUTS.cleric.add },
};

/** #42: Starting weapon template for a class, honoring the alternate loadout when selected. */
export function startWeapon(baseWeapon: string, heroClass: HeroClass, alt: boolean): string {
  if (!alt) return baseWeapon;
  return ALT_LOADOUTS[heroClass]?.weapon ?? baseWeapon;
}

/** The starting kit for a class, with the alternate kit's swap made when it is chosen. */
export function startKit(base: readonly { tpl: string; qty?: number }[], heroClass: HeroClass, alt: boolean): { tpl: string; qty?: number }[] {
  const k = ALT_KITS[heroClass];
  if (!alt || !k) return [...base];
  return [...base.filter((e) => !k.drop.includes(e.tpl)), ...k.add];
}

/** #47: Physical trophies for defeated bosses in the Hearth trophy room. */
export interface TrophyDef {
  id: string;
  bossKind: string;
  name: string;
  icon: string;
  pedestal: string;
  lore: string;
}

export const TROPHY_DEFS: readonly TrophyDef[] = [
  { id: 'trophy_mire', bossKind: 'mire_sovereign', name: 'Crown of Silt', icon: '🟢', pedestal: 'Cistern Pedestal', lore: 'Dredged from the Mire Sovereign’s flooded throne.' },
  { id: 'trophy_vex', bossKind: 'razor_phantom', name: 'Shattered Shackles', icon: '⛓️', pedestal: 'Gaol Pedestal', lore: 'Vex’s phantom chains, bound in cold iron.' },
  { id: 'trophy_colossus', bossKind: 'ironclad_colossus', name: 'Dynamo Core', icon: '💎', pedestal: 'Forge Pedestal', lore: 'A humming crystal heart pried from the Ironclad Colossus.' },
  { id: 'trophy_auric', bossKind: 'sovereign_auric', name: 'Gilded Signet', icon: '👑', pedestal: 'Court Pedestal', lore: 'Sovereign Auric’s heavy seal, still warm with ember-gold.' },
  { id: 'trophy_vaelor', bossKind: 'vaelor', name: 'Horn of the Eclipse', icon: '👁️', pedestal: 'Abyssal Pedestal', lore: 'A splinter of Vaelor’s crown, quenched in dawnlight.' },
  { id: 'trophy_ascender', bossKind: 'ascender', name: 'Sunlit Lantern', icon: '🌟', pedestal: 'Hearth Mantle', lore: 'Carried back to the surface with the Crown of the Shattered Heart.' },
];

export const TROPHY_BY_BOSS: ReadonlyMap<string, TrophyDef> = new Map(TROPHY_DEFS.map((t) => [t.bossKind, t]));

/** Endless Abyssal Descent milestones commemorated in the Hearth. */
export const ABYSSAL_MILESTONE_DEFS: readonly { id: string; name: string; icon: string; desc: string }[] = [
  { id: 'trophy_abyss_30', name: 'Abyssal Pioneer', icon: '🌀', desc: 'Clear Floor 30 in Endless Depths.' },
  { id: 'trophy_abyss_40', name: 'Deepest Echo', icon: '🌒', desc: 'Clear Floor 40 in Endless Depths.' },
  { id: 'trophy_abyss_50', name: 'Heart of the Abyss', icon: '🌑', desc: 'Clear Floor 50 in Endless Depths.' },
  { id: 'trophy_rush_endless', name: 'Endless Gauntlet', icon: '🌋', desc: 'Defeat Stage 10+ in Endless Boss Rush.' },
];

/** Repeatable cosmetic Guild Charters bought with Embers once main Hearth unlocks fill out (never grants combat power). */
export const CHARTER_COST = 45;
export const ABYSSAL_CHARTERS: readonly { id: string; name: string; icon: string; lore: string }[] = [
  { id: 'charter_cinder', name: 'Cinder Guild Writ', icon: '🏮', lore: 'Your Hearth bears the warm brass seal of the Cinder Watch.' },
  { id: 'charter_lantern', name: 'Lantern-Keepers Oath', icon: '🕯️', lore: 'A commemorative lantern ribbon hung by deep delvers.' },
  { id: 'charter_echo', name: 'Chronicle of Echoes', icon: '📜', lore: 'Another leaf bound into the Hearth’s chronicle of the Abyss.' },
  { id: 'charter_dawn', name: 'Vigil Until Dawn', icon: '🌅', lore: 'No promise of ease — only proof you stepped back toward the dark.' },
];

/** #47: A plaque recording a victorious build in the Hearth. */
export interface RunMemorial {
  id: string;
  date: string;
  heroName: string;
  heroClass: HeroClass;
  subclass: SubclassId;
  level: number;
  deepest: number;
  turns: number;
  score: number;
  weaponName?: string;
  armorName?: string;
  relics: string[];
}

export const MAX_MEMORIALS = 20;

export interface HearthSave {
  embers: number;
  /** Embers ever earned (for the recap and the title line). */
  earned: number;
  unlocked: string[];
  /** Classes the player has set to start with their alternate kit. */
  altKits?: string[];
  /** #47: Unlocked boss trophy ids. */
  trophies?: string[];
  /** #47: Plaques recording victorious builds. */
  memorials?: RunMemorial[];
  /** #48: Weapon family mastery feat kill counts. */
  weaponMastery?: Record<string, number>;
  /** Endless milestones earned below Floor 25 or in Endless Boss Rush. */
  endlessMilestones?: string[];
  /** Repeatable Hearth Guild Charters bought (purely commemorative chronicle sink). */
  charterCount?: number;
  charters?: string[];
}

export function emptyHearth(): HearthSave {
  return { embers: 0, earned: 0, unlocked: [], trophies: [], memorials: [], weaponMastery: {}, endlessMilestones: [], charterCount: 0, charters: [] };
}

/** Record Endless Depths milestones onto the Hearth save. */
export function recordEndlessMilestones(save: HearthSave, ids: readonly string[]): HearthSave {
  const cur = new Set(save.endlessMilestones ?? []);
  let changed = false;
  for (const id of ids) {
    if (ABYSSAL_MILESTONE_DEFS.some((m) => m.id === id) && !cur.has(id)) {
      cur.add(id);
      changed = true;
    }
  }
  return changed ? { ...save, endlessMilestones: [...cur] } : save;
}

export function canBuyCharter(save: HearthSave): boolean {
  return save.embers >= CHARTER_COST;
}

export function buyCharter(save: HearthSave, charterId?: string): HearthSave {
  if (!canBuyCharter(save)) return save;
  const pick = ABYSSAL_CHARTERS.find((c) => c.id === charterId) ?? ABYSSAL_CHARTERS[(save.charterCount ?? 0) % ABYSSAL_CHARTERS.length];
  const prev = save.charters ?? [];
  const nextCharters = prev.includes(pick.id) ? prev : [...prev, pick.id];
  return {
    ...save,
    embers: save.embers - CHARTER_COST,
    charterCount: (save.charterCount ?? 0) + 1,
    charters: nextCharters,
  };
}

/** #47: Record a defeated boss (by bossKind or trophy id) into the Hearth trophy room. */
export function recordTrophy(save: HearthSave, bossOrTrophyId: string): HearthSave {
  const def = TROPHY_BY_BOSS.get(bossOrTrophyId) ?? TROPHY_DEFS.find((t) => t.id === bossOrTrophyId);
  if (!def) return save;
  const cur = save.trophies ?? [];
  if (cur.includes(def.id)) return save;
  return { ...save, trophies: [...cur, def.id] };
}

/** #47: Record a victorious run memorial plaque, keeping the top MAX_MEMORIALS by score. */
export function recordMemorial(save: HearthSave, memorial: RunMemorial): HearthSave {
  const existing = (save.memorials ?? []).filter((m) => m.id !== memorial.id);
  const next = [memorial, ...existing].sort((a, b) => b.score - a.score || a.turns - b.turns).slice(0, MAX_MEMORIALS);
  return { ...save, memorials: next };
}

/** #48: add one run's feat kills to the lifetime counts. */
export function recordMastery(save: HearthSave, kills: Record<string, number> | undefined): HearthSave {
  const total = { ...(save.weaponMastery ?? {}) };
  for (const [family, n] of Object.entries(kills ?? {})) if (n > 0) total[family] = (total[family] ?? 0) + n;
  return { ...save, weaponMastery: total };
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

export function unlockedModes(save: HearthSave | null | undefined, shared = false): string[] {
  if (!save || shared) return [];
  return save.unlocked
    .map((id) => UNLOCK_BY_ID.get(id))
    .filter((u): u is UnlockDef => Boolean(u && u.kind === 'mode'))
    .map((u) => u.target);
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
