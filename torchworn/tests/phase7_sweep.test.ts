/**
 * Phase 7 QA: deterministic expedition sweeps with invariant checks (no stacked actors, no actor inside rock, no NaN
 * HP, stairs reachable, save round-trips, same seed → same result) over every class and every game mode, plus the
 * regressions the sweep found. The long sweep is `npx tsx scripts/qaSweep.ts solo 60 | modes 12 | determinism 10`.
 */
import { describe, expect, it } from 'vitest';
import { breathe } from './breathe';
import * as THREE from 'three';
import { GameEngine } from '../src/core/engine';
import { generateFloor } from '../src/core/dungeon';
import { runCoopExpedition } from '../src/sim/coopSim';
import { ALL_CLASSES, runBotGame } from '../src/sim/balanceBot';
import { ALL_MODES, checkActors, partyFor, runModeCheck, runSoloCheck } from '../src/sim/qaSweep';
import {
  clearTileLightmap,
  createTileLightmap,
  finishTileLightmap,
  mistAlpha,
  readTileLight,
  shoreAlpha,
  writeTileLight,
} from '../src/render/tileBlend';

describe('phase 7 sweep: solo expeditions keep their invariants', () => {
  it('every class, a few floors each, no invariant errors', async () => {
    for (let i = 0; i < ALL_CLASSES.length; i++) {
      await breathe();
      const r = runSoloCheck(`P7-S${i}`, ALL_CLASSES[i], { maxDepth: 6, maxTurns: 1500, every: 4 });
      expect(r.errors, `${r.seed} ${r.heroClass}`).toEqual([]);
      expect(r.deepest).toBeGreaterThanOrEqual(2);
    }
  }, 120_000);

  it('same seed, same run (solo and every mode)', async () => {
    const a = runSoloCheck('P7-DET', 'rogue', { maxDepth: 3, maxTurns: 600, every: 50 });
    const b = runSoloCheck('P7-DET', 'rogue', { maxDepth: 3, maxTurns: 600, every: 50 });
    expect(a.hash).toBe(b.hash);
    for (const mode of ALL_MODES) {
      await breathe();
      const c = runModeCheck('P7-DET', mode, partyFor(1, 2), { maxTicks: 150 });
      const d = runModeCheck('P7-DET', mode, partyFor(1, 2), { maxTicks: 150 });
      expect(c.hash, mode).toBe(d.hash);
    }
  }, 120_000);
});

describe('phase 7 sweep: every game mode', () => {
  it('runs to an end with no invariant errors and survives a save round-trip', async () => {
    for (const mode of ALL_MODES) {
      await breathe();
      const r = runModeCheck('P7-M1', mode, partyFor(2, mode === 'coop' ? 3 : 2), { roundTripAt: 30, maxTicks: mode === 'coop' ? 500 : 1500 });
      expect(r.errors, mode).toEqual([]);
      expect(r.longestStall, mode).toBeLessThan(30);
      if (mode !== 'coop') expect(r.winner, `${mode} ends with a winner`).not.toBeUndefined();
    }
  }, 180_000);
});

describe('phase 7 regressions found by the sweep', () => {
  it('a quest keepsake keeps its story name through save and load', () => {
    let last: GameEngine | null = null;
    runBotGame('QA-1', 'mage', 'normal', { maxDepth: 25, maxTurns: 4000, policy: 'strong', onStep: (e) => (last = e) });
    const st = (last as unknown as GameEngine).exportState();
    const keepsake = st.hero.inventory.find((i) => i.questId);
    if (keepsake) {
      const re = GameEngine.fromState(JSON.parse(JSON.stringify(st))).exportState();
      expect(re.hero.inventory.find((i) => i.id === keepsake.id)?.name).toBe(keepsake.name);
    }
    // and directly: a quest item never takes the template name
    const st2 = JSON.parse(JSON.stringify(st));
    st2.hero.inventory.push({ ...st2.hero.inventory[0], id: 'qk', templateId: 'quest_keepsake', name: "Sluice Warden's Locket", questId: 'q1' });
    const re2 = GameEngine.fromState(st2).exportState();
    expect(re2.hero.inventory.find((i) => i.id === 'qk')?.name).toBe("Sluice Warden's Locket");
  }, 60_000);

  it('no floor generates two foes on one tile (champion pedestal vs a wanderer)', () => {
    for (let s = 0; s < 40; s++) {
      for (const depth of [1, 3, 6, 9, 12]) {
        let n = 0;
        const f = generateFloor(depth, 9173 * s + depth * 31 + 7, 'normal', () => `e_${n++}`);
        const errs = checkActors(f, f.enemies.map((e) => ({ id: e.id, x: e.x, y: e.y, hp: e.hp, maxHp: e.maxHp })), `${s}/${depth}`);
        expect(errs).toEqual([]);
      }
    }
  }, 60_000);

  it('a Relic Rush respawn never lands on a hero standing on the team start (QAM-2)', () => {
    const r = runModeCheck('QAM-2', 'relic_rush', partyFor(2, 4));
    expect(r.errors).toEqual([]);
  }, 60_000);

  it('combat at the edge of sight does not spam "cleared" / "initiated" pairs', () => {
    let pairs = 0;
    runCoopExpedition({
      seed: 'QAM-1',
      classes: partyFor(1, 3),
      humans: 0,
      targetDepth: 3,
      maxTicks: 700,
      onTick: (eng) => {
        const log = eng.state.log;
        for (let i = 1; i < log.length; i++) {
          if (/Tactical Combat initiated/.test(log[i].text) && /Threat cleared/.test(log[i - 1].text) && log[i].turn === log[i - 1].turn) pairs++;
        }
      },
    });
    expect(pairs).toBe(0);
  }, 60_000);
});

describe('phase 7 tile blending (no square edges)', () => {
  it('mist puffs fade to exactly zero on every border texel', () => {
    const n = 64;
    const a = mistAlpha(n);
    let max = 0;
    for (let i = 0; i < n; i++) max = Math.max(max, a[i], a[(n - 1) * n + i], a[i * n], a[i * n + n - 1]);
    expect(max).toBeLessThan(0.02);
    expect(a[(n / 2) * n + n / 2]).toBeGreaterThan(0.4);
  });

  it('shore strips feather at both ends and fade toward open liquid', () => {
    const a = shoreAlpha(16, 32);
    expect(a[0]).toBeLessThan(a[8] / 4); // strip end (first texel centre sits 3% in)
    expect(a[8]).toBeGreaterThan(0.8); // bank edge, middle of the strip
    expect(a[31 * 16 + 8]).toBeLessThan(0.02); // open liquid
  });

  it('the lightmap stores each tile light exactly and fills walls from lit neighbours', () => {
    const lm = createTileLightmap(3, 1);
    clearTileLightmap(lm);
    writeTileLight(lm, 0, new THREE.Color(1, 1, 1));
    writeTileLight(lm, 2, new THREE.Color(0.4, 0.45, 0.5));
    finishTileLightmap(lm);
    const [r0] = readTileLight(lm, 0);
    const [r1] = readTileLight(lm, 1);
    expect(r0).toBeCloseTo(1, 1);
    // the wall texel between them is the average, so a room edge doesn't fade to black
    expect(r1).toBeGreaterThan(0.6);
    expect(r1).toBeLessThan(0.8);
  });
});
