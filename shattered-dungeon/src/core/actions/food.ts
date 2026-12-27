import { talentRank } from '../content';
import { hasRelic, relicHealMult } from '../relics';
import { artifactHealMult } from '../legendaries';
import { addFuel, OIL_FLASK } from '../light';
import { pourColouredOil } from '../oils';
import { foodTalents, has, oilTalents } from '../talentPaths';
import { feed, foodFill } from '../hunger';
import type { EventBus } from '../events';
import type { SeededRNG } from '../rng';
import { applyStatus, removeStatus } from '../status';
import type { Hero, Item } from '../types';
import type { Log } from './items';
import { gearStat } from '../gearMods';
import { mealComfort } from './darkness';

/** Pour a flask of lamp oil into the torch (gameplay depth phase 2). Thin Oil (`thin` < 1) waters it down. */
export function pourOil(hero: Hero, item: Item, log: Log, thin = 1): number {
  const blessed = oilTalents(hero); // phase 3 Blessed Oil
  const amount = Math.round((item.templateId === 'oil_flask_large' ? OIL_FLASK * 1.5 : OIL_FLASK) * thin * blessed.mult * gearStat(hero, 'oilGain'));
  const got = addFuel(hero, amount);
  log(got > 0 ? `🔥 You top up your torch with ${item.name} (+${Math.round(got)} oil).` : `You pour ${item.name} into an already full torch.`, 'positive');
  // TODO #11: a coloured oil also starts its own effect
  const colour = pourColouredOil(hero, item.templateId);
  if (colour) log(colour, 'positive');
  if (blessed.heal > 0 && hero.hp < hero.maxHp) {
    hero.hp = Math.min(hero.maxHp, hero.hp + blessed.heal);
    log(`✨ The blessed oil mends you (+${blessed.heal} HP).`, 'positive');
  }
  if (has(hero, 'ks_ashen_vigil')) {
    removeStatus(hero.statuses, 'bleeding');
    removeStatus(hero.statuses, 'poison');
    hero.shield = Math.max(hero.shield, hero.shield + 6);
    log('🕯️ Ashen Vigil: bleeding and poison fade, and you gain +6 shielding.', 'positive');
  }
  return got;
}

/**
 * Apply one consumed food item and its class talent; the caller removes it and spends the returned time. Since the
 * torch arrived (phase 2), food is healing and buffs as well as filling you up (core/hunger.ts).
 */
