/** Who a second press of the weapon art hits: the foe already under the marker, else the nearest, else the weakest of those. */
export function pickArtTarget<T extends { x: number; y: number; hp: number }>(
  hero: { x: number; y: number },
  targets: readonly T[],
  marker?: { x: number; y: number } | null
): T | null {
  const marked = marker && targets.find((t) => t.x === marker.x && t.y === marker.y);
  if (marked) return marked;
  const reach = (t: T) => Math.max(Math.abs(t.x - hero.x), Math.abs(t.y - hero.y));
  return [...targets].sort((a, b) => reach(a) - reach(b) || a.hp - b.hp)[0] ?? null;
}
