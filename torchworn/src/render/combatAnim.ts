/**
 * Phase 3 combat & movement feel: pure presentation maths shared by the renderer and the sound layer.
 *
 * Nothing here touches game state. The renderer reads authoritative events (attack / death / moves) and uses these
 * curves to *show* them: anticipation → strike → impact → recovery for every attack, distance-driven strides so feet
 * never skate, and a death that matches what the creature is made of. No three.js import, so it is unit-testable and
 * the audio layer can share the creature/weapon tables.
 */
import type { CombatOutcomeKind, SurfaceMaterial } from './animationCues';

/** A downed ally stays prone, with a small breathing motion until revived. */
export function downedIdlePose(elapsed: number, phase: number, reduceMotion: boolean): { roll: number; breath: number } {
  return { roll: Math.PI / 2.2, breath: reduceMotion ? 0 : Math.sin(elapsed * 1.8 + phase) * 0.025 };
}

/** Every attack move. Heroes pick from their weapon family; monsters from their body plan. */
export type AttackMove =
  | 'lunge' // generic melee push
  | 'arc' // sword: side sweep
  | 'thrust' // spear / rapier: straight stab
  | 'smash' // axe / mace / hammer / greatsword / brute: overhead slam
  | 'jab2' // dagger: two quick pokes
  | 'unarmed' // fists / unarmed: cross-body punch & guard tuck
  | 'draw' // bow: pull back and release
  | 'flick' // wand: raise, channel, crisp snap forward
  | 'bite' // beasts: head dips and darts in
  | 'kick' // one leg, whatever is in the hands
  | 'cast'; // casters: rear up, gather, release

export interface MoveTiming {
  /** Seconds for the whole move at animation speed 1. */
  duration: number;
  /** Fraction of the move where the blow lands (the authoritative hit is shown here, not before). */
  impactAt: number;
  /** How far the body travels toward the target at the strike, in tiles. */
  reach: number;
}

export const MOVE_TIMING: Record<AttackMove, MoveTiming> = {
  lunge: { duration: 0.3, impactAt: 0.42, reach: 0.34 },
  arc: { duration: 0.34, impactAt: 0.46, reach: 0.28 },
  thrust: { duration: 0.3, impactAt: 0.4, reach: 0.46 },
  smash: { duration: 0.44, impactAt: 0.56, reach: 0.22 },
  jab2: { duration: 0.31, impactAt: 0.3, reach: 0.24 },
  unarmed: { duration: 0.29, impactAt: 0.38, reach: 0.26 },
  draw: { duration: 0.34, impactAt: 0.52, reach: 0.12 },
  flick: { duration: 0.28, impactAt: 0.38, reach: 0.14 },
  bite: { duration: 0.26, impactAt: 0.4, reach: 0.4 },
  kick: { duration: 0.42, impactAt: 0.36, reach: 0.2 },
  cast: { duration: 0.4, impactAt: 0.52, reach: 0.08 },
};

const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
const outCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const inOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

export interface AttackPose {
  /** Multiplier on the reach vector: negative during wind-up (weight shifts back), ~1 at the strike. */
  reach: number;
  /** Body pitch in radians (local, + leans toward the target). */
  pitch: number;
  /** Extra body height (casters rise, smashers hop). */
  lift: number;
  /** Twist and weight shift around the facing direction. */
  twist: number;
  /** Staggered stance for actors with articulated legs. */
  stance: number;
  /** How high the kicking leg is, in radians: back a little, then out in front. 0 for every other move. */
  kick: number;
  /** Weapon pivot rotation (x = raise/lower, z = side sweep). */
  weaponX: number;
  weaponZ: number;
  /** Off-hand / shield counter-balance rotation (x = raise, y = guard sweep). */
  offhandX: number;
  offhandY: number;
  /** 0..1: how far wound up, and how far into the blow (1 at impact). Joints are posed from these (foeJoints.ts). */
  wind: number;
  strike: number;
  /** The second of two quick blows (jab2), 0..1..0 after the first has landed; 0 for every other move. */
  second: number;
  /** Four-phase state: anticipation/windup -> execution/strike -> contact/impact -> recovery. */
  phase: 'windup' | 'strike' | 'contact' | 'recover';
}

/** How long a blow's still pose is held with reduced motion, in seconds. */
export const STILL_POSE_SECONDS = 0.38;

