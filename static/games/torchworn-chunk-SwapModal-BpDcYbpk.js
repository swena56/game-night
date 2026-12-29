<<<<<<<< HEAD:static/games/torchworn-chunk-SwapModal-BpDcYbpk.js
import { r as u, j as s } from "./torchworn-chunk-react-XGxoARbO.js";
import { dB as us, dC as ms, dD as hs, dE as bs, h as O, c as ws, dF as Z, dG as xs, dH as gs, dI as y, w as js, dJ as fs, U as C, s as Q, dK as X, I as q, n as h, H as ks, e as ys, x as Y, Z as vs, q as G, B as Ns, dL as $s, a0 as Is, a1 as Cs, T as Ss, V as Fs, m as Rs, A as Ds } from "./torchworn-chunk-gameNightEntry-C2z0W-8K.js";
========
import { r as u, j as s } from "./shattered-chunk-react-XGxoARbO.js";
import { dB as us, dC as ms, dD as hs, dE as bs, h as O, c as ws, dF as Z, dG as xs, dH as gs, dI as y, w as js, dJ as fs, U as C, s as Q, dK as X, I as q, n as h, H as ks, e as ys, x as Y, Z as vs, q as G, B as Ns, dL as $s, a0 as Is, a1 as Cs, T as Ss, V as Fs, m as Rs, A as Ds } from "./shattered-chunk-gameNightEntry-DPpmR1q2.js";
>>>>>>>> origin/torchworn-1.11.1-proof:static/games/shattered-chunk-SwapModal-B7s2QLVL.js
let ss = "suggested", es = "all";
function Ts(a) {
  return Rs(a) ? { label: "Equip", kind: "equip" } : a.templateId === "cloak_of_shadows" ? (a.charges ?? 0) > 0 ? { label: "Cloak", kind: "cloak" } : null : Ds.has(a.templateId) ? (a.charges ?? 0) > 0 ? { label: "Use", kind: "use" } : null : a.category === "potion" ? { label: "Drink", kind: "use" } : a.category === "food" ? { label: "Eat", kind: "use" } : a.category === "fuel" ? { label: "Refuel", kind: "use" } : a.category === "scroll" && a.templateId !== "scroll_upgrade" && a.templateId !== "scroll_identify" ? { label: a.templateId.startsWith("stone_") ? "Use" : "Read", kind: "use" } : null;
}
function As(a) {
  return $s(a) ? a.category === "potion" ? "Drink" : a.category === "food" ? "Eat" : a.category === "fuel" ? "Refuel" : a.category === "seed" || a.templateId.startsWith("stone_") ? "Use" : "Read" : null;
}
function as(a, n) {
  const p = a.isItemIdentified(n);
  if (n.category === "weapon") {
    const c = Is(p ? n : { ...n, level: 0 });
    return `${c.min}–${c.max} dmg`;
  }
  if (n.category === "armor") {
    const c = Cs(p ? n : { ...n, level: 0 });
    return `${c.min}–${c.max} DR`;
  }
  return n.maxCharges ? `${n.charges ?? 0}/${n.maxCharges} charges` : Ss(n);
}
const qs = ({ d: a }) => {
  const n = a.diff > 0 ? "+" : "−", p = Math.abs(a.diff), c = a.label === "g" ? `${n}${p}g` : a.label === "tier" ? `${n}${p} tier` : `${n}${p} ${a.label}`;
  return /* @__PURE__ */ s.jsxs("span", { className: `spd-swap-delta ${a.better ? "up" : "down"}`, title: a.uncertain ? "Unidentified: assumes +0" : void 0, children: [
    a.better ? "▲" : "▼",
    " ",
    c,
    a.uncertain ? "?" : ""
  ] });
}, Ps = ({
  engine: a,
  finds: n,
  onSwap: p,
  onUseCarried: c,
  onEquipCarried: _,
  onActivateCloak: E,
  onUseGround: v,
  onSalvageGround: P,
  onTakeGround: S,
  onClose: x,
  onOpenBag: z
}) => {
  const i = a.state.hero, [ts, ls] = u.useState(n[0]?.id ?? null), t = n.find((e) => e.id === ts) ?? n[0], [L, ns] = u.useState(ss), [F, is] = u.useState(es), [U, g] = u.useState(null), [V, ds] = u.useState(null), [rs, N] = u.useState(null), os = (e) => {
    ss = e, ns(e);
  }, M = (e) => {
    es = e, is(e);
  };
  u.useEffect(() => {
    t || x();
  }, [t, x]);
  const $ = a.evalCtx, R = u.useMemo(() => t ? us(i, t, $) : [], [t, i, $, i.inventory.length]), j = ms(R), D = [], W = /* @__PURE__ */ new Map();
  for (const e of hs(bs(R, t ?? {}, F), L, i, $)) {
    const d = e.item, l = d.stackable || !O(d) ? `id:${d.id}` : `${ws(d)}|${d.locked ? "L" : ""}${d.favorite ? "F" : ""}${d.junk ? "J" : ""}|${a.isItemIdentified(d)}`, b = W.get(l);
    if (b) b.count++;
    else {
      const k = { c: e, count: 1 };
      W.set(l, k), D.push(k);
    }
  }
  const r = R.find((e) => e.item.id === U) ?? null, m = t && r ? Z(i, a.getFloor(), t.id, r.item.id) : null, f = t && r ? Z(i, a.getFloor(), t.id, r.item.id, "salvage") : null;
  if (!t) return null;
  const cs = O(t) ? xs(i, t, $) : null, o = (e) => a.getDisplayName(e), B = (e = "drop") => {
    !r || !(e === "salvage" ? f : m)?.ok || (p(t.id, r.item.id, e), g(null));
  }, ps = ({ c: e, count: d }) => {
    const l = e.item, b = U === l.id, k = e.verdict, w = Ts(l), K = w?.kind === "use" && c ? () => c(l.id) : w?.kind === "equip" && _ ? () => _(l.id) : w?.kind === "cloak" && E ? () => E() : null;
    return /* @__PURE__ */ s.jsxs("li", { className: "spd-swap-li", children: [
      /* @__PURE__ */ s.jsxs(
        "button",
        {
          className: `spd-swap-row ${b ? "selected" : ""} ${e.blocked ? "blocked" : ""}`,
          style: h(l),
          disabled: !!e.blocked,
          "aria-pressed": b,
          "aria-label": `${o(l)}${l.quantity > 1 ? `, ${l.quantity}` : ""}${e.blocked ? `, ${e.blocked}` : ""}${j?.item.id === l.id ? ", suggested" : ""}`,
          onClick: () => g(b ? null : l.id),
          onDoubleClick: () => {
            g(l.id);
          },
          children: [
            /* @__PURE__ */ s.jsx("span", { className: "spd-swap-row-icon", children: /* @__PURE__ */ s.jsx(q, { item: l, displayColor: a.getItemDisplayColor(l), size: 24 }) }),
            /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-row-main", children: [
              /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-row-name spd-rar-name", children: [
                o(l),
                l.quantity > 1 ? ` ×${l.quantity}` : "",
                d > 1 && /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-copies", children: [
                  " · ",
                  d,
                  " carried"
                ] })
              ] }),
              /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-row-sub", children: [
                /* @__PURE__ */ s.jsx(G, { item: l, compact: !0 }),
                " ",
                as(a, l),
                j?.item.id === l.id && /* @__PURE__ */ s.jsx("span", { className: "spd-swap-suggest", children: "Suggested" }),
                e.blocked && /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-blocked", children: [
                  /* @__PURE__ */ s.jsx(C, { name: "lock", size: 11 }),
                  " ",
                  e.blocked
                ] })
              ] })
            ] }),
            /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-row-side", children: [
              /* @__PURE__ */ s.jsx("span", { className: "spd-swap-deltas", "aria-label": "Found item compared with this one", children: e.deltas.slice(0, 3).map((H) => /* @__PURE__ */ s.jsx(qs, { d: H }, H.label)) }),
              k !== "none" && /* @__PURE__ */ s.jsx(Fs, { verdict: k, compact: !0 })
            ] })
          ]
        }
      ),
      w && K && /* @__PURE__ */ s.jsx(
        "button",
        {
          type: "button",
          className: "spd-btn spd-swap-use-btn",
          "data-testid": `swap-use-${l.id}`,
          "aria-label": `${w.label} ${o(l)}`,
          onClick: K,
          children: w.label
        }
      )
    ] }, l.id);
  }, J = gs(i, t), T = As(t), I = y(t) ? [...js(i), ...i.inventory].filter((e) => fs(t, e, a.isItemIdentified(e))) : [], A = rs === t.id && I.length > 0;
  return /* @__PURE__ */ s.jsx("div", { className: "spd-modal-backdrop spd-swap-backdrop", onClick: x, "data-testid": "swap-modal", children: /* @__PURE__ */ s.jsxs("div", { className: "spd-modal spd-swap", role: "dialog", "aria-modal": "true", "aria-labelledby": "spd-swap-title", onClick: (e) => e.stopPropagation(), children: [
    /* @__PURE__ */ s.jsxs("div", { className: "spd-modal-head spd-swap-head", children: [
      /* @__PURE__ */ s.jsxs("h3", { id: "spd-swap-title", children: [
        /* @__PURE__ */ s.jsx(C, { name: "bag", size: 16 }),
        " Gear bag full"
      ] }),
      /* @__PURE__ */ s.jsxs("span", { className: "spd-hint-line", children: [
        Q(i.inventory),
        "/",
        X(i),
        " slots"
      ] }),
      /* @__PURE__ */ s.jsx("button", { className: "spd-btn spd-btn-icon", onClick: x, "aria-label": "Cancel: leave it on the floor", children: /* @__PURE__ */ s.jsx(C, { name: "close", size: 14 }) })
    ] }),
    n.length > 1 && /* @__PURE__ */ s.jsx("div", { className: "tw-tabs spd-swap-finds", role: "tablist", "aria-label": "Items on the floor here", children: n.map((e) => /* @__PURE__ */ s.jsxs("button", { role: "tab", "aria-selected": e.id === t.id, className: `tw-tab ${e.id === t.id ? "active" : ""}`, style: h(e), onClick: () => {
      ls(e.id), g(null), N(null);
    }, children: [
      /* @__PURE__ */ s.jsx(q, { item: e, displayColor: a.getItemDisplayColor(e), size: 18 }),
      " ",
      /* @__PURE__ */ s.jsx("span", { className: "spd-rar-name", children: o(e) })
    ] }, e.id)) }),
    /* @__PURE__ */ s.jsxs("div", { className: "spd-swap-found", style: h(t), children: [
      /* @__PURE__ */ s.jsx(ks, { engine: a, item: t, evaluation: cs ?? void 0 }),
      T && v && /* @__PURE__ */ s.jsx(
        "button",
        {
          type: "button",
          className: "spd-btn spd-swap-ground-use",
          "data-testid": "swap-use-ground",
          "aria-label": `${T} ${o(t)} from floor`,
          "aria-expanded": y(t) ? A : void 0,
          disabled: y(t) && !I.length,
          title: y(t) && !I.length ? "Nothing you carry or wear needs it" : void 0,
          onClick: () => y(t) ? N(A ? null : t.id) : v(t.id),
          children: T
        }
      ),
      P && !ys(t) && /* @__PURE__ */ s.jsxs(
        "button",
        {
          type: "button",
          className: "spd-btn spd-swap-ground-use",
          "data-testid": "swap-salvage-ground",
          "aria-label": `Salvage ${o(t)} from the floor for ${Y(t)} gold`,
          onClick: () => V === t.id ? P(t.id) : ds(t.id),
          children: [
            V === t.id ? "Sure? " : "",
            "Salvage +",
            Y(t),
            "g"
          ]
        }
      )
    ] }),
    A && v ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsxs("div", { className: "spd-swap-tools", children: [
        /* @__PURE__ */ s.jsx("b", { children: t.templateId === "scroll_upgrade" ? "Pick what to upgrade (+1)" : "Pick what to identify" }),
        /* @__PURE__ */ s.jsx("button", { type: "button", className: "spd-btn", onClick: () => N(null), children: "Back" })
      ] }),
      /* @__PURE__ */ s.jsx("ul", { className: "spd-swap-list", "aria-label": "Choose what to read it on", children: I.map((e) => /* @__PURE__ */ s.jsx("li", { className: "spd-swap-li", children: /* @__PURE__ */ s.jsxs("button", { type: "button", className: "spd-swap-row", style: h(e), "data-testid": `swap-read-${e.id}`, onClick: () => {
        N(null), v(t.id, e.id);
      }, children: [
        /* @__PURE__ */ s.jsx("span", { className: "spd-swap-row-icon", children: /* @__PURE__ */ s.jsx(q, { item: e, displayColor: a.getItemDisplayColor(e), size: 24 }) }),
        /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-row-main", children: [
          /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-row-name spd-rar-name", children: [
            o(e),
            vs(i, e.id) && /* @__PURE__ */ s.jsx("span", { className: "spd-swap-copies", children: " · worn" })
          ] }),
          /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-row-sub", children: [
            /* @__PURE__ */ s.jsx(G, { item: e, compact: !0 }),
            " ",
            t.templateId === "scroll_upgrade" && a.isItemIdentified(e) ? Ns(i, e).join(" · ") : as(a, e)
          ] })
        ] })
      ] }) }, e.id)) })
    ] }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsxs("div", { className: "spd-swap-tools", children: [
        /* @__PURE__ */ s.jsx("div", { className: "spd-swap-filters", role: "group", "aria-label": "Show", children: [
          ["all", "All"],
          ["same", "Same type"],
          ["junk", "Junk & weaker"]
        ].map(([e, d]) => /* @__PURE__ */ s.jsx("button", { className: `spd-chip-btn ${F === e ? "active" : ""}`, "aria-pressed": F === e, onClick: () => M(e), children: d }, e)) }),
        /* @__PURE__ */ s.jsxs("label", { className: "spd-inv-sort", children: [
          /* @__PURE__ */ s.jsx("span", { className: "spd-sr-only", children: "Sort by" }),
          /* @__PURE__ */ s.jsxs("select", { value: L, onChange: (e) => os(e.target.value), "aria-label": "Sort by", children: [
            /* @__PURE__ */ s.jsx("option", { value: "suggested", children: "Sort: Least needed" }),
            /* @__PURE__ */ s.jsx("option", { value: "rarity", children: "Sort: Rarity" }),
            /* @__PURE__ */ s.jsx("option", { value: "type", children: "Sort: Type" }),
            /* @__PURE__ */ s.jsx("option", { value: "value", children: "Sort: Value" }),
            /* @__PURE__ */ s.jsx("option", { value: "useful", children: "Sort: Usefulness" })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ s.jsx("ul", { className: "spd-swap-list", "aria-label": "Choose what to leave behind", children: D.length === 0 ? /* @__PURE__ */ s.jsxs("li", { className: "spd-hint-line spd-swap-empty", children: [
        "Nothing matches. ",
        /* @__PURE__ */ s.jsx("button", { className: "spd-btn", onClick: () => M("all"), children: "Show all" })
      ] }) : D.map(ps) }),
      /* @__PURE__ */ s.jsxs("div", { className: "spd-swap-preview", "aria-live": "polite", children: [
        J && S ? /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-preview-text", children: [
          "There is room now. Take ",
          /* @__PURE__ */ s.jsx("b", { className: "spd-rar-name", style: h(t), children: o(t) }),
          /* @__PURE__ */ s.jsxs("span", { className: "spd-hint-line", children: [
            " · ",
            Q(i.inventory),
            "/",
            X(i),
            " slots"
          ] })
        ] }) : r && m ? m.ok ? /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-preview-text", children: [
          "Take ",
          /* @__PURE__ */ s.jsx("b", { className: "spd-rar-name", style: h(t), children: o(t) }),
          " · leave ",
          /* @__PURE__ */ s.jsxs("b", { className: "spd-rar-name", style: h(r.item), children: [
            o(r.item),
            r.item.quantity > 1 ? ` ×${r.item.quantity}` : ""
          ] }),
          " on the floor",
          /* @__PURE__ */ s.jsxs("span", { className: "spd-hint-line", children: [
            " · ",
            m.usedAfter,
            "/",
            m.capacity,
            " slots"
          ] })
        ] }) : /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-preview-text spd-swap-refuse", children: [
          /* @__PURE__ */ s.jsx(C, { name: "warning", size: 14 }),
          " ",
          m.reason
        ] }) : /* @__PURE__ */ s.jsx("span", { className: "spd-swap-preview-text spd-hint-line", children: j ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          "Pick what to leave behind. ",
          /* @__PURE__ */ s.jsxs("button", { className: "spd-link-btn", onClick: () => g(j.item.id), children: [
            "Use the suggestion (",
            o(j.item),
            ")"
          ] })
        ] }) : "Pick what to leave behind. It stays on the floor here." }),
        /* @__PURE__ */ s.jsxs("div", { className: "spd-swap-actions", children: [
          z && /* @__PURE__ */ s.jsx("button", { className: "spd-btn", onClick: z, children: "Open bag" }),
          /* @__PURE__ */ s.jsx("button", { className: "spd-btn", onClick: x, children: "Cancel" }),
          J && S ? /* @__PURE__ */ s.jsx("button", { className: "spd-btn spd-btn-accent", "data-testid": "swap-take", onClick: () => S(t.id), children: "Take" }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
            f?.ok && f.gold > 0 && /* @__PURE__ */ s.jsxs("button", { className: "spd-btn", "data-testid": "swap-salvage", onClick: () => B("salvage"), title: `Salvage ${o(r.item)} for ${f.gold}g`, children: [
              "Salvage +",
              f.gold,
              "g"
            ] }),
            /* @__PURE__ */ s.jsx("button", { className: "spd-btn spd-btn-accent", "data-testid": "swap-confirm", disabled: !m?.ok, onClick: () => B("drop"), children: "Swap" })
          ] })
        ] })
      ] })
    ] })
  ] }) });
};
export {
  Ps as SwapModal
};
