import { readFileSync, readdirSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createItemFromTemplate } from '../src/core/content';
import { GameEngine } from '../src/core/engine';
import { burnTorch, torchTurnsLeft } from '../src/core/light';
import type { SanityOutlook } from '../src/core/sanity';
import type { HeroClass, NpcQuest } from '../src/core/types';
import { DEFAULT_HUD_LAYOUT, loadHudLayout } from '../src/ui/hudLayout';
import { lightRead, mindRead } from '../src/ui/hud/lightRead';
import { ItemDetails } from '../src/ui/ItemDetails';
import { plainLine } from '../src/ui/logView';
import { questMarks } from '../src/ui/Minimap';
import { ShopModal } from '../src/ui/MerchantModal';
import { InventoryModal } from '../src/ui/Backpack';

const run = (heroClass: HeroClass = 'warrior') => new GameEngine({ seed: 'UI-OVERHAUL', heroClass, difficulty: 'normal', maxDepth: 25 });
const look = (over: object): SanityOutlook => ({ band: 'dark', trend: 'steady', rate: 0, grace: 0, light: { main: null }, ...over }) as unknown as SanityOutlook;

describe('torch time left', () => {
  it.each(['warrior', 'mage', 'cleric'] as const)('counts exactly the turns the torch really burns (%s)', (cls) => {
    const h = run(cls).state.hero;
    for (const stance of ['bright', 'low'] as const) {
      h.torchStance = stance;
      h.torchFuel = 7;
      const said = torchTurnsLeft(h)!;
      let turns = 0;
      while ((h.torchFuel ?? 0) > 0 && turns < 500) { burnTorch(h); turns++; }
      expect(Math.abs(turns - said), stance).toBeLessThanOrEqual(1); // float dust may cost the last turn
    }
  });
  it('says nothing when no flame is burning', () => {
    const h = run().state.hero;
    h.torchStance = 'doused';
    expect(torchTurnsLeft(h)).toBeNull();
    h.torchStance = 'bright';
    h.torchFuel = 0;
    expect(torchTurnsLeft(h)).toBeNull();
  });
});

describe('light and sanity wording', () => {
  it('warns of a dying torch with the turns left, and is quiet while it burns well', () => {
    expect(lightRead({ fuel: 900, stance: 'bright', turnsLeft: 900, look: null })).toBeNull();
    expect(lightRead({ fuel: 10, stance: 'bright', turnsLeft: 10, look: null })).toMatchObject({ text: 'Torch out in 10 turns', tone: 'crit' });
    expect(lightRead({ fuel: 1, stance: 'bright', turnsLeft: 1, look: null })!.text).toBe('Torch out in 1 turn');
  });
  it('tells complete darkness from a doused torch beside a fire', () => {
    expect(lightRead({ fuel: 0, stance: 'doused', turnsLeft: null, look: look({ band: 'dark' }) })).toMatchObject({ pitchDark: true, tone: 'crit' });
    const lit = lightRead({ fuel: 50, stance: 'doused', turnsLeft: null, look: look({ band: 'warm', light: { main: { kind: 'sconce' } } }) })!;
    expect(lit).toMatchObject({ pitchDark: false, tone: 'calm' });
    expect(lit.text).toMatch(/lit by/);
  });
  it('says how fast sanity falls, and nothing while the mind is whole', () => {
    expect(mindRead(look({ trend: 'falling', rate: -1.5 }), 0)!.text).toBe('Sanity −1.5 a turn');
    expect(mindRead(look({ trend: 'steady' }), 0)).toBeNull();
  });
});