/** With reduced motion: the moment of the blow and nothing else. The figure stays where it stands, it only shows who struck and how (#2749). */
export function stillAttackPose(move: AttackMove): AttackPose {
  return { ...attackPose(move, MOVE_TIMING[move].impactAt), reach: 0, twist: 0, lift: 0 };
}

/**
 * Pose for progress p (0..1) through a move. A miss over-commits (more reach, a slower stumble back).
 * Four beats: anticipation (windup), fast execution (strike), contact hold/follow-through (contact), and eased return (recover).
 */
export function attackPose(move: AttackMove, p: number, missed = false): AttackPose {
  p = clamp01(p);
  const { impactAt } = MOVE_TIMING[move];
  const windEnd = impactAt * 0.72; // wind-up, then a short fast strike into the impact
  const over = missed ? 1.35 : 1;
  const contactFrac = missed ? 0.28 : 0.16;
  const contactEnd = impactAt + (1 - impactAt) * contactFrac;
  let reach: number;
  let phase: AttackPose['phase'];
  let s: number; // strike amount 0..1
  if (p < windEnd) {
    phase = 'windup';
    const w = outCubic(p / windEnd);
    reach = -0.28 * w;
    s = 0;
  } else if (p < impactAt) {
    phase = 'strike';
    const k = inOutSine((p - windEnd) / (impactAt - windEnd));
    reach = -0.28 + (over + 0.28) * k;
    s = k;
  } else if (p < contactEnd) {
    phase = 'contact';
    const r = (p - impactAt) / (1 - impactAt);
    reach = over;
    s = 1 - inOutSine(r);
  } else {
    phase = 'recover';
    const r = (p - impactAt) / (1 - impactAt);
    reach = over * (1 - inOutSine((r - contactFrac) / (1 - contactFrac)));
    s = 1 - inOutSine(r);
  }
  let pitch = 0;
  let lift = 0;
  let weaponX = 0;
  let weaponZ = 0;
  let offhandX = 0;
  let offhandY = 0;
  let twist = 0;
  let stance = 0;
  let second = 0;
  let kick = 0;
  const wind = phase === 'windup' ? outCubic(p / windEnd) : phase === 'strike' ? 1 - s : 0;
  const postContact = phase === 'contact' || phase === 'recover';
  switch (move) {
    case 'arc':
      weaponX = 0.55 * (wind + s);
      weaponZ = 1.65 * wind - 1.75 * s;
      pitch = 0.12 * s - 0.08 * wind;
      twist = -0.34 * wind + 0.42 * s;
      stance = -0.22 * wind + 0.34 * s;
      offhandX = 0.22 * wind - 0.15 * s;
      offhandY = 0.25 * wind - 0.3 * s;
      break;
    case 'smash':
      // Momentum carries the shoulders and weapon beyond contact before the heavy head comes home.
      // The impulse starts at zero at contact, so it does not move the authoritative impact frame.
      {
        const follow = postContact ? Math.sin(Math.PI * (p - impactAt) / (1 - impactAt)) : 0;
        weaponX = -2.1 * wind + 1.72 * s + 0.32 * follow;
        pitch = -0.24 * wind + 0.32 * s + 0.08 * follow;
        lift = 0.08 * wind - 0.03 * follow;
        twist = -0.14 * wind + 0.1 * s + 0.04 * follow;
        stance = -0.16 * wind + 0.28 * s + 0.06 * follow;
        offhandX = 0.35 * wind - 0.2 * s;
        offhandY = -0.2 * s;
      }
      break;
    case 'thrust':
      weaponX = -0.38 * wind + 1.52 * s;
      pitch = 0.16 * s - 0.07 * wind;
      twist = -0.18 * wind + 0.16 * s;
      stance = -0.18 * wind + 0.44 * s;
      offhandX = 0.18 * wind;
      offhandY = -0.28 * s;
      break;
    case 'jab2': {
      // two quick pokes: the first lands at impactAt, the second during recovery
      second = postContact ? Math.sin(clamp01((p - impactAt) / (1 - impactAt) / 0.6) * Math.PI) : 0;
      weaponX = 1.15 * Math.max(s, second) - 0.32 * wind;
      weaponZ = -0.35 * s + 0.35 * second;
      pitch = 0.11 * Math.max(s, second);
      twist = 0.22 * Math.max(s, second) - 0.14 * wind;
      stance = 0.26 * Math.max(s, second) - 0.12 * wind;
      offhandX = 0.28 * s;
      offhandY = 0.22 * second;
      if (postContact) reach = Math.max(reach, second * over);
      break;
    }
    case 'unarmed': {
      // Tight martial cross-punch with shoulder rotation and off-hand guard tuck
      const follow = postContact ? Math.sin(Math.PI * (p - impactAt) / (1 - impactAt)) * 0.4 : 0;
      weaponX = -0.45 * wind + 1.35 * s + 0.2 * follow;
      weaponZ = 0.25 * wind - 0.38 * s;
      pitch = -0.06 * wind + 0.18 * s;
      twist = -0.32 * wind + 0.48 * s + 0.1 * follow;
      stance = -0.2 * wind + 0.38 * s;
      offhandX = 0.42 * s;
      offhandY = 0.36 * s;
      break;
    }
    case 'draw':
      weaponX = -0.62 * wind + 0.22 * s;
      weaponZ = -0.18 * wind;
      pitch = -0.09 * wind + 0.04 * s;
      reach *= 0.4;
      twist = -0.28 * wind + 0.1 * s;
      stance = -0.16 * wind + 0.08 * s;
      offhandX = -0.3 * wind + 0.12 * s;
      offhandY = 0.25 * wind;
      break;
    case 'flick':
      weaponX = -0.58 * wind + 1.65 * s;
      weaponZ = 0.22 * wind - 0.28 * s;
      pitch = -0.05 * wind + 0.09 * s;
      lift = 0.03 * wind;
      twist = -0.18 * wind + 0.24 * s;
      offhandX = 0.15 * wind;
      break;
    case 'bite':
      pitch = -0.22 * wind + 0.44 * s;
      lift = -0.045 * s;
      stance = -0.12 * wind + 0.32 * s;
      break;
    case 'kick':
      // the knee comes back, the boot goes out flat, and the shoulders lean away to balance it
      kick = -0.55 * wind + 1.5 * s;
      pitch = 0.08 * wind - 0.26 * s;
      twist = -0.16 * wind + 0.22 * s;
      stance = 0.12 * s;
      weaponX = -0.3 * s;
      weaponZ = 0.4 * s;
      offhandX = 0.3 * s;
      break;
    case 'cast':
      weaponX = -0.95 * wind + 0.85 * s;
      pitch = -0.22 * wind + 0.14 * s;
      lift = 0.11 * wind + 0.04 * s;
      reach *= 0.5;
      twist = -0.1 * wind + 0.14 * s;
      offhandX = -0.45 * wind + 0.3 * s;
      offhandY = -0.2 * wind + 0.2 * s;
      break;
    default:
      weaponX = 1.35 * s - 0.4 * wind;
      pitch = -0.14 * wind + 0.22 * s;
      stance = -0.15 * wind + 0.3 * s;
  }
  return { reach, pitch, lift, twist, stance, weaponX, weaponZ, offhandX, offhandY, wind, strike: s, second, kick, phase };
}

