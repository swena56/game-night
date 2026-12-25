/** One simulation process: takes a config, plays it, sends the result back. Started by scripts/simulate.ts. */
import { replayBundle, simulate, type SimConfig } from '../src/sim/simHarness';
import { rowOf } from '../src/sim/report';
import { checkResume, resumeBundle } from '../src/sim/resume';

process.on('message', (job: { id: number; config: SimConfig; verify: boolean; resume?: boolean }) => {
  try {
    const r = simulate({ ...job.config, keepHistory: job.verify || job.resume });
    let reproduces: boolean | undefined;
    let strayed: unknown;
    const tape = r.problem ?? r.history;
    if (tape && r.problem?.reason.kind !== 'timeout') {
      const rp = replayBundle(tape);
      reproduces = rp.ok;
      strayed = rp.strayed;
    }
    if (job.resume && r.history && !r.problem) {
      const c = checkResume(r.history);
      const f = c.faults[0];
      if (f) r.problem = resumeBundle(r, `saved before command ${f.savedAt} and reopened, the run was different after ${f.command} at command ${f.apartAt}: ${f.difference}`, f);
    }
    process.send!({ id: job.id, row: rowOf(r), bundle: r.problem, reproduces, strayed });
  } catch (e) {
    process.send!({ id: job.id, error: (e as Error).stack ?? String(e) });
  }
});
process.on('disconnect', () => process.exit(0));
process.send!({ ready: true });
