import * as THREE from 'three';

/**
 * One pooled particle system (#2584 item 10): every burst, spark, drip, trail dot, ember and region mote is a point in
 * a single THREE.Points draw, with a hard cap per graphics preset (Low 150, Medium 400, High 1000). Bursts take the
 * oldest slot when the pool is full, so an 8-enemy fight costs the same frame time as a skirmish. The first
 * `staticCount` slots are reserved for persistent motes that the scene positions each frame.
 */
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
  private tmp = new THREE.Color();

  constructor(cap: number, staticCount: number) {
    this.material = new THREE.ShaderMaterial({
      uniforms: { uScale: { value: 40 } },
      vertexShader: `
        attribute float size;
        attribute float alpha;
        attribute vec3 color;
        uniform float uScale;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vColor = color;
          vAlpha = alpha;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = alpha > 0.0 ? max(1.0, size * uScale) : 0.0;
        }`,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          if (vAlpha <= 0.0) discard;
          // A radial falloff avoids square borders around ambient motes and embers.
          vec2 d = abs(gl_PointCoord - 0.5) * 2.0;
          float radius = length(d);
          float a = 1.0 - smoothstep(0.15, 1.0, radius);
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
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('size', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('alpha', new THREE.BufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage));
  }

  /** A moving particle: velocity, gravity, life in seconds; it shrinks and fades out over its life. */
  emit(x: number, y: number, z: number, vx: number, vy: number, vz: number, color: number, size: number, life: number, gravity = 7.5): void {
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
    this.alpha[i] = 1;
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

  update(dt: number, pixelsPerUnit: number): void {
    for (let i = this.staticCount; i < this.cap; i++) {
      if (this.alpha[i] <= 0) continue;
      this.age[i] += dt;
      if (this.age[i] >= this.life[i]) {
        this.alpha[i] = 0;
        continue;
      }
      this.pos[i * 3] += this.vel[i * 3] * dt;
      this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt - 0.5 * this.grav[i] * dt * dt;
      this.vel[i * 3 + 1] -= this.grav[i] * dt;
      this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      const k = 1 - this.age[i] / this.life[i];
      this.size[i] = this.baseSize[i] * k;
      this.alpha[i] = Math.min(1, k * 1.6);
    }
    for (const name of ['position', 'color', 'size', 'alpha']) (this.geo.getAttribute(name) as THREE.BufferAttribute).needsUpdate = true;
    this.material.uniforms.uScale.value = pixelsPerUnit;
  }

  clear(): void {
    this.alpha.fill(0, this.staticCount);
  }

  dispose(): void {
    this.geo.dispose();
    this.material.dispose();
  }
}

/** Per-preset caps from the report. */
export const PARTICLE_CAP = { low: 150, medium: 400, high: 1000 } as const;
