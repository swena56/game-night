/**
 * One turn of the dark for one hero, in order: what light reaches them (illumination.ts), what it does to their mind
 * (sanity.ts), what they imagine (psyche.ts), what comes (hollow.ts), and what they notice (discovery.ts). Both engines call this once per hero per
 * committed world turn, after the torch has burned; competitive matches never do.
 */
import { tickHollow, type HollowCtx } from '../hollow';
import { psycheCue } from '../psyche';
import { darkProfile, restoreSanity, SANITY, sanityOf, sanityWarning, tickSanity, type SanityTick } from '../sanity';
import { addFuel, torchFuel } from '../light';
import type { Hero } from '../types';
import { tickDiscoveries } from './discovery';
import { spendOne } from './items';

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
  burnCharm(ctx, hero, who);
  const cue = psycheCue(floor, hero, ctx.turn);
  if (cue) {
    ctx.events.emit({ type: 'psyche', heroId: hero.id, cue: cue.kind, tier: cue.tier, x: cue.x, y: cue.y });
    if (cue.text && who === 'You') ctx.log(cue.text, 'info');
  }
  tickHollow(ctx, hero, t.outlook, who);
  tickDiscoveries(ctx, hero, allies);
  return t;
}

export const CHARM = { sanityUnder: 20, sanity: 25, ward: 15, oil: 150 } as const;

/** A Keeper's Charm goes up in place of the hero: the torch out, or a mind about to be. One burns at a time. */
export function burnCharm(ctx: Pick<HollowCtx, 'log'>, hero: Hero, who = 'You'): boolean {
  const out = torchFuel(hero) <= 0 && !hero.singleLight;
  if (!out && sanityOf(hero) >= CHARM.sanityUnder) return false;
  const charm = hero.inventory.find((i) => i.templateId === 'keepers_charm');
  if (!charm || hero.hp <= 0) return false;
  spendOne(hero, charm);
  const oil = hero.singleLight ? 0 : Math.round(addFuel(hero, CHARM.oil));
  const mind = Math.round(restoreSanity(hero, CHARM.sanity));
  hero.sanityWard = Math.max(hero.sanityWard ?? 0, CHARM.ward);
  ctx.log(`🪢 ${who === 'You' ? 'Your' : `${who}'s`} Keeper's Charm catches light by itself and is gone (${[oil > 0 ? `+${oil} oil` : '', mind > 0 ? `+${mind} sanity` : ''].filter(Boolean).join(', ')}).`, 'positive');
  return true;
}

/** A hot meal steadies the nerves a little (food.ts). */
export function mealComfort(hero: Hero, log: (t: string, tone: 'info' | 'positive') => void): void {
  const got = Math.round(restoreSanity(hero, SANITY.mealRestore));
  if (got > 0) log(`🍞 Something warm in you. The dark backs off a step (+${got} sanity).`, 'positive');
}
