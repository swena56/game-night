import { talentRank } from '../content';
import type { EventBus } from '../events';
import type { SeededRNG } from '../rng';
import { applyStatus, removeStatus } from '../status';
import type { Hero, Item } from '../types';
import type { Log } from './items';

/** Apply one consumed food item and its class talent; the caller removes it and spends the returned time. */
export function eatFood(hero: Hero, item: Item, rng: SeededRNG, events: EventBus, log: Log, dietMultiplier = 1): number {
  let hunger = 180, delay = 2;
  if (item.templateId === 'pasty' || item.templateId === 'meat_pie') {
    hunger = 450;
    delay = 3;
    applyStatus(hero.statuses, 'healing', item.templateId === 'pasty' ? 4 : 12, 1, item.templateId === 'pasty' ? 'pasty' : 'meat pie');
  } else if (item.templateId === 'honeyed_stew') {
    hunger = 350;
    removeStatus(hero.statuses, 'poison');
    removeStatus(hero.statuses, 'bleeding');
    const heal = Math.max(4, Math.round(hero.maxHp * 0.35));
    hero.hp = Math.min(hero.maxHp, hero.hp + heal);
    events.emit({ type: 'heal', targetId: hero.id, amount: heal, x: hero.x, y: hero.y });
  } else if (item.templateId === 'trail_jerky') {
    hunger = 140;
    delay = 0.5;
    applyStatus(hero.statuses, 'haste', 2, 1, 'trail jerky');
  } else if (item.templateId === 'ration') hunger = 300;
  hero.hunger = Math.max(0, hero.hunger - Math.round(hunger * dietMultiplier));

  if (item.templateId === 'mystery_meat' && rng.chance(0.35)) {
    applyStatus(hero.statuses, 'poison', 4, 1, 'raw meat');
    log('Ugh! The raw mystery meat upsets your stomach!', 'danger');
  } else if (item.templateId === 'trail_jerky') log('You chew the Trail Jerky on the move (+Haste, 0.5 turn)!', 'positive');
  else if (item.templateId === 'meat_pie') log('You feast on the Spiced Meat Pie — Well Fed (12 turns regen)!', 'positive');
  else if (item.templateId === 'honeyed_stew') log('The Honeyed Stew warms your bones, curing toxins and restoring HP!', 'positive');
  else log(`You eat the ${item.name}. That tastes good!`, 'positive');

  const hearty = talentRank(hero, 'hearty_meal');
  if (hearty > 0) {
    if (hero.heroClass === 'mage' && hero.equipment.weapon?.templateId === 'mages_staff') {
      const staff = hero.equipment.weapon;
      staff.charges = Math.min(staff.maxCharges ?? 4, (staff.charges ?? 0) + hearty);
    } else if (hero.heroClass === 'duelist') hero.weaponCharges = Math.min(hero.maxWeaponCharges, hero.weaponCharges + hearty);
    else if (hero.heroClass === 'cleric') {
      const tome = hero.inventory.find((i) => i.templateId === 'holy_tome');
      if (tome) tome.charges = Math.min(tome.maxCharges ?? 5, (tome.charges ?? 0) + hearty);
    } else if (hero.hp < hero.maxHp * 0.6) {
      const heal = hearty * 3;
      hero.hp = Math.min(hero.maxHp, hero.hp + heal);
      events.emit({ type: 'heal', targetId: hero.id, amount: heal, x: hero.x, y: hero.y });
    }
  }
  return delay;
}
