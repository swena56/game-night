/**
 * #56: Loadout presets (2-slot quick-swap).
 * Save two weapon + offhand/ring sets and swap between them with a single hotkey.
 */
import { heldByCurse } from './gearMods';
import type { Hero, Item, LoadoutPreset } from './types';

export type LoadoutSlot = 0 | 1;

export interface LoadoutSwapResult {
  ok: boolean;
  slot: LoadoutSlot;
  reason?: string;
  weapon?: Item | null;
  offhand?: Item | null;
}

/** Save the hero's currently equipped weapon and ring/offhand into preset slot 0 or 1. */
export function saveLoadout(hero: Hero, slot: LoadoutSlot, name?: string): LoadoutPreset {
  const preset: LoadoutPreset = {
    name: name ?? `Set ${slot + 1}`,
    weaponId: hero.equipment.weapon?.id ?? null,
    offhandId: hero.equipment.ring?.id ?? null,
  };
  const next: [LoadoutPreset?, LoadoutPreset?] = [...(hero.loadouts ?? [])];
  next[slot] = preset;
  hero.loadouts = next;
  hero.activeLoadout = slot;
  return preset;
}

function swapEquipmentSlot(
  hero: Hero,
  slot: 'weapon' | 'ring',
  targetId: string | null | undefined
): { ok: true; item: Item | null } | { ok: false; reason: string } {
  const current = hero.equipment[slot];
  if (targetId === undefined) return { ok: true, item: current };
  if (current?.id === targetId) return { ok: true, item: current };

  if (current && heldByCurse(hero, current)) {
    current.cursedKnown = true;
    return { ok: false, reason: `Cannot unequip cursed ${current.name}.` };
  }

  if (targetId === null) {
    if (current) {
      hero.inventory.push(current);
      hero.equipment[slot] = null;
    }
    return { ok: true, item: null };
  }

  const idx = hero.inventory.findIndex((i) => i.id === targetId);
  if (idx < 0) return { ok: true, item: current };
  const nextItem = hero.inventory[idx];
  if (nextItem.category !== slot) {
    return { ok: false, reason: `${nextItem.name} does not fit in the ${slot} slot.` };
  }
  hero.inventory.splice(idx, 1);
  if (current) hero.inventory.push(current);
  hero.equipment[slot] = nextItem;
  return { ok: true, item: nextItem };
}

/**
 * Swap to the specified loadout slot (or toggle between 0 and 1 if `slot` is omitted).
 * Respects cursed equipment locks and keeps inventory consistent.
 */
export function swapLoadout(hero: Hero, slot?: LoadoutSlot): LoadoutSwapResult {
  const targetSlot: LoadoutSlot = slot ?? (hero.activeLoadout === 0 ? 1 : 0);
  const preset = hero.loadouts?.[targetSlot];
  if (!preset) {
    return { ok: false, slot: targetSlot, reason: `Loadout ${targetSlot + 1} is not saved yet.` };
  }

  const wRes = swapEquipmentSlot(hero, 'weapon', preset.weaponId);
  if (!wRes.ok) return { ok: false, slot: targetSlot, reason: wRes.reason };

  const rRes = swapEquipmentSlot(hero, 'ring', preset.offhandId);
  if (!rRes.ok) return { ok: false, slot: targetSlot, reason: rRes.reason };

  hero.activeLoadout = targetSlot;
  return {
    ok: true,
    slot: targetSlot,
    weapon: wRes.item,
    offhand: rRes.item,
  };
}
