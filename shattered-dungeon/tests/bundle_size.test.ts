/** The first visit downloads all static entry files at once (TW-603). It may shrink; growing past the ceiling is a decision, not an accident. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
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

it('every named import from ./shattered-three.js across all emitted chunks is actually exported', () => {
  const threeCode = readFileSync(path.join(GAMES_DIR, 'shattered-three.js'), 'utf8');
  const exported = new Set<string>();
  for (const m of threeCode.matchAll(/export\s*\{([^}]+)\}/g)) {
    for (const part of m[1].split(',')) {
      const trimmed = part.trim();
      if (!trimmed) continue;
      const asMatch = /\bas\s+([A-Za-z_$][\w$]*)$/.exec(trimmed);
      exported.add(asMatch ? asMatch[1] : trimmed);
    }
  }
  expect(threeCode).toContain('SpdThree');

  const needed = new Set<string>();
  const chunks = readdirSync(GAMES_DIR).filter(
    (f) => f.startsWith('shattered') && f.endsWith('.js') && f !== 'shattered-three.js'
  );
  expect(chunks.length).toBeGreaterThan(1);

  for (const file of chunks) {
    const code = readFileSync(path.join(GAMES_DIR, file), 'utf8');
    for (const m of code.matchAll(/import\s*\{([^}]+)\}\s*from\s*["']\.\/shattered-three\.js["']/g)) {
      for (const part of m[1].split(',')) {
        const name = part.trim().split(/\s+as\s+/)[0].trim();
        if (name) needed.add(name);
      }
    }
    // Also verify every chunk's relative imports point to an existing file on disk.
    for (const dep of [...staticImportsOf(code), ...dynamicImportsOf(code)]) {
      expect(existsSync(path.join(GAMES_DIR, dep)), `${file} imports missing ${dep}`).toBe(true);
    }
  }

  const missing = [...needed].filter((n) => !exported.has(n)).sort();
  expect(missing).toEqual([]);
  expect(needed.size).toBeGreaterThan(10);
  expect(exported.has('ColorManagement')).toBe(true);
}, 20000);
