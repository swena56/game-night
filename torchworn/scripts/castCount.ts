/**
 * What the run's cast (core/cast.ts) does to variety: npx tsx scripts/castCount.ts [runs=30] [depth=25]
 * Makes every ordinary floor of `runs` runs with and without a cast, and counts the kinds of creature a hero could meet.
 */
import { generateFloor, isBossDepth } from '../src/core/dungeon';
import { hashSeed } from '../src/core/rng';

const runs = Number(process.argv[2] ?? 30);
const depth = Number(process.argv[3] ?? 25);
for (const on of [false, true]) {
  const kinds: Set<string>[] = [];
  let foes = 0;
  for (let r = 0; r < runs; r++) {
    const seen = new Set<string>();
    for (let d = 1; d <= depth; d++) {
      if (isBossDepth(d, 25)) continue;
      let n = 0;
      const floorSeed = (hashSeed(`COUNT-${r}`) ^ hashSeed(`floor-${d}`)) >>> 0;
      const f = generateFloor(d, floorSeed, 'normal', () => `k${n++}`, 25, false, 1, [], on ? { cast: `COUNT-${r}` } : {});
      for (const e of f.enemies) { seen.add(e.kind); foes++; }
    }
    kinds.push(seen);
  }
  const all = new Set(kinds.flatMap((k) => [...k]));
  let differ = 0, pairs = 0;
  for (let a = 0; a < runs; a++) for (let b = a + 1; b < runs; b++) {
    differ += [...kinds[a]].filter((k) => !kinds[b].has(k)).length + [...kinds[b]].filter((k) => !kinds[a].has(k)).length;
    pairs++;
  }
  const met = new Set<string>();
  const fresh = kinds.slice(0, 10).map((k) => { const n = [...k].filter((x) => !met.has(x)).length; k.forEach((x) => met.add(x)); return n; });
  const mean = kinds.reduce((s, k) => s + k.size, 0) / runs;
  console.log(`${on ? 'cast   ' : 'no cast'}  kinds a run ${mean.toFixed(1)} of ${all.size}, two runs differ by ${(differ / pairs).toFixed(1)}, foes a run ${(foes / runs).toFixed(0)}, new kinds by run ${fresh.join(' ')}`);
}
