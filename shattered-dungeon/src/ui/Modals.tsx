import { ACTIVATED_ARTIFACTS } from '../core/expansionItems';
import { DIFFICULTY_TEXT } from '../core/difficulty';
import { AIDS, type AidId } from '../core/aids';
import type { StationOffer } from '../core/section4Features';
import { attuneRefusal, gathersCharge } from '../core/attunement';
import { DUST_REROLL_COST,salvageMaterialYield,SCRAP_REINFORCE_COST } from '../core/crafting';
import { unitSalePrice } from '../core/inventoryRules';
import type { MerchantKind } from '../core/economy';
import { BOSS_PRACTICE,bossPractice,ONE_EMBER,practiceBossName,practiceUnlocked,runDepth } from '../core/runModes';
import { readRunCode,setupLine,type RunSetup } from '../core/runCode';
import { isoWeekKey } from '../core/rankedRun';
import { weeklyTheme } from '../core/weeklyThemes';
import { LEGENDARY_DEFS as LEGENDARIES } from '../core/legendaryData';
import { worksWithWorn } from '../core/gearLinks';
import { CHAMBER_DEFS,type ChamberKind } from '../core/secretChambers';
import { CODEX_BOSSES, runDiscoveries } from '../core/codexDiscoveries';
import { RENDER_DELAY,renderOilFor } from '../core/hunger';
import { normalizeSeed } from './copySeed';
import { ABYSSAL_CHARTERS, buyCharter, buyUnlock, canBuy, canBuyCharter, CHARTER_COST, HEARTH_UNLOCKS, OMEN_EMBER_SHARE, UNLOCK_BY_ID, unlockedModes, type HearthSave } from '../core/hearth';
import { hasCompletedFullExpedition,journalFindings,loadExpeditionJournal,loadHearth,loadJournal,saveHearth } from '../save/storage';
import { QUEST_VOICES,npcRemark } from '../core/npcVoices';
import { INSCRIPTIONS,JOURNAL_ENTRIES } from '../core/worldLore';
import { upgradePreview } from './upgradePreview';
import { RelicExhibit } from './RelicExhibit';
import { InscriptionText,Sigil,WorldJournal } from './WorldUi';
import { BARGAINS } from '../core/bargains';
import { RELIC_BY_ID,relicSlots } from '../core/relics';
import { greedPrice } from '../core/economy';
import { shopSalePrice } from '../core/actions/shop';
import { questGoalText,questKind } from '../core/quests';
import { searchBestiary } from './bestiaryCodex';
import { HearthHonours } from './HearthHonours';
import { canSocketRune,RUNE_TEMPLATES } from '../core/runes';
import { ArchivePanel } from './ArchivePanel';
import { ConclusionLab } from './ConclusionLab';
import { CompendiumPanel, EndingsPanel, FieldcraftPanel } from './journalPanels';
import { ORIGIN_BY_ID,ORIGINS,originsOpen,type OriginId } from '../core/origins';
import type { RunRecord } from '../core/runRecord';
import { foeKnowledge,loadProfile } from '../save/profile';
import { hasFinishedRun,omenOpen,OMEN_OPENS,openedBy } from '../save/settle';
import { cloakTint } from '../save/storage';
import React,{ useEffect,useMemo,useRef,useState } from 'react';
import { SETTLE_MS } from './LastingChoice';
import { UiIcon } from './UiIcon';
import type { GameEngine } from '../core/engine';
import type { ChallengeId,EnemyKind,HeroClass,Item } from '../core/types';
import type { CoopGameState,PlayerCommand } from '../core/coopTypes';
import {
ALCHEMY_RECIPES,
ASCENSION_DEFS,
CHALLENGE_DEFS,
challengeConflict,
ENEMY_TEMPLATES,getArmorDrRange,
getItemStrengthReq,
getWeaponDamageRange,
HERO_CLASS_DEFS,
ITEM_TEMPLATES,REGION_META,
SHRINE_META
} from '../core/content';
import {
ACHIEVEMENTS,
getDailyDateKey,
loadCollectedLore,
loadDailyScores,
loadUnlockedAscension,
loadClassWins,
loadCodex,
loadLifetimeStats,
CLOAKS,
} from '../save/storage';
import {
helpRows,
type KeyBindings,
} from './keymap';
import { canTake, finishedPath,CLASS_PATHS,KEYSTONES,maxRankOf } from '../core/talentPaths';
import { getCategoryDisplayLabel,getPrimaryActionMeta,ItemIcon } from './ItemIcon';
import { findsThatFit,freeSlots,isRelicItem,keyFloorLabel,leastUseful,PACK_SHELVES,packShelf,planParting,pouchSection,salvageRefusal,salvageValue,sellRefusal,slotsUsed,tidyIds,type ItemMark } from '../core/inventoryRules';
import { groupKey,usefulnessScore,VERDICT_META,type ItemEvaluation,type Verdict } from '../core/itemEval';
import { AFFIX_BY_ID,hasRarity,RARITIES,RARITY_DEFS,type Rarity } from '../core/itemRarity';
import {
BuildLine,
propertyWords,
AutoPickupPanel,AutoSalvagePanel,LoadoutBar,invMemory,
rarityOf,
rarityStyle,
RarityTag,
rememberInv,
VerdictTag,
type InvCategory,
type InvQuick,
type InvSort,
type InvView
} from './inventoryUi';
import { ItemDetails } from './ItemDetails';
import { moveInBag,PicksBar } from './bagPicks';


export { ShopModal } from './MerchantModal';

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

const CLASS_ICON = { warrior: 'clsWarrior', mage: 'clsMage', rogue: 'clsRogue', huntress: 'clsHuntress', duelist: 'clsDuelist', cleric: 'clsCleric' } as const;
const classIcon = (id: HeroClass) => CLASS_ICON[id];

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
    case 'armor': return it.category === 'armor';
    case 'trinkets': return it.category === 'ring' || isRelicItem(it);
    case 'potions': return it.category === 'potion';
    case 'scrolls': return it.category === 'scroll';
    default: return !isRelicItem(it) && ['food', 'fuel', 'seed', 'thrown', 'key', 'misc'].includes(it.category);
  }
}

/** Anything under the hero that did not fit (cheap check before the least-useful search). */
const swapTargetPeek = (engine: GameEngine) => engine.groundItemsHere().length > 0;

const isGearItem = (it: Item) => it.category === 'weapon' || it.category === 'armor' || it.category === 'ring';

/** Sold / stack value (merchant price for the whole stack). */
const stackValue = (it: Item) => shopSalePrice(it) * Math.max(1, it.quantity);

/** Where a key stands against the floor the hero is on (inspector and pouch chip titles). */
export function keyStatusText(item: Item, depth: number): string {
  if (item.category !== 'key') return '';
  if (typeof item.keyDepth !== 'number') return 'Opens a lock on any floor.';
  if (item.keyDepth === depth) return `For Floor ${item.keyDepth}: this floor.`;
  return item.keyDepth < depth ? `For Floor ${item.keyDepth}, behind you: it opens nothing here.` : `For Floor ${item.keyDepth}, further down.`;
}

/**
 * Seeds and keys in their own compact sections (no slots). Stacks show their count; a key shows its floor, and one
 * for this floor stands out.
 */
/** Something a person asked for: carried free, and never in the way of the backpack. */
const isQuestItem = (it: Item) => Boolean(it.questId) && !pouchSection(it);

