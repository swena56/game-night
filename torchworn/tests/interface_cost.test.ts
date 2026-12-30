import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { barFill, Gauge } from '../src/ui/hud/Gauge';

const css = (name: string) => readFileSync(new URL(`../src/ui/${name}.css`, import.meta.url), 'utf8');

/** What the interface may not do while the dungeon is drawn (docs/render-profile.md, 2.1). */
describe('what the interface costs a picture', () => {
  it('fills a bar without changing its width', () => {
    expect(barFill(25, 100)).toEqual({ transform: 'scaleX(0.2500)' });
    expect(barFill(-3, 100)).toEqual({ transform: 'scaleX(0.0000)' });
    expect(barFill(9, 0)).toEqual({ transform: 'scaleX(1.0000)' });
    const html = renderToStaticMarkup(createElement(Gauge, { kind: 'hp', value: 30, max: 60 }));
    expect(html).toContain('scaleX(0.5000)');
    expect(html).not.toContain('width:');
  });

  it('has no bar of a fight glide by width', () => {
    for (const [file, bar] of [['theme', 'tw-gauge-fill'], ['theme', 'tw-gauge-ghost'], ['hud', 'spd-enemy-hp-fill'], ['styles', 'spd-boss-bar-fill'], ['styles', 'spd-party-hp-fill']]) {
      const rules = [...css(file).matchAll(new RegExp(`^\\.${bar} \\{[^}]*\\}`, 'gm'))].map((m) => m[0]).join('');
      expect(rules, bar).toMatch(/transition: transform/);
      expect(rules, bar).not.toMatch(/transition:[^;]*width/);
    }
  });

  it('has bars step on Low, and what was lost still lingers', () => {
    expect(css('theme')).toMatch(/\.spd-gfx-low :is\(\.tw-gauge-fill[^)]*\) \{ transition: none; \}/);
    expect(css('theme')).toMatch(/\.spd-gfx-low \.tw-gauge-ghost \{ transition: transform 0s \d+ms; \}/);
  });

  it('moves the numbers without a surface of their own', () => {
    expect(css('styles')).toMatch(/\.spd-floater \{ will-change: transform; /);
  });
});
