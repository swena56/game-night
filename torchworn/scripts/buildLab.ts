/**
 * Which gear properties, and which mixes of them, are too strong or do nothing? (src/sim/buildLab.ts)
 *   npx tsx scripts/buildLab.ts singles [seeds=8]     every property alone, in each light and state of mind
 *   npx tsx scripts/buildLab.ts pairs [seeds=5]       every weapon property with every armor property
 *   npx tsx scripts/buildLab.ts mix emberlit,lanternbearer,charm_lucid [seeds=8]
 *   npx tsx scripts/buildLab.ts builds [seeds=8]      the ten ways of playing side by side, early and late, against plain gear in the same fight
 *   --jobs 3   --json out.json
 * `power` is how much better than plain gear the hero fights in that setting (1 = the same). Exits 1 when a mix passes
 * its ceiling: 1.8 for one property, 3 for two.
 */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { AFFIX_BY_ID, AFFIX_DEFS } from '../src/core/affixData';
import { average, bout, BUILDS, power, SETTINGS, type Bout } from '../src/sim/buildLab';

const args = process.argv.slice(2);
const flag = (n: string) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const mode = args[0] ?? 'singles';
const CEILING: Record<string, number> = { singles: 1.8, pairs: 3, mix: 9 };
let seeds = Number(args.slice(1).find((a, i) => /^\d+$/.test(a) && !args[i]?.startsWith('--')) ?? (mode === 'pairs' ? 5 : 8));
const jobs = Number(flag('--jobs') ?? 3);

const real = AFFIX_DEFS.filter((d) => d.tier !== 'mythic');
const major = (slot: string) => real.filter((d) => d.slot === slot && d.tier !== 'minor').map((d) => d.id);
const mixes: string[][] =
  mode === 'pairs' ? major('weapon').flatMap((w) => major('armor').map((a) => [w, a])) : mode === 'mix' ? [args[1].split(',')] : real.map((d) => [d.id]);

type Row = { ids: string[]; by: { setting: string; bout: Bout; power: number }[] };
const run = (ids: string[], plain: Map<string, Bout>): Row => ({
  ids,
  by: SETTINGS.map((s) => {
    const b = average(Array.from({ length: seeds }, (_, i) => bout(ids, s, String(i))));
    return { setting: s.id, bout: b, power: power(b, plain.get(s.id)!) };
  }),
});

const part = flag('--part');
if (mode === 'builds' && part) {
  const [i, n] = part.split('/').map(Number);
  const runs = (ids: string[], b: (typeof BUILDS)[number]) => average(Array.from({ length: seeds }, (_, k) => bout(ids, SETTINGS[b.setting], String(k), b.kit)));
  const rows = BUILDS.filter((_, k) => k % n === i).map((b) => {
    const plain = runs([], b);
    const [early, late] = [runs(b.early, b), runs(b.late, b)];
    return { id: b.id, early: { ...early, power: power(early, plain) }, late: { ...late, power: power(late, plain) } };
  });
  process.stdout.write(`\n@@${JSON.stringify(rows)}\n`);
} else if (part) {
  const [i, n] = part.split('/').map(Number);
  const plain = new Map(SETTINGS.map((s) => [s.id, average(Array.from({ length: seeds }, (_, k) => bout([], s, String(k))))]));
  const mine = mixes.filter((_, k) => k % n === i);
  let rows: Row[];
  if (mode === 'pairs') {
    // every pair once, then the strongest of them measured properly
    const full = seeds;
    seeds = 1;
    const base = new Map(SETTINGS.map((s) => [s.id, bout([], s, '0')]));
    const top = (r: Row) => Math.max(...r.by.map((x) => x.power));
    rows = mine.map((m) => run(m, base)).sort((a, b) => top(b) - top(a));
    seeds = full;
    rows = [...rows.slice(0, 12).map((r) => run(r.ids, plain)), ...rows.slice(12)];
  } else rows = mine.map((m) => run(m, plain));
  process.stdout.write(`\n@@${JSON.stringify(rows)}\n`);
} else {
  const rows: Row[] = [];
  await Promise.all(
    Array.from({ length: jobs }, (_, i) =>
      new Promise<void>((done, fail) => {
        const c = spawn(process.execPath, [...process.execArgv, process.argv[1], ...args, '--part', `${i}/${jobs}`], { stdio: ['ignore', 'pipe', 'inherit'] });
        let out = '';
        c.stdout.on('data', (d) => (out += d));
        c.on('exit', () => {
          const line = out.split('\n').find((l) => l.startsWith('@@'));
          if (!line) return fail(new Error(`part ${i} gave no result`));
          rows.push(...(JSON.parse(line.slice(2)) as Row[]));
          done();
        });
      })
    )
  );
  if (mode === 'builds') {
    const got = rows as unknown as { id: string; early: Bout & { power: number }; late: Bout & { power: number } }[];
    for (const stage of ['early', 'late'] as const) {
      got.sort((a, b) => b[stage].power - a[stage].power);
      console.log(`${stage}: ${got.at(-1)![stage].power.toFixed(2)} to ${got[0][stage].power.toFixed(2)}`);
      for (const { id, [stage]: b } of got) console.log(`  ${id.padEnd(11)}${b.power.toFixed(2).padStart(5)}  deals ${b.dealt.toFixed(1)}  takes ${b.taken.toFixed(1)}  heals ${b.healed.toFixed(1)}  answers ${b.triggers.toFixed(2)}`);
    }
    process.exit(0);
  }
  const best = (r: Row) => Math.max(...r.by.map((x) => x.power));
  rows.sort((a, b) => best(b) - best(a) || (a.ids.join() < b.ids.join() ? -1 : 1));
  const shown = mode === 'pairs' ? [...rows.slice(0, 25), ...rows.slice(-10)] : rows;
  console.log(`${'property'.padEnd(28)}${'tier'.padEnd(11)}${SETTINGS.map((s) => s.id.padStart(16)).join('')}  triggers (peak)  oil`);
  for (const r of shown) {
    const top = r.by.reduce((a, b) => (b.power > a.power ? b : a));
    console.log(`${r.ids.join('+').padEnd(28)}${r.ids.map((i) => AFFIX_BY_ID.get(i)!.tier.slice(0, 4)).join('+').padEnd(11)}${r.by.map((x) => x.power.toFixed(2).padStart(16)).join('')}  ${top.bout.triggers.toFixed(2)} (${top.bout.peak})  ${top.bout.oil.toFixed(2)}`);
  }
  const over = rows.filter((r) => best(r) > CEILING[mode]);
  console.log(over.length ? `${over.length} over the ${CEILING[mode]} ceiling: ${over.map((r) => r.ids.join('+')).join(', ')}` : `none over the ${CEILING[mode]} ceiling`);
  const json = flag('--json');
  if (json) writeFileSync(json, JSON.stringify(rows));
  process.exitCode = over.length ? 1 : 0;
}
