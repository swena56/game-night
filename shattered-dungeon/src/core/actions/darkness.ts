/**
 * One turn of the dark for one hero, in order: what light reaches them (illumination.ts), what it does to their mind
 * (sanity.ts), what they imagine (psyche.ts), what comes (hollow.ts), and what they notice (discovery.ts). Both engines call this once per hero per
 * committed world turn, after the torch has burned; competitive matches never do.
 */
import { tickHollow, type HollowCtx } from '../hollow';
import { psycheCue } from '../psyche';
import { darkProfile, restoreSanity, SANITY, sanityWarning, tickSanity, type SanityTick } from '../sanity';
import type { Hero } from '../types';
import { tickDiscoveries } from './discovery';

export function tickDarkness(ctx: HollowCtx, hero: Hero, who = 'You'): SanityTick {
  const { floor } = ctx;
  const allies = ctx.heroes().filter((h) => h.id !== hero.id);
  const t = tickSanity(floor, hero, allies);
  if (t.bit && !floor.spokeDark) {
    floor.spokeDark = true;
    ctx.log(`🕯️ ${darkProfile(floor).line}`, 'info');
  }
  if (t.worse) {
    const w = sanityWarning(t.worse, who);
    ctx.log(w.text, w.tone);
  } else if (t.better === 'composed') {
    ctx.log(`✨ ${who === 'You' ? 'Your mind steadies' : `${who}'s mind steadies`}. The dark is only dark again.`, 'positive');
  }
  const cue = psycheCue(floor, hero, ctx.turn);
  if (cue) {
    ctx.events.emit({ type: 'psyche', heroId: hero.id, cue: cue.kind, tier: cue.tier, x: cue.x, y: cue.y });
    if (cue.text && who === 'You') ctx.log(cue.text, 'info');
  }
  tickHollow(ctx, hero, t.outlook, who);
  tickDiscoveries(ctx, hero, allies);
  return t;
}

/** A hot meal steadies the nerves a little (food.ts). */
export function mealComfort(hero: Hero, log: (t: string, tone: 'info' | 'positive') => void): void {
  const got = Math.round(restoreSanity(hero, SANITY.mealRestore));
  if (got > 0) log(`🍞 Something warm in you. The dark backs off a step (+${got} sanity).`, 'positive');
}
