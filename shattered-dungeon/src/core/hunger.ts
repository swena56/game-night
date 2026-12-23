/**
 * Hunger, alongside the torch. The torch is still the run's clock (core/light.ts); hunger is a slower second need
 * and the only one that costs health. It never kills: starving bites stop at 1 HP. (A guttered torch costs sight,
 * regeneration and faster hunger, but no health.)
 *
 *   fed       0 .. PECKISH            nothing
 *   peckish   PECKISH .. HUNGRY       nothing yet (a nudge on the HUD)
 *   hungry    HUNGRY .. STARVING      no natural regeneration
 *   starving  STARVING .. HUNGER_MAX  blows land 10% softer, weapon charges and the Aegis Sigil recharge half as fast,
 *                                     and you lose 1 HP every STARVING_BITE_EVERY turns, never below 1 HP
 *
 * The two needs trade against each other:
 *   - Doused, you rest quietly in the dark and hunger creeps slower; once the torch gutters, the cold makes it faster.
 *   - Any food can be rendered into oil instead of eaten (`renderFood`): flame now, belly later.
 *
 * Pure rules shared by solo, co-op and the bots. Competitive matches skip hunger.
 */
import { artifactHungerMult } from './legendaries';
import { addFuel, effectiveStance } from './light';
import { has } from './talentPaths';
import type { Hero, Item } from './types';

export const HUNGER_MAX = 600;
export const HUNGER_PECKISH = 200;
export const HUNGER_HUNGRY = 350;
export const HUNGER_STARVING = 500;

/** Hunger per turn: a lit torch (bright or low) is the baseline; resting in the dark is slower; the cold is faster. */
export const HUNGER_RATE = { lit: 0.3, doused: 0.2, guttering: 0.45 } as const;

/** Damage multiplier while starving. */
export const STARVING_DAMAGE = 0.9;
/** Recharge multiplier (weapon charges, Aegis Sigil) while starving. */
export const STARVING_RECHARGE = 0.5;
/** While starving you lose 1 HP every this many turns, but never below 1 HP. */
export const STARVING_BITE_EVERY = 20;

/** How much each food takes off hunger. Anything unlisted fills FOOD_FILL_DEFAULT. */
export const FOOD_FILL: Record<string, number> = {
  ration: 300,
  pasty: 200,
  meat_pie: 450,
  honeyed_stew: 300,
  chargrilled_meat: 200,
  mystery_meat: 150,
  trail_jerky: 100,
  food_cistern_broth: 150,
  food_hearth_hardtack: 200,
  food_miners_stew: 400,
  food_conservatory_tea: 80,
  food_ash_flatbread: 200,
};
export const FOOD_FILL_DEFAULT = 150;

/** Oil from rendering one food into the torch, by how filling it is (a ration gives 120, a jerky 60). */
export const RENDER_OIL_MIN = 60;
export function renderOilFor(templateId: string): number {
  return Math.max(RENDER_OIL_MIN, Math.round((FOOD_FILL[templateId] ?? FOOD_FILL_DEFAULT) * 0.4));
}
/** Rendering takes this many turns. */
export const RENDER_DELAY = 2;

export type HungerStage = 'fed' | 'peckish' | 'hungry' | 'starving';

type Hungry = Pick<Hero, 'hunger'>;

export function hungerOf(h: Hungry): number {
  return Math.max(0, Math.min(HUNGER_MAX, h.hunger ?? 0));
}

export function hungerStage(h: Hungry): HungerStage {
  const v = hungerOf(h);
  if (v >= HUNGER_STARVING) return 'starving';
  if (v >= HUNGER_HUNGRY) return 'hungry';
  if (v >= HUNGER_PECKISH) return 'peckish';
  return 'fed';
}

export const HUNGER_LABEL: Record<HungerStage, string> = { fed: 'Fed', peckish: 'Peckish', hungry: 'Hungry', starving: 'Starving' };

export function isStarving(h: Hungry): boolean {
  return hungerOf(h) >= HUNGER_STARVING;
}

