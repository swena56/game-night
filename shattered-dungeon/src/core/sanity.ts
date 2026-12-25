/**
 * Sanity: a second reading of the torch. The torch decides what you see; sanity is what the dark does to you while
 * you can't. It runs 0..100, moves only on turns the hero actually spends (menus, reading and thinking are free, and
 * so is a closed laptop), and it never touches health, damage, items or anything the interface reports.
 *
 * What low sanity does is draw attention (hollow.ts) and colour what you see and hear (psyche.ts). It is pressure, not
 * a death timer.
 *
 * Pure rules, shared by solo and co-op. Competitive matches skip all of it. Every number is in SANITY.
 */
import { illuminationAt, isRefuge, LIGHT_PROFILES, torchStrength, BAND_LINES, type Illumination, type LightBand, type LightKind } from './illumination';
import { gearStat } from './gearMods';
import { effectiveStance } from './light';
import { GRAVEWAX_CALM } from './oils';
import { hasRelic } from './relics';
import { has } from './talentPaths';
import { knob } from './tuning';
import type { DungeonFloor, EnemyKind, Hero, RegionId } from './types';

export const SANITY = {
  max: 100,
  /** Change per turn by the light at the hero's feet, before region and resistance. */
  rate: { dark: -2, dim: -0.75, weak: -0.25, steady: 0, warm: 1.5, refuge: 3 },
  /** Turns of bad light before it starts to cost anything. */
  grace: 5,
  /** Each turn of good light takes this many off the count, so ducking in and out of the light doesn't reset it. */
  graceRecovery: 2,
  /** Comfort a floor can give for free (hearths, refuges, overlapping wall fires), in sanity, per hero. */
  solacePerFloor: 60,
  /** No stack of resistances stops the dark altogether. */
  minResist: 0.15,
  /** A steadying draught: how much it gives back, and how long it shields. */
  cordialRestore: 35,
  cordialWard: 25,
  wardMult: 0.25,
  /** A meal steadies you a little, once in a while. */
  mealRestore: 8,
  candleTurns: 40,
} as const;

export type SanityState = 'composed' | 'uneasy' | 'disturbed' | 'terrified' | 'fractured';
export const SANITY_STATES: readonly { id: SanityState; min: number; label: string; color: string; blurb: string }[] = [
  { id: 'composed', min: 80, label: 'Composed', color: '#a7f3d0', blurb: 'Your mind is your own.' },
  { id: 'uneasy', min: 60, label: 'Uneasy', color: '#fde68a', blurb: 'The dark has begun to have a shape.' },
  { id: 'disturbed', min: 40, label: 'Disturbed', color: '#fdba74', blurb: 'You hear things that are not there. Something may hear you back.' },
  { id: 'terrified', min: 20, label: 'Terrified', color: '#fb923c', blurb: 'The Hollow can find you like this. Get to a light.' },
  { id: 'fractured', min: 0, label: 'Fractured', color: '#f87171', blurb: 'The Hollow knows where you are. Any real light will hold it off.' },
];

/** 0 composed .. 4 fractured. */
export function sanityTier(v: number): 0 | 1 | 2 | 3 | 4 {
  return SANITY_STATES.findIndex((s) => v >= s.min) as 0 | 1 | 2 | 3 | 4;
}
export function sanityOf(h: Pick<Hero, 'sanity'>): number {
  return Math.max(0, Math.min(SANITY.max, h.sanity ?? SANITY.max));
}
export function sanityState(h: Pick<Hero, 'sanity'>) {
  return SANITY_STATES[sanityTier(sanityOf(h))];
}

/**
 * How each region wears on a mind, apart from how bright it is. `drain` scales losses, `mend` scales recovery and
 * `hollow` how quickly the dark there takes notice (hollow.ts). The first floors go easy.
 */
export interface DarkProfile {
  drain: number;
  mend: number;
  hollow: number;
  /** Said once, the first time the dark starts to bite in this region. */
  line: string;
}
export const REGION_DARK: Record<RegionId, DarkProfile> = {
  sewers: { drain: 0.7, mend: 1, hollow: 0.6, line: 'The water goes on dripping where you cannot see it.' },
  prison: { drain: 0.9, mend: 1, hollow: 0.9, line: 'Without a light, every cell might have someone in it.' },
  caves: { drain: 0.85, mend: 1, hollow: 0.8, line: 'The crystal shows you the walls. It does not keep you company.' },
  metropolis: { drain: 1, mend: 0.95, hollow: 1.1, line: 'A city this size should not be this quiet.' },
  halls: { drain: 1.15, mend: 0.85, hollow: 1.3, line: 'The dark here is older than the halls. It leans in.' },
};
export function darkProfile(floor: Pick<DungeonFloor, 'depth' | 'region'>): DarkProfile {
  const p = REGION_DARK[floor.region] ?? REGION_DARK.sewers;
  return floor.depth <= 2 ? { ...p, drain: p.drain * 0.7, hollow: p.hollow * 0.7 } : p;
}

