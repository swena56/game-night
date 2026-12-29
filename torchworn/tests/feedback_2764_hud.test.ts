import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const sheet = (f: string) => readFileSync(new URL(`../src/ui/${f}.css`, import.meta.url), 'utf8');
const css = sheet('styles');
const app = readFileSync(new URL('../src/ui/App.tsx', import.meta.url), 'utf8');
const floaterOverlay = readFileSync(new URL('../src/ui/FloaterOverlay.tsx', import.meta.url), 'utf8');
const modals = readFileSync(new URL('../src/ui/Backpack.tsx', import.meta.url), 'utf8');
const scene = readFileSync(new URL('../src/render/scene.ts', import.meta.url), 'utf8');

describe('HUD health bars (#2764, phone boss bar overlap)', () => {
  it('portrait phones dock the boss bar under the hero strip instead of over the hero health bar', () => {
    const block = css.slice(css.lastIndexOf('@container spd (max-width: 599px) {\n  .spd-boss-bar-wrap'));
    expect(block).toMatch(/\.spd-boss-bar-wrap \{\s*top: calc\(var\(--spd-top-h/);
    expect(block).toMatch(/box-sizing: border-box/);
    expect(sheet('hud')).toMatch(/\.spd-has-boss \.spd-enemy-card\.spd-enemy-compact/);
    expect(app).toMatch(/activeBoss && state\?\.status === 'playing' \? 'spd-has-boss'/);
  });
  it('a shield no longer paints over the red health fill', () => {
    const rule = sheet('theme').match(/^\.tw-gauge-over \{[^}]*\}/m)![0];
    expect(rule).toMatch(/top: auto; height: 3px/);
    expect(rule).not.toMatch(/height: 100%/);
  });
  it('the backpack shows a health pill', () => {
    expect(modals).toMatch(/spd-inv-hp-fill/);
    // on a phone the item sheet covers the whole pack, but only the pack: it fills .spd-inv-layout, and the header with
    // the health in it comes before that box
    const items = sheet('items');
    expect(items).toMatch(/^\.spd-inv-layout \{ position: relative;/m);
    expect(items).toMatch(/\.spd-inv-right \{ position: absolute; inset: 0;/);
    const at = ['className="spd-modal-head spd-inv-head"', 'spd-inv-hp-fill', 'className="spd-inv-layout"', 'spd-inv-right'].map((s) => modals.indexOf(s));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect(at).toEqual([...at].sort((a, b) => a - b));
  });
  it('combat text: crit callout, dodge vs miss, blocked, scaled numbers', () => {
    expect(scene).toMatch(/`Crit \$\{ev\.damage\}!`/);
    expect(scene).toMatch(/'Dodged'/);
    expect(scene).toMatch(/'Blocked' : 'No harm'/);
    expect(floaterOverlay).toMatch(/scale\(\$\{fl\.scale\.toFixed\(2\)\}\)/);
  });
});