/** Hero move from weapon family (melee) or the ranged kind it is using. */
export function heroMove(family: string, ranged: boolean, bow: boolean): AttackMove {
  if (ranged) return bow ? 'draw' : 'flick';
  if (family === 'unarmed' || family === 'fist') return 'unarmed';
  if (family === 'sword' || family === 'rapier') return 'arc';
  if (family === 'spear' || family === 'glaive') return 'thrust';
  if (family === 'axe' || family === 'mace' || family === 'hammer' || family === 'greatsword') return 'smash';
  if (family === 'dagger') return 'jab2';
  return 'lunge';
}

const BEASTS = new Set(['rat', 'albino_rat', 'fetid_rat', 'swarm', 'bat', 'crab', 'silt_lurker', 'spinner', 'mimic', 'scorpio', 'gnoll', 'dwarf_ghoul', 'slime', 'scavenger']);
const BRUTES = new Set(['brute', 'golem', 'ironclad_colossus', 'gaol_bulwark', 'burning_fist', 'mire_sovereign']);
const CASTERS = new Set([
  'shaman', 'dwarf_warlock', 'evil_eye', 'arcane_ward', 'shard_caller', 'cinder_herald', 'brimstone_warden', 'succubus',
  'gilded_chaplain', 'spark_automaton', 'vaelor', 'sovereign_auric', 'cultist_acolyte', 'clockwork_repairer', 'necromancer',
]);
const BLADES = new Set(['skeleton', 'shade_duelist', 'razor_phantom']);
const SPEARS = new Set(['prison_guard', 'chain_binder']);
const QUICK = new Set(['thief', 'monk_enemy']);

