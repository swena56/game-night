/**
 * What is worn besides weapon, armor and rings (1.5): eight helmets, eight pairs of gloves, eight pairs of boots, and six
 * trinkets. Pure data (type imports only), added to EXPANSION_ITEMS, so each is a template, an innate property and a place
 * it is found, like every other piece of Echoes of the Depths.
 *
 *   - small gear has no level, no strength need and no curse, and nothing about it is hidden: what you read is what it does
 *   - finer pieces also roll a property from the `worn` pool of affixData.ts, up to Epic (itemRarity.ts)
 *   - a trinket gives one effect at a price, and a style of play to go with it
 *   - they take the place of other loot (wornLoot.ts); a floor's layout and foes do not move
 */
import type { AffixDef, GearTheme, StatMod, TriggerMod } from './affixData';
import type { ExpansionItem } from './expansionItems';
import type { MerchantKind } from './economy';
import type { RegionId } from './types';

type Part = { theme: GearTheme; icon: string; prop: string; text: string; drawback?: string; stats?: readonly StatMod[]; triggers?: readonly TriggerMod[] };

const WORTH: Partial<Record<RegionId, number>> = { sewers: 45, prison: 60, caves: 75, metropolis: 95, halls: 115 };

function piece(category: 'head' | 'hands' | 'feet', id: string, name: string, region: RegionId | null, color: string, lore: string, p: Part): ExpansionItem {
  const { prop, ...innate } = p;
  return {
    id, name, category, color, regions: region ? [region] : [], sold: region ? [] : ['armorer'], value: region ? WORTH[region]! : 90,
    description: `${lore} ${p.text}`, innate: { name: prop, ...innate },
  };
}
function trinket(id: string, name: string, regions: readonly RegionId[], color: string, lore: string, p: Part): ExpansionItem {
  const { prop, ...innate } = p;
  const sold: MerchantKind[] = ['curio'];
  return { id, name, category: 'misc', color, regions, sold, value: 190, description: `${lore} ${p.text} ${p.drawback}`, innate: { name: prop, ...innate } };
}

