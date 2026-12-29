/**
 * #56: Loadout presets (2-slot quick-swap).
 * Save two full sets of worn gear and swap between them with a single hotkey.
 */
import { putOn } from './actions/wear';
import { SLOTS, slotsFor, type WornSlot } from './equipment';
import { heldByCurse } from './gearMods';
import type { Hero, Item, LoadoutPreset } from './types';

export type LoadoutSlot = 0 | 1;

export interface LoadoutSwapResult {
  ok: boolean;
  slot: LoadoutSlot;
  reason?: string;
  weapon?: Item | null;
  offhand?: Item | null;
  /** more than the weapon and the first ring changed: that takes a turn, like dressing by hand */
  takesTurn?: boolean;
}

/** Item ids by slot. A set saved before 1.5 names a weapon and a ring, and leaves the rest as it is. */
export function presetIds(p: LoadoutPreset): Partial<Record<WornSlot, string | null>> {
  return p.worn ?? { weapon: p.weaponId, ...(p.offhandId === undefined ? {} : { ring: p.offhandId }) };
}

/** Is this set exactly what is worn now? */
export function wearsPreset(hero: Hero, p: LoadoutPreset): boolean {
  const ids = presetIds(p);
  return SLOTS.every((s) => ids[s] === undefined || (hero.equipment[s]?.id ?? null) === ids[s]);
}

/** Save everything the hero wears into preset slot 0 or 1. */
export function saveLoadout(hero: Hero, slot: LoadoutSlot, name?: string): LoadoutPreset {
  const preset: LoadoutPreset = {
    name: name ?? `Set ${slot + 1}`,
    weaponId: hero.equipment.weapon?.id ?? null,
    offhandId: hero.equipment.ring?.id ?? null,
    worn: Object.fromEntries(SLOTS.map((s) => [s, hero.equipment[s]?.id ?? null])),
  };
  const next: [LoadoutPreset?, LoadoutPreset?] = [...(hero.loadouts ?? [])];
  next[slot] = preset;
  hero.loadouts = next;
  hero.activeLoadout = slot;
  return preset;
}

/**
 * Swap to the specified loadout slot (or toggle between 0 and 1 if `slot` is omitted). All or nothing: one piece held by
 * a curse stops the whole change. A piece the hero no longer has leaves its slot as it is.
 */
export function swapLoadout(hero: Hero, slot?: LoadoutSlot): LoadoutSwapResult {
  const targetSlot: LoadoutSlot = slot ?? (hero.activeLoadout === 0 ? 1 : 0);
  const no = (reason: string): LoadoutSwapResult => ({ ok: false, slot: targetSlot, reason });
  const preset = hero.loadouts?.[targetSlot];
  if (!preset) return no(`Loadout ${targetSlot + 1} is not saved yet.`);

  const ids = presetIds(preset);
  // a piece may have moved to the pack or to its twin slot since
  const owned = new Map<string, Item>();
  for (const it of [...hero.inventory, ...SLOTS.map((s) => hero.equipment[s])]) if (it) owned.set(it.id, it);
  const change = SLOTS.filter((s) => {
    const id = ids[s];
    return id !== undefined && (hero.equipment[s]?.id ?? null) !== id && (id === null || owned.has(id));
  });
  for (const s of change) {
    const now = hero.equipment[s];
    if (now && heldByCurse(hero, now)) {
      now.cursedKnown = true;
      return no(`Cannot unequip cursed ${now.name}.`);
    }
    const next = ids[s] ? owned.get(ids[s]!)! : null;
    if (next && !slotsFor(next, hero.threeSlots).includes(s)) return no(`${next.name} does not fit in the ${s} slot.`);
  }
  // twins trade places through the pack; armor stays on until its successor is, so the Aegis Sigil goes over
  for (const s of change) {
    if (s === 'armor' && ids[s]) continue;
    const now = hero.equipment[s];
    if (now) hero.inventory.push(now);
    hero.equipment[s] = null;
  }
  for (const s of change) if (ids[s]) putOn(hero, ids[s]!, s, (it) => hero.inventory.push(it));

  hero.activeLoadout = targetSlot;
  return { ok: true, slot: targetSlot, weapon: hero.equipment.weapon, offhand: hero.equipment.ring, takesTurn: change.some((s) => s !== 'weapon' && s !== 'ring') };
}
