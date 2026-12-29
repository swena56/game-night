export interface RegressionBiome {
  id: 'prison' | 'sewers' | 'caves' | 'metropolis' | 'halls';
  regionIndex: number;
  label: string;
}

export const REGRESSION_BIOMES: readonly RegressionBiome[] = [
  { id: 'prison', regionIndex: 0, label: 'Prison' },
  { id: 'sewers', regionIndex: 1, label: 'Cisterns' },
  { id: 'caves', regionIndex: 2, label: 'Caves' },
  { id: 'metropolis', regionIndex: 3, label: 'Metropolis' },
  { id: 'halls', regionIndex: 4, label: 'Halls' },
];

export const REGRESSION_WEAPONS = ['sword', 'spear', 'axe', 'dagger', 'bow', 'wand'] as const;
export type RegressionWeapon = (typeof REGRESSION_WEAPONS)[number];

export interface RegressionScenario {
  id: string;
  biome: RegressionBiome['id'];
  regionIndex: number;
  weapon: RegressionWeapon;
  label: string;
  seed: number;
}

export interface RegressionCapturePair {
  scenarioId: string;
  biome: RegressionBiome['id'];
  weapon: RegressionWeapon;
  beforeLabel: string;
  afterLabel: string;
  beforeDataUrl: string;
  afterDataUrl: string;
  identical: boolean;
}

/** Build deterministic biome × weapon scenario matrix for Graphics Lab regression captures. */
export function buildRegressionMatrix(
  biomes: readonly RegressionBiome[] = REGRESSION_BIOMES,
  weapons: readonly RegressionWeapon[] = REGRESSION_WEAPONS,
): RegressionScenario[] {
  const list: RegressionScenario[] = [];
  let seed = 1001;
  for (const b of biomes) {
    for (const w of weapons) {
      list.push({
        id: `${b.id}_${w}`,
        biome: b.id,
        regionIndex: b.regionIndex,
        weapon: w,
        label: `${b.label} · ${w}`,
        seed: seed++,
      });
    }
  }
  return list;
}

/**
 * Deterministic before/after combat screenshot harness for Graphics Lab (#69).
 * Works cleanly in both browser (with DungeonRenderer.capturePng) and Node unit tests.
 */
export class VisualRegressionHarness {
  private captures: RegressionCapturePair[] = [];

  get results(): readonly RegressionCapturePair[] {
    return this.captures;
  }

  clear(): void {
    this.captures = [];
  }

  runScenario(
    scenario: RegressionScenario,
    hooks: {
      loadScene: (regionIndex: number, weapon: RegressionWeapon, seed: number) => void;
      triggerCombatFrame: (weapon: RegressionWeapon) => void;
      capturePng: (label: string) => string;
    },
  ): RegressionCapturePair {
    hooks.loadScene(scenario.regionIndex, scenario.weapon, scenario.seed);
    const beforeLabel = `REGRESSION · ${scenario.biome} · ${scenario.weapon} · BEFORE`;
    const beforeDataUrl = hooks.capturePng(beforeLabel);
    hooks.triggerCombatFrame(scenario.weapon);
    const afterLabel = `REGRESSION · ${scenario.biome} · ${scenario.weapon} · AFTER`;
    const afterDataUrl = hooks.capturePng(afterLabel);
    const pair: RegressionCapturePair = {
      scenarioId: scenario.id,
      biome: scenario.biome,
      weapon: scenario.weapon,
      beforeLabel,
      afterLabel,
      beforeDataUrl,
      afterDataUrl,
      identical: beforeDataUrl === afterDataUrl,
    };
    this.captures.push(pair);
    return pair;
  }

  runAll(
    scenarios: readonly RegressionScenario[],
    hooks: {
      loadScene: (regionIndex: number, weapon: RegressionWeapon, seed: number) => void;
      triggerCombatFrame: (weapon: RegressionWeapon) => void;
      capturePng: (label: string) => string;
    },
  ): RegressionCapturePair[] {
    this.clear();
    for (const s of scenarios) this.runScenario(s, hooks);
    return [...this.captures];
  }

  formatReport(): string {
    const total = this.captures.length;
    const changed = this.captures.filter((c) => !c.identical).length;
    const lines = [`Visual regression: ${total} scenarios captured (${changed} changed after combat frame)`];
    for (const c of this.captures) {
      lines.push(`- ${c.scenarioId}: ${c.identical ? 'UNCHANGED' : 'DIFF_OK'}`);
    }
    return lines.join('\n');
  }
}
