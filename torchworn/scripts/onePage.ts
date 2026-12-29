/**
 * One page about one build, from a report `simulate.ts --json` wrote:
 *   npm run one-page -- report.json [--before older.json] [--md docs/out.md]
 * To measure first: npm run simulate -- --runs 120 --agent balanced --prefix FRESH --json report.json
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { onePage } from '../src/sim/onePage';
import type { ReportFile } from '../src/sim/report';

const args = process.argv.slice(2);
const flag = (n: string) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const load = (f: string) => JSON.parse(readFileSync(f, 'utf8')) as ReportFile;
if (!args[0] || args[0].startsWith('--')) { console.error('Usage: npm run one-page -- report.json [--before older.json] [--md out.md]'); process.exit(2); }
const before = flag('--before');
const text = onePage(load(args[0]), before ? load(before) : undefined);
const md = flag('--md');
if (md) { writeFileSync(md, text); console.log(`wrote ${md}`); } else console.log(text);
