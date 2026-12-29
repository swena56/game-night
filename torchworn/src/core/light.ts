/**
 * Gameplay depth phase 2: the torch. It replaces hunger as the run's clock, and how brightly it burns is a choice.
 *
 *   bright  full sight, burns 1 a turn; foes spot you from afar; light-shy foes fight badly in your light
 *   low     shorter sight, burns half as fast; foes notice you a little closer
 *   doused  sight 2 (plus whatever a lit sconce shows); burns nothing; foes only notice you close up unless you stand
 *           in firelight; surprise blows hit harder; light-shy foes like the dark
 *
 * At 0 fuel the torch gutters: forced dark, worse aim, and the old starvation drain (same grace floor, same rate), so
 * the run's pressure is unchanged when nobody tends the flame. Pure rules shared by solo, co-op and the bots.
 */
import { relicBurnMult, relicFuelFloor, relicNoticeBonus } from './relics';
import { artifactBurnMult, artifactNoticeBonus, emberBoxRelight } from './legendaries';
import { gearStat } from './gearMods';
import { burnMultFor, has } from './talentPaths';
import { HUNTERS_NOTICE } from './oils';
import { knob } from './tuning';
import type { DungeonFloor, Hero } from './types';

type Talented = { talents?: Record<string, number> };

export type TorchStance = 'bright' | 'low' | 'doused';

/** Fuel scale matches the old hunger scale (450 turns of bright light), so the clock's pacing carries over. */
export const TORCH_MAX = 450;
/** Fuel at or below this shows the "low on oil" warning (the old "hungry" line at 300 hunger). */
export const TORCH_LOW = 150;
/** Fuel at or below this is the urgent warning (the old "ravenous" line at 360 hunger). */
export const TORCH_DIM = 90;
/** A trimmed wick (#2614) burns this much of the usual oil. */
export const TORCH_LONG_BURN = 0.8;
/** One flask of lamp oil (the old ration's 300). */
export const OIL_FLASK = 300;
/** Kindling a cold wall sconce tops up the torch from it, once per sconce. */
export const SCONCE_KINDLE = 120;

export const STANCE_BURN: Record<TorchStance, number> = { bright: 1, low: 0.5, doused: 0 };
/** How far foes can pick you out by your light (line of sight still needed). */
export const STANCE_NOTICE: Record<TorchStance, number> = { bright: 8, low: 6, doused: 2 };
/** Light-drawn foes come from further off to a bright flame. */
export const DRAWN_NOTICE_BRIGHT = 10;
/** Sight radius cap when doused (lit areas in line of sight still show). */
export const DOUSED_VIEW = 2;
/** Sight is cut by this much on low (never below 4). */
export const LOW_VIEW_CUT = 3;
/** Surprise blows from the dark hit this much harder. */
export const DARK_SURPRISE_MULT = 1.25;
/** Light-shy foes: accuracy against a bright hero, and against a doused one. */
export const SHY_ACC_BRIGHT = 0.8;
export const SHY_ACC_DARK = 1.2;
/** Aim while guttering. */
export const GUTTER_ACC = 0.85;

/** Fuel left (old saves and heroes made before phase 2 are read from their hunger). */
export function torchFuel(h: Pick<Hero, 'torchFuel' | 'hunger'>): number {
  if (typeof h.torchFuel === 'number') return h.torchFuel;
  return Math.max(0, TORCH_MAX - (h.hunger ?? 0));
}

export function isGuttering(h: Pick<Hero, 'torchFuel' | 'hunger'>): boolean {
  return torchFuel(h) <= 0;
}

/** The stance in force: a guttering torch is dark whatever was chosen. */
export function effectiveStance(h: Pick<Hero, 'torchFuel' | 'hunger' | 'torchStance'>): TorchStance {
  if (isGuttering(h)) return 'doused';
  return h.torchStance ?? 'bright';
}

/** Sight radius for this hero, from its base view distance. */
export function torchViewRadius(h: Pick<Hero, 'torchFuel' | 'hunger' | 'torchStance'> & Partial<Pick<Hero, 'oilTurns' | 'gusting' | 'sporeTurns' | 'torchCraft'>> & Talented, baseView: number): number {
  // TODO #11: Lumen oil throws the light two tiles farther while it lasts
  const lumen = (h.oilTurns?.lumen ?? 0) > 0 ? 2 : 0;
  // TODO #12: a wind gust blows the flame in, a tile shorter
  const gust = h.gusting ? 1 : 0;
  // TODO #15: puff-shroom spores cloud the flame, one tile shorter
  const spores = (h.sporeTurns ?? 0) > 0 ? 1 : 0;
  const wide = h.torchCraft?.pick === 'wide' && effectiveStance(h) !== 'doused' ? 1 : 0; // #2614
  return Math.max(1, torchViewRadiusBase(h, baseView) + wide + lumen - gust - spores);
}

function torchViewRadiusBase(h: Pick<Hero, 'torchFuel' | 'hunger' | 'torchStance'> & Talented, baseView: number): number {
  const st = effectiveStance(h);
  // phase 3: Starlit / Gloomborn see a little in the dark; Keen Nose loses nothing on low
  if (st === 'doused') return Math.min(baseView, has(h, 'mage_starlit') || has(h, 'ks_gloomborn') ? 3 : DOUSED_VIEW);
  if (st === 'low' && !has(h, 'hunt_keen_nose')) return Math.max(Math.min(baseView, 4), baseView - LOW_VIEW_CUT);
  return baseView;
}

