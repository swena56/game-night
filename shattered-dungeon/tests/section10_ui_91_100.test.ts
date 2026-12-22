import { describe, expect, it } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { GameEngine } from '../src/core/engine';
import { TileType, type Enemy } from '../src/core/types';
import { computeTurnPreview } from '../src/ui/turnPreview';
import {
  cycleActionBarMode,
  DEFAULT_HUD_LAYOUT,
  resolveCompactHud,
  resolveMobileDpad,
  setMobileInputMode,
  toggleLogCollapsed,
} from '../src/ui/hudLayout';
import {
  isTextEntryElement,
  readGamepadNavAction,
  RETICLE_DIR_KEYS,
  stepReticle,
} from '../src/ui/focusNav';
import {
  COLOR_VISION_MODES,
  colorVisionCssVars,
  contrastRatio,
  ELEMENT_PALETTES,
  getAccessibleStatusStyle,
  RARITY_PALETTES,
  TELEGRAPH_PALETTES,
} from '../src/ui/colorVision';
import { searchBestiary, searchCodexAndRules } from '../src/ui/bestiaryCodex';
import { RulesReference } from '../src/ui/RulesReference';
import {
  encodeSeedShareCard,
  formatSeedCardText,
  generateRandomSeed,
  parseSeedShareCard,
} from '../src/ui/copySeed';
import {
  attackSandboxDummy,
  createSandboxState,
  resetSandbox,
  switchSandboxLoadout,
} from '../src/ui/hearthSandbox';
import { Sanctuary } from '../src/ui/Sanctuary';
import { compareRuns, filterAndSortRuns } from '../src/ui/runHistoryBrowser';
import type { RunRecord } from '../src/save/storage';
import {
  appendReplayFrame,
  captureReplayFrame,
  createReplayBundle,
  parseReplay,
  rotatePointForCamera,
  serializeReplay,
  stepReplayIndex,
} from '../src/ui/replayViewer';
import {
  ColorVisionPalettePreview,
  HearthSandboxModal,
  HudLayoutControls,
  ReplayViewerModal,
  SeedSharePanel,
} from '../src/ui/Section10Panels';