/** Natural regeneration stops once you are Hungry. */
export function hungerBlocksRegen(h: Hungry): boolean {
  return hungerOf(h) >= HUNGER_HUNGRY;
}

/** True on the turns starvation takes 1 HP: starving, above 1 HP, every STARVING_BITE_EVERY turns. */
export function starvationBites(h: Hungry & Pick<Hero, 'hp'>, turn: number): boolean {
  return isStarving(h) && h.hp > 1 && turn % STARVING_BITE_EVERY === 0;
}

/** Multiplier on weapon-charge and Aegis Sigil recharge. */
export function hungerRechargeMult(h: Hungry): number {
  return isStarving(h) ? STARVING_RECHARGE : 1;
}

/** Hunger for one turn at this hero's torch stance. */
export function hungerRateFor(h: Pick<Hero, 'hunger' | 'torchFuel' | 'torchStance'> & { talents?: Record<string, number> }): number {
  const st = effectiveStance(h);
  const guttering = st === 'doused' && (h.torchFuel ?? 1) <= 0;
  return guttering ? HUNGER_RATE.guttering : st === 'doused' ? HUNGER_RATE.doused : HUNGER_RATE.lit;
}

export type HungerWarning = 'peckish' | 'hungry' | 'starving' | null;

/** Tick hunger one turn (times `mult`). Returns the stage line crossed, if any. */
export function tickHunger(h: Hero, mult = 1): HungerWarning {
  const before = hungerOf(h);
  const after = Math.min(HUNGER_MAX, before + hungerRateFor(h) * mult * artifactHungerMult(h));
  h.hunger = after;
  if (before < HUNGER_STARVING && after >= HUNGER_STARVING) return 'starving';
  if (before < HUNGER_HUNGRY && after >= HUNGER_HUNGRY) return 'hungry';
  if (before < HUNGER_PECKISH && after >= HUNGER_PECKISH) return 'peckish';
  return null;
}

/** Take `amount` off hunger; returns how much it went down. */
export function feed(h: Hero, amount: number): number {
  const before = hungerOf(h);
  h.hunger = Math.max(0, before - Math.max(0, amount));
  return before - h.hunger;
}

/** How much a food fills (Thin Oil / On a Diet halves it through `mult`). */
export function foodFill(templateId: string, mult = 1): number {
  return Math.round((FOOD_FILL[templateId] ?? FOOD_FILL_DEFAULT) * mult);
}

/**
 * Render one food into the torch instead of eating it. Tallow Render (the talent that already turns meals into oil)
 * gets half as much again. The caller removes the item and spends RENDER_DELAY. Returns the oil the torch took.
 */
export function renderFood(hero: Hero, item: Item, log: (text: string, tone: 'positive' | 'info') => void): number {
  const base = renderOilFor(item.templateId);
  const oil = has(hero, 'hunt_tallow') ? Math.round(base * 1.5) : base;
  const got = addFuel(hero, oil);
  log(got > 0 ? `🫕 You render the ${item.name} down into lamp oil (+${Math.round(got)} oil).` : `You render the ${item.name}, but your torch is already full.`, got > 0 ? 'positive' : 'info');
  return got;
}

/** The log line for crossing a hunger stage (`who` is "You" in solo, a name in co-op). */
export function hungerWarningText(w: Exclude<HungerWarning, null>, who: string): { text: string; tone: 'info' | 'danger' } {
  const you = who === 'You';
  if (w === 'peckish') return { text: `🍞 ${you ? 'Your stomach rumbles' : `${who}'s stomach rumbles`}. Eat when it is safe.`, tone: 'info' };
  if (w === 'hungry') return { text: `🍞 ${you ? 'You are hungry' : `${who} is hungry`}: wounds no longer mend on their own. Eat something.`, tone: 'danger' };
  return { text: `⚠️ ${you ? 'You are starving' : `${who} is starving`}: blows land softer and charges come back slowly. Eat!`, tone: 'danger' };
}
