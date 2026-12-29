import { ITEM_TEMPLATES, UNIVERSAL_TALENTS } from './content';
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

/** Every thing under this node that has a name of its own from today's lists, wherever a save keeps it: offers, rewards, buy-backs, hidden finds. */
function refreshAll(node: unknown): void {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const v of node) refreshAll(v);
    return;
  }
  const o = node as Partial<Item> & { talentId?: unknown };
  if (typeof o.templateId === 'string' && typeof o.name === 'string') refresh(o as Item);
  if (typeof o.talentId === 'string' && typeof o.name === 'string') o.name = UNIVERSAL_TALENTS.find((d) => d.id === o.talentId)?.name ?? o.name;
  for (const [k, v] of Object.entries(node)) if (k !== 'tiles' && k !== 'log') refreshAll(v);
}

/**
 * Save migration for renamed content (#2585 item 1), for a run alone and for a party: a save stores the names of items,
 * talents on offer and quest-givers, so one made before a rename would keep the old ones. Ids never change, so names come
 * from today's lists. What was written down at the time (the log, the list of finds) stays as it was written.
 */
export function refreshSavedNames(heroes: readonly Hero[], floors: Record<number, DungeonFloor> | undefined): void {
  refreshAll(heroes);
  refreshAll(floors);
  for (const floor of Object.values(floors ?? {})) {
    if (floor.questNpc && QUEST_GIVERS[floor.depth]) floor.questNpc.npcName = QUEST_GIVERS[floor.depth];
  }
}
