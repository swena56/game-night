/**
 * QoL + polish update (2026-12-20): browser resumption / session hydration, capacity-free seeds and keys with key
 * stacking and save migration, the gradual fire lifecycle, and the full-backpack swap sheet.
 */
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { InventoryModal } from '../src/ui/Backpack';
import { describe, expect, it } from 'vitest';
import { GameEngine, migrateSaveState } from '../src/core/engine';
import { createItemFromTemplate } from '../src/core/content';
import { resolveEnemyAttack } from '../src/core/combat';
import { SeededRNG } from '../src/core/rng';
import { CoopEngine } from '../src/core/coopEngine';
import type { CoopRoomSettings } from '../src/core/coopTypes';
import {
  addToPack,
  canFit,
  keyFloorLabel,
  leastUseful,
  mergeLooseStacks,
  PACK_BASE,
  pouchSection,
  slotsUsed,
  spareScore,
  takesSlot,
} from '../src/core/inventoryRules';
import { swapWithGround } from '../src/core/merchant';
import {
  filterCandidates,
  previewSwap,
  sortCandidates,
  suggestedCandidate,
  swapCandidates,
  swapDeltas,
} from '../src/core/swapCompare';
import {
  AFTERGLOW_SEC,
  EMBER_SEC,
  extinguish,
  fireStage,
  IGNITION_SEC,
  liveTarget,
  LIVE_FLOOR,
  newFireLife,
  stepFire,
  updateRemaining,
} from '../src/render/fireLifecycle';
import { sanitizeCameraSnapshot } from '../src/render/cameraSnapshot';
import { sessionReady } from '../src/ui/resumeGate';
import type { Item } from '../src/core/types';

