/**
 * Regional ecosystems (content expansion, section 2).
 *
 * Every regular foe is tagged with the niche(s) it fills in its region's population. The tags are descriptive: the
 * behaviour lives in ai.ts, enemyMoves.ts and foeTactics.ts. They exist so the content validator can check that each
 * region has a varied population (not five kinds of "walks up and swings") and so the codex can say what a creature
 * is for.
 */
import type { EnemyKind, RegionId } from './types';
import { ENEMY_TEMPLATES } from './content';
import { BOSS_SCRIPTS } from './bossScripts';
import { regionSpawnTable } from './dungeon';
import { registerContentCheck, REGIONS } from './contentChecks';

export type Niche =
  /** Holds ground, hard to move, punishes a straight fight. */
  | 'defender'
  /** Hides, waits, or strikes from the dark. */
  | 'ambusher'
  /** Weak alone, dangerous in numbers. */
  | 'swarm'
  /** Hurts from range. */
  | 'ranged'
  /** Casts: status effects, areas, the unusual. */
  | 'caster'
  /** Makes the other foes better. */
  | 'support'
  /** Changes the ground: fire, gas, water, webs, darkness. */
  | 'hazard';

export const NICHE_INFO: Record<Niche, { icon: string; label: string }> = {
  defender: { icon: '🛡️', label: 'Defender' },
  ambusher: { icon: '🌑', label: 'Ambusher' },
  swarm: { icon: '🐜', label: 'Swarm' },
  ranged: { icon: '🏹', label: 'Ranged' },
  caster: { icon: '✨', label: 'Caster' },
  support: { icon: '🥁', label: 'Support' },
  hazard: { icon: '☣️', label: 'Hazard' },
};

type Regular = Exclude<EnemyKind, keyof typeof BOSS_SCRIPTS | 'arcane_ward'>;

export const ENEMY_NICHES: Record<Regular, readonly Niche[]> = {
  // Sunken Cisterns
  rat: ['swarm'],
  albino_rat: ['swarm'],
  gnoll: ['ambusher'],
  crab: ['defender'],
  swarm: ['swarm'],
  slime: ['defender', 'hazard'],
  fetid_rat: ['hazard'],
  silt_lurker: ['ambusher'],
  bog_chanter: ['caster', 'hazard', 'ranged'],
  // Iron Gaol
  skeleton: ['defender', 'hazard'],
  thief: ['ambusher'],
  prison_guard: ['defender'],
  spark_automaton: ['ranged', 'hazard'],
  gaol_bulwark: ['defender'],
  chain_binder: ['ranged', 'caster'],
  bell_ringer: ['support'],
  // Crystal Caves
  bat: ['ambusher', 'swarm'],
  brute: ['defender'],
  shaman: ['support', 'caster', 'ranged'],
  spinner: ['ranged', 'hazard'],
  shard_caller: ['support', 'caster'],
  // Gilded Underhold
  dwarf_ghoul: ['ambusher', 'swarm'],
  dwarf_warlock: ['caster', 'ranged'],
  monk_enemy: ['defender'],
  golem: ['defender'],
  gilded_chaplain: ['support'],
  // Halls of Ash
  succubus: ['caster', 'ambusher'],
  evil_eye: ['ranged', 'caster'],
  scorpio: ['ranged'],
  burning_fist: ['hazard', 'defender'],
  cinder_herald: ['caster', 'hazard'],
  shade_duelist: ['ambusher'],
  brimstone_warden: ['support', 'defender'],
  // Enemy AI archetypes
  cultist_acolyte: ['support', 'caster'],
  clockwork_repairer: ['support', 'defender'],
  scavenger: ['ambusher', 'swarm'],
  necromancer: ['caster', 'support'],
  // Special
  mimic: ['ambusher'],
  hollow: ['ambusher'],
};

