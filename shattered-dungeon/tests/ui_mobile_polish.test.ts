import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { createItemFromTemplate } from '../src/core/content';
import { FOE_HEALTH } from '../src/core/difficulty';
import { GameEngine } from '../src/core/engine';
import { CONTEXT_TIPS } from '../src/ui/contextTips';
import { ShopModal } from '../src/ui/MerchantModal';
import { InventoryModal } from '../src/ui/Backpack';
import { rememberInv } from '../src/ui/inventoryUi';

const sheet = (f: string) => readFileSync(new URL(`../src/ui/${f}.css`, import.meta.url), 'utf8');
const shatteredPy = () => readFileSync(new URL('../../games/shattered.py', import.meta.url), 'utf8');

describe('stale copy fixes', () => {
  it('lobby Veteran difficulty label matches v1.3+ rules instead of stale +25% HP', () => {
    const py = shatteredPy();
    expect(FOE_HEALTH.hard).toBe(1.1);
    expect(py).not.toContain('+25% enemy HP');
    expect(py).toContain('+10% enemy HP');
    expect(py).toMatch(/Veteran[^"\n]*sharper guardians/);
  });

  it('bounty tip accurately describes where bounties appear and what they pay', () => {
    const tip = CONTEXT_TIPS.find((t) => t.id === 'bounty')!;
    expect(tip).toBeDefined();
    expect(tip.body).not.toContain('top of the screen');
    expect(tip.body).toMatch(/event log/i);
    expect(tip.body).toMatch(/target chip|health bar/i);
    expect(tip.body).toMatch(/gold and an item/i);
  });

  it('merchant tip distinguishes steady ware prices from depth-scaled services like mending', () => {
    const tip = CONTEXT_TIPS.find((t) => t.id === 'merchant')!;
    expect(tip).toBeDefined();
    expect(tip.body).not.toContain('Prices do not rise with depth');
    expect(tip.body).toMatch(/wares keep steady prices/i);
    expect(tip.body).toMatch(/mending/i);
  });
});

describe('merchant ware description readability', () => {
  it('renders readable ware descriptions and a Details toggle cue on shop wares', () => {
    const e = new GameEngine({ seed: 'SHOP-READ', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    for (let d = 2; d <= 14 && !e.getFloor().shopItems.length; d++) e.debugJumpFloor(d);
    const html = renderToStaticMarkup(React.createElement(ShopModal, { engine: e, onClose() {}, onRefresh() {} }));
    expect(html).toContain('spd-mk-cue');
    expect(html).toContain('Details ▾');
  });

  it('allows merchant ware descriptions to wrap cleanly up to 3 lines instead of single-line truncation', () => {
    const css = sheet('items');
    const rule = css.match(/\.spd-mk-one\s*\{[^}]*\}/)?.[0] ?? '';
    expect(rule).toContain('-webkit-line-clamp: 3');
    expect(rule).toContain('white-space: normal');
    expect(rule).not.toContain('white-space: nowrap');
  });
});

describe('mobile backpack usability and contrast', () => {
  it('opens on the backpack list and keeps item actions available in the inspector', () => {
    const e = new GameEngine({ seed: 'PACK-MOB', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    const unidSword = createItemFromTemplate('longsword', 'u-sword', { identified: false });
    const ration = createItemFromTemplate('ration', 'r-1', { identified: true });
    e.state.hero.inventory = [ration, unidSword];
    rememberInv({ selectedId: 'r-1' }); // the bag opens on what was looked at last
    const html = renderToStaticMarkup(
      React.createElement(InventoryModal, { engine: e, onClose() {}, onStartThrow() {}, onStartZap() {}, onRefresh() {} }),
    );
    expect(html).toContain('spd-inv-right spd-sheet-closed');
    expect(html).toContain('Back to backpack');
    expect(html).toContain('spd-card-unid');
    expect(html).toContain('Render into oil');
    expect(html).toContain('Eat');
  });

  it('fits nine worn slots in two rows on narrow phones and boosts unidentified cell contrast', () => {
    const css = sheet('items');
    expect(css).toMatch(/\.spd-card-unid \.spd-card-visual\s*\{[^}]*radial-gradient/);
    const phoneBlock = css.slice(css.indexOf('@container spd (max-width: 599px) {'));
    expect(css).toMatch(/^\.spd-equip-row \{[^}]*repeat\(5,/m);
    expect(css).toMatch(/\[data-tab='supplies'\] :is\(\.spd-worn, \.spd-bag\)/);
    expect(phoneBlock).toContain('.spd-mobile-sel-bar');
  });
});

describe('mobile portrait HUD compaction and action labels', () => {
  it('shows compact action labels on portrait phones, collapses empty context strip, and keeps tip cards compact', () => {
    const css = sheet('hud');
    const portraitStart = css.indexOf('/* ---------- upright phone ---------- */');
    const portraitBlock = css.slice(portraitStart, css.indexOf('/* ---------- phone on its side:', portraitStart));
    expect(portraitBlock).toMatch(/\.tw-dock-main \.tw-tile \.spd-btn-label\s*\{[^}]*display:\s*block/);
    expect(portraitBlock).toContain('.spd-ctx-row:empty { display: none; }');
    expect(portraitBlock).toMatch(/\.spd-log:not\(\.spd-log-expanded\):not\(\.spd-log-offer\) \.spd-log-line:nth-last-child\(n \+ 2\) \{ display: none; \}/);

    const tipPhoneBlock = css.slice(css.lastIndexOf('@container spd (max-width: 599px) {'));
    expect(tipPhoneBlock).toMatch(/\.spd-tip-card\s*\{[^}]*width:\s*auto/);
    expect(tipPhoneBlock).toMatch(/\.spd-tip-actions \.spd-btn\s*\{[^}]*min-height:\s*40px/);
  });
});
