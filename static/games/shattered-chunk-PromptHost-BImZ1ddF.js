import { r as N, j as e, R as Ee } from "./shattered-chunk-react-XGxoARbO.js";
import { u as Ws, U as C, i as Ie, o as tn, t as ss, r as Ve, s as Jn, a as ms, p as ln, R as os, g as Es, b as Oa, h as gs, c as yl, d as vl, w as kl, f as Nl, e as hs, l as Rt, j as wl, k as zn, m as yn, A as La, n as ns, q as qs, v as Ma, x as As, y as Cl, S as Bt, z as Hn, I as Re, B as At, C as Sl, L as $l, D as Il, E as Tl, F as Dl, V as Xn, G as rn, H as Zn, J as El, K as za, M as Ft, N as Fs, O as Rl, P as Bl, Q as Pt, T as Ha, W as Al, X as Fl, Y as _t, Z as Wn, _ as Pl, $ as _l, a0 as Ol, a1 as Ll, a2 as Wa, a3 as on, a4 as Ot, a5 as Gs, a6 as Us, a7 as Lt, a8 as Mt, a9 as Ml, aa as zl, ab as wn, ac as oa, ad as ks, ae as Cn, af as Z, ag as Ys, ah as Hl, ai as ea, aj as qe, ak as ts, al as sa, am as Wl, an as ql, ao as Gl, ap as Ul, aq as Yl, ar as Kl, as as Vl, at as Ql, au as zt, av as Ps, aw as qa, ax as Jl, ay as Xl, az as vs, aA as Ga, aB as Zl, aC as ei, aD as Ua, aE as Ya, aF as si, aG as Ks, aH as ni, aI as ai, aJ as ti, aK as li, aL as ii, aM as qn, aN as ri, aO as oi, aP as Ka, aQ as Ht, aR as Qs, aS as di, aT as ci, aU as Wt, aV as hi, aW as pi, aX as fs, aY as mi, aZ as da, a_ as ui, a$ as xi, b0 as Qe, b1 as ca, b2 as na, b3 as gi, b4 as qt, b5 as aa, b6 as ji, b7 as Va, b8 as Qa, b9 as bi, ba as fi, bb as yi, bc as vi, bd as ki, be as Ja, bf as Ni, bg as Xa, bh as Za, bi as dn, bj as wi, bk as Ci, bl as et, bm as Si, bn as st, bo as nt, bp as $i, bq as Ii, br as at, bs as Ti, bt as Di, bu as Ei, bv as cn, bw as Gn, bx as Ri, by as Bi, bz as Ai, bA as Fi, bB as tt, bC as lt, bD as Pi, bE as _i, bF as Gt, bG as Oi, bH as Li, bI as Mi, bJ as zi, bK as ha, bL as Hi, bM as pa, bN as Ut, bO as Yt, bP as Wi, bQ as qi, bR as Gi, bS as ta, bT as us, bU as gn, bV as Ui, bW as Yi, bX as Ki, bY as Vi, bZ as it, b_ as Qi, b$ as Ji, c0 as Xi, c1 as Zi, c2 as rt, c3 as er, c4 as Kt, c5 as sr, c6 as Un, c7 as Vt, c8 as Rs, c9 as nr, ca as ar, cb as tr, cc as lr, cd as ir, ce as Yn, cf as rr, cg as or, ch as dr, ci as cr, cj as hn, ck as ot, cl as pn, cm as dt, cn as hr, co as pr, cp as mr, cq as ur, cr as xr, cs as ct, ct as ht, cu as gr, cv as jr, cw as br, cx as fr, cy as Qt, cz as yr, cA as Jt, cB as Vs, cC as vr, cD as kr, cE as Nr, cF as wr, cG as Xt, cH as Cr, cI as Sr, cJ as $r, cK as Zt, cL as Ir, cM as Tr, cN as Dr, cO as Er, cP as pt, cQ as Rr, cR as Br, cS as Ar, cT as Fr, cU as el, cV as jn, cW as mt, cX as Pr, cY as _r, cZ as ut, c_ as sl, c$ as Or, d0 as Lr, d1 as Mr, d2 as ma, d3 as ze, d4 as ys, d5 as se, d6 as xs, d7 as zr, d8 as Hr, d9 as Hs, da as Wr, db as qr, dc as bn, dd as fn, de as Gr, df as Ur, dg as Yr, dh as xt, di as Kr, dj as gt, dk as Vr, dl as jt, dm as Qr, dn as Jr, dp as Xr, dq as Zr, dr as eo, ds as so, dt as no, du as ao, dv as to, dw as lo } from "./shattered-chunk-gameNightEntry-Ctw38Inw.js";
import { Sigil as io, InscriptionText as ro, WorldJournal as oo, InscriptionReader as co } from "./shattered-chunk-WorldUi-EijqW8pK.js";
import { e as ho } from "./shattered-chunk-expeditionSummary-B8j2nNWp.js";
import { CoopExpeditionSummary as po } from "./shattered-chunk-PartyCommand-Dkx0ZxLv.js";
import { s as bt } from "./shattered-chunk-graphicsQuality-D0qfmKq3.js";
import { TestMapPanel as mo } from "./shattered-chunk-TestMapPanel-DUGOoI9K.js";
function nl(s, t) {
  return Ws(s, t);
}
const ft = (s) => `${s} ${s === 1 ? "item" : "items"}`, uo = ({ items: s, hidden: t, salvage: l, mats: d, sell: a, resale: o, allShown: c, nameOf: i, onToggleShown: u, onSalvage: m, onSell: h, onMark: b, onDone: k }) => {
  const $ = s.map((W) => W.id).join(), [y, j] = N.useState(null), T = y?.picks === $ ? y.how : null, B = T === "sell" ? a : T === "salvage" ? l : null, A = (W, Y) => (W === "sell" ? h : m)(Y.ids), O = (W, Y) => Y.doubts.length ? j({ how: W, picks: $ }) : A(W, Y), v = s.length === 0, R = !v && s.every((W) => W.locked), G = s.filter((W) => !W.locked), S = G.length > 0 && G.every((W) => W.junk), _ = a ? Math.min(a.kept, l.kept) : l.kept;
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-picks has-ask", role: "region", "aria-label": "Picked items", "data-testid": "picks-bar", children: [
    B && T && /* @__PURE__ */ e.jsxs("div", { className: "tw-ask-pop", role: "group", "aria-label": `${T === "sell" ? "Sell" : "Salvage"} these?`, "data-testid": "picks-ask", children: [
      /* @__PURE__ */ e.jsxs("b", { children: [
        T === "sell" ? "Sell" : "Salvage",
        " ",
        ft(B.ids.length),
        "?"
      ] }),
      /* @__PURE__ */ e.jsxs("ul", { className: "spd-picks-doubts", children: [
        B.doubts.slice(0, 5).map(({ item: W, why: Y }) => /* @__PURE__ */ e.jsxs("li", { children: [
          /* @__PURE__ */ e.jsx("b", { children: i(W) }),
          ": ",
          Y
        ] }, W.id)),
        B.doubts.length > 5 && /* @__PURE__ */ e.jsxs("li", { children: [
          "and ",
          B.doubts.length - 5,
          " more like these"
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "tw-ask-acts", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => j(null), children: "Keep them" }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-ghost-danger", onClick: () => A(T, B), children: [
          T === "sell" ? "Sell" : "Salvage",
          " (+",
          B.gold,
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
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: u, children: c ? "Pick none" : "Pick all" }),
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
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: v, "aria-pressed": R, onClick: () => b("locked", !R), children: [
        /* @__PURE__ */ e.jsx(C, { name: "lock", size: 14 }),
        " ",
        R ? "Unprotect" : "Protect"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: !G.length, "aria-pressed": S, onClick: () => b("junk", !S), children: [
        /* @__PURE__ */ e.jsx(C, { name: "trash", size: 14 }),
        " ",
        S ? "Not junk" : "Junk"
      ] })
    ] }),
    (_ > 0 || l.ids.length > 0 && !a) && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
      l.ids.length > 0 && !a && `Salvage gives ${l.gold}g${d}. A merchant would pay ${o}g.`,
      _ > 0 && ` ${ft(_)} can't go: protected or bound to you.`
    ] })
  ] });
};
function xo(s, t, l, d, a = !1) {
  const o = (m) => ({ x: (m.left + m.right) / 2, y: (m.top + m.bottom) / 2 }), c = o(s[t]);
  let i = -1, u = 1 / 0;
  return s.forEach((m, h) => {
    if (h === t) return;
    const b = o(m), k = (b.x - c.x) * l + (b.y - c.y) * d, $ = Math.abs((b.x - c.x) * d) + Math.abs((b.y - c.y) * l);
    if (k <= 1 || l !== 0 && !a && $ > (s[t].bottom - s[t].top) / 2) return;
    const y = k + $ * 2;
    y < u && (u = y, i = h);
  }), i;
}
const go = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] };
function jo(s, t, l, d) {
  const a = s[t], o = a.closest("section"), c = (m, h = !1) => {
    const b = [a, ...m.filter(($) => $ !== a)], k = xo(b.map(($) => $.getBoundingClientRect()), 0, l, d, h);
    return k < 0 ? null : b[k];
  }, i = c(s.filter((m) => m.closest("section") === o));
  if (i) return i;
  const u = o?.getBoundingClientRect();
  return c(s.filter((m) => {
    const h = m.closest("section")?.getBoundingClientRect();
    return !u || !h || m.closest("section") === o ? !1 : l > 0 ? h.left >= u.right - 1 : l < 0 ? h.right <= u.left + 1 : d > 0 ? h.top >= u.bottom - 1 : h.bottom <= u.top + 1;
  }), !0) ?? a;
}
function bo(s, t, l) {
  const d = go[t.toLowerCase()];
  if (!d) return null;
  const a = [...s.querySelectorAll("[data-bag-id]:not(:disabled)")].filter((i) => i.getClientRects().length);
  if (!a.length) return null;
  let o = a.indexOf(document.activeElement);
  o < 0 && (o = a.findIndex((i) => i.dataset.bagId === l));
  const c = o < 0 ? a[0] : jo(a, o, d[0], d[1]);
  return c.focus(), c.scrollIntoView({ block: "nearest" }), c.dataset.bagId ?? null;
}
const yt = {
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
function vt(s, t) {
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
const fo = yn, Bs = (s) => nl(s) * Math.max(1, s.quantity);
function kt(s, t) {
  return s.category !== "key" ? "" : typeof s.keyDepth != "number" ? "Opens a lock on any floor." : s.keyDepth === t ? `For Floor ${s.keyDepth}: this floor.` : s.keyDepth < t ? `For Floor ${s.keyDepth}, behind you: it opens nothing here.` : `For Floor ${s.keyDepth}, further down.`;
}
const yo = (s) => !!s.questId && s.category !== "key", ps = (s) => !s.questId && s.category !== "key", vo = [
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
    let a = !0, o;
    return import("./shattered-chunk-itemThumbnails-FHtNcj4E.js").then((c) => {
      a && (o = c.requestHeroPreview(s, l));
    }).catch(() => {
    }), () => {
      a = !1, o?.();
    };
  }, [s, d]), /* @__PURE__ */ e.jsx("span", { className: "spd-hero-figure", "aria-hidden": "true", children: t && /* @__PURE__ */ e.jsx("img", { src: t, alt: "", draggable: !1 }) });
};
function la(...s) {
  let t = 0, l = 0;
  for (const d of s) {
    const a = Ot(d);
    t += a.scrap, l += a.arcaneDust;
  }
  return `${t ? `, ${t} scrap` : ""}${l ? `, ${l} dust` : ""}`;
}
const Co = ({ item: s, hero: t, merchant: l, coop: d }) => {
  const a = d ? { scrap: 0, arcaneDust: 0 } : Ot(s), o = (t.salvageMaterials?.scrap ?? 0) + a.scrap, c = (t.salvageMaterials?.arcaneDust ?? 0) + a.arcaneDust;
  return /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", "data-testid": "salvage-compare", children: [
    "Salvage: ",
    As(s),
    "g",
    d ? "" : la(s),
    ". ",
    Fs(s) ? "No merchant will take it." : `Sold to a merchant: ${Ws(s, l) * Math.max(1, s.quantity)}g.`,
    a.scrap > 0 && ` Scrap would stand at ${o}/${Gs} toward +1 on a weapon or armor${o >= Gs ? ": enough" : ""}.`,
    a.arcaneDust > 0 && ` Dust at ${c}/${Us} toward new affixes${c >= Us ? ": enough" : ""}.`
  ] });
}, So = ({
  engine: s,
  onClose: t,
  onStartThrow: l,
  onStartZap: d,
  onCoopCommand: a,
  onRefresh: o,
  onOpenSwap: c
}) => {
  const i = s.state.hero, u = (Ie.selectedId && tn(i, Ie.selectedId) ? Ie.selectedId : null) ?? i.inventory.find(ss)?.id ?? i.equipment.weapon?.id ?? i.inventory[0]?.id ?? null, [m, h] = N.useState(u), [b, k] = N.useState(Ie.category), [$, y] = N.useState(Ie.quick), [j, T] = N.useState(Ie.rarity), [B, A] = N.useState(Ie.sort), [O, v] = N.useState(Ie.view), [R, G] = N.useState(Ie.search), [S, _] = N.useState(Ie.equipOpen), [W, Y] = N.useState(!1), [V, F] = N.useState(!1), [M, f] = N.useState(!1), [z, ye] = N.useState(Ie.tab), [U, ie] = N.useState(null), [Be, re] = N.useState(null), [xe, de] = N.useState(null), [H, ve] = N.useState(null), J = (n) => {
    h(n), ie(null), Ve({ selectedId: n });
  }, Ae = (n) => {
    ye(n), Ve({ tab: n });
    const g = m ? tn(i, m) : void 0, P = (le) => ss(le) === (n === "gear"), q = g && (P(g) || n === "gear" && Wn(i, g.id)) ? void 0 : i.inventory.find(P);
    q && !xe && J(q.id);
  }, Fe = (n) => {
    k(n), Ve({ category: n });
  }, He = (n) => {
    y(n), Ve({ quick: n });
  }, Pe = (n) => {
    T(n), Ve({ rarity: n });
  }, te = (n) => {
    A(n), Ve({ sort: n });
  }, _e = (n) => {
    v(n), Ve({ view: n });
  }, ls = (n) => {
    G(n), Ve({ search: n });
  }, We = (n) => {
    _(n), Ve({ equipOpen: n });
  }, Ce = Ee.useRef(null), Ge = Ee.useRef(null);
  Ee.useLayoutEffect(() => {
    Ce.current && (Ce.current.scrollTop = Ie.scrollTop), Ge.current && (Ge.current.scrollTop = Ie.scrollTop);
  }, []);
  const [Je] = N.useState(() => {
    const n = i.acquireSeq ?? 0;
    return Ie.seenSeq === null || Ie.seenSeq > n ? n : Ie.seenSeq;
  });
  N.useEffect(() => () => Ve({ seenSeq: i.acquireSeq ?? 0 }), [i]);
  const we = (n) => (n.acquired ?? 0) > Je, ke = (n) => Ve({ scrollTop: n.currentTarget.scrollTop }), is = s.isInShop(), Ne = (n) => s.isItemIdentified(n), Te = s.packCapacity(), ce = Jn(i.inventory), pe = ce > Te, ge = (n, g) => {
    a ? a(n) : g(), o();
  }, Se = /* @__PURE__ */ new Map();
  for (const n of i.inventory) Se.set(n.id, s.evaluateItem(n));
  const Oe = (n) => Se.get(n.id)?.verdict ?? "none", Ue = (n) => !!n.junk || Oe(n) === "junk", ds = (n) => !!(n.enchant || n.glyph || n.edges?.length || n.affixes?.some((g) => Lt.get(g)?.tier !== "minor")), De = (n) => n.category === "weapon" || n.category === "armor" ? i.strength >= Es(n) && !(n.cursed && n.cursedKnown) : n.maxCharges && n.templateId !== "spirit_bow" ? (n.charges ?? 0) > 0 : n.category !== "key" && n.category !== "misc", Xe = (n, g) => g === "none" || g === "new" && we(n) || g === "upgrades" && (Oe(n) === "upgrade" || Oe(n) === "potential") || g === "junk" && Ue(n) || g === "enchanted" && ds(n) || g === "works" && Pt(i, n, Ne).length > 0 || g === "usable" && De(n), r = { all: 0, weapons: 0, armor: 0, trinkets: 0 }, x = { none: 0, new: 0, upgrades: 0, works: 0, junk: 0, enchanted: 0, usable: 0 };
  for (const n of i.inventory) {
    if (ss(n))
      for (const g of ["all", "weapons", "armor", "trinkets"]) vt(n, g) && r[g]++;
    if (ps(n))
      for (const g of ["new", "upgrades", "works", "junk", "enchanted", "usable"]) Xe(n, g) && x[g]++;
  }
  const w = R.trim().toLocaleLowerCase(), D = (n) => !w || `${s.getDisplayName(n)} ${Ha(n)} ${ms(n) ?? ""} ${Ne(n) ? Al(n) : ""}`.toLocaleLowerCase().includes(w), L = i.inventory.filter((n) => ss(n) ? H ? !0 : !vt(n, b) || !Xe(n, $) || j !== "any" && ms(n) !== j ? !1 : D(n) : !1), ne = i.inventory.filter((n) => !ss(n)), I = s.state.currentDepth, K = vo.map((n) => ({
    ...n,
    items: ne.filter((g) => ko(g) === n.id && (H || D(g) && ($ === "none" || ps(g) && Xe(g, $)))).sort((g, P) => +(P.keyDepth === I) - +(g.keyDepth === I) || (P.keyDepth ?? 0) - (g.keyDepth ?? 0) || +!!P.favorite - +!!g.favorite || s.getDisplayName(g).localeCompare(s.getDisplayName(P)))
  })).filter((n) => n.items.length > 0), fe = [...L].sort((n, g) => {
    const P = B === "category" ? ln(n) - ln(g) : 0;
    if (P) return P;
    const q = +!!g.favorite - +!!n.favorite;
    if (q) return q;
    const le = s.getDisplayName(n).localeCompare(s.getDisplayName(g)), Me = (yt[n.category] ?? 99) - (yt[g.category] ?? 99), ue = (ms(g) ? os[ms(g)].rank : -1) - (ms(n) ? os[ms(n)].rank : -1);
    switch (B) {
      case "name":
        return le;
      case "value":
        return Bs(g) - Bs(n) || le;
      case "rarity":
        return ue || Me || le;
      case "useful":
        return Oa(Se.get(g.id)) - Oa(Se.get(n.id)) || ue || le;
      case "strength":
        return (Es(n) || 99) - (Es(g) || 99) || Me || le;
      case "newest":
        return (g.acquired ?? 0) - (n.acquired ?? 0);
      default:
        return Me || ue || le;
    }
  }), be = [], rs = /* @__PURE__ */ new Map();
  for (const n of fe) {
    if (n.stackable || !gs(n) || H) {
      be.push({ item: n, count: 1, ids: [n.id] });
      continue;
    }
    const g = `${yl(n)}|${n.locked ? "L" : ""}${n.favorite ? "F" : ""}${n.junk ? "J" : ""}`, P = rs.get(g);
    if (P)
      P.count++, P.ids.push(n.id);
    else {
      const q = { item: n, count: 1, ids: [n.id] };
      rs.set(g, q), be.push(q);
    }
  }
  const Le = [...be, ...K.flatMap((n) => n.items.map((g) => ({ item: g, count: 1, ids: [g.id] })))], In = !H && B === "category" && b === "all", Js = (n) => {
    const g = ln(be[n].item);
    return In && (n === 0 || ln(be[n - 1].item) !== g) ? _l[g].label : null;
  }, ee = xe !== null && !H, Ye = xe ? i.inventory.filter((n) => xe.has(n.id)) : [], ws = (z === "supplies" ? Le.slice(be.length).filter((n) => ps(n.item)) : be).flatMap((n) => n.ids), Tn = new Set(Le.flatMap((n) => n.ids)), Dn = ws.length > 0 && ws.every((n) => xe?.has(n)), oe = (n) => n.every((g) => xe?.has(g)), je = (n) => {
    const g = new Set(xe ?? []), P = n.every((q) => g.has(q));
    for (const q of n) P ? g.delete(q) : (!tn(i, q) || ps(tn(i, q))) && g.add(q);
    de(g);
  }, $e = () => {
    ls(""), Fe("all"), He("none"), Pe("any");
  }, Cs = () => {
    de(null), $ === "junk" && He("none");
  }, Ze = !!R || b !== "all" || $ !== "none" || j !== "any", js = vl(i, s.evalCtx), Xs = () => {
    $e(), y("junk"), de(new Set(js)), Y(!1);
  }, Ss = kl(i), p = Ss.find((n) => n?.id === m) ?? i.inventory.find((n) => n.id === m) ?? (H ? void 0 : Le[0]?.item ?? Ss[0]), E = !!(p && Ss.some((n) => n?.id === p.id)), me = p ? Le.find((n) => n.ids.includes(p.id)) : void 0, Q = p && !E ? Se.get(p.id) ?? s.evaluateItem(p) : void 0, he = s.groundItemsHere(), [_s, En] = N.useState(null), X = he.find((n) => n.id === _s) ?? he[0], es = Nl(i, he), $s = !!(X && es.some((n) => n.id === X.id)), Os = i.inventory.filter((n) => ss(n) && Ue(n) && !n.locked && !n.favorite && !hs(n)).sort((n, g) => Bs(n) - Bs(g))[0], Ls = !!(X && ss(X)), Rn = Ls && !Os ? Rt(i, s.evalCtx) : null, Bn = Ee.useRef(null), Zs = Ee.useRef(null), xa = Ee.useRef(null), An = Ee.useRef(!1), Ms = !!(W && p && !H), Fn = () => {
    Zs.current = document.activeElement instanceof HTMLElement ? document.activeElement : null, Y(!0);
  }, ga = (n) => {
    J(n), Fn();
  };
  Ee.useLayoutEffect(() => {
    if (Ms) {
      const n = Bn.current;
      n?.getClientRects().length && (An.current = !0, n.focus({ preventScroll: !0 }));
    } else if (Zs.current) {
      const n = Zs.current;
      Zs.current = null, An.current && (An.current = !1, (n.getClientRects().length ? n : xa.current)?.focus({ preventScroll: !0 }));
    }
  }, [Ms]);
  const ja = () => {
    Y(!1);
  }, ba = (n) => {
    const g = Le.findIndex((q) => q.ids.includes(n)), P = Le[g]?.ids.find((q) => q !== n);
    J(P ?? (Le[g + 1] ?? Le[g - 1])?.item.id ?? null), Y(!1);
  }, fa = (n, g, P) => {
    ee || n.ctrlKey || n.metaKey ? (J(g), je(P)) : ga(g);
  }, ya = (n, g, P) => {
    n.preventDefault(), !H && (J(g), je(P));
  }, Pn = (n) => H ? n.id === H.scrollId ? !1 : H.kind === "upgrade" ? n.category === "weapon" || n.category === "armor" || n.category === "ring" || n.category === "wand" : H.kind === "rune" ? Pl(n) === null : !s.isItemIdentified(n) : !0, va = (n) => {
    const g = Wn(i, n.id);
    if (g) {
      if (a) {
        a({ type: "unequip_slot", slot: g });
        return;
      }
      s.unequipSlot(g), J(n.id), o();
    }
  }, ml = (n) => {
    if (Mt.includes(n.templateId)) {
      ve({ scrollId: n.id, kind: "rune" }), Ae("gear"), Y(!1);
      return;
    }
    if (n.category === "scroll" && (n.templateId === "scroll_upgrade" || n.templateId === "scroll_identify")) {
      ve({
        scrollId: n.id,
        kind: n.templateId === "scroll_upgrade" ? "upgrade" : "identify"
      });
      const P = (q) => q.id !== n.id && !Ne(q);
      Ae(n.templateId === "scroll_identify" && !i.inventory.some((q) => ss(q) && P(q)) && ne.some(P) ? "supplies" : "gear"), Y(!1);
      return;
    }
    const g = fo(n) && !Wn(i, n.id);
    if (a) {
      g ? a({ type: "equip_item", itemId: n.id }) : (a({ type: "use_item", itemId: n.id }), t());
      return;
    }
    s.useItem(n.id), o(), g ? J(n.id) : t();
  }, Is = (n, g) => {
    const P = zn(n, g);
    n.maxCharges && n.templateId !== "spirit_bow" && (P.kind === "zap" || P.kind === "cloak" || La.has(n.templateId)) && (n.charges ?? 0) <= 0 || P.kind !== "none" && (P.kind === "unequip" ? va(n) : P.kind === "zap" ? (d(n.id), t()) : P.kind === "throw" ? (l(n.id), t()) : P.kind === "cloak" ? (a ? a({ type: "activate_cloak" }) : (s.activateCloak(), o()), t()) : ml(n));
  }, ka = (n) => {
    if (!(!H || !Pn(n))) {
      if (a) {
        a({ type: "use_item", itemId: H.scrollId, targetItemId: n.id }), ve(null), t();
        return;
      }
      s.useItem(H.scrollId, n.id), ve(null), o(), t();
    }
  }, Na = (n, g) => {
    const P = i.quickslots[n];
    a && a({ type: "set_quickslot", index: n, itemId: P === g ? "" : g }), P === g ? s.setQuickslot(n, null) : (i.quickslots.forEach((q, le) => {
      q === g && le !== n && s.setQuickslot(le, null);
    }), s.setQuickslot(n, g)), o();
  }, Ts = (n, g) => {
    const P = !n[g];
    ge({ type: "item_mark", itemId: n.id, mark: g, on: P }, () => s.setItemMark(n.id, g, P));
  }, _n = (n) => {
    ba(n[0]), ge({ type: "salvage_items", itemIds: n }, () => s.salvageItems(n));
  }, ul = (n) => {
    U === n.id ? ie(null) : rn(i, [n], s.evalCtx, "salvage").doubts.length ? ie(n.id) : _n([n.id]);
  }, On = (n, g = !1) => {
    ba(n.id), ge({ type: "drop_item", itemId: n.id, ...g ? { cache: g } : {} }, () => s.dropItem(n.id, g));
  }, wa = (n, g) => {
    Cs(), J(null), g === "sell" ? ge({ type: "sell_items", itemIds: n, bulk: !1 }, () => s.sellItems(n, !1)) : ge({ type: "salvage_items", itemIds: n }, () => s.salvageItems(n));
  }, Ca = (n, g) => {
    for (const P of Ye)
      n === "junk" && P.locked || !!P[n] !== g && ge({ type: "item_mark", itemId: P.id, mark: n, on: g }, () => s.setItemMark(P.id, n, g));
  }, Sa = (n) => {
    for (const g of n) ge({ type: "pickup_ground", groundItemId: g.id }, () => s.pickupGroundItem(g.id));
  }, en = (n, g) => {
    X && (ge({ type: "swap_ground", groundItemId: X.id, dropItemId: n, mode: g }, () => s.swapGroundItem(X.id, n, g)), J(X.id));
  }, Ln = p?.category === "wand" ? wl(i, p.id, s.getVisibleEnemies()) : null, Ke = p ? zn(p, E) : null, $a = !!(p && (!E && (p.category === "weapon" || !yn(p)) && p.category !== "key" || E && Ke?.kind !== "unequip")), Ia = Ee.useRef(null), Ta = Ee.useRef(null), Da = (n) => {
    const g = Ia.current;
    if (!g || H || n.defaultPrevented || n.ctrlKey || n.metaKey || n.altKey) return;
    const P = n.target instanceof Element ? n.target : null;
    if (P?.closest('input, textarea, select, [contenteditable="true"]')) return;
    const q = P?.closest("[data-bag-id]"), le = !!(q && p && !(me?.ids ?? [p.id]).includes(q.dataset.bagId)), Me = !!Ta.current?.getClientRects().length;
    if (n.key === "Enter") {
      if (!p || ee || le || P?.closest("button, a") && !(q && Me)) return;
      n.preventDefault(), n.repeat || Is(p, E);
      return;
    }
    if (n.key.startsWith("Arrow") || /^[wasd]$/i.test(n.key)) {
      if (Ms && !g.querySelector(".spd-inv-left [data-bag-id]")?.checkVisibility({ visibilityProperty: !0 })) return;
      const bs = bo(g, n.key, p?.id);
      bs && (n.preventDefault(), J(bs));
      return;
    }
    if (n.key === " ") {
      if (ee || !q || !p || le || E) return;
      n.preventDefault(), je(me?.ids ?? [p.id]);
      return;
    }
    if (n.repeat) return;
    const ue = n.key.toLowerCase(), ae = p && !ee ? p : void 0, cs = ae && !ae.questId && ae.category !== "key";
    if (ue === "t" && js.length > 0 && !ee) Xs();
    else if (ue === "l" && ee && Ye.length) Ca("locked", !Ye.every((bs) => bs.locked));
    else if (ue === "l" && cs) Ts(ae, "locked");
    else if (ue === "f" && cs) Ts(ae, "favorite");
    else if (ue === "j" && cs && !E && !ae.locked) Ts(ae, "junk");
    else if (ue === "x" && ae && !E && !hs(ae))
      U === ae.id ? _n([ae.id]) : (Fn(), ie(ae.id));
    else if (ue === "delete" && ae && !E && !ae.locked && !ae.questId) On(ae);
    else if (/^[1-4]$/.test(ue) && ae && $a) Na(Number(ue) - 1, ae.id);
    else return;
    n.preventDefault();
  }, Ea = Ee.useRef(Da);
  Ea.current = Da, N.useEffect(() => {
    const n = (g) => Ea.current(g);
    return window.addEventListener("keydown", n, !0), () => window.removeEventListener("keydown", n, !0);
  }, []);
  const Ra = (n) => {
    const g = i.quickslots.indexOf(n);
    return g >= 0 ? g + 1 : null;
  }, Ba = (n) => {
    if (n.category === "weapon") {
      const g = Ol(Ne(n) ? n : { ...n, level: 0 });
      return `${g.min}–${g.max} dmg`;
    }
    if (n.category === "armor") {
      const g = Ll(Ne(n) ? n : { ...n, level: 0 });
      return `${g.min}–${g.max} DR`;
    }
    return n.maxCharges ? `${n.charges ?? 0}/${n.maxCharges} charges` : n.quantity > 1 ? `×${n.quantity}` : Ha(n);
  }, sn = !!(p && p.maxCharges && p.templateId !== "spirit_bow" && (Ke?.kind === "zap" || Ke?.kind === "cloak" || La.has(p.templateId)) && (p.charges ?? 0) <= 0), xl = typeof window < "u" && window.matchMedia?.("(pointer: coarse)").matches, nn = (n) => Ma(i, n), gl = (n, g) => {
    const P = Ne(n), q = n.category === "weapon" || n.category === "armor" ? Es(n) : null, le = q !== null && i.strength < q, Me = Ra(n.id);
    return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      le ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tl spd-badge-heavy", title: `Needs ${q} strength`, children: [
        /* @__PURE__ */ e.jsx(C, { name: "strength", size: 10 }),
        q
      ] }) : P ? we(n) ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-tl spd-badge-new", children: "New" }) : null : /* @__PURE__ */ e.jsx("span", { className: "spd-badge-tl spd-badge-unid", children: "?" }),
      g > 1 ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr", children: [
        "×",
        g
      ] }) : n.level > 0 && P ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr spd-badge-lvl", children: [
        "+",
        n.level
      ] }) : Number.isFinite(nn(n)) ? /* @__PURE__ */ e.jsxs("span", { className: `spd-badge-tr ${Ml(i.inventory, n.templateId) >= nn(n) ? "spd-badge-full" : ""}`, children: [
        n.quantity,
        "/",
        nn(n)
      ] }) : n.category === "key" && Wa(n) ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr", children: [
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
      Me !== null ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-br spd-badge-qs", children: Me }) : n.locked ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-br spd-badge-mark", title: "Protected", children: /* @__PURE__ */ e.jsx(C, { name: "lock", size: 11 }) }) : n.favorite ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-br spd-badge-mark", title: "Favourite", children: "★" }) : null
    ] });
  }, Aa = (n, g, P, q = !1) => {
    const le = s.getItemDisplayColor(n), Me = Pn(n), ue = s.getDisplayName(n), ae = n.junk ? "junk" : Oe(n), cs = ms(n), bs = nn(n), Pa = Wa(n), _a = n.category === "key" && (n.keyDepth === void 0 || n.keyDepth === I), bl = n.category === "key" && typeof n.keyDepth == "number" && n.keyDepth < I, fl = Number.isFinite(bs) ? `, ${n.quantity} of ${bs}` : n.quantity > 1 ? `, ${n.quantity}` : "";
    return /* @__PURE__ */ e.jsxs(
      "button",
      {
        "data-bag-id": n.id,
        "aria-pressed": ee ? oe(P) : p?.id === n.id,
        onContextMenu: (Mn) => {
          ps(n) && ya(Mn, n.id, P);
        },
        disabled: !!(H && !Me) || ee && !ps(n),
        "aria-label": `${ue}${g > 1 ? `, ${g} identical` : fl}${Pa ? `, ${Pa}${_a ? ", this floor" : ""}` : ""}${cs ? `, ${os[cs].name}` : ""}${ae !== "none" ? `, ${on[ae].label}` : ""}`,
        title: n.category === "key" ? `${ue}: ${kt(n, I)}` : `${ue}: ${xl ? "double-tap" : "double-click"} to ${zn(n, !1).label}`,
        style: ns(n),
        className: `spd-item-card ${q ? "spd-pouch-card" : ""} ${_a ? "spd-pouch-here" : ""} ${bl ? "spd-pouch-stale" : ""} ${Ne(n) ? "" : "spd-card-unid"} ${cs ? `spd-has-rar spd-rar-card-${cs}` : ""} ${p?.id === n.id ? "selected" : ""} ${ee && oe(P) ? "spd-picked" : ""} ${H ? Me ? "spd-target-eligible" : "spd-target-dim" : ""} ${n.cursed && n.cursedKnown ? "spd-cursed" : ""} ${ae === "junk" ? "spd-card-junk" : ""}`,
        onClick: (Mn) => {
          H ? ka(n) : fa(Mn, n.id, P);
        },
        onDoubleClick: () => {
          !H && !ee && Is(n, !1);
        },
        children: [
          /* @__PURE__ */ e.jsxs("span", { className: "spd-card-visual", style: { "--item-col": le }, children: [
            /* @__PURE__ */ e.jsx(Re, { item: n, displayColor: le, size: 34 }),
            gl(n, g),
            ee && ps(n) && /* @__PURE__ */ e.jsx("span", { className: "spd-pick-mark", "aria-hidden": "true", children: oe(P) && "✓" }),
            ae !== "none" && /* @__PURE__ */ e.jsx("span", { className: `spd-card-verdict spd-verdict-${on[ae].tone}`, "aria-hidden": "true", title: on[ae].label, children: on[ae].glyph })
          ] }),
          /* @__PURE__ */ e.jsx("span", { className: "spd-card-name", children: ue })
        ]
      },
      n.id
    );
  }, Fa = b !== "all" || !!R || j !== "any" || ["works", "enchanted", "usable"].includes($), Ds = i.salvageMaterials, an = (n) => Ye.filter((g) => ss(g) === n).length, jl = ne.some((n) => ps(n) && we(n));
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: t, children: /* @__PURE__ */ e.jsxs("div", { className: `spd-modal spd-inv-modal ${ee ? "spd-picking" : ""} ${H ? "spd-upgrading" : ""}`, ref: Ia, onClick: (n) => n.stopPropagation(), onKeyDown: (n) => {
    if (n.key === "Escape" && ee) {
      n.stopPropagation(), n.preventDefault(), Cs();
      return;
    }
    n.key === "Escape" && Ms && Bn.current?.getClientRects().length && (n.stopPropagation(), n.preventDefault(), ja());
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
        /* @__PURE__ */ e.jsxs("span", { className: "spd-pill-badge spd-inv-hp", role: "img", "aria-label": `Health ${i.hp} of ${i.maxHp}${i.shield > 0 ? `, shield ${i.shield}` : ""}`, children: [
          /* @__PURE__ */ e.jsx("span", { className: "spd-inv-hp-track", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx("span", { className: "spd-inv-hp-fill", style: { width: `${Math.max(0, Math.min(100, i.hp / Math.max(1, i.maxHp) * 100))}%` } }) }),
          /* @__PURE__ */ e.jsxs("span", { "aria-hidden": "true", children: [
            i.hp,
            "/",
            i.maxHp,
            i.shield > 0 ? ` +${i.shield}` : ""
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-pill-badge spd-inv-str", title: "Strength", children: [
          /* @__PURE__ */ e.jsx(C, { name: "strength", size: 14 }),
          " ",
          i.strength
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-pill-badge spd-pill-gold", children: [
          /* @__PURE__ */ e.jsx(C, { name: "gold", size: 14 }),
          " ",
          i.gold,
          "g"
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", ref: xa, onClick: t, "aria-label": "Close backpack", children: [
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
    !H && X && /* @__PURE__ */ e.jsxs("div", { className: "spd-ground-banner", role: "status", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-ground-what", children: [
        /* @__PURE__ */ e.jsx(C, { name: $s ? "bag" : "warning", size: 14 }),
        " ",
        $s ? "On the floor here:" : Ls ? "Bag full. On the floor:" : "Pouch full. On the floor:",
        " ",
        he.length > 1 ? /* @__PURE__ */ e.jsx("select", { "aria-label": "Item on the floor", value: X.id, onChange: (n) => En(n.target.value), children: he.map((n) => /* @__PURE__ */ e.jsx("option", { value: n.id, children: s.getDisplayName(n) }, n.id)) }) : /* @__PURE__ */ e.jsx("b", { style: ns(X), className: "spd-rar-name", children: s.getDisplayName(X) }),
        " ",
        /* @__PURE__ */ e.jsx(qs, { item: X, compact: !0 })
      ] }),
      $s ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", "data-testid": "bag-take", onClick: () => Sa([X]), children: "Take it" }),
        es.length > 1 && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", "data-testid": "bag-take-all", onClick: () => Sa(es), children: [
          "Take ",
          es.length === he.length ? "all" : "",
          " ",
          es.length
        ] })
      ] }) : Ls ? Os ? /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", onClick: () => en(Os.id, "salvage"), children: [
        "Take it, salvage ",
        s.getDisplayName(Os),
        " (+",
        As(Os),
        "g)"
      ] }) : Rn ? /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => en(Rn.id, "drop"), children: [
        "Take it, leave ",
        s.getDisplayName(Rn),
        " here"
      ] }) : /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Pick an item below, then “Swap” in its details." }) : /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
        "You carry all ",
        Ma(i, X),
        " the pouch holds. Use one to make room."
      ] }),
      !hs(X) && /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: "spd-btn",
          "data-testid": "bag-salvage-ground",
          "aria-label": `Salvage ${s.getDisplayName(X)} from the floor for ${As(X)} gold`,
          onClick: () => {
            if (Be !== X.id) return re(X.id);
            re(null), ge({ type: "salvage_ground", groundItemId: X.id }, () => s.salvageGroundItem(X.id));
          },
          children: [
            /* @__PURE__ */ e.jsx(C, { name: "salvage", size: 14 }),
            " ",
            Be === X.id ? "Sure? " : "",
            "Salvage it (+",
            As(X),
            "g)"
          ]
        }
      ),
      c && Ls && Cl(i) <= 0 && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "data-testid": "open-swap", onClick: c, children: "Compare & swap…" })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-layout", "data-tab": z, children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-left", ref: Ge, onScroll: ke, children: [
        /* @__PURE__ */ e.jsxs("div", { className: "tw-tabs spd-bag-tabs", role: "group", "aria-label": "Show", children: [
          /* @__PURE__ */ e.jsxs("button", { className: `tw-tab ${z === "gear" ? "active" : ""}`, "aria-pressed": z === "gear", "data-testid": "bag-tab-gear", onClick: () => Ae("gear"), children: [
            "Gear ",
            /* @__PURE__ */ e.jsx("span", { className: "tw-tab-n", children: ee && an(!0) ? `✓${an(!0)}` : `${ce}/${Te}` })
          ] }),
          /* @__PURE__ */ e.jsxs("button", { className: `tw-tab ${z === "supplies" ? "active" : ""}`, "aria-pressed": z === "supplies", "data-testid": "bag-tab-supplies", onClick: () => Ae("supplies"), children: [
            "Supplies ",
            /* @__PURE__ */ e.jsx("span", { className: "tw-tab-n", children: ee && an(!1) ? `✓${an(!1)}` : ne.length }),
            jl && z === "gear" && !ee && /* @__PURE__ */ e.jsx("span", { className: "spd-tab-new", children: "New" })
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("section", { className: "spd-worn", "aria-label": "Worn", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "spd-equip-row", role: "group", "aria-label": "Equipped", children: [
            /* @__PURE__ */ e.jsx(wo, { hero: i }),
            Bt.map((n) => {
              const g = i.equipment[n], P = g ? Pn(g) : !1, q = g && (n === "weapon" || n === "armor") && i.strength < Es(g);
              return /* @__PURE__ */ e.jsxs(
                "button",
                {
                  "aria-pressed": !!(g && p?.id === g.id),
                  "aria-label": g ? `Worn, ${Hn[n]}: ${s.getDisplayName(g)}${q ? ", too heavy" : ""}` : `${Hn[n]}: nothing worn`,
                  disabled: !g || ee || !!(H && !P),
                  "data-bag-id": g?.id,
                  style: g ? ns(g) : void 0,
                  className: `spd-equip-card spd-slot-${n} ${g && p?.id === g.id ? "selected" : ""} ${H ? P ? "spd-target-eligible" : "spd-target-dim" : ""} ${g?.cursed && g.cursedKnown ? "spd-cursed" : ""}`,
                  onClick: () => {
                    g && (H ? ka(g) : ga(g.id));
                  },
                  onDoubleClick: () => {
                    g && !H && Is(g, !0);
                  },
                  children: [
                    /* @__PURE__ */ e.jsxs("span", { className: "tw-slot", children: [
                      g ? /* @__PURE__ */ e.jsx(Re, { item: g, displayColor: s.getItemDisplayColor(g), size: 34 }) : /* @__PURE__ */ e.jsx(C, { name: No[n], size: 22, className: "spd-slot-empty" }),
                      g && g.level > 0 && Ne(g) && /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr spd-badge-lvl", children: [
                        "+",
                        g.level
                      ] }),
                      g?.maxCharges ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr spd-badge-chg", children: [
                        g.charges ?? 0,
                        "/",
                        g.maxCharges
                      ] }) : null,
                      q && /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-bl spd-badge-heavy", title: "Too heavy for you", children: [
                        /* @__PURE__ */ e.jsx(C, { name: "strength", size: 10 }),
                        Es(g)
                      ] })
                    ] }),
                    /* @__PURE__ */ e.jsxs("span", { className: "spd-equip-info", children: [
                      /* @__PURE__ */ e.jsx("span", { className: "spd-equip-name spd-rar-name", children: g ? s.getDisplayName(g) : Hn[n] }),
                      g && H?.kind === "upgrade" && Ne(g) && P && /* @__PURE__ */ e.jsx("span", { className: "spd-equip-sub", children: At(i, g).join(" · ") })
                    ] })
                  ]
                },
                n
              );
            })
          ] }),
          /* @__PURE__ */ e.jsx(Sl, { hero: i }),
          S && !H && !a && /* @__PURE__ */ e.jsx($l, { engine: s, onChange: o })
        ] }),
        /* @__PURE__ */ e.jsxs("section", { className: "spd-bag", "aria-label": "Gear bag", children: [
          /* @__PURE__ */ e.jsx("div", { className: "spd-inv-results", children: H ? /* @__PURE__ */ e.jsx("span", { children: "Choose an item" }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            [["new", "New"], ["upgrades", "Upgrades"], ["junk", "Junk"]].filter(([n]) => $ === n || x[n] > 0 && (n !== "junk" || js.length === 0)).map(([n, g]) => /* @__PURE__ */ e.jsxs("button", { "aria-pressed": $ === n, className: `spd-chip-btn spd-quick ${$ === n ? "active" : ""}`, onClick: () => He($ === n ? "none" : n), children: [
              g,
              " ",
              /* @__PURE__ */ e.jsx("span", { className: "spd-tab-count", children: x[n] })
            ] }, n)),
            /* @__PURE__ */ e.jsxs("span", { className: Ze ? "" : "spd-sr-only", role: "status", children: [
              L.length,
              " ",
              L.length === 1 ? "item" : "items"
            ] }),
            Ze && /* @__PURE__ */ e.jsx("button", { className: "spd-inv-clear", onClick: $e, children: "Clear filters" }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-inv-many", children: [
              !ee && js.length > 0 && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", "data-testid": "bag-tidy", title: "Pick out the junk, ready to salvage", onClick: Xs, children: [
                /* @__PURE__ */ e.jsx(C, { name: "salvage", size: 14 }),
                " Tidy up ",
                js.length
              ] }),
              !ee && Le.length > 0 && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "data-testid": "bag-select", title: "Pick several items at once. Holding one down does the same.", onClick: () => {
                de(/* @__PURE__ */ new Set()), Y(!1);
              }, children: "Select" }),
              /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${V || Fa ? "active" : ""}`, "aria-expanded": V, "aria-controls": "spd-inv-tool-options", onClick: () => F(!V), children: [
                "Options",
                Fa ? " •" : "",
                " ",
                /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: V ? "▴" : "▾" })
              ] })
            ] })
          ] }) }),
          V && !H && /* @__PURE__ */ e.jsxs("div", { className: "spd-bag-options", id: "spd-inv-tool-options", children: [
            /* @__PURE__ */ e.jsxs("label", { className: "spd-inv-search", children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-sr-only", children: "Search backpack" }),
              /* @__PURE__ */ e.jsx("input", { type: "search", value: R, placeholder: "Search items, or fire, dark, crit…", onChange: (n) => ls(n.target.value) })
            ] }),
            /* @__PURE__ */ e.jsxs("select", { value: B, onChange: (n) => te(n.target.value), "aria-label": "Sort by", children: [
              /* @__PURE__ */ e.jsx("option", { value: "category", children: "Sort: Type" }),
              /* @__PURE__ */ e.jsx("option", { value: "rarity", children: "Sort: Rarity" }),
              /* @__PURE__ */ e.jsx("option", { value: "useful", children: "Sort: Usefulness" }),
              /* @__PURE__ */ e.jsx("option", { value: "value", children: "Sort: Value" }),
              /* @__PURE__ */ e.jsx("option", { value: "strength", children: "Sort: Strength" }),
              /* @__PURE__ */ e.jsx("option", { value: "newest", children: "Sort: Newest" }),
              /* @__PURE__ */ e.jsx("option", { value: "name", children: "Sort: Name" })
            ] }),
            /* @__PURE__ */ e.jsxs("select", { value: j, onChange: (n) => Pe(n.target.value), "aria-label": "Filter by rarity", children: [
              /* @__PURE__ */ e.jsx("option", { value: "any", children: "Any rarity" }),
              Il.map((n) => /* @__PURE__ */ e.jsxs("option", { value: n, children: [
                os[n].glyph,
                " ",
                os[n].name
              ] }, n))
            ] }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-quick-filters", role: "group", "aria-label": "Show only", children: [
              [["weapons", "Weapons"], ["armor", "Armor"], ["trinkets", "Rings, wands, trinkets"]].map(([n, g]) => /* @__PURE__ */ e.jsxs("button", { "aria-pressed": b === n, className: `spd-chip-btn spd-quick ${b === n ? "active" : ""}`, onClick: () => Fe(b === n ? "all" : n), children: [
                g,
                " ",
                /* @__PURE__ */ e.jsx("span", { className: "spd-tab-count", children: r[n] })
              ] }, n)),
              [["works", "Fits my gear"], ["enchanted", "Special"], ["usable", "Usable now"]].map(([n, g]) => /* @__PURE__ */ e.jsxs("button", { "aria-pressed": $ === n, className: `spd-chip-btn spd-quick ${$ === n ? "active" : ""}`, onClick: () => He($ === n ? "none" : n), children: [
                g,
                " ",
                /* @__PURE__ */ e.jsx("span", { className: "spd-tab-count", children: x[n] })
              ] }, n))
            ] }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-bag-options-row", children: [
              /* @__PURE__ */ e.jsxs("div", { className: "spd-view-toggle", role: "group", "aria-label": "View", children: [
                /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-icon ${O === "grid" ? "active" : ""}`, "aria-pressed": O === "grid", "aria-label": "Grid view", onClick: () => _e("grid"), children: /* @__PURE__ */ e.jsx(C, { name: "grid", size: 16 }) }),
                /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-icon ${O === "list" ? "active" : ""}`, "aria-pressed": O === "list", "aria-label": "List view", onClick: () => _e("list"), children: /* @__PURE__ */ e.jsx(C, { name: "list", size: 16 }) })
              ] }),
              !a && /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${S ? "active" : ""}`, "aria-pressed": S, onClick: () => We(!S), children: "Sets" }),
              /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${M || i.autoSalvage?.enabled ? "active" : ""}`, "aria-expanded": M, "aria-label": "Auto-salvage and pickup rules", onClick: () => f(!M), children: [
                "Pickup rules",
                i.autoSalvage?.enabled ? " •" : ""
              ] })
            ] }),
            M && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
              /* @__PURE__ */ e.jsx(Tl, { rules: i.autoSalvage, onChange: (n) => ge({ type: "auto_salvage", rules: n }, () => s.setAutoSalvage(n)) }),
              /* @__PURE__ */ e.jsx(Dl, { rules: i.autoPickup, onChange: (n) => ge({ type: "auto_pickup", rules: n }, () => s.setAutoPickup(n)) })
            ] })
          ] }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid-scroll", ref: Ce, onScroll: ke, children: be.length === 0 && (Ze || O === "list") ? /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-empty", children: [
            ce === 0 ? "No spare gear in the bag." : "Nothing in the bag matches.",
            " ",
            Ze && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: $e, children: "Clear filters" })
          ] }) : O === "list" && !H ? /* @__PURE__ */ e.jsx("ul", { className: "spd-inv-list", "aria-label": "Backpack items", children: be.map(({ item: n, count: g, ids: P }, q) => {
            const le = Oe(n), Me = Js(q);
            return /* @__PURE__ */ e.jsxs(Ee.Fragment, { children: [
              Me && /* @__PURE__ */ e.jsx("li", { className: "spd-shelf", children: Me }),
              /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsxs(
                "button",
                {
                  "data-bag-id": n.id,
                  "aria-pressed": ee ? oe(P) : p?.id === n.id,
                  onContextMenu: (ue) => ya(ue, n.id, P),
                  className: `spd-inv-row ${p?.id === n.id ? "selected" : ""} ${ee && oe(P) ? "spd-picked" : ""} ${n.cursed && n.cursedKnown ? "spd-cursed" : ""}`,
                  style: ns(n),
                  onClick: (ue) => fa(ue, n.id, P),
                  onDoubleClick: () => {
                    ee || Is(n, !1);
                  },
                  children: [
                    /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Re, { item: n, displayColor: s.getItemDisplayColor(n), size: 22 }) }),
                    /* @__PURE__ */ e.jsxs("span", { className: "spd-row-main", children: [
                      /* @__PURE__ */ e.jsxs("span", { className: "spd-row-name spd-rar-name", children: [
                        s.getDisplayName(n),
                        g > 1 ? ` ×${g}` : n.quantity > 1 ? ` ×${n.quantity}` : ""
                      ] }),
                      /* @__PURE__ */ e.jsxs("span", { className: "spd-row-sub", children: [
                        /* @__PURE__ */ e.jsx(qs, { item: n, compact: !0 }),
                        " ",
                        Ba(n),
                        !Ne(n) && gs(n) ? " · unidentified" : ""
                      ] })
                    ] }),
                    /* @__PURE__ */ e.jsxs("span", { className: "spd-row-side", children: [
                      n.locked && /* @__PURE__ */ e.jsx("span", { title: "Protected", "aria-label": "Protected", children: /* @__PURE__ */ e.jsx(C, { name: "lock", size: 13 }) }),
                      n.favorite && /* @__PURE__ */ e.jsx("span", { title: "Favourite", "aria-label": "Favourite", children: "★" }),
                      /* @__PURE__ */ e.jsx(Xn, { verdict: n.junk && le !== "junk" ? "junk" : le, compact: !0 }),
                      /* @__PURE__ */ e.jsxs("span", { className: "spd-row-val", children: [
                        Bs(n),
                        "g"
                      ] })
                    ] }),
                    ee && /* @__PURE__ */ e.jsx("span", { className: "spd-pick-mark", "aria-hidden": "true", children: oe(P) && "✓" })
                  ]
                }
              ) })
            ] }, n.id);
          }) }) : /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-grid", children: [
            be.map(({ item: n, count: g, ids: P }, q) => {
              const le = Js(q);
              return /* @__PURE__ */ e.jsxs(Ee.Fragment, { children: [
                le && /* @__PURE__ */ e.jsx("h4", { className: "spd-shelf", children: le }),
                Aa(n, g, P)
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
            /* @__PURE__ */ e.jsx("div", { className: "spd-pouch-items", children: n.items.map((g) => Aa(g, 1, [g.id], !0)) })
          ] }, n.id)),
          !Ze && !!(Ds?.scrap || Ds?.arcaneDust) && /* @__PURE__ */ e.jsxs("div", { className: "spd-pouch-group", role: "group", "aria-label": "Materials", title: "Spent at a merchant's anvil", children: [
            /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-label", children: [
              /* @__PURE__ */ e.jsx(C, { name: "salvage", size: 14 }),
              " Materials"
            ] }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-mats", children: [
              Ds.scrap > 0 && /* @__PURE__ */ e.jsxs("span", { children: [
                "Scrap: ",
                Ds.scrap
              ] }),
              Ds.arcaneDust > 0 && /* @__PURE__ */ e.jsxs("span", { children: [
                "Arcane Dust: ",
                Ds.arcaneDust
              ] })
            ] })
          ] }),
          K.length === 0 && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: Ze ? "Nothing in the pouches matches." : "The pouches are empty." })
        ] }),
        ee ? /* @__PURE__ */ e.jsx(
          uo,
          {
            items: Ye,
            hidden: Ye.filter((n) => !Tn.has(n.id)).length,
            salvage: rn(i, Ye, s.evalCtx, "salvage"),
            mats: a ? "" : la(...Ye.filter((n) => !hs(n))),
            sell: is ? rn(i, Ye, s.evalCtx, "sell", s.getFloor().merchant?.kind) : null,
            resale: rn(i, Ye.filter((n) => !hs(n)), s.evalCtx, "sell").gold,
            allShown: Dn,
            nameOf: (n) => s.getDisplayName(n),
            onToggleShown: () => je(ws),
            onSalvage: (n) => wa(n, "salvage"),
            onSell: (n) => wa(n, "sell"),
            onMark: Ca,
            onDone: Cs
          }
        ) : !H && /* @__PURE__ */ e.jsx("p", { className: "spd-bag-keys", "aria-hidden": "true", children: [["Arrows", "move"], ["Enter", "use"], ["Space", "pick"], ["T", "tidy up"], ["X", "salvage"], ["Del", "drop"], ["L", "protect"], ["F", "favourite"], ["J", "junk"], ["1–4", "quick slot"]].map(([n, g]) => /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsx("kbd", { children: n }),
          " ",
          g
        ] }, n)) })
      ] }),
      !H && !ee && p && /* @__PURE__ */ e.jsxs("div", { className: "spd-mobile-sel-bar", role: "region", "aria-label": `Selected item: ${s.getDisplayName(p)}`, children: [
        /* @__PURE__ */ e.jsxs("button", { type: "button", className: "spd-mobile-sel-info", onClick: Fn, "aria-label": `Show details for ${s.getDisplayName(p)}`, children: [
          /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Re, { item: p, displayColor: s.getItemDisplayColor(p), size: 24 }) }),
          /* @__PURE__ */ e.jsxs("span", { className: "spd-mobile-sel-text", children: [
            /* @__PURE__ */ e.jsx("strong", { className: "spd-rar-name", style: ns(p), children: s.getDisplayName(p) }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              Ba(p),
              " · Details ▴"
            ] })
          ] })
        ] }),
        Ke && Ke.kind !== "none" && /* @__PURE__ */ e.jsxs(
          "button",
          {
            type: "button",
            className: "spd-btn spd-btn-accent",
            disabled: sn,
            onClick: () => Is(p, E),
            children: [
              /* @__PURE__ */ e.jsx(C, { name: Ke.iconName, size: 14 }),
              " ",
              Ke.label
            ]
          }
        )
      ] }),
      /* @__PURE__ */ e.jsx("div", { ref: Ta, className: `spd-inv-right ${Ms ? "spd-sheet-open" : "spd-sheet-closed"}`, children: p ? /* @__PURE__ */ e.jsxs("div", { className: "spd-inspector", style: ns(p), children: [
        /* @__PURE__ */ e.jsxs("button", { type: "button", className: "spd-btn spd-sheet-close", ref: Bn, onClick: ja, children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: "←" }),
          " Back to backpack"
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "tw-inspect-scroll", children: [
          /* @__PURE__ */ e.jsx(
            Zn,
            {
              engine: s,
              item: p,
              worn: E,
              evaluation: Q,
              price: { label: "Worth", gold: Bs(p) },
              copies: me?.count,
              quickslot: Ra(p.id),
              coop: !!a,
              showUpgrade: H?.kind === "upgrade" || i.inventory.some((n) => n.templateId === "scroll_upgrade"),
              keyNote: p.category === "key" ? kt(p, s.state.currentDepth) : ""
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
                  s.setItemNote(p.templateId, n.target.value), o();
                }
              }
            ),
            /* @__PURE__ */ e.jsx("div", { className: "spd-note-chips", children: ["Healing?", "Flame?", "Upgrade?", "Avoid!"].map((n) => /* @__PURE__ */ e.jsx(
              "button",
              {
                type: "button",
                className: "spd-chip-btn",
                onClick: () => {
                  s.setItemNote(p.templateId, n), o();
                },
                children: n
              },
              n
            )) })
          ] }),
          !H && /* @__PURE__ */ e.jsxs("div", { className: "tw-more", children: [
            !E && X && !$s && Ls && ss(p) && /* @__PURE__ */ e.jsxs("div", { className: "tw-more-row", children: [
              /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: !!p.locked, onClick: () => en(p.id, "drop"), children: [
                "Swap for ",
                s.getDisplayName(X)
              ] }),
              !hs(p) && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => en(p.id, "salvage"), children: [
                "Swap, salvage this (+",
                As(p),
                "g)"
              ] })
            ] }),
            /* @__PURE__ */ e.jsxs("div", { className: "tw-more-row has-ask", children: [
              !E && U === p.id && !hs(p) && /* @__PURE__ */ e.jsxs("div", { className: "tw-ask-pop", role: "group", "aria-label": "Salvage this?", "data-testid": "salvage-ask", children: [
                /* @__PURE__ */ e.jsx(Co, { item: p, hero: i, merchant: s.getFloor().merchant?.kind, coop: !!a }),
                /* @__PURE__ */ e.jsxs("div", { className: "tw-ask-acts", children: [
                  /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => ie(null), children: "Keep it" }),
                  /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-ghost-danger", onClick: () => _n([p.id]), children: [
                    "Salvage (+",
                    As(p),
                    "g",
                    la(p),
                    ")"
                  ] })
                ] })
              ] }),
              E && Ke?.kind !== "unequip" && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => va(p), children: [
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
                  title: `Render it into lamp oil instead of eating it (+${za(p.templateId)} oil, ${El} turns).`,
                  onClick: () => {
                    a ? a({ type: "render_food", itemId: p.id }) : s.renderFood(p.id), o();
                  },
                  children: [
                    /* @__PURE__ */ e.jsx(C, { name: "torch", size: 14 }),
                    " Render into oil (+",
                    za(p.templateId),
                    ")"
                  ]
                }
              ),
              !E && p.category === "wand" && !!p.maxCharges && !s.getFloor().plainSenses && !Ft(i, p) && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsxs(
                  "button",
                  {
                    className: "spd-btn",
                    "data-testid": "attune-wand",
                    disabled: !!Ln,
                    title: "Let this wand gather charge in place of another",
                    onClick: () => ge({ type: "attune_wand", itemId: p.id }, () => s.attuneWand(p.id)),
                    children: [
                      /* @__PURE__ */ e.jsx(C, { name: "bolt", size: 14 }),
                      " Attune"
                    ]
                  }
                ),
                Ln && /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: Ln })
              ] }),
              !E && p.category === "wand" && i.equipment.weapon?.templateId === "mages_staff" && p.templateId.startsWith("wand_") && /* @__PURE__ */ e.jsxs(
                "button",
                {
                  className: "spd-btn",
                  onClick: () => {
                    a ? a({ type: "imbue_staff", itemId: p.id }) : s.imbueStaff(p.id), J(i.equipment.weapon?.id ?? null), o();
                  },
                  children: [
                    /* @__PURE__ */ e.jsx(C, { name: "spark", size: 14 }),
                    " Imbue Staff"
                  ]
                }
              ),
              !E && is && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsxs(
                  "button",
                  {
                    className: "spd-btn spd-btn-accent",
                    disabled: !!Fs(p),
                    title: Fs(p) ?? void 0,
                    onClick: () => {
                      a ? a({ type: "sell_item", itemId: p.id }) : (s.sellItem(p.id), o());
                    },
                    children: [
                      /* @__PURE__ */ e.jsx(C, { name: "gold", size: 14 }),
                      " Sell 1 (+",
                      nl(p, s.getFloor().merchant?.kind),
                      "g)"
                    ]
                  }
                ),
                Fs(p) && /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: Fs(p) })
              ] }),
              !E && p.stackable && p.category !== "key" && !p.locked && /* @__PURE__ */ e.jsx(
                "button",
                {
                  className: "spd-btn",
                  title: "Leave it here and mark the spot on your map, to come back for",
                  onClick: () => On(p, !0),
                  children: "Stash here"
                }
              ),
              !E && !hs(p) && /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${U === p.id ? "active" : ""}`, "aria-expanded": U === p.id, onClick: () => ul(p), title: "Break it down for 40% of its sale price. Works anywhere.", children: [
                /* @__PURE__ */ e.jsx(C, { name: "salvage", size: 14 }),
                " Salvage"
              ] })
            ] }),
            gs(p) || !p.stackable || p.locked || p.favorite || p.junk ? /* @__PURE__ */ e.jsxs("div", { className: "tw-more-row", role: "group", "aria-label": "Marks", children: [
              /* @__PURE__ */ e.jsxs("button", { className: `spd-chip-btn ${p.locked ? "active" : ""}`, "aria-pressed": !!p.locked, onClick: () => Ts(p, "locked"), title: "Protected items are never sold, dropped or salvaged.", children: [
                /* @__PURE__ */ e.jsx(C, { name: "lock", size: 13 }),
                " ",
                p.locked ? "Protected" : "Protect"
              ] }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-chip-btn ${p.favorite ? "active" : ""}`, "aria-pressed": !!p.favorite, onClick: () => Ts(p, "favorite"), title: "Favourites sort first and are kept out of bulk sales.", children: "★ Favourite" }),
              !E && /* @__PURE__ */ e.jsxs("button", { className: `spd-chip-btn ${p.junk ? "active" : ""}`, "aria-pressed": !!p.junk, disabled: !!p.locked, onClick: () => Ts(p, "junk"), title: "Junk is offered by the merchant's Sell all junk.", children: [
                /* @__PURE__ */ e.jsx(C, { name: "trash", size: 13 }),
                " Junk"
              ] })
            ] }) : null,
            $a && /* @__PURE__ */ e.jsxs("div", { className: "spd-qs-pin-bar", children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Quick slot" }),
              /* @__PURE__ */ e.jsx("div", { className: "spd-qs-pin-btns", children: [0, 1, 2, 3].map((n) => {
                const g = i.quickslots[n] === p.id;
                return /* @__PURE__ */ e.jsx(
                  "button",
                  {
                    className: `spd-qs-pin-btn ${g ? "active" : ""}`,
                    "aria-pressed": g,
                    "aria-label": g ? `Unpin from quickslot ${n + 1}` : `Pin to quickslot ${n + 1}`,
                    title: g ? `Unpin from Quickslot ${n + 1}` : `Pin to Quickslot ${n + 1} (Key ${n + 1})`,
                    onClick: () => Na(n, p.id),
                    children: n + 1
                  },
                  n
                );
              }) })
            ] })
          ] })
        ] }),
        !H && /* @__PURE__ */ e.jsxs("div", { className: "tw-cta spd-inspector-actions", children: [
          Ke && Ke.kind !== "none" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: "spd-btn spd-btn-accent spd-btn-primary-cta",
                disabled: sn,
                "aria-describedby": sn ? "spd-item-action-reason" : void 0,
                onClick: () => Is(p, E),
                children: [
                  /* @__PURE__ */ e.jsx(C, { name: Ke.iconName, size: 15 }),
                  /* @__PURE__ */ e.jsx("span", { children: Ke.label })
                ]
              }
            ),
            sn && /* @__PURE__ */ e.jsx("span", { id: "spd-item-action-reason", className: "spd-hint-line", children: "No charges left" })
          ] }),
          !E && /* @__PURE__ */ e.jsxs(
            "button",
            {
              className: "spd-btn",
              disabled: !!p.locked,
              title: p.locked ? "Protected: take the protection off to drop it." : void 0,
              onClick: () => On(p),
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
function vn(s) {
  return !zl(s) && !/^(DAILY|WEEKLY)-/.test(s.seed);
}
function kn(s) {
  return {
    gen: s.gen,
    rules: s.rules,
    seed: s.seed,
    heroClass: s.heroClass,
    difficulty: s.difficulty,
    maxDepth: oa.includes(s.maxDepth) ? s.maxDepth : 25,
    challenges: wn(s.challenges ?? []),
    origin: s.origin,
    ascension: s.ascensionLevel ?? 0,
    heroic: !!s.heroic,
    bossRush: !!s.bossRush,
    mystery: !!s.mysteryConsumables,
    knowsGenre: s.knowsGenre || void 0
  };
}
function Nt(s) {
  return {
    gen: s.gen,
    rules: s.rules,
    seed: s.seed,
    heroClass: s.heroClass,
    difficulty: s.difficulty === "hard" ? "hard" : "normal",
    maxDepth: oa.includes(s.maxDepth ?? 25) ? s.maxDepth ?? 25 : 25,
    challenges: wn(s.challenges ?? []),
    origin: s.origin && ks.has(s.origin) ? s.origin : void 0,
    ascension: s.ascension ?? 0,
    heroic: !!s.heroic,
    bossRush: !!s.bossRush,
    mystery: !!s.mystery,
    knowsGenre: s.knowsGenre || void 0
  };
}
function Sn(s) {
  const t = [s.heroic && "heroic", s.bossRush && "rush", s.mystery && "unlabelled", s.knowsGenre && "seasoned"].filter(Boolean).join(","), l = ["TW2"];
  s.gen !== void 0 && l.push(`g=${s.gen}`, `r=${s.rules ?? 0}`), l.push(`seed=${al(s.seed)}`), s.heroClass && l.push(`class=${s.heroClass}`), l.push(`diff=${s.difficulty}`, `depth=${s.maxDepth}`);
  const d = Ys.filter((o) => s.challenges.includes(o.id)).map((o) => o.id);
  d.length && l.push(`omens=${d.join(",")}`), s.origin && l.push(`origin=${s.origin}`), s.ascension && l.push(`asc=${s.ascension}`), t && l.push(`opt=${t}`);
  const a = l.join("|");
  return `${a}|k=${tl(a)}`;
}
const mn = (s) => s !== void 0 && /^\d{1,6}$/.test(s) ? Number(s) : void 0;
function ll(s) {
  const t = s.replace(/\s+/g, "");
  if (t.length > 600) return { ok: !1, why: "That is too long to be a run code." };
  const l = /^TW(\d+)\|/i.exec(t);
  if (!l) return { ok: !1, why: "That is not a run code." };
  const d = Number(l[1]);
  if (d > 2) return { ok: !1, why: "This code is from a newer version of the game." };
  if (d === 2) {
    const A = /^(.*)\|k=([0-9a-f]{4})$/.exec(t);
    if (!A || tl(A[1]) !== A[2]) return { ok: !1, why: "Part of this code is missing or changed. Copy the whole line again." };
  }
  const a = new Map(t.split("|").slice(1).map((A) => [A.slice(0, A.indexOf("=")), A.slice(A.indexOf("=") + 1)])), o = al(a.get("seed") ?? "");
  if (!o) return { ok: !1, why: "This code names no seed." };
  if (/^(DAILY|WEEKLY)-/.test(o)) return { ok: !1, why: "That is a daily or weekly seed: start it with its own button." };
  const c = [], i = (A) => (a.get(A) ?? "").split(",").filter(Boolean), u = a.get("class"), m = u && Object.hasOwn(Z, u) ? u : void 0;
  u && !m && c.push("It names a hero this version does not have; choose your own.");
  const h = i(d === 1 ? "mut" : "omens"), b = wn(h);
  b.length < new Set(h).size && c.push("Some of its omens are unknown here or cannot be combined, and were left out.");
  const k = a.get("origin"), $ = k && ks.has(k) ? k : void 0;
  k && !$ && c.push("It names an origin this version does not have; it was left out.");
  const y = mn(a.get("depth")), j = i("opt"), T = {
    gen: mn(a.get("g")),
    rules: mn(a.get("r")),
    seed: o,
    heroClass: m,
    difficulty: a.get("diff") === "hard" ? "hard" : "normal",
    maxDepth: oa.includes(y ?? 25) ? y ?? 25 : 25,
    challenges: b,
    origin: $,
    ascension: Math.min(5, mn(a.get("asc")) ?? 0),
    heroic: j.includes("heroic"),
    bossRush: j.includes("rush"),
    mystery: j.includes("unlabelled"),
    knowsGenre: j.includes("seasoned") || void 0
  }, B = Cn(T);
  return B && c.unshift(B), { ok: !0, setup: T, notes: c };
}
function ia(s) {
  return [
    s.heroClass && Z[s.heroClass].name,
    s.bossRush ? "Boss Rush" : s.maxDepth === 25 ? "Full descent" : `${s.maxDepth} floors`,
    `${s.difficulty === "hard" ? "Hard" : "Normal"}${s.ascension ? ` A${s.ascension}` : ""}`,
    s.heroic && "Heroic",
    s.origin && ks.get(s.origin)?.name,
    s.mystery && "Unlabelled",
    ...s.challenges.map((t) => Ys.find((l) => l.id === t)?.name)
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
  const l = qe(s.settings), d = l === "coop" ? null : sa(l, s.settings.comp), a = (o, c) => {
    if (!d) return;
    const i = o === "friendlyFire" ? c === "true" : ["teamCount", "matchTurns", "floors"].includes(o) ? Number(c) : c;
    t.updateSettings({ comp: { ...d, [o]: i } });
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
          onChange: (o) => t.updateSettings({ mode: o.target.value, comp: void 0 }),
          children: Object.keys(ts).map((o) => /* @__PURE__ */ e.jsxs("option", { value: o, children: [
            ts[o].icon,
            " ",
            ts[o].name
          ] }, o))
        }
      )
    ] }),
    /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", style: { flexBasis: "100%" }, children: ts[l].blurb }),
    d && ts[l].shows.filter((o) => o !== "teamCount" || d.layout === "teams").map((o) => /* @__PURE__ */ e.jsxs("label", { className: "spd-hint-line", children: [
      $o[o],
      ":",
      /* @__PURE__ */ e.jsx("select", { className: "spd-btn", style: { marginLeft: 4 }, value: String(d[o]), onChange: (c) => a(o, c.target.value), children: Io[o].map(([c, i]) => /* @__PURE__ */ e.jsx("option", { value: c, children: i }, c)) })
    ] }, o))
  ] });
}, Do = ({
  client: s,
  serverUrl: t,
  onServerUrlChange: l,
  connected: d,
  lobby: a,
  defaultRoomCode: o,
  onConnect: c,
  onClose: i
}) => {
  const [u, m] = N.useState("Adventurer"), [h, b] = N.useState(o || ""), [k, $] = N.useState([]), [y, j] = N.useState("");
  N.useEffect(() => {
    d && s.listRooms().then($).catch(() => {
    });
  }, [d, s]);
  const T = a?.players.find((v) => v.playerId === s.playerId), B = !!T?.isHost, A = async (v, R) => {
    j("");
    const G = await s.createRoom(
      u,
      { maxDepth: v, isPublic: R, maxPlayers: 4, turnTimerSec: 25, unlocks: Gl() },
      o || void 0
    );
    G.ok || j(G.error || "Failed to create room.");
  }, O = async (v, R = !1) => {
    j("");
    const G = await s.joinRoom(v.trim().toUpperCase(), u, R);
    G.ok || j(G.error || "Could not join room.");
  };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: i, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (v) => v.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "gather", size: 20 }),
        " Online Co-op Multiplayer (1–4 Players)"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: i, children: [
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
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: c, children: "Reconnect" })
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
      a.phase === "lobby" && T && !T.spectator && /* @__PURE__ */ e.jsxs("div", { children: [
        /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", style: { marginBottom: 4 }, children: "Choose Your Hero Class:" }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: Object.keys(Z).map((v) => /* @__PURE__ */ e.jsxs(
          "button",
          {
            className: `spd-btn ${T.heroClass === v ? "spd-btn-accent" : ""}`,
            onClick: () => s.selectHero(v),
            children: [
              Z[v].icon,
              " ",
              Z[v].name
            ]
          },
          v
        )) })
      ] }),
      B && a.phase === "lobby" && /* @__PURE__ */ e.jsx(To, { lobby: a, client: s }),
      !B && qe(a.settings) !== "coop" && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        ts[qe(a.settings)].icon,
        " ",
        ts[qe(a.settings)].name,
        " — ",
        ts[qe(a.settings)].blurb
      ] }),
      qe(a.settings) === "coop" && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", style: { margin: 0 }, children: [
        "Gold and iron keys are shared. ",
        a.settings.lootMode === "round_robin" ? "Items go to the next living teammate with space; the order advances after a successful pickup." : "The player who collects an item keeps it and can share it with a nearby teammate."
      ] }),
      B && a.phase === "lobby" && qe(a.settings) === "coop" && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }, children: [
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
                /* @__PURE__ */ e.jsx("option", { value: 25, children: ea(25) })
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
          v.spectator ? "(Spectator)" : `· ${Z[v.heroClass].icon} ${Z[v.heroClass].name}`,
          !v.spectator && qe(a.settings) !== "coop" && sa(qe(a.settings), a.settings.comp).layout === "teams" && /* @__PURE__ */ e.jsxs(
            "select",
            {
              className: "spd-btn",
              style: { marginLeft: 6, padding: "1px 4px", fontSize: "var(--spd-fs-sm)", borderColor: v.team !== void 0 ? Wl[v.team] : void 0 },
              value: v.team === void 0 ? "" : String(v.team),
              disabled: a.phase !== "lobby" || !(B || v.playerId === s.playerId),
              "aria-label": `Team for ${v.name}`,
              onChange: (R) => s.setTeam(R.target.value === "" ? null : Number(R.target.value), v.playerId),
              children: [
                /* @__PURE__ */ e.jsx("option", { value: "", children: "Auto team" }),
                ql.slice(0, sa(qe(a.settings), a.settings.comp).teamCount).map((R, G) => /* @__PURE__ */ e.jsx("option", { value: G, children: R }, R))
              ]
            }
          )
        ] }),
        /* @__PURE__ */ e.jsxs("span", { style: { fontSize: "var(--spd-fs-sm)", color: v.ready ? "var(--venom-hi)" : "#94a3b8", display: "inline-flex", alignItems: "center", gap: 6 }, children: [
          v.isBot ? "AI Ready" : v.connected ? v.spectator ? "Watching" : v.ready ? "Ready" : "Waiting…" : "Offline",
          B && a.phase === "lobby" && v.isBot && /* @__PURE__ */ e.jsx(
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
        T && !T.spectator && a.phase === "lobby" && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => s.setReady(!T.ready), children: T.ready ? "Cancel Ready" : "Ready Up" }),
        B && a.phase === "lobby" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          a.players.filter((v) => !v.spectator).length < a.settings.maxPlayers && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => s.addBot(), children: "Add Bot" }),
          /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn spd-btn-accent",
              onClick: async () => {
                const v = await s.startGame(!1);
                v.ok ? i() : j(v.error || "Could not start.");
              },
              children: qe(a.settings) === "coop" ? "Start Co-op Dungeon" : `${ts[qe(a.settings)].icon} Start ${ts[qe(a.settings)].name}`
            }
          ),
          a.hasSavedCampaign && /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn",
              onClick: async () => {
                const v = await s.startGame(!0);
                v.ok ? i() : j(v.error || "Could not resume.");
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
            value: u,
            onChange: (v) => m(v.target.value),
            maxLength: 18,
            className: "spd-btn",
            style: { flex: 1 }
          }
        )
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !d, onClick: () => A(5, !0), children: "New party, 5 floors" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", disabled: !d, onClick: () => A(25, !0), children: "The full descent, 25 floors" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", disabled: !d, onClick: () => A(5, !1), children: "Private party" })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", gap: 6, alignItems: "center" }, children: [
        /* @__PURE__ */ e.jsx(
          "input",
          {
            value: h,
            onChange: (v) => b(v.target.value.toUpperCase()),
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
              ea(v.maxDepth),
              " · ",
              v.phase
            ] })
          ] }),
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", onClick: () => O(v.roomCode, v.phase !== "lobby"), children: v.phase === "lobby" ? "Join" : "Spectate" })
        ] }, v.roomCode)) })
      ] })
    ] })
  ] }) });
}, Eo = ({ allies: s, initialTargetId: t, items: l, onGive: d, me: a, onHand: o, getDisplayName: c, getDisplayColor: i, onClose: u }) => {
  const [m, h] = N.useState(s.find((S) => S.id === t)?.id ?? s[0]?.id ?? ""), [b, k] = N.useState(null), [$, y] = N.useState(1), [j, T] = N.useState(!1), [B, A] = N.useState(""), O = l.filter((S) => S.templateId !== "amulet_of_yendor"), v = O.find((S) => S.id === b), R = s.find((S) => S.id === m), G = v?.category === "weapon" ? R?.equipment.weapon : v?.category === "armor" ? R?.equipment.armor : void 0;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: () => {
    j || u();
  }, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (S) => S.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "trade", size: 20 }),
        " Trade with Nearby Teammates"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: j, onClick: u, children: [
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
            h(S.id), A("");
          },
          children: [
            /* @__PURE__ */ e.jsx("span", { style: { display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: S.color } }),
            S.playerName,
            " (",
            Z[S.heroClass].icon,
            ")"
          ]
        },
        S.id
      )) }),
      v ? /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "trade-confirmation", children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          "Give ",
          c(v),
          " to ",
          R?.playerName ?? "your teammate",
          "?"
        ] }),
        G && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
          "Their equipped ",
          v.category,
          ": ",
          c(G)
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
        B && /* @__PURE__ */ e.jsx("p", { role: "alert", className: "spd-hint-line", children: B }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", children: [
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn", disabled: j, onClick: () => {
            k(null), A("");
          }, children: "Cancel" }),
          /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn spd-btn-accent",
              disabled: j || !R || !Number.isSafeInteger($) || $ < 1 || $ > v.quantity,
              onClick: async () => {
                T(!0);
                try {
                  const S = await d(m, v.id, $);
                  !S || S.ok ? u() : A(S.error ?? "The item could not be given.");
                } catch {
                  A("Could not reach the party. Check your connection and try again.");
                } finally {
                  T(!1);
                }
              },
              children: j ? "Sending…" : "Confirm gift"
            }
          ),
          o && a && R && v.category !== "armor" && Math.max(Math.abs(R.x - a.x), Math.abs(R.y - a.y)) <= 1 && /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn",
              disabled: j,
              title: "Put it in their quick slot, ready to use. If their slots are full they are asked first.",
              onClick: async () => {
                T(!0);
                const S = await o(R, v.id).catch(() => ({ ok: !1, error: "Could not reach the party. Check your connection and try again." }));
                T(!1), S.ok ? u() : A(S.error ?? "The item could not be given.");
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
            m && (k(S.id), y(S.stackable ? 1 : S.quantity), A(""));
          },
          children: [
            /* @__PURE__ */ e.jsxs("span", { className: "tw-slot", children: [
              /* @__PURE__ */ e.jsx(Re, { item: S, displayColor: i(S), size: 32 }),
              S.quantity > 1 && /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr spd-badge-qty", children: [
                "×",
                S.quantity
              ] })
            ] }),
            /* @__PURE__ */ e.jsx("strong", { children: c(S) }),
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
  const { title: t, icon: l, intro: d, testId: a, options: o, verb: c, also: i, none: u, onChoose: m, onLater: h } = s, [b, k] = N.useState(null), $ = N.useRef(performance.now()), y = N.useRef(!1), j = N.useRef(null), T = o.map((R) => R.id).join();
  N.useEffect(() => {
    $.current = performance.now(), y.current = !1, k(null), j.current?.focus({ preventScroll: !0 });
  }, [T]);
  const B = (R) => () => {
    const G = performance.now();
    if (!y.current && G - $.current < il) {
      $.current = G;
      return;
    }
    y.current = !0, R();
  }, A = u ? [...o, { id: "", name: u, icon: null, lines: [] }] : o, O = A.find((R) => R.id === b), v = !!(O?.id && i && !i.answered);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-boon-draft tw-lasting", "data-testid": a, role: "dialog", "aria-modal": "true", "aria-label": t, children: [
    /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsxs("h3", { children: [
      /* @__PURE__ */ e.jsx(C, { name: l, size: 18 }),
      " ",
      t
    ] }) }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line tw-lasting-intro", children: d }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-lasting-list", "data-count": o.length, role: "radiogroup", "aria-label": t, children: A.map((R) => /* @__PURE__ */ e.jsxs(
      "button",
      {
        type: "button",
        role: "radio",
        "aria-checked": b === R.id,
        "data-choice": R.id || "none",
        className: `spd-boon-tile tw-lasting-card ${R.id ? "" : "tw-lasting-none"} ${b === R.id ? "is-picked" : ""}`,
        onClick: B(() => k(R.id)),
        children: [
          R.icon && /* @__PURE__ */ e.jsx("span", { className: "tw-lasting-icon", "aria-hidden": "true", children: R.icon }),
          /* @__PURE__ */ e.jsxs("span", { className: "tw-lasting-text", children: [
            /* @__PURE__ */ e.jsx("strong", { children: R.name }),
            R.lines.map((G, S) => /* @__PURE__ */ e.jsx("span", { className: "tw-lasting-line", children: G }, S))
          ] }),
          R.id && /* @__PURE__ */ e.jsx("span", { className: "tw-lasting-mark", "aria-hidden": "true", children: b === R.id ? "✓" : "" })
        ]
      },
      R.id || "none"
    )) }),
    i && /* @__PURE__ */ e.jsx("div", { className: "tw-lasting-also", children: i.ask }),
    /* @__PURE__ */ e.jsxs("div", { className: "tw-lasting-foot", children: [
      /* @__PURE__ */ e.jsx("button", { ref: j, type: "button", className: "spd-btn", "data-autofocus": !0, "data-choice-later": !0, onClick: B(h), children: "Decide later" }),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          type: "button",
          className: "spd-btn spd-btn-accent",
          "data-choice-confirm": !0,
          "aria-disabled": !O || v,
          onClick: B(() => {
            O && !v && m(O.id);
          }),
          children: O ? v ? i.needs : O.id ? c(O.name) : O.name : "Choose one first"
        }
      )
    ] })
  ] }) });
}
const Ro = ({ engine: s, meeting: t, onAnswer: l, onClose: d }) => {
  const a = Ul(t.id), [o, c] = N.useState(null);
  if (!a) return null;
  const i = s.state.hero, u = s.getFloor().depth;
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
      const h = Yl(t.id, m.id, i, i.gold, u), b = o === m.id;
      return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box spd-meeting-option", "data-open": b || void 0, children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "aria-expanded": b, "data-testid": `meeting-${m.id}`, onClick: () => c(b ? null : m.id), children: m.label }),
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--blood-hi)" }, children: "Costs:" }),
          " ",
          Kl(m, t.id, u, i)
        ] }),
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--venom-hi)" }, children: "Gives:" }),
          " ",
          Vl(m, t.id, u, i)
        ] }),
        m.risk && /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("strong", { children: "Unsure:" }),
          " ",
          m.risk
        ] }),
        m.later && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "This will be remembered." }),
        b && /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !!h, "data-testid": `meeting-do-${m.id}`, onClick: () => l(m.id), children: h ?? "Do it. There is no taking it back" })
      ] }, m.id);
    }) })
  ] }) });
};
async function $n(s) {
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
function zs(s) {
  return s.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24);
}
const Bo = ({ found: s, heroClass: t }) => /* @__PURE__ */ e.jsxs("section", { "aria-label": "Relic exhibit", "data-testid": "relic-exhibit", className: "spd-exhibit", children: [
  /* @__PURE__ */ e.jsx("strong", { children: "Relic exhibit" }),
  /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", children: Ql.map((l) => {
    const d = s.includes(l.id);
    return /* @__PURE__ */ e.jsxs("figure", { className: `spd-exhibit-card${d ? "" : " is-missing"}`, children: [
      d && /* @__PURE__ */ e.jsx(Re, { item: zt(l.id, `exhibit_${l.id}`), displayColor: l.color, size: 56 }),
      /* @__PURE__ */ e.jsxs("figcaption", { children: [
        /* @__PURE__ */ e.jsx("strong", { children: d ? l.name : "Empty case" }),
        /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: d ? `${l.place}, ${Ps[l.region].name}` : `Something is missing from ${Ps[l.region].name}.` }),
        d && /* @__PURE__ */ e.jsx("span", { children: l.use }),
        d && qa(l.id, t) && /* @__PURE__ */ e.jsxs("em", { className: "spd-hint-line", children: [
          Z[t].name,
          ": ",
          qa(l.id, t)
        ] })
      ] })
    ] }, l.id);
  }) })
] });
function Ao(s, t) {
  const l = s.toLowerCase(), d = t.toLowerCase(), a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
  return (/fire|ember|burning|cinder|brimstone|flame|blaze/.test(l) || /fire|flame|ember/.test(d)) && (a.add("Fire"), o.add("Frost"), o.add("Water")), (/frost|ice|chill/.test(l) || /frost|ice|frozen/.test(d)) && (a.add("Frost"), o.add("Fire")), (/skeleton|wraith|ghoul|necromancer|zombie|shade|spectral/.test(l) || /undead|bone|spectral/.test(d)) && (a.add("Poison"), a.add("Bleed"), o.add("Fire"), o.add("Arcane")), (/slime|ooze|bog|toxic|spider|scorpion|scorpio/.test(l) || /venom|toxic|acid/.test(d)) && (a.add("Poison"), o.add("Fire")), (/clockwork|golem|automaton|construct|repairer/.test(l) || /metal|stone|clockwork|armor/.test(d)) && (a.add("Bleed"), a.add("Poison"), o.add("Lightning")), (/crab|bog|marsh|water/.test(l) || /wet|water|swamp/.test(d)) && o.add("Lightning"), a.size === 0 && a.add("None"), o.size === 0 && o.add("Physical"), { resistances: [...a], weaknesses: [...o] };
}
const Fo = (s, t) => t ? 3 : 0;
function Po(s, t = [], l = Fo) {
  const d = /* @__PURE__ */ new Set([...s, ...t]), a = new Set(t);
  return Object.keys(vs).map((o) => {
    const c = vs[o], i = Ao(o, c.description);
    return {
      kind: o,
      name: c.name,
      hp: c.maxHp,
      minDmg: c.minDmg,
      maxDmg: c.maxDmg,
      dr: c.dr,
      exp: c.exp,
      isBoss: c.isBoss,
      isElite: c.isElite,
      description: c.description,
      move: ei(o),
      temper: Ga[o] && Zl[Ga[o]],
      resistances: i.resistances,
      weaknesses: i.weaknesses,
      discovered: d.has(o),
      metThisRun: a.has(o),
      known: l(o, d.has(o))
    };
  });
}
function ol(s, t) {
  const l = Po(t.discovered, t.thisRun, t.knowledge), d = s.trim().toLowerCase();
  return l.filter((a) => {
    if (t.onlyDiscovered && !a.discovered) return !1;
    if (!d) return !0;
    if (!a.discovered) return !1;
    const o = [
      a.name,
      a.kind,
      a.description,
      // a search finds nothing the page would not show
      ...a.known >= 3 ? [a.move?.name ?? "", a.move?.text ?? "", a.move?.counter ?? "", ...a.resistances, ...a.weaknesses] : []
    ].join(" ").toLowerCase();
    return d.split(/\s+/).every((c) => o.includes(c));
  });
}
function _o(s, t, l) {
  const d = s.trim() ? Jl(s) : Xl, a = ol(s, { discovered: t, onlyDiscovered: !0, knowledge: l });
  return { rules: d, monsters: a };
}
const Oo = ({ save: s }) => {
  const t = new Set(s.trophies ?? []), l = new Set(s.endlessMilestones ?? []), d = s.memorials ?? [];
  return /* @__PURE__ */ e.jsxs("section", { "aria-label": "Trophies and plaques", "data-testid": "hearth-honours", className: "spd-exhibit", style: { marginTop: 10 }, children: [
    /* @__PURE__ */ e.jsxs("strong", { children: [
      "Trophies (",
      t.size,
      "/",
      Ua.length,
      ")"
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }, children: Ua.map((a) => {
      const o = t.has(a.id);
      return /* @__PURE__ */ e.jsxs("figure", { className: `spd-exhibit-card${o ? "" : " is-missing"}`, "data-trophy": a.id, children: [
        /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", style: { fontSize: 26 }, children: o ? a.icon : "▫️" }),
        /* @__PURE__ */ e.jsxs("figcaption", { children: [
          /* @__PURE__ */ e.jsx("strong", { children: o ? a.name : a.pedestal }),
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: o ? a.lore : "Empty." })
        ] })
      ] }, a.id);
    }) }),
    (l.size > 0 || (s.charterCount ?? 0) > 0) && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsxs("strong", { children: [
        "Abyssal Milestones (",
        l.size,
        "/",
        Ya.length,
        ")"
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }, children: Ya.map((a) => {
        const o = l.has(a.id);
        return /* @__PURE__ */ e.jsxs("figure", { className: `spd-exhibit-card${o ? "" : " is-missing"}`, "data-milestone": a.id, children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", style: { fontSize: 22 }, children: o ? a.icon : "▫️" }),
          /* @__PURE__ */ e.jsxs("figcaption", { children: [
            /* @__PURE__ */ e.jsx("strong", { children: o ? a.name : "Unclaimed" }),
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
    /* @__PURE__ */ e.jsx("ul", { style: { listStyle: "none", margin: 0, padding: 0 }, children: Object.values(si).map((a) => {
      const o = Math.min(a.target, s.weaponMastery?.[a.family] ?? 0);
      return /* @__PURE__ */ e.jsxs("li", { style: { marginTop: 4 }, children: [
        /* @__PURE__ */ e.jsxs("span", { style: { fontWeight: 700, color: o >= a.target ? "var(--venom-hi)" : void 0 }, children: [
          o >= a.target ? "✓ " : "",
          a.name
        ] }),
        " ",
        o,
        "/",
        a.target,
        /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", style: { display: "block" }, children: o >= a.target ? a.lore : a.goalText })
      ] }, a.id);
    }) }),
    /* @__PURE__ */ e.jsx("strong", { children: "Winning runs" }),
    d.length === 0 ? /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Win an expedition and its plaque hangs here." }) : /* @__PURE__ */ e.jsx("ol", { style: { margin: 0, paddingLeft: 20 }, children: d.map((a) => /* @__PURE__ */ e.jsxs("li", { style: { marginTop: 4 }, children: [
      /* @__PURE__ */ e.jsx("strong", { children: a.heroName }),
      a.heroName !== Z[a.heroClass]?.name && `, ${Z[a.heroClass]?.name ?? ""}`,
      " · level ",
      a.level,
      " · ",
      a.score,
      " points · ",
      a.turns,
      " turns",
      /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", style: { display: "block" }, children: [
        [a.weaponName, a.armorName, ...a.relics.map((o) => Ks.get(o)?.name)].filter(Boolean).join(", "),
        " (",
        a.date,
        ")"
      ] })
    ] }, a.id)) })
  ] });
};
function Lo(s) {
  const t = s.code ? ll(s.code) : null;
  return t?.ok ? t.setup : { seed: s.seed, heroClass: s.heroClass, difficulty: s.difficulty, maxDepth: s.maxDepth, challenges: wn(s.challenges), ascension: 0, heroic: !1, bossRush: !1, mystery: !1 };
}
function Mo({ engine: s, onPlay: t }) {
  const [l, d] = N.useState(ni), [a, o] = N.useState(""), c = s.state.config, i = l.find((u) => u.seed === c.seed && u.heroClass === c.heroClass);
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "seed-bookmarks", children: [
    /* @__PURE__ */ e.jsx("strong", { children: "Saved seeds" }),
    /* @__PURE__ */ e.jsxs(
      "form",
      {
        className: "spd-bookmark-form",
        onSubmit: (u) => {
          u.preventDefault(), d(ai({ seed: c.seed, heroClass: c.heroClass, note: a, savedAt: (/* @__PURE__ */ new Date()).toISOString(), difficulty: c.difficulty, maxDepth: c.maxDepth, challenges: c.challenges ?? [], code: vn(c) ? Sn(kn(c)) : void 0 })), o("");
        },
        children: [
          /* @__PURE__ */ e.jsx(
            "input",
            {
              type: "text",
              value: a,
              maxLength: 120,
              onChange: (u) => o(u.target.value),
              placeholder: i?.note || "Why is this one worth coming back to?",
              "aria-label": "Note for this run's seed"
            }
          ),
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn", type: "submit", children: i ? "Update note" : "Save this run's seed" })
        ]
      }
    ),
    l.map((u) => /* @__PURE__ */ e.jsxs("div", { className: "spd-bookmark", children: [
      /* @__PURE__ */ e.jsxs("div", { children: [
        /* @__PURE__ */ e.jsx("strong", { children: u.note || u.seed }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          Z[u.heroClass]?.name ?? u.heroClass,
          " · ",
          ea(u.maxDepth),
          u.difficulty === "hard" ? " · Hard" : "",
          u.challenges.length ? ` · ${u.challenges.length} ${u.challenges.length === 1 ? "omen" : "omens"}` : "",
          u.note ? ` · ${u.seed}` : ""
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", children: [
        t && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => t(Lo(u)), children: "Play" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "aria-label": `Remove ${u.note || u.seed}`, onClick: () => d(ti(u.seed, u.heroClass)), children: "Remove" })
      ] })
    ] }, `${u.seed}|${u.heroClass}`))
  ] });
}
const zo = (s) => s ? s.slice(0, 10) : "";
function Ho(s) {
  return [
    ["Gear", s.finalGear?.join(", ")],
    ["Finds", (s.rareFinds ?? s.notable)?.join(", ")],
    ["Bosses", s.bosses?.map(di).join(", ")],
    ["Origin", s.origin ? ks.get(s.origin)?.name : void 0],
    ["Boon", s.boon ? ci(s.boon)?.name ?? s.boon : void 0],
    ["Omens", [...(s.challenges ?? []).map(Wt), s.heroic ? "Heroic" : "", s.ascension ? `Ascension ${s.ascension}` : ""].filter(Boolean).join(", ")],
    ["Party", s.party?.join(", ")],
    ["Gold", s.goldFound !== void 0 ? `${s.goldFound} found, ${s.goldSpent ?? 0} spent` : void 0],
    ["Damage", s.damageDealt !== void 0 ? `${s.damageDealt} dealt, ${s.damageTaken ?? 0} taken` : void 0],
    ["Mind", s.sanityLow !== void 0 ? `lowest ${s.sanityLow}${s.darkTurns ? `, ${s.darkTurns} turns in the dark` : ""}` : void 0],
    ["At the end", s.conditions?.join(". ")],
    ["Seed", s.seed],
    ["Version", s.party ? void 0 : Cn(s) ?? void 0]
  ].filter((l) => !!l[1]);
}
const Wo = ({ engine: s, history: t, onReplaySeed: l }) => {
  const [d, a] = N.useState({ outcome: "all", sortBy: "date", kind: "all", query: "" }), [o, c] = N.useState([]), [i, u] = N.useState(null), m = li(t, d), h = ii(t), b = [...new Set(t.map(qn))], k = o.map((j) => t.find((T) => T.id === j)), $ = k[0] && k[1] ? ri(k[0], k[1], oi()) : null, y = (j) => j >= 0 ? `+${j}` : `${j}`;
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-archive", "data-testid": "archive", children: [
    h.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-bests", "aria-label": "Personal records", children: h.map((j) => /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
      /* @__PURE__ */ e.jsx("span", { children: j.label }),
      /* @__PURE__ */ e.jsx("strong", { children: j.value }),
      /* @__PURE__ */ e.jsx("small", { className: "spd-hint-line", children: j.run.name ?? Z[j.run.heroClass]?.name ?? "" })
    ] }, j.label)) }),
    h.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Records count ordinary, daily and weekly runs. Challenge, seeded and party runs are listed below on their own." }),
    /* @__PURE__ */ e.jsx(Mo, { engine: s, onPlay: l }),
    t.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-archive-bar", children: [
      /* @__PURE__ */ e.jsxs("select", { "aria-label": "Show runs by outcome", value: d.outcome, onChange: (j) => a({ ...d, outcome: j.target.value }), children: [
        /* @__PURE__ */ e.jsx("option", { value: "all", children: "Every outcome" }),
        /* @__PURE__ */ e.jsx("option", { value: "victory", children: "Ended well" }),
        /* @__PURE__ */ e.jsx("option", { value: "dead", children: "Deaths" })
      ] }),
      b.length > 1 && /* @__PURE__ */ e.jsxs("select", { "aria-label": "Show runs by kind", value: d.kind, onChange: (j) => a({ ...d, kind: j.target.value }), children: [
        /* @__PURE__ */ e.jsx("option", { value: "all", children: "Every kind" }),
        b.map((j) => /* @__PURE__ */ e.jsx("option", { value: j, children: Ka[j] }, j))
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
          j.name ?? Z[j.heroClass]?.name ?? "A delver",
          qn(j) !== "random" && /* @__PURE__ */ e.jsx("span", { className: "spd-run-tag", children: Ka[qn(j)] })
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          Ht(j),
          " · Level ",
          j.level
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          j.outcome === "victory" ? `${j.ending ? Qs(j.ending, j.maxDepth ?? 25).title : "Victory"}, Floor ${j.depth}${j.endless ? " of the Endless Depths" : ""}` : j.cause || `Fell on Floor ${j.depth}`,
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
      /* @__PURE__ */ e.jsx("dl", { children: Ho(j).map(([T, B]) => /* @__PURE__ */ e.jsxs(Ee.Fragment, { children: [
        /* @__PURE__ */ e.jsx("dt", { children: T }),
        /* @__PURE__ */ e.jsx("dd", { children: B })
      ] }, T)) }),
      j.routes && j.routes.length > 0 && /* @__PURE__ */ e.jsxs("details", { className: "spd-run-route", children: [
        /* @__PURE__ */ e.jsx("summary", { children: "Route by floor" }),
        /* @__PURE__ */ e.jsx("ol", { children: j.routes.map((T) => /* @__PURE__ */ e.jsxs("li", { children: [
          /* @__PURE__ */ e.jsxs("strong", { children: [
            "Floor ",
            T.depth
          ] }),
          " ",
          T.turns,
          " turns",
          T.rooms > 1 ? ` · ${T.seen >= T.rooms ? "every room seen" : `skipped ${T.rooms - T.seen} of ${T.rooms} rooms`}` : "",
          T.returns ? ` · came back ${T.returns === 1 ? "once" : `${T.returns} times`}` : "",
          T.finds.length ? ` · found ${T.finds.join(", ")}` : ""
        ] }, T.depth)) })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginTop: 6 }, children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => void $n(j.party || /^(DAILY|WEEKLY)-/.test(j.seed) ? j.seed : Sn(Nt(j))).then((T) => u(T ? j.id : null)), children: i === j.id ? "✓ Copied" : j.party || /^(DAILY|WEEKLY)-/.test(j.seed) ? "Copy seed" : "Copy run code" }),
        l && !j.party && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", title: "The same seed, omens, origin and length again. A chosen seed earns no embers or Ascension.", onClick: () => l(Nt(j)), children: "Replay seed" }),
        /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${o.includes(j.id) ? "spd-btn-accent" : ""}`, "aria-pressed": o.includes(j.id), onClick: () => c((T) => T.includes(j.id) ? T.filter((B) => B !== j.id) : [...T.slice(-1), j.id]), children: o.includes(j.id) ? "✓ Comparing" : "Compare" })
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
  const d = hi(s.state), a = (c, i) => {
    s.debugLean(c), i === "climb" ? (s.beginAmuletAscent(), s.debugConcludeClimb()) : i !== "offer" && s.claimAmuletVictory(i), t();
  }, o = { display: "flex", flexWrap: "wrap", gap: 6, margin: "6px 0" };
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
      pi(s.state) ?? "none"
    ] }),
    /* @__PURE__ */ e.jsxs("div", { style: o, children: [
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => a("flame", "return"), children: fs.rekindled.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => a("dark", "return"), children: fs.long_dark.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => a("rest", "return"), children: fs.last_verse.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => a("balance", "return"), children: fs.tenth_watch.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => a("none", "climb"), children: fs.homecoming.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => a("none", "leave"), children: fs.daylight.title })
    ] }),
    /* @__PURE__ */ e.jsx("div", { style: o, children: ["flame", "dark", "rest", "balance", "none"].map((c) => /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => a(c, "offer"), children: [
      "Crown, ",
      c
    ] }, c)) }),
    /* @__PURE__ */ e.jsx("div", { style: o, children: qo.map((c) => /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => {
      s.debugDie(c), t();
    }, children: [
      "Die: ",
      c
    ] }, c)) }),
    /* @__PURE__ */ e.jsxs("div", { style: o, children: [
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => {
        for (let c = 0; c < 6; c++) mi(Go(c, 3 + c * 2));
        l();
      }, children: "Add six past runs" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => {
        s.debugTrace({ id: `dev-${Date.now()}`, name: "Berit Pike", heroClass: "huntress", depth: 1, slainBy: "gnoll brute" }), l();
      }, children: "Trace on this floor" }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => {
        ui((c) => {
          c.met = [];
        }), l();
      }, children: [
        "Forget traces met (",
        da().met.length,
        ")"
      ] }),
      /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
        xi().length,
        " runs in the archive"
      ] })
    ] })
  ] });
}, Yo = ["sewers", "prison", "caves", "metropolis", "halls"], wt = (s) => Ps[s].name, Kn = (s) => s.length < 2 ? s.join("") : `${s.slice(0, -1).join(", ")} and ${s[s.length - 1]}`;
function Ko(s) {
  const t = ca.get(s);
  return t ? [...t.sold] : Object.entries(ji()).filter(([, l]) => l.has(s)).map(([l]) => l);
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
  const t = Qe[s], l = [], d = ca.get(s), a = gi.get(s), o = na.get(s);
  d ? d.regions.length && l.push(`${Kn(d.regions.map(wt))}: floors, chests, and what foes carry.`) : a ? l.push("boss" in a.source ? "A guardian’s trophy, once a run." : "A hidden reliquary, once a run.") : o ? l.push(`${wt(o.region)}: ${o.place}.`) : Mt.includes(s) ? l.push("Elites, and drawn out of a piece by an arcanist.") : l.push(Vo[s] ?? Qo[t.category] ?? "Somewhere below.");
  const c = Ko(s);
  c.length && l.push(`${d && !d.regions.length ? "Only sold" : "Sold"} by the ${Kn(c.map((i) => qt[i].name.replace(/^The /, "")))}.`);
  for (const i of aa.filter((u) => u.resultTemplateId === s)) l.push(`Alchemy pot: ${Kn(i.ingredients.map((u) => Qe[u]?.name ?? u))}.`);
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
    regions: ca.get(s.templateId)?.regions ?? (na.has(s.templateId) ? [na.get(s.templateId).region] : Yo)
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
  const t = Qa.filter((l) => s.endings[l]);
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-archive", "data-testid": "journal-endings", children: [
    t.map((l) => {
      const d = fs[l], a = s.endings[l];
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
          Z[a.heroClass]?.name ?? "a delver",
          a.first ? `, ${a.first}` : "",
          a.times > 1 ? ` · ${a.times} times since the first telling` : ""
        ] })
      ] }, l);
    }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: t.length === 0 ? "No descent has come to its end yet." : t.length < Qa.length ? "It could have gone another way. What you do on the way down is most of it." : "You have seen it end every way it can." })
  ] });
}, nd = ({ profile: s, now: t }) => {
  const [l, d] = N.useState(""), a = l.trim().toLowerCase(), o = (...b) => !a || b.join(" ").toLowerCase().includes(a), c = /* @__PURE__ */ new Set([...s.craft, ...Object.keys(t?.deeds ?? {})]), i = Object.entries(Zo).filter(([b, k]) => c.has(b) && o(k.name, k.text)), u = [.../* @__PURE__ */ new Set([...s.gear, ...t?.gear ?? []])].map((b) => Lt.get(b) ?? bi.get(b)).filter((b) => !!b).filter((b) => o(b.name, b.text)), m = ed.filter((b) => c.has(b.asks) && !c.has(b.until) && o(b.text)), h = c.size > 0 || s.gear.length > 0 || !!t?.gear.length;
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-archive", "data-testid": "journal-fieldcraft", children: [
    /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Written down once you have seen it for yourself." }),
    h && /* @__PURE__ */ e.jsx("div", { className: "spd-archive-bar", children: /* @__PURE__ */ e.jsx("input", { type: "search", "aria-label": "Search fieldcraft", placeholder: "Search…", value: l, onChange: (b) => d(b.target.value) }) }),
    i.length > 0 && /* @__PURE__ */ e.jsx("strong", { children: "The dungeon" }),
    i.map(([b, k]) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
      /* @__PURE__ */ e.jsx("strong", { children: k.name }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: k.text })
    ] }, b)),
    m.length > 0 && /* @__PURE__ */ e.jsx("strong", { children: "Unresolved" }),
    m.map((b) => /* @__PURE__ */ e.jsx("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: b.text }) }, b.asks)),
    u.length > 0 && /* @__PURE__ */ e.jsx("strong", { children: "Gear, at work" }),
    u.map((b) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
      /* @__PURE__ */ e.jsx("strong", { children: b.name }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        b.text,
        b.drawback ? ` ${b.drawback}` : ""
      ] })
    ] }, b.id)),
    !i.length && !u.length && !m.length && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: h && a ? "Nothing matches." : "Nothing yet." })
  ] });
}, Vn = {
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
  const [t, l] = N.useState(""), [d, a] = N.useState("all"), o = N.useMemo(Xo, []), c = new Set(s), i = t.trim().toLowerCase(), u = o.filter((h) => (d === "all" || h.category === d) && (!i || `${h.name} ${h.where.join(" ")} ${c.has(h.id) ? `${h.text} ${Va.get(h.id)?.name ?? ""}` : ""}`.toLowerCase().includes(i))), m = Object.keys(Vn).filter((h) => o.some((b) => b.category === h));
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-archive", "data-testid": "journal-compendium", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
      o.filter((h) => c.has(h.id)).length,
      " of ",
      o.length,
      " held. What an item does is written in once you have had one; where to look is not a secret."
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-archive-bar", children: [
      /* @__PURE__ */ e.jsx("input", { type: "search", "aria-label": "Search items", placeholder: "Name, place, merchant…", value: t, onChange: (h) => l(h.target.value) }),
      /* @__PURE__ */ e.jsxs("select", { "aria-label": "Kind of item", value: d, onChange: (h) => a(h.target.value), children: [
        /* @__PURE__ */ e.jsx("option", { value: "all", children: "Everything" }),
        m.map((h) => /* @__PURE__ */ e.jsx("option", { value: h, children: Vn[h] }, h))
      ] })
    ] }),
    u.map((h) => {
      const b = c.has(h.id), k = Va.get(h.id);
      return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, borderColor: b ? h.color : void 0 }, children: [
        /* @__PURE__ */ e.jsx("strong", { children: h.name }),
        " ",
        /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          Vn[h.category],
          h.tier ? `, tier ${h.tier}` : "",
          b ? "" : ", not yet held"
        ] }),
        b && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: h.text }),
        b && k && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { children: k.name }),
          ": ",
          k.text,
          k.drawback ? ` ${k.drawback}` : ""
        ] }),
        h.where.map(($) => /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: /* @__PURE__ */ e.jsx("i", { children: $ }) }, $))
      ] }, h.id);
    }),
    !u.length && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Nothing matches." })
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
}, un = {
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
}, as = {
  all: { label: "All", has: () => !0 },
  gear: { label: "Gear", has: (s) => yn(s) },
  magic: { label: "Magic", has: (s) => s.category === "wand" || s.category === "scroll" || s.category === "potion" },
  other: { label: "Supplies", has: (s) => !yn(s) && !["wand", "scroll", "potion"].includes(s.category) }
}, Ct = 300, St = 2, $t = ({ items: s, value: t, onPick: l, label: d }) => {
  const a = Object.keys(as).filter((o) => o === "all" || s.some(as[o].has));
  return a.length < 3 ? null : /* @__PURE__ */ e.jsx("div", { className: "spd-mk-chips", role: "group", "aria-label": d, children: a.map((o) => /* @__PURE__ */ e.jsxs("button", { className: `spd-chip-btn ${t === o ? "active" : ""}`, "aria-pressed": t === o, onClick: () => l(o), children: [
    as[o].label,
    " ",
    s.filter(as[o].has).length
  ] }, o)) });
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
  const [a, o] = N.useState("wares"), [c, i] = N.useState(null), [u, m] = N.useState(/* @__PURE__ */ new Set()), [h, b] = N.useState(null), [k, $] = N.useState(null), [y, j] = N.useState(null), [T, B] = N.useState(null), [A, O] = N.useState("all"), [v, R] = N.useState("all"), [G, S] = N.useState(""), [_, W] = N.useState(null), Y = N.useRef(null), V = s.getFloor(), F = s.state.hero, M = F.gold, f = fi(V), z = qt[f.kind], ye = s.evalCtx, U = (r) => `${s.getDisplayName(r)}${r.quantity > 1 ? ` ×${r.quantity}` : ""}`, ie = [...V.buyback ?? []].reverse(), Be = s.getShopServices(), re = V.shopHaggled ?? "none", xe = yi(F), de = s.packCapacity() - Jn(F.inventory), H = (r, x) => r ? W(x) : x.go();
  N.useEffect(() => {
    const r = Y.current;
    !r || r.gold === M || (Y.current = null, j({ text: r.text, tone: "good", undo: r.undo }));
  }, [M]);
  const ve = N.useRef(null);
  N.useEffect(() => {
    document.activeElement === document.body && ve.current?.focus({ preventScroll: !0 });
  });
  const J = (r, x, w, D) => {
    if (Y.current = { text: w, undo: D, gold: M }, j(null), t) t(r);
    else {
      const L = x();
      if (L === !1 || typeof L == "object" && L !== null && "ok" in L && !L.ok) {
        Y.current = null;
        const ne = s.state.log[s.state.log.length - 1];
        j({ text: ne?.text ?? "That did not go through.", tone: "bad" });
      } else s.state.hero.gold === M && (Y.current = null, j({ text: w, tone: "good", undo: D }));
    }
    d();
  }, Ae = Rt(F, ye), Fe = (r, x) => {
    const w = V.shopItems.indexOf(r), D = r.item.id, L = x ? Ws(x, f.kind) * Math.max(1, x.quantity) : 0;
    H(r.price >= Ct || !!(x && gs(x) && Gn(cn(x)) >= St), {
      title: `Buy ${U(r.item)}?`,
      lines: [`You pay ${r.price}g${L ? `, less ${L}g for ${U(x)}` : ""}.`, `Your purse: ${M}g → ${M - r.price + L}g.`, ...r.item.cursed ? ["It is cursed: once worn, it stays on until the curse is lifted."] : []],
      yes: `Buy · ${r.price - L}g`,
      go: () => J(
        { type: "buy_shop", index: w, itemId: D, ...x ? { tradeInId: x.id } : {} },
        () => s.buyShopItem(w, D, x?.id),
        `Bought ${U(r.item)} for ${r.price}g${x ? `, trading in ${U(x)}` : ""}.`
      )
    });
  }, He = (r) => {
    const x = r.item, w = s.evaluateItem(x), D = r.price - M, L = at(F, V, r, M), ne = Ti(V, x.id), I = L !== null && D <= 0, K = I && Ae && !at(F, V, r, M, Ae) ? Ae : null, fe = K ? Ws(K, f.kind) * Math.max(1, K.quantity) : 0, be = c === x.id || !!r.showpiece, rs = ms(x);
    return /* @__PURE__ */ e.jsxs(
      "li",
      {
        className: `spd-mk-ware ${r.showpiece ? "spd-mk-show" : ""} ${r.isDeal ? "spd-mk-deal" : ""} ${D > 0 ? "spd-mk-short" : ""}`,
        style: ns(x),
        children: [
          /* @__PURE__ */ e.jsxs("button", { className: "spd-mk-ware-main", "aria-expanded": be, disabled: r.showpiece, onClick: () => i(be ? null : x.id), children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-icon-well", style: { borderColor: rs ? os[rs].color : s.getItemDisplayColor(x) }, children: /* @__PURE__ */ e.jsx(Re, { item: x, displayColor: s.getItemDisplayColor(x), size: r.showpiece ? 40 : 28 }) }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
              r.showpiece && /* @__PURE__ */ e.jsx("span", { className: "spd-mk-ribbon", children: "Showpiece · one of a kind" }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-shop-name", children: [
                /* @__PURE__ */ e.jsx("strong", { className: "spd-rar-name", children: U(x) }),
                " ",
                /* @__PURE__ */ e.jsx(qs, { item: x, compact: !r.showpiece }),
                r.isDeal && /* @__PURE__ */ e.jsx("span", { className: "spd-deal-tag", children: "Marked down" }),
                x.cursed && /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-cursed", children: [
                  /* @__PURE__ */ e.jsx(C, { name: "skull", size: 12 }),
                  " Cursed"
                ] }),
                gs(x) && /* @__PURE__ */ e.jsx(Xn, { verdict: w.verdict }),
                gs(x) && /* @__PURE__ */ e.jsx(Di, { mates: Pt(F, x) })
              ] }),
              !be && (w.deltas.some((Le) => Le.dir !== 0 && Le.vs !== void 0) ? /* @__PURE__ */ e.jsx(ld, { deltas: w.deltas }) : /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line spd-mk-one", children: x.description })),
              !r.showpiece && /* @__PURE__ */ e.jsx("span", { className: "spd-mk-cue", "aria-hidden": "true", children: be ? "Hide details ▴" : "Details ▾" })
            ] })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-buy", children: [
            /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: `spd-btn ${L && !K ? "" : "spd-btn-accent"}`,
                disabled: !!L && !K,
                "aria-label": K ? `Trade in ${U(K)} for ${U(x)}` : `Buy ${U(x)} for ${r.price} gold`,
                onClick: () => Fe(r, K ?? void 0),
                children: [
                  r.originalPrice && r.originalPrice > r.price ? /* @__PURE__ */ e.jsxs("s", { children: [
                    r.originalPrice,
                    "g"
                  ] }) : null,
                  " ",
                  K ? `Trade · ${r.price - fe}g` : `${D > 0 ? "" : "Buy · "}${r.price}g`
                ]
              }
            ),
            D > 0 && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "Need ",
              D,
              "g more"
            ] }),
            r.held && /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Held for you" }),
            D > 0 && ne !== null && ne <= M && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-sm", title: dn.hold.text, onClick: () => J({ type: "shop_service", service: "hold", itemId: x.id, price: ne }, () => s.useShopService({ service: "hold", itemId: x.id, price: ne }), `${U(x)} is held for you.`), children: [
              "Hold · ",
              ne,
              "g"
            ] }),
            K && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "Bag full: trades in ",
              U(K)
            ] }),
            I && !K && /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: x.templateId === "pack_strap" ? "Bag and pouches are at their largest" : _t(x) ? "Pouch full" : "Gear bag full" })
          ] }),
          be && /* @__PURE__ */ e.jsx("div", { className: "spd-mk-detail", children: /* @__PURE__ */ e.jsx(Zn, { engine: s, item: x, evaluation: w, headless: !0, coop: !!t }) })
        ]
      },
      x.id
    );
  }, Pe = V.shopItems.some((r) => as[A].has(r.item)) ? as[A].has : as.all.has, te = V.shopItems.filter((r) => Pe(r.item)), _e = te.filter((r) => r.showpiece), ls = te.filter((r) => !r.showpiece && !r.staple), We = te.filter((r) => r.staple), Ce = F.inventory.map((r) => {
    const x = Fs(r), w = x ?? vi(F, r, ye), D = s.evaluateItem(r), L = Ws(r, f.kind);
    return { it: r, refusal: x, guard: w, ev: D, unit: L, price: L * Math.max(1, r.quantity), extra: z.trade.includes(r.category), junk: !!r.junk || D.verdict === "junk" };
  }), Ge = (r, x, w) => {
    t ? t({ type: "item_mark", itemId: r.id, mark: x, on: w }) : s.setItemMark(r.id, x, w), d();
  }, Je = (r) => r.junk && !r.guard ? 0 : gs(r.it) ? r.guard ? 2 : 1 : 3;
  Ce.sort((r, x) => Je(r) - Je(x) || x.price - r.price);
  const we = Ce.filter((r) => r.junk && !r.guard), ke = Ce.filter((r) => !r.guard && !r.junk && r.ev.verdict === "inferior" && !(r.it.affixes?.length || r.it.enchant || r.it.glyph || r.it.edges?.length || r.it.socketedRune)), is = Ce.some((r) => as[v].has(r.it)) ? as[v].has : as.all.has, Ne = G.trim().toLowerCase(), Te = Ce.filter((r) => is(r.it) && (!Ne || U(r.it).toLowerCase().includes(Ne))), ce = (r) => r.reduce((x, w) => x + w.price, 0), pe = Ce.filter((r) => u.has(r.it.id) && !r.guard), ge = (r, x) => {
    const w = r.map((I) => I.it.id), D = r.filter((I) => gs(I.it) && Gn(cn(I.it)) >= St && I.ev.verdict !== "junk"), L = r.filter((I) => I.ev.verdict === "upgrade" || I.ev.verdict === "potential"), ne = r.filter((I) => I.it.favorite);
    H(D.length + L.length + ne.length > 0, {
      title: r.length === 1 ? `Sell ${U(r[0].it)}?` : `Sell ${r.length} items?`,
      lines: [
        ...D.length ? [`${D.slice(0, 4).map((I) => `${os[cn(I.it)].name}: ${U(I.it)}`).join(", ")}${D.length > 4 ? ` and ${D.length - 4} more` : ""}.`] : [],
        ...L.length ? [`${L.slice(0, 4).map((I) => U(I.it)).join(", ")}${L.length > 4 ? ` and ${L.length - 4} more` : ""} may be better than what you wear.`] : [],
        ...ne.length ? ["It is one of your favourites."] : [],
        `You get ${ce(r)}g. It stays under Buy back at that price for as long as you are on this floor.`
      ],
      yes: `Sell · +${ce(r)}g`,
      go: () => Se(r, w, x)
    });
  }, Se = (r, x, w) => {
    m(/* @__PURE__ */ new Set()), J({ type: "sell_items", itemIds: x, bulk: w }, () => s.sellItems(x, w), `Sold ${r.length === 1 ? U(r[0].it) : `${r.length} items`} for ${ce(r)}g.`, x);
  }, Oe = (r, x) => {
    r.forEach((w, D) => {
      D === r.length - 1 ? J({ type: "buyback", itemId: w }, () => s.buyBackItem(w), x) : t ? t({ type: "buyback", itemId: w }) : s.buyBackItem(w);
    });
  }, Ue = (r, x, w, D, L = D?.sanity ?? 0) => {
    const I = et(r, V).find((fe) => fe.id === k), K = r === "transmute" || r === "barter";
    H(x >= Ct || L > 0 || K, {
      title: `${dn[r].name}${D ? `: ${U(D.item)}` : ""}?`,
      lines: [
        dn[r].text,
        ...D && !K ? [ds(r, D)] : [],
        ...I ? [`${I.name}. ${I.text}`] : [],
        ...x ? [`Your purse: ${M}g → ${M - x}g.`] : [],
        ...L ? [`Your sanity: ${Math.round(xe)} → ${Math.round(xe - L)}. No gold.`] : [],
        ...K ? ["There is no buying it back."] : []
      ].filter(Boolean),
      yes: L ? `Agree · −${L} sanity` : `Agree · ${x}g`,
      go: () => J(
        { type: "shop_service", service: r, price: x, ...D ? { itemId: D.item.id } : {}, ...I ? { enchant: I.id } : {} },
        () => s.useShopService({ service: r, price: x, itemId: D?.item.id, enchant: I?.id }),
        w
      )
    });
  }, ds = (r, x) => {
    const w = x.item;
    if (r === "temper") return s.isItemIdentified(w) ? [`+${w.level} → +${w.level + 1}`, ...At(s.state.hero, w)].join(" · ") : "one level better, whatever it is";
    if (r === "enchant") {
      const D = w.category === "armor" ? w.glyph : w.enchant;
      return D ? `replaces ${D}` : "plain";
    }
    if (r === "edge") return w.edges?.length ? `${w.edges.length} of ${Ja.services.edge.most} edges` : "no edge yet";
    if (r === "charge") return `${w.charges ?? 0} of ${w.maxCharges} charges${Ft(s.state.hero, w) ? ", and gathering" : ""}`;
    if (r === "imbue") {
      const D = k ? st(w, k) : void 0;
      return D ? `gains ${D.name}: ${D.text}${D.drawback ? ` Price: ${D.drawback}` : ""}` : "";
    }
    if (r === "extract") return `${w.socketedRune} rune`;
    if (r === "recast") {
      const D = Ei(w, V);
      return D?.innate ? `becomes ${D.name}. ${D.innate.name}: ${D.innate.text}` : "";
    }
    if (r === "attune") return w.socketedRune ? `replaces the ${w.socketedRune} rune` : "no rune yet";
    if (r === "transmute" || r === "barter") {
      const D = cn(w), L = ["common", "uncommon", "rare", "epic", "legendary", "mythic"][Gn(D) + 1];
      return r === "transmute" ? `for another ${os[D].name} ${w.category}` : `for ${L === "epic" ? "an" : "a"} ${os[L].name} ${w.category}`;
    }
    if (r === "rework") {
      const D = Ri(w);
      return D ? `${D.icon} ${D.name}: ${D.text}` : "";
    }
    return r === "uncurse" || r === "bargain" || r === "unname" ? "cursed" : "unidentified";
  }, De = [
    ["wares", "Buy", String(V.shopItems.length)],
    ["services", "Services", null],
    ["sell", "Sell", we.length ? `${we.length} junk` : null],
    ["buyback", "Buy back", String(ie.length)]
  ], Xe = (r) => {
    if (r.ctrlKey || r.metaKey || r.altKey) return;
    if (_) {
      if (r.key !== "Escape") return;
      W(null), r.preventDefault(), r.stopPropagation();
      return;
    }
    if (r.target.tagName === "INPUT" && r.target.type === "search") {
      r.key !== "Escape" && r.stopPropagation();
      return;
    }
    const x = De.findIndex(([w]) => w === a);
    if (r.key === "ArrowDown" || r.key === "ArrowUp") Ii(r.currentTarget, r.key === "ArrowDown" ? 1 : -1);
    else if (r.key === "ArrowRight" || r.key === "ArrowLeft") {
      const w = De[(x + (r.key === "ArrowRight" ? 1 : De.length - 1)) % De.length][0];
      o(w), r.currentTarget.querySelector(`[data-tab="${w}"]`)?.focus();
    } else if (/^[1-4]$/.test(r.key)) o(De[Number(r.key) - 1][0]);
    else return;
    r.preventDefault(), r.stopPropagation();
  };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { ref: ve, tabIndex: -1, className: "spd-modal spd-shop-modal spd-mk", style: { "--mk": z.tint }, onClick: (r) => r.stopPropagation(), onKeyDown: Xe, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(C, { name: td[f.kind], size: 20 }),
        " ",
        z.name
      ] }),
      /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-purse", title: t ? "The party's purse" : "Your purse", children: [
        /* @__PURE__ */ e.jsx(C, { name: "gold", size: 16 }),
        " ",
        /* @__PURE__ */ e.jsx(ki, { value: M })
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-mk-greeting", children: z.greeting }),
    V.merchant?.word && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", "data-testid": "merchant-word", children: V.merchant.word === "bad" ? "📒 They have heard you take what is not yours: prices are a tenth higher." : "🤝 They have heard well of you: prices are a little lower." }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-tabs", role: "tablist", "aria-label": "Merchant", children: De.map(([r, x, w]) => /* @__PURE__ */ e.jsxs("button", { role: "tab", "data-tab": r, "aria-selected": a === r, tabIndex: a === r ? 0 : -1, className: `tw-tab ${a === r ? "active" : ""}`, onClick: () => o(r), children: [
      x,
      w !== null && /* @__PURE__ */ e.jsx("span", { className: "tw-tab-n", children: w })
    ] }, r)) }),
    /* @__PURE__ */ e.jsx("div", { className: `spd-mk-note ${y ? `spd-mk-note-${y.tone}` : ""}`, role: "status", children: y ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsxs("span", { children: [
        /* @__PURE__ */ e.jsx(C, { name: y.tone === "good" ? "check" : "warning", size: 14 }),
        " ",
        y.text
      ] }),
      y.undo && y.undo.every((r) => V.buyback?.some((x) => x.item.id === r)) && /* @__PURE__ */ e.jsx("button", { className: "spd-chip-btn", onClick: () => Oe(y.undo, "Sale undone."), children: "Undo" })
    ] }) : /* @__PURE__ */ e.jsxs("span", { children: [
      "Bag ",
      Jn(F.inventory),
      "/",
      s.packCapacity(),
      de <= 0 ? " · full" : "",
      z.tradeText ? ` · pays extra for ${z.tradeText}` : "",
      !t && s.getMerchantReputation().discountPct > 0 ? ` · Loyalty −${s.getMerchantReputation().discountPct}%` : ""
    ] }) }),
    _ && /* @__PURE__ */ e.jsx("div", { className: "spd-mk-confirm", role: "alertdialog", "aria-label": _.title, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-confirm-card", children: [
      /* @__PURE__ */ e.jsx("h4", { children: _.title }),
      _.lines.map((r) => /* @__PURE__ */ e.jsx("p", { children: r }, r)),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-confirm-row", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => W(null), children: "Cancel" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", autoFocus: !0, onClick: () => {
          W(null), _.go();
        }, children: _.yes })
      ] })
    ] }) }),
    a === "wares" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsx($t, { items: V.shopItems.map((r) => r.item), value: A, onPick: O, label: "Show wares" }),
      V.shopItems.length === 0 && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
        "The tables are bare. ",
        z.services.includes("restock") ? "Ask for new wares under Services." : ""
      ] }),
      _e.length > 0 && /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-list", children: _e.map(He) }),
      ls.length > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("h4", { className: "spd-mk-h", children: "On the tables" }),
        /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-list", children: ls.map(He) })
      ] }),
      We.length > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("h4", { className: "spd-mk-h", children: "Supplies" }),
        /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-list", children: We.map(He) })
      ] }),
      V.shopItems.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-haggle", children: [
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            disabled: re !== "none",
            onClick: () => {
              Y.current = null, j(null), t ? t({ type: "haggle" }) : s.haggleShop(), d();
            },
            children: re === "none" ? "Haggle" : re === "success" ? "Prices down 20%" : "Prices up 10%"
          }
        ),
        re === "none" && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          "One try. ",
          Math.round(Ja.buy.haggleChance * 100),
          "%: everything here 20% cheaper. Otherwise 10% dearer."
        ] })
      ] }),
      !t && Ni.has(f.kind) && /* @__PURE__ */ e.jsxs("section", { className: "spd-mk-service spd-mk-boxes", children: [
        /* @__PURE__ */ e.jsxs("header", { className: "spd-mk-service-head", children: [
          /* @__PURE__ */ e.jsx(C, { name: "help", size: 22 }),
          " ",
          /* @__PURE__ */ e.jsx("b", { children: "Sealed boxes" })
        ] }),
        /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Gear you can’t see until it is yours, or a Mythic Awakening Spark. One of each to a customer." }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-mk-row", children: Object.keys(Xa).map((r) => {
          const x = Xa[r];
          return /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn",
              disabled: Za(F, V, r) !== null,
              title: Za(F, V, r) ?? x.description,
              onClick: () => H(!0, {
                title: `Open the ${x.name}?`,
                lines: [x.description, `Your purse: ${M}g → ${M - x.cost}g.`, "What is inside is yours, wanted or not."],
                yes: `Open · ${x.cost}g`,
                go: () => {
                  const w = s.gambleCurioChest(r);
                  j(w.ok && w.item ? { text: w.isSpark ? `Jackpot! Won ${U(w.item)}!` : `Won ${U(w.item)}.`, tone: "good" } : { text: w.reason ?? "Could not open it.", tone: "bad" }), d();
                }
              }),
              children: f.wagers?.includes(r) ? `${x.name} · opened` : `${x.name} · ${x.cost}g`
            },
            r
          );
        }) })
      ] })
    ] }),
    a === "services" && /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-services", children: [
      F.edgeOffer && /* @__PURE__ */ e.jsxs("p", { className: "spd-mk-edge", children: [
        "Your gear is ready for a new edge. ",
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", onClick: l, children: "Choose it" })
      ] }),
      Be.map((r) => {
        const x = dn[r.id];
        if (wi.has(r.id)) {
          const I = r.from ?? 0, K = r.refusal ?? (M < I ? `Need ${I - M}g more` : null);
          return /* @__PURE__ */ e.jsx("section", { className: "spd-mk-service", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-service-head", children: [
            /* @__PURE__ */ e.jsx(C, { name: un[r.id], size: 22 }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
              /* @__PURE__ */ e.jsx("strong", { children: x.name }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: K ?? x.text })
            ] }),
            /* @__PURE__ */ e.jsx(
              "button",
              {
                className: `spd-btn ${K ? "" : "spd-btn-accent"} ${r.sanity ? "spd-mk-mind" : ""}`,
                disabled: K !== null,
                "aria-label": `${x.name}${r.sanity ? ` for ${r.sanity} sanity` : I ? ` for ${I} gold` : ""}`,
                onClick: () => Ue(r.id, I, `${x.name}: done.`, void 0, r.sanity),
                children: r.refusal ? "—" : r.sanity ? `−${r.sanity} sanity` : I ? `${I}g` : "Take it"
              }
            )
          ] }) }, r.id);
        }
        if (r.id === "restock") {
          const I = r.from ?? 0;
          return /* @__PURE__ */ e.jsxs("section", { className: "spd-mk-service", children: [
            /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-service-head", children: [
              /* @__PURE__ */ e.jsx(C, { name: un[r.id], size: 22 }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
                /* @__PURE__ */ e.jsx("strong", { children: x.name }),
                /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: x.text })
              ] }),
              /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${M >= I ? "spd-btn-accent" : ""}`, disabled: M < I, onClick: () => {
                Ue("restock", I, `New wares on the tables for ${I}g.`), o("wares");
              }, children: [
                I,
                "g"
              ] })
            ] }),
            M < I && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "Need ",
              I - M,
              "g more"
            ] })
          ] }, r.id);
        }
        if (r.id === "scout") {
          const I = r.from ?? 0;
          return /* @__PURE__ */ e.jsxs("section", { className: "spd-mk-service", children: [
            /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-service-head", children: [
              /* @__PURE__ */ e.jsx(C, { name: un[r.id], size: 22 }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
                /* @__PURE__ */ e.jsx("strong", { children: x.name }),
                /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: x.text })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-mk-scout", children: Ci.map((K) => f.scouted?.[K] ? /* @__PURE__ */ e.jsx("span", { className: "spd-mk-report", children: f.scouted[K] }, K) : /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: `spd-btn ${M >= I ? "spd-btn-accent" : ""}`,
                disabled: M < I,
                onClick: () => J({ type: "shop_service", service: "scout", enchant: K, price: I }, () => s.useShopService({ service: "scout", enchant: K, price: I }), "Report bought."),
                children: [
                  { danger: "Its dangers", prize: "Its prizes", way: "The way through" }[K],
                  " · ",
                  I,
                  "g"
                ]
              },
              K
            )) })
          ] }, r.id);
        }
        const w = h === r.id, D = et(r.id, V), L = D.find((I) => I.id === k), ne = D.length ? r.targets.filter((I) => L && (L.slot === "any" || L.slot === I.item.category)) : r.targets;
        return /* @__PURE__ */ e.jsxs("section", { className: `spd-mk-service ${w ? "active" : ""}`, children: [
          /* @__PURE__ */ e.jsxs("button", { className: "spd-mk-service-head", "aria-expanded": w, disabled: !r.targets.length, onClick: () => b(w ? null : r.id), children: [
            /* @__PURE__ */ e.jsx(C, { name: un[r.id], size: 22 }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
              /* @__PURE__ */ e.jsx("strong", { children: x.name }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: x.text })
            ] }),
            /* @__PURE__ */ e.jsx("span", { className: `spd-mk-from ${r.from !== null && r.from > M ? "spd-mk-poor" : ""}`, children: r.from === null ? r.targets[0]?.refusal ? "not now" : "nothing to do" : r.sanity ? `−${r.sanity} sanity` : r.from === 0 ? "no gold" : `from ${r.from}g` })
          ] }),
          w && D.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-mk-enchants", role: "group", "aria-label": `${x.name}: choose one`, children: D.map((I) => /* @__PURE__ */ e.jsxs("button", { className: `spd-mk-enchant ${k === I.id ? "active" : ""}`, "aria-pressed": k === I.id, onClick: () => $(I.id), children: [
            /* @__PURE__ */ e.jsx("strong", { children: I.name }),
            " ",
            /* @__PURE__ */ e.jsxs("span", { children: [
              I.slot === "any" ? "" : `${I.slot} · `,
              I.text
            ] })
          ] }, I.id)) }),
          w && ne.length > 0 && /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-targets", children: ne.map((I) => {
            const K = L !== void 0 && Si(r.id, I.item, L.id), fe = I.refusal ?? (K ? "It already carries that." : r.id === "imbue" && L && !st(I.item, L.id) ? "Nothing of that kind fits it." : M < I.price ? `Need ${I.price - M}g more` : null);
            return /* @__PURE__ */ e.jsxs("li", { className: "spd-mk-target", style: ns(I.item), children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Re, { item: I.item, displayColor: s.getItemDisplayColor(I.item), size: 24 }) }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
                /* @__PURE__ */ e.jsxs("span", { className: "spd-rar-name", children: [
                  U(I.item),
                  I.worn ? " (worn)" : ""
                ] }),
                /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: fe ?? ds(r.id, I) })
              ] }),
              /* @__PURE__ */ e.jsx(
                "button",
                {
                  className: `spd-btn ${fe ? "" : "spd-btn-accent"}`,
                  disabled: !!fe,
                  "aria-label": `${x.name} ${U(I.item)} for ${I.sanity ? `${I.sanity} sanity` : `${I.price} gold`}`,
                  onClick: () => Ue(r.id, I.price, `${x.name}: ${U(I.item)}, ${I.price}g.`, I),
                  children: I.sanity ? `−${I.sanity} sanity` : I.price ? `${I.price}g` : "Agree"
                }
              )
            ] }, I.item.id);
          }) })
        ] }, r.id);
      }),
      !t && /* @__PURE__ */ e.jsxs("section", { className: "spd-mk-service", children: [
        /* @__PURE__ */ e.jsxs("header", { className: "spd-mk-service-head", children: [
          /* @__PURE__ */ e.jsx(C, { name: "salvage", size: 22 }),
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
          Gs,
          " Scrap to reinforce gear (+1 up to +",
          nt,
          "), or ",
          Us,
          " Arcane Dust to change one property for another of its kind (twice an item at most)."
        ] }),
        /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-targets", children: [F.equipment.weapon, F.equipment.armor, ...F.inventory.filter((r) => r.category === "weapon" || r.category === "armor")].filter((r) => !!r).slice(0, 6).map((r) => {
          const x = (F.salvageMaterials?.scrap ?? 0) >= Gs && r.level < nt, w = (F.salvageMaterials?.arcaneDust ?? 0) >= Us && s.isItemIdentified(r) && $i(r) === null;
          return /* @__PURE__ */ e.jsxs("li", { className: "spd-mk-target", children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Re, { item: r, displayColor: s.getItemDisplayColor(r), size: 22 }) }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-mk-ware-text", children: U(r) }),
            /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: "spd-btn",
                disabled: !x,
                onClick: () => {
                  s.craftReinforceWithScrap(r.id), d();
                },
                children: [
                  "Reinforce · ",
                  Gs,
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
                  s.craftRerollAffixes(r.id), d();
                },
                children: [
                  "Retune · ",
                  Us,
                  " Dust"
                ]
              }
            )
          ] }, r.id);
        }) })
      ] })
    ] }),
    a === "buyback" && /* @__PURE__ */ e.jsxs("ul", { className: "spd-mk-list", children: [
      ie.length === 0 && /* @__PURE__ */ e.jsx("li", { className: "spd-hint-line", children: "Nothing sold here yet. What you sell waits here at the price you got for it." }),
      ie.map((r) => /* @__PURE__ */ e.jsxs("li", { className: "spd-mk-target", style: ns(r.item), children: [
        /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Re, { item: r.item, displayColor: s.getItemDisplayColor(r.item), size: 24 }) }),
        /* @__PURE__ */ e.jsx("span", { className: "spd-mk-ware-text", children: /* @__PURE__ */ e.jsxs("span", { className: "spd-rar-name", children: [
          U(r.item),
          " ",
          /* @__PURE__ */ e.jsx(qs, { item: r.item, compact: !0 })
        ] }) }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: M < r.price, onClick: () => Oe([r.item.id], `Bought back ${U(r.item)} for ${r.price}g.`), children: [
          "Buy back · ",
          r.price,
          "g"
        ] })
      ] }, r.item.id))
    ] }),
    a === "sell" && (F.inventory.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Your backpack has nothing to sell." }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-sell-tools", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !we.length, onClick: () => ge(we, !0), children: we.length ? `Sell all junk (${we.length}) · +${ce(we)}g` : "No junk to sell" }),
        ke.length > 0 && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", title: "Weaker than what you wear, and with no property of its own. Nothing is sold until you say so.", onClick: () => m(/* @__PURE__ */ new Set([...u, ...ke.map((r) => r.it.id)])), children: [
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
        /* @__PURE__ */ e.jsx($t, { items: F.inventory, value: v, onPick: R, label: "Show items" }),
        F.inventory.length > 8 && /* @__PURE__ */ e.jsx("input", { type: "search", className: "spd-mk-find", placeholder: "Find an item", "aria-label": "Find an item to sell", value: G, onChange: (r) => S(r.target.value) })
      ] }),
      Te.length === 0 && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Nothing you carry matches." }),
      /* @__PURE__ */ e.jsx("ul", { className: "spd-sell-list", "aria-label": "Items to sell", children: Te.map(({ it: r, refusal: x, guard: w, ev: D, unit: L, price: ne, extra: I, junk: K }) => /* @__PURE__ */ e.jsxs("li", { className: `spd-sell-row ${u.has(r.id) ? "selected" : ""} ${w ? "spd-sell-guarded" : ""}`, style: ns(r), children: [
        /* @__PURE__ */ e.jsx("label", { className: "spd-sell-pick", children: /* @__PURE__ */ e.jsx(
          "input",
          {
            type: "checkbox",
            checked: u.has(r.id) && !w,
            disabled: !!w,
            onChange: () => {
              const fe = new Set(u);
              fe.delete(r.id) || fe.add(r.id), m(fe);
            },
            "aria-label": `Select ${U(r)}`
          }
        ) }),
        /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Re, { item: r, displayColor: s.getItemDisplayColor(r), size: 22 }) }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-row-main", "aria-expanded": T === r.id, "aria-label": `About ${U(r)}`, onClick: () => B(T === r.id ? null : r.id), children: [
          /* @__PURE__ */ e.jsx("span", { className: "spd-row-name spd-rar-name", children: U(r) }),
          /* @__PURE__ */ e.jsxs("span", { className: "spd-row-sub", children: [
            /* @__PURE__ */ e.jsx(qs, { item: r, compact: !0 }),
            " ",
            /* @__PURE__ */ e.jsx(Xn, { verdict: K && D.verdict !== "junk" ? "junk" : D.verdict }),
            I ? /* @__PURE__ */ e.jsx("span", { className: "spd-mk-up", title: `${z.name}s pay extra for this`, children: "▲ pays extra" }) : null,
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
              className: `spd-chip-btn ${r.junk ? "active" : ""}`,
              "aria-pressed": !!r.junk,
              "aria-label": `Mark ${U(r)} for sale later`,
              title: r.locked ? "Take the protection off first" : 'Junk: goes with the next "Sell all junk"',
              disabled: !!r.locked || !!x,
              onClick: () => Ge(r, "junk", !r.junk),
              children: /* @__PURE__ */ e.jsx(C, { name: "trash", size: 15 })
            }
          ),
          /* @__PURE__ */ e.jsxs(
            "button",
            {
              className: "spd-btn spd-sell-one",
              disabled: !!x,
              title: x ?? `Sell ${r.quantity > 1 ? "the stack" : "it"} for ${ne}g`,
              "aria-label": `Sell ${U(r)} for ${ne} gold`,
              onClick: () => ge([Ce.find((fe) => fe.it.id === r.id)], !1),
              children: [
                "+",
                ne,
                "g"
              ]
            }
          )
        ] }),
        T === r.id && /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-detail", children: [
          /* @__PURE__ */ e.jsx(Zn, { engine: s, item: r, evaluation: D, headless: !0, brief: !0, coop: !!t }),
          /* @__PURE__ */ e.jsxs("div", { className: "tw-more-row", children: [
            /* @__PURE__ */ e.jsxs("button", { className: `spd-chip-btn ${r.locked ? "active" : ""}`, "aria-pressed": !!r.locked, title: "Protected items are never sold, dropped or salvaged.", onClick: () => Ge(r, "locked", !r.locked), children: [
              /* @__PURE__ */ e.jsx(C, { name: "lock", size: 13 }),
              " ",
              r.locked ? "Protected" : "Protect"
            ] }),
            /* @__PURE__ */ e.jsx("button", { className: `spd-chip-btn ${r.favorite ? "active" : ""}`, "aria-pressed": !!r.favorite, title: "Kept out of every bulk sale", onClick: () => Ge(r, "favorite", !r.favorite), children: "★ Favourite" }),
            r.quantity > 1 && /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: "spd-chip-btn",
                disabled: !!x,
                "aria-label": `Sell one ${s.getDisplayName(r)} for ${L} gold`,
                onClick: () => J({ type: "sell_item", itemId: r.id }, () => s.sellItem(r.id), `Sold one ${s.getDisplayName(r)} for ${L}g.`),
                children: [
                  "Sell one · +",
                  L,
                  "g"
                ]
              }
            )
          ] })
        ] })
      ] }, r.id)) }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-sell-footer", children: [
        /* @__PURE__ */ e.jsx("span", { children: pe.length ? `${pe.length} ticked. Purse: ${M}g → ${M + ce(pe)}g` : "Tick items to sell several at once." }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", disabled: !pe.length, onClick: () => ge(pe, !0), children: [
          "Sell ticked",
          pe.length ? ` · +${ce(pe)}g` : ""
        ] })
      ] })
    ] }))
  ] }) });
}, rd = { warrior: "clsWarrior", mage: "clsMage", rogue: "clsRogue", huntress: "clsHuntress", duelist: "clsDuelist", cleric: "clsCleric" }, ra = (s) => rd[s], od = ({ engine: s, onCoopCommand: t, onClose: l, onRefresh: d }) => {
  const a = N.useMemo(() => new Map([...new Set(aa.flatMap((i) => [i.resultTemplateId, ...i.ingredients]))].map((i) => [i, zt(i, `pot:${i}`, { identified: !0 })])), []), o = (i, u) => {
    const m = a.get(i);
    return m && /* @__PURE__ */ e.jsx(Re, { item: m, displayColor: m.color, size: u });
  }, c = (i) => s.state.hero.inventory.filter((u) => u.templateId === i).reduce((u, m) => u + m.quantity, 0);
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
    /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: aa.map((i) => {
      const u = {};
      i.ingredients.forEach((h) => u[h] = (u[h] ?? 0) + 1);
      const m = Object.entries(u).every(([h, b]) => c(h) >= b);
      return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box spd-recipe", "data-testid": "recipe", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "spd-recipe-art", children: [
          o(i.resultTemplateId, 44),
          i.resultQty > 1 && /* @__PURE__ */ e.jsxs("small", { children: [
            "×",
            i.resultQty
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-recipe-text", children: [
          /* @__PURE__ */ e.jsx("strong", { children: i.name }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: i.description }),
          /* @__PURE__ */ e.jsx("ul", { className: "spd-recipe-needs", "aria-label": "Needs", children: Object.entries(u).map(([h, b]) => /* @__PURE__ */ e.jsxs("li", { className: c(h) >= b ? "is-held" : "", children: [
            o(h, 24),
            /* @__PURE__ */ e.jsxs("span", { children: [
              Qe[h]?.name ?? h,
              " ",
              c(h),
              "/",
              b
            ] })
          ] }, h)) })
        ] }),
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-accent",
            disabled: !m,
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
  const o = sr[t.kind], c = s.state.hero, i = Math.max(4, Math.round(c.maxHp * 0.25)), u = t.kind === "blood" ? c.hp > i : t.kind === "greed" ? c.gold >= Un(s.getFloor().depth) : !0, m = Un(s.getFloor().depth), h = Un(s.getFloor().depth, !0), b = (k) => {
    a ? a(t.id, k) : s.activateShrine(t.id, k), d(), l();
  };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end", onClick: (k) => k.stopPropagation(), style: { maxWidth: 420 }, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", style: { width: "100%" }, children: [
      /* @__PURE__ */ e.jsxs("h3", { style: { margin: 0, color: o.color }, children: [
        o.icon,
        " ",
        o.name
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { style: { margin: 0, fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: o.desc }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { width: "100%", textAlign: "left", borderColor: o.color }, children: [
      /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)", marginBottom: 4 }, children: [
        /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--blood-hi)" }, children: "Offering:" }),
        " ",
        t.kind === "blood" ? `${i} HP (25% Max HP)` : t.kind === "greed" ? `${m}g (you carry ${c.gold}g)` : o.costLabel
      ] }),
      /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)" }, children: [
        /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--venom-hi)" }, children: "Blessing / Outcome:" }),
        " ",
        o.rewardLabel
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
          disabled: !u,
          onClick: () => b(!1),
          children: u ? `${o.icon} ${t.kind === "greed" ? `Offer ${m}g` : "Accept Trade"}` : t.kind === "greed" ? `Need ${m - c.gold}g more` : "Cannot Afford Offering"
        }
      ),
      t.kind === "greed" && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", disabled: c.gold < h, title: "Identified weapon or armor, Epic or better", onClick: () => b(!0), children: c.gold < h ? `Grand offering: ${h}g` : `Grand offering · ${h}g` }),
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
  const o = s.state.hero, { champion: c, rewardItem: i } = a, u = i ? i.category === "weapon" ? o.equipment.weapon : o.equipment.armor : void 0, m = (h) => h.category === "weapon" ? `${h.minDmg ?? 0}-${h.maxDmg ?? 0} dmg, tier ${h.tier ?? 1}, +${h.level}` : `${h.minDr ?? 0}-${h.maxDr ?? 0} armor, tier ${h.tier ?? 1}, +${h.level}`;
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
      c && /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: [
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx(C, { name: "sword", size: 14 }),
          " ",
          /* @__PURE__ */ e.jsx("strong", { children: c.name }),
          ": ",
          c.hp,
          " HP, hits for ",
          c.minDmg,
          "-",
          c.maxDmg
        ] }),
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx(C, { name: "spark", size: 14 }),
          " ",
          c.tell
        ] }),
        /* @__PURE__ */ e.jsxs("div", { style: { color: o.hp < c.hp ? "var(--blood-hi)" : "var(--venom-hi)" }, children: [
          /* @__PURE__ */ e.jsx(C, { name: "heart", size: 14 }),
          " You: ",
          o.hp,
          "/",
          o.maxHp,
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
      i && /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: [
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx(C, { name: "crown", size: 14 }),
          " ",
          /* @__PURE__ */ e.jsx("strong", { children: s.getDisplayName(i) }),
          ": ",
          m(i)
        ] }),
        /* @__PURE__ */ e.jsxs("div", { style: { color: "var(--bone-2)" }, children: [
          "Now wearing: ",
          u ? `${s.getDisplayName(u)} (${m(u)})` : "nothing"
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
  const a = s.state.hero, [o, c] = N.useState(null), i = N.useRef(0), u = Z[a.heroClass], m = u.subclasses.find((h) => h.id === a.subclass);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal tw-sheet", role: "dialog", "aria-label": "Character sheet", onClick: (h) => h.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(C, { name: ra(a.heroClass), size: 22 }),
        " ",
        m ? m.name : u.name,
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
    ].map(([h, b, k]) => /* @__PURE__ */ e.jsxs("div", { children: [
      /* @__PURE__ */ e.jsx(C, { name: h, size: 18 }),
      /* @__PURE__ */ e.jsx("dt", { children: b }),
      /* @__PURE__ */ e.jsx("dd", { children: k })
    ] }, b)) }),
    /* @__PURE__ */ e.jsxs("h4", { children: [
      "Subclass ",
      /* @__PURE__ */ e.jsx("small", { children: a.subclass !== "none" ? m?.name : a.level >= 3 ? "Choose one; it is for the whole run" : "You choose at level 3" })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-two", children: u.subclasses.map((h) => /* @__PURE__ */ e.jsxs("div", { className: `spd-inspect-box ${a.subclass === h.id ? "tw-chosen" : ""}`, children: [
      /* @__PURE__ */ e.jsx("strong", { children: h.name }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: h.desc }),
      a.subclass === "none" && a.level >= 3 && /* @__PURE__ */ e.jsx(
        "button",
        {
          className: `spd-btn ${o === h.id ? "spd-btn-accent" : ""}`,
          "data-path": h.id,
          onClick: () => {
            if (o !== h.id) {
              c(h.id), i.current = performance.now();
              return;
            }
            performance.now() - i.current < il || (t ? t({ type: "choose_subclass", subclassId: h.id }) : (s.chooseSubclass(h.id), d()));
          },
          children: o === h.id ? `Yes, ${h.name} for this run` : `Choose ${h.name}`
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
      const b = Ks.get(h);
      return b ? /* @__PURE__ */ e.jsxs("div", { className: "spd-path-card", children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          b.icon,
          " ",
          b.name
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-up", children: "▲" }),
          " ",
          b.up
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-down", children: "▼" }),
          " ",
          b.down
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
          Rs[a.bargain.id].icon,
          " ",
          Rs[a.bargain.id].name
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-up", children: "▲" }),
          " ",
          a.bargain.deep ? Rs[a.bargain.id].deepUp : Rs[a.bargain.id].up
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-down", children: "▼" }),
          " ",
          a.bargain.deep ? Rs[a.bargain.id].deepDown : Rs[a.bargain.id].down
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
      }, b = (y, j, T, B, A) => {
        const O = a.talents[y] ?? 0, v = Kt(y), R = br(a, y), G = O > 0;
        return /* @__PURE__ */ e.jsxs(
          "div",
          {
            className: `spd-path-node${G ? " is-owned" : ""}${!R && !G ? " is-locked" : ""}`,
            children: [
              /* @__PURE__ */ e.jsxs("div", { style: { minWidth: 0 }, children: [
                /* @__PURE__ */ e.jsxs("strong", { children: [
                  /* @__PURE__ */ e.jsx("span", { className: "spd-path-tier", children: B }),
                  " ",
                  j,
                  " ",
                  v > 1 ? `${O}/${v}` : G ? "· learned" : ""
                ] }),
                /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: T }),
                !R && !G && A && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line spd-path-lock", children: [
                  /* @__PURE__ */ e.jsx(C, { name: "lock", size: 12 }),
                  " ",
                  A
                ] })
              ] }),
              O < v && R && a.talentPoints > 0 && /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", "aria-label": `Learn ${j}`, onClick: () => h(y), children: "Learn" })
            ]
          },
          y
        );
      }, k = nr[a.heroClass] ?? [], $ = ar(a);
      return /* @__PURE__ */ e.jsxs("div", { className: "tw-paths", children: [
        k.map((y) => {
          const j = u.talents.find((T) => T.id === y.tiers[0]);
          return /* @__PURE__ */ e.jsxs("div", { className: "spd-path-card", children: [
            /* @__PURE__ */ e.jsxs("div", { className: "spd-path-head", children: [
              /* @__PURE__ */ e.jsx("strong", { children: y.name }),
              " ",
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: y.blurb })
            ] }),
            b(y.tiers[0], j?.name ?? y.tiers[0], j?.desc ?? "", "I", ""),
            b(y.tiers[1].id, y.tiers[1].name, y.tiers[1].desc, "II", `Needs a rank of ${j?.name ?? "tier I"}`),
            b(y.tiers[2].id, y.tiers[2].name, y.tiers[2].desc, "III", $ && $.id !== y.id ? `Closed: you finished ${$.name}` : `Needs ${y.tiers[1].name}`)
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
          tr.filter((j) => j.level === y).map(
            (j) => b(j.id, j.name, j.desc, "★", a.level < y ? `Reach level ${y}` : "You chose the other keystone")
          )
        ] }, y))
      ] });
    })()
  ] }) });
}, md = ({ engine: s, onCoopCommand: t, onClose: l, onRefresh: d }) => {
  const a = s.getFloor().questNpc;
  if (!a) return null;
  const o = Bi[a.npcName], c = s.state.hero, i = {
    torchFuel: c.torchFuel ?? 450,
    hpRatio: c.hp / Math.max(1, c.maxHp),
    bossDown: Object.values(s.state.floors).some((h) => h && h.bossDefeated && h.region === s.getFloor().region)
  }, u = Ai(), m = o?.knows.find((h) => u.has(h.entry));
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
    o && /* @__PURE__ */ e.jsxs("div", { className: "spd-npc-voice", "data-testid": "npc-voice", children: [
      /* @__PURE__ */ e.jsx(io, { id: o.sigil, size: 20 }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-npc-epithet", children: o.epithet }),
      /* @__PURE__ */ e.jsxs("p", { className: "spd-npc-remark", children: [
        '"',
        Fi(o, i),
        '"'
      ] }),
      m && /* @__PURE__ */ e.jsxs("p", { className: "spd-npc-knows", children: [
        '"',
        m.line,
        '"'
      ] }),
      a.rewardClaimed && /* @__PURE__ */ e.jsx("p", { className: "spd-npc-secret", children: o.secret })
    ] }),
    a.accepted ? a.completed ? /* @__PURE__ */ e.jsxs("div", { children: [
      /* @__PURE__ */ e.jsx("p", { style: { fontSize: "var(--spd-fs-lg)", color: "var(--venom-hi)" }, children: lt(a) === "flawless" && !a.flawlessBroken ? '"Not a scratch on you! Both treasures are yours:"' : '"Thank you! Please choose one of my treasures:"' }),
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
        tt(a),
        '"'
      ] }),
      lt(a) === "flawless" && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: a.flawlessBroken ? "The flawless prize is lost: slaying it still earns one reward." : "Untouched so far: both prizes are still on offer." })
    ] }) : /* @__PURE__ */ e.jsxs("div", { children: [
      /* @__PURE__ */ e.jsxs("p", { style: { fontSize: "var(--spd-fs-lg)", color: "#e2e8f0" }, children: [
        '"',
        a.prompt || "A foul creature stalks this floor... please slay it and I will reward you.",
        '"'
      ] }),
      /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", style: { fontSize: "var(--spd-fs-lg)" }, children: [
        "Goal: ",
        tt(a)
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
  const [t, l] = N.useState(() => pa()), [d, a] = N.useState(!1), o = (u) => {
    fr(u), l(u);
  }, c = t.unlocked.includes(`kit_${s}`), i = !!t.altKits?.includes(s);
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
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "aria-expanded": d, onClick: () => a((u) => !u), "data-testid": "hearth-toggle", children: d ? "Close" : "Unlocks and trophies" })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Runs earn embers. Unlocks add new things to find; they never make the hero stronger. Daily runs and typed-in seeds don't use them." }),
    c && /* @__PURE__ */ e.jsxs("label", { className: "tw-hearth-kit", children: [
      /* @__PURE__ */ e.jsx(
        "input",
        {
          type: "checkbox",
          checked: i,
          onChange: () => o({ ...t, altKits: i ? (t.altKits ?? []).filter((u) => u !== s) : [...t.altKits ?? [], s] })
        }
      ),
      /* @__PURE__ */ e.jsxs("span", { children: [
        "Alternate kit: ",
        pr.get(`kit_${s}`)?.desc.replace(/^Start with /, "")
      ] })
    ] }),
    d && /* @__PURE__ */ e.jsxs("ul", { className: "tw-unlocks", children: [
      mr.map((u) => {
        const m = t.unlocked.includes(u.id), h = u.cost - t.embers;
        return /* @__PURE__ */ e.jsxs("li", { className: m ? "owned" : "", children: [
          /* @__PURE__ */ e.jsxs("span", { children: [
            /* @__PURE__ */ e.jsx("strong", { children: u.name }),
            /* @__PURE__ */ e.jsx("small", { children: u.desc })
          ] }),
          m ? /* @__PURE__ */ e.jsxs("em", { children: [
            /* @__PURE__ */ e.jsx(C, { name: "check", size: 14 }),
            " Unlocked"
          ] }) : /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "data-unlock": u.id, disabled: !xr(t, u.id), onClick: () => o(ur(t, u.id)), children: h > 0 ? `${h} embers short` : `Unlock, ${u.cost}` })
        ] }, u.id);
      }),
      (() => {
        const u = ct[(t.charterCount ?? 0) % ct.length], m = ht - t.embers;
        return /* @__PURE__ */ e.jsxs("li", { "data-testid": "hearth-charter-sink", children: [
          /* @__PURE__ */ e.jsxs("span", { children: [
            /* @__PURE__ */ e.jsxs("strong", { children: [
              u.icon,
              " Seal ",
              u.name
            ] }),
            /* @__PURE__ */ e.jsxs("small", { children: [
              u.lore,
              " (",
              t.charterCount ?? 0,
              " sealed)"
            ] })
          ] }),
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "data-unlock": "buy_charter", disabled: !jr(t), onClick: () => o(gr(t, u.id)), children: m > 0 ? `${m} embers short` : `Seal, ${ht}` })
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
  achievements: o = [],
  origin: c,
  aids: i = [],
  cloak: u,
  onSelect: m,
  onStartDaily: h,
  onStartWeekly: b,
  onStartCode: k,
  classOnly: $ = !1,
  onClose: y
}) => {
  const [j, T] = N.useState(s), [B, A] = N.useState(t), [O, v] = N.useState(l), [R, G] = N.useState(d), [S, _] = N.useState(Pi(a)), W = _i(), [Y, V] = N.useState(!1), [F, M] = N.useState(!1), [f, z] = N.useState(!1), [ye, U] = N.useState(!1), [ie, Be] = N.useState(i), [re, xe] = N.useState({}), de = re.practice !== void 0 || !!re.scenario, H = Gt().deepestReached, ve = Oi(re.practice), [J, Ae] = N.useState(""), [Fe, He] = N.useState(""), Pe = Fe.trim() ? ll(Fe) : null, te = Pe?.ok ? Pe.setup : null, _e = Li(Mi(/* @__PURE__ */ new Date())), ls = zi(), We = ha(), Ce = We || Hi(pa()).includes("abyssal_start"), Ge = Ut(), Je = Yt(Ge), we = N.useMemo(() => Wi(), []), ke = qi(we), is = Gi(we), [Ne, Te] = N.useState(c && is.includes(c) ? c : void 0), ce = !!zs(J), pe = ce || de || F || B.includes("iron_expedition") ? void 0 : Ne, ge = (x) => {
    A((w) => w.includes(x) ? w.filter((D) => D !== x) : [...w, x]);
  }, Se = Math.round(
    B.reduce((x, w) => x + (Ys.find((D) => D.id === w)?.scoreBonus ?? 0), 0) * 100
  ), Oe = it[Math.max(0, Math.min(5, R))], Ue = Z[j], ds = W.includes(j), De = Y && ds, Xe = () => {
    if (te && k) {
      k(te, j), y();
      return;
    }
    de ? m(re.scenario ? us.heroClass : j, [], O, 0, 25, !1, !1, zs(J) || void 0, re) : m(j, B, O, R, F ? 25 : f ? 999 : S, De, F, zs(J) || void 0, { ...ye ? { mysteryConsumables: !0 } : {}, ...f ? { abyssalStart: !0 } : {}, origin: pe, ...ie.length ? { aids: ie } : {} }), y();
  }, r = te ? `${ia({ ...te, heroClass: void 0 })} · seed ${te.seed}` : de ? ve ? `Practice · ${ta(ve)}` : us.title : [
    F ? "Boss Rush" : f ? "Abyssal Descent (Floor 26+)" : S === 5 ? "Quick run" : S === 10 ? "Short run" : S === 15 ? "Medium run" : "Full descent",
    `${O === "hard" ? "Hard" : "Normal"}${R > 0 ? ` A${R}` : ""}`,
    De ? "Heroic" : "",
    pe ? ks.get(pe).name : "",
    ye ? "Unlabelled" : "",
    ...gn.filter((x) => ie.includes(x.id)).map((x) => x.name),
    Se > 0 ? `+${Se}% score` : "",
    zs(J) ? `seed ${zs(J)}` : ""
  ].filter(Boolean).join(" · ");
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: y, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-hero-select", role: "dialog", "aria-label": "Choose your hero", onClick: (x) => x.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsx("h3", { children: $ ? "Switch hero" : "New run" }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: y, children: [
        /* @__PURE__ */ e.jsx(C, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-body", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-hs-step", children: "Hero" }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-hs-classes", role: "radiogroup", "aria-label": "Hero class", children: Object.keys(Z).map((x) => {
        const w = Z[x], D = W.includes(x), L = W.includes(`${x}:heroic`);
        return /* @__PURE__ */ e.jsxs(
          "button",
          {
            role: "radio",
            "aria-checked": x === j,
            "data-testid": `class-${x}`,
            className: `spd-item-tile ${x === j ? "selected" : ""}`,
            onClick: () => T(x),
            onDoubleClick: () => $ ? null : Xe(),
            children: [
              /* @__PURE__ */ e.jsx(C, { name: ra(x), size: 28 }),
              /* @__PURE__ */ e.jsxs("strong", { children: [
                Y && D ? `Heroic ${w.name}` : w.name,
                D && /* @__PURE__ */ e.jsx("small", { children: L ? "Won, and as Heroic" : "Won" })
              ] }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: Y && !D ? "Win a run with this hero to open Heroic" : w.tagline })
            ]
          },
          x
        );
      }) }),
      !$ && ke && /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-origin", "data-testid": "origins", children: [
        /* @__PURE__ */ e.jsxs("summary", { children: [
          "Origin",
          pe ? ` · ${ks.get(pe).name}` : " · As you are"
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-challenges", role: "radiogroup", "aria-label": "Origin", children: [
          /* @__PURE__ */ e.jsxs("label", { className: "tw-option", children: [
            /* @__PURE__ */ e.jsx("input", { type: "radio", name: "origin", checked: !pe, onChange: () => Te(void 0) }),
            /* @__PURE__ */ e.jsxs("span", { children: [
              /* @__PURE__ */ e.jsx("b", { children: "As you are" }),
              /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Your class's own kit, and nothing owed." })
            ] })
          ] }),
          Ui.map((x) => {
            const w = is.includes(x.id);
            return /* @__PURE__ */ e.jsxs("label", { className: `tw-option ${w ? "" : "is-off"}`, children: [
              /* @__PURE__ */ e.jsx("input", { type: "radio", name: "origin", checked: pe === x.id, disabled: !w || ce || de || F || B.includes("iron_expedition"), onChange: () => Te(x.id) }),
              /* @__PURE__ */ e.jsxs("span", { children: [
                /* @__PURE__ */ e.jsx("b", { children: w ? `${x.icon} ${x.name}` : "Not yet known" }),
                /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: w ? `${x.gives} ${x.takes}` : x.hint })
              ] })
            ] }, x.id);
          })
        ] }),
        (ce || B.includes("iron_expedition")) && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: ce ? "A chosen seed starts everyone the same way." : "The Iron Expedition leaves origins behind." })
      ] }),
      !$ && /* @__PURE__ */ e.jsx(ud, { picked: j }),
      !$ && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("div", { className: "spd-hs-step", children: "The descent" }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-run", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", children: [
            /* @__PURE__ */ e.jsx("strong", { children: "Length" }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-seg", children: [
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${!F && !de && !f && S === 5 ? "spd-btn-accent" : ""}`, "aria-pressed": !F && !de && !f && S === 5, onClick: () => {
                xe({}), M(!1), z(!1), _(5);
              }, children: "Quick · 5 floors" }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${!F && !de && !f && S === 10 ? "spd-btn-accent" : ""}`, "aria-pressed": !F && !de && !f && S === 10, onClick: () => {
                xe({}), M(!1), z(!1), _(10);
              }, children: "Short · 10 floors" }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${!F && !de && !f && S === 15 ? "spd-btn-accent" : ""}`, "aria-pressed": !F && !de && !f && S === 15, onClick: () => {
                xe({}), M(!1), z(!1), _(15);
              }, children: "Medium · 15 floors" }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${!F && !de && !f && S === 25 ? "spd-btn-accent" : ""}`, "aria-pressed": !F && !de && !f && S === 25, onClick: () => {
                xe({}), M(!1), z(!1), _(25);
              }, children: We ? "Full · 25 floors" : "Full descent" }),
              /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${F ? "spd-btn-accent" : ""}`, "aria-pressed": F, onClick: () => {
                xe({}), z(!1), M(!0);
              }, children: [
                /* @__PURE__ */ e.jsx(C, { name: "sword", size: 14 }),
                " Boss Rush"
              ] }),
              /* @__PURE__ */ e.jsx(
                "button",
                {
                  className: `spd-btn ${f ? "spd-btn-accent" : ""}`,
                  "aria-pressed": f,
                  disabled: !Ce,
                  "data-testid": "abyssal-start-btn",
                  title: Ce ? "Start directly at Floor 26 with a Level 20 draft" : "Finish a 25-floor expedition or unlock Abyssal Gate Charter at the Hearth",
                  onClick: () => {
                    xe({}), M(!1), z(!0);
                  },
                  children: "🌀 Abyssal 26+"
                }
              )
            ] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: F ? We ? "The five bosses back to back, picking 1 of 3 items before each (~10–15 min)." : "Consecutive guardians, picking 1 of 3 items before each (~10–15 min)." : f ? "Begin immediately in Abyssal Descent at Floor 26 with a Level 20 kit and 3-choice Relic draft." : S === 5 ? "One region and one boss, ~10–15 min, +50% XP; the Crown waits on Floor 5." : S === 10 ? "3 bosses, ~20–30 min, +35% XP; the Crown waits on Floor 10." : S === 15 ? "3 regions, a boss every 5th floor, ~35–45 min, +15% XP; the Crown waits on Floor 15." : We ? "5 regions, a boss every 5th floor, ~55–75 min." : "Descend into the unknown depths until the expedition reaches its end (~55–75 min)." }),
            ke && /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-trials", open: de || void 0, children: [
              /* @__PURE__ */ e.jsx("summary", { children: "Practice and scenarios" }),
              /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-seg", role: "group", "aria-label": "Boss practice", children: [
                Yi.map((x) => {
                  const w = Ki(H, x.stage), D = re.practice === x.stage;
                  return /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-sm ${D ? "spd-btn-accent" : ""}`, "aria-pressed": D, disabled: !w, title: w ? void 0 : "Reach this guardian in a run to practise it", onClick: () => {
                    M(!1), xe(D ? {} : { practice: x.stage });
                  }, children: w ? ta(x) : "Not yet met" }, x.stage);
                }),
                /* @__PURE__ */ e.jsxs("button", { className: `spd-btn spd-btn-sm ${re.scenario ? "spd-btn-accent" : ""}`, "aria-pressed": !!re.scenario, onClick: () => {
                  M(!1), xe(re.scenario ? {} : { scenario: "one_ember" });
                }, children: [
                  us.icon,
                  " ",
                  us.title
                ] })
              ] }),
              /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
                re.scenario ? `${us.goal} Sword and leather armor.` : ve ? "A fixed kit and level for this fight." : "Fight a guardian you have met, or play a one-idea challenge.",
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
            /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: Vi[O] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hs-seg", children: it.map((x) => {
              const w = x.level > ls;
              return /* @__PURE__ */ e.jsxs(
                "button",
                {
                  disabled: w,
                  className: `spd-btn spd-btn-sm ${R === x.level ? "spd-btn-accent" : ""}`,
                  onClick: () => G(x.level),
                  title: w ? `Win Ascension ${x.level - 1} to unlock` : x.rule,
                  children: [
                    w && /* @__PURE__ */ e.jsx(C, { name: "lock", size: 12 }),
                    x.level === 0 ? "Plain" : `A${x.level}`
                  ]
                },
                x.level
              );
            }) }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
              /* @__PURE__ */ e.jsx("strong", { children: Oe.name }),
              ": ",
              Oe.rule,
              " (score ×",
              Oe.scoreMult.toFixed(2),
              ")"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-more", "data-testid": "run-aids", open: ie.length > 0 || void 0, children: [
          /* @__PURE__ */ e.jsxs("summary", { children: [
            "Aids ",
            /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: ie.length ? gn.filter((x) => ie.includes(x.id)).map((x) => x.name).join(", ") : "Make the dungeon gentler" })
          ] }),
          gn.map((x) => /* @__PURE__ */ e.jsxs("label", { className: "tw-option", children: [
            /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: ie.includes(x.id), onChange: (w) => Be((D) => w.target.checked ? [...D, x.id] : D.filter((L) => L !== x.id)) }),
            /* @__PURE__ */ e.jsxs("span", { children: [
              /* @__PURE__ */ e.jsx("b", { children: x.name }),
              /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: x.desc })
            ] })
          ] }, x.id)),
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
            /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: Y, disabled: W.length === 0, onChange: (x) => V(x.target.checked) }),
            /* @__PURE__ */ e.jsxs("span", { children: [
              /* @__PURE__ */ e.jsx("b", { children: "Heroic" }),
              " 3/4 max HP and no starting potions, for ×1.5 score.",
              " ",
              W.length === 0 ? "Win a run to open it, hero by hero." : "Only heroes you have won with can go Heroic."
            ] })
          ] }),
          /* @__PURE__ */ e.jsxs("label", { className: "tw-option", children: [
            /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: ye, onChange: (x) => U(x.target.checked) }),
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
                value: J,
                onChange: (x) => Ae(x.target.value),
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
              /* @__PURE__ */ e.jsx("span", { style: { fontSize: "var(--spd-fs-sm)", color: "var(--gold-hi)", fontWeight: 700 }, children: Se > 0 ? `+${Se}% score · +${Math.round(B.length * Qi * 100)}% embers` : "Standard Run" })
            ] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hs-challenges", children: Ys.map((x) => {
              if (!Ji(x.id, we))
                return /* @__PURE__ */ e.jsxs("div", { className: "tw-option is-off", children: [
                  /* @__PURE__ */ e.jsx(C, { name: "lock", size: 16 }),
                  /* @__PURE__ */ e.jsxs("span", { children: [
                    /* @__PURE__ */ e.jsx("b", { children: "An omen not yet read" }),
                    /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: Xi[x.id].hint })
                  ] })
                ] }, x.id);
              const w = B.includes(x.id) ? null : Zi(B, x.id);
              return /* @__PURE__ */ e.jsxs("label", { title: w?.why, className: `tw-option ${w ? "is-off" : ""}`, children: [
                /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: B.includes(x.id), disabled: !!w, onChange: () => ge(x.id) }),
                /* @__PURE__ */ e.jsxs("span", { children: [
                  /* @__PURE__ */ e.jsxs("b", { children: [
                    x.icon,
                    " ",
                    x.name
                  ] }),
                  /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: w ? `Can't combine with ${Ys.find((D) => D.id === w.other)?.name}: ${w.why}` : x.desc })
                ] })
              ] }, x.id);
            }) })
          ] }),
          u && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 10 }, children: [
            /* @__PURE__ */ e.jsx("strong", { children: "Cloak" }),
            " ",
            /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Looks only." }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-cloaks", role: "group", "aria-label": "Cloak colour", style: { marginTop: 6 }, children: [
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-sm ${rt(u.id, o) ? "" : "spd-btn-accent"}`, "aria-pressed": !rt(u.id, o), onClick: () => u.onPick("default"), children: "Plain" }),
              er.filter((x) => o.includes(x.requiresAchievement)).map((x) => /* @__PURE__ */ e.jsxs("button", { className: `spd-btn spd-btn-sm ${u.id === x.id ? "spd-btn-accent" : ""}`, "aria-pressed": u.id === x.id, onClick: () => u.onPick(x.id), children: [
                /* @__PURE__ */ e.jsx("span", { className: "spd-cloak-dot", style: { background: x.tintHex } }),
                x.name
              ] }, x.id))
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
            value: Fe,
            onChange: (x) => He(x.target.value),
            placeholder: "TW2|…",
            autoComplete: "off",
            spellCheck: !1,
            "aria-label": "Run code",
            style: { width: "100%", minHeight: 44, marginTop: 6 }
          }
        ),
        Pe && !Pe.ok && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line spd-warn", role: "alert", children: Pe.why }),
        te && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", role: "status", style: { marginTop: 6 }, children: [
          /* @__PURE__ */ e.jsxs("strong", { children: [
            "Seed ",
            te.seed
          ] }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: ia(te) }),
          Pe?.ok && Pe.notes.map((x) => /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: x }, x)),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Start run plays exactly this, whatever is chosen above. It fills the journal and the archive but earns no embers or Ascension." })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-footer", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-summary", children: [
        /* @__PURE__ */ e.jsxs("b", { children: [
          /* @__PURE__ */ e.jsx(C, { name: ra(te?.heroClass ?? (re.scenario ? us.heroClass : j)), size: 16 }),
          " ",
          te?.heroClass ? Z[te.heroClass].name : re.scenario ? Z[us.heroClass].name : De && !de ? `Heroic ${Ue.name}` : Ue.name
        ] }),
        !$ && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          " ",
          r
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-actions", children: [
        !$ && h && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            title: `Daily Dungeon ${Ge}: shared seed for everyone today. ${Je.length > 0 ? `Best: Floor ${Je[0].depth} in ${Je[0].turns} turns` : "No attempts yet today."}`,
            onClick: () => {
              h(j), y();
            },
            children: "Daily"
          }
        ),
        !$ && b && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            title: `Weekly Expedition: one shared seed all week, normal difficulty, no Hearth unlocks; verified board. This week: ${_e.name}. ${_e.line}`,
            onClick: () => {
              b(j), y();
            },
            children: _e.omens.length ? `Weekly ${_e.icon}` : "Weekly"
          }
        ),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", "data-testid": "start-run", onClick: Xe, children: $ ? `Switch to ${Ue.name}` : "Start run" })
      ] })
    ] })
  ] }) });
}, gd = ({ engine: s, history: t, achievements: l, onClose: d, onReplaySeed: a, openInscriptions: o = !1, openTab: c }) => {
  const [i, u] = N.useState(c ?? "bestiary"), [m] = N.useState(da), [h, b] = N.useState(o), [k, $] = N.useState(""), y = lr(), j = ir(), T = s.getFloor(), B = T.inscription?.read ? T.inscription.entry : void 0, A = Yn.filter((f) => j.includes(f.id)).sort((f, z) => +(z.id === B) - +(f.id === B)), O = (/* @__PURE__ */ new Set([...y.enemies, ...s.state.discoveredEnemies])).size, v = Object.keys(vs).length, R = rr(), G = or(), S = Ut(), _ = Yt(S), W = ha(), Y = Gt(), V = j.filter((f) => dr.some((z) => z.id === f)).length + G.length, F = [.../* @__PURE__ */ new Set([...y.items, ...y.legendaries, ...s.state.identifiedTemplates, ...cr(s.state).items])], M = [
    { id: "bestiary", label: "Codex", count: `${O + A.length}/${v + Yn.length}` },
    { id: "items", label: "Items", count: `${F.filter((f) => Qe[f]).length}/${Object.keys(Qe).length}` },
    { id: "relics", label: "Relics", count: `${y.legendaries.length}/${hn.length}` },
    { id: "lore", label: "World", count: `${V}`, icon: /* @__PURE__ */ e.jsx(C, { name: "journal", size: 14 }) },
    { id: "fieldcraft", label: "Fieldcraft" },
    { id: "endings", label: "Endings", count: Object.keys(m.endings).length || void 0 },
    { id: "daily", label: "Daily", count: _.length },
    { id: "identified", label: "Identified", count: s.state.identifiedTemplates.length },
    { id: "achievements", label: "Badges", count: `${l.length}/${ot.filter((f) => !f.hidden || l.includes(f.id)).length}`, icon: /* @__PURE__ */ e.jsx(C, { name: "crown", size: 14 }) },
    { id: "history", label: "Runs", count: t.length },
    { id: "stats", label: "Stats" }
  ];
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: d, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (f) => f.stopPropagation(), children: [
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
    /* @__PURE__ */ e.jsx("div", { className: "tw-tabs spd-journal-tabs", role: "group", "aria-label": "Journal section", children: M.map(({ id: f, label: z, count: ye, icon: U }) => /* @__PURE__ */ e.jsxs("button", { className: `tw-tab ${i === f ? "active" : ""}`, "aria-pressed": i === f, onClick: () => u(f), children: [
      U && /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: U }),
      z,
      ye !== void 0 && /* @__PURE__ */ e.jsx("span", { className: "tw-tab-n", children: ye })
    ] }, f)) }),
    i === "bestiary" && /* @__PURE__ */ e.jsxs("div", { className: "spd-codex-sections", role: "group", "aria-label": "Codex section", children: [
      /* @__PURE__ */ e.jsxs("button", { "aria-pressed": !h, onClick: () => b(!1), children: [
        "Creatures ",
        O,
        "/",
        v
      ] }),
      /* @__PURE__ */ e.jsxs("button", { "aria-pressed": h, onClick: () => b(!0), children: [
        "Inscriptions ",
        A.length,
        "/",
        Yn.length
      ] })
    ] }),
    i === "bestiary" && h && /* @__PURE__ */ e.jsxs("div", { className: "spd-world-list", "data-testid": "codex-inscriptions", children: [
      !A.length && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Look for a relief or plaque on a dungeon wall. Stand before it and read it to keep a copy here." }),
      A.map((f) => /* @__PURE__ */ e.jsx(ro, { entry: f, floor: T }, f.id))
    ] }),
    i === "bestiary" && !h && /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "The Codex remembers every creature you have met, in every run." }),
      /* @__PURE__ */ e.jsx(
        "input",
        {
          type: "search",
          "aria-label": "Search bestiary by creature, move, weakness, or resistance",
          placeholder: "Search bestiary (name, move, weakness, resistance)...",
          value: k,
          onChange: (f) => $(f.target.value)
        }
      ),
      O < v && !k && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "There are more down there. Meet one and it is written in here." }),
      ol(k, { discovered: y.enemies, thisRun: s.state.discoveredEnemies, knowledge: (f, z) => Qt(f, z, m, s.state.chronicle) }).filter((f) => f.discovered).map((f) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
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
    i === "items" && /* @__PURE__ */ e.jsx(ad, { found: F }),
    i === "relics" && /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, "data-testid": "codex-relics", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Every legendary you have carried, every hidden chamber you have read in a wall, and how the guardians have fared against you." }),
      /* @__PURE__ */ e.jsx("strong", { children: "Legendary artifacts" }),
      y.legendaries.length < hn.length && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        hn.length - y.legendaries.length,
        " still undiscovered. Carry one once to record it here."
      ] }),
      hn.filter((f) => y.legendaries.includes(f.id)).map((f) => {
        const z = "boss" in f.source ? `Trophy of ${vs[f.source.boss]?.name ?? f.source.boss}` : `Hidden reliquary, ${Ps[f.source.chamber]?.name ?? f.source.chamber}`;
        return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, borderColor: f.color }, children: [
          /* @__PURE__ */ e.jsx("strong", { children: f.name }),
          " ",
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: z }),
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
      /* @__PURE__ */ e.jsx(Bo, { found: [...y.items, ...s.state.identifiedTemplates], heroClass: s.state.hero.heroClass }),
      /* @__PURE__ */ e.jsx("strong", { children: "Hidden chambers" }),
      y.chambers.length < Object.keys(pn).length && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Look for a wall that breathes: water, moss or ash where none should be." }),
      Object.keys(pn).filter((f) => y.chambers.includes(f)).map((f) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
        /* @__PURE__ */ e.jsx("strong", { children: pn[f].name }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: pn[f].enter })
      ] }, f)),
      /* @__PURE__ */ e.jsx("strong", { children: "Guardian records" }),
      !dt.some((f) => y.bosses[f] || y.enemies.includes(f)) && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "No guardian met yet." }),
      dt.filter((f) => y.bosses[f] || y.enemies.includes(f)).map((f) => {
        const z = y.bosses[f];
        return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
          /* @__PURE__ */ e.jsx("strong", { children: vs[f]?.name ?? f }),
          " ",
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: z ? `Felled ${z.slain}× · ended ${z.fell} run${z.fell === 1 ? "" : "s"}` : "Met, never felled" })
        ] }, f);
      })
    ] }),
    i === "stats" && /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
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
          /* @__PURE__ */ e.jsx("tbody", { children: Object.keys(Z).map((f) => /* @__PURE__ */ e.jsxs("tr", { children: [
            /* @__PURE__ */ e.jsxs("td", { children: [
              Z[f].icon,
              " ",
              Z[f].name
            ] }),
            /* @__PURE__ */ e.jsx("td", { children: R.bestDepthByClass[f] ?? "—" }),
            /* @__PURE__ */ e.jsx("td", { children: R.winsByClass[f] ?? 0 })
          ] }, f)) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", children: [
        /* @__PURE__ */ e.jsx("h3", { children: "Deaths by cause" }),
        Object.keys(R.deathsByCause).length === 0 ? /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "No deaths recorded yet. Long may it last." }) : /* @__PURE__ */ e.jsx("ul", { className: "spd-dmg-list", children: Object.entries(R.deathsByCause).sort((f, z) => z[1] - f[1]).slice(0, 10).map(([f, z]) => {
          const ye = Math.max(...Object.values(R.deathsByCause));
          return /* @__PURE__ */ e.jsxs("li", { children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-name", children: f }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-bar", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx("span", { style: { width: `${Math.round(z / ye * 100)}%` } }) }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-val", children: z })
          ] }, f);
        }) })
      ] })
    ] }),
    i === "lore" && /* @__PURE__ */ e.jsx(oo, { collectedLore: G, visitedRegions: s.state.visitedRegions }),
    i === "daily" && /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Daily Dungeon Scoreboard for ",
        /* @__PURE__ */ e.jsx("b", { children: S }),
        " (ranked by deepest floor, then fewest turns):"
      ] }),
      _.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "No Daily Dungeon runs completed today. Launch a Daily Run from Switch Class!" }) : _.map((f, z) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
        /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsxs("b", { children: [
            "#",
            z + 1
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
      ] }, `${f.dateKey}-${z}`))
    ] }),
    i === "identified" && /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", children: s.state.identifiedTemplates.map((f) => /* @__PURE__ */ e.jsxs("div", { className: "spd-item-tile", children: [
      /* @__PURE__ */ e.jsx("strong", { children: Qe[f]?.name ?? f }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: Qe[f]?.description })
    ] }, f)) }),
    i === "achievements" && /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", children: ot.filter((f) => !f.hidden || l.includes(f.id)).map((f) => {
      const z = l.includes(f.id), ye = !!f.spoiler && !z && !W;
      return /* @__PURE__ */ e.jsxs(
        "div",
        {
          className: "spd-item-tile",
          style: { opacity: z ? 1 : 0.45, borderColor: z ? "var(--gold-hi)" : void 0 },
          children: [
            /* @__PURE__ */ e.jsx("strong", { children: ye ? "Undiscovered deed" : `${f.icon} ${f.name}` }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: ye ? "Continue descending to uncover this deed." : f.desc })
          ]
        },
        f.id
      );
    }) }),
    i === "endings" && /* @__PURE__ */ e.jsx(sd, { profile: m }),
    i === "fieldcraft" && /* @__PURE__ */ e.jsx(nd, { profile: m, now: s.state.chronicle }),
    i === "history" && /* @__PURE__ */ e.jsx(Wo, { engine: s, history: t, onReplaySeed: a })
  ] }) });
}, jd = ({ bindings: s, onClose: t }) => {
  const l = hr(s);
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
  showCoopDiagOverlay: o,
  onToggleCoopDiagOverlay: c,
  onRequestCoopSync: i,
  onClose: u,
  onRefresh: m
}) => {
  const [h, b] = N.useState("potion_healing"), [k, $] = N.useState("rat");
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: u, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (y) => y.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(C, { name: "debug", size: 20 }),
        " Developer Debug"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: u, children: [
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
          c && /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${o ? "spd-btn-accent" : ""}`, onClick: c, children: o ? "Hide Live Overlay" : "Show Live Overlay" }),
          i && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: i, children: "↻ Force Sync" })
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
        const T = d.intents[y], B = j.botState;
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
          T ? ` · intent=${T.label}${T.confirmed ? "✓" : "?"}` : "",
          B ? ` · AI[${B.mode}] ${B.objective?.label ?? "idle"}${B.destination ? ` ->(${B.destination.x},${B.destination.y})` : ""} stuck=${B.stuckCount} (${B.lastDecisionReason})` : ""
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
      /* @__PURE__ */ e.jsx("select", { value: h, onChange: (y) => b(y.target.value), className: "spd-btn", children: Object.values(Qe).map((y) => /* @__PURE__ */ e.jsx("option", { value: y.templateId, children: y.name }, y.templateId)) }),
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
      /* @__PURE__ */ e.jsx("select", { value: k, onChange: (y) => $(y.target.value), className: "spd-btn", children: Object.keys(vs).map((y) => /* @__PURE__ */ e.jsx("option", { value: y, children: vs[y].name }, y)) }),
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
    const o = (c) => {
      if (c.ctrlKey || c.metaKey || c.altKey) return;
      const i = /^[123]$/.test(c.key) ? a[Number(c.key) - 1] : void 0;
      i && (c.preventDefault(), t(i.talentId));
    };
    return window.addEventListener("keydown", o), () => window.removeEventListener("keydown", o);
  }, [a, t]), a.length === 0 ? null : /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-levelup-modal", role: "dialog", "aria-label": `Level ${d.level}: choose one`, onClick: (o) => o.stopPropagation(), children: [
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
    /* @__PURE__ */ e.jsx("div", { className: "spd-levelup-grid", children: a.map((o, c) => /* @__PURE__ */ e.jsxs(
      "button",
      {
        className: "spd-levelup-card",
        onClick: () => t(o.talentId),
        children: [
          /* @__PURE__ */ e.jsxs("div", { className: "spd-levelup-card-head", children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-keycap", children: c + 1 }),
            /* @__PURE__ */ e.jsx("strong", { children: o.name }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-levelup-rank", children: Kt(o.talentId) > 1 ? `Rank ${o.currentRank} → ${o.nextRank}` : "New" })
          ] }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-levelup-stat", children: o.statPreview }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: o.description })
        ]
      },
      o.talentId
    )) })
  ] }) });
};
function yd({ offer: s, onPick: t }) {
  const l = s.kind === "antechamber", d = s.kind === "torch", a = l ? "Before the guardian" : d ? "You know this flame well" : `Ready yourself for ${Ps[s.region].name}`;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-boon-draft", role: "dialog", "aria-label": a, "data-testid": "prep-modal", children: [
    /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsxs("h3", { children: [
      /* @__PURE__ */ e.jsx(C, { name: l ? "shield" : "torch", size: 18 }),
      " ",
      a
    ] }) }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", style: { margin: "0 0 8px" }, children: l ? "The way ahead is quiet for a moment. Choose one." : d ? "Floors behind you, and it never went out. Improve your torch for the rest of the run." : "The road changes here. Choose one." }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))" }, children: yr(s).map((o, c) => /* @__PURE__ */ e.jsxs("button", { autoFocus: c === 0, className: "spd-item-tile spd-boon-tile", "data-prep": o.id, onClick: () => t(o.id), children: [
      /* @__PURE__ */ e.jsx("span", { style: { fontSize: 28 }, "aria-hidden": "true", children: o.icon }),
      /* @__PURE__ */ e.jsx("strong", { children: o.label }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: o.summary })
    ] }, o.id)) }),
    /* @__PURE__ */ e.jsx("div", { style: { display: "flex", justifyContent: "flex-end", marginTop: 8 }, children: /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => t(""), children: l ? "Take none" : "Take neither" }) })
  ] }) });
}
function vd(s) {
  const { offer: t, held: l, slots: d, onPick: a, onLater: o } = s, c = l.length >= d, [i, u] = N.useState(), m = (h) => Ks.get(h)?.name ?? h;
  return /* @__PURE__ */ e.jsx(
    rl,
    {
      title: "Choose a relic",
      icon: "spark",
      testId: "relic-draft",
      intro: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        "You carry a relic for the rest of the run. Each one helps and costs.",
        c ? " Your relic slots are full, so a new one means giving one up." : ""
      ] }),
      options: t.flatMap((h) => {
        const b = Ks.get(h);
        return b ? [{ id: h, name: b.name, icon: b.icon, lines: [/* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-up", children: "▲" }),
          " ",
          b.up
        ] }), /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-down", children: "▼" }),
          " ",
          b.down
        ] })] }] : [];
      }),
      none: "Take none",
      verb: (h) => c && i ? `Take ${h}, give up ${m(i)}` : `Take ${h}`,
      also: c ? {
        answered: !!i,
        needs: "Choose what to give up",
        ask: /* @__PURE__ */ e.jsxs("div", { className: "tw-lasting-give", role: "radiogroup", "aria-label": "Relic to give up", children: [
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Give up:" }),
          l.map((h) => /* @__PURE__ */ e.jsxs("button", { type: "button", role: "radio", "aria-checked": i === h, className: `spd-btn ${i === h ? "spd-btn-accent" : ""}`, onClick: () => u(h), children: [
            Ks.get(h)?.icon,
            " ",
            m(h)
          ] }, h))
        ] })
      } : void 0,
      onChoose: (h) => a(h, h && c ? i : void 0),
      onLater: o
    }
  );
}
function kd({
  onClose: s,
  discoveredEnemies: t = [],
  chronicle: l
}) {
  const [d] = N.useState(da), [a, o] = N.useState(""), [c, i] = N.useState("all"), { rules: u, monsters: m } = _o(a, t, (k, $) => Qt(k, $, d, l)), h = c === "all" || c === "rules", b = (c === "all" || c === "bestiary") && t.length > 0;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: s, children: /* @__PURE__ */ e.jsxs("section", { className: "spd-modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "spd-rules-title", onClick: (k) => k.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsx("h3", { id: "spd-rules-title", children: "Mechanics Codex & Bestiary" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: s, children: "Back to pause menu" })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginBottom: 6 }, role: "group", "aria-label": "Codex filter", children: [
      /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${c === "all" ? "spd-btn-accent" : ""}`, "aria-pressed": c === "all", onClick: () => i("all"), children: "All" }),
      /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${c === "rules" ? "spd-btn-accent" : ""}`, "aria-pressed": c === "rules", onClick: () => i("rules"), children: [
        "Rules (",
        u.length,
        ")"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${c === "bestiary" ? "spd-btn-accent" : ""}`, "aria-pressed": c === "bestiary", onClick: () => i("bestiary"), children: [
        "Bestiary (",
        m.length,
        ")"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("label", { htmlFor: "spd-rules-search", children: "Search rules or creatures met" }),
    /* @__PURE__ */ e.jsx("input", { id: "spd-rules-search", type: "search", value: a, onChange: (k) => o(k.target.value), autoFocus: !0 }),
    /* @__PURE__ */ e.jsxs("div", { "aria-live": "polite", children: [
      h && u.map((k) => /* @__PURE__ */ e.jsxs("article", { className: "spd-inspect-box", children: [
        /* @__PURE__ */ e.jsx("strong", { children: k.title }),
        " ",
        /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: k.category }),
        /* @__PURE__ */ e.jsx("p", { children: k.body })
      ] }, k.id)),
      b && m.map((k) => /* @__PURE__ */ e.jsxs("article", { className: "spd-inspect-box", children: [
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
      h && !u.length && (!b || !m.length) && /* @__PURE__ */ e.jsx("p", { children: "No matching entries." })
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
    const o = window.setTimeout(a, wd);
    return () => window.clearTimeout(o);
  }, []), /* @__PURE__ */ e.jsxs("button", { type: "button", className: "spd-death-scene", "data-testid": "death-scene", onClick: a, "aria-label": "Skip to the run summary", children: [
    /* @__PURE__ */ e.jsx("span", { className: "spd-death-name", children: s.chronicle?.name ?? Z[s.hero.heroClass].name }),
    /* @__PURE__ */ e.jsx("span", { className: "spd-death-cause", children: l.cause }),
    l.conditions.slice(0, 2).map((o, c) => /* @__PURE__ */ e.jsx("span", { className: "spd-death-cond", style: { animationDelay: `${0.7 + c * 0.35}s` }, children: o }, o)),
    /* @__PURE__ */ e.jsx("span", { className: "spd-death-skip", children: "Tap or press Space" })
  ] });
}, Sd = 2.3, $d = ({ state: s, still: t, onDone: l }) => {
  const d = Qs(s.ending, s.config.maxDepth), a = d.scene.length, [o, c] = N.useState(t ? a : 0), i = () => o >= a ? l() : c(a);
  return dl(i), N.useEffect(() => {
    if (o >= a) return;
    const u = window.setTimeout(() => c((m) => Math.min(a, m + 1)), Sd * 1e3);
    return () => window.clearTimeout(u);
  }, [o, a]), /* @__PURE__ */ e.jsxs("div", { className: `spd-ending spd-ending-${d.mood}`, style: { "--ending": d.color }, role: "dialog", "aria-label": d.title, "data-testid": "ending-scene", "data-ending": d.id, onClick: i, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-ending-text", "aria-live": "polite", children: [
      d.scene.map((u, m) => m <= o ? /* @__PURE__ */ e.jsx("p", { children: u }, m) : null),
      o >= a && /* @__PURE__ */ e.jsxs("div", { className: "spd-ending-name", children: [
        /* @__PURE__ */ e.jsx("span", { className: "spd-ending-rule", "aria-hidden": "true" }),
        /* @__PURE__ */ e.jsx("h2", { children: d.title }),
        /* @__PURE__ */ e.jsx("em", { children: d.epigraph }),
        /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", autoFocus: !0, onClick: (u) => {
          u.stopPropagation(), l();
        }, "data-testid": "ending-continue", children: "Continue" })
      ] })
    ] }),
    o < a && /* @__PURE__ */ e.jsx("span", { className: "spd-death-skip", children: "Tap or press Space to skip" })
  ] });
};
function It(s) {
  return s.status === "dead" ? `${s.chronicle?.name ?? "You"} fell on Floor ${Vs(s)}` : s.ending ? Qs(s.ending, s.config.maxDepth).title : "Victory";
}
const Id = ({ state: s, settlement: t }) => {
  const l = s.status === "dead" ? Jt(s) : null, d = s.ending ? Qs(s.ending, s.config.maxDepth) : null, a = t?.record ?? null, o = (t?.badges ?? []).map((u) => vr.find((m) => m.id === u)).filter((u) => !!u), c = !!(t && (t.newEnding || o.length || t.opened.length || t.bests.length)), i = kr(s.config);
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    d && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section spd-conclusion", "data-testid": "summary-ending", children: [
      /* @__PURE__ */ e.jsx("p", { children: d.memory }),
      t?.newEnding && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Written in the journal, under Endings." })
    ] }),
    l && (l.conditions.length > 0 || l.lost > 0) && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section spd-conclusion", "data-testid": "summary-death", children: [
      /* @__PURE__ */ e.jsx("h3", { children: "How it stood" }),
      /* @__PURE__ */ e.jsxs("ul", { children: [
        l.conditions.map((u) => /* @__PURE__ */ e.jsx("li", { children: u }, u)),
        l.lost > 0 && /* @__PURE__ */ e.jsxs("li", { children: [
          l.lost,
          " health lost ",
          l.turns <= 1 ? "in one turn" : `over the last ${l.turns} turns`,
          l.worst ? `, ${l.worst.amount} of it at once to ${l.worst.source}` : ""
        ] })
      ] })
    ] }),
    c && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section spd-conclusion", "data-testid": "summary-brought", children: [
      /* @__PURE__ */ e.jsx("h3", { children: "What this run brought" }),
      /* @__PURE__ */ e.jsxs("ul", { className: "spd-brought", children: [
        t.newEnding && /* @__PURE__ */ e.jsxs("li", { children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: d?.icon }),
          " An ending you had not seen: ",
          /* @__PURE__ */ e.jsx("strong", { children: d?.title })
        ] }),
        t.opened.map((u) => /* @__PURE__ */ e.jsxs("li", { children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: u.icon }),
          " ",
          u.kind,
          ": ",
          /* @__PURE__ */ e.jsx("strong", { children: u.name })
        ] }, `${u.kind}${u.name}`)),
        o.map((u) => /* @__PURE__ */ e.jsxs("li", { children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: u.icon }),
          " ",
          /* @__PURE__ */ e.jsx("strong", { children: u.name }),
          ". ",
          u.desc
        ] }, u.id)),
        t.bests.length > 0 && /* @__PURE__ */ e.jsxs("li", { children: [
          "Your best yet: ",
          t.bests.join(", ").toLowerCase()
        ] })
      ] })
    ] }),
    a && /* @__PURE__ */ e.jsx(Td, { record: a }),
    i === "seeded" && t?.record && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", "data-testid": "summary-seeded", children: "Played on a chosen seed: kept in the archive and the journal, with no embers or Ascension." }),
    t && !t.saved && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line spd-warn", role: "alert", children: "This browser would not store the result of this run. Its storage may be full or blocked." })
  ] });
}, Td = ({ record: s }) => {
  const t = [
    ["Wore", s.finalGear?.join(", ")],
    ["Aids", gn.filter((l) => s.aids?.includes(l.id)).map((l) => l.name).join(", ") || void 0],
    ["Origin", s.origin ? ks.get(s.origin)?.name : void 0],
    ["Omens", s.challenges?.map(Wt).join(", ")],
    ["Finds", s.rareFinds?.slice(0, 4).join(", ")]
  ];
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section spd-conclusion", "data-testid": "summary-build", children: [
    /* @__PURE__ */ e.jsx("h3", { children: Ht(s) }),
    /* @__PURE__ */ e.jsx("dl", { children: t.filter(([, l]) => l).map(([l, d]) => /* @__PURE__ */ e.jsxs(Ee.Fragment, { children: [
      /* @__PURE__ */ e.jsx("dt", { children: l }),
      /* @__PURE__ */ e.jsx("dd", { children: d })
    ] }, l)) })
  ] });
}, Dd = (s) => s?.focus({ preventScroll: !0 }), Ed = ({ state: s, eng: t, settlement: l, bestItem: d, prefs: a, coopState: o, coopServerUrl: c, aside: i, onEndless: u, onEndlessRush: m, onCoopEndless: h, onAgain: b, onReplay: k, onPractice: $, onNewRun: y, onJournal: j, onOpenRoomResults: T, onToast: B }) => {
  const A = Z[s.hero.heroClass], O = Ps[t.getFloor().region], v = !o && vn(s.config) ? kn(s.config) : null, R = v && Nr(v) ? Cn(v) : null, G = o ? null : wr(s);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-run-summary", "aria-labelledby": "spd-run-outcome", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-body", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-head", children: [
        /* @__PURE__ */ e.jsxs("h2", { id: "spd-run-outcome", className: s.status === "victory" ? "tw-won" : "tw-fell", children: [
          /* @__PURE__ */ e.jsx(C, { name: s.status === "victory" ? "crown" : "skull", size: 22 }),
          " ",
          s.status === "victory" ? s.ending ? It(s) : s.config.practice !== void 0 ? "Guardian Beaten" : s.config.scenario ? `${us.title}: Complete` : "Dungeon Conquered!" : It(s)
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-sub", children: [
          A.name,
          ", level ",
          s.hero.level,
          " · ",
          O.name,
          ", Floor ",
          Vs(s)
        ] }),
        /* @__PURE__ */ e.jsx("p", { className: "spd-summary-cause", children: s.status === "victory" ? s.ending ? Qs(s.ending, s.config.maxDepth).epigraph : s.config.practice !== void 0 ? "Practice only: nothing was added to your record." : s.config.scenario ? `You climbed out with ${Math.ceil(s.hero.torchFuel ?? 0)} oil left in the torch.` : s.config.bossRush ? "Five guardians, one after another." : "As far down as anyone has been." : s.causeOfDeath })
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
      o && /* @__PURE__ */ e.jsx(po, { state: o }),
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
            /* @__PURE__ */ e.jsx("dd", { children: A.subclasses.find((S) => S.id === s.hero.subclass)?.name })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "tw-keepsakes", children: [
        d && /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsx(Re, { item: d, displayColor: t.getItemDisplayColor(d), size: 26 }),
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
              const S = pa(), _ = Cr(S);
              return _ ? /* @__PURE__ */ e.jsx("small", { children: S.embers >= _.cost ? `Ready at the Hearth: ${_.name}` : `${_.cost - S.embers} more for ${_.name}` }) : null;
            })()
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsxs("span", { children: [
            "Seed",
            /* @__PURE__ */ e.jsx("b", { children: s.config.seed })
          ] }),
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-sm", onClick: () => void $n(v ? Sn(v) : s.config.seed).then((S) => B({ text: S ? v ? "Run code copied: it can be pasted into New run" : `Seed ${s.config.seed} copied` : "Could not copy the seed", tone: "warn" })), children: "Copy" })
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
        const S = Sr(s), _ = $r(s), W = s.runStats?.tacticalHits, Y = s.runStats?.telegraphsEvaded ?? 0, V = s.runStats?.recentHarm ?? [];
        return !S.length && _.length < 2 && !W && !Y && !(s.status === "dead" && V.length) ? null : /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-extra", children: [
          s.status === "dead" && V.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", "data-testid": "death-recap-timeline", children: [
            /* @__PURE__ */ e.jsx("h3", { children: "Final moments" }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", style: { lineHeight: 1.5 }, children: V.map((F, M) => /* @__PURE__ */ e.jsxs("span", { children: [
              M > 0 ? " → " : "",
              "Turn ",
              F.turn,
              ": ",
              /* @__PURE__ */ e.jsx("strong", { children: F.source }),
              " (-",
              F.amount,
              ", ",
              F.hpAfter,
              " HP)"
            ] }, `${F.turn}-${M}`)) })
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
            /* @__PURE__ */ e.jsx("ul", { className: "spd-dmg-list", children: S.map((F) => /* @__PURE__ */ e.jsxs("li", { children: [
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
              /* @__PURE__ */ e.jsx("tbody", { children: _.map((F, M) => /* @__PURE__ */ e.jsxs("tr", { className: F.last ? "spd-floor-last" : void 0, children: [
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
              ] }, M)) })
            ] })
          ] })
        ] });
      })(),
      !o && Zt(s.config.seed) && /* @__PURE__ */ e.jsx(Ir, { engine: t, serverUrl: c }),
      s.config.endless && (() => {
        const S = Tr().slice(0, 5);
        return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 10 }, children: [
          /* @__PURE__ */ e.jsxs("strong", { style: { fontSize: "var(--spd-fs-lg)" }, children: [
            "Endless Depths: best on seed ",
            s.config.seed
          ] }),
          /* @__PURE__ */ e.jsx("ol", { className: "spd-endless-board", children: Dr(s.config.seed).map((_, W) => /* @__PURE__ */ e.jsxs("li", { children: [
            "Floor ",
            _.depth,
            " · ",
            _.score.toLocaleString(),
            " pts · ",
            Z[_.heroClass]?.name ?? _.heroClass,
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
              Z[_.heroClass]?.name ?? _.heroClass,
              " (",
              _.mode,
              ") · ",
              _.date
            ] }, `${_.seed}-${W}`)) })
          ] })
        ] });
      })(),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row spd-summary-links", children: [
        G && $ && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", "data-testid": "practise-guardian", title: "A fixed kit, and nothing counts toward your record.", onClick: () => $(G.stage), children: [
          "Practise against ",
          ta(G)
        ] }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => j(), children: [
          /* @__PURE__ */ e.jsx(C, { name: "journal", size: 16 }),
          " Journal"
        ] }),
        T && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            onClick: () => {
              T();
            },
            children: "Room results"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row spd-summary-actions", children: [
      !o && t.canContinueEndless() && /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          title: "Keep going below the final boss: scaling floors with no end, ranked per seed",
          onClick: u,
          children: "Continue into the Endless Depths"
        }
      ),
      !o && t.canContinueEndlessRush() && m && /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          title: "Continue into remixed Stage 6+ Abyssal guardian trials",
          onClick: m,
          children: "Continue into Endless Boss Rush"
        }
      ),
      o && Er(o) && h && /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          title: "Carry the party below Floor 25 or Stage 5 into Endless trials",
          onClick: h,
          children: "Continue Party into Endless"
        }
      ),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", ref: Dd, "data-testid": "play-again", onClick: b, children: [
        /* @__PURE__ */ e.jsx(C, { name: "sword", size: 16 }),
        " Play Again (",
        A.name,
        ")"
      ] }),
      i && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", "data-testid": "end-aside", onClick: i.onBack, children: [
        "Back to ",
        i.what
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
}, Ns = [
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
function ua(s) {
  const t = Rd[s];
  return {
    ...t,
    hp: t.maxHp,
    statuses: [...t.statuses]
  };
}
function cl(s) {
  const t = s?.weaponId && Ns.some((d) => d.id === s.weaponId) ? s.weaponId : Ns[0].id, l = ua(s?.dummyKind ?? "straw");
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
function Tt(s, t) {
  const l = t.weaponId && Ns.some((a) => a.id === t.weaponId) ? t.weaponId : s.weaponId, d = t.dummyKind ? ua(t.dummyKind) : s.dummy;
  return {
    ...s,
    weaponId: l,
    dummy: d,
    log: [
      ...s.log.slice(-11),
      `Equipped ${Ns.find((a) => a.id === l)?.name ?? l}; target: ${d.name}.`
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
  const l = Ns.find((k) => k.id === s.weaponId) ?? Ns[0], d = new Set(s.dummy.statuses);
  let a = 0, o = null, c = s.dummy.dr;
  t === "melee" ? (a = Math.round((l.minDmg + l.maxDmg) / 2), d.has("frozen") && (a = Math.round(a * 1.35), o = "Shatter", d.delete("frozen")), c = Math.max(0, c - (l.armorPierce ?? 0))) : t === "fire" ? (a = 9, c = 0, d.has("oiled") ? (a = Math.round(a * 1.8), o = "Flash Ignition", d.delete("oiled"), d.add("burning")) : d.has("wet") ? (a = Math.max(2, Math.round(a * 0.6)), o = "Steam Extinguish", d.delete("wet")) : d.add("burning")) : t === "frost" ? (a = 8, c = 0, d.has("wet") ? (a = Math.round(a * 1.25), o = "Deep Freeze", d.delete("wet"), d.add("frozen")) : d.has("burning") ? (a = Math.round(a * 1.4), o = "Thermal Shock", d.delete("burning")) : d.add("chilled")) : t === "lightning" ? (a = 8, c = 0, d.has("wet") && (a = Math.round(a * 1.5), o = "Shock Chain"), d.add("shocked")) : t === "poison" && (a = 6, c = 0, d.add("poisoned"));
  const i = Math.max(1, a - c);
  let u = s.dummy.hp - i;
  const m = o ? `Turn ${s.turn + 1}: ${t.toUpperCase()} triggers ${o} for ${i} dmg!` : `Turn ${s.turn + 1}: ${t.toUpperCase()} deals ${i} dmg.`;
  let h = "";
  if (u <= 0) {
    const k = ua(s.dummy.kind);
    u = k.maxHp, d.clear(), k.statuses.forEach(($) => d.add($)), h = " Dummy shattered and reset.";
  }
  const b = o && !s.combosTriggered.includes(o) ? [...s.combosTriggered, o] : s.combosTriggered;
  return {
    damage: i,
    combo: o,
    state: {
      ...s,
      turn: s.turn + 1,
      totalDamage: s.totalDamage + i,
      hits: s.hits + 1,
      combosTriggered: b,
      dummy: {
        ...s.dummy,
        hp: u,
        statuses: [...d]
      },
      log: [...s.log.slice(-11), `${m}${h}`]
    }
  };
}
const Fd = ({ mode: s }) => {
  const t = Object.values(Fr[s]), l = el.find((d) => d.id === s)?.label ?? "Off";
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
  const [t, l] = N.useState(null), d = Cn(s);
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "seed-share-panel", children: [
    /* @__PURE__ */ e.jsx("strong", { children: "Share this run" }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
      "Seed ",
      s.seed,
      " · ",
      ia(s)
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginTop: 6 }, children: /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", "data-testid": "copy-run-code", onClick: () => void $n(Sn(s)).then((a) => l(a ? "Copied. It can be pasted into New run." : "Could not copy.")), children: "Copy run code" }) }),
    d && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: d }),
    t && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", role: "status", style: { marginTop: 4 }, children: t })
  ] });
}, _d = ({ heroClass: s, onClose: t }) => {
  const [l, d] = N.useState(() => cl({ heroClass: s })), a = Math.max(0, Math.min(100, Math.round(l.dummy.hp / l.dummy.maxHp * 100))), o = (c) => {
    d((i) => Ad(i, c).state);
  };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: t, children: /* @__PURE__ */ e.jsxs("section", { className: "spd-modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "spd-sandbox-title", onClick: (c) => c.stopPropagation(), "data-testid": "hearth-sandbox-modal", children: [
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
    /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: ["straw", "armored", "wet", "oiled"].map((c) => /* @__PURE__ */ e.jsx(
      "button",
      {
        className: `spd-btn ${l.dummy.kind === c ? "spd-btn-accent" : ""}`,
        "aria-pressed": l.dummy.kind === c,
        onClick: () => d((i) => Tt(i, { dummyKind: c })),
        children: c[0].toUpperCase() + c.slice(1)
      },
      c
    )) }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", style: { marginTop: 8 }, children: "Weapon" }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: Ns.map((c) => /* @__PURE__ */ e.jsx(
      "button",
      {
        className: `spd-btn ${l.weaponId === c.id ? "spd-btn-accent" : ""}`,
        "aria-pressed": l.weaponId === c.id,
        onClick: () => d((i) => Tt(i, { weaponId: c.id })),
        children: c.name
      },
      c.id
    )) }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", style: { marginTop: 8 }, children: "Strike / Cast" }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: [
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", onClick: () => o("melee"), children: "Melee" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => o("fire"), children: "Firebolt" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => o("frost"), children: "Frost" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => o("lightning"), children: "Lightning" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => o("poison"), children: "Venom" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => d((c) => Bd(c)), children: "↺ Reset" })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-inspect-box", style: { marginTop: 8 }, "aria-live": "polite", children: l.log.slice(-5).map((c, i) => /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: c }, i)) })
  ] }) });
}, Od = ({ bundle: s, onClose: t }) => {
  const [l, d] = N.useState(s), [a, o] = N.useState(Math.max(0, s.frames.length - 1)), [c, i] = N.useState(!1), [u, m] = N.useState(0), [h, b] = N.useState(""), [k, $] = N.useState(null), y = l.frames, j = y[a] ?? y[0];
  N.useEffect(() => {
    if (!c) return;
    const A = window.setInterval(() => {
      o((O) => O >= y.length - 1 ? (i(!1), O) : O + 1);
    }, 450);
    return () => window.clearInterval(A);
  }, [c, y.length]);
  const T = 11, B = 5;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: t, children: /* @__PURE__ */ e.jsxs("section", { className: "spd-modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "spd-replay-title", onClick: (A) => A.stopPropagation(), "data-testid": "replay-viewer-modal", children: [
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
      u,
      "°"
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginTop: 6 }, children: [
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => o((A) => pt(A, -1, y.length)), children: "◀ Step" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", onClick: () => i((A) => !A), children: c ? "⏸ Pause" : "▶ Play" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => o((A) => pt(A, 1, y.length)), children: "Step ▶" }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => m((A) => (A + 90) % 360), children: [
        "↻ Rotate Camera (",
        u,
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
          onChange: (A) => o(Number(A.target.value)),
          style: { width: "100%" }
        }
      )
    ] }),
    j && /* @__PURE__ */ e.jsx("div", { className: "spd-replay-grid", role: "img", "aria-label": `Replay frame at turn ${j.turn}, camera ${u} degrees`, children: Array.from({ length: T * T }, (A, O) => {
      const v = O % T - B, R = Math.floor(O / T) - B, G = v === 0 && R === 0, S = j.enemies.find((_) => {
        const W = Rr(_.x, _.y, j.heroX, j.heroY, u);
        return W.x === v && W.y === R;
      });
      return /* @__PURE__ */ e.jsx(
        "span",
        {
          className: `spd-replay-cell ${G ? "is-hero" : S ? "is-enemy" : ""}`,
          title: G ? "Hero" : S ? `${S.name} (${S.hp}/${S.maxHp})` : void 0,
          children: G ? "@" : S ? S.name[0]?.toUpperCase() ?? "E" : "·"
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
        onClick: () => void $n(Br(l)).then((A) => $(A ? "Replay JSON copied!" : "Copy failed")),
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
          onChange: (A) => b(A.target.value),
          style: { flex: 1 }
        }
      ),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn",
          onClick: () => {
            const A = Ar(h);
            if (!A) {
              $("Invalid replay JSON");
              return;
            }
            d(A), o(0), b(""), $(`Loaded replay (${A.frames.length} frames)`);
          },
          children: "Import"
        }
      )
    ] }),
    k && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", role: "status", style: { marginTop: 4 }, children: k })
  ] }) });
}, hl = 1, pl = 12 * 1024 * 1024, Nn = [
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
function Dt(s) {
  if (!s || Or(s) || Lr(s) || s.status !== "playing") return !1;
  const t = s.floors;
  return !!(t && typeof t == "object" && Object.keys(t).length > 0 && t[s.currentDepth]);
}
async function Ld(s, t) {
  const l = {};
  for (const c of Nn) {
    const i = jn.getItem(c);
    i !== null && (l[c] = i);
  }
  const d = await mt(s), a = await mt(sl(s)), o = {
    app: "torchworn",
    v: hl,
    build: t,
    made: (/* @__PURE__ */ new Date()).toISOString(),
    keys: l,
    ...Dt(d) ? { run: d } : {},
    ...Dt(a) ? { aside: a } : {}
  };
  return JSON.stringify(o);
}
const Qn = "This is not a Torchworn progress file.", xn = "This file is damaged. Nothing was changed.";
function Md(s) {
  if (s.length > pl) return { ok: !1, why: Qn };
  let t;
  try {
    t = JSON.parse(s);
  } catch {
    return { ok: !1, why: Qn };
  }
  if (!t || typeof t != "object" || t.app !== "torchworn" || typeof t.v != "number") return { ok: !1, why: Qn };
  if (t.v > hl) return { ok: !1, why: "This file is from a newer version of the game. Update first, then try again." };
  if (!t.keys || typeof t.keys != "object" || Array.isArray(t.keys)) return { ok: !1, why: xn };
  const l = new Set(Nn);
  for (const [o, c] of Object.entries(t.keys)) {
    if (!l.has(o) || typeof c != "string") return { ok: !1, why: xn };
    try {
      JSON.parse(c);
    } catch {
      return { ok: !1, why: xn };
    }
  }
  let d = 0;
  for (const o of ["aside", "run"]) {
    if (t[o] === void 0) continue;
    if (Number(t[o]?.version ?? 0) > Pr) return { ok: !1, why: "The run in this file is from a newer version of the game. Update first, then try again." };
    try {
      const i = _r.fromState(structuredClone(t[o]));
      if (i.state.status !== "playing" || !i.getFloor()?.tiles?.length || !(i.state.hero.hp > 0)) throw new Error("not a run in progress");
      o === "run" && (d = Vs(i.state));
    } catch {
      return { ok: !1, why: xn };
    }
  }
  const a = typeof t.made == "string" && !Number.isNaN(Date.parse(t.made)) ? ` from ${new Date(t.made).toLocaleDateString()}` : "";
  return { ok: !0, file: t, what: `Progress${a}${d ? `, with a run on floor ${d}` : ", with no run under way"}${t.aside ? " and one set aside" : ""}` };
}
async function zd(s, t) {
  const l = new Map(Nn.map((a) => [a, jn.getItem(a)])), d = (a) => Mr(() => {
    for (const o of Nn) {
      const c = a(o);
      c == null ? jn.removeItem(o) : jn.setItem(o, c);
    }
  });
  return t.aside && !await ut(sl(s), t.aside) || t.run && !await ut(s, t.run) ? !1 : d((a) => t.keys[a]) ? !0 : (d((a) => l.get(a)), !1);
}
function Hd({ port: s }) {
  const t = N.useRef(null), [l, d] = N.useState(""), [a, o] = N.useState(null), c = async () => {
    try {
      await s.beforeExport();
      const m = URL.createObjectURL(new Blob([await Ld(s.slotKey, ma)], { type: "application/json" })), h = document.createElement("a");
      h.href = m, h.download = `torchworn-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`, h.click(), window.setTimeout(() => URL.revokeObjectURL(m), 1e4), d("Saved to a file. Keep it somewhere other than this device.");
    } catch {
      d("The file could not be made.");
    }
  }, i = async (m) => {
    if (!m) return;
    if (o(null), m.size > pl) {
      d("This is not a Torchworn progress file.");
      return;
    }
    const h = Md(await m.text());
    h.ok ? (d(""), o(h)) : d(h.why);
  }, u = async () => {
    a && (s.beforeImport(), await zd(s.slotKey, a.file) ? s.onImported() : (s.onRefused(), o(null), d("There is not enough room on this device. Nothing was changed.")));
  };
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Your run, journal, unlocks and settings live only in this browser. A file moves them to another device. Scores stay behind." }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-set-options", children: [
      /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", "data-testid": "progress-save", onClick: () => void c(), children: "Save to a file" }),
      /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", "data-testid": "progress-load", onClick: () => t.current?.click(), children: "Bring back from a file" }),
      /* @__PURE__ */ e.jsx("input", { ref: t, type: "file", accept: "application/json,.json", hidden: !0, "data-testid": "progress-input", onChange: (m) => {
        i(m.target.files?.[0]), m.target.value = "";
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
        /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", onClick: () => o(null), children: "Keep what is here" }),
        /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn spd-btn-ghost-danger", "data-testid": "progress-replace", onClick: () => void u(), children: "Replace it" })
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
let Et = "display";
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
], Qd = ({ prefs: s, onChange: t, onClose: l, hudLayout: d, onHudLayoutChange: a, initialTab: o, progress: c, aidsNote: i }) => {
  const [u, m] = N.useState(o ?? Et), [h, b] = N.useState(!1), k = N.useRef(null), $ = (B, A) => t({ ...s, [B]: A }), y = (B) => {
    Et = B, m(B), b(!1), k.current && (k.current.scrollTop = 0);
  }, j = () => {
    if (!h) return b(!0);
    b(!1), Hs.clear(), t({ ...Ur(), heroTint: s.heroTint }), a({ ...Yr });
  }, T = { prefs: s, onChange: t, set: $, hudLayout: d, onHudLayoutChange: a, progress: c, aidsNote: i };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-settings", "aria-labelledby": "spd-settings-heading", "data-testid": "settings", onClick: (B) => B.stopPropagation(), children: [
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
    /* @__PURE__ */ e.jsx("div", { className: "tw-tabs spd-set-tabs", role: "group", "aria-label": "Settings section", children: Kd.map(([B, A]) => /* @__PURE__ */ e.jsx("button", { type: "button", className: `tw-tab ${u === B ? "active" : ""}`, "aria-pressed": u === B, "data-testid": `settings-tab-${B}`, onClick: () => y(B), children: A }, B)) }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-set-body", ref: k, children: [
      u === "display" && /* @__PURE__ */ e.jsx(Jd, { ...T }),
      u === "sound" && /* @__PURE__ */ e.jsx(Xd, { ...T }),
      u === "gameplay" && /* @__PURE__ */ e.jsx(Zd, { ...T }),
      u === "controls" && /* @__PURE__ */ e.jsx(ec, { ...T }),
      u === "access" && /* @__PURE__ */ e.jsx(sc, { ...T }),
      /* @__PURE__ */ e.jsx(Yd, {}),
      /* @__PURE__ */ e.jsx("div", { className: "spd-set-foot", children: /* @__PURE__ */ e.jsx("button", { type: "button", className: `spd-btn ${h ? "spd-btn-danger" : ""}`, onClick: j, "data-testid": "settings-reset", children: h ? "Tap again to reset every tab" : "Reset all settings" }) })
    ] })
  ] }) });
}, Jd = ({ prefs: s, onChange: t, set: l, hudLayout: d, onHudLayoutChange: a }) => {
  const o = s.gfxAuto !== !1, c = bt(s.graphicsOverrides), i = (h, b) => {
    const k = { ...c };
    b === "auto" ? delete k[h] : b === "true" || b === "false" ? k[h] = b === "true" : h === "particleQuality" || h === "textureDetail" || h === "modelDetail" ? k[h] = b : k[h] = Number(b), t({ ...s, gfxAuto: !1, graphicsOverrides: bt(k) });
  }, [u, m] = N.useState(() => typeof document < "u" && !!document.fullscreenElement);
  return N.useEffect(() => {
    const h = () => m(!!document.fullscreenElement);
    return document.addEventListener("fullscreenchange", h), () => document.removeEventListener("fullscreenchange", h);
  }, []), /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(ze, { title: "Graphics", children: [
      /* @__PURE__ */ e.jsx(
        ys,
        {
          label: "Quality",
          testId: "gfx",
          value: o ? "auto" : s.gfxQuality,
          options: [["auto", "Auto"], ["low", "Low"], ["medium", "Medium"], ["high", "High"], ["ultra", "Ultra"]],
          onChange: (h) => {
            t(h === "auto" ? { ...s, gfxAuto: !0, gfxQuality: s.gfxQuality === "ultra" ? "high" : s.gfxQuality, graphicsOverrides: {} } : { ...s, gfxAuto: !1, gfxQuality: h, graphicsOverrides: {} });
          }
        }
      ),
      o && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", "data-testid": "gfx-auto-note", children: [
        "Now ",
        s.gfxQuality[0].toUpperCase() + s.gfxQuality.slice(1),
        ". Auto steps down when play stutters and back up once it runs smoothly."
      ] }),
      /* @__PURE__ */ e.jsxs("details", { className: "spd-set-more", children: [
        /* @__PURE__ */ e.jsx("summary", { children: "Advanced graphics" }),
        /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Changing one of these turns Auto off. Picking a quality above clears them." }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-graphics-grid", children: Vd.map(({ key: h, label: b, options: k }) => /* @__PURE__ */ e.jsxs("label", { children: [
          /* @__PURE__ */ e.jsx("span", { children: b }),
          /* @__PURE__ */ e.jsxs("select", { value: String(c[h] ?? "auto"), onChange: ($) => i(h, $.target.value), children: [
            /* @__PURE__ */ e.jsx("option", { value: "auto", children: "Preset" }),
            k.map(([$, y]) => /* @__PURE__ */ e.jsx("option", { value: $, children: y }, $))
          ] })
        ] }, h)) }),
        /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Post-processing antialiasing needs bloom on. Your device may cap some of these." }),
        /* @__PURE__ */ e.jsx(se, { label: "Performance panel", hint: "Frame time, draw calls and triangles", checked: !!s.showPerf, onChange: (h) => l("showPerf", h) })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs(ze, { title: "View", children: [
      /* @__PURE__ */ e.jsx(ys, { label: "Camera", value: s.cameraMode ?? "classic", options: [["classic", "Classic"], ["topdown", "Top-down"], ["close", "Close-up"]], onChange: (h) => l("cameraMode", h) }),
      /* @__PURE__ */ e.jsx(xs, { label: "Brightness", min: 0.7, max: 1.4, value: s.brightness ?? 1, onChange: (h) => l("brightness", h) }),
      /* @__PURE__ */ e.jsx(se, { label: "Region colours", hint: "Each region has its own tint, and the view greys at low health", checked: s.colorGrade !== !1, onChange: (h) => l("colorGrade", h) }),
      /* @__PURE__ */ e.jsx(
        xs,
        {
          label: "Combat particles",
          hint: "0% turns them off",
          step: 0.1,
          value: s.combatParticles === !1 ? 0 : s.combatParticleIntensity ?? 1,
          onChange: (h) => t({ ...s, combatParticles: h > 0, combatParticleIntensity: h })
        }
      ),
      typeof document < "u" && document.fullscreenEnabled && /* @__PURE__ */ e.jsx(
        se,
        {
          label: "Full screen",
          checked: u,
          onChange: (h) => {
            (h ? document.documentElement.requestFullscreen() : document.exitFullscreen()).catch(() => {
            });
          }
        }
      )
    ] }),
    /* @__PURE__ */ e.jsxs(ze, { title: "Interface", children: [
      /* @__PURE__ */ e.jsx(ys, { label: "Interface size", value: s.uiScale, options: [[90, "90%"], [100, "100%"], [115, "115%"], [130, "130%"]], onChange: (h) => l("uiScale", h) }),
      /* @__PURE__ */ e.jsx(se, { label: "Larger text", hint: "Game log and item names", checked: s.largeText, onChange: (h) => l("largeText", h) }),
      /* @__PURE__ */ e.jsx(se, { label: "Compact action bar", checked: d.actionBarMode === "compact", onChange: (h) => a({ ...d, actionBarMode: h ? "compact" : "standard" }) }),
      /* @__PURE__ */ e.jsx(se, { label: "Corner map", hint: "On small screens the map button opens it", checked: !d.mapHidden, onChange: (h) => a({ ...d, mapHidden: !h }) }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-set-row is-choice", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "spd-set-label", children: [
          "Action bar buttons",
          /* @__PURE__ */ e.jsx("small", { children: "Anything left out stays in the Menu" })
        ] }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-set-options", role: "group", "aria-label": "Action bar buttons", children: zr.map((h) => {
          const b = !d.dockHidden.includes(h);
          return /* @__PURE__ */ e.jsx("button", { type: "button", className: `spd-btn ${b ? "spd-btn-accent" : ""}`, "aria-pressed": b, "data-testid": `dock-${h}`, onClick: () => a({ ...d, dockHidden: b ? [...d.dockHidden, h] : d.dockHidden.filter((k) => k !== h) }), children: Hr[h] }, h);
        }) })
      ] }),
      /* @__PURE__ */ e.jsx(ys, { label: "Controls held sideways", hint: "Which thumb gets the action bar on a phone turned on its side", value: d.dockSide, options: [["left", "Left"], ["right", "Right"]], onChange: (h) => a({ ...d, dockSide: h }) }),
      /* @__PURE__ */ e.jsx(se, { label: "Collapse the game log", checked: d.logCollapsed, onChange: (h) => a({ ...d, logCollapsed: h }) }),
      ha() && /* @__PURE__ */ e.jsx(se, { label: "Show total floors", hint: "Floor 3/25 instead of Floor 3", checked: !!s.showConventionalDepth, onChange: (h) => l("showConventionalDepth", h) })
    ] })
  ] });
}, Xd = ({ prefs: s, set: t }) => /* @__PURE__ */ e.jsxs(ze, { title: "Volume", children: [
  /* @__PURE__ */ e.jsx(xs, { label: "Master", value: s.masterVolume ?? 1, onChange: (l) => t("masterVolume", l) }),
  /* @__PURE__ */ e.jsx(xs, { label: "Effects", value: s.sfxVolume, onChange: (l) => t("sfxVolume", l) }),
  /* @__PURE__ */ e.jsx(xs, { label: "Music", value: s.musicVolume, onChange: (l) => t("musicVolume", l) }),
  /* @__PURE__ */ e.jsx(xs, { label: "Ambience", value: s.ambienceVolume, onChange: (l) => t("ambienceVolume", l) }),
  /* @__PURE__ */ e.jsx(xs, { label: "Interface", value: s.uiVolume, onChange: (l) => t("uiVolume", l) }),
  /* @__PURE__ */ e.jsx(xs, { label: "Unsettling sounds", hint: "Whispers, steps and breathing at low sanity", value: s.unsettlingVolume ?? 0.7, onChange: (l) => t("unsettlingVolume", l), testId: "pref-unsettling" })
] }), Zd = ({ prefs: s, set: t, progress: l }) => {
  const [d, a] = N.useState(!1), [o, c] = N.useState(""), i = !!s.playNotes && Hs.any(), u = i ? Wr(Hs.read(), ma) : "", m = () => {
    const h = () => {
      a(!0), c("This browser blocks copying. Select the text instead.");
    }, b = navigator.clipboard?.writeText(u);
    b ? b.then(() => c("Copied. Paste it wherever you like."), h) : h();
  };
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(ze, { title: "Play", children: [
      /* @__PURE__ */ e.jsx(ys, { label: "Animation speed", value: s.animMode, options: [["normal", "Normal"], ["fast", "Fast"], ["instant", "Instant"]], onChange: (h) => t("animMode", h) }),
      /* @__PURE__ */ e.jsx(se, { label: "Enemy intent markers", hint: "Show what each foe will do next", checked: s.intentPips !== !1, onChange: (h) => t("intentPips", h) }),
      /* @__PURE__ */ e.jsx(se, { label: "Traces of earlier heroes", hint: "Your own fallen may be met again on later runs", checked: s.legacyTraces !== !1, onChange: (h) => t("legacyTraces", h), testId: "pref-traces" }),
      /* @__PURE__ */ e.jsx(se, { label: "Cards for good finds", hint: "A Rare or better piece of gear shows what it does, with Wear, Keep and Salvage", checked: s.findCards !== !1, onChange: (h) => t("findCards", h), testId: "pref-finds" }),
      /* @__PURE__ */ e.jsx(se, { label: "First-time tips", hint: "Explain new things as they appear", checked: s.contextTips !== !1, onChange: (h) => t("contextTips", h) }),
      /* @__PURE__ */ e.jsx(se, { label: "I know the genre", hint: "New runs skip the small lessons on floors 1 to 3. Daily and weekly runs keep them, so they stay the same for everyone", checked: !!s.knowsGenre, onChange: (h) => t("knowsGenre", h), testId: "pref-genre" }),
      /* @__PURE__ */ e.jsx(se, { label: "Skip danger warnings", hint: "Step on traps and lava, drink unknown potions near foes, or use forge stations, without being asked", checked: !!s.skipConfirms, onChange: (h) => t("skipConfirms", h) })
    ] }),
    l && /* @__PURE__ */ e.jsx(ze, { title: "Your progress", children: /* @__PURE__ */ e.jsx(Hd, { port: l }) }),
    /* @__PURE__ */ e.jsxs(ze, { title: "Play notes", children: [
      /* @__PURE__ */ e.jsx(
        se,
        {
          label: "Keep play notes on this device",
          hint: "Your hero, path and what killed you, and totals of time per floor, healing, guardian fights, taps, offers turned down and deaths, in solo runs. Never sent anywhere. Dropped after 30 days; turning this off deletes them.",
          checked: !!s.playNotes,
          onChange: (h) => {
            Hs.clear(), a(!1), c(""), t("playNotes", h);
          },
          testId: "pref-play-notes"
        }
      ),
      i && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsxs("div", { className: "spd-set-options", children: [
          /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", onClick: m, "data-testid": "copy-play-notes", children: "Copy my play notes" }),
          /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", "aria-expanded": d, onClick: () => a(!d), children: d ? "Hide" : "Read them" }),
          /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", onClick: () => {
            Hs.clear(), a(!1), c("Deleted.");
          }, children: "Delete" })
        ] }),
        d && /* @__PURE__ */ e.jsx("pre", { className: "spd-report-preview", "data-testid": "play-notes-text", children: u })
      ] }),
      /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", role: "status", children: o })
    ] })
  ] });
}, ec = ({ prefs: s, set: t, hudLayout: l, onHudLayoutChange: d }) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
  /* @__PURE__ */ e.jsxs(ze, { title: "Touch and mouse", children: [
    /* @__PURE__ */ e.jsx(
      se,
      {
        label: "On-screen D-pad",
        hint: "Tapping the floor to move always works",
        checked: qr(l, s.showDpad, !1),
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
  /* @__PURE__ */ e.jsxs(ze, { title: "Keyboard", children: [
    /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
      "Pick an action, then press its new key. ",
      bn("help", s.keyBindings).map(fn).join("/"),
      " lists every shortcut."
    ] }),
    /* @__PURE__ */ e.jsx(nc, { bindings: s.keyBindings ?? {}, onChange: (a) => t("keyBindings", a) })
  ] })
] }), sc = ({ prefs: s, onChange: t, set: l, aidsNote: d }) => {
  const a = s.mindEffects ?? "full", o = s.colorVision ?? "off", c = s.reduceMotion ? "Already off with reduced motion" : void 0;
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(ze, { title: "Aids for a gentler run", children: [
      /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: d ?? "For your next run. It counts like any other, but opens no Ascension level." }),
      /* @__PURE__ */ e.jsx(Gr, { value: s.aids ?? [], onChange: (i) => l("aids", i) })
    ] }),
    /* @__PURE__ */ e.jsxs(ze, { title: "Motion and flashing", children: [
      /* @__PURE__ */ e.jsx(se, { label: "Reduce motion", hint: "No screen shake, hit pauses or pulsing overlays", checked: s.reduceMotion, onChange: (i) => l("reduceMotion", i) }),
      /* @__PURE__ */ e.jsx(se, { label: "Camera shake", hint: c, disabled: s.reduceMotion, checked: !s.reduceMotion && s.combatShake !== !1, onChange: (i) => l("combatShake", i) }),
      /* @__PURE__ */ e.jsx(se, { label: "Pause on heavy hits", hint: c, disabled: s.reduceMotion, checked: !s.reduceMotion && s.combatHitStop !== !1, onChange: (i) => l("combatHitStop", i) }),
      /* @__PURE__ */ e.jsx(se, { label: "Combat flashes", checked: s.combatFlashes !== !1, onChange: (i) => l("combatFlashes", i) }),
      /* @__PURE__ */ e.jsx(se, { label: "Steady flame", hint: "Your torch never flickers", checked: !!s.steadyFlame, onChange: (i) => l("steadyFlame", i), testId: "pref-steady-flame" })
    ] }),
    /* @__PURE__ */ e.jsxs(ze, { title: "Low sanity", children: [
      /* @__PURE__ */ e.jsx(ys, { label: "Visions", hint: "Looks only; the rules stay the same", testId: "pref-mind", value: a, options: [["full", "Full"], ["reduced", "Reduced"], ["off", "Off"]], onChange: (i) => l("mindEffects", i) }),
      /* @__PURE__ */ e.jsx(se, { label: "Blurred screen edges", disabled: a === "off", checked: a !== "off" && s.mindDistortion !== !1, onChange: (i) => l("mindDistortion", i), testId: "pref-distortion" })
    ] }),
    /* @__PURE__ */ e.jsxs(ze, { title: "Colour and shape", children: [
      /* @__PURE__ */ e.jsx(
        ys,
        {
          label: "Colour vision",
          value: o,
          options: el.map(({ id: i, label: u }) => [i, u]),
          onChange: (i) => t({ ...s, colorVision: i, shapeCues: i !== "off" ? !0 : s.shapeCues })
        }
      ),
      o !== "off" && /* @__PURE__ */ e.jsx(Fd, { mode: o }),
      /* @__PURE__ */ e.jsx(se, { label: "Shape cues", hint: "Threat tiles show ✕ melee, ○ ranged, ◇ area", checked: !!s.shapeCues, onChange: (i) => l("shapeCues", i) })
    ] }),
    /* @__PURE__ */ e.jsxs(ze, { title: "Hearing and screen readers", children: [
      /* @__PURE__ */ e.jsx(se, { label: "Sound captions", hint: "Important sounds in words, with their direction", checked: s.soundCaptions === !0, onChange: (i) => l("soundCaptions", i), testId: "pref-captions" }),
      /* @__PURE__ */ e.jsx(se, { label: "Audio guide", hint: "Chimes from nearby doors, stairs, traps and lava", checked: !!s.audioCues, onChange: (i) => l("audioCues", i) }),
      /* @__PURE__ */ e.jsx(se, { label: "Announce the game log", hint: "Screen readers speak danger, bosses and finds", checked: s.announceLog !== !1, onChange: (i) => l("announceLog", i) }),
      /* @__PURE__ */ e.jsx(se, { label: "Speak every turn", hint: "For a screen reader: all that happens, health, where foes stand, which ways are open", disabled: s.announceLog === !1, checked: s.announceLog !== !1 && !!s.speakTurns, onChange: (i) => l("speakTurns", i), testId: "pref-speak-turns" })
    ] })
  ] });
}, nc = ({ bindings: s, onChange: t }) => {
  const [l, d] = N.useState(null), [a, o] = N.useState("");
  return N.useEffect(() => {
    if (!l) return;
    const c = (i) => {
      if (i.preventDefault(), i.stopPropagation(), i.key === "Escape") {
        d(null);
        return;
      }
      if (["Shift", "Control", "Alt", "AltGraph", "Meta", "CapsLock", "Dead"].includes(i.key)) return;
      if (Kr(i.key) || /^Digit[1-4]$/.test(i.code)) {
        o(`${fn(i.key)} is already taken (movement, quickslots or pausing); pick another key.`);
        return;
      }
      const u = gt(i.key), m = xt.find((b) => b.id !== l && bn(b.id, s).includes(u)), h = { ...s, [l]: [u] };
      if (m) {
        const b = bn(m.id, s).filter((k) => k !== u);
        h[m.id] = b.length ? b : m.keys.filter((k) => gt(k) !== u), o(`${fn(u)} moved from ${m.label}.`);
      } else
        o("");
      t(h), d(null);
    };
    return window.addEventListener("keydown", c, !0), () => window.removeEventListener("keydown", c, !0);
  }, [l, s, t]), /* @__PURE__ */ e.jsxs("div", { className: "spd-rebind", "data-testid": "key-rebind", children: [
    xt.filter((c) => c.rebindable).map((c) => /* @__PURE__ */ e.jsxs("div", { className: "spd-rebind-row", children: [
      /* @__PURE__ */ e.jsx("span", { children: c.label }),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: `spd-btn ${l === c.id ? "spd-btn-accent" : ""}`,
          "aria-label": `Rebind ${c.label}`,
          onClick: () => d(l === c.id ? null : c.id),
          children: l === c.id ? "Press a key…" : bn(c.id, s).map(fn).join(" / ")
        }
      )
    ] }, c.id)),
    a && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: a }),
    /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => {
      t({}), o("");
    }, children: "Reset keys to defaults" })
  ] });
}, cc = ({
  eng: s,
  state: t,
  hero: l,
  floor: d,
  classDefName: a,
  ready: o,
  modal: c,
  setModal: i,
  setTargetMode: u,
  coopState: m,
  coopLobby: h,
  coopClient: b,
  coopServerUrl: k,
  setCoopServerUrl: $,
  coopConnected: y,
  autoCoopRoomCode: j,
  roomSlotKey: T,
  maxDepth: B,
  testMap: A,
  isDevDebug: O,
  prefs: v,
  setPrefs: R,
  hudLayout: G,
  onHudLayoutChange: S,
  achievements: _,
  history: W,
  journalTab: Y,
  setJournalTab: V,
  abandonAsk: F,
  setAbandonAsk: M,
  asideMark: f,
  markText: z,
  onPutAside: ye,
  onBackToAside: U,
  onConfirmAbandon: ie,
  onRestart: Be,
  onStartSetup: re,
  titleOpen: xe,
  setTitleOpen: de,
  onPlayUiSound: H,
  descent: ve,
  onFinishDescent: J,
  arrival: Ae,
  lateRun: Fe,
  backAfter: He,
  setBackAfter: Pe,
  relicKey: te,
  putOff: _e,
  setPutOff: ls,
  edgeKey: We,
  putOffEdge: Ce,
  setPutOffEdge: Ge,
  levelUpDismissed: Je,
  setLevelUpDismissed: we,
  stationId: ke,
  onStepPastStation: is,
  challengeId: Ne,
  sandboxOpen: Te,
  setSandboxOpen: ce,
  replayOpen: pe,
  setReplayOpen: ge,
  replayFrames: Se,
  partyInspectId: Oe,
  isMate: Ue,
  testPanel: ds,
  setTestPanel: De,
  testSpec: Xe,
  setTestSpec: r,
  testPlacement: x,
  setTestPlacement: w,
  coopDiag: D,
  showCoopDiagOverlay: L,
  setShowCoopDiagOverlay: ne,
  onRequestCoopSync: I,
  chasmPrompt: K,
  setChasmPrompt: fe,
  showEndModal: be,
  setShowEndModal: rs,
  settlement: Le,
  bestItem: In,
  onEndless: Js,
  onEndlessRush: ee,
  onCoopEndless: Ye,
  onOpenRoomResults: ws,
  onToast: Tn,
  onConnectCoop: Dn,
  onDispatchCoopOrLocal: oe,
  onSyncAndSave: je,
  onForceRefresh: $e,
  onFlushSave: Cs,
  onSetSavesOpen: Ze,
  onTileClick: js,
  sanctuarySlot: Xs
}) => {
  const Ss = d?.inscription;
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    s && c === "inventory" && /* @__PURE__ */ e.jsx(
      So,
      {
        engine: s,
        onOpenSwap: () => i("swap"),
        onClose: () => i("none"),
        onStartThrow: (p) => u({ kind: "throw", itemId: p }),
        onStartZap: (p) => u({ kind: "zap", itemId: p }),
        onCoopCommand: m ? (p) => oe(p, () => {
        }) : void 0,
        onRefresh: () => {
          je(), $e();
        }
      }
    ),
    s && c === "quest" && /* @__PURE__ */ e.jsx(
      md,
      {
        engine: s,
        onCoopCommand: m ? (p) => oe(p, () => {
        }) : void 0,
        onClose: () => i("none"),
        onRefresh: () => {
          je(), $e();
        }
      }
    ),
    l && c === "classSelect" && /* @__PURE__ */ e.jsx(
      xd,
      {
        current: l.heroClass,
        challenges: t && Zt(t.config.seed) ? [] : t?.config.challenges,
        difficulty: t?.config.difficulty,
        ascensionLevel: t?.config.ascensionLevel ?? 0,
        maxDepth: t?.config.maxDepth ?? B,
        origin: t?.config.origin,
        aids: t?.config.aids ?? v.aids,
        cloak: {
          id: v.heroTint,
          onPick: (p) => R((E) => {
            const me = { ...E, heroTint: p };
            return Jr(me), me;
          })
        },
        achievements: _,
        onStartDaily: m ? void 0 : (p) => ie(() => Be(p, [], Qr(), "normal", 0, 25, !1, !1, {})),
        onStartCode: m ? void 0 : (p, E) => ie(() => re(p, E)),
        onStartWeekly: m ? void 0 : (p) => ie(
          () => Be(p, Vr(jt()), jt(), "normal", 0, 25, !1, !1, {})
        ),
        classOnly: !!m,
        onSelect: (p, E, me, Q, he, _s, En, X, es) => {
          m ? oe({ type: "switch_class", heroClass: p }, () => {
          }) : (!es?.practice && !es?.scenario && R(($s) => ({ ...$s, aids: es?.aids ?? [] })), ie(
            () => Be(p, E, X, me, Q, he, _s, En, es)
          ));
        },
        onClose: () => i("none")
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
          z(f),
          "), and there is room for one."
        ] }) : "Or set it aside, and come back to it from the main menu."
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-confirm-actions", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", autoFocus: !0, onClick: () => M(null), children: "Keep playing" }),
        !f && !m && !A && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-accent",
            "data-testid": "set-aside",
            onClick: () => {
              const p = F.onOk;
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
              const p = F.onOk;
              M(null), p();
            },
            children: "Abandon run"
          }
        )
      ] })
    ] }) }),
    m && m.status === "playing" && (() => {
      const p = b?.playerId ?? "", E = m.rush?.drafts[p] ?? [], me = m.rush ? m.heroOrder.filter((Q) => (m.rush.drafts[Q]?.length ?? 0) > 0 && !m.heroes[Q]?.dead) : [];
      return !m.rush || E.length === 0 && me.length === 0 ? null : /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-rush-draft", "data-testid": "coop-rush-draft", children: [
        /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsxs("h3", { children: [
          /* @__PURE__ */ e.jsx(C, { name: "sword", size: 20 }),
          " Party Boss Rush: pick your reward (",
          m.rush.stage + 1,
          " of 5)"
        ] }) }),
        E.length > 0 ? /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))" }, children: E.map((Q) => {
          const he = Qe[Q], _s = {
            id: `draft-${Q}`,
            templateId: Q,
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
              onClick: () => void oe({ type: "rush_pick", templateId: Q }, () => {
              }),
              children: [
                /* @__PURE__ */ e.jsx(Re, { item: _s, displayColor: he.color, size: 30 }),
                /* @__PURE__ */ e.jsxs("strong", { children: [
                  he.name,
                  Q === "potion_healing" ? " ×3" : Q === "scroll_upgrade" ? " ×2" : ""
                ] }),
                /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: he.description })
              ]
            },
            Q
          );
        }) }) : /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
          "Waiting for ",
          me.map((Q) => m.heroes[Q]?.playerName ?? "a teammate").join(", "),
          " to pick…"
        ] })
      ] }) });
    })(),
    Xs,
    ve && /* @__PURE__ */ e.jsx(Xr, { region: ve.region, depth: ve.depth, onDone: J }),
    Ae && !ve && t?.status === "playing" && /* @__PURE__ */ e.jsxs("div", { className: "spd-arrival", role: "status", "data-testid": "arrival-card", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-arrival-kicker", children: [
        "Floor 1 · ",
        Ae.region
      ] }),
      /* @__PURE__ */ e.jsx("strong", { className: "spd-arrival-line", children: Zr[Ae.regionId] ?? "The dark goes on further than your light." }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-arrival-rule", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx(C, { name: "torch", size: 14 }) }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-arrival-goal", children: "Find the stairs down. Keep the flame fed: oil flasks, and the cold sconces on the walls." })
    ] }),
    o && Fe && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-confirm", role: "alertdialog", "aria-modal": "true", "aria-label": "Your earlier run has loaded", "data-testid": "late-run", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsx("h3", { children: "Your earlier run has loaded" }) }),
      /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
        "It is on floor ",
        Fe.floor,
        ", turn ",
        Fe.turn,
        ". Only one of the two can go on. Nothing has been written over it."
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-confirm-actions", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: Fe.drop, children: "Keep the new run" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", autoFocus: !0, onClick: Fe.use, children: "Go back to it" })
      ] })
    ] }) }),
    o && He && s && t?.status === "playing" && !xe && c === "none" && /* @__PURE__ */ e.jsx(eo, { engine: s, mark: He, onClose: () => Pe(null) }),
    s && t?.status === "playing" && c === "none" && te && _e !== te && /* @__PURE__ */ e.jsx(
      vd,
      {
        offer: t.hero.relicOffer,
        held: t.hero.runRelics ?? [],
        slots: Vt(t.hero),
        onPick: (p, E) => void oe(
          { type: "choose_relic", relicId: p, replaceId: E },
          () => s.chooseRelic(p, E)
        ),
        onLater: () => ls(te)
      }
    ),
    s && t?.status === "playing" && c === "none" && (!te || _e === te) && !t.boonOffer?.length && !ve && t.hero.prepOffer && /* @__PURE__ */ e.jsx(
      yd,
      {
        offer: t.hero.prepOffer,
        onPick: (p) => void oe({ type: "choose_prep", choice: p }, () => s.choosePrep(p))
      }
    ),
    s && t?.status === "playing" && c === "none" && (!te || _e === te) && We && Ce !== We && (() => {
      const { itemId: p, options: E } = t.hero.edgeOffer, me = [t.hero.equipment.weapon, t.hero.equipment.armor, ...t.hero.inventory].find(
        (Q) => Q?.id === p
      );
      return /* @__PURE__ */ e.jsx(
        rl,
        {
          title: "Choose an edge",
          icon: "spark",
          testId: "edge-draft",
          intro: me ? `${s.getDisplayName(me)} can take an edge. It keeps the one you choose for good.` : "Your gear keeps the edge you choose.",
          options: E.flatMap((Q) => {
            const he = so.get(Q);
            return he ? [{ id: Q, name: he.name, icon: he.icon, lines: [he.text] }] : [];
          }),
          verb: (Q) => `Take ${Q}`,
          onChoose: (Q) => void oe({ type: "choose_edge", itemId: p, edge: Q }, () => s.chooseEdge(p, Q)),
          onLater: () => Ge(We)
        }
      );
    })(),
    s && t?.status === "playing" && c === "none" && (t.hero.abyssalCacheOffer?.length ?? 0) > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-rush-draft", role: "dialog", "aria-label": "Abyssal Cache", "data-testid": "abyssal-cache-modal", children: [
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
              oe({ type: "choose_cache", cacheId: E.id }, () => s.chooseAbyssalCache(E.id));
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
        const E = Qe[p], me = {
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
              s.pickRushDraft(p), je();
            },
            children: [
              /* @__PURE__ */ e.jsx(Re, { item: me, displayColor: E.color, size: 30 }),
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
    s && c === "none" && !Je && (l?.pendingLevelUpChoices?.length ?? 0) > 0 && t?.status === "playing" && /* @__PURE__ */ e.jsx(
      fd,
      {
        engine: s,
        onChoose: (p) => {
          m ? oe({ type: "spend_talent", talentId: p }, () => {
          }) : (s.chooseLevelUpTalent(p), je());
        },
        onDismiss: () => we(!0)
      }
    ),
    s && c === "alchemy" && /* @__PURE__ */ e.jsx(
      od,
      {
        engine: s,
        onCoopCommand: m ? (p) => oe(p, () => {
        }) : void 0,
        onClose: () => i("none"),
        onRefresh: () => {
          je(), $e();
        }
      }
    ),
    s && c === "shop" && /* @__PURE__ */ e.jsx(
      id,
      {
        engine: s,
        onCoopCommand: m ? (p) => oe(p, () => {
        }) : void 0,
        onClose: () => i("none"),
        onRefresh: () => {
          je(), $e();
        }
      }
    ),
    s && c === "station" && ke && /* @__PURE__ */ e.jsx(
      cd,
      {
        offer: s.getStationOffer(ke),
        onUse: () => void oe(
          { type: "use_station", stationId: ke },
          () => s.getFloor().campfires?.some((p) => p.id === ke) ? s.tradeAtCampfire(ke) : s.activateStation(ke)
        ),
        onPast: () => is(ke),
        onClose: () => i("none")
      }
    ),
    s && c === "challenge" && Ne && /* @__PURE__ */ e.jsx(
      hd,
      {
        engine: s,
        challengeId: Ne,
        onClose: () => i("none"),
        onRefresh: () => {
          je(), $e();
        }
      }
    ),
    s && c === "meeting" && (() => {
      const p = s.getAdjacentMeeting();
      return p ? /* @__PURE__ */ e.jsx(
        Ro,
        {
          engine: s,
          meeting: p,
          onClose: () => i("none"),
          onAnswer: (E) => {
            oe({ type: "meeting", choice: E }, () => s.answerMeeting(E)), i("none"), m || (je(), $e());
          }
        }
      ) : null;
    })(),
    s && c === "shrine" && (() => {
      const p = s.getAdjacentShrine();
      return p ? /* @__PURE__ */ e.jsx(
        dd,
        {
          engine: s,
          shrine: p,
          onCoopAccept: m ? (E, me) => void oe({ type: "use_shrine", shrineId: E, grand: me }, () => {
          }) : void 0,
          onClose: () => i("none"),
          onRefresh: () => {
            je(), $e();
          }
        }
      ) : null;
    })(),
    s && c === "hero" && /* @__PURE__ */ e.jsx(
      pd,
      {
        engine: s,
        onCoopCommand: m ? (p) => oe(p, () => {
        }) : void 0,
        onClose: () => i("none"),
        onRefresh: () => {
          je(), $e();
        }
      }
    ),
    d && Ss?.read && c === "inscription" && /* @__PURE__ */ e.jsx(
      co,
      {
        floor: d,
        mark: Ss,
        onClose: () => i("none"),
        onCodex: () => i("inscriptionCodex")
      }
    ),
    s && (c === "journal" || c === "inscriptionCodex") && /* @__PURE__ */ e.jsx(
      gd,
      {
        engine: s,
        openInscriptions: c === "inscriptionCodex",
        openTab: Y,
        history: W,
        achievements: _,
        onClose: () => {
          V(void 0), i("none");
        },
        onReplaySeed: m ? void 0 : (p) => ie(() => {
          i("none"), re(p, l?.heroClass);
        })
      }
    ),
    c === "settings" && /* @__PURE__ */ e.jsx(
      Qd,
      {
        prefs: v,
        onChange: R,
        onClose: () => i("none"),
        hudLayout: G,
        onHudLayoutChange: S,
        aidsNote: !m || m.match ? void 0 : m.currentDepth === 1 ? "For your own hero, in this party too until it leaves the first floor. Nobody is told." : "Your aids are fixed for this run. A change counts from the next one.",
        progress: m || A ? void 0 : {
          slotKey: T,
          beforeExport: Cs,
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
    c === "shortcuts" && /* @__PURE__ */ e.jsx(jd, { bindings: v.keyBindings, onClose: () => i("none") }),
    c === "look" && t && s && /* @__PURE__ */ e.jsx(
      ao,
      {
        state: t,
        look: s,
        onClose: () => i("none"),
        onWalk: (p, E) => {
          i("none"), js(p, E);
        }
      }
    ),
    c === "report" && t && /* @__PURE__ */ e.jsx(to, { state: t, build: ma, onClose: () => i("pause") }),
    c === "rules" && /* @__PURE__ */ e.jsx(
      kd,
      {
        discoveredEnemies: t?.discoveredEnemies ?? [],
        chronicle: t?.chronicle,
        onClose: () => i("pause")
      }
    ),
    c === "pause" && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: () => i("none"), "data-testid": "pause-menu", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-pause", onClick: (p) => p.stopPropagation(), children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsx("h3", { children: "Paused" }) }),
      t && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line spd-pause-sub", children: [
        a,
        " · Level ",
        t.hero.level,
        " · Floor ",
        Vs(t),
        Xt(v) ? `/${t.config.maxDepth}` : "",
        " · Turn ",
        t.turn,
        m ? " · Co-op keeps going while you are here" : ""
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-pause-list", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", autoFocus: !0, onClick: () => i("none"), children: "Resume" }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => i("settings"), children: [
          /* @__PURE__ */ e.jsx(C, { name: "settings" }),
          " Settings"
        ] }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => i("shortcuts"), children: "Controls & shortcuts" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => i("rules"), children: "Rules & bestiary codex" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => i("look"), children: "Look around" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => i("report"), children: "Report a problem" }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => i("journal"), children: [
          /* @__PURE__ */ e.jsx(C, { name: "journal" }),
          " Journal & bestiary"
        ] }),
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            onClick: () => {
              i("none"), ce(!0);
            },
            children: "Training courtyard"
          }
        ),
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            onClick: () => {
              i("none"), ge(!0);
            },
            children: "Watch or export replay"
          }
        ),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => i("classSelect"), children: m ? "Switch class" : "New run…" }),
        !m && !A && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            "data-testid": "to-title",
            onClick: () => {
              Cs(), de(!0), i("none");
            },
            children: "Main menu"
          }
        ),
        !m && t?.status === "playing" && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-danger",
            onClick: () => ie(() => {
              i("none"), Be();
            }),
            children: "Abandon run"
          }
        )
      ] }),
      t && !m && vn(t.config) && /* @__PURE__ */ e.jsx(Pd, { setup: kn(t.config) }),
      /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Your run is saved as you play. Esc resumes." })
    ] }) }),
    Te && /* @__PURE__ */ e.jsx(_d, { heroClass: t?.hero.heroClass ?? "warrior", onClose: () => ce(!1) }),
    pe && t && /* @__PURE__ */ e.jsx(Od, { bundle: lo(t, Se), onClose: () => ge(!1) }),
    c === "coop" && b && /* @__PURE__ */ e.jsx(
      Do,
      {
        client: b,
        serverUrl: k,
        onServerUrlChange: $,
        connected: y,
        lobby: h,
        defaultRoomCode: j ?? (T.startsWith("room_") ? T.split("_")[1] : void 0),
        onConnect: Dn,
        onClose: () => i("none")
      }
    ),
    c === "trade" && m && b && l && s && /* @__PURE__ */ e.jsx(
      Eo,
      {
        initialTargetId: Oe ?? void 0,
        allies: m.heroOrder.filter((p) => p !== b.playerId && Ue(m, b.playerId, p)).map((p) => m.heroes[p]).filter((p) => p && !p.dead && Math.max(Math.abs(p.x - l.x), Math.abs(p.y - l.y)) <= 2),
        items: l.inventory,
        getDisplayName: (p) => s.getDisplayName(p),
        getDisplayColor: (p) => s.getItemDisplayColor(p),
        me: l,
        onHand: (p, E) => {
          const me = !p.isBot && [0, 1, 2, 3].every((Q) => p.quickslots[Q] && p.inventory.some((he) => he.id === p.quickslots[Q]));
          return oe(
            me ? { type: "party_ask", kind: "hand", targetHeroId: p.id, itemId: E } : { type: "give_item", targetHeroId: p.id, itemId: E, quick: !0 },
            () => {
            }
          );
        },
        onGive: (p, E, me) => oe({ type: "give_item", targetHeroId: p, itemId: E, quantity: me }, () => {
        }),
        onClose: () => i("none")
      }
    ),
    s && O && ds && !m && /* @__PURE__ */ e.jsx(
      mo,
      {
        engine: s,
        spec: Xe,
        onSpec: r,
        placement: x,
        onPlacement: w,
        onRefresh: () => {
          je(), $e();
        },
        onClose: () => {
          De(!1), w(null);
        }
      }
    ),
    s && c === "debug" && O && /* @__PURE__ */ e.jsx(
      bd,
      {
        engine: s,
        onConclude: m ? void 0 : () => {
          i("none"), je(), $e();
        },
        onOpenTestMap: m ? void 0 : () => {
          s.debugLoadTestMap(s.state.currentDepth), De(!0), i("none"), je(), $e();
        },
        coopState: m,
        coopDiag: D,
        showCoopDiagOverlay: L,
        onToggleCoopDiagOverlay: () => ne((p) => !p),
        onRequestCoopSync: () => {
          I();
        },
        onClose: () => i("none"),
        onRefresh: () => {
          je(), $e();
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
        Vs(s.state) + 1,
        " for ~35% max HP fall damage and bleeding."
      ] }),
      /* @__PURE__ */ e.jsx("p", { style: { margin: 0, fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: s.previewFall() }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", children: [
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-danger",
            onClick: () => {
              fe(!1), s.fallIntoChasm(), je();
            },
            children: "Jump Down"
          }
        ),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => fe(!1), children: "Cancel" })
      ] })
    ] }) }),
    s && t && !m && t.status === "playing" && t.hasAmulet && !t.ascending && c === "none" && /* @__PURE__ */ e.jsx(
      Nd,
      {
        offer: s.crownOffer(),
        onChoose: (p) => {
          p === "climb" ? s.beginAmuletAscent() : s.claimAmuletVictory(p), je();
        }
      }
    ),
    t && s && t.status === "dead" && !be && !m?.match && !v.reduceMotion && v.animMode !== "instant" && /* @__PURE__ */ e.jsx(Cd, { state: t, onDone: () => rs(!0) }),
    t && s && t.status === "victory" && t.ending && !be && !m?.match && /* @__PURE__ */ e.jsx(
      $d,
      {
        state: t,
        still: v.reduceMotion || v.animMode === "instant",
        onDone: () => rs(!0)
      }
    ),
    t && s && t.status !== "playing" && be && c === "none" && !m?.match && /* @__PURE__ */ e.jsx(
      Ed,
      {
        state: t,
        eng: s,
        settlement: Le,
        bestItem: In,
        prefs: v,
        coopState: m,
        coopServerUrl: k,
        aside: f ? { what: z(f), onBack: () => void U() } : void 0,
        onEndless: Js,
        onEndlessRush: ee,
        onCoopEndless: Ye,
        onAgain: () => Be(t.hero.heroClass),
        onReplay: () => vn(t.config) ? re(kn(t.config)) : Be(t.hero.heroClass, t.config.challenges, t.config.seed),
        onPractice: (p) => Be(t.hero.heroClass, [], void 0, t.config.difficulty, 0, 25, !1, !1, {
          practice: p
        }),
        onNewRun: () => i("classSelect"),
        onJournal: () => i("journal"),
        onOpenRoomResults: ws ? () => {
          rs(!1), ws();
        } : void 0,
        onToast: Tn
      }
    )
  ] });
};
export {
  cc as PromptHost
};
