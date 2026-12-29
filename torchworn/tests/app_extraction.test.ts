import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { GameEngine } from '../src/core/engine';
import { createItemFromTemplate } from '../src/core/content';
import { TileType } from '../src/core/types';
import {
  FULLSCREEN_BLOCKING_MODALS,
  hasBlockingModal,
  isGameplayKeyBlocked,
  resolveEscapeAction,
  type ActiveModal,
  type EscapeContext,
} from '../src/ui/blockingModal';
import {
  buildCoopTargetCommand,
  getAimRefusal,
  isAnyAimModeActive,
  resolveQuickslotAim,
  resolveRendererTargeting,
  resolveWeaponArtActivation,
} from '../src/ui/targeting';

function makeEngine(heroClass: 'warrior' | 'duelist' | 'mage' = 'duelist') {
  const eng = new GameEngine({
    seed: 'EXTRACT-TEST-1',
    difficulty: 'normal',
    heroClass,
    maxDepth: 25,
  });
  const floor = eng.getFloor();
  floor.enemies = [];
  // Ensure open floor tiles around hero so visibility & adjacency are deterministic
  const { x: hx, y: hy } = eng.state.hero;
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const nx = hx + dx;
      const ny = hy + dy;
      if (nx > 0 && ny > 0 && nx < floor.width - 1 && ny < floor.height - 1) {
        const tile = floor.tiles[ny * floor.width + nx];
        tile.type = TileType.Floor;
        tile.visible = true;
        tile.explored = true;
      }
    }
  }
  return eng;
}

function addRat(eng: GameEngine, id: string, x: number, y: number, hp = 12) {
  eng.getFloor().enemies.push({
    id,
    kind: 'rat',
    name: 'Rat',
    x,
    y,
    hp,
    maxHp: 12,
    attack: 3,
    defense: 0,
    minDmg: 2,
    maxDmg: 4,
    attackSkill: 8,
    defenseSkill: 2,
    speed: 1,
    xpValue: 2,
    aiState: 'hunting',
    alerted: true,
    statuses: [],
    isAlly: false,
  } as any);
}

