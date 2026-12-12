import { describe, expect, it } from 'vitest';
import { twoFingerDelta } from '../src/render/touchGesture';

describe('two-finger camera gesture', () => {
  it('pans by the midpoint movement without changing zoom', () => {
    const result = twoFingerDelta([{ x: 10, y: 20 }, { x: 30, y: 20 }], [{ x: 16, y: 24 }, { x: 36, y: 24 }]);
    expect(result).toEqual({ dx: 6, dy: 4, zoomFactor: 1, rotation: 0 });
  });

  it('zooms around a stationary midpoint and handles overlapping fingers', () => {
    const result = twoFingerDelta([{ x: 10, y: 20 }, { x: 30, y: 20 }], [{ x: 0, y: 20 }, { x: 40, y: 20 }]);
    expect(result).toEqual({ dx: 0, dy: 0, zoomFactor: 0.5, rotation: 0 });
    expect(twoFingerDelta([{ x: 0, y: 0 }, { x: 0, y: 0 }], [{ x: 1, y: 0 }, { x: 1, y: 0 }]).zoomFactor).toBe(1);
  });

  it('accumulates sequential pointer events without drifting during a symmetric pinch', () => {
    const start = [{ x: 10, y: 20 }, { x: 30, y: 20 }] as const;
    const middle = [{ x: 0, y: 20 }, start[1]] as const;
    const end = [middle[0], { x: 40, y: 20 }] as const;
    const first = twoFingerDelta(start, middle);
    const second = twoFingerDelta(middle, end);
    expect(first.dx + second.dx).toBe(0);
    expect(first.zoomFactor * second.zoomFactor).toBeCloseTo(0.5);
  });

  it('reports a twist as rotation, clockwise positive, wrapped across ±π (#2769)', () => {
    const r = twoFingerDelta([{ x: 0, y: 0 }, { x: 20, y: 0 }], [{ x: 0, y: 0 }, { x: 20, y: 20 }]).rotation;
    expect(r).toBeCloseTo(Math.PI / 4);
    const wrap = twoFingerDelta([{ x: 20, y: 1 }, { x: 0, y: 0 }], [{ x: 20, y: -1 }, { x: 0, y: 0 }]).rotation;
    expect(Math.abs(wrap)).toBeLessThan(0.2);
  });
});