const PouchSections: React.FC<{ items: Item[]; engine: GameEngine; selectedId?: string; disabled?: boolean; onPick: (id: string) => void }> = ({ items, engine, selectedId, disabled, onPick }) => {
  const depth = engine.state.currentDepth;
  const seeds = items.filter((it) => pouchSection(it) === 'seeds').sort((a, b) => engine.getDisplayName(a).localeCompare(engine.getDisplayName(b)));
  const keys = items
    .filter((it) => pouchSection(it) === 'keys')
    .sort((a, b) => Number(b.keyDepth === depth) - Number(a.keyDepth === depth) || (b.keyDepth ?? 0) - (a.keyDepth ?? 0) || a.templateId.localeCompare(b.templateId));
  const quest = items.filter(isQuestItem);
  const mats = engine.state.hero.salvageMaterials;
  const chip = (it: Item) => {
    const name = engine.getDisplayName(it);
    const floor = keyFloorLabel(it);
    const here = it.category === 'key' && (it.keyDepth === undefined || it.keyDepth === depth);
    const stale = it.category === 'key' && typeof it.keyDepth === 'number' && it.keyDepth < depth;
    return (
      <button
        key={it.id}
        className={`spd-pouch-chip ${selectedId === it.id ? 'selected' : ''} ${here ? 'spd-pouch-here' : ''} ${stale ? 'spd-pouch-stale' : ''}`}
        disabled={disabled}
        aria-pressed={selectedId === it.id}
        aria-label={`${name}${it.quantity > 1 ? `, ${it.quantity}` : ''}${floor ? `, ${floor}${here ? ', this floor' : ''}` : ''}`}
        title={it.category === 'key' ? `${name}: ${keyStatusText(it, depth)}` : name}
        onClick={() => onPick(it.id)}
      >
        <ItemIcon item={it} displayColor={engine.getItemDisplayColor(it)} size={18} />
        <span className="spd-pouch-name">{name.replace(/ Seed$/, '')}</span>
        {floor && <span className="spd-pouch-floor">F{it.keyDepth}</span>}
        {it.quantity > 1 && <span className="spd-pouch-qty">×{it.quantity}</span>}
      </button>
    );
  };
  return (
    <div className="spd-pouch" role="group" aria-label="Carried outside the backpack: no slots used">
      {seeds.length > 0 && (
        <div className="spd-pouch-row">
          <span className="spd-pouch-label"><UiIcon name="seed" size={14} /> Seeds</span>
          <div className="spd-pouch-chips">{seeds.map(chip)}</div>
        </div>
      )}
      {keys.length > 0 && (
        <div className="spd-pouch-row">
          <span className="spd-pouch-label"><UiIcon name="key" size={14} /> Keys</span>
          <div className="spd-pouch-chips">{keys.map(chip)}</div>
        </div>
      )}
      {quest.length > 0 && (
        <div className="spd-pouch-row">
          <span className="spd-pouch-label"><UiIcon name="chat" size={14} /> Quest</span>
          <div className="spd-pouch-chips">{quest.map(chip)}</div>
        </div>
      )}
      {(mats?.scrap || mats?.arcaneDust) ? (
        <div className="spd-pouch-row" title="Spent at a merchant's anvil">
          <span className="spd-pouch-label"><UiIcon name="salvage" size={14} /> Materials</span>
          <span className="spd-pouch-mats">{mats.scrap > 0 && <span>Scrap: {mats.scrap}</span>}{mats.arcaneDust > 0 && <span>Arcane Dust: {mats.arcaneDust}</span>}</span>
        </div>
      ) : null}
    </div>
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
    (invMemory.selectedId && [...hero.inventory, hero.equipment.weapon, hero.equipment.armor, hero.equipment.ring].some((i) => i?.id === invMemory.selectedId)
      ? invMemory.selectedId
      : null) ?? hero.inventory[0]?.id ?? hero.equipment.weapon?.id ?? null;
  const [selectedId, setSelectedIdRaw] = useState<string | null>(initialSelectedId);
  const [filter, setFilterRaw] = useState<InvCategory>(invMemory.category);
  const [quick, setQuickRaw] = useState<InvQuick>(invMemory.quick);
  const [rarityFilter, setRarityRaw] = useState<Rarity | 'any'>(invMemory.rarity);
  const [sortBy, setSortRaw] = useState<InvSort>(invMemory.sort);
  const [view, setViewRaw] = useState<InvView>(invMemory.view);
  const [search, setSearchRaw] = useState(invMemory.search);
  const [equipOpen, setEquipOpenRaw] = useState(invMemory.equipOpen);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [showFilters, setShowFilters] = useState(invMemory.quick !== 'none' || invMemory.rarity !== 'any');
  const [showMobileTools, setShowMobileTools] = useState(false);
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

  const filterCounts: Record<InvCategory, number> = { all: 0, weapons: 0, armor: 0, trinkets: 0, potions: 0, scrolls: 0, supplies: 0 };
  const quickCounts: Record<InvQuick, number> = { none: 0, new: 0, upgrades: 0, works: 0, junk: 0, enchanted: 0, usable: 0 };
  for (const it of hero.inventory) {
    if (pouchSection(it) || isQuestItem(it)) continue;
    filterCounts.all++;
    for (const key of ['weapons', 'armor', 'trinkets', 'potions', 'scrolls', 'supplies'] as const) if (matchesFilter(it, key)) filterCounts[key]++;
    for (const key of ['new', 'upgrades', 'works', 'junk', 'enchanted', 'usable'] as const) if (matchesQuick(it, key)) quickCounts[key]++;
  }

  const query = search.trim().toLocaleLowerCase();
  // seeds and keys have their own pouch sections above the grid (no slots): they never crowd the backpack
  const pouchItems = hero.inventory.filter((it) => pouchSection(it) || isQuestItem(it));
  const filtered = hero.inventory.filter((it) => {
    if (pouchSection(it)) return false;
    if (isQuestItem(it)) return false;
    if (upgradeMode) return true;
    if (!matchesFilter(it, filter) || !matchesQuick(it, quick)) return false;
    if (rarityFilter !== 'any' && rarityOf(it) !== rarityFilter) return false;
    return !query || `${engine.getDisplayName(it)} ${getCategoryDisplayLabel(it)} ${rarityOf(it) ?? ''} ${known(it) ? propertyWords(it) : ''}`.toLocaleLowerCase().includes(query);
  });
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
  const visibleItems = groups.map((g) => g.item);
  // laid out by type, each shelf has its name over it
  const shelved = !upgradeMode && sortBy === 'category' && filter === 'all';
  const shelfOver = (i: number): string | null => {
    const shelf = packShelf(groups[i].item);
    return shelved && (i === 0 || packShelf(groups[i - 1].item) !== shelf) ? PACK_SHELVES[shelf].label : null;
  };

  // picking several: whatever left the pack in the meantime is no longer picked
  const picking = picks !== null && !upgradeMode;
  const picked = picks ? hero.inventory.filter((it) => picks.has(it.id)) : [];
  const shownIds = groups.flatMap((g) => g.ids);
  const allShown = shownIds.length > 0 && shownIds.every((id) => picks?.has(id));
  const isPicked = (ids: string[]) => ids.every((id) => picks?.has(id));
  const togglePicks = (ids: string[]) => {
    const next = new Set(picks ?? []);
    const off = ids.every((id) => next.has(id));
    for (const id of ids) if (off) next.delete(id); else next.add(id);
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

  const equippedItems = [hero.equipment.weapon, hero.equipment.armor, hero.equipment.ring];
  const selected: Item | undefined =
    equippedItems.find((item) => item?.id === selectedId) ??
    hero.inventory.find((item) => item.id === selectedId) ??
    (!upgradeMode ? visibleItems[0] : undefined);
  const isEquipped = Boolean(selected && equippedItems.some((item) => item?.id === selected.id));
  const selectedGroup = selected ? groups.find((g) => g.ids.includes(selected.id)) : undefined;
  const selectedEval = selected && !isEquipped ? evals.get(selected.id) ?? engine.evaluateItem(selected) : undefined;

  // full pack: what is lying under the hero that did not fit
  const groundHere = engine.groundItemsHere();
  const [swapGroundId, setSwapGroundId] = useState<string | null>(null);
  const swapTarget = groundHere.find((g) => g.id === swapGroundId) ?? groundHere[0];
  const fitting = findsThatFit(hero, groundHere);
  const targetFits = Boolean(swapTarget && fitting.some((g) => g.id === swapTarget.id));
  const worstJunk = hero.inventory
    .filter((it) => isJunk(it) && !it.locked && !it.favorite && !salvageRefusal(it))
    .sort((a, b) => stackValue(a) - stackValue(b))[0];
  // no junk: offer to leave the least useful thing on the floor in its place (dropped, not destroyed)
  const spare = !worstJunk && swapTargetPeek(engine) ? leastUseful(hero, engine.evalCtx) : null;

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
    const at = groups.findIndex((g) => g.ids.includes(id));
    const twin = groups[at]?.ids.find((other) => other !== id);
    setSelectedId(twin ?? (groups[at + 1] ?? groups[at - 1])?.item.id ?? null);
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
    const slot =
      hero.equipment.weapon?.id === item.id
        ? 'weapon'
        : hero.equipment.armor?.id === item.id
          ? 'armor'
          : 'ring';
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
      setSheetOpen(false);
      return;
    }
    if (item.category === 'scroll' && (item.templateId === 'scroll_upgrade' || item.templateId === 'scroll_identify')) {
      setUpgradeMode({
        scrollId: item.id,
        kind: item.templateId === 'scroll_upgrade' ? 'upgrade' : 'identify',
      });
      setSheetOpen(false);
      return;
    }
    const isGear = isGearItem(item);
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

  const canPin = Boolean(selected && ((!isEquipped && selected.category !== 'armor' && selected.category !== 'ring' && selected.category !== 'key') || selected.templateId === 'mages_staff'));

  // The whole bag from the keyboard. D is left alone: a hand still walking with WASD must not drop anything.
  const modalRef = React.useRef<HTMLDivElement>(null);
  const detailsRef = React.useRef<HTMLDivElement>(null);
  const onBagKey = (e: KeyboardEvent) => {
    const root = modalRef.current;
    if (!root || upgradeMode || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const el = e.target instanceof Element ? e.target : null;
    if (el?.closest('input, textarea, select, [contenteditable="true"]')) return;
    const onCard = el?.closest('[data-bag-id]');
    const sideBySide = Boolean(detailsRef.current?.getClientRects().length);
    if (e.key === 'Enter') {
      // on a phone-wide window Enter opens the item, as a tap does
      if (!selected || picking || (el?.closest('button, a') && !(onCard && sideBySide))) return;
      e.preventDefault();
      if (!e.repeat) handlePrimaryAction(selected, isEquipped);
      return;
    }
    if (e.key.startsWith('Arrow')) {
      if (detailPageOpen && !root.querySelector('.spd-inv-left [data-bag-id]')?.checkVisibility({ visibilityProperty: true })) return;
      const id = moveInBag(root, e.key, selected?.id);
      if (id) {
        e.preventDefault();
        setSelectedId(id);
      }
      return;
    }
    if (e.key === ' ') {
      if (picking || !onCard || !selected || isEquipped) return; // while picking, the button's own press does it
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
    const onKey = (e: KeyboardEvent) => onBagKeyRef.current(e);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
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

  const primaryMeta = selected ? getPrimaryActionMeta(selected, isEquipped) : null;
  const primaryDisabled = Boolean(
    selected &&
      selected.maxCharges &&
      selected.templateId !== 'spirit_bow' &&
      (primaryMeta?.kind === 'zap' || primaryMeta?.kind === 'cloak' || ACTIVATED_ARTIFACTS.has(selected.templateId)) &&
      (selected.charges ?? 0) <= 0
  );
  const coarse = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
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

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className={`spd-modal spd-inv-modal ${picking ? 'spd-picking' : ''}`} ref={modalRef} onClick={(e) => e.stopPropagation()} onKeyDown={(e) => {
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
              title="Worn gear, gold, seeds, keys, throwing items and quest items take no slot. A stack takes one."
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
                  ? 'Select a Weapon, Armor, Ring, or Wand to Upgrade (+1):'
                  : upgradeMode.kind === 'rune'
                    ? 'Select a Weapon or Armor to set the rune into:'
                    : 'Select an Unidentified Item to Identify:'}
              </b>
            </span>
            <button className="spd-btn" onClick={() => setUpgradeMode(null)}>Cancel</button>
          </div>
        )}

        {!upgradeMode && swapTarget && (
          <div className="spd-ground-banner" role="status">
            <span className="spd-ground-what">
              <UiIcon name={targetFits ? 'bag' : 'warning'} size={14} /> {targetFits ? 'On the floor here:' : 'Pack full. On the floor:'}{' '}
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
            {onOpenSwap && freeSlots(hero) <= 0 && (
              <button className="spd-btn" data-testid="open-swap" onClick={onOpenSwap}>Compare &amp; swap…</button>
            )}
          </div>
        )}

        <div className="spd-inv-layout">
          {/* Keep the grid mounted while inspecting an item so its scroll position survives. */}
          <div className="spd-inv-left" ref={packListRef} onScroll={onListScroll}>
            <div className="spd-equip-row" role="group" aria-label="Equipped">
              {(['weapon', 'armor', 'ring'] as const).map((slot) => {
                const it = hero.equipment[slot];
                const eligible = it ? isEligibleForScroll(it) : false;
                const heavy = it && (slot === 'weapon' || slot === 'armor') && hero.strength < getItemStrengthReq(it);
                return (
                  <button
                    key={slot}
                    aria-pressed={Boolean(it && selected?.id === it.id)}
                    aria-label={it ? `Worn ${slot}: ${engine.getDisplayName(it)}` : `No ${slot} worn`}
                    disabled={!it || picking || Boolean(upgradeMode && !eligible)}
                    data-bag-id={it?.id}
                    style={it ? rarityStyle(it) : undefined}
                    className={`spd-equip-card ${it && selected?.id === it.id ? 'selected' : ''} ${upgradeMode ? (eligible ? 'spd-target-eligible' : 'spd-target-dim') : ''} ${it?.cursed && it.cursedKnown ? 'spd-cursed' : ''}`}
                    onClick={() => { if (it) { if (upgradeMode) handleApplyScroll(it); else pick(it.id); } }}
                    onDoubleClick={() => { if (it && !upgradeMode) handlePrimaryAction(it, true); }}
                  >
                    <span className="tw-slot">
                      {it ? <ItemIcon item={it} displayColor={engine.getItemDisplayColor(it)} size={32} /> : <UiIcon name={slot === 'weapon' ? 'sword' : slot === 'armor' ? 'shield' : 'spark'} size={22} className="tw-out" />}
                      {it && it.level > 0 && <span className="spd-badge-tr spd-badge-lvl">+{it.level}</span>}
                    </span>
                    <span className="spd-equip-info">
                      <span className="spd-equip-name spd-rar-name">{it ? engine.getDisplayName(it) : `No ${slot}`}</span>
                      <span className="spd-equip-sub">
                        {it ? (upgradeMode?.kind === 'upgrade' && known(it) ? upgradePreview(hero, it).join(' · ') : slot === 'ring' ? 'Worn' : keyStat(it)) : 'Nothing worn'}
                        {heavy && <span className="tw-short"> Too heavy</span>}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            <BuildLine hero={hero} />

            <div className="tw-tabs spd-filter-tabs" role="group" aria-label="Show">
              {(
                [['all', 'All'], ['weapons', 'Weapons'], ['armor', 'Armor'], ['trinkets', 'Trinkets'], ['potions', 'Potions'], ['scrolls', 'Scrolls'], ['supplies', 'Supplies']] as const
              ).filter(([key]) => key === 'all' || filterCounts[key] > 0 || filter === key).map(([key, label]) => (
                <button key={key} aria-pressed={filter === key} disabled={Boolean(upgradeMode)} className={`tw-tab ${filter === key ? 'active' : ''}`} onClick={() => setFilter(key)}>
                  {label} <span className="tw-tab-n">{filterCounts[key]}</span>
                </button>
              ))}
            </div>
            <div className="spd-inv-tools">
              <label className="spd-inv-search">
                <span className="spd-sr-only">Search backpack</span>
                <input type="search" value={search} disabled={Boolean(upgradeMode)}
                  placeholder="Search items, or fire, dark, crit…" onChange={(e) => setSearch(e.target.value)} />
              </label>
              <button className={`spd-btn spd-mobile-tools-toggle ${showMobileTools ? 'active' : ''}`} aria-expanded={showMobileTools} aria-controls="spd-inv-tool-options" onClick={() => setShowMobileTools(!showMobileTools)}>
                Options{quick !== 'none' || rarityFilter !== 'any' ? ' •' : ''} <span aria-hidden="true">{showMobileTools ? '▴' : '▾'}</span>
              </button>
              <div id="spd-inv-tool-options" className={`spd-inv-tool-options ${showMobileTools ? 'spd-mobile-tools-open' : ''}`}>
              <label className="spd-inv-sort">
                <span className="spd-sr-only">Sort by</span>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value as InvSort)} aria-label="Sort by">
                  <option value="category">Sort: Type</option>
                  <option value="rarity">Sort: Rarity</option>
                  <option value="useful">Sort: Usefulness</option>
                  <option value="value">Sort: Value</option>
                  <option value="strength">Sort: Strength</option>
                  <option value="newest">Sort: Newest</option>
                  <option value="name">Sort: Name</option>
                </select>
              </label>
              <div className="spd-view-toggle" role="group" aria-label="View">
                <button className={`spd-btn spd-btn-icon ${view === 'grid' ? 'active' : ''}`} aria-pressed={view === 'grid'} aria-label="Grid view" onClick={() => setView('grid')}><UiIcon name="grid" size={16} /></button>
                <button className={`spd-btn spd-btn-icon ${view === 'list' ? 'active' : ''}`} aria-pressed={view === 'list'} aria-label="List view" onClick={() => setView('list')}><UiIcon name="list" size={16} /></button>
              </div>
              <button className={`spd-btn spd-inv-filter-toggle ${quick !== 'none' || rarityFilter !== 'any' ? 'active' : ''}`}
                aria-expanded={showFilters} aria-controls="spd-inv-more-filters" disabled={Boolean(upgradeMode)} onClick={() => setShowFilters(!showFilters)}>
                Filters{quick !== 'none' || rarityFilter !== 'any' ? ' •' : ''} <span aria-hidden="true">{showFilters ? '▴' : '▾'}</span>
              </button>
              <button className={`spd-btn spd-btn-icon ${hero.autoSalvage?.enabled ? 'active' : ''}`} aria-expanded={showRules} aria-label="Auto-salvage and pickup rules" title={`Pickup rules · auto-salvage: ${hero.autoSalvage?.enabled ? 'on' : 'off'}`} onClick={() => setShowRules(!showRules)}><UiIcon name="salvage" size={16} /></button>
              {!onCoopCommand && <button className="spd-btn" aria-expanded={equipOpen} aria-pressed={equipOpen} disabled={Boolean(upgradeMode)} onClick={() => setEquipOpen(!equipOpen)}>Sets</button>}
              </div>
            </div>
            {showFilters && !upgradeMode && (
              <div className="spd-inv-more-filters" id="spd-inv-more-filters">
            {/* the rarer questions; new, upgrades and junk stand over the pack itself */}
            <div className="spd-quick-filters" role="group" aria-label="Quick filters">
              {(
                [
                  ['works', 'Fits my gear'],
                  ['enchanted', 'Special'],
                  ['usable', 'Usable now'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  aria-pressed={quick === key}
                  disabled={Boolean(upgradeMode)}
                  className={`spd-chip-btn spd-quick ${quick === key ? 'active' : ''}`}
                  onClick={() => setQuick(quick === key ? 'none' : key)}
                >
                  {label} <span className="spd-tab-count">{quickCounts[key]}</span>
                </button>
              ))}
            </div>
                <div className="spd-inv-filter-options">
              <label className="spd-inv-sort">
                <span className="spd-sr-only">Rarity</span>
                <select value={rarityFilter} disabled={Boolean(upgradeMode)} onChange={(e) => setRarityFilter(e.target.value as Rarity | 'any')} aria-label="Filter by rarity">
                  <option value="any">Any rarity</option>
                  {RARITIES.map((r) => <option key={r} value={r}>{RARITY_DEFS[r].glyph} {RARITY_DEFS[r].name}</option>)}
                </select>
              </label>
                  {(quick !== 'none' || rarityFilter !== 'any') && <button className="spd-btn spd-inv-clear" onClick={() => { setQuick('none'); setRarityFilter('any'); }}>Clear extra filters</button>}
                </div>
              </div>
            )}
            {equipOpen && !upgradeMode && !onCoopCommand && <LoadoutBar engine={engine} onChange={onRefresh} />}
            {showRules && (
              <AutoSalvagePanel
                rules={hero.autoSalvage}
                onChange={(next) => run({ type: 'auto_salvage', rules: next }, () => engine.setAutoSalvage(next))}
              />
            )}
            {showRules && (
              <AutoPickupPanel
                rules={hero.autoPickup}
                onChange={(next) => run({ type: 'auto_pickup', rules: next }, () => engine.setAutoPickup(next))}
              />
            )}

            {!upgradeMode && (filter === 'all' || filter === 'supplies') && (pouchItems.length > 0 || Boolean(hero.salvageMaterials?.scrap || hero.salvageMaterials?.arcaneDust)) && (
              <PouchSections items={pouchItems} engine={engine} selectedId={selected?.id} disabled={picking} onPick={pick} />
            )}
            <div className="spd-inv-results">
              {upgradeMode ? <span>Choose an item</span> : (
                <>
                  {([['new', 'New'], ['upgrades', 'Upgrades'], ['junk', 'Junk']] as const).filter(([key]) => quickCounts[key] > 0 || quick === key).map(([key, label]) => (
                    <button key={key} aria-pressed={quick === key} className={`spd-chip-btn spd-quick ${quick === key ? 'active' : ''}`} onClick={() => setQuick(quick === key ? 'none' : key)}>
                      {label} <span className="spd-tab-count">{quickCounts[key]}</span>
                    </button>
                  ))}
                  <span className={filtersOn ? '' : 'spd-sr-only'} role="status">{filtered.length} {filtered.length === 1 ? 'item' : 'items'}</span>
                  {filtersOn && <button className="spd-inv-clear" onClick={clearFilters}>Clear filters</button>}
                  {!picking && visibleItems.length > 0 && (
                    <span className="spd-inv-many">
                      <button className="spd-btn" data-testid="bag-select" title="Pick several items at once. Holding one down does the same." onClick={() => { setPicks(new Set()); setSheetOpen(false); }}>Select</button>
                      {junkToTidy.length > 0 && (
                        <button className="spd-btn" data-testid="bag-tidy" title="Pick out the junk, ready to salvage" onClick={tidyUp}>
                          <UiIcon name="salvage" size={14} /> Tidy up {junkToTidy.length}
                        </button>
                      )}
                    </span>
                  )}
                </>
              )}
            </div>
            {/* Backpack: grid or list */}
            <div className="spd-inv-grid-scroll" ref={gridRef} onScroll={onListScroll}>
              {visibleItems.length === 0 ? (
                <div className="spd-inv-empty">{hero.inventory.length - pouchItems.length === 0 ? "Your backpack is empty." : "No items match your search and filter."} {filtersOn && <button className="spd-btn" onClick={clearFilters}>Clear filters</button>}</div>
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
                    const dispColor = engine.getItemDisplayColor(it);
                    const eligible = isEligibleForScroll(it);
                    const displayName = engine.getDisplayName(it);
                    const v = it.junk ? 'junk' : verdictOf(it);
                    const r = rarityOf(it);
                    return (
                      <React.Fragment key={it.id}>
                      {shelf && <h4 className="spd-shelf">{shelf}</h4>}
                      <button
                        data-bag-id={it.id}
                        aria-pressed={picking ? isPicked(ids) : selected?.id === it.id}
                        onContextMenu={(e) => holdItem(e, it.id, ids)}
                        disabled={Boolean(upgradeMode && !eligible)}
                        aria-label={`${displayName}${count > 1 ? `, ${count} identical` : ''}${r ? `, ${RARITY_DEFS[r].name}` : ''}${v !== 'none' ? `, ${VERDICT_META[v].label}` : ''}`}
                        title={`${displayName} — ${coarse ? 'Double-tap' : 'Double-click'} to ${getPrimaryActionMeta(it, false).label}`}
                        style={rarityStyle(it)}
                        className={`spd-item-card ${!known(it) ? 'spd-card-unid' : ''} ${r ? `spd-has-rar spd-rar-card-${r}` : ''} ${selected?.id === it.id ? 'selected' : ''} ${picking && isPicked(ids) ? 'spd-picked' : ''} ${
                          upgradeMode ? (eligible ? 'spd-target-eligible' : 'spd-target-dim') : ''
                        } ${it.cursed && it.cursedKnown ? 'spd-cursed' : ''} ${v === 'junk' ? 'spd-card-junk' : ''}`}
                        onClick={(e) => {
                          if (upgradeMode) handleApplyScroll(it);
                          else tapItem(e, it.id, ids);
                        }}
                        onDoubleClick={() => {
                          if (upgradeMode || picking) return;
                          handlePrimaryAction(it, false);
                        }}
                      >
                        <div className="spd-card-visual" style={{ '--item-col': dispColor } as React.CSSProperties}>
                          <ItemIcon item={it} displayColor={dispColor} size={34} />
                          {renderBadges(it, count)}
                          {picking && <span className="spd-pick-mark" aria-hidden="true">{isPicked(ids) && '✓'}</span>}
                        </div>
                        <span className="spd-card-name">{displayName}</span>
                        {v !== 'none' && (
                          <span className={`spd-card-verdict spd-verdict-${VERDICT_META[v].tone}`} aria-hidden="true" title={VERDICT_META[v].label}>
                            {VERDICT_META[v].glyph}
                          </span>
                        )}
                      </button>
                      </React.Fragment>
                    );
                  })}
                  {/* the room that is left, as empty wells: only when the whole backpack is on show */}
                  {!upgradeMode && filter === 'all' && !query && quick === 'none' && rarityFilter === 'any' &&
                    Array.from({ length: Math.max(0, cap - used) }, (_, i) => <span key={`free-${i}`} className="tw-well" aria-hidden="true" />)}
                </div>
              )}
            </div>
            {picking ? (
              <PicksBar
                items={picked}
                hidden={picked.filter((it) => !shownIds.includes(it.id)).length}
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

          {/* Keep this row mounted so the backpack viewport stays the same height. */}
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
                    {!isEquipped && swapTarget && !targetFits && (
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
                      {isEquipped && selected.templateId === 'mages_staff' && (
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
                        <button className={`spd-btn ${confirmSalvage === selected.id ? 'active' : ''}`} aria-expanded={confirmSalvage === selected.id} onClick={() => setConfirmSalvage(confirmSalvage === selected.id ? null : selected.id)} title="Break it down for 40% of its sale price. Works anywhere.">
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

export const AlchemyModal: React.FC<{
  engine: GameEngine;
  onCoopCommand?: (cmd: PlayerCommand) => void;
  onClose: () => void;
  onRefresh: () => void;
}> = ({ engine, onCoopCommand, onClose, onRefresh }) => {
  const countOf = (tpl: string) =>
    engine.state.hero.inventory
      .filter((i) => i.templateId === tpl)
      .reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3><UiIcon name="potion" size={20} /> Alchemy Pot</h3>
          <button className="spd-btn" onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {ALCHEMY_RECIPES.map((r) => {
            const reqCounts: Record<string, number> = {};
            r.ingredients.forEach((id) => (reqCounts[id] = (reqCounts[id] ?? 0) + 1));
            const canBrew = Object.entries(reqCounts).every(([tpl, need]) => countOf(tpl) >= need);
            return (
              <div key={r.id} className="spd-inspect-box" style={{ marginTop: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <div>
                  <strong>{r.name}</strong>
                  <div className="spd-hint-line">{r.description}</div>
                  <div className="spd-hint-line">
                    Needs: {Object.entries(reqCounts).map(([tpl, need]) => `${ITEM_TEMPLATES[tpl]?.name ?? tpl} (${countOf(tpl)}/${need})`).join(', ')}
                  </div>
                </div>
                <button
                  className="spd-btn spd-btn-accent"
                  disabled={!canBrew}
                  onClick={() => {
                    if (onCoopCommand) onCoopCommand({ type: 'brew_recipe', recipeId: r.id });
                    else {
                      engine.brewRecipe(r.id);
                      onRefresh();
                    }
                  }}
                >
                  Brew
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const ShrineModal: React.FC<{
  engine: GameEngine;
  shrine: import('../core/types').ShrineData;
  onClose: () => void;
  onRefresh: () => void;
  /** Co-op: send the trade to the host instead of applying it to the local mirror. */
  onCoopAccept?: (shrineId: string, grand: boolean) => void;
}> = ({ engine, shrine, onClose, onRefresh, onCoopAccept }) => {
  const meta = SHRINE_META[shrine.kind];
  const hero = engine.state.hero;
  const hpCost = Math.max(4, Math.round(hero.maxHp * 0.25));
  const canAfford =
    shrine.kind === 'blood'
      ? hero.hp > hpCost
      : shrine.kind === 'greed'
        ? hero.gold >= greedPrice(engine.getFloor().depth)
        : true;
  const small = greedPrice(engine.getFloor().depth);
  const grand = greedPrice(engine.getFloor().depth, true);
  const accept = (big: boolean) => {
    if (onCoopAccept) onCoopAccept(shrine.id, big);
    else engine.activateShrine(shrine.id, big);
    onRefresh();
    onClose();
  };

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal spd-overlay-end" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 420 }}>
        <div className="spd-modal-head" style={{ width: '100%' }}>
          <h3 style={{ margin: 0, color: meta.color }}>{meta.icon} {meta.name}</h3>
          <button className="spd-btn" onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>
        <p style={{ margin: 0, fontSize: 'var(--spd-fs-lg)', color: 'var(--bone)' }}>{meta.desc}</p>
        <div className="spd-inspect-box" style={{ width: '100%', textAlign: 'left', borderColor: meta.color }}>
          <div style={{ fontSize: 'var(--spd-fs-lg)', marginBottom: 4 }}>
            <strong style={{ color: 'var(--blood-hi)' }}>Offering:</strong> {shrine.kind === 'blood' ? `${hpCost} HP (25% Max HP)` : shrine.kind === 'greed' ? `${small}g (you carry ${hero.gold}g)` : meta.costLabel}
          </div>
          <div style={{ fontSize: 'var(--spd-fs-lg)' }}>
            <strong style={{ color: 'var(--venom-hi)' }}>Blessing / Outcome:</strong> {meta.rewardLabel}
          </div>
          {shrine.kind === 'greed' && <div className="spd-hint-line">A grand offering ({grand}g) buys a guardian's hoard instead: identified weapon or armor, Epic or better. The altar answers once.</div>}
        </div>
        <div className="spd-action-row" style={{ marginTop: 6 }}>
          <button
            className="spd-btn spd-btn-accent"
            disabled={!canAfford}
            onClick={() => accept(false)}
          >
            {canAfford ? `${meta.icon} ${shrine.kind === 'greed' ? `Offer ${small}g` : 'Accept Trade'}` : shrine.kind === 'greed' ? `Need ${small - hero.gold}g more` : 'Cannot Afford Offering'}
          </button>
          {shrine.kind === 'greed' && (
            <button className="spd-btn" disabled={hero.gold < grand} title="Identified weapon or armor, Epic or better" onClick={() => accept(true)}>
              {hero.gold < grand ? `Grand offering: ${grand}g` : `Grand offering · ${grand}g`}
            </button>
          )}
          <button className="spd-btn" onClick={onClose}>Leave Shrine</button>
        </div>
      </div>
    </div>
  );
};

/** Asked before a forge station is worked or a campfire trader paid: what goes, what comes. */
export const StationModal: React.FC<{
  offer: StationOffer | null;
  onUse: () => void;
  onPast: () => void;
  onClose: () => void;
}> = ({ offer, onUse, onPast, onClose }) => {
  if (!offer) return null;
  return (
    <div className="spd-modal-backdrop" onClick={onClose} data-testid="station-prompt">
      <div className="spd-modal spd-overlay-end" role="alertdialog" aria-modal="true" aria-labelledby="spd-station-title" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440 }}>
        <h3 id="spd-station-title" style={{ margin: 0 }}>{offer.title}</h3>
        <div className="spd-inspect-box" style={{ width: '100%', textAlign: 'left', fontSize: 'var(--spd-fs-lg)', color: 'var(--bone)' }}>
          <div><strong style={{ color: 'var(--blood-hi)' }}>Takes:</strong> {offer.takes}</div>
          <div style={{ marginTop: 4 }}><strong style={{ color: 'var(--venom-hi)' }}>Gives:</strong> {offer.gives}</div>
        </div>
        <div className="spd-action-row" style={{ marginTop: 6 }}>
          <button className="spd-btn" autoFocus onClick={onClose}>Leave it</button>
          <button className="spd-btn" onClick={() => { onPast(); onClose(); }}>Step past</button>
          <button className="spd-btn spd-btn-accent" disabled={!!offer.short} title={offer.short} onClick={() => { onUse(); onClose(); }}>
            {offer.short ?? offer.action}
          </button>
        </div>
      </div>
    </div>
  );
};

/** Bargain prompt for an optional risk-and-reward room: see the whole deal before breaking the seal. */
export const ChallengeModal: React.FC<{
  engine: GameEngine;
  challengeId: string;
  onClose: () => void;
  onRefresh: () => void;
}> = ({ engine, challengeId, onClose, onRefresh }) => {
  const bargain = engine.getChallengeBargain(challengeId);
  if (!bargain) return null;
  const hero = engine.state.hero;
  const { champion, rewardItem } = bargain;
  const worn = rewardItem ? (rewardItem.category === 'weapon' ? hero.equipment.weapon : hero.equipment.armor) : undefined;
  const statLine = (it: import('../core/types').Item) =>
    it.category === 'weapon'
      ? `${it.minDmg ?? 0}-${it.maxDmg ?? 0} dmg, tier ${it.tier ?? 1}, +${it.level}`
      : `${it.minDr ?? 0}-${it.maxDr ?? 0} armor, tier ${it.tier ?? 1}, +${it.level}`;

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal spd-overlay-end" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440 }}>
        <div className="spd-modal-head" style={{ width: '100%' }}>
          <h3 style={{ margin: 0, color: bargain.color }}>
            {bargain.icon} {bargain.name} <span style={{ fontSize: 'var(--spd-fs-md)', color: 'var(--bone-2)' }}>(optional)</span>
          </h3>
          <button className="spd-btn" onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>
        <p style={{ margin: 0, fontSize: 'var(--spd-fs-lg)', color: 'var(--bone)' }}>{bargain.desc}</p>
        <div className="spd-inspect-box" style={{ width: '100%', textAlign: 'left', borderColor: 'var(--blood-hi)' }}>
          <div style={{ fontSize: 'var(--spd-fs-lg)', marginBottom: 4 }}>
            <strong style={{ color: 'var(--blood-hi)' }}>Risk:</strong> {bargain.risk}
          </div>
          {champion && (
            <div style={{ fontSize: 'var(--spd-fs-lg)', color: 'var(--bone)' }}>
              <div>
                <UiIcon name="sword" size={14} /> <strong>{champion.name}</strong>: {champion.hp} HP, hits for {champion.minDmg}-{champion.maxDmg}
              </div>
              <div><UiIcon name="spark" size={14} /> {champion.tell}</div>
              <div style={{ color: hero.hp < champion.hp ? 'var(--blood-hi)' : 'var(--venom-hi)' }}>
                <UiIcon name="heart" size={14} /> You: {hero.hp}/{hero.maxHp} HP
              </div>
            </div>
          )}
        </div>
        <div className="spd-inspect-box" style={{ width: '100%', textAlign: 'left', borderColor: '#22c55e' }}>
          <div style={{ fontSize: 'var(--spd-fs-lg)', marginBottom: 4 }}>
            <strong style={{ color: 'var(--venom-hi)' }}>Reward:</strong> {bargain.reward}
          </div>
          {rewardItem && (
            <div style={{ fontSize: 'var(--spd-fs-lg)', color: 'var(--bone)' }}>
              <div>
                <UiIcon name="crown" size={14} /> <strong>{engine.getDisplayName(rewardItem)}</strong>: {statLine(rewardItem)}
              </div>
              <div style={{ color: 'var(--bone-2)' }}>
                Now wearing: {worn ? `${engine.getDisplayName(worn)} (${statLine(worn)})` : 'nothing'}
              </div>
            </div>
          )}
        </div>
        <div className="spd-action-row" style={{ marginTop: 6 }}>
          <button
            className="spd-btn spd-btn-accent"
            autoFocus
            onClick={() => {
              engine.acceptChallenge(challengeId);
              onRefresh();
              onClose();
            }}
          >
            {bargain.icon} Break the Seal
          </button>
          <button className="spd-btn" onClick={onClose}>Not now</button>
        </div>
      </div>
    </div>
  );
};

export const HeroStatsModal: React.FC<{
  engine: GameEngine;
  onCoopCommand?: (cmd: PlayerCommand) => void;
  onClose: () => void;
  onRefresh: () => void;
}> = ({ engine, onCoopCommand, onClose, onRefresh }) => {
  const h = engine.state.hero;
  const [askPath, setAskPath] = useState<string | null>(null);
  const askedAt = useRef(0);
  const def = HERO_CLASS_DEFS[h.heroClass];
  const activeSub = def.subclasses.find((s) => s.id === h.subclass);

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal tw-sheet" role="dialog" aria-label="Character sheet" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3><UiIcon name={classIcon(h.heroClass)} size={22} /> {activeSub ? activeSub.name : def.name}, level {h.level}</h3>
          <button className="spd-btn" onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>
        <dl className="tw-statgrid">
          {([
            ['heart', 'Health', `${h.hp}/${h.maxHp}`],
            ['shield', 'Shield', `${h.shield}/${h.maxShield}`],
            ['strength', 'Strength', h.strength],
            ['target', 'Accuracy', h.attackSkill],
            ['move', 'Evasion', h.defenseSkill],
            ['skull', 'Kills', h.kills],
          ] as const).map(([icon, label, value]) => (
            <div key={label}><UiIcon name={icon} size={18} /><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>

        {/* Subclass Selection (unlocked at Level 3+) */}
        <h4>Subclass <small>{h.subclass !== 'none' ? activeSub?.name : h.level >= 3 ? 'Choose one; it is for the whole run' : 'You choose at level 3'}</small></h4>
        <div className="tw-two">
          {def.subclasses.map((sub) => (
            <div key={sub.id} className={`spd-inspect-box ${h.subclass === sub.id ? 'tw-chosen' : ''}`}>
              <strong>{sub.name}</strong>
              <div className="spd-hint-line">{sub.desc}</div>
              {h.subclass === 'none' && h.level >= 3 && (
                <button
                  className={`spd-btn ${askPath === sub.id ? 'spd-btn-accent' : ''}`}
                  data-path={sub.id}
                  onClick={() => {
                    if (askPath !== sub.id) {
                      setAskPath(sub.id);
                      askedAt.current = performance.now();
                      return;
                    }
                    if (performance.now() - askedAt.current < SETTLE_MS) return;
                    if (onCoopCommand) onCoopCommand({ type: 'choose_subclass', subclassId: sub.id });
                    else {
                      engine.chooseSubclass(sub.id);
                      onRefresh();
                    }
                  }}
                >
                  {askPath === sub.id ? `Yes, ${sub.name} for this run` : `Choose ${sub.name}`}
                </button>
              )}
            </div>
          ))}
        </div>

        <h4>Relics <small>{(h.runRelics ?? []).length} of {relicSlots(h)} carried</small></h4>
        {(h.runRelics ?? []).length === 0 ? (
          <p className="spd-hint-line" style={{ margin: '0 0 8px' }}>Each boss you defeat offers a choice of three relics. Each one helps and costs.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 8 }} data-testid="hero-relics">
            {(h.runRelics ?? []).map((rid) => {
              const r = RELIC_BY_ID.get(rid);
              return r ? (
                <div key={rid} className="spd-path-card">
                  <strong>{r.icon} {r.name}</strong>
                  <div className="spd-hint-line"><b className="spd-cmp-up">▲</b> {r.up}</div>
                  <div className="spd-hint-line"><b className="spd-cmp-down">▼</b> {r.down}</div>
                </div>
              ) : null;
            })}
          </div>
        )}

        {h.bargain && (
          <>
            <h4>Bargain <small>{h.bargain.deep ? 'for good' : 'until the Lender comes back'}</small></h4>
            <div className="spd-path-card" style={{ marginBottom: 8 }} data-testid="hero-bargain">
              <strong>{BARGAINS[h.bargain.id].icon} {BARGAINS[h.bargain.id].name}</strong>
              <div className="spd-hint-line"><b className="spd-cmp-up">▲</b> {h.bargain.deep ? BARGAINS[h.bargain.id].deepUp : BARGAINS[h.bargain.id].up}</div>
              <div className="spd-hint-line"><b className="spd-cmp-down">▼</b> {h.bargain.deep ? BARGAINS[h.bargain.id].deepDown : BARGAINS[h.bargain.id].down}</div>
            </div>
          </>
        )}

        <h4>Talent paths <small>{h.talentPoints > 0 ? `${h.talentPoints} point${h.talentPoints === 1 ? '' : 's'} to spend` : 'A point comes with each level'}</small></h4>
        <p className="spd-hint-line" style={{ margin: '0 0 8px' }}>
          Each path opens tier by tier: one rank in a tier unlocks the next. You can finish only one path: its last tier closes the last tier of the others. Keystones come at levels 6 and 12: pick one of two.
        </p>
        {(() => {
          const learn = (tid: string) => {
            if (onCoopCommand) onCoopCommand({ type: 'spend_talent', talentId: tid });
            else {
              engine.spendTalentPoint(tid);
              onRefresh();
            }
          };
          const row = (tid: string, name: string, desc: string, tierLabel: string, lockNote: string) => {
            const rank = h.talents[tid] ?? 0;
            const max = maxRankOf(tid);
            const open = canTake(h, tid);
            const owned = rank > 0;
            return (
              <div
                key={tid}
                className={`spd-path-node${owned ? ' is-owned' : ''}${!open && !owned ? ' is-locked' : ''}`}
              >
                <div style={{ minWidth: 0 }}>
                  <strong>
                    <span className="spd-path-tier">{tierLabel}</span> {name} {max > 1 ? `${rank}/${max}` : owned ? '· learned' : ''}
                  </strong>
                  <div className="spd-hint-line">{desc}</div>
                  {!open && !owned && lockNote && <div className="spd-hint-line spd-path-lock"><UiIcon name="lock" size={12} /> {lockNote}</div>}
                </div>
                {rank < max && open && h.talentPoints > 0 && (
                  <button className="spd-btn spd-btn-accent" aria-label={`Learn ${name}`} onClick={() => learn(tid)}>
                    Learn
                  </button>
                )}
              </div>
            );
          };
          const paths = CLASS_PATHS[h.heroClass] ?? [];
          const done = finishedPath(h);
          return (
            <div className="tw-paths">
              {paths.map((p) => {
                const t1 = def.talents.find((t) => t.id === p.tiers[0]);
                return (
                  <div key={p.id} className="spd-path-card">
                    <div className="spd-path-head">
                      <strong>{p.name}</strong> <span className="spd-hint-line">{p.blurb}</span>
                    </div>
                    {row(p.tiers[0], t1?.name ?? p.tiers[0], t1?.desc ?? '', 'I', '')}
                    {row(p.tiers[1].id, p.tiers[1].name, p.tiers[1].desc, 'II', `Needs a rank of ${t1?.name ?? 'tier I'}`)}
                    {row(p.tiers[2].id, p.tiers[2].name, p.tiers[2].desc, 'III', done && done.id !== p.id ? `Closed: you finished ${done.name}` : `Needs ${p.tiers[1].name}`)}
                  </div>
                );
              })}
              {([6, 12] as const).map((lvl) => (
                <div key={lvl} className="spd-path-card spd-path-keystones">
                  <div className="spd-path-head">
                    <strong>Keystone · level {lvl}</strong> <span className="spd-hint-line">Choose one; the other closes.</span>
                  </div>
                  {KEYSTONES.filter((k) => k.level === lvl).map((k) =>
                    row(k.id, k.name, k.desc, '★', h.level < lvl ? `Reach level ${lvl}` : 'You chose the other keystone')
                  )}
                </div>
              ))}
            </div>
          );
        })()}
      </div>
    </div>
  );
};

export const QuestNpcModal: React.FC<{
  engine: GameEngine;
  onCoopCommand?: (cmd: PlayerCommand) => void;
  onClose: () => void;
  onRefresh: () => void;
}> = ({ engine, onCoopCommand, onClose, onRefresh }) => {
  const npc = engine.getFloor().questNpc;
  if (!npc) return null;
  // who they are and what they make of you (npcVoices.ts); `knows` reads this player's own journal
  const voice = QUEST_VOICES[npc.npcName];
  const hero = engine.state.hero;
  const remarkCtx = {
    torchFuel: hero.torchFuel ?? 450,
    hpRatio: hero.hp / Math.max(1, hero.maxHp),
    bossDown: Object.values(engine.state.floors).some((f) => f && f.bossDefeated && f.region === engine.getFloor().region),
  };
  const found = journalFindings();
  const knows = voice?.knows.find((k) => found.has(k.entry));

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3><UiIcon name="chat" size={20} /> {npc.npcName}</h3>
          <button className="spd-btn" onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>
        {voice && (
          <div className="spd-npc-voice" data-testid="npc-voice">
            <Sigil id={voice.sigil} size={20} />
            <span className="spd-npc-epithet">{voice.epithet}</span>
            <p className="spd-npc-remark">"{npcRemark(voice, remarkCtx)}"</p>
            {knows && <p className="spd-npc-knows">"{knows.line}"</p>}
            {npc.rewardClaimed && <p className="spd-npc-secret">{voice.secret}</p>}
          </div>
        )}
        {!npc.accepted ? (
          <div>
            <p style={{ fontSize: 'var(--spd-fs-lg)', color: '#e2e8f0' }}>
              "{npc.prompt || 'A foul creature stalks this floor... please slay it and I will reward you.'}"
            </p>
            <p className="spd-hint-line" style={{ fontSize: 'var(--spd-fs-lg)' }}>Goal: {questGoalText(npc)}</p>
            <button
              className="spd-btn spd-btn-accent"
              onClick={() => {
                if (onCoopCommand) onCoopCommand({ type: 'quest_npc' });
                else {
                  engine.interactQuestNpc();
                  onRefresh();
                }
              }}
            >
              Accept Quest
            </button>
          </div>
        ) : !npc.completed ? (
          <div style={{ fontSize: 'var(--spd-fs-lg)', color: '#cbd5e1' }}>
            <p>"Not yet? {questGoalText(npc)}"</p>
            {questKind(npc) === 'flawless' && (
              <p className="spd-hint-line">{npc.flawlessBroken ? 'The flawless prize is lost: slaying it still earns one reward.' : 'Untouched so far: both prizes are still on offer.'}</p>
            )}
          </div>
        ) : (
          <div>
            <p style={{ fontSize: 'var(--spd-fs-lg)', color: 'var(--venom-hi)' }}>
              {questKind(npc) === 'flawless' && !npc.flawlessBroken
                ? '"Not a scratch on you! Both treasures are yours:"'
                : '"Thank you! Please choose one of my treasures:"'}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <button
                className="spd-item-tile"
                onClick={() => {
                  if (onCoopCommand) onCoopCommand({ type: 'quest_npc', rewardChoice: 'weapon' });
                  else {
                    engine.interactQuestNpc('weapon');
                    onRefresh();
                  }
                  onClose();
                }}
              >
                <strong><UiIcon name="sword" size={14} /> {engine.getDisplayName(npc.rewardWeapon)}</strong>
                <span className="spd-hint-line">{npc.rewardWeapon.description}</span>
              </button>
              <button
                className="spd-item-tile"
                onClick={() => {
                  if (onCoopCommand) onCoopCommand({ type: 'quest_npc', rewardChoice: 'armor' });
                  else {
                    engine.interactQuestNpc('armor');
                    onRefresh();
                  }
                  onClose();
                }}
              >
                <strong><UiIcon name="shield" size={14} /> {engine.getDisplayName(npc.rewardArmor)}</strong>
                <span className="spd-hint-line">{npc.rewardArmor.description}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Round 2 Hearth: spend embers on unlocks that only add options (boons, relics, set pieces, alternate kits), and
 * choose whether the picked class starts with its alternate kit. Daily and typed-in seeds keep the base pools.
 */
const HearthPanel: React.FC<{ picked: HeroClass }> = ({ picked }) => {
  const [save, setSave] = useState<HearthSave>(() => loadHearth());
  const [open, setOpen] = useState(false);
  const update = (next: HearthSave) => {
    saveHearth(next);
    setSave(next);
  };
  const kitOwned = save.unlocked.includes(`kit_${picked}`);
  const kitOn = Boolean(save.altKits?.includes(picked));
  return (
    <section className="tw-hearth" data-testid="hearth-panel">
      <div className="tw-hearth-head">
        <h4><UiIcon name="torch" size={18} /> The Hearth</h4>
        <b>{save.embers} embers</b>
        <button className="spd-btn" aria-expanded={open} onClick={() => setOpen((o) => !o)} data-testid="hearth-toggle">
          {open ? 'Close' : 'Unlocks and trophies'}
        </button>
      </div>
      <p className="spd-hint-line">Runs earn embers. Unlocks add new things to find; they never make the hero stronger. Daily runs and typed-in seeds don't use them.</p>
      {kitOwned && (
        <label className="tw-hearth-kit">
          <input
            type="checkbox"
            checked={kitOn}
            onChange={() =>
              update({ ...save, altKits: kitOn ? (save.altKits ?? []).filter((c) => c !== picked) : [...(save.altKits ?? []), picked] })
            }
          />
          <span>Alternate kit: {UNLOCK_BY_ID.get(`kit_${picked}`)?.desc.replace(/^Start with /, '')}</span>
        </label>
      )}
      {open && (
        <ul className="tw-unlocks">
          {HEARTH_UNLOCKS.map((u) => {
            const owned = save.unlocked.includes(u.id);
            const short = u.cost - save.embers;
            return (
              <li key={u.id} className={owned ? 'owned' : ''}>
                <span><strong>{u.name}</strong><small>{u.desc}</small></span>
                {owned ? <em><UiIcon name="check" size={14} /> Unlocked</em> : (
                  <button className="spd-btn" data-unlock={u.id} disabled={!canBuy(save, u.id)} onClick={() => update(buyUnlock(save, u.id))}>
                    {short > 0 ? `${short} embers short` : `Unlock, ${u.cost}`}
                  </button>
                )}
              </li>
            );
          })}
          {(() => {
            const nextCharter = ABYSSAL_CHARTERS[(save.charterCount ?? 0) % ABYSSAL_CHARTERS.length];
            const short = CHARTER_COST - save.embers;
            return (
              <li data-testid="hearth-charter-sink">
                <span>
                  <strong>{nextCharter.icon} Seal {nextCharter.name}</strong>
                  <small>{nextCharter.lore} ({save.charterCount ?? 0} sealed)</small>
                </span>
                <button className="spd-btn" data-unlock="buy_charter" disabled={!canBuyCharter(save)} onClick={() => update(buyCharter(save, nextCharter.id))}>
                  {short > 0 ? `${short} embers short` : `Seal, ${CHARTER_COST}`}
                </button>
              </li>
            );
          })()}
        </ul>
      )}
      {open && <HearthHonours save={save} />}
    </section>
  );
};

/** " · 2 scrap, 1 dust" for a salvage button; empty when the item gives neither. */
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

/** A practice fight or scenario; empty for a real run. */
export interface RunTrial {
  /** #57: potions and scrolls hide their names until used. */
  mysteryConsumables?: boolean;
  /** Set when a run code or a record is played again; otherwise the player's setting decides. */
  knowsGenre?: boolean;
  practice?: number;
  scenario?: 'one_ember';
  /** Another way to set out (core/origins.ts). */
  origin?: OriginId;
  /** Aids for a gentler run (core/aids.ts). */
  aids?: AidId[];
  /** Start directly in Endless Abyssal Descent at Floor 26 with a Lv 20 draft. */
  abyssalStart?: boolean;
}

export const HeroSelectModal: React.FC<{
  current: HeroClass;
  challenges?: ChallengeId[];
  difficulty?: 'normal' | 'hard';
  ascensionLevel?: number;
  maxDepth?: number;
  achievements?: string[];
  origin?: OriginId;
  aids?: AidId[];
  /** The hero's cloak: looks only, changed at once. */
  cloak?: { id: string; onPick: (id: string) => void };
  onSelect: (
    cls: HeroClass,
    challenges: ChallengeId[],
    difficulty?: 'normal' | 'hard',
    ascensionLevel?: number,
    maxDepth?: number,
    heroic?: boolean,
    bossRush?: boolean,
    seed?: string,
    trial?: RunTrial
  ) => void;
  onStartDaily?: (cls: HeroClass) => void;
  /** Content expansion §11: this week's shared, verified expedition. */
  onStartWeekly?: (cls: HeroClass) => void;
  /** A run somebody else set up, from its code. */
  onStartCode?: (setup: RunSetup, cls: HeroClass) => void;
  /** Co-op: only switch class (the run's settings belong to the room). */
  classOnly?: boolean;
  onClose: () => void;
}> = ({
  current,
  challenges = [],
  difficulty = 'normal',
  ascensionLevel = 0,
  maxDepth = 25,
  achievements = [],
  origin,
  aids = [],
  cloak,
  onSelect,
  onStartDaily,
  onStartWeekly,
  onStartCode,
  classOnly = false,
  onClose,
}) => {
  const [picked, setPicked] = useState<HeroClass>(current);
  const [selectedChallenges, setSelectedChallenges] = useState<ChallengeId[]>(challenges);
  const [selectedDiff, setSelectedDiff] = useState<'normal' | 'hard'>(difficulty);
  const [selectedAsc, setSelectedAsc] = useState<number>(ascensionLevel);
  const [selectedDepth, setSelectedDepth] = useState<number>(runDepth(maxDepth));
  // Heroic variants (#2585 item 12): a class's win badge unlocks its harder version
  const classWins = loadClassWins();
  const [heroicOn, setHeroicOn] = useState(false);
  const [rushOn, setRushOn] = useState(false);
  const [abyssalStart, setAbyssalStart] = useState(false);
  const [mysteryOn, setMysteryOn] = useState(false);
  const [aidsOn, setAidsOn] = useState<AidId[]>(aids);
  const [trial, setTrial] = useState<RunTrial>({});
  const trialOn = trial.practice !== undefined || Boolean(trial.scenario);
  const deepestReached = loadExpeditionJournal().deepestReached;
  const practiceNow = bossPractice(trial.practice);
  const [seedText, setSeedText] = useState('');
  const [codeText, setCodeText] = useState('');
  const code = codeText.trim() ? readRunCode(codeText) : null;
  const coded = code?.ok ? code.setup : null;
  const week = weeklyTheme(isoWeekKey(new Date()));
  const maxUnlockedAsc = loadUnlockedAscension();
  const expeditionDone = hasCompletedFullExpedition();
  const abyssalOpen = expeditionDone || unlockedModes(loadHearth()).includes('abyssal_start');
  const dailyDate = getDailyDateKey();
  const dailyScores = loadDailyScores(dailyDate);
  const known = useMemo(() => openedBy(), []);
  // before a first run is over the window keeps to hero, length and difficulty
  const seasoned = hasFinishedRun(known);
  const openOrigins = originsOpen(known);
  const [originId, setOriginId] = useState<OriginId | undefined>(origin && openOrigins.includes(origin) ? origin : undefined);
  const seeded = Boolean(normalizeSeed(seedText));
  const originNow = seeded || trialOn || rushOn || selectedChallenges.includes('iron_expedition') ? undefined : originId;

  const toggleChallenge = (id: ChallengeId) => {
    setSelectedChallenges((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]));
  };

  const bonusPct = Math.round(
    selectedChallenges.reduce((s, cid) => s + (CHALLENGE_DEFS.find((c) => c.id === cid)?.scoreBonus ?? 0), 0) * 100
  );
  const ascDef = ASCENSION_DEFS[Math.max(0, Math.min(5, selectedAsc))];

  const pickedDef = HERO_CLASS_DEFS[picked];
  const pickedWon = classWins.includes(picked);
  const heroicNow = heroicOn && pickedWon;
  const start = () => {
    if (coded && onStartCode) {
      onStartCode(coded, picked);
      onClose();
      return;
    }
    if (trialOn) onSelect(trial.scenario ? ONE_EMBER.heroClass : picked, [], selectedDiff, 0, 25, false, false, normalizeSeed(seedText) || undefined, trial);
    else onSelect(picked, selectedChallenges, selectedDiff, selectedAsc, rushOn ? 25 : abyssalStart ? 999 : selectedDepth, heroicNow, rushOn, normalizeSeed(seedText) || undefined, { ...(mysteryOn ? { mysteryConsumables: true } : {}), ...(abyssalStart ? { abyssalStart: true } : {}), origin: originNow, ...(aidsOn.length ? { aids: aidsOn } : {}) });
    onClose();
  };
  const summary = coded ? `${setupLine({ ...coded, heroClass: undefined })} · seed ${coded.seed}` : trialOn ? (practiceNow ? `Practice · ${practiceBossName(practiceNow)}` : ONE_EMBER.title) : [
    rushOn ? 'Boss Rush' : abyssalStart ? 'Abyssal Descent (Floor 26+)' : selectedDepth === 5 ? 'Quick run' : selectedDepth === 10 ? 'Short run' : selectedDepth === 15 ? 'Medium run' : 'Full descent',
    `${selectedDiff === 'hard' ? 'Hard' : 'Normal'}${selectedAsc > 0 ? ` A${selectedAsc}` : ''}`,
    heroicNow ? 'Heroic' : '',
    originNow ? ORIGIN_BY_ID.get(originNow)!.name : '',
    mysteryOn ? 'Unlabelled' : '',
    ...AIDS.filter((a) => aidsOn.includes(a.id)).map((a) => a.name),
    bonusPct > 0 ? `+${bonusPct}% score` : '',
    normalizeSeed(seedText) ? `seed ${normalizeSeed(seedText)}` : '',
  ].filter(Boolean).join(' · ');

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal spd-hero-select" role="dialog" aria-label="Choose your hero" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3>{classOnly ? 'Switch hero' : 'New run'}</h3>
          <button className="spd-btn" onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>

        <div className="spd-hs-body">
          {/* 1. Class: a tap selects (it used to start the run at once, before the options below could be set) */}
          <div className="spd-hs-step">Hero</div>
          <div className="spd-hs-classes" role="radiogroup" aria-label="Hero class">
            {(Object.keys(HERO_CLASS_DEFS) as HeroClass[]).map((id) => {
              const c = HERO_CLASS_DEFS[id];
              const won = classWins.includes(id);
              const heroicWon = classWins.includes(`${id}:heroic`);
              return (
                <button
                  key={id}
                  role="radio"
                  aria-checked={id === picked}
                  data-testid={`class-${id}`}
                  className={`spd-item-tile ${id === picked ? 'selected' : ''}`}
                  onClick={() => setPicked(id)}
                  onDoubleClick={() => (classOnly ? null : start())}
                >
                  <UiIcon name={classIcon(id)} size={28} />
                  <strong>
                    {heroicOn && won ? `Heroic ${c.name}` : c.name}
                    {won && <small>{heroicWon ? 'Won, and as Heroic' : 'Won'}</small>}
                  </strong>
                  <span className="spd-hint-line">{heroicOn && !won ? 'Win a run with this hero to open Heroic' : c.tagline}</span>
                </button>
              );
            })}
          </div>

          {!classOnly && seasoned && (
            <details className="spd-hs-origin" data-testid="origins">
              <summary>Origin{originNow ? ` · ${ORIGIN_BY_ID.get(originNow)!.name}` : ' · As you are'}</summary>
              <div className="spd-hs-challenges" role="radiogroup" aria-label="Origin">
                <label className="tw-option">
                  <input type="radio" name="origin" checked={!originNow} onChange={() => setOriginId(undefined)} />
                  <span><b>As you are</b><div className="spd-hint-line">Your class's own kit, and nothing owed.</div></span>
                </label>
                {ORIGINS.map((o) => {
                  const open = openOrigins.includes(o.id);
                  return (
                    <label key={o.id} className={`tw-option ${open ? '' : 'is-off'}`}>
                      <input type="radio" name="origin" checked={originNow === o.id} disabled={!open || seeded || trialOn || rushOn || selectedChallenges.includes('iron_expedition')} onChange={() => setOriginId(o.id)} />
                      <span><b>{open ? `${o.icon} ${o.name}` : 'Not yet known'}</b><div className="spd-hint-line">{open ? `${o.gives} ${o.takes}` : o.hint}</div></span>
                    </label>
                  );
                })}
              </div>
              {(seeded || selectedChallenges.includes('iron_expedition')) && <div className="spd-hint-line">{seeded ? 'A chosen seed starts everyone the same way.' : 'The Iron Expedition leaves origins behind.'}</div>}
            </details>
          )}

          {!classOnly && <HearthPanel picked={picked} />}

          {!classOnly && (
            <>
              {/* 2. Run: length (or Boss Rush) and difficulty side by side */}
              <div className="spd-hs-step">The descent</div>
              <div className="spd-hs-run">
                <div className="spd-inspect-box">
                  <strong>Length</strong>
                  <div className="spd-hs-seg">
                    <button className={`spd-btn ${!rushOn && !trialOn && !abyssalStart && selectedDepth === 5 ? 'spd-btn-accent' : ''}`} aria-pressed={!rushOn && !trialOn && !abyssalStart && selectedDepth === 5} onClick={() => { setTrial({}); setRushOn(false); setAbyssalStart(false); setSelectedDepth(5); }}>
                      Quick · 5 floors
                    </button>
                    <button className={`spd-btn ${!rushOn && !trialOn && !abyssalStart && selectedDepth === 10 ? 'spd-btn-accent' : ''}`} aria-pressed={!rushOn && !trialOn && !abyssalStart && selectedDepth === 10} onClick={() => { setTrial({}); setRushOn(false); setAbyssalStart(false); setSelectedDepth(10); }}>
                      Short · 10 floors
                    </button>
                    <button className={`spd-btn ${!rushOn && !trialOn && !abyssalStart && selectedDepth === 15 ? 'spd-btn-accent' : ''}`} aria-pressed={!rushOn && !trialOn && !abyssalStart && selectedDepth === 15} onClick={() => { setTrial({}); setRushOn(false); setAbyssalStart(false); setSelectedDepth(15); }}>
                      Medium · 15 floors
                    </button>
                    <button className={`spd-btn ${!rushOn && !trialOn && !abyssalStart && selectedDepth === 25 ? 'spd-btn-accent' : ''}`} aria-pressed={!rushOn && !trialOn && !abyssalStart && selectedDepth === 25} onClick={() => { setTrial({}); setRushOn(false); setAbyssalStart(false); setSelectedDepth(25); }}>
                      {expeditionDone ? 'Full · 25 floors' : 'Full descent'}
                    </button>
                    <button className={`spd-btn ${rushOn ? 'spd-btn-accent' : ''}`} aria-pressed={rushOn} onClick={() => { setTrial({}); setAbyssalStart(false); setRushOn(true); }}>
                      <UiIcon name="sword" size={14} /> Boss Rush
                    </button>
                    <button
                      className={`spd-btn ${abyssalStart ? 'spd-btn-accent' : ''}`}
                      aria-pressed={abyssalStart}
                      disabled={!abyssalOpen}
                      data-testid="abyssal-start-btn"
                      title={abyssalOpen ? 'Start directly at Floor 26 with a Level 20 draft' : 'Finish a 25-floor expedition or unlock Abyssal Gate Charter at the Hearth'}
                      onClick={() => { setTrial({}); setRushOn(false); setAbyssalStart(true); }}
                    >
                      🌀 Abyssal 26+
                    </button>
                  </div>
                  <div className="spd-hint-line">
                    {rushOn
                      ? (expeditionDone
                        ? 'The five bosses back to back, picking 1 of 3 items before each (~10–15 min).'
                        : 'Consecutive guardians, picking 1 of 3 items before each (~10–15 min).')
                      : abyssalStart
                        ? 'Begin immediately in Abyssal Descent at Floor 26 with a Level 20 kit and 3-choice Relic draft.'
                      : selectedDepth === 5
                        ? 'One region and one boss, ~10–15 min, +50% XP; the Crown waits on Floor 5.'
                      : selectedDepth === 10
                        ? '3 bosses, ~20–30 min, +35% XP; the Crown waits on Floor 10.'
                        : selectedDepth === 15
                          ? '3 regions, a boss every 5th floor, ~35–45 min, +15% XP; the Crown waits on Floor 15.'
                        : expeditionDone
                          ? '5 regions, a boss every 5th floor, ~55–75 min.'
                          : 'Descend into the unknown depths until the expedition reaches its end (~55–75 min).'}
                  </div>
                  {seasoned && <details className="spd-hs-trials" open={trialOn || undefined}>
                    <summary>Practice and scenarios</summary>
                    <div className="spd-hs-seg" role="group" aria-label="Boss practice">
                      {BOSS_PRACTICE.map((p) => {
                        const open = practiceUnlocked(deepestReached, p.stage);
                        const on = trial.practice === p.stage;
                        return (
                          <button key={p.stage} className={`spd-btn spd-btn-sm ${on ? 'spd-btn-accent' : ''}`} aria-pressed={on} disabled={!open} title={open ? undefined : 'Reach this guardian in a run to practise it'} onClick={() => { setRushOn(false); setTrial(on ? {} : { practice: p.stage }); }}>
                            {open ? practiceBossName(p) : 'Not yet met'}
                          </button>
                        );
                      })}
                      <button className={`spd-btn spd-btn-sm ${trial.scenario ? 'spd-btn-accent' : ''}`} aria-pressed={Boolean(trial.scenario)} onClick={() => { setRushOn(false); setTrial(trial.scenario ? {} : { scenario: 'one_ember' }); }}>
                        {ONE_EMBER.icon} {ONE_EMBER.title}
                      </button>
                    </div>
                    <div className="spd-hint-line">
                      {trial.scenario ? `${ONE_EMBER.goal} Sword and leather armor.` : practiceNow ? 'A fixed kit and level for this fight.' : 'Fight a guardian you have met, or play a one-idea challenge.'} Nothing here counts toward your record.
                    </div>
                  </details>}
                </div>
                <div className="spd-inspect-box">
                  <strong>Difficulty</strong>
                  <div className="spd-hs-seg">
                    <button className={`spd-btn ${selectedDiff === 'normal' ? 'spd-btn-accent' : ''}`} aria-pressed={selectedDiff === 'normal'} onClick={() => setSelectedDiff('normal')}>
                      Normal
                    </button>
                    <button className={`spd-btn ${selectedDiff === 'hard' ? 'spd-btn-accent' : ''}`} aria-pressed={selectedDiff === 'hard'} onClick={() => setSelectedDiff('hard')}>
                      Hard
                    </button>
                  </div>
                  <div className="spd-hint-line">{DIFFICULTY_TEXT[selectedDiff]}</div>
                  <div className="spd-hs-seg">
                    {ASCENSION_DEFS.map((a) => {
                      const locked = a.level > maxUnlockedAsc;
                      return (
                        <button
                          key={a.level}
                          disabled={locked}
                          className={`spd-btn spd-btn-sm ${selectedAsc === a.level ? 'spd-btn-accent' : ''}`}
                          onClick={() => setSelectedAsc(a.level)}
                          title={locked ? `Win Ascension ${a.level - 1} to unlock` : a.rule}
                        >
                          {locked && <UiIcon name="lock" size={12} />}{a.level === 0 ? 'Plain' : `A${a.level}`}
                        </button>
                      );
                    })}
                  </div>
                  <div className="spd-hint-line">
                    <strong>{ascDef.name}</strong>: {ascDef.rule} (score ×{ascDef.scoreMult.toFixed(2)})
                  </div>
                </div>
              </div>



              {/* Aids: open to everyone, from the first run on */}
              <details className="spd-hs-more" data-testid="run-aids" open={aidsOn.length > 0 || undefined}>
                <summary>Aids <span className="spd-hint-line">{aidsOn.length ? AIDS.filter((a) => aidsOn.includes(a.id)).map((a) => a.name).join(', ') : 'Make the dungeon gentler'}</span></summary>
                {AIDS.map((a) => (
                  <label key={a.id} className="tw-option">
                    <input type="checkbox" checked={aidsOn.includes(a.id)} onChange={(e) => setAidsOn((now) => (e.target.checked ? [...now, a.id] : now.filter((x) => x !== a.id)))} />
                    <span><b>{a.name}</b><div className="spd-hint-line">{a.desc}</div></span>
                  </label>
                ))}
                <div className="spd-hint-line">Fixed for the whole run. It counts like any other, but opens no Ascension level.</div>
              </details>

              {/* 3. Extras, folded away: heroic, seed, omens, cloak */}
              {seasoned && <details className="spd-hs-more">
                <summary>
                  Extras <span className="spd-hint-line">Heroic, seed, challenges{bonusPct > 0 ? ` · +${bonusPct}% score` : ''}</span>
                </summary>
                <label className="tw-option">
                  <input type="checkbox" checked={heroicOn} disabled={classWins.length === 0} onChange={(e) => setHeroicOn(e.target.checked)} />
                  <span><b>Heroic</b> 3/4 max HP and no starting potions, for ×1.5 score.{' '}
                  {classWins.length === 0 ? 'Win a run to open it, hero by hero.' : 'Only heroes you have won with can go Heroic.'}</span>
                </label>
                <label className="tw-option">
                  <input type="checkbox" checked={mysteryOn} onChange={(e) => setMysteryOn(e.target.checked)} />
                  <span><b>Unlabelled potions and scrolls</b> Learn what each one does by using it.</span>
                </label>
                <label className="tw-option" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
                  <b>Seed</b>
                  <input
                    type="text"
                    value={seedText}
                    onChange={(e) => setSeedText(e.target.value)}
                    placeholder="Random"
                    maxLength={24}
                    autoCapitalize="characters"
                    spellCheck={false}
                    aria-label="Custom seed; leave blank for a random dungeon"
                  />
                  <span>Same seed, same dungeon. A chosen seed fills the journal and the archive but earns no embers or Ascension.</span>
                </label>
                <div className="spd-inspect-box" style={{ marginTop: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <strong>Omens</strong>
                    <span style={{ fontSize: 'var(--spd-fs-sm)', color: 'var(--gold-hi)', fontWeight: 700 }}>
                      {bonusPct > 0 ? `+${bonusPct}% score · +${Math.round(selectedChallenges.length * OMEN_EMBER_SHARE * 100)}% embers` : 'Standard Run'}
                    </span>
                  </div>
                  <div className="spd-hs-challenges">
                    {CHALLENGE_DEFS.map((ch) => {
                      if (!omenOpen(ch.id, known)) {
                        return (
                          <div key={ch.id} className="tw-option is-off"><UiIcon name="lock" size={16} /><span><b>An omen not yet read</b><span className="spd-hint-line">{OMEN_OPENS[ch.id]!.hint}</span></span></div>
                        );
                      }
                      const clash = selectedChallenges.includes(ch.id) ? null : challengeConflict(selectedChallenges, ch.id);
                      return (
                        <label key={ch.id} title={clash?.why} className={`tw-option ${clash ? 'is-off' : ''}`}>
                          <input type="checkbox" checked={selectedChallenges.includes(ch.id)} disabled={Boolean(clash)} onChange={() => toggleChallenge(ch.id)} />
                          <span>
                            <b>{ch.icon} {ch.name}</b>
                            <div className="spd-hint-line">{clash ? `Can't combine with ${CHALLENGE_DEFS.find((c) => c.id === clash.other)?.name}: ${clash.why}` : ch.desc}</div>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
                {cloak && (
                  <div className="spd-inspect-box" style={{ marginTop: 10 }}>
                    <strong>Cloak</strong> <span className="spd-hint-line">Looks only.</span>
                    <div className="spd-cloaks" role="group" aria-label="Cloak colour" style={{ marginTop: 6 }}>
                      <button className={`spd-btn spd-btn-sm ${cloakTint(cloak.id, achievements) ? '' : 'spd-btn-accent'}`} aria-pressed={!cloakTint(cloak.id, achievements)} onClick={() => cloak.onPick('default')}>Plain</button>
                      {CLOAKS.filter((c) => achievements.includes(c.requiresAchievement)).map((c) => (
                        <button key={c.id} className={`spd-btn spd-btn-sm ${cloak.id === c.id ? 'spd-btn-accent' : ''}`} aria-pressed={cloak.id === c.id} onClick={() => cloak.onPick(c.id)}>
                          <span className="spd-cloak-dot" style={{ background: c.tintHex }} />{c.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </details>}
            </>
          )}

          {!classOnly && onStartCode && (
            <details className="spd-hs-more" data-testid="run-code">
              <summary>Run code <span className="spd-hint-line">Play a run somebody shared</span></summary>
              <input
                type="text"
                value={codeText}
                onChange={(e) => setCodeText(e.target.value)}
                placeholder="TW2|…"
                autoComplete="off"
                spellCheck={false}
                aria-label="Run code"
                style={{ width: '100%', marginTop: 6 }}
              />
              {code && !code.ok && <p className="spd-hint-line spd-warn" role="alert">{code.why}</p>}
              {coded && (
                <div className="spd-inspect-box" role="status" style={{ marginTop: 6 }}>
                  <strong>Seed {coded.seed}</strong>
                  <div className="spd-hint-line">{setupLine(coded)}</div>
                  {code?.ok && code.notes.map((n) => <div key={n} className="spd-hint-line">{n}</div>)}
                  <div className="spd-hint-line">Start run plays exactly this, whatever is chosen above. It fills the journal and the archive but earns no embers or Ascension.</div>
                </div>
              )}
            </details>
          )}

        </div>

        {/* Start bar: always in view at the bottom, says exactly what will start */}
        <div className="spd-hs-footer">
          <div className="spd-hs-summary">
            <b><UiIcon name={classIcon(coded?.heroClass ?? (trial.scenario ? ONE_EMBER.heroClass : picked))} size={16} /> {coded?.heroClass ? HERO_CLASS_DEFS[coded.heroClass].name : trial.scenario ? HERO_CLASS_DEFS[ONE_EMBER.heroClass].name : heroicNow && !trialOn ? `Heroic ${pickedDef.name}` : pickedDef.name}</b>
            {!classOnly && <span className="spd-hint-line"> {summary}</span>}
          </div>
          <div className="spd-hs-actions">
            {!classOnly && onStartDaily && (
              <button
                className="spd-btn"
                title={`Daily Dungeon ${dailyDate}: shared seed for everyone today. ${dailyScores.length > 0 ? `Best: Floor ${dailyScores[0].depth} in ${dailyScores[0].turns} turns` : 'No attempts yet today.'}`}
                onClick={() => {
                  onStartDaily(picked);
                  onClose();
                }}
              >
                Daily
              </button>
            )}
            {!classOnly && onStartWeekly && (
              <button
                className="spd-btn"
                title={`Weekly Expedition: one shared seed all week, normal difficulty, no Hearth unlocks; verified board. This week: ${week.name}. ${week.line}`}
                onClick={() => {
                  onStartWeekly(picked);
                  onClose();
                }}
              >
                {week.omens.length ? `Weekly ${week.icon}` : 'Weekly'}
              </button>
            )}
            <button className="spd-btn spd-btn-accent" data-testid="start-run" onClick={start}>
              {classOnly ? `Switch to ${pickedDef.name}` : 'Start run'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const JournalModal: React.FC<{
  engine: GameEngine;
  openInscriptions?: boolean;
  openTab?: 'history';
  history: RunRecord[];
  /** Start a new run on a past run's seed (#2589 item 10). */
  onReplaySeed?: (setup: RunSetup) => void;
  achievements: string[];
  onClose: () => void;
}> = ({ engine, history, achievements, onClose, onReplaySeed, openInscriptions = false, openTab }) => {
  const [tab, setTab] = useState<'bestiary' | 'items' | 'endings' | 'fieldcraft' | 'relics' | 'identified' | 'lore' | 'daily' | 'achievements' | 'history' | 'stats'>(openTab ?? 'bestiary');
  const [profile] = useState(loadProfile);
  const [showInscriptions, setShowInscriptions] = useState(openInscriptions);
  const [bestiaryQuery, setBestiaryQuery] = useState('');
  const codex = loadCodex();
  // A single saved discovery feeds both the Codex and the World journal, including co-op discoveries.
  const journal = loadJournal();
  const floor = engine.getFloor();
  const current = floor.inscription?.read ? floor.inscription.entry : undefined;
  const inscriptions = INSCRIPTIONS.filter((e) => journal.includes(e.id))
    .sort((a, b) => Number(b.id === current) - Number(a.id === current));
  const seenFoes = new Set([...codex.enemies, ...engine.state.discoveredEnemies]).size;
  const foeCount = Object.keys(ENEMY_TEMPLATES).length;
  const lifetime = loadLifetimeStats();
  const collectedLore = loadCollectedLore();
  const dailyDate = getDailyDateKey();
  const dailyScores = loadDailyScores(dailyDate);
  const expeditionDone = hasCompletedFullExpedition();
  const expeditionJournal = loadExpeditionJournal();
  const found = journal.filter((id) => JOURNAL_ENTRIES.some((e) => e.id === id)).length + collectedLore.length;
  const heldItems = [...new Set([...codex.items, ...codex.legendaries, ...engine.state.identifiedTemplates, ...runDiscoveries(engine.state).items])];
  const sections: { id: typeof tab; label: string; count?: string | number; icon?: React.ReactNode }[] = [
    { id: 'bestiary', label: 'Codex', count: `${seenFoes + inscriptions.length}/${foeCount + INSCRIPTIONS.length}` },
    { id: 'items', label: 'Items', count: `${heldItems.filter((id) => ITEM_TEMPLATES[id]).length}/${Object.keys(ITEM_TEMPLATES).length}` },
    { id: 'relics', label: 'Relics', count: `${codex.legendaries.length}/${LEGENDARIES.length}` },
    { id: 'lore', label: 'World', count: `${found}`, icon: <UiIcon name="journal" size={14} /> },
    { id: 'fieldcraft', label: 'Fieldcraft' },
    { id: 'endings', label: 'Endings', count: Object.keys(profile.endings).length || undefined },
    { id: 'daily', label: 'Daily', count: dailyScores.length },
    { id: 'identified', label: 'Identified', count: engine.state.identifiedTemplates.length },
    { id: 'achievements', label: 'Badges', count: `${achievements.length}/${ACHIEVEMENTS.filter((a) => !a.hidden || achievements.includes(a.id)).length}`, icon: <UiIcon name="crown" size={14} /> },
    { id: 'history', label: 'Runs', count: history.length },
    { id: 'stats', label: 'Stats' },
  ];

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3><UiIcon name="journal" size={20} /> Dungeon Journal</h3>
          <button className="spd-btn" onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>
        <div className="tw-tabs spd-journal-tabs" role="group" aria-label="Journal section">
          {sections.map(({ id, label, count, icon }) => (
            <button key={id} className={`tw-tab ${tab === id ? 'active' : ''}`} aria-pressed={tab === id} onClick={() => setTab(id)}>
              {icon && <span aria-hidden="true">{icon}</span>}
              {label}
              {count !== undefined && <span className="tw-tab-n">{count}</span>}
            </button>
          ))}
        </div>

        {tab === 'bestiary' && (
          <div className="spd-codex-sections" role="group" aria-label="Codex section">
            <button aria-pressed={!showInscriptions} onClick={() => setShowInscriptions(false)}>Creatures {seenFoes}/{foeCount}</button>
            <button aria-pressed={showInscriptions} onClick={() => setShowInscriptions(true)}>Inscriptions {inscriptions.length}/{INSCRIPTIONS.length}</button>
          </div>
        )}
        {tab === 'bestiary' && showInscriptions && (
          <div className="spd-world-list" data-testid="codex-inscriptions">
            {!inscriptions.length && <div className="spd-hint-line">Look for a relief or plaque on a dungeon wall. Stand before it and read it to keep a copy here.</div>}
            {inscriptions.map((entry) => <InscriptionText key={entry.id} entry={entry} floor={floor} />)}
          </div>
        )}
        {tab === 'bestiary' && !showInscriptions && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div className="spd-hint-line">The Codex remembers every creature you have met, in every run.</div>
            <input
              type="search"
              aria-label="Search bestiary by creature, move, weakness, or resistance"
              placeholder="Search bestiary (name, move, weakness, resistance)..."
              value={bestiaryQuery}
              onChange={(e) => setBestiaryQuery(e.target.value)}
            />
            {seenFoes < foeCount && !bestiaryQuery && <div className="spd-hint-line">There are more down there. Meet one and it is written in here.</div>}
            {searchBestiary(bestiaryQuery, { discovered: codex.enemies as EnemyKind[], thisRun: engine.state.discoveredEnemies, knowledge: (k, seen) => foeKnowledge(k, seen, profile, engine.state.chronicle) }).filter((entry) => entry.discovered).map((entry) => (
              <div key={entry.kind} className="spd-inspect-box" style={{ marginTop: 0 }}>
                <strong>{entry.name}</strong>{entry.metThisRun ? <small className="tw-met"> met this run</small> : null}{' '}
                {entry.known >= 2 && <span className="spd-hint-line">HP {entry.hp} · Dmg {entry.minDmg}–{entry.maxDmg} · DR {entry.dr} · XP {entry.exp}</span>}
                <div className="spd-hint-line">{entry.description}</div>
                {(entry.known === 1 || entry.known === 2) && <div className="spd-hint-line">{entry.known === 1 ? 'Beat one to learn its measure.' : 'Fight more of them, or walk out of one of its marked attacks, to learn its ways.'}</div>}
                {entry.known >= 3 && (
                  <div className="spd-hint-line">
                    <strong>Weak:</strong> {entry.weaknesses.join(', ')} · <strong>Resists:</strong> {entry.resistances.join(', ')}
                  </div>
                )}
                {entry.known >= 2 && entry.temper && (
                  <div className="spd-hint-line"><strong>{entry.temper.icon} {entry.temper.label}:</strong> {entry.temper.reads} <em>{entry.temper.beat}</em></div>
                )}
                {entry.known >= 3 && entry.move?.counter ? (
                  <div className="spd-hint-line">
                    <strong>Move:</strong> {entry.move.icon} {entry.move.name}. {entry.move.text} <em>{entry.move.counter}</em>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}

        {tab === 'items' && <CompendiumPanel found={heldItems} />}
        {tab === 'relics' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }} data-testid="codex-relics">
            <div className="spd-hint-line">Every legendary you have carried, every hidden chamber you have read in a wall, and how the guardians have fared against you.</div>
            <strong>Legendary artifacts</strong>
            {codex.legendaries.length < LEGENDARIES.length && <div className="spd-hint-line">{LEGENDARIES.length - codex.legendaries.length} still undiscovered. Carry one once to record it here.</div>}
            {LEGENDARIES.filter((l) => codex.legendaries.includes(l.id)).map((l) => {
              const where = 'boss' in l.source ? `Trophy of ${ENEMY_TEMPLATES[l.source.boss as EnemyKind]?.name ?? l.source.boss}` : `Hidden reliquary, ${REGION_META[l.source.chamber]?.name ?? l.source.chamber}`;
              return (
                <div key={l.id} className="spd-inspect-box" style={{ marginTop: 0, borderColor: l.color }}>
                  <strong>{l.name}</strong> <span className="spd-hint-line">{where}</span>
                  <div className="spd-hint-line">{l.power} <em>Cost: {l.cost}</em></div>
                  <div className="spd-hint-line"><i>{l.lore}</i></div>
                </div>
              );
            })}
            <RelicExhibit found={[...codex.items, ...engine.state.identifiedTemplates]} heroClass={engine.state.hero.heroClass} />
            <strong>Hidden chambers</strong>
            {codex.chambers.length < Object.keys(CHAMBER_DEFS).length && <div className="spd-hint-line">Look for a wall that breathes: water, moss or ash where none should be.</div>}
            {(Object.keys(CHAMBER_DEFS) as ChamberKind[]).filter((k) => codex.chambers.includes(k)).map((k) => (
              <div key={k} className="spd-inspect-box" style={{ marginTop: 0 }}>
                <strong>{CHAMBER_DEFS[k].name}</strong>
                <div className="spd-hint-line">{CHAMBER_DEFS[k].enter}</div>
              </div>
            ))}
            <strong>Guardian records</strong>
            {!CODEX_BOSSES.some((k) => codex.bosses[k] || codex.enemies.includes(k)) && <div className="spd-hint-line">No guardian met yet.</div>}
            {CODEX_BOSSES.filter((k) => codex.bosses[k] || codex.enemies.includes(k)).map((k) => {
              const r = codex.bosses[k];
              return (
                <div key={k} className="spd-inspect-box" style={{ marginTop: 0 }}>
                  <strong>{ENEMY_TEMPLATES[k]?.name ?? k}</strong>{' '}
                  <span className="spd-hint-line">{r ? `Felled ${r.slain}× · ended ${r.fell} run${r.fell === 1 ? '' : 's'}` : 'Met, never felled'}</span>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'stats' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="spd-inspect-box" style={{ marginTop: 0 }} data-testid="expedition-journal-summary">
              <strong>Expedition Journal</strong>
              <div className="spd-hint-line">
                {expeditionJournal.completedExpedition && expeditionJournal.discoveredMaxDepth != null
                  ? `Expedition completed — charted depth: Floor ${expeditionJournal.discoveredMaxDepth}.`
                  : `Deepest reached: Floor ${expeditionJournal.deepestReached}. The dungeon's true bottom remains uncharted.`}
              </div>
            </div>
            <div className="spd-summary-grid">
              <div className="spd-summary-stat"><span>Runs</span><strong>{lifetime.runs}</strong></div>
              <div className="spd-summary-stat"><span>Wins</span><strong>{lifetime.wins}</strong></div>
              <div className="spd-summary-stat"><span>Win rate</span><strong>{lifetime.runs ? Math.round((lifetime.wins / lifetime.runs) * 100) : 0}%</strong></div>
              <div className="spd-summary-stat"><span>Monsters slain</span><strong>{lifetime.kills.toLocaleString()}</strong></div>
              <div className="spd-summary-stat"><span>Turns played</span><strong>{lifetime.turns.toLocaleString()}</strong></div>
              <div className="spd-summary-stat"><span>Codex</span><strong>{codex.enemies.length} foes · {codex.items.length} items</strong></div>
            </div>
            <div className="spd-summary-section">
              <h3>Best floor by class</h3>
              <table className="spd-floor-table">
                <thead><tr><th scope="col">Class</th><th scope="col">Best floor</th><th scope="col">Wins</th></tr></thead>
                <tbody>
                  {(Object.keys(HERO_CLASS_DEFS) as HeroClass[]).map((c) => (
                    <tr key={c}>
                      <td>{HERO_CLASS_DEFS[c].icon} {HERO_CLASS_DEFS[c].name}</td>
                      <td>{lifetime.bestDepthByClass[c] ?? '—'}</td>
                      <td>{lifetime.winsByClass[c] ?? 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="spd-summary-section">
              <h3>Deaths by cause</h3>
              {Object.keys(lifetime.deathsByCause).length === 0 ? (
                <div className="spd-hint-line">No deaths recorded yet. Long may it last.</div>
              ) : (
                <ul className="spd-dmg-list">
                  {Object.entries(lifetime.deathsByCause)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 10)
                    .map(([cause, n]) => {
                      const top = Math.max(...Object.values(lifetime.deathsByCause));
                      return (
                        <li key={cause}>
                          <span className="spd-dmg-name">{cause}</span>
                          <span className="spd-dmg-bar" aria-hidden="true"><span style={{ width: `${Math.round((n / top) * 100)}%` }} /></span>
                          <span className="spd-dmg-val">{n}</span>
                        </li>
                      );
                    })}
                </ul>
              )}
            </div>
          </div>
        )}

        {tab === 'lore' && <WorldJournal collectedLore={collectedLore} visitedRegions={engine.state.visitedRegions} />}

        {tab === 'daily' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div className="spd-hint-line">
              Daily Dungeon Scoreboard for <b>{dailyDate}</b> (ranked by deepest floor, then fewest turns):
            </div>
            {dailyScores.length === 0 ? (
              <p className="spd-hint-line">No Daily Dungeon runs completed today. Launch a Daily Run from Switch Class!</p>
            ) : (
              dailyScores.map((ds, i) => (
                <div key={`${ds.dateKey}-${i}`} className="spd-inspect-box" style={{ marginTop: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>
                    <b>#{i + 1}</b> · {ds.outcome === 'victory' ? 'Won' : 'Fell'} {ds.heroClass} · <b>Floor {ds.depth}</b>
                  </span>
                  <span className="spd-hint-line">{ds.turns} turns · {ds.score} pts</span>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'identified' && (
          <div className="spd-inv-grid">
            {engine.state.identifiedTemplates.map((id) => (
              <div key={id} className="spd-item-tile">
                <strong>{ITEM_TEMPLATES[id]?.name ?? id}</strong>
                <span className="spd-hint-line">{ITEM_TEMPLATES[id]?.description}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'achievements' && (
          <div className="spd-inv-grid">
            {ACHIEVEMENTS.filter((a) => !a.hidden || achievements.includes(a.id)).map((a) => {
              const done = achievements.includes(a.id);
              const hidden = Boolean(a.spoiler) && !done && !expeditionDone;
              return (
                <div
                  key={a.id}
                  className="spd-item-tile"
                  style={{ opacity: done ? 1 : 0.45, borderColor: done ? 'var(--gold-hi)' : undefined }}
                >
                  <strong>{hidden ? 'Undiscovered deed' : `${a.icon} ${a.name}`}</strong>
                  <span className="spd-hint-line">{hidden ? 'Continue descending to uncover this deed.' : a.desc}</span>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'endings' && <EndingsPanel profile={profile} />}
        {tab === 'fieldcraft' && <FieldcraftPanel profile={profile} now={engine.state.chronicle} />}
        {tab === 'history' && <ArchivePanel engine={engine} history={history} onReplaySeed={onReplaySeed} />}
      </div>
    </div>
  );
};

export const ShortcutsModal: React.FC<{ bindings?: KeyBindings; onClose: () => void }> = ({ bindings, onClose }) => {
  const rows = helpRows(bindings);
  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 460 }}>
        <div className="spd-modal-head">
          <h3>⌨️ Keyboard &amp; Camera Shortcuts</h3>
          <button className="spd-btn" onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {rows.map(([k, desc]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, fontSize: 'var(--spd-fs-lg)', padding: '4px 6px', background: 'rgba(28, 25, 23, 0.7)', borderRadius: 5 }}>
              <kbd style={{ background: '#292524', border: '1px solid #57534e', borderRadius: 4, padding: '2px 6px', fontSize: 'var(--spd-fs-sm)', color: '#fef08a', fontWeight: 700, whiteSpace: 'nowrap' }}>
                {k}
              </kbd>
              <span style={{ color: 'var(--bone)', textAlign: 'right' }}>{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export interface CoopNetDiagnostics {
  connected: boolean;
  packetsReceived: number;
  lastRevision: number;
  lastPacketAt: number;
  lastCommandLabel: string;
  lastCommandOk: boolean | null;
  lastCommandError: string;
}

export const DebugModal: React.FC<{
  engine: GameEngine;
  coopState?: CoopGameState | null;
  coopDiag?: CoopNetDiagnostics;
  showCoopDiagOverlay?: boolean;
  onToggleCoopDiagOverlay?: () => void;
  onRequestCoopSync?: () => void;
  /** Dev test map (ui/TestMapPanel.tsx); not offered in co-op. */
  onOpenTestMap?: () => void;
  /** Close this and let the page settle a run that was just ended from here. */
  onConclude?: () => void;
  onClose: () => void;
  onRefresh: () => void;
}> = ({
  engine,
  onOpenTestMap,
  onConclude,
  coopState,
  coopDiag,
  showCoopDiagOverlay,
  onToggleCoopDiagOverlay,
  onRequestCoopSync,
  onClose,
  onRefresh,
}) => {
  const [spawnItem, setSpawnItem] = useState('potion_healing');
  const [spawnEnemy, setSpawnEnemy] = useState<EnemyKind>('rat');

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3><UiIcon name="debug" size={20} /> Developer Debug</h3>
          <button className="spd-btn" onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>
        <div className="spd-hint-line" style={{ marginBottom: 10 }}>
          Seed: <b>{engine.state.config.seed}</b> · Floor {engine.getFloor().depth} · Turn {engine.state.turn} · Time {engine.state.time.toFixed(2)}
        </div>
        {onConclude && <ConclusionLab engine={engine} onConclude={onConclude} onRefresh={onRefresh} />}
        {coopState && (
          <div className="spd-inspect-box" style={{ marginTop: 0, marginBottom: 10, fontSize: 'var(--spd-fs-md)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
              <strong>Multiplayer Diagnostics (Room {coopState.roomCode})</strong>
              <div style={{ display: 'flex', gap: 6 }}>
                {onToggleCoopDiagOverlay && (
                  <button className={`spd-btn ${showCoopDiagOverlay ? 'spd-btn-accent' : ''}`} onClick={onToggleCoopDiagOverlay}>
                    {showCoopDiagOverlay ? 'Hide Live Overlay' : 'Show Live Overlay'}
                  </button>
                )}
                {onRequestCoopSync && (
                  <button className="spd-btn" onClick={onRequestCoopSync}>
                    ↻ Force Sync
                  </button>
                )}
              </div>
            </div>
            <div className="spd-hint-line">
              Mode: <b>{coopState.turnMode}</b> · Turn: <b>{coopState.turnId}</b> · Rev: <b>{coopState.stateRevision ?? 0}</b> ·
              Status: <b>{coopState.status}</b> · Eligible: <b>{(coopState.eligibleHeroIds ?? []).join(', ') || 'none'}</b>
            </div>
            {coopDiag && (
              <div className="spd-hint-line" style={{ marginTop: 3 }}>
                Socket: <b>{coopDiag.connected ? 'connected' : 'disconnected'}</b> · Packets: <b>{coopDiag.packetsReceived}</b> ·
                Last Cmd: <b>{coopDiag.lastCommandLabel || '—'}</b>
                {coopDiag.lastCommandOk === false && coopDiag.lastCommandError ? (
                  <span style={{ color: 'var(--blood-hi)' }}> ({coopDiag.lastCommandError})</span>
                ) : null}
              </div>
            )}
            <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 3 }}>
              {coopState.heroOrder.map((hid) => {
                const h = coopState.heroes[hid];
                if (!h) return null;
                const intent = coopState.intents[hid];
                const bs = h.botState;
                return (
                  <div key={hid} style={{ fontSize: 'var(--spd-fs-sm)', color: '#e2e8f0' }}>
                    <b>{h.playerName}</b> ({h.heroClass}{h.isBot ? ', bot' : ''}) @({h.x},{h.y}) HP {h.hp}/{h.maxHp}
                    {' · '}{h.dead ? 'DEAD' : h.downed ? `DOWNED(${h.bleedoutTurns})` : h.connected ? 'online' : 'offline'}
                    {h.readyForStairs ? ' · STAIRS' : ''}
                    {intent ? ` · intent=${intent.label}${intent.confirmed ? '✓' : '?'}` : ''}
                    {bs ? ` · AI[${bs.mode}] ${bs.objective?.label ?? 'idle'}${bs.destination ? ` ->(${bs.destination.x},${bs.destination.y})` : ''} stuck=${bs.stuckCount} (${bs.lastDecisionReason})` : ''}
                  </div>
                );
              })}
            </div>
            {(coopState.diagnostics?.length ?? 0) > 0 && (
              <div style={{ marginTop: 6, maxHeight: 110, overflowY: 'auto', fontFamily: 'monospace', fontSize: 'var(--spd-fs-sm)', background: 'rgba(0,0,0,0.35)', padding: 6, borderRadius: 4 }}>
                {coopState.diagnostics!.slice(-12).reverse().map((d) => (
                  <div key={d.seq} style={{ color: d.accepted === false ? 'var(--blood-hi)' : '#cbd5e1' }}>
                    [T{d.turnId}/r{d.revision}] [{d.category}] {d.message}{d.reason ? ` — ${d.reason}` : ''}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        <div className="spd-action-row" style={{ justifyContent: 'flex-start', marginBottom: 10 }}>
          {[
            [1, 'F1 Cisterns'],
            [2, 'F2 Lamplighter'],
            [5, 'F5 Boss'],
            [6, 'F6 Gaol'],
            [10, 'F10 Boss'],
            [11, 'F11 Warren'],
            [15, 'F15 Boss'],
            [16, 'F16 Underhold'],
            [20, 'F20 Boss'],
            [21, 'F21 Sanctum'],
            [25, 'F25 Boss'],
          ].map(([d, label]) => (
            <button
              key={d as number}
              className="spd-btn"
              onClick={() => {
                engine.debugJumpFloor(d as number);
                onRefresh();
              }}
            >
              {label}
            </button>
          ))}
          <button
            className="spd-btn"
            onClick={() => {
              engine.debugVisitQuestNpc();
              onRefresh();
            }}
          >
            Visit quest NPC
          </button>
          <button
            className="spd-btn"
            onClick={() => {
              engine.debugNextRoom();
              onRefresh();
            }}
          >
            Next room
          </button>
          <button
            className="spd-btn spd-btn-accent"
            onClick={() => {
              engine.debugRevealFloor();
              onRefresh();
            }}
          >
            <UiIcon name="eye" size={14} /> Reveal Map
          </button>
          <button
            className="spd-btn spd-btn-accent"
            onClick={() => {
              engine.debugFullHeal();
              onRefresh();
            }}
          >
            <UiIcon name="heart" size={14} /> Full Heal
          </button>
          {onOpenTestMap && (
            <button className="spd-btn spd-btn-accent" onClick={onOpenTestMap}>
              <UiIcon name="potion" size={14} /> Test Map
            </button>
          )}
        </div>
        <div className="spd-action-row" style={{ justifyContent: 'flex-start', marginBottom: 10 }}>
          <select value={spawnItem} onChange={(e) => setSpawnItem(e.target.value)} className="spd-btn">
            {Object.values(ITEM_TEMPLATES).map((t) => (
              <option key={t.templateId} value={t.templateId}>{t.name}</option>
            ))}
          </select>
          <button
            className="spd-btn"
            onClick={() => {
              engine.debugSpawnItem(spawnItem, 1);
              onRefresh();
            }}
          >
            + Spawn Item (+1)
          </button>
        </div>
        <div className="spd-action-row" style={{ justifyContent: 'flex-start' }}>
          <select value={spawnEnemy} onChange={(e) => setSpawnEnemy(e.target.value as EnemyKind)} className="spd-btn">
            {(Object.keys(ENEMY_TEMPLATES) as EnemyKind[]).map((k) => (
              <option key={k} value={k}>{ENEMY_TEMPLATES[k].name}</option>
            ))}
          </select>
          <button
            className="spd-btn"
            onClick={() => {
              engine.debugSpawnEnemy(spawnEnemy);
              onRefresh();
            }}
          >
            + Spawn Enemy
          </button>
        </div>
      </div>
    </div>
  );
};

export const LevelUpChoiceModal: React.FC<{
  engine: GameEngine;
  onChoose: (talentId: string) => void;
  onDismiss: () => void;
}> = ({ engine, onChoose, onDismiss }) => {
  const hero = engine.state.hero;
  const choices = hero.pendingLevelUpChoices ?? [];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '1' && choices[0]) onChoose(choices[0].talentId);
      else if (e.key === '2' && choices[1]) onChoose(choices[1].talentId);
      else if (e.key === '3' && choices[2]) onChoose(choices[2].talentId);
      else if (e.key === 'Escape') onDismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [choices, onChoose, onDismiss]);

  if (choices.length === 0) return null;

  return (
    <div className="spd-modal-backdrop" onClick={onDismiss}>
      <div className="spd-modal spd-levelup-modal" role="dialog" aria-label={`Level ${hero.level}: choose one`} onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3>Level {hero.level}</h3>
          <button className="spd-btn" onClick={onDismiss}>Later</button>
        </div>
        <p className="tw-gains">
          <span><UiIcon name="heart" size={16} /> +5 max health</span>
          <span><UiIcon name="target" size={16} /> +1 accuracy</span>
          <span><UiIcon name="move" size={16} /> +1 evasion</span>
        </p>
        <p className="spd-hint-line">{choices[0]?.talentId.startsWith('ks_') ? 'Choose a keystone. The other closes for this run.' : 'Choose a talent.'}</p>
        <div className="spd-levelup-grid">
          {choices.map((ch, idx) => (
            <button
              key={ch.talentId}
              className="spd-levelup-card"
              onClick={() => onChoose(ch.talentId)}
            >
              <div className="spd-levelup-card-head">
                <span className="spd-keycap">{idx + 1}</span>
                <strong>{ch.name}</strong>
                <span className="spd-levelup-rank">{maxRankOf(ch.talentId) > 1 ? `Rank ${ch.currentRank} → ${ch.nextRank}` : 'New'}</span>
              </div>
              <div className="spd-levelup-stat">{ch.statPreview}</div>
              <div className="spd-hint-line">{ch.description}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
