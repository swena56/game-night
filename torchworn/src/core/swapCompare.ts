/**
 * Full-backpack item swap (QoL update 2026-12-20): what a found item can replace, how the two compare, and a dry run
 * of the exchange. Pure functions shared by the swap sheet (ui/SwapModal.tsx) and the tests; the exchange itself is
 * merchant.swapWithGround, which checks everything before it changes anything (atomic: nothing duplicated or lost).
 */
import { slotFor } from './actions/wear';
import { isWearable } from './equipment';
import { getArmorDrRange, getItemStrengthReq, getWeaponDamageRange } from './content';
import { evaluateItem, usefulnessScore, VERDICT_META, type EvalContext, type Verdict } from './itemEval';
import { INNATES } from './expansionItems';
import { AFFIX_BY_ID, hasRarity, itemRarity, rarityRank } from './itemRarity';
import { fitsWhole, fullLine, packCapacity, pouchOf, salvageRefusal, salvageValue, slotsUsed, unitSalePrice, spareScore, stackTarget, takesSlot } from './inventoryRules';
import type { DungeonFloor, Hero, Item } from './types';

export type SwapSort = 'suggested' | 'rarity' | 'type' | 'value' | 'useful';
export type SwapFilter = 'all' | 'same' | 'junk';

export interface SwapDelta {
  label: string;
  /** found minus carried, in the stat's own units (for strength, lower is better and `better` says so) */
  diff: number;
  better: boolean;
  /** one side is unidentified: the numbers assume +0 */
  uncertain?: boolean;
}

export interface SwapCandidate {
  item: Item;
  verdict: Verdict;
  /** lower = easier to give up; Infinity = essential (food, oil, healing…) or a possible upgrade */
  spare: number;
  value: number;
  deltas: SwapDelta[];
  /** why it can't be swapped out, or null */
  blocked: string | null;
}

const TYPE_ORDER: Record<string, number> = { weapon: 1, armor: 2, ring: 3, wand: 4, potion: 5, scroll: 6, food: 7, fuel: 8, thrown: 9, misc: 10 };

export function stackWorth(it: Item): number {
  return unitSalePrice(it) * Math.max(1, it.quantity);
}

const avg = (r: { min: number; max: number }) => (r.min + r.max) / 2;

/** Stat-by-stat comparison of the found item against one carried item (found − carried). */
export function swapDeltas(found: Item, carried: Item, known: (it: Item) => boolean): SwapDelta[] {
  const out: SwapDelta[] = [];
  const kf = known(found);
  const kc = known(carried);
  const uncertain = !kf || !kc;
  const view = (it: Item, k: boolean) => (k ? it : { ...it, level: 0 });
  if (found.category === 'weapon' && carried.category === 'weapon') {
    const d = avg(getWeaponDamageRange(view(found, kf))) - avg(getWeaponDamageRange(view(carried, kc)));
    if (Math.abs(d) >= 0.05) out.push({ label: 'dmg', diff: Math.round(d * 10) / 10, better: d > 0, uncertain });
  } else if (found.category === 'armor' && carried.category === 'armor') {
    const d = avg(getArmorDrRange(view(found, kf))) - avg(getArmorDrRange(view(carried, kc)));
    if (Math.abs(d) >= 0.05) out.push({ label: 'DR', diff: Math.round(d * 10) / 10, better: d > 0, uncertain });
  } else if (found.maxCharges && carried.maxCharges && found.category === carried.category) {
    const d = (found.charges ?? 0) - (carried.charges ?? 0);
    if (d) out.push({ label: 'charges', diff: d, better: d > 0 });
  }
  if ((found.category === 'weapon' || found.category === 'armor') && found.category === carried.category) {
    const d = getItemStrengthReq(view(found, kf)) - getItemStrengthReq(view(carried, kc));
    if (d) out.push({ label: 'STR', diff: d, better: d < 0, uncertain });
  }
  if (hasRarity(found) && hasRarity(carried)) {
    const d = rarityRank(itemRarity(found)) - rarityRank(itemRarity(carried));
    if (d) out.push({ label: 'tier', diff: d, better: d > 0 });
  }
  const own = INNATES.get(found.templateId);
  if (own && found.templateId !== carried.templateId) out.push({ label: own.name, diff: 1, better: true });
  if (kf && found.affixes?.length) {
    for (const aid of found.affixes) {
      const def = AFFIX_BY_ID.get(aid);
      if (def && def.tier !== 'minor' && !carried.affixes?.includes(aid)) {
        out.push({ label: def.name, diff: 1, better: true });
      }
    }
  }
  if (kf && found.enchant && found.enchant !== carried.enchant) {
    out.push({ label: found.enchant, diff: 1, better: true });
  }
  if (kf && found.glyph && found.glyph !== carried.glyph) {
    out.push({ label: found.glyph, diff: 1, better: true });
  }
  const dv = stackWorth(found) - stackWorth(carried);
  if (dv) out.push({ label: 'g', diff: dv, better: dv > 0 });
  return out;
}

