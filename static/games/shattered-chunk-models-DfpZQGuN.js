import * as r from "./shattered-three.js";
import { BufferGeometry as Et, BufferAttribute as xt, Vector3 as z0, BoxGeometry as Wt } from "./shattered-three.js";
import { dL as ct, fd as dt } from "./shattered-chunk-gameNightEntry-DTg2JelC.js";
const st = () => ({ pitch: 0, roll: 0, yaw: 0, lift: 0, forward: 0, wide: 1, tall: 1 }), _t = (e) => 1 - (1 - e) * (1 - e);
function Uo(e, t, s, o = !1) {
  const n = st(), a = _t(Math.max(0.35, Math.min(1, t))), i = o ? 0 : Math.sin(s * (10 + 14 * t)) * 0.012 * (0.4 + t);
  switch (e) {
    case "slam":
      return { ...n, pitch: -0.34 * a, lift: 0.16 * a + i, tall: 1 + 0.1 * a, wide: 1 - 0.04 * a };
    case "swell":
      return { ...n, wide: 1 + 0.2 * a + i, tall: 1 - 0.14 * a + 0.16 * Math.max(0, t - 0.5), pitch: 0.06 * a };
    case "throw":
      return { ...n, yaw: 0.75 * a, roll: -0.14 * a + i, pitch: -0.1 * a };
    case "aim":
      return { ...n, pitch: 0.16 * a, forward: 0.08 * a, wide: 1 - 0.05 * a };
    case "charge":
      return { ...n, pitch: 0.4 * a, forward: -0.18 * a + i * 2, tall: 1 - 0.12 * a, wide: 1 + 0.05 * a };
    case "cast":
      return { ...n, lift: 0.24 * a + (o ? 0 : Math.sin(s * 3) * 0.02), pitch: -0.16 * a, tall: 1 + 0.06 * a };
    case "gaze":
      return { ...n, lift: 0.1 * a, pitch: 0.24 * a, tall: 1 + 0.16 * a, wide: 1 - 0.05 * a };
    case "snuff":
      return { ...n, pitch: 0.3 * a, roll: 0.12 * a, tall: 1 - 0.1 * a };
    case "command":
      return { ...n, tall: 1 + 0.12 * a, roll: 0.1 * a, lift: 0.05 * a };
    case "vent":
      return { ...n, wide: 1 + 0.1 * a + i * 2, tall: 1 - 0.04 * a, pitch: 0.08 * a };
  }
}
const qo = 1.1;
function No(e) {
  const t = Math.max(0, Math.min(1, e)), s = t < 0.55 ? _t(t / 0.55) : 1, o = t < 0.55 ? 0 : Math.sin((t - 0.55) / 0.45 * Math.PI);
  return { ...st(), pitch: 0.42 * (1 - s) - 0.1 * o, lift: -0.1 * (1 - s), tall: 0.72 + 0.28 * s + 0.12 * o, wide: 1.12 - 0.12 * s + 0.05 * o };
}
const Yo = 0.5;
function Xo(e, t, s) {
  const o = st(), n = s < 0.25 ? s / 0.25 : 1 - (s - 0.25) / 0.75;
  if (t === "broken") return { ...o, pitch: -0.45 * n, forward: -0.25 * n, roll: 0.2 * n, tall: 1 - 0.08 * n };
  switch (e) {
    case "slam":
      return { ...o, pitch: 0.5 * n, lift: -0.04 * n, tall: 1 - 0.2 * n, wide: 1 + 0.14 * n };
    case "swell":
      return { ...o, wide: 1 + 0.34 * n, tall: 1 - 0.26 * n };
    case "throw":
      return { ...o, yaw: -0.7 * n, forward: 0.12 * n, pitch: 0.12 * n };
    case "aim":
      return { ...o, forward: -0.14 * n, pitch: -0.2 * n };
    case "charge":
      return { ...o, pitch: 0.34 * n, forward: 0.2 * n };
    case "cast":
      return { ...o, lift: -0.02 * n, pitch: 0.26 * n, wide: 1 + 0.12 * n };
    case "gaze":
      return { ...o, pitch: 0.34 * n, tall: 1 + 0.08 * n };
    case "snuff":
      return { ...o, pitch: 0.42 * n, tall: 1 - 0.12 * n };
    case "command":
      return { ...o, pitch: 0.2 * n, tall: 1 + 0.06 * n };
    case "vent":
      return { ...o, wide: 1 + 0.2 * n, tall: 1 - 0.08 * n };
  }
}
function jo(e, t, s) {
  e.rotation.x += t.pitch, e.rotation.z += t.roll, e.rotation.y += t.yaw, e.position.y += t.lift, e.position.x = Math.sin(s) * t.forward, e.position.z = Math.cos(s) * t.forward, e.scale.x *= t.wide, e.scale.z *= t.wide, e.scale.y *= t.tall;
}
function Ot(e, t, s) {
  const o = new r.Group();
  o.name = "bossAspect";
  const n = (i, d) => new r.MeshBasicMaterial({ color: i, transparent: !0, opacity: d, depthWrite: !1, blending: r.AdditiveBlending, side: r.DoubleSide }), a = (i, d, l, u) => {
    const h = new r.Mesh(d, l);
    return h.name = i, h.position.y = u * s, h.visible = !1, o.add(h), h;
  };
  switch (e) {
    case "mire_sovereign":
      a("soaked", new r.TorusGeometry(0.5 * s, 0.07 * s, 8, 28).rotateX(Math.PI / 2), n(2282478, 0.5), 0.1), a("stage", new r.TorusGeometry(0.34 * s, 0.03 * s, 6, 20).rotateX(Math.PI / 2), n(t, 0.6), 0.95);
      break;
    case "razor_phantom":
      a("shadowed", new r.ConeGeometry(0.42 * s, 1.5 * s, 7, 1, !0), new r.MeshBasicMaterial({ color: 722708, transparent: !0, opacity: 0.24, depthWrite: !1, side: r.DoubleSide }), 0.72), a("lit", new r.RingGeometry(0.42 * s, 0.5 * s, 28).rotateX(-Math.PI / 2), n(16639626, 0.65), 0.04);
      break;
    case "ironclad_colossus":
      a("core_open", new r.IcosahedronGeometry(0.2 * s, 1), n(16753978, 0.95), 0.62), a("stage", new r.TorusGeometry(0.3 * s, 0.025 * s, 6, 6), n(t, 0.6), 0.62);
      break;
    case "sovereign_auric":
      a("halo", new r.TorusGeometry(0.3 * s, 0.022 * s, 6, 32), n(16639626, 0.75), 1.28), a("bankrupt", new r.TorusGeometry(0.3 * s, 0.022 * s, 6, 24, Math.PI * 1.2), n(10265519, 0.6), 1.28);
      break;
    case "vaelor":
      a("staring", new r.RingGeometry(0.34 * s, 0.46 * s, 32), n(16007006, 0.85), 0.85), a("veiled", new r.SphereGeometry(0.7 * s, 18, 12), new r.MeshBasicMaterial({ color: 328460, transparent: !0, opacity: 0.22, depthWrite: !1 }), 0.75), a("stage", new r.TorusGeometry(0.62 * s, 0.02 * s, 6, 40), n(t, 0.55), 0.85);
      break;
  }
  return o;
}
function Zo(e, t, s, o, n) {
  for (const a of e.children) {
    if (a.visible = a.name === "stage" ? s > 1 : a.name === "halo" ? !t.includes("bankrupt") : t.includes(a.name), !a.visible) continue;
    const i = n ? 1 : 1 + Math.sin(o * (a.name === "core_open" ? 7 : 2.4)) * (a.name === "core_open" ? 0.16 : 0.05);
    a.scale.setScalar(i * (a.name === "stage" ? 0.85 + s * 0.15 : 1)), !n && (a.name === "stage" || a.name === "halo") && (a.rotation.y = o * 0.6);
  }
}
function Ft(e, t = !1) {
  const s = e[0].index !== null, o = new Set(Object.keys(e[0].attributes)), n = new Set(Object.keys(e[0].morphAttributes)), a = {}, i = {}, d = e[0].morphTargetsRelative, l = new Et();
  let u = 0;
  for (let h = 0; h < e.length; ++h) {
    const M = e[h];
    let w = 0;
    if (s !== (M.index !== null))
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."), null;
    for (const f in M.attributes) {
      if (!o.has(f))
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + '. All geometries must have compatible attributes; make sure "' + f + '" attribute exists among all geometries, or in none of them.'), null;
      a[f] === void 0 && (a[f] = []), a[f].push(M.attributes[f]), w++;
    }
    if (w !== o.size)
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ". Make sure all geometries have the same number of attributes."), null;
    if (d !== M.morphTargetsRelative)
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ". .morphTargetsRelative must be consistent throughout all geometries."), null;
    for (const f in M.morphAttributes) {
      if (!n.has(f))
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ".  .morphAttributes must be consistent throughout all geometries."), null;
      i[f] === void 0 && (i[f] = []), i[f].push(M.morphAttributes[f]);
    }
    if (t) {
      let f;
      if (s)
        f = M.index.count;
      else if (M.attributes.position !== void 0)
        f = M.attributes.position.count;
      else
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + h + ". The geometry must have either an index or a position attribute"), null;
      l.addGroup(u, f, h), u += f;
    }
  }
  if (s) {
    let h = 0;
    const M = [];
    for (let w = 0; w < e.length; ++w) {
      const f = e[w].index;
      for (let p = 0; p < f.count; ++p)
        M.push(f.getX(p) + h);
      h += e[w].attributes.position.count;
    }
    l.setIndex(M);
  }
  for (const h in a) {
    const M = lt(a[h]);
    if (!M)
      return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + h + " attribute."), null;
    l.setAttribute(h, M);
  }
  for (const h in i) {
    const M = i[h][0].length;
    if (M === 0) break;
    l.morphAttributes = l.morphAttributes || {}, l.morphAttributes[h] = [];
    for (let w = 0; w < M; ++w) {
      const f = [];
      for (let y = 0; y < i[h].length; ++y)
        f.push(i[h][y][w]);
      const p = lt(f);
      if (!p)
        return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + h + " morphAttribute."), null;
      l.morphAttributes[h].push(p);
    }
  }
  return l;
}
function lt(e) {
  let t, s, o, n = -1, a = 0;
  for (let u = 0; u < e.length; ++u) {
    const h = e[u];
    if (t === void 0 && (t = h.array.constructor), t !== h.array.constructor)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."), null;
    if (s === void 0 && (s = h.itemSize), s !== h.itemSize)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."), null;
    if (o === void 0 && (o = h.normalized), o !== h.normalized)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."), null;
    if (n === -1 && (n = h.gpuType), n !== h.gpuType)
      return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."), null;
    a += h.count * s;
  }
  const i = new t(a), d = new xt(i, s, o);
  let l = 0;
  for (let u = 0; u < e.length; ++u) {
    const h = e[u];
    if (h.isInterleavedBufferAttribute) {
      const M = l / s;
      for (let w = 0, f = h.count; w < f; w++)
        for (let p = 0; p < s; p++) {
          const y = h.getComponent(w, p);
          d.setComponent(w + M, p, y);
        }
    } else
      i.set(h.array, l);
    l += h.count * s;
  }
  return n !== void 0 && (d.gpuType = n), d;
}
function St(e, t = Math.PI / 3) {
  const s = Math.cos(t), o = (1 + 1e-10) * 100, n = [new z0(), new z0(), new z0()], a = new z0(), i = new z0(), d = new z0(), l = new z0();
  function u(y) {
    const v = ~~(y.x * o), k = ~~(y.y * o), _ = ~~(y.z * o);
    return `${v},${k},${_}`;
  }
  const h = e.index ? e.toNonIndexed() : e, M = h.attributes.position, w = {};
  for (let y = 0, v = M.count / 3; y < v; y++) {
    const k = 3 * y, _ = n[0].fromBufferAttribute(M, k + 0), x = n[1].fromBufferAttribute(M, k + 1), A = n[2].fromBufferAttribute(M, k + 2);
    a.subVectors(A, x), i.subVectors(_, x);
    const P = new z0().crossVectors(a, i).normalize();
    for (let B = 0; B < 3; B++) {
      const L = n[B], E = u(L);
      E in w || (w[E] = []), w[E].push(P);
    }
  }
  const f = new Float32Array(M.count * 3), p = new xt(f, 3, !1);
  for (let y = 0, v = M.count / 3; y < v; y++) {
    const k = 3 * y, _ = n[0].fromBufferAttribute(M, k + 0), x = n[1].fromBufferAttribute(M, k + 1), A = n[2].fromBufferAttribute(M, k + 2);
    a.subVectors(A, x), i.subVectors(_, x), d.crossVectors(a, i).normalize();
    for (let P = 0; P < 3; P++) {
      const B = n[P], L = u(B), E = w[L];
      l.set(0, 0, 0);
      for (let D = 0, G = E.length; D < G; D++) {
        const F = E[D];
        d.dot(F) > s && l.add(F);
      }
      l.normalize(), p.setXYZ(k + P, l.x, l.y, l.z);
    }
  }
  return h.setAttribute("normal", p), h;
}
const Ge = new z0();
function E0(e, t, s, o, n, a) {
  const i = 2 * Math.PI * n / 4, d = Math.max(a - 2 * n, 0), l = Math.PI / 4;
  Ge.copy(t), Ge[o] = 0, Ge.normalize();
  const u = 0.5 * i / (i + d), h = 1 - Ge.angleTo(e) / l;
  return Math.sign(Ge[s]) === 1 ? h * u : d / (i + d) + u + u * (1 - h);
}
class Ht extends Wt {
  /**
   * Constructs a new rounded box geometry.
   *
   * @param {number} [width=1] - The width. That is, the length of the edges parallel to the X axis.
   * @param {number} [height=1] - The height. That is, the length of the edges parallel to the Y axis.
   * @param {number} [depth=1] - The depth. That is, the length of the edges parallel to the Z axis.
   * @param {number} [segments=2] - Number of segmented that form the rounded corners.
   * @param {number} [radius=0.1] - The radius of the rounded corners.
   */
  constructor(t = 1, s = 1, o = 1, n = 2, a = 0.1) {
    if (n = n * 2 + 1, a = Math.min(t / 2, s / 2, o / 2, a), super(1, 1, 1, n, n, n), n === 1) return;
    const i = this.toNonIndexed();
    this.index = null, this.attributes.position = i.attributes.position, this.attributes.normal = i.attributes.normal, this.attributes.uv = i.attributes.uv;
    const d = new z0(), l = new z0(), u = new z0(t, s, o).divideScalar(2).subScalar(a), h = this.attributes.position.array, M = this.attributes.normal.array, w = this.attributes.uv.array, f = h.length / 6, p = new z0(), y = 0.5 / n;
    for (let v = 0, k = 0; v < h.length; v += 3, k += 2)
      switch (d.fromArray(h, v), l.copy(d), l.x -= Math.sign(l.x) * y, l.y -= Math.sign(l.y) * y, l.z -= Math.sign(l.z) * y, l.normalize(), h[v + 0] = u.x * Math.sign(d.x) + l.x * a, h[v + 1] = u.y * Math.sign(d.y) + l.y * a, h[v + 2] = u.z * Math.sign(d.z) + l.z * a, M[v + 0] = l.x, M[v + 1] = l.y, M[v + 2] = l.z, Math.floor(v / f)) {
        case 0:
          p.set(1, 0, 0), w[k + 0] = E0(p, l, "z", "y", a, o), w[k + 1] = 1 - E0(p, l, "y", "z", a, s);
          break;
        case 1:
          p.set(-1, 0, 0), w[k + 0] = 1 - E0(p, l, "z", "y", a, o), w[k + 1] = 1 - E0(p, l, "y", "z", a, s);
          break;
        case 2:
          p.set(0, 1, 0), w[k + 0] = 1 - E0(p, l, "x", "z", a, t), w[k + 1] = E0(p, l, "z", "x", a, o);
          break;
        case 3:
          p.set(0, -1, 0), w[k + 0] = 1 - E0(p, l, "x", "z", a, t), w[k + 1] = 1 - E0(p, l, "z", "x", a, o);
          break;
        case 4:
          p.set(0, 0, 1), w[k + 0] = 1 - E0(p, l, "x", "y", a, t), w[k + 1] = 1 - E0(p, l, "y", "x", a, s);
          break;
        case 5:
          p.set(0, 0, -1), w[k + 0] = E0(p, l, "x", "y", a, t), w[k + 1] = 1 - E0(p, l, "y", "x", a, s);
          break;
      }
  }
}
function rt(e, t) {
  if (e < 6 || e === 6 && t > 0.06) return e;
  const s = t >= 0.2 ? 24 : t >= 0.11 ? 18 : t >= 0.05 ? 14 : 10;
  return Math.max(e, s);
}
class g extends Ht {
  constructor(t = 1, s = 1, o = 1) {
    const n = Math.min(t, s, o), a = Math.max(5e-4, Math.min(n * 0.24, 0.025));
    super(t, s, o, 1, a);
  }
}
class I extends r.CylinderGeometry {
  constructor(t = 1, s = 1, o = 1, n = 32, a = 1, i = !1, d = 0, l = Math.PI * 2) {
    const u = rt(n, Math.max(t, s));
    super(t, s, o, u, a, i, d, l);
  }
}
class b extends r.ConeGeometry {
  constructor(t = 1, s = 1, o = 32, n = 1, a = !1, i = 0, d = Math.PI * 2) {
    super(t, s, o >= 7 ? rt(o, t) : o, n, a, i, d);
  }
}
class m extends r.SphereGeometry {
  constructor(t = 1, s = 32, o = 16, n = 0, a = Math.PI * 2, i = 0, d = Math.PI) {
    const l = s >= 7 ? rt(s, t) : s, u = s >= 7 ? Math.max(o, Math.round(l * 0.7)) : o;
    super(t, l, u, n, a, i, d);
  }
}
class S extends r.TorusGeometry {
  constructor(t = 1, s = 0.4, o = 12, n = 48, a = Math.PI * 2) {
    const i = o >= 6 ? Math.max(o, s > 0.025 ? 10 : 8) : o, d = n >= 10 ? Math.max(n, Math.round(t * 120), 20) : n;
    super(t, s, i, d, a);
  }
}
const ht = /* @__PURE__ */ new Map();
function T(e, t) {
  let s = ht.get(e);
  return s || (s = t(), s.userData.shared = !0, ht.set(e, s)), s;
}
function c(e, t, s = [0, 0, 0], o, n) {
  const a = new r.Mesh(e, t);
  return a.position.set(s[0], s[1], s[2]), o && a.rotation.set(o[0], o[1], o[2]), n !== void 0 && (typeof n == "number" ? a.scale.setScalar(n) : a.scale.set(n[0], n[1], n[2])), a;
}
const Vt = new r.Vector3(0, 1, 0);
function z(e, t, s, o, n = o, a = 10) {
  const i = new r.Vector3(...t), l = new r.Vector3(...s).clone().sub(i), u = Math.max(1e-4, l.length()), h = new r.Mesh(new I(n, o, u, a), e);
  return h.position.copy(i).addScaledVector(l, 0.5), h.quaternion.setFromUnitVectors(Vt, l.normalize()), h;
}
function q(e, t, s, o, n = o) {
  return [z(e, t, s, o, n), c(new m(o, 12, 8), e, t), c(new m(n, 12, 8), e, s)];
}
function Y(e, t = 22, s = 0, o = Math.PI * 2) {
  const n = new r.LatheGeometry(e.map(([a, i]) => new r.Vector2(Math.max(1e-4, a), i)), t, s, o);
  return n.computeVertexNormals(), n;
}
function Me(e, t = 7, s = 0.025, o = 28) {
  const n = Y(e, o), a = n.attributes.position, i = e[0][1], d = e[e.length - 1][1];
  for (let l = 0; l < a.count; l++) {
    const u = a.getX(l), h = a.getY(l), M = a.getZ(l), w = Math.atan2(M, u), f = 1 - (h - i) / Math.max(1e-4, d - i), p = 1 + Math.sin(w * t) * s * f * f / Math.max(0.05, Math.hypot(u, M));
    a.setX(l, u * p), a.setZ(l, M * p);
  }
  return n.computeVertexNormals(), n;
}
function J0(e, t, s, o = t * 1.6, n = 0) {
  const a = t / 2, i = new r.Shape();
  i.moveTo(-a, 0), i.lineTo(a, 0), i.quadraticCurveTo(a + n, (e - o) * 0.5, a, e - o), i.lineTo(n * 0.5, e), i.lineTo(-a, e - o * 0.6), i.quadraticCurveTo(-a + n, (e - o) * 0.5, -a, 0);
  const d = Math.min(s * 0.45, a * 0.6), l = new r.ExtrudeGeometry(i, { depth: Math.max(1e-3, s - d * 2), bevelEnabled: !0, bevelThickness: d, bevelSize: d * 0.8, bevelSegments: 1, curveSegments: 6 });
  return l.translate(0, 0, -(s - d * 2) / 2), l;
}
function k0(e, t, s = t * 0.4) {
  const o = new r.ExtrudeGeometry(e, { depth: Math.max(1e-3, t - s * 2), bevelEnabled: !0, bevelThickness: s, bevelSize: s, bevelSegments: 2, curveSegments: 10 });
  return o.translate(0, 0, -(t - s * 2) / 2), o;
}
function de(e, t, s) {
  const o = new r.Shape(), n = -e / 2, a = -t / 2;
  return o.moveTo(n + s, a), o.lineTo(n + e - s, a), o.quadraticCurveTo(n + e, a, n + e, a + s), o.lineTo(n + e, a + t - s), o.quadraticCurveTo(n + e, a + t, n + e - s, a + t), o.lineTo(n + s, a + t), o.quadraticCurveTo(n, a + t, n, a + t - s), o.lineTo(n, a + s), o.quadraticCurveTo(n, a, n + s, a), o;
}
function wt(e, t, s) {
  const o = new r.Shape(), n = t * 4;
  for (let i = 0; i <= n; i++) {
    const d = i / n * Math.PI * 2, l = i % 4 < 2 ? e : e * 0.8;
    i === 0 ? o.moveTo(Math.cos(d) * l, Math.sin(d) * l) : o.lineTo(Math.cos(d) * l, Math.sin(d) * l);
  }
  const a = new r.Path();
  return a.absarc(0, 0, e * 0.3, 0, Math.PI * 2, !0), o.holes.push(a), k0(o, s, s * 0.2);
}
function Fe(e, t, s = 3, o = 0.012) {
  const n = new r.Shape();
  n.moveTo(0, 0), n.quadraticCurveTo(e * 0.45, t * 0.95, e, t * 0.55);
  for (let a = 0; a < s; a++) {
    const i = e * (1 - a / s), d = e * (1 - (a + 1) / s), l = t * (0.55 - 0.65 * ((a + 1) / s));
    n.quadraticCurveTo((i + d) / 2, l * 0.2 + t * 0.05, d, Math.max(-t * 0.1, l));
  }
  return n.lineTo(0, 0), k0(n, o, o * 0.3);
}
function Ae(e, t, s, o = 0.022, n = 6e-3) {
  const a = new r.Vector3(...t), d = new r.Vector3(...s).clone().sub(a), l = d.length(), u = o * 1.5, h = Math.max(1, Math.round(l / u)), M = new S(o, n, 5, 10), w = new r.Quaternion().setFromUnitVectors(new r.Vector3(1, 0, 0), d.clone().normalize()), f = [];
  for (let p = 0; p < h; p++) {
    const y = new r.Mesh(M, e);
    y.position.copy(a).addScaledVector(d, (p + 0.5) / h), y.quaternion.copy(w), y.rotateX(p % 2 ? Math.PI / 2 : 0), y.scale.set(1.35, 1, 1), f.push(y);
  }
  return f;
}
const ut = /* @__PURE__ */ new Map();
function Ut(e) {
  if (typeof document > "u") return null;
  const t = 256, s = document.createElement("canvas");
  s.width = s.height = t;
  const o = s.getContext("2d");
  if (!o) return null;
  const n = t / 2, a = t * 0.4;
  o.strokeStyle = "#fff", o.fillStyle = "#fff", o.lineCap = "round", o.shadowColor = "rgba(255,255,255,0.9)", o.shadowBlur = 7;
  const i = (w, f, p, y, v = 1) => {
    o.globalAlpha = v, o.lineWidth = f, o.beginPath(), o.arc(n, n, w, p, y), o.stroke();
  }, d = (w, f, p, y, v = 1) => {
    o.globalAlpha = v, o.lineWidth = y, o.beginPath(), o.moveTo(n + Math.cos(p) * w, n + Math.sin(p) * w), o.lineTo(n + Math.cos(p) * f, n + Math.sin(p) * f), o.stroke();
  }, l = (w, f, p) => {
    o.globalAlpha = 1;
    const y = n + Math.cos(f) * w, v = n + Math.sin(f) * w;
    o.beginPath(), o.moveTo(y + Math.cos(f) * p, v + Math.sin(f) * p), o.lineTo(y + Math.cos(f + Math.PI / 2) * p * 0.6, v + Math.sin(f + Math.PI / 2) * p * 0.6), o.lineTo(y - Math.cos(f) * p, v - Math.sin(f) * p), o.lineTo(y - Math.cos(f + Math.PI / 2) * p * 0.6, v - Math.sin(f + Math.PI / 2) * p * 0.6), o.closePath(), o.fill();
  };
  o.shadowBlur = 0;
  const u = o.createRadialGradient(n, n, 0, n, n, a);
  u.addColorStop(0, "rgba(255,255,255,0.0)"), u.addColorStop(0.7, "rgba(255,255,255,0.05)"), u.addColorStop(1, "rgba(255,255,255,0.16)"), o.fillStyle = u, o.beginPath(), o.arc(n, n, a, 0, Math.PI * 2), o.fill(), o.fillStyle = "#fff", o.shadowBlur = 7;
  const h = Math.PI * 2;
  if (e === "glow") {
    o.clearRect(0, 0, t, t), o.shadowBlur = 0;
    const w = o.createRadialGradient(n, n, 0, n, n, t / 2);
    w.addColorStop(0, "rgba(255,255,255,0.95)"), w.addColorStop(0.25, "rgba(255,255,255,0.55)"), w.addColorStop(0.6, "rgba(255,255,255,0.14)"), w.addColorStop(1, "rgba(255,255,255,0)"), o.fillStyle = w, o.fillRect(0, 0, t, t);
  } else if (e === "rune") {
    i(a, 3, 0, h), i(a * 0.9, 1.6, 0, h, 0.75), i(a * 0.62, 2, 0, h, 0.85);
    const w = 14;
    for (let f = 0; f < w; f++) {
      const p = f / w * h, y = a * 0.76, v = n + Math.cos(p) * y, k = n + Math.sin(p) * y, _ = (f * 7 + 3) % 5;
      o.save(), o.translate(v, k), o.rotate(p + Math.PI / 2), o.globalAlpha = 0.95, o.lineWidth = 2, o.beginPath(), o.moveTo(0, -7), o.lineTo(0, 7), _ === 0 && (o.moveTo(0, -7), o.lineTo(5, -2)), _ === 1 && (o.moveTo(0, -3), o.lineTo(-5, -7), o.moveTo(0, 1), o.lineTo(5, -3)), _ === 2 && (o.moveTo(-5, -4), o.lineTo(5, 4)), _ === 3 && (o.moveTo(0, -7), o.lineTo(5, -3), o.lineTo(0, 1)), _ === 4 && (o.moveTo(-5, 0), o.lineTo(0, -5), o.lineTo(5, 0)), o.stroke(), o.restore();
    }
    o.globalAlpha = 0.7, o.lineWidth = 1.6, o.beginPath();
    for (let f = 0; f <= 7; f++) {
      const p = f * 3 % 7 / 7 * h - Math.PI / 2, y = n + Math.cos(p) * a * 0.6, v = n + Math.sin(p) * a * 0.6;
      f === 0 ? o.moveTo(y, v) : o.lineTo(y, v);
    }
    o.stroke();
    for (let f = 0; f < 4; f++) l(a + 9, f / 4 * h + Math.PI / 4, 6);
  } else if (e === "status")
    for (let w = 0; w < 3; w++) i(a, 4, w / 3 * h + 0.22, (w + 1) / 3 * h - 0.22);
  else if (e === "ally") {
    i(a, 3.5, 0, h), i(a * 0.84, 1.5, 0, h, 0.45);
    for (let w = 0; w < 4; w++) d(a + 3, a + 13, w / 4 * h + Math.PI / 4, 3);
  } else if (e === "elite") {
    i(a, 3, 0, h), i(a * 0.86, 1.5, 0, h, 0.6);
    for (let w = 0; w < 8; w++) d(a * 0.86, a, w / 8 * h, 2, 0.8);
    for (let w = 0; w < 4; w++) l(a + 8, w / 4 * h, 7);
  } else if (e === "boss") {
    i(a, 3.5, 0, h), i(a * 0.82, 2, 0, h, 0.7);
    for (let w = 0; w < 24; w++) d(a * 0.84, a * (w % 3 === 0 ? 0.98 : 0.92), w / 24 * h, w % 3 === 0 ? 2.5 : 1.5, 0.85);
  } else if (e === "upgrade")
    for (let w = 0; w < 18; w++) i(a, 3, w / 18 * h, w / 18 * h + 0.18, 0.9);
  else
    for (let w = 0; w < 4; w++) {
      const f = w / 4 * h + Math.PI / 4;
      i(a, 4, f - 0.32, f + 0.32);
    }
  const M = new r.CanvasTexture(s);
  return M.colorSpace = r.SRGBColorSpace, M.anisotropy = 4, M;
}
function kt(e) {
  let t = ut.get(e) ?? null;
  if (!t) {
    try {
      t = Ut(e);
    } catch {
      t = null;
    }
    t && ut.set(e, t);
  }
  return t;
}
function $o() {
  return kt("glow");
}
function Pe(e, t, s, o = 0.8) {
  const n = kt(e), a = t instanceof r.Color ? t.clone() : new r.Color(t);
  if (!n)
    return new r.Mesh(
      new r.RingGeometry(s * 0.9, s, 24),
      new r.MeshBasicMaterial({ color: a, side: r.DoubleSide, transparent: !0, opacity: o, depthWrite: !1 })
    );
  const i = s / 0.4 * 1, d = new r.MeshBasicMaterial({
    color: a,
    map: n,
    side: r.DoubleSide,
    transparent: !0,
    opacity: o,
    depthWrite: !1,
    polygonOffset: !0,
    polygonOffsetFactor: -1
  });
  return new r.Mesh(new r.PlaneGeometry(i, i), d);
}
const Mt = /* @__PURE__ */ new Map();
function qt(e) {
  if (typeof document > "u") return null;
  const t = 128, s = document.createElement("canvas");
  s.width = s.height = t;
  const o = s.getContext("2d");
  if (!o) return null;
  o.strokeStyle = "#fff", o.fillStyle = "#fff", o.lineCap = "square";
  const n = 10;
  if (e === "danger") {
    o.save(), o.beginPath(), o.rect(n, n, t - 2 * n, t - 2 * n), o.clip(), o.globalAlpha = 0.28, o.lineWidth = 3;
    for (let d = -t; d < t * 2; d += 16)
      o.beginPath(), o.moveTo(d, 0), o.lineTo(d - t, t), o.stroke();
    o.restore(), o.globalAlpha = 0.55, o.lineWidth = 2, o.strokeRect(n, n, t - 2 * n, t - 2 * n), o.globalAlpha = 1, o.lineWidth = 5;
    const i = 20;
    for (const [d, l, u, h] of [[n, n, 1, 1], [t - n, n, -1, 1], [n, t - n, 1, -1], [t - n, t - n, -1, -1]])
      o.beginPath(), o.moveTo(d + u * i, l), o.lineTo(d, l), o.lineTo(d, l + h * i), o.stroke();
  } else if (e === "hover") {
    o.lineWidth = 4;
    const i = 22;
    for (const [d, l, u, h] of [[n, n, 1, 1], [t - n, n, -1, 1], [n, t - n, 1, -1], [t - n, t - n, -1, -1]])
      o.beginPath(), o.moveTo(d + u * i, l), o.lineTo(d, l), o.lineTo(d, l + h * i), o.stroke();
  } else if (e === "aoe")
    o.globalAlpha = 0.14, o.fillRect(n, n, t - 2 * n, t - 2 * n), o.globalAlpha = 0.85, o.lineWidth = 3, o.setLineDash([10, 8]), o.strokeRect(n, n, t - 2 * n, t - 2 * n);
  else if (e === "hazard_cracked") {
    const i = t / 2;
    o.globalAlpha = 0.22, o.fillRect(n, n, t - 2 * n, t - 2 * n), o.globalAlpha = 0.92, o.lineWidth = 3, o.strokeRect(n, n, t - 2 * n, t - 2 * n), o.lineCap = "round";
    const d = 6;
    for (let l = 0; l < d; l++) {
      const u = l / d * Math.PI * 2 + 0.28, h = t * 0.2, M = t * 0.39;
      o.lineWidth = 2.6, o.beginPath(), o.moveTo(i, i), o.lineTo(i + Math.cos(u + 0.14) * h, i + Math.sin(u + 0.14) * h), o.lineTo(i + Math.cos(u - 0.08) * M, i + Math.sin(u - 0.08) * M), o.stroke();
    }
  } else if (e === "hazard_rune") {
    const i = t / 2, d = t * 0.34;
    o.globalAlpha = 0.92, o.lineWidth = 3, o.beginPath(), o.arc(i, i, d, 0, Math.PI * 2), o.stroke(), o.globalAlpha = 0.65, o.lineWidth = 1.8, o.beginPath(), o.arc(i, i, d * 0.68, 0, Math.PI * 2), o.stroke(), o.globalAlpha = 0.95, o.lineWidth = 2.5;
    for (let l = 0; l < 4; l++) {
      const u = l / 4 * Math.PI * 2, h = i + Math.cos(u) * d, M = i + Math.sin(u) * d;
      o.beginPath(), o.moveTo(h + Math.cos(u) * 9, M + Math.sin(u) * 9), o.lineTo(h + Math.cos(u + 2.4) * 7, M + Math.sin(u + 2.4) * 7), o.moveTo(h + Math.cos(u) * 9, M + Math.sin(u) * 9), o.lineTo(h + Math.cos(u - 2.4) * 7, M + Math.sin(u - 2.4) * 7), o.stroke();
    }
  } else
    o.globalAlpha = 1, o.beginPath(), o.moveTo(t / 2, t / 2 - 14), o.lineTo(t / 2 + 10, t / 2), o.lineTo(t / 2, t / 2 + 14), o.lineTo(t / 2 - 10, t / 2), o.closePath(), o.fill();
  const a = new r.CanvasTexture(s);
  return a.colorSpace = r.SRGBColorSpace, a.anisotropy = 4, a;
}
function Ko(e, t, s = 1, o = 0.7) {
  let n = Mt.get(e) ?? null;
  if (!n) {
    try {
      n = qt(e);
    } catch {
      n = null;
    }
    n && Mt.set(e, n);
  }
  const a = new r.MeshBasicMaterial({
    color: new r.Color(t),
    map: n ?? void 0,
    side: r.DoubleSide,
    transparent: !0,
    opacity: n ? o : o * 0.4,
    depthWrite: !1,
    polygonOffset: !0,
    polygonOffsetFactor: -1
  });
  return new r.Mesh(new r.PlaneGeometry(s, s), a);
}
let Ce;
function Nt() {
  if (typeof document > "u") return null;
  const e = 128, t = document.createElement("canvas");
  t.width = t.height = e;
  const s = t.getContext("2d");
  if (!s) return null;
  s.fillStyle = "#fff", s.shadowColor = "rgba(255, 255, 255, 0.7)", s.shadowBlur = 5;
  const o = (a, i, d) => {
    s.save(), s.translate(a, i), s.rotate(d), s.beginPath(), s.moveTo(0, -21), s.bezierCurveTo(10, -21, 12, -10, 10, -1), s.bezierCurveTo(8, 3, 5, 4, 0, 4), s.bezierCurveTo(-5, 4, -8, 3, -10, -1), s.bezierCurveTo(-12, -10, -10, -21, 0, -21), s.closePath(), s.fill(), s.beginPath(), s.moveTo(-7, 9), s.lineTo(7, 9), s.quadraticCurveTo(8, 19, 0, 20), s.quadraticCurveTo(-8, 19, -7, 9), s.closePath(), s.fill(), s.restore();
  };
  o(e * 0.36, e * 0.42, -0.1), o(e * 0.64, e * 0.58, 0.1);
  const n = new r.CanvasTexture(t);
  return n.colorSpace = r.SRGBColorSpace, n.anisotropy = 4, n;
}
function Jo(e, t = 0.6, s = 0, o = !1) {
  if (Ce === void 0)
    try {
      Ce = Nt();
    } catch {
      Ce = null;
    }
  const n = e instanceof r.Color ? e.clone() : new r.Color(e), a = new r.MeshBasicMaterial({
    color: n,
    map: Ce ?? void 0,
    side: r.DoubleSide,
    transparent: !0,
    opacity: Ce ? t : t * 0.45,
    depthWrite: !1,
    polygonOffset: !0,
    polygonOffsetFactor: -1
  }), i = new r.Mesh(new r.PlaneGeometry(0.62, 0.62), a);
  return i.rotation.order = "YXZ", i.rotation.x = -Math.PI / 2, i.rotation.y = s, o && (i.scale.x = -1), i;
}
function Yt(e) {
  let t = e >>> 0 || 1;
  return () => {
    t |= 0, t = t + 1831565813 | 0;
    let s = Math.imul(t ^ t >>> 15, 1 | t);
    return s = s + Math.imul(s ^ s >>> 7, 61 | s) ^ s, ((s ^ s >>> 14) >>> 0) / 4294967296;
  };
}
const le = /* @__PURE__ */ new Map();
function ye(e, t, s, o, n) {
  const a = new Uint8Array(e * e * 4), i = new Uint8Array(e * e * 4), d = (u, h) => {
    const M = (u % e + e) % e, w = (h % e + e) % e;
    return t[w * e + M];
  };
  for (let u = 0; u < e; u++)
    for (let h = 0; h < e; h++) {
      const M = d(h - 1, u), w = d(h + 1, u), f = d(h, u - 1), p = d(h, u + 1), y = (M - w) * n, v = (f - p) * n, k = 1, _ = Math.hypot(y, v, k) || 1, x = (u * e + h) * 4;
      a[x] = Math.round((y / _ * 0.5 + 0.5) * 255), a[x + 1] = Math.round((v / _ * 0.5 + 0.5) * 255), a[x + 2] = Math.round((k / _ * 0.5 + 0.5) * 255), a[x + 3] = 255;
      const A = d(h, u), P = Math.max(0.08, Math.min(1, s + (0.5 - A) * o)), B = Math.round(P * 255);
      i[x] = i[x + 1] = i[x + 2] = B, i[x + 3] = 255;
    }
  const l = (u) => {
    const h = new r.DataTexture(u, e, e, r.RGBAFormat);
    return h.wrapS = h.wrapT = r.RepeatWrapping, h.magFilter = r.LinearFilter, h.minFilter = r.LinearMipmapLinearFilter, h.generateMipmaps = !0, h.needsUpdate = !0, h;
  };
  return {
    normal: l(a),
    roughness: l(i)
  };
}
function Xt(e) {
  const t = le.get(e);
  if (t) return t;
  const s = 128, o = new Float32Array(s * s), n = Yt(
    e === "metal" ? 101 : e === "wood" ? 202 : e === "leather" ? 303 : e === "stone" ? 404 : e === "bone" ? 505 : 606
  );
  if (e === "metal") {
    for (let d = 0; d < s; d++) {
      const l = (n() - 0.5) * 0.08;
      for (let u = 0; u < s; u++) {
        const h = u / s * Math.PI * 2, M = d / s * Math.PI * 2, w = Math.sin(h * 4 + Math.cos(M * 3)) * Math.cos(M * 5 + Math.sin(h * 2)) * 0.14;
        o[d * s + u] = 0.55 + w + l + (n() - 0.5) * 0.05;
      }
    }
    for (let d = 0; d < 28; d++) {
      let l = n() * s, u = n() * s;
      const h = (n() - 0.5) * 1.4, M = 8 + n() * 24;
      for (let w = 0; w < M; w++) {
        const f = (Math.floor(l) % s + s) % s, p = (Math.floor(u) % s + s) % s;
        o[p * s + f] -= 0.25, l += Math.cos(h), u += Math.sin(h);
      }
    }
    const i = ye(s, o, 0.42, 0.34, 1.8);
    return le.set(e, i), i;
  }
  if (e === "wood") {
    const i = new Float32Array(s);
    for (let l = 0; l < s; l++) i[l] = n();
    for (let l = 0; l < s; l++)
      for (let u = 0; u < s; u++) {
        const h = u / s, M = l / s, w = Math.sin(h * Math.PI * 4) * 0.025 + Math.cos(h * Math.PI * 2 + M * 6) * 0.015, f = (Math.floor((M + w) * s) % s + s) % s, p = Math.pow(Math.abs(Math.sin((M + w) * 16 * Math.PI + i[f] * 2)), 8);
        o[l * s + u] = 0.65 - p * 0.35 + (i[f] - 0.5) * 0.14 + (n() - 0.5) * 0.04;
      }
    const d = ye(s, o, 0.82, 0.24, 2.2);
    return le.set(e, d), d;
  }
  if (e === "leather") {
    for (let d = 0; d < s; d++)
      for (let l = 0; l < s; l++) {
        const u = l / s * Math.PI * 2, h = d / s * Math.PI * 2, M = Math.sin(u * 11 + Math.sin(h * 7)) * Math.cos(h * 11 + Math.cos(u * 5)) * 0.18, w = Math.abs(Math.sin(u * 3 + h * 2)) < 0.08 ? -0.18 : 0;
        o[d * s + l] = 0.55 + M + w + (n() - 0.5) * 0.08;
      }
    const i = ye(s, o, 0.78, 0.26, 2);
    return le.set(e, i), i;
  }
  if (e === "bone") {
    for (let d = 0; d < s; d++)
      for (let l = 0; l < s; l++) {
        const u = l / s * Math.PI * 2, h = d / s * Math.PI * 2, M = Math.sin(u * 14) * 0.08 + Math.cos(h * 4) * 0.06, w = n() < 0.03 ? -0.25 : 0;
        o[d * s + l] = 0.6 + M + w + (n() - 0.5) * 0.06;
      }
    const i = ye(s, o, 0.64, 0.28, 1.5);
    return le.set(e, i), i;
  }
  if (e === "cloth") {
    for (let d = 0; d < s; d++)
      for (let l = 0; l < s; l++) {
        const u = Math.sin(l / s * Math.PI * 32) * 0.12, h = Math.sin(d / s * Math.PI * 32) * 0.12;
        o[d * s + l] = 0.55 + u + h + (n() - 0.5) * 0.05;
      }
    const i = ye(s, o, 0.88, 0.16, 1.4);
    return le.set(e, i), i;
  }
  for (let i = 0; i < s; i++)
    for (let d = 0; d < s; d++) {
      const l = d / s * Math.PI * 2, u = i / s * Math.PI * 2, h = Math.sin(l * 5 + Math.cos(u * 4) * 1.5) * Math.cos(u * 6 + Math.sin(l * 3) * 1.5) * 0.22, M = (n() - 0.5) * 0.16;
      o[i * s + d] = 0.55 + h + M;
    }
  const a = ye(s, o, 0.88, 0.22, 2.4);
  return le.set(e, a), a;
}
function l0(e, t, s, o = {}) {
  return T(`pbr_${e}`, () => {
    const n = Xt(t), a = o.normalScale ?? (t === "metal" ? 0.35 : t === "cloth" ? 0.3 : 0.55);
    return new r.MeshStandardMaterial({
      color: s,
      normalMap: n.normal,
      normalScale: new r.Vector2(a, a),
      roughnessMap: n.roughness,
      roughness: o.roughness ?? (t === "metal" ? 0.85 : 1),
      metalness: o.metalness ?? (t === "metal" ? 0.78 : 0.04),
      ...o.emissive !== void 0 ? { emissive: o.emissive, emissiveIntensity: o.emissiveIntensity ?? 0.5 } : {}
    });
  });
}
function Tt(e) {
  const t = e.toLowerCase();
  return t.includes("staff") || t.includes("rod") ? "staff" : t.includes("bow") ? "bow" : t.includes("dagger") || t.includes("dirk") || t.includes("sai") || t.includes("shiv") ? "dagger" : t.includes("rapier") || t.includes("foil") || t.includes("sabre") ? "rapier" : t.includes("greatsword") || t.includes("claymore") ? "greatsword" : t.includes("axe") || t.includes("halberd") || t.includes("cleaver") ? "axe" : t.includes("hammer") || t.includes("maul") ? "hammer" : t.includes("mace") || t.includes("flail") || t.includes("cudgel") || t.includes("morningstar") ? "mace" : t.includes("glaive") ? "glaive" : t.includes("spear") || t.includes("lance") || t.includes("pike") ? "spear" : "sword";
}
function jt(e, t, s, o = !1) {
  const n = new r.Shape();
  return o ? (n.moveTo(-e * 0.5, -t * 0.45), n.quadraticCurveTo(-e * 0.18, -t * 0.14, 0, -t * 0.16), n.quadraticCurveTo(e * 0.18, -t * 0.14, e * 0.5, -t * 0.45), n.quadraticCurveTo(e * 0.62, 0, e * 0.5, t * 0.45), n.quadraticCurveTo(e * 0.18, t * 0.14, 0, t * 0.16), n.quadraticCurveTo(-e * 0.18, t * 0.14, -e * 0.5, t * 0.45), n.quadraticCurveTo(-e * 0.62, 0, -e * 0.5, -t * 0.45)) : (n.moveTo(-e * 0.12, -t * 0.22), n.lineTo(e * 0.1, -t * 0.18), n.quadraticCurveTo(e * 0.35, -t * 0.25, e * 0.62, -t * 0.5), n.quadraticCurveTo(e * 0.78, 0, e * 0.62, t * 0.5), n.quadraticCurveTo(e * 0.35, t * 0.25, e * 0.1, t * 0.18), n.lineTo(-e * 0.12, t * 0.22), n.lineTo(-e * 0.24, 0.06), n.lineTo(-e * 0.24, -0.06), n.closePath()), k0(n, s, s * 0.38);
}
function Zt(e, t, s) {
  const o = new r.Shape();
  return o.moveTo(-t * 0.35, 0), o.lineTo(t * 0.35, 0), o.quadraticCurveTo(t * 0.65, e * 0.55, t * 0.22, e * 0.88), o.lineTo(0, e), o.quadraticCurveTo(-t * 0.28, e * 0.65, -t * 0.35, 0), k0(o, s, s * 0.38);
}
function De(e) {
  const t = new r.Group(), s = Tt(e.templateId), o = e.level ?? 0, n = e.isArtifact ?? e.templateId.startsWith("artifact_"), a = o >= 2 || n, i = o >= 1 || n, d = e.tintHex !== void 0 && o === 0 && !n ? l0(`wp_tint_${e.tintHex}`, "metal", e.tintHex, { metalness: 0.72, roughness: 0.38 }) : l0("wp_steel", "metal", 11845321, { metalness: 0.82, roughness: 0.32 }), l = l0("wp_dark_steel", "metal", 5397350, { metalness: 0.76, roughness: 0.44 }), u = l0("wp_ash_wood", "wood", 6044706, { metalness: 0.02, roughness: 0.84 }), h = l0("wp_leather_grip", "leather", 3875606, { metalness: 0.04, roughness: 0.86 }), M = a ? l0("wp_gold_trim", "metal", 14067266, { metalness: 0.86, roughness: 0.26 }) : l0("wp_bronze_trim", "metal", 10187320, { metalness: 0.76, roughness: 0.38 }), w = n ? T("wp_gem_artifact", () => new r.MeshStandardMaterial({ color: 16096779, emissive: 14251782, emissiveIntensity: 0.85, roughness: 0.18, metalness: 0.3 })) : T("wp_gem_rare", () => new r.MeshStandardMaterial({ color: 3718648, emissive: 165063, emissiveIntensity: 0.6, roughness: 0.2, metalness: 0.3 })), f = (p = 0.13, y = 0.021, v = -0.02) => {
    const k = c(new I(y, y * 1.06, p, 10), h, [0, v, 0]), _ = v - p / 2 - 0.022, x = c(
      a ? new r.OctahedronGeometry(y * 1.65, 0) : new m(y * 1.45, 10, 8),
      M,
      [0, _, 0],
      void 0,
      [1, 0.85, 0.95]
    );
    if (t.add(k, x), i)
      for (const A of [-p * 0.25, p * 0.25])
        t.add(c(new S(y * 1.08, 5e-3, 6, 12), M, [0, v + A, 0], [Math.PI / 2, 0, 0]));
  };
  if (e.templateId === "studded_gloves") {
    t.name = "studded_gloves", t.add(c(new g(0.16, 0.2, 0.1), h, [0, 0.08, 0])), t.add(c(new g(0.18, 0.065, 0.11), l, [0, -0.015, 0]));
    for (let p = 0; p < 4; p++)
      t.add(c(new m(0.03, 8, 6), h, [-0.06 + p * 0.04, 0.19, 0])), t.add(c(new m(0.012, 8, 6), d, [-0.06 + p * 0.04, 0.13, 0.055]));
    t.add(c(new m(0.045, 8, 6), h, [0.105, 0.07, 0]));
  } else if (s === "staff") {
    const p = c(new I(0.022, 0.028, 0.92, 10), u, [0, 0.06, 0]), y = c(new I(0.028, 0.028, 0.18, 10), h, [0, 0, 0]), v = c(new I(0.036, 0.026, 0.1, 10), M, [0, 0.48, 0]), k = c(new b(0.026, 0.07, 8), l, [0, -0.43, 0], [Math.PI, 0, 0]);
    for (const A of [-1, 1]) {
      const P = c(new g(0.016, 0.13, 0.018), M, [A * 0.052, 0.56, 0], [0, 0, A * 0.25]);
      t.add(P);
    }
    const _ = c(new r.OctahedronGeometry(0.078, a ? 1 : 0), n ? w : T("wp_staff_orb", () => new r.MeshStandardMaterial({ color: 6333946, emissive: 2450411, emissiveIntensity: 0.7, roughness: 0.22 })), [0, 0.6, 0]), x = new r.Object3D();
    x.name = "projectileTip", x.position.set(0, 0.64, 0), t.add(p, y, v, k, _, x), a && t.add(c(new S(0.11, 0.011, 6, 16), M, [0, 0.6, 0], [0.65, 0.3, 0]));
  } else if (s === "dagger") {
    f(0.1, 0.018, -0.02);
    const p = c(new g(0.11, 0.022, 0.036), M, [0, 0.036, 0]), y = c(J0(0.28, 0.048, 0.015, 0.095, a ? 0.014 : 0), d, [0, 0.046, 0]);
    t.add(p, y), i && t.add(c(new g(0.014, 0.12, 0.018), l, [0, 0.14, 0]));
  } else if (s === "rapier") {
    f(0.12, 0.018, -0.02);
    const p = c(new S(0.055, 0.011, 6, 14, Math.PI * 1.4), M, [0, 0.04, 0.015], [0, Math.PI / 2, -0.4]), y = c(new g(0.16, 0.018, 0.024), M, [0, 0.042, 0]), v = c(J0(0.56, 0.032, 0.012, 0.12), d, [0, 0.05, 0]);
    t.add(p, y, v);
  } else if (s === "greatsword" || s === "sword") {
    const p = s === "greatsword";
    f(p ? 0.17 : 0.12, p ? 0.022 : 0.019, p ? -0.04 : -0.02);
    const y = p ? 0.055 : 0.045, v = p ? 0.24 : 0.18, k = c(new g(v, 0.03, 0.044), M, [0, y, 0]);
    for (const B of [-1, 1])
      t.add(c(new b(0.018, 0.045, 6), M, [B * (v * 0.5 + 0.012), y + 0.01, 0], [0, 0, -B * 1.2]));
    const _ = p ? 0.72 : 0.5, x = p ? 0.095 : 0.068, A = c(J0(_, x, p ? 0.022 : 0.018, x * 1.7), d, [0, y + 0.01, 0]), P = c(new g(x * 0.24, _ * 0.62, p ? 0.025 : 0.02), l, [0, y + _ * 0.34, 0]);
    t.add(k, A, P), a && t.add(c(new r.OctahedronGeometry(0.024, 0), w, [0, y, 0.022]));
  } else if (s === "axe") {
    const p = c(new I(0.022, 0.025, 0.62, 10), u, [0, 0.14, 0]), y = c(new I(0.027, 0.027, 0.16, 10), h, [0, -0.02, 0]), v = c(new I(0.034, 0.032, 0.07, 10), M, [0, 0.39, 0]), k = c(jt(0.22, 0.21, 0.032, a), d, [0.02, 0.39, 0]), _ = c(new b(0.022, 0.08, 6), l, [0, 0.48, 0]);
    t.add(p, y, v, k, _), i && t.add(c(new b(0.025, 0.06, 8), M, [0, -0.19, 0], [Math.PI, 0, 0]));
  } else if (s === "hammer") {
    const p = c(new I(0.023, 0.026, 0.64, 10), u, [0, 0.15, 0]), y = c(new I(0.028, 0.028, 0.16, 10), h, [0, -0.02, 0]), v = c(new I(0.036, 0.034, 0.09, 10), M, [0, 0.4, 0]), k = c(new g(0.21, 0.11, 0.11), l, [0, 0.41, 0]), _ = c(new g(0.04, 0.125, 0.125), d, [0.1, 0.41, 0]), x = c(new b(0.032, 0.11, 6), d, [-0.14, 0.41, 0], [0, 0, Math.PI / 2]);
    t.add(p, y, v, k, _, x), a && t.add(c(new b(0.026, 0.075, 6), M, [0, 0.5, 0]));
  } else if (s === "mace") {
    const p = c(new I(0.022, 0.024, 0.54, 10), u, [0, 0.12, 0]), y = c(new I(0.027, 0.027, 0.15, 10), h, [0, -0.02, 0]), v = c(new m(0.032, 10, 8), M, [0, -0.15, 0]), k = c(new I(0.04, 0.032, 0.13, 10), l, [0, 0.36, 0]);
    t.add(p, y, v, k);
    const _ = a ? 6 : 4;
    for (let x = 0; x < _; x++) {
      const A = x / _ * Math.PI * 2, P = c(new g(0.014, 0.135, 0.055), d, [Math.sin(A) * 0.042, 0.36, Math.cos(A) * 0.042], [0, A, 0]);
      t.add(P);
    }
    t.add(c(new b(0.026, 0.07, 6), M, [0, 0.45, 0]));
  } else if (s === "spear" || s === "glaive") {
    const p = c(new I(0.02, 0.022, 0.94, 10), u, [0, 0.2, 0]), y = c(new I(0.025, 0.025, 0.18, 10), h, [0, 0, 0]), v = c(new I(0.028, 0.023, 0.08, 10), M, [0, 0.65, 0]), k = s === "glaive" ? c(Zt(0.32, 0.085, 0.018), d, [0, 0.68, 0]) : c(J0(0.26, 0.068, 0.02, 0.18), d, [0, 0.68, 0]), _ = c(new b(0.022, 0.06, 6), l, [0, -0.29, 0], [Math.PI, 0, 0]);
    t.add(p, y, v, k, _);
  } else if (s === "bow") {
    const p = [[0, 0.24, -0.11], [0, 0.14, -0.03], [0, 0, 0], [0, -0.14, -0.03], [0, -0.24, -0.11]];
    for (let v = 0; v < 4; v++)
      t.add(z(u, p[v], p[v + 1], v === 0 || v === 3 ? 0.013 : 0.022, 0.022));
    t.add(c(new I(0.026, 0.026, 0.1, 10), h, [0, 0, 0])), t.add(z(T("wp_bowstring", () => new r.MeshStandardMaterial({ color: 15067115, roughness: 0.5 })), p[0], p[4], 4e-3, 4e-3, 5));
    const y = new r.Object3D();
    if (y.name = "projectileTip", y.position.set(0, 0, 0.08), t.add(y), a)
      for (const v of [p[0], p[4]])
        t.add(c(new m(0.018, 8, 6), M, v));
  }
  return e.scale && e.scale !== 1 && t.scale.setScalar(e.scale), t;
}
function $t(e, t) {
  const s = new r.Group(), o = e >= 4 ? l0("armor_gold_trim", "metal", 13936194, { metalness: 0.84, roughness: 0.28 }) : l0("armor_bronze_trim", "metal", 10252856, { metalness: 0.72, roughness: 0.38 }), n = l0("armor_leather_strap", "leather", 4335896, { metalness: 0.04, roughness: 0.86 }), a = c(
    Y([[0.105, 0.04], [0.115, 0.09], [0.145, 0.18], [0.135, 0.27], [0.085, 0.3]], 16),
    t,
    [0, 0, 0],
    void 0,
    [1.1, 1, 0.74]
  ), i = c(new S(0.105, 0.018, 8, 16), o, [0, 0.285, 0], [Math.PI / 2, 0, 0], [1.05, 0.78, 1]), d = c(new S(0.118, 0.016, 8, 16), n, [0, 0.09, 0], [Math.PI / 2, 0, 0], [1.08, 0.76, 1]), l = c(new g(0.045, 0.036, 0.025), o, [0, 0.09, 0.09]);
  s.add(a, i, d, l);
  for (const u of [-1, 1]) {
    const h = c(new m(0.072 + e * 4e-3, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65), t, [u * 0.145, 0.26, 0], [0, 0, -u * 0.25], [1.05, 0.8, 0.95]);
    if (s.add(h), e >= 3) {
      const M = c(new S(0.068, 0.01, 6, 12, Math.PI), o, [u * 0.145, 0.23, 0], [0.4, u * 0.2, -u * 0.25]);
      s.add(M);
    }
  }
  return s;
}
function Kt(e, t) {
  if (!e.startsWith("artifact_")) return null;
  const s = new r.Group(), o = T("legendary_iron", () => new r.MeshStandardMaterial({ color: 4474962, metalness: 0.7, roughness: 0.45 })), n = T("legendary_brass", () => new r.MeshStandardMaterial({ color: 10909745, metalness: 0.75, roughness: 0.35 })), a = T("legendary_dark", () => new r.MeshStandardMaterial({ color: 3156524, roughness: 0.8 })), i = (l, u, h, M, w, f, p = 0) => s.add(c(new g(l, u, h), M, [w, f, p])), d = (l, u, h, M, w, f, p = 0) => s.add(c(new I(l, u, h, 12), M, [w, f, p]));
  switch (e) {
    case "artifact_stormglass":
      s.add(c(Y([[0, 0.025], [0.1, 0.025], [0.13, 0.09], [0.1, 0.19], [0.045, 0.26], [0.045, 0.31]], 16), t)), d(0.055, 0.05, 0.035, o, 0, 0.32), i(0.025, 0.13, 0.015, n, 0, 0.14, 0.11);
      break;
    case "artifact_gloamreaver":
      d(0.14, 0.14, 0.045, a, 0, 0.055), s.add(c(new S(0.12, 0.014, 6, 20), t, [0, 0.08, 0], [Math.PI / 2, 0, 0])), s.add(c(new S(0.065, 0.025, 6, 16, Math.PI * 1.3), t, [0, 0.085, 0], [Math.PI / 2, 0, -0.4]));
      break;
    case "artifact_governor":
      d(0.12, 0.12, 0.055, n, 0, 0.07);
      for (let l = 0; l < 8; l++) {
        const u = l * Math.PI / 4;
        s.add(c(new g(0.05, 0.055, 0.045), n, [Math.cos(u) * 0.13, 0.07, Math.sin(u) * 0.13], [0, -u, 0]));
      }
      d(0.045, 0.045, 0.025, t, 0, 0.11);
      break;
    case "artifact_prism":
      s.add(c(new r.ConeGeometry(0.17, 0.32, 3), t, [0, 0.18, 0], [0, Math.PI / 6, 0]));
      break;
    case "artifact_emberbox":
      i(0.27, 0.18, 0.2, a, 0, 0.12), i(0.29, 0.045, 0.22, n, 0, 0.23), i(0.055, 0.065, 0.025, t, 0, 0.15, 0.11);
      break;
    case "artifact_brinkdancer":
      i(0.3, 0.035, 0.12, t, 0, 0.055), s.add(c(new g(0.08, 0.035, 0.2), t, [-0.04, 0.065, 0.1], [0, -0.45, 0])), d(0.04, 0.04, 0.025, n, 0, 0.08);
      break;
    case "artifact_emberwake":
      d(0.1, 0.12, 0.05, o, 0, 0.04), d(0.085, 0.1, 0.2, t, 0, 0.16), d(0.11, 0.085, 0.035, o, 0, 0.275), s.add(c(new S(0.075, 0.012, 6, 14, Math.PI), n, [0, 0.29, 0]));
      for (const l of [-0.065, 0.065]) i(0.018, 0.2, 0.018, o, l, 0.16, 0.055);
      break;
    case "artifact_mirrorcloth":
      i(0.25, 0.045, 0.29, t, 0, 0.06), i(0.025, 0.012, 0.23, n, -0.07, 0.09), i(0.025, 0.012, 0.23, n, 0.07, 0.09);
      break;
    case "artifact_ascetic":
      s.add(c(Y([[0, 0.025], [0.07, 0.025], [0.12, 0.06], [0.15, 0.14], [0.13, 0.14], [0.1, 0.08], [0, 0.065]], 16), t));
      break;
    default:
      return null;
  }
  return s.name = `ground:${e}`, s;
}
const Jt = /* @__PURE__ */ new Set(["artifact_chains", "artifact_hourglass", "artifact_chalice", "artifact_horn", "artifact_bell", "artifact_lantern", "artifact_censer", "spirit_bow", "holy_tome", "cloak_of_shadows", "lore_page", "throwing_knife", "fishing_spear", "pickaxe", "throwing_bola", "smoke_bomb", "caltrops", "pack_strap", "awakening_spark", "quest_keepsake"]);
function Qt(e, t) {
  if (!Jt.has(e) && !e.startsWith("seed_") && !e.startsWith("rune_")) return null;
  const s = new r.Group();
  s.name = `ground:${e}`;
  const o = T("special_item_iron", () => new r.MeshStandardMaterial({ color: 4474962, metalness: 0.7, roughness: 0.45 })), n = T("special_item_brass", () => new r.MeshStandardMaterial({ color: 10909745, metalness: 0.75, roughness: 0.35 })), a = T("special_item_dark", () => new r.MeshStandardMaterial({ color: 3156524, roughness: 0.8 })), i = (l, u, h, M, w, f, p = 0) => s.add(c(new g(l, u, h), M, [w, f, p])), d = (l, u, h, M, w, f, p = 0) => s.add(c(new I(l, u, h, 12), M, [w, f, p]));
  if (e.startsWith("seed_"))
    return s.add(c(new m(0.11, 10, 8), t, [0, 0.1, 0], [0, 0, 0.4], [0.7, 1.15, 0.7])), s.add(c(new m(0.045, 8, 6), a, [0.045, 0.2, 0], [0, 0, -0.6], [0.55, 1, 0.35])), s;
  if (e.startsWith("rune_"))
    return s.add(c(new r.DodecahedronGeometry(0.13, 0), t, [0, 0.1, 0], void 0, [1, 0.65, 0.9])), i(0.022, 0.012, 0.12, n, 0, 0.19), i(0.08, 0.012, 0.02, n, 0, 0.19, 0.02), s;
  switch (e) {
    case "pack_strap":
      s.add(c(new S(0.1, 0.025, 6, 16), a, [0, 0.06, 0], [Math.PI / 2, 0, 0], [1.3, 0.75, 1])), i(0.06, 0.025, 0.04, n, 0.12, 0.07);
      break;
    case "awakening_spark":
      s.add(c(new r.OctahedronGeometry(0.12, 0), t, [0, 0.16, 0], void 0, [0.7, 1.5, 0.7]));
      break;
    case "quest_keepsake":
      d(0.11, 0.11, 0.045, n, 0, 0.06), d(0.075, 0.075, 0.012, t, 0, 0.09), s.add(c(new S(0.035, 0.01, 6, 12), n, [0, 0.075, -0.13], [Math.PI / 2, 0, 0]));
      break;
    case "artifact_chains":
      for (let l = 0; l < 4; l++) s.add(c(new S(0.055, 0.012, 6, 12), t, [-0.12 + l * 0.075, 0.075, 0], [l % 2 ? Math.PI / 3 : Math.PI / 2, 0, 0]));
      break;
    case "artifact_hourglass":
      d(0.105, 0.105, 0.025, n, 0, 0.035), d(0.105, 0.105, 0.025, n, 0, 0.29), s.add(c(new r.ConeGeometry(0.085, 0.12, 12), t, [0, 0.105, 0])), s.add(c(new r.ConeGeometry(0.085, 0.12, 12), t, [0, 0.22, 0], [Math.PI, 0, 0]));
      break;
    case "artifact_chalice":
      d(0.085, 0.085, 0.025, n, 0, 0.035), d(0.025, 0.035, 0.1, n, 0, 0.095), s.add(c(Y([[0, 0.14], [0.06, 0.14], [0.1, 0.2], [0.11, 0.27], [0.09, 0.27], [0.07, 0.2], [0, 0.18]], 16), t));
      break;
    case "artifact_horn":
      s.add(c(new r.ConeGeometry(0.11, 0.28, 12, 1, !0), t, [0, 0.13, 0], [0, 0, -0.8])), s.add(c(new S(0.105, 0.012, 6, 16), n, [0.1, 0.23, 0], [0, 0, -0.8]));
      break;
    case "artifact_bell":
      s.add(c(Y([[0, 0.04], [0.13, 0.04], [0.1, 0.09], [0.075, 0.22], [0.035, 0.26], [0, 0.26]], 16), t)), s.add(c(new S(0.035, 0.01, 6, 12), n, [0, 0.28, 0]));
      break;
    case "artifact_lantern":
    case "artifact_censer":
      d(0.1, 0.12, 0.045, o, 0, 0.04), d(0.09, 0.1, 0.16, t, 0, 0.14), d(0.11, 0.08, 0.045, o, 0, 0.24), s.add(c(new S(0.075, 0.012, 6, 14, Math.PI), n, [0, 0.265, 0]));
      for (const l of [-0.065, 0.065]) i(0.018, 0.15, 0.018, o, l, 0.14, 0.06);
      break;
    case "spirit_bow":
      s.add(c(new S(0.16, 0.015, 6, 20, Math.PI), t, [0, 0.1, 0], [Math.PI / 2, 0, 0])), i(0.018, 0.018, 0.31, n, -2e-3, 0.1);
      break;
    case "holy_tome":
      i(0.23, 0.07, 0.29, t, 0, 0.065), i(0.025, 0.015, 0.25, n, -0.08, 0.11), i(0.025, 0.015, 0.14, n, 0.03, 0.11), i(0.1, 0.015, 0.025, n, 0.03, 0.11);
      break;
    case "cloak_of_shadows":
      i(0.27, 0.05, 0.3, t, 0, 0.055), s.add(c(new m(0.09, 10, 8), t, [0, 0.1, -0.09], void 0, [1, 0.5, 0.8]));
      break;
    case "lore_page":
      i(0.22, 0.015, 0.29, t, 0, 0.03);
      for (let l = 0; l < 3; l++) i(0.13 - l * 0.02, 6e-3, 0.01, a, 0, 0.041, -0.07 + l * 0.06);
      break;
    case "throwing_knife":
    case "fishing_spear": {
      const l = e === "fishing_spear";
      s.add(c(new I(0.012, 0.015, l ? 0.4 : 0.13, 8), a, [0, 0.07, 0], [Math.PI / 2, 0, 0])), s.add(c(new r.ConeGeometry(l ? 0.035 : 0.05, l ? 0.12 : 0.2, 4), t, [0, 0.07, l ? -0.24 : -0.13], [-Math.PI / 2, 0, 0]));
      break;
    }
    case "pickaxe":
      s.add(c(new I(0.018, 0.022, 0.42, 8), a, [0, 0.06, 0], [Math.PI / 2, 0, 0]));
      for (const l of [-1, 1]) s.add(c(new r.ConeGeometry(0.045, 0.19, 8), t, [l * 0.095, 0.07, -0.17], [0, 0, -l * Math.PI / 2]));
      break;
    case "throwing_bola":
      for (const l of [-0.12, 0.12]) s.add(c(new m(0.055, 10, 8), t, [l, 0.07, 0]));
      s.add(c(new I(9e-3, 9e-3, 0.24, 6), a, [0, 0.07, 0], [0, 0, Math.PI / 2]));
      break;
    case "smoke_bomb":
      s.add(c(new m(0.11, 12, 8), a, [0, 0.12, 0])), s.add(c(new I(0.012, 0.012, 0.065, 6), n, [0, 0.24, 0], [0, 0, 0.3]));
      break;
    case "caltrops":
      for (const l of [-0.08, 0.08]) s.add(c(new r.ConeGeometry(0.05, 0.15, 4), o, [l, 0.08, 0]));
      break;
  }
  return s;
}
function eo(e, t) {
  const s = new r.Group();
  s.name = `ground:${e}`;
  const o = T("found_brass", () => new r.MeshStandardMaterial({ color: 10909745, metalness: 0.75, roughness: 0.35 })), n = T("found_iron", () => new r.MeshStandardMaterial({ color: 5264734, metalness: 0.7, roughness: 0.45 })), a = T("found_dark", () => new r.MeshStandardMaterial({ color: 2762022, roughness: 0.85 })), i = T("found_clay", () => new r.MeshStandardMaterial({ color: 9198140, roughness: 0.8 })), d = (w, f, p, y, v, k) => s.add(c(new g(w, f, p), y, v, k)), l = (w, f, p, y, v, k) => s.add(c(new I(w, f, p, 14), y, v, k)), u = (w, f, p, y, v) => s.add(c(new S(w, f, 6, 18), p, y, v)), h = [Math.PI / 2, 0, 0], M = (w) => {
    l(0.15, 0.09, 0.1, i, [0, 0.07, 0]), l(0.135, 0.135, 0.015, w, [0, 0.122, 0]);
  };
  switch (e) {
    case "artifact_drain_lantern":
      l(0.12, 0.12, 0.05, o, [0, 0.04, 0]), l(0.085, 0.085, 0.17, t, [0, 0.14, 0]), l(0.05, 0.12, 0.08, o, [0, 0.26, 0]);
      for (let w = 0; w < 4; w++) l(0.011, 0.011, 0.18, o, [Math.cos(w * 1.571 + 0.78) * 0.1, 0.14, Math.sin(w * 1.571 + 0.78) * 0.1]);
      u(0.05, 0.011, n, [0, 0.33, 0]);
      break;
    case "artifact_turnkey_buckler":
      d(0.3, 0.05, 0.34, n, [0, 0.06, 0]), l(0.045, 0.045, 0.03, a, [0, 0.095, -0.03]), d(0.03, 0.03, 0.09, a, [0, 0.095, 0.05]), u(0.06, 9e-3, o, [0.17, 0.08, 0.14], h);
      for (const w of [0.3, 0.9, 1.5]) d(0.02, 0.012, 0.12, o, [0.17 + Math.sin(w) * 0.09, 0.07, 0.14 + Math.cos(w) * 0.09], [0, w, 0]);
      break;
    case "artifact_porcelain_insulator":
    case "artifact_cracked_insulator":
      for (let w = 0; w < 3; w++) l(0.075 - w * 0.012, 0.115 - w * 0.015, 0.06, t, [0, 0.05 + w * 0.075, 0]);
      if (l(0.03, 0.03, 0.06, o, [0, 0.27, 0]), e === "artifact_cracked_insulator") for (let w = 0; w < 4; w++) d(0.012, 0.075, 0.02, a, [w % 2 ? 0.02 : -0.02, 0.05 + w * 0.05, 0.1 - w * 0.012], [0, 0, w % 2 ? 0.6 : -0.6]);
      break;
    case "surveyors_chalk":
      l(0.03, 0.03, 0.24, t, [-0.04, 0.05, 0], [Math.PI / 2, 0, 0.5]), l(0.028, 0.028, 0.17, t, [0.06, 0.05, 0.03], [Math.PI / 2, 0, -0.4]), s.add(c(new r.ConeGeometry(0.04, 0.09, 12), o, [0.13, 0.055, -0.09], [Math.PI, 0, 0]));
      break;
    case "artifact_petition_seal":
      l(0.085, 0.1, 0.04, t, [0, 0.03, 0]), l(0.075, 0.075, 0.03, o, [0, 0.065, 0]), l(0.022, 0.035, 0.13, o, [0, 0.14, 0]), s.add(c(new m(0.045, 12, 8), o, [0, 0.23, 0]));
      break;
    case "coin_misstrike":
      l(0.13, 0.13, 0.025, t, [0, 0.13, 0], [1.2, 0, 0]), u(0.115, 0.01, o, [0, 0.135, 0.012], [1.2 - Math.PI / 2, 0, 0]);
      for (const w of [-0.035, 0.03]) for (let f = -1; f < 2; f++) d(0.018, 0.04, 0.012, o, [w + f * 0.022, 0.145 + w, 0.03]);
      break;
    case "glassroot_shard":
      for (const [w, f, p] of [[0, 0.32, 0.1], [-0.07, 0.21, 0.5], [0.075, 0.18, -0.55]]) s.add(c(new r.ConeGeometry(0.045, f, 6), t, [w, f / 2 + 0.01, 0], [0, 0, p]));
      break;
    case "glassroot_lamp":
      l(0.09, 0.11, 0.05, o, [0, 0.03, 0]);
      for (const [w, f, p] of [[0, 0.27, 0], [-0.045, 0.18, 0.35], [0.045, 0.18, -0.35]]) s.add(c(new r.ConeGeometry(0.04, f, 6), t, [w, 0.05 + f / 2, 0], [0, 0, p]));
      u(0.1, 0.01, o, [0, 0.13, 0], h);
      break;
    case "vigil_candle":
      l(0.12, 0.09, 0.03, o, [0, 0.03, 0]), l(0.05, 0.062, 0.2, t, [0, 0.14, 0]), l(6e-3, 6e-3, 0.04, a, [0, 0.26, 0]);
      break;
    case "wick_cordial":
      l(0.07, 0.085, 0.16, t, [0, 0.09, 0]), l(0.028, 0.05, 0.07, t, [0, 0.2, 0]), l(0.03, 0.03, 0.03, a, [0, 0.25, 0]), u(0.082, 9e-3, o, [0, 0.1, 0], h);
      break;
    case "keepers_charm":
      u(0.12, 0.012, o, [0, 0.13, 0], [Math.PI / 2 - 0.5, 0, 0]), l(0.04, 0.045, 0.12, t, [0, 0.08, 0]);
      for (const w of [0.05, 0.09]) u(0.046, 9e-3, a, [0, w, 0], h);
      l(5e-3, 5e-3, 0.035, a, [0, 0.155, 0]);
      break;
    case "stillglass_ward":
      u(0.13, 0.016, o, [0, 0.05, 0], h), s.add(c(new m(0.1, 16, 10), t, [0, 0.12, 0]));
      for (let w = 0; w < 3; w++) d(0.02, 0.1, 0.02, o, [Math.cos(w * 2.094) * 0.12, 0.08, Math.sin(w * 2.094) * 0.12]);
      break;
    case "lampblack_salt":
      M(a);
      for (const [w, f, p, y] of [[0, 0.13, 0, 0.055], [-0.05, 0.11, 0.03, 0.035], [0.05, 0.11, -0.03, 0.04]]) d(y, y, y, t, [w, f, p], [0.5, w * 20, 0.4]);
      break;
    case "artifact_ferrymans_tally":
      d(0.17, 0.035, 0.3, t, [0, 0.045, 0], [0, 0.35, 0]);
      for (let w = 0; w < 5; w++) d(0.045, 0.012, 0.012, o, [-0.03 + w * 0.012, 0.067, -0.09 + w * 0.04], [0, 0.35, 0]);
      break;
    case "food_cistern_broth":
    case "food_miners_stew":
      M(t);
      for (const [w, f] of [[-0.05, 0.03], [0.05, -0.02], [0.01, 0.07]]) s.add(c(new m(0.025, 8, 6), e === "food_miners_stew" ? i : a, [w, 0.13, f]));
      break;
    case "food_conservatory_tea":
      l(0.09, 0.065, 0.12, i, [0, 0.08, 0]), l(0.078, 0.078, 0.01, t, [0, 0.142, 0]), u(0.04, 0.012, i, [0.105, 0.085, 0]);
      break;
    case "food_hearth_hardtack":
      for (let w = 0; w < 3; w++) d(0.22, 0.045, 0.22, t, [w * 0.012, 0.035 + w * 0.05, 0], [0, w * 0.35, 0]);
      for (const w of [-0.05, 0.05]) for (const f of [-0.05, 0.05]) l(0.01, 0.01, 8e-3, a, [w, 0.16, f]);
      break;
    case "food_ash_flatbread":
      l(0.16, 0.16, 0.03, t, [0, 0.03, 0]), l(0.145, 0.15, 0.03, t, [0.02, 0.065, 0.01]);
      for (let w = 0; w < 5; w++) l(0.018, 0.018, 6e-3, a, [Math.cos(w * 1.3) * 0.08, 0.083, Math.sin(w * 1.3) * 0.08]);
      break;
    default:
      return null;
  }
  return s;
}
function to(e, t) {
  const s = new r.Group();
  s.name = `ground:${e}`;
  const o = T("echo_iron", () => new r.MeshStandardMaterial({ color: 5264734, metalness: 0.7, roughness: 0.45 })), n = T("echo_brass", () => new r.MeshStandardMaterial({ color: 10909745, metalness: 0.75, roughness: 0.35 })), a = T("echo_dark", () => new r.MeshStandardMaterial({ color: 3483935, roughness: 0.88 })), i = T("echo_cloth", () => new r.MeshStandardMaterial({ color: 9073492, roughness: 0.95 })), d = T("echo_clay", () => new r.MeshStandardMaterial({ color: 9198140, roughness: 0.8 })), l = T("echo_ember", () => new r.MeshStandardMaterial({ color: 16757335, emissive: 14835738, emissiveIntensity: 0.9, roughness: 0.5 })), u = (y, v, k, _, x, A) => s.add(c(new g(y, v, k), _, x, A)), h = (y, v, k, _, x, A) => s.add(c(new I(y, v, k, 12), _, x, A)), M = (y, v, k, _) => s.add(c(new m(y, 12, 8), v, k, void 0, _)), w = (y, v, k, _, x) => s.add(c(new S(y, v, 6, 16), k, _, x)), f = () => {
    h(0.018, 0.028, 0.34, a, [0, 0.17, 0], [0, 0, 0.65]), w(0.026, 8e-3, n, [-0.08, 0.24, 0], [0, 0, 0.65]);
  }, p = [Math.PI / 2, 0, 0];
  switch (e) {
    case "throwing_hatchet":
      h(0.014, 0.018, 0.27, a, [0, 0.06, 0.02], p), u(0.13, 0.03, 0.085, t, [0.045, 0.065, -0.1]), u(0.02, 0.034, 0.12, t, [0.112, 0.065, -0.1]);
      break;
    case "flash_powder":
      h(0.065, 0.075, 0.13, i, [0, 0.075, 0]), h(0.04, 0.065, 0.03, a, [0, 0.15, 0]), M(0.03, t, [0, 0.185, 0]);
      break;
    case "chain_net":
      for (let y = 0; y < 3; y++) w(0.06 + y * 0.045, 0.011, t, [0, 0.05 + (2 - y) * 0.022, 0], p);
      for (let y = 0; y < 4; y++) M(0.026, o, [Math.cos(y * 1.571) * 0.165, 0.04, Math.sin(y * 1.571) * 0.165]);
      break;
    case "grave_salt_pouch":
      M(0.1, i, [0, 0.085, 0], [1, 0.85, 1]), w(0.045, 0.012, a, [0, 0.16, 0], p), M(0.045, t, [0, 0.17, 0], [1, 0.6, 1]);
      break;
    case "firepot":
      M(0.11, d, [0, 0.1, 0], [1, 0.9, 1]), h(0.05, 0.06, 0.04, t, [0, 0.2, 0]), s.add(c(new b(0.028, 0.09, 8), l, [0, 0.265, 0]));
      break;
    case "oil_gravewax":
      h(0.1, 0.085, 0.16, t, [0, 0.09, 0]), h(0.075, 0.08, 0.03, a, [0, 0.185, 0]), w(0.092, 8e-3, n, [0, 0.12, 0], p);
      break;
    case "oil_hunters":
      u(0.17, 0.11, 0.12, o, [0, 0.065, 0]), u(0.175, 0.03, 0.125, t, [0, 0.13, 0]), h(0.02, 0.02, 0.05, n, [0.05, 0.165, 0]);
      break;
    case "oil_spitfire":
      s.add(c(Y([[0, 0.02], [0.06, 0.02], [0.075, 0.07], [0.055, 0.16], [0.024, 0.2], [0.024, 0.25], [0, 0.25]], 14), t)), w(0.03, 9e-3, n, [0, 0.21, 0], p), M(0.026, l, [0, 0.265, 0]);
      break;
    case "artifact_tidestone":
      s.add(c(new r.IcosahedronGeometry(0.13, 1), t, [0, 0.12, 0], void 0, [1.15, 0.75, 0.95])), w(0.15, 0.01, n, [0, 0.09, 0], p), w(0.09, 8e-3, n, [0, 0.19, 0], p);
      break;
    case "artifact_dusk_mirror":
      h(0.13, 0.13, 0.018, t, [0, 0.19, 0], [1.25, 0, 0]), w(0.135, 0.018, n, [0, 0.19, 0], [-0.32, 0, 0]), h(0.016, 0.022, 0.13, a, [0, 0.035, 0.035], [-0.32, 0, 0]);
      break;
    case "artifact_votive":
      h(0.11, 0.07, 0.08, n, [0, 0.05, 0]), h(0.045, 0.05, 0.13, t, [0, 0.14, 0]), s.add(c(new b(0.024, 0.08, 8), l, [0, 0.245, 0]));
      break;
    case "wand_tides":
      f(), M(0.05, t, [-0.11, 0.28, 0], [0.85, 1.25, 0.85]);
      break;
    case "wand_briars":
      f(), M(0.034, t, [-0.11, 0.27, 0]);
      for (let y = 0; y < 4; y++) s.add(c(new b(0.014, 0.065, 6), t, [-0.11 + Math.cos(y * 1.571) * 0.045, 0.28, Math.sin(y * 1.571) * 0.045], [Math.sin(y * 1.571) * 1.3, 0, -Math.cos(y * 1.571) * 1.3]));
      break;
    case "wand_dawn":
      f(), M(0.04, l, [-0.11, 0.275, 0]), w(0.065, 8e-3, t, [-0.11, 0.275, 0]);
      break;
    case "wand_hush":
      f(), w(0.045, 0.014, t, [-0.115, 0.28, 0], [0, 0.5, 0]);
      break;
    default:
      return null;
  }
  return s;
}
const fe = 0.6, se = 0.4, C0 = 0.032, ve = 0.035, We = 0.3, ae = fe + 0.012, T0 = se + 0.012, W0 = 0.03, Ne = 0.1, oo = 0.022, _e = 0.024, U0 = 0.185, no = [We, -se / 2 - 6e-3], Ye = -1.82, bt = -0.82, F0 = (T0 * T0 / 4 + Ne * Ne) / (2 * Ne), O0 = Math.asin(T0 / 2 / F0), x0 = 6e-3 + se / 2, ao = W0 + Ne - F0, pe = 0.16, Xe = 0.4, Gt = 0.5, Qo = pe + Xe + Gt, en = pe + 0.05;
function tn(e) {
  if (e <= 0) return 0;
  const t = -0.06;
  if (e < pe) {
    const n = e / pe;
    return t * (n * n * (3 - 2 * n)) + Math.sin(n * Math.PI) * -0.012;
  }
  const s = -0.07;
  if (e < pe + Xe) {
    const n = (e - pe) / Xe, a = n * n * (2 - n);
    return t + (Ye + s - t) * a;
  }
  const o = e - pe - Xe;
  return o >= Gt ? Ye : Ye + s * Math.exp(-7 * o) * Math.cos(o * 19);
}
let He = null;
function ft(e, t, s) {
  const o = Math.PI * 2;
  return Math.sin(o * (e * 2 + s * 0.37) + Math.sin(o * (t * 1 + s)) * 1.3) * 0.5 + Math.sin(o * (e * 5 + t * 1 + s * 1.7)) * 0.3 + Math.sin(o * (e * 11 - t * 2 + s * 2.3)) * 0.2;
}
function so() {
  if (He) return He;
  const e = 256, t = 256, s = new Uint8Array(e * t * 4), o = new Uint8Array(e * t * 4), n = new Float32Array(e * t), a = new Float32Array(e * t);
  let i = 7;
  const d = () => (i = i * 16807 % 2147483647) / 2147483647, l = Array.from({ length: 5 }, () => ({ u: d(), v: d(), r: 0.025 + d() * 0.03 })), u = new Float32Array(t);
  for (let M = 0; M < t; M++) u[M] = d();
  for (let M = 0; M < 2; M++) for (let w = 0; w < t; w++) u[w] = (u[w] * 2 + u[(w + 1) % t] + u[(w + t - 1) % t]) / 4;
  for (let M = 0; M < t; M++)
    for (let w = 0; w < e; w++) {
      const f = w / e, p = M / t;
      let y = ft(f, p, 1) * 6e-3 + ft(f * 0.5, p, 4) * 4e-3, v = 0;
      for (const L of l) {
        let E = f - L.u, D = p - L.v;
        E -= Math.round(E), D -= Math.round(D);
        const G = Math.hypot(E * 0.45, D);
        if (G < L.r * 3) {
          const F = Math.max(0, 1 - G / (L.r * 3));
          y += (D >= 0 ? 1 : -1) * F * F * L.r * 0.7, G < L.r * 0.45 && (v = Math.max(v, 1 - G / (L.r * 0.45)));
        }
      }
      const k = p + y, _ = u[(Math.floor(k * t) % t + t) % t], x = Math.pow(Math.abs(Math.sin(k * 19 * Math.PI + _ * 2.2)), 14), A = Math.sin(Math.PI * 2 * p * 3 + 0.7) * 0.5 + Math.sin(Math.PI * 2 * p * 7 + 2.1) * 0.25, P = d(), B = 0.8 + A * 0.07 + (_ - 0.5) * 0.22 - x * 0.13 - v * 0.3 + (P - 0.5) * 0.04;
      a[M * e + w] = B, n[M * e + w] = 0.6 + (_ - 0.5) * 0.3 - x * 0.25 - v * 0.2 + (P - 0.5) * 0.05;
    }
  for (let M = 0; M < 46; M++) {
    const w = d() * e, f = d() * t, p = 8 + d() * 40, y = (d() - 0.5) * 0.9, v = d() < 0.7;
    for (let k = 0; k < p; k++) {
      const _ = Math.floor(w + Math.cos(y) * k + e) % e, A = Math.floor(f + Math.sin(y) * k + t) % t * e + _;
      a[A] += v ? 0.1 : -0.1, n[A] -= 0.18;
    }
  }
  for (let M = 0; M < t; M++) {
    const w = (M + t - 1 & t - 1) * e, f = M * e, p = (M + 1 & t - 1) * e;
    for (let y = 0; y < e; y++) {
      const v = f + y, k = v * 4, _ = a[v] < 0 ? 0 : a[v] > 1 ? 1 : a[v];
      s[k] = 255 * _ + 0.5 | 0, s[k + 1] = 255 * _ * 0.93 + 0.5 | 0, s[k + 2] = 255 * _ * 0.84 + 0.5 | 0, s[k + 3] = 255;
      const x = y + e - 1 & e - 1, A = y + 1 & e - 1, P = (n[f + x] - n[f + A]) * 2.2, B = (n[w + y] - n[p + y]) * 2.2, L = 1 / Math.sqrt(P * P + B * B + 1);
      o[k] = (P * L * 0.5 + 0.5) * 255 + 0.5 | 0, o[k + 1] = (B * L * 0.5 + 0.5) * 255 + 0.5 | 0, o[k + 2] = (L * 0.5 + 0.5) * 255 + 0.5 | 0, o[k + 3] = 255;
    }
  }
  const h = (M, w) => {
    const f = new r.DataTexture(M, e, t, r.RGBAFormat);
    return f.wrapS = f.wrapT = r.RepeatWrapping, f.magFilter = r.LinearFilter, f.minFilter = r.LinearMipmapLinearFilter, f.generateMipmaps = !0, f.anisotropy = 4, w && (f.colorSpace = r.SRGBColorSpace), f.needsUpdate = !0, f;
  };
  return He = { map: h(s, !0), normal: h(o, !1) }, He;
}
function ro() {
  const e = so();
  return {
    oak: T("chest_oak", () => new r.MeshStandardMaterial({ color: 8808522, map: e.map, normalMap: e.normal, normalScale: new r.Vector2(0.55, 0.55), roughness: 0.82 })),
    darkOak: T("chest_oak_dark", () => new r.MeshStandardMaterial({ color: 5126696, map: e.map, normalMap: e.normal, normalScale: new r.Vector2(0.45, 0.45), roughness: 0.9 })),
    // forged iron, blackened and dull: enough metalness to catch a torch, rough enough not to shine
    iron: T("chest_iron", () => new r.MeshStandardMaterial({ color: 5592666, metalness: 0.6, roughness: 0.5 })),
    // weathered bronze, not polished gold
    bronze: T("chest_bronze", () => new r.MeshStandardMaterial({ color: 9861194, metalness: 0.68, roughness: 0.42 })),
    hole: T("chest_keyhole", () => new r.MeshBasicMaterial({ color: 657414 }))
  };
}
function io() {
  return {
    flesh: T("mimic_flesh", () => new r.MeshStandardMaterial({ color: 3804436, roughness: 0.4 })),
    gum: T("mimic_gum", () => new r.MeshStandardMaterial({ color: 8005168, roughness: 0.34 })),
    tongue: T("mimic_tongue2", () => new r.MeshStandardMaterial({ color: 9316918, roughness: 0.3 })),
    tooth: T("mimic_tooth", () => new r.MeshStandardMaterial({ color: 13812894, roughness: 0.45 })),
    eye: T("mimic_eye", () => new r.MeshStandardMaterial({ color: 16734780, emissive: 14168092, emissiveIntensity: 1.3, roughness: 0.3 }))
  };
}
function at(e, t, s) {
  const o = e.attributes.position, n = e.attributes.normal, a = new Float32Array(o.count * 2), i = s * 0.618 % 1, d = s * 0.371 % 1;
  for (let l = 0; l < o.count; l++) {
    const u = [o.getX(l), o.getY(l), o.getZ(l)], h = [Math.abs(n.getX(l)), Math.abs(n.getY(l)), Math.abs(n.getZ(l))], M = t === "x" ? 0 : 2, w = t === "x" ? 2 : 0, f = h[1] >= h[w] ? u[w] : u[1];
    a[l * 2] = u[M] / 0.62 + i, a[l * 2 + 1] = f / 0.26 + d;
  }
  return e.setAttribute("uv", new r.BufferAttribute(a, 2)), e;
}
function Q(e, t, s = 0, o = 0, n = 0) {
  const a = new r.Mesh(e, t);
  return a.position.set(s, o, n), a;
}
function Ie(e, t, s, o, n, a, i, d, l) {
  const u = new g(t, s, o);
  return u.translate(n, a, i), Q(at(u, d, l), e);
}
function Oe(e, t) {
  return [x0 + Math.sin(e) * t, ao + Math.cos(e) * t];
}
function Qe(e, t, s, o, n, a, i) {
  const d = Math.max(3, Math.ceil((t - e) / 0.07)), l = new r.Shape();
  i = Math.max(i, 8e-4);
  const u = i;
  for (let M = 0; M <= d; M++) {
    const w = e + u / o + (t - e - 2 * u / o) * M / d, [f, p] = Oe(w, o - u);
    M === 0 ? l.moveTo(f, p) : l.lineTo(f, p);
  }
  for (let M = d; M >= 0; M--) {
    const w = e + u / s + (t - e - 2 * u / s) * M / d, [f, p] = Oe(w, s + u);
    l.lineTo(f, p);
  }
  l.closePath();
  const h = new r.ExtrudeGeometry(l, {
    depth: Math.max(1e-3, n - 2 * i),
    bevelEnabled: !0,
    bevelThickness: i,
    bevelSize: i,
    bevelSegments: 1,
    curveSegments: 1
  });
  return h.translate(0, 0, -(n - 2 * i) / 2), h.rotateY(-Math.PI / 2), h.translate(a, 0, 0), co(h);
}
function co(e) {
  e.deleteAttribute("uv");
  const t = St(e, 0.6);
  return e.dispose(), t;
}
function lo(e, t) {
  const o = new r.Shape(), n = x0 - T0 / 2 + 4e-3, a = x0 + T0 / 2 - 4e-3;
  o.moveTo(n, 4e-3), o.lineTo(a, 4e-3);
  const i = 14;
  for (let l = 0; l <= i; l++) {
    const u = O0 - 2 * O0 * l / i, [h, M] = Oe(u, F0 - 4e-3);
    o.lineTo(Math.min(a, Math.max(n, h)), Math.max(W0, M));
  }
  o.closePath();
  const d = new r.ExtrudeGeometry(o, { depth: e - 2 * 4e-3, bevelEnabled: !0, bevelThickness: 4e-3, bevelSize: 4e-3, bevelSegments: 1, curveSegments: 1 });
  return d.translate(0, 0, -0.016 / 2), d.rotateY(-Math.PI / 2), d.translate(t, 0, 0), St(d, 0.6);
}
const ho = () => new r.SphereGeometry(65e-4, 7, 3, 0, Math.PI * 2, 0, Math.PI / 2);
function ne(e, t, s, o, n) {
  const a = new r.Mesh(ho(), e);
  return a.position.set(t, s, o), n === "z+" ? a.rotation.x = Math.PI / 2 : n === "z-" ? a.rotation.x = -Math.PI / 2 : n === "x+" ? a.rotation.z = -Math.PI / 2 : n === "x-" && (a.rotation.z = Math.PI / 2), a;
}
function pt(e) {
  const t = /* @__PURE__ */ new Map();
  for (const s of e.children) {
    const o = s;
    !o.isMesh || o.children.length || Object.keys(o.userData).length || Array.isArray(o.material) || (t.get(o.material) ?? t.set(o.material, []).get(o.material)).push(o);
  }
  for (const [s, o] of t) {
    if (o.length < 2) continue;
    const n = o.map((d) => {
      d.updateMatrix();
      let l = d.geometry.index ? d.geometry.toNonIndexed() : d.geometry.clone();
      for (const u of Object.keys(l.attributes)) u !== "position" && u !== "normal" && u !== "uv" && l.deleteAttribute(u);
      return l.attributes.uv || l.setAttribute("uv", new r.BufferAttribute(new Float32Array(l.attributes.position.count * 2), 2)), l.applyMatrix4(d.matrix), l;
    }), a = wo(n);
    for (const d of o)
      e.remove(d), d.geometry.dispose();
    for (const d of n) d.dispose();
    const i = new r.Mesh(a, s);
    i.castShadow = !0, i.receiveShadow = !0, e.add(i);
  }
}
function wo(e) {
  let t = 0;
  for (const d of e) t += d.attributes.position.count;
  const s = new Float32Array(t * 3), o = new Float32Array(t * 3), n = new Float32Array(t * 2);
  let a = 0;
  for (const d of e) {
    const l = d.attributes.position.count;
    s.set(d.attributes.position.array, a * 3), o.set(d.attributes.normal.array, a * 3), n.set(d.attributes.uv.array, a * 2), a += l;
  }
  const i = new r.BufferGeometry();
  return i.setAttribute("position", new r.BufferAttribute(s, 3)), i.setAttribute("normal", new r.BufferAttribute(o, 3)), i.setAttribute("uv", new r.BufferAttribute(n, 2)), i.computeBoundingSphere(), i;
}
function At(e = {}) {
  const t = ro(), s = new r.Group();
  s.name = "chest";
  const o = new r.Group(), n = fe / 2, a = se / 2, i = We - ve;
  let d = 1;
  o.add(Ie(t.darkOak, fe + 0.03, 0.026, se + 0.03, 0, 0.022, 0, "x", d++));
  for (const P of [-1, 1]) for (const B of [-1, 1]) o.add(Ie(t.darkOak, 0.075, 0.03, 0.075, P * (n - 0.02), 0.015, B * (a - 0.02), "x", d++));
  o.add(Ie(t.darkOak, fe - 2 * C0, 0.022, se - 2 * C0, 0, ve + 0.011, 0, "x", d++));
  const l = 3, u = 3e-3, h = (i - u * (l - 1)) / l;
  for (let P = 0; P < l; P++) {
    const B = ve + h / 2 + P * (h + u);
    for (const L of [-1, 1]) o.add(Ie(t.oak, fe, h, C0, 0, B, L * (a - C0 / 2), "x", d++));
    for (const L of [-1, 1]) o.add(Ie(t.oak, C0, h, se - 2 * C0 + 2e-3, L * (n - C0 / 2), B, 0, "z", d++));
  }
  const M = 4e-3, w = 0.05;
  for (const P of [-1, 1]) for (const B of [-1, 1]) {
    o.add(Q(new g(w, i + 4e-3, M), t.iron, P * (n - w / 2 + 2e-3), ve + i / 2, B * (a + M / 2))), o.add(Q(new g(M, i + 4e-3, w), t.iron, P * (n + M / 2), ve + i / 2, B * (a - w / 2 + 2e-3)));
    for (const L of [0.07, 0.165, 0.26])
      o.add(ne(t.iron, P * (n - w / 2 + 6e-3), L, B * (a + M), B > 0 ? "z+" : "z-")), o.add(ne(t.iron, P * (n + M), L, B * (a - w / 2 + 6e-3), P > 0 ? "x+" : "x-"));
  }
  for (const P of [-1, 1]) for (const B of [-1, 1]) {
    o.add(Q(new g(0.032, i, M), t.iron, P * U0, ve + i / 2, B * (a + M / 2)));
    for (const L of [0.075, 0.17]) o.add(ne(t.iron, P * U0, L, B * (a + M), B > 0 ? "z+" : "z-"));
  }
  o.add(Q(new g(fe - 0.1, 0.014, M), t.iron, 0, We - 9e-3, a + M / 2));
  const f = 0.238;
  o.add(Q(new g(0.082, 0.088, 8e-3), t.bronze, 0, f, a + 6e-3)), o.add(Q(new I(0.041, 0.041, 8e-3, 18, 1, !1, -Math.PI / 2, Math.PI), t.bronze, 0, f - 0.044, a + 6e-3)), o.children[o.children.length - 1].rotation.x = Math.PI / 2;
  for (const P of [-1, 1]) for (const B of [-1, 1]) o.add(ne(t.bronze, P * 0.03, f + B * 0.033, a + 0.01, "z+"));
  o.add(Q(new I(9e-3, 9e-3, 4e-3, 10), t.hole, 0, f - 0.01, a + 0.0105)), o.children[o.children.length - 1].rotation.x = Math.PI / 2, o.add(Q(new r.BoxGeometry(7e-3, 0.02, 4e-3), t.hole, 0, f - 0.024, a + 0.0105)), o.add(Q(new g(0.012, 0.022, 0.016), t.iron, 0, We - 0.026, a + 0.014));
  const [p, y] = no;
  for (const P of [-1, 1]) {
    o.add(Q(new g(0.05, 0.07, M), t.iron, P * U0, p - 0.036, -a - M / 2 - 1e-3));
    for (const B of [-0.022, 0.022]) {
      const L = Q(new I(0.0105, 0.0105, 0.018, 10), t.iron, P * U0 + B, p, y);
      L.rotation.z = Math.PI / 2, o.add(L);
    }
    o.add(ne(t.iron, P * U0, p - 0.05, -a - M - 1e-3, "z-"));
  }
  const v = new r.Group();
  v.name = "chestLid", v.position.set(0, p, y);
  const k = ae - 2 * _e;
  for (const P of [x0 - T0 / 2 + C0 / 2, x0 + T0 / 2 - C0 / 2]) v.add(Ie(t.oak, k + 2e-3, W0, C0, 0, W0 / 2, P, "x", d++));
  const _ = 5, x = 35e-4 / F0;
  for (let P = 0; P < _; P++) {
    const B = -O0 + 2 * O0 * P / _ + x / 2, L = -O0 + 2 * O0 * (P + 1) / _ - x / 2, E = Qe(B, L, F0 - oo, F0, k + 4e-3, 0, 3e-3);
    v.add(Q(at(E, "x", d++), t.oak));
  }
  for (const P of [-1, 1]) {
    v.add(Q(at(lo(_e, P * (ae / 2 - _e / 2)), "z", d++), t.oak)), v.add(Q(Qe(-O0 - 0.02, O0 + 0.02, F0 - 0.03, F0 + 4e-3, M + 2e-3, P * (ae / 2 + 1e-3), 0), t.iron));
    for (const B of [-0.6, 0, 0.6].map((L) => L * O0)) {
      const [L, E] = Oe(B, F0 - 0.015);
      v.add(ne(t.iron, P * (ae / 2 + 4e-3), E, L, P > 0 ? "x+" : "x-"));
    }
    for (const B of [x0 - T0 / 2 - M / 2, x0 + T0 / 2 + M / 2]) v.add(Q(new g(0.05, W0 + 4e-3, M), t.iron, P * (ae / 2 - 0.023), W0 / 2, B));
  }
  for (const P of [-1, 1]) {
    v.add(Q(Qe(-O0 - 0.015, O0 + 0.015, F0 - 1e-3, F0 + 45e-4, 0.032, P * U0, 0), t.iron)), v.add(Q(new g(0.032, W0 + 4e-3, M), t.iron, P * U0, W0 / 2, x0 + T0 / 2 + M / 2)), v.add(Q(new g(0.032, W0 + 4e-3, M), t.iron, P * U0, W0 / 2, x0 - T0 / 2 - M / 2));
    const B = Q(new I(0.0105, 0.0105, 0.024, 10), t.iron, P * U0, 0, 0);
    B.rotation.z = Math.PI / 2, v.add(B), v.add(Q(new g(0.024, M, 0.014), t.iron, P * U0, 4e-3, 6e-3));
    for (const L of [-0.75, -0.25, 0.25, 0.75].map((E) => E * O0)) {
      const [E, D] = Oe(L, F0 + 45e-4), G = ne(t.iron, P * U0, D, E, "y+");
      G.rotation.x = L, v.add(G);
    }
  }
  const A = x0 + T0 / 2;
  return v.add(Q(new g(0.034, 0.064, 6e-3), t.bronze, 0, W0 - 0.03, A + 7e-3)), v.add(Q(new g(0.014, 0.012, 7e-3), t.hole, 0, -0.026, A + 75e-4)), v.add(ne(t.bronze, 0, W0 - 0.01, A + 0.01, "z+")), e.mouth && uo(o, v, e.eyeMat), pt(o), pt(v), s.add(o, v), s.userData.chestLid = v, { root: s, lid: v };
}
function uo(e, t, s) {
  const o = io(), n = fe / 2 - C0, a = se / 2 - C0;
  let i = 3;
  const d = () => (i = (i * 9301 + 49297) % 233280) / 233280, l = (_, x, A, P, B, L, E, D = 0) => {
    const G = Q(new m(x, 14, 10), _, A, P, B);
    return G.scale.set(...L), G.rotation.x = D, E.add(G), G;
  };
  l(o.flesh, 0.2, 0, 0.13, 0, [n / 0.2, 0.42, a / 0.2], e);
  const u = 0.02, h = We - 0.012, M = Q(new I(u, u, n * 2 - 0.01, 10), o.gum, 0, h, a - 0.012);
  M.rotation.z = Math.PI / 2, M.scale.set(1, 1, 0.8), e.add(M);
  for (const _ of [-1, 1]) {
    const x = Q(new I(u, u, a * 1.7, 10), o.gum, _ * (n - 0.012), h, 0.01);
    x.rotation.x = Math.PI / 2, e.add(x);
  }
  const w = (_, x, A, P, B, L, E, D = 0) => {
    const G = Q(new r.ConeGeometry(L, B, 6), o.tooth, x, A + (E ? -B / 2 : B / 2), P);
    E && (G.rotation.x = Math.PI), G.rotation.z = D, _.add(G);
    const F = Q(new r.SphereGeometry(L * 1.7, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), o.gum, x, A, P);
    F.scale.set(1, 0.6, 1), _.add(F);
  };
  for (let _ = 0; _ < 9; _++) {
    if (_ === 4) continue;
    const x = -n + 0.03 + _ * (n * 2 - 0.06) / 8, A = _ === 0 || _ === 8 || _ === 3 || _ === 5;
    w(e, x, h + 8e-3, a - 0.012, A ? 0.07 : 0.04 + d() * 0.018, A ? 0.016 : 0.011, !1, (d() - 0.5) * 0.3);
  }
  for (const _ of [-1, 1]) for (let x = 0; x < 3; x++) w(e, _ * (n - 0.012), h + 8e-3, -0.09 + x * 0.09, 0.035 + d() * 0.015, 0.01, !1, _ * 0.15);
  const f = new r.CatmullRomCurve3([
    new r.Vector3(0.01, 0.2, -0.09),
    new r.Vector3(0.015, 0.25, 0),
    new r.Vector3(0.02, 0.3, 0.1),
    new r.Vector3(0.02, 0.322, 0.185),
    new r.Vector3(0.025, 0.3, 0.225),
    new r.Vector3(0.03, 0.255, 0.235)
  ]), p = 14;
  for (let _ = 0; _ <= p; _++) {
    const x = _ / p, A = f.getPointAt(x), P = f.getTangentAt(x), B = 0.085 - 0.045 * x, L = Q(new r.SphereGeometry(B, 12, 8), o.tongue, A.x, A.y, A.z);
    L.scale.set(1, 0.38, 0.9), L.rotation.x = -Math.atan2(P.y, P.z), e.add(L);
  }
  l(o.flesh, 0.2, 0, 0.058, x0, [(ae / 2 - _e) / 0.2, 0.22, 0.15 / 0.2], t);
  const y = x0 + T0 / 2 - C0 - 0.01, v = Q(new I(u, u, ae - 2 * _e - 0.01, 10), o.gum, 0, 4e-3, y);
  v.rotation.z = Math.PI / 2, t.add(v);
  for (const _ of [-1, 1]) {
    const x = Q(new I(u * 0.9, u * 0.9, T0 * 0.75, 10), o.gum, _ * (ae / 2 - _e - 0.01), 4e-3, x0 + 0.02);
    x.rotation.x = Math.PI / 2, t.add(x);
  }
  for (let _ = 0; _ < 8; _++) {
    const x = -n + 0.05 + _ * (n * 2 - 0.1) / 7, A = _ === 1 || _ === 6;
    w(t, x, -4e-3, y + 4e-3, A ? 0.075 : 0.042 + d() * 0.02, A ? 0.016 : 0.011, !0, (d() - 0.5) * 0.3);
  }
  const k = s ?? o.eye;
  for (const _ of [-1, 1])
    l(o.gum, 0.03, _ * 0.1, 0.03, x0 - 0.03, [1.25, 0.7, 1.1], t), l(k, 0.021, _ * 0.1, 0.016, x0 - 0.026, [1, 0.85, 1], t);
}
const C = (e, t, s = 0.7, o = 0, n = {}) => T(`mm_${e}`, () => new r.MeshStandardMaterial({ color: t, roughness: s, metalness: o, ...n })), U = (e, t = 1.4) => T(`mm_glow_${e}_${t}`, () => new r.MeshStandardMaterial({ color: e, emissive: e, emissiveIntensity: t, roughness: 0.4 })), J = () => T("mm_void", () => new r.MeshBasicMaterial({ color: 460812 })), q0 = () => C("steel", 11450564, 0.32, 0.78), a0 = () => C("dark_iron", 3883080, 0.48, 0.7), X0 = () => C("gold", 14725184, 0.26, 0.85), g0 = () => C("leather", 4861725, 0.86), A0 = () => C("dark_cloth", 2367530, 0.92), he = () => C("wood", 5978654, 0.85), S0 = () => C("skin", 14264712, 0.72), we = () => C("bone", 15262415, 0.62), ze = () => C("tooth", 16315363, 0.35), et = () => C("stone", 7038560, 0.95), f0 = (e, t) => e ? new r.Color(e).getHex() : t;
function O(e) {
  e(-1), e(1);
}
function N0(e, t, s, o, n = {}) {
  const a = n.x ?? 0.085, i = n.hip ?? 0.34, d = n.knee ?? 0.18, l = n.r ?? 0.05, u = n.bend ?? 0.025, h = n.spread ?? 0.01, M = n.stride ?? 0;
  O((w) => {
    const f = M * w, p = [w * (a + h * 0.5), d, f + u], y = [w * (a + h), 0.07, f];
    e.add(...q(t, [w * a, i, 0], p, l, l * 0.86)), e.add(z(s, p, y, l * 0.86, l * 0.7)), e.add(c(new m(l * 1, 12, 8), o, [y[0], 0.042, f + 0.028], void 0, [0.95, 0.72, 1.55]));
  });
}
function y0(e, t, s, o, n, a, i, d = 0.04) {
  e.add(...q(t, n, a, d * 1.15, d)), e.add(z(s, a, i, d, d * 0.82)), e.add(c(new m(d * 1.15, 10, 8), o, i, void 0, [1, 1.05, 1.1]));
}
function i0(e, t, s, o, n, a = 0.02, i = 1) {
  O((d) => e.add(c(new m(a, 10, 8), t, [d * n, s, o], [0, 0, d * 0.25], [1.2, i, 0.7])));
}
function ue(e, t, s, o = {}) {
  const n = o.hem ?? 0.27, a = o.height ?? 0.66, i = o.hunch ?? 0;
  e.add(c(Me([[n, 0], [n * 0.93, 0.08], [n * 0.72, a * 0.45], [0.15, a * 0.82], [0.12, a * 0.95], [0.05, a]], 8, 0.028), t)), e.add(c(new S(n * 0.97, 0.018, 8, 32), s, [0, 0.02, 0], [Math.PI / 2, 0, 0], [1, 1, 0.8])), e.add(c(Y([[0.19, a * 0.74], [0.17, a * 0.84], [0.1, a * 0.95]], 22), t)), e.add(c(new S(0.13, 0.014, 8, 24), s, [0, a * 0.6, 0], [Math.PI / 2 - 0.08, 0, 0]));
  const d = [0, a + 0.1, 0.02 + i];
  return e.add(c(new m(0.13, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.78), t, d, [-0.35 - i, 0, 0], [1, 1.08, 1.1])), o.pointed && e.add(c(new b(0.085, 0.2, 14), t, [0, d[1] + 0.12, d[2] - 0.05], [-0.5, 0, 0])), e.add(c(new m(0.092, 14, 10), J(), [0, d[1] - 0.015, d[2] + 0.075], void 0, [1, 1.05, 0.7])), d;
}
function P0(e, t, s, o, n, a = 0.05) {
  e.add(z(t, o, n, a * 0.8, a * 1.25)), e.add(c(new m(a * 0.75, 10, 8), s, [n[0], n[1] - 0.03, n[2] + 0.02]));
}
function Mo(e) {
  const t = fo[e.enemy.kind];
  return t ? (t(e), !0) : !1;
}
const fo = {
  skeleton({ body: e, main: t }) {
    e.add(c(new m(0.12, 18, 14), t, [0, 0.82, 0.02], void 0, [0.9, 0.95, 1])), e.add(c(new g(0.12, 0.05, 0.1), t, [0, 0.725, 0.07])), e.add(c(new g(0.1, 0.022, 0.02), ze(), [0, 0.752, 0.118])), O((a) => {
      e.add(c(new m(0.034, 10, 8), J(), [a * 0.046, 0.825, 0.098], void 0, [1, 0.9, 0.55])), e.add(c(new m(0.011, 8, 6), U(6809849, 2), [a * 0.046, 0.823, 0.115]));
    }), e.add(c(new b(0.016, 0.03, 3), J(), [0, 0.785, 0.118], [Math.PI, 0, 0]));
    for (let a = 0; a < 7; a++) e.add(c(new m(0.024, 10, 8), t, [0, 0.39 + a * 0.045, -0.04], void 0, [1.1, 0.7, 1]));
    for (let a = 0; a < 4; a++) {
      const i = 0.115 - a * 0.012;
      e.add(c(new S(i, 0.012, 6, 18, Math.PI * 1.25), t, [0, 0.62 - a * 0.055, -0.01], [Math.PI / 2, 0, -Math.PI * 0.125], [1, 0.82, 1]));
    }
    e.add(c(new g(0.03, 0.16, 0.02), t, [0, 0.56, 0.085])), e.add(...q(t, [-0.15, 0.645, -0.01], [0.15, 0.645, -0.01], 0.018)), e.add(c(new S(0.075, 0.022, 8, 18), t, [0, 0.37, -0.01], [Math.PI / 2 - 0.2, 0, 0], [1.2, 1, 1])), O((a) => {
      e.add(...q(t, [a * 0.075, 0.36, 0], [a * 0.085, 0.2, 0.02], 0.022, 0.026)), e.add(...q(t, [a * 0.085, 0.2, 0.02], [a * 0.085, 0.045, 0], 0.02, 0.018)), e.add(c(new g(0.055, 0.03, 0.11), t, [a * 0.085, 0.018, 0.03]));
    }), e.add(...q(t, [0.16, 0.64, -0.01], [0.21, 0.5, 0.05], 0.02, 0.018)), e.add(...q(t, [0.21, 0.5, 0.05], [0.2, 0.42, 0.18], 0.017, 0.015)), e.add(c(new m(0.028, 10, 8), t, [0.2, 0.41, 0.2])), e.add(...q(t, [-0.16, 0.64, -0.01], [-0.22, 0.5, 0.03], 0.02, 0.018)), e.add(...q(t, [-0.22, 0.5, 0.03], [-0.22, 0.42, 0.12], 0.017, 0.015)), e.add(c(Y([[0.17, 0.56], [0.15, 0.65], [0.09, 0.68]], 14), A0(), [0, 0, -0.01])), e.add(c(Me([[0.15, 0.24], [0.12, 0.34], [0.09, 0.4]], 5, 0.018, 14), A0(), [0, 0, -0.01]));
    const s = C("rust_steel", 9077112, 0.55, 0.55), o = c(J0(0.44, 0.055, 0.012, 0.08), s, [0.2, 0.43, 0.22], [1.05, 0, 0]);
    e.add(o, c(new g(0.13, 0.022, 0.03), a0(), [0.2, 0.42, 0.2], [1.05, 0, 0])), e.add(z(g0(), [0.2, 0.4, 0.16], [0.2, 0.37, 0.12], 0.014)), e.add(c(new m(0.02, 8, 6), a0(), [0.2, 0.36, 0.1]));
    const n = new I(0.13, 0.13, 0.024, 22);
    n.rotateX(Math.PI / 2), e.add(c(n, he(), [-0.25, 0.45, 0.12], [0, -0.55, 0])), e.add(c(new S(0.13, 0.012, 6, 28), a0(), [-0.25, 0.45, 0.12], [0, -0.55, 0])), e.add(c(new m(0.03, 10, 8), a0(), [-0.24, 0.45, 0.14], [0, -0.55, 0], [1, 1, 0.6]));
  },
  prison_guard({ body: e, main: t, accent: s }) {
    const o = q0();
    N0(e, a0(), o, a0(), { x: 0.1, r: 0.06, hip: 0.36, spread: 0.02 }), e.add(c(Y([[0.15, 0.3], [0.18, 0.36], [0.2, 0.5], [0.22, 0.6], [0.2, 0.66], [0.11, 0.7]], 24), o)), e.add(c(new g(0.17, 0.28, 0.03), t, [0, 0.32, 0.17], [-0.1, 0, 0])), e.add(c(new S(0.17, 0.022, 8, 26), g0(), [0, 0.37, 0], [Math.PI / 2, 0, 0])), e.add(c(new g(0.06, 0.05, 0.03), X0(), [0, 0.37, 0.175])), e.add(c(new S(0.14, 0.024, 8, 20), a0(), [0, 0.67, 0.01], [Math.PI / 2 + 0.12, 0, 0])), e.add(c(new S(0.032, 6e-3, 6, 12), X0(), [-0.18, 0.33, 0.06], [0, Math.PI / 2, 0])), e.add(z(X0(), [-0.18, 0.3, 0.06], [-0.18, 0.22, 0.06], 6e-3)), O((n) => {
      e.add(c(new m(0.1, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), o, [n * 0.22, 0.63, 0], [0, 0, -n * 0.35], [1.05, 0.9, 1.05])), e.add(c(new S(0.085, 0.012, 6, 20), X0(), [n * 0.235, 0.61, 0], [Math.PI / 2, -n * 0.35, 0]));
    }), e.add(c(Y([[0.12, 0.68], [0.135, 0.72], [0.14, 0.84], [0.115, 0.92], [0.05, 0.96], [0, 0.965]], 24), o)), e.add(c(new g(0.2, 0.032, 0.05), J(), [0, 0.82, 0.12])), i0(e, s, 0.82, 0.13, 0.04, 0.016, 0.6), e.add(c(new g(0.03, 0.2, 0.03), X0(), [0, 0.84, 0.13])), e.add(c(new b(0.04, 0.12, 10), t, [0, 0.99, -0.02], [-0.3, 0, 0])), y0(e, o, o, a0(), [-0.22, 0.6, 0], [-0.28, 0.46, 0.06], [-0.26, 0.38, 0.16], 0.045), e.add(c(k0(de(0.36, 0.56, 0.08), 0.045), a0(), [-0.3, 0.42, 0.2], [0, -0.35, 0])), e.add(c(k0(de(0.3, 0.5, 0.06), 0.03), t, [-0.29, 0.42, 0.225], [0, -0.35, 0])), e.add(c(new m(0.06, 14, 10), s, [-0.28, 0.44, 0.25], [0, -0.35, 0], [1, 1, 0.5]));
    for (const n of [0.25, 0.6]) e.add(c(new g(0.3, 0.025, 0.02), a0(), [-0.29, n, 0.235], [0, -0.35, 0]));
    y0(e, o, o, a0(), [0.22, 0.6, 0], [0.29, 0.47, 0.05], [0.28, 0.42, 0.18], 0.045), e.add(z(he(), [0.28, 0.36, 0.14], [0.28, 0.5, 0.25], 0.018)), e.add(...Ae(a0(), [0.28, 0.5, 0.25], [0.34, 0.3, 0.34], 0.022, 6e-3)), e.add(c(new r.IcosahedronGeometry(0.07, 1), a0(), [0.35, 0.25, 0.36]));
    for (const n of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
      const a = c(new b(0.022, 0.06, 6), o, [0.35 + n[0] * 0.08, 0.25 + n[1] * 0.08, 0.36 + n[2] * 0.08]);
      a.quaternion.setFromUnitVectors(new r.Vector3(0, 1, 0), new r.Vector3(...n)), e.add(a);
    }
  },
  razor_phantom({ body: e, main: t, accent: s }) {
    const o = A0();
    N0(e, t, o, o, { x: 0.11, hip: 0.32, knee: 0.2, bend: 0.12, spread: 0.06, r: 0.045, stride: 0.05 }), e.add(c(Y([[0.12, 0.3], [0.14, 0.36], [0.15, 0.48], [0.17, 0.58], [0.1, 0.65]], 22), t, [0, 0, 0.03], [0.2, 0, 0])), e.add(c(new S(0.135, 0.02, 8, 24), s, [0, 0.37, 0.06], [Math.PI / 2 + 0.2, 0, 0])), e.add(c(new S(0.1, 0.035, 10, 24), s, [0, 0.63, 0.1], [Math.PI / 2 + 0.25, 0, 0]));
    const n = new r.Shape();
    n.moveTo(-0.035, 0), n.quadraticCurveTo(-0.05, -0.25, 0.02, -0.5), n.lineTo(0.05, -0.46), n.quadraticCurveTo(0.03, -0.25, 0.035, 0), O((i) => e.add(c(k0(n, 0.012), s, [i * 0.05, 0.64, -0.02], [-1.1, i * 0.2, i * 0.25]))), e.add(c(new m(0.12, 18, 14), t, [0, 0.77, 0.12], void 0, [1, 1.05, 1.05])), e.add(c(new m(0.1, 18, 14, -Math.PI * 0.4, Math.PI * 0.8, 0.2, Math.PI * 0.6), C("porcelain", 15854820, 0.3), [0, 0.76, 0.14], [0, 0, 0], [1, 1.05, 1.1])), O((i) => e.add(c(new g(0.05, 0.012, 0.02), J(), [i * 0.04, 0.78, 0.245], [0, 0, i * 0.35]))), e.add(c(new g(8e-3, 0.06, 0.012), s, [0, 0.72, 0.248]));
    const a = C("razor_steel", 15134197, 0.18, 0.9);
    O((i) => {
      y0(e, t, o, o, [i * 0.16, 0.6, 0.06], [i * 0.27, 0.46, 0.1], [i * 0.3, 0.35, 0.22], 0.036), e.add(c(J0(0.38, 0.05, 0.01, 0.1, 0.04 * i), a, [i * 0.3, 0.37, 0.2], [-2.2, 0, i * 0.35])), e.add(c(new S(0.026, 8e-3, 6, 14), s, [i * 0.3, 0.35, 0.22], [0.4, 0, 0]));
    });
  },
  sovereign_auric({ body: e, main: t, accent: s }) {
    const o = C("royal_robe", 4988270, 0.8), n = C("ermine", 15855076, 0.95);
    e.add(c(Me([[0.31, 0], [0.29, 0.08], [0.22, 0.34], [0.19, 0.54], [0.17, 0.62], [0.08, 0.68]], 9, 0.03), o)), e.add(c(new S(0.3, 0.025, 8, 36), t, [0, 0.025, 0], [Math.PI / 2, 0, 0])), e.add(c(new g(0.08, 0.5, 0.02), t, [0, 0.3, 0.22], [-0.16, 0, 0]));
    for (let i = 0; i < 3; i++) e.add(c(new m(0.018, 10, 8), t, [0, 0.4 + i * 0.07, 0.21 - i * 0.012]));
    e.add(c(new S(0.17, 0.02, 8, 24), t, [0, 0.4, 0], [Math.PI / 2, 0, 0]));
    const a = new I(0.24, 0.36, 0.62, 24, 1, !0, Math.PI * 0.62, Math.PI * 0.76);
    e.add(c(a, C("royal_cape", 9116186, 0.85, 0, { side: r.DoubleSide }), [0, 0.33, -0.02])), e.add(c(new S(0.15, 0.065, 12, 28), n, [0, 0.64, 0], [Math.PI / 2, 0, 0], [1.05, 1, 0.7]));
    for (let i = 0; i < 8; i++) {
      const d = i / 8 * Math.PI * 2;
      e.add(c(new m(0.012, 6, 5), J(), [Math.cos(d) * 0.16, 0.66, Math.sin(d) * 0.16 + 0.01]));
    }
    e.add(c(new m(0.105, 18, 14), S0(), [0, 0.79, 0.02])), e.add(c(new b(0.09, 0.22, 16), n, [0, 0.66, 0.08], [Math.PI + 0.25, 0, 0], [1, 1, 0.7])), e.add(c(new S(0.04, 0.014, 6, 16), n, [0, 0.755, 0.1], [0.2, 0, 0], [1, 0.5, 1])), i0(e, s, 0.8, 0.105, 0.038, 0.014, 0.7), e.add(c(Y([[0.1, 0.86], [0.11, 0.9], [0.115, 0.93]], 24, 0, Math.PI * 2), t));
    for (let i = 0; i < 7; i++) {
      const d = i / 7 * Math.PI * 2;
      e.add(c(new b(0.024, 0.075, 4), t, [Math.cos(d) * 0.105, 0.965, Math.sin(d) * 0.105])), e.add(c(new m(0.012, 6, 5), s, [Math.cos(d) * 0.105, 1, Math.sin(d) * 0.105]));
    }
    e.add(c(new r.OctahedronGeometry(0.025, 0), U(f0("#ef4444", 15680580), 0.9), [0, 0.9, 0.115], void 0, [1, 1.3, 0.6])), P0(e, o, S0(), [0.17, 0.6, 0], [0.27, 0.42, 0.12], 0.06), P0(e, o, S0(), [-0.17, 0.6, 0], [-0.25, 0.4, 0.1], 0.06), e.add(z(t, [0.27, 0.2, 0.14], [0.27, 0.86, 0.14], 0.018, 0.022)), e.add(c(new S(0.03, 0.01, 6, 14), t, [0.27, 0.84, 0.14], [Math.PI / 2, 0, 0])), e.add(c(new m(0.06, 16, 12), U(f0("#a855f7", 11032055), 1.2), [0.27, 0.91, 0.14])), e.add(c(new S(0.062, 8e-3, 6, 22), t, [0.27, 0.91, 0.14], [0, 0.3, 0]));
  },
  golem({ body: e, main: t, accent: s }) {
    const o = C("brass", 11962938, 0.36, 0.8), n = a0(), a = U(f0("#38bdf8", 3718648), 1.6);
    O((i) => {
      e.add(...q(n, [i * 0.11, 0.34, 0], [i * 0.13, 0.18, 0.02], 0.055, 0.05)), e.add(c(new I(0.07, 0.085, 0.16, 16), t, [i * 0.13, 0.1, 0.02])), e.add(c(new g(0.13, 0.05, 0.19), n, [i * 0.13, 0.025, 0.04])), e.add(z(q0(), [i * 0.16, 0.32, -0.04], [i * 0.16, 0.12, -0.03], 0.012));
    }), e.add(c(new g(0.3, 0.12, 0.22), n, [0, 0.37, 0])), e.add(c(Y([[0.16, 0.42], [0.2, 0.46], [0.27, 0.58], [0.27, 0.68], [0.22, 0.76], [0.1, 0.78]], 8), t, [0, 0, 0], [0, Math.PI / 8, 0], [1, 1, 0.72])), e.add(c(new I(0.1, 0.1, 0.05, 22), n, [0, 0.6, 0.18], [Math.PI / 2, 0, 0])), e.add(c(new m(0.055, 14, 10), a, [0, 0.6, 0.19])), e.add(c(wt(0.095, 10, 0.03), o, [0, 0.6, 0.215]));
    for (const [i, d] of [[-0.19, 0.7], [0.19, 0.7], [-0.2, 0.5], [0.2, 0.5]]) e.add(c(new m(0.016, 8, 6), o, [i, d, 0.15]));
    e.add(c(new I(0.09, 0.09, 0.26, 18), o, [0, 0.62, -0.17], [Math.PI / 2, 0, 0], [1, 1, 1])), e.add(c(new I(0.035, 0.04, 0.2, 12), n, [0.08, 0.84, -0.16])), e.add(c(new I(0.05, 0.035, 0.03, 12), n, [0.08, 0.95, -0.16])), e.add(c(new g(0.08, 0.06, 0.08), n, [0, 0.8, 0])), e.add(c(Y([[0.11, 0.82], [0.12, 0.86], [0.115, 0.93], [0.07, 0.98], [0, 0.995]], 24), t)), e.add(c(new S(0.117, 0.016, 8, 26), o, [0, 0.85, 0], [Math.PI / 2, 0, 0])), e.add(c(new g(0.15, 0.032, 0.05), a, [0, 0.905, 0.095])), e.add(z(n, [0.05, 0.98, 0], [0.07, 1.08, -0.02], 8e-3)), e.add(c(new m(0.018, 10, 8), a, [0.07, 1.09, -0.02])), O((i) => {
      e.add(c(new m(0.085, 16, 12), o, [i * 0.3, 0.7, 0])), e.add(...q(n, [i * 0.32, 0.66, 0], [i * 0.36, 0.48, 0.06], 0.045, 0.04)), e.add(c(new I(0.06, 0.07, 0.2, 16), t, [i * 0.37, 0.36, 0.1], [0.35, 0, 0])), e.add(z(q0(), [i * 0.41, 0.58, 0.02], [i * 0.41, 0.42, 0.08], 0.012));
      for (let d = 0; d < 3; d++) {
        const l = d / 3 * Math.PI * 2;
        e.add(z(n, [i * 0.37, 0.25, 0.14], [i * 0.37 + Math.cos(l) * 0.05, 0.17, 0.16 + Math.sin(l) * 0.05], 0.018, 0.012));
      }
    });
  },
  ironclad_colossus({ body: e, main: t, accent: s }) {
    const o = a0(), n = U(f0("#f59e0b", 16096779), 1.6);
    O((a) => {
      e.add(c(new g(0.16, 0.2, 0.6), o, [a * 0.24, 0.1, 0]));
      for (let i = 0; i < 7; i++) e.add(c(new g(0.17, 0.025, 0.04), C("tread", 2435117, 0.7, 0.5), [a * 0.24, 0.205, -0.25 + i * 0.083]));
      for (let i = 0; i < 3; i++) {
        const d = new I(0.07, 0.07, 0.03, 18);
        d.rotateZ(Math.PI / 2), e.add(c(d, q0(), [a * 0.33, 0.1, -0.19 + i * 0.19]));
      }
    }), e.add(c(new g(0.5, 0.36, 0.44), t, [0, 0.42, 0])), e.add(c(new g(0.54, 0.06, 0.48), o, [0, 0.25, 0])), e.add(c(new g(0.24, 0.14, 0.03), n, [0, 0.44, 0.215]));
    for (let a = 0; a < 4; a++) e.add(c(new g(0.02, 0.16, 0.025), o, [-0.09 + a * 0.06, 0.44, 0.232]));
    for (const a of [-0.21, 0.21]) for (const i of [0.3, 0.56]) e.add(c(new m(0.018, 8, 6), q0(), [a, i, 0.225]));
    O((a) => {
      e.add(c(new I(0.045, 0.055, 0.32, 14), o, [a * 0.15, 0.74, -0.16])), e.add(c(new I(0.065, 0.05, 0.04, 14), t, [a * 0.15, 0.9, -0.16]));
    }), e.add(c(Y([[0.15, 0.6], [0.16, 0.64], [0.15, 0.74], [0.1, 0.79], [0, 0.8]], 26), t)), e.add(c(new g(0.2, 0.04, 0.1), n, [0, 0.68, 0.12])), e.add(c(new m(0.1, 16, 12), o, [0.32, 0.52, 0])), e.add(c(new I(0.07, 0.08, 0.36, 18), t, [0.36, 0.46, 0.14], [Math.PI / 2 - 0.2, 0, 0])), e.add(c(new S(0.075, 0.018, 8, 22), q0(), [0.36, 0.42, 0.31], [-0.2, 0, 0])), e.add(c(new I(0.04, 0.04, 0.02, 16), J(), [0.36, 0.42, 0.33], [Math.PI / 2 - 0.2, 0, 0])), e.add(c(new m(0.1, 16, 12), o, [-0.32, 0.52, 0])), e.add(...q(t, [-0.34, 0.5, 0.04], [-0.38, 0.36, 0.2], 0.06, 0.05));
    for (const a of [-1, 1]) e.add(c(new b(0.035, 0.16, 8), q0(), [-0.38 + a * 0.04, 0.3, 0.28], [1.2, 0, a * 0.4]));
  },
  brute({ body: e, main: t, accent: s }) {
    const o = et();
    N0(e, t, t, o, { x: 0.13, hip: 0.3, knee: 0.16, r: 0.075, spread: 0.03 }), e.add(c(new I(0.19, 0.22, 0.12, 20), g0(), [0, 0.3, 0.01])), e.add(c(new m(0.28, 22, 16), t, [0, 0.52, -0.02], [0.3, 0, 0], [1.15, 0.92, 0.95])), e.add(c(new m(0.17, 18, 12), t, [0, 0.4, 0.12], void 0, [1.1, 0.9, 0.8]));
    for (const [n, a, i, d] of [[-0.13, 0.72, -0.12, 0.11], [0.12, 0.74, -0.1, 0.1], [0, 0.78, -0.18, 0.12], [0.2, 0.62, -0.17, 0.08]])
      e.add(c(new r.DodecahedronGeometry(d, 0), o, [n, a, i], [n * 3, a, i * 2], [1, 0.75, 1]));
    e.add(c(new m(0.1, 16, 12), t, [0, 0.66, 0.22])), e.add(c(new g(0.18, 0.04, 0.06), t, [0, 0.7, 0.29], [0.3, 0, 0])), i0(e, s, 0.67, 0.31, 0.04, 0.016, 0.6), e.add(c(new g(0.2, 0.08, 0.14), o, [0, 0.59, 0.28], [0.15, 0, 0])), O((n) => e.add(c(new b(0.02, 0.08, 8), ze(), [n * 0.07, 0.65, 0.33], [-0.2, 0, -n * 0.2]))), O((n) => {
      e.add(c(new m(0.11, 16, 12), t, [n * 0.27, 0.6, 0])), e.add(...q(t, [n * 0.29, 0.58, 0], [n * 0.37, 0.38, 0.08], 0.075, 0.065)), e.add(z(t, [n * 0.37, 0.38, 0.08], [n * 0.35, 0.2, 0.16], 0.065, 0.06)), e.add(c(new r.DodecahedronGeometry(0.12, 1), o, [n * 0.35, 0.14, 0.18], [0.3, n, 0], [1.05, 0.9, 1]));
      for (let a = 0; a < 3; a++) e.add(c(new m(0.03, 10, 8), s, [n * 0.35 + (a - 1) * 0.06, 0.16, 0.29]));
    });
  },
  monk_enemy({ body: e, main: t, accent: s }) {
    const o = S0(), n = C("brass", 11962938, 0.36, 0.8);
    N0(e, t, t, A0(), { x: 0.1, hip: 0.32, knee: 0.17, bend: 0.06, spread: 0.05, r: 0.055, stride: 0.05 }), e.add(c(Y([[0.15, 0.28], [0.15, 0.36], [0.17, 0.5], [0.19, 0.6], [0.12, 0.66]], 22), t)), e.add(c(new g(0.05, 0.32, 0.02), C("gi_fold", 8138002, 0.9), [0.03, 0.5, 0.16], [0, 0, 0.55])), e.add(c(new S(0.155, 0.03, 8, 24), s, [0, 0.34, 0], [Math.PI / 2, 0, 0])), O((a) => e.add(c(new g(0.04, 0.18, 0.012), s, [a * 0.05 + 0.08, 0.24, 0.15], [0.1, 0, a * 0.15]))), e.add(z(o, [0, 0.64, 0], [0, 0.7, 0.01], 0.04)), e.add(c(new m(0.105, 18, 14), o, [0, 0.78, 0.02])), e.add(c(new m(0.108, 18, 10, -Math.PI * 0.45, Math.PI * 0.9, Math.PI * 0.32, Math.PI * 0.2), n, [0, 0.78, 0.022])), i0(e, U(f0("#fde047", 16638023), 1.2), 0.79, 0.12, 0.036, 0.012, 0.6);
    for (let a = 0; a < 14; a++) {
      const i = a / 14 * Math.PI * 2;
      e.add(c(new m(0.018, 8, 6), he(), [Math.cos(i) * 0.13, 0.6 + Math.sin(i) * 0.02, Math.sin(i) * 0.1 + 0.03]));
    }
    y0(e, o, o, C("wrap", 15195332, 0.9), [0.17, 0.6, 0], [0.23, 0.48, 0.12], [0.16, 0.56, 0.24], 0.04), y0(e, o, o, C("wrap", 15195332, 0.9), [-0.17, 0.6, 0], [-0.24, 0.47, 0.06], [-0.12, 0.62, 0.16], 0.04);
  },
  succubus({ body: e, main: t, accent: s }) {
    const o = C("siren_skin", 15320790, 0.55), n = C("horn", 2759485, 0.45), a = C("wing_membrane", 5967662, 0.7, 0, { side: r.DoubleSide });
    N0(e, o, o, n, { x: 0.06, hip: 0.36, knee: 0.2, r: 0.038, bend: 0.03 }), e.add(c(Me([[0.17, 0.16], [0.15, 0.24], [0.11, 0.4], [0.12, 0.48], [0.13, 0.56], [0.08, 0.66]], 6, 0.02), t)), e.add(c(new S(0.105, 0.014, 6, 22), s, [0, 0.43, 0], [Math.PI / 2, 0, 0])), e.add(z(o, [0, 0.64, 0], [0, 0.7, 0.01], 0.032)), e.add(c(new m(0.1, 18, 14), o, [0, 0.79, 0.02], void 0, [0.95, 1.05, 1])), i0(e, U(f0("#f472b6", 16020150), 1.6), 0.8, 0.105, 0.036, 0.014, 0.6), e.add(c(new m(0.112, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.6), C("siren_hair", 1968927, 0.6), [0, 0.8, 0])), e.add(c(new b(0.09, 0.36, 14), C("siren_hair", 1968927, 0.6), [0, 0.62, -0.08], [Math.PI - 0.15, 0, 0])), O((i) => {
      e.add(c(new S(0.06, 0.016, 8, 16, Math.PI * 1.1), n, [i * 0.08, 0.9, 0], [0, i * 0.5, i > 0 ? 0 : Math.PI], [1, 1, 1])), e.add(c(new b(0.016, 0.05, 8), n, [i * 0.15, 0.88, 0.02], [0, 0, -i * 1.9]));
    }), e.add(c(new b(0.1, 0.12, 18, 1, !0, -Math.PI * 0.45, Math.PI * 0.9), C("veil", 16361684, 0.4, 0, { transparent: !0, opacity: 0.55, depthWrite: !1, side: r.DoubleSide }), [0, 0.73, 0.025], [Math.PI, 0, 0])), y0(e, o, o, o, [0.12, 0.62, 0], [0.19, 0.5, 0.06], [0.2, 0.55, 0.18], 0.028), y0(e, o, o, o, [-0.12, 0.62, 0], [-0.17, 0.48, 0.02], [-0.16, 0.36, 0.06], 0.028), O((i) => {
      const d = c(Fe(0.42, 0.34, 3), a, [i * 0.06, 0.58, -0.1], [0.2, i * -0.45, 0], [i, 1, 1]);
      e.add(d), e.add(z(n, [i * 0.06, 0.6, -0.1], [i * 0.36, 0.86, -0.28], 0.014, 8e-3));
    }), e.add(z(t, [0, 0.36, -0.1], [0.06, 0.22, -0.3], 0.022, 0.016)), e.add(z(t, [0.06, 0.22, -0.3], [0.16, 0.2, -0.42], 0.016, 0.012)), e.add(c(new r.OctahedronGeometry(0.045, 0), s, [0.19, 0.21, -0.45], [0, 0.6, 0], [1, 0.4, 1.4]));
  },
  gaol_bulwark({ body: e, main: t, accent: s }) {
    const o = q0();
    N0(e, a0(), o, a0(), { x: 0.12, hip: 0.32, knee: 0.17, r: 0.065, spread: 0.03 }), e.add(c(Y([[0.18, 0.28], [0.21, 0.36], [0.24, 0.52], [0.24, 0.6], [0.14, 0.68]], 24), t, [0, 0, -0.04])), O((n) => e.add(c(new m(0.11, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), o, [n * 0.24, 0.6, -0.04], [0, 0, -n * 0.4]))), e.add(c(Y([[0.13, 0.66], [0.15, 0.7], [0.15, 0.8], [0.12, 0.87], [0, 0.89]], 24), o, [0, 0, -0.04])), e.add(c(new I(0.2, 0.2, 0.015, 26), o, [0, 0.7, -0.04])), e.add(c(new g(0.16, 0.025, 0.04), J(), [0, 0.77, 0.1])), i0(e, s, 0.77, 0.105, 0.035, 0.012, 0.6), e.add(c(k0(de(0.6, 0.76, 0.1), 0.06), a0(), [0, 0.42, 0.24])), e.add(c(k0(de(0.52, 0.68, 0.08), 0.03), t, [0, 0.42, 0.27]));
    for (let n = -2; n <= 2; n++) e.add(c(new I(0.012, 0.012, 0.62, 10), o, [n * 0.1, 0.42, 0.29]));
    for (const n of [0.18, 0.66]) e.add(c(new g(0.5, 0.03, 0.025), o, [0, n, 0.29]));
    e.add(c(k0(de(0.13, 0.15, 0.03), 0.025), s, [0, 0.45, 0.3])), e.add(c(new S(0.025, 8e-3, 6, 14), J(), [0, 0.47, 0.315])), e.add(c(new g(0.014, 0.04, 0.01), J(), [0, 0.43, 0.315]));
  },
  shard_caller({ body: e, main: t, accent: s }) {
    const o = U(f0("#67e8f9", 6809849), 1.3);
    ue(e, t, s, { hem: 0.26 }), i0(e, o, 0.76, 0.16, 0.034, 0.014, 0.6), P0(e, t, S0(), [0.15, 0.6, 0], [0.24, 0.5, 0.14]), P0(e, t, S0(), [-0.15, 0.6, 0], [-0.21, 0.42, 0.08]), e.add(c(new r.OctahedronGeometry(0.07, 0), o, [0.25, 0.68, 0.16], [0, 0.3, 0], [0.8, 1.5, 0.8]));
    for (let n = 0; n < 3; n++) {
      const a = n / 3 * Math.PI * 2;
      e.add(c(new r.OctahedronGeometry(0.03, 0), o, [0.25 + Math.cos(a) * 0.09, 0.66, 0.16 + Math.sin(a) * 0.09], [0, a, 0.3], [0.7, 1.6, 0.7]));
    }
    O((n) => {
      for (let a = 0; a < 2; a++) e.add(c(new r.OctahedronGeometry(0.035 - a * 0.01, 0), o, [n * (0.15 + a * 0.03), 0.64 + a * 0.03, -0.04], [0, 0, -n * (0.3 + a * 0.3)], [0.6, 1.6, 0.6]));
    });
  },
  gilded_chaplain({ body: e, main: t, accent: s }) {
    const o = X0(), n = U(f0("#fde68a", 16639626), 1.5), a = C("chaplain_robe", 15918793, 0.85);
    ue(e, a, o, { hem: 0.27 }), e.add(c(new g(0.1, 0.56, 0.02), t, [0, 0.34, 0.2], [-0.24, 0, 0])), e.add(c(new g(0.03, 0.12, 0.022), o, [0, 0.46, 0.18], [-0.24, 0, 0])), e.add(c(new g(0.08, 0.025, 0.022), o, [0, 0.48, 0.18], [-0.24, 0, 0])), i0(e, n, 0.76, 0.16, 0.034, 0.013, 0.6), e.add(c(new S(0.16, 0.012, 6, 30), o, [0, 0.78, -0.1]));
    for (let i = 0; i < 12; i++) {
      const d = i / 12 * Math.PI * 2;
      e.add(c(new b(0.014, 0.07, 4), o, [Math.cos(d) * 0.19, 0.78 + Math.sin(d) * 0.19, -0.1], [0, 0, d - Math.PI / 2]));
    }
    P0(e, a, S0(), [0.15, 0.6, 0], [0.24, 0.52, 0.14]), P0(e, a, S0(), [-0.15, 0.6, 0], [-0.21, 0.42, 0.08]), e.add(...Ae(o, [0.24, 0.5, 0.16], [0.27, 0.32, 0.2], 0.015, 4e-3)), e.add(c(Y([[0, 0.2], [0.05, 0.22], [0.065, 0.26], [0.05, 0.3], [0.02, 0.33]], 16), o, [0.27, 0, 0.2])), e.add(c(new m(0.04, 12, 10), n, [0.27, 0.265, 0.2]));
  },
  chain_binder({ body: e, main: t, accent: s }) {
    const o = C("pale_skin", 12101786, 0.75), n = a0();
    N0(e, t, g0(), n, { x: 0.09, r: 0.055 }), e.add(c(Y([[0.15, 0.3], [0.16, 0.38], [0.19, 0.52], [0.21, 0.6], [0.12, 0.68]], 22), o)), e.add(c(k0(de(0.26, 0.4, 0.04), 0.02), g0(), [0, 0.38, 0.15], [-0.1, 0, 0])), e.add(c(new S(0.165, 0.02, 8, 24), g0(), [0, 0.38, 0], [Math.PI / 2, 0, 0])), e.add(c(new g(0.07, 0.06, 0.03), s, [0, 0.38, 0.17])), e.add(c(new m(0.12, 18, 14), t, [0, 0.79, 0.02], void 0, [1, 1.05, 1])), e.add(c(new b(0.1, 0.18, 16), t, [0, 0.93, -0.01], [-0.2, 0, 0])), e.add(c(new b(0.18, 0.14, 18), t, [0, 0.66, 0], [0, 0, 0], [1, 1, 0.9])), O((a) => e.add(c(new m(0.026, 10, 8), J(), [a * 0.045, 0.8, 0.12], void 0, [1.2, 0.8, 0.5]))), i0(e, U(f0("#f59e0b", 16096779), 1.7), 0.8, 0.13, 0.045, 0.011, 0.8), O((a) => {
      y0(e, o, o, o, [a * 0.2, 0.6, 0], [a * 0.27, 0.45, 0.05], [a * 0.27, 0.33, 0.14], 0.045);
      for (let i = 0; i < 3; i++) e.add(c(new S(0.05, 0.01, 6, 16), n, [a * 0.27, 0.36 + i * 0.04, 0.11 - i * 0.03], [Math.PI / 2 - 0.6, 0, 0]));
    }), e.add(...Ae(n, [0.27, 0.32, 0.16], [0.3, 0.05, 0.34], 0.022, 6e-3)), e.add(c(new S(0.06, 0.016, 8, 20, Math.PI * 1.6), n, [0.32, 0.03, 0.4], [Math.PI / 2, 0, 0.6])), e.add(...Ae(n, [-0.27, 0.32, 0.16], [-0.22, 0.14, 0.24], 0.02, 6e-3));
  },
  silt_lurker({ body: e, main: t, accent: s }) {
    const o = C("mud", 3881514, 0.98);
    e.add(c(new m(0.32, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), t, [0, 0, -0.02], void 0, [1.15, 0.62, 1.1]));
    for (let n = 0; n < 9; n++) {
      const a = n / 9 * Math.PI * 2;
      e.add(c(new m(0.09, 12, 8), o, [Math.cos(a) * 0.36, 0.02, Math.sin(a) * 0.34], void 0, [1.3, 0.45, 1.1]));
    }
    for (const [n, a, i] of [[-0.12, -0.12, 1], [0.12, -0.12, 1], [0, -0.2, 1.1], [-0.18, 0.02, 0.9], [0.18, 0.02, 0.9], [0, -0.02, 1.2]])
      e.add(c(new m(0.1 * i, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), s, [n, 0.13 + (0.1 - Math.abs(n)) * 0.3, a], [0.4, n * 3, 0], [1.2, 0.35, 1]));
    e.add(c(new I(0.1, 0.12, 0.04, 22), J(), [0, 0.12, 0.27], [1.2, 0, 0]));
    for (let n = 0; n < 9; n++) {
      const a = n / 9 * Math.PI * 2, i = c(new b(0.016, 0.055, 6), ze(), [Math.cos(a) * 0.1, 0.12 + Math.sin(a) * 0.04, 0.29 + Math.sin(a) * 0.07], [1.2, 0, a + Math.PI / 2]);
      e.add(i);
    }
    O((n) => {
      e.add(z(t, [n * 0.09, 0.15, 0.14], [n * 0.13, 0.33, 0.2], 0.022, 0.014)), e.add(c(new m(0.035, 12, 10), C("lurker_eye", 15987144, 0.3), [n * 0.13, 0.35, 0.21])), e.add(c(new m(0.015, 8, 6), J(), [n * 0.13, 0.355, 0.24]));
    });
  },
  bog_chanter({ body: e, main: t, accent: s }) {
    const o = C("chanter_belly", 13223834, 0.55), n = C("chanter_weed", 3099170, 0.95), a = C("chanter_wet", 3820076, 0.25, 0.05), i = U(f0("#a3e635", 10741301), 0.55);
    O((d) => {
      e.add(...q(t, [d * 0.1, 0.22, -0.02], [d * 0.2, 0.15, 0.08], 0.06, 0.05)), e.add(z(t, [d * 0.2, 0.15, 0.08], [d * 0.14, 0.04, 0.06], 0.05, 0.035)), e.add(c(new m(0.05, 10, 8), a, [d * 0.15, 0.02, 0.11], void 0, [1.4, 0.4, 1.7]));
    }), e.add(c(Y([[0.02, 0.14], [0.2, 0.18], [0.24, 0.3], [0.21, 0.44], [0.14, 0.53], [0.05, 0.56]], 22), t, [0, 0, -0.03], [0.32, 0, 0])), e.add(c(new m(0.16, 16, 12), o, [0, 0.32, 0.09], [0.32, 0, 0], [1, 1.1, 0.6])), e.add(c(new m(0.15, 18, 14), t, [0, 0.55, 0.12], void 0, [1.35, 0.72, 1.1])), e.add(c(new S(0.12, 0.012, 6, 26, Math.PI), J(), [0, 0.52, 0.2], [Math.PI / 2 + 0.25, 0, Math.PI], [1.3, 1, 1])), e.add(c(new m(0.09, 14, 12), i, [0, 0.45, 0.2], void 0, [1.2, 0.9, 0.9])), O((d) => {
      e.add(c(new m(0.045, 12, 10), t, [d * 0.1, 0.62, 0.16])), e.add(c(new m(0.028, 10, 8), C("chanter_eye", 15261808, 0.2), [d * 0.11, 0.63, 0.19])), e.add(c(new g(8e-3, 0.03, 8e-3), J(), [d * 0.115, 0.63, 0.215]));
    }), O((d) => {
      y0(e, t, t, a, [d * 0.19, 0.42, 0.04], [d * 0.28, 0.5, 0.12], [d * 0.26, 0.64, 0.18], 0.032);
      for (let l = -1; l <= 1; l++) e.add(c(new b(0.012, 0.07, 5), a, [d * 0.26 + l * 0.022, 0.69, 0.19], [0, 0, l * 0.3]));
    }), e.add(z(he(), [0.02, 0.4, -0.18], [0.06, 0.9, -0.24], 0.012, 9e-3));
    for (let d = 0; d < 4; d++) e.add(c(new b(0.01, 0.16, 5), C("reed", 9079370, 0.85), [0.06 + (d - 1.5) * 0.02, 0.92, -0.24], [0, 0, (d - 1.5) * 0.25]));
    e.add(c(new m(0.035, 10, 8), we(), [0.06, 0.82, -0.24], void 0, [1, 1.2, 0.9])), e.add(c(new m(0.018, 8, 6), s, [0.06, 0.74, -0.22]));
    for (const [d, l, u] of [[0.16, 0.42, 0.02], [-0.15, 0.46, -0.06], [0.05, 0.5, -0.16], [-0.06, 0.36, -0.18]])
      e.add(c(new b(0.025, 0.14, 5), n, [d, l - 0.06, u], [Math.PI, 0, 0], [1, 1, 0.4]));
  },
  bell_ringer({ body: e, main: t, accent: s }) {
    const o = C("bell_brass", 13145914, 0.3, 0.85), n = a0(), a = C("old_skin", 13084044, 0.75);
    N0(e, t, t, g0(), { x: 0.08, r: 0.05, hip: 0.32 }), e.add(c(Y([[0.17, 0.12], [0.18, 0.2], [0.17, 0.34], [0.18, 0.48], [0.2, 0.58], [0.12, 0.66]], 22), t, [0, 0, 0], [0.18, 0, 0])), e.add(c(new S(0.175, 0.018, 8, 24), g0(), [0, 0.36, 0.03], [Math.PI / 2 + 0.18, 0, 0])), e.add(c(new S(0.045, 7e-3, 6, 16), n, [0.13, 0.32, 0.12], [0.3, 0.9, 0]));
    for (let i = 0; i < 4; i++) e.add(c(new g(0.012, 0.06, 6e-3), n, [0.11 + i * 0.016, 0.27, 0.14], [0, 0, (i - 1.5) * 0.3]));
    e.add(c(new m(0.1, 16, 12), a, [0, 0.74, 0.1])), e.add(c(new m(0.11, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), g0(), [0, 0.77, 0.09], [-0.15, 0, 0], [1, 0.7, 1.05])), e.add(c(new b(0.022, 0.07, 8), a, [0, 0.73, 0.21], [Math.PI / 2 + 0.3, 0, 0])), e.add(c(new b(0.06, 0.12, 10), C("grey_beard", 12104876, 0.95), [0, 0.64, 0.15], [Math.PI + 0.25, 0, 0], [1, 1, 0.6])), i0(e, C("rheumy_eye", 14209728, 0.3), 0.76, 0.185, 0.035, 0.011, 0.5), y0(e, t, t, a, [-0.18, 0.58, 0.04], [-0.22, 0.44, 0.1], [-0.2, 0.33, 0.16], 0.035), y0(e, t, t, a, [0.18, 0.6, 0.04], [0.28, 0.76, 0.06], [0.24, 0.95, 0.12], 0.035), e.add(c(new S(0.03, 8e-3, 6, 14), n, [0.24, 0.86, 0.12], [Math.PI / 2, 0, 0])), e.add(...Ae(n, [0.24, 0.86, 0.12], [0.2, 0.5, 0.06], 0.016, 5e-3)), e.add(z(he(), [0.24, 0.88, 0.14], [0.24, 0.98, 0.12], 0.014)), e.add(c(Y([[2e-3, -0.17], [0.08, -0.18], [0.088, -0.17], [0.065, -0.12], [0.052, -0.06], [0.038, -0.012], [2e-3, 0]], 22), o, [0.24, 0.89, 0.15])), e.add(c(new S(0.083, 8e-3, 6, 24), s, [0.24, 0.715, 0.15], [Math.PI / 2, 0, 0])), e.add(c(new m(0.022, 10, 8), n, [0.24, 0.7, 0.15]));
  },
  bat({ body: e, main: t, accent: s }) {
    const o = t, n = C("bat_membrane", 2757184, 0.75, 0, { side: r.DoubleSide }), a = U(f0("#ef4444", 15680580), 1.8);
    e.add(c(new m(0.13, 18, 14), o, [0, 0.55, -0.02], [0.3, 0, 0], [1, 1.15, 1])), e.add(c(new m(0.095, 16, 12), o, [0, 0.66, 0.08])), e.add(c(new b(0.04, 0.05, 10), o, [0, 0.64, 0.17], [Math.PI / 2, 0, 0])), O((i) => {
      e.add(c(new b(0.045, 0.14, 12), o, [i * 0.055, 0.77, 0.06], [-0.1, 0, -i * 0.3], [1, 1, 0.5])), e.add(c(new b(0.028, 0.1, 10), s, [i * 0.056, 0.76, 0.075], [-0.1, 0, -i * 0.3], [1, 1, 0.3])), e.add(c(new b(9e-3, 0.03, 6), ze(), [i * 0.018, 0.605, 0.165], [Math.PI, 0, 0]));
    }), i0(e, a, 0.68, 0.16, 0.04, 0.016, 0.8), e.add(c(new m(0.025, 10, 8), J(), [0, 0.615, 0.165], void 0, [1.2, 0.8, 0.6])), O((i) => {
      e.add(c(Fe(0.46, 0.26, 3), n, [i * 0.08, 0.56, -0.02], [0.35, 0, i * 0.25], [i, 1, 1]));
      for (const [d, l] of [[0.46, 0.15], [0.32, -0.03], [0.17, -0.04]]) {
        const u = Math.cos(i * 0.25), h = Math.sin(i * 0.25), M = i * d, w = [i * 0.08 + M * u - l * h, 0.56 + M * h + l * u, -0.02 + l * 0.35];
        e.add(z(o, [i * 0.08, 0.57, -0.02], w, 0.012, 6e-3, 6));
      }
    }), O((i) => e.add(c(new b(0.015, 0.06, 6), o, [i * 0.04, 0.42, -0.04], [Math.PI, 0, 0])));
  },
  dwarf_ghoul({ body: e, main: t, accent: s }) {
    const o = C("husk_skin", 9276282, 0.85), n = C("husk_beard", 12170144, 0.95), a = X0();
    N0(e, t, t, a0(), { x: 0.09, hip: 0.28, knee: 0.15, r: 0.055, spread: 0.02, bend: 0.04 }), e.add(c(Y([[0.16, 0.22], [0.19, 0.3], [0.21, 0.42], [0.2, 0.52], [0.12, 0.58]], 24), t, [0, 0, 0.02], [0.25, 0, 0])), e.add(c(new S(0.18, 0.022, 8, 24), g0(), [0, 0.3, 0.02], [Math.PI / 2 + 0.25, 0, 0])), e.add(c(new m(0.11, 18, 14), o, [0, 0.62, 0.12], void 0, [1, 0.95, 1])), e.add(c(new g(0.17, 0.035, 0.05), o, [0, 0.665, 0.2], [0.2, 0, 0])), O((i) => e.add(c(new m(0.03, 10, 8), J(), [i * 0.04, 0.635, 0.2], void 0, [1.1, 0.9, 0.5]))), i0(e, U(f0("#a855f7", 11032055), 1.8), 0.635, 0.215, 0.04, 0.012, 0.9), e.add(c(new b(0.1, 0.22, 16), n, [0, 0.47, 0.2], [Math.PI + 0.35, 0, 0], [1, 1, 0.6])), O((i) => {
      e.add(z(n, [i * 0.04, 0.42, 0.25], [i * 0.05, 0.28, 0.27], 0.022, 0.012)), e.add(c(new S(0.022, 8e-3, 6, 14), a, [i * 0.047, 0.34, 0.265], [Math.PI / 2, 0, 0]));
    }), e.add(c(new I(0.1, 0.095, 0.05, 22, 1, !0, 0.4, Math.PI * 1.75), a, [0.01, 0.72, 0.11], [0.1, 0, 0.2]));
    for (let i = 0; i < 5; i++) {
      const d = 0.6 + i / 5 * Math.PI * 1.7;
      e.add(c(new b(0.018, 0.05, 4), a, [0.01 + Math.cos(d) * 0.098 + 0.015, 0.76 + Math.cos(d) * 0.02, 0.11 + Math.sin(d) * 0.098], [0.1, 0, 0.2]));
    }
    O((i) => {
      y0(e, t, o, o, [i * 0.19, 0.5, 0.06], [i * 0.23, 0.42, 0.2], [i * 0.2, 0.42, 0.34], 0.035);
      for (let d = 0; d < 3; d++) e.add(z(o, [i * 0.2, 0.42, 0.36], [i * (0.18 + d * 0.02), 0.39, 0.42], 8e-3, 5e-3, 6));
    });
  },
  scorpio({ body: e, main: t, accent: s }) {
    const o = t, n = U(f0("#fbbf24", 16498468), 1.4);
    for (let h = 0; h < 4; h++)
      e.add(c(new m(0.15 - h * 0.012, 18, 12), o, [0, 0.17, 0.12 - h * 0.11], void 0, [1.1, 0.5, 0.75])), e.add(c(new S(0.13 - h * 0.012, 8e-3, 6, 22, Math.PI), n, [0, 0.17, 0.08 - h * 0.11], [0, 0, 0], [1.1, 0.55, 1]));
    e.add(c(new m(0.1, 16, 12), o, [0, 0.16, 0.24], void 0, [1, 0.6, 0.9])), i0(e, n, 0.2, 0.32, 0.03, 0.012, 1), O((h) => {
      for (let M = 0; M < 4; M++) {
        const w = 0.12 - M * 0.1, f = [h * 0.13, 0.16, w], p = [h * 0.28, 0.22, w + 0.02], y = [h * 0.36, 0, w - 0.02];
        e.add(...q(o, f, p, 0.018, 0.016)), e.add(z(o, p, y, 0.016, 8e-3, 8));
      }
      e.add(...q(o, [h * 0.1, 0.17, 0.28], [h * 0.2, 0.2, 0.38], 0.03, 0.028)), e.add(...q(o, [h * 0.2, 0.2, 0.38], [h * 0.2, 0.2, 0.5], 0.032, 0.04)), e.add(c(new m(0.06, 14, 10), o, [h * 0.2, 0.2, 0.54], void 0, [0.8, 0.7, 1.2])), e.add(c(new b(0.032, 0.14, 10), s, [h * 0.18, 0.2, 0.64], [Math.PI / 2, 0, h * 0.1], [1, 1, 0.7])), e.add(c(new b(0.026, 0.12, 10), s, [h * 0.24, 0.21, 0.62], [Math.PI / 2 - 0.1, 0, -h * 0.3], [1, 1, 0.7]));
    });
    const a = 0.2, i = -0.22, d = 0.26, l = 6;
    for (let h = 0; h < l; h++) {
      const M = Math.PI * (0.08 + h / (l - 1) * 0.7);
      e.add(c(new m(0.065 - h * 6e-3, 14, 10), o, [0, a + Math.sin(M) * d, i - Math.cos(M) * d], [M, 0, 0], [1, 0.8, 1.1]));
    }
    const u = Math.PI * 0.9;
    e.add(c(new m(0.045, 12, 10), n, [0, a + Math.sin(u) * d, i - Math.cos(u) * d])), e.add(c(new b(0.03, 0.14, 10), n, [0, a + Math.sin(u) * d - 0.04, i - Math.cos(u) * d + 0.06], [2.4, 0, 0]));
  },
  burning_fist({ body: e, main: t, accent: s }) {
    const o = C("black_iron", 2829104, 0.45, 0.75), n = U(f0("#fb923c", 16486972), 1.6), a = U(16639626, 1.8);
    e.add(c(new g(0.3, 0.22, 0.24), t, [0, 0.56, -0.02]));
    for (let i = 0; i < 4; i++) {
      const d = -0.11 + i * 0.075;
      e.add(...q(t, [d, 0.66, 0.08], [d, 0.66, 0.16], 0.036, 0.034)), e.add(...q(t, [d, 0.66, 0.16], [d, 0.56, 0.18], 0.034, 0.03)), e.add(z(t, [d, 0.56, 0.18], [d, 0.5, 0.12], 0.03, 0.026)), e.add(c(new m(0.026, 10, 8), n, [d, 0.68, 0.16], void 0, [1, 0.7, 0.8]));
    }
    e.add(...q(t, [-0.16, 0.54, 0.04], [-0.16, 0.5, 0.16], 0.04, 0.034)), e.add(z(t, [-0.16, 0.5, 0.16], [-0.08, 0.5, 0.2], 0.034, 0.028)), e.add(c(Y([[0.15, 0.36], [0.17, 0.39], [0.17, 0.46], [0.15, 0.48]], 24), o, [0, 0, -0.04], void 0, [1, 1, 0.85]));
    for (let i = 0; i < 6; i++) {
      const d = i / 6 * Math.PI * 2;
      e.add(c(new m(0.014, 8, 6), q0(), [Math.cos(d) * 0.17, 0.42, Math.sin(d) * 0.145 - 0.04]));
    }
    e.add(c(new b(0.15, 0.36, 18), n, [0, 0.18, -0.05], [Math.PI, 0, 0])), e.add(c(new b(0.08, 0.26, 14), a, [0, 0.22, -0.05], [Math.PI, 0, 0]));
  },
  brimstone_warden({ body: e, main: t, accent: s, enemy: o }) {
    const n = t, a = U(f0(o.accentColor, 16436245), 1.2), i = U(16347926, 1.6);
    N0(e, n, n, n, { x: 0.12, hip: 0.28, knee: 0.15, r: 0.07, spread: 0.02 }), e.add(c(new r.DodecahedronGeometry(0.24, 1), n, [0, 0.44, 0], [0.2, 0.4, 0], [1.1, 0.95, 0.85])), e.add(c(new r.DodecahedronGeometry(0.1, 0), et(), [0.12, 0.56, -0.14], [0.5, 0.2, 0.1])), e.add(c(new r.DodecahedronGeometry(0.08, 0), et(), [-0.15, 0.5, -0.12], [0.1, 0.7, 0.3]));
    for (const [d, l, u] of [[0.06, 0.4, 0.6], [-0.08, 0.48, -0.4], [0.02, 0.32, -0.2]]) e.add(c(new g(0.012, 0.14, 0.01), i, [d, l, 0.2], [0.2, 0, u]));
    e.add(c(new r.DodecahedronGeometry(0.09, 0), n, [0, 0.66, 0.1])), i0(e, a, 0.67, 0.18, 0.035, 0.014, 0.7), O((d) => {
      e.add(...q(n, [d * 0.2, 0.56, 0], [d * 0.26, 0.74, 0.03], 0.06, 0.05)), e.add(...q(n, [d * 0.26, 0.74, 0.03], [d * 0.16, 0.86, 0.02], 0.05, 0.045));
    }), e.add(c(Y([[0.03, 0.82], [0.12, 0.84], [0.2, 0.9], [0.22, 0.95], [0.2, 0.96]], 24), a0())), e.add(c(new S(0.21, 0.014, 6, 28), C("brass", 11962938, 0.36, 0.8), [0, 0.955, 0], [Math.PI / 2, 0, 0])), e.add(c(new m(0.18, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), a, [0, 0.93, 0], void 0, [1, 0.45, 1]));
    for (let d = 0; d < 3; d++) {
      const l = d / 3 * Math.PI * 2;
      e.add(c(new b(0.05, 0.16, 10), i, [Math.cos(l) * 0.07, 1.04, Math.sin(l) * 0.07], [0, 0, Math.cos(l) * 0.2]));
    }
    e.add(c(new b(0.07, 0.22, 12), U(16639626, 1.8), [0, 1.06, 0]));
  },
  cinder_herald({ body: e, main: t, accent: s, enemy: o }) {
    const n = U(f0(o.accentColor, 16486972), 1.5);
    ue(e, t, C("ash_trim", 2696484, 0.9), { hem: 0.28, height: 0.7, pointed: !0 }), i0(e, n, 0.8, 0.16, 0.034, 0.014, 0.6), P0(e, t, C("ash_skin", 5722958, 0.9), [0.15, 0.64, 0], [0.24, 0.5, 0.1]), P0(e, t, C("ash_skin", 5722958, 0.9), [-0.15, 0.64, 0], [-0.2, 0.44, 0.1]), e.add(z(he(), [0.24, 0.05, 0.1], [0.24, 0.98, 0.1], 0.018, 0.02)), e.add(c(Y([[0.03, 0.95], [0.045, 0.98], [0.04, 1.02]], 14), a0(), [0.24, 0, 0.1])), e.add(c(new r.OctahedronGeometry(0.07, 0), n, [0.24, 1.07, 0.1], void 0, [0.9, 1.5, 0.9]));
    const a = new r.Shape();
    a.moveTo(0, 0), a.lineTo(0.18, -0.03), a.lineTo(0.12, -0.09), a.lineTo(0.18, -0.15), a.lineTo(0, -0.18), e.add(c(k0(a, 8e-3), s, [0.25, 0.92, 0.1], [0, -0.3, 0])), e.add(c(new S(0.16, 0.022, 5, 6), n, [0, 0.55, -0.22])), e.add(c(new S(0.08, 0.014, 5, 3), n, [0, 0.55, -0.22]));
  },
  shade_duelist({ body: e, main: t, accent: s }) {
    const o = C("razor_steel", 15134197, 0.18, 0.9), n = U(f0("#a5b4fc", 10859772), 1.8), a = C("shade_wisp", 1973067, 0.8, 0, { transparent: !0, opacity: 0.7, depthWrite: !1 });
    e.add(...q(t, [0.06, 0.36, 0.02], [0.08, 0.2, 0.16], 0.04, 0.035)), e.add(z(t, [0.08, 0.2, 0.16], [0.08, 0.06, 0.18], 0.035, 0.026)), e.add(c(new m(0.035, 10, 8), A0(), [0.08, 0.035, 0.21], void 0, [0.9, 0.7, 1.6])), e.add(...q(t, [-0.06, 0.36, -0.02], [-0.08, 0.2, -0.14], 0.04, 0.035)), e.add(z(t, [-0.08, 0.2, -0.14], [-0.1, 0.06, -0.27], 0.035, 0.026)), e.add(c(new m(0.035, 10, 8), A0(), [-0.1, 0.035, -0.26], void 0, [0.9, 0.7, 1.6])), e.add(c(Y([[0.09, 0.34], [0.1, 0.4], [0.12, 0.52], [0.14, 0.6], [0.08, 0.68]], 20), t, [0, 0, 0.02], [0.15, 0, 0])), e.add(c(new S(0.095, 0.012, 6, 22), s, [0, 0.39, 0.02], [Math.PI / 2 + 0.15, 0, 0])), e.add(c(new I(0.1, 0.13, 0.1, 22, 1, !0, Math.PI * 0.6, Math.PI * 1.1), t, [0, 0.72, 0.03], void 0, void 0)), e.add(c(new I(0.15, 0.24, 0.42, 22, 1, !0, Math.PI * 0.55, Math.PI * 0.9), C("shade_cape", 1249582, 0.85, 0, { side: r.DoubleSide }), [0, 0.47, -0.02], [-0.15, 0, 0])), e.add(c(new m(0.09, 16, 12), t, [0, 0.8, 0.07])), i0(e, n, 0.81, 0.15, 0.03, 0.014, 0.6), y0(e, t, t, A0(), [0.12, 0.63, 0.04], [0.2, 0.58, 0.18], [0.22, 0.56, 0.32], 0.03), e.add(c(new m(0.05, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), s, [0.22, 0.56, 0.35], [Math.PI / 2, 0, 0])), e.add(c(J0(0.6, 0.022, 8e-3, 0.06), o, [0.22, 0.56, 0.36], [Math.PI / 2, 0, 0])), y0(e, t, t, A0(), [-0.12, 0.63, 0], [-0.2, 0.72, -0.08], [-0.16, 0.82, -0.14], 0.03);
    for (let i = 0; i < 4; i++) e.add(c(new b(0.04, 0.24, 8), a, [(i - 1.5) * 0.06, 0.3, -0.16], [Math.PI + 0.5 + i % 2 * 0.2, 0, (i - 1.5) * 0.15]));
  },
  dwarf_warlock({ body: e, main: t, accent: s }) {
    const o = U(f0("#e879f9", 15235577), 1.6), n = C("page", 15326400, 0.9);
    ue(e, t, s, { hem: 0.26, pointed: !0 }), i0(e, o, 0.76, 0.16, 0.034, 0.014, 0.6), P0(e, t, S0(), [0.15, 0.6, 0], [0.2, 0.5, 0.17]), P0(e, t, S0(), [-0.15, 0.6, 0], [-0.2, 0.5, 0.17]), O((a) => {
      e.add(c(new g(0.15, 0.012, 0.2), C("book_cover", 3870026, 0.7), [a * 0.075, 0.54, 0.28], [0, 0, -a * 0.18])), e.add(c(new g(0.14, 0.02, 0.18), n, [a * 0.07, 0.555, 0.28], [0, 0, -a * 0.18])), e.add(c(new g(0.08, 4e-3, 0.012), o, [a * 0.07, 0.568, 0.24], [0, 0, -a * 0.18])), e.add(c(new g(0.06, 4e-3, 0.012), o, [a * 0.07, 0.568, 0.29], [0, 0, -a * 0.18]));
    }), e.add(c(new b(0.012, 0.18, 6), C("quill", 16118015, 0.6), [0.14, 0.66, 0.3], [0.3, 0, -0.5])), e.add(c(new m(0.016, 8, 6), o, [0.1, 0.58, 0.29]));
    for (let a = 0; a < 3; a++) {
      const i = a / 3 * Math.PI * 2;
      e.add(c(new S(0.03, 6e-3, 4, 4), o, [Math.cos(i) * 0.3, 0.75 + a * 0.05, Math.sin(i) * 0.3]));
    }
  },
  thief({ body: e, main: t, accent: s }) {
    const o = C("razor_steel", 15134197, 0.18, 0.9);
    N0(e, A0(), A0(), g0(), { x: 0.08, hip: 0.3, knee: 0.16, bend: 0.06, r: 0.045, spread: 0.03 }), e.add(c(Me([[0.24, 0.14], [0.22, 0.2], [0.17, 0.4], [0.15, 0.55], [0.1, 0.62]], 6, 0.035), t, [0, 0, 0.02], [0.25, 0, 0])), e.add(c(new m(0.13, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.78), t, [0, 0.66, 0.12], [-0.6, 0, 0], [1, 1.1, 1.15])), e.add(c(new m(0.09, 14, 10), J(), [0, 0.64, 0.17], void 0, [1, 1, 0.7])), e.add(c(new m(0.085, 14, 10, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.48), A0(), [0, 0.645, 0.18], void 0, [1, 1, 0.8])), i0(e, U(f0("#facc15", 16436245), 1.5), 0.665, 0.275, 0.034, 0.016, 0.6), y0(e, t, A0(), g0(), [0.15, 0.52, 0.1], [0.23, 0.4, 0.16], [0.22, 0.33, 0.27], 0.035), e.add(c(J0(0.24, 0.04, 0.01, 0.07, 0.025), o, [0.22, 0.34, 0.3], [1.3, 0, 0])), e.add(c(new g(0.07, 0.016, 0.02), X0(), [0.22, 0.34, 0.29], [1.3, 0, 0])), y0(e, t, A0(), g0(), [-0.15, 0.52, 0.1], [-0.21, 0.38, 0.12], [-0.2, 0.3, 0.16], 0.035), e.add(c(new m(0.075, 14, 10), s, [-0.21, 0.22, 0.16], void 0, [1, 0.95, 1])), e.add(c(new b(0.04, 0.05, 12), s, [-0.21, 0.31, 0.16])), e.add(c(new S(0.03, 7e-3, 6, 14), g0(), [-0.21, 0.29, 0.16], [Math.PI / 2, 0, 0]));
  },
  shaman({ body: e, main: t, accent: s }) {
    const o = U(9684477, 1.8), n = C("copper", 12611642, 0.35, 0.8);
    ue(e, t, s, { hem: 0.26 }), e.add(c(k0(de(0.14, 0.17, 0.05), 0.03), s, [0, 0.75, 0.13])), O((a) => e.add(c(new g(0.04, 0.014, 0.02), J(), [a * 0.035, 0.77, 0.15], [0, 0, a * 0.25]))), i0(e, o, 0.77, 0.155, 0.035, 0.01, 0.6);
    for (let a = -2; a <= 2; a++)
      e.add(c(new b(0.025, 0.22, 8), a % 2 ? s : C("feather_white", 15067115, 0.8), [a * 0.045, 0.9, 0.04], [-0.2, 0, -a * 0.28], [1, 1, 0.35]));
    P0(e, t, S0(), [0.15, 0.6, 0], [0.24, 0.5, 0.1]), P0(e, t, S0(), [-0.15, 0.6, 0], [-0.22, 0.48, 0.12]), e.add(z(he(), [0.24, 0.04, 0.08], [0.24, 0.92, 0.08], 0.016, 0.02));
    for (let a = 0; a < 5; a++) e.add(c(new S(0.026, 6e-3, 6, 14), n, [0.24, 0.72 + a * 0.035, 0.08], [Math.PI / 2, 0, 0]));
    e.add(c(new r.IcosahedronGeometry(0.065, 0), o, [0.24, 0.99, 0.08])), e.add(c(new S(0.08, 6e-3, 4, 20), o, [0.24, 0.99, 0.08], [0.6, 0.3, 0]));
  },
  crab({ body: e, main: t, accent: s }) {
    const o = U(16639626, 1.2);
    e.add(c(Y([[1e-3, 0.02], [0.2, 0.02], [0.27, 0.12], [0.3, 0.22], [0.27, 0.3], [0.16, 0.36], [1e-3, 0.38]], 26), t, [0, 0, -0.02], void 0, [1.3, 1, 1.05]));
    for (const [n, a] of [[0.14, 0.275], [0.22, 0.3], [0.3, 0.27]])
      e.add(c(new S(a, 0.016, 6, 30), s, [0, n, -0.02], [Math.PI / 2, 0, 0], [1.3, 1, 1]));
    e.add(c(new g(0.06, 0.06, 0.32), s, [0, 0.36, -0.02])), O((n) => {
      e.add(...q(t, [n * 0.1, 0.3, 0.2], [n * 0.12, 0.44, 0.26], 0.018, 0.015)), e.add(c(new m(0.036, 12, 10), o, [n * 0.12, 0.45, 0.27])), e.add(c(new m(0.016, 8, 6), J(), [n * 0.12, 0.45, 0.295], void 0, [1, 1, 0.5])), y0(e, t, t, s, [n * 0.24, 0.2, 0.12], [n * 0.36, 0.24, 0.26], [n * 0.34, 0.22, 0.4], 0.034), e.add(c(new b(0.055, 0.2, 8), s, [n * 0.36, 0.22, 0.5], [Math.PI / 2, 0, -n * 0.25])), e.add(c(new b(0.04, 0.15, 7), t, [n * 0.31, 0.19, 0.48], [Math.PI / 2, 0, n * 0.2])), e.add(c(new m(0.02, 8, 6), J(), [n * 0.36, 0.22, 0.6]));
      for (const a of [0.1, -0.03, -0.16])
        e.add(...q(t, [n * 0.2, 0.18, a], [n * 0.36, 0.27, a + 0.02], 0.024, 0.02)), e.add(z(s, [n * 0.36, 0.27, a + 0.02], [n * 0.47, 0, a - 0.02], 0.02, 0.011)), e.add(c(new m(0.016, 8, 6), s, [n * 0.47, 0.012, a - 0.02]));
    });
  },
  swarm({ body: e, main: t, accent: s }) {
    const o = T("swarm_wing", () => new r.MeshStandardMaterial({ color: 14870768, transparent: !0, opacity: 0.55, roughness: 0.2, side: r.DoubleSide, depthWrite: !1 })), n = U(15680580, 1.1);
    for (let a = 0; a < 6; a++) {
      const i = a / 6 * Math.PI * 2, d = new r.Group();
      d.position.set(Math.cos(i) * 0.22, 0.44 + a % 3 * 0.12, Math.sin(i) * 0.22), d.rotation.y = i + Math.PI / 2, d.add(
        c(new m(0.032, 10, 8), t, [0, 0, 0], void 0, [1, 0.9, 1.1]),
        c(new m(0.04, 10, 8), a % 2 === 0 ? t : s, [0, 0, -0.055], void 0, [0.85, 0.85, 1.5]),
        c(new m(0.02, 8, 6), J(), [0, 6e-3, 0.036]),
        c(new m(7e-3, 6, 5), n, [0.011, 0.012, 0.05]),
        c(new m(7e-3, 6, 5), n, [-0.011, 0.012, 0.05]),
        c(Fe(0.1, 0.05, 2, 6e-3), o, [0.02, 0.03, 0], [0.25, 0, 0.3]),
        c(Fe(0.1, 0.05, 2, 6e-3), o, [-0.02, 0.03, 0], [0.25, Math.PI, 0.3])
      ), e.add(d);
    }
  },
  mire_sovereign({ body: e, main: t, accent: s }) {
    const o = U(8702998, 1.2);
    e.add(c(new m(0.46, 24, 18), t, [0, 0.36, 0], void 0, [1.1, 0.82, 1.1]));
    for (let a = 0; a < 7; a++) {
      const i = a / 7 * Math.PI * 2 + 0.3, d = 0.36 + a % 2 * 0.06;
      e.add(c(new m(0.13 + a % 3 * 0.025, 14, 10), t, [Math.cos(i) * d, 0.18 + a % 2 * 0.05, Math.sin(i) * d], void 0, [1, 0.7, 1]));
    }
    O((a) => {
      e.add(c(new m(0.12, 14, 10), J(), [a * 0.17, 0.5, 0.34], void 0, [1, 1.1, 0.55])), e.add(c(new m(0.085, 14, 10), s, [a * 0.17, 0.5, 0.38], void 0, [1, 1.05, 0.6])), e.add(c(new m(0.035, 10, 8), o, [a * 0.17, 0.5, 0.44], void 0, [1, 1, 0.5])), e.add(c(new m(0.012, 8, 6), J(), [a * 0.2, 0.53, 0.46]));
    });
    const n = [
      [[0.32, 0.26, 0.18], 0.13],
      [[-0.3, 0.5, -0.15], 0.1],
      [[0.12, 0.7, -0.1], 0.07],
      [[-0.18, 0.2, 0.38], 0.06]
    ];
    for (const [a, i] of n) e.add(c(new m(i, 14, 10), s, a));
    for (let a = 0; a < 4; a++) {
      const i = a / 4 * Math.PI * 2 + 1.1, d = [Math.cos(i) * 0.3, 0.5, Math.sin(i) * 0.3], l = [Math.cos(i) * 0.58, 0.04, Math.sin(i) * 0.58];
      e.add(z(t, d, l, 0.05, 0.035)), e.add(c(new m(0.045, 10, 8), s, [l[0], 0.045, l[2]], void 0, [1, 0.55, 1]));
    }
    for (let a = 0; a < 5; a++) {
      const i = a / 5 * Math.PI * 2;
      e.add(c(new b(0.035, 0.14, 8), s, [Math.cos(i) * 0.14, 0.8, Math.sin(i) * 0.14]));
    }
  },
  evil_eye({ body: e, main: t, accent: s }) {
    const o = a0();
    e.add(c(new m(0.32, 24, 18), t, [0, 0.56, 0])), e.add(c(new S(0.33, 0.045, 8, 28, Math.PI), o, [0, 0.56, 0.02])), e.add(c(new m(0.17, 16, 12), s, [0, 0.56, 0.24], void 0, [1, 1, 0.45])), e.add(c(new S(0.17, 0.018, 8, 24), J(), [0, 0.56, 0.245])), e.add(c(new m(0.06, 14, 10), J(), [0, 0.56, 0.34], void 0, [0.35, 1.5, 0.5])), e.add(c(new m(0.022, 8, 6), U(16777215, 1.2), [0.07, 0.64, 0.33]));
    for (let n = 0; n < 3; n++) {
      const a = (n - 1) * 0.3, i = [a, 0.03, -0.34 - (n === 1 ? 0.04 : 0)];
      e.add(...q(t, [a * 0.4, 0.3, -0.12], i, 0.05, 0.018)), e.add(c(new m(0.03, 10, 8), s, [i[0], 0.03, i[2]]));
    }
  },
  vaelor({ body: e, main: t, accent: s }) {
    const o = U(16707722, 0.8);
    e.add(c(new r.IcosahedronGeometry(0.46, 1), t, [0, 0.72, 0], void 0, [1, 1.15, 0.9])), e.add(c(new m(0.2, 14, 12), s, [0, 0.74, 0.34])), e.add(c(new S(0.2, 0.02, 8, 24), J(), [0, 0.74, 0.36])), e.add(c(new m(0.07, 14, 10), J(), [0, 0.74, 0.5], void 0, [0.45, 1.5, 0.5])), e.add(c(new m(0.025, 8, 6), o, [0.06, 0.78, 0.5]));
    const n = [
      [[0.12, 0.74, 0.36], 0.35],
      [[-0.3, 0.9, 0.2], -0.6],
      [[0.28, 0.5, 0.22], 0.9]
    ];
    for (const [a, i] of n) e.add(c(new g(0.03, 0.5, 0.03), s, a, [0, 0, i]));
    e.add(c(new r.CylinderGeometry(0.34, 0.5, 0.16, 6), t, [0, 0.08, 0])), e.add(c(new S(0.4, 0.015, 6, 36), s, [0, 0.17, 0], [Math.PI / 2, 0, 0]));
    for (let a = 0; a < 6; a++) {
      const i = a / 6 * Math.PI * 2;
      e.add(c(new r.OctahedronGeometry(0.1, 0), s, [Math.cos(i) * 0.72, 0.6 + a % 2 * 0.3, Math.sin(i) * 0.72], [0, i, 0], [0.6, 1.4, 0.6]));
    }
  },
  mimic({ body: e }) {
    const { root: t, lid: s } = At({ mouth: !0 });
    s.rotation.x = bt, e.add(t), e.userData.mimicLid = s;
  },
  spark_automaton({ body: e, main: t, accent: s }) {
    const o = U(9684477, 1.4);
    e.add(c(new m(0.22, 18, 14), t, [0, 0.56, 0], void 0, [1, 0.8, 1])), e.add(c(new S(0.225, 0.025, 8, 36), s, [0, 0.56, 0], [Math.PI / 2, 0, 0])), e.add(c(new m(0.07, 14, 10), o, [0, 0.56, 0.2], void 0, [1, 1, 0.5])), e.add(c(new S(0.075, 0.012, 8, 20), s, [0, 0.56, 0.205]));
    for (let n = 0; n < 3; n++) {
      const a = n / 3 * Math.PI * 2 + 0.2;
      e.add(z(s, [0, 0.5, 0], [Math.cos(a) * 0.24, 0.42, Math.sin(a) * 0.24], 0.016, 0.012)), e.add(c(J0(0.14, 0.05, 0.012, 0.04), s, [Math.cos(a) * 0.2, 0.42, Math.sin(a) * 0.2], [Math.PI / 2, 0, a]));
    }
    e.add(c(new b(0.07, 0.14, 10), U(6333946, 1.1), [0, 0.36, 0], [Math.PI, 0, 0])), e.add(z(s, [0, 0.76, 0], [0, 0.92, 0], 0.03, 0.02));
    for (let n = 0; n < 3; n++) e.add(c(new S(0.035 + n * 8e-3, 8e-3, 6, 14), s, [0, 0.8 + n * 0.04, 0], [Math.PI / 2, 0, 0]));
    e.add(c(new m(0.045, 12, 10), o, [0, 0.94, 0]));
    for (let n = 0; n < 3; n++) {
      const a = n / 3 * Math.PI * 2 + 0.5;
      e.add(z(o, [0, 0.94, 0], [Math.cos(a) * 0.1, 1, Math.sin(a) * 0.1], 5e-3, 3e-3));
    }
  },
  slime({ body: e, main: t, accent: s }) {
    e.add(c(Y([[0.3, 0], [0.34, 0.08], [0.33, 0.18], [0.26, 0.3], [0.17, 0.4], [0.08, 0.46], [1e-3, 0.48]], 28), t, [0, 0, 0], void 0, [1.1, 1, 1.1])), e.add(c(new m(0.11, 14, 12), s, [0, 0.2, 0.02])), e.add(c(new m(0.065, 10, 8), we(), [0.08, 0.16, -0.05], [0.4, 0.3, 0.2], [0.9, 1, 1.05])), e.add(z(we(), [-0.11, 0.1, 0.06], [-0.03, 0.22, -0.06], 0.014, 0.012));
    for (const o of [-0.09, 0.09])
      e.add(c(new m(0.06, 12, 10), s, [o, 0.3, 0.27])), e.add(c(new m(0.03, 10, 8), J(), [o, 0.3, 0.31], void 0, [1, 1, 0.6]));
    e.add(z(t, [0.22, 0.1, 0], [0.42, 0.03, 0.1], 0.07, 0.05)), e.add(c(new m(0.05, 10, 8), t, [0.42, 0.03, 0.1], void 0, [1, 0.6, 1]));
    for (let o = 0; o < 5; o++) {
      const n = o / 5 * Math.PI * 2 + 0.4;
      e.add(c(new m(0.055, 10, 8), t, [Math.cos(n) * 0.33, 0.025, Math.sin(n) * 0.33], void 0, [1, 0.6, 1]));
    }
  },
  spinner({ body: e, main: t, accent: s }) {
    const o = U(15680580, 1.2);
    e.add(c(new m(0.22, 16, 12), t, [0, 0.3, -0.18], void 0, [1, 0.85, 1.2]));
    for (const a of [-0.3, -0.18, -0.06]) e.add(c(new m(0.04, 8, 6), s, [0, 0.42, a], void 0, [1.4, 0.5, 1]));
    e.add(c(new m(0.12, 14, 10), t, [0, 0.26, 0.1], void 0, [1, 0.85, 1.05]));
    const n = [
      [0.04, 0.3, 0.2],
      [0.09, 0.31, 0.18],
      [0.02, 0.34, 0.18],
      [0.06, 0.36, 0.14]
    ];
    for (const [a, i, d] of n)
      for (const l of [-1, 1]) e.add(c(new m(0.016, 8, 6), o, [l * a, i, d]));
    O((a) => {
      e.add(c(new b(0.022, 0.09, 6), s, [a * 0.035, 0.18, 0.22], [Math.PI - 0.6, 0, a * 0.1]));
      for (let i = 0; i < 4; i++) {
        const d = 0.12 - i * 0.1;
        e.add(...q(t, [a * 0.13, 0.3, d], [a * 0.33, 0.4, d], 0.018, 0.016)), e.add(z(t, [a * 0.33, 0.4, d], [a * 0.46, 0, d - 0.04], 0.016, 9e-3)), e.add(c(new m(0.014, 8, 6), s, [a * 0.46, 0.01, d - 0.04]));
      }
    });
  },
  cultist_acolyte(e) {
    const { body: t, main: s, accent: o } = e, n = U(12616956, 1.4), a = C("cultist_robe", 3868516, 0.85);
    ue(t, a, o, { hem: 0.25 }), i0(t, n, 0.76, 0.16, 0.032, 0.012, 0.5), P0(t, a, S0(), [0.14, 0.6, 0], [0.22, 0.5, 0.16]), P0(t, a, S0(), [-0.14, 0.6, 0], [-0.2, 0.44, 0.1]), t.add(c(new m(0.06, 12, 10), n, [0.22, 0.54, 0.18]));
  },
  clockwork_repairer({ body: e, main: t, accent: s }) {
    const o = C("brass", 11962938, 0.36, 0.8), n = a0(), a = U(3718648, 1.4);
    for (const i of [0.6, Math.PI - 0.6, -Math.PI / 2]) {
      const d = Math.cos(i), l = Math.sin(i);
      e.add(...q(n, [d * 0.12, 0.36, l * 0.12], [d * 0.27, 0.3, l * 0.27], 0.032, 0.034)), e.add(z(o, [d * 0.27, 0.3, l * 0.27], [d * 0.25, 0.04, l * 0.25], 0.028, 0.016)), e.add(c(new I(0.035, 0.055, 0.04, 12), n, [d * 0.25, 0.02, l * 0.25]));
    }
    e.add(c(Y([[0.06, 0.28], [0.15, 0.32], [0.2, 0.42], [0.2, 0.54], [0.15, 0.64], [0.07, 0.67]], 22), t)), e.add(c(wt(0.225, 14, 0.035), o, [0, 0.4, 0], [Math.PI / 2, 0, 0])), e.add(c(new S(0.198, 0.016, 8, 28), s, [0, 0.55, 0], [Math.PI / 2, 0, 0])), e.add(c(new I(0.055, 0.055, 0.03, 16), o, [0, 0.48, 0.195], [Math.PI / 2, 0, 0])), e.add(c(new I(0.042, 0.042, 0.034, 16), we(), [0, 0.48, 0.198], [Math.PI / 2, 0, 0])), e.add(c(new g(7e-3, 0.036, 6e-3), n, [8e-3, 0.488, 0.217], [0, 0, -0.6])), e.add(c(new I(0.05, 0.06, 0.06, 14), n, [0, 0.69, 0])), e.add(c(new m(0.115, 18, 14), t, [0, 0.79, 0], void 0, [1.05, 0.88, 1])), e.add(c(new I(0.068, 0.076, 0.07, 18), o, [0, 0.79, 0.1], [Math.PI / 2, 0, 0])), e.add(c(new m(0.052, 14, 10), a, [0, 0.79, 0.132], void 0, [1, 1, 0.5])), e.add(c(new g(0.13, 0.018, 0.08), n, [0, 0.862, 0.105], [0.35, 0, 0])), e.add(z(n, [0.07, 0.87, -0.03], [0.1, 1, -0.06], 7e-3), c(new m(0.016, 8, 6), a, [0.1, 1.01, -0.06])), e.add(c(new m(0.055, 14, 10), o, [0.21, 0.58, 0])), e.add(...q(n, [0.23, 0.57, 0.01], [0.31, 0.45, 0.08], 0.032, 0.03)), e.add(z(o, [0.31, 0.45, 0.08], [0.29, 0.45, 0.26], 0.03, 0.022)), e.add(z(n, [0.29, 0.45, 0.25], [0.28, 0.45, 0.33], 0.018, 0.011)), e.add(c(new b(0.024, 0.09, 10), a, [0.277, 0.45, 0.375], [Math.PI / 2, 0, 0])), e.add(c(new I(0.06, 0.06, 0.24, 16), o, [0.02, 0.56, -0.2], [0, 0, 0.15])), e.add(z(g0(), [0.06, 0.66, -0.19], [0.25, 0.64, -0.08], 0.012), z(g0(), [0.25, 0.64, -0.08], [0.31, 0.47, 0.07], 0.012)), e.add(c(new m(0.055, 14, 10), o, [-0.21, 0.58, 0])), e.add(...q(n, [-0.23, 0.57, 0.01], [-0.31, 0.44, 0.07], 0.032, 0.03)), e.add(z(o, [-0.31, 0.44, 0.07], [-0.3, 0.42, 0.21], 0.028, 0.022)), e.add(c(new g(0.03, 0.2, 0.022), q0(), [-0.3, 0.46, 0.25], [0.35, 0, 0])), O((i) => e.add(c(new g(0.024, 0.075, 0.024), q0(), [-0.3 + i * 0.03, 0.585, 0.295], [0.35, 0, -i * 0.25])));
  },
  scavenger({ body: e, main: t, accent: s }) {
    const o = U(16436245, 1.2), n = C("gremlin_rag", 5914672, 0.92), a = C("gremlin_claw", 2762272, 0.6);
    O((d) => {
      e.add(...q(t, [d * 0.07, 0.29, -0.01], [d * 0.13, 0.18, 0.06], 0.046, 0.036)), e.add(z(t, [d * 0.13, 0.18, 0.06], [d * 0.1, 0.05, 0], 0.034, 0.024)), e.add(c(new m(0.042, 10, 8), t, [d * 0.105, 0.028, 0.045], void 0, [0.9, 0.6, 1.9]));
      for (let l = -1; l < 2; l++) e.add(c(new b(0.01, 0.035, 5), a, [d * 0.105 + l * 0.022, 0.018, 0.13], [Math.PI / 2, 0, 0]));
    }), e.add(c(new m(0.13, 16, 12), t, [0, 0.36, 0.03], [0.25, 0, 0], [1, 1.12, 0.95])), e.add(c(Me([[0.165, 0.24], [0.15, 0.31], [0.142, 0.4], [0.115, 0.49], [0.06, 0.53]], 6, 0.022, 20), n, [0, 0, 0.01], [0.16, 0, 0])), e.add(c(new S(0.163, 0.013, 6, 22), s, [0, 0.335, 0.045], [Math.PI / 2 + 0.16, 0, 0]));
    const i = [0, 0.62, 0.13];
    e.add(z(t, [0, 0.49, 0.04], [0, 0.58, 0.1], 0.055, 0.05)), e.add(c(new m(0.125, 18, 14), t, i, void 0, [1.12, 0.88, 0.95])), e.add(c(new m(0.085, 14, 10), t, [0, 0.565, 0.18], void 0, [1.15, 0.6, 0.85])), e.add(c(new g(0.17, 0.03, 0.05), t, [0, 0.67, 0.21], [0.35, 0, 0])), e.add(c(new b(0.032, 0.14, 10), t, [0, 0.605, 0.29], [Math.PI / 2 + 0.35, 0, 0])), i0(e, o, 0.643, 0.228, 0.056, 0.024, 0.85), O((d) => e.add(c(new m(8e-3, 6, 5), J(), [d * 0.054, 0.642, 0.245], void 0, [0.7, 1.3, 0.6]))), e.add(c(new g(0.13, 0.026, 0.02), J(), [0, 0.563, 0.243]));
    for (let d = 0; d < 5; d++) e.add(c(new b(0.011, d === 0 || d === 4 ? 0.042 : 0.026, 4), ze(), [(d - 2) * 0.027, d % 2 ? 0.573 : 0.556, 0.256], [d % 2 ? Math.PI : 0, 0, 0]));
    O((d) => {
      e.add(c(new b(0.062, 0.26, 10), t, [d * 0.24, 0.67, 0.08], [-0.2, 0, -d * 1.2], [1, 1, 0.38])), e.add(c(new b(0.036, 0.19, 8), C("gremlin_ear", 11889237, 0.8), [d * 0.225, 0.665, 0.1], [-0.2, 0, -d * 1.2], [1, 1, 0.3]));
    }), e.add(c(new S(0.022, 5e-3, 6, 14), X0(), [0.29, 0.655, 0.09], [0, 0.6, 0])), e.add(...q(t, [-0.13, 0.48, 0.03], [-0.24, 0.42, 0.06], 0.036, 0.03)), e.add(z(t, [-0.24, 0.42, 0.06], [-0.15, 0.55, 0], 0.029, 0.024), c(new m(0.036, 10, 8), t, [-0.14, 0.56, -0.01])), e.add(...q(t, [0.13, 0.48, 0.03], [0.25, 0.36, 0.08], 0.036, 0.03)), e.add(z(t, [0.25, 0.36, 0.08], [0.24, 0.34, 0.25], 0.028, 0.023), c(new m(0.034, 10, 8), t, [0.24, 0.34, 0.26]));
    for (let d = -1; d < 2; d++) e.add(z(t, [0.24 + d * 0.018, 0.345, 0.275], [0.24 + d * 0.036, 0.35, 0.335], 0.011, 8e-3), c(new b(9e-3, 0.034, 5), a, [0.24 + d * 0.04, 0.35, 0.35], [Math.PI / 2, 0, -d * 0.25]));
    e.add(c(new m(0.17, 16, 12), s, [0.01, 0.45, -0.17], [0, 0, 0.1], [1.05, 1.1, 0.95])), e.add(c(new m(0.1, 12, 10), s, [0.09, 0.36, -0.21]), c(new m(0.085, 12, 10), s, [-0.09, 0.39, -0.22])), e.add(c(new b(0.075, 0.13, 12), s, [-0.06, 0.64, -0.12], [Math.PI - 0.35, 0, 0.45])), e.add(c(new S(0.036, 0.012, 6, 16), g0(), [-0.045, 0.61, -0.13], [Math.PI / 2 - 0.35, 0.3, 0])), e.add(c(new g(0.09, 0.09, 0.012), n, [0.06, 0.47, -0.335], [0.1, 0, 0.3])), e.add(c(new I(0.03, 0.022, 0.07, 12), X0(), [-0.02, 0.72, -0.13], [0.3, 0, 0.3])), e.add(c(new m(0.022, 8, 6), U(16007006, 0.7), [-0.09, 0.7, -0.1]));
  },
  necromancer(e) {
    const { body: t, main: s, accent: o } = e, n = U(11032055, 1.5), a = C("necro_robe", 1973067, 0.85);
    ue(t, a, we(), { hem: 0.27 }), i0(t, n, 0.78, 0.16, 0.032, 0.013, 0.6), P0(t, a, we(), [0.15, 0.6, 0], [0.24, 0.48, 0.16]), t.add(z(a0(), [0.24, 0.05, 0.16], [0.24, 0.85, 0.16], 0.018, 0.015)), t.add(c(new m(0.055, 10, 8), we(), [0.24, 0.9, 0.16])), t.add(c(new m(0.045, 10, 8), n, [0.24, 0.98, 0.16]));
  },
  hollow({ body: e }) {
    const t = C("hollow_cloth", 1381151, 0.96, 0, { side: r.DoubleSide }), s = C("hollow_inner", 328713, 1), o = C("hollow_wisp", 1775656, 1, 0, { transparent: !0, opacity: 0.6, depthWrite: !1 }), n = U(13095678, 1.7);
    e.add(c(Y([[0.2, 0.16], [0.17, 0.32], [0.14, 0.52], [0.17, 0.72], [0.12, 0.84], [0.07, 0.88]], 22), t)), e.add(c(new m(0.13, 18, 14), t, [0, 0.95, -0.02], [0.2, 0, 0], [0.95, 1.2, 1])), e.add(c(new m(0.1, 16, 12), s, [0, 0.93, 0.055], void 0, [0.85, 1.1, 0.75])), i0(e, n, 0.945, 0.128, 0.032, 0.011), O((a) => {
      e.add(z(t, [a * 0.15, 0.74, 0], [a * 0.23, 0.46, 0.08], 0.05, 0.034)), e.add(z(t, [a * 0.23, 0.46, 0.08], [a * 0.2, 0.2, 0.19], 0.03, 0.014));
      for (let i = -1; i < 2; i++) e.add(z(s, [a * 0.2, 0.2, 0.19], [a * 0.2 + i * 0.03, 0.08, 0.23], 9e-3, 4e-3));
    });
    for (let a = 0; a < 7; a++) {
      const i = a / 7 * Math.PI * 2;
      e.add(c(new b(0.06, 0.26, 8), o, [Math.cos(i) * 0.15, 0.11, Math.sin(i) * 0.15], [Math.PI + Math.sin(i) * 0.35, 0, -Math.cos(i) * 0.35]));
    }
  },
  arcane_ward({ body: e, main: t, accent: s }) {
    const o = U(16777215, 1);
    e.add(c(new r.CylinderGeometry(0.18, 0.24, 0.12, 6), t, [0, 0.06, 0])), e.add(c(new S(0.2, 0.012, 6, 30), s, [0, 0.125, 0], [Math.PI / 2, 0, 0])), e.add(c(new r.OctahedronGeometry(0.2, 0), s, [0, 0.6, 0], void 0, [0.8, 1.4, 0.8])), e.add(c(new m(0.05, 10, 8), o, [0, 0.6, 0])), e.add(c(new S(0.32, 0.03, 6, 24), t, [0, 0.6, 0], [Math.PI / 2.6, 0, 0]));
    for (let n = 0; n < 6; n++) {
      const a = n / 6 * Math.PI * 2;
      e.add(c(new m(0.014, 8, 6), s, [Math.cos(a) * 0.32, 0.6 + Math.sin(a) * 0.32 * 0.2, Math.sin(a) * 0.32]));
    }
    for (let n = 0; n < 3; n++) {
      const a = n / 3 * Math.PI * 2;
      e.add(c(new r.TetrahedronGeometry(0.06, 0), s, [Math.cos(a) * 0.4, 0.6 + (n - 1) * 0.08, Math.sin(a) * 0.4], [0, a, 0]));
    }
  }
};
function on(e, t, s) {
  return { roll: Math.PI / 2.2, breath: s ? 0 : Math.sin(e * 1.8 + t) * 0.025 };
}
const Ct = {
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
}, Se = (e) => e < 0 ? 0 : e > 1 ? 1 : e, mt = (e) => 1 - Math.pow(1 - e, 3), me = (e) => -(Math.cos(Math.PI * e) - 1) / 2;
function nn(e, t, s = !1) {
  t = Se(t);
  const { impactAt: o } = Ct[e], n = o * 0.72, a = s ? 1.35 : 1, i = s ? 0.28 : 0.16, d = o + (1 - o) * i;
  let l, u, h;
  if (t < n)
    u = "windup", l = -0.28 * mt(t / n), h = 0;
  else if (t < o) {
    u = "strike";
    const P = me((t - n) / (o - n));
    l = -0.28 + (a + 0.28) * P, h = P;
  } else if (t < d) {
    u = "contact";
    const P = (t - o) / (1 - o);
    l = a, h = 1 - me(P);
  } else {
    u = "recover";
    const P = (t - o) / (1 - o);
    l = a * (1 - me((P - i) / (1 - i))), h = 1 - me(P);
  }
  let M = 0, w = 0, f = 0, p = 0, y = 0, v = 0, k = 0, _ = 0;
  const x = u === "windup" ? mt(t / n) : u === "strike" ? 1 - h : 0, A = u === "contact" || u === "recover";
  switch (e) {
    case "arc":
      f = 0.55 * (x + h), p = 1.65 * x - 1.75 * h, M = 0.12 * h - 0.08 * x, k = -0.34 * x + 0.42 * h, _ = -0.22 * x + 0.34 * h, y = 0.22 * x - 0.15 * h, v = 0.25 * x - 0.3 * h;
      break;
    case "smash":
      {
        const P = A ? Math.sin(Math.PI * (t - o) / (1 - o)) : 0;
        f = -2.1 * x + 1.72 * h + 0.32 * P, M = -0.24 * x + 0.32 * h + 0.08 * P, w = 0.08 * x - 0.03 * P, k = -0.14 * x + 0.1 * h + 0.04 * P, _ = -0.16 * x + 0.28 * h + 0.06 * P, y = 0.35 * x - 0.2 * h, v = -0.2 * h;
      }
      break;
    case "thrust":
      f = -0.38 * x + 1.52 * h, M = 0.16 * h - 0.07 * x, k = -0.18 * x + 0.16 * h, _ = -0.18 * x + 0.44 * h, y = 0.18 * x, v = -0.28 * h;
      break;
    case "jab2": {
      const P = A ? Math.sin(Se((t - o) / (1 - o) / 0.6) * Math.PI) : 0;
      f = 1.15 * Math.max(h, P) - 0.32 * x, p = -0.35 * h + 0.35 * P, M = 0.11 * Math.max(h, P), k = 0.22 * Math.max(h, P) - 0.14 * x, _ = 0.26 * Math.max(h, P) - 0.12 * x, y = 0.28 * h, v = 0.22 * P, A && (l = Math.max(l, P * a));
      break;
    }
    case "unarmed": {
      const P = A ? Math.sin(Math.PI * (t - o) / (1 - o)) * 0.4 : 0;
      f = -0.45 * x + 1.35 * h + 0.2 * P, p = 0.25 * x - 0.38 * h, M = -0.06 * x + 0.18 * h, k = -0.32 * x + 0.48 * h + 0.1 * P, _ = -0.2 * x + 0.38 * h, y = 0.42 * h, v = 0.36 * h;
      break;
    }
    case "draw":
      f = -0.62 * x + 0.22 * h, p = -0.18 * x, M = -0.09 * x + 0.04 * h, l *= 0.4, k = -0.28 * x + 0.1 * h, _ = -0.16 * x + 0.08 * h, y = -0.3 * x + 0.12 * h, v = 0.25 * x;
      break;
    case "flick":
      f = -0.58 * x + 1.65 * h, p = 0.22 * x - 0.28 * h, M = -0.05 * x + 0.09 * h, w = 0.03 * x, k = -0.18 * x + 0.24 * h, y = 0.15 * x;
      break;
    case "bite":
      M = -0.22 * x + 0.44 * h, w = -0.045 * h, _ = -0.12 * x + 0.32 * h;
      break;
    case "cast":
      f = -0.95 * x + 0.85 * h, M = -0.22 * x + 0.14 * h, w = 0.11 * x + 0.04 * h, l *= 0.5, k = -0.1 * x + 0.14 * h, y = -0.45 * x + 0.3 * h, v = -0.2 * x + 0.2 * h;
      break;
    default:
      f = 1.35 * h - 0.4 * x, M = -0.14 * x + 0.22 * h, _ = -0.15 * x + 0.3 * h;
  }
  return { reach: l, pitch: M, lift: w, twist: k, stance: _, weaponX: f, weaponZ: p, offhandX: y, offhandY: v, phase: u };
}
function an(e, t, s) {
  return t ? s ? "draw" : "flick" : e === "unarmed" || e === "fist" ? "unarmed" : e === "sword" || e === "rapier" ? "arc" : e === "spear" || e === "glaive" ? "thrust" : e === "axe" || e === "mace" || e === "hammer" || e === "greatsword" ? "smash" : e === "dagger" ? "jab2" : "lunge";
}
const po = /* @__PURE__ */ new Set(["rat", "albino_rat", "fetid_rat", "swarm", "bat", "crab", "silt_lurker", "spinner", "mimic", "scorpio", "gnoll", "dwarf_ghoul", "slime", "scavenger"]), mo = /* @__PURE__ */ new Set(["brute", "golem", "ironclad_colossus", "gaol_bulwark", "burning_fist", "mire_sovereign"]), go = /* @__PURE__ */ new Set([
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
]), yo = /* @__PURE__ */ new Set(["skeleton", "shade_duelist", "razor_phantom"]), vo = /* @__PURE__ */ new Set(["prison_guard", "chain_binder"]), Io = /* @__PURE__ */ new Set(["thief", "monk_enemy"]);
function sn(e, t) {
  return t ? go.has(e) ? "cast" : "draw" : po.has(e) ? "bite" : mo.has(e) ? "smash" : yo.has(e) ? "arc" : vo.has(e) ? "thrust" : Io.has(e) ? "jab2" : "lunge";
}
const Po = {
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
function xo(e) {
  return Po[e] ?? "flesh";
}
function rn(e) {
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
function cn(e) {
  const t = e.toLowerCase(), s = xo(e);
  return s === "bone" || t.includes("skeleton") || t.includes("bone") ? { style: "crumble", particleKind: "bone_scatter" } : t === "spark_automaton" || t === "ironclad_colossus" || t.includes("automaton") || t.includes("clockwork") || t.includes("dm") ? { style: "crumble", particleKind: "spark_short" } : s === "spirit" || t.includes("shadow") || t.includes("wraith") || t.includes("phantom") || t.includes("shade") || t.includes("void") ? { style: "dissolve", particleKind: "shadow_wisp" } : s === "stone" ? { style: "crumble", particleKind: "crumble" } : s === "ooze" || t === "swarm" || t === "bat" || t === "spinner" || t.endsWith("rat") ? { style: "collapse", particleKind: "slime_pool" } : { style: "topple", particleKind: "topple" };
}
function dn(e, t, s) {
  t = Se(t);
  const o = (d, l) => Se((t - d) / (l - d)), n = (d) => Math.sin(Math.PI * d) ** 2, a = 0.22 * me(o(0, 0.3)), i = me(o(0.78, 1));
  switch (e) {
    case "collapse": {
      const d = o(0.04, 0.4) ** 1.6, l = n(o(0, 0.4)), u = n(o(0.38, 0.56));
      return { pitch: -0.12 * l, roll: 0.5 * s * d, sink: 0.1 * l - 0.06 * d - 0.25 * i, scaleXZ: 1 + 0.35 * d + 0.08 * u, scaleY: 1 - 0.7 * d - 0.08 * u - 0.05 * i, slide: a * 0.8, spin: 0.35 * s * d };
    }
    case "crumble": {
      const d = Math.sin(t * 90) * 0.05 * o(0, 0.06) * (1 - o(0.2, 0.32)), l = o(0.12, 0.3) ** 2, u = o(0.34, 0.56) ** 2, h = n(o(0.56, 0.68)) * 0.04;
      return { pitch: -0.1 * l - 0.25 * u, roll: d + s * (0.08 * l + 0.26 * u), sink: -0.12 * l - 0.18 * u + h - 0.3 * i, scaleXZ: 1 + 0.16 * u, scaleY: 1 - 0.14 * l - 0.44 * u, slide: a * 0.3, spin: 0.2 * s * u };
    }
    case "dissolve": {
      const d = me(t), l = n(o(0, 0.7));
      return { pitch: -0.2 * d, roll: 0.06 * s * l, sink: 0.3 * d, scaleXZ: 1 - 0.9 * d, scaleY: 1 + 0.28 * l - 0.55 * d * d, slide: a * 0.6, spin: 2.2 * d * d };
    }
    default: {
      const d = n(o(0, 0.24)), l = o(0.14, 0.5) ** 2.2, u = n(o(0.5, 0.64));
      return { pitch: -0.16 * d - Math.PI / 2 * l + 0.13 * u, roll: s * (0.05 * d + 0.25 * l), sink: -0.03 * d - 0.1 * l - 0.34 * i, scaleXZ: 1, scaleY: 1, slide: a, spin: 0.25 * s * l };
    }
  }
}
function ln(e) {
  return e === "collapse" ? 0.4 : e === "crumble" ? 0.56 : 0.5;
}
function hn(e, t) {
  const s = e === "dissolve" ? 0.9 : e === "crumble" ? 1.05 : e === "collapse" ? 0.85 : 1.15;
  return t ? s * 1.5 : s;
}
function wn(e, t, s = !1) {
  return e.hit ? e.damage <= 0 || t && s && e.damage <= 1 ? "block" : e.crit ? "crit" : "hit" : t ? "dodge" : "miss";
}
const Ee = { cruise: 10, accel: 62, brake: 78, snapDist: 4.2 }, un = 1.5;
function Mn(e, t, s = 1, o = !1) {
  const n = e.targetX - e.curX, a = e.targetZ - e.curZ, i = Math.hypot(n, a);
  if (i < 1e-4 || o || i > Ee.snapDist)
    return e.curX = e.targetX, e.curZ = e.targetZ, e.vel = 0, 0;
  const d = Math.max(0.5, s), l = Math.max(Ee.cruise * d, i * 12 * d), u = Ee.brake * d * d, h = Math.min(l, Math.sqrt(2 * u * i) + 0.6 * d);
  let M = e.vel ?? 0;
  const w = h - M;
  M += w > 0 ? Math.min(w, Ee.accel * d * d * t) : Math.max(w, -u * t), M = Math.max(0, M);
  let f = M * t;
  return f >= i ? (f = i, e.curX = e.targetX, e.curZ = e.targetZ) : (e.curX += n / i * f, e.curZ += a / i * f), e.vel = M, e.stride = ((e.stride ?? 0) + f * Math.PI) % (Math.PI * 2), f;
}
function fn(e, t = 1) {
  return Se((e ?? 0) / (Ee.cruise * Math.max(0.5, t) * 0.55));
}
function pn(e, t, s, o) {
  const n = Math.sin(e) * Math.max(0, Math.min(1, t));
  return !s || o ? { left: n * 0.5, right: -n * 0.5 } : { left: n > 0 ? n * 0.82 : n * 0.34, right: n < 0 ? -n * 0.82 : -n * 0.34 };
}
function mn(e, t, s, o) {
  let n = t - e;
  n = Math.atan2(Math.sin(n), Math.cos(n));
  const a = o * s, i = Math.abs(n) <= a ? n : Math.sign(n) * Math.max(a, Math.abs(n) * Math.min(1, s * 14));
  return e + i;
}
const _o = {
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
function gn(e) {
  return _o[e] ?? null;
}
function yn(e) {
  return e.isAlly ? "calm" : e.aiState === "sleeping" ? "sleeping" : e.aiState === "fleeing" ? "fleeing" : e.maxHp > 0 && e.hp / e.maxHp < 0.35 ? "hurt" : e.aiState === "hunting" ? "hunting" : "calm";
}
function vn(e) {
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
function In(e) {
  return Math.sin(Math.PI * Se(e));
}
const So = 0.17;
function ko(e, t) {
  const s = new r.Group();
  s.name = "bowString";
  const o = T("hero_bowstring", () => new r.MeshStandardMaterial({ color: 15067115, roughness: 0.5 })), n = (l) => {
    const u = new r.Group();
    return u.position.set(...l), u.add(z(o, [0, 0, 0], [0, -1, 0], 4e-3, 4e-3, 5)), u;
  };
  s.add(n(e), n(t));
  const a = new r.Group(), i = T("bow_arrow_shaft", () => new r.MeshStandardMaterial({ color: 11569755, roughness: 0.8 })), d = T("bow_arrow_head", () => new r.MeshStandardMaterial({ color: 13358561, roughness: 0.4, metalness: 0.5 }));
  return a.add(c(new I(7e-3, 7e-3, 0.34, 6), i, [0, 0, 0.17], [Math.PI / 2, 0, 0])), a.add(c(new b(0.016, 0.05, 6), d, [0, 0, 0.365], [Math.PI / 2, 0, 0])), s.add(a), To(s, 0), s;
}
function To(e, t) {
  const [s, o, n] = e.children, a = (s.position.y + o.position.y) / 2, i = s.position.z - So * t;
  for (const d of [s, o]) {
    const l = a - d.position.y, u = i - d.position.z;
    d.scale.y = Math.hypot(l, u), d.rotation.x = Math.atan2(-u, -l);
  }
  n.visible = t > 0.04, n.position.set(0, a, i);
}
function Pn(e) {
  const t = Ct.draw.impactAt;
  if (e <= 0 || e >= 1) return 0;
  if (e < t) return 1 - Math.pow(1 - Math.min(1, e / (t * 0.72)), 3);
  const s = (e - t) / (1 - t);
  return -0.16 * Math.sin(s * Math.PI * 4) * Math.pow(1 - s, 2);
}
const gt = {
  outCubic: (e) => 1 - Math.pow(1 - e, 3),
  inOutSine: (e) => -(Math.cos(Math.PI * e) - 1) / 2,
  /** 0 → 1 → 0 over t in [0, 1], peaking at `peak` */
  pulse: (e, t = 0.35) => e < t ? gt.outCubic(e / t) : 1 - gt.inOutSine((e - t) / (1 - t))
};
let Ve = null;
function bo() {
  if (Ve) return Ve;
  const e = document.createElement("canvas");
  e.width = 64, e.height = 64;
  const t = e.getContext("2d");
  return t.fillStyle = "#93c5fd", t.font = "bold 34px system-ui, sans-serif", t.textAlign = "center", t.textBaseline = "middle", t.fillText("zZ", 32, 34), Ve = new r.CanvasTexture(e), Ve;
}
let tt = null, ot = null, nt = null;
function Go(e) {
  if (e === "alert" && tt) return tt;
  if (e === "lost" && ot) return ot;
  if (e !== "alert" && e !== "lost" && nt) return nt;
  const t = document.createElement("canvas");
  t.width = 64, t.height = 64;
  const s = t.getContext("2d");
  s.font = "900 44px system-ui, sans-serif", s.textAlign = "center", s.textBaseline = "middle", s.lineWidth = 6, s.strokeStyle = "rgba(15,23,42,0.9)";
  const o = e === "alert" ? "!" : e === "lost" ? "…" : "?";
  s.strokeText(o, 32, 34), s.fillStyle = e === "alert" ? "#ef4444" : e === "lost" ? "#94a3b8" : "#facc15", s.fillText(o, 32, 34);
  const n = new r.CanvasTexture(t);
  return e === "alert" ? tt = n : e === "lost" ? ot = n : nt = n, n;
}
const yt = /* @__PURE__ */ new Map();
function xn(e) {
  const t = yt.get(e);
  if (t) return t;
  const s = document.createElement("canvas");
  s.width = 64, s.height = 64;
  const o = s.getContext("2d");
  o.fillStyle = "rgba(12,10,9,0.78)", o.beginPath(), o.arc(32, 32, 26, 0, Math.PI * 2), o.fill();
  const n = {
    melee: "#f87171",
    ranged: "#fb923c",
    charge: "#ef4444",
    pull: "#c084fc",
    recover: "#4ade80",
    stunned: "#facc15",
    flee: "#e7e5e4"
  };
  o.strokeStyle = n[e], o.fillStyle = n[e], o.lineWidth = 3, o.beginPath(), o.arc(32, 32, 26, 0, Math.PI * 2), o.stroke(), o.lineWidth = 6, o.lineCap = "round", o.beginPath(), e === "melee" ? (o.moveTo(19, 19), o.lineTo(45, 45), o.moveTo(45, 19), o.lineTo(19, 45), o.stroke()) : e === "ranged" ? (o.moveTo(17, 32), o.lineTo(45, 32), o.moveTo(36, 22), o.lineTo(46, 32), o.lineTo(36, 42), o.stroke()) : e === "charge" ? (o.font = "900 34px system-ui, sans-serif", o.textAlign = "center", o.textBaseline = "middle", o.fillText("!!", 32, 34)) : e === "pull" ? (o.lineWidth = 5, o.ellipse(25, 32, 9, 6, 0, 0, Math.PI * 2), o.moveTo(48, 32), o.ellipse(39, 32, 9, 6, 0, 0, Math.PI * 2), o.stroke()) : e === "recover" || e === "stunned" ? (o.lineWidth = 4, o.arc(32, 32, 12, 0, Math.PI * 2), o.stroke(), o.beginPath(), o.arc(32, 32, 4.5, 0, Math.PI * 2), o.fill()) : (o.moveTo(18, 22), o.lineTo(28, 32), o.lineTo(18, 42), o.moveTo(32, 22), o.lineTo(42, 32), o.lineTo(32, 42), o.stroke());
  const a = new r.CanvasTexture(s);
  return yt.set(e, a), a;
}
let Be = null;
function Ao() {
  if (Be) return Be;
  if (typeof document > "u") return null;
  const e = document.createElement("canvas");
  e.width = 64, e.height = 64;
  const t = e.getContext("2d");
  if (!t) return null;
  const s = t.createRadialGradient(32, 32, 2, 32, 32, 31);
  return s.addColorStop(0, "rgba(3, 5, 10, 0.78)"), s.addColorStop(0.42, "rgba(3, 5, 10, 0.52)"), s.addColorStop(0.74, "rgba(4, 7, 12, 0.18)"), s.addColorStop(1, "rgba(4, 7, 12, 0.0)"), t.fillStyle = s, t.fillRect(0, 0, 64, 64), Be = new r.CanvasTexture(e), Be.needsUpdate = !0, Be;
}
const Co = new r.PlaneGeometry(0.92, 0.92);
let Re = null;
function zo() {
  if (Re) return Re;
  const e = Ao();
  return Re = new r.MeshBasicMaterial({
    color: 16777215,
    map: e,
    transparent: !0,
    opacity: e ? 0.92 : 0.42,
    depthWrite: !1,
    polygonOffset: !0,
    polygonOffsetFactor: -1
  }), Re.userData.shared = !0, Re;
}
const Bo = "torchworn_shade_v3", je = /* @__PURE__ */ new WeakMap();
let Ue = null;
function Ro() {
  return Ue || (Ue = new r.RingGeometry(0.17, 0.24, 24), Ue.userData.shared = !0), Ue;
}
function zt(e, t) {
  const s = e.userData.shade ?? {}, o = { rim: t.rim ?? s.rim, ao: t.ao ?? s.ao };
  e.userData.shade = o;
  let n = je.get(e);
  if (n) {
    n.uAoStrength.value = o.ao ? 1 : 0, o.rim ? (n.uRimColor.value.setHex(o.rim.color), n.uRimStrength.value = o.rim.strength) : n.uRimStrength.value = 0;
    return;
  }
  n = {
    uAoStrength: { value: o.ao ? 1 : 0 },
    uRimColor: { value: new r.Color(o.rim?.color ?? 0) },
    uRimStrength: { value: o.rim?.strength ?? 0 }
  }, je.set(e, n), e.onBeforeCompile = (a) => {
    const i = je.get(e);
    a.uniforms.uAoStrength = i.uAoStrength, a.uniforms.uRimColor = i.uRimColor, a.uniforms.uRimStrength = i.uRimStrength, a.vertexShader = `varying float vTwWorldY;
` + a.vertexShader.replace(
      "#include <project_vertex>",
      `#include <project_vertex>
  vTwWorldY = (modelMatrix * vec4(transformed, 1.0)).y;`
    ), a.fragmentShader = `varying float vTwWorldY;
uniform float uAoStrength;
uniform vec3 uRimColor;
uniform float uRimStrength;
` + a.fragmentShader.replace(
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
  }, e.customProgramCacheKey = () => Bo, e.needsUpdate = !0;
}
function xe(e, t = 10405354, s = 0.34) {
  return zt(e, { rim: { color: t, strength: s } }), e;
}
function u0(e) {
  return e.traverse((t) => {
    const s = t;
    if (!s.isMesh) return;
    const o = Array.isArray(s.material) ? s.material : [s.material];
    for (const n of o) {
      const a = n;
      !a.isMeshStandardMaterial || a.userData.noAo || a.userData.shade?.ao && je.has(a) || zt(a, { ao: !0 });
    }
  }), e;
}
function re(e = 1) {
  const t = new r.Mesh(Co, zo());
  return t.rotation.x = -Math.PI / 2, t.position.y = 0.022, t.scale.setScalar(e), t.renderOrder = 1, t;
}
function _n(e, t, s, o) {
  const n = e.quaternion.clone().invert();
  t.position.set(s - e.position.x, 0.03 - e.position.y, o - e.position.z).applyQuaternion(n), t.quaternion.copy(n);
}
function Lo() {
  const e = new r.Shape();
  e.moveTo(-2.5, -2.5), e.lineTo(2.5, -2.5), e.lineTo(2.5, 2.5), e.lineTo(-2.5, 2.5), e.closePath();
  const t = new r.Path();
  t.moveTo(-2.4, -2.4), t.lineTo(-2.4, 2.4), t.lineTo(2.4, 2.4), t.lineTo(2.4, -2.4), t.closePath(), e.holes.push(t);
  const s = new r.ShapeGeometry(e);
  s.rotateX(-Math.PI / 2);
  const o = new r.Mesh(s, new r.MeshBasicMaterial({ color: 16436245, transparent: !0, opacity: 0.28, depthWrite: !1, side: r.DoubleSide }));
  return o.name = "wardenAura", o.position.y = 0.03, o;
}
function B0(e, t = []) {
  const s = new Set(t.filter(Boolean)), o = /* @__PURE__ */ new Map();
  for (const n of e.children) {
    const a = n;
    if (!a.isMesh || s.has(a) || a.children.length > 0 || Array.isArray(a.material) || Object.keys(a.userData).length > 0) continue;
    const i = o.get(a.material) ?? [];
    i.push(a), o.set(a.material, i);
  }
  for (const [n, a] of o) {
    if (a.length < 2) continue;
    const i = [];
    for (const M of a) {
      M.updateMatrix();
      let w = M.geometry.index ? M.geometry.toNonIndexed() : M.geometry.clone();
      for (const f of Object.keys(w.attributes))
        f !== "position" && f !== "normal" && f !== "uv" && w.deleteAttribute(f);
      w.attributes.uv || w.setAttribute("uv", new r.BufferAttribute(new Float32Array(w.attributes.position.count * 2), 2)), w.applyMatrix4(M.matrix), i.push(w);
    }
    const d = Ft(i, !1);
    for (const M of i) M.dispose();
    if (!d) continue;
    const l = a.some((M) => M.castShadow);
    for (const M of a) e.remove(M);
    const u = /* @__PURE__ */ new Set();
    e.traverse((M) => {
      const w = M.geometry;
      w && u.add(w);
    });
    for (const M of a) u.has(M.geometry) || M.geometry.dispose();
    const h = new r.Mesh(d, n);
    h.castShadow = l, h.receiveShadow = a.some((M) => M.receiveShadow), h.userData.mergedParts = a.length, e.add(h);
  }
}
function Sn(e) {
  const t = e.equipment?.weapon?.templateId ?? "", s = e.equipment?.armor?.tier ?? 1, o = e.equipment?.armor?.glyph ?? "", n = /shield/i.test(t), a = e.heroClass === "warrior" || n || (e.shield ?? 0) > 0, i = e.heroClass === "warrior" || s >= 3, d = e.heroClass === "warrior" || e.heroClass === "rogue" || e.heroClass === "huntress" || s >= 2 || !!o, l = !!e.runRelics?.some((w) => /lantern/i.test(w)), u = !!e.inventory?.some((w) => /lantern/i.test(w.templateId ?? "")), h = l || u || e.heroClass === "cleric" || e.torchState === "bright", M = e.torchState !== "doused";
  return {
    hasShield: a,
    hasHelm: i,
    hasCloak: d,
    hasLantern: h,
    lanternLit: M,
    shieldTier: Math.max(1, s),
    subclass: e.subclass
  };
}
function kn(e = "warrior", t, s = 3718648, o) {
  const n = new r.Group(), a = new r.Group();
  a.rotation.order = "YXZ";
  const i = re(1);
  n.add(i, a);
  const d = {
    warrior: { primary: 7307153, secondary: 10367530, accent: 3718648 },
    mage: { primary: 3753849, secondary: 1976635, accent: 6333946 },
    rogue: { primary: 3359061, secondary: 1973038, accent: 8490232 },
    huntress: { primary: 2976335, secondary: 6045747, accent: 4906624 },
    duelist: { primary: 7419466, secondary: 3359061, accent: 16020150 },
    cleric: { primary: 14870768, secondary: 9584654, accent: 16436245 }
  }, l = d[e] ?? d.warrior, u = t?.armor?.tier ?? 1, h = {
    1: { color: l.primary, metalness: 0.12, roughness: 0.72 },
    2: { color: 8145441, metalness: 0.18, roughness: 0.65 },
    3: { color: 9016479, metalness: 0.55, roughness: 0.56 },
    4: { color: 6582398, metalness: 0.68, roughness: 0.49 },
    5: { color: 11714247, metalness: 0.8, roughness: 0.42 }
  }, M = h[u] ?? h[1], w = xe(
    new r.MeshStandardMaterial({
      color: u >= 2 ? M.color : l.primary,
      roughness: M.roughness,
      metalness: M.metalness
    }),
    12244722,
    0.3
  ), f = xe(
    new r.MeshStandardMaterial({ color: l.secondary, roughness: 0.8 }),
    11586792,
    0.24
  ), p = new r.MeshStandardMaterial({ color: 15122072, roughness: 0.7 }), y = xe(
    new r.MeshStandardMaterial({ color: 11188162, roughness: 0.48, metalness: 0.72 }),
    13361397,
    0.24
  ), v = new r.MeshStandardMaterial({
    color: l.accent,
    emissive: l.accent,
    emissiveIntensity: 0.75,
    roughness: 0.25
  }), k = l0("hero_boot", "leather", 3810840, { roughness: 0.86 }), _ = (R) => {
    const W = new r.Group();
    W.position.set(R * 0.105, 0.24, 0);
    const H = new r.Mesh(new I(0.064, 0.056, 0.13, 10), f);
    H.position.set(0, -0.04, 0);
    const V = new r.Mesh(new m(0.052, 10, 8), u >= 2 || e === "warrior" ? y : w);
    V.position.set(0, -0.1, 0.018);
    const j = new r.Mesh(new I(0.056, 0.05, 0.11, 10), k);
    j.position.set(0, -0.16, 0);
    const Z = new r.Mesh(new I(0.066, 0.058, 0.032, 10), k);
    Z.position.set(0, -0.115, 0);
    const X = new r.Mesh(new m(0.052, 10, 8), k);
    X.scale.set(0.95, 0.56, 1.52), X.position.set(0, -0.215, 0.032);
    const w0 = new r.Mesh(new g(0.072, 0.035, 0.062), k);
    return w0.position.set(0, -0.222, -0.025), W.add(H, V, j, Z, X, w0), W;
  }, x = _(-1), A = _(1), P = 0.175 + (u - 1) * 0.014, B = c(
    Y([
      [P * 0.92, 0.25],
      [P * 0.84, 0.31],
      [P * 0.96, 0.42],
      [P * 1.16, 0.53],
      [P * 1.04, 0.6],
      [P * 0.45, 0.625]
    ], 16),
    w,
    [0, 0, 0],
    void 0,
    [1.06, 1, 0.86]
  ), L = l0("hero_belt", "leather", 3877404, { roughness: 0.85 }), E = l0("hero_buckle", "metal", 13938487, { roughness: 0.32, metalness: 0.82 }), D = new r.Mesh(new S(P * 0.88, 0.028, 8, 16), L);
  D.rotation.x = Math.PI / 2, D.scale.set(1.06, 0.88, 1), D.position.set(0, 0.275, 0);
  const G = new r.Mesh(new g(0.085, 0.062, 0.042), E);
  G.position.set(0, 0.275, P * 0.82);
  const F = new r.Mesh(new g(0.048, 0.36, P * 1.68), L);
  F.position.set(0, 0.44, 5e-3), F.rotation.z = 0.56;
  const o0 = new r.Group();
  o0.position.set(-P - 0.045, 0.52, 0.01), o0.rotation.z = 0.22;
  const $ = new r.Mesh(new m(0.056, 10, 8), w), n0 = new r.Mesh(new I(0.052, 0.046, 0.16, 10), w);
  n0.position.set(0, -0.07, 0);
  const e0 = new r.Mesh(new I(0.046, 0.04, 0.14, 10), f);
  e0.position.set(-0.01, -0.18, 0.04), e0.rotation.x = -0.35;
  const s0 = new r.Mesh(new I(0.048, 0.044, 0.036, 10), L);
  s0.position.set(-0.012, -0.22, 0.058), s0.rotation.x = -0.35;
  const v0 = new r.Mesh(new m(0.048, 10, 8), L);
  v0.name = "offHandGlove", v0.scale.set(0.92, 1.1, 1.15), v0.position.set(-0.015, -0.25, 0.075), o0.add($, n0, e0, s0, v0);
  const H0 = new r.Mesh(new I(0.068, 0.082, 0.09, 10), p);
  H0.position.set(0, 0.635, 0);
  const K = new r.Mesh(new m(0.15, 16, 12), p);
  K.scale.set(0.96, 1.04, 1.02), K.position.set(0, 0.755, 0);
  const c0 = new r.Mesh(new g(0.15, 0.026, 0.04), p);
  c0.position.set(0, 0.79, 0.125);
  const p0 = new r.Mesh(new b(0.022, 0.045, 6), p);
  p0.rotation.x = Math.PI / 2 - 0.2, p0.position.set(0, 0.75, 0.148);
  const R0 = T("hero_eye", () => new r.MeshBasicMaterial({ color: 1120295 })), b0 = new r.Mesh(new m(0.02, 8, 6), R0);
  b0.position.set(-0.052, 0.765, 0.132);
  const Q0 = b0.clone();
  if (Q0.position.x = 0.052, a.add(x, A, B, D, G, F, o0, H0, K, c0, p0, b0, Q0), u >= 2 || e === "warrior") {
    const R = new m(0.105 + (u - 1) * 8e-3, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65), W = new r.Mesh(R, u >= 3 || e === "warrior" ? y : w);
    W.scale.set(1.08, 0.85, 1.05), W.position.set(-P - 0.035, 0.57, 0), W.rotation.z = 0.25;
    const H = W.clone();
    H.position.x = P + 0.035, H.rotation.z = -0.25, a.add(W, H);
  }
  if (u >= 4 || e === "warrior") {
    let R;
    if (e === "warrior") {
      const V = new r.Shape();
      V.moveTo(-P * 0.83, 0.105), V.lineTo(P * 0.83, 0.105), V.lineTo(P * 0.97, 0.055), V.lineTo(P * 0.61, -0.087), V.lineTo(0, -0.12), V.lineTo(-P * 0.61, -0.087), V.lineTo(-P * 0.97, 0.055), V.closePath(), R = c(k0(V, 0.064, 0.012), y, [0, 0.46, P * 0.91]), F.scale.z = 0.18, F.position.z = P * 0.91 + 0.035;
    } else
      R = c(new I(P * 1.12, P * 0.92, 0.24, 10, 1, !1, -0.95, 1.9), y, [0, 0.46, 0.025]);
    const W = new r.Mesh(new g(0.12, 0.11, 0.045), y);
    W.position.set(-0.1, 0.21, 0.12), W.rotation.x = -0.15;
    const H = W.clone();
    H.position.x = 0.1, a.add(R, W, H);
  }
  if (u >= 5) {
    const R = new r.Mesh(new S(0.15, 0.025, 6, 12), E);
    R.rotation.x = Math.PI / 2, R.position.set(0, 0.88, 0), a.add(R);
  }
  const h0 = new r.Group();
  h0.position.set(P + 0.09, 0.46, 0.06);
  const j0 = new r.Mesh(new I(0.052, 0.046, 0.16, 10), w);
  j0.position.set(-0.02, 0.02, -0.02), j0.rotation.z = -0.18;
  const L0 = new r.Mesh(new I(0.048, 0.044, 0.036, 10), L);
  L0.position.set(-8e-3, -0.025, 8e-3), L0.rotation.x = 0.35;
  const N = new r.Mesh(new m(0.048, 10, 8), L);
  N.scale.set(0.92, 1.1, 1.15), N.position.set(0, -0.05, 0.03);
  const r0 = new r.Object3D();
  r0.name = "handTip", r0.position.set(0, 0.04, 0.24), h0.add(j0, L0, N, r0), a.add(h0);
  const t0 = t?.weapon?.templateId ?? "", D0 = t?.weapon?.level ?? 0, ge = t?.armor?.level ?? 0, ie = D0 >= 3 ? new r.MeshStandardMaterial({ color: 16707722, emissive: 16096779, emissiveIntensity: 0.75, metalness: 0.85, roughness: 0.2 }) : y;
  if (t0) {
    const R = Tt(t0), W = De({ templateId: t0, level: D0 });
    W.position.set(0, -0.03, 0.045), W.rotation.x = R === "staff" || R === "spear" || R === "glaive" ? 0.32 : R === "dagger" ? 0.78 : 0.55, h0.add(W);
  }
  let d0;
  if (e === "warrior") {
    const R = new r.Mesh(new m(0.178, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.68), y);
    R.position.set(0, 0.78, 0);
    const W = c(Y([[0.169, 0.79], [0.197, 0.797], [0.195, 0.826], [0.166, 0.834], [0.169, 0.79]], 14, -1.05, 2.1), E), H = new r.Mesh(new g(0.22, 0.042, 0.07), T("visor_slit", () => new r.MeshBasicMaterial({ color: 988970 })));
    H.position.set(0, 0.77, 0.145);
    const V = new r.Mesh(new g(0.055, 0.11, 0.11), y);
    V.position.set(-0.14, 0.7, 0.04);
    const j = V.clone();
    j.position.x = 0.14;
    const Z = new r.Mesh(new g(0.042, 0.06, 0.24), E);
    Z.position.set(0, 0.945, -0.02);
    const X = new r.Mesh(new I(0.022, 0.055, 0.24, 8), f);
    X.scale.set(0.6, 1, 1.35), X.rotation.x = -0.62, X.position.set(0, 1.01, -0.08);
    const w0 = new r.Mesh(new I(0.17, 0.26, 0.44, 8, 1, !0, Math.PI * 0.65, Math.PI * 0.7), f);
    if (w0.material = f.clone(), w0.material.side = r.DoubleSide, w0.name = "heroCape", w0.position.set(0, 0.39, -0.04), !t0) {
      const Y0 = new r.Group();
      Y0.position.set(0, -0.04, 0.04), Y0.rotation.x = 0.52;
      const ce = new r.Mesh(new m(0.032, 8, 6), E);
      ce.position.set(0, -0.1, 0);
      const oe = new r.Mesh(new I(0.022, 0.024, 0.12, 8), L);
      oe.position.set(0, -0.03, 0);
      const _0 = new r.Mesh(new g(0.19, 0.032, 0.045), E);
      _0.position.set(0, 0.035, 0);
      const I0 = new r.Mesh(new I(8e-3, 0.042, 0.5, 4), ie);
      I0.scale.set(1.2, 1, 0.38), I0.position.set(0, 0.29, 0), Y0.add(ce, oe, _0, I0), h0.add(Y0);
    }
    d0 = new r.Group(), d0.position.set(-0.31, 0.42, 0.2), d0.rotation.set(-0.32, -0.54, -0.14);
    const M0 = new r.Shape();
    M0.moveTo(-0.205, 0.165), M0.lineTo(-0.17, 0.205), M0.lineTo(0.17, 0.205), M0.lineTo(0.205, 0.165), M0.lineTo(0.194, -0.022), M0.lineTo(0.125, -0.145), M0.lineTo(0, -0.235), M0.lineTo(-0.125, -0.145), M0.lineTo(-0.194, -0.022), M0.closePath();
    const ee = new r.Mesh(new r.ExtrudeGeometry(M0, {
      depth: 0.048,
      bevelSize: 0.016,
      bevelThickness: 0.014,
      bevelSegments: 2
    }), y), V0 = new r.Mesh(new r.ShapeGeometry(M0), f);
    V0.scale.set(0.84, 0.85, 1), V0.position.z = 0.068;
    const m0 = new r.Mesh(new r.OctahedronGeometry(0.095), E);
    m0.scale.set(0.8, 1.18, 0.42), m0.position.set(0, 0.038, 0.066);
    const te = new r.Mesh(new r.OctahedronGeometry(0.061), v);
    te.scale.set(0.68, 1.1, 0.4), te.position.set(0, 0.038, 0.094), d0.add(ee, V0, m0, te);
    const $0 = new r.IcosahedronGeometry(0.017);
    for (const [Y0, ce] of [[-0.125, 0.135], [0.125, 0.135], [0, -0.155]]) {
      const oe = new r.Mesh($0, y);
      oe.position.set(Y0, ce, 0.064), d0.add(oe);
    }
    B0(d0), a.add(R, W, H, V, j, Z, X, w0, d0);
  } else if (e === "mage") {
    const R = T("mage_trim", () => new r.MeshStandardMaterial({
      color: 13935690,
      roughness: 0.42,
      metalness: 0.58
    })), W = T("mage_inner", () => new r.MeshStandardMaterial({
      color: 1975872,
      roughness: 0.85
    })), H = T("mage_leather", () => new r.MeshStandardMaterial({
      color: 5124642,
      roughness: 0.82
    })), V = new r.Mesh(new I(0.27, 0.31, 0.036, 14), w);
    V.position.set(0, 0.85, 0), V.rotation.x = 0.06;
    const j = new r.Mesh(new S(0.165, 0.024, 6, 14), R);
    j.rotation.x = Math.PI / 2, j.position.set(0, 0.88, 0);
    const Z = new r.Mesh(new r.OctahedronGeometry(0.036, 0), v);
    Z.position.set(0, 0.885, 0.175);
    const X = new r.Mesh(new b(0.17, 0.32, 12), w);
    X.position.set(0, 1.03, -0.02), X.rotation.x = -0.14;
    const w0 = new r.Mesh(new b(0.072, 0.19, 8), w);
    w0.position.set(0.04, 1.21, -0.09), w0.rotation.set(-0.55, 0, -0.25);
    const M0 = new r.Mesh(new I(0.145, 0.22, 0.3, 12), W);
    M0.position.set(0, 0.16, 0);
    const ee = new r.Mesh(new I(0.165, 0.265, 0.28, 12), w);
    ee.position.set(0, 0.17, 0);
    const V0 = new r.Mesh(new S(0.258, 0.014, 6, 16), R);
    V0.rotation.x = Math.PI / 2, V0.position.set(0, 0.04, 0);
    for (let _0 = 0; _0 < 5; _0++) {
      const I0 = _0 / 5 * Math.PI * 2 + 0.3, G0 = new r.Mesh(new I(0.02, 0.032, 0.26, 6), w);
      G0.position.set(Math.sin(I0) * 0.19, 0.16, Math.cos(I0) * 0.19), a.add(G0);
    }
    const m0 = new r.Mesh(new g(0.11, 0.44, 0.03), R);
    m0.position.set(0, 0.31, 0.165);
    const te = new r.Mesh(new I(0.19, 0.245, 0.13, 12), f);
    te.position.set(0, 0.61, 0);
    const $0 = new r.Mesh(new S(0.24, 0.012, 6, 14), R);
    $0.rotation.x = Math.PI / 2, $0.position.set(0, 0.55, 0);
    for (const _0 of [-1, 1]) {
      const I0 = new r.Mesh(new b(0.085, 0.2, 8), w);
      I0.position.set(_0 * 0.24, 0.44, 0.04), I0.rotation.z = _0 * 0.28;
      const G0 = new r.Mesh(new S(0.078, 0.011, 5, 10), R);
      G0.rotation.x = Math.PI / 2, G0.position.set(_0 * 0.26, 0.35, 0.04), _0 > 0 ? (I0.position.sub(h0.position), G0.position.sub(h0.position), h0.add(I0, G0)) : a.add(I0, G0);
    }
    const Y0 = new r.Mesh(new S(0.165, 0.024, 6, 12), H);
    Y0.rotation.x = Math.PI / 2, Y0.position.set(0, 0.34, 0);
    const ce = new r.Mesh(new I(0.025, 0.028, 0.085, 7), v);
    ce.position.set(-0.17, 0.28, 0.06);
    const oe = new r.Mesh(new g(0.07, 0.09, 0.05), H);
    if (oe.position.set(0.17, 0.28, 0.05), !t0) {
      const _0 = new r.Mesh(
        new I(0.024, 0.032, 0.96, 8),
        T("mage_staff", () => new r.MeshStandardMaterial({ color: 6044190, roughness: 0.82 }))
      );
      _0.position.set(0, 0.06, 0);
      const I0 = new r.Mesh(new I(0.036, 0.03, 0.09, 8), R);
      I0.position.set(0, 0.46, 0);
      const G0 = new r.Mesh(new g(0.018, 0.14, 0.018), R);
      G0.position.set(-0.055, 0.54, 0), G0.rotation.z = 0.26;
      const $e = G0.clone();
      $e.position.x = 0.055, $e.rotation.z = -0.26;
      const it = new r.Mesh(new r.OctahedronGeometry(0.092, 0), v);
      it.position.set(0, 0.57, 0);
      const Ke = new r.Mesh(new S(0.125, 0.014, 6, 14), R);
      Ke.position.set(0, 0.57, 0), Ke.rotation.x = 0.65;
      const Je = new r.Object3D();
      Je.name = "projectileTip", Je.position.set(0, 0.62, 0), h0.add(_0, I0, G0, $e, it, Ke, Je);
    }
    a.add(
      V,
      j,
      Z,
      X,
      w0,
      M0,
      ee,
      V0,
      m0,
      te,
      $0,
      Y0,
      ce,
      oe
    );
  } else if (e === "rogue") {
    const R = new r.Mesh(new m(0.188, 20, 14, Math.PI / 2 + 0.62, Math.PI * 2 - 1.24, 0, Math.PI * 0.84), w);
    R.scale.set(1.03, 1.02, 1.14), R.position.set(0, 0.77, -0.03);
    const W = new r.Mesh(new S(0.17, 0.015, 6, 16, Math.PI * 1.1), f);
    W.position.set(0, 0.77, 0.03), W.rotation.set(0.3, Math.PI / 2, 0);
    const H = new r.Mesh(new m(0.158, 18, 10, Math.PI * 0.12, Math.PI * 0.76, Math.PI * 0.52, Math.PI * 0.3), f);
    H.position.set(0, 0.75, 5e-3), a.add(H, W);
    const V = new r.Mesh(new b(0.135, 0.26, 10), w);
    V.rotation.x = -0.85, V.position.set(0, 0.76, -0.17);
    const j = new r.Mesh(Me([[0.27, 0.14], [0.22, 0.36], [0.16, 0.58]], 5, 0.022, 18), f);
    j.material = f.clone(), j.material.side = r.DoubleSide, j.scale.set(0.95, 1, 0.65), j.name = "heroCape", j.position.set(0, 0.02, -0.09);
    for (const X of [-0.05, 0.03]) {
      const w0 = new r.Mesh(new I(0.012, 0.01, 0.07, 6), y);
      w0.position.set(X, 0.44 - X * 0.5, P * 0.86), w0.rotation.z = -0.45, a.add(w0);
    }
    if (!t0) {
      const X = De({ templateId: "dagger", level: D0 });
      X.position.set(0, -0.03, 0.045), X.rotation.x = 0.78, h0.add(X);
    }
    const Z = new r.Mesh(new r.OctahedronGeometry(0.048, 0), v);
    Z.position.set(0, 0.52, P * 0.86), a.add(R, V, j, Z);
  } else if (e === "huntress") {
    const R = xe(new r.MeshStandardMaterial({ color: l.primary, roughness: 0.85 }), 12244722, 0.3), W = new r.Mesh(new m(0.182, 20, 14, Math.PI / 2 + 0.7, Math.PI * 2 - 1.4, 0, Math.PI * 0.74), R);
    W.position.set(0, 0.77, -0.02);
    const H = new r.Mesh(new b(0.072, 0.17, 12), R);
    H.position.set(0, 0.91, -0.15), H.rotation.x = -0.65;
    const V = new r.Mesh(Y([[0.21, 0.48], [0.18, 0.57], [0.12, 0.62]], 16), R.clone());
    V.name = "heroCape", a.add(H, V);
    const j = l0("hero_bow", "wood", 7029795, { roughness: 0.65 }), Z = new r.Group();
    Z.name = "huntressBow", Z.position.copy(v0.position), o0.add(Z);
    const X = [[0, 0.224, -0.12], [0, 0.14, -0.03], [0, 0, 0], [0, -0.14, -0.03], [0, -0.224, -0.12]];
    for (let m0 = 0; m0 < 4; m0++) Z.add(z(j, X[m0], X[m0 + 1], m0 === 0 || m0 === 3 ? 0.012 : 0.02, 0.02));
    for (const m0 of [X[0], X[4]]) Z.add(c(new m(0.016, 8, 6), v, m0));
    const w0 = new r.Mesh(new I(0.026, 0.026, 0.09, 12), L);
    Z.add(w0), B0(Z), Z.add(ko(X[0], X[4]));
    const M0 = new r.Object3D();
    M0.name = "projectileTip", M0.position.set(0, 0, 0.08), Z.add(M0);
    const ee = new r.Mesh(new I(0.058, 0.048, 0.36, 10), f);
    ee.position.set(0.11, 0.48, -0.18), ee.rotation.z = -0.35;
    const V0 = new r.Mesh(new S(0.056, 0.01, 6, 12), L);
    V0.position.set(0.17, 0.63, -0.18), V0.rotation.set(Math.PI / 2, 0, -0.35);
    for (const [m0, te] of [[-0.018, -0.01], [0.018, 0.01], [0, -0.022]]) {
      const $0 = new r.Mesh(new b(0.018, 0.08, 4), v);
      $0.position.set(0.18 + m0, 0.67, -0.18 + te), $0.rotation.z = -0.35, a.add($0);
    }
    a.add(W, ee, V0);
  } else if (e === "duelist") {
    const R = new r.Mesh(new I(0.165, 0.19, 0.12, 14), w);
    R.position.set(0, 0.87, 0);
    const W = new r.Mesh(new I(0.29, 0.3, 0.024, 16), w);
    W.position.set(0, 0.83, 0), W.rotation.z = -0.14;
    const H = new r.Mesh(new S(0.185, 0.016, 6, 16), E);
    H.rotation.x = Math.PI / 2, H.position.set(0, 0.845, 0);
    const V = new r.Mesh(new b(0.04, 0.3, 8), v);
    V.scale.set(0.6, 1, 1.4), V.position.set(-0.18, 0.99, -0.05), V.rotation.set(-0.2, 0, 0.48);
    const j = new r.Mesh(new I(0.16, 0.25, 0.46, 12, 1, !0, Math.PI * 0.65, Math.PI * 0.7), w);
    j.material = w.clone(), j.material.side = r.DoubleSide, j.name = "heroCape", j.position.set(0, 0.38, -0.04);
    const Z = new r.Mesh(new S(P * 0.92, 0.022, 6, 16), f);
    if (Z.rotation.set(Math.PI / 2 + 0.18, 0, 0), Z.scale.set(1.06, 0.88, 1), Z.position.set(0, 0.3, 0), !t0) {
      const X = De({ templateId: "rapier", level: D0 });
      X.position.set(0, -0.03, 0.045), X.rotation.x = 0.65, h0.add(X);
    }
    a.add(R, W, H, V, j, Z);
  } else {
    const R = new r.Mesh(new b(0.17, 0.34, 10), w);
    R.scale.set(0.95, 1, 0.8), R.position.set(0, 1, 0);
    const W = new r.Mesh(new S(0.165, 0.018, 6, 16), E);
    W.rotation.x = Math.PI / 2, W.scale.set(0.95, 0.8, 1), W.position.set(0, 0.855, 0);
    const H = new r.Mesh(new S(0.17, 0.016, 8, 18), v);
    H.position.set(0, 0.92, -0.11);
    const V = new r.Mesh(new g(0.1, 0.4, 0.028), f);
    V.position.set(0, 0.38, P * 0.86);
    const j = new r.Mesh(new g(0.15, 0.21, 0.055), f);
    j.position.set(-0.26, 0.44, 0.12);
    const Z = new r.Mesh(new g(0.03, 0.05, 0.065), E);
    if (Z.position.set(-0.26, 0.44, 0.12), !t0) {
      const X = De({ templateId: "mace", level: D0 });
      X.position.set(0, -0.03, 0.045), X.rotation.x = 0.55, h0.add(X);
    }
    a.add(R, W, H, V, j, Z);
  }
  let ke;
  (D0 >= 3 || ge >= 3) && (ke = Pe("upgrade", 15253865, 0.46, 0.55), ke.rotation.x = -Math.PI / 2, ke.position.y = 0.055, n.add(ke));
  const Te = new r.Mesh(
    new m(0.56, 20, 16),
    new r.ShaderMaterial({
      uniforms: {
        uColor: { value: new r.Color(s) },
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
  Te.position.set(0, 0.52, 0), Te.scale.set(0.86, 1.1, 0.86), Te.visible = !1, n.add(Te);
  const be = Pe("status", 16347926, 0.4, 0.78);
  be.rotation.x = -Math.PI / 2, be.position.y = 0.62, be.visible = !1, n.add(be);
  const Z0 = {
    hasShield: o?.hasShield ?? e === "warrior",
    hasHelm: o?.hasHelm ?? (e === "warrior" || u >= 3),
    hasCloak: o?.hasCloak ?? (e === "warrior" || e === "rogue" || e === "huntress" || u >= 2),
    hasLantern: o?.hasLantern ?? e === "cleric",
    lanternLit: o?.lanternLit ?? !0,
    shieldTier: o?.shieldTier ?? u
  };
  if (Z0.hasShield && !d0) {
    d0 = new r.Group(), d0.name = "equippedShield", d0.position.set(-0.3, 0.42, 0.19), d0.rotation.set(-0.28, -0.5, -0.12);
    const R = new r.Mesh(new I(0.2, 0.2, 0.036, 12), y);
    R.rotation.x = Math.PI / 2;
    const W = new r.Mesh(new I(0.16, 0.16, 0.042, 12), f);
    W.rotation.x = Math.PI / 2;
    const H = new r.Mesh(new m(0.055, 8, 6), E);
    H.position.z = 0.025, d0.add(R, W, H), a.add(d0);
  }
  if (Z0.hasHelm && e !== "warrior" && e !== "mage" && e !== "rogue" && e !== "huntress") {
    const R = new r.Mesh(new m(0.172, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), y);
    R.name = "equippedHelm", R.position.set(0, 0.78, 0);
    const W = new r.Mesh(new S(0.165, 0.014, 6, 14), E);
    W.rotation.x = Math.PI / 2, W.position.set(0, 0.79, 0), a.add(R, W);
  }
  if (Z0.hasCloak && e !== "warrior" && e !== "rogue" && e !== "huntress") {
    const R = new r.Mesh(new I(0.17, 0.26, 0.42, 8, 1, !0, Math.PI * 0.65, Math.PI * 0.7), f);
    R.name = "equippedCloak", R.material = f.clone(), R.material.side = r.DoubleSide, R.position.set(0, 0.38, -0.05), a.add(R);
  }
  if (Z0.hasLantern) {
    const R = new r.Group();
    R.name = "offhandLantern", R.position.set(-0.02, -0.27, 0.12);
    const W = l0("lantern_brass", "metal", 11831870, { roughness: 0.38, metalness: 0.78 }), H = dt(Z0.subclass), V = H ? new r.Color(H.lanternHue).getHex() : 16096779, j = new r.MeshStandardMaterial({
      color: Z0.lanternLit ? H ? new r.Color(H.lanternHue).getHex() : 16707722 : 4674921,
      emissive: Z0.lanternLit ? V : 0,
      emissiveIntensity: Z0.lanternLit ? 1.25 : 0,
      roughness: 0.3
    }), Z = new r.Mesh(new b(0.042, 0.036, 6), W);
    Z.position.y = 0.055;
    const X = new r.Mesh(new I(0.032, 0.032, 0.075, 6), j), w0 = new r.Mesh(new I(0.038, 0.04, 0.02, 6), W);
    w0.position.y = -0.045, R.add(Z, X, w0), o0.add(R);
  }
  const Ze = dt(Z0.subclass);
  if (Ze) {
    const R = new r.Color(Ze.auraColor).getHex(), W = new r.MeshStandardMaterial({
      color: R,
      emissive: R,
      emissiveIntensity: Ze.emissiveIntensity,
      roughness: 0.35,
      metalness: 0.45
    });
    for (const V of [-1, 1]) {
      const j = new r.Mesh(new m(0.072, 10, 8), W);
      j.scale.set(1.1, 0.65, 1), j.position.set(V * 0.21, 0.86, 0), a.add(j);
    }
    const H = new r.Mesh(
      new S(0.32, 0.016, 8, 24),
      new r.MeshBasicMaterial({ color: R, transparent: !0, opacity: 0.55 })
    );
    H.rotation.x = Math.PI / 2, H.position.y = 0.04, n.add(H);
  }
  return B0(a, [x, A, h0, d0]), u0(n), {
    root: n,
    body: a,
    shadow: i,
    leftLeg: x,
    rightLeg: A,
    weaponPivot: h0,
    shieldPivot: d0,
    shieldBarrier: Te,
    statusRing: be,
    upgradeGlow: ke,
    hitFlash: 0,
    lunge: { dx: 0, dz: 0, t: 0 },
    baseScale: 1,
    kind: e
  };
}
const vt = /* @__PURE__ */ new Map(), Bt = 3718648, Do = 15680580, Eo = 3800852;
function Wo(e) {
  return e.isAlly ? { color: Bt, visible: !0 } : { color: e.isBoss ? Eo : Do, visible: e.hp < e.maxHp || !!e.isBoss };
}
function Tn(e) {
  const t = new r.Group(), s = new r.Group();
  s.rotation.order = "YXZ";
  const o = re(e.isBoss ? 1.55 : 0.85);
  t.add(o, s);
  const n = e.kind === "brimstone_warden" ? Lo() : void 0;
  n && t.add(n);
  const a = `${e.kind}|${e.color}|${e.accentColor}`;
  let i = vt.get(a);
  i || (i = {
    main: xe(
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
    accent: xe(
      new r.MeshStandardMaterial({
        color: new r.Color(e.accentColor),
        emissive: e.kind === "mire_sovereign" || e.kind === "fetid_rat" ? new r.Color(e.accentColor) : new r.Color(0),
        emissiveIntensity: e.kind === "mire_sovereign" ? 0.9 : 0.35,
        roughness: 0.5
      }),
      11850480,
      0.24
    )
  }, i.main.userData.shared = !0, i.accent.userData.shared = !0, vt.set(a, i));
  const d = i.main, l = i.accent;
  if (!Mo({ body: s, main: d, accent: l, enemy: e })) if (e.kind === "rat" || e.kind === "albino_rat" || e.kind === "fetid_rat") {
    const G = T(`rat_dark_${e.kind}`, () => new r.MeshStandardMaterial({
      color: new r.Color(e.color).multiplyScalar(0.76),
      roughness: 0.88
    })), F = T("beast_tooth", () => new r.MeshStandardMaterial({ color: 16315363, roughness: 0.35 })), o0 = T("rat_eye", () => new r.MeshStandardMaterial({
      color: 15680580,
      emissive: 14427686,
      emissiveIntensity: 0.9,
      roughness: 0.2
    })), $ = new r.Mesh(new m(0.18, 10, 8), d);
    $.scale.set(1.08, 1.04, 1.15), $.position.set(0, 0.204, -0.09);
    const n0 = new r.Mesh(new m(0.15, 10, 8), d);
    n0.scale.set(0.88, 0.78, 1.05), n0.position.set(0, 0.16, 0.1);
    const e0 = new r.Mesh(new r.CapsuleGeometry(0.06, 0.18, 4, 8), G);
    e0.rotation.x = Math.PI / 2 - 0.12, e0.position.set(0, 0.327, -0.047);
    const s0 = new r.Mesh(new m(0.115, 10, 8), d);
    s0.scale.set(0.88, 0.74, 1.24), s0.position.set(0, 0.2, 0.26);
    const v0 = new r.Mesh(new b(0.083, 0.2, 6), d);
    v0.rotation.x = Math.PI / 2 + 0.08, v0.position.set(0, 0.19, 0.4);
    const H0 = new r.Mesh(new m(0.026, 6, 6), l);
    H0.position.set(0, 0.185, 0.485);
    const K = new r.Mesh(new b(0.013, 0.045, 4), F);
    K.rotation.x = Math.PI, K.position.set(-0.018, 0.14, 0.42);
    const c0 = K.clone();
    c0.position.x = 0.018;
    const p0 = new r.Mesh(new I(0.068, 0.056, 0.022, 8), l);
    p0.rotation.set(Math.PI / 2 - 0.35, 0.15, 0.34), p0.position.set(-0.095, 0.31, 0.22);
    const R0 = p0.clone();
    R0.position.x = 0.095, R0.rotation.y = -0.15, R0.rotation.z = -0.34;
    const b0 = new r.Mesh(new m(0.022, 6, 6), o0);
    b0.position.set(-0.058, 0.24, 0.33);
    const Q0 = b0.clone();
    Q0.position.x = 0.058;
    const h0 = new I(0.028, 0.022, 0.11, 6), j0 = new g(0.052, 0.024, 0.085);
    for (const t0 of [-1, 1]) {
      const D0 = new r.Mesh(h0, G);
      D0.position.set(t0 * 0.11, 0.08, 0.15), D0.rotation.x = 0.2;
      const ge = new r.Mesh(j0, l);
      ge.position.set(t0 * 0.11, 0.018, 0.18);
      const ie = new r.Mesh(h0, G);
      ie.position.set(t0 * 0.13, 0.09, -0.14), ie.rotation.x = -0.35;
      const d0 = new r.Mesh(j0, l);
      d0.position.set(t0 * 0.13, 0.018, -0.11), s.add(D0, ge, ie, d0);
    }
    const L0 = z(l, [0, 0.16, -0.255], [0.035, 0.095, -0.415], 0.029, 0.018, 6), N = z(l, [0.035, 0.095, -0.415], [0.135, 0.096, -0.54], 0.019, 0.012, 6), r0 = z(l, [0.135, 0.096, -0.54], [0.25, 0.145, -0.596], 0.013, 4e-3, 5);
    if (e.kind === "fetid_rat")
      for (const [t0, D0, ge, ie] of [[-0.07, 0.29, -0.06, 0.045], [0.08, 0.27, 0.04, 0.038], [0, 0.3, -0.14, 0.04]]) {
        const d0 = new r.Mesh(new m(ie, 7, 6), l);
        d0.position.set(t0, D0, ge), s.add(d0);
      }
    s.add($, n0, e0, s0, v0, H0, K, c0, p0, R0, b0, Q0, L0, N, r0);
  } else if (e.kind === "gnoll") {
    const G = T("hound_dark", () => new r.MeshStandardMaterial({
      color: new r.Color(e.color).multiplyScalar(0.68),
      roughness: 0.85
    })), F = T("hound_collar", () => new r.MeshStandardMaterial({
      color: 4138519,
      roughness: 0.88
    })), o0 = T("hound_stud", () => new r.MeshStandardMaterial({
      color: 9741240,
      metalness: 0.72,
      roughness: 0.35
    })), $ = T("beast_tooth", () => new r.MeshStandardMaterial({
      color: 16315363,
      roughness: 0.32
    })), n0 = T("hound_nose", () => new r.MeshStandardMaterial({
      color: 1841431,
      roughness: 0.45
    })), e0 = T("hound_eye", () => new r.MeshStandardMaterial({
      color: 16096779,
      emissive: 14251782,
      emissiveIntensity: 1.15,
      roughness: 0.18
    })), s0 = new r.Mesh(new m(0.175, 10, 8), d);
    s0.scale.set(0.86, 0.96, 1.25), s0.position.set(0, 0.39, 0.14);
    const v0 = new r.Mesh(new I(0.11, 0.135, 0.24, 8), d);
    v0.rotation.x = Math.PI / 2 + 0.12, v0.position.set(0, 0.36, -0.05);
    const H0 = new r.Mesh(new m(0.145, 10, 8), d);
    H0.scale.set(0.88, 0.92, 1.18), H0.position.set(0, 0.37, -0.2);
    for (let N = 0; N < 4; N++) {
      const r0 = new r.Mesh(new b(0.045 - N * 5e-3, 0.12 - N * 0.012, 5), G);
      r0.position.set(0, 0.54 - N * 0.028, 0.24 - N * 0.12), r0.rotation.x = -0.55 - N * 0.08, s.add(r0);
    }
    const K = new r.Mesh(new I(0.095, 0.125, 0.22, 8), d);
    K.rotation.x = 0.58, K.position.set(0, 0.47, 0.29);
    const c0 = new r.Mesh(new S(0.11, 0.024, 6, 12), F);
    c0.rotation.x = Math.PI / 2 - 0.58, c0.position.set(0, 0.47, 0.29), s.add(c0);
    for (let N = 0; N < 5; N++) {
      const r0 = N / 5 * Math.PI * 2, t0 = new r.Mesh(new b(0.014, 0.032, 4), o0);
      t0.position.set(Math.cos(r0) * 0.125, 0.47 + Math.sin(r0) * 0.06, 0.29 + Math.sin(r0) * 0.09), t0.rotation.z = -r0 + Math.PI / 2, s.add(t0);
    }
    const p0 = new r.Mesh(new m(0.12, 10, 8), d);
    p0.scale.set(0.92, 0.88, 1.12), p0.position.set(0, 0.55, 0.39);
    const R0 = new r.Mesh(new g(0.11, 0.085, 0.19), d);
    R0.position.set(0, 0.525, 0.53), R0.rotation.x = 0.08;
    const b0 = new r.Mesh(new g(0.088, 0.042, 0.16), G);
    b0.position.set(0, 0.455, 0.515), b0.rotation.x = 0.26;
    const Q0 = new r.Mesh(new g(0.05, 0.04, 0.04), n0);
    Q0.position.set(0, 0.54, 0.625);
    for (const N of [-1, 1]) {
      const r0 = new r.Mesh(new b(0.014, 0.052, 4), $);
      r0.rotation.x = Math.PI, r0.position.set(N * 0.036, 0.475, 0.585);
      const t0 = new r.Mesh(new b(0.011, 0.038, 4), $);
      t0.position.set(N * 0.028, 0.472, 0.56), s.add(r0, t0);
    }
    for (const N of [-1, 1]) {
      const r0 = new r.Mesh(new b(0.048, 0.16, 5), G);
      r0.position.set(N * 0.082, 0.66, 0.35), r0.rotation.set(-0.35, 0, -N * 0.28);
      const t0 = new r.Mesh(new b(0.026, 0.1, 4), l);
      t0.position.set(N * 0.082, 0.65, 0.37), t0.rotation.set(-0.3, 0, -N * 0.28), s.add(r0, t0);
    }
    const h0 = new r.Mesh(new m(0.024, 6, 6), e0);
    h0.position.set(-0.062, 0.58, 0.47);
    const j0 = h0.clone();
    j0.position.x = 0.062;
    for (const N of [-1, 1]) {
      s.add(...q(d, [N * 0.1, 0.38, 0.19], [N * 0.125, 0.21, 0.18], 0.062, 0.037)), s.add(z(G, [N * 0.125, 0.21, 0.18], [N * 0.125, 0.04, 0.235], 0.034, 0.025)), s.add(...q(d, [N * 0.095, 0.38, -0.2], [N * 0.135, 0.22, -0.16], 0.078, 0.042)), s.add(...q(G, [N * 0.135, 0.22, -0.16], [N * 0.135, 0.13, -0.28], 0.036, 0.027)), s.add(z(G, [N * 0.135, 0.13, -0.28], [N * 0.135, 0.03, -0.23], 0.027, 0.025));
      for (const r0 of [0.255, -0.205]) {
        s.add(c(new m(0.036, 10, 8), G, [N * 0.13, 0.024, r0], void 0, [0.95, 0.65, 1.45]));
        for (let t0 = -1; t0 < 2; t0++) s.add(c(new b(8e-3, 0.028, 4), n0, [N * 0.13 + t0 * 0.018, 0.016, r0 + 0.055], [Math.PI / 2, 0, 0]));
      }
    }
    const L0 = [[0, 0.41, -0.33], [0, 0.42, -0.45], [0, 0.49, -0.55], [0, 0.6, -0.59]];
    s.add(...q(d, L0[0], L0[1], 0.036, 0.031), ...q(G, L0[1], L0[2], 0.031, 0.026), z(G, L0[2], L0[3], 0.026, 4e-3)), s.add(s0, v0, H0, K, p0, R0, b0, Q0, h0, j0);
  } else {
    const G = new r.Mesh(new r.DodecahedronGeometry(0.3, 1), d);
    G.scale.set(1.1, 0.85, 1.1), G.position.set(0, 0.28, 0);
    const F = new r.Mesh(new r.OctahedronGeometry(0.14, 0), l);
    F.position.set(0, 0.32, 0.12), s.add(G, F);
  }
  s.scale.setScalar(e.scale);
  const u = new r.Box3().setFromObject(s).max.y, h = e.isBoss ? 1.45 : Math.min(1.05, Math.max(0.55, (Number.isFinite(u) ? u : 1) + 0.18));
  t.userData.overheadY = h;
  const M = /* @__PURE__ */ new Set(["spark_automaton", "arcane_ward", "burning_fist", "evil_eye", "vaelor", "swarm", "bat", "shard_caller", "hollow"]);
  t.userData.gait = M.has(e.kind) ? "hover" : "waddle";
  const w = new r.Mesh(
    new r.PlaneGeometry(0.62, 0.08),
    new r.MeshBasicMaterial({ color: 1118486, side: r.DoubleSide })
  );
  w.position.set(0, h, 0);
  const f = new r.Mesh(
    new r.PlaneGeometry(0.58, 0.055),
    new r.MeshBasicMaterial({ color: Wo(e).color, side: r.DoubleSide })
  );
  if (f.position.set(0, 0, 4e-3), w.add(f), e.isBoss) {
    const G = new r.MeshBasicMaterial({ color: 16436245, side: r.DoubleSide }), F = new r.CircleGeometry(0.075, 4);
    for (const o0 of [-1, 1]) {
      const $ = new r.Mesh(F, G);
      $.position.set(o0 * 0.345, 0, 6e-3), w.add($);
    }
  }
  t.add(w);
  let p, y, v, k;
  if (e.isBoss) {
    const G = new r.Color(e.accentColor || "#f59e0b");
    y = new r.Mesh(
      new r.IcosahedronGeometry(0.62 * e.scale, 1),
      new r.MeshBasicMaterial({ color: G.clone().lerp(new r.Color(16777215), 0.35), wireframe: !0, transparent: !0, opacity: 0.55, depthWrite: !1 })
    ), y.position.y = 0.55 * e.scale, y.visible = !1, t.add(y), v = new r.Group();
    const F = new r.OctahedronGeometry(0.085, 0), o0 = new r.MeshBasicMaterial({ color: G });
    for (let n0 = 0; n0 < 4; n0++) {
      const e0 = new r.Mesh(F, o0), s0 = n0 % 2 * Math.PI + (n0 > 1 ? Math.PI / 2 : 0);
      e0.position.set(Math.cos(s0) * 0.62 * e.scale, n0 > 1 ? 0.12 : 0, Math.sin(s0) * 0.62 * e.scale), e0.scale.set(0.7, 1.7, 0.7), e0.visible = !1, v.add(e0);
    }
    v.position.y = 0.72 * e.scale, t.add(v), k = Ot(e.kind, G.getHex(), e.scale), t.add(k), p = new r.Mesh(
      new r.RingGeometry(2.15, 2.45, 32),
      new r.MeshBasicMaterial({
        color: 3800852,
        side: r.DoubleSide,
        transparent: !0,
        opacity: 0.7,
        depthWrite: !1
      })
    ), p.rotation.x = -Math.PI / 2, p.position.y = 0.06, p.visible = !1, t.add(p);
    const $ = Pe("boss", new r.Color(e.accentColor || "#facc15"), 0.68, 0.6);
    $.rotation.x = -Math.PI / 2, $.position.y = 0.042, t.add($);
  }
  let _;
  e.isElite && !e.isBoss && (_ = Pe("elite", new r.Color(e.accentColor || "#facc15"), 0.48, 0.8), _.rotation.x = -Math.PI / 2, _.position.y = 0.05, t.add(_));
  const x = Pe("status", 16347926, 0.4, 0.78);
  x.rotation.x = -Math.PI / 2, x.position.y = 0.62, x.visible = !1, t.add(x);
  const A = new r.Sprite(
    new r.SpriteMaterial({ map: bo(), transparent: !0, opacity: 0.88, depthTest: !1, toneMapped: !1 })
  );
  A.position.set(0.22, e.isBoss ? 1.5 : h, 0), A.scale.set(0.38, 0.38, 1), A.visible = e.aiState === "sleeping", t.add(A);
  const P = new r.Sprite(
    new r.SpriteMaterial({ map: Go("alert"), transparent: !0, opacity: 0.95, depthTest: !1, toneMapped: !1 })
  );
  P.position.set(0, e.isBoss ? 1.8 : h + 0.27, 0), P.scale.set(0.42, 0.42, 1), P.visible = !1, t.add(P);
  const B = new r.Sprite(
    new r.SpriteMaterial({ transparent: !0, opacity: 0.95, depthTest: !1, toneMapped: !1 })
    // map set on first show
  );
  B.position.set(-0.26, e.isBoss ? 1.5 : h, 0), B.scale.set(0.36, 0.36, 1), B.visible = !1, B.renderOrder = 12, t.add(B);
  const L = Math.max(Number.isFinite(u) ? u + 0.09 : h - 0.04, h - 0.06), E = new r.Mesh(
    Ro(),
    new r.MeshBasicMaterial({
      color: 16347926,
      transparent: !0,
      opacity: 0.56,
      side: r.DoubleSide,
      depthWrite: !1,
      blending: r.AdditiveBlending
    })
  );
  E.rotation.x = -Math.PI / 2, E.position.set(0, L, 0), E.renderOrder = 11, E.visible = !1, t.add(E);
  const D = Pe("ally", Bt, 0.52, 0.95);
  return D.rotation.x = -Math.PI / 2, D.position.y = 0.052, D.visible = !!e.isAlly, t.add(D), B0(s), u0(t), {
    root: t,
    body: s,
    shadow: o,
    wardenAura: n,
    stageWard: y,
    stageShards: v,
    aspect: k,
    hpBarBg: w,
    hpBarFill: f,
    telegraphRing: p,
    eliteRing: _,
    allyRing: D,
    statusRing: x,
    sleepSprite: A,
    alertSprite: P,
    intentSprite: B,
    alertTimer: 0,
    alertKind: null,
    windupKind: "none",
    windupOrb: E,
    hitFlash: 0,
    lunge: { dx: 0, dz: 0, t: 0 },
    baseScale: e.scale,
    kind: e.kind
  };
}
function bn(e, t) {
  const s = new r.Group(), o = new r.Color(t), n = e.templateId.startsWith("artifact_") || e.templateId === "amulet_of_yendor", a = n || e.level > 0 || e.category === "key", i = new r.MeshStandardMaterial({
    color: o,
    emissive: o,
    emissiveIntensity: n ? 0.45 : a ? 0.16 : 0.06,
    roughness: e.category === "potion" ? 0.22 : 0.42,
    metalness: e.category === "weapon" || e.category === "gold" || e.category === "key" || e.category === "armor" ? 0.65 : 0.12
  });
  if (e.templateId === "amulet_of_yendor") {
    const u = new r.Mesh(new r.OctahedronGeometry(0.22, 0), new r.MeshStandardMaterial({
      color: 16436245,
      emissive: 16096779,
      emissiveIntensity: 1,
      metalness: 0.82,
      roughness: 0.15
    }));
    u.position.y = 0.34;
    const h = new r.Mesh(new S(0.26, 0.03, 8, 18), i);
    return h.position.y = 0.34, s.add(u, h), s;
  }
  const d = to(e.templateId, i) ?? eo(e.templateId, i) ?? Qt(e.templateId, i) ?? (n ? Kt(e.templateId, i) : null);
  if (d)
    s.add(d);
  else if (e.category === "potion") {
    const u = T("potion_glass", () => new r.MeshStandardMaterial({ color: 12901857, roughness: 0.29, metalness: 0.08 })), h = T("potion_cork", () => new r.MeshStandardMaterial({ color: 9132587, roughness: 0.92 })), M = c(Y([[0, 0.034], [0.098, 0.034], [0.129, 0.074], [0.136, 0.146], [0.118, 0.205], [0.082, 0.24], [0.05, 0.258]], 16, Math.PI), i), w = c(Y([[0.05, 0.258], [0.044, 0.302], [0.054, 0.309], [0.054, 0.327], [0.032, 0.33]], 16, Math.PI), u), f = c(new I(0.036, 0.031, 0.056, 6), h, [0, 0.349, 0]);
    s.add(M, w, f);
  } else if (e.category === "scroll") {
    const u = T("scroll_parchment", () => new r.MeshStandardMaterial({ color: 15390904, roughness: 0.9 })), h = T("item_leather", () => new r.MeshStandardMaterial({ color: 4861467, roughness: 0.9 })), M = new r.Mesh(new I(0.062, 0.062, 0.3, 10), u);
    M.rotation.z = Math.PI / 2, M.position.y = 0.12;
    const w = new r.Mesh(new I(0.025, 0.025, 0.36, 6), h);
    w.rotation.z = Math.PI / 2, w.position.y = 0.12;
    const f = new r.Mesh(new I(0.069, 0.069, 0.05, 10), i);
    f.rotation.z = Math.PI / 2, f.position.y = 0.12;
    const p = new r.Mesh(new I(0.032, 0.034, 0.016, 8), i);
    p.rotation.x = Math.PI / 2, p.position.set(0, 0.135, 0.066), s.add(M, w, f, p);
  } else if (e.category === "ring") {
    const u = T("ring_band", () => new r.MeshStandardMaterial({ color: 13938487, roughness: 0.28, metalness: 0.85 })), h = new r.Mesh(new S(0.1, 0.024, 8, 16), u);
    h.rotation.x = Math.PI / 3, h.position.y = 0.15;
    const M = new r.Mesh(new I(0.048, 0.038, 0.032, 6), u);
    M.position.set(0, 0.21, 0.045);
    const w = new r.Mesh(new r.OctahedronGeometry(0.052, 0), i);
    w.position.set(0, 0.235, 0.05), s.add(h, M, w);
  } else if (e.category === "gold")
    for (const [u, h, M, w] of [
      [-0.05, 0.04, 0.03, 0.085],
      [0.06, 0.04, -0.04, 0.082],
      [0.01, 0.075, 0, 0.078],
      [-0.02, 0.11, -0.01, 0.072],
      [0.08, 0.04, 0.06, 0.07]
    ]) {
      const f = new r.Mesh(new I(w, w, 0.032, 10), i);
      f.position.set(u, h, M), s.add(f);
    }
  else if (e.category === "key") {
    const u = new r.Mesh(new S(0.082, 0.024, 6, 12), i);
    u.position.set(-0.09, 0.17, 0);
    const h = new r.Mesh(new I(0.032, 0.032, 0.035, 6), i);
    h.rotation.z = Math.PI / 2, h.position.set(-0.01, 0.17, 0);
    const M = new r.Mesh(new I(0.018, 0.018, 0.24, 6), i);
    M.rotation.z = Math.PI / 2, M.position.set(0.07, 0.17, 0);
    const w = new r.Mesh(new g(0.028, 0.062, 0.024), i);
    w.position.set(0.14, 0.132, 0);
    const f = new r.Mesh(new g(0.028, 0.044, 0.024), i);
    f.position.set(0.09, 0.14, 0), s.add(u, h, M, w, f);
  } else if (e.category === "weapon") {
    const u = De({
      templateId: e.templateId,
      level: e.level,
      isArtifact: n,
      tintHex: o.getHex(),
      scale: 0.72
    });
    u.rotation.z = 0.58, u.position.y = 0.16, s.add(u);
  } else if (e.category === "armor")
    s.add($t(e.tier ?? 1, i));
  else if (e.category === "fuel") {
    const u = T("fuel_clay", () => new r.MeshStandardMaterial({ color: 8145450, roughness: 0.85 })), h = T("fuel_oil", () => new r.MeshStandardMaterial({ color: 16096779, emissive: 11817737, emissiveIntensity: 0.6, roughness: 0.4 })), M = new r.Mesh(new m(0.11, 10, 8), u);
    M.scale.set(1, 0.9, 1), M.position.y = 0.1;
    const w = new r.Mesh(new I(0.035, 0.05, 0.08, 8), u);
    w.position.y = 0.21;
    const f = new r.Mesh(new I(0.03, 0.03, 0.02, 8), h);
    f.position.y = 0.255, s.add(M, w, f);
  } else if (e.category === "food") {
    const u = T("food_twine", () => new r.MeshStandardMaterial({ color: 14075809, roughness: 0.92 })), h = new r.Mesh(new m(0.125, 8, 6), i);
    h.scale.set(1.28, 0.68, 0.88), h.position.y = 0.1;
    const M = new r.Mesh(new S(0.095, 0.014, 5, 10), u);
    M.rotation.y = Math.PI / 2, M.position.y = 0.1, s.add(h, M);
  } else if (e.category === "wand") {
    const u = T("item_leather", () => new r.MeshStandardMaterial({ color: 4861467, roughness: 0.9 })), h = new r.Mesh(new I(0.018, 0.028, 0.34, 6), u);
    h.rotation.z = 0.65, h.position.y = 0.17;
    const M = new r.Mesh(new S(0.026, 8e-3, 5, 8), T("item_bronze", () => new r.MeshStandardMaterial({ color: 11830844, roughness: 0.38, metalness: 0.72 })));
    M.position.set(-0.08, 0.24, 0), M.rotation.z = 0.65;
    const w = new r.Mesh(new r.OctahedronGeometry(0.054, 0), i);
    w.position.set(-0.11, 0.27, 0), s.add(h, M, w);
  } else {
    const u = new r.Mesh(new r.DodecahedronGeometry(0.13, 0), i);
    u.scale.set(1.1, 0.75, 0.9), u.position.y = 0.12, s.add(u);
  }
  const l = n ? 16436245 : e.level > 0 ? 16096779 : e.category === "key" ? 16638023 : null;
  if (l !== null) {
    const u = new r.Mesh(
      new r.RingGeometry(0.18, 0.215, 20),
      new r.MeshBasicMaterial({
        color: l,
        side: r.DoubleSide,
        transparent: !0,
        opacity: n ? 0.62 : 0.32,
        depthWrite: !1
      })
    );
    u.rotation.x = -Math.PI / 2, u.position.y = 0.025, u.userData.isAura = !0, s.add(u);
  }
  if (n) {
    const u = new r.Mesh(
      new I(0.05, 0.14, 1.65, 8, 1, !0),
      new r.MeshBasicMaterial({
        color: ct(e.templateId)?.color ?? 16707722,
        transparent: !0,
        opacity: ct(e.templateId) ? 0.14 : 0.22,
        side: r.DoubleSide,
        depthWrite: !1
      })
    );
    u.position.y = 0.85, u.userData.isAura = !0, s.add(u);
  }
  return s;
}
let Le = null;
function Rt() {
  if (Le) return Le;
  const e = document.createElement("canvas");
  e.width = 64, e.height = 64;
  const t = e.getContext("2d"), s = t.createRadialGradient(32, 32, 4, 32, 32, 30);
  return s.addColorStop(0, "rgba(132, 238, 72, 0.72)"), s.addColorStop(0.45, "rgba(74, 200, 62, 0.42)"), s.addColorStop(0.78, "rgba(34, 130, 48, 0.14)"), s.addColorStop(1, "rgba(20, 80, 30, 0)"), t.fillStyle = s, t.fillRect(0, 0, 64, 64), Le = new r.CanvasTexture(e), Le.needsUpdate = !0, Le;
}
function Gn(e = 0, t = 3, s = !1) {
  const o = new r.Group(), n = Rt();
  for (let a = 0; a < 3; a++) {
    const i = e * 1.37 + a * 2.1, d = Math.sin(i) * 0.34, l = Math.cos(i * 1.3) * 0.34, u = 0.32 + a * 0.14 + Math.sin(i * 0.7) * 0.06, h = 1.05 + a % 2 * 0.28 + Math.abs(Math.cos(i)) * 0.18, M = new r.SpriteMaterial({
      map: n,
      color: s ? 16743034 : 16777215,
      transparent: !0,
      opacity: Math.min(0.62, 0.12 + t * 0.075),
      depthWrite: !1
    }), w = new r.Sprite(M);
    w.position.set(d, u, l), w.scale.set(h, h, 1), w.userData.puffBaseY = u, w.userData.puffBaseScale = h, w.userData.puffPhase = e + a * 1.9, o.add(w);
  }
  return o.userData.poisonSwirl = e, o;
}
function An(e = 0, t = 3) {
  const s = new r.Group(), o = Rt();
  for (let n = 0; n < 3; n++) {
    const a = e * 1.61 + n * 2.1, i = Math.sin(a) * 0.32, d = Math.cos(a * 1.2) * 0.32, l = 0.42 + n * 0.18 + Math.sin(a * 0.8) * 0.06, u = 1.15 + n % 2 * 0.25 + Math.abs(Math.cos(a)) * 0.15, h = new r.SpriteMaterial({
      map: o,
      color: 14870768,
      transparent: !0,
      opacity: Math.min(0.58, 0.2 + t * 0.12),
      depthWrite: !1
    }), M = new r.Sprite(h);
    M.position.set(i, l, d), M.scale.set(u, u, 1), M.userData.puffBaseY = l, M.userData.puffBaseScale = u, M.userData.puffPhase = e + n * 1.7, s.add(M);
  }
  return s.userData.poisonSwirl = e, s;
}
const It = /* @__PURE__ */ new Map();
let qe = null;
function Cn(e = 0, t = !1) {
  if (!qe) {
    const a = new r.BoxGeometry(1, 0.05, 1), i = [];
    for (let l = 0; l < 4; l++) {
      let u = 0, h = 0;
      const M = l * 1.57 + 0.4;
      for (let w = 1; w <= 3; w++) {
        const f = M + (w % 2 ? 0.35 : -0.35), p = u + Math.cos(f) * 0.16, y = h + Math.sin(f) * 0.16, v = -Math.sin(f) * 0.012, k = Math.cos(f) * 0.012;
        i.push(u - v, 0, h - k, p + v, 0, y + k, u + v, 0, h + k, u - v, 0, h - k, p - v, 0, y - k, p + v, 0, y + k), u = p, h = y;
      }
    }
    const d = new r.BufferGeometry();
    d.setAttribute("position", new r.Float32BufferAttribute(i, 3)), d.computeVertexNormals(), a.userData.shared = d.userData.shared = !0, qe = { slab: a, cracks: d };
  }
  const s = (a, i) => {
    let d = It.get(a);
    return d || (d = i(), d.userData.shared = !0, It.set(a, d)), d;
  }, o = new r.Group(), n = new r.Mesh(qe.slab, s("slab", () => new r.MeshStandardMaterial({
    color: 9421800,
    emissive: 1787232,
    emissiveIntensity: 0.4,
    roughness: 0.18,
    metalness: 0.05,
    transparent: !0,
    opacity: 0.78
  })));
  if (n.position.y = -0.02, n.receiveShadow = !0, o.add(n), t) {
    const a = new r.Mesh(qe.cracks, s("cracks", () => new r.MeshBasicMaterial({ color: 16317951, transparent: !0, opacity: 0.85, side: r.DoubleSide, depthWrite: !1 })));
    a.position.y = 0.012, a.rotation.y = e % 7 * 0.9, o.add(a);
  }
  return o;
}
function zn(e = 0, t = 10) {
  const s = new r.Group(), o = new r.MeshStandardMaterial({
    color: 1841431,
    emissive: 2696484,
    emissiveIntensity: 0.22,
    roughness: 0.1,
    metalness: 0.45,
    transparent: !0,
    opacity: Math.min(0.86, 0.42 + t * 0.05),
    depthWrite: !1
  }), n = 0.36 + Math.abs(Math.sin(e * 1.37)) * 0.08, a = new r.CircleGeometry(n, 12);
  a.rotateX(-Math.PI / 2);
  const i = new r.Mesh(a, o);
  i.position.y = 0.024, s.add(i);
  for (let d = 0; d < 2; d++) {
    const l = e * 2.3 + d * 2.5, u = 0.14 + d * 0.04, h = new r.CircleGeometry(u, 9);
    h.rotateX(-Math.PI / 2);
    const M = new r.Mesh(h, o);
    M.position.set(Math.cos(l) * 0.24, 0.025 + d * 1e-3, Math.sin(l) * 0.24), s.add(M);
  }
  return s;
}
function Bn(e = 0, t = 8) {
  const s = new r.Group(), o = new r.Mesh(
    new r.CylinderGeometry(0.035, 0.045, 0.34, 6),
    new r.MeshStandardMaterial({ color: 6044193, roughness: 0.9 })
  );
  o.rotation.z = 0.65, o.rotation.y = e * 1.1, o.position.y = 0.07, s.add(o);
  const n = new r.Mesh(
    new r.SphereGeometry(0.09, 8, 6),
    new r.MeshBasicMaterial({ color: t <= 2 ? 16347926 : 16707722 })
  );
  return n.position.set(0.08, 0.14, 0), s.add(n), s;
}
function Rn(e = !1) {
  const t = new r.Group(), s = (n, a, i) => {
    const d = new r.Mesh(n, a);
    return d.position.y = i, t.add(d), d;
  }, o = e ? 0.1 : 0.22;
  return s(new r.CylinderGeometry(0.13, 0.1, 0.03, 18), new r.MeshStandardMaterial({ color: 9080726, roughness: 0.45, metalness: 0.7 }), 0.02), s(new r.CylinderGeometry(0.055, 0.068, o, 14), new r.MeshStandardMaterial({ color: 15984324, roughness: 0.6, emissive: 7031324, emissiveIntensity: 0.35 }), 0.03 + o / 2), s(new r.ConeGeometry(0.026, 0.1, 10), new r.MeshBasicMaterial({ color: 16767370 }), o + 0.1), t;
}
function Ln(e) {
  const t = new r.Group(), s = new r.MeshBasicMaterial({ color: 12104959, transparent: !0, opacity: 0.75, depthWrite: !1, side: r.DoubleSide, fog: !1 }), o = (n, a = 0, i = 0, d = 0) => {
    const l = new r.Mesh(n, s);
    l.rotation.set(-Math.PI / 2, 0, d), l.position.set(a, 0, i), t.add(l);
  };
  if (o(new r.RingGeometry(0.36, 0.385, 40)), e === "way") for (let n = 0; n < 4; n++) o(new r.CircleGeometry(0.1, 3), Math.cos(n * Math.PI / 2) * 0.2, Math.sin(n * Math.PI / 2) * 0.2, -n * Math.PI / 2);
  else e === "cache" ? o(new r.RingGeometry(0.16, 0.2, 4), 0, 0, Math.PI / 4) : o(new r.RingGeometry(0.17, 0.24, 24, 1, 0.5, Math.PI * 1.25));
  return t;
}
let K0 = null;
function Dn() {
  if (K0) return K0;
  const e = 128, t = new Uint8Array(e * e * 4);
  for (let s = 0; s < e; s++) for (let o = 0; o < e; o++) {
    const n = (o / e - 0.5) * 2, a = s / e, i = Math.hypot(n / 0.2, (a - 0.83) / 0.1), d = a < 0.72 ? 0.2 + 0.16 * Math.sin(Math.min(1, a / 0.72) * Math.PI * 0.85) : 0.1, l = Math.max(Math.abs(n) / d, a > 0.72 ? 1 + (a - 0.72) * 14 : 0), u = Math.min(i, l), h = Math.max(0, Math.min(1, (1.35 - u) / 0.6)) * Math.min(1, a / 0.22);
    t.set([7, 6, 13, Math.round(255 * h)], (s * e + o) * 4);
  }
  return K0 = new r.DataTexture(t, e, e, r.RGBAFormat), K0.colorSpace = r.SRGBColorSpace, K0.magFilter = K0.minFilter = r.LinearFilter, K0.userData.shared = !0, K0.needsUpdate = !0, K0;
}
const Pt = {
  sewers: { riser: 4937310, tread: 7108480, worn: 8884890, frame: 4147793, trim: 5079642, trimMetal: 0, rough: 0.8 },
  prison: { riser: 5133920, tread: 7173762, worn: 9147552, frame: 3949388, trim: 5923440, trimMetal: 0.55, rough: 0.86 },
  caves: { riser: 5064278, tread: 6972022, worn: 8748178, frame: 4011845, trim: 8150960, trimMetal: 0.1, rough: 0.9 },
  metropolis: { riser: 8022613, tread: 10259056, worn: 12035466, frame: 6115650, trim: 13214282, trimMetal: 0.6, rough: 0.7 },
  halls: { riser: 4862006, tread: 6768205, worn: 8413290, frame: 3810602, trim: 14208440, trimMetal: 0, rough: 0.88 }
};
function En(e) {
  e.traverse((t) => {
    const s = t.material;
    if (!s || !s.emissive || s.emissiveIntensity <= 0 || s.emissive.getHex() === 0) return;
    const o = s.clone();
    o.userData.shared = !1, o.emissive = new r.Color(14427686), o.color = new r.Color(8330525), s.userData.shared || s.dispose(), t.material = o;
  });
}
const Lt = { inner: 0.44, steps: 6, run: 0.88 / 6, drop: 0.075, pit: -0.72 };
function Wn(e) {
  const { inner: t, run: s, drop: o, steps: n } = Lt;
  return e >= t ? 0 : -(Math.min(n - 1, Math.max(0, Math.floor((t - e) / s))) + 1) * o;
}
function On(e, t = "sewers") {
  const s = Pt[t] ?? Pt.sewers, o = new r.Group(), n = `stairs:${t}`, a = (D, G, F, o0 = 0) => T(`${n}:${D}`, () => new r.MeshStandardMaterial({ color: G, roughness: F, metalness: o0 })), i = a("riser", s.riser, s.rough), d = a("tread", s.tread, s.rough - 0.04), l = a("worn", s.worn, s.rough - 0.16), u = a("frame", s.frame, s.rough + 0.04), h = a("trim", s.trim, 0.5, s.trimMetal), M = new r.MeshStandardMaterial({
    color: e ? 3718648 : 16498468,
    emissive: e ? 165063 : 11817737,
    emissiveIntensity: 0.65,
    roughness: 0.4
  }), w = (D, G, F, o0, $, n0 = !1) => {
    const e0 = new r.Mesh(D, G);
    return e0.position.set(F, o0, $), e0.castShadow = n0, e0.receiveShadow = !0, o.add(e0), e0;
  };
  if (e) {
    const { inner: D, run: G, drop: F, steps: o0, pit: $ } = Lt, n0 = 0.5, e0 = n0 - D, s0 = D * 2;
    for (const K of [-1, 1]) w(new g(e0, -$, 1), u, K * (n0 - e0 / 2), $ / 2, 0);
    for (const K of [-1, 1]) w(new g(s0, -$, e0), u, 0, $ / 2, K * (n0 - e0 / 2));
    for (let K = 0; K < o0; K++) {
      const c0 = -(K + 1) * F, p0 = D - G * (K + 0.5);
      w(new g(s0, c0 - $, G), i, 0, (c0 + $) / 2, p0), w(new g(s0 * 0.56, 0.02, G + 6e-3), l, 0, c0 - 8e-3, p0 + 3e-3);
      for (const b0 of [-1, 1]) w(new g(s0 * 0.22, 0.024, G + 6e-3), d, b0 * s0 * 0.39, c0 - 0.01, p0 + 3e-3);
      const R0 = w(new I(0.012, 0.012, s0 * 0.98, 8), d, 0, c0 - 0.012, p0 + G / 2);
      R0.rotation.z = Math.PI / 2;
    }
    const v0 = -o0 * F, H0 = w(new g(s0 - 0.04, v0 - $, 0.01), new r.MeshBasicMaterial({ color: 197638 }), 0, (v0 + $) / 2, -D + 6e-3);
    H0.receiveShadow = !1;
    for (const K of [-1, 1]) w(new g(e0 + 0.01, 0.012, 1), h, K * (n0 - e0 / 2), 6e-3, 0);
    for (const K of [-1, 1]) w(new g(s0, 0.012, e0 + 0.01), h, 0, 6e-3, K * (n0 - e0 / 2));
    if (w(new g(s0 - 0.06, 0.03, 0.012), M, 0, -0.05, -D + 8e-3), t === "sewers" || t === "caves") {
      const K = a("moss", t === "sewers" ? 4156230 : 5982835, 0.95);
      for (const c0 of [-1, 1])
        w(new m(0.05, 10, 6), K, c0 * (D - 0.03), -2 * F + 8e-3, D - G * 1.5).scale.set(1.2, 0.4, 1.4);
    } else if (t === "halls") {
      const K = a("runner", 8330525, 0.95);
      for (let c0 = 0; c0 < o0; c0++) w(new g(s0 * 0.4, 6e-3, G - 0.012), K, 0, -(c0 + 1) * F + 5e-3, D - G * (c0 + 0.5));
    } else if (t === "prison")
      for (const K of [-1, 1]) w(new I(0.018, 0.022, 0.1, 6), h, K * (n0 - e0 / 2), 0.05, -0.47, !0);
    return B0(o), o;
  }
  const f = 5, p = 0.13, y = 0.62, v = (D) => e ? 0.24 - D * 0.045 : 0.07 + D * 0.065, k = (D) => e ? 0.2 - D * p : 0.3 - D * p;
  for (let D = 0; D < f; D++) {
    const G = v(D), F = k(D), o0 = Math.sin(D * 2.7 + (e ? 1 : 0)) * 6e-3;
    w(new g(y, Math.max(0.02, G - 0.025), p), i, 0, (G - 0.025) / 2, F), w(new g(y * 0.56, 0.024, p + 0.012), l, o0, G - 0.014, F + 6e-3);
    for (const n0 of [-1, 1]) w(new g(y * 0.22, 0.03, p + 0.012), d, n0 * y * 0.39, G - 0.011, F + 6e-3);
    const $ = w(new I(0.014, 0.014, y * 0.98, 8), d, 0, G - 0.016, F + p / 2 + 8e-3);
    $.rotation.z = Math.PI / 2;
  }
  const _ = k(0), x = k(f - 1), A = v(0), P = v(f - 1), B = Math.hypot(_ - x, A - P) + p, L = Math.atan2(P - A, _ - x);
  for (const D of [-1, 1]) {
    const G = D * (y / 2 + 0.05), F = w(new g(0.09, 0.12, B), u, G, (A + P) / 2 + 0.02, (_ + x) / 2, !0);
    F.rotation.x = L;
    const o0 = w(new g(0.1, 0.02, B), d, G, (A + P) / 2 + 0.085, (_ + x) / 2);
    o0.rotation.x = L;
    const $ = Math.min(A, P);
    w(new g(0.1, $ + 0.04, 0.1), u, G, ($ + 0.04) / 2, e ? x - 0.04 : _ + 0.04);
  }
  const E = v(f - 1) + 0.065;
  w(new g(y + 0.2, E, 0.2), i, 0, E / 2, -0.36, !0), w(new g(y + 0.22, 0.02, 0.21), h, 0, E + 8e-3, -0.36);
  for (const D of [-1, 1])
    w(new g(0.12, 0.62, 0.14), u, D * 0.4, E + 0.31, -0.4, !0), w(new g(0.15, 0.04, 0.16), h, D * 0.4, E + 0.62, -0.4);
  if (w(new g(0.94, 0.12, 0.17), u, 0, E + 0.69, -0.4, !0), w(new g(0.5, 0.035, 0.05), M, 0, E + 0.69, -0.31), t === "sewers" || t === "caves") {
    const D = a("moss", t === "sewers" ? 4156230 : 5982835, 0.95);
    for (const G of [-1, 1])
      w(new m(0.06, 10, 6), D, G * (y / 2 + 0.07), 0.02, e ? 0.3 : 0.36).scale.set(1.4, 0.45, 1.1);
  } else if (t === "halls") {
    const D = w(new g(y * 0.4, 6e-3, B), a("runner", 8330525, 0.95), 0, (A + P) / 2 + 6e-3, (_ + x) / 2);
    D.rotation.x = L;
  } else if (t === "prison")
    for (const D of [-1, 1]) w(new I(0.018, 0.022, 0.3, 6), h, D * (y / 2 + 0.05), 0.33, e ? 0.4 : 0.33, !0);
  return B0(o), o;
}
function Fn(e, t = !1) {
  const s = new r.Group();
  s.add(re(1));
  const o = e && t, { root: n, lid: a } = At({ mouth: o });
  return a.rotation.x = o ? bt : e ? Ye : 0, s.add(n), s.userData.chestLid = a, u0(s);
}
const Oo = { color: 2282478, emissive: 561586 };
function Hn() {
  const e = new r.Group();
  e.add(re(1));
  const t = l0("prop_cast_iron", "metal", 2764600, { metalness: 0.62, roughness: 0.56 }), s = l0("prop_rim_iron", "metal", 4674921, { metalness: 0.72, roughness: 0.42 }), o = new r.MeshStandardMaterial({
    ...Oo,
    emissiveIntensity: 0.78,
    roughness: 0.18
  }), n = new r.Mesh(new m(0.32, 12, 10), t);
  n.scale.set(1, 0.82, 1), n.position.y = 0.27, n.castShadow = !0;
  const a = new r.Mesh(new I(0.27, 0.24, 0.12, 12), t);
  a.position.y = 0.45;
  const i = new r.Mesh(new S(0.275, 0.032, 7, 14), s);
  i.rotation.x = Math.PI / 2, i.position.y = 0.5;
  for (let M = 0; M < 3; M++) {
    const w = M / 3 * Math.PI * 2, f = new r.Mesh(new I(0.045, 0.03, 0.12, 6), t);
    f.position.set(Math.cos(w) * 0.2, 0.06, Math.sin(w) * 0.2), e.add(f);
  }
  for (const M of [-1, 1]) {
    const w = new r.Mesh(new S(0.065, 0.016, 6, 10), s);
    w.position.set(M * 0.33, 0.34, 0), w.rotation.y = Math.PI / 2, e.add(w);
  }
  const d = new r.Mesh(new r.CircleGeometry(0.245, 12), o);
  d.rotation.x = -Math.PI / 2, d.position.y = 0.485;
  const l = new r.Mesh(new m(0.045, 6, 6), o);
  l.position.set(0.08, 0.5, 0.04);
  const u = new r.Mesh(new m(0.03, 6, 6), o);
  u.position.set(-0.09, 0.495, -0.05);
  const h = new r.Group();
  return h.name = "potLiquid", h.add(d, l, u), e.add(n, a, i, h), u0(e);
}
function Vn() {
  const e = new r.Group(), t = T("prop_wood_mid", () => new r.MeshStandardMaterial({ color: 8145444, roughness: 0.88 })), s = T("prop_wood_dark", () => new r.MeshStandardMaterial({ color: 5123349, roughness: 0.92 })), o = T("prop_rim_iron", () => new r.MeshStandardMaterial({ color: 4674921, metalness: 0.68, roughness: 0.4 }));
  for (const a of [-0.36, 0.36]) {
    const i = new r.Mesh(new g(0.11, 0.92, 0.11), s);
    i.position.set(a, 0.46, -0.04), e.add(i);
  }
  for (let a = 0; a < 3; a++) {
    const i = new r.Mesh(new g(0.92, 0.19, 0.1), a % 2 === 0 ? t : s);
    i.position.set(0, 0.18 + a * 0.27, 0.04 + (a - 1) * 0.02), i.rotation.z = (a - 1) * 0.07, i.castShadow = !0, e.add(i);
  }
  const n = new r.Mesh(new g(0.12, 0.94, 0.12), s);
  n.rotation.z = 0.54, n.position.set(0, 0.47, 0.09);
  for (const [a, i] of [[-0.24, 0.22], [0, 0.47], [0.24, 0.72]]) {
    const d = new r.Mesh(new I(0.028, 0.028, 0.05, 6), o);
    d.rotation.x = Math.PI / 2, d.position.set(a, i, 0.14), e.add(d);
  }
  return e.add(n), u0(e);
}
function Un() {
  const e = new r.Group(), t = l0("prop_wood_oak", "wood", 6044193, { roughness: 0.85 }), s = l0("prop_wood_trim_dark", "wood", 4335124, { roughness: 0.9 }), o = new r.Mesh(new g(0.84, 1.08, 0.08), s);
  o.position.set(0, 0.54, -0.16);
  const n = new r.Mesh(new g(0.92, 0.09, 0.44), s);
  n.position.set(0, 1.08, 0);
  const a = new r.Mesh(new g(0.9, 0.1, 0.42), s);
  a.position.set(0, 0.05, 0), e.add(o, n, a);
  for (const d of [-0.41, 0.41]) {
    const l = new r.Mesh(new g(0.07, 1.04, 0.38), t);
    l.position.set(d, 0.54, 0), l.castShadow = !0, e.add(l);
  }
  for (const d of [0.36, 0.72]) {
    const l = new r.Mesh(new g(0.78, 0.05, 0.34), t);
    l.position.set(0, d, 0.01), e.add(l);
  }
  const i = [10033947, 1982639, 1467700, 9584654, 7020968, 8138002];
  for (let d = 0; d < 3; d++) {
    const l = 0.1 + d * 0.31;
    for (let u = 0; u < 6; u++) {
      const h = 0.2 + (u * 7 + d * 3) % 4 * 0.022, M = 0.095 + (u + d) % 2 * 0.018, w = new r.Mesh(
        new g(M, h, 0.22),
        T(`book_${(u + d * 2) % i.length}`, () => new r.MeshStandardMaterial({
          color: i[(u + d * 2) % i.length],
          roughness: 0.76
        }))
      );
      w.position.set(-0.29 + u * 0.118, l + h * 0.5, 0.04), u === 5 && d === 1 && (w.rotation.z = -0.18), e.add(w);
    }
  }
  return u0(e);
}
function qn() {
  const e = new r.Group(), t = l0("prop_iron_bars", "metal", 5397870, { metalness: 0.8, roughness: 0.38 });
  for (let a = -1; a <= 1; a++) {
    const i = new r.Mesh(new I(0.036, 0.038, 1.16, 8), t);
    i.position.set(a * 0.26, 0.58, 0);
    const d = new r.Mesh(new g(0.09, 0.07, 0.09), t);
    d.position.set(a * 0.26, 0.52, 0), e.add(i, d);
  }
  const s = new r.Mesh(new g(0.9, 0.08, 0.1), t);
  s.position.y = 1.04;
  const o = s.clone();
  o.position.y = 0.52;
  const n = s.clone();
  return n.position.y = 0.06, e.add(s, o, n), u0(e);
}
function Nn(e = !1) {
  const t = new r.Group(), s = T("prop_stone_dark", () => new r.MeshStandardMaterial({ color: 4674921, roughness: 0.88 })), o = new r.MeshStandardMaterial({
    color: e ? 12119295 : 3718648,
    emissive: e ? 5622015 : 165063,
    emissiveIntensity: e ? 2.1 : 0.88,
    roughness: 0.16,
    metalness: 0.22
  }), n = new r.Mesh(new r.DodecahedronGeometry(0.24, 0), s);
  n.scale.set(1.2, 0.45, 1.1), n.position.y = 0.08;
  const a = new r.Mesh(new r.OctahedronGeometry(0.22, 0), o);
  a.scale.set(0.7, 1.85, 0.7), a.position.set(0, 0.42, 0);
  const i = new r.Mesh(new r.OctahedronGeometry(0.15, 0), o);
  i.scale.set(0.68, 1.4, 0.68), i.position.set(-0.17, 0.26, 0.09), i.rotation.z = 0.36;
  const d = i.clone();
  return d.position.set(0.17, 0.24, -0.08), d.rotation.z = -0.34, t.add(n, a, i, d), u0(t);
}
function Yn() {
  const e = new r.Group();
  e.add(re(1.15));
  const t = l0("prop_statue_stone", "stone", 9082275, { roughness: 0.86 }), s = l0("prop_stone_dark_warm", "stone", 5594989, { roughness: 0.92 }), o = new r.Mesh(new g(0.7, 0.12, 0.7), s);
  o.position.y = 0.06;
  const n = new r.Mesh(new g(0.56, 0.18, 0.56), t);
  n.position.y = 0.21;
  const a = new r.Mesh(new g(0.62, 0.06, 0.62), s);
  a.position.y = 0.33;
  const i = new r.Mesh(new I(0.15, 0.24, 0.48, 8), t);
  i.position.y = 0.6, i.castShadow = !0;
  const d = new r.Mesh(new g(0.4, 0.12, 0.22), t);
  d.position.y = 0.83;
  const l = new r.Mesh(new b(0.15, 0.24, 7), t);
  l.position.set(0, 1, -0.01);
  const u = new r.Mesh(new m(0.085, 8, 6), s);
  u.position.set(0, 0.96, 0.04);
  const h = new r.Mesh(new g(0.065, 0.46, 0.03), s);
  h.position.set(0, 0.58, 0.18);
  const M = new r.Mesh(new g(0.22, 0.04, 0.045), s);
  M.position.set(0, 0.81, 0.18);
  const w = new r.Mesh(new r.OctahedronGeometry(0.035, 0), t);
  return w.position.set(0, 0.89, 0.18), e.add(o, n, a, i, d, l, u, h, M, w), u0(e);
}
function Xn(e) {
  const t = new r.Group(), s = new r.Mesh(
    new I(0.28, 0.34, 0.28, 8),
    new r.MeshStandardMaterial({ color: 3359061, metalness: 0.6, roughness: 0.4 })
  );
  s.position.y = 0.14;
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
  if (o.scale.set(0.85, 1.5, 0.85), o.position.y = 0.68, t.add(s, o), e) {
    const n = new r.Mesh(
      new S(0.36, 0.03, 6, 16),
      new r.MeshBasicMaterial({ color: 16638023 })
    );
    n.rotation.x = Math.PI / 2, n.position.y = 0.68, t.add(n);
  }
  return u0(t);
}
function jn(e = 16707722) {
  const t = new r.RingGeometry(0.24, 0.56, 14, 1, -Math.PI * 0.45, Math.PI * 0.9), s = new r.MeshBasicMaterial({
    color: e,
    side: r.DoubleSide,
    transparent: !0,
    opacity: 0.9,
    depthWrite: !1
  }), o = new r.Mesh(t, s);
  return o.rotation.x = -Math.PI / 2, o;
}
function Zn(e, t) {
  if (e === "spring") return Fo(t);
  const s = new r.Group();
  s.add(re(1.15));
  const o = T("prop_shrine_stone", () => new r.MeshStandardMaterial({ color: 6449267, roughness: 0.86 })), n = T("prop_shrine_dark", () => new r.MeshStandardMaterial({ color: 3488066, roughness: 0.9 })), a = new r.Mesh(new I(0.42, 0.46, 0.09, 8), n);
  a.position.y = 0.045;
  const i = new r.Mesh(new I(0.34, 0.38, 0.08, 8), o);
  i.position.y = 0.13;
  const d = new r.Mesh(new g(0.44, 0.34, 0.36), o);
  d.position.y = 0.34, d.castShadow = !0;
  for (const M of [-0.21, 0.21])
    for (const w of [-0.17, 0.17]) {
      const f = new r.Mesh(new I(0.036, 0.042, 0.36, 6), n);
      f.position.set(M, 0.34, w), s.add(f);
    }
  const l = new r.Mesh(new g(0.56, 0.07, 0.48), n);
  l.position.y = 0.54;
  const u = new r.Mesh(new g(0.48, 0.04, 0.4), o);
  u.position.y = 0.59, s.add(a, i, d, l, u);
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
    const w = new r.Mesh(
      new r.RingGeometry(0.39, 0.44, 20),
      new r.MeshBasicMaterial({ color: h, side: r.DoubleSide, transparent: !0, opacity: 0.42, depthWrite: !1 })
    );
    w.rotation.x = -Math.PI / 2, w.position.y = 0.03, s.add(M, w);
  }
  return u0(s);
}
function Fo(e) {
  const t = new r.Group();
  t.add(re(1.1));
  const s = T("spring_stone", () => new r.MeshStandardMaterial({ color: 7041664, roughness: 0.85 })), o = T("spring_dark", () => new r.MeshStandardMaterial({ color: 4146256, roughness: 0.92 })), n = new r.Mesh(new I(0.44, 0.48, 0.1, 14), o);
  n.position.y = 0.05;
  const a = new r.Mesh(new S(0.36, 0.07, 8, 20), s);
  a.rotation.x = Math.PI / 2, a.position.y = 0.26;
  const i = new r.Mesh(new I(0.36, 0.3, 0.2, 14), s);
  i.position.y = 0.17, i.castShadow = !0;
  const d = new r.Mesh(new g(0.12, 0.42, 0.1), o);
  d.position.set(0, 0.43, -0.3), t.add(n, i, a, d);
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
    const u = new r.Mesh(
      new r.RingGeometry(0.44, 0.5, 24),
      new r.MeshBasicMaterial({ color: 8246268, side: r.DoubleSide, transparent: !0, opacity: 0.35, depthWrite: !1 })
    );
    u.rotation.x = -Math.PI / 2, u.position.y = 0.03, t.add(u);
  }
  return u0(t);
}
function $n(e, t, s) {
  const o = new r.Group(), n = T("sconce_iron", () => new r.MeshStandardMaterial({ color: 3093047, metalness: 0.7, roughness: 0.45 })), a = new r.Mesh(new g(0.16, 0.26, 0.04), n);
  a.position.set(0, 0.95, 0);
  const i = new r.Mesh(new I(0.018, 0.018, 0.2, 6), n);
  i.rotation.x = Math.PI / 2, i.position.set(0, 0.92, 0.1);
  const d = new r.Mesh(new I(0.09, 0.05, 0.08, 10), n);
  if (d.position.set(0, 0.97, 0.2), o.add(a, i, d), e) {
    const u = new r.Mesh(
      new b(0.06, 0.2, 8),
      new r.MeshBasicMaterial({ color: 16757575, transparent: !0, opacity: 0.92, depthWrite: !1 })
    );
    u.position.set(0, 1.1, 0.2), u.userData.flicker = 1;
    const h = new r.Mesh(new m(0.045, 8, 6), new r.MeshBasicMaterial({ color: 16773560 }));
    h.position.set(0, 1.04, 0.2), o.add(u, h);
  } else {
    const u = T("sconce_char", () => new r.MeshStandardMaterial({ color: 1841431, roughness: 1 }));
    for (let h = 0; h < 3; h++) {
      const M = new r.Mesh(new I(0.014, 0.014, 0.12, 5), u);
      M.position.set(-0.03 + h * 0.03, 1.02, 0.2), M.rotation.z = (h - 1) * 0.5, o.add(M);
    }
  }
  o.rotation.y = Math.atan2(t, s), o.position.set(t * 0.5, 0, s * 0.5);
  const l = new r.Group();
  return l.add(o), u0(l);
}
function Kn(e, t, s, o) {
  const n = new r.Group(), a = e.form === "relief", i = a ? T("relief_limestone", () => new r.MeshStandardMaterial({ color: 13678735, roughness: 0.9 })) : T("plaque_bronze", () => new r.MeshStandardMaterial({ color: 12093772, roughness: 0.55, metalness: 0.35 })), d = T("inscription_patina", () => new r.MeshStandardMaterial({ color: 2573377, roughness: 0.85 })), l = t ? T("inscription_faded", () => new r.MeshStandardMaterial({ color: 14001510, emissive: 5125404 })) : T("inscription_gold", () => new r.MeshBasicMaterial({ color: 16768905 }));
  if (a) {
    n.add(c(new g(0.76, 0.53, 0.08), i, [0, 0.405, 0.04])), n.add(c(new I(0.38, 0.38, 0.078, 24), i, [0, 0.67, 0.04], [Math.PI / 2, 0, 0])), n.add(c(new I(0.3, 0.3, 0.025, 24), d, [0, 0.66, 0.08], [Math.PI / 2, 0, 0])), n.add(c(new g(0.6, 0.42, 0.022), d, [0, 0.45, 0.08])), n.add(c(new g(0.86, 0.094, 0.16), i, [0, 0.18, 0.064])), n.add(c(new g(0.13, 0.12, 0.08), i, [0, 0.993, 0.071]));
    for (const h of [-0.35, 0.35]) n.add(c(new g(0.075, 0.48, 0.08), i, [h, 0.45, 0.07]));
  } else {
    n.add(c(new g(0.87, 0.73, 0.09), i, [0, 0.59, 0.035])), n.add(c(new g(0.79, 0.65, 0.029), d, [0, 0.59, 0.08]));
    for (const h of [-0.34, 0.34])
      for (const M of [0.32, 0.86]) n.add(c(new m(0.036, 8, 6), i, [h, M, 0.094]));
    for (const [h, M, w] of [[0.25, 0.9, -0.65], [0.24, 0.81, 0.4], [0.21, 0.72, -0.85], [-0.25, 0.28, -0.5]])
      n.add(c(new g(0.034, 0.15, 0.018), d, [h, M, 0.098], [0, 0, w]));
  }
  const u = (h, M, w, f, p = 0.043) => {
    n.add(c(
      new r.BoxGeometry(Math.hypot(w - h, f - M) + 0.016, p, 0.019),
      l,
      [(h + w) / 2, (M + f) / 2, 0.109],
      [0, 0, Math.atan2(f - M, w - h)]
    ));
  };
  switch (e.sigil) {
    case "wick":
      n.add(c(new S(0.215, 0.023), l, [0, 0.65, 0.11])), n.add(c(new m(0.082, 12, 8), l, [0, 0.61, 0.11], void 0, [1, 1, 0.3])), n.add(c(new b(0.081, 0.166, 10), l, [0, 0.707, 0.11], void 0, [1, 1, 0.3]));
      break;
    case "gaol":
      n.add(c(new S(0.098, 0.028), l, [-0.113, 0.74, 0.11])), u(-0.055, 0.67, 0.18, 0.45, 0.056);
      for (const h of [0, 0.079]) u(0.17 - h, 0.46 + h, 0.24 - h, 0.53 + h);
      n.add(c(new S(0.063, 0.017, 6, 12, Math.PI), l, [-0.155, 0.49, 0.11])), n.add(c(new S(0.063, 0.017, 6, 12, Math.PI), l, [-0.029, 0.49, 0.11], [0, 0, Math.PI]));
      break;
    case "court":
      for (const h of [-1, 1])
        u(0, 0.748, 0.12 * h, 0.84), u(0.12 * h, 0.84, 0.18 * h, 0.716);
      u(-0.187, 0.716, 0.187, 0.716), n.add(c(new g(0.225, 0.11, 0.026), l, [-0.036, 0.49, 0.11]));
      for (let h = 0; h < 4; h++) u(-0.13 + h * 0.063, 0.5, -0.13 + h * 0.063, h === 1 || h === 2 ? 0.64 : 0.6);
      u(0.06, 0.46, 0.15, 0.56);
      break;
    case "nine":
      for (let h = -3; h <= 3; h++) u(h * 0.065, 0.49, h * 0.065, 0.78, 0.03);
      u(-0.21, 0.45, 0.21, 0.83);
      break;
    case "choir":
      n.add(c(new S(0.207, 0.027, 8, 28, 5.15), l, [0, 0.635, 0.11], [0, 0, 2.14])), n.add(c(new m(0.047, 8, 6), l, [0, 0.635, 0.11]));
      break;
    case "deep": {
      const h = Array.from({ length: 32 }, (M, w) => {
        const f = 0.218 - w * 6e-3;
        return new r.Vector3(f * Math.sin(w * 0.32), 0.635 + f * Math.cos(w * 0.32), 0.11);
      });
      n.add(c(new r.TubeGeometry(new r.CatmullRomCurve3(h), 40, 0.023, 6), l));
      break;
    }
  }
  return u(-0.21, 0.36, 0.21, 0.36, 0.023), u(-0.13, 0.31, 0.13, 0.31, 0.018), B0(n), n.rotation.y = Math.atan2(s, o), n.position.set(s * 0.5, 0, o * 0.5), u0(new r.Group().add(n));
}
function Jn(e, t, s, o) {
  const n = new r.Group(), a = T("way_stone", () => new r.MeshStandardMaterial({ color: 7037529, roughness: 0.92 })), i = T("way_dark", () => new r.MeshStandardMaterial({ color: 854794, roughness: 1 }));
  n.add(c(new g(0.62, 0.9, 0.06), a, [0, 0.62, 0.02])), n.add(c(new g(0.44, 0.62, 0.02), i, [0, 0.6, 0.055])), n.add(c(new I(0.22, 0.22, 0.06, 18, 1, !1, 0, Math.PI), a, [0, 0.92, 0.02], [Math.PI / 2, 0, Math.PI / 2]));
  const d = (u, h = 0.85) => new r.MeshBasicMaterial({ color: u, transparent: !0, opacity: t ? h * 0.2 : h, depthWrite: !1 });
  switch (e) {
    case "oil_seep": {
      const u = T("way_oil", () => new r.MeshStandardMaterial({ color: 1182725, roughness: 0.08, metalness: 0.3 }));
      n.add(c(new g(0.05, 0.5, 0.02), u, [0.04, 0.55, 0.07])), n.add(c(new I(0.22, 0.24, 0.015, 18), u, [0.04, 0.012, 0.22], void 0, [1, 1, t ? 0.4 : 1]));
      break;
    }
    case "whisper_crack": {
      n.add(c(new g(0.025, 0.56, 0.02), d(9684477), [0, 0.62, 0.07], [0, 0, 0.18])), n.add(c(new g(0.02, 0.22, 0.02), d(9684477, 0.6), [0.07, 0.42, 0.07], [0, 0, -0.5]));
      break;
    }
    case "blood_niche": {
      const u = T("way_iron", () => new r.MeshStandardMaterial({ color: 3877414, metalness: 0.6, roughness: 0.5 }));
      n.add(c(new I(0.13, 0.08, 0.07, 14), a, [0, 0.42, 0.14])), n.add(c(new I(0.11, 0.11, 0.01, 14), d(8330525, 0.95), [0, 0.455, 0.14])), n.add(c(new g(0.04, 0.34, 0.012), u, [0, 0.74, 0.08], [0, 0, 0.12]));
      break;
    }
    case "hungry_mouth": {
      n.add(c(new m(0.2, 14, 10), a, [0, 0.66, 0.06], void 0, [1, 1.15, 0.45])), n.add(c(new m(0.035, 8, 6), i, [-0.07, 0.74, 0.14]), c(new m(0.035, 8, 6), i, [0.07, 0.74, 0.14])), n.add(c(new m(0.09, 12, 8), i, [0, 0.56, 0.12], void 0, [1.1, 0.75, 0.5])), t || n.add(c(new m(0.03, 8, 6), d(16498468, 0.7), [0, 0.56, 0.15]));
      break;
    }
    case "drowned_offering": {
      if (n.add(c(new g(0.4, 0.2, 0.12), a, [0, 0.26, 0.11])), n.add(c(new g(0.34, 0.02, 0.1), d(947344, 0.7), [0, 0.365, 0.11])), !t) {
        const u = T("way_gold", () => new r.MeshStandardMaterial({ color: 13936428, metalness: 0.9, roughness: 0.3 }));
        for (let h = 0; h < 4; h++) n.add(c(new I(0.03, 0.03, 8e-3, 10), u, [-0.1 + h * 0.065, 0.352, 0.1 + h % 2 * 0.02], [0.3 * h, 0, 0.2]));
      }
      break;
    }
  }
  n.rotation.y = Math.atan2(s, o), n.position.set(s * 0.5, 0, o * 0.5);
  const l = new r.Group();
  return l.add(n), u0(l);
}
function Qn(e) {
  const t = new r.Group();
  t.add(re(0.82));
  const s = T(`barrel_wood_a_${e}`, () => new r.MeshStandardMaterial({
    color: e === "explosive" ? 8140313 : 6372898,
    roughness: 0.86
  })), o = T(`barrel_wood_b_${e}`, () => new r.MeshStandardMaterial({
    color: e === "explosive" ? 6629906 : 5124121,
    roughness: 0.9
  })), n = T("barrel_iron", () => new r.MeshStandardMaterial({
    color: 3883602,
    metalness: 0.72,
    roughness: 0.42
  })), a = new r.MeshStandardMaterial({
    color: e === "explosive" ? 14427686 : 14251782,
    emissive: e === "explosive" ? 8330525 : 7877903,
    emissiveIntensity: 0.28,
    roughness: 0.55
  }), i = new r.Mesh(new I(0.21, 0.21, 0.46, 12), o);
  i.position.y = 0.25, i.castShadow = !0, i.receiveShadow = !0, t.add(i);
  const d = 12, l = new g(0.115, 0.52, 0.045);
  for (let M = 0; M < d; M++) {
    const w = M / d * Math.PI * 2, f = new r.Mesh(l, M % 2 === 0 ? s : o);
    f.position.set(Math.cos(w) * 0.215, 0.26, Math.sin(w) * 0.215), f.rotation.y = -w + Math.PI / 2, f.castShadow = !0, t.add(f);
  }
  const u = new r.Mesh(new S(0.222, 0.022, 6, 16), s);
  u.rotation.x = Math.PI / 2, u.position.y = 0.51, t.add(u);
  for (const [M, w] of [[0.11, 0.238], [0.41, 0.242]]) {
    const f = new r.Mesh(new S(w, 0.02, 6, 16), n);
    f.rotation.x = Math.PI / 2, f.position.y = M, t.add(f);
  }
  const h = new r.Mesh(new I(0.244, 0.244, 0.065, 14, 1, !0), a);
  return h.position.y = 0.26, t.add(h), u0(t);
}
function Dt(e) {
  const t = new r.Group(), s = T("sluice_brass", () => new r.MeshStandardMaterial({ color: 16760670, metalness: 0.48, roughness: 0.38, emissive: 7025162, emissiveIntensity: 0.45 })), o = T(e ? "sluice_spent" : "sluice_lit", () => new r.MeshStandardMaterial({ color: e ? 4286050 : 8388595, emissive: e ? 1059367 : 1231056, emissiveIntensity: 0.95 }));
  t.add(c(new S(0.28, 0.042, 8, 24), s));
  for (let n = 0; n < 3; n++) t.add(c(new g(0.55, 0.046, 0.045), s, [0, 0, 0], [0, 0, n * Math.PI / 3]));
  return t.add(c(new I(0.095, 0.095, 0.12, 6), o, [0, 0, 0], [Math.PI / 2, 0, 0])), t.add(c(new S(0.28, 0.016, 6, 24), o, [0, 0, 0.04])), B0(t), t;
}
function ea(e) {
  const t = new r.Group(), s = T("sluice_iron", () => new r.MeshStandardMaterial({ color: 4546922, metalness: 0.6, roughness: 0.48 }));
  t.add(c(new I(0.24, 0.31, 0.12, 8), s, [0, 0.06, 0])), t.add(c(new I(0.1, 0.14, 0.22, 10), s, [0, 0.2, 0]));
  const o = Dt(e);
  return o.position.y = e ? 0.32 : 0.46, o.rotation.set(-Math.PI / 2, 0, e ? Math.PI / 6 : 0), t.add(c(new I(0.05, 0.05, o.position.y - 0.26, 8), s, [0, (o.position.y + 0.26) / 2, 0])), t.add(o), B0(t), u0(t);
}
function ta(e) {
  const t = new r.Group(), s = T("prop_stone_dark_smooth", () => new r.MeshStandardMaterial({ color: 4674921, roughness: 0.85 })), o = T("barrel_iron_light", () => new r.MeshStandardMaterial({ color: 6583435, metalness: 0.72, roughness: 0.38 })), n = new r.Mesh(new g(0.4, 0.1, 0.34), s);
  n.position.y = 0.05;
  const a = new r.Mesh(new g(0.22, 0.12, 0.16), o);
  a.position.y = 0.12;
  const i = new r.Mesh(new I(0.028, 0.032, 0.44, 6), o);
  i.position.set(e ? 0.09 : -0.09, 0.28, 0), i.rotation.z = e ? -0.45 : 0.45;
  const d = new r.Mesh(
    new m(0.072, 8, 8),
    new r.MeshStandardMaterial({
      color: e ? 2278750 : 15680580,
      emissive: e ? 1483594 : 14427686,
      emissiveIntensity: 0.65,
      roughness: 0.3
    })
  );
  return d.position.set(e ? 0.19 : -0.19, 0.46, 0), t.add(n, a, i, d), u0(t);
}
function oa() {
  const e = new r.Group(), t = T("plate_frame", () => new r.MeshStandardMaterial({ color: 4146772, roughness: 0.85 })), s = T(
    "plate_brass",
    () => new r.MeshStandardMaterial({ color: 13934615, emissive: 8736014, emissiveIntensity: 0.24, roughness: 0.45, metalness: 0.58 })
  ), o = T("barrel_iron_light", () => new r.MeshStandardMaterial({ color: 6583435, metalness: 0.72, roughness: 0.38 })), n = T(
    "plate_rune",
    () => new r.MeshStandardMaterial({ color: 16639626, emissive: 16096779, emissiveIntensity: 0.7, roughness: 0.3 })
  ), a = new r.Mesh(new g(0.78, 0.04, 0.78), t);
  a.position.y = 0.02, a.receiveShadow = !0, e.add(a);
  for (const d of [-1, 1])
    for (const l of [-1, 1]) {
      const u = new r.Mesh(new g(0.29, 0.05, 0.29), s);
      u.position.set(d * 0.158, 0.045, l * 0.158), u.receiveShadow = !0;
      const h = new r.Mesh(new m(0.022, 8, 6), o);
      h.position.set(d * 0.34, 0.042, l * 0.34), e.add(u, h);
    }
  const i = new r.Mesh(new I(0.07, 0.08, 0.03, 16), n);
  return i.position.y = 0.07, e.add(i), B0(e), e;
}
function na() {
  const e = new r.Group(), t = T("prop_push_stone", () => new r.MeshStandardMaterial({ color: 6583435, roughness: 0.82, metalness: 0.15 })), s = T("prop_push_trim", () => new r.MeshStandardMaterial({ color: 4674921, roughness: 0.88 })), o = T("barrel_iron_light", () => new r.MeshStandardMaterial({ color: 6583435, metalness: 0.72, roughness: 0.38 })), n = T("prop_push_scuff", () => new r.MeshBasicMaterial({ color: 0, transparent: !0, opacity: 0.28, depthWrite: !1 })), a = T(
    "prop_push_rune",
    () => new r.MeshStandardMaterial({ color: 3718648, emissive: 165063, emissiveIntensity: 0.6, roughness: 0.2 })
  ), i = new r.Mesh(new g(0.74, 0.6, 0.74), t);
  i.position.y = 0.38, i.castShadow = !0, i.receiveShadow = !0;
  const d = new r.Mesh(new g(0.78, 0.08, 0.78), s);
  d.position.y = 0.7, d.castShadow = !0;
  const l = new r.Mesh(new g(0.78, 0.08, 0.78), s);
  l.position.y = 0.04, e.add(i, d, l);
  const u = new r.Mesh(new g(0.76, 0.05, 0.76), s);
  u.position.y = 0.4, e.add(u);
  for (let M = 0; M < 4; M++) {
    const w = M * Math.PI / 2, f = new r.Mesh(new S(0.06, 0.012, 6, 16), o);
    f.position.set(Math.sin(w) * 0.385, 0.28, Math.cos(w) * 0.385), f.rotation.y = w;
    const p = new r.Mesh(new g(0.05, 0.04, 0.03), o);
    p.position.set(Math.sin(w) * 0.375, 0.34, Math.cos(w) * 0.375), p.rotation.y = w, e.add(f, p);
  }
  for (const M of [-0.22, 0.22]) {
    const w = new r.Mesh(new r.PlaneGeometry(0.05, 0.1), n);
    w.rotation.x = -Math.PI / 2, w.position.set(M, 0.012, 0.44), e.add(w);
  }
  const h = new r.Mesh(new r.OctahedronGeometry(0.14, 0), a);
  return h.scale.set(1.2, 0.35, 1.2), h.position.y = 0.75, e.add(h), B0(e), u0(e);
}
function aa() {
  const e = new r.Group(), t = T("bridge_plank", () => new r.MeshStandardMaterial({ color: 9062940, roughness: 0.9 })), s = T("bridge_beam", () => new r.MeshStandardMaterial({ color: 4860434, roughness: 0.92 })), o = T("bridge_rope", () => new r.MeshStandardMaterial({ color: 11570519, roughness: 0.95 }));
  for (const n of [-1, 1]) {
    const a = new r.Mesh(new g(0.08, 0.07, 1.02), s);
    a.position.set(n * 0.4, 0.03, 0), a.castShadow = !0;
    const i = new r.Mesh(new I(0.03, 0.035, 0.26, 8), s);
    i.position.set(n * 0.42, 0.15, 0.46);
    const d = i.clone();
    d.position.z = -0.46;
    const l = new r.Mesh(new I(9e-3, 9e-3, 0.92, 6), o);
    l.rotation.x = Math.PI / 2, l.position.set(n * 0.42, 0.24, 0), e.add(a, i, d, l);
  }
  for (let n = 0; n < 6; n++) {
    const a = -0.42 + n * 0.168, i = new r.Mesh(new g(0.86, 0.04, 0.14), n === 3 ? s : t);
    i.position.set(Math.sin(n * 2.1) * 0.02, 0.08, a), i.rotation.y = Math.sin(n * 1.7) * 0.04, n === 3 && (i.position.y = 0.06, i.rotation.z = 0.12), i.receiveShadow = !0, e.add(i);
  }
  return B0(e), e;
}
function sa(e = !1) {
  const t = new r.Group(), s = new r.MeshStandardMaterial({ color: 9741240, metalness: 0.8, roughness: 0.3 });
  for (let n = -2; n <= 2; n++) {
    const a = new r.Mesh(new I(0.035, 0.035, 1.15, 6), s);
    a.position.set(n * 0.18, 0.58, 0), t.add(a);
  }
  const o = new r.Mesh(new g(0.92, 0.1, 0.08), s);
  if (o.position.set(0, 0.6, 0), t.add(o), e) {
    const n = Dt(!1);
    n.position.y = 0.64, t.add(n);
  }
  return B0(t), u0(t);
}
function ra() {
  const e = new r.Group(), t = new r.MeshStandardMaterial({ color: 3359061, metalness: 0.65, roughness: 0.45 }), s = new r.MeshStandardMaterial({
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
  }), n = new g(0.11, 1.12, 0.14), a = new g(0.13, 0.05, 0.16);
  for (const M of [-0.43, 0.43]) {
    const w = new r.Mesh(n, t);
    w.position.set(M, 0.56, 0), e.add(w);
    for (const f of [0.22, 0.92]) {
      const p = new r.Mesh(a, s);
      p.position.set(M, f, 0), e.add(p);
    }
  }
  const i = new r.Mesh(new g(0.98, 0.09, 0.16), t);
  i.position.set(0, 1.1, 0), e.add(i);
  const d = new r.Mesh(new g(0.82, 1.04, 0.04), o);
  d.position.set(0, 0.55, 0), e.add(d);
  const l = new r.Mesh(new S(0.21, 0.018, 8, 28), s);
  l.position.set(0, 0.58, 0), e.add(l);
  const u = new r.Mesh(new r.OctahedronGeometry(0.075, 0), s);
  u.position.set(0, 0.58, 0), e.add(u);
  const h = new r.Mesh(new g(0.76, 0.018, 0.02), s);
  return h.position.set(0, 0.58, 0), e.add(h), e;
}
export {
  zn as $,
  xo as A,
  g as B,
  jn as C,
  cn as D,
  hn as E,
  Wn as F,
  Jo as G,
  On as H,
  En as I,
  Hn as J,
  Vn as K,
  Un as L,
  Ct as M,
  qn as N,
  Nn as O,
  Xn as P,
  ea as Q,
  ta as R,
  I as S,
  oa as T,
  na as U,
  ra as V,
  sa as W,
  aa as X,
  Gn as Y,
  An as Z,
  Cn as _,
  wn as a,
  Rn as a0,
  Bn as a1,
  Ln as a2,
  Fn as a3,
  tn as a4,
  Zn as a5,
  Qn as a6,
  bn as a7,
  $n as a8,
  Kn as a9,
  qo as aA,
  No as aB,
  Yo as aC,
  Xo as aD,
  Uo as aE,
  Zo as aF,
  jo as aG,
  Jn as aa,
  Sn as ab,
  Tn as ac,
  Wo as ad,
  yn as ae,
  xn as af,
  Oo as ag,
  nn as ah,
  on as ai,
  dn as aj,
  ln as ak,
  en as al,
  Qo as am,
  rn as an,
  un as ao,
  Mn as ap,
  fn as aq,
  mn as ar,
  To as as,
  Pn as at,
  gt as au,
  vn as av,
  _n as aw,
  pn as ax,
  bt as ay,
  In as az,
  l0 as b,
  Yn as c,
  B0 as d,
  m as e,
  u0 as f,
  S as g,
  z as h,
  Ae as i,
  xe as j,
  re as k,
  Y as l,
  Ft as m,
  b as n,
  Dn as o,
  c as p,
  kn as q,
  Me as r,
  T as s,
  Ko as t,
  Pe as u,
  gn as v,
  Go as w,
  sn as x,
  $o as y,
  an as z
};
