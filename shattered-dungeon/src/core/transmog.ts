/**
 * #54: Equipment transmog / visual lock.
 * Lets players keep the 3D appearance of a favorite armor or weapon model while equipping higher-stat gear.
 */
import { ITEM_TEMPLATES } from './content';
import type { Hero, HeroEquipment, Item } from './types';

export type TransmogSlot = 'weapon' | 'armor';

/**
 * Lock or clear a visual appearance templateId for a hero's weapon or armor slot.
 * Passing `null` clears the transmog lock so the actual equipped item's appearance is used.
 */
export function setTransmog(hero: Hero, slot: TransmogSlot, templateId: string | null): boolean {
  if (templateId === null) {
    if (hero.transmog) {
      delete hero.transmog[slot];
      if (!hero.transmog.weapon && !hero.transmog.armor) hero.transmog = undefined;
    }
    return true;
  }
  const tpl = ITEM_TEMPLATES[templateId];
  if (!tpl || tpl.category !== slot) return false;
  hero.transmog = { ...(hero.transmog ?? {}), [slot]: templateId };
  return true;
}

/**
 * Effective templateId to display for the hero's weapon or armor (transmog override if set, else equipped).
 */
export function getVisualTemplateId(hero: Pick<Hero, 'equipment' | 'transmog'>, slot: TransmogSlot): string | undefined {
  return hero.transmog?.[slot] ?? hero.equipment[slot]?.templateId;
}

function applyVisualOverride(item: Item | null, templateId: string | undefined): Item | null {
  if (!templateId) return item;
  const tpl = ITEM_TEMPLATES[templateId];
  if (!tpl) return item;
  if (!item) {
    return {
      id: `transmog_${templateId}`,
      templateId,
      name: tpl.name,
      category: tpl.category,
      quantity: 1,
      stackable: false,
      level: 0,
      identified: true,
      cursed: false,
      cursedKnown: true,
      tier: tpl.tier,
      value: tpl.value,
      color: tpl.color,
      description: tpl.description,
    };
  }
  if (item.templateId === templateId) return item;
  return {
    ...item,
    templateId,
    name: tpl.name,
    tier: tpl.tier ?? item.tier,
    color: tpl.color,
  };
}

/**
 * Returns a HeroEquipment view with transmog visual overrides applied for 3D rendering / thumbnails,
 * without mutating the hero's actual stats or equipped items.
 */
export function resolveVisualEquipment(hero: Pick<Hero, 'equipment' | 'transmog'>): HeroEquipment {
  if (!hero.transmog?.weapon && !hero.transmog?.armor) return hero.equipment;
  return {
    weapon: applyVisualOverride(hero.equipment.weapon, hero.transmog?.weapon),
    armor: applyVisualOverride(hero.equipment.armor, hero.transmog?.armor),
    ring: hero.equipment.ring,
  };
}