export const WORN_ITEMS: readonly ExpansionItem[] = [
  // ---- helmets ---------------------------------------------------------------------------------------------------
  piece('head', 'helm_diver', 'Diver\'s Helm', 'sewers', '#5f9ea0', 'Riveted copper, with a window the size of a coin.',
    { prop: 'Under Pressure', icon: '🌊', theme: 'elemental', text: 'Standing in water, blows hurt 15% less.', stats: [{ stat: 'taken', n: 0.85, when: { heroInWater: true } }] }),
  piece('head', 'cap_lamplighter', 'Lamplighter\'s Cap', 'sewers', '#d9a441', 'The brim is singed where the pole leaned.',
    { prop: 'On the Round', icon: '🏮', theme: 'light', text: 'In good light, +8% accuracy. Kindling a sconce gives 6 sanity, three times a floor.', stats: [{ stat: 'accuracy', n: 1.08, when: { light: 'lit' } }], triggers: [{ on: 'kindle', perFloor: 3, do: [{ kind: 'sanity', n: 6 }] }] }),
  piece('head', 'hat_watchman', 'Watchman\'s Kettle Hat', 'prison', '#8b929c', 'A wide brim, dented from above.',
    { prop: 'Heads Down', icon: '🛡️', theme: 'defence', text: 'Charged blows, and blows from elites and guardians, hurt 10% less.', stats: [{ stat: 'taken', n: 0.9, when: { heavyBlow: true } }] }),
  piece('head', 'helm_pit', 'Pit Helmet', 'caves', '#b08d57', 'Boiled leather over a steel cap, with somebody\'s number on it.',
    { prop: 'Hard Hat', icon: '⛑️', theme: 'heavy', text: '+1 armor, and nothing else to remember.', stats: [{ stat: 'flatTaken', n: -1 }] }),
  piece('head', 'circlet_rodwright', 'Rodwright\'s Circlet', 'metropolis', '#9f8fe0', 'A copper band worn by those who tested what they sold.',
    { prop: 'Proof Mark', icon: '✨', theme: 'elemental', text: 'Your wands and spells hit 10% harder.', stats: [{ stat: 'spell', n: 1.1 }] }),
  piece('head', 'mask_court', 'Court Mask', 'metropolis', '#d8c08a', 'Porcelain. It was rude to be recognised.',
    { prop: 'A Private Word', icon: '🎭', theme: 'precision', text: '+10% critical chance against a foe with no other foe within 2 tiles of it.', stats: [{ stat: 'crit', n: 0.1, when: { foeAlone: true } }] }),
  piece('head', 'veil_ash', 'Ash Veil', 'halls', '#a39a94', 'Grey gauze, so that you need not see all of it.',
    { prop: 'Eyes Lowered', icon: '👁️', theme: 'mind', text: 'The dark costs you 20% less sanity.', stats: [{ stat: 'sanityLoss', n: 0.8 }] }),
  piece('head', 'hood_gloam', 'Gloamhood', null, '#5b5480', 'It is a little darker inside than it should be.',
    { prop: 'No Face', icon: '🌘', theme: 'dark', text: 'Standing in darkness, foes notice you from 1 tile less.', stats: [{ stat: 'notice', n: -1, when: { light: 'dark' } }] }),

  // ---- gloves ----------------------------------------------------------------------------------------------------
  piece('hands', 'gauntlets_tanner', 'Tanner\'s Gauntlets', 'sewers', '#7d8f4a', 'Whatever the pits were for, it never washed out.',
    { prop: 'Bad Hides', icon: '🧪', theme: 'venom', text: 'Every fourth hit poisons the foe for 3 turns.', triggers: [{ on: 'hit', every: 4, do: [{ kind: 'foe_status', status: 'poison', turns: 3, power: 2 }] }] }),
  piece('hands', 'wraps_fighter', 'Fighter\'s Wraps', 'prison', '#c9b8a0', 'Strips of bedsheet, wound by someone who expected company.',
    { prop: 'Yard Rules', icon: '👊', theme: 'heavy', text: '+10% damage with two or more foes beside you.', stats: [{ stat: 'damage', n: 1.1, when: { crowded: true } }] }),
  piece('hands', 'gloves_cutpurse', 'Cutpurse Gloves', 'prison', '#6b6577', 'Fingertips gone, all ten of them, on purpose.',
    { prop: 'Before They Turn', icon: '🗡️', theme: 'dark', text: '+12% damage to a foe you catch unaware.', stats: [{ stat: 'damage', n: 1.12, when: { surprise: true } }] }),
  piece('hands', 'grips_pikeman', 'Pikeman\'s Grips', 'caves', '#a3b18a', 'Palms like tree bark. They do not slip.',
    { prop: 'Hold, Then Thrust', icon: '🔱', theme: 'precision', text: '+12% damage to a foe that is winding up.', stats: [{ stat: 'damage', n: 1.12, when: { foeWindup: true } }] }),
  piece('hands', 'gloves_linesman', 'Linesman\'s Gloves', 'caves', '#d9cf5a', 'Rubber, mostly. There is one hole.',
    { prop: 'Live Wire', icon: '🌩️', theme: 'storm', text: 'Using a wand charges you: your next hit within 6 turns arcs 25% of it to foes nearby. Rests 4 turns.',
      triggers: [{ on: 'cast', rest: 4, do: [{ kind: 'charge', turns: 6 }] }, { on: 'hit', when: { charged: true }, spends: true, do: [{ kind: 'arc', share: 0.25 }] }] }),
  piece('hands', 'mitts_rimed', 'Rimed Mitts', 'metropolis', '#9fd8ef', 'The fountain-keepers wore these to break the ice.',
    { prop: 'Cold Hands', icon: '❄️', theme: 'frost', text: 'Every fourth hit chills the foe for 2 turns.', triggers: [{ on: 'hit', every: 4, do: [{ kind: 'foe_status', status: 'slow', turns: 2, power: 1 }] }] }),
  piece('hands', 'mitts_furnace', 'Furnace Mitts', 'halls', '#e2703a', 'Quilted, scorched, and still warm.',
    { prop: 'Stoke It', icon: '🔥', theme: 'fire', text: '+12% damage to burning foes.', stats: [{ stat: 'damage', n: 1.12, when: { foeStatus: ['burning'] } }] }),
  piece('hands', 'gloves_herbalist', 'Herbalist\'s Gloves', null, '#7bbf6a', 'Green to the wrist, and no longer from dye.',
    { prop: 'Green Fingers', icon: '🌿', theme: 'consumable', text: 'Using or throwing a seed gives 4 shielding. Rests 6 turns.', triggers: [{ on: 'sow', rest: 6, do: [{ kind: 'shield', n: 4, cap: 8 }] }] }),

  // ---- boots -----------------------------------------------------------------------------------------------------
  piece('feet', 'waders_cistern', 'Cistern Waders', 'sewers', '#4f7f78', 'Waxed to the thigh, and patched above that.',
    { prop: 'Sure in the Wet', icon: '🌊', theme: 'elemental', text: 'Standing in water, +15% evasion.', stats: [{ stat: 'dodge', n: 1.15, when: { heroInWater: true } }] }),
  piece('feet', 'soles_soft', 'Soft Soles', 'prison', '#5c5668', 'Felt, three layers deep. A turnkey sold them to a prisoner.',
    { prop: 'After Lights Out', icon: '🤫', theme: 'dark', text: 'Your blows are heard 2 tiles less far.', stats: [{ stat: 'noise', n: -2 }] }),
  piece('feet', 'boots_hobnailed', 'Hobnailed Boots', 'caves', '#8a6f4d', 'They bite the rock and do not let go.',
    { prop: 'Dig In', icon: '⛰️', theme: 'defence', text: 'With a wall right beside you, blows hurt 10% less.', stats: [{ stat: 'taken', n: 0.9, when: { byWall: true } }] }),
  piece('feet', 'boots_sapper', 'Sapper\'s Boots', 'caves', '#a8743f', 'Clay-packed and thick in the sole. The last pair did its work.',
    { prop: 'Watch Your Step', icon: '⚡', theme: 'elemental', text: 'Fire, gas, traps and shocks hurt 25% less.', stats: [{ stat: 'hazard', n: 0.75 }] }),
  piece('feet', 'boots_courier', 'Courier\'s Boots', 'metropolis', '#b5563f', 'Resoled eleven times, and never late.',
    { prop: 'Express', icon: '👢', theme: 'resource', text: 'You move 6% faster.', stats: [{ stat: 'speed', n: 1.06 }] }),
  piece('feet', 'slippers_duelling', 'Duelling Slippers', 'metropolis', '#d98ca0', 'Satin, with chalk on the toes.',
    { prop: 'Measure', icon: '🤺', theme: 'precision', text: 'Evading a blow gives 4 shielding. Rests 4 turns.', triggers: [{ on: 'dodge', rest: 4, do: [{ kind: 'shield', n: 4, cap: 8 }] }] }),
  piece('feet', 'boots_gravedigger', 'Gravedigger\'s Boots', 'halls', '#6f6a5c', 'Something under the ground knows the tread, and moves over.',
    { prop: 'On Good Terms', icon: '⛓️', theme: 'curse', text: '+12% evasion while you wear anything cursed or with a pact.', stats: [{ stat: 'dodge', n: 1.12, when: { cursesWorn: 1 } }] }),
  piece('feet', 'sandals_pilgrim', 'Pilgrim\'s Sandals', null, '#c7a66b', 'Made for walking a long way behind somebody else\'s light.',
    { prop: 'Small Flame', icon: '🪔', theme: 'light', text: 'Your torch burns 8% less oil.', stats: [{ stat: 'burn', n: 0.92 }] }),

  // ---- trinkets: the six styles that had none ----------------------------------------------------------------------
  trinket('artifact_rimeheart', 'Rimeheart', ['metropolis'], '#a9e2f5', 'Cut from the ice at the bottom of the royal fountain. It beats, slowly.',
    { prop: 'Cold Heart', icon: '❄️', theme: 'frost', text: 'Every fifth hit freezes the water round the foe and chills it for 3 turns.', drawback: 'Your torch burns 10% faster.',
      stats: [{ stat: 'burn', n: 1.1 }], triggers: [{ on: 'hit', every: 5, do: [{ kind: 'freeze', radius: 1 }, { kind: 'foe_status', status: 'slow', turns: 3, power: 1 }] }] }),
  trinket('artifact_coilspring', 'Coilspring', ['caves', 'metropolis'], '#e6d95c', 'Wound the wrong way round, and it wants you to know.',
    { prop: 'Wound Tight', icon: '🌩️', theme: 'storm', text: 'Using a wand charges you: your next hit within 6 turns arcs 40% of it to foes nearby. Rests 6 turns.', drawback: 'Fire, gas, traps and shocks hurt you 20% more.',
      stats: [{ stat: 'hazard', n: 1.2 }],
      triggers: [{ on: 'cast', rest: 6, do: [{ kind: 'charge', turns: 6 }] }, { on: 'hit', when: { charged: true }, spends: true, do: [{ kind: 'arc', share: 0.4 }] }] }),
  trinket('artifact_adderstone', 'Adderstone', ['sewers', 'caves'], '#8fce5a', 'A pebble with a hole worn through it by something patient.',
    { prop: 'Second Bite', icon: '🐍', theme: 'venom', text: 'A hit on a poisoned foe deepens the poison by 1, up to 4 a turn.', drawback: 'Your blows deal 6% less.',
      stats: [{ stat: 'damage', n: 0.94 }], triggers: [{ on: 'hit', when: { foeStatus: ['poison'] }, do: [{ kind: 'deepen', status: 'poison', by: 1, cap: 4 }] }] }),
  trinket('artifact_still_head', 'Still-Head', ['prison', 'metropolis'], '#c98f5a', 'The top half of somebody\'s still. Everything passes through it first.',
    { prop: 'The Angel\'s Share', icon: '⚗️', theme: 'consumable', text: 'A potion or scroll gives 8 shielding. Rests 8 turns.', drawback: 'Food, potions and gear heal you 10% less.',
      stats: [{ stat: 'mend', n: 0.9 }], triggers: [{ on: 'consume', rest: 8, do: [{ kind: 'shield', n: 8, cap: 12 }] }] }),
  trinket('artifact_gallows_token', 'Gallows Token', ['prison', 'halls'], '#d06a7c', 'A lead coin, for the man with the rope. It was given back.',
    { prop: 'Already Paid', icon: '⛓️', theme: 'curse', text: '+8% damage with a cursed or pact piece worn; with three, blows also hurt you 12% less.', drawback: 'The Hollow notices you half again as fast.',
      stats: [{ stat: 'damage', n: 1.08, when: { cursesWorn: 1 } }, { stat: 'taken', n: 0.88, when: { cursesWorn: 3 } }, { stat: 'hollow', n: 1.5 }] }),
  trinket('artifact_plumb_bob', 'Plumb Bob', ['caves', 'metropolis'], '#f0d667', 'It hangs true, even here, and it glints.',
    { prop: 'Dead Centre', icon: '🎯', theme: 'precision', text: 'Your critical hits strike a quarter harder.', drawback: 'Foes notice you from 1 tile farther.',
      stats: [{ stat: 'critBonus', n: 0.375 }, { stat: 'notice', n: 1 }] }),
];

/** The slot name affixData.ts files the rolled properties of small gear under. */
