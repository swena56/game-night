/** What the healing potion key does: the potion to drink, or why there is nothing to drink. Never names an unread potion. */
import type { Hero, Item } from '../core/types';
import { hasRelic } from '../core/relics';

const CURED = ['poison', 'bleeding', 'crippled', 'weakness'];

export function healPotionFor(hero: Hero, known: (it: Item) => boolean): { item: Item } | { why: string } {
  const item = hero.inventory.find((i) => i.templateId === 'potion_healing' && known(i));
  if (!item) return { why: 'You carry no Potion of Healing that you know of.' };
  const helps = hero.hp < hero.maxHp || hero.statuses.some((s) => CURED.includes(s.kind)) || hasRelic(hero, 'blood_canticle');
  return helps ? { item } : { why: 'You are at full health. The potion stays corked.' };
}
