/**
 * The merchant's screen: wares, services, selling and buyback. Every price shown comes from the same shared rules the
 * engines charge by (core/economy.ts, merchantStock.ts, merchantServices.ts); nothing is priced here.
 */
import { isWearable } from '../core/equipment';
import { gathersCharge } from '../core/attunement';
import { upgradePreview } from './upgradePreview';
import React, { useEffect, useRef, useState } from 'react';
import type { PlayerCommand } from '../core/coopTypes';
import { ECONOMY, MERCHANT_DEFS, type MerchantKind, type ServiceId } from '../core/economy';
import type { GameEngine } from '../core/engine';
import { bulkProtection, leastUseful, pouchOf, sellRefusal, slotsUsed, unitSalePrice } from '../core/inventoryRules';
import type { StatDelta } from '../core/itemEval';
import { hasRarity, imbueResult, itemRarity, RARITY_DEFS, rarityRank, retuneRefusal, retuneTarget } from '../core/itemRarity';
import { buyRefusal } from '../core/merchant';
import { DUST_REROLL_COST, SCRAP_REINFORCE_CAP, SCRAP_REINFORCE_COST } from '../core/crafting';
import { BOX_SELLERS, GAMBLE_TIERS, gambleRefusal, type GambleTier } from '../core/gambling';
import { carriesChoice, holdDeposit, PLAIN_SERVICES, recastPattern, SCOUT_KINDS, SERVICE_META, serviceChoices, type ServiceTarget } from '../core/merchantServices';
import { merchantOf } from '../core/merchantStock';
import type { GearTheme } from '../core/affixData';
import { worksWithWorn } from '../core/gearLinks';
import { sanityOf } from '../core/sanity';
import type { Item, ShopItem } from '../core/types';
import { moveFocus } from './focusNav';
import { GoldCount } from './GoldCount';
import { ItemIcon } from './ItemIcon';
import { ItemDetails } from './ItemDetails';
import { rarityOf, rarityStyle, RarityTag, VerdictTag, WorksWith } from './inventoryUi';
import { UiIcon, type UiIconName } from './UiIcon';

type Tab = 'wares' | 'services' | 'sell' | 'buyback';

/** One drawn icon for every trade and every service: the same set the rest of the game uses. */
const KEEPER_ICON: Record<MerchantKind, UiIconName> = {
  quartermaster: 'bag', armorer: 'shield', alchemist: 'potion', arcanist: 'spark', curio: 'crown', peddler: 'trade', archivist: 'journal', lampless: 'eye',
};
const SERVICE_ICON: Record<ServiceId, UiIconName> = {
  imbue: 'salvage', temper: 'salvage', enchant: 'spark', rework: 'settings', identify: 'search', uncurse: 'skull', refuel: 'oil', mend: 'heart', steady: 'mind',
  alms: 'gold', edge: 'sword', attune: 'bolt', transmute: 'trade', extract: 'spark', recast: 'salvage', charge: 'bolt', survey: 'map', whisper: 'eye', barter: 'trade', unname: 'skull', hold: 'save',
  scout: 'explore', bargain: 'journal', restock: 'bag',
};

/** What a list can be narrowed to. A chip is only shown when it would show something. */
const KINDS = {
  all: { label: 'All', has: () => true },
  gear: { label: 'Gear', has: (i: Item) => isWearable(i) },
  magic: { label: 'Magic', has: (i: Item) => i.category === 'wand' || i.category === 'scroll' || i.category === 'potion' },
  other: { label: 'Supplies', has: (i: Item) => !isWearable(i) && !['wand', 'scroll', 'potion'].includes(i.category) },
} as const;
type Kind = keyof typeof KINDS;

/** Coin enough to stop and ask about, and a finer piece than anyone sells by accident. */
const ASK_FROM = 300;
const FINE_RANK = 2;

interface Confirm {
  title: string;
  /** what goes and what comes, one line each */
  lines: string[];
  yes: string;
  go: () => void;
}

const Chips: React.FC<{ items: Item[]; value: Kind; onPick: (k: Kind) => void; label: string }> = ({ items, value, onPick, label }) => {
  const shown = (Object.keys(KINDS) as Kind[]).filter((k) => k === 'all' || items.some(KINDS[k].has));
  if (shown.length < 3) return null;
  return (
    <div className="spd-mk-chips" role="group" aria-label={label}>
      {shown.map((k) => (
        <button key={k} className={`spd-chip-btn ${value === k ? 'active' : ''}`} aria-pressed={value === k} onClick={() => onPick(k)}>
          {KINDS[k].label} {items.filter(KINDS[k].has).length}
        </button>
      ))}
    </div>
  );
};

interface Props {
  engine: GameEngine;
  onCoopCommand?: (cmd: PlayerCommand) => void;
  onClose: () => void;
  onRefresh: () => void;
}

/** The two or three numbers that matter most against what is worn, readable without opening the ware. */
const Glance: React.FC<{ deltas: StatDelta[] }> = ({ deltas }) => {
  const top = deltas.filter((d) => d.dir !== 0 && d.vs !== undefined).slice(0, 3);
  if (!top.length) return null;
  return (
    <span className="spd-mk-glance">
      {top.map((d) => (
        <span key={d.key} className={d.dir > 0 ? 'spd-mk-up' : 'spd-mk-down'}>
          {d.dir > 0 ? '▲' : '▼'} {d.label} {d.vs} → {d.value}
        </span>
      ))}
    </span>
  );
};

