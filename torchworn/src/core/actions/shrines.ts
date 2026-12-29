import { createItemFromTemplate, createScaledMimic } from '../content';
import { greedPrice } from '../economy';
import { adjacentOpenTile } from '../environment';
import type { EventBus } from '../events';
import { addFuel, TORCH_MAX } from '../light';
import { restoreSanity } from '../sanity';
import { bossGearTemplate, rollLoot } from '../itemRarity';
import type { SeededRNG } from '../rng';
import { applyStatus } from '../status';
import type { DungeonFloor, Enemy, Hero, Item, ShrineData } from '../types';

/** Shrine / Altar trades (#2562), shared by solo and co-op (polish plan phase 5). */
export interface ShrineCtx {
  floor: DungeonFloor;
  hero: Hero;
  rng: SeededRNG;
  events: EventBus;
  difficulty: 'normal' | 'hard';
  log: (text: string, tone: 'info' | 'positive' | 'loot' | 'danger') => void;
  allocId: () => string;
  recalc: () => void;
  displayName: (item: Item) => string;
  giveItem: (item: Item) => void;
  /** Gold the trade spends: solo the hero's purse, co-op the party's shared gold. */
  getGold: () => number;
  spendGold: (n: number) => void;
  /** Schedule a newly spawned foe. */
  addEnemy: (e: Enemy) => void;
  /** Tiles nobody stands on (for the Fate ambush). */
  occupiedSet: () => Set<number>;
  /** Sanctuary spring (phase 4): everyone within this many tiles drinks too (co-op: the party; solo: just the hero). */
  partyNear?: (x: number, y: number, r: number) => Hero[];
}

