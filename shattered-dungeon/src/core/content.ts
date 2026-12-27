import { FOE_HEALTH } from './difficulty';
import type { AbyssalEchoTraitId, AIRole, ChallengeId, EliteAffix, Enemy, EnemyKind, FloorModifier, Hero, HeroClass, Item, ItemCategory, RegionId, ShrineKind, SubclassId } from './types';

export interface RegionMeta {
  id: RegionId;
  name: string;
  icon: string;
  minDepth: number;
  maxDepth: number;
  bossKind: EnemyKind;
  bgHex: number;
  fogHex: number;
  ambientSky: number;
  ambientGround: number;
  dirHex: number;
  torchHex: number;
  wallBase: string;
  wallAccent: string;
  floorBase: string;
  liquidBase: string;
  liquidAccent: string;
  isLava?: boolean;
}

export const REGION_META: Record<RegionId, RegionMeta> = {
  sewers: {
    id: 'sewers',
    name: 'Sunken Cisterns',
    icon: '🌿',
    minDepth: 1,
    maxDepth: 5,
    bossKind: 'mire_sovereign',
    bgHex: 0x0d131a,
    fogHex: 0x0f1720,
    ambientSky: 0x8d9aa6,
    ambientGround: 0x352e27,
    dirHex: 0xa9b3bb,
    torchHex: 0xff9a36,
    wallBase: '#5d6973',
    wallAccent: '#4d825a',
    floorBase: '#6c7780',
    liquidBase: '#1f6e64',
    liquidAccent: '#56c2b0',
  },
  prison: {
    id: 'prison',
    name: 'Iron Gaol',
    icon: '⛓️',
    minDepth: 6,
    maxDepth: 10,
    bossKind: 'razor_phantom',
    bgHex: 0x0c1018,
    fogHex: 0x0e141e,
    ambientSky: 0x8892a0,
    ambientGround: 0x302b26,
    dirHex: 0xa3abb6,
    torchHex: 0xffa042,
    wallBase: '#545f6e',
    wallAccent: '#6b778c',
    floorBase: '#636e7d',
    liquidBase: '#274657',
    liquidAccent: '#5a8ba6',
  },
  caves: {
    id: 'caves',
    name: 'Crystal Warren',
    icon: '💎',
    minDepth: 11,
    maxDepth: 15,
    bossKind: 'ironclad_colossus',
    bgHex: 0x0e1118,
    fogHex: 0x111520,
    ambientSky: 0x95a0aa,
    ambientGround: 0x332d28,
    dirHex: 0xb0b6bc,
    torchHex: 0xffb338,
    wallBase: '#696059',
    wallAccent: '#4ec8f0',
    floorBase: '#6e6860',
    liquidBase: '#296666',
    liquidAccent: '#4cc9f0',
  },
  metropolis: {
    id: 'metropolis',
    name: 'Gilded Underhold',
    icon: '🏛️',
    minDepth: 16,
    maxDepth: 20,
    bossKind: 'sovereign_auric',
    bgHex: 0x11101a,
    fogHex: 0x151322,
    ambientSky: 0xa2a3ae,
    ambientGround: 0x362f28,
    dirHex: 0xc2beb8,
    torchHex: 0xffae45,
    wallBase: '#5e5a66',
    wallAccent: '#d6ac4f',
    floorBase: '#6b6775',
    liquidBase: '#315269',
    liquidAccent: '#818cf8',
  },
  halls: {
    id: 'halls',
    name: 'Ashen Sanctum',
    icon: '🔥',
    minDepth: 21,
    maxDepth: 25,
    bossKind: 'vaelor',
    // basalt and ash lit by amber flame and the lava itself, with a cool fill so shadowed stone keeps its shape:
    // the old pink ambient, red torches and mauve stone turned the whole Sanctum one dark red
    bgHex: 0x0c0a0a,
    fogHex: 0x110e0d,
    ambientSky: 0x8a93a2,
    ambientGround: 0x3b2a21,
    dirHex: 0xb8b0a8,
    torchHex: 0xffa04a,
    wallBase: '#4f4846',
    wallAccent: '#8c847c',
    floorBase: '#5a534f',
    liquidBase: '#c2410c',
    liquidAccent: '#fbbf24',
    isLava: true,
  },
};

const REGION_CYCLE: readonly RegionId[] = ['sewers', 'prison', 'caves', 'metropolis', 'halls'];

/** Endless Abyssal cycle number (0 for standard floors 1..25, 1 for 26..50, 2 for 51..75, etc.). */
export function abyssalCycle(depth: number): number {
  return depth <= 25 ? 0 : Math.floor((depth - 26) / 25) + 1;
}

export function getRegionForDepth(depth: number): RegionId {
  if (depth <= 25) {
    if (depth <= 5) return 'sewers';
    if (depth <= 10) return 'prison';
    if (depth <= 15) return 'caves';
    if (depth <= 20) return 'metropolis';
    return 'halls';
  }
  const band = Math.floor((depth - 26) / 5) % REGION_CYCLE.length;
  return REGION_CYCLE[band];
}

export interface AbyssalEchoTraitDef {
  id: AbyssalEchoTraitId;
  name: string;
  icon: string;
  desc: string;
}

export const ABYSSAL_ECHO_TRAITS: Record<AbyssalEchoTraitId, AbyssalEchoTraitDef> = {
  echo_tide: { id: 'echo_tide', name: 'Abyssal Tide', icon: '🌊', desc: 'Periodically floods surrounding tiles with conductive water.' },
  echo_eclipse: { id: 'echo_eclipse', name: 'Eclipse Shroud', icon: '🌑', desc: 'Puts out every lamp in the hall each time its stage changes.' },
  echo_overclock: { id: 'echo_overclock', name: 'Overclocked Core', icon: '⚡', desc: 'Moves and channels wind-ups faster with extra armor plating.' },
  echo_tithe: { id: 'echo_tithe', name: 'Cursed Tithe', icon: '🪙', desc: 'Scatters cursed tithes and spawns an extra ward minion in Stage II+.' },
};
import type { SeededRNG } from './rng';
import { LEGENDARY_ITEM_TEMPLATES } from './legendaryData';
import { FOUND_ITEM_TEMPLATES } from './regionalItems';
import { EXPANSION_ITEM_TEMPLATES } from './expansionItems';

export interface ItemTemplate {
  templateId: string;
  name: string;
  category: ItemCategory;
  stackable: boolean;
  tier?: number;
  strReq?: number;
  minDmg?: number;
  maxDmg?: number;
  accuracyMod?: number;
  delayMod?: number;
  minDr?: number;
  maxDr?: number;
  maxCharges?: number;
  value: number;
  color: string;
  description: string;
  alwaysIdentified?: boolean;
  /** Found only where expansionLoot.ts puts it: never drawn from pools that filter the whole catalog. */
  exotic?: true;
}

export const POTION_COLORS: readonly { color: string; label: string }[] = [
  { color: '#e63946', label: 'Crimson' },
  { color: '#2ec4b6', label: 'Turquoise' },
  { color: '#f4a261', label: 'Amber' },
  { color: '#9b5de5', label: 'Indigo' },
  { color: '#52b788', label: 'Jade' },
  { color: '#e9c46a', label: 'Golden' },
  { color: '#8ecae6', label: 'Azure' },
  { color: '#d9d9d9', label: 'Silver' },
  { color: '#b56576', label: 'Magenta' },
];
/** For the later potions and scrolls (exotic), so in a run of unknowns none shares a look with an older one. */
const EXOTIC_COLORS: typeof POTION_COLORS = [
  { color: '#6b705c', label: 'Smoky' },
  { color: '#f7ede2', label: 'Pearl' },
  { color: '#8d5b4c', label: 'Russet' },
  { color: '#3d405b', label: 'Slate' },
];
const EXOTIC_RUNES: readonly { rune: string; label: string }[] = [
  { rune: 'ALGIZ', label: 'Algiz' },
  { rune: 'EIWAZ', label: 'Eiwaz' },
  { rune: 'BERKANAN', label: 'Berkanan' },
];

export const SCROLL_RUNES: readonly { rune: string; label: string }[] = [
  { rune: 'KAUNAN', label: 'Kaunan' },
  { rune: 'SOWILO', label: 'Sowilo' },
  { rune: 'LAGUZ', label: 'Laguz' },
  { rune: 'YNGVI', label: 'Yngvi' },
  { rune: 'GYFU', label: 'Gyfu' },
  { rune: 'RAIDO', label: 'Raido' },
  { rune: 'ISAZ', label: 'Isaz' },
  { rune: 'MANNAZ', label: 'Mannaz' },
];

