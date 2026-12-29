import { slotFor } from '../core/actions/wear';
import { slotOf } from '../core/equipment';
import { getHeroAttackDelay, getHeroMoveDelay } from '../core/combat';
import { getArmorDrRange, getItemStrengthReq, getWeaponDamageRange } from '../core/content';
import { EDGE_LEVELS, edgeOptions } from '../core/loot';
import type { Hero, Item } from '../core/types';

const wear = (hero: Hero, item: Item): Hero => ({ ...hero, equipment: { ...hero.equipment, [slotOf(hero, item.id) ?? slotFor(hero, item) ?? item.category]: item } });

/**
 * #2620: what one more level does to this item in this hero's hands, before and after. Every number comes from the
 * same functions the fight uses; lines that would not change are left out.
 */
export function upgradePreview(hero: Hero, item: Item): string[] {
  const next: Item = { ...item, level: item.level + 1 };
  const out: string[] = [];
  const row = (label: string, a: string, b: string) => a !== b && out.push(`${label} ${a} → ${b}`);
  const span = (r: { min: number; max: number }) => `${r.min}–${r.max}`;
  if (item.category === 'weapon') row('Damage', span(getWeaponDamageRange(item)), span(getWeaponDamageRange(next)));
  if (item.category === 'armor') row('Armor', span(getArmorDrRange(item)), span(getArmorDrRange(next)));
  if (item.category === 'weapon' || item.category === 'armor') row('Strength needed', String(getItemStrengthReq(item)), String(getItemStrengthReq(next)));
  if (item.category === 'weapon' || item.category === 'ring') row('Attack time', getHeroAttackDelay(wear(hero, item)).toFixed(2), getHeroAttackDelay(wear(hero, next)).toFixed(2));
  if (item.category === 'armor' || item.category === 'ring') row('Step time', getHeroMoveDelay(wear(hero, item)).toFixed(2), getHeroMoveDelay(wear(hero, next)).toFixed(2));
  if (item.category === 'wand') {
    if (item.templateId === 'wand_warding') row('Ward lasts', `${8 + item.level * 2} turns`, `${8 + next.level * 2} turns`);
    else if (item.templateId === 'wand_corruption') row('Holds a foe for', `${18 + item.level * 4} turns`, `${18 + next.level * 4} turns`);
    else out.push('Each cast hits harder');
    if (item.maxCharges) out.push(`still ${item.maxCharges} charges`);
  }
  if (item.category === 'ring' && !out.length) out.push(`Its bonus grows a step, to +${next.level + 1}`);
  if (EDGE_LEVELS.includes(next.level) && edgeOptions(item, next.level).length) out.push('Takes an edge of your choice');
  return out;
}

/** #2613: a dry run of gear you are not wearing: how fast you would strike and step, against now. Nothing is worn. */
export function gearTrial(hero: Hero, item: Item): { label: string; now: string; then: string; better: boolean }[] {
  if (item.category !== 'weapon' && item.category !== 'armor' && item.category !== 'ring') return [];
  const then = wear(hero, item);
  const rows: { label: string; now: string; then: string; better: boolean }[] = [];
  const add = (label: string, a: number, b: number, unit: string) => {
    if (Math.abs(a - b) > 0.05) rows.push({ label, now: `${a.toFixed(1)} ${unit}`, then: `${b.toFixed(1)} ${unit}`, better: b > a });
  };
  const rate = (h: Hero) => 10 / getHeroAttackDelay(h);
  const hurt = (h: Hero) => {
    const w = h.equipment.weapon;
    const r = w ? getWeaponDamageRange(w) : { min: 1, max: 3 };
    return (rate(h) * (r.min + r.max)) / 2;
  };
  add('Strikes in 10 turns', rate(hero), rate(then), 'strikes');
  if (item.category === 'weapon') add('Damage in 10 turns, if all land', hurt(hero), hurt(then), 'damage');
  add('Ground covered in 10 turns', 10 / getHeroMoveDelay(hero), 10 / getHeroMoveDelay(then), 'tiles');
  return rows;
}