/** How far a foe can pick this hero out (before line of sight). Standing in firelight shows you like a bright torch. */
export function noticeRange(h: Pick<Hero, 'torchFuel' | 'hunger' | 'torchStance'> & Talented, inFirelight: boolean, lightDrawn: boolean, floor?: DungeonFloor): number {
  const own = effectiveStance(h);
  if (!inFirelight) {
    // phase 3: a Gloomwalker in the dark is only noticed up close; a Flamekeeper's bright flame carries like a low one
    if (own === 'doused' && has(h, 'rogue_gloomwalk')) return 1;
    if (own === 'bright' && has(h, 'ks_flamekeeper')) return STANCE_NOTICE.low;
  }
  const st = inFirelight ? 'bright' : own;
  // round 2: a Glass Lantern's bright flame shows from further off
  const lantern = relicNoticeBonus(h as { runRelics?: string[] }, own) + artifactNoticeBonus(h as { inventory?: Hero['inventory'] }, own) + ((h as Hero).equipment ? gearStat(h as Hero, 'notice', { floor }) : 0) + ((h as Hero).trial?.notice ?? 0);
  // Hunter's Tallow shades the flame in your hand; firelight on the wall shows you all the same
  const shaded = !inFirelight && own !== 'doused' && ((h as Hero).oilTurns?.hunters ?? 0) > 0 ? HUNTERS_NOTICE : 0;
  if (st === 'bright' && lightDrawn) return DRAWN_NOTICE_BRIGHT + lantern + shaded;
  const n = STANCE_NOTICE[st] + lantern;
  return shaded ? Math.max(1, n + shaded) : n;
}

/** Write fuel back, clamped. */
export function setFuel(h: Hero, fuel: number): void {
  h.torchFuel = Math.max(0, Math.min(TORCH_MAX, fuel));
}

/** Add fuel; returns how much the torch actually took. */
export function addFuel(h: Hero, amount: number): number {
  const before = torchFuel(h);
  if (h.singleLight && amount > 0) return 0;
  setFuel(h, before + amount);
  return torchFuel(h) - before;
}

export type BurnWarning = 'low' | 'dim' | 'dying' | 'gutter' | 'ember' | null;

/** Oil left when the flame gives its last warning: about 25 turns at Bright, twice that at Low. */
export const TORCH_DYING = 25;

/** Oil one turn costs at a stance, with everything the hero carries counted. */
export function burnPerTurn(h: Hero, st: TorchStance = h.torchStance ?? 'bright', mult = 1): number {
  return STANCE_BURN[st] * mult * knob('torchBurn') * burnMultFor(h, st) * relicBurnMult(h) * artifactBurnMult(h) * gearStat(h, 'burn') * (h.torchCraft?.pick === 'long' ? TORCH_LONG_BURN : 1) * (h.aid?.burn ?? 1);
}

/** Turns of light left at this stance, or null when nothing is burning (doused, out, sealed, or a flame that can't die). */
export function torchTurnsLeft(h: Hero, mult = 1): number | null {
  const fuel = torchFuel(h);
  if (fuel <= 0 || h.lanternSealed || effectiveStance(h) === 'doused' || relicFuelFloor(h) > 0) return null;
  const rate = burnPerTurn(h, h.torchStance ?? 'bright', mult);
  return rate > 0 ? Math.ceil(fuel / rate) : null;
}

/**
 * Burn one turn of fuel at the hero's stance (times `mult`, e.g. Thin Oil). Returns the warning line crossed, if any.
 * Fractional burns accumulate exactly (fuel is a float internally; the meter rounds).
 */
export function burnTorch(h: Hero, mult = 1): BurnWarning {
  const before = torchFuel(h);
  if (before <= 0) {
    h.torchFuel = 0;
    return null;
  }
  if (h.lanternSealed) return null; // Drain Lantern: shut tight while its bearer wades
  const st = h.torchStance ?? 'bright';
  // round 2 relics: Quicksilver / Ember Tongue burn more; a Cinder Heart never lets the flame go out
  const after = Math.max(relicFuelFloor(h), before - burnPerTurn(h, st, mult));
  h.torchFuel = after;
  if (before > 0 && after <= 0) {
    // Pilgrim's Ember Box (legendary): the ember relights a guttering torch, once, then must rekindle
    const relight = emberBoxRelight(h);
    if (relight > 0) {
      h.torchFuel = relight;
      return 'ember';
    }
    return 'gutter';
  }
  if (before > TORCH_DYING && after <= TORCH_DYING) return 'dying';
  if (before > TORCH_DIM && after <= TORCH_DIM) return 'dim';
  if (before > TORCH_LOW && after <= TORCH_LOW) return 'low';
  return null;
}

export const STANCE_LABEL: Record<TorchStance, string> = { bright: 'Bright', low: 'Low', doused: 'Doused' };

/** Next stance in the toggle cycle (bright → low → doused → bright). */
export function nextStance(st: TorchStance): TorchStance {
  return st === 'bright' ? 'low' : st === 'low' ? 'doused' : 'bright';
}