export const ITEM_TEMPLATES: Record<string, ItemTemplate> = {
  // Legendary artifacts (legendaryData.ts)
  ...LEGENDARY_ITEM_TEMPLATES,
  // Objects and food found in the regional rooms (regionalItems.ts)
  ...FOUND_ITEM_TEMPLATES,
  // Melee weapons (Tiers 1–3 for Sunken Cisterns & early progression)
  worn_shortsword: {
    templateId: 'worn_shortsword',
    name: 'Notched Shortsword',
    category: 'weapon',
    stackable: false,
    tier: 1,
    strReq: 10,
    minDmg: 1,
    maxDmg: 10,
    accuracyMod: 1.0,
    delayMod: 1.0,
    value: 20,
    color: '#b8c0cc',
    description: 'A battered iron shortsword. Reliable in a pinch.',
    alwaysIdentified: true,
  },
  mages_staff: {
    templateId: 'mages_staff',
    name: "Rune Rod",
    category: 'weapon',
    stackable: false,
    tier: 1,
    strReq: 10,
    minDmg: 1,
    maxDmg: 8,
    accuracyMod: 1.0,
    delayMod: 1.0,
    maxCharges: 4,
    value: 35,
    color: '#818cf8',
    description: 'A runed hardwood staff that fires rechargeable Magic Missiles and can be imbued with other wands.',
    alwaysIdentified: true,
  },
  studded_gloves: {
    templateId: 'studded_gloves',
    name: 'Studded Gloves',
    category: 'weapon',
    stackable: false,
    tier: 1,
    strReq: 10,
    minDmg: 1,
    maxDmg: 5,
    accuracyMod: 1.0,
    delayMod: 0.5,
    value: 20,
    color: '#9c6644',
    description: 'Light leather gauntlets that strike twice as fast as ordinary weapons.',
    alwaysIdentified: true,
  },
  rapier: {
    templateId: 'rapier',
    name: 'Rapier',
    category: 'weapon',
    stackable: false,
    tier: 1,
    strReq: 10,
    minDmg: 1,
    maxDmg: 8,
    accuracyMod: 1.15,
    delayMod: 1.0,
    value: 25,
    color: '#e2e8f0',
    description: 'A sleek dueling blade. Bladedancer Ability: Lunge forward for a guaranteed critical strike.',
    alwaysIdentified: true,
  },
  cudgel: {
    templateId: 'cudgel',
    name: 'Cudgel',
    category: 'weapon',
    stackable: false,
    tier: 1,
    strReq: 10,
    minDmg: 1,
    maxDmg: 8,
    accuracyMod: 1.25,
    delayMod: 1.0,
    value: 20,
    color: '#d4a373',
    description: 'A blessed oak cudgel favored by dungeon clerics for its high accuracy.',
    alwaysIdentified: true,
  },
  // Class unique artifacts / tools
  cloak_of_shadows: {
    templateId: 'cloak_of_shadows',
    name: 'Smokeweave Mantle',
    category: 'misc',
    stackable: false,
    maxCharges: 5,
    value: 0,
    color: '#6366f1',
    description: 'Spend 1 charge to vanish into invisibility for 6 turns, guaranteeing surprise attacks.',
    alwaysIdentified: true,
  },
  spirit_bow: {
    templateId: 'spirit_bow',
    name: 'Thornwood Bow',
    category: 'wand',
    stackable: false,
    maxCharges: 99,
    value: 0,
    color: '#4ade80',
    description: 'Manifests endless spectral arrows that scale with your Hero Level.',
    alwaysIdentified: true,
  },
  holy_tome: {
    templateId: 'holy_tome',
    name: 'Ember Psalter',
    category: 'wand',
    stackable: false,
    maxCharges: 5,
    value: 0,
    color: '#fde047',
    description: 'Channel radiant magic: Zap enemies with Guiding Light or use on yourself for Shield of Light.',
    alwaysIdentified: true,
  },
  // Wands
  wand_magic_missile: {
    templateId: 'wand_magic_missile',
    name: 'Wand of Magic Missile',
    category: 'wand',
    stackable: false,
    maxCharges: 4,
    value: 85,
    color: '#60a5fa',
    description: 'Fires reliable bolts of pure arcane energy.',
    alwaysIdentified: true,
  },
  wand_fireblast: {
    templateId: 'wand_fireblast',
    name: 'Wand of Cinders',
    category: 'wand',
    stackable: false,
    maxCharges: 3,
    value: 105,
    color: '#f97316',
    description: 'Unleashes searing flames that ignite targets, tall grass, and barricades.',
    alwaysIdentified: true,
  },
  wand_frost: {
    templateId: 'wand_frost',
    name: 'Wand of Frost',
    category: 'wand',
    stackable: false,
    maxCharges: 3,
    value: 95,
    color: '#38bdf8',
    description: 'Chills foes and deals heavy bonus damage to enemies standing in water.',
    alwaysIdentified: true,
  },
  wand_lightning: {
    templateId: 'wand_lightning',
    name: 'Wand of Lightning',
    category: 'wand',
    stackable: false,
    maxCharges: 3,
    value: 110,
    color: '#facc15',
    description: 'Strikes with arcing thunder that jumps to nearby enemies and surges through water.',
    alwaysIdentified: true,
  },
  wand_corruption: {
    templateId: 'wand_corruption',
    name: 'Wand of Thralldom',
    category: 'wand',
    stackable: false,
    maxCharges: 3,
    value: 100,
    color: '#a855f7',
    description: 'Corrupts weakened non-boss foes into temporary allies, or afflicts them with debuffs.',
    alwaysIdentified: true,
  },
  wand_blast_wave: {
    templateId: 'wand_blast_wave',
    name: 'Wand of Gale Burst',
    category: 'wand',
    stackable: false,
    maxCharges: 3,
    value: 105,
    color: '#94a3b8',
    description: 'Unleashes a kinetic shockwave that knocks foes back and crushes them against walls.',
    alwaysIdentified: true,
  },
  wand_regrowth: {
    templateId: 'wand_regrowth',
    name: 'Wand of Wildgrowth',
    category: 'wand',
    stackable: false,
    maxCharges: 3,
    value: 100,
    color: '#22c55e',
    description: 'Roots foes in grasping vines and sprouts lush high grass and aether drops.',
    alwaysIdentified: true,
  },
  wand_warding: {
    templateId: 'wand_warding',
    name: 'Wand of Sentinels',
    category: 'wand',
    stackable: false,
    maxCharges: 3,
    value: 105,
    color: '#2dd4bf',
    description: 'Conjures a stationary Arcane Ward ally that zaps nearby enemies.',
    alwaysIdentified: true,
  },
  wand_disintegration: {
    templateId: 'wand_disintegration',
    name: 'Wand of Unmaking',
    category: 'wand',
    stackable: false,
    maxCharges: 3,
    value: 115,
    color: '#e879f9',
    description: 'Fires a piercing beam of pure energy through every enemy and barricade in a line.',
    alwaysIdentified: true,
  },
  // Advanced Alchemy consumables
  potion_shielding: {
    templateId: 'potion_shielding',
    name: 'Potion of Shielding',
    category: 'potion',
    stackable: true,
    value: 65,
    color: '#38bdf8',
    description: 'Wraps you in a potent arcane barrier absorbing heavy damage.',
    alwaysIdentified: true,
  },
  scroll_enchantment: {
    templateId: 'scroll_enchantment',
    name: 'Scroll of Enchantment',
    category: 'scroll',
    stackable: true,
    value: 80,
    color: '#e879f9',
    description: 'Imbues your equipped weapon with a powerful elemental enchantment.',
    alwaysIdentified: true,
  },
  scroll_earth_shatter: {
    templateId: 'scroll_earth_shatter',
    name: 'Scroll of Earth-Shatter',
    category: 'scroll',
    stackable: true,
    value: 65,
    color: '#a8a29e',
    description: 'Unleashes a seismic tremor that cracks weakened masonry walls and staggers nearby foes.',
    alwaysIdentified: true,
  },
  // Iconic classic Artifacts
  artifact_chains: {
    templateId: 'artifact_chains',
    name: 'Gaolbreaker Chains',
    category: 'wand',
    stackable: false,
    maxCharges: 5,
    value: 140,
    color: '#94a3b8',
    description: 'Pull yourself across rooms/chasms to a target tile, or yank a distant enemy right next to you!',
    alwaysIdentified: true,
  },
  artifact_hourglass: {
    templateId: 'artifact_hourglass',
    name: "Stillwater Hourglass",
    category: 'misc',
    stackable: false,
    maxCharges: 4,
    value: 140,
    color: '#fbbf24',
    description: 'Bend time: grants Haste + temporary arcane shielding to escape or reposition.',
    alwaysIdentified: true,
  },
  artifact_chalice: {
    templateId: 'artifact_chalice',
    name: 'Crimson Ewer',
    category: 'misc',
    stackable: false,
    value: 140,
    color: '#dc2626',
    description: 'Passively accelerates natural health regeneration by 2.5x while carried.',
    alwaysIdentified: true,
  },
  artifact_horn: {
    templateId: 'artifact_horn',
    name: 'Hearth Horn',
    category: 'misc',
    stackable: false,
    maxCharges: 5,
    value: 130,
    color: '#d97706',
    description: 'Spend 1 charge to breathe a warm ember into your torch (+220 oil) without spending lamp oil.',
    alwaysIdentified: true,
  },
  // Phase 4 artifacts
  artifact_bell: {
    templateId: 'artifact_bell',
    name: 'Warding Bell',
    category: 'misc',
    stackable: false,
    maxCharges: 3,
    value: 140,
    color: '#93c5fd',
    description: 'Ring it: a ward of sound shields you and dazes every foe within 2 tiles, costing them their next move. Recharges slowly.',
    alwaysIdentified: true,
  },
  artifact_lantern: {
    templateId: 'artifact_lantern',
    name: "Pilgrim's Lantern",
    category: 'misc',
    stackable: false,
    value: 130,
    color: '#fde047',
    description: 'While carried, you see 1 tile further and spot traps within 2 tiles of you.',
    alwaysIdentified: true,
  },
  artifact_censer: {
    templateId: 'artifact_censer',
    name: 'Ember Censer',
    category: 'misc',
    stackable: false,
    value: 130,
    color: '#fb923c',
    description: 'While carried, a foe that strikes you in melee has a 1 in 4 chance to catch fire.',
    alwaysIdentified: true,
  },
  // Iconic classic Runestones
  stone_blink: {
    templateId: 'stone_blink',
    name: 'Stone of Blink',
    category: 'thrown',
    stackable: true,
    value: 35,
    color: '#38bdf8',
    description: 'Throw to instantly teleport yourself to the tile where the runestone lands!',
    alwaysIdentified: true,
  },
  stone_blast: {
    templateId: 'stone_blast',
    name: 'Stone of Blast',
    category: 'thrown',
    stackable: true,
    value: 40,
    color: '#f97316',
    description: 'Detonates in a 3x3 explosive shockwave on impact, shattering barricades and foes.',
    alwaysIdentified: true,
  },
  stone_aggression: {
    templateId: 'stone_aggression',
    name: 'Stone of Aggression',
    category: 'thrown',
    stackable: true,
    value: 30,
    color: '#ef4444',
    description: 'Makes enemies near impact Vulnerable and draws their fury.',
    alwaysIdentified: true,
  },
  dagger: {
    templateId: 'dagger',
    name: 'Dagger',
    category: 'weapon',
    stackable: false,
    tier: 1,
    strReq: 10,
    minDmg: 1,
    maxDmg: 8,
    accuracyMod: 1.0,
    delayMod: 1.0,
    value: 20,
    color: '#9aa5b4',
    description: 'A nimble blade that deals extra damage on surprise attacks.',
  },
  hand_axe: {
    templateId: 'hand_axe',
    name: 'Hand Axe',
    category: 'weapon',
    stackable: false,
    tier: 2,
    strReq: 12,
    minDmg: 2,
    maxDmg: 12,
    accuracyMod: 1.32,
    delayMod: 1.0,
    value: 45,
    color: '#c48f5a',
    description: 'A balanced axe with notably higher accuracy than most weapons.',
  },
  spear: {
    templateId: 'spear',
    name: 'Spear',
    category: 'weapon',
    stackable: false,
    tier: 2,
    strReq: 12,
    minDmg: 2,
    maxDmg: 20,
    accuracyMod: 1.0,
    delayMod: 1.5,
    value: 50,
    color: '#a38252',
    description: 'A heavy polearm that hits hard at the cost of slower swings.',
  },
  dirk: {
    templateId: 'dirk',
    name: 'Dirk',
    category: 'weapon',
    stackable: false,
    tier: 2,
    strReq: 12,
    minDmg: 2,
    maxDmg: 12,
    accuracyMod: 1.0,
    delayMod: 1.0,
    value: 45,
    color: '#7c8a9e',
    description: 'A long assassin blade devastating during surprise strikes.',
  },
  sword: {
    templateId: 'sword',
    name: 'Sword',
    category: 'weapon',
    stackable: false,
    tier: 3,
    strReq: 14,
    minDmg: 3,
    maxDmg: 20,
    accuracyMod: 1.0,
    delayMod: 1.0,
    value: 80,
    color: '#d4dce6',
    description: 'A finely forged steel sword with dependable balance and reach.',
  },
  mace: {
    templateId: 'mace',
    name: 'Mace',
    category: 'weapon',
    stackable: false,
    tier: 3,
    strReq: 14,
    minDmg: 3,
    maxDmg: 16,
    accuracyMod: 1.28,
    delayMod: 1.0,
    value: 80,
    color: '#b0a695',
    description: 'A flanged iron mace with strong accuracy and bone-crushing impact.',
  },
  sai: {
    templateId: 'sai',
    name: 'Sai',
    category: 'weapon',
    stackable: false,
    tier: 3,
    strReq: 14,
    minDmg: 3,
    maxDmg: 10,
    accuracyMod: 1.0,
    delayMod: 0.5,
    value: 85,
    color: '#88b3c8',
    description: 'Twin forked blades that strike twice as fast as ordinary weapons.',
  },
  // Tier 4 & Tier 5 weapons
  longsword: {
    templateId: 'longsword',
    name: 'Longsword',
    category: 'weapon',
    stackable: false,
    tier: 4,
    strReq: 16,
    minDmg: 4,
    maxDmg: 25,
    accuracyMod: 1.0,
    delayMod: 1.0,
    value: 135,
    color: '#e2e8f0',
    description: 'A broad knightly blade forged for deep-dungeon warfare.',
  },
  runic_blade: {
    templateId: 'runic_blade',
    name: 'Runic Blade',
    category: 'weapon',
    stackable: false,
    tier: 4,
    strReq: 16,
    minDmg: 4,
    maxDmg: 22,
    accuracyMod: 1.0,
    delayMod: 1.0,
    value: 150,
    color: '#38bdf8',
    description: 'An arcane-etched blade that scales exceptionally well with upgrades.',
  },
  greatsword: {
    templateId: 'greatsword',
    name: 'Greatsword',
    category: 'weapon',
    stackable: false,
    tier: 5,
    strReq: 18,
    minDmg: 5,
    maxDmg: 30,
    accuracyMod: 1.0,
    delayMod: 1.0,
    value: 200,
    color: '#f8fafc',
    description: 'A towering two-handed steel blade capable of cleaving demons in two.',
  },
  war_hammer: {
    templateId: 'war_hammer',
    name: 'War Hammer',
    category: 'weapon',
    stackable: false,
    tier: 5,
    strReq: 18,
    minDmg: 5,
    maxDmg: 24,
    accuracyMod: 1.25,
    delayMod: 1.0,
    value: 200,
    color: '#facc15',
    description: 'A dwarven masterwork hammer with devastating accuracy and weight.',
  },

  // Armor (Tiers 1–3)
  cloth_armor: {
    templateId: 'cloth_armor',
    name: 'Cloth Armor',
    category: 'armor',
    stackable: false,
    tier: 1,
    strReq: 10,
    minDr: 0,
    maxDr: 2,
    value: 20,
    color: '#6f7d8c',
    description: 'Simple padded cloth offering minimal protection.',
    alwaysIdentified: true,
  },
  leather_armor: {
    templateId: 'leather_armor',
    name: 'Leather Armor',
    category: 'armor',
    stackable: false,
    tier: 2,
    strReq: 12,
    minDr: 0,
    maxDr: 4,
    value: 50,
    color: '#8b5a2b',
    description: 'Soft tanned hide. Light-footed: your steps make no noise.',
  },
  mail_armor: {
    templateId: 'mail_armor',
    name: 'Mail Armor',
    category: 'armor',
    stackable: false,
    tier: 3,
    strReq: 14,
    minDr: 0,
    maxDr: 6,
    value: 95,
    color: '#9aa7b8',
    description: 'Interlocking steel rings that turn aside claws and blades. Heavy: blocks a steadier amount every hit.',
  },
  scale_armor: {
    templateId: 'scale_armor',
    name: 'Scale Armor',
    category: 'armor',
    stackable: false,
    tier: 4,
    strReq: 16,
    minDr: 0,
    maxDr: 8,
    value: 150,
    color: '#64748b',
    description: 'Overlapping metal scales offering formidable protection in the Crystal Warren and Gilded Underhold. Heavy: blocks a steadier amount every hit.',
  },
  plate_armor: {
    templateId: 'plate_armor',
    name: 'Plate Armor',
    category: 'armor',
    stackable: false,
    tier: 5,
    strReq: 18,
    minDr: 0,
    maxDr: 10,
    value: 220,
    color: '#e2e8f0',
    description: 'Full forged dwarven steel plate — the heaviest armor in the dungeon. Heavy: blocks a steadier amount every hit.',
  },
  hide_wraps: {
    templateId: 'hide_wraps',
    name: 'Hide Wraps',
    category: 'armor',
    stackable: false,
    tier: 1,
    strReq: 10,
    minDr: 0,
    maxDr: 2,
    value: 25,
    color: '#7c5a3a',
    description: 'Strips of rough hide bound tight. Thorns: melee attackers may snag themselves and bleed.',
  },
  studded_jack: {
    templateId: 'studded_jack',
    name: 'Studded Jack',
    category: 'armor',
    stackable: false,
    tier: 2,
    strReq: 12,
    minDr: 0,
    maxDr: 4,
    value: 55,
    color: '#6b4f2f',
    description: 'A leather coat set with iron studs. Thorns: melee attackers may snag themselves and bleed.',
  },
  brigandine: {
    templateId: 'brigandine',
    name: 'Brigandine',
    category: 'armor',
    stackable: false,
    tier: 3,
    strReq: 13,
    minDr: 0,
    maxDr: 5,
    value: 100,
    color: '#5b6b7d',
    description: 'Small plates riveted inside a cloth coat. Evasive: the more open ground around you, the easier you slip blows.',
  },
  lamellar_coat: {
    templateId: 'lamellar_coat',
    name: 'Lamellar Coat',
    category: 'armor',
    stackable: false,
    tier: 4,
    strReq: 15,
    minDr: 0,
    maxDr: 7,
    value: 155,
    color: '#7a8a9c',
    description: 'Laced rows of lacquered plates, fired in a kiln. Fireproof: flames never catch; lava hurts half as much.',
  },
  thornplate: {
    templateId: 'thornplate',
    name: 'Thornplate',
    category: 'armor',
    stackable: false,
    tier: 5,
    strReq: 17,
    minDr: 0,
    maxDr: 9,
    value: 230,
    color: '#94a3b8',
    description: 'Forged plate grown with steel spines. Thorns: melee attackers may snag themselves and bleed.',
  },
  amulet_of_yendor: {
    templateId: 'amulet_of_yendor',
    name: 'Crown of the Shattered Heart',
    category: 'misc',
    stackable: false,
    value: 5000,
    color: '#facc15',
    description: 'The legendary artifact of infinite power. Claim victory now or ascend back to Floor 1!',
    alwaysIdentified: true,
  },
  relic_shard: {
    templateId: 'relic_shard',
    name: 'Relic Shard',
    category: 'misc',
    stackable: false,
    value: 0,
    color: '#67e8f9',
    description: 'A glowing fragment of a sundered relic. Recover every shard on this floor as a party.',
    alwaysIdentified: true,
  },
  lore_page: {
    templateId: 'lore_page',
    name: 'Torn Lore Page',
    category: 'misc',
    stackable: false,
    value: 0,
    color: '#fde68a',
    description: 'A weathered journal page revealing the forgotten history of this dungeon region.',
    alwaysIdentified: true,
  },

  // Rings
  ring_might: {
    templateId: 'ring_might',
    name: 'Ring of Might',
    category: 'ring',
    stackable: false,
    value: 110,
    color: '#f2c14e',
    description: 'Grants +1 Strength and +3.5% max HP per upgrade level.',
  },
  ring_haste: {
    templateId: 'ring_haste',
    name: 'Ring of Haste',
    category: 'ring',
    stackable: false,
    value: 110,
    color: '#5ec2b7',
    description: 'Accelerates your movement speed across the dungeon.',
  },
  ring_furor: {
    templateId: 'ring_furor',
    name: 'Ring of Frenzy',
    category: 'ring',
    stackable: false,
    value: 110,
    color: '#e76f51',
    description: 'Increases melee attack speed significantly.',
  },
  ring_evasion: {
    templateId: 'ring_evasion',
    name: 'Ring of Evasion',
    category: 'ring',
    stackable: false,
    value: 110,
    color: '#38bdf8',
    description: 'Grants +15% dodge skill per level, helping you slip past enemy blows.',
  },
  // found only where the dark hides things (spectral.ts)
  ring_gloam: {
    templateId: 'ring_gloam',
    name: 'Gloam Ring',
    category: 'ring',
    stackable: false,
    value: 160,
    color: '#6d6a9c',
    description: 'Darkness costs you half the sanity. While your torch is out, your blows land 15% harder (+5% per level).',
  },
  ring_accuracy: {
    templateId: 'ring_accuracy',
    name: 'Ring of Accuracy',
    category: 'ring',
    stackable: false,
    value: 110,
    color: '#fbbf24',
    description: 'Sharpens your strikes with +18% attack accuracy per level.',
  },
  ring_regeneration: {
    templateId: 'ring_regeneration',
    name: 'Ring of Regeneration',
    category: 'ring',
    stackable: false,
    value: 115,
    color: '#4ade80',
    description: 'Accelerates natural HP recovery over time.',
  },
  ring_wealth: {
    templateId: 'ring_wealth',
    name: 'Ring of Wealth',
    category: 'ring',
    stackable: false,
    value: 115,
    color: '#facc15',
    description: 'Increases gold dropped by foes and improves bonus treasure odds.',
  },
  ring_sharpshooting: {
    templateId: 'ring_sharpshooting',
    name: 'Ring of Sharpshooting',
    category: 'ring',
    stackable: false,
    value: 115,
    color: '#f43f5e',
    description: 'Boosts thrown weapon and Thornwood Bow damage and accuracy.',
  },
  ring_energy: {
    templateId: 'ring_energy',
    name: 'Ring of Energy',
    category: 'ring',
    stackable: false,
    value: 115,
    color: '#c084fc',
    description: 'Accelerates wand, staff, cloak, tome, and artifact recharge by +30% per level.',
  },

  // Thrown weapons
  throwing_stone: {
    templateId: 'throwing_stone',
    name: 'Throwing Stone',
    category: 'thrown',
    stackable: true,
    tier: 1,
    strReq: 10,
    minDmg: 2,
    maxDmg: 5,
    value: 5,
    color: '#8e9299',
    description: 'A smooth river stone ideal for luring enemies or finishing wounded foes.',
    alwaysIdentified: true,
  },
  throwing_knife: {
    templateId: 'throwing_knife',
    name: 'Throwing Knife',
    category: 'thrown',
    stackable: true,
    tier: 1,
    strReq: 10,
    minDmg: 2,
    maxDmg: 6,
    value: 12,
    color: '#b4c2d1',
    description: 'A balanced blade that excels at surprise ranged strikes.',
    alwaysIdentified: true,
  },
  fishing_spear: {
    templateId: 'fishing_spear',
    name: 'Fishing Spear',
    category: 'thrown',
    stackable: true,
    tier: 2,
    strReq: 12,
    minDmg: 4,
    maxDmg: 10,
    value: 18,
    color: '#7da1b8',
    description: 'A barbed spear that hits hard from afar.',
    alwaysIdentified: true,
  },
  throwing_bola: {
    templateId: 'throwing_bola',
    name: 'Weighted Bola',
    category: 'thrown',
    stackable: true,
    tier: 1,
    strReq: 10,
    minDmg: 2,
    maxDmg: 5,
    value: 20,
    color: '#d97706',
    description: 'Tangles a foe’s legs on impact, rooting them in place for 3 turns.',
    alwaysIdentified: true,
  },
  smoke_bomb: {
    templateId: 'smoke_bomb',
    name: 'Smoke Bomb',
    category: 'thrown',
    stackable: true,
    tier: 1,
    strReq: 10,
    minDmg: 0,
    maxDmg: 1,
    value: 25,
    color: '#94a3b8',
    description: 'Bursts into blinding smoke, veiling you in invisibility for 4 turns.',
    alwaysIdentified: true,
  },
  caltrops: {
    templateId: 'caltrops',
    name: 'Iron Caltrops',
    category: 'thrown',
    stackable: true,
    tier: 2,
    strReq: 10,
    minDmg: 3,
    maxDmg: 7,
    value: 22,
    color: '#e11d48',
    description: 'Jagged spikes that inflict Bleeding and Cripple the target.',
    alwaysIdentified: true,
  },

  // Potions
  potion_healing: {
    templateId: 'potion_healing',
    name: 'Potion of Healing',
    category: 'potion',
    stackable: true,
    value: 45,
    color: '#e63946',
    description: 'Rapidly restores health and cures poison, bleeding, and crippling.',
  },
  potion_strength: {
    templateId: 'potion_strength',
    name: 'Potion of Strength',
    category: 'potion',
    stackable: true,
    value: 60,
    color: '#f4a261',
    description: 'Permanently increases your Strength by 1.',
  },
  potion_liquid_flame: {
    templateId: 'potion_liquid_flame',
    name: 'Potion of Liquid Flame',
    category: 'potion',
    stackable: true,
    value: 35,
    color: '#ff6b35',
    description: 'Shatters into roaring fire on impact, burning barricades, grass, and foes.',
  },
  potion_toxic_gas: {
    templateId: 'potion_toxic_gas',
    name: 'Potion of Toxic Gas',
    category: 'potion',
    stackable: true,
    value: 35,
    color: '#52b788',
    description: 'Releases a spreading cloud of deadly corrosive vapor.',
  },
  potion_invisibility: {
    templateId: 'potion_invisibility',
    name: 'Potion of Invisibility',
    category: 'potion',
    stackable: true,
    value: 45,
    color: '#8ecae6',
    description: 'Turns you completely invisible for 20 turns.',
  },
  potion_levitation: {
    templateId: 'potion_levitation',
    name: 'Potion of Levitation',
    category: 'potion',
    stackable: true,
    value: 40,
    color: '#9b5de5',
    description: 'Allows you to float safely over traps and chasms for 20 turns.',
  },
  potion_frost: {
    templateId: 'potion_frost',
    name: 'Potion of Frost',
    category: 'potion',
    stackable: true,
    value: 35,
    color: '#48cae4',
    description: 'Chills and slows everything in a burst of freezing mist, extinguishing fire.',
  },
  potion_purification: {
    templateId: 'potion_purification',
    name: 'Potion of Purification',
    category: 'potion',
    stackable: true,
    value: 40,
    color: '#d9d9d9',
    description: 'Clears nearby toxic gas and grants temporary immunity to gases.',
  },
  potion_haste: {
    templateId: 'potion_haste',
    name: 'Potion of Haste',
    category: 'potion',
    stackable: true,
    value: 45,
    color: '#e9c46a',
    description: 'Triples your movement speed for 20 turns.',
  },

  // Scrolls
  scroll_upgrade: {
    templateId: 'scroll_upgrade',
    name: 'Scroll of Upgrade',
    category: 'scroll',
    stackable: true,
    value: 65,
    color: '#4ade80',
    description: 'Upgrades a weapon, armor, ring, or wand by +1, reducing its strength requirement and lifting any curse.',
  },
  scroll_identify: {
    templateId: 'scroll_identify',
    name: 'Scroll of Identify',
    category: 'scroll',
    stackable: true,
    value: 35,
    color: '#60a5fa',
    description: 'Reveals all hidden properties of an unidentified item.',
  },
  scroll_remove_curse: {
    templateId: 'scroll_remove_curse',
    name: 'Scroll of Remove Curse',
    category: 'scroll',
    stackable: true,
    value: 45,
    color: '#c084fc',
    description: 'Banishes malevolent curses from an item or equipped gear.',
  },
  scroll_magic_mapping: {
    templateId: 'scroll_magic_mapping',
    name: 'Scroll of Magic Mapping',
    category: 'scroll',
    stackable: true,
    value: 45,
    color: '#fbbf24',
    description: 'Reveals the entire floor layout, including hidden doors and traps.',
  },
  scroll_rage: {
    templateId: 'scroll_rage',
    name: 'Scroll of Rage',
    category: 'scroll',
    stackable: true,
    value: 35,
    color: '#f87171',
    description: 'Emits a deafening roar that alerts enemies and makes them attack each other.',
  },
  scroll_teleport: {
    templateId: 'scroll_teleport',
    name: 'Scroll of Teleportation',
    category: 'scroll',
    stackable: true,
    value: 35,
    color: '#38bdf8',
    description: 'Instantly blinks you to a random safe tile on the current floor.',
  },
  scroll_terror: {
    templateId: 'scroll_terror',
    name: 'Scroll of Terror',
    category: 'scroll',
    stackable: true,
    value: 40,
    color: '#a855f7',
    description: 'Fills all visible enemies with dread, forcing them to flee.',
  },
  scroll_lullaby: {
    templateId: 'scroll_lullaby',
    name: 'Scroll of Lullaby',
    category: 'scroll',
    stackable: true,
    value: 35,
    color: '#818cf8',
    description: 'Soothes nearby foes into a deep slumber.',
  },

  // Torch fuel (gameplay depth phase 2): the torch replaced hunger
  oil_flask: {
    templateId: 'oil_flask',
    name: 'Flask of Lamp Oil',
    category: 'fuel',
    stackable: true,
    value: 25,
    color: '#f59e0b',
    description: 'Thick lamp oil. Pour it into your torch to keep the flame alive (+300 oil).',
    alwaysIdentified: true,
  },
  oil_brimstone: {
    templateId: 'oil_brimstone',
    name: 'Vial of Brimstone Oil',
    category: 'fuel',
    stackable: true,
    value: 90,
    color: '#dc2626',
    description: 'Sulphurous oil. Burns hot: for a while it sniffs out hidden traps and secret doors nearby (+300 oil).',
    alwaysIdentified: true,
  },
  oil_frostwick: {
    templateId: 'oil_frostwick',
    name: 'Flask of Frost-Wick Oil',
    category: 'fuel',
    stackable: true,
    value: 90,
    color: '#7dd3fc',
    description: 'Cold, pale oil. For a while the flame chills the dead: skeletons and ghouls beside you move slowly (+300 oil).',
    alwaysIdentified: true,
  },
  oil_lumen: {
    templateId: 'oil_lumen',
    name: 'Phial of Lumen Oil',
    category: 'fuel',
    stackable: true,
    value: 90,
    color: '#fde68a',
    description: 'Clear, bright oil. For a while your torch throws its light farther (+300 oil).',
    alwaysIdentified: true,
  },
  oil_flask_large: {
    templateId: 'oil_flask_large',
    name: 'Jar of Rendered Tallow',
    category: 'fuel',
    stackable: true,
    value: 40,
    color: '#fbbf24',
    description: 'A jar of slow-burning tallow. Feeds your torch for a long while (+450 oil).',
    alwaysIdentified: true,
  },
  // Food
  ration: {
    templateId: 'ration',
    name: 'Ration of Food',
    category: 'food',
    stackable: true,
    value: 20,
    color: '#d4a373',
    description: 'Standard adventurer rations. A square meal that mends wounds over the next few turns.',
    alwaysIdentified: true,
  },
  mystery_meat: {
    templateId: 'mystery_meat',
    name: 'Grey Haunch',
    category: 'food',
    stackable: true,
    value: 10,
    color: '#bc4749',
    description: 'Raw monster meat. Edible, though cooking or freezing it is safer.',
    alwaysIdentified: true,
  },
  chargrilled_meat: {
    templateId: 'chargrilled_meat',
    name: 'Fire-Seared Haunch',
    category: 'food',
    stackable: true,
    value: 18,
    color: '#9c4a1a',
    description: 'Seared monster meat. Safe to eat; restores a little health.',
    alwaysIdentified: true,
  },
  trail_jerky: {
    templateId: 'trail_jerky',
    name: 'Trail Jerky',
    category: 'food',
    stackable: true,
    value: 16,
    color: '#b45309',
    description: 'Fast combat snack (0.5 turns). Restores a sliver of health and grants 2 turns of Haste.',
    alwaysIdentified: true,
  },
  meat_pie: {
    templateId: 'meat_pie',
    name: 'Spiced Meat Pie',
    category: 'food',
    stackable: true,
    value: 50,
    color: '#d97706',
    description: 'A hearty cooked feast (3 turns). Grants 12 turns of passive regeneration.',
    alwaysIdentified: true,
  },
  honeyed_stew: {
    templateId: 'honeyed_stew',
    name: 'Honeyed Herb Stew',
    category: 'food',
    stackable: true,
    value: 48,
    color: '#84cc16',
    description: 'Restorative cauldron stew (2 turns). Cures poison & bleeding and heals 35% HP.',
    alwaysIdentified: true,
  },

  // Seeds
  seed_sungrass: {
    templateId: 'seed_sungrass',
    name: 'Sunmoss Seed',
    category: 'seed',
    stackable: true,
    value: 15,
    color: '#a7c957',
    description: 'Plant or brew in alchemy. Grants steady herbal healing when stepped on.',
    alwaysIdentified: true,
  },
  seed_firebloom: {
    templateId: 'seed_firebloom',
    name: 'Emberbud Seed',
    category: 'seed',
    stackable: true,
    value: 15,
    color: '#f97316',
    description: 'Ignites tiles and enemies when triggered or brewed.',
    alwaysIdentified: true,
  },
  seed_sorrowmoss: {
    templateId: 'seed_sorrowmoss',
    name: 'Mirewort Seed',
    category: 'seed',
    stackable: true,
    value: 15,
    color: '#22c55e',
    description: 'Coats targets in virulent poison when triggered or brewed.',
    alwaysIdentified: true,
  },
  seed_earthroot: {
    templateId: 'seed_earthroot',
    name: 'Stonetuber Seed',
    category: 'seed',
    stackable: true,
    value: 15,
    color: '#a16207',
    description: 'Grants natural barkskin armor protection.',
    alwaysIdentified: true,
  },
  seed_icecap: {
    templateId: 'seed_icecap',
    name: 'Frostcap Seed',
    category: 'seed',
    stackable: true,
    value: 15,
    color: '#38bdf8',
    description: 'Chills foes and extinguishes flames.',
    alwaysIdentified: true,
  },

  seed_dreamleaf: {
    templateId: 'seed_dreamleaf',
    name: 'Dusk Poppy Seed',
    category: 'seed',
    stackable: true,
    value: 15,
    color: '#c084fc',
    description: 'Eat to shake off poison, bleeding, burning and weakness. Throw to lull nearby foes to sleep.',
    alwaysIdentified: true,
  },
  seed_swiftthistle: {
    templateId: 'seed_swiftthistle',
    name: 'Windthistle Seed',
    category: 'seed',
    stackable: true,
    value: 15,
    color: '#5eead4',
    description: 'Eat for a burst of haste. Throw to tangle nearby foes, crippling them.',
    alwaysIdentified: true,
  },

  // Keys & Misc
  pack_strap: {
    templateId: 'pack_strap',
    name: 'Pack Strap',
    category: 'misc',
    stackable: false,
    value: 60,
    color: '#b45309',
    description: 'Stitches four more slots onto your backpack (up to 48). Used as soon as you take it.',
    alwaysIdentified: true,
  },
  rune_ember: {
    templateId: 'rune_ember',
    name: 'Ember Rune',
    category: 'misc',
    stackable: true,
    value: 75,
    color: '#f97316',
    description: 'Socket into a weapon for 25% ignite chance, or into armor for 50% fire resistance.',
    alwaysIdentified: true,
  },
  rune_frost: {
    templateId: 'rune_frost',
    name: 'Frost Rune',
    category: 'misc',
    stackable: true,
    value: 75,
    color: '#38bdf8',
    description: 'Socket into a weapon for 25% chill chance, or into armor for 50% frost resistance.',
    alwaysIdentified: true,
  },
  rune_venom: {
    templateId: 'rune_venom',
    name: 'Venom Rune',
    category: 'misc',
    stackable: true,
    value: 75,
    color: '#4ade80',
    description: 'Socket into a weapon for 25% poison chance, or into armor for 50% poison resistance.',
    alwaysIdentified: true,
  },
  rune_storm: {
    templateId: 'rune_storm',
    name: 'Storm Rune',
    category: 'misc',
    stackable: true,
    value: 85,
    color: '#facc15',
    description: 'Socket into a weapon for 25% lightning arc chance, or into armor for 50% shock resistance.',
    alwaysIdentified: true,
  },
  awakening_spark: {
    templateId: 'awakening_spark',
    name: 'Mythic Awakening Spark',
    category: 'misc',
    stackable: true,
    value: 250,
    color: '#f59e0b',
    description: 'A volatile ember of mythic power. Use on a Mythic or Legendary item to awaken its potential (+1 awakening).',
    alwaysIdentified: true,
  },
  quest_keepsake: {
    templateId: 'quest_keepsake',
    name: 'Lost Keepsake',
    category: 'misc',
    stackable: false,
    value: 0,
    color: '#fbbf24',
    description: 'Someone on this floor is looking for this. Bring it back to them.',
    alwaysIdentified: true,
  },
  iron_key: {
    templateId: 'iron_key',
    name: 'Iron Key',
    category: 'key',
    stackable: true,
    value: 0,
    color: '#cbd5e1',
    description: 'Unlocks a locked iron door on this dungeon floor.',
    alwaysIdentified: true,
  },
  golden_key: {
    templateId: 'golden_key',
    name: 'Golden Key',
    category: 'key',
    stackable: true,
    value: 0,
    color: '#facc15',
    description: 'Unlocks a golden treasure chest on this dungeon floor.',
    alwaysIdentified: true,
  },
  crystal_key: {
    templateId: 'crystal_key',
    name: 'Crystal Key',
    category: 'key',
    stackable: true,
    value: 0,
    color: '#38bdf8',
    description: 'An ornate key wrested from an elite guardian. Unlocks a sealed treasury vault on this floor.',
    alwaysIdentified: true,
  },
  pickaxe: {
    templateId: 'pickaxe',
    name: "Miner's Pickaxe",
    category: 'thrown',
    stackable: false,
    value: 45,
    color: '#94a3b8',
    description: 'Heavy iron pickaxe. Bump a weakened masonry wall while carrying it to breach a shortcut.',
    alwaysIdentified: true,
  },
  gold: {
    templateId: 'gold',
    name: 'Gold Coins',
    category: 'gold',
    stackable: true,
    value: 1,
    color: '#fbbf24',
    description: 'Gleaming dungeon coinage accepted by subterranean merchants.',
    alwaysIdentified: true,
  },
  // Echoes of the Depths (expansionItems.ts). Last, so the aliases of older potions and scrolls stay as they were
  ...EXPANSION_ITEM_TEMPLATES,
};

