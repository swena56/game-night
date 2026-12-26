/**
 * Backpack rules (inventory & loot overhaul), shared by the solo engine, the co-op engine, bots and the UI.
 *
 * - A slot-based backpack: 24 slots to start, +4 per region boss beaten and per Pack Strap bought, up to 48.
 * - Worn gear, gold, keys, quest items and lore pages take no slot. A stack of identical consumables takes one.
 * - Nothing the player already holds is ever destroyed by the limit: rewards, unequipping and old saves may go over
 *   it, and then only new pickups wait on the floor until there is room.
 * - Player marks: junk (offered for bulk sale), locked (never sold, dropped or salvaged), favourite (kept out of bulk
 *   sale and junk suggestions).
 * - Optional auto-salvage rules, off by default.
 */
import { evaluateItem, type EvalContext } from './itemEval';
import { CLASS_TOOLS, hasRarity, itemRarity, rarityRank, type Rarity } from './itemRarity';
import { ECONOMY, salePrice, type MerchantKind } from './economy';
import type { Hero, Item } from './types';

export const PACK_BASE = 24;
export const PACK_MAX = 48;
export const PACK_STEP = 4;
export const PACK_STRAP = 'pack_strap';

/** Templates that never take a slot. */
const FREE_TEMPLATES = new Set(['lore_page', 'amulet_of_yendor', 'relic_shard', PACK_STRAP]);

/**
 * Seeds and throwing items ride in the belt pouch (no slot): with ~35 kinds of consumable, a 24-slot pack filled up
 * on floor 3 with stacks alone, and bots then starved with food on the floor (bot sims, 2026-12-19).
 */
export function inPouch(item: Pick<Item, 'category'>): boolean {
  return item.category === 'seed' || item.category === 'thrown';
}

/**
 * The two pouch sections the backpack shows on their own (QoL update 2026-12-20): seeds and keys are resources, not
 * equipment decisions. Neither ever takes a slot, so they are picked up even with a full pack.
 */
export type PouchSection = 'seeds' | 'keys';

export function pouchSection(item: Pick<Item, 'category'>): PouchSection | null {
  return item.category === 'seed' ? 'seeds' : item.category === 'key' ? 'keys' : null;
}

/**
 * Two keys stack only when they open the same thing: the same kind of key for the same floor (an Iron Key for
 * floor 4 never merges with one for floor 7, nor with an old any-floor key). Seeds stack by kind.
 */
export function sameStack(a: Item, b: Item): boolean {
  return (
    a.stackable &&
    b.stackable &&
    a.templateId === b.templateId &&
    a.keyDepth === b.keyDepth &&
    a.questId === b.questId &&
    a.loreId === b.loreId
  );
}

/** A key's floor, for labels: "Floor 7", or null for an old any-floor key and for anything that isn't a key. */
export function keyFloorLabel(item: Pick<Item, 'category' | 'keyDepth'>): string | null {
  return item.category === 'key' && typeof item.keyDepth === 'number' ? `Floor ${item.keyDepth}` : null;
}

/**
 * Save migration: seed and key copies that sit apart in an older save (or arrived through an older co-op path) merge
 * into one stack each. Quantities add up, a lock or favourite on either copy carries over, quickslots follow the
 * surviving stack. Returns how many entries were merged away; nothing is ever lost.
 */
export function mergeLooseStacks(hero: Pick<Hero, 'inventory' | 'quickslots'>): number {
  let merged = 0;
  const keep: Item[] = [];
  for (const it of hero.inventory) {
    const into = pouchSection(it) ? keep.find((k) => pouchSection(k) && sameStack(k, it)) : undefined;
    if (!into) {
      keep.push(it);
      continue;
    }
    into.quantity = Math.max(1, into.quantity) + Math.max(1, it.quantity);
    if (it.locked) into.locked = true;
    if (it.favorite) into.favorite = true;
    if (into.locked || into.favorite) into.junk = undefined;
    if (it.acquired !== undefined) into.acquired = Math.max(into.acquired ?? 0, it.acquired);
    if (Array.isArray(hero.quickslots)) {
      for (let i = 0; i < hero.quickslots.length; i++) if (hero.quickslots[i] === it.id) hero.quickslots[i] = into.id;
    }
    merged++;
  }
  if (merged) hero.inventory.splice(0, hero.inventory.length, ...keep);
  return merged;
}

