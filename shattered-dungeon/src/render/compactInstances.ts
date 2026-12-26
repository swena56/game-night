import * as THREE from 'three';

/** place() key of an instance that is not shown. */
export const SLOT_HIDDEN = -1;

/**
 * Whole-floor instanced meshes (walls, capstones, pillars, floor slabs, water, lava) hold one instance per tile of
 * that kind on the floor. Tiles the viewer has not explored are hidden by a degenerate matrix (scaled to nothing, or
 * parked below the floor), and the GPU still ran the vertex shader on every one of them, as it did for instances far
 * outside the camera's view. On a fully built floor that was ~200k triangles a frame, mostly bevelled capstones.
 *
 * CompactInstancedMesh keeps the game's view of the mesh unchanged: `instanceMatrix` / `instanceColor` hold one slot
 * per tile, written with setMatrixAt / setColorAt by logical index exactly as before. Around each render the scene
 * calls pack() + begin(), which copies only the shown, on-screen instances into a second, packed attribute and draws
 * that with a matching `count`; end() puts the logical attributes back. Re-packing is skipped when neither the
 * instances nor the camera changed, and only the used part of the packed buffer is uploaded.
 */
export class CompactInstancedMesh extends THREE.InstancedMesh {
  readonly capacity: number;
  /** Instances drawn by the last pack (for the performance panel and tests). */
  drawn = 0;
  private readonly logicalMatrix: THREE.InstancedBufferAttribute;
  private logicalColor: THREE.InstancedBufferAttribute | null = null;
  private readonly packedMatrix: THREE.InstancedBufferAttribute;
  private packedColor: THREE.InstancedBufferAttribute | null = null;
  /** Bounding radius of the geometry around the instance origin. */
  private readonly radius: number;
  private lastMatrixVersion = -1;
  private lastColorVersion = -1;
  private lastVp = new Float64Array(16);
  private swapped = false;
  private hiddenForDraw = false;
  /** What each slot was last placed as; NaN = never placed. See place(). */
  private readonly placed: Float32Array;
  private moved = false;

  constructor(geometry: THREE.BufferGeometry, material: THREE.Material | THREE.Material[], count: number) {
    super(geometry, material, count);
    this.capacity = count;
    this.placed = new Float32Array(count).fill(NaN);
    this.logicalMatrix = this.instanceMatrix;
    this.packedMatrix = new THREE.InstancedBufferAttribute(new Float32Array(count * 16), 16);
    this.packedMatrix.setUsage(THREE.DynamicDrawUsage);
    if (!geometry.boundingSphere) geometry.computeBoundingSphere();
    const bs = geometry.boundingSphere;
    this.radius = bs ? bs.center.length() + bs.radius : 1;
    // the whole-floor bounding sphere always meets the view; per-instance culling happens in pack()
    this.frustumCulled = false;
  }

  /**
   * Ask before composing slot `i`'s matrix. `key` stands for the placement (SLOT_HIDDEN, or any other number that fully
   * decides the matrix, such as a wall's height scale). False means the slot already holds it, so there is nothing to
   * write: a step reveals a few tiles, and rewriting every tile of the floor cost more than the rest of the turn.
   * A mesh that uses this must place every slot through it; finish with placedAll().
   */
  place(i: number, key: number): boolean {
    const k = Math.fround(key);
    if (this.placed[i] === k) return false;
    this.placed[i] = k;
    this.moved = true;
    return true;
  }

  /** place() let something through since the last placedAll(). */
  get placementsPending(): boolean {
    return this.moved;
  }

  /** Mark the matrices changed, if place() let any through since the last call. */
  placedAll(): void {
    if (!this.moved) return;
    this.moved = false;
    this.instanceMatrix.needsUpdate = true;
  }

