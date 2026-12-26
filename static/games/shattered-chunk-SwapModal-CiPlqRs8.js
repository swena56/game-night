import { r as m, j as s } from "./shattered-chunk-react-XGxoARbO.js";
import { cW as ns, cX as is, cY as rs, cZ as ds, az as M, aP as os, c_ as J, c$ as cs, d0 as ps, U as v, ag as K, d1 as B, I as X, aS as us, aW as Y, aV as ms, bT as hs, bU as bs, aL as gs } from "./shattered-chunk-gameNightEntry-DTg2JelC.js";
import { r as g, I as xs, R as ws, V as js } from "./shattered-chunk-ItemDetails-GtFHjd-2.js";
let Z = "suggested", H = "all";
function fs(e) {
  return e.category === "weapon" || e.category === "armor" || e.category === "ring" ? { label: "Equip", kind: "equip" } : e.templateId === "cloak_of_shadows" ? (e.charges ?? 0) > 0 ? { label: "Cloak", kind: "cloak" } : null : ms.has(e.templateId) ? (e.charges ?? 0) > 0 ? { label: "Use", kind: "use" } : null : e.category === "potion" ? { label: "Drink", kind: "use" } : e.category === "food" ? { label: "Eat", kind: "use" } : e.category === "fuel" ? { label: "Refuel", kind: "use" } : e.category === "scroll" && e.templateId !== "scroll_upgrade" && e.templateId !== "scroll_identify" ? { label: e.templateId.startsWith("stone_") ? "Use" : "Read", kind: "use" } : null;
}
function ks(e) {
  return e.category === "potion" ? "Drink" : e.category === "food" ? "Eat" : e.category === "fuel" ? "Refuel" : e.category === "seed" ? "Use" : e.category === "scroll" && e.templateId !== "scroll_upgrade" && e.templateId !== "scroll_identify" ? e.templateId.startsWith("stone_") ? "Use" : "Read" : null;
}
function ys(e, n) {
  const p = e.isItemIdentified(n);
  if (n.category === "weapon") {
    const c = hs(p ? n : { ...n, level: 0 });
    return `${c.min}–${c.max} dmg`;
  }
  if (n.category === "armor") {
    const c = bs(p ? n : { ...n, level: 0 });
    return `${c.min}–${c.max} DR`;
  }
  return n.maxCharges ? `${n.charges ?? 0}/${n.maxCharges} charges` : gs(n);
}
const vs = ({ d: e }) => {
  const n = e.diff > 0 ? "+" : "−", p = Math.abs(e.diff), c = e.label === "g" ? `${n}${p}g` : e.label === "tier" ? `${n}${p} tier` : `${n}${p} ${e.label}`;
  return /* @__PURE__ */ s.jsxs("span", { className: `spd-swap-delta ${e.better ? "up" : "down"}`, title: e.uncertain ? "Unidentified: assumes +0" : void 0, children: [
    e.better ? "▲" : "▼",
    " ",
    c,
    e.uncertain ? "?" : ""
  ] });
}, Is = ({
  engine: e,
  finds: n,
  onSwap: p,
  onUseCarried: c,
  onEquipCarried: R,
  onActivateCloak: D,
  onUseGround: F,
  onSalvageGround: U,
  onTakeGround: N,
  onClose: x,
  onOpenBag: _
}) => {
  const r = e.state.hero, [O, Q] = m.useState(n[0]?.id ?? null), t = n.find((a) => a.id === O) ?? n[0], [A, G] = m.useState(Z), [$, ss] = m.useState(H), [T, w] = m.useState(null), [q, es] = m.useState(null), as = (a) => {
    Z = a, G(a);
  }, z = (a) => {
    H = a, ss(a);
  };
  m.useEffect(() => {
    t || x();
  }, [t, x]);
  const y = e.evalCtx, C = m.useMemo(() => t ? ns(r, t, y) : [], [t, r, y, r.inventory.length]), j = is(C), I = [], E = /* @__PURE__ */ new Map();
  for (const a of rs(ds(C, t ?? {}, $), A, r, y)) {
    const i = a.item, l = i.stackable || !M(i) ? `id:${i.id}` : `${os(i)}|${i.locked ? "L" : ""}${i.favorite ? "F" : ""}${i.junk ? "J" : ""}|${e.isItemIdentified(i)}`, h = E.get(l);
    if (h) h.count++;
    else {
      const k = { c: a, count: 1 };
      E.set(l, k), I.push(k);
    }
  }
  const d = C.find((a) => a.item.id === T) ?? null, u = t && d ? J(r, e.getFloor(), t.id, d.item.id) : null, f = t && d ? J(r, e.getFloor(), t.id, d.item.id, "salvage") : null;
  if (!t) return null;
  const ts = M(t) ? cs(r, t, y) : null, o = (a) => e.getDisplayName(a), L = (a = "drop") => {
    !d || !(a === "salvage" ? f : u)?.ok || (p(t.id, d.item.id, a), w(null));
  }, ls = ({ c: a, count: i }) => {
    const l = a.item, h = T === l.id, k = a.verdict, b = fs(l), V = b?.kind === "use" && c ? () => c(l.id) : b?.kind === "equip" && R ? () => R(l.id) : b?.kind === "cloak" && D ? () => D() : null;
    return /* @__PURE__ */ s.jsxs("li", { className: "spd-swap-li", children: [
      /* @__PURE__ */ s.jsxs(
        "button",
        {
          className: `spd-swap-row ${h ? "selected" : ""} ${a.blocked ? "blocked" : ""}`,
          style: g(l),
          disabled: !!a.blocked,
          "aria-pressed": h,
          "aria-label": `${o(l)}${l.quantity > 1 ? `, ${l.quantity}` : ""}${a.blocked ? `, ${a.blocked}` : ""}${j?.item.id === l.id ? ", suggested" : ""}`,
          onClick: () => w(h ? null : l.id),
          onDoubleClick: () => {
            w(l.id);
          },
          children: [
            /* @__PURE__ */ s.jsx("span", { className: "spd-swap-row-icon", children: /* @__PURE__ */ s.jsx(X, { item: l, displayColor: e.getItemDisplayColor(l), size: 24 }) }),
            /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-row-main", children: [
              /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-row-name spd-rar-name", children: [
                o(l),
                l.quantity > 1 ? ` ×${l.quantity}` : "",
                i > 1 && /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-copies", children: [
                  " · ",
                  i,
                  " carried"
                ] })
              ] }),
              /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-row-sub", children: [
                /* @__PURE__ */ s.jsx(ws, { item: l, compact: !0 }),
                " ",
                ys(e, l),
                j?.item.id === l.id && /* @__PURE__ */ s.jsx("span", { className: "spd-swap-suggest", children: "Suggested" }),
                a.blocked && /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-blocked", children: [
                  /* @__PURE__ */ s.jsx(v, { name: "lock", size: 11 }),
                  " ",
                  a.blocked
                ] })
              ] })
            ] }),
            /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-row-side", children: [
              /* @__PURE__ */ s.jsx("span", { className: "spd-swap-deltas", "aria-label": "Found item compared with this one", children: a.deltas.slice(0, 3).map((W) => /* @__PURE__ */ s.jsx(vs, { d: W }, W.label)) }),
              k !== "none" && /* @__PURE__ */ s.jsx(js, { verdict: k, compact: !0 })
            ] })
          ]
        }
      ),
      b && V && /* @__PURE__ */ s.jsx(
        "button",
        {
          type: "button",
          className: "spd-btn spd-swap-use-btn",
          "data-testid": `swap-use-${l.id}`,
          "aria-label": `${b.label} ${o(l)}`,
          onClick: V,
          children: b.label
        }
      )
    ] }, l.id);
  }, P = ps(r, t), S = ks(t);
  return /* @__PURE__ */ s.jsx("div", { className: "spd-modal-backdrop spd-swap-backdrop", onClick: x, "data-testid": "swap-modal", children: /* @__PURE__ */ s.jsxs("div", { className: "spd-modal spd-swap", role: "dialog", "aria-modal": "true", "aria-labelledby": "spd-swap-title", onClick: (a) => a.stopPropagation(), children: [
    /* @__PURE__ */ s.jsxs("div", { className: "spd-modal-head spd-swap-head", children: [
      /* @__PURE__ */ s.jsxs("h3", { id: "spd-swap-title", children: [
        /* @__PURE__ */ s.jsx(v, { name: "bag", size: 16 }),
        " Backpack full"
      ] }),
      /* @__PURE__ */ s.jsxs("span", { className: "spd-hint-line", children: [
        K(r.inventory),
        "/",
        B(r),
        " slots"
      ] }),
      /* @__PURE__ */ s.jsx("button", { className: "spd-btn spd-btn-icon", onClick: x, "aria-label": "Cancel: leave it on the floor", children: /* @__PURE__ */ s.jsx(v, { name: "close", size: 14 }) })
    ] }),
    n.length > 1 && /* @__PURE__ */ s.jsx("div", { className: "tw-tabs spd-swap-finds", role: "tablist", "aria-label": "Items on the floor here", children: n.map((a) => /* @__PURE__ */ s.jsxs("button", { role: "tab", "aria-selected": a.id === t.id, className: `tw-tab ${a.id === t.id ? "active" : ""}`, style: g(a), onClick: () => {
      Q(a.id), w(null);
    }, children: [
      /* @__PURE__ */ s.jsx(X, { item: a, displayColor: e.getItemDisplayColor(a), size: 18 }),
      " ",
      /* @__PURE__ */ s.jsx("span", { className: "spd-rar-name", children: o(a) })
    ] }, a.id)) }),
    /* @__PURE__ */ s.jsxs("div", { className: "spd-swap-found", style: g(t), children: [
      /* @__PURE__ */ s.jsx(xs, { engine: e, item: t, evaluation: ts ?? void 0 }),
      S && F && /* @__PURE__ */ s.jsx(
        "button",
        {
          type: "button",
          className: "spd-btn spd-swap-ground-use",
          "data-testid": "swap-use-ground",
          "aria-label": `${S} ${o(t)} from floor`,
          onClick: () => F(t.id),
          children: S
        }
      ),
      U && !us(t) && /* @__PURE__ */ s.jsxs(
        "button",
        {
          type: "button",
          className: "spd-btn spd-swap-ground-use",
          "data-testid": "swap-salvage-ground",
          "aria-label": `Salvage ${o(t)} from the floor for ${Y(t)} gold`,
          onClick: () => q === t.id ? U(t.id) : es(t.id),
          children: [
            q === t.id ? "Sure? " : "",
            "Salvage +",
            Y(t),
            "g"
          ]
        }
      )
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "spd-swap-tools", children: [
      /* @__PURE__ */ s.jsx("div", { className: "spd-swap-filters", role: "group", "aria-label": "Show", children: [
        ["all", "All"],
        ["same", "Same type"],
        ["junk", "Junk & weaker"]
      ].map(([a, i]) => /* @__PURE__ */ s.jsx("button", { className: `spd-chip-btn ${$ === a ? "active" : ""}`, "aria-pressed": $ === a, onClick: () => z(a), children: i }, a)) }),
      /* @__PURE__ */ s.jsxs("label", { className: "spd-inv-sort", children: [
        /* @__PURE__ */ s.jsx("span", { className: "spd-sr-only", children: "Sort by" }),
        /* @__PURE__ */ s.jsxs("select", { value: A, onChange: (a) => as(a.target.value), "aria-label": "Sort by", children: [
          /* @__PURE__ */ s.jsx("option", { value: "suggested", children: "Sort: Least needed" }),
          /* @__PURE__ */ s.jsx("option", { value: "rarity", children: "Sort: Rarity" }),
          /* @__PURE__ */ s.jsx("option", { value: "type", children: "Sort: Type" }),
          /* @__PURE__ */ s.jsx("option", { value: "value", children: "Sort: Value" }),
          /* @__PURE__ */ s.jsx("option", { value: "useful", children: "Sort: Usefulness" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ s.jsx("ul", { className: "spd-swap-list", "aria-label": "Choose what to leave behind", children: I.length === 0 ? /* @__PURE__ */ s.jsxs("li", { className: "spd-hint-line spd-swap-empty", children: [
      "Nothing matches. ",
      /* @__PURE__ */ s.jsx("button", { className: "spd-btn", onClick: () => z("all"), children: "Show all" })
    ] }) : I.map(ls) }),
    /* @__PURE__ */ s.jsxs("div", { className: "spd-swap-preview", "aria-live": "polite", children: [
      P && N ? /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-preview-text", children: [
        "Room in backpack! Take ",
        /* @__PURE__ */ s.jsx("b", { className: "spd-rar-name", style: g(t), children: o(t) }),
        /* @__PURE__ */ s.jsxs("span", { className: "spd-hint-line", children: [
          " · ",
          K(r.inventory),
          "/",
          B(r),
          " slots"
        ] })
      ] }) : d && u ? u.ok ? /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-preview-text", children: [
        "Take ",
        /* @__PURE__ */ s.jsx("b", { className: "spd-rar-name", style: g(t), children: o(t) }),
        " · leave ",
        /* @__PURE__ */ s.jsxs("b", { className: "spd-rar-name", style: g(d.item), children: [
          o(d.item),
          d.item.quantity > 1 ? ` ×${d.item.quantity}` : ""
        ] }),
        " on the floor",
        /* @__PURE__ */ s.jsxs("span", { className: "spd-hint-line", children: [
          " · ",
          u.usedAfter,
          "/",
          u.capacity,
          " slots"
        ] })
      ] }) : /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-preview-text spd-swap-refuse", children: [
        /* @__PURE__ */ s.jsx(v, { name: "warning", size: 14 }),
        " ",
        u.reason
      ] }) : /* @__PURE__ */ s.jsx("span", { className: "spd-swap-preview-text spd-hint-line", children: j ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
        "Pick what to leave behind. ",
        /* @__PURE__ */ s.jsxs("button", { className: "spd-link-btn", onClick: () => w(j.item.id), children: [
          "Use the suggestion (",
          o(j.item),
          ")"
        ] })
      ] }) : "Pick what to leave behind. It stays on the floor here." }),
      /* @__PURE__ */ s.jsxs("div", { className: "spd-swap-actions", children: [
        _ && /* @__PURE__ */ s.jsx("button", { className: "spd-btn", onClick: _, children: "Open bag" }),
        /* @__PURE__ */ s.jsx("button", { className: "spd-btn", onClick: x, children: "Cancel" }),
        P && N ? /* @__PURE__ */ s.jsx("button", { className: "spd-btn spd-btn-accent", "data-testid": "swap-take", onClick: () => N(t.id), children: "Take" }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          f?.ok && f.gold > 0 && /* @__PURE__ */ s.jsxs("button", { className: "spd-btn", "data-testid": "swap-salvage", onClick: () => L("salvage"), title: `Salvage ${o(d.item)} for ${f.gold}g`, children: [
            "Salvage +",
            f.gold,
            "g"
          ] }),
          /* @__PURE__ */ s.jsx("button", { className: "spd-btn spd-btn-accent", "data-testid": "swap-confirm", disabled: !u?.ok, onClick: () => L("drop"), children: "Swap" })
        ] })
      ] })
    ] })
  ] }) });
};
export {
  Is as SwapModal
};
