import * as c from "./torchworn-three.js";
import { _ as $, aK as S, aL as x, W as D, aw as z } from "./torchworn-chunk-opening-B3NohdaG.js";
import { dd as A } from "./torchworn-chunk-gameNightEntry-DtfwYJkn.js";
const H = 256, I = /* @__PURE__ */ new Map(), C = /* @__PURE__ */ new Map();
let i = null, g = !1;
function B(e = 128) {
  if (A() || g || typeof document > "u") return null;
  if (!i)
    try {
      const t = document.createElement("canvas");
      t.width = e, t.height = e, i = new c.WebGLRenderer({
        canvas: t,
        alpha: !0,
        antialias: !0,
        preserveDrawingBuffer: !0
      }), t.addEventListener("webglcontextlost", () => {
        console.error("[torchworn] inventory thumbnail WebGL context lost; using fallback icons"), g = !0, i?.dispose(), i = null;
      }), i.debug.checkShaderErrors = !1, i.setPixelRatio(1), i.setSize(e, e, !1), i.toneMapping = c.ACESFilmicToneMapping, i.toneMappingExposure = 1.28, i.setClearColor(0, 0);
    } catch {
      return g = !0, null;
    }
  return i;
}
function E(e) {
  e.traverse((t) => {
    const r = t;
    r.geometry && !r.geometry.userData?.shared && r.geometry.dispose();
    const n = r.material;
    Array.isArray(n) ? n.forEach((o) => !o.userData?.shared && o.dispose()) : n && !n.userData?.shared && n.dispose();
  });
}
function R() {
  const e = new c.Scene(), t = new c.HemisphereLight(16183007, 3879723, 1.55), r = new c.DirectionalLight(16773590, 1.85);
  r.position.set(2.4, 3.6, 2.8);
  const n = new c.DirectionalLight(9684477, 0.85);
  n.position.set(-2.5, 2, -2.2), e.add(t, r, n);
  const o = new c.PerspectiveCamera(32, 1, 0.1, 20);
  return o.position.set(0.95, 0.92, 1.15), o.lookAt(0, 0.18, 0), { scene: e, camera: o };
}
function G(e, t, r) {
  if (!e.has(t) && e.size >= H) {
    const n = e.keys().next().value;
    if (n !== void 0) {
      const o = e.get(n);
      e.delete(n), o.startsWith("blob:") && URL.revokeObjectURL(o);
    }
  }
  e.set(t, r);
}
function M(e, t) {
  const r = t || e.color || "#cbd5e1", n = !e.identified && (e.category === "potion" || e.category === "scroll" || e.category === "ring" || e.category === "wand"), o = n ? `mystery:${e.category}:${r}` : `known:${e.templateId}:${e.category}:${r}`;
  return { col: r, isMystery: n, key: o };
}
function X(e, t) {
  return I.get(M(e, t).key) ?? null;
}
function _(e, t) {
  const { col: r, isMystery: n } = M(e, t), { scene: o, camera: u } = R(), l = n ? {
    ...e,
    templateId: `unidentified_${e.category}`
  } : e, s = z(l, r), f = [];
  s.traverse((m) => {
    (m.name === "aura" || m.userData?.isAura) && f.push(m);
  }), f.forEach((m) => {
    m.parent?.remove(m), E(m);
  });
  const d = new c.Box3().setFromObject(s), a = new c.Vector3(), y = new c.Vector3();
  d.getSize(a), d.getCenter(y);
  const b = 0.62 / Math.max(a.x, a.y, a.z, 0.25);
  return s.scale.multiplyScalar(b), s.position.set(-y.x * b, -y.y * b + 0.18, -y.z * b), s.rotation.y = Math.PI * 0.18, o.add(s), { scene: o, camera: u, model: s, size: 128 };
}
function j() {
  return !g && !A() && typeof document < "u";
}
const F = 1500;
async function O(e) {
  const t = B(128);
  if (!t) return null;
  let r;
  try {
    r = e();
    const { scene: n, camera: o, size: u } = r, l = t.properties, s = [...t.compile(n, o)], f = performance.now() + F;
    for (; performance.now() < f && s.some((a) => l.get(a).currentProgram?.isReady() === !1); ) await new Promise((a) => setTimeout(a, 10));
    if (g) return null;
    t.setSize(u, u, !1), t.render(n, o);
    const d = await new Promise((a) => t.domElement.toBlob(a, "image/png"));
    return d && URL.createObjectURL(d);
  } catch (n) {
    return console.error("[torchworn] item picture failed", n), null;
  } finally {
    r && E(r.model);
  }
}
const p = /* @__PURE__ */ new Map(), h = [];
let w = !1, T = -1 / 0;
function v() {
  if (w || h.length === 0) return;
  if (S()) return x(v);
  w = !0;
  const e = performance.now() - T > 200 ? 30 : 0, t = () => setTimeout(() => void U(), e);
  typeof requestAnimationFrame == "function" ? requestAnimationFrame(t) : setTimeout(t, 0);
}
async function U() {
  if (S())
    return w = !1, x(v);
  let e, t = "";
  for (; !e && h.length > 0; ) e = p.get(t = h.shift());
  if (e) {
    const r = await O(e.sit);
    r && G(e.cache, t, r), p.get(t) === e && p.delete(t);
    for (const n of [...e.listeners])
      try {
        n(r);
      } catch {
      }
  }
  w = !1, T = performance.now(), v();
}
function L(e, t, r, n, o = !1) {
  const u = t.get(e);
  if (u !== void 0) {
    let f = !0;
    return Promise.resolve(u).then((d) => {
      f && n(d);
    }), () => {
      f = !1;
    };
  }
  let l = p.get(e);
  l || (l = { sit: r, cache: t, listeners: /* @__PURE__ */ new Set() }, p.set(e, l), o ? h.unshift(e) : h.push(e)), l.listeners.add(n), v();
  const s = l;
  return () => {
    s.listeners.delete(n), s.listeners.size === 0 && p.get(e) === s && p.delete(e);
  };
}
function W(e, t, r) {
  const { col: n, key: o } = M(e, t);
  return L(o, I, () => _(e, n), r);
}
function N() {
  return h.length;
}
function q(e, t) {
  return L(k(e), C, () => K(e), t, !0);
}
function k({ heroClass: e, equipment: t }) {
  return `hero:${e}:${t.weapon?.templateId || "none"}:${t.armor?.templateId || "none"}:${$(t)}`;
}
function K(e) {
  const { scene: t, camera: r } = R(), { root: n } = D(e.heroClass, e.equipment);
  return n.rotation.y = Math.PI * 0.14, t.add(n), r.position.set(0.85, 1.05, 1.85), r.lookAt(0, 0.52, 0), { scene: t, camera: r, model: n, size: 192 };
}
function Y(e, t) {
  if (!j()) return !1;
  if (w) return !0;
  if (!C.has(k(e))) return !!q(e, () => {
  });
  const r = e.inventory.find((n) => !I.has(M(n, t(n)).key) && !P.has(n.templateId));
  return r ? (W(r, t(r), (n) => n ?? P.add(r.templateId)), !0) : !1;
}
const P = /* @__PURE__ */ new Set();
export {
  j as canDrawPictures,
  X as getCachedItemThumbnail,
  N as pendingItemThumbnailCount,
  Y as prepareBackpackPictures,
  q as requestHeroPreview,
  W as requestItemThumbnail
};
