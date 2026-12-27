var Ft = Object.defineProperty;
var jt = (e, t, n) => t in e ? Ft(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var Pe = (e, t, n) => jt(e, typeof t != "symbol" ? t + "" : t, n);
import * as r from "./shattered-three.js";
import { BufferGeometry as Ht, BufferAttribute as bt, Vector3 as W0, BoxGeometry as Vt } from "./shattered-three.js";
import { dU as ht, fx as wt } from "./shattered-chunk-gameNightEntry-CaDNYHZI.js";
const it = () => ({ pitch: 0, roll: 0, yaw: 0, lift: 0, forward: 0, wide: 1, tall: 1 }), kt = (e) => 1 - (1 - e) * (1 - e);
function oo(e, t, n, o = !1) {
  const a = it(), s = kt(Math.max(0.35, Math.min(1, t))), c = o ? 0 : Math.sin(n * (10 + 14 * t)) * 0.012 * (0.4 + t);
  switch (e) {
    case "slam":
      return { ...a, pitch: -0.34 * s, lift: 0.16 * s + c, tall: 1 + 0.1 * s, wide: 1 - 0.04 * s };
    case "swell":
      return { ...a, wide: 1 + 0.2 * s + c, tall: 1 - 0.14 * s + 0.16 * Math.max(0, t - 0.5), pitch: 0.06 * s };
    case "throw":
      return { ...a, yaw: 0.75 * s, roll: -0.14 * s + c, pitch: -0.1 * s };
    case "aim":
      return { ...a, pitch: 0.16 * s, forward: 0.08 * s, wide: 1 - 0.05 * s };
    case "charge":
      return { ...a, pitch: 0.4 * s, forward: -0.18 * s + c * 2, tall: 1 - 0.12 * s, wide: 1 + 0.05 * s };
    case "cast":
      return { ...a, lift: 0.24 * s + (o ? 0 : Math.sin(n * 3) * 0.02), pitch: -0.16 * s, tall: 1 + 0.06 * s };
    case "gaze":
      return { ...a, lift: 0.1 * s, pitch: 0.24 * s, tall: 1 + 0.16 * s, wide: 1 - 0.05 * s };
    case "snuff":
      return { ...a, pitch: 0.3 * s, roll: 0.12 * s, tall: 1 - 0.1 * s };
    case "command":
      return { ...a, tall: 1 + 0.12 * s, roll: 0.1 * s, lift: 0.05 * s };
    case "vent":
      return { ...a, wide: 1 + 0.1 * s + c * 2, tall: 1 - 0.04 * s, pitch: 0.08 * s };
  }
}
const ao = 1.1;
function so(e) {
  const t = Math.max(0, Math.min(1, e)), n = t < 0.55 ? kt(t / 0.55) : 1, o = t < 0.55 ? 0 : Math.sin((t - 0.55) / 0.45 * Math.PI);
  return { ...it(), pitch: 0.42 * (1 - n) - 0.1 * o, lift: -0.1 * (1 - n), tall: 0.72 + 0.28 * n + 0.12 * o, wide: 1.12 - 0.12 * n + 0.05 * o };
}
const ro = 0.5;
function io(e, t, n) {
  const o = it(), a = n < 0.25 ? n / 0.25 : 1 - (n - 0.25) / 0.75;
  if (t === "broken") return { ...o, pitch: -0.45 * a, forward: -0.25 * a, roll: 0.2 * a, tall: 1 - 0.08 * a };
  switch (e) {
    case "slam":
      return { ...o, pitch: 0.5 * a, lift: -0.04 * a, tall: 1 - 0.2 * a, wide: 1 + 0.14 * a };
    case "swell":
      return { ...o, wide: 1 + 0.34 * a, tall: 1 - 0.26 * a };
    case "throw":
      return { ...o, yaw: -0.7 * a, forward: 0.12 * a, pitch: 0.12 * a };
    case "aim":
      return { ...o, forward: -0.14 * a, pitch: -0.2 * a };
    case "charge":
      return { ...o, pitch: 0.34 * a, forward: 0.2 * a };
    case "cast":
      return { ...o, lift: -0.02 * a, pitch: 0.26 * a, wide: 1 + 0.12 * a };
    case "gaze":
      return { ...o, pitch: 0.34 * a, tall: 1 + 0.08 * a };
    case "snuff":
      return { ...o, pitch: 0.42 * a, tall: 1 - 0.12 * a };
    case "command":
      return { ...o, pitch: 0.2 * a, tall: 1 + 0.06 * a };
    case "vent":
      return { ...o, wide: 1 + 0.2 * a, tall: 1 - 0.08 * a };
  }
}
function co(e, t, n) {
  e.rotation.x += t.pitch, e.rotation.z += t.roll, e.rotation.y += t.yaw, e.position.y += t.lift, e.position.x = Math.sin(n) * t.forward, e.position.z = Math.cos(n) * t.forward, e.scale.x *= t.wide, e.scale.z *= t.wide, e.scale.y *= t.tall;
}
function Ut(e, t, n) {
  const o = new r.Group();
  o.name = "bossAspect";
  const a = (c, i) => new r.MeshBasicMaterial({ color: c, transparent: !0, opacity: i, depthWrite: !1, blending: r.AdditiveBlending, side: r.DoubleSide }), s = (c, i, l, w) => {
    const h = new r.Mesh(i, l);
    return h.name = c, h.position.y = w * n, h.visible = !1, o.add(h), h;
  };
  switch (e) {
    case "mire_sovereign":
      s("soaked", new r.TorusGeometry(0.5 * n, 0.07 * n, 8, 28).rotateX(Math.PI / 2), a(2282478, 0.5), 0.1), s("stage", new r.TorusGeometry(0.34 * n, 0.03 * n, 6, 20).rotateX(Math.PI / 2), a(t, 0.6), 0.95);
      break;
    case "razor_phantom":
      s("shadowed", new r.ConeGeometry(0.42 * n, 1.5 * n, 7, 1, !0), new r.MeshBasicMaterial({ color: 722708, transparent: !0, opacity: 0.24, depthWrite: !1, side: r.DoubleSide }), 0.72), s("lit", new r.RingGeometry(0.42 * n, 0.5 * n, 28).rotateX(-Math.PI / 2), a(16639626, 0.65), 0.04);
      break;
    case "ironclad_colossus":
      s("core_open", new r.IcosahedronGeometry(0.2 * n, 1), a(16753978, 0.95), 0.62), s("stage", new r.TorusGeometry(0.3 * n, 0.025 * n, 6, 6), a(t, 0.6), 0.62);
      break;
    case "sovereign_auric":
      s("halo", new r.TorusGeometry(0.3 * n, 0.022 * n, 6, 32), a(16639626, 0.75), 1.28), s("bankrupt", new r.TorusGeometry(0.3 * n, 0.022 * n, 6, 24, Math.PI * 1.2), a(10265519, 0.6), 1.28);
      break;
    case "vaelor":
      s("staring", new r.RingGeometry(0.34 * n, 0.46 * n, 32), a(16007006, 0.85), 0.85), s("veiled", new r.SphereGeometry(0.7 * n, 18, 12), new r.MeshBasicMaterial({ color: 328460, transparent: !0, opacity: 0.22, depthWrite: !1 }), 0.75), s("stage", new r.TorusGeometry(0.62 * n, 0.02 * n, 6, 40), a(t, 0.55), 0.85);
      break;
  }
  return o;
}
function lo(e, t, n, o, a) {
  for (const s of e.children) {
    if (s.visible = s.name === "stage" ? n > 1 : s.name === "halo" ? !t.includes("bankrupt") : t.includes(s.name), !s.visible) continue;
    const c = a ? 1 : 1 + Math.sin(o * (s.name === "core_open" ? 7 : 2.4)) * (s.name === "core_open" ? 0.16 : 0.05);
    s.scale.setScalar(c * (s.name === "stage" ? 0.85 + n * 0.15 : 1)), !a && (s.name === "stage" || s.name === "halo") && (s.rotation.y = o * 0.6);
  }
}
function qt(e, t = !1) {
  const n = e[0].index !== null, o = new Set(Object.keys(e[0].attributes)), a = new Set(Object.keys(e[0].morphAttributes)), s = {}, c = {}, i = e[0].morphTargetsRelative, l = new Ht();
  let w = 0;
  for (let h = 0; h < e.length; ++h) {
    const M = e[h];
    let u = 0;
    if (n !== (M.index !== null))
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."), null;
    for (const f in M.attributes) {
      if (!o.has(f))
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + '. All geometries must have compatible attributes; make sure "' + f + '" attribute exists among all geometries, or in none of them.'), null;
      s[f] === void 0 && (s[f] = []), s[f].push(M.attributes[f]), u++;
    }
    if (u !== o.size)
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ". Make sure all geometries have the same number of attributes."), null;
    if (i !== M.morphTargetsRelative)
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ". .morphTargetsRelative must be consistent throughout all geometries."), null;
    for (const f in M.morphAttributes) {
      if (!a.has(f))
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ".  .morphAttributes must be consistent throughout all geometries."), null;
      c[f] === void 0 && (c[f] = []), c[f].push(M.morphAttributes[f]);
    }
    if (t) {
      let f;
      if (n)
        f = M.index.count;
      else if (M.attributes.position !== void 0)
        f = M.attributes.position.count;
      else
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ". The geometry must have either an index or a position attribute"), null;
      l.addGroup(w, f, h), w += f;
    }
  }
  if (n) {
    let h = 0;
    const M = [];
    for (let u = 0; u < e.length; ++u) {
      const f = e[u].index;
      for (let p = 0; p < f.count; ++p)
        M.push(f.getX(p) + h);
      h += e[u].attributes.position.count;
    }
    l.setIndex(M);
  }
  for (const h in s) {
    const M = ut(s[h]);
    if (!M)
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + h + " attribute."), null;
    l.setAttribute(h, M);
  }
  for (const h in c) {
    const M = c[h][0].length;
    if (M === 0) break;
    l.morphAttributes = l.morphAttributes || {}, l.morphAttributes[h] = [];
    for (let u = 0; u < M; ++u) {
      const f = [];
      for (let g = 0; g < c[h].length; ++g)
        f.push(c[h][g][u]);
      const p = ut(f);
      if (!p)
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + h + " morphAttribute."), null;
      l.morphAttributes[h].push(p);
    }
  }
  return l;
}
function ut(e) {
  let t, n, o, a = -1, s = 0;
  for (let w = 0; w < e.length; ++w) {
    const h = e[w];
    if (t === void 0 && (t = h.array.constructor), t !== h.array.constructor)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."), null;
    if (n === void 0 && (n = h.itemSize), n !== h.itemSize)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."), null;
    if (o === void 0 && (o = h.normalized), o !== h.normalized)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."), null;
    if (a === -1 && (a = h.gpuType), a !== h.gpuType)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."), null;
    s += h.count * n;
  }
  const c = new t(s), i = new bt(c, n, o);
  let l = 0;
  for (let w = 0; w < e.length; ++w) {
    const h = e[w];
    if (h.isInterleavedBufferAttribute) {
      const M = l / n;
      for (let u = 0, f = h.count; u < f; u++)
        for (let p = 0; p < n; p++) {
          const g = h.getComponent(u, p);
          i.setComponent(u + M, p, g);
        }
    } else
      c.set(h.array, l);
    l += h.count * n;
  }
  return a !== void 0 && (i.gpuType = a), i;
}
function Tt(e, t = Math.PI / 3) {
  const n = Math.cos(t), o = (1 + 1e-10) * 100, a = [new W0(), new W0(), new W0()], s = new W0(), c = new W0(), i = new W0(), l = new W0();
  function w(g) {
    const v = ~~(g.x * o), b = ~~(g.y * o), S = ~~(g.z * o);
    return `${v},${b},${S}`;
  }
  const h = e.index ? e.toNonIndexed() : e, M = h.attributes.position, u = {};
  for (let g = 0, v = M.count / 3; g < v; g++) {
    const b = 3 * g, S = a[0].fromBufferAttribute(M, b + 0), T = a[1].fromBufferAttribute(M, b + 1), x = a[2].fromBufferAttribute(M, b + 2);
    s.subVectors(x, T), c.subVectors(S, T);
    const P = new W0().crossVectors(s, c).normalize();
    for (let A = 0; A < 3; A++) {
      const C = a[A], F = w(C);
      F in u || (u[F] = []), u[F].push(P);
    }
  }
  const f = new Float32Array(M.count * 3), p = new bt(f, 3, !1);
  for (let g = 0, v = M.count / 3; g < v; g++) {
    const b = 3 * g, S = a[0].fromBufferAttribute(M, b + 0), T = a[1].fromBufferAttribute(M, b + 1), x = a[2].fromBufferAttribute(M, b + 2);
    s.subVectors(x, T), c.subVectors(S, T), i.crossVectors(s, c).normalize();
    for (let P = 0; P < 3; P++) {
      const A = a[P], C = w(A), F = u[C];
      l.set(0, 0, 0);
      for (let L = 0, E = F.length; L < E; L++) {
        const D = F[L];
        i.dot(D) > n && l.add(D);
      }
      l.normalize(), p.setXYZ(b + P, l.x, l.y, l.z);
    }
  }
  return h.setAttribute("normal", p), h;
}
const Ce = new W0();
function j0(e, t, n, o, a, s) {
  const c = 2 * Math.PI * a / 4, i = Math.max(s - 2 * a, 0), l = Math.PI / 4;
  Ce.copy(t), Ce[o] = 0, Ce.normalize();
  const w = 0.5 * c / (c + i), h = 1 - Ce.angleTo(e) / l;
  return Math.sign(Ce[n]) === 1 ? h * w : i / (c + i) + w + w * (1 - h);
}
class $t extends Vt {
  /**
   * Constructs a new rounded box geometry.
   *
   * @param {number} [width=1] - The width. That is, the length of the edges parallel to the X axis.
   * @param {number} [height=1] - The height. That is, the length of the edges parallel to the Y axis.
   * @param {number} [depth=1] - The depth. That is, the length of the edges parallel to the Z axis.
   * @param {number} [segments=2] - Number of segmented that form the rounded corners.
   * @param {number} [radius=0.1] - The radius of the rounded corners.
   */
  constructor(t = 1, n = 1, o = 1, a = 2, s = 0.1) {
    if (a = a * 2 + 1, s = Math.min(t / 2, n / 2, o / 2, s), super(1, 1, 1, a, a, a), a === 1) return;
    const c = this.toNonIndexed();
    this.index = null, this.attributes.position = c.attributes.position, this.attributes.normal = c.attributes.normal, this.attributes.uv = c.attributes.uv;
    const i = new W0(), l = new W0(), w = new W0(t, n, o).divideScalar(2).subScalar(s), h = this.attributes.position.array, M = this.attributes.normal.array, u = this.attributes.uv.array, f = h.length / 6, p = new W0(), g = 0.5 / a;
    for (let v = 0, b = 0; v < h.length; v += 3, b += 2)
      switch (i.fromArray(h, v), l.copy(i), l.x -= Math.sign(l.x) * g, l.y -= Math.sign(l.y) * g, l.z -= Math.sign(l.z) * g, l.normalize(), h[v + 0] = w.x * Math.sign(i.x) + l.x * s, h[v + 1] = w.y * Math.sign(i.y) + l.y * s, h[v + 2] = w.z * Math.sign(i.z) + l.z * s, M[v + 0] = l.x, M[v + 1] = l.y, M[v + 2] = l.z, Math.floor(v / f)) {
        case 0:
          p.set(1, 0, 0), u[b + 0] = j0(p, l, "z", "y", s, o), u[b + 1] = 1 - j0(p, l, "y", "z", s, n);
          break;
        case 1:
          p.set(-1, 0, 0), u[b + 0] = 1 - j0(p, l, "z", "y", s, o), u[b + 1] = 1 - j0(p, l, "y", "z", s, n);
          break;
        case 2:
          p.set(0, 1, 0), u[b + 0] = 1 - j0(p, l, "x", "z", s, t), u[b + 1] = j0(p, l, "z", "x", s, o);
          break;
        case 3:
          p.set(0, -1, 0), u[b + 0] = 1 - j0(p, l, "x", "z", s, t), u[b + 1] = 1 - j0(p, l, "z", "x", s, o);
          break;
        case 4:
          p.set(0, 0, 1), u[b + 0] = 1 - j0(p, l, "x", "y", s, t), u[b + 1] = 1 - j0(p, l, "y", "x", s, n);
          break;
        case 5:
          p.set(0, 0, -1), u[b + 0] = j0(p, l, "x", "y", s, t), u[b + 1] = 1 - j0(p, l, "y", "x", s, n);
          break;
      }
  }
}
function ct(e, t) {
  if (e < 6 || e === 6 && t > 0.06) return e;
  const n = t >= 0.2 ? 24 : t >= 0.11 ? 18 : t >= 0.05 ? 14 : 10;
  return Math.max(e, n);
}
class y extends $t {
  constructor(t = 1, n = 1, o = 1) {
    const a = Math.min(t, n, o), s = Math.max(5e-4, Math.min(a * 0.24, 0.025));
    super(t, n, o, 1, s);
  }
}
class I extends r.CylinderGeometry {
  constructor(t = 1, n = 1, o = 1, a = 32, s = 1, c = !1, i = 0, l = Math.PI * 2) {
    const w = ct(a, Math.max(t, n));
    super(t, n, o, w, s, c, i, l);
  }
}
class G extends r.ConeGeometry {
  constructor(t = 1, n = 1, o = 32, a = 1, s = !1, c = 0, i = Math.PI * 2) {
    super(t, n, o >= 7 ? ct(o, t) : o, a, s, c, i);
  }
}
class m extends r.SphereGeometry {
  constructor(t = 1, n = 32, o = 16, a = 0, s = Math.PI * 2, c = 0, i = Math.PI) {
    const l = n >= 7 ? ct(n, t) : n, w = n >= 7 ? Math.max(o, Math.round(l * 0.7)) : o;
    super(t, l, w, a, s, c, i);
  }
}
class _ extends r.TorusGeometry {
  constructor(t = 1, n = 0.4, o = 12, a = 48, s = Math.PI * 2) {
    const c = o >= 6 ? Math.max(o, n > 0.025 ? 10 : 8) : o, i = a >= 10 ? Math.max(a, Math.round(t * 120), 20) : a;
    super(t, n, c, i, s);
  }
}
const Mt = /* @__PURE__ */ new Map();
function k(e, t) {
  let n = Mt.get(e);
  return n || (n = t(), n.userData.shared = !0, Mt.set(e, n)), n;
}
function d(e, t, n = [0, 0, 0], o, a) {
  const s = new r.Mesh(e, t);
  return s.position.set(n[0], n[1], n[2]), o && s.rotation.set(o[0], o[1], o[2]), a !== void 0 && (typeof a == "number" ? s.scale.setScalar(a) : s.scale.set(a[0], a[1], a[2])), s;
}
const Nt = new r.Vector3(0, 1, 0);
function B(e, t, n, o, a = o, s = 10) {
  const c = new r.Vector3(...t), l = new r.Vector3(...n).clone().sub(c), w = Math.max(1e-4, l.length()), h = new r.Mesh(new I(a, o, w, s), e);
  return h.position.copy(c).addScaledVector(l, 0.5), h.quaternion.setFromUnitVectors(Nt, l.normalize()), h;
}
function q(e, t, n, o, a = o) {
  return [B(e, t, n, o, a), d(new m(o, 12, 8), e, t), d(new m(a, 12, 8), e, n)];
}
function $(e, t = 22, n = 0, o = Math.PI * 2) {
  const a = new r.LatheGeometry(e.map(([s, c]) => new r.Vector2(Math.max(1e-4, s), c)), t, n, o);
  return a.computeVertexNormals(), a;
}
function ge(e, t = 7, n = 0.025, o = 28) {
  const a = $(e, o), s = a.attributes.position, c = e[0][1], i = e[e.length - 1][1];
  for (let l = 0; l < s.count; l++) {
    const w = s.getX(l), h = s.getY(l), M = s.getZ(l), u = Math.atan2(M, w), f = 1 - (h - c) / Math.max(1e-4, i - c), p = 1 + Math.sin(u * t) * n * f * f / Math.max(0.05, Math.hypot(w, M));
    s.setX(l, w * p), s.setZ(l, M * p);
  }
  return a.computeVertexNormals(), a;
}
function ae(e, t, n, o = t * 1.6, a = 0) {
  const s = t / 2, c = new r.Shape();
  c.moveTo(-s, 0), c.lineTo(s, 0), c.quadraticCurveTo(s + a, (e - o) * 0.5, s, e - o), c.lineTo(a * 0.5, e), c.lineTo(-s, e - o * 0.6), c.quadraticCurveTo(-s + a, (e - o) * 0.5, -s, 0);
  const i = Math.min(n * 0.45, s * 0.6), l = new r.ExtrudeGeometry(c, { depth: Math.max(1e-3, n - i * 2), bevelEnabled: !0, bevelThickness: i, bevelSize: i * 0.8, bevelSegments: 1, curveSegments: 6 });
  return l.translate(0, 0, -(n - i * 2) / 2), l;
}
function R0(e, t, n = t * 0.4) {
  const o = new r.ExtrudeGeometry(e, { depth: Math.max(1e-3, t - n * 2), bevelEnabled: !0, bevelThickness: n, bevelSize: n, bevelSegments: 2, curveSegments: 10 });
  return o.translate(0, 0, -(t - n * 2) / 2), o;
}
function ue(e, t, n) {
  const o = new r.Shape(), a = -e / 2, s = -t / 2;
  return o.moveTo(a + n, s), o.lineTo(a + e - n, s), o.quadraticCurveTo(a + e, s, a + e, s + n), o.lineTo(a + e, s + t - n), o.quadraticCurveTo(a + e, s + t, a + e - n, s + t), o.lineTo(a + n, s + t), o.quadraticCurveTo(a, s + t, a, s + t - n), o.lineTo(a, s + n), o.quadraticCurveTo(a, s, a + n, s), o;
}
function ft(e, t, n) {
  const o = new r.Shape(), a = t * 4;
  for (let c = 0; c <= a; c++) {
    const i = c / a * Math.PI * 2, l = c % 4 < 2 ? e : e * 0.8;
    c === 0 ? o.moveTo(Math.cos(i) * l, Math.sin(i) * l) : o.lineTo(Math.cos(i) * l, Math.sin(i) * l);
  }
  const s = new r.Path();
  return s.absarc(0, 0, e * 0.3, 0, Math.PI * 2, !0), o.holes.push(s), R0(o, n, n * 0.2);
}
function He(e, t, n = 3, o = 0.012) {
  const a = new r.Shape();
  a.moveTo(0, 0), a.quadraticCurveTo(e * 0.45, t * 0.95, e, t * 0.55);
  for (let s = 0; s < n; s++) {
    const c = e * (1 - s / n), i = e * (1 - (s + 1) / n), l = t * (0.55 - 0.65 * ((s + 1) / n));
    a.quadraticCurveTo((c + i) / 2, l * 0.2 + t * 0.05, i, Math.max(-t * 0.1, l));
  }
  return a.lineTo(0, 0), R0(a, o, o * 0.3);
}
function Re(e, t, n, o = 0.022, a = 6e-3) {
  const s = new r.Vector3(...t), i = new r.Vector3(...n).clone().sub(s), l = i.length(), w = o * 1.5, h = Math.max(1, Math.round(l / w)), M = new _(o, a, 5, 10), u = new r.Quaternion().setFromUnitVectors(new r.Vector3(1, 0, 0), i.clone().normalize()), f = [];
  for (let p = 0; p < h; p++) {
    const g = new r.Mesh(M, e);
    g.position.copy(s).addScaledVector(i, (p + 0.5) / h), g.quaternion.copy(u), g.rotateX(p % 2 ? Math.PI / 2 : 0), g.scale.set(1.35, 1, 1), f.push(g);
  }
  return f;
}
const pt = /* @__PURE__ */ new Map();
function Yt(e) {
  if (typeof document > "u") return null;
  const t = 256, n = document.createElement("canvas");
  n.width = n.height = t;
  const o = n.getContext("2d");
  if (!o) return null;
  const a = t / 2, s = t * 0.4;
  o.strokeStyle = "#fff", o.fillStyle = "#fff", o.lineCap = "round", o.shadowColor = "rgba(255,255,255,0.9)", o.shadowBlur = 7;
  const c = (u, f, p, g, v = 1) => {
    o.globalAlpha = v, o.lineWidth = f, o.beginPath(), o.arc(a, a, u, p, g), o.stroke();
  }, i = (u, f, p, g, v = 1) => {
    o.globalAlpha = v, o.lineWidth = g, o.beginPath(), o.moveTo(a + Math.cos(p) * u, a + Math.sin(p) * u), o.lineTo(a + Math.cos(p) * f, a + Math.sin(p) * f), o.stroke();
  }, l = (u, f, p) => {
    o.globalAlpha = 1;
    const g = a + Math.cos(f) * u, v = a + Math.sin(f) * u;
    o.beginPath(), o.moveTo(g + Math.cos(f) * p, v + Math.sin(f) * p), o.lineTo(g + Math.cos(f + Math.PI / 2) * p * 0.6, v + Math.sin(f + Math.PI / 2) * p * 0.6), o.lineTo(g - Math.cos(f) * p, v - Math.sin(f) * p), o.lineTo(g - Math.cos(f + Math.PI / 2) * p * 0.6, v - Math.sin(f + Math.PI / 2) * p * 0.6), o.closePath(), o.fill();
  };
  o.shadowBlur = 0;
  const w = o.createRadialGradient(a, a, 0, a, a, s);
  w.addColorStop(0, "rgba(255,255,255,0.0)"), w.addColorStop(0.7, "rgba(255,255,255,0.05)"), w.addColorStop(1, "rgba(255,255,255,0.16)"), o.fillStyle = w, o.beginPath(), o.arc(a, a, s, 0, Math.PI * 2), o.fill(), o.fillStyle = "#fff", o.shadowBlur = 7;
  const h = Math.PI * 2;
  if (e === "glow") {
    o.clearRect(0, 0, t, t), o.shadowBlur = 0;
    const u = o.createRadialGradient(a, a, 0, a, a, t / 2);
    u.addColorStop(0, "rgba(255,255,255,0.95)"), u.addColorStop(0.25, "rgba(255,255,255,0.55)"), u.addColorStop(0.6, "rgba(255,255,255,0.14)"), u.addColorStop(1, "rgba(255,255,255,0)"), o.fillStyle = u, o.fillRect(0, 0, t, t);
  } else if (e === "rune") {
    c(s, 3, 0, h), c(s * 0.9, 1.6, 0, h, 0.75), c(s * 0.62, 2, 0, h, 0.85);
    const u = 14;
    for (let f = 0; f < u; f++) {
      const p = f / u * h, g = s * 0.76, v = a + Math.cos(p) * g, b = a + Math.sin(p) * g, S = (f * 7 + 3) % 5;
      o.save(), o.translate(v, b), o.rotate(p + Math.PI / 2), o.globalAlpha = 0.95, o.lineWidth = 2, o.beginPath(), o.moveTo(0, -7), o.lineTo(0, 7), S === 0 && (o.moveTo(0, -7), o.lineTo(5, -2)), S === 1 && (o.moveTo(0, -3), o.lineTo(-5, -7), o.moveTo(0, 1), o.lineTo(5, -3)), S === 2 && (o.moveTo(-5, -4), o.lineTo(5, 4)), S === 3 && (o.moveTo(0, -7), o.lineTo(5, -3), o.lineTo(0, 1)), S === 4 && (o.moveTo(-5, 0), o.lineTo(0, -5), o.lineTo(5, 0)), o.stroke(), o.restore();
    }
    o.globalAlpha = 0.7, o.lineWidth = 1.6, o.beginPath();
    for (let f = 0; f <= 7; f++) {
      const p = f * 3 % 7 / 7 * h - Math.PI / 2, g = a + Math.cos(p) * s * 0.6, v = a + Math.sin(p) * s * 0.6;
      f === 0 ? o.moveTo(g, v) : o.lineTo(g, v);
    }
    o.stroke();
    for (let f = 0; f < 4; f++) l(s + 9, f / 4 * h + Math.PI / 4, 6);
  } else if (e === "status")
    for (let u = 0; u < 3; u++) c(s, 4, u / 3 * h + 0.22, (u + 1) / 3 * h - 0.22);
  else if (e === "ally") {
    c(s, 3.5, 0, h), c(s * 0.84, 1.5, 0, h, 0.45);
    for (let u = 0; u < 4; u++) i(s + 3, s + 13, u / 4 * h + Math.PI / 4, 3);
  } else if (e === "elite") {
    c(s, 3, 0, h), c(s * 0.86, 1.5, 0, h, 0.6);
    for (let u = 0; u < 8; u++) i(s * 0.86, s, u / 8 * h, 2, 0.8);
    for (let u = 0; u < 4; u++) l(s + 8, u / 4 * h, 7);
  } else if (e === "boss") {
    c(s, 3.5, 0, h), c(s * 0.82, 2, 0, h, 0.7);
    for (let u = 0; u < 24; u++) i(s * 0.84, s * (u % 3 === 0 ? 0.98 : 0.92), u / 24 * h, u % 3 === 0 ? 2.5 : 1.5, 0.85);
  } else if (e === "upgrade")
    for (let u = 0; u < 18; u++) c(s, 3, u / 18 * h, u / 18 * h + 0.18, 0.9);
  else
    for (let u = 0; u < 4; u++) {
      const f = u / 4 * h + Math.PI / 4;
      c(s, 4, f - 0.32, f + 0.32);
    }
  const M = new r.CanvasTexture(n);
  return M.colorSpace = r.SRGBColorSpace, M.anisotropy = 4, M;
}
function Gt(e) {
  let t = pt.get(e) ?? null;
  if (!t) {
    try {
      t = Yt(e);
    } catch {
      t = null;
    }
    t && pt.set(e, t);
  }
  return t;
}
function ho() {
  return Gt("glow");
}
function be(e, t, n, o = 0.8) {
  const a = Gt(e), s = t instanceof r.Color ? t.clone() : new r.Color(t);
  if (!a)
    return new r.Mesh(
      new r.RingGeometry(n * 0.9, n, 24),
      new r.MeshBasicMaterial({ color: s, side: r.DoubleSide, forceSinglePass: !0, transparent: !0, opacity: o, depthWrite: !1 })
    );
  const c = n / 0.4 * 1, i = new r.MeshBasicMaterial({
    color: s,
    map: a,
    side: r.DoubleSide,
    forceSinglePass: !0,
    transparent: !0,
    opacity: o,
    depthWrite: !1,
    polygonOffset: !0,
    polygonOffsetFactor: -1
  });
  return new r.Mesh(new r.PlaneGeometry(c, c), i);
}
const mt = /* @__PURE__ */ new Map();
function Xt(e) {
  if (typeof document > "u") return null;
  const t = 128, n = document.createElement("canvas");
  n.width = n.height = t;
  const o = n.getContext("2d");
  if (!o) return null;
  o.strokeStyle = "#fff", o.fillStyle = "#fff", o.lineCap = "square";
  const a = 10;
  if (e === "danger") {
    o.save(), o.beginPath(), o.rect(a, a, t - 2 * a, t - 2 * a), o.clip(), o.globalAlpha = 0.28, o.lineWidth = 3;
    for (let i = -t; i < t * 2; i += 16)
      o.beginPath(), o.moveTo(i, 0), o.lineTo(i - t, t), o.stroke();
    o.restore(), o.globalAlpha = 0.55, o.lineWidth = 2, o.strokeRect(a, a, t - 2 * a, t - 2 * a), o.globalAlpha = 1, o.lineWidth = 5;
    const c = 20;
    for (const [i, l, w, h] of [[a, a, 1, 1], [t - a, a, -1, 1], [a, t - a, 1, -1], [t - a, t - a, -1, -1]])
      o.beginPath(), o.moveTo(i + w * c, l), o.lineTo(i, l), o.lineTo(i, l + h * c), o.stroke();
  } else if (e === "hover") {
    o.lineWidth = 4;
    const c = 22;
    for (const [i, l, w, h] of [[a, a, 1, 1], [t - a, a, -1, 1], [a, t - a, 1, -1], [t - a, t - a, -1, -1]])
      o.beginPath(), o.moveTo(i + w * c, l), o.lineTo(i, l), o.lineTo(i, l + h * c), o.stroke();
  } else if (e === "aoe")
    o.globalAlpha = 0.14, o.fillRect(a, a, t - 2 * a, t - 2 * a), o.globalAlpha = 0.85, o.lineWidth = 3, o.setLineDash([10, 8]), o.strokeRect(a, a, t - 2 * a, t - 2 * a);
  else if (e === "hazard_cracked") {
    const c = t / 2;
    o.globalAlpha = 0.22, o.fillRect(a, a, t - 2 * a, t - 2 * a), o.globalAlpha = 0.92, o.lineWidth = 3, o.strokeRect(a, a, t - 2 * a, t - 2 * a), o.lineCap = "round";
    const i = 6;
    for (let l = 0; l < i; l++) {
      const w = l / i * Math.PI * 2 + 0.28, h = t * 0.2, M = t * 0.39;
      o.lineWidth = 2.6, o.beginPath(), o.moveTo(c, c), o.lineTo(c + Math.cos(w + 0.14) * h, c + Math.sin(w + 0.14) * h), o.lineTo(c + Math.cos(w - 0.08) * M, c + Math.sin(w - 0.08) * M), o.stroke();
    }
  } else if (e === "hazard_rune") {
    const c = t / 2, i = t * 0.34;
    o.globalAlpha = 0.92, o.lineWidth = 3, o.beginPath(), o.arc(c, c, i, 0, Math.PI * 2), o.stroke(), o.globalAlpha = 0.65, o.lineWidth = 1.8, o.beginPath(), o.arc(c, c, i * 0.68, 0, Math.PI * 2), o.stroke(), o.globalAlpha = 0.95, o.lineWidth = 2.5;
    for (let l = 0; l < 4; l++) {
      const w = l / 4 * Math.PI * 2, h = c + Math.cos(w) * i, M = c + Math.sin(w) * i;
      o.beginPath(), o.moveTo(h + Math.cos(w) * 9, M + Math.sin(w) * 9), o.lineTo(h + Math.cos(w + 2.4) * 7, M + Math.sin(w + 2.4) * 7), o.moveTo(h + Math.cos(w) * 9, M + Math.sin(w) * 9), o.lineTo(h + Math.cos(w - 2.4) * 7, M + Math.sin(w - 2.4) * 7), o.stroke();
    }
  } else
    o.globalAlpha = 1, o.beginPath(), o.moveTo(t / 2, t / 2 - 14), o.lineTo(t / 2 + 10, t / 2), o.lineTo(t / 2, t / 2 + 14), o.lineTo(t / 2 - 10, t / 2), o.closePath(), o.fill();
  const s = new r.CanvasTexture(n);
  return s.colorSpace = r.SRGBColorSpace, s.anisotropy = 4, s;
}
function wo(e, t, n = 1, o = 0.7) {
  let a = mt.get(e) ?? null;
  if (!a) {
    try {
      a = Xt(e);
    } catch {
      a = null;
    }
    a && mt.set(e, a);
  }
  const s = new r.MeshBasicMaterial({
    color: new r.Color(t),
    map: a ?? void 0,
    side: r.DoubleSide,
    forceSinglePass: !0,
    transparent: !0,
    opacity: a ? o : o * 0.4,
    depthWrite: !1,
    polygonOffset: !0,
    polygonOffsetFactor: -1
  });
  return new r.Mesh(new r.PlaneGeometry(n, n), s);
}
let Be;
function Zt() {
  if (typeof document > "u") return null;
  const e = 128, t = document.createElement("canvas");
  t.width = t.height = e;
  const n = t.getContext("2d");
  if (!n) return null;
  n.fillStyle = "#fff", n.shadowColor = "rgba(255, 255, 255, 0.7)", n.shadowBlur = 5;
  const o = (s, c, i) => {
    n.save(), n.translate(s, c), n.rotate(i), n.beginPath(), n.moveTo(0, -21), n.bezierCurveTo(10, -21, 12, -10, 10, -1), n.bezierCurveTo(8, 3, 5, 4, 0, 4), n.bezierCurveTo(-5, 4, -8, 3, -10, -1), n.bezierCurveTo(-12, -10, -10, -21, 0, -21), n.closePath(), n.fill(), n.beginPath(), n.moveTo(-7, 9), n.lineTo(7, 9), n.quadraticCurveTo(8, 19, 0, 20), n.quadraticCurveTo(-8, 19, -7, 9), n.closePath(), n.fill(), n.restore();
  };
  o(e * 0.36, e * 0.42, -0.1), o(e * 0.64, e * 0.58, 0.1);
  const a = new r.CanvasTexture(t);
  return a.colorSpace = r.SRGBColorSpace, a.anisotropy = 4, a;
}
function uo(e, t = 0.6, n = 0, o = !1) {
  if (Be === void 0)
    try {
      Be = Zt();
    } catch {
      Be = null;
    }
  const a = e instanceof r.Color ? e.clone() : new r.Color(e), s = new r.MeshBasicMaterial({
    color: a,
    map: Be ?? void 0,
    side: r.DoubleSide,
    forceSinglePass: !0,
    transparent: !0,
    opacity: Be ? t : t * 0.45,
    depthWrite: !1,
    polygonOffset: !0,
    polygonOffsetFactor: -1
  }), c = new r.Mesh(new r.PlaneGeometry(0.62, 0.62), s);
  return c.rotation.order = "YXZ", c.rotation.x = -Math.PI / 2, c.rotation.y = n, o && (c.scale.x = -1), c;
}
function Kt(e) {
  let t = e >>> 0 || 1;
  return () => {
    t |= 0, t = t + 1831565813 | 0;
    let n = Math.imul(t ^ t >>> 15, 1 | t);
    return n = n + Math.imul(n ^ n >>> 7, 61 | n) ^ n, ((n ^ n >>> 14) >>> 0) / 4294967296;
  };
}
const Me = /* @__PURE__ */ new Map();
function xe(e, t, n, o, a) {
  const s = new Uint8Array(e * e * 4), c = new Uint8Array(e * e * 4), i = (w, h) => {
    const M = (w % e + e) % e, u = (h % e + e) % e;
    return t[u * e + M];
  };
  for (let w = 0; w < e; w++)
    for (let h = 0; h < e; h++) {
      const M = i(h - 1, w), u = i(h + 1, w), f = i(h, w - 1), p = i(h, w + 1), g = (M - u) * a, v = (f - p) * a, b = 1, S = Math.hypot(g, v, b) || 1, T = (w * e + h) * 4;
      s[T] = Math.round((g / S * 0.5 + 0.5) * 255), s[T + 1] = Math.round((v / S * 0.5 + 0.5) * 255), s[T + 2] = Math.round((b / S * 0.5 + 0.5) * 255), s[T + 3] = 255;
      const x = i(h, w), P = Math.max(0.08, Math.min(1, n + (0.5 - x) * o)), A = Math.round(P * 255);
      c[T] = c[T + 1] = c[T + 2] = A, c[T + 3] = 255;
    }
  const l = (w) => {
    const h = new r.DataTexture(w, e, e, r.RGBAFormat);
    return h.wrapS = h.wrapT = r.RepeatWrapping, h.magFilter = r.LinearFilter, h.minFilter = r.LinearMipmapLinearFilter, h.generateMipmaps = !0, h.needsUpdate = !0, h;
  };
  return {
    normal: l(s),
    roughness: l(c)
  };
}
function Jt(e) {
  const t = Me.get(e);
  if (t) return t;
  const n = 128, o = new Float32Array(n * n), a = Kt(
    e === "metal" ? 101 : e === "wood" ? 202 : e === "leather" ? 303 : e === "stone" ? 404 : e === "bone" ? 505 : 606
  );
  if (e === "metal") {
    for (let i = 0; i < n; i++) {
      const l = (a() - 0.5) * 0.08;
      for (let w = 0; w < n; w++) {
        const h = w / n * Math.PI * 2, M = i / n * Math.PI * 2, u = Math.sin(h * 4 + Math.cos(M * 3)) * Math.cos(M * 5 + Math.sin(h * 2)) * 0.14;
        o[i * n + w] = 0.55 + u + l + (a() - 0.5) * 0.05;
      }
    }
    for (let i = 0; i < 28; i++) {
      let l = a() * n, w = a() * n;
      const h = (a() - 0.5) * 1.4, M = 8 + a() * 24;
      for (let u = 0; u < M; u++) {
        const f = (Math.floor(l) % n + n) % n, p = (Math.floor(w) % n + n) % n;
        o[p * n + f] -= 0.25, l += Math.cos(h), w += Math.sin(h);
      }
    }
    const c = xe(n, o, 0.42, 0.34, 1.8);
    return Me.set(e, c), c;
  }
  if (e === "wood") {
    const c = new Float32Array(n);
    for (let l = 0; l < n; l++) c[l] = a();
    for (let l = 0; l < n; l++)
      for (let w = 0; w < n; w++) {
        const h = w / n, M = l / n, u = Math.sin(h * Math.PI * 4) * 0.025 + Math.cos(h * Math.PI * 2 + M * 6) * 0.015, f = (Math.floor((M + u) * n) % n + n) % n, p = Math.pow(Math.abs(Math.sin((M + u) * 16 * Math.PI + c[f] * 2)), 8);
        o[l * n + w] = 0.65 - p * 0.35 + (c[f] - 0.5) * 0.14 + (a() - 0.5) * 0.04;
      }
    const i = xe(n, o, 0.82, 0.24, 2.2);
    return Me.set(e, i), i;
  }
  if (e === "leather") {
    for (let i = 0; i < n; i++)
      for (let l = 0; l < n; l++) {
        const w = l / n * Math.PI * 2, h = i / n * Math.PI * 2, M = Math.sin(w * 11 + Math.sin(h * 7)) * Math.cos(h * 11 + Math.cos(w * 5)) * 0.18, u = Math.abs(Math.sin(w * 3 + h * 2)) < 0.08 ? -0.18 : 0;
        o[i * n + l] = 0.55 + M + u + (a() - 0.5) * 0.08;
      }
    const c = xe(n, o, 0.78, 0.26, 2);
    return Me.set(e, c), c;
  }
  if (e === "bone") {
    for (let i = 0; i < n; i++)
      for (let l = 0; l < n; l++) {
        const w = l / n * Math.PI * 2, h = i / n * Math.PI * 2, M = Math.sin(w * 14) * 0.08 + Math.cos(h * 4) * 0.06, u = a() < 0.03 ? -0.25 : 0;
        o[i * n + l] = 0.6 + M + u + (a() - 0.5) * 0.06;
      }
    const c = xe(n, o, 0.64, 0.28, 1.5);
    return Me.set(e, c), c;
  }
  if (e === "cloth") {
    for (let i = 0; i < n; i++)
      for (let l = 0; l < n; l++) {
        const w = Math.sin(l / n * Math.PI * 32) * 0.12, h = Math.sin(i / n * Math.PI * 32) * 0.12;
        o[i * n + l] = 0.55 + w + h + (a() - 0.5) * 0.05;
      }
    const c = xe(n, o, 0.88, 0.16, 1.4);
    return Me.set(e, c), c;
  }
  for (let c = 0; c < n; c++)
    for (let i = 0; i < n; i++) {
      const l = i / n * Math.PI * 2, w = c / n * Math.PI * 2, h = Math.sin(l * 5 + Math.cos(w * 4) * 1.5) * Math.cos(w * 6 + Math.sin(l * 3) * 1.5) * 0.22, M = (a() - 0.5) * 0.16;
      o[c * n + i] = 0.55 + h + M;
    }
  const s = xe(n, o, 0.88, 0.22, 2.4);
  return Me.set(e, s), s;
}
function h0(e, t, n, o = {}) {
  return k(`pbr_${e}`, () => {
    const a = Jt(t), s = o.normalScale ?? (t === "metal" ? 0.35 : t === "cloth" ? 0.3 : 0.55);
    return new r.MeshStandardMaterial({
      color: n,
      normalMap: a.normal,
      normalScale: new r.Vector2(s, s),
      roughnessMap: a.roughness,
      roughness: o.roughness ?? (t === "metal" ? 0.85 : 1),
      metalness: o.metalness ?? (t === "metal" ? 0.78 : 0.04),
      ...o.emissive !== void 0 ? { emissive: o.emissive, emissiveIntensity: o.emissiveIntensity ?? 0.5 } : {}
    });
  });
}
function At(e) {
  const t = e.toLowerCase();
  return t.includes("staff") || t.includes("rod") ? "staff" : t.includes("bow") ? "bow" : t.includes("dagger") || t.includes("dirk") || t.includes("sai") || t.includes("shiv") ? "dagger" : t.includes("rapier") || t.includes("foil") || t.includes("sabre") ? "rapier" : t.includes("greatsword") || t.includes("claymore") ? "greatsword" : t.includes("axe") || t.includes("halberd") || t.includes("cleaver") ? "axe" : t.includes("hammer") || t.includes("maul") ? "hammer" : t.includes("mace") || t.includes("flail") || t.includes("cudgel") || t.includes("morningstar") ? "mace" : t.includes("glaive") ? "glaive" : t.includes("spear") || t.includes("lance") || t.includes("pike") ? "spear" : "sword";
}
function Qt(e, t, n, o = !1) {
  const a = new r.Shape();
  return o ? (a.moveTo(-e * 0.5, -t * 0.45), a.quadraticCurveTo(-e * 0.18, -t * 0.14, 0, -t * 0.16), a.quadraticCurveTo(e * 0.18, -t * 0.14, e * 0.5, -t * 0.45), a.quadraticCurveTo(e * 0.62, 0, e * 0.5, t * 0.45), a.quadraticCurveTo(e * 0.18, t * 0.14, 0, t * 0.16), a.quadraticCurveTo(-e * 0.18, t * 0.14, -e * 0.5, t * 0.45), a.quadraticCurveTo(-e * 0.62, 0, -e * 0.5, -t * 0.45)) : (a.moveTo(-e * 0.12, -t * 0.22), a.lineTo(e * 0.1, -t * 0.18), a.quadraticCurveTo(e * 0.35, -t * 0.25, e * 0.62, -t * 0.5), a.quadraticCurveTo(e * 0.78, 0, e * 0.62, t * 0.5), a.quadraticCurveTo(e * 0.35, t * 0.25, e * 0.1, t * 0.18), a.lineTo(-e * 0.12, t * 0.22), a.lineTo(-e * 0.24, 0.06), a.lineTo(-e * 0.24, -0.06), a.closePath()), R0(a, n, n * 0.38);
}
function en(e, t, n) {
  const o = new r.Shape();
  return o.moveTo(-t * 0.35, 0), o.lineTo(t * 0.35, 0), o.quadraticCurveTo(t * 0.65, e * 0.55, t * 0.22, e * 0.88), o.lineTo(0, e), o.quadraticCurveTo(-t * 0.28, e * 0.65, -t * 0.35, 0), R0(o, n, n * 0.38);
}
function We(e) {
  const t = new r.Group(), n = At(e.templateId), o = e.level ?? 0, a = e.isArtifact ?? e.templateId.startsWith("artifact_"), s = o >= 2 || a, c = o >= 1 || a, i = e.tintHex !== void 0 && o === 0 && !a ? h0(`wp_tint_${e.tintHex}`, "metal", e.tintHex, { metalness: 0.72, roughness: 0.38 }) : h0("wp_steel", "metal", 11845321, { metalness: 0.82, roughness: 0.32 }), l = h0("wp_dark_steel", "metal", 5397350, { metalness: 0.76, roughness: 0.44 }), w = h0("wp_ash_wood", "wood", 6044706, { metalness: 0.02, roughness: 0.84 }), h = h0("wp_leather_grip", "leather", 3875606, { metalness: 0.04, roughness: 0.86 }), M = s ? h0("wp_gold_trim", "metal", 14067266, { metalness: 0.86, roughness: 0.26 }) : h0("wp_bronze_trim", "metal", 10187320, { metalness: 0.76, roughness: 0.38 }), u = a ? k("wp_gem_artifact", () => new r.MeshStandardMaterial({ color: 16096779, emissive: 14251782, emissiveIntensity: 0.85, roughness: 0.18, metalness: 0.3 })) : k("wp_gem_rare", () => new r.MeshStandardMaterial({ color: 3718648, emissive: 165063, emissiveIntensity: 0.6, roughness: 0.2, metalness: 0.3 })), f = (p = 0.13, g = 0.021, v = -0.02) => {
    const b = d(new I(g, g * 1.06, p, 10), h, [0, v, 0]), S = v - p / 2 - 0.022, T = d(
      s ? new r.OctahedronGeometry(g * 1.65, 0) : new m(g * 1.45, 10, 8),
      M,
      [0, S, 0],
      void 0,
      [1, 0.85, 0.95]
    );
    if (t.add(b, T), c)
      for (const x of [-p * 0.25, p * 0.25])
        t.add(d(new _(g * 1.08, 5e-3, 6, 12), M, [0, v + x, 0], [Math.PI / 2, 0, 0]));
  };
  if (e.templateId === "studded_gloves") {
    t.name = "studded_gloves", t.add(d(new y(0.16, 0.2, 0.1), h, [0, 0.08, 0])), t.add(d(new y(0.18, 0.065, 0.11), l, [0, -0.015, 0]));
    for (let p = 0; p < 4; p++)
      t.add(d(new m(0.03, 8, 6), h, [-0.06 + p * 0.04, 0.19, 0])), t.add(d(new m(0.012, 8, 6), i, [-0.06 + p * 0.04, 0.13, 0.055]));
    t.add(d(new m(0.045, 8, 6), h, [0.105, 0.07, 0]));
  } else if (n === "staff") {
    const p = d(new I(0.022, 0.028, 0.92, 10), w, [0, 0.06, 0]), g = d(new I(0.028, 0.028, 0.18, 10), h, [0, 0, 0]), v = d(new I(0.036, 0.026, 0.1, 10), M, [0, 0.48, 0]), b = d(new G(0.026, 0.07, 8), l, [0, -0.43, 0], [Math.PI, 0, 0]);
    for (const x of [-1, 1]) {
      const P = d(new y(0.016, 0.13, 0.018), M, [x * 0.052, 0.56, 0], [0, 0, x * 0.25]);
      t.add(P);
    }
    const S = d(new r.OctahedronGeometry(0.078, s ? 1 : 0), a ? u : k("wp_staff_orb", () => new r.MeshStandardMaterial({ color: 6333946, emissive: 2450411, emissiveIntensity: 0.7, roughness: 0.22 })), [0, 0.6, 0]), T = new r.Object3D();
    T.name = "projectileTip", T.position.set(0, 0.64, 0), t.add(p, g, v, b, S, T), s && t.add(d(new _(0.11, 0.011, 6, 16), M, [0, 0.6, 0], [0.65, 0.3, 0]));
  } else if (n === "dagger") {
    f(0.1, 0.018, -0.02);
    const p = d(new y(0.11, 0.022, 0.036), M, [0, 0.036, 0]), g = d(ae(0.28, 0.048, 0.015, 0.095, s ? 0.014 : 0), i, [0, 0.046, 0]);
    t.add(p, g), c && t.add(d(new y(0.014, 0.12, 0.018), l, [0, 0.14, 0]));
  } else if (n === "rapier") {
    f(0.12, 0.018, -0.02);
    const p = d(new _(0.055, 0.011, 6, 14, Math.PI * 1.4), M, [0, 0.04, 0.015], [0, Math.PI / 2, -0.4]), g = d(new y(0.16, 0.018, 0.024), M, [0, 0.042, 0]), v = d(ae(0.56, 0.032, 0.012, 0.12), i, [0, 0.05, 0]);
    t.add(p, g, v);
  } else if (n === "greatsword" || n === "sword") {
    const p = n === "greatsword";
    f(p ? 0.17 : 0.12, p ? 0.022 : 0.019, p ? -0.04 : -0.02);
    const g = p ? 0.055 : 0.045, v = p ? 0.24 : 0.18, b = d(new y(v, 0.03, 0.044), M, [0, g, 0]);
    for (const A of [-1, 1])
      t.add(d(new G(0.018, 0.045, 6), M, [A * (v * 0.5 + 0.012), g + 0.01, 0], [0, 0, -A * 1.2]));
    const S = p ? 0.72 : 0.5, T = p ? 0.095 : 0.068, x = d(ae(S, T, p ? 0.022 : 0.018, T * 1.7), i, [0, g + 0.01, 0]), P = d(new y(T * 0.24, S * 0.62, p ? 0.025 : 0.02), l, [0, g + S * 0.34, 0]);
    t.add(b, x, P), s && t.add(d(new r.OctahedronGeometry(0.024, 0), u, [0, g, 0.022]));
  } else if (n === "axe") {
    const p = d(new I(0.022, 0.025, 0.62, 10), w, [0, 0.14, 0]), g = d(new I(0.027, 0.027, 0.16, 10), h, [0, -0.02, 0]), v = d(new I(0.034, 0.032, 0.07, 10), M, [0, 0.39, 0]), b = d(Qt(0.22, 0.21, 0.032, s), i, [0.02, 0.39, 0]), S = d(new G(0.022, 0.08, 6), l, [0, 0.48, 0]);
    t.add(p, g, v, b, S), c && t.add(d(new G(0.025, 0.06, 8), M, [0, -0.19, 0], [Math.PI, 0, 0]));
  } else if (n === "hammer") {
    const p = d(new I(0.023, 0.026, 0.64, 10), w, [0, 0.15, 0]), g = d(new I(0.028, 0.028, 0.16, 10), h, [0, -0.02, 0]), v = d(new I(0.036, 0.034, 0.09, 10), M, [0, 0.4, 0]), b = d(new y(0.21, 0.11, 0.11), l, [0, 0.41, 0]), S = d(new y(0.04, 0.125, 0.125), i, [0.1, 0.41, 0]), T = d(new G(0.032, 0.11, 6), i, [-0.14, 0.41, 0], [0, 0, Math.PI / 2]);
    t.add(p, g, v, b, S, T), s && t.add(d(new G(0.026, 0.075, 6), M, [0, 0.5, 0]));
  } else if (n === "mace") {
    const p = d(new I(0.022, 0.024, 0.54, 10), w, [0, 0.12, 0]), g = d(new I(0.027, 0.027, 0.15, 10), h, [0, -0.02, 0]), v = d(new m(0.032, 10, 8), M, [0, -0.15, 0]), b = d(new I(0.04, 0.032, 0.13, 10), l, [0, 0.36, 0]);
    t.add(p, g, v, b);
    const S = s ? 6 : 4;
    for (let T = 0; T < S; T++) {
      const x = T / S * Math.PI * 2, P = d(new y(0.014, 0.135, 0.055), i, [Math.sin(x) * 0.042, 0.36, Math.cos(x) * 0.042], [0, x, 0]);
      t.add(P);
    }
    t.add(d(new G(0.026, 0.07, 6), M, [0, 0.45, 0]));
  } else if (n === "spear" || n === "glaive") {
    const p = d(new I(0.02, 0.022, 0.94, 10), w, [0, 0.2, 0]), g = d(new I(0.025, 0.025, 0.18, 10), h, [0, 0, 0]), v = d(new I(0.028, 0.023, 0.08, 10), M, [0, 0.65, 0]), b = n === "glaive" ? d(en(0.32, 0.085, 0.018), i, [0, 0.68, 0]) : d(ae(0.26, 0.068, 0.02, 0.18), i, [0, 0.68, 0]), S = d(new G(0.022, 0.06, 6), l, [0, -0.29, 0], [Math.PI, 0, 0]);
    t.add(p, g, v, b, S);
  } else if (n === "bow") {
    const p = [[0, 0.24, -0.11], [0, 0.14, -0.03], [0, 0, 0], [0, -0.14, -0.03], [0, -0.24, -0.11]];
    for (let v = 0; v < 4; v++)
      t.add(B(w, p[v], p[v + 1], v === 0 || v === 3 ? 0.013 : 0.022, 0.022));
    t.add(d(new I(0.026, 0.026, 0.1, 10), h, [0, 0, 0])), t.add(B(k("wp_bowstring", () => new r.MeshStandardMaterial({ color: 15067115, roughness: 0.5 })), p[0], p[4], 4e-3, 4e-3, 5));
    const g = new r.Object3D();
    if (g.name = "projectileTip", g.position.set(0, 0, 0.08), t.add(g), s)
      for (const v of [p[0], p[4]])
        t.add(d(new m(0.018, 8, 6), M, v));
  }
  return e.scale && e.scale !== 1 && t.scale.setScalar(e.scale), t;
}
function tn(e, t) {
  const n = new r.Group(), o = e >= 4 ? h0("armor_gold_trim", "metal", 13936194, { metalness: 0.84, roughness: 0.28 }) : h0("armor_bronze_trim", "metal", 10252856, { metalness: 0.72, roughness: 0.38 }), a = h0("armor_leather_strap", "leather", 4335896, { metalness: 0.04, roughness: 0.86 }), s = d(
    $([[0.105, 0.04], [0.115, 0.09], [0.145, 0.18], [0.135, 0.27], [0.085, 0.3]], 16),
    t,
    [0, 0, 0],
    void 0,
    [1.1, 1, 0.74]
  ), c = d(new _(0.105, 0.018, 8, 16), o, [0, 0.285, 0], [Math.PI / 2, 0, 0], [1.05, 0.78, 1]), i = d(new _(0.118, 0.016, 8, 16), a, [0, 0.09, 0], [Math.PI / 2, 0, 0], [1.08, 0.76, 1]), l = d(new y(0.045, 0.036, 0.025), o, [0, 0.09, 0.09]);
  n.add(s, c, i, l);
  for (const w of [-1, 1]) {
    const h = d(new m(0.072 + e * 4e-3, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65), t, [w * 0.145, 0.26, 0], [0, 0, -w * 0.25], [1.05, 0.8, 0.95]);
    if (n.add(h), e >= 3) {
      const M = d(new _(0.068, 0.01, 6, 12, Math.PI), o, [w * 0.145, 0.23, 0], [0.4, w * 0.2, -w * 0.25]);
      n.add(M);
    }
  }
  return n;
}
function nn(e, t) {
  if (!e.startsWith("artifact_")) return null;
  const n = new r.Group(), o = k("legendary_iron", () => new r.MeshStandardMaterial({ color: 4474962, metalness: 0.7, roughness: 0.45 })), a = k("legendary_brass", () => new r.MeshStandardMaterial({ color: 10909745, metalness: 0.75, roughness: 0.35 })), s = k("legendary_dark", () => new r.MeshStandardMaterial({ color: 3156524, roughness: 0.8 })), c = (l, w, h, M, u, f, p = 0) => n.add(d(new y(l, w, h), M, [u, f, p])), i = (l, w, h, M, u, f, p = 0) => n.add(d(new I(l, w, h, 12), M, [u, f, p]));
  switch (e) {
    case "artifact_stormglass":
      n.add(d($([[0, 0.025], [0.1, 0.025], [0.13, 0.09], [0.1, 0.19], [0.045, 0.26], [0.045, 0.31]], 16), t)), i(0.055, 0.05, 0.035, o, 0, 0.32), c(0.025, 0.13, 0.015, a, 0, 0.14, 0.11);
      break;
    case "artifact_gloamreaver":
      i(0.14, 0.14, 0.045, s, 0, 0.055), n.add(d(new _(0.12, 0.014, 6, 20), t, [0, 0.08, 0], [Math.PI / 2, 0, 0])), n.add(d(new _(0.065, 0.025, 6, 16, Math.PI * 1.3), t, [0, 0.085, 0], [Math.PI / 2, 0, -0.4]));
      break;
    case "artifact_governor":
      i(0.12, 0.12, 0.055, a, 0, 0.07);
      for (let l = 0; l < 8; l++) {
        const w = l * Math.PI / 4;
        n.add(d(new y(0.05, 0.055, 0.045), a, [Math.cos(w) * 0.13, 0.07, Math.sin(w) * 0.13], [0, -w, 0]));
      }
      i(0.045, 0.045, 0.025, t, 0, 0.11);
      break;
    case "artifact_prism":
      n.add(d(new r.ConeGeometry(0.17, 0.32, 3), t, [0, 0.18, 0], [0, Math.PI / 6, 0]));
      break;
    case "artifact_emberbox":
      c(0.27, 0.18, 0.2, s, 0, 0.12), c(0.29, 0.045, 0.22, a, 0, 0.23), c(0.055, 0.065, 0.025, t, 0, 0.15, 0.11);
      break;
    case "artifact_brinkdancer":
      c(0.3, 0.035, 0.12, t, 0, 0.055), n.add(d(new y(0.08, 0.035, 0.2), t, [-0.04, 0.065, 0.1], [0, -0.45, 0])), i(0.04, 0.04, 0.025, a, 0, 0.08);
      break;
    case "artifact_emberwake":
      i(0.1, 0.12, 0.05, o, 0, 0.04), i(0.085, 0.1, 0.2, t, 0, 0.16), i(0.11, 0.085, 0.035, o, 0, 0.275), n.add(d(new _(0.075, 0.012, 6, 14, Math.PI), a, [0, 0.29, 0]));
      for (const l of [-0.065, 0.065]) c(0.018, 0.2, 0.018, o, l, 0.16, 0.055);
      break;
    case "artifact_mirrorcloth":
      c(0.25, 0.045, 0.29, t, 0, 0.06), c(0.025, 0.012, 0.23, a, -0.07, 0.09), c(0.025, 0.012, 0.23, a, 0.07, 0.09);
      break;
    case "artifact_ascetic":
      n.add(d($([[0, 0.025], [0.07, 0.025], [0.12, 0.06], [0.15, 0.14], [0.13, 0.14], [0.1, 0.08], [0, 0.065]], 16), t));
      break;
    default:
      return null;
  }
  return n.name = `ground:${e}`, n;
}
const on = /* @__PURE__ */ new Set(["artifact_chains", "artifact_hourglass", "artifact_chalice", "artifact_horn", "artifact_bell", "artifact_lantern", "artifact_censer", "spirit_bow", "holy_tome", "cloak_of_shadows", "lore_page", "throwing_knife", "fishing_spear", "pickaxe", "throwing_bola", "smoke_bomb", "caltrops", "pack_strap", "awakening_spark", "quest_keepsake"]);
function an(e, t) {
  if (!on.has(e) && !e.startsWith("seed_") && !e.startsWith("rune_")) return null;
  const n = new r.Group();
  n.name = `ground:${e}`;
  const o = k("special_item_iron", () => new r.MeshStandardMaterial({ color: 4474962, metalness: 0.7, roughness: 0.45 })), a = k("special_item_brass", () => new r.MeshStandardMaterial({ color: 10909745, metalness: 0.75, roughness: 0.35 })), s = k("special_item_dark", () => new r.MeshStandardMaterial({ color: 3156524, roughness: 0.8 })), c = (l, w, h, M, u, f, p = 0) => n.add(d(new y(l, w, h), M, [u, f, p])), i = (l, w, h, M, u, f, p = 0) => n.add(d(new I(l, w, h, 12), M, [u, f, p]));
  if (e.startsWith("seed_"))
    return n.add(d(new m(0.11, 10, 8), t, [0, 0.1, 0], [0, 0, 0.4], [0.7, 1.15, 0.7])), n.add(d(new m(0.045, 8, 6), s, [0.045, 0.2, 0], [0, 0, -0.6], [0.55, 1, 0.35])), n;
  if (e.startsWith("rune_"))
    return n.add(d(new r.DodecahedronGeometry(0.13, 0), t, [0, 0.1, 0], void 0, [1, 0.65, 0.9])), c(0.022, 0.012, 0.12, a, 0, 0.19), c(0.08, 0.012, 0.02, a, 0, 0.19, 0.02), n;
  switch (e) {
    case "pack_strap":
      n.add(d(new _(0.1, 0.025, 6, 16), s, [0, 0.06, 0], [Math.PI / 2, 0, 0], [1.3, 0.75, 1])), c(0.06, 0.025, 0.04, a, 0.12, 0.07);
      break;
    case "awakening_spark":
      n.add(d(new r.OctahedronGeometry(0.12, 0), t, [0, 0.16, 0], void 0, [0.7, 1.5, 0.7]));
      break;
    case "quest_keepsake":
      i(0.11, 0.11, 0.045, a, 0, 0.06), i(0.075, 0.075, 0.012, t, 0, 0.09), n.add(d(new _(0.035, 0.01, 6, 12), a, [0, 0.075, -0.13], [Math.PI / 2, 0, 0]));
      break;
    case "artifact_chains":
      for (let l = 0; l < 4; l++) n.add(d(new _(0.055, 0.012, 6, 12), t, [-0.12 + l * 0.075, 0.075, 0], [l % 2 ? Math.PI / 3 : Math.PI / 2, 0, 0]));
      break;
    case "artifact_hourglass":
      i(0.105, 0.105, 0.025, a, 0, 0.035), i(0.105, 0.105, 0.025, a, 0, 0.29), n.add(d(new r.ConeGeometry(0.085, 0.12, 12), t, [0, 0.105, 0])), n.add(d(new r.ConeGeometry(0.085, 0.12, 12), t, [0, 0.22, 0], [Math.PI, 0, 0]));
      break;
    case "artifact_chalice":
      i(0.085, 0.085, 0.025, a, 0, 0.035), i(0.025, 0.035, 0.1, a, 0, 0.095), n.add(d($([[0, 0.14], [0.06, 0.14], [0.1, 0.2], [0.11, 0.27], [0.09, 0.27], [0.07, 0.2], [0, 0.18]], 16), t));
      break;
    case "artifact_horn":
      n.add(d(new r.ConeGeometry(0.11, 0.28, 12, 1, !0), t, [0, 0.13, 0], [0, 0, -0.8])), n.add(d(new _(0.105, 0.012, 6, 16), a, [0.1, 0.23, 0], [0, 0, -0.8]));
      break;
    case "artifact_bell":
      n.add(d($([[0, 0.04], [0.13, 0.04], [0.1, 0.09], [0.075, 0.22], [0.035, 0.26], [0, 0.26]], 16), t)), n.add(d(new _(0.035, 0.01, 6, 12), a, [0, 0.28, 0]));
      break;
    case "artifact_lantern":
    case "artifact_censer":
      i(0.1, 0.12, 0.045, o, 0, 0.04), i(0.09, 0.1, 0.16, t, 0, 0.14), i(0.11, 0.08, 0.045, o, 0, 0.24), n.add(d(new _(0.075, 0.012, 6, 14, Math.PI), a, [0, 0.265, 0]));
      for (const l of [-0.065, 0.065]) c(0.018, 0.15, 0.018, o, l, 0.14, 0.06);
      break;
    case "spirit_bow":
      n.add(d(new _(0.16, 0.015, 6, 20, Math.PI), t, [0, 0.1, 0], [Math.PI / 2, 0, 0])), c(0.018, 0.018, 0.31, a, -2e-3, 0.1);
      break;
    case "holy_tome":
      c(0.23, 0.07, 0.29, t, 0, 0.065), c(0.025, 0.015, 0.25, a, -0.08, 0.11), c(0.025, 0.015, 0.14, a, 0.03, 0.11), c(0.1, 0.015, 0.025, a, 0.03, 0.11);
      break;
    case "cloak_of_shadows":
      c(0.27, 0.05, 0.3, t, 0, 0.055), n.add(d(new m(0.09, 10, 8), t, [0, 0.1, -0.09], void 0, [1, 0.5, 0.8]));
      break;
    case "lore_page":
      c(0.22, 0.015, 0.29, t, 0, 0.03);
      for (let l = 0; l < 3; l++) c(0.13 - l * 0.02, 6e-3, 0.01, s, 0, 0.041, -0.07 + l * 0.06);
      break;
    case "throwing_knife":
    case "fishing_spear": {
      const l = e === "fishing_spear";
      n.add(d(new I(0.012, 0.015, l ? 0.4 : 0.13, 8), s, [0, 0.07, 0], [Math.PI / 2, 0, 0])), n.add(d(new r.ConeGeometry(l ? 0.035 : 0.05, l ? 0.12 : 0.2, 4), t, [0, 0.07, l ? -0.24 : -0.13], [-Math.PI / 2, 0, 0]));
      break;
    }
    case "pickaxe":
      n.add(d(new I(0.018, 0.022, 0.42, 8), s, [0, 0.06, 0], [Math.PI / 2, 0, 0]));
      for (const l of [-1, 1]) n.add(d(new r.ConeGeometry(0.045, 0.19, 8), t, [l * 0.095, 0.07, -0.17], [0, 0, -l * Math.PI / 2]));
      break;
    case "throwing_bola":
      for (const l of [-0.12, 0.12]) n.add(d(new m(0.055, 10, 8), t, [l, 0.07, 0]));
      n.add(d(new I(9e-3, 9e-3, 0.24, 6), s, [0, 0.07, 0], [0, 0, Math.PI / 2]));
      break;
    case "smoke_bomb":
      n.add(d(new m(0.11, 12, 8), s, [0, 0.12, 0])), n.add(d(new I(0.012, 0.012, 0.065, 6), a, [0, 0.24, 0], [0, 0, 0.3]));
      break;
    case "caltrops":
      for (const l of [-0.08, 0.08]) n.add(d(new r.ConeGeometry(0.05, 0.15, 4), o, [l, 0.08, 0]));
      break;
  }
  return n;
}
function sn(e, t) {
  const n = new r.Group();
  n.name = `ground:${e}`;
  const o = k("found_brass", () => new r.MeshStandardMaterial({ color: 10909745, metalness: 0.75, roughness: 0.35 })), a = k("found_iron", () => new r.MeshStandardMaterial({ color: 5264734, metalness: 0.7, roughness: 0.45 })), s = k("found_dark", () => new r.MeshStandardMaterial({ color: 2762022, roughness: 0.85 })), c = k("found_clay", () => new r.MeshStandardMaterial({ color: 9198140, roughness: 0.8 })), i = (u, f, p, g, v, b) => n.add(d(new y(u, f, p), g, v, b)), l = (u, f, p, g, v, b) => n.add(d(new I(u, f, p, 14), g, v, b)), w = (u, f, p, g, v) => n.add(d(new _(u, f, 6, 18), p, g, v)), h = [Math.PI / 2, 0, 0], M = (u) => {
    l(0.15, 0.09, 0.1, c, [0, 0.07, 0]), l(0.135, 0.135, 0.015, u, [0, 0.122, 0]);
  };
  switch (e) {
    case "artifact_drain_lantern":
      l(0.12, 0.12, 0.05, o, [0, 0.04, 0]), l(0.085, 0.085, 0.17, t, [0, 0.14, 0]), l(0.05, 0.12, 0.08, o, [0, 0.26, 0]);
      for (let u = 0; u < 4; u++) l(0.011, 0.011, 0.18, o, [Math.cos(u * 1.571 + 0.78) * 0.1, 0.14, Math.sin(u * 1.571 + 0.78) * 0.1]);
      w(0.05, 0.011, a, [0, 0.33, 0]);
      break;
    case "artifact_turnkey_buckler":
      i(0.3, 0.05, 0.34, a, [0, 0.06, 0]), l(0.045, 0.045, 0.03, s, [0, 0.095, -0.03]), i(0.03, 0.03, 0.09, s, [0, 0.095, 0.05]), w(0.06, 9e-3, o, [0.17, 0.08, 0.14], h);
      for (const u of [0.3, 0.9, 1.5]) i(0.02, 0.012, 0.12, o, [0.17 + Math.sin(u) * 0.09, 0.07, 0.14 + Math.cos(u) * 0.09], [0, u, 0]);
      break;
    case "artifact_porcelain_insulator":
    case "artifact_cracked_insulator":
      for (let u = 0; u < 3; u++) l(0.075 - u * 0.012, 0.115 - u * 0.015, 0.06, t, [0, 0.05 + u * 0.075, 0]);
      if (l(0.03, 0.03, 0.06, o, [0, 0.27, 0]), e === "artifact_cracked_insulator") for (let u = 0; u < 4; u++) i(0.012, 0.075, 0.02, s, [u % 2 ? 0.02 : -0.02, 0.05 + u * 0.05, 0.1 - u * 0.012], [0, 0, u % 2 ? 0.6 : -0.6]);
      break;
    case "surveyors_chalk":
      l(0.03, 0.03, 0.24, t, [-0.04, 0.05, 0], [Math.PI / 2, 0, 0.5]), l(0.028, 0.028, 0.17, t, [0.06, 0.05, 0.03], [Math.PI / 2, 0, -0.4]), n.add(d(new r.ConeGeometry(0.04, 0.09, 12), o, [0.13, 0.055, -0.09], [Math.PI, 0, 0]));
      break;
    case "artifact_petition_seal":
      l(0.085, 0.1, 0.04, t, [0, 0.03, 0]), l(0.075, 0.075, 0.03, o, [0, 0.065, 0]), l(0.022, 0.035, 0.13, o, [0, 0.14, 0]), n.add(d(new m(0.045, 12, 8), o, [0, 0.23, 0]));
      break;
    case "coin_misstrike":
      l(0.13, 0.13, 0.025, t, [0, 0.13, 0], [1.2, 0, 0]), w(0.115, 0.01, o, [0, 0.135, 0.012], [1.2 - Math.PI / 2, 0, 0]);
      for (const u of [-0.035, 0.03]) for (let f = -1; f < 2; f++) i(0.018, 0.04, 0.012, o, [u + f * 0.022, 0.145 + u, 0.03]);
      break;
    case "glassroot_shard":
      for (const [u, f, p] of [[0, 0.32, 0.1], [-0.07, 0.21, 0.5], [0.075, 0.18, -0.55]]) n.add(d(new r.ConeGeometry(0.045, f, 6), t, [u, f / 2 + 0.01, 0], [0, 0, p]));
      break;
    case "glassroot_lamp":
      l(0.09, 0.11, 0.05, o, [0, 0.03, 0]);
      for (const [u, f, p] of [[0, 0.27, 0], [-0.045, 0.18, 0.35], [0.045, 0.18, -0.35]]) n.add(d(new r.ConeGeometry(0.04, f, 6), t, [u, 0.05 + f / 2, 0], [0, 0, p]));
      w(0.1, 0.01, o, [0, 0.13, 0], h);
      break;
    case "vigil_candle":
      l(0.12, 0.09, 0.03, o, [0, 0.03, 0]), l(0.05, 0.062, 0.2, t, [0, 0.14, 0]), l(6e-3, 6e-3, 0.04, s, [0, 0.26, 0]);
      break;
    case "wick_cordial":
      l(0.07, 0.085, 0.16, t, [0, 0.09, 0]), l(0.028, 0.05, 0.07, t, [0, 0.2, 0]), l(0.03, 0.03, 0.03, s, [0, 0.25, 0]), w(0.082, 9e-3, o, [0, 0.1, 0], h);
      break;
    case "keepers_charm":
      w(0.12, 0.012, o, [0, 0.13, 0], [Math.PI / 2 - 0.5, 0, 0]), l(0.04, 0.045, 0.12, t, [0, 0.08, 0]);
      for (const u of [0.05, 0.09]) w(0.046, 9e-3, s, [0, u, 0], h);
      l(5e-3, 5e-3, 0.035, s, [0, 0.155, 0]);
      break;
    case "stillglass_ward":
      w(0.13, 0.016, o, [0, 0.05, 0], h), n.add(d(new m(0.1, 16, 10), t, [0, 0.12, 0]));
      for (let u = 0; u < 3; u++) i(0.02, 0.1, 0.02, o, [Math.cos(u * 2.094) * 0.12, 0.08, Math.sin(u * 2.094) * 0.12]);
      break;
    case "lampblack_salt":
      M(s);
      for (const [u, f, p, g] of [[0, 0.13, 0, 0.055], [-0.05, 0.11, 0.03, 0.035], [0.05, 0.11, -0.03, 0.04]]) i(g, g, g, t, [u, f, p], [0.5, u * 20, 0.4]);
      break;
    case "artifact_ferrymans_tally":
      i(0.17, 0.035, 0.3, t, [0, 0.045, 0], [0, 0.35, 0]);
      for (let u = 0; u < 5; u++) i(0.045, 0.012, 0.012, o, [-0.03 + u * 0.012, 0.067, -0.09 + u * 0.04], [0, 0.35, 0]);
      break;
    case "food_cistern_broth":
    case "food_miners_stew":
      M(t);
      for (const [u, f] of [[-0.05, 0.03], [0.05, -0.02], [0.01, 0.07]]) n.add(d(new m(0.025, 8, 6), e === "food_miners_stew" ? c : s, [u, 0.13, f]));
      break;
    case "food_conservatory_tea":
      l(0.09, 0.065, 0.12, c, [0, 0.08, 0]), l(0.078, 0.078, 0.01, t, [0, 0.142, 0]), w(0.04, 0.012, c, [0.105, 0.085, 0]);
      break;
    case "food_hearth_hardtack":
      for (let u = 0; u < 3; u++) i(0.22, 0.045, 0.22, t, [u * 0.012, 0.035 + u * 0.05, 0], [0, u * 0.35, 0]);
      for (const u of [-0.05, 0.05]) for (const f of [-0.05, 0.05]) l(0.01, 0.01, 8e-3, s, [u, 0.16, f]);
      break;
    case "food_ash_flatbread":
      l(0.16, 0.16, 0.03, t, [0, 0.03, 0]), l(0.145, 0.15, 0.03, t, [0.02, 0.065, 0.01]);
      for (let u = 0; u < 5; u++) l(0.018, 0.018, 6e-3, s, [Math.cos(u * 1.3) * 0.08, 0.083, Math.sin(u * 1.3) * 0.08]);
      break;
    default:
      return null;
  }
  return n;
}
function rn(e, t) {
  const n = new r.Group();
  n.name = `ground:${e}`;
  const o = k("echo_iron", () => new r.MeshStandardMaterial({ color: 5264734, metalness: 0.7, roughness: 0.45 })), a = k("echo_brass", () => new r.MeshStandardMaterial({ color: 10909745, metalness: 0.75, roughness: 0.35 })), s = k("echo_dark", () => new r.MeshStandardMaterial({ color: 3483935, roughness: 0.88 })), c = k("echo_cloth", () => new r.MeshStandardMaterial({ color: 9073492, roughness: 0.95 })), i = k("echo_clay", () => new r.MeshStandardMaterial({ color: 9198140, roughness: 0.8 })), l = k("echo_ember", () => new r.MeshStandardMaterial({ color: 16757335, emissive: 14835738, emissiveIntensity: 0.9, roughness: 0.5 })), w = (g, v, b, S, T, x) => n.add(d(new y(g, v, b), S, T, x)), h = (g, v, b, S, T, x) => n.add(d(new I(g, v, b, 12), S, T, x)), M = (g, v, b, S) => n.add(d(new m(g, 12, 8), v, b, void 0, S)), u = (g, v, b, S, T) => n.add(d(new _(g, v, 6, 16), b, S, T)), f = () => {
    h(0.018, 0.028, 0.34, s, [0, 0.17, 0], [0, 0, 0.65]), u(0.026, 8e-3, a, [-0.08, 0.24, 0], [0, 0, 0.65]);
  }, p = [Math.PI / 2, 0, 0];
  switch (e) {
    case "throwing_hatchet":
      h(0.014, 0.018, 0.27, s, [0, 0.06, 0.02], p), w(0.13, 0.03, 0.085, t, [0.045, 0.065, -0.1]), w(0.02, 0.034, 0.12, t, [0.112, 0.065, -0.1]);
      break;
    case "flash_powder":
      h(0.065, 0.075, 0.13, c, [0, 0.075, 0]), h(0.04, 0.065, 0.03, s, [0, 0.15, 0]), M(0.03, t, [0, 0.185, 0]);
      break;
    case "chain_net":
      for (let g = 0; g < 3; g++) u(0.06 + g * 0.045, 0.011, t, [0, 0.05 + (2 - g) * 0.022, 0], p);
      for (let g = 0; g < 4; g++) M(0.026, o, [Math.cos(g * 1.571) * 0.165, 0.04, Math.sin(g * 1.571) * 0.165]);
      break;
    case "grave_salt_pouch":
      M(0.1, c, [0, 0.085, 0], [1, 0.85, 1]), u(0.045, 0.012, s, [0, 0.16, 0], p), M(0.045, t, [0, 0.17, 0], [1, 0.6, 1]);
      break;
    case "firepot":
      M(0.11, i, [0, 0.1, 0], [1, 0.9, 1]), h(0.05, 0.06, 0.04, t, [0, 0.2, 0]), n.add(d(new G(0.028, 0.09, 8), l, [0, 0.265, 0]));
      break;
    case "oil_gravewax":
      h(0.1, 0.085, 0.16, t, [0, 0.09, 0]), h(0.075, 0.08, 0.03, s, [0, 0.185, 0]), u(0.092, 8e-3, a, [0, 0.12, 0], p);
      break;
    case "oil_hunters":
      w(0.17, 0.11, 0.12, o, [0, 0.065, 0]), w(0.175, 0.03, 0.125, t, [0, 0.13, 0]), h(0.02, 0.02, 0.05, a, [0.05, 0.165, 0]);
      break;
    case "oil_spitfire":
      n.add(d($([[0, 0.02], [0.06, 0.02], [0.075, 0.07], [0.055, 0.16], [0.024, 0.2], [0.024, 0.25], [0, 0.25]], 14), t)), u(0.03, 9e-3, a, [0, 0.21, 0], p), M(0.026, l, [0, 0.265, 0]);
      break;
    case "artifact_tidestone":
      n.add(d(new r.IcosahedronGeometry(0.13, 1), t, [0, 0.12, 0], void 0, [1.15, 0.75, 0.95])), u(0.15, 0.01, a, [0, 0.09, 0], p), u(0.09, 8e-3, a, [0, 0.19, 0], p);
      break;
    case "artifact_dusk_mirror":
      h(0.13, 0.13, 0.018, t, [0, 0.19, 0], [1.25, 0, 0]), u(0.135, 0.018, a, [0, 0.19, 0], [-0.32, 0, 0]), h(0.016, 0.022, 0.13, s, [0, 0.035, 0.035], [-0.32, 0, 0]);
      break;
    case "artifact_votive":
      h(0.11, 0.07, 0.08, a, [0, 0.05, 0]), h(0.045, 0.05, 0.13, t, [0, 0.14, 0]), n.add(d(new G(0.024, 0.08, 8), l, [0, 0.245, 0]));
      break;
    case "wand_tides":
      f(), M(0.05, t, [-0.11, 0.28, 0], [0.85, 1.25, 0.85]);
      break;
    case "wand_briars":
      f(), M(0.034, t, [-0.11, 0.27, 0]);
      for (let g = 0; g < 4; g++) n.add(d(new G(0.014, 0.065, 6), t, [-0.11 + Math.cos(g * 1.571) * 0.045, 0.28, Math.sin(g * 1.571) * 0.045], [Math.sin(g * 1.571) * 1.3, 0, -Math.cos(g * 1.571) * 1.3]));
      break;
    case "wand_dawn":
      f(), M(0.04, l, [-0.11, 0.275, 0]), u(0.065, 8e-3, t, [-0.11, 0.275, 0]);
      break;
    case "wand_hush":
      f(), u(0.045, 0.014, t, [-0.115, 0.28, 0], [0, 0.5, 0]);
      break;
    default:
      return null;
  }
  return n;
}
const ye = 0.6, le = 0.4, E0 = 0.032, _e = 0.035, Fe = 0.3, de = ye + 0.012, B0 = le + 0.012, H0 = 0.03, Ne = 0.1, cn = 0.022, Te = 0.024, Y0 = 0.185, dn = [Fe, -le / 2 - 6e-3], Ye = -1.82, Ct = -0.82, U0 = (B0 * B0 / 4 + Ne * Ne) / (2 * Ne), V0 = Math.asin(B0 / 2 / U0), T0 = 6e-3 + le / 2, ln = H0 + Ne - U0, ve = 0.16, Xe = 0.4, Rt = 0.5, Mo = ve + Xe + Rt, fo = ve + 0.05;
function po(e) {
  if (e <= 0) return 0;
  const t = -0.06;
  if (e < ve) {
    const a = e / ve;
    return t * (a * a * (3 - 2 * a)) + Math.sin(a * Math.PI) * -0.012;
  }
  const n = -0.07;
  if (e < ve + Xe) {
    const a = (e - ve) / Xe, s = a * a * (2 - a);
    return t + (Ye + n - t) * s;
  }
  const o = e - ve - Xe;
  return o >= Rt ? Ye : Ye + n * Math.exp(-7 * o) * Math.cos(o * 19);
}
let Ve = null;
function gt(e, t, n) {
  const o = Math.PI * 2;
  return Math.sin(o * (e * 2 + n * 0.37) + Math.sin(o * (t * 1 + n)) * 1.3) * 0.5 + Math.sin(o * (e * 5 + t * 1 + n * 1.7)) * 0.3 + Math.sin(o * (e * 11 - t * 2 + n * 2.3)) * 0.2;
}
function hn() {
  if (Ve) return Ve;
  const e = 256, t = 256, n = new Uint8Array(e * t * 4), o = new Uint8Array(e * t * 4), a = new Float32Array(e * t), s = new Float32Array(e * t);
  let c = 7;
  const i = () => (c = c * 16807 % 2147483647) / 2147483647, l = Array.from({ length: 5 }, () => ({ u: i(), v: i(), r: 0.025 + i() * 0.03 })), w = new Float32Array(t);
  for (let M = 0; M < t; M++) w[M] = i();
  for (let M = 0; M < 2; M++) for (let u = 0; u < t; u++) w[u] = (w[u] * 2 + w[(u + 1) % t] + w[(u + t - 1) % t]) / 4;
  for (let M = 0; M < t; M++)
    for (let u = 0; u < e; u++) {
      const f = u / e, p = M / t;
      let g = gt(f, p, 1) * 6e-3 + gt(f * 0.5, p, 4) * 4e-3, v = 0;
      for (const C of l) {
        let F = f - C.u, L = p - C.v;
        F -= Math.round(F), L -= Math.round(L);
        const E = Math.hypot(F * 0.45, L);
        if (E < C.r * 3) {
          const D = Math.max(0, 1 - E / (C.r * 3));
          g += (L >= 0 ? 1 : -1) * D * D * C.r * 0.7, E < C.r * 0.45 && (v = Math.max(v, 1 - E / (C.r * 0.45)));
        }
      }
      const b = p + g, S = w[(Math.floor(b * t) % t + t) % t], T = Math.pow(Math.abs(Math.sin(b * 19 * Math.PI + S * 2.2)), 14), x = Math.sin(Math.PI * 2 * p * 3 + 0.7) * 0.5 + Math.sin(Math.PI * 2 * p * 7 + 2.1) * 0.25, P = i(), A = 0.8 + x * 0.07 + (S - 0.5) * 0.22 - T * 0.13 - v * 0.3 + (P - 0.5) * 0.04;
      s[M * e + u] = A, a[M * e + u] = 0.6 + (S - 0.5) * 0.3 - T * 0.25 - v * 0.2 + (P - 0.5) * 0.05;
    }
  for (let M = 0; M < 46; M++) {
    const u = i() * e, f = i() * t, p = 8 + i() * 40, g = (i() - 0.5) * 0.9, v = i() < 0.7;
    for (let b = 0; b < p; b++) {
      const S = Math.floor(u + Math.cos(g) * b + e) % e, x = Math.floor(f + Math.sin(g) * b + t) % t * e + S;
      s[x] += v ? 0.1 : -0.1, a[x] -= 0.18;
    }
  }
  for (let M = 0; M < t; M++) {
    const u = (M + t - 1 & t - 1) * e, f = M * e, p = (M + 1 & t - 1) * e;
    for (let g = 0; g < e; g++) {
      const v = f + g, b = v * 4, S = s[v] < 0 ? 0 : s[v] > 1 ? 1 : s[v];
      n[b] = 255 * S + 0.5 | 0, n[b + 1] = 255 * S * 0.93 + 0.5 | 0, n[b + 2] = 255 * S * 0.84 + 0.5 | 0, n[b + 3] = 255;
      const T = g + e - 1 & e - 1, x = g + 1 & e - 1, P = (a[f + T] - a[f + x]) * 2.2, A = (a[u + g] - a[p + g]) * 2.2, C = 1 / Math.sqrt(P * P + A * A + 1);
      o[b] = (P * C * 0.5 + 0.5) * 255 + 0.5 | 0, o[b + 1] = (A * C * 0.5 + 0.5) * 255 + 0.5 | 0, o[b + 2] = (C * 0.5 + 0.5) * 255 + 0.5 | 0, o[b + 3] = 255;
    }
  }
  const h = (M, u) => {
    const f = new r.DataTexture(M, e, t, r.RGBAFormat);
    return f.wrapS = f.wrapT = r.RepeatWrapping, f.magFilter = r.LinearFilter, f.minFilter = r.LinearMipmapLinearFilter, f.generateMipmaps = !0, f.anisotropy = 4, u && (f.colorSpace = r.SRGBColorSpace), f.needsUpdate = !0, f;
  };
  return Ve = { map: h(n, !0), normal: h(o, !1) }, Ve;
}
function wn() {
  const e = hn();
  return {
    oak: k("chest_oak", () => new r.MeshStandardMaterial({ color: 8808522, map: e.map, normalMap: e.normal, normalScale: new r.Vector2(0.55, 0.55), roughness: 0.82 })),
    darkOak: k("chest_oak_dark", () => new r.MeshStandardMaterial({ color: 5126696, map: e.map, normalMap: e.normal, normalScale: new r.Vector2(0.45, 0.45), roughness: 0.9 })),
    // forged iron, blackened and dull: enough metalness to catch a torch, rough enough not to shine
    iron: k("chest_iron", () => new r.MeshStandardMaterial({ color: 5592666, metalness: 0.6, roughness: 0.5 })),
    // weathered bronze, not polished gold
    bronze: k("chest_bronze", () => new r.MeshStandardMaterial({ color: 9861194, metalness: 0.68, roughness: 0.42 })),
    hole: k("chest_keyhole", () => new r.MeshBasicMaterial({ color: 657414 }))
  };
}
function un() {
  return {
    flesh: k("mimic_flesh", () => new r.MeshStandardMaterial({ color: 3804436, roughness: 0.4 })),
    gum: k("mimic_gum", () => new r.MeshStandardMaterial({ color: 8005168, roughness: 0.34 })),
    tongue: k("mimic_tongue2", () => new r.MeshStandardMaterial({ color: 9316918, roughness: 0.3 })),
    tooth: k("mimic_tooth", () => new r.MeshStandardMaterial({ color: 13812894, roughness: 0.45 })),
    eye: k("mimic_eye", () => new r.MeshStandardMaterial({ color: 16734780, emissive: 14168092, emissiveIntensity: 1.3, roughness: 0.3 }))
  };
}
function rt(e, t, n) {
  const o = e.attributes.position, a = e.attributes.normal, s = new Float32Array(o.count * 2), c = n * 0.618 % 1, i = n * 0.371 % 1;
  for (let l = 0; l < o.count; l++) {
    const w = [o.getX(l), o.getY(l), o.getZ(l)], h = [Math.abs(a.getX(l)), Math.abs(a.getY(l)), Math.abs(a.getZ(l))], M = t === "x" ? 0 : 2, u = t === "x" ? 2 : 0, f = h[1] >= h[u] ? w[u] : w[1];
    s[l * 2] = w[M] / 0.62 + c, s[l * 2 + 1] = f / 0.26 + i;
  }
  return e.setAttribute("uv", new r.BufferAttribute(s, 2)), e;
}
function Q(e, t, n = 0, o = 0, a = 0) {
  const s = new r.Mesh(e, t);
  return s.position.set(n, o, a), s;
}
function Se(e, t, n, o, a, s, c, i, l) {
  const w = new y(t, n, o);
  return w.translate(a, s, c), Q(rt(w, i, l), e);
}
function je(e, t) {
  return [T0 + Math.sin(e) * t, ln + Math.cos(e) * t];
}
function tt(e, t, n, o, a, s, c) {
  const i = Math.max(3, Math.ceil((t - e) / 0.07)), l = new r.Shape();
  c = Math.max(c, 8e-4);
  const w = c;
  for (let M = 0; M <= i; M++) {
    const u = e + w / o + (t - e - 2 * w / o) * M / i, [f, p] = je(u, o - w);
    M === 0 ? l.moveTo(f, p) : l.lineTo(f, p);
  }
  for (let M = i; M >= 0; M--) {
    const u = e + w / n + (t - e - 2 * w / n) * M / i, [f, p] = je(u, n + w);
    l.lineTo(f, p);
  }
  l.closePath();
  const h = new r.ExtrudeGeometry(l, {
    depth: Math.max(1e-3, a - 2 * c),
    bevelEnabled: !0,
    bevelThickness: c,
    bevelSize: c,
    bevelSegments: 1,
    curveSegments: 1
  });
  return h.translate(0, 0, -(a - 2 * c) / 2), h.rotateY(-Math.PI / 2), h.translate(s, 0, 0), Mn(h);
}
function Mn(e) {
  e.deleteAttribute("uv");
  const t = Tt(e, 0.6);
  return e.dispose(), t;
}
function fn(e, t) {
  const o = new r.Shape(), a = T0 - B0 / 2 + 4e-3, s = T0 + B0 / 2 - 4e-3;
  o.moveTo(a, 4e-3), o.lineTo(s, 4e-3);
  const c = 14;
  for (let l = 0; l <= c; l++) {
    const w = V0 - 2 * V0 * l / c, [h, M] = je(w, U0 - 4e-3);
    o.lineTo(Math.min(s, Math.max(a, h)), Math.max(H0, M));
  }
  o.closePath();
  const i = new r.ExtrudeGeometry(o, { depth: e - 2 * 4e-3, bevelEnabled: !0, bevelThickness: 4e-3, bevelSize: 4e-3, bevelSegments: 1, curveSegments: 1 });
  return i.translate(0, 0, -0.016 / 2), i.rotateY(-Math.PI / 2), i.translate(t, 0, 0), Tt(i, 0.6);
}
const pn = () => new r.SphereGeometry(65e-4, 7, 3, 0, Math.PI * 2, 0, Math.PI / 2);
function ce(e, t, n, o, a) {
  const s = new r.Mesh(pn(), e);
  return s.position.set(t, n, o), a === "z+" ? s.rotation.x = Math.PI / 2 : a === "z-" ? s.rotation.x = -Math.PI / 2 : a === "x+" ? s.rotation.z = -Math.PI / 2 : a === "x-" && (s.rotation.z = Math.PI / 2), s;
}
function yt(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e.children) {
    const o = n;
    !o.isMesh || o.children.length || Object.keys(o.userData).length || Array.isArray(o.material) || (t.get(o.material) ?? t.set(o.material, []).get(o.material)).push(o);
  }
  for (const [n, o] of t) {
    if (o.length < 2) continue;
    const a = o.map((i) => {
      i.updateMatrix();
      let l = i.geometry.index ? i.geometry.toNonIndexed() : i.geometry.clone();
      for (const w of Object.keys(l.attributes)) w !== "position" && w !== "normal" && w !== "uv" && l.deleteAttribute(w);
      return l.attributes.uv || l.setAttribute("uv", new r.BufferAttribute(new Float32Array(l.attributes.position.count * 2), 2)), l.applyMatrix4(i.matrix), l;
    }), s = mn(a);
    for (const i of o)
      e.remove(i), i.geometry.dispose();
    for (const i of a) i.dispose();
    const c = new r.Mesh(s, n);
    c.castShadow = !0, c.receiveShadow = !0, e.add(c);
  }
}
function mn(e) {
  let t = 0;
  for (const i of e) t += i.attributes.position.count;
  const n = new Float32Array(t * 3), o = new Float32Array(t * 3), a = new Float32Array(t * 2);
  let s = 0;
  for (const i of e) {
    const l = i.attributes.position.count;
    n.set(i.attributes.position.array, s * 3), o.set(i.attributes.normal.array, s * 3), a.set(i.attributes.uv.array, s * 2), s += l;
  }
  const c = new r.BufferGeometry();
  return c.setAttribute("position", new r.BufferAttribute(n, 3)), c.setAttribute("normal", new r.BufferAttribute(o, 3)), c.setAttribute("uv", new r.BufferAttribute(a, 2)), c.computeBoundingSphere(), c;
}
function Bt(e = {}) {
  const t = wn(), n = new r.Group();
  n.name = "chest";
  const o = new r.Group(), a = ye / 2, s = le / 2, c = Fe - _e;
  let i = 1;
  o.add(Se(t.darkOak, ye + 0.03, 0.026, le + 0.03, 0, 0.022, 0, "x", i++));
  for (const P of [-1, 1]) for (const A of [-1, 1]) o.add(Se(t.darkOak, 0.075, 0.03, 0.075, P * (a - 0.02), 0.015, A * (s - 0.02), "x", i++));
  o.add(Se(t.darkOak, ye - 2 * E0, 0.022, le - 2 * E0, 0, _e + 0.011, 0, "x", i++));
  const l = 3, w = 3e-3, h = (c - w * (l - 1)) / l;
  for (let P = 0; P < l; P++) {
    const A = _e + h / 2 + P * (h + w);
    for (const C of [-1, 1]) o.add(Se(t.oak, ye, h, E0, 0, A, C * (s - E0 / 2), "x", i++));
    for (const C of [-1, 1]) o.add(Se(t.oak, E0, h, le - 2 * E0 + 2e-3, C * (a - E0 / 2), A, 0, "z", i++));
  }
  const M = 4e-3, u = 0.05;
  for (const P of [-1, 1]) for (const A of [-1, 1]) {
    o.add(Q(new y(u, c + 4e-3, M), t.iron, P * (a - u / 2 + 2e-3), _e + c / 2, A * (s + M / 2))), o.add(Q(new y(M, c + 4e-3, u), t.iron, P * (a + M / 2), _e + c / 2, A * (s - u / 2 + 2e-3)));
    for (const C of [0.07, 0.165, 0.26])
      o.add(ce(t.iron, P * (a - u / 2 + 6e-3), C, A * (s + M), A > 0 ? "z+" : "z-")), o.add(ce(t.iron, P * (a + M), C, A * (s - u / 2 + 6e-3), P > 0 ? "x+" : "x-"));
  }
  for (const P of [-1, 1]) for (const A of [-1, 1]) {
    o.add(Q(new y(0.032, c, M), t.iron, P * Y0, _e + c / 2, A * (s + M / 2)));
    for (const C of [0.075, 0.17]) o.add(ce(t.iron, P * Y0, C, A * (s + M), A > 0 ? "z+" : "z-"));
  }
  o.add(Q(new y(ye - 0.1, 0.014, M), t.iron, 0, Fe - 9e-3, s + M / 2));
  const f = 0.238;
  o.add(Q(new y(0.082, 0.088, 8e-3), t.bronze, 0, f, s + 6e-3)), o.add(Q(new I(0.041, 0.041, 8e-3, 18, 1, !1, -Math.PI / 2, Math.PI), t.bronze, 0, f - 0.044, s + 6e-3)), o.children[o.children.length - 1].rotation.x = Math.PI / 2;
  for (const P of [-1, 1]) for (const A of [-1, 1]) o.add(ce(t.bronze, P * 0.03, f + A * 0.033, s + 0.01, "z+"));
  o.add(Q(new I(9e-3, 9e-3, 4e-3, 10), t.hole, 0, f - 0.01, s + 0.0105)), o.children[o.children.length - 1].rotation.x = Math.PI / 2, o.add(Q(new r.BoxGeometry(7e-3, 0.02, 4e-3), t.hole, 0, f - 0.024, s + 0.0105)), o.add(Q(new y(0.012, 0.022, 0.016), t.iron, 0, Fe - 0.026, s + 0.014));
  const [p, g] = dn;
  for (const P of [-1, 1]) {
    o.add(Q(new y(0.05, 0.07, M), t.iron, P * Y0, p - 0.036, -s - M / 2 - 1e-3));
    for (const A of [-0.022, 0.022]) {
      const C = Q(new I(0.0105, 0.0105, 0.018, 10), t.iron, P * Y0 + A, p, g);
      C.rotation.z = Math.PI / 2, o.add(C);
    }
    o.add(ce(t.iron, P * Y0, p - 0.05, -s - M - 1e-3, "z-"));
  }
  const v = new r.Group();
  v.name = "chestLid", v.position.set(0, p, g);
  const b = de - 2 * Te;
  for (const P of [T0 - B0 / 2 + E0 / 2, T0 + B0 / 2 - E0 / 2]) v.add(Se(t.oak, b + 2e-3, H0, E0, 0, H0 / 2, P, "x", i++));
  const S = 5, T = 35e-4 / U0;
  for (let P = 0; P < S; P++) {
    const A = -V0 + 2 * V0 * P / S + T / 2, C = -V0 + 2 * V0 * (P + 1) / S - T / 2, F = tt(A, C, U0 - cn, U0, b + 4e-3, 0, 3e-3);
    v.add(Q(rt(F, "x", i++), t.oak));
  }
  for (const P of [-1, 1]) {
    v.add(Q(rt(fn(Te, P * (de / 2 - Te / 2)), "z", i++), t.oak)), v.add(Q(tt(-V0 - 0.02, V0 + 0.02, U0 - 0.03, U0 + 4e-3, M + 2e-3, P * (de / 2 + 1e-3), 0), t.iron));
    for (const A of [-0.6, 0, 0.6].map((C) => C * V0)) {
      const [C, F] = je(A, U0 - 0.015);
      v.add(ce(t.iron, P * (de / 2 + 4e-3), F, C, P > 0 ? "x+" : "x-"));
    }
    for (const A of [T0 - B0 / 2 - M / 2, T0 + B0 / 2 + M / 2]) v.add(Q(new y(0.05, H0 + 4e-3, M), t.iron, P * (de / 2 - 0.023), H0 / 2, A));
  }
  for (const P of [-1, 1]) {
    v.add(Q(tt(-V0 - 0.015, V0 + 0.015, U0 - 1e-3, U0 + 45e-4, 0.032, P * Y0, 0), t.iron)), v.add(Q(new y(0.032, H0 + 4e-3, M), t.iron, P * Y0, H0 / 2, T0 + B0 / 2 + M / 2)), v.add(Q(new y(0.032, H0 + 4e-3, M), t.iron, P * Y0, H0 / 2, T0 - B0 / 2 - M / 2));
    const A = Q(new I(0.0105, 0.0105, 0.024, 10), t.iron, P * Y0, 0, 0);
    A.rotation.z = Math.PI / 2, v.add(A), v.add(Q(new y(0.024, M, 0.014), t.iron, P * Y0, 4e-3, 6e-3));
    for (const C of [-0.75, -0.25, 0.25, 0.75].map((F) => F * V0)) {
      const [F, L] = je(C, U0 + 45e-4), E = ce(t.iron, P * Y0, L, F, "y+");
      E.rotation.x = C, v.add(E);
    }
  }
  const x = T0 + B0 / 2;
  return v.add(Q(new y(0.034, 0.064, 6e-3), t.bronze, 0, H0 - 0.03, x + 7e-3)), v.add(Q(new y(0.014, 0.012, 7e-3), t.hole, 0, -0.026, x + 75e-4)), v.add(ce(t.bronze, 0, H0 - 0.01, x + 0.01, "z+")), e.mouth && gn(o, v, e.eyeMat), yt(o), yt(v), n.add(o, v), n.userData.chestLid = v, { root: n, lid: v };
}
function gn(e, t, n) {
  const o = un(), a = ye / 2 - E0, s = le / 2 - E0;
  let c = 3;
  const i = () => (c = (c * 9301 + 49297) % 233280) / 233280, l = (S, T, x, P, A, C, F, L = 0) => {
    const E = Q(new m(T, 14, 10), S, x, P, A);
    return E.scale.set(...C), E.rotation.x = L, F.add(E), E;
  };
  l(o.flesh, 0.2, 0, 0.13, 0, [a / 0.2, 0.42, s / 0.2], e);
  const w = 0.02, h = Fe - 0.012, M = Q(new I(w, w, a * 2 - 0.01, 10), o.gum, 0, h, s - 0.012);
  M.rotation.z = Math.PI / 2, M.scale.set(1, 1, 0.8), e.add(M);
  for (const S of [-1, 1]) {
    const T = Q(new I(w, w, s * 1.7, 10), o.gum, S * (a - 0.012), h, 0.01);
    T.rotation.x = Math.PI / 2, e.add(T);
  }
  const u = (S, T, x, P, A, C, F, L = 0) => {
    const E = Q(new r.ConeGeometry(C, A, 6), o.tooth, T, x + (F ? -A / 2 : A / 2), P);
    F && (E.rotation.x = Math.PI), E.rotation.z = L, S.add(E);
    const D = Q(new r.SphereGeometry(C * 1.7, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), o.gum, T, x, P);
    D.scale.set(1, 0.6, 1), S.add(D);
  };
  for (let S = 0; S < 9; S++) {
    if (S === 4) continue;
    const T = -a + 0.03 + S * (a * 2 - 0.06) / 8, x = S === 0 || S === 8 || S === 3 || S === 5;
    u(e, T, h + 8e-3, s - 0.012, x ? 0.07 : 0.04 + i() * 0.018, x ? 0.016 : 0.011, !1, (i() - 0.5) * 0.3);
  }
  for (const S of [-1, 1]) for (let T = 0; T < 3; T++) u(e, S * (a - 0.012), h + 8e-3, -0.09 + T * 0.09, 0.035 + i() * 0.015, 0.01, !1, S * 0.15);
  const f = new r.CatmullRomCurve3([
    new r.Vector3(0.01, 0.2, -0.09),
    new r.Vector3(0.015, 0.25, 0),
    new r.Vector3(0.02, 0.3, 0.1),
    new r.Vector3(0.02, 0.322, 0.185),
    new r.Vector3(0.025, 0.3, 0.225),
    new r.Vector3(0.03, 0.255, 0.235)
  ]), p = 14;
  for (let S = 0; S <= p; S++) {
    const T = S / p, x = f.getPointAt(T), P = f.getTangentAt(T), A = 0.085 - 0.045 * T, C = Q(new r.SphereGeometry(A, 12, 8), o.tongue, x.x, x.y, x.z);
    C.scale.set(1, 0.38, 0.9), C.rotation.x = -Math.atan2(P.y, P.z), e.add(C);
  }
  l(o.flesh, 0.2, 0, 0.058, T0, [(de / 2 - Te) / 0.2, 0.22, 0.15 / 0.2], t);
  const g = T0 + B0 / 2 - E0 - 0.01, v = Q(new I(w, w, de - 2 * Te - 0.01, 10), o.gum, 0, 4e-3, g);
  v.rotation.z = Math.PI / 2, t.add(v);
  for (const S of [-1, 1]) {
    const T = Q(new I(w * 0.9, w * 0.9, B0 * 0.75, 10), o.gum, S * (de / 2 - Te - 0.01), 4e-3, T0 + 0.02);
    T.rotation.x = Math.PI / 2, t.add(T);
  }
  for (let S = 0; S < 8; S++) {
    const T = -a + 0.05 + S * (a * 2 - 0.1) / 7, x = S === 1 || S === 6;
    u(t, T, -4e-3, g + 4e-3, x ? 0.075 : 0.042 + i() * 0.02, x ? 0.016 : 0.011, !0, (i() - 0.5) * 0.3);
  }
  const b = n ?? o.eye;
  for (const S of [-1, 1])
    l(o.gum, 0.03, S * 0.1, 0.03, T0 - 0.03, [1.25, 0.7, 1.1], t), l(b, 0.021, S * 0.1, 0.016, T0 - 0.026, [1, 0.85, 1], t);
}
const R = (e, t, n = 0.7, o = 0, a = {}) => k(`mm_${e}`, () => new r.MeshStandardMaterial({ color: t, roughness: n, metalness: o, ...a })), U = (e, t = 1.4) => k(`mm_glow_${e}_${t}`, () => new r.MeshStandardMaterial({ color: e, emissive: e, emissiveIntensity: t, roughness: 0.4 })), J = () => k("mm_void", () => new r.MeshBasicMaterial({ color: 460812 })), X0 = () => R("steel", 11450564, 0.32, 0.78), s0 = () => R("dark_iron", 3883080, 0.48, 0.7), ee = () => R("gold", 14725184, 0.26, 0.85), v0 = () => R("leather", 4861725, 0.86), D0 = () => R("dark_cloth", 2367530, 0.92), fe = () => R("wood", 5978654, 0.85), C0 = () => R("skin", 14264712, 0.72), pe = () => R("bone", 15262415, 0.62), ze = () => R("tooth", 16315363, 0.35), nt = () => R("stone", 7038560, 0.95), p0 = (e, t) => e ? new r.Color(e).getHex() : t;
function j(e) {
  e(-1), e(1);
}
function Z0(e, t, n, o, a = {}, s) {
  const c = a.x ?? 0.085, i = a.hip ?? 0.34, l = a.knee ?? 0.18, w = a.r ?? 0.05, h = a.bend ?? 0.025, M = a.spread ?? 0.01, u = a.stride ?? 0;
  j((f) => {
    const p = e.children.length, g = u * f, v = [f * (c + M * 0.5), l, g + h], b = [f * (c + M), 0.07, g];
    e.add(...q(t, [f * c, i, 0], v, w, w * 0.86)), e.add(B(n, v, b, w * 0.86, w * 0.7)), e.add(d(new m(w * 1, 12, 8), o, [b[0], 0.042, g + 0.028], void 0, [0.95, 0.72, 1.55])), s?.attach(f < 0 ? "legL" : "legR", [f * c, i, 0], e.children.slice(p));
  });
}
function x0(e, t, n, o, a, s, c, i = 0.04) {
  e.add(...q(t, a, s, i * 1.15, i)), e.add(B(n, s, c, i, i * 0.82)), e.add(d(new m(i * 1.15, 10, 8), o, c, void 0, [1, 1.05, 1.1]));
}
function b0(e, t, n, o, a) {
  const s = e.body.children.length;
  o(), e.rig?.attach(t, n, e.body.children.slice(s), a);
}
function l0(e, t, n, o, a, s = 0.02, c = 1) {
  j((i) => e.add(d(new m(s, 10, 8), t, [i * a, n, o], [0, 0, i * 0.25], [1.2, c, 0.7])));
}
function me(e, t, n, o = {}) {
  const a = o.hem ?? 0.27, s = o.height ?? 0.66, c = o.hunch ?? 0;
  e.add(d(ge([[a, 0], [a * 0.93, 0.08], [a * 0.72, s * 0.45], [0.15, s * 0.82], [0.12, s * 0.95], [0.05, s]], 8, 0.028), t)), e.add(d(new _(a * 0.97, 0.018, 8, 32), n, [0, 0.02, 0], [Math.PI / 2, 0, 0], [1, 1, 0.8])), e.add(d($([[0.19, s * 0.74], [0.17, s * 0.84], [0.1, s * 0.95]], 22), t)), e.add(d(new _(0.13, 0.014, 8, 24), n, [0, s * 0.6, 0], [Math.PI / 2 - 0.08, 0, 0]));
  const i = [0, s + 0.1, 0.02 + c];
  return e.add(d(new m(0.13, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.78), t, i, [-0.35 - c, 0, 0], [1, 1.08, 1.1])), o.pointed && e.add(d(new G(0.085, 0.2, 14), t, [0, i[1] + 0.12, i[2] - 0.05], [-0.5, 0, 0])), e.add(d(new m(0.092, 14, 10), J(), [0, i[1] - 0.015, i[2] + 0.075], void 0, [1, 1.05, 0.7])), i;
}
function k0(e, t, n, o, a, s = 0.05) {
  e.add(B(t, o, a, s * 0.8, s * 1.25)), e.add(d(new m(s * 0.75, 10, 8), n, [a[0], a[1] - 0.03, a[2] + 0.02]));
}
function yn(e) {
  const t = vn[e.enemy.kind];
  return t ? (t(e), !0) : !1;
}
const vn = {
  skeleton(e) {
    const { body: t, main: n } = e;
    t.add(d(new m(0.12, 18, 14), n, [0, 0.82, 0.02], void 0, [0.9, 0.95, 1])), b0(e, "jaw", [0, 0.75, 0.02], () => t.add(d(new y(0.12, 0.05, 0.1), n, [0, 0.725, 0.07]))), t.add(d(new y(0.1, 0.022, 0.02), ze(), [0, 0.752, 0.118])), j((o) => {
      t.add(d(new m(0.034, 10, 8), J(), [o * 0.046, 0.825, 0.098], void 0, [1, 0.9, 0.55])), t.add(d(new m(0.011, 8, 6), U(6809849, 2), [o * 0.046, 0.823, 0.115]));
    }), t.add(d(new G(0.016, 0.03, 3), J(), [0, 0.785, 0.118], [Math.PI, 0, 0]));
    for (let o = 0; o < 7; o++) t.add(d(new m(0.024, 10, 8), n, [0, 0.39 + o * 0.045, -0.04], void 0, [1.1, 0.7, 1]));
    for (let o = 0; o < 4; o++) {
      const a = 0.115 - o * 0.012;
      t.add(d(new _(a, 0.012, 6, 18, Math.PI * 1.25), n, [0, 0.62 - o * 0.055, -0.01], [Math.PI / 2, 0, -Math.PI * 0.125], [1, 0.82, 1]));
    }
    t.add(d(new y(0.03, 0.16, 0.02), n, [0, 0.56, 0.085])), t.add(...q(n, [-0.15, 0.645, -0.01], [0.15, 0.645, -0.01], 0.018)), t.add(d(new _(0.075, 0.022, 8, 18), n, [0, 0.37, -0.01], [Math.PI / 2 - 0.2, 0, 0], [1.2, 1, 1])), j((o) => {
      const a = t.children.length;
      t.add(...q(n, [o * 0.075, 0.36, 0], [o * 0.085, 0.2, 0.02], 0.022, 0.026)), t.add(...q(n, [o * 0.085, 0.2, 0.02], [o * 0.085, 0.045, 0], 0.02, 0.018)), t.add(d(new y(0.055, 0.03, 0.11), n, [o * 0.085, 0.018, 0.03])), e.rig?.attach(o < 0 ? "legL" : "legR", [o * 0.075, 0.36, 0], t.children.slice(a));
    }), t.add(d($([[0.17, 0.56], [0.15, 0.65], [0.09, 0.68]], 14), D0(), [0, 0, -0.01])), t.add(d(ge([[0.15, 0.24], [0.12, 0.34], [0.09, 0.4]], 5, 0.018, 14), D0(), [0, 0, -0.01])), b0(e, "armR", [0.16, 0.64, -0.01], () => {
      t.add(...q(n, [0.16, 0.64, -0.01], [0.21, 0.5, 0.05], 0.02, 0.018)), t.add(...q(n, [0.21, 0.5, 0.05], [0.2, 0.42, 0.18], 0.017, 0.015)), t.add(d(new m(0.028, 10, 8), n, [0.2, 0.41, 0.2]));
      const o = R("rust_steel", 9077112, 0.55, 0.55), a = d(ae(0.44, 0.055, 0.012, 0.08), o, [0.2, 0.43, 0.22], [1.05, 0, 0]);
      t.add(a, d(new y(0.13, 0.022, 0.03), s0(), [0.2, 0.42, 0.2], [1.05, 0, 0])), t.add(B(v0(), [0.2, 0.4, 0.16], [0.2, 0.37, 0.12], 0.014)), t.add(d(new m(0.02, 8, 6), s0(), [0.2, 0.36, 0.1]));
    }), b0(e, "armL", [-0.16, 0.64, -0.01], () => {
      t.add(...q(n, [-0.16, 0.64, -0.01], [-0.22, 0.5, 0.03], 0.02, 0.018)), t.add(...q(n, [-0.22, 0.5, 0.03], [-0.22, 0.42, 0.12], 0.017, 0.015));
      const o = new I(0.13, 0.13, 0.024, 22);
      o.rotateX(Math.PI / 2), t.add(d(o, fe(), [-0.25, 0.45, 0.12], [0, -0.55, 0])), t.add(d(new _(0.13, 0.012, 6, 28), s0(), [-0.25, 0.45, 0.12], [0, -0.55, 0])), t.add(d(new m(0.03, 10, 8), s0(), [-0.24, 0.45, 0.14], [0, -0.55, 0], [1, 1, 0.6]));
    });
  },
  prison_guard(e) {
    const { body: t, main: n, accent: o } = e, a = X0();
    Z0(t, s0(), a, s0(), { x: 0.1, r: 0.06, hip: 0.36, spread: 0.02 }, e.rig), t.add(d($([[0.15, 0.3], [0.18, 0.36], [0.2, 0.5], [0.22, 0.6], [0.2, 0.66], [0.11, 0.7]], 24), a)), t.add(d(new y(0.17, 0.28, 0.03), n, [0, 0.32, 0.17], [-0.1, 0, 0])), t.add(d(new _(0.17, 0.022, 8, 26), v0(), [0, 0.37, 0], [Math.PI / 2, 0, 0])), t.add(d(new y(0.06, 0.05, 0.03), ee(), [0, 0.37, 0.175])), t.add(d(new _(0.14, 0.024, 8, 20), s0(), [0, 0.67, 0.01], [Math.PI / 2 + 0.12, 0, 0])), t.add(d(new _(0.032, 6e-3, 6, 12), ee(), [-0.18, 0.33, 0.06], [0, Math.PI / 2, 0])), t.add(B(ee(), [-0.18, 0.3, 0.06], [-0.18, 0.22, 0.06], 6e-3)), j((s) => {
      t.add(d(new m(0.1, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), a, [s * 0.22, 0.63, 0], [0, 0, -s * 0.35], [1.05, 0.9, 1.05])), t.add(d(new _(0.085, 0.012, 6, 20), ee(), [s * 0.235, 0.61, 0], [Math.PI / 2, -s * 0.35, 0]));
    }), t.add(d($([[0.12, 0.68], [0.135, 0.72], [0.14, 0.84], [0.115, 0.92], [0.05, 0.96], [0, 0.965]], 24), a)), t.add(d(new y(0.2, 0.032, 0.05), J(), [0, 0.82, 0.12])), l0(t, o, 0.82, 0.13, 0.04, 0.016, 0.6), t.add(d(new y(0.03, 0.2, 0.03), ee(), [0, 0.84, 0.13])), t.add(d(new G(0.04, 0.12, 10), n, [0, 0.99, -0.02], [-0.3, 0, 0])), b0(e, "armL", [-0.22, 0.6, 0], () => {
      x0(t, a, a, s0(), [-0.22, 0.6, 0], [-0.28, 0.46, 0.06], [-0.26, 0.38, 0.16], 0.045), t.add(d(R0(ue(0.36, 0.56, 0.08), 0.045), s0(), [-0.3, 0.42, 0.2], [0, -0.35, 0])), t.add(d(R0(ue(0.3, 0.5, 0.06), 0.03), n, [-0.29, 0.42, 0.225], [0, -0.35, 0])), t.add(d(new m(0.06, 14, 10), o, [-0.28, 0.44, 0.25], [0, -0.35, 0], [1, 1, 0.5]));
      for (const s of [0.25, 0.6]) t.add(d(new y(0.3, 0.025, 0.02), s0(), [-0.29, s, 0.235], [0, -0.35, 0]));
    }), b0(e, "armR", [0.22, 0.6, 0], () => {
      x0(t, a, a, s0(), [0.22, 0.6, 0], [0.29, 0.47, 0.05], [0.28, 0.42, 0.18], 0.045), t.add(B(fe(), [0.28, 0.36, 0.14], [0.28, 0.5, 0.25], 0.018)), t.add(...Re(s0(), [0.28, 0.5, 0.25], [0.34, 0.3, 0.34], 0.022, 6e-3)), t.add(d(new r.IcosahedronGeometry(0.07, 1), s0(), [0.35, 0.25, 0.36]));
      for (const s of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
        const c = d(new G(0.022, 0.06, 6), a, [0.35 + s[0] * 0.08, 0.25 + s[1] * 0.08, 0.36 + s[2] * 0.08]);
        c.quaternion.setFromUnitVectors(new r.Vector3(0, 1, 0), new r.Vector3(...s)), t.add(c);
      }
    });
  },
  razor_phantom({ body: e, main: t, accent: n, rig: o }) {
    const a = D0();
    Z0(e, t, a, a, { x: 0.11, hip: 0.32, knee: 0.2, bend: 0.12, spread: 0.06, r: 0.045, stride: 0.05 }, o), e.add(d($([[0.12, 0.3], [0.14, 0.36], [0.15, 0.48], [0.17, 0.58], [0.1, 0.65]], 22), t, [0, 0, 0.03], [0.2, 0, 0])), e.add(d(new _(0.135, 0.02, 8, 24), n, [0, 0.37, 0.06], [Math.PI / 2 + 0.2, 0, 0])), e.add(d(new _(0.1, 0.035, 10, 24), n, [0, 0.63, 0.1], [Math.PI / 2 + 0.25, 0, 0]));
    const s = new r.Shape();
    s.moveTo(-0.035, 0), s.quadraticCurveTo(-0.05, -0.25, 0.02, -0.5), s.lineTo(0.05, -0.46), s.quadraticCurveTo(0.03, -0.25, 0.035, 0), j((i) => e.add(d(R0(s, 0.012), n, [i * 0.05, 0.64, -0.02], [-1.1, i * 0.2, i * 0.25]))), e.add(d(new m(0.12, 18, 14), t, [0, 0.77, 0.12], void 0, [1, 1.05, 1.05])), e.add(d(new m(0.1, 18, 14, -Math.PI * 0.4, Math.PI * 0.8, 0.2, Math.PI * 0.6), R("porcelain", 15854820, 0.3), [0, 0.76, 0.14], [0, 0, 0], [1, 1.05, 1.1])), j((i) => e.add(d(new y(0.05, 0.012, 0.02), J(), [i * 0.04, 0.78, 0.245], [0, 0, i * 0.35]))), e.add(d(new y(8e-3, 0.06, 0.012), n, [0, 0.72, 0.248]));
    const c = R("razor_steel", 15134197, 0.18, 0.9);
    j((i) => {
      x0(e, t, a, a, [i * 0.16, 0.6, 0.06], [i * 0.27, 0.46, 0.1], [i * 0.3, 0.35, 0.22], 0.036), e.add(d(ae(0.38, 0.05, 0.01, 0.1, 0.04 * i), c, [i * 0.3, 0.37, 0.2], [-2.2, 0, i * 0.35])), e.add(d(new _(0.026, 8e-3, 6, 14), n, [i * 0.3, 0.35, 0.22], [0.4, 0, 0]));
    });
  },
  sovereign_auric({ body: e, main: t, accent: n }) {
    const o = R("royal_robe", 4988270, 0.8), a = R("ermine", 15855076, 0.95);
    e.add(d(ge([[0.31, 0], [0.29, 0.08], [0.22, 0.34], [0.19, 0.54], [0.17, 0.62], [0.08, 0.68]], 9, 0.03), o)), e.add(d(new _(0.3, 0.025, 8, 36), t, [0, 0.025, 0], [Math.PI / 2, 0, 0])), e.add(d(new y(0.08, 0.5, 0.02), t, [0, 0.3, 0.22], [-0.16, 0, 0]));
    for (let c = 0; c < 3; c++) e.add(d(new m(0.018, 10, 8), t, [0, 0.4 + c * 0.07, 0.21 - c * 0.012]));
    e.add(d(new _(0.17, 0.02, 8, 24), t, [0, 0.4, 0], [Math.PI / 2, 0, 0]));
    const s = new I(0.24, 0.36, 0.62, 24, 1, !0, Math.PI * 0.62, Math.PI * 0.76);
    e.add(d(s, R("royal_cape", 9116186, 0.85, 0, { side: r.DoubleSide }), [0, 0.33, -0.02])), e.add(d(new _(0.15, 0.065, 12, 28), a, [0, 0.64, 0], [Math.PI / 2, 0, 0], [1.05, 1, 0.7]));
    for (let c = 0; c < 8; c++) {
      const i = c / 8 * Math.PI * 2;
      e.add(d(new m(0.012, 6, 5), J(), [Math.cos(i) * 0.16, 0.66, Math.sin(i) * 0.16 + 0.01]));
    }
    e.add(d(new m(0.105, 18, 14), C0(), [0, 0.79, 0.02])), e.add(d(new G(0.09, 0.22, 16), a, [0, 0.66, 0.08], [Math.PI + 0.25, 0, 0], [1, 1, 0.7])), e.add(d(new _(0.04, 0.014, 6, 16), a, [0, 0.755, 0.1], [0.2, 0, 0], [1, 0.5, 1])), l0(e, n, 0.8, 0.105, 0.038, 0.014, 0.7), e.add(d($([[0.1, 0.86], [0.11, 0.9], [0.115, 0.93]], 24, 0, Math.PI * 2), t));
    for (let c = 0; c < 7; c++) {
      const i = c / 7 * Math.PI * 2;
      e.add(d(new G(0.024, 0.075, 4), t, [Math.cos(i) * 0.105, 0.965, Math.sin(i) * 0.105])), e.add(d(new m(0.012, 6, 5), n, [Math.cos(i) * 0.105, 1, Math.sin(i) * 0.105]));
    }
    e.add(d(new r.OctahedronGeometry(0.025, 0), U(p0("#ef4444", 15680580), 0.9), [0, 0.9, 0.115], void 0, [1, 1.3, 0.6])), k0(e, o, C0(), [0.17, 0.6, 0], [0.27, 0.42, 0.12], 0.06), k0(e, o, C0(), [-0.17, 0.6, 0], [-0.25, 0.4, 0.1], 0.06), e.add(B(t, [0.27, 0.2, 0.14], [0.27, 0.86, 0.14], 0.018, 0.022)), e.add(d(new _(0.03, 0.01, 6, 14), t, [0.27, 0.84, 0.14], [Math.PI / 2, 0, 0])), e.add(d(new m(0.06, 16, 12), U(p0("#a855f7", 11032055), 1.2), [0.27, 0.91, 0.14])), e.add(d(new _(0.062, 8e-3, 6, 22), t, [0.27, 0.91, 0.14], [0, 0.3, 0]));
  },
  golem({ body: e, main: t, accent: n }) {
    const o = R("brass", 11962938, 0.36, 0.8), a = s0(), s = U(p0("#38bdf8", 3718648), 1.6);
    j((c) => {
      e.add(...q(a, [c * 0.11, 0.34, 0], [c * 0.13, 0.18, 0.02], 0.055, 0.05)), e.add(d(new I(0.07, 0.085, 0.16, 16), t, [c * 0.13, 0.1, 0.02])), e.add(d(new y(0.13, 0.05, 0.19), a, [c * 0.13, 0.025, 0.04])), e.add(B(X0(), [c * 0.16, 0.32, -0.04], [c * 0.16, 0.12, -0.03], 0.012));
    }), e.add(d(new y(0.3, 0.12, 0.22), a, [0, 0.37, 0])), e.add(d($([[0.16, 0.42], [0.2, 0.46], [0.27, 0.58], [0.27, 0.68], [0.22, 0.76], [0.1, 0.78]], 8), t, [0, 0, 0], [0, Math.PI / 8, 0], [1, 1, 0.72])), e.add(d(new I(0.1, 0.1, 0.05, 22), a, [0, 0.6, 0.18], [Math.PI / 2, 0, 0])), e.add(d(new m(0.055, 14, 10), s, [0, 0.6, 0.19])), e.add(d(ft(0.095, 10, 0.03), o, [0, 0.6, 0.215]));
    for (const [c, i] of [[-0.19, 0.7], [0.19, 0.7], [-0.2, 0.5], [0.2, 0.5]]) e.add(d(new m(0.016, 8, 6), o, [c, i, 0.15]));
    e.add(d(new I(0.09, 0.09, 0.26, 18), o, [0, 0.62, -0.17], [Math.PI / 2, 0, 0], [1, 1, 1])), e.add(d(new I(0.035, 0.04, 0.2, 12), a, [0.08, 0.84, -0.16])), e.add(d(new I(0.05, 0.035, 0.03, 12), a, [0.08, 0.95, -0.16])), e.add(d(new y(0.08, 0.06, 0.08), a, [0, 0.8, 0])), e.add(d($([[0.11, 0.82], [0.12, 0.86], [0.115, 0.93], [0.07, 0.98], [0, 0.995]], 24), t)), e.add(d(new _(0.117, 0.016, 8, 26), o, [0, 0.85, 0], [Math.PI / 2, 0, 0])), e.add(d(new y(0.15, 0.032, 0.05), s, [0, 0.905, 0.095])), e.add(B(a, [0.05, 0.98, 0], [0.07, 1.08, -0.02], 8e-3)), e.add(d(new m(0.018, 10, 8), s, [0.07, 1.09, -0.02])), j((c) => {
      e.add(d(new m(0.085, 16, 12), o, [c * 0.3, 0.7, 0])), e.add(...q(a, [c * 0.32, 0.66, 0], [c * 0.36, 0.48, 0.06], 0.045, 0.04)), e.add(d(new I(0.06, 0.07, 0.2, 16), t, [c * 0.37, 0.36, 0.1], [0.35, 0, 0])), e.add(B(X0(), [c * 0.41, 0.58, 0.02], [c * 0.41, 0.42, 0.08], 0.012));
      for (let i = 0; i < 3; i++) {
        const l = i / 3 * Math.PI * 2;
        e.add(B(a, [c * 0.37, 0.25, 0.14], [c * 0.37 + Math.cos(l) * 0.05, 0.17, 0.16 + Math.sin(l) * 0.05], 0.018, 0.012));
      }
    });
  },
  ironclad_colossus({ body: e, main: t, accent: n }) {
    const o = s0(), a = U(p0("#f59e0b", 16096779), 1.6);
    j((s) => {
      e.add(d(new y(0.16, 0.2, 0.6), o, [s * 0.24, 0.1, 0]));
      for (let c = 0; c < 7; c++) e.add(d(new y(0.17, 0.025, 0.04), R("tread", 2435117, 0.7, 0.5), [s * 0.24, 0.205, -0.25 + c * 0.083]));
      for (let c = 0; c < 3; c++) {
        const i = new I(0.07, 0.07, 0.03, 18);
        i.rotateZ(Math.PI / 2), e.add(d(i, X0(), [s * 0.33, 0.1, -0.19 + c * 0.19]));
      }
    }), e.add(d(new y(0.5, 0.36, 0.44), t, [0, 0.42, 0])), e.add(d(new y(0.54, 0.06, 0.48), o, [0, 0.25, 0])), e.add(d(new y(0.24, 0.14, 0.03), a, [0, 0.44, 0.215]));
    for (let s = 0; s < 4; s++) e.add(d(new y(0.02, 0.16, 0.025), o, [-0.09 + s * 0.06, 0.44, 0.232]));
    for (const s of [-0.21, 0.21]) for (const c of [0.3, 0.56]) e.add(d(new m(0.018, 8, 6), X0(), [s, c, 0.225]));
    j((s) => {
      e.add(d(new I(0.045, 0.055, 0.32, 14), o, [s * 0.15, 0.74, -0.16])), e.add(d(new I(0.065, 0.05, 0.04, 14), t, [s * 0.15, 0.9, -0.16]));
    }), e.add(d($([[0.15, 0.6], [0.16, 0.64], [0.15, 0.74], [0.1, 0.79], [0, 0.8]], 26), t)), e.add(d(new y(0.2, 0.04, 0.1), a, [0, 0.68, 0.12])), e.add(d(new m(0.1, 16, 12), o, [0.32, 0.52, 0])), e.add(d(new I(0.07, 0.08, 0.36, 18), t, [0.36, 0.46, 0.14], [Math.PI / 2 - 0.2, 0, 0])), e.add(d(new _(0.075, 0.018, 8, 22), X0(), [0.36, 0.42, 0.31], [-0.2, 0, 0])), e.add(d(new I(0.04, 0.04, 0.02, 16), J(), [0.36, 0.42, 0.33], [Math.PI / 2 - 0.2, 0, 0])), e.add(d(new m(0.1, 16, 12), o, [-0.32, 0.52, 0])), e.add(...q(t, [-0.34, 0.5, 0.04], [-0.38, 0.36, 0.2], 0.06, 0.05));
    for (const s of [-1, 1]) e.add(d(new G(0.035, 0.16, 8), X0(), [-0.38 + s * 0.04, 0.3, 0.28], [1.2, 0, s * 0.4]));
  },
  brute(e) {
    const { body: t, main: n, accent: o } = e, a = nt();
    Z0(t, n, n, a, { x: 0.13, hip: 0.3, knee: 0.16, r: 0.075, spread: 0.03 }, e.rig), t.add(d(new I(0.19, 0.22, 0.12, 20), v0(), [0, 0.3, 0.01])), t.add(d(new m(0.28, 22, 16), n, [0, 0.52, -0.02], [0.3, 0, 0], [1.15, 0.92, 0.95])), t.add(d(new m(0.17, 18, 12), n, [0, 0.4, 0.12], void 0, [1.1, 0.9, 0.8]));
    for (const [s, c, i, l] of [[-0.13, 0.72, -0.12, 0.11], [0.12, 0.74, -0.1, 0.1], [0, 0.78, -0.18, 0.12], [0.2, 0.62, -0.17, 0.08]])
      t.add(d(new r.DodecahedronGeometry(l, 0), a, [s, c, i], [s * 3, c, i * 2], [1, 0.75, 1]));
    t.add(d(new m(0.1, 16, 12), n, [0, 0.66, 0.22])), t.add(d(new y(0.18, 0.04, 0.06), n, [0, 0.7, 0.29], [0.3, 0, 0])), l0(t, o, 0.67, 0.31, 0.04, 0.016, 0.6), t.add(d(new y(0.2, 0.08, 0.14), a, [0, 0.59, 0.28], [0.15, 0, 0])), j((s) => t.add(d(new G(0.02, 0.08, 8), ze(), [s * 0.07, 0.65, 0.33], [-0.2, 0, -s * 0.2]))), j((s) => b0(e, s < 0 ? "armL" : "armR", [s * 0.27, 0.6, 0], () => {
      t.add(d(new m(0.11, 16, 12), n, [s * 0.27, 0.6, 0])), t.add(...q(n, [s * 0.29, 0.58, 0], [s * 0.37, 0.38, 0.08], 0.075, 0.065)), t.add(B(n, [s * 0.37, 0.38, 0.08], [s * 0.35, 0.2, 0.16], 0.065, 0.06)), t.add(d(new r.DodecahedronGeometry(0.12, 1), a, [s * 0.35, 0.14, 0.18], [0.3, s, 0], [1.05, 0.9, 1]));
      for (let c = 0; c < 3; c++) t.add(d(new m(0.03, 10, 8), o, [s * 0.35 + (c - 1) * 0.06, 0.16, 0.29]));
    }));
  },
  monk_enemy({ body: e, main: t, accent: n, rig: o }) {
    const a = C0(), s = R("brass", 11962938, 0.36, 0.8);
    Z0(e, t, t, D0(), { x: 0.1, hip: 0.32, knee: 0.17, bend: 0.06, spread: 0.05, r: 0.055, stride: 0.05 }, o), e.add(d($([[0.15, 0.28], [0.15, 0.36], [0.17, 0.5], [0.19, 0.6], [0.12, 0.66]], 22), t)), e.add(d(new y(0.05, 0.32, 0.02), R("gi_fold", 8138002, 0.9), [0.03, 0.5, 0.16], [0, 0, 0.55])), e.add(d(new _(0.155, 0.03, 8, 24), n, [0, 0.34, 0], [Math.PI / 2, 0, 0])), j((i) => e.add(d(new y(0.04, 0.18, 0.012), n, [i * 0.05 + 0.08, 0.24, 0.15], [0.1, 0, i * 0.15]))), e.add(B(a, [0, 0.64, 0], [0, 0.7, 0.01], 0.04)), e.add(d(new m(0.105, 18, 14), a, [0, 0.78, 0.02])), e.add(d(new m(0.108, 18, 10, -Math.PI * 0.45, Math.PI * 0.9, Math.PI * 0.32, Math.PI * 0.2), s, [0, 0.78, 0.022])), l0(e, U(p0("#fde047", 16638023), 1.2), 0.79, 0.12, 0.036, 0.012, 0.6);
    for (let i = 0; i < 14; i++) {
      const l = i / 14 * Math.PI * 2;
      e.add(d(new m(0.018, 8, 6), fe(), [Math.cos(l) * 0.13, 0.6 + Math.sin(l) * 0.02, Math.sin(l) * 0.1 + 0.03]));
    }
    const c = R("wrap", 15195332, 0.9);
    for (const [i, l, w, h] of [["R", [0.17, 0.6, 0], [0.23, 0.48, 0.12], [0.16, 0.56, 0.24]], ["L", [-0.17, 0.6, 0], [-0.24, 0.47, 0.06], [-0.12, 0.62, 0.16]]]) {
      const M = e.children.length;
      x0(e, a, a, c, l, w, h, 0.04);
      const u = e.children.slice(M);
      o?.attach(`arm${i}`, l, u.slice(0, -2)), o?.attach(`fore${i}`, w, u.slice(-2), `arm${i}`);
    }
  },
  succubus(e) {
    const { body: t, main: n, accent: o } = e, a = R("siren_skin", 15320790, 0.55), s = R("horn", 2759485, 0.45), c = R("wing_membrane", 5967662, 0.7, 0, { side: r.DoubleSide });
    Z0(t, a, a, s, { x: 0.06, hip: 0.36, knee: 0.2, r: 0.038, bend: 0.03 }, e.rig), t.add(d(ge([[0.17, 0.16], [0.15, 0.24], [0.11, 0.4], [0.12, 0.48], [0.13, 0.56], [0.08, 0.66]], 6, 0.02), n)), t.add(d(new _(0.105, 0.014, 6, 22), o, [0, 0.43, 0], [Math.PI / 2, 0, 0])), t.add(B(a, [0, 0.64, 0], [0, 0.7, 0.01], 0.032)), t.add(d(new m(0.1, 18, 14), a, [0, 0.79, 0.02], void 0, [0.95, 1.05, 1])), l0(t, U(p0("#f472b6", 16020150), 1.6), 0.8, 0.105, 0.036, 0.014, 0.6), t.add(d(new m(0.112, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.6), R("siren_hair", 1968927, 0.6), [0, 0.8, 0])), t.add(d(new G(0.09, 0.36, 14), R("siren_hair", 1968927, 0.6), [0, 0.62, -0.08], [Math.PI - 0.15, 0, 0])), j((i) => {
      t.add(d(new _(0.06, 0.016, 8, 16, Math.PI * 1.1), s, [i * 0.08, 0.9, 0], [0, i * 0.5, i > 0 ? 0 : Math.PI], [1, 1, 1])), t.add(d(new G(0.016, 0.05, 8), s, [i * 0.15, 0.88, 0.02], [0, 0, -i * 1.9]));
    }), t.add(d(new G(0.1, 0.12, 18, 1, !0, -Math.PI * 0.45, Math.PI * 0.9), R("veil", 16361684, 0.4, 0, { transparent: !0, opacity: 0.55, depthWrite: !1, side: r.DoubleSide }), [0, 0.73, 0.025], [Math.PI, 0, 0])), b0(e, "armR", [0.12, 0.62, 0], () => x0(t, a, a, a, [0.12, 0.62, 0], [0.19, 0.5, 0.06], [0.2, 0.55, 0.18], 0.028)), b0(e, "armL", [-0.12, 0.62, 0], () => x0(t, a, a, a, [-0.12, 0.62, 0], [-0.17, 0.48, 0.02], [-0.16, 0.36, 0.06], 0.028)), j((i) => b0(e, i < 0 ? "wingL" : "wingR", [i * 0.06, 0.59, -0.1], () => {
      const l = d(He(0.42, 0.34, 3), c, [i * 0.06, 0.58, -0.1], [0.2, i * -0.45, 0], [i, 1, 1]);
      t.add(l), t.add(B(s, [i * 0.06, 0.6, -0.1], [i * 0.36, 0.86, -0.28], 0.014, 8e-3));
    })), t.add(B(n, [0, 0.36, -0.1], [0.06, 0.22, -0.3], 0.022, 0.016)), t.add(B(n, [0.06, 0.22, -0.3], [0.16, 0.2, -0.42], 0.016, 0.012)), t.add(d(new r.OctahedronGeometry(0.045, 0), o, [0.19, 0.21, -0.45], [0, 0.6, 0], [1, 0.4, 1.4]));
  },
  gaol_bulwark({ body: e, main: t, accent: n, rig: o }) {
    const a = X0();
    Z0(e, s0(), a, s0(), { x: 0.12, hip: 0.32, knee: 0.17, r: 0.065, spread: 0.03 }, o), e.add(d($([[0.18, 0.28], [0.21, 0.36], [0.24, 0.52], [0.24, 0.6], [0.14, 0.68]], 24), t, [0, 0, -0.04])), j((s) => e.add(d(new m(0.11, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), a, [s * 0.24, 0.6, -0.04], [0, 0, -s * 0.4]))), e.add(d($([[0.13, 0.66], [0.15, 0.7], [0.15, 0.8], [0.12, 0.87], [0, 0.89]], 24), a, [0, 0, -0.04])), e.add(d(new I(0.2, 0.2, 0.015, 26), a, [0, 0.7, -0.04])), e.add(d(new y(0.16, 0.025, 0.04), J(), [0, 0.77, 0.1])), l0(e, n, 0.77, 0.105, 0.035, 0.012, 0.6), e.add(d(R0(ue(0.6, 0.76, 0.1), 0.06), s0(), [0, 0.42, 0.24])), e.add(d(R0(ue(0.52, 0.68, 0.08), 0.03), t, [0, 0.42, 0.27]));
    for (let s = -2; s <= 2; s++) e.add(d(new I(0.012, 0.012, 0.62, 10), a, [s * 0.1, 0.42, 0.29]));
    for (const s of [0.18, 0.66]) e.add(d(new y(0.5, 0.03, 0.025), a, [0, s, 0.29]));
    e.add(d(R0(ue(0.13, 0.15, 0.03), 0.025), n, [0, 0.45, 0.3])), e.add(d(new _(0.025, 8e-3, 6, 14), J(), [0, 0.47, 0.315])), e.add(d(new y(0.014, 0.04, 0.01), J(), [0, 0.43, 0.315]));
  },
  shard_caller({ body: e, main: t, accent: n }) {
    const o = U(p0("#67e8f9", 6809849), 1.3);
    me(e, t, n, { hem: 0.26 }), l0(e, o, 0.76, 0.16, 0.034, 0.014, 0.6), k0(e, t, C0(), [0.15, 0.6, 0], [0.24, 0.5, 0.14]), k0(e, t, C0(), [-0.15, 0.6, 0], [-0.21, 0.42, 0.08]), e.add(d(new r.OctahedronGeometry(0.07, 0), o, [0.25, 0.68, 0.16], [0, 0.3, 0], [0.8, 1.5, 0.8]));
    for (let a = 0; a < 3; a++) {
      const s = a / 3 * Math.PI * 2;
      e.add(d(new r.OctahedronGeometry(0.03, 0), o, [0.25 + Math.cos(s) * 0.09, 0.66, 0.16 + Math.sin(s) * 0.09], [0, s, 0.3], [0.7, 1.6, 0.7]));
    }
    j((a) => {
      for (let s = 0; s < 2; s++) e.add(d(new r.OctahedronGeometry(0.035 - s * 0.01, 0), o, [a * (0.15 + s * 0.03), 0.64 + s * 0.03, -0.04], [0, 0, -a * (0.3 + s * 0.3)], [0.6, 1.6, 0.6]));
    });
  },
  gilded_chaplain({ body: e, main: t, accent: n }) {
    const o = ee(), a = U(p0("#fde68a", 16639626), 1.5), s = R("chaplain_robe", 15918793, 0.85);
    me(e, s, o, { hem: 0.27 }), e.add(d(new y(0.1, 0.56, 0.02), t, [0, 0.34, 0.2], [-0.24, 0, 0])), e.add(d(new y(0.03, 0.12, 0.022), o, [0, 0.46, 0.18], [-0.24, 0, 0])), e.add(d(new y(0.08, 0.025, 0.022), o, [0, 0.48, 0.18], [-0.24, 0, 0])), l0(e, a, 0.76, 0.16, 0.034, 0.013, 0.6), e.add(d(new _(0.16, 0.012, 6, 30), o, [0, 0.78, -0.1]));
    for (let c = 0; c < 12; c++) {
      const i = c / 12 * Math.PI * 2;
      e.add(d(new G(0.014, 0.07, 4), o, [Math.cos(i) * 0.19, 0.78 + Math.sin(i) * 0.19, -0.1], [0, 0, i - Math.PI / 2]));
    }
    k0(e, s, C0(), [0.15, 0.6, 0], [0.24, 0.52, 0.14]), k0(e, s, C0(), [-0.15, 0.6, 0], [-0.21, 0.42, 0.08]), e.add(...Re(o, [0.24, 0.5, 0.16], [0.27, 0.32, 0.2], 0.015, 4e-3)), e.add(d($([[0, 0.2], [0.05, 0.22], [0.065, 0.26], [0.05, 0.3], [0.02, 0.33]], 16), o, [0.27, 0, 0.2])), e.add(d(new m(0.04, 12, 10), a, [0.27, 0.265, 0.2]));
  },
  chain_binder({ body: e, main: t, accent: n, rig: o }) {
    const a = R("pale_skin", 12101786, 0.75), s = s0();
    Z0(e, t, v0(), s, { x: 0.09, r: 0.055 }, o), e.add(d($([[0.15, 0.3], [0.16, 0.38], [0.19, 0.52], [0.21, 0.6], [0.12, 0.68]], 22), a)), e.add(d(R0(ue(0.26, 0.4, 0.04), 0.02), v0(), [0, 0.38, 0.15], [-0.1, 0, 0])), e.add(d(new _(0.165, 0.02, 8, 24), v0(), [0, 0.38, 0], [Math.PI / 2, 0, 0])), e.add(d(new y(0.07, 0.06, 0.03), n, [0, 0.38, 0.17])), e.add(d(new m(0.12, 18, 14), t, [0, 0.79, 0.02], void 0, [1, 1.05, 1])), e.add(d(new G(0.1, 0.18, 16), t, [0, 0.93, -0.01], [-0.2, 0, 0])), e.add(d(new G(0.18, 0.14, 18), t, [0, 0.66, 0], [0, 0, 0], [1, 1, 0.9])), j((c) => e.add(d(new m(0.026, 10, 8), J(), [c * 0.045, 0.8, 0.12], void 0, [1.2, 0.8, 0.5]))), l0(e, U(p0("#f59e0b", 16096779), 1.7), 0.8, 0.13, 0.045, 0.011, 0.8), j((c) => {
      x0(e, a, a, a, [c * 0.2, 0.6, 0], [c * 0.27, 0.45, 0.05], [c * 0.27, 0.33, 0.14], 0.045);
      for (let i = 0; i < 3; i++) e.add(d(new _(0.05, 0.01, 6, 16), s, [c * 0.27, 0.36 + i * 0.04, 0.11 - i * 0.03], [Math.PI / 2 - 0.6, 0, 0]));
    }), e.add(...Re(s, [0.27, 0.32, 0.16], [0.3, 0.05, 0.34], 0.022, 6e-3)), e.add(d(new _(0.06, 0.016, 8, 20, Math.PI * 1.6), s, [0.32, 0.03, 0.4], [Math.PI / 2, 0, 0.6])), e.add(...Re(s, [-0.27, 0.32, 0.16], [-0.22, 0.14, 0.24], 0.02, 6e-3));
  },
  silt_lurker({ body: e, main: t, accent: n }) {
    const o = R("mud", 3881514, 0.98);
    e.add(d(new m(0.32, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), t, [0, 0, -0.02], void 0, [1.15, 0.62, 1.1]));
    for (let a = 0; a < 9; a++) {
      const s = a / 9 * Math.PI * 2;
      e.add(d(new m(0.09, 12, 8), o, [Math.cos(s) * 0.36, 0.02, Math.sin(s) * 0.34], void 0, [1.3, 0.45, 1.1]));
    }
    for (const [a, s, c] of [[-0.12, -0.12, 1], [0.12, -0.12, 1], [0, -0.2, 1.1], [-0.18, 0.02, 0.9], [0.18, 0.02, 0.9], [0, -0.02, 1.2]])
      e.add(d(new m(0.1 * c, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), n, [a, 0.13 + (0.1 - Math.abs(a)) * 0.3, s], [0.4, a * 3, 0], [1.2, 0.35, 1]));
    e.add(d(new I(0.1, 0.12, 0.04, 22), J(), [0, 0.12, 0.27], [1.2, 0, 0]));
    for (let a = 0; a < 9; a++) {
      const s = a / 9 * Math.PI * 2, c = d(new G(0.016, 0.055, 6), ze(), [Math.cos(s) * 0.1, 0.12 + Math.sin(s) * 0.04, 0.29 + Math.sin(s) * 0.07], [1.2, 0, s + Math.PI / 2]);
      e.add(c);
    }
    j((a) => {
      e.add(B(t, [a * 0.09, 0.15, 0.14], [a * 0.13, 0.33, 0.2], 0.022, 0.014)), e.add(d(new m(0.035, 12, 10), R("lurker_eye", 15987144, 0.3), [a * 0.13, 0.35, 0.21])), e.add(d(new m(0.015, 8, 6), J(), [a * 0.13, 0.355, 0.24]));
    });
  },
  bog_chanter({ body: e, main: t, accent: n }) {
    const o = R("chanter_belly", 13223834, 0.55), a = R("chanter_weed", 3099170, 0.95), s = R("chanter_wet", 3820076, 0.25, 0.05), c = U(p0("#a3e635", 10741301), 0.55);
    j((i) => {
      e.add(...q(t, [i * 0.1, 0.22, -0.02], [i * 0.2, 0.15, 0.08], 0.06, 0.05)), e.add(B(t, [i * 0.2, 0.15, 0.08], [i * 0.14, 0.04, 0.06], 0.05, 0.035)), e.add(d(new m(0.05, 10, 8), s, [i * 0.15, 0.02, 0.11], void 0, [1.4, 0.4, 1.7]));
    }), e.add(d($([[0.02, 0.14], [0.2, 0.18], [0.24, 0.3], [0.21, 0.44], [0.14, 0.53], [0.05, 0.56]], 22), t, [0, 0, -0.03], [0.32, 0, 0])), e.add(d(new m(0.16, 16, 12), o, [0, 0.32, 0.09], [0.32, 0, 0], [1, 1.1, 0.6])), e.add(d(new m(0.15, 18, 14), t, [0, 0.55, 0.12], void 0, [1.35, 0.72, 1.1])), e.add(d(new _(0.12, 0.012, 6, 26, Math.PI), J(), [0, 0.52, 0.2], [Math.PI / 2 + 0.25, 0, Math.PI], [1.3, 1, 1])), e.add(d(new m(0.09, 14, 12), c, [0, 0.45, 0.2], void 0, [1.2, 0.9, 0.9])), j((i) => {
      e.add(d(new m(0.045, 12, 10), t, [i * 0.1, 0.62, 0.16])), e.add(d(new m(0.028, 10, 8), R("chanter_eye", 15261808, 0.2), [i * 0.11, 0.63, 0.19])), e.add(d(new y(8e-3, 0.03, 8e-3), J(), [i * 0.115, 0.63, 0.215]));
    }), j((i) => {
      x0(e, t, t, s, [i * 0.19, 0.42, 0.04], [i * 0.28, 0.5, 0.12], [i * 0.26, 0.64, 0.18], 0.032);
      for (let l = -1; l <= 1; l++) e.add(d(new G(0.012, 0.07, 5), s, [i * 0.26 + l * 0.022, 0.69, 0.19], [0, 0, l * 0.3]));
    }), e.add(B(fe(), [0.02, 0.4, -0.18], [0.06, 0.9, -0.24], 0.012, 9e-3));
    for (let i = 0; i < 4; i++) e.add(d(new G(0.01, 0.16, 5), R("reed", 9079370, 0.85), [0.06 + (i - 1.5) * 0.02, 0.92, -0.24], [0, 0, (i - 1.5) * 0.25]));
    e.add(d(new m(0.035, 10, 8), pe(), [0.06, 0.82, -0.24], void 0, [1, 1.2, 0.9])), e.add(d(new m(0.018, 8, 6), n, [0.06, 0.74, -0.22]));
    for (const [i, l, w] of [[0.16, 0.42, 0.02], [-0.15, 0.46, -0.06], [0.05, 0.5, -0.16], [-0.06, 0.36, -0.18]])
      e.add(d(new G(0.025, 0.14, 5), a, [i, l - 0.06, w], [Math.PI, 0, 0], [1, 1, 0.4]));
  },
  bell_ringer({ body: e, main: t, accent: n, rig: o }) {
    const a = R("bell_brass", 13145914, 0.3, 0.85), s = s0(), c = R("old_skin", 13084044, 0.75);
    Z0(e, t, t, v0(), { x: 0.08, r: 0.05, hip: 0.32 }, o), e.add(d($([[0.17, 0.12], [0.18, 0.2], [0.17, 0.34], [0.18, 0.48], [0.2, 0.58], [0.12, 0.66]], 22), t, [0, 0, 0], [0.18, 0, 0])), e.add(d(new _(0.175, 0.018, 8, 24), v0(), [0, 0.36, 0.03], [Math.PI / 2 + 0.18, 0, 0])), e.add(d(new _(0.045, 7e-3, 6, 16), s, [0.13, 0.32, 0.12], [0.3, 0.9, 0]));
    for (let i = 0; i < 4; i++) e.add(d(new y(0.012, 0.06, 6e-3), s, [0.11 + i * 0.016, 0.27, 0.14], [0, 0, (i - 1.5) * 0.3]));
    e.add(d(new m(0.1, 16, 12), c, [0, 0.74, 0.1])), e.add(d(new m(0.11, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), v0(), [0, 0.77, 0.09], [-0.15, 0, 0], [1, 0.7, 1.05])), e.add(d(new G(0.022, 0.07, 8), c, [0, 0.73, 0.21], [Math.PI / 2 + 0.3, 0, 0])), e.add(d(new G(0.06, 0.12, 10), R("grey_beard", 12104876, 0.95), [0, 0.64, 0.15], [Math.PI + 0.25, 0, 0], [1, 1, 0.6])), l0(e, R("rheumy_eye", 14209728, 0.3), 0.76, 0.185, 0.035, 0.011, 0.5), x0(e, t, t, c, [-0.18, 0.58, 0.04], [-0.22, 0.44, 0.1], [-0.2, 0.33, 0.16], 0.035), x0(e, t, t, c, [0.18, 0.6, 0.04], [0.28, 0.76, 0.06], [0.24, 0.95, 0.12], 0.035), e.add(d(new _(0.03, 8e-3, 6, 14), s, [0.24, 0.86, 0.12], [Math.PI / 2, 0, 0])), e.add(...Re(s, [0.24, 0.86, 0.12], [0.2, 0.5, 0.06], 0.016, 5e-3)), e.add(B(fe(), [0.24, 0.88, 0.14], [0.24, 0.98, 0.12], 0.014)), e.add(d($([[2e-3, -0.17], [0.08, -0.18], [0.088, -0.17], [0.065, -0.12], [0.052, -0.06], [0.038, -0.012], [2e-3, 0]], 22), a, [0.24, 0.89, 0.15])), e.add(d(new _(0.083, 8e-3, 6, 24), n, [0.24, 0.715, 0.15], [Math.PI / 2, 0, 0])), e.add(d(new m(0.022, 10, 8), s, [0.24, 0.7, 0.15]));
  },
  bat(e) {
    const { body: t, main: n, accent: o } = e, a = n, s = R("bat_membrane", 2757184, 0.75, 0, { side: r.DoubleSide }), c = U(p0("#ef4444", 15680580), 1.8);
    t.add(d(new m(0.13, 18, 14), a, [0, 0.55, -0.02], [0.3, 0, 0], [1, 1.15, 1])), t.add(d(new m(0.095, 16, 12), a, [0, 0.66, 0.08])), t.add(d(new G(0.04, 0.05, 10), a, [0, 0.64, 0.17], [Math.PI / 2, 0, 0])), j((i) => {
      t.add(d(new G(0.045, 0.14, 12), a, [i * 0.055, 0.77, 0.06], [-0.1, 0, -i * 0.3], [1, 1, 0.5])), t.add(d(new G(0.028, 0.1, 10), o, [i * 0.056, 0.76, 0.075], [-0.1, 0, -i * 0.3], [1, 1, 0.3])), t.add(d(new G(9e-3, 0.03, 6), ze(), [i * 0.018, 0.605, 0.165], [Math.PI, 0, 0]));
    }), l0(t, c, 0.68, 0.16, 0.04, 0.016, 0.8), t.add(d(new m(0.025, 10, 8), J(), [0, 0.615, 0.165], void 0, [1.2, 0.8, 0.6])), j((i) => b0(e, i < 0 ? "wingL" : "wingR", [i * 0.08, 0.57, -0.02], () => {
      t.add(d(He(0.46, 0.26, 3), s, [i * 0.08, 0.56, -0.02], [0.35, 0, i * 0.25], [i, 1, 1]));
      for (const [l, w] of [[0.46, 0.15], [0.32, -0.03], [0.17, -0.04]]) {
        const h = Math.cos(i * 0.25), M = Math.sin(i * 0.25), u = i * l, f = [i * 0.08 + u * h - w * M, 0.56 + u * M + w * h, -0.02 + w * 0.35];
        t.add(B(a, [i * 0.08, 0.57, -0.02], f, 0.012, 6e-3, 6));
      }
    })), j((i) => t.add(d(new G(0.015, 0.06, 6), a, [i * 0.04, 0.42, -0.04], [Math.PI, 0, 0])));
  },
  dwarf_ghoul(e) {
    const { body: t, main: n, accent: o } = e, a = R("husk_skin", 9276282, 0.85), s = R("husk_beard", 12170144, 0.95), c = ee();
    Z0(t, n, n, s0(), { x: 0.09, hip: 0.28, knee: 0.15, r: 0.055, spread: 0.02, bend: 0.04 }, e.rig), t.add(d($([[0.16, 0.22], [0.19, 0.3], [0.21, 0.42], [0.2, 0.52], [0.12, 0.58]], 24), n, [0, 0, 0.02], [0.25, 0, 0])), t.add(d(new _(0.18, 0.022, 8, 24), v0(), [0, 0.3, 0.02], [Math.PI / 2 + 0.25, 0, 0])), t.add(d(new m(0.11, 18, 14), a, [0, 0.62, 0.12], void 0, [1, 0.95, 1])), t.add(d(new y(0.17, 0.035, 0.05), a, [0, 0.665, 0.2], [0.2, 0, 0])), j((i) => t.add(d(new m(0.03, 10, 8), J(), [i * 0.04, 0.635, 0.2], void 0, [1.1, 0.9, 0.5]))), l0(t, U(p0("#a855f7", 11032055), 1.8), 0.635, 0.215, 0.04, 0.012, 0.9), t.add(d(new G(0.1, 0.22, 16), s, [0, 0.47, 0.2], [Math.PI + 0.35, 0, 0], [1, 1, 0.6])), j((i) => {
      t.add(B(s, [i * 0.04, 0.42, 0.25], [i * 0.05, 0.28, 0.27], 0.022, 0.012)), t.add(d(new _(0.022, 8e-3, 6, 14), c, [i * 0.047, 0.34, 0.265], [Math.PI / 2, 0, 0]));
    }), t.add(d(new I(0.1, 0.095, 0.05, 22, 1, !0, 0.4, Math.PI * 1.75), c, [0.01, 0.72, 0.11], [0.1, 0, 0.2]));
    for (let i = 0; i < 5; i++) {
      const l = 0.6 + i / 5 * Math.PI * 1.7;
      t.add(d(new G(0.018, 0.05, 4), c, [0.01 + Math.cos(l) * 0.098 + 0.015, 0.76 + Math.cos(l) * 0.02, 0.11 + Math.sin(l) * 0.098], [0.1, 0, 0.2]));
    }
    j((i) => b0(e, i < 0 ? "armL" : "armR", [i * 0.19, 0.5, 0.06], () => {
      x0(t, n, a, a, [i * 0.19, 0.5, 0.06], [i * 0.23, 0.42, 0.2], [i * 0.2, 0.42, 0.34], 0.035);
      for (let l = 0; l < 3; l++) t.add(B(a, [i * 0.2, 0.42, 0.36], [i * (0.18 + l * 0.02), 0.39, 0.42], 8e-3, 5e-3, 6));
    }));
  },
  scorpio({ body: e, main: t, accent: n }) {
    const o = t, a = U(p0("#fbbf24", 16498468), 1.4);
    for (let h = 0; h < 4; h++)
      e.add(d(new m(0.15 - h * 0.012, 18, 12), o, [0, 0.17, 0.12 - h * 0.11], void 0, [1.1, 0.5, 0.75])), e.add(d(new _(0.13 - h * 0.012, 8e-3, 6, 22, Math.PI), a, [0, 0.17, 0.08 - h * 0.11], [0, 0, 0], [1.1, 0.55, 1]));
    e.add(d(new m(0.1, 16, 12), o, [0, 0.16, 0.24], void 0, [1, 0.6, 0.9])), l0(e, a, 0.2, 0.32, 0.03, 0.012, 1), j((h) => {
      for (let M = 0; M < 4; M++) {
        const u = 0.12 - M * 0.1, f = [h * 0.13, 0.16, u], p = [h * 0.28, 0.22, u + 0.02], g = [h * 0.36, 0, u - 0.02];
        e.add(...q(o, f, p, 0.018, 0.016)), e.add(B(o, p, g, 0.016, 8e-3, 8));
      }
      e.add(...q(o, [h * 0.1, 0.17, 0.28], [h * 0.2, 0.2, 0.38], 0.03, 0.028)), e.add(...q(o, [h * 0.2, 0.2, 0.38], [h * 0.2, 0.2, 0.5], 0.032, 0.04)), e.add(d(new m(0.06, 14, 10), o, [h * 0.2, 0.2, 0.54], void 0, [0.8, 0.7, 1.2])), e.add(d(new G(0.032, 0.14, 10), n, [h * 0.18, 0.2, 0.64], [Math.PI / 2, 0, h * 0.1], [1, 1, 0.7])), e.add(d(new G(0.026, 0.12, 10), n, [h * 0.24, 0.21, 0.62], [Math.PI / 2 - 0.1, 0, -h * 0.3], [1, 1, 0.7]));
    });
    const s = 0.2, c = -0.22, i = 0.26, l = 6;
    for (let h = 0; h < l; h++) {
      const M = Math.PI * (0.08 + h / (l - 1) * 0.7);
      e.add(d(new m(0.065 - h * 6e-3, 14, 10), o, [0, s + Math.sin(M) * i, c - Math.cos(M) * i], [M, 0, 0], [1, 0.8, 1.1]));
    }
    const w = Math.PI * 0.9;
    e.add(d(new m(0.045, 12, 10), a, [0, s + Math.sin(w) * i, c - Math.cos(w) * i])), e.add(d(new G(0.03, 0.14, 10), a, [0, s + Math.sin(w) * i - 0.04, c - Math.cos(w) * i + 0.06], [2.4, 0, 0]));
  },
  burning_fist({ body: e, main: t, accent: n }) {
    const o = R("black_iron", 2829104, 0.45, 0.75), a = U(p0("#fb923c", 16486972), 1.6), s = U(16639626, 1.8);
    e.add(d(new y(0.3, 0.22, 0.24), t, [0, 0.56, -0.02]));
    for (let c = 0; c < 4; c++) {
      const i = -0.11 + c * 0.075;
      e.add(...q(t, [i, 0.66, 0.08], [i, 0.66, 0.16], 0.036, 0.034)), e.add(...q(t, [i, 0.66, 0.16], [i, 0.56, 0.18], 0.034, 0.03)), e.add(B(t, [i, 0.56, 0.18], [i, 0.5, 0.12], 0.03, 0.026)), e.add(d(new m(0.026, 10, 8), a, [i, 0.68, 0.16], void 0, [1, 0.7, 0.8]));
    }
    e.add(...q(t, [-0.16, 0.54, 0.04], [-0.16, 0.5, 0.16], 0.04, 0.034)), e.add(B(t, [-0.16, 0.5, 0.16], [-0.08, 0.5, 0.2], 0.034, 0.028)), e.add(d($([[0.15, 0.36], [0.17, 0.39], [0.17, 0.46], [0.15, 0.48]], 24), o, [0, 0, -0.04], void 0, [1, 1, 0.85]));
    for (let c = 0; c < 6; c++) {
      const i = c / 6 * Math.PI * 2;
      e.add(d(new m(0.014, 8, 6), X0(), [Math.cos(i) * 0.17, 0.42, Math.sin(i) * 0.145 - 0.04]));
    }
    e.add(d(new G(0.15, 0.36, 18), a, [0, 0.18, -0.05], [Math.PI, 0, 0])), e.add(d(new G(0.08, 0.26, 14), s, [0, 0.22, -0.05], [Math.PI, 0, 0]));
  },
  brimstone_warden({ body: e, main: t, accent: n, enemy: o, rig: a }) {
    const s = t, c = U(p0(o.accentColor, 16436245), 1.2), i = U(16347926, 1.6);
    Z0(e, s, s, s, { x: 0.12, hip: 0.28, knee: 0.15, r: 0.07, spread: 0.02 }, a), e.add(d(new r.DodecahedronGeometry(0.24, 1), s, [0, 0.44, 0], [0.2, 0.4, 0], [1.1, 0.95, 0.85])), e.add(d(new r.DodecahedronGeometry(0.1, 0), nt(), [0.12, 0.56, -0.14], [0.5, 0.2, 0.1])), e.add(d(new r.DodecahedronGeometry(0.08, 0), nt(), [-0.15, 0.5, -0.12], [0.1, 0.7, 0.3]));
    for (const [l, w, h] of [[0.06, 0.4, 0.6], [-0.08, 0.48, -0.4], [0.02, 0.32, -0.2]]) e.add(d(new y(0.012, 0.14, 0.01), i, [l, w, 0.2], [0.2, 0, h]));
    e.add(d(new r.DodecahedronGeometry(0.09, 0), s, [0, 0.66, 0.1])), l0(e, c, 0.67, 0.18, 0.035, 0.014, 0.7), j((l) => {
      e.add(...q(s, [l * 0.2, 0.56, 0], [l * 0.26, 0.74, 0.03], 0.06, 0.05)), e.add(...q(s, [l * 0.26, 0.74, 0.03], [l * 0.16, 0.86, 0.02], 0.05, 0.045));
    }), e.add(d($([[0.03, 0.82], [0.12, 0.84], [0.2, 0.9], [0.22, 0.95], [0.2, 0.96]], 24), s0())), e.add(d(new _(0.21, 0.014, 6, 28), R("brass", 11962938, 0.36, 0.8), [0, 0.955, 0], [Math.PI / 2, 0, 0])), e.add(d(new m(0.18, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), c, [0, 0.93, 0], void 0, [1, 0.45, 1]));
    for (let l = 0; l < 3; l++) {
      const w = l / 3 * Math.PI * 2;
      e.add(d(new G(0.05, 0.16, 10), i, [Math.cos(w) * 0.07, 1.04, Math.sin(w) * 0.07], [0, 0, Math.cos(w) * 0.2]));
    }
    e.add(d(new G(0.07, 0.22, 12), U(16639626, 1.8), [0, 1.06, 0]));
  },
  cinder_herald({ body: e, main: t, accent: n, enemy: o }) {
    const a = U(p0(o.accentColor, 16486972), 1.5);
    me(e, t, R("ash_trim", 2696484, 0.9), { hem: 0.28, height: 0.7, pointed: !0 }), l0(e, a, 0.8, 0.16, 0.034, 0.014, 0.6), k0(e, t, R("ash_skin", 5722958, 0.9), [0.15, 0.64, 0], [0.24, 0.5, 0.1]), k0(e, t, R("ash_skin", 5722958, 0.9), [-0.15, 0.64, 0], [-0.2, 0.44, 0.1]), e.add(B(fe(), [0.24, 0.05, 0.1], [0.24, 0.98, 0.1], 0.018, 0.02)), e.add(d($([[0.03, 0.95], [0.045, 0.98], [0.04, 1.02]], 14), s0(), [0.24, 0, 0.1])), e.add(d(new r.OctahedronGeometry(0.07, 0), a, [0.24, 1.07, 0.1], void 0, [0.9, 1.5, 0.9]));
    const s = new r.Shape();
    s.moveTo(0, 0), s.lineTo(0.18, -0.03), s.lineTo(0.12, -0.09), s.lineTo(0.18, -0.15), s.lineTo(0, -0.18), e.add(d(R0(s, 8e-3), n, [0.25, 0.92, 0.1], [0, -0.3, 0])), e.add(d(new _(0.16, 0.022, 5, 6), a, [0, 0.55, -0.22])), e.add(d(new _(0.08, 0.014, 5, 3), a, [0, 0.55, -0.22]));
  },
  shade_duelist({ body: e, main: t, accent: n }) {
    const o = R("razor_steel", 15134197, 0.18, 0.9), a = U(p0("#a5b4fc", 10859772), 1.8), s = R("shade_wisp", 1973067, 0.8, 0, { transparent: !0, opacity: 0.7, depthWrite: !1 });
    e.add(...q(t, [0.06, 0.36, 0.02], [0.08, 0.2, 0.16], 0.04, 0.035)), e.add(B(t, [0.08, 0.2, 0.16], [0.08, 0.06, 0.18], 0.035, 0.026)), e.add(d(new m(0.035, 10, 8), D0(), [0.08, 0.035, 0.21], void 0, [0.9, 0.7, 1.6])), e.add(...q(t, [-0.06, 0.36, -0.02], [-0.08, 0.2, -0.14], 0.04, 0.035)), e.add(B(t, [-0.08, 0.2, -0.14], [-0.1, 0.06, -0.27], 0.035, 0.026)), e.add(d(new m(0.035, 10, 8), D0(), [-0.1, 0.035, -0.26], void 0, [0.9, 0.7, 1.6])), e.add(d($([[0.09, 0.34], [0.1, 0.4], [0.12, 0.52], [0.14, 0.6], [0.08, 0.68]], 20), t, [0, 0, 0.02], [0.15, 0, 0])), e.add(d(new _(0.095, 0.012, 6, 22), n, [0, 0.39, 0.02], [Math.PI / 2 + 0.15, 0, 0])), e.add(d(new I(0.1, 0.13, 0.1, 22, 1, !0, Math.PI * 0.6, Math.PI * 1.1), t, [0, 0.72, 0.03], void 0, void 0)), e.add(d(new I(0.15, 0.24, 0.42, 22, 1, !0, Math.PI * 0.55, Math.PI * 0.9), R("shade_cape", 1249582, 0.85, 0, { side: r.DoubleSide }), [0, 0.47, -0.02], [-0.15, 0, 0])), e.add(d(new m(0.09, 16, 12), t, [0, 0.8, 0.07])), l0(e, a, 0.81, 0.15, 0.03, 0.014, 0.6), x0(e, t, t, D0(), [0.12, 0.63, 0.04], [0.2, 0.58, 0.18], [0.22, 0.56, 0.32], 0.03), e.add(d(new m(0.05, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), n, [0.22, 0.56, 0.35], [Math.PI / 2, 0, 0])), e.add(d(ae(0.6, 0.022, 8e-3, 0.06), o, [0.22, 0.56, 0.36], [Math.PI / 2, 0, 0])), x0(e, t, t, D0(), [-0.12, 0.63, 0], [-0.2, 0.72, -0.08], [-0.16, 0.82, -0.14], 0.03);
    for (let c = 0; c < 4; c++) e.add(d(new G(0.04, 0.24, 8), s, [(c - 1.5) * 0.06, 0.3, -0.16], [Math.PI + 0.5 + c % 2 * 0.2, 0, (c - 1.5) * 0.15]));
  },
  dwarf_warlock({ body: e, main: t, accent: n }) {
    const o = U(p0("#e879f9", 15235577), 1.6), a = R("page", 15326400, 0.9);
    me(e, t, n, { hem: 0.26, pointed: !0 }), l0(e, o, 0.76, 0.16, 0.034, 0.014, 0.6), k0(e, t, C0(), [0.15, 0.6, 0], [0.2, 0.5, 0.17]), k0(e, t, C0(), [-0.15, 0.6, 0], [-0.2, 0.5, 0.17]), j((s) => {
      e.add(d(new y(0.15, 0.012, 0.2), R("book_cover", 3870026, 0.7), [s * 0.075, 0.54, 0.28], [0, 0, -s * 0.18])), e.add(d(new y(0.14, 0.02, 0.18), a, [s * 0.07, 0.555, 0.28], [0, 0, -s * 0.18])), e.add(d(new y(0.08, 4e-3, 0.012), o, [s * 0.07, 0.568, 0.24], [0, 0, -s * 0.18])), e.add(d(new y(0.06, 4e-3, 0.012), o, [s * 0.07, 0.568, 0.29], [0, 0, -s * 0.18]));
    }), e.add(d(new G(0.012, 0.18, 6), R("quill", 16118015, 0.6), [0.14, 0.66, 0.3], [0.3, 0, -0.5])), e.add(d(new m(0.016, 8, 6), o, [0.1, 0.58, 0.29]));
    for (let s = 0; s < 3; s++) {
      const c = s / 3 * Math.PI * 2;
      e.add(d(new _(0.03, 6e-3, 4, 4), o, [Math.cos(c) * 0.3, 0.75 + s * 0.05, Math.sin(c) * 0.3]));
    }
  },
  thief(e) {
    const { body: t, main: n, accent: o } = e, a = R("razor_steel", 15134197, 0.18, 0.9);
    Z0(t, D0(), D0(), v0(), { x: 0.08, hip: 0.3, knee: 0.16, bend: 0.06, r: 0.045, spread: 0.03 }, e.rig), t.add(d(ge([[0.24, 0.14], [0.22, 0.2], [0.17, 0.4], [0.15, 0.55], [0.1, 0.62]], 6, 0.035), n, [0, 0, 0.02], [0.25, 0, 0])), t.add(d(new m(0.13, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.78), n, [0, 0.66, 0.12], [-0.6, 0, 0], [1, 1.1, 1.15])), t.add(d(new m(0.09, 14, 10), J(), [0, 0.64, 0.17], void 0, [1, 1, 0.7])), t.add(d(new m(0.085, 14, 10, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.48), D0(), [0, 0.645, 0.18], void 0, [1, 1, 0.8])), l0(t, U(p0("#facc15", 16436245), 1.5), 0.665, 0.275, 0.034, 0.016, 0.6), b0(e, "armR", [0.15, 0.52, 0.1], () => {
      x0(t, n, D0(), v0(), [0.15, 0.52, 0.1], [0.23, 0.4, 0.16], [0.22, 0.33, 0.27], 0.035), t.add(d(ae(0.24, 0.04, 0.01, 0.07, 0.025), a, [0.22, 0.34, 0.3], [1.3, 0, 0])), t.add(d(new y(0.07, 0.016, 0.02), ee(), [0.22, 0.34, 0.29], [1.3, 0, 0]));
    }), b0(e, "armL", [-0.15, 0.52, 0.1], () => {
      x0(t, n, D0(), v0(), [-0.15, 0.52, 0.1], [-0.21, 0.38, 0.12], [-0.2, 0.3, 0.16], 0.035), t.add(d(new m(0.075, 14, 10), o, [-0.21, 0.22, 0.16], void 0, [1, 0.95, 1])), t.add(d(new G(0.04, 0.05, 12), o, [-0.21, 0.31, 0.16])), t.add(d(new _(0.03, 7e-3, 6, 14), v0(), [-0.21, 0.29, 0.16], [Math.PI / 2, 0, 0]));
    });
  },
  shaman(e) {
    const { body: t, main: n, accent: o } = e, a = U(9684477, 1.8), s = R("copper", 12611642, 0.35, 0.8);
    me(t, n, o, { hem: 0.26 }), t.add(d(R0(ue(0.14, 0.17, 0.05), 0.03), o, [0, 0.75, 0.13])), j((c) => t.add(d(new y(0.04, 0.014, 0.02), J(), [c * 0.035, 0.77, 0.15], [0, 0, c * 0.25]))), l0(t, a, 0.77, 0.155, 0.035, 0.01, 0.6);
    for (let c = -2; c <= 2; c++)
      t.add(d(new G(0.025, 0.22, 8), c % 2 ? o : R("feather_white", 15067115, 0.8), [c * 0.045, 0.9, 0.04], [-0.2, 0, -c * 0.28], [1, 1, 0.35]));
    b0(e, "armL", [-0.15, 0.6, 0], () => k0(t, n, C0(), [-0.15, 0.6, 0], [-0.22, 0.48, 0.12])), b0(e, "armR", [0.15, 0.6, 0], () => {
      k0(t, n, C0(), [0.15, 0.6, 0], [0.24, 0.5, 0.1]), t.add(B(fe(), [0.24, 0.04, 0.08], [0.24, 0.92, 0.08], 0.016, 0.02));
      for (let c = 0; c < 5; c++) t.add(d(new _(0.026, 6e-3, 6, 14), s, [0.24, 0.72 + c * 0.035, 0.08], [Math.PI / 2, 0, 0]));
      t.add(d(new r.IcosahedronGeometry(0.065, 0), a, [0.24, 0.99, 0.08])), t.add(d(new _(0.08, 6e-3, 4, 20), a, [0.24, 0.99, 0.08], [0.6, 0.3, 0]));
    });
  },
  crab({ body: e, main: t, accent: n, rig: o }) {
    const a = U(16639626, 1.2);
    e.add(d($([[1e-3, 0.02], [0.2, 0.02], [0.27, 0.12], [0.3, 0.22], [0.27, 0.3], [0.16, 0.36], [1e-3, 0.38]], 26), t, [0, 0, -0.02], void 0, [1.3, 1, 1.05]));
    for (const [c, i] of [[0.14, 0.275], [0.22, 0.3], [0.3, 0.27]])
      e.add(d(new _(i, 0.016, 6, 30), n, [0, c, -0.02], [Math.PI / 2, 0, 0], [1.3, 1, 1]));
    e.add(d(new y(0.06, 0.06, 0.32), n, [0, 0.36, -0.02]));
    const s = [[], []];
    j((c) => {
      e.add(...q(t, [c * 0.1, 0.3, 0.2], [c * 0.12, 0.44, 0.26], 0.018, 0.015)), e.add(d(new m(0.036, 12, 10), a, [c * 0.12, 0.45, 0.27])), e.add(d(new m(0.016, 8, 6), J(), [c * 0.12, 0.45, 0.295], void 0, [1, 1, 0.5]));
      const i = e.children.length;
      x0(e, t, t, n, [c * 0.24, 0.2, 0.12], [c * 0.36, 0.24, 0.26], [c * 0.34, 0.22, 0.4], 0.034), e.add(d(new G(0.055, 0.2, 8), n, [c * 0.36, 0.22, 0.5], [Math.PI / 2, 0, -c * 0.25])), e.add(d(new m(0.02, 8, 6), J(), [c * 0.36, 0.22, 0.6]));
      const l = d(new G(0.04, 0.15, 7), t, [c * 0.31, 0.19, 0.48], [Math.PI / 2, 0, c * 0.2]), [w, h] = c < 0 ? ["clawL", "pincerL"] : ["clawR", "pincerR"];
      o?.attach(w, [c * 0.24, 0.2, 0.12], e.children.slice(i)), o?.attach(h, [c * 0.33, 0.2, 0.41], [l], w), e.add(l), [0.1, -0.03, -0.16].forEach((M, u) => {
        const f = e.children.length;
        e.add(...q(t, [c * 0.2, 0.18, M], [c * 0.36, 0.27, M + 0.02], 0.024, 0.02)), e.add(B(n, [c * 0.36, 0.27, M + 0.02], [c * 0.47, 0, M - 0.02], 0.02, 0.011)), e.add(d(new m(0.016, 8, 6), n, [c * 0.47, 0.012, M - 0.02])), s[(u + (c < 0 ? 0 : 1)) % 2].push(...e.children.slice(f));
      });
    }), o?.attach("tripodA", [0, 0, 0], s[0]), o?.attach("tripodB", [0, 0, 0], s[1]);
  },
  swarm({ body: e, main: t, accent: n }) {
    const o = k("swarm_wing", () => new r.MeshStandardMaterial({ color: 14870768, transparent: !0, opacity: 0.55, roughness: 0.2, side: r.DoubleSide, depthWrite: !1 })), a = U(15680580, 1.1);
    for (let s = 0; s < 6; s++) {
      const c = s / 6 * Math.PI * 2, i = new r.Group();
      i.position.set(Math.cos(c) * 0.22, 0.44 + s % 3 * 0.12, Math.sin(c) * 0.22), i.rotation.y = c + Math.PI / 2, i.add(
        d(new m(0.032, 10, 8), t, [0, 0, 0], void 0, [1, 0.9, 1.1]),
        d(new m(0.04, 10, 8), s % 2 === 0 ? t : n, [0, 0, -0.055], void 0, [0.85, 0.85, 1.5]),
        d(new m(0.02, 8, 6), J(), [0, 6e-3, 0.036]),
        d(new m(7e-3, 6, 5), a, [0.011, 0.012, 0.05]),
        d(new m(7e-3, 6, 5), a, [-0.011, 0.012, 0.05]),
        d(He(0.1, 0.05, 2, 6e-3), o, [0.02, 0.03, 0], [0.25, 0, 0.3]),
        d(He(0.1, 0.05, 2, 6e-3), o, [-0.02, 0.03, 0], [0.25, Math.PI, 0.3])
      ), e.add(i);
    }
  },
  mire_sovereign({ body: e, main: t, accent: n }) {
    const o = U(8702998, 1.2);
    e.add(d(new m(0.46, 24, 18), t, [0, 0.36, 0], void 0, [1.1, 0.82, 1.1]));
    for (let s = 0; s < 7; s++) {
      const c = s / 7 * Math.PI * 2 + 0.3, i = 0.36 + s % 2 * 0.06;
      e.add(d(new m(0.13 + s % 3 * 0.025, 14, 10), t, [Math.cos(c) * i, 0.18 + s % 2 * 0.05, Math.sin(c) * i], void 0, [1, 0.7, 1]));
    }
    j((s) => {
      e.add(d(new m(0.12, 14, 10), J(), [s * 0.17, 0.5, 0.34], void 0, [1, 1.1, 0.55])), e.add(d(new m(0.085, 14, 10), n, [s * 0.17, 0.5, 0.38], void 0, [1, 1.05, 0.6])), e.add(d(new m(0.035, 10, 8), o, [s * 0.17, 0.5, 0.44], void 0, [1, 1, 0.5])), e.add(d(new m(0.012, 8, 6), J(), [s * 0.2, 0.53, 0.46]));
    });
    const a = [
      [[0.32, 0.26, 0.18], 0.13],
      [[-0.3, 0.5, -0.15], 0.1],
      [[0.12, 0.7, -0.1], 0.07],
      [[-0.18, 0.2, 0.38], 0.06]
    ];
    for (const [s, c] of a) e.add(d(new m(c, 14, 10), n, s));
    for (let s = 0; s < 4; s++) {
      const c = s / 4 * Math.PI * 2 + 1.1, i = [Math.cos(c) * 0.3, 0.5, Math.sin(c) * 0.3], l = [Math.cos(c) * 0.58, 0.04, Math.sin(c) * 0.58];
      e.add(B(t, i, l, 0.05, 0.035)), e.add(d(new m(0.045, 10, 8), n, [l[0], 0.045, l[2]], void 0, [1, 0.55, 1]));
    }
    for (let s = 0; s < 5; s++) {
      const c = s / 5 * Math.PI * 2;
      e.add(d(new G(0.035, 0.14, 8), n, [Math.cos(c) * 0.14, 0.8, Math.sin(c) * 0.14]));
    }
  },
  evil_eye({ body: e, main: t, accent: n }) {
    const o = s0();
    e.add(d(new m(0.32, 24, 18), t, [0, 0.56, 0])), e.add(d(new _(0.33, 0.045, 8, 28, Math.PI), o, [0, 0.56, 0.02])), e.add(d(new m(0.17, 16, 12), n, [0, 0.56, 0.24], void 0, [1, 1, 0.45])), e.add(d(new _(0.17, 0.018, 8, 24), J(), [0, 0.56, 0.245])), e.add(d(new m(0.06, 14, 10), J(), [0, 0.56, 0.34], void 0, [0.35, 1.5, 0.5])), e.add(d(new m(0.022, 8, 6), U(16777215, 1.2), [0.07, 0.64, 0.33]));
    for (let a = 0; a < 3; a++) {
      const s = (a - 1) * 0.3, c = [s, 0.03, -0.34 - (a === 1 ? 0.04 : 0)];
      e.add(...q(t, [s * 0.4, 0.3, -0.12], c, 0.05, 0.018)), e.add(d(new m(0.03, 10, 8), n, [c[0], 0.03, c[2]]));
    }
  },
  vaelor({ body: e, main: t, accent: n }) {
    const o = U(16707722, 0.8);
    e.add(d(new r.IcosahedronGeometry(0.46, 1), t, [0, 0.72, 0], void 0, [1, 1.15, 0.9])), e.add(d(new m(0.2, 14, 12), n, [0, 0.74, 0.34])), e.add(d(new _(0.2, 0.02, 8, 24), J(), [0, 0.74, 0.36])), e.add(d(new m(0.07, 14, 10), J(), [0, 0.74, 0.5], void 0, [0.45, 1.5, 0.5])), e.add(d(new m(0.025, 8, 6), o, [0.06, 0.78, 0.5]));
    const a = [
      [[0.12, 0.74, 0.36], 0.35],
      [[-0.3, 0.9, 0.2], -0.6],
      [[0.28, 0.5, 0.22], 0.9]
    ];
    for (const [s, c] of a) e.add(d(new y(0.03, 0.5, 0.03), n, s, [0, 0, c]));
    e.add(d(new r.CylinderGeometry(0.34, 0.5, 0.16, 6), t, [0, 0.08, 0])), e.add(d(new _(0.4, 0.015, 6, 36), n, [0, 0.17, 0], [Math.PI / 2, 0, 0]));
    for (let s = 0; s < 6; s++) {
      const c = s / 6 * Math.PI * 2;
      e.add(d(new r.OctahedronGeometry(0.1, 0), n, [Math.cos(c) * 0.72, 0.6 + s % 2 * 0.3, Math.sin(c) * 0.72], [0, c, 0], [0.6, 1.4, 0.6]));
    }
  },
  mimic({ body: e }) {
    const { root: t, lid: n } = Bt({ mouth: !0 });
    n.rotation.x = Ct, e.add(t), e.userData.mimicLid = n;
  },
  spark_automaton({ body: e, main: t, accent: n }) {
    const o = U(9684477, 1.4);
    e.add(d(new m(0.22, 18, 14), t, [0, 0.56, 0], void 0, [1, 0.8, 1])), e.add(d(new _(0.225, 0.025, 8, 36), n, [0, 0.56, 0], [Math.PI / 2, 0, 0])), e.add(d(new m(0.07, 14, 10), o, [0, 0.56, 0.2], void 0, [1, 1, 0.5])), e.add(d(new _(0.075, 0.012, 8, 20), n, [0, 0.56, 0.205]));
    for (let a = 0; a < 3; a++) {
      const s = a / 3 * Math.PI * 2 + 0.2;
      e.add(B(n, [0, 0.5, 0], [Math.cos(s) * 0.24, 0.42, Math.sin(s) * 0.24], 0.016, 0.012)), e.add(d(ae(0.14, 0.05, 0.012, 0.04), n, [Math.cos(s) * 0.2, 0.42, Math.sin(s) * 0.2], [Math.PI / 2, 0, s]));
    }
    e.add(d(new G(0.07, 0.14, 10), U(6333946, 1.1), [0, 0.36, 0], [Math.PI, 0, 0])), e.add(B(n, [0, 0.76, 0], [0, 0.92, 0], 0.03, 0.02));
    for (let a = 0; a < 3; a++) e.add(d(new _(0.035 + a * 8e-3, 8e-3, 6, 14), n, [0, 0.8 + a * 0.04, 0], [Math.PI / 2, 0, 0]));
    e.add(d(new m(0.045, 12, 10), o, [0, 0.94, 0]));
    for (let a = 0; a < 3; a++) {
      const s = a / 3 * Math.PI * 2 + 0.5;
      e.add(B(o, [0, 0.94, 0], [Math.cos(s) * 0.1, 1, Math.sin(s) * 0.1], 5e-3, 3e-3));
    }
  },
  slime({ body: e, main: t, accent: n }) {
    e.add(d($([[0.3, 0], [0.34, 0.08], [0.33, 0.18], [0.26, 0.3], [0.17, 0.4], [0.08, 0.46], [1e-3, 0.48]], 28), t, [0, 0, 0], void 0, [1.1, 1, 1.1])), e.add(d(new m(0.11, 14, 12), n, [0, 0.2, 0.02])), e.add(d(new m(0.065, 10, 8), pe(), [0.08, 0.16, -0.05], [0.4, 0.3, 0.2], [0.9, 1, 1.05])), e.add(B(pe(), [-0.11, 0.1, 0.06], [-0.03, 0.22, -0.06], 0.014, 0.012));
    for (const o of [-0.09, 0.09])
      e.add(d(new m(0.06, 12, 10), n, [o, 0.3, 0.27])), e.add(d(new m(0.03, 10, 8), J(), [o, 0.3, 0.31], void 0, [1, 1, 0.6]));
    e.add(B(t, [0.22, 0.1, 0], [0.42, 0.03, 0.1], 0.07, 0.05)), e.add(d(new m(0.05, 10, 8), t, [0.42, 0.03, 0.1], void 0, [1, 0.6, 1]));
    for (let o = 0; o < 5; o++) {
      const a = o / 5 * Math.PI * 2 + 0.4;
      e.add(d(new m(0.055, 10, 8), t, [Math.cos(a) * 0.33, 0.025, Math.sin(a) * 0.33], void 0, [1, 0.6, 1]));
    }
  },
  spinner({ body: e, main: t, accent: n }) {
    const o = U(15680580, 1.2);
    e.add(d(new m(0.22, 16, 12), t, [0, 0.3, -0.18], void 0, [1, 0.85, 1.2]));
    for (const s of [-0.3, -0.18, -0.06]) e.add(d(new m(0.04, 8, 6), n, [0, 0.42, s], void 0, [1.4, 0.5, 1]));
    e.add(d(new m(0.12, 14, 10), t, [0, 0.26, 0.1], void 0, [1, 0.85, 1.05]));
    const a = [
      [0.04, 0.3, 0.2],
      [0.09, 0.31, 0.18],
      [0.02, 0.34, 0.18],
      [0.06, 0.36, 0.14]
    ];
    for (const [s, c, i] of a)
      for (const l of [-1, 1]) e.add(d(new m(0.016, 8, 6), o, [l * s, c, i]));
    j((s) => {
      e.add(d(new G(0.022, 0.09, 6), n, [s * 0.035, 0.18, 0.22], [Math.PI - 0.6, 0, s * 0.1]));
      for (let c = 0; c < 4; c++) {
        const i = 0.12 - c * 0.1;
        e.add(...q(t, [s * 0.13, 0.3, i], [s * 0.33, 0.4, i], 0.018, 0.016)), e.add(B(t, [s * 0.33, 0.4, i], [s * 0.46, 0, i - 0.04], 0.016, 9e-3)), e.add(d(new m(0.014, 8, 6), n, [s * 0.46, 0.01, i - 0.04]));
      }
    });
  },
  cultist_acolyte(e) {
    const { body: t, main: n, accent: o } = e, a = U(12616956, 1.4), s = R("cultist_robe", 3868516, 0.85);
    me(t, s, o, { hem: 0.25 }), l0(t, a, 0.76, 0.16, 0.032, 0.012, 0.5), k0(t, s, C0(), [0.14, 0.6, 0], [0.22, 0.5, 0.16]), k0(t, s, C0(), [-0.14, 0.6, 0], [-0.2, 0.44, 0.1]), t.add(d(new m(0.06, 12, 10), a, [0.22, 0.54, 0.18]));
  },
  clockwork_repairer({ body: e, main: t, accent: n }) {
    const o = R("brass", 11962938, 0.36, 0.8), a = s0(), s = U(3718648, 1.4);
    for (const c of [0.6, Math.PI - 0.6, -Math.PI / 2]) {
      const i = Math.cos(c), l = Math.sin(c);
      e.add(...q(a, [i * 0.12, 0.36, l * 0.12], [i * 0.27, 0.3, l * 0.27], 0.032, 0.034)), e.add(B(o, [i * 0.27, 0.3, l * 0.27], [i * 0.25, 0.04, l * 0.25], 0.028, 0.016)), e.add(d(new I(0.035, 0.055, 0.04, 12), a, [i * 0.25, 0.02, l * 0.25]));
    }
    e.add(d($([[0.06, 0.28], [0.15, 0.32], [0.2, 0.42], [0.2, 0.54], [0.15, 0.64], [0.07, 0.67]], 22), t)), e.add(d(ft(0.225, 14, 0.035), o, [0, 0.4, 0], [Math.PI / 2, 0, 0])), e.add(d(new _(0.198, 0.016, 8, 28), n, [0, 0.55, 0], [Math.PI / 2, 0, 0])), e.add(d(new I(0.055, 0.055, 0.03, 16), o, [0, 0.48, 0.195], [Math.PI / 2, 0, 0])), e.add(d(new I(0.042, 0.042, 0.034, 16), pe(), [0, 0.48, 0.198], [Math.PI / 2, 0, 0])), e.add(d(new y(7e-3, 0.036, 6e-3), a, [8e-3, 0.488, 0.217], [0, 0, -0.6])), e.add(d(new I(0.05, 0.06, 0.06, 14), a, [0, 0.69, 0])), e.add(d(new m(0.115, 18, 14), t, [0, 0.79, 0], void 0, [1.05, 0.88, 1])), e.add(d(new I(0.068, 0.076, 0.07, 18), o, [0, 0.79, 0.1], [Math.PI / 2, 0, 0])), e.add(d(new m(0.052, 14, 10), s, [0, 0.79, 0.132], void 0, [1, 1, 0.5])), e.add(d(new y(0.13, 0.018, 0.08), a, [0, 0.862, 0.105], [0.35, 0, 0])), e.add(B(a, [0.07, 0.87, -0.03], [0.1, 1, -0.06], 7e-3), d(new m(0.016, 8, 6), s, [0.1, 1.01, -0.06])), e.add(d(new m(0.055, 14, 10), o, [0.21, 0.58, 0])), e.add(...q(a, [0.23, 0.57, 0.01], [0.31, 0.45, 0.08], 0.032, 0.03)), e.add(B(o, [0.31, 0.45, 0.08], [0.29, 0.45, 0.26], 0.03, 0.022)), e.add(B(a, [0.29, 0.45, 0.25], [0.28, 0.45, 0.33], 0.018, 0.011)), e.add(d(new G(0.024, 0.09, 10), s, [0.277, 0.45, 0.375], [Math.PI / 2, 0, 0])), e.add(d(new I(0.06, 0.06, 0.24, 16), o, [0.02, 0.56, -0.2], [0, 0, 0.15])), e.add(B(v0(), [0.06, 0.66, -0.19], [0.25, 0.64, -0.08], 0.012), B(v0(), [0.25, 0.64, -0.08], [0.31, 0.47, 0.07], 0.012)), e.add(d(new m(0.055, 14, 10), o, [-0.21, 0.58, 0])), e.add(...q(a, [-0.23, 0.57, 0.01], [-0.31, 0.44, 0.07], 0.032, 0.03)), e.add(B(o, [-0.31, 0.44, 0.07], [-0.3, 0.42, 0.21], 0.028, 0.022)), e.add(d(new y(0.03, 0.2, 0.022), X0(), [-0.3, 0.46, 0.25], [0.35, 0, 0])), j((c) => e.add(d(new y(0.024, 0.075, 0.024), X0(), [-0.3 + c * 0.03, 0.585, 0.295], [0.35, 0, -c * 0.25])));
  },
  scavenger({ body: e, main: t, accent: n }) {
    const o = U(16436245, 1.2), a = R("gremlin_rag", 5914672, 0.92), s = R("gremlin_claw", 2762272, 0.6);
    j((i) => {
      e.add(...q(t, [i * 0.07, 0.29, -0.01], [i * 0.13, 0.18, 0.06], 0.046, 0.036)), e.add(B(t, [i * 0.13, 0.18, 0.06], [i * 0.1, 0.05, 0], 0.034, 0.024)), e.add(d(new m(0.042, 10, 8), t, [i * 0.105, 0.028, 0.045], void 0, [0.9, 0.6, 1.9]));
      for (let l = -1; l < 2; l++) e.add(d(new G(0.01, 0.035, 5), s, [i * 0.105 + l * 0.022, 0.018, 0.13], [Math.PI / 2, 0, 0]));
    }), e.add(d(new m(0.13, 16, 12), t, [0, 0.36, 0.03], [0.25, 0, 0], [1, 1.12, 0.95])), e.add(d(ge([[0.165, 0.24], [0.15, 0.31], [0.142, 0.4], [0.115, 0.49], [0.06, 0.53]], 6, 0.022, 20), a, [0, 0, 0.01], [0.16, 0, 0])), e.add(d(new _(0.163, 0.013, 6, 22), n, [0, 0.335, 0.045], [Math.PI / 2 + 0.16, 0, 0]));
    const c = [0, 0.62, 0.13];
    e.add(B(t, [0, 0.49, 0.04], [0, 0.58, 0.1], 0.055, 0.05)), e.add(d(new m(0.125, 18, 14), t, c, void 0, [1.12, 0.88, 0.95])), e.add(d(new m(0.085, 14, 10), t, [0, 0.565, 0.18], void 0, [1.15, 0.6, 0.85])), e.add(d(new y(0.17, 0.03, 0.05), t, [0, 0.67, 0.21], [0.35, 0, 0])), e.add(d(new G(0.032, 0.14, 10), t, [0, 0.605, 0.29], [Math.PI / 2 + 0.35, 0, 0])), l0(e, o, 0.643, 0.228, 0.056, 0.024, 0.85), j((i) => e.add(d(new m(8e-3, 6, 5), J(), [i * 0.054, 0.642, 0.245], void 0, [0.7, 1.3, 0.6]))), e.add(d(new y(0.13, 0.026, 0.02), J(), [0, 0.563, 0.243]));
    for (let i = 0; i < 5; i++) e.add(d(new G(0.011, i === 0 || i === 4 ? 0.042 : 0.026, 4), ze(), [(i - 2) * 0.027, i % 2 ? 0.573 : 0.556, 0.256], [i % 2 ? Math.PI : 0, 0, 0]));
    j((i) => {
      e.add(d(new G(0.062, 0.26, 10), t, [i * 0.24, 0.67, 0.08], [-0.2, 0, -i * 1.2], [1, 1, 0.38])), e.add(d(new G(0.036, 0.19, 8), R("gremlin_ear", 11889237, 0.8), [i * 0.225, 0.665, 0.1], [-0.2, 0, -i * 1.2], [1, 1, 0.3]));
    }), e.add(d(new _(0.022, 5e-3, 6, 14), ee(), [0.29, 0.655, 0.09], [0, 0.6, 0])), e.add(...q(t, [-0.13, 0.48, 0.03], [-0.24, 0.42, 0.06], 0.036, 0.03)), e.add(B(t, [-0.24, 0.42, 0.06], [-0.15, 0.55, 0], 0.029, 0.024), d(new m(0.036, 10, 8), t, [-0.14, 0.56, -0.01])), e.add(...q(t, [0.13, 0.48, 0.03], [0.25, 0.36, 0.08], 0.036, 0.03)), e.add(B(t, [0.25, 0.36, 0.08], [0.24, 0.34, 0.25], 0.028, 0.023), d(new m(0.034, 10, 8), t, [0.24, 0.34, 0.26]));
    for (let i = -1; i < 2; i++) e.add(B(t, [0.24 + i * 0.018, 0.345, 0.275], [0.24 + i * 0.036, 0.35, 0.335], 0.011, 8e-3), d(new G(9e-3, 0.034, 5), s, [0.24 + i * 0.04, 0.35, 0.35], [Math.PI / 2, 0, -i * 0.25]));
    e.add(d(new m(0.17, 16, 12), n, [0.01, 0.45, -0.17], [0, 0, 0.1], [1.05, 1.1, 0.95])), e.add(d(new m(0.1, 12, 10), n, [0.09, 0.36, -0.21]), d(new m(0.085, 12, 10), n, [-0.09, 0.39, -0.22])), e.add(d(new G(0.075, 0.13, 12), n, [-0.06, 0.64, -0.12], [Math.PI - 0.35, 0, 0.45])), e.add(d(new _(0.036, 0.012, 6, 16), v0(), [-0.045, 0.61, -0.13], [Math.PI / 2 - 0.35, 0.3, 0])), e.add(d(new y(0.09, 0.09, 0.012), a, [0.06, 0.47, -0.335], [0.1, 0, 0.3])), e.add(d(new I(0.03, 0.022, 0.07, 12), ee(), [-0.02, 0.72, -0.13], [0.3, 0, 0.3])), e.add(d(new m(0.022, 8, 6), U(16007006, 0.7), [-0.09, 0.7, -0.1]));
  },
  necromancer(e) {
    const { body: t, main: n, accent: o } = e, a = U(11032055, 1.5), s = R("necro_robe", 1973067, 0.85);
    me(t, s, pe(), { hem: 0.27 }), l0(t, a, 0.78, 0.16, 0.032, 0.013, 0.6), k0(t, s, pe(), [0.15, 0.6, 0], [0.24, 0.48, 0.16]), t.add(B(s0(), [0.24, 0.05, 0.16], [0.24, 0.85, 0.16], 0.018, 0.015)), t.add(d(new m(0.055, 10, 8), pe(), [0.24, 0.9, 0.16])), t.add(d(new m(0.045, 10, 8), a, [0.24, 0.98, 0.16]));
  },
  hollow({ body: e }) {
    const t = R("hollow_cloth", 1381151, 0.96, 0, { side: r.DoubleSide }), n = R("hollow_inner", 328713, 1), o = R("hollow_wisp", 1775656, 1, 0, { transparent: !0, opacity: 0.6, depthWrite: !1 }), a = U(13095678, 1.7);
    e.add(d($([[0.2, 0.16], [0.17, 0.32], [0.14, 0.52], [0.17, 0.72], [0.12, 0.84], [0.07, 0.88]], 22), t)), e.add(d(new m(0.13, 18, 14), t, [0, 0.95, -0.02], [0.2, 0, 0], [0.95, 1.2, 1])), e.add(d(new m(0.1, 16, 12), n, [0, 0.93, 0.055], void 0, [0.85, 1.1, 0.75])), l0(e, a, 0.945, 0.128, 0.032, 0.011), j((s) => {
      e.add(B(t, [s * 0.15, 0.74, 0], [s * 0.23, 0.46, 0.08], 0.05, 0.034)), e.add(B(t, [s * 0.23, 0.46, 0.08], [s * 0.2, 0.2, 0.19], 0.03, 0.014));
      for (let c = -1; c < 2; c++) e.add(B(n, [s * 0.2, 0.2, 0.19], [s * 0.2 + c * 0.03, 0.08, 0.23], 9e-3, 4e-3));
    });
    for (let s = 0; s < 7; s++) {
      const c = s / 7 * Math.PI * 2;
      e.add(d(new G(0.06, 0.26, 8), o, [Math.cos(c) * 0.15, 0.11, Math.sin(c) * 0.15], [Math.PI + Math.sin(c) * 0.35, 0, -Math.cos(c) * 0.35]));
    }
  },
  arcane_ward({ body: e, main: t, accent: n }) {
    const o = U(16777215, 1);
    e.add(d(new r.CylinderGeometry(0.18, 0.24, 0.12, 6), t, [0, 0.06, 0])), e.add(d(new _(0.2, 0.012, 6, 30), n, [0, 0.125, 0], [Math.PI / 2, 0, 0])), e.add(d(new r.OctahedronGeometry(0.2, 0), n, [0, 0.6, 0], void 0, [0.8, 1.4, 0.8])), e.add(d(new m(0.05, 10, 8), o, [0, 0.6, 0])), e.add(d(new _(0.32, 0.03, 6, 24), t, [0, 0.6, 0], [Math.PI / 2.6, 0, 0]));
    for (let a = 0; a < 6; a++) {
      const s = a / 6 * Math.PI * 2;
      e.add(d(new m(0.014, 8, 6), n, [Math.cos(s) * 0.32, 0.6 + Math.sin(s) * 0.32 * 0.2, Math.sin(s) * 0.32]));
    }
    for (let a = 0; a < 3; a++) {
      const s = a / 3 * Math.PI * 2;
      e.add(d(new r.TetrahedronGeometry(0.06, 0), n, [Math.cos(s) * 0.4, 0.6 + (a - 1) * 0.08, Math.sin(s) * 0.4], [0, s, 0]));
    }
  }
};
function mo(e, t, n) {
  return { roll: Math.PI / 2.2, breath: n ? 0 : Math.sin(e * 1.8 + t) * 0.025 };
}
const dt = {
  lunge: { duration: 0.3, impactAt: 0.42, reach: 0.34 },
  arc: { duration: 0.34, impactAt: 0.46, reach: 0.28 },
  thrust: { duration: 0.3, impactAt: 0.4, reach: 0.46 },
  smash: { duration: 0.44, impactAt: 0.56, reach: 0.22 },
  jab2: { duration: 0.31, impactAt: 0.3, reach: 0.24 },
  unarmed: { duration: 0.29, impactAt: 0.38, reach: 0.26 },
  draw: { duration: 0.34, impactAt: 0.52, reach: 0.12 },
  flick: { duration: 0.28, impactAt: 0.38, reach: 0.14 },
  bite: { duration: 0.26, impactAt: 0.4, reach: 0.4 },
  cast: { duration: 0.4, impactAt: 0.52, reach: 0.08 }
}, Ge = (e) => e < 0 ? 0 : e > 1 ? 1 : e, vt = (e) => 1 - Math.pow(1 - e, 3), Ie = (e) => -(Math.cos(Math.PI * e) - 1) / 2;
function In(e, t, n = !1) {
  t = Ge(t);
  const { impactAt: o } = dt[e], a = o * 0.72, s = n ? 1.35 : 1, c = n ? 0.28 : 0.16, i = o + (1 - o) * c;
  let l, w, h;
  if (t < a)
    w = "windup", l = -0.28 * vt(t / a), h = 0;
  else if (t < o) {
    w = "strike";
    const A = Ie((t - a) / (o - a));
    l = -0.28 + (s + 0.28) * A, h = A;
  } else if (t < i) {
    w = "contact";
    const A = (t - o) / (1 - o);
    l = s, h = 1 - Ie(A);
  } else {
    w = "recover";
    const A = (t - o) / (1 - o);
    l = s * (1 - Ie((A - c) / (1 - c))), h = 1 - Ie(A);
  }
  let M = 0, u = 0, f = 0, p = 0, g = 0, v = 0, b = 0, S = 0, T = 0;
  const x = w === "windup" ? vt(t / a) : w === "strike" ? 1 - h : 0, P = w === "contact" || w === "recover";
  switch (e) {
    case "arc":
      f = 0.55 * (x + h), p = 1.65 * x - 1.75 * h, M = 0.12 * h - 0.08 * x, b = -0.34 * x + 0.42 * h, S = -0.22 * x + 0.34 * h, g = 0.22 * x - 0.15 * h, v = 0.25 * x - 0.3 * h;
      break;
    case "smash":
      {
        const A = P ? Math.sin(Math.PI * (t - o) / (1 - o)) : 0;
        f = -2.1 * x + 1.72 * h + 0.32 * A, M = -0.24 * x + 0.32 * h + 0.08 * A, u = 0.08 * x - 0.03 * A, b = -0.14 * x + 0.1 * h + 0.04 * A, S = -0.16 * x + 0.28 * h + 0.06 * A, g = 0.35 * x - 0.2 * h, v = -0.2 * h;
      }
      break;
    case "thrust":
      f = -0.38 * x + 1.52 * h, M = 0.16 * h - 0.07 * x, b = -0.18 * x + 0.16 * h, S = -0.18 * x + 0.44 * h, g = 0.18 * x, v = -0.28 * h;
      break;
    case "jab2": {
      T = P ? Math.sin(Ge((t - o) / (1 - o) / 0.6) * Math.PI) : 0, f = 1.15 * Math.max(h, T) - 0.32 * x, p = -0.35 * h + 0.35 * T, M = 0.11 * Math.max(h, T), b = 0.22 * Math.max(h, T) - 0.14 * x, S = 0.26 * Math.max(h, T) - 0.12 * x, g = 0.28 * h, v = 0.22 * T, P && (l = Math.max(l, T * s));
      break;
    }
    case "unarmed": {
      const A = P ? Math.sin(Math.PI * (t - o) / (1 - o)) * 0.4 : 0;
      f = -0.45 * x + 1.35 * h + 0.2 * A, p = 0.25 * x - 0.38 * h, M = -0.06 * x + 0.18 * h, b = -0.32 * x + 0.48 * h + 0.1 * A, S = -0.2 * x + 0.38 * h, g = 0.42 * h, v = 0.36 * h;
      break;
    }
    case "draw":
      f = -0.62 * x + 0.22 * h, p = -0.18 * x, M = -0.09 * x + 0.04 * h, l *= 0.4, b = -0.28 * x + 0.1 * h, S = -0.16 * x + 0.08 * h, g = -0.3 * x + 0.12 * h, v = 0.25 * x;
      break;
    case "flick":
      f = -0.58 * x + 1.65 * h, p = 0.22 * x - 0.28 * h, M = -0.05 * x + 0.09 * h, u = 0.03 * x, b = -0.18 * x + 0.24 * h, g = 0.15 * x;
      break;
    case "bite":
      M = -0.22 * x + 0.44 * h, u = -0.045 * h, S = -0.12 * x + 0.32 * h;
      break;
    case "cast":
      f = -0.95 * x + 0.85 * h, M = -0.22 * x + 0.14 * h, u = 0.11 * x + 0.04 * h, l *= 0.5, b = -0.1 * x + 0.14 * h, g = -0.45 * x + 0.3 * h, v = -0.2 * x + 0.2 * h;
      break;
    default:
      f = 1.35 * h - 0.4 * x, M = -0.14 * x + 0.22 * h, S = -0.15 * x + 0.3 * h;
  }
  return { reach: l, pitch: M, lift: u, twist: b, stance: S, weaponX: f, weaponZ: p, offhandX: g, offhandY: v, wind: x, strike: h, second: T, phase: w };
}
function go(e, t, n) {
  return t ? n ? "draw" : "flick" : e === "unarmed" || e === "fist" ? "unarmed" : e === "sword" || e === "rapier" ? "arc" : e === "spear" || e === "glaive" ? "thrust" : e === "axe" || e === "mace" || e === "hammer" || e === "greatsword" ? "smash" : e === "dagger" ? "jab2" : "lunge";
}
const Pn = /* @__PURE__ */ new Set(["rat", "albino_rat", "fetid_rat", "swarm", "bat", "crab", "silt_lurker", "spinner", "mimic", "scorpio", "gnoll", "dwarf_ghoul", "slime", "scavenger"]), xn = /* @__PURE__ */ new Set(["brute", "golem", "ironclad_colossus", "gaol_bulwark", "burning_fist", "mire_sovereign"]), _n = /* @__PURE__ */ new Set([
  "shaman",
  "dwarf_warlock",
  "evil_eye",
  "arcane_ward",
  "shard_caller",
  "cinder_herald",
  "brimstone_warden",
  "succubus",
  "gilded_chaplain",
  "spark_automaton",
  "vaelor",
  "sovereign_auric",
  "cultist_acolyte",
  "clockwork_repairer",
  "necromancer"
]), Sn = /* @__PURE__ */ new Set(["skeleton", "shade_duelist", "razor_phantom"]), bn = /* @__PURE__ */ new Set(["prison_guard", "chain_binder"]), kn = /* @__PURE__ */ new Set(["thief", "monk_enemy"]);
function Tn(e, t) {
  return t ? _n.has(e) ? "cast" : "draw" : Pn.has(e) ? "bite" : xn.has(e) ? "smash" : Sn.has(e) ? "arc" : bn.has(e) ? "thrust" : kn.has(e) ? "jab2" : "lunge";
}
const Gn = {
  skeleton: "bone",
  dwarf_ghoul: "bone",
  golem: "stone",
  gaol_bulwark: "stone",
  arcane_ward: "stone",
  shard_caller: "stone",
  ironclad_colossus: "metal",
  spark_automaton: "metal",
  prison_guard: "metal",
  mimic: "metal",
  clockwork_repairer: "metal",
  slime: "ooze",
  mire_sovereign: "ooze",
  fetid_rat: "flesh",
  hollow: "spirit",
  razor_phantom: "spirit",
  shade_duelist: "spirit",
  evil_eye: "spirit",
  vaelor: "spirit",
  succubus: "spirit",
  cinder_herald: "spirit",
  brimstone_warden: "spirit",
  burning_fist: "spirit",
  crab: "chitin",
  scorpio: "chitin",
  spinner: "chitin",
  swarm: "chitin",
  silt_lurker: "chitin"
};
function An(e) {
  return Gn[e] ?? "flesh";
}
function yo(e) {
  switch (e) {
    case "bone":
      return { color: 14274488, shape: "chip", count: 7, surface: "stone" };
    case "stone":
      return { color: 10130570, shape: "chip", count: 8, surface: "stone" };
    case "metal":
      return { color: 16765562, shape: "spark", count: 9, surface: "metal" };
    case "ooze":
      return { color: 7319119, shape: "splash", count: 8, surface: null };
    case "spirit":
      return { color: 12167136, shape: "wisp", count: 8, surface: "crystal" };
    case "chitin":
      return { color: 9075279, shape: "chip", count: 6, surface: "wood" };
    default:
      return { color: 9379101, shape: "blood", count: 6, surface: null };
  }
}
function vo(e) {
  const t = e.toLowerCase(), n = An(e);
  return n === "bone" || t.includes("skeleton") || t.includes("bone") ? { style: "crumble", particleKind: "bone_scatter" } : t === "spark_automaton" || t === "ironclad_colossus" || t.includes("automaton") || t.includes("clockwork") || t.includes("dm") ? { style: "crumble", particleKind: "spark_short" } : n === "spirit" || t.includes("shadow") || t.includes("wraith") || t.includes("phantom") || t.includes("shade") || t.includes("void") ? { style: "dissolve", particleKind: "shadow_wisp" } : n === "stone" ? { style: "crumble", particleKind: "crumble" } : n === "ooze" || t === "swarm" || t === "bat" || t === "spinner" || t.endsWith("rat") ? { style: "collapse", particleKind: "slime_pool" } : { style: "topple", particleKind: "topple" };
}
function Io(e, t, n) {
  t = Ge(t);
  const o = (i, l) => Ge((t - i) / (l - i)), a = (i) => Math.sin(Math.PI * i) ** 2, s = 0.22 * Ie(o(0, 0.3)), c = Ie(o(0.78, 1));
  switch (e) {
    case "collapse": {
      const i = o(0.04, 0.4) ** 1.6, l = a(o(0, 0.4)), w = a(o(0.38, 0.56));
      return { pitch: -0.12 * l, roll: 0.5 * n * i, sink: 0.1 * l - 0.06 * i - 0.25 * c, scaleXZ: 1 + 0.35 * i + 0.08 * w, scaleY: 1 - 0.7 * i - 0.08 * w - 0.05 * c, slide: s * 0.8, spin: 0.35 * n * i };
    }
    case "crumble": {
      const i = Math.sin(t * 90) * 0.05 * o(0, 0.06) * (1 - o(0.2, 0.32)), l = o(0.12, 0.3) ** 2, w = o(0.34, 0.56) ** 2, h = a(o(0.56, 0.68)) * 0.04;
      return { pitch: -0.1 * l - 0.25 * w, roll: i + n * (0.08 * l + 0.26 * w), sink: -0.12 * l - 0.18 * w + h - 0.3 * c, scaleXZ: 1 + 0.16 * w, scaleY: 1 - 0.14 * l - 0.44 * w, slide: s * 0.3, spin: 0.2 * n * w };
    }
    case "dissolve": {
      const i = Ie(t), l = a(o(0, 0.7));
      return { pitch: -0.2 * i, roll: 0.06 * n * l, sink: 0.3 * i, scaleXZ: 1 - 0.9 * i, scaleY: 1 + 0.28 * l - 0.55 * i * i, slide: s * 0.6, spin: 2.2 * i * i };
    }
    default: {
      const i = a(o(0, 0.24)), l = o(0.14, 0.5) ** 2.2, w = a(o(0.5, 0.64));
      return { pitch: -0.16 * i - Math.PI / 2 * l + 0.13 * w, roll: n * (0.05 * i + 0.25 * l), sink: -0.03 * i - 0.1 * l - 0.34 * c, scaleXZ: 1, scaleY: 1, slide: s, spin: 0.25 * n * l };
    }
  }
}
function Po(e) {
  return e === "collapse" ? 0.4 : e === "crumble" ? 0.56 : 0.5;
}
function xo(e, t) {
  const n = e === "dissolve" ? 0.9 : e === "crumble" ? 1.05 : e === "collapse" ? 0.85 : 1.15;
  return t ? n * 1.5 : n;
}
function _o(e, t, n = !1) {
  return e.hit ? e.damage <= 0 || t && n && e.damage <= 1 ? "block" : e.crit ? "crit" : "hit" : t ? "dodge" : "miss";
}
const Oe = { cruise: 10, accel: 62, brake: 78, snapDist: 4.2 }, Cn = 1.5;
function So(e, t, n) {
  return t ? e : n && e === 1 ? 1.2 : e * Cn;
}
function bo(e, t, n = 1, o = !1) {
  const a = e.targetX - e.curX, s = e.targetZ - e.curZ, c = Math.hypot(a, s);
  if (c < 1e-4 || o || c > Oe.snapDist)
    return e.curX = e.targetX, e.curZ = e.targetZ, e.vel = 0, 0;
  const i = Math.max(0.5, n), l = Math.max(Oe.cruise * i, c * 12 * i), w = Oe.brake * i * i, h = Math.min(l, Math.sqrt(2 * w * c) + 0.6 * i);
  let M = e.vel ?? 0;
  const u = h - M;
  M += u > 0 ? Math.min(u, Oe.accel * i * i * t) : Math.max(u, -w * t), M = Math.max(0, M);
  let f = M * t;
  return f >= c ? (f = c, e.curX = e.targetX, e.curZ = e.targetZ) : (e.curX += a / c * f, e.curZ += s / c * f), e.vel = M, e.stride = ((e.stride ?? 0) + f * Math.PI) % (Math.PI * 2), f;
}
function ko(e, t = 1) {
  return Ge((e ?? 0) / (Oe.cruise * Math.max(0.5, t) * 0.55));
}
function To(e, t, n, o) {
  const a = Math.sin(e) * Math.max(0, Math.min(1, t));
  return !n || o ? { left: a * 0.5, right: -a * 0.5 } : { left: a > 0 ? a * 0.82 : a * 0.34, right: a < 0 ? -a * 0.82 : -a * 0.34 };
}
function Go(e, t, n, o) {
  let a = t - e;
  a = Math.atan2(Math.sin(a), Math.cos(a));
  const s = o * n, c = Math.abs(a) <= s ? a : Math.sign(a) * Math.max(s, Math.abs(a) * Math.min(1, n * 14));
  return e + c;
}
const Rn = {
  poison: { text: "Poisoned", color: "#a3e635" },
  burning: { text: "Burning", color: "#fb923c" },
  bleeding: { text: "Bleeding", color: "#f87171" },
  paralysis: { text: "Paralysed", color: "#fde68a" },
  blindness: { text: "Blinded", color: "#cbd5e1" },
  crippled: { text: "Crippled", color: "#d6b98c" },
  slow: { text: "Slowed", color: "#93c5fd" },
  haste: { text: "Hasted", color: "#fde047" },
  weakness: { text: "Weakened", color: "#c4b5fd" },
  vulnerable: { text: "Vulnerable", color: "#fca5a5" },
  shielding: { text: "Warded", color: "#99f6e4" },
  corrosion: { text: "Corroding", color: "#bef264" },
  terror: { text: "Terrified", color: "#e9d5ff" },
  charm: { text: "Charmed", color: "#f9a8d4" },
  barkskin: { text: "Barkskin", color: "#bbf7d0" },
  rooted: { text: "Rooted", color: "#a3a380" },
  levitation: { text: "Levitating", color: "#e0f2fe" },
  invisibility: { text: "Unseen", color: "#e2e8f0" },
  magic_immunity: { text: "Spellproof", color: "#ddd6fe" }
};
function Ao(e) {
  return Rn[e] ?? null;
}
function Co(e) {
  return e.isAlly ? "calm" : e.aiState === "sleeping" ? "sleeping" : e.aiState === "fleeing" ? "fleeing" : e.maxHp > 0 && e.hp / e.maxHp < 0.35 ? "hurt" : e.aiState === "hunting" ? "hunting" : "calm";
}
function Ro(e) {
  switch (e) {
    case "hunting":
      return { lean: 0.07, crouch: 0.02, breathRate: 1.25, breathAmp: 1.1 };
    case "hurt":
      return { lean: 0.11, crouch: 0.07, breathRate: 1.9, breathAmp: 2.2 };
    case "fleeing":
      return { lean: -0.14, crouch: 0.1, breathRate: 2.2, breathAmp: 1.8 };
    case "sleeping":
      return { lean: 0.05, crouch: 0.09, breathRate: 0.55, breathAmp: 1.6 };
    default:
      return { lean: 0, crouch: 0, breathRate: 1, breathAmp: 1 };
  }
}
function Bo(e) {
  return Math.sin(Math.PI * Ge(e));
}
class Bn {
  constructor() {
    /** Bone 0 holds everything that never moves on its own. */
    Pe(this, "bones", [new r.Bone()]);
    Pe(this, "joints", {});
    Pe(this, "pivots", [new r.Vector3()]);
    Pe(this, "owner", /* @__PURE__ */ new Map());
    Pe(this, "built");
  }
  get used() {
    return this.bones.length > 1;
  }
  /** Hang `parts` (direct children of the body, placed as usual) on a joint at `pivot`, in body space. */
  attach(t, n, o, a) {
    const s = new r.Bone();
    s.name = t;
    const c = new r.Vector3(...n), i = a ? this.bones.indexOf(this.joints[a]) : 0;
    s.position.copy(c).sub(this.pivots[i]), s.userData.rest = s.position.clone(), this.bones[i].add(s);
    const l = this.bones.push(s) - 1;
    this.pivots.push(c), this.joints[t] = s;
    for (const w of o) this.owner.set(w, l);
  }
  boneOf(t) {
    return this.owner.get(t) ?? 0;
  }
  /** One skinned mesh in body space; `geometry` already carries skinIndex and skinWeight. */
  skin(t, n) {
    this.built ?? (this.built = new r.Skeleton(this.bones, this.pivots.map((a) => new r.Matrix4().makeTranslation(-a.x, -a.y, -a.z))));
    const o = new r.SkinnedMesh(t, n);
    return o.bind(this.built, new r.Matrix4()), t.computeBoundingBox(), t.computeBoundingSphere(), o.boundingBox = t.boundingBox.clone(), o.boundingSphere = t.boundingSphere.clone(), o.boundingSphere.radius += 0.3, o;
  }
}
function zn(e, t) {
  const n = e.attributes.position.count, o = new Uint8Array(n * 4), a = new Uint8Array(n * 4);
  for (let s = 0; s < n; s++)
    o[s * 4] = t, a[s * 4] = 255;
  e.setAttribute("skinIndex", new r.BufferAttribute(o, 4)), e.setAttribute("skinWeight", new r.BufferAttribute(a, 4, !0));
}
function zt(e, t, n, o = 0) {
  switch (e) {
    case "rat":
    case "albino_rat":
    case "fetid_rat":
      return {
        pitch: -0.3 * n,
        lift: 0.05 * n,
        joints: { head: [-0.5 * t + 0.18 * n, 0, 0], jaw: [0.75 * t, 0, 0], tail: [0.35 * t - 0.2 * n, 0.4 * t - 0.6 * n, 0] }
      };
    case "gnoll":
      return {
        pitch: 0.34 * t - 0.95 * n,
        lift: -0.03 * t + 0.13 * n,
        joints: { forelegs: [0.35 * t - 0.95 * n, 0, 0], head: [-0.4 * t + 0.5 * n, 0, 0], jaw: [0.6 * t, 0, 0] }
      };
    case "crab": {
      const a = (c) => [-0.55 * t + 0.05 * n, c * (0.75 * t - 0.35 * n), 0], s = (c) => [0, -c * 0.7 * t, 0];
      return {
        pitch: 0.12 * t - 0.32 * n,
        lift: 0.04 * t + 0.03 * n,
        joints: { clawL: a(-1), clawR: a(1), pincerL: s(-1), pincerR: s(1) }
      };
    }
    case "skeleton":
      return {
        pitch: 0,
        lift: 0,
        joints: { armR: [-1.5 * t + 0.25 * n, 0.5 * t - 0.9 * n, 0], armL: [-0.3 * t + 0.2 * n, 0.35 * t - 0.4 * n, 0], jaw: [0.35 * t, 0, 0] }
      };
    case "thief": {
      const a = Math.max(n, o);
      return {
        pitch: 0.24 * t + 0.05 * a,
        lift: 0,
        joints: { armR: [0.95 * t - 0.4 * a, -0.3 * a, 0], armL: [-0.75 * t + 0.35 * a, 0, 0] }
      };
    }
    case "prison_guard":
      return {
        pitch: -0.08 * t + 0.1 * n,
        lift: 0,
        joints: { armR: [-2.3 * t + 0.3 * n, -0.15 * n, 0], armL: [-0.25 * t, 0.3 * t - 0.45 * n, 0] }
      };
    case "bat": {
      const a = (s) => [0, s * (0.25 * t - 0.6 * n), s * (0.85 * t - 0.6 * n)];
      return { pitch: -0.2 * t, lift: 0.14 * t - 0.1 * n, joints: { wingL: a(-1), wingR: a(1) } };
    }
    case "brute": {
      const a = (s) => [-2.4 * t - 0.45 * n, s * -0.35 * (t + n), 0];
      return { pitch: -0.05 * t + 0.12 * n, lift: 0, joints: { armL: a(-1), armR: a(1) } };
    }
    case "shaman":
      return {
        pitch: 0,
        lift: 0,
        joints: { armR: [-0.4 * t + 0.6 * n, 0, 0], armL: [-1.7 * t - 1.1 * n, 0.2 * n, 0] }
      };
    case "dwarf_ghoul": {
      const a = (s) => [-1.6 * t - 0.35 * n, s * (0.55 * t - 0.35 * n), 0];
      return { pitch: 0.42 * t - 0.1 * n, lift: 0.12 * n, joints: { armL: a(-1), armR: a(1) } };
    }
    case "monk_enemy":
      return {
        pitch: -0.1 * t + 0.12 * Math.max(n, o),
        lift: 0,
        joints: {
          armR: [1.1 * t - 1.1 * n, 0, 0],
          foreR: [-0.5 * t + 1.7 * n, 0, 0],
          armL: [-0.7 * t + 0.9 * n * (1 - o) - 1.1 * o, 0, 0],
          // held out, then back as the other lands
          foreL: [1.2 * t - 0.4 * n * (1 - o) + 1.7 * o, 0, 0]
        }
      };
    case "succubus": {
      const a = (s) => [0, s * (0.35 * t - 0.75 * n), s * (0.45 * t - 0.15 * n)];
      return {
        pitch: 0,
        lift: 0.05 * t,
        joints: { wingL: a(-1), wingR: a(1), armR: [-1.3 * t + 0.35 * n, 0.35 * t - 0.8 * n, 0], armL: [0.5 * t - 0.3 * n, 0, 0] }
      };
    }
    default:
      return null;
  }
}
function Ln(e) {
  const t = Tn(e, !1);
  return In(t, dt[t].impactAt * 0.72).pitch;
}
function zo(e) {
  return zt(e, 0, 0) !== null;
}
function Lo(e, t, n, o, a = 0, s = 0) {
  const c = { joints: {}, slide: {}, lift: 0, roll: 0, squash: 0 };
  if (e === "slime")
    return c.squash = 0.16 * Math.sin(n * 2) * o, c.lift = 0.05 * Math.max(0, -Math.sin(n * 2)) * o, c;
  if (!t) return null;
  if (t.tripodA) {
    const i = n * 3, l = (w) => [0, 0.06 * Math.max(0, Math.sin(w)) * o, 0.07 * Math.cos(w) * o];
    return c.slide = { tripodA: l(i), tripodB: l(i + Math.PI) }, c.roll = 0.035 * Math.sin(i) * o, c;
  }
  if (t.legFL) {
    const i = n * (e === "gnoll" ? 2 : 3), l = 0.75 * Math.sin(i) * o;
    return c.joints = { legFL: [l, 0, 0], legBR: [l, 0, 0], legFR: [-l, 0, 0], legBL: [-l, 0, 0] }, c.lift = 0.03 * Math.abs(Math.cos(i)) * o, c;
  }
  if (t.legL) {
    const i = n * 2, l = 0.65 * Math.sin(i) * o;
    return c.joints = { legL: [l, 0, 0], legR: [-l, 0, 0] }, c.lift = 0.035 * Math.abs(Math.cos(i)) * o, c.roll = 0.04 * Math.sin(i) * o, c;
  }
  if (t.wingL) {
    const i = Math.sin(a * 15) * (0.35 + 0.15 * o) * (1 - s);
    return c.joints = { wingL: [0, 0, -i], wingR: [0, 0, i] }, c.lift = -0.05 * i, c;
  }
  return null;
}
function Do(e, t, n = null) {
  for (const o in e) {
    const a = o, s = e[a], c = t?.joints[a], i = n?.joints[a], l = n?.slide[a];
    s.rotation.set((c?.[0] ?? 0) + (i?.[0] ?? 0), (c?.[1] ?? 0) + (i?.[1] ?? 0), (c?.[2] ?? 0) + (i?.[2] ?? 0)), s.position.copy(s.userData.rest), l && s.position.set(s.position.x + l[0], s.position.y + l[1], s.position.z + l[2]);
  }
}
function Eo(e) {
  return e === "windup" || e === "charge" ? 1 : e === "melee" || e === "ranged" || e === "pull" ? 0.65 : 0;
}
function Wo(e, t, n, o, a) {
  return n !== null && n !== "windup" ? 0 : n === "windup" ? e : a ? t : e + (t - e) * Math.min(1, o * 8);
}
function Oo(e, t, n, o = 0) {
  const a = t?.wind ?? 0, s = Math.max(a, Math.min(1, n * (1 + 0.08 * o)));
  if (s === 0 && !t) return null;
  const c = zt(e, s, t?.strike ?? 0, t?.second ?? 0);
  return c && s > a && (c.pitch += Ln(e) * (s - a)), c;
}
const Fo = { hit: 0.24, crit: 0.45, block: 0.32, miss: 0.32 }, Dn = /* @__PURE__ */ new Set(["skeleton", "prison_guard"]);
function jo(e, t, n, o, a = 1) {
  const s = { pitch: 0, lift: 0, joints: {}, squash: 0 };
  if (e === "slime")
    return s.squash = o * (n === "crit" ? 0.34 : n === "hit" ? 0.22 : n === "block" ? -0.12 : 0.42), s;
  if (!t) return null;
  const c = n === "crit" ? 1.6 : 1, i = (l, w, h = 0, M = 0) => {
    t[l] && (s.joints[l] = [w * o, h * o, M * o]);
  };
  if (n === "hit" || n === "crit") {
    i("head", -0.38 * c, 0.18 * a * c), i("jaw", 0.4 * c), i("tail", -0.4 * c, 0.3 * a);
    for (const [l, w] of [["L", -1], ["R", 1]])
      i(`arm${l}`, -0.35 * c, w * 0.45 * c), i(`wing${l}`, 0, w * 0.3 * c, -w * 0.55 * c), i(`claw${l}`, -0.2 * c, w * 0.4 * c), i(`pincer${l}`, 0, -w * 0.5), i(`leg${l}`, (w === a ? 0.3 : -0.12) * c), i(`legF${l}`, -0.25 * c), i(`legB${l}`, -0.2 * c);
    s.lift = -0.02 * o * c;
  } else if (n === "block") {
    i("head", 0.4), i("forelegs", 0.12);
    for (const [l, w] of [["L", -1], ["R", 1]])
      Dn.has(e) ? l === "L" && i("armL", -0.7, 0.55) : i(`arm${l}`, -1, -w * 0.5), i(`wing${l}`, 0, -w * 0.8, -w * 0.2), i(`claw${l}`, -0.35, -w * 0.5), i(`leg${l}`, w * 0.16);
    s.pitch = 0.1 * o;
  } else {
    i("head", -0.12, 0.45 * a), i("tail", 0, -0.5 * a), i("tripodA", 0, 0.12 * a);
    for (const [l, w] of [["L", -1], ["R", 1]])
      i(`arm${l}`, 0.35, w * 0.15), i(`wing${l}`, 0, 0, w * 0.5), i(`claw${l}`, -0.15, w * 0.15), i(`leg${l}`, w === a ? 0.4 : -0.3), i(`legF${l}`, 0.3), i(`legB${l}`, -0.3);
    s.pitch = -0.16 * o, s.lift = (t.wingL && !t.legL ? 0.16 : 0.05) * o;
  }
  return s;
}
function Ho(e, t, n = 1) {
  if (!e || !t) return t ?? e;
  const o = { ...t.joints };
  for (const a in e.joints) {
    const s = a, c = e.joints[s], i = t.joints[s] ?? [0, 0, 0];
    o[s] = [c[0] * n + i[0], c[1] * n + i[1], c[2] * n + i[2]];
  }
  return { pitch: e.pitch * n + t.pitch, lift: e.lift * n + t.lift, joints: o };
}
function Vo(e) {
  const t = Math.max(0, Math.min(1, e.strike));
  return { wind: 0.45 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)), strike: t * t, second: e.second };
}
const En = {
  head: [-0.3, 0.25, 0],
  jaw: [0.35, 0, 0],
  tail: [0.1, 0.3, 0],
  armL: [-0.25, -0.55, 0],
  armR: [-0.35, 0.45, 0],
  wingL: [0, 0, 0.45],
  wingR: [0, 0, -0.45],
  clawL: [0.2, -0.45, 0],
  clawR: [0.25, 0.35, 0],
  legL: [0.12, 0, 0],
  legR: [-0.2, 0, 0],
  legFL: [-0.4, 0, 0],
  legFR: [-0.25, 0, 0],
  legBL: [0.3, 0, 0],
  legBR: [0.45, 0, 0]
};
function Uo(e, t) {
  const n = Math.min(1, t * 9);
  for (const o in e) {
    const a = e[o], s = En[o] ?? [0, 0, 0], c = a.rotation;
    c.set(c.x + (s[0] - c.x) * n, c.y + (s[1] - c.y) * n, c.z + (s[2] - c.z) * n), a.position.lerp(a.userData.rest, n);
  }
}
const Wn = 0.17;
function On(e, t) {
  const n = new r.Group();
  n.name = "bowString";
  const o = k("hero_bowstring", () => new r.MeshStandardMaterial({ color: 15067115, roughness: 0.5 })), a = (l) => {
    const w = new r.Group();
    return w.position.set(...l), w.add(B(o, [0, 0, 0], [0, -1, 0], 4e-3, 4e-3, 5)), w;
  };
  n.add(a(e), a(t));
  const s = new r.Group(), c = k("bow_arrow_shaft", () => new r.MeshStandardMaterial({ color: 11569755, roughness: 0.8 })), i = k("bow_arrow_head", () => new r.MeshStandardMaterial({ color: 13358561, roughness: 0.4, metalness: 0.5 }));
  return s.add(d(new I(7e-3, 7e-3, 0.34, 6), c, [0, 0, 0.17], [Math.PI / 2, 0, 0])), s.add(d(new G(0.016, 0.05, 6), i, [0, 0, 0.365], [Math.PI / 2, 0, 0])), n.add(s), Fn(n, 0), n;
}
function Fn(e, t) {
  const [n, o, a] = e.children, s = (n.position.y + o.position.y) / 2, c = n.position.z - Wn * t;
  for (const i of [n, o]) {
    const l = s - i.position.y, w = c - i.position.z;
    i.scale.y = Math.hypot(l, w), i.rotation.x = Math.atan2(-w, -l);
  }
  a.visible = t > 0.04, a.position.set(0, s, c);
}
function qo(e) {
  const t = dt.draw.impactAt;
  if (e <= 0 || e >= 1) return 0;
  if (e < t) return 1 - Math.pow(1 - Math.min(1, e / (t * 0.72)), 3);
  const n = (e - t) / (1 - t);
  return -0.16 * Math.sin(n * Math.PI * 4) * Math.pow(1 - n, 2);
}
const It = {
  outCubic: (e) => 1 - Math.pow(1 - e, 3),
  inOutSine: (e) => -(Math.cos(Math.PI * e) - 1) / 2,
  /** 0 → 1 → 0 over t in [0, 1], peaking at `peak` */
  pulse: (e, t = 0.35) => e < t ? It.outCubic(e / t) : 1 - It.inOutSine((e - t) / (1 - t))
};
let Ue = null;
function jn() {
  if (Ue) return Ue;
  const e = document.createElement("canvas");
  e.width = 64, e.height = 64;
  const t = e.getContext("2d");
  return t.fillStyle = "#93c5fd", t.font = "bold 34px system-ui, sans-serif", t.textAlign = "center", t.textBaseline = "middle", t.fillText("zZ", 32, 34), Ue = new r.CanvasTexture(e), Ue;
}
let ot = null, at = null, st = null;
function Hn(e) {
  if (e === "alert" && ot) return ot;
  if (e === "lost" && at) return at;
  if (e !== "alert" && e !== "lost" && st) return st;
  const t = document.createElement("canvas");
  t.width = 64, t.height = 64;
  const n = t.getContext("2d");
  n.font = "900 44px system-ui, sans-serif", n.textAlign = "center", n.textBaseline = "middle", n.lineWidth = 6, n.strokeStyle = "rgba(15,23,42,0.9)";
  const o = e === "alert" ? "!" : e === "lost" ? "…" : "?";
  n.strokeText(o, 32, 34), n.fillStyle = e === "alert" ? "#ef4444" : e === "lost" ? "#94a3b8" : "#facc15", n.fillText(o, 32, 34);
  const a = new r.CanvasTexture(t);
  return e === "alert" ? ot = a : e === "lost" ? at = a : st = a, a;
}
const Pt = /* @__PURE__ */ new Map();
function $o(e) {
  const t = Pt.get(e);
  if (t) return t;
  const n = document.createElement("canvas");
  n.width = 64, n.height = 64;
  const o = n.getContext("2d");
  o.fillStyle = "rgba(12,10,9,0.78)", o.beginPath(), o.arc(32, 32, 26, 0, Math.PI * 2), o.fill();
  const a = {
    melee: "#f87171",
    ranged: "#fb923c",
    charge: "#ef4444",
    pull: "#c084fc",
    recover: "#4ade80",
    stunned: "#facc15",
    flee: "#e7e5e4"
  };
  o.strokeStyle = a[e], o.fillStyle = a[e], o.lineWidth = 3, o.beginPath(), o.arc(32, 32, 26, 0, Math.PI * 2), o.stroke(), o.lineWidth = 6, o.lineCap = "round", o.beginPath(), e === "melee" ? (o.moveTo(19, 19), o.lineTo(45, 45), o.moveTo(45, 19), o.lineTo(19, 45), o.stroke()) : e === "ranged" ? (o.moveTo(17, 32), o.lineTo(45, 32), o.moveTo(36, 22), o.lineTo(46, 32), o.lineTo(36, 42), o.stroke()) : e === "charge" ? (o.font = "900 34px system-ui, sans-serif", o.textAlign = "center", o.textBaseline = "middle", o.fillText("!!", 32, 34)) : e === "pull" ? (o.lineWidth = 5, o.ellipse(25, 32, 9, 6, 0, 0, Math.PI * 2), o.moveTo(48, 32), o.ellipse(39, 32, 9, 6, 0, 0, Math.PI * 2), o.stroke()) : e === "recover" || e === "stunned" ? (o.lineWidth = 4, o.arc(32, 32, 12, 0, Math.PI * 2), o.stroke(), o.beginPath(), o.arc(32, 32, 4.5, 0, Math.PI * 2), o.fill()) : (o.moveTo(18, 22), o.lineTo(28, 32), o.lineTo(18, 42), o.moveTo(32, 22), o.lineTo(42, 32), o.lineTo(32, 42), o.stroke());
  const s = new r.CanvasTexture(n);
  return Pt.set(e, s), s;
}
let Le = null;
function Vn() {
  if (Le) return Le;
  if (typeof document > "u") return null;
  const e = document.createElement("canvas");
  e.width = 64, e.height = 64;
  const t = e.getContext("2d");
  if (!t) return null;
  const n = t.createRadialGradient(32, 32, 2, 32, 32, 31);
  return n.addColorStop(0, "rgba(3, 5, 10, 0.78)"), n.addColorStop(0.42, "rgba(3, 5, 10, 0.52)"), n.addColorStop(0.74, "rgba(4, 7, 12, 0.18)"), n.addColorStop(1, "rgba(4, 7, 12, 0.0)"), t.fillStyle = n, t.fillRect(0, 0, 64, 64), Le = new r.CanvasTexture(e), Le.needsUpdate = !0, Le;
}
const Un = new r.PlaneGeometry(0.92, 0.92);
let De = null;
function qn() {
  if (De) return De;
  const e = Vn();
  return De = new r.MeshBasicMaterial({
    color: 16777215,
    map: e,
    transparent: !0,
    opacity: e ? 0.92 : 0.42,
    depthWrite: !1,
    polygonOffset: !0,
    polygonOffsetFactor: -1
  }), De.userData.shared = !0, De;
}
const $n = "torchworn_shade_v3", Ze = /* @__PURE__ */ new WeakMap();
let qe = null;
function Nn() {
  return qe || (qe = new r.RingGeometry(0.17, 0.24, 24), qe.userData.shared = !0), qe;
}
function Lt(e, t) {
  const n = e.userData.shade ?? {}, o = { rim: t.rim ?? n.rim, ao: t.ao ?? n.ao };
  e.userData.shade = o;
  let a = Ze.get(e);
  if (a) {
    a.uAoStrength.value = o.ao ? 1 : 0, o.rim ? (a.uRimColor.value.setHex(o.rim.color), a.uRimStrength.value = o.rim.strength) : a.uRimStrength.value = 0;
    return;
  }
  a = {
    uAoStrength: { value: o.ao ? 1 : 0 },
    uRimColor: { value: new r.Color(o.rim?.color ?? 0) },
    uRimStrength: { value: o.rim?.strength ?? 0 }
  }, Ze.set(e, a), e.onBeforeCompile = (s) => {
    const c = Ze.get(e);
    s.uniforms.uAoStrength = c.uAoStrength, s.uniforms.uRimColor = c.uRimColor, s.uniforms.uRimStrength = c.uRimStrength, s.vertexShader = `varying float vTwWorldY;
` + s.vertexShader.replace(
      "#include <project_vertex>",
      `#include <project_vertex>
  vTwWorldY = (modelMatrix * vec4(transformed, 1.0)).y;`
    ), s.fragmentShader = `varying float vTwWorldY;
uniform float uAoStrength;
uniform vec3 uRimColor;
uniform float uRimStrength;
` + s.fragmentShader.replace(
      "#include <color_fragment>",
      `#include <color_fragment>
        if (uAoStrength > 0.0) {
          float twAo = smoothstep(-0.02, 0.34, vTwWorldY);
          diffuseColor.rgb *= mix(1.0, mix(0.52, 1.0, twAo * twAo * (3.0 - 2.0 * twAo)), uAoStrength);
        }`
    ).replace(
      "#include <emissivemap_fragment>",
      `#include <emissivemap_fragment>
        if (uRimStrength > 0.0) {
          float rimNdotV = clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0);
          float rimUp = smoothstep(-0.35, 0.72, normal.y);
          float rimEdge = pow(max(0.0001, 1.0 - rimNdotV), 2.5) * (0.35 + 0.65 * rimUp);
          totalEmissiveRadiance += uRimColor * rimEdge * uRimStrength;
        }`
    );
  }, e.customProgramCacheKey = () => $n, e.needsUpdate = !0;
}
function ke(e, t = 10405354, n = 0.34) {
  return Lt(e, { rim: { color: t, strength: n } }), e;
}
function M0(e) {
  return e.traverse((t) => {
    const n = t;
    if (!n.isMesh) return;
    const o = Array.isArray(n.material) ? n.material : [n.material];
    for (const a of o) {
      const s = a;
      !s.isMeshStandardMaterial || s.userData.noAo || s.userData.shade?.ao && Ze.has(s) || Lt(s, { ao: !0 });
    }
  }), e;
}
function he(e = 1) {
  const t = new r.Mesh(Un, qn());
  return t.rotation.x = -Math.PI / 2, t.position.y = 0.022, t.scale.setScalar(e), t.renderOrder = 1, t;
}
function No(e, t, n, o) {
  const a = e.quaternion.clone().invert();
  t.position.set(n - e.position.x, 0.03 - e.position.y, o - e.position.z).applyQuaternion(a), t.quaternion.copy(a);
}
function Yn() {
  const e = new r.Shape();
  e.moveTo(-2.5, -2.5), e.lineTo(2.5, -2.5), e.lineTo(2.5, 2.5), e.lineTo(-2.5, 2.5), e.closePath();
  const t = new r.Path();
  t.moveTo(-2.4, -2.4), t.lineTo(-2.4, 2.4), t.lineTo(2.4, 2.4), t.lineTo(2.4, -2.4), t.closePath(), e.holes.push(t);
  const n = new r.ShapeGeometry(e);
  n.rotateX(-Math.PI / 2);
  const o = new r.Mesh(n, new r.MeshBasicMaterial({ color: 16436245, transparent: !0, opacity: 0.28, depthWrite: !1, side: r.DoubleSide }));
  return o.name = "wardenAura", o.position.y = 0.03, o;
}
function O0(e, t = [], n) {
  const o = new Set(t.filter(Boolean)), a = /* @__PURE__ */ new Map();
  for (const s of e.children) {
    const c = s;
    if (!c.isMesh || o.has(c) || c.children.length > 0 || Array.isArray(c.material) || Object.keys(c.userData).length > 0) continue;
    const i = a.get(c.material) ?? [];
    i.push(c), a.set(c.material, i);
  }
  for (const [s, c] of a) {
    const i = n !== void 0 && c.some((f) => n.boneOf(f) > 0);
    if (c.length < 2 && !i) continue;
    const l = [];
    for (const f of c) {
      f.updateMatrix();
      let p = f.geometry.index ? f.geometry.toNonIndexed() : f.geometry.clone();
      for (const g of Object.keys(p.attributes))
        g !== "position" && g !== "normal" && g !== "uv" && p.deleteAttribute(g);
      p.attributes.uv || p.setAttribute("uv", new r.BufferAttribute(new Float32Array(p.attributes.position.count * 2), 2)), p.applyMatrix4(f.matrix), i && zn(p, n.boneOf(f)), l.push(p);
    }
    const w = qt(l, !1);
    for (const f of l) f.dispose();
    if (!w) continue;
    const h = c.some((f) => f.castShadow);
    for (const f of c) e.remove(f);
    const M = /* @__PURE__ */ new Set();
    e.traverse((f) => {
      const p = f.geometry;
      p && M.add(p);
    });
    for (const f of c) M.has(f.geometry) || f.geometry.dispose();
    const u = i ? n.skin(w, s) : new r.Mesh(w, s);
    u.castShadow = h, u.receiveShadow = c.some((f) => f.receiveShadow), u.userData.mergedParts = c.length, e.add(u);
  }
}
function Yo(e) {
  const t = e.equipment?.weapon?.templateId ?? "", n = e.equipment?.armor?.tier ?? 1, o = e.equipment?.armor?.glyph ?? "", a = /shield/i.test(t), s = e.heroClass === "warrior" || a || (e.shield ?? 0) > 0, c = e.heroClass === "warrior" || n >= 3, i = e.heroClass === "warrior" || e.heroClass === "rogue" || e.heroClass === "huntress" || n >= 2 || !!o, l = !!e.runRelics?.some((u) => /lantern/i.test(u)), w = !!e.inventory?.some((u) => /lantern/i.test(u.templateId ?? "")), h = l || w || e.heroClass === "cleric" || e.torchState === "bright", M = e.torchState !== "doused";
  return {
    hasShield: s,
    hasHelm: c,
    hasCloak: i,
    hasLantern: h,
    lanternLit: M,
    shieldTier: Math.max(1, n),
    subclass: e.subclass
  };
}
function Xo(e = "warrior", t, n = 3718648, o) {
  const a = new r.Group(), s = new r.Group();
  s.rotation.order = "YXZ";
  const c = he(1);
  a.add(c, s);
  const i = {
    warrior: { primary: 7307153, secondary: 10367530, accent: 3718648 },
    mage: { primary: 3753849, secondary: 1976635, accent: 6333946 },
    rogue: { primary: 3359061, secondary: 1973038, accent: 8490232 },
    huntress: { primary: 2976335, secondary: 6045747, accent: 4906624 },
    duelist: { primary: 7419466, secondary: 3359061, accent: 16020150 },
    cleric: { primary: 14870768, secondary: 9584654, accent: 16436245 }
  }, l = i[e] ?? i.warrior, w = t?.armor?.tier ?? 1, h = {
    1: { color: l.primary, metalness: 0.12, roughness: 0.72 },
    2: { color: 8145441, metalness: 0.18, roughness: 0.65 },
    3: { color: 9016479, metalness: 0.55, roughness: 0.56 },
    4: { color: 6582398, metalness: 0.68, roughness: 0.49 },
    5: { color: 11714247, metalness: 0.8, roughness: 0.42 }
  }, M = h[w] ?? h[1], u = ke(
    new r.MeshStandardMaterial({
      color: w >= 2 ? M.color : l.primary,
      roughness: M.roughness,
      metalness: M.metalness
    }),
    12244722,
    0.3
  ), f = ke(
    new r.MeshStandardMaterial({ color: l.secondary, roughness: 0.8 }),
    11586792,
    0.24
  ), p = new r.MeshStandardMaterial({ color: 15122072, roughness: 0.7 }), g = ke(
    new r.MeshStandardMaterial({ color: 11188162, roughness: 0.48, metalness: 0.72 }),
    13361397,
    0.24
  ), v = new r.MeshStandardMaterial({
    color: l.accent,
    emissive: l.accent,
    emissiveIntensity: 0.75,
    roughness: 0.25
  }), b = h0("hero_boot", "leather", 3810840, { roughness: 0.86 }), S = (z) => {
    const W = new r.Group();
    W.position.set(z * 0.105, 0.24, 0);
    const H = new r.Mesh(new I(0.064, 0.056, 0.13, 10), f);
    H.position.set(0, -0.04, 0);
    const V = new r.Mesh(new m(0.052, 10, 8), w >= 2 || e === "warrior" ? g : u);
    V.position.set(0, -0.1, 0.018);
    const X = new r.Mesh(new I(0.056, 0.05, 0.11, 10), b);
    X.position.set(0, -0.16, 0);
    const K = new r.Mesh(new I(0.066, 0.058, 0.032, 10), b);
    K.position.set(0, -0.115, 0);
    const Y = new r.Mesh(new m(0.052, 10, 8), b);
    Y.scale.set(0.95, 0.56, 1.52), Y.position.set(0, -0.215, 0.032);
    const w0 = new r.Mesh(new y(0.072, 0.035, 0.062), b);
    return w0.position.set(0, -0.222, -0.025), W.add(H, V, X, K, Y, w0), W;
  }, T = S(-1), x = S(1), P = 0.175 + (w - 1) * 0.014, A = d(
    $([
      [P * 0.92, 0.25],
      [P * 0.84, 0.31],
      [P * 0.96, 0.42],
      [P * 1.16, 0.53],
      [P * 1.04, 0.6],
      [P * 0.45, 0.625]
    ], 16),
    u,
    [0, 0, 0],
    void 0,
    [1.06, 1, 0.86]
  ), C = h0("hero_belt", "leather", 3877404, { roughness: 0.85 }), F = h0("hero_buckle", "metal", 13938487, { roughness: 0.32, metalness: 0.82 }), L = new r.Mesh(new _(P * 0.88, 0.028, 8, 16), C);
  L.rotation.x = Math.PI / 2, L.scale.set(1.06, 0.88, 1), L.position.set(0, 0.275, 0);
  const E = new r.Mesh(new y(0.085, 0.062, 0.042), F);
  E.position.set(0, 0.275, P * 0.82);
  const D = new r.Mesh(new y(0.048, 0.36, P * 1.68), C);
  D.position.set(0, 0.44, 5e-3), D.rotation.z = 0.56;
  const t0 = new r.Group();
  t0.position.set(-P - 0.045, 0.52, 0.01), t0.rotation.z = 0.22;
  const r0 = new r.Mesh(new m(0.056, 10, 8), u), n0 = new r.Mesh(new I(0.052, 0.046, 0.16, 10), u);
  n0.position.set(0, -0.07, 0);
  const Z = new r.Mesh(new I(0.046, 0.04, 0.14, 10), f);
  Z.position.set(-0.01, -0.18, 0.04), Z.rotation.x = -0.35;
  const i0 = new r.Mesh(new I(0.048, 0.044, 0.036, 10), C);
  i0.position.set(-0.012, -0.22, 0.058), i0.rotation.x = -0.35;
  const u0 = new r.Mesh(new m(0.048, 10, 8), C);
  u0.name = "offHandGlove", u0.scale.set(0.92, 1.1, 1.15), u0.position.set(-0.015, -0.25, 0.075), t0.add(r0, n0, Z, i0, u0);
  const z0 = new r.Mesh(new I(0.068, 0.082, 0.09, 10), p);
  z0.position.set(0, 0.635, 0);
  const e0 = new r.Mesh(new m(0.15, 16, 12), p);
  e0.scale.set(0.96, 1.04, 1.02), e0.position.set(0, 0.755, 0);
  const o0 = new r.Mesh(new y(0.15, 0.026, 0.04), p);
  o0.position.set(0, 0.79, 0.125);
  const m0 = new r.Mesh(new G(0.022, 0.045, 6), p);
  m0.rotation.x = Math.PI / 2 - 0.2, m0.position.set(0, 0.75, 0.148);
  const _0 = k("hero_eye", () => new r.MeshBasicMaterial({ color: 1120295 })), G0 = new r.Mesh(new m(0.02, 8, 6), _0);
  G0.position.set(-0.052, 0.765, 0.132);
  const F0 = G0.clone();
  if (F0.position.x = 0.052, s.add(T, x, A, L, E, D, t0, z0, e0, o0, m0, G0, F0), w >= 2 || e === "warrior") {
    const z = new m(0.105 + (w - 1) * 8e-3, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65), W = new r.Mesh(z, w >= 3 || e === "warrior" ? g : u);
    W.scale.set(1.08, 0.85, 1.05), W.position.set(-P - 0.035, 0.57, 0), W.rotation.z = 0.25;
    const H = W.clone();
    H.position.x = P + 0.035, H.rotation.z = -0.25, s.add(W, H);
  }
  if (w >= 4 || e === "warrior") {
    let z;
    if (e === "warrior") {
      const V = new r.Shape();
      V.moveTo(-P * 0.83, 0.105), V.lineTo(P * 0.83, 0.105), V.lineTo(P * 0.97, 0.055), V.lineTo(P * 0.61, -0.087), V.lineTo(0, -0.12), V.lineTo(-P * 0.61, -0.087), V.lineTo(-P * 0.97, 0.055), V.closePath(), z = d(R0(V, 0.064, 0.012), g, [0, 0.46, P * 0.91]), D.scale.z = 0.18, D.position.z = P * 0.91 + 0.035;
    } else
      z = d(new I(P * 1.12, P * 0.92, 0.24, 10, 1, !1, -0.95, 1.9), g, [0, 0.46, 0.025]);
    const W = new r.Mesh(new y(0.12, 0.11, 0.045), g);
    W.position.set(-0.1, 0.21, 0.12), W.rotation.x = -0.15;
    const H = W.clone();
    H.position.x = 0.1, s.add(z, W, H);
  }
  if (w >= 5) {
    const z = new r.Mesh(new _(0.15, 0.025, 6, 12), F);
    z.rotation.x = Math.PI / 2, z.position.set(0, 0.88, 0), s.add(z);
  }
  const d0 = new r.Group();
  d0.position.set(P + 0.09, 0.46, 0.06);
  const q0 = new r.Mesh(new I(0.052, 0.046, 0.16, 10), u);
  q0.position.set(-0.02, 0.02, -0.02), q0.rotation.z = -0.18;
  const K0 = new r.Mesh(new I(0.048, 0.044, 0.036, 10), C);
  K0.position.set(-8e-3, -0.025, 8e-3), K0.rotation.x = 0.35;
  const $0 = new r.Mesh(new m(0.048, 10, 8), C);
  $0.scale.set(0.92, 1.1, 1.15), $0.position.set(0, -0.05, 0.03);
  const J0 = new r.Object3D();
  J0.name = "handTip", J0.position.set(0, 0.04, 0.24), d0.add(q0, K0, $0, J0), s.add(d0);
  const g0 = t?.weapon?.templateId ?? "", O = t?.weapon?.level ?? 0, N = t?.armor?.level ?? 0, c0 = O >= 3 ? new r.MeshStandardMaterial({ color: 16707722, emissive: 16096779, emissiveIntensity: 0.75, metalness: 0.85, roughness: 0.2 }) : g;
  if (g0) {
    const z = At(g0), W = We({ templateId: g0, level: O });
    W.position.set(0, -0.03, 0.045), W.rotation.x = z === "staff" || z === "spear" || z === "glaive" ? 0.32 : z === "dagger" ? 0.78 : 0.55, d0.add(W);
  }
  let a0;
  if (e === "warrior") {
    const z = new r.Mesh(new m(0.178, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.68), g);
    z.position.set(0, 0.78, 0);
    const W = d($([[0.169, 0.79], [0.197, 0.797], [0.195, 0.826], [0.166, 0.834], [0.169, 0.79]], 14, -1.05, 2.1), F), H = new r.Mesh(new y(0.22, 0.042, 0.07), k("visor_slit", () => new r.MeshBasicMaterial({ color: 988970 })));
    H.position.set(0, 0.77, 0.145);
    const V = new r.Mesh(new y(0.055, 0.11, 0.11), g);
    V.position.set(-0.14, 0.7, 0.04);
    const X = V.clone();
    X.position.x = 0.14;
    const K = new r.Mesh(new y(0.042, 0.06, 0.24), F);
    K.position.set(0, 0.945, -0.02);
    const Y = new r.Mesh(new I(0.022, 0.055, 0.24, 8), f);
    Y.scale.set(0.6, 1, 1.35), Y.rotation.x = -0.62, Y.position.set(0, 1.01, -0.08);
    const w0 = new r.Mesh(new I(0.17, 0.26, 0.44, 8, 1, !0, Math.PI * 0.65, Math.PI * 0.7), f);
    if (w0.material = f.clone(), w0.material.side = r.DoubleSide, w0.name = "heroCape", w0.position.set(0, 0.39, -0.04), !g0) {
      const Q0 = new r.Group();
      Q0.position.set(0, -0.04, 0.04), Q0.rotation.x = 0.52;
      const we = new r.Mesh(new m(0.032, 8, 6), F);
      we.position.set(0, -0.1, 0);
      const ie = new r.Mesh(new I(0.022, 0.024, 0.12, 8), C);
      ie.position.set(0, -0.03, 0);
      const A0 = new r.Mesh(new y(0.19, 0.032, 0.045), F);
      A0.position.set(0, 0.035, 0);
      const S0 = new r.Mesh(new I(8e-3, 0.042, 0.5, 4), c0);
      S0.scale.set(1.2, 1, 0.38), S0.position.set(0, 0.29, 0), Q0.add(we, ie, A0, S0), d0.add(Q0);
    }
    a0 = new r.Group(), a0.position.set(-0.31, 0.42, 0.2), a0.rotation.set(-0.32, -0.54, -0.14);
    const f0 = new r.Shape();
    f0.moveTo(-0.205, 0.165), f0.lineTo(-0.17, 0.205), f0.lineTo(0.17, 0.205), f0.lineTo(0.205, 0.165), f0.lineTo(0.194, -0.022), f0.lineTo(0.125, -0.145), f0.lineTo(0, -0.235), f0.lineTo(-0.125, -0.145), f0.lineTo(-0.194, -0.022), f0.closePath();
    const se = new r.Mesh(new r.ExtrudeGeometry(f0, {
      depth: 0.048,
      bevelSize: 0.016,
      bevelThickness: 0.014,
      bevelSegments: 2
    }), g), N0 = new r.Mesh(new r.ShapeGeometry(f0), f);
    N0.scale.set(0.84, 0.85, 1), N0.position.z = 0.068;
    const y0 = new r.Mesh(new r.OctahedronGeometry(0.095), F);
    y0.scale.set(0.8, 1.18, 0.42), y0.position.set(0, 0.038, 0.066);
    const re = new r.Mesh(new r.OctahedronGeometry(0.061), v);
    re.scale.set(0.68, 1.1, 0.4), re.position.set(0, 0.038, 0.094), a0.add(se, N0, y0, re);
    const ne = new r.IcosahedronGeometry(0.017);
    for (const [Q0, we] of [[-0.125, 0.135], [0.125, 0.135], [0, -0.155]]) {
      const ie = new r.Mesh(ne, g);
      ie.position.set(Q0, we, 0.064), a0.add(ie);
    }
    O0(a0), s.add(z, W, H, V, X, K, Y, w0, a0);
  } else if (e === "mage") {
    const z = k("mage_trim", () => new r.MeshStandardMaterial({
      color: 13935690,
      roughness: 0.42,
      metalness: 0.58
    })), W = k("mage_inner", () => new r.MeshStandardMaterial({
      color: 1975872,
      roughness: 0.85
    })), H = k("mage_leather", () => new r.MeshStandardMaterial({
      color: 5124642,
      roughness: 0.82
    })), V = new r.Mesh(new I(0.27, 0.31, 0.036, 14), u);
    V.position.set(0, 0.85, 0), V.rotation.x = 0.06;
    const X = new r.Mesh(new _(0.165, 0.024, 6, 14), z);
    X.rotation.x = Math.PI / 2, X.position.set(0, 0.88, 0);
    const K = new r.Mesh(new r.OctahedronGeometry(0.036, 0), v);
    K.position.set(0, 0.885, 0.175);
    const Y = new r.Mesh(new G(0.17, 0.32, 12), u);
    Y.position.set(0, 1.03, -0.02), Y.rotation.x = -0.14;
    const w0 = new r.Mesh(new G(0.072, 0.19, 8), u);
    w0.position.set(0.04, 1.21, -0.09), w0.rotation.set(-0.55, 0, -0.25);
    const f0 = new r.Mesh(new I(0.145, 0.22, 0.3, 12), W);
    f0.position.set(0, 0.16, 0);
    const se = new r.Mesh(new I(0.165, 0.265, 0.28, 12), u);
    se.position.set(0, 0.17, 0);
    const N0 = new r.Mesh(new _(0.258, 0.014, 6, 16), z);
    N0.rotation.x = Math.PI / 2, N0.position.set(0, 0.04, 0);
    for (let A0 = 0; A0 < 5; A0++) {
      const S0 = A0 / 5 * Math.PI * 2 + 0.3, L0 = new r.Mesh(new I(0.02, 0.032, 0.26, 6), u);
      L0.position.set(Math.sin(S0) * 0.19, 0.16, Math.cos(S0) * 0.19), s.add(L0);
    }
    const y0 = new r.Mesh(new y(0.11, 0.44, 0.03), z);
    y0.position.set(0, 0.31, 0.165);
    const re = new r.Mesh(new I(0.19, 0.245, 0.13, 12), f);
    re.position.set(0, 0.61, 0);
    const ne = new r.Mesh(new _(0.24, 0.012, 6, 14), z);
    ne.rotation.x = Math.PI / 2, ne.position.set(0, 0.55, 0);
    for (const A0 of [-1, 1]) {
      const S0 = new r.Mesh(new G(0.085, 0.2, 8), u);
      S0.position.set(A0 * 0.24, 0.44, 0.04), S0.rotation.z = A0 * 0.28;
      const L0 = new r.Mesh(new _(0.078, 0.011, 5, 10), z);
      L0.rotation.x = Math.PI / 2, L0.position.set(A0 * 0.26, 0.35, 0.04), A0 > 0 ? (S0.position.sub(d0.position), L0.position.sub(d0.position), d0.add(S0, L0)) : s.add(S0, L0);
    }
    const Q0 = new r.Mesh(new _(0.165, 0.024, 6, 12), H);
    Q0.rotation.x = Math.PI / 2, Q0.position.set(0, 0.34, 0);
    const we = new r.Mesh(new I(0.025, 0.028, 0.085, 7), v);
    we.position.set(-0.17, 0.28, 0.06);
    const ie = new r.Mesh(new y(0.07, 0.09, 0.05), H);
    if (ie.position.set(0.17, 0.28, 0.05), !g0) {
      const A0 = new r.Mesh(
        new I(0.024, 0.032, 0.96, 8),
        k("mage_staff", () => new r.MeshStandardMaterial({ color: 6044190, roughness: 0.82 }))
      );
      A0.position.set(0, 0.06, 0);
      const S0 = new r.Mesh(new I(0.036, 0.03, 0.09, 8), z);
      S0.position.set(0, 0.46, 0);
      const L0 = new r.Mesh(new y(0.018, 0.14, 0.018), z);
      L0.position.set(-0.055, 0.54, 0), L0.rotation.z = 0.26;
      const Je = L0.clone();
      Je.position.x = 0.055, Je.rotation.z = -0.26;
      const lt = new r.Mesh(new r.OctahedronGeometry(0.092, 0), v);
      lt.position.set(0, 0.57, 0);
      const Qe = new r.Mesh(new _(0.125, 0.014, 6, 14), z);
      Qe.position.set(0, 0.57, 0), Qe.rotation.x = 0.65;
      const et = new r.Object3D();
      et.name = "projectileTip", et.position.set(0, 0.62, 0), d0.add(A0, S0, L0, Je, lt, Qe, et);
    }
    s.add(
      V,
      X,
      K,
      Y,
      w0,
      f0,
      se,
      N0,
      y0,
      re,
      ne,
      Q0,
      we,
      ie
    );
  } else if (e === "rogue") {
    const z = new r.Mesh(new m(0.188, 20, 14, Math.PI / 2 + 0.62, Math.PI * 2 - 1.24, 0, Math.PI * 0.84), u);
    z.scale.set(1.03, 1.02, 1.14), z.position.set(0, 0.77, -0.03);
    const W = new r.Mesh(new _(0.17, 0.015, 6, 16, Math.PI * 1.1), f);
    W.position.set(0, 0.77, 0.03), W.rotation.set(0.3, Math.PI / 2, 0);
    const H = new r.Mesh(new m(0.158, 18, 10, Math.PI * 0.12, Math.PI * 0.76, Math.PI * 0.52, Math.PI * 0.3), f);
    H.position.set(0, 0.75, 5e-3), s.add(H, W);
    const V = new r.Mesh(new G(0.135, 0.26, 10), u);
    V.rotation.x = -0.85, V.position.set(0, 0.76, -0.17);
    const X = new r.Mesh(ge([[0.27, 0.14], [0.22, 0.36], [0.16, 0.58]], 5, 0.022, 18), f);
    X.material = f.clone(), X.material.side = r.DoubleSide, X.scale.set(0.95, 1, 0.65), X.name = "heroCape", X.position.set(0, 0.02, -0.09);
    for (const Y of [-0.05, 0.03]) {
      const w0 = new r.Mesh(new I(0.012, 0.01, 0.07, 6), g);
      w0.position.set(Y, 0.44 - Y * 0.5, P * 0.86), w0.rotation.z = -0.45, s.add(w0);
    }
    if (!g0) {
      const Y = We({ templateId: "dagger", level: O });
      Y.position.set(0, -0.03, 0.045), Y.rotation.x = 0.78, d0.add(Y);
    }
    const K = new r.Mesh(new r.OctahedronGeometry(0.048, 0), v);
    K.position.set(0, 0.52, P * 0.86), s.add(z, V, X, K);
  } else if (e === "huntress") {
    const z = ke(new r.MeshStandardMaterial({ color: l.primary, roughness: 0.85 }), 12244722, 0.3), W = new r.Mesh(new m(0.182, 20, 14, Math.PI / 2 + 0.7, Math.PI * 2 - 1.4, 0, Math.PI * 0.74), z);
    W.position.set(0, 0.77, -0.02);
    const H = new r.Mesh(new G(0.072, 0.17, 12), z);
    H.position.set(0, 0.91, -0.15), H.rotation.x = -0.65;
    const V = new r.Mesh($([[0.21, 0.48], [0.18, 0.57], [0.12, 0.62]], 16), z.clone());
    V.name = "heroCape", s.add(H, V);
    const X = h0("hero_bow", "wood", 7029795, { roughness: 0.65 }), K = new r.Group();
    K.name = "huntressBow", K.position.copy(u0.position), t0.add(K);
    const Y = [[0, 0.224, -0.12], [0, 0.14, -0.03], [0, 0, 0], [0, -0.14, -0.03], [0, -0.224, -0.12]];
    for (let y0 = 0; y0 < 4; y0++) K.add(B(X, Y[y0], Y[y0 + 1], y0 === 0 || y0 === 3 ? 0.012 : 0.02, 0.02));
    for (const y0 of [Y[0], Y[4]]) K.add(d(new m(0.016, 8, 6), v, y0));
    const w0 = new r.Mesh(new I(0.026, 0.026, 0.09, 12), C);
    K.add(w0), O0(K), K.add(On(Y[0], Y[4]));
    const f0 = new r.Object3D();
    f0.name = "projectileTip", f0.position.set(0, 0, 0.08), K.add(f0);
    const se = new r.Mesh(new I(0.058, 0.048, 0.36, 10), f);
    se.position.set(0.11, 0.48, -0.18), se.rotation.z = -0.35;
    const N0 = new r.Mesh(new _(0.056, 0.01, 6, 12), C);
    N0.position.set(0.17, 0.63, -0.18), N0.rotation.set(Math.PI / 2, 0, -0.35);
    for (const [y0, re] of [[-0.018, -0.01], [0.018, 0.01], [0, -0.022]]) {
      const ne = new r.Mesh(new G(0.018, 0.08, 4), v);
      ne.position.set(0.18 + y0, 0.67, -0.18 + re), ne.rotation.z = -0.35, s.add(ne);
    }
    s.add(W, se, N0);
  } else if (e === "duelist") {
    const z = new r.Mesh(new I(0.165, 0.19, 0.12, 14), u);
    z.position.set(0, 0.87, 0);
    const W = new r.Mesh(new I(0.29, 0.3, 0.024, 16), u);
    W.position.set(0, 0.83, 0), W.rotation.z = -0.14;
    const H = new r.Mesh(new _(0.185, 0.016, 6, 16), F);
    H.rotation.x = Math.PI / 2, H.position.set(0, 0.845, 0);
    const V = new r.Mesh(new G(0.04, 0.3, 8), v);
    V.scale.set(0.6, 1, 1.4), V.position.set(-0.18, 0.99, -0.05), V.rotation.set(-0.2, 0, 0.48);
    const X = new r.Mesh(new I(0.16, 0.25, 0.46, 12, 1, !0, Math.PI * 0.65, Math.PI * 0.7), u);
    X.material = u.clone(), X.material.side = r.DoubleSide, X.name = "heroCape", X.position.set(0, 0.38, -0.04);
    const K = new r.Mesh(new _(P * 0.92, 0.022, 6, 16), f);
    if (K.rotation.set(Math.PI / 2 + 0.18, 0, 0), K.scale.set(1.06, 0.88, 1), K.position.set(0, 0.3, 0), !g0) {
      const Y = We({ templateId: "rapier", level: O });
      Y.position.set(0, -0.03, 0.045), Y.rotation.x = 0.65, d0.add(Y);
    }
    s.add(z, W, H, V, X, K);
  } else {
    const z = new r.Mesh(new G(0.17, 0.34, 10), u);
    z.scale.set(0.95, 1, 0.8), z.position.set(0, 1, 0);
    const W = new r.Mesh(new _(0.165, 0.018, 6, 16), F);
    W.rotation.x = Math.PI / 2, W.scale.set(0.95, 0.8, 1), W.position.set(0, 0.855, 0);
    const H = new r.Mesh(new _(0.17, 0.016, 8, 18), v);
    H.position.set(0, 0.92, -0.11);
    const V = new r.Mesh(new y(0.1, 0.4, 0.028), f);
    V.position.set(0, 0.38, P * 0.86);
    const X = new r.Mesh(new y(0.15, 0.21, 0.055), f);
    X.position.set(-0.26, 0.44, 0.12);
    const K = new r.Mesh(new y(0.03, 0.05, 0.065), F);
    if (K.position.set(-0.26, 0.44, 0.12), !g0) {
      const Y = We({ templateId: "mace", level: O });
      Y.position.set(0, -0.03, 0.045), Y.rotation.x = 0.55, d0.add(Y);
    }
    s.add(z, W, H, V, X, K);
  }
  let I0;
  (O >= 3 || N >= 3) && (I0 = be("upgrade", 15253865, 0.46, 0.55), I0.rotation.x = -Math.PI / 2, I0.position.y = 0.055, a.add(I0));
  const P0 = new r.Mesh(
    new m(0.56, 20, 16),
    new r.ShaderMaterial({
      uniforms: {
        uColor: { value: new r.Color(n) },
        uTime: { value: 0 },
        // Phase 3: fades in/out instead of popping, and flares briefly where a blow is turned aside
        uFade: { value: 0 },
        uFlare: { value: 0 }
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        varying vec3 vLocal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vLocal = position;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          gl_Position = projectionMatrix * mvPos;
        }`,
      // A warding shimmer rather than a glass bubble: only the silhouette edge glows, broken into slow rising
      // runic bands, fading out toward the feet so it never paints a disc on the floor
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uTime;
        uniform float uFade;
        uniform float uFlare;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        varying vec3 vLocal;
        void main() {
          float fresnel = pow(max(0.0001, 1.0 - abs(dot(normalize(vNormal), normalize(vViewPos)))), 3.6);
          // a few thin runic threads drifting upward rather than a glassy bubble
          float az = (abs(vLocal.x) + abs(vLocal.z)) > 1e-4 ? atan(vLocal.x, vLocal.z) : 0.0;
          float bands = 0.35 + 0.65 * smoothstep(0.82, 1.0, sin(vLocal.y * 30.0 - uTime * 1.2 + az * 3.0));
          float foot = smoothstep(-0.45, -0.05, vLocal.y);
          float pulse = 0.92 + 0.08 * sin(uTime * 1.8);
          float alpha = fresnel * (0.16 + uFlare * 0.5) * bands * foot * pulse * uFade;
          vec3 col = mix(uColor, vec3(1.0, 0.9, 0.72), 0.45 + uFlare * 0.4);
          gl_FragColor = vec4(col * (0.85 + fresnel * 0.4), alpha);
        }`,
      transparent: !0,
      depthWrite: !1,
      blending: r.AdditiveBlending,
      side: r.FrontSide
    })
  );
  P0.position.set(0, 0.52, 0), P0.scale.set(0.86, 1.1, 0.86), P0.visible = !1, a.add(P0);
  const Ae = be("status", 16347926, 0.4, 0.78);
  Ae.rotation.x = -Math.PI / 2, Ae.position.y = 0.62, Ae.visible = !1, a.add(Ae);
  const te = {
    hasShield: o?.hasShield ?? e === "warrior",
    hasHelm: o?.hasHelm ?? (e === "warrior" || w >= 3),
    hasCloak: o?.hasCloak ?? (e === "warrior" || e === "rogue" || e === "huntress" || w >= 2),
    hasLantern: o?.hasLantern ?? e === "cleric",
    lanternLit: o?.lanternLit ?? !0,
    shieldTier: o?.shieldTier ?? w
  };
  if (te.hasShield && !a0) {
    a0 = new r.Group(), a0.name = "equippedShield", a0.position.set(-0.3, 0.42, 0.19), a0.rotation.set(-0.28, -0.5, -0.12);
    const z = new r.Mesh(new I(0.2, 0.2, 0.036, 12), g);
    z.rotation.x = Math.PI / 2;
    const W = new r.Mesh(new I(0.16, 0.16, 0.042, 12), f);
    W.rotation.x = Math.PI / 2;
    const H = new r.Mesh(new m(0.055, 8, 6), F);
    H.position.z = 0.025, a0.add(z, W, H), s.add(a0);
  }
  if (te.hasHelm && e !== "warrior" && e !== "mage" && e !== "rogue" && e !== "huntress") {
    const z = new r.Mesh(new m(0.172, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), g);
    z.name = "equippedHelm", z.position.set(0, 0.78, 0);
    const W = new r.Mesh(new _(0.165, 0.014, 6, 14), F);
    W.rotation.x = Math.PI / 2, W.position.set(0, 0.79, 0), s.add(z, W);
  }
  if (te.hasCloak && e !== "warrior" && e !== "rogue" && e !== "huntress") {
    const z = new r.Mesh(new I(0.17, 0.26, 0.42, 8, 1, !0, Math.PI * 0.65, Math.PI * 0.7), f);
    z.name = "equippedCloak", z.material = f.clone(), z.material.side = r.DoubleSide, z.position.set(0, 0.38, -0.05), s.add(z);
  }
  if (te.hasLantern) {
    const z = new r.Group();
    z.name = "offhandLantern", z.position.set(-0.02, -0.27, 0.12);
    const W = h0("lantern_brass", "metal", 11831870, { roughness: 0.38, metalness: 0.78 }), H = wt(te.subclass), V = H ? new r.Color(H.lanternHue).getHex() : 16096779, X = new r.MeshStandardMaterial({
      color: te.lanternLit ? H ? new r.Color(H.lanternHue).getHex() : 16707722 : 4674921,
      emissive: te.lanternLit ? V : 0,
      emissiveIntensity: te.lanternLit ? 1.25 : 0,
      roughness: 0.3
    }), K = new r.Mesh(new G(0.042, 0.036, 6), W);
    K.position.y = 0.055;
    const Y = new r.Mesh(new I(0.032, 0.032, 0.075, 6), X), w0 = new r.Mesh(new I(0.038, 0.04, 0.02, 6), W);
    w0.position.y = -0.045, z.add(K, Y, w0), t0.add(z);
  }
  const Ke = wt(te.subclass);
  if (Ke) {
    const z = new r.Color(Ke.auraColor).getHex(), W = new r.MeshStandardMaterial({
      color: z,
      emissive: z,
      emissiveIntensity: Ke.emissiveIntensity,
      roughness: 0.35,
      metalness: 0.45
    });
    for (const V of [-1, 1]) {
      const X = new r.Mesh(new m(0.072, 10, 8), W);
      X.scale.set(1.1, 0.65, 1), X.position.set(V * 0.21, 0.86, 0), s.add(X);
    }
    const H = new r.Mesh(
      new _(0.32, 0.016, 8, 24),
      new r.MeshBasicMaterial({ color: z, transparent: !0, opacity: 0.55 })
    );
    H.rotation.x = Math.PI / 2, H.position.y = 0.04, a.add(H);
  }
  return O0(s, [T, x, d0, a0]), M0(a), {
    root: a,
    body: s,
    shadow: c,
    leftLeg: T,
    rightLeg: x,
    weaponPivot: d0,
    shieldPivot: a0,
    shieldBarrier: P0,
    statusRing: Ae,
    upgradeGlow: I0,
    hitFlash: 0,
    lunge: { dx: 0, dz: 0, t: 0 },
    baseScale: 1,
    kind: e
  };
}
const xt = /* @__PURE__ */ new Map(), Dt = 3718648, Xn = 15680580, Zn = 3800852;
function Kn(e) {
  return e.isAlly ? { color: Dt, visible: !0 } : { color: e.isBoss ? Zn : Xn, visible: e.hp < e.maxHp || !!e.isBoss };
}
function Zo(e) {
  const t = new r.Group(), n = new r.Group();
  n.rotation.order = "YXZ";
  const o = he(e.isBoss ? 1.55 : 0.85);
  t.add(o, n);
  const a = e.kind === "brimstone_warden" ? Yn() : void 0;
  a && t.add(a);
  const s = `${e.kind}|${e.color}|${e.accentColor}`;
  let c = xt.get(s);
  c || (c = {
    main: ke(
      new r.MeshStandardMaterial({
        color: new r.Color(e.color),
        roughness: e.kind === "slime" || e.kind === "mire_sovereign" ? 0.25 : 0.78,
        metalness: e.kind === "crab" ? 0.25 : 0.05,
        transparent: e.kind === "slime",
        opacity: e.kind === "slime" ? 0.86 : 1
      }),
      e.isBoss ? 16758924 : 10404070,
      e.isBoss ? 0.44 : 0.32
    ),
    accent: ke(
      new r.MeshStandardMaterial({
        color: new r.Color(e.accentColor),
        emissive: e.kind === "mire_sovereign" || e.kind === "fetid_rat" ? new r.Color(e.accentColor) : new r.Color(0),
        emissiveIntensity: e.kind === "mire_sovereign" ? 0.9 : 0.35,
        roughness: 0.5
      }),
      11850480,
      0.24
    )
  }, c.main.userData.shared = !0, c.accent.userData.shared = !0, xt.set(s, c));
  const i = c.main, l = c.accent, w = new Bn();
  if (!yn({ body: n, main: i, accent: l, enemy: e, rig: w })) if (e.kind === "rat" || e.kind === "albino_rat" || e.kind === "fetid_rat") {
    const D = k(`rat_dark_${e.kind}`, () => new r.MeshStandardMaterial({
      color: new r.Color(e.color).multiplyScalar(0.76),
      roughness: 0.88
    })), t0 = k("beast_tooth", () => new r.MeshStandardMaterial({ color: 16315363, roughness: 0.35 })), r0 = k("rat_eye", () => new r.MeshStandardMaterial({
      color: 15680580,
      emissive: 14427686,
      emissiveIntensity: 0.9,
      roughness: 0.2
    })), n0 = new r.Mesh(new m(0.18, 10, 8), i);
    n0.scale.set(1.08, 1.04, 1.15), n0.position.set(0, 0.204, -0.09);
    const Z = new r.Mesh(new m(0.15, 10, 8), i);
    Z.scale.set(0.88, 0.78, 1.05), Z.position.set(0, 0.16, 0.1);
    const i0 = new r.Mesh(new r.CapsuleGeometry(0.06, 0.18, 4, 8), D);
    i0.rotation.x = Math.PI / 2 - 0.12, i0.position.set(0, 0.327, -0.047);
    const u0 = new r.Mesh(new m(0.115, 10, 8), i);
    u0.scale.set(0.88, 0.74, 1.24), u0.position.set(0, 0.2, 0.26);
    const z0 = new r.Mesh(new G(0.083, 0.2, 6), i);
    z0.rotation.x = Math.PI / 2 + 0.08, z0.position.set(0, 0.19, 0.4);
    const e0 = new r.Mesh(new m(0.026, 6, 6), l);
    e0.position.set(0, 0.185, 0.485);
    const o0 = new r.Mesh(new G(0.013, 0.045, 4), t0);
    o0.rotation.x = Math.PI, o0.position.set(-0.018, 0.14, 0.42);
    const m0 = o0.clone();
    m0.position.x = 0.018;
    const _0 = new r.Mesh(new I(0.068, 0.056, 0.022, 8), l);
    _0.rotation.set(Math.PI / 2 - 0.35, 0.15, 0.34), _0.position.set(-0.095, 0.31, 0.22);
    const G0 = _0.clone();
    G0.position.x = 0.095, G0.rotation.y = -0.15, G0.rotation.z = -0.34;
    const F0 = new r.Mesh(new m(0.022, 6, 6), r0);
    F0.position.set(-0.058, 0.24, 0.33);
    const d0 = F0.clone();
    d0.position.x = 0.058;
    const q0 = new I(0.028, 0.022, 0.11, 6), K0 = new y(0.052, 0.024, 0.085);
    for (const N of [-1, 1]) {
      const c0 = new r.Mesh(q0, D);
      c0.position.set(N * 0.11, 0.08, 0.15), c0.rotation.x = 0.2;
      const a0 = new r.Mesh(K0, l);
      a0.position.set(N * 0.11, 0.018, 0.18);
      const I0 = new r.Mesh(q0, D);
      I0.position.set(N * 0.13, 0.09, -0.14), I0.rotation.x = -0.35;
      const P0 = new r.Mesh(K0, l);
      P0.position.set(N * 0.13, 0.018, -0.11), n.add(c0, a0, I0, P0), w.attach(N < 0 ? "legFL" : "legFR", [N * 0.11, 0.135, 0.14], [c0, a0]), w.attach(N < 0 ? "legBL" : "legBR", [N * 0.13, 0.145, -0.16], [I0, P0]);
    }
    const $0 = B(l, [0, 0.16, -0.255], [0.035, 0.095, -0.415], 0.029, 0.018, 6), J0 = B(l, [0.035, 0.095, -0.415], [0.135, 0.096, -0.54], 0.019, 0.012, 6), g0 = B(l, [0.135, 0.096, -0.54], [0.25, 0.145, -0.596], 0.013, 4e-3, 5);
    if (e.kind === "fetid_rat")
      for (const [N, c0, a0, I0] of [[-0.07, 0.29, -0.06, 0.045], [0.08, 0.27, 0.04, 0.038], [0, 0.3, -0.14, 0.04]]) {
        const P0 = new r.Mesh(new m(I0, 7, 6), l);
        P0.position.set(N, c0, a0), n.add(P0);
      }
    const O = new r.Mesh(new G(0.05, 0.15, 6), D);
    O.rotation.x = Math.PI / 2 + 0.04, O.scale.set(1, 1, 0.55), O.position.set(0, 0.135, 0.36), n.add(n0, Z, i0, u0, z0, e0, o0, m0, _0, G0, F0, d0, O, $0, J0, g0), w.attach("head", [0, 0.19, 0.17], [u0, z0, e0, o0, m0, _0, G0, F0, d0]), w.attach("jaw", [0, 0.15, 0.28], [O], "head"), w.attach("tail", [0, 0.16, -0.255], [$0, J0, g0]);
  } else if (e.kind === "gnoll") {
    const D = k("hound_dark", () => new r.MeshStandardMaterial({
      color: new r.Color(e.color).multiplyScalar(0.68),
      roughness: 0.85
    })), t0 = k("hound_collar", () => new r.MeshStandardMaterial({
      color: 4138519,
      roughness: 0.88
    })), r0 = k("hound_stud", () => new r.MeshStandardMaterial({
      color: 9741240,
      metalness: 0.72,
      roughness: 0.35
    })), n0 = k("beast_tooth", () => new r.MeshStandardMaterial({
      color: 16315363,
      roughness: 0.32
    })), Z = k("hound_nose", () => new r.MeshStandardMaterial({
      color: 1841431,
      roughness: 0.45
    })), i0 = k("hound_eye", () => new r.MeshStandardMaterial({
      color: 16096779,
      emissive: 14251782,
      emissiveIntensity: 1.15,
      roughness: 0.18
    })), u0 = new r.Mesh(new m(0.175, 10, 8), i);
    u0.scale.set(0.86, 0.96, 1.25), u0.position.set(0, 0.39, 0.14);
    const z0 = new r.Mesh(new I(0.11, 0.135, 0.24, 8), i);
    z0.rotation.x = Math.PI / 2 + 0.12, z0.position.set(0, 0.36, -0.05);
    const e0 = new r.Mesh(new m(0.145, 10, 8), i);
    e0.scale.set(0.88, 0.92, 1.18), e0.position.set(0, 0.37, -0.2);
    for (let O = 0; O < 4; O++) {
      const N = new r.Mesh(new G(0.045 - O * 5e-3, 0.12 - O * 0.012, 5), D);
      N.position.set(0, 0.54 - O * 0.028, 0.24 - O * 0.12), N.rotation.x = -0.55 - O * 0.08, n.add(N);
    }
    const o0 = new r.Mesh(new I(0.095, 0.125, 0.22, 8), i);
    o0.rotation.x = 0.58, o0.position.set(0, 0.47, 0.29);
    const m0 = new r.Mesh(new _(0.11, 0.024, 6, 12), t0);
    m0.rotation.x = Math.PI / 2 - 0.58, m0.position.set(0, 0.47, 0.29), n.add(m0);
    const _0 = [o0, m0], G0 = [];
    w.attach("forelegs", [0, 0.38, 0.19], []);
    for (let O = 0; O < 5; O++) {
      const N = O / 5 * Math.PI * 2, c0 = new r.Mesh(new G(0.014, 0.032, 4), r0);
      c0.position.set(Math.cos(N) * 0.125, 0.47 + Math.sin(N) * 0.06, 0.29 + Math.sin(N) * 0.09), c0.rotation.z = -N + Math.PI / 2, n.add(c0), _0.push(c0);
    }
    const F0 = new r.Mesh(new m(0.12, 10, 8), i);
    F0.scale.set(0.92, 0.88, 1.12), F0.position.set(0, 0.55, 0.39);
    const d0 = new r.Mesh(new y(0.11, 0.085, 0.19), i);
    d0.position.set(0, 0.525, 0.53), d0.rotation.x = 0.08;
    const q0 = new r.Mesh(new y(0.088, 0.042, 0.16), D);
    q0.position.set(0, 0.455, 0.515), q0.rotation.x = 0.26;
    const K0 = new r.Mesh(new y(0.05, 0.04, 0.04), Z);
    K0.position.set(0, 0.54, 0.625);
    for (const O of [-1, 1]) {
      const N = new r.Mesh(new G(0.014, 0.052, 4), n0);
      N.rotation.x = Math.PI, N.position.set(O * 0.036, 0.475, 0.585);
      const c0 = new r.Mesh(new G(0.011, 0.038, 4), n0);
      c0.position.set(O * 0.028, 0.472, 0.56), n.add(N, c0), _0.push(N), G0.push(c0);
    }
    for (const O of [-1, 1]) {
      const N = new r.Mesh(new G(0.048, 0.16, 5), D);
      N.position.set(O * 0.082, 0.66, 0.35), N.rotation.set(-0.35, 0, -O * 0.28);
      const c0 = new r.Mesh(new G(0.026, 0.1, 4), l);
      c0.position.set(O * 0.082, 0.65, 0.37), c0.rotation.set(-0.3, 0, -O * 0.28), n.add(N, c0), _0.push(N, c0);
    }
    const $0 = new r.Mesh(new m(0.024, 6, 6), i0);
    $0.position.set(-0.062, 0.58, 0.47);
    const J0 = $0.clone();
    J0.position.x = 0.062;
    for (const O of [-1, 1]) {
      const N = [], c0 = n.children.length;
      N.push(...q(i, [O * 0.1, 0.38, 0.19], [O * 0.125, 0.21, 0.18], 0.062, 0.037)), N.push(B(D, [O * 0.125, 0.21, 0.18], [O * 0.125, 0.04, 0.235], 0.034, 0.025)), n.add(...q(i, [O * 0.095, 0.38, -0.2], [O * 0.135, 0.22, -0.16], 0.078, 0.042)), n.add(...q(D, [O * 0.135, 0.22, -0.16], [O * 0.135, 0.13, -0.28], 0.036, 0.027)), n.add(B(D, [O * 0.135, 0.13, -0.28], [O * 0.135, 0.03, -0.23], 0.027, 0.025));
      for (const a0 of [0.255, -0.205]) {
        const I0 = [d(new m(0.036, 10, 8), D, [O * 0.13, 0.024, a0], void 0, [0.95, 0.65, 1.45])];
        for (let P0 = -1; P0 < 2; P0++) I0.push(d(new G(8e-3, 0.028, 4), Z, [O * 0.13 + P0 * 0.018, 0.016, a0 + 0.055], [Math.PI / 2, 0, 0]));
        a0 > 0 ? N.push(...I0) : n.add(...I0);
      }
      w.attach(O < 0 ? "legBL" : "legBR", [O * 0.095, 0.38, -0.2], n.children.slice(c0)), w.attach(O < 0 ? "legFL" : "legFR", [O * 0.1, 0.38, 0.19], N, "forelegs"), n.add(...N);
    }
    const g0 = [[0, 0.41, -0.33], [0, 0.42, -0.45], [0, 0.49, -0.55], [0, 0.6, -0.59]];
    n.add(...q(i, g0[0], g0[1], 0.036, 0.031), ...q(D, g0[1], g0[2], 0.031, 0.026), B(D, g0[2], g0[3], 0.026, 4e-3)), n.add(u0, z0, e0, o0, F0, d0, q0, K0, $0, J0), _0.push(F0, d0, K0, $0, J0), w.attach("head", [0, 0.42, 0.22], _0), w.attach("jaw", [0, 0.48, 0.44], [q0, ...G0], "head");
  } else {
    const D = new r.Mesh(new r.DodecahedronGeometry(0.3, 1), i);
    D.scale.set(1.1, 0.85, 1.1), D.position.set(0, 0.28, 0);
    const t0 = new r.Mesh(new r.OctahedronGeometry(0.14, 0), l);
    t0.position.set(0, 0.32, 0.12), n.add(D, t0);
  }
  n.scale.setScalar(e.scale);
  const h = new r.Box3().setFromObject(n).max.y, M = e.isBoss ? 1.45 : Math.min(1.05, Math.max(0.55, (Number.isFinite(h) ? h : 1) + 0.18));
  t.userData.overheadY = M;
  const u = /* @__PURE__ */ new Set(["spark_automaton", "arcane_ward", "burning_fist", "evil_eye", "vaelor", "swarm", "bat", "shard_caller", "hollow"]);
  t.userData.gait = u.has(e.kind) ? "hover" : "waddle";
  const f = new r.Mesh(
    new r.PlaneGeometry(0.62, 0.08),
    new r.MeshBasicMaterial({ color: 1118486, side: r.DoubleSide })
  );
  f.position.set(0, M, 0);
  const p = new r.Mesh(
    new r.PlaneGeometry(0.58, 0.055),
    new r.MeshBasicMaterial({ color: Kn(e).color, side: r.DoubleSide })
  );
  if (p.position.set(0, 0, 4e-3), f.add(p), e.isBoss) {
    const D = new r.MeshBasicMaterial({ color: 16436245, side: r.DoubleSide }), t0 = new r.CircleGeometry(0.075, 4);
    for (const r0 of [-1, 1]) {
      const n0 = new r.Mesh(t0, D);
      n0.position.set(r0 * 0.345, 0, 6e-3), f.add(n0);
    }
  }
  t.add(f);
  let g, v, b, S;
  if (e.isBoss) {
    const D = new r.Color(e.accentColor || "#f59e0b");
    v = new r.Mesh(
      new r.IcosahedronGeometry(0.62 * e.scale, 1),
      new r.MeshBasicMaterial({ color: D.clone().lerp(new r.Color(16777215), 0.35), wireframe: !0, transparent: !0, opacity: 0.55, depthWrite: !1 })
    ), v.position.y = 0.55 * e.scale, v.visible = !1, t.add(v), b = new r.Group();
    const t0 = new r.OctahedronGeometry(0.085, 0), r0 = new r.MeshBasicMaterial({ color: D });
    for (let Z = 0; Z < 4; Z++) {
      const i0 = new r.Mesh(t0, r0), u0 = Z % 2 * Math.PI + (Z > 1 ? Math.PI / 2 : 0);
      i0.position.set(Math.cos(u0) * 0.62 * e.scale, Z > 1 ? 0.12 : 0, Math.sin(u0) * 0.62 * e.scale), i0.scale.set(0.7, 1.7, 0.7), i0.visible = !1, b.add(i0);
    }
    b.position.y = 0.72 * e.scale, t.add(b), S = Ut(e.kind, D.getHex(), e.scale), t.add(S), g = new r.Mesh(
      new r.RingGeometry(2.15, 2.45, 32),
      new r.MeshBasicMaterial({
        color: 3800852,
        side: r.DoubleSide,
        transparent: !0,
        opacity: 0.7,
        depthWrite: !1
      })
    ), g.rotation.x = -Math.PI / 2, g.position.y = 0.06, g.visible = !1, t.add(g);
    const n0 = be("boss", new r.Color(e.accentColor || "#facc15"), 0.68, 0.6);
    n0.rotation.x = -Math.PI / 2, n0.position.y = 0.042, t.add(n0);
  }
  let T;
  e.isElite && !e.isBoss && (T = be("elite", new r.Color(e.accentColor || "#facc15"), 0.48, 0.8), T.rotation.x = -Math.PI / 2, T.position.y = 0.05, t.add(T));
  const x = be("status", 16347926, 0.4, 0.78);
  x.rotation.x = -Math.PI / 2, x.position.y = 0.62, x.visible = !1, t.add(x);
  const P = new r.Sprite(
    new r.SpriteMaterial({ map: jn(), transparent: !0, opacity: 0.88, depthTest: !1, toneMapped: !1 })
  );
  P.position.set(0.22, e.isBoss ? 1.5 : M, 0), P.scale.set(0.38, 0.38, 1), P.visible = e.aiState === "sleeping", t.add(P);
  const A = new r.Sprite(
    new r.SpriteMaterial({ map: Hn("alert"), transparent: !0, opacity: 0.95, depthTest: !1, toneMapped: !1 })
  );
  A.position.set(0, e.isBoss ? 1.8 : M + 0.27, 0), A.scale.set(0.42, 0.42, 1), A.visible = !1, t.add(A);
  const C = new r.Sprite(
    new r.SpriteMaterial({ transparent: !0, opacity: 0.95, depthTest: !1, toneMapped: !1 })
    // map set on first show
  );
  C.position.set(-0.26, e.isBoss ? 1.5 : M, 0), C.scale.set(0.36, 0.36, 1), C.visible = !1, C.renderOrder = 12, t.add(C);
  const F = Math.max(Number.isFinite(h) ? h + 0.09 : M - 0.04, M - 0.06), L = new r.Mesh(
    Nn(),
    new r.MeshBasicMaterial({
      color: 16347926,
      transparent: !0,
      opacity: 0.56,
      side: r.DoubleSide,
      depthWrite: !1,
      blending: r.AdditiveBlending
    })
  );
  L.rotation.x = -Math.PI / 2, L.position.set(0, F, 0), L.renderOrder = 11, L.visible = !1, t.add(L);
  const E = be("ally", Dt, 0.52, 0.95);
  return E.rotation.x = -Math.PI / 2, E.position.y = 0.052, E.visible = !!e.isAlly, t.add(E), w.used && n.add(w.bones[0]), O0(n, [], w), M0(t), {
    root: t,
    body: n,
    shadow: o,
    wardenAura: a,
    stageWard: v,
    stageShards: b,
    aspect: S,
    hpBarBg: f,
    hpBarFill: p,
    telegraphRing: g,
    eliteRing: T,
    allyRing: E,
    statusRing: x,
    sleepSprite: P,
    alertSprite: A,
    intentSprite: C,
    alertTimer: 0,
    alertKind: null,
    windupKind: "none",
    windupOrb: L,
    joints: w.used ? w.joints : void 0,
    hitFlash: 0,
    lunge: { dx: 0, dz: 0, t: 0 },
    baseScale: e.scale,
    kind: e.kind
  };
}
function Ko(e, t) {
  const n = new r.Group(), o = new r.Color(t), a = e.templateId.startsWith("artifact_") || e.templateId === "amulet_of_yendor", s = a || e.level > 0 || e.category === "key", c = new r.MeshStandardMaterial({
    color: o,
    emissive: o,
    emissiveIntensity: a ? 0.45 : s ? 0.16 : 0.06,
    roughness: e.category === "potion" ? 0.22 : 0.42,
    metalness: e.category === "weapon" || e.category === "gold" || e.category === "key" || e.category === "armor" ? 0.65 : 0.12
  });
  if (e.templateId === "amulet_of_yendor") {
    const w = new r.Mesh(new r.OctahedronGeometry(0.22, 0), new r.MeshStandardMaterial({
      color: 16436245,
      emissive: 16096779,
      emissiveIntensity: 1,
      metalness: 0.82,
      roughness: 0.15
    }));
    w.position.y = 0.34;
    const h = new r.Mesh(new _(0.26, 0.03, 8, 18), c);
    return h.position.y = 0.34, n.add(w, h), n;
  }
  const i = rn(e.templateId, c) ?? sn(e.templateId, c) ?? an(e.templateId, c) ?? (a ? nn(e.templateId, c) : null);
  if (i)
    n.add(i);
  else if (e.category === "potion") {
    const w = k("potion_glass", () => new r.MeshStandardMaterial({ color: 12901857, roughness: 0.29, metalness: 0.08 })), h = k("potion_cork", () => new r.MeshStandardMaterial({ color: 9132587, roughness: 0.92 })), M = d($([[0, 0.034], [0.098, 0.034], [0.129, 0.074], [0.136, 0.146], [0.118, 0.205], [0.082, 0.24], [0.05, 0.258]], 16, Math.PI), c), u = d($([[0.05, 0.258], [0.044, 0.302], [0.054, 0.309], [0.054, 0.327], [0.032, 0.33]], 16, Math.PI), w), f = d(new I(0.036, 0.031, 0.056, 6), h, [0, 0.349, 0]);
    n.add(M, u, f);
  } else if (e.category === "scroll") {
    const w = k("scroll_parchment", () => new r.MeshStandardMaterial({ color: 15390904, roughness: 0.9 })), h = k("item_leather", () => new r.MeshStandardMaterial({ color: 4861467, roughness: 0.9 })), M = new r.Mesh(new I(0.062, 0.062, 0.3, 10), w);
    M.rotation.z = Math.PI / 2, M.position.y = 0.12;
    const u = new r.Mesh(new I(0.025, 0.025, 0.36, 6), h);
    u.rotation.z = Math.PI / 2, u.position.y = 0.12;
    const f = new r.Mesh(new I(0.069, 0.069, 0.05, 10), c);
    f.rotation.z = Math.PI / 2, f.position.y = 0.12;
    const p = new r.Mesh(new I(0.032, 0.034, 0.016, 8), c);
    p.rotation.x = Math.PI / 2, p.position.set(0, 0.135, 0.066), n.add(M, u, f, p);
  } else if (e.category === "ring") {
    const w = k("ring_band", () => new r.MeshStandardMaterial({ color: 13938487, roughness: 0.28, metalness: 0.85 })), h = new r.Mesh(new _(0.1, 0.024, 8, 16), w);
    h.rotation.x = Math.PI / 3, h.position.y = 0.15;
    const M = new r.Mesh(new I(0.048, 0.038, 0.032, 6), w);
    M.position.set(0, 0.21, 0.045);
    const u = new r.Mesh(new r.OctahedronGeometry(0.052, 0), c);
    u.position.set(0, 0.235, 0.05), n.add(h, M, u);
  } else if (e.category === "gold")
    for (const [w, h, M, u] of [
      [-0.05, 0.04, 0.03, 0.085],
      [0.06, 0.04, -0.04, 0.082],
      [0.01, 0.075, 0, 0.078],
      [-0.02, 0.11, -0.01, 0.072],
      [0.08, 0.04, 0.06, 0.07]
    ]) {
      const f = new r.Mesh(new I(u, u, 0.032, 10), c);
      f.position.set(w, h, M), n.add(f);
    }
  else if (e.category === "key") {
    const w = new r.Mesh(new _(0.082, 0.024, 6, 12), c);
    w.position.set(-0.09, 0.17, 0);
    const h = new r.Mesh(new I(0.032, 0.032, 0.035, 6), c);
    h.rotation.z = Math.PI / 2, h.position.set(-0.01, 0.17, 0);
    const M = new r.Mesh(new I(0.018, 0.018, 0.24, 6), c);
    M.rotation.z = Math.PI / 2, M.position.set(0.07, 0.17, 0);
    const u = new r.Mesh(new y(0.028, 0.062, 0.024), c);
    u.position.set(0.14, 0.132, 0);
    const f = new r.Mesh(new y(0.028, 0.044, 0.024), c);
    f.position.set(0.09, 0.14, 0), n.add(w, h, M, u, f);
  } else if (e.category === "weapon") {
    const w = We({
      templateId: e.templateId,
      level: e.level,
      isArtifact: a,
      tintHex: o.getHex(),
      scale: 0.72
    });
    w.rotation.z = 0.58, w.position.y = 0.16, n.add(w);
  } else if (e.category === "armor")
    n.add(tn(e.tier ?? 1, c));
  else if (e.category === "fuel") {
    const w = k("fuel_clay", () => new r.MeshStandardMaterial({ color: 8145450, roughness: 0.85 })), h = k("fuel_oil", () => new r.MeshStandardMaterial({ color: 16096779, emissive: 11817737, emissiveIntensity: 0.6, roughness: 0.4 })), M = new r.Mesh(new m(0.11, 10, 8), w);
    M.scale.set(1, 0.9, 1), M.position.y = 0.1;
    const u = new r.Mesh(new I(0.035, 0.05, 0.08, 8), w);
    u.position.y = 0.21;
    const f = new r.Mesh(new I(0.03, 0.03, 0.02, 8), h);
    f.position.y = 0.255, n.add(M, u, f);
  } else if (e.category === "food") {
    const w = k("food_twine", () => new r.MeshStandardMaterial({ color: 14075809, roughness: 0.92 })), h = new r.Mesh(new m(0.125, 8, 6), c);
    h.scale.set(1.28, 0.68, 0.88), h.position.y = 0.1;
    const M = new r.Mesh(new _(0.095, 0.014, 5, 10), w);
    M.rotation.y = Math.PI / 2, M.position.y = 0.1, n.add(h, M);
  } else if (e.category === "wand") {
    const w = k("item_leather", () => new r.MeshStandardMaterial({ color: 4861467, roughness: 0.9 })), h = new r.Mesh(new I(0.018, 0.028, 0.34, 6), w);
    h.rotation.z = 0.65, h.position.y = 0.17;
    const M = new r.Mesh(new _(0.026, 8e-3, 5, 8), k("item_bronze", () => new r.MeshStandardMaterial({ color: 11830844, roughness: 0.38, metalness: 0.72 })));
    M.position.set(-0.08, 0.24, 0), M.rotation.z = 0.65;
    const u = new r.Mesh(new r.OctahedronGeometry(0.054, 0), c);
    u.position.set(-0.11, 0.27, 0), n.add(h, M, u);
  } else {
    const w = new r.Mesh(new r.DodecahedronGeometry(0.13, 0), c);
    w.scale.set(1.1, 0.75, 0.9), w.position.y = 0.12, n.add(w);
  }
  const l = a ? 16436245 : e.level > 0 ? 16096779 : e.category === "key" ? 16638023 : null;
  if (l !== null) {
    const w = new r.Mesh(
      new r.RingGeometry(0.18, 0.215, 20),
      new r.MeshBasicMaterial({
        color: l,
        side: r.DoubleSide,
        transparent: !0,
        opacity: a ? 0.62 : 0.32,
        depthWrite: !1
      })
    );
    w.rotation.x = -Math.PI / 2, w.position.y = 0.025, w.userData.isAura = !0, n.add(w);
  }
  if (a) {
    const w = new r.Mesh(
      new I(0.05, 0.14, 1.65, 8, 1, !0),
      new r.MeshBasicMaterial({
        color: ht(e.templateId)?.color ?? 16707722,
        transparent: !0,
        opacity: ht(e.templateId) ? 0.14 : 0.22,
        side: r.DoubleSide,
        depthWrite: !1
      })
    );
    w.position.y = 0.85, w.userData.isAura = !0, n.add(w);
  }
  return n;
}
let Ee = null;
function Et() {
  if (Ee) return Ee;
  const e = document.createElement("canvas");
  e.width = 64, e.height = 64;
  const t = e.getContext("2d"), n = t.createRadialGradient(32, 32, 4, 32, 32, 30);
  return n.addColorStop(0, "rgba(132, 238, 72, 0.72)"), n.addColorStop(0.45, "rgba(74, 200, 62, 0.42)"), n.addColorStop(0.78, "rgba(34, 130, 48, 0.14)"), n.addColorStop(1, "rgba(20, 80, 30, 0)"), t.fillStyle = n, t.fillRect(0, 0, 64, 64), Ee = new r.CanvasTexture(e), Ee.needsUpdate = !0, Ee;
}
function Jo(e = 0, t = 3, n = !1) {
  const o = new r.Group(), a = Et();
  for (let s = 0; s < 3; s++) {
    const c = e * 1.37 + s * 2.1, i = Math.sin(c) * 0.34, l = Math.cos(c * 1.3) * 0.34, w = 0.32 + s * 0.14 + Math.sin(c * 0.7) * 0.06, h = 1.05 + s % 2 * 0.28 + Math.abs(Math.cos(c)) * 0.18, M = new r.SpriteMaterial({
      map: a,
      color: n ? 16743034 : 16777215,
      transparent: !0,
      opacity: Math.min(0.62, 0.12 + t * 0.075),
      depthWrite: !1
    }), u = new r.Sprite(M);
    u.position.set(i, w, l), u.scale.set(h, h, 1), u.userData.puffBaseY = w, u.userData.puffBaseScale = h, u.userData.puffPhase = e + s * 1.9, o.add(u);
  }
  return o.userData.poisonSwirl = e, o;
}
function Qo(e = 0, t = 3) {
  const n = new r.Group(), o = Et();
  for (let a = 0; a < 3; a++) {
    const s = e * 1.61 + a * 2.1, c = Math.sin(s) * 0.32, i = Math.cos(s * 1.2) * 0.32, l = 0.42 + a * 0.18 + Math.sin(s * 0.8) * 0.06, w = 1.15 + a % 2 * 0.25 + Math.abs(Math.cos(s)) * 0.15, h = new r.SpriteMaterial({
      map: o,
      color: 14870768,
      transparent: !0,
      opacity: Math.min(0.58, 0.2 + t * 0.12),
      depthWrite: !1
    }), M = new r.Sprite(h);
    M.position.set(c, l, i), M.scale.set(w, w, 1), M.userData.puffBaseY = l, M.userData.puffBaseScale = w, M.userData.puffPhase = e + a * 1.7, n.add(M);
  }
  return n.userData.poisonSwirl = e, n;
}
const _t = /* @__PURE__ */ new Map();
let $e = null;
function ea(e = 0, t = !1) {
  if (!$e) {
    const s = new r.BoxGeometry(1, 0.05, 1), c = [];
    for (let l = 0; l < 4; l++) {
      let w = 0, h = 0;
      const M = l * 1.57 + 0.4;
      for (let u = 1; u <= 3; u++) {
        const f = M + (u % 2 ? 0.35 : -0.35), p = w + Math.cos(f) * 0.16, g = h + Math.sin(f) * 0.16, v = -Math.sin(f) * 0.012, b = Math.cos(f) * 0.012;
        c.push(w - v, 0, h - b, p + v, 0, g + b, w + v, 0, h + b, w - v, 0, h - b, p - v, 0, g - b, p + v, 0, g + b), w = p, h = g;
      }
    }
    const i = new r.BufferGeometry();
    i.setAttribute("position", new r.Float32BufferAttribute(c, 3)), i.computeVertexNormals(), s.userData.shared = i.userData.shared = !0, $e = { slab: s, cracks: i };
  }
  const n = (s, c) => {
    let i = _t.get(s);
    return i || (i = c(), i.userData.shared = !0, _t.set(s, i)), i;
  }, o = new r.Group(), a = new r.Mesh($e.slab, n("slab", () => new r.MeshStandardMaterial({
    color: 9421800,
    emissive: 1787232,
    emissiveIntensity: 0.4,
    roughness: 0.18,
    metalness: 0.05,
    transparent: !0,
    opacity: 0.78
  })));
  if (a.position.y = -0.02, a.receiveShadow = !0, o.add(a), t) {
    const s = new r.Mesh($e.cracks, n("cracks", () => new r.MeshBasicMaterial({ color: 16317951, transparent: !0, opacity: 0.85, side: r.DoubleSide, depthWrite: !1 })));
    s.position.y = 0.012, s.rotation.y = e % 7 * 0.9, o.add(s);
  }
  return o;
}
function ta(e = 0, t = 10) {
  const n = new r.Group(), o = new r.MeshStandardMaterial({
    color: 1841431,
    emissive: 2696484,
    emissiveIntensity: 0.22,
    roughness: 0.1,
    metalness: 0.45,
    transparent: !0,
    opacity: Math.min(0.86, 0.42 + t * 0.05),
    depthWrite: !1
  }), a = 0.36 + Math.abs(Math.sin(e * 1.37)) * 0.08, s = new r.CircleGeometry(a, 12);
  s.rotateX(-Math.PI / 2);
  const c = new r.Mesh(s, o);
  c.position.y = 0.024, n.add(c);
  for (let i = 0; i < 2; i++) {
    const l = e * 2.3 + i * 2.5, w = 0.14 + i * 0.04, h = new r.CircleGeometry(w, 9);
    h.rotateX(-Math.PI / 2);
    const M = new r.Mesh(h, o);
    M.position.set(Math.cos(l) * 0.24, 0.025 + i * 1e-3, Math.sin(l) * 0.24), n.add(M);
  }
  return n;
}
function na(e = 0, t = 8) {
  const n = new r.Group(), o = new r.Mesh(
    new r.CylinderGeometry(0.035, 0.045, 0.34, 6),
    new r.MeshStandardMaterial({ color: 6044193, roughness: 0.9 })
  );
  o.rotation.z = 0.65, o.rotation.y = e * 1.1, o.position.y = 0.07, n.add(o);
  const a = new r.Mesh(
    new r.SphereGeometry(0.09, 8, 6),
    new r.MeshBasicMaterial({ color: t <= 2 ? 16347926 : 16707722 })
  );
  return a.position.set(0.08, 0.14, 0), n.add(a), n;
}
function oa(e = !1) {
  const t = new r.Group(), n = (a, s, c) => {
    const i = new r.Mesh(a, s);
    return i.position.y = c, t.add(i), i;
  }, o = e ? 0.1 : 0.22;
  return n(new r.CylinderGeometry(0.13, 0.1, 0.03, 18), new r.MeshStandardMaterial({ color: 9080726, roughness: 0.45, metalness: 0.7 }), 0.02), n(new r.CylinderGeometry(0.055, 0.068, o, 14), new r.MeshStandardMaterial({ color: 15984324, roughness: 0.6, emissive: 7031324, emissiveIntensity: 0.35 }), 0.03 + o / 2), n(new r.ConeGeometry(0.026, 0.1, 10), new r.MeshBasicMaterial({ color: 16767370 }), o + 0.1), t;
}
function aa(e) {
  const t = new r.Group(), n = new r.MeshBasicMaterial({ color: 12104959, transparent: !0, opacity: 0.75, depthWrite: !1, side: r.DoubleSide, fog: !1 }), o = (a, s = 0, c = 0, i = 0) => {
    const l = new r.Mesh(a, n);
    l.rotation.set(-Math.PI / 2, 0, i), l.position.set(s, 0, c), t.add(l);
  };
  if (o(new r.RingGeometry(0.36, 0.385, 40)), e === "way") for (let a = 0; a < 4; a++) o(new r.CircleGeometry(0.1, 3), Math.cos(a * Math.PI / 2) * 0.2, Math.sin(a * Math.PI / 2) * 0.2, -a * Math.PI / 2);
  else e === "cache" ? o(new r.RingGeometry(0.16, 0.2, 4), 0, 0, Math.PI / 4) : o(new r.RingGeometry(0.17, 0.24, 24, 1, 0.5, Math.PI * 1.25));
  return t;
}
let oe = null;
function sa() {
  if (oe) return oe;
  const e = 128, t = new Uint8Array(e * e * 4);
  for (let n = 0; n < e; n++) for (let o = 0; o < e; o++) {
    const a = (o / e - 0.5) * 2, s = n / e, c = Math.hypot(a / 0.2, (s - 0.83) / 0.1), i = s < 0.72 ? 0.2 + 0.16 * Math.sin(Math.min(1, s / 0.72) * Math.PI * 0.85) : 0.1, l = Math.max(Math.abs(a) / i, s > 0.72 ? 1 + (s - 0.72) * 14 : 0), w = Math.min(c, l), h = Math.max(0, Math.min(1, (1.35 - w) / 0.6)) * Math.min(1, s / 0.22);
    t.set([7, 6, 13, Math.round(255 * h)], (n * e + o) * 4);
  }
  return oe = new r.DataTexture(t, e, e, r.RGBAFormat), oe.colorSpace = r.SRGBColorSpace, oe.magFilter = oe.minFilter = r.LinearFilter, oe.userData.shared = !0, oe.needsUpdate = !0, oe;
}
const St = {
  sewers: { riser: 4937310, tread: 7108480, worn: 8884890, frame: 4147793, trim: 5079642, trimMetal: 0, rough: 0.8 },
  prison: { riser: 5133920, tread: 7173762, worn: 9147552, frame: 3949388, trim: 5923440, trimMetal: 0.55, rough: 0.86 },
  caves: { riser: 5064278, tread: 6972022, worn: 8748178, frame: 4011845, trim: 8150960, trimMetal: 0.1, rough: 0.9 },
  metropolis: { riser: 8022613, tread: 10259056, worn: 12035466, frame: 6115650, trim: 13214282, trimMetal: 0.6, rough: 0.7 },
  halls: { riser: 4862006, tread: 6768205, worn: 8413290, frame: 3810602, trim: 14208440, trimMetal: 0, rough: 0.88 }
};
function ra(e) {
  e.traverse((t) => {
    const n = t.material;
    if (!n || !n.emissive || n.emissiveIntensity <= 0 || n.emissive.getHex() === 0) return;
    const o = n.clone();
    o.userData.shared = !1, o.emissive = new r.Color(14427686), o.color = new r.Color(8330525), n.userData.shared || n.dispose(), t.material = o;
  });
}
const Wt = { inner: 0.44, steps: 6, run: 0.88 / 6, drop: 0.075, pit: -0.72 };
function ia(e) {
  const { inner: t, run: n, drop: o, steps: a } = Wt;
  return e >= t ? 0 : -(Math.min(a - 1, Math.max(0, Math.floor((t - e) / n))) + 1) * o;
}
function ca(e, t = "sewers") {
  const n = St[t] ?? St.sewers, o = new r.Group(), a = `stairs:${t}`, s = (L, E, D, t0 = 0) => k(`${a}:${L}`, () => new r.MeshStandardMaterial({ color: E, roughness: D, metalness: t0 })), c = s("riser", n.riser, n.rough), i = s("tread", n.tread, n.rough - 0.04), l = s("worn", n.worn, n.rough - 0.16), w = s("frame", n.frame, n.rough + 0.04), h = s("trim", n.trim, 0.5, n.trimMetal), M = new r.MeshStandardMaterial({
    color: e ? 3718648 : 16498468,
    emissive: e ? 165063 : 11817737,
    emissiveIntensity: 0.65,
    roughness: 0.4
  }), u = (L, E, D, t0, r0, n0 = !1) => {
    const Z = new r.Mesh(L, E);
    return Z.position.set(D, t0, r0), Z.castShadow = n0, Z.receiveShadow = !0, o.add(Z), Z;
  };
  if (e) {
    const { inner: L, run: E, drop: D, steps: t0, pit: r0 } = Wt, n0 = 0.5, Z = n0 - L, i0 = L * 2;
    for (const e0 of [-1, 1]) u(new y(Z, -r0, 1), w, e0 * (n0 - Z / 2), r0 / 2, 0);
    for (const e0 of [-1, 1]) u(new y(i0, -r0, Z), w, 0, r0 / 2, e0 * (n0 - Z / 2));
    for (let e0 = 0; e0 < t0; e0++) {
      const o0 = -(e0 + 1) * D, m0 = L - E * (e0 + 0.5);
      u(new y(i0, o0 - r0, E), c, 0, (o0 + r0) / 2, m0), u(new y(i0 * 0.56, 0.02, E + 6e-3), l, 0, o0 - 8e-3, m0 + 3e-3);
      for (const G0 of [-1, 1]) u(new y(i0 * 0.22, 0.024, E + 6e-3), i, G0 * i0 * 0.39, o0 - 0.01, m0 + 3e-3);
      const _0 = u(new I(0.012, 0.012, i0 * 0.98, 8), i, 0, o0 - 0.012, m0 + E / 2);
      _0.rotation.z = Math.PI / 2;
    }
    const u0 = -t0 * D, z0 = u(new y(i0 - 0.04, u0 - r0, 0.01), new r.MeshBasicMaterial({ color: 197638 }), 0, (u0 + r0) / 2, -L + 6e-3);
    z0.receiveShadow = !1;
    for (const e0 of [-1, 1]) u(new y(Z + 0.01, 0.012, 1), h, e0 * (n0 - Z / 2), 6e-3, 0);
    for (const e0 of [-1, 1]) u(new y(i0, 0.012, Z + 0.01), h, 0, 6e-3, e0 * (n0 - Z / 2));
    if (u(new y(i0 - 0.06, 0.03, 0.012), M, 0, -0.05, -L + 8e-3), t === "sewers" || t === "caves") {
      const e0 = s("moss", t === "sewers" ? 4156230 : 5982835, 0.95);
      for (const o0 of [-1, 1])
        u(new m(0.05, 10, 6), e0, o0 * (L - 0.03), -2 * D + 8e-3, L - E * 1.5).scale.set(1.2, 0.4, 1.4);
    } else if (t === "halls") {
      const e0 = s("runner", 8330525, 0.95);
      for (let o0 = 0; o0 < t0; o0++) u(new y(i0 * 0.4, 6e-3, E - 0.012), e0, 0, -(o0 + 1) * D + 5e-3, L - E * (o0 + 0.5));
    } else if (t === "prison")
      for (const e0 of [-1, 1]) u(new I(0.018, 0.022, 0.1, 6), h, e0 * (n0 - Z / 2), 0.05, -0.47, !0);
    return O0(o), o;
  }
  const f = 5, p = 0.13, g = 0.62, v = (L) => e ? 0.24 - L * 0.045 : 0.07 + L * 0.065, b = (L) => e ? 0.2 - L * p : 0.3 - L * p;
  for (let L = 0; L < f; L++) {
    const E = v(L), D = b(L), t0 = Math.sin(L * 2.7 + (e ? 1 : 0)) * 6e-3;
    u(new y(g, Math.max(0.02, E - 0.025), p), c, 0, (E - 0.025) / 2, D), u(new y(g * 0.56, 0.024, p + 0.012), l, t0, E - 0.014, D + 6e-3);
    for (const n0 of [-1, 1]) u(new y(g * 0.22, 0.03, p + 0.012), i, n0 * g * 0.39, E - 0.011, D + 6e-3);
    const r0 = u(new I(0.014, 0.014, g * 0.98, 8), i, 0, E - 0.016, D + p / 2 + 8e-3);
    r0.rotation.z = Math.PI / 2;
  }
  const S = b(0), T = b(f - 1), x = v(0), P = v(f - 1), A = Math.hypot(S - T, x - P) + p, C = Math.atan2(P - x, S - T);
  for (const L of [-1, 1]) {
    const E = L * (g / 2 + 0.05), D = u(new y(0.09, 0.12, A), w, E, (x + P) / 2 + 0.02, (S + T) / 2, !0);
    D.rotation.x = C;
    const t0 = u(new y(0.1, 0.02, A), i, E, (x + P) / 2 + 0.085, (S + T) / 2);
    t0.rotation.x = C;
    const r0 = Math.min(x, P);
    u(new y(0.1, r0 + 0.04, 0.1), w, E, (r0 + 0.04) / 2, e ? T - 0.04 : S + 0.04);
  }
  const F = v(f - 1) + 0.065;
  u(new y(g + 0.2, F, 0.2), c, 0, F / 2, -0.36, !0), u(new y(g + 0.22, 0.02, 0.21), h, 0, F + 8e-3, -0.36);
  for (const L of [-1, 1])
    u(new y(0.12, 0.62, 0.14), w, L * 0.4, F + 0.31, -0.4, !0), u(new y(0.15, 0.04, 0.16), h, L * 0.4, F + 0.62, -0.4);
  if (u(new y(0.94, 0.12, 0.17), w, 0, F + 0.69, -0.4, !0), u(new y(0.5, 0.035, 0.05), M, 0, F + 0.69, -0.31), t === "sewers" || t === "caves") {
    const L = s("moss", t === "sewers" ? 4156230 : 5982835, 0.95);
    for (const E of [-1, 1])
      u(new m(0.06, 10, 6), L, E * (g / 2 + 0.07), 0.02, e ? 0.3 : 0.36).scale.set(1.4, 0.45, 1.1);
  } else if (t === "halls") {
    const L = u(new y(g * 0.4, 6e-3, A), s("runner", 8330525, 0.95), 0, (x + P) / 2 + 6e-3, (S + T) / 2);
    L.rotation.x = C;
  } else if (t === "prison")
    for (const L of [-1, 1]) u(new I(0.018, 0.022, 0.3, 6), h, L * (g / 2 + 0.05), 0.33, e ? 0.4 : 0.33, !0);
  return O0(o), o;
}
function da(e, t = !1) {
  const n = new r.Group();
  n.add(he(1));
  const o = e && t, { root: a, lid: s } = Bt({ mouth: o });
  return s.rotation.x = o ? Ct : e ? Ye : 0, n.add(a), n.userData.chestLid = s, M0(n);
}
const Jn = { color: 2282478, emissive: 561586 };
function la() {
  const e = new r.Group();
  e.add(he(1));
  const t = h0("prop_cast_iron", "metal", 2764600, { metalness: 0.62, roughness: 0.56 }), n = h0("prop_rim_iron", "metal", 4674921, { metalness: 0.72, roughness: 0.42 }), o = new r.MeshStandardMaterial({
    ...Jn,
    emissiveIntensity: 0.78,
    roughness: 0.18
  }), a = new r.Mesh(new m(0.32, 12, 10), t);
  a.scale.set(1, 0.82, 1), a.position.y = 0.27, a.castShadow = !0;
  const s = new r.Mesh(new I(0.27, 0.24, 0.12, 12), t);
  s.position.y = 0.45;
  const c = new r.Mesh(new _(0.275, 0.032, 7, 14), n);
  c.rotation.x = Math.PI / 2, c.position.y = 0.5;
  for (let M = 0; M < 3; M++) {
    const u = M / 3 * Math.PI * 2, f = new r.Mesh(new I(0.045, 0.03, 0.12, 6), t);
    f.position.set(Math.cos(u) * 0.2, 0.06, Math.sin(u) * 0.2), e.add(f);
  }
  for (const M of [-1, 1]) {
    const u = new r.Mesh(new _(0.065, 0.016, 6, 10), n);
    u.position.set(M * 0.33, 0.34, 0), u.rotation.y = Math.PI / 2, e.add(u);
  }
  const i = new r.Mesh(new r.CircleGeometry(0.245, 12), o);
  i.rotation.x = -Math.PI / 2, i.position.y = 0.485;
  const l = new r.Mesh(new m(0.045, 6, 6), o);
  l.position.set(0.08, 0.5, 0.04);
  const w = new r.Mesh(new m(0.03, 6, 6), o);
  w.position.set(-0.09, 0.495, -0.05);
  const h = new r.Group();
  return h.name = "potLiquid", h.add(i, l, w), e.add(a, s, c, h), M0(e);
}
function ha() {
  const e = new r.Group(), t = k("prop_wood_mid", () => new r.MeshStandardMaterial({ color: 8145444, roughness: 0.88 })), n = k("prop_wood_dark", () => new r.MeshStandardMaterial({ color: 5123349, roughness: 0.92 })), o = k("prop_rim_iron", () => new r.MeshStandardMaterial({ color: 4674921, metalness: 0.68, roughness: 0.4 }));
  for (const s of [-0.36, 0.36]) {
    const c = new r.Mesh(new y(0.11, 0.92, 0.11), n);
    c.position.set(s, 0.46, -0.04), e.add(c);
  }
  for (let s = 0; s < 3; s++) {
    const c = new r.Mesh(new y(0.92, 0.19, 0.1), s % 2 === 0 ? t : n);
    c.position.set(0, 0.18 + s * 0.27, 0.04 + (s - 1) * 0.02), c.rotation.z = (s - 1) * 0.07, c.castShadow = !0, e.add(c);
  }
  const a = new r.Mesh(new y(0.12, 0.94, 0.12), n);
  a.rotation.z = 0.54, a.position.set(0, 0.47, 0.09);
  for (const [s, c] of [[-0.24, 0.22], [0, 0.47], [0.24, 0.72]]) {
    const i = new r.Mesh(new I(0.028, 0.028, 0.05, 6), o);
    i.rotation.x = Math.PI / 2, i.position.set(s, c, 0.14), e.add(i);
  }
  return e.add(a), M0(e);
}
function wa() {
  const e = new r.Group(), t = h0("prop_wood_oak", "wood", 6044193, { roughness: 0.85 }), n = h0("prop_wood_trim_dark", "wood", 4335124, { roughness: 0.9 }), o = new r.Mesh(new y(0.84, 1.08, 0.08), n);
  o.position.set(0, 0.54, -0.16);
  const a = new r.Mesh(new y(0.92, 0.09, 0.44), n);
  a.position.set(0, 1.08, 0);
  const s = new r.Mesh(new y(0.9, 0.1, 0.42), n);
  s.position.set(0, 0.05, 0), e.add(o, a, s);
  for (const i of [-0.41, 0.41]) {
    const l = new r.Mesh(new y(0.07, 1.04, 0.38), t);
    l.position.set(i, 0.54, 0), l.castShadow = !0, e.add(l);
  }
  for (const i of [0.36, 0.72]) {
    const l = new r.Mesh(new y(0.78, 0.05, 0.34), t);
    l.position.set(0, i, 0.01), e.add(l);
  }
  const c = [10033947, 1982639, 1467700, 9584654, 7020968, 8138002];
  for (let i = 0; i < 3; i++) {
    const l = 0.1 + i * 0.31;
    for (let w = 0; w < 6; w++) {
      const h = 0.2 + (w * 7 + i * 3) % 4 * 0.022, M = 0.095 + (w + i) % 2 * 0.018, u = new r.Mesh(
        new y(M, h, 0.22),
        k(`book_${(w + i * 2) % c.length}`, () => new r.MeshStandardMaterial({
          color: c[(w + i * 2) % c.length],
          roughness: 0.76
        }))
      );
      u.position.set(-0.29 + w * 0.118, l + h * 0.5, 0.04), w === 5 && i === 1 && (u.rotation.z = -0.18), e.add(u);
    }
  }
  return M0(e);
}
function ua() {
  const e = new r.Group(), t = h0("prop_iron_bars", "metal", 5397870, { metalness: 0.8, roughness: 0.38 });
  for (let s = -1; s <= 1; s++) {
    const c = new r.Mesh(new I(0.036, 0.038, 1.16, 8), t);
    c.position.set(s * 0.26, 0.58, 0);
    const i = new r.Mesh(new y(0.09, 0.07, 0.09), t);
    i.position.set(s * 0.26, 0.52, 0), e.add(c, i);
  }
  const n = new r.Mesh(new y(0.9, 0.08, 0.1), t);
  n.position.y = 1.04;
  const o = n.clone();
  o.position.y = 0.52;
  const a = n.clone();
  return a.position.y = 0.06, e.add(n, o, a), M0(e);
}
function Ma(e = !1) {
  const t = new r.Group(), n = k("prop_stone_dark", () => new r.MeshStandardMaterial({ color: 4674921, roughness: 0.88 })), o = new r.MeshStandardMaterial({
    color: e ? 12119295 : 3718648,
    emissive: e ? 5622015 : 165063,
    emissiveIntensity: e ? 2.1 : 0.88,
    roughness: 0.16,
    metalness: 0.22
  }), a = new r.Mesh(new r.DodecahedronGeometry(0.24, 0), n);
  a.scale.set(1.2, 0.45, 1.1), a.position.y = 0.08;
  const s = new r.Mesh(new r.OctahedronGeometry(0.22, 0), o);
  s.scale.set(0.7, 1.85, 0.7), s.position.set(0, 0.42, 0);
  const c = new r.Mesh(new r.OctahedronGeometry(0.15, 0), o);
  c.scale.set(0.68, 1.4, 0.68), c.position.set(-0.17, 0.26, 0.09), c.rotation.z = 0.36;
  const i = c.clone();
  return i.position.set(0.17, 0.24, -0.08), i.rotation.z = -0.34, t.add(a, s, c, i), M0(t);
}
function fa() {
  const e = new r.Group();
  e.add(he(1.15));
  const t = h0("prop_statue_stone", "stone", 9082275, { roughness: 0.86 }), n = h0("prop_stone_dark_warm", "stone", 5594989, { roughness: 0.92 }), o = new r.Mesh(new y(0.7, 0.12, 0.7), n);
  o.position.y = 0.06;
  const a = new r.Mesh(new y(0.56, 0.18, 0.56), t);
  a.position.y = 0.21;
  const s = new r.Mesh(new y(0.62, 0.06, 0.62), n);
  s.position.y = 0.33;
  const c = new r.Mesh(new I(0.15, 0.24, 0.48, 8), t);
  c.position.y = 0.6, c.castShadow = !0;
  const i = new r.Mesh(new y(0.4, 0.12, 0.22), t);
  i.position.y = 0.83;
  const l = new r.Mesh(new G(0.15, 0.24, 7), t);
  l.position.set(0, 1, -0.01);
  const w = new r.Mesh(new m(0.085, 8, 6), n);
  w.position.set(0, 0.96, 0.04);
  const h = new r.Mesh(new y(0.065, 0.46, 0.03), n);
  h.position.set(0, 0.58, 0.18);
  const M = new r.Mesh(new y(0.22, 0.04, 0.045), n);
  M.position.set(0, 0.81, 0.18);
  const u = new r.Mesh(new r.OctahedronGeometry(0.035, 0), t);
  return u.position.set(0, 0.89, 0.18), e.add(o, a, s, c, i, l, w, h, M, u), M0(e);
}
function pa(e) {
  const t = new r.Group(), n = new r.Mesh(
    new I(0.28, 0.34, 0.28, 8),
    new r.MeshStandardMaterial({ color: 3359061, metalness: 0.6, roughness: 0.4 })
  );
  n.position.y = 0.14;
  const o = new r.Mesh(
    new r.OctahedronGeometry(0.28, 0),
    new r.MeshStandardMaterial({
      color: e ? 16436245 : 4674921,
      emissive: e ? 16096779 : 988970,
      emissiveIntensity: e ? 1.5 : 0.15,
      metalness: 0.4,
      roughness: 0.2
    })
  );
  if (o.scale.set(0.85, 1.5, 0.85), o.position.y = 0.68, t.add(n, o), e) {
    const a = new r.Mesh(
      new _(0.36, 0.03, 6, 16),
      new r.MeshBasicMaterial({ color: 16638023 })
    );
    a.rotation.x = Math.PI / 2, a.position.y = 0.68, t.add(a);
  }
  return M0(t);
}
function ma(e = 16707722) {
  const t = new r.RingGeometry(0.24, 0.56, 14, 1, -Math.PI * 0.45, Math.PI * 0.9), n = new r.MeshBasicMaterial({
    color: e,
    side: r.DoubleSide,
    transparent: !0,
    opacity: 0.9,
    depthWrite: !1
  }), o = new r.Mesh(t, n);
  return o.rotation.x = -Math.PI / 2, o;
}
function ga(e, t) {
  if (e === "spring") return Qn(t);
  const n = new r.Group();
  n.add(he(1.15));
  const o = k("prop_shrine_stone", () => new r.MeshStandardMaterial({ color: 6449267, roughness: 0.86 })), a = k("prop_shrine_dark", () => new r.MeshStandardMaterial({ color: 3488066, roughness: 0.9 })), s = new r.Mesh(new I(0.42, 0.46, 0.09, 8), a);
  s.position.y = 0.045;
  const c = new r.Mesh(new I(0.34, 0.38, 0.08, 8), o);
  c.position.y = 0.13;
  const i = new r.Mesh(new y(0.44, 0.34, 0.36), o);
  i.position.y = 0.34, i.castShadow = !0;
  for (const M of [-0.21, 0.21])
    for (const u of [-0.17, 0.17]) {
      const f = new r.Mesh(new I(0.036, 0.042, 0.36, 6), a);
      f.position.set(M, 0.34, u), n.add(f);
    }
  const l = new r.Mesh(new y(0.56, 0.07, 0.48), a);
  l.position.y = 0.54;
  const w = new r.Mesh(new y(0.48, 0.04, 0.4), o);
  w.position.y = 0.59, n.add(s, c, i, l, w);
  const h = e === "blood" ? 15680580 : e === "greed" ? 16436245 : 11032055;
  if (!t) {
    const M = new r.Mesh(
      new r.OctahedronGeometry(0.145, 0),
      new r.MeshStandardMaterial({
        color: h,
        emissive: h,
        emissiveIntensity: 1.05,
        roughness: 0.2,
        metalness: 0.3
      })
    );
    M.position.y = 0.84, M.userData.bob = 1;
    const u = new r.Mesh(
      new r.RingGeometry(0.39, 0.44, 20),
      new r.MeshBasicMaterial({ color: h, side: r.DoubleSide, transparent: !0, opacity: 0.42, depthWrite: !1 })
    );
    u.rotation.x = -Math.PI / 2, u.position.y = 0.03, n.add(M, u);
  }
  return M0(n);
}
function Qn(e) {
  const t = new r.Group();
  t.add(he(1.1));
  const n = k("spring_stone", () => new r.MeshStandardMaterial({ color: 7041664, roughness: 0.85 })), o = k("spring_dark", () => new r.MeshStandardMaterial({ color: 4146256, roughness: 0.92 })), a = new r.Mesh(new I(0.44, 0.48, 0.1, 14), o);
  a.position.y = 0.05;
  const s = new r.Mesh(new _(0.36, 0.07, 8, 20), n);
  s.rotation.x = Math.PI / 2, s.position.y = 0.26;
  const c = new r.Mesh(new I(0.36, 0.3, 0.2, 14), n);
  c.position.y = 0.17, c.castShadow = !0;
  const i = new r.Mesh(new y(0.12, 0.42, 0.1), o);
  i.position.set(0, 0.43, -0.3), t.add(a, c, s, i);
  const l = new r.Mesh(
    new r.CircleGeometry(0.31, 20),
    new r.MeshStandardMaterial({
      color: e ? 2764600 : 3718648,
      emissive: e ? 0 : 947344,
      emissiveIntensity: e ? 0 : 0.6,
      roughness: 0.08,
      metalness: 0.2,
      transparent: !0,
      opacity: e ? 0.5 : 0.85
    })
  );
  if (l.rotation.x = -Math.PI / 2, l.position.y = 0.29, l.renderOrder = 1, t.add(l), !e) {
    const w = new r.Mesh(
      new r.RingGeometry(0.44, 0.5, 24),
      new r.MeshBasicMaterial({ color: 8246268, side: r.DoubleSide, transparent: !0, opacity: 0.35, depthWrite: !1 })
    );
    w.rotation.x = -Math.PI / 2, w.position.y = 0.03, t.add(w);
  }
  return M0(t);
}
function ya(e, t, n) {
  const o = new r.Group(), a = k("sconce_iron", () => new r.MeshStandardMaterial({ color: 3093047, metalness: 0.7, roughness: 0.45 })), s = new r.Mesh(new y(0.16, 0.26, 0.04), a);
  s.position.set(0, 0.95, 0);
  const c = new r.Mesh(new I(0.018, 0.018, 0.2, 6), a);
  c.rotation.x = Math.PI / 2, c.position.set(0, 0.92, 0.1);
  const i = new r.Mesh(new I(0.09, 0.05, 0.08, 10), a);
  if (i.position.set(0, 0.97, 0.2), o.add(s, c, i), e) {
    const w = new r.Mesh(
      new G(0.06, 0.2, 8),
      new r.MeshBasicMaterial({ color: 16757575, transparent: !0, opacity: 0.92, depthWrite: !1 })
    );
    w.position.set(0, 1.1, 0.2), w.userData.flicker = 1;
    const h = new r.Mesh(new m(0.045, 8, 6), new r.MeshBasicMaterial({ color: 16773560 }));
    h.position.set(0, 1.04, 0.2), o.add(w, h);
  } else {
    const w = k("sconce_char", () => new r.MeshStandardMaterial({ color: 1841431, roughness: 1 }));
    for (let h = 0; h < 3; h++) {
      const M = new r.Mesh(new I(0.014, 0.014, 0.12, 5), w);
      M.position.set(-0.03 + h * 0.03, 1.02, 0.2), M.rotation.z = (h - 1) * 0.5, o.add(M);
    }
  }
  o.rotation.y = Math.atan2(t, n), o.position.set(t * 0.5, 0, n * 0.5);
  const l = new r.Group();
  return l.add(o), M0(l);
}
function va(e, t, n, o) {
  const a = new r.Group(), s = e.form === "relief", c = s ? k("relief_limestone", () => new r.MeshStandardMaterial({ color: 13678735, roughness: 0.9 })) : k("plaque_bronze", () => new r.MeshStandardMaterial({ color: 12093772, roughness: 0.55, metalness: 0.35 })), i = k("inscription_patina", () => new r.MeshStandardMaterial({ color: 2573377, roughness: 0.85 })), l = t ? k("inscription_faded", () => new r.MeshStandardMaterial({ color: 14001510, emissive: 5125404 })) : k("inscription_gold", () => new r.MeshBasicMaterial({ color: 16768905 }));
  if (s) {
    a.add(d(new y(0.76, 0.53, 0.08), c, [0, 0.405, 0.04])), a.add(d(new I(0.38, 0.38, 0.078, 24), c, [0, 0.67, 0.04], [Math.PI / 2, 0, 0])), a.add(d(new I(0.3, 0.3, 0.025, 24), i, [0, 0.66, 0.08], [Math.PI / 2, 0, 0])), a.add(d(new y(0.6, 0.42, 0.022), i, [0, 0.45, 0.08])), a.add(d(new y(0.86, 0.094, 0.16), c, [0, 0.18, 0.064])), a.add(d(new y(0.13, 0.12, 0.08), c, [0, 0.993, 0.071]));
    for (const h of [-0.35, 0.35]) a.add(d(new y(0.075, 0.48, 0.08), c, [h, 0.45, 0.07]));
  } else {
    a.add(d(new y(0.87, 0.73, 0.09), c, [0, 0.59, 0.035])), a.add(d(new y(0.79, 0.65, 0.029), i, [0, 0.59, 0.08]));
    for (const h of [-0.34, 0.34])
      for (const M of [0.32, 0.86]) a.add(d(new m(0.036, 8, 6), c, [h, M, 0.094]));
    for (const [h, M, u] of [[0.25, 0.9, -0.65], [0.24, 0.81, 0.4], [0.21, 0.72, -0.85], [-0.25, 0.28, -0.5]])
      a.add(d(new y(0.034, 0.15, 0.018), i, [h, M, 0.098], [0, 0, u]));
  }
  const w = (h, M, u, f, p = 0.043) => {
    a.add(d(
      new r.BoxGeometry(Math.hypot(u - h, f - M) + 0.016, p, 0.019),
      l,
      [(h + u) / 2, (M + f) / 2, 0.109],
      [0, 0, Math.atan2(f - M, u - h)]
    ));
  };
  switch (e.sigil) {
    case "wick":
      a.add(d(new _(0.215, 0.023), l, [0, 0.65, 0.11])), a.add(d(new m(0.082, 12, 8), l, [0, 0.61, 0.11], void 0, [1, 1, 0.3])), a.add(d(new G(0.081, 0.166, 10), l, [0, 0.707, 0.11], void 0, [1, 1, 0.3]));
      break;
    case "gaol":
      a.add(d(new _(0.098, 0.028), l, [-0.113, 0.74, 0.11])), w(-0.055, 0.67, 0.18, 0.45, 0.056);
      for (const h of [0, 0.079]) w(0.17 - h, 0.46 + h, 0.24 - h, 0.53 + h);
      a.add(d(new _(0.063, 0.017, 6, 12, Math.PI), l, [-0.155, 0.49, 0.11])), a.add(d(new _(0.063, 0.017, 6, 12, Math.PI), l, [-0.029, 0.49, 0.11], [0, 0, Math.PI]));
      break;
    case "court":
      for (const h of [-1, 1])
        w(0, 0.748, 0.12 * h, 0.84), w(0.12 * h, 0.84, 0.18 * h, 0.716);
      w(-0.187, 0.716, 0.187, 0.716), a.add(d(new y(0.225, 0.11, 0.026), l, [-0.036, 0.49, 0.11]));
      for (let h = 0; h < 4; h++) w(-0.13 + h * 0.063, 0.5, -0.13 + h * 0.063, h === 1 || h === 2 ? 0.64 : 0.6);
      w(0.06, 0.46, 0.15, 0.56);
      break;
    case "nine":
      for (let h = -3; h <= 3; h++) w(h * 0.065, 0.49, h * 0.065, 0.78, 0.03);
      w(-0.21, 0.45, 0.21, 0.83);
      break;
    case "choir":
      a.add(d(new _(0.207, 0.027, 8, 28, 5.15), l, [0, 0.635, 0.11], [0, 0, 2.14])), a.add(d(new m(0.047, 8, 6), l, [0, 0.635, 0.11]));
      break;
    case "deep": {
      const h = Array.from({ length: 32 }, (M, u) => {
        const f = 0.218 - u * 6e-3;
        return new r.Vector3(f * Math.sin(u * 0.32), 0.635 + f * Math.cos(u * 0.32), 0.11);
      });
      a.add(d(new r.TubeGeometry(new r.CatmullRomCurve3(h), 40, 0.023, 6), l));
      break;
    }
  }
  return w(-0.21, 0.36, 0.21, 0.36, 0.023), w(-0.13, 0.31, 0.13, 0.31, 0.018), O0(a), a.rotation.y = Math.atan2(n, o), a.position.set(n * 0.5, 0, o * 0.5), M0(new r.Group().add(a));
}
function Ia(e, t, n, o) {
  const a = new r.Group(), s = k("way_stone", () => new r.MeshStandardMaterial({ color: 7037529, roughness: 0.92 })), c = k("way_dark", () => new r.MeshStandardMaterial({ color: 854794, roughness: 1 }));
  a.add(d(new y(0.62, 0.9, 0.06), s, [0, 0.62, 0.02])), a.add(d(new y(0.44, 0.62, 0.02), c, [0, 0.6, 0.055])), a.add(d(new I(0.22, 0.22, 0.06, 18, 1, !1, 0, Math.PI), s, [0, 0.92, 0.02], [Math.PI / 2, 0, Math.PI / 2]));
  const i = (w, h = 0.85) => new r.MeshBasicMaterial({ color: w, transparent: !0, opacity: t ? h * 0.2 : h, depthWrite: !1 });
  switch (e) {
    case "oil_seep": {
      const w = k("way_oil", () => new r.MeshStandardMaterial({ color: 1182725, roughness: 0.08, metalness: 0.3 }));
      a.add(d(new y(0.05, 0.5, 0.02), w, [0.04, 0.55, 0.07])), a.add(d(new I(0.22, 0.24, 0.015, 18), w, [0.04, 0.012, 0.22], void 0, [1, 1, t ? 0.4 : 1]));
      break;
    }
    case "whisper_crack": {
      a.add(d(new y(0.025, 0.56, 0.02), i(9684477), [0, 0.62, 0.07], [0, 0, 0.18])), a.add(d(new y(0.02, 0.22, 0.02), i(9684477, 0.6), [0.07, 0.42, 0.07], [0, 0, -0.5]));
      break;
    }
    case "blood_niche": {
      const w = k("way_iron", () => new r.MeshStandardMaterial({ color: 3877414, metalness: 0.6, roughness: 0.5 }));
      a.add(d(new I(0.13, 0.08, 0.07, 14), s, [0, 0.42, 0.14])), a.add(d(new I(0.11, 0.11, 0.01, 14), i(8330525, 0.95), [0, 0.455, 0.14])), a.add(d(new y(0.04, 0.34, 0.012), w, [0, 0.74, 0.08], [0, 0, 0.12]));
      break;
    }
    case "hungry_mouth": {
      a.add(d(new m(0.2, 14, 10), s, [0, 0.66, 0.06], void 0, [1, 1.15, 0.45])), a.add(d(new m(0.035, 8, 6), c, [-0.07, 0.74, 0.14]), d(new m(0.035, 8, 6), c, [0.07, 0.74, 0.14])), a.add(d(new m(0.09, 12, 8), c, [0, 0.56, 0.12], void 0, [1.1, 0.75, 0.5])), t || a.add(d(new m(0.03, 8, 6), i(16498468, 0.7), [0, 0.56, 0.15]));
      break;
    }
    case "drowned_offering": {
      if (a.add(d(new y(0.4, 0.2, 0.12), s, [0, 0.26, 0.11])), a.add(d(new y(0.34, 0.02, 0.1), i(947344, 0.7), [0, 0.365, 0.11])), !t) {
        const w = k("way_gold", () => new r.MeshStandardMaterial({ color: 13936428, metalness: 0.9, roughness: 0.3 }));
        for (let h = 0; h < 4; h++) a.add(d(new I(0.03, 0.03, 8e-3, 10), w, [-0.1 + h * 0.065, 0.352, 0.1 + h % 2 * 0.02], [0.3 * h, 0, 0.2]));
      }
      break;
    }
  }
  a.rotation.y = Math.atan2(n, o), a.position.set(n * 0.5, 0, o * 0.5);
  const l = new r.Group();
  return l.add(a), M0(l);
}
function Pa(e) {
  const t = new r.Group();
  t.add(he(0.82));
  const n = k(`barrel_wood_a_${e}`, () => new r.MeshStandardMaterial({
    color: e === "explosive" ? 8140313 : 6372898,
    roughness: 0.86
  })), o = k(`barrel_wood_b_${e}`, () => new r.MeshStandardMaterial({
    color: e === "explosive" ? 6629906 : 5124121,
    roughness: 0.9
  })), a = k("barrel_iron", () => new r.MeshStandardMaterial({
    color: 3883602,
    metalness: 0.72,
    roughness: 0.42
  })), s = new r.MeshStandardMaterial({
    color: e === "explosive" ? 14427686 : 14251782,
    emissive: e === "explosive" ? 8330525 : 7877903,
    emissiveIntensity: 0.28,
    roughness: 0.55
  }), c = new r.Mesh(new I(0.21, 0.21, 0.46, 12), o);
  c.position.y = 0.25, c.castShadow = !0, c.receiveShadow = !0, t.add(c);
  const i = 12, l = new y(0.115, 0.52, 0.045);
  for (let M = 0; M < i; M++) {
    const u = M / i * Math.PI * 2, f = new r.Mesh(l, M % 2 === 0 ? n : o);
    f.position.set(Math.cos(u) * 0.215, 0.26, Math.sin(u) * 0.215), f.rotation.y = -u + Math.PI / 2, f.castShadow = !0, t.add(f);
  }
  const w = new r.Mesh(new _(0.222, 0.022, 6, 16), n);
  w.rotation.x = Math.PI / 2, w.position.y = 0.51, t.add(w);
  for (const [M, u] of [[0.11, 0.238], [0.41, 0.242]]) {
    const f = new r.Mesh(new _(u, 0.02, 6, 16), a);
    f.rotation.x = Math.PI / 2, f.position.y = M, t.add(f);
  }
  const h = new r.Mesh(new I(0.244, 0.244, 0.065, 14, 1, !0), s);
  return h.position.y = 0.26, t.add(h), M0(t);
}
function Ot(e) {
  const t = new r.Group(), n = k("sluice_brass", () => new r.MeshStandardMaterial({ color: 16760670, metalness: 0.48, roughness: 0.38, emissive: 7025162, emissiveIntensity: 0.45 })), o = k(e ? "sluice_spent" : "sluice_lit", () => new r.MeshStandardMaterial({ color: e ? 4286050 : 8388595, emissive: e ? 1059367 : 1231056, emissiveIntensity: 0.95 }));
  t.add(d(new _(0.28, 0.042, 8, 24), n));
  for (let a = 0; a < 3; a++) t.add(d(new y(0.55, 0.046, 0.045), n, [0, 0, 0], [0, 0, a * Math.PI / 3]));
  return t.add(d(new I(0.095, 0.095, 0.12, 6), o, [0, 0, 0], [Math.PI / 2, 0, 0])), t.add(d(new _(0.28, 0.016, 6, 24), o, [0, 0, 0.04])), O0(t), t;
}
function xa(e) {
  const t = new r.Group(), n = k("sluice_iron", () => new r.MeshStandardMaterial({ color: 4546922, metalness: 0.6, roughness: 0.48 }));
  t.add(d(new I(0.24, 0.31, 0.12, 8), n, [0, 0.06, 0])), t.add(d(new I(0.1, 0.14, 0.22, 10), n, [0, 0.2, 0]));
  const o = Ot(e);
  return o.position.y = e ? 0.32 : 0.46, o.rotation.set(-Math.PI / 2, 0, e ? Math.PI / 6 : 0), t.add(d(new I(0.05, 0.05, o.position.y - 0.26, 8), n, [0, (o.position.y + 0.26) / 2, 0])), t.add(o), O0(t), M0(t);
}
function _a(e) {
  const t = new r.Group(), n = k("prop_stone_dark_smooth", () => new r.MeshStandardMaterial({ color: 4674921, roughness: 0.85 })), o = k("barrel_iron_light", () => new r.MeshStandardMaterial({ color: 6583435, metalness: 0.72, roughness: 0.38 })), a = new r.Mesh(new y(0.4, 0.1, 0.34), n);
  a.position.y = 0.05;
  const s = new r.Mesh(new y(0.22, 0.12, 0.16), o);
  s.position.y = 0.12;
  const c = new r.Mesh(new I(0.028, 0.032, 0.44, 6), o);
  c.position.set(e ? 0.09 : -0.09, 0.28, 0), c.rotation.z = e ? -0.45 : 0.45;
  const i = new r.Mesh(
    new m(0.072, 8, 8),
    new r.MeshStandardMaterial({
      color: e ? 2278750 : 15680580,
      emissive: e ? 1483594 : 14427686,
      emissiveIntensity: 0.65,
      roughness: 0.3
    })
  );
  return i.position.set(e ? 0.19 : -0.19, 0.46, 0), t.add(a, s, c, i), M0(t);
}
function Sa() {
  const e = new r.Group(), t = k("plate_frame", () => new r.MeshStandardMaterial({ color: 4146772, roughness: 0.85 })), n = k(
    "plate_brass",
    () => new r.MeshStandardMaterial({ color: 13934615, emissive: 8736014, emissiveIntensity: 0.24, roughness: 0.45, metalness: 0.58 })
  ), o = k("barrel_iron_light", () => new r.MeshStandardMaterial({ color: 6583435, metalness: 0.72, roughness: 0.38 })), a = k(
    "plate_rune",
    () => new r.MeshStandardMaterial({ color: 16639626, emissive: 16096779, emissiveIntensity: 0.7, roughness: 0.3 })
  ), s = new r.Mesh(new y(0.78, 0.04, 0.78), t);
  s.position.y = 0.02, s.receiveShadow = !0, e.add(s);
  for (const i of [-1, 1])
    for (const l of [-1, 1]) {
      const w = new r.Mesh(new y(0.29, 0.05, 0.29), n);
      w.position.set(i * 0.158, 0.045, l * 0.158), w.receiveShadow = !0;
      const h = new r.Mesh(new m(0.022, 8, 6), o);
      h.position.set(i * 0.34, 0.042, l * 0.34), e.add(w, h);
    }
  const c = new r.Mesh(new I(0.07, 0.08, 0.03, 16), a);
  return c.position.y = 0.07, e.add(c), O0(e), e;
}
function ba() {
  const e = new r.Group(), t = k("prop_push_stone", () => new r.MeshStandardMaterial({ color: 6583435, roughness: 0.82, metalness: 0.15 })), n = k("prop_push_trim", () => new r.MeshStandardMaterial({ color: 4674921, roughness: 0.88 })), o = k("barrel_iron_light", () => new r.MeshStandardMaterial({ color: 6583435, metalness: 0.72, roughness: 0.38 })), a = k("prop_push_scuff", () => new r.MeshBasicMaterial({ color: 0, transparent: !0, opacity: 0.28, depthWrite: !1 })), s = k(
    "prop_push_rune",
    () => new r.MeshStandardMaterial({ color: 3718648, emissive: 165063, emissiveIntensity: 0.6, roughness: 0.2 })
  ), c = new r.Mesh(new y(0.74, 0.6, 0.74), t);
  c.position.y = 0.38, c.castShadow = !0, c.receiveShadow = !0;
  const i = new r.Mesh(new y(0.78, 0.08, 0.78), n);
  i.position.y = 0.7, i.castShadow = !0;
  const l = new r.Mesh(new y(0.78, 0.08, 0.78), n);
  l.position.y = 0.04, e.add(c, i, l);
  const w = new r.Mesh(new y(0.76, 0.05, 0.76), n);
  w.position.y = 0.4, e.add(w);
  for (let M = 0; M < 4; M++) {
    const u = M * Math.PI / 2, f = new r.Mesh(new _(0.06, 0.012, 6, 16), o);
    f.position.set(Math.sin(u) * 0.385, 0.28, Math.cos(u) * 0.385), f.rotation.y = u;
    const p = new r.Mesh(new y(0.05, 0.04, 0.03), o);
    p.position.set(Math.sin(u) * 0.375, 0.34, Math.cos(u) * 0.375), p.rotation.y = u, e.add(f, p);
  }
  for (const M of [-0.22, 0.22]) {
    const u = new r.Mesh(new r.PlaneGeometry(0.05, 0.1), a);
    u.rotation.x = -Math.PI / 2, u.position.set(M, 0.012, 0.44), e.add(u);
  }
  const h = new r.Mesh(new r.OctahedronGeometry(0.14, 0), s);
  return h.scale.set(1.2, 0.35, 1.2), h.position.y = 0.75, e.add(h), O0(e), M0(e);
}
function ka() {
  const e = new r.Group(), t = k("bridge_plank", () => new r.MeshStandardMaterial({ color: 9062940, roughness: 0.9 })), n = k("bridge_beam", () => new r.MeshStandardMaterial({ color: 4860434, roughness: 0.92 })), o = k("bridge_rope", () => new r.MeshStandardMaterial({ color: 11570519, roughness: 0.95 }));
  for (const a of [-1, 1]) {
    const s = new r.Mesh(new y(0.08, 0.07, 1.02), n);
    s.position.set(a * 0.4, 0.03, 0), s.castShadow = !0;
    const c = new r.Mesh(new I(0.03, 0.035, 0.26, 8), n);
    c.position.set(a * 0.42, 0.15, 0.46);
    const i = c.clone();
    i.position.z = -0.46;
    const l = new r.Mesh(new I(9e-3, 9e-3, 0.92, 6), o);
    l.rotation.x = Math.PI / 2, l.position.set(a * 0.42, 0.24, 0), e.add(s, c, i, l);
  }
  for (let a = 0; a < 6; a++) {
    const s = -0.42 + a * 0.168, c = new r.Mesh(new y(0.86, 0.04, 0.14), a === 3 ? n : t);
    c.position.set(Math.sin(a * 2.1) * 0.02, 0.08, s), c.rotation.y = Math.sin(a * 1.7) * 0.04, a === 3 && (c.position.y = 0.06, c.rotation.z = 0.12), c.receiveShadow = !0, e.add(c);
  }
  return O0(e), e;
}
function Ta(e = !1) {
  const t = new r.Group(), n = new r.MeshStandardMaterial({ color: 9741240, metalness: 0.8, roughness: 0.3 });
  for (let a = -2; a <= 2; a++) {
    const s = new r.Mesh(new I(0.035, 0.035, 1.15, 6), n);
    s.position.set(a * 0.18, 0.58, 0), t.add(s);
  }
  const o = new r.Mesh(new y(0.92, 0.1, 0.08), n);
  if (o.position.set(0, 0.6, 0), t.add(o), e) {
    const a = Ot(!1);
    a.position.y = 0.64, t.add(a);
  }
  return O0(t), M0(t);
}
function Ga() {
  const e = new r.Group(), t = new r.MeshStandardMaterial({ color: 3359061, metalness: 0.65, roughness: 0.45 }), n = new r.MeshStandardMaterial({
    color: 16639626,
    emissive: 16096779,
    emissiveIntensity: 1.8,
    roughness: 0.25
  }), o = new r.MeshStandardMaterial({
    color: 16498468,
    emissive: 14251782,
    emissiveIntensity: 0.9,
    transparent: !0,
    opacity: 0.26,
    roughness: 0.15,
    metalness: 0.1,
    depthWrite: !1
  }), a = new y(0.11, 1.12, 0.14), s = new y(0.13, 0.05, 0.16);
  for (const M of [-0.43, 0.43]) {
    const u = new r.Mesh(a, t);
    u.position.set(M, 0.56, 0), e.add(u);
    for (const f of [0.22, 0.92]) {
      const p = new r.Mesh(s, n);
      p.position.set(M, f, 0), e.add(p);
    }
  }
  const c = new r.Mesh(new y(0.98, 0.09, 0.16), t);
  c.position.set(0, 1.1, 0), e.add(c);
  const i = new r.Mesh(new y(0.82, 1.04, 0.04), o);
  i.position.set(0, 0.55, 0), e.add(i);
  const l = new r.Mesh(new _(0.21, 0.018, 8, 28), n);
  l.position.set(0, 0.58, 0), e.add(l);
  const w = new r.Mesh(new r.OctahedronGeometry(0.075, 0), n);
  w.position.set(0, 0.58, 0), e.add(w);
  const h = new r.Mesh(new y(0.76, 0.018, 0.02), n);
  return h.position.set(0, 0.58, 0), e.add(h), e;
}
export {
  ta as $,
  An as A,
  y as B,
  ma as C,
  vo as D,
  xo as E,
  ia as F,
  uo as G,
  ca as H,
  ra as I,
  la as J,
  ha as K,
  wa as L,
  dt as M,
  ua as N,
  Ma as O,
  pa as P,
  xa as Q,
  _a as R,
  I as S,
  Sa as T,
  ba as U,
  Ga as V,
  Ta as W,
  ka as X,
  Jo as Y,
  Qo as Z,
  ea as _,
  _o as a,
  oa as a0,
  na as a1,
  aa as a2,
  da as a3,
  po as a4,
  ga as a5,
  Pa as a6,
  Ko as a7,
  ya as a8,
  va as a9,
  Vo as aA,
  Ho as aB,
  Do as aC,
  Fn as aD,
  qo as aE,
  Ro as aF,
  No as aG,
  To as aH,
  Ct as aI,
  Bo as aJ,
  zo as aK,
  ao as aL,
  so as aM,
  ro as aN,
  io as aO,
  oo as aP,
  lo as aQ,
  co as aR,
  Ia as aa,
  Yo as ab,
  Zo as ac,
  Kn as ad,
  Co as ae,
  Eo as af,
  $o as ag,
  Jn as ah,
  In as ai,
  mo as aj,
  Io as ak,
  Uo as al,
  Po as am,
  fo as an,
  Mo as ao,
  yo as ap,
  So as aq,
  bo as ar,
  ko as as,
  Go as at,
  Fo as au,
  jo as av,
  It as aw,
  Lo as ax,
  Wo as ay,
  Oo as az,
  h0 as b,
  fa as c,
  O0 as d,
  m as e,
  M0 as f,
  _ as g,
  B as h,
  Re as i,
  ke as j,
  he as k,
  $ as l,
  qt as m,
  G as n,
  sa as o,
  d as p,
  Xo as q,
  ge as r,
  k as s,
  wo as t,
  be as u,
  Ao as v,
  Hn as w,
  Tn as x,
  ho as y,
  go as z
};