describe('blockingModal classifier & unified Escape rules (TW-107)', () => {
  it('returns false during unobstructed gameplay and death/ending animations', () => {
    expect(hasBlockingModal({ modal: 'none', runStatus: 'playing' })).toBe(false);
    expect(hasBlockingModal({ modal: 'none', runStatus: 'dead', showEndModal: false })).toBe(false);
    expect(hasBlockingModal({ modal: 'none', runStatus: 'victory', showEndModal: false })).toBe(false);
  });

  it('returns true for every full-screen modal identifier', () => {
    const expected: ActiveModal[] = [
      'inventory',
      'shop',
      'settings',
      'journal',
      'inscriptionCodex',
      'pause',
      'hero',
      'classSelect',
      'shortcuts',
      'rules',
      'look',
      'report',
      'coop',
      'trade',
      'alchemy',
      'shrine',
      'meeting',
      'challenge',
      'station',
      'quest',
      'inscription',
      'swap',
      'debug',
    ];
    for (const m of expected) {
      expect(FULLSCREEN_BLOCKING_MODALS.has(m)).toBe(true);
      expect(hasBlockingModal({ modal: m })).toBe(true);
    }
  });

  it('returns true for Sanctuary, Title, Replay, Sandbox, Run Summary, and prompt overlays', () => {
    expect(hasBlockingModal({ modal: 'none', titleOpen: true })).toBe(true);
    expect(hasBlockingModal({ modal: 'none', hasBoonOffer: true })).toBe(true);
    expect(hasBlockingModal({ modal: 'none', sandboxOpen: true })).toBe(true);
    expect(hasBlockingModal({ modal: 'none', replayOpen: true })).toBe(true);
    expect(hasBlockingModal({ modal: 'none', abandonAsk: true })).toBe(true);
    expect(hasBlockingModal({ modal: 'none', chasmPrompt: true })).toBe(true);
    expect(hasBlockingModal({ modal: 'none', lateRun: true })).toBe(true);
    expect(hasBlockingModal({ modal: 'none', hasRelicOffer: true })).toBe(true);
    expect(hasBlockingModal({ modal: 'none', hasPrepOffer: true })).toBe(true);
    expect(hasBlockingModal({ modal: 'none', hasEdgeOffer: true })).toBe(true);
    expect(hasBlockingModal({ modal: 'none', hasRushDraft: true })).toBe(true);
    expect(hasBlockingModal({ modal: 'none', hasLevelUpOffer: true })).toBe(true);
    expect(hasBlockingModal({ modal: 'none', hasCrownOffer: true })).toBe(true);
    expect(hasBlockingModal({ modal: 'none', hasMatchResults: true })).toBe(true);
    expect(hasBlockingModal({ modal: 'none', hasDescent: true })).toBe(true);
    expect(hasBlockingModal({ modal: 'none', hasCacheOffer: true })).toBe(true);
    expect(hasBlockingModal({ modal: 'none', hasReturnCard: true })).toBe(true);
    expect(hasBlockingModal({ modal: 'none', runStatus: 'dead', showEndModal: true })).toBe(true);
    expect(hasBlockingModal({ modal: 'none', runStatus: 'victory', showEndModal: true })).toBe(true);
  });

  it('resolves Escape key layers in strict top-down priority order', () => {
    const base: EscapeContext = {
      levelUpOpen: false,
      titleOpen: false,
      photoMode: false,
      abandonAsk: false,
      sandboxOpen: false,
      replayOpen: false,
      modal: 'none',
      chasmPrompt: false,
      tipOpen: false,
      ctxTip: false,
      targetMode: null,
      mapOpen: false,
      menuOpen: false,
    };

    expect(resolveEscapeAction(base)).toBe('openPause');
    expect(resolveEscapeAction({ ...base, menuOpen: true })).toBe('closeMenu');
    expect(resolveEscapeAction({ ...base, menuOpen: true, mapOpen: true })).toBe('closeMap');
    expect(resolveEscapeAction({ ...base, mapOpen: true, targetMode: { kind: 'kick' } })).toBe('cancelTargetMode');
    expect(resolveEscapeAction({ ...base, targetMode: { kind: 'kick' }, ctxTip: true })).toBe('closeCtxTip');
    expect(resolveEscapeAction({ ...base, ctxTip: true, tipOpen: true })).toBe('dismissTips');
    expect(resolveEscapeAction({ ...base, tipOpen: true, chasmPrompt: true })).toBe('closeChasmPrompt');
    expect(resolveEscapeAction({ ...base, chasmPrompt: true, modal: 'inventory' })).toBe('closeModal');
    // a talent is put off, with no pause menu opened behind the window (1.8); a menu opened over it closes first
    expect(resolveEscapeAction({ ...base, tipOpen: true, levelUpOpen: true })).toBe('laterLevelUp');
    expect(resolveEscapeAction({ ...base, levelUpOpen: true, modal: 'pause' })).toBe('closeModal');
    expect(resolveEscapeAction({ ...base, modal: 'inventory', replayOpen: true })).toBe('closeReplay');
    expect(resolveEscapeAction({ ...base, replayOpen: true, sandboxOpen: true })).toBe('closeSandbox');
    expect(resolveEscapeAction({ ...base, sandboxOpen: true, abandonAsk: true })).toBe('closeAbandonAsk');
    expect(resolveEscapeAction({ ...base, abandonAsk: true, photoMode: true })).toBe('exitPhotoMode');

    // Title screen never opens pause on Escape
    expect(resolveEscapeAction({ ...base, titleOpen: true })).toBe('closeModal');
    expect(resolveEscapeAction({ ...base, titleOpen: true, abandonAsk: true })).toBe('closeAbandonAsk');
    expect(resolveEscapeAction({ ...base, titleOpen: true, sandboxOpen: true })).toBe('closeSandbox');
  });

  it('blocks gameplay hotkeys when any modal, prompt, or unready state is active', () => {
    const clear = {
      modal: 'none' as ActiveModal,
      titleOpen: false,
      windowInWay: false,
      abandonAsk: false,
      sandboxOpen: false,
      replayOpen: false,
      ready: true,
      hasCrownOffer: false,
      hasBoonOffer: false,
    };
    expect(isGameplayKeyBlocked(clear)).toBe(false);
    expect(isGameplayKeyBlocked({ ...clear, modal: 'inventory' })).toBe(true);
    expect(isGameplayKeyBlocked({ ...clear, ready: false })).toBe(true);
    expect(isGameplayKeyBlocked({ ...clear, sandboxOpen: true })).toBe(true);
    expect(isGameplayKeyBlocked({ ...clear, replayOpen: true })).toBe(true);
    expect(isGameplayKeyBlocked({ ...clear, hasBoonOffer: true })).toBe(true);
    expect(isGameplayKeyBlocked({ ...clear, hasCrownOffer: true })).toBe(true);
  });
});

