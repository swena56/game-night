import { expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const DIR = path.resolve(__dirname, '../../static/games');

/** `a as b, c` → the names on the module's side of an import or export list. */
const listed = (list: string, side: 0 | 1) => list.split(',').map((s) => s.trim()).filter(Boolean).map((s) => { const p = s.split(/\s+as\s+/); return p[side] ?? p[0]; });

it('the built three.js exports everything the built game imports from it', () => {
  const three = fs.readFileSync(path.join(DIR, 'shattered-three.js'), 'utf8');
  const exported = new Set([...three.matchAll(/export\s*\{([^}]*)\}/g)].flatMap((m) => listed(m[1], 1)));
  expect(exported.size).toBeGreaterThan(50);
  const missing: string[] = [];
  let imported = 0;
  for (const f of fs.readdirSync(DIR).filter((n) => /^shattered(-chunk-.*)?\.js$/.test(n))) {
    const code = fs.readFileSync(path.join(DIR, f), 'utf8');
    for (const m of code.matchAll(/import\s*\{([^}]*)\}\s*from\s*["']\.\/shattered-three\.js["']/g)) {
      for (const name of listed(m[1], 0)) {
        imported++;
        if (!exported.has(name)) missing.push(`${f}: ${name}`);
      }
    }
  }
  expect(imported).toBeGreaterThan(20);
  expect(missing).toEqual([]);
});