/**
 * How far a torch in the hand settles a mind, by region. The flame that keeps the dark off was also a full cure, so with
 * oil in the pack sanity never moved (the middle run in 120 never dropped below 100). Deeper down, only a place with a
 * fire of its own, a candle or a draught mends the rest. A torch never takes anything away.
 */
export const TORCH_STEADIES: Record<RegionId, number> = { sewers: 100, prison: 90, caves: 85, metropolis: 80, halls: 75 };

/** Lights that are a place, not something you carry. */
const PLACES = new Set<LightKind>(['wall_torch', 'sconce', 'hearth', 'brazier', 'candle']);

/** Creatures that get into a hero's head: what each blow or spell that hurts costs in sanity. */
export const MIND_BITE: Partial<Record<EnemyKind, number>> = { necromancer: 5, dwarf_warlock: 5, succubus: 8, evil_eye: 12 };

/** Share of the dark's cost this hero feels: class and talents, relics and rings, then any draught at work. */
export function darknessMult(h: Hero, floor?: DungeonFloor): number {
  let m = 1;
  if (h.heroClass === 'rogue') m *= 0.75;
  if (h.heroClass === 'cleric') m *= 0.85;
  if (has(h, 'rogue_gloomwalk')) m *= 0.6;
  if (has(h, 'mage_starlit')) m *= 0.7;
  if (has(h, 'ks_gloomborn')) m *= 0.5;
  if (hasRelic(h, 'moth_wing') || hasRelic(h, 'shadow_warden')) m *= 0.75;
  if (h.equipment.ring?.templateId === 'ring_gloam') m *= 0.5;
  m *= gearStat(h, 'sanityLoss', { floor });
  if ((h.oilTurns?.gravewax ?? 0) > 0) m *= GRAVEWAX_CALM;
  m *= h.trial?.drain ?? 1;
  if ((h.sanityWard ?? 0) > 0) m *= SANITY.wardMult;
  return Math.max(SANITY.minResist, m) * knob('sanityLoss');
}

/** What the light is doing to this hero's mind, for the rules and for the HUD to explain. */
export interface SanityOutlook {
  light: Illumination;
  band: LightBand | 'refuge';
  /** Sanity per turn at this spot, once any grace has run out. */
  rate: number;
  /** This recovery draws on the floor's free comfort (solacePerFloor). */
  free: boolean;
  trend: 'rising' | 'steady' | 'falling';
  /** Turns of grace left before a loss starts (0 when it has, or when the light is good). */
  grace: number;
  /** How far a carried torch settles the mind in this region (TORCH_STEADIES). */
  most: number;
  /** The main reason, in a few words. */
  reason: string;
}

export function sanityOutlook(floor: DungeonFloor, h: Hero, allies: readonly Hero[] = []): SanityOutlook {
  const light = illuminationAt(floor, h.x, h.y, { hero: h, allies });
  const region = darkProfile(floor);
  const refuge = isRefuge(floor, h.x, h.y, light);
  const band: SanityOutlook['band'] = refuge ? 'refuge' : light.band;
  const cur = sanityOf(h);
  let rate: number = SANITY.rate[band];
  let reason = '';
  const main = light.main ? LIGHT_PROFILES[light.main.kind].label : '';
  let free = false;
  if (rate > 0) {
    // Recovery is paid for in oil or wax. A place's own comfort (a refuge, wall fires overlapping) is free, so each
    // floor has only so much of it: waiting in a lit shop is not a cure.
    const paid = torchStrength(h) >= BAND_LINES.steady || light.sources.some((s) => s.kind === 'candle' || s.kind === 'ally_torch');
    free = refuge || !paid;
    reason = refuge ? 'a safe, lit place' : main;
    if (free && solaceLeft(floor, h) <= 0) {
      free = false;
      if (paid && light.band === 'warm') rate = SANITY.rate.warm;
      else rate = 0;
      reason = rate > 0 ? main : 'this place has no more comfort to give';
    }
    const most = TORCH_STEADIES[floor.region] ?? SANITY.max;
    if (rate > 0 && cur >= most && cur < SANITY.max && !refuge) {
      if (!light.sources.some((s) => PLACES.has(s.kind))) {
        rate = 0;
        reason = 'a torch steadies you only so far down here; a fire would do more';
      } else if (!light.sources.some((s) => s.kind === 'candle')) {
        // above what the torch can do, it is the place that mends, out of what the floor has to give
        free = solaceLeft(floor, h) > 0;
        if (!free) {
          rate = 0;
          reason = 'this place has no more comfort to give';
        }
      }
    }
    rate = cur >= SANITY.max ? 0 : rate * region.mend * gearStat(h, 'sanityGain');
  } else if (rate < 0) {
    rate *= region.drain * darknessMult(h, floor);
    const out = effectiveStance(h) === 'doused';
    reason = band === 'dark' ? (out ? 'no light reaches you' : 'your flame is failing')
      : band === 'dim' ? (main ? `only ${main}, and faint` : 'the light is too dim')
        : `${main || 'this light'} gives no comfort`;
    if ((h.sanityWard ?? 0) > 0) reason += ', but the cordial holds';
    if (cur <= 0) rate = 0;
  } else {
    reason = `${main || 'the light'} holds the dark off`;
  }
  const grace = SANITY.rate[band] < 0 ? Math.max(0, SANITY.grace - (h.darkTurns ?? 0)) : 0;
  return { light, band, rate, free, trend: rate > 0 ? 'rising' : rate < 0 ? 'falling' : 'steady', grace, most: TORCH_STEADIES[floor.region] ?? SANITY.max, reason };
}

