/**
 * Long synchronous work never lets a test worker answer the runner, which gives up after 60 seconds and fails the whole
 * run with every test passed ("Timeout calling onTaskUpdate"). Await this now and then inside a loop that can take that
 * long on a busy machine; tests/setup.ts does it after every test.
 *
 * The real setImmediate is kept because a test that leaves fake timers on would otherwise freeze the wait.
 * Twice: the first may run before the messages waiting are read, and two 48-second tests then count as one long silence.
 */
const later = setImmediate;
export const breathe = (): Promise<void> => new Promise((resolve) => { later(() => later(() => resolve())); });
