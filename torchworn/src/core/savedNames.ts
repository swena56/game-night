import { ITEM_TEMPLATES } from './content';
import type { DungeonFloor, Hero, Item } from './types';
import { TRADEOFF_PREFIX } from './variety';

const QUEST_GIVERS: Readonly<Record<number, string>> = { 2: 'Drowned Lamplighter', 7: 'Exiled Rodwright', 12: 'Ogre Smith', 17: 'Grinning Broker' };

function refresh(it: Item | null | undefined): void {
  const tpl = it && ITEM_TEMPLATES[it.templateId];
  // quest keepsakes carry their own story name ("Sluice Warden's Locket"); the template only says "Lost Keepsake"
  if (!it || !tpl || it.questId || it.category === 'gold') return;
  const name = it.tradeoff ? `${TRADEOFF_PREFIX[it.tradeoff]} ${tpl.name}` : tpl.name;
  if (it.title && it.name && it.name !== name) it.title = it.title.replace(it.name, name);
  it.name = name;
}

/**
 * Save migration for renamed content (#2585 item 1), for a run alone and for a party: a save stores the names of items and
 * quest-givers, so one made before a rename would keep the old ones. Ids never change, so names come from today's templates.
 */
export function refreshSavedNames(heroes: readonly Hero[], floors: Record<number, DungeonFloor> | undefined): void {
  for (const hero of heroes) {
    hero.inventory.forEach(refresh);
    Object.values(hero.equipment ?? {}).forEach((it) => refresh(it as Item | null));
  }
  for (const floor of Object.values(floors ?? {})) {
    floor.groundItems?.forEach((g) => refresh(g.item));
    floor.shopItems?.forEach((s) => refresh(s.item));
    floor.chests?.forEach((c) => c.items?.forEach(refresh));
    floor.enemies?.forEach((e) => e.carriedItems?.forEach(refresh));
    if (floor.questNpc && QUEST_GIVERS[floor.depth]) floor.questNpc.npcName = QUEST_GIVERS[floor.depth];
  }
}
