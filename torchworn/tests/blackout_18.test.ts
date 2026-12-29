import { describe, expect, it } from 'vitest';
import { generateFloor, rollFloorModifier, BLACKOUT_MIN_DEPTH } from '../src/core/dungeon';
import { tickBlackout, BLACKOUT_PERIOD, BLACKOUT_LENGTH } from '../src/core/blackout';
import { TileType, type DungeonFloor, type SconceData } from '../src/core/types';

function floorWithSconces(modifier: DungeonFloor['modifier']): DungeonFloor {
  const f = generateFloor(4, 4242, 'normal', () => 'b');
  f.modifier = modifier;
  f.sconces = [{ id: 'b1', x: 1, y: 1, fx: 1, fy: 2, lit: true, roomId: 0 } as SconceData];
  return f;
}

describe('blackout floors (TODO #18)', () => {
  it('a rare blackout is rolled on some calm floors from its depth', () => {
    let found = 0;
    for (let s = 1; s <= 4000 && found === 0; s++) if (rollFloorModifier(s, BLACKOUT_MIN_DEPTH, false) === 'blackout') found++;
    expect(found).toBe(1);
  });

  it('the sconces are snuffed for part of every cycle, and come back after', () => {
    const f = floorWithSconces('blackout');
    const sconce = f.sconces![0];
    expect(tickBlackout(f, 0, () => {})).toBe(true);
    expect(sconce.lit).toBe(false);
    expect(tickBlackout(f, BLACKOUT_LENGTH, () => {})).toBe(false);
    expect(tickBlackout(f, BLACKOUT_PERIOD, () => {})).toBe(true);
  });

  it('other floors keep their sconces lit', () => {
    const f = floorWithSconces('darkness');
    expect(tickBlackout(f, 0, () => {})).toBe(false);
    expect(f.sconces![0].lit).toBe(true);
  });

  it('a blackout floor is still a walkable layout', () => {
    const f = floorWithSconces('blackout');
    expect(f.tiles.some((t) => t.type === TileType.StairsDown)).toBe(true);
  });
});
