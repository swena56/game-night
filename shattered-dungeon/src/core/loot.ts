/**
 * Loot that changes play (gameplay depth round 2, phase 3): weapon family traits and upgrade edges.
 *
 * - Every weapon family has one passive trait next to its active art, so the weapon you carry changes what you look
 *   for in a fight (a spear wants foes mid-wind-up, a dagger wants a flank, a sword wants to be missed).
 * - Reading a Scroll of Upgrade that takes a weapon or armor to +2 or +4 offers a choice of two edges for it, in
 *   place of a plain number. Edges stay on the item (`item.edges`).
 *
 * All rules are pure and read by shared combat code, so solo and co-op agree. Matches ignore edges and traits.
 */
import { hashSeed, SeededRNG } from './rng';
import type { Item } from './types';

export type WeaponFamily = 'spear' | 'axe' | 'dagger' | 'mace' | 'sword';

export interface WeaponTraitDef {
  family: WeaponFamily;
  name: string;
  icon: string;
  text: string;
}

export const WEAPON_TRAITS: Record<WeaponFamily, WeaponTraitDef> = {
  spear: { family: 'spear', name: 'Brace', icon: '🔱', text: '+20% damage to a foe that is winding up a move or charging.' },
  axe: { family: 'axe', name: 'Splitter', icon: '🪓', text: '+20% damage to a shelled, shielded or warded foe, and it cracks a crab’s shell.' },
  dagger: { family: 'dagger', name: 'Knife Work', icon: '🗡️', text: 'Your flank and opening bonuses are +10% larger.' },
  mace: { family: 'mace', name: 'Concuss', icon: '🔨', text: '+20% damage to a staggered, recovering or paralysed foe.' },
  sword: { family: 'sword', name: 'Riposte', icon: '⚔️', text: 'When a foe misses you outright, your next hit deals +20%.' },
};

/** The weapon family of an item (same rules as the weapon arts). */
export function weaponFamily(weapon: Pick<Item, 'templateId'> | null | undefined): WeaponFamily | null {
  if (!weapon) return null;
  const id = weapon.templateId.toLowerCase();
  if (id.includes('spear') || id.includes('glaive') || id.includes('pike')) return 'spear';
  if (id.includes('axe')) return 'axe';
  if (id.includes('dagger') || id.includes('dirk') || id.includes('sai') || id.includes('assassin')) return 'dagger';
  if (id.includes('mace') || id.includes('hammer') || id.includes('staff') || id.includes('cudgel')) return 'mace';
  return 'sword';
}

export function weaponTrait(weapon: Item | null | undefined): WeaponTraitDef | null {
  if (!weapon || weapon.category !== 'weapon') return null;
  const f = weaponFamily(weapon);
  return f ? WEAPON_TRAITS[f] : null;
}

// ---------------------------------------------------------------------------------------------------------------
// Upgrade edges
// ---------------------------------------------------------------------------------------------------------------

export interface EdgeDef {
  id: string;
  name: string;
  icon: string;
  slot: 'weapon' | 'armor';
  text: string;
}

export const EDGE_DEFS: readonly EdgeDef[] = [
  { id: 'keen', name: 'Keen', icon: '🎯', slot: 'weapon', text: '+15% accuracy.' },
  { id: 'vicious', name: 'Vicious', icon: '🩸', slot: 'weapon', text: '+1 maximum damage and +10% accuracy.' },
  { id: 'sundering', name: 'Sundering', icon: '💢', slot: 'weapon', text: 'One hit in five leaves the foe Vulnerable for 2 turns.' },
  { id: 'warded', name: 'Warded', icon: '🛡️', slot: 'armor', text: 'Grazes against you deal no damage.' },
  { id: 'swift', name: 'Swift', icon: '🪶', slot: 'armor', text: 'You move 10% faster.' },
  { id: 'tempered', name: 'Tempered', icon: '⚒️', slot: 'armor', text: '+1 armor.' },
];

export const EDGE_BY_ID: ReadonlyMap<string, EdgeDef> = new Map(EDGE_DEFS.map((e) => [e.id, e]));

/** Upgrade levels that offer an edge. */
export const EDGE_LEVELS: readonly number[] = [2, 4];

/** Two edges on offer for this item at this level, the same every time for the same item. */
export function edgeOptions(item: Pick<Item, 'id' | 'category' | 'edges'>, level: number): string[] {
  if (item.category !== 'weapon' && item.category !== 'armor') return [];
  const rng = new SeededRNG((hashSeed(item.id) ^ hashSeed(`edge-${level}`)) >>> 0);
  const pool = EDGE_DEFS.filter((e) => e.slot === item.category && !(item.edges ?? []).includes(e.id)).map((e) => e.id);
  return rng.shuffle(pool).slice(0, 2);
}

