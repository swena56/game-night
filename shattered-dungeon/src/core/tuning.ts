/**
 * Balance knobs: the few numbers a controlled experiment turns, in one validated, versioned place.
 *
 * Every knob multiplies a rule that keeps its own table (economy.ts, sanity.ts, lateFoes.ts...), and every knob is 1 in
 * the shipped game: `SHIPPED` at 1 is the game as tuned. Only the simulator turns them (`withTuning`), so an experiment
 * can never leak into a player's run. To adopt a result, change the table the knob stands for and leave the knob at 1.
 *
 * Bump TUNING_VERSION when a balance table changes, so reports from before and after are not mixed up.
 */
export const TUNING_VERSION = '2026-12-24.2';

export interface KnobDef {
  what: string;
  min: number;
  max: number;
  /** the table to edit when an experiment is adopted */
  source: string;
}

export const KNOBS = {
  foeHealth: { what: 'health of ordinary foes', min: 0.25, max: 4, source: 'content.ts, lateFoes.ts' },
  foeDamage: { what: 'damage of ordinary foes', min: 0.25, max: 4, source: 'content.ts, lateFoes.ts' },
  lateHealth: { what: 'extra health of foes on floors 16-20 (0 = none, 1 = as shipped)', min: 0, max: 3, source: 'lateFoes.ts' },
  lateDamage: { what: 'extra damage of foes on floors 16-20 (0 = none, 1 = as shipped)', min: 0, max: 3, source: 'lateFoes.ts' },
  bossHealth: { what: 'health of guardians on their own floor', min: 0.25, max: 4, source: 'GUARDIAN_VIGOR in dungeon.ts' },
  bossDamage: { what: 'damage of guardians', min: 0.25, max: 4, source: 'GUARDIAN_MIGHT in dungeon.ts' },
  foeCount: { what: 'foes placed on an ordinary floor', min: 0.25, max: 2, source: 'dungeon.ts' },
  shopPrice: { what: "a merchant's asking price", min: 0.25, max: 4, source: 'economy.ts' },
  goldIncome: { what: 'coin carried by foes and guardians', min: 0, max: 4, source: 'economy.ts' },
  lootLuck: { what: 'luck of rarity rolls', min: 0, max: 4, source: 'itemRarity.ts' },
  torchBurn: { what: 'oil the torch burns', min: 0, max: 4, source: 'light.ts' },
  sanityLoss: { what: 'sanity lost to the dark', min: 0, max: 4, source: 'sanity.ts' },
} as const satisfies Record<string, KnobDef>;

export type Knob = keyof typeof KNOBS;
export type Tuning = Record<Knob, number>;

const names = Object.keys(KNOBS) as Knob[];
export const SHIPPED: Readonly<Tuning> = Object.freeze(Object.fromEntries(names.map((k) => [k, 1])) as Tuning);

let active: Readonly<Tuning> = SHIPPED;

/** The value a rule should multiply by right now. */
export function knob(k: Knob): number {
  return active[k];
}

/** Problems with a set of overrides; empty when it can be used. */
export function tuningErrors(t: Record<string, unknown>): string[] {
  const errs: string[] = [];
  for (const [k, v] of Object.entries(t)) {
    const def = (KNOBS as Record<string, KnobDef>)[k];
    if (!Object.prototype.hasOwnProperty.call(KNOBS, k)) errs.push(`unknown knob "${k}" (known: ${names.join(', ')})`);
    else if (typeof v !== 'number' || !Number.isFinite(v)) errs.push(`${k}: ${String(v)} is not a number`);
    else if (v < def.min || v > def.max) errs.push(`${k}: ${v} is outside ${def.min}-${def.max}`);
  }
  return errs;
}

/** Simulator only: turn knobs, and get back the function that puts the previous values back. */
export function withTuning(overrides: Partial<Tuning> | undefined): () => void {
  const errs = tuningErrors(overrides ?? {});
  if (errs.length) throw new Error(`Bad tuning: ${errs.join('; ')}`);
  const before = active;
  active = Object.freeze({ ...SHIPPED, ...overrides });
  return () => { active = before; };
}
