import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/**
 * Geometry quality kit for the model builders (models.ts). The models are composed from primitives; these drop-in
 * replacements keep each primitive's call signature but give it a finished look:
 * - boxes get a small rounded bevel, so edges catch the rim and torch light instead of reading as flat cut-outs
 * - round parts get enough segments to look round, scaled by size (a ring of 8 facets on a torso showed as an octagon)
 * - very low segment counts (< 6, or 6 on a wide part) are kept: those are deliberate facets (crystals, blades, hex plinths)
 * Static parts are merged per material afterwards (mergeStaticParts), so the extra vertices cost no draw calls.
 */

/** Radial segments for a round part of radius r that was asked for `asked` segments. */
export function roundSegs(asked: number, r: number): number {
  if (asked < 6) return asked;
  if (asked === 6 && r > 0.06) return asked; // hex plinths, hex crowns: deliberate
  const want = r >= 0.2 ? 24 : r >= 0.11 ? 18 : r >= 0.05 ? 14 : 10;
  return Math.max(asked, want);
}

export class BevelBox extends RoundedBoxGeometry {
  constructor(width = 1, height = 1, depth = 1) {
    const m = Math.min(width, height, depth);
    // chamfer about a quarter of the thinnest side, never more than 2.5 cm so big slabs stay crisp
    const radius = Math.max(0.0005, Math.min(m * 0.24, 0.025));
    super(width, height, depth, 1, radius);
  }
}

export class SmoothCylinder extends THREE.CylinderGeometry {
  constructor(rt = 1, rb = 1, h = 1, rs = 32, hs = 1, open = false, thetaStart = 0, thetaLength = Math.PI * 2) {
    const segs = roundSegs(rs, Math.max(rt, rb));
    super(rt, rb, h, segs, hs, open, thetaStart, thetaLength);
  }
}

export class SmoothCone extends THREE.ConeGeometry {
  constructor(r = 1, h = 1, rs = 32, hs = 1, open = false, thetaStart = 0, thetaLength = Math.PI * 2) {
    super(r, h, rs >= 7 ? roundSegs(rs, r) : rs, hs, open, thetaStart, thetaLength);
  }
}

export class SmoothSphere extends THREE.SphereGeometry {
  constructor(r = 1, ws = 32, hs = 16, phiStart = 0, phiLength = Math.PI * 2, thetaStart = 0, thetaLength = Math.PI) {
    const w = ws >= 7 ? roundSegs(ws, r) : ws;
    const h = ws >= 7 ? Math.max(hs, Math.round(w * 0.7)) : hs;
    super(r, w, h, phiStart, phiLength, thetaStart, thetaLength);
  }
}

export class SmoothTorus extends THREE.TorusGeometry {
  constructor(r = 1, tube = 0.4, radial = 12, tubular = 48, arc = Math.PI * 2) {
    // a 5-6 sided tube is a deliberate polygonal ring (sigils), anything rounder gets a round tube
    const rad = radial >= 6 ? Math.max(radial, tube > 0.025 ? 10 : 8) : radial;
    const tub = tubular >= 10 ? Math.max(tubular, Math.round(r * 120), 20) : tubular;
    super(r, tube, rad, tub, arc);
  }
}

/** Extra materials shared by every model that uses them (steel, wood, glows), marked shared so removal never disposes them. */
const SHARED_MATS = new Map<string, THREE.Material>();
export function sharedMat<T extends THREE.Material>(key: string, make: () => T): T {
  let m = SHARED_MATS.get(key);
  if (!m) {
    m = make();
    m.userData.shared = true;
    SHARED_MATS.set(key, m);
  }
  return m as T;
}

// ---- sculpting helpers for monsterModels.ts (front is +z, the floor is y = 0) ----

export type V3 = [number, number, number];

/** A mesh placed in one call: position, rotation (radians, XYZ), scale (number or per axis). */
export function part(geo: THREE.BufferGeometry, mat: THREE.Material, p: V3 = [0, 0, 0], r?: V3, s?: V3 | number): THREE.Mesh {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(p[0], p[1], p[2]);
  if (r) mesh.rotation.set(r[0], r[1], r[2]);
  if (s !== undefined) typeof s === 'number' ? mesh.scale.setScalar(s) : mesh.scale.set(s[0], s[1], s[2]);
  return mesh;
}

const UP = new THREE.Vector3(0, 1, 0);
/** A tapered round limb (bone, leg, staff, tail segment) from a to b: radius r0 at a, r1 at b. */
export function limb(mat: THREE.Material, a: V3, b: V3, r0: number, r1 = r0, segs = 10): THREE.Mesh {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = Math.max(1e-4, dir.length());
  // CylinderGeometry: radiusTop sits at +y, so the b end is the top
  const mesh = new THREE.Mesh(new SmoothCylinder(r1, r0, len, segs), mat);
  mesh.position.copy(va).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(UP, dir.normalize());
  return mesh;
}

