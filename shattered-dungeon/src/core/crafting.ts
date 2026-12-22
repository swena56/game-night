/**
 * #58: Salvage material crafting.
 * Converts salvaged/auto-salvaged junk gear into Scrap and Arcane Dust used at merchants or camp anvils
 * to reinforce gear (+1 level) or re-roll affixes.
 */
import { applyRarity, hasRarity, itemRarity, rarityRank } from './itemRarity';
import type { SeededRNG } from './rng';
import type { Hero, Item } from './types';

export const SCRAP_REINFORCE_COST = 3;
export const SCRAP_REINFORCE_CAP = 3;
export const DUST_REROLL_COST = 2;

export interface MaterialYield {
  scrap: number;
  arcaneDust: number;
}

/** Compute Scrap and Arcane Dust yielded when salvaging an item. */
export function salvageMaterialYield(item: Item): MaterialYield {
  if (!hasRarity(item)) return { scrap: 0, arcaneDust: 0 };
  const qty = Math.max(1, item.quantity);
  const rank = rarityRank(itemRarity(item));
  const tier = Math.max(1, item.tier ?? 1);
  const scrap = Math.max(1, Math.floor((tier + Math.max(0, item.level)) / 2) + (rank >= 1 ? 1 : 0)) * qty;
  const hasMagic = Boolean(item.enchant || item.glyph || item.affixes?.length || rank >= 2);
  const arcaneDust = hasMagic ? Math.max(1, rank) * qty : 0;
  return { scrap, arcaneDust };
}

/** Add salvage materials from an item to the hero's material pouch. */
export function grantSalvageMaterials(hero: Pick<Hero, 'salvageMaterials'>, item: Item): MaterialYield {
  const yielded = salvageMaterialYield(item);
  if (yielded.scrap === 0 && yielded.arcaneDust === 0) return yielded;
  const cur = hero.salvageMaterials ?? (hero.salvageMaterials = { scrap: 0, arcaneDust: 0 });
  cur.scrap += yielded.scrap;
  cur.arcaneDust += yielded.arcaneDust;
  return yielded;
}

/** Spend Scrap to reinforce/repair a weapon or armor (+1 level up to +3). */
export function reinforceWithScrap(hero: Hero, item: Item): { ok: true; cost: number } | { ok: false; reason: string } {
  if (item.category !== 'weapon' && item.category !== 'armor') {
    return { ok: false, reason: 'Only weapons and armor can be reinforced with Scrap.' };
  }
  if (item.cursed && item.cursedKnown) {
    return { ok: false, reason: 'Lift the curse before reinforcing.' };
  }
  if (item.level >= SCRAP_REINFORCE_CAP) {
    return { ok: false, reason: `${item.name} is already reinforced to +${SCRAP_REINFORCE_CAP} or higher.` };
  }
  const mats = hero.salvageMaterials ?? { scrap: 0, arcaneDust: 0 };
  if (mats.scrap < SCRAP_REINFORCE_COST) {
    return { ok: false, reason: `Need ${SCRAP_REINFORCE_COST} Scrap (have ${mats.scrap}).` };
  }
  mats.scrap -= SCRAP_REINFORCE_COST;
  hero.salvageMaterials = mats;
  item.level += 1;
  return { ok: true, cost: SCRAP_REINFORCE_COST };
}

/** Spend Arcane Dust to re-roll affixes on an item of Uncommon+ rarity. */
export function rerollAffixesWithDust(
  hero: Hero,
  item: Item,
  rng: SeededRNG
): { ok: true; cost: number; affixes: string[] } | { ok: false; reason: string } {
  if (!hasRarity(item)) return { ok: false, reason: 'That item cannot hold affixes.' };
  if (item.cursed && item.cursedKnown) return { ok: false, reason: 'Lift the curse before re-rolling affixes.' };
  const rarity = itemRarity(item);
  if (rarity === 'common') return { ok: false, reason: 'Common items have no affixes to re-roll.' };
  const mats = hero.salvageMaterials ?? { scrap: 0, arcaneDust: 0 };
  if (mats.arcaneDust < DUST_REROLL_COST) {
    return { ok: false, reason: `Need ${DUST_REROLL_COST} Arcane Dust (have ${mats.arcaneDust}).` };
  }
  mats.arcaneDust -= DUST_REROLL_COST;
  hero.salvageMaterials = mats;
  item.affixes = undefined;
  applyRarity(item, rarity, rng);
  return { ok: true, cost: DUST_REROLL_COST, affixes: item.affixes ?? [] };
}
