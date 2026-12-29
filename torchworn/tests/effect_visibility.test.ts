import { describe, expect, it } from 'vitest';
import type { DungeonFloor, SimEvent } from '../src/core/types';
import { visibleEffectEvent, visibleEffectFootprint, visibleEffectPath, visibleEffectTile } from '../src/render/effectVisibility';

const floor = { width: 3, height: 2, tiles: [
  { visible: true }, { visible: false }, { visible: true },
  { visible: true }, { visible: true }, { visible: true },
] } as DungeonFloor;

describe('effect visibility', () => {
  it('rejects hidden and invalid tile coordinates', () => {
    expect(visibleEffectTile(floor, 0, 0)).toBe(true);
    expect(visibleEffectTile(floor, 1, 0)).toBe(false);
    expect(visibleEffectTile(floor, 3, 0)).toBe(false);
    expect(visibleEffectTile(floor, NaN, 0)).toBe(false);
  });
  it('rejects footprints that extend onto hidden or out-of-bounds tiles', () => {
    expect(visibleEffectFootprint(floor, 0, 0, 0.4)).toBe(true);
    expect(visibleEffectFootprint(floor, 0, 0, 0.6)).toBe(false);
    expect(visibleEffectFootprint(floor, 1, 1, 0.6)).toBe(false);
    expect(visibleEffectFootprint(floor, 1, 1, NaN)).toBe(false);
  });
  it('rejects projectile paths through hidden tiles, including hidden origins', () => {
    expect(visibleEffectPath(floor, 0, 0, 2, 0)).toBe(false);
    expect(visibleEffectPath(floor, 0, 1, 2, 1)).toBe(true);
    const projectile: SimEvent = { type: 'projectile', fromX: 1, fromY: 0, toX: 2, toY: 0, color: '#fff' };
    expect(visibleEffectEvent(floor, projectile)).toBe(false);
  });
  it('gates contacts and each lightning segment while retaining nonvisual state events', () => {
    expect(visibleEffectEvent(floor, { type: 'damage', targetId: 'e', source: 'poison', amount: 1, x: 1, y: 0 })).toBe(false);
    expect(visibleEffectEvent(floor, { type: 'lightning_arc', points: [{ x: 0, y: 0 }, { x: 2, y: 0 }], color: '#fff' })).toBe(false);
    expect(visibleEffectEvent(floor, { type: 'state_updated' })).toBe(true);
  });
});

it('a shot drawn from the hand, between tiles, counts as in sight (#2780)', () => {
  const floor = { width: 6, height: 1, tiles: Array.from({ length: 6 }, () => ({ visible: true })) } as never;
  expect(visibleEffectPath(floor, 0.31, -0.22, 5, 0)).toBe(true);
  (floor as { tiles: { visible: boolean }[] }).tiles[3].visible = false;
  expect(visibleEffectPath(floor, 0.31, -0.22, 5, 0)).toBe(false);
});
