/**
 * What a throw or a zap covers where it lands, for the aim marks. The rules themselves live with each effect (engine.ts
 * `throwItem`, actions/items.ts, environment.ts); tests/throw_area.test.ts throws every one of them and compares.
 *
 * These bursts are squares and walls do not shelter from them, so a radius says it all.
 */
export interface ThrowArea {
  radius: number;
  /** It also hurts or slows the one who threw it, if they stand inside. */
  hurtsYou: boolean;
}

const NONE: ThrowArea = { radius: 0, hurtsYou: false };
const AREAS: Readonly<Record<string, ThrowArea>> = {
  stone_blast: { radius: 1, hurtsYou: false },
  stone_aggression: { radius: 3, hurtsYou: false },
  potion_liquid_flame: { radius: 1, hurtsYou: true },
  potion_toxic_gas: { radius: 1, hurtsYou: true },
  potion_frost: { radius: 1, hurtsYou: true },
  potion_purification: { radius: 2, hurtsYou: false },
  oil_flask: { radius: 1, hurtsYou: false },
  oil_flask_large: { radius: 2, hurtsYou: false },
  seed_firebloom: { radius: 1, hurtsYou: true },
  seed_icecap: { radius: 1, hurtsYou: true },
  seed_sorrowmoss: { radius: 1, hurtsYou: false },
  seed_earthroot: { radius: 1, hurtsYou: false },
  seed_dreamleaf: { radius: 1, hurtsYou: false },
  seed_swiftthistle: { radius: 1, hurtsYou: false },
  smoke_bomb: { radius: 2, hurtsYou: false },
  potion_undertow: { radius: 1, hurtsYou: false },
  flash_powder: { radius: 1, hurtsYou: false },
  chain_net: { radius: 1, hurtsYou: false },
  grave_salt_pouch: { radius: 1, hurtsYou: false },
  firepot: { radius: 1, hurtsYou: true },
  seed_gritwort: { radius: 1, hurtsYou: false },
  seed_hushbell: { radius: 1, hurtsYou: false },
  wand_tides: { radius: 1, hurtsYou: false },
  wand_fireblast: { radius: 1, hurtsYou: true },
  wand_frost: { radius: 1, hurtsYou: true },
};
/** One answer for every unknown potion: marks that differed would name it for free. */
const UNKNOWN: ThrowArea = { radius: 1, hurtsYou: true };

export function throwArea(item: { templateId: string; category: string }, known: boolean): ThrowArea {
  if (item.category === 'potion' && !known) return UNKNOWN;
  return AREAS[item.templateId] ?? NONE;
}
