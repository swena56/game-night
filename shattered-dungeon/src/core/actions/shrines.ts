import { createItemFromTemplate, createScaledMimic } from '../content';
import { adjacentOpenTile } from '../environment';
import type { EventBus } from '../events';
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
export function activateShrine(ctx: ShrineCtx, shrine: ShrineData): boolean {
  const { hero } = ctx;
  if (shrine.used) return false;
  if (shrine.kind === 'spring') {
    shrine.used = true;
    const drinkers = ctx.partyNear?.(shrine.x, shrine.y, 3) ?? [hero];
    for (const h of drinkers) {
      const amount = Math.max(1, Math.min(h.maxHp - h.hp, Math.round(h.maxHp * 0.4)));
      h.hp = Math.min(h.maxHp, h.hp + amount);
      h.statuses = h.statuses.filter((st) => st.kind !== 'poison' && st.kind !== 'corrosion');
      ctx.events.emit({ type: 'heal', targetId: h.id, amount, x: h.x, y: h.y });
    }
    ctx.log(
      drinkers.length > 1
        ? `⛲ ${drinkers.length} of you drink from the Sanctuary Spring and feel whole again. The basin runs dry.`
        : '⛲ You drink from the Sanctuary Spring and feel whole again. The basin runs dry.',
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
    if (ctx.getGold() < 60) {
      ctx.log('The Altar of Greed demands 60 Gold.', 'info');
      return false;
    }
    shrine.used = true;
    ctx.spendGold(60);
    const rewardTpl = ctx.rng.pick(['ring_might', 'ring_haste', 'ring_furor', 'wand_fireblast', 'wand_lightning', 'scroll_upgrade']);
    const reward = createItemFromTemplate(rewardTpl, ctx.allocId(), {
      identified: true,
      level: rewardTpl.startsWith('ring_') || rewardTpl.startsWith('wand_') ? 1 : 0,
    });
    ctx.giveItem(reward);
    ctx.log(`💰 60g offered to the Altar of Greed: received ${ctx.displayName(reward)}!`, 'loot');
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