export function takesSlot(item: Item): boolean {
  if (item.category === 'gold' || item.category === 'key') return false;
  if (inPouch(item)) return false;
  if (item.questId) return false;
  return !FREE_TEMPLATES.has(item.templateId);
}

export function packCapacity(hero: Pick<Hero, 'packSlots' | 'packDebt'>): number {
  return Math.max(16, baseSlots(hero) - (hero.packDebt?.slots ?? 0));
}

function baseSlots(hero: Pick<Hero, 'packSlots'>): number {
  return Math.max(16, Math.min(PACK_MAX, hero.packSlots ?? PACK_BASE));
}

/** #2611: what a slot can be kept free for. */
export const HOLD_KINDS = { healing: 'Healing potions', fuel: 'Lamp oil', food: 'Food' } as const;
export type HoldKind = keyof typeof HOLD_KINDS;

function isHeld(item: Pick<Item, 'category' | 'templateId'>, hold: HoldKind): boolean {
  return hold === 'healing' ? item.templateId === 'potion_healing' : item.category === hold;
}

export function slotsUsed(inventory: readonly Item[]): number {
  let n = 0;
  for (const it of inventory) if (takesSlot(it)) n++;
  return n;
}

export function freeSlots(hero: Pick<Hero, 'packSlots' | 'packDebt' | 'inventory'>): number {
  return packCapacity(hero) - slotsUsed(hero.inventory);
}

/** The stack this item would merge into, if any. */
export function stackTarget(inventory: readonly Item[], item: Item): Item | undefined {
  if (!item.stackable) return undefined;
  return inventory.find((i) => sameStack(i, item));
}

export function canFit(hero: Pick<Hero, 'packSlots' | 'packDebt' | 'inventory' | 'autoSalvage'>, item: Item): boolean {
  if (!takesSlot(item) || stackTarget(hero.inventory, item)) return true;
  // the kept slot counts as taken for everything else until its own kind is in it
  const hold = hero.autoSalvage?.hold;
  const kept = hold && !isHeld(item, hold) && !hero.inventory.some((i) => isHeld(i, hold)) ? 1 : 0;
  return freeSlots(hero) > kept;
}

/** Grow the backpack. Returns the slots actually added (0 at the cap). */
export function expandPack(hero: Pick<Hero, 'packSlots'>, slots = PACK_STEP): number {
  const before = baseSlots(hero);
  hero.packSlots = Math.min(PACK_MAX, before + slots);
  return hero.packSlots - before;
}

/**
 * Put an item in the backpack: stacks merge, a Pack Strap is used on the spot, everything gets an acquisition stamp.
 * With `force` (rewards, unequipping, purchases already checked) it goes in even past the limit; otherwise a full
 * pack refuses it and the caller leaves it where it was.
 */
export type AddResult = { kind: 'stacked' | 'added'; item: Item } | { kind: 'strap'; slots: number } | { kind: 'full' };

export function addToPack(hero: Pick<Hero, 'packSlots' | 'packDebt' | 'inventory' | 'acquireSeq' | 'autoSalvage'>, item: Item, force = true): AddResult {
  if (item.templateId === PACK_STRAP) return { kind: 'strap', slots: expandPack(hero, PACK_STEP * Math.max(1, item.quantity)) };
  const into = stackTarget(hero.inventory, item);
  if (into) {
    into.quantity += item.quantity;
    return { kind: 'stacked', item: into };
  }
  if (!force && !canFit(hero, item)) return { kind: 'full' };
  hero.acquireSeq = (hero.acquireSeq ?? 0) + 1;
  item.acquired = hero.acquireSeq;
  hero.inventory.push(item);
  return { kind: 'added', item };
}

/**
 * Save migration: a run from before the backpack limit. Its pack size is what it would have earned so far (one step
 * per region already behind it); its items all stay, even past the limit.
 */
