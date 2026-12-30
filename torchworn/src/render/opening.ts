/**
 * Whether the dungeon is waiting for its first picture. Until that is drawn nobody else may ask the graphics chip for
 * anything: the browser answers such a question only after every shader in the queue is built, and the page stands still
 * until then. The item pictures, with a context of their own, held it for 3 to 5 seconds that way.
 */
const waiting = new Set<object>();
const then = new Set<() => void>();

export const isOpening = (): boolean => waiting.size > 0;

export function setOpening(view: object, on: boolean): void {
  if (on) waiting.add(view);
  else if (waiting.delete(view) && !waiting.size) {
    const calls = [...then];
    then.clear();
    for (const call of calls) call();
  }
}

/** Run `call` now, or as soon as the dungeon stands. */
export function onceOpen(call: () => void): void {
  if (isOpening()) then.add(call);
  else call();
}