export function solaceLeft(floor: Pick<DungeonFloor, 'solace'>, h: Pick<Hero, 'id'>): number {
  return Math.max(0, SANITY.solacePerFloor - (floor.solace?.[h.id] ?? 0));
}

const tidy = (v: number) => Math.round(Math.max(0, Math.min(SANITY.max, v)) * 100) / 100;

export interface SanityTick {
  before: number;
  after: number;
  outlook: SanityOutlook;
  /** Entered a worse (or better) state this turn. */
  worse: SanityState | null;
  better: SanityState | null;
  /** The turn the grace ran out and the dark first bit on this floor. */
  bit: boolean;
}

/** One committed turn. Call once per hero per world turn, after the torch has burned. */
export function tickSanity(floor: DungeonFloor, h: Hero, allies: readonly Hero[] = []): SanityTick {
  const before = sanityOf(h);
  const outlook = sanityOutlook(floor, h, allies);
  const losing = SANITY.rate[outlook.band] < 0;
  const turns = h.darkTurns ?? 0;
  h.darkTurns = losing ? turns + 1 : Math.max(0, turns - SANITY.graceRecovery);
  let after = before;
  if (losing) {
    if (turns >= SANITY.grace) after = tidy(before + outlook.rate);
  } else if (outlook.rate > 0) {
    after = tidy(before + outlook.rate);
    if (outlook.free) (floor.solace ??= {})[h.id] = tidy((floor.solace[h.id] ?? 0) + after - before);
  }
  h.sanity = after;
  if ((h.sanityWard ?? 0) > 0) h.sanityWard = h.sanityWard! - 1;
  const a = sanityTier(before);
  const b = sanityTier(after);
  return {
    before, after, outlook,
    worse: b > a ? SANITY_STATES[b].id : null,
    better: b < a ? SANITY_STATES[b].id : null,
    bit: losing && turns === SANITY.grace && after < before,
  };
}

/** Give sanity back (a draught, a meal, a Hollow driven off). Returns how much was gained. */
export function restoreSanity(h: Hero, amount: number): number {
  const before = sanityOf(h);
  h.sanity = tidy(before + amount * gearStat(h, 'sanityGain'));
  return h.sanity - before;
}

/** The log line for crossing into a worse state. `who` is "You", or a co-op player's name. */
export function sanityWarning(s: SanityState, who: string): { text: string; tone: 'info' | 'danger' } {
  const you = who === 'You';
  switch (s) {
    case 'uneasy':
      return { text: `🕯️ ${you ? 'You are' : `${who} is`} uneasy. Light a torch, or stand near a fire, to settle.`, tone: 'info' };
    case 'disturbed':
      return { text: `⚠️ ${you ? 'You are' : `${who} is`} disturbed. Not every sound in the dark is real now.`, tone: 'danger' };
    case 'terrified':
      return { text: `⚠️ ${you ? 'You are' : `${who} is`} terrified. The Hollow comes for minds like this. Find light: any fire will hold it off.`, tone: 'danger' };
    default:
      return { text: `⚠️ ${you ? 'Your mind is' : `${who}'s mind is`} fracturing. Get to a light now.`, tone: 'danger' };
  }
}

/** Old saves kept a hidden dread meter that ran the other way. */
export function migrateSanity(h: Hero & { dread?: number }): void {
  if (typeof h.sanity !== 'number' || !Number.isFinite(h.sanity)) h.sanity = tidy(SANITY.max - (h.dread ?? 0));
  delete h.dread;
}
