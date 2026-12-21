import type { MerchantKind } from '../economy';
import type { Item } from '../types';
import { unitSalePrice } from '../inventoryRules';

/** Merchants pay this for one unit (inventoryRules.unitSalePrice; bulk sales and buyback live in merchant.ts). */
export function shopSalePrice(item: Item, merchant?: MerchantKind): number {
  return unitSalePrice(item, merchant);
}

export function sellOne(inventory: Item[], quickslots: (string | null)[], itemId: string): { item: Item; price: number } | null {
  const index = inventory.findIndex((item) => item.id === itemId);
  if (index < 0) return null;
  const item = inventory[index];
  if (item.questId || item.locked || (item.cursed && item.cursedKnown)) return null;
  if (item.stackable && item.quantity > 1) item.quantity--;
  else {
    inventory.splice(index, 1);
    for (let i = 0; i < quickslots.length; i++) if (quickslots[i] === itemId) quickslots[i] = null;
  }
  return { item, price: shopSalePrice(item) };
}
