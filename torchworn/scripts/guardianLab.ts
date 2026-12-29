/**
 * Guardians, fought with the gear of real runs (src/sim/guardianLab.ts).
 *   npx tsx scripts/guardianLab.ts capture out.json [--runs 36] [--prefix G] [--part 0/2]
 *   npx tsx scripts/guardianLab.ts fight a.json,b.json [--salts 2] [--blind] [--policy careful|strong] [--tune bossDamage=1.2] [--only razor_phantom] [--json out.json]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { ALL_CLASSES } from '../src/sim/balanceBot';
import { captureGuardians, refight, type GuardianCapture, type Refight } from '../src/sim/guardianLab';
import { LAB_BOSSES } from '../src/sim/bossLab';

const [cmd, file] = process.argv.slice(2);
const flag = (n: string) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : undefined);
const med = (a: number[]) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
const p90 = (a: number[]) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length * 0.9)] : 0; };
const pct = (n: number) => `${Math.round(n * 100)}%`;

if (cmd === 'capture' && file) {
  const runs = Number(flag('--runs') ?? 36);
  const [part, of] = (flag('--part') ?? '0/1').split('/').map(Number);
  const caps: GuardianCapture[] = [];
  for (let i = part; i < runs; i += of) {
    const c = ALL_CLASSES[Math.floor(i / 1) % 6];
    caps.push(...captureGuardians(`${flag('--prefix') ?? 'G'}-${c}-${Math.floor(i / 6)}`, c));
    writeFileSync(file, gzipSync(JSON.stringify(caps)));
  }
  console.log(`${caps.length} guardians kept`);
} else if (cmd === 'fight' && file) {
  const caps = file.split(',').flatMap((f) => JSON.parse(gunzipSync(readFileSync(f)).toString()) as GuardianCapture[]);
  const tuning = Object.fromEntries((flag('--tune') ?? '').split(',').filter(Boolean).map((p) => [p.split('=')[0], Number(p.split('=')[1])]));
  const salts = Number(flag('--salts') ?? 1);
  const rows: Refight[] = [];
  for (const c of caps) if (!flag('--only') || flag('--only') === c.kind) for (let s = 0; s < salts; s++) rows.push(refight(c, { salt: s, blind: process.argv.includes('--blind'), policy: flag('--policy') as 'careful' | undefined, tuning }));
  console.log('guardian           fights lost left turns  hurt(med/p90) low(med) heal  marks hit/miss/broken  dist 1/2/3-4/5+        ranged  top harm');
  for (const k of LAB_BOSSES) {
    const r = rows.filter((x) => x.kind === k);
    if (!r.length) continue;
    const sum = (f: (x: Refight) => number) => r.reduce((n, x) => n + f(x), 0);
    const at = [0, 1, 2, 3].map((i) => sum((x) => x.at[i]));
    const all = at.reduce((a, b) => a + b, 0) || 1;
    const by: Record<string, number> = {};
    for (const x of r) for (const [s, v] of Object.entries(x.by)) by[s] = (by[s] ?? 0) + v / r.length;
    const lost = r.filter((x) => x.outcome === 'lost').length;
    console.log(`${k.padEnd(18)} ${String(r.length).padStart(5)} ${String(lost).padStart(4)} ${String(r.filter((x) => x.outcome === 'left').length).padStart(4)} ${String(med(r.map((x) => x.turns))).padStart(5)}  ${`${pct(med(r.map((x) => x.hurt)))}/${pct(p90(r.map((x) => x.hurt)))}`.padEnd(13)} ${pct(med(r.map((x) => x.low))).padEnd(8)} ${String(Math.round(sum((x) => x.heals) / r.length)).padEnd(5)} ${`${sum((x) => x.marks.hit)}/${sum((x) => x.marks.missed)}/${sum((x) => x.marks.broken)}`.padEnd(22)} ${at.map((n) => pct(n / all)).join(' / ').padEnd(23)} ${pct(sum((x) => x.ranged) / Math.max(1, sum((x) => x.ranged + x.melee))).padEnd(6)}  ${Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([s, v]) => `${s} ${pct(v)}`).join(', ')}`);
  }
  console.log('what it was doing (share of turns)');
  for (const k of LAB_BOSSES) {
    const r = rows.filter((x) => x.kind === k);
    if (!r.length) continue;
    const n = r.reduce((a, x) => a + Object.values(x.doing).reduce((p, q) => p + q, 0), 0) || 1;
    const [tried, landed] = [0, 1].map((i) => r.reduce((a, x) => a + x.blows[i], 0));
    console.log(`${k.padEnd(18)} ${(Object.keys(r[0].doing) as (keyof Refight['doing'])[]).map((d) => `${d} ${pct(r.reduce((a, x) => a + x.doing[d], 0) / n)}`).join('  ')}  | blows ${pct(tried / n)} of turns, ${pct(landed / Math.max(1, tried))} land`);
  }
  const lost = rows.filter((x) => x.outcome === 'lost').length;
  console.log(`lost ${lost}/${rows.length} = ${pct(lost / Math.max(1, rows.length))}; by class: ${ALL_CLASSES.map((c) => { const r = rows.filter((x) => x.heroClass === c); return `${c} ${r.filter((x) => x.outcome === 'lost').length}/${r.length}`; }).join(', ')}`);
  if (flag('--json')) writeFileSync(flag('--json')!, JSON.stringify(rows));
} else { console.error('capture <out> | fight <files>'); process.exit(2); }