/** Why a carried item can't be given up for a find, or null. */
export function swapBlock(item: Item): string | null {
  if (item.locked) return 'Locked';
  if (item.questId) return 'Quest item';
  if (item.templateId === 'amulet_of_yendor') return 'The Crown';
  return null;
}

/**
 * Everything in the backpack the found item could take the place of: slot-taking items only (seeds, keys, gold and
 * other free things never need to make room), never the stack the find would merge into.
 */
export function swapCandidates(hero: Hero, found: Item, ctx: EvalContext): SwapCandidate[] {
  const into = stackTarget(hero.inventory, found);
  const out: SwapCandidate[] = [];
  for (const it of hero.inventory) {
    if (!takesSlot(it) || it === into) continue;
    const ev = hasRarity(it) ? evaluateItem(hero, it, ctx) : null;
    out.push({
      item: it,
      verdict: it.junk ? 'junk' : ev?.verdict ?? 'none',
      spare: spareScore(hero, it, ctx),
      value: stackWorth(it),
      deltas: swapDeltas(found, it, ctx.known),
      blocked: swapBlock(it),
    });
  }
  return out;
}

export function filterCandidates(list: SwapCandidate[], found: Item, filter: SwapFilter): SwapCandidate[] {
  if (filter === 'same') return list.filter((c) => c.item.category === found.category);
  if (filter === 'junk') return list.filter((c) => c.verdict === 'junk' || c.verdict === 'inferior');
  return list;
}

export function sortCandidates(list: SwapCandidate[], sort: SwapSort, hero: Hero, ctx: EvalContext): SwapCandidate[] {
  const rank = (c: SwapCandidate) => (hasRarity(c.item) ? rarityRank(itemRarity(c.item)) : -1);
  const useful = (c: SwapCandidate) => (hasRarity(c.item) ? usefulnessScore(evaluateItem(hero, c.item, ctx)) : 0);
  const blockedLast = (a: SwapCandidate, b: SwapCandidate) => Number(Boolean(a.blocked)) - Number(Boolean(b.blocked));
  const cmp: Record<SwapSort, (a: SwapCandidate, b: SwapCandidate) => number> = {
    suggested: (a, b) => a.spare - b.spare || a.value - b.value,
    rarity: (a, b) => rank(a) - rank(b) || a.value - b.value,
    type: (a, b) => (TYPE_ORDER[a.item.category] ?? 99) - (TYPE_ORDER[b.item.category] ?? 99) || a.value - b.value,
    value: (a, b) => a.value - b.value,
    useful: (a, b) => useful(a) - useful(b) || a.value - b.value,
  };
  return [...list].sort((a, b) => blockedLast(a, b) || cmp[sort](a, b) || a.item.id.localeCompare(b.item.id));
}

/** The one the sheet suggests: the most spare item that isn't blocked or essential. */
export function suggestedCandidate(list: SwapCandidate[]): SwapCandidate | null {
  let best: SwapCandidate | null = null;
  for (const c of list) if (!c.blocked && Number.isFinite(c.spare) && (!best || c.spare < best.spare || (c.spare === best.spare && c.value < best.value))) best = c;
  return best;
}

