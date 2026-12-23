/**
 * The merchant's screen: wares, services, selling and buyback. Every price shown comes from the same shared rules the
 * engines charge by (core/economy.ts, merchantStock.ts, merchantServices.ts); nothing is priced here.
 */
import { upgradePreview } from './upgradePreview';
import React, { useEffect, useRef, useState } from 'react';
import type { PlayerCommand } from '../core/coopTypes';
import { ECONOMY, MERCHANT_DEFS, type ServiceId } from '../core/economy';
import type { GameEngine } from '../core/engine';
import { bulkProtection, leastUseful, sellRefusal, slotsUsed, unitSalePrice } from '../core/inventoryRules';
import type { StatDelta } from '../core/itemEval';
import { hasRarity, RARITY_DEFS, retuneRefusal, retuneTarget } from '../core/itemRarity';
import { buyRefusal } from '../core/merchant';
import { DUST_REROLL_COST, SCRAP_REINFORCE_CAP, SCRAP_REINFORCE_COST } from '../core/crafting';
import { GAMBLE_TIERS, type GambleTier } from '../core/gambling';
import { ENCHANT_TEXT, holdDeposit, isGlyph, SCOUT_KINDS, SERVICE_META, type ServiceTarget } from '../core/merchantServices';
import { merchantOf } from '../core/merchantStock';
import type { Item, ShopItem } from '../core/types';
import { moveFocus } from './focusNav';
import { GoldCount } from './GoldCount';
import { ItemIcon } from './ItemIcon';
import { AffixList, ComparisonTable, rarityOf, rarityStyle, RarityTag, VerdictTag } from './inventoryUi';
import { UiIcon } from './UiIcon';

