/**
 * Biomes: everything that makes one region of the descent different from another, in one record each.
 *
 * Systems read the part they need (floor size, archetype odds, who lives there, how the dark wears on you, which floor
 * plans and which signature mechanic it has) instead of asking which region they are in. The older names for these
 * tables (REGION_PROFILE, REGION_DARK, regionSpawnTable ...) are views of this one. Names and colours are in content.ts
 * REGION_META; what a region looks like is in render/biomeLook.ts; neither is ever read by a rule.
 *
 *   to add a region   write its record here, a plan or two in floorPlans.ts and its look in render/biomeLook.ts
 *   to add a mechanic regionMechanics.ts, one entry in MECHANICS
 *
 * Data only: types aside, this file imports the tile list and nothing else, so any module can use it.
 */
import { TileType, type EnemyKind, type RegionId } from './types';

export interface RegionProfile {
  /** Display name used in flavour text. */
  name: string;
  grandHall: number;
  cavern: number;
  collapsed: number;
  dark: number;
  flooded: number;
  cells: number;
  crypt: number;
  armory: number;
  nest: number;
  ritual: number;
  sanctuary: number;
  shortcuts: [number, number];
  alcoves: [number, number];
  ambush: number;
  rivals: number;
  explorer: number;
  cursedChest: number;
  /** The clue a hero sees when an ambush room first comes into view. */
  ambushClue: string;
  nestKinds: EnemyKind[];
  ambushKinds: EnemyKind[];
}

export interface DarkProfile {
  drain: number;
  mend: number;
  hollow: number;
  /** Said once, the first time the dark starts to bite in this region. */
  line: string;
}

/** Ways of laying out a whole floor (floorPlans.ts). 'classic' is the open scatter of rooms every region used to have. */
export type PlanId = 'classic' | 'canal' | 'basin' | 'cellblock' | 'rotunda' | 'warren' | 'mine' | 'avenue' | 'court' | 'causeway' | 'span';

/** Outlines a plain room can take on a planned floor. */
export type ShapeId = 'box' | 'round' | 'cut' | 'cross' | 'tee' | 'blob';

export type MechanicId = 'current' | 'gate' | 'resonance' | 'watcher' | 'vent';

export interface Biome {
  id: RegionId;
  /** Floor width and height for one hero, by floor of the region (1..5). Parties get more. */
  size: (local: number) => number;
  /** Rooms aimed for on its first floor, less one. */
  rooms: number;
  /** Smallest and largest side of an ordinary room. */
  roomDim: [number, number];
  plans: { item: PlanId; weight: number }[];
  shapes: Partial<Record<ShapeId, number>>;
  /** How passages run between rooms on a planned floor. */
  tunnels: 'straight' | 'winding';
  mechanic: { id: MechanicId; icon: string; name: string; rule: string };
  /** The floor before the next region: what already shows of it. Absent in the last region. */
  border?: { to: RegionId; title: string; flavor: string; prop: TileType; sign: string };
  archetypes: RegionProfile;
  foes: (localDepth: number) => { item: EnemyKind; weight: number }[];
  /** Gear lying about, and gear put away in stashes and armories. */
  groundGear: string[];
  stashGear: string[];
  dark: DarkProfile;
  /** How far a carried torch settles the mind here. */
  torchSteadies: number;
  /** Passages that draw wind (wind.ts). */
  windy: boolean;
}

