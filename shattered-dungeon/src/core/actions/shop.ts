import type { Item } from '../types';

/** Merchants buy one unit at a time, at the same price shown in the shop. */
export function shopSalePrice(item: Item): number {
  return Math.max(5, Math.round((item.value + item.level * 25) * 0.5));
}

export function sellOne(inventory: Item[], quickslots: (string | null)[], itemId: string): { item: Item; price: number } | null {
  const index = inventory.findIndex((item) => item.id === itemId);
  if (index < 0) return null;
  const item = inventory[index];
  if (item.questId || (item.cursed && item.cursedKnown)) return null;
  if (item.stackable && item.quantity > 1) item.quantity--;
  else {
    inventory.splice(index, 1);
    for (let i = 0; i < quickslots.length; i++) if (quickslots[i] === itemId) quickslots[i] = null;
  }
  return { item, price: shopSalePrice(item) };
}