/** A monster's move: beasts bite, brutes slam, casters cast at range, armed foes use their weapon. */
export function enemyMove(kind: string, ranged: boolean): AttackMove {
  if (ranged) return CASTERS.has(kind) ? 'cast' : 'draw';
  if (BEASTS.has(kind)) return 'bite';
  if (BRUTES.has(kind)) return 'smash';
  if (BLADES.has(kind)) return 'arc';
  if (SPEARS.has(kind)) return 'thrust';
  if (QUICK.has(kind)) return 'jab2';
  return 'lunge';
}

/** What a body is made of, for impact particles and sounds. */
export type BodyMaterial = 'flesh' | 'bone' | 'stone' | 'metal' | 'ooze' | 'spirit' | 'chitin';

const MATERIAL: Record<string, BodyMaterial> = {
  skeleton: 'bone', dwarf_ghoul: 'bone',
  golem: 'stone', gaol_bulwark: 'stone', arcane_ward: 'stone', shard_caller: 'stone',
  ironclad_colossus: 'metal', spark_automaton: 'metal', prison_guard: 'metal', mimic: 'metal', clockwork_repairer: 'metal',
  slime: 'ooze', mire_sovereign: 'ooze', fetid_rat: 'flesh',
  hollow: 'spirit', razor_phantom: 'spirit', shade_duelist: 'spirit', evil_eye: 'spirit', vaelor: 'spirit', succubus: 'spirit', cinder_herald: 'spirit', brimstone_warden: 'spirit', burning_fist: 'spirit',
  crab: 'chitin', scorpio: 'chitin', spinner: 'chitin', swarm: 'chitin', silt_lurker: 'chitin',
};
export function bodyMaterial(kind: string): BodyMaterial {
  return MATERIAL[kind] ?? 'flesh';
}

/** Impact colour/shape per body: blood for flesh, chips for stone and bone, sparks off metal, wisps off spirits. */
export function impactLook(mat: BodyMaterial): { color: number; shape: 'blood' | 'chip' | 'spark' | 'wisp' | 'splash'; count: number; surface: SurfaceMaterial | null } {
  switch (mat) {
    case 'bone':
      return { color: 0xd9cfb8, shape: 'chip', count: 7, surface: 'stone' };
    case 'stone':
      return { color: 0x9a948a, shape: 'chip', count: 8, surface: 'stone' };
    case 'metal':
      return { color: 0xffd27a, shape: 'spark', count: 9, surface: 'metal' };
    case 'ooze':
      return { color: 0x6fae4f, shape: 'splash', count: 8, surface: null };
    case 'spirit':
      return { color: 0xb9a7e0, shape: 'wisp', count: 8, surface: 'crystal' };
    case 'chitin':
      return { color: 0x8a7a4f, shape: 'chip', count: 6, surface: 'wood' };
    default:
      return { color: 0x8f1d1d, shape: 'blood', count: 6, surface: null };
  }
}

export type DeathStyle = 'topple' | 'keel' | 'collapse' | 'crumble' | 'dissolve';

export type DeathParticleKind = 'bone_scatter' | 'spark_short' | 'shadow_wisp' | 'slime_pool' | 'crumble' | 'topple';

export interface DeathProfile {
  style: DeathStyle;
  particleKind: DeathParticleKind;
}

/**
 * Bodies longer than they are tall. Tipped over backwards like a person they end up standing on their tails, so they roll
 * about their own length instead, this far (half a turn is flat on the back, legs up).
 */
const KEEL: Record<string, number> = {
  rat: 1.5, albino_rat: 1.5, fetid_rat: 1.5, gnoll: 1.5, mimic: 1.35,
  crab: 2.95, spinner: 2.9, scorpio: 2.95, bat: 2.8,
};

