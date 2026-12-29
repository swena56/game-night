/**
 * Items taken out of the game because another did the same job (roadmap TW-302, docs/items-1.5.md), and what a saved one
 * becomes. The Stone of Enchantment was the scroll under another name, and the Delver's Pie cost more than a ration,
 * filled less and mended less; the fourteen after them went in 1.5.
 */
import { createItemFromTemplate, ITEM_TEMPLATES } from './content';
import type { Item } from './types';

export const RETIRED: Readonly<Record<string, string>> = {
  stone_enchantment: 'scroll_enchantment',
  pasty: 'ration',
  firepot: 'potion_liquid_flame',
  potion_lanternwine: 'oil_lumen',
  potion_stoneblood: 'potion_shielding',
  potion_dusk: 'potion_invisibility',
  scroll_way_back: 'scroll_teleport',
  scroll_rage: 'scroll_terror',
  stone_aggression: 'stone_blast',
  flash_powder: 'smoke_bomb',
  chain_net: 'throwing_bola',
  wand_briars: 'wand_regrowth',
  oil_gravewax: 'oil_hunters',
  oil_frostwick: 'oil_spitfire',
  food_cistern_broth: 'honeyed_stew',
  food_miners_stew: 'meat_pie',
};

/** What a saved piece had earned, and keeps in its new shape. */
const KEPT = [
  'level', 'rarity', 'affixes', 'enchant', 'glyph', 'edges', 'charges', 'maxCharges', 'surgeApplied', 'identified', 'cursed', 'cursedKnown',
  'acquired', 'locked', 'favorite', 'junk', 'questId', 'transmuted', 'imbued', 'retunes', 'socketedRune',
] as const satisfies readonly (keyof Item)[];

/** Turn every retired item in a saved run into the one that took its place, wherever it lies. Ids and marks stay. */
export function replaceRetired(node: unknown): void {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const v of node) replaceRetired(v);
    return;
  }
  const it = node as Partial<Item>;
  const was = it.templateId;
  const now = typeof was === 'string' && Object.hasOwn(RETIRED, was) ? RETIRED[was] : undefined;
  if (now && typeof it.id === 'string') {
    // what is drunk or read under a label stays known: the old one could be read off the bottle
    const next: Item = createItemFromTemplate(now, it.id, { quantity: Math.max(1, it.quantity ?? 1), identified: true });
    for (const k of KEPT) if (it[k] !== undefined) Object.assign(next, { [k]: it[k] });
    // a finer piece is worth as much more than a plain one as it was
    if (it.rarity && it.value) next.value = Math.max(next.value, it.value);
    if (it.title && it.name) next.title = it.title.replace(it.name, next.name);
    for (const k of Object.keys(it)) delete (it as Record<string, unknown>)[k];
    Object.assign(it, next);
    return;
  }
  for (const [k, v] of Object.entries(node)) if (k !== 'tiles' && k !== 'log') replaceRetired(v);
}

/** Is this the id of anything there is? A saved list can name what has gone. */
export function currentTemplate(id: string): string | undefined {
  const now = Object.hasOwn(RETIRED, id) ? RETIRED[id] : id;
  return ITEM_TEMPLATES[now] ? now : undefined;
}
