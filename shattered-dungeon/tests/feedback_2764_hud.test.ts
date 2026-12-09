import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/ui/styles.css', import.meta.url), 'utf8');
const app = readFileSync(new URL('../src/ui/App.tsx', import.meta.url), 'utf8');
const modals = readFileSync(new URL('../src/ui/Modals.tsx', import.meta.url), 'utf8');
const scene = readFileSync(new URL('../src/render/scene.ts', import.meta.url), 'utf8');

describe('HUD health bars (#2764, phone boss bar overlap)', () => {
  it('portrait phones dock the boss bar under the hero strip instead of over the hero health bar', () => {
    const block = css.slice(css.lastIndexOf('@container spd (max-width: 599px) {\n  .spd-boss-bar-wrap'));
    expect(block).toMatch(/\.spd-boss-bar-wrap \{\s*top: calc\(var\(--spd-top-h/);
    expect(block).toMatch(/box-sizing: border-box/);
    expect(block).toMatch(/\.spd-has-boss \.spd-enemy-card\.spd-enemy-compact/);
    expect(app).toMatch(/activeBoss && state\?\.status === 'playing' \? 'spd-has-boss'/);
  });
  it('a shield no longer paints over the red health fill', () => {
    const rule = css.match(/\.spd-bar-shield \{[^}]*\}/)![0];
    expect(rule).toMatch(/bottom: 0/);
    expect(rule).not.toMatch(/height: 100%/);
  });
  it('the backpack shows a health pill', () => {
    expect(modals).toMatch(/spd-inv-hp-fill/);
    expect(css).toMatch(/\.spd-inv-layout > \.spd-inv-right \{\s*position: sticky/);
  });
  it('combat text: crit callout, dodge vs miss, blocked, scaled numbers', () => {
    expect(scene).toMatch(/`CRIT \$\{ev\.damage\}!`/);
    expect(scene).toMatch(/'DODGE'/);
    expect(scene).toMatch(/'BLOCKED' : 'ARMOR'/);
    expect(app).toMatch(/scale\(\$\{fl\.scale\.toFixed\(2\)\}\)/);
  });
});
