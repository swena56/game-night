import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { EMOJI_ICON, iconize } from '../src/ui/IconText';

const html = (n: React.ReactNode) => renderToStaticMarkup(React.createElement(React.Fragment, null, n));

describe('phase 7 §3: one icon set', () => {
  it('swaps mapped emoji (with or without a variation selector) for drawn icons and keeps the text', () => {
    const out = html(iconize('⚔️ 3 rivals left · ⏳ 12'));
    expect(out.match(/<svg/g)?.length).toBe(2);
    expect(out).toContain('3 rivals left');
    expect(out).not.toMatch(/⚔|⏳|️/);
  });

  it('leaves text with no mapped emoji alone', () => {
    expect(iconize('🌑 Doused')).toBe('🌑 Doused');
    expect(iconize('Relic 1/3')).toBe('Relic 1/3');
  });

  it('UI chrome has no mapped emoji left in JSX text', () => {
    for (const f of ['Modals', 'MatchHud', 'TestMapPanel', 'CrashGuard']) {
      const src = readFileSync(`src/ui/${f}.tsx`, 'utf8');
      // JSX text: between a closing ">" and the next "<" or "{", outside quotes
      const texts = [...src.matchAll(/>([^<>{}"'`\n]+)</g)].map((m) => m[1]);
      const left = texts.filter((t) => Object.keys(EMOJI_ICON).some((k) => t.includes(k)) && !t.includes('melee'));
      expect(left, f).toEqual([]);
    }
  });
});

describe('phase 7 §3: one reach ring for arts and kicks', async () => {
  const { aimReachTiles } = await import('../src/render/scene');
  const { GameEngine } = await import('../src/core/engine');
  const { TileType } = await import('../src/core/types');
  const open = () => {
    const eng = new GameEngine({ seed: 'REACH', difficulty: 'normal', heroClass: 'warrior', maxDepth: 25 });
    const f = eng.getFloor();
    const h = eng.state.hero;
    for (let y = h.y - 3; y <= h.y + 3; y++) for (let x = h.x - 3; x <= h.x + 3; x++) {
      const t = f.tiles[y * f.width + x];
      if (t) { t.type = TileType.Floor; t.visible = true; }
    }
    return { f, h };
  };

  it('a kick reaches the 8 neighbours, a range-2 art the 24 tiles around, a throw shows no ring', () => {
    const { f, h } = open();
    expect(aimReachTiles(f, h, { kind: 'adjacent' })).toHaveLength(8);
    expect(aimReachTiles(f, h, { kind: 'enemy', range: 2 })).toHaveLength(24);
    expect(aimReachTiles(f, h, { kind: 'line', aoe: 1 })).toEqual([]);
  });

  it('a wall cuts the ring where the art itself would be blocked', () => {
    const { f, h } = open();
    f.tiles[h.y * f.width + h.x + 1].type = TileType.Wall;
    const ring = aimReachTiles(f, h, { kind: 'enemy', range: 2 });
    expect(ring.some((t) => t.x === h.x + 1 && t.y === h.y)).toBe(false);
    expect(ring.some((t) => t.x === h.x + 2 && t.y === h.y)).toBe(false);
  });
});
