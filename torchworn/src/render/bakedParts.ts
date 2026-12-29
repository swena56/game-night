import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { V3 } from './modelKit';

/** Tools for models baked once into shared geometry: doors, niches (doorModel.ts) and floor pieces (floorPieces.ts). */

/** Repeatable 0..1 noise. */
export function noise(seed: number): (i: number) => number {
  return (i) => {
    const v = Math.sin((seed + 1) * 12.9898 + i * 78.233) * 43758.5453;
    return v - Math.floor(v);
  };
}

/**
 * A box with cut corners in 44 triangles (a rounded box takes 108), flat shaded, UVs laid on by the way each face
 * points so a stone or grain texture keeps its scale. `taper` narrows (or widens) the bottom, for arch wedges.
 */
export function cutBox(w: number, h: number, d: number, cut = Math.min(w, h, d) * 0.2, taper = 1, uvSeed = 0): THREE.BufferGeometry {
  const a: V3 = [w / 2, h / 2, d / 2];
  const pos: number[] = [], nor: number[] = [], uv: number[] = [];
  const p = new THREE.Vector3(), q = new THREE.Vector3(), n = new THREE.Vector3(), c = new THREE.Vector3();
  const face = (pts: V3[]) => {
    const v = pts.map(([x, y, z]) => new THREE.Vector3(x * (1 + (taper - 1) * (0.5 - y / h)), y, z));
    c.set(0, 0, 0);
    for (const k of v) c.add(k);
    n.crossVectors(p.subVectors(v[1], v[0]), q.subVectors(v[2], v[0])).normalize();
    if (n.dot(c) < 0) {
      v.reverse();
      n.negate();
    }
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    for (let i = 1; i < v.length - 1; i++) {
      for (const k of [v[0], v[i], v[i + 1]]) {
        pos.push(k.x, k.y, k.z);
        nor.push(n.x, n.y, n.z);
        // grain runs along v (upright) on the faces, so boards and jambs read as cut lengthwise
        if (ay > ax && ay > az) uv.push(k.x + uvSeed * 0.37, k.z + uvSeed * 0.61);
        else if (ax > az) uv.push(k.z + uvSeed * 0.37, k.y + uvSeed * 0.61);
        else uv.push(k.x + uvSeed * 0.37, k.y + uvSeed * 0.61);
      }
    }
  };
  const at = (axis: number, s: number, i: number, j: number): V3 => {
    // a point of the face on `axis`: out at full extent there, pulled in by the cut on the other two
    const v: V3 = [0, 0, 0];
    v[axis] = s * a[axis];
    v[(axis + 1) % 3] = i * (a[(axis + 1) % 3] - cut);
    v[(axis + 2) % 3] = j * (a[(axis + 2) % 3] - cut);
    return v;
  };
  for (let ax = 0; ax < 3; ax++) {
    for (const s of [-1, 1]) {
      face([at(ax, s, -1, -1), at(ax, s, 1, -1), at(ax, s, 1, 1), at(ax, s, -1, 1)]);
      // the bevel between this face and the next axis' face
      for (const t of [-1, 1]) face([at(ax, s, t, -1), at(ax, s, t, 1), at((ax + 1) % 3, t, 1, s), at((ax + 1) % 3, t, -1, s)]);
    }
  }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) face([at(0, x, y, z), at(1, y, z, x), at(2, z, x, y)]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}

/** Collects placed parts and bakes them into one shared geometry. */
export class Bake {
  private parts: THREE.BufferGeometry[] = [];
  add(geo: THREE.BufferGeometry, at: V3, rot: V3 = [0, 0, 0]): this {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (g !== geo) geo.dispose();
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot)).setPosition(...at));
    this.parts.push(g);
    return this;
  }
  /** Tint everything added since the last call (for materials with vertex colours). */
  tint(from: number, hex: number): this {
    const c = new THREE.Color(hex);
    for (const g of this.parts.slice(from)) {
      const n = g.attributes.position.count;
      const col = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) c.toArray(col, i * 3);
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    }
    return this;
  }
  /** Add parts in one colour (for materials with vertex colours). */
  paint(hex: number, build: (b: this) => void): this {
    const from = this.parts.length;
    build(this);
    return this.tint(from, hex);
  }
  get count(): number {
    return this.parts.length;
  }
  done(): THREE.BufferGeometry {
    const out = mergeGeometries(this.parts, false)!;
    out.userData.shared = true; // one door's removal must not free another's geometry
    out.userData.parts = this.parts.length;
    for (const g of this.parts) g.dispose();
    return out;
  }
}
