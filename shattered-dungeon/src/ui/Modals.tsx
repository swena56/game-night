import { DUST_REROLL_COST, salvageMaterialYield, SCRAP_REINFORCE_COST } from '../core/crafting';
import { unitSalePrice } from '../core/inventoryRules';
import type { MerchantKind } from '../core/economy';
import { BOSS_PRACTICE, bossPractice, ONE_EMBER, practiceBossName, practiceUnlocked, runDepth } from '../core/runModes';
import { SeedBookmarks } from './SeedBookmarks';
import type { SeedBookmark } from '../save/storage';
import { LEGENDARY_DEFS as LEGENDARIES } from '../core/legendaryData';
import { clearLocalAnalytics, readLocalAnalytics } from './playerAnalytics';
import { CHAMBER_DEFS, type ChamberKind } from '../core/secretChambers';
import { CODEX_BOSSES } from '../core/codexDiscoveries';
import { RENDER_DELAY, renderOilFor } from '../core/hunger';
import { copySeed, normalizeSeed } from './copySeed';
import { buyUnlock, canBuy, HEARTH_UNLOCKS, OMEN_EMBER_SHARE, UNLOCK_BY_ID, type HearthSave } from '../core/hearth';
import { hasCompletedFullExpedition, journalFindings, loadExpeditionJournal, loadHearth, loadJournal, saveHearth } from '../save/storage';
import { QUEST_VOICES, npcRemark } from '../core/npcVoices';
import { INSCRIPTIONS, JOURNAL_ENTRIES } from '../core/worldLore';
import { classReading } from '../core/regionalItems';
import { gearTrial, upgradePreview } from './upgradePreview';
import { RelicExhibit } from './RelicExhibit';
import { InscriptionText, Sigil, WorldJournal } from './WorldUi';
import { EDGE_BY_ID, weaponTrait } from '../core/loot';
import { RELIC_BY_ID, relicSlots } from '../core/relics';
import { foeMoveInfo } from '../core/enemyMoves';
import { greedPrice } from '../core/economy';
import { shopSalePrice } from '../core/actions/shop';
import { questGoalText, questKind } from '../core/quests';
import { COLOR_VISION_MODES } from './colorVision';
import { searchBestiary } from './bestiaryCodex';
import { HearthHonours } from './HearthHonours';
import { canSocketRune, RUNE_TEMPLATES } from '../core/runes';
import { compareRuns, filterAndSortRuns, loadRunBuildSnapshots } from './runHistoryBrowser';
import { ColorVisionPalettePreview, HudLayoutControls } from './Section10Panels';
import type { HudLayoutPrefs } from './hudLayout';
import React, { useEffect, useState } from 'react';
import { UiIcon } from './UiIcon';
import { getHeroPreviewUrl } from '../render/itemThumbnails';
import { sanitizeGraphicsOverrides, type GraphicsOverrides } from '../render/graphicsQuality';
import type { GameEngine } from '../core/engine';
import type { ChallengeId, EnemyKind, HeroClass, Item } from '../core/types';
import type { CoopGameState, PlayerCommand } from '../core/coopTypes';
import {
  ALCHEMY_RECIPES,
  ASCENSION_DEFS,
  CHALLENGE_DEFS,
  challengeConflict,
  ENEMY_TEMPLATES,
  getActiveSynergiesForItem,
  getArmorDrRange,
  getItemStrengthReq,
  getWeaponDamageRange,
  HERO_CLASS_DEFS,
  ITEM_TEMPLATES,
  LORE_PAGES,
  REGION_META,
  SHRINE_META,
  ARMOR_TRAIT_INFO,
  getArmorTrait,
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
  META_UNLOCKS,
  DEFAULT_PREFS,
  type RunRecord,
  type UserPreferences,
} from '../save/storage';
import {
  helpRows,
  isReservedKey,
  KEY_ACTIONS,
  keyLabel,
  keysFor,
  normKey,
  type KeyAction,
  type KeyBindings,
} from './keymap';
import { getBoon } from '../core/boons';
import { canTake, CLASS_PATHS, KEYSTONES, maxRankOf } from '../core/talentPaths';
import { getCategoryDisplayLabel, getPrimaryActionMeta, ItemIcon } from './ItemIcon';
import { weaponSpeedPreview } from './weaponSpeed';
import { bulkProtection, freeSlots, keyFloorLabel, leastUseful, PACK_MAX, PACK_STRAP, pouchSection, salvageRefusal, salvageValue, sellRefusal, slotsUsed, type ItemMark } from '../core/inventoryRules';
import { groupKey, usefulnessScore, VERDICT_META, type ItemEvaluation, type Verdict } from '../core/itemEval';
import { AFFIX_BY_ID, hasRarity, RARITIES, RARITY_DEFS, type Rarity } from '../core/itemRarity';
import { ENCHANT_TEXT } from '../core/merchantServices';
import {
  AffixList,
  BuildLine,
  propertyWords,
  AutoPickupPanel, AutoSalvagePanel, LoadoutBar, SalvageMaterialsBar,
  ComparisonTable,
  invMemory,
  rarityOf,
  rarityStyle,
  RarityTag,
  rememberInv,
  VerdictTag,
  type InvCategory,
  type InvQuick,
  type InvSort,
  type InvView,
} from './inventoryUi';

const isEligibleGear = (it: Item) => ['weapon', 'armor', 'ring', 'wand'].includes(it.category) && it.templateId !== 'spirit_bow' && !it.templateId.startsWith('artifact_');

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

function isRelicItem(it: Item): boolean {
  return (
    it.category === 'wand' ||
    it.templateId.startsWith('artifact_') ||
    it.templateId === 'cloak_of_shadows' ||
    it.templateId === 'holy_tome' ||
    it.templateId === 'spirit_bow'
  );
}

