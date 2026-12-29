/**
 * The backpack: nine worn slots around the hero, the gear bag, the pouches, and the details of what is selected.
 * A big screen shows all four; a phone shows Gear or Supplies and opens the details over them. The rules (slots,
 * limits, junk, prices) are in core/inventoryRules.ts and core/itemEval.ts.
 */
import React,{ useEffect,useState } from 'react';
import { isSmallGear,isWearable,ownItem,slotOf,SLOT_NAMES,SLOTS,wornItems,type WornSlot } from '../core/equipment';
import { ACTIVATED_ARTIFACTS } from '../core/expansionItems';
import { attuneRefusal,gathersCharge } from '../core/attunement';
import { DUST_REROLL_COST,salvageMaterialYield,SCRAP_REINFORCE_COST } from '../core/crafting';
import { carried,findsThatFit,freeSlots,isRelicItem,keyFloorLabel,leastUseful,PACK_SHELVES,packShelf,planParting,pouchLimit,pouchOf,salvageRefusal,salvageValue,sellRefusal,slotsUsed,takesSlot,tidyIds,unitSalePrice,type ItemMark,type PouchId } from '../core/inventoryRules';
import type { MerchantKind } from '../core/economy';
import { worksWithWorn } from '../core/gearLinks';
import { RENDER_DELAY,renderOilFor } from '../core/hunger';
import { shopSalePrice } from '../core/actions/shop';
import { canSocketRune,RUNE_TEMPLATES } from '../core/runes';
import { getArmorDrRange,getItemStrengthReq,getWeaponDamageRange } from '../core/content';
import { groupKey,usefulnessScore,VERDICT_META,type ItemEvaluation,type Verdict } from '../core/itemEval';
import { AFFIX_BY_ID,CLASS_TOOLS,hasRarity,RARITIES,RARITY_DEFS,type Rarity } from '../core/itemRarity';
import type { GameEngine } from '../core/engine';
import type { Hero,Item } from '../core/types';
import type { PlayerCommand } from '../core/coopTypes';
import { upgradePreview } from './upgradePreview';
import { UiIcon,type UiIconName } from './UiIcon';
import { getCategoryDisplayLabel,getPrimaryActionMeta,ItemIcon } from './ItemIcon';
import { ItemDetails } from './ItemDetails';
import { moveInBag,PicksBar } from './bagPicks';
import {
  AutoPickupPanel,AutoSalvagePanel,BuildLine,invMemory,LoadoutBar,propertyWords,rarityOf,rarityStyle,RarityTag,rememberInv,VerdictTag,
  type InvCategory,type InvQuick,type InvSort,type InvTab,type InvView,
} from './inventoryUi';

interface ModalProps {
  engine: GameEngine;
  onClose: () => void;
  onStartThrow: (itemId: string) => void;
  onStartZap: (itemId: string) => void;
  onCoopCommand?: (cmd: PlayerCommand) => void;
  onRefresh: () => void;
  /** Full pack with a find underfoot: open the swap sheet (SwapModal.tsx). */
  onOpenSwap?: () => void;
}

const CATEGORY_ORDER: Record<string, number> = {
  weapon: 1,
  armor: 2,
  ring: 3,
  wand: 4,
  potion: 5,
  scroll: 6,
  food: 7,
  thrown: 8,
  seed: 9,
  key: 10,
  misc: 11,
  gold: 12,
};

function matchesFilter(it: Item, filter: InvCategory): boolean {
  switch (filter) {
    case 'all': return true;
    case 'weapons': return it.category === 'weapon';
    case 'armor': return it.category === 'armor' || isSmallGear(it);
    default: return it.category === 'ring' || isRelicItem(it);
  }
}

const isGearItem = isWearable;

/** Sold / stack value (merchant price for the whole stack). */
const stackValue = (it: Item) => shopSalePrice(it) * Math.max(1, it.quantity);

/** Where a key stands against the floor the hero is on (inspector and pouch chip titles). */
export function keyStatusText(item: Item, depth: number): string {
  if (item.category !== 'key') return '';
  if (typeof item.keyDepth !== 'number') return 'Opens a lock on any floor.';
  if (item.keyDepth === depth) return `For Floor ${item.keyDepth}: this floor.`;
  return item.keyDepth < depth ? `For Floor ${item.keyDepth}, behind you: it opens nothing here.` : `For Floor ${item.keyDepth}, further down.`;
}

/** Something a person asked for: carried free, and never in the way of the backpack. */
const isQuestItem = (it: Item) => Boolean(it.questId) && it.category !== 'key';
/** Neither can be sold, salvaged or dropped with a handful of other things. */
const isPickable = (it: Item) => !it.questId && it.category !== 'key';

type SupplyGroup = PouchId | 'tools' | 'keys' | 'quest';
const SUPPLY_GROUPS: readonly { id: SupplyGroup; label: string; icon: UiIconName }[] = [
  { id: 'tools', label: 'Class tools', icon: 'crown' },
  { id: 'potions', label: 'Potions', icon: 'potion' },
  { id: 'scrolls', label: 'Scrolls', icon: 'scroll' },
  { id: 'larder', label: 'Food and oil', icon: 'food' },
  { id: 'throwing', label: 'Throwing and seeds', icon: 'target' },
  { id: 'curios', label: 'Curios', icon: 'spark' },
  { id: 'keys', label: 'Keys', icon: 'key' },
  { id: 'quest', label: 'Quest', icon: 'chat' },
];
/** Where a thing that takes no slot is shown. */
function supplyGroup(it: Item): SupplyGroup {
  if (isQuestItem(it)) return 'quest';
  if (it.category === 'key') return 'keys';
  if (CLASS_TOOLS.has(it.templateId)) return 'tools';
  return pouchOf(it) ?? (it.category === 'potion' ? 'potions' : it.category === 'scroll' ? 'scrolls' : 'curios');
}

const SLOT_ICONS: Record<WornSlot, UiIconName> = {
  weapon: 'sword', armor: 'shield', head: 'helmet', hands: 'gloves', feet: 'boots', ring: 'ring', ring2: 'ring', trinket: 'trinket', trinket2: 'trinket',
};

/** The hero as they stand, wearing what they wear. Decoration: every slot around it is a button of its own. */
const HeroFigure: React.FC<{ hero: Hero }> = ({ hero }) => {
  const [url, setUrl] = useState<string | null>(null);
  const worn = SLOTS.map((s) => hero.equipment[s]?.templateId ?? '').join();
  useEffect(() => {
    let alive = true;
    let cancel: (() => void) | undefined;
    void import('../render/itemThumbnails').then((m) => { if (alive) cancel = m.requestHeroPreview(hero, setUrl); }).catch(() => undefined);
    return () => { alive = false; cancel?.(); };
  }, [hero, worn]);
  return <span className="spd-hero-figure" aria-hidden="true">{url && <img src={url} alt="" draggable={false} />}</span>;
};

function salvageMats(...items: Item[]): string {
  let scrap = 0;
  let arcaneDust = 0;
  for (const item of items) {
    const y = salvageMaterialYield(item);
    scrap += y.scrap;
    arcaneDust += y.arcaneDust;
  }
  return `${scrap ? `, ${scrap} scrap` : ''}${arcaneDust ? `, ${arcaneDust} dust` : ''}`;
}

/** #2612: what breaking an item down brings against selling it, and what those materials would then cover. */
const SalvageCompare: React.FC<{ item: Item; hero: GameEngine['state']['hero']; merchant?: MerchantKind; coop: boolean }> = ({ item, hero, merchant, coop }) => {
  const y = coop ? { scrap: 0, arcaneDust: 0 } : salvageMaterialYield(item);
  const scrap = (hero.salvageMaterials?.scrap ?? 0) + y.scrap;
  const dust = (hero.salvageMaterials?.arcaneDust ?? 0) + y.arcaneDust;
  return (
    <p className="spd-hint-line" data-testid="salvage-compare">
      Salvage: {salvageValue(item)}g{coop ? '' : salvageMats(item)}. {sellRefusal(item) ? 'No merchant will take it.' : `Sold to a merchant: ${unitSalePrice(item, merchant) * Math.max(1, item.quantity)}g.`}
      {y.scrap > 0 && ` Scrap would stand at ${scrap}/${SCRAP_REINFORCE_COST} toward +1 on a weapon or armor${scrap >= SCRAP_REINFORCE_COST ? ': enough' : ''}.`}
      {y.arcaneDust > 0 && ` Dust at ${dust}/${DUST_REROLL_COST} toward new affixes${dust >= DUST_REROLL_COST ? ': enough' : ''}.`}
    </p>
  );
};

