import * as THREE from 'three';

/**
 * Rings on the water: a fixed set of expanding wave packets the water shader adds to its surface, so a footstep, a
 * falling body and a drip all bend the same reflections the ambient ripples do. Nothing is allocated after
 * construction and there are no ring meshes. Callers decide what may be seen; the shader's sight field does the rest.
 */
export const MAX_DISTURBANCES = 16;

export interface DisturbanceUniforms {
  /** x, z, age 0..1, strength */
  uWaterRings: { value: THREE.Vector4[] };
  /** heading x, z (length 0..1: how strongly the ring leans that way), final radius, unused */
  uWaterRingDirs: { value: THREE.Vector4[] };
  uWaterRingCount: { value: number };
}

export class WaterDisturbances {
  readonly uniforms: DisturbanceUniforms = {
    uWaterRings: { value: Array.from({ length: MAX_DISTURBANCES }, () => new THREE.Vector4()) },
    uWaterRingDirs: { value: Array.from({ length: MAX_DISTURBANCES }, () => new THREE.Vector4()) },
    uWaterRingCount: { value: 0 },
  };
  private readonly life = new Float32Array(MAX_DISTURBANCES);

  get count(): number {
    return this.uniforms.uWaterRingCount.value;
  }

  /** `strength` 0.1 a drip, 0.4 a footstep, 1 a heavy body. When full, the ring nearest its end makes way. */
  add(x: number, z: number, strength: number, dirX = 0, dirZ = 0): void {
    if (!(strength > 0) || !Number.isFinite(x + z)) return;
    const s = Math.min(1.4, strength);
    const rings = this.uniforms.uWaterRings.value;
    let slot = this.count;
    if (slot >= MAX_DISTURBANCES) {
      slot = 0;
      for (let i = 1; i < MAX_DISTURBANCES; i++) if (rings[i].w * (1 - rings[i].z) < rings[slot].w * (1 - rings[slot].z)) slot = i;
    } else this.uniforms.uWaterRingCount.value++;
    rings[slot].set(x, z, 0, s);
    const l = Math.hypot(dirX, dirZ);
    const lean = l > 1e-4 ? 0.8 / l : 0;
    this.uniforms.uWaterRingDirs.value[slot].set(dirX * lean, dirZ * lean, 0.3 + s * 1.05, 0);
    this.life[slot] = 1.1 + s * 1.3;
  }

  step(dt: number): void {
    const rings = this.uniforms.uWaterRings.value, dirs = this.uniforms.uWaterRingDirs.value;
    for (let i = 0; i < this.count; i++) {
      rings[i].z += dt / this.life[i];
      if (rings[i].z < 1) continue;
      // spent (its height has already faded to nothing): the last ring takes its place
      const last = --this.uniforms.uWaterRingCount.value;
      rings[i].copy(rings[last]);
      dirs[i].copy(dirs[last]);
      this.life[i] = this.life[last];
      i--;
    }
  }

  /** Drop rings the viewer may no longer see. */
  keep(test: (x: number, z: number) => boolean): void {
    const rings = this.uniforms.uWaterRings.value;
    for (let i = 0; i < this.count; i++) if (!test(rings[i].x, rings[i].y)) rings[i].z = 1;
    this.step(0);
  }

  clear(): void {
    this.uniforms.uWaterRingCount.value = 0;
  }
}
