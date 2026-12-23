import { describe, expect, it } from 'vitest';
import { buildRegressionMatrix, REGRESSION_BIOMES, REGRESSION_WEAPONS, VisualRegressionHarness } from '../src/render/visualRegression';

describe('visual regression harness', () => {
  it('builds a deterministic biome x weapon matrix', () => {
    const matrix = buildRegressionMatrix();
    expect(matrix.length).toBe(REGRESSION_BIOMES.length * REGRESSION_WEAPONS.length);
    const ids = new Set(matrix.map((s) => s.id));
    expect(ids.size).toBe(matrix.length);
    expect(matrix[0].biome).toBe('prison');
    expect(matrix[0].weapon).toBe('sword');
  });

  it('captures before/after pairs and flags identical frames', () => {
    const harness = new VisualRegressionHarness();
    const matrix = buildRegressionMatrix().slice(0, 2);
    let tick = 0;
    const pairs = harness.runAll(matrix, {
      loadScene: () => {},
      triggerCombatFrame: () => { tick += 1; },
      capturePng: (label) => (label.includes('before') ? 'data:image/png;base64,AAA' : `data:image/png;base64,BBB${tick}`),
    });
    expect(pairs.length).toBe(2);
    expect(pairs.every((p) => !p.identical)).toBe(true);
    const report = harness.formatReport();
    expect(report).toContain('2 scenarios');
    expect(report).toContain('2 changed');
  });
});
