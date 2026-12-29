/**
 * Dealing with several things in the backpack at once: the bar that says what the picks are worth and does something
 * with them, and the small helpers behind picking and the arrow keys. The rules are in core/inventoryRules.ts.
 */
import React, { useState } from 'react';
import type { Item } from '../core/types';
import type { PartingPlan } from '../core/inventoryRules';
import { UiIcon } from './UiIcon';

export interface PicksBarProps {
  items: Item[];
  /** picks the filters are hiding: they still count */
  hidden: number;
  salvage: PartingPlan;
  /** scrap and dust, in words; empty where salvage gives none */
  mats: string;
  /** null away from a merchant */
  sell: PartingPlan | null;
  /** what any merchant would pay for what can be salvaged */
  resale: number;
  allShown: boolean;
  nameOf: (item: Item) => string;
  onToggleShown: () => void;
  onSalvage: (ids: string[]) => void;
  onSell: (ids: string[]) => void;
  onMark: (mark: 'locked' | 'junk', on: boolean) => void;
  onDone: () => void;
}

const things = (n: number) => `${n} ${n === 1 ? 'item' : 'items'}`;

/** Goes at once when nothing in it could be missed; otherwise names what might be, and asks. */
export const PicksBar: React.FC<PicksBarProps> = ({ items, hidden, salvage, mats, sell, resale, allShown, nameOf, onToggleShown, onSalvage, onSell, onMark, onDone }) => {
  const picks = items.map((i) => i.id).join();
  // the question belongs to the picks it was asked about: change them and it is gone
  const [asked, setAsked] = useState<{ how: 'salvage' | 'sell'; picks: string } | null>(null);
  const how = asked?.picks === picks ? asked.how : null;
  const plan = how === 'sell' ? sell : how === 'salvage' ? salvage : null;
  const go = (which: 'salvage' | 'sell', p: PartingPlan) => (which === 'sell' ? onSell : onSalvage)(p.ids);
  // a double tap on the same button only asks: the answer has a button of its own
  const start = (which: 'salvage' | 'sell', p: PartingPlan) => (p.doubts.length ? setAsked({ how: which, picks }) : go(which, p));
  const none = items.length === 0;
  const allLocked = !none && items.every((i) => i.locked);
  const markable = items.filter((i) => !i.locked);
  const allJunk = markable.length > 0 && markable.every((i) => i.junk);
  const kept = sell ? Math.min(sell.kept, salvage.kept) : salvage.kept;
  return (
    <div className="spd-picks has-ask" role="region" aria-label="Picked items" data-testid="picks-bar">
      {plan && how && (
        <div className="tw-ask-pop" role="group" aria-label={`${how === 'sell' ? 'Sell' : 'Salvage'} these?`} data-testid="picks-ask">
          <b>{how === 'sell' ? 'Sell' : 'Salvage'} {things(plan.ids.length)}?</b>
          <ul className="spd-picks-doubts">
            {plan.doubts.slice(0, 5).map(({ item, why }) => <li key={item.id}><b>{nameOf(item)}</b>: {why}</li>)}
            {plan.doubts.length > 5 && <li>and {plan.doubts.length - 5} more like these</li>}
          </ul>
          <div className="tw-ask-acts">
            <button className="spd-btn" onClick={() => setAsked(null)}>Keep them</button>
            <button className="spd-btn spd-btn-ghost-danger" onClick={() => go(how, plan)}>{how === 'sell' ? 'Sell' : 'Salvage'} (+{plan.gold}g)</button>
          </div>
        </div>
      )}
      <div className="spd-picks-line">
        <span role="status">
          {none ? 'Tap items to pick them.' : <><b>{items.length} picked</b>{hidden > 0 ? `, ${hidden} not shown` : ''}{salvage.slots > 0 ? ` · frees ${salvage.slots} slot${salvage.slots === 1 ? '' : 's'}` : ''}</>}
        </span>
        <button className="spd-btn" onClick={onToggleShown}>{allShown ? 'Pick none' : 'Pick all'}</button>
        <button className="spd-btn" onClick={onDone} data-testid="picks-done">Done</button>
      </div>
      <div className="spd-picks-acts">
        {sell && (
          <button className="spd-btn spd-btn-accent" disabled={!sell.ids.length} onClick={() => start('sell', sell)}>
            <UiIcon name="gold" size={14} /> Sell{sell.ids.length ? ` ${sell.ids.length} (+${sell.gold}g)` : ''}
          </button>
        )}
        <button className={`spd-btn ${sell ? '' : 'spd-btn-accent'}`} disabled={!salvage.ids.length} onClick={() => start('salvage', salvage)} data-testid="picks-salvage">
          <UiIcon name="salvage" size={14} /> Salvage{salvage.ids.length ? ` ${salvage.ids.length} (+${salvage.gold}g)` : ''}
        </button>
        <button className="spd-btn" disabled={none} aria-pressed={allLocked} onClick={() => onMark('locked', !allLocked)}>
          <UiIcon name="lock" size={14} /> {allLocked ? 'Unprotect' : 'Protect'}
        </button>
        <button className="spd-btn" disabled={!markable.length} aria-pressed={allJunk} onClick={() => onMark('junk', !allJunk)}>
          <UiIcon name="trash" size={14} /> {allJunk ? 'Not junk' : 'Junk'}
        </button>
      </div>
      {(kept > 0 || (salvage.ids.length > 0 && !sell)) && (
        <span className="spd-hint-line">
          {salvage.ids.length > 0 && !sell && `Salvage gives ${salvage.gold}g${mats}. A merchant would pay ${resale}g.`}
          {kept > 0 && ` ${things(kept)} can't go: protected or bound to you.`}
        </span>
      )}
    </div>
  );
};

