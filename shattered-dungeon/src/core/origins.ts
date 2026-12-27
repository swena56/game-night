/**
 * Origins: other ways to set out. Each gives something and takes something, and none of them is better than going down as
 * you are. They are found by playing (a deed, a meeting, an ending) and stay found; the page keeps the list (profile.ts)
 * and the engine only ever sees `config.origin`. Daily, weekly, shared-seed and practice runs ignore them, and so does the
 * Iron Expedition.
 *
 * These took the place of the old meta perks, which quietly gave every later run a free ration, gold and a map.
 */
import { TORCH_MAX } from './light';
import type { EndingId } from './endings';
import type { EnemyKind, GameConfig, Hero, Item } from './types';

export type OriginId = 'quartermaster' | 'debtor' | 'surveyor' | 'frayed' | 'lampwright' | 'rest_vow' | 'abyss_touched' | 'bell_ringer';

export interface OriginDef {
  id: OriginId;
  name: string;
  icon: string;
  gives: string;
  takes: string;
  /** What opens it: a badge, a creature met, or an ending reached. */
  by: { badge: string } | { met: EnemyKind } | { ending: EndingId };
  /** Shown while it is still shut: a direction, never the answer. */
  hint: string;
}

export const ORIGINS: readonly OriginDef[] = [
  { id: 'quartermaster', name: "Quartermaster's Orders", icon: '🍖', gives: 'Two more rations.', takes: 'Three fewer backpack slots all run.', by: { badge: 'mire_slayer' }, hint: 'Get past the first thing that guards a stair.' },
  { id: 'debtor', name: "Debtor's Purse", icon: '💰', gives: '60 gold.', takes: 'No lamp oil and no potions in your pack.', by: { badge: 'hoarder' }, hint: 'Carry a great deal of gold at once.' },
  { id: 'surveyor', name: "Surveyor's Errand", icon: '🗺️', gives: 'Two mapping scrolls, already known.', takes: 'Your torch starts a third full.', by: { badge: 'gaol_slayer' }, hint: 'Get past the second thing that guards a stair.' },
  { id: 'frayed', name: 'Already Frayed', icon: '🫥', gives: 'A Potion of Invisibility, and the dark has things to show you from the first step.', takes: 'You begin with your sanity at 50.', by: { met: 'hollow' }, hint: 'Stay in the dark long enough to be noticed.' },
  { id: 'lampwright', name: "Lampwright's Heir", icon: '🔥', gives: 'A flask of lumen oil and two more of lamp oil.', takes: 'No food and no potions in your pack.', by: { ending: 'rekindled' }, hint: 'One way the story can end.' },
  { id: 'rest_vow', name: 'Vow of Rest', icon: '⭕', gives: 'Two scrolls of lullaby, already known.', takes: '5 less maximum health.', by: { ending: 'last_verse' }, hint: 'One way the story can end.' },
  { id: 'abyss_touched', name: 'Abyss-Touched', icon: '🌀', gives: 'A Scroll of Teleportation and a flask of lumen oil, already known.', takes: '6 less maximum health.', by: { badge: 'endless_30' }, hint: 'Reach Floor 30 in the Endless Depths.' },
  { id: 'bell_ringer', name: 'Echo-Bound', icon: '🔔', gives: 'A Potion of Haste and a Scroll of Remove Curse, both already known.', takes: 'Two fewer backpack slots all run.', by: { badge: 'flawless_duel' }, hint: "Win the Ashen Fencing Master's flawless duel." },
];
export const ORIGIN_BY_ID: ReadonlyMap<string, OriginDef> = new Map(ORIGINS.map((o) => [o.id, o]));

export function originsOpen(k: { badges: readonly string[]; met: readonly string[]; endings: readonly string[] }): OriginId[] {
  return ORIGINS.filter((o) => ('badge' in o.by ? k.badges.includes(o.by.badge) : 'met' in o.by ? k.met.includes(o.by.met) : k.endings.includes(o.by.ending))).map((o) => o.id);
}

/** Set the hero up. Runs once, while the engine is making a new hero. */
export function applyOrigin(hero: Hero, config: GameConfig, make: (tpl: string, qty?: number) => Item): string[] {
  const def = config.origin ? ORIGIN_BY_ID.get(config.origin) : undefined;
  if (!def) return [];
  const learned: string[] = [];
  const give = (tpl: string, qty = 1) => {
    const same = hero.inventory.find((i) => i.templateId === tpl);
    if (same) same.quantity = (same.quantity ?? 1) + qty;
    else hero.inventory.push(make(tpl, qty));
  };
  const drop = (gone: (i: Item) => boolean) => {
    hero.inventory = hero.inventory.filter((i) => !gone(i));
    hero.quickslots = hero.quickslots.map((id) => (id && (hero.equipment.weapon?.id === id || hero.inventory.some((i) => i.id === id)) ? id : null));
  };
  switch (def.id) {
    case 'quartermaster':
      give('ration', 2);
      hero.packSlots = (hero.packSlots ?? 0) - 3;
      break;
    case 'debtor':
      drop((i) => i.templateId === 'oil_flask' || i.category === 'potion');
      hero.gold += 60;
      break;
    case 'surveyor':
      give('scroll_magic_mapping', 2);
      learned.push('scroll_magic_mapping');
      hero.torchFuel = Math.round(TORCH_MAX / 3);
      break;
    case 'frayed':
      give('potion_invisibility');
      learned.push('potion_invisibility');
      hero.sanity = 50;
      break;
    case 'lampwright':
      drop((i) => i.category === 'potion' || i.category === 'food');
      give('oil_lumen');
      give('oil_flask', 2);
      break;
    case 'rest_vow':
      give('scroll_lullaby', 2);
      learned.push('scroll_lullaby');
      hero.maxHp = Math.max(8, hero.maxHp - 5);
      hero.hp = hero.maxHp;
      break;
    case 'abyss_touched':
      give('scroll_teleport', 1);
      give('oil_lumen', 1);
      learned.push('scroll_teleport');
      hero.maxHp = Math.max(8, hero.maxHp - 6);
      hero.hp = hero.maxHp;
      break;
    case 'bell_ringer':
      give('potion_haste', 1);
      give('scroll_remove_curse', 1);
      learned.push('potion_haste', 'scroll_remove_curse');
      hero.packSlots = (hero.packSlots ?? 0) - 2;
      break;
  }
  return learned;
}