export function migratePack(hero: Hero, depth: number, maxDepth = 25): void {
  if (Array.isArray(hero.inventory)) mergeLooseStacks(hero);
  if (hero.packSlots !== undefined) return;
  const regionsDone = maxDepth === 10 ? (depth > 10 ? 3 : depth > 6 ? 2 : depth > 3 ? 1 : 0) : Math.floor((Math.min(depth, 26) - 1) / 5);
  hero.packSlots = Math.min(PACK_MAX, PACK_BASE + PACK_STEP * Math.max(0, regionsDone));
  let seq = hero.acquireSeq ?? 0;
  for (const it of hero.inventory) if (it.acquired === undefined) it.acquired = ++seq;
  hero.acquireSeq = seq;
}

// ---------------------------------------------------------------------------------------------------------------
// Marks and protection
// ---------------------------------------------------------------------------------------------------------------

export type ItemMark = 'junk' | 'locked' | 'favorite';

/** Set a mark. Locking or favouriting clears junk; marking junk clears favourite (a locked item can't be junk). */
export function setMark(item: Item, mark: ItemMark, on: boolean): boolean {
  if (mark === 'junk') {
    if (on && item.locked) return false;
    item.junk = on || undefined;
    if (on) item.favorite = undefined;
  } else if (mark === 'locked') {
    item.locked = on || undefined;
    if (on) item.junk = undefined;
  } else {
    item.favorite = on || undefined;
    if (on) item.junk = undefined;
  }
  return true;
}

/** Why the merchant won't take this one item at all, or null. */
export function sellRefusal(item: Item): string | null {
  if (item.questId) return 'Quest items cannot be sold.';
  if (item.cursed && item.cursedKnown) return 'The merchant refuses visibly cursed goods.';
  if (item.locked) return 'Locked: unlock it to sell.';
  if (item.category === 'key' || item.templateId === 'amulet_of_yendor' || item.templateId === 'lore_page') return 'Not for sale.';
  return null;
}

/**
 * Why an item is kept out of bulk selling and auto-salvage, or null. On top of sellRefusal: favourites, unidentified
 * items, class tools, Legendary and Mythic items, and anything that might be an upgrade. The last two kinds of doubt are
 * the game's guess, so a piece the player marked for sale themselves goes: the mark is their answer.
 */
export function bulkProtection(hero: Hero, item: Item, ctx: EvalContext): string | null {
  const refuse = sellRefusal(item);
  if (refuse) return refuse;
  if (item.favorite) return 'Favourite.';
  if (CLASS_TOOLS.has(item.templateId)) return 'Class tool.';
  if (hasRarity(item) && rarityRank(itemRarity(item)) >= 4) return `${itemRarity(item) === 'mythic' ? 'Mythic' : 'Legendary'}: sell it by hand if you mean to.`;
  if (item.junk) return null;
  const v = evaluateItem(hero, item, ctx).verdict;
  // unidentified items are kept unless the evaluation proved even a +3 copy would be junk
  if (hasRarity(item) && !ctx.known(item) && v !== 'junk') return 'Unidentified: it might be valuable.';
  if (v === 'upgrade' || v === 'potential') return 'It might be an upgrade.';
  return null;
}

/** Junk the player marked, plus junk the evaluation suggests, minus anything protected. */
export function isSuggestedJunk(hero: Hero, item: Item, ctx: EvalContext): boolean {
  if (item.locked || item.favorite) return false;
  return evaluateItem(hero, item, ctx).verdict === 'junk';
}

export function junkIds(hero: Hero, ctx: EvalContext, which: 'marked' | 'suggested' | 'all' = 'all'): string[] {
  return hero.inventory
    .filter((it) => {
      if (bulkProtection(hero, it, ctx)) return false;
      const marked = Boolean(it.junk);
      const suggested = isSuggestedJunk(hero, it, ctx);
      return which === 'marked' ? marked : which === 'suggested' ? suggested : marked || suggested;
    })
    .map((it) => it.id);
}

