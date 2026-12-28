import { r as N, j as e, R as Ee } from "./shattered-chunk-react-XGxoARbO.js";
import { u as zs, U as C, i as Ie, o as an, t as es, r as Ve, s as Qn, a as ps, p as tn, R as os, g as Ts, b as _a, h as xs, c as yl, d as vl, w as kl, f as Nl, e as cs, l as Rt, j as wl, k as Mn, m as fn, A as Oa, n as ss, q as Hs, v as La, x as Rs, y as Cl, S as Bt, z as zn, I as Le, B as At, C as Sl, L as $l, D as Il, E as Tl, F as Dl, V as Jn, G as ln, H as Xn, J as El, K as Ma, M as Ft, N as Bs, O as Rl, P as Bl, Q as Pt, T as za, W as Al, X as Fl, Y as _t, Z as Hn, _ as Pl, $ as _l, a0 as Ol, a1 as Ll, a2 as Ha, a3 as rn, a4 as Ot, a5 as Ws, a6 as qs, a7 as Lt, a8 as Mt, a9 as Ml, aa as zl, ab as Nn, ac as ia, ad as vs, ae as wn, af as ee, ag as Gs, ah as Hl, ai as Zn, aj as He, ak as as, al as ea, am as Wl, an as ql, ao as Gl, ap as Ul, aq as Yl, ar as Kl, as as Vl, at as Ql, au as Jl, av as As, aw as Wa, ax as Xl, ay as Zl, az as ys, aA as qa, aB as ei, aC as si, aD as Ga, aE as Ua, aF as ni, aG as Us, aH as ai, aI as ti, aJ as li, aK as ii, aL as ri, aM as Wn, aN as oi, aO as di, aP as Ya, aQ as zt, aR as Ks, aS as ci, aT as hi, aU as Ht, aV as pi, aW as mi, aX as bs, aY as ui, aZ as ra, a_ as xi, a$ as gi, b0 as Qe, b1 as oa, b2 as sa, b3 as ji, b4 as Wt, b5 as qt, b6 as bi, b7 as Ka, b8 as Va, b9 as fi, ba as yi, bb as vi, bc as ki, bd as Ni, be as Qa, bf as wi, bg as Ja, bh as Xa, bi as on, bj as Ci, bk as Si, bl as Za, bm as $i, bn as et, bo as st, bp as Ii, bq as Ti, br as nt, bs as Di, bt as Ei, bu as Ri, bv as dn, bw as qn, bx as Bi, by as Ai, bz as Fi, bA as Pi, bB as at, bC as tt, bD as _i, bE as Oi, bF as Gt, bG as Li, bH as Mi, bI as zi, bJ as Hi, bK as da, bL as Wi, bM as ca, bN as Ut, bO as Yt, bP as qi, bQ as Gi, bR as Ui, bS as na, bT as ms, bU as xn, bV as Yi, bW as Ki, bX as Vi, bY as Qi, bZ as lt, b_ as Ji, b$ as Xi, c0 as Zi, c1 as er, c2 as it, c3 as sr, c4 as Kt, c5 as nr, c6 as Gn, c7 as Vt, c8 as Ds, c9 as ar, ca as tr, cb as lr, cc as ir, cd as rr, ce as Un, cf as or, cg as dr, ch as cr, ci as hr, cj as cn, ck as rt, cl as hn, cm as ot, cn as pr, co as mr, cp as ur, cq as xr, cr as gr, cs as dt, ct, cu as jr, cv as br, cw as fr, cx as yr, cy as Qt, cz as vr, cA as Jt, cB as Ys, cC as kr, cD as Nr, cE as wr, cF as Cr, cG as Xt, cH as Sr, cI as $r, cJ as Ir, cK as Zt, cL as Tr, cM as Dr, cN as Er, cO as Rr, cP as ht, cQ as Br, cR as Ar, cS as Fr, cT as Pr, cU as el, cV as gn, cW as pt, cX as _r, cY as Or, cZ as mt, c_ as sl, c$ as Lr, d0 as Mr, d1 as zr, d2 as ha, d3 as Hr, d4 as Wr, d5 as Ms, d6 as qr, d7 as Gr, d8 as jn, d9 as bn, da as Ur, db as Yr, dc as ut, dd as Kr, de as xt, df as Vr, dg as gt, dh as Qr, di as Jr, dj as Xr, dk as Zr, dl as eo, dm as so, dn as no, dp as ao, dq as to, dr as lo } from "./shattered-chunk-gameNightEntry-0Nfu1tL0.js";
import { Sigil as io, InscriptionText as ro, WorldJournal as oo, InscriptionReader as co } from "./shattered-chunk-WorldUi-CFUTCcpm.js";
import { e as ho } from "./shattered-chunk-expeditionSummary-Djuw6QG1.js";
import { CoopExpeditionSummary as po } from "./shattered-chunk-PartyCommand-DjnuDLaW.js";
import { s as jt } from "./shattered-chunk-graphicsQuality-D0qfmKq3.js";
import { TestMapPanel as mo } from "./shattered-chunk-TestMapPanel-C7IShmcq.js";
function nl(s, t) {
  return zs(s, t);
}
const bt = (s) => `${s} ${s === 1 ? "item" : "items"}`, uo = ({ items: s, hidden: t, salvage: l, mats: d, sell: a, resale: i, allShown: r, nameOf: c, onToggleShown: x, onSalvage: m, onSell: h, onMark: f, onDone: k }) => {
  const $ = s.map((W) => W.id).join(), [y, j] = N.useState(null), I = y?.picks === $ ? y.how : null, F = I === "sell" ? a : I === "salvage" ? l : null, B = (W, Y) => (W === "sell" ? h : m)(Y.ids), O = (W, Y) => Y.doubts.length ? j({ how: W, picks: $ }) : B(W, Y), v = s.length === 0, R = !v && s.every((W) => W.locked), q = s.filter((W) => !W.locked), S = q.length > 0 && q.every((W) => W.junk), _ = a ? Math.min(a.kept, l.kept) : l.kept;
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-picks has-ask", role: "region", "aria-label": "Picked items", "data-testid": "picks-bar", children: [
    F && I && /* @__PURE__ */ e.jsxs("div", { className: "tw-ask-pop", role: "group", "aria-label": `${I === "sell" ? "Sell" : "Salvage"} these?`, "data-testid": "picks-ask", children: [
      /* @__PURE__ */ e.jsxs("b", { children: [
        I === "sell" ? "Sell" : "Salvage",
        " ",
        bt(F.ids.length),
        "?"
      ] }),
      /* @__PURE__ */ e.jsxs("ul", { className: "spd-picks-doubts", children: [
        F.doubts.slice(0, 5).map(({ item: W, why: Y }) => /* @__PURE__ */ e.jsxs("li", { children: [
          /* @__PURE__ */ e.jsx("b", { children: c(W) }),
          ": ",
          Y
        ] }, W.id)),
        F.doubts.length > 5 && /* @__PURE__ */ e.jsxs("li", { children: [
          "and ",
          F.doubts.length - 5,
          " more like these"
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "tw-ask-acts", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => j(null), children: "Keep them" }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-ghost-danger", onClick: () => B(I, F), children: [
          I === "sell" ? "Sell" : "Salvage",
          " (+",
          F.gold,
          "g)"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-picks-line", children: [
      /* @__PURE__ */ e.jsx("span", { role: "status", children: v ? "Tap items to pick them." : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsxs("b", { children: [
          s.length,
          " picked"
        ] }),
        t > 0 ? `, ${t} not shown` : "",
        l.slots > 0 ? ` · frees ${l.slots} slot${l.slots === 1 ? "" : "s"}` : ""
      ] }) }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: x, children: r ? "Pick none" : "Pick all" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: k, "data-testid": "picks-done", children: "Done" })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-picks-acts", children: [
      a && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", disabled: !a.ids.length, onClick: () => O("sell", a), children: [
        /* @__PURE__ */ e.jsx(C, { name: "gold", size: 14 }),
        " Sell",
        a.ids.length ? ` ${a.ids.length} (+${a.gold}g)` : ""
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${a ? "" : "spd-btn-accent"}`, disabled: !l.ids.length, onClick: () => O("salvage", l), "data-testid": "picks-salvage", children: [
        /* @__PURE__ */ e.jsx(C, { name: "salvage", size: 14 }),
        " Salvage",
        l.ids.length ? ` ${l.ids.length} (+${l.gold}g)` : ""
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: v, "aria-pressed": R, onClick: () => f("locked", !R), children: [
        /* @__PURE__ */ e.jsx(C, { name: "lock", size: 14 }),
        " ",
        R ? "Unprotect" : "Protect"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: !q.length, "aria-pressed": S, onClick: () => f("junk", !S), children: [
        /* @__PURE__ */ e.jsx(C, { name: "trash", size: 14 }),
        " ",
        S ? "Not junk" : "Junk"
      ] })
    ] }),
    (_ > 0 || l.ids.length > 0 && !a) && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
      l.ids.length > 0 && !a && `Salvage gives ${l.gold}g${d}. A merchant would pay ${i}g.`,
      _ > 0 && ` ${bt(_)} can't go: protected or bound to you.`
    ] })
  ] });
};
function xo(s, t, l, d, a = !1) {
  const i = (m) => ({ x: (m.left + m.right) / 2, y: (m.top + m.bottom) / 2 }), r = i(s[t]);
  let c = -1, x = 1 / 0;
  return s.forEach((m, h) => {
    if (h === t) return;
    const f = i(m), k = (f.x - r.x) * l + (f.y - r.y) * d, $ = Math.abs((f.x - r.x) * d) + Math.abs((f.y - r.y) * l);
    if (k <= 1 || l !== 0 && !a && $ > (s[t].bottom - s[t].top) / 2) return;
    const y = k + $ * 2;
    y < x && (x = y, c = h);
  }), c;
}
const go = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
function jo(s, t, l, d) {
  const a = s[t], i = a.closest("section"), r = (m, h = !1) => {
    const f = [a, ...m.filter(($) => $ !== a)], k = xo(f.map(($) => $.getBoundingClientRect()), 0, l, d, h);
    return k < 0 ? null : f[k];
  }, c = r(s.filter((m) => m.closest("section") === i));
  if (c) return c;
  const x = i?.getBoundingClientRect();
  return r(s.filter((m) => {
    const h = m.closest("section")?.getBoundingClientRect();
    return !x || !h || m.closest("section") === i ? !1 : l > 0 ? h.left >= x.right - 1 : l < 0 ? h.right <= x.left + 1 : d > 0 ? h.top >= x.bottom - 1 : h.bottom <= x.top + 1;
  }), !0) ?? a;
}
function bo(s, t, l) {
  const d = go[t];
  if (!d) return null;
  const a = [...s.querySelectorAll("[data-bag-id]:not(:disabled)")].filter((c) => c.getClientRects().length);
  if (!a.length) return null;
  let i = a.indexOf(document.activeElement);
  i < 0 && (i = a.findIndex((c) => c.dataset.bagId === l));
  const r = i < 0 ? a[0] : jo(a, i, d[0], d[1]);
  return r.focus(), r.scrollIntoView({ block: "nearest" }), r.dataset.bagId ?? null;
}
const ft = {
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
function yt(s, t) {
  switch (t) {
    case "all":
      return !0;
    case "weapons":
      return s.category === "weapon";
    case "armor":
      return s.category === "armor" || Bl(s);
    default:
      return s.category === "ring" || Rl(s);
  }
}
const fo = fn, Es = (s) => nl(s) * Math.max(1, s.quantity);
function vt(s, t) {
  return s.category !== "key" ? "" : typeof s.keyDepth != "number" ? "Opens a lock on any floor." : s.keyDepth === t ? `For Floor ${s.keyDepth}: this floor.` : s.keyDepth < t ? `For Floor ${s.keyDepth}, behind you: it opens nothing here.` : `For Floor ${s.keyDepth}, further down.`;
}
const yo = (s) => !!s.questId && s.category !== "key", hs = (s) => !s.questId && s.category !== "key", vo = [
  { id: "tools", label: "Class tools", icon: "crown" },
  { id: "potions", label: "Potions", icon: "potion" },
  { id: "scrolls", label: "Scrolls", icon: "scroll" },
  { id: "larder", label: "Food and oil", icon: "food" },
  { id: "throwing", label: "Throwing and seeds", icon: "target" },
  { id: "curios", label: "Curios", icon: "spark" },
  { id: "keys", label: "Keys", icon: "key" },
  { id: "quest", label: "Quest", icon: "chat" }
];
function ko(s) {
  return yo(s) ? "quest" : s.category === "key" ? "keys" : Fl.has(s.templateId) ? "tools" : _t(s) ?? (s.category === "potion" ? "potions" : s.category === "scroll" ? "scrolls" : "curios");
}
const No = {
  weapon: "sword",
  armor: "shield",
  head: "helmet",
  hands: "gloves",
  feet: "boots",
  ring: "ring",
  ring2: "ring",
  trinket: "trinket",
  trinket2: "trinket"
}, wo = ({ hero: s }) => {
  const [t, l] = N.useState(null), d = Bt.map((a) => s.equipment[a]?.templateId ?? "").join();
  return N.useEffect(() => {
    let a = !0, i;
    return import("./shattered-chunk-itemThumbnails-kk3ATuHu.js").then((r) => {
      a && (i = r.requestHeroPreview(s, l));
    }).catch(() => {
    }), () => {
      a = !1, i?.();
    };
  }, [s, d]), /* @__PURE__ */ e.jsx("span", { className: "spd-hero-figure", "aria-hidden": "true", children: t && /* @__PURE__ */ e.jsx("img", { src: t, alt: "", draggable: !1 }) });
};
function aa(...s) {
  let t = 0, l = 0;
  for (const d of s) {
    const a = Ot(d);
    t += a.scrap, l += a.arcaneDust;
  }
  return `${t ? `, ${t} scrap` : ""}${l ? `, ${l} dust` : ""}`;
}
const Co = ({ item: s, hero: t, merchant: l, coop: d }) => {
  const a = d ? { scrap: 0, arcaneDust: 0 } : Ot(s), i = (t.salvageMaterials?.scrap ?? 0) + a.scrap, r = (t.salvageMaterials?.arcaneDust ?? 0) + a.arcaneDust;
  return /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", "data-testid": "salvage-compare", children: [
    "Salvage: ",
    Rs(s),
    "g",
    d ? "" : aa(s),
    ". ",
    Bs(s) ? "No merchant will take it." : `Sold to a merchant: ${zs(s, l) * Math.max(1, s.quantity)}g.`,
    a.scrap > 0 && ` Scrap would stand at ${i}/${Ws} toward +1 on a weapon or armor${i >= Ws ? ": enough" : ""}.`,
    a.arcaneDust > 0 && ` Dust at ${r}/${qs} toward new affixes${r >= qs ? ": enough" : ""}.`
  ] });
}, So = ({
  engine: s,
  onClose: t,
  onStartThrow: l,
  onStartZap: d,
  onCoopCommand: a,
  onRefresh: i,
  onOpenSwap: r
}) => {
  const c = s.state.hero, x = (Ie.selectedId && an(c, Ie.selectedId) ? Ie.selectedId : null) ?? c.inventory.find(es)?.id ?? c.equipment.weapon?.id ?? c.inventory[0]?.id ?? null, [m, h] = N.useState(x), [f, k] = N.useState(Ie.category), [$, y] = N.useState(Ie.quick), [j, I] = N.useState(Ie.rarity), [F, B] = N.useState(Ie.sort), [O, v] = N.useState(Ie.view), [R, q] = N.useState(Ie.search), [S, _] = N.useState(Ie.equipOpen), [W, Y] = N.useState(!1), [V, A] = N.useState(!1), [M, b] = N.useState(!1), [z, ye] = N.useState(Ie.tab), [U, le] = N.useState(null), [Re, ie] = N.useState(null), [ue, de] = N.useState(null), [H, ve] = N.useState(null), X = (n) => {
    h(n), le(null), Ve({ selectedId: n });
  }, Be = (n) => {
    ye(n), Ve({ tab: n });
    const g = m ? an(c, m) : void 0, P = (oe) => es(oe) === (n === "gear"), G = g && (P(g) || n === "gear" && Hn(c, g.id)) ? void 0 : c.inventory.find(P);
    G && !ue && X(G.id);
  }, Ae = (n) => {
    k(n), Ve({ category: n });
  }, Me = (n) => {
    y(n), Ve({ quick: n });
  }, Fe = (n) => {
    I(n), Ve({ rarity: n });
  }, te = (n) => {
    B(n), Ve({ sort: n });
  }, Pe = (n) => {
    v(n), Ve({ view: n });
  }, ts = (n) => {
    q(n), Ve({ search: n });
  }, ze = (n) => {
    _(n), Ve({ equipOpen: n });
  }, Ce = Ee.useRef(null), qe = Ee.useRef(null);
  Ee.useLayoutEffect(() => {
    Ce.current && (Ce.current.scrollTop = Ie.scrollTop), qe.current && (qe.current.scrollTop = Ie.scrollTop);
  }, []);
  const [Je] = N.useState(() => {
    const n = c.acquireSeq ?? 0;
    return Ie.seenSeq === null || Ie.seenSeq > n ? n : Ie.seenSeq;
  });
  N.useEffect(() => () => Ve({ seenSeq: c.acquireSeq ?? 0 }), [c]);
  const we = (n) => (n.acquired ?? 0) > Je, ke = (n) => Ve({ scrollTop: n.currentTarget.scrollTop }), ls = s.isInShop(), Ne = (n) => s.isItemIdentified(n), Te = s.packCapacity(), ce = Qn(c.inventory), pe = ce > Te, xe = (n, g) => {
    a ? a(n) : g(), i();
  }, Se = /* @__PURE__ */ new Map();
  for (const n of c.inventory) Se.set(n.id, s.evaluateItem(n));
  const _e = (n) => Se.get(n.id)?.verdict ?? "none", Ge = (n) => !!n.junk || _e(n) === "junk", ds = (n) => !!(n.enchant || n.glyph || n.edges?.length || n.affixes?.some((g) => Lt.get(g)?.tier !== "minor")), De = (n) => n.category === "weapon" || n.category === "armor" ? c.strength >= Ts(n) && !(n.cursed && n.cursedKnown) : n.maxCharges && n.templateId !== "spirit_bow" ? (n.charges ?? 0) > 0 : n.category !== "key" && n.category !== "misc", Xe = (n, g) => g === "none" || g === "new" && we(n) || g === "upgrades" && (_e(n) === "upgrade" || _e(n) === "potential") || g === "junk" && Ge(n) || g === "enchanted" && ds(n) || g === "works" && Pt(c, n, Ne).length > 0 || g === "usable" && De(n), o = { all: 0, weapons: 0, armor: 0, trinkets: 0 }, u = { none: 0, new: 0, upgrades: 0, works: 0, junk: 0, enchanted: 0, usable: 0 };
  for (const n of c.inventory) {
    if (es(n))
      for (const g of ["all", "weapons", "armor", "trinkets"]) yt(n, g) && o[g]++;
    if (hs(n))
      for (const g of ["new", "upgrades", "works", "junk", "enchanted", "usable"]) Xe(n, g) && u[g]++;
  }
  const w = R.trim().toLocaleLowerCase(), D = (n) => !w || `${s.getDisplayName(n)} ${za(n)} ${ps(n) ?? ""} ${Ne(n) ? Al(n) : ""}`.toLocaleLowerCase().includes(w), L = c.inventory.filter((n) => es(n) ? H ? !0 : !yt(n, f) || !Xe(n, $) || j !== "any" && ps(n) !== j ? !1 : D(n) : !1), ne = c.inventory.filter((n) => !es(n)), T = s.state.currentDepth, K = vo.map((n) => ({
    ...n,
    items: ne.filter((g) => ko(g) === n.id && (H || D(g) && ($ === "none" || hs(g) && Xe(g, $)))).sort((g, P) => +(P.keyDepth === T) - +(g.keyDepth === T) || (P.keyDepth ?? 0) - (g.keyDepth ?? 0) || +!!P.favorite - +!!g.favorite || s.getDisplayName(g).localeCompare(s.getDisplayName(P)))
  })).filter((n) => n.items.length > 0), fe = [...L].sort((n, g) => {
    const P = F === "category" ? tn(n) - tn(g) : 0;
    if (P) return P;
    const G = +!!g.favorite - +!!n.favorite;
    if (G) return G;
    const oe = s.getDisplayName(n).localeCompare(s.getDisplayName(g)), me = (ft[n.category] ?? 99) - (ft[g.category] ?? 99), Q = (ps(g) ? os[ps(g)].rank : -1) - (ps(n) ? os[ps(n)].rank : -1);
    switch (F) {
      case "name":
        return oe;
      case "value":
        return Es(g) - Es(n) || oe;
      case "rarity":
        return Q || me || oe;
      case "useful":
        return _a(Se.get(g.id)) - _a(Se.get(n.id)) || Q || oe;
      case "strength":
        return (Ts(n) || 99) - (Ts(g) || 99) || me || oe;
      case "newest":
        return (g.acquired ?? 0) - (n.acquired ?? 0);
      default:
        return me || Q || oe;
    }
  }), be = [], is = /* @__PURE__ */ new Map();
  for (const n of fe) {
    if (n.stackable || !xs(n) || H) {
      be.push({ item: n, count: 1, ids: [n.id] });
      continue;
    }
    const g = `${yl(n)}|${n.locked ? "L" : ""}${n.favorite ? "F" : ""}${n.junk ? "J" : ""}`, P = is.get(g);
    if (P)
      P.count++, P.ids.push(n.id);
    else {
      const G = { item: n, count: 1, ids: [n.id] };
      is.set(g, G), be.push(G);
    }
  }
  const Oe = [...be, ...K.flatMap((n) => n.items.map((g) => ({ item: g, count: 1, ids: [g.id] })))], $n = !H && F === "category" && f === "all", Vs = (n) => {
    const g = tn(be[n].item);
    return $n && (n === 0 || tn(be[n - 1].item) !== g) ? _l[g].label : null;
  }, se = ue !== null && !H, Ue = ue ? c.inventory.filter((n) => ue.has(n.id)) : [], Ns = (z === "supplies" ? Oe.slice(be.length).filter((n) => hs(n.item)) : be).flatMap((n) => n.ids), In = new Set(Oe.flatMap((n) => n.ids)), Tn = Ns.length > 0 && Ns.every((n) => ue?.has(n)), re = (n) => n.every((g) => ue?.has(g)), ge = (n) => {
    const g = new Set(ue ?? []), P = n.every((G) => g.has(G));
    for (const G of n) P ? g.delete(G) : (!an(c, G) || hs(an(c, G))) && g.add(G);
    de(g);
  }, $e = () => {
    ts(""), Ae("all"), Me("none"), Fe("any");
  }, ws = () => {
    de(null), $ === "junk" && Me("none");
  }, Ze = !!R || f !== "all" || $ !== "none" || j !== "any", gs = vl(c, s.evalCtx), Qs = () => {
    $e(), y("junk"), de(new Set(gs)), Y(!1);
  }, Cs = kl(c), p = Cs.find((n) => n?.id === m) ?? c.inventory.find((n) => n.id === m) ?? (H ? void 0 : Oe[0]?.item ?? Cs[0]), E = !!(p && Cs.some((n) => n?.id === p.id)), je = p ? Oe.find((n) => n.ids.includes(p.id)) : void 0, J = p && !E ? Se.get(p.id) ?? s.evaluateItem(p) : void 0, he = s.groundItemsHere(), [Fs, Dn] = N.useState(null), Z = he.find((n) => n.id === Fs) ?? he[0], js = Nl(c, he), Js = !!(Z && js.some((n) => n.id === Z.id)), Ps = c.inventory.filter((n) => es(n) && Ge(n) && !n.locked && !n.favorite && !cs(n)).sort((n, g) => Es(n) - Es(g))[0], _s = !!(Z && es(Z)), En = _s && !Ps ? Rt(c, s.evalCtx) : null, Rn = Ee.useRef(null), Xs = Ee.useRef(null), ma = Ee.useRef(null), Bn = Ee.useRef(!1), Os = !!(W && p && !H), An = () => {
    Xs.current = document.activeElement instanceof HTMLElement ? document.activeElement : null, Y(!0);
  }, ua = (n) => {
    X(n), An();
  };
  Ee.useLayoutEffect(() => {
    if (Os) {
      const n = Rn.current;
      n?.getClientRects().length && (Bn.current = !0, n.focus({ preventScroll: !0 }));
    } else if (Xs.current) {
      const n = Xs.current;
      Xs.current = null, Bn.current && (Bn.current = !1, (n.getClientRects().length ? n : ma.current)?.focus({ preventScroll: !0 }));
    }
  }, [Os]);
  const xa = () => {
    Y(!1);
  }, ga = (n) => {
    const g = Oe.findIndex((G) => G.ids.includes(n)), P = Oe[g]?.ids.find((G) => G !== n);
    X(P ?? (Oe[g + 1] ?? Oe[g - 1])?.item.id ?? null), Y(!1);
  }, ja = (n, g, P) => {
    se || n.ctrlKey || n.metaKey ? (X(g), ge(P)) : ua(g);
  }, ba = (n, g, P) => {
    n.preventDefault(), !H && (X(g), ge(P));
  }, Fn = (n) => H ? n.id === H.scrollId ? !1 : H.kind === "upgrade" ? n.category === "weapon" || n.category === "armor" || n.category === "ring" || n.category === "wand" : H.kind === "rune" ? Pl(n) === null : !s.isItemIdentified(n) : !0, fa = (n) => {
    const g = Hn(c, n.id);
    if (g) {
      if (a) {
        a({ type: "unequip_slot", slot: g });
        return;
      }
      s.unequipSlot(g), X(n.id), i();
    }
  }, ml = (n) => {
    if (Mt.includes(n.templateId)) {
      ve({ scrollId: n.id, kind: "rune" }), Be("gear"), Y(!1);
      return;
    }
    if (n.category === "scroll" && (n.templateId === "scroll_upgrade" || n.templateId === "scroll_identify")) {
      ve({
        scrollId: n.id,
        kind: n.templateId === "scroll_upgrade" ? "upgrade" : "identify"
      });
      const P = (G) => G.id !== n.id && !Ne(G);
      Be(n.templateId === "scroll_identify" && !c.inventory.some((G) => es(G) && P(G)) && ne.some(P) ? "supplies" : "gear"), Y(!1);
      return;
    }
    const g = fo(n) && !Hn(c, n.id);
    if (a) {
      g ? a({ type: "equip_item", itemId: n.id }) : (a({ type: "use_item", itemId: n.id }), t());
      return;
    }
    s.useItem(n.id), i(), g ? X(n.id) : t();
  }, Ss = (n, g) => {
    const P = Mn(n, g);
    n.maxCharges && n.templateId !== "spirit_bow" && (P.kind === "zap" || P.kind === "cloak" || Oa.has(n.templateId)) && (n.charges ?? 0) <= 0 || P.kind !== "none" && (P.kind === "unequip" ? fa(n) : P.kind === "zap" ? (d(n.id), t()) : P.kind === "throw" ? (l(n.id), t()) : P.kind === "cloak" ? (a ? a({ type: "activate_cloak" }) : (s.activateCloak(), i()), t()) : ml(n));
  }, ya = (n) => {
    if (!(!H || !Fn(n))) {
      if (a) {
        a({ type: "use_item", itemId: H.scrollId, targetItemId: n.id }), ve(null), t();
        return;
      }
      s.useItem(H.scrollId, n.id), ve(null), i(), t();
    }
  }, va = (n, g) => {
    const P = c.quickslots[n];
    a && a({ type: "set_quickslot", index: n, itemId: P === g ? "" : g }), P === g ? s.setQuickslot(n, null) : (c.quickslots.forEach((G, oe) => {
      G === g && oe !== n && s.setQuickslot(oe, null);
    }), s.setQuickslot(n, g)), i();
  }, $s = (n, g) => {
    const P = !n[g];
    xe({ type: "item_mark", itemId: n.id, mark: g, on: P }, () => s.setItemMark(n.id, g, P));
  }, Pn = (n) => {
    ga(n[0]), xe({ type: "salvage_items", itemIds: n }, () => s.salvageItems(n));
  }, ul = (n) => {
    U === n.id ? le(null) : ln(c, [n], s.evalCtx, "salvage").doubts.length ? le(n.id) : Pn([n.id]);
  }, _n = (n, g = !1) => {
    ga(n.id), xe({ type: "drop_item", itemId: n.id, ...g ? { cache: g } : {} }, () => s.dropItem(n.id, g));
  }, ka = (n, g) => {
    ws(), X(null), g === "sell" ? xe({ type: "sell_items", itemIds: n, bulk: !1 }, () => s.sellItems(n, !1)) : xe({ type: "salvage_items", itemIds: n }, () => s.salvageItems(n));
  }, Na = (n, g) => {
    for (const P of Ue)
      n === "junk" && P.locked || !!P[n] !== g && xe({ type: "item_mark", itemId: P.id, mark: n, on: g }, () => s.setItemMark(P.id, n, g));
  }, wa = (n) => {
    for (const g of n) xe({ type: "pickup_ground", groundItemId: g.id }, () => s.pickupGroundItem(g.id));
  }, Zs = (n, g) => {
    Z && (xe({ type: "swap_ground", groundItemId: Z.id, dropItemId: n, mode: g }, () => s.swapGroundItem(Z.id, n, g)), X(Z.id));
  }, On = p?.category === "wand" ? wl(c, p.id, s.getVisibleEnemies()) : null, Ye = p ? Mn(p, E) : null, Ca = !!(p && (!E && (p.category === "weapon" || !fn(p)) && p.category !== "key" || E && Ye?.kind !== "unequip")), Sa = Ee.useRef(null), $a = Ee.useRef(null), Ia = (n) => {
    const g = Sa.current;
    if (!g || H || n.defaultPrevented || n.ctrlKey || n.metaKey || n.altKey) return;
    const P = n.target instanceof Element ? n.target : null;
    if (P?.closest('input, textarea, select, [contenteditable="true"]')) return;
    const G = P?.closest("[data-bag-id]"), oe = !!$a.current?.getClientRects().length;
    if (n.key === "Enter") {
      if (!p || se || P?.closest("button, a") && !(G && oe)) return;
      n.preventDefault(), n.repeat || Ss(p, E);
      return;
    }
    if (n.key.startsWith("Arrow")) {
      if (Os && !g.querySelector(".spd-inv-left [data-bag-id]")?.checkVisibility({ visibilityProperty: !0 })) return;
      const rs = bo(g, n.key, p?.id);
      rs && (n.preventDefault(), X(rs));
      return;
    }
    if (n.key === " ") {
      if (se || !G || !p || E) return;
      n.preventDefault(), ge(je?.ids ?? [p.id]);
      return;
    }
    if (n.repeat) return;
    const me = n.key.toLowerCase(), Q = p && !se ? p : void 0, Ke = Q && !Q.questId && Q.category !== "key";
    if (me === "t" && gs.length > 0 && !se) Qs();
    else if (me === "l" && se && Ue.length) Na("locked", !Ue.every((rs) => rs.locked));
    else if (me === "l" && Ke) $s(Q, "locked");
    else if (me === "f" && Ke) $s(Q, "favorite");
    else if (me === "j" && Ke && !E && !Q.locked) $s(Q, "junk");
    else if (me === "x" && Q && !E && !cs(Q))
      U === Q.id ? Pn([Q.id]) : (An(), le(Q.id));
    else if (me === "delete" && Q && !E && !Q.locked && !Q.questId) _n(Q);
    else if (/^[1-4]$/.test(me) && Q && Ca) va(Number(me) - 1, Q.id);
    else return;
    n.preventDefault();
  }, Ta = Ee.useRef(Ia);
  Ta.current = Ia, N.useEffect(() => {
    const n = (g) => Ta.current(g);
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
  const Da = (n) => {
    const g = c.quickslots.indexOf(n);
    return g >= 0 ? g + 1 : null;
  }, Ea = (n) => {
    if (n.category === "weapon") {
      const g = Ol(Ne(n) ? n : { ...n, level: 0 });
      return `${g.min}–${g.max} dmg`;
    }
    if (n.category === "armor") {
      const g = Ll(Ne(n) ? n : { ...n, level: 0 });
      return `${g.min}–${g.max} DR`;
    }
    return n.maxCharges ? `${n.charges ?? 0}/${n.maxCharges} charges` : n.quantity > 1 ? `×${n.quantity}` : za(n);
  }, en = !!(p && p.maxCharges && p.templateId !== "spirit_bow" && (Ye?.kind === "zap" || Ye?.kind === "cloak" || Oa.has(p.templateId)) && (p.charges ?? 0) <= 0), xl = typeof window < "u" && window.matchMedia?.("(pointer: coarse)").matches, sn = (n) => La(c, n), gl = (n, g) => {
    const P = Ne(n), G = n.category === "weapon" || n.category === "armor" ? Ts(n) : null, oe = G !== null && c.strength < G, me = Da(n.id);
    return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      oe ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tl spd-badge-heavy", title: `Needs ${G} strength`, children: [
        /* @__PURE__ */ e.jsx(C, { name: "strength", size: 10 }),
        G
      ] }) : P ? we(n) ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-tl spd-badge-new", children: "New" }) : null : /* @__PURE__ */ e.jsx("span", { className: "spd-badge-tl spd-badge-unid", children: "?" }),
      g > 1 ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr", children: [
        "×",
        g
      ] }) : n.level > 0 && P ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr spd-badge-lvl", children: [
        "+",
        n.level
      ] }) : Number.isFinite(sn(n)) ? /* @__PURE__ */ e.jsxs("span", { className: `spd-badge-tr ${Ml(c.inventory, n.templateId) >= sn(n) ? "spd-badge-full" : ""}`, children: [
        n.quantity,
        "/",
        sn(n)
      ] }) : n.category === "key" && Ha(n) ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr", children: [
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
      n.cursed && n.cursedKnown ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-bl spd-badge-curse", children: /* @__PURE__ */ e.jsx(C, { name: "skull", size: 11 }) }) : P && (n.enchant || n.glyph) ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-bl spd-badge-ench", children: "✦" }) : null,
      me !== null ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-br spd-badge-qs", children: me }) : n.locked ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-br spd-badge-mark", title: "Protected", children: /* @__PURE__ */ e.jsx(C, { name: "lock", size: 11 }) }) : n.favorite ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-br spd-badge-mark", title: "Favourite", children: "★" }) : null
    ] });
  }, Ra = (n, g, P, G = !1) => {
    const oe = s.getItemDisplayColor(n), me = Fn(n), Q = s.getDisplayName(n), Ke = n.junk ? "junk" : _e(n), rs = ps(n), Aa = sn(n), Fa = Ha(n), Pa = n.category === "key" && (n.keyDepth === void 0 || n.keyDepth === T), bl = n.category === "key" && typeof n.keyDepth == "number" && n.keyDepth < T, fl = Number.isFinite(Aa) ? `, ${n.quantity} of ${Aa}` : n.quantity > 1 ? `, ${n.quantity}` : "";
    return /* @__PURE__ */ e.jsxs(
      "button",
      {
        "data-bag-id": n.id,
        "aria-pressed": se ? re(P) : p?.id === n.id,
        onContextMenu: (Ln) => {
          hs(n) && ba(Ln, n.id, P);
        },
        disabled: !!(H && !me) || se && !hs(n),
        "aria-label": `${Q}${g > 1 ? `, ${g} identical` : fl}${Fa ? `, ${Fa}${Pa ? ", this floor" : ""}` : ""}${rs ? `, ${os[rs].name}` : ""}${Ke !== "none" ? `, ${rn[Ke].label}` : ""}`,
        title: n.category === "key" ? `${Q}: ${vt(n, T)}` : `${Q}: ${xl ? "double-tap" : "double-click"} to ${Mn(n, !1).label}`,
        style: ss(n),
        className: `spd-item-card ${G ? "spd-pouch-card" : ""} ${Pa ? "spd-pouch-here" : ""} ${bl ? "spd-pouch-stale" : ""} ${Ne(n) ? "" : "spd-card-unid"} ${rs ? `spd-has-rar spd-rar-card-${rs}` : ""} ${p?.id === n.id ? "selected" : ""} ${se && re(P) ? "spd-picked" : ""} ${H ? me ? "spd-target-eligible" : "spd-target-dim" : ""} ${n.cursed && n.cursedKnown ? "spd-cursed" : ""} ${Ke === "junk" ? "spd-card-junk" : ""}`,
        onClick: (Ln) => {
          H ? ya(n) : ja(Ln, n.id, P);
        },
        onDoubleClick: () => {
          !H && !se && Ss(n, !1);
        },
        children: [
          /* @__PURE__ */ e.jsxs("span", { className: "spd-card-visual", style: { "--item-col": oe }, children: [
            /* @__PURE__ */ e.jsx(Le, { item: n, displayColor: oe, size: 34 }),
            gl(n, g),
            se && hs(n) && /* @__PURE__ */ e.jsx("span", { className: "spd-pick-mark", "aria-hidden": "true", children: re(P) && "✓" }),
            Ke !== "none" && /* @__PURE__ */ e.jsx("span", { className: `spd-card-verdict spd-verdict-${rn[Ke].tone}`, "aria-hidden": "true", title: rn[Ke].label, children: rn[Ke].glyph })
          ] }),
          /* @__PURE__ */ e.jsx("span", { className: "spd-card-name", children: Q })
        ]
      },
      n.id
    );
  }, Ba = f !== "all" || !!R || j !== "any" || ["works", "enchanted", "usable"].includes($), Is = c.salvageMaterials, nn = (n) => Ue.filter((g) => es(g) === n).length, jl = ne.some((n) => hs(n) && we(n));
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: t, children: /* @__PURE__ */ e.jsxs("div", { className: `spd-modal spd-inv-modal ${se ? "spd-picking" : ""} ${H ? "spd-upgrading" : ""}`, ref: Sa, onClick: (n) => n.stopPropagation(), onKeyDown: (n) => {
    if (n.key === "Escape" && se) {
      n.stopPropagation(), n.preventDefault(), ws();
      return;
    }
    n.key === "Escape" && Os && Rn.current?.getClientRects().length && (n.stopPropagation(), n.preventDefault(), xa());
  }, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head spd-inv-head", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-head-main", children: [
        /* @__PURE__ */ e.jsxs("h3", { children: [
          /* @__PURE__ */ e.jsx(C, { name: "bag", size: 18 }),
          " Backpack"
        ] }),
        /* @__PURE__ */ e.jsxs(
          "span",
          {
            className: `spd-pack-meter ${pe ? "spd-pack-over" : ce >= Te - 2 ? "spd-pack-tight" : ""}`,
            role: "img",
            "aria-label": `Backpack ${ce} of ${Te} slots${pe ? ", over the limit: new pickups wait on the floor" : ""}`,
            title: "Spare gear, wands and artifacts take a slot each. Worn gear and everything in the pouches take none.",
            children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-pack-track", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx("span", { className: "spd-pack-fill", style: { width: `${Math.min(100, ce / Te * 100)}%` } }) }),
              /* @__PURE__ */ e.jsxs("span", { "aria-hidden": "true", children: [
                ce,
                "/",
                Te
              ] })
            ]
          }
        ),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-pill-badge spd-inv-hp", role: "img", "aria-label": `Health ${c.hp} of ${c.maxHp}${c.shield > 0 ? `, shield ${c.shield}` : ""}`, children: [
          /* @__PURE__ */ e.jsx("span", { className: "spd-inv-hp-track", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx("span", { className: "spd-inv-hp-fill", style: { width: `${Math.max(0, Math.min(100, c.hp / Math.max(1, c.maxHp) * 100))}%` } }) }),
          /* @__PURE__ */ e.jsxs("span", { "aria-hidden": "true", children: [
            c.hp,
            "/",
            c.maxHp,
            c.shield > 0 ? ` +${c.shield}` : ""
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-pill-badge spd-inv-str", title: "Strength", children: [
          /* @__PURE__ */ e.jsx(C, { name: "strength", size: 14 }),
          " ",
          c.strength
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-pill-badge spd-pill-gold", children: [
          /* @__PURE__ */ e.jsx(C, { name: "gold", size: 14 }),
          " ",
          c.gold,
          "g"
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", ref: ma, onClick: t, "aria-label": "Close backpack", children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " ",
        /* @__PURE__ */ e.jsx("span", { className: "spd-hide-narrow", children: "Close" })
      ] })
    ] }),
    H && /* @__PURE__ */ e.jsxs("div", { className: "spd-scroll-banner", children: [
      /* @__PURE__ */ e.jsxs("span", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "spark", size: 14 }),
        " ",
        /* @__PURE__ */ e.jsx("b", { children: H.kind === "upgrade" ? "Pick a weapon, armor, ring or wand to upgrade (+1):" : H.kind === "rune" ? "Pick a weapon or armor to set the rune into:" : "Pick an unread item to identify:" })
      ] }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => ve(null), children: "Cancel" })
    ] }),
    !H && Z && /* @__PURE__ */ e.jsxs("div", { className: "spd-ground-banner", role: "status", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-ground-what", children: [
        /* @__PURE__ */ e.jsx(C, { name: Js ? "bag" : "warning", size: 14 }),
        " ",
        Js ? "On the floor here:" : _s ? "Bag full. On the floor:" : "Pouch full. On the floor:",
        " ",
        he.length > 1 ? /* @__PURE__ */ e.jsx("select", { "aria-label": "Item on the floor", value: Z.id, onChange: (n) => Dn(n.target.value), children: he.map((n) => /* @__PURE__ */ e.jsx("option", { value: n.id, children: s.getDisplayName(n) }, n.id)) }) : /* @__PURE__ */ e.jsx("b", { style: ss(Z), className: "spd-rar-name", children: s.getDisplayName(Z) }),
        " ",
        /* @__PURE__ */ e.jsx(Hs, { item: Z, compact: !0 })
      ] }),
      Js ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", "data-testid": "bag-take", onClick: () => wa([Z]), children: "Take it" }),
        js.length > 1 && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", "data-testid": "bag-take-all", onClick: () => wa(js), children: [
          "Take ",
          js.length === he.length ? "all" : "",
          " ",
          js.length
        ] })
      ] }) : _s ? Ps ? /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", onClick: () => Zs(Ps.id, "salvage"), children: [
        "Take it, salvage ",
        s.getDisplayName(Ps),
        " (+",
        Rs(Ps),
        "g)"
      ] }) : En ? /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => Zs(En.id, "drop"), children: [
        "Take it, leave ",
        s.getDisplayName(En),
        " here"
      ] }) : /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Pick an item below, then “Swap” in its details." }) : /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
        "You carry all ",
        La(c, Z),
        " the pouch holds. Use one to make room."
      ] }),
      !cs(Z) && /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: "spd-btn",
          "data-testid": "bag-salvage-ground",
          "aria-label": `Salvage ${s.getDisplayName(Z)} from the floor for ${Rs(Z)} gold`,
          onClick: () => {
            if (Re !== Z.id) return ie(Z.id);
            ie(null), xe({ type: "salvage_ground", groundItemId: Z.id }, () => s.salvageGroundItem(Z.id));
          },
          children: [
            /* @__PURE__ */ e.jsx(C, { name: "salvage", size: 14 }),
            " ",
            Re === Z.id ? "Sure? " : "",
            "Salvage it (+",
            Rs(Z),
            "g)"
          ]
        }
      ),
      r && _s && Cl(c) <= 0 && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "data-testid": "open-swap", onClick: r, children: "Compare & swap…" })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-layout", "data-tab": z, children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-left", ref: qe, onScroll: ke, children: [
        /* @__PURE__ */ e.jsxs("div", { className: "tw-tabs spd-bag-tabs", role: "group", "aria-label": "Show", children: [
          /* @__PURE__ */ e.jsxs("button", { className: `tw-tab ${z === "gear" ? "active" : ""}`, "aria-pressed": z === "gear", "data-testid": "bag-tab-gear", onClick: () => Be("gear"), children: [
            "Gear ",
            /* @__PURE__ */ e.jsx("span", { className: "tw-tab-n", children: se && nn(!0) ? `✓${nn(!0)}` : `${ce}/${Te}` })
          ] }),
          /* @__PURE__ */ e.jsxs("button", { className: `tw-tab ${z === "supplies" ? "active" : ""}`, "aria-pressed": z === "supplies", "data-testid": "bag-tab-supplies", onClick: () => Be("supplies"), children: [
            "Supplies ",
            /* @__PURE__ */ e.jsx("span", { className: "tw-tab-n", children: se && nn(!1) ? `✓${nn(!1)}` : ne.length }),
            jl && z === "gear" && !se && /* @__PURE__ */ e.jsx("span", { className: "spd-tab-new", children: "New" })
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("section", { className: "spd-worn", "aria-label": "Worn", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "spd-equip-row", role: "group", "aria-label": "Equipped", children: [
            /* @__PURE__ */ e.jsx(wo, { hero: c }),
            Bt.map((n) => {
              const g = c.equipment[n], P = g ? Fn(g) : !1, G = g && (n === "weapon" || n === "armor") && c.strength < Ts(g);
              return /* @__PURE__ */ e.jsxs(
                "button",
                {
                  "aria-pressed": !!(g && p?.id === g.id),
                  "aria-label": g ? `Worn, ${zn[n]}: ${s.getDisplayName(g)}${G ? ", too heavy" : ""}` : `${zn[n]}: nothing worn`,
                  disabled: !g || se || !!(H && !P),
                  "data-bag-id": g?.id,
                  style: g ? ss(g) : void 0,
                  className: `spd-equip-card spd-slot-${n} ${g && p?.id === g.id ? "selected" : ""} ${H ? P ? "spd-target-eligible" : "spd-target-dim" : ""} ${g?.cursed && g.cursedKnown ? "spd-cursed" : ""}`,
                  onClick: () => {
                    g && (H ? ya(g) : ua(g.id));
                  },
                  onDoubleClick: () => {
                    g && !H && Ss(g, !0);
                  },
                  children: [
                    /* @__PURE__ */ e.jsxs("span", { className: "tw-slot", children: [
                      g ? /* @__PURE__ */ e.jsx(Le, { item: g, displayColor: s.getItemDisplayColor(g), size: 34 }) : /* @__PURE__ */ e.jsx(C, { name: No[n], size: 22, className: "spd-slot-empty" }),
                      g && g.level > 0 && Ne(g) && /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr spd-badge-lvl", children: [
                        "+",
                        g.level
                      ] }),
                      g?.maxCharges ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr spd-badge-chg", children: [
                        g.charges ?? 0,
                        "/",
                        g.maxCharges
                      ] }) : null,
                      G && /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-bl spd-badge-heavy", title: "Too heavy for you", children: [
                        /* @__PURE__ */ e.jsx(C, { name: "strength", size: 10 }),
                        Ts(g)
                      ] })
                    ] }),
                    /* @__PURE__ */ e.jsxs("span", { className: "spd-equip-info", children: [
                      /* @__PURE__ */ e.jsx("span", { className: "spd-equip-name spd-rar-name", children: g ? s.getDisplayName(g) : zn[n] }),
                      g && H?.kind === "upgrade" && Ne(g) && P && /* @__PURE__ */ e.jsx("span", { className: "spd-equip-sub", children: At(c, g).join(" · ") })
                    ] })
                  ]
                },
                n
              );
            })
          ] }),
          /* @__PURE__ */ e.jsx(Sl, { hero: c }),
          S && !H && !a && /* @__PURE__ */ e.jsx($l, { engine: s, onChange: i })
        ] }),
        /* @__PURE__ */ e.jsxs("section", { className: "spd-bag", "aria-label": "Gear bag", children: [
          /* @__PURE__ */ e.jsx("div", { className: "spd-inv-results", children: H ? /* @__PURE__ */ e.jsx("span", { children: "Choose an item" }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            [["new", "New"], ["upgrades", "Upgrades"], ["junk", "Junk"]].filter(([n]) => $ === n || u[n] > 0 && (n !== "junk" || gs.length === 0)).map(([n, g]) => /* @__PURE__ */ e.jsxs("button", { "aria-pressed": $ === n, className: `spd-chip-btn spd-quick ${$ === n ? "active" : ""}`, onClick: () => Me($ === n ? "none" : n), children: [
              g,
              " ",
              /* @__PURE__ */ e.jsx("span", { className: "spd-tab-count", children: u[n] })
            ] }, n)),
            /* @__PURE__ */ e.jsxs("span", { className: Ze ? "" : "spd-sr-only", role: "status", children: [
              L.length,
              " ",
              L.length === 1 ? "item" : "items"
            ] }),
            Ze && /* @__PURE__ */ e.jsx("button", { className: "spd-inv-clear", onClick: $e, children: "Clear filters" }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-inv-many", children: [
              !se && gs.length > 0 && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", "data-testid": "bag-tidy", title: "Pick out the junk, ready to salvage", onClick: Qs, children: [
                /* @__PURE__ */ e.jsx(C, { name: "salvage", size: 14 }),
                " Tidy up ",
                gs.length
              ] }),
              !se && Oe.length > 0 && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "data-testid": "bag-select", title: "Pick several items at once. Holding one down does the same.", onClick: () => {
                de(/* @__PURE__ */ new Set()), Y(!1);
              }, children: "Select" }),
              /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${V || Ba ? "active" : ""}`, "aria-expanded": V, "aria-controls": "spd-inv-tool-options", onClick: () => A(!V), children: [
                "Options",
                Ba ? " •" : "",
                " ",
                /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: V ? "▴" : "▾" })
              ] })
            ] })
          ] }) }),
          V && !H && /* @__PURE__ */ e.jsxs("div", { className: "spd-bag-options", id: "spd-inv-tool-options", children: [
            /* @__PURE__ */ e.jsxs("label", { className: "spd-inv-search", children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-sr-only", children: "Search backpack" }),
              /* @__PURE__ */ e.jsx("input", { type: "search", value: R, placeholder: "Search items, or fire, dark, crit…", onChange: (n) => ts(n.target.value) })
            ] }),
            /* @__PURE__ */ e.jsxs("select", { value: F, onChange: (n) => te(n.target.value), "aria-label": "Sort by", children: [
              /* @__PURE__ */ e.jsx("option", { value: "category", children: "Sort: Type" }),
              /* @__PURE__ */ e.jsx("option", { value: "rarity", children: "Sort: Rarity" }),
              /* @__PURE__ */ e.jsx("option", { value: "useful", children: "Sort: Usefulness" }),
              /* @__PURE__ */ e.jsx("option", { value: "value", children: "Sort: Value" }),
              /* @__PURE__ */ e.jsx("option", { value: "strength", children: "Sort: Strength" }),
              /* @__PURE__ */ e.jsx("option", { value: "newest", children: "Sort: Newest" }),
              /* @__PURE__ */ e.jsx("option", { value: "name", children: "Sort: Name" })
            ] }),
            /* @__PURE__ */ e.jsxs("select", { value: j, onChange: (n) => Fe(n.target.value), "aria-label": "Filter by rarity", children: [
              /* @__PURE__ */ e.jsx("option", { value: "any", children: "Any rarity" }),
              Il.map((n) => /* @__PURE__ */ e.jsxs("option", { value: n, children: [
                os[n].glyph,
                " ",
                os[n].name
              ] }, n))
            ] }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-quick-filters", role: "group", "aria-label": "Show only", children: [
              [["weapons", "Weapons"], ["armor", "Armor"], ["trinkets", "Rings, wands, trinkets"]].map(([n, g]) => /* @__PURE__ */ e.jsxs("button", { "aria-pressed": f === n, className: `spd-chip-btn spd-quick ${f === n ? "active" : ""}`, onClick: () => Ae(f === n ? "all" : n), children: [
                g,
                " ",
                /* @__PURE__ */ e.jsx("span", { className: "spd-tab-count", children: o[n] })
              ] }, n)),
              [["works", "Fits my gear"], ["enchanted", "Special"], ["usable", "Usable now"]].map(([n, g]) => /* @__PURE__ */ e.jsxs("button", { "aria-pressed": $ === n, className: `spd-chip-btn spd-quick ${$ === n ? "active" : ""}`, onClick: () => Me($ === n ? "none" : n), children: [
                g,
                " ",
                /* @__PURE__ */ e.jsx("span", { className: "spd-tab-count", children: u[n] })
              ] }, n))
            ] }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-bag-options-row", children: [
              /* @__PURE__ */ e.jsxs("div", { className: "spd-view-toggle", role: "group", "aria-label": "View", children: [
                /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-icon ${O === "grid" ? "active" : ""}`, "aria-pressed": O === "grid", "aria-label": "Grid view", onClick: () => Pe("grid"), children: /* @__PURE__ */ e.jsx(C, { name: "grid", size: 16 }) }),
                /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-icon ${O === "list" ? "active" : ""}`, "aria-pressed": O === "list", "aria-label": "List view", onClick: () => Pe("list"), children: /* @__PURE__ */ e.jsx(C, { name: "list", size: 16 }) })
              ] }),
              !a && /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${S ? "active" : ""}`, "aria-pressed": S, onClick: () => ze(!S), children: "Sets" }),
              /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${M || c.autoSalvage?.enabled ? "active" : ""}`, "aria-expanded": M, "aria-label": "Auto-salvage and pickup rules", onClick: () => b(!M), children: [
                "Pickup rules",
                c.autoSalvage?.enabled ? " •" : ""
              ] })
            ] }),
            M && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              /* @__PURE__ */ e.jsx(Tl, { rules: c.autoSalvage, onChange: (n) => xe({ type: "auto_salvage", rules: n }, () => s.setAutoSalvage(n)) }),
              /* @__PURE__ */ e.jsx(Dl, { rules: c.autoPickup, onChange: (n) => xe({ type: "auto_pickup", rules: n }, () => s.setAutoPickup(n)) })
            ] })
          ] }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid-scroll", ref: Ce, onScroll: ke, children: be.length === 0 && (Ze || O === "list") ? /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-empty", children: [
            ce === 0 ? "No spare gear in the bag." : "Nothing in the bag matches.",
            " ",
            Ze && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: $e, children: "Clear filters" })
          ] }) : O === "list" && !H ? /* @__PURE__ */ e.jsx("ul", { className: "spd-inv-list", "aria-label": "Backpack items", children: be.map(({ item: n, count: g, ids: P }, G) => {
            const oe = _e(n), me = Vs(G);
            return /* @__PURE__ */ e.jsxs(Ee.Fragment, { children: [
              me && /* @__PURE__ */ e.jsx("li", { className: "spd-shelf", children: me }),
              /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsxs(
                "button",
                {
                  "data-bag-id": n.id,
                  "aria-pressed": se ? re(P) : p?.id === n.id,
                  onContextMenu: (Q) => ba(Q, n.id, P),
                  className: `spd-inv-row ${p?.id === n.id ? "selected" : ""} ${se && re(P) ? "spd-picked" : ""} ${n.cursed && n.cursedKnown ? "spd-cursed" : ""}`,
                  style: ss(n),
                  onClick: (Q) => ja(Q, n.id, P),
                  onDoubleClick: () => {
                    se || Ss(n, !1);
                  },
                  children: [
                    /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Le, { item: n, displayColor: s.getItemDisplayColor(n), size: 22 }) }),
                    /* @__PURE__ */ e.jsxs("span", { className: "spd-row-main", children: [
                      /* @__PURE__ */ e.jsxs("span", { className: "spd-row-name spd-rar-name", children: [
                        s.getDisplayName(n),
                        g > 1 ? ` ×${g}` : n.quantity > 1 ? ` ×${n.quantity}` : ""
                      ] }),
                      /* @__PURE__ */ e.jsxs("span", { className: "spd-row-sub", children: [
                        /* @__PURE__ */ e.jsx(Hs, { item: n, compact: !0 }),
                        " ",
                        Ea(n),
                        !Ne(n) && xs(n) ? " · unidentified" : ""
                      ] })
                    ] }),
                    /* @__PURE__ */ e.jsxs("span", { className: "spd-row-side", children: [
                      n.locked && /* @__PURE__ */ e.jsx("span", { title: "Protected", "aria-label": "Protected", children: /* @__PURE__ */ e.jsx(C, { name: "lock", size: 13 }) }),
                      n.favorite && /* @__PURE__ */ e.jsx("span", { title: "Favourite", "aria-label": "Favourite", children: "★" }),
                      /* @__PURE__ */ e.jsx(Jn, { verdict: n.junk && oe !== "junk" ? "junk" : oe, compact: !0 }),
                      /* @__PURE__ */ e.jsxs("span", { className: "spd-row-val", children: [
                        Es(n),
                        "g"
                      ] })
                    ] }),
                    se && /* @__PURE__ */ e.jsx("span", { className: "spd-pick-mark", "aria-hidden": "true", children: re(P) && "✓" })
                  ]
                }
              ) })
            ] }, n.id);
          }) }) : /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-grid", children: [
            be.map(({ item: n, count: g, ids: P }, G) => {
              const oe = Vs(G);
              return /* @__PURE__ */ e.jsxs(Ee.Fragment, { children: [
                oe && /* @__PURE__ */ e.jsx("h4", { className: "spd-shelf", children: oe }),
                Ra(n, g, P)
              ] }, n.id);
            }),
            !H && !Ze && Array.from({ length: Math.max(0, Te - ce) }, (n, g) => /* @__PURE__ */ e.jsx("span", { className: "tw-well", "aria-hidden": "true" }, `free-${g}`))
          ] }) })
        ] }),
        /* @__PURE__ */ e.jsxs("section", { className: "spd-pouch", "aria-label": "Pouches: no slots used", children: [
          K.map((n) => /* @__PURE__ */ e.jsxs("div", { className: "spd-pouch-group", role: "group", "aria-label": n.label, children: [
            /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-label", children: [
              /* @__PURE__ */ e.jsx(C, { name: n.icon, size: 14 }),
              " ",
              n.label
            ] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-pouch-items", children: n.items.map((g) => Ra(g, 1, [g.id], !0)) })
          ] }, n.id)),
          !Ze && !!(Is?.scrap || Is?.arcaneDust) && /* @__PURE__ */ e.jsxs("div", { className: "spd-pouch-group", role: "group", "aria-label": "Materials", title: "Spent at a merchant's anvil", children: [
            /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-label", children: [
              /* @__PURE__ */ e.jsx(C, { name: "salvage", size: 14 }),
              " Materials"
            ] }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-mats", children: [
              Is.scrap > 0 && /* @__PURE__ */ e.jsxs("span", { children: [
                "Scrap: ",
                Is.scrap
              ] }),
              Is.arcaneDust > 0 && /* @__PURE__ */ e.jsxs("span", { children: [
                "Arcane Dust: ",
                Is.arcaneDust
              ] })
            ] })
          ] }),
          K.length === 0 && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: Ze ? "Nothing in the pouches matches." : "The pouches are empty." })
        ] }),
        se ? /* @__PURE__ */ e.jsx(
          uo,
          {
            items: Ue,
            hidden: Ue.filter((n) => !In.has(n.id)).length,
            salvage: ln(c, Ue, s.evalCtx, "salvage"),
            mats: a ? "" : aa(...Ue.filter((n) => !cs(n))),
            sell: ls ? ln(c, Ue, s.evalCtx, "sell", s.getFloor().merchant?.kind) : null,
            resale: ln(c, Ue.filter((n) => !cs(n)), s.evalCtx, "sell").gold,
            allShown: Tn,
            nameOf: (n) => s.getDisplayName(n),
            onToggleShown: () => ge(Ns),
            onSalvage: (n) => ka(n, "salvage"),
            onSell: (n) => ka(n, "sell"),
            onMark: Na,
            onDone: ws
          }
        ) : !H && /* @__PURE__ */ e.jsx("p", { className: "spd-bag-keys", "aria-hidden": "true", children: [["Arrows", "move"], ["Enter", "use"], ["Space", "pick"], ["T", "tidy up"], ["X", "salvage"], ["Del", "drop"], ["L", "protect"], ["F", "favourite"], ["J", "junk"], ["1–4", "quick slot"]].map(([n, g]) => /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsx("kbd", { children: n }),
          " ",
          g
        ] }, n)) })
      ] }),
      !H && !se && p && /* @__PURE__ */ e.jsxs("div", { className: "spd-mobile-sel-bar", role: "region", "aria-label": `Selected item: ${s.getDisplayName(p)}`, children: [
        /* @__PURE__ */ e.jsxs("button", { type: "button", className: "spd-mobile-sel-info", onClick: An, "aria-label": `Show details for ${s.getDisplayName(p)}`, children: [
          /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Le, { item: p, displayColor: s.getItemDisplayColor(p), size: 24 }) }),
          /* @__PURE__ */ e.jsxs("span", { className: "spd-mobile-sel-text", children: [
            /* @__PURE__ */ e.jsx("strong", { className: "spd-rar-name", style: ss(p), children: s.getDisplayName(p) }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              Ea(p),
              " · Details ▴"
            ] })
          ] })
        ] }),
        Ye && Ye.kind !== "none" && /* @__PURE__ */ e.jsxs(
          "button",
          {
            type: "button",
            className: "spd-btn spd-btn-accent",
            disabled: en,
            onClick: () => Ss(p, E),
            children: [
              /* @__PURE__ */ e.jsx(C, { name: Ye.iconName, size: 14 }),
              " ",
              Ye.label
            ]
          }
        )
      ] }),
      /* @__PURE__ */ e.jsx("div", { ref: $a, className: `spd-inv-right ${Os ? "spd-sheet-open" : "spd-sheet-closed"}`, children: p ? /* @__PURE__ */ e.jsxs("div", { className: "spd-inspector", style: ss(p), children: [
        /* @__PURE__ */ e.jsxs("button", { type: "button", className: "spd-btn spd-sheet-close", ref: Rn, onClick: xa, children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: "←" }),
          " Back to backpack"
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "tw-inspect-scroll", children: [
          /* @__PURE__ */ e.jsx(
            Xn,
            {
              engine: s,
              item: p,
              worn: E,
              evaluation: J,
              price: { label: "Worth", gold: Es(p) },
              copies: je?.count,
              quickslot: Da(p.id),
              coop: !!a,
              showUpgrade: H?.kind === "upgrade" || c.inventory.some((n) => n.templateId === "scroll_upgrade"),
              keyNote: p.category === "key" ? vt(p, s.state.currentDepth) : ""
            }
          ),
          !s.isItemIdentified(p) && /* @__PURE__ */ e.jsxs("div", { className: "spd-id-note-box", children: [
            /* @__PURE__ */ e.jsxs("label", { className: "spd-hint-line", style: { display: "block", marginBottom: 4 }, children: [
              /* @__PURE__ */ e.jsx(C, { name: "journal", size: 14 }),
              " Your note, kept on every one of these"
            ] }),
            /* @__PURE__ */ e.jsx(
              "input",
              {
                type: "text",
                className: "spd-note-input",
                placeholder: "e.g. Healing?, Flame?, Avoid!",
                value: s.getItemNote(p.templateId),
                onChange: (n) => {
                  s.setItemNote(p.templateId, n.target.value), i();
                }
              }
            ),
            /* @__PURE__ */ e.jsx("div", { className: "spd-note-chips", children: ["Healing?", "Flame?", "Upgrade?", "Avoid!"].map((n) => /* @__PURE__ */ e.jsx(
              "button",
              {
                type: "button",
                className: "spd-chip-btn",
                onClick: () => {
                  s.setItemNote(p.templateId, n), i();
                },
                children: n
              },
              n
            )) })
          ] }),
          !H && /* @__PURE__ */ e.jsxs("div", { className: "tw-more", children: [
            !E && Z && !Js && _s && es(p) && /* @__PURE__ */ e.jsxs("div", { className: "tw-more-row", children: [
              /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: !!p.locked, onClick: () => Zs(p.id, "drop"), children: [
                "Swap for ",
                s.getDisplayName(Z)
              ] }),
              !cs(p) && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => Zs(p.id, "salvage"), children: [
                "Swap, salvage this (+",
                Rs(p),
                "g)"
              ] })
            ] }),
            /* @__PURE__ */ e.jsxs("div", { className: "tw-more-row has-ask", children: [
              !E && U === p.id && !cs(p) && /* @__PURE__ */ e.jsxs("div", { className: "tw-ask-pop", role: "group", "aria-label": "Salvage this?", "data-testid": "salvage-ask", children: [
                /* @__PURE__ */ e.jsx(Co, { item: p, hero: c, merchant: s.getFloor().merchant?.kind, coop: !!a }),
                /* @__PURE__ */ e.jsxs("div", { className: "tw-ask-acts", children: [
                  /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => le(null), children: "Keep it" }),
                  /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-ghost-danger", onClick: () => Pn([p.id]), children: [
                    "Salvage (+",
                    Rs(p),
                    "g",
                    aa(p),
                    ")"
                  ] })
                ] })
              ] }),
              E && Ye?.kind !== "unequip" && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => fa(p), children: [
                /* @__PURE__ */ e.jsx(C, { name: "rotateLeft", size: 14 }),
                " Unequip"
              ] }),
              !E && (p.category === "potion" || p.category === "seed") && /* @__PURE__ */ e.jsxs(
                "button",
                {
                  className: "spd-btn",
                  onClick: () => {
                    l(p.id), t();
                  },
                  children: [
                    /* @__PURE__ */ e.jsx(C, { name: "target", size: 14 }),
                    " Throw"
                  ]
                }
              ),
              !E && p.category === "food" && /* @__PURE__ */ e.jsxs(
                "button",
                {
                  className: "spd-btn",
                  title: `Render it into lamp oil instead of eating it (+${Ma(p.templateId)} oil, ${El} turns).`,
                  onClick: () => {
                    a ? a({ type: "render_food", itemId: p.id }) : s.renderFood(p.id), i();
                  },
                  children: [
                    /* @__PURE__ */ e.jsx(C, { name: "torch", size: 14 }),
                    " Render into oil (+",
                    Ma(p.templateId),
                    ")"
                  ]
                }
              ),
              !E && p.category === "wand" && !!p.maxCharges && !s.getFloor().plainSenses && !Ft(c, p) && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsxs(
                  "button",
                  {
                    className: "spd-btn",
                    "data-testid": "attune-wand",
                    disabled: !!On,
                    title: "Let this wand gather charge in place of another",
                    onClick: () => xe({ type: "attune_wand", itemId: p.id }, () => s.attuneWand(p.id)),
                    children: [
                      /* @__PURE__ */ e.jsx(C, { name: "bolt", size: 14 }),
                      " Attune"
                    ]
                  }
                ),
                On && /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: On })
              ] }),
              !E && p.category === "wand" && c.equipment.weapon?.templateId === "mages_staff" && p.templateId.startsWith("wand_") && /* @__PURE__ */ e.jsxs(
                "button",
                {
                  className: "spd-btn",
                  onClick: () => {
                    a ? a({ type: "imbue_staff", itemId: p.id }) : s.imbueStaff(p.id), X(c.equipment.weapon?.id ?? null), i();
                  },
                  children: [
                    /* @__PURE__ */ e.jsx(C, { name: "spark", size: 14 }),
                    " Imbue Staff"
                  ]
                }
              ),
              !E && ls && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsxs(
                  "button",
                  {
                    className: "spd-btn spd-btn-accent",
                    disabled: !!Bs(p),
                    title: Bs(p) ?? void 0,
                    onClick: () => {
                      a ? a({ type: "sell_item", itemId: p.id }) : (s.sellItem(p.id), i());
                    },
                    children: [
                      /* @__PURE__ */ e.jsx(C, { name: "gold", size: 14 }),
                      " Sell 1 (+",
                      nl(p, s.getFloor().merchant?.kind),
                      "g)"
                    ]
                  }
                ),
                Bs(p) && /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: Bs(p) })
              ] }),
              !E && p.stackable && p.category !== "key" && !p.locked && /* @__PURE__ */ e.jsx(
                "button",
                {
                  className: "spd-btn",
                  title: "Leave it here and mark the spot on your map, to come back for",
                  onClick: () => _n(p, !0),
                  children: "Stash here"
                }
              ),
              !E && !cs(p) && /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${U === p.id ? "active" : ""}`, "aria-expanded": U === p.id, onClick: () => ul(p), title: "Break it down for 40% of its sale price. Works anywhere.", children: [
                /* @__PURE__ */ e.jsx(C, { name: "salvage", size: 14 }),
                " Salvage"
              ] })
            ] }),
            xs(p) || !p.stackable || p.locked || p.favorite || p.junk ? /* @__PURE__ */ e.jsxs("div", { className: "tw-more-row", role: "group", "aria-label": "Marks", children: [
              /* @__PURE__ */ e.jsxs("button", { className: `spd-chip-btn ${p.locked ? "active" : ""}`, "aria-pressed": !!p.locked, onClick: () => $s(p, "locked"), title: "Protected items are never sold, dropped or salvaged.", children: [
                /* @__PURE__ */ e.jsx(C, { name: "lock", size: 13 }),
                " ",
                p.locked ? "Protected" : "Protect"
              ] }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-chip-btn ${p.favorite ? "active" : ""}`, "aria-pressed": !!p.favorite, onClick: () => $s(p, "favorite"), title: "Favourites sort first and are kept out of bulk sales.", children: "★ Favourite" }),
              !E && /* @__PURE__ */ e.jsxs("button", { className: `spd-chip-btn ${p.junk ? "active" : ""}`, "aria-pressed": !!p.junk, disabled: !!p.locked, onClick: () => $s(p, "junk"), title: "Junk is offered by the merchant's Sell all junk.", children: [
                /* @__PURE__ */ e.jsx(C, { name: "trash", size: 13 }),
                " Junk"
              ] })
            ] }) : null,
            Ca && /* @__PURE__ */ e.jsxs("div", { className: "spd-qs-pin-bar", children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Quick slot" }),
              /* @__PURE__ */ e.jsx("div", { className: "spd-qs-pin-btns", children: [0, 1, 2, 3].map((n) => {
                const g = c.quickslots[n] === p.id;
                return /* @__PURE__ */ e.jsx(
                  "button",
                  {
                    className: `spd-qs-pin-btn ${g ? "active" : ""}`,
                    "aria-pressed": g,
                    "aria-label": g ? `Unpin from quickslot ${n + 1}` : `Pin to quickslot ${n + 1}`,
                    title: g ? `Unpin from Quickslot ${n + 1}` : `Pin to Quickslot ${n + 1} (Key ${n + 1})`,
                    onClick: () => va(n, p.id),
                    children: n + 1
                  },
                  n
                );
              }) })
            ] })
          ] })
        ] }),
        !H && /* @__PURE__ */ e.jsxs("div", { className: "tw-cta spd-inspector-actions", children: [
          Ye && Ye.kind !== "none" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: "spd-btn spd-btn-accent spd-btn-primary-cta",
                disabled: en,
                "aria-describedby": en ? "spd-item-action-reason" : void 0,
                onClick: () => Ss(p, E),
                children: [
                  /* @__PURE__ */ e.jsx(C, { name: Ye.iconName, size: 15 }),
                  /* @__PURE__ */ e.jsx("span", { children: Ye.label })
                ]
              }
            ),
            en && /* @__PURE__ */ e.jsx("span", { id: "spd-item-action-reason", className: "spd-hint-line", children: "No charges left" })
          ] }),
          !E && /* @__PURE__ */ e.jsxs(
            "button",
            {
              className: "spd-btn",
              disabled: !!p.locked,
              title: p.locked ? "Protected: take the protection off to drop it." : void 0,
              onClick: () => _n(p),
              children: [
                /* @__PURE__ */ e.jsx(C, { name: "trash", size: 14 }),
                " Drop"
              ]
            }
          )
        ] })
      ] }) : /* @__PURE__ */ e.jsxs("div", { className: "spd-inspector-empty", children: [
        /* @__PURE__ */ e.jsx("div", { style: { opacity: 0.55 }, children: /* @__PURE__ */ e.jsx(C, { name: "bag", size: 28 }) }),
        /* @__PURE__ */ e.jsx("div", { children: "Select an item to inspect its stats, compare gear, or use it." })
      ] }) })
    ] })
  ] }) });
}, al = (s) => s.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24), tl = (s) => (Hl(s) >>> 0).toString(16).padStart(8, "0").slice(-4);
function yn(s) {
  return !zl(s) && !/^(DAILY|WEEKLY)-/.test(s.seed);
}
function vn(s) {
  return {
    gen: s.gen,
    rules: s.rules,
    seed: s.seed,
    heroClass: s.heroClass,
    difficulty: s.difficulty,
    maxDepth: ia.includes(s.maxDepth) ? s.maxDepth : 25,
    challenges: Nn(s.challenges ?? []),
    origin: s.origin,
    ascension: s.ascensionLevel ?? 0,
    heroic: !!s.heroic,
    bossRush: !!s.bossRush,
    mystery: !!s.mysteryConsumables,
    knowsGenre: s.knowsGenre || void 0
  };
}
function kt(s) {
  return {
    gen: s.gen,
    rules: s.rules,
    seed: s.seed,
    heroClass: s.heroClass,
    difficulty: s.difficulty === "hard" ? "hard" : "normal",
    maxDepth: ia.includes(s.maxDepth ?? 25) ? s.maxDepth ?? 25 : 25,
    challenges: Nn(s.challenges ?? []),
    origin: s.origin && vs.has(s.origin) ? s.origin : void 0,
    ascension: s.ascension ?? 0,
    heroic: !!s.heroic,
    bossRush: !!s.bossRush,
    mystery: !!s.mystery,
    knowsGenre: s.knowsGenre || void 0
  };
}
function Cn(s) {
  const t = [s.heroic && "heroic", s.bossRush && "rush", s.mystery && "unlabelled", s.knowsGenre && "seasoned"].filter(Boolean).join(","), l = ["TW2"];
  s.gen !== void 0 && l.push(`g=${s.gen}`, `r=${s.rules ?? 0}`), l.push(`seed=${al(s.seed)}`), s.heroClass && l.push(`class=${s.heroClass}`), l.push(`diff=${s.difficulty}`, `depth=${s.maxDepth}`);
  const d = Gs.filter((i) => s.challenges.includes(i.id)).map((i) => i.id);
  d.length && l.push(`omens=${d.join(",")}`), s.origin && l.push(`origin=${s.origin}`), s.ascension && l.push(`asc=${s.ascension}`), t && l.push(`opt=${t}`);
  const a = l.join("|");
  return `${a}|k=${tl(a)}`;
}
const pn = (s) => s !== void 0 && /^\d{1,6}$/.test(s) ? Number(s) : void 0;
function ll(s) {
  const t = s.replace(/\s+/g, "");
  if (t.length > 600) return { ok: !1, why: "That is too long to be a run code." };
  const l = /^TW(\d+)\|/i.exec(t);
  if (!l) return { ok: !1, why: "That is not a run code." };
  const d = Number(l[1]);
  if (d > 2) return { ok: !1, why: "This code is from a newer version of the game." };
  if (d === 2) {
    const B = /^(.*)\|k=([0-9a-f]{4})$/.exec(t);
    if (!B || tl(B[1]) !== B[2]) return { ok: !1, why: "Part of this code is missing or changed. Copy the whole line again." };
  }
  const a = new Map(t.split("|").slice(1).map((B) => [B.slice(0, B.indexOf("=")), B.slice(B.indexOf("=") + 1)])), i = al(a.get("seed") ?? "");
  if (!i) return { ok: !1, why: "This code names no seed." };
  if (/^(DAILY|WEEKLY)-/.test(i)) return { ok: !1, why: "That is a daily or weekly seed: start it with its own button." };
  const r = [], c = (B) => (a.get(B) ?? "").split(",").filter(Boolean), x = a.get("class"), m = x && Object.hasOwn(ee, x) ? x : void 0;
  x && !m && r.push("It names a hero this version does not have; choose your own.");
  const h = c(d === 1 ? "mut" : "omens"), f = Nn(h);
  f.length < new Set(h).size && r.push("Some of its omens are unknown here or cannot be combined, and were left out.");
  const k = a.get("origin"), $ = k && vs.has(k) ? k : void 0;
  k && !$ && r.push("It names an origin this version does not have; it was left out.");
  const y = pn(a.get("depth")), j = c("opt"), I = {
    gen: pn(a.get("g")),
    rules: pn(a.get("r")),
    seed: i,
    heroClass: m,
    difficulty: a.get("diff") === "hard" ? "hard" : "normal",
    maxDepth: ia.includes(y ?? 25) ? y ?? 25 : 25,
    challenges: f,
    origin: $,
    ascension: Math.min(5, pn(a.get("asc")) ?? 0),
    heroic: j.includes("heroic"),
    bossRush: j.includes("rush"),
    mystery: j.includes("unlabelled"),
    knowsGenre: j.includes("seasoned") || void 0
  }, F = wn(I);
  return F && r.unshift(F), { ok: !0, setup: I, notes: r };
}
function ta(s) {
  return [
    s.heroClass && ee[s.heroClass].name,
    s.bossRush ? "Boss Rush" : s.maxDepth === 25 ? "Full descent" : `${s.maxDepth} floors`,
    `${s.difficulty === "hard" ? "Hard" : "Normal"}${s.ascension ? ` A${s.ascension}` : ""}`,
    s.heroic && "Heroic",
    s.origin && vs.get(s.origin)?.name,
    s.mystery && "Unlabelled",
    ...s.challenges.map((t) => Gs.find((l) => l.id === t)?.name)
  ].filter(Boolean).join(" · ");
}
const $o = {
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
}, Io = {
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
}, To = ({ lobby: s, client: t }) => {
  const l = He(s.settings), d = l === "coop" ? null : ea(l, s.settings.comp), a = (i, r) => {
    if (!d) return;
    const c = i === "friendlyFire" ? r === "true" : ["teamCount", "matchTurns", "floors"].includes(i) ? Number(r) : r;
    t.updateSettings({ comp: { ...d, [i]: c } });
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
          onChange: (i) => t.updateSettings({ mode: i.target.value, comp: void 0 }),
          children: Object.keys(as).map((i) => /* @__PURE__ */ e.jsxs("option", { value: i, children: [
            as[i].icon,
            " ",
            as[i].name
          ] }, i))
        }
      )
    ] }),
    /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", style: { flexBasis: "100%" }, children: as[l].blurb }),
    d && as[l].shows.filter((i) => i !== "teamCount" || d.layout === "teams").map((i) => /* @__PURE__ */ e.jsxs("label", { className: "spd-hint-line", children: [
      $o[i],
      ":",
      /* @__PURE__ */ e.jsx("select", { className: "spd-btn", style: { marginLeft: 4 }, value: String(d[i]), onChange: (r) => a(i, r.target.value), children: Io[i].map(([r, c]) => /* @__PURE__ */ e.jsx("option", { value: r, children: c }, r)) })
    ] }, i))
  ] });
}, Do = ({
  client: s,
  serverUrl: t,
  onServerUrlChange: l,
  connected: d,
  lobby: a,
  defaultRoomCode: i,
  onConnect: r,
  onClose: c
}) => {
  const [x, m] = N.useState("Adventurer"), [h, f] = N.useState(i || ""), [k, $] = N.useState([]), [y, j] = N.useState("");
  N.useEffect(() => {
    d && s.listRooms().then($).catch(() => {
    });
  }, [d, s]);
  const I = a?.players.find((v) => v.playerId === s.playerId), F = !!I?.isHost, B = async (v, R) => {
    j("");
    const q = await s.createRoom(
      x,
      { maxDepth: v, isPublic: R, maxPlayers: 4, turnTimerSec: 25, unlocks: Gl() },
      i || void 0
    );
    q.ok || j(q.error || "Failed to create room.");
  }, O = async (v, R = !1) => {
    j("");
    const q = await s.joinRoom(v.trim().toUpperCase(), x, R);
    q.ok || j(q.error || "Could not join room.");
  };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: c, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (v) => v.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "gather", size: 20 }),
        " Online Co-op Multiplayer (1–4 Players)"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: c, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-inspect-box", style: { marginTop: 0, marginBottom: 10 }, children: /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }, children: [
      /* @__PURE__ */ e.jsx("span", { style: { fontSize: "var(--spd-fs-md)", color: d ? "var(--venom-hi)" : "var(--blood-hi)", fontWeight: 700 }, children: d ? "● Connected" : "○ Disconnected" }),
      /* @__PURE__ */ e.jsx(
        "input",
        {
          value: t,
          onChange: (v) => l(v.target.value),
          className: "spd-btn",
          style: { flex: 1, minWidth: 160, textAlign: "left" },
          placeholder: "http://localhost:8001"
        }
      ),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: r, children: "Reconnect" })
    ] }) }),
    y && /* @__PURE__ */ e.jsx("div", { style: { color: "var(--blood-hi)", fontSize: "var(--spd-fs-md)", marginBottom: 8, fontWeight: 700 }, children: y }),
    a ? /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
      /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsxs("strong", { children: [
            "Room ",
            a.roomCode
          ] }),
          " · ",
          /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
            a.settings.roomName,
            " · Seed ",
            a.settings.seed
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
                  await navigator.clipboard.writeText(a.roomCode), j(`Room code ${a.roomCode} copied. Share it with your party.`);
                } catch {
                  j(`Share this room code: ${a.roomCode}`);
                }
              },
              children: "Copy Room Code"
            }
          ),
          /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
            "Phase: ",
            a.phase
          ] })
        ] })
      ] }),
      a.phase === "lobby" && I && !I.spectator && /* @__PURE__ */ e.jsxs("div", { children: [
        /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", style: { marginBottom: 4 }, children: "Choose Your Hero Class:" }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: Object.keys(ee).map((v) => /* @__PURE__ */ e.jsxs(
          "button",
          {
            className: `spd-btn ${I.heroClass === v ? "spd-btn-accent" : ""}`,
            onClick: () => s.selectHero(v),
            children: [
              ee[v].icon,
              " ",
              ee[v].name
            ]
          },
          v
        )) })
      ] }),
      F && a.phase === "lobby" && /* @__PURE__ */ e.jsx(To, { lobby: a, client: s }),
      !F && He(a.settings) !== "coop" && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        as[He(a.settings)].icon,
        " ",
        as[He(a.settings)].name,
        " — ",
        as[He(a.settings)].blurb
      ] }),
      He(a.settings) === "coop" && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", style: { margin: 0 }, children: [
        "Gold and iron keys are shared. ",
        a.settings.lootMode === "round_robin" ? "Items go to the next living teammate with space; the order advances after a successful pickup." : "The player who collects an item keeps it and can share it with a nearby teammate."
      ] }),
      F && a.phase === "lobby" && He(a.settings) === "coop" && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }, children: [
        /* @__PURE__ */ e.jsxs("label", { className: "spd-hint-line", children: [
          "Length:",
          /* @__PURE__ */ e.jsxs(
            "select",
            {
              className: "spd-btn",
              style: { marginLeft: 4 },
              value: a.settings.maxDepth,
              onChange: (v) => s.updateSettings({ maxDepth: Number(v.target.value) }),
              children: [
                /* @__PURE__ */ e.jsx("option", { value: 5, children: "5 (Sunken Cisterns)" }),
                /* @__PURE__ */ e.jsx("option", { value: 15, children: "15 (Medium · 3 regions)" }),
                /* @__PURE__ */ e.jsx("option", { value: 25, children: Zn(25) })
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
              value: a.settings.lootMode,
              onChange: (v) => s.updateSettings({ lootMode: v.target.value }),
              children: [
                /* @__PURE__ */ e.jsx("option", { value: "free_for_all", children: "Free for all" }),
                /* @__PURE__ */ e.jsx("option", { value: "round_robin", children: "Round robin" }),
                a.settings.lootMode === "shared_pool" && /* @__PURE__ */ e.jsx("option", { value: "shared_pool", children: "Free for all · shared resources" })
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
              value: a.settings.turnTimerSec,
              onChange: (v) => s.updateSettings({ turnTimerSec: Number(v.target.value) }),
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
              checked: a.settings.hardcore,
              onChange: (v) => s.updateSettings({ hardcore: v.target.checked })
            }
          ),
          "Hardcore Permadeath"
        ] }),
        /* @__PURE__ */ e.jsxs("label", { className: "spd-hint-line", style: { display: "inline-flex", alignItems: "center", gap: 4 }, children: [
          /* @__PURE__ */ e.jsx(
            "input",
            {
              type: "checkbox",
              checked: !!a.settings.bossRush,
              onChange: (v) => s.updateSettings({ bossRush: v.target.checked, maxDepth: 25 })
            }
          ),
          "Boss Rush (5 bosses, draft between)"
        ] })
      ] }),
      /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 4 }, children: a.players.map((v) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
        /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsx("span", { className: "spd-dot", style: { background: v.color, display: "inline-block", width: 9, height: 9, borderRadius: "50%", marginRight: 6 } }),
          /* @__PURE__ */ e.jsx("b", { children: v.name }),
          " ",
          v.isHost ? /* @__PURE__ */ e.jsx(C, { name: "crown", size: 13 }) : null,
          " ",
          v.spectator ? "(Spectator)" : `· ${ee[v.heroClass].icon} ${ee[v.heroClass].name}`,
          !v.spectator && He(a.settings) !== "coop" && ea(He(a.settings), a.settings.comp).layout === "teams" && /* @__PURE__ */ e.jsxs(
            "select",
            {
              className: "spd-btn",
              style: { marginLeft: 6, padding: "1px 4px", fontSize: "var(--spd-fs-sm)", borderColor: v.team !== void 0 ? Wl[v.team] : void 0 },
              value: v.team === void 0 ? "" : String(v.team),
              disabled: a.phase !== "lobby" || !(F || v.playerId === s.playerId),
              "aria-label": `Team for ${v.name}`,
              onChange: (R) => s.setTeam(R.target.value === "" ? null : Number(R.target.value), v.playerId),
              children: [
                /* @__PURE__ */ e.jsx("option", { value: "", children: "Auto team" }),
                ql.slice(0, ea(He(a.settings), a.settings.comp).teamCount).map((R, q) => /* @__PURE__ */ e.jsx("option", { value: q, children: R }, R))
              ]
            }
          )
        ] }),
        /* @__PURE__ */ e.jsxs("span", { style: { fontSize: "var(--spd-fs-sm)", color: v.ready ? "var(--venom-hi)" : "#94a3b8", display: "inline-flex", alignItems: "center", gap: 6 }, children: [
          v.isBot ? "AI Ready" : v.connected ? v.spectator ? "Watching" : v.ready ? "Ready" : "Waiting…" : "Offline",
          F && a.phase === "lobby" && v.isBot && /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn",
              style: { padding: "1px 6px", fontSize: "var(--spd-fs-xs)" },
              onClick: () => s.removeBot(v.playerId),
              children: /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 })
            }
          )
        ] })
      ] }, v.playerId)) }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: [
        I && !I.spectator && a.phase === "lobby" && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => s.setReady(!I.ready), children: I.ready ? "Cancel Ready" : "Ready Up" }),
        F && a.phase === "lobby" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          a.players.filter((v) => !v.spectator).length < a.settings.maxPlayers && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => s.addBot(), children: "Add Bot" }),
          /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn spd-btn-accent",
              onClick: async () => {
                const v = await s.startGame(!1);
                v.ok ? c() : j(v.error || "Could not start.");
              },
              children: He(a.settings) === "coop" ? "Start Co-op Dungeon" : `${as[He(a.settings)].icon} Start ${as[He(a.settings)].name}`
            }
          ),
          a.hasSavedCampaign && /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn",
              onClick: async () => {
                const v = await s.startGame(!0);
                v.ok ? c() : j(v.error || "Could not resume.");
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
            value: x,
            onChange: (v) => m(v.target.value),
            maxLength: 18,
            className: "spd-btn",
            style: { flex: 1 }
          }
        )
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !d, onClick: () => B(5, !0), children: "Create Cisterns Co-op (5F)" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !d, onClick: () => B(25, !0), children: "Create Full Campaign (25F)" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", disabled: !d, onClick: () => B(25, !1), children: "Private Room" })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", gap: 6, alignItems: "center" }, children: [
        /* @__PURE__ */ e.jsx(
          "input",
          {
            value: h,
            onChange: (v) => f(v.target.value.toUpperCase()),
            placeholder: "Invite Code (e.g. ABCD)",
            maxLength: 8,
            className: "spd-btn",
            style: { width: 170 }
          }
        ),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !d || !h, onClick: () => O(h, !1), children: "Join Party" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", disabled: !d || !h, onClick: () => O(h, !0), children: "Spectate" })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { children: [
        /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }, children: [
          /* @__PURE__ */ e.jsx("strong", { style: { fontSize: "var(--spd-fs-lg)" }, children: "Public Rooms" }),
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => s.listRooms().then($), children: "↻ Refresh" })
        ] }),
        k.length === 0 ? /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "No public co-op rooms yet. Create one above!" }) : /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: k.map((v) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
          /* @__PURE__ */ e.jsxs("div", { children: [
            /* @__PURE__ */ e.jsx("strong", { children: v.roomName }),
            " ",
            /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "[",
              v.roomCode,
              "] · ",
              v.playerCount,
              "/",
              v.maxPlayers,
              " · ",
              Zn(v.maxDepth),
              " · ",
              v.phase
            ] })
          ] }),
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", onClick: () => O(v.roomCode, v.phase !== "lobby"), children: v.phase === "lobby" ? "Join" : "Spectate" })
        ] }, v.roomCode)) })
      ] })
    ] })
  ] }) });
}, Eo = ({ allies: s, initialTargetId: t, items: l, onGive: d, me: a, onHand: i, getDisplayName: r, getDisplayColor: c, onClose: x }) => {
  const [m, h] = N.useState(s.find((S) => S.id === t)?.id ?? s[0]?.id ?? ""), [f, k] = N.useState(null), [$, y] = N.useState(1), [j, I] = N.useState(!1), [F, B] = N.useState(""), O = l.filter((S) => S.templateId !== "amulet_of_yendor"), v = O.find((S) => S.id === f), R = s.find((S) => S.id === m), q = v?.category === "weapon" ? R?.equipment.weapon : v?.category === "armor" ? R?.equipment.armor : void 0;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: () => {
    j || x();
  }, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (S) => S.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "trade", size: 20 }),
        " Trade with Nearby Teammates"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: j, onClick: x, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    s.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Move within 2 tiles of a teammate to trade items." }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginBottom: 10 }, children: s.map((S) => /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: `spd-btn ${m === S.id ? "spd-btn-accent" : ""}`,
          disabled: j,
          onClick: () => {
            h(S.id), B("");
          },
          children: [
            /* @__PURE__ */ e.jsx("span", { style: { display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: S.color } }),
            S.playerName,
            " (",
            ee[S.heroClass].icon,
            ")"
          ]
        },
        S.id
      )) }),
      v ? /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "trade-confirmation", children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          "Give ",
          r(v),
          " to ",
          R?.playerName ?? "your teammate",
          "?"
        ] }),
        q && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
          "Their equipped ",
          v.category,
          ": ",
          r(q)
        ] }),
        v.stackable && v.quantity > 1 && /* @__PURE__ */ e.jsxs("label", { children: [
          " Quantity ",
          /* @__PURE__ */ e.jsx(
            "input",
            {
              "aria-label": "Quantity to give",
              type: "number",
              min: 1,
              max: v.quantity,
              value: $,
              disabled: j,
              onChange: (S) => y(Number(S.target.value))
            }
          )
        ] }),
        F && /* @__PURE__ */ e.jsx("p", { role: "alert", className: "spd-hint-line", children: F }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", children: [
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn", disabled: j, onClick: () => {
            k(null), B("");
          }, children: "Cancel" }),
          /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn spd-btn-accent",
              disabled: j || !R || !Number.isSafeInteger($) || $ < 1 || $ > v.quantity,
              onClick: async () => {
                I(!0);
                try {
                  const S = await d(m, v.id, $);
                  !S || S.ok ? x() : B(S.error ?? "The item could not be given.");
                } catch {
                  B("Could not reach the party. Check your connection and try again.");
                } finally {
                  I(!1);
                }
              },
              children: j ? "Sending…" : "Confirm gift"
            }
          ),
          i && a && R && v.category !== "armor" && Math.max(Math.abs(R.x - a.x), Math.abs(R.y - a.y)) <= 1 && /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn",
              disabled: j,
              title: "Put it in their quick slot, ready to use. If their slots are full they are asked first.",
              onClick: async () => {
                I(!0);
                const S = await i(R, v.id).catch(() => ({ ok: !1, error: "Could not reach the party. Check your connection and try again." }));
                I(!1), S.ok ? x() : B(S.error ?? "The item could not be given.");
              },
              children: "Straight to hand"
            }
          )
        ] })
      ] }) : O.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "No tradable items in your backpack." }) : /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", children: O.map((S) => /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: "spd-item-card",
          onClick: () => {
            m && (k(S.id), y(S.stackable ? 1 : S.quantity), B(""));
          },
          children: [
            /* @__PURE__ */ e.jsxs("span", { className: "tw-slot", children: [
              /* @__PURE__ */ e.jsx(Le, { item: S, displayColor: c(S), size: 32 }),
              S.quantity > 1 && /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr spd-badge-qty", children: [
                "×",
                S.quantity
              ] })
            ] }),
            /* @__PURE__ */ e.jsx("strong", { children: r(S) }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", style: { fontSize: "var(--spd-fs-xs)" }, children: [
              "Give → ",
              s.find((_) => _.id === m)?.playerName
            ] })
          ]
        },
        S.id
      )) })
    ] })
  ] }) });
}, il = 400;
function rl(s) {
  const { title: t, icon: l, intro: d, testId: a, options: i, verb: r, also: c, none: x, onChoose: m, onLater: h } = s, [f, k] = N.useState(null), $ = N.useRef(performance.now()), y = N.useRef(!1), j = N.useRef(null), I = i.map((R) => R.id).join();
  N.useEffect(() => {
    $.current = performance.now(), y.current = !1, k(null), j.current?.focus({ preventScroll: !0 });
  }, [I]);
  const F = (R) => () => {
    const q = performance.now();
    if (!y.current && q - $.current < il) {
      $.current = q;
      return;
    }
    y.current = !0, R();
  }, B = x ? [...i, { id: "", name: x, icon: null, lines: [] }] : i, O = B.find((R) => R.id === f), v = !!(O?.id && c && !c.answered);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-boon-draft tw-lasting", "data-testid": a, role: "dialog", "aria-modal": "true", "aria-label": t, children: [
    /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsxs("h3", { children: [
      /* @__PURE__ */ e.jsx(C, { name: l, size: 18 }),
      " ",
      t
    ] }) }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line tw-lasting-intro", children: d }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-lasting-list", "data-count": i.length, role: "radiogroup", "aria-label": t, children: B.map((R) => /* @__PURE__ */ e.jsxs(
      "button",
      {
        type: "button",
        role: "radio",
        "aria-checked": f === R.id,
        "data-choice": R.id || "none",
        className: `spd-boon-tile tw-lasting-card ${R.id ? "" : "tw-lasting-none"} ${f === R.id ? "is-picked" : ""}`,
        onClick: F(() => k(R.id)),
        children: [
          R.icon && /* @__PURE__ */ e.jsx("span", { className: "tw-lasting-icon", "aria-hidden": "true", children: R.icon }),
          /* @__PURE__ */ e.jsxs("span", { className: "tw-lasting-text", children: [
            /* @__PURE__ */ e.jsx("strong", { children: R.name }),
            R.lines.map((q, S) => /* @__PURE__ */ e.jsx("span", { className: "tw-lasting-line", children: q }, S))
          ] }),
          R.id && /* @__PURE__ */ e.jsx("span", { className: "tw-lasting-mark", "aria-hidden": "true", children: f === R.id ? "✓" : "" })
        ]
      },
      R.id || "none"
    )) }),
    c && /* @__PURE__ */ e.jsx("div", { className: "tw-lasting-also", children: c.ask }),
    /* @__PURE__ */ e.jsxs("div", { className: "tw-lasting-foot", children: [
      /* @__PURE__ */ e.jsx("button", { ref: j, type: "button", className: "spd-btn", "data-autofocus": !0, "data-choice-later": !0, onClick: F(h), children: "Decide later" }),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          type: "button",
          className: "spd-btn spd-btn-accent",
          "data-choice-confirm": !0,
          "aria-disabled": !O || v,
          onClick: F(() => {
            O && !v && m(O.id);
          }),
          children: O ? v ? c.needs : O.id ? r(O.name) : O.name : "Choose one first"
        }
      )
    ] })
  ] }) });
}
const Ro = ({ engine: s, meeting: t, onAnswer: l, onClose: d }) => {
  const a = Ul(t.id), [i, r] = N.useState(null);
  if (!a) return null;
  const c = s.state.hero, x = s.getFloor().depth;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: d, "data-testid": "meeting", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end", role: "dialog", "aria-modal": "true", "aria-labelledby": "spd-meeting-title", onClick: (m) => m.stopPropagation(), style: { maxWidth: 460 }, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", style: { width: "100%" }, children: [
      /* @__PURE__ */ e.jsxs("h3", { id: "spd-meeting-title", style: { margin: 0 }, children: [
        a.icon,
        " ",
        a.name
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", autoFocus: !0, onClick: d, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Leave"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { style: { margin: 0, fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: t.false && a.falseText ? a.falseText : a.text }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-meeting-options", role: "group", "aria-label": "Your answers", children: a.options.map((m) => {
      const h = Yl(t.id, m.id, c, c.gold, x), f = i === m.id;
      return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box spd-meeting-option", "data-open": f || void 0, children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "aria-expanded": f, "data-testid": `meeting-${m.id}`, onClick: () => r(f ? null : m.id), children: m.label }),
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--blood-hi)" }, children: "Costs:" }),
          " ",
          Kl(m, t.id, x, c)
        ] }),
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--venom-hi)" }, children: "Gives:" }),
          " ",
          Vl(m, t.id, x, c)
        ] }),
        m.risk && /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("strong", { children: "Unsure:" }),
          " ",
          m.risk
        ] }),
        m.later && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "This will be remembered." }),
        f && /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !!h, "data-testid": `meeting-do-${m.id}`, onClick: () => l(m.id), children: h ?? "Do it. There is no taking it back" })
      ] }, m.id);
    }) })
  ] }) });
};
async function Sn(s) {
  try {
    if (navigator.clipboard?.writeText)
      return await navigator.clipboard.writeText(s), !0;
  } catch {
  }
  try {
    const t = document.createElement("textarea");
    t.value = s, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t), t.select();
    const l = document.execCommand("copy");
    return t.remove(), l;
  } catch {
    return !1;
  }
}
function Ls(s) {
  return s.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24);
}
const Bo = ({ found: s, heroClass: t }) => /* @__PURE__ */ e.jsxs("section", { "aria-label": "Relic exhibit", "data-testid": "relic-exhibit", className: "spd-exhibit", children: [
  /* @__PURE__ */ e.jsx("strong", { children: "Relic exhibit" }),
  /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", children: Ql.map((l) => {
    const d = s.includes(l.id);
    return /* @__PURE__ */ e.jsxs("figure", { className: `spd-exhibit-card${d ? "" : " is-missing"}`, children: [
      d && /* @__PURE__ */ e.jsx(Le, { item: Jl(l.id, `exhibit_${l.id}`), displayColor: l.color, size: 56 }),
      /* @__PURE__ */ e.jsxs("figcaption", { children: [
        /* @__PURE__ */ e.jsx("strong", { children: d ? l.name : "Empty case" }),
        /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: d ? `${l.place}, ${As[l.region].name}` : `Something is missing from ${As[l.region].name}.` }),
        d && /* @__PURE__ */ e.jsx("span", { children: l.use }),
        d && Wa(l.id, t) && /* @__PURE__ */ e.jsxs("em", { className: "spd-hint-line", children: [
          ee[t].name,
          ": ",
          Wa(l.id, t)
        ] })
      ] })
    ] }, l.id);
  }) })
] });
function Ao(s, t) {
  const l = s.toLowerCase(), d = t.toLowerCase(), a = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set();
  return (/fire|ember|burning|cinder|brimstone|flame|blaze/.test(l) || /fire|flame|ember/.test(d)) && (a.add("Fire"), i.add("Frost"), i.add("Water")), (/frost|ice|chill/.test(l) || /frost|ice|frozen/.test(d)) && (a.add("Frost"), i.add("Fire")), (/skeleton|wraith|ghoul|necromancer|zombie|shade|spectral/.test(l) || /undead|bone|spectral/.test(d)) && (a.add("Poison"), a.add("Bleed"), i.add("Fire"), i.add("Arcane")), (/slime|ooze|bog|toxic|spider|scorpion|scorpio/.test(l) || /venom|toxic|acid/.test(d)) && (a.add("Poison"), i.add("Fire")), (/clockwork|golem|automaton|construct|repairer/.test(l) || /metal|stone|clockwork|armor/.test(d)) && (a.add("Bleed"), a.add("Poison"), i.add("Lightning")), (/crab|bog|marsh|water/.test(l) || /wet|water|swamp/.test(d)) && i.add("Lightning"), a.size === 0 && a.add("None"), i.size === 0 && i.add("Physical"), { resistances: [...a], weaknesses: [...i] };
}
const Fo = (s, t) => t ? 3 : 0;
function Po(s, t = [], l = Fo) {
  const d = /* @__PURE__ */ new Set([...s, ...t]), a = new Set(t);
  return Object.keys(ys).map((i) => {
    const r = ys[i], c = Ao(i, r.description);
    return {
      kind: i,
      name: r.name,
      hp: r.maxHp,
      minDmg: r.minDmg,
      maxDmg: r.maxDmg,
      dr: r.dr,
      exp: r.exp,
      isBoss: r.isBoss,
      isElite: r.isElite,
      description: r.description,
      move: si(i),
      temper: qa[i] && ei[qa[i]],
      resistances: c.resistances,
      weaknesses: c.weaknesses,
      discovered: d.has(i),
      metThisRun: a.has(i),
      known: l(i, d.has(i))
    };
  });
}
function ol(s, t) {
  const l = Po(t.discovered, t.thisRun, t.knowledge), d = s.trim().toLowerCase();
  return l.filter((a) => {
    if (t.onlyDiscovered && !a.discovered) return !1;
    if (!d) return !0;
    if (!a.discovered) return !1;
    const i = [
      a.name,
      a.kind,
      a.description,
      // a search finds nothing the page would not show
      ...a.known >= 3 ? [a.move?.name ?? "", a.move?.text ?? "", a.move?.counter ?? "", ...a.resistances, ...a.weaknesses] : []
    ].join(" ").toLowerCase();
    return d.split(/\s+/).every((r) => i.includes(r));
  });
}
function _o(s, t, l) {
  const d = s.trim() ? Xl(s) : Zl, a = ol(s, { discovered: t, onlyDiscovered: !0, knowledge: l });
  return { rules: d, monsters: a };
}
const Oo = ({ save: s }) => {
  const t = new Set(s.trophies ?? []), l = new Set(s.endlessMilestones ?? []), d = s.memorials ?? [];
  return /* @__PURE__ */ e.jsxs("section", { "aria-label": "Trophies and plaques", "data-testid": "hearth-honours", className: "spd-exhibit", style: { marginTop: 10 }, children: [
    /* @__PURE__ */ e.jsxs("strong", { children: [
      "Trophies (",
      t.size,
      "/",
      Ga.length,
      ")"
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }, children: Ga.map((a) => {
      const i = t.has(a.id);
      return /* @__PURE__ */ e.jsxs("figure", { className: `spd-exhibit-card${i ? "" : " is-missing"}`, "data-trophy": a.id, children: [
        /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", style: { fontSize: 26 }, children: i ? a.icon : "▫️" }),
        /* @__PURE__ */ e.jsxs("figcaption", { children: [
          /* @__PURE__ */ e.jsx("strong", { children: i ? a.name : a.pedestal }),
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: i ? a.lore : "Empty." })
        ] })
      ] }, a.id);
    }) }),
    (l.size > 0 || (s.charterCount ?? 0) > 0) && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsxs("strong", { children: [
        "Abyssal Milestones (",
        l.size,
        "/",
        Ua.length,
        ")"
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }, children: Ua.map((a) => {
        const i = l.has(a.id);
        return /* @__PURE__ */ e.jsxs("figure", { className: `spd-exhibit-card${i ? "" : " is-missing"}`, "data-milestone": a.id, children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", style: { fontSize: 22 }, children: i ? a.icon : "▫️" }),
          /* @__PURE__ */ e.jsxs("figcaption", { children: [
            /* @__PURE__ */ e.jsx("strong", { children: i ? a.name : "Unclaimed" }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: a.desc })
          ] })
        ] }, a.id);
      }) }),
      (s.charterCount ?? 0) > 0 && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", style: { marginTop: 4 }, children: [
        "📜 Guild Charters sealed at the Hearth: ",
        s.charterCount
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("strong", { children: "Weapon feats" }),
    /* @__PURE__ */ e.jsx("ul", { style: { listStyle: "none", margin: 0, padding: 0 }, children: Object.values(ni).map((a) => {
      const i = Math.min(a.target, s.weaponMastery?.[a.family] ?? 0);
      return /* @__PURE__ */ e.jsxs("li", { style: { marginTop: 4 }, children: [
        /* @__PURE__ */ e.jsxs("span", { style: { fontWeight: 700, color: i >= a.target ? "var(--venom-hi)" : void 0 }, children: [
          i >= a.target ? "✓ " : "",
          a.name
        ] }),
        " ",
        i,
        "/",
        a.target,
        /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", style: { display: "block" }, children: i >= a.target ? a.lore : a.goalText })
      ] }, a.id);
    }) }),
    /* @__PURE__ */ e.jsx("strong", { children: "Winning runs" }),
    d.length === 0 ? /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Win an expedition and its plaque hangs here." }) : /* @__PURE__ */ e.jsx("ol", { style: { margin: 0, paddingLeft: 20 }, children: d.map((a) => /* @__PURE__ */ e.jsxs("li", { style: { marginTop: 4 }, children: [
      /* @__PURE__ */ e.jsx("strong", { children: a.heroName }),
      a.heroName !== ee[a.heroClass]?.name && `, ${ee[a.heroClass]?.name ?? ""}`,
      " · level ",
      a.level,
      " · ",
      a.score,
      " points · ",
      a.turns,
      " turns",
      /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", style: { display: "block" }, children: [
        [a.weaponName, a.armorName, ...a.relics.map((i) => Us.get(i)?.name)].filter(Boolean).join(", "),
        " (",
        a.date,
        ")"
      ] })
    ] }, a.id)) })
  ] });
};
function Lo(s) {
  const t = s.code ? ll(s.code) : null;
  return t?.ok ? t.setup : { seed: s.seed, heroClass: s.heroClass, difficulty: s.difficulty, maxDepth: s.maxDepth, challenges: Nn(s.challenges), ascension: 0, heroic: !1, bossRush: !1, mystery: !1 };
}
function Mo({ engine: s, onPlay: t }) {
  const [l, d] = N.useState(ai), [a, i] = N.useState(""), r = s.state.config, c = l.find((x) => x.seed === r.seed && x.heroClass === r.heroClass);
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "seed-bookmarks", children: [
    /* @__PURE__ */ e.jsx("strong", { children: "Saved seeds" }),
    /* @__PURE__ */ e.jsxs(
      "form",
      {
        className: "spd-bookmark-form",
        onSubmit: (x) => {
          x.preventDefault(), d(ti({ seed: r.seed, heroClass: r.heroClass, note: a, savedAt: (/* @__PURE__ */ new Date()).toISOString(), difficulty: r.difficulty, maxDepth: r.maxDepth, challenges: r.challenges ?? [], code: yn(r) ? Cn(vn(r)) : void 0 })), i("");
        },
        children: [
          /* @__PURE__ */ e.jsx(
            "input",
            {
              type: "text",
              value: a,
              maxLength: 120,
              onChange: (x) => i(x.target.value),
              placeholder: c?.note || "Why is this one worth coming back to?",
              "aria-label": "Note for this run's seed"
            }
          ),
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn", type: "submit", children: c ? "Update note" : "Save this run's seed" })
        ]
      }
    ),
    l.map((x) => /* @__PURE__ */ e.jsxs("div", { className: "spd-bookmark", children: [
      /* @__PURE__ */ e.jsxs("div", { children: [
        /* @__PURE__ */ e.jsx("strong", { children: x.note || x.seed }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          ee[x.heroClass]?.name ?? x.heroClass,
          " · ",
          Zn(x.maxDepth),
          x.difficulty === "hard" ? " · Hard" : "",
          x.challenges.length ? ` · ${x.challenges.length} ${x.challenges.length === 1 ? "omen" : "omens"}` : "",
          x.note ? ` · ${x.seed}` : ""
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", children: [
        t && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => t(Lo(x)), children: "Play" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "aria-label": `Remove ${x.note || x.seed}`, onClick: () => d(li(x.seed, x.heroClass)), children: "Remove" })
      ] })
    ] }, `${x.seed}|${x.heroClass}`))
  ] });
}
const zo = (s) => s ? s.slice(0, 10) : "";
function Ho(s) {
  return [
    ["Gear", s.finalGear?.join(", ")],
    ["Finds", (s.rareFinds ?? s.notable)?.join(", ")],
    ["Bosses", s.bosses?.map(ci).join(", ")],
    ["Origin", s.origin ? vs.get(s.origin)?.name : void 0],
    ["Boon", s.boon ? hi(s.boon)?.name ?? s.boon : void 0],
    ["Omens", [...(s.challenges ?? []).map(Ht), s.heroic ? "Heroic" : "", s.ascension ? `Ascension ${s.ascension}` : ""].filter(Boolean).join(", ")],
    ["Party", s.party?.join(", ")],
    ["Gold", s.goldFound !== void 0 ? `${s.goldFound} found, ${s.goldSpent ?? 0} spent` : void 0],
    ["Damage", s.damageDealt !== void 0 ? `${s.damageDealt} dealt, ${s.damageTaken ?? 0} taken` : void 0],
    ["Mind", s.sanityLow !== void 0 ? `lowest ${s.sanityLow}${s.darkTurns ? `, ${s.darkTurns} turns in the dark` : ""}` : void 0],
    ["At the end", s.conditions?.join(". ")],
    ["Seed", s.seed],
    ["Version", s.party ? void 0 : wn(s) ?? void 0]
  ].filter((l) => !!l[1]);
}
const Wo = ({ engine: s, history: t, onReplaySeed: l }) => {
  const [d, a] = N.useState({ outcome: "all", sortBy: "date", kind: "all", query: "" }), [i, r] = N.useState([]), [c, x] = N.useState(null), m = ii(t, d), h = ri(t), f = [...new Set(t.map(Wn))], k = i.map((j) => t.find((I) => I.id === j)), $ = k[0] && k[1] ? oi(k[0], k[1], di()) : null, y = (j) => j >= 0 ? `+${j}` : `${j}`;
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-archive", "data-testid": "archive", children: [
    h.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-bests", "aria-label": "Personal records", children: h.map((j) => /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
      /* @__PURE__ */ e.jsx("span", { children: j.label }),
      /* @__PURE__ */ e.jsx("strong", { children: j.value }),
      /* @__PURE__ */ e.jsx("small", { className: "spd-hint-line", children: j.run.name ?? ee[j.run.heroClass]?.name ?? "" })
    ] }, j.label)) }),
    h.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Records count ordinary, daily and weekly runs. Challenge, seeded and party runs are listed below on their own." }),
    /* @__PURE__ */ e.jsx(Mo, { engine: s, onPlay: l }),
    t.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-archive-bar", children: [
      /* @__PURE__ */ e.jsxs("select", { "aria-label": "Show runs by outcome", value: d.outcome, onChange: (j) => a({ ...d, outcome: j.target.value }), children: [
        /* @__PURE__ */ e.jsx("option", { value: "all", children: "Every outcome" }),
        /* @__PURE__ */ e.jsx("option", { value: "victory", children: "Ended well" }),
        /* @__PURE__ */ e.jsx("option", { value: "dead", children: "Deaths" })
      ] }),
      f.length > 1 && /* @__PURE__ */ e.jsxs("select", { "aria-label": "Show runs by kind", value: d.kind, onChange: (j) => a({ ...d, kind: j.target.value }), children: [
        /* @__PURE__ */ e.jsx("option", { value: "all", children: "Every kind" }),
        f.map((j) => /* @__PURE__ */ e.jsx("option", { value: j, children: Ya[j] }, j))
      ] }),
      /* @__PURE__ */ e.jsxs("select", { "aria-label": "Sort runs by", value: d.sortBy, onChange: (j) => a({ ...d, sortBy: j.target.value }), children: [
        /* @__PURE__ */ e.jsx("option", { value: "date", children: "Newest" }),
        /* @__PURE__ */ e.jsx("option", { value: "score", children: "Score" }),
        /* @__PURE__ */ e.jsx("option", { value: "depth", children: "Depth" }),
        /* @__PURE__ */ e.jsx("option", { value: "kills", children: "Kills" }),
        /* @__PURE__ */ e.jsx("option", { value: "turns", children: "Turns" })
      ] }),
      /* @__PURE__ */ e.jsx("input", { type: "search", "aria-label": "Search past runs", placeholder: "Name, foe, gear, seed…", value: d.query, onChange: (j) => a({ ...d, query: j.target.value }) })
    ] }),
    $ && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "run-comparison-box", children: [
      /* @__PURE__ */ e.jsxs("strong", { children: [
        $.runA.name ?? "First",
        " beside ",
        $.runB.name ?? "second"
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Score ",
        y($.scoreDelta),
        " · Depth ",
        y($.depthDelta),
        " · Kills ",
        y($.killsDelta),
        " · Turns ",
        y($.turnsDelta)
      ] }),
      ($.onlyAGear.length > 0 || $.onlyBGear.length > 0) && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Gear: ",
        $.onlyAGear.join(", ") || "—",
        " against ",
        $.onlyBGear.join(", ") || "—"
      ] }),
      $.pacingRows.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Reached on turn: ",
        $.pacingRows.slice(0, 5).map((j) => `Floor ${j.depth}: ${j.turnA ?? "—"} and ${j.turnB ?? "—"}`).join(" · ")
      ] })
    ] }),
    m.length === 0 && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: t.length ? "No run matches." : "Nobody has gone down yet. Finished runs are written here." }),
    m.map((j) => /* @__PURE__ */ e.jsxs("details", { className: "spd-inspect-box spd-run", style: { marginTop: 0 }, children: [
      /* @__PURE__ */ e.jsxs("summary", { children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          j.name ?? ee[j.heroClass]?.name ?? "A delver",
          Wn(j) !== "random" && /* @__PURE__ */ e.jsx("span", { className: "spd-run-tag", children: Ya[Wn(j)] })
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          zt(j),
          " · Level ",
          j.level
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          j.outcome === "victory" ? `${j.ending ? Ks(j.ending, j.maxDepth ?? 25).title : "Victory"}, Floor ${j.depth}${j.endless ? " of the Endless Depths" : ""}` : j.cause || `Fell on Floor ${j.depth}`,
          " · ",
          j.score.toLocaleString("en-US"),
          " points",
          j.turns ? ` · ${j.turns.toLocaleString("en-US")} turns` : "",
          " · ",
          j.kills,
          " kills",
          j.date ? ` · ${zo(j.date)}` : ""
        ] })
      ] }),
      /* @__PURE__ */ e.jsx("dl", { children: Ho(j).map(([I, F]) => /* @__PURE__ */ e.jsxs(Ee.Fragment, { children: [
        /* @__PURE__ */ e.jsx("dt", { children: I }),
        /* @__PURE__ */ e.jsx("dd", { children: F })
      ] }, I)) }),
      j.routes && j.routes.length > 0 && /* @__PURE__ */ e.jsxs("details", { className: "spd-run-route", children: [
        /* @__PURE__ */ e.jsx("summary", { children: "Route by floor" }),
        /* @__PURE__ */ e.jsx("ol", { children: j.routes.map((I) => /* @__PURE__ */ e.jsxs("li", { children: [
          /* @__PURE__ */ e.jsxs("strong", { children: [
            "Floor ",
            I.depth
          ] }),
          " ",
          I.turns,
          " turns",
          I.rooms > 1 ? ` · ${I.seen >= I.rooms ? "every room seen" : `skipped ${I.rooms - I.seen} of ${I.rooms} rooms`}` : "",
          I.returns ? ` · came back ${I.returns === 1 ? "once" : `${I.returns} times`}` : "",
          I.finds.length ? ` · found ${I.finds.join(", ")}` : ""
        ] }, I.depth)) })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginTop: 6 }, children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => void Sn(j.party || /^(DAILY|WEEKLY)-/.test(j.seed) ? j.seed : Cn(kt(j))).then((I) => x(I ? j.id : null)), children: c === j.id ? "✓ Copied" : j.party || /^(DAILY|WEEKLY)-/.test(j.seed) ? "Copy seed" : "Copy run code" }),
        l && !j.party && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", title: "The same seed, omens, origin and length again. A chosen seed earns no embers or Ascension.", onClick: () => l(kt(j)), children: "Replay seed" }),
        /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${i.includes(j.id) ? "spd-btn-accent" : ""}`, "aria-pressed": i.includes(j.id), onClick: () => r((I) => I.includes(j.id) ? I.filter((F) => F !== j.id) : [...I.slice(-1), j.id]), children: i.includes(j.id) ? "✓ Comparing" : "Compare" })
      ] })
    ] }, j.id))
  ] });
}, qo = ["gnoll brute", "poison", "the dark", "Vaelor"];
function Go(s, t) {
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
    depth: t,
    level: 2 + t,
    kills: 10 * t,
    score: 900 * t,
    turns: 420 * t,
    cause: `Slain by gnoll brute on Floor ${t}`,
    slainBy: "gnoll brute",
    finalGear: ["Longsword +2", "Scale Armor"]
  };
}
const Uo = ({ engine: s, onConclude: t, onRefresh: l }) => {
  const d = pi(s.state), a = (r, c) => {
    s.debugLean(r), c === "climb" ? (s.beginAmuletAscent(), s.debugConcludeClimb()) : c !== "offer" && s.claimAmuletVictory(c), t();
  }, i = { display: "flex", flexWrap: "wrap", gap: 6, margin: "6px 0" };
  return /* @__PURE__ */ e.jsxs("details", { className: "spd-inspect-box", style: { marginTop: 0, marginBottom: 10 }, "data-testid": "conclusion-lab", children: [
    /* @__PURE__ */ e.jsx("summary", { children: /* @__PURE__ */ e.jsx("strong", { children: "Endings and deaths" }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
      "Flame ",
      d.flame.toFixed(1),
      " · dark ",
      d.dark.toFixed(1),
      " · rest ",
      d.rest.toFixed(1),
      " · leaning: ",
      mi(s.state) ?? "none"
    ] }),
    /* @__PURE__ */ e.jsxs("div", { style: i, children: [
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => a("flame", "return"), children: bs.rekindled.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => a("dark", "return"), children: bs.long_dark.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => a("rest", "return"), children: bs.last_verse.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => a("balance", "return"), children: bs.tenth_watch.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => a("none", "climb"), children: bs.homecoming.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => a("none", "leave"), children: bs.daylight.title })
    ] }),
    /* @__PURE__ */ e.jsx("div", { style: i, children: ["flame", "dark", "rest", "balance", "none"].map((r) => /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => a(r, "offer"), children: [
      "Crown, ",
      r
    ] }, r)) }),
    /* @__PURE__ */ e.jsx("div", { style: i, children: qo.map((r) => /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => {
      s.debugDie(r), t();
    }, children: [
      "Die: ",
      r
    ] }, r)) }),
    /* @__PURE__ */ e.jsxs("div", { style: i, children: [
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => {
        for (let r = 0; r < 6; r++) ui(Go(r, 3 + r * 2));
        l();
      }, children: "Add six past runs" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => {
        s.debugTrace({ id: `dev-${Date.now()}`, name: "Berit Pike", heroClass: "huntress", depth: 1, slainBy: "gnoll brute" }), l();
      }, children: "Trace on this floor" }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => {
        xi((r) => {
          r.met = [];
        }), l();
      }, children: [
        "Forget traces met (",
        ra().met.length,
        ")"
      ] }),
      /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
        gi().length,
        " runs in the archive"
      ] })
    ] })
  ] });
}, Yo = ["sewers", "prison", "caves", "metropolis", "halls"], Nt = (s) => As[s].name, Yn = (s) => s.length < 2 ? s.join("") : `${s.slice(0, -1).join(", ")} and ${s[s.length - 1]}`;
function Ko(s) {
  const t = oa.get(s);
  return t ? [...t.sold] : Object.entries(bi()).filter(([, l]) => l.has(s)).map(([l]) => l);
}
const Vo = {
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
}, Qo = {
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
function Jo(s) {
  const t = Qe[s], l = [], d = oa.get(s), a = ji.get(s), i = sa.get(s);
  d ? d.regions.length && l.push(`${Yn(d.regions.map(Nt))}: floors, chests, and what foes carry.`) : a ? l.push("boss" in a.source ? "A guardian’s trophy, once a run." : "A hidden reliquary, once a run.") : i ? l.push(`${Nt(i.region)}: ${i.place}.`) : Mt.includes(s) ? l.push("Elites, and drawn out of a piece by an arcanist.") : l.push(Vo[s] ?? Qo[t.category] ?? "Somewhere below.");
  const r = Ko(s);
  r.length && l.push(`${d && !d.regions.length ? "Only sold" : "Sold"} by the ${Yn(r.map((c) => Wt[c].name.replace(/^The /, "")))}.`);
  for (const c of qt.filter((x) => x.resultTemplateId === s)) l.push(`Alchemy pot: ${Yn(c.ingredients.map((x) => Qe[x]?.name ?? x))}.`);
  return d && (d.category === "weapon" || d.category === "armor") && d.regions.length && l.push("An armorer can recast a plain piece of its tier in this pattern."), l;
}
function Xo() {
  return Object.values(Qe).map((s) => ({
    id: s.templateId,
    name: s.name,
    category: s.category,
    tier: s.tier,
    color: s.color,
    text: s.description,
    where: Jo(s.templateId),
    regions: oa.get(s.templateId)?.regions ?? (sa.has(s.templateId) ? [sa.get(s.templateId).region] : Yo)
  }));
}
const Zo = {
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
}, ed = [
  { asks: "gloam_mark", until: "dark_reading", text: "Whoever left the gloam marks wrote more than marks. How did they read it?" },
  { asks: "walked_dark", until: "hollow_met", text: "With the torch out, it felt as though something else had stopped to listen." },
  { asks: "hollow_met", until: "veiled_shrine", text: "The tall one looked at an empty corner before it looked at you. What stands there?" },
  { asks: "singing_stone", until: "choir_circle", text: "The stone knows half a tune. Somebody sat somewhere and sang the rest." },
  { asks: "veiled_door", until: "veiled_peddler", text: "Someone had swept the floor behind the door that was not there." },
  { asks: "secret_chamber", until: "lair_terror", text: "Some of the walls that breathe have claw marks on this side." },
  { asks: "vigil_lamp", until: "avenues_lit", text: "The vigil lamps were on somebody's round. Who is still waiting for them?" }
], sd = ({ profile: s }) => {
  const t = Va.filter((l) => s.endings[l]);
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-archive", "data-testid": "journal-endings", children: [
    t.map((l) => {
      const d = bs[l], a = s.endings[l];
      return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, borderColor: d.color }, children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: d.icon }),
          " ",
          d.title
        ] }),
        /* @__PURE__ */ e.jsx("p", { style: { margin: "4px 0" }, children: d.memory }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          "First by ",
          a.name ? `${a.name}, ` : "",
          ee[a.heroClass]?.name ?? "a delver",
          a.first ? `, ${a.first}` : "",
          a.times > 1 ? ` · ${a.times} times since the first telling` : ""
        ] })
      ] }, l);
    }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: t.length === 0 ? "No descent has come to its end yet." : t.length < Va.length ? "It could have gone another way. What you do on the way down is most of it." : "You have seen it end every way it can." })
  ] });
}, nd = ({ profile: s, now: t }) => {
  const [l, d] = N.useState(""), a = l.trim().toLowerCase(), i = (...f) => !a || f.join(" ").toLowerCase().includes(a), r = /* @__PURE__ */ new Set([...s.craft, ...Object.keys(t?.deeds ?? {})]), c = Object.entries(Zo).filter(([f, k]) => r.has(f) && i(k.name, k.text)), x = [.../* @__PURE__ */ new Set([...s.gear, ...t?.gear ?? []])].map((f) => Lt.get(f) ?? fi.get(f)).filter((f) => !!f).filter((f) => i(f.name, f.text)), m = ed.filter((f) => r.has(f.asks) && !r.has(f.until) && i(f.text)), h = r.size > 0 || s.gear.length > 0 || !!t?.gear.length;
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-archive", "data-testid": "journal-fieldcraft", children: [
    /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Written down once you have seen it for yourself." }),
    h && /* @__PURE__ */ e.jsx("div", { className: "spd-archive-bar", children: /* @__PURE__ */ e.jsx("input", { type: "search", "aria-label": "Search fieldcraft", placeholder: "Search…", value: l, onChange: (f) => d(f.target.value) }) }),
    c.length > 0 && /* @__PURE__ */ e.jsx("strong", { children: "The dungeon" }),
    c.map(([f, k]) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
      /* @__PURE__ */ e.jsx("strong", { children: k.name }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: k.text })
    ] }, f)),
    m.length > 0 && /* @__PURE__ */ e.jsx("strong", { children: "Unresolved" }),
    m.map((f) => /* @__PURE__ */ e.jsx("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: f.text }) }, f.asks)),
    x.length > 0 && /* @__PURE__ */ e.jsx("strong", { children: "Gear, at work" }),
    x.map((f) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
      /* @__PURE__ */ e.jsx("strong", { children: f.name }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        f.text,
        f.drawback ? ` ${f.drawback}` : ""
      ] })
    ] }, f.id)),
    !c.length && !x.length && !m.length && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: h && a ? "Nothing matches." : "Nothing yet." })
  ] });
}, Kn = {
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
}, ad = ({ found: s }) => {
  const [t, l] = N.useState(""), [d, a] = N.useState("all"), i = N.useMemo(Xo, []), r = new Set(s), c = t.trim().toLowerCase(), x = i.filter((h) => (d === "all" || h.category === d) && (!c || `${h.name} ${h.where.join(" ")} ${r.has(h.id) ? `${h.text} ${Ka.get(h.id)?.name ?? ""}` : ""}`.toLowerCase().includes(c))), m = Object.keys(Kn).filter((h) => i.some((f) => f.category === h));
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-archive", "data-testid": "journal-compendium", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
      i.filter((h) => r.has(h.id)).length,
      " of ",
      i.length,
      " held. What an item does is written in once you have had one; where to look is not a secret."
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-archive-bar", children: [
      /* @__PURE__ */ e.jsx("input", { type: "search", "aria-label": "Search items", placeholder: "Name, place, merchant…", value: t, onChange: (h) => l(h.target.value) }),
      /* @__PURE__ */ e.jsxs("select", { "aria-label": "Kind of item", value: d, onChange: (h) => a(h.target.value), children: [
        /* @__PURE__ */ e.jsx("option", { value: "all", children: "Everything" }),
        m.map((h) => /* @__PURE__ */ e.jsx("option", { value: h, children: Kn[h] }, h))
      ] })
    ] }),
    x.map((h) => {
      const f = r.has(h.id), k = Ka.get(h.id);
      return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, borderColor: f ? h.color : void 0 }, children: [
        /* @__PURE__ */ e.jsx("strong", { children: h.name }),
        " ",
        /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          Kn[h.category],
          h.tier ? `, tier ${h.tier}` : "",
          f ? "" : ", not yet held"
        ] }),
        f && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: h.text }),
        f && k && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { children: k.name }),
          ": ",
          k.text,
          k.drawback ? ` ${k.drawback}` : ""
        ] }),
        h.where.map(($) => /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: /* @__PURE__ */ e.jsx("i", { children: $ }) }, $))
      ] }, h.id);
    }),
    !x.length && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Nothing matches." })
  ] });
}, td = {
  quartermaster: "bag",
  armorer: "shield",
  alchemist: "potion",
  arcanist: "spark",
  curio: "crown",
  peddler: "trade",
  archivist: "journal",
  lampless: "eye"
}, mn = {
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
}, ns = {
  all: { label: "All", has: () => !0 },
  gear: { label: "Gear", has: (s) => fn(s) },
  magic: { label: "Magic", has: (s) => s.category === "wand" || s.category === "scroll" || s.category === "potion" },
  other: { label: "Supplies", has: (s) => !fn(s) && !["wand", "scroll", "potion"].includes(s.category) }
}, wt = 300, Ct = 2, St = ({ items: s, value: t, onPick: l, label: d }) => {
  const a = Object.keys(ns).filter((i) => i === "all" || s.some(ns[i].has));
  return a.length < 3 ? null : /* @__PURE__ */ e.jsx("div", { className: "spd-mk-chips", role: "group", "aria-label": d, children: a.map((i) => /* @__PURE__ */ e.jsxs("button", { className: `spd-chip-btn ${t === i ? "active" : ""}`, "aria-pressed": t === i, onClick: () => l(i), children: [
    ns[i].label,
    " ",
    s.filter(ns[i].has).length
  ] }, i)) });
}, ld = ({ deltas: s }) => {
  const t = s.filter((l) => l.dir !== 0 && l.vs !== void 0).slice(0, 3);
  return t.length ? /* @__PURE__ */ e.jsx("span", { className: "spd-mk-glance", children: t.map((l) => /* @__PURE__ */ e.jsxs("span", { className: l.dir > 0 ? "spd-mk-up" : "spd-mk-down", children: [
    l.dir > 0 ? "▲" : "▼",
    " ",
    l.label,
    " ",
    l.vs,
    " → ",
    l.value
  ] }, l.key)) }) : null;
}, id = ({ engine: s, onCoopCommand: t, onClose: l, onRefresh: d }) => {
  const [a, i] = N.useState("wares"), [r, c] = N.useState(null), [x, m] = N.useState(/* @__PURE__ */ new Set()), [h, f] = N.useState(null), [k, $] = N.useState(null), [y, j] = N.useState(null), [I, F] = N.useState(null), [B, O] = N.useState("all"), [v, R] = N.useState("all"), [q, S] = N.useState(""), [_, W] = N.useState(null), Y = N.useRef(null), V = s.getFloor(), A = s.state.hero, M = A.gold, b = yi(V), z = Wt[b.kind], ye = s.evalCtx, U = (o) => `${s.getDisplayName(o)}${o.quantity > 1 ? ` ×${o.quantity}` : ""}`, le = [...V.buyback ?? []].reverse(), Re = s.getShopServices(), ie = V.shopHaggled ?? "none", ue = vi(A), de = s.packCapacity() - Qn(A.inventory), H = (o, u) => o ? W(u) : u.go();
  N.useEffect(() => {
    const o = Y.current;
    !o || o.gold === M || (Y.current = null, j({ text: o.text, tone: "good", undo: o.undo }));
  }, [M]);
  const ve = N.useRef(null);
  N.useEffect(() => {
    document.activeElement === document.body && ve.current?.focus({ preventScroll: !0 });
  });
  const X = (o, u, w, D) => {
    if (Y.current = { text: w, undo: D, gold: M }, j(null), t) t(o);
    else {
      const L = u();
      if (L === !1 || typeof L == "object" && L !== null && "ok" in L && !L.ok) {
        Y.current = null;
        const ne = s.state.log[s.state.log.length - 1];
        j({ text: ne?.text ?? "That did not go through.", tone: "bad" });
      } else s.state.hero.gold === M && (Y.current = null, j({ text: w, tone: "good", undo: D }));
    }
    d();
  }, Be = Rt(A, ye), Ae = (o, u) => {
    const w = V.shopItems.indexOf(o), D = o.item.id, L = u ? zs(u, b.kind) * Math.max(1, u.quantity) : 0;
    H(o.price >= wt || !!(u && xs(u) && qn(dn(u)) >= Ct), {
      title: `Buy ${U(o.item)}?`,
      lines: [`You pay ${o.price}g${L ? `, less ${L}g for ${U(u)}` : ""}.`, `Your purse: ${M}g → ${M - o.price + L}g.`, ...o.item.cursed ? ["It is cursed: once worn, it stays on until the curse is lifted."] : []],
      yes: `Buy · ${o.price - L}g`,
      go: () => X(
        { type: "buy_shop", index: w, itemId: D, ...u ? { tradeInId: u.id } : {} },
        () => s.buyShopItem(w, D, u?.id),
        `Bought ${U(o.item)} for ${o.price}g${u ? `, trading in ${U(u)}` : ""}.`
      )
    });
  }, Me = (o) => {
    const u = o.item, w = s.evaluateItem(u), D = o.price - M, L = nt(A, V, o, M), ne = Di(V, u.id), T = L !== null && D <= 0, K = T && Be && !nt(A, V, o, M, Be) ? Be : null, fe = K ? zs(K, b.kind) * Math.max(1, K.quantity) : 0, be = r === u.id || !!o.showpiece, is = ps(u);
    return /* @__PURE__ */ e.jsxs(
      "li",
      {
        className: `spd-mk-ware ${o.showpiece ? "spd-mk-show" : ""} ${o.isDeal ? "spd-mk-deal" : ""} ${D > 0 ? "spd-mk-short" : ""}`,
        style: ss(u),
        children: [
          /* @__PURE__ */ e.jsxs("button", { className: "spd-mk-ware-main", "aria-expanded": be, disabled: o.showpiece, onClick: () => c(be ? null : u.id), children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-icon-well", style: { borderColor: is ? os[is].color : s.getItemDisplayColor(u) }, children: /* @__PURE__ */ e.jsx(Le, { item: u, displayColor: s.getItemDisplayColor(u), size: o.showpiece ? 40 : 28 }) }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
              o.showpiece && /* @__PURE__ */ e.jsx("span", { className: "spd-mk-ribbon", children: "Showpiece · one of a kind" }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-shop-name", children: [
                /* @__PURE__ */ e.jsx("strong", { className: "spd-rar-name", children: U(u) }),
                " ",
                /* @__PURE__ */ e.jsx(Hs, { item: u, compact: !o.showpiece }),
                o.isDeal && /* @__PURE__ */ e.jsx("span", { className: "spd-deal-tag", children: "Marked down" }),
                u.cursed && /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-cursed", children: [
                  /* @__PURE__ */ e.jsx(C, { name: "skull", size: 12 }),
                  " Cursed"
                ] }),
                xs(u) && /* @__PURE__ */ e.jsx(Jn, { verdict: w.verdict }),
                xs(u) && /* @__PURE__ */ e.jsx(Ei, { mates: Pt(A, u) })
              ] }),
              !be && (w.deltas.some((Oe) => Oe.dir !== 0 && Oe.vs !== void 0) ? /* @__PURE__ */ e.jsx(ld, { deltas: w.deltas }) : /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line spd-mk-one", children: u.description })),
              !o.showpiece && /* @__PURE__ */ e.jsx("span", { className: "spd-mk-cue", "aria-hidden": "true", children: be ? "Hide details ▴" : "Details ▾" })
            ] })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-buy", children: [
            /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: `spd-btn ${L && !K ? "" : "spd-btn-accent"}`,
                disabled: !!L && !K,
                "aria-label": K ? `Trade in ${U(K)} for ${U(u)}` : `Buy ${U(u)} for ${o.price} gold`,
                onClick: () => Ae(o, K ?? void 0),
                children: [
                  o.originalPrice && o.originalPrice > o.price ? /* @__PURE__ */ e.jsxs("s", { children: [
                    o.originalPrice,
                    "g"
                  ] }) : null,
                  " ",
                  K ? `Trade · ${o.price - fe}g` : `${D > 0 ? "" : "Buy · "}${o.price}g`
                ]
              }
            ),
            D > 0 && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "Need ",
              D,
              "g more"
            ] }),
            o.held && /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Held for you" }),
            D > 0 && ne !== null && ne <= M && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-sm", title: on.hold.text, onClick: () => X({ type: "shop_service", service: "hold", itemId: u.id, price: ne }, () => s.useShopService({ service: "hold", itemId: u.id, price: ne }), `${U(u)} is held for you.`), children: [
              "Hold · ",
              ne,
              "g"
            ] }),
            K && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "Bag full: trades in ",
              U(K)
            ] }),
            T && !K && /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: u.templateId === "pack_strap" ? "Bag and pouches are at their largest" : _t(u) ? "Pouch full" : "Gear bag full" })
          ] }),
          be && /* @__PURE__ */ e.jsx("div", { className: "spd-mk-detail", children: /* @__PURE__ */ e.jsx(Xn, { engine: s, item: u, evaluation: w, headless: !0, coop: !!t }) })
        ]
      },
      u.id
    );
  }, Fe = V.shopItems.some((o) => ns[B].has(o.item)) ? ns[B].has : ns.all.has, te = V.shopItems.filter((o) => Fe(o.item)), Pe = te.filter((o) => o.showpiece), ts = te.filter((o) => !o.showpiece && !o.staple), ze = te.filter((o) => o.staple), Ce = A.inventory.map((o) => {
    const u = Bs(o), w = u ?? ki(A, o, ye), D = s.evaluateItem(o), L = zs(o, b.kind);
    return { it: o, refusal: u, guard: w, ev: D, unit: L, price: L * Math.max(1, o.quantity), extra: z.trade.includes(o.category), junk: !!o.junk || D.verdict === "junk" };
  }), qe = (o, u, w) => {
    t ? t({ type: "item_mark", itemId: o.id, mark: u, on: w }) : s.setItemMark(o.id, u, w), d();
  }, Je = (o) => o.junk && !o.guard ? 0 : xs(o.it) ? o.guard ? 2 : 1 : 3;
  Ce.sort((o, u) => Je(o) - Je(u) || u.price - o.price);
  const we = Ce.filter((o) => o.junk && !o.guard), ke = Ce.filter((o) => !o.guard && !o.junk && o.ev.verdict === "inferior" && !(o.it.affixes?.length || o.it.enchant || o.it.glyph || o.it.edges?.length || o.it.socketedRune)), ls = Ce.some((o) => ns[v].has(o.it)) ? ns[v].has : ns.all.has, Ne = q.trim().toLowerCase(), Te = Ce.filter((o) => ls(o.it) && (!Ne || U(o.it).toLowerCase().includes(Ne))), ce = (o) => o.reduce((u, w) => u + w.price, 0), pe = Ce.filter((o) => x.has(o.it.id) && !o.guard), xe = (o, u) => {
    const w = o.map((T) => T.it.id), D = o.filter((T) => xs(T.it) && qn(dn(T.it)) >= Ct && T.ev.verdict !== "junk"), L = o.filter((T) => T.ev.verdict === "upgrade" || T.ev.verdict === "potential"), ne = o.filter((T) => T.it.favorite);
    H(D.length + L.length + ne.length > 0, {
      title: o.length === 1 ? `Sell ${U(o[0].it)}?` : `Sell ${o.length} items?`,
      lines: [
        ...D.length ? [`${D.slice(0, 4).map((T) => `${os[dn(T.it)].name}: ${U(T.it)}`).join(", ")}${D.length > 4 ? ` and ${D.length - 4} more` : ""}.`] : [],
        ...L.length ? [`${L.slice(0, 4).map((T) => U(T.it)).join(", ")}${L.length > 4 ? ` and ${L.length - 4} more` : ""} may be better than what you wear.`] : [],
        ...ne.length ? ["It is one of your favourites."] : [],
        `You get ${ce(o)}g. It stays under Buy back at that price for as long as you are on this floor.`
      ],
      yes: `Sell · +${ce(o)}g`,
      go: () => Se(o, w, u)
    });
  }, Se = (o, u, w) => {
    m(/* @__PURE__ */ new Set()), X({ type: "sell_items", itemIds: u, bulk: w }, () => s.sellItems(u, w), `Sold ${o.length === 1 ? U(o[0].it) : `${o.length} items`} for ${ce(o)}g.`, u);
  }, _e = (o, u) => {
    o.forEach((w, D) => {
      D === o.length - 1 ? X({ type: "buyback", itemId: w }, () => s.buyBackItem(w), u) : t ? t({ type: "buyback", itemId: w }) : s.buyBackItem(w);
    });
  }, Ge = (o, u, w, D, L = D?.sanity ?? 0) => {
    const T = Za(o, V).find((fe) => fe.id === k), K = o === "transmute" || o === "barter";
    H(u >= wt || L > 0 || K, {
      title: `${on[o].name}${D ? `: ${U(D.item)}` : ""}?`,
      lines: [
        on[o].text,
        ...D && !K ? [ds(o, D)] : [],
        ...T ? [`${T.name}. ${T.text}`] : [],
        ...u ? [`Your purse: ${M}g → ${M - u}g.`] : [],
        ...L ? [`Your sanity: ${Math.round(ue)} → ${Math.round(ue - L)}. No gold.`] : [],
        ...K ? ["There is no buying it back."] : []
      ].filter(Boolean),
      yes: L ? `Agree · −${L} sanity` : `Agree · ${u}g`,
      go: () => X(
        { type: "shop_service", service: o, price: u, ...D ? { itemId: D.item.id } : {}, ...T ? { enchant: T.id } : {} },
        () => s.useShopService({ service: o, price: u, itemId: D?.item.id, enchant: T?.id }),
        w
      )
    });
  }, ds = (o, u) => {
    const w = u.item;
    if (o === "temper") return s.isItemIdentified(w) ? [`+${w.level} → +${w.level + 1}`, ...At(s.state.hero, w)].join(" · ") : "one level better, whatever it is";
    if (o === "enchant") {
      const D = w.category === "armor" ? w.glyph : w.enchant;
      return D ? `replaces ${D}` : "plain";
    }
    if (o === "edge") return w.edges?.length ? `${w.edges.length} of ${Qa.services.edge.most} edges` : "no edge yet";
    if (o === "charge") return `${w.charges ?? 0} of ${w.maxCharges} charges${Ft(s.state.hero, w) ? ", and gathering" : ""}`;
    if (o === "imbue") {
      const D = k ? et(w, k) : void 0;
      return D ? `gains ${D.name}: ${D.text}${D.drawback ? ` Price: ${D.drawback}` : ""}` : "";
    }
    if (o === "extract") return `${w.socketedRune} rune`;
    if (o === "recast") {
      const D = Ri(w, V);
      return D?.innate ? `becomes ${D.name}. ${D.innate.name}: ${D.innate.text}` : "";
    }
    if (o === "attune") return w.socketedRune ? `replaces the ${w.socketedRune} rune` : "no rune yet";
    if (o === "transmute" || o === "barter") {
      const D = dn(w), L = ["common", "uncommon", "rare", "epic", "legendary", "mythic"][qn(D) + 1];
      return o === "transmute" ? `for another ${os[D].name} ${w.category}` : `for ${L === "epic" ? "an" : "a"} ${os[L].name} ${w.category}`;
    }
    if (o === "rework") {
      const D = Bi(w);
      return D ? `${D.icon} ${D.name}: ${D.text}` : "";
    }
    return o === "uncurse" || o === "bargain" || o === "unname" ? "cursed" : "unidentified";
  }, De = [
    ["wares", "Buy", String(V.shopItems.length)],
    ["services", "Services", null],
    ["sell", "Sell", we.length ? `${we.length} junk` : null],
    ["buyback", "Buy back", String(le.length)]
  ], Xe = (o) => {
    if (o.ctrlKey || o.metaKey || o.altKey) return;
    if (_) {
      if (o.key !== "Escape") return;
      W(null), o.preventDefault(), o.stopPropagation();
      return;
    }
    if (o.target.tagName === "INPUT" && o.target.type === "search") {
      o.key !== "Escape" && o.stopPropagation();
      return;
    }
    const u = De.findIndex(([w]) => w === a);
    if (o.key === "ArrowDown" || o.key === "ArrowUp") Ti(o.currentTarget, o.key === "ArrowDown" ? 1 : -1);
    else if (o.key === "ArrowRight" || o.key === "ArrowLeft") {
      const w = De[(u + (o.key === "ArrowRight" ? 1 : De.length - 1)) % De.length][0];
      i(w), o.currentTarget.querySelector(`[data-tab="${w}"]`)?.focus();
    } else if (/^[1-4]$/.test(o.key)) i(De[Number(o.key) - 1][0]);
    else return;
    o.preventDefault(), o.stopPropagation();
  };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { ref: ve, tabIndex: -1, className: "spd-modal spd-shop-modal spd-mk", style: { "--mk": z.tint }, onClick: (o) => o.stopPropagation(), onKeyDown: Xe, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(C, { name: td[b.kind], size: 20 }),
        " ",
        z.name
      ] }),
      /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-purse", title: t ? "The party's purse" : "Your purse", children: [
        /* @__PURE__ */ e.jsx(C, { name: "gold", size: 16 }),
        " ",
        /* @__PURE__ */ e.jsx(Ni, { value: M })
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-mk-greeting", children: z.greeting }),
    V.merchant?.word && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", "data-testid": "merchant-word", children: V.merchant.word === "bad" ? "📒 They have heard you take what is not yours: prices are a tenth higher." : "🤝 They have heard well of you: prices are a little lower." }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-tabs", role: "tablist", "aria-label": "Merchant", children: De.map(([o, u, w]) => /* @__PURE__ */ e.jsxs("button", { role: "tab", "data-tab": o, "aria-selected": a === o, tabIndex: a === o ? 0 : -1, className: `tw-tab ${a === o ? "active" : ""}`, onClick: () => i(o), children: [
      u,
      w !== null && /* @__PURE__ */ e.jsx("span", { className: "tw-tab-n", children: w })
    ] }, o)) }),
    /* @__PURE__ */ e.jsx("div", { className: `spd-mk-note ${y ? `spd-mk-note-${y.tone}` : ""}`, role: "status", children: y ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsxs("span", { children: [
        /* @__PURE__ */ e.jsx(C, { name: y.tone === "good" ? "check" : "warning", size: 14 }),
        " ",
        y.text
      ] }),
      y.undo && y.undo.every((o) => V.buyback?.some((u) => u.item.id === o)) && /* @__PURE__ */ e.jsx("button", { className: "spd-chip-btn", onClick: () => _e(y.undo, "Sale undone."), children: "Undo" })
    ] }) : /* @__PURE__ */ e.jsxs("span", { children: [
      "Bag ",
      Qn(A.inventory),
      "/",
      s.packCapacity(),
      de <= 0 ? " · full" : "",
      z.tradeText ? ` · pays extra for ${z.tradeText}` : "",
      !t && s.getMerchantReputation().discountPct > 0 ? ` · Loyalty −${s.getMerchantReputation().discountPct}%` : ""
    ] }) }),
    _ && /* @__PURE__ */ e.jsx("div", { className: "spd-mk-confirm", role: "alertdialog", "aria-label": _.title, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-confirm-card", children: [
      /* @__PURE__ */ e.jsx("h4", { children: _.title }),
      _.lines.map((o) => /* @__PURE__ */ e.jsx("p", { children: o }, o)),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-confirm-row", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => W(null), children: "Cancel" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", autoFocus: !0, onClick: () => {
          W(null), _.go();
        }, children: _.yes })
      ] })
    ] }) }),
    a === "wares" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsx(St, { items: V.shopItems.map((o) => o.item), value: B, onPick: O, label: "Show wares" }),
      V.shopItems.length === 0 && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
        "The tables are bare. ",
        z.services.includes("restock") ? "Ask for new wares under Services." : ""
      ] }),
      Pe.length > 0 && /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-list", children: Pe.map(Me) }),
      ts.length > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("h4", { className: "spd-mk-h", children: "On the tables" }),
        /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-list", children: ts.map(Me) })
      ] }),
      ze.length > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("h4", { className: "spd-mk-h", children: "Supplies" }),
        /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-list", children: ze.map(Me) })
      ] }),
      V.shopItems.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-haggle", children: [
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            disabled: ie !== "none",
            onClick: () => {
              Y.current = null, j(null), t ? t({ type: "haggle" }) : s.haggleShop(), d();
            },
            children: ie === "none" ? "Haggle" : ie === "success" ? "Prices down 20%" : "Prices up 10%"
          }
        ),
        ie === "none" && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          "One try. ",
          Math.round(Qa.buy.haggleChance * 100),
          "%: everything here 20% cheaper. Otherwise 10% dearer."
        ] })
      ] }),
      !t && wi.has(b.kind) && /* @__PURE__ */ e.jsxs("section", { className: "spd-mk-service spd-mk-boxes", children: [
        /* @__PURE__ */ e.jsxs("header", { className: "spd-mk-service-head", children: [
          /* @__PURE__ */ e.jsx(C, { name: "help", size: 22 }),
          " ",
          /* @__PURE__ */ e.jsx("b", { children: "Sealed boxes" })
        ] }),
        /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Gear you can’t see until it is yours, or a Mythic Awakening Spark. One of each to a customer." }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-mk-row", children: Object.keys(Ja).map((o) => {
          const u = Ja[o];
          return /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn",
              disabled: Xa(A, V, o) !== null,
              title: Xa(A, V, o) ?? u.description,
              onClick: () => H(!0, {
                title: `Open the ${u.name}?`,
                lines: [u.description, `Your purse: ${M}g → ${M - u.cost}g.`, "What is inside is yours, wanted or not."],
                yes: `Open · ${u.cost}g`,
                go: () => {
                  const w = s.gambleCurioChest(o);
                  j(w.ok && w.item ? { text: w.isSpark ? `Jackpot! Won ${U(w.item)}!` : `Won ${U(w.item)}.`, tone: "good" } : { text: w.reason ?? "Could not open it.", tone: "bad" }), d();
                }
              }),
              children: b.wagers?.includes(o) ? `${u.name} · opened` : `${u.name} · ${u.cost}g`
            },
            o
          );
        }) })
      ] })
    ] }),
    a === "services" && /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-services", children: [
      A.edgeOffer && /* @__PURE__ */ e.jsxs("p", { className: "spd-mk-edge", children: [
        "Your gear is ready for a new edge. ",
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", onClick: l, children: "Choose it" })
      ] }),
      Re.map((o) => {
        const u = on[o.id];
        if (Ci.has(o.id)) {
          const T = o.from ?? 0, K = o.refusal ?? (M < T ? `Need ${T - M}g more` : null);
          return /* @__PURE__ */ e.jsx("section", { className: "spd-mk-service", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-service-head", children: [
            /* @__PURE__ */ e.jsx(C, { name: mn[o.id], size: 22 }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
              /* @__PURE__ */ e.jsx("strong", { children: u.name }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: K ?? u.text })
            ] }),
            /* @__PURE__ */ e.jsx(
              "button",
              {
                className: `spd-btn ${K ? "" : "spd-btn-accent"} ${o.sanity ? "spd-mk-mind" : ""}`,
                disabled: K !== null,
                "aria-label": `${u.name}${o.sanity ? ` for ${o.sanity} sanity` : T ? ` for ${T} gold` : ""}`,
                onClick: () => Ge(o.id, T, `${u.name}: done.`, void 0, o.sanity),
                children: o.refusal ? "—" : o.sanity ? `−${o.sanity} sanity` : T ? `${T}g` : "Take it"
              }
            )
          ] }) }, o.id);
        }
        if (o.id === "restock") {
          const T = o.from ?? 0;
          return /* @__PURE__ */ e.jsxs("section", { className: "spd-mk-service", children: [
            /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-service-head", children: [
              /* @__PURE__ */ e.jsx(C, { name: mn[o.id], size: 22 }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
                /* @__PURE__ */ e.jsx("strong", { children: u.name }),
                /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: u.text })
              ] }),
              /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${M >= T ? "spd-btn-accent" : ""}`, disabled: M < T, onClick: () => {
                Ge("restock", T, `New wares on the tables for ${T}g.`), i("wares");
              }, children: [
                T,
                "g"
              ] })
            ] }),
            M < T && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "Need ",
              T - M,
              "g more"
            ] })
          ] }, o.id);
        }
        if (o.id === "scout") {
          const T = o.from ?? 0;
          return /* @__PURE__ */ e.jsxs("section", { className: "spd-mk-service", children: [
            /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-service-head", children: [
              /* @__PURE__ */ e.jsx(C, { name: mn[o.id], size: 22 }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
                /* @__PURE__ */ e.jsx("strong", { children: u.name }),
                /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: u.text })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-mk-scout", children: Si.map((K) => b.scouted?.[K] ? /* @__PURE__ */ e.jsx("span", { className: "spd-mk-report", children: b.scouted[K] }, K) : /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: `spd-btn ${M >= T ? "spd-btn-accent" : ""}`,
                disabled: M < T,
                onClick: () => X({ type: "shop_service", service: "scout", enchant: K, price: T }, () => s.useShopService({ service: "scout", enchant: K, price: T }), "Report bought."),
                children: [
                  { danger: "Its dangers", prize: "Its prizes", way: "The way through" }[K],
                  " · ",
                  T,
                  "g"
                ]
              },
              K
            )) })
          ] }, o.id);
        }
        const w = h === o.id, D = Za(o.id, V), L = D.find((T) => T.id === k), ne = D.length ? o.targets.filter((T) => L && (L.slot === "any" || L.slot === T.item.category)) : o.targets;
        return /* @__PURE__ */ e.jsxs("section", { className: `spd-mk-service ${w ? "active" : ""}`, children: [
          /* @__PURE__ */ e.jsxs("button", { className: "spd-mk-service-head", "aria-expanded": w, disabled: !o.targets.length, onClick: () => f(w ? null : o.id), children: [
            /* @__PURE__ */ e.jsx(C, { name: mn[o.id], size: 22 }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
              /* @__PURE__ */ e.jsx("strong", { children: u.name }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: u.text })
            ] }),
            /* @__PURE__ */ e.jsx("span", { className: `spd-mk-from ${o.from !== null && o.from > M ? "spd-mk-poor" : ""}`, children: o.from === null ? o.targets[0]?.refusal ? "not now" : "nothing to do" : o.sanity ? `−${o.sanity} sanity` : o.from === 0 ? "no gold" : `from ${o.from}g` })
          ] }),
          w && D.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-mk-enchants", role: "group", "aria-label": `${u.name}: choose one`, children: D.map((T) => /* @__PURE__ */ e.jsxs("button", { className: `spd-mk-enchant ${k === T.id ? "active" : ""}`, "aria-pressed": k === T.id, onClick: () => $(T.id), children: [
            /* @__PURE__ */ e.jsx("strong", { children: T.name }),
            " ",
            /* @__PURE__ */ e.jsxs("span", { children: [
              T.slot === "any" ? "" : `${T.slot} · `,
              T.text
            ] })
          ] }, T.id)) }),
          w && ne.length > 0 && /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-targets", children: ne.map((T) => {
            const K = L !== void 0 && $i(o.id, T.item, L.id), fe = T.refusal ?? (K ? "It already carries that." : o.id === "imbue" && L && !et(T.item, L.id) ? "Nothing of that kind fits it." : M < T.price ? `Need ${T.price - M}g more` : null);
            return /* @__PURE__ */ e.jsxs("li", { className: "spd-mk-target", style: ss(T.item), children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Le, { item: T.item, displayColor: s.getItemDisplayColor(T.item), size: 24 }) }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
                /* @__PURE__ */ e.jsxs("span", { className: "spd-rar-name", children: [
                  U(T.item),
                  T.worn ? " (worn)" : ""
                ] }),
                /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: fe ?? ds(o.id, T) })
              ] }),
              /* @__PURE__ */ e.jsx(
                "button",
                {
                  className: `spd-btn ${fe ? "" : "spd-btn-accent"}`,
                  disabled: !!fe,
                  "aria-label": `${u.name} ${U(T.item)} for ${T.sanity ? `${T.sanity} sanity` : `${T.price} gold`}`,
                  onClick: () => Ge(o.id, T.price, `${u.name}: ${U(T.item)}, ${T.price}g.`, T),
                  children: T.sanity ? `−${T.sanity} sanity` : T.price ? `${T.price}g` : "Agree"
                }
              )
            ] }, T.item.id);
          }) })
        ] }, o.id);
      }),
      !t && /* @__PURE__ */ e.jsxs("section", { className: "spd-mk-service", children: [
        /* @__PURE__ */ e.jsxs("header", { className: "spd-mk-service-head", children: [
          /* @__PURE__ */ e.jsx(C, { name: "salvage", size: 22 }),
          " ",
          /* @__PURE__ */ e.jsx("b", { children: "Salvage anvil" }),
          /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
            "Scrap: ",
            A.salvageMaterials?.scrap ?? 0,
            " · Arcane Dust: ",
            A.salvageMaterials?.arcaneDust ?? 0
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
          "Spend ",
          Ws,
          " Scrap to reinforce gear (+1 up to +",
          st,
          "), or ",
          qs,
          " Arcane Dust to change one property for another of its kind (twice an item at most)."
        ] }),
        /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-targets", children: [A.equipment.weapon, A.equipment.armor, ...A.inventory.filter((o) => o.category === "weapon" || o.category === "armor")].filter((o) => !!o).slice(0, 6).map((o) => {
          const u = (A.salvageMaterials?.scrap ?? 0) >= Ws && o.level < st, w = (A.salvageMaterials?.arcaneDust ?? 0) >= qs && s.isItemIdentified(o) && Ii(o) === null;
          return /* @__PURE__ */ e.jsxs("li", { className: "spd-mk-target", children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Le, { item: o, displayColor: s.getItemDisplayColor(o), size: 22 }) }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-mk-ware-text", children: U(o) }),
            /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: "spd-btn",
                disabled: !u,
                onClick: () => {
                  s.craftReinforceWithScrap(o.id), d();
                },
                children: [
                  "Reinforce · ",
                  Ws,
                  " Scrap"
                ]
              }
            ),
            /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: "spd-btn",
                disabled: !w,
                onClick: () => {
                  s.craftRerollAffixes(o.id), d();
                },
                children: [
                  "Retune · ",
                  qs,
                  " Dust"
                ]
              }
            )
          ] }, o.id);
        }) })
      ] })
    ] }),
    a === "buyback" && /* @__PURE__ */ e.jsxs("ul", { className: "spd-mk-list", children: [
      le.length === 0 && /* @__PURE__ */ e.jsx("li", { className: "spd-hint-line", children: "Nothing sold here yet. What you sell waits here at the price you got for it." }),
      le.map((o) => /* @__PURE__ */ e.jsxs("li", { className: "spd-mk-target", style: ss(o.item), children: [
        /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Le, { item: o.item, displayColor: s.getItemDisplayColor(o.item), size: 24 }) }),
        /* @__PURE__ */ e.jsx("span", { className: "spd-mk-ware-text", children: /* @__PURE__ */ e.jsxs("span", { className: "spd-rar-name", children: [
          U(o.item),
          " ",
          /* @__PURE__ */ e.jsx(Hs, { item: o.item, compact: !0 })
        ] }) }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: M < o.price, onClick: () => _e([o.item.id], `Bought back ${U(o.item)} for ${o.price}g.`), children: [
          "Buy back · ",
          o.price,
          "g"
        ] })
      ] }, o.item.id))
    ] }),
    a === "sell" && (A.inventory.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Your backpack has nothing to sell." }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-sell-tools", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !we.length, onClick: () => xe(we, !0), children: we.length ? `Sell all junk (${we.length}) · +${ce(we)}g` : "No junk to sell" }),
        ke.length > 0 && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", title: "Weaker than what you wear, and with no property of its own. Nothing is sold until you say so.", onClick: () => m(/* @__PURE__ */ new Set([...x, ...ke.map((o) => o.it.id)])), children: [
          "Tick weaker gear (",
          ke.length,
          ")"
        ] }),
        pe.length > 0 && /* @__PURE__ */ e.jsxs("button", { className: "spd-chip-btn", onClick: () => m(/* @__PURE__ */ new Set()), children: [
          "Clear (",
          pe.length,
          ")"
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-sift", children: [
        /* @__PURE__ */ e.jsx(St, { items: A.inventory, value: v, onPick: R, label: "Show items" }),
        A.inventory.length > 8 && /* @__PURE__ */ e.jsx("input", { type: "search", className: "spd-mk-find", placeholder: "Find an item", "aria-label": "Find an item to sell", value: q, onChange: (o) => S(o.target.value) })
      ] }),
      Te.length === 0 && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Nothing you carry matches." }),
      /* @__PURE__ */ e.jsx("ul", { className: "spd-sell-list", "aria-label": "Items to sell", children: Te.map(({ it: o, refusal: u, guard: w, ev: D, unit: L, price: ne, extra: T, junk: K }) => /* @__PURE__ */ e.jsxs("li", { className: `spd-sell-row ${x.has(o.id) ? "selected" : ""} ${w ? "spd-sell-guarded" : ""}`, style: ss(o), children: [
        /* @__PURE__ */ e.jsx("label", { className: "spd-sell-pick", children: /* @__PURE__ */ e.jsx(
          "input",
          {
            type: "checkbox",
            checked: x.has(o.id) && !w,
            disabled: !!w,
            onChange: () => {
              const fe = new Set(x);
              fe.delete(o.id) || fe.add(o.id), m(fe);
            },
            "aria-label": `Select ${U(o)}`
          }
        ) }),
        /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Le, { item: o, displayColor: s.getItemDisplayColor(o), size: 22 }) }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-row-main", "aria-expanded": I === o.id, "aria-label": `About ${U(o)}`, onClick: () => F(I === o.id ? null : o.id), children: [
          /* @__PURE__ */ e.jsx("span", { className: "spd-row-name spd-rar-name", children: U(o) }),
          /* @__PURE__ */ e.jsxs("span", { className: "spd-row-sub", children: [
            /* @__PURE__ */ e.jsx(Hs, { item: o, compact: !0 }),
            " ",
            /* @__PURE__ */ e.jsx(Jn, { verdict: K && D.verdict !== "junk" ? "junk" : D.verdict }),
            T ? /* @__PURE__ */ e.jsx("span", { className: "spd-mk-up", title: `${z.name}s pay extra for this`, children: "▲ pays extra" }) : null,
            w ? /* @__PURE__ */ e.jsxs("span", { className: "spd-guard", children: [
              /* @__PURE__ */ e.jsx(C, { name: "lock", size: 11 }),
              " ",
              w
            ] }) : null
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-row-side", children: [
          /* @__PURE__ */ e.jsx(
            "button",
            {
              className: `spd-chip-btn ${o.junk ? "active" : ""}`,
              "aria-pressed": !!o.junk,
              "aria-label": `Mark ${U(o)} for sale later`,
              title: o.locked ? "Take the protection off first" : 'Junk: goes with the next "Sell all junk"',
              disabled: !!o.locked || !!u,
              onClick: () => qe(o, "junk", !o.junk),
              children: /* @__PURE__ */ e.jsx(C, { name: "trash", size: 15 })
            }
          ),
          /* @__PURE__ */ e.jsxs(
            "button",
            {
              className: "spd-btn spd-sell-one",
              disabled: !!u,
              title: u ?? `Sell ${o.quantity > 1 ? "the stack" : "it"} for ${ne}g`,
              "aria-label": `Sell ${U(o)} for ${ne} gold`,
              onClick: () => xe([Ce.find((fe) => fe.it.id === o.id)], !1),
              children: [
                "+",
                ne,
                "g"
              ]
            }
          )
        ] }),
        I === o.id && /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-detail", children: [
          /* @__PURE__ */ e.jsx(Xn, { engine: s, item: o, evaluation: D, headless: !0, brief: !0, coop: !!t }),
          /* @__PURE__ */ e.jsxs("div", { className: "tw-more-row", children: [
            /* @__PURE__ */ e.jsxs("button", { className: `spd-chip-btn ${o.locked ? "active" : ""}`, "aria-pressed": !!o.locked, title: "Protected items are never sold, dropped or salvaged.", onClick: () => qe(o, "locked", !o.locked), children: [
              /* @__PURE__ */ e.jsx(C, { name: "lock", size: 13 }),
              " ",
              o.locked ? "Protected" : "Protect"
            ] }),
            /* @__PURE__ */ e.jsx("button", { className: `spd-chip-btn ${o.favorite ? "active" : ""}`, "aria-pressed": !!o.favorite, title: "Kept out of every bulk sale", onClick: () => qe(o, "favorite", !o.favorite), children: "★ Favourite" }),
            o.quantity > 1 && /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: "spd-chip-btn",
                disabled: !!u,
                "aria-label": `Sell one ${s.getDisplayName(o)} for ${L} gold`,
                onClick: () => X({ type: "sell_item", itemId: o.id }, () => s.sellItem(o.id), `Sold one ${s.getDisplayName(o)} for ${L}g.`),
                children: [
                  "Sell one · +",
                  L,
                  "g"
                ]
              }
            )
          ] })
        ] })
      ] }, o.id)) }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-sell-footer", children: [
        /* @__PURE__ */ e.jsx("span", { children: pe.length ? `${pe.length} ticked. Purse: ${M}g → ${M + ce(pe)}g` : "Tick items to sell several at once." }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", disabled: !pe.length, onClick: () => xe(pe, !0), children: [
          "Sell ticked",
          pe.length ? ` · +${ce(pe)}g` : ""
        ] })
      ] })
    ] }))
  ] }) });
}, rd = { warrior: "clsWarrior", mage: "clsMage", rogue: "clsRogue", huntress: "clsHuntress", duelist: "clsDuelist", cleric: "clsCleric" }, la = (s) => rd[s], od = ({ engine: s, onCoopCommand: t, onClose: l, onRefresh: d }) => {
  const a = (i) => s.state.hero.inventory.filter((r) => r.templateId === i).reduce((r, c) => r + c.quantity, 0);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (i) => i.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "potion", size: 20 }),
        " Alchemy Pot"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: qt.map((i) => {
      const r = {};
      i.ingredients.forEach((x) => r[x] = (r[x] ?? 0) + 1);
      const c = Object.entries(r).every(([x, m]) => a(x) >= m);
      return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }, children: [
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("strong", { children: i.name }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: i.description }),
          /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
            "Needs: ",
            Object.entries(r).map(([x, m]) => `${Qe[x]?.name ?? x} (${a(x)}/${m})`).join(", ")
          ] })
        ] }),
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-accent",
            disabled: !c,
            onClick: () => {
              t ? t({ type: "brew_recipe", recipeId: i.id }) : (s.brewRecipe(i.id), d());
            },
            children: "Brew"
          }
        )
      ] }, i.id);
    }) })
  ] }) });
}, dd = ({ engine: s, shrine: t, onClose: l, onRefresh: d, onCoopAccept: a }) => {
  const i = nr[t.kind], r = s.state.hero, c = Math.max(4, Math.round(r.maxHp * 0.25)), x = t.kind === "blood" ? r.hp > c : t.kind === "greed" ? r.gold >= Gn(s.getFloor().depth) : !0, m = Gn(s.getFloor().depth), h = Gn(s.getFloor().depth, !0), f = (k) => {
    a ? a(t.id, k) : s.activateShrine(t.id, k), d(), l();
  };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end", onClick: (k) => k.stopPropagation(), style: { maxWidth: 420 }, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", style: { width: "100%" }, children: [
      /* @__PURE__ */ e.jsxs("h3", { style: { margin: 0, color: i.color }, children: [
        i.icon,
        " ",
        i.name
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { style: { margin: 0, fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: i.desc }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { width: "100%", textAlign: "left", borderColor: i.color }, children: [
      /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)", marginBottom: 4 }, children: [
        /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--blood-hi)" }, children: "Offering:" }),
        " ",
        t.kind === "blood" ? `${c} HP (25% Max HP)` : t.kind === "greed" ? `${m}g (you carry ${r.gold}g)` : i.costLabel
      ] }),
      /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)" }, children: [
        /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--venom-hi)" }, children: "Blessing / Outcome:" }),
        " ",
        i.rewardLabel
      ] }),
      t.kind === "greed" && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "A grand offering (",
        h,
        "g) buys a guardian's hoard instead: identified weapon or armor, Epic or better. The altar answers once."
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { marginTop: 6 }, children: [
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          disabled: !x,
          onClick: () => f(!1),
          children: x ? `${i.icon} ${t.kind === "greed" ? `Offer ${m}g` : "Accept Trade"}` : t.kind === "greed" ? `Need ${m - r.gold}g more` : "Cannot Afford Offering"
        }
      ),
      t.kind === "greed" && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", disabled: r.gold < h, title: "Identified weapon or armor, Epic or better", onClick: () => f(!0), children: r.gold < h ? `Grand offering: ${h}g` : `Grand offering · ${h}g` }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: l, children: "Leave Shrine" })
    ] })
  ] }) });
}, cd = ({ offer: s, onUse: t, onPast: l, onClose: d }) => s ? /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: d, "data-testid": "station-prompt", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end", role: "alertdialog", "aria-modal": "true", "aria-labelledby": "spd-station-title", onClick: (a) => a.stopPropagation(), style: { maxWidth: 440 }, children: [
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
    /* @__PURE__ */ e.jsx("button", { className: "spd-btn", autoFocus: !0, onClick: d, children: "Leave it" }),
    /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => {
      l(), d();
    }, children: "Step past" }),
    /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !!s.short, title: s.short, onClick: () => {
      t(), d();
    }, children: s.short ?? s.action })
  ] })
] }) }) : null, hd = ({ engine: s, challengeId: t, onClose: l, onRefresh: d }) => {
  const a = s.getChallengeBargain(t);
  if (!a) return null;
  const i = s.state.hero, { champion: r, rewardItem: c } = a, x = c ? c.category === "weapon" ? i.equipment.weapon : i.equipment.armor : void 0, m = (h) => h.category === "weapon" ? `${h.minDmg ?? 0}-${h.maxDmg ?? 0} dmg, tier ${h.tier ?? 1}, +${h.level}` : `${h.minDr ?? 0}-${h.maxDr ?? 0} armor, tier ${h.tier ?? 1}, +${h.level}`;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end", onClick: (h) => h.stopPropagation(), style: { maxWidth: 440 }, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", style: { width: "100%" }, children: [
      /* @__PURE__ */ e.jsxs("h3", { style: { margin: 0, color: a.color }, children: [
        a.icon,
        " ",
        a.name,
        " ",
        /* @__PURE__ */ e.jsx("span", { style: { fontSize: "var(--spd-fs-md)", color: "var(--bone-2)" }, children: "(optional)" })
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { style: { margin: 0, fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: a.desc }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { width: "100%", textAlign: "left", borderColor: "var(--blood-hi)" }, children: [
      /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)", marginBottom: 4 }, children: [
        /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--blood-hi)" }, children: "Risk:" }),
        " ",
        a.risk
      ] }),
      r && /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: [
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx(C, { name: "sword", size: 14 }),
          " ",
          /* @__PURE__ */ e.jsx("strong", { children: r.name }),
          ": ",
          r.hp,
          " HP, hits for ",
          r.minDmg,
          "-",
          r.maxDmg
        ] }),
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx(C, { name: "spark", size: 14 }),
          " ",
          r.tell
        ] }),
        /* @__PURE__ */ e.jsxs("div", { style: { color: i.hp < r.hp ? "var(--blood-hi)" : "var(--venom-hi)" }, children: [
          /* @__PURE__ */ e.jsx(C, { name: "heart", size: 14 }),
          " You: ",
          i.hp,
          "/",
          i.maxHp,
          " HP"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { width: "100%", textAlign: "left", borderColor: "#22c55e" }, children: [
      /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)", marginBottom: 4 }, children: [
        /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--venom-hi)" }, children: "Reward:" }),
        " ",
        a.reward
      ] }),
      c && /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: [
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx(C, { name: "crown", size: 14 }),
          " ",
          /* @__PURE__ */ e.jsx("strong", { children: s.getDisplayName(c) }),
          ": ",
          m(c)
        ] }),
        /* @__PURE__ */ e.jsxs("div", { style: { color: "var(--bone-2)" }, children: [
          "Now wearing: ",
          x ? `${s.getDisplayName(x)} (${m(x)})` : "nothing"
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
            s.acceptChallenge(t), d(), l();
          },
          children: [
            a.icon,
            " Break the Seal"
          ]
        }
      ),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: l, children: "Not now" })
    ] })
  ] }) });
}, pd = ({ engine: s, onCoopCommand: t, onClose: l, onRefresh: d }) => {
  const a = s.state.hero, [i, r] = N.useState(null), c = N.useRef(0), x = ee[a.heroClass], m = x.subclasses.find((h) => h.id === a.subclass);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal tw-sheet", role: "dialog", "aria-label": "Character sheet", onClick: (h) => h.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(C, { name: la(a.heroClass), size: 22 }),
        " ",
        m ? m.name : x.name,
        ", level ",
        a.level
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("dl", { className: "tw-statgrid", children: [
      ["heart", "Health", `${a.hp}/${a.maxHp}`],
      ["shield", "Shield", `${a.shield}/${a.maxShield}`],
      ["strength", "Strength", a.strength],
      ["target", "Accuracy", a.attackSkill],
      ["move", "Evasion", a.defenseSkill],
      ["skull", "Kills", a.kills]
    ].map(([h, f, k]) => /* @__PURE__ */ e.jsxs("div", { children: [
      /* @__PURE__ */ e.jsx(C, { name: h, size: 18 }),
      /* @__PURE__ */ e.jsx("dt", { children: f }),
      /* @__PURE__ */ e.jsx("dd", { children: k })
    ] }, f)) }),
    /* @__PURE__ */ e.jsxs("h4", { children: [
      "Subclass ",
      /* @__PURE__ */ e.jsx("small", { children: a.subclass !== "none" ? m?.name : a.level >= 3 ? "Choose one; it is for the whole run" : "You choose at level 3" })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-two", children: x.subclasses.map((h) => /* @__PURE__ */ e.jsxs("div", { className: `spd-inspect-box ${a.subclass === h.id ? "tw-chosen" : ""}`, children: [
      /* @__PURE__ */ e.jsx("strong", { children: h.name }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: h.desc }),
      a.subclass === "none" && a.level >= 3 && /* @__PURE__ */ e.jsx(
        "button",
        {
          className: `spd-btn ${i === h.id ? "spd-btn-accent" : ""}`,
          "data-path": h.id,
          onClick: () => {
            if (i !== h.id) {
              r(h.id), c.current = performance.now();
              return;
            }
            performance.now() - c.current < il || (t ? t({ type: "choose_subclass", subclassId: h.id }) : (s.chooseSubclass(h.id), d()));
          },
          children: i === h.id ? `Yes, ${h.name} for this run` : `Choose ${h.name}`
        }
      )
    ] }, h.id)) }),
    /* @__PURE__ */ e.jsxs("h4", { children: [
      "Relics ",
      /* @__PURE__ */ e.jsxs("small", { children: [
        (a.runRelics ?? []).length,
        " of ",
        Vt(a),
        " carried"
      ] })
    ] }),
    (a.runRelics ?? []).length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", style: { margin: "0 0 8px" }, children: "Each boss you defeat offers a choice of three relics. Each one helps and costs." }) : /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 6, marginBottom: 8 }, "data-testid": "hero-relics", children: (a.runRelics ?? []).map((h) => {
      const f = Us.get(h);
      return f ? /* @__PURE__ */ e.jsxs("div", { className: "spd-path-card", children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          f.icon,
          " ",
          f.name
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-up", children: "▲" }),
          " ",
          f.up
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-down", children: "▼" }),
          " ",
          f.down
        ] })
      ] }, h) : null;
    }) }),
    a.bargain && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsxs("h4", { children: [
        "Bargain ",
        /* @__PURE__ */ e.jsx("small", { children: a.bargain.deep ? "for good" : "until the Lender comes back" })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-path-card", style: { marginBottom: 8 }, "data-testid": "hero-bargain", children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          Ds[a.bargain.id].icon,
          " ",
          Ds[a.bargain.id].name
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-up", children: "▲" }),
          " ",
          a.bargain.deep ? Ds[a.bargain.id].deepUp : Ds[a.bargain.id].up
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-down", children: "▼" }),
          " ",
          a.bargain.deep ? Ds[a.bargain.id].deepDown : Ds[a.bargain.id].down
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("h4", { children: [
      "Talent paths ",
      /* @__PURE__ */ e.jsx("small", { children: a.talentPoints > 0 ? `${a.talentPoints} point${a.talentPoints === 1 ? "" : "s"} to spend` : "A point comes with each level" })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", style: { margin: "0 0 8px" }, children: "Each path opens tier by tier: one rank in a tier unlocks the next. You can finish only one path: its last tier closes the last tier of the others. Keystones come at levels 6 and 12: pick one of two." }),
    (() => {
      const h = (y) => {
        t ? t({ type: "spend_talent", talentId: y }) : (s.spendTalentPoint(y), d());
      }, f = (y, j, I, F, B) => {
        const O = a.talents[y] ?? 0, v = Kt(y), R = fr(a, y), q = O > 0;
        return /* @__PURE__ */ e.jsxs(
          "div",
          {
            className: `spd-path-node${q ? " is-owned" : ""}${!R && !q ? " is-locked" : ""}`,
            children: [
              /* @__PURE__ */ e.jsxs("div", { style: { minWidth: 0 }, children: [
                /* @__PURE__ */ e.jsxs("strong", { children: [
                  /* @__PURE__ */ e.jsx("span", { className: "spd-path-tier", children: F }),
                  " ",
                  j,
                  " ",
                  v > 1 ? `${O}/${v}` : q ? "· learned" : ""
                ] }),
                /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: I }),
                !R && !q && B && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line spd-path-lock", children: [
                  /* @__PURE__ */ e.jsx(C, { name: "lock", size: 12 }),
                  " ",
                  B
                ] })
              ] }),
              O < v && R && a.talentPoints > 0 && /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", "aria-label": `Learn ${j}`, onClick: () => h(y), children: "Learn" })
            ]
          },
          y
        );
      }, k = ar[a.heroClass] ?? [], $ = tr(a);
      return /* @__PURE__ */ e.jsxs("div", { className: "tw-paths", children: [
        k.map((y) => {
          const j = x.talents.find((I) => I.id === y.tiers[0]);
          return /* @__PURE__ */ e.jsxs("div", { className: "spd-path-card", children: [
            /* @__PURE__ */ e.jsxs("div", { className: "spd-path-head", children: [
              /* @__PURE__ */ e.jsx("strong", { children: y.name }),
              " ",
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: y.blurb })
            ] }),
            f(y.tiers[0], j?.name ?? y.tiers[0], j?.desc ?? "", "I", ""),
            f(y.tiers[1].id, y.tiers[1].name, y.tiers[1].desc, "II", `Needs a rank of ${j?.name ?? "tier I"}`),
            f(y.tiers[2].id, y.tiers[2].name, y.tiers[2].desc, "III", $ && $.id !== y.id ? `Closed: you finished ${$.name}` : `Needs ${y.tiers[1].name}`)
          ] }, y.id);
        }),
        [6, 12].map((y) => /* @__PURE__ */ e.jsxs("div", { className: "spd-path-card spd-path-keystones", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "spd-path-head", children: [
            /* @__PURE__ */ e.jsxs("strong", { children: [
              "Keystone · level ",
              y
            ] }),
            " ",
            /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Choose one; the other closes." })
          ] }),
          lr.filter((j) => j.level === y).map(
            (j) => f(j.id, j.name, j.desc, "★", a.level < y ? `Reach level ${y}` : "You chose the other keystone")
          )
        ] }, y))
      ] });
    })()
  ] }) });
}, md = ({ engine: s, onCoopCommand: t, onClose: l, onRefresh: d }) => {
  const a = s.getFloor().questNpc;
  if (!a) return null;
  const i = Ai[a.npcName], r = s.state.hero, c = {
    torchFuel: r.torchFuel ?? 450,
    hpRatio: r.hp / Math.max(1, r.maxHp),
    bossDown: Object.values(s.state.floors).some((h) => h && h.bossDefeated && h.region === s.getFloor().region)
  }, x = Fi(), m = i?.knows.find((h) => x.has(h.entry));
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (h) => h.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "chat", size: 20 }),
        " ",
        a.npcName
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    i && /* @__PURE__ */ e.jsxs("div", { className: "spd-npc-voice", "data-testid": "npc-voice", children: [
      /* @__PURE__ */ e.jsx(io, { id: i.sigil, size: 20 }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-npc-epithet", children: i.epithet }),
      /* @__PURE__ */ e.jsxs("p", { className: "spd-npc-remark", children: [
        '"',
        Pi(i, c),
        '"'
      ] }),
      m && /* @__PURE__ */ e.jsxs("p", { className: "spd-npc-knows", children: [
        '"',
        m.line,
        '"'
      ] }),
      a.rewardClaimed && /* @__PURE__ */ e.jsx("p", { className: "spd-npc-secret", children: i.secret })
    ] }),
    a.accepted ? a.completed ? /* @__PURE__ */ e.jsxs("div", { children: [
      /* @__PURE__ */ e.jsx("p", { style: { fontSize: "var(--spd-fs-lg)", color: "var(--venom-hi)" }, children: tt(a) === "flawless" && !a.flawlessBroken ? '"Not a scratch on you! Both treasures are yours:"' : '"Thank you! Please choose one of my treasures:"' }),
      /* @__PURE__ */ e.jsxs("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }, children: [
        /* @__PURE__ */ e.jsxs(
          "button",
          {
            className: "spd-item-tile",
            onClick: () => {
              t ? t({ type: "quest_npc", rewardChoice: "weapon" }) : (s.interactQuestNpc("weapon"), d()), l();
            },
            children: [
              /* @__PURE__ */ e.jsxs("strong", { children: [
                /* @__PURE__ */ e.jsx(C, { name: "sword", size: 14 }),
                " ",
                s.getDisplayName(a.rewardWeapon)
              ] }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: a.rewardWeapon.description })
            ]
          }
        ),
        /* @__PURE__ */ e.jsxs(
          "button",
          {
            className: "spd-item-tile",
            onClick: () => {
              t ? t({ type: "quest_npc", rewardChoice: "armor" }) : (s.interactQuestNpc("armor"), d()), l();
            },
            children: [
              /* @__PURE__ */ e.jsxs("strong", { children: [
                /* @__PURE__ */ e.jsx(C, { name: "shield", size: 14 }),
                " ",
                s.getDisplayName(a.rewardArmor)
              ] }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: a.rewardArmor.description })
            ]
          }
        )
      ] })
    ] }) : /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)", color: "#cbd5e1" }, children: [
      /* @__PURE__ */ e.jsxs("p", { children: [
        '"Not yet? ',
        at(a),
        '"'
      ] }),
      tt(a) === "flawless" && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: a.flawlessBroken ? "The flawless prize is lost: slaying it still earns one reward." : "Untouched so far: both prizes are still on offer." })
    ] }) : /* @__PURE__ */ e.jsxs("div", { children: [
      /* @__PURE__ */ e.jsxs("p", { style: { fontSize: "var(--spd-fs-lg)", color: "#e2e8f0" }, children: [
        '"',
        a.prompt || "A foul creature stalks this floor... please slay it and I will reward you.",
        '"'
      ] }),
      /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", style: { fontSize: "var(--spd-fs-lg)" }, children: [
        "Goal: ",
        at(a)
      ] }),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          onClick: () => {
            t ? t({ type: "quest_npc" }) : (s.interactQuestNpc(), d());
          },
          children: "Accept Quest"
        }
      )
    ] })
  ] }) });
}, ud = ({ picked: s }) => {
  const [t, l] = N.useState(() => ca()), [d, a] = N.useState(!1), i = (x) => {
    yr(x), l(x);
  }, r = t.unlocked.includes(`kit_${s}`), c = !!t.altKits?.includes(s);
  return /* @__PURE__ */ e.jsxs("section", { className: "tw-hearth", "data-testid": "hearth-panel", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "tw-hearth-head", children: [
      /* @__PURE__ */ e.jsxs("h4", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "torch", size: 18 }),
        " The Hearth"
      ] }),
      /* @__PURE__ */ e.jsxs("b", { children: [
        t.embers,
        " embers"
      ] }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "aria-expanded": d, onClick: () => a((x) => !x), "data-testid": "hearth-toggle", children: d ? "Close" : "Unlocks and trophies" })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Runs earn embers. Unlocks add new things to find; they never make the hero stronger. Daily runs and typed-in seeds don't use them." }),
    r && /* @__PURE__ */ e.jsxs("label", { className: "tw-hearth-kit", children: [
      /* @__PURE__ */ e.jsx(
        "input",
        {
          type: "checkbox",
          checked: c,
          onChange: () => i({ ...t, altKits: c ? (t.altKits ?? []).filter((x) => x !== s) : [...t.altKits ?? [], s] })
        }
      ),
      /* @__PURE__ */ e.jsxs("span", { children: [
        "Alternate kit: ",
        mr.get(`kit_${s}`)?.desc.replace(/^Start with /, "")
      ] })
    ] }),
    d && /* @__PURE__ */ e.jsxs("ul", { className: "tw-unlocks", children: [
      ur.map((x) => {
        const m = t.unlocked.includes(x.id), h = x.cost - t.embers;
        return /* @__PURE__ */ e.jsxs("li", { className: m ? "owned" : "", children: [
          /* @__PURE__ */ e.jsxs("span", { children: [
            /* @__PURE__ */ e.jsx("strong", { children: x.name }),
            /* @__PURE__ */ e.jsx("small", { children: x.desc })
          ] }),
          m ? /* @__PURE__ */ e.jsxs("em", { children: [
            /* @__PURE__ */ e.jsx(C, { name: "check", size: 14 }),
            " Unlocked"
          ] }) : /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "data-unlock": x.id, disabled: !gr(t, x.id), onClick: () => i(xr(t, x.id)), children: h > 0 ? `${h} embers short` : `Unlock, ${x.cost}` })
        ] }, x.id);
      }),
      (() => {
        const x = dt[(t.charterCount ?? 0) % dt.length], m = ct - t.embers;
        return /* @__PURE__ */ e.jsxs("li", { "data-testid": "hearth-charter-sink", children: [
          /* @__PURE__ */ e.jsxs("span", { children: [
            /* @__PURE__ */ e.jsxs("strong", { children: [
              x.icon,
              " Seal ",
              x.name
            ] }),
            /* @__PURE__ */ e.jsxs("small", { children: [
              x.lore,
              " (",
              t.charterCount ?? 0,
              " sealed)"
            ] })
          ] }),
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "data-unlock": "buy_charter", disabled: !br(t), onClick: () => i(jr(t, x.id)), children: m > 0 ? `${m} embers short` : `Seal, ${ct}` })
        ] });
      })()
    ] }),
    d && /* @__PURE__ */ e.jsx(Oo, { save: t })
  ] });
}, xd = ({
  current: s,
  challenges: t = [],
  difficulty: l = "normal",
  ascensionLevel: d = 0,
  maxDepth: a = 25,
  achievements: i = [],
  origin: r,
  aids: c = [],
  cloak: x,
  onSelect: m,
  onStartDaily: h,
  onStartWeekly: f,
  onStartCode: k,
  classOnly: $ = !1,
  onClose: y
}) => {
  const [j, I] = N.useState(s), [F, B] = N.useState(t), [O, v] = N.useState(l), [R, q] = N.useState(d), [S, _] = N.useState(_i(a)), W = Oi(), [Y, V] = N.useState(!1), [A, M] = N.useState(!1), [b, z] = N.useState(!1), [ye, U] = N.useState(!1), [le, Re] = N.useState(c), [ie, ue] = N.useState({}), de = ie.practice !== void 0 || !!ie.scenario, H = Gt().deepestReached, ve = Li(ie.practice), [X, Be] = N.useState(""), [Ae, Me] = N.useState(""), Fe = Ae.trim() ? ll(Ae) : null, te = Fe?.ok ? Fe.setup : null, Pe = Mi(zi(/* @__PURE__ */ new Date())), ts = Hi(), ze = da(), Ce = ze || Wi(ca()).includes("abyssal_start"), qe = Ut(), Je = Yt(qe), we = N.useMemo(() => qi(), []), ke = Gi(we), ls = Ui(we), [Ne, Te] = N.useState(r && ls.includes(r) ? r : void 0), ce = !!Ls(X), pe = ce || de || A || F.includes("iron_expedition") ? void 0 : Ne, xe = (u) => {
    B((w) => w.includes(u) ? w.filter((D) => D !== u) : [...w, u]);
  }, Se = Math.round(
    F.reduce((u, w) => u + (Gs.find((D) => D.id === w)?.scoreBonus ?? 0), 0) * 100
  ), _e = lt[Math.max(0, Math.min(5, R))], Ge = ee[j], ds = W.includes(j), De = Y && ds, Xe = () => {
    if (te && k) {
      k(te, j), y();
      return;
    }
    de ? m(ie.scenario ? ms.heroClass : j, [], O, 0, 25, !1, !1, Ls(X) || void 0, ie) : m(j, F, O, R, A ? 25 : b ? 999 : S, De, A, Ls(X) || void 0, { ...ye ? { mysteryConsumables: !0 } : {}, ...b ? { abyssalStart: !0 } : {}, origin: pe, ...le.length ? { aids: le } : {} }), y();
  }, o = te ? `${ta({ ...te, heroClass: void 0 })} · seed ${te.seed}` : de ? ve ? `Practice · ${na(ve)}` : ms.title : [
    A ? "Boss Rush" : b ? "Abyssal Descent (Floor 26+)" : S === 5 ? "Quick run" : S === 10 ? "Short run" : S === 15 ? "Medium run" : "Full descent",
    `${O === "hard" ? "Hard" : "Normal"}${R > 0 ? ` A${R}` : ""}`,
    De ? "Heroic" : "",
    pe ? vs.get(pe).name : "",
    ye ? "Unlabelled" : "",
    ...xn.filter((u) => le.includes(u.id)).map((u) => u.name),
    Se > 0 ? `+${Se}% score` : "",
    Ls(X) ? `seed ${Ls(X)}` : ""
  ].filter(Boolean).join(" · ");
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: y, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-hero-select", role: "dialog", "aria-label": "Choose your hero", onClick: (u) => u.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsx("h3", { children: $ ? "Switch hero" : "New run" }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: y, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-body", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-hs-step", children: "Hero" }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-hs-classes", role: "radiogroup", "aria-label": "Hero class", children: Object.keys(ee).map((u) => {
        const w = ee[u], D = W.includes(u), L = W.includes(`${u}:heroic`);
        return /* @__PURE__ */ e.jsxs(
          "button",
          {
            role: "radio",
            "aria-checked": u === j,
            "data-testid": `class-${u}`,
            className: `spd-item-tile ${u === j ? "selected" : ""}`,
            onClick: () => I(u),
            onDoubleClick: () => $ ? null : Xe(),
            children: [
              /* @__PURE__ */ e.jsx(C, { name: la(u), size: 28 }),
              /* @__PURE__ */ e.jsxs("strong", { children: [
                Y && D ? `Heroic ${w.name}` : w.name,
                D && /* @__PURE__ */ e.jsx("small", { children: L ? "Won, and as Heroic" : "Won" })
              ] }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: Y && !D ? "Win a run with this hero to open Heroic" : w.tagline })
            ]
          },
          u
        );
      }) }),
      !$ && ke && /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-origin", "data-testid": "origins", children: [
        /* @__PURE__ */ e.jsxs("summary", { children: [
          "Origin",
          pe ? ` · ${vs.get(pe).name}` : " · As you are"
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-challenges", role: "radiogroup", "aria-label": "Origin", children: [
          /* @__PURE__ */ e.jsxs("label", { className: "tw-option", children: [
            /* @__PURE__ */ e.jsx("input", { type: "radio", name: "origin", checked: !pe, onChange: () => Te(void 0) }),
            /* @__PURE__ */ e.jsxs("span", { children: [
              /* @__PURE__ */ e.jsx("b", { children: "As you are" }),
              /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Your class's own kit, and nothing owed." })
            ] })
          ] }),
          Yi.map((u) => {
            const w = ls.includes(u.id);
            return /* @__PURE__ */ e.jsxs("label", { className: `tw-option ${w ? "" : "is-off"}`, children: [
              /* @__PURE__ */ e.jsx("input", { type: "radio", name: "origin", checked: pe === u.id, disabled: !w || ce || de || A || F.includes("iron_expedition"), onChange: () => Te(u.id) }),
              /* @__PURE__ */ e.jsxs("span", { children: [
                /* @__PURE__ */ e.jsx("b", { children: w ? `${u.icon} ${u.name}` : "Not yet known" }),
                /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: w ? `${u.gives} ${u.takes}` : u.hint })
              ] })
            ] }, u.id);
          })
        ] }),
        (ce || F.includes("iron_expedition")) && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: ce ? "A chosen seed starts everyone the same way." : "The Iron Expedition leaves origins behind." })
      ] }),
      !$ && /* @__PURE__ */ e.jsx(ud, { picked: j }),
      !$ && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("div", { className: "spd-hs-step", children: "The descent" }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-run", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", children: [
            /* @__PURE__ */ e.jsx("strong", { children: "Length" }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-seg", children: [
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${!A && !de && !b && S === 5 ? "spd-btn-accent" : ""}`, "aria-pressed": !A && !de && !b && S === 5, onClick: () => {
                ue({}), M(!1), z(!1), _(5);
              }, children: "Quick · 5 floors" }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${!A && !de && !b && S === 10 ? "spd-btn-accent" : ""}`, "aria-pressed": !A && !de && !b && S === 10, onClick: () => {
                ue({}), M(!1), z(!1), _(10);
              }, children: "Short · 10 floors" }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${!A && !de && !b && S === 15 ? "spd-btn-accent" : ""}`, "aria-pressed": !A && !de && !b && S === 15, onClick: () => {
                ue({}), M(!1), z(!1), _(15);
              }, children: "Medium · 15 floors" }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${!A && !de && !b && S === 25 ? "spd-btn-accent" : ""}`, "aria-pressed": !A && !de && !b && S === 25, onClick: () => {
                ue({}), M(!1), z(!1), _(25);
              }, children: ze ? "Full · 25 floors" : "Full descent" }),
              /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${A ? "spd-btn-accent" : ""}`, "aria-pressed": A, onClick: () => {
                ue({}), z(!1), M(!0);
              }, children: [
                /* @__PURE__ */ e.jsx(C, { name: "sword", size: 14 }),
                " Boss Rush"
              ] }),
              /* @__PURE__ */ e.jsx(
                "button",
                {
                  className: `spd-btn ${b ? "spd-btn-accent" : ""}`,
                  "aria-pressed": b,
                  disabled: !Ce,
                  "data-testid": "abyssal-start-btn",
                  title: Ce ? "Start directly at Floor 26 with a Level 20 draft" : "Finish a 25-floor expedition or unlock Abyssal Gate Charter at the Hearth",
                  onClick: () => {
                    ue({}), M(!1), z(!0);
                  },
                  children: "🌀 Abyssal 26+"
                }
              )
            ] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: A ? ze ? "The five bosses back to back, picking 1 of 3 items before each (~10–15 min)." : "Consecutive guardians, picking 1 of 3 items before each (~10–15 min)." : b ? "Begin immediately in Abyssal Descent at Floor 26 with a Level 20 kit and 3-choice Relic draft." : S === 5 ? "One region and one boss, ~10–15 min, +50% XP; the Crown waits on Floor 5." : S === 10 ? "3 bosses, ~20–30 min, +35% XP; the Crown waits on Floor 10." : S === 15 ? "3 regions, a boss every 5th floor, ~35–45 min, +15% XP; the Crown waits on Floor 15." : ze ? "5 regions, a boss every 5th floor, ~55–75 min." : "Descend into the unknown depths until the expedition reaches its end (~55–75 min)." }),
            ke && /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-trials", open: de || void 0, children: [
              /* @__PURE__ */ e.jsx("summary", { children: "Practice and scenarios" }),
              /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-seg", role: "group", "aria-label": "Boss practice", children: [
                Ki.map((u) => {
                  const w = Vi(H, u.stage), D = ie.practice === u.stage;
                  return /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-sm ${D ? "spd-btn-accent" : ""}`, "aria-pressed": D, disabled: !w, title: w ? void 0 : "Reach this guardian in a run to practise it", onClick: () => {
                    M(!1), ue(D ? {} : { practice: u.stage });
                  }, children: w ? na(u) : "Not yet met" }, u.stage);
                }),
                /* @__PURE__ */ e.jsxs("button", { className: `spd-btn spd-btn-sm ${ie.scenario ? "spd-btn-accent" : ""}`, "aria-pressed": !!ie.scenario, onClick: () => {
                  M(!1), ue(ie.scenario ? {} : { scenario: "one_ember" });
                }, children: [
                  ms.icon,
                  " ",
                  ms.title
                ] })
              ] }),
              /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
                ie.scenario ? `${ms.goal} Sword and leather armor.` : ve ? "A fixed kit and level for this fight." : "Fight a guardian you have met, or play a one-idea challenge.",
                " Nothing here counts toward your record."
              ] })
            ] })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", children: [
            /* @__PURE__ */ e.jsx("strong", { children: "Difficulty" }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-seg", children: [
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${O === "normal" ? "spd-btn-accent" : ""}`, "aria-pressed": O === "normal", onClick: () => v("normal"), children: "Normal" }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${O === "hard" ? "spd-btn-accent" : ""}`, "aria-pressed": O === "hard", onClick: () => v("hard"), children: "Hard" })
            ] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: Qi[O] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hs-seg", children: lt.map((u) => {
              const w = u.level > ts;
              return /* @__PURE__ */ e.jsxs(
                "button",
                {
                  disabled: w,
                  className: `spd-btn spd-btn-sm ${R === u.level ? "spd-btn-accent" : ""}`,
                  onClick: () => q(u.level),
                  title: w ? `Win Ascension ${u.level - 1} to unlock` : u.rule,
                  children: [
                    w && /* @__PURE__ */ e.jsx(C, { name: "lock", size: 12 }),
                    u.level === 0 ? "Plain" : `A${u.level}`
                  ]
                },
                u.level
              );
            }) }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
              /* @__PURE__ */ e.jsx("strong", { children: _e.name }),
              ": ",
              _e.rule,
              " (score ×",
              _e.scoreMult.toFixed(2),
              ")"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-more", "data-testid": "run-aids", open: le.length > 0 || void 0, children: [
          /* @__PURE__ */ e.jsxs("summary", { children: [
            "Aids ",
            /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: le.length ? xn.filter((u) => le.includes(u.id)).map((u) => u.name).join(", ") : "Make the dungeon gentler" })
          ] }),
          xn.map((u) => /* @__PURE__ */ e.jsxs("label", { className: "tw-option", children: [
            /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: le.includes(u.id), onChange: (w) => Re((D) => w.target.checked ? [...D, u.id] : D.filter((L) => L !== u.id)) }),
            /* @__PURE__ */ e.jsxs("span", { children: [
              /* @__PURE__ */ e.jsx("b", { children: u.name }),
              /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: u.desc })
            ] })
          ] }, u.id)),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Fixed for the whole run. It counts like any other, but opens no Ascension level." })
        ] }),
        ke && /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-more", children: [
          /* @__PURE__ */ e.jsxs("summary", { children: [
            "Extras ",
            /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "Heroic, seed, challenges",
              Se > 0 ? ` · +${Se}% score` : ""
            ] })
          ] }),
          /* @__PURE__ */ e.jsxs("label", { className: "tw-option", children: [
            /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: Y, disabled: W.length === 0, onChange: (u) => V(u.target.checked) }),
            /* @__PURE__ */ e.jsxs("span", { children: [
              /* @__PURE__ */ e.jsx("b", { children: "Heroic" }),
              " 3/4 max HP and no starting potions, for ×1.5 score.",
              " ",
              W.length === 0 ? "Win a run to open it, hero by hero." : "Only heroes you have won with can go Heroic."
            ] })
          ] }),
          /* @__PURE__ */ e.jsxs("label", { className: "tw-option", children: [
            /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: ye, onChange: (u) => U(u.target.checked) }),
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
                value: X,
                onChange: (u) => Be(u.target.value),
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
              /* @__PURE__ */ e.jsx("span", { style: { fontSize: "var(--spd-fs-sm)", color: "var(--gold-hi)", fontWeight: 700 }, children: Se > 0 ? `+${Se}% score · +${Math.round(F.length * Ji * 100)}% embers` : "Standard Run" })
            ] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hs-challenges", children: Gs.map((u) => {
              if (!Xi(u.id, we))
                return /* @__PURE__ */ e.jsxs("div", { className: "tw-option is-off", children: [
                  /* @__PURE__ */ e.jsx(C, { name: "lock", size: 16 }),
                  /* @__PURE__ */ e.jsxs("span", { children: [
                    /* @__PURE__ */ e.jsx("b", { children: "An omen not yet read" }),
                    /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: Zi[u.id].hint })
                  ] })
                ] }, u.id);
              const w = F.includes(u.id) ? null : er(F, u.id);
              return /* @__PURE__ */ e.jsxs("label", { title: w?.why, className: `tw-option ${w ? "is-off" : ""}`, children: [
                /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: F.includes(u.id), disabled: !!w, onChange: () => xe(u.id) }),
                /* @__PURE__ */ e.jsxs("span", { children: [
                  /* @__PURE__ */ e.jsxs("b", { children: [
                    u.icon,
                    " ",
                    u.name
                  ] }),
                  /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: w ? `Can't combine with ${Gs.find((D) => D.id === w.other)?.name}: ${w.why}` : u.desc })
                ] })
              ] }, u.id);
            }) })
          ] }),
          x && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 10 }, children: [
            /* @__PURE__ */ e.jsx("strong", { children: "Cloak" }),
            " ",
            /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Looks only." }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-cloaks", role: "group", "aria-label": "Cloak colour", style: { marginTop: 6 }, children: [
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-sm ${it(x.id, i) ? "" : "spd-btn-accent"}`, "aria-pressed": !it(x.id, i), onClick: () => x.onPick("default"), children: "Plain" }),
              sr.filter((u) => i.includes(u.requiresAchievement)).map((u) => /* @__PURE__ */ e.jsxs("button", { className: `spd-btn spd-btn-sm ${x.id === u.id ? "spd-btn-accent" : ""}`, "aria-pressed": x.id === u.id, onClick: () => x.onPick(u.id), children: [
                /* @__PURE__ */ e.jsx("span", { className: "spd-cloak-dot", style: { background: u.tintHex } }),
                u.name
              ] }, u.id))
            ] })
          ] })
        ] })
      ] }),
      !$ && k && /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-more", "data-testid": "run-code", children: [
        /* @__PURE__ */ e.jsxs("summary", { children: [
          "Run code ",
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Play a run somebody shared" })
        ] }),
        /* @__PURE__ */ e.jsx(
          "input",
          {
            type: "text",
            value: Ae,
            onChange: (u) => Me(u.target.value),
            placeholder: "TW2|…",
            autoComplete: "off",
            spellCheck: !1,
            "aria-label": "Run code",
            style: { width: "100%", marginTop: 6 }
          }
        ),
        Fe && !Fe.ok && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line spd-warn", role: "alert", children: Fe.why }),
        te && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", role: "status", style: { marginTop: 6 }, children: [
          /* @__PURE__ */ e.jsxs("strong", { children: [
            "Seed ",
            te.seed
          ] }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: ta(te) }),
          Fe?.ok && Fe.notes.map((u) => /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: u }, u)),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Start run plays exactly this, whatever is chosen above. It fills the journal and the archive but earns no embers or Ascension." })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-footer", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-summary", children: [
        /* @__PURE__ */ e.jsxs("b", { children: [
          /* @__PURE__ */ e.jsx(C, { name: la(te?.heroClass ?? (ie.scenario ? ms.heroClass : j)), size: 16 }),
          " ",
          te?.heroClass ? ee[te.heroClass].name : ie.scenario ? ee[ms.heroClass].name : De && !de ? `Heroic ${Ge.name}` : Ge.name
        ] }),
        !$ && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          " ",
          o
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-actions", children: [
        !$ && h && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            title: `Daily Dungeon ${qe}: shared seed for everyone today. ${Je.length > 0 ? `Best: Floor ${Je[0].depth} in ${Je[0].turns} turns` : "No attempts yet today."}`,
            onClick: () => {
              h(j), y();
            },
            children: "Daily"
          }
        ),
        !$ && f && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            title: `Weekly Expedition: one shared seed all week, normal difficulty, no Hearth unlocks; verified board. This week: ${Pe.name}. ${Pe.line}`,
            onClick: () => {
              f(j), y();
            },
            children: Pe.omens.length ? `Weekly ${Pe.icon}` : "Weekly"
          }
        ),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", "data-testid": "start-run", onClick: Xe, children: $ ? `Switch to ${Ge.name}` : "Start run" })
      ] })
    ] })
  ] }) });
}, gd = ({ engine: s, history: t, achievements: l, onClose: d, onReplaySeed: a, openInscriptions: i = !1, openTab: r }) => {
  const [c, x] = N.useState(r ?? "bestiary"), [m] = N.useState(ra), [h, f] = N.useState(i), [k, $] = N.useState(""), y = ir(), j = rr(), I = s.getFloor(), F = I.inscription?.read ? I.inscription.entry : void 0, B = Un.filter((b) => j.includes(b.id)).sort((b, z) => +(z.id === F) - +(b.id === F)), O = (/* @__PURE__ */ new Set([...y.enemies, ...s.state.discoveredEnemies])).size, v = Object.keys(ys).length, R = or(), q = dr(), S = Ut(), _ = Yt(S), W = da(), Y = Gt(), V = j.filter((b) => cr.some((z) => z.id === b)).length + q.length, A = [.../* @__PURE__ */ new Set([...y.items, ...y.legendaries, ...s.state.identifiedTemplates, ...hr(s.state).items])], M = [
    { id: "bestiary", label: "Codex", count: `${O + B.length}/${v + Un.length}` },
    { id: "items", label: "Items", count: `${A.filter((b) => Qe[b]).length}/${Object.keys(Qe).length}` },
    { id: "relics", label: "Relics", count: `${y.legendaries.length}/${cn.length}` },
    { id: "lore", label: "World", count: `${V}`, icon: /* @__PURE__ */ e.jsx(C, { name: "journal", size: 14 }) },
    { id: "fieldcraft", label: "Fieldcraft" },
    { id: "endings", label: "Endings", count: Object.keys(m.endings).length || void 0 },
    { id: "daily", label: "Daily", count: _.length },
    { id: "identified", label: "Identified", count: s.state.identifiedTemplates.length },
    { id: "achievements", label: "Badges", count: `${l.length}/${rt.filter((b) => !b.hidden || l.includes(b.id)).length}`, icon: /* @__PURE__ */ e.jsx(C, { name: "crown", size: 14 }) },
    { id: "history", label: "Runs", count: t.length },
    { id: "stats", label: "Stats" }
  ];
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: d, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (b) => b.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "journal", size: 20 }),
        " Dungeon Journal"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: d, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-tabs spd-journal-tabs", role: "group", "aria-label": "Journal section", children: M.map(({ id: b, label: z, count: ye, icon: U }) => /* @__PURE__ */ e.jsxs("button", { className: `tw-tab ${c === b ? "active" : ""}`, "aria-pressed": c === b, onClick: () => x(b), children: [
      U && /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: U }),
      z,
      ye !== void 0 && /* @__PURE__ */ e.jsx("span", { className: "tw-tab-n", children: ye })
    ] }, b)) }),
    c === "bestiary" && /* @__PURE__ */ e.jsxs("div", { className: "spd-codex-sections", role: "group", "aria-label": "Codex section", children: [
      /* @__PURE__ */ e.jsxs("button", { "aria-pressed": !h, onClick: () => f(!1), children: [
        "Creatures ",
        O,
        "/",
        v
      ] }),
      /* @__PURE__ */ e.jsxs("button", { "aria-pressed": h, onClick: () => f(!0), children: [
        "Inscriptions ",
        B.length,
        "/",
        Un.length
      ] })
    ] }),
    c === "bestiary" && h && /* @__PURE__ */ e.jsxs("div", { className: "spd-world-list", "data-testid": "codex-inscriptions", children: [
      !B.length && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Look for a relief or plaque on a dungeon wall. Stand before it and read it to keep a copy here." }),
      B.map((b) => /* @__PURE__ */ e.jsx(ro, { entry: b, floor: I }, b.id))
    ] }),
    c === "bestiary" && !h && /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "The Codex remembers every creature you have met, in every run." }),
      /* @__PURE__ */ e.jsx(
        "input",
        {
          type: "search",
          "aria-label": "Search bestiary by creature, move, weakness, or resistance",
          placeholder: "Search bestiary (name, move, weakness, resistance)...",
          value: k,
          onChange: (b) => $(b.target.value)
        }
      ),
      O < v && !k && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "There are more down there. Meet one and it is written in here." }),
      ol(k, { discovered: y.enemies, thisRun: s.state.discoveredEnemies, knowledge: (b, z) => Qt(b, z, m, s.state.chronicle) }).filter((b) => b.discovered).map((b) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
        /* @__PURE__ */ e.jsx("strong", { children: b.name }),
        b.metThisRun ? /* @__PURE__ */ e.jsx("small", { className: "tw-met", children: " met this run" }) : null,
        " ",
        b.known >= 2 && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          "HP ",
          b.hp,
          " · Dmg ",
          b.minDmg,
          "–",
          b.maxDmg,
          " · DR ",
          b.dr,
          " · XP ",
          b.exp
        ] }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: b.description }),
        (b.known === 1 || b.known === 2) && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: b.known === 1 ? "Beat one to learn its measure." : "Fight more of them, or walk out of one of its marked attacks, to learn its ways." }),
        b.known >= 3 && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("strong", { children: "Weak:" }),
          " ",
          b.weaknesses.join(", "),
          " · ",
          /* @__PURE__ */ e.jsx("strong", { children: "Resists:" }),
          " ",
          b.resistances.join(", ")
        ] }),
        b.known >= 2 && b.temper && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsxs("strong", { children: [
            b.temper.icon,
            " ",
            b.temper.label,
            ":"
          ] }),
          " ",
          b.temper.reads,
          " ",
          /* @__PURE__ */ e.jsx("em", { children: b.temper.beat })
        ] }),
        b.known >= 3 && b.move?.counter ? /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("strong", { children: "Move:" }),
          " ",
          b.move.icon,
          " ",
          b.move.name,
          ". ",
          b.move.text,
          " ",
          /* @__PURE__ */ e.jsx("em", { children: b.move.counter })
        ] }) : null
      ] }, b.kind))
    ] }),
    c === "items" && /* @__PURE__ */ e.jsx(ad, { found: A }),
    c === "relics" && /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, "data-testid": "codex-relics", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Every legendary you have carried, every hidden chamber you have read in a wall, and how the guardians have fared against you." }),
      /* @__PURE__ */ e.jsx("strong", { children: "Legendary artifacts" }),
      y.legendaries.length < cn.length && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        cn.length - y.legendaries.length,
        " still undiscovered. Carry one once to record it here."
      ] }),
      cn.filter((b) => y.legendaries.includes(b.id)).map((b) => {
        const z = "boss" in b.source ? `Trophy of ${ys[b.source.boss]?.name ?? b.source.boss}` : `Hidden reliquary, ${As[b.source.chamber]?.name ?? b.source.chamber}`;
        return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, borderColor: b.color }, children: [
          /* @__PURE__ */ e.jsx("strong", { children: b.name }),
          " ",
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: z }),
          /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
            b.power,
            " ",
            /* @__PURE__ */ e.jsxs("em", { children: [
              "Cost: ",
              b.cost
            ] })
          ] }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: /* @__PURE__ */ e.jsx("i", { children: b.lore }) })
        ] }, b.id);
      }),
      /* @__PURE__ */ e.jsx(Bo, { found: [...y.items, ...s.state.identifiedTemplates], heroClass: s.state.hero.heroClass }),
      /* @__PURE__ */ e.jsx("strong", { children: "Hidden chambers" }),
      y.chambers.length < Object.keys(hn).length && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Look for a wall that breathes: water, moss or ash where none should be." }),
      Object.keys(hn).filter((b) => y.chambers.includes(b)).map((b) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
        /* @__PURE__ */ e.jsx("strong", { children: hn[b].name }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: hn[b].enter })
      ] }, b)),
      /* @__PURE__ */ e.jsx("strong", { children: "Guardian records" }),
      !ot.some((b) => y.bosses[b] || y.enemies.includes(b)) && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "No guardian met yet." }),
      ot.filter((b) => y.bosses[b] || y.enemies.includes(b)).map((b) => {
        const z = y.bosses[b];
        return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
          /* @__PURE__ */ e.jsx("strong", { children: ys[b]?.name ?? b }),
          " ",
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: z ? `Felled ${z.slain}× · ended ${z.fell} run${z.fell === 1 ? "" : "s"}` : "Met, never felled" })
        ] }, b);
      })
    ] }),
    c === "stats" && /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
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
            y.enemies.length,
            " foes · ",
            y.items.length,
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
          /* @__PURE__ */ e.jsx("tbody", { children: Object.keys(ee).map((b) => /* @__PURE__ */ e.jsxs("tr", { children: [
            /* @__PURE__ */ e.jsxs("td", { children: [
              ee[b].icon,
              " ",
              ee[b].name
            ] }),
            /* @__PURE__ */ e.jsx("td", { children: R.bestDepthByClass[b] ?? "—" }),
            /* @__PURE__ */ e.jsx("td", { children: R.winsByClass[b] ?? 0 })
          ] }, b)) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", children: [
        /* @__PURE__ */ e.jsx("h3", { children: "Deaths by cause" }),
        Object.keys(R.deathsByCause).length === 0 ? /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "No deaths recorded yet. Long may it last." }) : /* @__PURE__ */ e.jsx("ul", { className: "spd-dmg-list", children: Object.entries(R.deathsByCause).sort((b, z) => z[1] - b[1]).slice(0, 10).map(([b, z]) => {
          const ye = Math.max(...Object.values(R.deathsByCause));
          return /* @__PURE__ */ e.jsxs("li", { children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-name", children: b }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-bar", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx("span", { style: { width: `${Math.round(z / ye * 100)}%` } }) }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-val", children: z })
          ] }, b);
        }) })
      ] })
    ] }),
    c === "lore" && /* @__PURE__ */ e.jsx(oo, { collectedLore: q, visitedRegions: s.state.visitedRegions }),
    c === "daily" && /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Daily Dungeon Scoreboard for ",
        /* @__PURE__ */ e.jsx("b", { children: S }),
        " (ranked by deepest floor, then fewest turns):"
      ] }),
      _.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "No Daily Dungeon runs completed today. Launch a Daily Run from Switch Class!" }) : _.map((b, z) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
        /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsxs("b", { children: [
            "#",
            z + 1
          ] }),
          " · ",
          b.outcome === "victory" ? "Won" : "Fell",
          " ",
          b.heroClass,
          " · ",
          /* @__PURE__ */ e.jsxs("b", { children: [
            "Floor ",
            b.depth
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          b.turns,
          " turns · ",
          b.score,
          " pts"
        ] })
      ] }, `${b.dateKey}-${z}`))
    ] }),
    c === "identified" && /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", children: s.state.identifiedTemplates.map((b) => /* @__PURE__ */ e.jsxs("div", { className: "spd-item-tile", children: [
      /* @__PURE__ */ e.jsx("strong", { children: Qe[b]?.name ?? b }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: Qe[b]?.description })
    ] }, b)) }),
    c === "achievements" && /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", children: rt.filter((b) => !b.hidden || l.includes(b.id)).map((b) => {
      const z = l.includes(b.id), ye = !!b.spoiler && !z && !W;
      return /* @__PURE__ */ e.jsxs(
        "div",
        {
          className: "spd-item-tile",
          style: { opacity: z ? 1 : 0.45, borderColor: z ? "var(--gold-hi)" : void 0 },
          children: [
            /* @__PURE__ */ e.jsx("strong", { children: ye ? "Undiscovered deed" : `${b.icon} ${b.name}` }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: ye ? "Continue descending to uncover this deed." : b.desc })
          ]
        },
        b.id
      );
    }) }),
    c === "endings" && /* @__PURE__ */ e.jsx(sd, { profile: m }),
    c === "fieldcraft" && /* @__PURE__ */ e.jsx(nd, { profile: m, now: s.state.chronicle }),
    c === "history" && /* @__PURE__ */ e.jsx(Wo, { engine: s, history: t, onReplaySeed: a })
  ] }) });
}, jd = ({ bindings: s, onClose: t }) => {
  const l = pr(s);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: t, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (d) => d.stopPropagation(), style: { maxWidth: 460 }, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsx("h3", { children: "⌨️ Keyboard & Camera Shortcuts" }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: t, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: l.map(([d, a]) => /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, fontSize: "var(--spd-fs-lg)", padding: "4px 6px", background: "rgba(28, 25, 23, 0.7)", borderRadius: 5 }, children: [
      /* @__PURE__ */ e.jsx("kbd", { style: { background: "#292524", border: "1px solid #57534e", borderRadius: 4, padding: "2px 6px", fontSize: "var(--spd-fs-sm)", color: "#fef08a", fontWeight: 700, whiteSpace: "nowrap" }, children: d }),
      /* @__PURE__ */ e.jsx("span", { style: { color: "var(--bone)", textAlign: "right" }, children: a })
    ] }, d)) })
  ] }) });
}, bd = ({
  engine: s,
  onOpenTestMap: t,
  onConclude: l,
  coopState: d,
  coopDiag: a,
  showCoopDiagOverlay: i,
  onToggleCoopDiagOverlay: r,
  onRequestCoopSync: c,
  onClose: x,
  onRefresh: m
}) => {
  const [h, f] = N.useState("potion_healing"), [k, $] = N.useState("rat");
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: x, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (y) => y.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "debug", size: 20 }),
        " Developer Debug"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: x, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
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
    l && /* @__PURE__ */ e.jsx(Uo, { engine: s, onConclude: l, onRefresh: m }),
    d && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, marginBottom: 10, fontSize: "var(--spd-fs-md)" }, children: [
      /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 6 }, children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          "Multiplayer Diagnostics (Room ",
          d.roomCode,
          ")"
        ] }),
        /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", gap: 6 }, children: [
          r && /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${i ? "spd-btn-accent" : ""}`, onClick: r, children: i ? "Hide Live Overlay" : "Show Live Overlay" }),
          c && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: c, children: "↻ Force Sync" })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Mode: ",
        /* @__PURE__ */ e.jsx("b", { children: d.turnMode }),
        " · Turn: ",
        /* @__PURE__ */ e.jsx("b", { children: d.turnId }),
        " · Rev: ",
        /* @__PURE__ */ e.jsx("b", { children: d.stateRevision ?? 0 }),
        " · Status: ",
        /* @__PURE__ */ e.jsx("b", { children: d.status }),
        " · Eligible: ",
        /* @__PURE__ */ e.jsx("b", { children: (d.eligibleHeroIds ?? []).join(", ") || "none" })
      ] }),
      a && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", style: { marginTop: 3 }, children: [
        "Socket: ",
        /* @__PURE__ */ e.jsx("b", { children: a.connected ? "connected" : "disconnected" }),
        " · Packets: ",
        /* @__PURE__ */ e.jsx("b", { children: a.packetsReceived }),
        " · Last Cmd: ",
        /* @__PURE__ */ e.jsx("b", { children: a.lastCommandLabel || "—" }),
        a.lastCommandOk === !1 && a.lastCommandError ? /* @__PURE__ */ e.jsxs("span", { style: { color: "var(--blood-hi)" }, children: [
          " (",
          a.lastCommandError,
          ")"
        ] }) : null
      ] }),
      /* @__PURE__ */ e.jsx("div", { style: { marginTop: 6, display: "flex", flexDirection: "column", gap: 3 }, children: d.heroOrder.map((y) => {
        const j = d.heroes[y];
        if (!j) return null;
        const I = d.intents[y], F = j.botState;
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
          I ? ` · intent=${I.label}${I.confirmed ? "✓" : "?"}` : "",
          F ? ` · AI[${F.mode}] ${F.objective?.label ?? "idle"}${F.destination ? ` ->(${F.destination.x},${F.destination.y})` : ""} stuck=${F.stuckCount} (${F.lastDecisionReason})` : ""
        ] }, y);
      }) }),
      (d.diagnostics?.length ?? 0) > 0 && /* @__PURE__ */ e.jsx("div", { style: { marginTop: 6, maxHeight: 110, overflowY: "auto", fontFamily: "monospace", fontSize: "var(--spd-fs-sm)", background: "rgba(0,0,0,0.35)", padding: 6, borderRadius: 4 }, children: d.diagnostics.slice(-12).reverse().map((y) => /* @__PURE__ */ e.jsxs("div", { style: { color: y.accepted === !1 ? "var(--blood-hi)" : "#cbd5e1" }, children: [
        "[T",
        y.turnId,
        "/r",
        y.revision,
        "] [",
        y.category,
        "] ",
        y.message,
        y.reason ? ` — ${y.reason}` : ""
      ] }, y.seq)) })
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
      ].map(([y, j]) => /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn",
          onClick: () => {
            s.debugJumpFloor(y), m();
          },
          children: j
        },
        y
      )),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn",
          onClick: () => {
            s.debugVisitQuestNpc(), m();
          },
          children: "Visit quest NPC"
        }
      ),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn",
          onClick: () => {
            s.debugNextRoom(), m();
          },
          children: "Next room"
        }
      ),
      /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          onClick: () => {
            s.debugRevealFloor(), m();
          },
          children: [
            /* @__PURE__ */ e.jsx(C, { name: "eye", size: 14 }),
            " Reveal Map"
          ]
        }
      ),
      /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          onClick: () => {
            s.debugFullHeal(), m();
          },
          children: [
            /* @__PURE__ */ e.jsx(C, { name: "heart", size: 14 }),
            " Full Heal"
          ]
        }
      ),
      t && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", onClick: t, children: [
        /* @__PURE__ */ e.jsx(C, { name: "potion", size: 14 }),
        " Test Map"
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginBottom: 10 }, children: [
      /* @__PURE__ */ e.jsx("select", { value: h, onChange: (y) => f(y.target.value), className: "spd-btn", children: Object.values(Qe).map((y) => /* @__PURE__ */ e.jsx("option", { value: y.templateId, children: y.name }, y.templateId)) }),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn",
          onClick: () => {
            s.debugSpawnItem(h, 1), m();
          },
          children: "+ Spawn Item (+1)"
        }
      )
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: [
      /* @__PURE__ */ e.jsx("select", { value: k, onChange: (y) => $(y.target.value), className: "spd-btn", children: Object.keys(ys).map((y) => /* @__PURE__ */ e.jsx("option", { value: y, children: ys[y].name }, y)) }),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn",
          onClick: () => {
            s.debugSpawnEnemy(k), m();
          },
          children: "+ Spawn Enemy"
        }
      )
    ] })
  ] }) });
}, fd = ({ engine: s, onChoose: t, onDismiss: l }) => {
  const d = s.state.hero, a = d.pendingLevelUpChoices ?? [];
  return N.useEffect(() => {
    const i = (r) => {
      r.key === "1" && a[0] ? t(a[0].talentId) : r.key === "2" && a[1] ? t(a[1].talentId) : r.key === "3" && a[2] ? t(a[2].talentId) : r.key === "Escape" && l();
    };
    return window.addEventListener("keydown", i), () => window.removeEventListener("keydown", i);
  }, [a, t, l]), a.length === 0 ? null : /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-levelup-modal", role: "dialog", "aria-label": `Level ${d.level}: choose one`, onClick: (i) => i.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        "Level ",
        d.level
      ] }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: l, children: "Later" })
    ] }),
    /* @__PURE__ */ e.jsxs("p", { className: "tw-gains", children: [
      /* @__PURE__ */ e.jsxs("span", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "heart", size: 16 }),
        " +5 max health"
      ] }),
      /* @__PURE__ */ e.jsxs("span", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "target", size: 16 }),
        " +1 accuracy"
      ] }),
      /* @__PURE__ */ e.jsxs("span", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "move", size: 16 }),
        " +1 evasion"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: a[0]?.talentId.startsWith("ks_") ? "Choose a keystone. The other closes for this run." : "Choose a talent." }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-levelup-grid", children: a.map((i, r) => /* @__PURE__ */ e.jsxs(
      "button",
      {
        className: "spd-levelup-card",
        onClick: () => t(i.talentId),
        children: [
          /* @__PURE__ */ e.jsxs("div", { className: "spd-levelup-card-head", children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-keycap", children: r + 1 }),
            /* @__PURE__ */ e.jsx("strong", { children: i.name }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-levelup-rank", children: Kt(i.talentId) > 1 ? `Rank ${i.currentRank} → ${i.nextRank}` : "New" })
          ] }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-levelup-stat", children: i.statPreview }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: i.description })
        ]
      },
      i.talentId
    )) })
  ] }) });
};
function yd({ offer: s, onPick: t }) {
  const l = s.kind === "antechamber", d = s.kind === "torch", a = l ? "Before the guardian" : d ? "You know this flame well" : `Ready yourself for ${As[s.region].name}`;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-boon-draft", role: "dialog", "aria-label": a, "data-testid": "prep-modal", children: [
    /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsxs("h3", { children: [
      /* @__PURE__ */ e.jsx(C, { name: l ? "shield" : "torch", size: 18 }),
      " ",
      a
    ] }) }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", style: { margin: "0 0 8px" }, children: l ? "The way ahead is quiet for a moment. Choose one." : d ? "Floors behind you, and it never went out. Improve your torch for the rest of the run." : "The road changes here. Choose one." }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))" }, children: vr(s).map((i, r) => /* @__PURE__ */ e.jsxs("button", { autoFocus: r === 0, className: "spd-item-tile spd-boon-tile", "data-prep": i.id, onClick: () => t(i.id), children: [
      /* @__PURE__ */ e.jsx("span", { style: { fontSize: 28 }, "aria-hidden": "true", children: i.icon }),
      /* @__PURE__ */ e.jsx("strong", { children: i.label }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: i.summary })
    ] }, i.id)) }),
    /* @__PURE__ */ e.jsx("div", { style: { display: "flex", justifyContent: "flex-end", marginTop: 8 }, children: /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => t(""), children: l ? "Take none" : "Take neither" }) })
  ] }) });
}
function vd(s) {
  const { offer: t, held: l, slots: d, onPick: a, onLater: i } = s, r = l.length >= d, [c, x] = N.useState(), m = (h) => Us.get(h)?.name ?? h;
  return /* @__PURE__ */ e.jsx(
    rl,
    {
      title: "Choose a relic",
      icon: "spark",
      testId: "relic-draft",
      intro: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        "You carry a relic for the rest of the run. Each one helps and costs.",
        r ? " Your relic slots are full, so a new one means giving one up." : ""
      ] }),
      options: t.flatMap((h) => {
        const f = Us.get(h);
        return f ? [{ id: h, name: f.name, icon: f.icon, lines: [/* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-up", children: "▲" }),
          " ",
          f.up
        ] }), /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-down", children: "▼" }),
          " ",
          f.down
        ] })] }] : [];
      }),
      none: "Take none",
      verb: (h) => r && c ? `Take ${h}, give up ${m(c)}` : `Take ${h}`,
      also: r ? {
        answered: !!c,
        needs: "Choose what to give up",
        ask: /* @__PURE__ */ e.jsxs("div", { className: "tw-lasting-give", role: "radiogroup", "aria-label": "Relic to give up", children: [
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Give up:" }),
          l.map((h) => /* @__PURE__ */ e.jsxs("button", { type: "button", role: "radio", "aria-checked": c === h, className: `spd-btn ${c === h ? "spd-btn-accent" : ""}`, onClick: () => x(h), children: [
            Us.get(h)?.icon,
            " ",
            m(h)
          ] }, h))
        ] })
      } : void 0,
      onChoose: (h) => a(h, h && r ? c : void 0),
      onLater: i
    }
  );
}
function kd({
  onClose: s,
  discoveredEnemies: t = [],
  chronicle: l
}) {
  const [d] = N.useState(ra), [a, i] = N.useState(""), [r, c] = N.useState("all"), { rules: x, monsters: m } = _o(a, t, (k, $) => Qt(k, $, d, l)), h = r === "all" || r === "rules", f = (r === "all" || r === "bestiary") && t.length > 0;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: s, children: /* @__PURE__ */ e.jsxs("section", { className: "spd-modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "spd-rules-title", onClick: (k) => k.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsx("h3", { id: "spd-rules-title", children: "Mechanics Codex & Bestiary" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: s, children: "Back to pause menu" })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginBottom: 6 }, role: "group", "aria-label": "Codex filter", children: [
      /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${r === "all" ? "spd-btn-accent" : ""}`, "aria-pressed": r === "all", onClick: () => c("all"), children: "All" }),
      /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${r === "rules" ? "spd-btn-accent" : ""}`, "aria-pressed": r === "rules", onClick: () => c("rules"), children: [
        "Rules (",
        x.length,
        ")"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${r === "bestiary" ? "spd-btn-accent" : ""}`, "aria-pressed": r === "bestiary", onClick: () => c("bestiary"), children: [
        "Bestiary (",
        m.length,
        ")"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("label", { htmlFor: "spd-rules-search", children: "Search rules or creatures met" }),
    /* @__PURE__ */ e.jsx("input", { id: "spd-rules-search", type: "search", value: a, onChange: (k) => i(k.target.value), autoFocus: !0 }),
    /* @__PURE__ */ e.jsxs("div", { "aria-live": "polite", children: [
      h && x.map((k) => /* @__PURE__ */ e.jsxs("article", { className: "spd-inspect-box", children: [
        /* @__PURE__ */ e.jsx("strong", { children: k.title }),
        " ",
        /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: k.category }),
        /* @__PURE__ */ e.jsx("p", { children: k.body })
      ] }, k.id)),
      f && m.map((k) => /* @__PURE__ */ e.jsxs("article", { className: "spd-inspect-box", children: [
        /* @__PURE__ */ e.jsx("strong", { children: k.name }),
        " ",
        k.known >= 2 && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          "HP ",
          k.hp,
          " · Dmg ",
          k.minDmg,
          "–",
          k.maxDmg,
          " · DR ",
          k.dr
        ] }),
        /* @__PURE__ */ e.jsx("p", { children: k.description }),
        k.known < 3 && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: k.known === 1 ? "Beat one to learn its measure." : "Fight more of them to learn their ways." }),
        k.known >= 3 && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          "Weak: ",
          k.weaknesses.join(", "),
          " · Resists: ",
          k.resistances.join(", ")
        ] }),
        k.known >= 3 && k.move && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          "Move: ",
          k.move.icon,
          " ",
          k.move.name,
          " — ",
          k.move.text
        ] })
      ] }, k.kind)),
      h && !x.length && (!f || !m.length) && /* @__PURE__ */ e.jsx("p", { children: "No matching entries." })
    ] })
  ] }) });
}
function dl(s) {
  const t = N.useRef(s);
  t.current = s, N.useEffect(() => {
    const l = performance.now(), d = (a) => {
      a.repeat || a.ctrlKey || a.metaKey || a.altKey || performance.now() - l < 250 || a.code !== "Space" && a.code !== "Enter" && a.code !== "Escape" || (a.preventDefault(), a.stopPropagation(), t.current());
    };
    return window.addEventListener("keydown", d, !0), () => window.removeEventListener("keydown", d, !0);
  }, []);
}
const Nd = ({ offer: s, onChoose: t }) => /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end spd-crown", role: "dialog", "aria-label": "The Crown of the Shattered Heart", "data-testid": "crown-choice", children: [
  /* @__PURE__ */ e.jsxs("h2", { children: [
    /* @__PURE__ */ e.jsx(C, { name: "crown", size: 20 }),
    " The Crown of the Shattered Heart"
  ] }),
  /* @__PURE__ */ e.jsx("p", { children: "It is heavier than it looks, and warm on the side that faces down." }),
  s && /* @__PURE__ */ e.jsx("p", { className: "spd-crown-line", children: s.line }),
  /* @__PURE__ */ e.jsxs("div", { className: "spd-crown-choices", children: [
    s?.canReturn && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", "data-testid": "crown-return", onClick: () => t("return"), children: [
      /* @__PURE__ */ e.jsx("strong", { children: "Give it back" }),
      /* @__PURE__ */ e.jsx("span", { children: "Set it in the rock. Whatever you have been down here, it will answer to that." })
    ] }),
    /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${s?.canReturn ? "" : "spd-btn-accent"}`, "data-testid": "crown-leave", onClick: () => t("leave"), children: [
      /* @__PURE__ */ e.jsx("strong", { children: "Take it and go" }),
      /* @__PURE__ */ e.jsx("span", { children: "End the descent here, with the Crown under your arm." })
    ] }),
    /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", "data-testid": "crown-climb", onClick: () => t("climb"), children: [
      /* @__PURE__ */ e.jsx("strong", { children: "Climb" }),
      /* @__PURE__ */ e.jsx("span", { children: "Carry it all the way back up, floor by floor. More score, and nothing on the way has gone home." })
    ] })
  ] })
] }) }), wd = 2800, Cd = ({ state: s, onDone: t }) => {
  const l = Jt(s), d = N.useRef(!1), a = () => {
    d.current || (d.current = !0, t());
  };
  return dl(a), N.useEffect(() => {
    const i = window.setTimeout(a, wd);
    return () => window.clearTimeout(i);
  }, []), /* @__PURE__ */ e.jsxs("button", { type: "button", className: "spd-death-scene", "data-testid": "death-scene", onClick: a, "aria-label": "Skip to the run summary", children: [
    /* @__PURE__ */ e.jsx("span", { className: "spd-death-name", children: s.chronicle?.name ?? ee[s.hero.heroClass].name }),
    /* @__PURE__ */ e.jsx("span", { className: "spd-death-cause", children: l.cause }),
    l.conditions.slice(0, 2).map((i, r) => /* @__PURE__ */ e.jsx("span", { className: "spd-death-cond", style: { animationDelay: `${0.7 + r * 0.35}s` }, children: i }, i)),
    /* @__PURE__ */ e.jsx("span", { className: "spd-death-skip", children: "Tap or press Space" })
  ] });
}, Sd = 2.3, $d = ({ state: s, still: t, onDone: l }) => {
  const d = Ks(s.ending, s.config.maxDepth), a = d.scene.length, [i, r] = N.useState(t ? a : 0), c = () => i >= a ? l() : r(a);
  return dl(c), N.useEffect(() => {
    if (i >= a) return;
    const x = window.setTimeout(() => r((m) => Math.min(a, m + 1)), Sd * 1e3);
    return () => window.clearTimeout(x);
  }, [i, a]), /* @__PURE__ */ e.jsxs("div", { className: `spd-ending spd-ending-${d.mood}`, style: { "--ending": d.color }, role: "dialog", "aria-label": d.title, "data-testid": "ending-scene", "data-ending": d.id, onClick: c, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-ending-text", "aria-live": "polite", children: [
      d.scene.map((x, m) => m <= i ? /* @__PURE__ */ e.jsx("p", { children: x }, m) : null),
      i >= a && /* @__PURE__ */ e.jsxs("div", { className: "spd-ending-name", children: [
        /* @__PURE__ */ e.jsx("span", { className: "spd-ending-rule", "aria-hidden": "true" }),
        /* @__PURE__ */ e.jsx("h2", { children: d.title }),
        /* @__PURE__ */ e.jsx("em", { children: d.epigraph }),
        /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", autoFocus: !0, onClick: (x) => {
          x.stopPropagation(), l();
        }, "data-testid": "ending-continue", children: "Continue" })
      ] })
    ] }),
    i < a && /* @__PURE__ */ e.jsx("span", { className: "spd-death-skip", children: "Tap or press Space to skip" })
  ] });
};
function $t(s) {
  return s.status === "dead" ? `${s.chronicle?.name ?? "You"} fell on Floor ${Ys(s)}` : s.ending ? Ks(s.ending, s.config.maxDepth).title : "Victory";
}
const Id = ({ state: s, settlement: t }) => {
  const l = s.status === "dead" ? Jt(s) : null, d = s.ending ? Ks(s.ending, s.config.maxDepth) : null, a = t?.record ?? null, i = (t?.badges ?? []).map((x) => kr.find((m) => m.id === x)).filter((x) => !!x), r = !!(t && (t.newEnding || i.length || t.opened.length || t.bests.length)), c = Nr(s.config);
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    d && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section spd-conclusion", "data-testid": "summary-ending", children: [
      /* @__PURE__ */ e.jsx("p", { children: d.memory }),
      t?.newEnding && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Written in the journal, under Endings." })
    ] }),
    l && (l.conditions.length > 0 || l.lost > 0) && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section spd-conclusion", "data-testid": "summary-death", children: [
      /* @__PURE__ */ e.jsx("h3", { children: "How it stood" }),
      /* @__PURE__ */ e.jsxs("ul", { children: [
        l.conditions.map((x) => /* @__PURE__ */ e.jsx("li", { children: x }, x)),
        l.lost > 0 && /* @__PURE__ */ e.jsxs("li", { children: [
          l.lost,
          " health lost ",
          l.turns <= 1 ? "in one turn" : `over the last ${l.turns} turns`,
          l.worst ? `, ${l.worst.amount} of it at once to ${l.worst.source}` : ""
        ] })
      ] })
    ] }),
    r && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section spd-conclusion", "data-testid": "summary-brought", children: [
      /* @__PURE__ */ e.jsx("h3", { children: "What this run brought" }),
      /* @__PURE__ */ e.jsxs("ul", { className: "spd-brought", children: [
        t.newEnding && /* @__PURE__ */ e.jsxs("li", { children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: d?.icon }),
          " An ending you had not seen: ",
          /* @__PURE__ */ e.jsx("strong", { children: d?.title })
        ] }),
        t.opened.map((x) => /* @__PURE__ */ e.jsxs("li", { children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: x.icon }),
          " ",
          x.kind,
          ": ",
          /* @__PURE__ */ e.jsx("strong", { children: x.name })
        ] }, `${x.kind}${x.name}`)),
        i.map((x) => /* @__PURE__ */ e.jsxs("li", { children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: x.icon }),
          " ",
          /* @__PURE__ */ e.jsx("strong", { children: x.name }),
          ". ",
          x.desc
        ] }, x.id)),
        t.bests.length > 0 && /* @__PURE__ */ e.jsxs("li", { children: [
          "Your best yet: ",
          t.bests.join(", ").toLowerCase()
        ] })
      ] })
    ] }),
    a && /* @__PURE__ */ e.jsx(Td, { record: a }),
    c === "seeded" && t?.record && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", "data-testid": "summary-seeded", children: "Played on a chosen seed: kept in the archive and the journal, with no embers or Ascension." }),
    t && !t.saved && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line spd-warn", role: "alert", children: "This browser would not store the result of this run. Its storage may be full or blocked." })
  ] });
}, Td = ({ record: s }) => {
  const t = [
    ["Wore", s.finalGear?.join(", ")],
    ["Aids", xn.filter((l) => s.aids?.includes(l.id)).map((l) => l.name).join(", ") || void 0],
    ["Origin", s.origin ? vs.get(s.origin)?.name : void 0],
    ["Omens", s.challenges?.map(Ht).join(", ")],
    ["Finds", s.rareFinds?.slice(0, 4).join(", ")]
  ];
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section spd-conclusion", "data-testid": "summary-build", children: [
    /* @__PURE__ */ e.jsx("h3", { children: zt(s) }),
    /* @__PURE__ */ e.jsx("dl", { children: t.filter(([, l]) => l).map(([l, d]) => /* @__PURE__ */ e.jsxs(Ee.Fragment, { children: [
      /* @__PURE__ */ e.jsx("dt", { children: l }),
      /* @__PURE__ */ e.jsx("dd", { children: d })
    ] }, l)) })
  ] });
}, Dd = (s) => s?.focus({ preventScroll: !0 }), Ed = ({ state: s, eng: t, settlement: l, bestItem: d, prefs: a, coopState: i, coopServerUrl: r, aside: c, onEndless: x, onEndlessRush: m, onCoopEndless: h, onAgain: f, onReplay: k, onPractice: $, onNewRun: y, onJournal: j, onOpenRoomResults: I, onToast: F }) => {
  const B = ee[s.hero.heroClass], O = As[t.getFloor().region], v = !i && yn(s.config) ? vn(s.config) : null, R = v && wr(v) ? wn(v) : null, q = i ? null : Cr(s);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-run-summary", "aria-labelledby": "spd-run-outcome", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-body", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-head", children: [
        /* @__PURE__ */ e.jsxs("h2", { id: "spd-run-outcome", className: s.status === "victory" ? "tw-won" : "tw-fell", children: [
          /* @__PURE__ */ e.jsx(C, { name: s.status === "victory" ? "crown" : "skull", size: 22 }),
          " ",
          s.status === "victory" ? s.ending ? $t(s) : s.config.practice !== void 0 ? "Guardian Beaten" : s.config.scenario ? `${ms.title}: Complete` : "Dungeon Conquered!" : $t(s)
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-sub", children: [
          B.name,
          ", level ",
          s.hero.level,
          " · ",
          O.name,
          ", Floor ",
          Ys(s)
        ] }),
        /* @__PURE__ */ e.jsx("p", { className: "spd-summary-cause", children: s.status === "victory" ? s.ending ? Ks(s.ending, s.config.maxDepth).epigraph : s.config.practice !== void 0 ? "Practice only: nothing was added to your record." : s.config.scenario ? `You climbed out with ${Math.ceil(s.hero.torchFuel ?? 0)} oil left in the torch.` : s.config.bossRush ? "Five guardians, one after another." : "As far down as anyone has been." : s.causeOfDeath })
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
            s.config.endless ? ", endless" : Xt(a) ? ` of ${s.config.maxDepth}` : ""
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
      /* @__PURE__ */ e.jsx(Id, { state: s, settlement: l }),
      i && /* @__PURE__ */ e.jsx(po, { state: i }),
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
            /* @__PURE__ */ e.jsx("dd", { children: B.subclasses.find((S) => S.id === s.hero.subclass)?.name })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "tw-keepsakes", children: [
        d && /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsx(Le, { item: d, displayColor: t.getItemDisplayColor(d), size: 26 }),
          " ",
          /* @__PURE__ */ e.jsxs("span", { children: [
            "Best find",
            /* @__PURE__ */ e.jsx("b", { children: t.getDisplayName(d) })
          ] })
        ] }),
        l?.embers != null && /* @__PURE__ */ e.jsxs("span", { "data-testid": "recap-embers", children: [
          /* @__PURE__ */ e.jsx(C, { name: "torch", size: 24 }),
          " ",
          /* @__PURE__ */ e.jsxs("span", { children: [
            "Embers earned",
            /* @__PURE__ */ e.jsxs("b", { children: [
              "+",
              l.embers
            ] }),
            (() => {
              const S = ca(), _ = Sr(S);
              return _ ? /* @__PURE__ */ e.jsx("small", { children: S.embers >= _.cost ? `Ready at the Hearth: ${_.name}` : `${_.cost - S.embers} more for ${_.name}` }) : null;
            })()
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsxs("span", { children: [
            "Seed",
            /* @__PURE__ */ e.jsx("b", { children: s.config.seed })
          ] }),
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-sm", onClick: () => void Sn(v ? Cn(v) : s.config.seed).then((S) => F({ text: S ? v ? "Run code copied: it can be pasted into New run" : `Seed ${s.config.seed} copied` : "Could not copy the seed", tone: "warn" })), children: "Copy" })
        ] })
      ] }),
      (() => {
        const S = ho(s);
        return !S.highlights.length && !S.epilogue && !S.awards.length ? null : /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", "data-testid": "expedition-highlights", style: { marginTop: 10 }, children: [
          S.epilogue && /* @__PURE__ */ e.jsx("p", { className: "spd-summary-cause", style: { fontStyle: "italic" }, children: S.epilogue }),
          S.awards.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-run-awards", "data-testid": "run-awards", style: { display: "flex", flexWrap: "wrap", gap: 6, margin: "6px 0" }, children: S.awards.map((_) => /* @__PURE__ */ e.jsxs("span", { className: "spd-run-award", title: _.detail, children: [
            /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: _.icon }),
            " ",
            /* @__PURE__ */ e.jsx("strong", { children: _.name }),
            " · ",
            _.detail
          ] }, _.name)) }),
          S.highlights.length > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx("h3", { children: "Expedition highlights" }),
            /* @__PURE__ */ e.jsx("ul", { className: "spd-highlight-list", style: { listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 4 }, children: S.highlights.map((_, W) => /* @__PURE__ */ e.jsxs("li", { children: [
              /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: _.icon }),
              " ",
              _.text
            ] }, W)) })
          ] })
        ] });
      })(),
      (() => {
        const S = $r(s), _ = Ir(s), W = s.runStats?.tacticalHits, Y = s.runStats?.telegraphsEvaded ?? 0, V = s.runStats?.recentHarm ?? [];
        return !S.length && _.length < 2 && !W && !Y && !(s.status === "dead" && V.length) ? null : /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-extra", children: [
          s.status === "dead" && V.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", "data-testid": "death-recap-timeline", children: [
            /* @__PURE__ */ e.jsx("h3", { children: "Final moments" }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", style: { lineHeight: 1.5 }, children: V.map((A, M) => /* @__PURE__ */ e.jsxs("span", { children: [
              M > 0 ? " → " : "",
              "Turn ",
              A.turn,
              ": ",
              /* @__PURE__ */ e.jsx("strong", { children: A.source }),
              " (-",
              A.amount,
              ", ",
              A.hpAfter,
              " HP)"
            ] }, `${A.turn}-${M}`)) })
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
          W && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", children: [
            /* @__PURE__ */ e.jsx("h3", { children: "Tactical hits" }),
            /* @__PURE__ */ e.jsxs("p", { children: [
              W.flanks,
              " flanks · ",
              W.openings,
              " openings · ",
              W.counters,
              " recovery counters"
            ] })
          ] }),
          S.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", children: [
            /* @__PURE__ */ e.jsxs("h3", { children: [
              "Damage taken · ",
              s.hero.damageTaken
            ] }),
            /* @__PURE__ */ e.jsx("ul", { className: "spd-dmg-list", children: S.map((A) => /* @__PURE__ */ e.jsxs("li", { children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-name", children: A.source }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-bar", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx("span", { style: { width: `${Math.max(3, Math.round(A.share * 100))}%` } }) }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-dmg-val", children: [
                A.amount,
                " · ",
                Math.round(A.share * 100),
                "%"
              ] })
            ] }, A.source)) })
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
              /* @__PURE__ */ e.jsx("tbody", { children: _.map((A, M) => /* @__PURE__ */ e.jsxs("tr", { className: A.last ? "spd-floor-last" : void 0, children: [
                /* @__PURE__ */ e.jsxs("td", { children: [
                  A.depth,
                  A.levels > 0 ? /* @__PURE__ */ e.jsxs("span", { className: "spd-floor-lv", title: "Levels gained", children: [
                    "▲",
                    A.levels
                  ] }) : null
                ] }),
                /* @__PURE__ */ e.jsx("td", { children: A.turns }),
                /* @__PURE__ */ e.jsx("td", { children: A.kills }),
                /* @__PURE__ */ e.jsx("td", { children: A.damageTaken }),
                /* @__PURE__ */ e.jsx("td", { children: A.gold > 0 ? `+${A.gold}` : "—" })
              ] }, M)) })
            ] })
          ] })
        ] });
      })(),
      !i && Zt(s.config.seed) && /* @__PURE__ */ e.jsx(Tr, { engine: t, serverUrl: r }),
      s.config.endless && (() => {
        const S = Dr().slice(0, 5);
        return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 10 }, children: [
          /* @__PURE__ */ e.jsxs("strong", { style: { fontSize: "var(--spd-fs-lg)" }, children: [
            "Endless Depths: best on seed ",
            s.config.seed
          ] }),
          /* @__PURE__ */ e.jsx("ol", { className: "spd-endless-board", children: Er(s.config.seed).map((_, W) => /* @__PURE__ */ e.jsxs("li", { children: [
            "Floor ",
            _.depth,
            " · ",
            _.score.toLocaleString(),
            " pts · ",
            ee[_.heroClass]?.name ?? _.heroClass,
            " · ",
            _.date
          ] }, W)) }),
          S.length > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx("strong", { style: { display: "block", marginTop: 8 }, children: "Abyssal Hall of Fame (Global)" }),
            /* @__PURE__ */ e.jsx("ol", { className: "spd-endless-board", "data-testid": "endless-hall-of-fame", children: S.map((_, W) => /* @__PURE__ */ e.jsxs("li", { children: [
              "Floor ",
              _.depth,
              " · ",
              _.score.toLocaleString(),
              " pts · ",
              ee[_.heroClass]?.name ?? _.heroClass,
              " (",
              _.mode,
              ") · ",
              _.date
            ] }, `${_.seed}-${W}`)) })
          ] })
        ] });
      })(),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row spd-summary-links", children: [
        q && $ && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", "data-testid": "practise-guardian", title: "A fixed kit, and nothing counts toward your record.", onClick: () => $(q.stage), children: [
          "Practise against ",
          na(q)
        ] }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => j(), children: [
          /* @__PURE__ */ e.jsx(C, { name: "journal", size: 16 }),
          " Journal"
        ] }),
        I && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            onClick: () => {
              I();
            },
            children: "Room results"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row spd-summary-actions", children: [
      !i && t.canContinueEndless() && /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          title: "Keep going below the final boss: scaling floors with no end, ranked per seed",
          onClick: x,
          children: "Continue into the Endless Depths"
        }
      ),
      !i && t.canContinueEndlessRush() && m && /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          title: "Continue into remixed Stage 6+ Abyssal guardian trials",
          onClick: m,
          children: "Continue into Endless Boss Rush"
        }
      ),
      i && Rr(i) && h && /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          title: "Carry the party below Floor 25 or Stage 5 into Endless trials",
          onClick: h,
          children: "Continue Party into Endless"
        }
      ),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", ref: Dd, "data-testid": "play-again", onClick: f, children: [
        /* @__PURE__ */ e.jsx(C, { name: "sword", size: 16 }),
        " Play Again (",
        B.name,
        ")"
      ] }),
      c && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", "data-testid": "end-aside", onClick: c.onBack, children: [
        "Back to ",
        c.what
      ] }),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn",
          title: R ?? "The same dungeon, omens and origin again. A chosen seed earns no embers or Ascension.",
          onClick: k,
          children: "Replay this seed"
        }
      ),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => y(), children: "New run…" })
    ] })
  ] }) });
}, ks = [
  { id: "longsword", name: "Iron Longsword", minDmg: 6, maxDmg: 10, critBonus: 1.5 },
  { id: "daggers", name: "Twin Daggers", minDmg: 4, maxDmg: 7, critBonus: 2 },
  { id: "warhammer", name: "War Hammer", minDmg: 8, maxDmg: 13, critBonus: 1.4, armorPierce: 3 },
  { id: "spear", name: "Runed Spear", minDmg: 5, maxDmg: 11, critBonus: 1.6, armorPierce: 1 }
], Rd = {
  straw: { kind: "straw", name: "Straw Target Dummy", maxHp: 60, dr: 0, statuses: [] },
  armored: { kind: "armored", name: "Ironclad Dummy", maxHp: 90, dr: 4, statuses: [] },
  wet: { kind: "wet", name: "Soaked Dummy", maxHp: 60, dr: 1, statuses: ["wet"] },
  oiled: { kind: "oiled", name: "Oiled Dummy", maxHp: 60, dr: 0, statuses: ["oiled"] }
};
function pa(s) {
  const t = Rd[s];
  return {
    ...t,
    hp: t.maxHp,
    statuses: [...t.statuses]
  };
}
function cl(s) {
  const t = s?.weaponId && ks.some((d) => d.id === s.weaponId) ? s.weaponId : ks[0].id, l = pa(s?.dummyKind ?? "straw");
  return {
    heroClass: s?.heroClass ?? "warrior",
    weaponId: t,
    turn: 0,
    totalDamage: 0,
    hits: 0,
    combosTriggered: [],
    dummy: l,
    log: [`Entered Sanctuary Training Courtyard (${l.name}).`]
  };
}
function It(s, t) {
  const l = t.weaponId && ks.some((a) => a.id === t.weaponId) ? t.weaponId : s.weaponId, d = t.dummyKind ? pa(t.dummyKind) : s.dummy;
  return {
    ...s,
    weaponId: l,
    dummy: d,
    log: [
      ...s.log.slice(-11),
      `Equipped ${ks.find((a) => a.id === l)?.name ?? l}; target: ${d.name}.`
    ]
  };
}
function Bd(s) {
  return cl({
    heroClass: s.heroClass,
    weaponId: s.weaponId,
    dummyKind: s.dummy.kind
  });
}
function Ad(s, t) {
  const l = ks.find((k) => k.id === s.weaponId) ?? ks[0], d = new Set(s.dummy.statuses);
  let a = 0, i = null, r = s.dummy.dr;
  t === "melee" ? (a = Math.round((l.minDmg + l.maxDmg) / 2), d.has("frozen") && (a = Math.round(a * 1.35), i = "Shatter", d.delete("frozen")), r = Math.max(0, r - (l.armorPierce ?? 0))) : t === "fire" ? (a = 9, r = 0, d.has("oiled") ? (a = Math.round(a * 1.8), i = "Flash Ignition", d.delete("oiled"), d.add("burning")) : d.has("wet") ? (a = Math.max(2, Math.round(a * 0.6)), i = "Steam Extinguish", d.delete("wet")) : d.add("burning")) : t === "frost" ? (a = 8, r = 0, d.has("wet") ? (a = Math.round(a * 1.25), i = "Deep Freeze", d.delete("wet"), d.add("frozen")) : d.has("burning") ? (a = Math.round(a * 1.4), i = "Thermal Shock", d.delete("burning")) : d.add("chilled")) : t === "lightning" ? (a = 8, r = 0, d.has("wet") && (a = Math.round(a * 1.5), i = "Shock Chain"), d.add("shocked")) : t === "poison" && (a = 6, r = 0, d.add("poisoned"));
  const c = Math.max(1, a - r);
  let x = s.dummy.hp - c;
  const m = i ? `Turn ${s.turn + 1}: ${t.toUpperCase()} triggers ${i} for ${c} dmg!` : `Turn ${s.turn + 1}: ${t.toUpperCase()} deals ${c} dmg.`;
  let h = "";
  if (x <= 0) {
    const k = pa(s.dummy.kind);
    x = k.maxHp, d.clear(), k.statuses.forEach(($) => d.add($)), h = " Dummy shattered and reset.";
  }
  const f = i && !s.combosTriggered.includes(i) ? [...s.combosTriggered, i] : s.combosTriggered;
  return {
    damage: c,
    combo: i,
    state: {
      ...s,
      turn: s.turn + 1,
      totalDamage: s.totalDamage + c,
      hits: s.hits + 1,
      combosTriggered: f,
      dummy: {
        ...s.dummy,
        hp: x,
        statuses: [...d]
      },
      log: [...s.log.slice(-11), `${m}${h}`]
    }
  };
}
const Fd = ({ mode: s }) => {
  const t = Object.values(Pr[s]), l = el.find((d) => d.id === s)?.label ?? "Off";
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "cvd-palette-preview", "aria-label": `Palette preview for ${l}`, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
      "Status colours (",
      l,
      ")"
    ] }),
    /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }, children: t.map((d) => /* @__PURE__ */ e.jsxs("span", { className: "spd-cvd-chip", style: { color: d.color, background: d.bg, borderColor: d.color }, children: [
      /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: d.shape }),
      " ",
      d.label
    ] }, d.label)) })
  ] });
}, Pd = ({ setup: s }) => {
  const [t, l] = N.useState(null), d = wn(s);
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "seed-share-panel", children: [
    /* @__PURE__ */ e.jsx("strong", { children: "Share this run" }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
      "Seed ",
      s.seed,
      " · ",
      ta(s)
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginTop: 6 }, children: /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", "data-testid": "copy-run-code", onClick: () => void Sn(Cn(s)).then((a) => l(a ? "Copied. It can be pasted into New run." : "Could not copy.")), children: "Copy run code" }) }),
    d && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: d }),
    t && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", role: "status", style: { marginTop: 4 }, children: t })
  ] });
}, _d = ({ heroClass: s, onClose: t }) => {
  const [l, d] = N.useState(() => cl({ heroClass: s })), a = Math.max(0, Math.min(100, Math.round(l.dummy.hp / l.dummy.maxHp * 100))), i = (r) => {
    d((c) => Ad(c, r).state);
  };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: t, children: /* @__PURE__ */ e.jsxs("section", { className: "spd-modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "spd-sandbox-title", onClick: (r) => r.stopPropagation(), "data-testid": "hearth-sandbox-modal", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsx("h3", { id: "spd-sandbox-title", children: "Sanctuary Training Courtyard" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: t, children: "Close" })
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
      /* @__PURE__ */ e.jsx("div", { className: "spd-sandbox-bar", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx("div", { className: "spd-sandbox-bar-fill", style: { width: `${a}%` } }) }),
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
    /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: ["straw", "armored", "wet", "oiled"].map((r) => /* @__PURE__ */ e.jsx(
      "button",
      {
        className: `spd-btn ${l.dummy.kind === r ? "spd-btn-accent" : ""}`,
        "aria-pressed": l.dummy.kind === r,
        onClick: () => d((c) => It(c, { dummyKind: r })),
        children: r[0].toUpperCase() + r.slice(1)
      },
      r
    )) }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", style: { marginTop: 8 }, children: "Weapon" }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: ks.map((r) => /* @__PURE__ */ e.jsx(
      "button",
      {
        className: `spd-btn ${l.weaponId === r.id ? "spd-btn-accent" : ""}`,
        "aria-pressed": l.weaponId === r.id,
        onClick: () => d((c) => It(c, { weaponId: r.id })),
        children: r.name
      },
      r.id
    )) }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", style: { marginTop: 8 }, children: "Strike / Cast" }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: [
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", onClick: () => i("melee"), children: "Melee" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => i("fire"), children: "Firebolt" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => i("frost"), children: "Frost" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => i("lightning"), children: "Lightning" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => i("poison"), children: "Venom" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => d((r) => Bd(r)), children: "↺ Reset" })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-inspect-box", style: { marginTop: 8 }, "aria-live": "polite", children: l.log.slice(-5).map((r, c) => /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: r }, c)) })
  ] }) });
}, Od = ({ bundle: s, onClose: t }) => {
  const [l, d] = N.useState(s), [a, i] = N.useState(Math.max(0, s.frames.length - 1)), [r, c] = N.useState(!1), [x, m] = N.useState(0), [h, f] = N.useState(""), [k, $] = N.useState(null), y = l.frames, j = y[a] ?? y[0];
  N.useEffect(() => {
    if (!r) return;
    const B = window.setInterval(() => {
      i((O) => O >= y.length - 1 ? (c(!1), O) : O + 1);
    }, 450);
    return () => window.clearInterval(B);
  }, [r, y.length]);
  const I = 11, F = 5;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: t, children: /* @__PURE__ */ e.jsxs("section", { className: "spd-modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "spd-replay-title", onClick: (B) => B.stopPropagation(), "data-testid": "replay-viewer-modal", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsx("h3", { id: "spd-replay-title", children: "Turn-by-Turn Replay Viewer" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: t, children: "Close" })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
      "Seed ",
      l.seed,
      " · ",
      l.heroClass,
      " · Outcome: ",
      l.outcome,
      " · Camera: ",
      x,
      "°"
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginTop: 6 }, children: [
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => i((B) => ht(B, -1, y.length)), children: "◀ Step" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", onClick: () => c((B) => !B), children: r ? "⏸ Pause" : "▶ Play" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => i((B) => ht(B, 1, y.length)), children: "Step ▶" }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => m((B) => (B + 90) % 360), children: [
        "↻ Rotate Camera (",
        x,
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
      a + 1,
      "/",
      y.length,
      ")",
      /* @__PURE__ */ e.jsx(
        "input",
        {
          type: "range",
          min: 0,
          max: Math.max(0, y.length - 1),
          value: a,
          onChange: (B) => i(Number(B.target.value)),
          style: { width: "100%" }
        }
      )
    ] }),
    j && /* @__PURE__ */ e.jsx("div", { className: "spd-replay-grid", role: "img", "aria-label": `Replay frame at turn ${j.turn}, camera ${x} degrees`, children: Array.from({ length: I * I }, (B, O) => {
      const v = O % I - F, R = Math.floor(O / I) - F, q = v === 0 && R === 0, S = j.enemies.find((_) => {
        const W = Br(_.x, _.y, j.heroX, j.heroY, x);
        return W.x === v && W.y === R;
      });
      return /* @__PURE__ */ e.jsx(
        "span",
        {
          className: `spd-replay-cell ${q ? "is-hero" : S ? "is-enemy" : ""}`,
          title: q ? "Hero" : S ? `${S.name} (${S.hp}/${S.maxHp})` : void 0,
          children: q ? "@" : S ? S.name[0]?.toUpperCase() ?? "E" : "·"
        },
        O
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
        onClick: () => void Sn(Ar(l)).then((B) => $(B ? "Replay JSON copied!" : "Copy failed")),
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
          onChange: (B) => f(B.target.value),
          style: { flex: 1 }
        }
      ),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn",
          onClick: () => {
            const B = Fr(h);
            if (!B) {
              $("Invalid replay JSON");
              return;
            }
            d(B), i(0), f(""), $(`Loaded replay (${B.frames.length} frames)`);
          },
          children: "Import"
        }
      )
    ] }),
    k && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", role: "status", style: { marginTop: 4 }, children: k })
  ] }) });
}, hl = 1, pl = 12 * 1024 * 1024, kn = [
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
function Tt(s) {
  if (!s || Lr(s) || Mr(s) || s.status !== "playing") return !1;
  const t = s.floors;
  return !!(t && typeof t == "object" && Object.keys(t).length > 0 && t[s.currentDepth]);
}
async function Ld(s, t) {
  const l = {};
  for (const r of kn) {
    const c = gn.getItem(r);
    c !== null && (l[r] = c);
  }
  const d = await pt(s), a = await pt(sl(s)), i = {
    app: "torchworn",
    v: hl,
    build: t,
    made: (/* @__PURE__ */ new Date()).toISOString(),
    keys: l,
    ...Tt(d) ? { run: d } : {},
    ...Tt(a) ? { aside: a } : {}
  };
  return JSON.stringify(i);
}
const Vn = "This is not a Torchworn progress file.", un = "This file is damaged. Nothing was changed.";
function Md(s) {
  if (s.length > pl) return { ok: !1, why: Vn };
  let t;
  try {
    t = JSON.parse(s);
  } catch {
    return { ok: !1, why: Vn };
  }
  if (!t || typeof t != "object" || t.app !== "torchworn" || typeof t.v != "number") return { ok: !1, why: Vn };
  if (t.v > hl) return { ok: !1, why: "This file is from a newer version of the game. Update first, then try again." };
  if (!t.keys || typeof t.keys != "object" || Array.isArray(t.keys)) return { ok: !1, why: un };
  const l = new Set(kn);
  for (const [i, r] of Object.entries(t.keys)) {
    if (!l.has(i) || typeof r != "string") return { ok: !1, why: un };
    try {
      JSON.parse(r);
    } catch {
      return { ok: !1, why: un };
    }
  }
  let d = 0;
  for (const i of ["aside", "run"]) {
    if (t[i] === void 0) continue;
    if (Number(t[i]?.version ?? 0) > _r) return { ok: !1, why: "The run in this file is from a newer version of the game. Update first, then try again." };
    try {
      const c = Or.fromState(structuredClone(t[i]));
      if (c.state.status !== "playing" || !c.getFloor()?.tiles?.length || !(c.state.hero.hp > 0)) throw new Error("not a run in progress");
      i === "run" && (d = Ys(c.state));
    } catch {
      return { ok: !1, why: un };
    }
  }
  const a = typeof t.made == "string" && !Number.isNaN(Date.parse(t.made)) ? ` from ${new Date(t.made).toLocaleDateString()}` : "";
  return { ok: !0, file: t, what: `Progress${a}${d ? `, with a run on floor ${d}` : ", with no run under way"}${t.aside ? " and one set aside" : ""}` };
}
async function zd(s, t) {
  const l = new Map(kn.map((a) => [a, gn.getItem(a)])), d = (a) => zr(() => {
    for (const i of kn) {
      const r = a(i);
      r == null ? gn.removeItem(i) : gn.setItem(i, r);
    }
  });
  return t.aside && !await mt(sl(s), t.aside) || t.run && !await mt(s, t.run) ? !1 : d((a) => t.keys[a]) ? !0 : (d((a) => l.get(a)), !1);
}
function Hd({ port: s }) {
  const t = N.useRef(null), [l, d] = N.useState(""), [a, i] = N.useState(null), r = async () => {
    try {
      await s.beforeExport();
      const m = URL.createObjectURL(new Blob([await Ld(s.slotKey, ha)], { type: "application/json" })), h = document.createElement("a");
      h.href = m, h.download = `torchworn-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`, h.click(), window.setTimeout(() => URL.revokeObjectURL(m), 1e4), d("Saved to a file. Keep it somewhere other than this device.");
    } catch {
      d("The file could not be made.");
    }
  }, c = async (m) => {
    if (!m) return;
    if (i(null), m.size > pl) {
      d("This is not a Torchworn progress file.");
      return;
    }
    const h = Md(await m.text());
    h.ok ? (d(""), i(h)) : d(h.why);
  }, x = async () => {
    a && (s.beforeImport(), await zd(s.slotKey, a.file) ? s.onImported() : (s.onRefused(), i(null), d("There is not enough room on this device. Nothing was changed.")));
  };
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Your run, journal, unlocks and settings live only in this browser. A file moves them to another device. Scores stay behind." }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-set-options", children: [
      /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", "data-testid": "progress-save", onClick: () => void r(), children: "Save to a file" }),
      /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", "data-testid": "progress-load", onClick: () => t.current?.click(), children: "Bring back from a file" }),
      /* @__PURE__ */ e.jsx("input", { ref: t, type: "file", accept: "application/json,.json", hidden: !0, "data-testid": "progress-input", onChange: (m) => {
        c(m.target.files?.[0]), m.target.value = "";
      } })
    ] }),
    a && /* @__PURE__ */ e.jsxs("div", { className: "tw-progress-ask", role: "group", "aria-label": "Replace your progress?", "data-testid": "progress-ask", children: [
      /* @__PURE__ */ e.jsx("strong", { children: a.what }),
      /* @__PURE__ */ e.jsxs("span", { children: [
        "It replaces the journal, unlocks and settings here",
        a.file.run ? ", and the run under way" : "",
        ". Save what you have to a file first if you may want it."
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-set-options", children: [
        /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", onClick: () => i(null), children: "Keep what is here" }),
        /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn spd-btn-ghost-danger", "data-testid": "progress-replace", onClick: () => void x(), children: "Replace it" })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", role: "status", children: l })
  ] });
}
const Wd = `Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`, qd = [
  ["three.js", "Copyright © 2010-2025 three.js authors"],
  ["React, React DOM and Scheduler", "Copyright (c) Meta Platforms, Inc. and affiliates."],
  ["Socket.IO client, Engine.IO client and their parsers", "Copyright (c) 2014-present Guillermo Rauch and Socket.IO contributors"],
  ["component-emitter", "Copyright (c) 2014 Component contributors <dev@component.io>"]
], Gd = "/games/shattered-LICENSE.txt", Ud = "https://github.com/swena56/game-night/tree/main/shattered-dungeon", Yd = () => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
  /* @__PURE__ */ e.jsxs("details", { className: "spd-about", "data-testid": "about-privacy", children: [
    /* @__PURE__ */ e.jsx("summary", { children: "What leaves this device" }),
    /* @__PURE__ */ e.jsxs("ul", { children: [
      /* @__PURE__ */ e.jsx("li", { children: "Your saved runs, settings, journal and play notes are kept in this browser." }),
      /* @__PURE__ */ e.jsx("li", { children: "The daily and weekly boards get a run only when you press the button to send it: the name you type, the hero and dungeon, your moves and the score. Everyone can see the name and score." }),
      /* @__PURE__ */ e.jsx("li", { children: "Played from Game Night, even alone, the room gets your hero, floor, health, gold, kills, score and result as you go. In a party the server also gets your name, every move and what you write, and keeps the game so people can come back to it." }),
      /* @__PURE__ */ e.jsx("li", { children: "On a Game Night server at home, the game also sends that server notes on faults, memory and graphics." }),
      /* @__PURE__ */ e.jsx("li", { children: "Torchworn has no adverts and no trackers. Game Night keeps its own record of games played." })
    ] })
  ] }),
  /* @__PURE__ */ e.jsxs("details", { className: "spd-about", "data-testid": "about-credits", children: [
    /* @__PURE__ */ e.jsx("summary", { children: "Credits and licences" }),
    /* @__PURE__ */ e.jsx("p", { children: "Torchworn is its own program, inspired by Shattered Pixel Dungeon by Evan Debenham, which grew from Pixel Dungeon by Oleg Dolya. Its weapon damage and strength rules and some item names follow Shattered Pixel Dungeon's. It isn't connected with either." }),
    /* @__PURE__ */ e.jsxs("p", { children: [
      "Copyright © 2026 the Torchworn authors. Torchworn is free software under the GNU General Public License, version 3: you may share and change it under the same terms. It comes with no warranty. ",
      /* @__PURE__ */ e.jsx("a", { href: Gd, target: "_blank", rel: "noopener noreferrer", children: "Read the licence" }),
      " or ",
      /* @__PURE__ */ e.jsx("a", { href: Ud, target: "_blank", rel: "noopener noreferrer", children: "get the source code" }),
      "."
    ] }),
    /* @__PURE__ */ e.jsx("p", { children: "Lettering: Alegreya SC (Copyright 2011 The Alegreya Project Authors) and Barlow Semi Condensed (Copyright 2017 The Barlow Project Authors), under the SIL Open Font License 1.1. The licence comes with the fonts and is at openfontlicense.org." }),
    /* @__PURE__ */ e.jsx("p", { children: "Built with these, under the MIT License:" }),
    /* @__PURE__ */ e.jsx("ul", { children: qd.map(([s, t]) => /* @__PURE__ */ e.jsxs("li", { children: [
      /* @__PURE__ */ e.jsx("strong", { children: s }),
      /* @__PURE__ */ e.jsx("br", {}),
      t
    ] }, s)) }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-about-legal", children: Wd })
  ] })
] }), Kd = [
  ["display", "Display"],
  ["sound", "Sound"],
  ["gameplay", "Gameplay"],
  ["controls", "Controls"],
  ["access", "Accessibility"]
];
let Dt = "display";
const Vd = [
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
], Et = (s) => `${Math.round(s * 100)}%`, We = ({ title: s, children: t }) => /* @__PURE__ */ e.jsxs("section", { className: "spd-set-section", "aria-label": s, children: [
  /* @__PURE__ */ e.jsx("h4", { children: s }),
  t
] }), ae = ({
  label: s,
  hint: t,
  checked: l,
  onChange: d,
  disabled: a,
  testId: i
}) => /* @__PURE__ */ e.jsxs("label", { className: `spd-set-row ${a ? "is-disabled" : ""}`, children: [
  /* @__PURE__ */ e.jsxs("span", { className: "spd-set-label", children: [
    s,
    t && /* @__PURE__ */ e.jsx("small", { children: t })
  ] }),
  /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: l, disabled: a, onChange: (r) => d(r.target.checked), "data-testid": i })
] }), us = ({
  label: s,
  hint: t,
  value: l,
  onChange: d,
  min: a = 0,
  max: i = 1,
  step: r = 0.05,
  testId: c
}) => /* @__PURE__ */ e.jsxs("label", { className: "spd-set-row", children: [
  /* @__PURE__ */ e.jsxs("span", { className: "spd-set-label", children: [
    s,
    t && /* @__PURE__ */ e.jsx("small", { children: t })
  ] }),
  /* @__PURE__ */ e.jsxs("span", { className: "spd-set-slider", children: [
    /* @__PURE__ */ e.jsx("input", { type: "range", min: a, max: i, step: r, value: l, "aria-valuetext": Et(l), onChange: (x) => d(parseFloat(x.target.value)), "data-testid": c }),
    /* @__PURE__ */ e.jsx("output", { children: Et(l) })
  ] })
] });
function fs({ label: s, hint: t, value: l, options: d, onChange: a, testId: i }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-set-row is-choice", children: [
    /* @__PURE__ */ e.jsxs("span", { className: "spd-set-label", children: [
      s,
      t && /* @__PURE__ */ e.jsx("small", { children: t })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-set-options", role: "group", "aria-label": s, children: d.map(([r, c]) => /* @__PURE__ */ e.jsx("button", { type: "button", className: `spd-btn ${l === r ? "spd-btn-accent" : ""}`, "aria-pressed": l === r, "data-testid": i && `${i}-${r}`, onClick: () => a(r), children: c }, r)) })
  ] });
}
const Qd = ({ prefs: s, onChange: t, onClose: l, hudLayout: d, onHudLayoutChange: a, initialTab: i, progress: r }) => {
  const [c, x] = N.useState(i ?? Dt), [m, h] = N.useState(!1), f = N.useRef(null), k = (I, F) => t({ ...s, [I]: F }), $ = (I) => {
    Dt = I, x(I), h(!1), f.current && (f.current.scrollTop = 0);
  }, y = () => {
    if (!m) return h(!0);
    h(!1), Ms.clear(), t({ ...Ur(), heroTint: s.heroTint }), a({ ...Yr });
  }, j = { prefs: s, onChange: t, set: k, hudLayout: d, onHudLayoutChange: a, progress: r };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-settings", "aria-labelledby": "spd-settings-heading", "data-testid": "settings", onClick: (I) => I.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { id: "spd-settings-heading", children: [
        /* @__PURE__ */ e.jsx(C, { name: "settings", size: 20 }),
        " Settings"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-tabs spd-set-tabs", role: "group", "aria-label": "Settings section", children: Kd.map(([I, F]) => /* @__PURE__ */ e.jsx("button", { type: "button", className: `tw-tab ${c === I ? "active" : ""}`, "aria-pressed": c === I, "data-testid": `settings-tab-${I}`, onClick: () => $(I), children: F }, I)) }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-set-body", ref: f, children: [
      c === "display" && /* @__PURE__ */ e.jsx(Jd, { ...j }),
      c === "sound" && /* @__PURE__ */ e.jsx(Xd, { ...j }),
      c === "gameplay" && /* @__PURE__ */ e.jsx(Zd, { ...j }),
      c === "controls" && /* @__PURE__ */ e.jsx(ec, { ...j }),
      c === "access" && /* @__PURE__ */ e.jsx(sc, { ...j }),
      /* @__PURE__ */ e.jsx(Yd, {}),
      /* @__PURE__ */ e.jsx("div", { className: "spd-set-foot", children: /* @__PURE__ */ e.jsx("button", { type: "button", className: `spd-btn ${m ? "spd-btn-danger" : ""}`, onClick: y, "data-testid": "settings-reset", children: m ? "Tap again to reset every tab" : "Reset all settings" }) })
    ] })
  ] }) });
}, Jd = ({ prefs: s, onChange: t, set: l, hudLayout: d, onHudLayoutChange: a }) => {
  const i = s.gfxAuto !== !1, r = jt(s.graphicsOverrides), c = (h, f) => {
    const k = { ...r };
    f === "auto" ? delete k[h] : f === "true" || f === "false" ? k[h] = f === "true" : h === "particleQuality" || h === "textureDetail" || h === "modelDetail" ? k[h] = f : k[h] = Number(f), t({ ...s, gfxAuto: !1, graphicsOverrides: jt(k) });
  }, [x, m] = N.useState(() => typeof document < "u" && !!document.fullscreenElement);
  return N.useEffect(() => {
    const h = () => m(!!document.fullscreenElement);
    return document.addEventListener("fullscreenchange", h), () => document.removeEventListener("fullscreenchange", h);
  }, []), /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(We, { title: "Graphics", children: [
      /* @__PURE__ */ e.jsx(
        fs,
        {
          label: "Quality",
          testId: "gfx",
          value: i ? "auto" : s.gfxQuality,
          options: [["auto", "Auto"], ["low", "Low"], ["medium", "Medium"], ["high", "High"], ["ultra", "Ultra"]],
          onChange: (h) => {
            t(h === "auto" ? { ...s, gfxAuto: !0, gfxQuality: s.gfxQuality === "ultra" ? "high" : s.gfxQuality, graphicsOverrides: {} } : { ...s, gfxAuto: !1, gfxQuality: h, graphicsOverrides: {} });
          }
        }
      ),
      i && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", "data-testid": "gfx-auto-note", children: [
        "Now ",
        s.gfxQuality[0].toUpperCase() + s.gfxQuality.slice(1),
        ". Auto steps down when play stutters and back up once it runs smoothly."
      ] }),
      /* @__PURE__ */ e.jsxs("details", { className: "spd-set-more", children: [
        /* @__PURE__ */ e.jsx("summary", { children: "Advanced graphics" }),
        /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Changing one of these turns Auto off. Picking a quality above clears them." }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-graphics-grid", children: Vd.map(({ key: h, label: f, options: k }) => /* @__PURE__ */ e.jsxs("label", { children: [
          /* @__PURE__ */ e.jsx("span", { children: f }),
          /* @__PURE__ */ e.jsxs("select", { value: String(r[h] ?? "auto"), onChange: ($) => c(h, $.target.value), children: [
            /* @__PURE__ */ e.jsx("option", { value: "auto", children: "Preset" }),
            k.map(([$, y]) => /* @__PURE__ */ e.jsx("option", { value: $, children: y }, $))
          ] })
        ] }, h)) }),
        /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Post-processing antialiasing needs bloom on. Your device may cap some of these." }),
        /* @__PURE__ */ e.jsx(ae, { label: "Performance panel", hint: "Frame time, draw calls and triangles", checked: !!s.showPerf, onChange: (h) => l("showPerf", h) })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs(We, { title: "View", children: [
      /* @__PURE__ */ e.jsx(fs, { label: "Camera", value: s.cameraMode ?? "classic", options: [["classic", "Classic"], ["topdown", "Top-down"], ["close", "Close-up"]], onChange: (h) => l("cameraMode", h) }),
      /* @__PURE__ */ e.jsx(us, { label: "Brightness", min: 0.7, max: 1.4, value: s.brightness ?? 1, onChange: (h) => l("brightness", h) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Region colours", hint: "Each region has its own tint, and the view greys at low health", checked: s.colorGrade !== !1, onChange: (h) => l("colorGrade", h) }),
      /* @__PURE__ */ e.jsx(
        us,
        {
          label: "Combat particles",
          hint: "0% turns them off",
          step: 0.1,
          value: s.combatParticles === !1 ? 0 : s.combatParticleIntensity ?? 1,
          onChange: (h) => t({ ...s, combatParticles: h > 0, combatParticleIntensity: h })
        }
      ),
      typeof document < "u" && document.fullscreenEnabled && /* @__PURE__ */ e.jsx(
        ae,
        {
          label: "Full screen",
          checked: x,
          onChange: (h) => {
            (h ? document.documentElement.requestFullscreen() : document.exitFullscreen()).catch(() => {
            });
          }
        }
      )
    ] }),
    /* @__PURE__ */ e.jsxs(We, { title: "Interface", children: [
      /* @__PURE__ */ e.jsx(fs, { label: "Interface size", value: s.uiScale, options: [[90, "90%"], [100, "100%"], [115, "115%"], [130, "130%"]], onChange: (h) => l("uiScale", h) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Larger text", hint: "Game log and item names", checked: s.largeText, onChange: (h) => l("largeText", h) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Compact action bar", checked: d.actionBarMode === "compact", onChange: (h) => a({ ...d, actionBarMode: h ? "compact" : "standard" }) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Corner map", hint: "On small screens the map button opens it", checked: !d.mapHidden, onChange: (h) => a({ ...d, mapHidden: !h }) }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-set-row is-choice", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "spd-set-label", children: [
          "Action bar buttons",
          /* @__PURE__ */ e.jsx("small", { children: "Anything left out stays in the Menu" })
        ] }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-set-options", role: "group", "aria-label": "Action bar buttons", children: Hr.map((h) => {
          const f = !d.dockHidden.includes(h);
          return /* @__PURE__ */ e.jsx("button", { type: "button", className: `spd-btn ${f ? "spd-btn-accent" : ""}`, "aria-pressed": f, "data-testid": `dock-${h}`, onClick: () => a({ ...d, dockHidden: f ? [...d.dockHidden, h] : d.dockHidden.filter((k) => k !== h) }), children: Wr[h] }, h);
        }) })
      ] }),
      /* @__PURE__ */ e.jsx(fs, { label: "Controls held sideways", hint: "Which thumb gets the action bar on a phone turned on its side", value: d.dockSide, options: [["left", "Left"], ["right", "Right"]], onChange: (h) => a({ ...d, dockSide: h }) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Collapse the game log", checked: d.logCollapsed, onChange: (h) => a({ ...d, logCollapsed: h }) }),
      da() && /* @__PURE__ */ e.jsx(ae, { label: "Show total floors", hint: "Floor 3/25 instead of Floor 3", checked: !!s.showConventionalDepth, onChange: (h) => l("showConventionalDepth", h) })
    ] })
  ] });
}, Xd = ({ prefs: s, set: t }) => /* @__PURE__ */ e.jsxs(We, { title: "Volume", children: [
  /* @__PURE__ */ e.jsx(us, { label: "Master", value: s.masterVolume ?? 1, onChange: (l) => t("masterVolume", l) }),
  /* @__PURE__ */ e.jsx(us, { label: "Effects", value: s.sfxVolume, onChange: (l) => t("sfxVolume", l) }),
  /* @__PURE__ */ e.jsx(us, { label: "Music", value: s.musicVolume, onChange: (l) => t("musicVolume", l) }),
  /* @__PURE__ */ e.jsx(us, { label: "Ambience", value: s.ambienceVolume, onChange: (l) => t("ambienceVolume", l) }),
  /* @__PURE__ */ e.jsx(us, { label: "Interface", value: s.uiVolume, onChange: (l) => t("uiVolume", l) }),
  /* @__PURE__ */ e.jsx(us, { label: "Unsettling sounds", hint: "Whispers, steps and breathing at low sanity", value: s.unsettlingVolume ?? 0.7, onChange: (l) => t("unsettlingVolume", l), testId: "pref-unsettling" })
] }), Zd = ({ prefs: s, set: t, progress: l }) => {
  const [d, a] = N.useState(!1), [i, r] = N.useState(""), c = !!s.playNotes && Ms.any(), x = c ? qr(Ms.read(), ha) : "", m = () => {
    const h = () => {
      a(!0), r("This browser blocks copying. Select the text instead.");
    }, f = navigator.clipboard?.writeText(x);
    f ? f.then(() => r("Copied. Paste it wherever you like."), h) : h();
  };
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(We, { title: "Play", children: [
      /* @__PURE__ */ e.jsx(fs, { label: "Animation speed", value: s.animMode, options: [["normal", "Normal"], ["fast", "Fast"], ["instant", "Instant"]], onChange: (h) => t("animMode", h) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Enemy intent markers", hint: "Show what each foe will do next", checked: s.intentPips !== !1, onChange: (h) => t("intentPips", h) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Traces of earlier heroes", hint: "Your own fallen may be met again on later runs", checked: s.legacyTraces !== !1, onChange: (h) => t("legacyTraces", h), testId: "pref-traces" }),
      /* @__PURE__ */ e.jsx(ae, { label: "Cards for good finds", hint: "A Rare or better piece of gear shows what it does, with Wear, Keep and Salvage", checked: s.findCards !== !1, onChange: (h) => t("findCards", h), testId: "pref-finds" }),
      /* @__PURE__ */ e.jsx(ae, { label: "First-time tips", hint: "Explain new things as they appear", checked: s.contextTips !== !1, onChange: (h) => t("contextTips", h) }),
      /* @__PURE__ */ e.jsx(ae, { label: "I know the genre", hint: "New runs skip the small lessons on floors 1 to 3. Daily and weekly runs keep them, so they stay the same for everyone", checked: !!s.knowsGenre, onChange: (h) => t("knowsGenre", h), testId: "pref-genre" }),
      /* @__PURE__ */ e.jsx(ae, { label: "Skip danger warnings", hint: "Step on traps and lava, drink unknown potions near foes, or use forge stations, without being asked", checked: !!s.skipConfirms, onChange: (h) => t("skipConfirms", h) })
    ] }),
    l && /* @__PURE__ */ e.jsx(We, { title: "Your progress", children: /* @__PURE__ */ e.jsx(Hd, { port: l }) }),
    /* @__PURE__ */ e.jsxs(We, { title: "Play notes", children: [
      /* @__PURE__ */ e.jsx(
        ae,
        {
          label: "Keep play notes on this device",
          hint: "Your hero, path and what killed you, and totals of time per floor, healing, guardian fights, taps, offers turned down and deaths, in solo runs. Never sent anywhere. Dropped after 30 days; turning this off deletes them.",
          checked: !!s.playNotes,
          onChange: (h) => {
            Ms.clear(), a(!1), r(""), t("playNotes", h);
          },
          testId: "pref-play-notes"
        }
      ),
      c && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsxs("div", { className: "spd-set-options", children: [
          /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", onClick: m, "data-testid": "copy-play-notes", children: "Copy my play notes" }),
          /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", "aria-expanded": d, onClick: () => a(!d), children: d ? "Hide" : "Read them" }),
          /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", onClick: () => {
            Ms.clear(), a(!1), r("Deleted.");
          }, children: "Delete" })
        ] }),
        d && /* @__PURE__ */ e.jsx("pre", { className: "spd-report-preview", "data-testid": "play-notes-text", children: x })
      ] }),
      /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", role: "status", children: i })
    ] })
  ] });
}, ec = ({ prefs: s, set: t, hudLayout: l, onHudLayoutChange: d }) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
  /* @__PURE__ */ e.jsxs(We, { title: "Touch and mouse", children: [
    /* @__PURE__ */ e.jsx(
      ae,
      {
        label: "On-screen D-pad",
        hint: "Tapping the floor to move always works",
        checked: Gr(l, s.showDpad, !1),
        onChange: (a) => {
          l.mobileInputMode !== "auto" && d({ ...l, mobileInputMode: "auto" }), t("showDpad", a);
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
  /* @__PURE__ */ e.jsxs(We, { title: "Keyboard", children: [
    /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
      "Pick an action, then press its new key. ",
      jn("help", s.keyBindings).map(bn).join("/"),
      " lists every shortcut."
    ] }),
    /* @__PURE__ */ e.jsx(nc, { bindings: s.keyBindings ?? {}, onChange: (a) => t("keyBindings", a) })
  ] })
] }), sc = ({ prefs: s, onChange: t, set: l }) => {
  const d = s.mindEffects ?? "full", a = s.colorVision ?? "off", i = s.reduceMotion ? "Already off with reduced motion" : void 0;
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(We, { title: "Motion and flashing", children: [
      /* @__PURE__ */ e.jsx(ae, { label: "Reduce motion", hint: "No screen shake, hit pauses or pulsing overlays", checked: s.reduceMotion, onChange: (r) => l("reduceMotion", r) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Camera shake", hint: i, disabled: s.reduceMotion, checked: !s.reduceMotion && s.combatShake !== !1, onChange: (r) => l("combatShake", r) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Pause on heavy hits", hint: i, disabled: s.reduceMotion, checked: !s.reduceMotion && s.combatHitStop !== !1, onChange: (r) => l("combatHitStop", r) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Combat flashes", checked: s.combatFlashes !== !1, onChange: (r) => l("combatFlashes", r) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Steady flame", hint: "Your torch never flickers", checked: !!s.steadyFlame, onChange: (r) => l("steadyFlame", r), testId: "pref-steady-flame" })
    ] }),
    /* @__PURE__ */ e.jsxs(We, { title: "Low sanity", children: [
      /* @__PURE__ */ e.jsx(fs, { label: "Visions", hint: "Looks only; the rules stay the same", testId: "pref-mind", value: d, options: [["full", "Full"], ["reduced", "Reduced"], ["off", "Off"]], onChange: (r) => l("mindEffects", r) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Blurred screen edges", disabled: d === "off", checked: d !== "off" && s.mindDistortion !== !1, onChange: (r) => l("mindDistortion", r), testId: "pref-distortion" })
    ] }),
    /* @__PURE__ */ e.jsxs(We, { title: "Colour and shape", children: [
      /* @__PURE__ */ e.jsx(
        fs,
        {
          label: "Colour vision",
          value: a,
          options: el.map(({ id: r, label: c }) => [r, c]),
          onChange: (r) => t({ ...s, colorVision: r, shapeCues: r !== "off" ? !0 : s.shapeCues })
        }
      ),
      a !== "off" && /* @__PURE__ */ e.jsx(Fd, { mode: a }),
      /* @__PURE__ */ e.jsx(ae, { label: "Shape cues", hint: "Threat tiles show ✕ melee, ○ ranged, ◇ area", checked: !!s.shapeCues, onChange: (r) => l("shapeCues", r) })
    ] }),
    /* @__PURE__ */ e.jsxs(We, { title: "Hearing and screen readers", children: [
      /* @__PURE__ */ e.jsx(ae, { label: "Sound captions", hint: "Important sounds in words, with their direction", checked: s.soundCaptions === !0, onChange: (r) => l("soundCaptions", r), testId: "pref-captions" }),
      /* @__PURE__ */ e.jsx(ae, { label: "Audio guide", hint: "Chimes from nearby doors, stairs, traps and lava", checked: !!s.audioCues, onChange: (r) => l("audioCues", r) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Announce the game log", hint: "Screen readers speak danger, bosses and finds", checked: s.announceLog !== !1, onChange: (r) => l("announceLog", r) })
    ] })
  ] });
}, nc = ({ bindings: s, onChange: t }) => {
  const [l, d] = N.useState(null), [a, i] = N.useState("");
  return N.useEffect(() => {
    if (!l) return;
    const r = (c) => {
      if (c.preventDefault(), c.stopPropagation(), c.key === "Escape") {
        d(null);
        return;
      }
      if (Kr(c.key) || /^Digit[1-4]$/.test(c.code)) {
        i(`${bn(c.key)} is already taken (movement, quickslots or pausing); pick another key.`);
        return;
      }
      const x = xt(c.key), m = ut.find((f) => f.id !== l && jn(f.id, s).includes(x)), h = { ...s, [l]: [x] };
      if (m) {
        const f = jn(m.id, s).filter((k) => k !== x);
        h[m.id] = f.length ? f : m.keys.filter((k) => xt(k) !== x), i(`${bn(x)} moved from ${m.label}.`);
      } else
        i("");
      t(h), d(null);
    };
    return window.addEventListener("keydown", r, !0), () => window.removeEventListener("keydown", r, !0);
  }, [l, s, t]), /* @__PURE__ */ e.jsxs("div", { className: "spd-rebind", "data-testid": "key-rebind", children: [
    ut.filter((r) => r.rebindable).map((r) => /* @__PURE__ */ e.jsxs("div", { className: "spd-rebind-row", children: [
      /* @__PURE__ */ e.jsx("span", { children: r.label }),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: `spd-btn ${l === r.id ? "spd-btn-accent" : ""}`,
          "aria-label": `Rebind ${r.label}`,
          onClick: () => d(l === r.id ? null : r.id),
          children: l === r.id ? "Press a key…" : jn(r.id, s).map(bn).join(" / ")
        }
      )
    ] }, r.id)),
    a && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: a }),
    /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => {
      t({}), i("");
    }, children: "Reset keys to defaults" })
  ] });
}, cc = ({
  eng: s,
  state: t,
  hero: l,
  floor: d,
  classDefName: a,
  ready: i,
  modal: r,
  setModal: c,
  setTargetMode: x,
  coopState: m,
  coopLobby: h,
  coopClient: f,
  coopServerUrl: k,
  setCoopServerUrl: $,
  coopConnected: y,
  autoCoopRoomCode: j,
  roomSlotKey: I,
  maxDepth: F,
  testMap: B,
  isDevDebug: O,
  prefs: v,
  setPrefs: R,
  hudLayout: q,
  onHudLayoutChange: S,
  achievements: _,
  history: W,
  journalTab: Y,
  setJournalTab: V,
  abandonAsk: A,
  setAbandonAsk: M,
  asideMark: b,
  markText: z,
  onPutAside: ye,
  onBackToAside: U,
  onConfirmAbandon: le,
  onRestart: Re,
  onStartSetup: ie,
  titleOpen: ue,
  setTitleOpen: de,
  onPlayUiSound: H,
  descent: ve,
  onFinishDescent: X,
  arrival: Be,
  lateRun: Ae,
  backAfter: Me,
  setBackAfter: Fe,
  relicKey: te,
  putOff: Pe,
  setPutOff: ts,
  edgeKey: ze,
  putOffEdge: Ce,
  setPutOffEdge: qe,
  levelUpDismissed: Je,
  setLevelUpDismissed: we,
  stationId: ke,
  onStepPastStation: ls,
  challengeId: Ne,
  sandboxOpen: Te,
  setSandboxOpen: ce,
  replayOpen: pe,
  setReplayOpen: xe,
  replayFrames: Se,
  partyInspectId: _e,
  isMate: Ge,
  testPanel: ds,
  setTestPanel: De,
  testSpec: Xe,
  setTestSpec: o,
  testPlacement: u,
  setTestPlacement: w,
  coopDiag: D,
  showCoopDiagOverlay: L,
  setShowCoopDiagOverlay: ne,
  onRequestCoopSync: T,
  chasmPrompt: K,
  setChasmPrompt: fe,
  showEndModal: be,
  setShowEndModal: is,
  settlement: Oe,
  bestItem: $n,
  onEndless: Vs,
  onEndlessRush: se,
  onCoopEndless: Ue,
  onOpenRoomResults: Ns,
  onToast: In,
  onConnectCoop: Tn,
  onDispatchCoopOrLocal: re,
  onSyncAndSave: ge,
  onForceRefresh: $e,
  onFlushSave: ws,
  onSetSavesOpen: Ze,
  onTileClick: gs,
  sanctuarySlot: Qs
}) => {
  const Cs = d?.inscription;
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    s && r === "inventory" && /* @__PURE__ */ e.jsx(
      So,
      {
        engine: s,
        onOpenSwap: () => c("swap"),
        onClose: () => c("none"),
        onStartThrow: (p) => x({ kind: "throw", itemId: p }),
        onStartZap: (p) => x({ kind: "zap", itemId: p }),
        onCoopCommand: m ? (p) => re(p, () => {
        }) : void 0,
        onRefresh: () => {
          ge(), $e();
        }
      }
    ),
    s && r === "quest" && /* @__PURE__ */ e.jsx(
      md,
      {
        engine: s,
        onCoopCommand: m ? (p) => re(p, () => {
        }) : void 0,
        onClose: () => c("none"),
        onRefresh: () => {
          ge(), $e();
        }
      }
    ),
    l && r === "classSelect" && /* @__PURE__ */ e.jsx(
      xd,
      {
        current: l.heroClass,
        challenges: t && Zt(t.config.seed) ? [] : t?.config.challenges,
        difficulty: t?.config.difficulty,
        ascensionLevel: t?.config.ascensionLevel ?? 0,
        maxDepth: t?.config.maxDepth ?? F,
        origin: t?.config.origin,
        aids: t?.config.aids,
        cloak: {
          id: v.heroTint,
          onPick: (p) => R((E) => {
            const je = { ...E, heroTint: p };
            return Jr(je), je;
          })
        },
        achievements: _,
        onStartDaily: m ? void 0 : (p) => le(() => Re(p, [], Qr(), "normal", 0, 25, !1, !1, {})),
        onStartCode: m ? void 0 : (p, E) => le(() => ie(p, E)),
        onStartWeekly: m ? void 0 : (p) => le(
          () => Re(p, Vr(gt()), gt(), "normal", 0, 25, !1, !1, {})
        ),
        classOnly: !!m,
        onSelect: (p, E, je, J, he, Fs, Dn, Z, js) => {
          m ? re({ type: "switch_class", heroClass: p }, () => {
          }) : le(
            () => Re(p, E, Z, je, J, he, Fs, Dn, js)
          );
        },
        onClose: () => c("none")
      }
    ),
    A && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop spd-confirm-backdrop", "data-testid": "abandon-confirm", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-confirm", role: "alertdialog", "aria-modal": "true", "aria-labelledby": "spd-abandon-title", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsx("h3", { id: "spd-abandon-title", children: "Abandon this run?" }) }),
      /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
        "Your ",
        A.className,
        " on floor ",
        A.depth,
        " (level ",
        A.level,
        ") will be lost if you abandon it.",
        " ",
        b ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          "Another run is already set aside (",
          z(b),
          "), and there is room for one."
        ] }) : "Or set it aside, and come back to it from the main menu."
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-confirm-actions", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", autoFocus: !0, onClick: () => M(null), children: "Keep playing" }),
        !b && !m && !B && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-accent",
            "data-testid": "set-aside",
            onClick: () => {
              const p = A.onOk;
              M(null), ye(p);
            },
            children: "Set it aside"
          }
        ),
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-danger",
            onClick: () => {
              const p = A.onOk;
              M(null), p();
            },
            children: "Abandon run"
          }
        )
      ] })
    ] }) }),
    m && m.status === "playing" && (() => {
      const p = f?.playerId ?? "", E = m.rush?.drafts[p] ?? [], je = m.rush ? m.heroOrder.filter((J) => (m.rush.drafts[J]?.length ?? 0) > 0 && !m.heroes[J]?.dead) : [];
      return !m.rush || E.length === 0 && je.length === 0 ? null : /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-rush-draft", "data-testid": "coop-rush-draft", children: [
        /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsxs("h3", { children: [
          /* @__PURE__ */ e.jsx(C, { name: "sword", size: 20 }),
          " Party Boss Rush: pick your reward (",
          m.rush.stage + 1,
          " of 5)"
        ] }) }),
        E.length > 0 ? /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))" }, children: E.map((J) => {
          const he = Qe[J], Fs = {
            id: `draft-${J}`,
            templateId: J,
            name: he.name,
            category: he.category,
            quantity: 1,
            level: 0,
            identified: !0,
            stackable: he.stackable,
            tier: he.tier
          };
          return /* @__PURE__ */ e.jsxs(
            "button",
            {
              className: "spd-item-tile",
              onClick: () => void re({ type: "rush_pick", templateId: J }, () => {
              }),
              children: [
                /* @__PURE__ */ e.jsx(Le, { item: Fs, displayColor: he.color, size: 30 }),
                /* @__PURE__ */ e.jsxs("strong", { children: [
                  he.name,
                  J === "potion_healing" ? " ×3" : J === "scroll_upgrade" ? " ×2" : ""
                ] }),
                /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: he.description })
              ]
            },
            J
          );
        }) }) : /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
          "Waiting for ",
          je.map((J) => m.heroes[J]?.playerName ?? "a teammate").join(", "),
          " to pick…"
        ] })
      ] }) });
    })(),
    Qs,
    ve && /* @__PURE__ */ e.jsx(Xr, { region: ve.region, depth: ve.depth, onDone: X }),
    Be && !ve && t?.status === "playing" && /* @__PURE__ */ e.jsxs("div", { className: "spd-arrival", role: "status", "data-testid": "arrival-card", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-arrival-kicker", children: [
        "Floor 1 · ",
        Be.region
      ] }),
      /* @__PURE__ */ e.jsx("strong", { className: "spd-arrival-line", children: Zr[Be.regionId] ?? "The dark goes on further than your light." }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-arrival-rule", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx(C, { name: "torch", size: 14 }) }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-arrival-goal", children: "Find the stairs down. Keep the flame fed: oil flasks, and the cold sconces on the walls." })
    ] }),
    i && Ae && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-confirm", role: "alertdialog", "aria-modal": "true", "aria-label": "Your earlier run has loaded", "data-testid": "late-run", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsx("h3", { children: "Your earlier run has loaded" }) }),
      /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
        "It is on floor ",
        Ae.floor,
        ", turn ",
        Ae.turn,
        ". Only one of the two can go on. Nothing has been written over it."
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-confirm-actions", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: Ae.drop, children: "Keep the new run" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", autoFocus: !0, onClick: Ae.use, children: "Go back to it" })
      ] })
    ] }) }),
    i && Me && s && t?.status === "playing" && !ue && r === "none" && /* @__PURE__ */ e.jsx(eo, { engine: s, mark: Me, onClose: () => Fe(null) }),
    s && t?.status === "playing" && r === "none" && te && Pe !== te && /* @__PURE__ */ e.jsx(
      vd,
      {
        offer: t.hero.relicOffer,
        held: t.hero.runRelics ?? [],
        slots: Vt(t.hero),
        onPick: (p, E) => void re(
          { type: "choose_relic", relicId: p, replaceId: E },
          () => s.chooseRelic(p, E)
        ),
        onLater: () => ts(te)
      }
    ),
    s && t?.status === "playing" && r === "none" && (!te || Pe === te) && !t.boonOffer?.length && !ve && t.hero.prepOffer && /* @__PURE__ */ e.jsx(
      yd,
      {
        offer: t.hero.prepOffer,
        onPick: (p) => void re({ type: "choose_prep", choice: p }, () => s.choosePrep(p))
      }
    ),
    s && t?.status === "playing" && r === "none" && (!te || Pe === te) && ze && Ce !== ze && (() => {
      const { itemId: p, options: E } = t.hero.edgeOffer, je = [t.hero.equipment.weapon, t.hero.equipment.armor, ...t.hero.inventory].find(
        (J) => J?.id === p
      );
      return /* @__PURE__ */ e.jsx(
        rl,
        {
          title: "Choose an edge",
          icon: "spark",
          testId: "edge-draft",
          intro: je ? `${s.getDisplayName(je)} can take an edge. It keeps the one you choose for good.` : "Your gear keeps the edge you choose.",
          options: E.flatMap((J) => {
            const he = so.get(J);
            return he ? [{ id: J, name: he.name, icon: he.icon, lines: [he.text] }] : [];
          }),
          verb: (J) => `Take ${J}`,
          onChoose: (J) => void re({ type: "choose_edge", itemId: p, edge: J }, () => s.chooseEdge(p, J)),
          onLater: () => qe(ze)
        }
      );
    })(),
    s && t?.status === "playing" && r === "none" && (t.hero.abyssalCacheOffer?.length ?? 0) > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-rush-draft", role: "dialog", "aria-label": "Abyssal Cache", "data-testid": "abyssal-cache-modal", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsx("h3", { children: "🌀 Abyssal Cache — Contract Fulfilled" }) }),
      /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Choose one Abyssal reward from the Vault below:" }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fill, minmax(175px, 1fr))" }, children: t.hero.abyssalCacheOffer.map((p) => {
        const E = no[p];
        return /* @__PURE__ */ e.jsxs(
          "button",
          {
            className: "spd-item-tile",
            "data-cache-id": E.id,
            onClick: () => {
              re({ type: "choose_cache", cacheId: E.id }, () => s.chooseAbyssalCache(E.id));
            },
            children: [
              /* @__PURE__ */ e.jsxs("strong", { children: [
                E.icon,
                " ",
                E.name
              ] }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: E.desc })
            ]
          },
          E.id
        );
      }) })
    ] }) }),
    s && !m && t?.status === "playing" && (t.rush?.draft.length ?? 0) > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-rush-draft", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "sword", size: 20 }),
        " Boss Rush: pick your reward (",
        (t.rush?.stage ?? 0) + 1,
        t.config.endlessRush ? "" : " of 5",
        ")"
      ] }) }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))" }, children: t.rush.draft.map((p) => {
        const E = Qe[p], je = {
          id: `draft-${p}`,
          templateId: p,
          name: E.name,
          category: E.category,
          quantity: 1,
          level: 0,
          identified: !0,
          stackable: E.stackable,
          tier: E.tier
        };
        return /* @__PURE__ */ e.jsxs(
          "button",
          {
            className: "spd-item-tile",
            onClick: () => {
              s.pickRushDraft(p), ge();
            },
            children: [
              /* @__PURE__ */ e.jsx(Le, { item: je, displayColor: E.color, size: 30 }),
              /* @__PURE__ */ e.jsxs("strong", { children: [
                E.name,
                p === "potion_healing" ? " ×3" : p === "scroll_upgrade" ? " ×2" : ""
              ] }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: E.description })
            ]
          },
          p
        );
      }) })
    ] }) }),
    s && r === "none" && !Je && (l?.pendingLevelUpChoices?.length ?? 0) > 0 && t?.status === "playing" && /* @__PURE__ */ e.jsx(
      fd,
      {
        engine: s,
        onChoose: (p) => {
          m ? re({ type: "spend_talent", talentId: p }, () => {
          }) : (s.chooseLevelUpTalent(p), ge());
        },
        onDismiss: () => we(!0)
      }
    ),
    s && r === "alchemy" && /* @__PURE__ */ e.jsx(
      od,
      {
        engine: s,
        onCoopCommand: m ? (p) => re(p, () => {
        }) : void 0,
        onClose: () => c("none"),
        onRefresh: () => {
          ge(), $e();
        }
      }
    ),
    s && r === "shop" && /* @__PURE__ */ e.jsx(
      id,
      {
        engine: s,
        onCoopCommand: m ? (p) => re(p, () => {
        }) : void 0,
        onClose: () => c("none"),
        onRefresh: () => {
          ge(), $e();
        }
      }
    ),
    s && r === "station" && ke && /* @__PURE__ */ e.jsx(
      cd,
      {
        offer: s.getStationOffer(ke),
        onUse: () => void re(
          { type: "use_station", stationId: ke },
          () => s.getFloor().campfires?.some((p) => p.id === ke) ? s.tradeAtCampfire(ke) : s.activateStation(ke)
        ),
        onPast: () => ls(ke),
        onClose: () => c("none")
      }
    ),
    s && r === "challenge" && Ne && /* @__PURE__ */ e.jsx(
      hd,
      {
        engine: s,
        challengeId: Ne,
        onClose: () => c("none"),
        onRefresh: () => {
          ge(), $e();
        }
      }
    ),
    s && r === "meeting" && (() => {
      const p = s.getAdjacentMeeting();
      return p ? /* @__PURE__ */ e.jsx(
        Ro,
        {
          engine: s,
          meeting: p,
          onClose: () => c("none"),
          onAnswer: (E) => {
            re({ type: "meeting", choice: E }, () => s.answerMeeting(E)), c("none"), m || (ge(), $e());
          }
        }
      ) : null;
    })(),
    s && r === "shrine" && (() => {
      const p = s.getAdjacentShrine();
      return p ? /* @__PURE__ */ e.jsx(
        dd,
        {
          engine: s,
          shrine: p,
          onCoopAccept: m ? (E, je) => void re({ type: "use_shrine", shrineId: E, grand: je }, () => {
          }) : void 0,
          onClose: () => c("none"),
          onRefresh: () => {
            ge(), $e();
          }
        }
      ) : null;
    })(),
    s && r === "hero" && /* @__PURE__ */ e.jsx(
      pd,
      {
        engine: s,
        onCoopCommand: m ? (p) => re(p, () => {
        }) : void 0,
        onClose: () => c("none"),
        onRefresh: () => {
          ge(), $e();
        }
      }
    ),
    d && Cs?.read && r === "inscription" && /* @__PURE__ */ e.jsx(
      co,
      {
        floor: d,
        mark: Cs,
        onClose: () => c("none"),
        onCodex: () => c("inscriptionCodex")
      }
    ),
    s && (r === "journal" || r === "inscriptionCodex") && /* @__PURE__ */ e.jsx(
      gd,
      {
        engine: s,
        openInscriptions: r === "inscriptionCodex",
        openTab: Y,
        history: W,
        achievements: _,
        onClose: () => {
          V(void 0), c("none");
        },
        onReplaySeed: m ? void 0 : (p) => le(() => {
          c("none"), ie(p, l?.heroClass);
        })
      }
    ),
    r === "settings" && /* @__PURE__ */ e.jsx(
      Qd,
      {
        prefs: v,
        onChange: R,
        onClose: () => c("none"),
        hudLayout: q,
        onHudLayoutChange: S,
        progress: m || B ? void 0 : {
          slotKey: I,
          beforeExport: ws,
          beforeImport: () => {
            Ze(!1);
          },
          onImported: () => window.location.reload(),
          onRefused: () => {
            Ze(!0);
          }
        }
      }
    ),
    r === "shortcuts" && /* @__PURE__ */ e.jsx(jd, { bindings: v.keyBindings, onClose: () => c("none") }),
    r === "look" && t && s && /* @__PURE__ */ e.jsx(
      ao,
      {
        state: t,
        look: s,
        onClose: () => c("none"),
        onWalk: (p, E) => {
          c("none"), gs(p, E);
        }
      }
    ),
    r === "report" && t && /* @__PURE__ */ e.jsx(to, { state: t, build: ha, onClose: () => c("pause") }),
    r === "rules" && /* @__PURE__ */ e.jsx(
      kd,
      {
        discoveredEnemies: t?.discoveredEnemies ?? [],
        chronicle: t?.chronicle,
        onClose: () => c("pause")
      }
    ),
    r === "pause" && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: () => c("none"), "data-testid": "pause-menu", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-pause", onClick: (p) => p.stopPropagation(), children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsx("h3", { children: "Paused" }) }),
      t && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line spd-pause-sub", children: [
        a,
        " · Level ",
        t.hero.level,
        " · Floor ",
        Ys(t),
        Xt(v) ? `/${t.config.maxDepth}` : "",
        " · Turn ",
        t.turn,
        m ? " · Co-op keeps going while you are here" : ""
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-pause-list", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", autoFocus: !0, onClick: () => c("none"), children: "Resume" }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => c("settings"), children: [
          /* @__PURE__ */ e.jsx(C, { name: "settings" }),
          " Settings"
        ] }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => c("shortcuts"), children: "Controls & shortcuts" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => c("rules"), children: "Rules & bestiary codex" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => c("look"), children: "Look around" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => c("report"), children: "Report a problem" }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => c("journal"), children: [
          /* @__PURE__ */ e.jsx(C, { name: "journal" }),
          " Journal & bestiary"
        ] }),
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            onClick: () => {
              c("none"), ce(!0);
            },
            children: "Training courtyard"
          }
        ),
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            onClick: () => {
              c("none"), xe(!0);
            },
            children: "Watch or export replay"
          }
        ),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => c("classSelect"), children: m ? "Switch class" : "New run…" }),
        !m && !B && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            "data-testid": "to-title",
            onClick: () => {
              ws(), de(!0), c("none");
            },
            children: "Main menu"
          }
        ),
        !m && t?.status === "playing" && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-danger",
            onClick: () => le(() => {
              c("none"), Re();
            }),
            children: "Abandon run"
          }
        )
      ] }),
      t && !m && yn(t.config) && /* @__PURE__ */ e.jsx(Pd, { setup: vn(t.config) }),
      /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Your run is saved as you play. Esc resumes." })
    ] }) }),
    Te && /* @__PURE__ */ e.jsx(_d, { heroClass: t?.hero.heroClass ?? "warrior", onClose: () => ce(!1) }),
    pe && t && /* @__PURE__ */ e.jsx(Od, { bundle: lo(t, Se), onClose: () => xe(!1) }),
    r === "coop" && f && /* @__PURE__ */ e.jsx(
      Do,
      {
        client: f,
        serverUrl: k,
        onServerUrlChange: $,
        connected: y,
        lobby: h,
        defaultRoomCode: j ?? (I.startsWith("room_") ? I.split("_")[1] : void 0),
        onConnect: Tn,
        onClose: () => c("none")
      }
    ),
    r === "trade" && m && f && l && s && /* @__PURE__ */ e.jsx(
      Eo,
      {
        initialTargetId: _e ?? void 0,
        allies: m.heroOrder.filter((p) => p !== f.playerId && Ge(m, f.playerId, p)).map((p) => m.heroes[p]).filter((p) => p && !p.dead && Math.max(Math.abs(p.x - l.x), Math.abs(p.y - l.y)) <= 2),
        items: l.inventory,
        getDisplayName: (p) => s.getDisplayName(p),
        getDisplayColor: (p) => s.getItemDisplayColor(p),
        me: l,
        onHand: (p, E) => {
          const je = !p.isBot && [0, 1, 2, 3].every((J) => p.quickslots[J] && p.inventory.some((he) => he.id === p.quickslots[J]));
          return re(
            je ? { type: "party_ask", kind: "hand", targetHeroId: p.id, itemId: E } : { type: "give_item", targetHeroId: p.id, itemId: E, quick: !0 },
            () => {
            }
          );
        },
        onGive: (p, E, je) => re({ type: "give_item", targetHeroId: p, itemId: E, quantity: je }, () => {
        }),
        onClose: () => c("none")
      }
    ),
    s && O && ds && !m && /* @__PURE__ */ e.jsx(
      mo,
      {
        engine: s,
        spec: Xe,
        onSpec: o,
        placement: u,
        onPlacement: w,
        onRefresh: () => {
          ge(), $e();
        },
        onClose: () => {
          De(!1), w(null);
        }
      }
    ),
    s && r === "debug" && O && /* @__PURE__ */ e.jsx(
      bd,
      {
        engine: s,
        onConclude: m ? void 0 : () => {
          c("none"), ge(), $e();
        },
        onOpenTestMap: m ? void 0 : () => {
          s.debugLoadTestMap(s.state.currentDepth), De(!0), c("none"), ge(), $e();
        },
        coopState: m,
        coopDiag: D,
        showCoopDiagOverlay: L,
        onToggleCoopDiagOverlay: () => ne((p) => !p),
        onRequestCoopSync: () => {
          T();
        },
        onClose: () => c("none"),
        onRefresh: () => {
          ge(), $e();
        }
      }
    ),
    O && L && m && /* @__PURE__ */ e.jsxs(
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
              m.roomCode
            ] }),
            /* @__PURE__ */ e.jsx(
              "button",
              {
                className: "spd-btn",
                "aria-label": "Close diagnostics",
                style: { padding: "1px 5px", pointerEvents: "auto" },
                onClick: () => ne(!1),
                children: /* @__PURE__ */ e.jsx(C, { name: "close", size: 12 })
              }
            )
          ] }),
          /* @__PURE__ */ e.jsxs("div", { children: [
            "mode=",
            m.turnMode,
            " T",
            m.turnId,
            " rev=",
            m.stateRevision ?? 0,
            " F",
            m.currentDepth,
            " t=",
            m.time.toFixed(1)
          ] }),
          /* @__PURE__ */ e.jsxs("div", { children: [
            "pkts=",
            D.packetsReceived,
            " eligible=[",
            (m.eligibleHeroIds ?? []).join(","),
            "]"
          ] }),
          m.heroOrder.map((p) => {
            const E = m.heroes[p];
            return E ? /* @__PURE__ */ e.jsxs("div", { style: { color: E.isBot ? "var(--frost-hi)" : "#f8fafc", marginTop: 2 }, children: [
              E.playerName.slice(0, 12),
              " @(",
              E.x,
              ",",
              E.y,
              ") ",
              E.hp,
              "/",
              E.maxHp,
              E.botState ? ` [${E.botState.mode}:${E.botState.objective?.kind ?? "none"} s=${E.botState.stuckCount} rej=${E.botState.rejects ?? 0} pf=${E.botState.pathFails ?? 0}${E.personality ? ` ${E.personality}` : ""}${E.botState.orderId ? " ord" : ""}]` : "",
              E.botState?.lastDecisionReason ? /* @__PURE__ */ e.jsx("div", { style: { opacity: 0.7, paddingLeft: 8 }, children: E.botState.lastDecisionReason.slice(0, 70) }) : null,
              m.intents[p] ? ` ->${m.intents[p].label}` : ""
            ] }, p) : null;
          })
        ]
      }
    ),
    s && K && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: () => fe(!1), children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end", onClick: (p) => p.stopPropagation(), children: [
      /* @__PURE__ */ e.jsxs("h3", { style: { margin: 0, color: "var(--blood-hi)" }, children: [
        /* @__PURE__ */ e.jsx(C, { name: "warning", size: 20 }),
        " Jump into the Chasm?"
      ] }),
      /* @__PURE__ */ e.jsxs("p", { style: { margin: 0, fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: [
        "You are not levitating! Jumping drops you to Floor ",
        Ys(s.state) + 1,
        " for ~35% max HP fall damage and bleeding."
      ] }),
      /* @__PURE__ */ e.jsx("p", { style: { margin: 0, fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: s.previewFall() }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", children: [
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-danger",
            onClick: () => {
              fe(!1), s.fallIntoChasm(), ge();
            },
            children: "Jump Down"
          }
        ),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => fe(!1), children: "Cancel" })
      ] })
    ] }) }),
    s && t && !m && t.status === "playing" && t.hasAmulet && !t.ascending && r === "none" && /* @__PURE__ */ e.jsx(
      Nd,
      {
        offer: s.crownOffer(),
        onChoose: (p) => {
          p === "climb" ? s.beginAmuletAscent() : s.claimAmuletVictory(p), ge();
        }
      }
    ),
    t && s && t.status === "dead" && !be && !m?.match && !v.reduceMotion && v.animMode !== "instant" && /* @__PURE__ */ e.jsx(Cd, { state: t, onDone: () => is(!0) }),
    t && s && t.status === "victory" && t.ending && !be && !m?.match && /* @__PURE__ */ e.jsx(
      $d,
      {
        state: t,
        still: v.reduceMotion || v.animMode === "instant",
        onDone: () => is(!0)
      }
    ),
    t && s && t.status !== "playing" && be && r === "none" && !m?.match && /* @__PURE__ */ e.jsx(
      Ed,
      {
        state: t,
        eng: s,
        settlement: Oe,
        bestItem: $n,
        prefs: v,
        coopState: m,
        coopServerUrl: k,
        aside: b ? { what: z(b), onBack: () => void U() } : void 0,
        onEndless: Vs,
        onEndlessRush: se,
        onCoopEndless: Ue,
        onAgain: () => Re(t.hero.heroClass),
        onReplay: () => yn(t.config) ? ie(vn(t.config)) : Re(t.hero.heroClass, t.config.challenges, t.config.seed),
        onPractice: (p) => Re(t.hero.heroClass, [], void 0, t.config.difficulty, 0, 25, !1, !1, {
          practice: p
        }),
        onNewRun: () => c("classSelect"),
        onJournal: () => c("journal"),
        onOpenRoomResults: Ns ? () => {
          is(!1), Ns();
        } : void 0,
        onToast: In
      }
    )
  ] });
};
export {
  cc as PromptHost
};
