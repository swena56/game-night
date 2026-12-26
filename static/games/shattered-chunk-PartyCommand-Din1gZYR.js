import { r as x, j as e } from "./shattered-chunk-react-XGxoARbO.js";
import { i as f, a as g, O as j, P as y, b as u, R as N, r as v, c as w, f as $, e as R } from "./shattered-chunk-IconText-Bbpv_QNM.js";
function k(r, l) {
  const t = l.x - r.x, a = l.y - r.y, n = Math.max(Math.abs(t), Math.abs(a));
  if (n === 0) return "·";
  const i = Math.abs(t) * 2 < Math.abs(a) ? 0 : Math.sign(t), d = Math.abs(a) * 2 < Math.abs(t) ? 0 : Math.sign(a);
  return `${n}${{
    "0,-1": "↑",
    "1,-1": "↗",
    "1,0": "→",
    "1,1": "↘",
    "0,1": "↓",
    "-1,1": "↙",
    "-1,0": "←",
    "-1,-1": "↖"
  }[`${i},${d}`] ?? ""}`;
}
function D(r, l) {
  const t = l.botState?.orderId;
  if (!t) return null;
  const a = r.orders?.find((n) => n.id === t);
  return a ? `${j[a.kind].icon} ${j[a.kind].label}` : null;
}
function b(r) {
  const l = N[v(r)], t = r.personality && u[r.personality] ? u[r.personality] : u.balanced;
  return { role: l.label, personality: t.label, icon: t.icon, title: `${l.label}: ${l.blurb}
${t.label}: ${t.blurb}` };
}
const E = ({ state: r, myId: l, onPickTarget: t, onOrder: a, onCancel: n, onPersonality: i }) => {
  const d = r.heroOrder.map((s) => r.heroes[s]).filter((s) => s && s.isBot && !s.dead), [o, p] = x.useState(""), h = d.find((s) => s.id === o), c = (r.orders ?? []).filter((s) => s.issuerId === l);
  return d.length === 0 ? null : /* @__PURE__ */ e.jsxs("div", { className: "spd-orders", role: "group", "aria-label": "Orders to the party's bots", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-orders-to", role: "radiogroup", "aria-label": "Order goes to", children: [
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: `spd-btn spd-order-chip${o === "" ? " spd-btn-accent" : ""}`,
          role: "radio",
          "aria-checked": o === "",
          onClick: () => p(""),
          children: "All bots"
        }
      ),
      d.map((s) => /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: `spd-btn spd-order-chip${o === s.id ? " spd-btn-accent" : ""}`,
          role: "radio",
          "aria-checked": o === s.id,
          title: b(s).title,
          onClick: () => p(s.id),
          children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-party-dot", style: { background: s.color } }),
            s.playerName.replace(/\s*\(Bot\)$/, "").split(" ")[0]
          ]
        },
        s.id
      ))
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-order-grid", children: g.map((s) => {
      const m = j[s];
      return /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: "spd-btn spd-order-btn",
          title: m.hint,
          "aria-label": `Order: ${m.label}${m.target !== "none" ? " (then tap the map)" : ""}`,
          onClick: () => m.target === "none" ? a(s, o || void 0) : t(s, o || void 0),
          children: [
            /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: m.icon }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-order-label", children: m.label })
          ]
        },
        s
      );
    }) }),
    h && /* @__PURE__ */ e.jsxs("div", { className: "spd-orders-persona", role: "radiogroup", "aria-label": `${h.playerName}'s personality`, children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
        b(h).role,
        " ·"
      ] }),
      y.map((s) => /* @__PURE__ */ e.jsx(
        "button",
        {
          className: `spd-btn spd-persona-btn${(h.personality ?? "balanced") === s ? " spd-btn-accent" : ""}`,
          role: "radio",
          "aria-checked": (h.personality ?? "balanced") === s,
          title: `${u[s].label}: ${u[s].blurb}`,
          "aria-label": u[s].label,
          onClick: () => i(h.id, s),
          children: u[s].icon
        },
        s
      ))
    ] }),
    c.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-orders-standing", children: [
      /* @__PURE__ */ e.jsx("span", { children: c.map((s) => `${j[s.kind].icon} ${j[s.kind].label}`).join(" · ") }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-order-chip", onClick: n, children: "Call off" })
    ] })
  ] });
}, M = {
  stairs: "🪜",
  danger: "⚠️",
  downed: "🩹",
  help: "🆘",
  objective: "💠",
  request: "🗨️",
  order: "📯"
}, I = ({
  alerts: r,
  myId: l,
  onAlert: t
}) => {
  const a = x.useRef(null), [n, i] = x.useState([]);
  return x.useEffect(() => {
    const d = r ?? [], o = d.reduce((c, s) => Math.max(c, s.id), 0);
    if (a.current === null) {
      a.current = o;
      return;
    }
    const p = d.filter((c) => c.id > (a.current ?? 0) && !(c.kind === "order" && c.heroId === l));
    if (a.current = Math.max(a.current, o), p.length === 0) return;
    for (const c of p) t?.(c);
    const h = Date.now();
    i((c) => [...c.filter((s) => s.until > h), ...p.map((s) => ({ ...s, until: h + 4200 }))].slice(-3));
  }, [r, l, t]), x.useEffect(() => {
    if (n.length === 0) return;
    const d = window.setTimeout(() => {
      const o = Date.now();
      i((p) => p.filter((h) => h.until > o));
    }, 900);
    return () => window.clearTimeout(d);
  }, [n]), n.length === 0 ? null : /* @__PURE__ */ e.jsx("div", { className: "spd-party-alerts", "aria-live": "polite", children: n.map((d) => /* @__PURE__ */ e.jsxs("div", { className: `spd-party-alert spd-party-alert-${d.kind}`, children: [
    /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: f(M[d.kind]) }),
    " ",
    d.text
  ] }, d.id)) });
};
function T(r) {
  const l = r.partyObjective;
  if (!l || l.depth !== r.currentDepth) return null;
  const t = l.shards.filter((a) => a.found).length;
  return l.done ? "💠 Relic restored" : `💠 Relic shards ${t}/${l.shards.length}`;
}
const A = ({ state: r }) => {
  const l = w(r), t = $(r), a = r.heroOrder.map((n) => r.heroes[n]).filter(Boolean);
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-coop-summary", "data-testid": "coop-summary", children: [
    /* @__PURE__ */ e.jsx("div", { className: "spd-coop-awards", children: l.map((n) => {
      const i = r.heroes[n.heroId];
      return /* @__PURE__ */ e.jsxs("div", { className: "spd-coop-award", children: [
        /* @__PURE__ */ e.jsx("span", { className: "spd-coop-award-icon", "aria-hidden": "true", children: n.icon }),
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("b", { style: { color: i?.color }, children: i?.playerName }),
          " — ",
          n.title,
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: n.detail })
        ] })
      ] }, n.heroId);
    }) }),
    a.length > 1 && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", style: { textAlign: "center" }, children: [
      "Fellowship ",
      t,
      "/100 — rescues, shared items, healing and shielding count as much as damage"
    ] }),
    /* @__PURE__ */ e.jsxs("details", { className: "spd-floor-table", children: [
      /* @__PURE__ */ e.jsx("summary", { children: "Who did what" }),
      /* @__PURE__ */ e.jsxs("table", { children: [
        /* @__PURE__ */ e.jsx("thead", { children: /* @__PURE__ */ e.jsxs("tr", { children: [
          /* @__PURE__ */ e.jsx("th", { scope: "col", children: "Hero" }),
          /* @__PURE__ */ e.jsx("th", { scope: "col", title: "Damage dealt", children: "Dmg" }),
          /* @__PURE__ */ e.jsx("th", { scope: "col", title: "Damage taken off allies (Vanguard guard)", children: "Guard" }),
          /* @__PURE__ */ e.jsx("th", { scope: "col", title: "Healing and shields given", children: "Heal" }),
          /* @__PURE__ */ e.jsx("th", { scope: "col", title: "Allies rescued", children: "Rescues" }),
          /* @__PURE__ */ e.jsx("th", { scope: "col", title: "Foes defeated", children: "Kills" }),
          /* @__PURE__ */ e.jsx("th", { scope: "col", title: "Rooms seen first", children: "Rooms" }),
          /* @__PURE__ */ e.jsx("th", { scope: "col", title: "Secrets and traps found", children: "Finds" }),
          /* @__PURE__ */ e.jsx("th", { scope: "col", title: "Items given to teammates", children: "Shared" }),
          /* @__PURE__ */ e.jsx("th", { scope: "col", title: "Times downed", children: "Falls" })
        ] }) }),
        /* @__PURE__ */ e.jsx("tbody", { children: a.map((n) => {
          const i = r.contributions?.[n.id] ?? R();
          return /* @__PURE__ */ e.jsxs("tr", { children: [
            /* @__PURE__ */ e.jsxs("td", { style: { color: n.color }, children: [
              n.playerName.replace(/\s*\(Bot\)$/, ""),
              n.isBot ? " 🤖" : ""
            ] }),
            /* @__PURE__ */ e.jsx("td", { children: i.damageDealt }),
            /* @__PURE__ */ e.jsx("td", { children: i.damagePrevented }),
            /* @__PURE__ */ e.jsx("td", { children: i.healingGiven }),
            /* @__PURE__ */ e.jsx("td", { children: i.alliesRescued }),
            /* @__PURE__ */ e.jsx("td", { children: i.kills }),
            /* @__PURE__ */ e.jsx("td", { children: i.roomsDiscovered }),
            /* @__PURE__ */ e.jsx("td", { children: i.secretsFound + i.trapsFound }),
            /* @__PURE__ */ e.jsx("td", { children: i.itemsShared }),
            /* @__PURE__ */ e.jsx("td", { children: i.timesDowned })
          ] }, n.id);
        }) })
      ] })
    ] })
  ] });
};
function C(r, l = Date.now()) {
  if (r.turnMode !== "combat" || r.combatDeadline === null)
    return { active: !1, remainingSec: 0, urgent: !1 };
  const t = Math.max(0, Math.ceil((r.combatDeadline - l) / 1e3));
  return { active: !0, remainingSec: t, urgent: t > 0 && t <= 5 };
}
export {
  A as CoopExpeditionSummary,
  I as PartyAlerts,
  E as PartyOrdersPanel,
  k as allyBearing,
  b as botIdentity,
  D as botOrderTag,
  C as getCombatTimerState,
  T as objectiveLine
};