export interface Box { left: number; top: number; right: number; bottom: number }

/** The nearest box in a direction, favouring the same row or column. -1 when there is nothing that way. */
export function nearestBox(boxes: readonly Box[], from: number, dx: number, dy: number, anyRow = false): number {
  const mid = (b: Box) => ({ x: (b.left + b.right) / 2, y: (b.top + b.bottom) / 2 });
  const o = mid(boxes[from]);
  let best = -1;
  let bestScore = Infinity;
  boxes.forEach((b, i) => {
    if (i === from) return;
    const m = mid(b);
    const along = (m.x - o.x) * dx + (m.y - o.y) * dy;
    const across = Math.abs((m.x - o.x) * dy) + Math.abs((m.y - o.y) * dx);
    // sideways stays in its row
    if (along <= 1 || (dx !== 0 && !anyRow && across > (boxes[from].bottom - boxes[from].top) / 2)) return;
    const score = along + across * 2;
    if (score < bestScore) {
      bestScore = score;
      best = i;
    }
  });
  return best;
}

const ARROWS: Record<string, [number, number]> = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] };

/** Through the area the item is in (worn, bag, pouches), then on to an area that lies wholly that way. */
function nextCard(cards: readonly HTMLElement[], from: number, dx: number, dy: number): HTMLElement {
  const here = cards[from];
  const area = here.closest('section');
  const go = (among: readonly HTMLElement[], anyRow = false) => {
    const list = [here, ...among.filter((c) => c !== here)];
    const to = nearestBox(list.map((c) => c.getBoundingClientRect()), 0, dx, dy, anyRow);
    return to < 0 ? null : list[to];
  };
  const inside = go(cards.filter((c) => c.closest('section') === area));
  if (inside) return inside;
  const a = area?.getBoundingClientRect();
  return go(cards.filter((c) => {
    const b = c.closest('section')?.getBoundingClientRect();
    if (!a || !b || c.closest('section') === area) return false;
    return dx > 0 ? b.left >= a.right - 1 : dx < 0 ? b.right <= a.left + 1 : dy > 0 ? b.top >= a.bottom - 1 : b.bottom <= a.top + 1;
  }), true) ?? here;
}

/** Move the focus to the next item in the pressed direction. Returns the id it landed on. */
export function moveInBag(root: HTMLElement, key: string, selectedId?: string): string | null {
  const dir = ARROWS[key.toLowerCase()];
  if (!dir) return null;
  const cards = [...root.querySelectorAll<HTMLElement>('[data-bag-id]:not(:disabled)')].filter((c) => c.getClientRects().length);
  if (!cards.length) return null;
  let from = cards.indexOf(document.activeElement as HTMLElement);
  if (from < 0) from = cards.findIndex((c) => c.dataset.bagId === selectedId);
  const card = from < 0 ? cards[0] : nextCard(cards, from, dir[0], dir[1]);
  card.focus();
  card.scrollIntoView({ block: 'nearest' });
  return card.dataset.bagId ?? null;
}