/** Creature-specific death collapse & dissolve profile: skeletons scatter bones, clockwork shorts sparks, shadows wisp away. */
export function deathProfile(kind: string): DeathProfile {
  const k = kind.toLowerCase();
  const m = bodyMaterial(kind);
  if (m === 'bone' || k.includes('skeleton') || k.includes('bone')) {
    return { style: 'crumble', particleKind: 'bone_scatter' };
  }
  if (k === 'spark_automaton' || k === 'ironclad_colossus' || k.includes('automaton') || k.includes('clockwork') || k.includes('dm')) {
    return { style: 'crumble', particleKind: 'spark_short' };
  }
  if (m === 'spirit' || k.includes('shadow') || k.includes('wraith') || k.includes('phantom') || k.includes('shade') || k.includes('void')) {
    return { style: 'dissolve', particleKind: 'shadow_wisp' };
  }
  if (m === 'stone') return { style: 'crumble', particleKind: 'crumble' };
  if (k in KEEL) return { style: 'keel', particleKind: k.endsWith('rat') || k === 'bat' || k === 'spinner' ? 'slime_pool' : 'topple' };
  if (m === 'ooze' || k === 'swarm' || k === 'silt_lurker') return { style: 'collapse', particleKind: 'slime_pool' };
  return { style: 'topple', particleKind: 'topple' };
}

/** How a creature dies: people fall over, beasts roll onto their side or back, oozes and swarms slump, constructs and bones give way, spirits fade out. */
export function deathStyle(kind: string): DeathStyle {
  return deathProfile(kind).style;
}

export interface DeathPose {
  /** Local pitch (negative = falls backward, away from the blow). */
  pitch: number;
  roll: number;
  sink: number;
  scaleXZ: number;
  scaleY: number;
  /** Slide along the killing blow in tiles. */
  slide: number;
  spin: number;
}

/** What the way down depends on besides the style: how far the body turns, how high it then has to lie to rest on the floor, and how thick it is lying down. */
export interface DeathShape {
  turn: number;
  rest: number;
  thick: number;
}

/** How far a body of this kind turns as it goes down. The Colossus is a boiler on tracks: it can only sag. */
export function deathTurn(kind: string, style: DeathStyle): number {
  return KEEL[kind] ?? (kind === 'ironclad_colossus' ? 0.3 : Math.PI / 2);
}

/**
 * Pose at progress p (0..1) of a death. Bodies have weight: a moment's stagger from the blow, a fall that gathers speed,
 * a bounce off the floor, a beat lying still, then they settle into the ground rather than shrinking to a point, and are
 * all the way in before they are taken away.
 */
export function deathPose(style: DeathStyle, p: number, rollSign: number, shape: DeathShape = { turn: Math.PI / 2, rest: -0.1, thick: 0.34 }): DeathPose {
  p = clamp01(p);
  const span = (a: number, b: number) => clamp01((p - a) / (b - a));
  const bump = (t: number) => Math.sin(Math.PI * t) ** 2; // up and back, at rest at both ends
  const slide = 0.22 * inOutSine(span(0, 0.3));
  const settle = span(0.76, 1) ** 1.6 * (shape.thick + 0.1);
  switch (style) {
    case 'keel': {
      // knocked off its feet: a hop, over it goes about its own length, and a rock back as it lands
      const hop = bump(span(0, 0.42));
      const fall = span(0.06, 0.42) ** 1.7;
      const rock = bump(span(0.42, 0.6));
      return { pitch: -0.1 * hop, roll: rollSign * (shape.turn * fall - 0.14 * rock), sink: 0.12 * hop + shape.rest * fall - settle, scaleXZ: 1, scaleY: 1, slide, spin: 0.3 * rollSign * fall };
    }
    case 'collapse': {
      // no bones to break: it loses its height and spreads
      const fall = span(0.04, 0.4) ** 1.6;
      const hop = bump(span(0, 0.4));
      const squash = bump(span(0.38, 0.56));
      const gone = inOutSine(span(0.78, 1));
      return { pitch: -0.12 * hop, roll: 0.12 * rollSign * hop, sink: 0.1 * hop - 0.02 * fall, scaleXZ: 1 + 0.35 * fall + 0.08 * squash, scaleY: (1 - 0.7 * fall - 0.08 * squash) * (1 - 0.95 * gone), slide: slide * 0.8, spin: 0.35 * rollSign * fall };
    }
    case 'crumble': {
      // a shudder, the knees, and then it goes down all at once and heavily
      const shudder = Math.sin(p * 90) * 0.05 * span(0, 0.06) * (1 - span(0.2, 0.32));
      const knees = span(0.12, 0.3) ** 2;
      const fall = span(0.28, 0.56) ** 2.4;
      const jolt = bump(span(0.56, 0.68));
      return { pitch: -0.14 * knees * (1 - fall) - shape.turn * fall + 0.07 * jolt, roll: shudder + rollSign * 0.16 * fall, sink: -0.07 * knees * (1 - fall) + shape.rest * fall + 0.03 * jolt - settle, scaleXZ: 1, scaleY: 1, slide: slide * 0.3, spin: 0.15 * rollSign * fall };
    }
    case 'dissolve': {
      // drawn up thin like smoke, turning, before it is gone
      const k = inOutSine(p);
      const stretch = bump(span(0, 0.7));
      return { pitch: -0.2 * k, roll: 0.06 * rollSign * stretch, sink: 0.3 * k, scaleXZ: 1 - 0.9 * k, scaleY: 1 + 0.28 * stretch - 0.55 * k * k, slide: slide * 0.6, spin: 2.2 * k * k };
    }
    default: {
      const stagger = bump(span(0, 0.24));
      const fall = span(0.14, 0.5) ** 2.2;
      const bounce = bump(span(0.5, 0.64));
      return { pitch: -0.16 * stagger - shape.turn * fall + 0.13 * bounce, roll: rollSign * (0.05 * stagger + 0.25 * fall), sink: -0.03 * stagger + shape.rest * fall - settle, scaleXZ: 1, scaleY: 1, slide, spin: 0.25 * rollSign * fall };
    }
  }
}

