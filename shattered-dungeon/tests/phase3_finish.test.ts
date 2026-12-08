import { describe, expect, it } from 'vitest';
import { musicPhrase } from '../src/audio/sound';
import { GameEngine } from '../src/core/engine';
import { damageBreakdown, floorTimeline } from '../src/core/runStats';
import type { LogEntry } from '../src/core/types';
import { daltonizeMatrix, feColorMatrixValues } from '../src/ui/colorVision';
import { announceText, linesToAnnounce } from '../src/ui/LogAnnouncer';

describe('Phase 3 finish: music phrases', () => {
  const theme = [0, 2, 3, -1, 4, 3, 2, -1, 0, 3, 5, -1, 4, 2, 1, -1];

  it('plays the theme twice, then an answer and a cadence, so a four-bar cycle never repeats one phrase', () => {
    expect(musicPhrase(theme, 0)).toEqual(theme);
    expect(musicPhrase(theme, 1)).toEqual(theme);
    const answer = musicPhrase(theme, 2);
    const cadence = musicPhrase(theme, 3);
    expect(answer).not.toEqual(theme);
    expect(cadence).not.toEqual(theme);
    expect(answer).toHaveLength(16);
    expect(cadence[14]).toBe(0); // resolves to the root before the loop
    expect(cadence.filter((v) => v >= 0).length).toBeLessThan(theme.filter((v) => v >= 0).length);
    expect(musicPhrase(theme, 6)).toEqual(answer);
  });
});

describe('Phase 3 finish: colour-vision filter', () => {
  it('is the identity when off and keeps grey grey in every mode', () => {
    expect(daltonizeMatrix('off')).toEqual([1, 0, 0, 0, 1, 0, 0, 0, 1]);
    for (const mode of ['deuteranopia', 'protanopia', 'tritanopia'] as const) {
      const m = daltonizeMatrix(mode);
      for (let r = 0; r < 3; r++) expect(m[r * 3] + m[r * 3 + 1] + m[r * 3 + 2]).toBeCloseTo(1, 3);
      expect(feColorMatrixValues(mode).split(' ')).toHaveLength(20);
    }
  });

  it('pulls confusable pairs apart as the player sees them, in every mode', () => {
    const mul = (m: number[], c: number[]) =>
      [0, 1, 2].map((r) => Math.min(1, Math.max(0, m[r * 3] * c[0] + m[r * 3 + 1] * c[1] + m[r * 3 + 2] * c[2])));
    const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const sims = {
      deuteranopia: [0.625, 0.375, 0, 0.7, 0.3, 0, 0, 0.3, 0.7],
      protanopia: [0.567, 0.433, 0, 0.558, 0.442, 0, 0, 0.242, 0.758],
      tritanopia: [0.95, 0.05, 0, 0, 0.433, 0.567, 0, 0.475, 0.525],
    } as const;
    const redGreen: [number[], number[]][] = [
      [[0.94, 0.27, 0.27], [0.29, 0.87, 0.5]], // danger red vs heal green
      [[0.8, 0.2, 0.1], [0.4, 0.6, 0.1]],
      [[0.94, 0.27, 0.27], [0.22, 1.0, 0.08]], // enemy bar vs boss bar
    ];
    const blueYellow: [number[], number[]][] = [
      [[0.2, 0.5, 0.9], [0.3, 0.8, 0.4]],
      [[0.2, 0.4, 0.9], [0.4, 0.6, 0.5]],
    ];
    for (const mode of ['deuteranopia', 'protanopia', 'tritanopia'] as const) {
      const sim = sims[mode] as unknown as number[];
      const m = daltonizeMatrix(mode);
      for (const [a, b] of mode === 'tritanopia' ? blueYellow : redGreen) {
        const before = dist(mul(sim, a), mul(sim, b));
        const after = dist(mul(sim, mul(m, a)), mul(sim, mul(m, b)));
        expect(after, `${mode} ${a} vs ${b}`).toBeGreaterThan(before * 1.1);
      }
    }
  });
});

describe('Phase 3 finish: run summary stats', () => {
  it('records floor visits and damage by source, and the rows add up to the hero totals', () => {
    const eng = new GameEngine({ seed: 'RUNSTATS-1', difficulty: 'normal', heroClass: 'warrior', maxDepth: 5 });
    const hurt = (eng as unknown as { damageHero(a: number, s: string): void }).damageHero.bind(eng);
    hurt(3, 'Sewer rat');
    hurt(2, 'poison');
    eng.debugJumpFloor(2);
    hurt(4, 'sewer rat');
    const rows = floorTimeline(eng.state);
    expect(rows.map((r) => r.depth)).toEqual([1, 2]);
    expect(rows[1].last).toBe(true);
    expect(rows.reduce((s, r) => s + r.damageTaken, 0)).toBe(eng.state.hero.damageTaken);
    const hits = damageBreakdown(eng.state);
    expect(hits[0]).toMatchObject({ source: 'sewer rat', amount: 7 });
    expect(hits.reduce((s, h) => s + h.share, 0)).toBeCloseTo(1, 5);

    // survives a save round-trip
    const restored = GameEngine.fromState(JSON.parse(JSON.stringify(eng.state)));
    expect(floorTimeline(restored.state).map((r) => r.depth)).toEqual([1, 2]);
  });

  it('copes with an old save that has no run stats', () => {
    const eng = new GameEngine({ seed: 'RUNSTATS-2', difficulty: 'normal', heroClass: 'mage', maxDepth: 5 });
    delete eng.state.runStats;
    expect(floorTimeline(eng.state)).toHaveLength(1);
    expect(damageBreakdown(eng.state)).toEqual([]);
  });
});

describe('Phase 3 finish: screen-reader announcer', () => {
  const log: LogEntry[] = [
    { id: 1, turn: 1, text: 'You hit the rat.', tone: 'combat' },
    { id: 2, turn: 1, text: '💀 The Rat King awakens!', tone: 'boss' },
    { id: 3, turn: 2, text: 'Picked up 5 gold.', tone: 'loot' },
    { id: 4, turn: 3, text: '⚠️ You are starving!', tone: 'danger' },
  ];

  it('announces only new important lines, without decorative emoji', () => {
    expect(linesToAnnounce(log, 0)).toEqual(['The Rat King awakens!', 'You are starving!']);
    expect(linesToAnnounce(log, 2)).toEqual(['You are starving!']);
    expect(linesToAnnounce(log, 4)).toEqual([]);
    expect(announceText('🧪✨ Potion identified')).toBe('Potion identified');
  });
});
