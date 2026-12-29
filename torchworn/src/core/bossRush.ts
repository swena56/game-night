/**
 * Boss Rush draft pools (#2585 item 8), shared by the solo and co-op engines (#2589 item 6): gear tiers climb with
 * the stage; rings, wands and consumables throughout.
 */
import { ITEM_TEMPLATES } from './content';
import { ALL_RINGS, ALL_WANDS } from './dungeon';
import type { SeededRNG } from './rng';

export function rollRushDraftItems(rng: SeededRNG, stage: number): string[] {
  const weapons = [
    ['spear', 'hand_axe', 'sword', 'mace'],
    ['sword', 'mace', 'longsword', 'sai'],
    ['longsword', 'runic_blade', 'sai'],
    ['runic_blade', 'greatsword', 'war_hammer'],
    ['greatsword', 'war_hammer'],
  ][Math.min(4, stage)];
  const armours = [
    ['leather_armor', 'studded_jack', 'hide_wraps'],
    ['mail_armor', 'brigandine', 'studded_jack'],
    ['mail_armor', 'brigandine', 'scale_armor', 'lamellar_coat'],
    ['scale_armor', 'lamellar_coat', 'plate_armor'],
    ['plate_armor', 'thornplate'],
  ][Math.min(4, stage)];
  const extras =
    stage >= 5
      ? ['awakening_spark', 'potion_experience', 'scroll_upgrade', 'potion_healing']
      : ['potion_healing', 'scroll_upgrade', 'artifact_chalice', 'artifact_hourglass'];
  const groups = [weapons, armours, [...ALL_RINGS], [...ALL_WANDS], extras];
  const picks: string[] = [];
  const order = groups.map((g, i) => ({ g, k: rng.next() + (stage >= 5 && i === 4 ? 0.55 : i < 2 ? 0.35 : 0) })).sort((a, b) => b.k - a.k);
  for (const { g } of order) {
    if (picks.length >= 3) break;
    const t = g[Math.floor(rng.next() * g.length)];
    if (ITEM_TEMPLATES[t] && !picks.includes(t)) picks.push(t);
  }
  return picks;
}

/** The depth of a Boss Rush stage's boss floor. */
export function rushDepth(stage: number): number {
  return (stage + 1) * 5;
}
