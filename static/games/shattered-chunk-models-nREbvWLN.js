var sn = Object.defineProperty;
var rn = (e, t, n) => t in e ? sn(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var Te = (e, t, n) => rn(e, typeof t != "symbol" ? t + "" : t, n);
import { dX as xt, fH as bt, fI as cn } from "./shattered-chunk-gameNightEntry-BdjR7EFX.js";
import * as r from "./shattered-three.js";
import { BufferGeometry as dn, BufferAttribute as Vt, Vector3 as O0, BoxGeometry as ln } from "./shattered-three.js";
const yt = () => ({ pitch: 0, roll: 0, yaw: 0, lift: 0, forward: 0, wide: 1, tall: 1 }), Ut = (e) => 1 - (1 - e) * (1 - e);
function So(e, t, n, o = !1) {
  const a = yt(), s = Ut(Math.max(0.35, Math.min(1, t))), i = o ? 0 : Math.sin(n * (10 + 14 * t)) * 0.012 * (0.4 + t);
  switch (e) {
    case "slam":
      return { ...a, pitch: -0.34 * s, lift: 0.16 * s + i, tall: 1 + 0.1 * s, wide: 1 - 0.04 * s };
    case "swell":
      return { ...a, wide: 1 + 0.2 * s + i, tall: 1 - 0.14 * s + 0.16 * Math.max(0, t - 0.5), pitch: 0.06 * s };
    case "throw":
      return { ...a, yaw: 0.75 * s, roll: -0.14 * s + i, pitch: -0.1 * s };
    case "aim":
      return { ...a, pitch: 0.16 * s, forward: 0.08 * s, wide: 1 - 0.05 * s };
    case "charge":
      return { ...a, pitch: 0.4 * s, forward: -0.18 * s + i * 2, tall: 1 - 0.12 * s, wide: 1 + 0.05 * s };
    case "cast":
      return { ...a, lift: 0.24 * s + (o ? 0 : Math.sin(n * 3) * 0.02), pitch: -0.16 * s, tall: 1 + 0.06 * s };
    case "gaze":
      return { ...a, lift: 0.1 * s, pitch: 0.24 * s, tall: 1 + 0.16 * s, wide: 1 - 0.05 * s };
    case "snuff":
      return { ...a, pitch: 0.3 * s, roll: 0.12 * s, tall: 1 - 0.1 * s };
    case "command":
      return { ...a, tall: 1 + 0.12 * s, roll: 0.1 * s, lift: 0.05 * s };
    case "vent":
      return { ...a, wide: 1 + 0.1 * s + i * 2, tall: 1 - 0.04 * s, pitch: 0.08 * s };
  }
}
const ko = 1.1;
function To(e) {
  const t = Math.max(0, Math.min(1, e)), n = t < 0.55 ? Ut(t / 0.55) : 1, o = t < 0.55 ? 0 : Math.sin((t - 0.55) / 0.45 * Math.PI);
  return { ...yt(), pitch: 0.42 * (1 - n) - 0.1 * o, lift: -0.1 * (1 - n), tall: 0.72 + 0.28 * n + 0.12 * o, wide: 1.12 - 0.12 * n + 0.05 * o };
}
const Go = 0.5;
function Ao(e, t, n) {
  const o = yt(), a = n < 0.25 ? n / 0.25 : 1 - (n - 0.25) / 0.75;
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
function Co(e, t, n) {
  e.rotation.x += t.pitch, e.rotation.z += t.roll, e.rotation.y += t.yaw, e.position.y += t.lift, e.position.x = Math.sin(n) * t.forward, e.position.z = Math.cos(n) * t.forward, e.scale.x *= t.wide, e.scale.z *= t.wide, e.scale.y *= t.tall;
}
function hn(e, t, n) {
  const o = new r.Group();
  o.name = "bossAspect";
  const a = (i, c) => new r.MeshBasicMaterial({ color: i, transparent: !0, opacity: c, depthWrite: !1, blending: r.AdditiveBlending, side: r.DoubleSide }), s = (i, c, l, w) => {
    const h = new r.Mesh(c, l);
    return h.name = i, h.position.y = w * n, h.visible = !1, o.add(h), h;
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
function Ro(e, t, n, o, a) {
  for (const s of e.children) {
    if (s.visible = s.name === "stage" ? n > 1 : s.name === "halo" ? !t.includes("bankrupt") : t.includes(s.name), !s.visible) continue;
    const i = a ? 1 : 1 + Math.sin(o * (s.name === "core_open" ? 7 : 2.4)) * (s.name === "core_open" ? 0.16 : 0.05);
    s.scale.setScalar(i * (s.name === "stage" ? 0.85 + n * 0.15 : 1)), !a && (s.name === "stage" || s.name === "halo") && (s.rotation.y = o * 0.6);
  }
}
function wn(e, t = !1) {
  const n = e[0].index !== null, o = new Set(Object.keys(e[0].attributes)), a = new Set(Object.keys(e[0].morphAttributes)), s = {}, i = {}, c = e[0].morphTargetsRelative, l = new dn();
  let w = 0;
  for (let h = 0; h < e.length; ++h) {
    const f = e[h];
    let u = 0;
    if (n !== (f.index !== null))
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."), null;
    for (const M in f.attributes) {
      if (!o.has(M))
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + '. All geometries must have compatible attributes; make sure "' + M + '" attribute exists among all geometries, or in none of them.'), null;
      s[M] === void 0 && (s[M] = []), s[M].push(f.attributes[M]), u++;
    }
    if (u !== o.size)
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ". Make sure all geometries have the same number of attributes."), null;
    if (c !== f.morphTargetsRelative)
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ". .morphTargetsRelative must be consistent throughout all geometries."), null;
    for (const M in f.morphAttributes) {
      if (!a.has(M))
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ".  .morphAttributes must be consistent throughout all geometries."), null;
      i[M] === void 0 && (i[M] = []), i[M].push(f.morphAttributes[M]);
    }
    if (t) {
      let M;
      if (n)
        M = f.index.count;
      else if (f.attributes.position !== void 0)
        M = f.attributes.position.count;
      else
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ". The geometry must have either an index or a position attribute"), null;
      l.addGroup(w, M, h), w += M;
    }
  }
  if (n) {
    let h = 0;
    const f = [];
    for (let u = 0; u < e.length; ++u) {
      const M = e[u].index;
      for (let p = 0; p < M.count; ++p)
        f.push(M.getX(p) + h);
      h += e[u].attributes.position.count;
    }
    l.setIndex(f);
  }
  for (const h in s) {
    const f = St(s[h]);
    if (!f)
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + h + " attribute."), null;
    l.setAttribute(h, f);
  }
  for (const h in i) {
    const f = i[h][0].length;
    if (f === 0) break;
    l.morphAttributes = l.morphAttributes || {}, l.morphAttributes[h] = [];
    for (let u = 0; u < f; ++u) {
      const M = [];
      for (let y = 0; y < i[h].length; ++y)
        M.push(i[h][y][u]);
      const p = St(M);
      if (!p)
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + h + " morphAttribute."), null;
      l.morphAttributes[h].push(p);
    }
  }
  return l;
}
function St(e) {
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
  const i = new t(s), c = new Vt(i, n, o);
  let l = 0;
  for (let w = 0; w < e.length; ++w) {
    const h = e[w];
    if (h.isInterleavedBufferAttribute) {
      const f = l / n;
      for (let u = 0, M = h.count; u < M; u++)
        for (let p = 0; p < n; p++) {
          const y = h.getComponent(u, p);
          c.setComponent(u + f, p, y);
        }
    } else
      i.set(h.array, l);
    l += h.count * n;
  }
  return a !== void 0 && (c.gpuType = a), c;
}
function $t(e, t = Math.PI / 3) {
  const n = Math.cos(t), o = (1 + 1e-10) * 100, a = [new O0(), new O0(), new O0()], s = new O0(), i = new O0(), c = new O0(), l = new O0();
  function w(y) {
    const v = ~~(y.x * o), b = ~~(y.y * o), k = ~~(y.z * o);
    return `${v},${b},${k}`;
  }
  const h = e.index ? e.toNonIndexed() : e, f = h.attributes.position, u = {};
  for (let y = 0, v = f.count / 3; y < v; y++) {
    const b = 3 * y, k = a[0].fromBufferAttribute(f, b + 0), T = a[1].fromBufferAttribute(f, b + 1), S = a[2].fromBufferAttribute(f, b + 2);
    s.subVectors(S, T), i.subVectors(k, T);
    const P = new O0().crossVectors(s, i).normalize();
    for (let A = 0; A < 3; A++) {
      const R = a[A], H = w(R);
      H in u || (u[H] = []), u[H].push(P);
    }
  }
  const M = new Float32Array(f.count * 3), p = new Vt(M, 3, !1);
  for (let y = 0, v = f.count / 3; y < v; y++) {
    const b = 3 * y, k = a[0].fromBufferAttribute(f, b + 0), T = a[1].fromBufferAttribute(f, b + 1), S = a[2].fromBufferAttribute(f, b + 2);
    s.subVectors(S, T), i.subVectors(k, T), c.crossVectors(s, i).normalize();
    for (let P = 0; P < 3; P++) {
      const A = a[P], R = w(A), H = u[R];
      l.set(0, 0, 0);
      for (let L = 0, W = H.length; L < W; L++) {
        const E = H[L];
        c.dot(E) > n && l.add(E);
      }
      l.normalize(), p.setXYZ(b + P, l.x, l.y, l.z);
    }
  }
  return h.setAttribute("normal", p), h;
}
const Fe = new O0();
function U0(e, t, n, o, a, s) {
  const i = 2 * Math.PI * a / 4, c = Math.max(s - 2 * a, 0), l = Math.PI / 4;
  Fe.copy(t), Fe[o] = 0, Fe.normalize();
  const w = 0.5 * i / (i + c), h = 1 - Fe.angleTo(e) / l;
  return Math.sign(Fe[n]) === 1 ? h * w : c / (i + c) + w + w * (1 - h);
}
class un extends ln {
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
    const i = this.toNonIndexed();
    this.index = null, this.attributes.position = i.attributes.position, this.attributes.normal = i.attributes.normal, this.attributes.uv = i.attributes.uv;
    const c = new O0(), l = new O0(), w = new O0(t, n, o).divideScalar(2).subScalar(s), h = this.attributes.position.array, f = this.attributes.normal.array, u = this.attributes.uv.array, M = h.length / 6, p = new O0(), y = 0.5 / a;
    for (let v = 0, b = 0; v < h.length; v += 3, b += 2)
      switch (c.fromArray(h, v), l.copy(c), l.x -= Math.sign(l.x) * y, l.y -= Math.sign(l.y) * y, l.z -= Math.sign(l.z) * y, l.normalize(), h[v + 0] = w.x * Math.sign(c.x) + l.x * s, h[v + 1] = w.y * Math.sign(c.y) + l.y * s, h[v + 2] = w.z * Math.sign(c.z) + l.z * s, f[v + 0] = l.x, f[v + 1] = l.y, f[v + 2] = l.z, Math.floor(v / M)) {
        case 0:
          p.set(1, 0, 0), u[b + 0] = U0(p, l, "z", "y", s, o), u[b + 1] = 1 - U0(p, l, "y", "z", s, n);
          break;
        case 1:
          p.set(-1, 0, 0), u[b + 0] = 1 - U0(p, l, "z", "y", s, o), u[b + 1] = 1 - U0(p, l, "y", "z", s, n);
          break;
        case 2:
          p.set(0, 1, 0), u[b + 0] = 1 - U0(p, l, "x", "z", s, t), u[b + 1] = U0(p, l, "z", "x", s, o);
          break;
        case 3:
          p.set(0, -1, 0), u[b + 0] = 1 - U0(p, l, "x", "z", s, t), u[b + 1] = 1 - U0(p, l, "z", "x", s, o);
          break;
        case 4:
          p.set(0, 0, 1), u[b + 0] = 1 - U0(p, l, "x", "y", s, t), u[b + 1] = 1 - U0(p, l, "y", "x", s, n);
          break;
        case 5:
          p.set(0, 0, -1), u[b + 0] = U0(p, l, "x", "y", s, t), u[b + 1] = 1 - U0(p, l, "y", "x", s, n);
          break;
      }
  }
}
function vt(e, t) {
  if (e < 6 || e === 6 && t > 0.06) return e;
  const n = t >= 0.2 ? 24 : t >= 0.11 ? 18 : t >= 0.05 ? 14 : 10;
  return Math.max(e, n);
}
class g extends un {
  constructor(t = 1, n = 1, o = 1) {
    const a = Math.min(t, n, o), s = Math.max(5e-4, Math.min(a * 0.24, 0.025));
    super(t, n, o, 1, s);
  }
}
class I extends r.CylinderGeometry {
  constructor(t = 1, n = 1, o = 1, a = 32, s = 1, i = !1, c = 0, l = Math.PI * 2) {
    const w = vt(a, Math.max(t, n));
    super(t, n, o, w, s, i, c, l);
  }
}
class G extends r.ConeGeometry {
  constructor(t = 1, n = 1, o = 32, a = 1, s = !1, i = 0, c = Math.PI * 2) {
    super(t, n, o >= 7 ? vt(o, t) : o, a, s, i, c);
  }
}
class m extends r.SphereGeometry {
  constructor(t = 1, n = 32, o = 16, a = 0, s = Math.PI * 2, i = 0, c = Math.PI) {
    const l = n >= 7 ? vt(n, t) : n, w = n >= 7 ? Math.max(o, Math.round(l * 0.7)) : o;
    super(t, l, w, a, s, i, c);
  }
}
class _ extends r.TorusGeometry {
  constructor(t = 1, n = 0.4, o = 12, a = 48, s = Math.PI * 2) {
    const i = o >= 6 ? Math.max(o, n > 0.025 ? 10 : 8) : o, c = a >= 10 ? Math.max(a, Math.round(t * 120), 20) : a;
    super(t, n, i, c, s);
  }
}
const kt = /* @__PURE__ */ new Map();
function x(e, t) {
  let n = kt.get(e);
  return n || (n = t(), n.userData.shared = !0, kt.set(e, n)), n;
}
function d(e, t, n = [0, 0, 0], o, a) {
  const s = new r.Mesh(e, t);
  return s.position.set(n[0], n[1], n[2]), o && s.rotation.set(o[0], o[1], o[2]), a !== void 0 && (typeof a == "number" ? s.scale.setScalar(a) : s.scale.set(a[0], a[1], a[2])), s;
}
const fn = new r.Vector3(0, 1, 0);
function z(e, t, n, o, a = o, s = 10) {
  const i = new r.Vector3(...t), l = new r.Vector3(...n).clone().sub(i), w = Math.max(1e-4, l.length()), h = new r.Mesh(new I(a, o, w, s), e);
  return h.position.copy(i).addScaledVector(l, 0.5), h.quaternion.setFromUnitVectors(fn, l.normalize()), h;
}
function $(e, t, n, o, a = o) {
  return [z(e, t, n, o, a), d(new m(o, 12, 8), e, t), d(new m(a, 12, 8), e, n)];
}
function q(e, t = 22, n = 0, o = Math.PI * 2) {
  const a = new r.LatheGeometry(e.map(([s, i]) => new r.Vector2(Math.max(1e-4, s), i)), t, n, o);
  return a.computeVertexNormals(), a;
}
function _e(e, t = 7, n = 0.025, o = 28) {
  const a = q(e, o), s = a.attributes.position, i = e[0][1], c = e[e.length - 1][1];
  for (let l = 0; l < s.count; l++) {
    const w = s.getX(l), h = s.getY(l), f = s.getZ(l), u = Math.atan2(f, w), M = 1 - (h - i) / Math.max(1e-4, c - i), p = 1 + Math.sin(u * t) * n * M * M / Math.max(0.05, Math.hypot(w, f));
    s.setX(l, w * p), s.setZ(l, f * p);
  }
  return a.computeVertexNormals(), a;
}
function re(e, t, n, o = t * 1.6, a = 0) {
  const s = t / 2, i = new r.Shape();
  i.moveTo(-s, 0), i.lineTo(s, 0), i.quadraticCurveTo(s + a, (e - o) * 0.5, s, e - o), i.lineTo(a * 0.5, e), i.lineTo(-s, e - o * 0.6), i.quadraticCurveTo(-s + a, (e - o) * 0.5, -s, 0);
  const c = Math.min(n * 0.45, s * 0.6), l = new r.ExtrudeGeometry(i, { depth: Math.max(1e-3, n - c * 2), bevelEnabled: !0, bevelThickness: c, bevelSize: c * 0.8, bevelSegments: 1, curveSegments: 6 });
  return l.translate(0, 0, -(n - c * 2) / 2), l;
}
function R0(e, t, n = t * 0.4) {
  const o = new r.ExtrudeGeometry(e, { depth: Math.max(1e-3, t - n * 2), bevelEnabled: !0, bevelThickness: n, bevelSize: n, bevelSegments: 2, curveSegments: 10 });
  return o.translate(0, 0, -(t - n * 2) / 2), o;
}
function ge(e, t, n) {
  const o = new r.Shape(), a = -e / 2, s = -t / 2;
  return o.moveTo(a + n, s), o.lineTo(a + e - n, s), o.quadraticCurveTo(a + e, s, a + e, s + n), o.lineTo(a + e, s + t - n), o.quadraticCurveTo(a + e, s + t, a + e - n, s + t), o.lineTo(a + n, s + t), o.quadraticCurveTo(a, s + t, a, s + t - n), o.lineTo(a, s + n), o.quadraticCurveTo(a, s, a + n, s), o;
}
function Tt(e, t, n) {
  const o = new r.Shape(), a = t * 4;
  for (let i = 0; i <= a; i++) {
    const c = i / a * Math.PI * 2, l = i % 4 < 2 ? e : e * 0.8;
    i === 0 ? o.moveTo(Math.cos(c) * l, Math.sin(c) * l) : o.lineTo(Math.cos(c) * l, Math.sin(c) * l);
  }
  const s = new r.Path();
  return s.absarc(0, 0, e * 0.3, 0, Math.PI * 2, !0), o.holes.push(s), R0(o, n, n * 0.2);
}
function Ke(e, t, n = 3, o = 0.012) {
  const a = new r.Shape();
  a.moveTo(0, 0), a.quadraticCurveTo(e * 0.45, t * 0.95, e, t * 0.55);
  for (let s = 0; s < n; s++) {
    const i = e * (1 - s / n), c = e * (1 - (s + 1) / n), l = t * (0.55 - 0.65 * ((s + 1) / n));
    a.quadraticCurveTo((i + c) / 2, l * 0.2 + t * 0.05, c, Math.max(-t * 0.1, l));
  }
  return a.lineTo(0, 0), R0(a, o, o * 0.3);
}
function He(e, t, n, o = 0.022, a = 6e-3) {
  const s = new r.Vector3(...t), c = new r.Vector3(...n).clone().sub(s), l = c.length(), w = o * 1.5, h = Math.max(1, Math.round(l / w)), f = new _(o, a, 5, 10), u = new r.Quaternion().setFromUnitVectors(new r.Vector3(1, 0, 0), c.clone().normalize()), M = [];
  for (let p = 0; p < h; p++) {
    const y = new r.Mesh(f, e);
    y.position.copy(s).addScaledVector(c, (p + 0.5) / h), y.quaternion.copy(u), y.rotateX(p % 2 ? Math.PI / 2 : 0), y.scale.set(1.35, 1, 1), M.push(y);
  }
  return M;
}
const Gt = /* @__PURE__ */ new Map();
function Mn(e) {
  if (typeof document > "u") return null;
  const t = 256, n = document.createElement("canvas");
  n.width = n.height = t;
  const o = n.getContext("2d");
  if (!o) return null;
  const a = t / 2, s = t * 0.4;
  o.strokeStyle = "#fff", o.fillStyle = "#fff", o.lineCap = "round", o.shadowColor = "rgba(255,255,255,0.9)", o.shadowBlur = 7;
  const i = (u, M, p, y, v = 1) => {
    o.globalAlpha = v, o.lineWidth = M, o.beginPath(), o.arc(a, a, u, p, y), o.stroke();
  }, c = (u, M, p, y, v = 1) => {
    o.globalAlpha = v, o.lineWidth = y, o.beginPath(), o.moveTo(a + Math.cos(p) * u, a + Math.sin(p) * u), o.lineTo(a + Math.cos(p) * M, a + Math.sin(p) * M), o.stroke();
  }, l = (u, M, p) => {
    o.globalAlpha = 1;
    const y = a + Math.cos(M) * u, v = a + Math.sin(M) * u;
    o.beginPath(), o.moveTo(y + Math.cos(M) * p, v + Math.sin(M) * p), o.lineTo(y + Math.cos(M + Math.PI / 2) * p * 0.6, v + Math.sin(M + Math.PI / 2) * p * 0.6), o.lineTo(y - Math.cos(M) * p, v - Math.sin(M) * p), o.lineTo(y - Math.cos(M + Math.PI / 2) * p * 0.6, v - Math.sin(M + Math.PI / 2) * p * 0.6), o.closePath(), o.fill();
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
    i(s, 3, 0, h), i(s * 0.9, 1.6, 0, h, 0.75), i(s * 0.62, 2, 0, h, 0.85);
    const u = 14;
    for (let M = 0; M < u; M++) {
      const p = M / u * h, y = s * 0.76, v = a + Math.cos(p) * y, b = a + Math.sin(p) * y, k = (M * 7 + 3) % 5;
      o.save(), o.translate(v, b), o.rotate(p + Math.PI / 2), o.globalAlpha = 0.95, o.lineWidth = 2, o.beginPath(), o.moveTo(0, -7), o.lineTo(0, 7), k === 0 && (o.moveTo(0, -7), o.lineTo(5, -2)), k === 1 && (o.moveTo(0, -3), o.lineTo(-5, -7), o.moveTo(0, 1), o.lineTo(5, -3)), k === 2 && (o.moveTo(-5, -4), o.lineTo(5, 4)), k === 3 && (o.moveTo(0, -7), o.lineTo(5, -3), o.lineTo(0, 1)), k === 4 && (o.moveTo(-5, 0), o.lineTo(0, -5), o.lineTo(5, 0)), o.stroke(), o.restore();
    }
    o.globalAlpha = 0.7, o.lineWidth = 1.6, o.beginPath();
    for (let M = 0; M <= 7; M++) {
      const p = M * 3 % 7 / 7 * h - Math.PI / 2, y = a + Math.cos(p) * s * 0.6, v = a + Math.sin(p) * s * 0.6;
      M === 0 ? o.moveTo(y, v) : o.lineTo(y, v);
    }
    o.stroke();
    for (let M = 0; M < 4; M++) l(s + 9, M / 4 * h + Math.PI / 4, 6);
  } else if (e === "status")
    for (let u = 0; u < 3; u++) i(s, 4, u / 3 * h + 0.22, (u + 1) / 3 * h - 0.22);
  else if (e === "ally") {
    i(s, 3.5, 0, h), i(s * 0.84, 1.5, 0, h, 0.45);
    for (let u = 0; u < 4; u++) c(s + 3, s + 13, u / 4 * h + Math.PI / 4, 3);
  } else if (e === "elite") {
    i(s, 3, 0, h), i(s * 0.86, 1.5, 0, h, 0.6);
    for (let u = 0; u < 8; u++) c(s * 0.86, s, u / 8 * h, 2, 0.8);
    for (let u = 0; u < 4; u++) l(s + 8, u / 4 * h, 7);
  } else if (e === "boss") {
    i(s, 3.5, 0, h), i(s * 0.82, 2, 0, h, 0.7);
    for (let u = 0; u < 24; u++) c(s * 0.84, s * (u % 3 === 0 ? 0.98 : 0.92), u / 24 * h, u % 3 === 0 ? 2.5 : 1.5, 0.85);
  } else if (e === "upgrade")
    for (let u = 0; u < 18; u++) i(s, 3, u / 18 * h, u / 18 * h + 0.18, 0.9);
  else
    for (let u = 0; u < 4; u++) {
      const M = u / 4 * h + Math.PI / 4;
      i(s, 4, M - 0.32, M + 0.32);
    }
  const f = new r.CanvasTexture(n);
  return f.colorSpace = r.SRGBColorSpace, f.anisotropy = 4, f;
}
function qt(e) {
  let t = Gt.get(e) ?? null;
  if (!t) {
    try {
      t = Mn(e);
    } catch {
      t = null;
    }
    t && Gt.set(e, t);
  }
  return t;
}
function Bo() {
  return qt("glow");
}
function Re(e, t, n, o = 0.8) {
  const a = qt(e), s = t instanceof r.Color ? t.clone() : new r.Color(t);
  if (!a)
    return new r.Mesh(
      new r.RingGeometry(n * 0.9, n, 24),
      new r.MeshBasicMaterial({ color: s, side: r.DoubleSide, forceSinglePass: !0, transparent: !0, opacity: o, depthWrite: !1 })
    );
  const i = n / 0.4 * 1, c = new r.MeshBasicMaterial({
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
  return new r.Mesh(new r.PlaneGeometry(i, i), c);
}
const At = /* @__PURE__ */ new Map();
function pn(e) {
  if (typeof document > "u") return null;
  const t = 128, n = document.createElement("canvas");
  n.width = n.height = t;
  const o = n.getContext("2d");
  if (!o) return null;
  o.strokeStyle = "#fff", o.fillStyle = "#fff", o.lineCap = "square";
  const a = 10;
  if (e === "danger") {
    o.save(), o.beginPath(), o.rect(a, a, t - 2 * a, t - 2 * a), o.clip(), o.globalAlpha = 0.28, o.lineWidth = 3;
    for (let c = -t; c < t * 2; c += 16)
      o.beginPath(), o.moveTo(c, 0), o.lineTo(c - t, t), o.stroke();
    o.restore(), o.globalAlpha = 0.55, o.lineWidth = 2, o.strokeRect(a, a, t - 2 * a, t - 2 * a), o.globalAlpha = 1, o.lineWidth = 5;
    const i = 20;
    for (const [c, l, w, h] of [[a, a, 1, 1], [t - a, a, -1, 1], [a, t - a, 1, -1], [t - a, t - a, -1, -1]])
      o.beginPath(), o.moveTo(c + w * i, l), o.lineTo(c, l), o.lineTo(c, l + h * i), o.stroke();
  } else if (e === "hover") {
    o.lineWidth = 4;
    const i = 22;
    for (const [c, l, w, h] of [[a, a, 1, 1], [t - a, a, -1, 1], [a, t - a, 1, -1], [t - a, t - a, -1, -1]])
      o.beginPath(), o.moveTo(c + w * i, l), o.lineTo(c, l), o.lineTo(c, l + h * i), o.stroke();
  } else if (e === "aoe")
    o.globalAlpha = 0.14, o.fillRect(a, a, t - 2 * a, t - 2 * a), o.globalAlpha = 0.85, o.lineWidth = 3, o.setLineDash([10, 8]), o.strokeRect(a, a, t - 2 * a, t - 2 * a);
  else if (e === "hazard_cracked") {
    const i = t / 2;
    o.globalAlpha = 0.22, o.fillRect(a, a, t - 2 * a, t - 2 * a), o.globalAlpha = 0.92, o.lineWidth = 3, o.strokeRect(a, a, t - 2 * a, t - 2 * a), o.lineCap = "round";
    const c = 6;
    for (let l = 0; l < c; l++) {
      const w = l / c * Math.PI * 2 + 0.28, h = t * 0.2, f = t * 0.39;
      o.lineWidth = 2.6, o.beginPath(), o.moveTo(i, i), o.lineTo(i + Math.cos(w + 0.14) * h, i + Math.sin(w + 0.14) * h), o.lineTo(i + Math.cos(w - 0.08) * f, i + Math.sin(w - 0.08) * f), o.stroke();
    }
  } else if (e === "hazard_rune") {
    const i = t / 2, c = t * 0.34;
    o.globalAlpha = 0.92, o.lineWidth = 3, o.beginPath(), o.arc(i, i, c, 0, Math.PI * 2), o.stroke(), o.globalAlpha = 0.65, o.lineWidth = 1.8, o.beginPath(), o.arc(i, i, c * 0.68, 0, Math.PI * 2), o.stroke(), o.globalAlpha = 0.95, o.lineWidth = 2.5;
    for (let l = 0; l < 4; l++) {
      const w = l / 4 * Math.PI * 2, h = i + Math.cos(w) * c, f = i + Math.sin(w) * c;
      o.beginPath(), o.moveTo(h + Math.cos(w) * 9, f + Math.sin(w) * 9), o.lineTo(h + Math.cos(w + 2.4) * 7, f + Math.sin(w + 2.4) * 7), o.moveTo(h + Math.cos(w) * 9, f + Math.sin(w) * 9), o.lineTo(h + Math.cos(w - 2.4) * 7, f + Math.sin(w - 2.4) * 7), o.stroke();
    }
  } else
    o.globalAlpha = 1, o.beginPath(), o.moveTo(t / 2, t / 2 - 14), o.lineTo(t / 2 + 10, t / 2), o.lineTo(t / 2, t / 2 + 14), o.lineTo(t / 2 - 10, t / 2), o.closePath(), o.fill();
  const s = new r.CanvasTexture(n);
  return s.colorSpace = r.SRGBColorSpace, s.anisotropy = 4, s;
}
function zo(e, t, n = 1, o = 0.7) {
  let a = At.get(e) ?? null;
  if (!a) {
    try {
      a = pn(e);
    } catch {
      a = null;
    }
    a && At.set(e, a);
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
let je;
function mn() {
  if (typeof document > "u") return null;
  const e = 128, t = document.createElement("canvas");
  t.width = t.height = e;
  const n = t.getContext("2d");
  if (!n) return null;
  n.fillStyle = "#fff", n.shadowColor = "rgba(255, 255, 255, 0.7)", n.shadowBlur = 5;
  const o = (s, i, c) => {
    n.save(), n.translate(s, i), n.rotate(c), n.beginPath(), n.moveTo(0, -21), n.bezierCurveTo(10, -21, 12, -10, 10, -1), n.bezierCurveTo(8, 3, 5, 4, 0, 4), n.bezierCurveTo(-5, 4, -8, 3, -10, -1), n.bezierCurveTo(-12, -10, -10, -21, 0, -21), n.closePath(), n.fill(), n.beginPath(), n.moveTo(-7, 9), n.lineTo(7, 9), n.quadraticCurveTo(8, 19, 0, 20), n.quadraticCurveTo(-8, 19, -7, 9), n.closePath(), n.fill(), n.restore();
  };
  o(e * 0.36, e * 0.42, -0.1), o(e * 0.64, e * 0.58, 0.1);
  const a = new r.CanvasTexture(t);
  return a.colorSpace = r.SRGBColorSpace, a.anisotropy = 4, a;
}
function Lo(e, t = 0.6, n = 0, o = !1) {
  if (je === void 0)
    try {
      je = mn();
    } catch {
      je = null;
    }
  const a = e instanceof r.Color ? e.clone() : new r.Color(e), s = new r.MeshBasicMaterial({
    color: a,
    map: je ?? void 0,
    side: r.DoubleSide,
    forceSinglePass: !0,
    transparent: !0,
    opacity: je ? t : t * 0.45,
    depthWrite: !1,
    polygonOffset: !0,
    polygonOffsetFactor: -1
  }), i = new r.Mesh(new r.PlaneGeometry(0.62, 0.62), s);
  return i.rotation.order = "YXZ", i.rotation.x = -Math.PI / 2, i.rotation.y = n, o && (i.scale.x = -1), i;
}
function gn(e) {
  let t = e >>> 0 || 1;
  return () => {
    t |= 0, t = t + 1831565813 | 0;
    let n = Math.imul(t ^ t >>> 15, 1 | t);
    return n = n + Math.imul(n ^ n >>> 7, 61 | n) ^ n, ((n ^ n >>> 14) >>> 0) / 4294967296;
  };
}
const ye = /* @__PURE__ */ new Map();
function Ge(e, t, n, o, a) {
  const s = new Uint8Array(e * e * 4), i = new Uint8Array(e * e * 4), c = (w, h) => {
    const f = (w % e + e) % e, u = (h % e + e) % e;
    return t[u * e + f];
  };
  for (let w = 0; w < e; w++)
    for (let h = 0; h < e; h++) {
      const f = c(h - 1, w), u = c(h + 1, w), M = c(h, w - 1), p = c(h, w + 1), y = (f - u) * a, v = (M - p) * a, b = 1, k = Math.hypot(y, v, b) || 1, T = (w * e + h) * 4;
      s[T] = Math.round((y / k * 0.5 + 0.5) * 255), s[T + 1] = Math.round((v / k * 0.5 + 0.5) * 255), s[T + 2] = Math.round((b / k * 0.5 + 0.5) * 255), s[T + 3] = 255;
      const S = c(h, w), P = Math.max(0.08, Math.min(1, n + (0.5 - S) * o)), A = Math.round(P * 255);
      i[T] = i[T + 1] = i[T + 2] = A, i[T + 3] = 255;
    }
  const l = (w) => {
    const h = new r.DataTexture(w, e, e, r.RGBAFormat);
    return h.wrapS = h.wrapT = r.RepeatWrapping, h.magFilter = r.LinearFilter, h.minFilter = r.LinearMipmapLinearFilter, h.generateMipmaps = !0, h.needsUpdate = !0, h;
  };
  return {
    normal: l(s),
    roughness: l(i)
  };
}
function yn(e) {
  const t = ye.get(e);
  if (t) return t;
  const n = 128, o = new Float32Array(n * n), a = gn(
    e === "metal" ? 101 : e === "wood" ? 202 : e === "leather" ? 303 : e === "stone" ? 404 : e === "bone" ? 505 : 606
  );
  if (e === "metal") {
    for (let c = 0; c < n; c++) {
      const l = (a() - 0.5) * 0.08;
      for (let w = 0; w < n; w++) {
        const h = w / n * Math.PI * 2, f = c / n * Math.PI * 2, u = Math.sin(h * 4 + Math.cos(f * 3)) * Math.cos(f * 5 + Math.sin(h * 2)) * 0.14;
        o[c * n + w] = 0.55 + u + l + (a() - 0.5) * 0.05;
      }
    }
    for (let c = 0; c < 28; c++) {
      let l = a() * n, w = a() * n;
      const h = (a() - 0.5) * 1.4, f = 8 + a() * 24;
      for (let u = 0; u < f; u++) {
        const M = (Math.floor(l) % n + n) % n, p = (Math.floor(w) % n + n) % n;
        o[p * n + M] -= 0.25, l += Math.cos(h), w += Math.sin(h);
      }
    }
    const i = Ge(n, o, 0.42, 0.34, 1.8);
    return ye.set(e, i), i;
  }
  if (e === "wood") {
    const i = new Float32Array(n);
    for (let l = 0; l < n; l++) i[l] = a();
    for (let l = 0; l < n; l++)
      for (let w = 0; w < n; w++) {
        const h = w / n, f = l / n, u = Math.sin(h * Math.PI * 4) * 0.025 + Math.cos(h * Math.PI * 2 + f * 6) * 0.015, M = (Math.floor((f + u) * n) % n + n) % n, p = Math.pow(Math.abs(Math.sin((f + u) * 16 * Math.PI + i[M] * 2)), 8);
        o[l * n + w] = 0.65 - p * 0.35 + (i[M] - 0.5) * 0.14 + (a() - 0.5) * 0.04;
      }
    const c = Ge(n, o, 0.82, 0.24, 2.2);
    return ye.set(e, c), c;
  }
  if (e === "leather") {
    for (let c = 0; c < n; c++)
      for (let l = 0; l < n; l++) {
        const w = l / n * Math.PI * 2, h = c / n * Math.PI * 2, f = Math.sin(w * 11 + Math.sin(h * 7)) * Math.cos(h * 11 + Math.cos(w * 5)) * 0.18, u = Math.abs(Math.sin(w * 3 + h * 2)) < 0.08 ? -0.18 : 0;
        o[c * n + l] = 0.55 + f + u + (a() - 0.5) * 0.08;
      }
    const i = Ge(n, o, 0.78, 0.26, 2);
    return ye.set(e, i), i;
  }
  if (e === "bone") {
    for (let c = 0; c < n; c++)
      for (let l = 0; l < n; l++) {
        const w = l / n * Math.PI * 2, h = c / n * Math.PI * 2, f = Math.sin(w * 14) * 0.08 + Math.cos(h * 4) * 0.06, u = a() < 0.03 ? -0.25 : 0;
        o[c * n + l] = 0.6 + f + u + (a() - 0.5) * 0.06;
      }
    const i = Ge(n, o, 0.64, 0.28, 1.5);
    return ye.set(e, i), i;
  }
  if (e === "cloth") {
    for (let c = 0; c < n; c++)
      for (let l = 0; l < n; l++) {
        const w = Math.sin(l / n * Math.PI * 32) * 0.12, h = Math.sin(c / n * Math.PI * 32) * 0.12;
        o[c * n + l] = 0.55 + w + h + (a() - 0.5) * 0.05;
      }
    const i = Ge(n, o, 0.88, 0.16, 1.4);
    return ye.set(e, i), i;
  }
  for (let i = 0; i < n; i++)
    for (let c = 0; c < n; c++) {
      const l = c / n * Math.PI * 2, w = i / n * Math.PI * 2, h = Math.sin(l * 5 + Math.cos(w * 4) * 1.5) * Math.cos(w * 6 + Math.sin(l * 3) * 1.5) * 0.22, f = (a() - 0.5) * 0.16;
      o[i * n + c] = 0.55 + h + f;
    }
  const s = Ge(n, o, 0.88, 0.22, 2.4);
  return ye.set(e, s), s;
}
function l0(e, t, n, o = {}) {
  return x(`pbr_${e}`, () => {
    const a = yn(t), s = o.normalScale ?? (t === "metal" ? 0.35 : t === "cloth" ? 0.3 : 0.55);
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
function Nt(e) {
  const t = e.toLowerCase();
  return t.includes("staff") || t.includes("rod") ? "staff" : t.includes("bow") ? "bow" : t.includes("dagger") || t.includes("dirk") || t.includes("sai") || t.includes("shiv") ? "dagger" : t.includes("rapier") || t.includes("foil") || t.includes("sabre") ? "rapier" : t.includes("greatsword") || t.includes("claymore") ? "greatsword" : t.includes("axe") || t.includes("halberd") || t.includes("cleaver") ? "axe" : t.includes("hammer") || t.includes("maul") ? "hammer" : t.includes("mace") || t.includes("flail") || t.includes("cudgel") || t.includes("morningstar") ? "mace" : t.includes("glaive") ? "glaive" : t.includes("spear") || t.includes("lance") || t.includes("pike") ? "spear" : "sword";
}
function vn(e, t, n, o = !1) {
  const a = new r.Shape();
  return o ? (a.moveTo(-e * 0.5, -t * 0.45), a.quadraticCurveTo(-e * 0.18, -t * 0.14, 0, -t * 0.16), a.quadraticCurveTo(e * 0.18, -t * 0.14, e * 0.5, -t * 0.45), a.quadraticCurveTo(e * 0.62, 0, e * 0.5, t * 0.45), a.quadraticCurveTo(e * 0.18, t * 0.14, 0, t * 0.16), a.quadraticCurveTo(-e * 0.18, t * 0.14, -e * 0.5, t * 0.45), a.quadraticCurveTo(-e * 0.62, 0, -e * 0.5, -t * 0.45)) : (a.moveTo(-e * 0.12, -t * 0.22), a.lineTo(e * 0.1, -t * 0.18), a.quadraticCurveTo(e * 0.35, -t * 0.25, e * 0.62, -t * 0.5), a.quadraticCurveTo(e * 0.78, 0, e * 0.62, t * 0.5), a.quadraticCurveTo(e * 0.35, t * 0.25, e * 0.1, t * 0.18), a.lineTo(-e * 0.12, t * 0.22), a.lineTo(-e * 0.24, 0.06), a.lineTo(-e * 0.24, -0.06), a.closePath()), R0(a, n, n * 0.38);
}
function In(e, t, n) {
  const o = new r.Shape();
  return o.moveTo(-t * 0.35, 0), o.lineTo(t * 0.35, 0), o.quadraticCurveTo(t * 0.65, e * 0.55, t * 0.22, e * 0.88), o.lineTo(0, e), o.quadraticCurveTo(-t * 0.28, e * 0.65, -t * 0.35, 0), R0(o, n, n * 0.38);
}
function Ne(e) {
  const t = new r.Group(), n = Nt(e.templateId), o = e.level ?? 0, a = e.isArtifact ?? e.templateId.startsWith("artifact_"), s = o >= 2 || a, i = o >= 1 || a, c = e.tintHex !== void 0 && o === 0 && !a ? l0(`wp_tint_${e.tintHex}`, "metal", e.tintHex, { metalness: 0.72, roughness: 0.38 }) : l0("wp_steel", "metal", 11845321, { metalness: 0.82, roughness: 0.32 }), l = l0("wp_dark_steel", "metal", 5397350, { metalness: 0.76, roughness: 0.44 }), w = l0("wp_ash_wood", "wood", 6044706, { metalness: 0.02, roughness: 0.84 }), h = l0("wp_leather_grip", "leather", 3875606, { metalness: 0.04, roughness: 0.86 }), f = s ? l0("wp_gold_trim", "metal", 14067266, { metalness: 0.86, roughness: 0.26 }) : l0("wp_bronze_trim", "metal", 10187320, { metalness: 0.76, roughness: 0.38 }), u = a ? x("wp_gem_artifact", () => new r.MeshStandardMaterial({ color: 16096779, emissive: 14251782, emissiveIntensity: 0.85, roughness: 0.18, metalness: 0.3 })) : x("wp_gem_rare", () => new r.MeshStandardMaterial({ color: 3718648, emissive: 165063, emissiveIntensity: 0.6, roughness: 0.2, metalness: 0.3 })), M = (p = 0.13, y = 0.021, v = -0.02) => {
    const b = d(new I(y, y * 1.06, p, 10), h, [0, v, 0]), k = v - p / 2 - 0.022, T = d(
      s ? new r.OctahedronGeometry(y * 1.65, 0) : new m(y * 1.45, 10, 8),
      f,
      [0, k, 0],
      void 0,
      [1, 0.85, 0.95]
    );
    if (t.add(b, T), i)
      for (const S of [-p * 0.25, p * 0.25])
        t.add(d(new _(y * 1.08, 5e-3, 6, 12), f, [0, v + S, 0], [Math.PI / 2, 0, 0]));
  };
  if (e.templateId === "studded_gloves") {
    t.name = "studded_gloves", t.add(d(new g(0.16, 0.2, 0.1), h, [0, 0.08, 0])), t.add(d(new g(0.18, 0.065, 0.11), l, [0, -0.015, 0]));
    for (let p = 0; p < 4; p++)
      t.add(d(new m(0.03, 8, 6), h, [-0.06 + p * 0.04, 0.19, 0])), t.add(d(new m(0.012, 8, 6), c, [-0.06 + p * 0.04, 0.13, 0.055]));
    t.add(d(new m(0.045, 8, 6), h, [0.105, 0.07, 0]));
  } else if (n === "staff") {
    const p = d(new I(0.022, 0.028, 0.92, 10), w, [0, 0.06, 0]), y = d(new I(0.028, 0.028, 0.18, 10), h, [0, 0, 0]), v = d(new I(0.036, 0.026, 0.1, 10), f, [0, 0.48, 0]), b = d(new G(0.026, 0.07, 8), l, [0, -0.43, 0], [Math.PI, 0, 0]);
    for (const S of [-1, 1]) {
      const P = d(new g(0.016, 0.13, 0.018), f, [S * 0.052, 0.56, 0], [0, 0, S * 0.25]);
      t.add(P);
    }
    const k = d(new r.OctahedronGeometry(0.078, s ? 1 : 0), a ? u : x("wp_staff_orb", () => new r.MeshStandardMaterial({ color: 6333946, emissive: 2450411, emissiveIntensity: 0.7, roughness: 0.22 })), [0, 0.6, 0]), T = new r.Object3D();
    T.name = "projectileTip", T.position.set(0, 0.64, 0), t.add(p, y, v, b, k, T), s && t.add(d(new _(0.11, 0.011, 6, 16), f, [0, 0.6, 0], [0.65, 0.3, 0]));
  } else if (n === "dagger") {
    M(0.1, 0.018, -0.02);
    const p = d(new g(0.11, 0.022, 0.036), f, [0, 0.036, 0]), y = d(re(0.28, 0.048, 0.015, 0.095, s ? 0.014 : 0), c, [0, 0.046, 0]);
    t.add(p, y), i && t.add(d(new g(0.014, 0.12, 0.018), l, [0, 0.14, 0]));
  } else if (n === "rapier") {
    M(0.12, 0.018, -0.02);
    const p = d(new _(0.055, 0.011, 6, 14, Math.PI * 1.4), f, [0, 0.04, 0.015], [0, Math.PI / 2, -0.4]), y = d(new g(0.16, 0.018, 0.024), f, [0, 0.042, 0]), v = d(re(0.56, 0.032, 0.012, 0.12), c, [0, 0.05, 0]);
    t.add(p, y, v);
  } else if (n === "greatsword" || n === "sword") {
    const p = n === "greatsword";
    M(p ? 0.17 : 0.12, p ? 0.022 : 0.019, p ? -0.04 : -0.02);
    const y = p ? 0.055 : 0.045, v = p ? 0.24 : 0.18, b = d(new g(v, 0.03, 0.044), f, [0, y, 0]);
    for (const A of [-1, 1])
      t.add(d(new G(0.018, 0.045, 6), f, [A * (v * 0.5 + 0.012), y + 0.01, 0], [0, 0, -A * 1.2]));
    const k = p ? 0.72 : 0.5, T = p ? 0.095 : 0.068, S = d(re(k, T, p ? 0.022 : 0.018, T * 1.7), c, [0, y + 0.01, 0]), P = d(new g(T * 0.24, k * 0.62, p ? 0.025 : 0.02), l, [0, y + k * 0.34, 0]);
    t.add(b, S, P), s && t.add(d(new r.OctahedronGeometry(0.024, 0), u, [0, y, 0.022]));
  } else if (n === "axe") {
    const p = d(new I(0.022, 0.025, 0.62, 10), w, [0, 0.14, 0]), y = d(new I(0.027, 0.027, 0.16, 10), h, [0, -0.02, 0]), v = d(new I(0.034, 0.032, 0.07, 10), f, [0, 0.39, 0]), b = d(vn(0.22, 0.21, 0.032, s), c, [0.02, 0.39, 0]), k = d(new G(0.022, 0.08, 6), l, [0, 0.48, 0]);
    t.add(p, y, v, b, k), i && t.add(d(new G(0.025, 0.06, 8), f, [0, -0.19, 0], [Math.PI, 0, 0]));
  } else if (n === "hammer") {
    const p = d(new I(0.023, 0.026, 0.64, 10), w, [0, 0.15, 0]), y = d(new I(0.028, 0.028, 0.16, 10), h, [0, -0.02, 0]), v = d(new I(0.036, 0.034, 0.09, 10), f, [0, 0.4, 0]), b = d(new g(0.21, 0.11, 0.11), l, [0, 0.41, 0]), k = d(new g(0.04, 0.125, 0.125), c, [0.1, 0.41, 0]), T = d(new G(0.032, 0.11, 6), c, [-0.14, 0.41, 0], [0, 0, Math.PI / 2]);
    t.add(p, y, v, b, k, T), s && t.add(d(new G(0.026, 0.075, 6), f, [0, 0.5, 0]));
  } else if (n === "mace") {
    const p = d(new I(0.022, 0.024, 0.54, 10), w, [0, 0.12, 0]), y = d(new I(0.027, 0.027, 0.15, 10), h, [0, -0.02, 0]), v = d(new m(0.032, 10, 8), f, [0, -0.15, 0]), b = d(new I(0.04, 0.032, 0.13, 10), l, [0, 0.36, 0]);
    t.add(p, y, v, b);
    const k = s ? 6 : 4;
    for (let T = 0; T < k; T++) {
      const S = T / k * Math.PI * 2, P = d(new g(0.014, 0.135, 0.055), c, [Math.sin(S) * 0.042, 0.36, Math.cos(S) * 0.042], [0, S, 0]);
      t.add(P);
    }
    t.add(d(new G(0.026, 0.07, 6), f, [0, 0.45, 0]));
  } else if (n === "spear" || n === "glaive") {
    const p = d(new I(0.02, 0.022, 0.94, 10), w, [0, 0.2, 0]), y = d(new I(0.025, 0.025, 0.18, 10), h, [0, 0, 0]), v = d(new I(0.028, 0.023, 0.08, 10), f, [0, 0.65, 0]), b = n === "glaive" ? d(In(0.32, 0.085, 0.018), c, [0, 0.68, 0]) : d(re(0.26, 0.068, 0.02, 0.18), c, [0, 0.68, 0]), k = d(new G(0.022, 0.06, 6), l, [0, -0.29, 0], [Math.PI, 0, 0]);
    t.add(p, y, v, b, k);
  } else if (n === "bow") {
    const p = [[0, 0.24, -0.11], [0, 0.14, -0.03], [0, 0, 0], [0, -0.14, -0.03], [0, -0.24, -0.11]];
    for (let v = 0; v < 4; v++)
      t.add(z(w, p[v], p[v + 1], v === 0 || v === 3 ? 0.013 : 0.022, 0.022));
    t.add(d(new I(0.026, 0.026, 0.1, 10), h, [0, 0, 0])), t.add(z(x("wp_bowstring", () => new r.MeshStandardMaterial({ color: 15067115, roughness: 0.5 })), p[0], p[4], 4e-3, 4e-3, 5));
    const y = new r.Object3D();
    if (y.name = "projectileTip", y.position.set(0, 0, 0.08), t.add(y), s)
      for (const v of [p[0], p[4]])
        t.add(d(new m(0.018, 8, 6), f, v));
  }
  return e.scale && e.scale !== 1 && t.scale.setScalar(e.scale), t;
}
function Pn(e, t) {
  const n = new r.Group(), o = e >= 4 ? l0("armor_gold_trim", "metal", 13936194, { metalness: 0.84, roughness: 0.28 }) : l0("armor_bronze_trim", "metal", 10252856, { metalness: 0.72, roughness: 0.38 }), a = l0("armor_leather_strap", "leather", 4335896, { metalness: 0.04, roughness: 0.86 }), s = d(
    q([[0.105, 0.04], [0.115, 0.09], [0.145, 0.18], [0.135, 0.27], [0.085, 0.3]], 16),
    t,
    [0, 0, 0],
    void 0,
    [1.1, 1, 0.74]
  ), i = d(new _(0.105, 0.018, 8, 16), o, [0, 0.285, 0], [Math.PI / 2, 0, 0], [1.05, 0.78, 1]), c = d(new _(0.118, 0.016, 8, 16), a, [0, 0.09, 0], [Math.PI / 2, 0, 0], [1.08, 0.76, 1]), l = d(new g(0.045, 0.036, 0.025), o, [0, 0.09, 0.09]);
  n.add(s, i, c, l);
  for (const w of [-1, 1]) {
    const h = d(new m(0.072 + e * 4e-3, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65), t, [w * 0.145, 0.26, 0], [0, 0, -w * 0.25], [1.05, 0.8, 0.95]);
    if (n.add(h), e >= 3) {
      const f = d(new _(0.068, 0.01, 6, 12, Math.PI), o, [w * 0.145, 0.23, 0], [0.4, w * 0.2, -w * 0.25]);
      n.add(f);
    }
  }
  return n;
}
function _n(e, t) {
  if (!e.startsWith("artifact_")) return null;
  const n = new r.Group(), o = x("legendary_iron", () => new r.MeshStandardMaterial({ color: 4474962, metalness: 0.7, roughness: 0.45 })), a = x("legendary_brass", () => new r.MeshStandardMaterial({ color: 10909745, metalness: 0.75, roughness: 0.35 })), s = x("legendary_dark", () => new r.MeshStandardMaterial({ color: 3156524, roughness: 0.8 })), i = (l, w, h, f, u, M, p = 0) => n.add(d(new g(l, w, h), f, [u, M, p])), c = (l, w, h, f, u, M, p = 0) => n.add(d(new I(l, w, h, 12), f, [u, M, p]));
  switch (e) {
    case "artifact_stormglass":
      n.add(d(q([[0, 0.025], [0.1, 0.025], [0.13, 0.09], [0.1, 0.19], [0.045, 0.26], [0.045, 0.31]], 16), t)), c(0.055, 0.05, 0.035, o, 0, 0.32), i(0.025, 0.13, 0.015, a, 0, 0.14, 0.11);
      break;
    case "artifact_gloamreaver":
      c(0.14, 0.14, 0.045, s, 0, 0.055), n.add(d(new _(0.12, 0.014, 6, 20), t, [0, 0.08, 0], [Math.PI / 2, 0, 0])), n.add(d(new _(0.065, 0.025, 6, 16, Math.PI * 1.3), t, [0, 0.085, 0], [Math.PI / 2, 0, -0.4]));
      break;
    case "artifact_governor":
      c(0.12, 0.12, 0.055, a, 0, 0.07);
      for (let l = 0; l < 8; l++) {
        const w = l * Math.PI / 4;
        n.add(d(new g(0.05, 0.055, 0.045), a, [Math.cos(w) * 0.13, 0.07, Math.sin(w) * 0.13], [0, -w, 0]));
      }
      c(0.045, 0.045, 0.025, t, 0, 0.11);
      break;
    case "artifact_prism":
      n.add(d(new r.ConeGeometry(0.17, 0.32, 3), t, [0, 0.18, 0], [0, Math.PI / 6, 0]));
      break;
    case "artifact_emberbox":
      i(0.27, 0.18, 0.2, s, 0, 0.12), i(0.29, 0.045, 0.22, a, 0, 0.23), i(0.055, 0.065, 0.025, t, 0, 0.15, 0.11);
      break;
    case "artifact_brinkdancer":
      i(0.3, 0.035, 0.12, t, 0, 0.055), n.add(d(new g(0.08, 0.035, 0.2), t, [-0.04, 0.065, 0.1], [0, -0.45, 0])), c(0.04, 0.04, 0.025, a, 0, 0.08);
      break;
    case "artifact_emberwake":
      c(0.1, 0.12, 0.05, o, 0, 0.04), c(0.085, 0.1, 0.2, t, 0, 0.16), c(0.11, 0.085, 0.035, o, 0, 0.275), n.add(d(new _(0.075, 0.012, 6, 14, Math.PI), a, [0, 0.29, 0]));
      for (const l of [-0.065, 0.065]) i(0.018, 0.2, 0.018, o, l, 0.16, 0.055);
      break;
    case "artifact_mirrorcloth":
      i(0.25, 0.045, 0.29, t, 0, 0.06), i(0.025, 0.012, 0.23, a, -0.07, 0.09), i(0.025, 0.012, 0.23, a, 0.07, 0.09);
      break;
    case "artifact_ascetic":
      n.add(d(q([[0, 0.025], [0.07, 0.025], [0.12, 0.06], [0.15, 0.14], [0.13, 0.14], [0.1, 0.08], [0, 0.065]], 16), t));
      break;
    default:
      return null;
  }
  return n.name = `ground:${e}`, n;
}
const xn = /* @__PURE__ */ new Set(["artifact_chains", "artifact_hourglass", "artifact_chalice", "artifact_horn", "artifact_bell", "artifact_lantern", "artifact_censer", "spirit_bow", "holy_tome", "cloak_of_shadows", "lore_page", "throwing_knife", "fishing_spear", "pickaxe", "throwing_bola", "smoke_bomb", "caltrops", "pack_strap", "awakening_spark", "quest_keepsake"]);
function bn(e, t) {
  if (!xn.has(e) && !e.startsWith("seed_") && !e.startsWith("rune_")) return null;
  const n = new r.Group();
  n.name = `ground:${e}`;
  const o = x("special_item_iron", () => new r.MeshStandardMaterial({ color: 4474962, metalness: 0.7, roughness: 0.45 })), a = x("special_item_brass", () => new r.MeshStandardMaterial({ color: 10909745, metalness: 0.75, roughness: 0.35 })), s = x("special_item_dark", () => new r.MeshStandardMaterial({ color: 3156524, roughness: 0.8 })), i = (l, w, h, f, u, M, p = 0) => n.add(d(new g(l, w, h), f, [u, M, p])), c = (l, w, h, f, u, M, p = 0) => n.add(d(new I(l, w, h, 12), f, [u, M, p]));
  if (e.startsWith("seed_"))
    return n.add(d(new m(0.11, 10, 8), t, [0, 0.1, 0], [0, 0, 0.4], [0.7, 1.15, 0.7])), n.add(d(new m(0.045, 8, 6), s, [0.045, 0.2, 0], [0, 0, -0.6], [0.55, 1, 0.35])), n;
  if (e.startsWith("rune_"))
    return n.add(d(new r.DodecahedronGeometry(0.13, 0), t, [0, 0.1, 0], void 0, [1, 0.65, 0.9])), i(0.022, 0.012, 0.12, a, 0, 0.19), i(0.08, 0.012, 0.02, a, 0, 0.19, 0.02), n;
  switch (e) {
    case "pack_strap":
      n.add(d(new _(0.1, 0.025, 6, 16), s, [0, 0.06, 0], [Math.PI / 2, 0, 0], [1.3, 0.75, 1])), i(0.06, 0.025, 0.04, a, 0.12, 0.07);
      break;
    case "awakening_spark":
      n.add(d(new r.OctahedronGeometry(0.12, 0), t, [0, 0.16, 0], void 0, [0.7, 1.5, 0.7]));
      break;
    case "quest_keepsake":
      c(0.11, 0.11, 0.045, a, 0, 0.06), c(0.075, 0.075, 0.012, t, 0, 0.09), n.add(d(new _(0.035, 0.01, 6, 12), a, [0, 0.075, -0.13], [Math.PI / 2, 0, 0]));
      break;
    case "artifact_chains":
      for (let l = 0; l < 4; l++) n.add(d(new _(0.055, 0.012, 6, 12), t, [-0.12 + l * 0.075, 0.075, 0], [l % 2 ? Math.PI / 3 : Math.PI / 2, 0, 0]));
      break;
    case "artifact_hourglass":
      c(0.105, 0.105, 0.025, a, 0, 0.035), c(0.105, 0.105, 0.025, a, 0, 0.29), n.add(d(new r.ConeGeometry(0.085, 0.12, 12), t, [0, 0.105, 0])), n.add(d(new r.ConeGeometry(0.085, 0.12, 12), t, [0, 0.22, 0], [Math.PI, 0, 0]));
      break;
    case "artifact_chalice":
      c(0.085, 0.085, 0.025, a, 0, 0.035), c(0.025, 0.035, 0.1, a, 0, 0.095), n.add(d(q([[0, 0.14], [0.06, 0.14], [0.1, 0.2], [0.11, 0.27], [0.09, 0.27], [0.07, 0.2], [0, 0.18]], 16), t));
      break;
    case "artifact_horn":
      n.add(d(new r.ConeGeometry(0.11, 0.28, 12, 1, !0), t, [0, 0.13, 0], [0, 0, -0.8])), n.add(d(new _(0.105, 0.012, 6, 16), a, [0.1, 0.23, 0], [0, 0, -0.8]));
      break;
    case "artifact_bell":
      n.add(d(q([[0, 0.04], [0.13, 0.04], [0.1, 0.09], [0.075, 0.22], [0.035, 0.26], [0, 0.26]], 16), t)), n.add(d(new _(0.035, 0.01, 6, 12), a, [0, 0.28, 0]));
      break;
    case "artifact_lantern":
    case "artifact_censer":
      c(0.1, 0.12, 0.045, o, 0, 0.04), c(0.09, 0.1, 0.16, t, 0, 0.14), c(0.11, 0.08, 0.045, o, 0, 0.24), n.add(d(new _(0.075, 0.012, 6, 14, Math.PI), a, [0, 0.265, 0]));
      for (const l of [-0.065, 0.065]) i(0.018, 0.15, 0.018, o, l, 0.14, 0.06);
      break;
    case "spirit_bow":
      n.add(d(new _(0.16, 0.015, 6, 20, Math.PI), t, [0, 0.1, 0], [Math.PI / 2, 0, 0])), i(0.018, 0.018, 0.31, a, -2e-3, 0.1);
      break;
    case "holy_tome":
      i(0.23, 0.07, 0.29, t, 0, 0.065), i(0.025, 0.015, 0.25, a, -0.08, 0.11), i(0.025, 0.015, 0.14, a, 0.03, 0.11), i(0.1, 0.015, 0.025, a, 0.03, 0.11);
      break;
    case "cloak_of_shadows":
      i(0.27, 0.05, 0.3, t, 0, 0.055), n.add(d(new m(0.09, 10, 8), t, [0, 0.1, -0.09], void 0, [1, 0.5, 0.8]));
      break;
    case "lore_page":
      i(0.22, 0.015, 0.29, t, 0, 0.03);
      for (let l = 0; l < 3; l++) i(0.13 - l * 0.02, 6e-3, 0.01, s, 0, 0.041, -0.07 + l * 0.06);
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
function Sn(e, t) {
  const n = new r.Group();
  n.name = `ground:${e}`;
  const o = x("found_brass", () => new r.MeshStandardMaterial({ color: 10909745, metalness: 0.75, roughness: 0.35 })), a = x("found_iron", () => new r.MeshStandardMaterial({ color: 5264734, metalness: 0.7, roughness: 0.45 })), s = x("found_dark", () => new r.MeshStandardMaterial({ color: 2762022, roughness: 0.85 })), i = x("found_clay", () => new r.MeshStandardMaterial({ color: 9198140, roughness: 0.8 })), c = (u, M, p, y, v, b) => n.add(d(new g(u, M, p), y, v, b)), l = (u, M, p, y, v, b) => n.add(d(new I(u, M, p, 14), y, v, b)), w = (u, M, p, y, v) => n.add(d(new _(u, M, 6, 18), p, y, v)), h = [Math.PI / 2, 0, 0], f = (u) => {
    l(0.15, 0.09, 0.1, i, [0, 0.07, 0]), l(0.135, 0.135, 0.015, u, [0, 0.122, 0]);
  };
  switch (e) {
    case "artifact_drain_lantern":
      l(0.12, 0.12, 0.05, o, [0, 0.04, 0]), l(0.085, 0.085, 0.17, t, [0, 0.14, 0]), l(0.05, 0.12, 0.08, o, [0, 0.26, 0]);
      for (let u = 0; u < 4; u++) l(0.011, 0.011, 0.18, o, [Math.cos(u * 1.571 + 0.78) * 0.1, 0.14, Math.sin(u * 1.571 + 0.78) * 0.1]);
      w(0.05, 0.011, a, [0, 0.33, 0]);
      break;
    case "artifact_turnkey_buckler":
      c(0.3, 0.05, 0.34, a, [0, 0.06, 0]), l(0.045, 0.045, 0.03, s, [0, 0.095, -0.03]), c(0.03, 0.03, 0.09, s, [0, 0.095, 0.05]), w(0.06, 9e-3, o, [0.17, 0.08, 0.14], h);
      for (const u of [0.3, 0.9, 1.5]) c(0.02, 0.012, 0.12, o, [0.17 + Math.sin(u) * 0.09, 0.07, 0.14 + Math.cos(u) * 0.09], [0, u, 0]);
      break;
    case "artifact_porcelain_insulator":
    case "artifact_cracked_insulator":
      for (let u = 0; u < 3; u++) l(0.075 - u * 0.012, 0.115 - u * 0.015, 0.06, t, [0, 0.05 + u * 0.075, 0]);
      if (l(0.03, 0.03, 0.06, o, [0, 0.27, 0]), e === "artifact_cracked_insulator") for (let u = 0; u < 4; u++) c(0.012, 0.075, 0.02, s, [u % 2 ? 0.02 : -0.02, 0.05 + u * 0.05, 0.1 - u * 0.012], [0, 0, u % 2 ? 0.6 : -0.6]);
      break;
    case "surveyors_chalk":
      l(0.03, 0.03, 0.24, t, [-0.04, 0.05, 0], [Math.PI / 2, 0, 0.5]), l(0.028, 0.028, 0.17, t, [0.06, 0.05, 0.03], [Math.PI / 2, 0, -0.4]), n.add(d(new r.ConeGeometry(0.04, 0.09, 12), o, [0.13, 0.055, -0.09], [Math.PI, 0, 0]));
      break;
    case "artifact_petition_seal":
      l(0.085, 0.1, 0.04, t, [0, 0.03, 0]), l(0.075, 0.075, 0.03, o, [0, 0.065, 0]), l(0.022, 0.035, 0.13, o, [0, 0.14, 0]), n.add(d(new m(0.045, 12, 8), o, [0, 0.23, 0]));
      break;
    case "coin_misstrike":
      l(0.13, 0.13, 0.025, t, [0, 0.13, 0], [1.2, 0, 0]), w(0.115, 0.01, o, [0, 0.135, 0.012], [1.2 - Math.PI / 2, 0, 0]);
      for (const u of [-0.035, 0.03]) for (let M = -1; M < 2; M++) c(0.018, 0.04, 0.012, o, [u + M * 0.022, 0.145 + u, 0.03]);
      break;
    case "glassroot_shard":
      for (const [u, M, p] of [[0, 0.32, 0.1], [-0.07, 0.21, 0.5], [0.075, 0.18, -0.55]]) n.add(d(new r.ConeGeometry(0.045, M, 6), t, [u, M / 2 + 0.01, 0], [0, 0, p]));
      break;
    case "glassroot_lamp":
      l(0.09, 0.11, 0.05, o, [0, 0.03, 0]);
      for (const [u, M, p] of [[0, 0.27, 0], [-0.045, 0.18, 0.35], [0.045, 0.18, -0.35]]) n.add(d(new r.ConeGeometry(0.04, M, 6), t, [u, 0.05 + M / 2, 0], [0, 0, p]));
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
      for (let u = 0; u < 3; u++) c(0.02, 0.1, 0.02, o, [Math.cos(u * 2.094) * 0.12, 0.08, Math.sin(u * 2.094) * 0.12]);
      break;
    case "lampblack_salt":
      f(s);
      for (const [u, M, p, y] of [[0, 0.13, 0, 0.055], [-0.05, 0.11, 0.03, 0.035], [0.05, 0.11, -0.03, 0.04]]) c(y, y, y, t, [u, M, p], [0.5, u * 20, 0.4]);
      break;
    case "artifact_ferrymans_tally":
      c(0.17, 0.035, 0.3, t, [0, 0.045, 0], [0, 0.35, 0]);
      for (let u = 0; u < 5; u++) c(0.045, 0.012, 0.012, o, [-0.03 + u * 0.012, 0.067, -0.09 + u * 0.04], [0, 0.35, 0]);
      break;
    case "food_conservatory_tea":
      l(0.09, 0.065, 0.12, i, [0, 0.08, 0]), l(0.078, 0.078, 0.01, t, [0, 0.142, 0]), w(0.04, 0.012, i, [0.105, 0.085, 0]);
      break;
    case "food_hearth_hardtack":
      for (let u = 0; u < 3; u++) c(0.22, 0.045, 0.22, t, [u * 0.012, 0.035 + u * 0.05, 0], [0, u * 0.35, 0]);
      for (const u of [-0.05, 0.05]) for (const M of [-0.05, 0.05]) l(0.01, 0.01, 8e-3, s, [u, 0.16, M]);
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
function kn(e, t) {
  const n = new r.Group();
  n.name = `ground:${e}`;
  const o = x("echo_iron", () => new r.MeshStandardMaterial({ color: 5264734, metalness: 0.7, roughness: 0.45 })), a = x("echo_brass", () => new r.MeshStandardMaterial({ color: 10909745, metalness: 0.75, roughness: 0.35 })), s = x("echo_dark", () => new r.MeshStandardMaterial({ color: 3483935, roughness: 0.88 })), i = x("echo_cloth", () => new r.MeshStandardMaterial({ color: 9073492, roughness: 0.95 }));
  x("echo_clay", () => new r.MeshStandardMaterial({ color: 9198140, roughness: 0.8 }));
  const c = x("echo_ember", () => new r.MeshStandardMaterial({ color: 16757335, emissive: 14835738, emissiveIntensity: 0.9, roughness: 0.5 })), l = (p, y, v, b, k, T) => n.add(d(new g(p, y, v), b, k, T)), w = (p, y, v, b, k, T) => n.add(d(new I(p, y, v, 12), b, k, T)), h = (p, y, v, b) => n.add(d(new m(p, 12, 8), y, v, void 0, b)), f = (p, y, v, b, k) => n.add(d(new _(p, y, 6, 16), v, b, k)), u = () => {
    w(0.018, 0.028, 0.34, s, [0, 0.17, 0], [0, 0, 0.65]), f(0.026, 8e-3, a, [-0.08, 0.24, 0], [0, 0, 0.65]);
  }, M = [Math.PI / 2, 0, 0];
  switch (e) {
    case "throwing_hatchet":
      w(0.014, 0.018, 0.27, s, [0, 0.06, 0.02], M), l(0.13, 0.03, 0.085, t, [0.045, 0.065, -0.1]), l(0.02, 0.034, 0.12, t, [0.112, 0.065, -0.1]);
      break;
    case "grave_salt_pouch":
      h(0.1, i, [0, 0.085, 0], [1, 0.85, 1]), f(0.045, 0.012, s, [0, 0.16, 0], M), h(0.045, t, [0, 0.17, 0], [1, 0.6, 1]);
      break;
    case "oil_hunters":
      l(0.17, 0.11, 0.12, o, [0, 0.065, 0]), l(0.175, 0.03, 0.125, t, [0, 0.13, 0]), w(0.02, 0.02, 0.05, a, [0.05, 0.165, 0]);
      break;
    case "oil_spitfire":
      n.add(d(q([[0, 0.02], [0.06, 0.02], [0.075, 0.07], [0.055, 0.16], [0.024, 0.2], [0.024, 0.25], [0, 0.25]], 14), t)), f(0.03, 9e-3, a, [0, 0.21, 0], M), h(0.026, c, [0, 0.265, 0]);
      break;
    case "artifact_tidestone":
      n.add(d(new r.IcosahedronGeometry(0.13, 1), t, [0, 0.12, 0], void 0, [1.15, 0.75, 0.95])), f(0.15, 0.01, a, [0, 0.09, 0], M), f(0.09, 8e-3, a, [0, 0.19, 0], M);
      break;
    case "artifact_dusk_mirror":
      w(0.13, 0.13, 0.018, t, [0, 0.19, 0], [1.25, 0, 0]), f(0.135, 0.018, a, [0, 0.19, 0], [-0.32, 0, 0]), w(0.016, 0.022, 0.13, s, [0, 0.035, 0.035], [-0.32, 0, 0]);
      break;
    case "artifact_votive":
      w(0.11, 0.07, 0.08, a, [0, 0.05, 0]), w(0.045, 0.05, 0.13, t, [0, 0.14, 0]), n.add(d(new G(0.024, 0.08, 8), c, [0, 0.245, 0]));
      break;
    case "wand_tides":
      u(), h(0.05, t, [-0.11, 0.28, 0], [0.85, 1.25, 0.85]);
      break;
    case "wand_dawn":
      u(), h(0.04, c, [-0.11, 0.275, 0]), f(0.065, 8e-3, t, [-0.11, 0.275, 0]);
      break;
    case "wand_hush":
      u(), f(0.045, 0.014, t, [-0.115, 0.28, 0], [0, 0.5, 0]);
      break;
    default:
      return null;
  }
  return n;
}
const F0 = [Math.PI / 2, 0, 0], ke = () => x("worn_iron", () => new r.MeshStandardMaterial({ color: 5659492, metalness: 0.7, roughness: 0.45 })), ie = () => x("worn_brass", () => new r.MeshStandardMaterial({ color: 11568192, metalness: 0.75, roughness: 0.35 })), ce = () => x("worn_dark", () => new r.MeshStandardMaterial({ color: 3089952, roughness: 0.9 })), Tn = () => x("worn_sole", () => new r.MeshStandardMaterial({ color: 3877405, roughness: 0.88 })), ze = () => x("worn_bone", () => new r.MeshStandardMaterial({ color: 15327176, roughness: 0.6 })), Ct = () => x("worn_glow", () => new r.MeshStandardMaterial({ color: 16767370, emissive: 15897903, emissiveIntensity: 0.9, roughness: 0.4 })), Rt = () => x("worn_pane", () => new r.MeshStandardMaterial({ color: 1520186, roughness: 0.2, metalness: 0.3 }));
function rt() {
  const e = new r.Group();
  return {
    g: e,
    box: (t, n, o, a, s, i) => e.add(d(new g(t, n, o), a, s, i)),
    cyl: (t, n, o, a, s, i, c) => e.add(d(new I(t, n, o, 14), a, s, i, c)),
    ball: (t, n, o, a) => e.add(d(new m(t, 14, 10), n, o, void 0, a)),
    /** The top of a sphere: `cover` 0.5 is half of it. */
    dome: (t, n, o, a = 0.5, s) => e.add(d(new m(t, 16, 10, 0, Math.PI * 2, 0, Math.PI * a), n, o, void 0, s)),
    ring: (t, n, o, a, s, i) => e.add(d(new _(t, n, 8, 20), o, a, s, i)),
    cone: (t, n, o, a, s) => e.add(d(new G(t, n, 10), o, a, s))
  };
}
function Yt(e, t) {
  const n = rt();
  switch (e) {
    case "helm_diver":
      n.dome(0.19, t, [0, 0, 0], 0.72), n.ring(0.078, 0.018, ie(), [0, 0.01, 0.178]), n.cyl(0.074, 0.074, 0.03, Rt(), [0, 0.01, 0.178], F0), n.ring(0.165, 0.022, ie(), [0, -0.115, 0], F0), n.cyl(0.02, 0.028, 0.05, ie(), [0, 0.2, 0]);
      break;
    case "cap_lamplighter":
      n.dome(0.172, t, [0, 0.03, 0], 0.5, [1.04, 0.8, 1.08]), n.cyl(0.13, 0.14, 0.016, ce(), [0, 0.04, 0.115], [0.18, 0, 0], [1, 1, 0.8]), n.box(0.05, 0.06, 0.04, ie(), [0, 0.105, 0.155]), n.ball(0.021, Ct(), [0, 0.105, 0.18]);
      break;
    case "hat_watchman":
      n.dome(0.172, t, [0, 0.03, 0], 0.5, [1, 0.95, 1]), n.cyl(0.19, 0.285, 0.045, t, [0, 0.035, 0]), n.ring(0.178, 0.011, ie(), [0, 0.066, 0], F0);
      break;
    case "helm_pit":
      n.dome(0.176, t, [0, 0.015, 0], 0.52), n.box(0.034, 0.03, 0.3, ce(), [0, 0.18, 0]), n.ring(0.175, 0.014, ce(), [0, 0.015, 0], F0), n.cyl(0.042, 0.036, 0.04, ke(), [0, 0.085, 0.175], F0), n.ball(0.03, Ct(), [0, 0.085, 0.19], [1, 1, 0.5]);
      break;
    case "circlet_rodwright":
      n.ring(0.158, 0.013, t, [0, 0.055, 0], F0), n.g.add(d(new r.OctahedronGeometry(0.036), t, [0, 0.085, 0.158]));
      for (const o of [-0.08, 0.08]) n.cone(0.012, 0.055, t, [o, 0.09, 0.135]);
      break;
    case "mask_court":
      n.g.add(d(new m(0.163, 18, 12, Math.PI * 0.14, Math.PI * 0.72, Math.PI * 0.3, Math.PI * 0.4), ze(), [0, 0, 6e-3]));
      for (const o of [-0.055, 0.055]) n.ball(0.024, Rt(), [o, 0.015, 0.152], [1.25, 0.6, 0.5]);
      n.cone(0.02, 0.05, ze(), [0, -0.02, 0.17], [1.3, 0, 0]), n.ring(0.158, 8e-3, t, [0, 0.03, 0], F0);
      break;
    case "veil_ash":
      n.dome(0.176, t, [0, 0.01, -5e-3], 0.5), n.g.add(d(new I(0.176, 0.225, 0.22, 24, 1, !0, 0.75, Math.PI * 2 - 1.5), zt(t), [0, -0.09, -0.01])), n.ring(0.172, 0.012, ce(), [0, 0.06, 0], F0);
      break;
    case "hood_gloam":
      n.g.add(d(new m(0.19, 20, 14, Math.PI / 2 + 0.66, Math.PI * 2 - 1.32, 0, Math.PI * 0.8), zt(t), [0, 0.015, -0.025], void 0, [1.02, 1.04, 1.12])), n.cone(0.09, 0.2, t, [0, 0.13, -0.15], [-0.9, 0, 0]), n.ball(0.145, x("worn_shadow", () => new r.MeshBasicMaterial({ color: 460300 })), [0, 0, 0.012]);
      break;
    default:
      return null;
  }
  return n.g;
}
const Bt = /* @__PURE__ */ new WeakMap();
function zt(e) {
  let t = Bt.get(e);
  return t || (t = e.clone(), t.side = r.DoubleSide, Bt.set(e, t)), t;
}
function pt(e, t) {
  const n = rt(), o = e === "gauntlets_tanner" || e === "mitts_furnace" || e === "gloves_linesman", a = o ? 0.056 : 0.05;
  n.ball(a, t, [0, 4e-3, 0], [1, 0.95, 0.85]);
  for (let s = 0; s < 4; s++) n.ball(a * 0.36, t, [(s - 1.5) * a * 0.52, -a * (s === 0 || s === 3 ? 0.95 : 1.1), 0.012], [0.85, 1.7, 1]);
  if (n.ball(a * 0.36, t, [a * 0.95, -a * 0.25, 0.022], [0.85, 1.6, 1]), n.cyl(o ? 0.068 : 0.054, 0.048, o ? 0.075 : 0.05, t, [0, 0.055, -0.012], [-0.3, 0, 0]), e === "mitts_rimed" && n.ring(0.055, 0.014, ze(), [0, 0.078, -0.02], [Math.PI / 2 - 0.3, 0, 0]), e === "mitts_furnace" && n.box(0.07, 0.05, 0.02, ce(), [0, 0, 0.045]), e === "wraps_fighter") for (const s of [-0.02, 0.012, 0.045]) n.ring(0.053, 7e-3, ze(), [0, s, 0], [Math.PI / 2 + 0.25, 0, 0]);
  if (e === "gloves_linesman" && n.ring(0.066, 9e-3, ie(), [0, 0.085, -0.022], [Math.PI / 2 - 0.3, 0, 0]), e === "grips_pikeman" && n.box(0.085, 0.026, 0.03, ke(), [0, -0.012, 0.036]), e === "gloves_cutpurse") for (const s of [-0.025, 0, 0.025]) n.ball(0.014, ze(), [s, -0.078, 0.014]);
  if (e === "gloves_herbalist") for (const s of [-0.02, 0.02]) n.cone(0.014, 0.05, t, [s, 0.1, 0.02], [0.5, 0, s * 12]);
  return n.g;
}
function Xt(e, t) {
  const n = rt();
  if (e === "sandals_pilgrim") {
    n.box(0.1, 0.018, 0.17, Tn(), [0, -0.082, 0.026]);
    for (const a of [0, 0.055]) n.ring(0.052, 9e-3, t, [0, -0.052, a], void 0, [1, 0.75, 1]);
    return n.ring(0.056, 8e-3, t, [0, 0, 0], F0), n.g;
  }
  const o = e === "waders_cistern" ? 0.15 : e === "slippers_duelling" ? 0 : 0.085;
  if (n.ball(0.058, t, [0, -0.052, 0.034], [0.98, 0.62, 1.55]), o && n.cyl(o > 0.1 ? 0.074 : 0.066, 0.056, o, t, [0, o / 2 - 0.04, 0]), (e === "boots_hobnailed" || e === "boots_sapper") && n.box(0.108, e === "boots_sapper" ? 0.032 : 0.02, 0.176, e === "boots_sapper" ? t : ke(), [0, -0.084, 0.028]), e === "boots_hobnailed" && n.ball(0.034, ke(), [0, -0.055, 0.1], [1.2, 0.8, 0.8]), e === "boots_courier") for (const a of [-1, 1]) n.cone(0.026, 0.11, ze(), [a * 0.078, 0.03, -0.035], [-0.9, 0, a * -0.5]);
  return e === "boots_gravedigger" && n.ring(0.066, 0.012, ce(), [0, 0.04, 0], F0), e === "waders_cistern" && n.ring(0.074, 0.01, ce(), [0, 0.108, 0], F0), e === "soles_soft" && n.ring(0.066, 0.014, t, [0, 0.03, 0], F0), e === "slippers_duelling" && n.ball(0.016, ie(), [0, -0.022, 0.085]), n.g;
}
function Gn(e, t, n) {
  const o = new r.Group();
  if (o.name = `ground:${e}`, t === "head") {
    const s = Yt(e, n);
    return s ? (s.position.y = e === "helm_diver" ? 0.15 : e === "mask_court" ? 0.13 : 0.1, e === "mask_court" && (s.rotation.x = -0.35), s.scale.setScalar(0.92), o.add(s), o) : null;
  }
  if (t === "hands" || t === "feet") {
    for (const s of [-1, 1]) {
      const i = t === "hands" ? pt(e, n) : Xt(e, n);
      t === "hands" ? (i.position.set(s * 0.085, 0.075, s * 0.02), i.rotation.set(-1.15, s * 0.25, 0)) : (i.position.set(s * 0.085, 0.13, s * 0.02 - 0.03), i.rotation.y = s * 0.16), i.scale.setScalar(1.35), o.add(i);
    }
    return o;
  }
  const a = rt();
  switch (e) {
    case "artifact_rimeheart":
      a.g.add(d(new r.IcosahedronGeometry(0.105, 0), n, [-0.035, 0.19, 0], [0.3, 0.2, 0])), a.g.add(d(new r.IcosahedronGeometry(0.085, 0), n, [0.06, 0.175, 0.01], [0.6, 0.9, 0])), a.cone(0.085, 0.16, n, [5e-3, 0.085, 0], [Math.PI, 0, 0]);
      break;
    case "artifact_coilspring":
      for (let s = 0; s < 5; s++) a.ring(0.085 - s * 8e-3, 0.013, n, [0, 0.05 + s * 0.045, 0], [Math.PI / 2 + 0.14, 0, 0]);
      a.cyl(0.016, 0.016, 0.28, ke(), [0, 0.15, 0]), a.ball(0.03, ie(), [0, 0.3, 0]);
      break;
    case "artifact_adderstone":
      a.ring(0.085, 0.052, x("worn_pebble", () => new r.MeshStandardMaterial({ color: 6253394, roughness: 0.75 })), [0, 0.13, 0], [0.25, 0, 0], [1.1, 0.95, 0.8]), a.ring(0.052, 0.01, n, [0, 0.142, 0.03], [0.25, 0, 0]), a.ring(0.1, 7e-3, ce(), [0, 0.225, 0]);
      break;
    case "artifact_still_head":
      a.ball(0.1, n, [0, 0.12, 0], [1, 0.85, 1]), a.cyl(0.026, 0.055, 0.1, n, [0, 0.23, 0]), a.cyl(0.014, 0.024, 0.2, n, [0.09, 0.235, 0], [0, 0, -1.95]), a.ring(0.098, 0.01, ke(), [0, 0.075, 0], F0);
      break;
    case "artifact_gallows_token":
      a.cyl(0.115, 0.115, 0.024, x("worn_lead", () => new r.MeshStandardMaterial({ color: 8357263, metalness: 0.4, roughness: 0.6 })), [0, 0.14, 0], [1.2, 0, 0]), a.ring(0.115, 0.013, n, [0, 0.14, 0], [-0.37, 0, 0]), a.box(0.016, 0.12, 0.012, n, [-0.03, 0.142, 0.018], [-0.37, 0, 0]), a.box(0.075, 0.016, 0.012, n, [0, 0.195, -2e-3], [-0.37, 0, 0]);
      break;
    case "artifact_plumb_bob":
      a.cone(0.062, 0.17, n, [0, 0.12, 0], [Math.PI, 0, 0]), a.cyl(0.03, 0.062, 0.035, ie(), [0, 0.222, 0]), a.ring(0.022, 7e-3, ke(), [0, 0.258, 0]), a.cyl(4e-3, 4e-3, 0.1, ce(), [0, 0.32, 0]);
      break;
    default:
      return null;
  }
  return o.add(a.g), o;
}
const xe = 0.6, Me = 0.4, W0 = 0.032, Ae = 0.035, Xe = 0.3, fe = xe + 0.012, B0 = Me + 0.012, $0 = 0.03, nt = 0.1, An = 0.022, Le = 0.024, Z0 = 0.185, Cn = [Xe, -Me / 2 - 6e-3], ot = -1.82, Zt = -0.82, N0 = (B0 * B0 / 4 + nt * nt) / (2 * nt), q0 = Math.asin(B0 / 2 / N0), T0 = 6e-3 + Me / 2, Rn = $0 + nt - N0, be = 0.16, at = 0.4, Kt = 0.5, Do = be + at + Kt, Eo = be + 0.05;
function Wo(e) {
  if (e <= 0) return 0;
  const t = -0.06;
  if (e < be) {
    const a = e / be;
    return t * (a * a * (3 - 2 * a)) + Math.sin(a * Math.PI) * -0.012;
  }
  const n = -0.07;
  if (e < be + at) {
    const a = (e - be) / at, s = a * a * (2 - a);
    return t + (ot + n - t) * s;
  }
  const o = e - be - at;
  return o >= Kt ? ot : ot + n * Math.exp(-7 * o) * Math.cos(o * 19);
}
let Je = null;
function Lt(e, t, n) {
  const o = Math.PI * 2;
  return Math.sin(o * (e * 2 + n * 0.37) + Math.sin(o * (t * 1 + n)) * 1.3) * 0.5 + Math.sin(o * (e * 5 + t * 1 + n * 1.7)) * 0.3 + Math.sin(o * (e * 11 - t * 2 + n * 2.3)) * 0.2;
}
function Bn() {
  if (Je) return Je;
  const e = 256, t = 256, n = new Uint8Array(e * t * 4), o = new Uint8Array(e * t * 4), a = new Float32Array(e * t), s = new Float32Array(e * t);
  let i = 7;
  const c = () => (i = i * 16807 % 2147483647) / 2147483647, l = Array.from({ length: 5 }, () => ({ u: c(), v: c(), r: 0.025 + c() * 0.03 })), w = new Float32Array(t);
  for (let f = 0; f < t; f++) w[f] = c();
  for (let f = 0; f < 2; f++) for (let u = 0; u < t; u++) w[u] = (w[u] * 2 + w[(u + 1) % t] + w[(u + t - 1) % t]) / 4;
  for (let f = 0; f < t; f++)
    for (let u = 0; u < e; u++) {
      const M = u / e, p = f / t;
      let y = Lt(M, p, 1) * 6e-3 + Lt(M * 0.5, p, 4) * 4e-3, v = 0;
      for (const R of l) {
        let H = M - R.u, L = p - R.v;
        H -= Math.round(H), L -= Math.round(L);
        const W = Math.hypot(H * 0.45, L);
        if (W < R.r * 3) {
          const E = Math.max(0, 1 - W / (R.r * 3));
          y += (L >= 0 ? 1 : -1) * E * E * R.r * 0.7, W < R.r * 0.45 && (v = Math.max(v, 1 - W / (R.r * 0.45)));
        }
      }
      const b = p + y, k = w[(Math.floor(b * t) % t + t) % t], T = Math.pow(Math.abs(Math.sin(b * 19 * Math.PI + k * 2.2)), 14), S = Math.sin(Math.PI * 2 * p * 3 + 0.7) * 0.5 + Math.sin(Math.PI * 2 * p * 7 + 2.1) * 0.25, P = c(), A = 0.8 + S * 0.07 + (k - 0.5) * 0.22 - T * 0.13 - v * 0.3 + (P - 0.5) * 0.04;
      s[f * e + u] = A, a[f * e + u] = 0.6 + (k - 0.5) * 0.3 - T * 0.25 - v * 0.2 + (P - 0.5) * 0.05;
    }
  for (let f = 0; f < 46; f++) {
    const u = c() * e, M = c() * t, p = 8 + c() * 40, y = (c() - 0.5) * 0.9, v = c() < 0.7;
    for (let b = 0; b < p; b++) {
      const k = Math.floor(u + Math.cos(y) * b + e) % e, S = Math.floor(M + Math.sin(y) * b + t) % t * e + k;
      s[S] += v ? 0.1 : -0.1, a[S] -= 0.18;
    }
  }
  for (let f = 0; f < t; f++) {
    const u = (f + t - 1 & t - 1) * e, M = f * e, p = (f + 1 & t - 1) * e;
    for (let y = 0; y < e; y++) {
      const v = M + y, b = v * 4, k = s[v] < 0 ? 0 : s[v] > 1 ? 1 : s[v];
      n[b] = 255 * k + 0.5 | 0, n[b + 1] = 255 * k * 0.93 + 0.5 | 0, n[b + 2] = 255 * k * 0.84 + 0.5 | 0, n[b + 3] = 255;
      const T = y + e - 1 & e - 1, S = y + 1 & e - 1, P = (a[M + T] - a[M + S]) * 2.2, A = (a[u + y] - a[p + y]) * 2.2, R = 1 / Math.sqrt(P * P + A * A + 1);
      o[b] = (P * R * 0.5 + 0.5) * 255 + 0.5 | 0, o[b + 1] = (A * R * 0.5 + 0.5) * 255 + 0.5 | 0, o[b + 2] = (R * 0.5 + 0.5) * 255 + 0.5 | 0, o[b + 3] = 255;
    }
  }
  const h = (f, u) => {
    const M = new r.DataTexture(f, e, t, r.RGBAFormat);
    return M.wrapS = M.wrapT = r.RepeatWrapping, M.magFilter = r.LinearFilter, M.minFilter = r.LinearMipmapLinearFilter, M.generateMipmaps = !0, M.anisotropy = 4, u && (M.colorSpace = r.SRGBColorSpace), M.needsUpdate = !0, M;
  };
  return Je = { map: h(n, !0), normal: h(o, !1) }, Je;
}
function zn() {
  const e = Bn();
  return {
    oak: x("chest_oak", () => new r.MeshStandardMaterial({ color: 8808522, map: e.map, normalMap: e.normal, normalScale: new r.Vector2(0.55, 0.55), roughness: 0.82 })),
    darkOak: x("chest_oak_dark", () => new r.MeshStandardMaterial({ color: 5126696, map: e.map, normalMap: e.normal, normalScale: new r.Vector2(0.45, 0.45), roughness: 0.9 })),
    // forged iron, blackened and dull: enough metalness to catch a torch, rough enough not to shine
    iron: x("chest_iron", () => new r.MeshStandardMaterial({ color: 5592666, metalness: 0.6, roughness: 0.5 })),
    // weathered bronze, not polished gold
    bronze: x("chest_bronze", () => new r.MeshStandardMaterial({ color: 9861194, metalness: 0.68, roughness: 0.42 })),
    hole: x("chest_keyhole", () => new r.MeshBasicMaterial({ color: 657414 }))
  };
}
function Ln() {
  return {
    flesh: x("mimic_flesh", () => new r.MeshStandardMaterial({ color: 3804436, roughness: 0.4 })),
    gum: x("mimic_gum", () => new r.MeshStandardMaterial({ color: 8005168, roughness: 0.34 })),
    tongue: x("mimic_tongue2", () => new r.MeshStandardMaterial({ color: 9316918, roughness: 0.3 })),
    tooth: x("mimic_tooth", () => new r.MeshStandardMaterial({ color: 13812894, roughness: 0.45 })),
    eye: x("mimic_eye", () => new r.MeshStandardMaterial({ color: 16734780, emissive: 14168092, emissiveIntensity: 1.3, roughness: 0.3 }))
  };
}
function mt(e, t, n) {
  const o = e.attributes.position, a = e.attributes.normal, s = new Float32Array(o.count * 2), i = n * 0.618 % 1, c = n * 0.371 % 1;
  for (let l = 0; l < o.count; l++) {
    const w = [o.getX(l), o.getY(l), o.getZ(l)], h = [Math.abs(a.getX(l)), Math.abs(a.getY(l)), Math.abs(a.getZ(l))], f = t === "x" ? 0 : 2, u = t === "x" ? 2 : 0, M = h[1] >= h[u] ? w[u] : w[1];
    s[l * 2] = w[f] / 0.62 + i, s[l * 2 + 1] = M / 0.26 + c;
  }
  return e.setAttribute("uv", new r.BufferAttribute(s, 2)), e;
}
function Q(e, t, n = 0, o = 0, a = 0) {
  const s = new r.Mesh(e, t);
  return s.position.set(n, o, a), s;
}
function Ce(e, t, n, o, a, s, i, c, l) {
  const w = new g(t, n, o);
  return w.translate(a, s, i), Q(mt(w, c, l), e);
}
function Ze(e, t) {
  return [T0 + Math.sin(e) * t, Rn + Math.cos(e) * t];
}
function ht(e, t, n, o, a, s, i) {
  const c = Math.max(3, Math.ceil((t - e) / 0.07)), l = new r.Shape();
  i = Math.max(i, 8e-4);
  const w = i;
  for (let f = 0; f <= c; f++) {
    const u = e + w / o + (t - e - 2 * w / o) * f / c, [M, p] = Ze(u, o - w);
    f === 0 ? l.moveTo(M, p) : l.lineTo(M, p);
  }
  for (let f = c; f >= 0; f--) {
    const u = e + w / n + (t - e - 2 * w / n) * f / c, [M, p] = Ze(u, n + w);
    l.lineTo(M, p);
  }
  l.closePath();
  const h = new r.ExtrudeGeometry(l, {
    depth: Math.max(1e-3, a - 2 * i),
    bevelEnabled: !0,
    bevelThickness: i,
    bevelSize: i,
    bevelSegments: 1,
    curveSegments: 1
  });
  return h.translate(0, 0, -(a - 2 * i) / 2), h.rotateY(-Math.PI / 2), h.translate(s, 0, 0), Dn(h);
}
function Dn(e) {
  e.deleteAttribute("uv");
  const t = $t(e, 0.6);
  return e.dispose(), t;
}
function En(e, t) {
  const o = new r.Shape(), a = T0 - B0 / 2 + 4e-3, s = T0 + B0 / 2 - 4e-3;
  o.moveTo(a, 4e-3), o.lineTo(s, 4e-3);
  const i = 14;
  for (let l = 0; l <= i; l++) {
    const w = q0 - 2 * q0 * l / i, [h, f] = Ze(w, N0 - 4e-3);
    o.lineTo(Math.min(s, Math.max(a, h)), Math.max($0, f));
  }
  o.closePath();
  const c = new r.ExtrudeGeometry(o, { depth: e - 2 * 4e-3, bevelEnabled: !0, bevelThickness: 4e-3, bevelSize: 4e-3, bevelSegments: 1, curveSegments: 1 });
  return c.translate(0, 0, -0.016 / 2), c.rotateY(-Math.PI / 2), c.translate(t, 0, 0), $t(c, 0.6);
}
const Wn = () => new r.SphereGeometry(65e-4, 7, 3, 0, Math.PI * 2, 0, Math.PI / 2);
function ue(e, t, n, o, a) {
  const s = new r.Mesh(Wn(), e);
  return s.position.set(t, n, o), a === "z+" ? s.rotation.x = Math.PI / 2 : a === "z-" ? s.rotation.x = -Math.PI / 2 : a === "x+" ? s.rotation.z = -Math.PI / 2 : a === "x-" && (s.rotation.z = Math.PI / 2), s;
}
function Dt(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e.children) {
    const o = n;
    !o.isMesh || o.children.length || Object.keys(o.userData).length || Array.isArray(o.material) || (t.get(o.material) ?? t.set(o.material, []).get(o.material)).push(o);
  }
  for (const [n, o] of t) {
    if (o.length < 2) continue;
    const a = o.map((c) => {
      c.updateMatrix();
      let l = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone();
      for (const w of Object.keys(l.attributes)) w !== "position" && w !== "normal" && w !== "uv" && l.deleteAttribute(w);
      return l.attributes.uv || l.setAttribute("uv", new r.BufferAttribute(new Float32Array(l.attributes.position.count * 2), 2)), l.applyMatrix4(c.matrix), l;
    }), s = On(a);
    for (const c of o)
      e.remove(c), c.geometry.dispose();
    for (const c of a) c.dispose();
    const i = new r.Mesh(s, n);
    i.castShadow = !0, i.receiveShadow = !0, e.add(i);
  }
}
function On(e) {
  let t = 0;
  for (const c of e) t += c.attributes.position.count;
  const n = new Float32Array(t * 3), o = new Float32Array(t * 3), a = new Float32Array(t * 2);
  let s = 0;
  for (const c of e) {
    const l = c.attributes.position.count;
    n.set(c.attributes.position.array, s * 3), o.set(c.attributes.normal.array, s * 3), a.set(c.attributes.uv.array, s * 2), s += l;
  }
  const i = new r.BufferGeometry();
  return i.setAttribute("position", new r.BufferAttribute(n, 3)), i.setAttribute("normal", new r.BufferAttribute(o, 3)), i.setAttribute("uv", new r.BufferAttribute(a, 2)), i.computeBoundingSphere(), i;
}
function Jt(e = {}) {
  const t = zn(), n = new r.Group();
  n.name = "chest";
  const o = new r.Group(), a = xe / 2, s = Me / 2, i = Xe - Ae;
  let c = 1;
  o.add(Ce(t.darkOak, xe + 0.03, 0.026, Me + 0.03, 0, 0.022, 0, "x", c++));
  for (const P of [-1, 1]) for (const A of [-1, 1]) o.add(Ce(t.darkOak, 0.075, 0.03, 0.075, P * (a - 0.02), 0.015, A * (s - 0.02), "x", c++));
  o.add(Ce(t.darkOak, xe - 2 * W0, 0.022, Me - 2 * W0, 0, Ae + 0.011, 0, "x", c++));
  const l = 3, w = 3e-3, h = (i - w * (l - 1)) / l;
  for (let P = 0; P < l; P++) {
    const A = Ae + h / 2 + P * (h + w);
    for (const R of [-1, 1]) o.add(Ce(t.oak, xe, h, W0, 0, A, R * (s - W0 / 2), "x", c++));
    for (const R of [-1, 1]) o.add(Ce(t.oak, W0, h, Me - 2 * W0 + 2e-3, R * (a - W0 / 2), A, 0, "z", c++));
  }
  const f = 4e-3, u = 0.05;
  for (const P of [-1, 1]) for (const A of [-1, 1]) {
    o.add(Q(new g(u, i + 4e-3, f), t.iron, P * (a - u / 2 + 2e-3), Ae + i / 2, A * (s + f / 2))), o.add(Q(new g(f, i + 4e-3, u), t.iron, P * (a + f / 2), Ae + i / 2, A * (s - u / 2 + 2e-3)));
    for (const R of [0.07, 0.165, 0.26])
      o.add(ue(t.iron, P * (a - u / 2 + 6e-3), R, A * (s + f), A > 0 ? "z+" : "z-")), o.add(ue(t.iron, P * (a + f), R, A * (s - u / 2 + 6e-3), P > 0 ? "x+" : "x-"));
  }
  for (const P of [-1, 1]) for (const A of [-1, 1]) {
    o.add(Q(new g(0.032, i, f), t.iron, P * Z0, Ae + i / 2, A * (s + f / 2)));
    for (const R of [0.075, 0.17]) o.add(ue(t.iron, P * Z0, R, A * (s + f), A > 0 ? "z+" : "z-"));
  }
  o.add(Q(new g(xe - 0.1, 0.014, f), t.iron, 0, Xe - 9e-3, s + f / 2));
  const M = 0.238;
  o.add(Q(new g(0.082, 0.088, 8e-3), t.bronze, 0, M, s + 6e-3)), o.add(Q(new I(0.041, 0.041, 8e-3, 18, 1, !1, -Math.PI / 2, Math.PI), t.bronze, 0, M - 0.044, s + 6e-3)), o.children[o.children.length - 1].rotation.x = Math.PI / 2;
  for (const P of [-1, 1]) for (const A of [-1, 1]) o.add(ue(t.bronze, P * 0.03, M + A * 0.033, s + 0.01, "z+"));
  o.add(Q(new I(9e-3, 9e-3, 4e-3, 10), t.hole, 0, M - 0.01, s + 0.0105)), o.children[o.children.length - 1].rotation.x = Math.PI / 2, o.add(Q(new r.BoxGeometry(7e-3, 0.02, 4e-3), t.hole, 0, M - 0.024, s + 0.0105)), o.add(Q(new g(0.012, 0.022, 0.016), t.iron, 0, Xe - 0.026, s + 0.014));
  const [p, y] = Cn;
  for (const P of [-1, 1]) {
    o.add(Q(new g(0.05, 0.07, f), t.iron, P * Z0, p - 0.036, -s - f / 2 - 1e-3));
    for (const A of [-0.022, 0.022]) {
      const R = Q(new I(0.0105, 0.0105, 0.018, 10), t.iron, P * Z0 + A, p, y);
      R.rotation.z = Math.PI / 2, o.add(R);
    }
    o.add(ue(t.iron, P * Z0, p - 0.05, -s - f - 1e-3, "z-"));
  }
  const v = new r.Group();
  v.name = "chestLid", v.position.set(0, p, y);
  const b = fe - 2 * Le;
  for (const P of [T0 - B0 / 2 + W0 / 2, T0 + B0 / 2 - W0 / 2]) v.add(Ce(t.oak, b + 2e-3, $0, W0, 0, $0 / 2, P, "x", c++));
  const k = 5, T = 35e-4 / N0;
  for (let P = 0; P < k; P++) {
    const A = -q0 + 2 * q0 * P / k + T / 2, R = -q0 + 2 * q0 * (P + 1) / k - T / 2, H = ht(A, R, N0 - An, N0, b + 4e-3, 0, 3e-3);
    v.add(Q(mt(H, "x", c++), t.oak));
  }
  for (const P of [-1, 1]) {
    v.add(Q(mt(En(Le, P * (fe / 2 - Le / 2)), "z", c++), t.oak)), v.add(Q(ht(-q0 - 0.02, q0 + 0.02, N0 - 0.03, N0 + 4e-3, f + 2e-3, P * (fe / 2 + 1e-3), 0), t.iron));
    for (const A of [-0.6, 0, 0.6].map((R) => R * q0)) {
      const [R, H] = Ze(A, N0 - 0.015);
      v.add(ue(t.iron, P * (fe / 2 + 4e-3), H, R, P > 0 ? "x+" : "x-"));
    }
    for (const A of [T0 - B0 / 2 - f / 2, T0 + B0 / 2 + f / 2]) v.add(Q(new g(0.05, $0 + 4e-3, f), t.iron, P * (fe / 2 - 0.023), $0 / 2, A));
  }
  for (const P of [-1, 1]) {
    v.add(Q(ht(-q0 - 0.015, q0 + 0.015, N0 - 1e-3, N0 + 45e-4, 0.032, P * Z0, 0), t.iron)), v.add(Q(new g(0.032, $0 + 4e-3, f), t.iron, P * Z0, $0 / 2, T0 + B0 / 2 + f / 2)), v.add(Q(new g(0.032, $0 + 4e-3, f), t.iron, P * Z0, $0 / 2, T0 - B0 / 2 - f / 2));
    const A = Q(new I(0.0105, 0.0105, 0.024, 10), t.iron, P * Z0, 0, 0);
    A.rotation.z = Math.PI / 2, v.add(A), v.add(Q(new g(0.024, f, 0.014), t.iron, P * Z0, 4e-3, 6e-3));
    for (const R of [-0.75, -0.25, 0.25, 0.75].map((H) => H * q0)) {
      const [H, L] = Ze(R, N0 + 45e-4), W = ue(t.iron, P * Z0, L, H, "y+");
      W.rotation.x = R, v.add(W);
    }
  }
  const S = T0 + B0 / 2;
  return v.add(Q(new g(0.034, 0.064, 6e-3), t.bronze, 0, $0 - 0.03, S + 7e-3)), v.add(Q(new g(0.014, 0.012, 7e-3), t.hole, 0, -0.026, S + 75e-4)), v.add(ue(t.bronze, 0, $0 - 0.01, S + 0.01, "z+")), e.mouth && Fn(o, v, e.eyeMat), Dt(o), Dt(v), n.add(o, v), n.userData.chestLid = v, { root: n, lid: v };
}
function Fn(e, t, n) {
  const o = Ln(), a = xe / 2 - W0, s = Me / 2 - W0;
  let i = 3;
  const c = () => (i = (i * 9301 + 49297) % 233280) / 233280, l = (k, T, S, P, A, R, H, L = 0) => {
    const W = Q(new m(T, 14, 10), k, S, P, A);
    return W.scale.set(...R), W.rotation.x = L, H.add(W), W;
  };
  l(o.flesh, 0.2, 0, 0.13, 0, [a / 0.2, 0.42, s / 0.2], e);
  const w = 0.02, h = Xe - 0.012, f = Q(new I(w, w, a * 2 - 0.01, 10), o.gum, 0, h, s - 0.012);
  f.rotation.z = Math.PI / 2, f.scale.set(1, 1, 0.8), e.add(f);
  for (const k of [-1, 1]) {
    const T = Q(new I(w, w, s * 1.7, 10), o.gum, k * (a - 0.012), h, 0.01);
    T.rotation.x = Math.PI / 2, e.add(T);
  }
  const u = (k, T, S, P, A, R, H, L = 0) => {
    const W = Q(new r.ConeGeometry(R, A, 6), o.tooth, T, S + (H ? -A / 2 : A / 2), P);
    H && (W.rotation.x = Math.PI), W.rotation.z = L, k.add(W);
    const E = Q(new r.SphereGeometry(R * 1.7, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), o.gum, T, S, P);
    E.scale.set(1, 0.6, 1), k.add(E);
  };
  for (let k = 0; k < 9; k++) {
    if (k === 4) continue;
    const T = -a + 0.03 + k * (a * 2 - 0.06) / 8, S = k === 0 || k === 8 || k === 3 || k === 5;
    u(e, T, h + 8e-3, s - 0.012, S ? 0.07 : 0.04 + c() * 0.018, S ? 0.016 : 0.011, !1, (c() - 0.5) * 0.3);
  }
  for (const k of [-1, 1]) for (let T = 0; T < 3; T++) u(e, k * (a - 0.012), h + 8e-3, -0.09 + T * 0.09, 0.035 + c() * 0.015, 0.01, !1, k * 0.15);
  const M = new r.CatmullRomCurve3([
    new r.Vector3(0.01, 0.2, -0.09),
    new r.Vector3(0.015, 0.25, 0),
    new r.Vector3(0.02, 0.3, 0.1),
    new r.Vector3(0.02, 0.322, 0.185),
    new r.Vector3(0.025, 0.3, 0.225),
    new r.Vector3(0.03, 0.255, 0.235)
  ]), p = 14;
  for (let k = 0; k <= p; k++) {
    const T = k / p, S = M.getPointAt(T), P = M.getTangentAt(T), A = 0.085 - 0.045 * T, R = Q(new r.SphereGeometry(A, 12, 8), o.tongue, S.x, S.y, S.z);
    R.scale.set(1, 0.38, 0.9), R.rotation.x = -Math.atan2(P.y, P.z), e.add(R);
  }
  l(o.flesh, 0.2, 0, 0.058, T0, [(fe / 2 - Le) / 0.2, 0.22, 0.15 / 0.2], t);
  const y = T0 + B0 / 2 - W0 - 0.01, v = Q(new I(w, w, fe - 2 * Le - 0.01, 10), o.gum, 0, 4e-3, y);
  v.rotation.z = Math.PI / 2, t.add(v);
  for (const k of [-1, 1]) {
    const T = Q(new I(w * 0.9, w * 0.9, B0 * 0.75, 10), o.gum, k * (fe / 2 - Le - 0.01), 4e-3, T0 + 0.02);
    T.rotation.x = Math.PI / 2, t.add(T);
  }
  for (let k = 0; k < 8; k++) {
    const T = -a + 0.05 + k * (a * 2 - 0.1) / 7, S = k === 1 || k === 6;
    u(t, T, -4e-3, y + 4e-3, S ? 0.075 : 0.042 + c() * 0.02, S ? 0.016 : 0.011, !0, (c() - 0.5) * 0.3);
  }
  const b = n ?? o.eye;
  for (const k of [-1, 1])
    l(o.gum, 0.03, k * 0.1, 0.03, T0 - 0.03, [1.25, 0.7, 1.1], t), l(b, 0.021, k * 0.1, 0.016, T0 - 0.026, [1, 0.85, 1], t);
}
const B = (e, t, n = 0.7, o = 0, a = {}) => x(`mm_${e}`, () => new r.MeshStandardMaterial({ color: t, roughness: n, metalness: o, ...a })), U = (e, t = 1.4) => x(`mm_glow_${e}_${t}`, () => new r.MeshStandardMaterial({ color: e, emissive: e, emissiveIntensity: t, roughness: 0.4 })), J = () => x("mm_void", () => new r.MeshBasicMaterial({ color: 460812 })), K0 = () => B("steel", 11450564, 0.32, 0.78), a0 = () => B("dark_iron", 3883080, 0.48, 0.7), ne = () => B("gold", 14725184, 0.26, 0.85), y0 = () => B("leather", 4861725, 0.86), E0 = () => B("dark_cloth", 2367530, 0.92), ve = () => B("wood", 5978654, 0.85), C0 = () => B("skin", 14264712, 0.72), Ie = () => B("bone", 15262415, 0.62), Ve = () => B("tooth", 16315363, 0.35), wt = () => B("stone", 7038560, 0.95), M0 = (e, t) => e ? new r.Color(e).getHex() : t;
function j(e) {
  e(-1), e(1);
}
function J0(e, t, n, o, a = {}, s) {
  const i = a.x ?? 0.085, c = a.hip ?? 0.34, l = a.knee ?? 0.18, w = a.r ?? 0.05, h = a.bend ?? 0.025, f = a.spread ?? 0.01, u = a.stride ?? 0;
  j((M) => {
    const p = e.children.length, y = u * M, v = [M * (i + f * 0.5), l, y + h], b = [M * (i + f), 0.07, y];
    e.add(...$(t, [M * i, c, 0], v, w, w * 0.86)), e.add(z(n, v, b, w * 0.86, w * 0.7)), e.add(d(new m(w * 1, 12, 8), o, [b[0], 0.042, y + 0.028], void 0, [0.95, 0.72, 1.55])), s?.attach(M < 0 ? "legL" : "legR", [M * i, c, 0], e.children.slice(p));
  });
}
function P0(e, t, n, o, a, s, i, c = 0.04) {
  e.add(...$(t, a, s, c * 1.15, c)), e.add(z(n, s, i, c, c * 0.82)), e.add(d(new m(c * 1.15, 10, 8), o, i, void 0, [1, 1.05, 1.1]));
}
function S0(e, t, n, o, a) {
  const s = e.body.children.length;
  o(), e.rig?.attach(t, n, e.body.children.slice(s), a);
}
function d0(e, t, n, o, a, s = 0.02, i = 1) {
  j((c) => e.add(d(new m(s, 10, 8), t, [c * a, n, o], [0, 0, c * 0.25], [1.2, i, 0.7])));
}
function Pe(e, t, n, o = {}) {
  const a = o.hem ?? 0.27, s = o.height ?? 0.66, i = o.hunch ?? 0;
  e.add(d(_e([[a, 0], [a * 0.93, 0.08], [a * 0.72, s * 0.45], [0.15, s * 0.82], [0.12, s * 0.95], [0.05, s]], 8, 0.028), t)), e.add(d(new _(a * 0.97, 0.018, 8, 32), n, [0, 0.02, 0], [Math.PI / 2, 0, 0], [1, 1, 0.8])), e.add(d(q([[0.19, s * 0.74], [0.17, s * 0.84], [0.1, s * 0.95]], 22), t)), e.add(d(new _(0.13, 0.014, 8, 24), n, [0, s * 0.6, 0], [Math.PI / 2 - 0.08, 0, 0]));
  const c = [0, s + 0.1, 0.02 + i];
  return e.add(d(new m(0.13, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.78), t, c, [-0.35 - i, 0, 0], [1, 1.08, 1.1])), o.pointed && e.add(d(new G(0.085, 0.2, 14), t, [0, c[1] + 0.12, c[2] - 0.05], [-0.5, 0, 0])), e.add(d(new m(0.092, 14, 10), J(), [0, c[1] - 0.015, c[2] + 0.075], void 0, [1, 1.05, 0.7])), c;
}
function k0(e, t, n, o, a, s = 0.05) {
  e.add(z(t, o, a, s * 0.8, s * 1.25)), e.add(d(new m(s * 0.75, 10, 8), n, [a[0], a[1] - 0.03, a[2] + 0.02]));
}
function Hn(e) {
  const t = jn[e.enemy.kind];
  return t ? (t(e), !0) : !1;
}
const jn = {
  skeleton(e) {
    const { body: t, main: n } = e;
    t.add(d(new m(0.12, 18, 14), n, [0, 0.82, 0.02], void 0, [0.9, 0.95, 1])), S0(e, "jaw", [0, 0.75, 0.02], () => t.add(d(new g(0.12, 0.05, 0.1), n, [0, 0.725, 0.07]))), t.add(d(new g(0.1, 0.022, 0.02), Ve(), [0, 0.752, 0.118])), j((o) => {
      t.add(d(new m(0.034, 10, 8), J(), [o * 0.046, 0.825, 0.098], void 0, [1, 0.9, 0.55])), t.add(d(new m(0.011, 8, 6), U(6809849, 2), [o * 0.046, 0.823, 0.115]));
    }), t.add(d(new G(0.016, 0.03, 3), J(), [0, 0.785, 0.118], [Math.PI, 0, 0]));
    for (let o = 0; o < 7; o++) t.add(d(new m(0.024, 10, 8), n, [0, 0.39 + o * 0.045, -0.04], void 0, [1.1, 0.7, 1]));
    for (let o = 0; o < 4; o++) {
      const a = 0.115 - o * 0.012;
      t.add(d(new _(a, 0.012, 6, 18, Math.PI * 1.25), n, [0, 0.62 - o * 0.055, -0.01], [Math.PI / 2, 0, -Math.PI * 0.125], [1, 0.82, 1]));
    }
    t.add(d(new g(0.03, 0.16, 0.02), n, [0, 0.56, 0.085])), t.add(...$(n, [-0.15, 0.645, -0.01], [0.15, 0.645, -0.01], 0.018)), t.add(d(new _(0.075, 0.022, 8, 18), n, [0, 0.37, -0.01], [Math.PI / 2 - 0.2, 0, 0], [1.2, 1, 1])), j((o) => {
      const a = t.children.length;
      t.add(...$(n, [o * 0.075, 0.36, 0], [o * 0.085, 0.2, 0.02], 0.022, 0.026)), t.add(...$(n, [o * 0.085, 0.2, 0.02], [o * 0.085, 0.045, 0], 0.02, 0.018)), t.add(d(new g(0.055, 0.03, 0.11), n, [o * 0.085, 0.018, 0.03])), e.rig?.attach(o < 0 ? "legL" : "legR", [o * 0.075, 0.36, 0], t.children.slice(a));
    }), t.add(d(q([[0.17, 0.56], [0.15, 0.65], [0.09, 0.68]], 14), E0(), [0, 0, -0.01])), t.add(d(_e([[0.15, 0.24], [0.12, 0.34], [0.09, 0.4]], 5, 0.018, 14), E0(), [0, 0, -0.01])), S0(e, "armR", [0.16, 0.64, -0.01], () => {
      t.add(...$(n, [0.16, 0.64, -0.01], [0.21, 0.5, 0.05], 0.02, 0.018)), t.add(...$(n, [0.21, 0.5, 0.05], [0.2, 0.42, 0.18], 0.017, 0.015)), t.add(d(new m(0.028, 10, 8), n, [0.2, 0.41, 0.2]));
      const o = B("rust_steel", 9077112, 0.55, 0.55), a = d(re(0.44, 0.055, 0.012, 0.08), o, [0.2, 0.43, 0.22], [1.05, 0, 0]);
      t.add(a, d(new g(0.13, 0.022, 0.03), a0(), [0.2, 0.42, 0.2], [1.05, 0, 0])), t.add(z(y0(), [0.2, 0.4, 0.16], [0.2, 0.37, 0.12], 0.014)), t.add(d(new m(0.02, 8, 6), a0(), [0.2, 0.36, 0.1]));
    }), S0(e, "armL", [-0.16, 0.64, -0.01], () => {
      t.add(...$(n, [-0.16, 0.64, -0.01], [-0.22, 0.5, 0.03], 0.02, 0.018)), t.add(...$(n, [-0.22, 0.5, 0.03], [-0.22, 0.42, 0.12], 0.017, 0.015));
      const o = new I(0.13, 0.13, 0.024, 22);
      o.rotateX(Math.PI / 2), t.add(d(o, ve(), [-0.25, 0.45, 0.12], [0, -0.55, 0])), t.add(d(new _(0.13, 0.012, 6, 28), a0(), [-0.25, 0.45, 0.12], [0, -0.55, 0])), t.add(d(new m(0.03, 10, 8), a0(), [-0.24, 0.45, 0.14], [0, -0.55, 0], [1, 1, 0.6]));
    });
  },
  prison_guard(e) {
    const { body: t, main: n, accent: o } = e, a = K0();
    J0(t, a0(), a, a0(), { x: 0.1, r: 0.06, hip: 0.36, spread: 0.02 }, e.rig), t.add(d(q([[0.15, 0.3], [0.18, 0.36], [0.2, 0.5], [0.22, 0.6], [0.2, 0.66], [0.11, 0.7]], 24), a)), t.add(d(new g(0.17, 0.28, 0.03), n, [0, 0.32, 0.17], [-0.1, 0, 0])), t.add(d(new _(0.17, 0.022, 8, 26), y0(), [0, 0.37, 0], [Math.PI / 2, 0, 0])), t.add(d(new g(0.06, 0.05, 0.03), ne(), [0, 0.37, 0.175])), t.add(d(new _(0.14, 0.024, 8, 20), a0(), [0, 0.67, 0.01], [Math.PI / 2 + 0.12, 0, 0])), t.add(d(new _(0.032, 6e-3, 6, 12), ne(), [-0.18, 0.33, 0.06], [0, Math.PI / 2, 0])), t.add(z(ne(), [-0.18, 0.3, 0.06], [-0.18, 0.22, 0.06], 6e-3)), j((s) => {
      t.add(d(new m(0.1, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), a, [s * 0.22, 0.63, 0], [0, 0, -s * 0.35], [1.05, 0.9, 1.05])), t.add(d(new _(0.085, 0.012, 6, 20), ne(), [s * 0.235, 0.61, 0], [Math.PI / 2, -s * 0.35, 0]));
    }), t.add(d(q([[0.12, 0.68], [0.135, 0.72], [0.14, 0.84], [0.115, 0.92], [0.05, 0.96], [0, 0.965]], 24), a)), t.add(d(new g(0.2, 0.032, 0.05), J(), [0, 0.82, 0.12])), d0(t, o, 0.82, 0.13, 0.04, 0.016, 0.6), t.add(d(new g(0.03, 0.2, 0.03), ne(), [0, 0.84, 0.13])), t.add(d(new G(0.04, 0.12, 10), n, [0, 0.99, -0.02], [-0.3, 0, 0])), S0(e, "armL", [-0.22, 0.6, 0], () => {
      P0(t, a, a, a0(), [-0.22, 0.6, 0], [-0.28, 0.46, 0.06], [-0.26, 0.38, 0.16], 0.045), t.add(d(R0(ge(0.36, 0.56, 0.08), 0.045), a0(), [-0.3, 0.42, 0.2], [0, -0.35, 0])), t.add(d(R0(ge(0.3, 0.5, 0.06), 0.03), n, [-0.29, 0.42, 0.225], [0, -0.35, 0])), t.add(d(new m(0.06, 14, 10), o, [-0.28, 0.44, 0.25], [0, -0.35, 0], [1, 1, 0.5]));
      for (const s of [0.25, 0.6]) t.add(d(new g(0.3, 0.025, 0.02), a0(), [-0.29, s, 0.235], [0, -0.35, 0]));
    }), S0(e, "armR", [0.22, 0.6, 0], () => {
      P0(t, a, a, a0(), [0.22, 0.6, 0], [0.29, 0.47, 0.05], [0.28, 0.42, 0.18], 0.045), t.add(z(ve(), [0.28, 0.36, 0.14], [0.28, 0.5, 0.25], 0.018)), t.add(...He(a0(), [0.28, 0.5, 0.25], [0.34, 0.3, 0.34], 0.022, 6e-3)), t.add(d(new r.IcosahedronGeometry(0.07, 1), a0(), [0.35, 0.25, 0.36]));
      for (const s of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
        const i = d(new G(0.022, 0.06, 6), a, [0.35 + s[0] * 0.08, 0.25 + s[1] * 0.08, 0.36 + s[2] * 0.08]);
        i.quaternion.setFromUnitVectors(new r.Vector3(0, 1, 0), new r.Vector3(...s)), t.add(i);
      }
    });
  },
  razor_phantom({ body: e, main: t, accent: n, rig: o }) {
    const a = E0();
    J0(e, t, a, a, { x: 0.11, hip: 0.32, knee: 0.2, bend: 0.12, spread: 0.06, r: 0.045, stride: 0.05 }, o), e.add(d(q([[0.12, 0.3], [0.14, 0.36], [0.15, 0.48], [0.17, 0.58], [0.1, 0.65]], 22), t, [0, 0, 0.03], [0.2, 0, 0])), e.add(d(new _(0.135, 0.02, 8, 24), n, [0, 0.37, 0.06], [Math.PI / 2 + 0.2, 0, 0])), e.add(d(new _(0.1, 0.035, 10, 24), n, [0, 0.63, 0.1], [Math.PI / 2 + 0.25, 0, 0]));
    const s = new r.Shape();
    s.moveTo(-0.035, 0), s.quadraticCurveTo(-0.05, -0.25, 0.02, -0.5), s.lineTo(0.05, -0.46), s.quadraticCurveTo(0.03, -0.25, 0.035, 0), j((c) => e.add(d(R0(s, 0.012), n, [c * 0.05, 0.64, -0.02], [-1.1, c * 0.2, c * 0.25]))), e.add(d(new m(0.12, 18, 14), t, [0, 0.77, 0.12], void 0, [1, 1.05, 1.05])), e.add(d(new m(0.1, 18, 14, -Math.PI * 0.4, Math.PI * 0.8, 0.2, Math.PI * 0.6), B("porcelain", 15854820, 0.3), [0, 0.76, 0.14], [0, 0, 0], [1, 1.05, 1.1])), j((c) => e.add(d(new g(0.05, 0.012, 0.02), J(), [c * 0.04, 0.78, 0.245], [0, 0, c * 0.35]))), e.add(d(new g(8e-3, 0.06, 0.012), n, [0, 0.72, 0.248]));
    const i = B("razor_steel", 15134197, 0.18, 0.9);
    j((c) => {
      P0(e, t, a, a, [c * 0.16, 0.6, 0.06], [c * 0.27, 0.46, 0.1], [c * 0.3, 0.35, 0.22], 0.036), e.add(d(re(0.38, 0.05, 0.01, 0.1, 0.04 * c), i, [c * 0.3, 0.37, 0.2], [-2.2, 0, c * 0.35])), e.add(d(new _(0.026, 8e-3, 6, 14), n, [c * 0.3, 0.35, 0.22], [0.4, 0, 0]));
    });
  },
  sovereign_auric({ body: e, main: t, accent: n }) {
    const o = B("royal_robe", 4988270, 0.8), a = B("ermine", 15855076, 0.95);
    e.add(d(_e([[0.31, 0], [0.29, 0.08], [0.22, 0.34], [0.19, 0.54], [0.17, 0.62], [0.08, 0.68]], 9, 0.03), o)), e.add(d(new _(0.3, 0.025, 8, 36), t, [0, 0.025, 0], [Math.PI / 2, 0, 0])), e.add(d(new g(0.08, 0.5, 0.02), t, [0, 0.3, 0.22], [-0.16, 0, 0]));
    for (let i = 0; i < 3; i++) e.add(d(new m(0.018, 10, 8), t, [0, 0.4 + i * 0.07, 0.21 - i * 0.012]));
    e.add(d(new _(0.17, 0.02, 8, 24), t, [0, 0.4, 0], [Math.PI / 2, 0, 0]));
    const s = new I(0.24, 0.36, 0.62, 24, 1, !0, Math.PI * 0.62, Math.PI * 0.76);
    e.add(d(s, B("royal_cape", 9116186, 0.85, 0, { side: r.DoubleSide }), [0, 0.33, -0.02])), e.add(d(new _(0.15, 0.065, 12, 28), a, [0, 0.64, 0], [Math.PI / 2, 0, 0], [1.05, 1, 0.7]));
    for (let i = 0; i < 8; i++) {
      const c = i / 8 * Math.PI * 2;
      e.add(d(new m(0.012, 6, 5), J(), [Math.cos(c) * 0.16, 0.66, Math.sin(c) * 0.16 + 0.01]));
    }
    e.add(d(new m(0.105, 18, 14), C0(), [0, 0.79, 0.02])), e.add(d(new G(0.09, 0.22, 16), a, [0, 0.66, 0.08], [Math.PI + 0.25, 0, 0], [1, 1, 0.7])), e.add(d(new _(0.04, 0.014, 6, 16), a, [0, 0.755, 0.1], [0.2, 0, 0], [1, 0.5, 1])), d0(e, n, 0.8, 0.105, 0.038, 0.014, 0.7), e.add(d(q([[0.1, 0.86], [0.11, 0.9], [0.115, 0.93]], 24, 0, Math.PI * 2), t));
    for (let i = 0; i < 7; i++) {
      const c = i / 7 * Math.PI * 2;
      e.add(d(new G(0.024, 0.075, 4), t, [Math.cos(c) * 0.105, 0.965, Math.sin(c) * 0.105])), e.add(d(new m(0.012, 6, 5), n, [Math.cos(c) * 0.105, 1, Math.sin(c) * 0.105]));
    }
    e.add(d(new r.OctahedronGeometry(0.025, 0), U(M0("#ef4444", 15680580), 0.9), [0, 0.9, 0.115], void 0, [1, 1.3, 0.6])), k0(e, o, C0(), [0.17, 0.6, 0], [0.27, 0.42, 0.12], 0.06), k0(e, o, C0(), [-0.17, 0.6, 0], [-0.25, 0.4, 0.1], 0.06), e.add(z(t, [0.27, 0.2, 0.14], [0.27, 0.86, 0.14], 0.018, 0.022)), e.add(d(new _(0.03, 0.01, 6, 14), t, [0.27, 0.84, 0.14], [Math.PI / 2, 0, 0])), e.add(d(new m(0.06, 16, 12), U(M0("#a855f7", 11032055), 1.2), [0.27, 0.91, 0.14])), e.add(d(new _(0.062, 8e-3, 6, 22), t, [0.27, 0.91, 0.14], [0, 0.3, 0]));
  },
  golem({ body: e, main: t, accent: n }) {
    const o = B("brass", 11962938, 0.36, 0.8), a = a0(), s = U(M0("#38bdf8", 3718648), 1.6);
    j((i) => {
      e.add(...$(a, [i * 0.11, 0.34, 0], [i * 0.13, 0.18, 0.02], 0.055, 0.05)), e.add(d(new I(0.07, 0.085, 0.16, 16), t, [i * 0.13, 0.1, 0.02])), e.add(d(new g(0.13, 0.05, 0.19), a, [i * 0.13, 0.025, 0.04])), e.add(z(K0(), [i * 0.16, 0.32, -0.04], [i * 0.16, 0.12, -0.03], 0.012));
    }), e.add(d(new g(0.3, 0.12, 0.22), a, [0, 0.37, 0])), e.add(d(q([[0.16, 0.42], [0.2, 0.46], [0.27, 0.58], [0.27, 0.68], [0.22, 0.76], [0.1, 0.78]], 8), t, [0, 0, 0], [0, Math.PI / 8, 0], [1, 1, 0.72])), e.add(d(new I(0.1, 0.1, 0.05, 22), a, [0, 0.6, 0.18], [Math.PI / 2, 0, 0])), e.add(d(new m(0.055, 14, 10), s, [0, 0.6, 0.19])), e.add(d(Tt(0.095, 10, 0.03), o, [0, 0.6, 0.215]));
    for (const [i, c] of [[-0.19, 0.7], [0.19, 0.7], [-0.2, 0.5], [0.2, 0.5]]) e.add(d(new m(0.016, 8, 6), o, [i, c, 0.15]));
    e.add(d(new I(0.09, 0.09, 0.26, 18), o, [0, 0.62, -0.17], [Math.PI / 2, 0, 0], [1, 1, 1])), e.add(d(new I(0.035, 0.04, 0.2, 12), a, [0.08, 0.84, -0.16])), e.add(d(new I(0.05, 0.035, 0.03, 12), a, [0.08, 0.95, -0.16])), e.add(d(new g(0.08, 0.06, 0.08), a, [0, 0.8, 0])), e.add(d(q([[0.11, 0.82], [0.12, 0.86], [0.115, 0.93], [0.07, 0.98], [0, 0.995]], 24), t)), e.add(d(new _(0.117, 0.016, 8, 26), o, [0, 0.85, 0], [Math.PI / 2, 0, 0])), e.add(d(new g(0.15, 0.032, 0.05), s, [0, 0.905, 0.095])), e.add(z(a, [0.05, 0.98, 0], [0.07, 1.08, -0.02], 8e-3)), e.add(d(new m(0.018, 10, 8), s, [0.07, 1.09, -0.02])), j((i) => {
      e.add(d(new m(0.085, 16, 12), o, [i * 0.3, 0.7, 0])), e.add(...$(a, [i * 0.32, 0.66, 0], [i * 0.36, 0.48, 0.06], 0.045, 0.04)), e.add(d(new I(0.06, 0.07, 0.2, 16), t, [i * 0.37, 0.36, 0.1], [0.35, 0, 0])), e.add(z(K0(), [i * 0.41, 0.58, 0.02], [i * 0.41, 0.42, 0.08], 0.012));
      for (let c = 0; c < 3; c++) {
        const l = c / 3 * Math.PI * 2;
        e.add(z(a, [i * 0.37, 0.25, 0.14], [i * 0.37 + Math.cos(l) * 0.05, 0.17, 0.16 + Math.sin(l) * 0.05], 0.018, 0.012));
      }
    });
  },
  ironclad_colossus({ body: e, main: t, accent: n }) {
    const o = a0(), a = U(M0("#f59e0b", 16096779), 1.6);
    j((s) => {
      e.add(d(new g(0.16, 0.2, 0.6), o, [s * 0.24, 0.1, 0]));
      for (let i = 0; i < 7; i++) e.add(d(new g(0.17, 0.025, 0.04), B("tread", 2435117, 0.7, 0.5), [s * 0.24, 0.205, -0.25 + i * 0.083]));
      for (let i = 0; i < 3; i++) {
        const c = new I(0.07, 0.07, 0.03, 18);
        c.rotateZ(Math.PI / 2), e.add(d(c, K0(), [s * 0.33, 0.1, -0.19 + i * 0.19]));
      }
    }), e.add(d(new g(0.5, 0.36, 0.44), t, [0, 0.42, 0])), e.add(d(new g(0.54, 0.06, 0.48), o, [0, 0.25, 0])), e.add(d(new g(0.24, 0.14, 0.03), a, [0, 0.44, 0.215]));
    for (let s = 0; s < 4; s++) e.add(d(new g(0.02, 0.16, 0.025), o, [-0.09 + s * 0.06, 0.44, 0.232]));
    for (const s of [-0.21, 0.21]) for (const i of [0.3, 0.56]) e.add(d(new m(0.018, 8, 6), K0(), [s, i, 0.225]));
    j((s) => {
      e.add(d(new I(0.045, 0.055, 0.32, 14), o, [s * 0.15, 0.74, -0.16])), e.add(d(new I(0.065, 0.05, 0.04, 14), t, [s * 0.15, 0.9, -0.16]));
    }), e.add(d(q([[0.15, 0.6], [0.16, 0.64], [0.15, 0.74], [0.1, 0.79], [0, 0.8]], 26), t)), e.add(d(new g(0.2, 0.04, 0.1), a, [0, 0.68, 0.12])), e.add(d(new m(0.1, 16, 12), o, [0.32, 0.52, 0])), e.add(d(new I(0.07, 0.08, 0.36, 18), t, [0.36, 0.46, 0.14], [Math.PI / 2 - 0.2, 0, 0])), e.add(d(new _(0.075, 0.018, 8, 22), K0(), [0.36, 0.42, 0.31], [-0.2, 0, 0])), e.add(d(new I(0.04, 0.04, 0.02, 16), J(), [0.36, 0.42, 0.33], [Math.PI / 2 - 0.2, 0, 0])), e.add(d(new m(0.1, 16, 12), o, [-0.32, 0.52, 0])), e.add(...$(t, [-0.34, 0.5, 0.04], [-0.38, 0.36, 0.2], 0.06, 0.05));
    for (const s of [-1, 1]) e.add(d(new G(0.035, 0.16, 8), K0(), [-0.38 + s * 0.04, 0.3, 0.28], [1.2, 0, s * 0.4]));
  },
  brute(e) {
    const { body: t, main: n, accent: o } = e, a = wt();
    J0(t, n, n, a, { x: 0.13, hip: 0.3, knee: 0.16, r: 0.075, spread: 0.03 }, e.rig), t.add(d(new I(0.19, 0.22, 0.12, 20), y0(), [0, 0.3, 0.01])), t.add(d(new m(0.28, 22, 16), n, [0, 0.52, -0.02], [0.3, 0, 0], [1.15, 0.92, 0.95])), t.add(d(new m(0.17, 18, 12), n, [0, 0.4, 0.12], void 0, [1.1, 0.9, 0.8]));
    for (const [s, i, c, l] of [[-0.13, 0.72, -0.12, 0.11], [0.12, 0.74, -0.1, 0.1], [0, 0.78, -0.18, 0.12], [0.2, 0.62, -0.17, 0.08]])
      t.add(d(new r.DodecahedronGeometry(l, 0), a, [s, i, c], [s * 3, i, c * 2], [1, 0.75, 1]));
    t.add(d(new m(0.1, 16, 12), n, [0, 0.66, 0.22])), t.add(d(new g(0.18, 0.04, 0.06), n, [0, 0.7, 0.29], [0.3, 0, 0])), d0(t, o, 0.67, 0.31, 0.04, 0.016, 0.6), t.add(d(new g(0.2, 0.08, 0.14), a, [0, 0.59, 0.28], [0.15, 0, 0])), j((s) => t.add(d(new G(0.02, 0.08, 8), Ve(), [s * 0.07, 0.65, 0.33], [-0.2, 0, -s * 0.2]))), j((s) => S0(e, s < 0 ? "armL" : "armR", [s * 0.27, 0.6, 0], () => {
      t.add(d(new m(0.11, 16, 12), n, [s * 0.27, 0.6, 0])), t.add(...$(n, [s * 0.29, 0.58, 0], [s * 0.37, 0.38, 0.08], 0.075, 0.065)), t.add(z(n, [s * 0.37, 0.38, 0.08], [s * 0.35, 0.2, 0.16], 0.065, 0.06)), t.add(d(new r.DodecahedronGeometry(0.12, 1), a, [s * 0.35, 0.14, 0.18], [0.3, s, 0], [1.05, 0.9, 1]));
      for (let i = 0; i < 3; i++) t.add(d(new m(0.03, 10, 8), o, [s * 0.35 + (i - 1) * 0.06, 0.16, 0.29]));
    }));
  },
  monk_enemy({ body: e, main: t, accent: n, rig: o }) {
    const a = C0(), s = B("brass", 11962938, 0.36, 0.8);
    J0(e, t, t, E0(), { x: 0.1, hip: 0.32, knee: 0.17, bend: 0.06, spread: 0.05, r: 0.055, stride: 0.05 }, o), e.add(d(q([[0.15, 0.28], [0.15, 0.36], [0.17, 0.5], [0.19, 0.6], [0.12, 0.66]], 22), t)), e.add(d(new g(0.05, 0.32, 0.02), B("gi_fold", 8138002, 0.9), [0.03, 0.5, 0.16], [0, 0, 0.55])), e.add(d(new _(0.155, 0.03, 8, 24), n, [0, 0.34, 0], [Math.PI / 2, 0, 0])), j((c) => e.add(d(new g(0.04, 0.18, 0.012), n, [c * 0.05 + 0.08, 0.24, 0.15], [0.1, 0, c * 0.15]))), e.add(z(a, [0, 0.64, 0], [0, 0.7, 0.01], 0.04)), e.add(d(new m(0.105, 18, 14), a, [0, 0.78, 0.02])), e.add(d(new m(0.108, 18, 10, -Math.PI * 0.45, Math.PI * 0.9, Math.PI * 0.32, Math.PI * 0.2), s, [0, 0.78, 0.022])), d0(e, U(M0("#fde047", 16638023), 1.2), 0.79, 0.12, 0.036, 0.012, 0.6);
    for (let c = 0; c < 14; c++) {
      const l = c / 14 * Math.PI * 2;
      e.add(d(new m(0.018, 8, 6), ve(), [Math.cos(l) * 0.13, 0.6 + Math.sin(l) * 0.02, Math.sin(l) * 0.1 + 0.03]));
    }
    const i = B("wrap", 15195332, 0.9);
    for (const [c, l, w, h] of [["R", [0.17, 0.6, 0], [0.23, 0.48, 0.12], [0.16, 0.56, 0.24]], ["L", [-0.17, 0.6, 0], [-0.24, 0.47, 0.06], [-0.12, 0.62, 0.16]]]) {
      const f = e.children.length;
      P0(e, a, a, i, l, w, h, 0.04);
      const u = e.children.slice(f);
      o?.attach(`arm${c}`, l, u.slice(0, -2)), o?.attach(`fore${c}`, w, u.slice(-2), `arm${c}`);
    }
  },
  succubus(e) {
    const { body: t, main: n, accent: o } = e, a = B("siren_skin", 15320790, 0.55), s = B("horn", 2759485, 0.45), i = B("wing_membrane", 5967662, 0.7, 0, { side: r.DoubleSide });
    J0(t, a, a, s, { x: 0.06, hip: 0.36, knee: 0.2, r: 0.038, bend: 0.03 }, e.rig), t.add(d(_e([[0.17, 0.16], [0.15, 0.24], [0.11, 0.4], [0.12, 0.48], [0.13, 0.56], [0.08, 0.66]], 6, 0.02), n)), t.add(d(new _(0.105, 0.014, 6, 22), o, [0, 0.43, 0], [Math.PI / 2, 0, 0])), t.add(z(a, [0, 0.64, 0], [0, 0.7, 0.01], 0.032)), t.add(d(new m(0.1, 18, 14), a, [0, 0.79, 0.02], void 0, [0.95, 1.05, 1])), d0(t, U(M0("#f472b6", 16020150), 1.6), 0.8, 0.105, 0.036, 0.014, 0.6), t.add(d(new m(0.112, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.6), B("siren_hair", 1968927, 0.6), [0, 0.8, 0])), t.add(d(new G(0.09, 0.36, 14), B("siren_hair", 1968927, 0.6), [0, 0.62, -0.08], [Math.PI - 0.15, 0, 0])), j((c) => {
      t.add(d(new _(0.06, 0.016, 8, 16, Math.PI * 1.1), s, [c * 0.08, 0.9, 0], [0, c * 0.5, c > 0 ? 0 : Math.PI], [1, 1, 1])), t.add(d(new G(0.016, 0.05, 8), s, [c * 0.15, 0.88, 0.02], [0, 0, -c * 1.9]));
    }), t.add(d(new G(0.1, 0.12, 18, 1, !0, -Math.PI * 0.45, Math.PI * 0.9), B("veil", 16361684, 0.4, 0, { transparent: !0, opacity: 0.55, depthWrite: !1, side: r.DoubleSide }), [0, 0.73, 0.025], [Math.PI, 0, 0])), S0(e, "armR", [0.12, 0.62, 0], () => P0(t, a, a, a, [0.12, 0.62, 0], [0.19, 0.5, 0.06], [0.2, 0.55, 0.18], 0.028)), S0(e, "armL", [-0.12, 0.62, 0], () => P0(t, a, a, a, [-0.12, 0.62, 0], [-0.17, 0.48, 0.02], [-0.16, 0.36, 0.06], 0.028)), j((c) => S0(e, c < 0 ? "wingL" : "wingR", [c * 0.06, 0.59, -0.1], () => {
      const l = d(Ke(0.42, 0.34, 3), i, [c * 0.06, 0.58, -0.1], [0.2, c * -0.45, 0], [c, 1, 1]);
      t.add(l), t.add(z(s, [c * 0.06, 0.6, -0.1], [c * 0.36, 0.86, -0.28], 0.014, 8e-3));
    })), t.add(z(n, [0, 0.36, -0.1], [0.06, 0.22, -0.3], 0.022, 0.016)), t.add(z(n, [0.06, 0.22, -0.3], [0.16, 0.2, -0.42], 0.016, 0.012)), t.add(d(new r.OctahedronGeometry(0.045, 0), o, [0.19, 0.21, -0.45], [0, 0.6, 0], [1, 0.4, 1.4]));
  },
  gaol_bulwark({ body: e, main: t, accent: n, rig: o }) {
    const a = K0();
    J0(e, a0(), a, a0(), { x: 0.12, hip: 0.32, knee: 0.17, r: 0.065, spread: 0.03 }, o), e.add(d(q([[0.18, 0.28], [0.21, 0.36], [0.24, 0.52], [0.24, 0.6], [0.14, 0.68]], 24), t, [0, 0, -0.04])), j((s) => e.add(d(new m(0.11, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), a, [s * 0.24, 0.6, -0.04], [0, 0, -s * 0.4]))), e.add(d(q([[0.13, 0.66], [0.15, 0.7], [0.15, 0.8], [0.12, 0.87], [0, 0.89]], 24), a, [0, 0, -0.04])), e.add(d(new I(0.2, 0.2, 0.015, 26), a, [0, 0.7, -0.04])), e.add(d(new g(0.16, 0.025, 0.04), J(), [0, 0.77, 0.1])), d0(e, n, 0.77, 0.105, 0.035, 0.012, 0.6), e.add(d(R0(ge(0.6, 0.76, 0.1), 0.06), a0(), [0, 0.42, 0.24])), e.add(d(R0(ge(0.52, 0.68, 0.08), 0.03), t, [0, 0.42, 0.27]));
    for (let s = -2; s <= 2; s++) e.add(d(new I(0.012, 0.012, 0.62, 10), a, [s * 0.1, 0.42, 0.29]));
    for (const s of [0.18, 0.66]) e.add(d(new g(0.5, 0.03, 0.025), a, [0, s, 0.29]));
    e.add(d(R0(ge(0.13, 0.15, 0.03), 0.025), n, [0, 0.45, 0.3])), e.add(d(new _(0.025, 8e-3, 6, 14), J(), [0, 0.47, 0.315])), e.add(d(new g(0.014, 0.04, 0.01), J(), [0, 0.43, 0.315]));
  },
  shard_caller({ body: e, main: t, accent: n }) {
    const o = U(M0("#67e8f9", 6809849), 1.3);
    Pe(e, t, n, { hem: 0.26 }), d0(e, o, 0.76, 0.16, 0.034, 0.014, 0.6), k0(e, t, C0(), [0.15, 0.6, 0], [0.24, 0.5, 0.14]), k0(e, t, C0(), [-0.15, 0.6, 0], [-0.21, 0.42, 0.08]), e.add(d(new r.OctahedronGeometry(0.07, 0), o, [0.25, 0.68, 0.16], [0, 0.3, 0], [0.8, 1.5, 0.8]));
    for (let a = 0; a < 3; a++) {
      const s = a / 3 * Math.PI * 2;
      e.add(d(new r.OctahedronGeometry(0.03, 0), o, [0.25 + Math.cos(s) * 0.09, 0.66, 0.16 + Math.sin(s) * 0.09], [0, s, 0.3], [0.7, 1.6, 0.7]));
    }
    j((a) => {
      for (let s = 0; s < 2; s++) e.add(d(new r.OctahedronGeometry(0.035 - s * 0.01, 0), o, [a * (0.15 + s * 0.03), 0.64 + s * 0.03, -0.04], [0, 0, -a * (0.3 + s * 0.3)], [0.6, 1.6, 0.6]));
    });
  },
  gilded_chaplain({ body: e, main: t, accent: n }) {
    const o = ne(), a = U(M0("#fde68a", 16639626), 1.5), s = B("chaplain_robe", 15918793, 0.85);
    Pe(e, s, o, { hem: 0.27 }), e.add(d(new g(0.1, 0.56, 0.02), t, [0, 0.34, 0.2], [-0.24, 0, 0])), e.add(d(new g(0.03, 0.12, 0.022), o, [0, 0.46, 0.18], [-0.24, 0, 0])), e.add(d(new g(0.08, 0.025, 0.022), o, [0, 0.48, 0.18], [-0.24, 0, 0])), d0(e, a, 0.76, 0.16, 0.034, 0.013, 0.6), e.add(d(new _(0.16, 0.012, 6, 30), o, [0, 0.78, -0.1]));
    for (let i = 0; i < 12; i++) {
      const c = i / 12 * Math.PI * 2;
      e.add(d(new G(0.014, 0.07, 4), o, [Math.cos(c) * 0.19, 0.78 + Math.sin(c) * 0.19, -0.1], [0, 0, c - Math.PI / 2]));
    }
    k0(e, s, C0(), [0.15, 0.6, 0], [0.24, 0.52, 0.14]), k0(e, s, C0(), [-0.15, 0.6, 0], [-0.21, 0.42, 0.08]), e.add(...He(o, [0.24, 0.5, 0.16], [0.27, 0.32, 0.2], 0.015, 4e-3)), e.add(d(q([[0, 0.2], [0.05, 0.22], [0.065, 0.26], [0.05, 0.3], [0.02, 0.33]], 16), o, [0.27, 0, 0.2])), e.add(d(new m(0.04, 12, 10), a, [0.27, 0.265, 0.2]));
  },
  chain_binder({ body: e, main: t, accent: n, rig: o }) {
    const a = B("pale_skin", 12101786, 0.75), s = a0();
    J0(e, t, y0(), s, { x: 0.09, r: 0.055 }, o), e.add(d(q([[0.15, 0.3], [0.16, 0.38], [0.19, 0.52], [0.21, 0.6], [0.12, 0.68]], 22), a)), e.add(d(R0(ge(0.26, 0.4, 0.04), 0.02), y0(), [0, 0.38, 0.15], [-0.1, 0, 0])), e.add(d(new _(0.165, 0.02, 8, 24), y0(), [0, 0.38, 0], [Math.PI / 2, 0, 0])), e.add(d(new g(0.07, 0.06, 0.03), n, [0, 0.38, 0.17])), e.add(d(new m(0.12, 18, 14), t, [0, 0.79, 0.02], void 0, [1, 1.05, 1])), e.add(d(new G(0.1, 0.18, 16), t, [0, 0.93, -0.01], [-0.2, 0, 0])), e.add(d(new G(0.18, 0.14, 18), t, [0, 0.66, 0], [0, 0, 0], [1, 1, 0.9])), j((i) => e.add(d(new m(0.026, 10, 8), J(), [i * 0.045, 0.8, 0.12], void 0, [1.2, 0.8, 0.5]))), d0(e, U(M0("#f59e0b", 16096779), 1.7), 0.8, 0.13, 0.045, 0.011, 0.8), j((i) => {
      P0(e, a, a, a, [i * 0.2, 0.6, 0], [i * 0.27, 0.45, 0.05], [i * 0.27, 0.33, 0.14], 0.045);
      for (let c = 0; c < 3; c++) e.add(d(new _(0.05, 0.01, 6, 16), s, [i * 0.27, 0.36 + c * 0.04, 0.11 - c * 0.03], [Math.PI / 2 - 0.6, 0, 0]));
    }), e.add(...He(s, [0.27, 0.32, 0.16], [0.3, 0.05, 0.34], 0.022, 6e-3)), e.add(d(new _(0.06, 0.016, 8, 20, Math.PI * 1.6), s, [0.32, 0.03, 0.4], [Math.PI / 2, 0, 0.6])), e.add(...He(s, [-0.27, 0.32, 0.16], [-0.22, 0.14, 0.24], 0.02, 6e-3));
  },
  silt_lurker({ body: e, main: t, accent: n }) {
    const o = B("mud", 3881514, 0.98);
    e.add(d(new m(0.32, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), t, [0, 0, -0.02], void 0, [1.15, 0.62, 1.1]));
    for (let a = 0; a < 9; a++) {
      const s = a / 9 * Math.PI * 2;
      e.add(d(new m(0.09, 12, 8), o, [Math.cos(s) * 0.36, 0.02, Math.sin(s) * 0.34], void 0, [1.3, 0.45, 1.1]));
    }
    for (const [a, s, i] of [[-0.12, -0.12, 1], [0.12, -0.12, 1], [0, -0.2, 1.1], [-0.18, 0.02, 0.9], [0.18, 0.02, 0.9], [0, -0.02, 1.2]])
      e.add(d(new m(0.1 * i, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), n, [a, 0.13 + (0.1 - Math.abs(a)) * 0.3, s], [0.4, a * 3, 0], [1.2, 0.35, 1]));
    e.add(d(new I(0.1, 0.12, 0.04, 22), J(), [0, 0.12, 0.27], [1.2, 0, 0]));
    for (let a = 0; a < 9; a++) {
      const s = a / 9 * Math.PI * 2, i = d(new G(0.016, 0.055, 6), Ve(), [Math.cos(s) * 0.1, 0.12 + Math.sin(s) * 0.04, 0.29 + Math.sin(s) * 0.07], [1.2, 0, s + Math.PI / 2]);
      e.add(i);
    }
    j((a) => {
      e.add(z(t, [a * 0.09, 0.15, 0.14], [a * 0.13, 0.33, 0.2], 0.022, 0.014)), e.add(d(new m(0.035, 12, 10), B("lurker_eye", 15987144, 0.3), [a * 0.13, 0.35, 0.21])), e.add(d(new m(0.015, 8, 6), J(), [a * 0.13, 0.355, 0.24]));
    });
  },
  bog_chanter({ body: e, main: t, accent: n }) {
    const o = B("chanter_belly", 13223834, 0.55), a = B("chanter_weed", 3099170, 0.95), s = B("chanter_wet", 3820076, 0.25, 0.05), i = U(M0("#a3e635", 10741301), 0.55);
    j((c) => {
      e.add(...$(t, [c * 0.1, 0.22, -0.02], [c * 0.2, 0.15, 0.08], 0.06, 0.05)), e.add(z(t, [c * 0.2, 0.15, 0.08], [c * 0.14, 0.04, 0.06], 0.05, 0.035)), e.add(d(new m(0.05, 10, 8), s, [c * 0.15, 0.02, 0.11], void 0, [1.4, 0.4, 1.7]));
    }), e.add(d(q([[0.02, 0.14], [0.2, 0.18], [0.24, 0.3], [0.21, 0.44], [0.14, 0.53], [0.05, 0.56]], 22), t, [0, 0, -0.03], [0.32, 0, 0])), e.add(d(new m(0.16, 16, 12), o, [0, 0.32, 0.09], [0.32, 0, 0], [1, 1.1, 0.6])), e.add(d(new m(0.15, 18, 14), t, [0, 0.55, 0.12], void 0, [1.35, 0.72, 1.1])), e.add(d(new _(0.12, 0.012, 6, 26, Math.PI), J(), [0, 0.52, 0.2], [Math.PI / 2 + 0.25, 0, Math.PI], [1.3, 1, 1])), e.add(d(new m(0.09, 14, 12), i, [0, 0.45, 0.2], void 0, [1.2, 0.9, 0.9])), j((c) => {
      e.add(d(new m(0.045, 12, 10), t, [c * 0.1, 0.62, 0.16])), e.add(d(new m(0.028, 10, 8), B("chanter_eye", 15261808, 0.2), [c * 0.11, 0.63, 0.19])), e.add(d(new g(8e-3, 0.03, 8e-3), J(), [c * 0.115, 0.63, 0.215]));
    }), j((c) => {
      P0(e, t, t, s, [c * 0.19, 0.42, 0.04], [c * 0.28, 0.5, 0.12], [c * 0.26, 0.64, 0.18], 0.032);
      for (let l = -1; l <= 1; l++) e.add(d(new G(0.012, 0.07, 5), s, [c * 0.26 + l * 0.022, 0.69, 0.19], [0, 0, l * 0.3]));
    }), e.add(z(ve(), [0.02, 0.4, -0.18], [0.06, 0.9, -0.24], 0.012, 9e-3));
    for (let c = 0; c < 4; c++) e.add(d(new G(0.01, 0.16, 5), B("reed", 9079370, 0.85), [0.06 + (c - 1.5) * 0.02, 0.92, -0.24], [0, 0, (c - 1.5) * 0.25]));
    e.add(d(new m(0.035, 10, 8), Ie(), [0.06, 0.82, -0.24], void 0, [1, 1.2, 0.9])), e.add(d(new m(0.018, 8, 6), n, [0.06, 0.74, -0.22]));
    for (const [c, l, w] of [[0.16, 0.42, 0.02], [-0.15, 0.46, -0.06], [0.05, 0.5, -0.16], [-0.06, 0.36, -0.18]])
      e.add(d(new G(0.025, 0.14, 5), a, [c, l - 0.06, w], [Math.PI, 0, 0], [1, 1, 0.4]));
  },
  bell_ringer({ body: e, main: t, accent: n, rig: o }) {
    const a = B("bell_brass", 13145914, 0.3, 0.85), s = a0(), i = B("old_skin", 13084044, 0.75);
    J0(e, t, t, y0(), { x: 0.08, r: 0.05, hip: 0.32 }, o), e.add(d(q([[0.17, 0.12], [0.18, 0.2], [0.17, 0.34], [0.18, 0.48], [0.2, 0.58], [0.12, 0.66]], 22), t, [0, 0, 0], [0.18, 0, 0])), e.add(d(new _(0.175, 0.018, 8, 24), y0(), [0, 0.36, 0.03], [Math.PI / 2 + 0.18, 0, 0])), e.add(d(new _(0.045, 7e-3, 6, 16), s, [0.13, 0.32, 0.12], [0.3, 0.9, 0]));
    for (let c = 0; c < 4; c++) e.add(d(new g(0.012, 0.06, 6e-3), s, [0.11 + c * 0.016, 0.27, 0.14], [0, 0, (c - 1.5) * 0.3]));
    e.add(d(new m(0.1, 16, 12), i, [0, 0.74, 0.1])), e.add(d(new m(0.11, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), y0(), [0, 0.77, 0.09], [-0.15, 0, 0], [1, 0.7, 1.05])), e.add(d(new G(0.022, 0.07, 8), i, [0, 0.73, 0.21], [Math.PI / 2 + 0.3, 0, 0])), e.add(d(new G(0.06, 0.12, 10), B("grey_beard", 12104876, 0.95), [0, 0.64, 0.15], [Math.PI + 0.25, 0, 0], [1, 1, 0.6])), d0(e, B("rheumy_eye", 14209728, 0.3), 0.76, 0.185, 0.035, 0.011, 0.5), P0(e, t, t, i, [-0.18, 0.58, 0.04], [-0.22, 0.44, 0.1], [-0.2, 0.33, 0.16], 0.035), P0(e, t, t, i, [0.18, 0.6, 0.04], [0.28, 0.76, 0.06], [0.24, 0.95, 0.12], 0.035), e.add(d(new _(0.03, 8e-3, 6, 14), s, [0.24, 0.86, 0.12], [Math.PI / 2, 0, 0])), e.add(...He(s, [0.24, 0.86, 0.12], [0.2, 0.5, 0.06], 0.016, 5e-3)), e.add(z(ve(), [0.24, 0.88, 0.14], [0.24, 0.98, 0.12], 0.014)), e.add(d(q([[2e-3, -0.17], [0.08, -0.18], [0.088, -0.17], [0.065, -0.12], [0.052, -0.06], [0.038, -0.012], [2e-3, 0]], 22), a, [0.24, 0.89, 0.15])), e.add(d(new _(0.083, 8e-3, 6, 24), n, [0.24, 0.715, 0.15], [Math.PI / 2, 0, 0])), e.add(d(new m(0.022, 10, 8), s, [0.24, 0.7, 0.15]));
  },
  bat(e) {
    const { body: t, main: n, accent: o } = e, a = n, s = B("bat_membrane", 2757184, 0.75, 0, { side: r.DoubleSide }), i = U(M0("#ef4444", 15680580), 1.8);
    t.add(d(new m(0.13, 18, 14), a, [0, 0.55, -0.02], [0.3, 0, 0], [1, 1.15, 1])), t.add(d(new m(0.095, 16, 12), a, [0, 0.66, 0.08])), t.add(d(new G(0.04, 0.05, 10), a, [0, 0.64, 0.17], [Math.PI / 2, 0, 0])), j((c) => {
      t.add(d(new G(0.045, 0.14, 12), a, [c * 0.055, 0.77, 0.06], [-0.1, 0, -c * 0.3], [1, 1, 0.5])), t.add(d(new G(0.028, 0.1, 10), o, [c * 0.056, 0.76, 0.075], [-0.1, 0, -c * 0.3], [1, 1, 0.3])), t.add(d(new G(9e-3, 0.03, 6), Ve(), [c * 0.018, 0.605, 0.165], [Math.PI, 0, 0]));
    }), d0(t, i, 0.68, 0.16, 0.04, 0.016, 0.8), t.add(d(new m(0.025, 10, 8), J(), [0, 0.615, 0.165], void 0, [1.2, 0.8, 0.6])), j((c) => S0(e, c < 0 ? "wingL" : "wingR", [c * 0.08, 0.57, -0.02], () => {
      t.add(d(Ke(0.46, 0.26, 3), s, [c * 0.08, 0.56, -0.02], [0.35, 0, c * 0.25], [c, 1, 1]));
      for (const [l, w] of [[0.46, 0.15], [0.32, -0.03], [0.17, -0.04]]) {
        const h = Math.cos(c * 0.25), f = Math.sin(c * 0.25), u = c * l, M = [c * 0.08 + u * h - w * f, 0.56 + u * f + w * h, -0.02 + w * 0.35];
        t.add(z(a, [c * 0.08, 0.57, -0.02], M, 0.012, 6e-3, 6));
      }
    })), j((c) => t.add(d(new G(0.015, 0.06, 6), a, [c * 0.04, 0.42, -0.04], [Math.PI, 0, 0])));
  },
  dwarf_ghoul(e) {
    const { body: t, main: n, accent: o } = e, a = B("husk_skin", 9276282, 0.85), s = B("husk_beard", 12170144, 0.95), i = ne();
    J0(t, n, n, a0(), { x: 0.09, hip: 0.28, knee: 0.15, r: 0.055, spread: 0.02, bend: 0.04 }, e.rig), t.add(d(q([[0.16, 0.22], [0.19, 0.3], [0.21, 0.42], [0.2, 0.52], [0.12, 0.58]], 24), n, [0, 0, 0.02], [0.25, 0, 0])), t.add(d(new _(0.18, 0.022, 8, 24), y0(), [0, 0.3, 0.02], [Math.PI / 2 + 0.25, 0, 0])), t.add(d(new m(0.11, 18, 14), a, [0, 0.62, 0.12], void 0, [1, 0.95, 1])), t.add(d(new g(0.17, 0.035, 0.05), a, [0, 0.665, 0.2], [0.2, 0, 0])), j((c) => t.add(d(new m(0.03, 10, 8), J(), [c * 0.04, 0.635, 0.2], void 0, [1.1, 0.9, 0.5]))), d0(t, U(M0("#a855f7", 11032055), 1.8), 0.635, 0.215, 0.04, 0.012, 0.9), t.add(d(new G(0.1, 0.22, 16), s, [0, 0.47, 0.2], [Math.PI + 0.35, 0, 0], [1, 1, 0.6])), j((c) => {
      t.add(z(s, [c * 0.04, 0.42, 0.25], [c * 0.05, 0.28, 0.27], 0.022, 0.012)), t.add(d(new _(0.022, 8e-3, 6, 14), i, [c * 0.047, 0.34, 0.265], [Math.PI / 2, 0, 0]));
    }), t.add(d(new I(0.1, 0.095, 0.05, 22, 1, !0, 0.4, Math.PI * 1.75), i, [0.01, 0.72, 0.11], [0.1, 0, 0.2]));
    for (let c = 0; c < 5; c++) {
      const l = 0.6 + c / 5 * Math.PI * 1.7;
      t.add(d(new G(0.018, 0.05, 4), i, [0.01 + Math.cos(l) * 0.098 + 0.015, 0.76 + Math.cos(l) * 0.02, 0.11 + Math.sin(l) * 0.098], [0.1, 0, 0.2]));
    }
    j((c) => S0(e, c < 0 ? "armL" : "armR", [c * 0.19, 0.5, 0.06], () => {
      P0(t, n, a, a, [c * 0.19, 0.5, 0.06], [c * 0.23, 0.42, 0.2], [c * 0.2, 0.42, 0.34], 0.035);
      for (let l = 0; l < 3; l++) t.add(z(a, [c * 0.2, 0.42, 0.36], [c * (0.18 + l * 0.02), 0.39, 0.42], 8e-3, 5e-3, 6));
    }));
  },
  scorpio({ body: e, main: t, accent: n }) {
    const o = t, a = U(M0("#fbbf24", 16498468), 1.4);
    for (let h = 0; h < 4; h++)
      e.add(d(new m(0.15 - h * 0.012, 18, 12), o, [0, 0.17, 0.12 - h * 0.11], void 0, [1.1, 0.5, 0.75])), e.add(d(new _(0.13 - h * 0.012, 8e-3, 6, 22, Math.PI), a, [0, 0.17, 0.08 - h * 0.11], [0, 0, 0], [1.1, 0.55, 1]));
    e.add(d(new m(0.1, 16, 12), o, [0, 0.16, 0.24], void 0, [1, 0.6, 0.9])), d0(e, a, 0.2, 0.32, 0.03, 0.012, 1), j((h) => {
      for (let f = 0; f < 4; f++) {
        const u = 0.12 - f * 0.1, M = [h * 0.13, 0.16, u], p = [h * 0.28, 0.22, u + 0.02], y = [h * 0.36, 0, u - 0.02];
        e.add(...$(o, M, p, 0.018, 0.016)), e.add(z(o, p, y, 0.016, 8e-3, 8));
      }
      e.add(...$(o, [h * 0.1, 0.17, 0.28], [h * 0.2, 0.2, 0.38], 0.03, 0.028)), e.add(...$(o, [h * 0.2, 0.2, 0.38], [h * 0.2, 0.2, 0.5], 0.032, 0.04)), e.add(d(new m(0.06, 14, 10), o, [h * 0.2, 0.2, 0.54], void 0, [0.8, 0.7, 1.2])), e.add(d(new G(0.032, 0.14, 10), n, [h * 0.18, 0.2, 0.64], [Math.PI / 2, 0, h * 0.1], [1, 1, 0.7])), e.add(d(new G(0.026, 0.12, 10), n, [h * 0.24, 0.21, 0.62], [Math.PI / 2 - 0.1, 0, -h * 0.3], [1, 1, 0.7]));
    });
    const s = 0.2, i = -0.22, c = 0.26, l = 6;
    for (let h = 0; h < l; h++) {
      const f = Math.PI * (0.08 + h / (l - 1) * 0.7);
      e.add(d(new m(0.065 - h * 6e-3, 14, 10), o, [0, s + Math.sin(f) * c, i - Math.cos(f) * c], [f, 0, 0], [1, 0.8, 1.1]));
    }
    const w = Math.PI * 0.9;
    e.add(d(new m(0.045, 12, 10), a, [0, s + Math.sin(w) * c, i - Math.cos(w) * c])), e.add(d(new G(0.03, 0.14, 10), a, [0, s + Math.sin(w) * c - 0.04, i - Math.cos(w) * c + 0.06], [2.4, 0, 0]));
  },
  burning_fist({ body: e, main: t, accent: n }) {
    const o = B("black_iron", 2829104, 0.45, 0.75), a = U(M0("#fb923c", 16486972), 1.6), s = U(16639626, 1.8);
    e.add(d(new g(0.3, 0.22, 0.24), t, [0, 0.56, -0.02]));
    for (let i = 0; i < 4; i++) {
      const c = -0.11 + i * 0.075;
      e.add(...$(t, [c, 0.66, 0.08], [c, 0.66, 0.16], 0.036, 0.034)), e.add(...$(t, [c, 0.66, 0.16], [c, 0.56, 0.18], 0.034, 0.03)), e.add(z(t, [c, 0.56, 0.18], [c, 0.5, 0.12], 0.03, 0.026)), e.add(d(new m(0.026, 10, 8), a, [c, 0.68, 0.16], void 0, [1, 0.7, 0.8]));
    }
    e.add(...$(t, [-0.16, 0.54, 0.04], [-0.16, 0.5, 0.16], 0.04, 0.034)), e.add(z(t, [-0.16, 0.5, 0.16], [-0.08, 0.5, 0.2], 0.034, 0.028)), e.add(d(q([[0.15, 0.36], [0.17, 0.39], [0.17, 0.46], [0.15, 0.48]], 24), o, [0, 0, -0.04], void 0, [1, 1, 0.85]));
    for (let i = 0; i < 6; i++) {
      const c = i / 6 * Math.PI * 2;
      e.add(d(new m(0.014, 8, 6), K0(), [Math.cos(c) * 0.17, 0.42, Math.sin(c) * 0.145 - 0.04]));
    }
    e.add(d(new G(0.15, 0.36, 18), a, [0, 0.18, -0.05], [Math.PI, 0, 0])), e.add(d(new G(0.08, 0.26, 14), s, [0, 0.22, -0.05], [Math.PI, 0, 0]));
  },
  brimstone_warden({ body: e, main: t, accent: n, enemy: o, rig: a }) {
    const s = t, i = U(M0(o.accentColor, 16436245), 1.2), c = U(16347926, 1.6);
    J0(e, s, s, s, { x: 0.12, hip: 0.28, knee: 0.15, r: 0.07, spread: 0.02 }, a), e.add(d(new r.DodecahedronGeometry(0.24, 1), s, [0, 0.44, 0], [0.2, 0.4, 0], [1.1, 0.95, 0.85])), e.add(d(new r.DodecahedronGeometry(0.1, 0), wt(), [0.12, 0.56, -0.14], [0.5, 0.2, 0.1])), e.add(d(new r.DodecahedronGeometry(0.08, 0), wt(), [-0.15, 0.5, -0.12], [0.1, 0.7, 0.3]));
    for (const [l, w, h] of [[0.06, 0.4, 0.6], [-0.08, 0.48, -0.4], [0.02, 0.32, -0.2]]) e.add(d(new g(0.012, 0.14, 0.01), c, [l, w, 0.2], [0.2, 0, h]));
    e.add(d(new r.DodecahedronGeometry(0.09, 0), s, [0, 0.66, 0.1])), d0(e, i, 0.67, 0.18, 0.035, 0.014, 0.7), j((l) => {
      e.add(...$(s, [l * 0.2, 0.56, 0], [l * 0.26, 0.74, 0.03], 0.06, 0.05)), e.add(...$(s, [l * 0.26, 0.74, 0.03], [l * 0.16, 0.86, 0.02], 0.05, 0.045));
    }), e.add(d(q([[0.03, 0.82], [0.12, 0.84], [0.2, 0.9], [0.22, 0.95], [0.2, 0.96]], 24), a0())), e.add(d(new _(0.21, 0.014, 6, 28), B("brass", 11962938, 0.36, 0.8), [0, 0.955, 0], [Math.PI / 2, 0, 0])), e.add(d(new m(0.18, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), i, [0, 0.93, 0], void 0, [1, 0.45, 1]));
    for (let l = 0; l < 3; l++) {
      const w = l / 3 * Math.PI * 2;
      e.add(d(new G(0.05, 0.16, 10), c, [Math.cos(w) * 0.07, 1.04, Math.sin(w) * 0.07], [0, 0, Math.cos(w) * 0.2]));
    }
    e.add(d(new G(0.07, 0.22, 12), U(16639626, 1.8), [0, 1.06, 0]));
  },
  cinder_herald({ body: e, main: t, accent: n, enemy: o }) {
    const a = U(M0(o.accentColor, 16486972), 1.5);
    Pe(e, t, B("ash_trim", 2696484, 0.9), { hem: 0.28, height: 0.7, pointed: !0 }), d0(e, a, 0.8, 0.16, 0.034, 0.014, 0.6), k0(e, t, B("ash_skin", 5722958, 0.9), [0.15, 0.64, 0], [0.24, 0.5, 0.1]), k0(e, t, B("ash_skin", 5722958, 0.9), [-0.15, 0.64, 0], [-0.2, 0.44, 0.1]), e.add(z(ve(), [0.24, 0.05, 0.1], [0.24, 0.98, 0.1], 0.018, 0.02)), e.add(d(q([[0.03, 0.95], [0.045, 0.98], [0.04, 1.02]], 14), a0(), [0.24, 0, 0.1])), e.add(d(new r.OctahedronGeometry(0.07, 0), a, [0.24, 1.07, 0.1], void 0, [0.9, 1.5, 0.9]));
    const s = new r.Shape();
    s.moveTo(0, 0), s.lineTo(0.18, -0.03), s.lineTo(0.12, -0.09), s.lineTo(0.18, -0.15), s.lineTo(0, -0.18), e.add(d(R0(s, 8e-3), n, [0.25, 0.92, 0.1], [0, -0.3, 0])), e.add(d(new _(0.16, 0.022, 5, 6), a, [0, 0.55, -0.22])), e.add(d(new _(0.08, 0.014, 5, 3), a, [0, 0.55, -0.22]));
  },
  shade_duelist({ body: e, main: t, accent: n }) {
    const o = B("razor_steel", 15134197, 0.18, 0.9), a = U(M0("#a5b4fc", 10859772), 1.8), s = B("shade_wisp", 1973067, 0.8, 0, { transparent: !0, opacity: 0.7, depthWrite: !1 });
    e.add(...$(t, [0.06, 0.36, 0.02], [0.08, 0.2, 0.16], 0.04, 0.035)), e.add(z(t, [0.08, 0.2, 0.16], [0.08, 0.06, 0.18], 0.035, 0.026)), e.add(d(new m(0.035, 10, 8), E0(), [0.08, 0.035, 0.21], void 0, [0.9, 0.7, 1.6])), e.add(...$(t, [-0.06, 0.36, -0.02], [-0.08, 0.2, -0.14], 0.04, 0.035)), e.add(z(t, [-0.08, 0.2, -0.14], [-0.1, 0.06, -0.27], 0.035, 0.026)), e.add(d(new m(0.035, 10, 8), E0(), [-0.1, 0.035, -0.26], void 0, [0.9, 0.7, 1.6])), e.add(d(q([[0.09, 0.34], [0.1, 0.4], [0.12, 0.52], [0.14, 0.6], [0.08, 0.68]], 20), t, [0, 0, 0.02], [0.15, 0, 0])), e.add(d(new _(0.095, 0.012, 6, 22), n, [0, 0.39, 0.02], [Math.PI / 2 + 0.15, 0, 0])), e.add(d(new I(0.1, 0.13, 0.1, 22, 1, !0, Math.PI * 0.6, Math.PI * 1.1), t, [0, 0.72, 0.03], void 0, void 0)), e.add(d(new I(0.15, 0.24, 0.42, 22, 1, !0, Math.PI * 0.55, Math.PI * 0.9), B("shade_cape", 1249582, 0.85, 0, { side: r.DoubleSide }), [0, 0.47, -0.02], [-0.15, 0, 0])), e.add(d(new m(0.09, 16, 12), t, [0, 0.8, 0.07])), d0(e, a, 0.81, 0.15, 0.03, 0.014, 0.6), P0(e, t, t, E0(), [0.12, 0.63, 0.04], [0.2, 0.58, 0.18], [0.22, 0.56, 0.32], 0.03), e.add(d(new m(0.05, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), n, [0.22, 0.56, 0.35], [Math.PI / 2, 0, 0])), e.add(d(re(0.6, 0.022, 8e-3, 0.06), o, [0.22, 0.56, 0.36], [Math.PI / 2, 0, 0])), P0(e, t, t, E0(), [-0.12, 0.63, 0], [-0.2, 0.72, -0.08], [-0.16, 0.82, -0.14], 0.03);
    for (let i = 0; i < 4; i++) e.add(d(new G(0.04, 0.24, 8), s, [(i - 1.5) * 0.06, 0.3, -0.16], [Math.PI + 0.5 + i % 2 * 0.2, 0, (i - 1.5) * 0.15]));
  },
  dwarf_warlock({ body: e, main: t, accent: n }) {
    const o = U(M0("#e879f9", 15235577), 1.6), a = B("page", 15326400, 0.9);
    Pe(e, t, n, { hem: 0.26, pointed: !0 }), d0(e, o, 0.76, 0.16, 0.034, 0.014, 0.6), k0(e, t, C0(), [0.15, 0.6, 0], [0.2, 0.5, 0.17]), k0(e, t, C0(), [-0.15, 0.6, 0], [-0.2, 0.5, 0.17]), j((s) => {
      e.add(d(new g(0.15, 0.012, 0.2), B("book_cover", 3870026, 0.7), [s * 0.075, 0.54, 0.28], [0, 0, -s * 0.18])), e.add(d(new g(0.14, 0.02, 0.18), a, [s * 0.07, 0.555, 0.28], [0, 0, -s * 0.18])), e.add(d(new g(0.08, 4e-3, 0.012), o, [s * 0.07, 0.568, 0.24], [0, 0, -s * 0.18])), e.add(d(new g(0.06, 4e-3, 0.012), o, [s * 0.07, 0.568, 0.29], [0, 0, -s * 0.18]));
    }), e.add(d(new G(0.012, 0.18, 6), B("quill", 16118015, 0.6), [0.14, 0.66, 0.3], [0.3, 0, -0.5])), e.add(d(new m(0.016, 8, 6), o, [0.1, 0.58, 0.29]));
    for (let s = 0; s < 3; s++) {
      const i = s / 3 * Math.PI * 2;
      e.add(d(new _(0.03, 6e-3, 4, 4), o, [Math.cos(i) * 0.3, 0.75 + s * 0.05, Math.sin(i) * 0.3]));
    }
  },
  thief(e) {
    const { body: t, main: n, accent: o } = e, a = B("razor_steel", 15134197, 0.18, 0.9);
    J0(t, E0(), E0(), y0(), { x: 0.08, hip: 0.3, knee: 0.16, bend: 0.06, r: 0.045, spread: 0.03 }, e.rig), t.add(d(_e([[0.24, 0.14], [0.22, 0.2], [0.17, 0.4], [0.15, 0.55], [0.1, 0.62]], 6, 0.035), n, [0, 0, 0.02], [0.25, 0, 0])), t.add(d(new m(0.13, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.78), n, [0, 0.66, 0.12], [-0.6, 0, 0], [1, 1.1, 1.15])), t.add(d(new m(0.09, 14, 10), J(), [0, 0.64, 0.17], void 0, [1, 1, 0.7])), t.add(d(new m(0.085, 14, 10, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.48), E0(), [0, 0.645, 0.18], void 0, [1, 1, 0.8])), d0(t, U(M0("#facc15", 16436245), 1.5), 0.665, 0.275, 0.034, 0.016, 0.6), S0(e, "armR", [0.15, 0.52, 0.1], () => {
      P0(t, n, E0(), y0(), [0.15, 0.52, 0.1], [0.23, 0.4, 0.16], [0.22, 0.33, 0.27], 0.035), t.add(d(re(0.24, 0.04, 0.01, 0.07, 0.025), a, [0.22, 0.34, 0.3], [1.3, 0, 0])), t.add(d(new g(0.07, 0.016, 0.02), ne(), [0.22, 0.34, 0.29], [1.3, 0, 0]));
    }), S0(e, "armL", [-0.15, 0.52, 0.1], () => {
      P0(t, n, E0(), y0(), [-0.15, 0.52, 0.1], [-0.21, 0.38, 0.12], [-0.2, 0.3, 0.16], 0.035), t.add(d(new m(0.075, 14, 10), o, [-0.21, 0.22, 0.16], void 0, [1, 0.95, 1])), t.add(d(new G(0.04, 0.05, 12), o, [-0.21, 0.31, 0.16])), t.add(d(new _(0.03, 7e-3, 6, 14), y0(), [-0.21, 0.29, 0.16], [Math.PI / 2, 0, 0]));
    });
  },
  shaman(e) {
    const { body: t, main: n, accent: o } = e, a = U(9684477, 1.8), s = B("copper", 12611642, 0.35, 0.8);
    Pe(t, n, o, { hem: 0.26 }), t.add(d(R0(ge(0.14, 0.17, 0.05), 0.03), o, [0, 0.75, 0.13])), j((i) => t.add(d(new g(0.04, 0.014, 0.02), J(), [i * 0.035, 0.77, 0.15], [0, 0, i * 0.25]))), d0(t, a, 0.77, 0.155, 0.035, 0.01, 0.6);
    for (let i = -2; i <= 2; i++)
      t.add(d(new G(0.025, 0.22, 8), i % 2 ? o : B("feather_white", 15067115, 0.8), [i * 0.045, 0.9, 0.04], [-0.2, 0, -i * 0.28], [1, 1, 0.35]));
    S0(e, "armL", [-0.15, 0.6, 0], () => k0(t, n, C0(), [-0.15, 0.6, 0], [-0.22, 0.48, 0.12])), S0(e, "armR", [0.15, 0.6, 0], () => {
      k0(t, n, C0(), [0.15, 0.6, 0], [0.24, 0.5, 0.1]), t.add(z(ve(), [0.24, 0.04, 0.08], [0.24, 0.92, 0.08], 0.016, 0.02));
      for (let i = 0; i < 5; i++) t.add(d(new _(0.026, 6e-3, 6, 14), s, [0.24, 0.72 + i * 0.035, 0.08], [Math.PI / 2, 0, 0]));
      t.add(d(new r.IcosahedronGeometry(0.065, 0), a, [0.24, 0.99, 0.08])), t.add(d(new _(0.08, 6e-3, 4, 20), a, [0.24, 0.99, 0.08], [0.6, 0.3, 0]));
    });
  },
  crab({ body: e, main: t, accent: n, rig: o }) {
    const a = U(16639626, 1.2);
    e.add(d(q([[1e-3, 0.02], [0.2, 0.02], [0.27, 0.12], [0.3, 0.22], [0.27, 0.3], [0.16, 0.36], [1e-3, 0.38]], 26), t, [0, 0, -0.02], void 0, [1.3, 1, 1.05]));
    for (const [i, c] of [[0.14, 0.275], [0.22, 0.3], [0.3, 0.27]])
      e.add(d(new _(c, 0.016, 6, 30), n, [0, i, -0.02], [Math.PI / 2, 0, 0], [1.3, 1, 1]));
    e.add(d(new g(0.06, 0.06, 0.32), n, [0, 0.36, -0.02]));
    const s = [[], []];
    j((i) => {
      e.add(...$(t, [i * 0.1, 0.3, 0.2], [i * 0.12, 0.44, 0.26], 0.018, 0.015)), e.add(d(new m(0.036, 12, 10), a, [i * 0.12, 0.45, 0.27])), e.add(d(new m(0.016, 8, 6), J(), [i * 0.12, 0.45, 0.295], void 0, [1, 1, 0.5]));
      const c = e.children.length;
      P0(e, t, t, n, [i * 0.24, 0.2, 0.12], [i * 0.36, 0.24, 0.26], [i * 0.34, 0.22, 0.4], 0.034), e.add(d(new G(0.055, 0.2, 8), n, [i * 0.36, 0.22, 0.5], [Math.PI / 2, 0, -i * 0.25])), e.add(d(new m(0.02, 8, 6), J(), [i * 0.36, 0.22, 0.6]));
      const l = d(new G(0.04, 0.15, 7), t, [i * 0.31, 0.19, 0.48], [Math.PI / 2, 0, i * 0.2]), [w, h] = i < 0 ? ["clawL", "pincerL"] : ["clawR", "pincerR"];
      o?.attach(w, [i * 0.24, 0.2, 0.12], e.children.slice(c)), o?.attach(h, [i * 0.33, 0.2, 0.41], [l], w), e.add(l), [0.1, -0.03, -0.16].forEach((f, u) => {
        const M = e.children.length;
        e.add(...$(t, [i * 0.2, 0.18, f], [i * 0.36, 0.27, f + 0.02], 0.024, 0.02)), e.add(z(n, [i * 0.36, 0.27, f + 0.02], [i * 0.47, 0, f - 0.02], 0.02, 0.011)), e.add(d(new m(0.016, 8, 6), n, [i * 0.47, 0.012, f - 0.02])), s[(u + (i < 0 ? 0 : 1)) % 2].push(...e.children.slice(M));
      });
    }), o?.attach("tripodA", [0, 0, 0], s[0]), o?.attach("tripodB", [0, 0, 0], s[1]);
  },
  swarm({ body: e, main: t, accent: n }) {
    const o = x("swarm_wing", () => new r.MeshStandardMaterial({ color: 14870768, transparent: !0, opacity: 0.55, roughness: 0.2, side: r.DoubleSide, depthWrite: !1 })), a = U(15680580, 1.1);
    for (let s = 0; s < 6; s++) {
      const i = s / 6 * Math.PI * 2, c = new r.Group();
      c.position.set(Math.cos(i) * 0.22, 0.44 + s % 3 * 0.12, Math.sin(i) * 0.22), c.rotation.y = i + Math.PI / 2, c.add(
        d(new m(0.032, 10, 8), t, [0, 0, 0], void 0, [1, 0.9, 1.1]),
        d(new m(0.04, 10, 8), s % 2 === 0 ? t : n, [0, 0, -0.055], void 0, [0.85, 0.85, 1.5]),
        d(new m(0.02, 8, 6), J(), [0, 6e-3, 0.036]),
        d(new m(7e-3, 6, 5), a, [0.011, 0.012, 0.05]),
        d(new m(7e-3, 6, 5), a, [-0.011, 0.012, 0.05]),
        d(Ke(0.1, 0.05, 2, 6e-3), o, [0.02, 0.03, 0], [0.25, 0, 0.3]),
        d(Ke(0.1, 0.05, 2, 6e-3), o, [-0.02, 0.03, 0], [0.25, Math.PI, 0.3])
      ), e.add(c);
    }
  },
  mire_sovereign({ body: e, main: t, accent: n }) {
    const o = U(8702998, 1.2);
    e.add(d(new m(0.46, 24, 18), t, [0, 0.36, 0], void 0, [1.1, 0.82, 1.1]));
    for (let s = 0; s < 7; s++) {
      const i = s / 7 * Math.PI * 2 + 0.3, c = 0.36 + s % 2 * 0.06;
      e.add(d(new m(0.13 + s % 3 * 0.025, 14, 10), t, [Math.cos(i) * c, 0.18 + s % 2 * 0.05, Math.sin(i) * c], void 0, [1, 0.7, 1]));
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
    for (const [s, i] of a) e.add(d(new m(i, 14, 10), n, s));
    for (let s = 0; s < 4; s++) {
      const i = s / 4 * Math.PI * 2 + 1.1, c = [Math.cos(i) * 0.3, 0.5, Math.sin(i) * 0.3], l = [Math.cos(i) * 0.58, 0.04, Math.sin(i) * 0.58];
      e.add(z(t, c, l, 0.05, 0.035)), e.add(d(new m(0.045, 10, 8), n, [l[0], 0.045, l[2]], void 0, [1, 0.55, 1]));
    }
    for (let s = 0; s < 5; s++) {
      const i = s / 5 * Math.PI * 2;
      e.add(d(new G(0.035, 0.14, 8), n, [Math.cos(i) * 0.14, 0.8, Math.sin(i) * 0.14]));
    }
  },
  evil_eye({ body: e, main: t, accent: n }) {
    const o = a0();
    e.add(d(new m(0.32, 24, 18), t, [0, 0.56, 0])), e.add(d(new _(0.33, 0.045, 8, 28, Math.PI), o, [0, 0.56, 0.02])), e.add(d(new m(0.17, 16, 12), n, [0, 0.56, 0.24], void 0, [1, 1, 0.45])), e.add(d(new _(0.17, 0.018, 8, 24), J(), [0, 0.56, 0.245])), e.add(d(new m(0.06, 14, 10), J(), [0, 0.56, 0.34], void 0, [0.35, 1.5, 0.5])), e.add(d(new m(0.022, 8, 6), U(16777215, 1.2), [0.07, 0.64, 0.33]));
    for (let a = 0; a < 3; a++) {
      const s = (a - 1) * 0.3, i = [s, 0.03, -0.34 - (a === 1 ? 0.04 : 0)];
      e.add(...$(t, [s * 0.4, 0.3, -0.12], i, 0.05, 0.018)), e.add(d(new m(0.03, 10, 8), n, [i[0], 0.03, i[2]]));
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
    for (const [s, i] of a) e.add(d(new g(0.03, 0.5, 0.03), n, s, [0, 0, i]));
    e.add(d(new r.CylinderGeometry(0.34, 0.5, 0.16, 6), t, [0, 0.08, 0])), e.add(d(new _(0.4, 0.015, 6, 36), n, [0, 0.17, 0], [Math.PI / 2, 0, 0]));
    for (let s = 0; s < 6; s++) {
      const i = s / 6 * Math.PI * 2;
      e.add(d(new r.OctahedronGeometry(0.1, 0), n, [Math.cos(i) * 0.72, 0.6 + s % 2 * 0.3, Math.sin(i) * 0.72], [0, i, 0], [0.6, 1.4, 0.6]));
    }
  },
  mimic({ body: e }) {
    const { root: t, lid: n } = Jt({ mouth: !0 });
    n.rotation.x = Zt, e.add(t), e.userData.mimicLid = n;
  },
  spark_automaton({ body: e, main: t, accent: n }) {
    const o = U(9684477, 1.4);
    e.add(d(new m(0.22, 18, 14), t, [0, 0.56, 0], void 0, [1, 0.8, 1])), e.add(d(new _(0.225, 0.025, 8, 36), n, [0, 0.56, 0], [Math.PI / 2, 0, 0])), e.add(d(new m(0.07, 14, 10), o, [0, 0.56, 0.2], void 0, [1, 1, 0.5])), e.add(d(new _(0.075, 0.012, 8, 20), n, [0, 0.56, 0.205]));
    for (let a = 0; a < 3; a++) {
      const s = a / 3 * Math.PI * 2 + 0.2;
      e.add(z(n, [0, 0.5, 0], [Math.cos(s) * 0.24, 0.42, Math.sin(s) * 0.24], 0.016, 0.012)), e.add(d(re(0.14, 0.05, 0.012, 0.04), n, [Math.cos(s) * 0.2, 0.42, Math.sin(s) * 0.2], [Math.PI / 2, 0, s]));
    }
    e.add(d(new G(0.07, 0.14, 10), U(6333946, 1.1), [0, 0.36, 0], [Math.PI, 0, 0])), e.add(z(n, [0, 0.76, 0], [0, 0.92, 0], 0.03, 0.02));
    for (let a = 0; a < 3; a++) e.add(d(new _(0.035 + a * 8e-3, 8e-3, 6, 14), n, [0, 0.8 + a * 0.04, 0], [Math.PI / 2, 0, 0]));
    e.add(d(new m(0.045, 12, 10), o, [0, 0.94, 0]));
    for (let a = 0; a < 3; a++) {
      const s = a / 3 * Math.PI * 2 + 0.5;
      e.add(z(o, [0, 0.94, 0], [Math.cos(s) * 0.1, 1, Math.sin(s) * 0.1], 5e-3, 3e-3));
    }
  },
  slime({ body: e, main: t, accent: n }) {
    e.add(d(q([[0.3, 0], [0.34, 0.08], [0.33, 0.18], [0.26, 0.3], [0.17, 0.4], [0.08, 0.46], [1e-3, 0.48]], 28), t, [0, 0, 0], void 0, [1.1, 1, 1.1])), e.add(d(new m(0.11, 14, 12), n, [0, 0.2, 0.02])), e.add(d(new m(0.065, 10, 8), Ie(), [0.08, 0.16, -0.05], [0.4, 0.3, 0.2], [0.9, 1, 1.05])), e.add(z(Ie(), [-0.11, 0.1, 0.06], [-0.03, 0.22, -0.06], 0.014, 0.012));
    for (const o of [-0.09, 0.09])
      e.add(d(new m(0.06, 12, 10), n, [o, 0.3, 0.27])), e.add(d(new m(0.03, 10, 8), J(), [o, 0.3, 0.31], void 0, [1, 1, 0.6]));
    e.add(z(t, [0.22, 0.1, 0], [0.42, 0.03, 0.1], 0.07, 0.05)), e.add(d(new m(0.05, 10, 8), t, [0.42, 0.03, 0.1], void 0, [1, 0.6, 1]));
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
    for (const [s, i, c] of a)
      for (const l of [-1, 1]) e.add(d(new m(0.016, 8, 6), o, [l * s, i, c]));
    j((s) => {
      e.add(d(new G(0.022, 0.09, 6), n, [s * 0.035, 0.18, 0.22], [Math.PI - 0.6, 0, s * 0.1]));
      for (let i = 0; i < 4; i++) {
        const c = 0.12 - i * 0.1;
        e.add(...$(t, [s * 0.13, 0.3, c], [s * 0.33, 0.4, c], 0.018, 0.016)), e.add(z(t, [s * 0.33, 0.4, c], [s * 0.46, 0, c - 0.04], 0.016, 9e-3)), e.add(d(new m(0.014, 8, 6), n, [s * 0.46, 0.01, c - 0.04]));
      }
    });
  },
  cultist_acolyte(e) {
    const { body: t, main: n, accent: o } = e, a = U(12616956, 1.4), s = B("cultist_robe", 3868516, 0.85);
    Pe(t, s, o, { hem: 0.25 }), d0(t, a, 0.76, 0.16, 0.032, 0.012, 0.5), k0(t, s, C0(), [0.14, 0.6, 0], [0.22, 0.5, 0.16]), k0(t, s, C0(), [-0.14, 0.6, 0], [-0.2, 0.44, 0.1]), t.add(d(new m(0.06, 12, 10), a, [0.22, 0.54, 0.18]));
  },
  clockwork_repairer({ body: e, main: t, accent: n }) {
    const o = B("brass", 11962938, 0.36, 0.8), a = a0(), s = U(3718648, 1.4);
    for (const i of [0.6, Math.PI - 0.6, -Math.PI / 2]) {
      const c = Math.cos(i), l = Math.sin(i);
      e.add(...$(a, [c * 0.12, 0.36, l * 0.12], [c * 0.27, 0.3, l * 0.27], 0.032, 0.034)), e.add(z(o, [c * 0.27, 0.3, l * 0.27], [c * 0.25, 0.04, l * 0.25], 0.028, 0.016)), e.add(d(new I(0.035, 0.055, 0.04, 12), a, [c * 0.25, 0.02, l * 0.25]));
    }
    e.add(d(q([[0.06, 0.28], [0.15, 0.32], [0.2, 0.42], [0.2, 0.54], [0.15, 0.64], [0.07, 0.67]], 22), t)), e.add(d(Tt(0.225, 14, 0.035), o, [0, 0.4, 0], [Math.PI / 2, 0, 0])), e.add(d(new _(0.198, 0.016, 8, 28), n, [0, 0.55, 0], [Math.PI / 2, 0, 0])), e.add(d(new I(0.055, 0.055, 0.03, 16), o, [0, 0.48, 0.195], [Math.PI / 2, 0, 0])), e.add(d(new I(0.042, 0.042, 0.034, 16), Ie(), [0, 0.48, 0.198], [Math.PI / 2, 0, 0])), e.add(d(new g(7e-3, 0.036, 6e-3), a, [8e-3, 0.488, 0.217], [0, 0, -0.6])), e.add(d(new I(0.05, 0.06, 0.06, 14), a, [0, 0.69, 0])), e.add(d(new m(0.115, 18, 14), t, [0, 0.79, 0], void 0, [1.05, 0.88, 1])), e.add(d(new I(0.068, 0.076, 0.07, 18), o, [0, 0.79, 0.1], [Math.PI / 2, 0, 0])), e.add(d(new m(0.052, 14, 10), s, [0, 0.79, 0.132], void 0, [1, 1, 0.5])), e.add(d(new g(0.13, 0.018, 0.08), a, [0, 0.862, 0.105], [0.35, 0, 0])), e.add(z(a, [0.07, 0.87, -0.03], [0.1, 1, -0.06], 7e-3), d(new m(0.016, 8, 6), s, [0.1, 1.01, -0.06])), e.add(d(new m(0.055, 14, 10), o, [0.21, 0.58, 0])), e.add(...$(a, [0.23, 0.57, 0.01], [0.31, 0.45, 0.08], 0.032, 0.03)), e.add(z(o, [0.31, 0.45, 0.08], [0.29, 0.45, 0.26], 0.03, 0.022)), e.add(z(a, [0.29, 0.45, 0.25], [0.28, 0.45, 0.33], 0.018, 0.011)), e.add(d(new G(0.024, 0.09, 10), s, [0.277, 0.45, 0.375], [Math.PI / 2, 0, 0])), e.add(d(new I(0.06, 0.06, 0.24, 16), o, [0.02, 0.56, -0.2], [0, 0, 0.15])), e.add(z(y0(), [0.06, 0.66, -0.19], [0.25, 0.64, -0.08], 0.012), z(y0(), [0.25, 0.64, -0.08], [0.31, 0.47, 0.07], 0.012)), e.add(d(new m(0.055, 14, 10), o, [-0.21, 0.58, 0])), e.add(...$(a, [-0.23, 0.57, 0.01], [-0.31, 0.44, 0.07], 0.032, 0.03)), e.add(z(o, [-0.31, 0.44, 0.07], [-0.3, 0.42, 0.21], 0.028, 0.022)), e.add(d(new g(0.03, 0.2, 0.022), K0(), [-0.3, 0.46, 0.25], [0.35, 0, 0])), j((i) => e.add(d(new g(0.024, 0.075, 0.024), K0(), [-0.3 + i * 0.03, 0.585, 0.295], [0.35, 0, -i * 0.25])));
  },
  scavenger({ body: e, main: t, accent: n }) {
    const o = U(16436245, 1.2), a = B("gremlin_rag", 5914672, 0.92), s = B("gremlin_claw", 2762272, 0.6);
    j((c) => {
      e.add(...$(t, [c * 0.07, 0.29, -0.01], [c * 0.13, 0.18, 0.06], 0.046, 0.036)), e.add(z(t, [c * 0.13, 0.18, 0.06], [c * 0.1, 0.05, 0], 0.034, 0.024)), e.add(d(new m(0.042, 10, 8), t, [c * 0.105, 0.028, 0.045], void 0, [0.9, 0.6, 1.9]));
      for (let l = -1; l < 2; l++) e.add(d(new G(0.01, 0.035, 5), s, [c * 0.105 + l * 0.022, 0.018, 0.13], [Math.PI / 2, 0, 0]));
    }), e.add(d(new m(0.13, 16, 12), t, [0, 0.36, 0.03], [0.25, 0, 0], [1, 1.12, 0.95])), e.add(d(_e([[0.165, 0.24], [0.15, 0.31], [0.142, 0.4], [0.115, 0.49], [0.06, 0.53]], 6, 0.022, 20), a, [0, 0, 0.01], [0.16, 0, 0])), e.add(d(new _(0.163, 0.013, 6, 22), n, [0, 0.335, 0.045], [Math.PI / 2 + 0.16, 0, 0]));
    const i = [0, 0.62, 0.13];
    e.add(z(t, [0, 0.49, 0.04], [0, 0.58, 0.1], 0.055, 0.05)), e.add(d(new m(0.125, 18, 14), t, i, void 0, [1.12, 0.88, 0.95])), e.add(d(new m(0.085, 14, 10), t, [0, 0.565, 0.18], void 0, [1.15, 0.6, 0.85])), e.add(d(new g(0.17, 0.03, 0.05), t, [0, 0.67, 0.21], [0.35, 0, 0])), e.add(d(new G(0.032, 0.14, 10), t, [0, 0.605, 0.29], [Math.PI / 2 + 0.35, 0, 0])), d0(e, o, 0.643, 0.228, 0.056, 0.024, 0.85), j((c) => e.add(d(new m(8e-3, 6, 5), J(), [c * 0.054, 0.642, 0.245], void 0, [0.7, 1.3, 0.6]))), e.add(d(new g(0.13, 0.026, 0.02), J(), [0, 0.563, 0.243]));
    for (let c = 0; c < 5; c++) e.add(d(new G(0.011, c === 0 || c === 4 ? 0.042 : 0.026, 4), Ve(), [(c - 2) * 0.027, c % 2 ? 0.573 : 0.556, 0.256], [c % 2 ? Math.PI : 0, 0, 0]));
    j((c) => {
      e.add(d(new G(0.062, 0.26, 10), t, [c * 0.24, 0.67, 0.08], [-0.2, 0, -c * 1.2], [1, 1, 0.38])), e.add(d(new G(0.036, 0.19, 8), B("gremlin_ear", 11889237, 0.8), [c * 0.225, 0.665, 0.1], [-0.2, 0, -c * 1.2], [1, 1, 0.3]));
    }), e.add(d(new _(0.022, 5e-3, 6, 14), ne(), [0.29, 0.655, 0.09], [0, 0.6, 0])), e.add(...$(t, [-0.13, 0.48, 0.03], [-0.24, 0.42, 0.06], 0.036, 0.03)), e.add(z(t, [-0.24, 0.42, 0.06], [-0.15, 0.55, 0], 0.029, 0.024), d(new m(0.036, 10, 8), t, [-0.14, 0.56, -0.01])), e.add(...$(t, [0.13, 0.48, 0.03], [0.25, 0.36, 0.08], 0.036, 0.03)), e.add(z(t, [0.25, 0.36, 0.08], [0.24, 0.34, 0.25], 0.028, 0.023), d(new m(0.034, 10, 8), t, [0.24, 0.34, 0.26]));
    for (let c = -1; c < 2; c++) e.add(z(t, [0.24 + c * 0.018, 0.345, 0.275], [0.24 + c * 0.036, 0.35, 0.335], 0.011, 8e-3), d(new G(9e-3, 0.034, 5), s, [0.24 + c * 0.04, 0.35, 0.35], [Math.PI / 2, 0, -c * 0.25]));
    e.add(d(new m(0.17, 16, 12), n, [0.01, 0.45, -0.17], [0, 0, 0.1], [1.05, 1.1, 0.95])), e.add(d(new m(0.1, 12, 10), n, [0.09, 0.36, -0.21]), d(new m(0.085, 12, 10), n, [-0.09, 0.39, -0.22])), e.add(d(new G(0.075, 0.13, 12), n, [-0.06, 0.64, -0.12], [Math.PI - 0.35, 0, 0.45])), e.add(d(new _(0.036, 0.012, 6, 16), y0(), [-0.045, 0.61, -0.13], [Math.PI / 2 - 0.35, 0.3, 0])), e.add(d(new g(0.09, 0.09, 0.012), a, [0.06, 0.47, -0.335], [0.1, 0, 0.3])), e.add(d(new I(0.03, 0.022, 0.07, 12), ne(), [-0.02, 0.72, -0.13], [0.3, 0, 0.3])), e.add(d(new m(0.022, 8, 6), U(16007006, 0.7), [-0.09, 0.7, -0.1]));
  },
  necromancer(e) {
    const { body: t, main: n, accent: o } = e, a = U(11032055, 1.5), s = B("necro_robe", 1973067, 0.85);
    Pe(t, s, Ie(), { hem: 0.27 }), d0(t, a, 0.78, 0.16, 0.032, 0.013, 0.6), k0(t, s, Ie(), [0.15, 0.6, 0], [0.24, 0.48, 0.16]), t.add(z(a0(), [0.24, 0.05, 0.16], [0.24, 0.85, 0.16], 0.018, 0.015)), t.add(d(new m(0.055, 10, 8), Ie(), [0.24, 0.9, 0.16])), t.add(d(new m(0.045, 10, 8), a, [0.24, 0.98, 0.16]));
  },
  hollow({ body: e }) {
    const t = B("hollow_cloth", 1381151, 0.96, 0, { side: r.DoubleSide }), n = B("hollow_inner", 328713, 1), o = B("hollow_wisp", 1775656, 1, 0, { transparent: !0, opacity: 0.6, depthWrite: !1 }), a = U(13095678, 1.7);
    e.add(d(q([[0.2, 0.16], [0.17, 0.32], [0.14, 0.52], [0.17, 0.72], [0.12, 0.84], [0.07, 0.88]], 22), t)), e.add(d(new m(0.13, 18, 14), t, [0, 0.95, -0.02], [0.2, 0, 0], [0.95, 1.2, 1])), e.add(d(new m(0.1, 16, 12), n, [0, 0.93, 0.055], void 0, [0.85, 1.1, 0.75])), d0(e, a, 0.945, 0.128, 0.032, 0.011), j((s) => {
      e.add(z(t, [s * 0.15, 0.74, 0], [s * 0.23, 0.46, 0.08], 0.05, 0.034)), e.add(z(t, [s * 0.23, 0.46, 0.08], [s * 0.2, 0.2, 0.19], 0.03, 0.014));
      for (let i = -1; i < 2; i++) e.add(z(n, [s * 0.2, 0.2, 0.19], [s * 0.2 + i * 0.03, 0.08, 0.23], 9e-3, 4e-3));
    });
    for (let s = 0; s < 7; s++) {
      const i = s / 7 * Math.PI * 2;
      e.add(d(new G(0.06, 0.26, 8), o, [Math.cos(i) * 0.15, 0.11, Math.sin(i) * 0.15], [Math.PI + Math.sin(i) * 0.35, 0, -Math.cos(i) * 0.35]));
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
function Oo(e, t, n) {
  return { roll: Math.PI / 2.2, breath: n ? 0 : Math.sin(e * 1.8 + t) * 0.025 };
}
const It = {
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
}, De = (e) => e < 0 ? 0 : e > 1 ? 1 : e, Et = (e) => 1 - Math.pow(1 - e, 3), Se = (e) => -(Math.cos(Math.PI * e) - 1) / 2;
function Vn(e, t, n = !1) {
  t = De(t);
  const { impactAt: o } = It[e], a = o * 0.72, s = n ? 1.35 : 1, i = n ? 0.28 : 0.16, c = o + (1 - o) * i;
  let l, w, h;
  if (t < a)
    w = "windup", l = -0.28 * Et(t / a), h = 0;
  else if (t < o) {
    w = "strike";
    const A = Se((t - a) / (o - a));
    l = -0.28 + (s + 0.28) * A, h = A;
  } else if (t < c) {
    w = "contact";
    const A = (t - o) / (1 - o);
    l = s, h = 1 - Se(A);
  } else {
    w = "recover";
    const A = (t - o) / (1 - o);
    l = s * (1 - Se((A - i) / (1 - i))), h = 1 - Se(A);
  }
  let f = 0, u = 0, M = 0, p = 0, y = 0, v = 0, b = 0, k = 0, T = 0;
  const S = w === "windup" ? Et(t / a) : w === "strike" ? 1 - h : 0, P = w === "contact" || w === "recover";
  switch (e) {
    case "arc":
      M = 0.55 * (S + h), p = 1.65 * S - 1.75 * h, f = 0.12 * h - 0.08 * S, b = -0.34 * S + 0.42 * h, k = -0.22 * S + 0.34 * h, y = 0.22 * S - 0.15 * h, v = 0.25 * S - 0.3 * h;
      break;
    case "smash":
      {
        const A = P ? Math.sin(Math.PI * (t - o) / (1 - o)) : 0;
        M = -2.1 * S + 1.72 * h + 0.32 * A, f = -0.24 * S + 0.32 * h + 0.08 * A, u = 0.08 * S - 0.03 * A, b = -0.14 * S + 0.1 * h + 0.04 * A, k = -0.16 * S + 0.28 * h + 0.06 * A, y = 0.35 * S - 0.2 * h, v = -0.2 * h;
      }
      break;
    case "thrust":
      M = -0.38 * S + 1.52 * h, f = 0.16 * h - 0.07 * S, b = -0.18 * S + 0.16 * h, k = -0.18 * S + 0.44 * h, y = 0.18 * S, v = -0.28 * h;
      break;
    case "jab2": {
      T = P ? Math.sin(De((t - o) / (1 - o) / 0.6) * Math.PI) : 0, M = 1.15 * Math.max(h, T) - 0.32 * S, p = -0.35 * h + 0.35 * T, f = 0.11 * Math.max(h, T), b = 0.22 * Math.max(h, T) - 0.14 * S, k = 0.26 * Math.max(h, T) - 0.12 * S, y = 0.28 * h, v = 0.22 * T, P && (l = Math.max(l, T * s));
      break;
    }
    case "unarmed": {
      const A = P ? Math.sin(Math.PI * (t - o) / (1 - o)) * 0.4 : 0;
      M = -0.45 * S + 1.35 * h + 0.2 * A, p = 0.25 * S - 0.38 * h, f = -0.06 * S + 0.18 * h, b = -0.32 * S + 0.48 * h + 0.1 * A, k = -0.2 * S + 0.38 * h, y = 0.42 * h, v = 0.36 * h;
      break;
    }
    case "draw":
      M = -0.62 * S + 0.22 * h, p = -0.18 * S, f = -0.09 * S + 0.04 * h, l *= 0.4, b = -0.28 * S + 0.1 * h, k = -0.16 * S + 0.08 * h, y = -0.3 * S + 0.12 * h, v = 0.25 * S;
      break;
    case "flick":
      M = -0.58 * S + 1.65 * h, p = 0.22 * S - 0.28 * h, f = -0.05 * S + 0.09 * h, u = 0.03 * S, b = -0.18 * S + 0.24 * h, y = 0.15 * S;
      break;
    case "bite":
      f = -0.22 * S + 0.44 * h, u = -0.045 * h, k = -0.12 * S + 0.32 * h;
      break;
    case "cast":
      M = -0.95 * S + 0.85 * h, f = -0.22 * S + 0.14 * h, u = 0.11 * S + 0.04 * h, l *= 0.5, b = -0.1 * S + 0.14 * h, y = -0.45 * S + 0.3 * h, v = -0.2 * S + 0.2 * h;
      break;
    default:
      M = 1.35 * h - 0.4 * S, f = -0.14 * S + 0.22 * h, k = -0.15 * S + 0.3 * h;
  }
  return { reach: l, pitch: f, lift: u, twist: b, stance: k, weaponX: M, weaponZ: p, offhandX: y, offhandY: v, wind: S, strike: h, second: T, phase: w };
}
function Fo(e, t, n) {
  return t ? n ? "draw" : "flick" : e === "unarmed" || e === "fist" ? "unarmed" : e === "sword" || e === "rapier" ? "arc" : e === "spear" || e === "glaive" ? "thrust" : e === "axe" || e === "mace" || e === "hammer" || e === "greatsword" ? "smash" : e === "dagger" ? "jab2" : "lunge";
}
const Un = /* @__PURE__ */ new Set(["rat", "albino_rat", "fetid_rat", "swarm", "bat", "crab", "silt_lurker", "spinner", "mimic", "scorpio", "gnoll", "dwarf_ghoul", "slime", "scavenger"]), $n = /* @__PURE__ */ new Set(["brute", "golem", "ironclad_colossus", "gaol_bulwark", "burning_fist", "mire_sovereign"]), qn = /* @__PURE__ */ new Set([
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
]), Nn = /* @__PURE__ */ new Set(["skeleton", "shade_duelist", "razor_phantom"]), Yn = /* @__PURE__ */ new Set(["prison_guard", "chain_binder"]), Xn = /* @__PURE__ */ new Set(["thief", "monk_enemy"]);
function Zn(e, t) {
  return t ? qn.has(e) ? "cast" : "draw" : Un.has(e) ? "bite" : $n.has(e) ? "smash" : Nn.has(e) ? "arc" : Yn.has(e) ? "thrust" : Xn.has(e) ? "jab2" : "lunge";
}
const Kn = {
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
function Jn(e) {
  return Kn[e] ?? "flesh";
}
function Ho(e) {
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
function jo(e) {
  const t = e.toLowerCase(), n = Jn(e);
  return n === "bone" || t.includes("skeleton") || t.includes("bone") ? { style: "crumble", particleKind: "bone_scatter" } : t === "spark_automaton" || t === "ironclad_colossus" || t.includes("automaton") || t.includes("clockwork") || t.includes("dm") ? { style: "crumble", particleKind: "spark_short" } : n === "spirit" || t.includes("shadow") || t.includes("wraith") || t.includes("phantom") || t.includes("shade") || t.includes("void") ? { style: "dissolve", particleKind: "shadow_wisp" } : n === "stone" ? { style: "crumble", particleKind: "crumble" } : n === "ooze" || t === "swarm" || t === "bat" || t === "spinner" || t.endsWith("rat") ? { style: "collapse", particleKind: "slime_pool" } : { style: "topple", particleKind: "topple" };
}
function Vo(e, t, n) {
  t = De(t);
  const o = (c, l) => De((t - c) / (l - c)), a = (c) => Math.sin(Math.PI * c) ** 2, s = 0.22 * Se(o(0, 0.3)), i = Se(o(0.78, 1));
  switch (e) {
    case "collapse": {
      const c = o(0.04, 0.4) ** 1.6, l = a(o(0, 0.4)), w = a(o(0.38, 0.56));
      return { pitch: -0.12 * l, roll: 0.5 * n * c, sink: 0.1 * l - 0.06 * c - 0.25 * i, scaleXZ: 1 + 0.35 * c + 0.08 * w, scaleY: 1 - 0.7 * c - 0.08 * w - 0.05 * i, slide: s * 0.8, spin: 0.35 * n * c };
    }
    case "crumble": {
      const c = Math.sin(t * 90) * 0.05 * o(0, 0.06) * (1 - o(0.2, 0.32)), l = o(0.12, 0.3) ** 2, w = o(0.34, 0.56) ** 2, h = a(o(0.56, 0.68)) * 0.04;
      return { pitch: -0.1 * l - 0.25 * w, roll: c + n * (0.08 * l + 0.26 * w), sink: -0.12 * l - 0.18 * w + h - 0.3 * i, scaleXZ: 1 + 0.16 * w, scaleY: 1 - 0.14 * l - 0.44 * w, slide: s * 0.3, spin: 0.2 * n * w };
    }
    case "dissolve": {
      const c = Se(t), l = a(o(0, 0.7));
      return { pitch: -0.2 * c, roll: 0.06 * n * l, sink: 0.3 * c, scaleXZ: 1 - 0.9 * c, scaleY: 1 + 0.28 * l - 0.55 * c * c, slide: s * 0.6, spin: 2.2 * c * c };
    }
    default: {
      const c = a(o(0, 0.24)), l = o(0.14, 0.5) ** 2.2, w = a(o(0.5, 0.64));
      return { pitch: -0.16 * c - Math.PI / 2 * l + 0.13 * w, roll: n * (0.05 * c + 0.25 * l), sink: -0.03 * c - 0.1 * l - 0.34 * i, scaleXZ: 1, scaleY: 1, slide: s, spin: 0.25 * n * l };
    }
  }
}
function Uo(e) {
  return e === "collapse" ? 0.4 : e === "crumble" ? 0.56 : 0.5;
}
function $o(e, t) {
  const n = e === "dissolve" ? 0.9 : e === "crumble" ? 1.05 : e === "collapse" ? 0.85 : 1.15;
  return t ? n * 1.5 : n;
}
function qo(e, t, n = !1) {
  return e.hit ? e.damage <= 0 || t && n && e.damage <= 1 ? "block" : e.crit ? "crit" : "hit" : t ? "dodge" : "miss";
}
const Ye = { cruise: 10, accel: 62, brake: 78, snapDist: 4.2 }, Qn = 1.5;
function No(e, t, n) {
  return t ? e : n && e === 1 ? 1.2 : e * Qn;
}
function Yo(e, t, n = 1, o = !1) {
  const a = e.targetX - e.curX, s = e.targetZ - e.curZ, i = Math.hypot(a, s);
  if (i < 1e-4 || o || i > Ye.snapDist)
    return e.curX = e.targetX, e.curZ = e.targetZ, e.vel = 0, 0;
  const c = Math.max(0.5, n), l = Math.max(Ye.cruise * c, i * 12 * c), w = Ye.brake * c * c, h = Math.min(l, Math.sqrt(2 * w * i) + 0.6 * c);
  let f = e.vel ?? 0;
  const u = h - f;
  f += u > 0 ? Math.min(u, Ye.accel * c * c * t) : Math.max(u, -w * t), f = Math.max(0, f);
  let M = f * t;
  return M >= i ? (M = i, e.curX = e.targetX, e.curZ = e.targetZ) : (e.curX += a / i * M, e.curZ += s / i * M), e.vel = f, e.stride = ((e.stride ?? 0) + M * Math.PI) % (Math.PI * 2), M;
}
function Xo(e, t = 1) {
  return De((e ?? 0) / (Ye.cruise * Math.max(0.5, t) * 0.55));
}
function Zo(e, t, n, o) {
  const a = Math.sin(e) * Math.max(0, Math.min(1, t));
  return !n || o ? { left: a * 0.5, right: -a * 0.5 } : { left: a > 0 ? a * 0.82 : a * 0.34, right: a < 0 ? -a * 0.82 : -a * 0.34 };
}
function Ko(e, t, n, o) {
  let a = t - e;
  a = Math.atan2(Math.sin(a), Math.cos(a));
  const s = o * n, i = Math.abs(a) <= s ? a : Math.sign(a) * Math.max(s, Math.abs(a) * Math.min(1, n * 14));
  return e + i;
}
const eo = {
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
function Jo(e) {
  return eo[e] ?? null;
}
function Qo(e) {
  return e.isAlly ? "calm" : e.aiState === "sleeping" ? "sleeping" : e.aiState === "fleeing" ? "fleeing" : e.maxHp > 0 && e.hp / e.maxHp < 0.35 ? "hurt" : e.aiState === "hunting" ? "hunting" : "calm";
}
function ea(e) {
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
function ta(e) {
  return Math.sin(Math.PI * De(e));
}
class to {
  constructor() {
    /** Bone 0 holds everything that never moves on its own. */
    Te(this, "bones", [new r.Bone()]);
    Te(this, "joints", {});
    Te(this, "pivots", [new r.Vector3()]);
    Te(this, "owner", /* @__PURE__ */ new Map());
    Te(this, "built");
  }
  get used() {
    return this.bones.length > 1;
  }
  /** Hang `parts` (direct children of the body, placed as usual) on a joint at `pivot`, in body space. */
  attach(t, n, o, a) {
    const s = new r.Bone();
    s.name = t;
    const i = new r.Vector3(...n), c = a ? this.bones.indexOf(this.joints[a]) : 0;
    s.position.copy(i).sub(this.pivots[c]), s.userData.rest = s.position.clone(), this.bones[c].add(s);
    const l = this.bones.push(s) - 1;
    this.pivots.push(i), this.joints[t] = s;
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
function no(e, t) {
  const n = e.attributes.position.count, o = new Uint8Array(n * 4), a = new Uint8Array(n * 4);
  for (let s = 0; s < n; s++)
    o[s * 4] = t, a[s * 4] = 255;
  e.setAttribute("skinIndex", new r.BufferAttribute(o, 4)), e.setAttribute("skinWeight", new r.BufferAttribute(a, 4, !0));
}
function Qt(e, t, n, o = 0) {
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
      const a = (i) => [-0.55 * t + 0.05 * n, i * (0.75 * t - 0.35 * n), 0], s = (i) => [0, -i * 0.7 * t, 0];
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
function oo(e) {
  const t = Zn(e, !1);
  return Vn(t, It[t].impactAt * 0.72).pitch;
}
function na(e) {
  return Qt(e, 0, 0) !== null;
}
function oa(e, t, n, o, a = 0, s = 0) {
  const i = { joints: {}, slide: {}, lift: 0, roll: 0, squash: 0 };
  if (e === "slime")
    return i.squash = 0.16 * Math.sin(n * 2) * o, i.lift = 0.05 * Math.max(0, -Math.sin(n * 2)) * o, i;
  if (!t) return null;
  if (t.tripodA) {
    const c = n * 3, l = (w) => [0, 0.06 * Math.max(0, Math.sin(w)) * o, 0.07 * Math.cos(w) * o];
    return i.slide = { tripodA: l(c), tripodB: l(c + Math.PI) }, i.roll = 0.035 * Math.sin(c) * o, i;
  }
  if (t.legFL) {
    const c = n * (e === "gnoll" ? 2 : 3), l = 0.75 * Math.sin(c) * o;
    return i.joints = { legFL: [l, 0, 0], legBR: [l, 0, 0], legFR: [-l, 0, 0], legBL: [-l, 0, 0] }, i.lift = 0.03 * Math.abs(Math.cos(c)) * o, i;
  }
  if (t.legL) {
    const c = n * 2, l = 0.65 * Math.sin(c) * o;
    return i.joints = { legL: [l, 0, 0], legR: [-l, 0, 0] }, i.lift = 0.035 * Math.abs(Math.cos(c)) * o, i.roll = 0.04 * Math.sin(c) * o, i;
  }
  if (t.wingL) {
    const c = Math.sin(a * 15) * (0.35 + 0.15 * o) * (1 - s);
    return i.joints = { wingL: [0, 0, -c], wingR: [0, 0, c] }, i.lift = -0.05 * c, i;
  }
  return null;
}
function aa(e, t, n = null) {
  for (const o in e) {
    const a = o, s = e[a], i = t?.joints[a], c = n?.joints[a], l = n?.slide[a];
    s.rotation.set((i?.[0] ?? 0) + (c?.[0] ?? 0), (i?.[1] ?? 0) + (c?.[1] ?? 0), (i?.[2] ?? 0) + (c?.[2] ?? 0)), s.position.copy(s.userData.rest), l && s.position.set(s.position.x + l[0], s.position.y + l[1], s.position.z + l[2]);
  }
}
function sa(e) {
  return e === "windup" || e === "charge" ? 1 : e === "melee" || e === "ranged" || e === "pull" ? 0.65 : 0;
}
function ra(e, t, n, o, a) {
  return n !== null && n !== "windup" ? 0 : n === "windup" ? e : a ? t : e + (t - e) * Math.min(1, o * 8);
}
function ia(e, t, n, o = 0) {
  const a = t?.wind ?? 0, s = Math.max(a, Math.min(1, n * (1 + 0.08 * o)));
  if (s === 0 && !t) return null;
  const i = Qt(e, s, t?.strike ?? 0, t?.second ?? 0);
  return i && s > a && (i.pitch += oo(e) * (s - a)), i;
}
const ca = { hit: 0.24, crit: 0.45, block: 0.32, miss: 0.32 }, ao = /* @__PURE__ */ new Set(["skeleton", "prison_guard"]);
function da(e, t, n, o, a = 1) {
  const s = { pitch: 0, lift: 0, joints: {}, squash: 0 };
  if (e === "slime")
    return s.squash = o * (n === "crit" ? 0.34 : n === "hit" ? 0.22 : n === "block" ? -0.12 : 0.42), s;
  if (!t) return null;
  const i = n === "crit" ? 1.6 : 1, c = (l, w, h = 0, f = 0) => {
    t[l] && (s.joints[l] = [w * o, h * o, f * o]);
  };
  if (n === "hit" || n === "crit") {
    c("head", -0.38 * i, 0.18 * a * i), c("jaw", 0.4 * i), c("tail", -0.4 * i, 0.3 * a);
    for (const [l, w] of [["L", -1], ["R", 1]])
      c(`arm${l}`, -0.35 * i, w * 0.45 * i), c(`wing${l}`, 0, w * 0.3 * i, -w * 0.55 * i), c(`claw${l}`, -0.2 * i, w * 0.4 * i), c(`pincer${l}`, 0, -w * 0.5), c(`leg${l}`, (w === a ? 0.3 : -0.12) * i), c(`legF${l}`, -0.25 * i), c(`legB${l}`, -0.2 * i);
    s.lift = -0.02 * o * i;
  } else if (n === "block") {
    c("head", 0.4), c("forelegs", 0.12);
    for (const [l, w] of [["L", -1], ["R", 1]])
      ao.has(e) ? l === "L" && c("armL", -0.7, 0.55) : c(`arm${l}`, -1, -w * 0.5), c(`wing${l}`, 0, -w * 0.8, -w * 0.2), c(`claw${l}`, -0.35, -w * 0.5), c(`leg${l}`, w * 0.16);
    s.pitch = 0.1 * o;
  } else {
    c("head", -0.12, 0.45 * a), c("tail", 0, -0.5 * a), c("tripodA", 0, 0.12 * a);
    for (const [l, w] of [["L", -1], ["R", 1]])
      c(`arm${l}`, 0.35, w * 0.15), c(`wing${l}`, 0, 0, w * 0.5), c(`claw${l}`, -0.15, w * 0.15), c(`leg${l}`, w === a ? 0.4 : -0.3), c(`legF${l}`, 0.3), c(`legB${l}`, -0.3);
    s.pitch = -0.16 * o, s.lift = (t.wingL && !t.legL ? 0.16 : 0.05) * o;
  }
  return s;
}
function la(e, t, n = 1) {
  if (!e || !t) return t ?? e;
  const o = { ...t.joints };
  for (const a in e.joints) {
    const s = a, i = e.joints[s], c = t.joints[s] ?? [0, 0, 0];
    o[s] = [i[0] * n + c[0], i[1] * n + c[1], i[2] * n + c[2]];
  }
  return { pitch: e.pitch * n + t.pitch, lift: e.lift * n + t.lift, joints: o };
}
function ha(e) {
  const t = Math.max(0, Math.min(1, e.strike));
  return { wind: 0.45 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)), strike: t * t, second: e.second };
}
const so = {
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
function wa(e, t) {
  const n = Math.min(1, t * 9);
  for (const o in e) {
    const a = e[o], s = so[o] ?? [0, 0, 0], i = a.rotation;
    i.set(i.x + (s[0] - i.x) * n, i.y + (s[1] - i.y) * n, i.z + (s[2] - i.z) * n), a.position.lerp(a.userData.rest, n);
  }
}
const ro = 0.17;
function io(e, t) {
  const n = new r.Group();
  n.name = "bowString";
  const o = x("hero_bowstring", () => new r.MeshStandardMaterial({ color: 15067115, roughness: 0.5 })), a = (l) => {
    const w = new r.Group();
    return w.position.set(...l), w.add(z(o, [0, 0, 0], [0, -1, 0], 4e-3, 4e-3, 5)), w;
  };
  n.add(a(e), a(t));
  const s = new r.Group(), i = x("bow_arrow_shaft", () => new r.MeshStandardMaterial({ color: 11569755, roughness: 0.8 })), c = x("bow_arrow_head", () => new r.MeshStandardMaterial({ color: 13358561, roughness: 0.4, metalness: 0.5 }));
  return s.add(d(new I(7e-3, 7e-3, 0.34, 6), i, [0, 0, 0.17], [Math.PI / 2, 0, 0])), s.add(d(new G(0.016, 0.05, 6), c, [0, 0, 0.365], [Math.PI / 2, 0, 0])), n.add(s), co(n, 0), n;
}
function co(e, t) {
  const [n, o, a] = e.children, s = (n.position.y + o.position.y) / 2, i = n.position.z - ro * t;
  for (const c of [n, o]) {
    const l = s - c.position.y, w = i - c.position.z;
    c.scale.y = Math.hypot(l, w), c.rotation.x = Math.atan2(-w, -l);
  }
  a.visible = t > 0.04, a.position.set(0, s, i);
}
function ua(e) {
  const t = It.draw.impactAt;
  if (e <= 0 || e >= 1) return 0;
  if (e < t) return 1 - Math.pow(1 - Math.min(1, e / (t * 0.72)), 3);
  const n = (e - t) / (1 - t);
  return -0.16 * Math.sin(n * Math.PI * 4) * Math.pow(1 - n, 2);
}
const Wt = {
  outCubic: (e) => 1 - Math.pow(1 - e, 3),
  inOutSine: (e) => -(Math.cos(Math.PI * e) - 1) / 2,
  /** 0 → 1 → 0 over t in [0, 1], peaking at `peak` */
  pulse: (e, t = 0.35) => e < t ? Wt.outCubic(e / t) : 1 - Wt.inOutSine((e - t) / (1 - t))
};
let Qe = null;
function lo() {
  if (Qe) return Qe;
  const e = document.createElement("canvas");
  e.width = 64, e.height = 64;
  const t = e.getContext("2d");
  return t.fillStyle = "#93c5fd", t.font = "bold 34px system-ui, sans-serif", t.textAlign = "center", t.textBaseline = "middle", t.fillText("zZ", 32, 34), Qe = new r.CanvasTexture(e), Qe;
}
let ut = null, ft = null, Mt = null;
function ho(e) {
  if (e === "alert" && ut) return ut;
  if (e === "lost" && ft) return ft;
  if (e !== "alert" && e !== "lost" && Mt) return Mt;
  const t = document.createElement("canvas");
  t.width = 64, t.height = 64;
  const n = t.getContext("2d");
  n.font = "900 44px system-ui, sans-serif", n.textAlign = "center", n.textBaseline = "middle", n.lineWidth = 6, n.strokeStyle = "rgba(15,23,42,0.9)";
  const o = e === "alert" ? "!" : e === "lost" ? "…" : "?";
  n.strokeText(o, 32, 34), n.fillStyle = e === "alert" ? "#ef4444" : e === "lost" ? "#94a3b8" : "#facc15", n.fillText(o, 32, 34);
  const a = new r.CanvasTexture(t);
  return e === "alert" ? ut = a : e === "lost" ? ft = a : Mt = a, a;
}
const Ot = /* @__PURE__ */ new Map();
function fa(e) {
  const t = Ot.get(e);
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
  return Ot.set(e, s), s;
}
let Ue = null;
function wo() {
  if (Ue) return Ue;
  if (typeof document > "u") return null;
  const e = document.createElement("canvas");
  e.width = 64, e.height = 64;
  const t = e.getContext("2d");
  if (!t) return null;
  const n = t.createRadialGradient(32, 32, 2, 32, 32, 31);
  return n.addColorStop(0, "rgba(3, 5, 10, 0.78)"), n.addColorStop(0.42, "rgba(3, 5, 10, 0.52)"), n.addColorStop(0.74, "rgba(4, 7, 12, 0.18)"), n.addColorStop(1, "rgba(4, 7, 12, 0.0)"), t.fillStyle = n, t.fillRect(0, 0, 64, 64), Ue = new r.CanvasTexture(e), Ue.needsUpdate = !0, Ue;
}
const uo = new r.PlaneGeometry(0.92, 0.92);
let $e = null;
function fo() {
  if ($e) return $e;
  const e = wo();
  return $e = new r.MeshBasicMaterial({
    color: 16777215,
    map: e,
    transparent: !0,
    opacity: e ? 0.92 : 0.42,
    depthWrite: !1,
    polygonOffset: !0,
    polygonOffsetFactor: -1
  }), $e.userData.shared = !0, $e;
}
const Mo = "torchworn_shade_v3", st = /* @__PURE__ */ new WeakMap();
let et = null;
function po() {
  return et || (et = new r.RingGeometry(0.17, 0.24, 24), et.userData.shared = !0), et;
}
function en(e, t) {
  const n = e.userData.shade ?? {}, o = { rim: t.rim ?? n.rim, ao: t.ao ?? n.ao };
  e.userData.shade = o;
  let a = st.get(e);
  if (a) {
    a.uAoStrength.value = o.ao ? 1 : 0, o.rim ? (a.uRimColor.value.setHex(o.rim.color), a.uRimStrength.value = o.rim.strength) : a.uRimStrength.value = 0;
    return;
  }
  a = {
    uAoStrength: { value: o.ao ? 1 : 0 },
    uRimColor: { value: new r.Color(o.rim?.color ?? 0) },
    uRimStrength: { value: o.rim?.strength ?? 0 }
  }, st.set(e, a), e.onBeforeCompile = (s) => {
    const i = st.get(e);
    s.uniforms.uAoStrength = i.uAoStrength, s.uniforms.uRimColor = i.uRimColor, s.uniforms.uRimStrength = i.uRimStrength, s.vertexShader = `varying float vTwWorldY;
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
  }, e.customProgramCacheKey = () => Mo, e.needsUpdate = !0;
}
function Be(e, t = 10405354, n = 0.34) {
  return en(e, { rim: { color: t, strength: n } }), e;
}
function u0(e) {
  return e.traverse((t) => {
    const n = t;
    if (!n.isMesh) return;
    const o = Array.isArray(n.material) ? n.material : [n.material];
    for (const a of o) {
      const s = a;
      !s.isMeshStandardMaterial || s.userData.noAo || s.userData.shade?.ao && st.has(s) || en(s, { ao: !0 });
    }
  }), e;
}
function pe(e = 1) {
  const t = new r.Mesh(uo, fo());
  return t.rotation.x = -Math.PI / 2, t.position.y = 0.022, t.scale.setScalar(e), t.renderOrder = 1, t;
}
function Ma(e, t, n, o) {
  const a = e.quaternion.clone().invert();
  t.position.set(n - e.position.x, 0.03 - e.position.y, o - e.position.z).applyQuaternion(a), t.quaternion.copy(a);
}
function mo() {
  const e = new r.Shape();
  e.moveTo(-2.5, -2.5), e.lineTo(2.5, -2.5), e.lineTo(2.5, 2.5), e.lineTo(-2.5, 2.5), e.closePath();
  const t = new r.Path();
  t.moveTo(-2.4, -2.4), t.lineTo(-2.4, 2.4), t.lineTo(2.4, 2.4), t.lineTo(2.4, -2.4), t.closePath(), e.holes.push(t);
  const n = new r.ShapeGeometry(e);
  n.rotateX(-Math.PI / 2);
  const o = new r.Mesh(n, new r.MeshBasicMaterial({ color: 16436245, transparent: !0, opacity: 0.28, depthWrite: !1, side: r.DoubleSide }));
  return o.name = "wardenAura", o.position.y = 0.03, o;
}
function H0(e, t = [], n) {
  const o = new Set(t.filter(Boolean)), a = /* @__PURE__ */ new Map();
  for (const s of e.children) {
    const i = s;
    if (!i.isMesh || o.has(i) || i.children.length > 0 || Array.isArray(i.material) || Object.keys(i.userData).length > 0) continue;
    const c = a.get(i.material) ?? [];
    c.push(i), a.set(i.material, c);
  }
  for (const [s, i] of a) {
    const c = n !== void 0 && i.some((M) => n.boneOf(M) > 0);
    if (i.length < 2 && !c) continue;
    const l = [];
    for (const M of i) {
      M.updateMatrix();
      let p = M.geometry.index ? M.geometry.toNonIndexed() : M.geometry.clone();
      for (const y of Object.keys(p.attributes))
        y !== "position" && y !== "normal" && y !== "uv" && p.deleteAttribute(y);
      p.attributes.uv || p.setAttribute("uv", new r.BufferAttribute(new Float32Array(p.attributes.position.count * 2), 2)), p.applyMatrix4(M.matrix), c && no(p, n.boneOf(M)), l.push(p);
    }
    const w = wn(l, !1);
    for (const M of l) M.dispose();
    if (!w) continue;
    const h = i.some((M) => M.castShadow);
    for (const M of i) e.remove(M);
    const f = /* @__PURE__ */ new Set();
    e.traverse((M) => {
      const p = M.geometry;
      p && f.add(p);
    });
    for (const M of i) f.has(M.geometry) || M.geometry.dispose();
    const u = c ? n.skin(w, s) : new r.Mesh(w, s);
    u.castShadow = h, u.receiveShadow = i.some((M) => M.receiveShadow), u.userData.mergedParts = i.length, e.add(u);
  }
}
function pa(e) {
  return `${e?.head?.templateId ?? ""}:${e?.hands?.templateId ?? ""}:${e?.feet?.templateId ?? ""}`;
}
function ma(e) {
  const t = e.equipment?.weapon?.templateId ?? "", n = e.equipment?.armor?.tier ?? 1, o = e.equipment?.armor?.glyph ?? "", a = /shield/i.test(t), s = e.heroClass === "warrior" || a || (e.shield ?? 0) > 0, i = e.heroClass === "warrior" || n >= 3, c = e.heroClass === "warrior" || e.heroClass === "rogue" || e.heroClass === "huntress" || n >= 2 || !!o, l = !!e.runRelics?.some((u) => /lantern/i.test(u)), w = [...(e.inventory ?? []).filter((u) => !cn.has(u.templateId ?? "")), e.equipment?.trinket, e.equipment?.trinket2].some((u) => /lantern/i.test(u?.templateId ?? "")), h = l || w || e.heroClass === "cleric" || e.torchState === "bright", f = e.torchState !== "doused";
  return {
    hasShield: s,
    hasHelm: i,
    hasCloak: c,
    hasLantern: h,
    lanternLit: f,
    shieldTier: Math.max(1, n),
    subclass: e.subclass
  };
}
function ga(e = "warrior", t, n = 3718648, o) {
  const a = new r.Group(), s = new r.Group();
  s.rotation.order = "YXZ";
  const i = pe(1);
  a.add(i, s);
  const c = {
    warrior: { primary: 7307153, secondary: 10367530, accent: 3718648 },
    mage: { primary: 3753849, secondary: 1976635, accent: 6333946 },
    rogue: { primary: 3359061, secondary: 1973038, accent: 8490232 },
    huntress: { primary: 2976335, secondary: 6045747, accent: 4906624 },
    duelist: { primary: 7419466, secondary: 3359061, accent: 16020150 },
    cleric: { primary: 14870768, secondary: 9584654, accent: 16436245 }
  }, l = c[e] ?? c.warrior, w = t?.armor?.tier ?? 1, h = {
    1: { color: l.primary, metalness: 0.12, roughness: 0.72 },
    2: { color: 8145441, metalness: 0.18, roughness: 0.65 },
    3: { color: 9016479, metalness: 0.55, roughness: 0.56 },
    4: { color: 6582398, metalness: 0.68, roughness: 0.49 },
    5: { color: 11714247, metalness: 0.8, roughness: 0.42 }
  }, f = h[w] ?? h[1], u = Be(
    new r.MeshStandardMaterial({
      color: w >= 2 ? f.color : l.primary,
      roughness: f.roughness,
      metalness: f.metalness
    }),
    12244722,
    0.3
  ), M = Be(
    new r.MeshStandardMaterial({ color: l.secondary, roughness: 0.8 }),
    11586792,
    0.24
  ), p = new r.MeshStandardMaterial({ color: 15122072, roughness: 0.7 }), y = Be(
    new r.MeshStandardMaterial({ color: 11188162, roughness: 0.48, metalness: 0.72 }),
    13361397,
    0.24
  ), v = new r.MeshStandardMaterial({
    color: l.accent,
    emissive: l.accent,
    emissiveIntensity: 0.75,
    roughness: 0.25
  }), b = l0("hero_boot", "leather", 3810840, { roughness: 0.86 }), k = (C) => {
    const D = new r.Group();
    D.position.set(C * 0.105, 0.24, 0);
    const F = new r.Mesh(new I(0.064, 0.056, 0.13, 10), M);
    F.position.set(0, -0.04, 0);
    const V = new r.Mesh(new m(0.052, 10, 8), w >= 2 || e === "warrior" ? y : u);
    V.position.set(0, -0.1, 0.018);
    const X = new r.Mesh(new I(0.056, 0.05, 0.11, 10), b);
    X.position.set(0, -0.16, 0);
    const K = new r.Mesh(new I(0.066, 0.058, 0.032, 10), b);
    K.position.set(0, -0.115, 0);
    const Y = new r.Mesh(new m(0.052, 10, 8), b);
    Y.scale.set(0.95, 0.56, 1.52), Y.position.set(0, -0.215, 0.032);
    const w0 = new r.Mesh(new g(0.072, 0.035, 0.062), b);
    return w0.position.set(0, -0.222, -0.025), D.add(F, V, X, K, Y, w0), D;
  }, T = k(-1), S = k(1), P = 0.175 + (w - 1) * 0.014, A = d(
    q([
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
  ), R = l0("hero_belt", "leather", 3877404, { roughness: 0.85 }), H = l0("hero_buckle", "metal", 13938487, { roughness: 0.32, metalness: 0.82 }), L = new r.Mesh(new _(P * 0.88, 0.028, 8, 16), R);
  L.rotation.x = Math.PI / 2, L.scale.set(1.06, 0.88, 1), L.position.set(0, 0.275, 0);
  const W = new r.Mesh(new g(0.085, 0.062, 0.042), H);
  W.position.set(0, 0.275, P * 0.82);
  const E = new r.Mesh(new g(0.048, 0.36, P * 1.68), R);
  E.position.set(0, 0.44, 5e-3), E.rotation.z = 0.56;
  const e0 = new r.Group();
  e0.position.set(-P - 0.045, 0.52, 0.01), e0.rotation.z = 0.22;
  const s0 = new r.Mesh(new m(0.056, 10, 8), u), n0 = new r.Mesh(new I(0.052, 0.046, 0.16, 10), u);
  n0.position.set(0, -0.07, 0);
  const Z = new r.Mesh(new I(0.046, 0.04, 0.14, 10), M);
  Z.position.set(-0.01, -0.18, 0.04), Z.rotation.x = -0.35;
  const r0 = new r.Mesh(new I(0.048, 0.044, 0.036, 10), R);
  r0.position.set(-0.012, -0.22, 0.058), r0.rotation.x = -0.35;
  const h0 = new r.Mesh(new m(0.048, 10, 8), R);
  h0.name = "offHandGlove", h0.scale.set(0.92, 1.1, 1.15), h0.position.set(-0.015, -0.25, 0.075), e0.add(s0, n0, Z, r0, h0);
  const z0 = new r.Mesh(new I(0.068, 0.082, 0.09, 10), p);
  z0.position.set(0, 0.635, 0);
  const t0 = new r.Mesh(new m(0.15, 16, 12), p);
  t0.scale.set(0.96, 1.04, 1.02), t0.position.set(0, 0.755, 0);
  const o0 = new r.Mesh(new g(0.15, 0.026, 0.04), p);
  o0.position.set(0, 0.79, 0.125);
  const p0 = new r.Mesh(new G(0.022, 0.045, 6), p);
  p0.rotation.x = Math.PI / 2 - 0.2, p0.position.set(0, 0.75, 0.148);
  const _0 = x("hero_eye", () => new r.MeshBasicMaterial({ color: 1120295 })), G0 = new r.Mesh(new m(0.02, 8, 6), _0);
  G0.position.set(-0.052, 0.765, 0.132);
  const j0 = G0.clone();
  if (j0.position.x = 0.052, s.add(T, S, A, L, W, E, e0, z0, t0, o0, p0, G0, j0), w >= 2 || e === "warrior") {
    const C = new m(0.105 + (w - 1) * 8e-3, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65), D = new r.Mesh(C, w >= 3 || e === "warrior" ? y : u);
    D.scale.set(1.08, 0.85, 1.05), D.position.set(-P - 0.035, 0.57, 0), D.rotation.z = 0.25;
    const F = D.clone();
    F.position.x = P + 0.035, F.rotation.z = -0.25, s.add(D, F);
  }
  if (w >= 4 || e === "warrior") {
    let C;
    if (e === "warrior") {
      const V = new r.Shape();
      V.moveTo(-P * 0.83, 0.105), V.lineTo(P * 0.83, 0.105), V.lineTo(P * 0.97, 0.055), V.lineTo(P * 0.61, -0.087), V.lineTo(0, -0.12), V.lineTo(-P * 0.61, -0.087), V.lineTo(-P * 0.97, 0.055), V.closePath(), C = d(R0(V, 0.064, 0.012), y, [0, 0.46, P * 0.91]), E.scale.z = 0.18, E.position.z = P * 0.91 + 0.035;
    } else
      C = d(new I(P * 1.12, P * 0.92, 0.24, 10, 1, !1, -0.95, 1.9), y, [0, 0.46, 0.025]);
    const D = new r.Mesh(new g(0.12, 0.11, 0.045), y);
    D.position.set(-0.1, 0.21, 0.12), D.rotation.x = -0.15;
    const F = D.clone();
    F.position.x = 0.1, s.add(C, D, F);
  }
  if (w >= 5) {
    const C = new r.Mesh(new _(0.15, 0.025, 6, 12), H);
    C.rotation.x = Math.PI / 2, C.position.set(0, 0.88, 0), s.add(C);
  }
  const i0 = new r.Group();
  i0.position.set(P + 0.09, 0.46, 0.06);
  const Y0 = new r.Mesh(new I(0.052, 0.046, 0.16, 10), u);
  Y0.position.set(-0.02, 0.02, -0.02), Y0.rotation.z = -0.18;
  const Q0 = new r.Mesh(new I(0.048, 0.044, 0.036, 10), R);
  Q0.position.set(-8e-3, -0.025, 8e-3), Q0.rotation.x = 0.35;
  const V0 = new r.Mesh(new m(0.048, 10, 8), R);
  V0.scale.set(0.92, 1.1, 1.15), V0.position.set(0, -0.05, 0.03);
  const ee = new r.Object3D();
  ee.name = "handTip", ee.position.set(0, 0.04, 0.24), i0.add(Y0, Q0, V0, ee), s.add(i0);
  const m0 = t?.weapon?.templateId ?? "", O = t?.weapon?.level ?? 0, N = t?.armor?.level ?? 0, c0 = O >= 3 ? new r.MeshStandardMaterial({ color: 16707722, emissive: 16096779, emissiveIntensity: 0.75, metalness: 0.85, roughness: 0.2 }) : y;
  if (m0) {
    const C = Nt(m0), D = Ne({ templateId: m0, level: O });
    D.position.set(0, -0.03, 0.045), D.rotation.x = C === "staff" || C === "spear" || C === "glaive" ? 0.32 : C === "dagger" ? 0.78 : 0.55, i0.add(D);
  }
  const L0 = (C) => new r.MeshStandardMaterial({ color: C.color ?? 10129284, roughness: gt.has(C.templateId) ? 0.42 : 0.78, metalness: gt.has(C.templateId) ? 0.6 : 0.08 }), x0 = t?.head, v0 = x0 ? Yt(x0.templateId, L0(x0)) : null, Pt = !!v0 && x0.templateId !== "mask_court", de = (...C) => Pt ? [] : C;
  if (v0 && (v0.name = "wornHead", v0.position.set(0, 0.765, 0), s.add(v0)), t?.hands) {
    const C = L0(t.hands), D = pt(t.hands.templateId, C);
    D.name = "wornGlove", D.position.copy(h0.position), D.rotation.x = -0.15, e0.add(D);
    const F = pt(t.hands.templateId, C);
    F.name = "wornGlove", F.position.copy(V0.position), i0.add(F);
  }
  if (t?.feet) {
    const C = L0(t.feet);
    for (const D of [T, S]) {
      const F = Xt(t.feet.templateId, C);
      F.name = "wornBoot", F.position.set(0, -0.155, 0), D.add(F);
    }
  }
  let I0;
  if (e === "warrior") {
    const C = new r.Mesh(new m(0.178, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.68), y);
    C.position.set(0, 0.78, 0);
    const D = d(q([[0.169, 0.79], [0.197, 0.797], [0.195, 0.826], [0.166, 0.834], [0.169, 0.79]], 14, -1.05, 2.1), H), F = new r.Mesh(new g(0.22, 0.042, 0.07), x("visor_slit", () => new r.MeshBasicMaterial({ color: 988970 })));
    F.position.set(0, 0.77, 0.145);
    const V = new r.Mesh(new g(0.055, 0.11, 0.11), y);
    V.position.set(-0.14, 0.7, 0.04);
    const X = V.clone();
    X.position.x = 0.14;
    const K = new r.Mesh(new g(0.042, 0.06, 0.24), H);
    K.position.set(0, 0.945, -0.02);
    const Y = new r.Mesh(new I(0.022, 0.055, 0.24, 8), M);
    Y.scale.set(0.6, 1, 1.35), Y.rotation.x = -0.62, Y.position.set(0, 1.01, -0.08);
    const w0 = new r.Mesh(new I(0.17, 0.26, 0.44, 8, 1, !0, Math.PI * 0.65, Math.PI * 0.7), M);
    if (w0.material = M.clone(), w0.material.side = r.DoubleSide, w0.name = "heroCape", w0.position.set(0, 0.39, -0.04), !m0) {
      const te = new r.Group();
      te.position.set(0, -0.04, 0.04), te.rotation.x = 0.52;
      const me = new r.Mesh(new m(0.032, 8, 6), H);
      me.position.set(0, -0.1, 0);
      const we = new r.Mesh(new I(0.022, 0.024, 0.12, 8), R);
      we.position.set(0, -0.03, 0);
      const A0 = new r.Mesh(new g(0.19, 0.032, 0.045), H);
      A0.position.set(0, 0.035, 0);
      const b0 = new r.Mesh(new I(8e-3, 0.042, 0.5, 4), c0);
      b0.scale.set(1.2, 1, 0.38), b0.position.set(0, 0.29, 0), te.add(me, we, A0, b0), i0.add(te);
    }
    I0 = new r.Group(), I0.position.set(-0.31, 0.42, 0.2), I0.rotation.set(-0.32, -0.54, -0.14);
    const f0 = new r.Shape();
    f0.moveTo(-0.205, 0.165), f0.lineTo(-0.17, 0.205), f0.lineTo(0.17, 0.205), f0.lineTo(0.205, 0.165), f0.lineTo(0.194, -0.022), f0.lineTo(0.125, -0.145), f0.lineTo(0, -0.235), f0.lineTo(-0.125, -0.145), f0.lineTo(-0.194, -0.022), f0.closePath();
    const le = new r.Mesh(new r.ExtrudeGeometry(f0, {
      depth: 0.048,
      bevelSize: 0.016,
      bevelThickness: 0.014,
      bevelSegments: 2
    }), y), X0 = new r.Mesh(new r.ShapeGeometry(f0), M);
    X0.scale.set(0.84, 0.85, 1), X0.position.z = 0.068;
    const g0 = new r.Mesh(new r.OctahedronGeometry(0.095), H);
    g0.scale.set(0.8, 1.18, 0.42), g0.position.set(0, 0.038, 0.066);
    const he = new r.Mesh(new r.OctahedronGeometry(0.061), v);
    he.scale.set(0.68, 1.1, 0.4), he.position.set(0, 0.038, 0.094), I0.add(le, X0, g0, he);
    const ae = new r.IcosahedronGeometry(0.017);
    for (const [te, me] of [[-0.125, 0.135], [0.125, 0.135], [0, -0.155]]) {
      const we = new r.Mesh(ae, y);
      we.position.set(te, me, 0.064), I0.add(we);
    }
    H0(I0), s.add(...de(C, D, F, V, X, K, Y), w0, I0);
  } else if (e === "mage") {
    const C = x("mage_trim", () => new r.MeshStandardMaterial({
      color: 13935690,
      roughness: 0.42,
      metalness: 0.58
    })), D = x("mage_inner", () => new r.MeshStandardMaterial({
      color: 1975872,
      roughness: 0.85
    })), F = x("mage_leather", () => new r.MeshStandardMaterial({
      color: 5124642,
      roughness: 0.82
    })), V = new r.Mesh(new I(0.27, 0.31, 0.036, 14), u);
    V.position.set(0, 0.85, 0), V.rotation.x = 0.06;
    const X = new r.Mesh(new _(0.165, 0.024, 6, 14), C);
    X.rotation.x = Math.PI / 2, X.position.set(0, 0.88, 0);
    const K = new r.Mesh(new r.OctahedronGeometry(0.036, 0), v);
    K.position.set(0, 0.885, 0.175);
    const Y = new r.Mesh(new G(0.17, 0.32, 12), u);
    Y.position.set(0, 1.03, -0.02), Y.rotation.x = -0.14;
    const w0 = new r.Mesh(new G(0.072, 0.19, 8), u);
    w0.position.set(0.04, 1.21, -0.09), w0.rotation.set(-0.55, 0, -0.25);
    const f0 = new r.Mesh(new I(0.145, 0.22, 0.3, 12), D);
    f0.position.set(0, 0.16, 0);
    const le = new r.Mesh(new I(0.165, 0.265, 0.28, 12), u);
    le.position.set(0, 0.17, 0);
    const X0 = new r.Mesh(new _(0.258, 0.014, 6, 16), C);
    X0.rotation.x = Math.PI / 2, X0.position.set(0, 0.04, 0);
    for (let A0 = 0; A0 < 5; A0++) {
      const b0 = A0 / 5 * Math.PI * 2 + 0.3, D0 = new r.Mesh(new I(0.02, 0.032, 0.26, 6), u);
      D0.position.set(Math.sin(b0) * 0.19, 0.16, Math.cos(b0) * 0.19), s.add(D0);
    }
    const g0 = new r.Mesh(new g(0.11, 0.44, 0.03), C);
    g0.position.set(0, 0.31, 0.165);
    const he = new r.Mesh(new I(0.19, 0.245, 0.13, 12), M);
    he.position.set(0, 0.61, 0);
    const ae = new r.Mesh(new _(0.24, 0.012, 6, 14), C);
    ae.rotation.x = Math.PI / 2, ae.position.set(0, 0.55, 0);
    for (const A0 of [-1, 1]) {
      const b0 = new r.Mesh(new G(0.085, 0.2, 8), u);
      b0.position.set(A0 * 0.24, 0.44, 0.04), b0.rotation.z = A0 * 0.28;
      const D0 = new r.Mesh(new _(0.078, 0.011, 5, 10), C);
      D0.rotation.x = Math.PI / 2, D0.position.set(A0 * 0.26, 0.35, 0.04), A0 > 0 ? (b0.position.sub(i0.position), D0.position.sub(i0.position), i0.add(b0, D0)) : s.add(b0, D0);
    }
    const te = new r.Mesh(new _(0.165, 0.024, 6, 12), F);
    te.rotation.x = Math.PI / 2, te.position.set(0, 0.34, 0);
    const me = new r.Mesh(new I(0.025, 0.028, 0.085, 7), v);
    me.position.set(-0.17, 0.28, 0.06);
    const we = new r.Mesh(new g(0.07, 0.09, 0.05), F);
    if (we.position.set(0.17, 0.28, 0.05), !m0) {
      const A0 = new r.Mesh(
        new I(0.024, 0.032, 0.96, 8),
        x("mage_staff", () => new r.MeshStandardMaterial({ color: 6044190, roughness: 0.82 }))
      );
      A0.position.set(0, 0.06, 0);
      const b0 = new r.Mesh(new I(0.036, 0.03, 0.09, 8), C);
      b0.position.set(0, 0.46, 0);
      const D0 = new r.Mesh(new g(0.018, 0.14, 0.018), C);
      D0.position.set(-0.055, 0.54, 0), D0.rotation.z = 0.26;
      const ct = D0.clone();
      ct.position.x = 0.055, ct.rotation.z = -0.26;
      const _t = new r.Mesh(new r.OctahedronGeometry(0.092, 0), v);
      _t.position.set(0, 0.57, 0);
      const dt = new r.Mesh(new _(0.125, 0.014, 6, 14), C);
      dt.position.set(0, 0.57, 0), dt.rotation.x = 0.65;
      const lt = new r.Object3D();
      lt.name = "projectileTip", lt.position.set(0, 0.62, 0), i0.add(A0, b0, D0, ct, _t, dt, lt);
    }
    s.add(
      ...de(V, X, K, Y, w0),
      f0,
      le,
      X0,
      g0,
      he,
      ae,
      te,
      me,
      we
    );
  } else if (e === "rogue") {
    const C = new r.Mesh(new m(0.188, 20, 14, Math.PI / 2 + 0.62, Math.PI * 2 - 1.24, 0, Math.PI * 0.84), u);
    C.scale.set(1.03, 1.02, 1.14), C.position.set(0, 0.77, -0.03);
    const D = new r.Mesh(new _(0.17, 0.015, 6, 16, Math.PI * 1.1), M);
    D.position.set(0, 0.77, 0.03), D.rotation.set(0.3, Math.PI / 2, 0);
    const F = new r.Mesh(new m(0.158, 18, 10, Math.PI * 0.12, Math.PI * 0.76, Math.PI * 0.52, Math.PI * 0.3), M);
    F.position.set(0, 0.75, 5e-3), s.add(F, ...de(D));
    const V = new r.Mesh(new G(0.135, 0.26, 10), u);
    V.rotation.x = -0.85, V.position.set(0, 0.76, -0.17);
    const X = new r.Mesh(_e([[0.27, 0.14], [0.22, 0.36], [0.16, 0.58]], 5, 0.022, 18), M);
    X.material = M.clone(), X.material.side = r.DoubleSide, X.scale.set(0.95, 1, 0.65), X.name = "heroCape", X.position.set(0, 0.02, -0.09);
    for (const Y of [-0.05, 0.03]) {
      const w0 = new r.Mesh(new I(0.012, 0.01, 0.07, 6), y);
      w0.position.set(Y, 0.44 - Y * 0.5, P * 0.86), w0.rotation.z = -0.45, s.add(w0);
    }
    if (!m0) {
      const Y = Ne({ templateId: "dagger", level: O });
      Y.position.set(0, -0.03, 0.045), Y.rotation.x = 0.78, i0.add(Y);
    }
    const K = new r.Mesh(new r.OctahedronGeometry(0.048, 0), v);
    K.position.set(0, 0.52, P * 0.86), s.add(...de(C, V), X, K);
  } else if (e === "huntress") {
    const C = Be(new r.MeshStandardMaterial({ color: l.primary, roughness: 0.85 }), 12244722, 0.3), D = new r.Mesh(new m(0.182, 20, 14, Math.PI / 2 + 0.7, Math.PI * 2 - 1.4, 0, Math.PI * 0.74), C);
    D.position.set(0, 0.77, -0.02);
    const F = new r.Mesh(new G(0.072, 0.17, 12), C);
    F.position.set(0, 0.91, -0.15), F.rotation.x = -0.65;
    const V = new r.Mesh(q([[0.21, 0.48], [0.18, 0.57], [0.12, 0.62]], 16), C.clone());
    V.name = "heroCape", s.add(...de(F), V);
    const X = l0("hero_bow", "wood", 7029795, { roughness: 0.65 }), K = new r.Group();
    K.name = "huntressBow", K.position.copy(h0.position), e0.add(K);
    const Y = [[0, 0.224, -0.12], [0, 0.14, -0.03], [0, 0, 0], [0, -0.14, -0.03], [0, -0.224, -0.12]];
    for (let g0 = 0; g0 < 4; g0++) K.add(z(X, Y[g0], Y[g0 + 1], g0 === 0 || g0 === 3 ? 0.012 : 0.02, 0.02));
    for (const g0 of [Y[0], Y[4]]) K.add(d(new m(0.016, 8, 6), v, g0));
    const w0 = new r.Mesh(new I(0.026, 0.026, 0.09, 12), R);
    K.add(w0), H0(K), K.add(io(Y[0], Y[4]));
    const f0 = new r.Object3D();
    f0.name = "projectileTip", f0.position.set(0, 0, 0.08), K.add(f0);
    const le = new r.Mesh(new I(0.058, 0.048, 0.36, 10), M);
    le.position.set(0.11, 0.48, -0.18), le.rotation.z = -0.35;
    const X0 = new r.Mesh(new _(0.056, 0.01, 6, 12), R);
    X0.position.set(0.17, 0.63, -0.18), X0.rotation.set(Math.PI / 2, 0, -0.35);
    for (const [g0, he] of [[-0.018, -0.01], [0.018, 0.01], [0, -0.022]]) {
      const ae = new r.Mesh(new G(0.018, 0.08, 4), v);
      ae.position.set(0.18 + g0, 0.67, -0.18 + he), ae.rotation.z = -0.35, s.add(ae);
    }
    s.add(...de(D), le, X0);
  } else if (e === "duelist") {
    const C = new r.Mesh(new I(0.165, 0.19, 0.12, 14), u);
    C.position.set(0, 0.87, 0);
    const D = new r.Mesh(new I(0.29, 0.3, 0.024, 16), u);
    D.position.set(0, 0.83, 0), D.rotation.z = -0.14;
    const F = new r.Mesh(new _(0.185, 0.016, 6, 16), H);
    F.rotation.x = Math.PI / 2, F.position.set(0, 0.845, 0);
    const V = new r.Mesh(new G(0.04, 0.3, 8), v);
    V.scale.set(0.6, 1, 1.4), V.position.set(-0.18, 0.99, -0.05), V.rotation.set(-0.2, 0, 0.48);
    const X = new r.Mesh(new I(0.16, 0.25, 0.46, 12, 1, !0, Math.PI * 0.65, Math.PI * 0.7), u);
    X.material = u.clone(), X.material.side = r.DoubleSide, X.name = "heroCape", X.position.set(0, 0.38, -0.04);
    const K = new r.Mesh(new _(P * 0.92, 0.022, 6, 16), M);
    if (K.rotation.set(Math.PI / 2 + 0.18, 0, 0), K.scale.set(1.06, 0.88, 1), K.position.set(0, 0.3, 0), !m0) {
      const Y = Ne({ templateId: "rapier", level: O });
      Y.position.set(0, -0.03, 0.045), Y.rotation.x = 0.65, i0.add(Y);
    }
    s.add(...de(C, D, F, V), X, K);
  } else {
    const C = new r.Mesh(new G(0.17, 0.34, 10), u);
    C.scale.set(0.95, 1, 0.8), C.position.set(0, 1, 0);
    const D = new r.Mesh(new _(0.165, 0.018, 6, 16), H);
    D.rotation.x = Math.PI / 2, D.scale.set(0.95, 0.8, 1), D.position.set(0, 0.855, 0);
    const F = new r.Mesh(new _(0.17, 0.016, 8, 18), v);
    F.position.set(0, 0.92, -0.11);
    const V = new r.Mesh(new g(0.1, 0.4, 0.028), M);
    V.position.set(0, 0.38, P * 0.86);
    const X = new r.Mesh(new g(0.15, 0.21, 0.055), M);
    X.position.set(-0.26, 0.44, 0.12);
    const K = new r.Mesh(new g(0.03, 0.05, 0.065), H);
    if (K.position.set(-0.26, 0.44, 0.12), !m0) {
      const Y = Ne({ templateId: "mace", level: O });
      Y.position.set(0, -0.03, 0.045), Y.rotation.x = 0.55, i0.add(Y);
    }
    s.add(...de(C, D, F), V, X, K);
  }
  let Ee;
  (O >= 3 || N >= 3) && (Ee = Re("upgrade", 15253865, 0.46, 0.55), Ee.rotation.x = -Math.PI / 2, Ee.position.y = 0.055, a.add(Ee));
  const We = new r.Mesh(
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
  We.position.set(0, 0.52, 0), We.scale.set(0.86, 1.1, 0.86), We.visible = !1, a.add(We);
  const Oe = Re("status", 16347926, 0.4, 0.78);
  Oe.rotation.x = -Math.PI / 2, Oe.position.y = 0.62, Oe.visible = !1, a.add(Oe);
  const oe = {
    hasShield: o?.hasShield ?? e === "warrior",
    hasHelm: o?.hasHelm ?? (e === "warrior" || w >= 3),
    hasCloak: o?.hasCloak ?? (e === "warrior" || e === "rogue" || e === "huntress" || w >= 2),
    hasLantern: o?.hasLantern ?? e === "cleric",
    lanternLit: o?.lanternLit ?? !0,
    shieldTier: o?.shieldTier ?? w
  };
  if (oe.hasShield && !I0) {
    I0 = new r.Group(), I0.name = "equippedShield", I0.position.set(-0.3, 0.42, 0.19), I0.rotation.set(-0.28, -0.5, -0.12);
    const C = new r.Mesh(new I(0.2, 0.2, 0.036, 12), y);
    C.rotation.x = Math.PI / 2;
    const D = new r.Mesh(new I(0.16, 0.16, 0.042, 12), M);
    D.rotation.x = Math.PI / 2;
    const F = new r.Mesh(new m(0.055, 8, 6), H);
    F.position.z = 0.025, I0.add(C, D, F), s.add(I0);
  }
  if (oe.hasHelm && !Pt && e !== "warrior" && e !== "mage" && e !== "rogue" && e !== "huntress") {
    const C = new r.Mesh(new m(0.172, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), y);
    C.name = "equippedHelm", C.position.set(0, 0.78, 0);
    const D = new r.Mesh(new _(0.165, 0.014, 6, 14), H);
    D.rotation.x = Math.PI / 2, D.position.set(0, 0.79, 0), s.add(C, D);
  }
  if (oe.hasCloak && e !== "warrior" && e !== "rogue" && e !== "huntress") {
    const C = new r.Mesh(new I(0.17, 0.26, 0.42, 8, 1, !0, Math.PI * 0.65, Math.PI * 0.7), M);
    C.name = "equippedCloak", C.material = M.clone(), C.material.side = r.DoubleSide, C.position.set(0, 0.38, -0.05), s.add(C);
  }
  if (oe.hasLantern) {
    const C = new r.Group();
    C.name = "offhandLantern", C.position.set(-0.02, -0.27, 0.12);
    const D = l0("lantern_brass", "metal", 11831870, { roughness: 0.38, metalness: 0.78 }), F = bt(oe.subclass), V = F ? new r.Color(F.lanternHue).getHex() : 16096779, X = new r.MeshStandardMaterial({
      color: oe.lanternLit ? F ? new r.Color(F.lanternHue).getHex() : 16707722 : 4674921,
      emissive: oe.lanternLit ? V : 0,
      emissiveIntensity: oe.lanternLit ? 1.25 : 0,
      roughness: 0.3
    }), K = new r.Mesh(new G(0.042, 0.036, 6), D);
    K.position.y = 0.055;
    const Y = new r.Mesh(new I(0.032, 0.032, 0.075, 6), X), w0 = new r.Mesh(new I(0.038, 0.04, 0.02, 6), D);
    w0.position.y = -0.045, C.add(K, Y, w0), e0.add(C);
  }
  const it = bt(oe.subclass);
  if (it) {
    const C = new r.Color(it.auraColor).getHex(), D = new r.MeshStandardMaterial({
      color: C,
      emissive: C,
      emissiveIntensity: it.emissiveIntensity,
      roughness: 0.35,
      metalness: 0.45
    });
    for (const V of [-1, 1]) {
      const X = new r.Mesh(new m(0.072, 10, 8), D);
      X.scale.set(1.1, 0.65, 1), X.position.set(V * 0.21, 0.86, 0), s.add(X);
    }
    const F = new r.Mesh(
      new _(0.32, 0.016, 8, 24),
      new r.MeshBasicMaterial({ color: C, transparent: !0, opacity: 0.55 })
    );
    F.rotation.x = Math.PI / 2, F.position.y = 0.04, a.add(F);
  }
  return H0(s, [T, S, i0, I0]), u0(a), {
    root: a,
    body: s,
    shadow: i,
    leftLeg: T,
    rightLeg: S,
    weaponPivot: i0,
    shieldPivot: I0,
    shieldBarrier: We,
    statusRing: Oe,
    upgradeGlow: Ee,
    hitFlash: 0,
    lunge: { dx: 0, dz: 0, t: 0 },
    baseScale: 1,
    kind: e
  };
}
const Ft = /* @__PURE__ */ new Map(), tn = 3718648, go = 15680580, yo = 3800852;
function vo(e) {
  return e.isAlly ? { color: tn, visible: !0 } : { color: e.isBoss ? yo : go, visible: e.hp < e.maxHp || !!e.isBoss };
}
function ya(e) {
  const t = new r.Group(), n = new r.Group();
  n.rotation.order = "YXZ";
  const o = pe(e.isBoss ? 1.55 : 0.85);
  t.add(o, n);
  const a = e.kind === "brimstone_warden" ? mo() : void 0;
  a && t.add(a);
  const s = `${e.kind}|${e.color}|${e.accentColor}`;
  let i = Ft.get(s);
  i || (i = {
    main: Be(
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
    accent: Be(
      new r.MeshStandardMaterial({
        color: new r.Color(e.accentColor),
        emissive: e.kind === "mire_sovereign" || e.kind === "fetid_rat" ? new r.Color(e.accentColor) : new r.Color(0),
        emissiveIntensity: e.kind === "mire_sovereign" ? 0.9 : 0.35,
        roughness: 0.5
      }),
      11850480,
      0.24
    )
  }, i.main.userData.shared = !0, i.accent.userData.shared = !0, Ft.set(s, i));
  const c = i.main, l = i.accent, w = new to();
  if (!Hn({ body: n, main: c, accent: l, enemy: e, rig: w })) if (e.kind === "rat" || e.kind === "albino_rat" || e.kind === "fetid_rat") {
    const E = x(`rat_dark_${e.kind}`, () => new r.MeshStandardMaterial({
      color: new r.Color(e.color).multiplyScalar(0.76),
      roughness: 0.88
    })), e0 = x("beast_tooth", () => new r.MeshStandardMaterial({ color: 16315363, roughness: 0.35 })), s0 = x("rat_eye", () => new r.MeshStandardMaterial({
      color: 15680580,
      emissive: 14427686,
      emissiveIntensity: 0.9,
      roughness: 0.2
    })), n0 = new r.Mesh(new m(0.18, 10, 8), c);
    n0.scale.set(1.08, 1.04, 1.15), n0.position.set(0, 0.204, -0.09);
    const Z = new r.Mesh(new m(0.15, 10, 8), c);
    Z.scale.set(0.88, 0.78, 1.05), Z.position.set(0, 0.16, 0.1);
    const r0 = new r.Mesh(new r.CapsuleGeometry(0.06, 0.18, 4, 8), E);
    r0.rotation.x = Math.PI / 2 - 0.12, r0.position.set(0, 0.327, -0.047);
    const h0 = new r.Mesh(new m(0.115, 10, 8), c);
    h0.scale.set(0.88, 0.74, 1.24), h0.position.set(0, 0.2, 0.26);
    const z0 = new r.Mesh(new G(0.083, 0.2, 6), c);
    z0.rotation.x = Math.PI / 2 + 0.08, z0.position.set(0, 0.19, 0.4);
    const t0 = new r.Mesh(new m(0.026, 6, 6), l);
    t0.position.set(0, 0.185, 0.485);
    const o0 = new r.Mesh(new G(0.013, 0.045, 4), e0);
    o0.rotation.x = Math.PI, o0.position.set(-0.018, 0.14, 0.42);
    const p0 = o0.clone();
    p0.position.x = 0.018;
    const _0 = new r.Mesh(new I(0.068, 0.056, 0.022, 8), l);
    _0.rotation.set(Math.PI / 2 - 0.35, 0.15, 0.34), _0.position.set(-0.095, 0.31, 0.22);
    const G0 = _0.clone();
    G0.position.x = 0.095, G0.rotation.y = -0.15, G0.rotation.z = -0.34;
    const j0 = new r.Mesh(new m(0.022, 6, 6), s0);
    j0.position.set(-0.058, 0.24, 0.33);
    const i0 = j0.clone();
    i0.position.x = 0.058;
    const Y0 = new I(0.028, 0.022, 0.11, 6), Q0 = new g(0.052, 0.024, 0.085);
    for (const N of [-1, 1]) {
      const c0 = new r.Mesh(Y0, E);
      c0.position.set(N * 0.11, 0.08, 0.15), c0.rotation.x = 0.2;
      const L0 = new r.Mesh(Q0, l);
      L0.position.set(N * 0.11, 0.018, 0.18);
      const x0 = new r.Mesh(Y0, E);
      x0.position.set(N * 0.13, 0.09, -0.14), x0.rotation.x = -0.35;
      const v0 = new r.Mesh(Q0, l);
      v0.position.set(N * 0.13, 0.018, -0.11), n.add(c0, L0, x0, v0), w.attach(N < 0 ? "legFL" : "legFR", [N * 0.11, 0.135, 0.14], [c0, L0]), w.attach(N < 0 ? "legBL" : "legBR", [N * 0.13, 0.145, -0.16], [x0, v0]);
    }
    const V0 = z(l, [0, 0.16, -0.255], [0.035, 0.095, -0.415], 0.029, 0.018, 6), ee = z(l, [0.035, 0.095, -0.415], [0.135, 0.096, -0.54], 0.019, 0.012, 6), m0 = z(l, [0.135, 0.096, -0.54], [0.25, 0.145, -0.596], 0.013, 4e-3, 5);
    if (e.kind === "fetid_rat")
      for (const [N, c0, L0, x0] of [[-0.07, 0.29, -0.06, 0.045], [0.08, 0.27, 0.04, 0.038], [0, 0.3, -0.14, 0.04]]) {
        const v0 = new r.Mesh(new m(x0, 7, 6), l);
        v0.position.set(N, c0, L0), n.add(v0);
      }
    const O = new r.Mesh(new G(0.05, 0.15, 6), E);
    O.rotation.x = Math.PI / 2 + 0.04, O.scale.set(1, 1, 0.55), O.position.set(0, 0.135, 0.36), n.add(n0, Z, r0, h0, z0, t0, o0, p0, _0, G0, j0, i0, O, V0, ee, m0), w.attach("head", [0, 0.19, 0.17], [h0, z0, t0, o0, p0, _0, G0, j0, i0]), w.attach("jaw", [0, 0.15, 0.28], [O], "head"), w.attach("tail", [0, 0.16, -0.255], [V0, ee, m0]);
  } else if (e.kind === "gnoll") {
    const E = x("hound_dark", () => new r.MeshStandardMaterial({
      color: new r.Color(e.color).multiplyScalar(0.68),
      roughness: 0.85
    })), e0 = x("hound_collar", () => new r.MeshStandardMaterial({
      color: 4138519,
      roughness: 0.88
    })), s0 = x("hound_stud", () => new r.MeshStandardMaterial({
      color: 9741240,
      metalness: 0.72,
      roughness: 0.35
    })), n0 = x("beast_tooth", () => new r.MeshStandardMaterial({
      color: 16315363,
      roughness: 0.32
    })), Z = x("hound_nose", () => new r.MeshStandardMaterial({
      color: 1841431,
      roughness: 0.45
    })), r0 = x("hound_eye", () => new r.MeshStandardMaterial({
      color: 16096779,
      emissive: 14251782,
      emissiveIntensity: 1.15,
      roughness: 0.18
    })), h0 = new r.Mesh(new m(0.175, 10, 8), c);
    h0.scale.set(0.86, 0.96, 1.25), h0.position.set(0, 0.39, 0.14);
    const z0 = new r.Mesh(new I(0.11, 0.135, 0.24, 8), c);
    z0.rotation.x = Math.PI / 2 + 0.12, z0.position.set(0, 0.36, -0.05);
    const t0 = new r.Mesh(new m(0.145, 10, 8), c);
    t0.scale.set(0.88, 0.92, 1.18), t0.position.set(0, 0.37, -0.2);
    for (let O = 0; O < 4; O++) {
      const N = new r.Mesh(new G(0.045 - O * 5e-3, 0.12 - O * 0.012, 5), E);
      N.position.set(0, 0.54 - O * 0.028, 0.24 - O * 0.12), N.rotation.x = -0.55 - O * 0.08, n.add(N);
    }
    const o0 = new r.Mesh(new I(0.095, 0.125, 0.22, 8), c);
    o0.rotation.x = 0.58, o0.position.set(0, 0.47, 0.29);
    const p0 = new r.Mesh(new _(0.11, 0.024, 6, 12), e0);
    p0.rotation.x = Math.PI / 2 - 0.58, p0.position.set(0, 0.47, 0.29), n.add(p0);
    const _0 = [o0, p0], G0 = [];
    w.attach("forelegs", [0, 0.38, 0.19], []);
    for (let O = 0; O < 5; O++) {
      const N = O / 5 * Math.PI * 2, c0 = new r.Mesh(new G(0.014, 0.032, 4), s0);
      c0.position.set(Math.cos(N) * 0.125, 0.47 + Math.sin(N) * 0.06, 0.29 + Math.sin(N) * 0.09), c0.rotation.z = -N + Math.PI / 2, n.add(c0), _0.push(c0);
    }
    const j0 = new r.Mesh(new m(0.12, 10, 8), c);
    j0.scale.set(0.92, 0.88, 1.12), j0.position.set(0, 0.55, 0.39);
    const i0 = new r.Mesh(new g(0.11, 0.085, 0.19), c);
    i0.position.set(0, 0.525, 0.53), i0.rotation.x = 0.08;
    const Y0 = new r.Mesh(new g(0.088, 0.042, 0.16), E);
    Y0.position.set(0, 0.455, 0.515), Y0.rotation.x = 0.26;
    const Q0 = new r.Mesh(new g(0.05, 0.04, 0.04), Z);
    Q0.position.set(0, 0.54, 0.625);
    for (const O of [-1, 1]) {
      const N = new r.Mesh(new G(0.014, 0.052, 4), n0);
      N.rotation.x = Math.PI, N.position.set(O * 0.036, 0.475, 0.585);
      const c0 = new r.Mesh(new G(0.011, 0.038, 4), n0);
      c0.position.set(O * 0.028, 0.472, 0.56), n.add(N, c0), _0.push(N), G0.push(c0);
    }
    for (const O of [-1, 1]) {
      const N = new r.Mesh(new G(0.048, 0.16, 5), E);
      N.position.set(O * 0.082, 0.66, 0.35), N.rotation.set(-0.35, 0, -O * 0.28);
      const c0 = new r.Mesh(new G(0.026, 0.1, 4), l);
      c0.position.set(O * 0.082, 0.65, 0.37), c0.rotation.set(-0.3, 0, -O * 0.28), n.add(N, c0), _0.push(N, c0);
    }
    const V0 = new r.Mesh(new m(0.024, 6, 6), r0);
    V0.position.set(-0.062, 0.58, 0.47);
    const ee = V0.clone();
    ee.position.x = 0.062;
    for (const O of [-1, 1]) {
      const N = [], c0 = n.children.length;
      N.push(...$(c, [O * 0.1, 0.38, 0.19], [O * 0.125, 0.21, 0.18], 0.062, 0.037)), N.push(z(E, [O * 0.125, 0.21, 0.18], [O * 0.125, 0.04, 0.235], 0.034, 0.025)), n.add(...$(c, [O * 0.095, 0.38, -0.2], [O * 0.135, 0.22, -0.16], 0.078, 0.042)), n.add(...$(E, [O * 0.135, 0.22, -0.16], [O * 0.135, 0.13, -0.28], 0.036, 0.027)), n.add(z(E, [O * 0.135, 0.13, -0.28], [O * 0.135, 0.03, -0.23], 0.027, 0.025));
      for (const L0 of [0.255, -0.205]) {
        const x0 = [d(new m(0.036, 10, 8), E, [O * 0.13, 0.024, L0], void 0, [0.95, 0.65, 1.45])];
        for (let v0 = -1; v0 < 2; v0++) x0.push(d(new G(8e-3, 0.028, 4), Z, [O * 0.13 + v0 * 0.018, 0.016, L0 + 0.055], [Math.PI / 2, 0, 0]));
        L0 > 0 ? N.push(...x0) : n.add(...x0);
      }
      w.attach(O < 0 ? "legBL" : "legBR", [O * 0.095, 0.38, -0.2], n.children.slice(c0)), w.attach(O < 0 ? "legFL" : "legFR", [O * 0.1, 0.38, 0.19], N, "forelegs"), n.add(...N);
    }
    const m0 = [[0, 0.41, -0.33], [0, 0.42, -0.45], [0, 0.49, -0.55], [0, 0.6, -0.59]];
    n.add(...$(c, m0[0], m0[1], 0.036, 0.031), ...$(E, m0[1], m0[2], 0.031, 0.026), z(E, m0[2], m0[3], 0.026, 4e-3)), n.add(h0, z0, t0, o0, j0, i0, Y0, Q0, V0, ee), _0.push(j0, i0, Q0, V0, ee), w.attach("head", [0, 0.42, 0.22], _0), w.attach("jaw", [0, 0.48, 0.44], [Y0, ...G0], "head");
  } else {
    const E = new r.Mesh(new r.DodecahedronGeometry(0.3, 1), c);
    E.scale.set(1.1, 0.85, 1.1), E.position.set(0, 0.28, 0);
    const e0 = new r.Mesh(new r.OctahedronGeometry(0.14, 0), l);
    e0.position.set(0, 0.32, 0.12), n.add(E, e0);
  }
  n.scale.setScalar(e.scale);
  const h = new r.Box3().setFromObject(n).max.y, f = e.isBoss ? 1.45 : Math.min(1.05, Math.max(0.55, (Number.isFinite(h) ? h : 1) + 0.18));
  t.userData.overheadY = f;
  const u = /* @__PURE__ */ new Set(["spark_automaton", "arcane_ward", "burning_fist", "evil_eye", "vaelor", "swarm", "bat", "shard_caller", "hollow"]);
  t.userData.gait = u.has(e.kind) ? "hover" : "waddle";
  const M = new r.Mesh(
    new r.PlaneGeometry(0.62, 0.08),
    new r.MeshBasicMaterial({ color: 1118486, side: r.DoubleSide })
  );
  M.position.set(0, f, 0);
  const p = new r.Mesh(
    new r.PlaneGeometry(0.58, 0.055),
    new r.MeshBasicMaterial({ color: vo(e).color, side: r.DoubleSide })
  );
  if (p.position.set(0, 0, 4e-3), M.add(p), e.isBoss) {
    const E = new r.MeshBasicMaterial({ color: 16436245, side: r.DoubleSide }), e0 = new r.CircleGeometry(0.075, 4);
    for (const s0 of [-1, 1]) {
      const n0 = new r.Mesh(e0, E);
      n0.position.set(s0 * 0.345, 0, 6e-3), M.add(n0);
    }
  }
  t.add(M);
  let y, v, b, k;
  if (e.isBoss) {
    const E = new r.Color(e.accentColor || "#f59e0b");
    v = new r.Mesh(
      new r.IcosahedronGeometry(0.62 * e.scale, 1),
      new r.MeshBasicMaterial({ color: E.clone().lerp(new r.Color(16777215), 0.35), wireframe: !0, transparent: !0, opacity: 0.55, depthWrite: !1 })
    ), v.position.y = 0.55 * e.scale, v.visible = !1, t.add(v), b = new r.Group();
    const e0 = new r.OctahedronGeometry(0.085, 0), s0 = new r.MeshBasicMaterial({ color: E });
    for (let Z = 0; Z < 4; Z++) {
      const r0 = new r.Mesh(e0, s0), h0 = Z % 2 * Math.PI + (Z > 1 ? Math.PI / 2 : 0);
      r0.position.set(Math.cos(h0) * 0.62 * e.scale, Z > 1 ? 0.12 : 0, Math.sin(h0) * 0.62 * e.scale), r0.scale.set(0.7, 1.7, 0.7), r0.visible = !1, b.add(r0);
    }
    b.position.y = 0.72 * e.scale, t.add(b), k = hn(e.kind, E.getHex(), e.scale), t.add(k), y = new r.Mesh(
      new r.RingGeometry(2.15, 2.45, 32),
      new r.MeshBasicMaterial({
        color: 3800852,
        side: r.DoubleSide,
        transparent: !0,
        opacity: 0.7,
        depthWrite: !1
      })
    ), y.rotation.x = -Math.PI / 2, y.position.y = 0.06, y.visible = !1, t.add(y);
    const n0 = Re("boss", new r.Color(e.accentColor || "#facc15"), 0.68, 0.6);
    n0.rotation.x = -Math.PI / 2, n0.position.y = 0.042, t.add(n0);
  }
  let T;
  e.isElite && !e.isBoss && (T = Re("elite", new r.Color(e.accentColor || "#facc15"), 0.48, 0.8), T.rotation.x = -Math.PI / 2, T.position.y = 0.05, t.add(T));
  const S = Re("status", 16347926, 0.4, 0.78);
  S.rotation.x = -Math.PI / 2, S.position.y = 0.62, S.visible = !1, t.add(S);
  const P = new r.Sprite(
    new r.SpriteMaterial({ map: lo(), transparent: !0, opacity: 0.88, depthTest: !1, toneMapped: !1 })
  );
  P.position.set(0.22, e.isBoss ? 1.5 : f, 0), P.scale.set(0.38, 0.38, 1), P.visible = e.aiState === "sleeping", t.add(P);
  const A = new r.Sprite(
    new r.SpriteMaterial({ map: ho("alert"), transparent: !0, opacity: 0.95, depthTest: !1, toneMapped: !1 })
  );
  A.position.set(0, e.isBoss ? 1.8 : f + 0.27, 0), A.scale.set(0.42, 0.42, 1), A.visible = !1, t.add(A);
  const R = new r.Sprite(
    new r.SpriteMaterial({ transparent: !0, opacity: 0.95, depthTest: !1, toneMapped: !1 })
    // map set on first show
  );
  R.position.set(-0.26, e.isBoss ? 1.5 : f, 0), R.scale.set(0.36, 0.36, 1), R.visible = !1, R.renderOrder = 12, t.add(R);
  const H = Math.max(Number.isFinite(h) ? h + 0.09 : f - 0.04, f - 0.06), L = new r.Mesh(
    po(),
    new r.MeshBasicMaterial({
      color: 16347926,
      transparent: !0,
      opacity: 0.56,
      side: r.DoubleSide,
      depthWrite: !1,
      blending: r.AdditiveBlending
    })
  );
  L.rotation.x = -Math.PI / 2, L.position.set(0, H, 0), L.renderOrder = 11, L.visible = !1, t.add(L);
  const W = Re("ally", tn, 0.52, 0.95);
  return W.rotation.x = -Math.PI / 2, W.position.y = 0.052, W.visible = !!e.isAlly, t.add(W), w.used && n.add(w.bones[0]), H0(n, [], w), u0(t), {
    root: t,
    body: n,
    shadow: o,
    wardenAura: a,
    stageWard: v,
    stageShards: b,
    aspect: k,
    hpBarBg: M,
    hpBarFill: p,
    telegraphRing: y,
    eliteRing: T,
    allyRing: W,
    statusRing: S,
    sleepSprite: P,
    alertSprite: A,
    intentSprite: R,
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
const gt = /* @__PURE__ */ new Set(["helm_diver", "hat_watchman", "circlet_rodwright", "artifact_plumb_bob", "artifact_still_head", "artifact_coilspring"]);
function va(e, t) {
  const n = new r.Group(), o = new r.Color(t), a = e.templateId.startsWith("artifact_") || e.templateId === "amulet_of_yendor", s = a || e.level > 0 || e.category === "key", i = new r.MeshStandardMaterial({
    color: o,
    emissive: o,
    emissiveIntensity: a ? 0.45 : s ? 0.16 : 0.06,
    roughness: e.category === "potion" ? 0.22 : 0.42,
    metalness: e.category === "weapon" || e.category === "gold" || e.category === "key" || e.category === "armor" || gt.has(e.templateId) ? 0.65 : 0.12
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
    const h = new r.Mesh(new _(0.26, 0.03, 8, 18), i);
    return h.position.y = 0.34, n.add(w, h), n;
  }
  const c = Gn(e.templateId, e.category, i) ?? kn(e.templateId, i) ?? Sn(e.templateId, i) ?? bn(e.templateId, i) ?? (a ? _n(e.templateId, i) : null);
  if (c)
    n.add(c);
  else if (e.category === "potion") {
    const w = x("potion_glass", () => new r.MeshStandardMaterial({ color: 12901857, roughness: 0.29, metalness: 0.08 })), h = x("potion_cork", () => new r.MeshStandardMaterial({ color: 9132587, roughness: 0.92 })), f = d(q([[0, 0.034], [0.098, 0.034], [0.129, 0.074], [0.136, 0.146], [0.118, 0.205], [0.082, 0.24], [0.05, 0.258]], 16, Math.PI), i), u = d(q([[0.05, 0.258], [0.044, 0.302], [0.054, 0.309], [0.054, 0.327], [0.032, 0.33]], 16, Math.PI), w), M = d(new I(0.036, 0.031, 0.056, 6), h, [0, 0.349, 0]);
    n.add(f, u, M);
  } else if (e.category === "scroll") {
    const w = x("scroll_parchment", () => new r.MeshStandardMaterial({ color: 15390904, roughness: 0.9 })), h = x("item_leather", () => new r.MeshStandardMaterial({ color: 4861467, roughness: 0.9 })), f = new r.Mesh(new I(0.062, 0.062, 0.3, 10), w);
    f.rotation.z = Math.PI / 2, f.position.y = 0.12;
    const u = new r.Mesh(new I(0.025, 0.025, 0.36, 6), h);
    u.rotation.z = Math.PI / 2, u.position.y = 0.12;
    const M = new r.Mesh(new I(0.069, 0.069, 0.05, 10), i);
    M.rotation.z = Math.PI / 2, M.position.y = 0.12;
    const p = new r.Mesh(new I(0.032, 0.034, 0.016, 8), i);
    p.rotation.x = Math.PI / 2, p.position.set(0, 0.135, 0.066), n.add(f, u, M, p);
  } else if (e.category === "ring") {
    const w = x("ring_band", () => new r.MeshStandardMaterial({ color: 13938487, roughness: 0.28, metalness: 0.85 })), h = new r.Mesh(new _(0.1, 0.024, 8, 16), w);
    h.rotation.x = Math.PI / 3, h.position.y = 0.15;
    const f = new r.Mesh(new I(0.048, 0.038, 0.032, 6), w);
    f.position.set(0, 0.21, 0.045);
    const u = new r.Mesh(new r.OctahedronGeometry(0.052, 0), i);
    u.position.set(0, 0.235, 0.05), n.add(h, f, u);
  } else if (e.category === "gold")
    for (const [w, h, f, u] of [
      [-0.05, 0.04, 0.03, 0.085],
      [0.06, 0.04, -0.04, 0.082],
      [0.01, 0.075, 0, 0.078],
      [-0.02, 0.11, -0.01, 0.072],
      [0.08, 0.04, 0.06, 0.07]
    ]) {
      const M = new r.Mesh(new I(u, u, 0.032, 10), i);
      M.position.set(w, h, f), n.add(M);
    }
  else if (e.category === "key") {
    const w = new r.Mesh(new _(0.082, 0.024, 6, 12), i);
    w.position.set(-0.09, 0.17, 0);
    const h = new r.Mesh(new I(0.032, 0.032, 0.035, 6), i);
    h.rotation.z = Math.PI / 2, h.position.set(-0.01, 0.17, 0);
    const f = new r.Mesh(new I(0.018, 0.018, 0.24, 6), i);
    f.rotation.z = Math.PI / 2, f.position.set(0.07, 0.17, 0);
    const u = new r.Mesh(new g(0.028, 0.062, 0.024), i);
    u.position.set(0.14, 0.132, 0);
    const M = new r.Mesh(new g(0.028, 0.044, 0.024), i);
    M.position.set(0.09, 0.14, 0), n.add(w, h, f, u, M);
  } else if (e.category === "weapon") {
    const w = Ne({
      templateId: e.templateId,
      level: e.level,
      isArtifact: a,
      tintHex: o.getHex(),
      scale: 0.72
    });
    w.rotation.z = 0.58, w.position.y = 0.16, n.add(w);
  } else if (e.category === "armor")
    n.add(Pn(e.tier ?? 1, i));
  else if (e.category === "fuel") {
    const w = x("fuel_clay", () => new r.MeshStandardMaterial({ color: 8145450, roughness: 0.85 })), h = x("fuel_oil", () => new r.MeshStandardMaterial({ color: 16096779, emissive: 11817737, emissiveIntensity: 0.6, roughness: 0.4 })), f = new r.Mesh(new m(0.11, 10, 8), w);
    f.scale.set(1, 0.9, 1), f.position.y = 0.1;
    const u = new r.Mesh(new I(0.035, 0.05, 0.08, 8), w);
    u.position.y = 0.21;
    const M = new r.Mesh(new I(0.03, 0.03, 0.02, 8), h);
    M.position.y = 0.255, n.add(f, u, M);
  } else if (e.category === "food") {
    const w = x("food_twine", () => new r.MeshStandardMaterial({ color: 14075809, roughness: 0.92 })), h = new r.Mesh(new m(0.125, 8, 6), i);
    h.scale.set(1.28, 0.68, 0.88), h.position.y = 0.1;
    const f = new r.Mesh(new _(0.095, 0.014, 5, 10), w);
    f.rotation.y = Math.PI / 2, f.position.y = 0.1, n.add(h, f);
  } else if (e.category === "wand") {
    const w = x("item_leather", () => new r.MeshStandardMaterial({ color: 4861467, roughness: 0.9 })), h = new r.Mesh(new I(0.018, 0.028, 0.34, 6), w);
    h.rotation.z = 0.65, h.position.y = 0.17;
    const f = new r.Mesh(new _(0.026, 8e-3, 5, 8), x("item_bronze", () => new r.MeshStandardMaterial({ color: 11830844, roughness: 0.38, metalness: 0.72 })));
    f.position.set(-0.08, 0.24, 0), f.rotation.z = 0.65;
    const u = new r.Mesh(new r.OctahedronGeometry(0.054, 0), i);
    u.position.set(-0.11, 0.27, 0), n.add(h, f, u);
  } else {
    const w = new r.Mesh(new r.DodecahedronGeometry(0.13, 0), i);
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
        color: xt(e.templateId)?.color ?? 16707722,
        transparent: !0,
        opacity: xt(e.templateId) ? 0.14 : 0.22,
        side: r.DoubleSide,
        depthWrite: !1
      })
    );
    w.position.y = 0.85, w.userData.isAura = !0, n.add(w);
  }
  return n;
}
let qe = null;
function nn() {
  if (qe) return qe;
  const e = document.createElement("canvas");
  e.width = 64, e.height = 64;
  const t = e.getContext("2d"), n = t.createRadialGradient(32, 32, 4, 32, 32, 30);
  return n.addColorStop(0, "rgba(132, 238, 72, 0.72)"), n.addColorStop(0.45, "rgba(74, 200, 62, 0.42)"), n.addColorStop(0.78, "rgba(34, 130, 48, 0.14)"), n.addColorStop(1, "rgba(20, 80, 30, 0)"), t.fillStyle = n, t.fillRect(0, 0, 64, 64), qe = new r.CanvasTexture(e), qe.needsUpdate = !0, qe;
}
function Ia(e = 0, t = 3, n = !1) {
  const o = new r.Group(), a = nn();
  for (let s = 0; s < 3; s++) {
    const i = e * 1.37 + s * 2.1, c = Math.sin(i) * 0.34, l = Math.cos(i * 1.3) * 0.34, w = 0.32 + s * 0.14 + Math.sin(i * 0.7) * 0.06, h = 1.05 + s % 2 * 0.28 + Math.abs(Math.cos(i)) * 0.18, f = new r.SpriteMaterial({
      map: a,
      color: n ? 16743034 : 16777215,
      transparent: !0,
      opacity: Math.min(0.62, 0.12 + t * 0.075),
      depthWrite: !1
    }), u = new r.Sprite(f);
    u.position.set(c, w, l), u.scale.set(h, h, 1), u.userData.puffBaseY = w, u.userData.puffBaseScale = h, u.userData.puffPhase = e + s * 1.9, o.add(u);
  }
  return o.userData.poisonSwirl = e, o;
}
function Pa(e = 0, t = 3) {
  const n = new r.Group(), o = nn();
  for (let a = 0; a < 3; a++) {
    const s = e * 1.61 + a * 2.1, i = Math.sin(s) * 0.32, c = Math.cos(s * 1.2) * 0.32, l = 0.42 + a * 0.18 + Math.sin(s * 0.8) * 0.06, w = 1.15 + a % 2 * 0.25 + Math.abs(Math.cos(s)) * 0.15, h = new r.SpriteMaterial({
      map: o,
      color: 14870768,
      transparent: !0,
      opacity: Math.min(0.58, 0.2 + t * 0.12),
      depthWrite: !1
    }), f = new r.Sprite(h);
    f.position.set(i, l, c), f.scale.set(w, w, 1), f.userData.puffBaseY = l, f.userData.puffBaseScale = w, f.userData.puffPhase = e + a * 1.7, n.add(f);
  }
  return n.userData.poisonSwirl = e, n;
}
const Ht = /* @__PURE__ */ new Map();
let tt = null;
function _a(e = 0, t = !1) {
  if (!tt) {
    const s = new r.BoxGeometry(1, 0.05, 1), i = [];
    for (let l = 0; l < 4; l++) {
      let w = 0, h = 0;
      const f = l * 1.57 + 0.4;
      for (let u = 1; u <= 3; u++) {
        const M = f + (u % 2 ? 0.35 : -0.35), p = w + Math.cos(M) * 0.16, y = h + Math.sin(M) * 0.16, v = -Math.sin(M) * 0.012, b = Math.cos(M) * 0.012;
        i.push(w - v, 0, h - b, p + v, 0, y + b, w + v, 0, h + b, w - v, 0, h - b, p - v, 0, y - b, p + v, 0, y + b), w = p, h = y;
      }
    }
    const c = new r.BufferGeometry();
    c.setAttribute("position", new r.Float32BufferAttribute(i, 3)), c.computeVertexNormals(), s.userData.shared = c.userData.shared = !0, tt = { slab: s, cracks: c };
  }
  const n = (s, i) => {
    let c = Ht.get(s);
    return c || (c = i(), c.userData.shared = !0, Ht.set(s, c)), c;
  }, o = new r.Group(), a = new r.Mesh(tt.slab, n("slab", () => new r.MeshStandardMaterial({
    color: 9421800,
    emissive: 1787232,
    emissiveIntensity: 0.4,
    roughness: 0.18,
    metalness: 0.05,
    transparent: !0,
    opacity: 0.78
  })));
  if (a.position.y = -0.02, a.receiveShadow = !0, o.add(a), t) {
    const s = new r.Mesh(tt.cracks, n("cracks", () => new r.MeshBasicMaterial({ color: 16317951, transparent: !0, opacity: 0.85, side: r.DoubleSide, depthWrite: !1 })));
    s.position.y = 0.012, s.rotation.y = e % 7 * 0.9, o.add(s);
  }
  return o;
}
function xa(e = 0, t = 10) {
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
  const i = new r.Mesh(s, o);
  i.position.y = 0.024, n.add(i);
  for (let c = 0; c < 2; c++) {
    const l = e * 2.3 + c * 2.5, w = 0.14 + c * 0.04, h = new r.CircleGeometry(w, 9);
    h.rotateX(-Math.PI / 2);
    const f = new r.Mesh(h, o);
    f.position.set(Math.cos(l) * 0.24, 0.025 + c * 1e-3, Math.sin(l) * 0.24), n.add(f);
  }
  return n;
}
function ba(e = 0, t = 8) {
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
function Sa(e = !1) {
  const t = new r.Group(), n = (a, s, i) => {
    const c = new r.Mesh(a, s);
    return c.position.y = i, t.add(c), c;
  }, o = e ? 0.1 : 0.22;
  return n(new r.CylinderGeometry(0.13, 0.1, 0.03, 18), new r.MeshStandardMaterial({ color: 9080726, roughness: 0.45, metalness: 0.7 }), 0.02), n(new r.CylinderGeometry(0.055, 0.068, o, 14), new r.MeshStandardMaterial({ color: 15984324, roughness: 0.6, emissive: 7031324, emissiveIntensity: 0.35 }), 0.03 + o / 2), n(new r.ConeGeometry(0.026, 0.1, 10), new r.MeshBasicMaterial({ color: 16767370 }), o + 0.1), t;
}
function ka(e) {
  const t = new r.Group(), n = new r.MeshBasicMaterial({ color: 12104959, transparent: !0, opacity: 0.75, depthWrite: !1, side: r.DoubleSide, fog: !1 }), o = (a, s = 0, i = 0, c = 0) => {
    const l = new r.Mesh(a, n);
    l.rotation.set(-Math.PI / 2, 0, c), l.position.set(s, 0, i), t.add(l);
  };
  if (o(new r.RingGeometry(0.36, 0.385, 40)), e === "way") for (let a = 0; a < 4; a++) o(new r.CircleGeometry(0.1, 3), Math.cos(a * Math.PI / 2) * 0.2, Math.sin(a * Math.PI / 2) * 0.2, -a * Math.PI / 2);
  else e === "cache" ? o(new r.RingGeometry(0.16, 0.2, 4), 0, 0, Math.PI / 4) : o(new r.RingGeometry(0.17, 0.24, 24, 1, 0.5, Math.PI * 1.25));
  return t;
}
let se = null;
function Ta() {
  if (se) return se;
  const e = 128, t = new Uint8Array(e * e * 4);
  for (let n = 0; n < e; n++) for (let o = 0; o < e; o++) {
    const a = (o / e - 0.5) * 2, s = n / e, i = Math.hypot(a / 0.2, (s - 0.83) / 0.1), c = s < 0.72 ? 0.2 + 0.16 * Math.sin(Math.min(1, s / 0.72) * Math.PI * 0.85) : 0.1, l = Math.max(Math.abs(a) / c, s > 0.72 ? 1 + (s - 0.72) * 14 : 0), w = Math.min(i, l), h = Math.max(0, Math.min(1, (1.35 - w) / 0.6)) * Math.min(1, s / 0.22);
    t.set([7, 6, 13, Math.round(255 * h)], (n * e + o) * 4);
  }
  return se = new r.DataTexture(t, e, e, r.RGBAFormat), se.colorSpace = r.SRGBColorSpace, se.magFilter = se.minFilter = r.LinearFilter, se.userData.shared = !0, se.needsUpdate = !0, se;
}
const jt = {
  sewers: { riser: 4937310, tread: 7108480, worn: 8884890, frame: 4147793, trim: 5079642, trimMetal: 0, rough: 0.8 },
  prison: { riser: 5133920, tread: 7173762, worn: 9147552, frame: 3949388, trim: 5923440, trimMetal: 0.55, rough: 0.86 },
  caves: { riser: 5064278, tread: 6972022, worn: 8748178, frame: 4011845, trim: 8150960, trimMetal: 0.1, rough: 0.9 },
  metropolis: { riser: 8022613, tread: 10259056, worn: 12035466, frame: 6115650, trim: 13214282, trimMetal: 0.6, rough: 0.7 },
  halls: { riser: 4862006, tread: 6768205, worn: 8413290, frame: 3810602, trim: 14208440, trimMetal: 0, rough: 0.88 }
};
function Ga(e) {
  e.traverse((t) => {
    const n = t.material;
    if (!n || !n.emissive || n.emissiveIntensity <= 0 || n.emissive.getHex() === 0) return;
    const o = n.clone();
    o.userData.shared = !1, o.emissive = new r.Color(14427686), o.color = new r.Color(8330525), n.userData.shared || n.dispose(), t.material = o;
  });
}
const on = { inner: 0.44, steps: 6, run: 0.88 / 6, drop: 0.075, pit: -0.72 };
function Aa(e) {
  const { inner: t, run: n, drop: o, steps: a } = on;
  return e >= t ? 0 : -(Math.min(a - 1, Math.max(0, Math.floor((t - e) / n))) + 1) * o;
}
function Ca(e, t = "sewers") {
  const n = jt[t] ?? jt.sewers, o = new r.Group(), a = `stairs:${t}`, s = (L, W, E, e0 = 0) => x(`${a}:${L}`, () => new r.MeshStandardMaterial({ color: W, roughness: E, metalness: e0 })), i = s("riser", n.riser, n.rough), c = s("tread", n.tread, n.rough - 0.04), l = s("worn", n.worn, n.rough - 0.16), w = s("frame", n.frame, n.rough + 0.04), h = s("trim", n.trim, 0.5, n.trimMetal), f = new r.MeshStandardMaterial({
    color: e ? 3718648 : 16498468,
    emissive: e ? 165063 : 11817737,
    emissiveIntensity: 0.65,
    roughness: 0.4
  }), u = (L, W, E, e0, s0, n0 = !1) => {
    const Z = new r.Mesh(L, W);
    return Z.position.set(E, e0, s0), Z.castShadow = n0, Z.receiveShadow = !0, o.add(Z), Z;
  };
  if (e) {
    const { inner: L, run: W, drop: E, steps: e0, pit: s0 } = on, n0 = 0.5, Z = n0 - L, r0 = L * 2;
    for (const t0 of [-1, 1]) u(new g(Z, -s0, 1), w, t0 * (n0 - Z / 2), s0 / 2, 0);
    for (const t0 of [-1, 1]) u(new g(r0, -s0, Z), w, 0, s0 / 2, t0 * (n0 - Z / 2));
    for (let t0 = 0; t0 < e0; t0++) {
      const o0 = -(t0 + 1) * E, p0 = L - W * (t0 + 0.5);
      u(new g(r0, o0 - s0, W), i, 0, (o0 + s0) / 2, p0), u(new g(r0 * 0.56, 0.02, W + 6e-3), l, 0, o0 - 8e-3, p0 + 3e-3);
      for (const G0 of [-1, 1]) u(new g(r0 * 0.22, 0.024, W + 6e-3), c, G0 * r0 * 0.39, o0 - 0.01, p0 + 3e-3);
      const _0 = u(new I(0.012, 0.012, r0 * 0.98, 8), c, 0, o0 - 0.012, p0 + W / 2);
      _0.rotation.z = Math.PI / 2;
    }
    const h0 = -e0 * E, z0 = u(new g(r0 - 0.04, h0 - s0, 0.01), new r.MeshBasicMaterial({ color: 197638 }), 0, (h0 + s0) / 2, -L + 6e-3);
    z0.receiveShadow = !1;
    for (const t0 of [-1, 1]) u(new g(Z + 0.01, 0.012, 1), h, t0 * (n0 - Z / 2), 6e-3, 0);
    for (const t0 of [-1, 1]) u(new g(r0, 0.012, Z + 0.01), h, 0, 6e-3, t0 * (n0 - Z / 2));
    if (u(new g(r0 - 0.06, 0.03, 0.012), f, 0, -0.05, -L + 8e-3), t === "sewers" || t === "caves") {
      const t0 = s("moss", t === "sewers" ? 4156230 : 5982835, 0.95);
      for (const o0 of [-1, 1])
        u(new m(0.05, 10, 6), t0, o0 * (L - 0.03), -2 * E + 8e-3, L - W * 1.5).scale.set(1.2, 0.4, 1.4);
    } else if (t === "halls") {
      const t0 = s("runner", 8330525, 0.95);
      for (let o0 = 0; o0 < e0; o0++) u(new g(r0 * 0.4, 6e-3, W - 0.012), t0, 0, -(o0 + 1) * E + 5e-3, L - W * (o0 + 0.5));
    } else if (t === "prison")
      for (const t0 of [-1, 1]) u(new I(0.018, 0.022, 0.1, 6), h, t0 * (n0 - Z / 2), 0.05, -0.47, !0);
    return H0(o), o;
  }
  const M = 5, p = 0.13, y = 0.62, v = (L) => e ? 0.24 - L * 0.045 : 0.07 + L * 0.065, b = (L) => e ? 0.2 - L * p : 0.3 - L * p;
  for (let L = 0; L < M; L++) {
    const W = v(L), E = b(L), e0 = Math.sin(L * 2.7 + (e ? 1 : 0)) * 6e-3;
    u(new g(y, Math.max(0.02, W - 0.025), p), i, 0, (W - 0.025) / 2, E), u(new g(y * 0.56, 0.024, p + 0.012), l, e0, W - 0.014, E + 6e-3);
    for (const n0 of [-1, 1]) u(new g(y * 0.22, 0.03, p + 0.012), c, n0 * y * 0.39, W - 0.011, E + 6e-3);
    const s0 = u(new I(0.014, 0.014, y * 0.98, 8), c, 0, W - 0.016, E + p / 2 + 8e-3);
    s0.rotation.z = Math.PI / 2;
  }
  const k = b(0), T = b(M - 1), S = v(0), P = v(M - 1), A = Math.hypot(k - T, S - P) + p, R = Math.atan2(P - S, k - T);
  for (const L of [-1, 1]) {
    const W = L * (y / 2 + 0.05), E = u(new g(0.09, 0.12, A), w, W, (S + P) / 2 + 0.02, (k + T) / 2, !0);
    E.rotation.x = R;
    const e0 = u(new g(0.1, 0.02, A), c, W, (S + P) / 2 + 0.085, (k + T) / 2);
    e0.rotation.x = R;
    const s0 = Math.min(S, P);
    u(new g(0.1, s0 + 0.04, 0.1), w, W, (s0 + 0.04) / 2, e ? T - 0.04 : k + 0.04);
  }
  const H = v(M - 1) + 0.065;
  u(new g(y + 0.2, H, 0.2), i, 0, H / 2, -0.36, !0), u(new g(y + 0.22, 0.02, 0.21), h, 0, H + 8e-3, -0.36);
  for (const L of [-1, 1])
    u(new g(0.12, 0.62, 0.14), w, L * 0.4, H + 0.31, -0.4, !0), u(new g(0.15, 0.04, 0.16), h, L * 0.4, H + 0.62, -0.4);
  if (u(new g(0.94, 0.12, 0.17), w, 0, H + 0.69, -0.4, !0), u(new g(0.5, 0.035, 0.05), f, 0, H + 0.69, -0.31), t === "sewers" || t === "caves") {
    const L = s("moss", t === "sewers" ? 4156230 : 5982835, 0.95);
    for (const W of [-1, 1])
      u(new m(0.06, 10, 6), L, W * (y / 2 + 0.07), 0.02, e ? 0.3 : 0.36).scale.set(1.4, 0.45, 1.1);
  } else if (t === "halls") {
    const L = u(new g(y * 0.4, 6e-3, A), s("runner", 8330525, 0.95), 0, (S + P) / 2 + 6e-3, (k + T) / 2);
    L.rotation.x = R;
  } else if (t === "prison")
    for (const L of [-1, 1]) u(new I(0.018, 0.022, 0.3, 6), h, L * (y / 2 + 0.05), 0.33, e ? 0.4 : 0.33, !0);
  return H0(o), o;
}
function Ra(e, t = !1) {
  const n = new r.Group();
  n.add(pe(1));
  const o = e && t, { root: a, lid: s } = Jt({ mouth: o });
  return s.rotation.x = o ? Zt : e ? ot : 0, n.add(a), n.userData.chestLid = s, u0(n);
}
const Io = { color: 2282478, emissive: 561586 };
function Ba() {
  const e = new r.Group();
  e.add(pe(1));
  const t = l0("prop_cast_iron", "metal", 2764600, { metalness: 0.62, roughness: 0.56 }), n = l0("prop_rim_iron", "metal", 4674921, { metalness: 0.72, roughness: 0.42 }), o = new r.MeshStandardMaterial({
    ...Io,
    emissiveIntensity: 0.78,
    roughness: 0.18
  }), a = new r.Mesh(new m(0.32, 12, 10), t);
  a.scale.set(1, 0.82, 1), a.position.y = 0.27, a.castShadow = !0;
  const s = new r.Mesh(new I(0.27, 0.24, 0.12, 12), t);
  s.position.y = 0.45;
  const i = new r.Mesh(new _(0.275, 0.032, 7, 14), n);
  i.rotation.x = Math.PI / 2, i.position.y = 0.5;
  for (let f = 0; f < 3; f++) {
    const u = f / 3 * Math.PI * 2, M = new r.Mesh(new I(0.045, 0.03, 0.12, 6), t);
    M.position.set(Math.cos(u) * 0.2, 0.06, Math.sin(u) * 0.2), e.add(M);
  }
  for (const f of [-1, 1]) {
    const u = new r.Mesh(new _(0.065, 0.016, 6, 10), n);
    u.position.set(f * 0.33, 0.34, 0), u.rotation.y = Math.PI / 2, e.add(u);
  }
  const c = new r.Mesh(new r.CircleGeometry(0.245, 12), o);
  c.rotation.x = -Math.PI / 2, c.position.y = 0.485;
  const l = new r.Mesh(new m(0.045, 6, 6), o);
  l.position.set(0.08, 0.5, 0.04);
  const w = new r.Mesh(new m(0.03, 6, 6), o);
  w.position.set(-0.09, 0.495, -0.05);
  const h = new r.Group();
  return h.name = "potLiquid", h.add(c, l, w), e.add(a, s, i, h), u0(e);
}
function za() {
  const e = new r.Group(), t = x("prop_wood_mid", () => new r.MeshStandardMaterial({ color: 8145444, roughness: 0.88 })), n = x("prop_wood_dark", () => new r.MeshStandardMaterial({ color: 5123349, roughness: 0.92 })), o = x("prop_rim_iron", () => new r.MeshStandardMaterial({ color: 4674921, metalness: 0.68, roughness: 0.4 }));
  for (const s of [-0.36, 0.36]) {
    const i = new r.Mesh(new g(0.11, 0.92, 0.11), n);
    i.position.set(s, 0.46, -0.04), e.add(i);
  }
  for (let s = 0; s < 3; s++) {
    const i = new r.Mesh(new g(0.92, 0.19, 0.1), s % 2 === 0 ? t : n);
    i.position.set(0, 0.18 + s * 0.27, 0.04 + (s - 1) * 0.02), i.rotation.z = (s - 1) * 0.07, i.castShadow = !0, e.add(i);
  }
  const a = new r.Mesh(new g(0.12, 0.94, 0.12), n);
  a.rotation.z = 0.54, a.position.set(0, 0.47, 0.09);
  for (const [s, i] of [[-0.24, 0.22], [0, 0.47], [0.24, 0.72]]) {
    const c = new r.Mesh(new I(0.028, 0.028, 0.05, 6), o);
    c.rotation.x = Math.PI / 2, c.position.set(s, i, 0.14), e.add(c);
  }
  return e.add(a), u0(e);
}
function La() {
  const e = new r.Group(), t = l0("prop_wood_oak", "wood", 6044193, { roughness: 0.85 }), n = l0("prop_wood_trim_dark", "wood", 4335124, { roughness: 0.9 }), o = new r.Mesh(new g(0.84, 1.08, 0.08), n);
  o.position.set(0, 0.54, -0.16);
  const a = new r.Mesh(new g(0.92, 0.09, 0.44), n);
  a.position.set(0, 1.08, 0);
  const s = new r.Mesh(new g(0.9, 0.1, 0.42), n);
  s.position.set(0, 0.05, 0), e.add(o, a, s);
  for (const c of [-0.41, 0.41]) {
    const l = new r.Mesh(new g(0.07, 1.04, 0.38), t);
    l.position.set(c, 0.54, 0), l.castShadow = !0, e.add(l);
  }
  for (const c of [0.36, 0.72]) {
    const l = new r.Mesh(new g(0.78, 0.05, 0.34), t);
    l.position.set(0, c, 0.01), e.add(l);
  }
  const i = [10033947, 1982639, 1467700, 9584654, 7020968, 8138002];
  for (let c = 0; c < 3; c++) {
    const l = 0.1 + c * 0.31;
    for (let w = 0; w < 6; w++) {
      const h = 0.2 + (w * 7 + c * 3) % 4 * 0.022, f = 0.095 + (w + c) % 2 * 0.018, u = new r.Mesh(
        new g(f, h, 0.22),
        x(`book_${(w + c * 2) % i.length}`, () => new r.MeshStandardMaterial({
          color: i[(w + c * 2) % i.length],
          roughness: 0.76
        }))
      );
      u.position.set(-0.29 + w * 0.118, l + h * 0.5, 0.04), w === 5 && c === 1 && (u.rotation.z = -0.18), e.add(u);
    }
  }
  return u0(e);
}
function Da() {
  const e = new r.Group(), t = l0("prop_iron_bars", "metal", 5397870, { metalness: 0.8, roughness: 0.38 });
  for (let s = -1; s <= 1; s++) {
    const i = new r.Mesh(new I(0.036, 0.038, 1.16, 8), t);
    i.position.set(s * 0.26, 0.58, 0);
    const c = new r.Mesh(new g(0.09, 0.07, 0.09), t);
    c.position.set(s * 0.26, 0.52, 0), e.add(i, c);
  }
  const n = new r.Mesh(new g(0.9, 0.08, 0.1), t);
  n.position.y = 1.04;
  const o = n.clone();
  o.position.y = 0.52;
  const a = n.clone();
  return a.position.y = 0.06, e.add(n, o, a), u0(e);
}
function Ea(e = !1) {
  const t = new r.Group(), n = x("prop_stone_dark", () => new r.MeshStandardMaterial({ color: 4674921, roughness: 0.88 })), o = new r.MeshStandardMaterial({
    color: e ? 12119295 : 3718648,
    emissive: e ? 5622015 : 165063,
    emissiveIntensity: e ? 2.1 : 0.88,
    roughness: 0.16,
    metalness: 0.22
  }), a = new r.Mesh(new r.DodecahedronGeometry(0.24, 0), n);
  a.scale.set(1.2, 0.45, 1.1), a.position.y = 0.08;
  const s = new r.Mesh(new r.OctahedronGeometry(0.22, 0), o);
  s.scale.set(0.7, 1.85, 0.7), s.position.set(0, 0.42, 0);
  const i = new r.Mesh(new r.OctahedronGeometry(0.15, 0), o);
  i.scale.set(0.68, 1.4, 0.68), i.position.set(-0.17, 0.26, 0.09), i.rotation.z = 0.36;
  const c = i.clone();
  return c.position.set(0.17, 0.24, -0.08), c.rotation.z = -0.34, t.add(a, s, i, c), u0(t);
}
function Wa() {
  const e = new r.Group();
  e.add(pe(1.15));
  const t = l0("prop_statue_stone", "stone", 9082275, { roughness: 0.86 }), n = l0("prop_stone_dark_warm", "stone", 5594989, { roughness: 0.92 }), o = new r.Mesh(new g(0.7, 0.12, 0.7), n);
  o.position.y = 0.06;
  const a = new r.Mesh(new g(0.56, 0.18, 0.56), t);
  a.position.y = 0.21;
  const s = new r.Mesh(new g(0.62, 0.06, 0.62), n);
  s.position.y = 0.33;
  const i = new r.Mesh(new I(0.15, 0.24, 0.48, 8), t);
  i.position.y = 0.6, i.castShadow = !0;
  const c = new r.Mesh(new g(0.4, 0.12, 0.22), t);
  c.position.y = 0.83;
  const l = new r.Mesh(new G(0.15, 0.24, 7), t);
  l.position.set(0, 1, -0.01);
  const w = new r.Mesh(new m(0.085, 8, 6), n);
  w.position.set(0, 0.96, 0.04);
  const h = new r.Mesh(new g(0.065, 0.46, 0.03), n);
  h.position.set(0, 0.58, 0.18);
  const f = new r.Mesh(new g(0.22, 0.04, 0.045), n);
  f.position.set(0, 0.81, 0.18);
  const u = new r.Mesh(new r.OctahedronGeometry(0.035, 0), t);
  return u.position.set(0, 0.89, 0.18), e.add(o, a, s, i, c, l, w, h, f, u), u0(e);
}
function Oa(e) {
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
  return u0(t);
}
function Fa(e = 16707722) {
  const t = new r.RingGeometry(0.24, 0.56, 14, 1, -Math.PI * 0.45, Math.PI * 0.9), n = new r.MeshBasicMaterial({
    color: e,
    side: r.DoubleSide,
    transparent: !0,
    opacity: 0.9,
    depthWrite: !1
  }), o = new r.Mesh(t, n);
  return o.rotation.x = -Math.PI / 2, o;
}
function Ha(e, t) {
  if (e === "spring") return Po(t);
  const n = new r.Group();
  n.add(pe(1.15));
  const o = x("prop_shrine_stone", () => new r.MeshStandardMaterial({ color: 6449267, roughness: 0.86 })), a = x("prop_shrine_dark", () => new r.MeshStandardMaterial({ color: 3488066, roughness: 0.9 })), s = new r.Mesh(new I(0.42, 0.46, 0.09, 8), a);
  s.position.y = 0.045;
  const i = new r.Mesh(new I(0.34, 0.38, 0.08, 8), o);
  i.position.y = 0.13;
  const c = new r.Mesh(new g(0.44, 0.34, 0.36), o);
  c.position.y = 0.34, c.castShadow = !0;
  for (const f of [-0.21, 0.21])
    for (const u of [-0.17, 0.17]) {
      const M = new r.Mesh(new I(0.036, 0.042, 0.36, 6), a);
      M.position.set(f, 0.34, u), n.add(M);
    }
  const l = new r.Mesh(new g(0.56, 0.07, 0.48), a);
  l.position.y = 0.54;
  const w = new r.Mesh(new g(0.48, 0.04, 0.4), o);
  w.position.y = 0.59, n.add(s, i, c, l, w);
  const h = e === "blood" ? 15680580 : e === "greed" ? 16436245 : 11032055;
  if (!t) {
    const f = new r.Mesh(
      new r.OctahedronGeometry(0.145, 0),
      new r.MeshStandardMaterial({
        color: h,
        emissive: h,
        emissiveIntensity: 1.05,
        roughness: 0.2,
        metalness: 0.3
      })
    );
    f.position.y = 0.84, f.userData.bob = 1;
    const u = new r.Mesh(
      new r.RingGeometry(0.39, 0.44, 20),
      new r.MeshBasicMaterial({ color: h, side: r.DoubleSide, transparent: !0, opacity: 0.42, depthWrite: !1 })
    );
    u.rotation.x = -Math.PI / 2, u.position.y = 0.03, n.add(f, u);
  }
  return u0(n);
}
function Po(e) {
  const t = new r.Group();
  t.add(pe(1.1));
  const n = x("spring_stone", () => new r.MeshStandardMaterial({ color: 7041664, roughness: 0.85 })), o = x("spring_dark", () => new r.MeshStandardMaterial({ color: 4146256, roughness: 0.92 })), a = new r.Mesh(new I(0.44, 0.48, 0.1, 14), o);
  a.position.y = 0.05;
  const s = new r.Mesh(new _(0.36, 0.07, 8, 20), n);
  s.rotation.x = Math.PI / 2, s.position.y = 0.26;
  const i = new r.Mesh(new I(0.36, 0.3, 0.2, 14), n);
  i.position.y = 0.17, i.castShadow = !0;
  const c = new r.Mesh(new g(0.12, 0.42, 0.1), o);
  c.position.set(0, 0.43, -0.3), t.add(a, i, s, c);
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
  return u0(t);
}
function ja(e, t, n) {
  const o = new r.Group(), a = x("sconce_iron", () => new r.MeshStandardMaterial({ color: 3093047, metalness: 0.7, roughness: 0.45 })), s = new r.Mesh(new g(0.16, 0.26, 0.04), a);
  s.position.set(0, 0.95, 0);
  const i = new r.Mesh(new I(0.018, 0.018, 0.2, 6), a);
  i.rotation.x = Math.PI / 2, i.position.set(0, 0.92, 0.1);
  const c = new r.Mesh(new I(0.09, 0.05, 0.08, 10), a);
  if (c.position.set(0, 0.97, 0.2), o.add(s, i, c), e) {
    const w = new r.Mesh(
      new G(0.06, 0.2, 8),
      new r.MeshBasicMaterial({ color: 16757575, transparent: !0, opacity: 0.92, depthWrite: !1 })
    );
    w.position.set(0, 1.1, 0.2), w.userData.flicker = 1;
    const h = new r.Mesh(new m(0.045, 8, 6), new r.MeshBasicMaterial({ color: 16773560 }));
    h.position.set(0, 1.04, 0.2), o.add(w, h);
  } else {
    const w = x("sconce_char", () => new r.MeshStandardMaterial({ color: 1841431, roughness: 1 }));
    for (let h = 0; h < 3; h++) {
      const f = new r.Mesh(new I(0.014, 0.014, 0.12, 5), w);
      f.position.set(-0.03 + h * 0.03, 1.02, 0.2), f.rotation.z = (h - 1) * 0.5, o.add(f);
    }
  }
  o.rotation.y = Math.atan2(t, n), o.position.set(t * 0.5, 0, n * 0.5);
  const l = new r.Group();
  return l.add(o), u0(l);
}
function Va(e, t, n, o) {
  const a = new r.Group(), s = e.form === "relief", i = s ? x("relief_limestone", () => new r.MeshStandardMaterial({ color: 13678735, roughness: 0.9 })) : x("plaque_bronze", () => new r.MeshStandardMaterial({ color: 12093772, roughness: 0.55, metalness: 0.35 })), c = x("inscription_patina", () => new r.MeshStandardMaterial({ color: 2573377, roughness: 0.85 })), l = t ? x("inscription_faded", () => new r.MeshStandardMaterial({ color: 14001510, emissive: 5125404 })) : x("inscription_gold", () => new r.MeshBasicMaterial({ color: 16768905 }));
  if (s) {
    a.add(d(new g(0.76, 0.53, 0.08), i, [0, 0.405, 0.04])), a.add(d(new I(0.38, 0.38, 0.078, 24), i, [0, 0.67, 0.04], [Math.PI / 2, 0, 0])), a.add(d(new I(0.3, 0.3, 0.025, 24), c, [0, 0.66, 0.08], [Math.PI / 2, 0, 0])), a.add(d(new g(0.6, 0.42, 0.022), c, [0, 0.45, 0.08])), a.add(d(new g(0.86, 0.094, 0.16), i, [0, 0.18, 0.064])), a.add(d(new g(0.13, 0.12, 0.08), i, [0, 0.993, 0.071]));
    for (const h of [-0.35, 0.35]) a.add(d(new g(0.075, 0.48, 0.08), i, [h, 0.45, 0.07]));
  } else {
    a.add(d(new g(0.87, 0.73, 0.09), i, [0, 0.59, 0.035])), a.add(d(new g(0.79, 0.65, 0.029), c, [0, 0.59, 0.08]));
    for (const h of [-0.34, 0.34])
      for (const f of [0.32, 0.86]) a.add(d(new m(0.036, 8, 6), i, [h, f, 0.094]));
    for (const [h, f, u] of [[0.25, 0.9, -0.65], [0.24, 0.81, 0.4], [0.21, 0.72, -0.85], [-0.25, 0.28, -0.5]])
      a.add(d(new g(0.034, 0.15, 0.018), c, [h, f, 0.098], [0, 0, u]));
  }
  const w = (h, f, u, M, p = 0.043) => {
    a.add(d(
      new r.BoxGeometry(Math.hypot(u - h, M - f) + 0.016, p, 0.019),
      l,
      [(h + u) / 2, (f + M) / 2, 0.109],
      [0, 0, Math.atan2(M - f, u - h)]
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
      w(-0.187, 0.716, 0.187, 0.716), a.add(d(new g(0.225, 0.11, 0.026), l, [-0.036, 0.49, 0.11]));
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
      const h = Array.from({ length: 32 }, (f, u) => {
        const M = 0.218 - u * 6e-3;
        return new r.Vector3(M * Math.sin(u * 0.32), 0.635 + M * Math.cos(u * 0.32), 0.11);
      });
      a.add(d(new r.TubeGeometry(new r.CatmullRomCurve3(h), 40, 0.023, 6), l));
      break;
    }
  }
  return w(-0.21, 0.36, 0.21, 0.36, 0.023), w(-0.13, 0.31, 0.13, 0.31, 0.018), H0(a), a.rotation.y = Math.atan2(n, o), a.position.set(n * 0.5, 0, o * 0.5), u0(new r.Group().add(a));
}
function Ua(e, t, n, o) {
  const a = new r.Group(), s = x("way_stone", () => new r.MeshStandardMaterial({ color: 7037529, roughness: 0.92 })), i = x("way_dark", () => new r.MeshStandardMaterial({ color: 854794, roughness: 1 }));
  a.add(d(new g(0.62, 0.9, 0.06), s, [0, 0.62, 0.02])), a.add(d(new g(0.44, 0.62, 0.02), i, [0, 0.6, 0.055])), a.add(d(new I(0.22, 0.22, 0.06, 18, 1, !1, 0, Math.PI), s, [0, 0.92, 0.02], [Math.PI / 2, 0, Math.PI / 2]));
  const c = (w, h = 0.85) => new r.MeshBasicMaterial({ color: w, transparent: !0, opacity: t ? h * 0.2 : h, depthWrite: !1 });
  switch (e) {
    case "oil_seep": {
      const w = x("way_oil", () => new r.MeshStandardMaterial({ color: 1182725, roughness: 0.08, metalness: 0.3 }));
      a.add(d(new g(0.05, 0.5, 0.02), w, [0.04, 0.55, 0.07])), a.add(d(new I(0.22, 0.24, 0.015, 18), w, [0.04, 0.012, 0.22], void 0, [1, 1, t ? 0.4 : 1]));
      break;
    }
    case "whisper_crack": {
      a.add(d(new g(0.025, 0.56, 0.02), c(9684477), [0, 0.62, 0.07], [0, 0, 0.18])), a.add(d(new g(0.02, 0.22, 0.02), c(9684477, 0.6), [0.07, 0.42, 0.07], [0, 0, -0.5]));
      break;
    }
    case "blood_niche": {
      const w = x("way_iron", () => new r.MeshStandardMaterial({ color: 3877414, metalness: 0.6, roughness: 0.5 }));
      a.add(d(new I(0.13, 0.08, 0.07, 14), s, [0, 0.42, 0.14])), a.add(d(new I(0.11, 0.11, 0.01, 14), c(8330525, 0.95), [0, 0.455, 0.14])), a.add(d(new g(0.04, 0.34, 0.012), w, [0, 0.74, 0.08], [0, 0, 0.12]));
      break;
    }
    case "hungry_mouth": {
      a.add(d(new m(0.2, 14, 10), s, [0, 0.66, 0.06], void 0, [1, 1.15, 0.45])), a.add(d(new m(0.035, 8, 6), i, [-0.07, 0.74, 0.14]), d(new m(0.035, 8, 6), i, [0.07, 0.74, 0.14])), a.add(d(new m(0.09, 12, 8), i, [0, 0.56, 0.12], void 0, [1.1, 0.75, 0.5])), t || a.add(d(new m(0.03, 8, 6), c(16498468, 0.7), [0, 0.56, 0.15]));
      break;
    }
    case "drowned_offering": {
      if (a.add(d(new g(0.4, 0.2, 0.12), s, [0, 0.26, 0.11])), a.add(d(new g(0.34, 0.02, 0.1), c(947344, 0.7), [0, 0.365, 0.11])), !t) {
        const w = x("way_gold", () => new r.MeshStandardMaterial({ color: 13936428, metalness: 0.9, roughness: 0.3 }));
        for (let h = 0; h < 4; h++) a.add(d(new I(0.03, 0.03, 8e-3, 10), w, [-0.1 + h * 0.065, 0.352, 0.1 + h % 2 * 0.02], [0.3 * h, 0, 0.2]));
      }
      break;
    }
  }
  a.rotation.y = Math.atan2(n, o), a.position.set(n * 0.5, 0, o * 0.5);
  const l = new r.Group();
  return l.add(a), u0(l);
}
function $a(e) {
  const t = new r.Group();
  t.add(pe(0.82));
  const n = x(`barrel_wood_a_${e}`, () => new r.MeshStandardMaterial({
    color: e === "explosive" ? 8140313 : 6372898,
    roughness: 0.86
  })), o = x(`barrel_wood_b_${e}`, () => new r.MeshStandardMaterial({
    color: e === "explosive" ? 6629906 : 5124121,
    roughness: 0.9
  })), a = x("barrel_iron", () => new r.MeshStandardMaterial({
    color: 3883602,
    metalness: 0.72,
    roughness: 0.42
  })), s = new r.MeshStandardMaterial({
    color: e === "explosive" ? 14427686 : 14251782,
    emissive: e === "explosive" ? 8330525 : 7877903,
    emissiveIntensity: 0.28,
    roughness: 0.55
  }), i = new r.Mesh(new I(0.21, 0.21, 0.46, 12), o);
  i.position.y = 0.25, i.castShadow = !0, i.receiveShadow = !0, t.add(i);
  const c = 12, l = new g(0.115, 0.52, 0.045);
  for (let f = 0; f < c; f++) {
    const u = f / c * Math.PI * 2, M = new r.Mesh(l, f % 2 === 0 ? n : o);
    M.position.set(Math.cos(u) * 0.215, 0.26, Math.sin(u) * 0.215), M.rotation.y = -u + Math.PI / 2, M.castShadow = !0, t.add(M);
  }
  const w = new r.Mesh(new _(0.222, 0.022, 6, 16), n);
  w.rotation.x = Math.PI / 2, w.position.y = 0.51, t.add(w);
  for (const [f, u] of [[0.11, 0.238], [0.41, 0.242]]) {
    const M = new r.Mesh(new _(u, 0.02, 6, 16), a);
    M.rotation.x = Math.PI / 2, M.position.y = f, t.add(M);
  }
  const h = new r.Mesh(new I(0.244, 0.244, 0.065, 14, 1, !0), s);
  return h.position.y = 0.26, t.add(h), u0(t);
}
function an(e) {
  const t = new r.Group(), n = x("sluice_brass", () => new r.MeshStandardMaterial({ color: 16760670, metalness: 0.48, roughness: 0.38, emissive: 7025162, emissiveIntensity: 0.45 })), o = x(e ? "sluice_spent" : "sluice_lit", () => new r.MeshStandardMaterial({ color: e ? 4286050 : 8388595, emissive: e ? 1059367 : 1231056, emissiveIntensity: 0.95 }));
  t.add(d(new _(0.28, 0.042, 8, 24), n));
  for (let a = 0; a < 3; a++) t.add(d(new g(0.55, 0.046, 0.045), n, [0, 0, 0], [0, 0, a * Math.PI / 3]));
  return t.add(d(new I(0.095, 0.095, 0.12, 6), o, [0, 0, 0], [Math.PI / 2, 0, 0])), t.add(d(new _(0.28, 0.016, 6, 24), o, [0, 0, 0.04])), H0(t), t;
}
function qa(e) {
  const t = new r.Group(), n = x("sluice_iron", () => new r.MeshStandardMaterial({ color: 4546922, metalness: 0.6, roughness: 0.48 }));
  t.add(d(new I(0.24, 0.31, 0.12, 8), n, [0, 0.06, 0])), t.add(d(new I(0.1, 0.14, 0.22, 10), n, [0, 0.2, 0]));
  const o = an(e);
  return o.position.y = e ? 0.32 : 0.46, o.rotation.set(-Math.PI / 2, 0, e ? Math.PI / 6 : 0), t.add(d(new I(0.05, 0.05, o.position.y - 0.26, 8), n, [0, (o.position.y + 0.26) / 2, 0])), t.add(o), H0(t), u0(t);
}
function Na(e) {
  const t = new r.Group(), n = x("prop_stone_dark_smooth", () => new r.MeshStandardMaterial({ color: 4674921, roughness: 0.85 })), o = x("barrel_iron_light", () => new r.MeshStandardMaterial({ color: 6583435, metalness: 0.72, roughness: 0.38 })), a = new r.Mesh(new g(0.4, 0.1, 0.34), n);
  a.position.y = 0.05;
  const s = new r.Mesh(new g(0.22, 0.12, 0.16), o);
  s.position.y = 0.12;
  const i = new r.Mesh(new I(0.028, 0.032, 0.44, 6), o);
  i.position.set(e ? 0.09 : -0.09, 0.28, 0), i.rotation.z = e ? -0.45 : 0.45;
  const c = new r.Mesh(
    new m(0.072, 8, 8),
    new r.MeshStandardMaterial({
      color: e ? 2278750 : 15680580,
      emissive: e ? 1483594 : 14427686,
      emissiveIntensity: 0.65,
      roughness: 0.3
    })
  );
  return c.position.set(e ? 0.19 : -0.19, 0.46, 0), t.add(a, s, i, c), u0(t);
}
function Ya() {
  const e = new r.Group(), t = x("plate_frame", () => new r.MeshStandardMaterial({ color: 4146772, roughness: 0.85 })), n = x(
    "plate_brass",
    () => new r.MeshStandardMaterial({ color: 13934615, emissive: 8736014, emissiveIntensity: 0.24, roughness: 0.45, metalness: 0.58 })
  ), o = x("barrel_iron_light", () => new r.MeshStandardMaterial({ color: 6583435, metalness: 0.72, roughness: 0.38 })), a = x(
    "plate_rune",
    () => new r.MeshStandardMaterial({ color: 16639626, emissive: 16096779, emissiveIntensity: 0.7, roughness: 0.3 })
  ), s = new r.Mesh(new g(0.78, 0.04, 0.78), t);
  s.position.y = 0.02, s.receiveShadow = !0, e.add(s);
  for (const c of [-1, 1])
    for (const l of [-1, 1]) {
      const w = new r.Mesh(new g(0.29, 0.05, 0.29), n);
      w.position.set(c * 0.158, 0.045, l * 0.158), w.receiveShadow = !0;
      const h = new r.Mesh(new m(0.022, 8, 6), o);
      h.position.set(c * 0.34, 0.042, l * 0.34), e.add(w, h);
    }
  const i = new r.Mesh(new I(0.07, 0.08, 0.03, 16), a);
  return i.position.y = 0.07, e.add(i), H0(e), e;
}
function Xa() {
  const e = new r.Group(), t = x("prop_push_stone", () => new r.MeshStandardMaterial({ color: 6583435, roughness: 0.82, metalness: 0.15 })), n = x("prop_push_trim", () => new r.MeshStandardMaterial({ color: 4674921, roughness: 0.88 })), o = x("barrel_iron_light", () => new r.MeshStandardMaterial({ color: 6583435, metalness: 0.72, roughness: 0.38 })), a = x("prop_push_scuff", () => new r.MeshBasicMaterial({ color: 0, transparent: !0, opacity: 0.28, depthWrite: !1 })), s = x(
    "prop_push_rune",
    () => new r.MeshStandardMaterial({ color: 3718648, emissive: 165063, emissiveIntensity: 0.6, roughness: 0.2 })
  ), i = new r.Mesh(new g(0.74, 0.6, 0.74), t);
  i.position.y = 0.38, i.castShadow = !0, i.receiveShadow = !0;
  const c = new r.Mesh(new g(0.78, 0.08, 0.78), n);
  c.position.y = 0.7, c.castShadow = !0;
  const l = new r.Mesh(new g(0.78, 0.08, 0.78), n);
  l.position.y = 0.04, e.add(i, c, l);
  const w = new r.Mesh(new g(0.76, 0.05, 0.76), n);
  w.position.y = 0.4, e.add(w);
  for (let f = 0; f < 4; f++) {
    const u = f * Math.PI / 2, M = new r.Mesh(new _(0.06, 0.012, 6, 16), o);
    M.position.set(Math.sin(u) * 0.385, 0.28, Math.cos(u) * 0.385), M.rotation.y = u;
    const p = new r.Mesh(new g(0.05, 0.04, 0.03), o);
    p.position.set(Math.sin(u) * 0.375, 0.34, Math.cos(u) * 0.375), p.rotation.y = u, e.add(M, p);
  }
  for (const f of [-0.22, 0.22]) {
    const u = new r.Mesh(new r.PlaneGeometry(0.05, 0.1), a);
    u.rotation.x = -Math.PI / 2, u.position.set(f, 0.012, 0.44), e.add(u);
  }
  const h = new r.Mesh(new r.OctahedronGeometry(0.14, 0), s);
  return h.scale.set(1.2, 0.35, 1.2), h.position.y = 0.75, e.add(h), H0(e), u0(e);
}
function Za() {
  const e = new r.Group(), t = x("bridge_plank", () => new r.MeshStandardMaterial({ color: 9062940, roughness: 0.9 })), n = x("bridge_beam", () => new r.MeshStandardMaterial({ color: 4860434, roughness: 0.92 })), o = x("bridge_rope", () => new r.MeshStandardMaterial({ color: 11570519, roughness: 0.95 }));
  for (const a of [-1, 1]) {
    const s = new r.Mesh(new g(0.08, 0.07, 1.02), n);
    s.position.set(a * 0.4, 0.03, 0), s.castShadow = !0;
    const i = new r.Mesh(new I(0.03, 0.035, 0.26, 8), n);
    i.position.set(a * 0.42, 0.15, 0.46);
    const c = i.clone();
    c.position.z = -0.46;
    const l = new r.Mesh(new I(9e-3, 9e-3, 0.92, 6), o);
    l.rotation.x = Math.PI / 2, l.position.set(a * 0.42, 0.24, 0), e.add(s, i, c, l);
  }
  for (let a = 0; a < 6; a++) {
    const s = -0.42 + a * 0.168, i = new r.Mesh(new g(0.86, 0.04, 0.14), a === 3 ? n : t);
    i.position.set(Math.sin(a * 2.1) * 0.02, 0.08, s), i.rotation.y = Math.sin(a * 1.7) * 0.04, a === 3 && (i.position.y = 0.06, i.rotation.z = 0.12), i.receiveShadow = !0, e.add(i);
  }
  return H0(e), e;
}
function Ka(e = !1) {
  const t = new r.Group(), n = new r.MeshStandardMaterial({ color: 9741240, metalness: 0.8, roughness: 0.3 });
  for (let a = -2; a <= 2; a++) {
    const s = new r.Mesh(new I(0.035, 0.035, 1.15, 6), n);
    s.position.set(a * 0.18, 0.58, 0), t.add(s);
  }
  const o = new r.Mesh(new g(0.92, 0.1, 0.08), n);
  if (o.position.set(0, 0.6, 0), t.add(o), e) {
    const a = an(!1);
    a.position.y = 0.64, t.add(a);
  }
  return H0(t), u0(t);
}
function Ja() {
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
  }), a = new g(0.11, 1.12, 0.14), s = new g(0.13, 0.05, 0.16);
  for (const f of [-0.43, 0.43]) {
    const u = new r.Mesh(a, t);
    u.position.set(f, 0.56, 0), e.add(u);
    for (const M of [0.22, 0.92]) {
      const p = new r.Mesh(s, n);
      p.position.set(f, M, 0), e.add(p);
    }
  }
  const i = new r.Mesh(new g(0.98, 0.09, 0.16), t);
  i.position.set(0, 1.1, 0), e.add(i);
  const c = new r.Mesh(new g(0.82, 1.04, 0.04), o);
  c.position.set(0, 0.55, 0), e.add(c);
  const l = new r.Mesh(new _(0.21, 0.018, 8, 28), n);
  l.position.set(0, 0.58, 0), e.add(l);
  const w = new r.Mesh(new r.OctahedronGeometry(0.075, 0), n);
  w.position.set(0, 0.58, 0), e.add(w);
  const h = new r.Mesh(new g(0.76, 0.018, 0.02), n);
  return h.position.set(0, 0.58, 0), e.add(h), e;
}
export {
  Pa as $,
  Bo as A,
  g as B,
  Fo as C,
  Jn as D,
  Fa as E,
  jo as F,
  $o as G,
  Aa as H,
  Lo as I,
  Ca as J,
  Ga as K,
  Ba as L,
  It as M,
  za as N,
  La as O,
  Da as P,
  Ea as Q,
  Oa as R,
  I as S,
  qa as T,
  Na as U,
  Ya as V,
  Xa as W,
  Ja as X,
  Ka as Y,
  Za as Z,
  Ia as _,
  qo as a,
  _a as a0,
  xa as a1,
  Sa as a2,
  ba as a3,
  ka as a4,
  Ra as a5,
  Wo as a6,
  Ha as a7,
  va as a8,
  ja as a9,
  ia as aA,
  ha as aB,
  la as aC,
  aa as aD,
  co as aE,
  ua as aF,
  ea as aG,
  Ma as aH,
  Zo as aI,
  Zt as aJ,
  ta as aK,
  na as aL,
  ko as aM,
  To as aN,
  Go as aO,
  Ao as aP,
  So as aQ,
  Ro as aR,
  Co as aS,
  Va as aa,
  Ua as ab,
  ma as ac,
  ya as ad,
  vo as ae,
  Qo as af,
  sa as ag,
  fa as ah,
  Io as ai,
  Vn as aj,
  Oo as ak,
  Vo as al,
  wa as am,
  Uo as an,
  Eo as ao,
  Do as ap,
  Ho as aq,
  No as ar,
  Yo as as,
  Xo as at,
  Ko as au,
  ca as av,
  da as aw,
  Wt as ax,
  oa as ay,
  ra as az,
  l0 as b,
  $a as c,
  Wa as d,
  H0 as e,
  u0 as f,
  m as g,
  _ as h,
  z as i,
  He as j,
  Be as k,
  q as l,
  wn as m,
  pe as n,
  G as o,
  d as p,
  Ta as q,
  _e as r,
  x as s,
  ga as t,
  zo as u,
  Re as v,
  pa as w,
  Jo as x,
  ho as y,
  Zn as z
};
