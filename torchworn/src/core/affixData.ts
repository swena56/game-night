/**
 * Every property a piece of gear can carry, as data. A property is a list of passive stat changes and a list of
 * triggered effects, each with the condition it needs; `gearMods.ts` works out the passive side and
 * `actions/gear.ts` plays the triggers. Nothing else in the rules knows a property by name.
 *
 * What the tiers mean (docs/builds.md):
 *   minor      Uncommon and up: a small, always-on specialization
 *   notable    Rare and up: a conditional property that rewards a way of playing
 *   charm      Rare rings and up: the same, for the ring slot
 *   signature  Legendary and Mythic: a power a build can be made around
 *   mythic     Awakening
 *   pact       found only on cursed gear: real power at a real price. The curse is what binds the item to you; lifting
 *              it sets you free to take the item off, and leaves the pact, power and price both
 *   innate     what a pattern does whatever its rarity (expansionItems.ts): never rolled, reworked or saved on the item
 *
 * `classic` marks the properties competitive matches use, with the numbers they have always had there.
 */
import type { Item, StatusKind } from './types';

export type AffixTier = 'minor' | 'notable' | 'charm' | 'signature' | 'mythic' | 'pact' | 'innate';

/** A way of playing. Shown on items, and what loot leans on (a little) when a hero is already heading somewhere. */
export type GearTheme =
  | 'light' | 'dark' | 'heavy' | 'precision' | 'defence' | 'elemental' | 'consumable' | 'mind' | 'resource'
  | 'fire' | 'frost' | 'storm' | 'venom' | 'curse';
export const THEME_META: Record<GearTheme, { name: string; icon: string; color: string }> = {
  light: { name: 'Light', icon: '🏮', color: '#ffcf70' },
  dark: { name: 'Dark & stealth', icon: '🌘', color: '#a58be0' },
  heavy: { name: 'Heavy blows', icon: '🔨', color: '#e08a6a' },
  precision: { name: 'Precision', icon: '🎯', color: '#f0d667' },
  defence: { name: 'Defence', icon: '🛡️', color: '#8fb7d9' },
  elemental: { name: 'Elements', icon: '⚡', color: '#67d3e8' },
  consumable: { name: 'Draughts & scrolls', icon: '⚗️', color: '#7bd39a' },
  mind: { name: 'The mind', icon: '👁️', color: '#d99ad6' },
  resource: { name: 'Thrift', icon: '🪔', color: '#d4b06a' },
  fire: { name: 'Fire', icon: '🔥', color: '#ff8a4a' },
  frost: { name: 'Frost', icon: '❄️', color: '#8fd3f5' },
  storm: { name: 'Storm', icon: '🌩️', color: '#e6d95c' },
  venom: { name: 'Venom', icon: '🧪', color: '#8fce5a' },
  curse: { name: 'Curses', icon: '⛓️', color: '#d06a7c' },
};

/** What must be true. Everything listed must hold. */
export interface GearCond {
  /** Logical light at the hero's feet (illumination.ts): lit = steady or warm, dark = dark or dim. */
  light?: 'lit' | 'dark';
  sanityBelow?: number;
  sanityFrom?: number;
  hpBelow?: number;
  /** Charged by a `charge` effect, until spent or it fades. */
  charged?: true;
  /** Roused by a `fervor` effect, until it fades. */
  fervor?: true;
  /** Open flame within FLAME_REACH: burning ground, lava, a brazier, a hearth, or a foe on fire. */
  nearFire?: true;
  /** At least this many worn pieces are cursed or carry a pact. */
  cursesWorn?: number;
  heroInWater?: true;
  /** The hero has any shielding up. */
  shielded?: true;
  /** A solid tile right beside the hero (not corner to corner). */
  byWall?: true;
  /** Two or more foes beside the hero. */
  crowded?: true;
  // about the foe or the blow: these can't be judged by standing still
  foeHpBelow?: number;
  foeBig?: true;
  foeStatus?: readonly StatusKind[];
  foeArmored?: true;
  foeInWater?: true;
  foeWetOrChilled?: true;
  surprise?: true;
  heavyBlow?: true;
  fromAfar?: true;
  /** The attacker is beside the hero. */
  upClose?: true;
  /** An elite, or a creature that shuns light. */
  foeAccursed?: true;
  /** The foe is winding up a marked move or a charge. */
  foeWindup?: true;
  /** No other foe within 2 tiles of it. */
  foeAlone?: true;
}

/** Multiplied together. */
export type MultStat = 'damage' | 'accuracy' | 'dodge' | 'taken' | 'speed' | 'spell' | 'burn' | 'oilGain' | 'hazard' | 'sanityLoss' | 'sanityGain' | 'hollow' | 'mend';
/** Added together. */
export type AddStat = 'crit' | 'critBonus' | 'life' | 'phase' | 'thorns' | 'flatTaken' | 'noise' | 'notice' | 'deathward' | 'unbound';
export type GearStat = MultStat | AddStat;

export interface StatMod {
  stat: GearStat;
  n: number;
  /** Added to `n` for each level of the item (innate properties only). */
  perLevel?: number;
  when?: GearCond;
}

export type GearEvent =
  | 'hit' | 'crit' | 'kill' | 'afflict' | 'cast'
  | 'soaked' | 'struck' | 'dodge' | 'hurt'
  | 'consume' | 'sow' | 'kindle' | 'discover'
  | 'torch_out' | 'enter_dark' | 'mind_worse' | 'mind_better';

export type GearEffect =
  | { kind: 'shield'; n: number; cap: number }
  | { kind: 'heal'; n: number }
  | { kind: 'oil'; n: number }
  | { kind: 'sanity'; n: number }
  | { kind: 'charge'; turns: number }
  | { kind: 'self_status'; status: StatusKind; turns: number; power: number }
  | { kind: 'foe_status'; status: StatusKind; turns: number; power: number }
  /** The hero's gear is roused for this long. */
  | { kind: 'fervor'; turns: number }
  /** An affliction the foe already has bites harder, up to a limit. */
  | { kind: 'deepen'; status: StatusKind; by: number; cap: number }
  /** A light burns where the foe stood: real light, for sight, sanity and gear alike. */
  | { kind: 'glow'; turns: number }
  /** Water around the foe freezes (elements.ts), holding whoever stands in it. */
  | { kind: 'freeze'; radius: number }
  /** Foes beside the target take a share of the blow (0: only the affliction). */
  | { kind: 'burst'; share: number; status?: StatusKind; turns?: number; power?: number }
  /** Foes within 2 of the target take a share of the blow, half as much again standing in water. From water to water it reaches twice as far. */
  | { kind: 'arc'; share: number }
  /** The attacker takes back what the shield soaked. */
  | { kind: 'answer'; max: number };

