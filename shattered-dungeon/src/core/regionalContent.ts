import type { HeroClass, RegionId } from './types';

export interface RegionalEncounterDef {
  id: string;
  region: RegionId;
  name: string;
  kind: 'room' | 'miniboss';
  riskSummary: string;
  rewardSummary: string;
  loreSnippet: string;
}

export interface RegionalRelicDef {
  id: string;
  region: RegionId;
  name: string;
  effect: string;
  tradeoff: string;
  classReadings: Partial<Record<HeroClass, string>>;
}

export interface CampfireRecipeDef {
  id: string;
  region: RegionId;
  name: string;
  author: string;
  effect: string;
}

/** Stage 5: Authored regional side rooms and optional minibosses (#2641-#2679). */
export const REGIONAL_ENCOUNTERS: RegionalEncounterDef[] = [
  {
    id: 'floodmark_archive',
    region: 'sewers',
    name: 'Floodmark Archive',
    kind: 'room',
    riskSummary: 'Rising water tiles slow movement near the brass gauge.',
    rewardSummary: 'Recovered sewer chart and waterproof supply cache.',
    loreSnippet: 'Waterline marks etched into the stone track three decades of rising tides.',
  },
  {
    id: 'drowned_bellkeeper',
    region: 'sewers',
    name: 'The Drowned Bellkeeper',
    kind: 'miniboss',
    riskSummary: 'Optional miniboss in a sunken belfry with shockwave chimes.',
    rewardSummary: 'Bell rope charm and guaranteed tier-2 equipment.',
    loreSnippet: 'Once rang the flood warning; still tolls for anyone who disturbs the cistern.',
  },
  {
    id: 'contraband_kitchen',
    region: 'prison',
    name: 'Contraband Kitchen',
    kind: 'room',
    riskSummary: 'Guarded by patrolling wardens near the concealed oven.',
    rewardSummary: 'Prisoner-made tools and a regional ration recipe.',
    loreSnippet: 'A false hearthstone hides spice tins and sharpened spoons.',
  },
  {
    id: 'the_redactor',
    region: 'prison',
    name: 'The Redactor',
    kind: 'miniboss',
    riskSummary: 'Optional miniboss guarding the damp intake records.',
    rewardSummary: 'Uncensored intake ledger and enchanted weapon upgrade.',
    loreSnippet: 'Strikes out names from the register with a heavy iron stamp.',
  },
  {
    id: 'abandoned_assay_lab',
    region: 'caves',
    name: 'Abandoned Assay Lab',
    kind: 'room',
    riskSummary: 'Unstable crystal dust ignites if struck by fire.',
    rewardSummary: 'Matched mineral sample yields high-grade upgrade ore.',
    loreSnippet: 'Labeled mineral trays sit beside a master crystal specimen.',
  },
  {
    id: 'geode_choir',
    region: 'caves',
    name: 'The Geode Choir',
    kind: 'miniboss',
    riskSummary: 'Three crystal creatures harmonizing around a central spire.',
    rewardSummary: 'Resonant crystal shard and arcane dust.',
    loreSnippet: 'Their hum vibrates through the bedrock before you open the chamber.',
  },
  {
    id: 'clockmakers_quarter',
    region: 'metropolis',
    name: "The Clockmakers' Quarter",
    kind: 'room',
    riskSummary: 'Winding a stopped clock alerts nearby automatons.',
    rewardSummary: 'Recorded civic chime and precision gear.',
    loreSnippet: 'Every pendulum stopped at the exact minute the upper gates sealed.',
  },
  {
    id: 'tax_hound',
    region: 'metropolis',
    name: 'The Tax Hound',
    kind: 'miniboss',
    riskSummary: 'Wakes immediately if coins are lifted from its brass scale.',
    rewardSummary: 'Rare mint misstrike and heavy treasury purse.',
    loreSnippet: 'Built to weigh tribute to the grain; forgives no shortfall.',
  },
  {
    id: 'ash_pilgrim_shelter',
    region: 'halls',
    name: 'Ash Pilgrim Shelter',
    kind: 'room',
    riskSummary: 'Brazier embers attract wandering hall sentinels.',
    rewardSummary: 'Handwritten route notes and a safe rest.',
    loreSnippet: 'Discarded boots line the wall beside a brazier still warm with ash.',
  },
  {
    id: 'ash_cartographer',
    region: 'halls',
    name: 'The Ash Cartographer',
    kind: 'miniboss',
    riskSummary: 'Rival explorer defending a survey cairn.',
    rewardSummary: 'Marked halls chart revealing hidden rooms.',
    loreSnippet: 'Refuses to surrender the last accurate map of the descent.',
  },
];

