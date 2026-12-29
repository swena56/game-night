/**
 * Bargains: power with a price that stays. A hero may hold one at a time, struck with the Lender (meetings.ts), and may
 * deepen it once. Each raises one number and spoils another, through `gearStat`, so its size is held by the same LIMITS
 * as gear and solo, co-op, bots and the inventory all agree on it. Competitive matches never see one.
 *
 * It never grows by itself, takes no turn and can't be struck twice. The Lender always comes back, and then it can be
 * ended for gold or for blood: a way out that costs something, and that a hero can plan for.
 */
import type { StatMod } from './affixData';
import type { Hero } from './types';

export type BargainId = 'edge' | 'wick' | 'voice';
export interface Bargain { id: BargainId; deep?: boolean }
export interface BargainDef { id: BargainId; name: string; icon: string; up: string; down: string; deepUp: string; deepDown: string; stats: readonly StatMod[]; deep: readonly StatMod[] }

export const BARGAINS: Record<BargainId, BargainDef> = {
  edge: {
    id: 'edge', name: 'The Lent Edge', icon: '🗡️',
    up: '+18% damage.', down: 'Food and potions heal you 35% less.',
    deepUp: '+30% damage.', deepDown: 'Food and potions heal you half as much, and The Hollow finds you half again as fast.',
    stats: [{ stat: 'damage', n: 1.18 }, { stat: 'mend', n: 0.65 }],
    deep: [{ stat: 'damage', n: 1.3 }, { stat: 'mend', n: 0.5 }, { stat: 'hollow', n: 1.5 }],
  },
  wick: {
    id: 'wick', name: 'The Lent Wick', icon: '🕯️',
    up: 'Your torch burns 40% less oil.', down: 'Foes notice you from 2 tiles further off.',
    deepUp: 'Your torch burns 40% less oil, and you dodge 15% more.', deepDown: 'Foes notice you from 3 tiles further off, and The Hollow finds you half again as fast.',
    stats: [{ stat: 'burn', n: 0.6 }, { stat: 'notice', n: 2 }],
    deep: [{ stat: 'burn', n: 0.6 }, { stat: 'dodge', n: 1.15 }, { stat: 'notice', n: 3 }, { stat: 'hollow', n: 1.5 }],
  },
  voice: {
    id: 'voice', name: 'The Lent Voice', icon: '🔮',
    up: 'Wands and spells hit 25% harder.', down: 'The dark costs you 50% more sanity.',
    deepUp: 'Wands and spells hit 40% harder.', deepDown: 'The dark costs you 80% more sanity, and The Hollow finds you half again as fast.',
    stats: [{ stat: 'spell', n: 1.25 }, { stat: 'sanityLoss', n: 1.5 }],
    deep: [{ stat: 'spell', n: 1.4 }, { stat: 'sanityLoss', n: 1.8 }, { stat: 'hollow', n: 1.5 }],
  },
};
export const isBargain = (id: string): id is BargainId => id in BARGAINS;
const NONE: readonly StatMod[] = [];
export function bargainStats(hero: Pick<Hero, 'bargain'>): readonly StatMod[] {
  const d = hero.bargain && BARGAINS[hero.bargain.id];
  return d ? (hero.bargain!.deep ? d.deep : d.stats) : NONE;
}

/** What it takes to be let go. */
export const releaseFee = (depth: number) => 60 + depth * 10;
export const RELEASE_BLOOD = 0.4;
