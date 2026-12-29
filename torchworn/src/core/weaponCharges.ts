import type { Hero } from './types';

/** Repair older runs whose class switch or recalculation left incompatible charge limits. */
export function normalizeWeaponCharges(hero: Hero): void {
  const max = hero.heroClass === 'duelist' && hero.subclass === 'champion' ? 4 : 2;
  hero.maxWeaponCharges = max;
  hero.weaponCharges = Number.isFinite(hero.weaponCharges) ? Math.max(0, Math.min(max, hero.weaponCharges)) : max;
  if (!Number.isFinite(hero.weaponChargeAccum) || hero.weaponChargeAccum < 0) hero.weaponChargeAccum = 0;
}
