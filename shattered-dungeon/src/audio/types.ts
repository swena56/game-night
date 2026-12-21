import type { RegionId } from '../core/types';

/** Major weapon categories for distinct sonic identities. */
export type WeaponCategory =
  | 'dagger'
  | 'sword'
  | 'greatsword'
  | 'rapier'
  | 'axe'
  | 'hammer'
  | 'mace'
  | 'spear'
  | 'glaive'
  | 'staff'
  | 'bow'
  | 'wand'
  | 'fist'
  | 'natural';

export type WeaponWeight = 'light' | 'medium' | 'heavy';

export type DamageType = 'slashing' | 'piercing' | 'crushing' | 'ranged' | 'magic';

/** Physical target material for material-aware impact synthesis. */
export type TargetMaterial =
  | 'flesh'
  | 'bone'
  | 'leather'
  | 'metal'
  | 'stone'
  | 'ooze'
  | 'spirit'
  | 'chitin'
  | 'barrier'
  | 'wood'
  | 'env'
  | 'shield';

/** Distinct combat outcome feedback categories. */
export type CombatOutcome =
  | 'hit'
  | 'crit'
  | 'miss'
  | 'dodge'
  | 'block'
  | 'parry'
  | 'armor_absorb'
  | 'resistant'
  | 'vulnerable'
  | 'killing_blow'
  | 'graze';

/** Magical elements with dedicated sonic vocabularies. */
export type MagicElement =
  | 'fire'
  | 'ice'
  | 'lightning'
  | 'poison'
  | 'dark'
  | 'holy'
  | 'arcane'
  | 'earth';

export type DungeonBiome = 'small_stone' | 'large_chamber' | 'cavern' | 'lava';

export type AudioBusId =
  | 'playerCombat'
  | 'enemyCombat'
  | 'magic'
  | 'enemyVoice'
  | 'ambience'
  | 'music'
  | 'ui';

export interface CombatLayerMask {
  anticipation: boolean;
  swing: boolean;
  contact: boolean;
  impactBody: boolean;
  materialResponse: boolean;
  resonance: boolean;
  decay: boolean;
}

export const ALL_COMBAT_LAYERS: CombatLayerMask = {
  anticipation: true,
  swing: true,
  contact: true,
  impactBody: true,
  materialResponse: true,
  resonance: true,
  decay: true,
};

export interface CombatSoundOptions {
  weaponCategory?: WeaponCategory;
  damageType?: DamageType;
  weight?: WeaponWeight;
  material?: TargetMaterial;
  outcome?: CombatOutcome;
  /** 0..2 attack intensity (scales body, transient, ducking). */
  intensity?: number;
  crit?: boolean;
  killingBlow?: boolean;
  /** Weapon upgrade level (+0..+10). */
  upgradeLevel?: number;
  /** Item rarity rank 0..5. */
  rarityRank?: number;
  /** Legendary / named weapon signature. */
  isLegendary?: boolean;
  /** Optional elemental enchantment on the weapon. */
  enchant?: MagicElement | string;
  /** Stereo pan -1..1. */
  pan?: number;
  /** Distance in tiles from the listener (0 = point-blank). */
  distance?: number;
  /** True for player-initiated attacks (kept prominent & intelligible). */
  isPlayer?: boolean;
  /** Delay in seconds on the AudioContext clock. */
  delay?: number;
  /** Override pitch variation multiplier (for lab testing). */
  pitchScale?: number;
  /** Override gain variation multiplier (for lab testing). */
  gainScale?: number;
  /** Optional layer mask (defaults to all layers enabled). */
  layers?: Partial<CombatLayerMask>;
  /** Target enemy kind (used for killing blow death vocalization). */
  defenderKind?: string;
}

export interface AudioDiagnostics {
  contextState: AudioContextState | 'uninitialized';
  sampleRate: number;
  activeVoices: number;
  peakDb: number;
  clipCount: number;
  biome: DungeonBiome;
  region: RegionId;
  muted: boolean;
}
