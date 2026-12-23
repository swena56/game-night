/** One simulation process: takes a config, plays it, sends the result back. Started by scripts/simulate.ts. */
import { replayBundle, simulate, type SimConfig } from '../src/sim/simHarness';
import { rowOf } from '../src/sim/report';

process.on('message', (job: { id: number; config: SimConfig; verify: boolean }) => {
  try {
    const r = simulate({ ...job.config, keepHistory: job.verify });
    let reproduces: boolean | undefined;
    let strayed: unknown;
    const tape = r.problem ?? r.history;
    if (tape && r.problem?.reason.kind !== 'timeout') {
      const rp = replayBundle(tape);
      reproduces = rp.ok;
      strayed = rp.strayed;
    }
    process.send!({ id: job.id, row: rowOf(r), bundle: r.problem, reproduces, strayed });
  } catch (e) {
    process.send!({ id: job.id, error: (e as Error).stack ?? String(e) });
  }
});
process.on('disconnect', () => process.exit(0));
process.send!({ ready: true });