describe('Section 10 UI & Accessibility (#91, #93–#100)', () => {
  it('#91: computes turn preview with exact path, oil cost, hazard ticks, and danger-arc LOS enemies', () => {
    const engine = new GameEngine({ seed: 'PREVIEW91', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const floor = engine.getFloor();
    const { hero } = engine.state;

    // Carve a 1-tile-wide corridor east of the hero with fire on step 2 so path must cross it
    for (let dx = 0; dx <= 4; dx++) {
      const idx = hero.y * floor.width + (hero.x + dx);
      if (floor.tiles[idx]) {
        floor.tiles[idx].type = TileType.Floor;
        floor.tiles[idx].visible = true;
        floor.tiles[idx].explored = true;
        floor.tiles[idx].fire = dx === 2 ? 3 : 0;
      }
      if (dx === 2) {
        const nIdx = (hero.y - 1) * floor.width + (hero.x + dx);
        const sIdx = (hero.y + 1) * floor.width + (hero.x + dx);
        if (floor.tiles[nIdx]) floor.tiles[nIdx].type = TileType.Wall;
        if (floor.tiles[sIdx]) floor.tiles[sIdx].type = TileType.Wall;
      }
    }
    const targetX = hero.x + 3;
    const targetY = hero.y;

    // Place a wall blocking LOS from hero to an enemy at (hero.x + 3, hero.y - 2),
    // but open LOS from targetX, targetY!
    const wallY = hero.y - 1;
    const wallIdx = wallY * floor.width + (hero.x + 1);
    if (floor.tiles[wallIdx]) floor.tiles[wallIdx].type = TileType.Wall;
    const openIdx = wallY * floor.width + targetX;
    if (floor.tiles[openIdx]) floor.tiles[openIdx].type = TileType.Floor;
    const enemyY = hero.y - 2;
    const enemyIdx = enemyY * floor.width + targetX;
    if (floor.tiles[enemyIdx]) {
      floor.tiles[enemyIdx].type = TileType.Floor;
      floor.tiles[enemyIdx].visible = true;
      floor.tiles[enemyIdx].explored = true;
    }
    floor.enemies = [
      {
        id: 'arc-rat',
        kind: 'rat',
        name: 'Sewer Rat',
        x: targetX,
        y: enemyY,
        hp: 8,
        maxHp: 8,
        attackSkill: 8,
        defenseSkill: 2,
        minDmg: 1,
        maxDmg: 3,
        dr: 0,
        exp: 2,
        moveSpeed: 1,
        attackDelay: 1,
        aiState: 'sleeping',
        isBoss: false,
        isElite: false,
        color: '#888',
        scale: 1,
        statuses: [],
      } as unknown as Enemy,
    ];

    const preview = computeTurnPreview(engine.state, targetX, targetY);
    expect(preview).not.toBeNull();
    expect(preview!.mode).toBe('move');
    expect(preview!.steps).toBeGreaterThanOrEqual(3);
    expect(preview!.oilCost).toBeGreaterThan(0);
    expect(preview!.hazardTicks.some((h) => h.kind === 'fire')).toBe(true);
    expect(preview!.newLosEnemies.some((e) => e.id === 'arc-rat')).toBe(true);
  });

  it('#93: manages customizable HUD layout, compact action bar, mobile d-pad vs tap, and collapsible log', () => {
    let prefs = { ...DEFAULT_HUD_LAYOUT };
    expect(resolveCompactHud(prefs, 1280, 800)).toBe(false);
    expect(resolveCompactHud(prefs, 390, 844)).toBe(true);

    prefs = cycleActionBarMode(prefs);
    expect(prefs.actionBarMode).toBe('compact');

    prefs = toggleLogCollapsed(prefs);
    expect(prefs.logCollapsed).toBe(true);

    prefs = setMobileInputMode(prefs, 'tap');
    expect(resolveMobileDpad(prefs, true, true)).toBe(false);

    prefs = setMobileInputMode(prefs, 'dpad');
    expect(resolveMobileDpad(prefs, false, false)).toBe(true);

    const html = renderToStaticMarkup(
      React.createElement(HudLayoutControls, { prefs, onChange: () => {} }),
    );
    expect(html).toContain('Action Bar: Compact');
    expect(html).toContain('Log Panel: Collapsed');
    expect(html).toContain('Thumb D-Pad');
    expect(html).toContain('Tap-to-Move');
  });

  it('#94: supports keyboard reticle movement, text-entry guard, and standard gamepad navigation', () => {
    expect(RETICLE_DIR_KEYS.w).toBe('up');
    expect(RETICLE_DIR_KEYS.ArrowRight).toBe('right');
    expect(stepReticle({ x: 0, y: 0 }, 'left', { width: 10, height: 10 })).toEqual({ x: 0, y: 0 });
    expect(stepReticle({ x: 4, y: 4 }, 'down', { width: 10, height: 10 })).toEqual({ x: 4, y: 5 });

    expect(isTextEntryElement(null)).toBe(false);
    expect(isTextEntryElement({ tagName: 'TEXTAREA' } as unknown as Element)).toBe(true);
    expect(isTextEntryElement({ tagName: 'INPUT', type: 'search' } as unknown as Element)).toBe(true);
    expect(isTextEntryElement({ tagName: 'INPUT', type: 'checkbox' } as unknown as Element)).toBe(false);

    expect(
      readGamepadNavAction({
        axes: [0, 0],
        buttons: [{ pressed: true }] as unknown as readonly GamepadButton[],
      }),
    ).toBe('confirm');
    expect(
      readGamepadNavAction({
        axes: [-0.9, 0],
        buttons: [] as unknown as readonly GamepadButton[],
      }),
    ).toBe('left');
  });

  it('#95: provides colorblind-safe & high-contrast elemental, rarity, and telegraph palettes with distinct shapes', () => {
    for (const { id } of COLOR_VISION_MODES) {
      const elems = Object.values(ELEMENT_PALETTES[id]);
      const rarities = Object.values(RARITY_PALETTES[id]);
      const telegraphs = Object.values(TELEGRAPH_PALETTES[id]);

      // Distinct shapes within each category
      expect(new Set(elems.map((e) => e.shape)).size).toBe(elems.length);
      expect(new Set(rarities.map((r) => r.shape)).size).toBe(rarities.length);
      expect(new Set(telegraphs.map((t) => t.shape)).size).toBe(telegraphs.length);

      // High contrast (>= 4.5:1) against their badge background
      for (const entry of [...elems, ...rarities, ...telegraphs]) {
        expect(contrastRatio(entry.color, entry.bg)).toBeGreaterThanOrEqual(4.5);
      }
    }

    const vars = colorVisionCssVars('deuteranopia');
    expect(vars['--spd-elem-fire']).toBeDefined();
    expect(getAccessibleStatusStyle('tritanopia', 'telegraph', 'melee').shape).toBe('✕');

    const html = renderToStaticMarkup(
      React.createElement(ColorVisionPalettePreview, { mode: 'deuteranopia' }),
    );
    expect(html).toContain('Deuteranopia');
    expect(html).toContain('Melee threat');
  });

  it('#96: provides searchable Bestiary & mid-run Mechanics Codex with resistances and weaknesses', () => {
    const all = searchBestiary('', { discovered: ['rat', 'burning_fist', 'evil_eye'], onlyDiscovered: true });
    expect(all.length).toBe(3);

    const fireFoes = searchBestiary('Frost', { discovered: ['rat', 'burning_fist'], onlyDiscovered: true });
    expect(fireFoes.some((e) => e.kind === 'burning_fist')).toBe(true);

    const combined = searchCodexAndRules('torch', ['rat']);
    expect(combined.rules.length).toBeGreaterThan(0);

    const html = renderToStaticMarkup(
      React.createElement(RulesReference, { onClose: () => {}, discoveredEnemies: ['burning_fist'] }),
    );
    expect(html).toContain('Mechanics Codex');
    expect(html).toContain('Bestiary (1)');
  });

  it('#97: generates instant re-rolled seeds and encodes/parses seed-sharing cards with class & mutator tags', () => {
    const s1 = generateRandomSeed(() => 0.1);
    const s2 = generateRandomSeed(() => 0.9);
    expect(s1).toMatch(/^TW-[A-Z0-9]{6}$/);
    expect(s1).not.toBe(s2);

    const card = {
      seed: 'RACE-2026',
      heroClass: 'mage',
      difficulty: 'hard',
      mutators: ['darkness', 'ironman'],
      maxDepth: 25,
    };
    const encoded = encodeSeedShareCard(card);
    const parsed = parseSeedShareCard(encoded);
    expect(parsed).toEqual(card);
    expect(formatSeedCardText(card)).toContain('Class: Runecaster');
    expect(formatSeedCardText(card)).toContain('Mutators: darkness, ironman');

    const html = renderToStaticMarkup(
      React.createElement(SeedSharePanel, { card, onApplyCard: () => {} }),
    );
    expect(html).toContain('Re-roll Seed');
    expect(html).toContain('Copy Share Card');
  });

  it('#98: simulates Hearth Training Courtyard sandbox with weapons and elemental combos', () => {
    let sim = createSandboxState({ heroClass: 'mage', weaponId: 'longsword', dummyKind: 'wet' });
    const lightningRes = attackSandboxDummy(sim, 'lightning');
    expect(lightningRes.combo).toBe('Shock Chain');
    expect(lightningRes.damage).toBeGreaterThan(8);

    sim = switchSandboxLoadout(lightningRes.state, { dummyKind: 'oiled', weaponId: 'warhammer' });
    const fireRes = attackSandboxDummy(sim, 'fire');
    expect(fireRes.combo).toBe('Flash Ignition');
    expect(fireRes.state.combosTriggered).toContain('Flash Ignition');

    const reset = resetSandbox(fireRes.state);
    expect(reset.turn).toBe(0);
    expect(reset.totalDamage).toBe(0);

    const sanctuaryHtml = renderToStaticMarkup(
      React.createElement(Sanctuary, { offer: ['boon_ember'], onChoose: () => {}, onSound: () => {} }),
    );
    expect(sanctuaryHtml).toContain('The Threshold');

    const sandboxHtml = renderToStaticMarkup(
      React.createElement(HearthSandboxModal, { heroClass: 'warrior', onClose: () => {} }),
    );
    expect(sandboxHtml).toContain('Sanctuary Training Courtyard');
  });

  it('#99: filters, sorts, and compares local run-history records with gear, talents, and floor pacing', () => {
    const runs: RunRecord[] = [
      {
        id: 'r1',
        date: '2026-12-20T10:00:00Z',
        seed: 'ALPHA',
        outcome: 'victory',
        depth: 25,
        level: 18,
        kills: 140,
        score: 9200,
        cause: '',
        heroClass: 'warrior',
        turns: 1800,
        damageDealt: 3200,
        damageTaken: 650,
        finalGear: ['Runed Greatsword +3', 'Plate Armor +2'],
      },
      {
        id: 'r2',
        date: '2026-12-21T10:00:00Z',
        seed: 'BETA',
        outcome: 'dead',
        depth: 12,
        level: 10,
        kills: 60,
        score: 3100,
        cause: 'Slain by Warden',
        heroClass: 'rogue',
        turns: 900,
        damageDealt: 1100,
        damageTaken: 420,
        finalGear: ['Twin Daggers +1', 'Plate Armor +2'],
      },
    ];

    const victories = filterAndSortRuns(runs, { outcome: 'victory' });
    expect(victories).toHaveLength(1);
    expect(victories[0].id).toBe('r1');

    const byScore = filterAndSortRuns(runs, { sortBy: 'score' });
    expect(byScore[0].id).toBe('r1');

    const cmp = compareRuns(runs[0], runs[1], {
      r1: { runId: 'r1', talents: ['cleave:2'], gear: ['Runed Greatsword +3', 'Plate Armor +2'], floorPacing: [{ depth: 1, turn: 1, hp: 30, maxHp: 30 }, { depth: 10, turn: 620, hp: 45, maxHp: 60 }] },
      r2: { runId: 'r2', talents: ['backstab:2'], gear: ['Twin Daggers +1', 'Plate Armor +2'], floorPacing: [{ depth: 1, turn: 1, hp: 24, maxHp: 24 }, { depth: 10, turn: 710, hp: 20, maxHp: 42 }] },
    });
    expect(cmp.scoreDelta).toBe(6100);
    expect(cmp.sharedGear).toEqual(['Plate Armor +2']);
    expect(cmp.onlyAGear).toEqual(['Runed Greatsword +3']);
    expect(cmp.pacingRows).toHaveLength(2);
  });

  it('#100: records, serializes, parses, scrubs, and rotates camera angles for turn-by-turn replays', () => {
    const engine = new GameEngine({ seed: 'REPLAY100', difficulty: 'normal', heroClass: 'rogue', maxDepth: 25 });
    const f1 = captureReplayFrame(engine.state, 'Run started');
    let frames = appendReplayFrame([], f1);
    const f2 = { ...f1, turn: f1.turn + 1, heroX: f1.heroX + 1, event: 'Stepped east' };
    frames = appendReplayFrame(frames, f2);

    const bundle = createReplayBundle(engine.state, frames);
    const json = serializeReplay(bundle);
    const parsed = parseReplay(json);
    expect(parsed).not.toBeNull();
    expect(parsed!.frames).toHaveLength(2);

    expect(stepReplayIndex(0, -1, 2)).toBe(0);
    expect(stepReplayIndex(0, 1, 2)).toBe(1);
    expect(stepReplayIndex(1, 5, 2)).toBe(1);

    // 90-degree camera rotation of (x+2, y) around (x, y) -> (0, 2)
    expect(rotatePointForCamera(12, 10, 10, 10, 90)).toEqual({ x: 0, y: 2 });

    const html = renderToStaticMarkup(
      React.createElement(ReplayViewerModal, { bundle, onClose: () => {} }),
    );
    expect(html).toContain('Turn-by-Turn Replay Viewer');
    expect(html).toContain('Export Replay JSON');
  });
});