describe('interface layout settings', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('reads what an older version stored, and ignores nonsense', () => {
    const store: Record<string, string> = { 'torchworn.hudLayout.v1': JSON.stringify({ actionBarMode: 'compact', logCollapsed: true }) };
    vi.stubGlobal('localStorage', { getItem: (k: string) => store[k] ?? null, setItem: () => {} });
    expect(loadHudLayout()).toMatchObject({ actionBarMode: 'compact', logCollapsed: true, dockHidden: DEFAULT_HUD_LAYOUT.dockHidden, mapHidden: false, dockSide: 'right' });
    store['torchworn.hudLayout.v1'] = JSON.stringify({ dockHidden: ['bag', 'flare', 7], dockSide: 'up' });
    expect(loadHudLayout()).toMatchObject({ dockHidden: ['flare'], dockSide: 'right' });
  });
});

describe('item panel', () => {
  it('leads with the verdict and compares in words and arrows, not colour alone', () => {
    const e = run();
    e.state.hero.strength = 20;
    const sword = { ...createItemFromTemplate('longsword', 'ls')!, identified: true };
    const html = renderToStaticMarkup(React.createElement(ItemDetails, { engine: e, item: sword, evaluation: e.evaluateItem(sword), price: { label: 'Worth', gold: 40 } }));
    expect(html).toMatch(/ better"/);
    expect(html).toContain('Worn: ');
    expect(html.indexOf('tw-item-verdict')).toBeLessThan(html.indexOf('tw-item-desc'));
    expect(html).toMatch(/Worth.*40/);
  });
  it('never gives away what an unidentified piece hides', () => {
    const e = run();
    const sword = { ...createItemFromTemplate('longsword', 'ls')!, identified: false, level: 3, enchant: 'blazing' } as never;
    const html = renderToStaticMarkup(React.createElement(ItemDetails, { engine: e, item: sword, evaluation: e.evaluateItem(sword) }));
    expect(html).toContain('Unidentified');
    expect(html).not.toMatch(/blazing|\+3/i);
  });
});

describe('backpack', () => {
  const bag = (e: GameEngine) => renderToStaticMarkup(React.createElement(InventoryModal, { engine: e, onClose() {}, onStartThrow() {}, onStartZap() {}, onRefresh() {} }));
  it('draws one well for every slot, and keeps keys, potions and errands out of them', () => {
    const e = run();
    const h = e.state.hero;
    h.inventory = [createItemFromTemplate('potion_healing', 'p')!, createItemFromTemplate('iron_key', 'k')!, { ...createItemFromTemplate('ration', 'q')!, questId: 'quest-1' }].filter(Boolean);
    let html = bag(e);
    expect(html.match(/class="tw-well"/g)).toHaveLength(e.packCapacity());
    h.inventory.push(createItemFromTemplate('longsword', 'w')!);
    html = bag(e);
    const wells = html.match(/class="tw-well"/g)!.length;
    expect(wells).toBe(e.packCapacity() - 1);
    expect(html).toContain('</svg> Quest');
    expect(html).toContain('</svg> Keys');
  });
  it('shows salvage even with no keys or seeds beside it', () => {
    const e = run();
    e.state.hero.inventory = [];
    expect(bag(e)).not.toContain('Materials');
    e.state.hero.salvageMaterials = { scrap: 3, arcaneDust: 0 };
    expect(bag(e)).toContain('Scrap: 3');
  });
  it('starts with sixteen slots', () => expect(run().packCapacity()).toBe(16));
});

describe('merchant', () => {
  it('opens with separate Buy and Sell tabs', () => {
    const e = run();
    for (let d = 2; d <= 14 && !e.getFloor().shopItems.length; d++) e.debugJumpFloor(d);
    const html = renderToStaticMarkup(React.createElement(ShopModal, { engine: e, onClose() {}, onRefresh() {} }));
    expect(html).toMatch(/data-tab="wares"[^>]*>Buy/);
    expect(html).toMatch(/data-tab="sell"[^>]*>Sell/);
  });
});

describe('map', () => {
  it('marks an errand only on ground already seen', () => {
    const e = run();
    const f = e.getFloor();
    const at = { x: f.rooms[0].x + 1, y: f.rooms[0].y + 1 };
    const far = { x: f.rooms[f.rooms.length - 1].x + 1, y: f.rooms[f.rooms.length - 1].y + 1 };
    f.questNpc = { id: 'q', npcName: 'N', ...at, kind: 'rescue', prisonerX: far.x, prisonerY: far.y, accepted: true, completed: false, rewardClaimed: false } as NpcQuest;
    for (const t of f.tiles) t.explored = false;
    expect(questMarks(f)).toEqual([]);
    f.tiles[at.y * f.width + at.x].explored = true;
    expect(questMarks(f)).toEqual([{ ...at, giver: true }]);
    f.tiles[far.y * f.width + far.x].explored = true;
    expect(questMarks(f)).toHaveLength(2);
  });
});

describe('design system', () => {
  it('drops the emoji a notice opens with and keeps the rest', () => {
    expect(plainLine('⚠️ Your torch has guttered out')).toBe('Your torch has guttered out');
    expect(plainLine('5 foes left')).toBe('5 foes left');
    expect(plainLine('#3 of 4')).toBe('#3 of 4');
  });
  it('leaves the page around the game alone: no shared token names on :root', () => {
    for (const f of ['theme', 'hud', 'items', 'sheets', 'sanctuary', 'runEnd', 'styles']) {
      const css = readFileSync(new URL(`../src/ui/${f}.css`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
      for (const [, body] of css.matchAll(/:root[^{]*\{([^}]*)\}/g)) for (const [, name] of body.matchAll(/(--[\w-]+)\s*:/g)) expect(name, f).toMatch(/^--(sd|spd)-/);
    }
  });
  it('no two sheets claim the same class, so one screen cannot reshape another', () => {
    const owner = new Map<string, string>();
    for (const f of ['theme', 'hud', 'items', 'sheets', 'sanctuary', 'runEnd']) {
      const css = readFileSync(new URL(`../src/ui/${f}.css`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
      for (const [, cls] of css.matchAll(/(?:^|[}\n,])\s*(\.tw-[\w-]+)\s*(?=[,{])/g)) {
        expect(owner.get(cls) ?? f, cls).toBe(f);
        owner.set(cls, f);
      }
    }
  });
  it('every colour in the shared sheets comes from a token that exists', () => {
    const dir = new URL('../src/ui/', import.meta.url);
    const sheets = readdirSync(dir).filter((f) => f.endsWith('.css')).map((f) => [f, readFileSync(new URL(f, dir), 'utf8')] as const);
    const known = new Set(sheets.flatMap(([, s]) => [...s.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1])));
    const tsx = readdirSync(dir).filter((f) => f.endsWith('.tsx')).map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n') + readFileSync(new URL('hud/Gauge.tsx', dir), 'utf8') + readFileSync(new URL('hud/ActButton.tsx', dir), 'utf8');
    for (const [f, s] of sheets) for (const [, name, fallback] of s.matchAll(/var\((--[\w-]+)\s*(,)?/g)) {
      if (!fallback) expect(known.has(name) || tsx.includes(`'${name}'`), `${f}: ${name}`).toBe(true);
    }
  });
});

describe('large view windows', () => {
  it('never divides a percentage by the HUD zoom, which would shrink windows as the screen grows', () => {
    for (const f of ['theme', 'hud', 'items', 'sheets', 'sanctuary', 'runEnd', 'styles']) {
      const css = readFileSync(new URL(`../src/ui/${f}.css`, import.meta.url), 'utf8');
      expect(css, f).not.toMatch(/\d%\s*\/\s*var\(--spd-hud-zoom/);
    }
  });
  it('gives the swap window a height, so its list grows with the screen', () => {
    const css = readFileSync(new URL('../src/ui/items.css', import.meta.url), 'utf8');
    expect(css).toMatch(/\.spd-inv-modal, \.spd-mk, \.spd-swap \{ width: min\(1100px, 94%\); height:/);
  });
});
