export type CombatOutcomeKind = 'hit' | 'crit' | 'block' | 'parry' | 'miss' | 'dodge';

export interface CombatContactCue {
  attackerRecoil: number;
  defenderTilt: number;
  shieldTiltRad: number;
  durationMs: number;
  label: string;
}

/**
 * #2709-#2715: Distinct contact poses for block, parry, miss, dodge, and hits.
 */
export function computeCombatContactCue(outcome: CombatOutcomeKind): CombatContactCue {
  switch (outcome) {
    case 'block':
      return { attackerRecoil: 0.12, defenderTilt: -0.06, shieldTiltRad: 0.35, durationMs: 180, label: 'Shield block' };
    case 'parry':
      return { attackerRecoil: 0.22, defenderTilt: 0.1, shieldTiltRad: -0.45, durationMs: 210, label: 'Parry deflect' };
    case 'miss':
      return { attackerRecoil: 0.08, defenderTilt: 0, shieldTiltRad: 0, durationMs: 140, label: 'Wide swing' };
    case 'dodge':
      return { attackerRecoil: 0.04, defenderTilt: 0.28, shieldTiltRad: 0, durationMs: 170, label: 'Sidestep dodge' };
    case 'crit':
      return { attackerRecoil: 0.18, defenderTilt: -0.25, shieldTiltRad: 0, durationMs: 240, label: 'Heavy impact' };
    default:
      return { attackerRecoil: 0.1, defenderTilt: -0.14, shieldTiltRad: 0, durationMs: 160, label: 'Strike' };
  }
}

export type SurfaceMaterial = 'stone' | 'wood' | 'crystal' | 'metal';

/** Visual recoil only; damage and tile positions remain owned by the simulation. */
export function impactRecoil(damage: number, maxHp: number, move: string, material: string, critical: boolean): number {
  const share = maxHp > 0 ? Math.min(1, Math.max(0, damage) / maxHp) : 0;
  const weight = move === 'smash' ? 1.35 : move === 'jab2' || move === 'bite' ? 0.8 : 1;
  const mass = material === 'stone' || material === 'metal' ? 0.5 : material === 'bone' ? 0.8 : 1;
  return Math.min(0.25, (0.07 + share * 0.16) * weight * mass * (critical ? 1.3 : 1));
}

// ---------------------------------------------------------------------------------------------------------------
// Things done with the hands (#2708, #2721-#2729)
// ---------------------------------------------------------------------------------------------------------------

export type GestureKind = 'drink' | 'read' | 'eat' | 'pour' | 'open' | 'unlock' | 'help' | 'give' | 'land';

/** Seconds each takes. Presentation only: the next command never waits for it. */
export const GESTURE_TIME: Record<GestureKind, number> = { drink: 0.6, read: 0.65, eat: 0.55, pour: 0.5, open: 0.45, unlock: 0.45, help: 0.8, give: 0.5, land: 0.32 };

export interface GesturePose {
  /** Where the hand (and what it holds) is, in the body's frame: right, up, forward. */
  hand: [number, number, number];
  /** Tilt of what it holds: a bottle tipped up, a key turned. */
  tilt: number;
  roll: number;
  /** How far open: a scroll's width, 0 rolled to 1 flat. */
  open: number;
  /** Body: bend forward, and how far it sinks (a knee on the floor is about 0.3). */
  bend: number;
  sink: number;
}

const smooth = (t: number) => t * t * (3 - 2 * t);
/** Up over `a`, held, and down again over the last `b`. */
const hold = (p: number, a: number, b: number) => (p < a ? smooth(p / a) : p > 1 - b ? smooth((1 - p) / b) : 1);

export function gesturePose(kind: GestureKind, progress: number): GesturePose {
  const p = Math.max(0, Math.min(1, progress));
  const h = hold(p, 0.28, 0.24);
  const rest: [number, number, number] = [0.2, 0.42, 0.12];
  const to = (x: number, y: number, z: number): [number, number, number] => [rest[0] + (x - rest[0]) * h, rest[1] + (y - rest[1]) * h, rest[2] + (z - rest[2]) * h];
  const base = { tilt: 0, roll: 0, open: 0, bend: 0, sink: 0 };
  switch (kind) {
    case 'drink': // to the lips, then tipped right up
      return { ...base, hand: to(0.05, 0.74, 0.19), tilt: -1.9 * hold(p, 0.45, 0.25), bend: -0.12 * h };
    case 'eat': { // two small bites
      const bite = p > 0.28 && p < 0.76 ? Math.abs(Math.sin(((p - 0.28) / 0.48) * Math.PI * 2)) : 0;
      return { ...base, hand: to(0.03, 0.69 + bite * 0.03, 0.2 - bite * 0.04), bend: 0.05 * h + bite * 0.05 };
    }
    case 'read': // unrolled between two hands, lifted as it takes effect
      return { ...base, hand: to(0, 0.55 + 0.1 * smooth(p), 0.27), tilt: -0.7, open: h, bend: 0.07 * h };
    case 'pour':
      return { ...base, hand: to(-0.08, 0.72, 0.24), tilt: 2.1 * hold(p, 0.4, 0.25), bend: 0.04 * h };
    case 'open': // both hands to the lid, then up and out of the way of what is inside
      return { ...base, hand: to(0.12, 0.3 + 0.38 * smooth(Math.max(0, (p - 0.35) / 0.65)), 0.38), bend: 0.32 * hold(p, 0.25, 0.5), sink: 0.06 * h };
    case 'unlock': // in, a quarter turn, out again
      return { ...base, hand: to(0.07, 0.5, 0.3 + 0.12 * hold(p, 0.3, 0.25)), roll: 1.57 * smooth(Math.max(0, Math.min(1, (p - 0.35) / 0.3))), bend: 0.12 * h };
    case 'help':
      return { ...base, hand: to(0.1, 0.24, 0.42), bend: 0.36 * h, sink: 0.24 * h };
    case 'give':
      return { ...base, hand: to(0.06, 0.52, 0.5), bend: 0.12 * h };
    case 'land': // knees take the drop, armour settles after
      return { ...base, hand: rest, bend: 0.16 * (1 - smooth(p)), sink: 0.17 * (1 - smooth(p)) };
  }
}

/** #2704: walking straight away from a foe in reach is a backpedal: keep facing it. */
export function backpedals(stepX: number, stepZ: number, foeX: number, foeZ: number): boolean {
  const d = Math.hypot(foeX, foeZ);
  const m = Math.hypot(stepX, stepZ);
  return d > 0.2 && d < 2.6 && m > 0 && (stepX * foeX + stepZ * foeZ) / (d * m) < -0.6;
}

/** #2718: a summoned creature fills in from the ground up. Returns the height drawn, 0..1. */
export function summonRise(age: number, duration = 0.55): number {
  return smooth(Math.max(0, Math.min(1, age / duration)));
}