export interface EnemyTemplate {
  kind: EnemyKind;
  name: string;
  maxHp: number;
  attackSkill: number;
  defenseSkill: number;
  minDmg: number;
  maxDmg: number;
  dr: number;
  exp: number;
  maxLvl: number;
  moveSpeed: number;
  attackDelay: number;
  isBoss: boolean;
  isElite: boolean;
  color: string;
  accentColor: string;
  scale: number;
  description: string;
}

export const ENEMY_TEMPLATES: Record<EnemyKind, EnemyTemplate> = {
  bog_chanter: {
    kind: 'bog_chanter',
    name: 'Bog Chanter',
    maxHp: 13,
    attackSkill: 9,
    defenseSkill: 5,
    minDmg: 1,
    maxDmg: 5,
    dr: 1,
    exp: 5,
    maxLvl: 9,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#4d5d3a',
    accentColor: '#a3e635',
    scale: 0.82,
    description: 'A hunched, gill-throated cistern dweller. It spits murk from range and sings the water up around your feet to drown your torch.',
  },
  bell_ringer: {
    kind: 'bell_ringer',
    name: 'Gaol Bellringer',
    maxHp: 22,
    attackSkill: 10,
    defenseSkill: 9,
    minDmg: 2,
    maxDmg: 6,
    dr: 3,
    exp: 7,
    maxLvl: 13,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#57534e',
    accentColor: '#d6a84a',
    scale: 0.9,
    description: 'A deaf old turnkey with a handbell chained to his wrist. If he sees you, he rings it, and every sleeper on the block comes running.',
  },
  rat: {
    kind: 'rat',
    name: 'Cistern Vole',
    maxHp: 8,
    attackSkill: 8,
    defenseSkill: 2,
    minDmg: 1,
    maxDmg: 4,
    dr: 1,
    exp: 1,
    maxLvl: 5,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#8c6d53',
    accentColor: '#d4a373',
    scale: 0.72,
    description: 'An oversized sewer rodent. Weak alone, but dangerous when cornered.',
  },
  albino_rat: {
    kind: 'albino_rat',
    name: 'Pale Gnawer',
    maxHp: 15,
    attackSkill: 9,
    defenseSkill: 3,
    minDmg: 2,
    maxDmg: 5,
    dr: 1,
    exp: 2,
    maxLvl: 6,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: true,
    color: '#e2e8f0',
    accentColor: '#ef4444',
    scale: 0.8,
    description: 'A pale mutant rat whose jagged teeth inflict painful bleeding.',
  },
  gnoll: {
    kind: 'gnoll',
    name: 'Scavenger Hound',
    maxHp: 12,
    attackSkill: 10,
    defenseSkill: 4,
    minDmg: 1,
    maxDmg: 6,
    dr: 2,
    exp: 2,
    maxLvl: 8,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#9c6644',
    accentColor: '#ddb892',
    scale: 0.95,
    description: 'A hyena-like scavenger patrolling the damp corridors for loot.',
  },
  crab: {
    kind: 'crab',
    name: 'Shellback Crawler',
    maxHp: 15,
    attackSkill: 12,
    defenseSkill: 5,
    minDmg: 1,
    maxDmg: 7,
    dr: 4,
    exp: 4,
    maxLvl: 9,
    moveSpeed: 2.0, // Crabs move twice as fast!
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#c84b31',
    accentColor: '#ec9b3b',
    scale: 0.86,
    description: 'Armored and alarmingly fast. Use doorways to guarantee surprise strikes.',
  },
  swarm: {
    kind: 'swarm',
    name: 'Blight Midges',
    maxHp: 50,
    attackSkill: 10,
    defenseSkill: 5,
    minDmg: 1,
    maxDmg: 4,
    dr: 0,
    exp: 3,
    maxLvl: 9,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#4a5568',
    accentColor: '#9ae6b4',
    scale: 0.85,
    description: 'A buzzing cloud that splits into smaller swarms when struck by melee.',
  },
  slime: {
    kind: 'slime',
    name: 'Cistern Jelly',
    maxHp: 20,
    attackSkill: 12,
    defenseSkill: 5,
    minDmg: 2,
    maxDmg: 5,
    dr: 2,
    exp: 4,
    maxLvl: 9,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#2f855a',
    accentColor: '#68d391',
    scale: 0.88,
    description: 'Resists heavy single hits and splashes corrosive ooze. Wash ooze off in water!',
  },
  fetid_rat: {
    kind: 'fetid_rat',
    name: 'Plague Vole',
    maxHp: 24,
    attackSkill: 12,
    defenseSkill: 5,
    minDmg: 2,
    maxDmg: 6,
    dr: 2,
    exp: 4,
    maxLvl: 9,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: true,
    color: '#556b2f',
    accentColor: '#a3e635',
    scale: 0.92,
    description: 'A bloated plague rat that releases clouds of toxic stench when hit.',
  },
  mire_sovereign: {
    kind: 'mire_sovereign',
    name: 'Mire Sovereign',
    // tougher first boss: only 3 of ~270 bot runs that reached it died there (#2589 item 3)
    maxHp: 115,
    attackSkill: 16,
    defenseSkill: 9,
    minDmg: 2,
    maxDmg: 10,
    dr: 2,
    exp: 10,
    maxLvl: 12,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: true,
    isElite: true,
    color: '#1b1b26',
    accentColor: '#39ff14',
    scale: 1.38,
    description: 'A terrifying primordial ooze. Heals in water, coats you in caustic ooze, and telegraphs a devastating pumped-up smash.',
  },
  // ---- PRISON (Floors 6–10) ----
  skeleton: {
    kind: 'skeleton',
    name: 'Skeleton',
    maxHp: 25,
    attackSkill: 12,
    defenseSkill: 9,
    minDmg: 2,
    maxDmg: 10,
    dr: 5,
    exp: 5,
    maxLvl: 12,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#e2e8f0',
    accentColor: '#94a3b8',
    scale: 0.96,
    description: 'Rattling prison bones that explode into sharp shrapnel upon death.',
  },
  thief: {
    kind: 'thief',
    name: 'Cutpurse Shade',
    maxHp: 20,
    attackSkill: 12,
    defenseSkill: 12,
    minDmg: 1,
    maxDmg: 10,
    dr: 3,
    exp: 5,
    maxLvl: 11,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#52525b',
    accentColor: '#facc15',
    scale: 0.9,
    description: 'A nimble cutpurse who steals gold on hit and attempts to flee.',
  },
  prison_guard: {
    kind: 'prison_guard',
    name: 'Chain Warden',
    maxHp: 40,
    attackSkill: 12,
    defenseSkill: 10,
    minDmg: 4,
    maxDmg: 12,
    dr: 7,
    exp: 7,
    maxLvl: 14,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#475569',
    accentColor: '#cbd5e1',
    scale: 1.06,
    description: 'An armored warden who yanks distant intruders closer with heavy iron chains.',
  },
  spark_automaton: {
    kind: 'spark_automaton',
    name: 'Spark Automaton',
    maxHp: 20,
    attackSkill: 11,
    defenseSkill: 8,
    minDmg: 3,
    maxDmg: 10,
    dr: 4,
    exp: 6,
    maxLvl: 13,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#64748b',
    accentColor: '#38bdf8',
    scale: 0.92,
    description: 'An antique security automaton that fires crackling lightning bolts from afar.',
  },
  razor_phantom: {
    kind: 'razor_phantom',
    name: 'Vex, Razor Phantom',
    maxHp: 165,
    attackSkill: 20,
    defenseSkill: 14,
    minDmg: 8,
    maxDmg: 15,
    dr: 5,
    exp: 20,
    maxLvl: 16,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: true,
    isElite: true,
    color: '#991b1b',
    accentColor: '#f97316',
    scale: 1.24,
    description: 'Master assassin of the Iron Gaol. Throws shurikens, teleports across the arena, and hurls incendiary bombs.',
  },
  // ---- CAVES (Floors 11–15) ----
  bat: {
    kind: 'bat',
    name: 'Cavern Shrieker',
    maxHp: 30,
    attackSkill: 16,
    defenseSkill: 15,
    minDmg: 5,
    maxDmg: 18,
    dr: 4,
    exp: 7,
    maxLvl: 15,
    moveSpeed: 2.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#4c1d95',
    accentColor: '#ef4444',
    scale: 0.85,
    description: 'Swift cavern predator that drains your blood to heal itself.',
  },
  brute: {
    kind: 'brute',
    name: 'Stonejaw Mauler',
    maxHp: 45,
    attackSkill: 20,
    defenseSkill: 15,
    minDmg: 6,
    maxDmg: 25,
    dr: 8,
    exp: 8,
    maxLvl: 16,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#7c2d12',
    accentColor: '#f97316',
    scale: 1.12,
    description: 'Towering cave warrior that flies into a lethal rage when wounded.',
  },
  shaman: {
    kind: 'shaman',
    name: 'Spark Weaver',
    maxHp: 35,
    attackSkill: 18,
    defenseSkill: 15,
    minDmg: 5,
    maxDmg: 14,
    dr: 6,
    exp: 8,
    maxLvl: 16,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#0f766e',
    accentColor: '#2dd4bf',
    scale: 0.96,
    description: 'Casts weakening hex bolts from range.',
  },
  spinner: {
    kind: 'spinner',
    name: 'Venom Loomer',
    maxHp: 50,
    attackSkill: 20,
    defenseSkill: 17,
    minDmg: 10,
    maxDmg: 20,
    dr: 6,
    exp: 9,
    maxLvl: 17,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#3f3f46',
    accentColor: '#84cc16',
    scale: 1.0,
    description: 'Venomous arachnid whose fangs inject potent poison.',
  },
  ironclad_colossus: {
    kind: 'ironclad_colossus',
    name: 'Ironclad Colossus',
    maxHp: 225,
    attackSkill: 24,
    defenseSkill: 18,
    minDmg: 11,
    maxDmg: 21,
    dr: 10,
    exp: 30,
    maxLvl: 20,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: true,
    isElite: true,
    color: '#78716c',
    accentColor: '#f59e0b',
    scale: 1.5,
    description: 'Colossal mining juggernaut. Vents toxic gas and charges a seismic overdrive slam.',
  },
  // ---- DWARVEN METROPOLIS (Floors 16–20) ----
  dwarf_ghoul: {
    kind: 'dwarf_ghoul',
    name: 'Gilded Husk',
    maxHp: 55,
    attackSkill: 24,
    defenseSkill: 20,
    minDmg: 12,
    maxDmg: 20, // phase 6: was a cliff after region 3 (balance report)
    dr: 6,
    exp: 10,
    maxLvl: 20,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#6b7280',
    accentColor: '#a855f7',
    scale: 0.95,
    description: 'Relentless undead dwarf roaming the fallen halls.',
  },
  dwarf_warlock: {
    kind: 'dwarf_warlock',
    name: 'Hex Scribe',
    maxHp: 70,
    attackSkill: 25,
    defenseSkill: 18,
    minDmg: 10,
    maxDmg: 17, // phase 6: was a cliff after region 3 (balance report)
    dr: 8,
    exp: 11,
    maxLvl: 21,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#581c87',
    accentColor: '#e879f9',
    scale: 1.0,
    description: 'Channels shadow bolts that weaken armor and sap strength.',
  },
  monk_enemy: {
    kind: 'monk_enemy',
    name: 'Brass Acolyte',
    maxHp: 75,
    attackSkill: 30,
    defenseSkill: 26,
    minDmg: 10,
    maxDmg: 21, // phase 6: was a cliff after region 3 (balance report)
    dr: 4,
    exp: 11,
    maxLvl: 21,
    moveSpeed: 1.0,
    attackDelay: 0.65,
    isBoss: false,
    isElite: false,
    color: '#b45309',
    accentColor: '#fde047',
    scale: 0.98,
    description: 'Disciplined martial artist striking with blinding speed.',
  },
  golem: {
    kind: 'golem',
    name: 'Clockwork Sentinel',
    maxHp: 120,
    attackSkill: 28,
    defenseSkill: 18,
    minDmg: 16,
    maxDmg: 26, // phase 6: was a cliff after region 3 (balance report)
    dr: 12,
    exp: 14,
    maxLvl: 22,
    moveSpeed: 0.85,
    attackDelay: 1.3,
    isBoss: false,
    isElite: false,
    color: '#a16207',
    accentColor: '#38bdf8',
    scale: 1.25,
    description: 'An ancient runic construct of immense durability and crushing force.',
  },
  sovereign_auric: {
    kind: 'sovereign_auric',
    name: 'Sovereign Auric',
    maxHp: 295,
    attackSkill: 28,
    defenseSkill: 22,
    minDmg: 14,
    maxDmg: 25,
    dr: 10,
    exp: 40,
    maxLvl: 25,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: true,
    isElite: true,
    color: '#eab308',
    accentColor: '#a855f7',
    scale: 1.35,
    description: 'The mad necromancer monarch. Summons undead dwarven retainers and unleashes dark royal decrees.',
  },
  // ---- DEMON HALLS (Floors 21–25) ----
  succubus: {
    kind: 'succubus',
    name: 'Veil Siren',
    maxHp: 85,
    attackSkill: 34,
    defenseSkill: 25,
    minDmg: 19,
    maxDmg: 28,
    dr: 10,
    exp: 13,
    maxLvl: 26,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#be185d',
    accentColor: '#f472b6',
    scale: 1.0,
    description: 'Blinks across rooms and charms heroes to interrupt their attacks.',
  },
  evil_eye: {
    kind: 'evil_eye',
    name: 'Oculus of Ruin',
    maxHp: 105,
    attackSkill: 30,
    defenseSkill: 22,
    minDmg: 20,
    maxDmg: 30,
    dr: 10,
    exp: 14,
    maxLvl: 26,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#7e22ce',
    accentColor: '#f43f5e',
    scale: 1.08,
    description: 'Charges a devastating Deathgaze beam — take cover when it glows!',
  },
  scorpio: {
    kind: 'scorpio',
    name: 'Ember Stinger',
    maxHp: 115,
    attackSkill: 36,
    defenseSkill: 24,
    minDmg: 20,
    maxDmg: 33,
    dr: 12,
    exp: 15,
    maxLvl: 27,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#991b1b',
    accentColor: '#fbbf24',
    scale: 1.06,
    description: 'Fires crippling venom spines from afar and retreats when approached.',
  },
  burning_fist: {
    kind: 'burning_fist',
    name: 'Cinder Talon',
    maxHp: 150,
    attackSkill: 34,
    defenseSkill: 24,
    minDmg: 22,
    maxDmg: 36,
    dr: 12,
    exp: 15,
    maxLvl: 28,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: true,
    color: '#dc2626',
    accentColor: '#fb923c',
    scale: 1.28,
    description: 'An incandescent manifestation of Vaelor that ignites everything in its path.',
  },
  vaelor: {
    kind: 'vaelor',
    name: 'Vaelor, Shattered Heart',
    maxHp: 425,
    attackSkill: 35,
    defenseSkill: 23,
    minDmg: 22,
    maxDmg: 36,
    dr: 12,
    exp: 50,
    maxLvl: 30,
    moveSpeed: 0.5,
    attackDelay: 1.0,
    isBoss: true,
    isElite: true,
    color: '#1e1b4b',
    accentColor: '#f43f5e',
    scale: 1.65,
    description: 'The Ancient Heart of the Ashen Sanctum. Summons Cinder Talons and unleashes cosmic blasts. Guarding the Crown of the Shattered Heart.',
  },
  // ---- Positional roles (#2585 item 3) ----
  silt_lurker: {
    kind: 'silt_lurker',
    name: 'Silt Lurker',
    maxHp: 16,
    attackSkill: 11,
    defenseSkill: 6,
    minDmg: 2,
    maxDmg: 6,
    dr: 1,
    exp: 4,
    maxLvl: 8,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#5b6b3a',
    accentColor: '#a3b86c',
    scale: 0.9,
    description: 'Burrows under the cistern silt and erupts right beside you. Keep moving, or fight with your back to a wall.',
  },
  gaol_bulwark: {
    kind: 'gaol_bulwark',
    name: 'Gaol Bulwark',
    maxHp: 34,
    attackSkill: 14,
    defenseSkill: 8,
    minDmg: 4,
    maxDmg: 9,
    dr: 5,
    exp: 7,
    maxLvl: 13,
    moveSpeed: 1.0,
    attackDelay: 1.2,
    isBoss: false,
    isElite: false,
    color: '#3f4a5a',
    accentColor: '#cbd5e1',
    scale: 1.08,
    description: 'Hides behind a tower shield that blocks most blows from the front. Step around it: turning leaves its guard down.',
  },
  chain_binder: {
    kind: 'chain_binder',
    name: 'Chain Binder',
    maxHp: 22,
    attackSkill: 15,
    defenseSkill: 9,
    minDmg: 3,
    maxDmg: 8,
    dr: 2,
    exp: 6,
    maxLvl: 13,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#52525b',
    accentColor: '#f59e0b',
    scale: 0.98,
    description: 'Hurls weighted chains from range that root you in place. Break line of sight or close in fast.',
  },
  shard_caller: {
    kind: 'shard_caller',
    name: 'Shard Caller',
    maxHp: 28,
    attackSkill: 14,
    defenseSkill: 12,
    minDmg: 3,
    maxDmg: 7,
    dr: 3,
    exp: 9,
    maxLvl: 18,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#155e75',
    accentColor: '#67e8f9',
    scale: 0.95,
    description: 'Hangs back and calls crystal mites to fight for it. Reach the caller and the mites crumble.',
  },
  gilded_chaplain: {
    kind: 'gilded_chaplain',
    name: 'Gilded Chaplain',
    maxHp: 40,
    attackSkill: 18,
    defenseSkill: 15,
    minDmg: 5,
    maxDmg: 11,
    dr: 4,
    exp: 11,
    maxLvl: 23,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#a16207',
    accentColor: '#fde68a',
    scale: 1.0,
    description: 'Mends wounded foes around it with gilded light, until that light runs out. Kill it first.',
  },
  // ---- Halls of Ash natives (polish plan phase 4): each asks for a different kind of footwork ----
  cinder_herald: {
    kind: 'cinder_herald',
    name: 'Cinder Herald',
    maxHp: 46,
    attackSkill: 22,
    defenseSkill: 16,
    minDmg: 6,
    maxDmg: 12,
    dr: 4,
    exp: 13,
    maxLvl: 28,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#7c2d12',
    accentColor: '#fb923c',
    scale: 1.02,
    description: 'Marks the ground around you with a burning sigil that erupts on its next turn. Step out of the glowing square.',
  },
  shade_duelist: {
    kind: 'shade_duelist',
    name: 'Shade Fencer',
    maxHp: 40,
    attackSkill: 27,
    defenseSkill: 22,
    minDmg: 8,
    maxDmg: 14,
    dr: 3,
    exp: 13,
    maxLvl: 28,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#1e1b4b',
    accentColor: '#a5b4fc',
    scale: 0.98,
    description: 'Lunges, then slips back out of reach. Pin it in a corner or a corridor and it has to stand and fight.',
  },
  brimstone_warden: {
    kind: 'brimstone_warden',
    name: 'Brimstone Warden',
    maxHp: 58,
    attackSkill: 20,
    defenseSkill: 14,
    minDmg: 5,
    maxDmg: 10,
    dr: 6,
    exp: 15,
    maxLvl: 28,
    moveSpeed: 1.0,
    attackDelay: 1.2,
    isBoss: false,
    isElite: false,
    color: '#44403c',
    accentColor: '#facc15',
    scale: 1.12,
    description: 'Its brimstone aura halves the damage you deal to foes within 2 tiles of it. Take the warden down first, or pull fights away from it.',
  },
  cultist_acolyte: {
    kind: 'cultist_acolyte',
    name: 'Cultist Acolyte',
    maxHp: 18,
    attackSkill: 11,
    defenseSkill: 8,
    minDmg: 2,
    maxDmg: 6,
    dr: 1,
    exp: 6,
    maxLvl: 14,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#581c87',
    accentColor: '#c084fc',
    scale: 0.95,
    description: 'Chants from the backline to mend wounded allies and raise dark wards around them.',
  },
  clockwork_repairer: {
    kind: 'clockwork_repairer',
    name: 'Clockwork Repairer',
    maxHp: 28,
    attackSkill: 13,
    defenseSkill: 11,
    minDmg: 3,
    maxDmg: 8,
    dr: 3,
    exp: 8,
    maxLvl: 18,
    moveSpeed: 0.95,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#92400e',
    accentColor: '#38bdf8',
    scale: 0.96,
    description: 'A brass maintenance rig that stays behind frontline automatons, welding plating and recharging shields.',
  },
  scavenger: {
    kind: 'scavenger',
    name: 'Loot Gremlin',
    maxHp: 16,
    attackSkill: 12,
    defenseSkill: 13,
    minDmg: 2,
    maxDmg: 5,
    dr: 0,
    exp: 5,
    maxLvl: 14,
    moveSpeed: 1.25,
    attackDelay: 0.9,
    isBoss: false,
    isElite: false,
    color: '#65a30d',
    accentColor: '#facc15',
    scale: 0.85,
    description: 'Nimble dungeon scavenger that darts in to snatch dropped gold or potions and flees toward dark alcoves.',
  },
  necromancer: {
    kind: 'necromancer',
    name: 'Bone Necromancer',
    maxHp: 30,
    attackSkill: 15,
    defenseSkill: 11,
    minDmg: 4,
    maxDmg: 9,
    dr: 2,
    exp: 10,
    maxLvl: 22,
    moveSpeed: 0.95,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#312e81',
    accentColor: '#a855f7',
    scale: 1.0,
    description: 'Raises slain skeletons from their bone piles unless you smash the bones or consecrate them with fire.',
  },
  hollow: {
    kind: 'hollow',
    name: 'The Hollow',
    maxHp: 14,
    attackSkill: 9,
    defenseSkill: 6,
    minDmg: 2,
    maxDmg: 5,
    dr: 0,
    exp: 0,
    maxLvl: 0,
    moveSpeed: 0.9,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#14121f',
    accentColor: '#c7d2fe',
    scale: 1.08,
    description: 'It comes to a mind left too long in the dark. Real light frightens it, weakens it, and in a few turns undoes it. It is a little slower than you are. It leaves nothing behind.',
  },
  mimic: {
    kind: 'mimic',
    name: 'Mimic',
    maxHp: 22,
    attackSkill: 11,
    defenseSkill: 6,
    minDmg: 3,
    maxDmg: 8,
    dr: 2,
    exp: 8,
    maxLvl: 30,
    moveSpeed: 1.0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: true,
    color: '#7c4a21',
    accentColor: '#ef4444',
    scale: 1.08,
    description: 'A ravenous shapeshifter disguised as a treasure chest! Slay it to claim the treasure inside.',
  },
  arcane_ward: {
    kind: 'arcane_ward',
    name: 'Arcane Ward',
    maxHp: 14,
    attackSkill: 16,
    defenseSkill: 4,
    minDmg: 4,
    maxDmg: 9,
    dr: 2,
    exp: 0,
    maxLvl: 1,
    moveSpeed: 0,
    attackDelay: 1.0,
    isBoss: false,
    isElite: false,
    color: '#2dd4bf',
    accentColor: '#facc15',
    scale: 0.82,
    description: 'A glowing runic sentinel conjured by a Wand of Sentinels. Zaps nearby foes automatically.',
  },
};

