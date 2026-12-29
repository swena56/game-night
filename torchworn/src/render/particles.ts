import * as THREE from 'three';

/**
 * One pooled particle system (#2584 item 10): every burst, spark, drip, trail dot, ember and region mote is a point in
 * a single THREE.Points draw, with a hard cap per graphics preset (Low 150, Medium 400, High 1000). Bursts take the
 * oldest slot when the pool is full, so an 8-enemy fight costs the same frame time as a skirmish. The first
 * `staticCount` slots are reserved for persistent motes that the scene positions each frame.
 */
export interface ParticleMotion {
  /** Maximum opacity; zero-opacity particles are not emitted. */
  opacity?: number;
  /** Lateral oscillation in world units per second. */
  turbulence?: number;
  /** Expanding particles suit smoke; the default shrinks like an ember. */
  sizeCurve?: 'shrink' | 'expand';
  /** Screen-space silhouette, still rendered in the same batched draw. */
  shape?: 'soft' | 'shard' | 'spark' | 'drop' | 'chip' | 'splinter';
}

export class ParticlePool {
  readonly points: THREE.Points;
  readonly material: THREE.ShaderMaterial;
  private geo = new THREE.BufferGeometry();
  private cap = 0;
  private staticCount = 0;
  private next = 0;
  private pos!: Float32Array;
  private col!: Float32Array;
  private size!: Float32Array;
  private alpha!: Float32Array;
  private vel!: Float32Array;
  private age!: Float32Array;
  private life!: Float32Array;
  private grav!: Float32Array;
  private baseSize!: Float32Array;
  private baseAlpha!: Float32Array;
  private turbulence!: Float32Array;
  private expanding!: Uint8Array;
  private shape!: Float32Array;
  private tmp = new THREE.Color();

