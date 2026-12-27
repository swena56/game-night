import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import { createItemFromTemplate } from '../src/core/content';
import { addToPack } from '../src/core/inventoryRules';
import type { Rarity } from '../src/core/itemRarity';
import { FindCard, useFindCard } from '../src/ui/FindCard';

const game = (seed = 'FIND') => new GameEngine({ seed, heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
const piece = (id: string, rarity: Rarity, tpl = 'sword') => ({ ...createItemFromTemplate(tpl, id, { identified: true }), rarity });

/** The hook without a page: the same three cells of memory from one call to the next. */
function watch() {
  const cells: unknown[] = [];
  const internals = (React as unknown as Record<string, { H: unknown }>).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  return (e: GameEngine | null, quiet = false) => {
    let i = 0;
    const cell = <T,>(make: () => T) => { const k = i++; if (!(k in cells)) cells[k] = make(); return cells[k] as T; };
    const was = internals.H;
    internals.H = { useState: <T,>(v: T) => [cell(() => v), () => undefined], useRef: <T,>(v: T) => cell(() => ({ current: v })) };
    try { return useFindCard(e, quiet); } finally { internals.H = was; }
  };
}

describe('the card for a good find', () => {
  it('comes for a Rare piece just picked up, not for what was held, a Common one or a potion', () => {
    const e = game();
    addToPack(e.state.hero, piece('old', 'epic'));
    const look = watch();
    expect(look(e).item).toBeNull();
    addToPack(e.state.hero, piece('dull', 'uncommon'));
    addToPack(e.state.hero, createItemFromTemplate('potion_healing', 'p'));
    expect(look(e).item).toBeNull();
    addToPack(e.state.hero, piece('good', 'rare'));
    expect(look(e).item?.id).toBe('good');
    look(e).dismiss();
    expect(look(e).item).toBeNull();
  });
  it('shows the newest first, and goes when the piece does or after a while', () => {
    const e = game();
    const look = watch();
    look(e);
    addToPack(e.state.hero, piece('a', 'rare'));
    look(e);
    addToPack(e.state.hero, piece('b', 'epic', 'mail_armor'));
    expect(look(e).item?.id).toBe('b');
    e.state.hero.inventory = e.state.hero.inventory.filter((i) => i.id !== 'b');
    expect(look(e).item?.id).toBe('a');
    e.state.turn += 61;
    expect(look(e).item).toBeNull();
  });
  it('is quiet about what came in through a window, and about a piece taken off', () => {
    const e = game();
    const look = watch();
    look(e);
    addToPack(e.state.hero, piece('bought', 'rare'));
    expect(look(e, true).item).toBeNull();
    expect(look(e).item).toBeNull();
    const h = e.state.hero;
    h.equipment.weapon = piece('worn', 'epic');
    look(e, true);
    e.unequipSlot('weapon');
    expect(h.inventory.some((i) => i.id === 'worn')).toBe(true);
    expect(look(e).item).toBeNull();
  });
  it('another run starts afresh', () => {
    const look = watch();
    look(game('ONE'));
    const e = game('TWO');
    addToPack(e.state.hero, piece('gift', 'epic'));
    expect(look(e).item).toBeNull();
  });
  it('says what the piece is, how it compares, and offers the three choices', () => {
    const e = game();
    const it2 = piece('good', 'rare');
    addToPack(e.state.hero, it2);
    const html = renderToStaticMarkup(React.createElement(FindCard, { engine: e, item: it2, coop: false, onWear() {}, onKeep() {}, onSalvage() {} }));
    for (const t of ['>Wear<', '>Keep<', 'Salvage (+', 'Rare', 'Worn: ']) expect(html).toContain(t);
  });
});
