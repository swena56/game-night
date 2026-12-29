/** One class of the balance sweep as JSON on stdout: balancePart.ts <class> <seeds> <max depth>. See tests/balance_sim.test.ts. */
import { ALL_CLASSES, runBalance } from '../src/sim/balanceBot';

const [heroClass, seeds, maxDepth] = process.argv.slice(2);
const chosen = ALL_CLASSES.filter((c) => c === heroClass);
if (!chosen.length) throw new Error(`Unknown class ${heroClass}`);
process.stdout.write(JSON.stringify(runBalance(Number(seeds), chosen, ['normal'], { maxDepth: Number(maxDepth) })));
