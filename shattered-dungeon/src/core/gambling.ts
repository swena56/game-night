/**
 * #60: Gold-sink gambling / mystery curio chests.
 * Shady subterranean peddler / curio chest where players wager surplus gold for a chance at Mythic Awakening sparks
 * or high-tier gear.
 */
import { createItemFromTemplate, ITEM_TEMPLATES } from './content';
import { addToPack } from './inventoryRules';
import { applyRarity, rollLoot } from './itemRarity';
import type { SeededRNG } from './rng';
import type { Hero, Item } from './types';

export type GambleTier = 'curio' | 'gilded' | 'mythic_coffer';

export interface GambleTierDef {
  id: GambleTier;
  name: string;
  cost: number;
  sparkChance: number;
  description: string;
}

export const GAMBLE_TIERS: Record<GambleTier, GambleTierDef> = {
  curio: {
    id: 'curio',
    name: 'Shady Curio Box',
    cost: 150,
    sparkChance: 0.12,
    description: '150g — Uncommon/Rare gear, rings, or a 12% chance at a Mythic Awakening Spark.',
  },
  gilded: {
    id: 'gilded',
    name: 'Gilded Mystery Chest',
    cost: 400,
    sparkChance: 0.25,
    description: '400g — Rare/Epic gear, runes, or a 25% chance at a Mythic Awakening Spark.',
  },
  mythic_coffer: {
    id: 'mythic_coffer',
    name: 'Abyssal Relic Coffer',
    cost: 800,
    sparkChance: 0.45,
    description: '800g — Epic/Legendary gear or a 45% chance at a Mythic Awakening Spark.',
  },
};

export interface GambleOutcome {
  tier: GambleTier;
  cost: number;
  item: Item;
  isSpark: boolean;
  jackpot: boolean;
}

const GEAR_POOL = Object.values(ITEM_TEMPLATES)
  .filter((t) => (t.category === 'weapon' || t.category === 'armor' || t.category === 'ring' || t.category === 'wand') && !t.alwaysIdentified && t.templateId !== 'mages_staff')
  .map((t) => t.templateId);

/**
 * Wager gold on a mystery curio chest. Deducts gold and adds the won item to the hero's backpack.
 */
export function gambleMysteryChest(
  hero: Hero,
  tier: GambleTier,
  rng: SeededRNG,
  allocId: () => string,
  depth: number,
  seed: string | number = 1
): { ok: true; value: GambleOutcome } | { ok: false; reason: string } {
  const def = GAMBLE_TIERS[tier];
  if (hero.gold < def.cost) {
    return { ok: false, reason: `Not enough gold (need ${def.cost}g).` };
  }
  hero.gold -= def.cost;

  const isSpark = rng.chance(def.sparkChance);
  let item: Item;
  let jackpot = isSpark;

  if (isSpark) {
    item = createItemFromTemplate('awakening_spark', allocId(), { identified: true });
  } else {
    const tpl = rng.pick(GEAR_POOL);
    item = createItemFromTemplate(tpl, allocId(), { identified: true });
    rollLoot(item, Math.max(depth, tier === 'mythic_coffer' ? 18 : tier === 'gilded' ? 12 : 6), 'elite', seed);
    if (tier === 'mythic_coffer') {
      const rar = rng.chance(0.35) ? 'legendary' : 'epic';
      applyRarity(item, rar, rng);
      if (rar === 'legendary') jackpot = true;
    } else if (tier === 'gilded' && rng.chance(0.3)) {
      applyRarity(item, 'epic', rng);
    }
  }

  addToPack(hero, item, true);
  return { ok: true, value: { tier, cost: def.cost, item, isSpark, jackpot } };
}