export const ShopModal: React.FC<Props> = ({ engine, onCoopCommand, onClose, onRefresh }) => {
  const [tab, setTab] = useState<Tab>('wares');
  const [open, setOpen] = useState<string | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [service, setService] = useState<ServiceId | null>(null);
  const [enchant, setEnchant] = useState<string | null>(null);
  const [note, setNote] = useState<{ text: string; tone: 'good' | 'bad'; undo?: string[] } | null>(null);
  const [openSale, setOpenSale] = useState<string | null>(null);
  const [wareKind, setWareKind] = useState<Kind>('all');
  const [sellKind, setSellKind] = useState<Kind>('all');
  const [find, setFind] = useState('');
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  // what the last tap will say once the purse really moves (co-op answers a moment later)
  const pending = useRef<{ text: string; undo?: string[]; gold: number } | null>(null);

  const floor = engine.getFloor();
  const hero = engine.state.hero;
  const gold = hero.gold;
  const m = merchantOf(floor);
  const def = MERCHANT_DEFS[m.kind];
  const ctx = engine.evalCtx;
  const name = (it: Item) => `${engine.getDisplayName(it)}${it.quantity > 1 ? ` ×${it.quantity}` : ''}`;
  const buyback = [...(floor.buyback ?? [])].reverse();
  const offers = engine.getShopServices();
  const haggled = floor.shopHaggled ?? 'none';
  const mind = sanityOf(hero);
  const free = engine.packCapacity() - slotsUsed(hero.inventory);
  /** Ask first when the deal is large or can't be taken back; otherwise go ahead. */
  const ask = (needed: boolean, c: Confirm) => (needed ? setConfirm(c) : c.go());

  useEffect(() => {
    const p = pending.current;
    if (!p || p.gold === gold) return;
    pending.current = null;
    setNote({ text: p.text, tone: 'good', undo: p.undo });
  }, [gold]);

  // a tapped button often goes away with what it sold: keep the keys working by holding focus in the window
  const win = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (document.activeElement === document.body) win.current?.focus({ preventScroll: true });
  });

  const act = (cmd: PlayerCommand, local: () => unknown, text: string, undo?: string[]) => {
    pending.current = { text, undo, gold };
    setNote(null);
    if (onCoopCommand) onCoopCommand(cmd);
    else {
      const done = local();
      if (done === false || (typeof done === 'object' && done !== null && 'ok' in done && !done.ok)) {
        pending.current = null;
        const last = engine.state.log[engine.state.log.length - 1];
        setNote({ text: last?.text ?? 'That did not go through.', tone: 'bad' });
      } else if (engine.state.hero.gold === gold) {
        // free work: no purse change will come along to confirm it
        pending.current = null;
        setNote({ text, tone: 'good', undo });
      }
    }
    onRefresh();
  };

  // ---- wares
  const spare = leastUseful(hero, ctx);
  const buy = (si: ShopItem, tradeIn?: Item) => {
    const index = floor.shopItems.indexOf(si);
    const id = si.item.id;
    const credit = tradeIn ? unitSalePrice(tradeIn, m.kind) * Math.max(1, tradeIn.quantity) : 0;
    ask(si.price >= ASK_FROM || Boolean(tradeIn && hasRarity(tradeIn) && rarityRank(itemRarity(tradeIn)) >= FINE_RANK), {
      title: `Buy ${name(si.item)}?`,
      lines: [`You pay ${si.price}g${credit ? `, less ${credit}g for ${name(tradeIn!)}` : ''}.`, `Your purse: ${gold}g → ${gold - si.price + credit}g.`, ...(si.item.cursed ? ['It is cursed: once worn, it stays on until the curse is lifted.'] : [])],
      yes: `Buy · ${si.price - credit}g`,
      go: () => act(
        { type: 'buy_shop', index, itemId: id, ...(tradeIn ? { tradeInId: tradeIn.id } : {}) },
        () => engine.buyShopItem(index, id, tradeIn?.id),
        `Bought ${name(si.item)} for ${si.price}g${tradeIn ? `, trading in ${name(tradeIn)}` : ''}.`
      ),
    });
  };
  const wareRow = (si: ShopItem) => {
    const it = si.item;
    const ev = engine.evaluateItem(it);
    const short = si.price - gold;
    const why = buyRefusal(hero, floor, si, gold);
    const deposit = holdDeposit(floor, it.id);
    const noRoom = why !== null && short <= 0;
    // a full pack trades the least useful thing it holds in the same tap
    const trade = noRoom && spare && !buyRefusal(hero, floor, si, gold, spare) ? spare : null;
    const credit = trade ? unitSalePrice(trade, m.kind) * Math.max(1, trade.quantity) : 0;
    const expanded = open === it.id || Boolean(si.showpiece);
    const rarity = rarityOf(it);
    return (
      <li
        key={it.id}
        className={`spd-mk-ware ${si.showpiece ? 'spd-mk-show' : ''} ${si.isDeal ? 'spd-mk-deal' : ''} ${short > 0 ? 'spd-mk-short' : ''}`}
        style={rarityStyle(it)}
      >
        <button className="spd-mk-ware-main" aria-expanded={expanded} disabled={si.showpiece} onClick={() => setOpen(expanded ? null : it.id)}>
          <span className="spd-icon-well" style={{ borderColor: rarity ? RARITY_DEFS[rarity].color : engine.getItemDisplayColor(it) }}>
            <ItemIcon item={it} displayColor={engine.getItemDisplayColor(it)} size={si.showpiece ? 40 : 28} />
          </span>
          <span className="spd-mk-ware-text">
            {si.showpiece && <span className="spd-mk-ribbon">Showpiece · one of a kind</span>}
            <span className="spd-shop-name">
              <strong className="spd-rar-name">{name(it)}</strong> <RarityTag item={it} compact={!si.showpiece} />
              {si.isDeal && <span className="spd-deal-tag">Marked down</span>}
              {it.cursed && <span className="spd-mk-cursed"><UiIcon name="skull" size={12} /> Cursed</span>}
              {hasRarity(it) && <VerdictTag verdict={ev.verdict} />}
              {hasRarity(it) && <WorksWith mates={worksWithWorn(hero, it)} />}
            </span>
            {!expanded && (ev.deltas.some((d) => d.dir !== 0 && d.vs !== undefined) ? <Glance deltas={ev.deltas} /> : <span className="spd-hint-line spd-mk-one">{it.description}</span>)}
            {!si.showpiece && (
              <span className="spd-mk-cue" aria-hidden="true">
                {expanded ? 'Hide details ▴' : 'Details ▾'}
              </span>
            )}
          </span>
        </button>
        <div className="spd-mk-buy">
          <button
            className={`spd-btn ${why && !trade ? '' : 'spd-btn-accent'}`}
            disabled={Boolean(why) && !trade}
            aria-label={trade ? `Trade in ${name(trade)} for ${name(it)}` : `Buy ${name(it)} for ${si.price} gold`}
            onClick={() => buy(si, trade ?? undefined)}
          >
            {si.originalPrice && si.originalPrice > si.price ? <s>{si.originalPrice}g</s> : null}{' '}
            {trade ? `Trade · ${si.price - credit}g` : `${short > 0 ? '' : 'Buy · '}${si.price}g`}
          </button>
          {short > 0 && <span className="spd-hint-line">Need {short}g more</span>}
          {si.held && <span className="spd-hint-line">Held for you</span>}
          {short > 0 && deposit !== null && deposit <= gold && (
            <button className="spd-btn spd-btn-sm" title={SERVICE_META.hold.text} onClick={() => act({ type: 'shop_service', service: 'hold', itemId: it.id, price: deposit }, () => engine.useShopService({ service: 'hold', itemId: it.id, price: deposit }), `${name(it)} is held for you.`)}>
              Hold · {deposit}g
            </button>
          )}
          {trade && <span className="spd-hint-line">Bag full: trades in {name(trade)}</span>}
          {noRoom && !trade && <span className="spd-hint-line">{it.templateId === 'pack_strap' ? 'Bag and pouches are at their largest' : pouchOf(it) ? 'Pouch full' : 'Gear bag full'}</span>}
        </div>
        {expanded && (
          <div className="spd-mk-detail">
            <ItemDetails engine={engine} item={it} evaluation={ev} headless coop={Boolean(onCoopCommand)} />
          </div>
        )}
      </li>
    );
  };
  // a filter left on when its last ware sold must not leave an empty screen
  const wareFilter = floor.shopItems.some((s) => KINDS[wareKind].has(s.item)) ? KINDS[wareKind].has : KINDS.all.has;
  const tables = floor.shopItems.filter((s) => wareFilter(s.item));
  const show = tables.filter((s) => s.showpiece);
  const goods = tables.filter((s) => !s.showpiece && !s.staple);
  const staples = tables.filter((s) => s.staple);

  // ---- selling
  const rows = hero.inventory.map((it) => {
    const refusal = sellRefusal(it);
    const guard = refusal ?? bulkProtection(hero, it, ctx);
    const ev = engine.evaluateItem(it);
    const unit = unitSalePrice(it, m.kind);
    return { it, refusal, guard, ev, unit, price: unit * Math.max(1, it.quantity), extra: def.trade.includes(it.category), junk: Boolean(it.junk) || ev.verdict === 'junk' };
  });
  const mark = (it: Item, what: 'locked' | 'favorite' | 'junk', on: boolean) => {
    if (onCoopCommand) onCoopCommand({ type: 'item_mark', itemId: it.id, mark: what, on });
    else engine.setItemMark(it.id, what, on);
    onRefresh();
  };
  // junk first, then gear by value, consumables last: the rows you came to sell are at the top
  const rowRank = (r: (typeof rows)[number]) => (r.junk && !r.guard ? 0 : hasRarity(r.it) ? (r.guard ? 2 : 1) : 3);
  rows.sort((a, b) => rowRank(a) - rowRank(b) || b.price - a.price);
  const junk = rows.filter((r) => r.junk && !r.guard);
  // plainly weaker than what is worn, with no property that might matter to a build: a suggestion, never a sale
  const weaker = rows.filter((r) => !r.guard && !r.junk && r.ev.verdict === 'inferior' && !(r.it.affixes?.length || r.it.enchant || r.it.glyph || r.it.edges?.length || r.it.socketedRune));
  const sellFilter = rows.some((r) => KINDS[sellKind].has(r.it)) ? KINDS[sellKind].has : KINDS.all.has;
  const sought = find.trim().toLowerCase();
  const listed = rows.filter((r) => sellFilter(r.it) && (!sought || name(r.it).toLowerCase().includes(sought)));
  const total = (rs: typeof rows) => rs.reduce((s, r) => s + r.price, 0);
  // an item can leave the pack (or be locked) while it is ticked: only what may still be sold counts
  const chosen = rows.filter((r) => picked.has(r.it.id) && !r.guard);
  const sell = (rs: typeof rows, bulk: boolean) => {
    const ids = rs.map((r) => r.it.id);
    const fine = rs.filter((r) => hasRarity(r.it) && rarityRank(itemRarity(r.it)) >= FINE_RANK && r.ev.verdict !== 'junk');
    const better = rs.filter((r) => r.ev.verdict === 'upgrade' || r.ev.verdict === 'potential');
    const loved = rs.filter((r) => r.it.favorite);
    ask(fine.length + better.length + loved.length > 0, {
      title: rs.length === 1 ? `Sell ${name(rs[0].it)}?` : `Sell ${rs.length} items?`,
      lines: [
        ...(fine.length ? [`${fine.slice(0, 4).map((r) => `${RARITY_DEFS[itemRarity(r.it)].name}: ${name(r.it)}`).join(', ')}${fine.length > 4 ? ` and ${fine.length - 4} more` : ''}.`] : []),
        ...(better.length ? [`${better.slice(0, 4).map((r) => name(r.it)).join(', ')}${better.length > 4 ? ` and ${better.length - 4} more` : ''} may be better than what you wear.`] : []),
        ...(loved.length ? ['It is one of your favourites.'] : []),
        `You get ${total(rs)}g. It stays under Buy back at that price for as long as you are on this floor.`,
      ],
      yes: `Sell · +${total(rs)}g`,
      go: () => sellNow(rs, ids, bulk),
    });
  };
  const sellNow = (rs: typeof rows, ids: string[], bulk: boolean) => {
    setPicked(new Set());
    act({ type: 'sell_items', itemIds: ids, bulk }, () => engine.sellItems(ids, bulk), `Sold ${rs.length === 1 ? name(rs[0].it) : `${rs.length} items`} for ${total(rs)}g.`, ids);
  };
  const buyBack = (ids: string[], text: string) => {
    ids.forEach((id, n) => {
      if (n === ids.length - 1) act({ type: 'buyback', itemId: id }, () => engine.buyBackItem(id), text);
      else if (onCoopCommand) onCoopCommand({ type: 'buyback', itemId: id });
      else engine.buyBackItem(id);
    });
  };

  // ---- services
  const useService = (id: ServiceId, price: number, text: string, target?: ServiceTarget, sanity = target?.sanity ?? 0) => {
    const picks = serviceChoices(id, floor);
    const choice = picks.find((c) => c.id === enchant);
    const gone = id === 'transmute' || id === 'barter';
    ask(price >= ASK_FROM || sanity > 0 || gone, {
      title: `${SERVICE_META[id].name}${target ? `: ${name(target.item)}` : ''}?`,
      lines: [
        SERVICE_META[id].text,
        ...(target && !gone ? [serviceNote(id, target)] : []),
        ...(choice ? [`${choice.name}. ${choice.text}`] : []),
        ...(price ? [`Your purse: ${gold}g → ${gold - price}g.`] : []),
        ...(sanity ? [`Your sanity: ${Math.round(mind)} → ${Math.round(mind - sanity)}. No gold.`] : []),
        ...(gone ? ['There is no buying it back.'] : []),
      ].filter(Boolean),
      yes: sanity ? `Agree · −${sanity} sanity` : `Agree · ${price}g`,
      go: () => act(
        { type: 'shop_service', service: id, price, ...(target ? { itemId: target.item.id } : {}), ...(choice ? { enchant: choice.id } : {}) },
        () => engine.useShopService({ service: id, price, itemId: target?.item.id, enchant: choice?.id }),
        text
      ),
    });
  };
  const serviceNote = (id: ServiceId, t: ServiceTarget): string => {
    const it = t.item;
    if (id === 'temper') return engine.isItemIdentified(it) ? [`+${it.level} → +${it.level + 1}`, ...upgradePreview(engine.state.hero, it)].join(' · ') : 'one level better, whatever it is';
    if (id === 'enchant') {
      const now = it.category === 'armor' ? it.glyph : it.enchant;
      return now ? `replaces ${now}` : 'plain';
    }
    if (id === 'edge') return it.edges?.length ? `${it.edges.length} of ${ECONOMY.services.edge.most} edges` : 'no edge yet';
    if (id === 'charge') return `${it.charges ?? 0} of ${it.maxCharges} charges${gathersCharge(engine.state.hero, it) ? ', and gathering' : ''}`;
    if (id === 'imbue') {
      const d = enchant ? imbueResult(it, enchant as GearTheme) : undefined;
      return d ? `gains ${d.name}: ${d.text}${d.drawback ? ` Price: ${d.drawback}` : ''}` : '';
    }
    if (id === 'extract') return `${it.socketedRune} rune`;
    if (id === 'recast') {
      const to = recastPattern(it, floor);
      return to?.innate ? `becomes ${to.name}. ${to.innate.name}: ${to.innate.text}` : '';
    }
    if (id === 'attune') return it.socketedRune ? `replaces the ${it.socketedRune} rune` : 'no rune yet';
    if (id === 'transmute' || id === 'barter') {
      const now = itemRarity(it);
      const next = (['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'] as const)[rarityRank(now) + 1];
      return id === 'transmute' ? `for another ${RARITY_DEFS[now].name} ${it.category}` : `for ${next === 'epic' ? 'an' : 'a'} ${RARITY_DEFS[next].name} ${it.category}`;
    }
    if (id === 'rework') {
      const d = retuneTarget(it);
      return d ? `${d.icon} ${d.name}: ${d.text}` : '';
    }
    return id === 'uncurse' || id === 'bargain' || id === 'unname' ? 'cursed' : 'unidentified';
  };

  const tabs: [Tab, string, string | null][] = [
    ['wares', 'Buy', String(floor.shopItems.length)],
    ['services', 'Services', null],
    ['sell', 'Sell', junk.length ? `${junk.length} junk` : null],
    ['buyback', 'Buy back', String(buyback.length)],
  ];
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (confirm) {
      if (e.key !== 'Escape') return;
      setConfirm(null);
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if ((e.target as HTMLElement).tagName === 'INPUT' && (e.target as HTMLInputElement).type === 'search') {
      if (e.key !== 'Escape') e.stopPropagation(); // letters typed here are not the game's keys
      return;
    }
    const i = tabs.findIndex(([t]) => t === tab);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') moveFocus(e.currentTarget, e.key === 'ArrowDown' ? 1 : -1);
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length][0];
      setTab(next);
      e.currentTarget.querySelector<HTMLElement>(`[data-tab="${next}"]`)?.focus();
    } else if (/^[1-4]$/.test(e.key)) setTab(tabs[Number(e.key) - 1][0]);
    else return;
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div className="spd-modal-backdrop" onClick={onClose}>
      <div ref={win} tabIndex={-1} className="spd-modal spd-shop-modal spd-mk" style={{ '--mk': def.tint } as React.CSSProperties} onClick={(e) => e.stopPropagation()} onKeyDown={onKey}>
        <div className="spd-modal-head">
          <h3><UiIcon name={KEEPER_ICON[m.kind]} size={20} /> {def.name}</h3>
          <span className="spd-mk-purse" title={onCoopCommand ? "The party's purse" : 'Your purse'}><UiIcon name="gold" size={16} /> <GoldCount value={gold} /></span>
          <button className="spd-btn" onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>
        <p className="spd-mk-greeting">{def.greeting}</p>
        {floor.merchant?.word && <p className="spd-hint-line" data-testid="merchant-word">{floor.merchant.word === 'bad' ? '📒 They have heard you take what is not yours: prices are a tenth higher.' : '🤝 They have heard well of you: prices are a little lower.'}</p>}

        <div className="tw-tabs" role="tablist" aria-label="Merchant">
          {tabs.map(([t, label, n]) => (
            <button key={t} role="tab" data-tab={t} aria-selected={tab === t} tabIndex={tab === t ? 0 : -1} className={`tw-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {label}{n !== null && <span className="tw-tab-n">{n}</span>}
            </button>
          ))}
        </div>
        <div className={`spd-mk-note ${note ? `spd-mk-note-${note.tone}` : ''}`} role="status">
          {note ? (
            <>
              <span><UiIcon name={note.tone === 'good' ? 'check' : 'warning'} size={14} /> {note.text}</span>
              {note.undo && note.undo.every((id) => floor.buyback?.some((b) => b.item.id === id)) && (
                <button className="spd-chip-btn" onClick={() => buyBack(note.undo!, 'Sale undone.')}>Undo</button>
              )}
            </>
          ) : (
            <span>
            Bag {slotsUsed(hero.inventory)}/{engine.packCapacity()}{free <= 0 ? ' · full' : ''}
            {def.tradeText ? ` · pays extra for ${def.tradeText}` : ''}
            {!onCoopCommand && engine.getMerchantReputation().discountPct > 0
              ? ` · Loyalty −${engine.getMerchantReputation().discountPct}%`
              : ''}
          </span>
          )}
        </div>

        {confirm && (
          <div className="spd-mk-confirm" role="alertdialog" aria-label={confirm.title}>
            <div className="spd-mk-confirm-card">
              <h4>{confirm.title}</h4>
              {confirm.lines.map((l) => <p key={l}>{l}</p>)}
              <div className="spd-mk-confirm-row">
                <button className="spd-btn" onClick={() => setConfirm(null)}>Cancel</button>
                <button className="spd-btn spd-btn-accent" autoFocus onClick={() => { setConfirm(null); confirm.go(); }}>{confirm.yes}</button>
              </div>
            </div>
          </div>
        )}

        {tab === 'wares' && (
          <>
            <Chips items={floor.shopItems.map((s) => s.item)} value={wareKind} onPick={setWareKind} label="Show wares" />
            {floor.shopItems.length === 0 && <p className="spd-hint-line">The tables are bare. {def.services.includes('restock') ? 'Ask for new wares under Services.' : ''}</p>}
            {show.length > 0 && <ul className="spd-mk-list">{show.map(wareRow)}</ul>}
            {goods.length > 0 && <><h4 className="spd-mk-h">On the tables</h4><ul className="spd-mk-list">{goods.map(wareRow)}</ul></>}
            {staples.length > 0 && <><h4 className="spd-mk-h">Supplies</h4><ul className="spd-mk-list">{staples.map(wareRow)}</ul></>}
            {floor.shopItems.length > 0 && (
              <div className="spd-mk-haggle">
                <button
                  className="spd-btn"
                  disabled={haggled !== 'none'}
                  onClick={() => {
                    pending.current = null;
                    setNote(null);
                    if (onCoopCommand) onCoopCommand({ type: 'haggle' });
                    else engine.haggleShop();
                    onRefresh();
                  }}
                >
                  {haggled === 'none' ? 'Haggle' : haggled === 'success' ? 'Prices down 20%' : 'Prices up 10%'}
                </button>
                {haggled === 'none' && <span className="spd-hint-line">One try. {Math.round(ECONOMY.buy.haggleChance * 100)}%: everything here 20% cheaper. Otherwise 10% dearer.</span>}
              </div>
            )}
            {!onCoopCommand && BOX_SELLERS.has(m.kind) && (
              <section className="spd-mk-service spd-mk-boxes">
                <header className="spd-mk-service-head">
                  <UiIcon name="help" size={22} /> <b>Sealed boxes</b>
                </header>
                <p className="spd-hint-line">Gear you can’t see until it is yours, or a Mythic Awakening Spark. One of each to a customer.</p>
                <div className="spd-mk-row">
                  {(Object.keys(GAMBLE_TIERS) as GambleTier[]).map((tKey) => {
                    const gDef = GAMBLE_TIERS[tKey];
                    return (
                      <button
                        key={tKey}
                        className="spd-btn"
                        disabled={gambleRefusal(hero, floor, tKey) !== null}
                        title={gambleRefusal(hero, floor, tKey) ?? gDef.description}
                        onClick={() => ask(true, {
                          title: `Open the ${gDef.name}?`,
                          lines: [gDef.description, `Your purse: ${gold}g → ${gold - gDef.cost}g.`, 'What is inside is yours, wanted or not.'],
                          yes: `Open · ${gDef.cost}g`,
                          go: () => {
                            const r = engine.gambleCurioChest(tKey);
                            setNote(r.ok && r.item ? { text: r.isSpark ? `Jackpot! Won ${name(r.item)}!` : `Won ${name(r.item)}.`, tone: 'good' } : { text: r.reason ?? 'Could not open it.', tone: 'bad' });
                            onRefresh();
                          },
                        })}
                      >
                        {m.wagers?.includes(tKey) ? `${gDef.name} · opened` : `${gDef.name} · ${gDef.cost}g`}
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )}

        {tab === 'services' && (
          <div className="spd-mk-services">
            {hero.edgeOffer && (
              <p className="spd-mk-edge">Your gear is ready for a new edge. <button className="spd-btn spd-btn-accent" onClick={onClose}>Choose it</button></p>
            )}
            {offers.map((o) => {
              const meta = SERVICE_META[o.id];
              if (PLAIN_SERVICES.has(o.id)) {
                const price = o.from ?? 0;
                const why = o.refusal ?? (gold < price ? `Need ${price - gold}g more` : null);
                return (
                  <section key={o.id} className="spd-mk-service">
                    <div className="spd-mk-service-head">
                      <UiIcon name={SERVICE_ICON[o.id]} size={22} />
                      <span className="spd-mk-ware-text"><strong>{meta.name}</strong><span className="spd-hint-line">{why ?? meta.text}</span></span>
                      <button
                        className={`spd-btn ${why ? '' : 'spd-btn-accent'} ${o.sanity ? 'spd-mk-mind' : ''}`}
                        disabled={why !== null}
                        aria-label={`${meta.name}${o.sanity ? ` for ${o.sanity} sanity` : price ? ` for ${price} gold` : ''}`}
                        onClick={() => useService(o.id, price, `${meta.name}: done.`, undefined, o.sanity)}
                      >{o.refusal ? '—' : o.sanity ? `−${o.sanity} sanity` : price ? `${price}g` : 'Take it'}</button>
                    </div>
                  </section>
                );
              }
              if (o.id === 'restock') {
                const price = o.from ?? 0;
                return (
                  <section key={o.id} className="spd-mk-service">
                    <div className="spd-mk-service-head">
                      <UiIcon name={SERVICE_ICON[o.id]} size={22} />
                      <span className="spd-mk-ware-text"><strong>{meta.name}</strong><span className="spd-hint-line">{meta.text}</span></span>
                      <button className={`spd-btn ${gold >= price ? 'spd-btn-accent' : ''}`} disabled={gold < price} onClick={() => { useService('restock', price, `New wares on the tables for ${price}g.`); setTab('wares'); }}>{price}g</button>
                    </div>
                    {gold < price && <span className="spd-hint-line">Need {price - gold}g more</span>}
                  </section>
                );
              }
              if (o.id === 'scout') {
                const price = o.from ?? 0;
                return (
                  <section key={o.id} className="spd-mk-service">
                    <div className="spd-mk-service-head">
                      <UiIcon name={SERVICE_ICON[o.id]} size={22} />
                      <span className="spd-mk-ware-text"><strong>{meta.name}</strong><span className="spd-hint-line">{meta.text}</span></span>
                    </div>
                    <div className="spd-mk-scout">
                      {SCOUT_KINDS.map((k) => m.scouted?.[k]
                        ? <span key={k} className="spd-mk-report">{m.scouted[k]}</span>
                        : (
                          <button key={k} className={`spd-btn ${gold >= price ? 'spd-btn-accent' : ''}`} disabled={gold < price}
                            onClick={() => act({ type: 'shop_service', service: 'scout', enchant: k, price }, () => engine.useShopService({ service: 'scout', enchant: k, price }), 'Preparation bought for the next floor.')}>
                            {{ danger: 'Dangers (ward + traps)', prize: 'Prizes (vaults + secrets)', way: 'Way down (stairs + oil)' }[k]} · {price}g
                          </button>
                        ))}
                    </div>
                  </section>
                );
              }
              const on = service === o.id;
              const picks = serviceChoices(o.id, floor);
              const choice = picks.find((c) => c.id === enchant);
              const pool = picks.length ? o.targets.filter((t) => choice && (choice.slot === 'any' || choice.slot === t.item.category)) : o.targets;
              return (
                <section key={o.id} className={`spd-mk-service ${on ? 'active' : ''}`}>
                  <button className="spd-mk-service-head" aria-expanded={on} disabled={!o.targets.length} onClick={() => setService(on ? null : o.id)}>
                    <UiIcon name={SERVICE_ICON[o.id]} size={22} />
                    <span className="spd-mk-ware-text"><strong>{meta.name}</strong><span className="spd-hint-line">{meta.text}</span></span>
                    <span className={`spd-mk-from ${o.from !== null && o.from > gold ? 'spd-mk-poor' : ''}`}>{o.from === null ? (o.targets[0]?.refusal ? 'not now' : 'nothing to do') : o.sanity ? `−${o.sanity} sanity` : o.from === 0 ? 'no gold' : `from ${o.from}g`}</span>
                  </button>
                  {on && picks.length > 0 && (
                    <div className="spd-mk-enchants" role="group" aria-label={`${meta.name}: choose one`}>
                      {picks.map((c) => (
                        <button key={c.id} className={`spd-mk-enchant ${enchant === c.id ? 'active' : ''}`} aria-pressed={enchant === c.id} onClick={() => setEnchant(c.id)}>
                          <strong>{c.name}</strong> <span>{c.slot === 'any' ? '' : `${c.slot} · `}{c.text}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {on && pool.length > 0 && (
                    <ul className="spd-mk-targets">
                      {pool.map((t) => {
                        const has = choice !== undefined && carriesChoice(o.id, t.item, choice.id);
                        const why = t.refusal ?? (has ? 'It already carries that.' : o.id === 'imbue' && choice && !imbueResult(t.item, choice.id as GearTheme) ? 'Nothing of that kind fits it.' : gold < t.price ? `Need ${t.price - gold}g more` : null);
                        return (
                          <li key={t.item.id} className="spd-mk-target" style={rarityStyle(t.item)}>
                            <span className="spd-row-icon"><ItemIcon item={t.item} displayColor={engine.getItemDisplayColor(t.item)} size={24} /></span>
                            <span className="spd-mk-ware-text">
                              <span className="spd-rar-name">{name(t.item)}{t.worn ? ' (worn)' : ''}</span>
                              <span className="spd-hint-line">{why ?? serviceNote(o.id, t)}</span>
                            </span>
                            <button
                              className={`spd-btn ${why ? '' : 'spd-btn-accent'}`}
                              disabled={Boolean(why)}
                              aria-label={`${meta.name} ${name(t.item)} for ${t.sanity ? `${t.sanity} sanity` : `${t.price} gold`}`}
                              onClick={() => useService(o.id, t.price, `${meta.name}: ${name(t.item)}, ${t.price}g.`, t)}
                            >{t.sanity ? `−${t.sanity} sanity` : t.price ? `${t.price}g` : 'Agree'}</button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>
              );
            })}
            {!onCoopCommand && (
              <section className="spd-mk-service">
                <header className="spd-mk-service-head">
                  <UiIcon name="salvage" size={22} /> <b>Salvage anvil</b>
                  <span className="spd-hint-line">
                    Scrap: {hero.salvageMaterials?.scrap ?? 0} · Arcane Dust: {hero.salvageMaterials?.arcaneDust ?? 0}
                  </span>
                </header>
                <p className="spd-hint-line">
                  Spend {SCRAP_REINFORCE_COST} Scrap to reinforce gear (+1 up to +{SCRAP_REINFORCE_CAP}), or {DUST_REROLL_COST} Arcane Dust to change one property for another of its kind (twice an item at most).
                </p>
                <ul className="spd-mk-targets">
                  {[hero.equipment.weapon, hero.equipment.armor, ...hero.inventory.filter((i) => i.category === 'weapon' || i.category === 'armor')]
                    .filter((i): i is Item => Boolean(i))
                    .slice(0, 6)
                    .map((it) => {
                      const canScrap = (hero.salvageMaterials?.scrap ?? 0) >= SCRAP_REINFORCE_COST && it.level < SCRAP_REINFORCE_CAP;
                      const canDust = (hero.salvageMaterials?.arcaneDust ?? 0) >= DUST_REROLL_COST && engine.isItemIdentified(it) && retuneRefusal(it) === null;
                      return (
                        <li key={it.id} className="spd-mk-target">
                          <span className="spd-row-icon"><ItemIcon item={it} displayColor={engine.getItemDisplayColor(it)} size={22} /></span>
                          <span className="spd-mk-ware-text">{name(it)}</span>
                          <button
                            className="spd-btn"
                            disabled={!canScrap}
                            onClick={() => { engine.craftReinforceWithScrap(it.id); onRefresh(); }}
                          >
                            Reinforce · {SCRAP_REINFORCE_COST} Scrap
                          </button>
                          <button
                            className="spd-btn"
                            disabled={!canDust}
                            onClick={() => { engine.craftRerollAffixes(it.id); onRefresh(); }}
                          >
                            Retune · {DUST_REROLL_COST} Dust
                          </button>
                        </li>
                      );
                    })}
                </ul>
              </section>
            )}
          </div>
        )}

        {tab === 'buyback' && (
          <ul className="spd-mk-list">
            {buyback.length === 0 && <li className="spd-hint-line">Nothing sold here yet. What you sell waits here at the price you got for it.</li>}
            {buyback.map((b) => (
              <li key={b.item.id} className="spd-mk-target" style={rarityStyle(b.item)}>
                <span className="spd-row-icon"><ItemIcon item={b.item} displayColor={engine.getItemDisplayColor(b.item)} size={24} /></span>
                <span className="spd-mk-ware-text"><span className="spd-rar-name">{name(b.item)} <RarityTag item={b.item} compact /></span></span>
                <button className="spd-btn" disabled={gold < b.price} onClick={() => buyBack([b.item.id], `Bought back ${name(b.item)} for ${b.price}g.`)}>Buy back · {b.price}g</button>
              </li>
            ))}
          </ul>
        )}

        {tab === 'sell' && (hero.inventory.length === 0 ? (
          <p className="spd-hint-line">Your backpack has nothing to sell.</p>
        ) : (
          <>
            <div className="spd-sell-tools">
              <button className="spd-btn spd-btn-accent" disabled={!junk.length} onClick={() => sell(junk, true)}>
                {junk.length ? `Sell all junk (${junk.length}) · +${total(junk)}g` : 'No junk to sell'}
              </button>
              {weaker.length > 0 && (
                <button className="spd-btn" title="Weaker than what you wear, and with no property of its own. Nothing is sold until you say so." onClick={() => setPicked(new Set([...picked, ...weaker.map((r) => r.it.id)]))}>
                  Tick weaker gear ({weaker.length})
                </button>
              )}
              {chosen.length > 0 && <button className="spd-chip-btn" onClick={() => setPicked(new Set())}>Clear ({chosen.length})</button>}
            </div>
            <div className="spd-mk-sift">
              <Chips items={hero.inventory} value={sellKind} onPick={setSellKind} label="Show items" />
              {hero.inventory.length > 8 && <input type="search" className="spd-mk-find" placeholder="Find an item" aria-label="Find an item to sell" value={find} onChange={(e) => setFind(e.target.value)} />}
            </div>
            {listed.length === 0 && <p className="spd-hint-line">Nothing you carry matches.</p>}
            <ul className="spd-sell-list" aria-label="Items to sell">
              {listed.map(({ it, refusal, guard, ev, unit, price, extra, junk: isJunk }) => (
                <li key={it.id} className={`spd-sell-row ${picked.has(it.id) ? 'selected' : ''} ${guard ? 'spd-sell-guarded' : ''}`} style={rarityStyle(it)}>
                  <label className="spd-sell-pick">
                    <input
                      type="checkbox"
                      checked={picked.has(it.id) && !guard}
                      disabled={Boolean(guard)}
                      onChange={() => {
                        const next = new Set(picked);
                        if (!next.delete(it.id)) next.add(it.id);
                        setPicked(next);
                      }}
                      aria-label={`Select ${name(it)}`}
                    />
                  </label>
                  <span className="spd-row-icon"><ItemIcon item={it} displayColor={engine.getItemDisplayColor(it)} size={22} /></span>
                  <button className="spd-row-main" aria-expanded={openSale === it.id} aria-label={`About ${name(it)}`} onClick={() => setOpenSale(openSale === it.id ? null : it.id)}>
                    <span className="spd-row-name spd-rar-name">{name(it)}</span>
                    <span className="spd-row-sub">
                      <RarityTag item={it} compact /> <VerdictTag verdict={isJunk && ev.verdict !== 'junk' ? 'junk' : ev.verdict} />
                      {extra ? <span className="spd-mk-up" title={`${def.name}s pay extra for this`}>▲ pays extra</span> : null}
                      {guard ? <span className="spd-guard"><UiIcon name="lock" size={11} /> {guard}</span> : null}
                    </span>
                  </button>
                  <span className="spd-row-side">
                    <button
                      className={`spd-chip-btn ${it.junk ? 'active' : ''}`}
                      aria-pressed={Boolean(it.junk)}
                      aria-label={`Mark ${name(it)} for sale later`}
                      title={it.locked ? 'Take the protection off first' : 'Junk: goes with the next "Sell all junk"'}
                      disabled={Boolean(it.locked) || Boolean(refusal)}
                      onClick={() => mark(it, 'junk', !it.junk)}
                    ><UiIcon name="trash" size={15} /></button>
                    <button
                      className="spd-btn spd-sell-one"
                      disabled={Boolean(refusal)}
                      title={refusal ?? `Sell ${it.quantity > 1 ? 'the stack' : 'it'} for ${price}g`}
                      aria-label={`Sell ${name(it)} for ${price} gold`}
                      onClick={() => sell([rows.find((r) => r.it.id === it.id)!], false)}
                    >+{price}g</button>
                  </span>
                  {openSale === it.id && (
                    <div className="spd-mk-detail">
                      <ItemDetails engine={engine} item={it} evaluation={ev} headless brief coop={Boolean(onCoopCommand)} />
                      <div className="tw-more-row">
                        <button className={`spd-chip-btn ${it.locked ? 'active' : ''}`} aria-pressed={Boolean(it.locked)} title="Protected items are never sold, dropped or salvaged." onClick={() => mark(it, 'locked', !it.locked)}>
                          <UiIcon name="lock" size={13} /> {it.locked ? 'Protected' : 'Protect'}
                        </button>
                        <button className={`spd-chip-btn ${it.favorite ? 'active' : ''}`} aria-pressed={Boolean(it.favorite)} title="Kept out of every bulk sale" onClick={() => mark(it, 'favorite', !it.favorite)}>★ Favourite</button>
                        {it.quantity > 1 && (
                          <button
                            className="spd-chip-btn"
                            disabled={Boolean(refusal)}
                            aria-label={`Sell one ${engine.getDisplayName(it)} for ${unit} gold`}
                            onClick={() => act({ type: 'sell_item', itemId: it.id }, () => engine.sellItem(it.id), `Sold one ${engine.getDisplayName(it)} for ${unit}g.`)}
                          >Sell one · +{unit}g</button>
                        )}
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
            <div className="spd-sell-footer">
              <span>{chosen.length ? `${chosen.length} ticked. Purse: ${gold}g → ${gold + total(chosen)}g` : 'Tick items to sell several at once.'}</span>
              <button className="spd-btn spd-btn-accent" disabled={!chosen.length} onClick={() => sell(chosen, true)}>Sell ticked{chosen.length ? ` · +${total(chosen)}g` : ''}</button>
            </div>
          </>
        ))}
      </div>
    </div>
  );
};
