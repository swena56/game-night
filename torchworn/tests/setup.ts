import { afterEach } from 'vitest';

// Long synchronous tests in a row never let the worker answer the runner, which gives up after 60 seconds and fails the
// whole run with every test passed ("Timeout calling onTaskUpdate"). Breathe after each one. The real setImmediate is
// kept here because a test that leaves fake timers on would otherwise freeze this wait.
const breathe = setImmediate;
// Twice: the first may run before the messages waiting are read, and two 48-second tests then count as one long silence.
afterEach(() => new Promise<void>((resolve) => { breathe(() => breathe(() => resolve())); }));
