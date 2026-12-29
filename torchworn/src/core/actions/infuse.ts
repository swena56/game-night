/**
 * Things used up on a piece of gear: an elemental rune set into it, and the Mythic Awakening Spark. One rule for a hero
 * alone and for one in a party (a party could buy and find both, and use neither). What it costs in time stays with each
 * engine: setting a rune is free alone and a turn in a party, like every other handling of gear there.
 */
import { awakeningCap } from '../itemRarity';
import { ownItem } from '../equipment';
import { RUNE_DEFS, RUNE_TEMPLATES, socketRune } from '../runes';
import type { EventBus } from '../events';
import type { Hero, Item, LogEntry } from '../types';

export interface InfuseCtx {
  hero: Hero;
  events: EventBus;
  endless: boolean;
  /** Take one of this item out of the pack. */
  consume: (itemId: string) => void;
  recalc: () => void;
  displayName: (item: Item) => string;
  log: (text: string, tone: LogEntry['tone']) => void;
}

export type Infused = { ok: true } | { ok: false; reason: string };

export const infuses = (item: Item): boolean => item.templateId === 'awakening_spark' || RUNE_TEMPLATES.includes(item.templateId);

/** Null when the item is no such thing. A refusal changes nothing. */
export function infuse(ctx: InfuseCtx, item: Item, targetId?: string): Infused | null {
  if (!infuses(item)) return null;
  return item.templateId === 'awakening_spark' ? awaken(ctx, item, targetId) : setRune(ctx, item, targetId);
}

function setRune(ctx: InfuseCtx, item: Item, targetId?: string): Infused {
  const target = targetId ? ownItem(ctx.hero, targetId) : undefined;
  if (!target) return { ok: false, reason: `Select a weapon or armor to socket ${ctx.displayName(item)} into.` };
  // the rule takes one from the stack it is given: hand it a copy, so that the pack is only ever emptied by `consume`
  const res = socketRune(target, { ...item });
  if (!res.ok) return res;
  ctx.consume(item.id);
  ctx.recalc();
  ctx.log(`🔮 Socketed ${RUNE_DEFS[res.rune].name} into ${ctx.displayName(target)}.`, 'positive');
  return { ok: true };
}

function awaken(ctx: InfuseCtx, item: Item, targetId?: string): Infused {
  const { hero } = ctx;
  const target = targetId ? ownItem(hero, targetId) : hero.equipment.weapon ?? hero.equipment.armor;
  if (!target || (target.category !== 'weapon' && target.category !== 'armor' && target.category !== 'ring')) {
    return { ok: false, reason: 'Select a weapon, armor, or ring to awaken with the Mythic Spark.' };
  }
  const cap = awakeningCap(ctx.endless);
  const cur = target.awakened ?? 0;
  if (cur >= cap) return { ok: false, reason: `${ctx.displayName(target)} is already fully awakened (+${cap}/${cap}).` };
  target.awakened = cur + 1;
  target.level += 1;
  ctx.consume(item.id);
  ctx.recalc();
  ctx.events.emit({ type: 'item_upgraded', itemId: target.id, itemName: ctx.displayName(target), level: target.level, kind: 'upgrade', x: hero.x, y: hero.y });
  ctx.log(`🔥 Mythic Awakening Spark surges into ${ctx.displayName(target)}! (+${target.awakened}/${cap})`, 'positive');
  return { ok: true };
}
