/**
 * #2716, #2717: attacks the rules settle in one instant are shown one after another, in the order they were settled, so
 * each contact can be followed and counted. Timing only: the results are already known, and input never waits on this.
 */
export const CONTACT_GAP = 0.11;
/** However many attack at once, the last contact comes no later than this after the first. */
export const LONGEST_RUN = 0.55;
/** Events closer together than this (real milliseconds) belong to one exchange. */
const SAME_EXCHANGE_MS = 40;

export interface AttackSlot {
  /** Seconds after the first attack of the exchange. */
  delay: number;
  /** A further strike by the attacker who struck last: it goes again from the raised weapon, without a new wind-up. */
  again: boolean;
}

export class AttackSequence {
  private readonly slots = new WeakMap<object, AttackSlot>();
  private count = 0;
  private lastAt = -Infinity;
  private lastAttacker = '';

  /** The same event always gets the same slot: the sound and the picture both ask. */
  slotFor(ev: { attackerId: string }, nowMs: number, speed: number, instant: boolean): AttackSlot {
    const known = this.slots.get(ev);
    if (known) return known;
    if (nowMs - this.lastAt > SAME_EXCHANGE_MS) { this.count = 0; this.lastAttacker = ''; }
    const delay = instant ? 0 : Math.min(this.count * CONTACT_GAP, LONGEST_RUN) / Math.max(0.1, speed);
    const slot = { delay, again: this.count > 0 && this.lastAttacker === ev.attackerId };
    this.slots.set(ev, slot);
    this.count++;
    this.lastAt = nowMs;
    this.lastAttacker = ev.attackerId;
    return slot;
  }
}
