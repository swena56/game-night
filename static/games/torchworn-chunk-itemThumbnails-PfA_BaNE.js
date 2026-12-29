<<<<<<<< HEAD:static/games/torchworn-chunk-itemThumbnails-PfA_BaNE.js
import * as c from "./torchworn-three.js";
import { Z as k, W as L, av as $ } from "./torchworn-chunk-models-B9UDuepS.js";
import { d8 as P } from "./torchworn-chunk-gameNightEntry-C2z0W-8K.js";
========
import * as c from "./shattered-three.js";
import { Z as k, W as L, av as $ } from "./shattered-chunk-models-CWTw-HH8.js";
import { d8 as P } from "./shattered-chunk-gameNightEntry-DPpmR1q2.js";
>>>>>>>> origin/torchworn-1.11.1-proof:static/games/shattered-chunk-itemThumbnails-BAtekFix.js
const D = 256, M = /* @__PURE__ */ new Map(), S = /* @__PURE__ */ new Map();
let i = null, g = !1;
function z(e = 128) {
  if (P() || g || typeof document > "u") return null;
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
function x(e) {
  e.traverse((t) => {
    const r = t;
    r.geometry && !r.geometry.userData?.shared && r.geometry.dispose();
    const n = r.material;
    Array.isArray(n) ? n.forEach((o) => !o.userData?.shared && o.dispose()) : n && !n.userData?.shared && n.dispose();
  });
}
function A() {
  const e = new c.Scene(), t = new c.HemisphereLight(16183007, 3879723, 1.55), r = new c.DirectionalLight(16773590, 1.85);
  r.position.set(2.4, 3.6, 2.8);
  const n = new c.DirectionalLight(9684477, 0.85);
  n.position.set(-2.5, 2, -2.2), e.add(t, r, n);
  const o = new c.PerspectiveCamera(32, 1, 0.1, 20);
  return o.position.set(0.95, 0.92, 1.15), o.lookAt(0, 0.18, 0), { scene: e, camera: o };
}
function H(e, t, r) {
  if (!e.has(t) && e.size >= D) {
    const n = e.keys().next().value;
    if (n !== void 0) {
      const o = e.get(n);
      e.delete(n), o.startsWith("blob:") && URL.revokeObjectURL(o);
    }
  }
  e.set(t, r);
}
function v(e, t) {
  const r = t || e.color || "#cbd5e1", n = !e.identified && (e.category === "potion" || e.category === "scroll" || e.category === "ring" || e.category === "wand"), o = n ? `mystery:${e.category}:${r}` : `known:${e.templateId}:${e.category}:${r}`;
  return { col: r, isMystery: n, key: o };
}
function K(e, t) {
  return M.get(v(e, t).key) ?? null;
}
function B(e, t) {
  const { col: r, isMystery: n } = v(e, t), { scene: o, camera: u } = A(), l = n ? {
    ...e,
    templateId: `unidentified_${e.category}`
  } : e, s = $(l, r), f = [];
  s.traverse((m) => {
    (m.name === "aura" || m.userData?.isAura) && f.push(m);
  }), f.forEach((m) => {
    m.parent?.remove(m), x(m);
  });
  const d = new c.Box3().setFromObject(s), a = new c.Vector3(), w = new c.Vector3();
  d.getSize(a), d.getCenter(w);
  const y = 0.62 / Math.max(a.x, a.y, a.z, 0.25);
  return s.scale.multiplyScalar(y), s.position.set(-w.x * y, -w.y * y + 0.18, -w.z * y), s.rotation.y = Math.PI * 0.18, o.add(s), { scene: o, camera: u, model: s, size: 128 };
}
function G() {
  return !g && !P() && typeof document < "u";
}
const j = 1500;
async function F(e) {
  const t = z(128);
  if (!t) return null;
  let r;
  try {
    r = e();
    const { scene: n, camera: o, size: u } = r, l = t.properties, s = [...t.compile(n, o)], f = performance.now() + j;
    for (; performance.now() < f && s.some((a) => l.get(a).currentProgram?.isReady() === !1); ) await new Promise((a) => setTimeout(a, 10));
    if (g) return null;
    t.setSize(u, u, !1), t.render(n, o);
    const d = await new Promise((a) => t.domElement.toBlob(a, "image/png"));
    return d && URL.createObjectURL(d);
  } catch (n) {
    return console.error("[torchworn] item picture failed", n), null;
  } finally {
    r && x(r.model);
  }
}
const p = /* @__PURE__ */ new Map(), h = [];
let b = !1, C = -1 / 0;
function E() {
  if (b || h.length === 0) return;
  b = !0;
  const e = performance.now() - C > 200 ? 30 : 0, t = () => setTimeout(() => void U(), e);
  typeof requestAnimationFrame == "function" ? requestAnimationFrame(t) : setTimeout(t, 0);
}
async function U() {
  let e, t = "";
  for (; !e && h.length > 0; ) e = p.get(t = h.shift());
  if (e) {
    const r = await F(e.sit);
    r && H(e.cache, t, r), p.get(t) === e && p.delete(t);
    for (const n of [...e.listeners])
      try {
        n(r);
      } catch {
      }
  }
  b = !1, C = performance.now(), E();
}
function R(e, t, r, n, o = !1) {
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
  l || (l = { sit: r, cache: t, listeners: /* @__PURE__ */ new Set() }, p.set(e, l), o ? h.unshift(e) : h.push(e)), l.listeners.add(n), E();
  const s = l;
  return () => {
    s.listeners.delete(n), s.listeners.size === 0 && p.get(e) === s && p.delete(e);
  };
}
function W(e, t, r) {
  const { col: n, key: o } = v(e, t);
  return R(o, M, () => B(e, n), r);
}
function Q() {
  return h.length;
}
function _(e, t) {
  return R(T(e), S, () => q(e), t, !0);
}
function T({ heroClass: e, equipment: t }) {
  return `hero:${e}:${t.weapon?.templateId || "none"}:${t.armor?.templateId || "none"}:${k(t)}`;
}
function q(e) {
  const { scene: t, camera: r } = A(), { root: n } = L(e.heroClass, e.equipment);
  return n.rotation.y = Math.PI * 0.14, t.add(n), r.position.set(0.85, 1.05, 1.85), r.lookAt(0, 0.52, 0), { scene: t, camera: r, model: n, size: 192 };
}
function X(e, t) {
  if (!G()) return !1;
  if (b) return !0;
  if (!S.has(T(e))) return !!_(e, () => {
  });
  const r = e.inventory.find((n) => !M.has(v(n, t(n)).key) && !I.has(n.templateId));
  return r ? (W(r, t(r), (n) => n ?? I.add(r.templateId)), !0) : !1;
}
const I = /* @__PURE__ */ new Set();
export {
  G as canDrawPictures,
  K as getCachedItemThumbnail,
  Q as pendingItemThumbnailCount,
  X as prepareBackpackPictures,
  _ as requestHeroPreview,
  W as requestItemThumbnail
};