export const InventoryModal: React.FC<ModalProps> = ({
  engine,
  onClose,
  onStartThrow,
  onStartZap,
  onCoopCommand,
  onRefresh,
  onOpenSwap,
}) => {
  const hero = engine.state.hero;
  // view state survives closing the bag and selling (inventoryUi.invMemory)
  const initialSelectedId =
    (invMemory.selectedId && ownItem(hero, invMemory.selectedId)
      ? invMemory.selectedId
      : null) ?? hero.inventory.find(takesSlot)?.id ?? hero.equipment.weapon?.id ?? hero.inventory[0]?.id ?? null;
  const [selectedId, setSelectedIdRaw] = useState<string | null>(initialSelectedId);
  const [filter, setFilterRaw] = useState<InvCategory>(invMemory.category);
  const [quick, setQuickRaw] = useState<InvQuick>(invMemory.quick);
  const [rarityFilter, setRarityRaw] = useState<Rarity | 'any'>(invMemory.rarity);
  const [sortBy, setSortRaw] = useState<InvSort>(invMemory.sort);
  const [view, setViewRaw] = useState<InvView>(invMemory.view);
  const [search, setSearchRaw] = useState(invMemory.search);
  const [equipOpen, setEquipOpenRaw] = useState(invMemory.equipOpen);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [showRules, setShowRules] = useState(false);
  /** Gear or supplies, where there is no room for both. */
  const [tab, setTabRaw] = useState<InvTab>(invMemory.tab);
  const [confirmSalvage, setConfirmSalvage] = useState<string | null>(null);
  /** The floor item whose Salvage was tapped once (#2796). */
  const [sureGroundId, setSureGroundId] = useState<string | null>(null);
  /** Picking several at once; null when a tap opens an item as usual. */
  const [picks, setPicks] = useState<ReadonlySet<string> | null>(null);
  const [upgradeMode, setUpgradeMode] = useState<{ scrollId: string; kind: 'upgrade' | 'identify' | 'rune' } | null>(null);
  const setSelectedId = (id: string | null) => {
    setSelectedIdRaw(id);
    setConfirmSalvage(null);
    rememberInv({ selectedId: id });
  };
  const setTab = (v: InvTab) => {
    setTabRaw(v);
    rememberInv({ tab: v });
    // the bar under the list speaks of something in the list
    const now = selectedId ? ownItem(hero, selectedId) : undefined;
    const fits = (it: Item) => takesSlot(it) === (v === 'gear');
    const first = now && (fits(now) || (v === 'gear' && slotOf(hero, now.id))) ? undefined : hero.inventory.find(fits);
    if (first && !picks) setSelectedId(first.id);
  };
  const setFilter = (v: InvCategory) => { setFilterRaw(v); rememberInv({ category: v }); };
  const setQuick = (v: InvQuick) => { setQuickRaw(v); rememberInv({ quick: v }); };
  const setRarityFilter = (v: Rarity | 'any') => { setRarityRaw(v); rememberInv({ rarity: v }); };
  const setSortBy = (v: InvSort) => { setSortRaw(v); rememberInv({ sort: v }); };
  const setView = (v: InvView) => { setViewRaw(v); rememberInv({ view: v }); };
  const setSearch = (v: string) => { setSearchRaw(v); rememberInv({ search: v }); };
  const setEquipOpen = (v: boolean) => { setEquipOpenRaw(v); rememberInv({ equipOpen: v }); };

  // keep the scroll position across reopening and selling
  const gridRef = React.useRef<HTMLDivElement>(null);
  const packListRef = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    if (gridRef.current) gridRef.current.scrollTop = invMemory.scrollTop;
    if (packListRef.current) packListRef.current.scrollTop = invMemory.scrollTop;
  }, []);
  // what came in since the bag was last open wears a mark until it closes again
  const [seenSeq] = useState(() => {
    const now = hero.acquireSeq ?? 0;
    return invMemory.seenSeq === null || invMemory.seenSeq > now ? now : invMemory.seenSeq;
  });
  useEffect(() => () => rememberInv({ seenSeq: hero.acquireSeq ?? 0 }), [hero]);
  const isNew = (it: Item) => (it.acquired ?? 0) > seenSeq;
  const onListScroll = (e: React.UIEvent<HTMLDivElement>) => rememberInv({ scrollTop: e.currentTarget.scrollTop });

  const inShop = engine.isInShop();
  const known = (it: Item) => engine.isItemIdentified(it);
  const cap = engine.packCapacity();
  const used = slotsUsed(hero.inventory);
  const over = used > cap;

  // routes an action to the co-op server or the local engine, then refreshes
  const run = (cmd: PlayerCommand, local: () => void) => {
    if (onCoopCommand) onCoopCommand(cmd);
    else local();
    onRefresh();
  };

  // The engine mutates inventory in place, so derive these on every refresh.
  const evals = new Map<string, ItemEvaluation>();
  for (const it of hero.inventory) evals.set(it.id, engine.evaluateItem(it));
  const verdictOf = (it: Item): Verdict => evals.get(it.id)?.verdict ?? 'none';
  const isJunk = (it: Item) => Boolean(it.junk) || verdictOf(it) === 'junk';
  const isEnchanted = (it: Item) => Boolean(it.enchant || it.glyph || it.edges?.length || it.affixes?.some((a) => AFFIX_BY_ID.get(a)?.tier !== 'minor'));
  const isUsable = (it: Item) => {
    if (it.category === 'weapon' || it.category === 'armor') return hero.strength >= getItemStrengthReq(it) && !(it.cursed && it.cursedKnown);
    if (it.maxCharges && it.templateId !== 'spirit_bow') return (it.charges ?? 0) > 0;
    return it.category !== 'key' && it.category !== 'misc';
  };
  const matchesQuick = (it: Item, q: InvQuick) =>
    q === 'none' ||
    (q === 'new' && isNew(it)) ||
    (q === 'upgrades' && (verdictOf(it) === 'upgrade' || verdictOf(it) === 'potential')) ||
    (q === 'junk' && isJunk(it)) ||
    (q === 'enchanted' && isEnchanted(it)) ||
    (q === 'works' && worksWithWorn(hero, it, known).length > 0) ||
    (q === 'usable' && isUsable(it));

  const filterCounts: Record<InvCategory, number> = { all: 0, weapons: 0, armor: 0, trinkets: 0 };
  const quickCounts: Record<InvQuick, number> = { none: 0, new: 0, upgrades: 0, works: 0, junk: 0, enchanted: 0, usable: 0 };
  for (const it of hero.inventory) {
    if (takesSlot(it)) for (const key of ['all', 'weapons', 'armor', 'trinkets'] as const) if (matchesFilter(it, key)) filterCounts[key]++;
    if (isPickable(it)) for (const key of ['new', 'upgrades', 'works', 'junk', 'enchanted', 'usable'] as const) if (matchesQuick(it, key)) quickCounts[key]++;
  }

  const query = search.trim().toLocaleLowerCase();
  const matchesSearch = (it: Item) => !query || `${engine.getDisplayName(it)} ${getCategoryDisplayLabel(it)} ${rarityOf(it) ?? ''} ${known(it) ? propertyWords(it) : ''}`.toLocaleLowerCase().includes(query);
  // the bag holds what takes a slot; everything else has its place in the pouches
  const filtered = hero.inventory.filter((it) => {
    if (!takesSlot(it)) return false;
    if (upgradeMode) return true;
    if (!matchesFilter(it, filter) || !matchesQuick(it, quick)) return false;
    if (rarityFilter !== 'any' && rarityOf(it) !== rarityFilter) return false;
    return matchesSearch(it);
  });
  const supplies = hero.inventory.filter((it) => !takesSlot(it));
  const depth = engine.state.currentDepth;
  const shownSupplies = SUPPLY_GROUPS.map((g) => ({
    ...g,
    items: supplies
      .filter((it) => supplyGroup(it) === g.id && (upgradeMode || (matchesSearch(it) && (quick === 'none' || (isPickable(it) && matchesQuick(it, quick))))))
      .sort((a, b) => Number(b.keyDepth === depth) - Number(a.keyDepth === depth) || (b.keyDepth ?? 0) - (a.keyDepth ?? 0)
        || Number(Boolean(b.favorite)) - Number(Boolean(a.favorite)) || engine.getDisplayName(a).localeCompare(engine.getDisplayName(b))),
  })).filter((g) => g.items.length > 0);
  const sorted = [...filtered].sort((a, b) => {
    const shelf = sortBy === 'category' ? packShelf(a) - packShelf(b) : 0;
    if (shelf) return shelf;
    const fav = Number(Boolean(b.favorite)) - Number(Boolean(a.favorite));
    if (fav) return fav;
    const nameOrder = engine.getDisplayName(a).localeCompare(engine.getDisplayName(b));
    const cat = (CATEGORY_ORDER[a.category] ?? 99) - (CATEGORY_ORDER[b.category] ?? 99);
    const rar = (rarityOf(b) ? RARITY_DEFS[rarityOf(b)!].rank : -1) - (rarityOf(a) ? RARITY_DEFS[rarityOf(a)!].rank : -1);
    switch (sortBy) {
      case 'name': return nameOrder;
      case 'value': return stackValue(b) - stackValue(a) || nameOrder;
      case 'rarity': return rar || cat || nameOrder;
      case 'useful': return usefulnessScore(evals.get(b.id)!) - usefulnessScore(evals.get(a.id)!) || rar || nameOrder;
      case 'strength': return (getItemStrengthReq(a) || 99) - (getItemStrengthReq(b) || 99) || cat || nameOrder;
      case 'newest': return (b.acquired ?? 0) - (a.acquired ?? 0);
      default: return cat || rar || nameOrder;
    }
  });
  // genuinely identical gear shows as one card with a count
  const groups: { item: Item; count: number; ids: string[] }[] = [];
  const byKey = new Map<string, { item: Item; count: number; ids: string[] }>();
  for (const it of sorted) {
    if (it.stackable || !hasRarity(it) || upgradeMode) {
      groups.push({ item: it, count: 1, ids: [it.id] });
      continue;
    }
    const key = `${groupKey(it)}|${it.locked ? 'L' : ''}${it.favorite ? 'F' : ''}${it.junk ? 'J' : ''}`;
    const g = byKey.get(key);
    if (g) {
      g.count++;
      g.ids.push(it.id);
    } else {
      const ng = { item: it, count: 1, ids: [it.id] };
      byKey.set(key, ng);
      groups.push(ng);
    }
  }
  /** Everything on show, in order: the bag, then the pouches. */
  const order = [...groups, ...shownSupplies.flatMap((g) => g.items.map((item) => ({ item, count: 1, ids: [item.id] })))];
  // laid out by type, each shelf has its name over it
  const shelved = !upgradeMode && sortBy === 'category' && filter === 'all';
  const shelfOver = (i: number): string | null => {
    const shelf = packShelf(groups[i].item);
    return shelved && (i === 0 || packShelf(groups[i - 1].item) !== shelf) ? PACK_SHELVES[shelf].label : null;
  };

  // picking several: whatever left the pack in the meantime is no longer picked
  const picking = picks !== null && !upgradeMode;
  const picked = picks ? hero.inventory.filter((it) => picks.has(it.id)) : [];
  const shownIds = (tab === 'supplies' ? order.slice(groups.length).filter((g) => isPickable(g.item)) : groups).flatMap((g) => g.ids);
  const inView = new Set(order.flatMap((g) => g.ids));
  const allShown = shownIds.length > 0 && shownIds.every((id) => picks?.has(id));
  const isPicked = (ids: string[]) => ids.every((id) => picks?.has(id));
  const togglePicks = (ids: string[]) => {
    const next = new Set(picks ?? []);
    const off = ids.every((id) => next.has(id));
    for (const id of ids) if (off) next.delete(id); else if (!ownItem(hero, id) || isPickable(ownItem(hero, id)!)) next.add(id);
    setPicks(next);
  };
  const clearFilters = () => { setSearch(''); setFilter('all'); setQuick('none'); setRarityFilter('any'); };
  const donePicking = () => {
    setPicks(null);
    if (quick === 'junk') setQuick('none');
  };
  const filtersOn = Boolean(search) || filter !== 'all' || quick !== 'none' || rarityFilter !== 'any';
  const junkToTidy = tidyIds(hero, engine.evalCtx);
  /** Show the junk and nothing else, already picked: one more tap clears it. */
  const tidyUp = () => {
    clearFilters();
    setQuickRaw('junk'); // not remembered: a bag closed half way opens on the whole pack
    setPicks(new Set(junkToTidy));
    setSheetOpen(false);
  };

  const equippedItems = wornItems(hero);
  const selected: Item | undefined =
    equippedItems.find((item) => item?.id === selectedId) ??
    hero.inventory.find((item) => item.id === selectedId) ??
    (!upgradeMode ? order[0]?.item ?? equippedItems[0] : undefined);
  const isEquipped = Boolean(selected && equippedItems.some((item) => item?.id === selected.id));
  const selectedGroup = selected ? order.find((g) => g.ids.includes(selected.id)) : undefined;
  const selectedEval = selected && !isEquipped ? evals.get(selected.id) ?? engine.evaluateItem(selected) : undefined;

  // full pack: what is lying under the hero that did not fit
  const groundHere = engine.groundItemsHere();
  const [swapGroundId, setSwapGroundId] = useState<string | null>(null);
  const swapTarget = groundHere.find((g) => g.id === swapGroundId) ?? groundHere[0];
  const fitting = findsThatFit(hero, groundHere);
  const targetFits = Boolean(swapTarget && fitting.some((g) => g.id === swapTarget.id));
  const worstJunk = hero.inventory
    .filter((it) => takesSlot(it) && isJunk(it) && !it.locked && !it.favorite && !salvageRefusal(it))
    .sort((a, b) => stackValue(a) - stackValue(b))[0];
  // no junk: offer to leave the least useful thing on the floor in its place (dropped, not destroyed)
  const forSlot = Boolean(swapTarget && takesSlot(swapTarget));
  const spare = forSlot && !worstJunk ? leastUseful(hero, engine.evalCtx) : null;

  const detailsBackRef = React.useRef<HTMLButtonElement>(null);
  const detailsTriggerRef = React.useRef<HTMLElement | null>(null);
  const packCloseRef = React.useRef<HTMLButtonElement>(null);
  const wasDetailPage = React.useRef(false);
  const detailPageOpen = Boolean(sheetOpen && selected && !upgradeMode);
  const openDetails = () => {
    detailsTriggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setSheetOpen(true);
  };
  const pick = (id: string) => {
    setSelectedId(id);
    openDetails();
  };
  React.useLayoutEffect(() => {
    if (detailPageOpen) {
      const back = detailsBackRef.current;
      if (back?.getClientRects().length) {
        wasDetailPage.current = true;
        back.focus({ preventScroll: true });
      }
    } else if (detailsTriggerRef.current) {
      const trigger = detailsTriggerRef.current;
      detailsTriggerRef.current = null;
      if (wasDetailPage.current) {
        wasDetailPage.current = false;
        (trigger.getClientRects().length ? trigger : packCloseRef.current)?.focus({ preventScroll: true });
      }
    }
  }, [detailPageOpen]);
  const backToPack = () => {
    setSheetOpen(false);
  };
  /** After something leaves the pack: back to the list, on what stood beside it, ready for the next one. */
  const moveOnFrom = (id: string) => {
    const at = order.findIndex((g) => g.ids.includes(id));
    const twin = order[at]?.ids.find((other) => other !== id);
    setSelectedId(twin ?? (order[at + 1] ?? order[at - 1])?.item.id ?? null);
    setSheetOpen(false);
  };
  /** A tap on something in the pack. */
  const tapItem = (e: React.MouseEvent, id: string, ids: string[]) => {
    if (picking || e.ctrlKey || e.metaKey) {
      setSelectedId(id);
      togglePicks(ids);
    } else pick(id);
  };
  /** Long press or right click: start picking with this one. */
  const holdItem = (e: React.MouseEvent, id: string, ids: string[]) => {
    e.preventDefault();
    if (upgradeMode) return;
    setSelectedId(id);
    togglePicks(ids);
  };

  const isEligibleForScroll = (item: Item): boolean => {
    if (!upgradeMode) return true;
    if (item.id === upgradeMode.scrollId) return false;
    if (upgradeMode.kind === 'upgrade') {
      return item.category === 'weapon' || item.category === 'armor' || item.category === 'ring' || item.category === 'wand';
    }
    if (upgradeMode.kind === 'rune') return canSocketRune(item) === null;
    return !engine.isItemIdentified(item);
  };

  const handleUnequip = (item: Item) => {
    const slot = slotOf(hero, item.id);
    if (!slot) return;
    if (onCoopCommand) {
      onCoopCommand({ type: 'unequip_slot', slot });
      return;
    }
    engine.unequipSlot(slot);
    setSelectedId(item.id);
    onRefresh();
  };

  const handleUse = (item: Item) => {
    if (RUNE_TEMPLATES.includes(item.templateId)) {
      setUpgradeMode({ scrollId: item.id, kind: 'rune' });
      setTab('gear');
      setSheetOpen(false);
      return;
    }
    if (item.category === 'scroll' && (item.templateId === 'scroll_upgrade' || item.templateId === 'scroll_identify')) {
      setUpgradeMode({
        scrollId: item.id,
        kind: item.templateId === 'scroll_upgrade' ? 'upgrade' : 'identify',
      });
      const unread = (it: Item) => it.id !== item.id && !known(it);
      setTab(item.templateId === 'scroll_identify' && !hero.inventory.some((it) => takesSlot(it) && unread(it)) && supplies.some(unread) ? 'supplies' : 'gear');
      setSheetOpen(false);
      return;
    }
    const isGear = isGearItem(item) && !slotOf(hero, item.id);
    if (onCoopCommand) {
      if (isGear) {
        onCoopCommand({ type: 'equip_item', itemId: item.id });
      } else {
        onCoopCommand({ type: 'use_item', itemId: item.id });
        onClose();
      }
      return;
    }
    engine.useItem(item.id);
    onRefresh();
    // Keep inventory open when equipping gear so players can manage multiple slots fluidly
    if (!isGear) {
      onClose();
    } else {
      setSelectedId(item.id);
    }
  };

  const handlePrimaryAction = (item: Item, equipped: boolean) => {
    const meta = getPrimaryActionMeta(item, equipped);
    if (item.maxCharges && item.templateId !== 'spirit_bow' &&
        (meta.kind === 'zap' || meta.kind === 'cloak' || ACTIVATED_ARTIFACTS.has(item.templateId)) &&
        (item.charges ?? 0) <= 0) return;
    if (meta.kind === 'none') return;
    if (meta.kind === 'unequip') {
      handleUnequip(item);
    } else if (meta.kind === 'zap') {
      onStartZap(item.id);
      onClose();
    } else if (meta.kind === 'throw') {
      onStartThrow(item.id);
      onClose();
    } else if (meta.kind === 'cloak') {
      if (onCoopCommand) onCoopCommand({ type: 'activate_cloak' });
      else {
        engine.activateCloak();
        onRefresh();
      }
      onClose();
    } else {
      handleUse(item);
    }
  };

  const handleApplyScroll = (target: Item) => {
    if (!upgradeMode || !isEligibleForScroll(target)) return;
    if (onCoopCommand) {
      onCoopCommand({ type: 'use_item', itemId: upgradeMode.scrollId, targetItemId: target.id });
      setUpgradeMode(null);
      onClose();
      return;
    }
    engine.useItem(upgradeMode.scrollId, target.id);
    setUpgradeMode(null);
    onRefresh();
    onClose();
  };

  const handlePinQuickslot = (slotIdx: number, itemId: string) => {
    const current = hero.quickslots[slotIdx];
    if (onCoopCommand) onCoopCommand({ type: 'set_quickslot', index: slotIdx, itemId: current === itemId ? '' : itemId });
    if (current === itemId) {
      engine.setQuickslot(slotIdx, null);
    } else {
      // Clear any duplicate pin of the same item in another slot
      hero.quickslots.forEach((qid, idx) => {
        if (qid === itemId && idx !== slotIdx) engine.setQuickslot(idx, null);
      });
      engine.setQuickslot(slotIdx, itemId);
    }
    onRefresh();
  };

  const toggleMark = (item: Item, mark: ItemMark) => {
    const on = !item[mark];
    run({ type: 'item_mark', itemId: item.id, mark, on }, () => engine.setItemMark(item.id, mark, on));
  };

  const salvage = (ids: string[]) => {
    moveOnFrom(ids[0]);
    run({ type: 'salvage_items', itemIds: ids }, () => engine.salvageItems(ids));
  };

  /** Goes at once when it could not be missed, as with several picks; otherwise the question opens. */
  const askSalvage = (item: Item) => {
    if (confirmSalvage === item.id) setConfirmSalvage(null);
    else if (planParting(hero, [item], engine.evalCtx, 'salvage').doubts.length) setConfirmSalvage(item.id);
    else salvage([item.id]);
  };

  const drop = (item: Item, cache = false) => {
    moveOnFrom(item.id);
    run({ type: 'drop_item', itemId: item.id, ...(cache ? { cache } : {}) }, () => engine.dropItem(item.id, cache));
  };

  const partWithPicks = (ids: string[], how: 'salvage' | 'sell') => {
    donePicking();
    setSelectedId(null);
    if (how === 'sell') run({ type: 'sell_items', itemIds: ids, bulk: false }, () => engine.sellItems(ids, false));
    else run({ type: 'salvage_items', itemIds: ids }, () => engine.salvageItems(ids));
  };

  const markPicks = (mark: 'locked' | 'junk', on: boolean) => {
    for (const it of picked) {
      if (mark === 'junk' && it.locked) continue;
      if (Boolean(it[mark]) !== on) run({ type: 'item_mark', itemId: it.id, mark, on }, () => engine.setItemMark(it.id, mark, on));
    }
  };

  const takeFinds = (finds: Item[]) => {
    for (const g of finds) run({ type: 'pickup_ground', groundItemId: g.id }, () => engine.pickupGroundItem(g.id));
  };

  const swapWith = (dropId: string, mode: 'drop' | 'salvage') => {
    if (!swapTarget) return;
    run({ type: 'swap_ground', groundItemId: swapTarget.id, dropItemId: dropId, mode }, () => engine.swapGroundItem(swapTarget.id, dropId, mode));
    setSelectedId(swapTarget.id);
  };

  const attuneWhy = selected?.category === 'wand' ? attuneRefusal(hero, selected.id, engine.getVisibleEnemies()) : null;

  const primaryMeta = selected ? getPrimaryActionMeta(selected, isEquipped) : null;
  const canPin = Boolean(selected && ((!isEquipped && (selected.category === 'weapon' || !isWearable(selected)) && selected.category !== 'key') || (isEquipped && primaryMeta?.kind !== 'unequip')));

  // The whole bag from the keyboard. D is left alone: a hand still walking with WASD must not drop anything.
  const modalRef = React.useRef<HTMLDivElement>(null);
  const detailsRef = React.useRef<HTMLDivElement>(null);
  const onBagKey = (e: KeyboardEvent) => {
    const root = modalRef.current;
    if (!root || upgradeMode || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const el = e.target instanceof Element ? e.target : null;
    if (el?.closest('input, textarea, select, [contenteditable="true"]')) return;
    const onCard = el?.closest<HTMLElement>('[data-bag-id]');
    // Tab can rest on a card that isn't the chosen one: its own press chooses it, and only then does Enter use it
    const other = Boolean(onCard && selected && !(selectedGroup?.ids ?? [selected.id]).includes(onCard.dataset.bagId!));
    const sideBySide = Boolean(detailsRef.current?.getClientRects().length);
    if (e.key === 'Enter') {
      // on a phone-wide window Enter opens the item, as a tap does
      if (!selected || picking || other || (el?.closest('button, a') && !(onCard && sideBySide))) return;
      e.preventDefault();
      if (!e.repeat) handlePrimaryAction(selected, isEquipped);
      return;
    }
    if (e.key.startsWith('Arrow') || /^[wasd]$/i.test(e.key)) {
      if (detailPageOpen && !root.querySelector('.spd-inv-left [data-bag-id]')?.checkVisibility({ visibilityProperty: true })) return;
      const id = moveInBag(root, e.key, selected?.id);
      if (id) {
        e.preventDefault();
        setSelectedId(id);
      }
      return;
    }
    if (e.key === ' ') {
      if (picking || !onCard || !selected || other || isEquipped) return; // while picking, the button's own press does it
      e.preventDefault();
      togglePicks(selectedGroup?.ids ?? [selected.id]);
      return;
    }
    if (e.repeat) return;
    const key = e.key.toLowerCase();
    const single = selected && !picking ? selected : undefined;
    const marks = single && !single.questId && single.category !== 'key';
    if (key === 't' && junkToTidy.length > 0 && !picking) tidyUp();
    else if (key === 'l' && picking && picked.length) markPicks('locked', !picked.every((it) => it.locked));
    else if (key === 'l' && marks) toggleMark(single, 'locked');
    else if (key === 'f' && marks) toggleMark(single, 'favorite');
    else if (key === 'j' && marks && !isEquipped && !single.locked) toggleMark(single, 'junk');
    else if (key === 'x' && single && !isEquipped && !salvageRefusal(single)) {
      if (confirmSalvage === single.id) salvage([single.id]);
      else { openDetails(); setConfirmSalvage(single.id); }
    } else if (key === 'delete' && single && !isEquipped && !single.locked && !single.questId) drop(single);
    else if (/^[1-4]$/.test(key) && single && canPin) handlePinQuickslot(Number(key) - 1, single.id);
    else return;
    e.preventDefault();
  };
  const onBagKeyRef = React.useRef(onBagKey);
  onBagKeyRef.current = onBagKey;
  useEffect(() => {
    // before the page's own arrows for windows, which would move the focus and leave the chosen item behind
    const onKey = (e: KeyboardEvent) => onBagKeyRef.current(e);
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  const getQuickslotNumber = (itemId: string): number | null => {
    const idx = hero.quickslots.indexOf(itemId);
    return idx >= 0 ? idx + 1 : null;
  };

  const keyStat = (it: Item): string => {
    if (it.category === 'weapon') {
      const r = getWeaponDamageRange(known(it) ? it : { ...it, level: 0 });
      return `${r.min}–${r.max} dmg`;
    }
    if (it.category === 'armor') {
      const r = getArmorDrRange(known(it) ? it : { ...it, level: 0 });
      return `${r.min}–${r.max} DR`;
    }
    if (it.maxCharges) return `${it.charges ?? 0}/${it.maxCharges} charges`;
    if (it.quantity > 1) return `×${it.quantity}`;
    return getCategoryDisplayLabel(it);
  };

  const primaryDisabled = Boolean(
    selected &&
      selected.maxCharges &&
      selected.templateId !== 'spirit_bow' &&
      (primaryMeta?.kind === 'zap' || primaryMeta?.kind === 'cloak' || ACTIVATED_ARTIFACTS.has(selected.templateId)) &&
      (selected.charges ?? 0) <= 0
  );
  const coarse = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
  const limitOf = (it: Item) => pouchLimit(hero, it);
  const renderBadges = (it: Item, count: number) => {
    const identified = known(it);
    const req = it.category === 'weapon' || it.category === 'armor' ? getItemStrengthReq(it) : null;
    const heavy = req !== null && hero.strength < req;
    const qSlot = getQuickslotNumber(it.id);
    return (
      <>
        {/* Top-left: strength still missing, else a mark for something new or unread */}
        {heavy ? (
          <span className="spd-badge-tl spd-badge-heavy" title={`Needs ${req} strength`}><UiIcon name="strength" size={10} />{req}</span>
        ) : !identified ? (
          <span className="spd-badge-tl spd-badge-unid">?</span>
        ) : isNew(it) ? (
          <span className="spd-badge-tl spd-badge-new">New</span>
        ) : null}
        {/* Top-right: +level, count, or charges */}
        {count > 1 ? (
          <span className="spd-badge-tr">×{count}</span>
        ) : it.level > 0 && identified ? (
          <span className="spd-badge-tr spd-badge-lvl">+{it.level}</span>
        ) : Number.isFinite(limitOf(it)) ? (
          <span className={`spd-badge-tr ${carried(hero.inventory, it.templateId) >= limitOf(it) ? 'spd-badge-full' : ''}`}>{it.quantity}/{limitOf(it)}</span>
        ) : it.category === 'key' && keyFloorLabel(it) ? (
          <span className="spd-badge-tr">F{it.keyDepth}{it.quantity > 1 ? ` ×${it.quantity}` : ''}</span>
        ) : it.quantity > 1 ? (
          <span className="spd-badge-tr">×{it.quantity}</span>
        ) : it.maxCharges ? (
          <span className="spd-badge-tr spd-badge-chg">{it.charges ?? 0}/{it.maxCharges}</span>
        ) : null}
        {/* Bottom-left: cursed, or enchanted */}
        {it.cursed && it.cursedKnown ? (
          <span className="spd-badge-bl spd-badge-curse"><UiIcon name="skull" size={11} /></span>
        ) : identified && (it.enchant || it.glyph) ? (
          <span className="spd-badge-bl spd-badge-ench">✦</span>
        ) : null}
        {/* Bottom-right: quickslot, else lock / favourite */}
        {qSlot !== null ? (
          <span className="spd-badge-br spd-badge-qs">{qSlot}</span>
        ) : it.locked ? (
          <span className="spd-badge-br spd-badge-mark" title="Protected"><UiIcon name="lock" size={11} /></span>
        ) : it.favorite ? (
          <span className="spd-badge-br spd-badge-mark" title="Favourite">★</span>
        ) : null}
      </>
    );
  };

  /** One thing in the bag's grid, or in a pouch (where a phone has room for its name as well). */
  const renderCard = (it: Item, count: number, ids: string[], pouch = false) => {
    const dispColor = engine.getItemDisplayColor(it);
    const eligible = isEligibleForScroll(it);
    const displayName = engine.getDisplayName(it);
    const v = it.junk ? 'junk' : verdictOf(it);
    const r = rarityOf(it);
    const limit = limitOf(it);
    const floor = keyFloorLabel(it);
    const here = it.category === 'key' && (it.keyDepth === undefined || it.keyDepth === depth);
    const stale = it.category === 'key' && typeof it.keyDepth === 'number' && it.keyDepth < depth;
    const how = Number.isFinite(limit) ? `, ${it.quantity} of ${limit}` : it.quantity > 1 ? `, ${it.quantity}` : '';
    return (
      <button
        key={it.id}
        data-bag-id={it.id}
        aria-pressed={picking ? isPicked(ids) : selected?.id === it.id}
        onContextMenu={(e) => { if (isPickable(it)) holdItem(e, it.id, ids); }}
        disabled={Boolean(upgradeMode && !eligible) || (picking && !isPickable(it))}
        aria-label={`${displayName}${count > 1 ? `, ${count} identical` : how}${floor ? `, ${floor}${here ? ', this floor' : ''}` : ''}${r ? `, ${RARITY_DEFS[r].name}` : ''}${v !== 'none' ? `, ${VERDICT_META[v].label}` : ''}`}
        title={it.category === 'key' ? `${displayName}: ${keyStatusText(it, depth)}` : `${displayName}: ${coarse ? 'double-tap' : 'double-click'} to ${getPrimaryActionMeta(it, false).label}`}
        style={rarityStyle(it)}
        className={`spd-item-card ${pouch ? 'spd-pouch-card' : ''} ${here ? 'spd-pouch-here' : ''} ${stale ? 'spd-pouch-stale' : ''} ${!known(it) ? 'spd-card-unid' : ''} ${r ? `spd-has-rar spd-rar-card-${r}` : ''} ${selected?.id === it.id ? 'selected' : ''} ${picking && isPicked(ids) ? 'spd-picked' : ''} ${
          upgradeMode ? (eligible ? 'spd-target-eligible' : 'spd-target-dim') : ''
        } ${it.cursed && it.cursedKnown ? 'spd-cursed' : ''} ${v === 'junk' ? 'spd-card-junk' : ''}`}
        onClick={(e) => {
          if (upgradeMode) handleApplyScroll(it);
          else tapItem(e, it.id, ids);
        }}
        onDoubleClick={() => { if (!upgradeMode && !picking) handlePrimaryAction(it, false); }}
      >
        <span className="spd-card-visual" style={{ '--item-col': dispColor } as React.CSSProperties}>
          <ItemIcon item={it} displayColor={dispColor} size={34} />
          {renderBadges(it, count)}
          {picking && isPickable(it) && <span className="spd-pick-mark" aria-hidden="true">{isPicked(ids) && '✓'}</span>}
          {v !== 'none' && (
            <span className={`spd-card-verdict spd-verdict-${VERDICT_META[v].tone}`} aria-hidden="true" title={VERDICT_META[v].label}>
              {VERDICT_META[v].glyph}
            </span>
          )}
        </span>
        <span className="spd-card-name">{displayName}</span>
      </button>
    );
  };

  const optionsOn = filter !== 'all' || Boolean(search) || rarityFilter !== 'any' || ['works', 'enchanted', 'usable'].includes(quick);
  const mats = hero.salvageMaterials;
  const pickedIn = (slots: boolean) => picked.filter((it) => takesSlot(it) === slots).length;
  const newSupplies = supplies.some((it) => isPickable(it) && isNew(it));

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className={`spd-modal spd-inv-modal ${picking ? 'spd-picking' : ''} ${upgradeMode ? 'spd-upgrading' : ''}`} ref={modalRef} onClick={(e) => e.stopPropagation()} onKeyDown={(e) => {
        if (e.key === 'Escape' && picking) {
          e.stopPropagation();
          e.preventDefault();
          donePicking();
          return;
        }
        if (e.key === 'Escape' && detailPageOpen && detailsBackRef.current?.getClientRects().length) {
          e.stopPropagation();
          e.preventDefault();
          backToPack();
        }
      }}>
        <div className="spd-modal-head spd-inv-head">
          <div className="spd-inv-head-main">
            <h3><UiIcon name="bag" size={18} /> Backpack</h3>
            <span
              className={`spd-pack-meter ${over ? 'spd-pack-over' : used >= cap - 2 ? 'spd-pack-tight' : ''}`}
              role="img"
              aria-label={`Backpack ${used} of ${cap} slots${over ? ', over the limit: new pickups wait on the floor' : ''}`}
              title="Spare gear, wands and artifacts take a slot each. Worn gear and everything in the pouches take none."
            >
              <span className="spd-pack-track" aria-hidden="true"><span className="spd-pack-fill" style={{ width: `${Math.min(100, (used / cap) * 100)}%` }} /></span>
              <span aria-hidden="true">{used}/{cap}</span>
            </span>
            {/* health stays in sight while picking a potion (#2764) */}
            <span className="spd-pill-badge spd-inv-hp" role="img" aria-label={`Health ${hero.hp} of ${hero.maxHp}${hero.shield > 0 ? `, shield ${hero.shield}` : ''}`}>
              <span className="spd-inv-hp-track" aria-hidden="true">
                <span className="spd-inv-hp-fill" style={{ width: `${Math.max(0, Math.min(100, (hero.hp / Math.max(1, hero.maxHp)) * 100))}%` }} />
              </span>
              <span aria-hidden="true">{hero.hp}/{hero.maxHp}{hero.shield > 0 ? ` +${hero.shield}` : ''}</span>
            </span>
            <span className="spd-pill-badge spd-inv-str" title="Strength"><UiIcon name="strength" size={14} /> {hero.strength}</span>
            <span className="spd-pill-badge spd-pill-gold"><UiIcon name="gold" size={14} /> {hero.gold}g</span>
          </div>
          <button className="spd-btn" ref={packCloseRef} onClick={onClose} aria-label="Close backpack"><UiIcon name="close" size={14} /> <span className="spd-hide-narrow">Close</span></button>
        </div>

        {upgradeMode && (
          <div className="spd-scroll-banner">
            <span>
              <UiIcon name="spark" size={14} />{' '}
              <b>
                {upgradeMode.kind === 'upgrade'
                  ? 'Pick a weapon, armor, ring or wand to upgrade (+1):'
                  : upgradeMode.kind === 'rune'
                    ? 'Pick a weapon or armor to set the rune into:'
                    : 'Pick an unread item to identify:'}
              </b>
            </span>
            <button className="spd-btn" onClick={() => setUpgradeMode(null)}>Cancel</button>
          </div>
        )}

        {!upgradeMode && swapTarget && (
          <div className="spd-ground-banner" role="status">
            <span className="spd-ground-what">
              <UiIcon name={targetFits ? 'bag' : 'warning'} size={14} /> {targetFits ? 'On the floor here:' : (forSlot ? 'Bag full. On the floor:' : 'Pouch full. On the floor:')}{' '}
              {groundHere.length > 1 ? (
                <select aria-label="Item on the floor" value={swapTarget.id} onChange={(e) => setSwapGroundId(e.target.value)}>
                  {groundHere.map((g) => <option key={g.id} value={g.id}>{engine.getDisplayName(g)}</option>)}
                </select>
              ) : (
                <b style={rarityStyle(swapTarget)} className="spd-rar-name">{engine.getDisplayName(swapTarget)}</b>
              )}{' '}
              <RarityTag item={swapTarget} compact />
            </span>
            {targetFits ? (
              <>
                <button className="spd-btn spd-btn-accent" data-testid="bag-take" onClick={() => takeFinds([swapTarget])}>Take it</button>
                {fitting.length > 1 && <button className="spd-btn" data-testid="bag-take-all" onClick={() => takeFinds(fitting)}>Take {fitting.length === groundHere.length ? 'all' : ''} {fitting.length}</button>}
              </>
            ) : !forSlot ? (
              <span className="spd-hint-line">You carry all {pouchLimit(hero, swapTarget)} the pouch holds. Use one to make room.</span>
            ) : worstJunk ? (
              <button className="spd-btn spd-btn-accent" onClick={() => swapWith(worstJunk.id, 'salvage')}>
                Take it, salvage {engine.getDisplayName(worstJunk)} (+{salvageValue(worstJunk)}g)
              </button>
            ) : spare ? (
              <button className="spd-btn" onClick={() => swapWith(spare.id, 'drop')}>
                Take it, leave {engine.getDisplayName(spare)} here
              </button>
            ) : (
              <span className="spd-hint-line">Pick an item below, then “Swap” in its details.</span>
            )}
            {!salvageRefusal(swapTarget) && (
              <button
                className="spd-btn"
                data-testid="bag-salvage-ground"
                aria-label={`Salvage ${engine.getDisplayName(swapTarget)} from the floor for ${salvageValue(swapTarget)} gold`}
                onClick={() => {
                  if (sureGroundId !== swapTarget.id) return setSureGroundId(swapTarget.id);
                  setSureGroundId(null);
                  run({ type: 'salvage_ground', groundItemId: swapTarget.id }, () => engine.salvageGroundItem(swapTarget.id));
                }}
              >
                <UiIcon name="salvage" size={14} /> {sureGroundId === swapTarget.id ? 'Sure? ' : ''}Salvage it (+{salvageValue(swapTarget)}g)
              </button>
            )}
            {onOpenSwap && forSlot && freeSlots(hero) <= 0 && (
              <button className="spd-btn" data-testid="open-swap" onClick={onOpenSwap}>Compare &amp; swap…</button>
            )}
          </div>
        )}

        <div className="spd-inv-layout" data-tab={tab}>
          {/* Keep both sides mounted while inspecting an item so the scroll position survives. */}
          <div className="spd-inv-left" ref={packListRef} onScroll={onListScroll}>
            <div className="tw-tabs spd-bag-tabs" role="group" aria-label="Show">
              <button className={`tw-tab ${tab === 'gear' ? 'active' : ''}`} aria-pressed={tab === 'gear'} data-testid="bag-tab-gear" onClick={() => setTab('gear')}>
                Gear <span className="tw-tab-n">{picking && pickedIn(true) ? `✓${pickedIn(true)}` : `${used}/${cap}`}</span>
              </button>
              <button className={`tw-tab ${tab === 'supplies' ? 'active' : ''}`} aria-pressed={tab === 'supplies'} data-testid="bag-tab-supplies" onClick={() => setTab('supplies')}>
                Supplies <span className="tw-tab-n">{picking && pickedIn(false) ? `✓${pickedIn(false)}` : supplies.length}</span>
                {newSupplies && tab === 'gear' && !picking && <span className="spd-tab-new">New</span>}
              </button>
            </div>

            <section className="spd-worn" aria-label="Worn">
              <div className="spd-equip-row" role="group" aria-label="Equipped">
                <HeroFigure hero={hero} />
                {SLOTS.map((slot) => {
                  const it = hero.equipment[slot];
                  const eligible = it ? isEligibleForScroll(it) : false;
                  const heavy = it && (slot === 'weapon' || slot === 'armor') && hero.strength < getItemStrengthReq(it);
                  return (
                    <button
                      key={slot}
                      aria-pressed={Boolean(it && selected?.id === it.id)}
                      aria-label={it ? `Worn, ${SLOT_NAMES[slot]}: ${engine.getDisplayName(it)}${heavy ? ', too heavy' : ''}` : `${SLOT_NAMES[slot]}: nothing worn`}
                      disabled={!it || picking || Boolean(upgradeMode && !eligible)}
                      data-bag-id={it?.id}
                      style={it ? rarityStyle(it) : undefined}
                      className={`spd-equip-card spd-slot-${slot} ${it && selected?.id === it.id ? 'selected' : ''} ${upgradeMode ? (eligible ? 'spd-target-eligible' : 'spd-target-dim') : ''} ${it?.cursed && it.cursedKnown ? 'spd-cursed' : ''}`}
                      onClick={() => { if (it) { if (upgradeMode) handleApplyScroll(it); else pick(it.id); } }}
                      onDoubleClick={() => { if (it && !upgradeMode) handlePrimaryAction(it, true); }}
                    >
                      <span className="tw-slot">
                        {it ? <ItemIcon item={it} displayColor={engine.getItemDisplayColor(it)} size={34} /> : <UiIcon name={SLOT_ICONS[slot]} size={22} className="spd-slot-empty" />}
                        {it && it.level > 0 && known(it) && <span className="spd-badge-tr spd-badge-lvl">+{it.level}</span>}
                        {it?.maxCharges ? <span className="spd-badge-tr spd-badge-chg">{it.charges ?? 0}/{it.maxCharges}</span> : null}
                        {heavy && <span className="spd-badge-bl spd-badge-heavy" title="Too heavy for you"><UiIcon name="strength" size={10} />{getItemStrengthReq(it)}</span>}
                      </span>
                      <span className="spd-equip-info">
                        <span className="spd-equip-name spd-rar-name">{it ? engine.getDisplayName(it) : SLOT_NAMES[slot]}</span>
                        {it && upgradeMode?.kind === 'upgrade' && known(it) && eligible && <span className="spd-equip-sub">{upgradePreview(hero, it).join(' · ')}</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
              <BuildLine hero={hero} />
              {equipOpen && !upgradeMode && !onCoopCommand && <LoadoutBar engine={engine} onChange={onRefresh} />}
            </section>

            <section className="spd-bag" aria-label="Gear bag">
              <div className="spd-inv-results">
                {upgradeMode ? <span>Choose an item</span> : (
                  <>
                    {([['new', 'New'], ['upgrades', 'Upgrades'], ['junk', 'Junk']] as const).filter(([key]) => quick === key || (quickCounts[key] > 0 && (key !== 'junk' || junkToTidy.length === 0))).map(([key, label]) => (
                      <button key={key} aria-pressed={quick === key} className={`spd-chip-btn spd-quick ${quick === key ? 'active' : ''}`} onClick={() => setQuick(quick === key ? 'none' : key)}>
                        {label} <span className="spd-tab-count">{quickCounts[key]}</span>
                      </button>
                    ))}
                    <span className={filtersOn ? '' : 'spd-sr-only'} role="status">{filtered.length} {filtered.length === 1 ? 'item' : 'items'}</span>
                    {filtersOn && <button className="spd-inv-clear" onClick={clearFilters}>Clear filters</button>}
                    <span className="spd-inv-many">
                      {!picking && junkToTidy.length > 0 && (
                        <button className="spd-btn" data-testid="bag-tidy" title="Pick out the junk, ready to salvage" onClick={tidyUp}>
                          <UiIcon name="salvage" size={14} /> Tidy up {junkToTidy.length}
                        </button>
                      )}
                      {!picking && order.length > 0 && (
                        <button className="spd-btn" data-testid="bag-select" title="Pick several items at once. Holding one down does the same." onClick={() => { setPicks(new Set()); setSheetOpen(false); }}>Select</button>
                      )}
                      <button className={`spd-btn ${showOptions || optionsOn ? 'active' : ''}`} aria-expanded={showOptions} aria-controls="spd-inv-tool-options" onClick={() => setShowOptions(!showOptions)}>
                        Options{optionsOn ? ' •' : ''} <span aria-hidden="true">{showOptions ? '▴' : '▾'}</span>
                      </button>
                    </span>
                  </>
                )}
              </div>
              {showOptions && !upgradeMode && (
                <div className="spd-bag-options" id="spd-inv-tool-options">
                  <label className="spd-inv-search">
                    <span className="spd-sr-only">Search backpack</span>
                    <input type="search" value={search} placeholder="Search items, or fire, dark, crit…" onChange={(e) => setSearch(e.target.value)} />
                  </label>
                  <select value={sortBy} onChange={(e) => setSortBy(e.target.value as InvSort)} aria-label="Sort by">
                    <option value="category">Sort: Type</option>
                    <option value="rarity">Sort: Rarity</option>
                    <option value="useful">Sort: Usefulness</option>
                    <option value="value">Sort: Value</option>
                    <option value="strength">Sort: Strength</option>
                    <option value="newest">Sort: Newest</option>
                    <option value="name">Sort: Name</option>
                  </select>
                  <select value={rarityFilter} onChange={(e) => setRarityFilter(e.target.value as Rarity | 'any')} aria-label="Filter by rarity">
                    <option value="any">Any rarity</option>
                    {RARITIES.map((r) => <option key={r} value={r}>{RARITY_DEFS[r].glyph} {RARITY_DEFS[r].name}</option>)}
                  </select>
                  <div className="spd-quick-filters" role="group" aria-label="Show only">
                    {([['weapons', 'Weapons'], ['armor', 'Armor'], ['trinkets', 'Rings, wands, trinkets']] as const).map(([key, label]) => (
                      <button key={key} aria-pressed={filter === key} className={`spd-chip-btn spd-quick ${filter === key ? 'active' : ''}`} onClick={() => setFilter(filter === key ? 'all' : key)}>
                        {label} <span className="spd-tab-count">{filterCounts[key]}</span>
                      </button>
                    ))}
                    {([['works', 'Fits my gear'], ['enchanted', 'Special'], ['usable', 'Usable now']] as const).map(([key, label]) => (
                      <button key={key} aria-pressed={quick === key} className={`spd-chip-btn spd-quick ${quick === key ? 'active' : ''}`} onClick={() => setQuick(quick === key ? 'none' : key)}>
                        {label} <span className="spd-tab-count">{quickCounts[key]}</span>
                      </button>
                    ))}
                  </div>
                  <div className="spd-bag-options-row">
                    <div className="spd-view-toggle" role="group" aria-label="View">
                      <button className={`spd-btn spd-btn-icon ${view === 'grid' ? 'active' : ''}`} aria-pressed={view === 'grid'} aria-label="Grid view" onClick={() => setView('grid')}><UiIcon name="grid" size={16} /></button>
                      <button className={`spd-btn spd-btn-icon ${view === 'list' ? 'active' : ''}`} aria-pressed={view === 'list'} aria-label="List view" onClick={() => setView('list')}><UiIcon name="list" size={16} /></button>
                    </div>
                    {!onCoopCommand && <button className={`spd-btn ${equipOpen ? 'active' : ''}`} aria-pressed={equipOpen} onClick={() => setEquipOpen(!equipOpen)}>Sets</button>}
                    <button className={`spd-btn ${showRules || hero.autoSalvage?.enabled ? 'active' : ''}`} aria-expanded={showRules} aria-label="Auto-salvage and pickup rules" onClick={() => setShowRules(!showRules)}>
                      Pickup rules{hero.autoSalvage?.enabled ? ' •' : ''}
                    </button>
                  </div>
                  {showRules && (
                    <>
                      <AutoSalvagePanel rules={hero.autoSalvage} onChange={(next) => run({ type: 'auto_salvage', rules: next }, () => engine.setAutoSalvage(next))} />
                      <AutoPickupPanel rules={hero.autoPickup} onChange={(next) => run({ type: 'auto_pickup', rules: next }, () => engine.setAutoPickup(next))} />
                    </>
                  )}
                </div>
              )}
              <div className="spd-inv-grid-scroll" ref={gridRef} onScroll={onListScroll}>
                {groups.length === 0 && (filtersOn || view === 'list') ? (
                  <div className="spd-inv-empty">{used === 0 ? 'No spare gear in the bag.' : 'Nothing in the bag matches.'} {filtersOn && <button className="spd-btn" onClick={clearFilters}>Clear filters</button>}</div>
                ) : view === 'list' && !upgradeMode ? (
                    <ul className="spd-inv-list" aria-label="Backpack items">
                      {groups.map(({ item: it, count, ids }, i) => {
                        const v = verdictOf(it);
                        const shelf = shelfOver(i);
                        return (
                          <React.Fragment key={it.id}>
                          {shelf && <li className="spd-shelf">{shelf}</li>}
                          <li>
                            <button
                              data-bag-id={it.id}
                              aria-pressed={picking ? isPicked(ids) : selected?.id === it.id}
                              onContextMenu={(e) => holdItem(e, it.id, ids)}
                              className={`spd-inv-row ${selected?.id === it.id ? 'selected' : ''} ${picking && isPicked(ids) ? 'spd-picked' : ''} ${it.cursed && it.cursedKnown ? 'spd-cursed' : ''}`}
                              style={rarityStyle(it)}
                              onClick={(e) => tapItem(e, it.id, ids)}
                              onDoubleClick={() => { if (!picking) handlePrimaryAction(it, false); }}
                            >
                              <span className="spd-row-icon"><ItemIcon item={it} displayColor={engine.getItemDisplayColor(it)} size={22} /></span>
                              <span className="spd-row-main">
                                <span className="spd-row-name spd-rar-name">{engine.getDisplayName(it)}{count > 1 ? ` ×${count}` : it.quantity > 1 ? ` ×${it.quantity}` : ''}</span>
                                <span className="spd-row-sub">
                                  <RarityTag item={it} compact /> {keyStat(it)}
                                  {!known(it) && hasRarity(it) ? ' · unidentified' : ''}
                                </span>
                              </span>
                              <span className="spd-row-side">
                                {it.locked && <span title="Protected" aria-label="Protected"><UiIcon name="lock" size={13} /></span>}
                                {it.favorite && <span title="Favourite" aria-label="Favourite">★</span>}
                                <VerdictTag verdict={it.junk && v !== 'junk' ? 'junk' : v} compact />
                                <span className="spd-row-val">{stackValue(it)}g</span>
                              </span>
                              {picking && <span className="spd-pick-mark" aria-hidden="true">{isPicked(ids) && '✓'}</span>}
                            </button>
                          </li>
                          </React.Fragment>
                        );
                      })}
                    </ul>
                ) : (
                  <div className="spd-inv-grid">
                    {groups.map(({ item: it, count, ids }, i) => {
                      const shelf = shelfOver(i);
                      return (
                        <React.Fragment key={it.id}>
                          {shelf && <h4 className="spd-shelf">{shelf}</h4>}
                          {renderCard(it, count, ids)}
                        </React.Fragment>
                      );
                    })}
                    {/* the room that is left, as empty wells: only when the whole bag is on show */}
                    {!upgradeMode && !filtersOn && Array.from({ length: Math.max(0, cap - used) }, (_, i) => <span key={`free-${i}`} className="tw-well" aria-hidden="true" />)}
                  </div>
                )}
              </div>
            </section>

            <section className="spd-pouch" aria-label="Pouches: no slots used">
              {shownSupplies.map((g) => (
                <div key={g.id} className="spd-pouch-group" role="group" aria-label={g.label}>
                  <span className="spd-pouch-label"><UiIcon name={g.icon} size={14} /> {g.label}</span>
                  <div className="spd-pouch-items">{g.items.map((it) => renderCard(it, 1, [it.id], true))}</div>
                </div>
              ))}
              {!filtersOn && Boolean(mats?.scrap || mats?.arcaneDust) && (
                <div className="spd-pouch-group" role="group" aria-label="Materials" title="Spent at a merchant's anvil">
                  <span className="spd-pouch-label"><UiIcon name="salvage" size={14} /> Materials</span>
                  <span className="spd-pouch-mats">{mats!.scrap > 0 && <span>Scrap: {mats!.scrap}</span>}{mats!.arcaneDust > 0 && <span>Arcane Dust: {mats!.arcaneDust}</span>}</span>
                </div>
              )}
              {shownSupplies.length === 0 && <p className="spd-hint-line">{filtersOn ? 'Nothing in the pouches matches.' : 'The pouches are empty.'}</p>}
            </section>

            {picking ? (
              <PicksBar
                items={picked}
                hidden={picked.filter((it) => !inView.has(it.id)).length}
                salvage={planParting(hero, picked, engine.evalCtx, 'salvage')}
                mats={onCoopCommand ? '' : salvageMats(...picked.filter((it) => !salvageRefusal(it)))}
                sell={inShop ? planParting(hero, picked, engine.evalCtx, 'sell', engine.getFloor().merchant?.kind) : null}
                resale={planParting(hero, picked.filter((it) => !salvageRefusal(it)), engine.evalCtx, 'sell').gold}
                allShown={allShown}
                nameOf={(it) => engine.getDisplayName(it)}
                onToggleShown={() => togglePicks(shownIds)}
                onSalvage={(ids) => partWithPicks(ids, 'salvage')}
                onSell={(ids) => partWithPicks(ids, 'sell')}
                onMark={markPicks}
                onDone={donePicking}
              />
            ) : !upgradeMode && (
              <p className="spd-bag-keys" aria-hidden="true">
                {[['Arrows', 'move'], ['Enter', 'use'], ['Space', 'pick'], ['T', 'tidy up'], ['X', 'salvage'], ['Del', 'drop'], ['L', 'protect'], ['F', 'favourite'], ['J', 'junk'], ['1–4', 'quick slot']].map(([k, does]) => <span key={k}><kbd>{k}</kbd> {does}</span>)}
              </p>
            )}
          </div>

          {/* On a phone: what is selected, and its main use. Kept mounted so the list above stays the same height. */}
          {!upgradeMode && !picking && selected && (
            <div className="spd-mobile-sel-bar" role="region" aria-label={`Selected item: ${engine.getDisplayName(selected)}`}>
              <button type="button" className="spd-mobile-sel-info" onClick={openDetails} aria-label={`Show details for ${engine.getDisplayName(selected)}`}>
                <span className="spd-row-icon"><ItemIcon item={selected} displayColor={engine.getItemDisplayColor(selected)} size={24} /></span>
                <span className="spd-mobile-sel-text">
                  <strong className="spd-rar-name" style={rarityStyle(selected)}>{engine.getDisplayName(selected)}</strong>
                  <span className="spd-hint-line">{keyStat(selected)} · Details ▴</span>
                </span>
              </button>
              {primaryMeta && primaryMeta.kind !== 'none' && (
                <button
                  type="button"
                  className="spd-btn spd-btn-accent"
                  disabled={primaryDisabled}
                  onClick={() => handlePrimaryAction(selected, isEquipped)}
                >
                  <UiIcon name={primaryMeta.iconName} size={14} /> {primaryMeta.label}
                </button>
              )}
            </div>
          )}

          {/* Wide screens show the inspector beside the pack. */}
          <div ref={detailsRef} className={`spd-inv-right ${detailPageOpen ? 'spd-sheet-open' : 'spd-sheet-closed'}`}>
            {selected ? (
              <div className="spd-inspector" style={rarityStyle(selected)}>
                <button type="button" className="spd-btn spd-sheet-close" ref={detailsBackRef} onClick={backToPack}><span aria-hidden="true">←</span> Back to backpack</button>
                <div className="tw-inspect-scroll">
                <ItemDetails
                  engine={engine}
                  item={selected}
                  worn={isEquipped}
                  evaluation={selectedEval}
                  price={{ label: 'Worth', gold: stackValue(selected) }}
                  copies={selectedGroup?.count}
                  quickslot={getQuickslotNumber(selected.id)}
                  coop={Boolean(onCoopCommand)}
                  showUpgrade={upgradeMode?.kind === 'upgrade' || hero.inventory.some((i) => i.templateId === 'scroll_upgrade')}
                  keyNote={selected.category === 'key' ? keyStatusText(selected, engine.state.currentDepth) : ''}
                />

                {/* Partial Identification Clue & Guess Notes (#2579 item 5) */}
                {!engine.isItemIdentified(selected) && (
                  <div className="spd-id-note-box">
                    <label className="spd-hint-line" style={{ display: 'block', marginBottom: 4 }}>
                      <UiIcon name="journal" size={14} /> Your note, kept on every one of these
                    </label>
                    <input
                      type="text"
                      className="spd-note-input"
                      placeholder="e.g. Healing?, Flame?, Avoid!"
                      value={engine.getItemNote(selected.templateId)}
                      onChange={(e) => {
                        engine.setItemNote(selected.templateId, e.target.value);
                        onRefresh();
                      }}
                    />
                    <div className="spd-note-chips">
                      {['Healing?', 'Flame?', 'Upgrade?', 'Avoid!'].map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          className="spd-chip-btn"
                          onClick={() => {
                            engine.setItemNote(selected.templateId, tag);
                            onRefresh();
                          }}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {!upgradeMode && (
                  <div className="tw-more">

                    {/* Full pack: swap this for what is on the floor */}
                    {!isEquipped && swapTarget && !targetFits && forSlot && takesSlot(selected) && (
                      <div className="tw-more-row">
                        <button className="spd-btn" disabled={Boolean(selected.locked)} onClick={() => swapWith(selected.id, 'drop')}>
                          Swap for {engine.getDisplayName(swapTarget)}
                        </button>
                        {!salvageRefusal(selected) && (
                          <button className="spd-btn" onClick={() => swapWith(selected.id, 'salvage')}>
                            Swap, salvage this (+{salvageValue(selected)}g)
                          </button>
                        )}
                      </div>
                    )}

                    {/* Secondary actions */}
                    <div className="tw-more-row has-ask">
                      {/* floats over what is above it, so asking moves nothing (#2792) */}
                      {!isEquipped && confirmSalvage === selected.id && !salvageRefusal(selected) && (
                        <div className="tw-ask-pop" role="group" aria-label="Salvage this?" data-testid="salvage-ask">
                          <SalvageCompare item={selected} hero={hero} merchant={engine.getFloor().merchant?.kind} coop={Boolean(onCoopCommand)} />
                          <div className="tw-ask-acts">
                            <button className="spd-btn" onClick={() => setConfirmSalvage(null)}>Keep it</button>
                            <button className="spd-btn spd-btn-ghost-danger" onClick={() => salvage([selected.id])}>Salvage (+{salvageValue(selected)}g{salvageMats(selected)})</button>
                          </div>
                        </div>
                      )}
                      {isEquipped && primaryMeta?.kind !== 'unequip' && (
                        <button className="spd-btn" onClick={() => handleUnequip(selected)}>
                          <UiIcon name="rotateLeft" size={14} /> Unequip
                        </button>
                      )}
                      {!isEquipped &&
                        (selected.category === 'potion' || selected.category === 'seed') && (
                          <button
                            className="spd-btn"
                            onClick={() => {
                              onStartThrow(selected.id);
                              onClose();
                            }}
                          >
                            <UiIcon name="target" size={14} /> Throw
                          </button>
                        )}
                      {!isEquipped && selected.category === 'food' && (
                        <button
                          className="spd-btn"
                          title={`Render it into lamp oil instead of eating it (+${renderOilFor(selected.templateId)} oil, ${RENDER_DELAY} turns).`}
                          onClick={() => {
                            if (onCoopCommand) onCoopCommand({ type: 'render_food', itemId: selected.id });
                            else engine.renderFood(selected.id);
                            onRefresh();
                          }}
                        >
                          <UiIcon name="torch" size={14} /> Render into oil (+{renderOilFor(selected.templateId)})
                        </button>
                      )}
                      {!isEquipped && selected.category === 'wand' && Boolean(selected.maxCharges) && !engine.getFloor().plainSenses && !gathersCharge(hero, selected) && (
                        <>
                          <button
                            className="spd-btn"
                            data-testid="attune-wand"
                            disabled={Boolean(attuneWhy)}
                            title="Let this wand gather charge in place of another"
                            onClick={() => run({ type: 'attune_wand', itemId: selected.id }, () => engine.attuneWand(selected.id))}
                          >
                            <UiIcon name="bolt" size={14} /> Attune
                          </button>
                          {attuneWhy && <span className="spd-hint-line">{attuneWhy}</span>}
                        </>
                      )}
                      {!isEquipped &&
                        selected.category === 'wand' &&
                        hero.equipment.weapon?.templateId === 'mages_staff' &&
                        selected.templateId.startsWith('wand_') && (
                          <button
                            className="spd-btn"
                            onClick={() => {
                              if (onCoopCommand) onCoopCommand({ type: 'imbue_staff', itemId: selected.id });
                              else engine.imbueStaff(selected.id);
                              setSelectedId(hero.equipment.weapon?.id ?? null);
                              onRefresh();
                            }}
                          >
                            <UiIcon name="spark" size={14} /> Imbue Staff
                          </button>
                        )}
                      {!isEquipped && inShop && (
                        <>
                        <button
                          className="spd-btn spd-btn-accent"
                          disabled={Boolean(sellRefusal(selected))}
                          title={sellRefusal(selected) ?? undefined}
                          onClick={() => {
                            if (onCoopCommand) onCoopCommand({ type: 'sell_item', itemId: selected.id });
                            else {
                              engine.sellItem(selected.id);
                              onRefresh();
                            }
                          }}
                        >
                          <UiIcon name="gold" size={14} /> Sell 1 (+{shopSalePrice(selected, engine.getFloor().merchant?.kind)}g)
                        </button>
                        {sellRefusal(selected) && <span className="spd-hint-line">{sellRefusal(selected)}</span>}
                        </>
                      )}
                      {!isEquipped && selected.stackable && selected.category !== 'key' && !selected.locked && (
                        <button
                          className="spd-btn"
                          title="Leave it here and mark the spot on your map, to come back for"
                          onClick={() => drop(selected, true)}
                        >
                          Stash here
                        </button>
                      )}
                      {!isEquipped && !salvageRefusal(selected) && (
                        <button className={`spd-btn ${confirmSalvage === selected.id ? 'active' : ''}`} aria-expanded={confirmSalvage === selected.id} onClick={() => askSalvage(selected)} title="Break it down for 40% of its sale price. Works anywhere.">
                          <UiIcon name="salvage" size={14} /> Salvage
                        </button>
                      )}
                    </div>

                    {/* Marks: lock, favourite, junk */}
                    {hasRarity(selected) || !selected.stackable || selected.locked || selected.favorite || selected.junk ? (
                      <div className="tw-more-row" role="group" aria-label="Marks">
                        <button className={`spd-chip-btn ${selected.locked ? 'active' : ''}`} aria-pressed={Boolean(selected.locked)} onClick={() => toggleMark(selected, 'locked')} title="Protected items are never sold, dropped or salvaged.">
                          <UiIcon name="lock" size={13} /> {selected.locked ? 'Protected' : 'Protect'}
                        </button>
                        <button className={`spd-chip-btn ${selected.favorite ? 'active' : ''}`} aria-pressed={Boolean(selected.favorite)} onClick={() => toggleMark(selected, 'favorite')} title="Favourites sort first and are kept out of bulk sales.">
                          ★ Favourite
                        </button>
                        {!isEquipped && (
                          <button className={`spd-chip-btn ${selected.junk ? 'active' : ''}`} aria-pressed={Boolean(selected.junk)} disabled={Boolean(selected.locked)} onClick={() => toggleMark(selected, 'junk')} title="Junk is offered by the merchant's Sell all junk.">
                            <UiIcon name="trash" size={13} /> Junk
                          </button>
                        )}
                      </div>
                    ) : null}

                    {/* Quickslot Pin Bar (Slots 1-4) for usable items, weapons & Rune Rod */}
                    {canPin && (
                      <div className="spd-qs-pin-bar">
                        <span className="spd-hint-line">Quick slot</span>
                        <div className="spd-qs-pin-btns">
                          {[0, 1, 2, 3].map((idx) => {
                            const active = hero.quickslots[idx] === selected.id;
                            return (
                              <button
                                key={idx}
                                className={`spd-qs-pin-btn ${active ? 'active' : ''}`}
                                aria-pressed={active}
                                aria-label={active ? `Unpin from quickslot ${idx + 1}` : `Pin to quickslot ${idx + 1}`}
                                title={active ? `Unpin from Quickslot ${idx + 1}` : `Pin to Quickslot ${idx + 1} (Key ${idx + 1})`}
                                onClick={() => handlePinQuickslot(idx, selected.id)}
                              >
                                {idx + 1}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                </div>
                {!upgradeMode && (
                    <div className="tw-cta spd-inspector-actions">
                    {primaryMeta && primaryMeta.kind !== 'none' && (
                      <>
                        <button
                          className="spd-btn spd-btn-accent spd-btn-primary-cta"
                          disabled={primaryDisabled}
                          aria-describedby={primaryDisabled ? 'spd-item-action-reason' : undefined}
                          onClick={() => handlePrimaryAction(selected, isEquipped)}
                        >
                          <UiIcon name={primaryMeta.iconName} size={15} />
                          <span>{primaryMeta.label}</span>
                        </button>
                        {primaryDisabled && <span id="spd-item-action-reason" className="spd-hint-line">No charges left</span>}
                      </>
                    )}
                      {!isEquipped && (
                        <button
                          className="spd-btn"
                          disabled={Boolean(selected.locked)}
                          title={selected.locked ? 'Protected: take the protection off to drop it.' : undefined}
                          onClick={() => drop(selected)}
                        >
                          <UiIcon name="trash" size={14} /> Drop
                        </button>
                      )}
                    </div>
                )}
              </div>
            ) : (
              <div className="spd-inspector-empty">
                <div style={{ opacity: 0.55 }}><UiIcon name="bag" size={28} /></div>
                <div>Select an item to inspect its stats, compare gear, or use it.</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
