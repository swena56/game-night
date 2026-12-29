import * as THREE from 'three';

/** How many splats lie on the floor at once; a new one takes the place of the oldest. */
export const MAX_SPLATS = 24;
const SIDES = 7;
const CORNERS = SIDES + 1; // the middle, then the rim
const LIFE = 6;
const PEAK = 0.55;
const HEIGHT = 0.018;

interface Splat {
  x: number;
  z: number;
  age: number;
}

/**
 * The stains hits leave on the floor. They all fade on their own, so each used to be a mesh with its own material: up
 * to 24 draws in a long fight. Here they are one mesh, and a splat's fade is the alpha of its corners.
 */
export class FloorSplats {
  readonly mesh: THREE.Mesh;
  private readonly slots: (Splat | null)[] = Array.from({ length: MAX_SPLATS }, () => null);
  private readonly position = new THREE.BufferAttribute(new Float32Array(MAX_SPLATS * CORNERS * 3), 3);
  private readonly color = new THREE.BufferAttribute(new Float32Array(MAX_SPLATS * CORNERS * 4), 4);
  private readonly tint = new THREE.Color();
  private warm = false;

  constructor() {
    const index: number[] = [];
    for (let s = 0; s < MAX_SPLATS; s++) {
      const middle = s * CORNERS;
      for (let i = 0; i < SIDES; i++) index.push(middle, middle + 1 + i, middle + 1 + ((i + 1) % SIDES));
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setIndex(index);
    geometry.setAttribute('position', this.position.setUsage(THREE.DynamicDrawUsage));
    geometry.setAttribute('color', this.color.setUsage(THREE.DynamicDrawUsage));
    const material = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false });
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.name = 'floorSplats';
    this.mesh.frustumCulled = false; // its corners move, and it is one small draw
    // drawn empty once, so its shader is ready before the first hit
    this.mesh.onAfterRender = () => {
      this.warm = true;
    };
  }

  get count(): number {
    return this.slots.reduce((n, s) => n + (s ? 1 : 0), 0);
  }

  add(x: number, z: number, hex: number, random: () => number = Math.random): void {
    let slot = this.slots.indexOf(null);
    if (slot < 0) slot = this.slots.reduce((oldest, s, i) => (s!.age > this.slots[oldest]!.age ? i : oldest), 0);
    const radius = 0.16 + random() * 0.14;
    const cx = x + (random() - 0.5) * 0.3;
    const cz = z + (random() - 0.5) * 0.3;
    this.slots[slot] = { x: cx, z: cz, age: 0 };
    this.tint.setHex(hex);
    for (let c = 0; c < CORNERS; c++) {
      const a = ((c - 1) / SIDES) * Math.PI * 2;
      const r = c === 0 ? 0 : radius;
      this.position.setXYZ(slot * CORNERS + c, cx + Math.cos(a) * r, HEIGHT, cz - Math.sin(a) * r);
      this.color.setXYZW(slot * CORNERS + c, this.tint.r, this.tint.g, this.tint.b, PEAK);
    }
    this.position.needsUpdate = true;
    this.color.needsUpdate = true;
    this.mesh.visible = true;
  }

  /** Fade by `dt` seconds, and drop the ones whose tile `seen` no longer shows. */
  update(dt: number, seen: (x: number, z: number) => boolean): void {
    if (!this.mesh.visible) return;
    this.slots.forEach((s, slot) => {
      if (!s) return;
      s.age += dt;
      const gone = s.age >= LIFE || !seen(Math.round(s.x), Math.round(s.z));
      if (gone) this.slots[slot] = null;
      const alpha = gone ? 0 : PEAK * (1 - s.age / LIFE);
      for (let c = 0; c < CORNERS; c++) this.color.setW(slot * CORNERS + c, alpha);
    });
    this.color.needsUpdate = true;
    this.mesh.visible = !this.warm || this.slots.some(Boolean);
  }

  clear(): void {
    this.slots.fill(null);
    this.mesh.visible = !this.warm;
    for (let i = 0; i < this.color.count; i++) this.color.setW(i, 0);
    this.color.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}
