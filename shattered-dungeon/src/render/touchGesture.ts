export interface TouchPoint { x: number; y: number }

/** Translation, scale and twist of a two-finger gesture in screen coordinates. `rotation` is the change in the angle of
 * the line between the fingers, in radians, positive clockwise on screen (#2769), within -π..π. */
export function twoFingerDelta(before: readonly [TouchPoint, TouchPoint], after: readonly [TouchPoint, TouchPoint]) {
  const distance = (p: readonly [TouchPoint, TouchPoint]) => Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
  const oldDistance = distance(before);
  const newDistance = distance(after);
  const angle = (p: readonly [TouchPoint, TouchPoint]) => Math.atan2(p[1].y - p[0].y, p[1].x - p[0].x);
  let rotation = oldDistance > 4 && newDistance > 4 ? angle(after) - angle(before) : 0;
  if (rotation > Math.PI) rotation -= Math.PI * 2;
  else if (rotation < -Math.PI) rotation += Math.PI * 2;
  return {
    dx: (after[0].x + after[1].x - before[0].x - before[1].x) / 2,
    dy: (after[0].y + after[1].y - before[0].y - before[1].y) / 2,
    zoomFactor: oldDistance > 4 && newDistance > 4 ? oldDistance / newDistance : 1,
    rotation: rotation === 0 ? 0 : rotation, // never -0, so a still gesture compares equal to 0
  };
}
