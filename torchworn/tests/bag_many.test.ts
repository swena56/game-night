/** Dealing with many things at once: what Tidy up picks, what a batch brings and asks about, finds that fit, and the arrow keys. */
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { createItemFromTemplate } from '../src/core/content';
import { GameEngine } from '../src/core/engine';
import { findsThatFit, PACK_BASE, packShelf, partingDoubt, planParting, salvageValue, setMark, tidyIds } from '../src/core/inventoryRules';
import type { Item } from '../src/core/types';
import { nearestBox } from '../src/ui/bagPicks';
import { InventoryModal } from '../src/ui/Backpack';

const item = (tpl: string, id: string, opts: Parameters<typeof createItemFromTemplate>[2] = {}) => createItemFromTemplate(tpl, id, { identified: true, ...opts });
function run(...inventory: Item[]): GameEngine {
  const e = new GameEngine({ seed: 'BAG-MANY', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
  e.state.hero.strength = 18;
  e.state.hero.equipment.weapon = item('longsword', 'worn');
  e.state.hero.inventory = inventory;
  return e;
}

describe('tidy up', () => {
  it('picks marked and certain junk, and nothing kept, promising or useful', () => {
    const e = run(
      item('dagger', 'plain'), item('dagger', 'locked'), item('dagger', 'loved'), item('greatsword', 'better'),
      item('potion_healing', 'heal'), item('potion_strength', 'marked'), item('iron_key', 'key'),
    );
    const by = (id: string) => e.state.hero.inventory.find((i) => i.id === id)!;
    setMark(by('locked'), 'locked', true);
    setMark(by('loved'), 'favorite', true);
    setMark(by('marked'), 'junk', true);
    expect(tidyIds(e.state.hero, e.evalCtx)).toEqual(['plain', 'marked']);
  });
  it('salvages in one go exactly what it picked, for the gold it named', () => {
    const e = run(item('dagger', 'a'), item('mace', 'b', {}), item('dagger', 'c'), item('potion_healing', 'heal'));
    setMark(e.state.hero.inventory[1], 'junk', true);
    const h = e.state.hero;
    const plan = planParting(h, h.inventory.filter((i) => tidyIds(h, e.evalCtx).includes(i.id)), e.evalCtx, 'salvage');
    expect(plan).toMatchObject({ ids: ['a', 'b', 'c'], slots: 3, kept: 0, doubts: [] });
    const before = h.gold;
    expect(e.salvageItems(plan.ids).ok).toBe(true);
    expect(h.gold - before).toBe(plan.gold);
    expect(h.inventory.map((i) => i.id)).toEqual(['heal']);
  });
});

describe('a batch', () => {
  it('leaves out what cannot go instead of refusing, and names what might be missed', () => {
    const potions = item('potion_healing', 'heal', { quantity: 2 });
    const kept = item('dagger', 'kept');
    kept.locked = true;
    const e = run(potions, kept, item('greatsword', 'better'), item('dagger', 'plain'));
    const plan = planParting(e.state.hero, e.state.hero.inventory, e.evalCtx, 'salvage');
    expect(plan.ids).toEqual(['heal', 'better', 'plain']);
    expect(plan.kept).toBe(1);
    expect(plan.gold).toBe(plan.ids.reduce((n, id) => n + salvageValue(e.state.hero.inventory.find((i) => i.id === id)!), 0));
    expect(plan.doubts.map((d) => d.item.id)).toEqual(['heal', 'better']);
  });
  it('a junk mark is an answer, except for a rare piece', () => {
    const e = run(item('greatsword', 'g'));
    const g = e.state.hero.inventory[0];
    expect(partingDoubt(e.state.hero, g, e.evalCtx)).toMatch(/better/);
    g.junk = true;
    expect(partingDoubt(e.state.hero, g, e.evalCtx)).toBeNull();
    g.rarity = 'epic';
    expect(partingDoubt(e.state.hero, g, e.evalCtx)).toBe('epic');
  });
});

it('counts finds against the room as they would be taken', () => {
  const e = run(item('potion_healing', 'stack'), ...Array.from({ length: PACK_BASE - 1 }, (_, i) => item('dagger', `d${i}`)));
  const finds = [item('mace', 'm1'), item('potion_healing', 'more'), item('mace', 'm2'), item('iron_key', 'k')];
  expect(findsThatFit(e.state.hero, finds).map((i) => i.id)).toEqual(['m1', 'more', 'k']);
});

it('shelves: staff with the gear, wands and class tools together', () => {
  expect(['longsword', 'mages_staff', 'holy_tome', 'potion_healing', 'ration', 'oil_flask'].map((t) => packShelf(item(t, t)))).toEqual([0, 0, 1, 2, 3, 3]);
});

it('arrow keys keep to the row sideways and the column up and down', () => {
  // 3 across, then a short row
  const at = (c: number, r: number) => ({ left: c * 10, top: r * 10, right: c * 10 + 9, bottom: r * 10 + 9 });
  const boxes = [at(0, 0), at(1, 0), at(2, 0), at(0, 1), at(1, 1)];
  expect(nearestBox(boxes, 0, 1, 0)).toBe(1);
  expect(nearestBox(boxes, 2, 1, 0)).toBe(-1);
  expect(nearestBox(boxes, 1, 0, 1)).toBe(4);
  expect(nearestBox(boxes, 2, 0, 1)).toBe(4);
  expect(nearestBox(boxes, 3, 0, -1)).toBe(0);
});

it('the bag offers Tidy up only when there is junk, and names its shelves', () => {
  const bag = (e: GameEngine) => renderToStaticMarkup(React.createElement(InventoryModal, { engine: e, onClose() {}, onStartThrow() {}, onStartZap() {}, onRefresh() {} }));
  const html = bag(run(item('dagger', 'a'), item('potion_healing', 'p')));
  expect(html).toMatch(/Tidy up 1</);
  expect(html.indexOf('>Gear<')).toBeGreaterThan(0);
  // potions take no slot: they are in their pouch, after the bag
  expect(html.indexOf('>Gear<')).toBeLessThan(html.indexOf('</svg> Potions'));
  expect(bag(run(item('potion_healing', 'p')))).not.toContain('Tidy up');
});