export function eatFood(hero: Hero, item: Item, rng: SeededRNG, events: EventBus, log: Log, dietMultiplier = 1): number {
  let delay = 2;
  events.emit({ type: 'gesture', actorId: hero.id, kind: 'eat', x: hero.x, y: hero.y, color: item.color });
  // Hunger: every food fills you (On a Diet halves it), even when Grave Salt stops it healing
  const filled = feed(hero, foodFill(item.templateId, dietMultiplier));
  mealComfort(hero, log);
  const ft = foodTalents(hero); // phase 3: Ember Mend heals more, Tallow Render feeds the torch
  dietMultiplier *= ft.healMult * relicHealMult(hero) * artifactHealMult(hero) * gearStat(hero, 'mend');
  // round 2: Grave Salt — food fills you but heals nothing
  const salted = hasRelic(hero, 'grave_salt');
  if (salted) dietMultiplier = 0;
  if (ft.oil > 0) {
    const got = addFuel(hero, ft.oil);
    if (got > 0) log(`🕯️ Tallow Render: +${Math.round(got)} oil from the meal.`, 'positive');
  }
  const heal = (amount: number) => {
    if (salted) return;
    const got = Math.min(Math.max(0, amount), hero.maxHp - hero.hp);
    if (got <= 0) return;
    hero.hp += got;
    events.emit({ type: 'heal', targetId: hero.id, amount: got, x: hero.x, y: hero.y });
  };
  if (item.templateId === 'meat_pie' && salted) {
    delay = 3;
  } else if (item.templateId === 'meat_pie') {
    delay = 3;
    applyStatus(hero.statuses, 'healing', Math.max(1, Math.round(12 * dietMultiplier)), 1, 'meat pie');
  } else if (item.templateId === 'honeyed_stew') {
    removeStatus(hero.statuses, 'poison');
    removeStatus(hero.statuses, 'bleeding');
    heal(Math.round(Math.max(4, hero.maxHp * 0.35) * dietMultiplier));
  } else if (item.templateId === 'food_cistern_broth') {
    removeStatus(hero.statuses, 'poison');
    heal(Math.round(Math.max(3, hero.maxHp * 0.15) * dietMultiplier));
  } else if (item.templateId === 'food_hearth_hardtack') {
    hero.shield = Math.max(hero.shield, 4 + hero.level);
  } else if (item.templateId === 'food_miners_stew') {
    delay = 3;
    if (!salted) applyStatus(hero.statuses, 'healing', Math.max(2, Math.round(10 * dietMultiplier)), Math.max(1, Math.round(hero.maxHp * 0.03)), "miner's stew");
  } else if (item.templateId === 'food_conservatory_tea') {
    delay = 1;
    removeStatus(hero.statuses, 'weakness');
    for (const w of hero.inventory) if (w.category === 'wand' && w.maxCharges) w.charges = Math.min(w.maxCharges, (w.charges ?? 0) + 1);
  } else if (item.templateId === 'food_ash_flatbread') {
    removeStatus(hero.statuses, 'slow');
    removeStatus(hero.statuses, 'rooted');
    heal(Math.round(Math.max(3, hero.maxHp * 0.12) * dietMultiplier));
  } else if (item.templateId === 'trail_jerky') {
    delay = 0.5;
    applyStatus(hero.statuses, 'haste', 2, 1, 'trail jerky');
    heal(Math.round(3 * dietMultiplier));
  } else if (item.templateId === 'ration' && salted) {
    // salted: no mending
  } else if (item.templateId === 'ration') {
    // a square meal mends you over the next turns (Thin Oil halves it)
    applyStatus(hero.statuses, 'healing', Math.max(2, Math.round(6 * dietMultiplier)), Math.max(1, Math.round(hero.maxHp * 0.03)), 'ration');
  } else {
    heal(Math.round(Math.max(2, hero.maxHp * 0.08) * dietMultiplier));
  }

  if (item.templateId === 'mystery_meat' && rng.chance(0.35)) {
    applyStatus(hero.statuses, 'poison', 4, 1, 'raw meat');
    log('Ugh! The raw mystery meat upsets your stomach!', 'danger');
  } else if (item.templateId === 'trail_jerky') log('You chew the Trail Jerky on the move (+Haste, 0.5 turn)!', 'positive');
  else if (item.templateId === 'meat_pie' && !salted) log('You feast on the Spiced Meat Pie — Well Fed!', 'positive');
  else if (item.templateId === 'honeyed_stew') log(salted ? 'The Honeyed Stew warms your bones and cures toxins, but Grave Salt prevents its healing.' : 'The Honeyed Stew warms your bones, curing toxins and restoring HP!', 'positive');
  else log(`You eat the ${item.name}. That tastes good!`, 'positive');
  if (filled > 0) log(`🍞 That fills you up (−${Math.round(filled)} hunger).`, 'positive');

  // The food talents, per class tooltip (phase 7 audit: warrior's 50% was 60%, rogue/huntress shared it, mage lost its HP)
  const hearty = talentRank(hero, 'hearty_meal');
  if (hearty > 0) {
    const heal = (amount: number) => {
      if (amount <= 0 || hero.hp >= hero.maxHp) return;
      const got = Math.min(amount, hero.maxHp - hero.hp);
      hero.hp += got;
      events.emit({ type: 'heal', targetId: hero.id, amount: got, x: hero.x, y: hero.y });
    };
    if (hero.heroClass === 'mage') {
      // +1 Staff charge and +2 HP per rank
      const staff = hero.equipment.weapon?.templateId === 'mages_staff' ? hero.equipment.weapon : hero.inventory.find((i) => i.templateId === 'mages_staff');
      if (staff) staff.charges = Math.min(staff.maxCharges ?? 4, (staff.charges ?? 0) + hearty);
      heal(hearty * 2);
    } else if (hero.heroClass === 'duelist') hero.weaponCharges = Math.min(hero.maxWeaponCharges, hero.weaponCharges + hearty);
    else if (hero.heroClass === 'cleric') {
      const tome = hero.inventory.find((i) => i.templateId === 'holy_tome');
      if (tome) tome.charges = Math.min(tome.maxCharges ?? 5, (tome.charges ?? 0) + hearty);
    } else if (hero.heroClass === 'warrior') {
      if (hero.hp < hero.maxHp * 0.5) heal(hearty * 3); // below 50% HP
    } else heal(hearty * 3); // rogue (when wounded) and huntress: +3 HP per rank
  }
  return delay;
}