/** Try the trade. Returns false (with a log line) when the hero can't pay; true when it happened (spend the turn). */
export function activateShrine(ctx: ShrineCtx, shrine: ShrineData, grand = false): boolean {
  const { hero } = ctx;
  if (shrine.used) return false;
  // #25: Shrine Mimic ambush
  if (shrine.isMimic) {
    shrine.used = true;
    const spot = adjacentOpenTile(ctx.floor, shrine.x, shrine.y, ctx.occupiedSet()) ?? { x: shrine.x, y: shrine.y };
    const mimic = createScaledMimic(ctx.allocId(), spot.x, spot.y, ctx.floor.depth, ctx.difficulty);
    mimic.name = 'Shrine Mimic';
    ctx.addEnemy(mimic);
    ctx.events.emit({ type: 'explosion', x: shrine.x, y: shrine.y, radius: 1, color: '#ef4444' });
    ctx.log('📦 The shrine’s stone splits into jagged teeth — it was a Shrine Mimic!', 'danger');
    return true;
  }
  if (shrine.kind === 'spring') {
    shrine.used = true;
    const drinkers = ctx.partyNear?.(shrine.x, shrine.y, 3) ?? [hero];
    for (const h of drinkers) {
      // #2794: the basin fills every gauge, once a floor at most
      const match = ctx.floor.plainSenses; // competitive matches keep the old drink: 40% of health
      const amount = Math.max(0, Math.min(h.maxHp - h.hp, match ? Math.round(h.maxHp * 0.4) : h.maxHp));
      h.hp += amount;
      if (!match) {
        h.shield = Math.max(h.shield, h.maxShield);
        h.hunger = 0;
        addFuel(h, TORCH_MAX);
        restoreSanity(h, 100);
      }
      h.statuses = h.statuses.filter((st) => st.kind !== 'poison' && st.kind !== 'corrosion');
      ctx.events.emit({ type: 'heal', targetId: h.id, amount, x: h.x, y: h.y });
    }
    ctx.log(
      drinkers.length > 1
        ? `⛲ ${drinkers.length} of you drink from the Sanctuary Spring and feel whole again: health, food, flame and mind. The basin runs dry.`
        : '⛲ You drink from the Sanctuary Spring and feel whole again: health, food, flame and mind. The basin runs dry.',
      'positive'
    );
    return true;
  }
  if (shrine.kind === 'blood') {
    const hpCost = Math.max(4, Math.round(hero.maxHp * 0.25));
    if (hero.hp <= hpCost) {
      ctx.log(`You need more than ${hpCost} HP to offer blood safely!`, 'info');
      return false;
    }
    shrine.used = true;
    hero.hp -= hpCost;
    const target = hero.equipment.weapon ?? hero.equipment.armor;
    if (target) {
      target.level += 1;
      target.identified = true;
      target.cursed = false;
      ctx.recalc();
    }
    hero.shield = Math.max(hero.shield, Math.round(hero.maxHp * 0.35));
    applyStatus(hero.statuses, 'haste', 8, 1, 'Altar of Blood');
    ctx.log(
      `🩸 ${hpCost} HP offered to the Altar of Blood! ${target ? `${ctx.displayName(target)} surges to +${target.level}` : 'Power surges through you'} + Shield & Haste!`,
      'positive'
    );
    return true;
  }
  if (shrine.kind === 'greed') {
    const price = greedPrice(ctx.floor.depth, grand);
    if (ctx.getGold() < price) {
      ctx.log(`The Altar of Greed demands ${price} gold.`, 'info');
      return false;
    }
    shrine.used = true;
    ctx.spendGold(price);
    let reward: Item;
    if (grand) {
      // a grand offering: gear fit for a guardian, for the slot the hero is weaker in
      const seed = `${ctx.floor.seed}|greed`;
      reward = rollLoot(createItemFromTemplate(bossGearTemplate(ctx.floor.depth, hero, seed), ctx.allocId(), { identified: true }), ctx.floor.depth, 'boss', seed, { lean: hero, classic: ctx.floor.classicGear });
      reward.cursedKnown = true;
    } else {
      const rewardTpl = ctx.rng.pick(['ring_might', 'ring_haste', 'ring_furor', 'wand_fireblast', 'wand_lightning', 'scroll_upgrade']);
      reward = createItemFromTemplate(rewardTpl, ctx.allocId(), {
        identified: true,
        level: rewardTpl.startsWith('ring_') || rewardTpl.startsWith('wand_') ? 1 : 0,
      });
    }
    ctx.giveItem(reward);
    ctx.events.emit({ type: 'transaction', kind: 'service', gold: price, x: shrine.x, y: shrine.y, actorId: hero.id });
    ctx.log(`💰 ${price}g offered to the Altar of Greed: received ${ctx.displayName(reward)}!`, 'loot');
    return true;
  }
  if (shrine.kind === 'mirror') {
    if (hero.mirrorUsed) {
      ctx.log('🪞 The Mirror of Unmaking is dark; you have already remade your talents this expedition.', 'info');
      return false;
    }
    const spent = Object.values(hero.talents).reduce((sum, r) => sum + Math.max(0, r), 0);
    if (spent <= 0) {
      ctx.log('🪞 The Mirror of Unmaking reflects nothing — you have no spent talent points to refund.', 'info');
      return false;
    }
    shrine.used = true;
    hero.mirrorUsed = true;
    hero.talentPoints += spent;
    hero.talents = {};
    delete hero.pinnedTalent;
    ctx.recalc();
    ctx.events.emit({ type: 'heal', targetId: hero.id, amount: 0, x: shrine.x, y: shrine.y });
    ctx.log(`🪞 The Mirror of Unmaking shatters your past path: ${spent} talent point${spent === 1 ? '' : 's'} refunded!`, 'positive');
    return true;
  }
  if (shrine.kind === 'omen') {
    const oilCost = 90;
    const fuel = hero.torchFuel ?? 0;
    if (fuel < oilCost) {
      ctx.log(`The Altar of the Pale Flame demands ${oilCost} torch oil.`, 'info');
      return false;
    }
    shrine.used = true;
    hero.torchFuel = Math.max(1, fuel - oilCost);
    hero.shield = Math.max(hero.shield, 8);
    applyStatus(hero.statuses, 'haste', 10, 1, 'Pale Flame');
    applyStatus(hero.statuses, 'barkskin', 12, 3, 'Pale Flame');
    applyStatus(hero.statuses, 'vulnerable', 4, 1, 'Pale Flame');
    ctx.log('🕯️ You feed 90 oil to the Pale Flame: Haste, Barkskin & Shielding surge—but you are Vulnerable for 4 turns!', 'positive');
    return true;
  }
  // Altar of Fate gamble
  shrine.used = true;
  if (ctx.rng.chance(0.6)) {
    hero.hp = hero.maxHp;
    if (ctx.rng.chance(0.5)) {
      hero.strength += 1;
      ctx.recalc();
      ctx.log('🎲 Fate smiles! Full Heal + Permanent +1 Strength!', 'positive');
    } else {
      const gear = hero.equipment.weapon ?? hero.equipment.armor;
      if (gear) gear.level += 1;
      ctx.recalc();
      ctx.log('🎲 Fate smiles! Full Heal + +1 Gear Upgrade!', 'positive');
    }
    ctx.events.emit({ type: 'heal', targetId: hero.id, amount: hero.maxHp, x: hero.x, y: hero.y });
  } else {
    applyStatus(hero.statuses, 'weakness', 6, 1, 'Altar of Fate');
    const spot = adjacentOpenTile(ctx.floor, shrine.x, shrine.y, ctx.occupiedSet());
    if (spot) {
      const mimic = createScaledMimic(ctx.allocId(), spot.x, spot.y, ctx.floor.depth, ctx.difficulty);
      mimic.name = 'Cursed Guardian';
      ctx.addEnemy(mimic);
    }
    ctx.log('🎲 The Altar of Fate laughs wickedly: hexed with Weakness and ambushed!', 'danger');
  }
  return true;
}
