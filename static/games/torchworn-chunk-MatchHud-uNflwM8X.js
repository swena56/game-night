<<<<<<<< HEAD:static/games/torchworn-chunk-MatchHud-uNflwM8X.js
import { j as a } from "./torchworn-chunk-react-XGxoARbO.js";
import { d_ as R, d$ as D, e0 as j, ak as k, U as y } from "./torchworn-chunk-gameNightEntry-C2z0W-8K.js";
import { i as u } from "./torchworn-chunk-IconText-C2Nxdu-0.js";
import { c as I } from "./torchworn-chunk-expeditionSummary-CzNmeCHZ.js";
========
import { j as a } from "./shattered-chunk-react-XGxoARbO.js";
import { d_ as R, d$ as D, e0 as j, ak as k, U as y } from "./shattered-chunk-gameNightEntry-DPpmR1q2.js";
import { i as u } from "./shattered-chunk-IconText-Ddh2RRbh.js";
import { c as I } from "./shattered-chunk-expeditionSummary-CrTCLdOs.js";
>>>>>>>> origin/torchworn-1.11.1-proof:static/games/shattered-chunk-MatchHud-CteUEhzt.js
const S = (e, s) => s > 0 ? Math.round(e / s * 100) : 0;
function $(e, s, l) {
  const t = e.teams.find((r) => r.id === l);
  return t?.name ? t.name : (e.roster ? e.roster.filter((r) => r.team === l).map((r) => r.name) : s.heroOrder.map((r) => s.heroes[r]).filter((r) => r && (r.team ?? 0) === l).map((r) => r.playerName))[0] ?? `Rival ${l + 1}`;
}
function C(e, s) {
  const l = e.relics.filter((r) => r.carrierId === s).reduce((r, d) => r + d.value, 0), t = e.relics.filter((r) => r.extracted).length, o = e.extracts.some((r) => r.open) ? "🚪 open" : "🚪 sealed";
  return `${l ? `🎒 ${l} · ` : ""}${t}/${e.relicTotal ?? e.relics.length} out · ${o}`;
}
function M(e, s, l) {
  const t = e.flame, o = Math.floor(s.time ?? 0), r = s.floors[s.currentDepth], d = s.heroes[l], c = d && r ? d.y * r.width + d.x : -1, h = c >= 0 && (e.flameView?.dark ?? []).includes(c), f = c >= 0 && (e.flameView?.warn ?? []).includes(c), i = h ? "🌑 In the dark — get to the light!" : f ? "⚠️ Dark coming — go to the hearth!" : "🕯️ In the light", x = t.shrinkAt !== null ? ` · dark in ${Math.max(0, t.shrinkAt - o)}` : t.warnAt !== null ? ` · calm for ${Math.max(0, t.warnAt - o)}` : t.radius < 0 ? " · the flame is out" : "", n = e.teams.filter((m) => m.outTurn === null).length;
  return `${i}${x} · ⚔️ ${n} standing`;
}
function L(e, s, l) {
  const t = e.crown === "carried" ? e.relics.some((r) => r.ultimate && r.carrierId === l) ? "👑 You bear the crown — reach a gate!" : "👑 The crown is taken" : e.crown === "loose" ? "👑 The crown lies loose" : e.crown === "out" ? "👑 The crown is out" : `👑 Guarded on floor ${e.huntFloors ?? "?"}`, o = e.teams.filter((r) => r.id !== (s.heroes[l]?.team ?? -1) && r.outTurn === null).length;
  return `${t} · ⚔️ ${o} part${o === 1 ? "y" : "ies"} hunting`;
}
function _(e) {
  return e.raceStatus === "cleared" ? `✅ ${e.turns}t` : e.raceStatus === "fallen" ? `☠️ F${e.depth ?? 1}` : e.raceStatus === "timeout" ? `⌛ F${e.depth ?? 1}` : `F${e.depth ?? 1}`;
}
function O(e) {
  return e.raceStatus === "cleared" ? `cleared in ${e.turns} turns` : e.raceStatus === "fallen" ? `fell on floor ${e.depth ?? 1}` : e.raceStatus === "timeout" ? `out of time on floor ${e.depth ?? 1}` : `on floor ${e.depth ?? 1}`;
}
function z(e) {
  const { state: s, myId: l } = e, t = s.match;
  if (!t) return null;
  const o = k[t.mode], r = s.heroes[l], d = r?.team ?? -1, c = s.settings.comp?.layout === "ffa", h = t.teams.filter((i) => i.id !== d).reduce((i, x) => i + (x.standing ?? 0), 0), f = t.turnLimit > 0 ? Math.max(0, t.turnLimit - s.turnId) : null;
  return /* @__PURE__ */ a.jsxs("div", { className: "spd-match-bar", "data-testid": "match-bar", role: "status", "aria-label": `${o.name} match status`, children: [
    /* @__PURE__ */ a.jsxs("span", { className: "spd-match-mode", title: o.blurb, children: [
      o.icon,
      " ",
      o.name,
      t.arenaName ? /* @__PURE__ */ a.jsxs("em", { children: [
        " · ",
        t.arenaName
      ] }) : null
    ] }),
    /* @__PURE__ */ a.jsx("span", { className: "spd-match-teams", children: t.teams.map((i) => /* @__PURE__ */ a.jsxs(
      "span",
      {
        className: `spd-match-team${i.id === d ? " mine" : ""}${i.outTurn !== null ? " out" : ""}`,
        style: { borderColor: i.color },
        title: t.mode === "race" ? `${i.id === d ? "Your party" : c ? "Rival" : `Team ${i.name}`}: ${O(i)}` : `${i.id === d ? "Your team" : c ? "Rival" : `Team ${i.name}`}: ${i.standing ?? 0} of ${i.size ?? 0} standing`,
        children: [
          /* @__PURE__ */ a.jsx("i", { style: { background: i.color } }),
          i.id === d ? "You" : $(t, s, i.id),
          " ",
          u(t.mode === "race" ? _(i) : t.mode === "relic_rush" ? `💎${i.score}` : `${i.standing ?? 0}/${i.size ?? 0}`, 12)
        ]
      },
      i.id
    )) }),
    /* @__PURE__ */ a.jsxs("span", { className: "spd-match-meta", "data-testid": "match-rivals-left", children: [
      u(t.mode === "race" ? `🏁 ${s.settings.comp?.raceWin === "turns" ? "Fewest turns" : "First to clear"}` : t.mode === "relic_rush" ? C(t, l) : t.mode === "hollow_hunt" ? L(t, s, l) : t.flame ? M(t, s, l) : `⚔️ ${h} rival${h === 1 ? "" : "s"} left`, 12),
      f !== null ? u(` · ⏳ ${f}`, 12) : ""
    ] }),
    r && !r.dead && o.pvp && /* @__PURE__ */ a.jsxs(
      "button",
      {
        type: "button",
        className: `spd-btn spd-torch-btn${r.torch === "doused" ? " doused" : ""}`,
        "data-testid": "torch-toggle",
        "aria-pressed": r.torch !== "doused",
        title: r.torch === "doused" ? "Torch doused: rivals spot you only within 2 tiles (or in sconce light); your sight is 4. Tap to relight." : "Torch lit: you see 8 tiles, but rivals with a line of sight spot you from 12. Tap to douse.",
        onClick: () => e.onTorch(r.torch === "doused"),
        children: [
          /* @__PURE__ */ a.jsx(y, { name: "torch", size: 15 }),
          " ",
          r.torch === "doused" ? "Doused" : "Lit"
        ]
      }
    )
  ] });
}
function H(e) {
  const s = e.state.match, l = e.state.heroes[e.myId];
  if (s?.mode === "race" && l && s.winnerTeam === null) {
    const o = s.teams.find((r) => r.id === (l.team ?? 0));
    return !o || o.raceStatus === "delving" || !o.raceStatus ? null : /* @__PURE__ */ a.jsxs("div", { className: "spd-eliminated-banner", "data-testid": "eliminated-banner", role: "status", children: [
      /* @__PURE__ */ a.jsx("strong", { children: u(o.raceStatus === "cleared" ? `🏆 Cleared in ${o.turns} turns!` : o.raceStatus === "fallen" ? "☠️ Your party fell." : "⏳ Out of time.") }),
      /* @__PURE__ */ a.jsx("span", { children: "Waiting for the other parties to finish — the scoreboard above shows how far they are." })
    ] });
  }
  if (!s || !l?.eliminated || s.winnerTeam !== null) return null;
  const t = e.state.heroOrder.map((o) => e.state.heroes[o]).filter((o) => !!o && o.id !== l.id && (o.team ?? 0) === (l.team ?? 0) && !o.dead);
  return /* @__PURE__ */ a.jsxs("div", { className: "spd-eliminated-banner", "data-testid": "eliminated-banner", role: "status", children: [
    /* @__PURE__ */ a.jsxs("strong", { children: [
      /* @__PURE__ */ a.jsx(y, { name: "skull", size: 14 }),
      " You are out of the match."
    ] }),
    /* @__PURE__ */ a.jsx("span", { children: t.length > 0 ? `Watching ${t.map((o) => o.playerName).join(" & ")} — you see only what your team sees.` : "Your team is out. The full picture is revealed when the match ends." })
  ] });
}
const T = {
  crucible: ["rivalsDefeated", "damageToRivals", "healing", "rescues", "damageTaken", "survivedTurns"],
  race: ["objectives", "monstersDefeated", "damageTaken", "survivedTurns"],
  relic_rush: ["relicValueExtracted", "relicsFound", "rivalsDefeated", "damageToRivals", "healing", "rescues", "damageTaken"],
  last_flame: ["rivalsDefeated", "damageToRivals", "monstersDefeated", "healing", "rescues", "damageTaken", "survivedTurns"],
  hollow_hunt: ["objectives", "rivalsDefeated", "monstersDefeated", "damageToRivals", "healing", "rescues", "damageTaken", "survivedTurns"]
}, w = [
  { key: "objectives", label: "Objectives" },
  { key: "relicValueExtracted", label: "Treasure out" },
  { key: "relicsFound", label: "Relics found" },
  { key: "rivalsDefeated", label: "Rivals defeated" },
  { key: "damageToRivals", label: "Damage to rivals" },
  { key: "healing", label: "Healing & shields" },
  { key: "rescues", label: "Rescues" },
  { key: "monstersDefeated", label: "Monsters slain" },
  { key: "damageTaken", label: "Damage taken" },
  { key: "survivedTurns", label: "Survived (turns)" }
];
function F(e) {
  return I(e).map((s) => ({ heroId: s.heroId, title: `${s.icon} ${s.title}` }));
}
function V(e) {
  const { state: s, viewerId: l, selectedId: t } = e, o = R(s, l, t), r = o ? s.heroes[o] : void 0, d = s.match ? [] : D(s);
  return /* @__PURE__ */ a.jsxs("div", { className: "spd-spectator-controls", "data-testid": "spectator-controls", children: [
    /* @__PURE__ */ a.jsxs("div", { className: "spd-spectator-follow", children: [
      /* @__PURE__ */ a.jsx(
        "button",
        {
          type: "button",
          className: "spd-btn",
          "data-testid": "spectate-prev",
          onClick: () => e.onSelectHero(j(s, l, o, -1)),
          children: "◀ Prev"
        }
      ),
      /* @__PURE__ */ a.jsxs("span", { className: "spd-spectator-target", children: [
        "👁️ ",
        r ? r.playerName : "Nobody"
      ] }),
      /* @__PURE__ */ a.jsx(
        "button",
        {
          type: "button",
          className: "spd-btn",
          "data-testid": "spectate-next",
          onClick: () => e.onSelectHero(j(s, l, o, 1)),
          children: "Next ▶"
        }
      )
    ] }),
    d.length > 0 && /* @__PURE__ */ a.jsx("div", { className: "spd-spectator-breakdown", "data-testid": "spectator-damage-breakdown", children: d.map((c) => /* @__PURE__ */ a.jsxs("span", { className: "spd-spectator-row", style: { borderColor: c.color }, children: [
      c.name,
      ": ",
      c.damageDealt,
      " dmg (",
      c.pctDamage,
      "%) · ",
      c.kills,
      "K"
    ] }, c.heroId)) })
  ] });
}
function B(e) {
  const { state: s, myId: l } = e, t = s.match;
  if (!t || t.winnerTeam === null) return null;
  const o = k[t.mode], d = s.heroes[l]?.team ?? -1, c = t.winnerTeam === d, h = t.winnerTeam === -1, f = [
    ...t.teams.filter((n) => n.id === t.winnerTeam),
    ...t.teams.filter((n) => n.id !== t.winnerTeam && n.outTurn === null).sort((n, m) => m.score - n.score),
    ...[...t.outOrder].reverse().map((n) => t.teams.find((m) => m.id === n)).filter((n) => n && n.id !== t.winnerTeam)
  ].filter((n, m, p) => p.findIndex((g) => g.id === n.id) === m), i = F(s), x = T[t.mode] ? w.filter((n) => T[t.mode].includes(n.key)) : w;
  return /* @__PURE__ */ a.jsx("div", { className: "spd-modal-backdrop", "data-testid": "match-results", children: /* @__PURE__ */ a.jsxs("div", { className: "spd-modal spd-run-summary spd-match-results", role: "dialog", "aria-label": "Match results", children: [
    /* @__PURE__ */ a.jsxs("div", { className: "spd-summary-head", children: [
      /* @__PURE__ */ a.jsx("h2", { style: { margin: 0, color: h ? "#e2e8f0" : c ? "var(--gold-hi)" : "var(--blood-hi)" }, children: u(h ? "🤝 A draw" : c ? "🏆 Victory!" : "☠️ Defeat", 20) }),
      /* @__PURE__ */ a.jsxs("div", { className: "spd-summary-sub", children: [
        o.icon,
        " ",
        o.name,
        t.arenaName ? ` · ${t.arenaName}` : "",
        " · ",
        t.endedTurn ?? s.turnId,
        " turns"
      ] }),
      /* @__PURE__ */ a.jsx("p", { className: "spd-summary-cause", children: t.endReason })
    ] }),
    /* @__PURE__ */ a.jsx("ol", { className: "spd-match-placing", children: f.map((n, m) => /* @__PURE__ */ a.jsxs("li", { style: { borderColor: n.color }, children: [
      /* @__PURE__ */ a.jsxs("b", { children: [
        "#",
        m + 1
      ] }),
      " ",
      /* @__PURE__ */ a.jsx("i", { style: { background: n.color } }),
      " ",
      n.id === d ? "Your team" : $(t, s, n.id),
      t.mode === "relic_rush" || t.mode === "race" || t.mode === "hollow_hunt" ? ` · ${n.score} pts` : ""
    ] }, n.id)) }),
    i.length > 0 && /* @__PURE__ */ a.jsx("div", { className: "spd-match-awards", children: i.map((n) => /* @__PURE__ */ a.jsxs("span", { children: [
      u(n.title),
      ": ",
      /* @__PURE__ */ a.jsx("b", { children: s.heroes[n.heroId]?.playerName ?? t.roster?.find((m) => m.id === n.heroId)?.name ?? "?" })
    ] }, `${n.heroId}${n.title}`)) }),
    /* @__PURE__ */ a.jsx("div", { className: "spd-match-table-wrap", children: /* @__PURE__ */ a.jsxs("table", { className: "spd-match-table", children: [
      /* @__PURE__ */ a.jsx("thead", { children: /* @__PURE__ */ a.jsxs("tr", { children: [
        /* @__PURE__ */ a.jsx("th", { children: "Hero" }),
        x.map((n) => /* @__PURE__ */ a.jsx("th", { children: n.label }, n.key))
      ] }) }),
      /* @__PURE__ */ a.jsx("tbody", { children: (t.roster ?? s.heroOrder.map((n) => ({ id: n, name: s.heroes[n]?.playerName ?? "?", team: s.heroes[n]?.team ?? 0 }))).map(({ id: n, name: m, team: p }) => {
        const g = s.heroes[n], v = t.stats[n];
        if (!v) return null;
        const N = t.teams.find((b) => b.id === p)?.color ?? "#94a3b8";
        return /* @__PURE__ */ a.jsxs("tr", { className: n === l ? "me" : "", children: [
          /* @__PURE__ */ a.jsxs("td", { children: [
            /* @__PURE__ */ a.jsx("i", { style: { background: N } }),
            " ",
            m,
            g?.eliminated ? u(" ☠️", 12) : ""
          ] }),
          x.map((b) => /* @__PURE__ */ a.jsx("td", { children: v[b.key] }, b.key))
        ] }, n);
      }) })
    ] }) }),
    t.mode === "crucible" && /* @__PURE__ */ a.jsxs("div", { className: "spd-summary-sub", children: [
      "Damage share of your team: ",
      S(t.stats[l]?.damageToRivals ?? 0, s.heroOrder.filter((n) => (s.heroes[n]?.team ?? 0) === d).reduce((n, m) => n + (t.stats[m]?.damageToRivals ?? 0), 0)),
      "%"
    ] }),
    e.next && /* @__PURE__ */ a.jsx("div", { className: "spd-match-next", "data-testid": "match-next", children: e.next.isHost ? /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
      /* @__PURE__ */ a.jsx(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          "data-testid": "match-rematch",
          disabled: !e.next.ready || e.next.busy || !e.next.onRematch,
          onClick: e.next.onRematch,
          children: u(e.next.busy ? "⏳ Starting…" : e.next.ready ? "🔁 Rematch" : "⏳ Wrapping up the match…")
        }
      ),
      e.next.onLobby && /* @__PURE__ */ a.jsxs("button", { className: "spd-btn", "data-testid": "match-lobby", disabled: !e.next.ready || e.next.busy, onClick: e.next.onLobby, children: [
        "🏠 ",
        e.next.lobbyLabel || "Back to lobby"
      ] }),
      /* @__PURE__ */ a.jsx("span", { className: "spd-hint-line", children: "Rematch keeps the players, teams and rules on a fresh map." })
    ] }) : /* @__PURE__ */ a.jsxs("span", { className: "spd-hint-line", "data-testid": "match-waiting", children: [
      /* @__PURE__ */ a.jsx(y, { name: "wait", size: 14 }),
      " Waiting for ",
      e.next.hostName ?? "the host",
      " to start the next match. It starts for you automatically."
    ] }) }),
    /* @__PURE__ */ a.jsxs("div", { style: { display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap", marginTop: 10 }, children: [
      e.onRoomResults && /* @__PURE__ */ a.jsx("button", { className: "spd-btn", onClick: e.onRoomResults, children: "Room results" }),
      e.onClose && /* @__PURE__ */ a.jsx("button", { className: "spd-btn", onClick: e.onClose, children: t.mode === "crucible" ? "Look at the arena" : "Look around" })
    ] })
  ] }) });
}
export {
  H as EliminatedBanner,
  z as MatchBar,
  B as MatchResults,
  V as SpectatorControls
};
