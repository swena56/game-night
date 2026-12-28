import { r as m, j as s } from "./shattered-chunk-react-XGxoARbO.js";
import { dt as ns, du as is, dv as ds, dw as rs, h as W, c as os, dx as J, dy as cs, dz as ps, U as y, s as K, dA as H, I as B, n as g, H as us, e as ms, x as O, q as hs, V as bs, m as gs, A as xs, a0 as ws, a1 as js, T as fs } from "./shattered-chunk-gameNightEntry-ymntmiGq.js";
let Q = "suggested", X = "all";
function ks(a) {
  return gs(a) ? { label: "Equip", kind: "equip" } : a.templateId === "cloak_of_shadows" ? (a.charges ?? 0) > 0 ? { label: "Cloak", kind: "cloak" } : null : xs.has(a.templateId) ? (a.charges ?? 0) > 0 ? { label: "Use", kind: "use" } : null : a.category === "potion" ? { label: "Drink", kind: "use" } : a.category === "food" ? { label: "Eat", kind: "use" } : a.category === "fuel" ? { label: "Refuel", kind: "use" } : a.category === "scroll" && a.templateId !== "scroll_upgrade" && a.templateId !== "scroll_identify" ? { label: a.templateId.startsWith("stone_") ? "Use" : "Read", kind: "use" } : null;
}
function vs(a) {
  return a.category === "potion" ? "Drink" : a.category === "food" ? "Eat" : a.category === "fuel" ? "Refuel" : a.category === "seed" ? "Use" : a.category === "scroll" && a.templateId !== "scroll_upgrade" && a.templateId !== "scroll_identify" ? a.templateId.startsWith("stone_") ? "Use" : "Read" : null;
}
function ys(a, n) {
  const p = a.isItemIdentified(n);
  if (n.category === "weapon") {
    const c = ws(p ? n : { ...n, level: 0 });
    return `${c.min}–${c.max} dmg`;
  }
  if (n.category === "armor") {
    const c = js(p ? n : { ...n, level: 0 });
    return `${c.min}–${c.max} DR`;
  }
  return n.maxCharges ? `${n.charges ?? 0}/${n.maxCharges} charges` : fs(n);
}
const Ns = ({ d: a }) => {
  const n = a.diff > 0 ? "+" : "−", p = Math.abs(a.diff), c = a.label === "g" ? `${n}${p}g` : a.label === "tier" ? `${n}${p} tier` : `${n}${p} ${a.label}`;
  return /* @__PURE__ */ s.jsxs("span", { className: `spd-swap-delta ${a.better ? "up" : "down"}`, title: a.uncertain ? "Unidentified: assumes +0" : void 0, children: [
    a.better ? "▲" : "▼",
    " ",
    c,
    a.uncertain ? "?" : ""
  ] });
}, Is = ({
  engine: a,
  finds: n,
  onSwap: p,
  onUseCarried: c,
  onEquipCarried: R,
  onActivateCloak: D,
  onUseGround: F,
  onSalvageGround: A,
  onTakeGround: N,
  onClose: x,
  onOpenBag: T
}) => {
  const d = a.state.hero, [Y, Z] = m.useState(n[0]?.id ?? null), t = n.find((e) => e.id === Y) ?? n[0], [q, G] = m.useState(Q), [$, ss] = m.useState(X), [U, w] = m.useState(null), [_, es] = m.useState(null), as = (e) => {
    Q = e, G(e);
  }, z = (e) => {
    X = e, ss(e);
  };
  m.useEffect(() => {
    t || x();
  }, [t, x]);
  const v = a.evalCtx, C = m.useMemo(() => t ? ns(d, t, v) : [], [t, d, v, d.inventory.length]), j = is(C), I = [], E = /* @__PURE__ */ new Map();
  for (const e of ds(rs(C, t ?? {}, $), q, d, v)) {
    const i = e.item, l = i.stackable || !W(i) ? `id:${i.id}` : `${os(i)}|${i.locked ? "L" : ""}${i.favorite ? "F" : ""}${i.junk ? "J" : ""}|${a.isItemIdentified(i)}`, h = E.get(l);
    if (h) h.count++;
    else {
      const k = { c: e, count: 1 };
      E.set(l, k), I.push(k);
    }
  }
  const r = C.find((e) => e.item.id === U) ?? null, u = t && r ? J(d, a.getFloor(), t.id, r.item.id) : null, f = t && r ? J(d, a.getFloor(), t.id, r.item.id, "salvage") : null;
  if (!t) return null;
  const ts = W(t) ? cs(d, t, v) : null, o = (e) => a.getDisplayName(e), L = (e = "drop") => {
    !r || !(e === "salvage" ? f : u)?.ok || (p(t.id, r.item.id, e), w(null));
  }, ls = ({ c: e, count: i }) => {
    const l = e.item, h = U === l.id, k = e.verdict, b = ks(l), V = b?.kind === "use" && c ? () => c(l.id) : b?.kind === "equip" && R ? () => R(l.id) : b?.kind === "cloak" && D ? () => D() : null;
    return /* @__PURE__ */ s.jsxs("li", { className: "spd-swap-li", children: [
      /* @__PURE__ */ s.jsxs(
        "button",
        {
          className: `spd-swap-row ${h ? "selected" : ""} ${e.blocked ? "blocked" : ""}`,
          style: g(l),
          disabled: !!e.blocked,
          "aria-pressed": h,
          "aria-label": `${o(l)}${l.quantity > 1 ? `, ${l.quantity}` : ""}${e.blocked ? `, ${e.blocked}` : ""}${j?.item.id === l.id ? ", suggested" : ""}`,
          onClick: () => w(h ? null : l.id),
          onDoubleClick: () => {
            w(l.id);
          },
          children: [
            /* @__PURE__ */ s.jsx("span", { className: "spd-swap-row-icon", children: /* @__PURE__ */ s.jsx(B, { item: l, displayColor: a.getItemDisplayColor(l), size: 24 }) }),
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
                /* @__PURE__ */ s.jsx(hs, { item: l, compact: !0 }),
                " ",
                ys(a, l),
                j?.item.id === l.id && /* @__PURE__ */ s.jsx("span", { className: "spd-swap-suggest", children: "Suggested" }),
                e.blocked && /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-blocked", children: [
                  /* @__PURE__ */ s.jsx(y, { name: "lock", size: 11 }),
                  " ",
                  e.blocked
                ] })
              ] })
            ] }),
            /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-row-side", children: [
              /* @__PURE__ */ s.jsx("span", { className: "spd-swap-deltas", "aria-label": "Found item compared with this one", children: e.deltas.slice(0, 3).map((M) => /* @__PURE__ */ s.jsx(Ns, { d: M }, M.label)) }),
              k !== "none" && /* @__PURE__ */ s.jsx(bs, { verdict: k, compact: !0 })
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
  }, P = ps(d, t), S = vs(t);
  return /* @__PURE__ */ s.jsx("div", { className: "spd-modal-backdrop spd-swap-backdrop", onClick: x, "data-testid": "swap-modal", children: /* @__PURE__ */ s.jsxs("div", { className: "spd-modal spd-swap", role: "dialog", "aria-modal": "true", "aria-labelledby": "spd-swap-title", onClick: (e) => e.stopPropagation(), children: [
    /* @__PURE__ */ s.jsxs("div", { className: "spd-modal-head spd-swap-head", children: [
      /* @__PURE__ */ s.jsxs("h3", { id: "spd-swap-title", children: [
        /* @__PURE__ */ s.jsx(y, { name: "bag", size: 16 }),
        " Gear bag full"
      ] }),
      /* @__PURE__ */ s.jsxs("span", { className: "spd-hint-line", children: [
        K(d.inventory),
        "/",
        H(d),
        " slots"
      ] }),
      /* @__PURE__ */ s.jsx("button", { className: "spd-btn spd-btn-icon", onClick: x, "aria-label": "Cancel: leave it on the floor", children: /* @__PURE__ */ s.jsx(y, { name: "close", size: 14 }) })
    ] }),
    n.length > 1 && /* @__PURE__ */ s.jsx("div", { className: "tw-tabs spd-swap-finds", role: "tablist", "aria-label": "Items on the floor here", children: n.map((e) => /* @__PURE__ */ s.jsxs("button", { role: "tab", "aria-selected": e.id === t.id, className: `tw-tab ${e.id === t.id ? "active" : ""}`, style: g(e), onClick: () => {
      Z(e.id), w(null);
    }, children: [
      /* @__PURE__ */ s.jsx(B, { item: e, displayColor: a.getItemDisplayColor(e), size: 18 }),
      " ",
      /* @__PURE__ */ s.jsx("span", { className: "spd-rar-name", children: o(e) })
    ] }, e.id)) }),
    /* @__PURE__ */ s.jsxs("div", { className: "spd-swap-found", style: g(t), children: [
      /* @__PURE__ */ s.jsx(us, { engine: a, item: t, evaluation: ts ?? void 0 }),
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
      A && !ms(t) && /* @__PURE__ */ s.jsxs(
        "button",
        {
          type: "button",
          className: "spd-btn spd-swap-ground-use",
          "data-testid": "swap-salvage-ground",
          "aria-label": `Salvage ${o(t)} from the floor for ${O(t)} gold`,
          onClick: () => _ === t.id ? A(t.id) : es(t.id),
          children: [
            _ === t.id ? "Sure? " : "",
            "Salvage +",
            O(t),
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
      ].map(([e, i]) => /* @__PURE__ */ s.jsx("button", { className: `spd-chip-btn ${$ === e ? "active" : ""}`, "aria-pressed": $ === e, onClick: () => z(e), children: i }, e)) }),
      /* @__PURE__ */ s.jsxs("label", { className: "spd-inv-sort", children: [
        /* @__PURE__ */ s.jsx("span", { className: "spd-sr-only", children: "Sort by" }),
        /* @__PURE__ */ s.jsxs("select", { value: q, onChange: (e) => as(e.target.value), "aria-label": "Sort by", children: [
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
        "There is room now. Take ",
        /* @__PURE__ */ s.jsx("b", { className: "spd-rar-name", style: g(t), children: o(t) }),
        /* @__PURE__ */ s.jsxs("span", { className: "spd-hint-line", children: [
          " · ",
          K(d.inventory),
          "/",
          H(d),
          " slots"
        ] })
      ] }) : r && u ? u.ok ? /* @__PURE__ */ s.jsxs("span", { className: "spd-swap-preview-text", children: [
        "Take ",
        /* @__PURE__ */ s.jsx("b", { className: "spd-rar-name", style: g(t), children: o(t) }),
        " · leave ",
        /* @__PURE__ */ s.jsxs("b", { className: "spd-rar-name", style: g(r.item), children: [
          o(r.item),
          r.item.quantity > 1 ? ` ×${r.item.quantity}` : ""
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
        /* @__PURE__ */ s.jsx(y, { name: "warning", size: 14 }),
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
        T && /* @__PURE__ */ s.jsx("button", { className: "spd-btn", onClick: T, children: "Open bag" }),
        /* @__PURE__ */ s.jsx("button", { className: "spd-btn", onClick: x, children: "Cancel" }),
        P && N ? /* @__PURE__ */ s.jsx("button", { className: "spd-btn spd-btn-accent", "data-testid": "swap-take", onClick: () => N(t.id), children: "Take" }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          f?.ok && f.gold > 0 && /* @__PURE__ */ s.jsxs("button", { className: "spd-btn", "data-testid": "swap-salvage", onClick: () => L("salvage"), title: `Salvage ${o(r.item)} for ${f.gold}g`, children: [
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
