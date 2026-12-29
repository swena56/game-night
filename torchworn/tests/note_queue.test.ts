import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { NoteQueue } from '../src/ui/noteQueue';

let seen: (string | null)[];
let q: NoteQueue;
beforeEach(() => { vi.useFakeTimers(); seen = []; q = new NoteQueue((e) => seen.push(e), 3600); });
afterEach(() => { vi.useRealTimers(); });

it('shows notes one after another, and then nothing', () => {
  q.push('a');
  q.push('b');
  expect(seen).toEqual(['a']);
  vi.advanceTimersByTime(3600);
  expect(seen).toEqual(['a', 'b']);
  vi.advanceTimersByTime(3600);
  expect(seen).toEqual(['a', 'b', null]);
});

// The one-thumb run of 1.8.1 stopped here: a note lay over the bag's second tab and took the tap.
it('never lies over an open window: a note cut short comes again when the window closes', () => {
  q.push('a');
  vi.advanceTimersByTime(1000);
  q.hold(true);
  expect(seen).toEqual(['a', null]);
  q.push('b'); // found through the window itself
  vi.advanceTimersByTime(60_000);
  expect(seen).toEqual(['a', null]);
  q.hold(false);
  expect(seen).toEqual(['a', null, 'a']);
  vi.advanceTimersByTime(3600);
  expect(seen.at(-1)).toBe('b');
});

it('a note that was tapped is done with, and the next waits for the journal to close', () => {
  q.push('a');
  q.push('b');
  q.taken();
  expect(seen).toEqual(['a', null]);
  q.hold(true);
  q.hold(false);
  expect(seen).toEqual(['a', null, 'b']);
  vi.advanceTimersByTime(3600);
  expect(seen.at(-1)).toBeNull();
});
