import { describe, expect, it } from 'vitest';
import { PARTICLE_CAP, ParticlePool } from '../src/render/particles';

describe('pooled particles (#2584 item 10)', () => {
  it('caps live particles per preset, however many bursts a fight throws', () => {
    for (const q of ['low', 'medium', 'high'] as const) {
      const pool = new ParticlePool(PARTICLE_CAP[q], 44);
      for (let i = 0; i < 200; i++) pool.burst(0, 0.5, 0, 0xff0000, 14);
      expect(pool.capacity).toBe(PARTICLE_CAP[q]);
      expect(pool.live).toBeLessThanOrEqual(PARTICLE_CAP[q] - 44);
      pool.dispose();
    }
    expect(PARTICLE_CAP).toEqual({ low: 150, medium: 400, high: 1000 });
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
});
