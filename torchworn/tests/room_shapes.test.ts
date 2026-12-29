import { describe, expect, it } from 'vitest';
import { crossRoomContains } from '../src/core/roomShapes';

describe('cross-shaped rooms', () => {
  it('have symmetric arms reaching all four sides and recessed corners', () => {
    for (let width = 6; width <= 10; width++) for (let height = 6; height <= 10; height++) {
      const inside = (x: number, y: number) => crossRoomContains(x, y, width, height);
      for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
        expect(inside(x, y)).toBe(inside(width - 1 - x, y));
        expect(inside(x, y)).toBe(inside(x, height - 1 - y));
      }
      expect(inside(0, 0)).toBe(false);
      expect(inside(1, 1)).toBe(false);
      expect(inside(Math.floor(width / 2), 0)).toBe(true);
      expect(inside(Math.floor(width / 2), height - 1)).toBe(true);
      expect(inside(0, Math.floor(height / 2))).toBe(true);
      expect(inside(width - 1, Math.floor(height / 2))).toBe(true);
    }
  });
});
