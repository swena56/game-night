/** 1.6.1: the owner's inbox reports #2 and #3, and the page left open across a rebuild on 25 December. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { missingPiece } from '../src/ui/CrashGuard';

const src = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

describe('a page left open across a rebuild', () => {
  it('knows a missing file from a fault, in the words of each browser', () => {
    for (const said of ['Failed to fetch dynamically imported module: http://x/games/shattered-chunk-PromptHost-SCryfCyn.js', 'error loading dynamically imported module: http://x/a.js', 'Importing a module script failed.',
      "The requested module './shattered-three.js' does not provide an export named 'Foo'"]) expect(missingPiece(new TypeError(said))).toBe(true);
    for (const e of [new TypeError("Cannot read properties of undefined (reading 'hp')"), new Error('Failed to fetch'), 'text', null]) expect(missingPiece(e)).toBe(false);
  });

  it('a build keeps the files of the last committed one', () => {
    expect(src('vite.config.ts')).toMatch(/!freshChunks\.has\(existing\) && !lastBuild\.has\(existing\)/);
  });
});

describe('small faults', () => {
  it('#2: a tip leaves the keyboard to the hero', () => {
    const app = src('src/ui/App.tsx');
    expect(app).toMatch(/if \(top && !isTip\(top\)\) handleModalKeyNav/);
    expect(app).toMatch(/windowOpen = [^;]*\(padActive && !aiming && !!ctxTip\)/);
    expect(app).not.toMatch(/spd-tip-card[^>]*role="dialog"/);
  });

  it('#3: the frame round what a scroll can take leaves the rarity colour alone', () => {
    const rule = /\.spd-target-eligible \.spd-card-visual[^{]*\{([^}]*)\}/.exec(src('src/ui/items.css'))![1];
    expect(rule).toContain('outline');
    expect(rule).not.toMatch(/border-color|box-shadow/);
  });
});