/** The niches a region's spawn tables cover across all five of its floors. */
export function regionNiches(region: RegionId): Map<Niche, EnemyKind[]> {
  const out = new Map<Niche, EnemyKind[]>();
  const kinds = new Set<EnemyKind>();
  for (let local = 1; local <= 5; local++) for (const e of regionSpawnTable(region, local)) if (e.weight > 0) kinds.add(e.item);
  for (const k of kinds) {
    for (const n of (ENEMY_NICHES as Partial<Record<EnemyKind, readonly Niche[]>>)[k] ?? []) {
      out.set(n, [...(out.get(n) ?? []), k]);
    }
  }
  return out;
}

/** The fewest distinct niches a region's population must fill. */
export const MIN_REGION_NICHES = 6;

/** Territorial dungeon ecologies (#23): rival factions aggro each other when lured into the same chamber. */
export type Faction = 'feral' | 'clockwork' | 'undead' | 'cult' | 'garrison' | 'boss';

export const ENEMY_FACTIONS: Record<EnemyKind, Faction> = {
  // Feral beasts & cavern dwellers
  rat: 'feral', albino_rat: 'feral', fetid_rat: 'feral', gnoll: 'feral', crab: 'feral',
  swarm: 'feral', slime: 'feral', silt_lurker: 'feral', bat: 'feral', spinner: 'feral',
  scorpio: 'feral', scavenger: 'feral',
  // Clockwork automatons & constructs
  spark_automaton: 'clockwork', golem: 'clockwork', clockwork_repairer: 'clockwork', gaol_bulwark: 'clockwork',
  // Undead
  skeleton: 'undead', dwarf_ghoul: 'undead', necromancer: 'undead',
  // Cult & abyssal casters
  bog_chanter: 'cult', shaman: 'cult', shard_caller: 'cult', dwarf_warlock: 'cult',
  gilded_chaplain: 'cult', succubus: 'cult', evil_eye: 'cult', burning_fist: 'cult',
  cinder_herald: 'cult', brimstone_warden: 'cult', cultist_acolyte: 'cult',
  // Garrisoned sentinels & humanoids
  thief: 'garrison', prison_guard: 'garrison', bell_ringer: 'garrison', chain_binder: 'garrison',
  brute: 'garrison', monk_enemy: 'garrison', shade_duelist: 'garrison',
  // Bosses & specials (do not infight)
  mire_sovereign: 'boss', razor_phantom: 'boss', ironclad_colossus: 'boss',
  sovereign_auric: 'boss', vaelor: 'boss', mimic: 'boss', arcane_ward: 'boss', hollow: 'boss',
};

const RIVAL_PAIRS = new Set<string>([
  'feral:clockwork', 'clockwork:feral',
  'undead:clockwork', 'clockwork:undead',
  'feral:garrison', 'garrison:feral',
]);

export function areRivalFactions(a: EnemyKind, b: EnemyKind): boolean {
  const fa = ENEMY_FACTIONS[a];
  const fb = ENEMY_FACTIONS[b];
  if (!fa || !fb || fa === fb) return false;
  return RIVAL_PAIRS.has(`${fa}:${fb}`);
}

registerContentCheck({
  id: 'ecology',
  run(_ctx, report) {
    for (const kind of Object.keys(ENEMY_TEMPLATES)) {
      if (kind in BOSS_SCRIPTS || kind === 'arcane_ward') continue;
      if (!(kind in ENEMY_NICHES)) report('error', `ecology:${kind}`, 'no niche');
    }
    for (const region of REGIONS) {
      const n = regionNiches(region);
      const missing = (Object.keys(NICHE_INFO) as Niche[]).filter((k) => !n.has(k));
      if (n.size < MIN_REGION_NICHES) report('error', `ecology:${region}`, `fills only ${n.size} niches; missing ${missing.join(', ')}`);
      else if (missing.length) report('warn', `ecology:${region}`, `no ${missing.join(', ')}`);
    }
  },
});
