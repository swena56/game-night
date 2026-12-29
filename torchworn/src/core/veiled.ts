/**
 * Veiled things: set in a wall, and there only for a mind the dark has been at (hiddenSigns.ts FRAY: sanity 20 to 59).
 *
 *   door     a doorway the place has forgotten, with a small room behind it
 *   shrine   a face with no features: sanity for the dust of what was lost
 *   peddler  someone who buys light
 *
 * How to tell one from a figment (psyche.ts): a figment is a shape in the open that is gone when you look, says
 * nothing you can use and cannot be inspected. A veiled thing is in a wall, is named in the log, has inspect text and
 * a pale outline that stays, and answers a bump. Once seen it stays on the map; it will only deal while the hero is
 * frayed. Below 20 nothing answers, so there is never a reason to let go altogether.
 *
 * Nobody has to go without a hint: a settled hero who passes close feels a draught from a blank wall.
 *
 * The room behind a door is not cut until the door is opened. Until then it is solid rock on every map and to every
 * check, so nothing can count it, path to it or lock anyone in it.
 */
import { createItemFromTemplate } from './content';
import { findSite } from './secretChambers';
import { hashSeed, SeededRNG } from './rng';
import { DIRS_4, TileType, type DungeonFloor, type Item } from './types';
import { floodMask } from './variety';
import { claimedTiles } from './worldPlaces';

export type VeiledKind = 'door' | 'shrine' | 'peddler';

export interface VeiledThing {
  kind: VeiledKind;
  /** The wall tile it is in, and the floor in front of it. */
  x: number;
  y: number;
  fx: number;
  fy: number;
  roomId: number;
  hinted?: boolean;
  seen?: boolean;
  used?: boolean;
  asked?: string[];
  item?: Item;
  /** door: what is cut when it opens, and what lies in it. */
  cells?: { x: number; y: number }[];
  finds?: { x: number; y: number; item: Item }[];
}

export const VEILED_DEFS: Record<VeiledKind, { name: string; entry: string; see: string; offer: string; spent: string }> = {
  door: {
    name: 'Forgotten Door', entry: 'veiled_door',
    see: 'There is a door in that wall. There was no door in that wall.',
    offer: 'The handle is cold, and turns. Go in?',
    spent: 'A doorway, plain as anything. You cannot think how you missed it.',
  },
  shrine: {
    name: 'Faceless Shrine', entry: 'veiled_shrine',
    see: 'A face has been carved in the wall, with nothing on it.',
    offer: 'It wants to be told something it can keep (20 sanity). There is grey dust in its cupped hands. Tell it?',
    spent: 'The hands are empty. It seems content.',
  },
  peddler: {
    name: 'Unlit Peddler', entry: 'veiled_peddler',
    see: 'A woman is leaning in an alcove, watching your torch the way people watch food.',
    offer: '“I’ll take a light, if you’ve one spare. Oil or candle. I’ve {item} here and no use for it.” Trade?',
    spent: 'The alcove is empty, and smells of candle smoke.',
  },
};

export const VEIL_SIGHT = 3;
export const SHRINE_SANITY = 20;
export const VEILED_CHANCE = 0.34;
export const PEDDLER_WANTS = ['vigil_candle', 'oil_flask', 'oil_flask_large'];
export const DRAUGHT = 'There is a draught from this wall, and no crack in it. You feel foolish for looking. A wearier mind might not.';

