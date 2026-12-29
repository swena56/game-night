/**
 * Where the cover stands in each guardian's hall. Three plans apiece, each laid out by hand for that guardian's attacks
 * and picked by the floor's seed: the hall is designed, and it isn't the same hall every run. The first of each is the
 * one the fights were first balanced on.
 *
 * To keep when adding one (tests/guardian_ties.test.ts checks them all): the door (13,8), the way out (13,20), the
 * guardian's tile (13,17), valves, pylons, sconces and lava bridges stay clear; there are always four or more pieces, some in
 * each half of the hall, so every ray and gaze can be broken wherever it starts; and a plan mirrors left to right, so neither side is the safe one.
 */
import { hashSeed } from './rng';

type Spots = readonly (readonly [number, number])[];

export const ARENA_PLANS: Readonly<Record<number, readonly Spots[]>> = {
  // the cistern: cover off the middle, since the ring is what has to be walked out of
  5: [
    [[9, 11], [17, 11], [9, 17], [17, 17], [13, 14]],
    [[10, 12], [16, 12], [10, 16], [16, 16], [13, 13]],
    [[11, 11], [15, 11], [9, 15], [17, 15], [13, 14]],
  ],
  // the yard: something to break a fan or a fire line from every quarter
  10: [
    [[8, 11], [18, 11], [8, 17], [18, 17]],
    [[10, 12], [16, 12], [10, 16], [16, 16]],
    [[8, 14], [18, 14], [11, 11], [15, 11]],
  ],
  // the foundry: always within a charge of one another, or there is nothing to run it into
  15: [
    [[10, 12], [16, 12], [10, 16], [16, 16]],
    [[11, 12], [15, 12], [9, 16], [17, 16]],
    [[9, 12], [17, 12], [11, 17], [15, 17]],
  ],
  // the throne hall: statues, for hiding from his eye
  20: [
    [[9, 10], [17, 10], [9, 14], [17, 14], [9, 18], [17, 18]],
    [[10, 11], [16, 11], [11, 14], [15, 14], [10, 17], [16, 17]],
    [[11, 10], [15, 10], [8, 14], [18, 14], [11, 18], [15, 18]],
  ],
  // the last hall: inside the ring of lava, off its bridges
  25: [
    [[9, 11], [17, 11], [9, 17], [17, 17], [13, 14]],
    [[11, 11], [15, 11], [9, 16], [17, 16], [13, 14]],
    [[10, 13], [16, 13], [10, 17], [16, 17], [13, 14]],
  ],
};

/** The plan for a floor. Drawn from the floor's seed on its own, so nothing else on the floor moves. */
export function arenaPlan(depth: number, floorSeed: number): Spots {
  const cycleDepth = depth > 25 ? ((depth - 1) % 25) + 1 : depth;
  const plans = ARENA_PLANS[cycleDepth] ?? ARENA_PLANS[5];
  return plans[hashSeed(`arena:${depth}:${floorSeed}`) % plans.length];
}
