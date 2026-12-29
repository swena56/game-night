/**
 * A Rare or better piece of gear just went into the bag: what it does, how it compares, and what to do with it, without
 * opening the bag. It never takes a turn by itself, never stops a walk, and stays out of a fight.
 */
import React, { useRef, useState } from 'react';
import type { GameEngine } from '../core/engine';
import { isWearable, ownItem, wornItems } from '../core/equipment';
import { planParting, salvageRefusal, salvageValue } from '../core/inventoryRules';
import { hasRarity, itemRarity, rarityRank } from '../core/itemRarity';
import type { Item } from '../core/types';
import { ItemDetails } from './ItemDetails';
import { UiIcon } from './UiIcon';

/** From Rare up. */
const FROM_RANK = 2;
/** How long an unanswered card waits, in turns. */
const WAITS = 60;

const worthACard = (it: Item) => isWearable(it) && hasRarity(it) && rarityRank(itemRarity(it)) >= FROM_RANK && !it.junk;

interface Seen { run: string; ids: Set<string>; offers: { id: string; turn: number }[] }

/**
 * Which find to show, if any. Everything held when a run is opened, and everything that comes in while a window is open
 * (bought, unwrapped, put on and taken off again), has been seen already.
 */
export function useFindCard(engine: GameEngine | null, quiet: boolean): { item: Item | null; dismiss: () => void } {
  const [, again] = useState(0);
  const seen = useRef<Seen>({ run: '', ids: new Set(), offers: [] });
  if (!engine) return { item: null, dismiss: () => undefined };
  const { hero, turn, config } = engine.state;
  const s = seen.current;
  const held = [...hero.inventory, ...wornItems(hero)];
  const run = `${config.seed}|${hero.id}`;
  if (s.run !== run || quiet) {
    if (s.run !== run) s.offers = [];
    s.run = run;
    for (const it of held) s.ids.add(it.id);
  } else {
    for (const it of held) {
      if (s.ids.has(it.id)) continue;
      s.ids.add(it.id);
      if (worthACard(it) && hero.inventory.includes(it)) s.offers.push({ id: it.id, turn });
    }
  }
  s.offers = s.offers.filter((o) => turn - o.turn <= WAITS && turn >= o.turn && hero.inventory.some((it) => it.id === o.id && !it.junk));
  const top = s.offers[s.offers.length - 1];
  return {
    item: top ? ownItem(hero, top.id) ?? null : null,
    dismiss: () => { s.offers = s.offers.filter((o) => o !== top); again((n) => n + 1); },
  };
}

export const FindCard: React.FC<{
  engine: GameEngine;
  item: Item;
  coop: boolean;
  onWear: () => void;
  onKeep: () => void;
  onSalvage: () => void;
}> = ({ engine, item, coop, onWear, onKeep, onSalvage }) => {
  const [sure, setSure] = useState<string | null>(null);
  const hero = engine.state.hero;
  const asks = planParting(hero, [item], engine.evalCtx, 'salvage').doubts.length > 0;
  return (
    <section className="spd-find-card" data-testid="find-card" aria-label={`Found: ${engine.getDisplayName(item)}`}>
      <div className="spd-find-body">
        <ItemDetails engine={engine} item={item} evaluation={engine.evaluateItem(item)} coop={coop} brief />
      </div>
      <div className="spd-find-acts">
        <button className="spd-btn spd-btn-accent" onClick={onWear}>Wear</button>
        <button className="spd-btn" onClick={onKeep}>Keep</button>
        {!salvageRefusal(item) && (
          <button className="spd-btn" onClick={() => (asks && sure !== item.id ? setSure(item.id) : onSalvage())}>
            <UiIcon name="salvage" size={14} /> {sure === item.id ? 'Sure? ' : ''}Salvage (+{salvageValue(item)}g)
          </button>
        )}
      </div>
    </section>
  );
};
