import { describe, expect, it } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { GameEngine } from '../src/core/engine';
import { createItemFromTemplate } from '../src/core/content';
import { InventoryModal } from '../src/ui/Backpack';
import { ShopModal } from '../src/ui/Modals';

describe('unavailable action explanations (#2695)', () => {
  it('shows why an empty wand cannot be used', () => {
    const engine = new GameEngine({ seed: 'REASON', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const wand = createItemFromTemplate('wand_magic_missile', 'empty');
    wand.charges = 0;
    engine.state.hero.inventory.unshift(wand);
    const html = renderToStaticMarkup(React.createElement(InventoryModal, { engine, onClose() {}, onStartThrow() {}, onStartZap() {}, onRefresh() {} }));
    expect(html).toContain('No charges left');
    expect(html).toContain('aria-describedby="spd-item-action-reason"');
  });

  it('shows the amount missing for a shop purchase', () => {
    const engine = new GameEngine({ seed: 'REASON', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    engine.state.hero.gold = 3;
    engine.getFloor().shopItems = [{ item: createItemFromTemplate('worn_shortsword', 'stock'), price: 20, x: 1, y: 1 }];
    const html = renderToStaticMarkup(React.createElement(ShopModal, { engine, onClose() {}, onRefresh() {} }));
    expect(html).toContain('Need 17g more');
  });
});
