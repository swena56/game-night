import { afterEach } from 'vitest';

// Long synchronous tests in a row never let the worker answer the runner, which gives up after 60 seconds and fails the
// whole run with every test passed ("Timeout calling onTaskUpdate"). Breathe after each one.
afterEach(() => new Promise<void>((resolve) => setImmediate(resolve)));
