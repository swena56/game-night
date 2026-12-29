/** Harm the place itself did: the ground, gas, water, a keg or a drop. The run figures (sim/metrics.ts) and the Room Breaker contract share it. */
export const ROOM_SOURCES: ReadonlySet<string> = new Set([
  'gas flash', 'oil blaze', 'molten lava', 'toxic gas', 'gripping trap', 'poison dart trap', 'trap', 'Powder Keg explosion',
  'pylon overload', 'slam', 'the chasm', 'lava', 'basin', 'fall', 'charged water', 'light',
]);

const ELEMENTS: ReadonlySet<string> = new Set(['burning', 'poison', 'clinging acid', 'caustic ooze' /* its name before 2.0, in older records */]);

/** A finish that counts as the room's: terrain, a shove, a keg, or fire, venom and acid still working. */
export function isRoomKill(source: string): boolean {
  return ROOM_SOURCES.has(source) || ELEMENTS.has(source);
}
