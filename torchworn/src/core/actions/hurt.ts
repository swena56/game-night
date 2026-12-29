/**
 * What is left of a blow or a hazard once everything a hero wears, or chose for the run, has softened it. One rule for a
 * hero alone and for one in a party (TW-305): a rune in the armour, then gear against the dungeon itself, then the aid.
 * A match between players uses none of it (coopEngine.damageHero).
 */
import type { Hero } from '../types';
import { runeDamageMultiplier } from '../runes';
import { hazardDamage } from './gear';

export function softened(hero: Hero, amount: number, source: string, byFoe: boolean): number {
  const rune = runeDamageMultiplier(hero.equipment.armor, source);
  if (rune < 1) amount = Math.max(1, Math.round(amount * rune));
  amount = hazardDamage(hero, amount, source, byFoe);
  if (hero.aid?.hurt) amount = Math.max(1, Math.round(amount * hero.aid.hurt));
  return amount;
}
