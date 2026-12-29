/**
 * Set-piece encounters (gameplay depth round 2, phase 1): small designed groups whose signature moves work together,
 * two per region, at most one per floor. Placed by populateVariety after the other encounters.
 *
 * Seeds stay stable: the placement draws from its own generator forked from the variety generator's state, so the
 * rest of the floor (explorer, cursed chests, …) rolls exactly as before. An encounter adds a little danger: a third
 * as many ordinary wanderers far from it are removed as it brings.
 */
import { SeededRNG, hashSeed } from './rng';
import type { Enemy, EnemyKind, RegionId } from './types';

export interface EncounterMember {
  kind: EnemyKind;
  /** 'ward': the foe the guards protect. 'guard': steps between the hero and the ward. */
  role?: 'ward' | 'guard';
}

export interface EncounterDef {
  id: string;
  name: string;
  icon: string;
  region: RegionId;
  /** How the group waits: asleep together, holding a post, or walking a loop together. */
  stance: 'sleeping' | 'post' | 'patrol';
  members: EncounterMember[];
  /** Shown in the log the first time the room comes into view. */
  clue: string;
  /** The room goes dark (the Dark Nest). */
  dark?: boolean;
}

export const ENCOUNTER_DEFS: readonly EncounterDef[] = [
  {
    id: 'vole_warren',
    name: 'Vole Warren',
    icon: '🐀',
    region: 'sewers',
    stance: 'sleeping',
    members: [{ kind: 'rat' }, { kind: 'rat' }, { kind: 'rat' }, { kind: 'albino_rat' }],
    clue: 'Vole Warren ahead: a heap of sleeping voles. They bite harder together, so draw them into a corridor.',
  },
  {
    id: 'hound_pack',
    name: 'Hound Pack',
    icon: '🐺',
    region: 'sewers',
    stance: 'patrol',
    members: [{ kind: 'gnoll' }, { kind: 'gnoll' }, { kind: 'crab' }],
    clue: 'Hound Pack: scavengers on the prowl. Watch for the lunge line.',
  },
  {
    id: 'shield_wall',
    name: 'Shield Wall',
    icon: '🛡️',
    region: 'prison',
    stance: 'post',
    members: [{ kind: 'gaol_bulwark', role: 'guard' }, { kind: 'chain_binder', role: 'ward' }, { kind: 'skeleton' }],
    clue: 'Shield Wall: a bulwark guards a chain binder. Get round the shield, or make the binder come to you.',
  },
  {
    id: 'spark_block',
    name: 'Sparking Cellblock',
    icon: '⚡',
    region: 'prison',
    stance: 'sleeping',
    members: [{ kind: 'spark_automaton' }, { kind: 'spark_automaton' }, { kind: 'skeleton' }],
    clue: 'Sparking Cellblock: dormant automatons. When they crackle, get 3 tiles away.',
  },
  {
    id: 'war_band',
    name: 'War Band',
    icon: '🥁',
    region: 'caves',
    stance: 'post',
    members: [{ kind: 'shaman', role: 'ward' }, { kind: 'brute', role: 'guard' }, { kind: 'bat' }],
    clue: 'War Band: a shaman drums behind its brute. Silence the drum first.',
  },
  {
    id: 'dark_nest',
    name: 'Dark Nest',
    icon: '🕸️',
    region: 'caves',
    stance: 'sleeping',
    members: [{ kind: 'spinner' }, { kind: 'spinner' }, { kind: 'bat' }],
    clue: 'Dark Nest: webs in a lightless cave. Fire clears webs; a bright torch draws the bats.',
    dark: true,
  },
  {
    id: 'crypt_court',
    name: 'Crypt Court',
    icon: '✨',
    region: 'metropolis',
    stance: 'sleeping',
    members: [{ kind: 'gilded_chaplain', role: 'ward' }, { kind: 'dwarf_ghoul', role: 'guard' }, { kind: 'dwarf_ghoul' }],
    clue: 'Crypt Court: a chaplain mends its ghouls. Reach the chaplain first.',
  },
  {
    id: 'stone_guard',
    name: 'Stone Guard',
    icon: '🗿',
    region: 'metropolis',
    stance: 'post',
    members: [{ kind: 'golem', role: 'guard' }, { kind: 'monk_enemy', role: 'ward' }],
    clue: 'Stone Guard: a golem shields a monk. Keep open floor behind you; both throw you back.',
  },
  {
    id: 'ember_procession',
    name: 'Ember Procession',
    icon: '🔥',
    region: 'halls',
    stance: 'patrol',
    members: [{ kind: 'cinder_herald', role: 'ward' }, { kind: 'shade_duelist', role: 'guard' }, { kind: 'cinder_herald' }],
    clue: 'Ember Procession: two heralds and their fencer walk the halls. Keep moving out of the branded squares.',
  },
  {
    id: 'warden_line',
    name: "Warden's Line",
    icon: '🛡️',
    region: 'halls',
    stance: 'post',
    members: [{ kind: 'brimstone_warden', role: 'ward' }, { kind: 'shade_duelist', role: 'guard' }, { kind: 'succubus' }],
    clue: "Warden's Line: a warden's aura shields its fighters. Pull them away from it, or kill it.",
  },
  // Hearth unlocks (round 2 phase 4): only drawn once unlocked, never in daily or shared-seed runs
  {
    id: 'x_thieves_den',
    name: "Thieves' Den",
    icon: '🗝️',
    region: 'prison',
    stance: 'sleeping',
    members: [{ kind: 'thief' }, { kind: 'thief' }, { kind: 'skeleton' }],
    clue: "Thieves' Den ahead: a nest of sleeping cutpurses. Keep your oil close, or catch them before they wake.",
  },
  {
    id: 'x_rookery',
    name: 'Rookery',
    icon: '🦇',
    region: 'caves',
    stance: 'sleeping',
    members: [{ kind: 'bat' }, { kind: 'bat' }, { kind: 'bat' }],
    clue: 'Rookery ahead: bats hang thick from the ceiling. They dive at a bright torch, so dim it before you go in.',
    dark: true,
  },
  {
    id: 'x_shell_bank',
    name: 'Shell Bank',
    icon: '🦀',
    region: 'sewers',
    stance: 'post',
    members: [{ kind: 'crab', role: 'guard' }, { kind: 'crab', role: 'guard' }, { kind: 'fetid_rat', role: 'ward' }],
    clue: 'Shell Bank ahead: crabs stand guard over something foul. Kick their shells open, or bring an axe.',
  },
];

/** Chance a floor (from depth 2, never a boss floor) holds one of its region's set pieces. */
export const ENCOUNTER_CHANCE = 0.55;

/** The set pieces a run may meet; unlocks (phase 4) can widen this list. */
export function encounterPool(region: RegionId, extraIds: readonly string[] = [], away?: ReadonlySet<EnemyKind>): EncounterDef[] {
  const pool = ENCOUNTER_DEFS.filter((d) => d.region === region && (!d.id.startsWith('x_') || extraIds.includes(d.id)));
  if (!away?.size) return pool;
  // a region always keeps a set piece: one whose creatures are away is still better than an empty room
  const cast = pool.filter((d) => !d.members.some((m) => away.has(m.kind)));
  return cast.length ? cast : pool;
}

/** A generator of its own for encounters, forked from the variety generator's state without advancing it. */
export function encounterRng(variety: SeededRNG): SeededRNG {
  return new SeededRNG((variety.getState() ^ hashSeed('set-piece')) >>> 0);
}

/** Who a guard should stand in front of. */
export function wardOf(floorEnemies: Enemy[], guard: Enemy): Enemy | undefined {
  if (!guard.wardId) return undefined;
  return floorEnemies.find((e) => e.id === guard.wardId && e.hp > 0);
}