export const BIOMES: Record<RegionId, Biome> = {
  sewers: {
    id: 'sewers',
    size: (local) => (local <= 2 ? 38 : 40),
    rooms: 9,
    roomDim: [4, 8],
    plans: [{ item: 'canal', weight: 5 }, { item: 'basin', weight: 3 }, { item: 'classic', weight: 2 }],
    shapes: { round: 4, box: 3, cut: 2, cross: 1 },
    tunnels: 'straight',
    mechanic: { id: 'current', icon: '🌊', name: 'Running water', rule: 'Whoever stands still in the current is carried a step downstream, and a shove into it goes further. Crabs, slimes and lurkers hold their ground. Ice stops it.' },
    border: { to: 'prison', title: 'Cistern–Gaol Border', flavor: 'The channel runs dry against iron grates. Someone has cut a number into every stone from here on.', prop: TileType.IronBars, sign: 'Tally marks begin on the walls here, in fives. The water behind you has gone quiet.' },
    archetypes: {
      name: 'Sunken Cisterns',
      grandHall: 0.45,
      cavern: 0.08,
      collapsed: 0.12,
      dark: 0.08,
      flooded: 0.45,
      cells: 0,
      crypt: 0,
      armory: 0.15,
      nest: 0.4,
      ritual: 0.05,
      sanctuary: 0.3,
      shortcuts: [1, 2],
      alcoves: [1, 2],
      ambush: 0.3,
      rivals: 0.15,
      explorer: 0.4,
      cursedChest: 0.1,
      ambushClue: 'Fresh gnaw-marks and a sour musk: something nests in that chamber.',
      nestKinds: ['rat', 'rat', 'albino_rat'],
      ambushKinds: ['rat', 'gnoll', 'crab'],
    },
    foes: (localDepth) =>
    localDepth === 1
      ? [{ item: 'rat', weight: 10 }, { item: 'albino_rat', weight: 1 }, { item: 'scavenger', weight: 1 }]
      : localDepth === 2
        ? [{ item: 'rat', weight: 5 }, { item: 'albino_rat', weight: 1 }, { item: 'gnoll', weight: 5 }, { item: 'scavenger', weight: 1 }, { item: 'crab', weight: 1 }, { item: 'cultist_acolyte', weight: 1 }]
        : localDepth === 3
          ? [{ item: 'rat', weight: 2 }, { item: 'gnoll', weight: 5 }, { item: 'crab', weight: 3 }, { item: 'swarm', weight: 2 }, { item: 'fetid_rat', weight: 1 }, { item: 'silt_lurker', weight: 2 }, { item: 'bog_chanter', weight: 1 }, { item: 'scavenger', weight: 1 }, { item: 'cultist_acolyte', weight: 1 }]
          : [{ item: 'gnoll', weight: 3 }, { item: 'crab', weight: 5 }, { item: 'swarm', weight: 3 }, { item: 'slime', weight: 4 }, { item: 'silt_lurker', weight: 3 }, { item: 'bog_chanter', weight: 2 }, { item: 'scavenger', weight: 1 }, { item: 'cultist_acolyte', weight: 1 }],
    groundGear: ['dagger', 'hand_axe', 'leather_armor', 'hide_wraps', 'spear'],
    stashGear: ['dagger', 'hand_axe', 'spear', 'leather_armor', 'hide_wraps'],
    dark: { drain: 0.7, mend: 1, hollow: 0.6, line: 'The water goes on dripping where you cannot see it.' },
    torchSteadies: 100,
    windy: true,
  },
  prison: {
    id: 'prison',
    size: () => 40,
    rooms: 10,
    roomDim: [4, 8],
    plans: [{ item: 'cellblock', weight: 5 }, { item: 'rotunda', weight: 3 }, { item: 'classic', weight: 2 }],
    shapes: { box: 6, tee: 2, cut: 1 },
    tunnels: 'straight',
    mechanic: { id: 'gate', icon: '⛓️', name: 'Drop gates', rule: 'Turn the winch and the gate falls: bars you can see and shoot through, but not walk through. It climbs back by itself. Hands raise it sooner and brutes break it; beasts cannot pass at all.' },
    border: { to: 'caves', title: 'Gaol–Warren Border', flavor: 'The cell wall has split, and something pale and faceted is growing out of the crack.', prop: TileType.Crystal, sign: 'Somebody dug out of the last cell with a spoon. The tunnel goes on a long way after the scratches stop.' },
    archetypes: {
      name: 'Iron Gaol',
      grandHall: 0.55,
      cavern: 0.04,
      collapsed: 0.18,
      dark: 0.15,
      flooded: 0.1,
      cells: 0.55,
      crypt: 0.1,
      armory: 0.4,
      nest: 0.1,
      ritual: 0.12,
      sanctuary: 0.3,
      shortcuts: [1, 2],
      alcoves: [1, 2],
      ambush: 0.45,
      rivals: 0.3,
      explorer: 0.4,
      cursedChest: 0.2,
      ambushClue: 'Chains rattle somewhere in the cells ahead, though nothing moves.',
      nestKinds: ['skeleton', 'thief'],
      ambushKinds: ['skeleton', 'skeleton', 'prison_guard'],
    },
    foes: (localDepth) => [
      { item: 'skeleton', weight: 5 },
      { item: 'thief', weight: 4 },
      { item: 'spark_automaton', weight: 3 },
      { item: 'prison_guard', weight: localDepth >= 2 ? 4 : 1 },
      { item: 'gaol_bulwark', weight: localDepth >= 2 ? 3 : 1 },
      { item: 'chain_binder', weight: localDepth >= 3 ? 3 : 0 },
      { item: 'bell_ringer', weight: localDepth >= 2 ? 2 : 0 },
      { item: 'clockwork_repairer', weight: localDepth >= 2 ? 2 : 0 },
      { item: 'necromancer', weight: localDepth >= 3 ? 2 : 0 },
      { item: 'scavenger', weight: 1 },
    ],
    groundGear: ['hand_axe', 'spear', 'dirk', 'leather_armor', 'studded_jack', 'mail_armor', 'brigandine', 'sword', 'mace'],
    stashGear: ['hand_axe', 'spear', 'sword', 'mace', 'studded_jack', 'mail_armor'],
    dark: { drain: 0.9, mend: 1, hollow: 0.9, line: 'Without a light, every cell might have someone in it.' },
    torchSteadies: 90,
    windy: false,
  },
  caves: {
    id: 'caves',
    size: () => 42,
    rooms: 11,
    roomDim: [4, 9],
    plans: [{ item: 'warren', weight: 5 }, { item: 'mine', weight: 3 }, { item: 'classic', weight: 2 }],
    shapes: { blob: 7, round: 2 },
    tunnels: 'winding',
    mechanic: { id: 'resonance', icon: '💎', name: 'Waking crystal', rule: 'A Bright torch beside a crystal, or a spark near it, wakes it, and it wakes the next. For a while they light the cavern: company of a sort, and no friend to whatever hides from light. They show you off just as well.' },
    border: { to: 'metropolis', title: 'Warren–Underhold Border', flavor: 'Raw rock gives way to dressed stone, trimmed in brass, set by someone who was in no hurry.', prop: TileType.Pillar, sign: 'The tunnel has a kerb. Then a gutter. Then, set in the rock with great care, a street name.' },
    archetypes: {
      name: 'Crystal Warren',
      grandHall: 0.35,
      cavern: 0.7,
      collapsed: 0.25,
      dark: 0.2,
      flooded: 0.2,
      cells: 0,
      crypt: 0.05,
      armory: 0.1,
      nest: 0.55,
      ritual: 0.15,
      sanctuary: 0.35,
      shortcuts: [1, 3],
      alcoves: [1, 3],
      ambush: 0.45,
      rivals: 0.25,
      explorer: 0.45,
      cursedChest: 0.2,
      ambushClue: 'Webbing and cracked bones line the cavern mouth. It is too quiet.',
      nestKinds: ['bat', 'bat', 'spinner'],
      ambushKinds: ['bat', 'brute', 'spinner'],
    },
    foes: (localDepth) => [
      { item: 'bat', weight: 5 },
      { item: 'brute', weight: 4 },
      { item: 'shaman', weight: 4 },
      { item: 'spinner', weight: localDepth >= 2 ? 4 : 1 },
      { item: 'shard_caller', weight: localDepth >= 2 ? 3 : 1 },
      { item: 'chain_binder', weight: 1 },
      { item: 'clockwork_repairer', weight: localDepth >= 2 ? 1 : 0 },
      { item: 'scavenger', weight: 1 },
    ],
    groundGear: ['sword', 'mace', 'sai', 'longsword', 'runic_blade', 'mail_armor', 'brigandine', 'scale_armor', 'lamellar_coat'],
    stashGear: ['sword', 'mace', 'longsword', 'sai', 'mail_armor', 'scale_armor'],
    dark: { drain: 0.85, mend: 1, hollow: 0.8, line: 'The crystal shows you the walls. It does not keep you company.' },
    torchSteadies: 85,
    windy: true,
  },
  metropolis: {
    id: 'metropolis',
    size: () => 42,
    rooms: 11,
    roomDim: [5, 9],
    plans: [{ item: 'avenue', weight: 5 }, { item: 'court', weight: 3 }, { item: 'classic', weight: 2 }],
    shapes: { box: 5, cross: 3, round: 1 },
    tunnels: 'straight',
    mechanic: { id: 'watcher', icon: '👁️', name: "The Court's watchers", rule: 'A gilded statue stares down a line of floor. Carry a flame across it and the bell calls whoever is near. Go dark, go unseen, block the line or go round.' },
    border: { to: 'halls', title: 'Underhold–Sanctum Border', flavor: 'The marble is cracked across, and warm ash sifts up through the cracks instead of down.', prop: TileType.Embers, sign: 'The gilding has run down the walls here and set in drops, all of them hanging sideways, toward the stairs.' },
    archetypes: {
      name: 'Gilded Underhold',
      grandHall: 0.7,
      cavern: 0.05,
      collapsed: 0.2,
      dark: 0.3,
      flooded: 0.05,
      cells: 0.05,
      crypt: 0.5,
      armory: 0.35,
      nest: 0.15,
      ritual: 0.35,
      sanctuary: 0.35,
      shortcuts: [1, 3],
      alcoves: [1, 2],
      ambush: 0.4,
      rivals: 0.3,
      explorer: 0.35,
      cursedChest: 0.35,
      ambushClue: 'Burial niches gape open ahead, and the dust on the floor is disturbed.',
      nestKinds: ['dwarf_ghoul', 'dwarf_ghoul'],
      ambushKinds: ['dwarf_ghoul', 'dwarf_ghoul', 'monk_enemy'],
    },
    foes: (localDepth) => [
      { item: 'dwarf_ghoul', weight: 5 },
      { item: 'dwarf_warlock', weight: 4 },
      { item: 'monk_enemy', weight: 4 },
      { item: 'golem', weight: localDepth >= 2 ? 3 : 1 },
      { item: 'gilded_chaplain', weight: localDepth >= 2 ? 3 : 1 },
      { item: 'gaol_bulwark', weight: 1 },
      { item: 'necromancer', weight: localDepth >= 2 ? 2 : 0 },
      { item: 'clockwork_repairer', weight: 1 },
      // two of the Halls' own come up to meet the hero a floor early, so floor 21 isn't six strangers at once
      { item: 'cinder_herald', weight: localDepth >= 4 ? 2 : 0 },
      { item: 'succubus', weight: localDepth >= 4 ? 2 : 0 },
    ],
    groundGear: ['longsword', 'runic_blade', 'greatsword', 'war_hammer', 'scale_armor', 'lamellar_coat', 'plate_armor', 'thornplate'],
    stashGear: ['longsword', 'runic_blade', 'war_hammer', 'scale_armor', 'lamellar_coat'],
    dark: { drain: 1, mend: 0.95, hollow: 1.1, line: 'A city this size should not be this quiet.' },
    torchSteadies: 80,
    windy: false,
  },
  halls: {
    id: 'halls',
    size: () => 44,
    rooms: 11,
    roomDim: [4, 8],
    plans: [{ item: 'causeway', weight: 5 }, { item: 'span', weight: 4 }, { item: 'classic', weight: 1 }],
    shapes: { round: 3, cross: 3, cut: 2, box: 1 },
    tunnels: 'straight',
    mechanic: { id: 'vent', icon: '🔥', name: 'Breathing stone', rule: 'Cracks in the floor glow for two turns, then breathe fire for one. They keep time, and only as you do. Frost chokes one off. What lives here walks through it; most things do not.' },
    archetypes: {
      name: 'Ashen Sanctum',
      grandHall: 0.6,
      cavern: 0.15,
      collapsed: 0.3,
      dark: 0.45,
      flooded: 0,
      cells: 0,
      crypt: 0.3,
      armory: 0.2,
      nest: 0.2,
      ritual: 0.5,
      sanctuary: 0.4,
      shortcuts: [2, 3],
      alcoves: [1, 3],
      ambush: 0.5,
      rivals: 0.3,
      explorer: 0.3,
      cursedChest: 0.4,
      ambushClue: 'The ash on the floor ahead stirs without a draught. Something is waiting.',
      nestKinds: ['succubus', 'scorpio'],
      ambushKinds: ['succubus', 'scorpio', 'shade_duelist'],
    },
    foes: (localDepth) => [
      // ...and the first floor of the Halls still has some of the City in it, while the two that kill from afar are rare
      { item: 'monk_enemy', weight: localDepth === 1 ? 3 : 0 },
      { item: 'dwarf_ghoul', weight: localDepth === 1 ? 3 : 0 },
      { item: 'succubus', weight: 4 },
      { item: 'evil_eye', weight: localDepth === 1 ? 1 : 3 },
      { item: 'scorpio', weight: localDepth === 1 ? 1 : 3 },
      // Halls natives (polish plan phase 4); burning fists now roam the halls too, not just the boss arena
      { item: 'cinder_herald', weight: 3 },
      { item: 'shade_duelist', weight: localDepth >= 2 ? 3 : 1 },
      { item: 'brimstone_warden', weight: localDepth >= 2 ? 2 : 1 },
      { item: 'burning_fist', weight: localDepth >= 3 ? 2 : 0 },
      { item: 'cultist_acolyte', weight: 1 },
      // rare deeper variants of earlier roles (scaled up below)
      { item: 'gaol_bulwark', weight: 1 },
      { item: 'gilded_chaplain', weight: 1 },
      { item: 'shard_caller', weight: 1 },
    ],
    groundGear: ['longsword', 'runic_blade', 'greatsword', 'war_hammer', 'scale_armor', 'lamellar_coat', 'plate_armor', 'thornplate'],
    stashGear: ['greatsword', 'war_hammer', 'runic_blade', 'plate_armor', 'thornplate'],
    dark: { drain: 1.15, mend: 0.85, hollow: 1.3, line: 'The dark here is older than the halls. It leans in.' },
    torchSteadies: 75,
    windy: false,
  },
};

export const REGION_IDS = Object.keys(BIOMES) as RegionId[];

/** One part of every biome, by region. */
export function byRegion<T>(part: (b: Biome) => T): Record<RegionId, T> {
  return Object.fromEntries(REGION_IDS.map((r) => [r, part(BIOMES[r])])) as Record<RegionId, T>;
}