/** A limb with a rounded joint ball at each end: reads as one smooth sculpted piece. */
export function capsuleLimb(mat: THREE.Material, a: V3, b: V3, r0: number, r1 = r0): THREE.Mesh[] {
  return [limb(mat, a, b, r0, r1), part(new SmoothSphere(r0, 12, 8), mat, a), part(new SmoothSphere(r1, 12, 8), mat, b)];
}

/** Turned shape around the y axis from [radius, y] points, bottom to top: robes, torsos, helms, bowls, vases. */
export function lathe(profile: [number, number][], segs = 22, phiStart = 0, phiLength = Math.PI * 2): THREE.LatheGeometry {
  const g = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(Math.max(0.0001, r), y)), segs, phiStart, phiLength);
  g.computeVertexNormals();
  return g;
}

/** Robe/cloak: a lathe whose hem ripples into folds, so cloth does not read as a cone. */
export function robe(profile: [number, number][], folds = 7, depth = 0.025, segs = 28): THREE.LatheGeometry {
  const g = lathe(profile, segs);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const y0 = profile[0][1];
  const y1 = profile[profile.length - 1][1];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const a = Math.atan2(z, x);
    const lower = 1 - (y - y0) / Math.max(1e-4, y1 - y0); // folds fade out toward the shoulders
    const k = 1 + Math.sin(a * folds) * depth * lower * lower / Math.max(0.05, Math.hypot(x, z));
    pos.setX(i, x * k);
    pos.setZ(i, z * k);
  }
  g.computeVertexNormals();
  return g;
}

/** A blade along +y from y = 0 (the hilt end) with a point: flat, bevelled edges. */
export function bladeGeo(len: number, width: number, thick: number, tip = width * 1.6, curve = 0): THREE.ExtrudeGeometry {
  const w = width / 2;
  const s = new THREE.Shape();
  s.moveTo(-w, 0);
  s.lineTo(w, 0);
  s.quadraticCurveTo(w + curve, (len - tip) * 0.5, w, len - tip);
  s.lineTo(curve * 0.5, len);
  s.lineTo(-w, len - tip * 0.6);
  s.quadraticCurveTo(-w + curve, (len - tip) * 0.5, -w, 0);
  const bev = Math.min(thick * 0.45, w * 0.6);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, thick - bev * 2), bevelEnabled: true, bevelThickness: bev, bevelSize: bev * 0.8, bevelSegments: 1, curveSegments: 6 });
  g.translate(0, 0, -(thick - bev * 2) / 2);
  return g;
}

/** A flat outline (shield, wing, plate) extruded with a soft bevel, centred on z = 0. */
export function slab(shape: THREE.Shape, thick: number, bevel = thick * 0.4): THREE.ExtrudeGeometry {
  const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.001, thick - bevel * 2), bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 10 });
  g.translate(0, 0, -(thick - bevel * 2) / 2);
  return g;
}

/** Rounded rectangle outline centred on the origin. */
export function roundRect(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** A gear: a disc with square teeth, axis along z. */
export function gearGeo(r: number, teeth: number, thick: number): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const n = teeth * 4;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = i % 4 < 2 ? r : r * 0.8;
    if (i === 0) s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    else s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  const hole = new THREE.Path();
  hole.absarc(0, 0, r * 0.3, 0, Math.PI * 2, true);
  s.holes.push(hole);
  return slab(s, thick, thick * 0.2);
}

/** A bat-like wing membrane: spread out along +x from the root, scalloped trailing edge, in the xy plane. */
export function wingGeo(span: number, height: number, scallops = 3, thick = 0.012): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.quadraticCurveTo(span * 0.45, height * 0.95, span, height * 0.55); // leading edge
  for (let i = 0; i < scallops; i++) {
    const x0 = span * (1 - i / scallops);
    const x1 = span * (1 - (i + 1) / scallops);
    const yTip = height * (0.55 - 0.65 * ((i + 1) / scallops));
    s.quadraticCurveTo((x0 + x1) / 2, yTip * 0.2 + height * 0.05, x1, Math.max(-height * 0.1, yTip));
  }
  s.lineTo(0, 0);
  return slab(s, thick, thick * 0.3);
}

/** Interlocking chain links from a to b. */
export function chainLinks(mat: THREE.Material, a: V3, b: V3, linkR = 0.022, tube = 0.006): THREE.Mesh[] {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = dir.length();
  const step = linkR * 1.5;
  const count = Math.max(1, Math.round(len / step));
  const geo = new SmoothTorus(linkR, tube, 5, 10);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir.clone().normalize());
  const out: THREE.Mesh[] = [];
  for (let i = 0; i < count; i++) {
    const l = new THREE.Mesh(geo, mat);
    l.position.copy(va).addScaledVector(dir, (i + 0.5) / count);
    l.quaternion.copy(q);
    l.rotateX(i % 2 ? Math.PI / 2 : 0);
    l.scale.set(1.35, 1, 1);
    out.push(l);
  }
  return out;
}
