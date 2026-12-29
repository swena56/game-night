/**
 * Living dungeon: what each creature can see, hear and smell, and how it looks for someone it has lost.
 *
 * One table for every kind, read by noise.ts (hearing), awareness.ts (noticing and searching) and ai.ts. A foe never
 * knows more than these senses told it. Kinds not listed get DEFAULT_SENSES.
 */
import { getTile, hasLineOfSight } from './fov';
import { illuminationAt } from './illumination';
import { effectiveStance } from './light';
import { hasStatus } from './status';
import { isLit } from './actions/delve';
import { LIGHT_DRAWN, LIGHT_SHY } from './variety';
import type { DungeonFloor, EnemyKind, Hero, RegionId } from './types';

/**
 * How a creature looks for prey it has lost:
 *   scent     follows the trail of tiles you walked; water washes the trail out
 *   cunning   checks the way you were heading, then the ways out of the room
 *   restless  pokes about near where it last saw you
 *   dull      stands where it last saw you, then gives up
 */
export type Tracking = 'scent' | 'cunning' | 'restless' | 'dull';

export interface Senses {
  /** Multiplies how far a sound carries to it. 0 is deaf. */
  hearing: number;
  /** It picks out a hero in full darkness from this many tiles away (line of sight still needed). */
  darkSight: number;
  tracking: Tracking;
  /** Turns it keeps looking once it reaches the last place it was sure of. */
  patience: number;
}

export const DEFAULT_SENSES: Senses = { hearing: 1, darkSight: 2, tracking: 'restless', patience: 6 };

export const SENSES: Partial<Record<EnemyKind, Partial<Senses>>> = {
  // beasts: sharp ears; hounds and pack thieves follow a trail
  rat: { hearing: 1.25, patience: 5 },
  albino_rat: { hearing: 1.25, patience: 5 },
  fetid_rat: { hearing: 1.25, patience: 5 },
  gnoll: { hearing: 1.25, tracking: 'scent', patience: 8 },
  scavenger: { hearing: 1.25, tracking: 'scent', patience: 6 },
  bat: { hearing: 1.5, darkSight: 5, patience: 4 }, // finds you by echo: the dark is no help
  spinner: { hearing: 1.25, darkSight: 3, patience: 4 }, // feels steps through its web
  silt_lurker: { hearing: 1.25, darkSight: 3, tracking: 'dull', patience: 4 },
  crab: { hearing: 0.75, tracking: 'dull', patience: 3 },
  swarm: { hearing: 0.5, patience: 4 },
  scorpio: { hearing: 0.75, patience: 5 },
  // oozes and the walking dead: dull, but quick to give up as well
  slime: { hearing: 0.5, darkSight: 3, tracking: 'dull', patience: 3 },
  skeleton: { hearing: 0.75, darkSight: 3, tracking: 'dull', patience: 4 },
  dwarf_ghoul: { hearing: 1, darkSight: 4, patience: 6 },
  // constructs: hard of hearing, and they go straight back to their post
  spark_automaton: { hearing: 0.5, tracking: 'dull', patience: 3 },
  golem: { hearing: 0.5, tracking: 'dull', patience: 3 },
  gaol_bulwark: { hearing: 0.75, tracking: 'dull', patience: 5 },
  clockwork_repairer: { hearing: 0.75, tracking: 'dull', patience: 4 },
  // people: they think about where you went
  thief: { hearing: 1.25, tracking: 'cunning', patience: 6 },
  prison_guard: { tracking: 'cunning', patience: 10 },
  chain_binder: { tracking: 'cunning', patience: 8 },
  bell_ringer: { hearing: 1.25, tracking: 'dull', patience: 4 },
  brute: { hearing: 0.75, patience: 6 },
  monk_enemy: { hearing: 1.25, tracking: 'cunning', patience: 8 },
  shade_duelist: { hearing: 1.25, darkSight: 4, tracking: 'cunning', patience: 8 },
  // casters
  bog_chanter: { patience: 5 },
  shaman: { tracking: 'cunning', patience: 6 },
  shard_caller: { patience: 5 },
  dwarf_warlock: { darkSight: 3, tracking: 'cunning', patience: 6 },
  gilded_chaplain: { tracking: 'cunning', patience: 6 },
  succubus: { darkSight: 4, tracking: 'cunning', patience: 8 },
  evil_eye: { hearing: 0, darkSight: 3, tracking: 'dull', patience: 5 }, // all eye, no ear
  cultist_acolyte: { tracking: 'cunning', patience: 6 },
  necromancer: { darkSight: 3, tracking: 'cunning', patience: 6 },
  // fire
  burning_fist: { hearing: 0.5, patience: 5 },
  cinder_herald: { patience: 5 },
  brimstone_warden: { tracking: 'dull', patience: 5 },
  mimic: { tracking: 'dull', patience: 2 },
};

