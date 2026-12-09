/**
 * Co-op expedition report: `npx tsx scripts/coopSim.ts [--depth 6] [--seeds 4] [--out file.json]` plays mixed and
 * bot-only parties across seeds and prints depth, stalls, rejected actions, downs/revives and tick cost per run.
 */
import { writeFileSync } from 'node:fs';
import { runCoopExpedition, type CoopSimOptions } from '../src/sim/coopSim';
import type { HeroClass } from '../src/core/types';

const arg = (name: string, def: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : def;
};
const depth = Number(arg('depth', '6'));
const seeds = Number(arg('seeds', '4'));
const out = arg('out', '');

const parties: { classes: HeroClass[]; humans: number; label: string; extra?: Partial<CoopSimOptions> }[] = [
  { label: '4 bots', classes: ['warrior', 'mage', 'rogue', 'cleric'], humans: 0 },
  { label: '1 human + 3 bots', classes: ['huntress', 'warrior', 'mage', 'cleric'], humans: 1 },
  { label: '2 humans + 2 bots', classes: ['duelist', 'rogue', 'warrior', 'huntress'], humans: 2 },
  { label: '2 humans', classes: ['warrior', 'mage'], humans: 2 },
  { label: '2 bots', classes: ['rogue', 'huntress'], humans: 0 },
  { label: '1 human + 1 bot, drop/rejoin', classes: ['cleric', 'duelist'], humans: 1, extra: { disconnectAt: 40, reconnectAfter: 80 } },
];

const rows = [];
for (let s = 0; s < seeds; s++) {
  for (const p of parties) {
    const r = runCoopExpedition({ seed: `COOPSIM-${s + 1}`, classes: p.classes, humans: p.humans, targetDepth: depth, maxTicks: 4000, ...p.extra });
    rows.push({ party: p.label, ...r, contributions: undefined });
    console.log(
      `${p.label.padEnd(30)} ${r.seed.padEnd(10)} floor ${String(r.depth).padStart(2)} ${r.status.padEnd(8)} ticks ${String(r.ticks).padStart(4)} ` +
        `stalls ${r.stalls}/${r.longestStall} rej ${r.rejected} stuck ${r.stuckRecoveries} down ${r.downs} rev ${r.revives} dead ${r.deaths} ` +
        `overlap ${r.overlaps} tick ${r.avgTickMs}/${r.maxTickMs}ms ${r.seconds}s`
    );
  }
}
const reached = rows.filter((r) => r.depth >= depth).length;
console.log(`${reached}/${rows.length} parties reached floor ${depth}`);
if (out) writeFileSync(out, JSON.stringify(rows, null, 2));
