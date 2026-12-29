/**
 * Boss laboratory from the command line (src/sim/bossLab.ts).
 *   npx tsx scripts/bossLab.ts sweep [seeds=10] [--boss 0-4] [--build heavy,dark] [--light lit|torch_out|dark_arena] [--sanity 20] [--policy strong] [--ties relief,dark_told_him] [--jobs 3] [--json out.json]
 *   npx tsx scripts/bossLab.ts fight 1 dark seed7        one fight, turn by turn
 */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { bossBout, LAB_BOSSES, LAB_BUILDS, type LabLight, type LabPolicy, type LabResult } from '../src/sim/bossLab';
import type { TieId } from '../src/core/encounterTies';

const args = process.argv.slice(2);
const flag = (n: string) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const light = (flag('--light') ?? 'lit') as LabLight;
const sanity = flag('--sanity') === undefined ? undefined : Number(flag('--sanity'));
const ties = flag('--ties')?.split(',') as TieId[] | undefined;
const policy = (flag('--policy') ?? 'careful') as LabPolicy;

if (args[0] === 'fight') {
  const stage = Number(args[1]);
  const build = LAB_BUILDS.find((b) => b.id === args[2]) ?? LAB_BUILDS[0];
  const phase = flag('--phase') ? (Number(flag('--phase')) as 1 | 2 | 3) : undefined;
  const r = bossBout({ stage, build, seed: args[3] ?? '0', light, sanity, phase, ties }, { log: true, policy });
  for (const l of r.log) console.log(String(l.turn).padStart(4), l.text);
  const { log: _log, ...rest } = r;
  console.log(rest);
} else {
  const seeds = Number(/^\d+$/.test(args[1] ?? '') ? args[1] : 10);
  const bosses = (flag('--boss') ?? '0,1,2,3,4').split(',').map(Number);
  const builds = LAB_BUILDS.filter((b) => !flag('--build') || flag('--build')!.split(',').includes(b.id));
  const jobs = Number(flag('--jobs') ?? 3);
  type Row = { stage: number; build: string; seed: number; r: LabResult };
  const part = flag('--part');
  const cells = bosses.flatMap((stage) => builds.flatMap((b) => Array.from({ length: seeds }, (_, seed) => ({ stage, b, seed }))));
  if (part) {
    const [i, n] = part.split('/').map(Number);
    const rows: Row[] = cells.filter((_, k) => k % n === i).map(({ stage, b, seed }) => ({ stage, build: b.id, seed, r: bossBout({ stage, build: b, seed: `${flag('--prefix') ?? 'S'}${seed}`, light, sanity, ties }, { policy }) }));
    process.stdout.write(`\n@@${JSON.stringify(rows)}\n`);
  } else {
    const rows: Row[] = [];
    await Promise.all(Array.from({ length: jobs }, (_, i) => new Promise<void>((done, fail) => {
      const c = spawn(process.execPath, [...process.execArgv, process.argv[1], ...args, '--part', `${i}/${jobs}`], { stdio: ['ignore', 'pipe', 'inherit'] });
      let out = '';
      c.stdout.on('data', (d) => (out += d));
      c.on('exit', () => {
        const line = out.split('\n').find((l) => l.startsWith('@@'));
        if (!line) return fail(new Error(`part ${i} gave no result`));
        rows.push(...(JSON.parse(line.slice(2)) as Row[]));
        done();
      });
    })));
    const mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / Math.max(1, l.length);
    const pct = (n: number) => `${Math.round(n * 100)}%`.padStart(4);
    console.log(`light ${light}, sanity ${sanity ?? 'by build'}, ${policy} bot, ${seeds} fights a cell`);
    for (const stage of bosses) {
      const all = rows.filter((x) => x.stage === stage);
      const sum = (f: (r: LabResult) => number) => mean(all.map((x) => f(x.r)));
      const warned = all.reduce((n, x) => n + x.r.warned, 0);
      const trapped = all.reduce((n, x) => n + x.r.trapped, 0);
      console.log(`\n${LAB_BOSSES[stage]}  win ${pct(sum((r) => +r.won))}  unfinished ${all.filter((x) => !x.r.won && !x.r.died).length}  turns ${sum((r) => r.turns).toFixed(0)} (max ${Math.max(...all.map((x) => x.r.turns))})  warded ${sum((r) => r.warded).toFixed(1)}  summons ${sum((r) => r.summons).toFixed(1)} (crowd ${Math.max(...all.map((x) => x.r.crowd))})  marked on hero ${(warned / all.length).toFixed(1)}/fight, biggest hit ${pct(Math.max(...all.map((x) => x.r.biggest)))}, no way out in time ${warned ? pct(trapped / warned) : '-'}`);
      for (const b of builds) {
        const rs = all.filter((x) => x.build === b.id).map((x) => x.r);
        console.log(`  ${b.id.padEnd(8)} win ${pct(mean(rs.map((r) => +r.won)))}  turns ${mean(rs.map((r) => r.turns)).toFixed(0).padStart(3)}  taken ${mean(rs.map((r) => r.taken)).toFixed(0).padStart(3)}  heals ${mean(rs.map((r) => r.heals)).toFixed(1)}  hp left ${pct(mean(rs.map((r) => r.hpLeft)))}  sanity end ${mean(rs.map((r) => r.sanityEnd)).toFixed(0)}`);
      }
      const by: Record<string, number> = {};
      const mv: Record<string, number> = {};
      for (const x of all) {
        for (const [k, v] of Object.entries(x.r.by)) by[k] = (by[k] ?? 0) + v;
        for (const [k, v] of Object.entries(x.r.moves)) mv[k] = (mv[k] ?? 0) + v;
      }
      const top = (o: Record<string, number>) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k} ${(v / all.length).toFixed(1)}`).join(', ');
      console.log(`  damage: ${top(by)}\n  moves:  ${top(mv)}`);
    }
    if (flag('--json')) writeFileSync(flag('--json')!, JSON.stringify(rows.map((x) => ({ ...x, r: { ...x.r, log: undefined } }))));
  }
}