export function hasEdge(item: Item | null | undefined, id: string): boolean {
  return Boolean(item?.edges?.includes(id));
}

/** Put an edge on an item; false if it is not one of the item's slot or already there. */
export function applyEdge(item: Item, id: string): boolean {
  const def = EDGE_BY_ID.get(id);
  if (!def || def.slot !== item.category || item.edges?.includes(id)) return false;
  item.edges = [...(item.edges ?? []), id];
  if (id === 'vicious') item.maxDmg = (item.maxDmg ?? 4) + 1;
  return true;
}

/** What a bot picks: the first option in its order of taste. */
const BOT_EDGE_ORDER = ['vicious', 'keen', 'sundering', 'tempered', 'warded', 'swift'];
export function botEdgePick(options: readonly string[]): string | undefined {
  return [...options].sort((a, b) => BOT_EDGE_ORDER.indexOf(a) - BOT_EDGE_ORDER.indexOf(b))[0];
}

// ---------------------------------------------------------------------------------------------------------------
// #48: Weapon family mastery challenges (cosmetic weapon trims & codex lore)
// ---------------------------------------------------------------------------------------------------------------

export interface WeaponMasteryDef {
  family: WeaponFamily;
  id: string;
  name: string;
  goalText: string;
  target: number;
  trimName: string;
  trimColor: string;
  lore: string;
}

export const WEAPON_MASTERY_DEFS: Record<WeaponFamily, WeaponMasteryDef> = {
  spear: {
    family: 'spear',
    id: 'mastery_spear',
    name: 'Phalanx Reach',
    goalText: 'Defeat 25 foes with spears at max reach (2 tiles).',
    target: 25,
    trimName: 'Gilded Ferrule',
    trimColor: '#fbbf24',
    lore: 'The Ashwarden pikemen swore never to let a beast inside the length of a shaft.',
  },
  axe: {
    family: 'axe',
    id: 'mastery_axe',
    name: 'Shieldbreaker',
    goalText: 'Defeat 25 shelled, shielded, or armored foes with axes.',
    target: 25,
    trimName: 'Runed Bevel',
    trimColor: '#f87171',
    lore: 'Forge-masters notch their bearded axes for every iron carapace split in two.',
  },
  dagger: {
    family: 'dagger',
    id: 'mastery_dagger',
    name: 'Unseen Edge',
    goalText: 'Defeat 30 foes with surprise or flanking dagger strikes.',
    target: 30,
    trimName: 'Obsidian Tang',
    trimColor: '#a78bfa',
    lore: 'A true Nightblade leaves no witness to name the steel.',
  },
  mace: {
    family: 'mace',
    id: 'mastery_mace',
    name: 'Bellringer',
    goalText: 'Defeat 25 staggered, stunned, or recovering foes with maces.',
    target: 25,
    trimName: 'Brass Pommel',
    trimColor: '#f59e0b',
    lore: 'When the flanged head rings against stone, even golems forget to stand.',
  },
  sword: {
    family: 'sword',
    id: 'mastery_sword',
    name: "Bladedancer's Cadence",
    goalText: 'Defeat 25 foes with riposte-empowered sword strikes.',
    target: 25,
    trimName: 'Silver Fuller',
    trimColor: '#93c5fd',
    lore: 'The Bladedancers of the High Court measured mastery by the stillness after a parry.',
  },
};

/** Record a weapon-family mastery feat kill; returns updated progress map and whether it newly unlocked. */
export function recordWeaponMasteryKill(
  progress: Record<string, number> | undefined,
  family: WeaponFamily | null | undefined,
  conditionMet: boolean
): { progress: Record<string, number>; unlockedNow: boolean } {
  const next = { ...(progress ?? {}) };
  if (!family || !conditionMet) return { progress: next, unlockedNow: false };
  const def = WEAPON_MASTERY_DEFS[family];
  const prev = next[family] ?? 0;
  const cur = prev + 1;
  next[family] = cur;
  return { progress: next, unlockedNow: prev < def.target && cur >= def.target };
}

export function isWeaponMasteryUnlocked(progress: Record<string, number> | undefined, family: WeaponFamily): boolean {
  return (progress?.[family] ?? 0) >= WEAPON_MASTERY_DEFS[family].target;
}

/** Cosmetic trim unlocked for the equipped weapon's family, or null if not yet mastered. */
export function weaponTrimFor(
  progress: Record<string, number> | undefined,
  weapon: Pick<Item, 'templateId'> | null | undefined
): { trimName: string; trimColor: string; lore: string } | null {
  const fam = weaponFamily(weapon);
  if (!fam || !isWeaponMasteryUnlocked(progress, fam)) return null;
  const def = WEAPON_MASTERY_DEFS[fam];
  return { trimName: def.trimName, trimColor: def.trimColor, lore: def.lore };
}