export const ENEMY_AI_ROLES: Record<EnemyKind, AIRole> = {
  rat: 'pack',
  albino_rat: 'pack',
  gnoll: 'pack',
  crab: 'skirmisher',
  swarm: 'pack',
  slime: 'bruiser',
  fetid_rat: 'coward',
  mire_sovereign: 'boss',
  bog_chanter: 'ranged',
  bell_ringer: 'coward',
  skeleton: 'bruiser',
  thief: 'coward',
  prison_guard: 'bruiser',
  spark_automaton: 'ranged',
  razor_phantom: 'boss',
  bat: 'skirmisher',
  brute: 'bruiser',
  shaman: 'ranged',
  spinner: 'coward',
  ironclad_colossus: 'boss',
  dwarf_ghoul: 'pack',
  dwarf_warlock: 'ranged',
  monk_enemy: 'skirmisher',
  golem: 'bruiser',
  sovereign_auric: 'boss',
  succubus: 'skirmisher',
  evil_eye: 'ranged',
  scorpio: 'ranged',
  burning_fist: 'bruiser',
  vaelor: 'boss',
  silt_lurker: 'skirmisher',
  gaol_bulwark: 'bruiser',
  chain_binder: 'ranged',
  shard_caller: 'coward',
  gilded_chaplain: 'skirmisher',
  cinder_herald: 'coward',
  shade_duelist: 'skirmisher',
  brimstone_warden: 'coward',
  cultist_acolyte: 'skirmisher',
  clockwork_repairer: 'skirmisher',
  scavenger: 'skirmisher',
  necromancer: 'skirmisher',
  mimic: 'bruiser',
  hollow: 'bruiser',
  arcane_ward: 'ranged',
};

