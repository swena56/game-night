import { describe, expect, it, vi } from 'vitest';
import { computeHitStopSec, planAttackPresentation } from '../src/render/combatPresentation';
import { VisualImpactQueue } from '../src/render/visualImpactQueue';
import { createFlightRibbonMesh, enchantTrailColor } from '../src/render/projectileFx';
import { deathProfile, deathStyle } from '../src/render/combatAnim';
import { computeTileWetness } from '../src/render/tileBlend';
import { ambientMoteBudget } from '../src/render/particles';
import { createHeroModel, deriveHeroGearFlags } from '../src/render/models';
import { tileMark } from '../src/render/decals';
import { composeLean } from '../src/render/cameraComposition';
import { buildRegressionMatrix, REGRESSION_BIOMES, REGRESSION_WEAPONS, VisualRegressionHarness } from '../src/render/visualRegression';
import { ContextRecoveryBanner, isMobileGpu } from '../src/render/mobileGpu';

describe('Section 7 Render & Presentation (#61–#70)', () => {
  describe('#61 Authoritative hit-stop & impact spark sync', () => {
    it('plans 40-60ms hit-stop for heavy crits and 0ms for misses, reduced motion, or high speed', () => {
      const critLow = computeHitStopSec({ hit: true, crit: true, damage: 5, maxHp: 100, speed: 1, reducedMotion: false });
      const critHigh = computeHitStopSec({ hit: true, crit: true, damage: 100, maxHp: 100, speed: 1, reducedMotion: false });
      expect(critLow).toBeGreaterThanOrEqual(0.04);
      expect(critHigh).toBeLessThanOrEqual(0.06);
      expect(critHigh).toBeGreaterThan(critLow);

      expect(computeHitStopSec({ hit: false, crit: true, damage: 50, maxHp: 100, speed: 1, reducedMotion: false })).toBe(0);
      expect(computeHitStopSec({ hit: true, crit: true, damage: 50, maxHp: 100, speed: 1, reducedMotion: true })).toBe(0);
      expect(computeHitStopSec({ hit: true, crit: true, damage: 50, maxHp: 100, speed: 3, reducedMotion: false })).toBe(0);

      const plan = planAttackPresentation(
        { hit: true, crit: true, damage: 30 },
        { move: 'arc', ranged: false, speed: 1, reducedMotion: false, defenderIsHero: false, shielded: false, projectileDuration: 0.22, maxHp: 60 },
      );
      expect(plan.outcome).toBe('crit');
      expect(plan.hitStopSec).toBe(0.05);
    });

    it('VisualImpactQueue flushes actor cues safely without delaying turn input', () => {
      const q = new VisualImpactQueue();
      const fired: string[] = [];
      q.enqueue(0.1, 'e1', () => fired.push('e1_a'));
      q.enqueue(0.2, 'e1', () => fired.push('e1_b'));
      q.enqueue(0.2, 'e2', () => fired.push('e2'));
      expect(q.hasPending()).toBe(true);
      q.flushActor('e1');
      expect(fired).toEqual(['e1_a', 'e1_b']);
      expect(q.length).toBe(1);
      q.advance(0.25);
      expect(fired).toEqual(['e1_a', 'e1_b', 'e2']);
      expect(q.hasPending()).toBe(false);
    });
  });

  describe('#62 Weapon-trail ribbons & swing arcs', () => {
    it('colors melee and arrow ribbons by elemental enchantments', () => {
      expect(enchantTrailColor('blazing')).toBe(0xf97316);
      expect(enchantTrailColor('chilling')).toBe(0x67e8f9);
      expect(enchantTrailColor('shocking')).toBe(0xfef08a);
      expect(enchantTrailColor('venomous')).toBe(0x84cc16);
      expect(enchantTrailColor('vampiric')).toBe(0xe11d48);
      expect(enchantTrailColor(undefined, true, false)).toBe(0xf2c46d);
      expect(enchantTrailColor(undefined, false, true)).toBe(0xa8796c);
    });

    it('builds a tapered flight ribbon mesh with vertex colors and additive blending', () => {
      const mesh = createFlightRibbonMesh(0xf97316, 0.72, 0.075, 0.55);
      expect(mesh.geometry.getAttribute('position')).toBeDefined();
      expect(mesh.geometry.getAttribute('color')).toBeDefined();
      const mat = mesh.material as { transparent: boolean; depthWrite: boolean; opacity: number };
      expect(mat.transparent).toBe(true);
      expect(mat.depthWrite).toBe(false);
      expect(mat.opacity).toBeCloseTo(0.55);
      mesh.geometry.dispose();
    });
  });

  describe('#63 Creature-specific death collapse & dissolve', () => {
    it('assigns bone-scatter, spark-short, and shadow-wisp profiles cleanly', () => {
      expect(deathProfile('skeleton')).toEqual({ style: 'crumble', particleKind: 'bone_scatter' });
      expect(deathProfile('spark_automaton')).toEqual({ style: 'crumble', particleKind: 'spark_short' });
      expect(deathProfile('ironclad_colossus')).toEqual({ style: 'crumble', particleKind: 'spark_short' });
      expect(deathProfile('shadow_stalker')).toEqual({ style: 'dissolve', particleKind: 'shadow_wisp' });
      expect(deathStyle('wraith')).toBe('dissolve');
      expect(deathStyle('gnoll')).toBe('topple');
    });
  });

  describe('#64 Dynamic puddles & wet-surface sheen', () => {
    it('increases wetness on tiles adjacent to water and during Cisterns drips', () => {
      const WATER = 5;
      const FLOOR = 1;
      const tiles = Array.from({ length: 25 }, () => ({ type: FLOOR, visible: true }));
      tiles[2 * 5 + 2] = { type: WATER, visible: true };
      const prisonFloor = { width: 5, height: 5, region: 'prison', tiles };
      const cisternsFloor = { width: 5, height: 5, region: 'sewers', tiles };

      expect(computeTileWetness(prisonFloor, WATER, 2, 2)).toBe(0); // water itself
      expect(computeTileWetness(prisonFloor, WATER, 2, 1)).toBeCloseTo(0.72); // 4-neighbor
      expect(computeTileWetness(prisonFloor, WATER, 1, 1)).toBeCloseTo(0.36); // diagonal
      expect(computeTileWetness(prisonFloor, WATER, 0, 0)).toBe(0); // dry far tile
      expect(computeTileWetness(cisternsFloor, WATER, 0, 0)).toBeCloseTo(0.22); // Cisterns dampness
      expect(computeTileWetness(cisternsFloor, WATER, 0, 0, 0.35)).toBeCloseTo(0.57); // Cisterns + drip
    });
  });

  describe('#65 Volumetric dust motes & ember drift', () => {
    it('scales mote and ash budgets by graphics quality and mobile GPU', () => {
      expect(ambientMoteBudget('low', false)).toEqual({ dustMotes: 0, ashEmbers: 0 });
      expect(ambientMoteBudget('medium', false)).toEqual({ dustMotes: 12, ashEmbers: 14 });
      expect(ambientMoteBudget('high', false)).toEqual({ dustMotes: 24, ashEmbers: 28 });
      expect(ambientMoteBudget('high', true)).toEqual({ dustMotes: 12, ashEmbers: 14 });
    });
  });

  describe('#66 Visible equipped gear on hero 3D models', () => {
    it('derives and attaches shield, helm, cloak, and off-hand lantern on hero models', () => {
      const flags = deriveHeroGearFlags({
        heroClass: 'cleric',
        equipment: {
          weapon: { id: 'w1', templateId: 'round_shield', name: 'Round Shield', category: 'weapon', tier: 2, level: 1, identified: true, cursed: false, cursedKnown: true, stackable: false, value: 50, color: '#aaa', description: 'Shield', quantity: 1 },
          armor: { id: 'a1', templateId: 'plate', name: 'Plate', category: 'armor', tier: 4, level: 2, identified: true, cursed: false, cursedKnown: true, stackable: false, value: 120, color: '#aaa', description: 'Plate', quantity: 1 },
          ring: null,
        },
        torchState: 'bright',
      });
      expect(flags).toEqual({
        hasShield: true,
        hasHelm: true,
        hasCloak: true,
        hasLantern: true,
        lanternLit: true,
        shieldTier: 4,
      });

      const vis = createHeroModel('cleric', undefined, 0x38bdf8, flags);
      expect(vis.shieldPivot).toBeDefined();
      expect(vis.root.getObjectByName('equippedHelm')).toBeDefined();
      expect(vis.root.getObjectByName('equippedCloak')).toBeDefined();
      expect(vis.root.getObjectByName('offhandLantern')).toBeDefined();
    });
  });

  describe('#67 Telegraphed hazard tile decals', () => {
    it('creates hazard_cracked and hazard_rune tile marks cleanly in headless mode', () => {
      const cracked = tileMark('hazard_cracked', 0xd9472e, 0.94, 0.9);
      const rune = tileMark('hazard_rune', 0xc58a3a, 0.86, 0.78);
      expect(cracked.geometry).toBeDefined();
      expect(rune.geometry).toBeDefined();
      cracked.geometry.dispose();
      rune.geometry.dispose();
    });
  });

  describe('#68 Smooth camera framing & doorway peek', () => {
    it('gently shifts framing toward open doorways and ranged targets within maxLean', () => {
      const FLOOR = 1;
      const WALL = 0;
      const DOOR_OPEN = 3;
      const tiles = Array.from({ length: 81 }, () => ({ type: FLOOR, visible: true }));
      // Open doorway at (5, 3) relative to hero at (4, 4)
      tiles[3 * 9 + 5] = { type: DOOR_OPEN, visible: true };
      const floor = { width: 9, height: 9, tiles };

      const doorLean = composeLean({
        hero: { x: 4, y: 4 },
        floor,
        foes: [],
        maxLean: 1.5,
        solid: new Set([WALL]),
        doorTypes: new Set([DOOR_OPEN]),
      });
      expect(doorLean.x).toBeGreaterThan(0);
      expect(doorLean.z).toBeLessThan(0);
      expect(Math.hypot(doorLean.x, doorLean.z)).toBeLessThanOrEqual(1.5);

      const rangedLean = composeLean({
        hero: { x: 4, y: 4 },
        floor,
        foes: [],
        maxLean: 1.5,
        solid: new Set([WALL]),
        rangedTarget: { x: 8, y: 4 },
      });
      expect(rangedLean.x).toBeGreaterThan(0.5);
      expect(rangedLean.z).toBe(0);
    });
  });

  describe('#69 Automated visual regression screenshot harness', () => {
    it('builds deterministic biome x weapon matrix and captures before/after pairs', () => {
      const matrix = buildRegressionMatrix();
      expect(matrix.length).toBe(REGRESSION_BIOMES.length * REGRESSION_WEAPONS.length);
      expect(matrix[0].biome).toBe('prison');
      expect(matrix[0].weapon).toBe('sword');

      const harness = new VisualRegressionHarness();
      let phase = 'before';
      const pairs = harness.runAll(matrix.slice(0, 3), {
        loadScene: () => { phase = 'before'; },
        triggerCombatFrame: () => { phase = 'after'; },
        capturePng: (label) => `data:image/png;base64,${label}:${phase}`,
      });
      expect(pairs.length).toBe(3);
      expect(pairs.every((p) => !p.identical)).toBe(true);
      expect(harness.formatReport()).toContain('3 scenarios captured (3 changed after combat frame)');
    });
  });

  describe('#70 Context-loss & mobile GPU recovery banner', () => {
    it('tracks recovery banner visibility without mutating game state and detects mobile GPUs', () => {
      expect(isMobileGpu({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)', maxTouchPoints: 5 })).toBe(true);
      expect(isMobileGpu({ userAgent: 'Mozilla/5.0 (X11; Linux x86_64)', maxTouchPoints: 0 })).toBe(false);

      const banner = new ContextRecoveryBanner();
      expect(banner.isVisible).toBe(false);
      banner.show('Restoring dungeon view…');
      expect(banner.isVisible).toBe(true);
      banner.hide();
      expect(banner.isVisible).toBe(false);
      banner.dispose();
    });

    it('creates and removes DOM overlay when document is present', () => {
      const fakeBody = {
        children: [] as unknown[],
        appendChild: vi.fn((el: unknown) => fakeBody.children.push(el)),
        removeChild: vi.fn((el: unknown) => {
          fakeBody.children = fakeBody.children.filter((c) => c !== el);
        }),
      };
      const fakeEl = {
        style: { cssText: '' },
        textContent: '',
        parentNode: null as unknown,
        setAttribute: vi.fn(),
      };
      const fakeDoc = {
        body: fakeBody,
        createElement: vi.fn(() => {
          fakeBody.appendChild = vi.fn((el: typeof fakeEl) => {
            el.parentNode = fakeBody;
            fakeBody.children.push(el);
          });
          return fakeEl;
        }),
      };
      vi.stubGlobal('document', fakeDoc);
      try {
        const banner = new ContextRecoveryBanner();
        banner.show('Restoring dungeon view…');
        expect(fakeEl.textContent).toBe('Restoring dungeon view…');
        expect(fakeBody.children.length).toBe(1);
        banner.hide();
        expect(fakeBody.children.length).toBe(0);
        banner.dispose();
      } finally {
        vi.unstubAllGlobals();
      }
    });
  });
});
