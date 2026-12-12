import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { GameEngine } from '../src/core/engine';
import { Minimap } from '../src/ui/Minimap';

const css = readFileSync(new URL('../src/ui/styles.css', import.meta.url), 'utf8');

describe('#2773 map taps reach the map', () => {
  it('the map buttons anchor their enlarged hit area to themselves, not the whole minimap', () => {
    // c7384b2 moved the buttons out of an absolutely positioned row; their ::after (inset -10px) then stretched over
    // the canvas and every tap on the map toggled the map instead of walking
    expect(css).toMatch(/\.spd-mm-legend-btn\s*\{\s*position:\s*relative;\s*\}/);
    expect(css).toMatch(/\.spd-mm-legend-btn::after\s*\{[^}]*position:\s*absolute/);
  });

  it('the small map still offers tap-to-walk', () => {
    const e = new GameEngine({ seed: 'MAPTAP', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const html = renderToStaticMarkup(React.createElement(Minimap, {
      floor: e.getFloor(), hero: e.state.hero, version: '1', onNavigate: () => {},
    }));
    expect(html).toContain('auto-walk there');
    expect(html).toContain('<canvas');
  });
});