const known = { known: (i: Item) => i.identified };
const solo = (seed = 'QOL-2026-12-20') => new GameEngine({ seed, difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
const item = (tpl: string, id: string, opts: Parameters<typeof createItemFromTemplate>[2] = {}) => createItemFromTemplate(tpl, id, { identified: true, ...opts });
const fullPack = (prefix = 'd') => Array.from({ length: PACK_BASE }, (_, i) => item('dagger', `${prefix}${i}`));
const src = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

// ---------------------------------------------------------------------------------------------------------------
describe('browser resumption and session hydration', () => {
  it('solo: ready only once the saved slot was read', () => {
    expect(sessionReady({ soloHydrated: false, coopExpected: false, coopArrived: false, coopFailed: false })).toBe(false);
    expect(sessionReady({ soloHydrated: true, coopExpected: false, coopArrived: false, coopFailed: false })).toBe(true);
  });

  it('co-op seat: waits for the server state, or plays on solo once it gave up and the slot was read', () => {
    const base = { soloHydrated: true, coopExpected: true, coopArrived: false, coopFailed: false };
    expect(sessionReady(base)).toBe(false); // the placeholder solo run must not flash before the shared one
    expect(sessionReady({ ...base, coopArrived: true })).toBe(true);
    expect(sessionReady({ ...base, coopFailed: true })).toBe(true);
    expect(sessionReady({ ...base, soloHydrated: false, coopFailed: true })).toBe(false);
    // the server's state alone is enough (the solo slot is irrelevant to a co-op seat)
    expect(sessionReady({ ...base, soloHydrated: false, coopArrived: true })).toBe(true);
  });

  it('start-of-run UI and input wait for hydration (no Sanctuary / tip flash, no turn on the placeholder run)', () => {
    const app = src('src/ui/App.tsx') + src('src/ui/gameKeys.ts');
    expect(app).toMatch(/\{ready && !titleOpen && eng && state\?\.status === 'playing' && (?:!spectating && )?modal === 'none' && \(state\.boonOffer/);
    expect(app).toMatch(/readyRef\.current = ready && !titleOpen && !unlit;/); // nor behind the title, nor before there is anything to see
    expect(app).toMatch(/tipOpenRef\.current = Boolean\(ready &&/);
    expect(app).toMatch(/if \(!eng \|\| !readyRef\.current\) return;/); // keyboard
    expect(app).toMatch(/!readyRef\.current \|\| eng\.state\.status !== 'playing'/); // taps
    expect(app).toMatch(/spd-resume-veil/);
    expect(app).toMatch(/\.finally\(\(\) => \{[\s\S]{0,200}setSoloHydrated\(true\)/);
  });

  it('leaving the tab is not a pause: no pause modal, the walk stops, the checkpoint is written', () => {
    const app = src('src/ui/App.tsx') + src('src/ui/gameKeys.ts');
    const onHide = app.slice(app.indexOf('const onHide = () => {'), app.indexOf('const onHide = () => {') + 260);
    expect(onHide).toMatch(/stopAutoWalk\(\);\s*(?:void )?flushSave\(\);/);
    expect(onHide).not.toMatch(/setModal\('pause'\)/);
    // no visibility or blur listener anywhere opens the pause menu
    expect(app).not.toMatch(/visibilitychange[^\n]*setModal\('pause'\)/);
    // the one blur listener lets go of a held arrow key, whose keyup never arrives once the window loses focus
    expect([...app.matchAll(/addEventListener\('blur',\s*([^)]*)\)/g)].map((m) => m[1])).toEqual(['releaseArrow']);
    const release = app.slice(app.indexOf('const releaseArrow = () => {'), app.indexOf('};', app.indexOf('const releaseArrow = () => {')));
    expect(release).toContain('heldArrows.length = 0');
    expect(release).not.toMatch(/setModal/);
  });

  it('the camera framing is saved with the checkpoint and restored', () => {
    const app = src('src/ui/App.tsx');
    expect(app).toMatch(/visualCamera = camera/);
    expect(app).toMatch(/renderer\.rig\.restore\(camera\)/);
    expect(sanitizeCameraSnapshot({ yaw: Math.PI * 5, zoom: 99, panX: 3, panZ: -500, follow: false })).toEqual({
      yaw: expect.closeTo(Math.PI, 5),
      zoom: 34,
      panX: 3,
      panZ: -60,
      follow: false,
    });
    expect(sanitizeCameraSnapshot({ yaw: 'x', zoom: 8 })).toBeNull();
    expect(sanitizeCameraSnapshot(null)).toBeNull();
    expect(sanitizeCameraSnapshot({ yaw: 1, zoom: 8 })?.follow).toBe(true);
  });

  it('a save round-trip restores position, inventory, floor state and active effects without advancing a turn', () => {
    const eng = solo();
    const hero = eng.state.hero;
    hero.inventory.push(item('iron_key', 'k1', { keyDepth: 1 }));
    const floor = eng.getFloor();
    const t = floor.tiles.findIndex((c) => c.type === 2);
    floor.tiles[t].fire = 3;
    const before = { turn: eng.state.turn, x: hero.x, y: hero.y, inv: hero.inventory.map((i) => `${i.id}:${i.quantity}`), statuses: JSON.stringify(hero.statuses) };
    const restored = GameEngine.fromState(JSON.parse(JSON.stringify(eng.exportState())));
    const h2 = restored.state.hero;
    expect(restored.state.turn).toBe(before.turn);
    expect([h2.x, h2.y]).toEqual([before.x, before.y]);
    expect(h2.inventory.map((i) => `${i.id}:${i.quantity}`)).toEqual(before.inv);
    expect(JSON.stringify(h2.statuses)).toBe(before.statuses);
    expect(restored.getFloor().tiles[t].fire).toBe(3);
  });

  it('Game Night shell: Torchworn opts out of the away auto-pause (server side)', () => {
    expect(readFileSync(new URL('../../games/torchworn.py', import.meta.url), 'utf8')).toMatch(/away_safe = True/);
    const server = readFileSync(new URL('../../server.py', import.meta.url), 'utf8');
    expect(server).toMatch(/if auto and getattr\(self\.game, "away_safe", False\):/);
  });
});

// ---------------------------------------------------------------------------------------------------------------
describe('seeds and keys: no capacity, stacking, migration', () => {
  it('seeds and keys take no slot and are picked up into a full pack', () => {
    const hero = { id: 'h', packSlots: PACK_BASE, inventory: fullPack(), acquireSeq: 0 };
    const seed = item('seed_sungrass', 's1');
    const key = item('iron_key', 'k1', { keyDepth: 3 });
    expect(takesSlot(seed)).toBe(false);
    expect(takesSlot(key)).toBe(false);
    expect(canFit(hero, seed)).toBe(true);
    expect(canFit(hero, key)).toBe(true);
    expect(addToPack(hero, seed, false).kind).toBe('added');
    expect(addToPack(hero, key, false).kind).toBe('added');
    expect(slotsUsed(hero.inventory)).toBe(PACK_BASE);
    expect(pouchSection(seed)).toBe('seeds');
    expect(pouchSection(key)).toBe('keys');
    expect(pouchSection(item('dagger', 'x'))).toBeNull();
  });

  it('keys stack only with the same kind for the same floor', () => {
    const hero = { id: 'h', packSlots: PACK_BASE, inventory: [] as Item[], acquireSeq: 0 };
    addToPack(hero, item('iron_key', 'a', { keyDepth: 4 }), false);
    expect(addToPack(hero, item('iron_key', 'b', { keyDepth: 4 }), false).kind).toBe('stacked');
    expect(addToPack(hero, item('iron_key', 'c', { keyDepth: 7 }), false).kind).toBe('added');
    expect(addToPack(hero, item('iron_key', 'd'), false).kind).toBe('added'); // old any-floor key stays apart
    expect(addToPack(hero, item('golden_key', 'e', { keyDepth: 4 }), false).kind).toBe('added');
    const iron4 = hero.inventory.find((i) => i.id === 'a')!;
    expect(iron4.quantity).toBe(2);
    expect(hero.inventory).toHaveLength(4);
    expect(keyFloorLabel(iron4)).toBe('Floor 4');
    expect(keyFloorLabel(hero.inventory.find((i) => i.id === 'd')!)).toBeNull();
  });

  it('the engine pickup takes a key and a seed off the floor with a full pack, and stacks the key', () => {
    const eng = solo();
    const hero = eng.state.hero;
    hero.inventory = fullPack();
    hero.inventory.push(item('iron_key', 'kOld', { keyDepth: eng.state.currentDepth }));
    const floor = eng.getFloor();
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (const [dx, dy] of dirs) {
      const t = floor.tiles[(hero.y + dy) * floor.width + hero.x + dx];
      if (!t || t.type !== 2 || floor.enemies.some((e) => e.x === hero.x + dx && e.y === hero.y + dy)) continue;
      floor.groundItems.push({ x: hero.x + dx, y: hero.y + dy, item: item('iron_key', 'kNew', { keyDepth: eng.state.currentDepth }) });
      floor.groundItems.push({ x: hero.x + dx, y: hero.y + dy, item: item('seed_firebloom', 'sNew') });
      if (!eng.moveOrAct(dx, dy)) continue;
      expect(floor.groundItems.some((g) => g.item.id === 'kNew' || g.item.id === 'sNew')).toBe(false);
      expect(hero.inventory.find((i) => i.id === 'kOld')!.quantity).toBe(2);
      expect(hero.inventory.some((i) => i.templateId === 'seed_firebloom')).toBe(true);
      expect(slotsUsed(hero.inventory)).toBe(PACK_BASE);
      return;
    }
    throw new Error('no open neighbour to step onto on this seed');
  });

  it('save migration merges split seed and key stacks without losing any, keeping floors apart and marks', () => {
    const eng = solo();
    const saved = eng.exportState();
    saved.hero.inventory = [
      item('iron_key', 'k1', { keyDepth: 2 }),
      item('dagger', 'd1'),
      { ...item('iron_key', 'k2', { keyDepth: 2 }), locked: true },
      item('iron_key', 'k3', { keyDepth: 5 }),
      { ...item('seed_sungrass', 's1'), quantity: 2 },
      item('seed_sungrass', 's2'),
      item('potion_healing', 'p1'),
      item('potion_healing', 'p2'), // 1.5: every pouch keeps one stack of a kind
    ];
    saved.hero.quickslots = ['s2', null, null, null];
    const migrated = migrateSaveState(JSON.parse(JSON.stringify(saved)));
    const inv = migrated.hero.inventory;
    const k = inv.find((i) => i.id === 'k1')!;
    expect(k.quantity).toBe(2);
    expect(k.locked).toBe(true);
    expect(inv.find((i) => i.id === 'k3')!.quantity).toBe(1);
    expect(inv.find((i) => i.id === 's1')!.quantity).toBe(3);
    expect(inv.some((i) => i.id === 's2' || i.id === 'k2')).toBe(false);
    expect(migrated.hero.quickslots[0]).toBe('s1');
    expect(inv.filter((i) => i.templateId === 'potion_healing').map((i) => i.quantity)).toEqual([2]);
    const total = (list: Item[], tpl: string) => list.filter((i) => i.templateId === tpl).reduce((n, i) => n + i.quantity, 0);
    expect(total(inv, 'iron_key')).toBe(3);
    expect(total(inv, 'seed_sungrass')).toBe(3);
    // idempotent: a second load changes nothing
    expect(mergeLooseStacks(migrated.hero)).toBe(0);
    // and the engine loads it
    expect(() => GameEngine.fromState(JSON.parse(JSON.stringify(migrated)))).not.toThrow();
  });

  it('the backpack UI shows seeds and keys with the pouches, outside the slot grid', () => {
    const e = new GameEngine({ seed: 'POUCH-UI', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    e.state.hero.inventory = [createItemFromTemplate('seed_sungrass', 's'), createItemFromTemplate('iron_key', 'k')];
    const html = renderToStaticMarkup(React.createElement(InventoryModal, { engine: e, onClose() {}, onStartThrow() {}, onStartZap() {}, onRefresh() {} }));
    expect(html).toContain('</svg> Throwing and seeds');
    expect(html).toContain('</svg> Keys');
    expect(html.match(/class="tw-well"/g)).toHaveLength(e.packCapacity());
  });
});

// ---------------------------------------------------------------------------------------------------------------
describe('gradual fire extinguishing', () => {
  it('intensity follows the turns left and never drops below a plain fire while it burns', () => {
    expect(liveTarget(4, 4)).toBe(1);
    expect(liveTarget(1, 4)).toBe(LIVE_FLOOR);
    expect(liveTarget(3, 4)).toBeGreaterThan(liveTarget(2, 4));
    expect(liveTarget(0, 4)).toBe(0);
    expect(liveTarget(400, 400)).toBe(1);
  });

  it('runs ignition → burning → diminishing → embers → smoke → out', () => {
    const life = newFireLife(4);
    const seen: string[] = [];
    const note = () => {
      const st = fireStage(life);
      if (seen[seen.length - 1] !== st) seen.push(st);
    };
    for (let t = 0; t < 1; t += 0.05) { stepFire(life, 0.05); note(); }
    updateRemaining(life, 3);
    for (let t = 0; t < 0.6; t += 0.05) { stepFire(life, 0.05); note(); }
    updateRemaining(life, 1);
    for (let t = 0; t < 0.6; t += 0.05) { stepFire(life, 0.05); note(); }
    extinguish(life);
    for (let t = 0; t < AFTERGLOW_SEC + 0.2; t += 0.05) { stepFire(life, 0.05); note(); }
    expect(seen).toEqual(['ignition', 'burning', 'diminishing', 'embers', 'smoke', 'out']);
  });

  it('a step to fewer turns eases the flames down instead of popping them', () => {
    const life = newFireLife(4);
    for (let i = 0; i < 40; i++) stepFire(life, 0.05);
    const full = life.level;
    updateRemaining(life, 1);
    const first = stepFire(life, 1 / 60).flame;
    expect(full - first).toBeLessThan(0.1);
    for (let i = 0; i < 60; i++) stepFire(life, 1 / 60);
    expect(life.level).toBeCloseTo(LIVE_FLOOR, 1);
  });

  it('after it goes out the light only fades (no flicker, no sudden cut), and no flames linger', () => {
    const life = newFireLife(4);
    for (let i = 0; i < 40; i++) stepFire(life, 0.05);
    const lit = stepFire(life, 1 / 60).glowOpacity;
    extinguish(life);
    let prev = lit;
    let maxJump = 0;
    let flameAfter = 0;
    for (let t = 0; t < AFTERGLOW_SEC + 0.3; t += 1 / 60) {
      const look = stepFire(life, 1 / 60);
      expect(look.glowOpacity).toBeLessThanOrEqual(prev + 1e-9);
      maxJump = Math.max(maxJump, prev - look.glowOpacity);
      prev = look.glowOpacity;
      if (life.outAge > EMBER_SEC * 0.3) flameAfter = Math.max(flameAfter, look.flame);
    }
    expect(maxJump).toBeLessThan(0.75); // the step into embers is a dimming, not a cut to black
    expect(prev).toBe(0);
    expect(flameAfter).toBe(0); // an expired tile never shows tongues of flame
    expect(fireStage(life)).toBe('out');
  });

  it('re-lighting a dying tile burns again; a fire first seen late does not flare', () => {
    const life = newFireLife(3);
    for (let i = 0; i < 20; i++) stepFire(life, 0.05);
    extinguish(life);
    stepFire(life, 0.3);
    updateRemaining(life, 4);
    expect(life.outAge).toBe(-1);
    for (let i = 0; i < 20; i++) stepFire(life, 0.05);
    expect(['burning', 'diminishing']).toContain(fireStage(life));
    const late = newFireLife(1);
    expect(fireStage(late)).toBe('diminishing');
    expect(late.age).toBeGreaterThanOrEqual(IGNITION_SEC);
  });

  it('the cosmetic lifecycle never touches game state: fire still ends on its turn', () => {
    const eng = solo();
    const floor = eng.getFloor();
    const t = floor.tiles.findIndex((c, i) => c.type === 2 && i !== eng.state.hero.y * floor.width + eng.state.hero.x);
    floor.tiles[t].fire = 2;
    const life = newFireLife(2);
    for (let i = 0; i < 100; i++) stepFire(life, 0.05);
    expect(floor.tiles[t].fire).toBe(2);
    const scene = src('src/render/scene.ts');
    expect(scene).toMatch(/extinguish\(life\)/);
    expect(scene).toMatch(/fireDone\.push\(child\)/);
  });
});

// ---------------------------------------------------------------------------------------------------------------
describe('full-backpack item swap', () => {
  function setup() {
    const eng = solo();
    const hero = eng.state.hero;
    hero.inventory = fullPack();
    hero.inventory[3] = item('longsword', 'ls', { level: 0 });
    hero.inventory[5] = { ...item('dagger', 'lockd'), locked: true };
    const floor = eng.getFloor();
    const found = item('greatsword', 'found');
    floor.groundItems.push({ x: hero.x, y: hero.y, item: found });
    return { eng, hero, floor, found };
  }
  const snapshot = (eng: GameEngine) => {
    const ids = [...eng.state.hero.inventory.map((i) => i.id), ...eng.getFloor().groundItems.map((g) => g.item.id)].sort();
    return ids;
  };

  it('lists slot items with comparisons, skips free items, blocks locked ones, suggests the most spare', () => {
    const { eng, hero, found } = setup();
    hero.inventory.push(item('seed_sungrass', 'seedx'), item('iron_key', 'keyx', { keyDepth: 1 }));
    const list = swapCandidates(hero, found, known);
    expect(list.some((c) => c.item.id === 'seedx' || c.item.id === 'keyx')).toBe(false);
    expect(list.find((c) => c.item.id === 'lockd')!.blocked).toBe('Locked');
    const ls = list.find((c) => c.item.id === 'ls')!;
    expect(ls.deltas.find((d) => d.label === 'dmg')).toBeTruthy();
    const sug = suggestedCandidate(list)!;
    expect(sug.blocked).toBeNull();
    expect(sug.item.id).toBe(leastUseful(hero, known)?.id);
    // sorting keeps blocked rows last; filters narrow the list
    const sorted = sortCandidates(list, 'value', hero, known);
    expect(sorted[sorted.length - 1].blocked).toBe('Locked');
    expect(filterCandidates(list, found, 'same').every((c) => c.item.category === 'weapon')).toBe(true);
    expect(Number.isFinite(spareScore(hero, hero.inventory.find((i) => i.id === 'lockd')!, known))).toBe(false);
    void eng;
  });

  it('weapon deltas read as found minus carried, with strength lower-is-better', () => {
    const big = item('greatsword', 'g');
    const small = item('dagger', 's');
    const ds = swapDeltas(big, small, known.known);
    expect(ds.find((d) => d.label === 'dmg')!.better).toBe(true);
    const str = ds.find((d) => d.label === 'STR');
    if (str) expect(str.better).toBe(str.diff < 0);
  });

  it('preview matches the real exchange; the exchange is atomic and drops the old item on the floor', () => {
    const { eng, hero, floor, found } = setup();
    const before = snapshot(eng);
    const turn = eng.state.turn;
    const pv = previewSwap(hero, floor, found.id, 'd0');
    expect(pv.ok).toBe(true);
    expect(pv.usedAfter).toBe(pv.usedBefore);
    expect(eng.swapGroundItem(found.id, 'd0', 'drop')).toBe(true);
    expect(hero.inventory.some((i) => i.id === 'found')).toBe(true);
    expect(hero.inventory.some((i) => i.id === 'd0')).toBe(false);
    expect(floor.groundItems.some((g) => g.item.id === 'd0' && g.x === hero.x && g.y === hero.y)).toBe(true);
    expect(snapshot(eng)).toEqual(before); // nothing duplicated, nothing lost
    expect(slotsUsed(hero.inventory)).toBe(pv.usedAfter);
    expect(eng.state.turn).toBe(turn); // the exchange takes no turn
  });

  it('refusals change nothing: locked, quest items, a missing item, an item not underfoot', () => {
    const { eng, hero, floor, found } = setup();
    hero.inventory[7] = { ...item('dagger', 'quest'), questId: 'q1' };
    const before = JSON.stringify({ inv: hero.inventory, g: floor.groundItems });
    for (const drop of ['lockd', 'quest', 'nope']) {
      expect(previewSwap(hero, floor, found.id, drop).ok).toBe(false);
      expect(swapWithGround(hero, floor, found.id, drop, 'drop').ok).toBe(false);
    }
    const far = item('mace', 'far');
    floor.groundItems.push({ x: hero.x + 50, y: hero.y, item: far });
    expect(swapWithGround(hero, floor, 'far', 'd0', 'drop').ok).toBe(false);
    floor.groundItems.pop();
    expect(JSON.stringify({ inv: hero.inventory, g: floor.groundItems })).toBe(before);
    void eng;
  });

  it('cancelling (closing the sheet) needs no command at all: inventory and turn untouched', () => {
    const { eng, hero, found } = setup();
    const before = JSON.stringify(hero.inventory);
    const turn = eng.state.turn;
    swapCandidates(hero, found, known); // what opening the sheet computes
    previewSwap(hero, eng.getFloor(), found.id, 'd1'); // what selecting a row computes
    expect(JSON.stringify(hero.inventory)).toBe(before);
    expect(eng.state.turn).toBe(turn);
    expect(eng.getFloor().groundItems.some((g) => g.item.id === 'found')).toBe(true);
  });

  it('a stackable find never offers its own stack; a stack given up leaves whole', () => {
    const { hero, floor } = setup();
    hero.inventory[9] = { ...item('potion_healing', 'ph'), quantity: 3 };
    const pot = item('potion_healing', 'ph2');
    expect(swapCandidates(hero, pot, known).some((c) => c.item.id === 'ph')).toBe(false);
    const found = floor.groundItems[floor.groundItems.length - 1].item;
    expect(swapWithGround(hero, floor, found.id, 'ph', 'drop').ok).toBe(true);
    expect(floor.groundItems.find((g) => g.item.id === 'ph')!.item.quantity).toBe(3);
  });

  it('the sheet is wired into the app (auto-open when safe, HUD chip, bag button) and sends one swap_ground', () => {
    const app = src('src/ui/App.tsx');
    // loaded on first use, so it sits in a Suspense
    expect(app).toMatch(/LazySwapModal = React\.lazy\(\(\) => import\('\.\/SwapModal'\)/);
    expect(app).toMatch(/modal === 'swap' && \(\s*<React\.Suspense[^>]*>\s*<LazySwapModal/);
    expect(app).toMatch(/type: 'swap_ground', groundItemId, dropItemId, mode/);
    expect(app).toMatch(/data-testid="swap-chip"/);
    expect(src('src/ui/Backpack.tsx')).toMatch(/data-testid="open-swap"/);
  });

  it('useGroundItem consumes food/potions directly off the floor when backpack is full, and restores on danger-confirm cancel', () => {
    const { eng, hero, floor } = setup();
    hero.hunger = 50;
    const ration = item('ration', 'ground_ration');
    floor.groundItems.push({ x: hero.x, y: hero.y, item: ration });
    expect(eng.useGroundItem(ration.id)).toBe(true);
    expect(hero.hunger).toBeLessThan(50);
    expect(floor.groundItems.some((g) => g.item.id === ration.id)).toBe(false);

    // Unknown potion next to an enemy asks for confirmation first and stays on the floor
    eng.confirmDangers = true;
    const pot = { ...item('potion_toxic_gas', 'ground_pot'), identified: false };
    eng.state.identifiedTemplates = eng.state.identifiedTemplates.filter((t) => t !== 'potion_toxic_gas');
    floor.groundItems.push({ x: hero.x, y: hero.y, item: pot });
    floor.enemies.push({
      id: 'foe1', kind: 'rat', name: 'Rat', x: hero.x + 1, y: hero.y,
      hp: 10, maxHp: 10, attack: 2, defense: 0, speed: 1, xpValue: 1,
      aiState: 'hunting', alerted: true, statuses: [], isAlly: false,
    } as any);
    expect(eng.useGroundItem(pot.id)).toBe(false);
    expect(floor.groundItems.some((g) => g.item.id === pot.id)).toBe(true);
    // Second attempt confirms and drinks it off the floor
    expect(eng.useGroundItem(pot.id)).toBe(true);
    expect(floor.groundItems.some((g) => g.item.id === pot.id)).toBe(false);
  });

  it('putting a carried ring on frees a slot so the ground item can be taken', () => {
    const { eng, hero, floor, found } = setup();
    const ring = item('ring_might', 'bag_ring');
    hero.inventory[0] = ring;
    hero.equipment.ring = hero.equipment.ring2 = null;
    expect(canFit(hero, found)).toBe(false);
    expect(eng.equipItem(ring.id)).toBe(true);
    expect(canFit(hero, found)).toBe(true);
    expect(eng.pickupGroundItem(found.id)).toBe(true);
    expect(hero.inventory.some((i) => i.id === found.id)).toBe(true);
    expect(floor.groundItems.some((g) => g.item.id === found.id)).toBe(false);
  });

  it('co-op supports use_ground_item and pickup_ground commands when backpack is full', () => {
    const settings: CoopRoomSettings = {
      seed: 'swap-coop', difficulty: 'normal', maxPlayers: 2, maxDepth: 25,
      hardcore: false, lootMode: 'free_for_all', turnTimerSec: 20, isPublic: false, roomName: 'SwapTest',
    };
    const coop = new CoopEngine('TEST', settings, [{ playerId: 'p1', name: 'Ada', heroClass: 'warrior' }]);
    const floor = coop.getFloor();
    floor.enemies = [];
    const hero = coop.state.heroes.p1;
    hero.inventory = Array.from({ length: PACK_BASE }, (_, idx) => item('dagger', `c${idx}`));
    hero.inventory[0] = item('ring_might', 'bag_ring');
    hero.hunger = 40;
    const groundFood = item('ration', 'g_food');
    const groundMace = item('mace', 'g_mace');
    floor.groundItems.push({ x: hero.x, y: hero.y, item: groundFood });
    floor.groundItems.push({ x: hero.x, y: hero.y, item: groundMace });

    // Use ground food directly off the floor
    expect(coop.handlePlayerCommand('p1', { type: 'use_ground_item', groundItemId: groundFood.id }).ok).toBe(true);
    expect(hero.hunger).toBeLessThan(40);
    expect(floor.groundItems.some((g) => g.item.id === groundFood.id)).toBe(false);

    // Put the ring on to free a slot, then pick up the ground mace
    expect(coop.handlePlayerCommand('p1', { type: 'equip_item', itemId: 'bag_ring' }).ok).toBe(true);
    expect(coop.handlePlayerCommand('p1', { type: 'pickup_ground', groundItemId: groundMace.id }).ok).toBe(true);
    expect(hero.inventory.some((i) => i.id === groundMace.id)).toBe(true);
    expect(floor.groundItems.some((g) => g.item.id === groundMace.id)).toBe(false);
  });

  it('SwapModal exposes carried-item use, ground-item use, and Take when space opens up', () => {
    const swapModal = src('src/ui/SwapModal.tsx');
    const app = src('src/ui/App.tsx');
    expect(swapModal).toMatch(/data-testid=\{`swap-use-\$\{it\.id\}`\}/);
    expect(swapModal).toMatch(/data-testid="swap-use-ground"/);
    expect(swapModal).toMatch(/data-testid="swap-take"/);
    expect(swapModal).toMatch(/data-testid="swap-salvage"/);
    expect(app).toMatch(/onUseCarried=/);
    expect(app).toMatch(/onUseGround=/);
    expect(app).toMatch(/onTakeGround=/);
  });

  it('swapGroundItem salvage mode converts the replaced item to gold', () => {
    const { eng, hero, floor, found } = setup();
    const goldBefore = hero.gold;
    const pv = previewSwap(hero, floor, found.id, 'd0', 'salvage');
    expect(pv.ok).toBe(true);
    expect(pv.gold).toBeGreaterThan(0);
    expect(eng.swapGroundItem(found.id, 'd0', 'salvage')).toBe(true);
    expect(hero.gold).toBe(goldBefore + pv.gold);
    expect(hero.inventory.some((i) => i.id === found.id)).toBe(true);
    expect(floor.groundItems.some((g) => g.item.id === 'd0')).toBe(false);
  });

  it('viscosity armor glyph defers 30% of a heavy hit into a 3-turn trickle', () => {
    const { hero, floor } = setup();
    hero.defenseSkill = 0;
    hero.equipment.armor = { ...item('leather_armor', 'visc_armor'), level: 0, glyph: 'viscosity' };
    const foe = {
      id: 'brute', kind: 'gnoll_brute', name: 'Brute', x: hero.x + 1, y: hero.y,
      hp: 30, maxHp: 30, minDmg: 25, maxDmg: 25, attackSkill: 999, speed: 1, xpValue: 5,
      aiState: 'hunting', alerted: true, statuses: [], isAlly: false,
    } as any;
    const res = resolveEnemyAttack(foe, hero, new SeededRNG('visc-1'), { floor });
    expect(res.hit).toBe(true);
    expect(res.note).toBe('viscosity');
    expect(hero.statuses.some((s) => s.kind === 'bleeding' && s.duration === 3)).toBe(true);
  });
});
