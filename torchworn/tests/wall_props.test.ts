import { describe, expect, it } from 'vitest';
import { generateFloor } from '../src/core/dungeon';
import { TileType } from '../src/core/types';

// #2797: a painted panel hung at whatever angle pointed at the middle of the room
describe('things set against a wall stand square to it', () => {
  it('a lore panel, page or knot faces straight off the wall behind it', () => {
    let checked = 0;
    for (let seed = 1; seed <= 60 && checked < 12; seed++) {
      let n = 0;
      const f = generateFloor(1 + (seed % 20), seed * 7717, 'normal', () => `w${n++}`, 25);
      for (const s of f.stories ?? []) {
        if (!s.id.startsWith('set_')) continue;
        const p = s.props[0];
        const bx = p.x - Math.round(Math.sin(p.r)), by = p.y - Math.round(Math.cos(p.r));
        expect(Math.abs(Math.sin(p.r)) + Math.abs(Math.cos(p.r))).toBeCloseTo(1, 6);
        const behind = f.tiles[by * f.width + bx]?.type;
        expect([TileType.Wall, TileType.Void, undefined]).toContain(behind);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(4);
  }, 60000);
});
