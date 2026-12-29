import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { EFFECTS, emitEffect, seededRandom, type EffectId } from '../src/render/effects';
import { ParticlePool } from '../src/render/particles';

describe('gameplay events use the effect registry (§9)', () => {
  it('every recipe emits a bounded, colour-overridable burst', () => {
    for (const id of Object.keys(EFFECTS) as EffectId[]) {
      const pool = new ParticlePool(400, 0);
      emitEffect(pool, id, { x: 1, z: 1, color: 0x123456, random: seededRandom(7) });
      expect(pool.live, id).toBeGreaterThan(0);
      expect(pool.live, id).toBeLessThanOrEqual(400);
    }
  });

  it('the renderer no longer has ad-hoc spray/wisp bursts', () => {
    const src = readFileSync(new URL('../src/render/scene.ts', import.meta.url), 'utf8');
    expect(src).not.toMatch(/this\.(spray|wisps)\(/);
    for (const id of ['bleed', 'heroDeath', 'deathFall', 'deathCrumble', 'deathCollapse', 'deathDissolve', 'impactSparks', 'trapSparks', 'chestGlint', 'pickupGlint']) {
      expect(src).toContain(`'${id}'`);
    }
  });
});
