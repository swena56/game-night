import { describe, expect, it } from 'vitest';
import { EFFECTS, emitEffect, seededRandom } from '../src/render/effects';
import { ParticlePool } from '../src/render/particles';

describe('shared cosmetic effects', () => {
  it('replays a recipe with the same seeded particle positions', () => {
    const a = new ParticlePool(100, 0), b = new ParticlePool(100, 0);
    emitEffect(a, 'fire', { x: 1, z: 2, random: seededRandom(42) });
    emitEffect(b, 'fire', { x: 1, z: 2, random: seededRandom(42) });
    expect(a.live).toBe(EFFECTS.fire.layers.reduce((n, l) => n + l.count, 0));
    expect(Array.from(a.points.geometry.getAttribute('position').array)).toEqual(Array.from(b.points.geometry.getAttribute('position').array));
    a.dispose(); b.dispose();
  });
  it('applies preview motion and lifetime controls to shared recipes', () => {
    const pool = new ParticlePool(32, 0);
    emitEffect(pool, 'frost', { x: 0, z: 0, speedMultiplier: 0, gravityMultiplier: 0, lifeMultiplier: 0.5, random: seededRandom(10) });
    const positions = pool.points.geometry.getAttribute('position');
    const x = positions.getX(0), y = positions.getY(0), z = positions.getZ(0);
    pool.update(0.1, 40);
    expect([positions.getX(0), positions.getY(0), positions.getZ(0)]).toEqual([x, y, z]);
    pool.update(1, 40);
    expect(pool.live).toBe(0);
    pool.dispose();
  });
  it('assigns distinct silhouettes in the shared particle batch', () => {
    const pool = new ParticlePool(64, 0);
    emitEffect(pool, 'frost', { x: 0, z: 0, random: seededRandom(5) });
    expect(pool.points.geometry.getAttribute('shape').getX(0)).toBe(1);
    emitEffect(pool, 'lightning', { x: 0, z: 0, random: seededRandom(5) });
    expect(pool.points.geometry.getAttribute('shape').getX(EFFECTS.frost.layers[0].count)).toBe(2);
    pool.dispose();
  });
  it('emits different silhouettes for stone, wood and crystal impacts', () => {
    const pool = new ParticlePool(64, 0);
    const shape = pool.points.geometry.getAttribute('shape');
    let offset = 0;
    for (const [effect, code] of [['stoneImpact', 4], ['woodImpact', 5], ['crystalImpact', 1]] as const) {
      emitEffect(pool, effect, { x: 0, z: 0, random: seededRandom(9) });
      expect(shape.getX(offset)).toBe(code);
      offset += EFFECTS[effect].layers[0].count;
    }
    pool.dispose();
  });
  it('expands and fades translucent smoke before cleanup', () => {
    const pool = new ParticlePool(16, 0);
    pool.emit(0, 0, 0, 0, 0, 0, 0x777777, 1, 1, 0, { opacity: 0.4, turbulence: 0.1, sizeCurve: 'expand' });
    pool.update(0.5, 40);
    expect(pool.points.geometry.getAttribute('size').getX(0)).toBeGreaterThan(1);
    expect(pool.points.geometry.getAttribute('alpha').getX(0)).toBeCloseTo(0.32);
    pool.update(0.5, 40);
    expect(pool.live).toBe(0);
    pool.dispose();
  });
  it('removes transient particles when their tile is hidden', () => {
    const pool = new ParticlePool(16, 0);
    pool.emit(0, 0, 0, 2, 0, 0, 0xffffff, 1, 2, 0);
    const floor = { width: 2, height: 1, tiles: [{ visible: true }, { visible: false }] };
    pool.update(0.1, 40, floor);
    expect(pool.live).toBe(1);
    pool.update(0.3, 40, floor);
    expect(pool.live).toBe(0);
    pool.dispose();
  });
  it('reuses the same particle buffers through repeated stress bursts', () => {
    const pool = new ParticlePool(150, 0);
    const positions = pool.points.geometry.getAttribute('position').array;
    for (let cycle = 0; cycle < 100; cycle++) {
      for (let i = 0; i < 50; i++) emitEffect(pool, 'fire', { x: 0, z: 0 });
      expect(pool.live).toBeLessThanOrEqual(pool.capacity);
      pool.update(2, 40);
      expect(pool.live).toBe(0);
    }
    expect(pool.points.geometry.getAttribute('position').array).toBe(positions);
    pool.dispose();
  });
  it('bounds stress emissions and expires every particle', () => {
    const pool = new ParticlePool(150, 0);
    for (let i = 0; i < 50; i++) emitEffect(pool, 'critical', { x: 0, z: 0 });
    expect(pool.live).toBeLessThanOrEqual(pool.capacity);
    pool.update(10, 40);
    expect(pool.live).toBe(0);
    pool.dispose();
  });
});