/** Stage 5 & 6: Signature regional relics with class-specific readings (#2666-#2674, #2686). */
export const REGIONAL_RELICS: RegionalRelicDef[] = [
  {
    id: 'drain_lantern',
    region: 'sewers',
    name: 'Drain Lantern',
    effect: 'Seals shut in water and flares brightly when stepping onto dry ground.',
    tradeoff: 'Dimmer than a torch while wading through flooded tiles.',
    classReadings: {
      warrior: 'Heavy brass casing—built to survive a fall down a shaft.',
      mage: 'The oil wick is treated with faint phosphor runes.',
      rogue: 'A shuttered hood lets you kill the beam in a heartbeat.',
      huntress: 'The warm flare reveals wet tracks along stone walls.',
    },
  },
  {
    id: 'turnkey_buckler',
    region: 'prison',
    name: 'Turnkey Buckler',
    effect: 'Forged from a cell lock plate; grants bonus block against melee.',
    tradeoff: 'Jangling decorative keys slightly reduce stealth.',
    classReadings: {
      warrior: 'Quarter-inch prison iron—nothing bends this easily.',
      mage: 'Ward scratches along the rim once damped cell-block magic.',
      rogue: 'Every key on the ring is filed flat; the maker had a sense of humor.',
      huntress: 'Balanced for close corridors rather than open ground.',
    },
  },
  {
    id: 'porcelain_insulator',
    region: 'caves',
    name: 'Porcelain Insulator',
    effect: 'Absorbs one electrical hit per floor before cracking.',
    tradeoff: 'Occupies a trinket slot and offers no physical armor.',
    classReadings: {
      warrior: 'Stamped with the Colossus Workshop foundry mark.',
      mage: 'Glazed ceramic channels stray lightning harmlessly into the floor.',
      rogue: 'Fragile, but worth its weight when dodging arc traps.',
      huntress: 'Light enough to carry without slowing a draw.',
    },
  },
  {
    id: 'mirrorcloth_mantle',
    region: 'metropolis',
    name: 'Mirrorcloth Mantle',
    effect: 'Reflects a portion of ranged magical bolts.',
    tradeoff: 'Less protection against heavy blunt strikes.',
    classReadings: {
      warrior: 'Too fine for frontline brawls, yet tough against casters.',
      mage: 'Woven from imported conservatory daylight-mirror threads.',
      rogue: 'Catches torchlight if you move carelessly, but deflects beams.',
      huntress: 'Shimmers like frost; keeps archers guessing your exact stance.',
    },
  },
  {
    id: 'pilgrims_ember_box',
    region: 'halls',
    name: "Pilgrim's Ember Box",
    effect: 'Carries a single brazier ember to relight extinguished shelters.',
    tradeoff: 'Single charge until refilled at a lit brazier.',
    classReadings: {
      warrior: 'A soldier’s hand-warmer adapted for the deep dark.',
      mage: 'Holds a self-sustaining spark of old surface fire.',
      rogue: 'Sealed tight so no glow leaks through the seams.',
      huntress: 'Smells of cedar and dried resin from the upper hills.',
    },
  },
];

/** Stage 6: Regional campfire recipes (#2687). */
export const CAMPFIRE_RECIPES: CampfireRecipeDef[] = [
  { id: 'cistern_broth', region: 'sewers', name: 'Cistern Broth', author: 'Watchman Corin', effect: 'Restores a little health and cures poison.' },
  { id: 'hearth_hardtack', region: 'prison', name: 'Hearth Hardtack', author: 'Cellblock Baker', effect: 'Compact ration that grants brief armor.' },
  { id: 'miners_stew', region: 'caves', name: "Miner's Stew", author: 'Foreman Bera', effect: 'Hearty meal that boosts stamina recovery.' },
  { id: 'conservatory_tea', region: 'metropolis', name: 'Conservatory Tea', author: 'Head Gardener Lin', effect: 'Clears fatigue and restores wand charge.' },
  { id: 'ash_flatbread', region: 'halls', name: 'Ash Flatbread', author: 'Pilgrim Soren', effect: 'Warms the hero and resists chill.' },
];

export function getRegionalEncounters(region: RegionId): RegionalEncounterDef[] {
  return REGIONAL_ENCOUNTERS.filter((e) => e.region === region);
}

export function pickSeededEncounter(region: RegionId, seedHash: number): RegionalEncounterDef {
  const pool = getRegionalEncounters(region);
  return pool[Math.abs(seedHash) % pool.length];
}

/** Stage 6: Surface return epilogue scene (#2690). */
export function buildSurfaceReturnScene(opts: {
  heroClass: HeroClass;
  relicsCollected: string[];
  minibossesDefeated: string[];
}): string {
  const relicNote =
    opts.relicsCollected.length > 0
      ? `You return bearing ${opts.relicsCollected.join(', ')}, proof of the depths below.`
      : 'You emerge empty-handed save for your scars and the memory of the dark.';
  const featNote =
    opts.minibossesDefeated.length > 0
      ? `Word spreads quickly that ${opts.minibossesDefeated.join(' and ')} no longer haunt the passages.`
      : 'The deeper wards remain unbroken, waiting for another descent.';
  return `As the ${opts.heroClass} steps into the daylight, ${relicNote} ${featNote}`;
}
