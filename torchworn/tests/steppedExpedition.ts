import { coopExpeditionSteps, type CoopSimOptions, type CoopSimResult } from '../src/sim/coopSim';
import { breathe } from './breathe';

/** runCoopExpedition with a breath every 25 ticks: a party of four can take a minute for three floors. */
export async function steppedExpedition(opts: CoopSimOptions): Promise<CoopSimResult> {
  const steps = coopExpeditionSteps(opts);
  for (let n = 1; ; n++) {
    const s = steps.next();
    if (s.done) return s.value;
    if (n % 25 === 0) await breathe();
  }
}
