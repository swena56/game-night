import { describe, expect, it } from 'vitest';
import { BufferAttribute } from 'three';
import { PARTICLE_CAP, ParticlePool } from '../src/render/particles';

describe('pooled particles (#2584 item 10)', () => {
  it('caps live particles per preset, however many bursts a fight throws', () => {
    for (const q of ['low', 'medium', 'high', 'ultra'] as const) {
      const pool = new ParticlePool(PARTICLE_CAP[q], 44);
      for (let i = 0; i < 200; i++) pool.burst(0, 0.5, 0, 0xff0000, 14);
      expect(pool.capacity).toBe(PARTICLE_CAP[q]);
      expect(pool.live).toBeLessThanOrEqual(PARTICLE_CAP[q] - 44);
      pool.dispose();
    }
    expect(PARTICLE_CAP).toEqual({ low: 150, medium: 400, high: 1000, ultra: 1400 });
  });

  it('particles age out, and bursts never overwrite the reserved mote slots', () => {
    const pool = new ParticlePool(150, 44);
    pool.setStatic(3, 1, 1, 1, 0xffffff, 0.05, 0.7);
    for (let i = 0; i < 50; i++) pool.burst(0, 0, 0, 0xff0000, 10);
    expect(pool.live).toBe(150 - 44 + 1);
    for (let t = 0; t < 30; t++) pool.update(1 / 30, 40);
    expect(pool.live).toBe(1); // only the static ember is left
    pool.dispose();
  });

  it('immediately culls hidden static and moving particles and invalidates the GPU alpha buffer', () => {
    const pool = new ParticlePool(16, 2);
    pool.setStatic(0, 0, 0, 0, 0xffffff, 0.1, 1);
    pool.setStatic(1, 1, 0, 0, 0xffffff, 0.1, 1);
    pool.emit(1, 0, 0, 0, 0, 0, 0xffffff, 0.1, 1, 0);
    const alpha = pool.points.geometry.getAttribute('alpha') as BufferAttribute;
    const version = alpha.version;
    pool.cullInvisible({ width: 2, height: 1, tiles: [{ visible: true }, { visible: false }] });
    expect(pool.live).toBe(1);
    expect(alpha.version).toBeGreaterThan(version);
    pool.clear(true);
    expect(pool.live).toBe(0);
    pool.dispose();
  });

  it('integrates gravity consistently at different frame rates', () => {
    const coarse = new ParticlePool(16, 0);
    const fine = new ParticlePool(16, 0);
    for (const pool of [coarse, fine]) pool.emit(0, 2, 0, 1, 3, 0, 0xffffff, 0.1, 2, 4);
    coarse.update(0.5, 40);
    for (let i = 0; i < 10; i++) fine.update(0.05, 40);
    const coarseY = coarse.points.geometry.getAttribute('position').getY(0);
    const fineY = fine.points.geometry.getAttribute('position').getY(0);
    expect(coarseY).toBeCloseTo(3, 5);
    expect(fineY).toBeCloseTo(coarseY, 5);
    coarse.dispose();
    fine.dispose();
  });
});
