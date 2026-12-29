/**
 * The item compendium: every template with what it is, what it does and where it comes from. Where an item is found is
 * read from the same tables that place it wherever such a table exists, so the page can't drift from the rules.
 */
import { ALCHEMY_RECIPES, ITEM_TEMPLATES, REGION_META } from './content';
import { MERCHANT_DEFS, type MerchantKind } from './economy';
import { EXPANSION_BY_ID } from './expansionItems';
import { LEGENDARY_BY_ID } from './legendaryData';
import { wareLists } from './merchantStock';
import { FOUND_ITEM_BY_ID } from './regionalItems';
import { RUNE_TEMPLATES } from './runes';
import type { ItemCategory, RegionId } from './types';

export interface CompendiumEntry {
  id: string;
  name: string;
  category: ItemCategory;
  tier?: number;
  color: string;
  text: string;
  /** Plain lines: where it turns up, who sells it, how it is made. */
  where: string[];
  regions: readonly RegionId[];
}

const REGIONS: readonly RegionId[] = ['sewers', 'prison', 'caves', 'metropolis', 'halls'];
const regionName = (r: RegionId) => REGION_META[r].name;
const list = (names: readonly string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

/** Merchants who may have it on the table. */
function sellers(id: string): MerchantKind[] {
  const own = EXPANSION_BY_ID.get(id);
  if (own) return [...own.sold];
  return (Object.entries(wareLists()) as [MerchantKind, ReadonlySet<string>][]).filter(([, has]) => has.has(id)).map(([k]) => k);
}

const FIXED: Record<string, string> = {
  gold: 'Chests, foes, and most floors.',
  amulet_of_yendor: 'At the bottom.',
  worn_shortsword: 'What a Vanguard starts with.',
  mages_staff: 'What a Runecaster starts with.',
  studded_gloves: 'What a Thornstalker starts with.',
  rapier: 'What a Bladedancer starts with, and loose on early floors.',
  cudgel: 'What a Lampbearer starts with.',
  dagger: 'What a Nightblade starts with, and loose on early floors.',
  cloak_of_shadows: 'What a Nightblade starts with.',
  spirit_bow: 'What a Thornstalker starts with.',
  holy_tome: 'What a Lampbearer starts with.',
  lore_page: 'Loose pages, anywhere.',
  awakening_spark: 'Guardians, and the finest wagers.',
  pickaxe: 'Abandoned workings.',
  quest_keepsake: 'Someone will ask you for it.',
  ring_gloam: 'The Lampless, and hidden places.',
};

const BY_KIND: Partial<Record<ItemCategory, string>> = {
  weapon: 'Loose on floors, in chests, and from guardians.',
  armor: 'Loose on floors, in chests, and from guardians.',
  ring: 'Chests, treasure rooms, and now and then loose on a floor.',
  wand: 'Chests, treasure rooms, and now and then loose on a floor.',
  potion: 'Loose on floors, in chests and alchemy rooms.',
  scroll: 'Loose on floors, in chests and libraries.',
  thrown: 'Loose on floors.',
  seed: 'Gardens, alchemy rooms, and loose on floors.',
  fuel: 'Beside the lamp oil, on some floors.',
  food: 'Loose on floors, and from anyone selling supplies.',
  key: 'Somewhere on the floor whose door it opens.',
  misc: 'Treasure rooms and showpieces.',
};

export function whereFound(id: string): string[] {
  const t = ITEM_TEMPLATES[id];
  const out: string[] = [];
  const own = EXPANSION_BY_ID.get(id);
  const legend = LEGENDARY_BY_ID.get(id);
  const found = FOUND_ITEM_BY_ID.get(id);
  if (own) {
    if (own.regions.length) out.push(`${list(own.regions.map(regionName))}: floors, chests, and what foes carry.`);
  } else if (legend) out.push('boss' in legend.source ? 'A guardian’s trophy, once a run.' : 'A hidden reliquary, once a run.');
  else if (found) out.push(`${regionName(found.region)}: ${found.place}.`);
  else if (RUNE_TEMPLATES.includes(id)) out.push('Elites, and drawn out of a piece by an arcanist.');
  else out.push(FIXED[id] ?? BY_KIND[t.category] ?? 'Somewhere below.');
  const by = sellers(id);
  if (by.length) out.push(`${own && !own.regions.length ? 'Only sold' : 'Sold'} by the ${list(by.map((k) => MERCHANT_DEFS[k].name.replace(/^The /, '')))}.`);
  for (const r of ALCHEMY_RECIPES.filter((x) => x.resultTemplateId === id)) out.push(`Alchemy pot: ${list(r.ingredients.map((i) => ITEM_TEMPLATES[i]?.name ?? i))}.`);
  if (own && (own.category === 'weapon' || own.category === 'armor') && own.regions.length) out.push('An armorer can recast a plain piece of its tier in this pattern.');
  return out;
}

export function compendium(): CompendiumEntry[] {
  return Object.values(ITEM_TEMPLATES).map((t) => ({
    id: t.templateId, name: t.name, category: t.category, tier: t.tier, color: t.color, text: t.description,
    where: whereFound(t.templateId),
    regions: EXPANSION_BY_ID.get(t.templateId)?.regions ?? (FOUND_ITEM_BY_ID.has(t.templateId) ? [FOUND_ITEM_BY_ID.get(t.templateId)!.region] : REGIONS),
  }));
}