describe('targeting controller helpers (TW-107)', () => {
  it('resolves renderer targeting overlays for each mode', () => {
    const eng = makeEngine('duelist');
    expect(resolveRendererTargeting(null, eng)).toBeNull();
    expect(resolveRendererTargeting({ kind: 'kick' }, eng)).toEqual({ kind: 'adjacent', kicks: [] });
    expect(resolveRendererTargeting({ kind: 'flare' }, eng)).toEqual({ kind: 'line', aoe: 3 });
    expect(resolveRendererTargeting({ kind: 'duelist' }, eng)).toEqual({
      kind: 'enemy',
      range: eng.getWeaponArtInfo().range,
    });

    const firePot = createItemFromTemplate('potion_liquid_flame', 'p_fire', { identified: true });
    eng.state.hero.inventory.push(firePot);
    const spec = resolveRendererTargeting({ kind: 'throw', itemId: 'p_fire' }, eng);
    expect(spec).toMatchObject({ kind: 'line' });
    expect(spec && spec.kind === 'line' ? spec.aoe : -1).toBeGreaterThanOrEqual(0);
  });

  it('validates kick and weapon-art targets via getAimRefusal', () => {
    const eng = makeEngine('duelist');
    const { x: hx, y: hy } = eng.state.hero;
    addRat(eng, 'r_adj', hx + 1, hy);
    addRat(eng, 'r_far', hx + 2, hy);

    // Non-duelist/kick modes are never refused here
    expect(getAimRefusal(eng, { kind: 'flare' }, hx + 2, hy, null)).toBeNull();

    // Kick allows adjacent visible enemy, refuses empty tile and far enemy
    expect(getAimRefusal(eng, { kind: 'kick' }, hx + 1, hy, null)).toBeNull();
    expect(getAimRefusal(eng, { kind: 'kick' }, hx, hy + 1, null)).toMatch(/ringed foe/i);
    expect(getAimRefusal(eng, { kind: 'kick' }, hx + 2, hy, null)).toMatch(/right next to you/i);

    // Weapon art refuses empty tile, accepts adjacent enemy
    expect(getAimRefusal(eng, { kind: 'duelist' }, hx, hy + 1, null)).toMatch(/ringed foe/i);
    expect(getAimRefusal(eng, { kind: 'duelist' }, hx + 1, hy, null)).toBeNull();
  });

  it('resolves weapon art activation for 0, 1, and multiple targets', () => {
    const eng = makeEngine('duelist');
    const { x: hx, y: hy } = eng.state.hero;

    // 0 targets -> toast
    const empty = resolveWeaponArtActivation(eng, null, null, null);
    expect(empty.action).toBe('toast');

    // 1 target -> immediate fire
    addRat(eng, 'r1', hx + 1, hy, 10);
    expect(resolveWeaponArtActivation(eng, null, null, null)).toEqual({
      action: 'fire',
      x: hx + 1,
      y: hy,
    });

    // 2 targets -> aim mode first; second press while aiming fires at reticle target
    addRat(eng, 'r2', hx - 1, hy, 5);
    expect(resolveWeaponArtActivation(eng, null, null, null)).toEqual({ action: 'aim' });
    expect(resolveWeaponArtActivation(eng, null, { kind: 'duelist' }, { x: hx + 1, y: hy })).toEqual({
      action: 'fire',
      x: hx + 1,
      y: hy,
    });
    // Without reticle, picks weakest when equidistant (r2 has 5 hp vs r1 10 hp)
    expect(resolveWeaponArtActivation(eng, null, { kind: 'duelist' }, null)).toEqual({
      action: 'fire',
      x: hx - 1,
      y: hy,
    });
  });

  it('resolves quickslot throw/zap two-step aim and auto-target', () => {
    const eng = makeEngine('warrior');
    const { x: hx, y: hy } = eng.state.hero;

    // First press enters aim mode
    expect(resolveQuickslotAim(eng, null, null, 'throw', 'dart_1')).toEqual({
      action: 'aim',
      mode: { kind: 'throw', itemId: 'dart_1' },
    });

    // Second press with no enemies -> toast
    expect(resolveQuickslotAim(eng, null, { kind: 'throw', itemId: 'dart_1' }, 'throw', 'dart_1').action).toBe('toast');

    // Second press with enemies -> fires at nearest
    addRat(eng, 'r_far', hx + 2, hy);
    addRat(eng, 'r_near', hx + 1, hy);
    expect(resolveQuickslotAim(eng, null, { kind: 'throw', itemId: 'dart_1' }, 'throw', 'dart_1')).toEqual({
      action: 'fire',
      x: hx + 1,
      y: hy,
    });

    // Pressing a different item switches aim mode cleanly
    expect(resolveQuickslotAim(eng, null, { kind: 'throw', itemId: 'dart_1' }, 'zap', 'wand_1')).toEqual({
      action: 'aim',
      mode: { kind: 'zap', itemId: 'wand_1' },
    });
  });

  it('builds co-op commands and checks active aim modes', () => {
    expect(buildCoopTargetCommand({ kind: 'throw', itemId: 'i1' }, 4, 5)).toEqual({
      type: 'throw_item',
      itemId: 'i1',
      tx: 4,
      ty: 5,
    });
    expect(buildCoopTargetCommand({ kind: 'zap', itemId: 'w1' }, 4, 5)).toEqual({
      type: 'zap_item',
      itemId: 'w1',
      tx: 4,
      ty: 5,
    });
    expect(buildCoopTargetCommand({ kind: 'duelist' }, 4, 5)).toEqual({ type: 'weapon_art', tx: 4, ty: 5 });
    expect(buildCoopTargetCommand({ kind: 'kick' }, 4, 5)).toEqual({ type: 'kick', tx: 4, ty: 5 });
    expect(buildCoopTargetCommand({ kind: 'flare' }, 4, 5)).toBeNull();

    expect(isAnyAimModeActive(null, null, null)).toBe(false);
    expect(isAnyAimModeActive({ kind: 'kick' }, null, null)).toBe(true);
    expect(isAnyAimModeActive(null, 'danger', null)).toBe(true);
    expect(isAnyAimModeActive(null, null, { kind: 'attack' })).toBe(true);
  });
});

