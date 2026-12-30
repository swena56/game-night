/**
 * Strange rooms: the ones a player tells someone about. A floor holds one at most, most floors hold none, and a whole
 * descent meets a handful of the first ten. The last two belong to the floors below 25. Each is built round one solid thing (the focal) with an offer to make: the first
 * bump says what it is, a second by the same hero takes it up, and walking away is always free.
 *
 *   uncommon  a fair trade with a catch · rare  a real price, or a fight · storied  once in a few runs
 *
 * Several go better for a player who has read the room: the shut grave has no torch beside it, the library's desk
 * says what it thinks of flames, the jar wants steady hands.
 *
 * Laid out with the storytelling scenes' own arranger from its own seeded stream; the focal goes through the same
 * reachability guard as every other solid thing. What a room holds is settled when the floor is made, and `done` is
 * saved with the floor, so coming back or reloading pays nothing twice. actions/discovery.ts plays them out.
 */
import { freshFirst } from './recentRooms';
import { createItemFromTemplate } from './content';
import { rollLoot } from './itemRarity';
import { hashSeed, SeededRNG } from './rng';
import { TileType, type DungeonFloor, type EnemyKind, type Item, type RegionId } from './types';
import { roomOpenings, tryBlock } from './variety';
import { arrange, claimedRooms, claimedTiles, usableRooms, type PropSpec, type StoryDef, type StoryProp } from './worldPlaces';

export type StrangeId =
  | 'wick_shrine' | 'peddlers_rest' | 'sealed_grave' | 'glass_flame'
  | 'unlit_library' | 'choir_circle' | 'black_hearth'
  | 'eternal_flame' | 'singing_stone' | 'tenth_camp' | 'fractured_altar' | 'gilded_clock';
export type StrangeTier = 'uncommon' | 'rare' | 'storied';
export const TIER_WEIGHT: Record<StrangeTier, number> = { uncommon: 62, rare: 28, storied: 10 };

export interface StrangeDef {
  id: StrangeId;
  name: string;
  tier: StrangeTier;
  entry: string;
  regions: RegionId[];
  minDepth: number;
  /** Set round the focal, which is prop 0. */
  props: PropSpec[];
  ring?: StoryDef['ring'];
  /** Read when the room comes into view. */
  line: string;
  /** The first bump: what it is and what it asks. `{price}` is the stall's. */
  offer: string;
  /** Said when bumped afterwards. */
  spent: string;
  /** Brings foes: kept off floors that already have plenty. */
  fight?: boolean;
}

const by = (n: number, d = 1) => ({ near: n, d });

