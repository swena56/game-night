import { j as s } from "./shattered-chunk-react-XGxoARbO.js";
import { dx as y, dy as u, U as h, dz as m } from "./shattered-chunk-gameNightEntry-l-Ntkts-.js";
const x = (r, a) => Math.max(Math.abs(r.x - a.x), Math.abs(r.y - a.y)) === 1;
function w({ state: r, myId: a, send: i }) {
  if (r.match) return null;
  const n = m(r.offers, r.heroes, r.turnId).filter((t) => !t.agreed), d = n.filter((t) => t.to === a), l = n.filter((t) => t.from === a);
  return !d.length && !l.length ? null : /* @__PURE__ */ s.jsxs("div", { className: "spd-party-offers", role: "status", "data-testid": "party-offers", children: [
    d.map((t) => {
      const c = r.heroes[t.from], p = [0, 1, 2, 3].every((f) => r.heroes[a].quickslots[f]);
      return /* @__PURE__ */ s.jsxs("div", { className: "spd-party-offer", children: [
        /* @__PURE__ */ s.jsxs("span", { children: [
          /* @__PURE__ */ s.jsx("strong", { children: c.playerName }),
          " ",
          t.kind === "swap" ? "wants to trade places with you." : `offers you ${t.itemName}.${p ? " It will replace quick slot 4." : ""}`
        ] }),
        /* @__PURE__ */ s.jsx("button", { className: "spd-btn spd-btn-accent", onClick: () => i({ type: "party_answer", targetHeroId: t.from, yes: !0 }), children: t.kind === "swap" ? "Trade places" : "Take it" }),
        /* @__PURE__ */ s.jsx("button", { className: "spd-btn", onClick: () => i({ type: "party_answer", targetHeroId: t.from, yes: !1 }), children: "No" })
      ] }, t.from);
    }),
    l.map((t) => /* @__PURE__ */ s.jsxs("div", { className: "spd-party-offer spd-hint-line", children: [
      "Waiting for ",
      r.heroes[t.to].playerName,
      " to answer."
    ] }, t.to))
  ] });
}
function N({ state: r, myId: a, send: i }) {
  const n = r.heroes[a];
  if (r.match || !n || n.dead || n.downed) return null;
  const d = r.floors[r.currentDepth], l = r.turnMode === "combat", t = r.heroOrder.map((e) => r.heroes[e]).filter((e) => !!(e && e.id !== a && !e.dead && !e.downed)), c = t.filter((e) => x(e, n)), p = [];
  for (let e = -1; e <= 1; e++) for (let o = -1; o <= 1; o++)
    y(d, n.x + o, n.y + e)?.type === u.DoorClosed && p.push({ x: n.x + o, y: n.y + e });
  const f = (e) => r.breach?.x === e.x && r.breach.y === e.y && r.breach.depth === d.depth ? r.breach.ready : [];
  return /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    l && c.filter((e) => !e.isBot).map((e) => /* @__PURE__ */ s.jsxs("button", { className: "spd-btn spd-act spd-act-env", title: `Ask ${e.playerName} to trade places. It costs you both the step, and only happens if they agree.`, onClick: () => i({ type: "party_ask", kind: "swap", targetHeroId: e.id }), children: [
      /* @__PURE__ */ s.jsx(h, { name: "trade", size: 14 }),
      " Swap with ",
      e.playerName
    ] }, `swap-${e.id}`)),
    l && !r.handoffs?.includes(a) && t.filter((e) => c.includes(e) || t.length === 1).map((e) => /* @__PURE__ */ s.jsxs("button", { className: "spd-btn spd-act spd-act-env", title: `Spend your turn so ${e.playerName} acts twice. Once per fight.`, onClick: () => i({ type: "hand_turn", targetHeroId: e.id }), children: [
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