type Tab = 'wares' | 'services' | 'sell' | 'buyback';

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
    act(
      { type: 'buy_shop', index, itemId: id, ...(tradeIn ? { tradeInId: tradeIn.id } : {}) },
      () => engine.buyShopItem(index, id, tradeIn?.id),
      `Bought ${name(si.item)} for ${si.price}g${tradeIn ? `, trading in ${name(tradeIn)}` : ''}.`
    );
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
              {si.isDeal && <span className="spd-deal-tag">DEAL</span>}
              {it.cursed && <span className="spd-mk-cursed">☠ Cursed</span>}
              {hasRarity(it) && <VerdictTag verdict={ev.verdict} />}
            </span>
            {expanded ? <span className="spd-hint-line">{it.description}</span> : <Glance deltas={ev.deltas} />}
            {!expanded && !ev.deltas.some((d) => d.dir !== 0 && d.vs !== undefined) && <span className="spd-hint-line spd-mk-one">{it.description}</span>}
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
            {trade ? `⇄ ${si.price - credit}g` : `${short > 0 ? '' : 'Buy · '}${si.price}g`}
          </button>
          {short > 0 && <span className="spd-hint-line">Need {short}g more</span>}
          {si.held && <span className="spd-hint-line">Held for you</span>}
          {short > 0 && deposit !== null && deposit <= gold && (
            <button className="spd-btn spd-btn-sm" title={SERVICE_META.hold.text} onClick={() => act({ type: 'shop_service', service: 'hold', itemId: it.id, price: deposit }, () => engine.useShopService({ service: 'hold', itemId: it.id, price: deposit }), `${name(it)} is held for you.`)}>
              Hold · {deposit}g
            </button>
          )}
          {trade && <span className="spd-hint-line">Pack full: trades in {name(trade)}</span>}
          {noRoom && !trade && <span className="spd-hint-line">{it.templateId === 'pack_strap' ? 'Backpack is at its largest.' : 'Backpack full.'}</span>}
        </div>
        {expanded && (ev.deltas.length > 0 || (it.affixes?.length ?? 0) > 0) && (
          <div className="spd-mk-detail">
            <AffixList item={it} known hero={hero} floor={floor} />
            <ComparisonTable ev={ev} wornName={wornName(engine, it)} />
          </div>
        )}
      </li>
    );
  };
  const show = floor.shopItems.filter((s) => s.showpiece);
  const goods = floor.shopItems.filter((s) => !s.showpiece && !s.staple);
  const staples = floor.shopItems.filter((s) => s.staple);

  // ---- selling
  const rows = hero.inventory.map((it) => {
    const refusal = sellRefusal(it);
    const guard = refusal ?? bulkProtection(hero, it, ctx);
    const ev = engine.evaluateItem(it);
    const unit = unitSalePrice(it, m.kind);
    return { it, refusal, guard, ev, unit, price: unit * Math.max(1, it.quantity), extra: def.trade.includes(it.category), junk: Boolean(it.junk) || ev.verdict === 'junk' };
  });
  // junk first, then gear by value, consumables last: the rows you came to sell are at the top
  const rowRank = (r: (typeof rows)[number]) => (r.junk && !r.guard ? 0 : hasRarity(r.it) ? (r.guard ? 2 : 1) : 3);
  rows.sort((a, b) => rowRank(a) - rowRank(b) || b.price - a.price);
  const junk = rows.filter((r) => r.junk && !r.guard);
  const total = (rs: typeof rows) => rs.reduce((s, r) => s + r.price, 0);
  // an item can leave the pack (or be locked) while it is ticked: only what may still be sold counts
  const chosen = rows.filter((r) => picked.has(r.it.id) && !r.guard);
  const sell = (rs: typeof rows, bulk: boolean) => {
    const ids = rs.map((r) => r.it.id);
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
  const useService = (id: ServiceId, price: number, text: string, target?: ServiceTarget) =>
    act(
      { type: 'shop_service', service: id, price, ...(target ? { itemId: target.item.id } : {}), ...(id === 'enchant' && enchant ? { enchant } : {}) },
      () => engine.useShopService({ service: id, price, itemId: target?.item.id, enchant: id === 'enchant' ? enchant ?? undefined : undefined }),
      text
    );
  const serviceNote = (id: ServiceId, t: ServiceTarget): string => {
    const it = t.item;
    if (id === 'temper') return engine.isItemIdentified(it) ? [`+${it.level} → +${it.level + 1}`, ...upgradePreview(engine.state.hero, it)].join(' · ') : 'one level better, whatever it is';
    if (id === 'enchant') {
      const now = it.category === 'armor' ? it.glyph : it.enchant;
      return now ? `replaces ${now}` : 'plain';
    }
    if (id === 'rework') {
      const d = retuneTarget(it);
      return d ? `${d.icon} ${d.name}: ${d.text}` : '';
    }
    return id === 'uncurse' || id === 'bargain' ? 'cursed' : 'unidentified';
  };

  const tabs: [Tab, string][] = [
    ['wares', `Wares (${floor.shopItems.length})`],
    ['services', 'Services'],
    ['sell', `Sell${junk.length ? ` · 🗑 ${junk.length}` : ''}`],
    ['buyback', `Buyback (${buyback.length})`],
  ];
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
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
          <h3><span aria-hidden="true">{def.icon}</span> {def.name}</h3>
          <span className="spd-mk-purse" title={onCoopCommand ? "The party's purse" : 'Your purse'}><UiIcon name="gold" size={16} /> <GoldCount value={gold} /></span>
          <button className="spd-btn" onClick={onClose}><UiIcon name="close" size={14} /> Close</button>
        </div>
        <p className="spd-mk-greeting">{def.greeting}</p>

        <div className="spd-mk-tabs" role="tablist" aria-label="Merchant">
          {tabs.map(([t, label]) => (
            <button key={t} role="tab" data-tab={t} aria-selected={tab === t} tabIndex={tab === t ? 0 : -1} className={`spd-mk-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{label}</button>
          ))}
        </div>
        <div className={`spd-mk-note ${note ? `spd-mk-note-${note.tone}` : ''}`} role="status">
          {note ? (
            <>
              <span>{note.tone === 'good' ? '✓' : '✕'} {note.text}</span>
              {note.undo && note.undo.every((id) => floor.buyback?.some((b) => b.item.id === id)) && (
                <button className="spd-chip-btn" onClick={() => buyBack(note.undo!, 'Sale undone.')}>↶ Undo</button>
              )}
            </>
          ) : (
            <span>
            Pack {slotsUsed(hero.inventory)}/{engine.packCapacity()}
            {def.tradeText ? ` · pays extra for ${def.tradeText}` : ''}
            {!onCoopCommand && engine.getMerchantReputation().discountPct > 0
              ? ` · 🤝 Loyalty -${engine.getMerchantReputation().discountPct}%`
              : ''}
          </span>
          )}
        </div>

        {tab === 'wares' && (
          <>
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
                  {haggled === 'none' ? '🎲 Haggle' : haggled === 'success' ? '✓ Prices down 20%' : '✕ Prices up 10%'}
                </button>
                {haggled === 'none' && <span className="spd-hint-line">One try. {Math.round(ECONOMY.buy.haggleChance * 100)}%: everything here 20% cheaper. Otherwise 10% dearer.</span>}
              </div>
            )}
            {!onCoopCommand && (
              <section className="spd-mk-service" style={{ marginTop: 12 }}>
                <header className="spd-mk-service-head">
                  <span>🎲 <b>Shady Curio Chest</b></span>
                </header>
                <p className="spd-hint-line">Wager surplus gold for high-tier gear or a Mythic Awakening Spark.</p>
                <div className="spd-mk-targets" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {(Object.keys(GAMBLE_TIERS) as GambleTier[]).map((tKey) => {
                    const gDef = GAMBLE_TIERS[tKey];
                    return (
                      <button
                        key={tKey}
                        className="spd-btn"
                        disabled={gold < gDef.cost}
                        title={gDef.description}
                        onClick={() => {
                          const r = engine.gambleCurioChest(tKey);
                          setNote(r.ok && r.item ? { text: r.isSpark ? `Jackpot! Won ${name(r.item)}!` : `Won ${name(r.item)}.`, tone: 'good' } : { text: r.reason ?? 'Could not wager.', tone: 'bad' });
                          onRefresh();
                        }}
                      >
                        {gDef.name} · {gDef.cost}g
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
              <p className="spd-mk-edge">⚔️ Your gear is ready for a new edge. <button className="spd-btn spd-btn-accent" onClick={onClose}>Choose it</button></p>
            )}
            {offers.map((o) => {
              const meta = SERVICE_META[o.id];
              if (o.id === 'restock') {
                const price = o.from ?? 0;
                return (
                  <section key={o.id} className="spd-mk-service">
                    <div className="spd-mk-service-head">
                      <span aria-hidden="true">{meta.icon}</span>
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
                      <span aria-hidden="true">{meta.icon}</span>
                      <span className="spd-mk-ware-text"><strong>{meta.name}</strong><span className="spd-hint-line">{meta.text}</span></span>
                    </div>
                    <div className="spd-mk-scout">
                      {SCOUT_KINDS.map((k) => m.scouted?.[k]
                        ? <span key={k} className="spd-mk-report">{m.scouted[k]}</span>
                        : (
                          <button key={k} className={`spd-btn ${gold >= price ? 'spd-btn-accent' : ''}`} disabled={gold < price}
                            onClick={() => act({ type: 'shop_service', service: 'scout', enchant: k, price }, () => engine.useShopService({ service: 'scout', enchant: k, price }), 'Report bought.')}>
                            {{ danger: 'Its dangers', prize: 'Its prizes', way: 'The way through' }[k]} · {price}g
                          </button>
                        ))}
                    </div>
                  </section>
                );
              }
              const on = service === o.id;
              const pool = o.id === 'enchant' ? o.targets.filter((t) => enchant && isGlyph(enchant) === (t.item.category === 'armor')) : o.targets;
              return (
                <section key={o.id} className={`spd-mk-service ${on ? 'active' : ''}`}>
                  <button className="spd-mk-service-head" aria-expanded={on} disabled={!o.targets.length} onClick={() => setService(on ? null : o.id)}>
                    <span aria-hidden="true">{meta.icon}</span>
                    <span className="spd-mk-ware-text"><strong>{meta.name}</strong><span className="spd-hint-line">{meta.text}</span></span>
                    <span className={`spd-mk-from ${o.from !== null && o.from > gold ? 'spd-mk-poor' : ''}`}>{o.from === null ? 'nothing to do' : o.from === 0 ? 'no gold' : `from ${o.from}g`}</span>
                  </button>
                  {on && o.id === 'enchant' && (
                    <div className="spd-mk-enchants" role="group" aria-label="Enchantments on offer">
                      {m.enchants.map((e) => (
                        <button key={e} className={`spd-mk-enchant ${enchant === e ? 'active' : ''}`} aria-pressed={enchant === e} onClick={() => setEnchant(e)}>
                          <strong>{e[0].toUpperCase() + e.slice(1)}</strong> <span>{isGlyph(e) ? 'armor' : 'weapon'} · {ENCHANT_TEXT[e]}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {on && pool.length > 0 && (
                    <ul className="spd-mk-targets">
                      {pool.map((t) => {
                        const has = o.id === 'enchant' && (t.item.category === 'armor' ? t.item.glyph : t.item.enchant) === enchant;
                        const why = t.refusal ?? (has ? 'It already carries that.' : gold < t.price ? `Need ${t.price - gold}g more` : null);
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
                              aria-label={`${meta.name} ${name(t.item)} for ${t.price} gold`}
                              onClick={() => useService(o.id, t.price, `${meta.name}: ${name(t.item)}, ${t.price}g.`, t)}
                            >{t.price ? `${t.price}g` : 'Agree'}</button>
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
                  <span>🛠️ <b>Salvage Anvil</b></span>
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
                            +{SCRAP_REINFORCE_COST} Scrap
                          </button>
                          <button
                            className="spd-btn"
                            disabled={!canDust}
                            onClick={() => { engine.craftRerollAffixes(it.id); onRefresh(); }}
                          >
                            🎲 {DUST_REROLL_COST} Dust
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
                🗑 {junk.length ? `Sell all junk (${junk.length}) · +${total(junk)}g` : 'No junk to sell'}
              </button>
              {chosen.length > 0 && <button className="spd-chip-btn" onClick={() => setPicked(new Set())}>Clear ({chosen.length})</button>}
            </div>
            <ul className="spd-sell-list" aria-label="Items to sell">
              {rows.map(({ it, refusal, guard, ev, unit, price, extra, junk: isJunk }) => (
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
                  <span className="spd-row-main">
                    <span className="spd-row-name spd-rar-name">{name(it)}</span>
                    <span className="spd-row-sub">
                      <RarityTag item={it} compact /> <VerdictTag verdict={isJunk && ev.verdict !== 'junk' ? 'junk' : ev.verdict} compact />
                      {extra ? <span className="spd-mk-up" title={`${def.name}s pay extra for this`}> ▲ pays extra</span> : null}
                      {guard ? <span className="spd-guard"> 🛡 {guard}</span> : null}
                    </span>
                  </span>
                  <span className="spd-row-side">
                    <button
                      className={`spd-chip-btn ${it.locked ? 'active' : ''}`}
                      aria-pressed={Boolean(it.locked)}
                      aria-label={it.locked ? 'Unlock' : 'Lock'}
                      title={it.locked ? 'Unlock' : 'Lock: never sold, dropped or salvaged'}
                      onClick={() => {
                        if (onCoopCommand) onCoopCommand({ type: 'item_mark', itemId: it.id, mark: 'locked', on: !it.locked });
                        else engine.setItemMark(it.id, 'locked', !it.locked);
                        onRefresh();
                      }}
                    >🔒</button>
                    {it.quantity > 1 && (
                      <button
                        className="spd-chip-btn"
                        disabled={Boolean(refusal)}
                        aria-label={`Sell one ${engine.getDisplayName(it)} for ${unit} gold`}
                        onClick={() => act({ type: 'sell_item', itemId: it.id }, () => engine.sellItem(it.id), `Sold one ${engine.getDisplayName(it)} for ${unit}g.`)}
                      >1 · {unit}g</button>
                    )}
                    <button
                      className="spd-btn spd-sell-one"
                      disabled={Boolean(refusal)}
                      title={refusal ?? `Sell ${it.quantity > 1 ? 'the stack' : 'it'} for ${price}g`}
                      aria-label={`Sell ${name(it)} for ${price} gold`}
                      onClick={() => sell([rows.find((r) => r.it.id === it.id)!], false)}
                    >+{price}g</button>
                  </span>
                </li>
              ))}
            </ul>
            <div className="spd-sell-footer">
              <span>{chosen.length ? `${chosen.length} ticked` : 'Tick items to sell several at once.'}</span>
              <button className="spd-btn spd-btn-accent" disabled={!chosen.length} onClick={() => sell(chosen, true)}>Sell ticked{chosen.length ? ` · +${total(chosen)}g` : ''}</button>
            </div>
          </>
        ))}
      </div>
    </div>
  );
};

function wornName(engine: GameEngine, it: Item): string | undefined {
  const eq = engine.state.hero.equipment;
  const worn = it.category === 'weapon' ? eq.weapon : it.category === 'armor' ? eq.armor : it.category === 'ring' ? eq.ring : null;
  return worn ? engine.getDisplayName(worn) : undefined;
}