export interface TriggerMod {
  on: GearEvent;
  do: readonly GearEffect[];
  when?: GearCond;
  chance?: number;
  /** Only every nth time. */
  every?: number;
  /** Turns before it can happen again. */
  rest?: number;
  /** At most this many times on one floor. */
  perFloor?: number;
  /** Paid from the torch; with less oil than this it does not happen. */
  oil?: number;
  /** Uses up a charge. */
  spends?: true;
}

export interface AffixDef {
  id: string;
  name: string;
  /** `worn`: helmets, gloves and boots. */
  slot: 'weapon' | 'armor' | 'ring' | 'worn' | 'any';
  tier: AffixTier;
  theme: GearTheme;
  icon: string;
  /** What it does, with its condition. */
  text: string;
  /** What it costs. */
  drawback?: string;
  /** word put in front of the base name (notables, pacts) */
  prefix?: string;
  /** phrase after the base name (minors) */
  suffix?: string;
  /** names a Legendary with this power can have */
  titles?: readonly string[];
  /** numbers changed on the item itself when it is rolled, and how to take them off again */
  apply?: (item: Item) => void;
  undo?: (item: Item) => void;
  stats?: readonly StatMod[];
  triggers?: readonly TriggerMod[];
  /** In competitive matches: `true` for the same rules, or the older numbers kept there. */
  classic?: true | { stats: readonly StatMod[] };
}

const round2 = (n: number) => Math.round(n * 100) / 100;
const WOUNDED: readonly StatusKind[] = ['bleeding', 'paralysis', 'crippled', 'rooted', 'terror', 'sundered'];
const ELEMENTAL: readonly StatusKind[] = ['burning', 'poison', 'corrosion', 'slow'];