export function getEnemyAIRole(kind: EnemyKind): AIRole {
  return ENEMY_AI_ROLES[kind] ?? 'bruiser';
}

export interface AlchemyRecipe {
  id: string;
  name: string;
  ingredients: string[]; // templateIds
  resultTemplateId: string;
  resultQty: number;
  description: string;
}

export const ALCHEMY_RECIPES: readonly AlchemyRecipe[] = [
  // Echoes of the Depths
  { id: 'make_firepot', name: "Make a Lamplighter's Firepot", ingredients: ['oil_flask', 'seed_firebloom'], resultTemplateId: 'firepot', resultQty: 1, description: 'An Emberbud for a wick, pushed into a flask of oil.' },
  { id: 'make_chain_net', name: 'Knot a Chain Net', ingredients: ['throwing_bola', 'throwing_bola'], resultTemplateId: 'chain_net', resultQty: 1, description: 'Two bolas, unpicked and knotted wide.' },
  { id: 'grind_grave_salt', name: 'Grind Grave Salt', ingredients: ['lampblack_salt', 'throwing_stone'], resultTemplateId: 'grave_salt_pouch', resultQty: 2, description: 'Lampblack Salt under a stone, until it stings the eyes.' },
  { id: 'brew_undertow', name: 'Bottle an Undertow', ingredients: ['potion_purification', 'seed_icecap'], resultTemplateId: 'potion_undertow', resultQty: 1, description: 'Clean air and a Frostcap, let down into a flask.' },
  { id: 'brew_stoneblood', name: 'Brew a Draught of Stoneblood', ingredients: ['seed_earthroot', 'seed_gritwort'], resultTemplateId: 'potion_stoneblood', resultQty: 1, description: 'Stonetuber and Gritwort, boiled to a paste.' },
  { id: 'brew_lanternwine', name: 'Steep Lanternwine', ingredients: ['wick_cordial', 'seed_lanternmoss'], resultTemplateId: 'potion_lanternwine', resultQty: 1, description: "Lanternmoss, steeped in a Wick-Keeper's Cordial." },
  { id: 'render_gravewax', name: 'Render Gravewax Oil', ingredients: ['oil_flask', 'vigil_candle', 'vigil_candle'], resultTemplateId: 'oil_gravewax', resultQty: 1, description: 'Two Vigil Candles melted down into a flask of oil.' },
  // the campfire recipes (#2687) and the Glassroot Lamp (#2654)
  { id: 'cook_cistern_broth', name: "Cook Watchman Corin's Cistern Broth", ingredients: ['mystery_meat', 'seed_sungrass'], resultTemplateId: 'food_cistern_broth', resultQty: 2, description: 'Boil a Grey Haunch with Sunmoss until it stops moving.' },
  { id: 'cook_hardtack', name: "Bake the Cellblock Baker's Hardtack", ingredients: ['ration', 'throwing_stone'], resultTemplateId: 'food_hearth_hardtack', resultQty: 3, description: 'Pound a ration flat with a throwing stone and bake it hard.' },
  { id: 'cook_miners_stew', name: "Cook Foreman Bera's Miner's Stew", ingredients: ['mystery_meat', 'ration'], resultTemplateId: 'food_miners_stew', resultQty: 1, description: 'One haunch, one ration, one tin.' },
  { id: 'cook_tea', name: "Steep Gardener Lin's Conservatory Tea", ingredients: ['seed_dreamleaf', 'seed_icecap'], resultTemplateId: 'food_conservatory_tea', resultQty: 1, description: 'Dusk Poppy and Frostcap, steeped cold.' },
  { id: 'cook_flatbread', name: "Bake Pilgrim Soren's Ash Flatbread", ingredients: ['ration', 'seed_firebloom'], resultTemplateId: 'food_ash_flatbread', resultQty: 2, description: 'A ration, and an Emberbud to bake it on.' },
  { id: 'make_glassroot_lamp', name: 'Make a Glassroot Lamp', ingredients: ['glassroot_shard', 'oil_flask'], resultTemplateId: 'glassroot_lamp', resultQty: 1, description: 'Feed the shard a flask of oil and it will remember being lit.' },
  {
    id: 'brew_healing',
    name: 'Brew Potion of Healing',
    ingredients: ['seed_sungrass', 'seed_sungrass'],
    resultTemplateId: 'potion_healing',
    resultQty: 1,
    description: 'Distill two Sunmoss Seeds into a Potion of Healing.',
  },
  {
    id: 'brew_flame',
    name: 'Brew Liquid Flame',
    ingredients: ['seed_firebloom', 'seed_firebloom'],
    resultTemplateId: 'potion_liquid_flame',
    resultQty: 1,
    description: 'Distill two Emberbud Seeds into a Potion of Liquid Flame.',
  },
  {
    id: 'brew_toxic',
    name: 'Brew Toxic Gas',
    ingredients: ['seed_sorrowmoss', 'seed_sorrowmoss'],
    resultTemplateId: 'potion_toxic_gas',
    resultQty: 1,
    description: 'Distill two Mirewort Seeds into a Potion of Toxic Gas.',
  },
  {
    id: 'brew_frost',
    name: 'Brew Potion of Frost',
    ingredients: ['seed_icecap', 'seed_icecap'],
    resultTemplateId: 'potion_frost',
    resultQty: 1,
    description: 'Distill two Frostcap Seeds into a Potion of Frost.',
  },
  {
    id: 'cook_meat',
    name: 'Stew Grey Haunch',
    ingredients: ['mystery_meat'],
    resultTemplateId: 'chargrilled_meat',
    resultQty: 1,
    description: 'Safely cook Grey Haunch over the alchemy cauldron.',
  },
  {
    id: 'brew_shielding',
    name: 'Elixir of Shielding',
    ingredients: ['potion_healing', 'seed_earthroot'],
    resultTemplateId: 'potion_shielding',
    resultQty: 1,
    description: 'Combine Healing and Stonetuber into a protective Potion of Shielding.',
  },
  {
    id: 'scribe_enchantment',
    name: 'Scroll of Enchantment',
    ingredients: ['scroll_upgrade', 'seed_sungrass'],
    resultTemplateId: 'scroll_enchantment',
    resultQty: 1,
    description: 'Infuse a Scroll of Upgrade with herbal magic to enchant your weapon.',
  },
  {
    id: 'carve_blink',
    name: 'Carve 2x Stone of Blink',
    ingredients: ['scroll_teleport'],
    resultTemplateId: 'stone_blink',
    resultQty: 2,
    description: 'Break down a Scroll of Teleportation into 2 targeted Stones of Blink.',
  },
  {
    id: 'carve_blast',
    name: 'Carve 2x Stone of Blast',
    ingredients: ['potion_liquid_flame'],
    resultTemplateId: 'stone_blast',
    resultQty: 2,
    description: 'Crystallize Liquid Flame into 2 explosive Stones of Blast.',
  },
  {
    id: 'cook_meat_pie',
    name: 'Bake Spiced Meat Pie',
    ingredients: ['ration', 'mystery_meat'],
    resultTemplateId: 'meat_pie',
    resultQty: 1,
    description: 'Bake a Ration and Grey Haunch into a hearty feast that grants 12 turns of regeneration.',
  },
  {
    id: 'cook_honeyed_stew',
    name: 'Simmer Honeyed Stew',
    ingredients: ['chargrilled_meat', 'seed_sungrass'],
    resultTemplateId: 'honeyed_stew',
    resultQty: 1,
    description: 'Simmer cooked meat with Sunmoss to cure poison/bleeding and heal 35% HP.',
  },
];

export interface AscensionDef {
  level: number;
  name: string;
  rule: string;
  scoreMult: number;
}

export const ASCENSION_DEFS: readonly AscensionDef[] = [
  { level: 0, name: 'Standard', rule: 'Base dungeon rules.', scoreMult: 1.0 },
  { level: 1, name: 'Ascension I — Keen Foes', rule: 'Enemies gain +10% HP and +10% accuracy.', scoreMult: 1.2 },
  { level: 2, name: 'Ascension II — Thin Oil', rule: 'Your torch burns 15% faster, shop prices +15% and wounds heal a third slower.', scoreMult: 1.4 },
  { level: 3, name: 'Ascension III — Elite Vanguard', rule: 'Elite champions are far more common: about one foe in six.', scoreMult: 1.65 },
  { level: 4, name: 'Ascension IV — Empowered Bosses', rule: 'Bosses gain +30% HP, hit 15% harder and enter Stage II at 75% HP and Stage III at 42%.', scoreMult: 1.95 },
  { level: 5, name: 'Ascension V — Shattered Apex', rule: 'Starting Max HP -10% and enemies deal +15% damage.', scoreMult: 2.3 },
];

export const FLOOR_MODIFIER_META: Record<FloorModifier, { name: string; icon: string; color: string; desc: string; rewardHint: string }> = {
  flooded: {
    name: 'Flooded Depths',
    icon: '🌊',
    color: '#38bdf8',
    desc: 'Standing water fills the chambers — Frost & Lightning surge while fire is quenched.',
    rewardHint: 'Bonus elemental wand or frost potion hidden on this floor.',
  },
  darkness: {
    name: 'Shrouded Darkness',
    icon: '🌑',
    color: '#818cf8',
    desc: 'Torchlight shrinks by 2 tiles, hiding ambushes in the gloom.',
    rewardHint: 'Bonus Scroll of Magic Mapping & upgraded gear chest.',
  },
  swarm: {
    name: 'Restless Swarm',
    icon: '🐀',
    color: '#f97316',
    desc: 'More pack monsters prowl the halls, granting +25% bonus XP on this floor.',
    rewardHint: 'Bonus Scroll of Upgrade or Healing Potion.',
  },
  treasure: {
    name: 'Gilded Vaults',
    icon: '💎',
    color: '#facc15',
    desc: 'Extra gold piles and treasure chests glitter across the floor (watch for mimics!).',
    rewardHint: 'Abundant gold and extra chest.',
  },
  haunted: {
    name: 'Haunted Echoes',
    icon: '👻',
    color: '#c084fc',
    desc: 'Restless elite spirits haunt the chambers.',
    rewardHint: 'Guaranteed enchanted gear or Scroll of Remove Curse.',
  },
  blackout: {
    name: 'Blackout',
    icon: '🌑',
    color: '#64748b',
    desc: 'The braziers gutter out for spells of time: only your own torch holds the dark back.',
    rewardHint: 'A little more loot for those who fight in the dark.',
  },
};

/** Enemy ids from before the originality pass (polish plan phase 4), mapped to the names players know. */
export const LEGACY_ENEMY_IDS: Readonly<Record<string, EnemyKind>> = {
  goo: 'mire_sovereign',
  tengu: 'razor_phantom',
  dm300: 'ironclad_colossus',
  dwarf_king: 'sovereign_auric',
  yog_dzewa: 'vaelor',
  dm100: 'spark_automaton',
};

export function migrateEnemyKind<T extends string>(kind: T): T | EnemyKind {
  return LEGACY_ENEMY_IDS[kind] ?? kind;
}

/** Badge ids from before the same pass. */
export const LEGACY_ACHIEVEMENT_IDS: Readonly<Record<string, string>> = {
  goo_slayer: 'mire_slayer',
  tengu_slayer: 'gaol_slayer',
  dm300_slayer: 'colossus_slayer',
  yog_slayer: 'heart_slayer',
};

/** Rename legacy enemy ids everywhere a saved floor keeps them. */
export function migrateFloorEnemyIds(floors: Record<number, { enemies?: { kind: string }[]; questNpc?: { targetKind: string } }>): void {
  for (const f of Object.values(floors ?? {})) {
    for (const e of f?.enemies ?? []) e.kind = migrateEnemyKind(e.kind);
    if (f?.questNpc) f.questNpc.targetKind = migrateEnemyKind(f.questNpc.targetKind);
  }
}

