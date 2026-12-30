import { r as k, j as e, R as Ae } from "./torchworn-chunk-react-XGxoARbO.js";
import { u as Gs, U as $, i as De, o as on, t as as, r as Je, s as na, a as gs, p as dn, R as hs, g as Fs, b as Wa, h as fs, c as Al, d as Bl, w as Fl, f as Pl, e as us, l as zt, j as _l, k as Gn, m as Cn, A as Ga, n as ts, q as Us, v as Ua, x as Ls, y as Ol, S as Ht, z as Un, I as Be, B as qt, C as Ll, L as Ml, D as zl, E as Hl, F as ql, V as aa, G as cn, H as ta, J as Wl, K as Ya, M as Wt, N as zs, O as Gl, P as Ul, Q as Gt, T as Ka, W as Yl, X as Kl, Y as Ut, Z as Yn, _ as Vl, $ as Ql, a0 as Jl, a1 as Xl, a2 as Va, a3 as hn, a4 as Yt, a5 as Ys, a6 as Ks, a7 as Kt, a8 as Vt, a9 as Zl, aa as ei, ab as Tn, ac as xa, ad as Ss, ae as Qt, af as Dn, ag as se, ah as Vs, ai as si, aj as ni, ak as la, al as Ue, am as is, an as ia, ao as ai, ap as ti, aq as li, ar as ii, as as ri, at as oi, au as di, av as ci, aw as Jt, ax as Hs, ay as Qa, az as hi, aA as pi, aB as Cs, aC as Ja, aD as mi, aE as ui, aF as Xa, aG as Za, aH as xi, aI as Qs, aJ as gi, aK as ji, aL as bi, aM as fi, aN as yi, aO as Kn, aP as vi, aQ as ki, aR as et, aS as Xt, aT as Zs, aU as Ni, aV as wi, aW as Zt, aX as Ci, aY as Si, aZ as ws, a_ as $i, a$ as ga, b0 as Ii, b1 as Ti, b2 as Xe, b3 as ja, b4 as ra, b5 as Di, b6 as el, b7 as oa, b8 as Ei, b9 as st, ba as nt, bb as Ri, bc as Ai, bd as Bi, be as Fi, bf as Pi, bg as at, bh as _i, bi as tt, bj as lt, bk as pn, bl as Oi, bm as Li, bn as it, bo as Mi, bp as rt, bq as ot, br as zi, bs as Hi, bt as dt, bu as qi, bv as Wi, bw as Gi, bx as mn, by as Vn, bz as Ui, bA as Yi, bB as Ki, bC as Vi, bD as ct, bE as ht, bF as Qi, bG as Ji, bH as sl, bI as Xi, bJ as Zi, bK as er, bL as sr, bM as ba, bN as nr, bO as fa, bP as nl, bQ as al, bR as ar, bS as tr, bT as lr, bU as da, bV as js, bW as vn, bX as ir, bY as rr, bZ as or, b_ as dr, b$ as pt, c0 as cr, c1 as hr, c2 as pr, c3 as mr, c4 as mt, c5 as ur, c6 as xr, c7 as tl, c8 as gr, c9 as Qn, ca as un, cb as ll, cc as Ps, cd as jr, ce as br, cf as xn, cg as fr, ch as yr, ci as vr, cj as Jn, ck as kr, cl as Nr, cm as wr, cn as Cr, co as gn, cp as ut, cq as jn, cr as xt, cs as Sr, ct as $r, cu as Ir, cv as Tr, cw as Dr, cx as gt, cy as jt, cz as Er, cA as Rr, cB as Ar, cC as bt, cD as Br, cE as Fr, cF as il, cG as Pr, cH as rl, cI as Js, cJ as _r, cK as Or, cL as Lr, cM as ca, cN as Mr, cO as rs, cP as Xs, cQ as zr, cR as Hr, cS as ol, cT as qr, cU as Wr, cV as Gr, cW as dl, cX as Ur, cY as Yr, cZ as Kr, c_ as Vr, c$ as ft, d0 as Qr, d1 as Jr, d2 as Xr, d3 as Zr, d4 as cl, d5 as kn, d6 as yt, d7 as eo, d8 as so, d9 as vt, da as hl, db as no, dc as ao, dd as to, de as qe, df as lo, dg as Z, dh as bs, di as io, dj as ro, dk as Ms, dl as oo, dm as Nn, dn as wn, dp as co, dq as ho, dr as po, ds as kt, dt as mo, du as Nt, dv as uo, dw as wt, dx as xo, dy as go, dz as jo, dA as bo, dB as fo, dC as yo, dD as vo, dE as ko, dF as No, dG as wo } from "./torchworn-chunk-gameNightEntry-oDEbPb9C.js";
import { Sigil as Co, InscriptionText as So, WorldJournal as $o, InscriptionReader as Io } from "./torchworn-chunk-WorldUi-l0RzxNvz.js";
import { e as To } from "./torchworn-chunk-expeditionSummary-B6s3Ha9p.js";
import { CoopExpeditionSummary as Do } from "./torchworn-chunk-PartyCommand-CGtBiPNn.js";
import { s as Ct } from "./torchworn-chunk-graphicsQuality-CF8MnuQM.js";
import { TestMapPanel as Eo } from "./torchworn-chunk-TestMapPanel-Db-Jcs_a.js";
function pl(s, a) {
  return Gs(s, a);
}
const St = (s) => `${s} ${s === 1 ? "item" : "items"}`, Ro = ({ items: s, hidden: a, salvage: l, mats: o, sell: t, resale: d, allShown: i, nameOf: r, onToggleShown: m, onSalvage: p, onSell: h, onMark: g, onDone: y }) => {
  const D = s.map((q) => q.id).join(), [N, j] = k.useState(null), w = N?.picks === D ? N.how : null, S = w === "sell" ? t : w === "salvage" ? l : null, B = (q, Y) => (q === "sell" ? h : p)(Y.ids), L = (q, Y) => Y.doubts.length ? j({ how: q, picks: D }) : B(q, Y), b = s.length === 0, R = !b && s.every((q) => q.locked), U = s.filter((q) => !q.locked), T = U.length > 0 && U.every((q) => q.junk), _ = t ? Math.min(t.kept, l.kept) : l.kept;
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-picks has-ask", role: "region", "aria-label": "Picked items", "data-testid": "picks-bar", children: [
    S && w && /* @__PURE__ */ e.jsxs("div", { className: "tw-ask-pop", role: "group", "aria-label": `${w === "sell" ? "Sell" : "Salvage"} these?`, "data-testid": "picks-ask", children: [
      /* @__PURE__ */ e.jsxs("b", { children: [
        w === "sell" ? "Sell" : "Salvage",
        " ",
        St(S.ids.length),
        "?"
      ] }),
      /* @__PURE__ */ e.jsxs("ul", { className: "spd-picks-doubts", children: [
        S.doubts.slice(0, 5).map(({ item: q, why: Y }) => /* @__PURE__ */ e.jsxs("li", { children: [
          /* @__PURE__ */ e.jsx("b", { children: r(q) }),
          ": ",
          Y
        ] }, q.id)),
        S.doubts.length > 5 && /* @__PURE__ */ e.jsxs("li", { children: [
          "and ",
          S.doubts.length - 5,
          " more like these"
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "tw-ask-acts", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => j(null), children: "Keep them" }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-ghost-danger", onClick: () => B(w, S), children: [
          w === "sell" ? "Sell" : "Salvage",
          " (+",
          S.gold,
          "g)"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-picks-line", children: [
      /* @__PURE__ */ e.jsx("span", { role: "status", children: b ? "Tap items to pick them." : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsxs("b", { children: [
          s.length,
          " picked"
        ] }),
        a > 0 ? `, ${a} not shown` : "",
        l.slots > 0 ? ` · frees ${l.slots} slot${l.slots === 1 ? "" : "s"}` : ""
      ] }) }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: m, children: i ? "Pick none" : "Pick all" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: y, "data-testid": "picks-done", children: "Done" })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-picks-acts", children: [
      t && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", disabled: !t.ids.length, onClick: () => L("sell", t), children: [
        /* @__PURE__ */ e.jsx($, { name: "gold", size: 14 }),
        " Sell",
        t.ids.length ? ` ${t.ids.length} (+${t.gold}g)` : ""
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${t ? "" : "spd-btn-accent"}`, disabled: !l.ids.length, onClick: () => L("salvage", l), "data-testid": "picks-salvage", children: [
        /* @__PURE__ */ e.jsx($, { name: "salvage", size: 14 }),
        " Salvage",
        l.ids.length ? ` ${l.ids.length} (+${l.gold}g)` : ""
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: b, "aria-pressed": R, onClick: () => g("locked", !R), children: [
        /* @__PURE__ */ e.jsx($, { name: "lock", size: 14 }),
        " ",
        R ? "Unprotect" : "Protect"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: !U.length, "aria-pressed": T, onClick: () => g("junk", !T), children: [
        /* @__PURE__ */ e.jsx($, { name: "trash", size: 14 }),
        " ",
        T ? "Not junk" : "Junk"
      ] })
    ] }),
    (_ > 0 || l.ids.length > 0 && !t) && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
      l.ids.length > 0 && !t && `Salvage gives ${l.gold}g${o}. A merchant would pay ${d}g.`,
      _ > 0 && ` ${St(_)} can't go: protected or bound to you.`
    ] })
  ] });
};
function Ao(s, a, l, o, t = !1) {
  const d = (p) => ({ x: (p.left + p.right) / 2, y: (p.top + p.bottom) / 2 }), i = d(s[a]);
  let r = -1, m = 1 / 0;
  return s.forEach((p, h) => {
    if (h === a) return;
    const g = d(p), y = (g.x - i.x) * l + (g.y - i.y) * o, D = Math.abs((g.x - i.x) * o) + Math.abs((g.y - i.y) * l);
    if (y <= 1 || l !== 0 && !t && D > (s[a].bottom - s[a].top) / 2) return;
    const N = y + D * 2;
    N < m && (m = N, r = h);
  }), r;
}
const Bo = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] };
function Fo(s, a, l, o) {
  const t = s[a], d = t.closest("section"), i = (p, h = !1) => {
    const g = [t, ...p.filter((D) => D !== t)], y = Ao(g.map((D) => D.getBoundingClientRect()), 0, l, o, h);
    return y < 0 ? null : g[y];
  }, r = i(s.filter((p) => p.closest("section") === d));
  if (r) return r;
  const m = d?.getBoundingClientRect();
  return i(s.filter((p) => {
    const h = p.closest("section")?.getBoundingClientRect();
    return !m || !h || p.closest("section") === d ? !1 : l > 0 ? h.left >= m.right - 1 : l < 0 ? h.right <= m.left + 1 : o > 0 ? h.top >= m.bottom - 1 : h.bottom <= m.top + 1;
  }), !0) ?? t;
}
function Po(s, a, l) {
  const o = Bo[a.toLowerCase()];
  if (!o) return null;
  const t = [...s.querySelectorAll("[data-bag-id]:not(:disabled)")].filter((r) => r.getClientRects().length);
  if (!t.length) return null;
  let d = t.indexOf(document.activeElement);
  d < 0 && (d = t.findIndex((r) => r.dataset.bagId === l));
  const i = d < 0 ? t[0] : Fo(t, d, o[0], o[1]);
  return i.focus(), i.scrollIntoView({ block: "nearest" }), i.dataset.bagId ?? null;
}
const $t = {
  weapon: 1,
  armor: 2,
  ring: 3,
  wand: 4,
  potion: 5,
  scroll: 6,
  food: 7,
  thrown: 8,
  seed: 9,
  key: 10,
  misc: 11,
  gold: 12
};
function It(s, a) {
  switch (a) {
    case "all":
      return !0;
    case "weapons":
      return s.category === "weapon";
    case "armor":
      return s.category === "armor" || Ul(s);
    default:
      return s.category === "ring" || Gl(s);
  }
}
const _o = Cn, _s = (s) => pl(s) * Math.max(1, s.quantity);
function Tt(s, a) {
  return s.category !== "key" ? "" : typeof s.keyDepth != "number" ? "Opens a lock on any floor." : s.keyDepth === a ? `For Floor ${s.keyDepth}: this floor.` : s.keyDepth < a ? `For Floor ${s.keyDepth}, behind you: it opens nothing here.` : `For Floor ${s.keyDepth}, further down.`;
}
const Oo = (s) => !!s.questId && s.category !== "key", xs = (s) => !s.questId && s.category !== "key", Lo = [
  { id: "tools", label: "Class tools", icon: "crown" },
  { id: "potions", label: "Potions", icon: "potion" },
  { id: "scrolls", label: "Scrolls", icon: "scroll" },
  { id: "larder", label: "Food and oil", icon: "food" },
  { id: "throwing", label: "Throwing and seeds", icon: "target" },
  { id: "curios", label: "Curios", icon: "spark" },
  { id: "keys", label: "Keys", icon: "key" },
  { id: "quest", label: "Quest", icon: "chat" }
];
function Mo(s) {
  return Oo(s) ? "quest" : s.category === "key" ? "keys" : Kl.has(s.templateId) ? "tools" : Ut(s) ?? (s.category === "potion" ? "potions" : s.category === "scroll" ? "scrolls" : "curios");
}
const zo = {
  weapon: "sword",
  armor: "shield",
  head: "helmet",
  hands: "gloves",
  feet: "boots",
  ring: "ring",
  ring2: "ring",
  trinket: "trinket",
  trinket2: "trinket"
}, Ho = ({ hero: s }) => {
  const [a, l] = k.useState(null), o = Ht.map((t) => s.equipment[t]?.templateId ?? "").join();
  return k.useEffect(() => {
    let t = !0, d;
    return import("./torchworn-chunk-itemThumbnails-COvYX58r.js").then((i) => {
      t && (d = i.requestHeroPreview(s, l));
    }).catch(() => {
    }), () => {
      t = !1, d?.();
    };
  }, [s, o]), /* @__PURE__ */ e.jsx("span", { className: "spd-hero-figure", "aria-hidden": "true", children: a && /* @__PURE__ */ e.jsx("img", { src: a, alt: "", draggable: !1 }) });
};
function ha(...s) {
  let a = 0, l = 0;
  for (const o of s) {
    const t = Yt(o);
    a += t.scrap, l += t.arcaneDust;
  }
  return `${a ? `, ${a} scrap` : ""}${l ? `, ${l} dust` : ""}`;
}
const qo = ({ item: s, hero: a, merchant: l, coop: o }) => {
  const t = o ? { scrap: 0, arcaneDust: 0 } : Yt(s), d = (a.salvageMaterials?.scrap ?? 0) + t.scrap, i = (a.salvageMaterials?.arcaneDust ?? 0) + t.arcaneDust;
  return /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", "data-testid": "salvage-compare", children: [
    "Salvage: ",
    Ls(s),
    "g",
    o ? "" : ha(s),
    ". ",
    zs(s) ? "No merchant will take it." : `Sold to a merchant: ${Gs(s, l) * Math.max(1, s.quantity)}g.`,
    t.scrap > 0 && ` Scrap would stand at ${d}/${Ys} toward +1 on a weapon or armor${d >= Ys ? ": enough" : ""}.`,
    t.arcaneDust > 0 && ` Dust at ${i}/${Ks} toward new affixes${i >= Ks ? ": enough" : ""}.`
  ] });
}, Wo = ({
  engine: s,
  onClose: a,
  onStartThrow: l,
  onStartZap: o,
  onCoopCommand: t,
  onRefresh: d,
  onOpenSwap: i
}) => {
  const r = s.state.hero, m = (De.selectedId && on(r, De.selectedId) ? De.selectedId : null) ?? r.inventory.find(as)?.id ?? r.equipment.weapon?.id ?? r.inventory[0]?.id ?? null, [p, h] = k.useState(m), [g, y] = k.useState(De.category), [D, N] = k.useState(De.quick), [j, w] = k.useState(De.rarity), [S, B] = k.useState(De.sort), [L, b] = k.useState(De.view), [R, U] = k.useState(De.search), [T, _] = k.useState(De.equipOpen), [q, Y] = k.useState(!1), [V, F] = k.useState(!1), [z, f] = k.useState(!1), [H, ve] = k.useState(De.tab), [K, de] = k.useState(null), [Fe, ce] = k.useState(null), [ge, pe] = k.useState(null), [W, ke] = k.useState(null), ee = (n) => {
    h(n), de(null), Je({ selectedId: n });
  }, Pe = (n) => {
    ve(n), Je({ tab: n });
    const x = p ? on(r, p) : void 0, P = (oe) => as(oe) === (n === "gear"), G = x && (P(x) || n === "gear" && Yn(r, x.id)) ? void 0 : r.inventory.find(P);
    G && !ge && ee(G.id);
  }, _e = (n) => {
    y(n), Je({ category: n });
  }, We = (n) => {
    N(n), Je({ quick: n });
  }, Oe = (n) => {
    w(n), Je({ rarity: n });
  }, ie = (n) => {
    B(n), Je({ sort: n });
  }, Le = (n) => {
    b(n), Je({ view: n });
  }, os = (n) => {
    U(n), Je({ search: n });
  }, Ge = (n) => {
    _(n), Je({ equipOpen: n });
  }, $e = Ae.useRef(null), Ye = Ae.useRef(null);
  Ae.useLayoutEffect(() => {
    $e.current && ($e.current.scrollTop = De.scrollTop), Ye.current && (Ye.current.scrollTop = De.scrollTop);
  }, []);
  const [Ze] = k.useState(() => {
    const n = r.acquireSeq ?? 0;
    return De.seenSeq === null || De.seenSeq > n ? n : De.seenSeq;
  });
  k.useEffect(() => () => Je({ seenSeq: r.acquireSeq ?? 0 }), [r]);
  const Se = (n) => (n.acquired ?? 0) > Ze, Ne = (n) => Je({ scrollTop: n.currentTarget.scrollTop }), ds = s.isInShop(), we = (n) => s.isItemIdentified(n), Ee = s.packCapacity(), me = na(r.inventory), ue = me > Ee, je = (n, x) => {
    t ? t(n) : x(), d();
  }, Ie = /* @__PURE__ */ new Map();
  for (const n of r.inventory) Ie.set(n.id, s.evaluateItem(n));
  const Me = (n) => Ie.get(n.id)?.verdict ?? "none", Ke = (n) => !!n.junk || Me(n) === "junk", ps = (n) => !!(n.enchant || n.glyph || n.edges?.length || n.affixes?.some((x) => Kt.get(x)?.tier !== "minor")), Re = (n) => n.category === "weapon" || n.category === "armor" ? r.strength >= Fs(n) && !(n.cursed && n.cursedKnown) : n.maxCharges && n.templateId !== "spirit_bow" ? (n.charges ?? 0) > 0 : n.category !== "key" && n.category !== "misc", es = (n, x) => x === "none" || x === "new" && Se(n) || x === "upgrades" && (Me(n) === "upgrade" || Me(n) === "potential") || x === "junk" && Ke(n) || x === "enchanted" && ps(n) || x === "works" && Gt(r, n, we).length > 0 || x === "usable" && Re(n), c = { all: 0, weapons: 0, armor: 0, trinkets: 0 }, u = { none: 0, new: 0, upgrades: 0, works: 0, junk: 0, enchanted: 0, usable: 0 };
  for (const n of r.inventory) {
    if (as(n))
      for (const x of ["all", "weapons", "armor", "trinkets"]) It(n, x) && c[x]++;
    if (xs(n))
      for (const x of ["new", "upgrades", "works", "junk", "enchanted", "usable"]) es(n, x) && u[x]++;
  }
  const C = R.trim().toLocaleLowerCase(), A = (n) => !C || `${s.getDisplayName(n)} ${Ka(n)} ${gs(n) ?? ""} ${we(n) ? Yl(n) : ""}`.toLocaleLowerCase().includes(C), M = r.inventory.filter((n) => as(n) ? W ? !0 : !It(n, g) || !es(n, D) || j !== "any" && gs(n) !== j ? !1 : A(n) : !1), ae = r.inventory.filter((n) => !as(n)), E = s.state.currentDepth, Q = Lo.map((n) => ({
    ...n,
    items: ae.filter((x) => Mo(x) === n.id && (W || A(x) && (D === "none" || xs(x) && es(x, D)))).sort((x, P) => +(P.keyDepth === E) - +(x.keyDepth === E) || (P.keyDepth ?? 0) - (x.keyDepth ?? 0) || +!!P.favorite - +!!x.favorite || s.getDisplayName(x).localeCompare(s.getDisplayName(P)))
  })).filter((n) => n.items.length > 0), ye = [...M].sort((n, x) => {
    const P = S === "category" ? dn(n) - dn(x) : 0;
    if (P) return P;
    const G = +!!x.favorite - +!!n.favorite;
    if (G) return G;
    const oe = s.getDisplayName(n).localeCompare(s.getDisplayName(x)), He = ($t[n.category] ?? 99) - ($t[x.category] ?? 99), xe = (gs(x) ? hs[gs(x)].rank : -1) - (gs(n) ? hs[gs(n)].rank : -1);
    switch (S) {
      case "name":
        return oe;
      case "value":
        return _s(x) - _s(n) || oe;
      case "rarity":
        return xe || He || oe;
      case "useful":
        return Wa(Ie.get(x.id)) - Wa(Ie.get(n.id)) || xe || oe;
      case "strength":
        return (Fs(n) || 99) - (Fs(x) || 99) || He || oe;
      case "newest":
        return (x.acquired ?? 0) - (n.acquired ?? 0);
      default:
        return He || xe || oe;
    }
  }), fe = [], cs = /* @__PURE__ */ new Map();
  for (const n of ye) {
    if (n.stackable || !fs(n) || W) {
      fe.push({ item: n, count: 1, ids: [n.id] });
      continue;
    }
    const x = `${Al(n)}|${n.locked ? "L" : ""}${n.favorite ? "F" : ""}${n.junk ? "J" : ""}`, P = cs.get(x);
    if (P)
      P.count++, P.ids.push(n.id);
    else {
      const G = { item: n, count: 1, ids: [n.id] };
      cs.set(x, G), fe.push(G);
    }
  }
  const ze = [...fe, ...Q.flatMap((n) => n.items.map((x) => ({ item: x, count: 1, ids: [x.id] })))], An = !W && S === "category" && g === "all", en = (n) => {
    const x = dn(fe[n].item);
    return An && (n === 0 || dn(fe[n - 1].item) !== x) ? Ql[x].label : null;
  }, ne = ge !== null && !W, Ve = ge ? r.inventory.filter((n) => ge.has(n.id)) : [], Is = (H === "supplies" ? ze.slice(fe.length).filter((n) => xs(n.item)) : fe).flatMap((n) => n.ids), Bn = new Set(ze.flatMap((n) => n.ids)), Fn = Is.length > 0 && Is.every((n) => ge?.has(n)), he = (n) => n.every((x) => ge?.has(x)), be = (n) => {
    const x = new Set(ge ?? []), P = n.every((G) => x.has(G));
    for (const G of n) P ? x.delete(G) : (!on(r, G) || xs(on(r, G))) && x.add(G);
    pe(x);
  }, Te = () => {
    os(""), _e("all"), We("none"), Oe("any");
  }, Ts = () => {
    pe(null), D === "junk" && We("none");
  }, ss = !!R || g !== "all" || D !== "none" || j !== "any", ys = Bl(r, s.evalCtx), sn = () => {
    Te(), N("junk"), pe(new Set(ys)), Y(!1);
  }, Ds = Fl(r), v = Ds.find((n) => n?.id === p) ?? r.inventory.find((n) => n.id === p) ?? (W ? void 0 : ze[0]?.item ?? Ds[0]), te = !!(v && Ds.some((n) => n?.id === v.id)), I = v ? ze.find((n) => n.ids.includes(v.id)) : void 0, O = v && !te ? Ie.get(v.id) ?? s.evaluateItem(v) : void 0, re = s.groundItemsHere(), [X, Ce] = k.useState(null), J = re.find((n) => n.id === X) ?? re[0], vs = Pl(r, re), Es = !!(J && vs.some((n) => n.id === J.id)), ns = r.inventory.filter((n) => as(n) && Ke(n) && !n.locked && !n.favorite && !us(n)).sort((n, x) => _s(n) - _s(x))[0], ks = !!(J && as(J)), Pn = ks && !ns ? zt(r, s.evalCtx) : null, _n = Ae.useRef(null), nn = Ae.useRef(null), va = Ae.useRef(null), On = Ae.useRef(!1), qs = !!(q && v && !W), Ln = () => {
    nn.current = document.activeElement instanceof HTMLElement ? document.activeElement : null, Y(!0);
  }, ka = (n) => {
    ee(n), Ln();
  };
  Ae.useLayoutEffect(() => {
    if (qs) {
      const n = _n.current;
      n?.getClientRects().length && (On.current = !0, n.focus({ preventScroll: !0 }));
    } else if (nn.current) {
      const n = nn.current;
      nn.current = null, On.current && (On.current = !1, (n.getClientRects().length ? n : va.current)?.focus({ preventScroll: !0 }));
    }
  }, [qs]);
  const Na = () => {
    Y(!1);
  }, wa = (n) => {
    const x = ze.findIndex((G) => G.ids.includes(n)), P = ze[x]?.ids.find((G) => G !== n);
    ee(P ?? (ze[x + 1] ?? ze[x - 1])?.item.id ?? null), Y(!1);
  }, Ca = (n, x, P) => {
    ne || n.ctrlKey || n.metaKey ? (ee(x), be(P)) : ka(x);
  }, Sa = (n, x, P) => {
    n.preventDefault(), !W && (ee(x), be(P));
  }, Mn = (n) => W ? n.id === W.scrollId ? !1 : W.kind === "upgrade" ? n.category === "weapon" || n.category === "armor" || n.category === "ring" || n.category === "wand" : W.kind === "rune" ? Vl(n) === null : !s.isItemIdentified(n) : !0, $a = (n) => {
    const x = Yn(r, n.id);
    if (x) {
      if (t) {
        t({ type: "unequip_slot", slot: x });
        return;
      }
      s.unequipSlot(x), ee(n.id), d();
    }
  }, Sl = (n) => {
    if (Vt.includes(n.templateId)) {
      ke({ scrollId: n.id, kind: "rune" }), Pe("gear"), Y(!1);
      return;
    }
    if (n.category === "scroll" && (n.templateId === "scroll_upgrade" || n.templateId === "scroll_identify")) {
      ke({
        scrollId: n.id,
        kind: n.templateId === "scroll_upgrade" ? "upgrade" : "identify"
      });
      const P = (G) => G.id !== n.id && !we(G);
      Pe(n.templateId === "scroll_identify" && !r.inventory.some((G) => as(G) && P(G)) && ae.some(P) ? "supplies" : "gear"), Y(!1);
      return;
    }
    const x = _o(n) && !Yn(r, n.id);
    if (t) {
      x ? t({ type: "equip_item", itemId: n.id }) : (t({ type: "use_item", itemId: n.id }), a());
      return;
    }
    s.useItem(n.id), d(), x ? ee(n.id) : a();
  }, Rs = (n, x) => {
    const P = Gn(n, x);
    n.maxCharges && n.templateId !== "spirit_bow" && (P.kind === "zap" || P.kind === "cloak" || Ga.has(n.templateId)) && (n.charges ?? 0) <= 0 || P.kind !== "none" && (P.kind === "unequip" ? $a(n) : P.kind === "zap" ? (o(n.id), a()) : P.kind === "throw" ? (l(n.id), a()) : P.kind === "cloak" ? (t ? t({ type: "activate_cloak" }) : (s.activateCloak(), d()), a()) : Sl(n));
  }, Ia = (n) => {
    if (!(!W || !Mn(n))) {
      if (t) {
        t({ type: "use_item", itemId: W.scrollId, targetItemId: n.id }), ke(null), a();
        return;
      }
      s.useItem(W.scrollId, n.id), ke(null), d(), a();
    }
  }, Ta = (n, x) => {
    const P = r.quickslots[n];
    t && t({ type: "set_quickslot", index: n, itemId: P === x ? "" : x }), P === x ? s.setQuickslot(n, null) : (r.quickslots.forEach((G, oe) => {
      G === x && oe !== n && s.setQuickslot(oe, null);
    }), s.setQuickslot(n, x)), d();
  }, As = (n, x) => {
    const P = !n[x];
    je({ type: "item_mark", itemId: n.id, mark: x, on: P }, () => s.setItemMark(n.id, x, P));
  }, zn = (n) => {
    wa(n[0]), je({ type: "salvage_items", itemIds: n }, () => s.salvageItems(n));
  }, $l = (n) => {
    K === n.id ? de(null) : cn(r, [n], s.evalCtx, "salvage").doubts.length ? de(n.id) : zn([n.id]);
  }, Hn = (n, x = !1) => {
    wa(n.id), je({ type: "drop_item", itemId: n.id, ...x ? { cache: x } : {} }, () => s.dropItem(n.id, x));
  }, Da = (n, x) => {
    Ts(), ee(null), x === "sell" ? je({ type: "sell_items", itemIds: n, bulk: !1 }, () => s.sellItems(n, !1)) : je({ type: "salvage_items", itemIds: n }, () => s.salvageItems(n));
  }, Ea = (n, x) => {
    for (const P of Ve)
      n === "junk" && P.locked || !!P[n] !== x && je({ type: "item_mark", itemId: P.id, mark: n, on: x }, () => s.setItemMark(P.id, n, x));
  }, Ra = (n) => {
    for (const x of n) je({ type: "pickup_ground", groundItemId: x.id }, () => s.pickupGroundItem(x.id));
  }, an = (n, x) => {
    J && (je({ type: "swap_ground", groundItemId: J.id, dropItemId: n, mode: x }, () => s.swapGroundItem(J.id, n, x)), ee(J.id));
  }, qn = v?.category === "wand" ? _l(r, v.id, s.getVisibleEnemies()) : null, Qe = v ? Gn(v, te) : null, Aa = !!(v && (!te && (v.category === "weapon" || !Cn(v)) && v.category !== "key" || te && Qe?.kind !== "unequip")), Ba = Ae.useRef(null), Fa = Ae.useRef(null), Pa = (n) => {
    const x = Ba.current;
    if (!x || W || n.defaultPrevented || n.ctrlKey || n.metaKey || n.altKey) return;
    const P = n.target instanceof Element ? n.target : null;
    if (P?.closest('input, textarea, select, [contenteditable="true"]')) return;
    const G = P?.closest("[data-bag-id]"), oe = !!(G && v && !(I?.ids ?? [v.id]).includes(G.dataset.bagId)), He = !!Fa.current?.getClientRects().length;
    if (n.key === "Enter") {
      if (!v || ne || oe || P?.closest("button, a") && !(G && He)) return;
      n.preventDefault(), n.repeat || Rs(v, te);
      return;
    }
    if (n.key.startsWith("Arrow") || /^[wasd]$/i.test(n.key)) {
      if (qs && !x.querySelector(".spd-inv-left [data-bag-id]")?.checkVisibility({ visibilityProperty: !0 })) return;
      const Ns = Po(x, n.key, v?.id);
      Ns && (n.preventDefault(), ee(Ns));
      return;
    }
    if (n.key === " ") {
      if (ne || !G || !v || oe || te) return;
      n.preventDefault(), be(I?.ids ?? [v.id]);
      return;
    }
    if (n.repeat) return;
    const xe = n.key.toLowerCase(), le = v && !ne ? v : void 0, ms = le && !le.questId && le.category !== "key";
    if (xe === "t" && ys.length > 0 && !ne) sn();
    else if (xe === "l" && ne && Ve.length) Ea("locked", !Ve.every((Ns) => Ns.locked));
    else if (xe === "l" && ms) As(le, "locked");
    else if (xe === "f" && ms) As(le, "favorite");
    else if (xe === "j" && ms && !te && !le.locked) As(le, "junk");
    else if (xe === "x" && le && !te && !us(le))
      K === le.id ? zn([le.id]) : (Ln(), de(le.id));
    else if (xe === "delete" && le && !te && !le.locked && !le.questId) Hn(le);
    else if (/^[1-4]$/.test(xe) && le && Aa) Ta(Number(xe) - 1, le.id);
    else return;
    n.preventDefault();
  }, _a = Ae.useRef(Pa);
  _a.current = Pa, k.useEffect(() => {
    const n = (x) => _a.current(x);
    return window.addEventListener("keydown", n, !0), () => window.removeEventListener("keydown", n, !0);
  }, []);
  const Oa = (n) => {
    const x = r.quickslots.indexOf(n);
    return x >= 0 ? x + 1 : null;
  }, La = (n) => {
    if (n.category === "weapon") {
      const x = Jl(we(n) ? n : { ...n, level: 0 });
      return `${x.min}–${x.max} dmg`;
    }
    if (n.category === "armor") {
      const x = Xl(we(n) ? n : { ...n, level: 0 });
      return `${x.min}–${x.max} DR`;
    }
    return n.maxCharges ? `${n.charges ?? 0}/${n.maxCharges} charges` : n.quantity > 1 ? `×${n.quantity}` : Ka(n);
  }, tn = !!(v && v.maxCharges && v.templateId !== "spirit_bow" && (Qe?.kind === "zap" || Qe?.kind === "cloak" || Ga.has(v.templateId)) && (v.charges ?? 0) <= 0), Il = typeof window < "u" && window.matchMedia?.("(pointer: coarse)").matches, ln = (n) => Ua(r, n), Tl = (n, x) => {
    const P = we(n), G = n.category === "weapon" || n.category === "armor" ? Fs(n) : null, oe = G !== null && r.strength < G, He = Oa(n.id);
    return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      oe ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tl spd-badge-heavy", title: `Needs ${G} strength`, children: [
        /* @__PURE__ */ e.jsx($, { name: "strength", size: 10 }),
        G
      ] }) : P ? Se(n) ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-tl spd-badge-new", children: "New" }) : null : /* @__PURE__ */ e.jsx("span", { className: "spd-badge-tl spd-badge-unid", children: "?" }),
      x > 1 ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr", children: [
        "×",
        x
      ] }) : n.level > 0 && P ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr spd-badge-lvl", children: [
        "+",
        n.level
      ] }) : Number.isFinite(ln(n)) ? /* @__PURE__ */ e.jsxs("span", { className: `spd-badge-tr ${Zl(r.inventory, n.templateId) >= ln(n) ? "spd-badge-full" : ""}`, children: [
        n.quantity,
        "/",
        ln(n)
      ] }) : n.category === "key" && Va(n) ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr", children: [
        "F",
        n.keyDepth,
        n.quantity > 1 ? ` ×${n.quantity}` : ""
      ] }) : n.quantity > 1 ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr", children: [
        "×",
        n.quantity
      ] }) : n.maxCharges ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr spd-badge-chg", children: [
        n.charges ?? 0,
        "/",
        n.maxCharges
      ] }) : null,
      n.cursed && n.cursedKnown ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-bl spd-badge-curse", children: /* @__PURE__ */ e.jsx($, { name: "skull", size: 11 }) }) : P && (n.enchant || n.glyph) ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-bl spd-badge-ench", children: "✦" }) : null,
      He !== null ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-br spd-badge-qs", children: He }) : n.locked ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-br spd-badge-mark", title: "Protected", children: /* @__PURE__ */ e.jsx($, { name: "lock", size: 11 }) }) : n.favorite ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-br spd-badge-mark", title: "Favourite", children: "★" }) : null
    ] });
  }, Ma = (n, x, P, G = !1) => {
    const oe = s.getItemDisplayColor(n), He = Mn(n), xe = s.getDisplayName(n), le = n.junk ? "junk" : Me(n), ms = gs(n), Ns = ln(n), Ha = Va(n), qa = n.category === "key" && (n.keyDepth === void 0 || n.keyDepth === E), El = n.category === "key" && typeof n.keyDepth == "number" && n.keyDepth < E, Rl = Number.isFinite(Ns) ? `, ${n.quantity} of ${Ns}` : n.quantity > 1 ? `, ${n.quantity}` : "";
    return /* @__PURE__ */ e.jsxs(
      "button",
      {
        "data-bag-id": n.id,
        "aria-pressed": ne ? he(P) : v?.id === n.id,
        onContextMenu: (Wn) => {
          xs(n) && Sa(Wn, n.id, P);
        },
        disabled: !!(W && !He) || ne && !xs(n),
        "aria-label": `${xe}${x > 1 ? `, ${x} identical` : Rl}${Ha ? `, ${Ha}${qa ? ", this floor" : ""}` : ""}${ms ? `, ${hs[ms].name}` : ""}${le !== "none" ? `, ${hn[le].label}` : ""}`,
        title: n.category === "key" ? `${xe}: ${Tt(n, E)}` : `${xe}: ${Il ? "double-tap" : "double-click"} to ${Gn(n, !1).label}`,
        style: ts(n),
        className: `spd-item-card ${G ? "spd-pouch-card" : ""} ${qa ? "spd-pouch-here" : ""} ${El ? "spd-pouch-stale" : ""} ${we(n) ? "" : "spd-card-unid"} ${ms ? `spd-has-rar spd-rar-card-${ms}` : ""} ${v?.id === n.id ? "selected" : ""} ${ne && he(P) ? "spd-picked" : ""} ${W ? He ? "spd-target-eligible" : "spd-target-dim" : ""} ${n.cursed && n.cursedKnown ? "spd-cursed" : ""} ${le === "junk" ? "spd-card-junk" : ""}`,
        onClick: (Wn) => {
          W ? Ia(n) : Ca(Wn, n.id, P);
        },
        onDoubleClick: () => {
          !W && !ne && Rs(n, !1);
        },
        children: [
          /* @__PURE__ */ e.jsxs("span", { className: "spd-card-visual", style: { "--item-col": oe }, children: [
            /* @__PURE__ */ e.jsx(Be, { item: n, displayColor: oe, size: 34 }),
            Tl(n, x),
            ne && xs(n) && /* @__PURE__ */ e.jsx("span", { className: "spd-pick-mark", "aria-hidden": "true", children: he(P) && "✓" }),
            le !== "none" && /* @__PURE__ */ e.jsx("span", { className: `spd-card-verdict spd-verdict-${hn[le].tone}`, "aria-hidden": "true", title: hn[le].label, children: hn[le].glyph })
          ] }),
          /* @__PURE__ */ e.jsx("span", { className: "spd-card-name", children: xe })
        ]
      },
      n.id
    );
  }, za = g !== "all" || !!R || j !== "any" || ["works", "enchanted", "usable"].includes(D), Bs = r.salvageMaterials, rn = (n) => Ve.filter((x) => as(x) === n).length, Dl = ae.some((n) => xs(n) && Se(n));
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: a, children: /* @__PURE__ */ e.jsxs("div", { className: `spd-modal spd-inv-modal ${ne ? "spd-picking" : ""} ${W ? "spd-upgrading" : ""}`, ref: Ba, onClick: (n) => n.stopPropagation(), onKeyDown: (n) => {
    if (n.key === "Escape" && ne) {
      n.stopPropagation(), n.preventDefault(), Ts();
      return;
    }
    n.key === "Escape" && qs && _n.current?.getClientRects().length && (n.stopPropagation(), n.preventDefault(), Na());
  }, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head spd-inv-head", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-head-main", children: [
        /* @__PURE__ */ e.jsxs("h3", { children: [
          /* @__PURE__ */ e.jsx($, { name: "bag", size: 18 }),
          " Backpack"
        ] }),
        /* @__PURE__ */ e.jsxs(
          "span",
          {
            className: `spd-pack-meter ${ue ? "spd-pack-over" : me >= Ee - 2 ? "spd-pack-tight" : ""}`,
            role: "img",
            "aria-label": `Backpack ${me} of ${Ee} slots${ue ? ", over the limit: new pickups wait on the floor" : ""}`,
            title: "Spare gear, wands and artifacts take a slot each. Worn gear and everything in the pouches take none.",
            children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-pack-track", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx("span", { className: "spd-pack-fill", style: { width: `${Math.min(100, me / Ee * 100)}%` } }) }),
              /* @__PURE__ */ e.jsxs("span", { "aria-hidden": "true", children: [
                me,
                "/",
                Ee
              ] })
            ]
          }
        ),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-pill-badge spd-inv-hp", role: "img", "aria-label": `Health ${r.hp} of ${r.maxHp}${r.shield > 0 ? `, shield ${r.shield}` : ""}`, children: [
          /* @__PURE__ */ e.jsx("span", { className: "spd-inv-hp-track", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx("span", { className: "spd-inv-hp-fill", style: { width: `${Math.max(0, Math.min(100, r.hp / Math.max(1, r.maxHp) * 100))}%` } }) }),
          /* @__PURE__ */ e.jsxs("span", { "aria-hidden": "true", children: [
            r.hp,
            "/",
            r.maxHp,
            r.shield > 0 ? ` +${r.shield}` : ""
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-pill-badge spd-inv-str", title: "Strength", children: [
          /* @__PURE__ */ e.jsx($, { name: "strength", size: 14 }),
          " ",
          r.strength
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-pill-badge spd-pill-gold", children: [
          /* @__PURE__ */ e.jsx($, { name: "gold", size: 14 }),
          " ",
          r.gold,
          "g"
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", ref: va, onClick: a, "aria-label": "Close backpack", children: [
        /* @__PURE__ */ e.jsx($, { name: "close", size: 14 }),
        " ",
        /* @__PURE__ */ e.jsx("span", { className: "spd-hide-narrow", children: "Close" })
      ] })
    ] }),
    W && /* @__PURE__ */ e.jsxs("div", { className: "spd-scroll-banner", children: [
      /* @__PURE__ */ e.jsxs("span", { children: [
        /* @__PURE__ */ e.jsx($, { name: "spark", size: 14 }),
        " ",
        /* @__PURE__ */ e.jsx("b", { children: W.kind === "upgrade" ? "Pick a weapon, armor, ring or wand to upgrade (+1):" : W.kind === "rune" ? "Pick a weapon or armor to set the rune into:" : "Pick an unread item to identify:" })
      ] }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => ke(null), children: "Cancel" })
    ] }),
    !W && J && /* @__PURE__ */ e.jsxs("div", { className: "spd-ground-banner", role: "status", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-ground-what", children: [
        /* @__PURE__ */ e.jsx($, { name: Es ? "bag" : "warning", size: 14 }),
        " ",
        Es ? "On the floor here:" : ks ? "Bag full. On the floor:" : "Pouch full. On the floor:",
        " ",
        re.length > 1 ? /* @__PURE__ */ e.jsx("select", { "aria-label": "Item on the floor", value: J.id, onChange: (n) => Ce(n.target.value), children: re.map((n) => /* @__PURE__ */ e.jsx("option", { value: n.id, children: s.getDisplayName(n) }, n.id)) }) : /* @__PURE__ */ e.jsx("b", { style: ts(J), className: "spd-rar-name", children: s.getDisplayName(J) }),
        " ",
        /* @__PURE__ */ e.jsx(Us, { item: J, compact: !0 })
      ] }),
      Es ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", "data-testid": "bag-take", onClick: () => Ra([J]), children: "Take it" }),
        vs.length > 1 && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", "data-testid": "bag-take-all", onClick: () => Ra(vs), children: [
          "Take ",
          vs.length === re.length ? "all" : "",
          " ",
          vs.length
        ] })
      ] }) : ks ? ns ? /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", onClick: () => an(ns.id, "salvage"), children: [
        "Take it, salvage ",
        s.getDisplayName(ns),
        " (+",
        Ls(ns),
        "g)"
      ] }) : Pn ? /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => an(Pn.id, "drop"), children: [
        "Take it, leave ",
        s.getDisplayName(Pn),
        " here"
      ] }) : /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Pick an item below, then “Swap” in its details." }) : /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
        "You carry all ",
        Ua(r, J),
        " the pouch holds. Use one to make room."
      ] }),
      !us(J) && /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: "spd-btn",
          "data-testid": "bag-salvage-ground",
          "aria-label": `Salvage ${s.getDisplayName(J)} from the floor for ${Ls(J)} gold`,
          onClick: () => {
            if (Fe !== J.id) return ce(J.id);
            ce(null), je({ type: "salvage_ground", groundItemId: J.id }, () => s.salvageGroundItem(J.id));
          },
          children: [
            /* @__PURE__ */ e.jsx($, { name: "salvage", size: 14 }),
            " ",
            Fe === J.id ? "Sure? " : "",
            "Salvage it (+",
            Ls(J),
            "g)"
          ]
        }
      ),
      i && ks && Ol(r) <= 0 && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "data-testid": "open-swap", onClick: i, children: "Compare & swap…" })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-layout", "data-tab": H, children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-left", ref: Ye, onScroll: Ne, children: [
        /* @__PURE__ */ e.jsxs("div", { className: "tw-tabs spd-bag-tabs", role: "group", "aria-label": "Show", children: [
          /* @__PURE__ */ e.jsxs("button", { className: `tw-tab ${H === "gear" ? "active" : ""}`, "aria-pressed": H === "gear", "data-testid": "bag-tab-gear", onClick: () => Pe("gear"), children: [
            "Gear ",
            /* @__PURE__ */ e.jsx("span", { className: "tw-tab-n", children: ne && rn(!0) ? `✓${rn(!0)}` : `${me}/${Ee}` })
          ] }),
          /* @__PURE__ */ e.jsxs("button", { className: `tw-tab ${H === "supplies" ? "active" : ""}`, "aria-pressed": H === "supplies", "data-testid": "bag-tab-supplies", onClick: () => Pe("supplies"), children: [
            "Supplies ",
            /* @__PURE__ */ e.jsx("span", { className: "tw-tab-n", children: ne && rn(!1) ? `✓${rn(!1)}` : ae.length }),
            Dl && H === "gear" && !ne && /* @__PURE__ */ e.jsx("span", { className: "spd-tab-new", children: "New" })
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("section", { className: "spd-worn", "aria-label": "Worn", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "spd-equip-row", role: "group", "aria-label": "Equipped", children: [
            /* @__PURE__ */ e.jsx(Ho, { hero: r }),
            Ht.map((n) => {
              const x = r.equipment[n], P = x ? Mn(x) : !1, G = x && (n === "weapon" || n === "armor") && r.strength < Fs(x);
              return /* @__PURE__ */ e.jsxs(
                "button",
                {
                  "aria-pressed": !!(x && v?.id === x.id),
                  "aria-label": x ? `Worn, ${Un[n]}: ${s.getDisplayName(x)}${G ? ", too heavy" : ""}` : `${Un[n]}: nothing worn`,
                  disabled: !x || ne || !!(W && !P),
                  "data-bag-id": x?.id,
                  style: x ? ts(x) : void 0,
                  className: `spd-equip-card spd-slot-${n} ${x && v?.id === x.id ? "selected" : ""} ${W ? P ? "spd-target-eligible" : "spd-target-dim" : ""} ${x?.cursed && x.cursedKnown ? "spd-cursed" : ""}`,
                  onClick: () => {
                    x && (W ? Ia(x) : ka(x.id));
                  },
                  onDoubleClick: () => {
                    x && !W && Rs(x, !0);
                  },
                  children: [
                    /* @__PURE__ */ e.jsxs("span", { className: "tw-slot", children: [
                      x ? /* @__PURE__ */ e.jsx(Be, { item: x, displayColor: s.getItemDisplayColor(x), size: 34 }) : /* @__PURE__ */ e.jsx($, { name: zo[n], size: 22, className: "spd-slot-empty" }),
                      x && x.level > 0 && we(x) && /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr spd-badge-lvl", children: [
                        "+",
                        x.level
                      ] }),
                      x?.maxCharges ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr spd-badge-chg", children: [
                        x.charges ?? 0,
                        "/",
                        x.maxCharges
                      ] }) : null,
                      G && /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-bl spd-badge-heavy", title: "Too heavy for you", children: [
                        /* @__PURE__ */ e.jsx($, { name: "strength", size: 10 }),
                        Fs(x)
                      ] })
                    ] }),
                    /* @__PURE__ */ e.jsxs("span", { className: "spd-equip-info", children: [
                      /* @__PURE__ */ e.jsx("span", { className: "spd-equip-name spd-rar-name", children: x ? s.getDisplayName(x) : Un[n] }),
                      x && W?.kind === "upgrade" && we(x) && P && /* @__PURE__ */ e.jsx("span", { className: "spd-equip-sub", children: qt(r, x).join(" · ") })
                    ] })
                  ]
                },
                n
              );
            })
          ] }),
          /* @__PURE__ */ e.jsx(Ll, { hero: r }),
          T && !W && !t && /* @__PURE__ */ e.jsx(Ml, { engine: s, onChange: d })
        ] }),
        /* @__PURE__ */ e.jsxs("section", { className: "spd-bag", "aria-label": "Gear bag", children: [
          /* @__PURE__ */ e.jsx("div", { className: "spd-inv-results", children: W ? /* @__PURE__ */ e.jsx("span", { children: "Choose an item" }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            [["new", "New"], ["upgrades", "Upgrades"], ["junk", "Junk"]].filter(([n]) => D === n || u[n] > 0 && (n !== "junk" || ys.length === 0)).map(([n, x]) => /* @__PURE__ */ e.jsxs("button", { "aria-pressed": D === n, className: `spd-chip-btn spd-quick ${D === n ? "active" : ""}`, onClick: () => We(D === n ? "none" : n), children: [
              x,
              " ",
              /* @__PURE__ */ e.jsx("span", { className: "spd-tab-count", children: u[n] })
            ] }, n)),
            /* @__PURE__ */ e.jsxs("span", { className: ss ? "" : "spd-sr-only", role: "status", children: [
              M.length,
              " ",
              M.length === 1 ? "item" : "items"
            ] }),
            ss && /* @__PURE__ */ e.jsx("button", { className: "spd-inv-clear", onClick: Te, children: "Clear filters" }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-inv-many", children: [
              !ne && ys.length > 0 && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", "data-testid": "bag-tidy", title: "Pick out the junk, ready to salvage", onClick: sn, children: [
                /* @__PURE__ */ e.jsx($, { name: "salvage", size: 14 }),
                " Tidy up ",
                ys.length
              ] }),
              !ne && ze.length > 0 && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "data-testid": "bag-select", title: "Pick several items at once. Holding one down does the same.", onClick: () => {
                pe(/* @__PURE__ */ new Set()), Y(!1);
              }, children: "Select" }),
              /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${V || za ? "active" : ""}`, "aria-expanded": V, "aria-controls": "spd-inv-tool-options", onClick: () => F(!V), children: [
                "Options",
                za ? " •" : "",
                " ",
                /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: V ? "▴" : "▾" })
              ] })
            ] })
          ] }) }),
          V && !W && /* @__PURE__ */ e.jsxs("div", { className: "spd-bag-options", id: "spd-inv-tool-options", children: [
            /* @__PURE__ */ e.jsxs("label", { className: "spd-inv-search", children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-sr-only", children: "Search backpack" }),
              /* @__PURE__ */ e.jsx("input", { type: "search", value: R, placeholder: "Search items, or fire, dark, crit…", onChange: (n) => os(n.target.value) })
            ] }),
            /* @__PURE__ */ e.jsxs("select", { value: S, onChange: (n) => ie(n.target.value), "aria-label": "Sort by", children: [
              /* @__PURE__ */ e.jsx("option", { value: "category", children: "Sort: Type" }),
              /* @__PURE__ */ e.jsx("option", { value: "rarity", children: "Sort: Rarity" }),
              /* @__PURE__ */ e.jsx("option", { value: "useful", children: "Sort: Usefulness" }),
              /* @__PURE__ */ e.jsx("option", { value: "value", children: "Sort: Value" }),
              /* @__PURE__ */ e.jsx("option", { value: "strength", children: "Sort: Strength" }),
              /* @__PURE__ */ e.jsx("option", { value: "newest", children: "Sort: Newest" }),
              /* @__PURE__ */ e.jsx("option", { value: "name", children: "Sort: Name" })
            ] }),
            /* @__PURE__ */ e.jsxs("select", { value: j, onChange: (n) => Oe(n.target.value), "aria-label": "Filter by rarity", children: [
              /* @__PURE__ */ e.jsx("option", { value: "any", children: "Any rarity" }),
              zl.map((n) => /* @__PURE__ */ e.jsxs("option", { value: n, children: [
                hs[n].glyph,
                " ",
                hs[n].name
              ] }, n))
            ] }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-quick-filters", role: "group", "aria-label": "Show only", children: [
              [["weapons", "Weapons"], ["armor", "Armor"], ["trinkets", "Rings, wands, trinkets"]].map(([n, x]) => /* @__PURE__ */ e.jsxs("button", { "aria-pressed": g === n, className: `spd-chip-btn spd-quick ${g === n ? "active" : ""}`, onClick: () => _e(g === n ? "all" : n), children: [
                x,
                " ",
                /* @__PURE__ */ e.jsx("span", { className: "spd-tab-count", children: c[n] })
              ] }, n)),
              [["works", "Fits my gear"], ["enchanted", "Special"], ["usable", "Usable now"]].map(([n, x]) => /* @__PURE__ */ e.jsxs("button", { "aria-pressed": D === n, className: `spd-chip-btn spd-quick ${D === n ? "active" : ""}`, onClick: () => We(D === n ? "none" : n), children: [
                x,
                " ",
                /* @__PURE__ */ e.jsx("span", { className: "spd-tab-count", children: u[n] })
              ] }, n))
            ] }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-bag-options-row", children: [
              /* @__PURE__ */ e.jsxs("div", { className: "spd-view-toggle", role: "group", "aria-label": "View", children: [
                /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-icon ${L === "grid" ? "active" : ""}`, "aria-pressed": L === "grid", "aria-label": "Grid view", onClick: () => Le("grid"), children: /* @__PURE__ */ e.jsx($, { name: "grid", size: 16 }) }),
                /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-icon ${L === "list" ? "active" : ""}`, "aria-pressed": L === "list", "aria-label": "List view", onClick: () => Le("list"), children: /* @__PURE__ */ e.jsx($, { name: "list", size: 16 }) })
              ] }),
              !t && /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${T ? "active" : ""}`, "aria-pressed": T, onClick: () => Ge(!T), children: "Sets" }),
              /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${z || r.autoSalvage?.enabled ? "active" : ""}`, "aria-expanded": z, "aria-label": "Auto-salvage and pickup rules", onClick: () => f(!z), children: [
                "Pickup rules",
                r.autoSalvage?.enabled ? " •" : ""
              ] })
            ] }),
            z && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              /* @__PURE__ */ e.jsx(Hl, { rules: r.autoSalvage, onChange: (n) => je({ type: "auto_salvage", rules: n }, () => s.setAutoSalvage(n)) }),
              /* @__PURE__ */ e.jsx(ql, { rules: r.autoPickup, onChange: (n) => je({ type: "auto_pickup", rules: n }, () => s.setAutoPickup(n)) })
            ] })
          ] }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid-scroll", ref: $e, onScroll: Ne, children: fe.length === 0 && (ss || L === "list") ? /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-empty", children: [
            me === 0 ? "No spare gear in the bag." : "Nothing in the bag matches.",
            " ",
            ss && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: Te, children: "Clear filters" })
          ] }) : L === "list" && !W ? /* @__PURE__ */ e.jsx("ul", { className: "spd-inv-list", "aria-label": "Backpack items", children: fe.map(({ item: n, count: x, ids: P }, G) => {
            const oe = Me(n), He = en(G);
            return /* @__PURE__ */ e.jsxs(Ae.Fragment, { children: [
              He && /* @__PURE__ */ e.jsx("li", { className: "spd-shelf", children: He }),
              /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsxs(
                "button",
                {
                  "data-bag-id": n.id,
                  "aria-pressed": ne ? he(P) : v?.id === n.id,
                  onContextMenu: (xe) => Sa(xe, n.id, P),
                  className: `spd-inv-row ${v?.id === n.id ? "selected" : ""} ${ne && he(P) ? "spd-picked" : ""} ${n.cursed && n.cursedKnown ? "spd-cursed" : ""}`,
                  style: ts(n),
                  onClick: (xe) => Ca(xe, n.id, P),
                  onDoubleClick: () => {
                    ne || Rs(n, !1);
                  },
                  children: [
                    /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Be, { item: n, displayColor: s.getItemDisplayColor(n), size: 22 }) }),
                    /* @__PURE__ */ e.jsxs("span", { className: "spd-row-main", children: [
                      /* @__PURE__ */ e.jsxs("span", { className: "spd-row-name spd-rar-name", children: [
                        s.getDisplayName(n),
                        x > 1 ? ` ×${x}` : n.quantity > 1 ? ` ×${n.quantity}` : ""
                      ] }),
                      /* @__PURE__ */ e.jsxs("span", { className: "spd-row-sub", children: [
                        /* @__PURE__ */ e.jsx(Us, { item: n, compact: !0 }),
                        " ",
                        La(n),
                        !we(n) && fs(n) ? " · unidentified" : ""
                      ] })
                    ] }),
                    /* @__PURE__ */ e.jsxs("span", { className: "spd-row-side", children: [
                      n.locked && /* @__PURE__ */ e.jsx("span", { title: "Protected", "aria-label": "Protected", children: /* @__PURE__ */ e.jsx($, { name: "lock", size: 13 }) }),
                      n.favorite && /* @__PURE__ */ e.jsx("span", { title: "Favourite", "aria-label": "Favourite", children: "★" }),
                      /* @__PURE__ */ e.jsx(aa, { verdict: n.junk && oe !== "junk" ? "junk" : oe, compact: !0 }),
                      /* @__PURE__ */ e.jsxs("span", { className: "spd-row-val", children: [
                        _s(n),
                        "g"
                      ] })
                    ] }),
                    ne && /* @__PURE__ */ e.jsx("span", { className: "spd-pick-mark", "aria-hidden": "true", children: he(P) && "✓" })
                  ]
                }
              ) })
            ] }, n.id);
          }) }) : /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-grid", children: [
            fe.map(({ item: n, count: x, ids: P }, G) => {
              const oe = en(G);
              return /* @__PURE__ */ e.jsxs(Ae.Fragment, { children: [
                oe && /* @__PURE__ */ e.jsx("h4", { className: "spd-shelf", children: oe }),
                Ma(n, x, P)
              ] }, n.id);
            }),
            !W && !ss && Array.from({ length: Math.max(0, Ee - me) }, (n, x) => /* @__PURE__ */ e.jsx("span", { className: "tw-well", "aria-hidden": "true" }, `free-${x}`))
          ] }) })
        ] }),
        /* @__PURE__ */ e.jsxs("section", { className: "spd-pouch", "aria-label": "Pouches: no slots used", children: [
          Q.map((n) => /* @__PURE__ */ e.jsxs("div", { className: "spd-pouch-group", role: "group", "aria-label": n.label, children: [
            /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-label", children: [
              /* @__PURE__ */ e.jsx($, { name: n.icon, size: 14 }),
              " ",
              n.label
            ] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-pouch-items", children: n.items.map((x) => Ma(x, 1, [x.id], !0)) })
          ] }, n.id)),
          !ss && !!(Bs?.scrap || Bs?.arcaneDust) && /* @__PURE__ */ e.jsxs("div", { className: "spd-pouch-group", role: "group", "aria-label": "Materials", title: "Spent at a merchant's anvil", children: [
            /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-label", children: [
              /* @__PURE__ */ e.jsx($, { name: "salvage", size: 14 }),
              " Materials"
            ] }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-mats", children: [
              Bs.scrap > 0 && /* @__PURE__ */ e.jsxs("span", { children: [
                "Scrap: ",
                Bs.scrap
              ] }),
              Bs.arcaneDust > 0 && /* @__PURE__ */ e.jsxs("span", { children: [
                "Arcane Dust: ",
                Bs.arcaneDust
              ] })
            ] })
          ] }),
          Q.length === 0 && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: ss ? "Nothing in the pouches matches." : "The pouches are empty." })
        ] }),
        ne ? /* @__PURE__ */ e.jsx(
          Ro,
          {
            items: Ve,
            hidden: Ve.filter((n) => !Bn.has(n.id)).length,
            salvage: cn(r, Ve, s.evalCtx, "salvage"),
            mats: t ? "" : ha(...Ve.filter((n) => !us(n))),
            sell: ds ? cn(r, Ve, s.evalCtx, "sell", s.getFloor().merchant?.kind) : null,
            resale: cn(r, Ve.filter((n) => !us(n)), s.evalCtx, "sell").gold,
            allShown: Fn,
            nameOf: (n) => s.getDisplayName(n),
            onToggleShown: () => be(Is),
            onSalvage: (n) => Da(n, "salvage"),
            onSell: (n) => Da(n, "sell"),
            onMark: Ea,
            onDone: Ts
          }
        ) : !W && /* @__PURE__ */ e.jsx("p", { className: "spd-bag-keys", "aria-hidden": "true", children: [["Arrows", "move"], ["Enter", "use"], ["Space", "pick"], ["T", "tidy up"], ["X", "salvage"], ["Del", "drop"], ["L", "protect"], ["F", "favourite"], ["J", "junk"], ["1–4", "quick slot"]].map(([n, x]) => /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsx("kbd", { children: n }),
          " ",
          x
        ] }, n)) })
      ] }),
      !W && !ne && v && /* @__PURE__ */ e.jsxs("div", { className: "spd-mobile-sel-bar", role: "region", "aria-label": `Selected item: ${s.getDisplayName(v)}`, children: [
        /* @__PURE__ */ e.jsxs("button", { type: "button", className: "spd-mobile-sel-info", onClick: Ln, "aria-label": `Show details for ${s.getDisplayName(v)}`, children: [
          /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Be, { item: v, displayColor: s.getItemDisplayColor(v), size: 24 }) }),
          /* @__PURE__ */ e.jsxs("span", { className: "spd-mobile-sel-text", children: [
            /* @__PURE__ */ e.jsx("strong", { className: "spd-rar-name", style: ts(v), children: s.getDisplayName(v) }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              La(v),
              " · Details ▴"
            ] })
          ] })
        ] }),
        Qe && Qe.kind !== "none" && /* @__PURE__ */ e.jsxs(
          "button",
          {
            type: "button",
            className: "spd-btn spd-btn-accent",
            disabled: tn,
            onClick: () => Rs(v, te),
            children: [
              /* @__PURE__ */ e.jsx($, { name: Qe.iconName, size: 14 }),
              " ",
              Qe.label
            ]
          }
        )
      ] }),
      /* @__PURE__ */ e.jsx("div", { ref: Fa, className: `spd-inv-right ${qs ? "spd-sheet-open" : "spd-sheet-closed"}`, children: v ? /* @__PURE__ */ e.jsxs("div", { className: "spd-inspector", style: ts(v), children: [
        /* @__PURE__ */ e.jsxs("button", { type: "button", className: "spd-btn spd-sheet-close", ref: _n, onClick: Na, children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: "←" }),
          " Back to backpack"
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "tw-inspect-scroll", children: [
          /* @__PURE__ */ e.jsx(
            ta,
            {
              engine: s,
              item: v,
              worn: te,
              evaluation: O,
              price: { label: "Worth", gold: _s(v) },
              copies: I?.count,
              quickslot: Oa(v.id),
              coop: !!t,
              showUpgrade: W?.kind === "upgrade" || r.inventory.some((n) => n.templateId === "scroll_upgrade"),
              keyNote: v.category === "key" ? Tt(v, s.state.currentDepth) : ""
            }
          ),
          !s.isItemIdentified(v) && /* @__PURE__ */ e.jsxs("div", { className: "spd-id-note-box", children: [
            /* @__PURE__ */ e.jsxs("label", { className: "spd-hint-line", style: { display: "block", marginBottom: 4 }, children: [
              /* @__PURE__ */ e.jsx($, { name: "journal", size: 14 }),
              " Your note, kept on every one of these"
            ] }),
            /* @__PURE__ */ e.jsx(
              "input",
              {
                type: "text",
                className: "spd-note-input",
                placeholder: "e.g. Healing?, Flame?, Avoid!",
                value: s.getItemNote(v.templateId),
                onChange: (n) => {
                  s.setItemNote(v.templateId, n.target.value), d();
                }
              }
            ),
            /* @__PURE__ */ e.jsx("div", { className: "spd-note-chips", children: ["Healing?", "Flame?", "Upgrade?", "Avoid!"].map((n) => /* @__PURE__ */ e.jsx(
              "button",
              {
                type: "button",
                className: "spd-chip-btn",
                onClick: () => {
                  s.setItemNote(v.templateId, n), d();
                },
                children: n
              },
              n
            )) })
          ] }),
          !W && /* @__PURE__ */ e.jsxs("div", { className: "tw-more", children: [
            !te && J && !Es && ks && as(v) && /* @__PURE__ */ e.jsxs("div", { className: "tw-more-row", children: [
              /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: !!v.locked, onClick: () => an(v.id, "drop"), children: [
                "Swap for ",
                s.getDisplayName(J)
              ] }),
              !us(v) && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => an(v.id, "salvage"), children: [
                "Swap, salvage this (+",
                Ls(v),
                "g)"
              ] })
            ] }),
            /* @__PURE__ */ e.jsxs("div", { className: "tw-more-row has-ask", children: [
              !te && K === v.id && !us(v) && /* @__PURE__ */ e.jsxs("div", { className: "tw-ask-pop", role: "group", "aria-label": "Salvage this?", "data-testid": "salvage-ask", children: [
                /* @__PURE__ */ e.jsx(qo, { item: v, hero: r, merchant: s.getFloor().merchant?.kind, coop: !!t }),
                /* @__PURE__ */ e.jsxs("div", { className: "tw-ask-acts", children: [
                  /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => de(null), children: "Keep it" }),
                  /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-ghost-danger", onClick: () => zn([v.id]), children: [
                    "Salvage (+",
                    Ls(v),
                    "g",
                    ha(v),
                    ")"
                  ] })
                ] })
              ] }),
              te && Qe?.kind !== "unequip" && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => $a(v), children: [
                /* @__PURE__ */ e.jsx($, { name: "rotateLeft", size: 14 }),
                " Unequip"
              ] }),
              !te && (v.category === "potion" || v.category === "seed") && /* @__PURE__ */ e.jsxs(
                "button",
                {
                  className: "spd-btn",
                  onClick: () => {
                    l(v.id), a();
                  },
                  children: [
                    /* @__PURE__ */ e.jsx($, { name: "target", size: 14 }),
                    " Throw"
                  ]
                }
              ),
              !te && v.category === "food" && /* @__PURE__ */ e.jsxs(
                "button",
                {
                  className: "spd-btn",
                  title: `Render it into lamp oil instead of eating it (+${Ya(v.templateId)} oil, ${Wl} turns).`,
                  onClick: () => {
                    t ? t({ type: "render_food", itemId: v.id }) : s.renderFood(v.id), d();
                  },
                  children: [
                    /* @__PURE__ */ e.jsx($, { name: "torch", size: 14 }),
                    " Render into oil (+",
                    Ya(v.templateId),
                    ")"
                  ]
                }
              ),
              !te && v.category === "wand" && !!v.maxCharges && !s.getFloor().plainSenses && !Wt(r, v) && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsxs(
                  "button",
                  {
                    className: "spd-btn",
                    "data-testid": "attune-wand",
                    disabled: !!qn,
                    title: "Let this wand gather charge in place of another",
                    onClick: () => je({ type: "attune_wand", itemId: v.id }, () => s.attuneWand(v.id)),
                    children: [
                      /* @__PURE__ */ e.jsx($, { name: "bolt", size: 14 }),
                      " Attune"
                    ]
                  }
                ),
                qn && /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: qn })
              ] }),
              !te && v.category === "wand" && r.equipment.weapon?.templateId === "mages_staff" && v.templateId.startsWith("wand_") && /* @__PURE__ */ e.jsxs(
                "button",
                {
                  className: "spd-btn",
                  onClick: () => {
                    t ? t({ type: "imbue_staff", itemId: v.id }) : s.imbueStaff(v.id), ee(r.equipment.weapon?.id ?? null), d();
                  },
                  children: [
                    /* @__PURE__ */ e.jsx($, { name: "spark", size: 14 }),
                    " Imbue Staff"
                  ]
                }
              ),
              !te && ds && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsxs(
                  "button",
                  {
                    className: "spd-btn spd-btn-accent",
                    disabled: !!zs(v),
                    title: zs(v) ?? void 0,
                    onClick: () => {
                      t ? t({ type: "sell_item", itemId: v.id }) : (s.sellItem(v.id), d());
                    },
                    children: [
                      /* @__PURE__ */ e.jsx($, { name: "gold", size: 14 }),
                      " Sell 1 (+",
                      pl(v, s.getFloor().merchant?.kind),
                      "g)"
                    ]
                  }
                ),
                zs(v) && /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: zs(v) })
              ] }),
              !te && v.stackable && v.category !== "key" && !v.locked && /* @__PURE__ */ e.jsx(
                "button",
                {
                  className: "spd-btn",
                  title: "Leave it here and mark the spot on your map, to come back for",
                  onClick: () => Hn(v, !0),
                  children: "Stash here"
                }
              ),
              !te && !us(v) && /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${K === v.id ? "active" : ""}`, "aria-expanded": K === v.id, onClick: () => $l(v), title: "Break it down for 40% of its sale price. Works anywhere.", children: [
                /* @__PURE__ */ e.jsx($, { name: "salvage", size: 14 }),
                " Salvage"
              ] })
            ] }),
            fs(v) || !v.stackable || v.locked || v.favorite || v.junk ? /* @__PURE__ */ e.jsxs("div", { className: "tw-more-row", role: "group", "aria-label": "Marks", children: [
              /* @__PURE__ */ e.jsxs("button", { className: `spd-chip-btn ${v.locked ? "active" : ""}`, "aria-pressed": !!v.locked, onClick: () => As(v, "locked"), title: "Protected items are never sold, dropped or salvaged.", children: [
                /* @__PURE__ */ e.jsx($, { name: "lock", size: 13 }),
                " ",
                v.locked ? "Protected" : "Protect"
              ] }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-chip-btn ${v.favorite ? "active" : ""}`, "aria-pressed": !!v.favorite, onClick: () => As(v, "favorite"), title: "Favourites sort first and are kept out of bulk sales.", children: "★ Favourite" }),
              !te && /* @__PURE__ */ e.jsxs("button", { className: `spd-chip-btn ${v.junk ? "active" : ""}`, "aria-pressed": !!v.junk, disabled: !!v.locked, onClick: () => As(v, "junk"), title: "Junk is offered by the merchant's Sell all junk.", children: [
                /* @__PURE__ */ e.jsx($, { name: "trash", size: 13 }),
                " Junk"
              ] })
            ] }) : null,
            Aa && /* @__PURE__ */ e.jsxs("div", { className: "spd-qs-pin-bar", children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Quick slot" }),
              /* @__PURE__ */ e.jsx("div", { className: "spd-qs-pin-btns", children: [0, 1, 2, 3].map((n) => {
                const x = r.quickslots[n] === v.id;
                return /* @__PURE__ */ e.jsx(
                  "button",
                  {
                    className: `spd-qs-pin-btn ${x ? "active" : ""}`,
                    "aria-pressed": x,
                    "aria-label": x ? `Unpin from quickslot ${n + 1}` : `Pin to quickslot ${n + 1}`,
                    title: x ? `Unpin from Quickslot ${n + 1}` : `Pin to Quickslot ${n + 1} (Key ${n + 1})`,
                    onClick: () => Ta(n, v.id),
                    children: n + 1
                  },
                  n
                );
              }) })
            ] })
          ] })
        ] }),
        !W && /* @__PURE__ */ e.jsxs("div", { className: "tw-cta spd-inspector-actions", children: [
          Qe && Qe.kind !== "none" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: "spd-btn spd-btn-accent spd-btn-primary-cta",
                disabled: tn,
                "aria-describedby": tn ? "spd-item-action-reason" : void 0,
                onClick: () => Rs(v, te),
                children: [
                  /* @__PURE__ */ e.jsx($, { name: Qe.iconName, size: 15 }),
                  /* @__PURE__ */ e.jsx("span", { children: Qe.label })
                ]
              }
            ),
            tn && /* @__PURE__ */ e.jsx("span", { id: "spd-item-action-reason", className: "spd-hint-line", children: "No charges left" })
          ] }),
          !te && /* @__PURE__ */ e.jsxs(
            "button",
            {
              className: "spd-btn",
              disabled: !!v.locked,
              title: v.locked ? "Protected: take the protection off to drop it." : void 0,
              onClick: () => Hn(v),
              children: [
                /* @__PURE__ */ e.jsx($, { name: "trash", size: 14 }),
                " Drop"
              ]
            }
          )
        ] })
      ] }) : /* @__PURE__ */ e.jsxs("div", { className: "spd-inspector-empty", children: [
        /* @__PURE__ */ e.jsx("div", { style: { opacity: 0.55 }, children: /* @__PURE__ */ e.jsx($, { name: "bag", size: 28 }) }),
        /* @__PURE__ */ e.jsx("div", { children: "Select an item to inspect its stats, compare gear, or use it." })
      ] }) })
    ] })
  ] }) });
}, ml = (s) => s.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24), ul = (s) => (ni(s) >>> 0).toString(16).padStart(8, "0").slice(-4);
function Sn(s) {
  return !ei(s) && !/^(DAILY|WEEKLY)-/.test(s.seed);
}
function $n(s) {
  return {
    gen: s.gen,
    rules: s.rules,
    seed: s.seed,
    heroClass: s.heroClass,
    difficulty: s.difficulty,
    maxDepth: xa.includes(s.maxDepth) ? s.maxDepth : 25,
    challenges: Tn(s.challenges ?? []),
    origin: s.origin,
    ascension: s.ascensionLevel ?? 0,
    heroic: !!s.heroic,
    bossRush: !!s.bossRush,
    mystery: !!s.mysteryConsumables,
    knowsGenre: s.knowsGenre || void 0,
    recentRooms: s.recentRooms
  };
}
function Dt(s) {
  return {
    gen: s.gen,
    rules: s.rules,
    seed: s.seed,
    heroClass: s.heroClass,
    difficulty: s.difficulty === "hard" ? "hard" : "normal",
    maxDepth: xa.includes(s.maxDepth ?? 25) ? s.maxDepth ?? 25 : 25,
    challenges: Tn(s.challenges ?? []),
    origin: s.origin && Ss.has(s.origin) ? s.origin : void 0,
    ascension: s.ascension ?? 0,
    heroic: !!s.heroic,
    bossRush: !!s.bossRush,
    mystery: !!s.mystery,
    knowsGenre: s.knowsGenre || void 0,
    recentRooms: Qt(s.recentRooms)
  };
}
function En(s) {
  const a = [s.heroic && "heroic", s.bossRush && "rush", s.mystery && "unlabelled", s.knowsGenre && "seasoned"].filter(Boolean).join(","), l = ["TW2"];
  s.gen !== void 0 && l.push(`g=${s.gen}`, `r=${s.rules ?? 0}`), l.push(`seed=${ml(s.seed)}`), s.heroClass && l.push(`class=${s.heroClass}`), l.push(`diff=${s.difficulty}`, `depth=${s.maxDepth}`);
  const o = Vs.filter((i) => s.challenges.includes(i.id)).map((i) => i.id);
  o.length && l.push(`omens=${o.join(",")}`), s.origin && l.push(`origin=${s.origin}`), s.ascension && l.push(`asc=${s.ascension}`), a && l.push(`opt=${a}`);
  const t = si(s.recentRooms);
  t && l.push(`rooms=${t}`);
  const d = l.join("|");
  return `${d}|k=${ul(d)}`;
}
const bn = (s) => s !== void 0 && /^\d{1,6}$/.test(s) ? Number(s) : void 0;
function xl(s) {
  const a = s.replace(/\s+/g, "");
  if (a.length > 600) return { ok: !1, why: "That is too long to be a run code." };
  const l = /^TW(\d+)\|/i.exec(a);
  if (!l) return { ok: !1, why: "That is not a run code." };
  const o = Number(l[1]);
  if (o > 2) return { ok: !1, why: "This code is from a newer version of the game." };
  if (o === 2) {
    const B = /^(.*)\|k=([0-9a-f]{4})$/.exec(a);
    if (!B || ul(B[1]) !== B[2]) return { ok: !1, why: "Part of this code is missing or changed. Copy the whole line again." };
  }
  const t = new Map(a.split("|").slice(1).map((B) => [B.slice(0, B.indexOf("=")), B.slice(B.indexOf("=") + 1)])), d = ml(t.get("seed") ?? "");
  if (!d) return { ok: !1, why: "This code names no seed." };
  if (/^(DAILY|WEEKLY)-/.test(d)) return { ok: !1, why: "That is a daily or weekly seed: start it with its own button." };
  const i = [], r = (B) => (t.get(B) ?? "").split(",").filter(Boolean), m = t.get("class"), p = m && Object.hasOwn(se, m) ? m : void 0;
  m && !p && i.push("It names a hero this version does not have; choose your own.");
  const h = r(o === 1 ? "mut" : "omens"), g = Tn(h);
  g.length < new Set(h).size && i.push("Some of its omens are unknown here or cannot be combined, and were left out.");
  const y = t.get("origin"), D = y && Ss.has(y) ? y : void 0;
  y && !D && i.push("It names an origin this version does not have; it was left out.");
  const N = bn(t.get("depth")), j = r("opt"), w = {
    gen: bn(t.get("g")),
    rules: bn(t.get("r")),
    seed: d,
    heroClass: p,
    difficulty: t.get("diff") === "hard" ? "hard" : "normal",
    maxDepth: xa.includes(N ?? 25) ? N ?? 25 : 25,
    challenges: g,
    origin: D,
    ascension: Math.min(5, bn(t.get("asc")) ?? 0),
    heroic: j.includes("heroic"),
    bossRush: j.includes("rush"),
    mystery: j.includes("unlabelled"),
    knowsGenre: j.includes("seasoned") || void 0,
    recentRooms: Qt(t.get("rooms"))
  }, S = Dn(w);
  return S && i.unshift(S), { ok: !0, setup: w, notes: i };
}
function pa(s) {
  return [
    s.heroClass && se[s.heroClass].name,
    s.bossRush ? "Boss Rush" : s.maxDepth === 25 ? "Full descent" : `${s.maxDepth} floors`,
    `${s.difficulty === "hard" ? "Hard" : "Normal"}${s.ascension ? ` A${s.ascension}` : ""}`,
    s.heroic && "Heroic",
    s.origin && Ss.get(s.origin)?.name,
    s.mystery && "Unlabelled",
    ...s.challenges.map((a) => Vs.find((l) => l.id === a)?.name)
  ].filter(Boolean).join(" · ");
}
const Go = {
  layout: "Sides",
  teamCount: "Teams",
  friendlyFire: "Friendly fire",
  botSkill: "Bot skill",
  matchTurns: "Turn limit",
  floors: "Floors",
  revive: "When a hero falls",
  spectate: "Spectators see",
  kit: "Starting kit",
  raceWin: "Winner"
}, Uo = {
  layout: [["teams", "Teams"], ["ffa", "Free-for-all"]],
  teamCount: [["2", "2"], ["3", "3"], ["4", "4"]],
  friendlyFire: [["false", "Off"], ["true", "On"]],
  botSkill: [["novice", "Novice"], ["skilled", "Skilled"], ["veteran", "Veteran"]],
  matchTurns: [["0", "None"], ["100", "100 turns"], ["150", "150 turns"], ["260", "260 turns"], ["400", "400 turns"]],
  floors: [["3", "3"], ["4", "4"], ["5", "5"]],
  revive: [["downed", "Downed — revivable"], ["out", "Out"]],
  spectate: [["team", "Own team only"], ["open", "Everything"]],
  kit: [["even", "Even"], ["class", "Class kit"]],
  raceWin: [["first", "First to clear"], ["turns", "Fewest turns"]]
}, Yo = ({ lobby: s, client: a }) => {
  const l = Ue(s.settings), o = l === "coop" ? null : ia(l, s.settings.comp), t = (d, i) => {
    if (!o) return;
    const r = d === "friendlyFire" ? i === "true" : ["teamCount", "matchTurns", "floors"].includes(d) ? Number(i) : i;
    a.updateSettings({ comp: { ...o, [d]: r } });
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }, "data-testid": "mode-settings", children: [
    /* @__PURE__ */ e.jsxs("label", { className: "spd-hint-line", children: [
      "Mode:",
      /* @__PURE__ */ e.jsx(
        "select",
        {
          className: "spd-btn",
          style: { marginLeft: 4 },
          value: l,
          "data-testid": "mode-select",
          onChange: (d) => a.updateSettings({ mode: d.target.value, comp: void 0 }),
          children: Object.keys(is).map((d) => /* @__PURE__ */ e.jsxs("option", { value: d, children: [
            is[d].icon,
            " ",
            is[d].name
          ] }, d))
        }
      )
    ] }),
    /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", style: { flexBasis: "100%" }, children: is[l].blurb }),
    o && is[l].shows.filter((d) => d !== "teamCount" || o.layout === "teams").map((d) => /* @__PURE__ */ e.jsxs("label", { className: "spd-hint-line", children: [
      Go[d],
      ":",
      /* @__PURE__ */ e.jsx("select", { className: "spd-btn", style: { marginLeft: 4 }, value: String(o[d]), onChange: (i) => t(d, i.target.value), children: Uo[d].map(([i, r]) => /* @__PURE__ */ e.jsx("option", { value: i, children: r }, i)) })
    ] }, d))
  ] });
}, Ko = ({
  client: s,
  serverUrl: a,
  onServerUrlChange: l,
  connected: o,
  lobby: t,
  defaultRoomCode: d,
  onConnect: i,
  onClose: r
}) => {
  const [m, p] = k.useState("Adventurer"), [h, g] = k.useState(d || ""), [y, D] = k.useState([]), [N, j] = k.useState("");
  k.useEffect(() => {
    o && s.listRooms().then(D).catch(() => {
    });
  }, [o, s]);
  const w = t?.players.find((b) => b.playerId === s.playerId), S = !!w?.isHost, B = async (b, R) => {
    j("");
    const U = await s.createRoom(
      m,
      { maxDepth: b, isPublic: R, maxPlayers: 4, turnTimerSec: 25, unlocks: li() },
      d || void 0
    );
    U.ok || j(U.error || "Failed to create room.");
  }, L = async (b, R = !1) => {
    j("");
    const U = await s.joinRoom(b.trim().toUpperCase(), m, R);
    U.ok || j(U.error || "Could not join room.");
  };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: r, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (b) => b.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx($, { name: "gather", size: 20 }),
        " Online Co-op Multiplayer (1–4 Players)"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: r, children: [
        /* @__PURE__ */ e.jsx($, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-inspect-box", style: { marginTop: 0, marginBottom: 10 }, children: /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }, children: [
      /* @__PURE__ */ e.jsx("span", { style: { fontSize: "var(--spd-fs-md)", color: o ? "var(--venom-hi)" : "var(--blood-hi)", fontWeight: 700 }, children: o ? "● Connected" : "○ Disconnected" }),
      /* @__PURE__ */ e.jsx(
        "input",
        {
          value: a,
          onChange: (b) => l(b.target.value),
          className: "spd-btn",
          style: { flex: 1, minWidth: 160, textAlign: "left" },
          placeholder: "http://localhost:8001"
        }
      ),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: i, children: "Reconnect" })
    ] }) }),
    N && /* @__PURE__ */ e.jsx("div", { style: { color: "var(--blood-hi)", fontSize: "var(--spd-fs-md)", marginBottom: 8, fontWeight: 700 }, children: N }),
    t ? /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
      /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsxs("strong", { children: [
            "Room ",
            t.roomCode
          ] }),
          " · ",
          /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
            t.settings.roomName,
            " · Seed ",
            t.settings.seed
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", alignItems: "center", gap: 6 }, children: [
          /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn",
              onClick: async () => {
                try {
                  if (!navigator.clipboard) throw new Error("Clipboard unavailable");
                  await navigator.clipboard.writeText(t.roomCode), j(`Room code ${t.roomCode} copied. Share it with your party.`);
                } catch {
                  j(`Share this room code: ${t.roomCode}`);
                }
              },
              children: "Copy Room Code"
            }
          ),
          /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
            "Phase: ",
            t.phase
          ] })
        ] })
      ] }),
      t.phase === "lobby" && w && !w.spectator && /* @__PURE__ */ e.jsxs("div", { children: [
        /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", style: { marginBottom: 4 }, children: "Choose Your Hero Class:" }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: Object.keys(se).map((b) => /* @__PURE__ */ e.jsxs(
          "button",
          {
            className: `spd-btn ${w.heroClass === b ? "spd-btn-accent" : ""}`,
            onClick: () => s.selectHero(b),
            children: [
              se[b].icon,
              " ",
              se[b].name
            ]
          },
          b
        )) })
      ] }),
      S && t.phase === "lobby" && /* @__PURE__ */ e.jsx(Yo, { lobby: t, client: s }),
      !S && Ue(t.settings) !== "coop" && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        is[Ue(t.settings)].icon,
        " ",
        is[Ue(t.settings)].name,
        " — ",
        is[Ue(t.settings)].blurb
      ] }),
      Ue(t.settings) === "coop" && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", style: { margin: 0 }, children: [
        "Gold and iron keys are shared. ",
        t.settings.lootMode === "round_robin" ? "Items go to the next living teammate with space; the order advances after a successful pickup." : "The player who collects an item keeps it and can share it with a nearby teammate."
      ] }),
      S && t.phase === "lobby" && Ue(t.settings) === "coop" && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }, children: [
        /* @__PURE__ */ e.jsxs("label", { className: "spd-hint-line", children: [
          "Length:",
          /* @__PURE__ */ e.jsxs(
            "select",
            {
              className: "spd-btn",
              style: { marginLeft: 4 },
              value: t.settings.maxDepth,
              onChange: (b) => s.updateSettings({ maxDepth: Number(b.target.value) }),
              children: [
                /* @__PURE__ */ e.jsx("option", { value: 5, children: "5 (Sunken Cisterns)" }),
                /* @__PURE__ */ e.jsx("option", { value: 15, children: "15 (Medium · 3 regions)" }),
                /* @__PURE__ */ e.jsx("option", { value: 25, children: la(25) })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ e.jsxs("label", { className: "spd-hint-line", children: [
          "Loot:",
          /* @__PURE__ */ e.jsxs(
            "select",
            {
              className: "spd-btn",
              style: { marginLeft: 4 },
              value: t.settings.lootMode,
              onChange: (b) => s.updateSettings({ lootMode: b.target.value }),
              children: [
                /* @__PURE__ */ e.jsx("option", { value: "free_for_all", children: "Free for all" }),
                /* @__PURE__ */ e.jsx("option", { value: "round_robin", children: "Round robin" }),
                t.settings.lootMode === "shared_pool" && /* @__PURE__ */ e.jsx("option", { value: "shared_pool", children: "Free for all · shared resources" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ e.jsxs("label", { className: "spd-hint-line", children: [
          "Timer:",
          /* @__PURE__ */ e.jsxs(
            "select",
            {
              className: "spd-btn",
              style: { marginLeft: 4 },
              value: t.settings.turnTimerSec,
              onChange: (b) => s.updateSettings({ turnTimerSec: Number(b.target.value) }),
              children: [
                /* @__PURE__ */ e.jsx("option", { value: 0, children: "Off" }),
                /* @__PURE__ */ e.jsx("option", { value: 15, children: "15s" }),
                /* @__PURE__ */ e.jsx("option", { value: 25, children: "25s" }),
                /* @__PURE__ */ e.jsx("option", { value: 45, children: "45s" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ e.jsxs("label", { className: "spd-hint-line", style: { display: "inline-flex", alignItems: "center", gap: 4 }, children: [
          /* @__PURE__ */ e.jsx(
            "input",
            {
              type: "checkbox",
              checked: t.settings.hardcore,
              onChange: (b) => s.updateSettings({ hardcore: b.target.checked })
            }
          ),
          "Hardcore Permadeath"
        ] }),
        /* @__PURE__ */ e.jsxs("label", { className: "spd-hint-line", style: { display: "inline-flex", alignItems: "center", gap: 4 }, children: [
          /* @__PURE__ */ e.jsx(
            "input",
            {
              type: "checkbox",
              checked: !!t.settings.bossRush,
              onChange: (b) => s.updateSettings({ bossRush: b.target.checked, maxDepth: 25 })
            }
          ),
          "Boss Rush (5 bosses, draft between)"
        ] })
      ] }),
      /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 4 }, children: t.players.map((b) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
        /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsx("span", { className: "spd-dot", style: { background: b.color, display: "inline-block", width: 9, height: 9, borderRadius: "50%", marginRight: 6 } }),
          /* @__PURE__ */ e.jsx("b", { children: b.name }),
          " ",
          b.isHost ? /* @__PURE__ */ e.jsx($, { name: "crown", size: 13 }) : null,
          " ",
          b.spectator ? "(Spectator)" : `· ${se[b.heroClass].icon} ${se[b.heroClass].name}`,
          !b.spectator && Ue(t.settings) !== "coop" && ia(Ue(t.settings), t.settings.comp).layout === "teams" && /* @__PURE__ */ e.jsxs(
            "select",
            {
              className: "spd-btn",
              style: { marginLeft: 6, padding: "1px 4px", fontSize: "var(--spd-fs-sm)", borderColor: b.team !== void 0 ? ai[b.team] : void 0 },
              value: b.team === void 0 ? "" : String(b.team),
              disabled: t.phase !== "lobby" || !(S || b.playerId === s.playerId),
              "aria-label": `Team for ${b.name}`,
              onChange: (R) => s.setTeam(R.target.value === "" ? null : Number(R.target.value), b.playerId),
              children: [
                /* @__PURE__ */ e.jsx("option", { value: "", children: "Auto team" }),
                ti.slice(0, ia(Ue(t.settings), t.settings.comp).teamCount).map((R, U) => /* @__PURE__ */ e.jsx("option", { value: U, children: R }, R))
              ]
            }
          )
        ] }),
        /* @__PURE__ */ e.jsxs("span", { style: { fontSize: "var(--spd-fs-sm)", color: b.ready ? "var(--venom-hi)" : "#94a3b8", display: "inline-flex", alignItems: "center", gap: 6 }, children: [
          b.isBot ? "AI Ready" : b.connected ? b.spectator ? "Watching" : b.ready ? "Ready" : "Waiting…" : "Offline",
          S && t.phase === "lobby" && b.isBot && /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn",
              style: { padding: "1px 6px", fontSize: "var(--spd-fs-xs)" },
              onClick: () => s.removeBot(b.playerId),
              children: /* @__PURE__ */ e.jsx($, { name: "close", size: 14 })
            }
          )
        ] })
      ] }, b.playerId)) }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: [
        w && !w.spectator && t.phase === "lobby" && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => s.setReady(!w.ready), children: w.ready ? "Cancel Ready" : "Ready Up" }),
        S && t.phase === "lobby" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          t.players.filter((b) => !b.spectator).length < t.settings.maxPlayers && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => s.addBot(), children: "Add Bot" }),
          /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn spd-btn-accent",
              onClick: async () => {
                const b = await s.startGame(!1);
                b.ok ? r() : j(b.error || "Could not start.");
              },
              children: Ue(t.settings) === "coop" ? "Start Co-op Dungeon" : `${is[Ue(t.settings)].icon} Start ${is[Ue(t.settings)].name}`
            }
          ),
          t.hasSavedCampaign && /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn",
              onClick: async () => {
                const b = await s.startGame(!0);
                b.ok ? r() : j(b.error || "Could not resume.");
              },
              children: "Resume Saved Campaign"
            }
          )
        ] })
      ] })
    ] }) : /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
      /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", gap: 8, alignItems: "center" }, children: [
        /* @__PURE__ */ e.jsx("label", { style: { fontSize: "var(--spd-fs-md)" }, children: "Your Name:" }),
        /* @__PURE__ */ e.jsx(
          "input",
          {
            value: m,
            onChange: (b) => p(b.target.value),
            maxLength: 18,
            className: "spd-btn",
            style: { flex: 1 }
          }
        )
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !o, onClick: () => B(5, !0), children: "New party, 5 floors" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", disabled: !o, onClick: () => B(25, !0), children: "The full descent, 25 floors" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", disabled: !o, onClick: () => B(5, !1), children: "Private party" })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", gap: 6, alignItems: "center" }, children: [
        /* @__PURE__ */ e.jsx(
          "input",
          {
            value: h,
            onChange: (b) => g(b.target.value.toUpperCase()),
            placeholder: "Invite Code (e.g. ABCD)",
            maxLength: 8,
            className: "spd-btn",
            style: { width: 170 }
          }
        ),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !o || !h, onClick: () => L(h, !1), children: "Join Party" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", disabled: !o || !h, onClick: () => L(h, !0), children: "Spectate" })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { children: [
        /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }, children: [
          /* @__PURE__ */ e.jsx("strong", { style: { fontSize: "var(--spd-fs-lg)" }, children: "Public Rooms" }),
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => s.listRooms().then(D), children: "↻ Refresh" })
        ] }),
        y.length === 0 ? /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "No public co-op rooms yet. Create one above!" }) : /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: y.map((b) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
          /* @__PURE__ */ e.jsxs("div", { children: [
            /* @__PURE__ */ e.jsx("strong", { children: b.roomName }),
            " ",
            /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "[",
              b.roomCode,
              "] · ",
              b.playerCount,
              "/",
              b.maxPlayers,
              " · ",
              la(b.maxDepth),
              " · ",
              b.phase
            ] })
          ] }),
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", onClick: () => L(b.roomCode, b.phase !== "lobby"), children: b.phase === "lobby" ? "Join" : "Spectate" })
        ] }, b.roomCode)) })
      ] })
    ] })
  ] }) });
}, Vo = ({ allies: s, initialTargetId: a, items: l, onGive: o, me: t, onHand: d, getDisplayName: i, getDisplayColor: r, onClose: m }) => {
  const [p, h] = k.useState(s.find((T) => T.id === a)?.id ?? s[0]?.id ?? ""), [g, y] = k.useState(null), [D, N] = k.useState(1), [j, w] = k.useState(!1), [S, B] = k.useState(""), L = l.filter((T) => T.templateId !== "amulet_of_yendor"), b = L.find((T) => T.id === g), R = s.find((T) => T.id === p), U = b?.category === "weapon" ? R?.equipment.weapon : b?.category === "armor" ? R?.equipment.armor : void 0;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: () => {
    j || m();
  }, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (T) => T.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx($, { name: "trade", size: 20 }),
        " Trade with Nearby Teammates"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: j, onClick: m, children: [
        /* @__PURE__ */ e.jsx($, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    s.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Move within 2 tiles of a teammate to trade items." }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginBottom: 10 }, children: s.map((T) => /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: `spd-btn ${p === T.id ? "spd-btn-accent" : ""}`,
          disabled: j,
          onClick: () => {
            h(T.id), B("");
          },
          children: [
            /* @__PURE__ */ e.jsx("span", { style: { display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: T.color } }),
            T.playerName,
            " (",
            se[T.heroClass].icon,
            ")"
          ]
        },
        T.id
      )) }),
      b ? /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "trade-confirmation", children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          "Give ",
          i(b),
          " to ",
          R?.playerName ?? "your teammate",
          "?"
        ] }),
        U && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
          "Their equipped ",
          b.category,
          ": ",
          i(U)
        ] }),
        b.stackable && b.quantity > 1 && /* @__PURE__ */ e.jsxs("label", { children: [
          " Quantity ",
          /* @__PURE__ */ e.jsx(
            "input",
            {
              "aria-label": "Quantity to give",
              type: "number",
              min: 1,
              max: b.quantity,
              value: D,
              disabled: j,
              onChange: (T) => N(Number(T.target.value))
            }
          )
        ] }),
        S && /* @__PURE__ */ e.jsx("p", { role: "alert", className: "spd-hint-line", children: S }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", children: [
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn", disabled: j, onClick: () => {
            y(null), B("");
          }, children: "Cancel" }),
          /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn spd-btn-accent",
              disabled: j || !R || !Number.isSafeInteger(D) || D < 1 || D > b.quantity,
              onClick: async () => {
                w(!0);
                try {
                  const T = await o(p, b.id, D);
                  !T || T.ok ? m() : B(T.error ?? "The item could not be given.");
                } catch {
                  B("Could not reach the party. Check your connection and try again.");
                } finally {
                  w(!1);
                }
              },
              children: j ? "Sending…" : "Confirm gift"
            }
          ),
          d && t && R && b.category !== "armor" && Math.max(Math.abs(R.x - t.x), Math.abs(R.y - t.y)) <= 1 && /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn",
              disabled: j,
              title: "Put it in their quick slot, ready to use. If their slots are full they are asked first.",
              onClick: async () => {
                w(!0);
                const T = await d(R, b.id).catch(() => ({ ok: !1, error: "Could not reach the party. Check your connection and try again." }));
                w(!1), T.ok ? m() : B(T.error ?? "The item could not be given.");
              },
              children: "Straight to hand"
            }
          )
        ] })
      ] }) : L.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "No tradable items in your backpack." }) : /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", children: L.map((T) => /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: "spd-item-card",
          onClick: () => {
            p && (y(T.id), N(T.stackable ? 1 : T.quantity), B(""));
          },
          children: [
            /* @__PURE__ */ e.jsxs("span", { className: "tw-slot", children: [
              /* @__PURE__ */ e.jsx(Be, { item: T, displayColor: r(T), size: 32 }),
              T.quantity > 1 && /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr spd-badge-qty", children: [
                "×",
                T.quantity
              ] })
            ] }),
            /* @__PURE__ */ e.jsx("strong", { children: i(T) }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", style: { fontSize: "var(--spd-fs-xs)" }, children: [
              "Give → ",
              s.find((_) => _.id === p)?.playerName
            ] })
          ]
        },
        T.id
      )) })
    ] })
  ] }) });
}, gl = 400;
function jl(s) {
  const { title: a, icon: l, intro: o, testId: t, options: d, verb: i, also: r, none: m, onChoose: p, onLater: h } = s, [g, y] = k.useState(null), D = k.useRef(performance.now()), N = k.useRef(!1), j = k.useRef(null), w = d.map((R) => R.id).join();
  k.useEffect(() => {
    D.current = performance.now(), N.current = !1, y(null), j.current?.focus({ preventScroll: !0 });
  }, [w]);
  const S = (R) => () => {
    const U = performance.now();
    if (!N.current && U - D.current < gl) {
      D.current = U;
      return;
    }
    N.current = !0, R();
  }, B = m ? [...d, { id: "", name: m, icon: null, lines: [] }] : d, L = B.find((R) => R.id === g), b = !!(L?.id && r && !r.answered);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-boon-draft tw-lasting", "data-testid": t, role: "dialog", "aria-modal": "true", "aria-label": a, children: [
    /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsxs("h3", { children: [
      /* @__PURE__ */ e.jsx($, { name: l, size: 18 }),
      " ",
      a
    ] }) }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line tw-lasting-intro", children: o }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-lasting-list", "data-count": d.length, role: "radiogroup", "aria-label": a, children: B.map((R) => /* @__PURE__ */ e.jsxs(
      "button",
      {
        type: "button",
        role: "radio",
        "aria-checked": g === R.id,
        "data-choice": R.id || "none",
        className: `spd-boon-tile tw-lasting-card ${R.id ? "" : "tw-lasting-none"} ${g === R.id ? "is-picked" : ""}`,
        onClick: S(() => y(R.id)),
        children: [
          R.icon && /* @__PURE__ */ e.jsx("span", { className: "tw-lasting-icon", "aria-hidden": "true", children: R.icon }),
          /* @__PURE__ */ e.jsxs("span", { className: "tw-lasting-text", children: [
            /* @__PURE__ */ e.jsx("strong", { children: R.name }),
            R.lines.map((U, T) => /* @__PURE__ */ e.jsx("span", { className: "tw-lasting-line", children: U }, T))
          ] }),
          R.id && /* @__PURE__ */ e.jsx("span", { className: "tw-lasting-mark", "aria-hidden": "true", children: g === R.id ? "✓" : "" })
        ]
      },
      R.id || "none"
    )) }),
    r && /* @__PURE__ */ e.jsx("div", { className: "tw-lasting-also", children: r.ask }),
    /* @__PURE__ */ e.jsxs("div", { className: "tw-lasting-foot", children: [
      /* @__PURE__ */ e.jsx("button", { ref: j, type: "button", className: "spd-btn", "data-autofocus": !0, "data-choice-later": !0, onClick: S(h), children: "Decide later" }),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          type: "button",
          className: "spd-btn spd-btn-accent",
          "data-choice-confirm": !0,
          "aria-disabled": !L || b,
          onClick: S(() => {
            L && !b && p(L.id);
          }),
          children: L ? b ? r.needs : L.id ? i(L.name) : L.name : "Choose one first"
        }
      )
    ] })
  ] }) });
}
const Qo = ({ engine: s, meeting: a, onAnswer: l, onClose: o }) => {
  const t = ii(a.id), [d, i] = k.useState(null);
  if (!t) return null;
  const r = s.state.hero, m = s.getFloor().depth;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: o, "data-testid": "meeting", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end", role: "dialog", "aria-modal": "true", "aria-labelledby": "spd-meeting-title", onClick: (p) => p.stopPropagation(), style: { maxWidth: 460 }, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", style: { width: "100%" }, children: [
      /* @__PURE__ */ e.jsxs("h3", { id: "spd-meeting-title", style: { margin: 0 }, children: [
        t.icon,
        " ",
        t.name
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", autoFocus: !0, onClick: o, children: [
        /* @__PURE__ */ e.jsx($, { name: "close", size: 14 }),
        " Leave"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { style: { margin: 0, fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: a.false && t.falseText ? t.falseText : t.text }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-meeting-options", role: "group", "aria-label": "Your answers", children: t.options.map((p) => {
      const h = ri(a.id, p.id, r, r.gold, m), g = d === p.id;
      return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box spd-meeting-option", "data-open": g || void 0, children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "aria-expanded": g, "data-testid": `meeting-${p.id}`, onClick: () => i(g ? null : p.id), children: p.label }),
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--blood-hi)" }, children: "Costs:" }),
          " ",
          oi(p, a.id, m, r)
        ] }),
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--venom-hi)" }, children: "Gives:" }),
          " ",
          di(p, a.id, m, r)
        ] }),
        p.risk && /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("strong", { children: "Unsure:" }),
          " ",
          p.risk
        ] }),
        p.later && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "This will be remembered." }),
        g && /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !!h, "data-testid": `meeting-do-${p.id}`, onClick: () => l(p.id), children: h ?? "Do it. There is no taking it back" })
      ] }, p.id);
    }) })
  ] }) });
};
async function Rn(s) {
  try {
    if (navigator.clipboard?.writeText)
      return await navigator.clipboard.writeText(s), !0;
  } catch {
  }
  try {
    const a = document.createElement("textarea");
    a.value = s, a.setAttribute("readonly", ""), a.style.position = "fixed", a.style.opacity = "0", document.body.appendChild(a), a.select();
    const l = document.execCommand("copy");
    return a.remove(), l;
  } catch {
    return !1;
  }
}
function Ws(s) {
  return s.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24);
}
const Jo = ({ found: s, heroClass: a }) => /* @__PURE__ */ e.jsxs("section", { "aria-label": "Relic exhibit", "data-testid": "relic-exhibit", className: "spd-exhibit", children: [
  /* @__PURE__ */ e.jsx("strong", { children: "Relic exhibit" }),
  /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", children: ci.map((l) => {
    const o = s.includes(l.id);
    return /* @__PURE__ */ e.jsxs("figure", { className: `spd-exhibit-card${o ? "" : " is-missing"}`, children: [
      o && /* @__PURE__ */ e.jsx(Be, { item: Jt(l.id, `exhibit_${l.id}`), displayColor: l.color, size: 56 }),
      /* @__PURE__ */ e.jsxs("figcaption", { children: [
        /* @__PURE__ */ e.jsx("strong", { children: o ? l.name : "Empty case" }),
        /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: o ? `${l.place}, ${Hs[l.region].name}` : `Something is missing from ${Hs[l.region].name}.` }),
        o && /* @__PURE__ */ e.jsx("span", { children: l.use }),
        o && Qa(l.id, a) && /* @__PURE__ */ e.jsxs("em", { className: "spd-hint-line", children: [
          se[a].name,
          ": ",
          Qa(l.id, a)
        ] })
      ] })
    ] }, l.id);
  }) })
] });
function Xo(s, a) {
  const l = s.toLowerCase(), o = a.toLowerCase(), t = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set();
  return (/fire|ember|burning|cinder|brimstone|flame|blaze/.test(l) || /fire|flame|ember/.test(o)) && (t.add("Fire"), d.add("Frost"), d.add("Water")), (/frost|ice|chill/.test(l) || /frost|ice|frozen/.test(o)) && (t.add("Frost"), d.add("Fire")), (/skeleton|wraith|ghoul|necromancer|zombie|shade|spectral/.test(l) || /undead|bone|spectral/.test(o)) && (t.add("Poison"), t.add("Bleed"), d.add("Fire"), d.add("Arcane")), (/slime|ooze|bog|toxic|spider|scorpion|scorpio/.test(l) || /venom|toxic|acid/.test(o)) && (t.add("Poison"), d.add("Fire")), (/clockwork|golem|automaton|construct|repairer/.test(l) || /metal|stone|clockwork|armor/.test(o)) && (t.add("Bleed"), t.add("Poison"), d.add("Lightning")), (/crab|bog|marsh|water/.test(l) || /wet|water|swamp/.test(o)) && d.add("Lightning"), t.size === 0 && t.add("None"), d.size === 0 && d.add("Physical"), { resistances: [...t], weaknesses: [...d] };
}
const Zo = (s, a) => a ? 3 : 0;
function ed(s, a = [], l = Zo) {
  const o = /* @__PURE__ */ new Set([...s, ...a]), t = new Set(a);
  return Object.keys(Cs).map((d) => {
    const i = Cs[d], r = Xo(d, i.description);
    return {
      kind: d,
      name: i.name,
      hp: i.maxHp,
      minDmg: i.minDmg,
      maxDmg: i.maxDmg,
      dr: i.dr,
      exp: i.exp,
      isBoss: i.isBoss,
      isElite: i.isElite,
      description: i.description,
      move: ui(d),
      temper: Ja[d] && mi[Ja[d]],
      resistances: r.resistances,
      weaknesses: r.weaknesses,
      discovered: o.has(d),
      metThisRun: t.has(d),
      known: l(d, o.has(d))
    };
  });
}
function bl(s, a) {
  const l = ed(a.discovered, a.thisRun, a.knowledge), o = s.trim().toLowerCase();
  return l.filter((t) => {
    if (a.onlyDiscovered && !t.discovered) return !1;
    if (!o) return !0;
    if (!t.discovered) return !1;
    const d = [
      t.name,
      t.kind,
      t.description,
      // a search finds nothing the page would not show
      ...t.known >= 3 ? [t.move?.name ?? "", t.move?.text ?? "", t.move?.counter ?? "", ...t.resistances, ...t.weaknesses] : []
    ].join(" ").toLowerCase();
    return o.split(/\s+/).every((i) => d.includes(i));
  });
}
function sd(s, a, l) {
  const o = s.trim() ? hi(s) : pi, t = bl(s, { discovered: a, onlyDiscovered: !0, knowledge: l });
  return { rules: o, monsters: t };
}
const nd = ({ save: s }) => {
  const a = new Set(s.trophies ?? []), l = new Set(s.endlessMilestones ?? []), o = s.memorials ?? [];
  return /* @__PURE__ */ e.jsxs("section", { "aria-label": "Trophies and plaques", "data-testid": "hearth-honours", className: "spd-exhibit", style: { marginTop: 10 }, children: [
    /* @__PURE__ */ e.jsxs("strong", { children: [
      "Trophies (",
      a.size,
      "/",
      Xa.length,
      ")"
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }, children: Xa.map((t) => {
      const d = a.has(t.id);
      return /* @__PURE__ */ e.jsxs("figure", { className: `spd-exhibit-card${d ? "" : " is-missing"}`, "data-trophy": t.id, children: [
        /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", style: { fontSize: 26 }, children: d ? t.icon : "▫️" }),
        /* @__PURE__ */ e.jsxs("figcaption", { children: [
          /* @__PURE__ */ e.jsx("strong", { children: d ? t.name : t.pedestal }),
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: d ? t.lore : "Empty." })
        ] })
      ] }, t.id);
    }) }),
    (l.size > 0 || (s.charterCount ?? 0) > 0) && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsxs("strong", { children: [
        "Abyssal Milestones (",
        l.size,
        "/",
        Za.length,
        ")"
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }, children: Za.map((t) => {
        const d = l.has(t.id);
        return /* @__PURE__ */ e.jsxs("figure", { className: `spd-exhibit-card${d ? "" : " is-missing"}`, "data-milestone": t.id, children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", style: { fontSize: 22 }, children: d ? t.icon : "▫️" }),
          /* @__PURE__ */ e.jsxs("figcaption", { children: [
            /* @__PURE__ */ e.jsx("strong", { children: d ? t.name : "Unclaimed" }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: t.desc })
          ] })
        ] }, t.id);
      }) }),
      (s.charterCount ?? 0) > 0 && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", style: { marginTop: 4 }, children: [
        "📜 Guild Charters sealed at the Hearth: ",
        s.charterCount
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("strong", { children: "Weapon feats" }),
    /* @__PURE__ */ e.jsx("ul", { style: { listStyle: "none", margin: 0, padding: 0 }, children: Object.values(xi).map((t) => {
      const d = Math.min(t.target, s.weaponMastery?.[t.family] ?? 0);
      return /* @__PURE__ */ e.jsxs("li", { style: { marginTop: 4 }, children: [
        /* @__PURE__ */ e.jsxs("span", { style: { fontWeight: 700, color: d >= t.target ? "var(--venom-hi)" : void 0 }, children: [
          d >= t.target ? "✓ " : "",
          t.name
        ] }),
        " ",
        d,
        "/",
        t.target,
        /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", style: { display: "block" }, children: d >= t.target ? t.lore : t.goalText })
      ] }, t.id);
    }) }),
    /* @__PURE__ */ e.jsx("strong", { children: "Winning runs" }),
    o.length === 0 ? /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Win an expedition and its plaque hangs here." }) : /* @__PURE__ */ e.jsx("ol", { style: { margin: 0, paddingLeft: 20 }, children: o.map((t) => /* @__PURE__ */ e.jsxs("li", { style: { marginTop: 4 }, children: [
      /* @__PURE__ */ e.jsx("strong", { children: t.heroName }),
      t.heroName !== se[t.heroClass]?.name && `, ${se[t.heroClass]?.name ?? ""}`,
      " · level ",
      t.level,
      " · ",
      t.score,
      " points · ",
      t.turns,
      " turns",
      /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", style: { display: "block" }, children: [
        [t.weaponName, t.armorName, ...t.relics.map((d) => Qs.get(d)?.name)].filter(Boolean).join(", "),
        " (",
        t.date,
        ")"
      ] })
    ] }, t.id)) })
  ] });
};
function ad(s) {
  const a = s.code ? xl(s.code) : null;
  return a?.ok ? a.setup : { seed: s.seed, heroClass: s.heroClass, difficulty: s.difficulty, maxDepth: s.maxDepth, challenges: Tn(s.challenges), ascension: 0, heroic: !1, bossRush: !1, mystery: !1 };
}
function td({ engine: s, onPlay: a }) {
  const [l, o] = k.useState(gi), [t, d] = k.useState(""), i = s.state.config, r = l.find((m) => m.seed === i.seed && m.heroClass === i.heroClass);
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "seed-bookmarks", children: [
    /* @__PURE__ */ e.jsx("strong", { children: "Saved seeds" }),
    /* @__PURE__ */ e.jsxs(
      "form",
      {
        className: "spd-bookmark-form",
        onSubmit: (m) => {
          m.preventDefault(), o(ji({ seed: i.seed, heroClass: i.heroClass, note: t, savedAt: (/* @__PURE__ */ new Date()).toISOString(), difficulty: i.difficulty, maxDepth: i.maxDepth, challenges: i.challenges ?? [], code: Sn(i) ? En($n(i)) : void 0 })), d("");
        },
        children: [
          /* @__PURE__ */ e.jsx(
            "input",
            {
              type: "text",
              value: t,
              maxLength: 120,
              onChange: (m) => d(m.target.value),
              placeholder: r?.note || "Why is this one worth coming back to?",
              "aria-label": "Note for this run's seed"
            }
          ),
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn", type: "submit", children: r ? "Update note" : "Save this run's seed" })
        ]
      }
    ),
    l.map((m) => /* @__PURE__ */ e.jsxs("div", { className: "spd-bookmark", children: [
      /* @__PURE__ */ e.jsxs("div", { children: [
        /* @__PURE__ */ e.jsx("strong", { children: m.note || m.seed }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          se[m.heroClass]?.name ?? m.heroClass,
          " · ",
          la(m.maxDepth),
          m.difficulty === "hard" ? " · Hard" : "",
          m.challenges.length ? ` · ${m.challenges.length} ${m.challenges.length === 1 ? "omen" : "omens"}` : "",
          m.note ? ` · ${m.seed}` : ""
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", children: [
        a && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => a(ad(m)), children: "Play" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "aria-label": `Remove ${m.note || m.seed}`, onClick: () => o(bi(m.seed, m.heroClass)), children: "Remove" })
      ] })
    ] }, `${m.seed}|${m.heroClass}`))
  ] });
}
const ld = (s) => s ? s.slice(0, 10) : "";
function id(s) {
  return [
    ["Gear", s.finalGear?.join(", ")],
    ["Finds", (s.rareFinds ?? s.notable)?.join(", ")],
    ["Bosses", s.bosses?.map(Ni).join(", ")],
    ["Origin", s.origin ? Ss.get(s.origin)?.name : void 0],
    ["Boon", s.boon ? wi(s.boon)?.name ?? s.boon : void 0],
    ["Omens", [...(s.challenges ?? []).map(Zt), s.heroic ? "Heroic" : "", s.ascension ? `Ascension ${s.ascension}` : ""].filter(Boolean).join(", ")],
    ["Party", s.party?.join(", ")],
    ["Gold", s.goldFound !== void 0 ? `${s.goldFound} found, ${s.goldSpent ?? 0} spent` : void 0],
    ["Damage", s.damageDealt !== void 0 ? `${s.damageDealt} dealt, ${s.damageTaken ?? 0} taken` : void 0],
    ["Mind", s.sanityLow !== void 0 ? `lowest ${s.sanityLow}${s.darkTurns ? `, ${s.darkTurns} turns in the dark` : ""}` : void 0],
    ["At the end", s.conditions?.join(". ")],
    ["Seed", s.seed],
    ["Version", s.party ? void 0 : Dn(s) ?? void 0]
  ].filter((l) => !!l[1]);
}
const rd = ({ engine: s, history: a, onReplaySeed: l }) => {
  const [o, t] = k.useState({ outcome: "all", sortBy: "date", kind: "all", query: "" }), [d, i] = k.useState([]), [r, m] = k.useState(null), p = fi(a, o), h = yi(a), g = [...new Set(a.map(Kn))], y = d.map((j) => a.find((w) => w.id === j)), D = y[0] && y[1] ? vi(y[0], y[1], ki()) : null, N = (j) => j >= 0 ? `+${j}` : `${j}`;
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-archive", "data-testid": "archive", children: [
    h.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-bests", "aria-label": "Personal records", children: h.map((j) => /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
      /* @__PURE__ */ e.jsx("span", { children: j.label }),
      /* @__PURE__ */ e.jsx("strong", { children: j.value }),
      /* @__PURE__ */ e.jsx("small", { className: "spd-hint-line", children: j.run.name ?? se[j.run.heroClass]?.name ?? "" })
    ] }, j.label)) }),
    h.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Records count ordinary, daily and weekly runs. Challenge, seeded and party runs are listed below on their own." }),
    /* @__PURE__ */ e.jsx(td, { engine: s, onPlay: l }),
    a.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-archive-bar", children: [
      /* @__PURE__ */ e.jsxs("select", { "aria-label": "Show runs by outcome", value: o.outcome, onChange: (j) => t({ ...o, outcome: j.target.value }), children: [
        /* @__PURE__ */ e.jsx("option", { value: "all", children: "Every outcome" }),
        /* @__PURE__ */ e.jsx("option", { value: "victory", children: "Ended well" }),
        /* @__PURE__ */ e.jsx("option", { value: "dead", children: "Deaths" })
      ] }),
      g.length > 1 && /* @__PURE__ */ e.jsxs("select", { "aria-label": "Show runs by kind", value: o.kind, onChange: (j) => t({ ...o, kind: j.target.value }), children: [
        /* @__PURE__ */ e.jsx("option", { value: "all", children: "Every kind" }),
        g.map((j) => /* @__PURE__ */ e.jsx("option", { value: j, children: et[j] }, j))
      ] }),
      /* @__PURE__ */ e.jsxs("select", { "aria-label": "Sort runs by", value: o.sortBy, onChange: (j) => t({ ...o, sortBy: j.target.value }), children: [
        /* @__PURE__ */ e.jsx("option", { value: "date", children: "Newest" }),
        /* @__PURE__ */ e.jsx("option", { value: "score", children: "Score" }),
        /* @__PURE__ */ e.jsx("option", { value: "depth", children: "Depth" }),
        /* @__PURE__ */ e.jsx("option", { value: "kills", children: "Kills" }),
        /* @__PURE__ */ e.jsx("option", { value: "turns", children: "Turns" })
      ] }),
      /* @__PURE__ */ e.jsx("input", { type: "search", "aria-label": "Search past runs", placeholder: "Name, foe, gear, seed…", value: o.query, onChange: (j) => t({ ...o, query: j.target.value }) })
    ] }),
    D && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "run-comparison-box", children: [
      /* @__PURE__ */ e.jsxs("strong", { children: [
        D.runA.name ?? "First",
        " beside ",
        D.runB.name ?? "second"
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Score ",
        N(D.scoreDelta),
        " · Depth ",
        N(D.depthDelta),
        " · Kills ",
        N(D.killsDelta),
        " · Turns ",
        N(D.turnsDelta)
      ] }),
      (D.onlyAGear.length > 0 || D.onlyBGear.length > 0) && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Gear: ",
        D.onlyAGear.join(", ") || "—",
        " against ",
        D.onlyBGear.join(", ") || "—"
      ] }),
      D.pacingRows.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Reached on turn: ",
        D.pacingRows.slice(0, 5).map((j) => `Floor ${j.depth}: ${j.turnA ?? "—"} and ${j.turnB ?? "—"}`).join(" · ")
      ] })
    ] }),
    p.length === 0 && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: a.length ? "No run matches." : "Nobody has gone down yet. Finished runs are written here." }),
    p.map((j) => /* @__PURE__ */ e.jsxs("details", { className: "spd-inspect-box spd-run", style: { marginTop: 0 }, children: [
      /* @__PURE__ */ e.jsxs("summary", { children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          j.name ?? se[j.heroClass]?.name ?? "A delver",
          Kn(j) !== "random" && /* @__PURE__ */ e.jsx("span", { className: "spd-run-tag", children: et[Kn(j)] })
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          Xt(j),
          " · Level ",
          j.level
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          j.outcome === "victory" ? `${j.ending ? Zs(j.ending, j.maxDepth ?? 25).title : "Victory"}, Floor ${j.depth}${j.endless ? " of the Endless Depths" : ""}` : j.cause || `Fell on Floor ${j.depth}`,
          " · ",
          j.score.toLocaleString("en-US"),
          " points",
          j.turns ? ` · ${j.turns.toLocaleString("en-US")} turns` : "",
          " · ",
          j.kills,
          " kills",
          j.date ? ` · ${ld(j.date)}` : ""
        ] })
      ] }),
      /* @__PURE__ */ e.jsx("dl", { children: id(j).map(([w, S]) => /* @__PURE__ */ e.jsxs(Ae.Fragment, { children: [
        /* @__PURE__ */ e.jsx("dt", { children: w }),
        /* @__PURE__ */ e.jsx("dd", { children: S })
      ] }, w)) }),
      j.routes && j.routes.length > 0 && /* @__PURE__ */ e.jsxs("details", { className: "spd-run-route", children: [
        /* @__PURE__ */ e.jsx("summary", { children: "Route by floor" }),
        /* @__PURE__ */ e.jsx("ol", { children: j.routes.map((w) => /* @__PURE__ */ e.jsxs("li", { children: [
          /* @__PURE__ */ e.jsxs("strong", { children: [
            "Floor ",
            w.depth
          ] }),
          " ",
          w.turns,
          " turns",
          w.rooms > 1 ? ` · ${w.seen >= w.rooms ? "every room seen" : `skipped ${w.rooms - w.seen} of ${w.rooms} rooms`}` : "",
          w.returns ? ` · came back ${w.returns === 1 ? "once" : `${w.returns} times`}` : "",
          w.finds.length ? ` · found ${w.finds.join(", ")}` : ""
        ] }, w.depth)) })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginTop: 6 }, children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => void Rn(j.party || /^(DAILY|WEEKLY)-/.test(j.seed) ? j.seed : En(Dt(j))).then((w) => m(w ? j.id : null)), children: r === j.id ? "✓ Copied" : j.party || /^(DAILY|WEEKLY)-/.test(j.seed) ? "Copy seed" : "Copy run code" }),
        l && !j.party && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", title: "The same seed, omens, origin and length again. A chosen seed earns no embers or Ascension.", onClick: () => l(Dt(j)), children: "Replay seed" }),
        /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${d.includes(j.id) ? "spd-btn-accent" : ""}`, "aria-pressed": d.includes(j.id), onClick: () => i((w) => w.includes(j.id) ? w.filter((S) => S !== j.id) : [...w.slice(-1), j.id]), children: d.includes(j.id) ? "✓ Comparing" : "Compare" })
      ] })
    ] }, j.id))
  ] });
}, od = ["gnoll brute", "poison", "the dark", "Vaelor"];
function dd(s, a) {
  const l = ["warrior", "mage", "rogue", "huntress", "duelist", "cleric"][s % 6];
  return {
    v: 2,
    id: `dev-${Date.now()}-${s}`,
    date: new Date(Date.now() - s * 864e5).toISOString(),
    seed: `DEV-${s}`,
    entry: "random",
    outcome: s % 5 === 4 ? "victory" : "dead",
    ending: s % 5 === 4 ? "daylight" : void 0,
    name: ["Berit Pike", "Joren Sallow", "Edda Farrow", "Cael Wickham", "Runa Marrow", "Tove Quarry"][s % 6],
    heroClass: l,
    maxDepth: 25,
    depth: a,
    level: 2 + a,
    kills: 10 * a,
    score: 900 * a,
    turns: 420 * a,
    cause: `Slain by gnoll brute on Floor ${a}`,
    slainBy: "gnoll brute",
    finalGear: ["Longsword +2", "Scale Armor"]
  };
}
const cd = ({ engine: s, onConclude: a, onRefresh: l }) => {
  const o = Ci(s.state), t = (i, r) => {
    s.debugLean(i), r === "climb" ? (s.beginAmuletAscent(), s.debugConcludeClimb()) : r !== "offer" && s.claimAmuletVictory(r), a();
  }, d = { display: "flex", flexWrap: "wrap", gap: 6, margin: "6px 0" };
  return /* @__PURE__ */ e.jsxs("details", { className: "spd-inspect-box", style: { marginTop: 0, marginBottom: 10 }, "data-testid": "conclusion-lab", children: [
    /* @__PURE__ */ e.jsx("summary", { children: /* @__PURE__ */ e.jsx("strong", { children: "Endings and deaths" }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
      "Flame ",
      o.flame.toFixed(1),
      " · dark ",
      o.dark.toFixed(1),
      " · rest ",
      o.rest.toFixed(1),
      " · leaning: ",
      Si(s.state) ?? "none"
    ] }),
    /* @__PURE__ */ e.jsxs("div", { style: d, children: [
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => t("flame", "return"), children: ws.rekindled.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => t("dark", "return"), children: ws.long_dark.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => t("rest", "return"), children: ws.last_verse.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => t("balance", "return"), children: ws.tenth_watch.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => t("none", "climb"), children: ws.homecoming.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => t("none", "leave"), children: ws.daylight.title })
    ] }),
    /* @__PURE__ */ e.jsx("div", { style: d, children: ["flame", "dark", "rest", "balance", "none"].map((i) => /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => t(i, "offer"), children: [
      "Crown, ",
      i
    ] }, i)) }),
    /* @__PURE__ */ e.jsx("div", { style: d, children: od.map((i) => /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => {
      s.debugDie(i), a();
    }, children: [
      "Die: ",
      i
    ] }, i)) }),
    /* @__PURE__ */ e.jsxs("div", { style: d, children: [
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => {
        for (let i = 0; i < 6; i++) $i(dd(i, 3 + i * 2));
        l();
      }, children: "Add six past runs" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => {
        s.debugTrace({ id: `dev-${Date.now()}`, name: "Berit Pike", heroClass: "huntress", depth: 1, slainBy: "gnoll brute" }), l();
      }, children: "Trace on this floor" }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => {
        Ii((i) => {
          i.met = [];
        }), l();
      }, children: [
        "Forget traces met (",
        ga().met.length,
        ")"
      ] }),
      /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
        Ti().length,
        " runs in the archive"
      ] })
    ] })
  ] });
}, hd = ["sewers", "prison", "caves", "metropolis", "halls"], Et = (s) => Hs[s].name, Xn = (s) => s.length < 2 ? s.join("") : `${s.slice(0, -1).join(", ")} and ${s[s.length - 1]}`;
function pd(s) {
  const a = ja.get(s);
  return a ? [...a.sold] : Object.entries(Ei()).filter(([, l]) => l.has(s)).map(([l]) => l);
}
const md = {
  gold: "Chests, foes, and most floors.",
  amulet_of_yendor: "At the bottom.",
  worn_shortsword: "What a Vanguard starts with.",
  mages_staff: "What a Runecaster starts with.",
  studded_gloves: "What a Thornstalker starts with.",
  rapier: "What a Bladedancer starts with, and loose on early floors.",
  cudgel: "What a Lampbearer starts with.",
  dagger: "What a Nightblade starts with, and loose on early floors.",
  cloak_of_shadows: "What a Nightblade starts with.",
  spirit_bow: "What a Thornstalker starts with.",
  holy_tome: "What a Lampbearer starts with.",
  lore_page: "Loose pages, anywhere.",
  awakening_spark: "Guardians, and the finest wagers.",
  pickaxe: "Abandoned workings.",
  quest_keepsake: "Someone will ask you for it.",
  ring_gloam: "The Lampless, and hidden places."
}, ud = {
  weapon: "Loose on floors, in chests, and from guardians.",
  armor: "Loose on floors, in chests, and from guardians.",
  ring: "Chests, treasure rooms, and now and then loose on a floor.",
  wand: "Chests, treasure rooms, and now and then loose on a floor.",
  potion: "Loose on floors, in chests and alchemy rooms.",
  scroll: "Loose on floors, in chests and libraries.",
  thrown: "Loose on floors.",
  seed: "Gardens, alchemy rooms, and loose on floors.",
  fuel: "Beside the lamp oil, on some floors.",
  food: "Loose on floors, and from anyone selling supplies.",
  key: "Somewhere on the floor whose door it opens.",
  misc: "Treasure rooms and showpieces."
};
function xd(s) {
  const a = Xe[s], l = [], o = ja.get(s), t = Di.get(s), d = ra.get(s);
  o ? o.regions.length && l.push(`${Xn(o.regions.map(Et))}: floors, chests, and what foes carry.`) : t ? l.push("boss" in t.source ? "A guardian’s trophy, once a run." : "A hidden reliquary, once a run.") : d ? l.push(`${Et(d.region)}: ${d.place}.`) : Vt.includes(s) ? l.push("Elites, and drawn out of a piece by an arcanist.") : l.push(md[s] ?? ud[a.category] ?? "Somewhere below.");
  const i = pd(s);
  i.length && l.push(`${o && !o.regions.length ? "Only sold" : "Sold"} by the ${Xn(i.map((r) => el[r].name.replace(/^The /, "")))}.`);
  for (const r of oa.filter((m) => m.resultTemplateId === s)) l.push(`Alchemy pot: ${Xn(r.ingredients.map((m) => Xe[m]?.name ?? m))}.`);
  return o && (o.category === "weapon" || o.category === "armor") && o.regions.length && l.push("An armorer can recast a plain piece of its tier in this pattern."), l;
}
function gd() {
  return Object.values(Xe).map((s) => ({
    id: s.templateId,
    name: s.name,
    category: s.category,
    tier: s.tier,
    color: s.color,
    text: s.description,
    where: xd(s.templateId),
    regions: ja.get(s.templateId)?.regions ?? (ra.has(s.templateId) ? [ra.get(s.templateId).region] : hd)
  }));
}
const jd = {
  sconce: { name: "Cold sconces", text: "A wall lamp takes a flame and gives one back. Lit, it holds the dark off the room for good." },
  vigil_lamp: { name: "Vigil lamps", text: "Somebody meant these to be kept. Lighting one steadies the mind as well as the room." },
  ritual: { name: "Interrupted rites", text: "The chanters need all their voices. Break the circle and the rite falls in on itself." },
  avenues_lit: { name: "The lamplighter's round", text: "Lamps asked for by name matter more to the one asking than the oil they cost." },
  explorer: { name: "The lost", text: "Not everyone who went down is dead. A little help sends one home, and they remember." },
  rescue: { name: "Shackles", text: "The chains down here will open for anyone who stops to try them." },
  veiled_door: { name: "Doors that are not there", text: "A frayed mind can find a door in a wall. It opens. It does lead somewhere." },
  veiled_shrine: { name: "Shrines out of sight", text: "Some things only stand still for a mind that is coming apart, and they deal fairly, after their fashion." },
  veiled_peddler: { name: "The peddler nobody sees", text: "There is a trader who sells only to the badly frayed." },
  singing_stone: { name: "Singing stone", text: "The stone remembers a tune. Standing near it a while, so do you." },
  dark_reading: { name: "Marks for the dark", text: "Some writing shows only with the torch out, or when you are not yourself." },
  gloam_mark: { name: "Gloam marks", text: "Pale marks on the wall point to things. Whoever left them could see without a light." },
  hollow_met: { name: "The one who follows", text: "Stay long enough in the dark and something tall comes to look. Light sends it off. So does being in good spirits." },
  walked_dark: { name: "Walking blind", text: "With the torch out you are much harder to see, and so is everything else." },
  choir_circle: { name: "The Choir's circle", text: "Sit where they sat, and it is quiet for a time." },
  lair_terror: { name: "Lairs", text: "Behind the walls that breathe there is sometimes a thing the whole region has been walking round." },
  undone_guardian: { name: "Guardians", text: "Each guardian leans on something in its hall. Take that away first." },
  secret_chamber: { name: "Walls that breathe", text: "Water, moss or ash where none should be: there is a room behind it." },
  legacy: { name: "Those before you", text: "Now and then the bones are somebody you sent." }
}, bd = [
  { asks: "gloam_mark", until: "dark_reading", text: "Whoever left the gloam marks wrote more than marks. How did they read it?" },
  { asks: "walked_dark", until: "hollow_met", text: "With the torch out, it felt as though something else had stopped to listen." },
  { asks: "hollow_met", until: "veiled_shrine", text: "The tall one looked at an empty corner before it looked at you. What stands there?" },
  { asks: "singing_stone", until: "choir_circle", text: "The stone knows half a tune. Somebody sat somewhere and sang the rest." },
  { asks: "veiled_door", until: "veiled_peddler", text: "Someone had swept the floor behind the door that was not there." },
  { asks: "secret_chamber", until: "lair_terror", text: "Some of the walls that breathe have claw marks on this side." },
  { asks: "vigil_lamp", until: "avenues_lit", text: "The vigil lamps were on somebody's round. Who is still waiting for them?" }
], fd = ({ profile: s }) => {
  const a = nt.filter((l) => s.endings[l]);
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-archive", "data-testid": "journal-endings", children: [
    a.map((l) => {
      const o = ws[l], t = s.endings[l];
      return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, borderColor: o.color }, children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: o.icon }),
          " ",
          o.title
        ] }),
        /* @__PURE__ */ e.jsx("p", { style: { margin: "4px 0" }, children: o.memory }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          "First by ",
          t.name ? `${t.name}, ` : "",
          se[t.heroClass]?.name ?? "a delver",
          t.first ? `, ${t.first}` : "",
          t.times > 1 ? ` · ${t.times} times since the first telling` : ""
        ] })
      ] }, l);
    }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: a.length === 0 ? "No descent has come to its end yet." : a.length < nt.length ? "It could have gone another way. What you do on the way down is most of it." : "You have seen it end every way it can." })
  ] });
}, yd = ({ profile: s, now: a }) => {
  const [l, o] = k.useState(""), t = l.trim().toLowerCase(), d = (...g) => !t || g.join(" ").toLowerCase().includes(t), i = /* @__PURE__ */ new Set([...s.craft, ...Object.keys(a?.deeds ?? {})]), r = Object.entries(jd).filter(([g, y]) => i.has(g) && d(y.name, y.text)), m = [.../* @__PURE__ */ new Set([...s.gear, ...a?.gear ?? []])].map((g) => Kt.get(g) ?? Ri.get(g)).filter((g) => !!g).filter((g) => d(g.name, g.text)), p = bd.filter((g) => i.has(g.asks) && !i.has(g.until) && d(g.text)), h = i.size > 0 || s.gear.length > 0 || !!a?.gear.length;
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-archive", "data-testid": "journal-fieldcraft", children: [
    /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Written down once you have seen it for yourself." }),
    h && /* @__PURE__ */ e.jsx("div", { className: "spd-archive-bar", children: /* @__PURE__ */ e.jsx("input", { type: "search", "aria-label": "Search fieldcraft", placeholder: "Search…", value: l, onChange: (g) => o(g.target.value) }) }),
    r.length > 0 && /* @__PURE__ */ e.jsx("strong", { children: "The dungeon" }),
    r.map(([g, y]) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
      /* @__PURE__ */ e.jsx("strong", { children: y.name }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: y.text })
    ] }, g)),
    p.length > 0 && /* @__PURE__ */ e.jsx("strong", { children: "Unresolved" }),
    p.map((g) => /* @__PURE__ */ e.jsx("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: g.text }) }, g.asks)),
    m.length > 0 && /* @__PURE__ */ e.jsx("strong", { children: "Gear, at work" }),
    m.map((g) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
      /* @__PURE__ */ e.jsx("strong", { children: g.name }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        g.text,
        g.drawback ? ` ${g.drawback}` : ""
      ] })
    ] }, g.id)),
    !r.length && !m.length && !p.length && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: h && t ? "Nothing matches." : "Nothing yet." })
  ] });
}, Zn = {
  weapon: "Weapons",
  armor: "Armor",
  head: "Helmets",
  hands: "Gloves",
  feet: "Boots",
  ring: "Rings",
  wand: "Wands",
  potion: "Potions",
  scroll: "Scrolls & stones",
  thrown: "Thrown",
  fuel: "Torch oils",
  seed: "Seeds",
  food: "Food",
  key: "Keys",
  gold: "Gold",
  misc: "Artifacts & oddments"
}, vd = ({ found: s }) => {
  const [a, l] = k.useState(""), [o, t] = k.useState("all"), d = k.useMemo(gd, []), i = new Set(s), r = a.trim().toLowerCase(), m = d.filter((h) => (o === "all" || h.category === o) && (!r || `${h.name} ${h.where.join(" ")} ${i.has(h.id) ? `${h.text} ${st.get(h.id)?.name ?? ""}` : ""}`.toLowerCase().includes(r))), p = Object.keys(Zn).filter((h) => d.some((g) => g.category === h));
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-archive", "data-testid": "journal-compendium", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
      d.filter((h) => i.has(h.id)).length,
      " of ",
      d.length,
      " held. What an item does is written in once you have had one; where to look is not a secret."
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-archive-bar", children: [
      /* @__PURE__ */ e.jsx("input", { type: "search", "aria-label": "Search items", placeholder: "Name, place, merchant…", value: a, onChange: (h) => l(h.target.value) }),
      /* @__PURE__ */ e.jsxs("select", { "aria-label": "Kind of item", value: o, onChange: (h) => t(h.target.value), children: [
        /* @__PURE__ */ e.jsx("option", { value: "all", children: "Everything" }),
        p.map((h) => /* @__PURE__ */ e.jsx("option", { value: h, children: Zn[h] }, h))
      ] })
    ] }),
    m.map((h) => {
      const g = i.has(h.id), y = st.get(h.id);
      return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, borderColor: g ? h.color : void 0 }, children: [
        /* @__PURE__ */ e.jsx("strong", { children: h.name }),
        " ",
        /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          Zn[h.category],
          h.tier ? `, tier ${h.tier}` : "",
          g ? "" : ", not yet held"
        ] }),
        g && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: h.text }),
        g && y && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { children: y.name }),
          ": ",
          y.text,
          y.drawback ? ` ${y.drawback}` : ""
        ] }),
        h.where.map((D) => /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: /* @__PURE__ */ e.jsx("i", { children: D }) }, D))
      ] }, h.id);
    }),
    !m.length && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Nothing matches." })
  ] });
}, kd = {
  quartermaster: "bag",
  armorer: "shield",
  alchemist: "potion",
  arcanist: "spark",
  curio: "crown",
  peddler: "trade",
  archivist: "journal",
  lampless: "eye"
}, fn = {
  imbue: "salvage",
  temper: "salvage",
  enchant: "spark",
  rework: "settings",
  identify: "search",
  uncurse: "skull",
  refuel: "oil",
  mend: "heart",
  steady: "mind",
  alms: "gold",
  edge: "sword",
  attune: "bolt",
  transmute: "trade",
  extract: "spark",
  recast: "salvage",
  charge: "bolt",
  survey: "map",
  whisper: "eye",
  barter: "trade",
  unname: "skull",
  hold: "save",
  scout: "explore",
  bargain: "journal",
  restock: "bag"
}, ls = {
  all: { label: "All", has: () => !0 },
  gear: { label: "Gear", has: (s) => Cn(s) },
  magic: { label: "Magic", has: (s) => s.category === "wand" || s.category === "scroll" || s.category === "potion" },
  other: { label: "Supplies", has: (s) => !Cn(s) && !["wand", "scroll", "potion"].includes(s.category) }
}, Rt = 300, At = 2, Bt = ({ items: s, value: a, onPick: l, label: o }) => {
  const t = Object.keys(ls).filter((d) => d === "all" || s.some(ls[d].has));
  return t.length < 3 ? null : /* @__PURE__ */ e.jsx("div", { className: "spd-mk-chips", role: "group", "aria-label": o, children: t.map((d) => /* @__PURE__ */ e.jsxs("button", { className: `spd-chip-btn ${a === d ? "active" : ""}`, "aria-pressed": a === d, onClick: () => l(d), children: [
    ls[d].label,
    " ",
    s.filter(ls[d].has).length
  ] }, d)) });
}, Nd = ({ deltas: s }) => {
  const a = s.filter((l) => l.dir !== 0 && l.vs !== void 0).slice(0, 3);
  return a.length ? /* @__PURE__ */ e.jsx("span", { className: "spd-mk-glance", children: a.map((l) => /* @__PURE__ */ e.jsxs("span", { className: l.dir > 0 ? "spd-mk-up" : "spd-mk-down", children: [
    l.dir > 0 ? "▲" : "▼",
    " ",
    l.label,
    " ",
    l.vs,
    " → ",
    l.value
  ] }, l.key)) }) : null;
}, wd = ({ engine: s, onCoopCommand: a, onClose: l, onRefresh: o }) => {
  const [t, d] = k.useState("wares"), [i, r] = k.useState(null), [m, p] = k.useState(/* @__PURE__ */ new Set()), [h, g] = k.useState(null), [y, D] = k.useState(null), [N, j] = k.useState(null), [w, S] = k.useState(null), [B, L] = k.useState("all"), [b, R] = k.useState("all"), [U, T] = k.useState(""), [_, q] = k.useState(null), Y = k.useRef(null), V = s.getFloor(), F = s.state.hero, z = F.gold, f = Ai(V), H = el[f.kind], ve = s.evalCtx, K = (c) => `${s.getDisplayName(c)}${c.quantity > 1 ? ` ×${c.quantity}` : ""}`, de = [...V.buyback ?? []].reverse(), Fe = s.getShopServices(), ce = V.shopHaggled ?? "none", ge = Bi(F), pe = s.packCapacity() - na(F.inventory), W = (c, u) => c ? q(u) : u.go();
  k.useEffect(() => {
    const c = Y.current;
    !c || c.gold === z || (Y.current = null, j({ text: c.text, tone: "good", undo: c.undo }));
  }, [z]);
  const ke = k.useRef(null);
  k.useEffect(() => {
    document.activeElement === document.body && ke.current?.focus({ preventScroll: !0 });
  });
  const ee = (c, u, C, A) => {
    if (Y.current = { text: C, undo: A, gold: z }, j(null), a) a(c);
    else {
      const M = u();
      if (M === !1 || typeof M == "object" && M !== null && "ok" in M && !M.ok) {
        Y.current = null;
        const ae = s.state.log[s.state.log.length - 1];
        j({ text: ae?.text ?? "That did not go through.", tone: "bad" });
      } else s.state.hero.gold === z && (Y.current = null, j({ text: C, tone: "good", undo: A }));
    }
    o();
  }, Pe = zt(F, ve), _e = (c, u) => {
    const C = V.shopItems.indexOf(c), A = c.item.id, M = u ? Gs(u, f.kind) * Math.max(1, u.quantity) : 0;
    W(c.price >= Rt || !!(u && fs(u) && Vn(mn(u)) >= At), {
      title: `Buy ${K(c.item)}?`,
      lines: [`You pay ${c.price}g${M ? `, less ${M}g for ${K(u)}` : ""}.`, `Your purse: ${z}g → ${z - c.price + M}g.`, ...c.item.cursed ? ["It is cursed: once worn, it stays on until the curse is lifted."] : []],
      yes: `Buy · ${c.price - M}g`,
      go: () => ee(
        { type: "buy_shop", index: C, itemId: A, ...u ? { tradeInId: u.id } : {} },
        () => s.buyShopItem(C, A, u?.id),
        `Bought ${K(c.item)} for ${c.price}g${u ? `, trading in ${K(u)}` : ""}.`
      )
    });
  }, We = (c) => {
    const u = c.item, C = s.evaluateItem(u), A = c.price - z, M = dt(F, V, c, z), ae = qi(V, u.id), E = M !== null && A <= 0, Q = E && Pe && !dt(F, V, c, z, Pe) ? Pe : null, ye = Q ? Gs(Q, f.kind) * Math.max(1, Q.quantity) : 0, fe = i === u.id || !!c.showpiece, cs = gs(u);
    return /* @__PURE__ */ e.jsxs(
      "li",
      {
        className: `spd-mk-ware ${c.showpiece ? "spd-mk-show" : ""} ${c.isDeal ? "spd-mk-deal" : ""} ${A > 0 ? "spd-mk-short" : ""}`,
        style: ts(u),
        children: [
          /* @__PURE__ */ e.jsxs("button", { className: "spd-mk-ware-main", "aria-expanded": fe, disabled: c.showpiece, onClick: () => r(fe ? null : u.id), children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-icon-well", style: { borderColor: cs ? hs[cs].color : s.getItemDisplayColor(u) }, children: /* @__PURE__ */ e.jsx(Be, { item: u, displayColor: s.getItemDisplayColor(u), size: c.showpiece ? 40 : 28 }) }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
              c.showpiece && /* @__PURE__ */ e.jsx("span", { className: "spd-mk-ribbon", children: "Showpiece · one of a kind" }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-shop-name", children: [
                /* @__PURE__ */ e.jsx("strong", { className: "spd-rar-name", children: K(u) }),
                " ",
                /* @__PURE__ */ e.jsx(Us, { item: u, compact: !c.showpiece }),
                c.isDeal && /* @__PURE__ */ e.jsx("span", { className: "spd-deal-tag", children: "Marked down" }),
                u.cursed && /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-cursed", children: [
                  /* @__PURE__ */ e.jsx($, { name: "skull", size: 12 }),
                  " Cursed"
                ] }),
                fs(u) && /* @__PURE__ */ e.jsx(aa, { verdict: C.verdict }),
                fs(u) && /* @__PURE__ */ e.jsx(Wi, { mates: Gt(F, u) })
              ] }),
              !fe && (C.deltas.some((ze) => ze.dir !== 0 && ze.vs !== void 0) ? /* @__PURE__ */ e.jsx(Nd, { deltas: C.deltas }) : /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line spd-mk-one", children: u.description })),
              !c.showpiece && /* @__PURE__ */ e.jsx("span", { className: "spd-mk-cue", "aria-hidden": "true", children: fe ? "Hide details ▴" : "Details ▾" })
            ] })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-buy", children: [
            /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: `spd-btn ${M && !Q ? "" : "spd-btn-accent"}`,
                disabled: !!M && !Q,
                "aria-label": Q ? `Trade in ${K(Q)} for ${K(u)}` : `Buy ${K(u)} for ${c.price} gold`,
                onClick: () => _e(c, Q ?? void 0),
                children: [
                  c.originalPrice && c.originalPrice > c.price ? /* @__PURE__ */ e.jsxs("s", { children: [
                    c.originalPrice,
                    "g"
                  ] }) : null,
                  " ",
                  Q ? `Trade · ${c.price - ye}g` : `${A > 0 ? "" : "Buy · "}${c.price}g`
                ]
              }
            ),
            A > 0 && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "Need ",
              A,
              "g more"
            ] }),
            c.held && /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Held for you" }),
            A > 0 && ae !== null && ae <= z && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-sm", title: pn.hold.text, onClick: () => ee({ type: "shop_service", service: "hold", itemId: u.id, price: ae }, () => s.useShopService({ service: "hold", itemId: u.id, price: ae }), `${K(u)} is held for you.`), children: [
              "Hold · ",
              ae,
              "g"
            ] }),
            Q && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "Bag full: trades in ",
              K(Q)
            ] }),
            E && !Q && /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: u.templateId === "pack_strap" ? "Bag and pouches are at their largest" : Ut(u) ? "Pouch full" : "Gear bag full" })
          ] }),
          fe && /* @__PURE__ */ e.jsx("div", { className: "spd-mk-detail", children: /* @__PURE__ */ e.jsx(ta, { engine: s, item: u, evaluation: C, headless: !0, coop: !!a }) })
        ]
      },
      u.id
    );
  }, Oe = V.shopItems.some((c) => ls[B].has(c.item)) ? ls[B].has : ls.all.has, ie = V.shopItems.filter((c) => Oe(c.item)), Le = ie.filter((c) => c.showpiece), os = ie.filter((c) => !c.showpiece && !c.staple), Ge = ie.filter((c) => c.staple), $e = F.inventory.map((c) => {
    const u = zs(c), C = u ?? Fi(F, c, ve), A = s.evaluateItem(c), M = Gs(c, f.kind);
    return { it: c, refusal: u, guard: C, ev: A, unit: M, price: M * Math.max(1, c.quantity), extra: H.trade.includes(c.category), junk: !!c.junk || A.verdict === "junk" };
  }), Ye = (c, u, C) => {
    a ? a({ type: "item_mark", itemId: c.id, mark: u, on: C }) : s.setItemMark(c.id, u, C), o();
  }, Ze = (c) => c.junk && !c.guard ? 0 : fs(c.it) ? c.guard ? 2 : 1 : 3;
  $e.sort((c, u) => Ze(c) - Ze(u) || u.price - c.price);
  const Se = $e.filter((c) => c.junk && !c.guard), Ne = $e.filter((c) => !c.guard && !c.junk && c.ev.verdict === "inferior" && !(c.it.affixes?.length || c.it.enchant || c.it.glyph || c.it.edges?.length || c.it.socketedRune)), ds = $e.some((c) => ls[b].has(c.it)) ? ls[b].has : ls.all.has, we = U.trim().toLowerCase(), Ee = $e.filter((c) => ds(c.it) && (!we || K(c.it).toLowerCase().includes(we))), me = (c) => c.reduce((u, C) => u + C.price, 0), ue = $e.filter((c) => m.has(c.it.id) && !c.guard), je = (c, u) => {
    const C = c.map((E) => E.it.id), A = c.filter((E) => fs(E.it) && Vn(mn(E.it)) >= At && E.ev.verdict !== "junk"), M = c.filter((E) => E.ev.verdict === "upgrade" || E.ev.verdict === "potential"), ae = c.filter((E) => E.it.favorite);
    W(A.length + M.length + ae.length > 0, {
      title: c.length === 1 ? `Sell ${K(c[0].it)}?` : `Sell ${c.length} items?`,
      lines: [
        ...A.length ? [`${A.slice(0, 4).map((E) => `${hs[mn(E.it)].name}: ${K(E.it)}`).join(", ")}${A.length > 4 ? ` and ${A.length - 4} more` : ""}.`] : [],
        ...M.length ? [`${M.slice(0, 4).map((E) => K(E.it)).join(", ")}${M.length > 4 ? ` and ${M.length - 4} more` : ""} may be better than what you wear.`] : [],
        ...ae.length ? ["It is one of your favourites."] : [],
        `You get ${me(c)}g. It stays under Buy back at that price for as long as you are on this floor.`
      ],
      yes: `Sell · +${me(c)}g`,
      go: () => Ie(c, C, u)
    });
  }, Ie = (c, u, C) => {
    p(/* @__PURE__ */ new Set()), ee({ type: "sell_items", itemIds: u, bulk: C }, () => s.sellItems(u, C), `Sold ${c.length === 1 ? K(c[0].it) : `${c.length} items`} for ${me(c)}g.`, u);
  }, Me = (c, u) => {
    c.forEach((C, A) => {
      A === c.length - 1 ? ee({ type: "buyback", itemId: C }, () => s.buyBackItem(C), u) : a ? a({ type: "buyback", itemId: C }) : s.buyBackItem(C);
    });
  }, Ke = (c, u, C, A, M = A?.sanity ?? 0) => {
    const E = it(c, V).find((ye) => ye.id === y), Q = c === "transmute" || c === "barter";
    W(u >= Rt || M > 0 || Q, {
      title: `${pn[c].name}${A ? `: ${K(A.item)}` : ""}?`,
      lines: [
        pn[c].text,
        ...A && !Q ? [ps(c, A)] : [],
        ...E ? [`${E.name}. ${E.text}`] : [],
        ...u ? [`Your purse: ${z}g → ${z - u}g.`] : [],
        ...M ? [`Your sanity: ${Math.round(ge)} → ${Math.round(ge - M)}. No gold.`] : [],
        ...Q ? ["There is no buying it back."] : []
      ].filter(Boolean),
      yes: M ? `Agree · −${M} sanity` : `Agree · ${u}g`,
      go: () => ee(
        { type: "shop_service", service: c, price: u, ...A ? { itemId: A.item.id } : {}, ...E ? { enchant: E.id } : {} },
        () => s.useShopService({ service: c, price: u, itemId: A?.item.id, enchant: E?.id }),
        C
      )
    });
  }, ps = (c, u) => {
    const C = u.item;
    if (c === "temper") return s.isItemIdentified(C) ? [`+${C.level} → +${C.level + 1}`, ...qt(s.state.hero, C)].join(" · ") : "one level better, whatever it is";
    if (c === "enchant") {
      const A = C.category === "armor" ? C.glyph : C.enchant;
      return A ? `replaces ${A}` : "plain";
    }
    if (c === "edge") return C.edges?.length ? `${C.edges.length} of ${at.services.edge.most} edges` : "no edge yet";
    if (c === "charge") return `${C.charges ?? 0} of ${C.maxCharges} charges${Wt(s.state.hero, C) ? ", and gathering" : ""}`;
    if (c === "imbue") {
      const A = y ? rt(C, y) : void 0;
      return A ? `gains ${A.name}: ${A.text}${A.drawback ? ` Price: ${A.drawback}` : ""}` : "";
    }
    if (c === "extract") return `${C.socketedRune} rune`;
    if (c === "recast") {
      const A = Gi(C, V);
      return A?.innate ? `becomes ${A.name}. ${A.innate.name}: ${A.innate.text}` : "";
    }
    if (c === "attune") return C.socketedRune ? `replaces the ${C.socketedRune} rune` : "no rune yet";
    if (c === "transmute" || c === "barter") {
      const A = mn(C), M = ["common", "uncommon", "rare", "epic", "legendary", "mythic"][Vn(A) + 1];
      return c === "transmute" ? `for another ${hs[A].name} ${C.category}` : `for ${M === "epic" ? "an" : "a"} ${hs[M].name} ${C.category}`;
    }
    if (c === "rework") {
      const A = Ui(C);
      return A ? `${A.icon} ${A.name}: ${A.text}` : "";
    }
    return c === "uncurse" || c === "bargain" || c === "unname" ? "cursed" : "unidentified";
  }, Re = [
    ["wares", "Buy", String(V.shopItems.length)],
    ["services", "Services", null],
    ["sell", "Sell", Se.length ? `${Se.length} junk` : null],
    ["buyback", "Buy back", String(de.length)]
  ], es = (c) => {
    if (c.ctrlKey || c.metaKey || c.altKey) return;
    if (_) {
      if (c.key !== "Escape") return;
      q(null), c.preventDefault(), c.stopPropagation();
      return;
    }
    if (c.target.tagName === "INPUT" && c.target.type === "search") {
      c.key !== "Escape" && c.stopPropagation();
      return;
    }
    const u = Re.findIndex(([C]) => C === t);
    if (c.key === "ArrowDown" || c.key === "ArrowUp") Hi(c.currentTarget, c.key === "ArrowDown" ? 1 : -1);
    else if (c.key === "ArrowRight" || c.key === "ArrowLeft") {
      const C = Re[(u + (c.key === "ArrowRight" ? 1 : Re.length - 1)) % Re.length][0];
      d(C), c.currentTarget.querySelector(`[data-tab="${C}"]`)?.focus();
    } else if (/^[1-4]$/.test(c.key)) d(Re[Number(c.key) - 1][0]);
    else return;
    c.preventDefault(), c.stopPropagation();
  };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { ref: ke, tabIndex: -1, className: "spd-modal spd-shop-modal spd-mk", style: { "--mk": H.tint }, onClick: (c) => c.stopPropagation(), onKeyDown: es, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx($, { name: kd[f.kind], size: 20 }),
        " ",
        H.name
      ] }),
      /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-purse", title: a ? "The party's purse" : "Your purse", children: [
        /* @__PURE__ */ e.jsx($, { name: "gold", size: 16 }),
        " ",
        /* @__PURE__ */ e.jsx(Pi, { value: z })
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx($, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-mk-greeting", children: H.greeting }),
    V.merchant?.word && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", "data-testid": "merchant-word", children: V.merchant.word === "bad" ? "📒 They have heard you take what is not yours: prices are a tenth higher." : "🤝 They have heard well of you: prices are a little lower." }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-tabs", role: "tablist", "aria-label": "Merchant", children: Re.map(([c, u, C]) => /* @__PURE__ */ e.jsxs("button", { role: "tab", "data-tab": c, "aria-selected": t === c, tabIndex: t === c ? 0 : -1, className: `tw-tab ${t === c ? "active" : ""}`, onClick: () => d(c), children: [
      u,
      C !== null && /* @__PURE__ */ e.jsx("span", { className: "tw-tab-n", children: C })
    ] }, c)) }),
    /* @__PURE__ */ e.jsx("div", { className: `spd-mk-note ${N ? `spd-mk-note-${N.tone}` : ""}`, role: "status", children: N ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsxs("span", { children: [
        /* @__PURE__ */ e.jsx($, { name: N.tone === "good" ? "check" : "warning", size: 14 }),
        " ",
        N.text
      ] }),
      N.undo && N.undo.every((c) => V.buyback?.some((u) => u.item.id === c)) && /* @__PURE__ */ e.jsx("button", { className: "spd-chip-btn", onClick: () => Me(N.undo, "Sale undone."), children: "Undo" })
    ] }) : /* @__PURE__ */ e.jsxs("span", { children: [
      "Bag ",
      na(F.inventory),
      "/",
      s.packCapacity(),
      pe <= 0 ? " · full" : "",
      H.tradeText ? ` · pays extra for ${H.tradeText}` : "",
      !a && s.getMerchantReputation().discountPct > 0 ? ` · Loyalty −${s.getMerchantReputation().discountPct}%` : ""
    ] }) }),
    _ && /* @__PURE__ */ e.jsx("div", { className: "spd-mk-confirm", role: "alertdialog", "aria-label": _.title, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-confirm-card", children: [
      /* @__PURE__ */ e.jsx("h4", { children: _.title }),
      _.lines.map((c) => /* @__PURE__ */ e.jsx("p", { children: c }, c)),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-confirm-row", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => q(null), children: "Cancel" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", autoFocus: !0, onClick: () => {
          q(null), _.go();
        }, children: _.yes })
      ] })
    ] }) }),
    t === "wares" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsx(Bt, { items: V.shopItems.map((c) => c.item), value: B, onPick: L, label: "Show wares" }),
      V.shopItems.length === 0 && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
        "The tables are bare. ",
        H.services.includes("restock") ? "Ask for new wares under Services." : ""
      ] }),
      Le.length > 0 && /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-list", children: Le.map(We) }),
      os.length > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("h4", { className: "spd-mk-h", children: "On the tables" }),
        /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-list", children: os.map(We) })
      ] }),
      Ge.length > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("h4", { className: "spd-mk-h", children: "Supplies" }),
        /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-list", children: Ge.map(We) })
      ] }),
      V.shopItems.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-haggle", children: [
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            disabled: ce !== "none",
            onClick: () => {
              Y.current = null, j(null), a ? a({ type: "haggle" }) : s.haggleShop(), o();
            },
            children: ce === "none" ? "Haggle" : ce === "success" ? "Prices down 20%" : "Prices up 10%"
          }
        ),
        ce === "none" && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          "One try. ",
          Math.round(at.buy.haggleChance * 100),
          "%: everything here 20% cheaper. Otherwise 10% dearer."
        ] })
      ] }),
      !a && _i.has(f.kind) && /* @__PURE__ */ e.jsxs("section", { className: "spd-mk-service spd-mk-boxes", children: [
        /* @__PURE__ */ e.jsxs("header", { className: "spd-mk-service-head", children: [
          /* @__PURE__ */ e.jsx($, { name: "help", size: 22 }),
          " ",
          /* @__PURE__ */ e.jsx("b", { children: "Sealed boxes" })
        ] }),
        /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Gear you can’t see until it is yours, or a Mythic Awakening Spark. One of each to a customer." }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-mk-row", children: Object.keys(tt).map((c) => {
          const u = tt[c];
          return /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn",
              disabled: lt(F, V, c) !== null,
              title: lt(F, V, c) ?? u.description,
              onClick: () => W(!0, {
                title: `Open the ${u.name}?`,
                lines: [u.description, `Your purse: ${z}g → ${z - u.cost}g.`, "What is inside is yours, wanted or not."],
                yes: `Open · ${u.cost}g`,
                go: () => {
                  const C = s.gambleCurioChest(c);
                  j(C.ok && C.item ? { text: C.isSpark ? `Jackpot! Won ${K(C.item)}!` : `Won ${K(C.item)}.`, tone: "good" } : { text: C.reason ?? "Could not open it.", tone: "bad" }), o();
                }
              }),
              children: f.wagers?.includes(c) ? `${u.name} · opened` : `${u.name} · ${u.cost}g`
            },
            c
          );
        }) })
      ] })
    ] }),
    t === "services" && /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-services", children: [
      F.edgeOffer && /* @__PURE__ */ e.jsxs("p", { className: "spd-mk-edge", children: [
        "Your gear is ready for a new edge. ",
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", onClick: l, children: "Choose it" })
      ] }),
      Fe.map((c) => {
        const u = pn[c.id];
        if (Oi.has(c.id)) {
          const E = c.from ?? 0, Q = c.refusal ?? (z < E ? `Need ${E - z}g more` : null);
          return /* @__PURE__ */ e.jsx("section", { className: "spd-mk-service", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-service-head", children: [
            /* @__PURE__ */ e.jsx($, { name: fn[c.id], size: 22 }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
              /* @__PURE__ */ e.jsx("strong", { children: u.name }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: Q ?? u.text })
            ] }),
            /* @__PURE__ */ e.jsx(
              "button",
              {
                className: `spd-btn ${Q ? "" : "spd-btn-accent"} ${c.sanity ? "spd-mk-mind" : ""}`,
                disabled: Q !== null,
                "aria-label": `${u.name}${c.sanity ? ` for ${c.sanity} sanity` : E ? ` for ${E} gold` : ""}`,
                onClick: () => Ke(c.id, E, `${u.name}: done.`, void 0, c.sanity),
                children: c.refusal ? "—" : c.sanity ? `−${c.sanity} sanity` : E ? `${E}g` : "Take it"
              }
            )
          ] }) }, c.id);
        }
        if (c.id === "restock") {
          const E = c.from ?? 0;
          return /* @__PURE__ */ e.jsxs("section", { className: "spd-mk-service", children: [
            /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-service-head", children: [
              /* @__PURE__ */ e.jsx($, { name: fn[c.id], size: 22 }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
                /* @__PURE__ */ e.jsx("strong", { children: u.name }),
                /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: u.text })
              ] }),
              /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${z >= E ? "spd-btn-accent" : ""}`, disabled: z < E, onClick: () => {
                Ke("restock", E, `New wares on the tables for ${E}g.`), d("wares");
              }, children: [
                E,
                "g"
              ] })
            ] }),
            z < E && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "Need ",
              E - z,
              "g more"
            ] })
          ] }, c.id);
        }
        if (c.id === "scout") {
          const E = c.from ?? 0;
          return /* @__PURE__ */ e.jsxs("section", { className: "spd-mk-service", children: [
            /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-service-head", children: [
              /* @__PURE__ */ e.jsx($, { name: fn[c.id], size: 22 }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
                /* @__PURE__ */ e.jsx("strong", { children: u.name }),
                /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: u.text })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-mk-scout", children: Li.map((Q) => f.scouted?.[Q] ? /* @__PURE__ */ e.jsx("span", { className: "spd-mk-report", children: f.scouted[Q] }, Q) : /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: `spd-btn ${z >= E ? "spd-btn-accent" : ""}`,
                disabled: z < E,
                onClick: () => ee({ type: "shop_service", service: "scout", enchant: Q, price: E }, () => s.useShopService({ service: "scout", enchant: Q, price: E }), "Preparation bought for the next floor."),
                children: [
                  { danger: "Dangers (ward + traps)", prize: "Prizes (vaults + secrets)", way: "Way down (stairs + oil)" }[Q],
                  " · ",
                  E,
                  "g"
                ]
              },
              Q
            )) })
          ] }, c.id);
        }
        const C = h === c.id, A = it(c.id, V), M = A.find((E) => E.id === y), ae = A.length ? c.targets.filter((E) => M && (M.slot === "any" || M.slot === E.item.category)) : c.targets;
        return /* @__PURE__ */ e.jsxs("section", { className: `spd-mk-service ${C ? "active" : ""}`, children: [
          /* @__PURE__ */ e.jsxs("button", { className: "spd-mk-service-head", "aria-expanded": C, disabled: !c.targets.length, onClick: () => g(C ? null : c.id), children: [
            /* @__PURE__ */ e.jsx($, { name: fn[c.id], size: 22 }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
              /* @__PURE__ */ e.jsx("strong", { children: u.name }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: u.text })
            ] }),
            /* @__PURE__ */ e.jsx("span", { className: `spd-mk-from ${c.from !== null && c.from > z ? "spd-mk-poor" : ""}`, children: c.from === null ? c.targets[0]?.refusal ? "not now" : "nothing to do" : c.sanity ? `−${c.sanity} sanity` : c.from === 0 ? "no gold" : `from ${c.from}g` })
          ] }),
          C && A.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-mk-enchants", role: "group", "aria-label": `${u.name}: choose one`, children: A.map((E) => /* @__PURE__ */ e.jsxs("button", { className: `spd-mk-enchant ${y === E.id ? "active" : ""}`, "aria-pressed": y === E.id, onClick: () => D(E.id), children: [
            /* @__PURE__ */ e.jsx("strong", { children: E.name }),
            " ",
            /* @__PURE__ */ e.jsxs("span", { children: [
              E.slot === "any" ? "" : `${E.slot} · `,
              E.text
            ] })
          ] }, E.id)) }),
          C && ae.length > 0 && /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-targets", children: ae.map((E) => {
            const Q = M !== void 0 && Mi(c.id, E.item, M.id), ye = E.refusal ?? (Q ? "It already carries that." : c.id === "imbue" && M && !rt(E.item, M.id) ? "Nothing of that kind fits it." : z < E.price ? `Need ${E.price - z}g more` : null);
            return /* @__PURE__ */ e.jsxs("li", { className: "spd-mk-target", style: ts(E.item), children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Be, { item: E.item, displayColor: s.getItemDisplayColor(E.item), size: 24 }) }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
                /* @__PURE__ */ e.jsxs("span", { className: "spd-rar-name", children: [
                  K(E.item),
                  E.worn ? " (worn)" : ""
                ] }),
                /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: ye ?? ps(c.id, E) })
              ] }),
              /* @__PURE__ */ e.jsx(
                "button",
                {
                  className: `spd-btn ${ye ? "" : "spd-btn-accent"}`,
                  disabled: !!ye,
                  "aria-label": `${u.name} ${K(E.item)} for ${E.sanity ? `${E.sanity} sanity` : `${E.price} gold`}`,
                  onClick: () => Ke(c.id, E.price, `${u.name}: ${K(E.item)}, ${E.price}g.`, E),
                  children: E.sanity ? `−${E.sanity} sanity` : E.price ? `${E.price}g` : "Agree"
                }
              )
            ] }, E.item.id);
          }) })
        ] }, c.id);
      }),
      !a && /* @__PURE__ */ e.jsxs("section", { className: "spd-mk-service", children: [
        /* @__PURE__ */ e.jsxs("header", { className: "spd-mk-service-head", children: [
          /* @__PURE__ */ e.jsx($, { name: "salvage", size: 22 }),
          " ",
          /* @__PURE__ */ e.jsx("b", { children: "Salvage anvil" }),
          /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
            "Scrap: ",
            F.salvageMaterials?.scrap ?? 0,
            " · Arcane Dust: ",
            F.salvageMaterials?.arcaneDust ?? 0
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
          "Spend ",
          Ys,
          " Scrap to reinforce gear (+1 up to +",
          ot,
          "), or ",
          Ks,
          " Arcane Dust to change one property for another of its kind (twice an item at most)."
        ] }),
        /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-targets", children: [F.equipment.weapon, F.equipment.armor, ...F.inventory.filter((c) => c.category === "weapon" || c.category === "armor")].filter((c) => !!c).slice(0, 6).map((c) => {
          const u = (F.salvageMaterials?.scrap ?? 0) >= Ys && c.level < ot, C = (F.salvageMaterials?.arcaneDust ?? 0) >= Ks && s.isItemIdentified(c) && zi(c) === null;
          return /* @__PURE__ */ e.jsxs("li", { className: "spd-mk-target", children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Be, { item: c, displayColor: s.getItemDisplayColor(c), size: 22 }) }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-mk-ware-text", children: K(c) }),
            /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: "spd-btn",
                disabled: !u,
                onClick: () => {
                  s.craftReinforceWithScrap(c.id), o();
                },
                children: [
                  "Reinforce · ",
                  Ys,
                  " Scrap"
                ]
              }
            ),
            /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: "spd-btn",
                disabled: !C,
                onClick: () => {
                  s.craftRerollAffixes(c.id), o();
                },
                children: [
                  "Retune · ",
                  Ks,
                  " Dust"
                ]
              }
            )
          ] }, c.id);
        }) })
      ] })
    ] }),
    t === "buyback" && /* @__PURE__ */ e.jsxs("ul", { className: "spd-mk-list", children: [
      de.length === 0 && /* @__PURE__ */ e.jsx("li", { className: "spd-hint-line", children: "Nothing sold here yet. What you sell waits here at the price you got for it." }),
      de.map((c) => /* @__PURE__ */ e.jsxs("li", { className: "spd-mk-target", style: ts(c.item), children: [
        /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Be, { item: c.item, displayColor: s.getItemDisplayColor(c.item), size: 24 }) }),
        /* @__PURE__ */ e.jsx("span", { className: "spd-mk-ware-text", children: /* @__PURE__ */ e.jsxs("span", { className: "spd-rar-name", children: [
          K(c.item),
          " ",
          /* @__PURE__ */ e.jsx(Us, { item: c.item, compact: !0 })
        ] }) }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: z < c.price, onClick: () => Me([c.item.id], `Bought back ${K(c.item)} for ${c.price}g.`), children: [
          "Buy back · ",
          c.price,
          "g"
        ] })
      ] }, c.item.id))
    ] }),
    t === "sell" && (F.inventory.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Your backpack has nothing to sell." }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-sell-tools", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !Se.length, onClick: () => je(Se, !0), children: Se.length ? `Sell all junk (${Se.length}) · +${me(Se)}g` : "No junk to sell" }),
        Ne.length > 0 && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", title: "Weaker than what you wear, and with no property of its own. Nothing is sold until you say so.", onClick: () => p(/* @__PURE__ */ new Set([...m, ...Ne.map((c) => c.it.id)])), children: [
          "Tick weaker gear (",
          Ne.length,
          ")"
        ] }),
        ue.length > 0 && /* @__PURE__ */ e.jsxs("button", { className: "spd-chip-btn", onClick: () => p(/* @__PURE__ */ new Set()), children: [
          "Clear (",
          ue.length,
          ")"
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-sift", children: [
        /* @__PURE__ */ e.jsx(Bt, { items: F.inventory, value: b, onPick: R, label: "Show items" }),
        F.inventory.length > 8 && /* @__PURE__ */ e.jsx("input", { type: "search", className: "spd-mk-find", placeholder: "Find an item", "aria-label": "Find an item to sell", value: U, onChange: (c) => T(c.target.value) })
      ] }),
      Ee.length === 0 && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Nothing you carry matches." }),
      /* @__PURE__ */ e.jsx("ul", { className: "spd-sell-list", "aria-label": "Items to sell", children: Ee.map(({ it: c, refusal: u, guard: C, ev: A, unit: M, price: ae, extra: E, junk: Q }) => /* @__PURE__ */ e.jsxs("li", { className: `spd-sell-row ${m.has(c.id) ? "selected" : ""} ${C ? "spd-sell-guarded" : ""}`, style: ts(c), children: [
        /* @__PURE__ */ e.jsx("label", { className: "spd-sell-pick", children: /* @__PURE__ */ e.jsx(
          "input",
          {
            type: "checkbox",
            checked: m.has(c.id) && !C,
            disabled: !!C,
            onChange: () => {
              const ye = new Set(m);
              ye.delete(c.id) || ye.add(c.id), p(ye);
            },
            "aria-label": `Select ${K(c)}`
          }
        ) }),
        /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Be, { item: c, displayColor: s.getItemDisplayColor(c), size: 22 }) }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-row-main", "aria-expanded": w === c.id, "aria-label": `About ${K(c)}`, onClick: () => S(w === c.id ? null : c.id), children: [
          /* @__PURE__ */ e.jsx("span", { className: "spd-row-name spd-rar-name", children: K(c) }),
          /* @__PURE__ */ e.jsxs("span", { className: "spd-row-sub", children: [
            /* @__PURE__ */ e.jsx(Us, { item: c, compact: !0 }),
            " ",
            /* @__PURE__ */ e.jsx(aa, { verdict: Q && A.verdict !== "junk" ? "junk" : A.verdict }),
            E ? /* @__PURE__ */ e.jsx("span", { className: "spd-mk-up", title: `${H.name}s pay extra for this`, children: "▲ pays extra" }) : null,
            C ? /* @__PURE__ */ e.jsxs("span", { className: "spd-guard", children: [
              /* @__PURE__ */ e.jsx($, { name: "lock", size: 11 }),
              " ",
              C
            ] }) : null
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-row-side", children: [
          /* @__PURE__ */ e.jsx(
            "button",
            {
              className: `spd-chip-btn ${c.junk ? "active" : ""}`,
              "aria-pressed": !!c.junk,
              "aria-label": `Mark ${K(c)} for sale later`,
              title: c.locked ? "Take the protection off first" : 'Junk: goes with the next "Sell all junk"',
              disabled: !!c.locked || !!u,
              onClick: () => Ye(c, "junk", !c.junk),
              children: /* @__PURE__ */ e.jsx($, { name: "trash", size: 15 })
            }
          ),
          /* @__PURE__ */ e.jsxs(
            "button",
            {
              className: "spd-btn spd-sell-one",
              disabled: !!u,
              title: u ?? `Sell ${c.quantity > 1 ? "the stack" : "it"} for ${ae}g`,
              "aria-label": `Sell ${K(c)} for ${ae} gold`,
              onClick: () => je([$e.find((ye) => ye.it.id === c.id)], !1),
              children: [
                "+",
                ae,
                "g"
              ]
            }
          )
        ] }),
        w === c.id && /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-detail", children: [
          /* @__PURE__ */ e.jsx(ta, { engine: s, item: c, evaluation: A, headless: !0, brief: !0, coop: !!a }),
          /* @__PURE__ */ e.jsxs("div", { className: "tw-more-row", children: [
            /* @__PURE__ */ e.jsxs("button", { className: `spd-chip-btn ${c.locked ? "active" : ""}`, "aria-pressed": !!c.locked, title: "Protected items are never sold, dropped or salvaged.", onClick: () => Ye(c, "locked", !c.locked), children: [
              /* @__PURE__ */ e.jsx($, { name: "lock", size: 13 }),
              " ",
              c.locked ? "Protected" : "Protect"
            ] }),
            /* @__PURE__ */ e.jsx("button", { className: `spd-chip-btn ${c.favorite ? "active" : ""}`, "aria-pressed": !!c.favorite, title: "Kept out of every bulk sale", onClick: () => Ye(c, "favorite", !c.favorite), children: "★ Favourite" }),
            c.quantity > 1 && /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: "spd-chip-btn",
                disabled: !!u,
                "aria-label": `Sell one ${s.getDisplayName(c)} for ${M} gold`,
                onClick: () => ee({ type: "sell_item", itemId: c.id }, () => s.sellItem(c.id), `Sold one ${s.getDisplayName(c)} for ${M}g.`),
                children: [
                  "Sell one · +",
                  M,
                  "g"
                ]
              }
            )
          ] })
        ] })
      ] }, c.id)) }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-sell-footer", children: [
        /* @__PURE__ */ e.jsx("span", { children: ue.length ? `${ue.length} ticked. Purse: ${z}g → ${z + me(ue)}g` : "Tick items to sell several at once." }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", disabled: !ue.length, onClick: () => je(ue, !0), children: [
          "Sell ticked",
          ue.length ? ` · +${me(ue)}g` : ""
        ] })
      ] })
    ] }))
  ] }) });
}, Cd = { warrior: "clsWarrior", mage: "clsMage", rogue: "clsRogue", huntress: "clsHuntress", duelist: "clsDuelist", cleric: "clsCleric" }, ma = (s) => Cd[s], Sd = ({ engine: s, onCoopCommand: a, onClose: l, onRefresh: o }) => {
  const t = k.useMemo(() => new Map([...new Set(oa.flatMap((r) => [r.resultTemplateId, ...r.ingredients]))].map((r) => [r, Jt(r, `pot:${r}`, { identified: !0 })])), []), d = (r, m) => {
    const p = t.get(r);
    return p && /* @__PURE__ */ e.jsx(Be, { item: p, displayColor: p.color, size: m });
  }, i = (r) => s.state.hero.inventory.filter((m) => m.templateId === r).reduce((m, p) => m + p.quantity, 0);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (r) => r.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx($, { name: "potion", size: 20 }),
        " Alchemy Pot"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx($, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: oa.map((r) => {
      const m = {};
      r.ingredients.forEach((h) => m[h] = (m[h] ?? 0) + 1);
      const p = Object.entries(m).every(([h, g]) => i(h) >= g);
      return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box spd-recipe", "data-testid": "recipe", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "spd-recipe-art", children: [
          d(r.resultTemplateId, 44),
          r.resultQty > 1 && /* @__PURE__ */ e.jsxs("small", { children: [
            "×",
            r.resultQty
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-recipe-text", children: [
          /* @__PURE__ */ e.jsx("strong", { children: r.name }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: r.description }),
          /* @__PURE__ */ e.jsx("ul", { className: "spd-recipe-needs", "aria-label": "Needs", children: Object.entries(m).map(([h, g]) => /* @__PURE__ */ e.jsxs("li", { className: i(h) >= g ? "is-held" : "", children: [
            d(h, 24),
            /* @__PURE__ */ e.jsxs("span", { children: [
              Xe[h]?.name ?? h,
              " ",
              i(h),
              "/",
              g
            ] })
          ] }, h)) })
        ] }),
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-accent",
            disabled: !p,
            onClick: () => {
              a ? a({ type: "brew_recipe", recipeId: r.id }) : (s.brewRecipe(r.id), o());
            },
            children: "Brew"
          }
        )
      ] }, r.id);
    }) })
  ] }) });
}, $d = ({ engine: s, shrine: a, onClose: l, onRefresh: o, onCoopAccept: t }) => {
  const d = gr[a.kind], i = s.state.hero, r = Math.max(4, Math.round(i.maxHp * 0.25)), m = a.kind === "blood" ? i.hp > r : a.kind === "greed" ? i.gold >= Qn(s.getFloor().depth) : a.kind === "omen" ? (i.torchFuel ?? 0) >= 90 : a.kind === "mirror" ? !i.mirrorUsed && Object.values(i.talents).some((N) => N > 0) : !0, p = m ? null : a.kind === "omen" ? `Need ${90 - Math.floor(i.torchFuel ?? 0)} more oil` : a.kind === "mirror" ? i.mirrorUsed ? "Already used" : "No talents to undo" : "Cannot Afford Offering", h = a.kind === "spring" && s.getFloor().plainSenses ? "Heals everyone within 3 tiles (40% HP) and washes off poison" : d.rewardLabel, g = Qn(s.getFloor().depth), y = Qn(s.getFloor().depth, !0), D = (N) => {
    t ? t(a.id, N) : s.activateShrine(a.id, N), o(), l();
  };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end", onClick: (N) => N.stopPropagation(), style: { maxWidth: 420 }, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", style: { width: "100%" }, children: [
      /* @__PURE__ */ e.jsxs("h3", { style: { margin: 0, color: d.color }, children: [
        d.icon,
        " ",
        d.name
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx($, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { style: { margin: 0, fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: d.desc }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { width: "100%", textAlign: "left", borderColor: d.color }, children: [
      /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)", marginBottom: 4 }, children: [
        /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--blood-hi)" }, children: "Offering:" }),
        " ",
        a.kind === "blood" ? `${r} HP (25% Max HP)` : a.kind === "greed" ? `${g}g (you carry ${i.gold}g)` : d.costLabel
      ] }),
      /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)" }, children: [
        /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--venom-hi)" }, children: "Blessing / Outcome:" }),
        " ",
        h
      ] }),
      a.kind === "greed" && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "A grand offering (",
        y,
        "g) buys a guardian's hoard instead: identified weapon or armor, Epic or better. The altar answers once."
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { marginTop: 6 }, children: [
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          disabled: !m,
          onClick: () => D(!1),
          children: m ? `${d.icon} ${a.kind === "greed" ? `Offer ${g}g` : "Accept Trade"}` : a.kind === "greed" ? `Need ${g - i.gold}g more` : p
        }
      ),
      a.kind === "greed" && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", disabled: i.gold < y, title: "Identified weapon or armor, Epic or better", onClick: () => D(!0), children: i.gold < y ? `Grand offering: ${y}g` : `Grand offering · ${y}g` }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: l, children: "Leave Shrine" })
    ] })
  ] }) });
}, Id = ({ offer: s, onUse: a, onPast: l, onClose: o }) => s ? /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: o, "data-testid": "station-prompt", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end", role: "alertdialog", "aria-modal": "true", "aria-labelledby": "spd-station-title", onClick: (t) => t.stopPropagation(), style: { maxWidth: 440 }, children: [
  /* @__PURE__ */ e.jsx("h3", { id: "spd-station-title", style: { margin: 0 }, children: s.title }),
  /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { width: "100%", textAlign: "left", fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: [
    /* @__PURE__ */ e.jsxs("div", { children: [
      /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--blood-hi)" }, children: "Takes:" }),
      " ",
      s.takes
    ] }),
    /* @__PURE__ */ e.jsxs("div", { style: { marginTop: 4 }, children: [
      /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--venom-hi)" }, children: "Gives:" }),
      " ",
      s.gives
    ] })
  ] }),
  /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { marginTop: 6 }, children: [
    /* @__PURE__ */ e.jsx("button", { className: "spd-btn", autoFocus: !0, onClick: o, children: "Leave it" }),
    /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => {
      l(), o();
    }, children: "Step past" }),
    /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !!s.short, title: s.short, onClick: () => {
      a(), o();
    }, children: s.short ?? s.action })
  ] })
] }) }) : null, Td = ({ engine: s, challengeId: a, onClose: l, onRefresh: o }) => {
  const t = s.getChallengeBargain(a);
  if (!t) return null;
  const d = s.state.hero, { champion: i, rewardItem: r } = t, m = r ? r.category === "weapon" ? d.equipment.weapon : d.equipment.armor : void 0, p = (h) => h.category === "weapon" ? `${h.minDmg ?? 0}-${h.maxDmg ?? 0} dmg, tier ${h.tier ?? 1}, +${h.level}` : `${h.minDr ?? 0}-${h.maxDr ?? 0} armor, tier ${h.tier ?? 1}, +${h.level}`;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end", onClick: (h) => h.stopPropagation(), style: { maxWidth: 440 }, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", style: { width: "100%" }, children: [
      /* @__PURE__ */ e.jsxs("h3", { style: { margin: 0, color: t.color }, children: [
        t.icon,
        " ",
        t.name,
        " ",
        /* @__PURE__ */ e.jsx("span", { style: { fontSize: "var(--spd-fs-md)", color: "var(--bone-2)" }, children: "(optional)" })
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx($, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { style: { margin: 0, fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: t.desc }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { width: "100%", textAlign: "left", borderColor: "var(--blood-hi)" }, children: [
      /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)", marginBottom: 4 }, children: [
        /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--blood-hi)" }, children: "Risk:" }),
        " ",
        t.risk
      ] }),
      i && /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: [
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx($, { name: "sword", size: 14 }),
          " ",
          /* @__PURE__ */ e.jsx("strong", { children: i.name }),
          ": ",
          i.hp,
          " HP, hits for ",
          i.minDmg,
          "-",
          i.maxDmg
        ] }),
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx($, { name: "spark", size: 14 }),
          " ",
          i.tell
        ] }),
        /* @__PURE__ */ e.jsxs("div", { style: { color: d.hp < i.hp ? "var(--blood-hi)" : "var(--venom-hi)" }, children: [
          /* @__PURE__ */ e.jsx($, { name: "heart", size: 14 }),
          " You: ",
          d.hp,
          "/",
          d.maxHp,
          " HP"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { width: "100%", textAlign: "left", borderColor: "#22c55e" }, children: [
      /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)", marginBottom: 4 }, children: [
        /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--venom-hi)" }, children: "Reward:" }),
        " ",
        t.reward
      ] }),
      r && /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: [
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx($, { name: "crown", size: 14 }),
          " ",
          /* @__PURE__ */ e.jsx("strong", { children: s.getDisplayName(r) }),
          ": ",
          p(r)
        ] }),
        /* @__PURE__ */ e.jsxs("div", { style: { color: "var(--bone-2)" }, children: [
          "Now wearing: ",
          m ? `${s.getDisplayName(m)} (${p(m)})` : "nothing"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { marginTop: 6 }, children: [
      /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          autoFocus: !0,
          onClick: () => {
            s.acceptChallenge(a), o(), l();
          },
          children: [
            t.icon,
            " Break the Seal"
          ]
        }
      ),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: l, children: "Not now" })
    ] })
  ] }) });
}, Dd = ({ engine: s, advancedProgression: a, expeditionAvailable: l, onCoopCommand: o, onClose: t, onRefresh: d }) => {
  const i = s.state.hero, r = a ?? s.advancedProgression(), m = (w) => {
    o ? o({ type: "choose_expedition_upgrade", choice: w }) : s.chooseExpeditionUpgrade(w) && d();
  }, p = (w) => {
    const S = i.pinnedTalent === w ? void 0 : w;
    o ? o({ type: "pin_talent", talentId: S }) : s.pinTalent(S) && d();
  }, h = i.heroClass === "cleric" ? "self-cast of Shield of Light" : "Brace", [g, y] = k.useState(null), D = k.useRef(0), N = se[i.heroClass], j = N.subclasses.find((w) => w.id === i.subclass);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: t, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal tw-sheet", role: "dialog", "aria-label": "Character sheet", onClick: (w) => w.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx($, { name: ma(i.heroClass), size: 22 }),
        " ",
        j ? j.name : N.name,
        ", level ",
        i.level
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: t, children: [
        /* @__PURE__ */ e.jsx($, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("dl", { className: "tw-statgrid", children: [
      ["heart", "Health", `${i.hp}/${i.maxHp}`],
      ["shield", "Shield", `${i.shield}/${i.maxShield}`],
      ["strength", "Strength", i.strength],
      ["target", "Accuracy", i.attackSkill],
      ["move", "Evasion", i.defenseSkill],
      ["skull", "Kills", i.kills]
    ].map(([w, S, B]) => /* @__PURE__ */ e.jsxs("div", { children: [
      /* @__PURE__ */ e.jsx($, { name: w, size: 18 }),
      /* @__PURE__ */ e.jsx("dt", { children: S }),
      /* @__PURE__ */ e.jsx("dd", { children: B })
    ] }, S)) }),
    (l || i.expeditionUpgrade) && /* @__PURE__ */ e.jsxs("section", { className: "spd-path-card", "aria-label": "Expedition upgrade", children: [
      /* @__PURE__ */ e.jsx("h4", { children: "Expedition upgrade" }),
      i.expeditionUpgrade ? /* @__PURE__ */ e.jsxs("p", { children: [
        un[i.expeditionUpgrade.choice].name,
        " · ",
        i.expeditionUpgrade.used ? "Used" : `Ready for your next ${h}`
      ] }) : /* @__PURE__ */ e.jsx("div", { className: "tw-two", children: Object.keys(un).map((w) => /* @__PURE__ */ e.jsxs("button", { type: "button", className: "spd-btn", onClick: () => m(w), children: [
        un[w].name,
        /* @__PURE__ */ e.jsxs("small", { className: "spd-hint-line", children: [
          "After your next ",
          h,
          ". ",
          un[w].detail
        ] })
      ] }, w)) })
    ] }),
    /* @__PURE__ */ e.jsxs("h4", { children: [
      "Subclass ",
      /* @__PURE__ */ e.jsx("small", { children: i.subclass !== "none" ? j?.name : i.level >= 3 ? "Choose one; it is for the whole run" : "You choose at level 3" })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-two", children: N.subclasses.map((w) => /* @__PURE__ */ e.jsxs("div", { className: `spd-inspect-box ${i.subclass === w.id ? "tw-chosen" : ""}`, children: [
      /* @__PURE__ */ e.jsx("strong", { children: w.name }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: w.desc }),
      i.subclass === "none" && i.level >= 3 && /* @__PURE__ */ e.jsx(
        "button",
        {
          className: `spd-btn ${g === w.id ? "spd-btn-accent" : ""}`,
          "data-path": w.id,
          onClick: () => {
            if (g !== w.id) {
              y(w.id), D.current = performance.now();
              return;
            }
            performance.now() - D.current < gl || (o ? o({ type: "choose_subclass", subclassId: w.id }) : (s.chooseSubclass(w.id), d()));
          },
          children: g === w.id ? `Yes, ${w.name} for this run` : `Choose ${w.name}`
        }
      )
    ] }, w.id)) }),
    /* @__PURE__ */ e.jsxs("h4", { children: [
      "Relics ",
      /* @__PURE__ */ e.jsxs("small", { children: [
        (i.runRelics ?? []).length,
        " of ",
        ll(i),
        " carried"
      ] })
    ] }),
    (i.runRelics ?? []).length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", style: { margin: "0 0 8px" }, children: "Each boss you defeat offers a choice of three relics. Each one helps and costs." }) : /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 6, marginBottom: 8 }, "data-testid": "hero-relics", children: (i.runRelics ?? []).map((w) => {
      const S = Qs.get(w);
      return S ? /* @__PURE__ */ e.jsxs("div", { className: "spd-path-card", children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          S.icon,
          " ",
          S.name
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-up", children: "▲" }),
          " ",
          S.up
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-down", children: "▼" }),
          " ",
          S.down
        ] })
      ] }, w) : null;
    }) }),
    i.bargain && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsxs("h4", { children: [
        "Bargain ",
        /* @__PURE__ */ e.jsx("small", { children: i.bargain.deep ? "for good" : "until the Lender comes back" })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-path-card", style: { marginBottom: 8 }, "data-testid": "hero-bargain", children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          Ps[i.bargain.id].icon,
          " ",
          Ps[i.bargain.id].name
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-up", children: "▲" }),
          " ",
          i.bargain.deep ? Ps[i.bargain.id].deepUp : Ps[i.bargain.id].up
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-down", children: "▼" }),
          " ",
          i.bargain.deep ? Ps[i.bargain.id].deepDown : Ps[i.bargain.id].down
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("h4", { children: [
      "Talent paths ",
      /* @__PURE__ */ e.jsx("small", { children: i.talentPoints > 0 ? `${i.talentPoints} point${i.talentPoints === 1 ? "" : "s"} to spend` : "A point comes with each level" })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", style: { margin: "0 0 8px" }, children: "Each path opens tier by tier: one rank in a tier unlocks the next. You can finish only one path: its last tier closes the last tier of the others. Keystones come at levels 6, 12, and 18: pick one of two." }),
    (() => {
      const w = (b) => {
        o ? o({ type: "spend_talent", talentId: b }) : (s.spendTalentPoint(b), d());
      }, S = (b, R, U, T, _) => {
        const q = i.talents[b] ?? 0, Y = tl(b), V = Ar(i, b), F = q > 0;
        return /* @__PURE__ */ e.jsxs(
          "div",
          {
            className: `spd-path-node${F ? " is-owned" : ""}${!V && !F ? " is-locked" : ""}`,
            children: [
              /* @__PURE__ */ e.jsxs("div", { style: { minWidth: 0 }, children: [
                /* @__PURE__ */ e.jsxs("strong", { children: [
                  /* @__PURE__ */ e.jsx("span", { className: "spd-path-tier", children: T }),
                  " ",
                  R,
                  " ",
                  Y > 1 ? `${q}/${Y}` : F ? "· learned" : ""
                ] }),
                /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: U }),
                r && b === "war_wallbreaker" && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: i.subclass === "berserker" || i.subclass === "gladiator" ? bt[i.subclass] : Object.values(bt).join(" ") }),
                !V && !F && _ && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line spd-path-lock", children: [
                  /* @__PURE__ */ e.jsx($, { name: "lock", size: 12 }),
                  " ",
                  _
                ] })
              ] }),
              /* @__PURE__ */ e.jsxs("div", { children: [
                q < Y && V && i.talentPoints > 0 && /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", "aria-label": `Learn ${R}`, onClick: () => w(b), children: "Learn" }),
                r && Br(i, b) && /* @__PURE__ */ e.jsx(
                  "button",
                  {
                    type: "button",
                    className: "spd-btn",
                    "aria-label": `${i.pinnedTalent === b ? "Unpin" : "Pin"} ${R}`,
                    "aria-pressed": i.pinnedTalent === b,
                    title: "Show this talent in your next ordinary draft",
                    onClick: () => p(b),
                    children: i.pinnedTalent === b ? "Pinned" : "Pin"
                  }
                )
              ] })
            ]
          },
          b
        );
      }, B = jr[i.heroClass] ?? [], L = br(i);
      return /* @__PURE__ */ e.jsxs("div", { className: "tw-paths", children: [
        B.map((b) => {
          const R = N.talents.find((U) => U.id === b.tiers[0]);
          return /* @__PURE__ */ e.jsxs("div", { className: "spd-path-card", children: [
            /* @__PURE__ */ e.jsxs("div", { className: "spd-path-head", children: [
              /* @__PURE__ */ e.jsx("strong", { children: b.name }),
              " ",
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: b.blurb })
            ] }),
            S(b.tiers[0], R?.name ?? b.tiers[0], R?.desc ?? "", "I", ""),
            S(b.tiers[1].id, b.tiers[1].name, b.tiers[1].desc, "II", `Needs a rank of ${R?.name ?? "tier I"}`),
            S(b.tiers[2].id, b.tiers[2].name, b.tiers[2].desc, "III", i.talents[xn.id] ? "Closed: you learned Decoy Throw" : L && L.id !== b.id ? `Closed: you finished ${L.name}` : `Needs ${b.tiers[1].name}`)
          ] }, b.id);
        }),
        r && i.heroClass === "rogue" && /* @__PURE__ */ e.jsxs("div", { className: "spd-path-card", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "spd-path-head", children: [
            /* @__PURE__ */ e.jsx("strong", { children: "Cross-path capstone" }),
            " ",
            /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Closes the other capstones." })
          ] }),
          S(xn.id, xn.name, xn.desc, "★", L ? `Closed: you finished ${L.name}` : "Needs Gloomwalker II and Knifework II")
        ] }),
        [6, 12, 18].map((b) => /* @__PURE__ */ e.jsxs("div", { className: "spd-path-card spd-path-keystones", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "spd-path-head", children: [
            /* @__PURE__ */ e.jsxs("strong", { children: [
              "Keystone · level ",
              b
            ] }),
            " ",
            /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Choose one; the other closes." })
          ] }),
          fr(i.heroClass, b).map(
            (R) => S(R.id, R.name, R.desc, "★", i.level < b ? `Reach level ${b}` : "You chose the other keystone")
          )
        ] }, b))
      ] });
    })()
  ] }) });
}, Ed = ({ engine: s, onCoopCommand: a, onClose: l, onRefresh: o }) => {
  const t = s.getFloor().questNpc;
  if (!t) return null;
  const d = Yi[t.npcName], i = s.state.hero, r = {
    torchFuel: i.torchFuel ?? 450,
    hpRatio: i.hp / Math.max(1, i.maxHp),
    bossDown: Object.values(s.state.floors).some((h) => h && h.bossDefeated && h.region === s.getFloor().region)
  }, m = Ki(), p = d?.knows.find((h) => m.has(h.entry));
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (h) => h.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx($, { name: "chat", size: 20 }),
        " ",
        t.npcName
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx($, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    d && /* @__PURE__ */ e.jsxs("div", { className: "spd-npc-voice", "data-testid": "npc-voice", children: [
      /* @__PURE__ */ e.jsx(Co, { id: d.sigil, size: 20 }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-npc-epithet", children: d.epithet }),
      /* @__PURE__ */ e.jsxs("p", { className: "spd-npc-remark", children: [
        '"',
        Vi(d, r),
        '"'
      ] }),
      p && /* @__PURE__ */ e.jsxs("p", { className: "spd-npc-knows", children: [
        '"',
        p.line,
        '"'
      ] }),
      t.rewardClaimed && /* @__PURE__ */ e.jsx("p", { className: "spd-npc-secret", children: d.secret })
    ] }),
    t.accepted ? t.completed ? /* @__PURE__ */ e.jsxs("div", { children: [
      /* @__PURE__ */ e.jsx("p", { style: { fontSize: "var(--spd-fs-lg)", color: "var(--venom-hi)" }, children: ht(t) === "flawless" && !t.flawlessBroken ? '"Not a scratch on you! Both treasures are yours:"' : '"Thank you! Please choose one of my treasures:"' }),
      /* @__PURE__ */ e.jsxs("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }, children: [
        /* @__PURE__ */ e.jsxs(
          "button",
          {
            className: "spd-item-tile",
            onClick: () => {
              a ? a({ type: "quest_npc", rewardChoice: "weapon" }) : (s.interactQuestNpc("weapon"), o()), l();
            },
            children: [
              /* @__PURE__ */ e.jsxs("strong", { children: [
                /* @__PURE__ */ e.jsx($, { name: "sword", size: 14 }),
                " ",
                s.getDisplayName(t.rewardWeapon)
              ] }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: t.rewardWeapon.description })
            ]
          }
        ),
        /* @__PURE__ */ e.jsxs(
          "button",
          {
            className: "spd-item-tile",
            onClick: () => {
              a ? a({ type: "quest_npc", rewardChoice: "armor" }) : (s.interactQuestNpc("armor"), o()), l();
            },
            children: [
              /* @__PURE__ */ e.jsxs("strong", { children: [
                /* @__PURE__ */ e.jsx($, { name: "shield", size: 14 }),
                " ",
                s.getDisplayName(t.rewardArmor)
              ] }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: t.rewardArmor.description })
            ]
          }
        )
      ] })
    ] }) : /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)", color: "#cbd5e1" }, children: [
      /* @__PURE__ */ e.jsxs("p", { children: [
        '"Not yet? ',
        ct(t),
        '"'
      ] }),
      ht(t) === "flawless" && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: t.flawlessBroken ? "The flawless prize is lost: slaying it still earns one reward." : "Untouched so far: both prizes are still on offer." })
    ] }) : /* @__PURE__ */ e.jsxs("div", { children: [
      /* @__PURE__ */ e.jsxs("p", { style: { fontSize: "var(--spd-fs-lg)", color: "#e2e8f0" }, children: [
        '"',
        t.prompt || "A foul creature stalks this floor... please slay it and I will reward you.",
        '"'
      ] }),
      /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", style: { fontSize: "var(--spd-fs-lg)" }, children: [
        "Goal: ",
        ct(t)
      ] }),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          onClick: () => {
            a ? a({ type: "quest_npc" }) : (s.interactQuestNpc(), o());
          },
          children: "Accept Quest"
        }
      )
    ] })
  ] }) });
}, Rd = ({ picked: s }) => {
  const [a, l] = k.useState(() => fa()), [o, t] = k.useState(!1), d = (m) => {
    Fr(m), l(m);
  }, i = a.unlocked.includes(`kit_${s}`), r = !!a.altKits?.includes(s);
  return /* @__PURE__ */ e.jsxs("section", { className: "tw-hearth", "data-testid": "hearth-panel", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "tw-hearth-head", children: [
      /* @__PURE__ */ e.jsxs("h4", { children: [
        /* @__PURE__ */ e.jsx($, { name: "torch", size: 18 }),
        " The Hearth"
      ] }),
      /* @__PURE__ */ e.jsxs("b", { children: [
        a.embers,
        " embers"
      ] }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "aria-expanded": o, onClick: () => t((m) => !m), "data-testid": "hearth-toggle", children: o ? "Close" : "Unlocks and trophies" })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Runs earn embers. Unlocks add new things to find; they never make the hero stronger. Daily runs and typed-in seeds don't use them." }),
    i && /* @__PURE__ */ e.jsxs("label", { className: "tw-hearth-kit", children: [
      /* @__PURE__ */ e.jsx(
        "input",
        {
          type: "checkbox",
          checked: r,
          onChange: () => d({ ...a, altKits: r ? (a.altKits ?? []).filter((m) => m !== s) : [...a.altKits ?? [], s] })
        }
      ),
      /* @__PURE__ */ e.jsxs("span", { children: [
        "Alternate kit: ",
        $r.get(`kit_${s}`)?.desc.replace(/^Start with /, "")
      ] })
    ] }),
    o && /* @__PURE__ */ e.jsxs("ul", { className: "tw-unlocks", children: [
      Ir.map((m) => {
        const p = a.unlocked.includes(m.id), h = m.cost - a.embers;
        return /* @__PURE__ */ e.jsxs("li", { className: p ? "owned" : "", children: [
          /* @__PURE__ */ e.jsxs("span", { children: [
            /* @__PURE__ */ e.jsx("strong", { children: m.name }),
            /* @__PURE__ */ e.jsx("small", { children: m.desc })
          ] }),
          p ? /* @__PURE__ */ e.jsxs("em", { children: [
            /* @__PURE__ */ e.jsx($, { name: "check", size: 14 }),
            " Unlocked"
          ] }) : /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "data-unlock": m.id, disabled: !Dr(a, m.id), onClick: () => d(Tr(a, m.id)), children: h > 0 ? `${h} embers short` : `Unlock, ${m.cost}` })
        ] }, m.id);
      }),
      (() => {
        const m = gt[(a.charterCount ?? 0) % gt.length], p = jt - a.embers;
        return /* @__PURE__ */ e.jsxs("li", { "data-testid": "hearth-charter-sink", children: [
          /* @__PURE__ */ e.jsxs("span", { children: [
            /* @__PURE__ */ e.jsxs("strong", { children: [
              m.icon,
              " Seal ",
              m.name
            ] }),
            /* @__PURE__ */ e.jsxs("small", { children: [
              m.lore,
              " (",
              a.charterCount ?? 0,
              " sealed)"
            ] })
          ] }),
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "data-unlock": "buy_charter", disabled: !Rr(a), onClick: () => d(Er(a, m.id)), children: p > 0 ? `${p} embers short` : `Seal, ${jt}` })
        ] });
      })()
    ] }),
    o && /* @__PURE__ */ e.jsx(nd, { save: a })
  ] });
}, Ad = ({
  current: s,
  challenges: a = [],
  difficulty: l = "normal",
  ascensionLevel: o = 0,
  maxDepth: t = 25,
  achievements: d = [],
  origin: i,
  aids: r = [],
  cloak: m,
  onSelect: p,
  onStartDaily: h,
  onStartWeekly: g,
  onStartCode: y,
  classOnly: D = !1,
  onClose: N
}) => {
  const [j, w] = k.useState(s), [S, B] = k.useState(a), [L, b] = k.useState(l), [R, U] = k.useState(o), [T, _] = k.useState(Qi(t)), q = Ji(), [Y, V] = k.useState(!1), [F, z] = k.useState(!1), [f, H] = k.useState(!1), [ve, K] = k.useState(!1), [de, Fe] = k.useState(r), [ce, ge] = k.useState({}), pe = ce.practice !== void 0 || !!ce.scenario, W = sl().deepestReached, ke = Xi(ce.practice), [ee, Pe] = k.useState(""), [_e, We] = k.useState(""), Oe = _e.trim() ? xl(_e) : null, ie = Oe?.ok ? Oe.setup : null, Le = Zi(er(/* @__PURE__ */ new Date())), os = sr(), Ge = ba(), $e = Ge || nr(fa()).includes("abyssal_start"), Ye = nl(), Ze = al(Ye), Se = k.useMemo(() => ar(), []), Ne = tr(Se), ds = lr(Se), [we, Ee] = k.useState(i && ds.includes(i) ? i : void 0), me = !!Ws(ee), ue = me || pe || F || S.includes("iron_expedition") ? void 0 : we, je = (u) => {
    B((C) => C.includes(u) ? C.filter((A) => A !== u) : [...C, u]);
  }, Ie = Math.round(
    S.reduce((u, C) => u + (Vs.find((A) => A.id === C)?.scoreBonus ?? 0), 0) * 100
  ), Me = pt[Math.max(0, Math.min(5, R))], Ke = se[j], ps = q.includes(j), Re = Y && ps, es = () => {
    if (ie && y) {
      y(ie, j), N();
      return;
    }
    pe ? p(ce.scenario ? js.heroClass : j, [], L, 0, 25, !1, !1, Ws(ee) || void 0, ce) : p(j, S, L, R, F ? 25 : f ? 999 : T, Re, F, Ws(ee) || void 0, { ...ve ? { mysteryConsumables: !0 } : {}, ...f ? { abyssalStart: !0 } : {}, origin: ue, ...de.length ? { aids: de } : {} }), N();
  }, c = ie ? `${pa({ ...ie, heroClass: void 0 })} · seed ${ie.seed}` : pe ? ke ? `Practice · ${da(ke)}` : js.title : [
    F ? "Boss Rush" : f ? "Abyssal Descent (Floor 26+)" : T === 5 ? "Quick run" : T === 10 ? "Short run" : T === 15 ? "Medium run" : "Full descent",
    `${L === "hard" ? "Hard" : "Normal"}${R > 0 ? ` A${R}` : ""}`,
    Re ? "Heroic" : "",
    ue ? Ss.get(ue).name : "",
    ve ? "Unlabelled" : "",
    ...vn.filter((u) => de.includes(u.id)).map((u) => u.name),
    Ie > 0 ? `+${Ie}% score` : "",
    Ws(ee) ? `seed ${Ws(ee)}` : ""
  ].filter(Boolean).join(" · ");
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: N, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-hero-select", role: "dialog", "aria-label": "Choose your hero", onClick: (u) => u.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsx("h3", { children: D ? "Switch hero" : "New run" }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: N, children: [
        /* @__PURE__ */ e.jsx($, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-body", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-hs-step", children: "Hero" }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-hs-classes", role: "radiogroup", "aria-label": "Hero class", children: Object.keys(se).map((u) => {
        const C = se[u], A = q.includes(u), M = q.includes(`${u}:heroic`);
        return /* @__PURE__ */ e.jsxs(
          "button",
          {
            role: "radio",
            "aria-checked": u === j,
            "data-testid": `class-${u}`,
            className: `spd-item-tile ${u === j ? "selected" : ""}`,
            onClick: () => w(u),
            onDoubleClick: () => D ? null : es(),
            children: [
              /* @__PURE__ */ e.jsx($, { name: ma(u), size: 28 }),
              /* @__PURE__ */ e.jsxs("strong", { children: [
                Y && A ? `Heroic ${C.name}` : C.name,
                A && /* @__PURE__ */ e.jsx("small", { children: M ? "Won, and as Heroic" : "Won" })
              ] }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: Y && !A ? "Win a run with this hero to open Heroic" : C.tagline })
            ]
          },
          u
        );
      }) }),
      !D && Ne && /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-origin", "data-testid": "origins", children: [
        /* @__PURE__ */ e.jsxs("summary", { children: [
          "Origin",
          ue ? ` · ${Ss.get(ue).name}` : " · As you are"
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-challenges", role: "radiogroup", "aria-label": "Origin", children: [
          /* @__PURE__ */ e.jsxs("label", { className: "tw-option", children: [
            /* @__PURE__ */ e.jsx("input", { type: "radio", name: "origin", checked: !ue, onChange: () => Ee(void 0) }),
            /* @__PURE__ */ e.jsxs("span", { children: [
              /* @__PURE__ */ e.jsx("b", { children: "As you are" }),
              /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Your class's own kit, and nothing owed." })
            ] })
          ] }),
          ir.map((u) => {
            const C = ds.includes(u.id);
            return /* @__PURE__ */ e.jsxs("label", { className: `tw-option ${C ? "" : "is-off"}`, children: [
              /* @__PURE__ */ e.jsx("input", { type: "radio", name: "origin", checked: ue === u.id, disabled: !C || me || pe || F || S.includes("iron_expedition"), onChange: () => Ee(u.id) }),
              /* @__PURE__ */ e.jsxs("span", { children: [
                /* @__PURE__ */ e.jsx("b", { children: C ? `${u.icon} ${u.name}` : "Not yet known" }),
                /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: C ? `${u.gives} ${u.takes}` : u.hint })
              ] })
            ] }, u.id);
          })
        ] }),
        (me || S.includes("iron_expedition")) && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: me ? "A chosen seed starts everyone the same way." : "The Iron Expedition leaves origins behind." })
      ] }),
      !D && /* @__PURE__ */ e.jsx(Rd, { picked: j }),
      !D && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("div", { className: "spd-hs-step", children: "The descent" }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-run", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", children: [
            /* @__PURE__ */ e.jsx("strong", { children: "Length" }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-seg", children: [
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${!F && !pe && !f && T === 5 ? "spd-btn-accent" : ""}`, "aria-pressed": !F && !pe && !f && T === 5, onClick: () => {
                ge({}), z(!1), H(!1), _(5);
              }, children: "Quick · 5 floors" }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${!F && !pe && !f && T === 10 ? "spd-btn-accent" : ""}`, "aria-pressed": !F && !pe && !f && T === 10, onClick: () => {
                ge({}), z(!1), H(!1), _(10);
              }, children: "Short · 10 floors" }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${!F && !pe && !f && T === 15 ? "spd-btn-accent" : ""}`, "aria-pressed": !F && !pe && !f && T === 15, onClick: () => {
                ge({}), z(!1), H(!1), _(15);
              }, children: "Medium · 15 floors" }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${!F && !pe && !f && T === 25 ? "spd-btn-accent" : ""}`, "aria-pressed": !F && !pe && !f && T === 25, onClick: () => {
                ge({}), z(!1), H(!1), _(25);
              }, children: Ge ? "Full · 25 floors" : "Full descent" }),
              /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${F ? "spd-btn-accent" : ""}`, "aria-pressed": F, onClick: () => {
                ge({}), H(!1), z(!0);
              }, children: [
                /* @__PURE__ */ e.jsx($, { name: "sword", size: 14 }),
                " Boss Rush"
              ] }),
              /* @__PURE__ */ e.jsx(
                "button",
                {
                  className: `spd-btn ${f ? "spd-btn-accent" : ""}`,
                  "aria-pressed": f,
                  disabled: !$e,
                  "data-testid": "abyssal-start-btn",
                  title: $e ? "Start directly at Floor 26 with a Level 20 draft" : "Finish a 25-floor expedition or unlock Abyssal Gate Charter at the Hearth",
                  onClick: () => {
                    ge({}), z(!1), H(!0);
                  },
                  children: "🌀 Abyssal 26+"
                }
              )
            ] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: F ? Ge ? "The five bosses back to back, picking 1 of 3 items before each (~10–15 min)." : "Consecutive guardians, picking 1 of 3 items before each (~10–15 min)." : f ? "Begin immediately in Abyssal Descent at Floor 26 with a Level 20 kit and 3-choice Relic draft." : T === 5 ? "One region and one boss, ~10–15 min, +50% XP; the Crown waits on Floor 5." : T === 10 ? "3 bosses, ~20–30 min, +35% XP; the Crown waits on Floor 10." : T === 15 ? "3 regions, a boss every 5th floor, ~35–45 min, +15% XP; the Crown waits on Floor 15." : Ge ? "5 regions, a boss every 5th floor, ~55–75 min." : "Descend into the unknown depths until the expedition reaches its end (~55–75 min)." }),
            Ne && /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-trials", open: pe || void 0, children: [
              /* @__PURE__ */ e.jsx("summary", { children: "Practice and scenarios" }),
              /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-seg", role: "group", "aria-label": "Boss practice", children: [
                rr.map((u) => {
                  const C = or(W, u.stage), A = ce.practice === u.stage;
                  return /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-sm ${A ? "spd-btn-accent" : ""}`, "aria-pressed": A, disabled: !C, title: C ? void 0 : "Reach this guardian in a run to practise it", onClick: () => {
                    z(!1), ge(A ? {} : { practice: u.stage });
                  }, children: C ? da(u) : "Not yet met" }, u.stage);
                }),
                /* @__PURE__ */ e.jsxs("button", { className: `spd-btn spd-btn-sm ${ce.scenario ? "spd-btn-accent" : ""}`, "aria-pressed": !!ce.scenario, onClick: () => {
                  z(!1), ge(ce.scenario ? {} : { scenario: "one_ember" });
                }, children: [
                  js.icon,
                  " ",
                  js.title
                ] })
              ] }),
              /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
                ce.scenario ? `${js.goal} Sword and leather armor.` : ke ? "A fixed kit and level for this fight." : "Fight a guardian you have met, or play a one-idea challenge.",
                " Nothing here counts toward your record."
              ] })
            ] })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", children: [
            /* @__PURE__ */ e.jsx("strong", { children: "Difficulty" }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-seg", children: [
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${L === "normal" ? "spd-btn-accent" : ""}`, "aria-pressed": L === "normal", onClick: () => b("normal"), children: "Normal" }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${L === "hard" ? "spd-btn-accent" : ""}`, "aria-pressed": L === "hard", onClick: () => b("hard"), children: "Hard" })
            ] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: dr[L] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hs-seg", children: pt.map((u) => {
              const C = u.level > os;
              return /* @__PURE__ */ e.jsxs(
                "button",
                {
                  disabled: C,
                  className: `spd-btn spd-btn-sm ${R === u.level ? "spd-btn-accent" : ""}`,
                  onClick: () => U(u.level),
                  title: C ? `Win Ascension ${u.level - 1} to unlock` : u.rule,
                  children: [
                    C && /* @__PURE__ */ e.jsx($, { name: "lock", size: 12 }),
                    u.level === 0 ? "Plain" : `A${u.level}`
                  ]
                },
                u.level
              );
            }) }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
              /* @__PURE__ */ e.jsx("strong", { children: Me.name }),
              ": ",
              Me.rule,
              " (score ×",
              Me.scoreMult.toFixed(2),
              ")"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-more", "data-testid": "run-aids", open: de.length > 0 || void 0, children: [
          /* @__PURE__ */ e.jsxs("summary", { children: [
            "Aids ",
            /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: de.length ? vn.filter((u) => de.includes(u.id)).map((u) => u.name).join(", ") : "Make the dungeon gentler" })
          ] }),
          vn.map((u) => /* @__PURE__ */ e.jsxs("label", { className: "tw-option", children: [
            /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: de.includes(u.id), onChange: (C) => Fe((A) => C.target.checked ? [...A, u.id] : A.filter((M) => M !== u.id)) }),
            /* @__PURE__ */ e.jsxs("span", { children: [
              /* @__PURE__ */ e.jsx("b", { children: u.name }),
              /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: u.desc })
            ] })
          ] }, u.id)),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Fixed for the whole run. It counts like any other, but opens no Ascension level." })
        ] }),
        Ne && /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-more", children: [
          /* @__PURE__ */ e.jsxs("summary", { children: [
            "Extras ",
            /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "Heroic, seed, challenges",
              Ie > 0 ? ` · +${Ie}% score` : ""
            ] })
          ] }),
          /* @__PURE__ */ e.jsxs("label", { className: "tw-option", children: [
            /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: Y, disabled: q.length === 0, onChange: (u) => V(u.target.checked) }),
            /* @__PURE__ */ e.jsxs("span", { children: [
              /* @__PURE__ */ e.jsx("b", { children: "Heroic" }),
              " 3/4 max HP and no starting potions, for ×1.5 score.",
              " ",
              q.length === 0 ? "Win a run to open it, hero by hero." : "Only heroes you have won with can go Heroic."
            ] })
          ] }),
          /* @__PURE__ */ e.jsxs("label", { className: "tw-option", children: [
            /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: ve, onChange: (u) => K(u.target.checked) }),
            /* @__PURE__ */ e.jsxs("span", { children: [
              /* @__PURE__ */ e.jsx("b", { children: "Unlabelled potions and scrolls" }),
              " Learn what each one does by using it."
            ] })
          ] }),
          /* @__PURE__ */ e.jsxs("label", { className: "tw-option", style: { flexWrap: "wrap", alignItems: "center" }, children: [
            /* @__PURE__ */ e.jsx("b", { children: "Seed" }),
            /* @__PURE__ */ e.jsx(
              "input",
              {
                type: "text",
                value: ee,
                onChange: (u) => Pe(u.target.value),
                placeholder: "Random",
                maxLength: 24,
                autoCapitalize: "characters",
                spellCheck: !1,
                "aria-label": "Custom seed; leave blank for a random dungeon"
              }
            ),
            /* @__PURE__ */ e.jsx("span", { children: "Same seed, same dungeon. A chosen seed fills the journal and the archive but earns no embers or Ascension." })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 10 }, children: [
            /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }, children: [
              /* @__PURE__ */ e.jsx("strong", { children: "Omens" }),
              /* @__PURE__ */ e.jsx("span", { style: { fontSize: "var(--spd-fs-sm)", color: "var(--gold-hi)", fontWeight: 700 }, children: Ie > 0 ? `+${Ie}% score · +${Math.round(S.length * cr * 100)}% embers` : "Standard Run" })
            ] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hs-challenges", children: Vs.map((u) => {
              if (!hr(u.id, Se))
                return /* @__PURE__ */ e.jsxs("div", { className: "tw-option is-off", children: [
                  /* @__PURE__ */ e.jsx($, { name: "lock", size: 16 }),
                  /* @__PURE__ */ e.jsxs("span", { children: [
                    /* @__PURE__ */ e.jsx("b", { children: "An omen not yet read" }),
                    /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: pr[u.id].hint })
                  ] })
                ] }, u.id);
              const C = S.includes(u.id) ? null : mr(S, u.id);
              return /* @__PURE__ */ e.jsxs("label", { title: C?.why, className: `tw-option ${C ? "is-off" : ""}`, children: [
                /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: S.includes(u.id), disabled: !!C, onChange: () => je(u.id) }),
                /* @__PURE__ */ e.jsxs("span", { children: [
                  /* @__PURE__ */ e.jsxs("b", { children: [
                    u.icon,
                    " ",
                    u.name
                  ] }),
                  /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: C ? `Can't combine with ${Vs.find((A) => A.id === C.other)?.name}: ${C.why}` : u.desc })
                ] })
              ] }, u.id);
            }) })
          ] }),
          m && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 10 }, children: [
            /* @__PURE__ */ e.jsx("strong", { children: "Cloak" }),
            " ",
            /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Looks only." }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-cloaks", role: "group", "aria-label": "Cloak colour", style: { marginTop: 6 }, children: [
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-sm ${mt(m.id, d) ? "" : "spd-btn-accent"}`, "aria-pressed": !mt(m.id, d), onClick: () => m.onPick("default"), children: "Plain" }),
              ur.filter((u) => d.includes(u.requiresAchievement)).map((u) => /* @__PURE__ */ e.jsxs("button", { className: `spd-btn spd-btn-sm ${m.id === u.id ? "spd-btn-accent" : ""}`, "aria-pressed": m.id === u.id, onClick: () => m.onPick(u.id), children: [
                /* @__PURE__ */ e.jsx("span", { className: "spd-cloak-dot", style: { background: u.tintHex } }),
                u.name
              ] }, u.id))
            ] })
          ] })
        ] })
      ] }),
      !D && y && /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-more", "data-testid": "run-code", children: [
        /* @__PURE__ */ e.jsxs("summary", { children: [
          "Run code ",
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Play a run somebody shared" })
        ] }),
        /* @__PURE__ */ e.jsx(
          "input",
          {
            type: "text",
            value: _e,
            onChange: (u) => We(u.target.value),
            placeholder: "TW2|…",
            autoComplete: "off",
            spellCheck: !1,
            "aria-label": "Run code",
            style: { width: "100%", minHeight: 44, marginTop: 6 }
          }
        ),
        Oe && !Oe.ok && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line spd-warn", role: "alert", children: Oe.why }),
        ie && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", role: "status", style: { marginTop: 6 }, children: [
          /* @__PURE__ */ e.jsxs("strong", { children: [
            "Seed ",
            ie.seed
          ] }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: pa(ie) }),
          Oe?.ok && Oe.notes.map((u) => /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: u }, u)),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Start run plays exactly this, whatever is chosen above. It fills the journal and the archive but earns no embers or Ascension." })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-footer", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-summary", children: [
        /* @__PURE__ */ e.jsxs("b", { children: [
          /* @__PURE__ */ e.jsx($, { name: ma(ie?.heroClass ?? (ce.scenario ? js.heroClass : j)), size: 16 }),
          " ",
          ie?.heroClass ? se[ie.heroClass].name : ce.scenario ? se[js.heroClass].name : Re && !pe ? `Heroic ${Ke.name}` : Ke.name
        ] }),
        !D && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          " ",
          c
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-actions", children: [
        !D && h && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            title: `Daily Dungeon ${Ye}: shared seed for everyone today. ${Ze.length > 0 ? `Best: Floor ${Ze[0].depth} in ${Ze[0].turns} turns` : "No attempts yet today."}`,
            onClick: () => {
              h(j), N();
            },
            children: "Daily"
          }
        ),
        !D && g && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            title: `Weekly Expedition: one shared seed all week, normal difficulty, no Hearth unlocks; verified board. This week: ${Le.name}. ${Le.line}`,
            onClick: () => {
              g(j), N();
            },
            children: Le.omens.length ? `Weekly ${Le.icon}` : "Weekly"
          }
        ),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", "data-testid": "start-run", onClick: es, children: D ? `Switch to ${Ke.name}` : "Start run" })
      ] })
    ] })
  ] }) });
}, Bd = ({ engine: s, history: a, achievements: l, onClose: o, onReplaySeed: t, openInscriptions: d = !1, openTab: i }) => {
  const [r, m] = k.useState(i ?? "bestiary"), [p] = k.useState(ga), [h, g] = k.useState(d), [y, D] = k.useState(""), N = yr(), j = vr(), w = s.getFloor(), S = w.inscription?.read ? w.inscription.entry : void 0, B = Jn.filter((f) => j.includes(f.id)).sort((f, H) => +(H.id === S) - +(f.id === S)), L = (/* @__PURE__ */ new Set([...N.enemies, ...s.state.discoveredEnemies])).size, b = Object.keys(Cs).length, R = kr(), U = Nr(), T = nl(), _ = al(T), q = ba(), Y = sl(), V = j.filter((f) => wr.some((H) => H.id === f)).length + U.length, F = [.../* @__PURE__ */ new Set([...N.items, ...N.legendaries, ...s.state.identifiedTemplates, ...Cr(s.state).items])], z = [
    { id: "bestiary", label: "Codex", count: `${L + B.length}/${b + Jn.length}` },
    { id: "items", label: "Items", count: `${F.filter((f) => Xe[f]).length}/${Object.keys(Xe).length}` },
    { id: "relics", label: "Relics", count: `${N.legendaries.length}/${gn.length}` },
    { id: "lore", label: "World", count: `${V}`, icon: /* @__PURE__ */ e.jsx($, { name: "journal", size: 14 }) },
    { id: "fieldcraft", label: "Fieldcraft" },
    { id: "endings", label: "Endings", count: Object.keys(p.endings).length || void 0 },
    { id: "daily", label: "Daily", count: _.length },
    { id: "identified", label: "Identified", count: s.state.identifiedTemplates.length },
    { id: "achievements", label: "Badges", count: `${l.length}/${ut.filter((f) => !f.hidden || l.includes(f.id)).length}`, icon: /* @__PURE__ */ e.jsx($, { name: "crown", size: 14 }) },
    { id: "history", label: "Runs", count: a.length },
    { id: "stats", label: "Stats" }
  ];
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: o, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (f) => f.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx($, { name: "journal", size: 20 }),
        " Dungeon Journal"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: o, children: [
        /* @__PURE__ */ e.jsx($, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-tabs spd-journal-tabs", role: "group", "aria-label": "Journal section", children: z.map(({ id: f, label: H, count: ve, icon: K }) => /* @__PURE__ */ e.jsxs("button", { className: `tw-tab ${r === f ? "active" : ""}`, "aria-pressed": r === f, onClick: () => m(f), children: [
      K && /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: K }),
      H,
      ve !== void 0 && /* @__PURE__ */ e.jsx("span", { className: "tw-tab-n", children: ve })
    ] }, f)) }),
    r === "bestiary" && /* @__PURE__ */ e.jsxs("div", { className: "spd-codex-sections", role: "group", "aria-label": "Codex section", children: [
      /* @__PURE__ */ e.jsxs("button", { "aria-pressed": !h, onClick: () => g(!1), children: [
        "Creatures ",
        L,
        "/",
        b
      ] }),
      /* @__PURE__ */ e.jsxs("button", { "aria-pressed": h, onClick: () => g(!0), children: [
        "Inscriptions ",
        B.length,
        "/",
        Jn.length
      ] })
    ] }),
    r === "bestiary" && h && /* @__PURE__ */ e.jsxs("div", { className: "spd-world-list", "data-testid": "codex-inscriptions", children: [
      !B.length && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Look for a relief or plaque on a dungeon wall. Stand before it and read it to keep a copy here." }),
      B.map((f) => /* @__PURE__ */ e.jsx(So, { entry: f, floor: w }, f.id))
    ] }),
    r === "bestiary" && !h && /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "The Codex remembers every creature you have met, in every run." }),
      /* @__PURE__ */ e.jsx(
        "input",
        {
          type: "search",
          "aria-label": "Search bestiary by creature, move, weakness, or resistance",
          placeholder: "Search bestiary (name, move, weakness, resistance)...",
          value: y,
          onChange: (f) => D(f.target.value)
        }
      ),
      L < b && !y && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "There are more down there. Meet one and it is written in here." }),
      bl(y, { discovered: N.enemies, thisRun: s.state.discoveredEnemies, knowledge: (f, H) => il(f, H, p, s.state.chronicle) }).filter((f) => f.discovered).map((f) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
        /* @__PURE__ */ e.jsx("strong", { children: f.name }),
        f.metThisRun ? /* @__PURE__ */ e.jsx("small", { className: "tw-met", children: " met this run" }) : null,
        " ",
        f.known >= 2 && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          "HP ",
          f.hp,
          " · Dmg ",
          f.minDmg,
          "–",
          f.maxDmg,
          " · DR ",
          f.dr,
          " · XP ",
          f.exp
        ] }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: f.description }),
        (f.known === 1 || f.known === 2) && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: f.known === 1 ? "Beat one to learn its measure." : "Fight more of them, or walk out of one of its marked attacks, to learn its ways." }),
        f.known >= 3 && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("strong", { children: "Weak:" }),
          " ",
          f.weaknesses.join(", "),
          " · ",
          /* @__PURE__ */ e.jsx("strong", { children: "Resists:" }),
          " ",
          f.resistances.join(", ")
        ] }),
        f.known >= 2 && f.temper && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsxs("strong", { children: [
            f.temper.icon,
            " ",
            f.temper.label,
            ":"
          ] }),
          " ",
          f.temper.reads,
          " ",
          /* @__PURE__ */ e.jsx("em", { children: f.temper.beat })
        ] }),
        f.known >= 3 && f.move?.counter ? /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("strong", { children: "Move:" }),
          " ",
          f.move.icon,
          " ",
          f.move.name,
          ". ",
          f.move.text,
          " ",
          /* @__PURE__ */ e.jsx("em", { children: f.move.counter })
        ] }) : null
      ] }, f.kind))
    ] }),
    r === "items" && /* @__PURE__ */ e.jsx(vd, { found: F }),
    r === "relics" && /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, "data-testid": "codex-relics", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Every legendary you have carried, every hidden chamber you have read in a wall, and how the guardians have fared against you." }),
      /* @__PURE__ */ e.jsx("strong", { children: "Legendary artifacts" }),
      N.legendaries.length < gn.length && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        gn.length - N.legendaries.length,
        " still undiscovered. Carry one once to record it here."
      ] }),
      gn.filter((f) => N.legendaries.includes(f.id)).map((f) => {
        const H = "boss" in f.source ? `Trophy of ${Cs[f.source.boss]?.name ?? f.source.boss}` : `Hidden reliquary, ${Hs[f.source.chamber]?.name ?? f.source.chamber}`;
        return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, borderColor: f.color }, children: [
          /* @__PURE__ */ e.jsx("strong", { children: f.name }),
          " ",
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: H }),
          /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
            f.power,
            " ",
            /* @__PURE__ */ e.jsxs("em", { children: [
              "Cost: ",
              f.cost
            ] })
          ] }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: /* @__PURE__ */ e.jsx("i", { children: f.lore }) })
        ] }, f.id);
      }),
      /* @__PURE__ */ e.jsx(Jo, { found: [...N.items, ...s.state.identifiedTemplates], heroClass: s.state.hero.heroClass }),
      /* @__PURE__ */ e.jsx("strong", { children: "Hidden chambers" }),
      N.chambers.length < Object.keys(jn).length && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Look for a wall that breathes: water, moss or ash where none should be." }),
      Object.keys(jn).filter((f) => N.chambers.includes(f)).map((f) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
        /* @__PURE__ */ e.jsx("strong", { children: jn[f].name }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: jn[f].enter })
      ] }, f)),
      /* @__PURE__ */ e.jsx("strong", { children: "Guardian records" }),
      !xt.some((f) => N.bosses[f] || N.enemies.includes(f)) && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "No guardian met yet." }),
      xt.filter((f) => N.bosses[f] || N.enemies.includes(f)).map((f) => {
        const H = N.bosses[f];
        return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
          /* @__PURE__ */ e.jsx("strong", { children: Cs[f]?.name ?? f }),
          " ",
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: H ? `Felled ${H.slain}× · ended ${H.fell} run${H.fell === 1 ? "" : "s"}` : "Met, never felled" })
        ] }, f);
      })
    ] }),
    r === "stats" && /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, "data-testid": "expedition-journal-summary", children: [
        /* @__PURE__ */ e.jsx("strong", { children: "Expedition Journal" }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: Y.completedExpedition && Y.discoveredMaxDepth != null ? `Expedition completed — charted depth: Floor ${Y.discoveredMaxDepth}.` : `Deepest reached: Floor ${Y.deepestReached}. The dungeon's true bottom remains uncharted.` })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-grid", children: [
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
          /* @__PURE__ */ e.jsx("span", { children: "Runs" }),
          /* @__PURE__ */ e.jsx("strong", { children: R.runs })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
          /* @__PURE__ */ e.jsx("span", { children: "Wins" }),
          /* @__PURE__ */ e.jsx("strong", { children: R.wins })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
          /* @__PURE__ */ e.jsx("span", { children: "Win rate" }),
          /* @__PURE__ */ e.jsxs("strong", { children: [
            R.runs ? Math.round(R.wins / R.runs * 100) : 0,
            "%"
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
          /* @__PURE__ */ e.jsx("span", { children: "Monsters slain" }),
          /* @__PURE__ */ e.jsx("strong", { children: R.kills.toLocaleString() })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
          /* @__PURE__ */ e.jsx("span", { children: "Turns played" }),
          /* @__PURE__ */ e.jsx("strong", { children: R.turns.toLocaleString() })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
          /* @__PURE__ */ e.jsx("span", { children: "Codex" }),
          /* @__PURE__ */ e.jsxs("strong", { children: [
            N.enemies.length,
            " foes · ",
            N.items.length,
            " items"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", children: [
        /* @__PURE__ */ e.jsx("h3", { children: "Best floor by class" }),
        /* @__PURE__ */ e.jsxs("table", { className: "spd-floor-table", children: [
          /* @__PURE__ */ e.jsx("thead", { children: /* @__PURE__ */ e.jsxs("tr", { children: [
            /* @__PURE__ */ e.jsx("th", { scope: "col", children: "Class" }),
            /* @__PURE__ */ e.jsx("th", { scope: "col", children: "Best floor" }),
            /* @__PURE__ */ e.jsx("th", { scope: "col", children: "Wins" })
          ] }) }),
          /* @__PURE__ */ e.jsx("tbody", { children: Object.keys(se).map((f) => /* @__PURE__ */ e.jsxs("tr", { children: [
            /* @__PURE__ */ e.jsxs("td", { children: [
              se[f].icon,
              " ",
              se[f].name
            ] }),
            /* @__PURE__ */ e.jsx("td", { children: R.bestDepthByClass[f] ?? "—" }),
            /* @__PURE__ */ e.jsx("td", { children: R.winsByClass[f] ?? 0 })
          ] }, f)) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", children: [
        /* @__PURE__ */ e.jsx("h3", { children: "Deaths by cause" }),
        Object.keys(R.deathsByCause).length === 0 ? /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "No deaths recorded yet. Long may it last." }) : /* @__PURE__ */ e.jsx("ul", { className: "spd-dmg-list", children: Object.entries(R.deathsByCause).sort((f, H) => H[1] - f[1]).slice(0, 10).map(([f, H]) => {
          const ve = Math.max(...Object.values(R.deathsByCause));
          return /* @__PURE__ */ e.jsxs("li", { children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-name", children: f }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-bar", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx("span", { style: { width: `${Math.round(H / ve * 100)}%` } }) }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-val", children: H })
          ] }, f);
        }) })
      ] })
    ] }),
    r === "lore" && /* @__PURE__ */ e.jsx($o, { collectedLore: U, visitedRegions: s.state.visitedRegions }),
    r === "daily" && /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Daily Dungeon Scoreboard for ",
        /* @__PURE__ */ e.jsx("b", { children: T }),
        " (ranked by deepest floor, then fewest turns):"
      ] }),
      _.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "No Daily Dungeon runs completed today. Launch a Daily Run from Switch Class!" }) : _.map((f, H) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
        /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsxs("b", { children: [
            "#",
            H + 1
          ] }),
          " · ",
          f.outcome === "victory" ? "Won" : "Fell",
          " ",
          f.heroClass,
          " · ",
          /* @__PURE__ */ e.jsxs("b", { children: [
            "Floor ",
            f.depth
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          f.turns,
          " turns · ",
          f.score,
          " pts"
        ] })
      ] }, `${f.dateKey}-${H}`))
    ] }),
    r === "identified" && /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", children: s.state.identifiedTemplates.map((f) => /* @__PURE__ */ e.jsxs("div", { className: "spd-item-tile", children: [
      /* @__PURE__ */ e.jsx("strong", { children: Xe[f]?.name ?? f }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: Xe[f]?.description })
    ] }, f)) }),
    r === "achievements" && /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", children: ut.filter((f) => !f.hidden || l.includes(f.id)).map((f) => {
      const H = l.includes(f.id), ve = !!f.spoiler && !H && !q;
      return /* @__PURE__ */ e.jsxs(
        "div",
        {
          className: "spd-item-tile",
          style: { opacity: H ? 1 : 0.45, borderColor: H ? "var(--gold-hi)" : void 0 },
          children: [
            /* @__PURE__ */ e.jsx("strong", { children: ve ? "Undiscovered deed" : `${f.icon} ${f.name}` }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: ve ? "Continue descending to uncover this deed." : f.desc })
          ]
        },
        f.id
      );
    }) }),
    r === "endings" && /* @__PURE__ */ e.jsx(fd, { profile: p }),
    r === "fieldcraft" && /* @__PURE__ */ e.jsx(yd, { profile: p, now: s.state.chronicle }),
    r === "history" && /* @__PURE__ */ e.jsx(rd, { engine: s, history: a, onReplaySeed: t })
  ] }) });
}, Fd = ({ bindings: s, onClose: a }) => {
  const l = Sr(s);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: a, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (o) => o.stopPropagation(), style: { maxWidth: 460 }, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsx("h3", { children: "⌨️ Keyboard & Camera Shortcuts" }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: a, children: [
        /* @__PURE__ */ e.jsx($, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: l.map(([o, t]) => /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, fontSize: "var(--spd-fs-lg)", padding: "4px 6px", background: "rgba(28, 25, 23, 0.7)", borderRadius: 5 }, children: [
      /* @__PURE__ */ e.jsx("kbd", { style: { background: "#292524", border: "1px solid #57534e", borderRadius: 4, padding: "2px 6px", fontSize: "var(--spd-fs-sm)", color: "#fef08a", fontWeight: 700, whiteSpace: "nowrap" }, children: o }),
      /* @__PURE__ */ e.jsx("span", { style: { color: "var(--bone)", textAlign: "right" }, children: t })
    ] }, o)) })
  ] }) });
}, Pd = ({
  engine: s,
  onOpenTestMap: a,
  onConclude: l,
  coopState: o,
  coopDiag: t,
  showCoopDiagOverlay: d,
  onToggleCoopDiagOverlay: i,
  onRequestCoopSync: r,
  onClose: m,
  onRefresh: p
}) => {
  const [h, g] = k.useState("potion_healing"), [y, D] = k.useState("rat");
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: m, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (N) => N.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx($, { name: "debug", size: 20 }),
        " Developer Debug"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: m, children: [
        /* @__PURE__ */ e.jsx($, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", style: { marginBottom: 10 }, children: [
      "Seed: ",
      /* @__PURE__ */ e.jsx("b", { children: s.state.config.seed }),
      " · Floor ",
      s.getFloor().depth,
      " · Turn ",
      s.state.turn,
      " · Time ",
      s.state.time.toFixed(2)
    ] }),
    l && /* @__PURE__ */ e.jsx(cd, { engine: s, onConclude: l, onRefresh: p }),
    o && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, marginBottom: 10, fontSize: "var(--spd-fs-md)" }, children: [
      /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 6 }, children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          "Multiplayer Diagnostics (Room ",
          o.roomCode,
          ")"
        ] }),
        /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", gap: 6 }, children: [
          i && /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${d ? "spd-btn-accent" : ""}`, onClick: i, children: d ? "Hide Live Overlay" : "Show Live Overlay" }),
          r && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: r, children: "↻ Force Sync" })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Mode: ",
        /* @__PURE__ */ e.jsx("b", { children: o.turnMode }),
        " · Turn: ",
        /* @__PURE__ */ e.jsx("b", { children: o.turnId }),
        " · Rev: ",
        /* @__PURE__ */ e.jsx("b", { children: o.stateRevision ?? 0 }),
        " · Status: ",
        /* @__PURE__ */ e.jsx("b", { children: o.status }),
        " · Eligible: ",
        /* @__PURE__ */ e.jsx("b", { children: (o.eligibleHeroIds ?? []).join(", ") || "none" })
      ] }),
      t && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", style: { marginTop: 3 }, children: [
        "Socket: ",
        /* @__PURE__ */ e.jsx("b", { children: t.connected ? "connected" : "disconnected" }),
        " · Packets: ",
        /* @__PURE__ */ e.jsx("b", { children: t.packetsReceived }),
        " · Last Cmd: ",
        /* @__PURE__ */ e.jsx("b", { children: t.lastCommandLabel || "—" }),
        t.lastCommandOk === !1 && t.lastCommandError ? /* @__PURE__ */ e.jsxs("span", { style: { color: "var(--blood-hi)" }, children: [
          " (",
          t.lastCommandError,
          ")"
        ] }) : null
      ] }),
      /* @__PURE__ */ e.jsx("div", { style: { marginTop: 6, display: "flex", flexDirection: "column", gap: 3 }, children: o.heroOrder.map((N) => {
        const j = o.heroes[N];
        if (!j) return null;
        const w = o.intents[N], S = j.botState;
        return /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-sm)", color: "#e2e8f0" }, children: [
          /* @__PURE__ */ e.jsx("b", { children: j.playerName }),
          " (",
          j.heroClass,
          j.isBot ? ", bot" : "",
          ") @(",
          j.x,
          ",",
          j.y,
          ") HP ",
          j.hp,
          "/",
          j.maxHp,
          " · ",
          j.dead ? "DEAD" : j.downed ? `DOWNED(${j.bleedoutTurns})` : j.connected ? "online" : "offline",
          j.readyForStairs ? " · STAIRS" : "",
          w ? ` · intent=${w.label}${w.confirmed ? "✓" : "?"}` : "",
          S ? ` · AI[${S.mode}] ${S.objective?.label ?? "idle"}${S.destination ? ` ->(${S.destination.x},${S.destination.y})` : ""} stuck=${S.stuckCount} (${S.lastDecisionReason})` : ""
        ] }, N);
      }) }),
      (o.diagnostics?.length ?? 0) > 0 && /* @__PURE__ */ e.jsx("div", { style: { marginTop: 6, maxHeight: 110, overflowY: "auto", fontFamily: "monospace", fontSize: "var(--spd-fs-sm)", background: "rgba(0,0,0,0.35)", padding: 6, borderRadius: 4 }, children: o.diagnostics.slice(-12).reverse().map((N) => /* @__PURE__ */ e.jsxs("div", { style: { color: N.accepted === !1 ? "var(--blood-hi)" : "#cbd5e1" }, children: [
        "[T",
        N.turnId,
        "/r",
        N.revision,
        "] [",
        N.category,
        "] ",
        N.message,
        N.reason ? ` — ${N.reason}` : ""
      ] }, N.seq)) })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginBottom: 10 }, children: [
      [
        [1, "F1 Cisterns"],
        [2, "F2 Lamplighter"],
        [5, "F5 Boss"],
        [6, "F6 Gaol"],
        [10, "F10 Boss"],
        [11, "F11 Warren"],
        [15, "F15 Boss"],
        [16, "F16 Underhold"],
        [20, "F20 Boss"],
        [21, "F21 Sanctum"],
        [25, "F25 Boss"]
      ].map(([N, j]) => /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn",
          onClick: () => {
            s.debugJumpFloor(N), p();
          },
          children: j
        },
        N
      )),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn",
          onClick: () => {
            s.debugVisitQuestNpc(), p();
          },
          children: "Visit quest NPC"
        }
      ),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn",
          onClick: () => {
            s.debugNextRoom(), p();
          },
          children: "Next room"
        }
      ),
      /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          onClick: () => {
            s.debugRevealFloor(), p();
          },
          children: [
            /* @__PURE__ */ e.jsx($, { name: "eye", size: 14 }),
            " Reveal Map"
          ]
        }
      ),
      /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          onClick: () => {
            s.debugFullHeal(), p();
          },
          children: [
            /* @__PURE__ */ e.jsx($, { name: "heart", size: 14 }),
            " Full Heal"
          ]
        }
      ),
      a && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", onClick: a, children: [
        /* @__PURE__ */ e.jsx($, { name: "potion", size: 14 }),
        " Test Map"
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginBottom: 10 }, children: [
      /* @__PURE__ */ e.jsx("select", { value: h, onChange: (N) => g(N.target.value), className: "spd-btn", children: Object.values(Xe).map((N) => /* @__PURE__ */ e.jsx("option", { value: N.templateId, children: N.name }, N.templateId)) }),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn",
          onClick: () => {
            s.debugSpawnItem(h, 1), p();
          },
          children: "+ Spawn Item (+1)"
        }
      )
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: [
      /* @__PURE__ */ e.jsx("select", { value: y, onChange: (N) => D(N.target.value), className: "spd-btn", children: Object.keys(Cs).map((N) => /* @__PURE__ */ e.jsx("option", { value: N, children: Cs[N].name }, N)) }),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn",
          onClick: () => {
            s.debugSpawnEnemy(y), p();
          },
          children: "+ Spawn Enemy"
        }
      )
    ] })
  ] }) });
}, _d = ({ engine: s, onChoose: a, onDismiss: l }) => {
  const o = s.state.hero, t = o.pendingLevelUpChoices ?? [];
  return k.useEffect(() => {
    const d = (i) => {
      if (i.ctrlKey || i.metaKey || i.altKey) return;
      const r = /^[123]$/.test(i.key) ? t[Number(i.key) - 1] : void 0;
      r && (i.preventDefault(), a(r.talentId));
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [t, a]), t.length === 0 ? null : /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-levelup-modal", role: "dialog", "aria-label": `Level ${o.level}: choose one`, onClick: (d) => d.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        "Level ",
        o.level
      ] }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: l, children: "Later" })
    ] }),
    /* @__PURE__ */ e.jsxs("p", { className: "tw-gains", children: [
      /* @__PURE__ */ e.jsxs("span", { children: [
        /* @__PURE__ */ e.jsx($, { name: "heart", size: 16 }),
        " +5 max health"
      ] }),
      /* @__PURE__ */ e.jsxs("span", { children: [
        /* @__PURE__ */ e.jsx($, { name: "target", size: 16 }),
        " +1 accuracy"
      ] }),
      /* @__PURE__ */ e.jsxs("span", { children: [
        /* @__PURE__ */ e.jsx($, { name: "move", size: 16 }),
        " +1 evasion"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: t[0]?.talentId.startsWith("ks_") ? "Choose a keystone. The other closes for this run." : "Choose a talent." }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-levelup-grid", children: t.map((d, i) => {
      const r = xr(o, d.talentId);
      return /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: "spd-levelup-card",
          onClick: () => a(d.talentId),
          children: [
            /* @__PURE__ */ e.jsxs("div", { className: "spd-levelup-card-head", children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-keycap", children: i + 1 }),
              /* @__PURE__ */ e.jsx("strong", { children: d.name }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-levelup-rank", children: tl(d.talentId) > 1 ? `Rank ${d.currentRank} → ${d.nextRank}` : "New" })
            ] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-levelup-stat", children: d.statPreview }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: d.description }),
            r && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: r }),
            o.pinnedTalent === d.talentId && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Pinned" })
          ]
        },
        d.talentId
      );
    }) })
  ] }) });
};
function Od({ offer: s, onPick: a }) {
  const l = s.kind === "antechamber", o = s.kind === "torch", t = l ? "Before the guardian" : o ? "You know this flame well" : `Ready yourself for ${Hs[s.region].name}`;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-boon-draft", role: "dialog", "aria-label": t, "data-testid": "prep-modal", children: [
    /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsxs("h3", { children: [
      /* @__PURE__ */ e.jsx($, { name: l ? "shield" : "torch", size: 18 }),
      " ",
      t
    ] }) }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", style: { margin: "0 0 8px" }, children: l ? "The way ahead is quiet for a moment. Choose one." : o ? "Floors behind you, and it never went out. Improve your torch for the rest of the run." : "The road changes here. Choose one." }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))" }, children: Pr(s).map((d, i) => /* @__PURE__ */ e.jsxs("button", { autoFocus: i === 0, className: "spd-item-tile spd-boon-tile", "data-prep": d.id, onClick: () => a(d.id), children: [
      /* @__PURE__ */ e.jsx("span", { style: { fontSize: 28 }, "aria-hidden": "true", children: d.icon }),
      /* @__PURE__ */ e.jsx("strong", { children: d.label }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: d.summary })
    ] }, d.id)) }),
    /* @__PURE__ */ e.jsx("div", { style: { display: "flex", justifyContent: "flex-end", marginTop: 8 }, children: /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => a(""), children: l ? "Take none" : "Take neither" }) })
  ] }) });
}
function Ld(s) {
  const { offer: a, held: l, slots: o, onPick: t, onLater: d } = s, i = l.length >= o, [r, m] = k.useState(), p = (h) => Qs.get(h)?.name ?? h;
  return /* @__PURE__ */ e.jsx(
    jl,
    {
      title: "Choose a relic",
      icon: "spark",
      testId: "relic-draft",
      intro: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        "You carry a relic for the rest of the run. Each one helps and costs.",
        i ? " Your relic slots are full, so a new one means giving one up." : ""
      ] }),
      options: a.flatMap((h) => {
        const g = Qs.get(h);
        return g ? [{ id: h, name: g.name, icon: g.icon, lines: [/* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-up", children: "▲" }),
          " ",
          g.up
        ] }), /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-down", children: "▼" }),
          " ",
          g.down
        ] })] }] : [];
      }),
      none: "Take none",
      verb: (h) => i && r ? `Take ${h}, give up ${p(r)}` : `Take ${h}`,
      also: i ? {
        answered: !!r,
        needs: "Choose what to give up",
        ask: /* @__PURE__ */ e.jsxs("div", { className: "tw-lasting-give", role: "radiogroup", "aria-label": "Relic to give up", children: [
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Give up:" }),
          l.map((h) => /* @__PURE__ */ e.jsxs("button", { type: "button", role: "radio", "aria-checked": r === h, className: `spd-btn ${r === h ? "spd-btn-accent" : ""}`, onClick: () => m(h), children: [
            Qs.get(h)?.icon,
            " ",
            p(h)
          ] }, h))
        ] })
      } : void 0,
      onChoose: (h) => t(h, h && i ? r : void 0),
      onLater: d
    }
  );
}
function Md({
  onClose: s,
  discoveredEnemies: a = [],
  chronicle: l
}) {
  const [o] = k.useState(ga), [t, d] = k.useState(""), [i, r] = k.useState("all"), { rules: m, monsters: p } = sd(t, a, (y, D) => il(y, D, o, l)), h = i === "all" || i === "rules", g = (i === "all" || i === "bestiary") && a.length > 0;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: s, children: /* @__PURE__ */ e.jsxs("section", { className: "spd-modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "spd-rules-title", onClick: (y) => y.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsx("h3", { id: "spd-rules-title", children: "Mechanics Codex & Bestiary" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: s, children: "Back to pause menu" })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginBottom: 6 }, role: "group", "aria-label": "Codex filter", children: [
      /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${i === "all" ? "spd-btn-accent" : ""}`, "aria-pressed": i === "all", onClick: () => r("all"), children: "All" }),
      /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${i === "rules" ? "spd-btn-accent" : ""}`, "aria-pressed": i === "rules", onClick: () => r("rules"), children: [
        "Rules (",
        m.length,
        ")"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${i === "bestiary" ? "spd-btn-accent" : ""}`, "aria-pressed": i === "bestiary", onClick: () => r("bestiary"), children: [
        "Bestiary (",
        p.length,
        ")"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("label", { htmlFor: "spd-rules-search", children: "Search rules or creatures met" }),
    /* @__PURE__ */ e.jsx("input", { id: "spd-rules-search", type: "search", value: t, onChange: (y) => d(y.target.value), autoFocus: !0 }),
    /* @__PURE__ */ e.jsxs("div", { "aria-live": "polite", children: [
      h && m.map((y) => /* @__PURE__ */ e.jsxs("article", { className: "spd-inspect-box", children: [
        /* @__PURE__ */ e.jsx("strong", { children: y.title }),
        " ",
        /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: y.category }),
        /* @__PURE__ */ e.jsx("p", { children: y.body })
      ] }, y.id)),
      g && p.map((y) => /* @__PURE__ */ e.jsxs("article", { className: "spd-inspect-box", children: [
        /* @__PURE__ */ e.jsx("strong", { children: y.name }),
        " ",
        y.known >= 2 && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          "HP ",
          y.hp,
          " · Dmg ",
          y.minDmg,
          "–",
          y.maxDmg,
          " · DR ",
          y.dr
        ] }),
        /* @__PURE__ */ e.jsx("p", { children: y.description }),
        y.known < 3 && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: y.known === 1 ? "Beat one to learn its measure." : "Fight more of them to learn their ways." }),
        y.known >= 3 && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          "Weak: ",
          y.weaknesses.join(", "),
          " · Resists: ",
          y.resistances.join(", ")
        ] }),
        y.known >= 3 && y.move && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          "Move: ",
          y.move.icon,
          " ",
          y.move.name,
          " — ",
          y.move.text
        ] })
      ] }, y.kind)),
      h && !m.length && (!g || !p.length) && /* @__PURE__ */ e.jsx("p", { children: "No matching entries." })
    ] })
  ] }) });
}
function fl(s) {
  const a = k.useRef(s);
  a.current = s, k.useEffect(() => {
    const l = performance.now(), o = (t) => {
      t.repeat || t.ctrlKey || t.metaKey || t.altKey || performance.now() - l < 250 || t.code !== "Space" && t.code !== "Enter" && t.code !== "Escape" || (t.preventDefault(), t.stopPropagation(), a.current());
    };
    return window.addEventListener("keydown", o, !0), () => window.removeEventListener("keydown", o, !0);
  }, []);
}
const zd = ({ offer: s, onChoose: a }) => /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end spd-crown", role: "dialog", "aria-label": "The Crown of the Shattered Heart", "data-testid": "crown-choice", children: [
  /* @__PURE__ */ e.jsxs("h2", { children: [
    /* @__PURE__ */ e.jsx($, { name: "crown", size: 20 }),
    " The Crown of the Shattered Heart"
  ] }),
  /* @__PURE__ */ e.jsx("p", { children: "It is heavier than it looks, and warm on the side that faces down." }),
  s && /* @__PURE__ */ e.jsx("p", { className: "spd-crown-line", children: s.line }),
  /* @__PURE__ */ e.jsxs("div", { className: "spd-crown-choices", children: [
    s?.canReturn && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", "data-testid": "crown-return", onClick: () => a("return"), children: [
      /* @__PURE__ */ e.jsx("strong", { children: "Give it back" }),
      /* @__PURE__ */ e.jsx("span", { children: "Set it in the rock. Whatever you have been down here, it will answer to that." })
    ] }),
    /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${s?.canReturn ? "" : "spd-btn-accent"}`, "data-testid": "crown-leave", onClick: () => a("leave"), children: [
      /* @__PURE__ */ e.jsx("strong", { children: "Take it and go" }),
      /* @__PURE__ */ e.jsx("span", { children: "End the descent here, with the Crown under your arm." })
    ] }),
    /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", "data-testid": "crown-climb", onClick: () => a("climb"), children: [
      /* @__PURE__ */ e.jsx("strong", { children: "Climb" }),
      /* @__PURE__ */ e.jsx("span", { children: "Carry it all the way back up, floor by floor. More score, and nothing on the way has gone home." })
    ] })
  ] })
] }) }), Hd = 2800, qd = ({ state: s, onDone: a }) => {
  const l = rl(s), o = k.useRef(!1), t = () => {
    o.current || (o.current = !0, a());
  };
  return fl(t), k.useEffect(() => {
    const d = window.setTimeout(t, Hd);
    return () => window.clearTimeout(d);
  }, []), /* @__PURE__ */ e.jsxs("button", { type: "button", className: "spd-death-scene", "data-testid": "death-scene", onClick: t, "aria-label": "Skip to the run summary", children: [
    /* @__PURE__ */ e.jsx("span", { className: "spd-death-name", children: s.chronicle?.name ?? se[s.hero.heroClass].name }),
    /* @__PURE__ */ e.jsx("span", { className: "spd-death-cause", children: l.cause }),
    l.conditions.slice(0, 2).map((d, i) => /* @__PURE__ */ e.jsx("span", { className: "spd-death-cond", style: { animationDelay: `${0.7 + i * 0.35}s` }, children: d }, d)),
    /* @__PURE__ */ e.jsx("span", { className: "spd-death-skip", children: "Tap or press Space" })
  ] });
}, Wd = 2.3, Gd = ({ state: s, still: a, onDone: l }) => {
  const o = Zs(s.ending, s.config.maxDepth), t = o.scene.length, [d, i] = k.useState(a ? t : 0), r = () => d >= t ? l() : i(t);
  return fl(r), k.useEffect(() => {
    if (d >= t) return;
    const m = window.setTimeout(() => i((p) => Math.min(t, p + 1)), Wd * 1e3);
    return () => window.clearTimeout(m);
  }, [d, t]), /* @__PURE__ */ e.jsxs("div", { className: `spd-ending spd-ending-${o.mood}`, style: { "--ending": o.color }, role: "dialog", "aria-label": o.title, "data-testid": "ending-scene", "data-ending": o.id, onClick: r, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-ending-text", "aria-live": "polite", children: [
      o.scene.map((m, p) => p <= d ? /* @__PURE__ */ e.jsx("p", { children: m }, p) : null),
      d >= t && /* @__PURE__ */ e.jsxs("div", { className: "spd-ending-name", children: [
        /* @__PURE__ */ e.jsx("span", { className: "spd-ending-rule", "aria-hidden": "true" }),
        /* @__PURE__ */ e.jsx("h2", { children: o.title }),
        /* @__PURE__ */ e.jsx("em", { children: o.epigraph }),
        /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", autoFocus: !0, onClick: (m) => {
          m.stopPropagation(), l();
        }, "data-testid": "ending-continue", children: "Continue" })
      ] })
    ] }),
    d < t && /* @__PURE__ */ e.jsx("span", { className: "spd-death-skip", children: "Tap or press Space to skip" })
  ] });
};
function Ft(s) {
  return s.status === "dead" ? `${s.chronicle?.name ?? "You"} fell on Floor ${Js(s)}` : s.ending ? Zs(s.ending, s.config.maxDepth).title : "Victory";
}
const Ud = ({ state: s, settlement: a }) => {
  const l = s.status === "dead" ? rl(s) : null, o = s.ending ? Zs(s.ending, s.config.maxDepth) : null, t = a?.record ?? null, d = (a?.badges ?? []).map((m) => _r.find((p) => p.id === m)).filter((m) => !!m), i = !!(a && (a.newEnding || d.length || a.opened.length || a.bests.length)), r = Or(s.config);
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    o && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section spd-conclusion", "data-testid": "summary-ending", children: [
      /* @__PURE__ */ e.jsx("p", { children: o.memory }),
      a?.newEnding && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Written in the journal, under Endings." })
    ] }),
    l && (l.conditions.length > 0 || l.lost > 0) && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section spd-conclusion", "data-testid": "summary-death", children: [
      /* @__PURE__ */ e.jsx("h3", { children: "How it stood" }),
      /* @__PURE__ */ e.jsxs("ul", { children: [
        l.conditions.map((m) => /* @__PURE__ */ e.jsx("li", { children: m }, m)),
        l.lost > 0 && /* @__PURE__ */ e.jsxs("li", { children: [
          l.lost,
          " health lost ",
          l.turns <= 1 ? "in one turn" : `over the last ${l.turns} turns`,
          l.worst ? `, ${l.worst.amount} of it at once to ${l.worst.source}` : ""
        ] })
      ] })
    ] }),
    i && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section spd-conclusion", "data-testid": "summary-brought", children: [
      /* @__PURE__ */ e.jsx("h3", { children: "What this run brought" }),
      /* @__PURE__ */ e.jsxs("ul", { className: "spd-brought", children: [
        a.newEnding && /* @__PURE__ */ e.jsxs("li", { children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: o?.icon }),
          " An ending you had not seen: ",
          /* @__PURE__ */ e.jsx("strong", { children: o?.title })
        ] }),
        a.opened.map((m) => /* @__PURE__ */ e.jsxs("li", { children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: m.icon }),
          " ",
          m.kind,
          ": ",
          /* @__PURE__ */ e.jsx("strong", { children: m.name })
        ] }, `${m.kind}${m.name}`)),
        d.map((m) => /* @__PURE__ */ e.jsxs("li", { children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: m.icon }),
          " ",
          /* @__PURE__ */ e.jsx("strong", { children: m.name }),
          ". ",
          m.desc
        ] }, m.id)),
        a.bests.length > 0 && /* @__PURE__ */ e.jsxs("li", { children: [
          "Your best yet: ",
          a.bests.join(", ").toLowerCase()
        ] })
      ] })
    ] }),
    t && /* @__PURE__ */ e.jsx(Yd, { record: t }),
    r === "seeded" && a?.record && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", "data-testid": "summary-seeded", children: "Played on a chosen seed: kept in the archive and the journal, with no embers or Ascension." }),
    a && !a.saved && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line spd-warn", role: "alert", children: "This browser would not store the result of this run. Its storage may be full or blocked." })
  ] });
}, Yd = ({ record: s }) => {
  const a = [
    ["Wore", s.finalGear?.join(", ")],
    ["Aids", vn.filter((l) => s.aids?.includes(l.id)).map((l) => l.name).join(", ") || void 0],
    ["Origin", s.origin ? Ss.get(s.origin)?.name : void 0],
    ["Omens", s.challenges?.map(Zt).join(", ")],
    ["Finds", s.rareFinds?.slice(0, 4).join(", ")]
  ];
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section spd-conclusion", "data-testid": "summary-build", children: [
    /* @__PURE__ */ e.jsx("h3", { children: Xt(s) }),
    /* @__PURE__ */ e.jsx("dl", { children: a.filter(([, l]) => l).map(([l, o]) => /* @__PURE__ */ e.jsxs(Ae.Fragment, { children: [
      /* @__PURE__ */ e.jsx("dt", { children: l }),
      /* @__PURE__ */ e.jsx("dd", { children: o })
    ] }, l)) })
  ] });
}, Kd = { fights: null, drag: null, words: "" }, yl = [["easy", "Too easy"], ["right", "Right"], ["hard", "Too hard"]], Vd = [["no", "No"], ["yes", "Yes"]], Qd = 100;
function Jd(s, a) {
  const l = s.config;
  return a.askAfterRun !== !1 && s.status !== "playing" && s.turn >= Qd && l.practice === void 0 && !l.scenario && l.seed !== "TESTMAP";
}
const Pt = (s) => s.fights !== null || s.drag !== null || s.words.trim().length > 0;
function Xd(s, a, l, o, t = 1) {
  const d = Lr(s, a, s.status === "victory"), i = o.gfxAuto !== !1, r = i && o.gfxSharp && o.sharperPhone !== !1;
  return {
    build: l,
    hero: d.hero ?? s.hero.heroClass,
    path: d.path,
    hard: d.hard,
    won: d.won,
    floor: d.floor,
    minutes: Math.round(a / 6) / 10,
    turns: s.turn,
    killer: d.killer,
    party: t > 1 ? t : void 0,
    graphics: `${o.gfxQuality}${r ? " sharp" : ""}${i ? ", automatic" : ""}`
  };
}
function Zd(s) {
  return [
    `Torchworn ${s.build}`,
    `${s.hero}${s.path ? ` (${s.path})` : ""}${s.hard ? " on Hard" : ""}${s.party ? `, party of ${s.party}` : ""}`,
    `${s.won ? "won" : "died"} on floor ${s.floor}${s.killer ? ` to ${s.killer}` : ""}`,
    `${s.minutes ? `${s.minutes} min, ` : ""}${s.turns} turns`,
    `graphics ${s.graphics}`
  ].join(" · ");
}
function _t(s, a) {
  return `${[
    s.fights && `Fights: ${yl.find(([o]) => o === s.fights)[1].toLowerCase()}`,
    s.drag && `Dragged: ${s.drag}`,
    s.words.trim() && `"${s.words.trim()}"`
  ].filter(Boolean).join(" · ")}
${Zd(a)}`;
}
function vl() {
  return ((typeof document > "u" ? null : document.querySelector("#name"))?.value ?? "").trim().slice(0, 16);
}
const ua = 2e3;
function ec(s, a) {
  for (let l = s.runs.length; l > 0; l--) {
    const o = ca({ ...s, runs: s.runs.slice(-l) }, a) + (l < s.runs.length ? `
(${s.runs.length - l} older runs left out)` : "");
    if (o.length <= ua) return o;
  }
  return ca({ ...s, runs: [] }, a).slice(0, ua);
}
let ea = null;
async function kl(s, a = fetch) {
  const l = { kind: "play", text: s.text.slice(0, ua), name: s.name, context: { game: "torchworn", ...s.context } }, o = JSON.stringify(l);
  ea?.key !== o && (ea = { key: o, id: Array.from(crypto.getRandomValues(new Uint8Array(16)), (i) => i.toString(16).padStart(2, "0")).join("") });
  let t;
  try {
    t = await a("/api/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...l, request_id: ea.id }) });
  } catch {
    throw new Error("Can't reach the server. Your answers are still here.");
  }
  if (t.ok) return;
  if (t.status === 429) throw new Error("Too many reports in a short time. Try again in a few minutes.");
  const d = await t.json().catch(() => null);
  throw new Error(d?.error ?? "This server doesn't take reports.");
}
let Os = null;
const sc = ({ state: s, prefs: a, party: l }) => {
  const o = `${s.config.seed}|${s.turn}|${s.status}`, [t, d] = k.useState(Os?.run === o ? Os.answers : Kd), [i, r] = k.useState(Os?.run === o ? Os.done : ""), [m, p] = k.useState(!1), [h, g] = k.useState("");
  if (!Jd(s, a) || i === "skipped") return null;
  if (i === "sent") return /* @__PURE__ */ e.jsx("p", { className: "spd-summary-section spd-hint-line", role: "status", "data-testid": "run-questions-sent", children: "Sent. Thank you!" });
  const y = Xd(s, Mr.seconds(s), Xs, a, l), D = vl(), N = (S) => {
    const B = { ...t, ...S };
    Os = { run: o, answers: B, done: "" }, d(B), g("");
  }, j = (S) => {
    Os = { run: o, answers: t, done: S }, r(S);
  }, w = async () => {
    p(!0), g("");
    try {
      await kl({ text: _t(t, y), name: D, context: { play: { ...t, words: void 0, ...y } } }), j("sent");
    } catch (S) {
      g(S instanceof Error ? S.message : String(S));
    } finally {
      p(!1);
    }
  };
  return /* @__PURE__ */ e.jsxs("section", { className: "spd-summary-section spd-run-questions", "aria-label": "How was this run?", "data-testid": "run-questions", children: [
    /* @__PURE__ */ e.jsx("h3", { children: "How was it?" }),
    /* @__PURE__ */ e.jsx(rs, { label: "The fights", value: t.fights, options: yl, onChange: (S) => N({ fights: S }), testId: "ask-fights" }),
    /* @__PURE__ */ e.jsx(rs, { label: "Did it drag anywhere?", value: t.drag, options: Vd, onChange: (S) => N({ drag: S }), testId: "ask-drag" }),
    /* @__PURE__ */ e.jsx(
      "input",
      {
        type: "text",
        maxLength: 300,
        value: t.words,
        onChange: (S) => N({ words: S.target.value }),
        "aria-label": "Anything else, if you like",
        placeholder: t.drag === "yes" ? "Where did it drag?" : "Anything else, if you like",
        "data-testid": "ask-words"
      }
    ),
    Pt(t) && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", "data-testid": "run-questions-text", children: [
      "Goes to whoever runs this Game Night",
      D ? `, from ${D}` : "",
      ": ",
      /* @__PURE__ */ e.jsx("span", { children: _t(t, y) })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-set-options", children: [
      /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn spd-btn-accent", disabled: m || !Pt(t), onClick: () => void w(), "data-testid": "ask-send", children: m ? "Sending…" : "Send" }),
      /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", disabled: m, onClick: () => j("skipped"), "data-testid": "ask-skip", children: "Skip" })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", role: "alert", children: h })
  ] });
}, nc = (s) => s?.focus({ preventScroll: !0 }), ac = ({ state: s, eng: a, settlement: l, bestItem: o, prefs: t, coopState: d, coopServerUrl: i, aside: r, onEndless: m, onEndlessRush: p, onCoopEndless: h, onAgain: g, onReplay: y, onPractice: D, onNewRun: N, onJournal: j, onOpenRoomResults: w, onToast: S }) => {
  const B = se[s.hero.heroClass], L = Hs[a.getFloor().region], b = !d && Sn(s.config) ? $n(s.config) : null, R = b && zr(b) ? Dn(b) : null, U = d ? null : Hr(s);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-run-summary", "aria-labelledby": "spd-run-outcome", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-body", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-head", children: [
        /* @__PURE__ */ e.jsxs("h2", { id: "spd-run-outcome", className: s.status === "victory" ? "tw-won" : "tw-fell", children: [
          /* @__PURE__ */ e.jsx($, { name: s.status === "victory" ? "crown" : "skull", size: 22 }),
          " ",
          s.status === "victory" ? s.ending ? Ft(s) : s.config.practice !== void 0 ? "Guardian Beaten" : s.config.scenario ? `${js.title}: Complete` : "Dungeon Conquered!" : Ft(s)
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-sub", children: [
          B.name,
          ", level ",
          s.hero.level,
          " · ",
          L.name,
          ", Floor ",
          Js(s)
        ] }),
        /* @__PURE__ */ e.jsx("p", { className: "spd-summary-cause", children: s.status === "victory" ? s.ending ? Zs(s.ending, s.config.maxDepth).epigraph : s.config.practice !== void 0 ? "Practice only: nothing was added to your record." : s.config.scenario ? `You climbed out with ${Math.ceil(s.hero.torchFuel ?? 0)} oil left in the torch.` : s.config.bossRush ? "Five guardians, one after another." : "As far down as anyone has been." : s.causeOfDeath })
      ] }),
      /* @__PURE__ */ e.jsxs("dl", { className: "tw-tally spd-summary-key", children: [
        /* @__PURE__ */ e.jsxs("div", { className: "main", children: [
          /* @__PURE__ */ e.jsx("dt", { children: "Final score" }),
          /* @__PURE__ */ e.jsx("dd", { children: s.score.toLocaleString() })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("dt", { children: "Deepest floor" }),
          /* @__PURE__ */ e.jsxs("dd", { children: [
            s.hero.deepestFloor,
            s.config.endless ? ", endless" : ol(t) ? ` of ${s.config.maxDepth}` : ""
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("dt", { children: "Turns" }),
          /* @__PURE__ */ e.jsx("dd", { children: s.turn })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("dt", { children: "Foes slain" }),
          /* @__PURE__ */ e.jsx("dd", { children: s.hero.kills })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(Ud, { state: s, settlement: l }),
      d && /* @__PURE__ */ e.jsx(Do, { state: d }),
      /* @__PURE__ */ e.jsx(sc, { state: s, prefs: t, party: d ? Object.values(d.heroes).filter((T) => !T.isBot).length : 1 }),
      /* @__PURE__ */ e.jsxs("details", { className: "spd-summary-section", children: [
        /* @__PURE__ */ e.jsx("summary", { children: "Run statistics" }),
        /* @__PURE__ */ e.jsxs("dl", { className: "tw-tally", children: [
          /* @__PURE__ */ e.jsxs("div", { children: [
            /* @__PURE__ */ e.jsx("dt", { children: "Damage dealt" }),
            /* @__PURE__ */ e.jsx("dd", { children: s.hero.damageDealt })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { children: [
            /* @__PURE__ */ e.jsx("dt", { children: "Damage taken" }),
            /* @__PURE__ */ e.jsx("dd", { children: s.hero.damageTaken })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { children: [
            /* @__PURE__ */ e.jsx("dt", { children: "Gold found" }),
            /* @__PURE__ */ e.jsx("dd", { children: s.goldFound ?? s.hero.gold })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { children: [
            /* @__PURE__ */ e.jsx("dt", { children: "Gold spent" }),
            /* @__PURE__ */ e.jsx("dd", { children: s.chronicle?.goldSpent ?? 0 })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { children: [
            /* @__PURE__ */ e.jsx("dt", { children: "Health drunk" }),
            /* @__PURE__ */ e.jsx("dd", { children: s.runStats?.healingConsumed ?? 0 })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { children: [
            /* @__PURE__ */ e.jsx("dt", { children: "Oil burned" }),
            /* @__PURE__ */ e.jsx("dd", { children: Math.round(s.runStats?.torchOilUsed ?? 0) })
          ] }),
          s.chronicle && /* @__PURE__ */ e.jsxs("div", { children: [
            /* @__PURE__ */ e.jsx("dt", { children: "Lowest sanity" }),
            /* @__PURE__ */ e.jsx("dd", { children: s.chronicle.sanityLow })
          ] }),
          s.chronicle && /* @__PURE__ */ e.jsxs("div", { children: [
            /* @__PURE__ */ e.jsx("dt", { children: "Turns in the dark" }),
            /* @__PURE__ */ e.jsx("dd", { children: s.chronicle.dark })
          ] }),
          s.hero.subclass !== "none" && /* @__PURE__ */ e.jsxs("div", { children: [
            /* @__PURE__ */ e.jsx("dt", { children: "Subclass" }),
            /* @__PURE__ */ e.jsx("dd", { children: B.subclasses.find((T) => T.id === s.hero.subclass)?.name })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "tw-keepsakes", children: [
        o && /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsx(Be, { item: o, displayColor: a.getItemDisplayColor(o), size: 26 }),
          " ",
          /* @__PURE__ */ e.jsxs("span", { children: [
            "Best find",
            /* @__PURE__ */ e.jsx("b", { children: a.getDisplayName(o) })
          ] })
        ] }),
        l?.embers != null && /* @__PURE__ */ e.jsxs("span", { "data-testid": "recap-embers", children: [
          /* @__PURE__ */ e.jsx($, { name: "torch", size: 24 }),
          " ",
          /* @__PURE__ */ e.jsxs("span", { children: [
            "Embers earned",
            /* @__PURE__ */ e.jsxs("b", { children: [
              "+",
              l.embers
            ] }),
            (() => {
              const T = fa(), _ = qr(T);
              return _ ? /* @__PURE__ */ e.jsx("small", { children: T.embers >= _.cost ? `Ready at the Hearth: ${_.name}` : `${_.cost - T.embers} more for ${_.name}` }) : null;
            })()
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsxs("span", { children: [
            "Seed",
            /* @__PURE__ */ e.jsx("b", { children: s.config.seed })
          ] }),
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-sm", onClick: () => void Rn(b ? En(b) : s.config.seed).then((T) => S({ text: T ? b ? "Run code copied: it can be pasted into New run" : `Seed ${s.config.seed} copied` : "Could not copy the seed", tone: "warn" })), children: "Copy" })
        ] })
      ] }),
      (() => {
        const T = To(s);
        return !T.highlights.length && !T.epilogue && !T.awards.length ? null : /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", "data-testid": "expedition-highlights", style: { marginTop: 10 }, children: [
          T.epilogue && /* @__PURE__ */ e.jsx("p", { className: "spd-summary-cause", style: { fontStyle: "italic" }, children: T.epilogue }),
          T.awards.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-run-awards", "data-testid": "run-awards", style: { display: "flex", flexWrap: "wrap", gap: 6, margin: "6px 0" }, children: T.awards.map((_) => /* @__PURE__ */ e.jsxs("span", { className: "spd-run-award", title: _.detail, children: [
            /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: _.icon }),
            " ",
            /* @__PURE__ */ e.jsx("strong", { children: _.name }),
            " · ",
            _.detail
          ] }, _.name)) }),
          T.highlights.length > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx("h3", { children: "Expedition highlights" }),
            /* @__PURE__ */ e.jsx("ul", { className: "spd-highlight-list", style: { listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 4 }, children: T.highlights.map((_, q) => /* @__PURE__ */ e.jsxs("li", { children: [
              /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: _.icon }),
              " ",
              _.text
            ] }, q)) })
          ] })
        ] });
      })(),
      (() => {
        const T = Wr(s), _ = Gr(s), q = s.runStats?.tacticalHits, Y = s.runStats?.telegraphsEvaded ?? 0, V = s.runStats?.recentHarm ?? [];
        return !T.length && _.length < 2 && !q && !Y && !(s.status === "dead" && V.length) ? null : /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-extra", children: [
          s.status === "dead" && V.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", "data-testid": "death-recap-timeline", children: [
            /* @__PURE__ */ e.jsx("h3", { children: "Final moments" }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", style: { lineHeight: 1.5 }, children: V.map((F, z) => /* @__PURE__ */ e.jsxs("span", { children: [
              z > 0 ? " → " : "",
              "Turn ",
              F.turn,
              ": ",
              /* @__PURE__ */ e.jsx("strong", { children: F.source }),
              " (-",
              F.amount,
              ", ",
              F.hpAfter,
              " HP)"
            ] }, `${F.turn}-${z}`)) })
          ] }),
          Y > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", children: [
            /* @__PURE__ */ e.jsx("h3", { children: "Attacks avoided" }),
            /* @__PURE__ */ e.jsxs("p", { children: [
              Y,
              " marked ",
              Y === 1 ? "attack" : "attacks",
              " escaped"
            ] })
          ] }),
          q && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", children: [
            /* @__PURE__ */ e.jsx("h3", { children: "Tactical hits" }),
            /* @__PURE__ */ e.jsxs("p", { children: [
              q.flanks,
              " flanks · ",
              q.openings,
              " openings · ",
              q.counters,
              " recovery counters"
            ] })
          ] }),
          T.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", children: [
            /* @__PURE__ */ e.jsxs("h3", { children: [
              "Damage taken · ",
              s.hero.damageTaken
            ] }),
            /* @__PURE__ */ e.jsx("ul", { className: "spd-dmg-list", children: T.map((F) => /* @__PURE__ */ e.jsxs("li", { children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-name", children: F.source }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-bar", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx("span", { style: { width: `${Math.max(3, Math.round(F.share * 100))}%` } }) }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-dmg-val", children: [
                F.amount,
                " · ",
                Math.round(F.share * 100),
                "%"
              ] })
            ] }, F.source)) })
          ] }),
          _.length > 0 && /* @__PURE__ */ e.jsxs("details", { className: "spd-summary-section", open: _.length <= 6, children: [
            /* @__PURE__ */ e.jsxs("summary", { children: [
              "Floor by floor · ",
              _.length,
              " ",
              _.length === 1 ? "visit" : "visits"
            ] }),
            /* @__PURE__ */ e.jsxs("table", { className: "spd-floor-table", children: [
              /* @__PURE__ */ e.jsx("thead", { children: /* @__PURE__ */ e.jsxs("tr", { children: [
                /* @__PURE__ */ e.jsx("th", { scope: "col", children: "Floor" }),
                /* @__PURE__ */ e.jsx("th", { scope: "col", children: "Turns" }),
                /* @__PURE__ */ e.jsx("th", { scope: "col", children: "Kills" }),
                /* @__PURE__ */ e.jsx("th", { scope: "col", children: "Hurt" }),
                /* @__PURE__ */ e.jsx("th", { scope: "col", children: "Gold" })
              ] }) }),
              /* @__PURE__ */ e.jsx("tbody", { children: _.map((F, z) => /* @__PURE__ */ e.jsxs("tr", { className: F.last ? "spd-floor-last" : void 0, children: [
                /* @__PURE__ */ e.jsxs("td", { children: [
                  F.depth,
                  F.levels > 0 ? /* @__PURE__ */ e.jsxs("span", { className: "spd-floor-lv", title: "Levels gained", children: [
                    "▲",
                    F.levels
                  ] }) : null
                ] }),
                /* @__PURE__ */ e.jsx("td", { children: F.turns }),
                /* @__PURE__ */ e.jsx("td", { children: F.kills }),
                /* @__PURE__ */ e.jsx("td", { children: F.damageTaken }),
                /* @__PURE__ */ e.jsx("td", { children: F.gold > 0 ? `+${F.gold}` : "—" })
              ] }, z)) })
            ] })
          ] })
        ] });
      })(),
      !d && dl(s.config.seed) && /* @__PURE__ */ e.jsx(Ur, { engine: a, serverUrl: i }),
      s.config.endless && (() => {
        const T = Yr().slice(0, 5);
        return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 10 }, children: [
          /* @__PURE__ */ e.jsxs("strong", { style: { fontSize: "var(--spd-fs-lg)" }, children: [
            "Endless Depths: best on seed ",
            s.config.seed
          ] }),
          /* @__PURE__ */ e.jsx("ol", { className: "spd-endless-board", children: Kr(s.config.seed).map((_, q) => /* @__PURE__ */ e.jsxs("li", { children: [
            "Floor ",
            _.depth,
            " · ",
            _.score.toLocaleString(),
            " pts · ",
            se[_.heroClass]?.name ?? _.heroClass,
            " · ",
            _.date
          ] }, q)) }),
          T.length > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx("strong", { style: { display: "block", marginTop: 8 }, children: "Abyssal Hall of Fame (Global)" }),
            /* @__PURE__ */ e.jsx("ol", { className: "spd-endless-board", "data-testid": "endless-hall-of-fame", children: T.map((_, q) => /* @__PURE__ */ e.jsxs("li", { children: [
              "Floor ",
              _.depth,
              " · ",
              _.score.toLocaleString(),
              " pts · ",
              se[_.heroClass]?.name ?? _.heroClass,
              " (",
              _.mode,
              ") · ",
              _.date
            ] }, `${_.seed}-${q}`)) })
          ] })
        ] });
      })(),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row spd-summary-links", children: [
        U && D && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", "data-testid": "practise-guardian", title: "A fixed kit, and nothing counts toward your record.", onClick: () => D(U.stage), children: [
          "Practise against ",
          da(U)
        ] }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => j(), children: [
          /* @__PURE__ */ e.jsx($, { name: "journal", size: 16 }),
          " Journal"
        ] }),
        w && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            onClick: () => {
              w();
            },
            children: "Room results"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row spd-summary-actions", children: [
      !d && a.canContinueEndless() && /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          title: "Keep going below the final boss: scaling floors with no end, ranked per seed",
          onClick: m,
          children: "Continue into the Endless Depths"
        }
      ),
      !d && a.canContinueEndlessRush() && p && /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          title: "Continue into remixed Stage 6+ Abyssal guardian trials",
          onClick: p,
          children: "Continue into Endless Boss Rush"
        }
      ),
      d && Vr(d) && h && /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          title: "Carry the party below Floor 25 or Stage 5 into Endless trials",
          onClick: h,
          children: "Continue Party into Endless"
        }
      ),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", ref: nc, "data-testid": "play-again", onClick: g, children: [
        /* @__PURE__ */ e.jsx($, { name: "sword", size: 16 }),
        " Play Again (",
        B.name,
        ")"
      ] }),
      r && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", "data-testid": "end-aside", onClick: r.onBack, children: [
        "Back to ",
        r.what
      ] }),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn",
          title: R ?? "The same dungeon, omens and origin again. A chosen seed earns no embers or Ascension.",
          onClick: y,
          children: "Replay this seed"
        }
      ),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => N(), children: "New run…" })
    ] })
  ] }) });
}, $s = [
  { id: "longsword", name: "Iron Longsword", minDmg: 6, maxDmg: 10, critBonus: 1.5 },
  { id: "daggers", name: "Twin Daggers", minDmg: 4, maxDmg: 7, critBonus: 2 },
  { id: "warhammer", name: "War Hammer", minDmg: 8, maxDmg: 13, critBonus: 1.4, armorPierce: 3 },
  { id: "spear", name: "Runed Spear", minDmg: 5, maxDmg: 11, critBonus: 1.6, armorPierce: 1 }
], tc = {
  straw: { kind: "straw", name: "Straw Target Dummy", maxHp: 60, dr: 0, statuses: [] },
  armored: { kind: "armored", name: "Ironclad Dummy", maxHp: 90, dr: 4, statuses: [] },
  wet: { kind: "wet", name: "Soaked Dummy", maxHp: 60, dr: 1, statuses: ["wet"] },
  oiled: { kind: "oiled", name: "Oiled Dummy", maxHp: 60, dr: 0, statuses: ["oiled"] }
};
function ya(s) {
  const a = tc[s];
  return {
    ...a,
    hp: a.maxHp,
    statuses: [...a.statuses]
  };
}
function Nl(s) {
  const a = s?.weaponId && $s.some((o) => o.id === s.weaponId) ? s.weaponId : $s[0].id, l = ya(s?.dummyKind ?? "straw");
  return {
    heroClass: s?.heroClass ?? "warrior",
    weaponId: a,
    turn: 0,
    totalDamage: 0,
    hits: 0,
    combosTriggered: [],
    dummy: l,
    log: [`Entered Sanctuary Training Courtyard (${l.name}).`]
  };
}
function Ot(s, a) {
  const l = a.weaponId && $s.some((t) => t.id === a.weaponId) ? a.weaponId : s.weaponId, o = a.dummyKind ? ya(a.dummyKind) : s.dummy;
  return {
    ...s,
    weaponId: l,
    dummy: o,
    log: [
      ...s.log.slice(-11),
      `Equipped ${$s.find((t) => t.id === l)?.name ?? l}; target: ${o.name}.`
    ]
  };
}
function lc(s) {
  return Nl({
    heroClass: s.heroClass,
    weaponId: s.weaponId,
    dummyKind: s.dummy.kind
  });
}
function ic(s, a) {
  const l = $s.find((y) => y.id === s.weaponId) ?? $s[0], o = new Set(s.dummy.statuses);
  let t = 0, d = null, i = s.dummy.dr;
  a === "melee" ? (t = Math.round((l.minDmg + l.maxDmg) / 2), o.has("frozen") && (t = Math.round(t * 1.35), d = "Shatter", o.delete("frozen")), i = Math.max(0, i - (l.armorPierce ?? 0))) : a === "fire" ? (t = 9, i = 0, o.has("oiled") ? (t = Math.round(t * 1.8), d = "Flash Ignition", o.delete("oiled"), o.add("burning")) : o.has("wet") ? (t = Math.max(2, Math.round(t * 0.6)), d = "Steam Extinguish", o.delete("wet")) : o.add("burning")) : a === "frost" ? (t = 8, i = 0, o.has("wet") ? (t = Math.round(t * 1.25), d = "Deep Freeze", o.delete("wet"), o.add("frozen")) : o.has("burning") ? (t = Math.round(t * 1.4), d = "Thermal Shock", o.delete("burning")) : o.add("chilled")) : a === "lightning" ? (t = 8, i = 0, o.has("wet") && (t = Math.round(t * 1.5), d = "Shock Chain"), o.add("shocked")) : a === "poison" && (t = 6, i = 0, o.add("poisoned"));
  const r = Math.max(1, t - i);
  let m = s.dummy.hp - r;
  const p = d ? `Turn ${s.turn + 1}: ${a.toUpperCase()} triggers ${d} for ${r} dmg!` : `Turn ${s.turn + 1}: ${a.toUpperCase()} deals ${r} dmg.`;
  let h = "";
  if (m <= 0) {
    const y = ya(s.dummy.kind);
    m = y.maxHp, o.clear(), y.statuses.forEach((D) => o.add(D)), h = " Dummy shattered and reset.";
  }
  const g = d && !s.combosTriggered.includes(d) ? [...s.combosTriggered, d] : s.combosTriggered;
  return {
    damage: r,
    combo: d,
    state: {
      ...s,
      turn: s.turn + 1,
      totalDamage: s.totalDamage + r,
      hits: s.hits + 1,
      combosTriggered: g,
      dummy: {
        ...s.dummy,
        hp: m,
        statuses: [...o]
      },
      log: [...s.log.slice(-11), `${p}${h}`]
    }
  };
}
const rc = ({ mode: s }) => {
  const a = Object.values(Zr[s]), l = cl.find((o) => o.id === s)?.label ?? "Off";
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "cvd-palette-preview", "aria-label": `Palette preview for ${l}`, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
      "Status colours (",
      l,
      ")"
    ] }),
    /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }, children: a.map((o) => /* @__PURE__ */ e.jsxs("span", { className: "spd-cvd-chip", style: { color: o.color, background: o.bg, borderColor: o.color }, children: [
      /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: o.shape }),
      " ",
      o.label
    ] }, o.label)) })
  ] });
}, oc = ({ setup: s }) => {
  const [a, l] = k.useState(null), o = Dn(s);
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "seed-share-panel", children: [
    /* @__PURE__ */ e.jsx("strong", { children: "Share this run" }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
      "Seed ",
      s.seed,
      " · ",
      pa(s)
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginTop: 6 }, children: /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", "data-testid": "copy-run-code", onClick: () => void Rn(En(s)).then((t) => l(t ? "Copied. It can be pasted into New run." : "Could not copy.")), children: "Copy run code" }) }),
    o && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: o }),
    a && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", role: "status", style: { marginTop: 4 }, children: a })
  ] });
}, dc = ({ heroClass: s, onClose: a }) => {
  const [l, o] = k.useState(() => Nl({ heroClass: s })), t = Math.max(0, Math.min(100, Math.round(l.dummy.hp / l.dummy.maxHp * 100))), d = (i) => {
    o((r) => ic(r, i).state);
  };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: a, children: /* @__PURE__ */ e.jsxs("section", { className: "spd-modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "spd-sandbox-title", onClick: (i) => i.stopPropagation(), "data-testid": "hearth-sandbox-modal", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsx("h3", { id: "spd-sandbox-title", children: "Sanctuary Training Courtyard" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: a, children: "Close" })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Test weapons, spells, and elemental combos safely before descending." }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 8 }, children: [
      /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
        /* @__PURE__ */ e.jsx("strong", { children: l.dummy.name }),
        /* @__PURE__ */ e.jsxs("span", { children: [
          l.dummy.hp,
          "/",
          l.dummy.maxHp,
          " HP (DR ",
          l.dummy.dr,
          ")"
        ] })
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-sandbox-bar", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx("div", { className: "spd-sandbox-bar-fill", style: { width: `${t}%` } }) }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", style: { marginTop: 4 }, children: [
        "Statuses: ",
        l.dummy.statuses.length ? l.dummy.statuses.join(", ") : "None",
        " · Total Damage: ",
        l.totalDamage,
        " (",
        l.hits,
        " hits)"
      ] }),
      l.combosTriggered.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Combos discovered: ",
        l.combosTriggered.join(", ")
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", style: { marginTop: 8 }, children: "Target Dummy" }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: ["straw", "armored", "wet", "oiled"].map((i) => /* @__PURE__ */ e.jsx(
      "button",
      {
        className: `spd-btn ${l.dummy.kind === i ? "spd-btn-accent" : ""}`,
        "aria-pressed": l.dummy.kind === i,
        onClick: () => o((r) => Ot(r, { dummyKind: i })),
        children: i[0].toUpperCase() + i.slice(1)
      },
      i
    )) }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", style: { marginTop: 8 }, children: "Weapon" }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: $s.map((i) => /* @__PURE__ */ e.jsx(
      "button",
      {
        className: `spd-btn ${l.weaponId === i.id ? "spd-btn-accent" : ""}`,
        "aria-pressed": l.weaponId === i.id,
        onClick: () => o((r) => Ot(r, { weaponId: i.id })),
        children: i.name
      },
      i.id
    )) }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", style: { marginTop: 8 }, children: "Strike / Cast" }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: [
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", onClick: () => d("melee"), children: "Melee" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => d("fire"), children: "Firebolt" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => d("frost"), children: "Frost" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => d("lightning"), children: "Lightning" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => d("poison"), children: "Venom" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => o((i) => lc(i)), children: "↺ Reset" })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-inspect-box", style: { marginTop: 8 }, "aria-live": "polite", children: l.log.slice(-5).map((i, r) => /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: i }, r)) })
  ] }) });
}, cc = ({ bundle: s, onClose: a }) => {
  const [l, o] = k.useState(s), [t, d] = k.useState(Math.max(0, s.frames.length - 1)), [i, r] = k.useState(!1), [m, p] = k.useState(0), [h, g] = k.useState(""), [y, D] = k.useState(null), N = l.frames, j = N[t] ?? N[0];
  k.useEffect(() => {
    if (!i) return;
    const B = window.setInterval(() => {
      d((L) => L >= N.length - 1 ? (r(!1), L) : L + 1);
    }, 450);
    return () => window.clearInterval(B);
  }, [i, N.length]);
  const w = 11, S = 5;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: a, children: /* @__PURE__ */ e.jsxs("section", { className: "spd-modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "spd-replay-title", onClick: (B) => B.stopPropagation(), "data-testid": "replay-viewer-modal", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsx("h3", { id: "spd-replay-title", children: "Turn-by-Turn Replay Viewer" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: a, children: "Close" })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
      "Seed ",
      l.seed,
      " · ",
      l.heroClass,
      " · Outcome: ",
      l.outcome,
      " · Camera: ",
      m,
      "°"
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginTop: 6 }, children: [
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => d((B) => ft(B, -1, N.length)), children: "◀ Step" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", onClick: () => r((B) => !B), children: i ? "⏸ Pause" : "▶ Play" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => d((B) => ft(B, 1, N.length)), children: "Step ▶" }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => p((B) => (B + 90) % 360), children: [
        "↻ Rotate Camera (",
        m,
        "°)"
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("label", { style: { display: "block", marginTop: 6 }, children: [
      "Turn ",
      j?.turn ?? 0,
      " · Floor ",
      j?.depth ?? 1,
      " · HP ",
      j?.heroHp ?? 0,
      "/",
      j?.heroMaxHp ?? 0,
      " (Frame ",
      t + 1,
      "/",
      N.length,
      ")",
      /* @__PURE__ */ e.jsx(
        "input",
        {
          type: "range",
          min: 0,
          max: Math.max(0, N.length - 1),
          value: t,
          onChange: (B) => d(Number(B.target.value)),
          style: { width: "100%" }
        }
      )
    ] }),
    j && /* @__PURE__ */ e.jsx("div", { className: "spd-replay-grid", role: "img", "aria-label": `Replay frame at turn ${j.turn}, camera ${m} degrees`, children: Array.from({ length: w * w }, (B, L) => {
      const b = L % w - S, R = Math.floor(L / w) - S, U = b === 0 && R === 0, T = j.enemies.find((_) => {
        const q = Qr(_.x, _.y, j.heroX, j.heroY, m);
        return q.x === b && q.y === R;
      });
      return /* @__PURE__ */ e.jsx(
        "span",
        {
          className: `spd-replay-cell ${U ? "is-hero" : T ? "is-enemy" : ""}`,
          title: U ? "Hero" : T ? `${T.name} (${T.hp}/${T.maxHp})` : void 0,
          children: U ? "@" : T ? T.name[0]?.toUpperCase() ?? "E" : "·"
        },
        L
      );
    }) }),
    j?.event && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", style: { marginTop: 4 }, children: [
      "Event: ",
      j.event
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginTop: 8 }, children: /* @__PURE__ */ e.jsx(
      "button",
      {
        className: "spd-btn",
        onClick: () => void Rn(Jr(l)).then((B) => D(B ? "Replay JSON copied!" : "Copy failed")),
        children: "Export replay"
      }
    ) }),
    /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", gap: 6, marginTop: 6 }, children: [
      /* @__PURE__ */ e.jsx(
        "input",
        {
          type: "text",
          "aria-label": "Import replay JSON",
          placeholder: "Paste exported replay JSON...",
          value: h,
          onChange: (B) => g(B.target.value),
          style: { flex: 1 }
        }
      ),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn",
          onClick: () => {
            const B = Xr(h);
            if (!B) {
              D("Invalid replay JSON");
              return;
            }
            o(B), d(0), g(""), D(`Loaded replay (${B.frames.length} frames)`);
          },
          children: "Import"
        }
      )
    ] }),
    y && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", role: "status", style: { marginTop: 4 }, children: y })
  ] }) });
}, wl = 1, Cl = 12 * 1024 * 1024, In = [
  "spd_achievements",
  "spd_archive_v1",
  "spd_class_wins",
  "spd_codex",
  "spd_ctx_tips_seen",
  "spd_expedition_journal_v1",
  "spd_hearth_v1",
  "spd_inv_view_v1",
  "spd_journal",
  "spd_lifetime",
  "spd_lore_pages",
  "spd_prefs",
  "spd_profile_v1",
  "spd_seed_bookmarks",
  "spd_tips_seen",
  "spd_unlocked_ascension"
];
function Lt(s) {
  if (!s || no(s) || ao(s) || s.status !== "playing") return !1;
  const a = s.floors;
  return !!(a && typeof a == "object" && Object.keys(a).length > 0 && a[s.currentDepth]);
}
async function hc(s, a) {
  const l = {};
  for (const i of In) {
    const r = kn.getItem(i);
    r !== null && (l[i] = r);
  }
  const o = await yt(s), t = await yt(hl(s)), d = {
    app: "torchworn",
    v: wl,
    build: a,
    made: (/* @__PURE__ */ new Date()).toISOString(),
    keys: l,
    ...Lt(o) ? { run: o } : {},
    ...Lt(t) ? { aside: t } : {}
  };
  return JSON.stringify(d);
}
const sa = "This is not a Torchworn progress file.", yn = "This file is damaged. Nothing was changed.";
function pc(s) {
  if (s.length > Cl) return { ok: !1, why: sa };
  let a;
  try {
    a = JSON.parse(s);
  } catch {
    return { ok: !1, why: sa };
  }
  if (!a || typeof a != "object" || a.app !== "torchworn" || typeof a.v != "number") return { ok: !1, why: sa };
  if (a.v > wl) return { ok: !1, why: "This file is from a newer version of the game. Update first, then try again." };
  if (!a.keys || typeof a.keys != "object" || Array.isArray(a.keys)) return { ok: !1, why: yn };
  const l = new Set(In);
  for (const [d, i] of Object.entries(a.keys)) {
    if (!l.has(d) || typeof i != "string") return { ok: !1, why: yn };
    try {
      JSON.parse(i);
    } catch {
      return { ok: !1, why: yn };
    }
  }
  let o = 0;
  for (const d of ["aside", "run"]) {
    if (a[d] === void 0) continue;
    if (Number(a[d]?.version ?? 0) > eo) return { ok: !1, why: "The run in this file is from a newer version of the game. Update first, then try again." };
    try {
      const r = so.fromState(structuredClone(a[d]));
      if (r.state.status !== "playing" || !r.getFloor()?.tiles?.length || !(r.state.hero.hp > 0)) throw new Error("not a run in progress");
      d === "run" && (o = Js(r.state));
    } catch {
      return { ok: !1, why: yn };
    }
  }
  const t = typeof a.made == "string" && !Number.isNaN(Date.parse(a.made)) ? ` from ${new Date(a.made).toLocaleDateString()}` : "";
  return { ok: !0, file: a, what: `Progress${t}${o ? `, with a run on floor ${o}` : ", with no run under way"}${a.aside ? " and one set aside" : ""}` };
}
async function mc(s, a) {
  const l = new Map(In.map((t) => [t, kn.getItem(t)])), o = (t) => to(() => {
    for (const d of In) {
      const i = t(d);
      i == null ? kn.removeItem(d) : kn.setItem(d, i);
    }
  });
  return a.aside && !await vt(hl(s), a.aside) || a.run && !await vt(s, a.run) ? !1 : o((t) => a.keys[t]) ? !0 : (o((t) => l.get(t)), !1);
}
function uc({ port: s }) {
  const a = k.useRef(null), [l, o] = k.useState(""), [t, d] = k.useState(null), i = async () => {
    try {
      await s.beforeExport();
      const p = URL.createObjectURL(new Blob([await hc(s.slotKey, Xs)], { type: "application/json" })), h = document.createElement("a");
      h.href = p, h.download = `torchworn-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`, h.click(), window.setTimeout(() => URL.revokeObjectURL(p), 1e4), o("Saved to a file. Keep it somewhere other than this device.");
    } catch {
      o("The file could not be made.");
    }
  }, r = async (p) => {
    if (!p) return;
    if (d(null), p.size > Cl) {
      o("This is not a Torchworn progress file.");
      return;
    }
    const h = pc(await p.text());
    h.ok ? (o(""), d(h)) : o(h.why);
  }, m = async () => {
    t && (s.beforeImport(), await mc(s.slotKey, t.file) ? s.onImported() : (s.onRefused(), d(null), o("There is not enough room on this device. Nothing was changed.")));
  };
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Your run, journal, unlocks and settings live only in this browser. A file moves them to another device. Scores stay behind." }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-set-options", children: [
      /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", "data-testid": "progress-save", onClick: () => void i(), children: "Save to a file" }),
      /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", "data-testid": "progress-load", onClick: () => a.current?.click(), children: "Bring back from a file" }),
      /* @__PURE__ */ e.jsx("input", { ref: a, type: "file", accept: "application/json,.json", hidden: !0, "data-testid": "progress-input", onChange: (p) => {
        r(p.target.files?.[0]), p.target.value = "";
      } })
    ] }),
    t && /* @__PURE__ */ e.jsxs("div", { className: "tw-progress-ask", role: "group", "aria-label": "Replace your progress?", "data-testid": "progress-ask", children: [
      /* @__PURE__ */ e.jsx("strong", { children: t.what }),
      /* @__PURE__ */ e.jsxs("span", { children: [
        "It replaces the journal, unlocks and settings here",
        t.file.run ? ", and the run under way" : "",
        ". Save what you have to a file first if you may want it."
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-set-options", children: [
        /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", onClick: () => d(null), children: "Keep what is here" }),
        /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn spd-btn-ghost-danger", "data-testid": "progress-replace", onClick: () => void m(), children: "Replace it" })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", role: "status", children: l })
  ] });
}
const xc = `Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`, gc = [
  ["three.js", "Copyright © 2010-2025 three.js authors"],
  ["React, React DOM and Scheduler", "Copyright (c) Meta Platforms, Inc. and affiliates."],
  ["Socket.IO client, Engine.IO client and their parsers", "Copyright (c) 2014-present Guillermo Rauch and Socket.IO contributors"],
  ["component-emitter", "Copyright (c) 2014 Component contributors <dev@component.io>"]
], jc = "/games/torchworn-LICENSE.txt", bc = "https://github.com/swena56/game-night/tree/main/torchworn", fc = () => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
  /* @__PURE__ */ e.jsxs("details", { className: "spd-about", "data-testid": "about-privacy", children: [
    /* @__PURE__ */ e.jsx("summary", { children: "What leaves this device" }),
    /* @__PURE__ */ e.jsxs("ul", { children: [
      /* @__PURE__ */ e.jsx("li", { children: "Your saved runs, settings, journal and play notes are kept in this browser." }),
      /* @__PURE__ */ e.jsx("li", { children: "The daily and weekly boards get a run only when you press the button to send it: the name you type, the hero and dungeon, your moves and the score. Everyone can see the name and score." }),
      /* @__PURE__ */ e.jsx("li", { children: "Played from Game Night, even alone, the room gets your hero, floor, health, gold, kills, score and result as you go. In a party the server also gets your name, every move and what you write, and keeps the game so people can come back to it. When a party's run ends, the server notes how long people waited for one another and why, and it counts how many games of each mode were started: no names, rooms or moves." }),
      /* @__PURE__ */ e.jsx("li", { children: "On a Game Night server at home, the game also sends that server notes on faults, memory and graphics." }),
      /* @__PURE__ */ e.jsx("li", { children: "Torchworn has no adverts and no trackers. Game Night keeps its own record of games played." })
    ] })
  ] }),
  /* @__PURE__ */ e.jsxs("details", { className: "spd-about", "data-testid": "about-credits", children: [
    /* @__PURE__ */ e.jsx("summary", { children: "Credits and licences" }),
    /* @__PURE__ */ e.jsx("p", { children: "Torchworn is its own program, inspired by Shattered Pixel Dungeon by Evan Debenham, which grew from Pixel Dungeon by Oleg Dolya. Its weapon damage and strength rules and some item names follow Shattered Pixel Dungeon's. It isn't connected with either." }),
    /* @__PURE__ */ e.jsxs("p", { children: [
      "Copyright © 2026 the Torchworn authors. Torchworn is free software under the GNU General Public License, version 3: you may share and change it under the same terms. It comes with no warranty. ",
      /* @__PURE__ */ e.jsx("a", { href: jc, target: "_blank", rel: "noopener noreferrer", children: "Read the licence" }),
      " or ",
      /* @__PURE__ */ e.jsx("a", { href: bc, target: "_blank", rel: "noopener noreferrer", children: "get the source code" }),
      "."
    ] }),
    /* @__PURE__ */ e.jsx("p", { children: "Lettering: Alegreya SC (Copyright 2011 The Alegreya Project Authors) and Barlow Semi Condensed (Copyright 2017 The Barlow Project Authors), under the SIL Open Font License 1.1. The licence comes with the fonts and is at openfontlicense.org." }),
    /* @__PURE__ */ e.jsx("p", { children: "Built with these, under the MIT License:" }),
    /* @__PURE__ */ e.jsx("ul", { children: gc.map(([s, a]) => /* @__PURE__ */ e.jsxs("li", { children: [
      /* @__PURE__ */ e.jsx("strong", { children: s }),
      /* @__PURE__ */ e.jsx("br", {}),
      a
    ] }, s)) }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-about-legal", children: xc })
  ] })
] }), yc = [
  ["display", "Display"],
  ["sound", "Sound"],
  ["gameplay", "Gameplay"],
  ["controls", "Controls"],
  ["access", "Accessibility"]
];
let Mt = "display";
const vc = [
  { key: "resolutionScale", label: "Render resolution", options: [["0.5", "50%"], ["0.75", "75%"], ["1", "100%"]] },
  { key: "pixelRatio", label: "Pixel ratio limit", options: [["1", "1×"], ["1.5", "1.5×"], ["2", "2×"]] },
  { key: "ambientOcclusion", label: "Wall contact shading", options: [["false", "Off"], ["true", "On"]] },
  { key: "reflections", label: "Water and metal reflections", options: [["false", "Off"], ["true", "On"]] },
  { key: "modelDetail", label: "Model detail", options: [["adaptive", "Adaptive"], ["full", "Full"]] },
  { key: "shadowSize", label: "Shadows", options: [["0", "Off"], ["512", "512"], ["1024", "1024"], ["2048", "2048"]] },
  { key: "textureDetail", label: "Floor surface detail", options: [["shared", "Shared"], ["detailed", "Detailed"]] },
  { key: "particleQuality", label: "Particle density", options: [["low", "Low"], ["medium", "Medium"], ["high", "High"], ["ultra", "Ultra"]] },
  { key: "torchBudget", label: "Wall torch lights", options: [["0", "0"], ["2", "2"], ["4", "4"], ["6", "6"], ["8", "8"]] },
  { key: "postProcessing", label: "Bloom", options: [["false", "Off"], ["true", "On"]] },
  { key: "postSamples", label: "Post-processing antialiasing", options: [["0", "Off"], ["2", "2× MSAA"], ["4", "4× MSAA"]] },
  { key: "atmosphere", label: "Mist and ambient particles", options: [["false", "Off"], ["true", "On"]] }
], kc = ({ prefs: s, onChange: a, onClose: l, hudLayout: o, onHudLayoutChange: t, initialTab: d, progress: i, aidsNote: r }) => {
  const [m, p] = k.useState(d ?? Mt), [h, g] = k.useState(!1), y = k.useRef(null), D = (S, B) => a({ ...s, [S]: B }), N = (S) => {
    Mt = S, p(S), g(!1), y.current && (y.current.scrollTop = 0);
  }, j = () => {
    if (!h) return g(!0);
    g(!1), Ms.clear(), a({ ...ho(), heroTint: s.heroTint }), t({ ...po });
  }, w = { prefs: s, onChange: a, set: D, hudLayout: o, onHudLayoutChange: t, progress: i, aidsNote: r };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-settings", "aria-labelledby": "spd-settings-heading", "data-testid": "settings", onClick: (S) => S.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { id: "spd-settings-heading", children: [
        /* @__PURE__ */ e.jsx($, { name: "settings", size: 20 }),
        " Settings"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx($, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-tabs spd-set-tabs", role: "group", "aria-label": "Settings section", children: yc.map(([S, B]) => /* @__PURE__ */ e.jsx("button", { type: "button", className: `tw-tab ${m === S ? "active" : ""}`, "aria-pressed": m === S, "data-testid": `settings-tab-${S}`, onClick: () => N(S), children: B }, S)) }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-set-body", ref: y, children: [
      m === "display" && /* @__PURE__ */ e.jsx(Nc, { ...w }),
      m === "sound" && /* @__PURE__ */ e.jsx(wc, { ...w }),
      m === "gameplay" && /* @__PURE__ */ e.jsx(Cc, { ...w }),
      m === "controls" && /* @__PURE__ */ e.jsx(Sc, { ...w }),
      m === "access" && /* @__PURE__ */ e.jsx($c, { ...w }),
      /* @__PURE__ */ e.jsx(fc, {}),
      /* @__PURE__ */ e.jsx("div", { className: "spd-set-foot", children: /* @__PURE__ */ e.jsx("button", { type: "button", className: `spd-btn ${h ? "spd-btn-danger" : ""}`, onClick: j, "data-testid": "settings-reset", children: h ? "Tap again to reset every tab" : "Reset all settings" }) })
    ] })
  ] }) });
}, Nc = ({ prefs: s, onChange: a, set: l, hudLayout: o, onHudLayoutChange: t }) => {
  const d = s.gfxAuto !== !1, i = Ct(s.graphicsOverrides), r = (h, g) => {
    const y = { ...i };
    g === "auto" ? delete y[h] : g === "true" || g === "false" ? y[h] = g === "true" : h === "particleQuality" || h === "textureDetail" || h === "modelDetail" ? y[h] = g : y[h] = Number(g), a({ ...s, gfxAuto: !1, graphicsOverrides: Ct(y) });
  }, [m, p] = k.useState(() => typeof document < "u" && !!document.fullscreenElement);
  return k.useEffect(() => {
    const h = () => p(!!document.fullscreenElement);
    return document.addEventListener("fullscreenchange", h), () => document.removeEventListener("fullscreenchange", h);
  }, []), /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(qe, { title: "Graphics", children: [
      /* @__PURE__ */ e.jsx(
        rs,
        {
          label: "Quality",
          testId: "gfx",
          value: d ? "auto" : s.gfxQuality,
          options: [["auto", "Auto"], ["low", "Low"], ["medium", "Medium"], ["high", "High"], ["ultra", "Ultra"]],
          onChange: (h) => {
            a(h === "auto" ? { ...s, gfxAuto: !0, gfxQuality: s.gfxQuality === "ultra" ? "high" : s.gfxQuality, graphicsOverrides: {} } : { ...s, gfxAuto: !1, gfxQuality: h, graphicsOverrides: {} });
          }
        }
      ),
      d && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", "data-testid": "gfx-auto-note", children: [
        "Now ",
        s.gfxQuality[0].toUpperCase() + s.gfxQuality.slice(1),
        s.gfxSharp && s.sharperPhone !== !1 ? " with a sharper picture" : "",
        ". Auto steps down when play stutters and back up once it runs smoothly."
      ] }),
      d && lo() && /* @__PURE__ */ e.jsx(
        Z,
        {
          label: "Sharper picture when there is room",
          hint: "Auto draws finer while play stays smooth. Turn it off if the phone gets warm or the view resets",
          checked: s.sharperPhone !== !1,
          onChange: (h) => a({ ...s, sharperPhone: h, gfxSharp: !1 }),
          testId: "pref-sharper"
        }
      ),
      /* @__PURE__ */ e.jsx(
        rs,
        {
          label: "Frame rate",
          testId: "frame-rate",
          value: s.frameRate ?? "auto",
          options: [["auto", "Automatic"], ["fast", "As fast as possible"]],
          onChange: (h) => l("frameRate", h)
        }
      ),
      /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Automatic keeps an even pace when your screen's full rate is out of reach." }),
      /* @__PURE__ */ e.jsxs("details", { className: "spd-set-more", children: [
        /* @__PURE__ */ e.jsx("summary", { children: "Advanced graphics" }),
        /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Changing one of these turns Auto off. Picking a quality above clears them." }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-graphics-grid", children: vc.map(({ key: h, label: g, options: y }) => /* @__PURE__ */ e.jsxs("label", { children: [
          /* @__PURE__ */ e.jsx("span", { children: g }),
          /* @__PURE__ */ e.jsxs("select", { value: String(i[h] ?? "auto"), onChange: (D) => r(h, D.target.value), children: [
            /* @__PURE__ */ e.jsx("option", { value: "auto", children: "Preset" }),
            y.map(([D, N]) => /* @__PURE__ */ e.jsx("option", { value: D, children: N }, D))
          ] })
        ] }, h)) }),
        /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Post-processing antialiasing needs bloom on. Your device may cap some of these." }),
        /* @__PURE__ */ e.jsx(Z, { label: "Performance panel", hint: "Frame time, draw calls and triangles", checked: !!s.showPerf, onChange: (h) => l("showPerf", h) })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs(qe, { title: "View", children: [
      /* @__PURE__ */ e.jsx(rs, { label: "Camera", value: s.cameraMode ?? "classic", options: [["classic", "Classic"], ["topdown", "Top-down"], ["close", "Close-up"]], onChange: (h) => l("cameraMode", h) }),
      /* @__PURE__ */ e.jsx(bs, { label: "Brightness", min: 0.7, max: 1.4, value: s.brightness ?? 1, onChange: (h) => l("brightness", h) }),
      /* @__PURE__ */ e.jsx(Z, { label: "Region colours", hint: "Each region has its own tint, and the view greys at low health", checked: s.colorGrade !== !1, onChange: (h) => l("colorGrade", h) }),
      /* @__PURE__ */ e.jsx(
        bs,
        {
          label: "Combat particles",
          hint: "0% turns them off",
          step: 0.1,
          value: s.combatParticles === !1 ? 0 : s.combatParticleIntensity ?? 1,
          onChange: (h) => a({ ...s, combatParticles: h > 0, combatParticleIntensity: h })
        }
      ),
      typeof document < "u" && document.fullscreenEnabled && /* @__PURE__ */ e.jsx(
        Z,
        {
          label: "Full screen",
          checked: m,
          onChange: (h) => {
            (h ? document.documentElement.requestFullscreen() : document.exitFullscreen()).catch(() => {
            });
          }
        }
      )
    ] }),
    /* @__PURE__ */ e.jsxs(qe, { title: "Interface", children: [
      /* @__PURE__ */ e.jsx(rs, { label: "Interface size", value: s.uiScale, options: [[90, "90%"], [100, "100%"], [115, "115%"], [130, "130%"]], onChange: (h) => l("uiScale", h) }),
      /* @__PURE__ */ e.jsx(Z, { label: "Larger text", hint: "Game log and item names", checked: s.largeText, onChange: (h) => l("largeText", h) }),
      /* @__PURE__ */ e.jsx(Z, { label: "Compact action bar", checked: o.actionBarMode === "compact", onChange: (h) => t({ ...o, actionBarMode: h ? "compact" : "standard" }) }),
      /* @__PURE__ */ e.jsx(Z, { label: "Corner map", hint: "On small screens the map button opens it", checked: !o.mapHidden, onChange: (h) => t({ ...o, mapHidden: !h }) }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-set-row is-choice", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "spd-set-label", children: [
          "Action bar buttons",
          /* @__PURE__ */ e.jsx("small", { children: "Anything left out stays in the Menu" })
        ] }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-set-options", role: "group", "aria-label": "Action bar buttons", children: io.map((h) => {
          const g = !o.dockHidden.includes(h);
          return /* @__PURE__ */ e.jsx("button", { type: "button", className: `spd-btn ${g ? "spd-btn-accent" : ""}`, "aria-pressed": g, "data-testid": `dock-${h}`, onClick: () => t({ ...o, dockHidden: g ? [...o.dockHidden, h] : o.dockHidden.filter((y) => y !== h) }), children: ro[h] }, h);
        }) })
      ] }),
      /* @__PURE__ */ e.jsx(rs, { label: "Controls held sideways", hint: "Which thumb gets the action bar on a phone turned on its side", value: o.dockSide, options: [["left", "Left"], ["right", "Right"]], onChange: (h) => t({ ...o, dockSide: h }) }),
      /* @__PURE__ */ e.jsx(Z, { label: "Collapse the game log", checked: o.logCollapsed, onChange: (h) => t({ ...o, logCollapsed: h }) }),
      ba() && /* @__PURE__ */ e.jsx(Z, { label: "Show total floors", hint: "Floor 3/25 instead of Floor 3", checked: !!s.showConventionalDepth, onChange: (h) => l("showConventionalDepth", h) })
    ] })
  ] });
}, wc = ({ prefs: s, set: a }) => /* @__PURE__ */ e.jsxs(qe, { title: "Volume", children: [
  /* @__PURE__ */ e.jsx(bs, { label: "Master", value: s.masterVolume ?? 1, onChange: (l) => a("masterVolume", l) }),
  /* @__PURE__ */ e.jsx(bs, { label: "Effects", value: s.sfxVolume, onChange: (l) => a("sfxVolume", l) }),
  /* @__PURE__ */ e.jsx(bs, { label: "Music", value: s.musicVolume, onChange: (l) => a("musicVolume", l) }),
  /* @__PURE__ */ e.jsx(bs, { label: "Ambience", value: s.ambienceVolume, onChange: (l) => a("ambienceVolume", l) }),
  /* @__PURE__ */ e.jsx(bs, { label: "Interface", value: s.uiVolume, onChange: (l) => a("uiVolume", l) }),
  /* @__PURE__ */ e.jsx(bs, { label: "Unsettling sounds", hint: "Whispers, steps and breathing at low sanity", value: s.unsettlingVolume ?? 0.7, onChange: (l) => a("unsettlingVolume", l), testId: "pref-unsettling" })
] }), Cc = ({ prefs: s, set: a, progress: l }) => {
  const [o, t] = k.useState(!1), [d, i] = k.useState(""), r = !!s.playNotes && Ms.any(), m = r ? ca(Ms.read(), Xs) : "", p = () => {
    const g = () => {
      t(!0), i("This browser blocks copying. Select the text instead.");
    }, y = navigator.clipboard?.writeText(m);
    y ? y.then(() => i("Copied. Paste it wherever you like."), g) : g();
  }, h = () => {
    i("Sending…"), kl({ text: ec(Ms.read(), Xs), name: vl(), context: {} }).then(() => i("Sent to whoever runs this Game Night. Thank you!"), (g) => i(g.message));
  };
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(qe, { title: "Play", children: [
      /* @__PURE__ */ e.jsx(rs, { label: "Animation speed", value: s.animMode, options: [["normal", "Normal"], ["fast", "Fast"], ["instant", "Instant"]], onChange: (g) => a("animMode", g) }),
      /* @__PURE__ */ e.jsx(Z, { label: "Enemy intent markers", hint: "Show what each foe will do next", checked: s.intentPips !== !1, onChange: (g) => a("intentPips", g) }),
      /* @__PURE__ */ e.jsx(Z, { label: "Traces of earlier heroes", hint: "Your own fallen may be met again on later runs", checked: s.legacyTraces !== !1, onChange: (g) => a("legacyTraces", g), testId: "pref-traces" }),
      /* @__PURE__ */ e.jsx(Z, { label: "Cards for good finds", hint: "A Rare or better piece of gear shows what it does, with Wear, Keep and Salvage", checked: s.findCards !== !1, onChange: (g) => a("findCards", g), testId: "pref-finds" }),
      /* @__PURE__ */ e.jsx(Z, { label: "First-time tips", hint: "Explain new things as they appear", checked: s.contextTips !== !1, onChange: (g) => a("contextTips", g) }),
      /* @__PURE__ */ e.jsx(Z, { label: "I know the genre", hint: "New runs skip the small lessons on floors 1 to 3. Daily and weekly runs keep them, so they stay the same for everyone", checked: !!s.knowsGenre, onChange: (g) => a("knowsGenre", g), testId: "pref-genre" }),
      /* @__PURE__ */ e.jsx(Z, { label: "Skip danger warnings", hint: "Step on traps and lava, drink unknown potions near foes, or use forge stations, without being asked", checked: !!s.skipConfirms, onChange: (g) => a("skipConfirms", g) })
    ] }),
    l && /* @__PURE__ */ e.jsx(qe, { title: "Your progress", children: /* @__PURE__ */ e.jsx(uc, { port: l }) }),
    /* @__PURE__ */ e.jsxs(qe, { title: "Play notes", children: [
      /* @__PURE__ */ e.jsx(
        Z,
        {
          label: "Ask how a run was",
          hint: "Three quick questions when a run ends. Your answers are sent only when you press Send, and you see everything that goes with them",
          checked: s.askAfterRun !== !1,
          onChange: (g) => a("askAfterRun", g),
          testId: "pref-ask"
        }
      ),
      /* @__PURE__ */ e.jsx(
        Z,
        {
          label: "Keep play notes on this device",
          hint: "Your hero, path and what killed you, and totals of time per floor, healing, guardian fights, taps, offers turned down and deaths, in solo runs. They stay on this device unless you press Send. Dropped after 30 days; turning this off deletes them.",
          checked: !!s.playNotes,
          onChange: (g) => {
            Ms.clear(), t(!1), i(""), a("playNotes", g);
          },
          testId: "pref-play-notes"
        }
      ),
      r && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsxs("div", { className: "spd-set-options", children: [
          /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", onClick: p, "data-testid": "copy-play-notes", children: "Copy my play notes" }),
          /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", onClick: h, "data-testid": "send-play-notes", children: "Send them" }),
          /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", "aria-expanded": o, onClick: () => t(!o), children: o ? "Hide" : "Read them" }),
          /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", onClick: () => {
            Ms.clear(), t(!1), i("Deleted.");
          }, children: "Delete" })
        ] }),
        o && /* @__PURE__ */ e.jsx("pre", { className: "spd-report-preview", "data-testid": "play-notes-text", children: m })
      ] }),
      /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", role: "status", children: d })
    ] })
  ] });
}, Sc = ({ prefs: s, set: a, hudLayout: l, onHudLayoutChange: o }) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
  /* @__PURE__ */ e.jsxs(qe, { title: "Touch and mouse", children: [
    /* @__PURE__ */ e.jsx(
      Z,
      {
        label: "On-screen D-pad",
        hint: "Tapping the floor to move always works",
        checked: oo(l, s.showDpad, !1),
        onChange: (t) => {
          l.mobileInputMode !== "auto" && o({ ...l, mobileInputMode: "auto" }), a("showDpad", t);
        }
      }
    ),
    /* @__PURE__ */ e.jsxs("dl", { className: "spd-set-help", children: [
      /* @__PURE__ */ e.jsx("dt", { children: "Move" }),
      /* @__PURE__ */ e.jsx("dd", { children: "Click or tap" }),
      /* @__PURE__ */ e.jsx("dt", { children: "Rotate" }),
      /* @__PURE__ */ e.jsx("dd", { children: "Right-drag" }),
      /* @__PURE__ */ e.jsx("dt", { children: "Zoom" }),
      /* @__PURE__ */ e.jsx("dd", { children: "Scroll or pinch" }),
      /* @__PURE__ */ e.jsx("dt", { children: "Pan" }),
      /* @__PURE__ */ e.jsx("dd", { children: "Shift-drag or two-finger swipe" })
    ] })
  ] }),
  /* @__PURE__ */ e.jsxs(qe, { title: "Keyboard", children: [
    /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
      "Pick an action, then press its new key. ",
      Nn("help", s.keyBindings).map(wn).join("/"),
      " lists every shortcut."
    ] }),
    /* @__PURE__ */ e.jsx(Ic, { bindings: s.keyBindings ?? {}, onChange: (t) => a("keyBindings", t) })
  ] })
] }), $c = ({ prefs: s, onChange: a, set: l, aidsNote: o }) => {
  const t = s.mindEffects ?? "full", d = s.colorVision ?? "off", i = s.reduceMotion ? "Already off with reduced motion" : void 0;
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(qe, { title: "Aids for a gentler run", children: [
      /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: o ?? "For your next run. It counts like any other, but opens no Ascension level." }),
      /* @__PURE__ */ e.jsx(co, { value: s.aids ?? [], onChange: (r) => l("aids", r) })
    ] }),
    /* @__PURE__ */ e.jsxs(qe, { title: "Motion and flashing", children: [
      /* @__PURE__ */ e.jsx(Z, { label: "Reduce motion", hint: "No screen shake, hit pauses or pulsing overlays", checked: s.reduceMotion, onChange: (r) => l("reduceMotion", r) }),
      /* @__PURE__ */ e.jsx(Z, { label: "Camera shake", hint: i, disabled: s.reduceMotion, checked: !s.reduceMotion && s.combatShake !== !1, onChange: (r) => l("combatShake", r) }),
      /* @__PURE__ */ e.jsx(Z, { label: "Pause on heavy hits", hint: i, disabled: s.reduceMotion, checked: !s.reduceMotion && s.combatHitStop !== !1, onChange: (r) => l("combatHitStop", r) }),
      /* @__PURE__ */ e.jsx(Z, { label: "Combat flashes", checked: s.combatFlashes !== !1, onChange: (r) => l("combatFlashes", r) }),
      /* @__PURE__ */ e.jsx(Z, { label: "Steady flame", hint: "Your torch never flickers", checked: !!s.steadyFlame, onChange: (r) => l("steadyFlame", r), testId: "pref-steady-flame" })
    ] }),
    /* @__PURE__ */ e.jsxs(qe, { title: "Low sanity", children: [
      /* @__PURE__ */ e.jsx(rs, { label: "Visions", hint: "Looks only; the rules stay the same", testId: "pref-mind", value: t, options: [["full", "Full"], ["reduced", "Reduced"], ["off", "Off"]], onChange: (r) => l("mindEffects", r) }),
      /* @__PURE__ */ e.jsx(Z, { label: "Blurred screen edges", disabled: t === "off", checked: t !== "off" && s.mindDistortion !== !1, onChange: (r) => l("mindDistortion", r), testId: "pref-distortion" })
    ] }),
    /* @__PURE__ */ e.jsxs(qe, { title: "Colour and shape", children: [
      /* @__PURE__ */ e.jsx(
        rs,
        {
          label: "Colour vision",
          value: d,
          options: cl.map(({ id: r, label: m }) => [r, m]),
          onChange: (r) => a({ ...s, colorVision: r, shapeCues: r !== "off" ? !0 : s.shapeCues })
        }
      ),
      d !== "off" && /* @__PURE__ */ e.jsx(rc, { mode: d }),
      /* @__PURE__ */ e.jsx(Z, { label: "Shape cues", hint: "Threat tiles show ✕ melee, ○ ranged, ◇ area", checked: !!s.shapeCues, onChange: (r) => l("shapeCues", r) })
    ] }),
    /* @__PURE__ */ e.jsxs(qe, { title: "Hearing and screen readers", children: [
      /* @__PURE__ */ e.jsx(Z, { label: "Sound captions", hint: "Important sounds in words, with their direction", checked: s.soundCaptions === !0, onChange: (r) => l("soundCaptions", r), testId: "pref-captions" }),
      /* @__PURE__ */ e.jsx(Z, { label: "Audio guide", hint: "Chimes from nearby doors, stairs, traps and lava", checked: !!s.audioCues, onChange: (r) => l("audioCues", r) }),
      /* @__PURE__ */ e.jsx(Z, { label: "Announce the game log", hint: "Screen readers speak danger, bosses and finds", checked: s.announceLog !== !1, onChange: (r) => l("announceLog", r) }),
      /* @__PURE__ */ e.jsx(Z, { label: "Speak every turn", hint: "For a screen reader: all that happens, health, where foes stand, which ways are open", disabled: s.announceLog === !1, checked: s.announceLog !== !1 && !!s.speakTurns, onChange: (r) => l("speakTurns", r), testId: "pref-speak-turns" })
    ] })
  ] });
}, Ic = ({ bindings: s, onChange: a }) => {
  const [l, o] = k.useState(null), [t, d] = k.useState("");
  return k.useEffect(() => {
    if (!l) return;
    const i = (r) => {
      if (r.preventDefault(), r.stopPropagation(), r.key === "Escape") {
        o(null);
        return;
      }
      if (["Shift", "Control", "Alt", "AltGraph", "Meta", "CapsLock", "Dead"].includes(r.key)) return;
      if (mo(r.key) || /^Digit[1-4]$/.test(r.code)) {
        d(`${wn(r.key)} is already taken (movement, quickslots or pausing); pick another key.`);
        return;
      }
      const m = Nt(r.key), p = kt.find((g) => g.id !== l && Nn(g.id, s).includes(m)), h = { ...s, [l]: [m] };
      if (p) {
        const g = Nn(p.id, s).filter((y) => y !== m);
        h[p.id] = g.length ? g : p.keys.filter((y) => Nt(y) !== m), d(`${wn(m)} moved from ${p.label}.`);
      } else
        d("");
      a(h), o(null);
    };
    return window.addEventListener("keydown", i, !0), () => window.removeEventListener("keydown", i, !0);
  }, [l, s, a]), /* @__PURE__ */ e.jsxs("div", { className: "spd-rebind", "data-testid": "key-rebind", children: [
    kt.filter((i) => i.rebindable).map((i) => /* @__PURE__ */ e.jsxs("div", { className: "spd-rebind-row", children: [
      /* @__PURE__ */ e.jsx("span", { children: i.label }),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: `spd-btn ${l === i.id ? "spd-btn-accent" : ""}`,
          "aria-label": `Rebind ${i.label}`,
          onClick: () => o(l === i.id ? null : i.id),
          children: l === i.id ? "Press a key…" : Nn(i.id, s).map(wn).join(" / ")
        }
      )
    ] }, i.id)),
    t && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: t }),
    /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => {
      a({}), d("");
    }, children: "Reset keys to defaults" })
  ] });
}, Pc = ({
  eng: s,
  state: a,
  hero: l,
  floor: o,
  classDefName: t,
  ready: d,
  modal: i,
  setModal: r,
  setTargetMode: m,
  coopState: p,
  coopLobby: h,
  coopClient: g,
  coopServerUrl: y,
  setCoopServerUrl: D,
  coopConnected: N,
  autoCoopRoomCode: j,
  roomSlotKey: w,
  maxDepth: S,
  testMap: B,
  isDevDebug: L,
  prefs: b,
  setPrefs: R,
  hudLayout: U,
  onHudLayoutChange: T,
  achievements: _,
  history: q,
  journalTab: Y,
  setJournalTab: V,
  abandonAsk: F,
  setAbandonAsk: z,
  asideMark: f,
  markText: H,
  onPutAside: ve,
  onBackToAside: K,
  onConfirmAbandon: de,
  onRestart: Fe,
  onStartSetup: ce,
  titleOpen: ge,
  setTitleOpen: pe,
  onPlayUiSound: W,
  descent: ke,
  onFinishDescent: ee,
  arrival: Pe,
  lateRun: _e,
  backAfter: We,
  setBackAfter: Oe,
  relicKey: ie,
  putOff: Le,
  setPutOff: os,
  edgeKey: Ge,
  putOffEdge: $e,
  setPutOffEdge: Ye,
  levelUpDismissed: Ze,
  setLevelUpDismissed: Se,
  stationId: Ne,
  onStepPastStation: ds,
  challengeId: we,
  sandboxOpen: Ee,
  setSandboxOpen: me,
  replayOpen: ue,
  setReplayOpen: je,
  replayFrames: Ie,
  partyInspectId: Me,
  isMate: Ke,
  testPanel: ps,
  setTestPanel: Re,
  testSpec: es,
  setTestSpec: c,
  testPlacement: u,
  setTestPlacement: C,
  coopDiag: A,
  showCoopDiagOverlay: M,
  setShowCoopDiagOverlay: ae,
  onRequestCoopSync: E,
  chasmPrompt: Q,
  setChasmPrompt: ye,
  showEndModal: fe,
  setShowEndModal: cs,
  settlement: ze,
  bestItem: An,
  onEndless: en,
  onEndlessRush: ne,
  onCoopEndless: Ve,
  onOpenRoomResults: Is,
  onToast: Bn,
  onConnectCoop: Fn,
  onDispatchCoopOrLocal: he,
  onSyncAndSave: be,
  onForceRefresh: Te,
  onFlushSave: Ts,
  onSetSavesOpen: ss,
  onTileClick: ys,
  sanctuarySlot: sn
}) => {
  const Ds = o?.inscription, v = p ? !p.match && !p.settings.bossRush && !p.rush : !!s?.advancedProgression(), te = !!(l && (p ? v && p.status === "playing" && p.currentDepth === 5 && p.settings.maxDepth === 5 && !p.settings.endless && !l.expeditionUpgrade : s?.expeditionUpgradeAvailable()));
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    s && i === "inventory" && /* @__PURE__ */ e.jsx(
      Wo,
      {
        engine: s,
        onOpenSwap: () => r("swap"),
        onClose: () => r("none"),
        onStartThrow: (I) => m({ kind: "throw", itemId: I }),
        onStartZap: (I) => m({ kind: "zap", itemId: I }),
        onCoopCommand: p ? (I) => he(I, () => {
        }) : void 0,
        onRefresh: () => {
          be(), Te();
        }
      }
    ),
    s && i === "quest" && /* @__PURE__ */ e.jsx(
      Ed,
      {
        engine: s,
        onCoopCommand: p ? (I) => he(I, () => {
        }) : void 0,
        onClose: () => r("none"),
        onRefresh: () => {
          be(), Te();
        }
      }
    ),
    l && i === "classSelect" && /* @__PURE__ */ e.jsx(
      Ad,
      {
        current: l.heroClass,
        challenges: a && dl(a.config.seed) ? [] : a?.config.challenges,
        difficulty: a?.config.difficulty,
        ascensionLevel: a?.config.ascensionLevel ?? 0,
        maxDepth: a?.config.maxDepth ?? S,
        origin: a?.config.origin,
        aids: a?.config.aids ?? b.aids,
        cloak: {
          id: b.heroTint,
          onPick: (I) => R((O) => {
            const re = { ...O, heroTint: I };
            return go(re), re;
          })
        },
        achievements: _,
        onStartDaily: p ? void 0 : (I) => de(() => Fe(I, [], xo(), "normal", 0, 25, !1, !1, {})),
        onStartCode: p ? void 0 : (I, O) => de(() => ce(I, O)),
        onStartWeekly: p ? void 0 : (I) => de(
          () => Fe(I, uo(wt()), wt(), "normal", 0, 25, !1, !1, {})
        ),
        classOnly: !!p,
        onSelect: (I, O, re, X, Ce, J, vs, Es, ns) => {
          p ? he({ type: "switch_class", heroClass: I }, () => {
          }) : (!ns?.practice && !ns?.scenario && R((ks) => ({ ...ks, aids: ns?.aids ?? [] })), de(
            () => Fe(I, O, Es, re, X, Ce, J, vs, ns)
          ));
        },
        onClose: () => r("none")
      }
    ),
    F && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop spd-confirm-backdrop", "data-testid": "abandon-confirm", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-confirm", role: "alertdialog", "aria-modal": "true", "aria-labelledby": "spd-abandon-title", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsx("h3", { id: "spd-abandon-title", children: "Abandon this run?" }) }),
      /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
        "Your ",
        F.className,
        " on floor ",
        F.depth,
        " (level ",
        F.level,
        ") will be lost if you abandon it.",
        " ",
        f ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          "Another run is already set aside (",
          H(f),
          "), and there is room for one."
        ] }) : "Or set it aside, and come back to it from the main menu."
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-confirm-actions", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", autoFocus: !0, onClick: () => z(null), children: "Keep playing" }),
        !f && !p && !B && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-accent",
            "data-testid": "set-aside",
            onClick: () => {
              const I = F.onOk;
              z(null), ve(I);
            },
            children: "Set it aside"
          }
        ),
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-danger",
            onClick: () => {
              const I = F.onOk;
              z(null), I();
            },
            children: "Abandon run"
          }
        )
      ] })
    ] }) }),
    p && p.status === "playing" && (() => {
      const I = g?.playerId ?? "", O = p.rush?.drafts[I] ?? [], re = p.rush ? p.heroOrder.filter((X) => (p.rush.drafts[X]?.length ?? 0) > 0 && !p.heroes[X]?.dead) : [];
      return !p.rush || O.length === 0 && re.length === 0 ? null : /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-rush-draft", "data-testid": "coop-rush-draft", children: [
        /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsxs("h3", { children: [
          /* @__PURE__ */ e.jsx($, { name: "sword", size: 20 }),
          " Party Boss Rush: pick your reward (",
          p.rush.stage + 1,
          " of 5)"
        ] }) }),
        O.length > 0 ? /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))" }, children: O.map((X) => {
          const Ce = Xe[X], J = {
            id: `draft-${X}`,
            templateId: X,
            name: Ce.name,
            category: Ce.category,
            quantity: 1,
            level: 0,
            identified: !0,
            stackable: Ce.stackable,
            tier: Ce.tier
          };
          return /* @__PURE__ */ e.jsxs(
            "button",
            {
              className: "spd-item-tile",
              onClick: () => void he({ type: "rush_pick", templateId: X }, () => {
              }),
              children: [
                /* @__PURE__ */ e.jsx(Be, { item: J, displayColor: Ce.color, size: 30 }),
                /* @__PURE__ */ e.jsxs("strong", { children: [
                  Ce.name,
                  X === "potion_healing" ? " ×3" : X === "scroll_upgrade" ? " ×2" : ""
                ] }),
                /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: Ce.description })
              ]
            },
            X
          );
        }) }) : /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
          "Waiting for ",
          re.map((X) => p.heroes[X]?.playerName ?? "a teammate").join(", "),
          " to pick…"
        ] })
      ] }) });
    })(),
    sn,
    ke && /* @__PURE__ */ e.jsx(jo, { region: ke.region, depth: ke.depth, onDone: ee }),
    Pe && !ke && a?.status === "playing" && /* @__PURE__ */ e.jsxs("div", { className: "spd-arrival", role: "status", "data-testid": "arrival-card", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-arrival-kicker", children: [
        "Floor 1 · ",
        Pe.region
      ] }),
      /* @__PURE__ */ e.jsx("strong", { className: "spd-arrival-line", children: bo[Pe.regionId] ?? "The dark goes on further than your light." }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-arrival-rule", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx($, { name: "torch", size: 14 }) }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-arrival-goal", children: "Find the stairs down. Keep the flame fed: oil flasks, and the cold sconces on the walls." })
    ] }),
    d && _e && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-confirm", role: "alertdialog", "aria-modal": "true", "aria-label": "Your earlier run has loaded", "data-testid": "late-run", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsx("h3", { children: "Your earlier run has loaded" }) }),
      /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
        "It is on floor ",
        _e.floor,
        ", turn ",
        _e.turn,
        ". Only one of the two can go on. Nothing has been written over it."
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-confirm-actions", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: _e.drop, children: "Keep the new run" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", autoFocus: !0, onClick: _e.use, children: "Go back to it" })
      ] })
    ] }) }),
    d && We && s && a?.status === "playing" && !ge && i === "none" && /* @__PURE__ */ e.jsx(fo, { engine: s, mark: We, onClose: () => Oe(null) }),
    s && a?.status === "playing" && i === "none" && ie && Le !== ie && /* @__PURE__ */ e.jsx(
      Ld,
      {
        offer: a.hero.relicOffer,
        held: a.hero.runRelics ?? [],
        slots: ll(a.hero),
        onPick: (I, O) => void he(
          { type: "choose_relic", relicId: I, replaceId: O },
          () => s.chooseRelic(I, O)
        ),
        onLater: () => os(ie)
      }
    ),
    s && a?.status === "playing" && i === "none" && (!ie || Le === ie) && !a.boonOffer?.length && !ke && a.hero.prepOffer && /* @__PURE__ */ e.jsx(
      Od,
      {
        offer: a.hero.prepOffer,
        onPick: (I) => void he({ type: "choose_prep", choice: I }, () => s.choosePrep(I))
      }
    ),
    s && a?.status === "playing" && i === "none" && (!ie || Le === ie) && Ge && $e !== Ge && (() => {
      const { itemId: I, options: O } = a.hero.edgeOffer, re = [a.hero.equipment.weapon, a.hero.equipment.armor, ...a.hero.inventory].find(
        (X) => X?.id === I
      );
      return /* @__PURE__ */ e.jsx(
        jl,
        {
          title: "Choose an edge",
          icon: "spark",
          testId: "edge-draft",
          intro: re ? `${s.getDisplayName(re)} can take an edge. It keeps the one you choose for good.` : "Your gear keeps the edge you choose.",
          options: O.flatMap((X) => {
            const Ce = yo.get(X);
            return Ce ? [{ id: X, name: Ce.name, icon: Ce.icon, lines: [Ce.text] }] : [];
          }),
          verb: (X) => `Take ${X}`,
          onChoose: (X) => void he({ type: "choose_edge", itemId: I, edge: X }, () => s.chooseEdge(I, X)),
          onLater: () => Ye(Ge)
        }
      );
    })(),
    s && a?.status === "playing" && i === "none" && (a.hero.abyssalCacheOffer?.length ?? 0) > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-rush-draft", role: "dialog", "aria-label": "Abyssal Cache", "data-testid": "abyssal-cache-modal", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsx("h3", { children: "🌀 Abyssal Cache — Contract Fulfilled" }) }),
      /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Choose one Abyssal reward from the Vault below:" }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fill, minmax(175px, 1fr))" }, children: a.hero.abyssalCacheOffer.map((I) => {
        const O = vo[I];
        return /* @__PURE__ */ e.jsxs(
          "button",
          {
            className: "spd-item-tile",
            "data-cache-id": O.id,
            onClick: () => {
              he({ type: "choose_cache", cacheId: O.id }, () => s.chooseAbyssalCache(O.id));
            },
            children: [
              /* @__PURE__ */ e.jsxs("strong", { children: [
                O.icon,
                " ",
                O.name
              ] }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: O.desc })
            ]
          },
          O.id
        );
      }) })
    ] }) }),
    s && !p && a?.status === "playing" && (a.rush?.draft.length ?? 0) > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-rush-draft", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx($, { name: "sword", size: 20 }),
        " Boss Rush: pick your reward (",
        (a.rush?.stage ?? 0) + 1,
        a.config.endlessRush ? "" : " of 5",
        ")"
      ] }) }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))" }, children: a.rush.draft.map((I) => {
        const O = Xe[I], re = {
          id: `draft-${I}`,
          templateId: I,
          name: O.name,
          category: O.category,
          quantity: 1,
          level: 0,
          identified: !0,
          stackable: O.stackable,
          tier: O.tier
        };
        return /* @__PURE__ */ e.jsxs(
          "button",
          {
            className: "spd-item-tile",
            onClick: () => {
              s.pickRushDraft(I), be();
            },
            children: [
              /* @__PURE__ */ e.jsx(Be, { item: re, displayColor: O.color, size: 30 }),
              /* @__PURE__ */ e.jsxs("strong", { children: [
                O.name,
                I === "potion_healing" ? " ×3" : I === "scroll_upgrade" ? " ×2" : ""
              ] }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: O.description })
            ]
          },
          I
        );
      }) })
    ] }) }),
    s && i === "none" && !Ze && (l?.pendingLevelUpChoices?.length ?? 0) > 0 && a?.status === "playing" && /* @__PURE__ */ e.jsx(
      _d,
      {
        engine: s,
        onChoose: (I) => {
          p ? he({ type: "spend_talent", talentId: I }, () => {
          }) : (s.chooseLevelUpTalent(I), be());
        },
        onDismiss: () => Se(!0)
      }
    ),
    s && i === "alchemy" && /* @__PURE__ */ e.jsx(
      Sd,
      {
        engine: s,
        onCoopCommand: p ? (I) => he(I, () => {
        }) : void 0,
        onClose: () => r("none"),
        onRefresh: () => {
          be(), Te();
        }
      }
    ),
    s && i === "shop" && /* @__PURE__ */ e.jsx(
      wd,
      {
        engine: s,
        onCoopCommand: p ? (I) => he(I, () => {
        }) : void 0,
        onClose: () => r("none"),
        onRefresh: () => {
          be(), Te();
        }
      }
    ),
    s && i === "station" && Ne && /* @__PURE__ */ e.jsx(
      Id,
      {
        offer: s.getStationOffer(Ne),
        onUse: () => void he(
          { type: "use_station", stationId: Ne },
          () => s.getFloor().campfires?.some((I) => I.id === Ne) ? s.tradeAtCampfire(Ne) : s.activateStation(Ne)
        ),
        onPast: () => ds(Ne),
        onClose: () => r("none")
      }
    ),
    s && i === "challenge" && we && /* @__PURE__ */ e.jsx(
      Td,
      {
        engine: s,
        challengeId: we,
        onClose: () => r("none"),
        onRefresh: () => {
          be(), Te();
        }
      }
    ),
    s && i === "meeting" && (() => {
      const I = s.getAdjacentMeeting();
      return I ? /* @__PURE__ */ e.jsx(
        Qo,
        {
          engine: s,
          meeting: I,
          onClose: () => r("none"),
          onAnswer: (O) => {
            he({ type: "meeting", choice: O }, () => s.answerMeeting(O)), r("none"), p || (be(), Te());
          }
        }
      ) : null;
    })(),
    s && i === "shrine" && (() => {
      const I = s.getAdjacentShrine();
      return I ? /* @__PURE__ */ e.jsx(
        $d,
        {
          engine: s,
          shrine: I,
          onCoopAccept: p ? (O, re) => void he({ type: "use_shrine", shrineId: O, grand: re }, () => {
          }) : void 0,
          onClose: () => r("none"),
          onRefresh: () => {
            be(), Te();
          }
        }
      ) : null;
    })(),
    s && i === "hero" && /* @__PURE__ */ e.jsx(
      Dd,
      {
        engine: s,
        advancedProgression: v,
        expeditionAvailable: te,
        onCoopCommand: p ? (I) => he(I, () => {
        }) : void 0,
        onClose: () => r("none"),
        onRefresh: () => {
          be(), Te();
        }
      }
    ),
    o && Ds?.read && i === "inscription" && /* @__PURE__ */ e.jsx(
      Io,
      {
        floor: o,
        mark: Ds,
        onClose: () => r("none"),
        onCodex: () => r("inscriptionCodex")
      }
    ),
    s && (i === "journal" || i === "inscriptionCodex") && /* @__PURE__ */ e.jsx(
      Bd,
      {
        engine: s,
        openInscriptions: i === "inscriptionCodex",
        openTab: Y,
        history: q,
        achievements: _,
        onClose: () => {
          V(void 0), r("none");
        },
        onReplaySeed: p ? void 0 : (I) => de(() => {
          r("none"), ce(I, l?.heroClass);
        })
      }
    ),
    i === "settings" && /* @__PURE__ */ e.jsx(
      kc,
      {
        prefs: b,
        onChange: R,
        onClose: () => r("none"),
        hudLayout: U,
        onHudLayoutChange: T,
        aidsNote: !p || p.match ? void 0 : p.currentDepth === 1 ? "For your own hero, in this party too until it leaves the first floor. Nobody is told." : "Your aids are fixed for this run. A change counts from the next one.",
        progress: p || B ? void 0 : {
          slotKey: w,
          beforeExport: Ts,
          beforeImport: () => {
            ss(!1);
          },
          onImported: () => window.location.reload(),
          onRefused: () => {
            ss(!0);
          }
        }
      }
    ),
    i === "shortcuts" && /* @__PURE__ */ e.jsx(Fd, { bindings: b.keyBindings, onClose: () => r("none") }),
    i === "look" && a && s && /* @__PURE__ */ e.jsx(
      ko,
      {
        state: a,
        look: s,
        onClose: () => r("none"),
        onWalk: (I, O) => {
          r("none"), ys(I, O);
        }
      }
    ),
    i === "report" && a && /* @__PURE__ */ e.jsx(No, { state: a, build: Xs, onClose: () => r("pause") }),
    i === "rules" && /* @__PURE__ */ e.jsx(
      Md,
      {
        discoveredEnemies: a?.discoveredEnemies ?? [],
        chronicle: a?.chronicle,
        onClose: () => r("pause")
      }
    ),
    i === "pause" && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: () => r("none"), "data-testid": "pause-menu", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-pause", onClick: (I) => I.stopPropagation(), children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsx("h3", { children: "Paused" }) }),
      a && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line spd-pause-sub", children: [
        t,
        " · Level ",
        a.hero.level,
        " · Floor ",
        Js(a),
        ol(b) ? `/${a.config.maxDepth}` : "",
        " · Turn ",
        a.turn,
        p ? " · Co-op keeps going while you are here" : ""
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-pause-list", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", autoFocus: !0, onClick: () => r("none"), children: "Resume" }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => r("settings"), children: [
          /* @__PURE__ */ e.jsx($, { name: "settings" }),
          " Settings"
        ] }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => r("shortcuts"), children: "Controls & shortcuts" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => r("rules"), children: "Rules & bestiary codex" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => r("look"), children: "Look around" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => r("report"), children: "Report a problem" }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => r("journal"), children: [
          /* @__PURE__ */ e.jsx($, { name: "journal" }),
          " Journal & bestiary"
        ] }),
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            onClick: () => {
              r("none"), me(!0);
            },
            children: "Training courtyard"
          }
        ),
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            onClick: () => {
              r("none"), je(!0);
            },
            children: "Watch or export replay"
          }
        ),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => r("classSelect"), children: p ? "Switch class" : "New run…" }),
        !p && !B && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            "data-testid": "to-title",
            onClick: () => {
              Ts(), pe(!0), r("none");
            },
            children: "Main menu"
          }
        ),
        !p && a?.status === "playing" && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-danger",
            onClick: () => de(() => {
              r("none"), Fe();
            }),
            children: "Abandon run"
          }
        )
      ] }),
      a && !p && Sn(a.config) && /* @__PURE__ */ e.jsx(oc, { setup: $n(a.config) }),
      /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Your run is saved as you play. Esc resumes." })
    ] }) }),
    Ee && /* @__PURE__ */ e.jsx(dc, { heroClass: a?.hero.heroClass ?? "warrior", onClose: () => me(!1) }),
    ue && a && /* @__PURE__ */ e.jsx(cc, { bundle: wo(a, Ie), onClose: () => je(!1) }),
    i === "coop" && g && /* @__PURE__ */ e.jsx(
      Ko,
      {
        client: g,
        serverUrl: y,
        onServerUrlChange: D,
        connected: N,
        lobby: h,
        defaultRoomCode: j ?? (w.startsWith("room_") ? w.split("_")[1] : void 0),
        onConnect: Fn,
        onClose: () => r("none")
      }
    ),
    i === "trade" && p && g && l && s && /* @__PURE__ */ e.jsx(
      Vo,
      {
        initialTargetId: Me ?? void 0,
        allies: p.heroOrder.filter((I) => I !== g.playerId && Ke(p, g.playerId, I)).map((I) => p.heroes[I]).filter((I) => I && !I.dead && Math.max(Math.abs(I.x - l.x), Math.abs(I.y - l.y)) <= 2),
        items: l.inventory,
        getDisplayName: (I) => s.getDisplayName(I),
        getDisplayColor: (I) => s.getItemDisplayColor(I),
        me: l,
        onHand: (I, O) => {
          const re = !I.isBot && [0, 1, 2, 3].every((X) => I.quickslots[X] && I.inventory.some((Ce) => Ce.id === I.quickslots[X]));
          return he(
            re ? { type: "party_ask", kind: "hand", targetHeroId: I.id, itemId: O } : { type: "give_item", targetHeroId: I.id, itemId: O, quick: !0 },
            () => {
            }
          );
        },
        onGive: (I, O, re) => he({ type: "give_item", targetHeroId: I, itemId: O, quantity: re }, () => {
        }),
        onClose: () => r("none")
      }
    ),
    s && L && ps && !p && /* @__PURE__ */ e.jsx(
      Eo,
      {
        engine: s,
        spec: es,
        onSpec: c,
        placement: u,
        onPlacement: C,
        onRefresh: () => {
          be(), Te();
        },
        onClose: () => {
          Re(!1), C(null);
        }
      }
    ),
    s && i === "debug" && L && /* @__PURE__ */ e.jsx(
      Pd,
      {
        engine: s,
        onConclude: p ? void 0 : () => {
          r("none"), be(), Te();
        },
        onOpenTestMap: p ? void 0 : () => {
          s.debugLoadTestMap(s.state.currentDepth), Re(!0), r("none"), be(), Te();
        },
        coopState: p,
        coopDiag: A,
        showCoopDiagOverlay: M,
        onToggleCoopDiagOverlay: () => ae((I) => !I),
        onRequestCoopSync: () => {
          E();
        },
        onClose: () => r("none"),
        onRefresh: () => {
          be(), Te();
        }
      }
    ),
    L && M && p && /* @__PURE__ */ e.jsxs(
      "div",
      {
        className: "spd-card",
        "data-testid": "coop-dev-diagnostics",
        style: {
          position: "absolute",
          left: 10,
          top: 10,
          zIndex: 45,
          pointerEvents: "none",
          maxWidth: 360,
          padding: "8px 10px",
          fontSize: "var(--spd-fs-sm)",
          fontFamily: "monospace",
          background: "rgba(10, 12, 16, 0.9)"
        },
        children: [
          /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }, children: [
            /* @__PURE__ */ e.jsxs("strong", { children: [
              "DEV CO-OP DIAG · ",
              p.roomCode
            ] }),
            /* @__PURE__ */ e.jsx(
              "button",
              {
                className: "spd-btn",
                "aria-label": "Close diagnostics",
                style: { padding: "1px 5px", pointerEvents: "auto" },
                onClick: () => ae(!1),
                children: /* @__PURE__ */ e.jsx($, { name: "close", size: 12 })
              }
            )
          ] }),
          /* @__PURE__ */ e.jsxs("div", { children: [
            "mode=",
            p.turnMode,
            " T",
            p.turnId,
            " rev=",
            p.stateRevision ?? 0,
            " F",
            p.currentDepth,
            " t=",
            p.time.toFixed(1)
          ] }),
          /* @__PURE__ */ e.jsxs("div", { children: [
            "pkts=",
            A.packetsReceived,
            " eligible=[",
            (p.eligibleHeroIds ?? []).join(","),
            "]"
          ] }),
          p.heroOrder.map((I) => {
            const O = p.heroes[I];
            return O ? /* @__PURE__ */ e.jsxs("div", { style: { color: O.isBot ? "var(--frost-hi)" : "#f8fafc", marginTop: 2 }, children: [
              O.playerName.slice(0, 12),
              " @(",
              O.x,
              ",",
              O.y,
              ") ",
              O.hp,
              "/",
              O.maxHp,
              O.botState ? ` [${O.botState.mode}:${O.botState.objective?.kind ?? "none"} s=${O.botState.stuckCount} rej=${O.botState.rejects ?? 0} pf=${O.botState.pathFails ?? 0}${O.personality ? ` ${O.personality}` : ""}${O.botState.orderId ? " ord" : ""}]` : "",
              O.botState?.lastDecisionReason ? /* @__PURE__ */ e.jsx("div", { style: { opacity: 0.7, paddingLeft: 8 }, children: O.botState.lastDecisionReason.slice(0, 70) }) : null,
              p.intents[I] ? ` ->${p.intents[I].label}` : ""
            ] }, I) : null;
          })
        ]
      }
    ),
    s && Q && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: () => ye(!1), children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end", onClick: (I) => I.stopPropagation(), children: [
      /* @__PURE__ */ e.jsxs("h3", { style: { margin: 0, color: "var(--blood-hi)" }, children: [
        /* @__PURE__ */ e.jsx($, { name: "warning", size: 20 }),
        " Jump into the Chasm?"
      ] }),
      /* @__PURE__ */ e.jsxs("p", { style: { margin: 0, fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: [
        "You are not levitating! Jumping drops you to Floor ",
        Js(s.state) + 1,
        " for ~35% max HP fall damage and bleeding."
      ] }),
      /* @__PURE__ */ e.jsx("p", { style: { margin: 0, fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: s.previewFall() }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", children: [
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-danger",
            onClick: () => {
              ye(!1), s.fallIntoChasm(), be();
            },
            children: "Jump Down"
          }
        ),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => ye(!1), children: "Cancel" })
      ] })
    ] }) }),
    s && a && !p && a.status === "playing" && a.hasAmulet && !a.ascending && i === "none" && /* @__PURE__ */ e.jsx(
      zd,
      {
        offer: s.crownOffer(),
        onChoose: (I) => {
          I === "climb" ? s.beginAmuletAscent() : s.claimAmuletVictory(I), be();
        }
      }
    ),
    a && s && a.status === "dead" && !fe && !p?.match && !b.reduceMotion && b.animMode !== "instant" && /* @__PURE__ */ e.jsx(qd, { state: a, onDone: () => cs(!0) }),
    a && s && a.status === "victory" && a.ending && !fe && !p?.match && /* @__PURE__ */ e.jsx(
      Gd,
      {
        state: a,
        still: b.reduceMotion || b.animMode === "instant",
        onDone: () => cs(!0)
      }
    ),
    a && s && a.status !== "playing" && fe && i === "none" && !p?.match && /* @__PURE__ */ e.jsx(
      ac,
      {
        state: a,
        eng: s,
        settlement: ze,
        bestItem: An,
        prefs: b,
        coopState: p,
        coopServerUrl: y,
        aside: f ? { what: H(f), onBack: () => void K() } : void 0,
        onEndless: en,
        onEndlessRush: ne,
        onCoopEndless: Ve,
        onAgain: () => Fe(a.hero.heroClass),
        onReplay: () => Sn(a.config) ? ce($n(a.config)) : Fe(a.hero.heroClass, a.config.challenges, a.config.seed),
        onPractice: (I) => Fe(a.hero.heroClass, [], void 0, a.config.difficulty, 0, 25, !1, !1, {
          practice: I
        }),
        onNewRun: () => r("classSelect"),
        onJournal: () => r("journal"),
        onOpenRoomResults: Is ? () => {
          cs(!1), Is();
        } : void 0,
        onToast: Bn
      }
    )
  ] });
};
export {
  Pc as PromptHost
};
