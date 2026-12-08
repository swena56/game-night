import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import {
  buildDiagnosticSnapshot,
  describeSoundCaption,
  getActionUnavailableReason,
  inspectNearbyTiles,
  searchRulesReference,
} from '../src/ui/accessibility';
import {
  applyBraceToIncomingHit,
  compareWeaponSpeed,
  createDefensiveBrace,
  describeEnemyTrigger,
  previewKnockback,
  previewThrowImpact,
  pushFinalTurn,
} from '../src/core/combatTactics';
import {
  createFloorContract,
  createSeedBookmark,
  estimateSafeRouteTurns,
  previewSalvage,
  reserveShopItem,
  SHORT_EXPEDITION_CONFIG,
  shouldRouteToReservedSlot,
  upsertMapMarker,
} from '../src/core/exploration';
import {
  acceptSwapProposal,
  attemptTurnHandoff,
  createSwapProposal,
  detectResourceConflicts,
  signalBreachReady,
  validateItemHandoff,
} from '../src/core/coopCoordination';
import {
  buildSurfaceReturnScene,
  CAMPFIRE_RECIPES,
  getRegionalEncounters,
  pickSeededEncounter,
  REGIONAL_RELICS,
} from '../src/core/regionalContent';
import {
  computeCombatContactCue,
  computeLocomotionPose,
  getMaterialImpactProfile,
  getStatusAnchorOffset,
} from '../src/render/animationCues';
import type { Enemy, Item } from '../src/core/types';

