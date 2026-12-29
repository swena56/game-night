import { describe, expect, it } from 'vitest';
import { GameEngine } from '../src/core/engine';
import type { SimEvent } from '../src/core/types';
import { GESTURE_TIME, backpedals, computeCombatContactCue, gesturePose, summonRise, type GestureKind } from '../src/render/animationCues';
import { visibleEffectEvent } from '../src/render/effectVisibility';

describe('Stage 7 presentation cues (#2702–#2750)', () => {
  it('distinguishes parry, block, miss, and dodge contact cues', () => {
    expect(computeCombatContactCue('parry').shieldTiltRad).not.toBe(computeCombatContactCue('block').shieldTiltRad);
    expect(computeCombatContactCue('miss').label).toBe('Wide swing');
    expect(computeCombatContactCue('dodge').defenderTilt).toBeGreaterThan(0);
  });

  it('every gesture ends with the body upright again, and stays short', () => {
    for (const kind of Object.keys(GESTURE_TIME) as GestureKind[]) {
      const end = gesturePose(kind, 1);
      expect(end.bend, kind).toBeCloseTo(0);
      expect(end.sink, kind).toBeCloseTo(0);
      expect(GESTURE_TIME[kind], kind).toBeLessThan(1);
      const mid = gesturePose(kind, 0.5);
      expect([...mid.hand, mid.tilt, mid.roll, mid.open, mid.bend, mid.sink].every(Number.isFinite), kind).toBe(true);
    }
  });

  it('keeps facing a close foe when stepping straight away from it, and only then', () => {
    expect(backpedals(-1, 0, 1, 0)).toBe(true);
    expect(backpedals(0, 1, 1, 0)).toBe(false);
    expect(backpedals(1, 0, 1, 0)).toBe(false);
    expect(backpedals(-1, 0, 6, 0)).toBe(false);
  });

  it('raises a summoned creature from the floor to full height', () => {
    expect(summonRise(0)).toBe(0);
    expect(summonRise(0.2)).toBeLessThan(summonRise(0.4));
    expect(summonRise(5)).toBe(1);
  });

  it('drinking a potion is shown at the hero, and hidden when that tile is out of sight', () => {
    const eng = new GameEngine({ seed: 'gesture', heroClass: 'warrior', difficulty: 'normal', maxDepth: 25 });
    const seen: SimEvent[] = [];
    eng.events.subscribe((e) => seen.push(e));
    const potion = eng.state.hero.inventory.find((i) => i.templateId === 'potion_healing')
      ?? { ...eng.state.hero.inventory[0], id: 'test_potion', templateId: 'potion_healing', category: 'potion' as const, quantity: 1 };
    if (!eng.state.hero.inventory.includes(potion)) eng.state.hero.inventory.push(potion);
    eng.useItem(potion.id);
    const g = seen.find((e) => e.type === 'gesture');
    expect(g).toMatchObject({ kind: 'drink', actorId: eng.state.hero.id });
    const floor = eng.getFloor();
    expect(visibleEffectEvent(floor, g!)).toBe(true);
    const dark = floor.tiles.findIndex((t) => !t.visible);
    expect(visibleEffectEvent(floor, { ...g!, x: dark % floor.width, y: Math.floor(dark / floor.width) } as SimEvent)).toBe(false);
  });
});