export function placeVeiled(floor: DungeonFloor, floorSeed: number, allocId: () => string): void {
  const rng = new SeededRNG(hashSeed(`${floorSeed}:veiled`));
  if (floor.depth < 4 || !rng.chance(VEILED_CHANCE)) return;
  const taken = claimedTiles(floor);
  for (const s of [...(floor.sconces ?? []), ...floor.torches]) taken.add(s.y * floor.width + s.x);
  for (const w of floor.weakWalls ?? []) taken.add(w.y * floor.width + w.x);
  // not inside a vault still barred or bricked up: whoever gets in there has other things on their mind
  const reach = floodMask(floor, floor.entrance.x, floor.entrance.y);
  if (floor.plan) floor.tiles.forEach((t, i) => { if (!reach[i] && t.type === TileType.Floor) taken.add(i); });
  const make = (tpl: string, quantity = 1) => createItemFromTemplate(tpl, allocId(), { identified: true, quantity });
  const kind = rng.weightedPick<VeiledKind>([{ item: 'door', weight: 4 }, { item: 'shrine', weight: 3 }, { item: 'peddler', weight: 3 }]);
  if (kind === 'door') {
    const site = findSite(floor, rng, taken, true) as unknown as { door: { x: number; y: number }; clue: { x: number; y: number }; _hall: { x: number; y: number }; _cells: { x: number; y: number }[] } | null;
    if (!site) return;
    const { door, clue, _hall: hall, _cells: cells } = site;
    const far = [...cells].sort((a, b) => Math.abs(b.x - hall.x) + Math.abs(b.y - hall.y) - Math.abs(a.x - hall.x) - Math.abs(a.y - hall.y) || a.y - b.y || a.x - b.x);
    const finds = [
      { ...far[0], item: make(rng.pick(['scroll_enchantment', 'potion_healing', 'scroll_magic_mapping', 'oil_flask_large'])) },
      { ...far[1], item: make('gold', 30 + floor.depth * 6) },
    ];
    if (floor.depth >= 8 && rng.chance(0.25)) finds.push({ ...far[2], item: createItemFromTemplate('ring_gloam', allocId(), { level: 0, identified: true }) });
    floor.veiled = { kind, x: door.x, y: door.y, fx: clue.x, fy: clue.y, roomId: floor.tiles[clue.y * floor.width + clue.x].roomId, cells: [hall, ...cells], finds };
    return;
  }
  const entrance = floor.tiles[floor.entrance.y * floor.width + floor.entrance.x]?.roomId;
  for (const r of rng.shuffle(floor.rooms.filter((q) => q.kind === 'standard' && q.id !== entrance))) {
    const spots: { x: number; y: number; fx: number; fy: number }[] = [];
    for (let fy = r.y; fy < r.y + r.h; fy++) for (let fx = r.x; fx < r.x + r.w; fx++) {
      const t = floor.tiles[fy * floor.width + fx];
      if (t.type !== TileType.Floor || t.roomId !== r.id || taken.has(fy * floor.width + fx)) continue;
      for (const d of DIRS_4) {
        if (d.dx > 0 || d.dy > 0) continue; // a face the default view can show
        const x = fx + d.dx, y = fy + d.dy;
        if (floor.tiles[y * floor.width + x]?.type === TileType.Wall && !taken.has(y * floor.width + x)) spots.push({ x, y, fx, fy });
      }
    }
    if (!spots.length) continue;
    const item = kind === 'peddler' ? make(rng.pick(['scroll_enchantment', 'potion_haste', 'potion_healing', 'scroll_magic_mapping', 'potion_invisibility'])) : undefined;
    floor.veiled = { kind, ...rng.pick(spots), roomId: r.id, ...(item ? { item } : {}) };
    return;
  }
}

/** Cut the room behind a forgotten door. False if the rock is no longer whole (something else was dug there). */
export function openVeiledDoor(floor: DungeonFloor, v: VeiledThing): boolean {
  const at = (p: { x: number; y: number }) => floor.tiles[p.y * floor.width + p.x];
  if (v.kind !== 'door' || !v.cells || v.cells.some((c) => at(c)?.type !== TileType.Wall)) return false;
  at(v).type = TileType.DoorOpen;
  at(v).explored = true;
  for (const c of v.cells) at(c).type = TileType.Floor;
  floor.groundItems.push(...(v.finds ?? []));
  v.cells = v.finds = undefined;
  return true;
}