/** Progress at which the body meets the floor, for the dust and the thud. */
export function deathLanding(style: DeathStyle): number {
  return style === 'collapse' ? 0.4 : style === 'keel' ? 0.42 : style === 'crumble' ? 0.56 : 0.5;
}

/** Seconds a death takes (bosses linger). Nothing waits on it: the tile is free at once. */
export function deathDuration(style: DeathStyle, boss: boolean): number {
  const base = style === 'dissolve' ? 0.9 : style === 'crumble' ? 1.05 : style === 'collapse' ? 0.85 : style === 'keel' ? 1 : 1.15;
  return boss ? base * 1.5 : base;
}

/** Outcome of one authoritative attack event, as it should be shown. */
export function attackOutcome(ev: { hit: boolean; crit: boolean; damage: number }, defenderIsHero: boolean, defenderShielded = false): CombatOutcomeKind {
  if (!ev.hit) return defenderIsHero ? 'dodge' : 'miss';
  if (ev.damage <= 0 || (defenderIsHero && defenderShielded && ev.damage <= 1)) return 'block';
  return ev.crit ? 'crit' : 'hit';
}

// ---------------------------------------------------------------- locomotion

export interface Motion {
  curX: number;
  curZ: number;
  targetX: number;
  targetZ: number;
  /** Current speed in tiles/s. */
  vel?: number;
  /** Stride phase in radians: advances with distance walked, so feet plant instead of skating. */
  stride?: number;
  /** In the air from a kick: it lands, and lies there a moment, before it may walk anywhere. */
  thrown?: Thrown;
}

export interface Thrown {
  fromX: number;
  fromZ: number;
  toX: number;
  toZ: number;
  /** Seconds since the boot landed; negative until it does. */
  age: number;
  fly: number;
}

/** Seconds in the air per tile, and on the ground before getting up; and how high it goes. */
export const THROW = { perTile: 0.2, down: 0.24, height: 0.3 };

/**
 * A foe kicked one tile has usually walked back by the end of the same turn, so without this it slid nowhere at all
 * (#2799). The throw is shown whole first, then the walk. A second shove in the same breath (ice) carries it farther.
 */
export function throwActor(m: Motion, toX: number, toZ: number, wait: number): void {
  const t = m.thrown && m.thrown.age <= 0 ? m.thrown : { fromX: m.curX, fromZ: m.curZ, toX, toZ, age: -wait, fly: 0 };
  t.toX = toX;
  t.toZ = toZ;
  t.fly = THROW.perTile * Math.max(1, Math.hypot(toX - t.fromX, toZ - t.fromZ));
  m.thrown = t;
  m.vel = 0;
}