// ---------------------------------------------------------------------------------------------------------------
// Salvage
// ---------------------------------------------------------------------------------------------------------------

/** Merchant price for one unit (economy.ts); a merchant who trades in such goods pays more. */
export function unitSalePrice(item: Item, merchant?: MerchantKind): number {
  return salePrice(item, merchant);
}

/** Breaking an item down anywhere gives a share of what any merchant pays, for the whole stack. */
export function salvageValue(item: Item): number {
  return Math.max(1, Math.round(unitSalePrice(item) * ECONOMY.sell.salvage)) * Math.max(1, item.quantity);
}

export function salvageRefusal(item: Item): string | null {
  if (item.locked) return 'Locked: unlock it to salvage.';
  if (item.questId || item.category === 'key' || item.templateId === 'amulet_of_yendor' || item.templateId === 'lore_page') return 'This cannot be salvaged.';
  if (CLASS_TOOLS.has(item.templateId)) return 'Your class tool cannot be salvaged.';
  return null;
}

// ---------------------------------------------------------------------------------------------------------------
// Handling many things at once
// ---------------------------------------------------------------------------------------------------------------

/** Wands, artifacts and class tools: used by their charges, not worn. The mage's staff is a weapon first. */
export function isRelicItem(it: Pick<Item, 'category' | 'templateId'>): boolean {
  return it.category === 'wand' || it.templateId.startsWith('artifact_') || (it.category !== 'weapon' && CLASS_TOOLS.has(it.templateId));
}

/** The shelves the backpack is laid out on, in order. */
export const PACK_SHELVES = [
  { id: 'gear', label: 'Gear' },
  { id: 'relics', label: 'Wands and relics' },
  { id: 'brews', label: 'Potions and scrolls' },
  { id: 'supplies', label: 'Supplies' },
] as const;

/** Which shelf an item stands on, as an index into PACK_SHELVES. */
export function packShelf(item: Pick<Item, 'category' | 'templateId'>): number {
  if (isRelicItem(item)) return 1;
  if (item.category === 'weapon' || item.category === 'armor' || item.category === 'ring') return 0;
  return item.category === 'potion' || item.category === 'scroll' ? 2 : 3;
}

/**
 * What "Tidy up" picks: junk the player marked and junk the evaluation is sure of. Unlike a bulk sale it takes a piece
 * with a known curse, which no merchant will. The player sees the picks and can change them before anything goes.
 */
export function tidyIds(hero: Hero, ctx: EvalContext): string[] {
  return hero.inventory
    .filter((it) => {
      if (salvageRefusal(it) || it.favorite) return false;
      if (hasRarity(it) && rarityRank(itemRarity(it)) >= 4) return false;
      return Boolean(it.junk) || isSuggestedJunk(hero, it, ctx);
    })
    .map((it) => it.id);
}

/** Why a player might regret losing this, or null. Asked before several things go at once. */
export function partingDoubt(hero: Hero, item: Item, ctx: EvalContext): string | null {
  if (item.favorite) return 'a favourite';
  if (hasRarity(item) && rarityRank(itemRarity(item)) >= 2) return itemRarity(item);
  if (item.junk) return null;
  if (ESSENTIAL.has(item.templateId) || item.category === 'food' || item.category === 'fuel') return 'a supply you may need';
  const v = evaluateItem(hero, item, ctx).verdict;
  if (v === 'upgrade' || v === 'potential') return 'may be better than what you wear';
  if (v !== 'junk' && !ctx.known(item)) return 'unidentified';
  return null;
}

export interface PartingPlan {
  /** what can go */
  ids: string[];
  /** what it brings, whole stacks */
  gold: number;
  /** how many of the picks have to stay */
  kept: number;
  /** backpack slots this frees */
  slots: number;
  doubts: { item: Item; why: string }[];
}

