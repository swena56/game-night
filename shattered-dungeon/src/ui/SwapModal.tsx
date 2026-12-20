/**
 * Full-backpack swap sheet (QoL update 2026-12-20). Stepping onto a find with a full pack opens this instead of a
 * "pack full" line: the find is shown in full, every carried item it could replace is listed with how it compares,
 * and one tap picks the item to leave, a second confirms. The left item goes on the floor (never destroyed), the
 * exchange is one atomic command (swap_ground), and Cancel changes nothing and takes no turn.
 */
import React, { useEffect, useMemo, useState } from 'react';
import type { GameEngine } from '../core/engine';
import type { Item } from '../core/types';
import { canFit, packCapacity, slotsUsed } from '../core/inventoryRules';
import { evaluateItem, groupKey } from '../core/itemEval';
import { hasRarity } from '../core/itemRarity';
import { getArmorDrRange, getWeaponDamageRange } from '../core/content';
import {
  filterCandidates,
  previewSwap,
  sortCandidates,
  suggestedCandidate,
  swapCandidates,
  type SwapCandidate,
  type SwapDelta,
  type SwapFilter,
  type SwapSort,
} from '../core/swapCompare';
import { ItemIcon, getCategoryDisplayLabel } from './ItemIcon';
import { AffixList, RarityTag, VerdictTag, rarityStyle } from './inventoryUi';
import { UiIcon } from './UiIcon';

/** Finds under the hero that don't fit in the pack (what the sheet offers to swap for). */
export function unfittedHere(engine: GameEngine): Item[] {
  const hero = engine.state.hero;
  return engine.groundItemsHere().filter((it) => !canFit(hero, it));
}

let lastSort: SwapSort = 'suggested';
let lastFilter: SwapFilter = 'all';

export interface SwapModalProps {
  engine: GameEngine;
  /** The finds on offer (unfittedHere, minus what the player just left here themselves). */
  finds: Item[];
  /** Take the ground item, leave the carried one on the floor (coop command or local engine call). */
  onSwap: (groundItemId: string, dropItemId: string) => void;
  onClose: () => void;
  /** Open the full backpack instead (for marking, salvaging, using things). */
  onOpenBag?: () => void;
}

function statLine(engine: GameEngine, it: Item): string {
  const known = engine.isItemIdentified(it);
  if (it.category === 'weapon') {
    const r = getWeaponDamageRange(known ? it : { ...it, level: 0 });
    return `${r.min}–${r.max} dmg`;
  }
  if (it.category === 'armor') {
    const r = getArmorDrRange(known ? it : { ...it, level: 0 });
    return `${r.min}–${r.max} DR`;
  }
  if (it.maxCharges) return `${it.charges ?? 0}/${it.maxCharges} charges`;
  return getCategoryDisplayLabel(it);
}

const DeltaChip: React.FC<{ d: SwapDelta }> = ({ d }) => {
  const sign = d.diff > 0 ? '+' : '−';
  const mag = Math.abs(d.diff);
  const text = d.label === 'g' ? `${sign}${mag}g` : d.label === 'tier' ? `${sign}${mag} tier` : `${sign}${mag} ${d.label}`;
  return (
    <span className={`spd-swap-delta ${d.better ? 'up' : 'down'}`} title={d.uncertain ? 'Unidentified: assumes +0' : undefined}>
      {d.better ? '▲' : '▼'} {text}
      {d.uncertain ? '?' : ''}
    </span>
  );
};

