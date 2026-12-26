/** The first visit downloads all of this at once (TW-603). It may shrink; growing past the ceiling is a decision, not an accident. */
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { expect, it } from 'vitest';

const CEILING_KB = 1150; // 1,101 with 1.4.0, 25 December 2026 (1,012 the day before); the goal is 600 for the first load

it('the built game stays under its download ceiling', () => {
  const kb = ['shattered.js', 'shattered-three.js', 'shattered.css']
    .reduce((sum, f) => sum + gzipSync(readFileSync(`../static/games/${f}`), { level: 9 }).length, 0) / 1000;
  expect(kb).toBeGreaterThan(300); // the real files, not an empty build
  expect(kb).toBeLessThan(CEILING_KB);
}, 20000);
