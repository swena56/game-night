/**
 * Where helmets, gloves, boots and the newer trinkets turn up (1.5). They are never extra: each takes the place of a
 * thing the pack filled up with, and some more of those are simply not there any more. Its own seeded stream, so the
 * layout, foes and other loot of a seed stay what they were. Matches see none of it.
 *
 * Only what was scattered may vanish. What was put down for a reason (a puzzle's prize, a nest's hoard, a room's reward,
 * the light every floor gives) stays, or at most is a new piece instead.
 */
import { createItemFromTemplate } from './content';
import { hashSeed, SeededRNG } from './rng';
import { WORN_ITEMS } from './wornItems';
import type { DungeonFloor, GroundItem, Item, RegionId } from './types';

/**
 * What gives way (docs/items-1.5.md has the counts): `worn` is the chance that a new piece lies there instead, `gone`
 * the chance that nothing does.
 */
export const WORN_SHARE: Readonly<Record<string, { worn: number; gone: number }>> = {
  vigil_candle: { worn: 0.14, gone: 0.36 },
  scroll_magic_mapping: { worn: 0.14, gone: 0.36 },
  scroll_identify: { worn: 0.14, gone: 0.36 },
  scroll_remove_curse: { worn: 0.14, gone: 0.36 },
  potion_levitation: { worn: 0.14, gone: 0.36 },
  smoke_bomb: { worn: 0.14, gone: 0.36 },
  ring: { worn: 0.1, gone: 0.2 },
  wand: { worn: 0.1, gone: 0.25 },
};
/** Of the new pieces, the share that are trinkets. */
export const TRINKET_SHARE = 0.18;
/** Scroll of Earth-Shatter lay on no floor at all: the chance that a scroll that stays is one. */
export const EARTH_SHATTER = 0.12;
const SCROLLS: ReadonlySet<string> = new Set(['scroll_magic_mapping', 'scroll_identify', 'scroll_remove_curse']);

/** The new pieces of a region: small gear, or trinkets. */
export function wornPool(region: RegionId, trinkets: boolean): string[] {
  return WORN_ITEMS.filter((d) => d.regions.includes(region) && (d.category === 'misc') === trinkets).map((d) => d.id);
}

/** Run over a finished floor, before its loot rolls rarity. */
export function placeWornFinds(floor: DungeonFloor, floorSeed: number, scattered: ReadonlySet<GroundItem>): void {
  if (floor.depth < 2) return;
  const rng = new SeededRNG(hashSeed(`${floorSeed}|worn`));
  // a vault across a chasm is what Levitation is there for
  const needed = floor.rooms.some((r) => r.kind === 'chasm_vault') ? 'potion_levitation' : '';
  const taken = new Set<string>();
  const swap = (it: Item, loose = true): Item | null => {
    const share = WORN_SHARE[it.templateId] ?? WORN_SHARE[it.category];
    if (!share || it.templateId === needed || it.questId || it.rarity || (!loose && it.templateId === 'vigil_candle')) return it;
    const roll = rng.next();
    if (roll < share.worn) {
      const pool = wornPool(floor.region, rng.chance(TRINKET_SHARE)).filter((id) => !taken.has(id));
      if (!pool.length) return it;
      const id = rng.pick(pool);
      taken.add(id);
      return createItemFromTemplate(id, it.id);
    }
    if (roll < share.worn + share.gone) return loose ? null : it;
    return SCROLLS.has(it.templateId) && rng.chance(EARTH_SHATTER) ? createItemFromTemplate('scroll_earth_shatter', it.id) : it;
  };
  floor.groundItems = floor.groundItems.filter((g) => {
    const to = swap(g.item, scattered.has(g));
    if (to) g.item = to;
    return Boolean(to);
  });
  const boxes = (items: Item[]) => {
    const kept = items.map((it) => swap(it)).filter((it): it is Item => Boolean(it));
    // nobody opens an empty chest
    return kept.length ? kept : items.slice(0, 1);
  };
  for (const c of floor.chests) c.items = boxes(c.items);
  for (const e of floor.enemies) if (e.carriedItems?.length) e.carriedItems = boxes(e.carriedItems);
}