  constructor(cap: number, staticCount: number) {
    this.material = new THREE.ShaderMaterial({
      uniforms: { uScale: { value: 40 } },
      vertexShader: `
        attribute float size;
        attribute float alpha;
        attribute float shape;
        attribute vec3 color;
        uniform float uScale;
        varying vec3 vColor;
        varying float vAlpha;
        varying float vShape;
        void main() {
          vShape = shape;
          vColor = color;
          vAlpha = alpha;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = alpha > 0.0 ? max(1.0, size * uScale) : 0.0;
        }`,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        varying float vShape;
        void main() {
          if (vAlpha <= 0.0) discard;
          // A radial falloff avoids square borders around ambient motes and embers.
          vec2 d = abs(gl_PointCoord - 0.5) * 2.0;
          float radius = length(d);
          float a = 1.0 - smoothstep(0.15, 1.0, radius);
          if (vShape > 0.5 && vShape < 1.5) {
            // Faceted diamond, for crystalline chips.
            a = 1.0 - smoothstep(0.72, 1.0, d.x * 1.25 + d.y * 0.8);
          } else if (vShape > 1.5 && vShape < 2.5) {
            // Fine cross-shaped glint rather than a round flash.
            float crossShape = min(max(d.x * 2.8, d.y), max(d.y * 2.8, d.x));
            a = 1.0 - smoothstep(0.45, 1.0, crossShape);
          } else if (vShape > 2.5 && vShape < 3.5) {
            // Narrow droplets read differently from smoke at small scales.
            a = 1.0 - smoothstep(0.5, 1.0, length(vec2(d.x * 1.6, d.y * 0.8)));
          }
          else if (vShape > 3.5 && vShape < 4.5) {
            // Broad, uneven stone chip.
            a = 1.0 - smoothstep(0.75, 0.95, max(d.x * 0.9, d.y * 1.1));
          } else if (vShape > 4.5) {
            // Long, thin wood splinter.
            a = 1.0 - smoothstep(0.65, 0.95, max(d.x * 3.0, d.y));
          }
          float core = 1.0 - smoothstep(0.0, 0.42, radius);
          gl_FragColor = vec4(mix(vColor, vec3(1.0), core * 0.2), a * vAlpha);
        }`,
      transparent: true,
      depthWrite: false,
    });
    this.points = new THREE.Points(this.geo, this.material);
    this.points.frustumCulled = false;
    this.points.renderOrder = 4;
    this.resize(cap, staticCount);
  }

  get capacity(): number {
    return this.cap;
  }

  /** Live (visible) particles, for the perf panel and tests. */
  get live(): number {
    let n = 0;
    for (let i = 0; i < this.cap; i++) if (this.alpha[i] > 0) n++;
    return n;
  }

  resize(cap: number, staticCount: number): void {
    // Release old GPU buffers when changing quality; the geometry object stays attached to Points.
    this.geo.dispose();
    this.cap = Math.max(staticCount + 8, cap);
    this.staticCount = staticCount;
    this.next = staticCount;
    this.pos = new Float32Array(this.cap * 3);
    this.col = new Float32Array(this.cap * 3);
    this.size = new Float32Array(this.cap);
    this.alpha = new Float32Array(this.cap);
    this.vel = new Float32Array(this.cap * 3);
    this.age = new Float32Array(this.cap);
    this.life = new Float32Array(this.cap);
    this.grav = new Float32Array(this.cap);
    this.baseSize = new Float32Array(this.cap);
    this.baseAlpha = new Float32Array(this.cap);
    this.turbulence = new Float32Array(this.cap);
    this.expanding = new Uint8Array(this.cap);
    this.shape = new Float32Array(this.cap);
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('size', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('alpha', new THREE.BufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('shape', new THREE.BufferAttribute(this.shape, 1).setUsage(THREE.DynamicDrawUsage));
  }

  /** A moving particle: velocity, gravity, life in seconds; it shrinks and fades out over its life. */
  emit(x: number, y: number, z: number, vx: number, vy: number, vz: number, color: number, size: number, life: number, gravity = 7.5, motion?: ParticleMotion): void {
    const opacity = Math.max(0, Math.min(1, motion?.opacity ?? 1));
    if (opacity <= 0 || life <= 0 || size <= 0) return;
    const i = this.next;
    this.next = this.next + 1 >= this.cap ? this.staticCount : this.next + 1;
    this.pos[i * 3] = x;
    this.pos[i * 3 + 1] = y;
    this.pos[i * 3 + 2] = z;
    this.vel[i * 3] = vx;
    this.vel[i * 3 + 1] = vy;
    this.vel[i * 3 + 2] = vz;
    this.tmp.setHex(color);
    this.col[i * 3] = this.tmp.r;
    this.col[i * 3 + 1] = this.tmp.g;
    this.col[i * 3 + 2] = this.tmp.b;
    this.baseSize[i] = size;
    this.size[i] = size;
    this.alpha[i] = opacity;
    this.baseAlpha[i] = opacity;
    this.turbulence[i] = motion?.turbulence ?? 0;
    this.expanding[i] = motion?.sizeCurve === 'expand' ? 1 : 0;
    this.shape[i] = motion?.shape === 'shard' ? 1 : motion?.shape === 'spark' ? 2 : motion?.shape === 'drop' ? 3 : motion?.shape === 'chip' ? 4 : motion?.shape === 'splinter' ? 5 : 0;
    this.age[i] = 0;
    this.life[i] = life;
    this.grav[i] = gravity;
  }

  /** The old box-debris burst: count chips flung up and out from a point. */
  burst(x: number, y: number, z: number, color: number, count: number): void {
    for (let k = 0; k < count; k++) {
      this.emit(x, y, z, (Math.random() - 0.5) * 3.2, 1.6 + Math.random() * 2.2, (Math.random() - 0.5) * 3.2, color, 0.09, 0.45 + Math.random() * 0.25);
    }
  }

  /** Place (or hide, with alpha 0) one of the reserved persistent slots. */
  setStatic(slot: number, x: number, y: number, z: number, color: number, size: number, alpha: number): void {
    if (slot < 0 || slot >= this.staticCount) return;
    this.pos[slot * 3] = x;
    this.pos[slot * 3 + 1] = y;
    this.pos[slot * 3 + 2] = z;
    this.tmp.setHex(color);
    this.col[slot * 3] = this.tmp.r;
    this.col[slot * 3 + 1] = this.tmp.g;
    this.col[slot * 3 + 2] = this.tmp.b;
    this.size[slot] = size;
    this.alpha[slot] = alpha;
  }

  update(dt: number, pixelsPerUnit: number, visibleFloor?: { width: number; height: number; tiles: readonly { visible: boolean }[] }): void {
    for (let i = this.staticCount; i < this.cap; i++) {
      if (this.alpha[i] <= 0) continue;
      this.age[i] += dt;
      if (this.age[i] >= this.life[i]) {
        this.alpha[i] = 0;
        continue;
      }
      const drift = this.turbulence[i];
      this.pos[i * 3] += (this.vel[i * 3] + (drift ? Math.sin(this.age[i] * 3.1 + i * 1.7) * drift : 0)) * dt;
      this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt - 0.5 * this.grav[i] * dt * dt;
      this.vel[i * 3 + 1] -= this.grav[i] * dt;
      this.pos[i * 3 + 2] += (this.vel[i * 3 + 2] + (drift ? Math.cos(this.age[i] * 2.3 + i * 2.1) * drift : 0)) * dt;
      if (visibleFloor) {
        const x = Math.round(this.pos[i * 3]), z = Math.round(this.pos[i * 3 + 2]);
        if (x < 0 || z < 0 || x >= visibleFloor.width || z >= visibleFloor.height || !visibleFloor.tiles[z * visibleFloor.width + x]?.visible) {
          this.alpha[i] = 0;
          continue;
        }
      }
      const k = 1 - this.age[i] / this.life[i];
      this.size[i] = this.baseSize[i] * (this.expanding[i] ? 0.65 + (1 - k) * 1.1 : k);
      this.alpha[i] = this.baseAlpha[i] * Math.min(1, k * 1.6);
    }
    for (const name of ['position', 'color', 'size', 'alpha', 'shape']) (this.geo.getAttribute(name) as THREE.BufferAttribute).needsUpdate = true;
    this.material.uniforms.uScale.value = pixelsPerUnit;
  }

  /** Remove hidden particles immediately, including persistent motes, before any out-of-band render. */
  cullInvisible(floor: { width: number; height: number; tiles: readonly { visible: boolean }[] }): void {
    let changed = false;
    for (let i = 0; i < this.cap; i++) {
      if (this.alpha[i] <= 0) continue;
      const x = Math.round(this.pos[i * 3]), z = Math.round(this.pos[i * 3 + 2]);
      if (x < 0 || z < 0 || x >= floor.width || z >= floor.height || !floor.tiles[z * floor.width + x]?.visible) {
        this.alpha[i] = 0;
        changed = true;
      }
    }
    if (changed) (this.geo.getAttribute('alpha') as THREE.BufferAttribute).needsUpdate = true;
  }

  clear(all = false): void {
    this.alpha.fill(0, all ? 0 : this.staticCount);
    (this.geo.getAttribute('alpha') as THREE.BufferAttribute).needsUpdate = true;
  }

  dispose(): void {
    this.geo.dispose();
    this.material.dispose();
  }
}

/** Per-preset caps from the report. */
export const PARTICLE_CAP = { low: 150, medium: 400, high: 1000, ultra: 1400 } as const;

/** Scaled ambient volumetric dust mote & volcanic ash ember budgets per quality preset. */
export function ambientMoteBudget(
  quality: 'low' | 'medium' | 'high' | 'ultra',
  isMobile: boolean,
): { dustMotes: number; ashEmbers: number } {
  if (quality === 'low') return { dustMotes: 0, ashEmbers: 0 };
  const baseDust = quality === 'ultra' ? 30 : quality === 'high' ? 24 : 12;
  const baseAsh = quality === 'ultra' ? 34 : quality === 'high' ? 28 : 14;
  return {
    dustMotes: isMobile ? Math.floor(baseDust * 0.5) : baseDust,
    ashEmbers: isMobile ? Math.floor(baseAsh * 0.5) : baseAsh,
  };
}
