import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
    setupFiles: ['tests/setup.ts'],
    // a test that takes 3 s alone took 7 with the whole suite beside it, and failed at the default limit of 5
    testTimeout: 20000,
  },
});
