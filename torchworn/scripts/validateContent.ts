/**
 * Content validation: every table, every reference, plus a census over generated floors.
 *   tsx scripts/validateContent.ts [censusSeedsPerDepth=2] [--json out.json]
 * Exits 1 on any error (warnings are printed but pass).
 */
import { writeFileSync } from 'node:fs';
import { contentCensus, validateContent } from '../src/core/contentIndex';
import '../src/core/contentRegistrations';
import { hasSculptedModel } from '../src/render/monsterModels';

const args = process.argv.slice(2);
const seeds = Number(args.find((a) => /^\d+$/.test(a)) ?? 2);
const jsonAt = args.indexOf('--json');
const t0 = Date.now();
const issues = validateContent({ censusSeeds: seeds, hasModel: hasSculptedModel });
const errors = issues.filter((i) => i.severity === 'error');
const warns = issues.filter((i) => i.severity === 'warn');
console.log('Content census:', JSON.stringify(contentCensus()));
for (const i of issues) console.log(`${i.severity === 'error' ? '✖' : '⚠'} [${i.check}] ${i.where}: ${i.message}`);
console.log(`${errors.length} errors, ${warns.length} warnings (${Date.now() - t0} ms, ${seeds} floors per depth)`);
if (jsonAt >= 0) writeFileSync(args[jsonAt + 1], JSON.stringify({ census: contentCensus(), issues }, null, 2));
process.exit(errors.length ? 1 : 0);
