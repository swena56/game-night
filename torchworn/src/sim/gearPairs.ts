/**
 * Every pair of gear properties, worn together at least once in a real fight.
 *
 * There are far too many whole builds to try them all, but what goes wrong between properties nearly always takes two of
 * them. Builds are packed so that each pair that can be worn together turns up in some build (a pairwise covering set), and
 * each build is fought in the build lab under light and mind settings in turn.
 */
import { AFFIX_DEFS } from '../core/affixData';
import { SeededRNG } from '../core/rng';
import { bout, SETTINGS, type Bout, type Setting } from './buildLab';
import { InvariantWatch } from './invariants';

/** More on one piece than the game ever rolls: harder on the limits, and fewer builds to fight. */
const PER_PIECE = { weapon: 5, armor: 5, ring: 1, worn: 6 } as const;
const slotOf = new Map(AFFIX_DEFS.map((d) => [d.id, d.slot === 'any' ? 'weapon' : d.slot] as const));
const pair = (a: string, b: string) => (a < b ? `${a}+${b}` : `${b}+${a}`);

/** Pairs that can be on one hero: two ring charms cannot. */
export function wearablePairs(): Set<string> {
  const ids = [...slotOf.keys()];
  const out = new Set<string>();
  ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => { if (!(slotOf.get(a) === 'ring' && slotOf.get(b) === 'ring')) out.add(pair(a, b)); }));
  return out;
}

/** Greedy and seeded: the same builds every time. */
export function pairwiseBuilds(seed = 'pairs'): string[][] {
  const rng = new SeededRNG(seed);
  const left = wearablePairs();
  const ids = [...slotOf.keys()];
  const builds: string[][] = [];
  while (left.size) {
    const first = [...left][rng.int(0, left.size - 1)].split('+');
    const build = [...first];
    const room = { ...PER_PIECE } as Record<string, number>;
    for (const id of first) room[slotOf.get(id)!]--;
    for (;;) {
      let best: string | null = null;
      let most = 0;
      for (const id of ids) {
        if (build.includes(id) || room[slotOf.get(id)!] <= 0) continue;
        const gain = build.filter((x) => left.has(pair(x, id))).length;
        if (gain > most) { most = gain; best = id; }
      }
      if (!best) break;
      build.push(best);
      room[slotOf.get(best)!]--;
    }
    build.forEach((a, i) => build.slice(i + 1).forEach((b) => left.delete(pair(a, b))));
    builds.push(build);
  }
  return builds;
}

export interface PairBout { ids: string[]; setting: Setting; bout: Bout; faults: string[] }

export function fightPairs(part = 0, of = 1): PairBout[] {
  return pairwiseBuilds().flatMap((ids, i) => {
    if (i % of !== part) return [];
    const setting = SETTINGS[i % SETTINGS.length];
    const watch = new InvariantWatch();
    const faults: string[] = [];
    let n = 0;
    const b = bout(ids, setting, `P${i}`, {}, (eng) => { if (++n % 10 === 0 && faults.length < 5) faults.push(...watch.check(eng, n === 60)); });
    return [{ ids, setting, bout: b, faults }];
  });
}