/** What salvaging (or selling, here and now) these picks would do: what cannot go is left out, not a reason to refuse. */
export function planParting(hero: Hero, items: readonly Item[], ctx: EvalContext, how: 'salvage' | 'sell', merchant?: MerchantKind): PartingPlan {
  const go = items.filter((it) => (how === 'salvage' ? salvageRefusal(it) : sellRefusal(it)) === null);
  return {
    ids: go.map((it) => it.id),
    gold: go.reduce((sum, it) => sum + (how === 'salvage' ? salvageValue(it) : unitSalePrice(it, merchant) * Math.max(1, it.quantity)), 0),
    kept: items.length - go.length,
    slots: slotsUsed(go),
    doubts: go.flatMap((item) => {
      const why = partingDoubt(hero, item, ctx);
      return why ? [{ item, why }] : [];
    }),
  };
}

/** Which of these floor finds fit, taken one after another. */
export function findsThatFit(hero: Pick<Hero, 'packSlots' | 'packDebt' | 'inventory' | 'autoSalvage'>, finds: readonly Item[]): Item[] {
  let room = freeSlots(hero);
  return finds.filter((it) => {
    if (!canFit(hero, it)) return false;
    if (!takesSlot(it) || stackTarget(hero.inventory, it)) return true;
    return room-- > 0;
  });
}

export interface AutoSalvageRules {
  enabled: boolean;
  /** salvage only at or below this tier */
  maxRarity: Extract<Rarity, 'common' | 'uncommon' | 'rare'>;
  /** spare copies (the evaluation's duplicate junk) */
  duplicates: boolean;
  /** plain weaker gear (the evaluation's junk) */
  inferior: boolean;
  /** #2611: keep one slot free for this */
  hold?: HoldKind;
}

export const DEFAULT_AUTO_SALVAGE: AutoSalvageRules = { enabled: false, maxRarity: 'common', duplicates: true, inferior: true };

/** Would the hero's auto-salvage rules break this pickup down? Never for protected or unidentified items. */
export function autoSalvageMatches(hero: Hero, item: Item, ctx: EvalContext): boolean {
  const rules = hero.autoSalvage;
  if (!rules?.enabled || !hasRarity(item) || salvageRefusal(item)) return false;
  if (rarityRank(itemRarity(item)) > rarityRank(rules.maxRarity)) return false;
  if (bulkProtection(hero, item, ctx)) return false;
  const ev = evaluateItem(hero, item, ctx);
  if (ev.verdict !== 'junk') return false;
  const dup = ev.reasons.some((r) => /copy|copies/i.test(r));
  return dup ? rules.duplicates : rules.inferior;
}

export function sanitizeAutoSalvage(raw: unknown): AutoSalvageRules {
  const r = (raw ?? {}) as Partial<AutoSalvageRules>;
  return {
    enabled: r.enabled === true,
    maxRarity: r.maxRarity === 'uncommon' || r.maxRarity === 'rare' ? r.maxRarity : 'common',
    duplicates: r.duplicates !== false,
    inferior: r.inferior !== false,
    hold: typeof r.hold === 'string' && Object.hasOwn(HOLD_KINDS, r.hold) ? r.hold : undefined,
  };
}

// ---------------------------------------------------------------------------------------------------------------
// #55: Smart auto-pickup filters
// ---------------------------------------------------------------------------------------------------------------

export interface AutoPickupConfig {
  gold: boolean;
  arrows: boolean;
  oilFlasks: boolean;
  /** When true, gear upgrades prompt instead of silently picking up. */
  promptGearUpgrades: boolean;
  /** When true, unread (unidentified) scrolls prompt instead of silently picking up. */
  promptUnreadScrolls: boolean;
}

export const DEFAULT_AUTO_PICKUP: AutoPickupConfig = {
  gold: true,
  arrows: true,
  oilFlasks: true,
  promptGearUpgrades: false,
  promptUnreadScrolls: false,
};

export function sanitizeAutoPickup(raw: unknown): AutoPickupConfig {
  const r = (raw ?? {}) as Partial<AutoPickupConfig>;
  return {
    gold: r.gold !== false,
    arrows: r.arrows !== false,
    oilFlasks: r.oilFlasks !== false,
    promptGearUpgrades: r.promptGearUpgrades === true,
    promptUnreadScrolls: r.promptUnreadScrolls === true,
  };
}