describe('Stages 1-7 Shattered Dungeon completion suite', () => {
  it('Stage 1: board inspector, directional captions, unavailable reasons, rules search, diagnostics', () => {
    const state = new GameEngine({ seed: 'stage1-seed', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 }).state;
    const inspected = inspectNearbyTiles(state, 5);
    expect(Array.isArray(inspected)).toBe(true);

    const caption = describeSoundCaption(
      { type: 'trap_triggered', x: state.hero.x + 2, y: state.hero.y - 1, kind: 'fire' },
      { x: state.hero.x, y: state.hero.y },
    );
    expect(caption?.direction).toBe('North-East');
    expect(caption?.priority).toBe('high');

    expect(getActionUnavailableReason({ cooldown: 2 })).toBe('Cooldown: 2 turns');
    expect(getActionUnavailableReason({ maxCharges: 3, charges: 0 })).toBe('No charges left');
    expect(searchRulesReference('stealth').length).toBeGreaterThan(0);

    const diag = buildDiagnosticSnapshot(state);
    expect(diag.seed).toBe('stage1-seed');
    expect(diag.heroClass).toBe('warrior');
  });

  it('Stage 2: final turns recap, weapon speed, knockback preview, brace, throw impact, enemy triggers', () => {
    let history = pushFinalTurn([], { turn: 1, hpBefore: 20, hpAfter: 18, action: 'Attack', events: ['Hit -2'] }, 3);
    history = pushFinalTurn(history, { turn: 2, hpBefore: 18, hpAfter: 12, action: 'Move', events: ['Trap -6'] }, 3);
    history = pushFinalTurn(history, { turn: 3, hpBefore: 12, hpAfter: 12, action: 'Brace', events: [] }, 3);
    history = pushFinalTurn(history, { turn: 4, hpBefore: 12, hpAfter: 0, action: 'Attack', events: ['Slain'] }, 3);
    expect(history).toHaveLength(3);
    expect(history[0].turn).toBe(2);

    const light = { id: 'w1', category: 'weapon', name: 'Dagger', delay: 0.8 } as unknown as Item & { delay: number };
    const heavy = { id: 'w2', category: 'weapon', name: 'Greataxe', delay: 2.0 } as unknown as Item & { delay: number };
    const cmp = compareWeaponSpeed(light, heavy, 1.0);
    expect(cmp.enemyDoubleActs).toBe(true);

    const state = new GameEngine({ seed: 'stage2-seed', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 }).state;
    const level = state.floors[state.currentDepth];
    const kb = previewKnockback(level, state.hero.x, state.hero.y, state.hero.x + 1, state.hero.y, 2);
    expect(kb.landing).toBeDefined();

    const brace = createDefensiveBrace(10, 2, 0.5);
    expect(applyBraceToIncomingHit(brace, 11, 10)).toEqual({ damage: 5, consumed: true });
    expect(applyBraceToIncomingHit(brace, 15, 10)).toEqual({ damage: 10, consumed: false });

    const impact = previewThrowImpact(level, state.hero.x, state.hero.y, 1);
    expect(impact.length).toBeGreaterThan(0);

    const explosiveFoe = { eliteAffix: 'explosive', isBoss: false } as unknown as Enemy;
    expect(describeEnemyTrigger(explosiveFoe)).toContain('Explodes on death');
  });

  it('Stage 3: reserved slot, salvage comparison, shop reservation, contracts, markers, short mode, bookmarks', () => {
    const potion = { id: 'p1', category: 'potion', name: 'Healing Potion' } as unknown as Item;
    expect(shouldRouteToReservedSlot(potion, { slotIndex: 0, category: 'potion', label: 'Healing' })).toBe(true);

    const wand = { id: 'w1', category: 'wand', name: 'Wand of Fire', tier: 2, upgrade: 1 } as unknown as Item;
    const salvage = previewSalvage(wand);
    expect(salvage.salvageArcaneDust).toBeGreaterThan(0);
    expect(salvage.recommended).toBe('salvage');

    const res = reserveShopItem(wand, 100, 'sewers', 0.25);
    expect(res.depositPaid).toBe(25);
    expect(res.remainingPrice).toBe(75);

    const contract = createFloorContract(2, 42);
    expect(contract.rewardGold).toBeGreaterThan(0);

    const markers = upsertMapMarker([], { id: 'm1', depth: 1, x: 4, y: 5, label: 'Need key' });
    expect(markers).toHaveLength(1);
    expect(estimateSafeRouteTurns({ x: 1, y: 1 }, { x: 4, y: 5 })).toBe(4);
    expect(SHORT_EXPEDITION_CONFIG.maxDepth).toBe(5);

    const bm = createSeedBookmark('seed-xyz', 'rogue', 'Great early dagger');
    expect(bm.seed).toBe('seed-xyz');
  });

  it('Stage 4: co-op swap, turn handoff, breach readiness, resource conflicts, item handoff', () => {
    const swap = createSwapProposal('p1', 'p2', { x: 3, y: 3 }, { x: 4, y: 3 }, 10);
    expect(swap).not.toBeNull();
    const swapped = acceptSwapProposal(swap!, 'p2', { x: 3, y: 3 }, { x: 4, y: 3 });
    expect(swapped.resolved).toBe(true);
    expect(swapped.newFromPos).toEqual({ x: 4, y: 3 });

    const tracker = { usedThisEncounter: new Set<string>() };
    expect(attemptTurnHandoff(tracker, 'p1', 'p2').ok).toBe(true);
    expect(attemptTurnHandoff(tracker, 'p1', 'p2').ok).toBe(false);

    const breach = { doorX: 5, doorY: 5, readyPlayers: new Set<string>() };
    expect(signalBreachReady(breach, 'p1', 2).ready).toBe(false);
    expect(signalBreachReady(breach, 'p2', 2).ready).toBe(true);

    const conflicts = detectResourceConflicts([
      { playerId: 'p1', x: 6, y: 6, resourceLabel: 'Treasure Chest' },
      { playerId: 'p2', x: 6, y: 6, resourceLabel: 'Treasure Chest' },
    ]);
    expect(conflicts).toHaveLength(1);

    expect(validateItemHandoff({ x: 1, y: 1 }, { x: 2, y: 1 }, 5, 20).ok).toBe(true);
    expect(validateItemHandoff({ x: 1, y: 1 }, { x: 5, y: 5 }, 5, 20).ok).toBe(false);
  });

  it('Stages 5 & 6: regional encounters, relics with class readings, recipes, surface return scene', () => {
    for (const region of ['sewers', 'prison', 'caves', 'metropolis', 'halls'] as const) {
      expect(getRegionalEncounters(region).length).toBeGreaterThanOrEqual(2);
      expect(pickSeededEncounter(region, 7).region).toBe(region);
    }
    expect(REGIONAL_RELICS).toHaveLength(5);
    expect(CAMPFIRE_RECIPES).toHaveLength(5);

    const scene = buildSurfaceReturnScene({
      heroClass: 'mage',
      relicsCollected: ['Drain Lantern'],
      minibossesDefeated: ['The Drowned Bellkeeper'],
    });
    expect(scene).toContain('Drain Lantern');
    expect(scene).toContain('The Drowned Bellkeeper');
  });

  it('Stage 7: locomotion poses, combat contact cues, material impacts, status anchors', () => {
    const waterStep = computeLocomotionPose({ progress: 0.5, inWater: true, isBraking: false, isBackpedaling: false });
    const dryStep = computeLocomotionPose({ progress: 0.5, inWater: false, isBraking: false, isBackpedaling: false });
    expect(waterStep.strideLift).toBeGreaterThan(dryStep.strideLift);

    expect(computeCombatContactCue('block').shieldTiltRad).toBeGreaterThan(0);
    expect(computeCombatContactCue('dodge').defenderTilt).toBeGreaterThan(0);
    expect(getMaterialImpactProfile('crystal').shape).toBe('shard');

    const a0 = getStatusAnchorOffset(0);
    const a1 = getStatusAnchorOffset(1);
    expect(a0.y).toBeGreaterThan(1);
    expect(a0.x).not.toBe(a1.x);
  });
});