const cache = new Map<EnemyKind, Senses>();
export function sensesOf(kind: EnemyKind): Senses {
  let s = cache.get(kind);
  if (!s) cache.set(kind, (s = { ...DEFAULT_SENSES, ...SENSES[kind] }));
  return s;
}

/**
 * How well the creatures of a region work together. Deeper floors grow more dangerous by what their dwellers do: they
 * are sure of you sooner, look for you longer, and call packmates from further off when they find you.
 */
export interface Vigilance {
  /** Within this share of its range a foe is sure at a glance; past it, it needs a second look. */
  sure: number;
  /** Extra turns of searching. */
  patience: number;
  /** How far a foe's cry carries when it spots you. */
  call: number;
}
const VIGILANCE: Record<RegionId, Vigilance> = {
  sewers: { sure: 0.6, patience: 0, call: 4 },
  prison: { sure: 0.6, patience: 1, call: 5 },
  caves: { sure: 0.7, patience: 2, call: 6 },
  metropolis: { sure: 0.8, patience: 3, call: 8 },
  halls: { sure: 0.9, patience: 4, call: 9 },
};
export const vigilance = (region: RegionId): Vigilance => VIGILANCE[region] ?? VIGILANCE.sewers;

/** Light from the dungeon itself this bright shows a hero as plainly as their own torch would. */
export const REVEALING_LIGHT = 0.5;

/**
 * Does the dungeon's own light give this hero away: a lit sconce or flare, or a tile bright with fire, lava or coals?
 * The rules' light only (illumination.ts), never what the screen shows. A bright torch already shows its bearer, so the
 * answer then only matters for sconces.
 */
export function revealedByLight(floor: DungeonFloor, hero: Hero): boolean {
  if (isLit(floor, hero.x, hero.y)) return true;
  if (effectiveStance(hero) === 'bright') return false;
  if (hasStatus(hero.statuses, 'burning')) return true;
  return illuminationAt(floor, hero.x, hero.y).brightness >= REVEALING_LIGHT;
}

/** One line for the inspect card: what this creature is good and bad at noticing. */
export function sensesLine(kind: EnemyKind): string {
  const s = sensesOf(kind);
  const out: string[] = [];
  if (s.hearing === 0) out.push('deaf');
  else if (s.hearing >= 1.25) out.push('sharp ears');
  else if (s.hearing <= 0.5) out.push('hard of hearing');
  if (s.darkSight >= 4) out.push('finds you in the dark');
  if (LIGHT_SHY.has(kind)) out.push('shuns light');
  if (LIGHT_DRAWN.has(kind)) out.push('drawn to light');
  if (s.tracking === 'scent') out.push('follows your trail, but not through water');
  if (s.tracking === 'cunning') out.push('searches the way you went');
  return out.join(', ');
}

/** The nearest open flame a creature at (x, y) can see within `r` tiles, or null. */
export function flameInSight(floor: DungeonFloor, x: number, y: number, r: number): { x: number; y: number } | null {
  let best: { x: number; y: number } | null = null;
  let bestD = r + 1;
  for (let ty = Math.max(0, y - r); ty <= Math.min(floor.height - 1, y + r); ty++) {
    for (let tx = Math.max(0, x - r); tx <= Math.min(floor.width - 1, x + r); tx++) {
      const d = Math.max(Math.abs(tx - x), Math.abs(ty - y));
      if (d >= bestD || (getTile(floor, tx, ty)?.fire ?? 0) <= 0 || !hasLineOfSight(floor, x, y, tx, ty, r)) continue;
      best = { x: tx, y: ty };
      bestD = d;
    }
  }
  return best;
}

/** Creatures that live in flame: tile fire neither hurts nor stops them. */
export const FIREPROOF: ReadonlySet<EnemyKind> = new Set<EnemyKind>(['burning_fist', 'cinder_herald', 'brimstone_warden', 'vaelor']);
/** Made things that don't breathe: toxic gas does nothing to them. */
export const GASPROOF: ReadonlySet<EnemyKind> = new Set<EnemyKind>(['ironclad_colossus', 'spark_automaton', 'golem', 'arcane_ward']);