export const STRANGE_ROOMS: readonly StrangeDef[] = [
  { id: 'wick_shrine', name: 'Forgotten Shrine', tier: 'uncommon', entry: 'room_wick_shrine', regions: ['sewers', 'prison', 'caves'], minDepth: 2,
    props: [{ k: 'candle_out', at: by(0) }, { k: 'candle_out', at: by(0) }, { k: 'candle_out', at: by(0) }],
    line: 'A stone bowl on a post, cut with a ringed flame. The candles round it went out long ago, and somebody has swept.',
    offer: 'The bowl has held oil before. Pour a good measure of yours into it (60 oil)?',
    spent: 'The bowl burns low and steady. It has what it needs.' },
  { id: 'peddlers_rest', name: 'Honest Stall', tier: 'uncommon', entry: 'room_peddlers_rest', regions: ['sewers', 'prison', 'caves', 'metropolis'], minDepth: 3,
    props: [{ k: 'crate_broken', at: by(0) }, { k: 'pack', at: by(0) }, { k: 'page', at: by(0) }],
    line: 'A merchant’s stall with the shutter half down. No merchant. There is a locked coin box, and dust on the stool.',
    offer: 'One parcel is left on the counter: {item}. The ledger says {price} gold in the box, or, for anyone short, a bite to eat. Settle up?',
    spent: 'The shutter is down. Your mark is the last in the ledger.' },
  { id: 'sealed_grave', name: 'Shut Grave', tier: 'uncommon', entry: 'room_sealed_grave', regions: ['prison', 'caves', 'halls'], minDepth: 4, fight: true,
    props: [{ k: 'grave_open', at: by(0, 2), face: 'in' }, { k: 'torch_stub', at: by(1) }, { k: 'torch_stub', at: by(0, 2) }],
    line: 'A row of graves, all opened but one. A burnt-out torch lies by every open grave. There is none beside the last.',
    offer: 'The lid is heavy but loose. Whatever was buried here was buried with its arms. Open it?',
    spent: 'An empty grave, its lid set neatly aside.' },
  { id: 'glass_flame', name: 'Flame in a Jar', tier: 'uncommon', entry: 'room_glass_flame', regions: ['caves', 'metropolis'], minDepth: 6,
    props: [{ k: 'alembic', at: by(0) }, { k: 'machine', at: by(0, 2), face: 'near' }, { k: 'page', at: by(0) }],
    line: 'Wrecked apparatus round a bell jar. Inside the jar a flame is burning on nothing at all.',
    offer: 'The jar is thin and the seal is old. Draw the flame off into your torch? The last hand to try it shook, by the look of the scorch marks.',
    spent: 'Broken glass, and a ring of soot.' },
  { id: 'unlit_library', name: 'Unlit Library', tier: 'rare', entry: 'room_unlit_library', regions: ['prison', 'metropolis', 'halls'], minDepth: 6,
    props: [{ k: 'cabinet', at: by(0, 2), face: 'near' }, { k: 'cabinet', at: by(0, 2), face: 'near' }, { k: 'candle_out', at: by(0) }],
    line: 'Shelves round a reading desk, and over it: NO FLAME PAST THIS DESK. The pages are blank, and rough to the touch.',
    offer: 'One book lies open. The paper is so dry it curls away from any warmth. Read it?',
    spent: 'The book has said what it had to say.' },
  { id: 'choir_circle', name: 'Unclosed Circle', tier: 'rare', entry: 'room_choir_circle', regions: ['caves', 'metropolis', 'halls'], minDepth: 9,
    props: [], ring: { k: 'skeleton_kneel', n: 5, radius: 1.2 },
    line: 'Bones kneel in a ring round a chalked stone. There is one gap in the ring, about your size.',
    offer: 'Kneeling there would close it. It will take something from you (35 sanity), and it has never been known not to pay. Kneel?',
    spent: 'The circle is closed. Best leave it so.' },
  { id: 'black_hearth', name: 'Black Hearth', tier: 'rare', entry: 'room_black_hearth', regions: ['prison', 'caves', 'metropolis', 'halls'], minDepth: 7, fight: true,
    props: [{ k: 'bedroll', at: by(0) }, { k: 'skeleton_sit', at: by(0), face: 'near' }, { k: 'skeleton_sit', at: by(0), face: 'near' }],
    line: 'A hearth is burning black. It gives off cold, and the people sitting round it have been sitting a long while.',
    offer: 'Enough good oil would burn it clean (90 oil), and wake what it has been keeping. Feed it?',
    spent: 'The hearth burns as it should. You could rest here.' },
  { id: 'eternal_flame', name: 'Kept Flame', tier: 'storied', entry: 'room_eternal_flame', regions: ['prison', 'caves', 'metropolis'], minDepth: 7,
    props: [], ring: { k: 'candle_out', n: 8, radius: 1.2 },
    line: 'A lamp is burning in a room with no oil in it, no smoke and no dust. It leans toward you as you come in.',
    offer: 'You could rest by it as long as you like. Or you could take it with you: it would fill your torch and mark your blade, everything on this floor would feel it go, and it would not be here any more. Take it?',
    spent: 'A cold lamp. The room is only a room.' },
  { id: 'singing_stone', name: 'Listening Stone', tier: 'storied', entry: 'room_singing_stone', regions: ['caves', 'metropolis', 'halls'], minDepth: 11,
    props: [{ k: 'chalk_circle', at: by(0) }, { k: 'shoes', at: by(0) }, { k: 'shoes', at: by(0) }],
    line: 'A tall stone, polished at the height of a mouth. As you come in it says, quietly, the last thing you said aloud.',
    offer: 'It has heard everyone who ever came this way, and it will trade: your name for what they knew. Something else will hear it too. Tell it?',
    spent: 'The stone says your name now and then, trying it out.' },
  { id: 'tenth_camp', name: 'Tenth Camp', tier: 'storied', entry: 'room_tenth_camp', regions: ['metropolis', 'halls'], minDepth: 17,
    props: [{ k: 'bedroll', at: by(0) }, { k: 'pack', at: by(0) }, { k: 'cold_fire', at: by(0) }],
    line: 'A camp laid for one, never slept in. The hearthstone has a name cut in it, worn nearly smooth. It is your name.',
    offer: 'There is a parcel on the hearthstone, tied the way you tie a parcel. Open it?',
    spent: 'Your name, worn a little smoother than before.' },
  { id: 'fractured_altar', name: 'Fractured Altar', tier: 'rare', entry: 'room_fractured_altar', regions: ['sewers', 'prison', 'caves', 'metropolis', 'halls'], minDepth: 26,
    props: [{ k: 'candle_out', at: by(0) }, { k: 'skeleton_kneel', at: by(0, 2), face: 'near' }, { k: 'page', at: by(0) }],
    line: 'An altar, cracked through. Both halves lean on a blade that was left standing in the gap.',
    offer: 'Set your weapon in the crack and it would wake further than any smith could take it (+1 awakening). The altar keeps some of whoever holds the hilt (12 maximum health, for good). Set it in?',
    spent: 'The crack has closed. There was only ever room for one more.' },
  { id: 'gilded_clock', name: 'Gilded Clock', tier: 'uncommon', entry: 'room_gilded_clock', regions: ['sewers', 'prison', 'caves', 'metropolis', 'halls'], minDepth: 26,
    props: [{ k: 'machine', at: by(0, 2), face: 'near' }, { k: 'crate_broken', at: by(0) }, { k: 'page', at: by(0) }],
    line: 'A tall clock, gold leaf over iron, stopped at a minute to. The key is in it.',
    offer: 'Wind it, and everything you have spent comes back: wands, staff and weapon art, all full. It will also strike, and the whole floor will hear. Wind it?',
    spent: 'It is ticking. You find you would rather not look at the hour.' },
];
export const strangeDef = (id: string): StrangeDef | undefined => STRANGE_ROOMS.find((r) => r.id === id);