/** The three class talent slots. Each class has its own talent in each slot, stored as `<class>_<slot>`. */
export type TalentSlot = 'iron_will' | 'arms_mastery' | 'hearty_meal';
export const TALENT_SLOTS: readonly TalentSlot[] = ['hearty_meal', 'arms_mastery', 'iron_will'];

export function classTalentId(heroClass: string, slot: TalentSlot): string {
  return `${heroClass}_${slot}`;
}

/** Rank of the hero's own class talent in `slot` (polish plan phase 4: per-class ids, so text and effect can't drift). */
export function talentRank(hero: { heroClass: string; talents: Record<string, number> }, slot: TalentSlot): number {
  return hero.talents[classTalentId(hero.heroClass, slot)] ?? 0;
}

/**
 * A talent whose effect belongs to one class (a duelist's weapon-art bonus, a cleric's Shield of Light): its rank only
 * when the hero is that class. talentRank alone let any class's talent in the same slot power another class's effect
 * (phase 7 audit: a warrior's Aegis talent shielded every weapon art).
 */
export function ownTalent(hero: { heroClass: string; talents: Record<string, number> }, heroClass: string, slot: TalentSlot): number {
  return hero.heroClass === heroClass ? talentRank(hero, slot) : 0;
}

/** Bolt bonus talents (+2 per rank): mage wands and Rune Rod, warrior wands, huntress bow, cleric psalter. */
export function boltTalentBonus(hero: { heroClass: string; talents: Record<string, number> }, item: { templateId: string; category?: string }): number {
  if (item.templateId === 'spirit_bow') return ownTalent(hero, 'huntress', 'arms_mastery') * 2;
  if (item.templateId === 'holy_tome') return ownTalent(hero, 'cleric', 'arms_mastery') * 2;
  if (item.templateId === 'mages_staff') return ownTalent(hero, 'mage', 'arms_mastery') * 2;
  // the warrior's Arms Mastery covers found wands too (phase 7: closing the old cross-class leak without this took
  // careful-bot warrior runs from 2/8 wins to 0/8 — its late-floor answer to ranged foes is the wands it picks up)
  if (item.category === 'wand') return (ownTalent(hero, 'mage', 'arms_mastery') + ownTalent(hero, 'warrior', 'arms_mastery')) * 2;
  return 0;
}

/** Old saves stored the bare slot ids; move them onto the hero's class ids. */
export function migrateTalentIds(hero: { heroClass: string; talents?: Record<string, number> }): void {
  if (!hero.talents) return;
  for (const slot of TALENT_SLOTS) {
    if (slot in hero.talents) {
      const v = hero.talents[slot] ?? 0;
      delete hero.talents[slot];
      const id = classTalentId(hero.heroClass, slot);
      hero.talents[id] = Math.max(hero.talents[id] ?? 0, v);
    }
  }
}

export interface ExtraTalentDef {
  id: string;
  name: string;
  desc: string;
  statFormula: (rank: number) => string;
}

export const UNIVERSAL_TALENTS: readonly ExtraTalentDef[] = [
  {
    id: 'shadow_step',
    name: 'Shadow Step',
    desc: '+2 Dodge skill per rank and quieter doors while sneaking.',
    statFormula: (r) => `+${r * 2} DEF, quieter doors`,
  },
  {
    id: 'keen_eye',
    name: 'Keen Eye',
    desc: '+2 Accuracy per rank and +1 vision radius at rank 2+.',
    statFormula: (r) => `+${r * 2} ATK${r >= 2 ? ', +1 Vision' : ''}`,
  },
  {
    id: 'arcane_surge',
    name: 'Arcane Surge',
    desc: '+1 Max Charge to all wands & +25% wand recharge per rank.',
    statFormula: (r) => `+${r} Max Charge, +${r * 25}% Recharge`,
  },
  {
    id: 'forager',
    name: 'Forager',
    desc: '+15% gold from every pile per rank.',
    statFormula: (r) => `+${r * 15}% gold`,
  },
  {
    id: 'second_wind',
    name: 'Second Wind',
    desc: 'Once per floor, dropping below 25% HP heals you for 12% of max HP per rank.',
    statFormula: (r) => `Heal ${r * 12}% at low HP, once per floor`,
  },
];

export interface BuildSynergyDef {
  id: string;
  name: string;
  icon: string;
  desc: string;
  matches: (hero: Hero) => boolean;
  involvesItem: (item: Item) => boolean;
}

function heroOwnsTemplate(hero: Hero, tpl: string): boolean {
  return (
    hero.equipment.weapon?.templateId === tpl ||
    hero.equipment.armor?.templateId === tpl ||
    hero.equipment.ring?.templateId === tpl ||
    hero.inventory.some((i) => i.templateId === tpl)
  );
}

function heroHasWeaponEnchant(hero: Hero, ench: string): boolean {
  return (
    hero.equipment.weapon?.enchant === ench ||
    hero.inventory.some((i) => i.category === 'weapon' && i.enchant === ench)
  );
}

export const BUILD_SYNERGIES: readonly BuildSynergyDef[] = [
  {
    id: 'inferno_resonance',
    name: 'Inferno Resonance',
    icon: '🔥',
    desc: 'Wand of Cinders + Blazing weapon: +35% fire zap damage & +2 burn turns.',
    matches: (h) => heroOwnsTemplate(h, 'wand_fireblast') && heroHasWeaponEnchant(h, 'blazing'),
    involvesItem: (i) => i.templateId === 'wand_fireblast' || i.enchant === 'blazing',
  },
  {
    id: 'thermal_shatter',
    name: 'Thermal Shatter',
    icon: '⚡',
    desc: 'Frost + Lightning wands: +40% shatter bonus when shocking chilled foes.',
    matches: (h) => heroOwnsTemplate(h, 'wand_frost') && heroOwnsTemplate(h, 'wand_lightning'),
    involvesItem: (i) => i.templateId === 'wand_frost' || i.templateId === 'wand_lightning',
  },
  {
    id: 'arcane_conduit',
    name: 'Arcane Conduit',
    icon: '✨',
    desc: 'Ring of Energy + Wand/Staff: +20% wand damage & 25% charge refund on kill.',
    matches: (h) =>
      heroOwnsTemplate(h, 'ring_energy') &&
      (h.equipment.weapon?.templateId === 'mages_staff' || h.inventory.some((i) => i.category === 'wand')),
    involvesItem: (i) => i.templateId === 'ring_energy' || i.category === 'wand' || i.templateId === 'mages_staff',
  },
  {
    id: 'phantom_striker',
    name: 'Phantom Striker',
    icon: '🗡️',
    desc: 'Ring of Evasion + Dagger/Dirk/Cloak: +25% surprise attack damage.',
    matches: (h) =>
      heroOwnsTemplate(h, 'ring_evasion') &&
      (heroOwnsTemplate(h, 'dagger') || heroOwnsTemplate(h, 'dirk') || heroOwnsTemplate(h, 'cloak_of_shadows')),
    involvesItem: (i) =>
      i.templateId === 'ring_evasion' ||
      i.templateId === 'dagger' ||
      i.templateId === 'dirk' ||
      i.templateId === 'cloak_of_shadows',
  },
  {
    id: 'deadeye_volley',
    name: 'Deadeye Volley',
    icon: '🏹',
    desc: 'Ring of Sharpshooting + Thornwood Bow or Thrown Weapons: +25% ranged crit chance.',
    matches: (h) =>
      heroOwnsTemplate(h, 'ring_sharpshooting') &&
      (heroOwnsTemplate(h, 'spirit_bow') || h.inventory.some((i) => i.category === 'thrown')),
    involvesItem: (i) => i.templateId === 'ring_sharpshooting' || i.templateId === 'spirit_bow' || i.category === 'thrown',
  },
  {
    id: 'overgrowth_ward',
    name: 'Overgrowth Ward',
    icon: '🌿',
    desc: 'Wand of Wildgrowth + Sunmoss/Grovekeeper: Stepping into high grass grants +2 Barkskin & heals 1 HP.',
    matches: (h) =>
      heroOwnsTemplate(h, 'wand_regrowth') && (heroOwnsTemplate(h, 'seed_sungrass') || h.subclass === 'warden'),
    involvesItem: (i) => i.templateId === 'wand_regrowth' || i.templateId === 'seed_sungrass',
  },
  {
    id: 'gravity_crush',
    name: 'Gravity Crush',
    icon: '💥',
    desc: 'Wand of Gale Burst + Ring of Might: +50% wall-slam crush damage.',
    matches: (h) => heroOwnsTemplate(h, 'wand_blast_wave') && heroOwnsTemplate(h, 'ring_might'),
    involvesItem: (i) => i.templateId === 'wand_blast_wave' || i.templateId === 'ring_might',
  },
  {
    id: 'soul_harvest',
    name: 'Soul Harvest',
    icon: '👻',
    desc: 'Wand of Thralldom + Ring of Wealth/Hexbinder: Corrupted allies last +8 turns & heal you +3 HP on kill.',
    matches: (h) =>
      heroOwnsTemplate(h, 'wand_corruption') && (heroOwnsTemplate(h, 'ring_wealth') || h.subclass === 'warlock'),
    involvesItem: (i) => i.templateId === 'wand_corruption' || i.templateId === 'ring_wealth',
  },
  {
    id: 'aegis_reflector',
    name: 'Aegis Reflector',
    icon: '🛡️',
    desc: 'Thorns, Briar-Forged or Bulwark Armor + Ring of Regeneration: +2 thorns retaliation & +12% evasion.',
    matches: (h) =>
      (h.equipment.armor?.glyph === 'thorns' || Boolean(h.equipment.armor?.affixes?.includes('thorned')) || Boolean(h.equipment.armor?.affixes?.includes('bulwark'))) &&
      heroOwnsTemplate(h, 'ring_regeneration'),
    involvesItem: (i) =>
      i.glyph === 'thorns' ||
      Boolean(i.affixes?.includes('thorned')) ||
      Boolean(i.affixes?.includes('bulwark')) ||
      i.templateId === 'ring_regeneration',
  },
  {
    id: 'frostbite_execution',
    name: 'Frostbite Shatter',
    icon: '❄️',
    desc: 'Frost/Chilling + Heavy Weapon (Axe/Mace): +30% shatter damage against chilled or rooted foes.',
    matches: (h) =>
      (heroOwnsTemplate(h, 'wand_frost') || heroHasWeaponEnchant(h, 'chilling')) &&
      Boolean(
        h.equipment.weapon &&
          /axe|mace|hammer|cudgel/i.test(h.equipment.weapon.templateId)
      ),
    involvesItem: (i) =>
      i.templateId === 'wand_frost' || i.enchant === 'chilling' || /axe|mace|hammer|cudgel/i.test(i.templateId),
  },
  {
    id: 'ember_monk',
    name: 'Whirlwind Tempo',
    icon: '🌪️',
    desc: 'Ring of Frenzy/Haste + Light Weapon (Dagger/Dirk/Spear/Sai): +12% dodge & +2 melee damage.',
    matches: (h) =>
      (heroOwnsTemplate(h, 'ring_furor') || heroOwnsTemplate(h, 'ring_haste')) &&
      Boolean(h.equipment.weapon && /dagger|dirk|spear|sai/i.test(h.equipment.weapon.templateId)),
    involvesItem: (i) =>
      i.templateId === 'ring_furor' ||
      i.templateId === 'ring_haste' ||
      /dagger|dirk|spear|sai/i.test(i.templateId),
  },
  {
    id: 'cursed_pact',
    name: 'Dark Bargain',
    icon: '🕯️',
    desc: 'Equipped Cursed Gear + Ring of Wealth/Hexbinder: +15% damage while bearing a curse.',
    matches: (h) =>
      Boolean(
        (h.equipment.weapon?.cursed || h.equipment.armor?.cursed || h.equipment.ring?.cursed) &&
          (heroOwnsTemplate(h, 'ring_wealth') || h.subclass === 'warlock' || h.equipment.weapon?.affixes?.includes('bloodsong'))
      ),
    involvesItem: (i) => Boolean(i.cursed) || i.templateId === 'ring_wealth' || Boolean(i.affixes?.includes('bloodsong')),
  },
  {
    id: 'torch_warden',
    name: 'Pyrelight Conduit',
    icon: '🔦',
    desc: 'Wand of Cinders/Blazing + Bright Torch: +2 damage on melee and wand hits while burning Bright.',
    matches: (h) =>
      (heroOwnsTemplate(h, 'wand_fireblast') || heroHasWeaponEnchant(h, 'blazing')) &&
      h.torchStance === 'bright' &&
      (h.torchFuel ?? 0) > 0,
    involvesItem: (i) => i.templateId === 'wand_fireblast' || i.enchant === 'blazing',
  },
];

export function getActiveSynergiesForHero(hero: Hero): BuildSynergyDef[] {
  return BUILD_SYNERGIES.filter((s) => s.matches(hero));
}

export function getActiveSynergiesForItem(hero: Hero, item: Item): BuildSynergyDef[] {
  return BUILD_SYNERGIES.filter((s) => s.matches(hero) && s.involvesItem(item));
}

export interface ChallengeDef {
  id: ChallengeId;
  icon: string;
  name: string;
  desc: string;
  scoreBonus: number;
}

export const CHALLENGE_DEFS: readonly ChallengeDef[] = [
  { id: 'badder_bosses', icon: '👹', name: 'Tyrant Bosses', desc: 'Bosses gain +35% HP and hit harder (+25% score).', scoreBonus: 0.25 },
  { id: 'hostile_champions', icon: '⚡', name: 'Elite Swarm', desc: '20% of enemies spawn as Elites (+25% score).', scoreBonus: 0.25 },
  { id: 'on_diet', icon: '🕯️', name: 'Thin Oil', desc: 'Lamp oil and food go half as far (+20% score).', scoreBonus: 0.2 },
  { id: 'into_darkness', icon: '🌑', name: 'Guttering Torch', desc: 'Torchlight vision radius reduced to 4 tiles (+20% score).', scoreBonus: 0.2 },
  { id: 'scarce_healing', icon: '🧪', name: 'Barren Vials', desc: 'Healing potions and food restore 40% less HP (+25% score).', scoreBonus: 0.25 },
  { id: 'small_pack', icon: '🎒', name: "Traveler's Burden", desc: 'Backpack capacity reduced by 4 slots (+20% score).', scoreBonus: 0.2 },
  { id: 'volatile_dungeon', icon: '💣', name: 'Volatile Depths', desc: 'More traps and elemental hazards spawn on every floor (+20% score).', scoreBonus: 0.2 },
  { id: 'unstable_magic', icon: '🌀', name: 'Wild Arcana', desc: 'Wand zaps have a 20% chance to trigger a wild surge (+20% score).', scoreBonus: 0.2 },
  { id: 'restricted_gear', icon: '🪓', name: 'Austere Armory', desc: 'Fewer gear drops appear in the dungeon (+25% score).', scoreBonus: 0.25 },
  // content expansion
  { id: 'silent_depths', icon: '🔕', name: 'The Silent Depths', desc: 'Nobody to help: no quest-givers, no wounded explorers, and every merchant has shut up shop (+20% score).', scoreBonus: 0.2 },
  { id: 'iron_expedition', icon: '⛓️', name: 'Iron Expedition', desc: 'Leave the Hearth behind: no starting boon, no Hearth kits or set pieces, no starting potions (+20% score).', scoreBonus: 0.2 },
  { id: 'forgotten', icon: '🌫️', name: 'The Forgotten', desc: 'Your training is gone: no potion or scroll starts known, not even your own kit (+15% score).', scoreBonus: 0.15 },
  // endings round
  { id: 'keen_hunters', icon: '👁️', name: 'Keen Hunters', desc: 'Everything down there makes you out from two tiles further away (+20% score).', scoreBonus: 0.2 },
  { id: 'lean_markets', icon: '🪙', name: 'Lean Markets', desc: 'Merchants carry half the stock and ask a third more for it (+15% score).', scoreBonus: 0.15 },
  { id: 'restless_dark', icon: '🫥', name: 'Restless Dark', desc: 'What lives in the dark notices you twice as fast (+20% score).', scoreBonus: 0.2 },
  { id: 'thin_mind', icon: '🧠', name: 'Thin Mind', desc: 'Darkness wears your sanity down half again as fast (+20% score).', scoreBonus: 0.2 },
  // replay round
  { id: 'cold_lamps', icon: '🕯️', name: 'Cold Lamps', desc: 'No sconce is burning when you arrive, except where a guardian waits. You can still light them (+15% score).', scoreBonus: 0.15 },
  { id: 'bound_gear', icon: '🩸', name: 'Every Blade a Bargain', desc: 'Plain and uncommon weapons and armor you find on the floor, in chests or on a foe are cursed, and each has a pact: a gift with a price (+15% score).', scoreBonus: 0.15 },
  { id: 'forewarned', icon: '📜', name: 'Word Went Down', desc: 'Guardians have been told about you. What would count against a hero in their halls counts against you, whatever you did (+15% score).', scoreBonus: 0.15 },
];

