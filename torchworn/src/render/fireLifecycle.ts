/**
 * Visual life of a fire tile (QoL update 2026-12-20). Purely cosmetic: the game still burns a tile for whole turns
 * (TileCell.fire counts them down) and damage is unchanged; this only decides how the flames look between turns.
 *
 *   ignition     a short flare as the tile catches (sparks, the glow swelling out past its size)
 *   burning      full tongues, glow and smoke
 *   diminishing  the last turns: smaller, dimmer tongues, fewer sparks, a shrinking glow, but still plainly flames
 *   embers       the tile is out (no longer dangerous): no tongues, a faint orange bed, the odd spark, smoke
 *   smoke        the glow is gone; a few wisps thin away, leaving a scorch mark
 *   out          nothing left to animate (the renderer removes the prop; a scorch mark may stay)
 *
 * Intensity follows the turns left, eased between turns so a step never pops the fire smaller. The light (the glow)
 * only ever fades, so nothing flickers off; and the expired stages have no tongues, so an expired tile never looks
 * like it still burns.
 */
export type FireStage = 'ignition' | 'burning' | 'diminishing' | 'embers' | 'smoke' | 'out';

export const IGNITION_SEC = 0.45;
export const EMBER_SEC = 1.5;
export const SMOKE_SEC = 1.7;
/** Never below this while the tile still burns: a fire that hurts must read as a fire. */
export const LIVE_FLOOR = 0.5;

export interface FireLife {
  /** turns left last seen (0 once expired) */
  remaining: number;
  /** the most turns left ever seen on this tile (sets what "full" means) */
  peak: number;
  /** eased intensity 0..1 (what is drawn) */
  level: number;
  /** seconds since the tile caught */
  age: number;
  /** seconds since it went out, or -1 while burning */
  outAge: number;
}

/**
 * A fire tile first seen. One with its full burn ahead (3+ turns: spells and spreading flames start at 3–4) just
 * caught and flares up; one seen late, already low, is shown as it is, with no flare.
 */
export function newFireLife(remaining: number): FireLife {
  const r = Math.max(1, remaining);
  const fresh = r >= 3;
  return { remaining: r, peak: Math.max(3, r), level: fresh ? 0 : liveTarget(r, 3), age: fresh ? 0 : IGNITION_SEC, outAge: -1 };
}

/** Target intensity for a tile with `remaining` turns left out of a `peak` (live fires only). */
export function liveTarget(remaining: number, peak: number): number {
  if (remaining <= 0) return 0;
  const p = Math.max(3, peak);
  const frac = Math.min(1, Math.max(0, (remaining - 1) / Math.max(1, p - 1)));
  return LIVE_FLOOR + (1 - LIVE_FLOOR) * frac;
}

/** A new turn count arrived from the game (same tile still burning, or re-lit). */
export function updateRemaining(life: FireLife, remaining: number): void {
  if (remaining > 0 && life.outAge >= 0) {
    // re-lit before the embers died: burn again from where the glow is
    life.outAge = -1;
    life.age = Math.min(life.age, IGNITION_SEC * 0.5);
  }
  life.remaining = Math.max(0, remaining);
  if (remaining > life.peak) life.peak = remaining;
}

/** The tile stopped burning (turns ran out, or water/frost put it out). */
export function extinguish(life: FireLife): void {
  if (life.outAge < 0) {
    life.outAge = 0;
    life.remaining = 0;
  }
}

export function fireStage(life: FireLife): FireStage {
  if (life.outAge >= 0) {
    if (life.outAge < EMBER_SEC) return 'embers';
    if (life.outAge < EMBER_SEC + SMOKE_SEC) return 'smoke';
    return 'out';
  }
  if (life.age < IGNITION_SEC) return 'ignition';
  return life.remaining / Math.max(3, life.peak) >= 0.6 ? 'burning' : 'diminishing';
}

export interface FireLook {
  stage: FireStage;
  /** tongue scale multiplier (0 = hidden) */
  flame: number;
  /** ground glow scale and opacity multipliers (the fire's light) */
  glowScale: number;
  glowOpacity: number;
  /** ember bed brightness 0..1 */
  ember: number;
  /** scorch bed opacity multiplier */
  scorch: number;
  /** sparks and smoke per second at this moment */
  sparkRate: number;
  smokeRate: number;
}

const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/** Advance a fire by dt seconds and return how it should look now. */
export function stepFire(life: FireLife, dt: number): FireLook {
  life.age += dt;
  if (life.outAge >= 0) life.outAge += dt;
  const target = life.outAge >= 0 ? 0 : liveTarget(life.remaining, life.peak);
  // ease toward the turn's intensity in about half a second (rising faster than falling)
  const k = 1 - Math.exp(-dt * (target > life.level ? 9 : 4.5));
  life.level += (target - life.level) * k;
  const stage = fireStage(life);
  const lv = life.level;
  switch (stage) {
    case 'ignition': {
      const t = life.age / IGNITION_SEC;
      const flare = Math.sin(Math.PI * Math.min(1, t)) * 0.35; // overshoot, then settle
      const grow = smooth(t * 1.6);
      return { stage, flame: Math.max(lv, grow) * (1 + flare), glowScale: 0.6 + 0.7 * grow + flare, glowOpacity: Math.min(1, 0.4 + grow * 0.8), ember: grow, scorch: grow, sparkRate: 14 * (1 - t) + 2, smokeRate: 0.5 };
    }
    case 'burning':
    case 'diminishing':
      return { stage, flame: lv, glowScale: 0.55 + 0.55 * lv, glowOpacity: 0.35 + 0.65 * lv, ember: 0.7 + 0.3 * lv, scorch: 1, sparkRate: 2.5 * lv * lv, smokeRate: 1.2 + 1.2 * (1 - lv) };
    case 'embers': {
      const t = life.outAge / EMBER_SEC;
      // tongues collapse fast (the danger is over), the bed and glow linger and fade
      const flame = Math.max(0, 1 - t * 4) * Math.min(lv + 0.15, LIVE_FLOOR) * 0.6;
      return { stage, flame, glowScale: 0.55 - 0.15 * t, glowOpacity: 0.32 * (1 - smooth(t)), ember: 0.75 * (1 - smooth(t)) + 0.08, scorch: 1, sparkRate: 0.9 * (1 - t), smokeRate: 2.2 };
    }
    case 'smoke': {
      const t = (life.outAge - EMBER_SEC) / SMOKE_SEC;
      return { stage, flame: 0, glowScale: 0.4, glowOpacity: 0, ember: 0.08 * (1 - t), scorch: 1 - 0.45 * smooth(t), sparkRate: 0, smokeRate: 1.4 * (1 - t) };
    }
    default:
      return { stage, flame: 0, glowScale: 0.4, glowOpacity: 0, ember: 0, scorch: 0.55, sparkRate: 0, smokeRate: 0 };
  }
}

/** Seconds a fire keeps animating after it goes out (embers + smoke). */
export const AFTERGLOW_SEC = EMBER_SEC + SMOKE_SEC;