export interface PlacedStrange {
  id: StrangeId;
  roomId: number;
  /** The focal's tile (solid). */
  x: number;
  y: number;
  props: StoryProp[];
  found?: boolean;
  done?: boolean;
  /** Heroes told the offer (their next bump accepts). */
  asked?: string[];
  item?: Item;
  price?: number;
}

/** What rises from a shut grave or a black hearth, by region. */
export const RISEN: Record<RegionId, EnemyKind> = { sewers: 'silt_lurker', prison: 'skeleton', caves: 'skeleton', metropolis: 'dwarf_ghoul', halls: 'shade_duelist' };

export const STRANGE_CHANCE = 0.4;
/** A room that starts a fight needs a floor with fewer foes than this. */
export const FIGHT_BUDGET = 18;
export const SHRINE_OIL = 60;
export const HEARTH_OIL = 90;
export const CIRCLE_SANITY = 35;
export const ALTAR_HEALTH = 12;

/** What this floor would draw, before looking for room. Pure: the seed, the region and the depth decide. */
export function rollStrange(floor: Pick<DungeonFloor, 'depth' | 'region' | 'enemies' | 'modifier'>, rng: SeededRNG): StrangeDef[] {
  const busy = floor.modifier === 'swarm' || floor.enemies.filter((e) => !e.isAlly).length >= FIGHT_BUDGET;
  const pool = STRANGE_ROOMS.filter((r) => r.regions.includes(floor.region) && floor.depth >= r.minDepth && !(r.fight && busy));
  const tiers = (Object.keys(TIER_WEIGHT) as StrangeTier[]).filter((t) => pool.some((r) => r.tier === t));
  if (!tiers.length) return [];
  const tier = rng.weightedPick(tiers.map((t) => ({ item: t, weight: TIER_WEIGHT[t] })));
  // if the one drawn fits nowhere, another of its tier may, and then nothing: a rare room is never a consolation prize
  return rng.shuffle(pool.filter((r) => r.tier === tier));
}