export const SwapModal: React.FC<SwapModalProps> = ({ engine, finds, onSwap, onClose, onOpenBag }) => {
  const hero = engine.state.hero;
  const [foundId, setFoundId] = useState<string | null>(finds[0]?.id ?? null);
  const found = finds.find((f) => f.id === foundId) ?? finds[0];
  const [sort, setSortRaw] = useState<SwapSort>(lastSort);
  const [filter, setFilterRaw] = useState<SwapFilter>(lastFilter);
  const [pickId, setPickId] = useState<string | null>(null);
  const setSort = (v: SwapSort) => { lastSort = v; setSortRaw(v); };
  const setFilter = (v: SwapFilter) => { lastFilter = v; setFilterRaw(v); };

  // nothing left to decide (picked up, swapped, walked away): close
  useEffect(() => {
    if (!found) onClose();
  }, [found, onClose]);

  const ctx = engine.evalCtx;
  const all = useMemo(() => (found ? swapCandidates(hero, found, ctx) : []), [found, hero, ctx, hero.inventory.length]);
  const suggested = suggestedCandidate(all);
  // identical carried gear shows as one row with a count (phones: no scrolling past twenty daggers)
  const list: { c: SwapCandidate; count: number }[] = [];
  const byKey = new Map<string, { c: SwapCandidate; count: number }>();
  for (const c of sortCandidates(filterCandidates(all, found ?? ({} as Item), filter), sort, hero, ctx)) {
    const it = c.item;
    const k = it.stackable || !hasRarity(it) ? `id:${it.id}` : `${groupKey(it)}|${it.locked ? 'L' : ''}${it.favorite ? 'F' : ''}${it.junk ? 'J' : ''}|${engine.isItemIdentified(it)}`;
    const g = byKey.get(k);
    if (g) g.count++;
    else {
      const ng = { c, count: 1 };
      byKey.set(k, ng);
      list.push(ng);
    }
  }
  const picked = all.find((c) => c.item.id === pickId) ?? null;
  const preview = found && picked ? previewSwap(hero, engine.getFloor(), found.id, picked.item.id) : null;

  if (!found) return null;
  const foundEval = hasRarity(found) ? evaluateItem(hero, found, ctx) : null;
  const known = engine.isItemIdentified(found);
  const name = (it: Item) => engine.getDisplayName(it);

  const confirm = () => {
    if (!picked || !preview?.ok) return;
    onSwap(found.id, picked.item.id);
    setPickId(null);
  };

  const row = ({ c, count }: { c: SwapCandidate; count: number }) => {
    const it = c.item;
    const sel = pickId === it.id;
    const v = c.verdict;
    return (
      <li key={it.id}>
        <button
          className={`spd-swap-row ${sel ? 'selected' : ''} ${c.blocked ? 'blocked' : ''}`}
          style={rarityStyle(it)}
          disabled={Boolean(c.blocked)}
          aria-pressed={sel}
          aria-label={`${name(it)}${it.quantity > 1 ? `, ${it.quantity}` : ''}${c.blocked ? `, ${c.blocked}` : ''}${suggested?.item.id === it.id ? ', suggested' : ''}`}
          onClick={() => setPickId(sel ? null : it.id)}
          onDoubleClick={() => { setPickId(it.id); }}
        >
          <span className="spd-swap-row-icon"><ItemIcon item={it} displayColor={engine.getItemDisplayColor(it)} size={24} /></span>
          <span className="spd-swap-row-main">
            <span className="spd-swap-row-name spd-rar-name">
              {name(it)}
              {it.quantity > 1 ? ` ×${it.quantity}` : ''}
              {count > 1 && <span className="spd-swap-copies"> · {count} carried</span>}
            </span>
            <span className="spd-swap-row-sub">
              <RarityTag item={it} compact /> {statLine(engine, it)}
              {suggested?.item.id === it.id && <span className="spd-swap-suggest">Suggested</span>}
              {c.blocked && <span className="spd-swap-blocked">🔒 {c.blocked}</span>}
            </span>
          </span>
          <span className="spd-swap-row-side">
            <span className="spd-swap-deltas" aria-label="Found item compared with this one">
              {c.deltas.slice(0, 3).map((d) => <DeltaChip key={d.label} d={d} />)}
            </span>
            {v !== 'none' && <VerdictTag verdict={v} compact />}
          </span>
        </button>
      </li>
    );
  };

  return (
    <div className="spd-modal-backdrop spd-swap-backdrop" onClick={onClose} data-testid="swap-modal">
      <div className="spd-modal spd-swap" role="dialog" aria-modal="true" aria-labelledby="spd-swap-title" onClick={(e) => e.stopPropagation()}>
        <div className="spd-modal-head spd-swap-head">
          <h3 id="spd-swap-title"><UiIcon name="bag" size={16} /> Backpack full</h3>
          <span className="spd-hint-line">{slotsUsed(hero.inventory)}/{packCapacity(hero)} slots</span>
          <button className="spd-btn spd-btn-icon" onClick={onClose} aria-label="Cancel: leave it on the floor"><UiIcon name="close" size={14} /></button>
        </div>

        {finds.length > 1 && (
          <div className="spd-swap-finds" role="tablist" aria-label="Items on the floor here">
            {finds.map((f) => (
              <button key={f.id} role="tab" aria-selected={f.id === found.id} className={`spd-swap-find-tab ${f.id === found.id ? 'active' : ''}`} style={rarityStyle(f)} onClick={() => { setFoundId(f.id); setPickId(null); }}>
                <ItemIcon item={f} displayColor={engine.getItemDisplayColor(f)} size={18} /> <span className="spd-rar-name">{name(f)}</span>
              </button>
            ))}
          </div>
        )}

        <div className="spd-swap-found" style={rarityStyle(found)}>
          <div className="spd-swap-found-icon"><ItemIcon item={found} displayColor={engine.getItemDisplayColor(found)} size={44} /></div>
          <div className="spd-swap-found-body">
            <div className="spd-swap-found-name spd-rar-name">{name(found)}{found.quantity > 1 ? ` ×${found.quantity}` : ''}</div>
            <div className="spd-swap-found-meta">
              <RarityTag item={found} /> <span className="spd-cat-chip">{getCategoryDisplayLabel(found)}</span>
              <span className="spd-swap-stat">{statLine(engine, found)}</span>
              {!known && hasRarity(found) && <span className="spd-prop-chip spd-prop-unid">? Unidentified</span>}
              {foundEval && foundEval.verdict !== 'none' && <VerdictTag verdict={foundEval.verdict} compact />}
            </div>
            {foundEval && foundEval.reasons.length > 0 && <div className="spd-swap-reasons">{foundEval.reasons.join(' ')}</div>}
            <AffixList item={found} known={known} />
            <p className="spd-swap-desc">{known ? found.description : 'Unidentified: use it or read a Scroll of Identify to learn what it is.'}</p>
          </div>
        </div>

        <div className="spd-swap-tools">
          <div className="spd-swap-filters" role="group" aria-label="Show">
            {([
              ['all', 'All'],
              ['same', `Same type`],
              ['junk', 'Junk & weaker'],
            ] as const).map(([k, label]) => (
              <button key={k} className={`spd-chip-btn ${filter === k ? 'active' : ''}`} aria-pressed={filter === k} onClick={() => setFilter(k)}>{label}</button>
            ))}
          </div>
          <label className="spd-inv-sort">
            <span className="spd-sr-only">Sort by</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as SwapSort)} aria-label="Sort by">
              <option value="suggested">Sort: Least needed</option>
              <option value="rarity">Sort: Rarity</option>
              <option value="type">Sort: Type</option>
              <option value="value">Sort: Value</option>
              <option value="useful">Sort: Usefulness</option>
            </select>
          </label>
        </div>

        <ul className="spd-swap-list" aria-label="Choose what to leave behind">
          {list.length === 0 ? <li className="spd-hint-line spd-swap-empty">Nothing matches. <button className="spd-btn" onClick={() => setFilter('all')}>Show all</button></li> : list.map(row)}
        </ul>

        <div className="spd-swap-preview" aria-live="polite">
          {picked && preview ? (
            preview.ok ? (
              <span className="spd-swap-preview-text">
                Take <b className="spd-rar-name" style={rarityStyle(found)}>{name(found)}</b> · leave <b className="spd-rar-name" style={rarityStyle(picked.item)}>{name(picked.item)}{picked.item.quantity > 1 ? ` ×${picked.item.quantity}` : ''}</b> on the floor
                <span className="spd-hint-line"> · {preview.usedAfter}/{preview.capacity} slots</span>
              </span>
            ) : (
              <span className="spd-swap-preview-text spd-swap-refuse"><UiIcon name="warning" size={14} /> {preview.reason}</span>
            )
          ) : (
            <span className="spd-swap-preview-text spd-hint-line">
              {suggested ? <>Pick what to leave behind. <button className="spd-link-btn" onClick={() => setPickId(suggested.item.id)}>Use the suggestion ({name(suggested.item)})</button></> : 'Pick what to leave behind. It stays on the floor here.'}
            </span>
          )}
          <div className="spd-swap-actions">
            {onOpenBag && <button className="spd-btn" onClick={onOpenBag}>Open bag</button>}
            <button className="spd-btn" onClick={onClose}>Cancel</button>
            <button className="spd-btn spd-btn-accent" data-testid="swap-confirm" disabled={!preview?.ok} onClick={confirm}>Swap</button>
          </div>
        </div>
      </div>
    </div>
  );
};
