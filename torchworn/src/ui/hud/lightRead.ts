/**
 * What the HUD says about light and nerve, in one short line. The rules decide (core/light.ts, core/sanity.ts); this
 * only picks the words, so it can be tested without a screen.
 */
import { effectiveStance, noticeRange, TORCH_DYING, TORCH_LOW, type TorchStance } from '../../core/light';
import type { Hero } from '../../core/types';
import { LIGHT_PROFILES } from '../../core/illumination';
import type { SanityOutlook } from '../../core/sanity';

export interface LightRead {
  text: string;
  tone: 'calm' | 'warn' | 'crit';
  /** True when no light of any kind reaches the hero: not the same as a doused torch beside a fire. */
  pitchDark: boolean;
}

export function lightRead(o: { fuel: number; stance: TorchStance; turnsLeft: number | null; look: SanityOutlook | null }): LightRead | null {
  const { fuel, stance, turnsLeft, look } = o;
  const band = look?.band ?? null;
  const lit = band === 'warm' || band === 'steady' || band === 'refuge';
  const by = look?.light.main ? LIGHT_PROFILES[look.light.main.kind].label : null;
  const own = look?.light.main?.kind === 'torch';
  const pitchDark = band === 'dark';
  if (stance !== 'doused') {
    if (turnsLeft !== null && fuel <= TORCH_LOW) {
      return { text: `Torch out in ${turnsLeft} turn${turnsLeft === 1 ? '' : 's'}`, tone: fuel <= TORCH_DYING ? 'crit' : 'warn', pitchDark };
    }
    return null;
  }
  const torch = fuel <= 0 ? 'Torch burnt out' : 'Torch doused';
  if (lit && by && !own) return { text: `${torch}, lit by ${by}`, tone: 'calm', pitchDark: false };
  if (pitchDark) return { text: `${torch}, no light`, tone: 'crit', pitchDark: true };
  if (band === 'dim') return { text: `${torch}, faint light`, tone: 'warn', pitchDark: false };
  if (band === 'weak') return { text: `${torch}, cold light`, tone: 'warn', pitchDark: false };
  return { text: torch, tone: fuel <= 0 ? 'crit' : 'warn', pitchDark: false };
}

export interface SeenRead { range: number; tone: 'calm' | 'warn'; explain: string }

/** How far off most foes pick the hero out right now, and what each flame would make of it: the price of light, in tiles. */
export function seenRead(hero: Hero, revealed: boolean): SeenRead {
  const at = (torchStance: TorchStance) => noticeRange({ ...hero, torchStance }, revealed, false);
  const range = noticeRange(hero, revealed, false);
  const dark = effectiveStance(hero) === 'doused';
  const explain = revealed && dark
    ? `Foes can see you from ${range} tiles: the light around you gives you away. Step out of it to hide.`
    : `Foes can see you from ${range} tiles. Bright ${at('bright')}, Low ${at('low')}, Doused ${at('doused')}. Sleepers don't wake to a doused or sneaking hero who keeps two tiles off.`;
  return { range, tone: revealed && dark ? 'warn' : 'calm', explain };
}

/** Where the mind is heading, only while that matters: null when it is whole and steady. */
export function mindRead(look: SanityOutlook, tier: number): { text: string; tone: 'calm' | 'warn' | 'crit' } | null {
  if (look.trend === 'falling') {
    if (look.grace > 0) return { text: `Nerve holds ${look.grace} turn${look.grace === 1 ? '' : 's'}`, tone: 'warn' };
    return { text: `Sanity −${Math.abs(look.rate).toFixed(1)} a turn`, tone: tier >= 2 ? 'crit' : 'warn' };
  }
  if (tier > 0 && look.trend === 'rising') return { text: `Sanity +${look.rate.toFixed(1)} a turn`, tone: 'calm' };
  if (tier >= 2) return { text: 'No recovery here', tone: 'warn' };
  return null;
}

/** What to do about it, for the tap-through explanation. */
export function mindAdvice(look: SanityOutlook, tier: number, fuel: number): string {
  if (look.trend === 'rising' || (tier === 0 && look.trend !== 'falling')) return '';
  return fuel > 0 ? 'Light your torch, or stand by a fire, to recover.' : 'Refuel the torch, or stand by a fire, to recover.';
}