/** One frame of it. Returns how high the body is and how far it is laid back (0..1), or null once it is on its feet. */
export function stepThrow(m: Motion, dt: number, flat = false): { lift: number; tilt: number } | null {
  const t = m.thrown;
  if (!t) return null;
  t.age += dt;
  if (t.age >= t.fly + THROW.down) {
    m.curX = t.toX;
    m.curZ = t.toZ;
    m.thrown = undefined;
    return null;
  }
  if (t.age <= 0) return { lift: 0, tilt: 0 };
  const p = Math.min(1, t.age / t.fly);
  // reduced motion: it is simply over there, long enough to be seen
  const along = flat ? 1 : outCubic(p);
  m.curX = t.fromX + (t.toX - t.fromX) * along;
  m.curZ = t.fromZ + (t.toZ - t.fromZ) * along;
  if (flat) return { lift: 0, tilt: 0 };
  const rise = clamp01((t.age - t.fly) / THROW.down);
  return { lift: Math.sin(Math.PI * p) * THROW.height, tilt: p < 1 ? Math.min(1, p * 3) : 1 - inOutSine(rise) };
}

/** Cruise speed (tiles/s), acceleration and braking at animation speed 1. */
export const LOCO = { cruise: 10, accel: 62, brake: 78, snapDist: 4.2 };
/** The controlled hero should reach the next tile within the cadence of a held movement key. */
export const HERO_WALK_SPEED_MULTIPLIER = 1.5;

/** Solo paths advance every 95 ms at Normal speed. Leave room to carry velocity into the next tile. */
export function heroWalkSpeed(animSpeed: number, heldArrow: boolean, autoWalking: boolean): number {
  if (heldArrow) return animSpeed;
  if (autoWalking && animSpeed === 1) return 1.2;
  return animSpeed * HERO_WALK_SPEED_MULTIPLIER;
}

/**
 * Move toward the authoritative tile with acceleration and braking. Chained steps (auto-walk, a bot's path) flow
 * through each tile at speed instead of stopping on each; a backlog speeds up so the model never lags far behind the
 * game; a jump of several tiles (stairs, a teleport, a resync) snaps rather than skating across the room.
 * Returns the distance moved this frame.
 */
export function stepMotion(m: Motion, dt: number, animSpeed = 1, instant = false): number {
  const dx = m.targetX - m.curX;
  const dz = m.targetZ - m.curZ;
  const dist = Math.hypot(dx, dz);
  if (dist < 1e-4) {
    m.curX = m.targetX;
    m.curZ = m.targetZ;
    m.vel = 0;
    return 0;
  }
  if (instant || dist > LOCO.snapDist) {
    m.curX = m.targetX;
    m.curZ = m.targetZ;
    m.vel = 0;
    return 0;
  }
  const s = Math.max(0.5, animSpeed);
  const cruise = Math.max(LOCO.cruise * s, dist * 12 * s); // a backlog catches up
  const brakeA = LOCO.brake * s * s;
  const want = Math.min(cruise, Math.sqrt(2 * brakeA * dist) + 0.6 * s);
  let v = m.vel ?? 0;
  const dv = want - v;
  v += dv > 0 ? Math.min(dv, LOCO.accel * s * s * dt) : Math.max(dv, -brakeA * dt);
  v = Math.max(0, v);
  let step = v * dt;
  if (step >= dist) {
    step = dist;
    m.curX = m.targetX;
    m.curZ = m.targetZ;
  } else {
    m.curX += (dx / dist) * step;
    m.curZ += (dz / dist) * step;
  }
  m.vel = v;
  m.stride = ((m.stride ?? 0) + step * Math.PI) % (Math.PI * 2);
  return step;
}

/** 0..1 how much of a walk to show, from speed: legs swing fully at cruise, fade out while braking. */
export function gaitAmount(vel: number | undefined, animSpeed = 1): number {
  return clamp01((vel ?? 0) / (LOCO.cruise * Math.max(0.5, animSpeed) * 0.55));
}

