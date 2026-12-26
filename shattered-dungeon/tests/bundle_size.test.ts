/** The first visit downloads all static entry files at once (TW-603). It may shrink; growing past the ceiling is a decision, not an accident. */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { expect, it } from 'vitest';

const GAMES_DIR = path.resolve(__dirname, '../../static/games');
const CEILING_KB = 1030; // 1,012 on 24 December 2026; the goal is 600 for the first load

/** Parse static ES module imports (`import ... from "./x.js"`, `import "./x.js"`, `export ... from "./x.js"`). */
function staticImportsOf(code: string): string[] {
  const out = new Set<string>();
  for (const m of code.matchAll(/(?:import|export)\s+(?:[\s\S]*?\s+from\s+)?["'](\.\/[^"']+\.js)["']/g)) {
    out.add(m[1].slice(2));
  }
  return [...out];
}

/** Parse dynamic `import("./x.js")` edges so we can verify every emitted lazy chunk exists on disk. */
function dynamicImportsOf(code: string): string[] {
  const out = new Set<string>();
  for (const m of code.matchAll(/\bimport\(\s*["'](\.\/[^"']+\.js)["']\s*\)/g)) {
    out.add(m[1].slice(2));
  }
  return [...out];
}

it('the built game stays under its download ceiling on first load and splits heavy chunks lazily', () => {
  const visited = new Set<string>();
  const queue = ['shattered.js'];
  while (queue.length) {
    const file = queue.shift()!;
    if (visited.has(file)) continue;
    visited.add(file);
    const full = path.join(GAMES_DIR, file);
    expect(existsSync(full), `missing static chunk ${file}`).toBe(true);
    const code = readFileSync(full, 'utf8');
    for (const dep of staticImportsOf(code)) queue.push(dep);
    for (const lazy of dynamicImportsOf(code)) {
      expect(existsSync(path.join(GAMES_DIR, lazy)), `missing lazy chunk ${lazy}`).toBe(true);
    }
  }

  // Three.js + 3D renderer must not be statically pulled into the synchronous first-paint graph.
  expect(visited.has('shattered-three.js')).toBe(false);
  expect(existsSync(path.join(GAMES_DIR, 'shattered-three.js'))).toBe(true);

  const firstLoadFiles = ['shattered.css', ...visited];
  const kb =
    firstLoadFiles.reduce((sum, f) => sum + gzipSync(readFileSync(path.join(GAMES_DIR, f)), { level: 9 }).length, 0) /
    1000;
  expect(kb).toBeGreaterThan(200); // real built entry + core + react + css, not an empty shell
  expect(kb).toBeLessThan(CEILING_KB);
}, 20000);