export const AFFIX_DEFS: readonly AffixDef[] = [
  // ---- minor -----------------------------------------------------------------------------------------------------
  { id: 'honed', name: 'Honed', slot: 'weapon', tier: 'minor', theme: 'heavy', icon: '🔪', text: '+1 minimum and maximum damage.', suffix: 'of Honing', classic: true,
    apply: (it) => { it.minDmg = (it.minDmg ?? 1) + 1; it.maxDmg = (it.maxDmg ?? 4) + 1; },
    undo: (it) => { it.minDmg = Math.max(1, (it.minDmg ?? 2) - 1); it.maxDmg = Math.max(1, (it.maxDmg ?? 5) - 1); } },
  { id: 'balanced', name: 'Balanced', slot: 'weapon', tier: 'minor', theme: 'precision', icon: '⚖️', text: '+8% accuracy.', suffix: 'of Balance', classic: true,
    apply: (it) => { it.accuracyMod = round2((it.accuracyMod ?? 1) * 1.08); },
    undo: (it) => { it.accuracyMod = round2((it.accuracyMod ?? 1.08) / 1.08); } },
  { id: 'featherweight', name: 'Featherweight', slot: 'any', tier: 'minor', theme: 'resource', icon: '🪶', text: 'Needs 1 less strength.', suffix: 'of Lightness', classic: true,
    apply: (it) => { if (it.strReq) it.strReq = Math.max(8, it.strReq - 1); },
    undo: (it) => { if (it.strReq) it.strReq += 1; } },
  { id: 'quickened', name: 'Quickened', slot: 'weapon', tier: 'minor', theme: 'precision', icon: '⏱️', text: 'Attacks 7% faster.', suffix: 'of Haste', classic: true,
    apply: (it) => { it.delayMod = round2((it.delayMod ?? 1) * 0.93); },
    undo: (it) => { it.delayMod = round2((it.delayMod ?? 0.93) / 0.93); } },
  { id: 'hushed', name: 'Hushed', slot: 'weapon', tier: 'minor', theme: 'dark', icon: '🤫', text: 'Blows are heard 2 tiles less far.', suffix: 'of Hush',
    stats: [{ stat: 'noise', n: -2 }] },
  { id: 'reinforced', name: 'Reinforced', slot: 'armor', tier: 'minor', theme: 'defence', icon: '🔩', text: '+1 maximum armor.', suffix: 'of Reinforcement', classic: true,
    apply: (it) => { it.maxDr = (it.maxDr ?? 2) + 1; },
    undo: (it) => { it.maxDr = Math.max(it.minDr ?? 0, (it.maxDr ?? 3) - 1); } },
  { id: 'padded', name: 'Padded', slot: 'armor', tier: 'minor', theme: 'defence', icon: '🧶', text: '+1 minimum armor.', suffix: 'of Padding', classic: true,
    apply: (it) => { it.minDr = (it.minDr ?? 0) + 1; it.maxDr = Math.max(it.maxDr ?? 2, (it.minDr ?? 0) + 1); },
    undo: (it) => { it.minDr = Math.max(0, (it.minDr ?? 1) - 1); } },
  { id: 'thrifty', name: 'Shuttered', slot: 'armor', tier: 'minor', theme: 'resource', icon: '🪔', text: 'Your torch burns 10% less oil.', suffix: 'of Thrift',
    stats: [{ stat: 'burn', n: 0.9 }] },
  { id: 'steadfast', name: 'Steadfast', slot: 'armor', tier: 'minor', theme: 'mind', icon: '🧿', text: 'The dark costs you 20% less sanity.', suffix: 'of Calm',
    stats: [{ stat: 'sanityLoss', n: 0.8 }] },

  // ---- notable: weapons ------------------------------------------------------------------------------------------
  { id: 'executioner', name: 'Executioner', slot: 'weapon', tier: 'notable', theme: 'precision', icon: '🪓', text: '+25% damage to foes below 30% health.', prefix: "Executioner's", classic: true,
    stats: [{ stat: 'damage', n: 1.25, when: { foeHpBelow: 0.3 } }] },
  { id: 'giantslayer', name: 'Giantslayer', slot: 'weapon', tier: 'notable', theme: 'heavy', icon: '🐉', text: '+25% damage to elites and bosses.', prefix: 'Giantslayer', classic: true,
    stats: [{ stat: 'damage', n: 1.25, when: { foeBig: true } }] },
  { id: 'cruel', name: 'Cruel', slot: 'weapon', tier: 'notable', theme: 'heavy', icon: '🩸', text: '+25% damage to foes that are bleeding, pinned, sundered or terrified.', prefix: 'Cruel',
    stats: [{ stat: 'damage', n: 1.25, when: { foeStatus: WOUNDED } }],
    classic: { stats: [{ stat: 'damage', n: 1.2, when: { foeStatus: ['burning', 'poison', 'bleeding', 'slow', 'paralysis'] } }] } },
  { id: 'reckless', name: 'Reckless', slot: 'weapon', tier: 'notable', theme: 'heavy', icon: '💢', text: '+25% damage.', drawback: '-10% evasion.', prefix: 'Reckless', classic: true,
    stats: [{ stat: 'damage', n: 1.25 }, { stat: 'dodge', n: 0.9 }] },
  { id: 'arcane_edged', name: 'Spell-Etched', slot: 'weapon', tier: 'notable', theme: 'elemental', icon: '✨', text: '+30% damage to burning, poisoned, corroded or slowed foes.', drawback: '-1 minimum damage.', prefix: 'Spell-Etched', classic: true,
    apply: (it) => { it.minDmg = Math.max(1, (it.minDmg ?? 1) - 1); },
    undo: (it) => { it.minDmg = (it.minDmg ?? 1) + 1; },
    stats: [{ stat: 'damage', n: 1.3, when: { foeStatus: ELEMENTAL } }] },
  { id: 'emberlit', name: 'Lamplit', slot: 'weapon', tier: 'notable', theme: 'light', icon: '🏮', text: '+20% damage while you stand in good light.', drawback: '-10% damage in the dark.', prefix: 'Lamplit',
    stats: [{ stat: 'damage', n: 1.2, when: { light: 'lit' } }, { stat: 'damage', n: 0.9, when: { light: 'dark' } }] },
  { id: 'gloamforged', name: 'Gloamforged', slot: 'weapon', tier: 'notable', theme: 'dark', icon: '🌘', text: '+25% damage while you stand in darkness, and blows are heard 1 tile less far.', prefix: 'Gloamforged',
    stats: [{ stat: 'damage', n: 1.25, when: { light: 'dark' } }, { stat: 'noise', n: -1 }] },
  { id: 'breacher', name: 'Breacher', slot: 'weapon', tier: 'notable', theme: 'heavy', icon: '⚒️', text: '+25% damage to armored or shielded foes.', prefix: "Breacher's",
    stats: [{ stat: 'damage', n: 1.25, when: { foeArmored: true } }] },
  { id: 'keen_eyed', name: 'Keen-Eyed', slot: 'weapon', tier: 'notable', theme: 'precision', icon: '🎯', text: '10% of hits are critical (half as hard again); 35% when you catch a foe unaware.', prefix: 'Keen-Eyed',
    stats: [{ stat: 'crit', n: 0.1 }, { stat: 'crit', n: 0.25, when: { surprise: true } }] },
  { id: 'stormtouched', name: 'Stormtouched', slot: 'weapon', tier: 'notable', theme: 'storm', icon: '⚡', text: 'Hitting a foe that is chilled or in water sends 35% of the blow into others nearby, and twice as far through water (every 2 turns).', prefix: 'Stormtouched',
    triggers: [{ on: 'hit', when: { foeWetOrChilled: true }, rest: 2, do: [{ kind: 'arc', share: 0.35 }] }] },
  { id: 'attuned', name: 'Attuned', slot: 'weapon', tier: 'notable', theme: 'elemental', icon: '🔮', text: 'Setting an affliction on a foe with a blow gives you 3 shielding (every 3 turns).', prefix: 'Attuned',
    triggers: [{ on: 'afflict', rest: 3, do: [{ kind: 'shield', n: 3, cap: 9 }] }] },
  { id: 'fraying', name: 'Fraying', slot: 'weapon', tier: 'notable', theme: 'mind', icon: '👁️', text: '+25% damage while your sanity is below 60.', prefix: 'Fraying',
    stats: [{ stat: 'damage', n: 1.25, when: { sanityBelow: 60 } }] },

  { id: 'pyrebound', name: 'Pyrebound', slot: 'weapon', tier: 'notable', theme: 'fire', icon: '🔥', text: 'Every third hit sets the foe alight. +20% damage to burning foes, and one that dies burning sets the foes beside it alight (every 2 turns).', prefix: 'Pyrebound',
    stats: [{ stat: 'damage', n: 1.2, when: { foeStatus: ['burning'] } }],
    triggers: [{ on: 'hit', every: 3, do: [{ kind: 'foe_status', status: 'burning', turns: 4, power: 2 }] }, { on: 'kill', when: { foeStatus: ['burning'] }, rest: 2, do: [{ kind: 'burst', share: 0, status: 'burning', turns: 4, power: 2 }] }] },
  { id: 'candlewake', name: 'Candlewake', slot: 'weapon', tier: 'notable', theme: 'fire', icon: '🕯️', text: '+15% damage within 2 tiles of open flame. A foe that dies burning leaves a light for 9 turns and gives you 3 sanity (every 3 turns).', prefix: 'Candlewake',
    stats: [{ stat: 'damage', n: 1.15, when: { nearFire: true } }],
    triggers: [{ on: 'kill', when: { foeStatus: ['burning'] }, rest: 3, do: [{ kind: 'glow', turns: 9 }, { kind: 'sanity', n: 3 }] }] },
  { id: 'rimebound', name: 'Rimebound', slot: 'weapon', tier: 'notable', theme: 'frost', icon: '❄️', text: 'Every third hit chills the foe for 3 turns and freezes the water around it.', prefix: 'Rimebound',
    triggers: [{ on: 'hit', every: 3, do: [{ kind: 'foe_status', status: 'slow', turns: 3, power: 1 }, { kind: 'freeze', radius: 1 }] }] },
  { id: 'festering', name: 'Festering', slot: 'weapon', tier: 'notable', theme: 'venom', icon: '🧪', text: '+20% damage to poisoned or corroded foes. One that dies so poisons the foes beside it (every 2 turns).', prefix: 'Festering',
    stats: [{ stat: 'damage', n: 1.2, when: { foeStatus: ['poison', 'corrosion'] } }],
    triggers: [{ on: 'kill', when: { foeStatus: ['poison', 'corrosion'] }, rest: 2, do: [{ kind: 'burst', share: 0, status: 'poison', turns: 5, power: 2 }] }] },
  { id: 'malison', name: 'Malison', slot: 'weapon', tier: 'notable', theme: 'curse', icon: '⛓️', text: '+12% damage for each piece you wear that is cursed or carries a pact.', prefix: 'Malison',
    stats: [{ stat: 'damage', n: 1.12, when: { cursesWorn: 1 } }, { stat: 'damage', n: 1.12, when: { cursesWorn: 2 } }, { stat: 'damage', n: 1.12, when: { cursesWorn: 3 } }] },
  { id: 'distilled', name: 'Distilled', slot: 'weapon', tier: 'notable', theme: 'consumable', icon: '⚗️', text: 'A potion, scroll or seed rouses you for 8 turns: +25% damage. It also charges you for 5 turns: the next hit splashes foes beside the target with 40% of it and poison.', prefix: 'Distilled',
    stats: [{ stat: 'damage', n: 1.25, when: { fervor: true } }],
    triggers: [{ on: 'consume', do: [{ kind: 'fervor', turns: 9 }, { kind: 'charge', turns: 6 }] }, { on: 'sow', do: [{ kind: 'fervor', turns: 9 }, { kind: 'charge', turns: 6 }] },
      { on: 'hit', when: { charged: true }, spends: true, do: [{ kind: 'burst', share: 0.4, status: 'poison', turns: 4, power: 2 }] }] },

  // ---- notable: armor --------------------------------------------------------------------------------------------
  { id: 'bastion', name: 'Bastion', slot: 'armor', tier: 'notable', theme: 'defence', icon: '🏰', text: 'Take 20% less damage while below 40% health.', prefix: 'Bastion', classic: true,
    stats: [{ stat: 'taken', n: 0.8, when: { hpBelow: 0.4 } }] },
  { id: 'deflecting', name: 'Deflecting', slot: 'armor', tier: 'notable', theme: 'precision', icon: '🌀', text: '+25% evasion against foes that are not beside you.', prefix: 'Deflecting',
    stats: [{ stat: 'dodge', n: 1.25, when: { fromAfar: true } }],
    classic: { stats: [{ stat: 'dodge', n: 1.1 }] } },
  { id: 'stalwart', name: 'Stalwart', slot: 'armor', tier: 'notable', theme: 'defence', icon: '🗿', text: 'Charged smashes and elite blows deal 30% less.', prefix: 'Stalwart', classic: true,
    stats: [{ stat: 'taken', n: 0.7, when: { heavyBlow: true } }] },
  { id: 'thorned', name: 'Briar-Forged', slot: 'armor', tier: 'notable', theme: 'defence', icon: '🌹', text: 'Reflects 3 damage to melee attackers.', drawback: '-1 maximum armor.', prefix: 'Briar-Forged', classic: { stats: [{ stat: 'thorns', n: 2 }] },
    apply: (it) => { it.maxDr = Math.max(it.minDr ?? 0, (it.maxDr ?? 1) - 1); },
    undo: (it) => { it.maxDr = (it.maxDr ?? 0) + 1; },
    stats: [{ stat: 'thorns', n: 3 }] },
  { id: 'nimble_make', name: 'Nimble-Make', slot: 'armor', tier: 'notable', theme: 'precision', icon: '🍃', text: '+12% evasion, and needs 1 less strength.', drawback: '-1 maximum armor.', prefix: 'Nimble', classic: true,
    apply: (it) => { if (it.strReq) it.strReq = Math.max(8, it.strReq - 1); it.maxDr = Math.max(it.minDr ?? 0, (it.maxDr ?? 1) - 1); },
    undo: (it) => { if (it.strReq) it.strReq += 1; it.maxDr = (it.maxDr ?? 0) + 1; },
    stats: [{ stat: 'dodge', n: 1.12 }] },
  { id: 'lanternbearer', name: 'Lanternbearer', slot: 'armor', tier: 'notable', theme: 'light', icon: '🔥', text: 'Take 10% less damage in good light. Kindling a sconce gives 8 shielding.', prefix: "Lanternbearer's",
    stats: [{ stat: 'taken', n: 0.9, when: { light: 'lit' } }],
    triggers: [{ on: 'kindle', do: [{ kind: 'shield', n: 8, cap: 12 }] }] },
  { id: 'umbral', name: 'Umbral', slot: 'armor', tier: 'notable', theme: 'dark', icon: '🌑', text: '+20% evasion while you stand in darkness.', prefix: 'Umbral',
    stats: [{ stat: 'dodge', n: 1.2, when: { light: 'dark' } }] },
  { id: 'insulated', name: 'Insulated', slot: 'armor', tier: 'notable', theme: 'elemental', icon: '🧤', text: 'Fire, gas, poison, shock and traps hurt you 35% less.', prefix: 'Insulated',
    stats: [{ stat: 'hazard', n: 0.65 }] },
  { id: 'steeled', name: 'Steeled', slot: 'armor', tier: 'notable', theme: 'mind', icon: '🧠', text: 'When your mind slips to a worse state, gain 10 shielding (every 30 turns).', prefix: 'Steeled',
    triggers: [{ on: 'mind_worse', rest: 30, do: [{ kind: 'shield', n: 10, cap: 14 }] }] },
  { id: 'answering', name: 'Answering', slot: 'armor', tier: 'notable', theme: 'defence', icon: '🪞', text: 'What your shielding soaks is dealt back to an attacker beside you (up to 5 a blow).', prefix: 'Answering',
    triggers: [{ on: 'soaked', do: [{ kind: 'answer', max: 5 }] }] },

  { id: 'hearthbound', name: 'Hearthbound', slot: 'armor', tier: 'notable', theme: 'fire', icon: '♨️', text: 'Within 2 tiles of open flame you take 12% less damage, the dark costs half the sanity, and The Hollow notices you half as fast.', prefix: 'Hearthbound',
    stats: [{ stat: 'taken', n: 0.88, when: { nearFire: true } }, { stat: 'sanityLoss', n: 0.5, when: { nearFire: true } }, { stat: 'hollow', n: 0.5, when: { nearFire: true } }] },
  { id: 'coldhearted', name: 'Coldhearted', slot: 'armor', tier: 'notable', theme: 'frost', icon: '🧊', text: 'Chilled and pinned foes hurt you 20% less.', prefix: 'Coldhearted',
    stats: [{ stat: 'taken', n: 0.8, when: { foeStatus: ['slow', 'rooted'] } }] },
  { id: 'lightning_rod', name: 'Lightning Rod', slot: 'armor', tier: 'notable', theme: 'storm', icon: '🌩️', text: 'A blow that lands on you charges you for 4 turns (every 6 turns). While charged, wands and spells deal 25% more.', prefix: 'Rodded',
    stats: [{ stat: 'spell', n: 1.25, when: { charged: true } }],
    triggers: [{ on: 'struck', rest: 6, do: [{ kind: 'charge', turns: 5 }] }] },
  { id: 'toadskin', name: 'Toadskin', slot: 'armor', tier: 'notable', theme: 'venom', icon: '🐸', text: 'An attacker beside you is poisoned for 5 turns when its blow lands (every 3 turns). Poisoned foes hurt you 10% less.', prefix: 'Toadskin',
    stats: [{ stat: 'taken', n: 0.9, when: { foeStatus: ['poison'] } }],
    triggers: [{ on: 'struck', when: { upClose: true }, rest: 3, do: [{ kind: 'foe_status', status: 'poison', turns: 5, power: 2 }] }] },
  { id: 'sidestep', name: 'Sidestep', slot: 'armor', tier: 'notable', theme: 'precision', icon: '👣', text: 'Evading a blow charges you for 4 turns (every 3 turns): your next hit has 40% more chance to be critical.', prefix: 'Sidestepping',
    stats: [{ stat: 'crit', n: 0.4, when: { charged: true } }],
    triggers: [{ on: 'dodge', rest: 3, do: [{ kind: 'charge', turns: 5 }] }, { on: 'hit', when: { charged: true }, spends: true, do: [] }] },
  { id: 'retort', name: 'Retort', slot: 'armor', tier: 'notable', theme: 'defence', icon: '🗯️', text: 'A blow your shielding soaks charges you for 4 turns (every 3 turns): the next hit deals +25%, and foes beside the target take 30% of it.', prefix: 'Retorting',
    stats: [{ stat: 'damage', n: 1.25, when: { charged: true } }],
    triggers: [{ on: 'soaked', rest: 3, do: [{ kind: 'charge', turns: 5 }] }, { on: 'hit', when: { charged: true }, spends: true, do: [{ kind: 'burst', share: 0.3 }] }] },
  { id: 'alchemists', name: "Alchemist's", slot: 'armor', tier: 'notable', theme: 'consumable', icon: '🥼', text: 'Potions, food and gear heal you 20% more. A potion, scroll or seed gives you 4 shielding (every 6 turns).', prefix: "Alchemist's",
    stats: [{ stat: 'mend', n: 1.2 }],
    triggers: [{ on: 'consume', rest: 6, do: [{ kind: 'shield', n: 4, cap: 8 }] }, { on: 'sow', rest: 6, do: [{ kind: 'shield', n: 4, cap: 8 }] }] },

  // ---- charm: rings ----------------------------------------------------------------------------------------------
  { id: 'charm_wick', name: 'Long Wick', slot: 'ring', tier: 'charm', theme: 'resource', icon: '🪔', text: 'Oil you pour goes 20% further.',
    stats: [{ stat: 'oilGain', n: 1.2 }] },
  { id: 'charm_lucid', name: 'Lucid', slot: 'ring', tier: 'charm', theme: 'precision', icon: '💠', text: '8% of hits are critical while your sanity is 80 or more.',
    stats: [{ stat: 'crit', n: 0.08, when: { sanityFrom: 80 } }] },
  { id: 'charm_fey', name: 'Fey', slot: 'ring', tier: 'charm', theme: 'mind', icon: '🦋', text: 'Wands and spells deal 20% more while your sanity is below 60.',
    stats: [{ stat: 'spell', n: 1.2, when: { sanityBelow: 60 } }] },
  { id: 'charm_draught', name: 'Apothecary', slot: 'ring', tier: 'charm', theme: 'consumable', icon: '⚗️', text: 'Using a potion or scroll gives you 5 shielding (every 5 turns).',
    triggers: [{ on: 'consume', rest: 5, do: [{ kind: 'shield', n: 5, cap: 10 }] }] },
  { id: 'charm_delver', name: 'Delver', slot: 'ring', tier: 'charm', theme: 'resource', icon: '🗝️', text: 'Finding a hidden place gives you 8 sanity and 25 oil (3 times a floor).',
    triggers: [{ on: 'discover', perFloor: 3, do: [{ kind: 'sanity', n: 8 }, { kind: 'oil', n: 25 }] }] },

  { id: 'charm_quiet', name: 'Cold Comfort', slot: 'ring', tier: 'charm', theme: 'dark', icon: '🌙', text: '15% of hits on foes you catch unaware are critical, and a critical on one gives back 4 sanity (5 times a floor).',
    stats: [{ stat: 'crit', n: 0.15, when: { surprise: true } }],
    triggers: [{ on: 'crit', when: { surprise: true }, perFloor: 5, do: [{ kind: 'sanity', n: 4 }] }] },
  { id: 'charm_rime', name: 'Frostbite', slot: 'ring', tier: 'charm', theme: 'frost', icon: '❄️', text: '12% of hits on chilled or pinned foes are critical.',
    stats: [{ stat: 'crit', n: 0.12, when: { foeStatus: ['slow', 'rooted'] } }] },
  { id: 'charm_adder', name: 'Adder', slot: 'ring', tier: 'charm', theme: 'venom', icon: '🐍', text: '12% of hits on poisoned or corroded foes are critical.',
    stats: [{ stat: 'crit', n: 0.12, when: { foeStatus: ['poison', 'corrosion'] } }] },
  { id: 'charm_coil', name: 'Coil', slot: 'ring', tier: 'charm', theme: 'storm', icon: '🌀', text: 'Using a wand, staff or psalter charges you for 3 turns. While charged you strike 15% harder.',
    stats: [{ stat: 'damage', n: 1.15, when: { charged: true } }],
    triggers: [{ on: 'cast', do: [{ kind: 'charge', turns: 4 }] }] },
  { id: 'charm_gardener', name: 'Gardener', slot: 'ring', tier: 'charm', theme: 'consumable', icon: '🌱', text: 'Using or throwing a seed gives you 4 shielding and 2 health (every 10 turns).',
    triggers: [{ on: 'sow', rest: 10, do: [{ kind: 'shield', n: 4, cap: 8 }, { kind: 'heal', n: 2 }] }] },
  { id: 'charm_reliquary', name: 'Reliquary', slot: 'ring', tier: 'charm', theme: 'curse', icon: '⚰️', text: 'Slaying an elite, or a creature that shuns light, rouses you for 10 turns: +25% damage while you wear anything cursed or with a pact.',
    stats: [{ stat: 'damage', n: 1.25, when: { fervor: true, cursesWorn: 1 } }],
    triggers: [{ on: 'kill', when: { foeAccursed: true }, do: [{ kind: 'fervor', turns: 11 }] }] },

  // ---- signature: Legendary and Mythic powers ----------------------------------------------------------------------
  { id: 'kingsbane', name: 'Kingsbane', slot: 'weapon', tier: 'signature', theme: 'heavy', icon: '👑', text: '+40% damage to elites and bosses; +10% to everything else.', classic: true,
    titles: ['Crownbreaker', "Tyrant's End", 'Regicide'],
    stats: [{ stat: 'damage', n: 1.1 }, { stat: 'damage', n: 1.4 / 1.1, when: { foeBig: true } }] },
  { id: 'bloodsong', name: 'Bloodsong', slot: 'weapon', tier: 'signature', theme: 'defence', icon: '🎶', text: 'Below 60% health, every hit heals you for 15% of the damage dealt.', classic: { stats: [{ stat: 'life', n: 0.15 }] },
    titles: ['Sanguine Hymn', 'Redthirst', 'Vein Singer'], stats: [{ stat: 'life', n: 0.15, when: { hpBelow: 0.6 } }] },
  { id: 'starfall', name: 'Starfall', slot: 'weapon', tier: 'signature', theme: 'precision', icon: '🌠', text: 'One hit in five is critical, and your criticals strike twice as hard.', classic: true,
    titles: ['Falling Star', "Comet's Tooth", 'Skyshard'], stats: [{ stat: 'crit', n: 0.2 }, { stat: 'critBonus', n: 0.5 }] },
  { id: 'dawnbrand', name: 'Dawnbrand', slot: 'weapon', tier: 'signature', theme: 'light', icon: '🌅', text: 'In good light, +10% damage, and every second hit bursts: foes beside the target take half the blow and catch fire.', drawback: 'Each burst burns 3 oil.',
    titles: ['Morningstar', 'First Light', 'The Kindled Edge'],
    stats: [{ stat: 'damage', n: 1.1, when: { light: 'lit' } }],
    triggers: [{ on: 'hit', when: { light: 'lit' }, every: 2, oil: 3, do: [{ kind: 'burst', share: 0.5, status: 'burning', turns: 3, power: 2 }] }] },
  { id: 'duskfang', name: 'Duskfang', slot: 'weapon', tier: 'signature', theme: 'dark', icon: '🌒', text: '+30% damage to foes you catch unaware. Killing in darkness hides you for 3 turns (every 8 turns).',
    titles: ['Last Light', 'The Quiet Tooth', 'Eventide'],
    stats: [{ stat: 'damage', n: 1.3, when: { surprise: true } }],
    triggers: [{ on: 'kill', when: { light: 'dark' }, rest: 8, do: [{ kind: 'self_status', status: 'invisibility', turns: 3, power: 1 }] }] },
  { id: 'stormcaller', name: 'Stormcaller', slot: 'weapon', tier: 'signature', theme: 'storm', icon: '🌩️', text: 'Using a wand, staff or psalter charges you for 5 turns: the next hit deals +30% and arcs 40% of it to foes nearby, twice as far through water.',
    titles: ['Thunderhead', "Heaven's Nail", 'The Long Fork'],
    stats: [{ stat: 'damage', n: 1.3, when: { charged: true } }],
    triggers: [{ on: 'cast', do: [{ kind: 'charge', turns: 6 }] }, { on: 'hit', when: { charged: true }, spends: true, do: [{ kind: 'arc', share: 0.4 }] }] },
  { id: 'undying', name: 'Undying', slot: 'armor', tier: 'signature', theme: 'defence', icon: '💀', text: 'Once per floor, a killing blow from a foe leaves you at 1 health.', classic: true,
    titles: ['Last Breath', 'Gravewarden', 'Deathless Mantle'], stats: [{ stat: 'deathward', n: 1 }] },
  { id: 'wraithweave', name: 'Wraithweave', slot: 'armor', tier: 'signature', theme: 'precision', icon: '👻', text: 'One blow in eight that would land passes through you.', classic: true,
    titles: ['Shroud of Wisps', 'Mistveil', 'Ghostweave'], stats: [{ stat: 'phase', n: 0.125 }] },
  { id: 'bulwark', name: 'Bulwark', slot: 'armor', tier: 'signature', theme: 'defence', icon: '🧱', text: 'Every blow that lands deals 2 less damage (never less than half).', classic: true,
    titles: ['Iron Vow', 'Rampart', 'Stonewall'], stats: [{ stat: 'flatTaken', n: -2 }] },
  { id: 'nightmantle', name: 'Nightmantle', slot: 'armor', tier: 'signature', theme: 'dark', icon: '🦇', text: 'Going from good light into darkness hides you for 4 turns (every 15 turns). Dousing your torch counts.',
    titles: ['The Shut Lantern', "Owl's Shroud", 'Nightfall'],
    triggers: [{ on: 'enter_dark', rest: 15, do: [{ kind: 'self_status', status: 'invisibility', turns: 4, power: 1 }] }] },
  { id: 'hollowheart', name: 'Hollowheart', slot: 'armor', tier: 'signature', theme: 'mind', icon: '🫀', text: 'Take 25% less damage while your sanity is below 60.', drawback: 'Sanity returns 40% slower.',
    titles: ['The Empty Coat', 'Widowed Mail', 'What Is Left'],
    stats: [{ stat: 'taken', n: 0.75, when: { sanityBelow: 60 } }, { stat: 'sanityGain', n: 0.6 }] },

  { id: 'winterbite', name: 'Winterbite', slot: 'weapon', tier: 'signature', theme: 'frost', icon: '🏔️', text: 'Every fourth hit chills for 4 turns. 20% of hits on chilled or pinned foes are critical, and such a critical pins the foe for 2 turns (every 5 turns; not guardians).',
    titles: ['The Long Winter', "Glacier's Edge", 'Stillwater'],
    stats: [{ stat: 'crit', n: 0.2, when: { foeStatus: ['slow', 'rooted'] } }],
    triggers: [{ on: 'hit', every: 4, do: [{ kind: 'foe_status', status: 'slow', turns: 4, power: 1 }, { kind: 'freeze', radius: 1 }] },
      { on: 'crit', when: { foeStatus: ['slow', 'rooted'] }, rest: 5, do: [{ kind: 'foe_status', status: 'rooted', turns: 2, power: 1 }] }] },
  { id: 'plaguewright', name: 'Plaguewright', slot: 'weapon', tier: 'signature', theme: 'venom', icon: '☣️', text: 'Every second hit poisons for 5 turns, and each hit on a poisoned foe deepens the poison by 1 (up to 5 a turn).', drawback: '-10% damage from the blow itself.',
    titles: ['The Slow Answer', 'Mirefang', 'Last Season'],
    stats: [{ stat: 'damage', n: 0.9 }],
    triggers: [{ on: 'hit', every: 2, do: [{ kind: 'foe_status', status: 'poison', turns: 5, power: 2 }] }, { on: 'hit', when: { foeStatus: ['poison'] }, do: [{ kind: 'deepen', status: 'poison', by: 1, cap: 5 }] }] },
  { id: 'wyrmheart', name: 'Wyrmheart', slot: 'armor', tier: 'signature', theme: 'fire', icon: '🐲', text: 'Attackers beside you catch fire when their blow lands (every 2 turns), and burning foes hurt you 15% less. Fire, gas, poison, shock and traps hurt you 40% less.',
    titles: ['The Banked Furnace', 'Cinder Hide', 'Old Ember'],
    stats: [{ stat: 'hazard', n: 0.6 }, { stat: 'taken', n: 0.85, when: { foeStatus: ['burning'] } }],
    triggers: [{ on: 'struck', when: { upClose: true }, rest: 2, do: [{ kind: 'foe_status', status: 'burning', turns: 4, power: 2 }] }] },
  { id: 'daybreak', name: 'Daybreak', slot: 'armor', tier: 'signature', theme: 'light', icon: '☀️', text: 'In good light you take 8% less damage, and a hit gives you 4 shielding and 2 sanity (every 5 turns).', drawback: 'Your torch burns 15% faster.',
    titles: ['The Kept Flame', 'Vigil Plate', 'Noon'],
    stats: [{ stat: 'taken', n: 0.92, when: { light: 'lit' } }, { stat: 'burn', n: 1.15 }],
    triggers: [{ on: 'hit', when: { light: 'lit' }, rest: 5, do: [{ kind: 'shield', n: 4, cap: 12 }, { kind: 'sanity', n: 2 }] }] },
  { id: 'penitent', name: 'Penitent', slot: 'armor', tier: 'signature', theme: 'curse', icon: '⛓️', text: 'Curses cannot hold you: cursed pieces come off freely. Take 10% less damage for each piece you wear that is cursed or carries a pact.',
    titles: ['The Willing Chain', "Confessor's Mail", 'Every Debt Paid'],
    stats: [{ stat: 'unbound', n: 1 }, { stat: 'taken', n: 0.9, when: { cursesWorn: 1 } }, { stat: 'taken', n: 0.9, when: { cursesWorn: 2 } }, { stat: 'taken', n: 0.9, when: { cursesWorn: 3 } }] },

  // ---- helmets, gloves and boots: small, as three can be worn, and never more than one of each -------------------------
  { id: 'worn_padded', name: 'Quilted', slot: 'worn', tier: 'minor', theme: 'defence', icon: '🧶', text: 'Blows hurt 3% less.', suffix: 'of Quilting', stats: [{ stat: 'taken', n: 0.97 }] },
  { id: 'worn_sure', name: 'Sure', slot: 'worn', tier: 'minor', theme: 'precision', icon: '⚖️', text: '+4% accuracy.', suffix: 'of the Steady Hand', stats: [{ stat: 'accuracy', n: 1.04 }] },
  { id: 'worn_light', name: 'Limber', slot: 'worn', tier: 'minor', theme: 'dark', icon: '🪶', text: '+4% evasion.', suffix: 'of Ease', stats: [{ stat: 'dodge', n: 1.04 }] },
  { id: 'worn_thrifty', name: 'Trimmed', slot: 'worn', tier: 'minor', theme: 'resource', icon: '🪔', text: 'Your torch burns 4% less oil.', suffix: 'of the Trimmed Wick', stats: [{ stat: 'burn', n: 0.96 }] },
  { id: 'worn_calm', name: 'Settled', slot: 'worn', tier: 'minor', theme: 'mind', icon: '🧿', text: 'The dark costs you 8% less sanity.', suffix: 'of Quiet Thoughts', stats: [{ stat: 'sanityLoss', n: 0.92 }] },
  { id: 'worn_felted', name: 'Felted', slot: 'worn', tier: 'minor', theme: 'dark', icon: '🤫', text: 'Blows are heard 1 tile less far.', suffix: 'of Felt', stats: [{ stat: 'noise', n: -1 }] },
  { id: 'worn_tarred', name: 'Tarred', slot: 'worn', tier: 'notable', theme: 'elemental', icon: '⚡', text: 'Fire, gas, traps and shocks hurt 15% less.', prefix: 'Tarred', stats: [{ stat: 'hazard', n: 0.85 }] },
  { id: 'worn_singling', name: 'Singling', slot: 'worn', tier: 'notable', theme: 'precision', icon: '🎯', text: '+6% critical chance against a foe with no other foe within 2 tiles of it.', prefix: 'Singling', stats: [{ stat: 'crit', n: 0.06, when: { foeAlone: true } }] },
  { id: 'worn_sunlit', name: 'Gilt', slot: 'worn', tier: 'notable', theme: 'light', icon: '🏮', text: 'Standing in light, blows hurt 5% less.', prefix: 'Gilt', stats: [{ stat: 'taken', n: 0.95, when: { light: 'lit' } }] },
  { id: 'worn_sooty', name: 'Sooted', slot: 'worn', tier: 'notable', theme: 'dark', icon: '🌘', text: 'Standing in darkness, +8% evasion.', prefix: 'Sooted', stats: [{ stat: 'dodge', n: 1.08, when: { light: 'dark' } }] },
  { id: 'worn_dogged', name: 'Dogged', slot: 'worn', tier: 'notable', theme: 'heavy', icon: '🔨', text: 'Below half health, +8% damage.', prefix: 'Dogged', stats: [{ stat: 'damage', n: 1.08, when: { hpBelow: 0.5 } }] },
  { id: 'worn_salved', name: 'Salved', slot: 'worn', tier: 'notable', theme: 'consumable', icon: '🌿', text: 'Food, potions and gear heal you 10% more.', prefix: 'Salved', stats: [{ stat: 'mend', n: 1.1 }] },
  { id: 'worn_braced', name: 'Braced', slot: 'worn', tier: 'notable', theme: 'defence', icon: '🛡️', text: 'While you have any shielding, what gets past it hurts 6% less.', prefix: 'Braced', stats: [{ stat: 'taken', n: 0.94, when: { shielded: true } }] },

  { id: 'awakening', name: 'Awakening', slot: 'any', tier: 'mythic', theme: 'heavy', icon: '🔥', text: 'Grows +1 each time you defeat a region boss while carrying it (up to +3).', classic: true },

  // ---- pact: rolled on cursed gear -----------------------------------------------------------------------------------------
  { id: 'pact_furnace', name: 'Furnace Pact', slot: 'weapon', tier: 'pact', theme: 'light', icon: '♨️', text: '+30% damage while you stand in good light.', drawback: 'Your torch burns 50% faster.', prefix: 'Furnace-Bound',
    stats: [{ stat: 'damage', n: 1.3, when: { light: 'lit' } }, { stat: 'burn', n: 1.5 }] },
  { id: 'pact_clamour', name: 'Clamour Pact', slot: 'weapon', tier: 'pact', theme: 'precision', icon: '🔔', text: '20% of hits are critical (half as hard again).', drawback: 'Every blow is heard 4 tiles further.', prefix: 'Clamouring',
    stats: [{ stat: 'crit', n: 0.2 }, { stat: 'noise', n: 4 }] },
  { id: 'pact_leech', name: 'Leech Pact', slot: 'weapon', tier: 'pact', theme: 'mind', icon: '🩸', text: 'Every hit heals you for 8% of the damage dealt.', drawback: 'Sanity returns half as fast, and the dark costs you 30% more of it.', prefix: 'Leeching',
    stats: [{ stat: 'life', n: 0.08 }, { stat: 'sanityGain', n: 0.5 }, { stat: 'sanityLoss', n: 1.3 }] },
  { id: 'pact_lead', name: 'Leaden Pact', slot: 'armor', tier: 'pact', theme: 'defence', icon: '⚓', text: 'Take 20% less damage.', drawback: 'You walk 15% slower.', prefix: 'Leaden',
    stats: [{ stat: 'taken', n: 0.8 }, { stat: 'speed', n: 0.85 }] },
  { id: 'pact_veil', name: 'Veiled Pact', slot: 'armor', tier: 'pact', theme: 'dark', icon: '🕸️', text: '+25% evasion.', drawback: 'Foes notice you 1 tile further off, and The Hollow notices you twice as fast.', prefix: 'Haunted',
    stats: [{ stat: 'dodge', n: 1.25 }, { stat: 'notice', n: 1 }, { stat: 'hollow', n: 2 }] },
  { id: 'pact_glass', name: 'Glass Pact', slot: 'armor', tier: 'pact', theme: 'elemental', icon: '🔷', text: 'Wands and spells deal 45% more.', drawback: 'You take 15% more damage.', prefix: 'Glass-Sworn',
    stats: [{ stat: 'spell', n: 1.45 }, { stat: 'taken', n: 1.15 }] },
  { id: 'pact_hunger', name: 'Famished Pact', slot: 'weapon', tier: 'pact', theme: 'curse', icon: '🦷', text: 'A kill rouses you for 8 turns: +35% damage.', drawback: '-10% damage until you are roused.', prefix: 'Famished',
    stats: [{ stat: 'damage', n: 0.9 }, { stat: 'damage', n: 1.5, when: { fervor: true } }],
    triggers: [{ on: 'kill', do: [{ kind: 'fervor', turns: 9 }] }] },
  { id: 'pact_sanguine', name: 'Sanguine Pact', slot: 'armor', tier: 'pact', theme: 'curse', icon: '🫀', text: 'Take 30% less damage while below half health.', drawback: 'Potions, food and gear heal you 40% less.', prefix: 'Sanguine',
    stats: [{ stat: 'taken', n: 0.7, when: { hpBelow: 0.5 } }, { stat: 'mend', n: 0.6 }] },
  { id: 'pact_thirst', name: 'Thirsting Pact', slot: 'ring', tier: 'pact', theme: 'curse', icon: '🥀', text: 'A kill gives you 4 health (every 3 turns).', drawback: 'The dark costs you 40% more sanity.',
    stats: [{ stat: 'sanityLoss', n: 1.4 }],
    triggers: [{ on: 'kill', rest: 3, do: [{ kind: 'heal', n: 4 }] }] },
  { id: 'pact_lure', name: 'Lurebound Pact', slot: 'ring', tier: 'pact', theme: 'curse', icon: '🎣', text: '8% of hits are critical, and a kill gives you 5 shielding (every 2 turns).', drawback: 'Foes notice you 2 tiles further off.',
    stats: [{ stat: 'crit', n: 0.08 }, { stat: 'notice', n: 2 }],
    triggers: [{ on: 'kill', rest: 2, do: [{ kind: 'shield', n: 5, cap: 12 }] }] },
];

export const AFFIX_BY_ID: ReadonlyMap<string, AffixDef> = new Map(AFFIX_DEFS.map((a) => [a.id, a]));

/** The pact on an item, if it carries one. */
export function pactOf(item: Pick<Item, 'affixes'> | null | undefined): AffixDef | undefined {
  for (const id of item?.affixes ?? []) {
    const d = AFFIX_BY_ID.get(id);
    if (d?.tier === 'pact') return d;
  }
  return undefined;
}
