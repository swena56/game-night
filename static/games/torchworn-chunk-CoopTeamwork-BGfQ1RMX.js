<<<<<<<< HEAD:static/games/torchworn-chunk-CoopTeamwork-BGfQ1RMX.js
import { j as s } from "./torchworn-chunk-react-XGxoARbO.js";
import { fw as y, ec as u, U as h, fZ as m } from "./torchworn-chunk-gameNightEntry-C2z0W-8K.js";
========
import { j as s } from "./shattered-chunk-react-XGxoARbO.js";
import { fw as y, ec as u, U as h, fZ as m } from "./shattered-chunk-gameNightEntry-DPpmR1q2.js";
>>>>>>>> origin/torchworn-1.11.1-proof:static/games/shattered-chunk-CoopTeamwork-Dvc3259v.js
const x = (r, a) => Math.max(Math.abs(r.x - a.x), Math.abs(r.y - a.y)) === 1;
function w({ state: r, myId: a, send: i }) {
  if (r.match) return null;
  const n = m(r.offers, r.heroes, r.turnId).filter((t) => !t.agreed), l = n.filter((t) => t.to === a), c = n.filter((t) => t.from === a);
  return !l.length && !c.length ? null : /* @__PURE__ */ s.jsxs("div", { className: "spd-party-offers", role: "status", "data-testid": "party-offers", children: [
    l.map((t) => {
      const d = r.heroes[t.from], p = [0, 1, 2, 3].every((f) => r.heroes[a].quickslots[f]);
      return /* @__PURE__ */ s.jsxs("div", { className: "spd-party-offer", children: [
        /* @__PURE__ */ s.jsxs("span", { children: [
          /* @__PURE__ */ s.jsx("strong", { children: d.playerName }),
          " ",
          t.kind === "swap" ? "wants to trade places with you." : `offers you ${t.itemName}.${p ? " It will replace quick slot 4." : ""}`
        ] }),
        /* @__PURE__ */ s.jsx("button", { className: "spd-btn spd-btn-accent", onClick: () => i({ type: "party_answer", targetHeroId: t.from, yes: !0 }), children: t.kind === "swap" ? "Trade places" : "Take it" }),
        /* @__PURE__ */ s.jsx("button", { className: "spd-btn", onClick: () => i({ type: "party_answer", targetHeroId: t.from, yes: !1 }), children: "No" })
      ] }, t.from);
    }),
    c.map((t) => /* @__PURE__ */ s.jsxs("div", { className: "spd-party-offer spd-hint-line", children: [
      "Waiting for ",
      r.heroes[t.to].playerName,
      " to answer."
    ] }, t.to))
  ] });
}
function N({ state: r, myId: a, send: i }) {
  const n = r.heroes[a];
  if (r.match || !n || n.dead || n.downed) return null;
  const l = r.floors[r.currentDepth], c = r.turnMode === "combat", t = r.heroOrder.map((e) => r.heroes[e]).filter((e) => !!(e && e.id !== a && !e.dead && !e.downed)), d = t.filter((e) => x(e, n)), p = [];
  for (let e = -1; e <= 1; e++) for (let o = -1; o <= 1; o++)
    y(l, n.x + o, n.y + e)?.type === u.DoorClosed && p.push({ x: n.x + o, y: n.y + e });
  const f = (e) => r.breach?.x === e.x && r.breach.y === e.y && r.breach.depth === l.depth ? r.breach.ready : [];
  return /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    c && d.filter((e) => !e.isBot).map((e) => /* @__PURE__ */ s.jsxs("button", { className: "spd-btn spd-act spd-act-env", title: `Ask ${e.playerName} to trade places. It costs you both the step, and only happens if they agree.`, onClick: () => i({ type: "party_ask", kind: "swap", targetHeroId: e.id }), children: [
      /* @__PURE__ */ s.jsx(h, { name: "trade", size: 14 }),
      " Swap with ",
      e.playerName
    ] }, `swap-${e.id}`)),
    c && !r.handoffs?.includes(a) && t.filter((e) => d.includes(e) || t.length === 1).map((e) => /* @__PURE__ */ s.jsxs("button", { className: "spd-btn spd-act spd-act-env", title: `Spend your turn so ${e.playerName} acts twice. Once per fight.`, onClick: () => i({ type: "hand_turn", targetHeroId: e.id }), children: [
      /* @__PURE__ */ s.jsx(h, { name: "gather", size: 14 }),
      " Give ",
      e.playerName,
      " my turn"
    ] }, `turn-${e.id}`)),
    t.length > 0 && p.slice(0, 1).map((e) => {
      const o = f(e);
      return /* @__PURE__ */ s.jsxs("button", { className: "spd-btn spd-act spd-act-env", disabled: o.includes(a), title: "Get ready at this door. When two of you are, it bursts in: foes behind it are staggered and you act in the order you got ready.", onClick: () => i({ type: "breach", x: e.x, y: e.y }), children: [
        /* @__PURE__ */ s.jsx(h, { name: "door", size: 14 }),
        " ",
        o.includes(a) ? "Ready, waiting" : o.length ? `Breach after ${r.heroes[o[0]]?.playerName}` : "Ready to breach"
      ] }, "breach");
    })
  ] });
}
export {
  w as PartyOffers,
  N as TeamworkActions
};