/** Step in place with the same distance-driven cadence; shallow water lifts the leading knee higher. */
export function walkingLegPose(stride: number, gait: number, inWater: boolean, reduceMotion: boolean): { left: number; right: number } {
  const swing = Math.sin(stride) * Math.max(0, Math.min(1, gait));
  if (!inWater || reduceMotion) return { left: swing * 0.5, right: -swing * 0.5 };
  return { left: swing > 0 ? swing * 0.82 : swing * 0.34, right: swing < 0 ? -swing * 0.82 : -swing * 0.34 };
}

/** Turn `cur` toward `want` (radians) at most `rate` rad/s, eased near the end. */
export function turnToward(cur: number, want: number, dt: number, rate: number): number {
  let d = want - cur;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  const max = rate * dt;
  const step = Math.abs(d) <= max ? d : Math.sign(d) * Math.max(max, Math.abs(d) * Math.min(1, dt * 14));
  return cur + step;
}

// ---------------------------------------------------------------- floating text for conditions

const STATUS_LABEL: Partial<Record<string, { text: string; color: string }>> = {
  poison: { text: 'Poisoned', color: '#a3e635' },
  burning: { text: 'Burning', color: '#fb923c' },
  bleeding: { text: 'Bleeding', color: '#f87171' },
  paralysis: { text: 'Paralysed', color: '#fde68a' },
  blindness: { text: 'Blinded', color: '#cbd5e1' },
  crippled: { text: 'Crippled', color: '#d6b98c' },
  slow: { text: 'Slowed', color: '#93c5fd' },
  haste: { text: 'Hasted', color: '#fde047' },
  weakness: { text: 'Weakened', color: '#c4b5fd' },
  vulnerable: { text: 'Vulnerable', color: '#fca5a5' },
  shielding: { text: 'Warded', color: '#99f6e4' },
  corrosion: { text: 'Corroding', color: '#bef264' },
  terror: { text: 'Terrified', color: '#e9d5ff' },
  charm: { text: 'Charmed', color: '#f9a8d4' },
  barkskin: { text: 'Barkskin', color: '#bbf7d0' },
  rooted: { text: 'Rooted', color: '#a3a380' },
  levitation: { text: 'Levitating', color: '#e0f2fe' },
  invisibility: { text: 'Unseen', color: '#e2e8f0' },
  magic_immunity: { text: 'Spellproof', color: '#ddd6fe' },
};
export function statusLabel(kind: string): { text: string; color: string } | null {
  return STATUS_LABEL[kind] ?? null;
}

/*
 * Moods (presentation pass 2026-12-20): how a foe stands between blows says what it means to do. A hunter leans in, a
 * badly hurt foe hunches and breathes hard, a fleeing one cowers and leans away, a sleeper slumps and breathes slowly.
 * Read from the authoritative enemy state each sync; drawn only (no timing, no gameplay).
 */
export type ActorMood = 'calm' | 'hunting' | 'hurt' | 'fleeing' | 'sleeping';

export function moodFor(e: { hp: number; maxHp: number; aiState?: string; isAlly?: boolean }): ActorMood {
  if (e.isAlly) return 'calm';
  if (e.aiState === 'sleeping') return 'sleeping';
  if (e.aiState === 'fleeing') return 'fleeing';
  if (e.maxHp > 0 && e.hp / e.maxHp < 0.35) return 'hurt';
  if (e.aiState === 'hunting') return 'hunting';
  return 'calm';
}

/** lean: radians toward the hero (negative = away); crouch: share of height lost; breath rate and depth multipliers. */
export function moodPose(mood: ActorMood | undefined): { lean: number; crouch: number; breathRate: number; breathAmp: number } {
  switch (mood) {
    case 'hunting':
      return { lean: 0.07, crouch: 0.02, breathRate: 1.25, breathAmp: 1.1 };
    case 'hurt':
      return { lean: 0.11, crouch: 0.07, breathRate: 1.9, breathAmp: 2.2 };
    case 'fleeing':
      return { lean: -0.14, crouch: 0.1, breathRate: 2.2, breathAmp: 1.8 };
    case 'sleeping':
      return { lean: 0.05, crouch: 0.09, breathRate: 0.55, breathAmp: 1.6 };
    default:
      return { lean: 0, crouch: 0, breathRate: 1, breathAmp: 1 };
  }
}

/** Smooth guard impulse: t is the remaining block time, from 1 at contact to 0 at rest. */
export function guardReaction(t: number): number {
  return Math.sin(Math.PI * clamp01(t));
}