/**
 * Omens that may not be stacked: together they leave a run with too little to find (content expansion §10). The new-run
 * screen greys out the second, and a run started with both (an old link, a hand-built seed) drops the later one.
 */
export const CHALLENGE_CONFLICTS: readonly { pair: [ChallengeId, ChallengeId]; why: string }[] = [
  { pair: ['silent_depths', 'restricted_gear'], why: 'No merchants and fewer gear drops leave too little kit to find.' },
  { pair: ['scarce_healing', 'iron_expedition'], why: 'Weaker healing with no starting potions makes the first floors a coin toss.' },
  { pair: ['silent_depths', 'lean_markets'], why: 'There are no merchants left to be lean.' },
  { pair: ['on_diet', 'cold_lamps'], why: 'Half the oil and nothing burning leaves too little light to play by.' },
];

/** The omen in `ids` that `id` would conflict with, if any. */
export function challengeConflict(ids: readonly ChallengeId[], id: ChallengeId): { other: ChallengeId; why: string } | null {
  for (const c of CHALLENGE_CONFLICTS) {
    const [a, b] = c.pair;
    if (a === id && ids.includes(b)) return { other: b, why: c.why };
    if (b === id && ids.includes(a)) return { other: a, why: c.why };
  }
  return null;
}

/** A challenge list with unknown ids, repeats and conflicting later entries removed. */
export function sanitizeChallenges(ids: readonly ChallengeId[]): ChallengeId[] {
  const out: ChallengeId[] = [];
  for (const id of ids) {
    if (!CHALLENGE_DEFS.some((c) => c.id === id) || out.includes(id) || challengeConflict(out, id)) continue;
    out.push(id);
  }
  return out;
}

export interface HeroClassDef {
  id: HeroClass;
  name: string;
  icon: string;
  tagline: string;
  weapon: string;
  hasSeal: boolean;
  startItems: { tpl: string; qty?: number }[];
  /** extra starting max HP for classes without the Vanguard's sigil shield (#2589 item 4) */
  bonusHp?: number;
  identified: string[];
  subclasses: { id: SubclassId; name: string; desc: string }[];
  talents: { id: string; name: string; desc: string }[];
}

export const HERO_CLASS_DEFS: Record<HeroClass, HeroClassDef> = {
  warrior: {
    id: 'warrior',
    name: 'Vanguard',
    icon: '🛡️',
    tagline: 'An Aegis Sigil that grows with you. While it holds, your blows land 25% harder.',
    weapon: 'worn_shortsword',
    hasSeal: true,
    startItems: [
      { tpl: 'ration', qty: 1 },
      { tpl: 'oil_flask', qty: 1 },
      { tpl: 'throwing_stone', qty: 3 },
      { tpl: 'potion_healing', qty: 1 },
    ],
    identified: ['potion_healing', 'scroll_upgrade'],
    subclasses: [
      { id: 'berserker', name: 'Bloodrager', desc: 'Taking damage builds Rage, amplifying melee damage up to +45%.' },
      { id: 'gladiator', name: 'Pit Fighter', desc: 'Consecutive melee hits build Combo for devastating bonus strikes.' },
    ],
    talents: [
      { id: 'warrior_hearty_meal', name: "Soldier's Supper", desc: 'Eating food below 50% HP restores +3 HP per rank.' },
      { id: 'warrior_arms_mastery', name: 'Arms Mastery', desc: 'Surprise attacks deal +1 and wand zaps +2 bonus damage per rank.' },
      { id: 'warrior_iron_will', name: 'Deep Sigil', desc: 'Aegis Sigil grants +2 max shielding per rank.' },
    ],
  },
  mage: {
    id: 'mage',
    name: 'Runecaster',
    icon: '🧙',
    tagline: 'Rechargeable Staff, elemental wands, and arcane bursts.',
    weapon: 'mages_staff',
    hasSeal: false,
    startItems: [
      { tpl: 'ration', qty: 1 },
      { tpl: 'oil_flask', qty: 1 },
      { tpl: 'potion_liquid_flame', qty: 1 },
      { tpl: 'scroll_upgrade', qty: 1 },
    ],
    identified: ['scroll_upgrade', 'potion_liquid_flame'],
    subclasses: [
      { id: 'battlemage', name: 'Spellblade', desc: 'Melee hits with your Staff restore wand charge and deal bonus arcane damage.' },
      { id: 'warlock', name: 'Hexbinder', desc: 'Wand zaps weaken enemies; melee hits on weakened foes siphon HP and feed your torch.' },
    ],
    talents: [
      { id: 'mage_hearty_meal', name: 'Bread and Runes', desc: 'Eating food restores +1 Staff charge and +2 HP per rank.' },
      { id: 'mage_arms_mastery', name: 'Arcane Surge', desc: 'Wand zaps deal +2 bonus damage per rank.' },
      { id: 'mage_iron_will', name: 'Last Charge Ward', desc: 'Expending your last Staff charge grants +4 shielding per rank.' },
    ],
  },
  rogue: {
    id: 'rogue',
    name: 'Nightblade',
    icon: '🗡️',
    tagline: 'Smokeweave Mantle invisibility and lethal surprise attacks.',
    weapon: 'dagger',
    hasSeal: false,
    startItems: [
      { tpl: 'cloak_of_shadows', qty: 1 },
      { tpl: 'ration', qty: 1 },
      { tpl: 'oil_flask', qty: 1 },
      { tpl: 'throwing_knife', qty: 3 },
      { tpl: 'scroll_magic_mapping', qty: 1 },
      { tpl: 'potion_healing', qty: 1 },
    ],
    bonusHp: 3,
    identified: ['scroll_magic_mapping', 'potion_invisibility', 'potion_healing'],
    subclasses: [
      { id: 'assassin', name: 'Cutthroat', desc: 'Surprise attacks from invisibility deal +45% lethal damage.' },
      { id: 'freerunner', name: 'Skirmisher', desc: 'Permanently move 35% faster and gain +3 evasion.' },
    ],
    talents: [
      { id: 'rogue_hearty_meal', name: 'Stolen Supper', desc: 'Eating food grants +3 HP when wounded per rank.' },
      { id: 'rogue_arms_mastery', name: 'Silent Blade', desc: 'Surprise attacks deal +2 bonus damage per rank.' },
      { id: 'rogue_iron_will', name: 'Lined Mantle', desc: 'Activating Smokeweave Mantle grants +3 shielding per rank.' },
    ],
  },
  huntress: {
    id: 'huntress',
    name: 'Thornstalker',
    icon: '🏹',
    tagline: 'Unlimited Thornwood Bow ranged shots and terrain mastery.',
    weapon: 'studded_gloves',
    hasSeal: false,
    startItems: [
      { tpl: 'spirit_bow', qty: 1 },
      { tpl: 'ration', qty: 1 },
      { tpl: 'oil_flask', qty: 1 },
      { tpl: 'seed_sungrass', qty: 1 },
      { tpl: 'seed_earthroot', qty: 1 },
    ],
    identified: ['potion_haste', 'scroll_lullaby'],
    subclasses: [
      { id: 'sniper', name: 'Deadeye', desc: 'Thornwood Bow shots ignore enemy armor and deal +35% damage.' },
      { id: 'warden', name: 'Grovekeeper', desc: 'Stepping on tall grass grants Barkskin armor and bonus aether drops.' },
    ],
    talents: [
      { id: 'huntress_hearty_meal', name: 'Field Fare', desc: 'Eating food restores +3 HP per rank.' },
      { id: 'huntress_arms_mastery', name: 'Keen Shot', desc: 'Thornwood Bow shots deal +2 bonus damage per rank.' },
      { id: 'huntress_iron_will', name: 'Barkskin Stride', desc: 'Trampling grass grants +2 shielding per rank.' },
    ],
  },
  duelist: {
    id: 'duelist',
    name: 'Bladedancer',
    icon: '⚔️',
    tagline: 'Weapon mastery and rechargeable weapon-specific combat arts.',
    weapon: 'rapier',
    hasSeal: false,
    startItems: [
      { tpl: 'ration', qty: 1 },
      { tpl: 'oil_flask', qty: 1 },
      { tpl: 'throwing_stone', qty: 2 },
      { tpl: 'potion_strength', qty: 1 },
      { tpl: 'potion_healing', qty: 1 },
    ],
    bonusHp: 4,
    identified: ['potion_strength', 'scroll_identify', 'potion_healing'],
    subclasses: [
      { id: 'champion', name: 'Weaponmaster', desc: '+2 maximum Weapon Ability charges and faster charge recovery.' },
      { id: 'monk', name: 'Ascetic', desc: 'Using Weapon Abilities heals you for 4 HP and grants +4 shielding.' },
    ],
    talents: [
      { id: 'duelist_hearty_meal', name: "Fencer's Repast", desc: 'Eating food restores +1 Weapon Charge per rank.' },
      { id: 'duelist_arms_mastery', name: 'Weapon Mastery', desc: 'Weapon abilities deal +3 bonus damage per rank.' },
      { id: 'duelist_iron_will', name: 'Parry Stance', desc: 'Weapon abilities raise your shielding to at least 3 per rank.' },
    ],
  },
  cleric: {
    id: 'cleric',
    name: 'Lampbearer',
    icon: '✨',
    tagline: 'Ember Psalter spells and barriers. While your torch burns Bright, your blows carry its light.',
    weapon: 'cudgel',
    hasSeal: false,
    startItems: [
      { tpl: 'holy_tome', qty: 1 },
      { tpl: 'ration', qty: 1 },
      { tpl: 'oil_flask', qty: 1 },
      { tpl: 'potion_purification', qty: 1 },
      { tpl: 'scroll_remove_curse', qty: 1 },
      { tpl: 'potion_healing', qty: 1 },
    ],
    bonusHp: 2,
    identified: ['potion_purification', 'scroll_remove_curse', 'potion_healing'],
    subclasses: [
      { id: 'priest', name: 'Lightspeaker', desc: 'Guiding Light deals +30% radiant damage and makes enemies Vulnerable.' },
      { id: 'paladin', name: 'Oathkeeper', desc: 'Holy Smite empowers melee attacks with +4 radiant damage and +2 shielding.' },
    ],
    talents: [
      { id: 'cleric_hearty_meal', name: 'Breaking Fast', desc: 'Eating food restores +1 Ember Psalter charge per rank.' },
      { id: 'cleric_arms_mastery', name: 'Radiant Bolt', desc: 'Ember Psalter bolts deal +2 bonus damage per rank.' },
      { id: 'cleric_iron_will', name: 'Shield of Faith', desc: 'Shield of Light grants +3 extra barrier per rank.' },
    ],
  },
};

export function createItemFromTemplate(
  templateId: string,
  id: string,
  opts: {
    quantity?: number;
    level?: number;
    cursed?: boolean;
    identified?: boolean;
    hasSeal?: boolean;
    keyDepth?: number;
  } = {}
): Item {
  const tpl = ITEM_TEMPLATES[templateId];
  if (!tpl) {
    throw new Error(`Unknown item template: ${templateId}`);
  }
  const level = opts.level ?? 0;
  const identified = opts.identified ?? Boolean(tpl.alwaysIdentified);
  const cursed = opts.cursed ?? false;

  return {
    id,
    templateId: tpl.templateId,
    name: tpl.name,
    category: tpl.category,
    quantity: opts.quantity ?? 1,
    stackable: tpl.stackable,
    level,
    identified,
    cursed,
    cursedKnown: identified,
    tier: tpl.tier,
    strReq: tpl.strReq,
    minDmg: tpl.minDmg,
    maxDmg: tpl.maxDmg,
    accuracyMod: tpl.accuracyMod,
    delayMod: tpl.delayMod,
    minDr: tpl.minDr,
    maxDr: tpl.maxDr,
    charges: tpl.maxCharges,
    maxCharges: tpl.maxCharges,
    // Arcane Surge bookkeeping (settleArcaneSurge): a new charged item has had none yet
    ...(tpl.maxCharges ? { surgeApplied: 0 } : {}),
    hasSeal: opts.hasSeal,
    value: tpl.value,
    color: tpl.color,
    description: tpl.description,
    keyDepth: opts.keyDepth,
  };
}

export function createEnemyFromTemplate(
  kind: EnemyKind,
  id: string,
  x: number,
  y: number,
  difficulty: 'normal' | 'hard' = 'normal'
): Enemy {
  const tpl = ENEMY_TEMPLATES[kind];
  const hpMult = FOE_HEALTH[difficulty];
  const maxHp = Math.round(tpl.maxHp * hpMult);
  return {
    id,
    kind: tpl.kind,
    name: tpl.name,
    x,
    y,
    hp: maxHp,
    maxHp,
    attackSkill: tpl.attackSkill,
    defenseSkill: tpl.defenseSkill,
    minDmg: tpl.minDmg,
    maxDmg: tpl.maxDmg,
    dr: tpl.dr,
    exp: tpl.exp,
    maxLvl: tpl.maxLvl,
    moveSpeed: tpl.moveSpeed,
    attackDelay: tpl.attackDelay,
    aiState: tpl.isBoss ? 'sleeping' : 'wandering',
    targetX: null,
    targetY: null,
    alerted: false,
    isBoss: tpl.isBoss,
    isElite: tpl.isElite,
    aiRole: getEnemyAIRole(tpl.kind),
    bossPhase: tpl.isBoss ? 1 : undefined,
    recoveryTurns: 0,
    fleeTurns: 0,
    statuses: [],
    pumpedUp: 0,
    oozeCooldown: 0,
    splitCount: kind === 'swarm' ? 0 : undefined,
    color: tpl.color,
    accentColor: tpl.accentColor,
    scale: tpl.scale,
    description: tpl.description,
    adaptiveGuard: kind === 'gaol_bulwark' || kind === 'golem' ? true : undefined,
  };
}

export const ELITE_AFFIX_META: Record<EliteAffix, { label: string; icon: string; color: string; desc: string }> = {
  vampiric: { label: 'Vampiric', icon: '🩸', color: '#ef4444', desc: 'Heals itself for up to half the damage it deals.' },
  explosive: { label: 'Explosive', icon: '💥', color: '#f97316', desc: 'Detonates in a fiery 3×3 blast on death.' },
  swift: { label: 'Swift', icon: '⚡', color: '#38bdf8', desc: 'Moves and strikes significantly faster.' },
  shielded: { label: 'Shielded', icon: '🛡️', color: '#60a5fa', desc: 'Protected by an arcane damage barrier.' },
  regenerating: { label: 'Regenerating', icon: '🌿', color: '#22c55e', desc: 'Regrows 2 HP each turn unless burning or corroded.' },
  blinking: { label: 'Phase-Shifting', icon: '🌀', color: '#c084fc', desc: 'Teleports away when struck in melee (unless rooted).' },
  coordinated: { label: 'Commander', icon: '📯', color: '#eab308', desc: 'Rallies nearby allies for +25% accuracy.' },
  summoner: { label: 'Brood-Caller', icon: '🕸️', color: '#a855f7', desc: 'Summons a weak minion once when bloodied.' },
  shadow_bound: { label: 'Shadow-Bound', icon: '🌑', color: '#64748b', desc: 'Hits harder in darkness; weakened by a Bright torch.' },
  volatile: { label: 'Volatile', icon: '🌋', color: '#f97316', desc: 'Leaks sparks onto adjacent tiles when struck and explodes on death.' },
  mirror_carapace: { label: 'Mirror-Carapace', icon: '🪞', color: '#e2e8f0', desc: 'Reflects 35% of ranged & magic damage back at the attacker until staggered.' },
  echo: { label: 'Echoing', icon: '🔁', color: '#a5b4fc', desc: 'Repeats your last action, one turn late.' },
  blood_scent: { label: 'Blood-Scent', icon: '🦈', color: '#dc2626', desc: 'Frenzies (+30% damage) when you are bleeding or below 60% HP.' },
};

export const ALL_ELITE_AFFIXES: readonly EliteAffix[] = [
  'vampiric',
  'explosive',
  'swift',
  'shielded',
  'regenerating',
  'blinking',
  'coordinated',
  'summoner',
  'shadow_bound',
  'volatile',
  'mirror_carapace',
  'blood_scent',
  'echo',
];

export interface WeaponArtDef {
  family: 'sword' | 'spear' | 'axe' | 'dagger' | 'mace';
  name: string;
  icon: string;
  range: number;
  summary: string;
}