  /**
   * Gather the shown instances whose bounds reach the view of `viewProj` (camera projection × view), widened by
   * `margin` (in NDC units, 0.2 = a tenth of the screen on each side) so shadow casters just off screen still cast.
   */
  pack(viewProj: THREE.Matrix4, margin = 0.2): void {
    if (this.swapped) return;
    this.logicalColor = this.instanceColor;
    const m = viewProj.elements;
    const colorVersion = this.logicalColor ? this.logicalColor.version : -1;
    let sameView = true;
    for (let k = 0; k < 16; k++) if (this.lastVp[k] !== m[k]) { sameView = false; break; }
    if (sameView && this.lastMatrixVersion === this.logicalMatrix.version && this.lastColorVersion === colorVersion
      && (!this.logicalColor || this.packedColor)) return;
    this.lastVp.set(m);
    this.lastMatrixVersion = this.logicalMatrix.version;
    this.lastColorVersion = colorVersion;

    const src = this.logicalMatrix.array as Float32Array;
    const dst = this.packedMatrix.array as Float32Array;
    const lc = this.logicalColor ? (this.logicalColor.array as Float32Array) : null;
    if (lc && (!this.packedColor || this.packedColor.array.length !== lc.length)) {
      this.packedColor = new THREE.InstancedBufferAttribute(new Float32Array(lc.length), 3);
      this.packedColor.setUsage(THREE.DynamicDrawUsage);
    }
    const dc = this.packedColor ? (this.packedColor.array as Float32Array) : null;
    // how far a point inside a sphere of radius 1 can move each clip coordinate
    const ax = Math.abs(m[0]) + Math.abs(m[4]) + Math.abs(m[8]);
    const ay = Math.abs(m[1]) + Math.abs(m[5]) + Math.abs(m[9]);
    const aw = Math.abs(m[3]) + Math.abs(m[7]) + Math.abs(m[11]);
    let n = 0;
    for (let i = 0; i < this.capacity; i++) {
      const o = i * 16;
      const y = src[o + 13];
      // Fast-reject parked hidden instances (y = -10) before computing column scale magnitudes.
      if (y < -5) continue;
      const sx = src[o] * src[o] + src[o + 1] * src[o + 1] + src[o + 2] * src[o + 2];
      if (sx < 1e-4) continue;
      const sy = src[o + 4] * src[o + 4] + src[o + 5] * src[o + 5] + src[o + 6] * src[o + 6];
      if (sy < 1e-4) continue;
      const sz = src[o + 8] * src[o + 8] + src[o + 9] * src[o + 9] + src[o + 10] * src[o + 10];
      if (sz < 1e-4) continue;
      const x = src[o + 12], z = src[o + 14];
      const r = this.radius * Math.sqrt(Math.max(sx, sy, sz));
      const cx = m[0] * x + m[4] * y + m[8] * z + m[12];
      const cy = m[1] * x + m[5] * y + m[9] * z + m[13];
      const w = m[3] * x + m[7] * y + m[11] * z + m[15] + r * aw;
      if (w <= 0) continue;
      const lim = w * (1 + margin);
      const rx = r * ax, ry = r * ay;
      if (cx - rx > lim || cx + rx < -lim || cy - ry > lim || cy + ry < -lim) continue;
      const d = n * 16;
      for (let k = 0; k < 16; k++) dst[d + k] = src[o + k];
      if (lc && dc) { dc[n * 3] = lc[i * 3]; dc[n * 3 + 1] = lc[i * 3 + 1]; dc[n * 3 + 2] = lc[i * 3 + 2]; }
      n++;
    }
    this.drawn = n;
    if (n > 0) {
      this.packedMatrix.clearUpdateRanges();
      this.packedMatrix.addUpdateRange(0, n * 16);
      this.packedMatrix.needsUpdate = true;
      if (this.packedColor) {
        this.packedColor.clearUpdateRanges();
        this.packedColor.addUpdateRange(0, n * 3);
        this.packedColor.needsUpdate = true;
      }
    }
  }

  /** Draw the packed instances (call after pack(), right before rendering). */
  begin(): void {
    if (this.swapped) return;
    this.swapped = true;
    this.logicalColor = this.instanceColor;
    this.instanceMatrix = this.packedMatrix;
    if (this.logicalColor) this.instanceColor = this.packedColor;
    this.count = this.drawn;
    this.hiddenForDraw = this.drawn === 0 && this.visible;
    if (this.hiddenForDraw) this.visible = false;
  }

  /** Back to one slot per tile, so game code and tests read logical indices. */
  end(): void {
    if (!this.swapped) return;
    this.swapped = false;
    this.instanceMatrix = this.logicalMatrix;
    this.instanceColor = this.logicalColor;
    this.count = this.capacity;
    if (this.hiddenForDraw) this.visible = true;
    this.hiddenForDraw = false;
  }

  dispose(): this {
    this.end();
    // the renderer only ever uploaded the packed attributes: free those
    const logicalColor = this.instanceColor;
    this.instanceMatrix = this.packedMatrix;
    this.instanceColor = this.packedColor ?? logicalColor;
    super.dispose();
    this.instanceMatrix = this.logicalMatrix;
    this.instanceColor = logicalColor;
    return this;
  }
}

const viewProj = new THREE.Matrix4();

/**
 * Call after writing new matrices to a plain InstancedMesh. three.js measures an instanced mesh's bounds once, on its
 * first draw, when most scenery is still hidden: anything revealed later lay outside them and vanished with the whole
 * mesh whenever the first few instances were off screen (#2781: barrel hoops without their barrels). Clearing the
 * bounds makes the next draw measure them again.
 */
export function instancesMoved(mesh: THREE.InstancedMesh): void {
  mesh.instanceMatrix.needsUpdate = true;
  mesh.boundingSphere = null;
  mesh.boundingBox = null;
}

/** Pack and swap in every CompactInstancedMesh directly under `group` for a render by `camera`. */
export function beginCompactDraw(group: THREE.Object3D, camera: THREE.Camera, margin?: number): CompactInstancedMesh[] {
  camera.updateMatrixWorld();
  viewProj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  // the instances' matrices are relative to the group; floors are built at the group's origin, but stay correct anyway
  group.updateMatrixWorld();
  if (!isIdentity(group.matrixWorld)) viewProj.multiply(group.matrixWorld);
  const out: CompactInstancedMesh[] = [];
  for (const child of group.children) {
    if (!(child instanceof CompactInstancedMesh) || !child.visible) continue;
    if (!isIdentity(child.matrix)) continue; // never moved in practice; leave anything unusual drawn in full
    child.pack(viewProj, margin);
    child.begin();
    out.push(child);
  }
  return out;
}

export function endCompactDraw(meshes: CompactInstancedMesh[]): void {
  for (const m of meshes) m.end();
}

function isIdentity(m: THREE.Matrix4): boolean {
  const e = m.elements;
  return e[0] === 1 && e[5] === 1 && e[10] === 1 && e[15] === 1 && e[1] === 0 && e[2] === 0 && e[3] === 0 && e[4] === 0
    && e[6] === 0 && e[7] === 0 && e[8] === 0 && e[9] === 0 && e[11] === 0 && e[12] === 0 && e[13] === 0 && e[14] === 0;
}
