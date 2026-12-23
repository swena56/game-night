/**
 * Found objects of the regional rooms (#2666-#2674, #2686, #2687, #2689): what each one is, what it was for, and what
 * each class notices about it. Pure data (no imports beyond types), merged into ITEM_TEMPLATES by content.ts; the
 * rules that use them live where they apply (legendaries.ts, light.ts, elements.ts, actions/items.ts, food.ts).
 */
import type { HeroClass, ItemCategory, RegionId } from './types';

export interface FoundItemDef {
  id: string;
  name: string;
  category: ItemCategory;
  region: RegionId;
  color: string;
  value: number;
  /** What it does, plainly. */
  description: string;
  /** The exhibit page: what it was made to do, and where it turns up. */
  use: string;
  place: string;
  readings: Partial<Record<HeroClass, string>>;
  weapon?: { tier: number; strReq: number; minDmg: number; maxDmg: number; accuracyMod: number; delayMod: number };
}

export const FOUND_ITEMS: readonly FoundItemDef[] = [
  { id: 'artifact_drain_lantern', name: 'Drain Lantern', category: 'misc', region: 'sewers', color: '#5eead4', value: 180,
    description: 'Seals itself shut in water: your torch burns no oil while you wade. Step back onto dry ground and it flares, showing what hides nearby. Foes can see the flare too.',
    use: "A salvage diver's lamp, made to go under and come up lit.", place: 'Floodmark Archive',
    readings: { warrior: 'The casing has been dropped down a shaft at least once. It won.', mage: 'The wick is soaked in something that remembers burning.', rogue: 'One flick kills the light. A diver had no use for that. Someone else did.', huntress: 'Scratches on the rim: she counted her dives, and stopped at sixty.', duelist: 'Weighted low, to swing upright after any stumble.', cleric: 'There is a prayer inside the lid. It is only the word "up".' } },
  { id: 'weapon_riveters_pike', name: "Riveter's Pike", category: 'weapon', region: 'sewers', color: '#94a3b8', value: 95,
    description: 'A long tool from a maintenance locker, handled like a spear. Slow, but it finds the gap: strikes ignore 2 armor. The rivets are stamped T, for Tamsin.',
    use: 'For driving hot rivets into a sluice gate from two arms away.', place: 'Cistern Memorial',
    readings: { warrior: 'She braced the butt against her left boot. The wear is still there.', mage: 'The steel has been heated and quenched a thousand times. It has opinions about fire.', rogue: 'A slot in the haft held cigarettes. One is left.', huntress: 'The grip is cut for small hands and long reach.', duelist: 'Hopeless for parrying. Nobody parries a gate.', cleric: 'Six initials under the binding. Five are crossed through.' },
    weapon: { tier: 2, strReq: 12, minDmg: 4, maxDmg: 18, accuracyMod: 1, delayMod: 1.5 } },
  { id: 'artifact_turnkey_buckler', name: 'Turnkey Buckler', category: 'misc', region: 'prison', color: '#a8a29e', value: 200,
    description: 'A cell lock plate strapped to the forearm: +1 armor. The ring of broken keys on it jangles, and foes notice you from 1 tile farther.',
    use: 'A door, once. The prison workshop had plenty of those.', place: 'The Empty Evidence Locker',
    readings: { warrior: 'Quarter-inch iron. You could stand behind this and think.', mage: 'Ward scratches round the keyhole. They kept something in, not out.', rogue: 'Every key is filed flat. Whoever made this found it very funny.', huntress: 'It will ring at the wrong moment. Everything does, once.', duelist: 'The maker left the thumb free for a blade.', cleric: "The maker's mark is a key with no teeth: a turnkey who stopped turning them." } },
  { id: 'artifact_porcelain_insulator', name: 'Porcelain Insulator', category: 'misc', region: 'caves', color: '#f1f5f9', value: 160,
    description: 'Takes one electric jolt from charged water for you, then cracks.',
    use: 'It kept the workshop bench from killing the people who worked at it.', place: 'The Colossus Workshop',
    readings: { warrior: 'Stamped "No. 7". So was the arm with the padded hand.', mage: 'Fired twice, with ash in the glaze. The second firing was to make it forgive.', rogue: 'Worth more whole. Most things are.', huntress: 'Lighter than an egg, and about as patient.', duelist: 'One mistake, paid for in advance.', cleric: 'It was made to be hurt instead of somebody. You are careful with it.' } },
  { id: 'artifact_cracked_insulator', name: 'Cracked Insulator', category: 'misc', region: 'caves', color: '#94a3b8', value: 12,
    description: 'A porcelain insulator with a black line burnt through it. It has done its work, and will not do it again.',
    use: 'It took the jolt that was meant for you.', place: 'Your own pack', readings: {} },
  { id: 'surveyors_chalk', name: "Surveyor's Chalk", category: 'misc', region: 'caves', color: '#fef9c3', value: 14,
    description: 'Glows for days. Use it to mark the ground where you stand: the mark shows on your map, lights the spot for a while and picks out hidden doors and traps close by.',
    use: 'For numbering tunnels nobody intended to come back up without counting.', place: 'Abandoned Assay Lab',
    readings: { warrior: 'Big clear arrows. A person after your own heart.', mage: 'Powdered glassroot in the chalk. That is why it glows.', rogue: 'Rubs off with a wet thumb, if you know to try.', huntress: 'It comes with a plumb bob the size of an acorn.', duelist: 'The surveyor drew footwork in the lid of the box.', cleric: 'Each mark was dated. The dates run out before the chalk does.' } },
  { id: 'artifact_petition_seal', name: 'Petition Seal', category: 'misc', region: 'metropolis', color: '#dc2626', value: 220,
    description: "The old city's seal in bronze and wax. It opens one locked door without a key, and breaks.",
    use: 'Pressed into wax, it meant "someone has heard this".', place: 'Court of Petitions',
    readings: { warrior: 'Doors obey it. You have met captains like that.', mage: 'It does not break the ward on a lock. It embarrasses it.', rogue: 'The most honest lockpick you have ever held.', huntress: 'It smells of a warm office and somebody\'s lunch.', duelist: 'A blade opens one door. So does this. This is quieter.', cleric: 'The seal is unworn. In all those years it was hardly used.' } },
  { id: 'coin_misstrike', name: 'Two-Crowned Misstrike', category: 'misc', region: 'metropolis', color: '#fbbf24', value: 140,
    description: 'A coin struck with two crowns and no king. Any merchant pays well for it, and a collector of oddities would trade.',
    use: 'It should have been melted. The coiner kept it in the press instead.', place: 'Mint of the Last Year',
    readings: { warrior: 'It lands on a crown every time. Do not play for it.', mage: 'Two impressions, a breath apart. In between, something flinched.', rogue: 'There were four of these. You know a man who says he has six.', huntress: 'Cold. The other coins are not.', duelist: 'Perfectly balanced, by accident.', cleric: 'No king on it at all. The coiner was braver than he knew.' } },
  { id: 'glassroot_shard', name: 'Glassroot Shard', category: 'misc', region: 'caves', color: '#a5f3fc', value: 60,
    description: 'Crystal root that keeps a little of the last light it saw. Brew it with a flask of oil at an alchemy pot to make a Glassroot Lamp.',
    use: 'It grew toward the miners\' lamps, and then round their picks.', place: 'Glassroot Grove',
    readings: { warrior: 'It has grown through an oak handle without splitting it.', mage: 'It is not glowing. It is remembering.', rogue: 'It dims when you cup it, like something hiding.', huntress: 'It turned toward you while you slept.', duelist: 'An edge finer than any smith could give it.', cleric: 'It still holds the lamp of the last one who looked at it.' } },
  { id: 'glassroot_lamp', name: 'Glassroot Lamp', category: 'misc', region: 'caves', color: '#67e8f9', value: 110,
    description: 'Set it down where you stand: it burns white for 60 turns, lights the ground around it and shows hidden doors and traps nearby. It cannot be picked up again.',
    use: 'Made by you, from oil and a root that remembers light.', place: 'An alchemy pot', readings: {} },
  { id: 'artifact_ferrymans_tally', name: "Ferryman's Tally", category: 'misc', region: 'halls', color: '#475569', value: 90,
    description: 'A slate token, good for one crossing. There is no river now, but the last boatkeeper may still honour it, deeper in the halls.',
    use: 'One notch, one passenger, one way.', place: 'Obsidian Ferry Landing',
    readings: { warrior: 'It was gripped so hard it kept the shape of a thumb.', mage: 'The name in it is older than the slate.', rogue: 'No questions asked. That is carved on it, too.', huntress: 'Ash in every notch but the last.', duelist: 'The physician paid double, and never crossed.', cleric: 'You say the name aloud. It seems the least you can do.' } },
  { id: 'stillglass_ward', name: 'Stillglass Ward', category: 'misc', region: 'metropolis', color: '#a7f3d0', value: 70,
    description: 'Break it to raise a ring of still air around you for 8 turns. No shot, spell or throw crosses it in either direction, yours included. Anyone can still walk through.',
    use: 'Made for treaty tables, where nobody trusted anybody.', place: 'Merchants of rings, wands and curiosities', readings: {} },
  { id: 'lampblack_salt', name: 'Lampblack Salt', category: 'misc', region: 'prison', color: '#fdba74', value: 45,
    description: 'Burns spare magic for light: turns up to 3 charges from your wands into torch oil, 75 oil for each. The wand with the most charges pays first.',
    use: 'A lamplighter\'s trick, for nights when the oil cart did not come.', place: 'Merchants of oil, wands and curiosities', readings: {} },
  { id: 'vigil_candle', name: 'Vigil Candle', category: 'misc', region: 'sewers', color: '#fde8b8', value: 35,
    description: 'Set it down where you stand: for 40 turns it burns small and steady, needs no oil, and calms the mind of anyone beside it. The Hollow will not come near. It cannot be picked up again.',
    use: 'The Wick left one at every turning, for whoever came after with a dead lamp.', place: 'Any floor; merchants of oil and oddities', readings: {} },
  { id: 'wick_cordial', name: "Wick-Keeper's Cordial", category: 'misc', region: 'prison', color: '#e0a458', value: 50,
    description: 'Restores 35 sanity, and for 25 turns the dark weighs on you a quarter as much.',
    use: 'Night-watch issue: one mouthful at the lamp, one at the end of the round.', place: 'Floor 3 and below; merchants of oil and oddities', readings: {} },
  { id: 'keepers_charm', name: "Keeper's Charm", category: 'misc', region: 'prison', color: '#ffd9a0', value: 60,
    description: 'Works by itself, once, from your pack. When your torch goes out or your mind sinks below 20, it burns up: 150 oil for the torch, 25 sanity, and 15 turns of the dark weighing a quarter as much.',
    use: 'A wick, a hair and a knot. Every keeper carried one and none would say who for.', place: 'Archivists and arcanists', readings: {} },
  // ---- campfire recipes (#2687): one from each region's kitchen or shelter; all can be cooked at a pot -------------
  { id: 'food_cistern_broth', name: 'Cistern Broth', category: 'food', region: 'sewers', color: '#4d7c5f', value: 30,
    description: "Watchman Corin's recipe. Mends some health and stops poison.", use: '"Boil it until it stops moving."', place: "The watchman's pot", readings: {} },
  { id: 'food_hearth_hardtack', name: 'Hearth Hardtack', category: 'food', region: 'prison', color: '#d6b98c', value: 26,
    description: "The cellblock baker's recipe. Fills you, and sits like armor: a small shield.", use: '"Hit a guard with it if you must."', place: 'Contraband Kitchen', readings: {} },
  { id: 'food_miners_stew', name: "Miner's Stew", category: 'food', region: 'caves', color: '#b45309', value: 45,
    description: "Foreman Bera's recipe. Very filling, and mends you for 10 turns.", use: '"One tin, two people, no complaints."', place: 'The Last Lift', readings: {} },
  { id: 'food_conservatory_tea', name: 'Conservatory Tea', category: 'food', region: 'metropolis', color: '#a3e635', value: 45,
    description: "Gardener Lin's recipe. Clears weakness and returns a charge to every wand you carry.", use: '"For evenings, when there were evenings."', place: 'Sunless Conservatory', readings: {} },
  { id: 'food_ash_flatbread', name: 'Ash Flatbread', category: 'food', region: 'halls', color: '#9ca3af', value: 40,
    description: "Pilgrim Soren's recipe. Mends some health, and warms: chill and frost let go of you.", use: '"I baked for two."', place: 'Ash Pilgrim Shelter', readings: {} },
];