describe('App.tsx architecture wiring (TW-107)', () => {
  it('delegates modal/prompt hosting, inspect card, co-op banners, and exposes blockingModal pause hook', () => {
    const app = readFileSync(new URL('../src/ui/App.tsx', import.meta.url), 'utf8');
    expect(app).toMatch(/import \{ hasBlockingModal\b/);
    expect(app).toMatch(/useGameKeys\(input\);/);
    expect(app).toMatch(/<ContextRow\b/);
    const keys = readFileSync(new URL('../src/ui/gameKeys.ts', import.meta.url), 'utf8');
    expect(keys).toMatch(/import \{ isGameplayKeyBlocked, resolveEscapeAction/);
    expect(app.split('\n').length).toBeLessThan(4500); // it had grown past 5,000
    expect(app).toMatch(/import\('\.\/PromptHost'\)/);
    expect(app).toMatch(/import\('\.\.\/render\/scene'\)/);
    expect(app).toMatch(/import\('\.\.\/audio\/runtime'\)/);
    expect(app).toMatch(/import\('\.\.\/net\/coopClient'\)/);
    expect(app).toMatch(/import \{ InspectCard \} from '\.\/hud\/InspectCard'/);
    expect(app).toMatch(/import\('\.\/hud\/CoopBanners'\)/);
    expect(app).toMatch(/const blockingModal = hasBlockingModal\(/);
    expect(app).toMatch(/rendererRef\.current\?\.setModalPaused\(blockingModal\)/);
    expect(app).toMatch(/data-blocking-modal=\{blockingModal \? 'true' : 'false'\}/);
    // Dev soak bot is dynamically imported rather than statically bundled into startup
    expect(app).toMatch(/import\('\.\.\/sim\/balanceBot'\)/);
    expect(app).not.toMatch(/^import .* from '\.\.\/sim\/balanceBot'/m);
  });
});