export function placeStrangeRoom(floor: DungeonFloor, floorSeed: number, allocId: () => string, recent?: readonly string[]): void {
  const rng = new SeededRNG(hashSeed(`${floorSeed}:strange`));
  if (floor.depth < 2 || !rng.chance(STRANGE_CHANCE)) return;
  const defs = freshFirst(rollStrange(floor, rng), recent, floorSeed);
  if (!defs.length) return;
  const W = floor.width;
  const used = claimedRooms(floor);
  // a rare room may take the place of a common scene, but never of a regional room with things to do in it
  for (const s of floor.stories ?? []) if (s.room) used.add(s.roomId);
  if (floor.landmark) used.add(floor.landmark.roomId);
  if (floor.guttering) used.add(floor.guttering.roomId);
  if (floor.wayside) used.add(floor.wayside.roomId);
  const storied = (id: number) => (floor.stories ?? []).some((s) => s.roomId === id);
  const rooms = rng.shuffle(usableRooms(floor, true).filter((r) => !used.has(r.id) && r.w >= 4 && r.h >= 4 && r.w * r.h >= 20));
  rooms.sort((a, b) => Number(storied(a.id)) - Number(storied(b.id)));
  for (const def of defs) {
    const scene: StoryDef = { id: def.id, entry: def.entry, regions: def.regions, line: def.line, props: [{ k: 'focal', at: 'center' }, ...def.props], ring: def.ring };
    for (const r of rooms) {
      const scenes = floor.stories;
      floor.stories = scenes?.filter((q) => q.roomId !== r.id);
      const taken = claimedTiles(floor);
      floor.stories = scenes;
      const s = arrange(floor, r, scene, taken, rng);
      if (!s) continue;
      const doors = roomOpenings(floor, r);
      if (doors.some((o) => Math.max(Math.abs(o.x - s.x), Math.abs(o.y - s.y)) <= 1)) continue;
      const t = floor.tiles[s.y * W + s.x];
      if (t.type !== TileType.Floor || !tryBlock(floor, floor.entrance.x, floor.entrance.y, [{ x: s.x, y: s.y }], TileType.Statue)) continue;
      r.story = def.id;
      if (scenes) floor.stories = scenes.filter((q) => q.roomId !== r.id);
      floor.strange = { id: def.id, roomId: r.id, x: s.x, y: s.y, props: s.props.slice(1), ...stock(def.id, floor, floorSeed, rng, allocId) };
      // the kept flame is a hearth like any other to the light and to a tired mind, for as long as it is left alone
      if (def.id === 'eternal_flame') (floor.campfires ??= []).push({ id: `kept_${s.x}_${s.y}`, x: s.x, y: s.y, roomId: r.id });
      return;
    }
  }
}

const STALL = ['potion_shielding', 'scroll_magic_mapping', 'oil_flask_large', 'wick_cordial', 'potion_haste', 'scroll_teleport', 'smoke_bomb'];
const GRAVE_GEAR: Record<RegionId, string[]> = {
  sewers: ['sword', 'mace'],
  prison: ['sword', 'mace', 'spear', 'mail_armor', 'studded_jack'],
  caves: ['longsword', 'runic_blade', 'brigandine', 'scale_armor'],
  metropolis: ['war_hammer', 'runic_blade', 'lamellar_coat'],
  halls: ['greatsword', 'war_hammer', 'plate_armor', 'thornplate'],
};

function stock(id: StrangeId, floor: DungeonFloor, seed: number, rng: SeededRNG, allocId: () => string): Pick<PlacedStrange, 'item' | 'price'> {
  const make = (tpl: string) => createItemFromTemplate(tpl, allocId(), { identified: true });
  switch (id) {
    case 'peddlers_rest': return { item: make(rng.pick(STALL)), price: 30 + floor.depth * 5 };
    case 'sealed_grave': return { item: rollLoot(createItemFromTemplate(rng.pick(GRAVE_GEAR[floor.region]), allocId(), {}), floor.depth, 'vault', seed) };
    case 'unlit_library': return { item: make(rng.pick(['scroll_enchantment', 'scroll_magic_mapping', 'scroll_teleport', 'scroll_terror'])) };
    case 'choir_circle': return { item: make(rng.pick(['scroll_enchantment', 'potion_shielding'])) };
    case 'singing_stone': return { item: make('potion_purification') };
    case 'tenth_camp': return { item: make('scroll_upgrade') };
    default: return {};
  }
}
