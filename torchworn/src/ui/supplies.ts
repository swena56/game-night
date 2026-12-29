/** The refill and eat buttons on the health panel: which supply they use, how many are left, and why they would hold back. */
import { foodFill, hungerOf } from '../core/hunger';
import { OIL_FLASK, TORCH_MAX, torchFuel } from '../core/light';
import type { Hero, Item } from '../core/types';

export interface Supply { item: Item | null; count: number; why: string | null }

const count = (items: Item[]) => items.reduce((n, i) => n + i.quantity, 0);

/** Plain oil before the coloured kinds, which are worth choosing by hand. */
const OIL_ORDER = ['oil_flask', 'oil_flask_large'];

export function oilSupply(hero: Hero): Supply {
  const oils = hero.inventory.filter((i) => i.category === 'fuel');
  const rank = (i: Item) => (OIL_ORDER.includes(i.templateId) ? OIL_ORDER.indexOf(i.templateId) : 9);
  const item = [...oils].sort((a, b) => rank(a) - rank(b))[0] ?? null;
  const spills = torchFuel(hero) + OIL_FLASK / 2 > TORCH_MAX;
  return { item, count: count(oils), why: !item ? 'You carry no lamp oil.' : spills ? 'Your torch is nearly full: most of the flask would spill.' : null };
}

/** The most filling food that wastes nothing, else the smallest; raw meat only when there is nothing safer. */
export function foodSupply(hero: Hero): Supply {
  const foods = hero.inventory.filter((i) => i.category === 'food');
  const safe = foods.filter((i) => i.templateId !== 'mystery_meat');
  const hunger = hungerOf(hero);
  const fill = (i: Item) => foodFill(i.templateId);
  const bySize = [...(safe.length ? safe : foods)].sort((a, b) => fill(a) - fill(b));
  const item = bySize.filter((i) => fill(i) <= hunger).pop() ?? bySize[0] ?? null;
  const wasted = item !== null && hero.hp >= hero.maxHp && hunger < fill(item) / 2;
  return { item, count: count(foods), why: !item ? 'You carry no food.' : wasted ? 'You are not hungry enough to need a meal yet.' : null };
}