export const FOUND_ITEM_BY_ID: ReadonlyMap<string, FoundItemDef> = new Map(FOUND_ITEMS.map((d) => [d.id, d]));

/** Shown on the exhibit page: the objects, not the food or what is made from them. */
export const EXHIBIT: readonly FoundItemDef[] = FOUND_ITEMS.filter((d) => d.category !== 'food' && Object.keys(d.readings).length > 0);

/** What this class notices about an object, or undefined when there is nothing more to see. */
export function classReading(templateId: string, heroClass: HeroClass): string | undefined {
  return FOUND_ITEM_BY_ID.get(templateId)?.readings[heroClass];
}

const STACKS: ReadonlySet<string> = new Set(['surveyors_chalk', 'coin_misstrike', 'glassroot_shard', 'glassroot_lamp', 'stillglass_ward', 'lampblack_salt', 'vigil_candle', 'wick_cordial', 'keepers_charm']);

export const FOUND_ITEM_TEMPLATES = Object.fromEntries(
  FOUND_ITEMS.map((d) => [d.id, {
    templateId: d.id,
    name: d.name,
    category: d.category,
    stackable: d.category === 'food' || STACKS.has(d.id),
    value: d.value,
    color: d.color,
    description: d.description,
    alwaysIdentified: true as const,
    ...(d.weapon ?? {}),
  }])
);

/** How many marks a stick of chalk is good for. */
export const CHALK_MARKS = 6;
export const LAMP_TURNS = 60;
export const WARD_TURNS = 8;
export const SALT_CHARGES = 3;
export const SALT_OIL = 75;
export const CHALK_TURNS = 12;