function matchesFilter(it: Item, filter: InvCategory): boolean {
  if (filter === 'all') return true;
  if (filter === 'gear') return it.category === 'weapon' || it.category === 'armor' || it.category === 'ring';
  if (filter === 'potions') return it.category === 'potion';
  if (filter === 'scrolls') return it.category === 'scroll';
  if (filter === 'relics') return isRelicItem(it);
  return !isRelicItem(it) && (it.category === 'food' || it.category === 'fuel' || it.category === 'seed' || it.category === 'thrown' || it.category === 'key' || it.category === 'misc');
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
const PouchSections: React.FC<{ items: Item[]; engine: GameEngine; selectedId?: string; onPick: (id: string) => void }> = ({ items, engine, selectedId, onPick }) => {
  const depth = engine.state.currentDepth;
  const seeds = items.filter((it) => pouchSection(it) === 'seeds').sort((a, b) => engine.getDisplayName(a).localeCompare(engine.getDisplayName(b)));
  const keys = items
    .filter((it) => pouchSection(it) === 'keys')
    .sort((a, b) => Number(b.keyDepth === depth) - Number(a.keyDepth === depth) || (b.keyDepth ?? 0) - (a.keyDepth ?? 0) || a.templateId.localeCompare(b.templateId));
  const chip = (it: Item) => {
    const name = engine.getDisplayName(it);
    const floor = keyFloorLabel(it);
    const here = it.category === 'key' && (it.keyDepth === undefined || it.keyDepth === depth);
    const stale = it.category === 'key' && typeof it.keyDepth === 'number' && it.keyDepth < depth;
    return (
      <button
        key={it.id}
        className={`spd-pouch-chip ${selectedId === it.id ? 'selected' : ''} ${here ? 'spd-pouch-here' : ''} ${stale ? 'spd-pouch-stale' : ''}`}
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
    <div className="spd-pouch" role="group" aria-label="Belt pouch: seeds and keys, no slots used">
      {seeds.length > 0 && (
        <div className="spd-pouch-row">
          <span className="spd-pouch-label">🌱 Seeds</span>
          <div className="spd-pouch-chips">{seeds.map(chip)}</div>
        </div>
      )}
      {keys.length > 0 && (
        <div className="spd-pouch-row">
          <span className="spd-pouch-label">🗝️ Keys</span>
          <div className="spd-pouch-chips">{keys.map(chip)}</div>
        </div>
      )}
      <span className="spd-pouch-free">no slots</span>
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
  const [selectedId, setSelectedIdRaw] = useState<string | null>(
    (invMemory.selectedId && [...hero.inventory, hero.equipment.weapon, hero.equipment.armor, hero.equipment.ring].some((i) => i?.id === invMemory.selectedId)
      ? invMemory.selectedId
      : null) ?? hero.inventory[0]?.id ?? hero.equipment.weapon?.id ?? null
  );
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
  const layoutRef = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    if (gridRef.current) gridRef.current.scrollTop = invMemory.scrollTop;
    if (layoutRef.current) layoutRef.current.scrollTop = invMemory.scrollTop;
  }, []);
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
    (q === 'upgrades' && (verdictOf(it) === 'upgrade' || verdictOf(it) === 'potential')) ||
    (q === 'junk' && isJunk(it)) ||
    (q === 'enchanted' && isEnchanted(it)) ||
    (q === 'usable' && isUsable(it));

  const filterCounts: Record<InvCategory, number> = { all: 0, gear: 0, potions: 0, scrolls: 0, relics: 0, supplies: 0 };
  const quickCounts: Record<InvQuick, number> = { none: 0, upgrades: 0, junk: 0, enchanted: 0, usable: 0 };
  for (const it of hero.inventory) {
    if (pouchSection(it)) continue;
    filterCounts.all++;
    for (const key of ['gear', 'potions', 'scrolls', 'relics', 'supplies'] as const) if (matchesFilter(it, key)) filterCounts[key]++;
    for (const key of ['upgrades', 'junk', 'enchanted', 'usable'] as const) if (matchesQuick(it, key)) quickCounts[key]++;
  }

  const query = search.trim().toLocaleLowerCase();
  // seeds and keys have their own pouch sections above the grid (no slots): they never crowd the backpack
  const pouchItems = hero.inventory.filter((it) => pouchSection(it));
  const filtered = hero.inventory.filter((it) => {
    if (pouchSection(it)) return false;
    if (upgradeMode) return true;
    if (!matchesFilter(it, filter) || !matchesQuick(it, quick)) return false;
    if (rarityFilter !== 'any' && rarityOf(it) !== rarityFilter) return false;
    return !query || `${engine.getDisplayName(it)} ${getCategoryDisplayLabel(it)} ${rarityOf(it) ?? ''} ${known(it) ? propertyWords(it) : ''}`.toLocaleLowerCase().includes(query);
  });
  const sorted = [...filtered].sort((a, b) => {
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
  const worstJunk = hero.inventory
    .filter((it) => isJunk(it) && !it.locked && !it.favorite && !salvageRefusal(it))
    .sort((a, b) => stackValue(a) - stackValue(b))[0];
  // no junk: offer to leave the least useful thing on the floor in its place (dropped, not destroyed)
  const spare = !worstJunk && swapTargetPeek(engine) ? leastUseful(hero, engine.evalCtx) : null;

  const pick = (id: string) => {
    setSelectedId(id);
    setSheetOpen(true);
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
        (meta.kind === 'zap' || meta.kind === 'cloak' || ['artifact_hourglass', 'artifact_horn', 'artifact_bell'].includes(item.templateId)) &&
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
    run({ type: 'salvage_items', itemIds: ids }, () => engine.salvageItems(ids));
    setConfirmSalvage(null);
    setSelectedId(null);
  };

  const swapWith = (dropId: string, mode: 'drop' | 'salvage') => {
    if (!swapTarget) return;
    run({ type: 'swap_ground', groundItemId: swapTarget.id, dropItemId: dropId, mode }, () => engine.swapGroundItem(swapTarget.id, dropId, mode));
    setSelectedId(swapTarget.id);
  };

  // Enter executes primary action on selected item
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && selected && !upgradeMode && !e.defaultPrevented &&
          !(e.target instanceof Element && e.target.closest('input, textarea, select, button, a, [contenteditable="true"]'))) {
        e.preventDefault();
        handlePrimaryAction(selected, isEquipped);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, isEquipped, upgradeMode]);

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

  const renderChargeBox = (item: Item) => {
    if (!item.maxCharges || item.maxCharges <= 0) return null;
    const ch = item.charges ?? 0;
    const pct = Math.max(0, Math.min(100, (ch / item.maxCharges) * 100));
    return (
      <div className="spd-charge-box">
        <div className="spd-charge-head">
          <span>Charges</span>
          <strong>{ch} / {item.maxCharges}</strong>
        </div>
        <div className="spd-bar" style={{ height: 8 }}>
          <div className="spd-bar-fill" style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #0284c7, #38bdf8)' }} />
        </div>
      </div>
    );
  };

  const renderWornStats = (item: Item) => {
    // a worn item: its own numbers (no comparison)
    if (item.category === 'weapon' || item.category === 'armor') {
      const r = item.category === 'weapon' ? getWeaponDamageRange(item) : getArmorDrRange(item);
      const req = getItemStrengthReq(item);
      const tooHeavy = hero.strength < req;
      const speed = item.category === 'weapon' ? weaponSpeedPreview(hero, item, engine.getVisibleEnemies()) : null;
      return (
        <div className="spd-stat-grid">
          <div className="spd-stat-pill">
            <span className="spd-stat-k">{item.category === 'weapon' ? 'Damage' : 'Defense'}</span>
            <span className="spd-stat-v">{r.min}–{r.max}{item.category === 'armor' ? ' DR' : ''}</span>
          </div>
          <div className={`spd-stat-pill ${tooHeavy ? 'spd-stat-warn' : 'spd-stat-ok'}`}>
            <span className="spd-stat-k">Strength</span>
            <span className="spd-stat-v">{tooHeavy ? `⚠ ${req} (You: ${hero.strength})` : `✓ ${req} / ${hero.strength}`}</span>
          </div>
          {speed && (
            <div className="spd-stat-pill">
              <span className="spd-stat-k">Attack time (lower is faster)</span>
              <span className="spd-stat-v">{speed.candidate.toFixed(2)}</span>
            </div>
          )}
        </div>
      );
    }
    return renderChargeBox(item);
  };

  const primaryMeta = selected ? getPrimaryActionMeta(selected, isEquipped) : null;
  const primaryDisabled = Boolean(
    selected &&
      selected.maxCharges &&
      selected.templateId !== 'spirit_bow' &&
      (primaryMeta?.kind === 'zap' || primaryMeta?.kind === 'cloak' || selected.templateId === 'artifact_hourglass' || selected.templateId === 'artifact_horn' || selected.templateId === 'artifact_bell') &&
      (selected.charges ?? 0) <= 0
  );
  const coarse = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
  const wornFor = (it: Item) => (it.category === 'weapon' ? hero.equipment.weapon : it.category === 'armor' ? hero.equipment.armor : it.category === 'ring' ? hero.equipment.ring : null);

  const renderBadges = (it: Item, count: number) => {
    const identified = known(it);
    const req = it.category === 'weapon' || it.category === 'armor' ? getItemStrengthReq(it) : null;
    const heavy = req !== null && hero.strength < req;
    const qSlot = getQuickslotNumber(it.id);
    return (
      <>
        {/* Top-left: STR requirement, charges (when also +level), or unidentified '?' */}
        {req !== null ? (
          <span className={`spd-badge-tl ${heavy ? 'spd-badge-heavy' : 'spd-badge-str'}`} title={`Needs ${req} strength`}>{req}</span>
        ) : it.maxCharges && it.level > 0 ? (
          <span className="spd-badge-tl spd-badge-chg">{it.charges ?? 0}/{it.maxCharges}</span>
        ) : !identified ? (
          <span className="spd-badge-tl spd-badge-unid">?</span>
        ) : null}
        {/* Top-right: +level, quantity / group count, or charges */}
        {count > 1 ? (
          <span className="spd-badge-tr spd-badge-qty">×{count}</span>
        ) : it.level > 0 && identified ? (
          <span className="spd-badge-tr spd-badge-lvl">+{it.level}</span>
        ) : it.quantity > 1 ? (
          <span className="spd-badge-tr spd-badge-qty">×{it.quantity}</span>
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
          <span className="spd-badge-br spd-badge-mark" title="Locked">🔒</span>
        ) : it.favorite ? (
          <span className="spd-badge-br spd-badge-mark" title="Favourite">★</span>
        ) : null}
      </>
    );
  };

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal spd-inv-modal" onClick={(e) => e.stopPropagation()}>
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
            <span className="spd-pill-badge"><UiIcon name="strength" size={14} /> {hero.strength}</span>
            <span className="spd-pill-badge spd-pill-gold"><UiIcon name="gold" size={14} /> {hero.gold}g</span>
          </div>
          <button className="spd-btn" onClick={onClose} aria-label="Close backpack"><UiIcon name="close" size={14} /> <span className="spd-hide-narrow">Close</span></button>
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
              <UiIcon name="warning" size={14} /> {freeSlots(hero) <= 0 ? 'Pack full.' : 'On the floor here:'}{' '}
              {groundHere.length > 1 ? (
                <select aria-label="Item on the floor" value={swapTarget.id} onChange={(e) => setSwapGroundId(e.target.value)}>
                  {groundHere.map((g) => <option key={g.id} value={g.id}>{engine.getDisplayName(g)}</option>)}
                </select>
              ) : (
                <b style={rarityStyle(swapTarget)} className="spd-rar-name">{engine.getDisplayName(swapTarget)}</b>
              )}{' '}
              <RarityTag item={swapTarget} compact />
            </span>
            {worstJunk ? (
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
            {onOpenSwap && freeSlots(hero) <= 0 && (
              <button className="spd-btn" data-testid="open-swap" onClick={onOpenSwap}>Compare &amp; swap…</button>
            )}
          </div>
        )}

        <div className="spd-inv-layout" ref={layoutRef} onScroll={onListScroll}>
          {/* LEFT: equipped (collapsible), filters, backpack */}
          <div className="spd-inv-left">
            <button
              className="spd-section-label spd-equip-toggle"
              aria-expanded={equipOpen}
              onClick={() => setEquipOpen(!equipOpen)}
            >
              <span aria-hidden="true">{equipOpen ? '▾' : '▸'}</span> Equipped
            </button>
            <BuildLine hero={hero} />
            {!equipOpen ? (
              <div className="spd-equip-mini" role="group" aria-label="Equipped gear">
                {(['weapon', 'armor', 'ring'] as const).map((slot) => {
                  const it = hero.equipment[slot];
                  return (
                    <button
                      key={slot}
                      className={`spd-equip-chip ${it && selected?.id === it.id ? 'selected' : ''}`}
                      style={it ? rarityStyle(it) : undefined}
                      disabled={!it || Boolean(upgradeMode && !isEligibleForScroll(it))}
                      aria-label={it ? `${slot}: ${engine.getDisplayName(it)}` : `${slot}: empty`}
                      onClick={() => it && (upgradeMode ? handleApplyScroll(it) : pick(it.id))}
                    >
                      {it ? <ItemIcon item={it} displayColor={engine.getItemDisplayColor(it)} size={20} /> : <span className="spd-equip-empty-dot" aria-hidden="true">·</span>}
                      <span className="spd-equip-chip-name">{it ? engine.getDisplayName(it) : 'Empty'}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
            <div className="spd-equip-stage">
              {(() => {
                const previewUrl = getHeroPreviewUrl(hero);
                return (
                  <div className="spd-hero-preview-card" aria-label="Character equipment preview">
                    {previewUrl ? (
                      <img src={previewUrl} alt="" className="spd-hero-preview-img" draggable={false} />
                    ) : (
                      <div className="spd-hero-preview-fallback">
                        <UiIcon name="shield" size={32} />
                      </div>
                    )}
                    <div className="spd-hero-preview-meta">
                      <span className="spd-hero-preview-cls">{HERO_CLASS_DEFS[hero.heroClass]?.name ?? hero.heroClass}</span>
                      <span className="spd-hero-preview-stat">Lv.{hero.level} · STR {hero.strength}</span>
                    </div>
                  </div>
                );
              })()}
              <div className="spd-equip-row">
              {(['weapon', 'armor', 'ring'] as const).map((slot) => {
                const it = hero.equipment[slot];
                const eligible = it ? isEligibleForScroll(it) : false;
                const req = it && (it.category === 'weapon' || it.category === 'armor') ? getItemStrengthReq(it) : null;
                const heavy = req !== null && hero.strength < req;
                const slotIcon = slot === 'weapon' ? <UiIcon name="sword" size={14} /> : slot === 'armor' ? <UiIcon name="shield" size={14} /> : <UiIcon name="spark" size={14} />;
                return (
                  <button
                    key={slot}
                    aria-pressed={Boolean(it && selected?.id === it.id)}
                    disabled={Boolean(upgradeMode && (!it || !eligible))}
                    style={it ? rarityStyle(it) : undefined}
                    className={`spd-equip-card ${it && rarityOf(it) ? 'spd-has-rar' : ''} ${it && selectedId === it.id ? 'selected' : ''} ${
                      upgradeMode ? (eligible ? 'spd-target-eligible' : 'spd-target-dim') : ''
                    } ${it?.cursed && it.cursedKnown ? 'spd-cursed' : ''}`}
                    onClick={() => {
                      if (!it) return;
                      if (upgradeMode) handleApplyScroll(it);
                      else pick(it.id);
                    }}
                    onDoubleClick={() => {
                      if (!it || upgradeMode) return;
                      handlePrimaryAction(it, true);
                    }}
                  >
                    <div className="spd-equip-slot-tag">{slotIcon} {slot}</div>
                    {it ? (
                      <div className="spd-equip-body">
                        <div className="spd-icon-well" style={{ borderColor: engine.getItemDisplayColor(it) }}>
                          <ItemIcon item={it} displayColor={engine.getItemDisplayColor(it)} size={30} />
                          {it.level > 0 && <span className="spd-badge-tr spd-badge-lvl">+{it.level}</span>}
                          {(it.enchant || it.glyph) && <span className="spd-badge-bl spd-badge-ench">✦</span>}
                        </div>
                        <div className="spd-equip-info">
                          <div className="spd-equip-name spd-rar-name">{engine.getDisplayName(it)}</div>
                          <div className="spd-equip-sub">
                            {it.category === 'weapon' && `${getWeaponDamageRange(it).min}–${getWeaponDamageRange(it).max} dmg`}
                            {it.category === 'armor' && `${getArmorDrRange(it).min}–${getArmorDrRange(it).max} DR`}
                            {it.category === 'ring' && (it.level > 0 ? `+${it.level} Ring` : 'Equipped')}
                            {upgradeMode?.kind === 'upgrade' && known(it) && <span style={{ display: 'block' }}>{upgradePreview(hero, it).join(' · ')}</span>}
                            {heavy && <span style={{ color: '#f87171', marginLeft: 4 }}><UiIcon name="warning" size={14} /> Heavy</span>}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="spd-equip-empty">Empty Slot</div>
                    )}
                  </button>
                );
              })}
              </div>
            </div>
            )}

            {!upgradeMode && !onCoopCommand && <LoadoutBar engine={engine} onChange={onRefresh} />}
            {!upgradeMode && (hero.salvageMaterials?.scrap || hero.salvageMaterials?.arcaneDust) ? <SalvageMaterialsBar materials={hero.salvageMaterials} /> : null}

            {/* Category tabs */}
            <div className="spd-filter-bar">
              <div className="spd-filter-tabs">
                {(
                  [
                    ['all', 'All'],
                    ['gear', 'Gear'],
                    ['potions', 'Potions'],
                    ['scrolls', 'Scrolls'],
                    ['relics', 'Relics'],
                    ['supplies', 'Supplies'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    aria-pressed={filter === key}
                    disabled={Boolean(upgradeMode)}
                    className={`spd-filter-tab ${filter === key ? 'active' : ''}`}
                    onClick={() => setFilter(key)}
                  >
                    {label} <span className="spd-tab-count">{filterCounts[key]}</span>
                  </button>
                ))}
              </div>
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
                <button className={`spd-btn spd-btn-icon ${view === 'grid' ? 'active' : ''}`} aria-pressed={view === 'grid'} aria-label="Grid view" onClick={() => setView('grid')}>▦</button>
                <button className={`spd-btn spd-btn-icon ${view === 'list' ? 'active' : ''}`} aria-pressed={view === 'list'} aria-label="List view" onClick={() => setView('list')}>☰</button>
              </div>
              <button className={`spd-btn spd-inv-filter-toggle ${quick !== 'none' || rarityFilter !== 'any' ? 'active' : ''}`}
                aria-expanded={showFilters} aria-controls="spd-inv-more-filters" disabled={Boolean(upgradeMode)} onClick={() => setShowFilters(!showFilters)}>
                Filters{quick !== 'none' || rarityFilter !== 'any' ? ' •' : ''} <span aria-hidden="true">{showFilters ? '▴' : '▾'}</span>
              </button>
              <button className={`spd-btn spd-btn-icon ${hero.autoSalvage?.enabled ? 'active' : ''}`} aria-expanded={showRules} aria-label="Auto-salvage and pickup rules" title={`Pickup rules · auto-salvage: ${hero.autoSalvage?.enabled ? 'on' : 'off'}`} onClick={() => setShowRules(!showRules)}>♻</button>
              </div>
            </div>
            {showFilters && !upgradeMode && (
              <div className="spd-inv-more-filters" id="spd-inv-more-filters">
            {/* Quick filters: upgrades, junk, enchanted, usable */}
            <div className="spd-quick-filters" role="group" aria-label="Quick filters">
              {(
                [
                  ['upgrades', '▲ Upgrades'],
                  ['junk', '🗑 Junk'],
                  ['enchanted', '✦ Special'],
                  ['usable', '✓ Usable now'],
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

            {!upgradeMode && (filter === 'all' || filter === 'supplies') && pouchItems.length > 0 && (
              <PouchSections items={pouchItems} engine={engine} selectedId={selected?.id} onPick={pick} />
            )}
            <div className="spd-inv-results" aria-live="polite">
              <span>{upgradeMode ? 'Choose an item' : `${filtered.length} ${filtered.length === 1 ? 'item' : 'items'}`}</span>
              {!upgradeMode && (search || filter !== 'all' || quick !== 'none' || rarityFilter !== 'any') && (
                <button className="spd-inv-clear" onClick={() => { setSearch(''); setFilter('all'); setQuick('none'); setRarityFilter('any'); }}>Clear filters</button>
              )}
            </div>
            {/* Backpack: grid or list */}
            <div className="spd-inv-grid-scroll" ref={gridRef} onScroll={onListScroll}>
              {visibleItems.length === 0 ? (
                <div className="spd-inv-empty">{hero.inventory.length - pouchItems.length === 0 ? "Your backpack is empty." : "No items match your search and filter."} {(search || filter !== 'all' || quick !== 'none' || rarityFilter !== 'any') && <button className="spd-btn" onClick={() => { setSearch(''); setFilter('all'); setQuick('none'); setRarityFilter('any'); }}>Clear filters</button>}</div>
              ) : view === 'list' && !upgradeMode ? (
                <ul className="spd-inv-list" role="listbox" aria-label="Backpack items">
                  {groups.map(({ item: it, count }) => {
                    const v = verdictOf(it);
                    return (
                      <li key={it.id} role="option" aria-selected={selected?.id === it.id}>
                        <button
                          className={`spd-inv-row ${selected?.id === it.id ? 'selected' : ''} ${it.cursed && it.cursedKnown ? 'spd-cursed' : ''}`}
                          style={rarityStyle(it)}
                          onClick={() => pick(it.id)}
                          onDoubleClick={() => handlePrimaryAction(it, false)}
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
                            {it.locked && <span title="Locked" aria-label="Locked">🔒</span>}
                            {it.favorite && <span title="Favourite" aria-label="Favourite">★</span>}
                            <VerdictTag verdict={it.junk && v !== 'junk' ? 'junk' : v} compact />
                            <span className="spd-row-val">{stackValue(it)}g</span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="spd-inv-grid">
                  {groups.map(({ item: it, count }) => {
                    const dispColor = engine.getItemDisplayColor(it);
                    const eligible = isEligibleForScroll(it);
                    const displayName = engine.getDisplayName(it);
                    const v = it.junk ? 'junk' : verdictOf(it);
                    const r = rarityOf(it);
                    return (
                      <button
                        key={it.id}
                        aria-pressed={selected?.id === it.id}
                        disabled={Boolean(upgradeMode && !eligible)}
                        aria-label={`${displayName}${count > 1 ? `, ${count} identical` : ''}${r ? `, ${RARITY_DEFS[r].name}` : ''}${v !== 'none' ? `, ${VERDICT_META[v].label}` : ''}`}
                        title={`${displayName} — ${coarse ? 'Double-tap' : 'Double-click'} to ${getPrimaryActionMeta(it, false).label}`}
                        style={rarityStyle(it)}
                        className={`spd-item-card ${r ? `spd-has-rar spd-rar-card-${r}` : ''} ${selected?.id === it.id ? 'selected' : ''} ${
                          upgradeMode ? (eligible ? 'spd-target-eligible' : 'spd-target-dim') : ''
                        } ${it.cursed && it.cursedKnown ? 'spd-cursed' : ''} ${v === 'junk' ? 'spd-card-junk' : ''}`}
                        onClick={() => {
                          if (upgradeMode) handleApplyScroll(it);
                          else pick(it.id);
                        }}
                        onDoubleClick={() => {
                          if (upgradeMode) return;
                          handlePrimaryAction(it, false);
                        }}
                      >
                        <div className="spd-card-visual" style={{ '--item-col': dispColor } as React.CSSProperties}>
                          <ItemIcon item={it} displayColor={dispColor} size={34} />
                          {renderBadges(it, count)}
                        </div>
                        <div className="spd-card-name">
                          {r && <span className="spd-card-rar" aria-hidden="true">{RARITY_DEFS[r].glyph}</span>}
                          {displayName}
                        </div>
                        {v !== 'none' && (
                          <span className={`spd-card-verdict spd-verdict-${VERDICT_META[v].tone}`} aria-hidden="true" title={VERDICT_META[v].label}>
                            {VERDICT_META[v].glyph}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: details (side panel on wide screens, dismissible bottom sheet on phones) */}
          <div className={`spd-inv-right ${sheetOpen ? 'spd-sheet-open' : 'spd-sheet-closed'}`}>
            {selected ? (
              <div className="spd-inspector" style={rarityStyle(selected)}>
                <button className="spd-btn spd-sheet-close" onClick={() => setSheetOpen(false)} aria-label="Close item details">▾ Close</button>
                <div className="spd-inspector-head">
                  <div
                    className="spd-inspector-icon"
                    style={{ borderColor: rarityOf(selected) ? RARITY_DEFS[rarityOf(selected)!].color : engine.getItemDisplayColor(selected) }}
                  >
                    <ItemIcon item={selected} displayColor={engine.getItemDisplayColor(selected)} size={48} />
                  </div>
                  <div className="spd-inspector-title">
                    <h4 className="spd-rar-name">{engine.getDisplayName(selected)}</h4>
                    {selected.title && known(selected) && <div className="spd-hint-line">{selected.name}</div>}
                    <div className="spd-inspector-meta">
                      <RarityTag item={selected} />
                      <span className="spd-cat-chip">{getCategoryDisplayLabel(selected)}</span>
                      {isEquipped && <span className="spd-cat-chip spd-chip-eq">Equipped</span>}
                      {selected.quantity > 1 && <span className="spd-cat-chip">×{selected.quantity}</span>}
                      {selectedGroup && selectedGroup.count > 1 && <span className="spd-cat-chip">{selectedGroup.count} identical</span>}
                      {getQuickslotNumber(selected.id) !== null && <span className="spd-cat-chip">Quickslot {getQuickslotNumber(selected.id)}</span>}
                      <span className="spd-hint-line" style={{ marginLeft: 'auto' }}><UiIcon name="gold" size={14} /> {stackValue(selected)}g</span>
                    </div>
                  </div>
                </div>

                {selectedEval && selectedEval.verdict !== 'none' && (
                  <div className={`spd-verdict-box spd-verdict-${VERDICT_META[selected.junk && selectedEval.verdict !== 'junk' ? 'junk' : selectedEval.verdict].tone}`}>
                    <VerdictTag verdict={selected.junk && selectedEval.verdict !== 'junk' ? 'junk' : selectedEval.verdict} />
                    {selected.junk && selectedEval.verdict !== 'junk' && <span className="spd-hint-line"> (you marked it)</span>}
                    {selectedEval.reasons.length > 0 && <p>{selectedEval.reasons.join(' ')}</p>}
                  </div>
                )}

                {/* Status / special property chips */}
                {(selected.enchant || selected.glyph || selected.hasSeal || getArmorTrait(selected) || weaponTrait(selected) || selected.edges?.length || (selected.cursed && selected.cursedKnown) || !engine.isItemIdentified(selected)) && (
                  <div className="spd-prop-chips">
                    {weaponTrait(selected) && (
                      <span className="spd-prop-chip" title={weaponTrait(selected)!.text}>
                        {weaponTrait(selected)!.icon} {weaponTrait(selected)!.name}: {weaponTrait(selected)!.text}
                      </span>
                    )}
                    {(selected.edges ?? []).map((eid) => {
                      const ed = EDGE_BY_ID.get(eid);
                      return ed ? (
                        <span key={eid} className="spd-prop-chip spd-prop-ench" title={ed.text}>
                          {ed.icon} {ed.name}: {ed.text}
                        </span>
                      ) : null;
                    })}
                    {getArmorTrait(selected) && (
                      <span className="spd-prop-chip" title={ARMOR_TRAIT_INFO[getArmorTrait(selected)!].text}>
                        {ARMOR_TRAIT_INFO[getArmorTrait(selected)!].icon} {ARMOR_TRAIT_INFO[getArmorTrait(selected)!].label}: {ARMOR_TRAIT_INFO[getArmorTrait(selected)!].text}
                      </span>
                    )}
                    {selected.enchant && known(selected) && <span className="spd-prop-chip spd-prop-ench spd-prop-name">✦ {selected.enchant}{ENCHANT_TEXT[selected.enchant] ? `: ${ENCHANT_TEXT[selected.enchant]}` : ''}</span>}
                    {selected.glyph && known(selected) && <span className="spd-prop-chip spd-prop-ench spd-prop-name">✦ {selected.glyph}{ENCHANT_TEXT[selected.glyph] ? `: ${ENCHANT_TEXT[selected.glyph]}` : ''}</span>}
                    {selected.hasSeal && <span className="spd-prop-chip spd-prop-seal"><UiIcon name="shield" size={13} /> Aegis Sigil</span>}
                    {selected.cursed && selected.cursedKnown && <span className="spd-prop-chip spd-prop-curse"><UiIcon name="skull" size={13} /> Cursed</span>}
                    {!engine.isItemIdentified(selected) && <span className="spd-prop-chip spd-prop-unid">? Unidentified</span>}
                  </div>
                )}

                <AffixList item={selected} known={known(selected)} hero={hero} floor={engine.getFloor()} />

                {isEquipped ? renderWornStats(selected) : selectedEval && selectedEval.deltas.length > 0 ? (
                  <ComparisonTable ev={selectedEval} wornName={wornFor(selected) ? engine.getDisplayName(wornFor(selected)!) : undefined} />
                ) : (
                  renderChargeBox(selected)
                )}
                {!isEquipped && selected.category === 'weapon' && (() => {
                  const speed = weaponSpeedPreview(hero, selected, engine.getVisibleEnemies());
                  return (
                    <p className="spd-hint-line">
                      Attack time {speed.candidate.toFixed(2)} vs {speed.current.toFixed(2)} worn (lower is faster).
                      {!onCoopCommand && speed.hasAdjacentEnemy && (speed.mayActTwice ? ' A nearby foe may act twice between attacks, depending on its timing.' : ' Nearby foes cannot attack twice between these attacks at their current speed.')}
                    </p>
                  );
                })()}

                {!isEquipped && (() => {
                  // unidentified gear is judged as +0, like the comparison above
                  const rows = gearTrial(hero, known(selected) ? selected : { ...selected, level: 0 });
                  return rows.length > 0 && (
                    <details className="spd-trial" data-testid="gear-trial">
                      <summary>Try it out (takes no time)</summary>
                      <table>
                        <thead><tr><th scope="col">In your hands</th><th scope="col">Now</th><th scope="col">With this</th></tr></thead>
                        <tbody>{rows.map((r) => <tr key={r.label}><th scope="row">{r.label}</th><td>{r.now}</td><td className={r.better ? 'is-better' : 'is-worse'}>{r.better ? '▲' : '▼'} {r.then}</td></tr>)}</tbody>
                      </table>
                    </details>
                  );
                })()}
                {known(selected) && isEligibleGear(selected) && (upgradeMode?.kind === 'upgrade' || hero.inventory.some((i) => i.templateId === 'scroll_upgrade')) && (
                  <p className="spd-hint-line" data-testid="upgrade-preview">One upgrade: {upgradePreview(hero, selected).join(' · ')}</p>
                )}

                <p className="spd-inspector-desc">
                  {engine.isItemIdentified(selected)
                    ? selected.description
                    : 'Unidentified item. Use it or read a Scroll of Identify to uncover its true effect.'}
                </p>
                {classReading(selected.templateId, hero.heroClass) && (
                  <p className="spd-hint-line" data-testid="class-reading"><em>As a {HERO_CLASS_DEFS[hero.heroClass].name}, you notice: {classReading(selected.templateId, hero.heroClass)}</em></p>
                )}
                {pouchSection(selected) && (
                  <p className="spd-hint-line spd-pouch-note">
                    {selected.category === 'key' ? keyStatusText(selected, engine.state.currentDepth) + ' ' : ''}
                    Rides in your belt pouch: no backpack slot, and always picked up.
                  </p>
                )}

                {/* Active Build Synergies (#2580 item 3) */}
                {(() => {
                  const syns = getActiveSynergiesForItem(hero, selected);
                  if (syns.length === 0) return null;
                  return (
                    <div className="spd-synergy-box">
                      {syns.map((s) => (
                        <div key={s.id} className="spd-synergy-pill">
                          <strong>{s.icon} Synergy: {s.name}</strong>
                          <span>{s.desc}</span>
                        </div>
                      ))}
                    </div>
                  );
                })()}

                {/* Partial Identification Clue & Guess Notes (#2579 item 5) */}
                {!engine.isItemIdentified(selected) && (
                  <div className="spd-id-note-box">
                    {engine.getPartialClue(selected.templateId) && (
                      <div className="spd-partial-clue">
                        <UiIcon name="search" size={14} /> Clue: {engine.getPartialClue(selected.templateId)}
                      </div>
                    )}
                    <label className="spd-hint-line" style={{ display: 'block', marginBottom: 4 }}>
                      <UiIcon name="journal" size={14} /> Your Guess Note (shared across matching items):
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
                  <div className="spd-inspector-actions">
                    {/* Primary CTA */}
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

                    {/* Full pack: swap this for what is on the floor */}
                    {!isEquipped && swapTarget && (
                      <div className="spd-swap-row">
                        <button className="spd-btn" disabled={Boolean(selected.locked)} onClick={() => swapWith(selected.id, 'drop')}>
                          ⇄ Swap for {engine.getDisplayName(swapTarget)}
                        </button>
                        {!salvageRefusal(selected) && (
                          <button className="spd-btn" onClick={() => swapWith(selected.id, 'salvage')}>
                            ⇄ Swap, salvage this (+{salvageValue(selected)}g)
                          </button>
                        )}
                      </div>
                    )}

                    {/* Secondary actions */}
                    <div className="spd-secondary-actions">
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
                      {!isEquipped && (
                        <button
                          className="spd-btn spd-btn-ghost-danger"
                          disabled={Boolean(selected.locked)}
                          title={selected.locked ? 'Locked: unlock it to drop it.' : undefined}
                          onClick={() => {
                            if (onCoopCommand) onCoopCommand({ type: 'drop_item', itemId: selected.id });
                            else {
                              engine.dropItem(selected.id);
                              onRefresh();
                            }
                            setSelectedId(null);
                          }}
                        >
                          <UiIcon name="trash" size={14} /> Drop
                        </button>
                      )}
                      {!isEquipped && selected.stackable && selected.category !== 'key' && !selected.locked && (
                        <button
                          className="spd-btn"
                          title="Leave it here and mark the spot on your map, to come back for"
                          onClick={() => {
                            run({ type: 'drop_item', itemId: selected.id, cache: true }, () => engine.dropItem(selected.id, true));
                            setSelectedId(null);
                          }}
                        >
                          Stash here
                        </button>
                      )}
                      {!isEquipped && !salvageRefusal(selected) && (
                        confirmSalvage === selected.id ? (
                          <button className="spd-btn spd-btn-ghost-danger" onClick={() => salvage(selectedGroup && selectedGroup.count > 1 ? [selected.id] : [selected.id])}>
                            ♻ Confirm salvage (+{salvageValue(selected)}g{salvageMats(selected)})
                          </button>
                        ) : (
                          <button className="spd-btn" onClick={() => setConfirmSalvage(selected.id)} title="Break it down for 40% of its sale price. Works anywhere.">
                            ♻ Salvage
                          </button>
                        )
                      )}
                    </div>

                    {!isEquipped && confirmSalvage === selected.id && !salvageRefusal(selected) && <SalvageCompare item={selected} hero={hero} merchant={engine.getFloor().merchant?.kind} coop={Boolean(onCoopCommand)} />}
                    {/* Marks: lock, favourite, junk */}
                    {hasRarity(selected) || !selected.stackable ? (
                      <div className="spd-mark-row" role="group" aria-label="Marks">
                        <button className={`spd-chip-btn ${selected.locked ? 'active' : ''}`} aria-pressed={Boolean(selected.locked)} onClick={() => toggleMark(selected, 'locked')} title="Locked items are never sold, dropped or salvaged.">
                          🔒 {selected.locked ? 'Locked' : 'Lock'}
                        </button>
                        <button className={`spd-chip-btn ${selected.favorite ? 'active' : ''}`} aria-pressed={Boolean(selected.favorite)} onClick={() => toggleMark(selected, 'favorite')} title="Favourites sort first and are kept out of bulk sales.">
                          ★ {selected.favorite ? 'Favourite' : 'Favourite?'}
                        </button>
                        {!isEquipped && (
                          <button className={`spd-chip-btn ${selected.junk ? 'active' : ''}`} aria-pressed={Boolean(selected.junk)} disabled={Boolean(selected.locked)} onClick={() => toggleMark(selected, 'junk')} title="Junk is offered by the merchant's Sell all junk.">
                            🗑 {selected.junk ? 'Marked junk' : 'Mark junk'}
                          </button>
                        )}
                      </div>
                    ) : null}

                    {/* Quickslot Pin Bar (Slots 1-4) for usable items, weapons & Rune Rod */}
                    {((!isEquipped && selected.category !== 'armor' && selected.category !== 'ring' && selected.category !== 'key') ||
                      selected.templateId === 'mages_staff') && (
                      <div className="spd-qs-pin-bar">
                        <span className="spd-hint-line">Quickslot Hotkey:</span>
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
        <p style={{ margin: 0, fontSize: 'var(--spd-fs-lg)', color: '#d6d3d1' }}>{meta.desc}</p>
        <div className="spd-inspect-box" style={{ width: '100%', textAlign: 'left', borderColor: meta.color }}>
          <div style={{ fontSize: 'var(--spd-fs-lg)', marginBottom: 4 }}>
            <strong style={{ color: '#fca5a5' }}>Offering:</strong> {shrine.kind === 'blood' ? `${hpCost} HP (25% Max HP)` : shrine.kind === 'greed' ? `${small}g (you carry ${hero.gold}g)` : meta.costLabel}
          </div>
          <div style={{ fontSize: 'var(--spd-fs-lg)' }}>
            <strong style={{ color: '#86efac' }}>Blessing / Outcome:</strong> {meta.rewardLabel}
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
              👑 {hero.gold < grand ? `Grand offering: ${grand}g` : `Grand offering · ${grand}g`}
            </button>
          )}
          <button className="spd-btn" onClick={onClose}>Leave Shrine</button>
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
            {bargain.icon} {bargain.name} <span style={{ fontSize: 'var(--spd-fs-md)', color: '#a8a29e' }}>(optional)</span>
          </h3>
          <button className="spd-btn" onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>
        <p style={{ margin: 0, fontSize: 'var(--spd-fs-lg)', color: '#d6d3d1' }}>{bargain.desc}</p>
        <div className="spd-inspect-box" style={{ width: '100%', textAlign: 'left', borderColor: '#ef4444' }}>
          <div style={{ fontSize: 'var(--spd-fs-lg)', marginBottom: 4 }}>
            <strong style={{ color: '#fca5a5' }}>Risk:</strong> {bargain.risk}
          </div>
          {champion && (
            <div style={{ fontSize: 'var(--spd-fs-lg)', color: '#e7e5e4' }}>
              <div>
                <UiIcon name="sword" size={14} /> <strong>{champion.name}</strong>: {champion.hp} HP, hits for {champion.minDmg}-{champion.maxDmg}
              </div>
              <div><UiIcon name="spark" size={14} /> {champion.tell}</div>
              <div style={{ color: hero.hp < champion.hp ? '#fca5a5' : '#86efac' }}>
                <UiIcon name="heart" size={14} /> You: {hero.hp}/{hero.maxHp} HP
              </div>
            </div>
          )}
        </div>
        <div className="spd-inspect-box" style={{ width: '100%', textAlign: 'left', borderColor: '#22c55e' }}>
          <div style={{ fontSize: 'var(--spd-fs-lg)', marginBottom: 4 }}>
            <strong style={{ color: '#86efac' }}>Reward:</strong> {bargain.reward}
          </div>
          {rewardItem && (
            <div style={{ fontSize: 'var(--spd-fs-lg)', color: '#e7e5e4' }}>
              <div>
                <UiIcon name="crown" size={14} /> <strong>{engine.getDisplayName(rewardItem)}</strong>: {statLine(rewardItem)}
              </div>
              <div style={{ color: '#a8a29e' }}>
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
  const def = HERO_CLASS_DEFS[h.heroClass];
  const activeSub = def.subclasses.find((s) => s.id === h.subclass);

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3>{def.icon} {def.name}{activeSub ? ` (${activeSub.name})` : ''} — Level {h.level}</h3>
          <button className="spd-btn" onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>
        <div className="spd-stats-row" style={{ fontSize: 'var(--spd-fs-lg)', marginBottom: 12 }}>
          <span><UiIcon name="heart" size={14} /> HP: {h.hp}/{h.maxHp}</span>
              <span><UiIcon name="shield" size={14} /> Shield: {h.shield}/{h.maxShield}</span>
          <span><UiIcon name="strength" size={14} /> Strength: {h.strength}</span>
          <span><UiIcon name="target" size={14} /> Accuracy: {h.attackSkill}</span>
          <span>💨 Evasion: {h.defenseSkill}</span>
              <span><UiIcon name="skull" size={14} /> Kills: {h.kills}</span>
        </div>

        {/* Subclass Selection (unlocked at Level 3+) */}
        <h4 style={{ margin: '8px 0', color: '#f6e4bc' }}>
          Subclass {h.subclass !== 'none' ? `— ${activeSub?.name}` : h.level >= 3 ? '(Ready to Choose!)' : '(Unlocks at Level 3)'}
        </h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
          {def.subclasses.map((sub) => (
            <div key={sub.id} className="spd-inspect-box" style={{ marginTop: 0, borderColor: h.subclass === sub.id ? '#facc15' : undefined }}>
              <strong>{sub.name}</strong>
              <div className="spd-hint-line" style={{ margin: '4px 0 8px' }}>{sub.desc}</div>
              {h.subclass === 'none' && (
                <button
                  className="spd-btn spd-btn-accent"
                  disabled={h.level < 3}
                  onClick={() => {
                    if (onCoopCommand) onCoopCommand({ type: 'choose_subclass', subclassId: sub.id });
                    else {
                      engine.chooseSubclass(sub.id);
                      onRefresh();
                    }
                  }}
                >
                  Choose {sub.name}
                </button>
              )}
            </div>
          ))}
        </div>

        <h4 style={{ margin: '8px 0', color: '#f6e4bc' }}>
          Relics ({(h.runRelics ?? []).length}/{relicSlots(h)})
        </h4>
        {(h.runRelics ?? []).length === 0 ? (
          <p className="spd-hint-line" style={{ margin: '0 0 8px' }}>Each boss you defeat offers a choice of three relics. Each one helps and costs.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 8 }} data-testid="hero-relics">
            {(h.runRelics ?? []).map((rid) => {
              const r = RELIC_BY_ID.get(rid);
              return r ? (
                <div key={rid} className="spd-path-card">
                  <strong>{r.icon} {r.name}</strong>
                  <div className="spd-hint-line">➕ {r.up}</div>
                  <div className="spd-hint-line">➖ {r.down}</div>
                </div>
              ) : null;
            })}
          </div>
        )}

        <h4 style={{ margin: '8px 0', color: '#f6e4bc' }}>
          Talent paths ({h.talentPoints} point{h.talentPoints === 1 ? '' : 's'} available)
        </h4>
        <p className="spd-hint-line" style={{ margin: '0 0 8px' }}>
          Each path opens tier by tier: one rank in a tier unlocks the next. Keystones come at levels 6 and 12: pick one of two.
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
                    <span className="spd-path-tier">{tierLabel}</span> {name} {max > 1 ? `(${rank}/${max})` : owned ? '✓' : ''}
                  </strong>
                  <div className="spd-hint-line">{desc}</div>
                  {!open && !owned && lockNote && <div className="spd-hint-line spd-path-lock">🔒 {lockNote}</div>}
                </div>
                {rank < max && (
                  <button className="spd-btn spd-btn-accent" disabled={h.talentPoints <= 0 || !open} onClick={() => learn(tid)}>
                    Learn
                  </button>
                )}
              </div>
            );
          };
          const paths = CLASS_PATHS[h.heroClass] ?? [];
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {paths.map((p) => {
                const t1 = def.talents.find((t) => t.id === p.tiers[0]);
                return (
                  <div key={p.id} className="spd-path-card">
                    <div className="spd-path-head">
                      <strong>{p.name}</strong> <span className="spd-hint-line">{p.blurb}</span>
                    </div>
                    {row(p.tiers[0], t1?.name ?? p.tiers[0], t1?.desc ?? '', 'I', '')}
                    {row(p.tiers[1].id, p.tiers[1].name, p.tiers[1].desc, 'II', `Needs a rank of ${t1?.name ?? 'tier I'}`)}
                    {row(p.tiers[2].id, p.tiers[2].name, p.tiers[2].desc, 'III', `Needs ${p.tiers[1].name}`)}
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
            <p style={{ fontSize: 'var(--spd-fs-lg)', color: '#86efac' }}>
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
    <div className="spd-inspect-box" style={{ marginTop: 10 }} data-testid="hearth-panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <strong style={{ fontSize: 'var(--spd-fs-lg)' }}>🔥 The Hearth</strong>
        <span style={{ color: '#fb923c', fontWeight: 700 }}>{save.embers} embers</span>
        <button className="spd-btn" aria-expanded={open} onClick={() => setOpen((o) => !o)} data-testid="hearth-toggle">
          {open ? 'Close' : 'Unlocks & trophies'}
        </button>
      </div>
      <div className="spd-hint-line">Runs earn embers. Unlocks add new options to find; they never make the hero stronger. Daily and typed-in seeds use the base pools.</div>
      {kitOwned && (
        <label style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 6, cursor: 'pointer' }}>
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
        <div className="spd-inv-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', marginTop: 8 }}>
          {HEARTH_UNLOCKS.map((u) => {
            const owned = save.unlocked.includes(u.id);
            return (
              <button
                key={u.id}
                className={`spd-item-tile ${owned ? 'selected' : ''}`}
                data-unlock={u.id}
                disabled={owned || !canBuy(save, u.id)}
                onClick={() => update(buyUnlock(save, u.id))}
              >
                <strong>{u.icon} {u.name}</strong>
                <span className="spd-hint-line">{u.desc}</span>
                <span style={{ color: owned ? '#86efac' : '#fb923c', fontWeight: 700 }}>{owned ? '✓ Unlocked' : `🔥 ${u.cost}`}</span>
              </button>
            );
          })}
        </div>
      )}
      {open && <HearthHonours save={save} />}
    </div>
  );
};

/** " · 2 scrap, 1 dust" for a salvage button; empty when the item gives neither. */
function salvageMats(item: Item): string {
  const { scrap, arcaneDust } = salvageMaterialYield(item);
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
  practice?: number;
  scenario?: 'one_ember';
}

export const HeroSelectModal: React.FC<{
  current: HeroClass;
  challenges?: ChallengeId[];
  difficulty?: 'normal' | 'hard';
  ascensionLevel?: number;
  maxDepth?: number;
  achievements?: string[];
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
  onSelect,
  onStartDaily,
  onStartWeekly,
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
  const [mysteryOn, setMysteryOn] = useState(false);
  const [trial, setTrial] = useState<RunTrial>({});
  const trialOn = trial.practice !== undefined || Boolean(trial.scenario);
  const deepestReached = loadExpeditionJournal().deepestReached;
  const practiceNow = bossPractice(trial.practice);
  const [seedText, setSeedText] = useState('');
  const maxUnlockedAsc = loadUnlockedAscension();
  const expeditionDone = hasCompletedFullExpedition();
  const dailyDate = getDailyDateKey();
  const dailyScores = loadDailyScores(dailyDate);
  const unlockedMeta = META_UNLOCKS.filter((m) => achievements.includes(m.requiresAchievement));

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
    if (trialOn) onSelect(trial.scenario ? ONE_EMBER.heroClass : picked, [], selectedDiff, 0, 25, false, false, normalizeSeed(seedText) || undefined, trial);
    else onSelect(picked, selectedChallenges, selectedDiff, selectedAsc, rushOn ? 25 : selectedDepth, heroicNow, rushOn, normalizeSeed(seedText) || undefined, mysteryOn ? { mysteryConsumables: true } : {});
    onClose();
  };
  const summary = trialOn ? (practiceNow ? `Practice · ${practiceBossName(practiceNow)}` : ONE_EMBER.title) : [
    rushOn ? 'Boss Rush' : selectedDepth === 5 ? 'Quick run' : selectedDepth === 10 ? 'Short run' : selectedDepth === 15 ? 'Medium run' : 'Full descent',
    `${selectedDiff === 'hard' ? 'Hard' : 'Normal'}${selectedAsc > 0 ? ` A${selectedAsc}` : ''}`,
    heroicNow ? 'Heroic' : '',
    mysteryOn ? 'Unlabelled' : '',
    bonusPct > 0 ? `+${bonusPct}% score` : '',
    normalizeSeed(seedText) ? `seed ${normalizeSeed(seedText)}` : '',
  ].filter(Boolean).join(' · ');

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal spd-hero-select" role="dialog" aria-label="Choose your hero" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3><UiIcon name="shield" size={20} /> {classOnly ? 'Switch Hero Class' : 'New Run'}</h3>
          <button className="spd-btn" onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>

        {/* 1. Class: a tap selects (it used to start the run at once, before the options below could be set) */}
        <div className="spd-hs-step">1 · Hero</div>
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
                <strong>
                  {c.icon} {heroicOn && won ? `Heroic ${c.name}` : c.name}
                  {won && <span title={heroicWon ? 'Won as Heroic too' : 'Won a run with this class'}> {heroicWon ? '🏆' : '🏅'}</span>}
                </strong>
                <span className="spd-hint-line">{heroicOn && !won ? '🔒 Win a run with this class to unlock Heroic' : c.tagline}</span>
              </button>
            );
          })}
        </div>

        {!classOnly && <HearthPanel picked={picked} />}

        {!classOnly && (
          <>
            {/* 2. Run: length (or Boss Rush) and difficulty side by side */}
            <div className="spd-hs-step">2 · Run</div>
            <div className="spd-hs-run">
              <div className="spd-inspect-box">
                <strong style={{ fontSize: 'var(--spd-fs-lg)' }}>⏱️ Length</strong>
                <div className="spd-hs-seg">
                  <button className={`spd-btn ${!rushOn && !trialOn && selectedDepth === 5 ? 'spd-btn-accent' : ''}`} aria-pressed={!rushOn && !trialOn && selectedDepth === 5} onClick={() => { setTrial({}); setRushOn(false); setSelectedDepth(5); }}>
                    Quick · 5F
                  </button>
                  <button className={`spd-btn ${!rushOn && !trialOn && selectedDepth === 10 ? 'spd-btn-accent' : ''}`} aria-pressed={!rushOn && !trialOn && selectedDepth === 10} onClick={() => { setTrial({}); setRushOn(false); setSelectedDepth(10); }}>
                    <UiIcon name="bolt" size={14} /> Short · 10F
                  </button>
                  <button className={`spd-btn ${!rushOn && !trialOn && selectedDepth === 15 ? 'spd-btn-accent' : ''}`} aria-pressed={!rushOn && !trialOn && selectedDepth === 15} onClick={() => { setTrial({}); setRushOn(false); setSelectedDepth(15); }}>
                    🌗 Medium · 15F
                  </button>
                  <button className={`spd-btn ${!rushOn && !trialOn && selectedDepth === 25 ? 'spd-btn-accent' : ''}`} aria-pressed={!rushOn && !trialOn && selectedDepth === 25} onClick={() => { setTrial({}); setRushOn(false); setSelectedDepth(25); }}>
                    {expeditionDone ? '🏔️ Full · 25F' : '🏔️ Full Descent'}
                  </button>
                  <button className={`spd-btn ${rushOn ? 'spd-btn-accent' : ''}`} aria-pressed={rushOn} onClick={() => { setTrial({}); setRushOn(true); }}>
                    <UiIcon name="sword" size={14} /> Boss Rush
                  </button>
                </div>
                <div className="spd-hint-line">
                  {rushOn
                    ? (expeditionDone
                      ? 'The five bosses back to back, picking 1 of 3 items before each (~10–15 min).'
                      : 'Consecutive guardians, picking 1 of 3 items before each (~10–15 min).')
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
                <details className="spd-hs-trials" open={trialOn || undefined}>
                  <summary>Practice and scenarios</summary>
                  <div className="spd-hs-seg" role="group" aria-label="Boss practice">
                    {BOSS_PRACTICE.map((p) => {
                      const open = practiceUnlocked(deepestReached, p.stage);
                      const on = trial.practice === p.stage;
                      return (
                        <button key={p.stage} className={`spd-btn spd-btn-sm ${on ? 'spd-btn-accent' : ''}`} aria-pressed={on} disabled={!open} title={open ? undefined : 'Reach this guardian in a run to practise it'} onClick={() => { setRushOn(false); setTrial(on ? {} : { practice: p.stage }); }}>
                          {open ? practiceBossName(p) : '🔒 Unmet guardian'}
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
                </details>
              </div>
              <div className="spd-inspect-box">
                <strong style={{ fontSize: 'var(--spd-fs-lg)' }}>🏔️ Difficulty</strong>
                <div className="spd-hs-seg">
                  <button className={`spd-btn ${selectedDiff === 'normal' ? 'spd-btn-accent' : ''}`} aria-pressed={selectedDiff === 'normal'} onClick={() => setSelectedDiff('normal')}>
                    Normal
                  </button>
                  <button className={`spd-btn ${selectedDiff === 'hard' ? 'spd-btn-accent' : ''}`} aria-pressed={selectedDiff === 'hard'} onClick={() => setSelectedDiff('hard')}>
                    Hard
                  </button>
                </div>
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
                        {locked ? `🔒A${a.level}` : `A${a.level}`}
                      </button>
                    );
                  })}
                </div>
                <div className="spd-hint-line">
                  <strong>{ascDef.name}</strong>: {ascDef.rule} (score ×{ascDef.scoreMult.toFixed(2)})
                </div>
              </div>
            </div>

            {/* 3. Extras, folded away: heroic, seed, challenges, meta unlocks */}
            <details className="spd-hs-more">
              <summary>
                3 · Extras <span className="spd-hint-line">Heroic, seed, challenges{bonusPct > 0 ? ` · +${bonusPct}% score` : ''}</span>
              </summary>
              <label className="spd-hint-line" style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
                <input type="checkbox" checked={heroicOn} disabled={classWins.length === 0} onChange={(e) => setHeroicOn(e.target.checked)} />
                <UiIcon name="sword" size={14} /> Heroic: 3/4 max HP and no starting potions, for ×1.5 score.{' '}
                {classWins.length === 0 ? 'Unlock it by winning a run; each class earns its own 🏅.' : 'Only classes with a 🏅 can go Heroic.'}
              </label>
              <label className="spd-hint-line" style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
                <input type="checkbox" checked={mysteryOn} onChange={(e) => setMysteryOn(e.target.checked)} />
                ❓ Unlabelled potions and scrolls: learn what each one does by using it.
              </label>
              <label className="spd-hint-line" style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                🌱 Seed
                <input
                  type="text"
                  value={seedText}
                  onChange={(e) => setSeedText(e.target.value)}
                  placeholder="Random"
                  maxLength={24}
                  autoCapitalize="characters"
                  spellCheck={false}
                  aria-label="Custom seed; leave blank for a random dungeon"
                  style={{ minWidth: 140, minHeight: 32, padding: '4px 8px', background: '#171514', color: '#f5f5f4', border: '1px solid #443d35', borderRadius: 6 }}
                />
                <span>Same seed, same dungeon. Custom seeds skip meta perks.</span>
              </label>
              <div className="spd-inspect-box" style={{ marginTop: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <strong style={{ fontSize: 'var(--spd-fs-lg)' }}>🔥 Omens (challenge modifiers)</strong>
                  <span style={{ fontSize: 'var(--spd-fs-sm)', color: '#facc15', fontWeight: 700 }}>
                    {bonusPct > 0 ? `+${bonusPct}% score · +${Math.round(selectedChallenges.length * OMEN_EMBER_SHARE * 100)}% embers` : 'Standard Run'}
                  </span>
                </div>
                <div className="spd-hs-challenges">
                  {CHALLENGE_DEFS.map((ch) => {
                    const clash = selectedChallenges.includes(ch.id) ? null : challengeConflict(selectedChallenges, ch.id);
                    return (
                      <label key={ch.id} title={clash?.why} style={{ display: 'flex', gap: 6, alignItems: 'flex-start', fontSize: 'var(--spd-fs-md)', cursor: clash ? 'not-allowed' : 'pointer', opacity: clash ? 0.5 : 1 }}>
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
              <div className="spd-inspect-box" style={{ marginTop: 10 }}>
                <strong style={{ fontSize: 'var(--spd-fs-lg)', color: '#fde68a' }}>
                  🏅 Meta Unlocks ({unlockedMeta.length}/{META_UNLOCKS.length})
                </strong>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                  {META_UNLOCKS.map((m) => {
                    const ok = achievements.includes(m.requiresAchievement);
                    return (
                      <span
                        key={m.id}
                        title={`${m.desc} (Requires: ${m.requiresAchievement})`}
                        style={{
                          fontSize: 'var(--spd-fs-sm)',
                          padding: '2px 7px',
                          borderRadius: 5,
                          border: `1px solid ${ok ? '#facc15' : '#44403c'}`,
                          background: ok ? 'rgba(113, 63, 18, 0.35)' : 'rgba(28, 25, 23, 0.5)',
                          color: ok ? '#fef08a' : '#78716c',
                        }}
                      >
                        {m.icon} {m.name} {ok ? '✓' : '🔒'}
                      </span>
                    );
                  })}
                </div>
              </div>
            </details>
          </>
        )}

        {/* Start bar: always in view at the bottom, says exactly what will start */}
        <div className="spd-hs-footer">
          <div className="spd-hs-summary">
            <b>{trial.scenario ? HERO_CLASS_DEFS[ONE_EMBER.heroClass].icon : pickedDef.icon} {trial.scenario ? HERO_CLASS_DEFS[ONE_EMBER.heroClass].name : heroicNow && !trialOn ? `Heroic ${pickedDef.name}` : pickedDef.name}</b>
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
                📅 Daily
              </button>
            )}
            {!classOnly && onStartWeekly && (
              <button
                className="spd-btn"
                title="Weekly Expedition: one shared seed all week, normal difficulty, no Hearth unlocks; verified board"
                onClick={() => {
                  onStartWeekly(picked);
                  onClose();
                }}
              >
                🗓️ Weekly
              </button>
            )}
            <button className="spd-btn spd-btn-accent" data-testid="start-run" onClick={start} autoFocus>
              {classOnly ? `Switch to ${pickedDef.name}` : '▶ Start Run'}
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
  history: RunRecord[];
  /** Start a new run on a past run's seed (#2589 item 10). */
  onReplaySeed?: (seed: string, heroClass?: string, setup?: SeedBookmark) => void;
  achievements: string[];
  onClose: () => void;
}> = ({ engine, history, achievements, onClose, onReplaySeed, openInscriptions = false }) => {
  const [tab, setTab] = useState<'bestiary' | 'relics' | 'identified' | 'lore' | 'daily' | 'achievements' | 'history' | 'stats'>('bestiary');
  const [showInscriptions, setShowInscriptions] = useState(openInscriptions);
  const [bestiaryQuery, setBestiaryQuery] = useState('');
  const [runOutcome, setRunOutcome] = useState<'all' | 'victory' | 'dead'>('all');
  const [runSort, setRunSort] = useState<'date' | 'score' | 'depth' | 'turns' | 'kills'>('date');
  const [compareIds, setCompareIds] = useState<string[]>([]);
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
  const [copied, setCopied] = useState<string | null>(null);
  const collectedLore = loadCollectedLore();
  const dailyDate = getDailyDateKey();
  const dailyScores = loadDailyScores(dailyDate);
  const expeditionDone = hasCompletedFullExpedition();
  const expeditionJournal = loadExpeditionJournal();
  const found = journal.filter((id) => JOURNAL_ENTRIES.some((e) => e.id === id)).length + collectedLore.length;
  const sections: { id: typeof tab; label: string; count?: string | number; icon?: React.ReactNode }[] = [
    { id: 'bestiary', label: 'Codex', count: `${seenFoes + inscriptions.length}/${foeCount + INSCRIPTIONS.length}` },
    { id: 'relics', label: 'Relics', count: `${codex.legendaries.length}/${LEGENDARIES.length}`, icon: '★' },
    { id: 'lore', label: 'World', count: `${found}`, icon: <UiIcon name="journal" size={14} /> },
    { id: 'daily', label: 'Daily', count: dailyScores.length, icon: '📅' },
    { id: 'identified', label: 'Identified', count: engine.state.identifiedTemplates.length },
    { id: 'achievements', label: 'Badges', count: `${achievements.length}/${ACHIEVEMENTS.length}`, icon: <UiIcon name="crown" size={14} /> },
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
        <div className="spd-action-row spd-journal-tabs" role="group" aria-label="Journal section">
          {sections.map(({ id, label, count, icon }) => (
            <button key={id} className={`spd-btn ${tab === id ? 'spd-btn-accent' : ''}`} aria-pressed={tab === id} onClick={() => setTab(id)}>
              {icon && <span aria-hidden="true">{icon}</span>}
              {label}
              {count !== undefined && <span className="spd-journal-count">{count}</span>}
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
            <div className="spd-hint-line">The Codex remembers every creature from every run; ✦ marks ones met this run.</div>
            <input
              type="search"
              aria-label="Search bestiary by creature, move, weakness, or resistance"
              placeholder="Search bestiary (name, move, weakness, resistance)..."
              value={bestiaryQuery}
              onChange={(e) => setBestiaryQuery(e.target.value)}
            />
            {searchBestiary(bestiaryQuery, { discovered: codex.enemies as EnemyKind[], thisRun: engine.state.discoveredEnemies }).map((entry) => (
              <div key={entry.kind} className="spd-inspect-box" style={{ marginTop: 0 }}>
                <strong>{entry.discovered ? entry.name : '???'}</strong>{entry.metThisRun ? <span title="Met this run"> ✦</span> : null}{' '}
                {entry.discovered && <span className="spd-hint-line">HP {entry.hp} · Dmg {entry.minDmg}–{entry.maxDmg} · DR {entry.dr} · XP {entry.exp}</span>}
                <div className="spd-hint-line">{entry.discovered ? entry.description : 'Encounter this creature in the dungeon to log its entry.'}</div>
                {entry.discovered && (
                  <div className="spd-hint-line">
                    <strong>Weak:</strong> {entry.weaknesses.join(', ')} · <strong>Resists:</strong> {entry.resistances.join(', ')}
                  </div>
                )}
                {entry.discovered && entry.move?.counter ? (
                  <div className="spd-hint-line">
                    <strong>Move:</strong> {entry.move.icon} {entry.move.name}. {entry.move.text} <em>{entry.move.counter}</em>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}

        {tab === 'relics' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }} data-testid="codex-relics">
            <div className="spd-hint-line">Every legendary you have carried, every hidden chamber you have read in a wall, and how the guardians have fared against you.</div>
            <strong>Legendary artifacts</strong>
            {LEGENDARIES.map((l) => {
              const seen = codex.legendaries.includes(l.id);
              const where = seen
                ? ('boss' in l.source ? `Trophy of ${ENEMY_TEMPLATES[l.source.boss as EnemyKind]?.name ?? l.source.boss}` : `Hidden reliquary, ${REGION_META[l.source.chamber]?.name ?? l.source.chamber}`)
                : 'Undiscovered relic';
              return (
                <div key={l.id} className="spd-inspect-box" style={{ marginTop: 0, borderColor: seen ? l.color : undefined }}>
                  <strong>{seen ? `${l.icon} ${l.name}` : '★ ???'}</strong> <span className="spd-hint-line">{where}</span>
                  <div className="spd-hint-line">{seen ? <>{l.power} <em>Cost: {l.cost}</em></> : 'Carry it once to record it here.'}</div>
                  {seen && <div className="spd-hint-line" style={{ fontStyle: 'italic' }}>{l.lore}</div>}
                </div>
              );
            })}
            <RelicExhibit found={[...codex.items, ...engine.state.identifiedTemplates]} heroClass={engine.state.hero.heroClass} />
            <strong>Hidden chambers</strong>
            <div className="spd-inv-grid">
              {(Object.keys(CHAMBER_DEFS) as ChamberKind[]).map((k) => {
                const d = CHAMBER_DEFS[k];
                const seen = codex.chambers.includes(k);
                return (
                  <div key={k} className="spd-item-tile" style={{ opacity: seen ? 1 : 0.45 }}>
                    <strong>{seen ? `${d.icon} ${d.name}` : '??? '}</strong>
                    <span className="spd-hint-line">{seen ? d.enter : 'Look for a wall that breathes: water, moss or ash where none should be.'}</span>
                  </div>
                );
              })}
            </div>
            <strong>Guardian records</strong>
            {CODEX_BOSSES.map((k) => {
              const r = codex.bosses[k];
              const met = Boolean(r) || codex.enemies.includes(k);
              return (
                <div key={k} className="spd-inspect-box" style={{ marginTop: 0 }}>
                  <strong>{met ? ENEMY_TEMPLATES[k]?.name ?? k : '???'}</strong>{' '}
                  <span className="spd-hint-line">{r ? `Felled ${r.slain}× · ended ${r.fell} run${r.fell === 1 ? '' : 's'}` : met ? 'Met, never felled' : 'Not yet met'}</span>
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
              📅 Daily Dungeon Scoreboard for <b>{dailyDate}</b> (ranked by deepest floor, then fewest turns):
            </div>
            {dailyScores.length === 0 ? (
              <p className="spd-hint-line">No Daily Dungeon runs completed today. Launch a Daily Run from Switch Class!</p>
            ) : (
              dailyScores.map((ds, i) => (
                <div key={`${ds.dateKey}-${i}`} className="spd-inspect-box" style={{ marginTop: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>
                    <b>#{i + 1}</b> · {ds.outcome === 'victory' ? '🏆' : '💀'} {ds.heroClass} · <b>Floor {ds.depth}</b>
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
            {ACHIEVEMENTS.map((a) => {
              const done = achievements.includes(a.id);
              const hidden = Boolean(a.spoiler) && !done && !expeditionDone;
              return (
                <div
                  key={a.id}
                  className="spd-item-tile"
                  style={{ opacity: done ? 1 : 0.45, borderColor: done ? '#facc15' : undefined }}
                >
                  <strong>{hidden ? '🔒 Undiscovered Deed' : `${a.icon} ${a.name}`}</strong>
                  <span className="spd-hint-line">{hidden ? 'Continue descending to uncover this deed.' : a.desc}</span>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'history' && (() => {
          const filteredRuns = filterAndSortRuns(history, { outcome: runOutcome, sortBy: runSort });
          const snapshots = loadRunBuildSnapshots();
          const runA = compareIds[0] ? history.find((r) => r.id === compareIds[0]) : undefined;
          const runB = compareIds[1] ? history.find((r) => r.id === compareIds[1]) : undefined;
          const cmp = runA && runB ? compareRuns(runA, runB, snapshots) : null;
          const toggleCompare = (id: string) => {
            setCompareIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev.slice(-1), id]);
          };
          return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <SeedBookmarks engine={engine} onPlay={onReplaySeed ? (b) => onReplaySeed(b.seed, b.heroClass, b) : undefined} />
            <div className="spd-action-row" style={{ justifyContent: 'flex-start' }}>
              {(['all', 'victory', 'dead'] as const).map((o) => (
                <button key={o} className={`spd-btn ${runOutcome === o ? 'spd-btn-accent' : ''}`} onClick={() => setRunOutcome(o)}>
                  {o === 'all' ? 'All' : o === 'victory' ? 'Victories' : 'Defeats'}
                </button>
              ))}
              <select aria-label="Sort runs by" value={runSort} onChange={(e) => setRunSort(e.target.value as typeof runSort)}>
                <option value="date">Newest</option>
                <option value="score">Score</option>
                <option value="depth">Depth</option>
                <option value="kills">Kills</option>
                <option value="turns">Turns</option>
              </select>
            </div>
            {cmp && (
              <div className="spd-inspect-box" data-testid="run-comparison-box">
                <strong>Build &amp; Pacing Comparison</strong>
                <div className="spd-hint-line">
                  Score Δ {cmp.scoreDelta >= 0 ? `+${cmp.scoreDelta}` : cmp.scoreDelta} · Depth Δ {cmp.depthDelta >= 0 ? `+${cmp.depthDelta}` : cmp.depthDelta} · Kills Δ {cmp.killsDelta >= 0 ? `+${cmp.killsDelta}` : cmp.killsDelta}
                </div>
                {(cmp.onlyAGear.length > 0 || cmp.onlyBGear.length > 0) && (
                  <div className="spd-hint-line">
                    Gear A: {cmp.onlyAGear.join(', ') || '—'} · Gear B: {cmp.onlyBGear.join(', ') || '—'}
                  </div>
                )}
                {cmp.pacingRows.length > 0 && (
                  <div className="spd-hint-line">
                    Pacing: {cmp.pacingRows.slice(0, 5).map((p) => `F${p.depth}: ${p.turnA ?? '—'} vs ${p.turnB ?? '—'}`).join(' · ')}
                  </div>
                )}
              </div>
            )}
            {filteredRuns.length === 0 ? (
              <p className="spd-hint-line">No matching runs yet.</p>
            ) : (
              filteredRuns.map((r) => (
                <div key={r.id} className="spd-inspect-box" style={{ marginTop: 0 }}>
                  <strong>{r.outcome === 'victory' ? '🏆 Victory' : '💀 Defeat'} — Score {r.score}</strong>
                  <div className="spd-hint-line">
                    {r.heroClass ? `${HERO_CLASS_DEFS[r.heroClass as HeroClass]?.name ?? r.heroClass}${r.subclass ? ` (${r.subclass})` : ''} · ` : ''}
                    {r.difficulty === 'hard' ? 'Hard · ' : ''}Seed {r.seed} · Floor {r.depth} · Lv {r.level} · {r.kills} kills
                    {r.turns ? ` · ${r.turns} turns` : ''} · {r.cause || 'Conquered the dungeon'}
                  </div>
                  {(r.damageDealt != null || r.healingConsumed != null || r.torchOilUsed != null || r.challenges?.length) && (
                    <div className="spd-hint-line">
                      {r.damageDealt != null ? `Dmg ${r.damageDealt}/${r.damageTaken ?? 0}` : ''}
                      {r.healingConsumed != null ? ` · Heal ${r.healingConsumed}` : ''}
                      {r.torchOilUsed != null ? ` · Oil ${r.torchOilUsed}` : ''}
                      {r.challenges?.length ? ` · Challenges: ${r.challenges.join(', ')}` : ''}
                    </div>
                  )}
                  {(r.notable?.length || r.bounties || r.boon) && (
                    <div className="spd-hint-line">
                      {r.notable?.length ? `Found: ${r.notable.join(', ')}` : ''}
                      {r.bounties ? ` · ${r.bounties} bount${r.bounties === 1 ? 'y' : 'ies'}` : ''}
                      {r.boon ? ` · boon: ${getBoon(r.boon)?.name ?? r.boon}` : ''}
                    </div>
                  )}
                  {r.routes && r.routes.length > 0 && (
                    <details className="spd-run-route">
                      <summary>Route by floor</summary>
                      <ol>
                        {r.routes.map((f) => (
                          <li key={f.depth}>
                            <strong>Floor {f.depth}</strong> {f.turns} turns
                            {f.rooms > 1 ? ` · ${f.seen >= f.rooms ? 'every room seen' : `skipped ${f.rooms - f.seen} of ${f.rooms} rooms`}` : ''}
                            {f.returns ? ` · came back ${f.returns === 1 ? 'once' : `${f.returns} times`}` : ''}
                            {f.finds.length ? ` · found ${f.finds.join(', ')}` : ''}
                          </li>
                        ))}
                      </ol>
                    </details>
                  )}
                  <div className="spd-action-row" style={{ justifyContent: 'flex-start', marginTop: 4 }}>
                    <button
                      className="spd-btn"
                      onClick={() => void copySeed(r.seed).then((ok) => setCopied(ok ? r.seed : null))}
                    >
                      {copied === r.seed ? '✓ Copied' : '📋 Copy seed'}
                    </button>
                    {onReplaySeed && (
                      <button className="spd-btn" onClick={() => onReplaySeed(r.seed, r.heroClass)}>
                        🔁 Replay seed
                      </button>
                    )}
                    <button
                      className={`spd-btn ${compareIds.includes(r.id) ? 'spd-btn-accent' : ''}`}
                      onClick={() => toggleCompare(r.id)}
                    >
                      {compareIds.includes(r.id) ? '✓ Comparing' : '⚖ Compare'}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
          );
        })()}
      </div>
    </div>
  );
};

export const SettingsModal: React.FC<{
  prefs: UserPreferences;
  onChange: (next: UserPreferences) => void;
  onClose: () => void;
  hudLayout?: HudLayoutPrefs;
  onHudLayoutChange?: (next: HudLayoutPrefs) => void;
}> = ({ prefs, onChange, onClose, hudLayout, onHudLayoutChange }) => {
  const set = <K extends keyof UserPreferences>(k: K, v: UserPreferences[K]) => {
    onChange({ ...prefs, [k]: v });
  };
  const [confirmReset, setConfirmReset] = useState(false);
  const [, refreshAnalytics] = useState(0);
  const graphicsOverrides = sanitizeGraphicsOverrides(prefs.graphicsOverrides);
  const setGraphicsOverride = (key: keyof GraphicsOverrides, raw: string) => {
    const next: Record<string, unknown> = { ...graphicsOverrides };
    if (raw === 'auto') delete next[key];
    else if (raw === 'true' || raw === 'false') next[key] = raw === 'true';
    else if (key === 'particleQuality' || key === 'textureDetail' || key === 'modelDetail') next[key] = raw;
    else next[key] = Number(raw);
    onChange({ ...prefs, gfxAuto: false, graphicsOverrides: sanitizeGraphicsOverrides(next) });
  };
  const graphicsFields: { key: keyof GraphicsOverrides; label: string; options: [string, string][] }[] = [
    { key: 'resolutionScale', label: 'Render resolution', options: [['0.5', '50%'], ['0.75', '75%'], ['1', '100%']] },
    { key: 'pixelRatio', label: 'Pixel ratio limit', options: [['1', '1×'], ['1.5', '1.5×'], ['2', '2×']] },
    { key: 'ambientOcclusion', label: 'Wall contact shading', options: [['false', 'Off'], ['true', 'On']] },
    { key: 'reflections', label: 'Water and metal reflections', options: [['false', 'Off'], ['true', 'On']] },
    { key: 'modelDetail', label: 'Model detail', options: [['adaptive', 'Adaptive'], ['full', 'Full']] },
    { key: 'shadowSize', label: 'Shadows', options: [['0', 'Off'], ['512', '512'], ['1024', '1024'], ['2048', '2048']] },
    { key: 'textureDetail', label: 'Floor surface detail', options: [['shared', 'Shared'], ['detailed', 'Detailed']] },
    { key: 'particleQuality', label: 'Particle density', options: [['low', 'Low'], ['medium', 'Medium'], ['high', 'High'], ['ultra', 'Ultra']] },
    { key: 'torchBudget', label: 'Wall torch lights', options: [['0', '0'], ['2', '2'], ['4', '4'], ['6', '6'], ['8', '8']] },
    { key: 'postProcessing', label: 'Bloom', options: [['false', 'Off'], ['true', 'On']] },
    { key: 'postSamples', label: 'Post-processing antialiasing', options: [['0', 'Off'], ['2', '2× MSAA'], ['4', '4× MSAA']] },
    { key: 'atmosphere', label: 'Mist and ambient particles', options: [['false', 'Off'], ['true', 'On']] },
  ];
  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div className="spd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3><UiIcon name="settings" size={20} /> Graphics, Audio &amp; Controls</h3>
          <button className="spd-btn" onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <div className="spd-hint-line" style={{ marginBottom: 4 }}>Graphics Quality</div>
            <div className="spd-action-row" style={{ justifyContent: 'flex-start' }}>
              <button
                className={`spd-btn ${prefs.gfxAuto !== false ? 'spd-btn-accent' : ''}`}
                aria-pressed={prefs.gfxAuto !== false}
                data-testid="gfx-auto"
                onClick={() => onChange({ ...prefs, gfxAuto: true, gfxQuality: prefs.gfxQuality === 'ultra' ? 'high' : prefs.gfxQuality, graphicsOverrides: {} })}
              >
                Auto
              </button>
              {(['low', 'medium', 'high', 'ultra'] as const).map((q) => (
                <button key={q} data-testid={`gfx-${q}`} aria-pressed={prefs.gfxAuto === false && prefs.gfxQuality === q} className={`spd-btn ${prefs.gfxAuto === false && prefs.gfxQuality === q ? 'spd-btn-accent' : ''}`} onClick={() => onChange({ ...prefs, gfxAuto: false, gfxQuality: q, graphicsOverrides: {} })}>
                  {q[0].toUpperCase() + q.slice(1)}
                </button>
              ))}
            </div>
            {prefs.gfxAuto !== false && (
              <div className="spd-hint-line" data-testid="gfx-auto-note">
                Auto: now {prefs.gfxQuality[0].toUpperCase() + prefs.gfxQuality.slice(1)}. It steps down when play stutters and back up after a long smooth stretch (never to Ultra).
              </div>
            )}
          </div>
          <details>
            <summary>Advanced graphics</summary>
            <p className="spd-hint-line">Choose a preset to reset these controls. Device limits may reduce the selected settings; game indicators remain visible.</p>
            <div className="spd-graphics-grid">
              {graphicsFields.map(({ key, label, options }) => (
                <label key={key}>
                  <span>{label}</span>
                  <select value={String(graphicsOverrides[key] ?? 'auto')} onChange={(event) => setGraphicsOverride(key, event.target.value)}>
                    <option value="auto">Preset</option>
                    {options.map(([value, title]) => <option key={value} value={value}>{title}</option>)}
                  </select>
                </label>
              ))}
            </div>
            <p className="spd-hint-line">Post-processing MSAA applies when bloom is on. Direct-render antialiasing is chosen when the view starts.</p>
          </details>
          <div>
            <div className="spd-hint-line" style={{ marginBottom: 4 }}>Camera</div>
            <div className="spd-action-row" style={{ justifyContent: 'flex-start' }}>
              {([
                ['classic', 'Classic'],
                ['topdown', 'Top-down'],
                ['close', 'Close 3/4'],
              ] as const).map(([m, label]) => (
                <button key={m} className={`spd-btn ${(prefs.cameraMode ?? 'classic') === m ? 'spd-btn-accent' : ''}`} onClick={() => set('cameraMode', m)}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--spd-fs-lg)', cursor: 'pointer' }}>
            <input type="checkbox" checked={prefs.colorGrade !== false} onChange={(e) => set('colorGrade', e.target.checked)} />
            Region colour grading (each region gets its own mood; the view greys out at low HP)
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--spd-fs-lg)', cursor: 'pointer' }}>
            <input type="checkbox" checked={prefs.soundCaptions === true} onChange={(e) => set('soundCaptions', e.target.checked)} data-testid="pref-captions" />
            Sound captions (writes out important sounds your hero can hear, with their direction)
          </label>
          <div>
            <div className="spd-hint-line" style={{ marginBottom: 4 }}>Colour vision</div>
            <div className="spd-action-row" style={{ justifyContent: 'flex-start' }} role="group" aria-label="Colour vision filter">
              {COLOR_VISION_MODES.map(({ id, label }) => (
                <button
                  key={id}
                  className={`spd-btn ${(prefs.colorVision ?? 'off') === id ? 'spd-btn-accent' : ''}`}
                  aria-pressed={(prefs.colorVision ?? 'off') === id}
                  onClick={() => onChange({ ...prefs, colorVision: id, shapeCues: id !== 'off' ? true : prefs.shapeCues })}
                >
                  {label}
                </button>
              ))}
            </div>
            <ColorVisionPalettePreview mode={prefs.colorVision ?? 'off'} />
          </div>
          {hudLayout && onHudLayoutChange && (
            <HudLayoutControls prefs={hudLayout} onChange={onHudLayoutChange} />
          )}
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--spd-fs-lg)', cursor: 'pointer' }}>
            <input type="checkbox" checked={Boolean(prefs.shapeCues)} onChange={(e) => set('shapeCues', e.target.checked)} />
            Shape cues (✕ melee, ○ ranged, ◇ area on threat tiles; capped boss bars) so nothing relies on colour alone
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--spd-fs-lg)', cursor: 'pointer' }}>
            <input type="checkbox" checked={prefs.intentPips !== false} onChange={(e) => set('intentPips', e.target.checked)} />
            Intent pips over foes: what each one does next (strike, shoot, charge, pull, open to a hit, fleeing)
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--spd-fs-lg)', cursor: 'pointer' }}>
            <input type="checkbox" checked={prefs.announceLog !== false} onChange={(e) => set('announceLog', e.target.checked)} />
            Screen reader: announce important log lines (danger, bosses, finds)
          </label>
          <div>
            <div className="spd-hint-line" style={{ marginBottom: 4 }}>Animation Speed</div>
            <div className="spd-action-row" style={{ justifyContent: 'flex-start' }}>
              {(['normal', 'fast', 'instant'] as const).map((m) => (
                <button key={m} className={`spd-btn ${prefs.animMode === m ? 'spd-btn-accent' : ''}`} onClick={() => set('animMode', m)}>
                  {m[0].toUpperCase() + m.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <label style={{ fontSize: 'var(--spd-fs-md)' }}>
            Master Volume ({Math.round((prefs.masterVolume ?? 1) * 100)}%)
            <input type="range" min={0} max={1} step={0.05} value={prefs.masterVolume ?? 1} onChange={(e) => set('masterVolume', parseFloat(e.target.value))} style={{ width: '100%' }} />
          </label>
          <label style={{ fontSize: 'var(--spd-fs-md)' }}>
            SFX Volume ({Math.round(prefs.sfxVolume * 100)}%)
            <input type="range" min={0} max={1} step={0.05} value={prefs.sfxVolume} onChange={(e) => set('sfxVolume', parseFloat(e.target.value))} style={{ width: '100%' }} />
          </label>
          <label style={{ fontSize: 'var(--spd-fs-md)' }}>
            Music Volume ({Math.round(prefs.musicVolume * 100)}%)
            <input type="range" min={0} max={1} step={0.05} value={prefs.musicVolume} onChange={(e) => set('musicVolume', parseFloat(e.target.value))} style={{ width: '100%' }} />
          </label>
          <label style={{ fontSize: 'var(--spd-fs-md)' }}>
            Ambience Volume ({Math.round(prefs.ambienceVolume * 100)}%)
            <input type="range" min={0} max={1} step={0.05} value={prefs.ambienceVolume} onChange={(e) => set('ambienceVolume', parseFloat(e.target.value))} style={{ width: '100%' }} />
          </label>
          <label style={{ fontSize: 'var(--spd-fs-md)' }}>
            Unsettling sounds ({Math.round((prefs.unsettlingVolume ?? 0.7) * 100)}%): whispers, steps and breathing at low sanity
            <input type="range" min={0} max={1} step={0.05} value={prefs.unsettlingVolume ?? 0.7} onChange={(e) => set('unsettlingVolume', parseFloat(e.target.value))} style={{ width: '100%' }} data-testid="pref-unsettling" />
          </label>
          <label style={{ fontSize: 'var(--spd-fs-md)' }}>
            UI Volume ({Math.round(prefs.uiVolume * 100)}%)
            <input type="range" min={0} max={1} step={0.05} value={prefs.uiVolume} onChange={(e) => set('uiVolume', parseFloat(e.target.value))} style={{ width: '100%' }} />
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--spd-fs-lg)', cursor: 'pointer' }}>
            <input type="checkbox" checked={Boolean(prefs.audioCues)} onChange={(e) => set('audioCues', e.target.checked)} />
            Audio guide: chimes from the direction of nearby doors, stairs, traps and lava
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--spd-fs-lg)', cursor: 'pointer' }}>
            <input type="checkbox" checked={prefs.showDpad} onChange={(e) => set('showDpad', e.target.checked)} />
            Show on-screen mobile D-pad
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--spd-fs-lg)', cursor: 'pointer' }}>
            <input type="checkbox" checked={prefs.reduceMotion} onChange={(e) => set('reduceMotion', e.target.checked)} />
            Reduce motion (disable screen shake, hit-stop &amp; pulsing overlays)
          </label>
          <div>
            <div className="spd-hint-line" style={{ marginBottom: 4 }}>Low sanity effects (what you see only; the rules never change)</div>
            <div className="spd-action-row" style={{ justifyContent: 'flex-start' }} role="group" aria-label="Low sanity effects">
              {([['full', 'Full'], ['reduced', 'Reduced'], ['off', 'Off']] as const).map(([id, label]) => (
                <button key={id} className={`spd-btn ${(prefs.mindEffects ?? 'full') === id ? 'spd-btn-accent' : ''}`} aria-pressed={(prefs.mindEffects ?? 'full') === id} onClick={() => set('mindEffects', id)} data-testid={`pref-mind-${id}`}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" checked={prefs.mindDistortion !== false} disabled={(prefs.mindEffects ?? 'full') === 'off'} onChange={(e) => set('mindDistortion', e.target.checked)} data-testid="pref-distortion" />
            Blurred, drained screen edges at low sanity
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" checked={Boolean(prefs.steadyFlame)} onChange={(e) => set('steadyFlame', e.target.checked)} data-testid="pref-steady-flame" />
            Steady flame (your torch never flickers or sputters)
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" checked={prefs.combatShake !== false} onChange={(e) => set('combatShake', e.target.checked)} />
            Combat camera shake
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" checked={prefs.combatHitStop !== false} onChange={(e) => set('combatHitStop', e.target.checked)} />
            Combat hit-stop
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" checked={prefs.combatParticles !== false} onChange={(e) => set('combatParticles', e.target.checked)} />
            Combat impact particles
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" checked={prefs.combatFlashes !== false} onChange={(e) => set('combatFlashes', e.target.checked)} />
            Combat flashing effects
          </label>
          <label style={{ fontSize: 'var(--spd-fs-md)' }}>
            Combat impact particle intensity ({Math.round((prefs.combatParticleIntensity ?? 1) * 100)}%)
            <input type="range" min={0} max={1} step={0.1} value={prefs.combatParticleIntensity ?? 1} onChange={(e) => set('combatParticleIntensity', parseFloat(e.target.value))} style={{ width: '100%' }} />
          </label>
          <details className="spd-settings-advanced">
            <summary>Advanced</summary>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--spd-fs-lg)', cursor: 'pointer', marginTop: 6 }}>
              <input type="checkbox" checked={Boolean(prefs.showPerf)} onChange={(e) => set('showPerf', e.target.checked)} />
              Show performance panel (frame time, draw calls, triangles)
            </label>
          </details>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--spd-fs-lg)', cursor: 'pointer' }}>
            <input type="checkbox" checked={prefs.largeText} onChange={(e) => set('largeText', e.target.checked)} />
            Larger text for game log &amp; item names
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--spd-fs-lg)', cursor: 'pointer' }}>
            <input type="checkbox" checked={Boolean(prefs.skipConfirms)} onChange={(e) => set('skipConfirms', e.target.checked)} />
            Skip danger confirms (step onto traps/lava and drink unknown potions next to foes without asking)
          </label>
          <div>
            <div className="spd-hint-line" style={{ marginBottom: 4 }}>UI Scale</div>
            <div className="spd-action-row" style={{ justifyContent: 'flex-start' }}>
              {([90, 100, 115, 130] as const).map((sc) => (
                <button key={sc} className={`spd-btn ${prefs.uiScale === sc ? 'spd-btn-accent' : ''}`} onClick={() => set('uiScale', sc)}>
                  {sc}%
                </button>
              ))}
            </div>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--spd-fs-lg)', cursor: 'pointer' }}>
            <input type="checkbox" checked={prefs.contextTips !== false} onChange={(e) => set('contextTips', e.target.checked)} />
            Show tips the first time something new appears (potions, traps, shrines…)
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" checked={Boolean(prefs.localAnalytics)} onChange={(e) => { if (!e.target.checked) clearLocalAnalytics(); set('localAnalytics', e.target.checked); }} />
            Record local playtest counts
          </label>
          <p className="spd-hint-line">Optional counts stay on this device and are never uploaded. No names, chat or run details are recorded. Counts expire after 30 days and are removed the next time they are accessed; turning this off deletes them.</p>
          <button className="spd-btn" onClick={() => { clearLocalAnalytics(); refreshAnalytics((n) => n + 1); }}>Delete local playtest counts</button>
          <details><summary>View local playtest counts</summary><pre>{JSON.stringify(readLocalAnalytics(), null, 2)}</pre></details>
          {hasCompletedFullExpedition() && (
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--spd-fs-lg)', cursor: 'pointer' }}>
              <input type="checkbox" checked={Boolean(prefs.showConventionalDepth)} onChange={(e) => set('showConventionalDepth', e.target.checked)} />
              Show conventional depth indicators (Floor X/25)
            </label>
          )}
          <label style={{ fontSize: 'var(--spd-fs-md)' }}>
            Brightness ({Math.round((prefs.brightness ?? 1) * 100)}%)
            <input type="range" min={0.7} max={1.4} step={0.05} value={prefs.brightness ?? 1} onChange={(e) => set('brightness', parseFloat(e.target.value))} style={{ width: '100%' }} />
          </label>
          {typeof document !== 'undefined' && document.fullscreenEnabled && (
            <button
              className="spd-btn"
              style={{ alignSelf: 'flex-start' }}
              onClick={() => {
                if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
                else document.documentElement.requestFullscreen().catch(() => {});
              }}
            >
              {document.fullscreenElement ? 'Leave full screen' : 'Full screen'}
            </button>
          )}
          <details className="spd-settings-keys">
            <summary>Keyboard keys</summary>
            <KeyRebinder bindings={prefs.keyBindings ?? {}} onChange={(kb) => set('keyBindings', kb)} />
          </details>
          <div className="spd-hint-line">
            Controls: Click/Tap to move · Right-drag rotates · Scroll/Pinch zooms · Shift-drag or two-finger swipe pans · Press {keysFor('help').map(keyLabel).join('/')} for every shortcut.
          </div>
          <button
            className={`spd-btn ${confirmReset ? 'spd-btn-danger' : ''}`}
            style={{ alignSelf: 'flex-start' }}
            onClick={() => {
              if (!confirmReset) {
                setConfirmReset(true);
                return;
              }
              setConfirmReset(false);
              onChange({ ...DEFAULT_PREFS });
            }}
          >
            {confirmReset ? 'Tap again to reset everything' : 'Reset all settings'}
          </button>
        </div>
      </div>
    </div>
  );
};

/** Settings section: rebind each action; press a key to assign, Esc to cancel. */
const KeyRebinder: React.FC<{ bindings: KeyBindings; onChange: (next: KeyBindings) => void }> = ({ bindings, onChange }) => {
  const [listening, setListening] = useState<KeyAction | null>(null);
  const [warn, setWarn] = useState('');
  useEffect(() => {
    if (!listening) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'Escape') {
        setListening(null);
        return;
      }
      if (isReservedKey(e.key) || /^Digit[1-4]$/.test(e.code)) {
        setWarn(`${keyLabel(e.key)} is for movement or quickslots; pick another key.`);
        return;
      }
      const k = normKey(e.key);
      const clash = KEY_ACTIONS.find((a) => a.id !== listening && keysFor(a.id, bindings).includes(k));
      const next: KeyBindings = { ...bindings, [listening]: [k] };
      if (clash) {
        // the other action loses that key; if it had nothing else left, it gets its default back
        const rest = keysFor(clash.id, bindings).filter((x) => x !== k);
        next[clash.id] = rest.length ? rest : clash.keys.filter((x) => normKey(x) !== k);
        setWarn(`${keyLabel(k)} moved from ${clash.label}.`);
      } else {
        setWarn('');
      }
      onChange(next);
      setListening(null);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [listening, bindings, onChange]);
  return (
    <div className="spd-rebind" data-testid="key-rebind">
      {KEY_ACTIONS.filter((a) => a.rebindable).map((a) => (
        <div key={a.id} className="spd-rebind-row">
          <span>{a.label}</span>
          <button
            className={`spd-btn ${listening === a.id ? 'spd-btn-accent' : ''}`}
            aria-label={`Rebind ${a.label}`}
            onClick={() => setListening(listening === a.id ? null : a.id)}
          >
            {listening === a.id ? 'Press a key…' : keysFor(a.id, bindings).map(keyLabel).join(' / ')}
          </button>
        </div>
      ))}
      {warn && <div className="spd-hint-line">{warn}</div>}
      <button className="spd-btn" onClick={() => { onChange({}); setWarn(''); }}>
        Reset keys to defaults
      </button>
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
              <span style={{ color: '#e7e5e4', textAlign: 'right' }}>{desc}</span>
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
  onClose: () => void;
  onRefresh: () => void;
}> = ({
  engine,
  onOpenTestMap,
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
        {coopState && (
          <div className="spd-inspect-box" style={{ marginTop: 0, marginBottom: 10, fontSize: 'var(--spd-fs-md)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
              <strong>🌐 Multiplayer Diagnostics (Room {coopState.roomCode})</strong>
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
                  <span style={{ color: '#f87171' }}> ({coopDiag.lastCommandError})</span>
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
                  <div key={d.seq} style={{ color: d.accepted === false ? '#fca5a5' : '#cbd5e1' }}>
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
      <div className="spd-modal spd-levelup-modal" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head">
          <h3><UiIcon name="spark" size={14} /> Level {hero.level} — Choose a {choices[0]?.talentId.startsWith('ks_') ? 'Keystone' : 'Talent'}</h3>
          <button className="spd-btn" onClick={onDismiss}>Later</button>
        </div>
        <p className="spd-hint-line" style={{ marginBottom: 10 }}>
          {choices[0]?.talentId.startsWith('ks_')
            ? 'A keystone! Pick 1 of 2 (or press 1–2). The other closes for this run:'
            : `+5 Max HP, +1 Accuracy, +1 Dodge gained! Pick 1 of ${choices.length} talents (or press 1–${choices.length}):`}
        </p>
        <div className="spd-levelup-grid">
          {choices.map((ch, idx) => (
            <button
              key={ch.talentId}
              className="spd-levelup-card"
              onClick={() => onChoose(ch.talentId)}
            >
              <div className="spd-levelup-card-head">
                <span className="spd-levelup-key">{idx + 1}</span>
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
