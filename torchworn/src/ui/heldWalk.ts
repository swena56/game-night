/**
 * Deadline-based scheduler helper for held-key continuous movement (`docs/smooth-movement.md`).
 * Computing the next deadline before running turn logic absorbs turn execution cost so held
 * movement keeps an even cadence instead of drifting by turn CPU time.
 */
export function nextHeldWalkDeadline(
  targetDeadlineMs: number,
  nowMs: number,
  cadenceMs: number,
): { delayMs: number; nextDeadlineMs: number } {
  const remaining = targetDeadlineMs - nowMs;
  if (remaining <= 4) {
    return { delayMs: 4, nextDeadlineMs: nowMs + cadenceMs };
  }
  return { delayMs: remaining, nextDeadlineMs: targetDeadlineMs };
}