export interface SwapPreview {
  ok: boolean;
  reason?: string;
  /** slots used now and after the exchange (the found item may stack, the carried one may be free) */
  usedBefore: number;
  usedAfter: number;
  capacity: number;
  /** the carried item ends up on the floor (drop) or as gold (salvage) */
  gold: number;
}

/**
 * Dry run of swapWithGround: the same checks, no changes. The sheet shows it before the player confirms, and the
 * tests hold the real exchange to it.
 */
export function previewSwap(hero: Hero, floor: DungeonFloor, groundItemId: string, dropItemId: string, mode: 'drop' | 'salvage' = 'drop'): SwapPreview {
  const capacity = packCapacity(hero);
  const usedBefore = slotsUsed(hero.inventory);
  const base = { usedBefore, usedAfter: usedBefore, capacity, gold: 0 };
  const ground = floor.groundItems.find((g) => g.item.id === groundItemId && g.x === hero.x && g.y === hero.y);
  if (!ground) return { ...base, ok: false, reason: 'That item is not under you.' };
  const given = hero.inventory.find((i) => i.id === dropItemId);
  if (!given) return { ...base, ok: false, reason: 'That item is no longer in your backpack.' };
  const block = swapBlock(given);
  if (block) return { ...base, ok: false, reason: block === 'Locked' ? 'Locked: unlock it first.' : `${block}: it can't be left behind.` };
  if (mode === 'salvage') {
    const why = salvageRefusal(given);
    if (why) return { ...base, ok: false, reason: why };
  }
  const rest = hero.inventory.filter((i) => i !== given);
  if (pouchOf(ground.item) && !fitsWhole({ ...hero, inventory: rest }, ground.item)) return { ...base, ok: false, reason: fullLine(hero, ground.item) };
  const stacks = Boolean(stackTarget(rest, ground.item));
  const usedAfter = usedBefore - (takesSlot(given) ? 1 : 0) + (takesSlot(ground.item) && !stacks ? 1 : 0);
  const gold = mode === 'salvage' ? salvageValue(given) : 0;
  return { ok: true, usedBefore, usedAfter, capacity, gold };
}

export interface GroundCompareBadge {
  label: string;
  diffText: string;
  tone: 'good' | 'bad' | 'neutral';
  uncertain?: boolean;
}

export interface GroundCompare {
  verdict: Verdict;
  verdictLabel: string;
  verdictGlyph: string;
  verdictTone: 'good' | 'maybe' | 'neutral' | 'bad' | 'special';
  wornName?: string;
  badges: GroundCompareBadge[];
}

/**
 * #51: Quick-compare tooltip for ground hover / nearby dropped gear without opening the full swap modal.
 * Returns null for non-comparable items (gold, keys, potions, etc.).
 */
export function quickCompareGroundItem(hero: Hero, item: Item, ctx: EvalContext): GroundCompare | null {
  if (!isWearable(item)) return null;
  const ev = evaluateItem(hero, item, ctx);
  const meta = VERDICT_META[ev.verdict];
  const slot = slotFor(hero, item);
  const worn = slot ? hero.equipment[slot] ?? null : null;

  const badges: GroundCompareBadge[] = [];
  if (worn) {
    for (const d of swapDeltas(item, worn, ctx.known)) {
      if (d.label === 'g') continue;
      const sign = d.diff > 0 ? '+' : '';
      const val = Number.isInteger(d.diff) ? String(d.diff) : d.diff.toFixed(1);
      badges.push({
        label: d.label,
        diffText: `${sign}${val}${d.uncertain ? '?' : ''} ${d.label}`,
        tone: d.better ? 'good' : 'bad',
        uncertain: d.uncertain,
      });
    }
  } else {
    badges.push({
      label: 'slot',
      diffText: 'Empty slot',
      tone: 'good',
    });
  }

  return {
    verdict: ev.verdict,
    verdictLabel: meta.label,
    verdictGlyph: meta.glyph,
    verdictTone: meta.tone,
    wornName: worn?.name,
    badges,
  };
}