export function isArrowOrAmmo(item: Pick<Item, 'category' | 'templateId'>): boolean {
  return item.category === 'thrown' || item.templateId.includes('arrow') || item.templateId.includes('dart');
}

export function isOilFlask(item: Pick<Item, 'category' | 'templateId'>): boolean {
  return item.category === 'fuel' || item.templateId.startsWith('oil_flask');
}

/**
 * #55: Decide whether stepping onto `item` should auto-collect it or leave it with an optional prompt.
 */
export function shouldAutoPickup(hero: Hero, item: Item, ctx: EvalContext): { auto: boolean; promptReason?: string } {
  const cfg = hero.autoPickup ?? DEFAULT_AUTO_PICKUP;
  if (item.category === 'gold') return { auto: cfg.gold };
  if (isArrowOrAmmo(item)) return { auto: cfg.arrows };
  if (isOilFlask(item)) return { auto: cfg.oilFlasks };

  if (cfg.promptUnreadScrolls && item.category === 'scroll' && !ctx.known(item)) {
    return { auto: false, promptReason: 'Unread scroll' };
  }
  if (cfg.promptGearUpgrades && (item.category === 'weapon' || item.category === 'armor' || item.category === 'ring')) {
    const v = evaluateItem(hero, item, ctx).verdict;
    if (v === 'upgrade' || v === 'potential') {
      return { auto: false, promptReason: v === 'upgrade' ? 'Gear upgrade' : 'Potential upgrade' };
    }
  }
  return { auto: true };
}

// ---------------------------------------------------------------------------------------------------------------
// Making room
// ---------------------------------------------------------------------------------------------------------------

/** Supplies a delver should never give up to make room. */
const ESSENTIAL = new Set(['potion_healing', 'potion_strength', 'scroll_upgrade', 'scroll_identify', 'oil_flask', 'oil_flask_large']);

/** True for items worth taking over the least useful thing in a full pack. */
export function isImportantPickup(hero: Hero, item: Item, ctx: EvalContext): boolean {
  if (ESSENTIAL.has(item.templateId) || item.category === 'food' || item.category === 'fuel') return true;
  if (!hasRarity(item)) return false;
  // a wand is a ranged answer to a fight: worth a slot unless it's a spare third copy
  if (item.category === 'wand') return hero.inventory.filter((i) => i.templateId === item.templateId).length < 2;
  const v = evaluateItem(hero, item, ctx).verdict;
  return v === 'upgrade' || v === 'potential' || v === 'unique' || rarityRank(itemRarity(item)) >= 2;
}

/**
 * The carried item a full pack can best spare: marked or suggested junk first, then plain weaker gear, then the
 * cheapest non-essential stack. Never locked, favourite, quest or class items. Null when nothing can go.
 */
export function leastUseful(hero: Hero, ctx: EvalContext, except?: string): Item | null {
  let best: Item | null = null;
  let bestScore = Infinity;
  for (const it of hero.inventory) {
    if (it.id === except) continue;
    const score = spareScore(hero, it, ctx);
    if (score < bestScore) {
      bestScore = score;
      best = it;
    }
  }
  return best;
}

/**
 * How easily a full pack can spare this carried item (lower = easier): marked or suggested junk first, then plain
 * weaker gear, then the cheapest non-essential stack. Infinity for anything that should never go: free items,
 * locked, favourite, quest and class items, essential supplies, possible upgrades.
 */
export function spareScore(hero: Hero, it: Item, ctx: EvalContext): number {
  if (!takesSlot(it) || it.locked || it.favorite || salvageRefusal(it)) return Infinity;
  if (ESSENTIAL.has(it.templateId) || it.category === 'food' || it.category === 'fuel') return Infinity;
  const v = hasRarity(it) ? evaluateItem(hero, it, ctx).verdict : 'none';
  if (v === 'upgrade' || v === 'potential' || v === 'unique') return Infinity;
  const tier = it.junk || v === 'junk' ? 0 : v === 'inferior' ? 1 : v === 'none' ? 2 : 3;
  return tier * 100000 + unitSalePrice(it) * Math.max(1, it.quantity);
}
