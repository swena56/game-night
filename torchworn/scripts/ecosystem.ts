/**
 * Living dungeon: play the set scenarios and print what every foe knew, turn by turn.
 *   npx tsx scripts/ecosystem.ts [scenario id]
 */
import { SCENARIOS } from '../src/sim/ecoScenarios';

const only = process.argv[2];
for (const s of SCENARIOS) {
  if (only && s.id !== only) continue;
  console.log(`\n== ${s.id}: ${s.what}`);
  for (const l of s.run().lines) console.log(`  ${l}`);
}