export function getWeaponFamilyArt(weapon: Item | null): WeaponArtDef {
  const id = (weapon?.templateId ?? '').toLowerCase();
  if (id.includes('spear') || id.includes('glaive') || id.includes('pike')) {
    return {
      family: 'spear',
      name: 'Piercing Lunge',
      icon: '🔱',
      range: 2,
      summary: 'Lunges up to 2 tiles in a line: 115% damage (180% Moment on a foe two tiles off and coming, winding up, or in line with another, which takes 125%).',
    };
  }
  if (id.includes('axe')) {
    return {
      family: 'axe',
      name: 'Heavy Cleave',
      icon: '🪓',
      range: 1,
      summary: 'Splitting strike (Vulnerable 4t): 115% damage, or 180% Moment against a guard beside the one it guards, a brute or golem, or a foe behind a shield, shell or ward.',
    };
  }
  if (id.includes('dagger') || id.includes('dirk') || id.includes('sai') || id.includes('assassin')) {
    return {
      family: 'dagger',
      name: 'Shadow Backstab',
      icon: '🗡️',
      range: 1,
      summary: 'Sudden cut (+2t Invisibility): 115% damage, or 180% Moment on a surprised or flanked foe.',
    };
  }
  if (id.includes('mace') || id.includes('hammer') || id.includes('staff') || id.includes('cudgel')) {
    return {
      family: 'mace',
      name: 'Concussive Smash',
      icon: '🔨',
      range: 1,
      summary: 'Concussive impact (Paralysis 2t): 115% damage, or 180% Moment on a foe off balance or backed against a wall, door or another foe.',
    };
  }
  return {
    family: 'sword',
    name: 'Arc Sweep',
    icon: '⚔️',
    range: 1,
    summary: 'Sweeping slash: 115% damage (180% Moment when a second foe stands beside you or the target; up to 2 more are hit for 110%).',
  };
}

export interface LorePageDef {
  id: string;
  region: RegionId;
  title: string;
  text: string;
}

export const LORE_PAGES: readonly LorePageDef[] = [
  { id: 'sewers_1', region: 'sewers', title: 'Watchman’s Log I', text: 'Third night the grates have swollen with black ooze. Every lamp in the lower shaft went dark at once, all of them, as if on a word. Even the rats climb upward now.' },
  { id: 'sewers_2', region: 'sewers', title: 'Sewer Mason’s Note', text: 'We bricked off the lowest cistern after the third foreman vanished. The Wick came and chalked a ringed flame on the new bricks and would not say why. Listen for drafts near cracked masonry.' },
  { id: 'sewers_3', region: 'sewers', title: 'The Mire’s Awakening', text: 'Lamp oil and old blood ran together in the dark cisterns. The sludge that grew from it hungers, and mends itself in water.' },
  { id: 'prison_1', region: 'prison', title: 'Gaoler’s Ledger', text: 'Cutpurses, once. Then the ones who came up from below, changed. Then the lamplighters. The dead guards still rattle down the corridors on their rounds: their oath was sworn on the flame.' },
  { id: 'prison_2', region: 'prison', title: 'Cellblock 4 Graffiti', text: 'Vex never left his courtyard. His traps still click in the dark; watch the floorboards before you rush in.' },
  { id: 'prison_3', region: 'prison', title: 'Rodwright’s Margin', text: 'Reagents seep through the mortar here; even a cracked wand can turn a hopeless corridor. The court wanted a wand that never runs dry. I told them no such thing should exist.' },
  { id: 'caves_1', region: 'caves', title: 'Surveyor’s Sketch', text: 'Below the Gaol the shafts open into caverns of living crystal, dug by forgotten gnoll shamans and giant spinners. The Wick’s lamp-chain ran through here once. I count the empty hooks: two hundred and six.' },
  { id: 'caves_2', region: 'caves', title: 'Forge-Master’s Warning', text: 'The Ironclad Colossus was built to stand guard at the broken span. When its pylons overcharged it forgot who it served. Shatter the glowing crystals to break its shield.' },
  { id: 'caves_3', region: 'caves', title: 'Bat-Hunter’s Journal', text: 'Never trade blows carelessly with cave bats—every drop of blood they draw knits their wings anew.' },
  { id: 'metropolis_1', region: 'metropolis', title: 'Royal Chronicle', text: 'Once the proudest hold of the Dwarves. Its pillared halls fell silent when the Sovereign sought a life without end, and found the flame that would give it to him.' },
  { id: 'metropolis_2', region: 'metropolis', title: 'Hexbinder’s Grimoire', text: 'Shadow-bolts sap the strength of even seasoned knights. Close the distance or use pillars to break their sightline.' },
  { id: 'metropolis_3', region: 'metropolis', title: 'Fall of the Throne', text: 'Auric bound his whole court to him in undeath, so none would outlive his rule. Strike him down, and his summoned retainers crumble with him.' },
  { id: 'halls_1', region: 'halls', title: 'Demonologist’s Last Page', text: 'Past the Underhold, stone runs to obsidian islands over rivers of fire. The Choir went down singing. I never heard them stop. Turn back while you can.' },
  { id: 'halls_2', region: 'halls', title: 'Gaze of the Abyss', text: 'When an Evil Eye begins to glow, step behind a wall—its deathgaze pierces armor as though it were parchment.' },
  { id: 'halls_3', region: 'halls', title: 'The Crown’s Price', text: 'Vaelor coils around the Crown of the Shattered Heart. Claiming it is only half the legend; carrying its light back up to the day is the rest.' },
];

export const SHRINE_META: Record<
  ShrineKind,
  { name: string; icon: string; color: string; costLabel: string; rewardLabel: string; desc: string }
> = {
  blood: {
    name: 'Altar of Blood',
    icon: '🩸',
    color: '#ef4444',
    costLabel: 'Offer 25% Max HP',
    rewardLabel: '+1 Weapon/Armor Upgrade + Shielding & Haste',
    desc: 'An ancient crimson altar demanding vitality in exchange for forged might.',
  },
  spring: {
    name: 'Sanctuary Spring',
    icon: '⛲',
    color: '#38bdf8',
    costLabel: 'Free, once',
    rewardLabel: 'Heals everyone within 3 tiles (40% HP) and washes off poison',
    desc: 'Clear water wells up in a quiet chapel. Gather round before you drink: it will not fill again.',
  },
  greed: {
    name: 'Altar of Greed',
    icon: '💰',
    color: '#facc15',
    costLabel: 'Offer gold',
    rewardLabel: 'Guaranteed Identified Ring, Wand, or Scroll of Upgrade',
    desc: 'A gilded shrine that transmutes dungeon gold into rare relics.',
  },
  fate: {
    name: 'Altar of Fate',
    icon: '🎲',
    color: '#a855f7',
    costLabel: 'Free Gamble (High Risk)',
    rewardLabel: '60% Full Heal + Blessing (+1 STR or Upgrade) · 40% Hex & Ambush',
    desc: 'A swirling obsidian altar where fortune favors the bold… or punishes them.',
  },
  omen: {
    name: 'Altar of the Pale Flame',
    icon: '🕯️',
    color: '#38bdf8',
    costLabel: 'Offer 90 Torch Oil',
    rewardLabel: 'Haste (10t) + Barkskin (12t) + Shielding, but Vulnerable (4t)',
    desc: 'A cold brazier that trades your torchlight for a fleeting, reckless surge of speed and wards.',
  },
  mirror: {
    name: 'Mirror of Unmaking',
    icon: '🪞',
    color: '#e2e8f0',
    costLabel: 'Once per expedition',
    rewardLabel: 'Refund and reallocate all spent talent points',
    desc: 'A silvered glass that unravels past choices, returning every talent point to be forged anew.',
  },
};

/** Bargain copy for the optional risk-and-reward rooms, shown before the seal is broken. */
export const CHALLENGE_ROOM_META: Record<
  'cursed_vault' | 'timed_arena' | 'elite_sanctum',
  { name: string; icon: string; color: string; risk: string; reward: string; desc: string }
> = {
  elite_sanctum: {
    name: "Champion's Seal",
    icon: '🛡️',
    color: '#f59e0b',
    risk: 'Duel one champion. The seal closes behind you until it falls (stairs or teleport still work).',
    reward: 'An identified, upgraded weapon or armor, shown below.',
    desc: 'Rune-light bars the doorway. Beyond it, a champion waits on a pedestal.',
  },
  cursed_vault: {
    name: 'Cursed Vault',
    icon: '💀',
    color: '#a855f7',
    risk: 'Stepping on the pedestal makes you Vulnerable for 8 turns and summons up to 2 guardians nearby.',
    reward: 'An upgraded (+2) ring, wand or weapon on the pedestal.',
    desc: 'A relic glows inside a sealed chamber. Whispers warn of its curse.',
  },
  timed_arena: {
    name: 'Timed Arena',
    icon: '⚔️',
    color: '#ef4444',
    risk: 'Stepping on the pedestal summons 2 enemies. Survive for 12 turns.',
    reward: 'A Golden Chest: Scroll of Upgrade, a +2 ring or wand, and 120 gold.',
    desc: 'An arena floor scored with old blood. The seal hums, waiting for a challenger.',
  },
};

/** One-line special-attack tells for elite affixes, used in bargain prompts. */
export const ELITE_AFFIX_TELL: Record<EliteAffix, string> = {
  vampiric: 'Vampiric: heals itself with each hit it lands.',
  explosive: 'Explosive: blows up in a fiery 3×3 blast when it dies. A ranged finishing blow is safest.',
  swift: 'Swift: moves and strikes much faster than normal.',
  shielded: 'Shielded: starts behind a damage-absorbing barrier.',
  regenerating: 'Regenerating: mends itself every turn. Fire or corrosion stops the regrowth.',
  blinking: 'Phase-Shifting: teleports away after taking a melee hit unless rooted.',
  coordinated: 'Commander: rallies nearby allies until it falls.',
  summoner: 'Brood-Caller: calls a weak minion when it drops below half health.',
  shadow_bound: 'Shadow-Bound: thrives in darkness, but falters under a Bright torch.',
  volatile: 'Volatile: leaks sparks when struck and explodes on death. Finish it from range.',
  mirror_carapace: 'Mirror-Carapace: reflects ranged & magic hits until staggered.',
  echo: 'Echoing: repeats your last action one turn late.',
  blood_scent: 'Blood-Scent: frenzies when you are bleeding or below 60% HP.',
};

/** Pick a Champion's Seal reward: an identified, never-cursed weapon or armor scaled to the depth. */
export function rollChampionReward(depth: number, pick: <T>(arr: readonly T[]) => T, id: string): Item {
  const tier = Math.max(2, Math.min(5, Math.ceil(depth / 5) + 1));
  const pool = Object.values(ITEM_TEMPLATES).filter(
    (t) => (t.category === 'weapon' || t.category === 'armor') && !t.alwaysIdentified && !t.exotic && t.tier === tier
  );
  const fallback = Object.values(ITEM_TEMPLATES).filter(
    (t) => (t.category === 'weapon' || t.category === 'armor') && !t.alwaysIdentified && !t.exotic
  );
  const tpl = pick(pool.length > 0 ? pool : fallback);
  return createItemFromTemplate(tpl.templateId, id, {
    level: depth >= 10 ? 2 : 1,
    identified: true,
    cursed: false,
  });
}

export function applyEliteAffix(enemy: Enemy, affix: EliteAffix): Enemy {
  const meta = ELITE_AFFIX_META[affix];
  enemy.isElite = true;
  enemy.eliteAffix = affix;
  enemy.name = `${meta.label} ${enemy.name}`;
  enemy.maxHp = Math.round(enemy.maxHp * 1.22);
  enemy.hp = enemy.maxHp;
  enemy.minDmg = Math.max(1, Math.round(enemy.minDmg * 1.1));
  enemy.maxDmg = Math.round(enemy.maxDmg * 1.14);
  enemy.exp = Math.round(enemy.exp * 2);
  enemy.scale = Math.max(enemy.scale, 1.0) * 1.12;
  enemy.accentColor = meta.color;
  enemy.description = `${enemy.description} [Elite: ${meta.desc}]`;
  if (affix === 'swift') {
    enemy.moveSpeed = +(enemy.moveSpeed * 1.45).toFixed(2);
    enemy.attackDelay = +(enemy.attackDelay * 0.8).toFixed(2);
  } else if (affix === 'shielded') {
    const sh = Math.max(6, Math.round(enemy.maxHp * 0.55));
    enemy.shield = sh;
    enemy.maxShield = sh;
  }
  return enemy;
}

export function createScaledMimic(
  id: string,
  x: number,
  y: number,
  depth: number,
  difficulty: 'normal' | 'hard' = 'normal'
): Enemy {
  const mimic = createEnemyFromTemplate('mimic', id, x, y, difficulty);
  const scaleHp = 12 + depth * 6;
  mimic.maxHp = Math.round(scaleHp * FOE_HEALTH[difficulty]);
  mimic.hp = mimic.maxHp;
  mimic.attackSkill = 8 + depth * 2;
  mimic.defenseSkill = 4 + depth;
  mimic.minDmg = Math.max(2, Math.round(1 + depth * 0.85));
  mimic.maxDmg = Math.max(5, Math.round(4 + depth * 1.65));
  mimic.dr = Math.floor(depth / 3);
  mimic.exp = 4 + depth * 2;
  mimic.aiState = 'hunting';
  mimic.alerted = true;
  return mimic;
}

export function generateAliases(rng: SeededRNG): {
  potionAliases: Record<string, { color: string; label: string }>;
  scrollAliases: Record<string, { rune: string; label: string }>;
} {
  const potionIds = Object.values(ITEM_TEMPLATES)
    .filter((t) => t.category === 'potion' && !t.exotic)
    .map((t) => t.templateId);
  const scrollIds = Object.values(ITEM_TEMPLATES)
    .filter((t) => t.category === 'scroll' && !t.exotic)
    .map((t) => t.templateId);

  const colors = rng.shuffle([...POTION_COLORS]);
  const runes = rng.shuffle([...SCROLL_RUNES]);

  const potionAliases: Record<string, { color: string; label: string }> = {};
  potionIds.forEach((id, idx) => {
    potionAliases[id] = colors[idx % colors.length];
  });

  const scrollAliases: Record<string, { rune: string; label: string }> = {};
  scrollIds.forEach((id, idx) => {
    scrollAliases[id] = runes[idx % runes.length];
  });

  // which exotic look goes with which: turned by the shuffle above, so no extra draw moves the rest of the run
  const later = (cat: ItemCategory) => Object.values(ITEM_TEMPLATES).filter((t) => t.exotic && t.category === cat);
  later('potion').forEach((t, i) => {
    potionAliases[t.templateId] = EXOTIC_COLORS[(i + colors[0].label.length) % EXOTIC_COLORS.length];
  });
  later('scroll').forEach((t, i) => {
    scrollAliases[t.templateId] = EXOTIC_RUNES[(i + POTION_COLORS.indexOf(colors[1])) % EXOTIC_RUNES.length];
  });

  return { potionAliases, scrollAliases };
}

export function getItemStrengthReq(item: Item): number {
  if (!item.strReq) return 0;
  // classic strength reduction milestones at +1, +3, +6, +10...
  let reduction = 0;
  if (item.level >= 1) reduction++;
  if (item.level >= 3) reduction++;
  if (item.level >= 6) reduction++;
  if (item.level >= 10) reduction++;
  return Math.max(8, item.strReq - reduction);
}

export function getWeaponDamageRange(item: Item): { min: number; max: number } {
  const tier = item.tier ?? 1;
  const min = (item.minDmg ?? 1) + item.level;
  const max = (item.maxDmg ?? 6) + item.level * (tier + 1);
  return { min, max };
}

/** Armour traits (#2585 item 7): two armours per tier play differently. */
export type ArmorTrait = 'lightfoot' | 'evasive' | 'braced' | 'thorns' | 'fireproof';
/** Light armours trade raw protection for a trick; heavy (braced) ones block steadily. */
export const ARMOR_TRAITS: Record<string, ArmorTrait> = {
  hide_wraps: 'thorns',
  leather_armor: 'lightfoot',
  studded_jack: 'thorns',
  mail_armor: 'braced',
  brigandine: 'evasive',
  scale_armor: 'braced',
  lamellar_coat: 'fireproof',
  plate_armor: 'braced',
  thornplate: 'thorns',
};
export const ARMOR_TRAIT_INFO: Record<ArmorTrait, { icon: string; label: string; text: string }> = {
  lightfoot: { icon: '🪶', label: 'Light-footed', text: 'your steps make no noise' },
  evasive: { icon: '💨', label: 'Evasive', text: '+1 evasion for each open tile around you' },
  braced: { icon: '🧱', label: 'Heavy', text: 'blocks a steadier amount every hit' },
  thorns: { icon: '🌵', label: 'Thorns', text: 'melee attackers may snag themselves and bleed' },
  fireproof: { icon: '🔥', label: 'Fireproof', text: 'fire and lava never set you burning; lava hurts half as much' },
};
export function getArmorTrait(item: Item | null | undefined): ArmorTrait | undefined {
  return item && item.category === 'armor' ? ARMOR_TRAITS[item.templateId] : undefined;
}

export function getArmorDrRange(item: Item): { min: number; max: number } {
  const tier = item.tier ?? 1;
  // braced: steadier, not stronger: the range narrows from both ends, so the average block is unchanged
  const brace = getArmorTrait(item) === 'braced' ? Math.floor(tier / 2) : 0;
  const min = (item.minDr ?? 0) + item.level + brace;
  const max = (item.maxDr ?? 2) + item.level * tier - brace;
  return { min, max };
}
