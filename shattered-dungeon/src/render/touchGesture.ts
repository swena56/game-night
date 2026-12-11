export interface TouchPoint { x: number; y: number }

/** Translation and scale of a two-finger gesture in screen coordinates. */
export function twoFingerDelta(before: readonly [TouchPoint, TouchPoint], after: readonly [TouchPoint, TouchPoint]) {
  const distance = (p: readonly [TouchPoint, TouchPoint]) => Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
  const oldDistance = distance(before);
  const newDistance = distance(after);
  return {
    dx: (after[0].x + after[1].x - before[0].x - before[1].x) / 2,
    dy: (after[0].y + after[1].y - before[0].y - before[1].y) / 2,
    zoomFactor: oldDistance > 4 && newDistance > 4 ? oldDistance / newDistance : 1,
  };
}
