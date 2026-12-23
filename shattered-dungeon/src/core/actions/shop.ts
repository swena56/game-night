import type { MerchantKind } from '../economy';
import type { Item } from '../types';
import { unitSalePrice } from '../inventoryRules';

/** Merchants pay this for one unit (inventoryRules.unitSalePrice; bulk sales and buyback live in merchant.ts). */
export function shopSalePrice(item: Item, merchant?: MerchantKind): number {
  return unitSalePrice(item, merchant);
}

