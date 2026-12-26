import { r as k, j as e, R as Ee } from "./shattered-chunk-react-XGxoARbO.js";
import { i as Yt, s as gn, R as Vn, O as bs, v as jn, H as ie, C as Ms, h as Kt, U as w, r as Ln, m as Le, M as ns, n as Mn, T as Vt, a as Qt, I as Re, b as Jt, c as Xt, w as Zt, o as el, d as sl, E as nl, e as al, f as Ds, g as fa, u as zs, j as tl, k as ll, l as js, p as ya, q as il, t as rl, x as va, W as ol, y as Hs, z as dl, A as cl, B as hl, D as pl, F as ml, G as Dn, J as ul, K as xl, L as ka, N as dt, P as Ys, Q as gl, S as jl, V as ct, X as bl, Y as fl, Z as xs, _ as yl, $ as Qn, a0 as vl, a1 as kl, a2 as Ke, a3 as Jn, a4 as zn, a5 as Nl, a6 as ht, a7 as pt, a8 as mt, a9 as wl, aa as Na, ab as wa, ac as ut, ad as Cl, ae as Sl, af as $l, ag as Hn, ah as xt, ai as Is, aj as Il, ak as Tl, al as Ca, am as Dl, an as Sa, ao as $a, ap as Xs, aq as El, ar as Rl, as as Ia, at as Bl, au as Ta, av as Ws, aw as Da, ax as qs, ay as Fl, az as ps, aA as Pl, aB as Ea, aC as Al, aD as is, aE as gt, aF as jt, aG as _l, aH as Zs, aI as En, aJ as Ol, aK as Ts, aL as Ra, aM as en, aN as _s, aO as Ba, aP as Ll, aQ as Ml, aR as zl, aS as os, aT as Hl, aU as Rn, aV as Fa, aW as $s, aX as Wl, aY as ql, aZ as sn, a_ as Bn, a$ as Ul, b0 as Pa, b1 as Gl, b2 as Yl, b3 as Kl, b4 as Aa, b5 as _a, b6 as Vl, b7 as Ql, b8 as bt, b9 as Jl, ba as Xl, bb as Zl, bc as ei, bd as Xn, be as ft, bf as yt, bg as si, bh as ni, bi as ai, bj as Wn, bk as ds, bl as on, bm as ti, bn as li, bo as ii, bp as ri, bq as Oa, br as oi, bs as di, bt as ci, bu as hi, bv as La, bw as pi, bx as vt, by as mi, bz as Fn, bA as kt, bB as Cs, bC as ui, bD as xi, bE as gi, bF as ji, bG as bi, bH as Pn, bI as fi, bJ as yi, bK as vi, bL as ki, bM as nn, bN as Ma, bO as an, bP as za, bQ as Ni, bR as Ha, bS as wi, bT as Ci, bU as Si, bV as $i, bW as Nt, bX as wt, bY as Ii, bZ as Ti, b_ as Di, b$ as Ei, c0 as Ri, c1 as Bi, c2 as Fi, c3 as Ct, c4 as Pi, c5 as St, c6 as Gs, c7 as Ai, c8 as _i, c9 as Oi, ca as Li, cb as $t, cc as Mi, cd as zi, ce as Hi, cf as It, cg as Wi, ch as qi, ci as Wa, cj as Ui, ck as Gi, cl as Yi, cm as Ki, cn as Tt, co as dn, cp as qa, cq as Vi, cr as Qi, cs as Ua, ct as Dt, cu as Ji, cv as Xi, cw as Zi, cx as Zn, cy as er, cz as sr, cA as Ls, cB as nr, cC as ar, cD as cn, cE as hn, cF as tr, cG as lr, cH as Ga, cI as ir, cJ as Ya, cK as rr, cL as Ka, cM as or, cN as dr, cO as cr, cP as hr, cQ as pr, cR as mr, cS as ur, cT as xr, cU as gr } from "./shattered-chunk-gameNightEntry-DTg2JelC.js";
import { r as es, R as Us, V as qn, I as Un, a as cs, W as jr, u as Et, i as $e, b as Ze, p as br, B as fr, L as yr, A as vr, c as kr } from "./shattered-chunk-ItemDetails-GtFHjd-2.js";
import { Sigil as Nr, InscriptionText as wr, WorldJournal as Cr, InscriptionReader as Sr } from "./shattered-chunk-WorldUi-BbYZtsDO.js";
import { e as $r } from "./shattered-chunk-expeditionSummary-CcyA6bUz.js";
import { CoopExpeditionSummary as Ir } from "./shattered-chunk-PartyCommand-BqIQC6M_.js";
import { s as Va } from "./shattered-chunk-graphicsQuality-Bi4RJu7i.js";
import { TestMapPanel as Tr } from "./shattered-chunk-TestMapPanel-D4p5Cm_J.js";
const Rt = (s) => s.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24), Bt = (s) => (Kt(s) >>> 0).toString(16).padStart(8, "0").slice(-4);
function mn(s) {
  return !Yt(s) && !/^(DAILY|WEEKLY)-/.test(s.seed);
}
function un(s) {
  return {
    gen: s.gen,
    rules: s.rules,
    seed: s.seed,
    heroClass: s.heroClass,
    difficulty: s.difficulty,
    maxDepth: Vn.includes(s.maxDepth) ? s.maxDepth : 25,
    challenges: gn(s.challenges ?? []),
    origin: s.origin,
    ascension: s.ascensionLevel ?? 0,
    heroic: !!s.heroic,
    bossRush: !!s.bossRush,
    mystery: !!s.mysteryConsumables
  };
}
function Qa(s) {
  return {
    gen: s.gen,
    rules: s.rules,
    seed: s.seed,
    heroClass: s.heroClass,
    difficulty: s.difficulty === "hard" ? "hard" : "normal",
    maxDepth: Vn.includes(s.maxDepth ?? 25) ? s.maxDepth ?? 25 : 25,
    challenges: gn(s.challenges ?? []),
    origin: s.origin && bs.has(s.origin) ? s.origin : void 0,
    ascension: s.ascension ?? 0,
    heroic: !!s.heroic,
    bossRush: !!s.bossRush,
    mystery: !!s.mystery
  };
}
function bn(s) {
  const a = [s.heroic && "heroic", s.bossRush && "rush", s.mystery && "unlabelled"].filter(Boolean).join(","), l = ["TW2"];
  s.gen !== void 0 && l.push(`g=${s.gen}`, `r=${s.rules ?? 0}`), l.push(`seed=${Rt(s.seed)}`), s.heroClass && l.push(`class=${s.heroClass}`), l.push(`diff=${s.difficulty}`, `depth=${s.maxDepth}`);
  const i = Ms.filter((d) => s.challenges.includes(d.id)).map((d) => d.id);
  i.length && l.push(`omens=${i.join(",")}`), s.origin && l.push(`origin=${s.origin}`), s.ascension && l.push(`asc=${s.ascension}`), a && l.push(`opt=${a}`);
  const t = l.join("|");
  return `${t}|k=${Bt(t)}`;
}
const tn = (s) => s !== void 0 && /^\d{1,6}$/.test(s) ? Number(s) : void 0;
function Ft(s) {
  const a = s.replace(/\s+/g, "");
  if (a.length > 600) return { ok: !1, why: "That is too long to be a run code." };
  const l = /^TW(\d+)\|/i.exec(a);
  if (!l) return { ok: !1, why: "That is not a run code." };
  const i = Number(l[1]);
  if (i > 2) return { ok: !1, why: "This code is from a newer version of the game." };
  if (i === 2) {
    const B = /^(.*)\|k=([0-9a-f]{4})$/.exec(a);
    if (!B || Bt(B[1]) !== B[2]) return { ok: !1, why: "Part of this code is missing or changed. Copy the whole line again." };
  }
  const t = new Map(a.split("|").slice(1).map((B) => [B.slice(0, B.indexOf("=")), B.slice(B.indexOf("=") + 1)])), d = Rt(t.get("seed") ?? "");
  if (!d) return { ok: !1, why: "This code names no seed." };
  if (/^(DAILY|WEEKLY)-/.test(d)) return { ok: !1, why: "That is a daily or weekly seed: start it with its own button." };
  const o = [], c = (B) => (t.get(B) ?? "").split(",").filter(Boolean), p = t.get("class"), m = p && Object.hasOwn(ie, p) ? p : void 0;
  p && !m && o.push("It names a hero this version does not have; choose your own.");
  const h = c(i === 1 ? "mut" : "omens"), x = gn(h);
  x.length < new Set(h).size && o.push("Some of its omens are unknown here or cannot be combined, and were left out.");
  const f = t.get("origin"), I = f && bs.has(f) ? f : void 0;
  f && !I && o.push("It names an origin this version does not have; it was left out.");
  const b = tn(t.get("depth")), u = c("opt"), T = {
    gen: tn(t.get("g")),
    rules: tn(t.get("r")),
    seed: d,
    heroClass: m,
    difficulty: t.get("diff") === "hard" ? "hard" : "normal",
    maxDepth: Vn.includes(b ?? 25) ? b ?? 25 : 25,
    challenges: x,
    origin: I,
    ascension: Math.min(5, tn(t.get("asc")) ?? 0),
    heroic: u.includes("heroic"),
    bossRush: u.includes("rush"),
    mystery: u.includes("unlabelled")
  }, F = jn(T);
  return F && o.unshift(F), { ok: !0, setup: T, notes: o };
}
function Gn(s) {
  return [
    s.heroClass && ie[s.heroClass].name,
    s.bossRush ? "Boss Rush" : s.maxDepth === 25 ? "Full descent" : `${s.maxDepth} floors`,
    `${s.difficulty === "hard" ? "Hard" : "Normal"}${s.ascension ? ` A${s.ascension}` : ""}`,
    s.heroic && "Heroic",
    s.origin && bs.get(s.origin)?.name,
    s.mystery && "Unlabelled",
    ...s.challenges.map((a) => Ms.find((l) => l.id === a)?.name)
  ].filter(Boolean).join(" · ");
}
const Dr = {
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
}, Er = {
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
}, Rr = ({ lobby: s, client: a }) => {
  const l = Le(s.settings), i = l === "coop" ? null : Mn(l, s.settings.comp), t = (d, o) => {
    if (!i) return;
    const c = d === "friendlyFire" ? o === "true" : ["teamCount", "matchTurns", "floors"].includes(d) ? Number(o) : o;
    a.updateSettings({ comp: { ...i, [d]: c } });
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
          children: Object.keys(ns).map((d) => /* @__PURE__ */ e.jsxs("option", { value: d, children: [
            ns[d].icon,
            " ",
            ns[d].name
          ] }, d))
        }
      )
    ] }),
    /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", style: { flexBasis: "100%" }, children: ns[l].blurb }),
    i && ns[l].shows.filter((d) => d !== "teamCount" || i.layout === "teams").map((d) => /* @__PURE__ */ e.jsxs("label", { className: "spd-hint-line", children: [
      Dr[d],
      ":",
      /* @__PURE__ */ e.jsx("select", { className: "spd-btn", style: { marginLeft: 4 }, value: String(i[d]), onChange: (o) => t(d, o.target.value), children: Er[d].map(([o, c]) => /* @__PURE__ */ e.jsx("option", { value: o, children: c }, o)) })
    ] }, d))
  ] });
}, Br = ({
  client: s,
  serverUrl: a,
  onServerUrlChange: l,
  connected: i,
  lobby: t,
  defaultRoomCode: d,
  onConnect: o,
  onClose: c
}) => {
  const [p, m] = k.useState("Adventurer"), [h, x] = k.useState(d || ""), [f, I] = k.useState([]), [b, u] = k.useState("");
  k.useEffect(() => {
    i && s.listRooms().then(I).catch(() => {
    });
  }, [i, s]);
  const T = t?.players.find((y) => y.playerId === s.playerId), F = !!T?.isHost, B = async (y, C) => {
    u("");
    const A = await s.createRoom(
      p,
      { maxDepth: y, isPublic: C, maxPlayers: 4, turnTimerSec: 25, unlocks: Jt() },
      d || void 0
    );
    A.ok || u(A.error || "Failed to create room.");
  }, O = async (y, C = !1) => {
    u("");
    const A = await s.joinRoom(y.trim().toUpperCase(), p, C);
    A.ok || u(A.error || "Could not join room.");
  };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: c, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (y) => y.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(w, { name: "gather", size: 20 }),
        " Online Co-op Multiplayer (1–4 Players)"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: c, children: [
        /* @__PURE__ */ e.jsx(w, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-inspect-box", style: { marginTop: 0, marginBottom: 10 }, children: /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }, children: [
      /* @__PURE__ */ e.jsx("span", { style: { fontSize: "var(--spd-fs-md)", color: i ? "var(--venom-hi)" : "var(--blood-hi)", fontWeight: 700 }, children: i ? "● Connected" : "○ Disconnected" }),
      /* @__PURE__ */ e.jsx(
        "input",
        {
          value: a,
          onChange: (y) => l(y.target.value),
          className: "spd-btn",
          style: { flex: 1, minWidth: 160, textAlign: "left" },
          placeholder: "http://localhost:8001"
        }
      ),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: o, children: "Reconnect" })
    ] }) }),
    b && /* @__PURE__ */ e.jsx("div", { style: { color: "var(--blood-hi)", fontSize: "var(--spd-fs-md)", marginBottom: 8, fontWeight: 700 }, children: b }),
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
                  await navigator.clipboard.writeText(t.roomCode), u(`Room code ${t.roomCode} copied. Share it with your party.`);
                } catch {
                  u(`Share this room code: ${t.roomCode}`);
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
      t.phase === "lobby" && T && !T.spectator && /* @__PURE__ */ e.jsxs("div", { children: [
        /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", style: { marginBottom: 4 }, children: "Choose Your Hero Class:" }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: Object.keys(ie).map((y) => /* @__PURE__ */ e.jsxs(
          "button",
          {
            className: `spd-btn ${T.heroClass === y ? "spd-btn-accent" : ""}`,
            onClick: () => s.selectHero(y),
            children: [
              ie[y].icon,
              " ",
              ie[y].name
            ]
          },
          y
        )) })
      ] }),
      F && t.phase === "lobby" && /* @__PURE__ */ e.jsx(Rr, { lobby: t, client: s }),
      !F && Le(t.settings) !== "coop" && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        ns[Le(t.settings)].icon,
        " ",
        ns[Le(t.settings)].name,
        " — ",
        ns[Le(t.settings)].blurb
      ] }),
      Le(t.settings) === "coop" && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", style: { margin: 0 }, children: [
        "Gold and iron keys are shared. ",
        t.settings.lootMode === "round_robin" ? "Items go to the next living teammate with space; the order advances after a successful pickup." : "The player who collects an item keeps it and can share it with a nearby teammate."
      ] }),
      F && t.phase === "lobby" && Le(t.settings) === "coop" && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }, children: [
        /* @__PURE__ */ e.jsxs("label", { className: "spd-hint-line", children: [
          "Length:",
          /* @__PURE__ */ e.jsxs(
            "select",
            {
              className: "spd-btn",
              style: { marginLeft: 4 },
              value: t.settings.maxDepth,
              onChange: (y) => s.updateSettings({ maxDepth: Number(y.target.value) }),
              children: [
                /* @__PURE__ */ e.jsx("option", { value: 5, children: "5 (Sunken Cisterns)" }),
                /* @__PURE__ */ e.jsx("option", { value: 15, children: "15 (Medium · 3 regions)" }),
                /* @__PURE__ */ e.jsx("option", { value: 25, children: Ln(25) })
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
              onChange: (y) => s.updateSettings({ lootMode: y.target.value }),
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
              onChange: (y) => s.updateSettings({ turnTimerSec: Number(y.target.value) }),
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
              onChange: (y) => s.updateSettings({ hardcore: y.target.checked })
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
              onChange: (y) => s.updateSettings({ bossRush: y.target.checked, maxDepth: 25 })
            }
          ),
          "Boss Rush (5 bosses, draft between)"
        ] })
      ] }),
      /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 4 }, children: t.players.map((y) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
        /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsx("span", { className: "spd-dot", style: { background: y.color, display: "inline-block", width: 9, height: 9, borderRadius: "50%", marginRight: 6 } }),
          /* @__PURE__ */ e.jsx("b", { children: y.name }),
          " ",
          y.isHost ? /* @__PURE__ */ e.jsx(w, { name: "crown", size: 13 }) : null,
          " ",
          y.spectator ? "(Spectator)" : `· ${ie[y.heroClass].icon} ${ie[y.heroClass].name}`,
          !y.spectator && Le(t.settings) !== "coop" && Mn(Le(t.settings), t.settings.comp).layout === "teams" && /* @__PURE__ */ e.jsxs(
            "select",
            {
              className: "spd-btn",
              style: { marginLeft: 6, padding: "1px 4px", fontSize: "var(--spd-fs-sm)", borderColor: y.team !== void 0 ? Vt[y.team] : void 0 },
              value: y.team === void 0 ? "" : String(y.team),
              disabled: t.phase !== "lobby" || !(F || y.playerId === s.playerId),
              "aria-label": `Team for ${y.name}`,
              onChange: (C) => s.setTeam(C.target.value === "" ? null : Number(C.target.value), y.playerId),
              children: [
                /* @__PURE__ */ e.jsx("option", { value: "", children: "Auto team" }),
                Qt.slice(0, Mn(Le(t.settings), t.settings.comp).teamCount).map((C, A) => /* @__PURE__ */ e.jsx("option", { value: A, children: C }, C))
              ]
            }
          )
        ] }),
        /* @__PURE__ */ e.jsxs("span", { style: { fontSize: "var(--spd-fs-sm)", color: y.ready ? "var(--venom-hi)" : "#94a3b8", display: "inline-flex", alignItems: "center", gap: 6 }, children: [
          y.isBot ? "AI Ready" : y.connected ? y.spectator ? "Watching" : y.ready ? "Ready" : "Waiting…" : "Offline",
          F && t.phase === "lobby" && y.isBot && /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn",
              style: { padding: "1px 6px", fontSize: "var(--spd-fs-xs)" },
              onClick: () => s.removeBot(y.playerId),
              children: /* @__PURE__ */ e.jsx(w, { name: "close", size: 14 })
            }
          )
        ] })
      ] }, y.playerId)) }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: [
        T && !T.spectator && t.phase === "lobby" && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => s.setReady(!T.ready), children: T.ready ? "Cancel Ready" : "Ready Up" }),
        F && t.phase === "lobby" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          t.players.filter((y) => !y.spectator).length < t.settings.maxPlayers && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => s.addBot(), children: "Add Bot" }),
          /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn spd-btn-accent",
              onClick: async () => {
                const y = await s.startGame(!1);
                y.ok ? c() : u(y.error || "Could not start.");
              },
              children: Le(t.settings) === "coop" ? "Start Co-op Dungeon" : `${ns[Le(t.settings)].icon} Start ${ns[Le(t.settings)].name}`
            }
          ),
          t.hasSavedCampaign && /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn",
              onClick: async () => {
                const y = await s.startGame(!0);
                y.ok ? c() : u(y.error || "Could not resume.");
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
            value: p,
            onChange: (y) => m(y.target.value),
            maxLength: 18,
            className: "spd-btn",
            style: { flex: 1 }
          }
        )
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !i, onClick: () => B(5, !0), children: "Create Cisterns Co-op (5F)" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !i, onClick: () => B(25, !0), children: "Create Full Campaign (25F)" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", disabled: !i, onClick: () => B(25, !1), children: "Private Room" })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", gap: 6, alignItems: "center" }, children: [
        /* @__PURE__ */ e.jsx(
          "input",
          {
            value: h,
            onChange: (y) => x(y.target.value.toUpperCase()),
            placeholder: "Invite Code (e.g. ABCD)",
            maxLength: 8,
            className: "spd-btn",
            style: { width: 170 }
          }
        ),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !i || !h, onClick: () => O(h, !1), children: "Join Party" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", disabled: !i || !h, onClick: () => O(h, !0), children: "Spectate" })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { children: [
        /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }, children: [
          /* @__PURE__ */ e.jsx("strong", { style: { fontSize: "var(--spd-fs-lg)" }, children: "Public Rooms" }),
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => s.listRooms().then(I), children: "↻ Refresh" })
        ] }),
        f.length === 0 ? /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "No public co-op rooms yet. Create one above!" }) : /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: f.map((y) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
          /* @__PURE__ */ e.jsxs("div", { children: [
            /* @__PURE__ */ e.jsx("strong", { children: y.roomName }),
            " ",
            /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "[",
              y.roomCode,
              "] · ",
              y.playerCount,
              "/",
              y.maxPlayers,
              " · ",
              Ln(y.maxDepth),
              " · ",
              y.phase
            ] })
          ] }),
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", onClick: () => O(y.roomCode, y.phase !== "lobby"), children: y.phase === "lobby" ? "Join" : "Spectate" })
        ] }, y.roomCode)) })
      ] })
    ] })
  ] }) });
}, Fr = ({ allies: s, initialTargetId: a, items: l, onGive: i, me: t, onHand: d, getDisplayName: o, getDisplayColor: c, onClose: p }) => {
  const [m, h] = k.useState(s.find((R) => R.id === a)?.id ?? s[0]?.id ?? ""), [x, f] = k.useState(null), [I, b] = k.useState(1), [u, T] = k.useState(!1), [F, B] = k.useState(""), O = l.filter((R) => R.templateId !== "amulet_of_yendor"), y = O.find((R) => R.id === x), C = s.find((R) => R.id === m), A = y?.category === "weapon" ? C?.equipment.weapon : y?.category === "armor" ? C?.equipment.armor : void 0;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: () => {
    u || p();
  }, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (R) => R.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(w, { name: "trade", size: 20 }),
        " Trade with Nearby Teammates"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: u, onClick: p, children: [
        /* @__PURE__ */ e.jsx(w, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    s.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Move within 2 tiles of a teammate to trade items." }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginBottom: 10 }, children: s.map((R) => /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: `spd-btn ${m === R.id ? "spd-btn-accent" : ""}`,
          disabled: u,
          onClick: () => {
            h(R.id), B("");
          },
          children: [
            /* @__PURE__ */ e.jsx("span", { style: { display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: R.color } }),
            R.playerName,
            " (",
            ie[R.heroClass].icon,
            ")"
          ]
        },
        R.id
      )) }),
      y ? /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "trade-confirmation", children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          "Give ",
          o(y),
          " to ",
          C?.playerName ?? "your teammate",
          "?"
        ] }),
        A && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
          "Their equipped ",
          y.category,
          ": ",
          o(A)
        ] }),
        y.stackable && y.quantity > 1 && /* @__PURE__ */ e.jsxs("label", { children: [
          " Quantity ",
          /* @__PURE__ */ e.jsx(
            "input",
            {
              "aria-label": "Quantity to give",
              type: "number",
              min: 1,
              max: y.quantity,
              value: I,
              disabled: u,
              onChange: (R) => b(Number(R.target.value))
            }
          )
        ] }),
        F && /* @__PURE__ */ e.jsx("p", { role: "alert", className: "spd-hint-line", children: F }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", children: [
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn", disabled: u, onClick: () => {
            f(null), B("");
          }, children: "Cancel" }),
          /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn spd-btn-accent",
              disabled: u || !C || !Number.isSafeInteger(I) || I < 1 || I > y.quantity,
              onClick: async () => {
                T(!0);
                try {
                  const R = await i(m, y.id, I);
                  !R || R.ok ? p() : B(R.error ?? "The item could not be given.");
                } catch {
                  B("Could not reach the party. Check your connection and try again.");
                } finally {
                  T(!1);
                }
              },
              children: u ? "Sending…" : "Confirm gift"
            }
          ),
          d && t && C && y.category !== "armor" && Math.max(Math.abs(C.x - t.x), Math.abs(C.y - t.y)) <= 1 && /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn",
              disabled: u,
              title: "Put it in their quick slot, ready to use. If their slots are full they are asked first.",
              onClick: async () => {
                T(!0);
                const R = await d(C, y.id).catch(() => ({ ok: !1, error: "Could not reach the party. Check your connection and try again." }));
                T(!1), R.ok ? p() : B(R.error ?? "The item could not be given.");
              },
              children: "Straight to hand"
            }
          )
        ] })
      ] }) : O.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "No tradable items in your backpack." }) : /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", children: O.map((R) => /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: "spd-item-card",
          onClick: () => {
            m && (f(R.id), b(R.stackable ? 1 : R.quantity), B(""));
          },
          children: [
            /* @__PURE__ */ e.jsxs("span", { className: "tw-slot", children: [
              /* @__PURE__ */ e.jsx(Re, { item: R, displayColor: c(R), size: 32 }),
              R.quantity > 1 && /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr spd-badge-qty", children: [
                "×",
                R.quantity
              ] })
            ] }),
            /* @__PURE__ */ e.jsx("strong", { children: o(R) }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", style: { fontSize: "var(--spd-fs-xs)" }, children: [
              "Give → ",
              s.find((X) => X.id === m)?.playerName
            ] })
          ]
        },
        R.id
      )) })
    ] })
  ] }) });
}, Pt = 400;
function At(s) {
  const { title: a, icon: l, intro: i, testId: t, options: d, verb: o, also: c, none: p, onChoose: m, onLater: h } = s, [x, f] = k.useState(null), I = k.useRef(performance.now()), b = k.useRef(!1), u = k.useRef(null), T = d.map((C) => C.id).join();
  k.useEffect(() => {
    I.current = performance.now(), b.current = !1, f(null), u.current?.focus({ preventScroll: !0 });
  }, [T]);
  const F = (C) => () => {
    const A = performance.now();
    if (!b.current && A - I.current < Pt) {
      I.current = A;
      return;
    }
    b.current = !0, C();
  }, B = p ? [...d, { id: "", name: p, icon: null, lines: [] }] : d, O = B.find((C) => C.id === x), y = !!(O?.id && c && !c.answered);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-boon-draft tw-lasting", "data-testid": t, role: "dialog", "aria-modal": "true", "aria-label": a, children: [
    /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsxs("h3", { children: [
      /* @__PURE__ */ e.jsx(w, { name: l, size: 18 }),
      " ",
      a
    ] }) }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line tw-lasting-intro", children: i }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-lasting-list", "data-count": d.length, role: "radiogroup", "aria-label": a, children: B.map((C) => /* @__PURE__ */ e.jsxs(
      "button",
      {
        type: "button",
        role: "radio",
        "aria-checked": x === C.id,
        "data-choice": C.id || "none",
        className: `spd-boon-tile tw-lasting-card ${C.id ? "" : "tw-lasting-none"} ${x === C.id ? "is-picked" : ""}`,
        onClick: F(() => f(C.id)),
        children: [
          C.icon && /* @__PURE__ */ e.jsx("span", { className: "tw-lasting-icon", "aria-hidden": "true", children: C.icon }),
          /* @__PURE__ */ e.jsxs("span", { className: "tw-lasting-text", children: [
            /* @__PURE__ */ e.jsx("strong", { children: C.name }),
            C.lines.map((A, R) => /* @__PURE__ */ e.jsx("span", { className: "tw-lasting-line", children: A }, R))
          ] }),
          C.id && /* @__PURE__ */ e.jsx("span", { className: "tw-lasting-mark", "aria-hidden": "true", children: x === C.id ? "✓" : "" })
        ]
      },
      C.id || "none"
    )) }),
    c && /* @__PURE__ */ e.jsx("div", { className: "tw-lasting-also", children: c.ask }),
    /* @__PURE__ */ e.jsxs("div", { className: "tw-lasting-foot", children: [
      /* @__PURE__ */ e.jsx("button", { ref: u, type: "button", className: "spd-btn", "data-autofocus": !0, "data-choice-later": !0, onClick: F(h), children: "Decide later" }),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          type: "button",
          className: "spd-btn spd-btn-accent",
          "data-choice-confirm": !0,
          "aria-disabled": !O || y,
          onClick: F(() => {
            O && !y && m(O.id);
          }),
          children: O ? y ? c.needs : O.id ? o(O.name) : O.name : "Choose one first"
        }
      )
    ] })
  ] }) });
}
const Pr = ({ engine: s, meeting: a, onAnswer: l, onClose: i }) => {
  const t = Xt(a.id), [d, o] = k.useState(null);
  if (!t) return null;
  const c = s.state.hero, p = s.getFloor().depth;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: i, "data-testid": "meeting", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end", role: "dialog", "aria-modal": "true", "aria-labelledby": "spd-meeting-title", onClick: (m) => m.stopPropagation(), style: { maxWidth: 460 }, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", style: { width: "100%" }, children: [
      /* @__PURE__ */ e.jsxs("h3", { id: "spd-meeting-title", style: { margin: 0 }, children: [
        t.icon,
        " ",
        t.name
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", autoFocus: !0, onClick: i, children: [
        /* @__PURE__ */ e.jsx(w, { name: "close", size: 14 }),
        " Leave"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { style: { margin: 0, fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: a.false && t.falseText ? t.falseText : t.text }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-meeting-options", role: "group", "aria-label": "Your answers", children: t.options.map((m) => {
      const h = Zt(a.id, m.id, c, c.gold, p), x = d === m.id;
      return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box spd-meeting-option", "data-open": x || void 0, children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "aria-expanded": x, "data-testid": `meeting-${m.id}`, onClick: () => o(x ? null : m.id), children: m.label }),
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--blood-hi)" }, children: "Costs:" }),
          " ",
          el(m, a.id, p, c)
        ] }),
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--venom-hi)" }, children: "Gives:" }),
          " ",
          sl(m, a.id, p, c)
        ] }),
        m.risk && /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("strong", { children: "Unsure:" }),
          " ",
          m.risk
        ] }),
        m.later && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "This will be remembered." }),
        x && /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !!h, "data-testid": `meeting-do-${m.id}`, onClick: () => l(m.id), children: h ?? "Do it. There is no taking it back" })
      ] }, m.id);
    }) })
  ] }) });
};
async function fn(s) {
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
function Os(s) {
  return s.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24);
}
const Ar = ({ found: s, heroClass: a }) => /* @__PURE__ */ e.jsxs("section", { "aria-label": "Relic exhibit", "data-testid": "relic-exhibit", className: "spd-exhibit", children: [
  /* @__PURE__ */ e.jsx("strong", { children: "Relic exhibit" }),
  /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", children: nl.map((l) => {
    const i = s.includes(l.id);
    return /* @__PURE__ */ e.jsxs("figure", { className: `spd-exhibit-card${i ? "" : " is-missing"}`, children: [
      i && /* @__PURE__ */ e.jsx(Re, { item: al(l.id, `exhibit_${l.id}`), displayColor: l.color, size: 56 }),
      /* @__PURE__ */ e.jsxs("figcaption", { children: [
        /* @__PURE__ */ e.jsx("strong", { children: i ? l.name : "Empty case" }),
        /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: i ? `${l.place}, ${Ds[l.region].name}` : `Something is missing from ${Ds[l.region].name}.` }),
        i && /* @__PURE__ */ e.jsx("span", { children: l.use }),
        i && fa(l.id, a) && /* @__PURE__ */ e.jsxs("em", { className: "spd-hint-line", children: [
          ie[a].name,
          ": ",
          fa(l.id, a)
        ] })
      ] })
    ] }, l.id);
  }) })
] });
function _t(s, a) {
  return zs(s, a);
}
function _r(s, a) {
  const l = s.toLowerCase(), i = a.toLowerCase(), t = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set();
  return (/fire|ember|burning|cinder|brimstone|flame|blaze/.test(l) || /fire|flame|ember/.test(i)) && (t.add("Fire"), d.add("Frost"), d.add("Water")), (/frost|ice|chill/.test(l) || /frost|ice|frozen/.test(i)) && (t.add("Frost"), d.add("Fire")), (/skeleton|wraith|ghoul|necromancer|zombie|shade|spectral/.test(l) || /undead|bone|spectral/.test(i)) && (t.add("Poison"), t.add("Bleed"), d.add("Fire"), d.add("Arcane")), (/slime|ooze|bog|toxic|spider|scorpion|scorpio/.test(l) || /venom|toxic|acid/.test(i)) && (t.add("Poison"), d.add("Fire")), (/clockwork|golem|automaton|construct|repairer/.test(l) || /metal|stone|clockwork|armor/.test(i)) && (t.add("Bleed"), t.add("Poison"), d.add("Lightning")), (/crab|bog|marsh|water/.test(l) || /wet|water|swamp/.test(i)) && d.add("Lightning"), t.size === 0 && t.add("None"), d.size === 0 && d.add("Physical"), { resistances: [...t], weaknesses: [...d] };
}
const Or = (s, a) => a ? 3 : 0;
function Lr(s, a = [], l = Or) {
  const i = /* @__PURE__ */ new Set([...s, ...a]), t = new Set(a);
  return Object.keys(js).map((d) => {
    const o = js[d], c = _r(d, o.description);
    return {
      kind: d,
      name: o.name,
      hp: o.maxHp,
      minDmg: o.minDmg,
      maxDmg: o.maxDmg,
      dr: o.dr,
      exp: o.exp,
      isBoss: o.isBoss,
      isElite: o.isElite,
      description: o.description,
      move: rl(d),
      temper: ya[d] && il[ya[d]],
      resistances: c.resistances,
      weaknesses: c.weaknesses,
      discovered: i.has(d),
      metThisRun: t.has(d),
      known: l(d, i.has(d))
    };
  });
}
function Ot(s, a) {
  const l = Lr(a.discovered, a.thisRun, a.knowledge), i = s.trim().toLowerCase();
  return l.filter((t) => {
    if (a.onlyDiscovered && !t.discovered) return !1;
    if (!i) return !0;
    if (!t.discovered) return !1;
    const d = [
      t.name,
      t.kind,
      t.description,
      // a search finds nothing the page would not show
      ...t.known >= 3 ? [t.move?.name ?? "", t.move?.text ?? "", t.move?.counter ?? "", ...t.resistances, ...t.weaknesses] : []
    ].join(" ").toLowerCase();
    return i.split(/\s+/).every((o) => d.includes(o));
  });
}
function Mr(s, a, l) {
  const i = s.trim() ? tl(s) : ll, t = Ot(s, { discovered: a, onlyDiscovered: !0, knowledge: l });
  return { rules: i, monsters: t };
}
const zr = ({ save: s }) => {
  const a = new Set(s.trophies ?? []), l = s.memorials ?? [];
  return /* @__PURE__ */ e.jsxs("section", { "aria-label": "Trophies and plaques", "data-testid": "hearth-honours", className: "spd-exhibit", style: { marginTop: 10 }, children: [
    /* @__PURE__ */ e.jsxs("strong", { children: [
      "Trophies (",
      a.size,
      "/",
      va.length,
      ")"
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }, children: va.map((i) => {
      const t = a.has(i.id);
      return /* @__PURE__ */ e.jsxs("figure", { className: `spd-exhibit-card${t ? "" : " is-missing"}`, "data-trophy": i.id, children: [
        /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", style: { fontSize: 26 }, children: t ? i.icon : "▫️" }),
        /* @__PURE__ */ e.jsxs("figcaption", { children: [
          /* @__PURE__ */ e.jsx("strong", { children: t ? i.name : i.pedestal }),
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: t ? i.lore : "Empty." })
        ] })
      ] }, i.id);
    }) }),
    /* @__PURE__ */ e.jsx("strong", { children: "Weapon feats" }),
    /* @__PURE__ */ e.jsx("ul", { style: { listStyle: "none", margin: 0, padding: 0 }, children: Object.values(ol).map((i) => {
      const t = Math.min(i.target, s.weaponMastery?.[i.family] ?? 0);
      return /* @__PURE__ */ e.jsxs("li", { style: { marginTop: 4 }, children: [
        /* @__PURE__ */ e.jsxs("span", { style: { fontWeight: 700, color: t >= i.target ? "var(--venom-hi)" : void 0 }, children: [
          t >= i.target ? "✓ " : "",
          i.name
        ] }),
        " ",
        t,
        "/",
        i.target,
        /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", style: { display: "block" }, children: t >= i.target ? i.lore : i.goalText })
      ] }, i.id);
    }) }),
    /* @__PURE__ */ e.jsx("strong", { children: "Winning runs" }),
    l.length === 0 ? /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Win an expedition and its plaque hangs here." }) : /* @__PURE__ */ e.jsx("ol", { style: { margin: 0, paddingLeft: 20 }, children: l.map((i) => /* @__PURE__ */ e.jsxs("li", { style: { marginTop: 4 }, children: [
      /* @__PURE__ */ e.jsx("strong", { children: i.heroName }),
      i.heroName !== ie[i.heroClass]?.name && `, ${ie[i.heroClass]?.name ?? ""}`,
      " · level ",
      i.level,
      " · ",
      i.score,
      " points · ",
      i.turns,
      " turns",
      /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", style: { display: "block" }, children: [
        [i.weaponName, i.armorName, ...i.relics.map((t) => Hs.get(t)?.name)].filter(Boolean).join(", "),
        " (",
        i.date,
        ")"
      ] })
    ] }, i.id)) })
  ] });
};
function Hr(s) {
  const a = s.code ? Ft(s.code) : null;
  return a?.ok ? a.setup : { seed: s.seed, heroClass: s.heroClass, difficulty: s.difficulty, maxDepth: s.maxDepth, challenges: gn(s.challenges), ascension: 0, heroic: !1, bossRush: !1, mystery: !1 };
}
function Wr({ engine: s, onPlay: a }) {
  const [l, i] = k.useState(dl), [t, d] = k.useState(""), o = s.state.config, c = l.find((p) => p.seed === o.seed && p.heroClass === o.heroClass);
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "seed-bookmarks", children: [
    /* @__PURE__ */ e.jsx("strong", { children: "Saved seeds" }),
    /* @__PURE__ */ e.jsxs(
      "form",
      {
        className: "spd-bookmark-form",
        onSubmit: (p) => {
          p.preventDefault(), i(cl({ seed: o.seed, heroClass: o.heroClass, note: t, savedAt: (/* @__PURE__ */ new Date()).toISOString(), difficulty: o.difficulty, maxDepth: o.maxDepth, challenges: o.challenges ?? [], code: mn(o) ? bn(un(o)) : void 0 })), d("");
        },
        children: [
          /* @__PURE__ */ e.jsx(
            "input",
            {
              type: "text",
              value: t,
              maxLength: 120,
              onChange: (p) => d(p.target.value),
              placeholder: c?.note || "Why is this one worth coming back to?",
              "aria-label": "Note for this run's seed"
            }
          ),
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn", type: "submit", children: c ? "Update note" : "Save this run's seed" })
        ]
      }
    ),
    l.map((p) => /* @__PURE__ */ e.jsxs("div", { className: "spd-bookmark", children: [
      /* @__PURE__ */ e.jsxs("div", { children: [
        /* @__PURE__ */ e.jsx("strong", { children: p.note || p.seed }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          ie[p.heroClass]?.name ?? p.heroClass,
          " · ",
          Ln(p.maxDepth),
          p.difficulty === "hard" ? " · Hard" : "",
          p.challenges.length ? ` · ${p.challenges.length} ${p.challenges.length === 1 ? "omen" : "omens"}` : "",
          p.note ? ` · ${p.seed}` : ""
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", children: [
        a && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => a(Hr(p)), children: "Play" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "aria-label": `Remove ${p.note || p.seed}`, onClick: () => i(hl(p.seed, p.heroClass)), children: "Remove" })
      ] })
    ] }, `${p.seed}|${p.heroClass}`))
  ] });
}
const qr = (s) => s ? s.slice(0, 10) : "";
function Ur(s) {
  return [
    ["Gear", s.finalGear?.join(", ")],
    ["Finds", (s.rareFinds ?? s.notable)?.join(", ")],
    ["Bosses", s.bosses?.map(gl).join(", ")],
    ["Origin", s.origin ? bs.get(s.origin)?.name : void 0],
    ["Boon", s.boon ? jl(s.boon)?.name ?? s.boon : void 0],
    ["Omens", [...(s.challenges ?? []).map(ct), s.heroic ? "Heroic" : "", s.ascension ? `Ascension ${s.ascension}` : ""].filter(Boolean).join(", ")],
    ["Party", s.party?.join(", ")],
    ["Gold", s.goldFound !== void 0 ? `${s.goldFound} found, ${s.goldSpent ?? 0} spent` : void 0],
    ["Damage", s.damageDealt !== void 0 ? `${s.damageDealt} dealt, ${s.damageTaken ?? 0} taken` : void 0],
    ["Mind", s.sanityLow !== void 0 ? `lowest ${s.sanityLow}${s.darkTurns ? `, ${s.darkTurns} turns in the dark` : ""}` : void 0],
    ["At the end", s.conditions?.join(". ")],
    ["Seed", s.seed],
    ["Version", s.party ? void 0 : jn(s) ?? void 0]
  ].filter((l) => !!l[1]);
}
const Gr = ({ engine: s, history: a, onReplaySeed: l }) => {
  const [i, t] = k.useState({ outcome: "all", sortBy: "date", kind: "all", query: "" }), [d, o] = k.useState([]), [c, p] = k.useState(null), m = pl(a, i), h = ml(a), x = [...new Set(a.map(Dn))], f = d.map((u) => a.find((T) => T.id === u)), I = f[0] && f[1] ? ul(f[0], f[1], xl()) : null, b = (u) => u >= 0 ? `+${u}` : `${u}`;
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-archive", "data-testid": "archive", children: [
    h.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-bests", "aria-label": "Personal records", children: h.map((u) => /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
      /* @__PURE__ */ e.jsx("span", { children: u.label }),
      /* @__PURE__ */ e.jsx("strong", { children: u.value }),
      /* @__PURE__ */ e.jsx("small", { className: "spd-hint-line", children: u.run.name ?? ie[u.run.heroClass]?.name ?? "" })
    ] }, u.label)) }),
    h.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Records count ordinary, daily and weekly runs. Challenge, seeded and party runs are listed below on their own." }),
    /* @__PURE__ */ e.jsx(Wr, { engine: s, onPlay: l }),
    a.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-archive-bar", children: [
      /* @__PURE__ */ e.jsxs("select", { "aria-label": "Show runs by outcome", value: i.outcome, onChange: (u) => t({ ...i, outcome: u.target.value }), children: [
        /* @__PURE__ */ e.jsx("option", { value: "all", children: "Every outcome" }),
        /* @__PURE__ */ e.jsx("option", { value: "victory", children: "Ended well" }),
        /* @__PURE__ */ e.jsx("option", { value: "dead", children: "Deaths" })
      ] }),
      x.length > 1 && /* @__PURE__ */ e.jsxs("select", { "aria-label": "Show runs by kind", value: i.kind, onChange: (u) => t({ ...i, kind: u.target.value }), children: [
        /* @__PURE__ */ e.jsx("option", { value: "all", children: "Every kind" }),
        x.map((u) => /* @__PURE__ */ e.jsx("option", { value: u, children: ka[u] }, u))
      ] }),
      /* @__PURE__ */ e.jsxs("select", { "aria-label": "Sort runs by", value: i.sortBy, onChange: (u) => t({ ...i, sortBy: u.target.value }), children: [
        /* @__PURE__ */ e.jsx("option", { value: "date", children: "Newest" }),
        /* @__PURE__ */ e.jsx("option", { value: "score", children: "Score" }),
        /* @__PURE__ */ e.jsx("option", { value: "depth", children: "Depth" }),
        /* @__PURE__ */ e.jsx("option", { value: "kills", children: "Kills" }),
        /* @__PURE__ */ e.jsx("option", { value: "turns", children: "Turns" })
      ] }),
      /* @__PURE__ */ e.jsx("input", { type: "search", "aria-label": "Search past runs", placeholder: "Name, foe, gear, seed…", value: i.query, onChange: (u) => t({ ...i, query: u.target.value }) })
    ] }),
    I && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "run-comparison-box", children: [
      /* @__PURE__ */ e.jsxs("strong", { children: [
        I.runA.name ?? "First",
        " beside ",
        I.runB.name ?? "second"
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Score ",
        b(I.scoreDelta),
        " · Depth ",
        b(I.depthDelta),
        " · Kills ",
        b(I.killsDelta),
        " · Turns ",
        b(I.turnsDelta)
      ] }),
      (I.onlyAGear.length > 0 || I.onlyBGear.length > 0) && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Gear: ",
        I.onlyAGear.join(", ") || "—",
        " against ",
        I.onlyBGear.join(", ") || "—"
      ] }),
      I.pacingRows.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Reached on turn: ",
        I.pacingRows.slice(0, 5).map((u) => `Floor ${u.depth}: ${u.turnA ?? "—"} and ${u.turnB ?? "—"}`).join(" · ")
      ] })
    ] }),
    m.length === 0 && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: a.length ? "No run matches." : "Nobody has gone down yet. Finished runs are written here." }),
    m.map((u) => /* @__PURE__ */ e.jsxs("details", { className: "spd-inspect-box spd-run", style: { marginTop: 0 }, children: [
      /* @__PURE__ */ e.jsxs("summary", { children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          u.name ?? ie[u.heroClass]?.name ?? "A delver",
          Dn(u) !== "random" && /* @__PURE__ */ e.jsx("span", { className: "spd-run-tag", children: ka[Dn(u)] })
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          dt(u),
          " · Level ",
          u.level
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          u.outcome === "victory" ? `${u.ending ? Ys(u.ending, u.maxDepth ?? 25).title : "Victory"}, Floor ${u.depth}${u.endless ? " of the Endless Depths" : ""}` : u.cause || `Fell on Floor ${u.depth}`,
          " · ",
          u.score.toLocaleString("en-US"),
          " points",
          u.turns ? ` · ${u.turns.toLocaleString("en-US")} turns` : "",
          " · ",
          u.kills,
          " kills",
          u.date ? ` · ${qr(u.date)}` : ""
        ] })
      ] }),
      /* @__PURE__ */ e.jsx("dl", { children: Ur(u).map(([T, F]) => /* @__PURE__ */ e.jsxs(Ee.Fragment, { children: [
        /* @__PURE__ */ e.jsx("dt", { children: T }),
        /* @__PURE__ */ e.jsx("dd", { children: F })
      ] }, T)) }),
      u.routes && u.routes.length > 0 && /* @__PURE__ */ e.jsxs("details", { className: "spd-run-route", children: [
        /* @__PURE__ */ e.jsx("summary", { children: "Route by floor" }),
        /* @__PURE__ */ e.jsx("ol", { children: u.routes.map((T) => /* @__PURE__ */ e.jsxs("li", { children: [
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
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => void fn(u.party || /^(DAILY|WEEKLY)-/.test(u.seed) ? u.seed : bn(Qa(u))).then((T) => p(T ? u.id : null)), children: c === u.id ? "✓ Copied" : u.party || /^(DAILY|WEEKLY)-/.test(u.seed) ? "Copy seed" : "Copy run code" }),
        l && !u.party && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", title: "The same seed, omens, origin and length again. A chosen seed earns no embers or Ascension.", onClick: () => l(Qa(u)), children: "Replay seed" }),
        /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${d.includes(u.id) ? "spd-btn-accent" : ""}`, "aria-pressed": d.includes(u.id), onClick: () => o((T) => T.includes(u.id) ? T.filter((F) => F !== u.id) : [...T.slice(-1), u.id]), children: d.includes(u.id) ? "✓ Comparing" : "Compare" })
      ] })
    ] }, u.id))
  ] });
}, Yr = ["gnoll brute", "poison", "the dark", "Vaelor"];
function Kr(s, a) {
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
const Vr = ({ engine: s, onConclude: a, onRefresh: l }) => {
  const i = bl(s.state), t = (o, c) => {
    s.debugLean(o), c === "climb" ? (s.beginAmuletAscent(), s.debugConcludeClimb()) : c !== "offer" && s.claimAmuletVictory(c), a();
  }, d = { display: "flex", flexWrap: "wrap", gap: 6, margin: "6px 0" };
  return /* @__PURE__ */ e.jsxs("details", { className: "spd-inspect-box", style: { marginTop: 0, marginBottom: 10 }, "data-testid": "conclusion-lab", children: [
    /* @__PURE__ */ e.jsx("summary", { children: /* @__PURE__ */ e.jsx("strong", { children: "Endings and deaths" }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
      "Flame ",
      i.flame.toFixed(1),
      " · dark ",
      i.dark.toFixed(1),
      " · rest ",
      i.rest.toFixed(1),
      " · leaning: ",
      fl(s.state) ?? "none"
    ] }),
    /* @__PURE__ */ e.jsxs("div", { style: d, children: [
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => t("flame", "return"), children: xs.rekindled.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => t("dark", "return"), children: xs.long_dark.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => t("rest", "return"), children: xs.last_verse.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => t("balance", "return"), children: xs.tenth_watch.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => t("none", "climb"), children: xs.homecoming.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => t("none", "leave"), children: xs.daylight.title })
    ] }),
    /* @__PURE__ */ e.jsx("div", { style: d, children: ["flame", "dark", "rest", "balance", "none"].map((o) => /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => t(o, "offer"), children: [
      "Crown, ",
      o
    ] }, o)) }),
    /* @__PURE__ */ e.jsx("div", { style: d, children: Yr.map((o) => /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => {
      s.debugDie(o), a();
    }, children: [
      "Die: ",
      o
    ] }, o)) }),
    /* @__PURE__ */ e.jsxs("div", { style: d, children: [
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => {
        for (let o = 0; o < 6; o++) yl(Kr(o, 3 + o * 2));
        l();
      }, children: "Add six past runs" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => {
        s.debugTrace({ id: `dev-${Date.now()}`, name: "Berit Pike", heroClass: "huntress", depth: 1, slainBy: "gnoll brute" }), l();
      }, children: "Trace on this floor" }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => {
        vl((o) => {
          o.met = [];
        }), l();
      }, children: [
        "Forget traces met (",
        Qn().met.length,
        ")"
      ] }),
      /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
        kl().length,
        " runs in the archive"
      ] })
    ] })
  ] });
}, Qr = ["sewers", "prison", "caves", "metropolis", "halls"], Ja = (s) => Ds[s].name, An = (s) => s.length < 2 ? s.join("") : `${s.slice(0, -1).join(", ")} and ${s[s.length - 1]}`;
function Jr(s) {
  const a = Jn.get(s);
  return a ? [...a.sold] : Object.entries(wl()).filter(([, l]) => l.has(s)).map(([l]) => l);
}
const Xr = {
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
}, Zr = {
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
function eo(s) {
  const a = Ke[s], l = [], i = Jn.get(s), t = Nl.get(s), d = zn.get(s);
  i ? i.regions.length && l.push(`${An(i.regions.map(Ja))}: floors, chests, and what foes carry.`) : t ? l.push("boss" in t.source ? "A guardian’s trophy, once a run." : "A hidden reliquary, once a run.") : d ? l.push(`${Ja(d.region)}: ${d.place}.`) : ht.includes(s) ? l.push("Elites, and drawn out of a piece by an arcanist.") : l.push(Xr[s] ?? Zr[a.category] ?? "Somewhere below.");
  const o = Jr(s);
  o.length && l.push(`${i && !i.regions.length ? "Only sold" : "Sold"} by the ${An(o.map((c) => pt[c].name.replace(/^The /, "")))}.`);
  for (const c of mt.filter((p) => p.resultTemplateId === s)) l.push(`Alchemy pot: ${An(c.ingredients.map((p) => Ke[p]?.name ?? p))}.`);
  return i && (i.category === "weapon" || i.category === "armor") && i.regions.length && l.push("An armorer can recast a plain piece of its tier in this pattern."), l;
}
function so() {
  return Object.values(Ke).map((s) => ({
    id: s.templateId,
    name: s.name,
    category: s.category,
    tier: s.tier,
    color: s.color,
    text: s.description,
    where: eo(s.templateId),
    regions: Jn.get(s.templateId)?.regions ?? (zn.has(s.templateId) ? [zn.get(s.templateId).region] : Qr)
  }));
}
const no = {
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
}, ao = [
  { asks: "gloam_mark", until: "dark_reading", text: "Whoever left the gloam marks wrote more than marks. How did they read it?" },
  { asks: "walked_dark", until: "hollow_met", text: "With the torch out, it felt as though something else had stopped to listen." },
  { asks: "hollow_met", until: "veiled_shrine", text: "The tall one looked at an empty corner before it looked at you. What stands there?" },
  { asks: "singing_stone", until: "choir_circle", text: "The stone knows half a tune. Somebody sat somewhere and sang the rest." },
  { asks: "veiled_door", until: "veiled_peddler", text: "Someone had swept the floor behind the door that was not there." },
  { asks: "secret_chamber", until: "lair_terror", text: "Some of the walls that breathe have claw marks on this side." },
  { asks: "vigil_lamp", until: "avenues_lit", text: "The vigil lamps were on somebody's round. Who is still waiting for them?" }
], to = ({ profile: s }) => {
  const a = wa.filter((l) => s.endings[l]);
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-archive", "data-testid": "journal-endings", children: [
    a.map((l) => {
      const i = xs[l], t = s.endings[l];
      return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, borderColor: i.color }, children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: i.icon }),
          " ",
          i.title
        ] }),
        /* @__PURE__ */ e.jsx("p", { style: { margin: "4px 0" }, children: i.memory }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          "First by ",
          t.name ? `${t.name}, ` : "",
          ie[t.heroClass]?.name ?? "a delver",
          t.first ? `, ${t.first}` : "",
          t.times > 1 ? ` · ${t.times} times since the first telling` : ""
        ] })
      ] }, l);
    }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: a.length === 0 ? "No descent has come to its end yet." : a.length < wa.length ? "It could have gone another way. What you do on the way down is most of it." : "You have seen it end every way it can." })
  ] });
}, lo = ({ profile: s, now: a }) => {
  const [l, i] = k.useState(""), t = l.trim().toLowerCase(), d = (...x) => !t || x.join(" ").toLowerCase().includes(t), o = /* @__PURE__ */ new Set([...s.craft, ...Object.keys(a?.deeds ?? {})]), c = Object.entries(no).filter(([x, f]) => o.has(x) && d(f.name, f.text)), p = [.../* @__PURE__ */ new Set([...s.gear, ...a?.gear ?? []])].map((x) => ut.get(x) ?? Cl.get(x)).filter((x) => !!x).filter((x) => d(x.name, x.text)), m = ao.filter((x) => o.has(x.asks) && !o.has(x.until) && d(x.text)), h = o.size > 0 || s.gear.length > 0 || !!a?.gear.length;
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-archive", "data-testid": "journal-fieldcraft", children: [
    /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Written down once you have seen it for yourself." }),
    h && /* @__PURE__ */ e.jsx("div", { className: "spd-archive-bar", children: /* @__PURE__ */ e.jsx("input", { type: "search", "aria-label": "Search fieldcraft", placeholder: "Search…", value: l, onChange: (x) => i(x.target.value) }) }),
    c.length > 0 && /* @__PURE__ */ e.jsx("strong", { children: "The dungeon" }),
    c.map(([x, f]) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
      /* @__PURE__ */ e.jsx("strong", { children: f.name }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: f.text })
    ] }, x)),
    m.length > 0 && /* @__PURE__ */ e.jsx("strong", { children: "Unresolved" }),
    m.map((x) => /* @__PURE__ */ e.jsx("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: x.text }) }, x.asks)),
    p.length > 0 && /* @__PURE__ */ e.jsx("strong", { children: "Gear, at work" }),
    p.map((x) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
      /* @__PURE__ */ e.jsx("strong", { children: x.name }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        x.text,
        x.drawback ? ` ${x.drawback}` : ""
      ] })
    ] }, x.id)),
    !c.length && !p.length && !m.length && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: h && t ? "Nothing matches." : "Nothing yet." })
  ] });
}, _n = {
  weapon: "Weapons",
  armor: "Armor",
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
}, io = ({ found: s }) => {
  const [a, l] = k.useState(""), [i, t] = k.useState("all"), d = k.useMemo(so, []), o = new Set(s), c = a.trim().toLowerCase(), p = d.filter((h) => (i === "all" || h.category === i) && (!c || `${h.name} ${h.where.join(" ")} ${o.has(h.id) ? `${h.text} ${Na.get(h.id)?.name ?? ""}` : ""}`.toLowerCase().includes(c))), m = Object.keys(_n).filter((h) => d.some((x) => x.category === h));
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-archive", "data-testid": "journal-compendium", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
      d.filter((h) => o.has(h.id)).length,
      " of ",
      d.length,
      " held. What an item does is written in once you have had one; where to look is not a secret."
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-archive-bar", children: [
      /* @__PURE__ */ e.jsx("input", { type: "search", "aria-label": "Search items", placeholder: "Name, place, merchant…", value: a, onChange: (h) => l(h.target.value) }),
      /* @__PURE__ */ e.jsxs("select", { "aria-label": "Kind of item", value: i, onChange: (h) => t(h.target.value), children: [
        /* @__PURE__ */ e.jsx("option", { value: "all", children: "Everything" }),
        m.map((h) => /* @__PURE__ */ e.jsx("option", { value: h, children: _n[h] }, h))
      ] })
    ] }),
    p.map((h) => {
      const x = o.has(h.id), f = Na.get(h.id);
      return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, borderColor: x ? h.color : void 0 }, children: [
        /* @__PURE__ */ e.jsx("strong", { children: h.name }),
        " ",
        /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          _n[h.category],
          h.tier ? `, tier ${h.tier}` : "",
          x ? "" : ", not yet held"
        ] }),
        x && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: h.text }),
        x && f && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { children: f.name }),
          ": ",
          f.text,
          f.drawback ? ` ${f.drawback}` : ""
        ] }),
        h.where.map((I) => /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: /* @__PURE__ */ e.jsx("i", { children: I }) }, I))
      ] }, h.id);
    }),
    !p.length && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Nothing matches." })
  ] });
}, Xa = (s) => `${s} ${s === 1 ? "item" : "items"}`, ro = ({ items: s, hidden: a, salvage: l, mats: i, sell: t, resale: d, allShown: o, nameOf: c, onToggleShown: p, onSalvage: m, onSell: h, onMark: x, onDone: f }) => {
  const I = s.map((V) => V.id).join(), [b, u] = k.useState(null), T = b?.picks === I ? b.how : null, F = T === "sell" ? t : T === "salvage" ? l : null, B = (V, z) => (V === "sell" ? h : m)(z.ids), O = (V, z) => z.doubts.length ? u({ how: V, picks: I }) : B(V, z), y = s.length === 0, C = !y && s.every((V) => V.locked), A = s.filter((V) => !V.locked), R = A.length > 0 && A.every((V) => V.junk), X = t ? Math.min(t.kept, l.kept) : l.kept;
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-picks has-ask", role: "region", "aria-label": "Picked items", "data-testid": "picks-bar", children: [
    F && T && /* @__PURE__ */ e.jsxs("div", { className: "tw-ask-pop", role: "group", "aria-label": `${T === "sell" ? "Sell" : "Salvage"} these?`, "data-testid": "picks-ask", children: [
      /* @__PURE__ */ e.jsxs("b", { children: [
        T === "sell" ? "Sell" : "Salvage",
        " ",
        Xa(F.ids.length),
        "?"
      ] }),
      /* @__PURE__ */ e.jsxs("ul", { className: "spd-picks-doubts", children: [
        F.doubts.slice(0, 5).map(({ item: V, why: z }) => /* @__PURE__ */ e.jsxs("li", { children: [
          /* @__PURE__ */ e.jsx("b", { children: c(V) }),
          ": ",
          z
        ] }, V.id)),
        F.doubts.length > 5 && /* @__PURE__ */ e.jsxs("li", { children: [
          "and ",
          F.doubts.length - 5,
          " more like these"
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "tw-ask-acts", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => u(null), children: "Keep them" }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-ghost-danger", onClick: () => B(T, F), children: [
          T === "sell" ? "Sell" : "Salvage",
          " (+",
          F.gold,
          "g)"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-picks-line", children: [
      /* @__PURE__ */ e.jsx("span", { role: "status", children: y ? "Tap items to pick them." : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsxs("b", { children: [
          s.length,
          " picked"
        ] }),
        a > 0 ? `, ${a} not shown` : "",
        l.slots > 0 ? ` · frees ${l.slots} slot${l.slots === 1 ? "" : "s"}` : ""
      ] }) }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: p, children: o ? "Pick none" : "Pick all" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: f, "data-testid": "picks-done", children: "Done" })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-picks-acts", children: [
      t && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", disabled: !t.ids.length, onClick: () => O("sell", t), children: [
        /* @__PURE__ */ e.jsx(w, { name: "gold", size: 14 }),
        " Sell",
        t.ids.length ? ` ${t.ids.length} (+${t.gold}g)` : ""
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${t ? "" : "spd-btn-accent"}`, disabled: !l.ids.length, onClick: () => O("salvage", l), "data-testid": "picks-salvage", children: [
        /* @__PURE__ */ e.jsx(w, { name: "salvage", size: 14 }),
        " Salvage",
        l.ids.length ? ` ${l.ids.length} (+${l.gold}g)` : ""
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: y, "aria-pressed": C, onClick: () => x("locked", !C), children: [
        /* @__PURE__ */ e.jsx(w, { name: "lock", size: 14 }),
        " ",
        C ? "Unprotect" : "Protect"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: !A.length, "aria-pressed": R, onClick: () => x("junk", !R), children: [
        /* @__PURE__ */ e.jsx(w, { name: "trash", size: 14 }),
        " ",
        R ? "Not junk" : "Junk"
      ] })
    ] }),
    (X > 0 || l.ids.length > 0 && !t) && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
      l.ids.length > 0 && !t && `Salvage gives ${l.gold}g${i}. A merchant would pay ${d}g.`,
      X > 0 && ` ${Xa(X)} can't go: protected or bound to you.`
    ] })
  ] });
};
function oo(s, a, l, i) {
  const t = (p) => ({ x: (p.left + p.right) / 2, y: (p.top + p.bottom) / 2 }), d = t(s[a]);
  let o = -1, c = 1 / 0;
  return s.forEach((p, m) => {
    if (m === a) return;
    const h = t(p), x = (h.x - d.x) * l + (h.y - d.y) * i, f = Math.abs((h.x - d.x) * i) + Math.abs((h.y - d.y) * l);
    if (x <= 1 || l !== 0 && f > (s[a].bottom - s[a].top) / 2) return;
    const I = x + f * 2;
    I < c && (c = I, o = m);
  }), o;
}
const co = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
function ho(s, a, l) {
  const i = co[a];
  if (!i) return null;
  const t = [...s.querySelectorAll("[data-bag-id]:not(:disabled)")].filter((p) => p.getClientRects().length);
  if (!t.length) return null;
  let d = t.indexOf(document.activeElement);
  d < 0 && (d = t.findIndex((p) => p.dataset.bagId === l));
  const o = d < 0 ? 0 : oo(t.map((p) => p.getBoundingClientRect()), d, i[0], i[1]), c = t[o < 0 ? d : o];
  return c.focus(), c.scrollIntoView({ block: "nearest" }), c.dataset.bagId ?? null;
}
const po = {
  quartermaster: "bag",
  armorer: "shield",
  alchemist: "potion",
  arcanist: "spark",
  curio: "crown",
  peddler: "trade",
  archivist: "journal",
  lampless: "eye"
}, ln = {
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
}, ss = {
  all: { label: "All", has: () => !0 },
  gear: { label: "Gear", has: (s) => s.category === "weapon" || s.category === "armor" || s.category === "ring" },
  magic: { label: "Magic", has: (s) => s.category === "wand" || s.category === "scroll" || s.category === "potion" },
  other: { label: "Supplies", has: (s) => !["weapon", "armor", "ring", "wand", "scroll", "potion"].includes(s.category) }
}, Za = 300, et = 2, st = ({ items: s, value: a, onPick: l, label: i }) => {
  const t = Object.keys(ss).filter((d) => d === "all" || s.some(ss[d].has));
  return t.length < 3 ? null : /* @__PURE__ */ e.jsx("div", { className: "spd-mk-chips", role: "group", "aria-label": i, children: t.map((d) => /* @__PURE__ */ e.jsxs("button", { className: `spd-chip-btn ${a === d ? "active" : ""}`, "aria-pressed": a === d, onClick: () => l(d), children: [
    ss[d].label,
    " ",
    s.filter(ss[d].has).length
  ] }, d)) });
}, mo = ({ deltas: s }) => {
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
}, uo = ({ engine: s, onCoopCommand: a, onClose: l, onRefresh: i }) => {
  const [t, d] = k.useState("wares"), [o, c] = k.useState(null), [p, m] = k.useState(/* @__PURE__ */ new Set()), [h, x] = k.useState(null), [f, I] = k.useState(null), [b, u] = k.useState(null), [T, F] = k.useState(null), [B, O] = k.useState("all"), [y, C] = k.useState("all"), [A, R] = k.useState(""), [X, V] = k.useState(null), z = k.useRef(null), J = s.getFloor(), H = s.state.hero, q = H.gold, j = Sl(J), U = pt[j.kind], he = s.evalCtx, G = (r) => `${s.getDisplayName(r)}${r.quantity > 1 ? ` ×${r.quantity}` : ""}`, ae = [...J.buyback ?? []].reverse(), xe = s.getShopServices(), re = J.shopHaggled ?? "none", Ae = $l(H), ze = s.packCapacity() - Hn(H.inventory), L = (r, N) => r ? V(N) : N.go();
  k.useEffect(() => {
    const r = z.current;
    !r || r.gold === q || (z.current = null, u({ text: r.text, tone: "good", undo: r.undo }));
  }, [q]);
  const Ie = k.useRef(null);
  k.useEffect(() => {
    document.activeElement === document.body && Ie.current?.focus({ preventScroll: !0 });
  });
  const de = (r, N, E, P) => {
    if (z.current = { text: E, undo: P, gold: q }, u(null), a) a(r);
    else {
      const W = N();
      if (W === !1 || typeof W == "object" && W !== null && "ok" in W && !W.ok) {
        z.current = null;
        const Z = s.state.log[s.state.log.length - 1];
        u({ text: Z?.text ?? "That did not go through.", tone: "bad" });
      } else s.state.hero.gold === q && (z.current = null, u({ text: E, tone: "good", undo: P }));
    }
    i();
  }, He = xt(H, he), ue = (r, N) => {
    const E = J.shopItems.indexOf(r), P = r.item.id, W = N ? zs(N, j.kind) * Math.max(1, N.quantity) : 0;
    L(r.price >= Za || !!(N && ps(N) && En(Zs(N)) >= et), {
      title: `Buy ${G(r.item)}?`,
      lines: [`You pay ${r.price}g${W ? `, less ${W}g for ${G(N)}` : ""}.`, `Your purse: ${q}g → ${q - r.price + W}g.`, ...r.item.cursed ? ["It is cursed: once worn, it stays on until the curse is lifted."] : []],
      yes: `Buy · ${r.price - W}g`,
      go: () => de(
        { type: "buy_shop", index: E, itemId: P, ...N ? { tradeInId: N.id } : {} },
        () => s.buyShopItem(E, P, N?.id),
        `Bought ${G(r.item)} for ${r.price}g${N ? `, trading in ${G(N)}` : ""}.`
      )
    });
  }, pe = (r) => {
    const N = r.item, E = s.evaluateItem(N), P = r.price - q, W = Ea(H, J, r, q), Z = Al(J, N.id), D = W !== null && P <= 0, Q = D && He && !Ea(H, J, r, q, He) ? He : null, ve = Q ? zs(Q, j.kind) * Math.max(1, Q.quantity) : 0, We = o === N.id || !!r.showpiece, le = cs(N);
    return /* @__PURE__ */ e.jsxs(
      "li",
      {
        className: `spd-mk-ware ${r.showpiece ? "spd-mk-show" : ""} ${r.isDeal ? "spd-mk-deal" : ""} ${P > 0 ? "spd-mk-short" : ""}`,
        style: es(N),
        children: [
          /* @__PURE__ */ e.jsxs("button", { className: "spd-mk-ware-main", "aria-expanded": We, disabled: r.showpiece, onClick: () => c(We ? null : N.id), children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-icon-well", style: { borderColor: le ? is[le].color : s.getItemDisplayColor(N) }, children: /* @__PURE__ */ e.jsx(Re, { item: N, displayColor: s.getItemDisplayColor(N), size: r.showpiece ? 40 : 28 }) }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
              r.showpiece && /* @__PURE__ */ e.jsx("span", { className: "spd-mk-ribbon", children: "Showpiece · one of a kind" }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-shop-name", children: [
                /* @__PURE__ */ e.jsx("strong", { className: "spd-rar-name", children: G(N) }),
                " ",
                /* @__PURE__ */ e.jsx(Us, { item: N, compact: !r.showpiece }),
                r.isDeal && /* @__PURE__ */ e.jsx("span", { className: "spd-deal-tag", children: "Marked down" }),
                N.cursed && /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-cursed", children: [
                  /* @__PURE__ */ e.jsx(w, { name: "skull", size: 12 }),
                  " Cursed"
                ] }),
                ps(N) && /* @__PURE__ */ e.jsx(qn, { verdict: E.verdict }),
                ps(N) && /* @__PURE__ */ e.jsx(jr, { mates: gt(H, N) })
              ] }),
              !We && (E.deltas.some((Pe) => Pe.dir !== 0 && Pe.vs !== void 0) ? /* @__PURE__ */ e.jsx(mo, { deltas: E.deltas }) : /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line spd-mk-one", children: N.description })),
              !r.showpiece && /* @__PURE__ */ e.jsx("span", { className: "spd-mk-cue", "aria-hidden": "true", children: We ? "Hide details ▴" : "Details ▾" })
            ] })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-buy", children: [
            /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: `spd-btn ${W && !Q ? "" : "spd-btn-accent"}`,
                disabled: !!W && !Q,
                "aria-label": Q ? `Trade in ${G(Q)} for ${G(N)}` : `Buy ${G(N)} for ${r.price} gold`,
                onClick: () => ue(r, Q ?? void 0),
                children: [
                  r.originalPrice && r.originalPrice > r.price ? /* @__PURE__ */ e.jsxs("s", { children: [
                    r.originalPrice,
                    "g"
                  ] }) : null,
                  " ",
                  Q ? `Trade · ${r.price - ve}g` : `${P > 0 ? "" : "Buy · "}${r.price}g`
                ]
              }
            ),
            P > 0 && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "Need ",
              P,
              "g more"
            ] }),
            r.held && /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Held for you" }),
            P > 0 && Z !== null && Z <= q && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-sm", title: Xs.hold.text, onClick: () => de({ type: "shop_service", service: "hold", itemId: N.id, price: Z }, () => s.useShopService({ service: "hold", itemId: N.id, price: Z }), `${G(N)} is held for you.`), children: [
              "Hold · ",
              Z,
              "g"
            ] }),
            Q && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "Pack full: trades in ",
              G(Q)
            ] }),
            D && !Q && /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: N.templateId === "pack_strap" ? "Backpack is at its largest" : "Backpack full" })
          ] }),
          We && /* @__PURE__ */ e.jsx("div", { className: "spd-mk-detail", children: /* @__PURE__ */ e.jsx(Un, { engine: s, item: N, evaluation: E, headless: !0, coop: !!a }) })
        ]
      },
      N.id
    );
  }, Ve = J.shopItems.some((r) => ss[B].has(r.item)) ? ss[B].has : ss.all.has, Te = J.shopItems.filter((r) => Ve(r.item)), _e = Te.filter((r) => r.showpiece), as = Te.filter((r) => !r.showpiece && !r.staple), Be = Te.filter((r) => r.staple), Ne = H.inventory.map((r) => {
    const N = Is(r), E = N ?? Il(H, r, he), P = s.evaluateItem(r), W = zs(r, j.kind);
    return { it: r, refusal: N, guard: E, ev: P, unit: W, price: W * Math.max(1, r.quantity), extra: U.trade.includes(r.category), junk: !!r.junk || P.verdict === "junk" };
  }), Ue = (r, N, E) => {
    a ? a({ type: "item_mark", itemId: r.id, mark: N, on: E }) : s.setItemMark(r.id, N, E), i();
  }, Qe = (r) => r.junk && !r.guard ? 0 : ps(r.it) ? r.guard ? 2 : 1 : 3;
  Ne.sort((r, N) => Qe(r) - Qe(N) || N.price - r.price);
  const Fe = Ne.filter((r) => r.junk && !r.guard), we = Ne.filter((r) => !r.guard && !r.junk && r.ev.verdict === "inferior" && !(r.it.affixes?.length || r.it.enchant || r.it.glyph || r.it.edges?.length || r.it.socketedRune)), Ce = Ne.some((r) => ss[y].has(r.it)) ? ss[y].has : ss.all.has, ge = A.trim().toLowerCase(), Oe = Ne.filter((r) => Ce(r.it) && (!ge || G(r.it).toLowerCase().includes(ge))), ye = (r) => r.reduce((N, E) => N + E.price, 0), te = Ne.filter((r) => p.has(r.it.id) && !r.guard), De = (r, N) => {
    const E = r.map((D) => D.it.id), P = r.filter((D) => ps(D.it) && En(Zs(D.it)) >= et && D.ev.verdict !== "junk"), W = r.filter((D) => D.ev.verdict === "upgrade" || D.ev.verdict === "potential"), Z = r.filter((D) => D.it.favorite);
    L(P.length + W.length + Z.length > 0, {
      title: r.length === 1 ? `Sell ${G(r[0].it)}?` : `Sell ${r.length} items?`,
      lines: [
        ...P.length ? [`${P.slice(0, 4).map((D) => `${is[Zs(D.it)].name}: ${G(D.it)}`).join(", ")}${P.length > 4 ? ` and ${P.length - 4} more` : ""}.`] : [],
        ...W.length ? [`${W.slice(0, 4).map((D) => G(D.it)).join(", ")}${W.length > 4 ? ` and ${W.length - 4} more` : ""} may be better than what you wear.`] : [],
        ...Z.length ? ["It is one of your favourites."] : [],
        `You get ${ye(r)}g. It stays under Buy back at that price for as long as you are on this floor.`
      ],
      yes: `Sell · +${ye(r)}g`,
      go: () => Ge(r, E, N)
    });
  }, Ge = (r, N, E) => {
    m(/* @__PURE__ */ new Set()), de({ type: "sell_items", itemIds: N, bulk: E }, () => s.sellItems(N, E), `Sold ${r.length === 1 ? G(r[0].it) : `${r.length} items`} for ${ye(r)}g.`, N);
  }, Ye = (r, N) => {
    r.forEach((E, P) => {
      P === r.length - 1 ? de({ type: "buyback", itemId: E }, () => s.buyBackItem(E), N) : a ? a({ type: "buyback", itemId: E }) : s.buyBackItem(E);
    });
  }, Je = (r, N, E, P, W = P?.sanity ?? 0) => {
    const D = Ia(r, J).find((ve) => ve.id === f), Q = r === "transmute" || r === "barter";
    L(N >= Za || W > 0 || Q, {
      title: `${Xs[r].name}${P ? `: ${G(P.item)}` : ""}?`,
      lines: [
        Xs[r].text,
        ...P && !Q ? [rs(r, P)] : [],
        ...D ? [`${D.name}. ${D.text}`] : [],
        ...N ? [`Your purse: ${q}g → ${q - N}g.`] : [],
        ...W ? [`Your sanity: ${Math.round(Ae)} → ${Math.round(Ae - W)}. No gold.`] : [],
        ...Q ? ["There is no buying it back."] : []
      ].filter(Boolean),
      yes: W ? `Agree · −${W} sanity` : `Agree · ${N}g`,
      go: () => de(
        { type: "shop_service", service: r, price: N, ...P ? { itemId: P.item.id } : {}, ...D ? { enchant: D.id } : {} },
        () => s.useShopService({ service: r, price: N, itemId: P?.item.id, enchant: D?.id }),
        E
      )
    });
  }, rs = (r, N) => {
    const E = N.item;
    if (r === "temper") return s.isItemIdentified(E) ? [`+${E.level} → +${E.level + 1}`, ...Et(s.state.hero, E)].join(" · ") : "one level better, whatever it is";
    if (r === "enchant") {
      const P = E.category === "armor" ? E.glyph : E.enchant;
      return P ? `replaces ${P}` : "plain";
    }
    if (r === "edge") return E.edges?.length ? `${E.edges.length} of ${Ca.services.edge.most} edges` : "no edge yet";
    if (r === "charge") return `${E.charges ?? 0} of ${E.maxCharges} charges${jt(s.state.hero, E) ? ", and gathering" : ""}`;
    if (r === "imbue") {
      const P = f ? Ta(E, f) : void 0;
      return P ? `gains ${P.name}: ${P.text}${P.drawback ? ` Price: ${P.drawback}` : ""}` : "";
    }
    if (r === "extract") return `${E.socketedRune} rune`;
    if (r === "recast") {
      const P = _l(E, J);
      return P?.innate ? `becomes ${P.name}. ${P.innate.name}: ${P.innate.text}` : "";
    }
    if (r === "attune") return E.socketedRune ? `replaces the ${E.socketedRune} rune` : "no rune yet";
    if (r === "transmute" || r === "barter") {
      const P = Zs(E), W = ["common", "uncommon", "rare", "epic", "legendary", "mythic"][En(P) + 1];
      return r === "transmute" ? `for another ${is[P].name} ${E.category}` : `for ${W === "epic" ? "an" : "a"} ${is[W].name} ${E.category}`;
    }
    if (r === "rework") {
      const P = Ol(E);
      return P ? `${P.icon} ${P.name}: ${P.text}` : "";
    }
    return r === "uncurse" || r === "bargain" || r === "unname" ? "cursed" : "unidentified";
  }, $ = [
    ["wares", "Buy", String(J.shopItems.length)],
    ["services", "Services", null],
    ["sell", "Sell", Fe.length ? `${Fe.length} junk` : null],
    ["buyback", "Buy back", String(ae.length)]
  ], Y = (r) => {
    if (r.ctrlKey || r.metaKey || r.altKey) return;
    if (X) {
      if (r.key !== "Escape") return;
      V(null), r.preventDefault(), r.stopPropagation();
      return;
    }
    if (r.target.tagName === "INPUT" && r.target.type === "search") {
      r.key !== "Escape" && r.stopPropagation();
      return;
    }
    const N = $.findIndex(([E]) => E === t);
    if (r.key === "ArrowDown" || r.key === "ArrowUp") Pl(r.currentTarget, r.key === "ArrowDown" ? 1 : -1);
    else if (r.key === "ArrowRight" || r.key === "ArrowLeft") {
      const E = $[(N + (r.key === "ArrowRight" ? 1 : $.length - 1)) % $.length][0];
      d(E), r.currentTarget.querySelector(`[data-tab="${E}"]`)?.focus();
    } else if (/^[1-4]$/.test(r.key)) d($[Number(r.key) - 1][0]);
    else return;
    r.preventDefault(), r.stopPropagation();
  };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { ref: Ie, tabIndex: -1, className: "spd-modal spd-shop-modal spd-mk", style: { "--mk": U.tint }, onClick: (r) => r.stopPropagation(), onKeyDown: Y, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(w, { name: po[j.kind], size: 20 }),
        " ",
        U.name
      ] }),
      /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-purse", title: a ? "The party's purse" : "Your purse", children: [
        /* @__PURE__ */ e.jsx(w, { name: "gold", size: 16 }),
        " ",
        /* @__PURE__ */ e.jsx(Tl, { value: q })
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx(w, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-mk-greeting", children: U.greeting }),
    J.merchant?.word && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", "data-testid": "merchant-word", children: J.merchant.word === "bad" ? "📒 They have heard you take what is not yours: prices are a tenth higher." : "🤝 They have heard well of you: prices are a little lower." }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-tabs", role: "tablist", "aria-label": "Merchant", children: $.map(([r, N, E]) => /* @__PURE__ */ e.jsxs("button", { role: "tab", "data-tab": r, "aria-selected": t === r, tabIndex: t === r ? 0 : -1, className: `tw-tab ${t === r ? "active" : ""}`, onClick: () => d(r), children: [
      N,
      E !== null && /* @__PURE__ */ e.jsx("span", { className: "tw-tab-n", children: E })
    ] }, r)) }),
    /* @__PURE__ */ e.jsx("div", { className: `spd-mk-note ${b ? `spd-mk-note-${b.tone}` : ""}`, role: "status", children: b ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsxs("span", { children: [
        /* @__PURE__ */ e.jsx(w, { name: b.tone === "good" ? "check" : "warning", size: 14 }),
        " ",
        b.text
      ] }),
      b.undo && b.undo.every((r) => J.buyback?.some((N) => N.item.id === r)) && /* @__PURE__ */ e.jsx("button", { className: "spd-chip-btn", onClick: () => Ye(b.undo, "Sale undone."), children: "Undo" })
    ] }) : /* @__PURE__ */ e.jsxs("span", { children: [
      "Pack ",
      Hn(H.inventory),
      "/",
      s.packCapacity(),
      ze <= 0 ? " · full" : "",
      U.tradeText ? ` · pays extra for ${U.tradeText}` : "",
      !a && s.getMerchantReputation().discountPct > 0 ? ` · Loyalty −${s.getMerchantReputation().discountPct}%` : ""
    ] }) }),
    X && /* @__PURE__ */ e.jsx("div", { className: "spd-mk-confirm", role: "alertdialog", "aria-label": X.title, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-confirm-card", children: [
      /* @__PURE__ */ e.jsx("h4", { children: X.title }),
      X.lines.map((r) => /* @__PURE__ */ e.jsx("p", { children: r }, r)),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-confirm-row", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => V(null), children: "Cancel" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", autoFocus: !0, onClick: () => {
          V(null), X.go();
        }, children: X.yes })
      ] })
    ] }) }),
    t === "wares" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsx(st, { items: J.shopItems.map((r) => r.item), value: B, onPick: O, label: "Show wares" }),
      J.shopItems.length === 0 && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
        "The tables are bare. ",
        U.services.includes("restock") ? "Ask for new wares under Services." : ""
      ] }),
      _e.length > 0 && /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-list", children: _e.map(pe) }),
      as.length > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("h4", { className: "spd-mk-h", children: "On the tables" }),
        /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-list", children: as.map(pe) })
      ] }),
      Be.length > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("h4", { className: "spd-mk-h", children: "Supplies" }),
        /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-list", children: Be.map(pe) })
      ] }),
      J.shopItems.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-haggle", children: [
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            disabled: re !== "none",
            onClick: () => {
              z.current = null, u(null), a ? a({ type: "haggle" }) : s.haggleShop(), i();
            },
            children: re === "none" ? "Haggle" : re === "success" ? "Prices down 20%" : "Prices up 10%"
          }
        ),
        re === "none" && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          "One try. ",
          Math.round(Ca.buy.haggleChance * 100),
          "%: everything here 20% cheaper. Otherwise 10% dearer."
        ] })
      ] }),
      !a && Dl.has(j.kind) && /* @__PURE__ */ e.jsxs("section", { className: "spd-mk-service spd-mk-boxes", children: [
        /* @__PURE__ */ e.jsxs("header", { className: "spd-mk-service-head", children: [
          /* @__PURE__ */ e.jsx(w, { name: "help", size: 22 }),
          " ",
          /* @__PURE__ */ e.jsx("b", { children: "Sealed boxes" })
        ] }),
        /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Gear you can’t see until it is yours, or a Mythic Awakening Spark. One of each to a customer." }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-mk-row", children: Object.keys(Sa).map((r) => {
          const N = Sa[r];
          return /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn",
              disabled: $a(H, J, r) !== null,
              title: $a(H, J, r) ?? N.description,
              onClick: () => L(!0, {
                title: `Open the ${N.name}?`,
                lines: [N.description, `Your purse: ${q}g → ${q - N.cost}g.`, "What is inside is yours, wanted or not."],
                yes: `Open · ${N.cost}g`,
                go: () => {
                  const E = s.gambleCurioChest(r);
                  u(E.ok && E.item ? { text: E.isSpark ? `Jackpot! Won ${G(E.item)}!` : `Won ${G(E.item)}.`, tone: "good" } : { text: E.reason ?? "Could not open it.", tone: "bad" }), i();
                }
              }),
              children: j.wagers?.includes(r) ? `${N.name} · opened` : `${N.name} · ${N.cost}g`
            },
            r
          );
        }) })
      ] })
    ] }),
    t === "services" && /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-services", children: [
      H.edgeOffer && /* @__PURE__ */ e.jsxs("p", { className: "spd-mk-edge", children: [
        "Your gear is ready for a new edge. ",
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", onClick: l, children: "Choose it" })
      ] }),
      xe.map((r) => {
        const N = Xs[r.id];
        if (El.has(r.id)) {
          const D = r.from ?? 0, Q = r.refusal ?? (q < D ? `Need ${D - q}g more` : null);
          return /* @__PURE__ */ e.jsx("section", { className: "spd-mk-service", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-service-head", children: [
            /* @__PURE__ */ e.jsx(w, { name: ln[r.id], size: 22 }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
              /* @__PURE__ */ e.jsx("strong", { children: N.name }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: Q ?? N.text })
            ] }),
            /* @__PURE__ */ e.jsx(
              "button",
              {
                className: `spd-btn ${Q ? "" : "spd-btn-accent"} ${r.sanity ? "spd-mk-mind" : ""}`,
                disabled: Q !== null,
                "aria-label": `${N.name}${r.sanity ? ` for ${r.sanity} sanity` : D ? ` for ${D} gold` : ""}`,
                onClick: () => Je(r.id, D, `${N.name}: done.`, void 0, r.sanity),
                children: r.refusal ? "—" : r.sanity ? `−${r.sanity} sanity` : D ? `${D}g` : "Take it"
              }
            )
          ] }) }, r.id);
        }
        if (r.id === "restock") {
          const D = r.from ?? 0;
          return /* @__PURE__ */ e.jsxs("section", { className: "spd-mk-service", children: [
            /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-service-head", children: [
              /* @__PURE__ */ e.jsx(w, { name: ln[r.id], size: 22 }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
                /* @__PURE__ */ e.jsx("strong", { children: N.name }),
                /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: N.text })
              ] }),
              /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${q >= D ? "spd-btn-accent" : ""}`, disabled: q < D, onClick: () => {
                Je("restock", D, `New wares on the tables for ${D}g.`), d("wares");
              }, children: [
                D,
                "g"
              ] })
            ] }),
            q < D && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "Need ",
              D - q,
              "g more"
            ] })
          ] }, r.id);
        }
        if (r.id === "scout") {
          const D = r.from ?? 0;
          return /* @__PURE__ */ e.jsxs("section", { className: "spd-mk-service", children: [
            /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-service-head", children: [
              /* @__PURE__ */ e.jsx(w, { name: ln[r.id], size: 22 }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
                /* @__PURE__ */ e.jsx("strong", { children: N.name }),
                /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: N.text })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-mk-scout", children: Rl.map((Q) => j.scouted?.[Q] ? /* @__PURE__ */ e.jsx("span", { className: "spd-mk-report", children: j.scouted[Q] }, Q) : /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: `spd-btn ${q >= D ? "spd-btn-accent" : ""}`,
                disabled: q < D,
                onClick: () => de({ type: "shop_service", service: "scout", enchant: Q, price: D }, () => s.useShopService({ service: "scout", enchant: Q, price: D }), "Report bought."),
                children: [
                  { danger: "Its dangers", prize: "Its prizes", way: "The way through" }[Q],
                  " · ",
                  D,
                  "g"
                ]
              },
              Q
            )) })
          ] }, r.id);
        }
        const E = h === r.id, P = Ia(r.id, J), W = P.find((D) => D.id === f), Z = P.length ? r.targets.filter((D) => W && (W.slot === "any" || W.slot === D.item.category)) : r.targets;
        return /* @__PURE__ */ e.jsxs("section", { className: `spd-mk-service ${E ? "active" : ""}`, children: [
          /* @__PURE__ */ e.jsxs("button", { className: "spd-mk-service-head", "aria-expanded": E, disabled: !r.targets.length, onClick: () => x(E ? null : r.id), children: [
            /* @__PURE__ */ e.jsx(w, { name: ln[r.id], size: 22 }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
              /* @__PURE__ */ e.jsx("strong", { children: N.name }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: N.text })
            ] }),
            /* @__PURE__ */ e.jsx("span", { className: `spd-mk-from ${r.from !== null && r.from > q ? "spd-mk-poor" : ""}`, children: r.from === null ? r.targets[0]?.refusal ? "not now" : "nothing to do" : r.sanity ? `−${r.sanity} sanity` : r.from === 0 ? "no gold" : `from ${r.from}g` })
          ] }),
          E && P.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-mk-enchants", role: "group", "aria-label": `${N.name}: choose one`, children: P.map((D) => /* @__PURE__ */ e.jsxs("button", { className: `spd-mk-enchant ${f === D.id ? "active" : ""}`, "aria-pressed": f === D.id, onClick: () => I(D.id), children: [
            /* @__PURE__ */ e.jsx("strong", { children: D.name }),
            " ",
            /* @__PURE__ */ e.jsxs("span", { children: [
              D.slot === "any" ? "" : `${D.slot} · `,
              D.text
            ] })
          ] }, D.id)) }),
          E && Z.length > 0 && /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-targets", children: Z.map((D) => {
            const Q = W !== void 0 && Bl(r.id, D.item, W.id), ve = D.refusal ?? (Q ? "It already carries that." : r.id === "imbue" && W && !Ta(D.item, W.id) ? "Nothing of that kind fits it." : q < D.price ? `Need ${D.price - q}g more` : null);
            return /* @__PURE__ */ e.jsxs("li", { className: "spd-mk-target", style: es(D.item), children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Re, { item: D.item, displayColor: s.getItemDisplayColor(D.item), size: 24 }) }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
                /* @__PURE__ */ e.jsxs("span", { className: "spd-rar-name", children: [
                  G(D.item),
                  D.worn ? " (worn)" : ""
                ] }),
                /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: ve ?? rs(r.id, D) })
              ] }),
              /* @__PURE__ */ e.jsx(
                "button",
                {
                  className: `spd-btn ${ve ? "" : "spd-btn-accent"}`,
                  disabled: !!ve,
                  "aria-label": `${N.name} ${G(D.item)} for ${D.sanity ? `${D.sanity} sanity` : `${D.price} gold`}`,
                  onClick: () => Je(r.id, D.price, `${N.name}: ${G(D.item)}, ${D.price}g.`, D),
                  children: D.sanity ? `−${D.sanity} sanity` : D.price ? `${D.price}g` : "Agree"
                }
              )
            ] }, D.item.id);
          }) })
        ] }, r.id);
      }),
      !a && /* @__PURE__ */ e.jsxs("section", { className: "spd-mk-service", children: [
        /* @__PURE__ */ e.jsxs("header", { className: "spd-mk-service-head", children: [
          /* @__PURE__ */ e.jsx(w, { name: "salvage", size: 22 }),
          " ",
          /* @__PURE__ */ e.jsx("b", { children: "Salvage anvil" }),
          /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
            "Scrap: ",
            H.salvageMaterials?.scrap ?? 0,
            " · Arcane Dust: ",
            H.salvageMaterials?.arcaneDust ?? 0
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
          "Spend ",
          Ws,
          " Scrap to reinforce gear (+1 up to +",
          Da,
          "), or ",
          qs,
          " Arcane Dust to change one property for another of its kind (twice an item at most)."
        ] }),
        /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-targets", children: [H.equipment.weapon, H.equipment.armor, ...H.inventory.filter((r) => r.category === "weapon" || r.category === "armor")].filter((r) => !!r).slice(0, 6).map((r) => {
          const N = (H.salvageMaterials?.scrap ?? 0) >= Ws && r.level < Da, E = (H.salvageMaterials?.arcaneDust ?? 0) >= qs && s.isItemIdentified(r) && Fl(r) === null;
          return /* @__PURE__ */ e.jsxs("li", { className: "spd-mk-target", children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Re, { item: r, displayColor: s.getItemDisplayColor(r), size: 22 }) }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-mk-ware-text", children: G(r) }),
            /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: "spd-btn",
                disabled: !N,
                onClick: () => {
                  s.craftReinforceWithScrap(r.id), i();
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
                disabled: !E,
                onClick: () => {
                  s.craftRerollAffixes(r.id), i();
                },
                children: [
                  "Retune · ",
                  qs,
                  " Dust"
                ]
              }
            )
          ] }, r.id);
        }) })
      ] })
    ] }),
    t === "buyback" && /* @__PURE__ */ e.jsxs("ul", { className: "spd-mk-list", children: [
      ae.length === 0 && /* @__PURE__ */ e.jsx("li", { className: "spd-hint-line", children: "Nothing sold here yet. What you sell waits here at the price you got for it." }),
      ae.map((r) => /* @__PURE__ */ e.jsxs("li", { className: "spd-mk-target", style: es(r.item), children: [
        /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Re, { item: r.item, displayColor: s.getItemDisplayColor(r.item), size: 24 }) }),
        /* @__PURE__ */ e.jsx("span", { className: "spd-mk-ware-text", children: /* @__PURE__ */ e.jsxs("span", { className: "spd-rar-name", children: [
          G(r.item),
          " ",
          /* @__PURE__ */ e.jsx(Us, { item: r.item, compact: !0 })
        ] }) }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: q < r.price, onClick: () => Ye([r.item.id], `Bought back ${G(r.item)} for ${r.price}g.`), children: [
          "Buy back · ",
          r.price,
          "g"
        ] })
      ] }, r.item.id))
    ] }),
    t === "sell" && (H.inventory.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Your backpack has nothing to sell." }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-sell-tools", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !Fe.length, onClick: () => De(Fe, !0), children: Fe.length ? `Sell all junk (${Fe.length}) · +${ye(Fe)}g` : "No junk to sell" }),
        we.length > 0 && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", title: "Weaker than what you wear, and with no property of its own. Nothing is sold until you say so.", onClick: () => m(/* @__PURE__ */ new Set([...p, ...we.map((r) => r.it.id)])), children: [
          "Tick weaker gear (",
          we.length,
          ")"
        ] }),
        te.length > 0 && /* @__PURE__ */ e.jsxs("button", { className: "spd-chip-btn", onClick: () => m(/* @__PURE__ */ new Set()), children: [
          "Clear (",
          te.length,
          ")"
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-sift", children: [
        /* @__PURE__ */ e.jsx(st, { items: H.inventory, value: y, onPick: C, label: "Show items" }),
        H.inventory.length > 8 && /* @__PURE__ */ e.jsx("input", { type: "search", className: "spd-mk-find", placeholder: "Find an item", "aria-label": "Find an item to sell", value: A, onChange: (r) => R(r.target.value) })
      ] }),
      Oe.length === 0 && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Nothing you carry matches." }),
      /* @__PURE__ */ e.jsx("ul", { className: "spd-sell-list", "aria-label": "Items to sell", children: Oe.map(({ it: r, refusal: N, guard: E, ev: P, unit: W, price: Z, extra: D, junk: Q }) => /* @__PURE__ */ e.jsxs("li", { className: `spd-sell-row ${p.has(r.id) ? "selected" : ""} ${E ? "spd-sell-guarded" : ""}`, style: es(r), children: [
        /* @__PURE__ */ e.jsx("label", { className: "spd-sell-pick", children: /* @__PURE__ */ e.jsx(
          "input",
          {
            type: "checkbox",
            checked: p.has(r.id) && !E,
            disabled: !!E,
            onChange: () => {
              const ve = new Set(p);
              ve.delete(r.id) || ve.add(r.id), m(ve);
            },
            "aria-label": `Select ${G(r)}`
          }
        ) }),
        /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Re, { item: r, displayColor: s.getItemDisplayColor(r), size: 22 }) }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-row-main", "aria-expanded": T === r.id, "aria-label": `About ${G(r)}`, onClick: () => F(T === r.id ? null : r.id), children: [
          /* @__PURE__ */ e.jsx("span", { className: "spd-row-name spd-rar-name", children: G(r) }),
          /* @__PURE__ */ e.jsxs("span", { className: "spd-row-sub", children: [
            /* @__PURE__ */ e.jsx(Us, { item: r, compact: !0 }),
            " ",
            /* @__PURE__ */ e.jsx(qn, { verdict: Q && P.verdict !== "junk" ? "junk" : P.verdict }),
            D ? /* @__PURE__ */ e.jsx("span", { className: "spd-mk-up", title: `${U.name}s pay extra for this`, children: "▲ pays extra" }) : null,
            E ? /* @__PURE__ */ e.jsxs("span", { className: "spd-guard", children: [
              /* @__PURE__ */ e.jsx(w, { name: "lock", size: 11 }),
              " ",
              E
            ] }) : null
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-row-side", children: [
          /* @__PURE__ */ e.jsx(
            "button",
            {
              className: `spd-chip-btn ${r.junk ? "active" : ""}`,
              "aria-pressed": !!r.junk,
              "aria-label": `Mark ${G(r)} for sale later`,
              title: r.locked ? "Take the protection off first" : 'Junk: goes with the next "Sell all junk"',
              disabled: !!r.locked || !!N,
              onClick: () => Ue(r, "junk", !r.junk),
              children: /* @__PURE__ */ e.jsx(w, { name: "trash", size: 15 })
            }
          ),
          /* @__PURE__ */ e.jsxs(
            "button",
            {
              className: "spd-btn spd-sell-one",
              disabled: !!N,
              title: N ?? `Sell ${r.quantity > 1 ? "the stack" : "it"} for ${Z}g`,
              "aria-label": `Sell ${G(r)} for ${Z} gold`,
              onClick: () => De([Ne.find((ve) => ve.it.id === r.id)], !1),
              children: [
                "+",
                Z,
                "g"
              ]
            }
          )
        ] }),
        T === r.id && /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-detail", children: [
          /* @__PURE__ */ e.jsx(Un, { engine: s, item: r, evaluation: P, headless: !0, brief: !0, coop: !!a }),
          /* @__PURE__ */ e.jsxs("div", { className: "tw-more-row", children: [
            /* @__PURE__ */ e.jsxs("button", { className: `spd-chip-btn ${r.locked ? "active" : ""}`, "aria-pressed": !!r.locked, title: "Protected items are never sold, dropped or salvaged.", onClick: () => Ue(r, "locked", !r.locked), children: [
              /* @__PURE__ */ e.jsx(w, { name: "lock", size: 13 }),
              " ",
              r.locked ? "Protected" : "Protect"
            ] }),
            /* @__PURE__ */ e.jsx("button", { className: `spd-chip-btn ${r.favorite ? "active" : ""}`, "aria-pressed": !!r.favorite, title: "Kept out of every bulk sale", onClick: () => Ue(r, "favorite", !r.favorite), children: "★ Favourite" }),
            r.quantity > 1 && /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: "spd-chip-btn",
                disabled: !!N,
                "aria-label": `Sell one ${s.getDisplayName(r)} for ${W} gold`,
                onClick: () => de({ type: "sell_item", itemId: r.id }, () => s.sellItem(r.id), `Sold one ${s.getDisplayName(r)} for ${W}g.`),
                children: [
                  "Sell one · +",
                  W,
                  "g"
                ]
              }
            )
          ] })
        ] })
      ] }, r.id)) }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-sell-footer", children: [
        /* @__PURE__ */ e.jsx("span", { children: te.length ? `${te.length} ticked. Purse: ${q}g → ${q + ye(te)}g` : "Tick items to sell several at once." }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", disabled: !te.length, onClick: () => De(te, !0), children: [
          "Sell ticked",
          te.length ? ` · +${ye(te)}g` : ""
        ] })
      ] })
    ] }))
  ] }) });
}, xo = { warrior: "clsWarrior", mage: "clsMage", rogue: "clsRogue", huntress: "clsHuntress", duelist: "clsDuelist", cleric: "clsCleric" }, Yn = (s) => xo[s], nt = {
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
function at(s, a) {
  switch (a) {
    case "all":
      return !0;
    case "weapons":
      return s.category === "weapon";
    case "armor":
      return s.category === "armor";
    case "trinkets":
      return s.category === "ring" || Ha(s);
    case "potions":
      return s.category === "potion";
    case "scrolls":
      return s.category === "scroll";
    default:
      return !Ha(s) && ["food", "fuel", "seed", "thrown", "key", "misc"].includes(s.category);
  }
}
const go = (s) => s.groundItemsHere().length > 0, jo = (s) => s.category === "weapon" || s.category === "armor" || s.category === "ring", Ss = (s) => _t(s) * Math.max(1, s.quantity);
function Lt(s, a) {
  return s.category !== "key" ? "" : typeof s.keyDepth != "number" ? "Opens a lock on any floor." : s.keyDepth === a ? `For Floor ${s.keyDepth}: this floor.` : s.keyDepth < a ? `For Floor ${s.keyDepth}, behind you: it opens nothing here.` : `For Floor ${s.keyDepth}, further down.`;
}
const pn = (s) => !!s.questId && !Ts(s), bo = ({ items: s, engine: a, selectedId: l, disabled: i, onPick: t }) => {
  const d = a.state.currentDepth, o = s.filter((x) => Ts(x) === "seeds").sort((x, f) => a.getDisplayName(x).localeCompare(a.getDisplayName(f))), c = s.filter((x) => Ts(x) === "keys").sort((x, f) => +(f.keyDepth === d) - +(x.keyDepth === d) || (f.keyDepth ?? 0) - (x.keyDepth ?? 0) || x.templateId.localeCompare(f.templateId)), p = s.filter(pn), m = a.state.hero.salvageMaterials, h = (x) => {
    const f = a.getDisplayName(x), I = Bi(x), b = x.category === "key" && (x.keyDepth === void 0 || x.keyDepth === d), u = x.category === "key" && typeof x.keyDepth == "number" && x.keyDepth < d;
    return /* @__PURE__ */ e.jsxs(
      "button",
      {
        className: `spd-pouch-chip ${l === x.id ? "selected" : ""} ${b ? "spd-pouch-here" : ""} ${u ? "spd-pouch-stale" : ""}`,
        disabled: i,
        "aria-pressed": l === x.id,
        "aria-label": `${f}${x.quantity > 1 ? `, ${x.quantity}` : ""}${I ? `, ${I}${b ? ", this floor" : ""}` : ""}`,
        title: x.category === "key" ? `${f}: ${Lt(x, d)}` : f,
        onClick: () => t(x.id),
        children: [
          /* @__PURE__ */ e.jsx(Re, { item: x, displayColor: a.getItemDisplayColor(x), size: 18 }),
          /* @__PURE__ */ e.jsx("span", { className: "spd-pouch-name", children: f.replace(/ Seed$/, "") }),
          I && /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-floor", children: [
            "F",
            x.keyDepth
          ] }),
          x.quantity > 1 && /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-qty", children: [
            "×",
            x.quantity
          ] })
        ]
      },
      x.id
    );
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-pouch", role: "group", "aria-label": "Carried outside the backpack: no slots used", children: [
    o.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-pouch-row", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-label", children: [
        /* @__PURE__ */ e.jsx(w, { name: "seed", size: 14 }),
        " Seeds"
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-pouch-chips", children: o.map(h) })
    ] }),
    c.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-pouch-row", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-label", children: [
        /* @__PURE__ */ e.jsx(w, { name: "key", size: 14 }),
        " Keys"
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-pouch-chips", children: c.map(h) })
    ] }),
    p.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-pouch-row", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-label", children: [
        /* @__PURE__ */ e.jsx(w, { name: "chat", size: 14 }),
        " Quest"
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-pouch-chips", children: p.map(h) })
    ] }),
    m?.scrap || m?.arcaneDust ? /* @__PURE__ */ e.jsxs("div", { className: "spd-pouch-row", title: "Spent at a merchant's anvil", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-label", children: [
        /* @__PURE__ */ e.jsx(w, { name: "salvage", size: 14 }),
        " Materials"
      ] }),
      /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-mats", children: [
        m.scrap > 0 && /* @__PURE__ */ e.jsxs("span", { children: [
          "Scrap: ",
          m.scrap
        ] }),
        m.arcaneDust > 0 && /* @__PURE__ */ e.jsxs("span", { children: [
          "Arcane Dust: ",
          m.arcaneDust
        ] })
      ] })
    ] }) : null
  ] });
}, fo = ({
  engine: s,
  onClose: a,
  onStartThrow: l,
  onStartZap: i,
  onCoopCommand: t,
  onRefresh: d,
  onOpenSwap: o
}) => {
  const c = s.state.hero, p = ($e.selectedId && [...c.inventory, c.equipment.weapon, c.equipment.armor, c.equipment.ring].some((n) => n?.id === $e.selectedId) ? $e.selectedId : null) ?? c.inventory[0]?.id ?? c.equipment.weapon?.id ?? null, [m, h] = k.useState(p), [x, f] = k.useState($e.category), [I, b] = k.useState($e.quick), [u, T] = k.useState($e.rarity), [F, B] = k.useState($e.sort), [O, y] = k.useState($e.view), [C, A] = k.useState($e.search), [R, X] = k.useState($e.equipOpen), [V, z] = k.useState(!1), [J, H] = k.useState(!1), [q, j] = k.useState($e.quick !== "none" || $e.rarity !== "any"), [U, he] = k.useState(!1), [G, ae] = k.useState(null), [xe, re] = k.useState(null), [Ae, ze] = k.useState(null), [L, Ie] = k.useState(null), de = (n) => {
    h(n), ae(null), Ze({ selectedId: n });
  }, He = (n) => {
    f(n), Ze({ category: n });
  }, ue = (n) => {
    b(n), Ze({ quick: n });
  }, pe = (n) => {
    T(n), Ze({ rarity: n });
  }, Ve = (n) => {
    B(n), Ze({ sort: n });
  }, Te = (n) => {
    y(n), Ze({ view: n });
  }, _e = (n) => {
    A(n), Ze({ search: n });
  }, as = (n) => {
    X(n), Ze({ equipOpen: n });
  }, Be = Ee.useRef(null), Ne = Ee.useRef(null);
  Ee.useLayoutEffect(() => {
    Be.current && (Be.current.scrollTop = $e.scrollTop), Ne.current && (Ne.current.scrollTop = $e.scrollTop);
  }, []);
  const [Ue] = k.useState(() => {
    const n = c.acquireSeq ?? 0;
    return $e.seenSeq === null || $e.seenSeq > n ? n : $e.seenSeq;
  });
  k.useEffect(() => () => Ze({ seenSeq: c.acquireSeq ?? 0 }), [c]);
  const Qe = (n) => (n.acquired ?? 0) > Ue, Fe = (n) => Ze({ scrollTop: n.currentTarget.scrollTop }), we = s.isInShop(), Ce = (n) => s.isItemIdentified(n), ge = s.packCapacity(), Oe = Hn(c.inventory), ye = Oe > ge, te = (n, g) => {
    t ? t(n) : g(), d();
  }, De = /* @__PURE__ */ new Map();
  for (const n of c.inventory) De.set(n.id, s.evaluateItem(n));
  const Ge = (n) => De.get(n.id)?.verdict ?? "none", Ye = (n) => !!n.junk || Ge(n) === "junk", Je = (n) => !!(n.enchant || n.glyph || n.edges?.length || n.affixes?.some((g) => ut.get(g)?.tier !== "minor")), rs = (n) => n.category === "weapon" || n.category === "armor" ? c.strength >= _s(n) && !(n.cursed && n.cursedKnown) : n.maxCharges && n.templateId !== "spirit_bow" ? (n.charges ?? 0) > 0 : n.category !== "key" && n.category !== "misc", $ = (n, g) => g === "none" || g === "new" && Qe(n) || g === "upgrades" && (Ge(n) === "upgrade" || Ge(n) === "potential") || g === "junk" && Ye(n) || g === "enchanted" && Je(n) || g === "works" && gt(c, n, Ce).length > 0 || g === "usable" && rs(n), Y = { all: 0, weapons: 0, armor: 0, trinkets: 0, potions: 0, scrolls: 0, supplies: 0 }, r = { none: 0, new: 0, upgrades: 0, works: 0, junk: 0, enchanted: 0, usable: 0 };
  for (const n of c.inventory)
    if (!(Ts(n) || pn(n))) {
      Y.all++;
      for (const g of ["weapons", "armor", "trinkets", "potions", "scrolls", "supplies"]) at(n, g) && Y[g]++;
      for (const g of ["new", "upgrades", "works", "junk", "enchanted", "usable"]) $(n, g) && r[g]++;
    }
  const N = C.trim().toLocaleLowerCase(), E = c.inventory.filter((n) => Ts(n) || pn(n)), P = c.inventory.filter((n) => Ts(n) || pn(n) ? !1 : L ? !0 : !at(n, x) || !$(n, I) || u !== "any" && cs(n) !== u ? !1 : !N || `${s.getDisplayName(n)} ${Ra(n)} ${cs(n) ?? ""} ${Ce(n) ? br(n) : ""}`.toLocaleLowerCase().includes(N)), W = [...P].sort((n, g) => {
    const M = F === "category" ? en(n) - en(g) : 0;
    if (M) return M;
    const ee = +!!g.favorite - +!!n.favorite;
    if (ee) return ee;
    const ke = s.getDisplayName(n).localeCompare(s.getDisplayName(g)), me = (nt[n.category] ?? 99) - (nt[g.category] ?? 99), ne = (cs(g) ? is[cs(g)].rank : -1) - (cs(n) ? is[cs(n)].rank : -1);
    switch (F) {
      case "name":
        return ke;
      case "value":
        return Ss(g) - Ss(n) || ke;
      case "rarity":
        return ne || me || ke;
      case "useful":
        return Ba(De.get(g.id)) - Ba(De.get(n.id)) || ne || ke;
      case "strength":
        return (_s(n) || 99) - (_s(g) || 99) || me || ke;
      case "newest":
        return (g.acquired ?? 0) - (n.acquired ?? 0);
      default:
        return me || ne || ke;
    }
  }), Z = [], D = /* @__PURE__ */ new Map();
  for (const n of W) {
    if (n.stackable || !ps(n) || L) {
      Z.push({ item: n, count: 1, ids: [n.id] });
      continue;
    }
    const g = `${Ll(n)}|${n.locked ? "L" : ""}${n.favorite ? "F" : ""}${n.junk ? "J" : ""}`, M = D.get(g);
    if (M)
      M.count++, M.ids.push(n.id);
    else {
      const ee = { item: n, count: 1, ids: [n.id] };
      D.set(g, ee), Z.push(ee);
    }
  }
  const Q = Z.map((n) => n.item), ve = !L && F === "category" && x === "all", We = (n) => {
    const g = en(Z[n].item);
    return ve && (n === 0 || en(Z[n - 1].item) !== g) ? $i[g].label : null;
  }, le = Ae !== null && !L, Pe = Ae ? c.inventory.filter((n) => Ae.has(n.id)) : [], ys = Z.flatMap((n) => n.ids), yn = ys.length > 0 && ys.every((n) => Ae?.has(n)), ts = (n) => n.every((g) => Ae?.has(g)), vs = (n) => {
    const g = new Set(Ae ?? []), M = n.every((ee) => g.has(ee));
    for (const ee of n) M ? g.delete(ee) : g.add(ee);
    ze(g);
  }, Es = () => {
    _e(""), He("all"), ue("none"), pe("any");
  }, je = () => {
    ze(null), I === "junk" && ue("none");
  }, be = !!C || x !== "all" || I !== "none" || u !== "any", Se = Ml(c, s.evalCtx), Rs = () => {
    Es(), b("junk"), ze(new Set(Se)), z(!1);
  }, Bs = [c.equipment.weapon, c.equipment.armor, c.equipment.ring], v = Bs.find((n) => n?.id === m) ?? c.inventory.find((n) => n.id === m) ?? (L ? void 0 : Q[0]), oe = !!(v && Bs.some((n) => n?.id === v.id)), Fs = v ? Z.find((n) => n.ids.includes(v.id)) : void 0, S = v && !oe ? De.get(v.id) ?? s.evaluateItem(v) : void 0, _ = s.groundItemsHere(), [fe, se] = k.useState(null), K = _.find((n) => n.id === fe) ?? _[0], ls = zl(c, _), ks = !!(K && ls.some((n) => n.id === K.id)), ms = c.inventory.filter((n) => Ye(n) && !n.locked && !n.favorite && !os(n)).sort((n, g) => Ss(n) - Ss(g))[0], Ps = !ms && go(s) ? xt(c, s.evalCtx) : null, vn = Ee.useRef(null), Ks = Ee.useRef(null), sa = Ee.useRef(null), kn = Ee.useRef(!1), As = !!(V && v && !L), Nn = () => {
    Ks.current = document.activeElement instanceof HTMLElement ? document.activeElement : null, z(!0);
  }, wn = (n) => {
    de(n), Nn();
  };
  Ee.useLayoutEffect(() => {
    if (As) {
      const n = vn.current;
      n?.getClientRects().length && (kn.current = !0, n.focus({ preventScroll: !0 }));
    } else if (Ks.current) {
      const n = Ks.current;
      Ks.current = null, kn.current && (kn.current = !1, (n.getClientRects().length ? n : sa.current)?.focus({ preventScroll: !0 }));
    }
  }, [As]);
  const na = () => {
    z(!1);
  }, aa = (n) => {
    const g = Z.findIndex((ee) => ee.ids.includes(n)), M = Z[g]?.ids.find((ee) => ee !== n);
    de(M ?? (Z[g + 1] ?? Z[g - 1])?.item.id ?? null), z(!1);
  }, ta = (n, g, M) => {
    le || n.ctrlKey || n.metaKey ? (de(g), vs(M)) : wn(g);
  }, la = (n, g, M) => {
    n.preventDefault(), !L && (de(g), vs(M));
  }, Cn = (n) => L ? n.id === L.scrollId ? !1 : L.kind === "upgrade" ? n.category === "weapon" || n.category === "armor" || n.category === "ring" || n.category === "wand" : L.kind === "rune" ? wi(n) === null : !s.isItemIdentified(n) : !0, ia = (n) => {
    const g = c.equipment.weapon?.id === n.id ? "weapon" : c.equipment.armor?.id === n.id ? "armor" : "ring";
    if (t) {
      t({ type: "unequip_slot", slot: g });
      return;
    }
    s.unequipSlot(g), de(n.id), d();
  }, qt = (n) => {
    if (ht.includes(n.templateId)) {
      Ie({ scrollId: n.id, kind: "rune" }), z(!1);
      return;
    }
    if (n.category === "scroll" && (n.templateId === "scroll_upgrade" || n.templateId === "scroll_identify")) {
      Ie({
        scrollId: n.id,
        kind: n.templateId === "scroll_upgrade" ? "upgrade" : "identify"
      }), z(!1);
      return;
    }
    const g = jo(n);
    if (t) {
      g ? t({ type: "equip_item", itemId: n.id }) : (t({ type: "use_item", itemId: n.id }), a());
      return;
    }
    s.useItem(n.id), d(), g ? de(n.id) : a();
  }, Ns = (n, g) => {
    const M = Rn(n, g);
    n.maxCharges && n.templateId !== "spirit_bow" && (M.kind === "zap" || M.kind === "cloak" || Fa.has(n.templateId)) && (n.charges ?? 0) <= 0 || M.kind !== "none" && (M.kind === "unequip" ? ia(n) : M.kind === "zap" ? (i(n.id), a()) : M.kind === "throw" ? (l(n.id), a()) : M.kind === "cloak" ? (t ? t({ type: "activate_cloak" }) : (s.activateCloak(), d()), a()) : qt(n));
  }, ra = (n) => {
    if (!(!L || !Cn(n))) {
      if (t) {
        t({ type: "use_item", itemId: L.scrollId, targetItemId: n.id }), Ie(null), a();
        return;
      }
      s.useItem(L.scrollId, n.id), Ie(null), d(), a();
    }
  }, oa = (n, g) => {
    const M = c.quickslots[n];
    t && t({ type: "set_quickslot", index: n, itemId: M === g ? "" : g }), M === g ? s.setQuickslot(n, null) : (c.quickslots.forEach((ee, ke) => {
      ee === g && ke !== n && s.setQuickslot(ke, null);
    }), s.setQuickslot(n, g)), d();
  }, ws = (n, g) => {
    const M = !n[g];
    te({ type: "item_mark", itemId: n.id, mark: g, on: M }, () => s.setItemMark(n.id, g, M));
  }, da = (n) => {
    aa(n[0]), te({ type: "salvage_items", itemIds: n }, () => s.salvageItems(n));
  }, Sn = (n, g = !1) => {
    aa(n.id), te({ type: "drop_item", itemId: n.id, ...g ? { cache: g } : {} }, () => s.dropItem(n.id, g));
  }, ca = (n, g) => {
    je(), de(null), g === "sell" ? te({ type: "sell_items", itemIds: n, bulk: !1 }, () => s.sellItems(n, !1)) : te({ type: "salvage_items", itemIds: n }, () => s.salvageItems(n));
  }, ha = (n, g) => {
    for (const M of Pe)
      n === "junk" && M.locked || !!M[n] !== g && te({ type: "item_mark", itemId: M.id, mark: n, on: g }, () => s.setItemMark(M.id, n, g));
  }, pa = (n) => {
    for (const g of n) te({ type: "pickup_ground", groundItemId: g.id }, () => s.pickupGroundItem(g.id));
  }, Vs = (n, g) => {
    K && (te({ type: "swap_ground", groundItemId: K.id, dropItemId: n, mode: g }, () => s.swapGroundItem(K.id, n, g)), de(K.id));
  }, $n = v?.category === "wand" ? Hl(c, v.id, s.getVisibleEnemies()) : null, ma = !!(v && (!oe && v.category !== "armor" && v.category !== "ring" && v.category !== "key" || v.templateId === "mages_staff")), ua = Ee.useRef(null), xa = Ee.useRef(null), ga = (n) => {
    const g = ua.current;
    if (!g || L || n.defaultPrevented || n.ctrlKey || n.metaKey || n.altKey) return;
    const M = n.target instanceof Element ? n.target : null;
    if (M?.closest('input, textarea, select, [contenteditable="true"]')) return;
    const ee = M?.closest("[data-bag-id]"), ke = !!xa.current?.getClientRects().length;
    if (n.key === "Enter") {
      if (!v || le || M?.closest("button, a") && !(ee && ke)) return;
      n.preventDefault(), n.repeat || Ns(v, oe);
      return;
    }
    if (n.key.startsWith("Arrow")) {
      if (As && !g.querySelector(".spd-inv-left [data-bag-id]")?.checkVisibility({ visibilityProperty: !0 })) return;
      const qe = ho(g, n.key, v?.id);
      qe && (n.preventDefault(), de(qe));
      return;
    }
    if (n.key === " ") {
      if (le || !ee || !v || oe) return;
      n.preventDefault(), vs(Fs?.ids ?? [v.id]);
      return;
    }
    if (n.repeat) return;
    const me = n.key.toLowerCase(), ne = v && !le ? v : void 0, us = ne && !ne.questId && ne.category !== "key";
    if (me === "t" && Se.length > 0 && !le) Rs();
    else if (me === "l" && le && Pe.length) ha("locked", !Pe.every((qe) => qe.locked));
    else if (me === "l" && us) ws(ne, "locked");
    else if (me === "f" && us) ws(ne, "favorite");
    else if (me === "j" && us && !oe && !ne.locked) ws(ne, "junk");
    else if (me === "x" && ne && !oe && !os(ne))
      G === ne.id ? da([ne.id]) : (Nn(), ae(ne.id));
    else if (me === "delete" && ne && !oe && !ne.locked && !ne.questId) Sn(ne);
    else if (/^[1-4]$/.test(me) && ne && ma) oa(Number(me) - 1, ne.id);
    else return;
    n.preventDefault();
  }, ja = Ee.useRef(ga);
  ja.current = ga, k.useEffect(() => {
    const n = (g) => ja.current(g);
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
  const ba = (n) => {
    const g = c.quickslots.indexOf(n);
    return g >= 0 ? g + 1 : null;
  }, In = (n) => {
    if (n.category === "weapon") {
      const g = Ci(Ce(n) ? n : { ...n, level: 0 });
      return `${g.min}–${g.max} dmg`;
    }
    if (n.category === "armor") {
      const g = Si(Ce(n) ? n : { ...n, level: 0 });
      return `${g.min}–${g.max} DR`;
    }
    return n.maxCharges ? `${n.charges ?? 0}/${n.maxCharges} charges` : n.quantity > 1 ? `×${n.quantity}` : Ra(n);
  }, Xe = v ? Rn(v, oe) : null, Qs = !!(v && v.maxCharges && v.templateId !== "spirit_bow" && (Xe?.kind === "zap" || Xe?.kind === "cloak" || Fa.has(v.templateId)) && (v.charges ?? 0) <= 0), Ut = typeof window < "u" && window.matchMedia?.("(pointer: coarse)").matches, Gt = (n, g) => {
    const M = Ce(n), ee = n.category === "weapon" || n.category === "armor" ? _s(n) : null, ke = ee !== null && c.strength < ee, me = ba(n.id);
    return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      ke ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tl spd-badge-heavy", title: `Needs ${ee} strength`, children: [
        /* @__PURE__ */ e.jsx(w, { name: "strength", size: 10 }),
        ee
      ] }) : M ? Qe(n) ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-tl spd-badge-new", children: "New" }) : null : /* @__PURE__ */ e.jsx("span", { className: "spd-badge-tl spd-badge-unid", children: "?" }),
      g > 1 ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr", children: [
        "×",
        g
      ] }) : n.level > 0 && M ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr spd-badge-lvl", children: [
        "+",
        n.level
      ] }) : n.quantity > 1 ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr", children: [
        "×",
        n.quantity
      ] }) : n.maxCharges ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr spd-badge-chg", children: [
        n.charges ?? 0,
        "/",
        n.maxCharges
      ] }) : null,
      n.cursed && n.cursedKnown ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-bl spd-badge-curse", children: /* @__PURE__ */ e.jsx(w, { name: "skull", size: 11 }) }) : M && (n.enchant || n.glyph) ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-bl spd-badge-ench", children: "✦" }) : null,
      me !== null ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-br spd-badge-qs", children: me }) : n.locked ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-br spd-badge-mark", title: "Protected", children: /* @__PURE__ */ e.jsx(w, { name: "lock", size: 11 }) }) : n.favorite ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-br spd-badge-mark", title: "Favourite", children: "★" }) : null
    ] });
  };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: a, children: /* @__PURE__ */ e.jsxs("div", { className: `spd-modal spd-inv-modal ${le ? "spd-picking" : ""}`, ref: ua, onClick: (n) => n.stopPropagation(), onKeyDown: (n) => {
    if (n.key === "Escape" && le) {
      n.stopPropagation(), n.preventDefault(), je();
      return;
    }
    n.key === "Escape" && As && vn.current?.getClientRects().length && (n.stopPropagation(), n.preventDefault(), na());
  }, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head spd-inv-head", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-head-main", children: [
        /* @__PURE__ */ e.jsxs("h3", { children: [
          /* @__PURE__ */ e.jsx(w, { name: "bag", size: 18 }),
          " Backpack"
        ] }),
        /* @__PURE__ */ e.jsxs(
          "span",
          {
            className: `spd-pack-meter ${ye ? "spd-pack-over" : Oe >= ge - 2 ? "spd-pack-tight" : ""}`,
            role: "img",
            "aria-label": `Backpack ${Oe} of ${ge} slots${ye ? ", over the limit: new pickups wait on the floor" : ""}`,
            title: "Worn gear, gold, seeds, keys, throwing items and quest items take no slot. A stack takes one.",
            children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-pack-track", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx("span", { className: "spd-pack-fill", style: { width: `${Math.min(100, Oe / ge * 100)}%` } }) }),
              /* @__PURE__ */ e.jsxs("span", { "aria-hidden": "true", children: [
                Oe,
                "/",
                ge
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
          /* @__PURE__ */ e.jsx(w, { name: "strength", size: 14 }),
          " ",
          c.strength
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-pill-badge spd-pill-gold", children: [
          /* @__PURE__ */ e.jsx(w, { name: "gold", size: 14 }),
          " ",
          c.gold,
          "g"
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", ref: sa, onClick: a, "aria-label": "Close backpack", children: [
        /* @__PURE__ */ e.jsx(w, { name: "close", size: 14 }),
        " ",
        /* @__PURE__ */ e.jsx("span", { className: "spd-hide-narrow", children: "Close" })
      ] })
    ] }),
    L && /* @__PURE__ */ e.jsxs("div", { className: "spd-scroll-banner", children: [
      /* @__PURE__ */ e.jsxs("span", { children: [
        /* @__PURE__ */ e.jsx(w, { name: "spark", size: 14 }),
        " ",
        /* @__PURE__ */ e.jsx("b", { children: L.kind === "upgrade" ? "Select a Weapon, Armor, Ring, or Wand to Upgrade (+1):" : L.kind === "rune" ? "Select a Weapon or Armor to set the rune into:" : "Select an Unidentified Item to Identify:" })
      ] }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => Ie(null), children: "Cancel" })
    ] }),
    !L && K && /* @__PURE__ */ e.jsxs("div", { className: "spd-ground-banner", role: "status", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-ground-what", children: [
        /* @__PURE__ */ e.jsx(w, { name: ks ? "bag" : "warning", size: 14 }),
        " ",
        ks ? "On the floor here:" : "Pack full. On the floor:",
        " ",
        _.length > 1 ? /* @__PURE__ */ e.jsx("select", { "aria-label": "Item on the floor", value: K.id, onChange: (n) => se(n.target.value), children: _.map((n) => /* @__PURE__ */ e.jsx("option", { value: n.id, children: s.getDisplayName(n) }, n.id)) }) : /* @__PURE__ */ e.jsx("b", { style: es(K), className: "spd-rar-name", children: s.getDisplayName(K) }),
        " ",
        /* @__PURE__ */ e.jsx(Us, { item: K, compact: !0 })
      ] }),
      ks ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", "data-testid": "bag-take", onClick: () => pa([K]), children: "Take it" }),
        ls.length > 1 && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", "data-testid": "bag-take-all", onClick: () => pa(ls), children: [
          "Take ",
          ls.length === _.length ? "all" : "",
          " ",
          ls.length
        ] })
      ] }) : ms ? /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", onClick: () => Vs(ms.id, "salvage"), children: [
        "Take it, salvage ",
        s.getDisplayName(ms),
        " (+",
        $s(ms),
        "g)"
      ] }) : Ps ? /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => Vs(Ps.id, "drop"), children: [
        "Take it, leave ",
        s.getDisplayName(Ps),
        " here"
      ] }) : /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Pick an item below, then “Swap” in its details." }),
      !os(K) && /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: "spd-btn",
          "data-testid": "bag-salvage-ground",
          "aria-label": `Salvage ${s.getDisplayName(K)} from the floor for ${$s(K)} gold`,
          onClick: () => {
            if (xe !== K.id) return re(K.id);
            re(null), te({ type: "salvage_ground", groundItemId: K.id }, () => s.salvageGroundItem(K.id));
          },
          children: [
            /* @__PURE__ */ e.jsx(w, { name: "salvage", size: 14 }),
            " ",
            xe === K.id ? "Sure? " : "",
            "Salvage it (+",
            $s(K),
            "g)"
          ]
        }
      ),
      o && Wl(c) <= 0 && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "data-testid": "open-swap", onClick: o, children: "Compare & swap…" })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-layout", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-left", ref: Ne, onScroll: Fe, children: [
        /* @__PURE__ */ e.jsx("div", { className: "spd-equip-row", role: "group", "aria-label": "Equipped", children: ["weapon", "armor", "ring"].map((n) => {
          const g = c.equipment[n], M = g ? Cn(g) : !1, ee = g && (n === "weapon" || n === "armor") && c.strength < _s(g);
          return /* @__PURE__ */ e.jsxs(
            "button",
            {
              "aria-pressed": !!(g && v?.id === g.id),
              "aria-label": g ? `Worn ${n}: ${s.getDisplayName(g)}` : `No ${n} worn`,
              disabled: !g || le || !!(L && !M),
              "data-bag-id": g?.id,
              style: g ? es(g) : void 0,
              className: `spd-equip-card ${g && v?.id === g.id ? "selected" : ""} ${L ? M ? "spd-target-eligible" : "spd-target-dim" : ""} ${g?.cursed && g.cursedKnown ? "spd-cursed" : ""}`,
              onClick: () => {
                g && (L ? ra(g) : wn(g.id));
              },
              onDoubleClick: () => {
                g && !L && Ns(g, !0);
              },
              children: [
                /* @__PURE__ */ e.jsxs("span", { className: "tw-slot", children: [
                  g ? /* @__PURE__ */ e.jsx(Re, { item: g, displayColor: s.getItemDisplayColor(g), size: 32 }) : /* @__PURE__ */ e.jsx(w, { name: n === "weapon" ? "sword" : n === "armor" ? "shield" : "spark", size: 22, className: "tw-out" }),
                  g && g.level > 0 && /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr spd-badge-lvl", children: [
                    "+",
                    g.level
                  ] })
                ] }),
                /* @__PURE__ */ e.jsxs("span", { className: "spd-equip-info", children: [
                  /* @__PURE__ */ e.jsx("span", { className: "spd-equip-name spd-rar-name", children: g ? s.getDisplayName(g) : `No ${n}` }),
                  /* @__PURE__ */ e.jsxs("span", { className: "spd-equip-sub", children: [
                    g ? L?.kind === "upgrade" && Ce(g) ? Et(c, g).join(" · ") : n === "ring" ? "Worn" : In(g) : "Nothing worn",
                    ee && /* @__PURE__ */ e.jsx("span", { className: "tw-short", children: " Too heavy" })
                  ] })
                ] })
              ]
            },
            n
          );
        }) }),
        /* @__PURE__ */ e.jsx(fr, { hero: c }),
        /* @__PURE__ */ e.jsx("div", { className: "tw-tabs spd-filter-tabs", role: "group", "aria-label": "Show", children: [["all", "All"], ["weapons", "Weapons"], ["armor", "Armor"], ["trinkets", "Trinkets"], ["potions", "Potions"], ["scrolls", "Scrolls"], ["supplies", "Supplies"]].filter(([n]) => n === "all" || Y[n] > 0 || x === n).map(([n, g]) => /* @__PURE__ */ e.jsxs("button", { "aria-pressed": x === n, disabled: !!L, className: `tw-tab ${x === n ? "active" : ""}`, onClick: () => He(n), children: [
          g,
          " ",
          /* @__PURE__ */ e.jsx("span", { className: "tw-tab-n", children: Y[n] })
        ] }, n)) }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-tools", children: [
          /* @__PURE__ */ e.jsxs("label", { className: "spd-inv-search", children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-sr-only", children: "Search backpack" }),
            /* @__PURE__ */ e.jsx(
              "input",
              {
                type: "search",
                value: C,
                disabled: !!L,
                placeholder: "Search items, or fire, dark, crit…",
                onChange: (n) => _e(n.target.value)
              }
            )
          ] }),
          /* @__PURE__ */ e.jsxs("button", { className: `spd-btn spd-mobile-tools-toggle ${U ? "active" : ""}`, "aria-expanded": U, "aria-controls": "spd-inv-tool-options", onClick: () => he(!U), children: [
            "Options",
            I !== "none" || u !== "any" ? " •" : "",
            " ",
            /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: U ? "▴" : "▾" })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { id: "spd-inv-tool-options", className: `spd-inv-tool-options ${U ? "spd-mobile-tools-open" : ""}`, children: [
            /* @__PURE__ */ e.jsxs("label", { className: "spd-inv-sort", children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-sr-only", children: "Sort by" }),
              /* @__PURE__ */ e.jsxs("select", { value: F, onChange: (n) => Ve(n.target.value), "aria-label": "Sort by", children: [
                /* @__PURE__ */ e.jsx("option", { value: "category", children: "Sort: Type" }),
                /* @__PURE__ */ e.jsx("option", { value: "rarity", children: "Sort: Rarity" }),
                /* @__PURE__ */ e.jsx("option", { value: "useful", children: "Sort: Usefulness" }),
                /* @__PURE__ */ e.jsx("option", { value: "value", children: "Sort: Value" }),
                /* @__PURE__ */ e.jsx("option", { value: "strength", children: "Sort: Strength" }),
                /* @__PURE__ */ e.jsx("option", { value: "newest", children: "Sort: Newest" }),
                /* @__PURE__ */ e.jsx("option", { value: "name", children: "Sort: Name" })
              ] })
            ] }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-view-toggle", role: "group", "aria-label": "View", children: [
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-icon ${O === "grid" ? "active" : ""}`, "aria-pressed": O === "grid", "aria-label": "Grid view", onClick: () => Te("grid"), children: /* @__PURE__ */ e.jsx(w, { name: "grid", size: 16 }) }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-icon ${O === "list" ? "active" : ""}`, "aria-pressed": O === "list", "aria-label": "List view", onClick: () => Te("list"), children: /* @__PURE__ */ e.jsx(w, { name: "list", size: 16 }) })
            ] }),
            /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: `spd-btn spd-inv-filter-toggle ${I !== "none" || u !== "any" ? "active" : ""}`,
                "aria-expanded": q,
                "aria-controls": "spd-inv-more-filters",
                disabled: !!L,
                onClick: () => j(!q),
                children: [
                  "Filters",
                  I !== "none" || u !== "any" ? " •" : "",
                  " ",
                  /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: q ? "▴" : "▾" })
                ]
              }
            ),
            /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-icon ${c.autoSalvage?.enabled ? "active" : ""}`, "aria-expanded": J, "aria-label": "Auto-salvage and pickup rules", title: `Pickup rules · auto-salvage: ${c.autoSalvage?.enabled ? "on" : "off"}`, onClick: () => H(!J), children: /* @__PURE__ */ e.jsx(w, { name: "salvage", size: 16 }) }),
            !t && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "aria-expanded": R, "aria-pressed": R, disabled: !!L, onClick: () => as(!R), children: "Sets" })
          ] })
        ] }),
        q && !L && /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-more-filters", id: "spd-inv-more-filters", children: [
          /* @__PURE__ */ e.jsx("div", { className: "spd-quick-filters", role: "group", "aria-label": "Quick filters", children: [
            ["works", "Fits my gear"],
            ["enchanted", "Special"],
            ["usable", "Usable now"]
          ].map(([n, g]) => /* @__PURE__ */ e.jsxs(
            "button",
            {
              "aria-pressed": I === n,
              disabled: !!L,
              className: `spd-chip-btn spd-quick ${I === n ? "active" : ""}`,
              onClick: () => ue(I === n ? "none" : n),
              children: [
                g,
                " ",
                /* @__PURE__ */ e.jsx("span", { className: "spd-tab-count", children: r[n] })
              ]
            },
            n
          )) }),
          /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-filter-options", children: [
            /* @__PURE__ */ e.jsxs("label", { className: "spd-inv-sort", children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-sr-only", children: "Rarity" }),
              /* @__PURE__ */ e.jsxs("select", { value: u, disabled: !!L, onChange: (n) => pe(n.target.value), "aria-label": "Filter by rarity", children: [
                /* @__PURE__ */ e.jsx("option", { value: "any", children: "Any rarity" }),
                ql.map((n) => /* @__PURE__ */ e.jsxs("option", { value: n, children: [
                  is[n].glyph,
                  " ",
                  is[n].name
                ] }, n))
              ] })
            ] }),
            (I !== "none" || u !== "any") && /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-inv-clear", onClick: () => {
              ue("none"), pe("any");
            }, children: "Clear extra filters" })
          ] })
        ] }),
        R && !L && !t && /* @__PURE__ */ e.jsx(yr, { engine: s, onChange: d }),
        J && /* @__PURE__ */ e.jsx(
          vr,
          {
            rules: c.autoSalvage,
            onChange: (n) => te({ type: "auto_salvage", rules: n }, () => s.setAutoSalvage(n))
          }
        ),
        J && /* @__PURE__ */ e.jsx(
          kr,
          {
            rules: c.autoPickup,
            onChange: (n) => te({ type: "auto_pickup", rules: n }, () => s.setAutoPickup(n))
          }
        ),
        !L && (x === "all" || x === "supplies") && (E.length > 0 || !!(c.salvageMaterials?.scrap || c.salvageMaterials?.arcaneDust)) && /* @__PURE__ */ e.jsx(bo, { items: E, engine: s, selectedId: v?.id, disabled: le, onPick: wn }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-inv-results", children: L ? /* @__PURE__ */ e.jsx("span", { children: "Choose an item" }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          [["new", "New"], ["upgrades", "Upgrades"], ["junk", "Junk"]].filter(([n]) => r[n] > 0 || I === n).map(([n, g]) => /* @__PURE__ */ e.jsxs("button", { "aria-pressed": I === n, className: `spd-chip-btn spd-quick ${I === n ? "active" : ""}`, onClick: () => ue(I === n ? "none" : n), children: [
            g,
            " ",
            /* @__PURE__ */ e.jsx("span", { className: "spd-tab-count", children: r[n] })
          ] }, n)),
          /* @__PURE__ */ e.jsxs("span", { className: be ? "" : "spd-sr-only", role: "status", children: [
            P.length,
            " ",
            P.length === 1 ? "item" : "items"
          ] }),
          be && /* @__PURE__ */ e.jsx("button", { className: "spd-inv-clear", onClick: Es, children: "Clear filters" }),
          !le && Q.length > 0 && /* @__PURE__ */ e.jsxs("span", { className: "spd-inv-many", children: [
            /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "data-testid": "bag-select", title: "Pick several items at once. Holding one down does the same.", onClick: () => {
              ze(/* @__PURE__ */ new Set()), z(!1);
            }, children: "Select" }),
            Se.length > 0 && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", "data-testid": "bag-tidy", title: "Pick out the junk, ready to salvage", onClick: Rs, children: [
              /* @__PURE__ */ e.jsx(w, { name: "salvage", size: 14 }),
              " Tidy up ",
              Se.length
            ] })
          ] })
        ] }) }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid-scroll", ref: Be, onScroll: Fe, children: Q.length === 0 ? /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-empty", children: [
          c.inventory.length - E.length === 0 ? "Your backpack is empty." : "No items match your search and filter.",
          " ",
          be && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: Es, children: "Clear filters" })
        ] }) : O === "list" && !L ? /* @__PURE__ */ e.jsx("ul", { className: "spd-inv-list", "aria-label": "Backpack items", children: Z.map(({ item: n, count: g, ids: M }, ee) => {
          const ke = Ge(n), me = We(ee);
          return /* @__PURE__ */ e.jsxs(Ee.Fragment, { children: [
            me && /* @__PURE__ */ e.jsx("li", { className: "spd-shelf", children: me }),
            /* @__PURE__ */ e.jsx("li", { children: /* @__PURE__ */ e.jsxs(
              "button",
              {
                "data-bag-id": n.id,
                "aria-pressed": le ? ts(M) : v?.id === n.id,
                onContextMenu: (ne) => la(ne, n.id, M),
                className: `spd-inv-row ${v?.id === n.id ? "selected" : ""} ${le && ts(M) ? "spd-picked" : ""} ${n.cursed && n.cursedKnown ? "spd-cursed" : ""}`,
                style: es(n),
                onClick: (ne) => ta(ne, n.id, M),
                onDoubleClick: () => {
                  le || Ns(n, !1);
                },
                children: [
                  /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Re, { item: n, displayColor: s.getItemDisplayColor(n), size: 22 }) }),
                  /* @__PURE__ */ e.jsxs("span", { className: "spd-row-main", children: [
                    /* @__PURE__ */ e.jsxs("span", { className: "spd-row-name spd-rar-name", children: [
                      s.getDisplayName(n),
                      g > 1 ? ` ×${g}` : n.quantity > 1 ? ` ×${n.quantity}` : ""
                    ] }),
                    /* @__PURE__ */ e.jsxs("span", { className: "spd-row-sub", children: [
                      /* @__PURE__ */ e.jsx(Us, { item: n, compact: !0 }),
                      " ",
                      In(n),
                      !Ce(n) && ps(n) ? " · unidentified" : ""
                    ] })
                  ] }),
                  /* @__PURE__ */ e.jsxs("span", { className: "spd-row-side", children: [
                    n.locked && /* @__PURE__ */ e.jsx("span", { title: "Protected", "aria-label": "Protected", children: /* @__PURE__ */ e.jsx(w, { name: "lock", size: 13 }) }),
                    n.favorite && /* @__PURE__ */ e.jsx("span", { title: "Favourite", "aria-label": "Favourite", children: "★" }),
                    /* @__PURE__ */ e.jsx(qn, { verdict: n.junk && ke !== "junk" ? "junk" : ke, compact: !0 }),
                    /* @__PURE__ */ e.jsxs("span", { className: "spd-row-val", children: [
                      Ss(n),
                      "g"
                    ] })
                  ] }),
                  le && /* @__PURE__ */ e.jsx("span", { className: "spd-pick-mark", "aria-hidden": "true", children: ts(M) && "✓" })
                ]
              }
            ) })
          ] }, n.id);
        }) }) : /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-grid", children: [
          Z.map(({ item: n, count: g, ids: M }, ee) => {
            const ke = We(ee), me = s.getItemDisplayColor(n), ne = Cn(n), us = s.getDisplayName(n), qe = n.junk ? "junk" : Ge(n), Js = cs(n);
            return /* @__PURE__ */ e.jsxs(Ee.Fragment, { children: [
              ke && /* @__PURE__ */ e.jsx("h4", { className: "spd-shelf", children: ke }),
              /* @__PURE__ */ e.jsxs(
                "button",
                {
                  "data-bag-id": n.id,
                  "aria-pressed": le ? ts(M) : v?.id === n.id,
                  onContextMenu: (Tn) => la(Tn, n.id, M),
                  disabled: !!(L && !ne),
                  "aria-label": `${us}${g > 1 ? `, ${g} identical` : ""}${Js ? `, ${is[Js].name}` : ""}${qe !== "none" ? `, ${sn[qe].label}` : ""}`,
                  title: `${us} — ${Ut ? "Double-tap" : "Double-click"} to ${Rn(n, !1).label}`,
                  style: es(n),
                  className: `spd-item-card ${Ce(n) ? "" : "spd-card-unid"} ${Js ? `spd-has-rar spd-rar-card-${Js}` : ""} ${v?.id === n.id ? "selected" : ""} ${le && ts(M) ? "spd-picked" : ""} ${L ? ne ? "spd-target-eligible" : "spd-target-dim" : ""} ${n.cursed && n.cursedKnown ? "spd-cursed" : ""} ${qe === "junk" ? "spd-card-junk" : ""}`,
                  onClick: (Tn) => {
                    L ? ra(n) : ta(Tn, n.id, M);
                  },
                  onDoubleClick: () => {
                    L || le || Ns(n, !1);
                  },
                  children: [
                    /* @__PURE__ */ e.jsxs("div", { className: "spd-card-visual", style: { "--item-col": me }, children: [
                      /* @__PURE__ */ e.jsx(Re, { item: n, displayColor: me, size: 34 }),
                      Gt(n, g),
                      le && /* @__PURE__ */ e.jsx("span", { className: "spd-pick-mark", "aria-hidden": "true", children: ts(M) && "✓" })
                    ] }),
                    /* @__PURE__ */ e.jsx("span", { className: "spd-card-name", children: us }),
                    qe !== "none" && /* @__PURE__ */ e.jsx("span", { className: `spd-card-verdict spd-verdict-${sn[qe].tone}`, "aria-hidden": "true", title: sn[qe].label, children: sn[qe].glyph })
                  ]
                }
              )
            ] }, n.id);
          }),
          !L && x === "all" && !N && I === "none" && u === "any" && Array.from({ length: Math.max(0, ge - Oe) }, (n, g) => /* @__PURE__ */ e.jsx("span", { className: "tw-well", "aria-hidden": "true" }, `free-${g}`))
        ] }) }),
        le ? /* @__PURE__ */ e.jsx(
          ro,
          {
            items: Pe,
            hidden: Pe.filter((n) => !ys.includes(n.id)).length,
            salvage: Bn(c, Pe, s.evalCtx, "salvage"),
            mats: t ? "" : Kn(...Pe.filter((n) => !os(n))),
            sell: we ? Bn(c, Pe, s.evalCtx, "sell", s.getFloor().merchant?.kind) : null,
            resale: Bn(c, Pe.filter((n) => !os(n)), s.evalCtx, "sell").gold,
            allShown: yn,
            nameOf: (n) => s.getDisplayName(n),
            onToggleShown: () => vs(ys),
            onSalvage: (n) => ca(n, "salvage"),
            onSell: (n) => ca(n, "sell"),
            onMark: ha,
            onDone: je
          }
        ) : !L && /* @__PURE__ */ e.jsx("p", { className: "spd-bag-keys", "aria-hidden": "true", children: [["Arrows", "move"], ["Enter", "use"], ["Space", "pick"], ["T", "tidy up"], ["X", "salvage"], ["Del", "drop"], ["L", "protect"], ["F", "favourite"], ["J", "junk"], ["1–4", "quick slot"]].map(([n, g]) => /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsx("kbd", { children: n }),
          " ",
          g
        ] }, n)) })
      ] }),
      !L && !le && v && /* @__PURE__ */ e.jsxs("div", { className: "spd-mobile-sel-bar", role: "region", "aria-label": `Selected item: ${s.getDisplayName(v)}`, children: [
        /* @__PURE__ */ e.jsxs("button", { type: "button", className: "spd-mobile-sel-info", onClick: Nn, "aria-label": `Show details for ${s.getDisplayName(v)}`, children: [
          /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx(Re, { item: v, displayColor: s.getItemDisplayColor(v), size: 24 }) }),
          /* @__PURE__ */ e.jsxs("span", { className: "spd-mobile-sel-text", children: [
            /* @__PURE__ */ e.jsx("strong", { className: "spd-rar-name", style: es(v), children: s.getDisplayName(v) }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              In(v),
              " · Details ▴"
            ] })
          ] })
        ] }),
        Xe && Xe.kind !== "none" && /* @__PURE__ */ e.jsxs(
          "button",
          {
            type: "button",
            className: "spd-btn spd-btn-accent",
            disabled: Qs,
            onClick: () => Ns(v, oe),
            children: [
              /* @__PURE__ */ e.jsx(w, { name: Xe.iconName, size: 14 }),
              " ",
              Xe.label
            ]
          }
        )
      ] }),
      /* @__PURE__ */ e.jsx("div", { ref: xa, className: `spd-inv-right ${As ? "spd-sheet-open" : "spd-sheet-closed"}`, children: v ? /* @__PURE__ */ e.jsxs("div", { className: "spd-inspector", style: es(v), children: [
        /* @__PURE__ */ e.jsxs("button", { type: "button", className: "spd-btn spd-sheet-close", ref: vn, onClick: na, children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: "←" }),
          " Back to backpack"
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "tw-inspect-scroll", children: [
          /* @__PURE__ */ e.jsx(
            Un,
            {
              engine: s,
              item: v,
              worn: oe,
              evaluation: S,
              price: { label: "Worth", gold: Ss(v) },
              copies: Fs?.count,
              quickslot: ba(v.id),
              coop: !!t,
              showUpgrade: L?.kind === "upgrade" || c.inventory.some((n) => n.templateId === "scroll_upgrade"),
              keyNote: v.category === "key" ? Lt(v, s.state.currentDepth) : ""
            }
          ),
          !s.isItemIdentified(v) && /* @__PURE__ */ e.jsxs("div", { className: "spd-id-note-box", children: [
            /* @__PURE__ */ e.jsxs("label", { className: "spd-hint-line", style: { display: "block", marginBottom: 4 }, children: [
              /* @__PURE__ */ e.jsx(w, { name: "journal", size: 14 }),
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
          !L && /* @__PURE__ */ e.jsxs("div", { className: "tw-more", children: [
            !oe && K && !ks && /* @__PURE__ */ e.jsxs("div", { className: "tw-more-row", children: [
              /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: !!v.locked, onClick: () => Vs(v.id, "drop"), children: [
                "Swap for ",
                s.getDisplayName(K)
              ] }),
              !os(v) && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => Vs(v.id, "salvage"), children: [
                "Swap, salvage this (+",
                $s(v),
                "g)"
              ] })
            ] }),
            /* @__PURE__ */ e.jsxs("div", { className: "tw-more-row has-ask", children: [
              !oe && G === v.id && !os(v) && /* @__PURE__ */ e.jsxs("div", { className: "tw-ask-pop", role: "group", "aria-label": "Salvage this?", "data-testid": "salvage-ask", children: [
                /* @__PURE__ */ e.jsx($o, { item: v, hero: c, merchant: s.getFloor().merchant?.kind, coop: !!t }),
                /* @__PURE__ */ e.jsxs("div", { className: "tw-ask-acts", children: [
                  /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => ae(null), children: "Keep it" }),
                  /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-ghost-danger", onClick: () => da([v.id]), children: [
                    "Salvage (+",
                    $s(v),
                    "g",
                    Kn(v),
                    ")"
                  ] })
                ] })
              ] }),
              oe && v.templateId === "mages_staff" && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => ia(v), children: [
                /* @__PURE__ */ e.jsx(w, { name: "rotateLeft", size: 14 }),
                " Unequip"
              ] }),
              !oe && (v.category === "potion" || v.category === "seed") && /* @__PURE__ */ e.jsxs(
                "button",
                {
                  className: "spd-btn",
                  onClick: () => {
                    l(v.id), a();
                  },
                  children: [
                    /* @__PURE__ */ e.jsx(w, { name: "target", size: 14 }),
                    " Throw"
                  ]
                }
              ),
              !oe && v.category === "food" && /* @__PURE__ */ e.jsxs(
                "button",
                {
                  className: "spd-btn",
                  title: `Render it into lamp oil instead of eating it (+${Pa(v.templateId)} oil, ${Ul} turns).`,
                  onClick: () => {
                    t ? t({ type: "render_food", itemId: v.id }) : s.renderFood(v.id), d();
                  },
                  children: [
                    /* @__PURE__ */ e.jsx(w, { name: "torch", size: 14 }),
                    " Render into oil (+",
                    Pa(v.templateId),
                    ")"
                  ]
                }
              ),
              !oe && v.category === "wand" && !!v.maxCharges && !s.getFloor().plainSenses && !jt(c, v) && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsxs(
                  "button",
                  {
                    className: "spd-btn",
                    "data-testid": "attune-wand",
                    disabled: !!$n,
                    title: "Let this wand gather charge in place of another",
                    onClick: () => te({ type: "attune_wand", itemId: v.id }, () => s.attuneWand(v.id)),
                    children: [
                      /* @__PURE__ */ e.jsx(w, { name: "bolt", size: 14 }),
                      " Attune"
                    ]
                  }
                ),
                $n && /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: $n })
              ] }),
              !oe && v.category === "wand" && c.equipment.weapon?.templateId === "mages_staff" && v.templateId.startsWith("wand_") && /* @__PURE__ */ e.jsxs(
                "button",
                {
                  className: "spd-btn",
                  onClick: () => {
                    t ? t({ type: "imbue_staff", itemId: v.id }) : s.imbueStaff(v.id), de(c.equipment.weapon?.id ?? null), d();
                  },
                  children: [
                    /* @__PURE__ */ e.jsx(w, { name: "spark", size: 14 }),
                    " Imbue Staff"
                  ]
                }
              ),
              !oe && we && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsxs(
                  "button",
                  {
                    className: "spd-btn spd-btn-accent",
                    disabled: !!Is(v),
                    title: Is(v) ?? void 0,
                    onClick: () => {
                      t ? t({ type: "sell_item", itemId: v.id }) : (s.sellItem(v.id), d());
                    },
                    children: [
                      /* @__PURE__ */ e.jsx(w, { name: "gold", size: 14 }),
                      " Sell 1 (+",
                      _t(v, s.getFloor().merchant?.kind),
                      "g)"
                    ]
                  }
                ),
                Is(v) && /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: Is(v) })
              ] }),
              !oe && v.stackable && v.category !== "key" && !v.locked && /* @__PURE__ */ e.jsx(
                "button",
                {
                  className: "spd-btn",
                  title: "Leave it here and mark the spot on your map, to come back for",
                  onClick: () => Sn(v, !0),
                  children: "Stash here"
                }
              ),
              !oe && !os(v) && /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${G === v.id ? "active" : ""}`, "aria-expanded": G === v.id, onClick: () => ae(G === v.id ? null : v.id), title: "Break it down for 40% of its sale price. Works anywhere.", children: [
                /* @__PURE__ */ e.jsx(w, { name: "salvage", size: 14 }),
                " Salvage"
              ] })
            ] }),
            ps(v) || !v.stackable || v.locked || v.favorite || v.junk ? /* @__PURE__ */ e.jsxs("div", { className: "tw-more-row", role: "group", "aria-label": "Marks", children: [
              /* @__PURE__ */ e.jsxs("button", { className: `spd-chip-btn ${v.locked ? "active" : ""}`, "aria-pressed": !!v.locked, onClick: () => ws(v, "locked"), title: "Protected items are never sold, dropped or salvaged.", children: [
                /* @__PURE__ */ e.jsx(w, { name: "lock", size: 13 }),
                " ",
                v.locked ? "Protected" : "Protect"
              ] }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-chip-btn ${v.favorite ? "active" : ""}`, "aria-pressed": !!v.favorite, onClick: () => ws(v, "favorite"), title: "Favourites sort first and are kept out of bulk sales.", children: "★ Favourite" }),
              !oe && /* @__PURE__ */ e.jsxs("button", { className: `spd-chip-btn ${v.junk ? "active" : ""}`, "aria-pressed": !!v.junk, disabled: !!v.locked, onClick: () => ws(v, "junk"), title: "Junk is offered by the merchant's Sell all junk.", children: [
                /* @__PURE__ */ e.jsx(w, { name: "trash", size: 13 }),
                " Junk"
              ] })
            ] }) : null,
            ma && /* @__PURE__ */ e.jsxs("div", { className: "spd-qs-pin-bar", children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Quick slot" }),
              /* @__PURE__ */ e.jsx("div", { className: "spd-qs-pin-btns", children: [0, 1, 2, 3].map((n) => {
                const g = c.quickslots[n] === v.id;
                return /* @__PURE__ */ e.jsx(
                  "button",
                  {
                    className: `spd-qs-pin-btn ${g ? "active" : ""}`,
                    "aria-pressed": g,
                    "aria-label": g ? `Unpin from quickslot ${n + 1}` : `Pin to quickslot ${n + 1}`,
                    title: g ? `Unpin from Quickslot ${n + 1}` : `Pin to Quickslot ${n + 1} (Key ${n + 1})`,
                    onClick: () => oa(n, v.id),
                    children: n + 1
                  },
                  n
                );
              }) })
            ] })
          ] })
        ] }),
        !L && /* @__PURE__ */ e.jsxs("div", { className: "tw-cta spd-inspector-actions", children: [
          Xe && Xe.kind !== "none" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: "spd-btn spd-btn-accent spd-btn-primary-cta",
                disabled: Qs,
                "aria-describedby": Qs ? "spd-item-action-reason" : void 0,
                onClick: () => Ns(v, oe),
                children: [
                  /* @__PURE__ */ e.jsx(w, { name: Xe.iconName, size: 15 }),
                  /* @__PURE__ */ e.jsx("span", { children: Xe.label })
                ]
              }
            ),
            Qs && /* @__PURE__ */ e.jsx("span", { id: "spd-item-action-reason", className: "spd-hint-line", children: "No charges left" })
          ] }),
          !oe && /* @__PURE__ */ e.jsxs(
            "button",
            {
              className: "spd-btn",
              disabled: !!v.locked,
              title: v.locked ? "Protected: take the protection off to drop it." : void 0,
              onClick: () => Sn(v),
              children: [
                /* @__PURE__ */ e.jsx(w, { name: "trash", size: 14 }),
                " Drop"
              ]
            }
          )
        ] })
      ] }) : /* @__PURE__ */ e.jsxs("div", { className: "spd-inspector-empty", children: [
        /* @__PURE__ */ e.jsx("div", { style: { opacity: 0.55 }, children: /* @__PURE__ */ e.jsx(w, { name: "bag", size: 28 }) }),
        /* @__PURE__ */ e.jsx("div", { children: "Select an item to inspect its stats, compare gear, or use it." })
      ] }) })
    ] })
  ] }) });
}, yo = ({ engine: s, onCoopCommand: a, onClose: l, onRefresh: i }) => {
  const t = (d) => s.state.hero.inventory.filter((o) => o.templateId === d).reduce((o, c) => o + c.quantity, 0);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (d) => d.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(w, { name: "potion", size: 20 }),
        " Alchemy Pot"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx(w, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: mt.map((d) => {
      const o = {};
      d.ingredients.forEach((p) => o[p] = (o[p] ?? 0) + 1);
      const c = Object.entries(o).every(([p, m]) => t(p) >= m);
      return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }, children: [
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("strong", { children: d.name }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: d.description }),
          /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
            "Needs: ",
            Object.entries(o).map(([p, m]) => `${Ke[p]?.name ?? p} (${t(p)}/${m})`).join(", ")
          ] })
        ] }),
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-accent",
            disabled: !c,
            onClick: () => {
              a ? a({ type: "brew_recipe", recipeId: d.id }) : (s.brewRecipe(d.id), i());
            },
            children: "Brew"
          }
        )
      ] }, d.id);
    }) })
  ] }) });
}, vo = ({ engine: s, shrine: a, onClose: l, onRefresh: i, onCoopAccept: t }) => {
  const d = mi[a.kind], o = s.state.hero, c = Math.max(4, Math.round(o.maxHp * 0.25)), p = a.kind === "blood" ? o.hp > c : a.kind === "greed" ? o.gold >= Fn(s.getFloor().depth) : !0, m = Fn(s.getFloor().depth), h = Fn(s.getFloor().depth, !0), x = (f) => {
    t ? t(a.id, f) : s.activateShrine(a.id, f), i(), l();
  };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end", onClick: (f) => f.stopPropagation(), style: { maxWidth: 420 }, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", style: { width: "100%" }, children: [
      /* @__PURE__ */ e.jsxs("h3", { style: { margin: 0, color: d.color }, children: [
        d.icon,
        " ",
        d.name
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx(w, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { style: { margin: 0, fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: d.desc }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { width: "100%", textAlign: "left", borderColor: d.color }, children: [
      /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)", marginBottom: 4 }, children: [
        /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--blood-hi)" }, children: "Offering:" }),
        " ",
        a.kind === "blood" ? `${c} HP (25% Max HP)` : a.kind === "greed" ? `${m}g (you carry ${o.gold}g)` : d.costLabel
      ] }),
      /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)" }, children: [
        /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--venom-hi)" }, children: "Blessing / Outcome:" }),
        " ",
        d.rewardLabel
      ] }),
      a.kind === "greed" && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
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
          disabled: !p,
          onClick: () => x(!1),
          children: p ? `${d.icon} ${a.kind === "greed" ? `Offer ${m}g` : "Accept Trade"}` : a.kind === "greed" ? `Need ${m - o.gold}g more` : "Cannot Afford Offering"
        }
      ),
      a.kind === "greed" && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", disabled: o.gold < h, title: "Identified weapon or armor, Epic or better", onClick: () => x(!0), children: o.gold < h ? `Grand offering: ${h}g` : `Grand offering · ${h}g` }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: l, children: "Leave Shrine" })
    ] })
  ] }) });
}, ko = ({ offer: s, onUse: a, onPast: l, onClose: i }) => s ? /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: i, "data-testid": "station-prompt", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end", role: "alertdialog", "aria-modal": "true", "aria-labelledby": "spd-station-title", onClick: (t) => t.stopPropagation(), style: { maxWidth: 440 }, children: [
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
    /* @__PURE__ */ e.jsx("button", { className: "spd-btn", autoFocus: !0, onClick: i, children: "Leave it" }),
    /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => {
      l(), i();
    }, children: "Step past" }),
    /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !!s.short, title: s.short, onClick: () => {
      a(), i();
    }, children: s.short ?? s.action })
  ] })
] }) }) : null, No = ({ engine: s, challengeId: a, onClose: l, onRefresh: i }) => {
  const t = s.getChallengeBargain(a);
  if (!t) return null;
  const d = s.state.hero, { champion: o, rewardItem: c } = t, p = c ? c.category === "weapon" ? d.equipment.weapon : d.equipment.armor : void 0, m = (h) => h.category === "weapon" ? `${h.minDmg ?? 0}-${h.maxDmg ?? 0} dmg, tier ${h.tier ?? 1}, +${h.level}` : `${h.minDr ?? 0}-${h.maxDr ?? 0} armor, tier ${h.tier ?? 1}, +${h.level}`;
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
        /* @__PURE__ */ e.jsx(w, { name: "close", size: 14 }),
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
      o && /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: [
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx(w, { name: "sword", size: 14 }),
          " ",
          /* @__PURE__ */ e.jsx("strong", { children: o.name }),
          ": ",
          o.hp,
          " HP, hits for ",
          o.minDmg,
          "-",
          o.maxDmg
        ] }),
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx(w, { name: "spark", size: 14 }),
          " ",
          o.tell
        ] }),
        /* @__PURE__ */ e.jsxs("div", { style: { color: d.hp < o.hp ? "var(--blood-hi)" : "var(--venom-hi)" }, children: [
          /* @__PURE__ */ e.jsx(w, { name: "heart", size: 14 }),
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
      c && /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: [
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx(w, { name: "crown", size: 14 }),
          " ",
          /* @__PURE__ */ e.jsx("strong", { children: s.getDisplayName(c) }),
          ": ",
          m(c)
        ] }),
        /* @__PURE__ */ e.jsxs("div", { style: { color: "var(--bone-2)" }, children: [
          "Now wearing: ",
          p ? `${s.getDisplayName(p)} (${m(p)})` : "nothing"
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
            s.acceptChallenge(a), i(), l();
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
}, wo = ({ engine: s, onCoopCommand: a, onClose: l, onRefresh: i }) => {
  const t = s.state.hero, [d, o] = k.useState(null), c = k.useRef(0), p = ie[t.heroClass], m = p.subclasses.find((h) => h.id === t.subclass);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal tw-sheet", role: "dialog", "aria-label": "Character sheet", onClick: (h) => h.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(w, { name: Yn(t.heroClass), size: 22 }),
        " ",
        m ? m.name : p.name,
        ", level ",
        t.level
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx(w, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("dl", { className: "tw-statgrid", children: [
      ["heart", "Health", `${t.hp}/${t.maxHp}`],
      ["shield", "Shield", `${t.shield}/${t.maxShield}`],
      ["strength", "Strength", t.strength],
      ["target", "Accuracy", t.attackSkill],
      ["move", "Evasion", t.defenseSkill],
      ["skull", "Kills", t.kills]
    ].map(([h, x, f]) => /* @__PURE__ */ e.jsxs("div", { children: [
      /* @__PURE__ */ e.jsx(w, { name: h, size: 18 }),
      /* @__PURE__ */ e.jsx("dt", { children: x }),
      /* @__PURE__ */ e.jsx("dd", { children: f })
    ] }, x)) }),
    /* @__PURE__ */ e.jsxs("h4", { children: [
      "Subclass ",
      /* @__PURE__ */ e.jsx("small", { children: t.subclass !== "none" ? m?.name : t.level >= 3 ? "Choose one; it is for the whole run" : "You choose at level 3" })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-two", children: p.subclasses.map((h) => /* @__PURE__ */ e.jsxs("div", { className: `spd-inspect-box ${t.subclass === h.id ? "tw-chosen" : ""}`, children: [
      /* @__PURE__ */ e.jsx("strong", { children: h.name }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: h.desc }),
      t.subclass === "none" && t.level >= 3 && /* @__PURE__ */ e.jsx(
        "button",
        {
          className: `spd-btn ${d === h.id ? "spd-btn-accent" : ""}`,
          "data-path": h.id,
          onClick: () => {
            if (d !== h.id) {
              o(h.id), c.current = performance.now();
              return;
            }
            performance.now() - c.current < Pt || (a ? a({ type: "choose_subclass", subclassId: h.id }) : (s.chooseSubclass(h.id), i()));
          },
          children: d === h.id ? `Yes, ${h.name} for this run` : `Choose ${h.name}`
        }
      )
    ] }, h.id)) }),
    /* @__PURE__ */ e.jsxs("h4", { children: [
      "Relics ",
      /* @__PURE__ */ e.jsxs("small", { children: [
        (t.runRelics ?? []).length,
        " of ",
        kt(t),
        " carried"
      ] })
    ] }),
    (t.runRelics ?? []).length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", style: { margin: "0 0 8px" }, children: "Each boss you defeat offers a choice of three relics. Each one helps and costs." }) : /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 6, marginBottom: 8 }, "data-testid": "hero-relics", children: (t.runRelics ?? []).map((h) => {
      const x = Hs.get(h);
      return x ? /* @__PURE__ */ e.jsxs("div", { className: "spd-path-card", children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          x.icon,
          " ",
          x.name
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-up", children: "▲" }),
          " ",
          x.up
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-down", children: "▼" }),
          " ",
          x.down
        ] })
      ] }, h) : null;
    }) }),
    t.bargain && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsxs("h4", { children: [
        "Bargain ",
        /* @__PURE__ */ e.jsx("small", { children: t.bargain.deep ? "for good" : "until the Lender comes back" })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-path-card", style: { marginBottom: 8 }, "data-testid": "hero-bargain", children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          Cs[t.bargain.id].icon,
          " ",
          Cs[t.bargain.id].name
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-up", children: "▲" }),
          " ",
          t.bargain.deep ? Cs[t.bargain.id].deepUp : Cs[t.bargain.id].up
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-down", children: "▼" }),
          " ",
          t.bargain.deep ? Cs[t.bargain.id].deepDown : Cs[t.bargain.id].down
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("h4", { children: [
      "Talent paths ",
      /* @__PURE__ */ e.jsx("small", { children: t.talentPoints > 0 ? `${t.talentPoints} point${t.talentPoints === 1 ? "" : "s"} to spend` : "A point comes with each level" })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", style: { margin: "0 0 8px" }, children: "Each path opens tier by tier: one rank in a tier unlocks the next. You can finish only one path: its last tier closes the last tier of the others. Keystones come at levels 6 and 12: pick one of two." }),
    (() => {
      const h = (b) => {
        a ? a({ type: "spend_talent", talentId: b }) : (s.spendTalentPoint(b), i());
      }, x = (b, u, T, F, B) => {
        const O = t.talents[b] ?? 0, y = vt(b), C = Ri(t, b), A = O > 0;
        return /* @__PURE__ */ e.jsxs(
          "div",
          {
            className: `spd-path-node${A ? " is-owned" : ""}${!C && !A ? " is-locked" : ""}`,
            children: [
              /* @__PURE__ */ e.jsxs("div", { style: { minWidth: 0 }, children: [
                /* @__PURE__ */ e.jsxs("strong", { children: [
                  /* @__PURE__ */ e.jsx("span", { className: "spd-path-tier", children: F }),
                  " ",
                  u,
                  " ",
                  y > 1 ? `${O}/${y}` : A ? "· learned" : ""
                ] }),
                /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: T }),
                !C && !A && B && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line spd-path-lock", children: [
                  /* @__PURE__ */ e.jsx(w, { name: "lock", size: 12 }),
                  " ",
                  B
                ] })
              ] }),
              O < y && C && t.talentPoints > 0 && /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", "aria-label": `Learn ${u}`, onClick: () => h(b), children: "Learn" })
            ]
          },
          b
        );
      }, f = ui[t.heroClass] ?? [], I = xi(t);
      return /* @__PURE__ */ e.jsxs("div", { className: "tw-paths", children: [
        f.map((b) => {
          const u = p.talents.find((T) => T.id === b.tiers[0]);
          return /* @__PURE__ */ e.jsxs("div", { className: "spd-path-card", children: [
            /* @__PURE__ */ e.jsxs("div", { className: "spd-path-head", children: [
              /* @__PURE__ */ e.jsx("strong", { children: b.name }),
              " ",
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: b.blurb })
            ] }),
            x(b.tiers[0], u?.name ?? b.tiers[0], u?.desc ?? "", "I", ""),
            x(b.tiers[1].id, b.tiers[1].name, b.tiers[1].desc, "II", `Needs a rank of ${u?.name ?? "tier I"}`),
            x(b.tiers[2].id, b.tiers[2].name, b.tiers[2].desc, "III", I && I.id !== b.id ? `Closed: you finished ${I.name}` : `Needs ${b.tiers[1].name}`)
          ] }, b.id);
        }),
        [6, 12].map((b) => /* @__PURE__ */ e.jsxs("div", { className: "spd-path-card spd-path-keystones", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "spd-path-head", children: [
            /* @__PURE__ */ e.jsxs("strong", { children: [
              "Keystone · level ",
              b
            ] }),
            " ",
            /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Choose one; the other closes." })
          ] }),
          gi.filter((u) => u.level === b).map(
            (u) => x(u.id, u.name, u.desc, "★", t.level < b ? `Reach level ${b}` : "You chose the other keystone")
          )
        ] }, b))
      ] });
    })()
  ] }) });
}, Co = ({ engine: s, onCoopCommand: a, onClose: l, onRefresh: i }) => {
  const t = s.getFloor().questNpc;
  if (!t) return null;
  const d = Gl[t.npcName], o = s.state.hero, c = {
    torchFuel: o.torchFuel ?? 450,
    hpRatio: o.hp / Math.max(1, o.maxHp),
    bossDown: Object.values(s.state.floors).some((h) => h && h.bossDefeated && h.region === s.getFloor().region)
  }, p = Yl(), m = d?.knows.find((h) => p.has(h.entry));
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (h) => h.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(w, { name: "chat", size: 20 }),
        " ",
        t.npcName
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx(w, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    d && /* @__PURE__ */ e.jsxs("div", { className: "spd-npc-voice", "data-testid": "npc-voice", children: [
      /* @__PURE__ */ e.jsx(Nr, { id: d.sigil, size: 20 }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-npc-epithet", children: d.epithet }),
      /* @__PURE__ */ e.jsxs("p", { className: "spd-npc-remark", children: [
        '"',
        Kl(d, c),
        '"'
      ] }),
      m && /* @__PURE__ */ e.jsxs("p", { className: "spd-npc-knows", children: [
        '"',
        m.line,
        '"'
      ] }),
      t.rewardClaimed && /* @__PURE__ */ e.jsx("p", { className: "spd-npc-secret", children: d.secret })
    ] }),
    t.accepted ? t.completed ? /* @__PURE__ */ e.jsxs("div", { children: [
      /* @__PURE__ */ e.jsx("p", { style: { fontSize: "var(--spd-fs-lg)", color: "var(--venom-hi)" }, children: _a(t) === "flawless" && !t.flawlessBroken ? '"Not a scratch on you! Both treasures are yours:"' : '"Thank you! Please choose one of my treasures:"' }),
      /* @__PURE__ */ e.jsxs("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }, children: [
        /* @__PURE__ */ e.jsxs(
          "button",
          {
            className: "spd-item-tile",
            onClick: () => {
              a ? a({ type: "quest_npc", rewardChoice: "weapon" }) : (s.interactQuestNpc("weapon"), i()), l();
            },
            children: [
              /* @__PURE__ */ e.jsxs("strong", { children: [
                /* @__PURE__ */ e.jsx(w, { name: "sword", size: 14 }),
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
              a ? a({ type: "quest_npc", rewardChoice: "armor" }) : (s.interactQuestNpc("armor"), i()), l();
            },
            children: [
              /* @__PURE__ */ e.jsxs("strong", { children: [
                /* @__PURE__ */ e.jsx(w, { name: "shield", size: 14 }),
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
        Aa(t),
        '"'
      ] }),
      _a(t) === "flawless" && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: t.flawlessBroken ? "The flawless prize is lost: slaying it still earns one reward." : "Untouched so far: both prizes are still on offer." })
    ] }) : /* @__PURE__ */ e.jsxs("div", { children: [
      /* @__PURE__ */ e.jsxs("p", { style: { fontSize: "var(--spd-fs-lg)", color: "#e2e8f0" }, children: [
        '"',
        t.prompt || "A foul creature stalks this floor... please slay it and I will reward you.",
        '"'
      ] }),
      /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", style: { fontSize: "var(--spd-fs-lg)" }, children: [
        "Goal: ",
        Aa(t)
      ] }),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          onClick: () => {
            a ? a({ type: "quest_npc" }) : (s.interactQuestNpc(), i());
          },
          children: "Accept Quest"
        }
      )
    ] })
  ] }) });
}, So = ({ picked: s }) => {
  const [a, l] = k.useState(() => wt()), [i, t] = k.useState(!1), d = (p) => {
    Fi(p), l(p);
  }, o = a.unlocked.includes(`kit_${s}`), c = !!a.altKits?.includes(s);
  return /* @__PURE__ */ e.jsxs("section", { className: "tw-hearth", "data-testid": "hearth-panel", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "tw-hearth-head", children: [
      /* @__PURE__ */ e.jsxs("h4", { children: [
        /* @__PURE__ */ e.jsx(w, { name: "torch", size: 18 }),
        " The Hearth"
      ] }),
      /* @__PURE__ */ e.jsxs("b", { children: [
        a.embers,
        " embers"
      ] }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "aria-expanded": i, onClick: () => t((p) => !p), "data-testid": "hearth-toggle", children: i ? "Close" : "Unlocks and trophies" })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Runs earn embers. Unlocks add new things to find; they never make the hero stronger. Daily runs and typed-in seeds don't use them." }),
    o && /* @__PURE__ */ e.jsxs("label", { className: "tw-hearth-kit", children: [
      /* @__PURE__ */ e.jsx(
        "input",
        {
          type: "checkbox",
          checked: c,
          onChange: () => d({ ...a, altKits: c ? (a.altKits ?? []).filter((p) => p !== s) : [...a.altKits ?? [], s] })
        }
      ),
      /* @__PURE__ */ e.jsxs("span", { children: [
        "Alternate kit: ",
        Ii.get(`kit_${s}`)?.desc.replace(/^Start with /, "")
      ] })
    ] }),
    i && /* @__PURE__ */ e.jsx("ul", { className: "tw-unlocks", children: Ti.map((p) => {
      const m = a.unlocked.includes(p.id), h = p.cost - a.embers;
      return /* @__PURE__ */ e.jsxs("li", { className: m ? "owned" : "", children: [
        /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsx("strong", { children: p.name }),
          /* @__PURE__ */ e.jsx("small", { children: p.desc })
        ] }),
        m ? /* @__PURE__ */ e.jsxs("em", { children: [
          /* @__PURE__ */ e.jsx(w, { name: "check", size: 14 }),
          " Unlocked"
        ] }) : /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "data-unlock": p.id, disabled: !Ei(a, p.id), onClick: () => d(Di(a, p.id)), children: h > 0 ? `${h} embers short` : `Unlock, ${p.cost}` })
      ] }, p.id);
    }) }),
    i && /* @__PURE__ */ e.jsx(zr, { save: a })
  ] });
};
function Kn(...s) {
  let a = 0, l = 0;
  for (const i of s) {
    const t = Nt(i);
    a += t.scrap, l += t.arcaneDust;
  }
  return `${a ? `, ${a} scrap` : ""}${l ? `, ${l} dust` : ""}`;
}
const $o = ({ item: s, hero: a, merchant: l, coop: i }) => {
  const t = i ? { scrap: 0, arcaneDust: 0 } : Nt(s), d = (a.salvageMaterials?.scrap ?? 0) + t.scrap, o = (a.salvageMaterials?.arcaneDust ?? 0) + t.arcaneDust;
  return /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", "data-testid": "salvage-compare", children: [
    "Salvage: ",
    $s(s),
    "g",
    i ? "" : Kn(s),
    ". ",
    Is(s) ? "No merchant will take it." : `Sold to a merchant: ${zs(s, l) * Math.max(1, s.quantity)}g.`,
    t.scrap > 0 && ` Scrap would stand at ${d}/${Ws} toward +1 on a weapon or armor${d >= Ws ? ": enough" : ""}.`,
    t.arcaneDust > 0 && ` Dust at ${o}/${qs} toward new affixes${o >= qs ? ": enough" : ""}.`
  ] });
}, Io = ({
  current: s,
  challenges: a = [],
  difficulty: l = "normal",
  ascensionLevel: i = 0,
  maxDepth: t = 25,
  achievements: d = [],
  origin: o,
  aids: c = [],
  cloak: p,
  onSelect: m,
  onStartDaily: h,
  onStartWeekly: x,
  onStartCode: f,
  classOnly: I = !1,
  onClose: b
}) => {
  const [u, T] = k.useState(s), [F, B] = k.useState(a), [O, y] = k.useState(l), [C, A] = k.useState(i), [R, X] = k.useState(Vl(t)), V = Ql(), [z, J] = k.useState(!1), [H, q] = k.useState(!1), [j, U] = k.useState(!1), [he, G] = k.useState(c), [ae, xe] = k.useState({}), re = ae.practice !== void 0 || !!ae.scenario, Ae = bt().deepestReached, ze = Jl(ae.practice), [L, Ie] = k.useState(""), [de, He] = k.useState(""), ue = de.trim() ? Ft(de) : null, pe = ue?.ok ? ue.setup : null, Ve = Xl(Zl(/* @__PURE__ */ new Date())), Te = ei(), _e = Xn(), as = ft(), Be = yt(as), Ne = k.useMemo(() => si(), []), Ue = ni(Ne), Qe = ai(Ne), [Fe, we] = k.useState(o && Qe.includes(o) ? o : void 0), Ce = !!Os(L), ge = Ce || re || H || F.includes("iron_expedition") ? void 0 : Fe, Oe = ($) => {
    B((Y) => Y.includes($) ? Y.filter((r) => r !== $) : [...Y, $]);
  }, ye = Math.round(
    F.reduce(($, Y) => $ + (Ms.find((r) => r.id === Y)?.scoreBonus ?? 0), 0) * 100
  ), te = Oa[Math.max(0, Math.min(5, C))], De = ie[u], Ge = V.includes(u), Ye = z && Ge, Je = () => {
    if (pe && f) {
      f(pe, u), b();
      return;
    }
    re ? m(ae.scenario ? ds.heroClass : u, [], O, 0, 25, !1, !1, Os(L) || void 0, ae) : m(u, F, O, C, H ? 25 : R, Ye, H, Os(L) || void 0, { ...j ? { mysteryConsumables: !0 } : {}, origin: ge, ...he.length ? { aids: he } : {} }), b();
  }, rs = pe ? `${Gn({ ...pe, heroClass: void 0 })} · seed ${pe.seed}` : re ? ze ? `Practice · ${Wn(ze)}` : ds.title : [
    H ? "Boss Rush" : R === 5 ? "Quick run" : R === 10 ? "Short run" : R === 15 ? "Medium run" : "Full descent",
    `${O === "hard" ? "Hard" : "Normal"}${C > 0 ? ` A${C}` : ""}`,
    Ye ? "Heroic" : "",
    ge ? bs.get(ge).name : "",
    j ? "Unlabelled" : "",
    ...on.filter(($) => he.includes($.id)).map(($) => $.name),
    ye > 0 ? `+${ye}% score` : "",
    Os(L) ? `seed ${Os(L)}` : ""
  ].filter(Boolean).join(" · ");
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: b, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-hero-select", role: "dialog", "aria-label": "Choose your hero", onClick: ($) => $.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsx("h3", { children: I ? "Switch hero" : "New run" }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: b, children: [
        /* @__PURE__ */ e.jsx(w, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-body", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-hs-step", children: "Hero" }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-hs-classes", role: "radiogroup", "aria-label": "Hero class", children: Object.keys(ie).map(($) => {
        const Y = ie[$], r = V.includes($), N = V.includes(`${$}:heroic`);
        return /* @__PURE__ */ e.jsxs(
          "button",
          {
            role: "radio",
            "aria-checked": $ === u,
            "data-testid": `class-${$}`,
            className: `spd-item-tile ${$ === u ? "selected" : ""}`,
            onClick: () => T($),
            onDoubleClick: () => I ? null : Je(),
            children: [
              /* @__PURE__ */ e.jsx(w, { name: Yn($), size: 28 }),
              /* @__PURE__ */ e.jsxs("strong", { children: [
                z && r ? `Heroic ${Y.name}` : Y.name,
                r && /* @__PURE__ */ e.jsx("small", { children: N ? "Won, and as Heroic" : "Won" })
              ] }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: z && !r ? "Win a run with this hero to open Heroic" : Y.tagline })
            ]
          },
          $
        );
      }) }),
      !I && Ue && /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-origin", "data-testid": "origins", children: [
        /* @__PURE__ */ e.jsxs("summary", { children: [
          "Origin",
          ge ? ` · ${bs.get(ge).name}` : " · As you are"
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-challenges", role: "radiogroup", "aria-label": "Origin", children: [
          /* @__PURE__ */ e.jsxs("label", { className: "tw-option", children: [
            /* @__PURE__ */ e.jsx("input", { type: "radio", name: "origin", checked: !ge, onChange: () => we(void 0) }),
            /* @__PURE__ */ e.jsxs("span", { children: [
              /* @__PURE__ */ e.jsx("b", { children: "As you are" }),
              /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Your class's own kit, and nothing owed." })
            ] })
          ] }),
          ti.map(($) => {
            const Y = Qe.includes($.id);
            return /* @__PURE__ */ e.jsxs("label", { className: `tw-option ${Y ? "" : "is-off"}`, children: [
              /* @__PURE__ */ e.jsx("input", { type: "radio", name: "origin", checked: ge === $.id, disabled: !Y || Ce || re || H || F.includes("iron_expedition"), onChange: () => we($.id) }),
              /* @__PURE__ */ e.jsxs("span", { children: [
                /* @__PURE__ */ e.jsx("b", { children: Y ? `${$.icon} ${$.name}` : "Not yet known" }),
                /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: Y ? `${$.gives} ${$.takes}` : $.hint })
              ] })
            ] }, $.id);
          })
        ] }),
        (Ce || F.includes("iron_expedition")) && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: Ce ? "A chosen seed starts everyone the same way." : "The Iron Expedition leaves origins behind." })
      ] }),
      !I && /* @__PURE__ */ e.jsx(So, { picked: u }),
      !I && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("div", { className: "spd-hs-step", children: "The descent" }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-run", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", children: [
            /* @__PURE__ */ e.jsx("strong", { children: "Length" }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-seg", children: [
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${!H && !re && R === 5 ? "spd-btn-accent" : ""}`, "aria-pressed": !H && !re && R === 5, onClick: () => {
                xe({}), q(!1), X(5);
              }, children: "Quick · 5 floors" }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${!H && !re && R === 10 ? "spd-btn-accent" : ""}`, "aria-pressed": !H && !re && R === 10, onClick: () => {
                xe({}), q(!1), X(10);
              }, children: "Short · 10 floors" }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${!H && !re && R === 15 ? "spd-btn-accent" : ""}`, "aria-pressed": !H && !re && R === 15, onClick: () => {
                xe({}), q(!1), X(15);
              }, children: "Medium · 15 floors" }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${!H && !re && R === 25 ? "spd-btn-accent" : ""}`, "aria-pressed": !H && !re && R === 25, onClick: () => {
                xe({}), q(!1), X(25);
              }, children: _e ? "Full · 25 floors" : "Full descent" }),
              /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${H ? "spd-btn-accent" : ""}`, "aria-pressed": H, onClick: () => {
                xe({}), q(!0);
              }, children: [
                /* @__PURE__ */ e.jsx(w, { name: "sword", size: 14 }),
                " Boss Rush"
              ] })
            ] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: H ? _e ? "The five bosses back to back, picking 1 of 3 items before each (~10–15 min)." : "Consecutive guardians, picking 1 of 3 items before each (~10–15 min)." : R === 5 ? "One region and one boss, ~10–15 min, +50% XP; the Crown waits on Floor 5." : R === 10 ? "3 bosses, ~20–30 min, +35% XP; the Crown waits on Floor 10." : R === 15 ? "3 regions, a boss every 5th floor, ~35–45 min, +15% XP; the Crown waits on Floor 15." : _e ? "5 regions, a boss every 5th floor, ~55–75 min." : "Descend into the unknown depths until the expedition reaches its end (~55–75 min)." }),
            Ue && /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-trials", open: re || void 0, children: [
              /* @__PURE__ */ e.jsx("summary", { children: "Practice and scenarios" }),
              /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-seg", role: "group", "aria-label": "Boss practice", children: [
                li.map(($) => {
                  const Y = ii(Ae, $.stage), r = ae.practice === $.stage;
                  return /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-sm ${r ? "spd-btn-accent" : ""}`, "aria-pressed": r, disabled: !Y, title: Y ? void 0 : "Reach this guardian in a run to practise it", onClick: () => {
                    q(!1), xe(r ? {} : { practice: $.stage });
                  }, children: Y ? Wn($) : "Not yet met" }, $.stage);
                }),
                /* @__PURE__ */ e.jsxs("button", { className: `spd-btn spd-btn-sm ${ae.scenario ? "spd-btn-accent" : ""}`, "aria-pressed": !!ae.scenario, onClick: () => {
                  q(!1), xe(ae.scenario ? {} : { scenario: "one_ember" });
                }, children: [
                  ds.icon,
                  " ",
                  ds.title
                ] })
              ] }),
              /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
                ae.scenario ? `${ds.goal} Sword and leather armor.` : ze ? "A fixed kit and level for this fight." : "Fight a guardian you have met, or play a one-idea challenge.",
                " Nothing here counts toward your record."
              ] })
            ] })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", children: [
            /* @__PURE__ */ e.jsx("strong", { children: "Difficulty" }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-seg", children: [
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${O === "normal" ? "spd-btn-accent" : ""}`, "aria-pressed": O === "normal", onClick: () => y("normal"), children: "Normal" }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${O === "hard" ? "spd-btn-accent" : ""}`, "aria-pressed": O === "hard", onClick: () => y("hard"), children: "Hard" })
            ] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: ri[O] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hs-seg", children: Oa.map(($) => {
              const Y = $.level > Te;
              return /* @__PURE__ */ e.jsxs(
                "button",
                {
                  disabled: Y,
                  className: `spd-btn spd-btn-sm ${C === $.level ? "spd-btn-accent" : ""}`,
                  onClick: () => A($.level),
                  title: Y ? `Win Ascension ${$.level - 1} to unlock` : $.rule,
                  children: [
                    Y && /* @__PURE__ */ e.jsx(w, { name: "lock", size: 12 }),
                    $.level === 0 ? "Plain" : `A${$.level}`
                  ]
                },
                $.level
              );
            }) }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
              /* @__PURE__ */ e.jsx("strong", { children: te.name }),
              ": ",
              te.rule,
              " (score ×",
              te.scoreMult.toFixed(2),
              ")"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-more", "data-testid": "run-aids", open: he.length > 0 || void 0, children: [
          /* @__PURE__ */ e.jsxs("summary", { children: [
            "Aids ",
            /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: he.length ? on.filter(($) => he.includes($.id)).map(($) => $.name).join(", ") : "Make the dungeon gentler" })
          ] }),
          on.map(($) => /* @__PURE__ */ e.jsxs("label", { className: "tw-option", children: [
            /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: he.includes($.id), onChange: (Y) => G((r) => Y.target.checked ? [...r, $.id] : r.filter((N) => N !== $.id)) }),
            /* @__PURE__ */ e.jsxs("span", { children: [
              /* @__PURE__ */ e.jsx("b", { children: $.name }),
              /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: $.desc })
            ] })
          ] }, $.id)),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Fixed for the whole run. It counts like any other, but opens no Ascension level." })
        ] }),
        Ue && /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-more", children: [
          /* @__PURE__ */ e.jsxs("summary", { children: [
            "Extras ",
            /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "Heroic, seed, challenges",
              ye > 0 ? ` · +${ye}% score` : ""
            ] })
          ] }),
          /* @__PURE__ */ e.jsxs("label", { className: "tw-option", children: [
            /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: z, disabled: V.length === 0, onChange: ($) => J($.target.checked) }),
            /* @__PURE__ */ e.jsxs("span", { children: [
              /* @__PURE__ */ e.jsx("b", { children: "Heroic" }),
              " 3/4 max HP and no starting potions, for ×1.5 score.",
              " ",
              V.length === 0 ? "Win a run to open it, hero by hero." : "Only heroes you have won with can go Heroic."
            ] })
          ] }),
          /* @__PURE__ */ e.jsxs("label", { className: "tw-option", children: [
            /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: j, onChange: ($) => U($.target.checked) }),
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
                value: L,
                onChange: ($) => Ie($.target.value),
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
              /* @__PURE__ */ e.jsx("span", { style: { fontSize: "var(--spd-fs-sm)", color: "var(--gold-hi)", fontWeight: 700 }, children: ye > 0 ? `+${ye}% score · +${Math.round(F.length * oi * 100)}% embers` : "Standard Run" })
            ] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hs-challenges", children: Ms.map(($) => {
              if (!di($.id, Ne))
                return /* @__PURE__ */ e.jsxs("div", { className: "tw-option is-off", children: [
                  /* @__PURE__ */ e.jsx(w, { name: "lock", size: 16 }),
                  /* @__PURE__ */ e.jsxs("span", { children: [
                    /* @__PURE__ */ e.jsx("b", { children: "An omen not yet read" }),
                    /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: ci[$.id].hint })
                  ] })
                ] }, $.id);
              const Y = F.includes($.id) ? null : hi(F, $.id);
              return /* @__PURE__ */ e.jsxs("label", { title: Y?.why, className: `tw-option ${Y ? "is-off" : ""}`, children: [
                /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: F.includes($.id), disabled: !!Y, onChange: () => Oe($.id) }),
                /* @__PURE__ */ e.jsxs("span", { children: [
                  /* @__PURE__ */ e.jsxs("b", { children: [
                    $.icon,
                    " ",
                    $.name
                  ] }),
                  /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: Y ? `Can't combine with ${Ms.find((r) => r.id === Y.other)?.name}: ${Y.why}` : $.desc })
                ] })
              ] }, $.id);
            }) })
          ] }),
          p && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 10 }, children: [
            /* @__PURE__ */ e.jsx("strong", { children: "Cloak" }),
            " ",
            /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Looks only." }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-cloaks", role: "group", "aria-label": "Cloak colour", style: { marginTop: 6 }, children: [
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-sm ${La(p.id, d) ? "" : "spd-btn-accent"}`, "aria-pressed": !La(p.id, d), onClick: () => p.onPick("default"), children: "Plain" }),
              pi.filter(($) => d.includes($.requiresAchievement)).map(($) => /* @__PURE__ */ e.jsxs("button", { className: `spd-btn spd-btn-sm ${p.id === $.id ? "spd-btn-accent" : ""}`, "aria-pressed": p.id === $.id, onClick: () => p.onPick($.id), children: [
                /* @__PURE__ */ e.jsx("span", { className: "spd-cloak-dot", style: { background: $.tintHex } }),
                $.name
              ] }, $.id))
            ] })
          ] })
        ] })
      ] }),
      !I && f && /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-more", "data-testid": "run-code", children: [
        /* @__PURE__ */ e.jsxs("summary", { children: [
          "Run code ",
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Play a run somebody shared" })
        ] }),
        /* @__PURE__ */ e.jsx(
          "input",
          {
            type: "text",
            value: de,
            onChange: ($) => He($.target.value),
            placeholder: "TW2|…",
            autoComplete: "off",
            spellCheck: !1,
            "aria-label": "Run code",
            style: { width: "100%", marginTop: 6 }
          }
        ),
        ue && !ue.ok && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line spd-warn", role: "alert", children: ue.why }),
        pe && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", role: "status", style: { marginTop: 6 }, children: [
          /* @__PURE__ */ e.jsxs("strong", { children: [
            "Seed ",
            pe.seed
          ] }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: Gn(pe) }),
          ue?.ok && ue.notes.map(($) => /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: $ }, $)),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Start run plays exactly this, whatever is chosen above. It fills the journal and the archive but earns no embers or Ascension." })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-footer", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-summary", children: [
        /* @__PURE__ */ e.jsxs("b", { children: [
          /* @__PURE__ */ e.jsx(w, { name: Yn(pe?.heroClass ?? (ae.scenario ? ds.heroClass : u)), size: 16 }),
          " ",
          pe?.heroClass ? ie[pe.heroClass].name : ae.scenario ? ie[ds.heroClass].name : Ye && !re ? `Heroic ${De.name}` : De.name
        ] }),
        !I && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          " ",
          rs
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-actions", children: [
        !I && h && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            title: `Daily Dungeon ${as}: shared seed for everyone today. ${Be.length > 0 ? `Best: Floor ${Be[0].depth} in ${Be[0].turns} turns` : "No attempts yet today."}`,
            onClick: () => {
              h(u), b();
            },
            children: "Daily"
          }
        ),
        !I && x && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            title: `Weekly Expedition: one shared seed all week, normal difficulty, no Hearth unlocks; verified board. This week: ${Ve.name}. ${Ve.line}`,
            onClick: () => {
              x(u), b();
            },
            children: Ve.omens.length ? `Weekly ${Ve.icon}` : "Weekly"
          }
        ),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", "data-testid": "start-run", onClick: Je, children: I ? `Switch to ${De.name}` : "Start run" })
      ] })
    ] })
  ] }) });
}, To = ({ engine: s, history: a, achievements: l, onClose: i, onReplaySeed: t, openInscriptions: d = !1, openTab: o }) => {
  const [c, p] = k.useState(o ?? "bestiary"), [m] = k.useState(Qn), [h, x] = k.useState(d), [f, I] = k.useState(""), b = ji(), u = bi(), T = s.getFloor(), F = T.inscription?.read ? T.inscription.entry : void 0, B = Pn.filter((j) => u.includes(j.id)).sort((j, U) => +(U.id === F) - +(j.id === F)), O = (/* @__PURE__ */ new Set([...b.enemies, ...s.state.discoveredEnemies])).size, y = Object.keys(js).length, C = fi(), A = yi(), R = ft(), X = yt(R), V = Xn(), z = bt(), J = u.filter((j) => vi.some((U) => U.id === j)).length + A.length, H = [.../* @__PURE__ */ new Set([...b.items, ...b.legendaries, ...s.state.identifiedTemplates, ...ki(s.state).items])], q = [
    { id: "bestiary", label: "Codex", count: `${O + B.length}/${y + Pn.length}` },
    { id: "items", label: "Items", count: `${H.filter((j) => Ke[j]).length}/${Object.keys(Ke).length}` },
    { id: "relics", label: "Relics", count: `${b.legendaries.length}/${nn.length}` },
    { id: "lore", label: "World", count: `${J}`, icon: /* @__PURE__ */ e.jsx(w, { name: "journal", size: 14 }) },
    { id: "fieldcraft", label: "Fieldcraft" },
    { id: "endings", label: "Endings", count: Object.keys(m.endings).length || void 0 },
    { id: "daily", label: "Daily", count: X.length },
    { id: "identified", label: "Identified", count: s.state.identifiedTemplates.length },
    { id: "achievements", label: "Badges", count: `${l.length}/${Ma.filter((j) => !j.hidden || l.includes(j.id)).length}`, icon: /* @__PURE__ */ e.jsx(w, { name: "crown", size: 14 }) },
    { id: "history", label: "Runs", count: a.length },
    { id: "stats", label: "Stats" }
  ];
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: i, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (j) => j.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(w, { name: "journal", size: 20 }),
        " Dungeon Journal"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: i, children: [
        /* @__PURE__ */ e.jsx(w, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-tabs spd-journal-tabs", role: "group", "aria-label": "Journal section", children: q.map(({ id: j, label: U, count: he, icon: G }) => /* @__PURE__ */ e.jsxs("button", { className: `tw-tab ${c === j ? "active" : ""}`, "aria-pressed": c === j, onClick: () => p(j), children: [
      G && /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: G }),
      U,
      he !== void 0 && /* @__PURE__ */ e.jsx("span", { className: "tw-tab-n", children: he })
    ] }, j)) }),
    c === "bestiary" && /* @__PURE__ */ e.jsxs("div", { className: "spd-codex-sections", role: "group", "aria-label": "Codex section", children: [
      /* @__PURE__ */ e.jsxs("button", { "aria-pressed": !h, onClick: () => x(!1), children: [
        "Creatures ",
        O,
        "/",
        y
      ] }),
      /* @__PURE__ */ e.jsxs("button", { "aria-pressed": h, onClick: () => x(!0), children: [
        "Inscriptions ",
        B.length,
        "/",
        Pn.length
      ] })
    ] }),
    c === "bestiary" && h && /* @__PURE__ */ e.jsxs("div", { className: "spd-world-list", "data-testid": "codex-inscriptions", children: [
      !B.length && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Look for a relief or plaque on a dungeon wall. Stand before it and read it to keep a copy here." }),
      B.map((j) => /* @__PURE__ */ e.jsx(wr, { entry: j, floor: T }, j.id))
    ] }),
    c === "bestiary" && !h && /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "The Codex remembers every creature you have met, in every run." }),
      /* @__PURE__ */ e.jsx(
        "input",
        {
          type: "search",
          "aria-label": "Search bestiary by creature, move, weakness, or resistance",
          placeholder: "Search bestiary (name, move, weakness, resistance)...",
          value: f,
          onChange: (j) => I(j.target.value)
        }
      ),
      O < y && !f && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "There are more down there. Meet one and it is written in here." }),
      Ot(f, { discovered: b.enemies, thisRun: s.state.discoveredEnemies, knowledge: (j, U) => Ct(j, U, m, s.state.chronicle) }).filter((j) => j.discovered).map((j) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
        /* @__PURE__ */ e.jsx("strong", { children: j.name }),
        j.metThisRun ? /* @__PURE__ */ e.jsx("small", { className: "tw-met", children: " met this run" }) : null,
        " ",
        j.known >= 2 && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          "HP ",
          j.hp,
          " · Dmg ",
          j.minDmg,
          "–",
          j.maxDmg,
          " · DR ",
          j.dr,
          " · XP ",
          j.exp
        ] }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: j.description }),
        (j.known === 1 || j.known === 2) && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: j.known === 1 ? "Beat one to learn its measure." : "Fight more of them, or walk out of one of its marked attacks, to learn its ways." }),
        j.known >= 3 && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("strong", { children: "Weak:" }),
          " ",
          j.weaknesses.join(", "),
          " · ",
          /* @__PURE__ */ e.jsx("strong", { children: "Resists:" }),
          " ",
          j.resistances.join(", ")
        ] }),
        j.known >= 2 && j.temper && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsxs("strong", { children: [
            j.temper.icon,
            " ",
            j.temper.label,
            ":"
          ] }),
          " ",
          j.temper.reads,
          " ",
          /* @__PURE__ */ e.jsx("em", { children: j.temper.beat })
        ] }),
        j.known >= 3 && j.move?.counter ? /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("strong", { children: "Move:" }),
          " ",
          j.move.icon,
          " ",
          j.move.name,
          ". ",
          j.move.text,
          " ",
          /* @__PURE__ */ e.jsx("em", { children: j.move.counter })
        ] }) : null
      ] }, j.kind))
    ] }),
    c === "items" && /* @__PURE__ */ e.jsx(io, { found: H }),
    c === "relics" && /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, "data-testid": "codex-relics", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Every legendary you have carried, every hidden chamber you have read in a wall, and how the guardians have fared against you." }),
      /* @__PURE__ */ e.jsx("strong", { children: "Legendary artifacts" }),
      b.legendaries.length < nn.length && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        nn.length - b.legendaries.length,
        " still undiscovered. Carry one once to record it here."
      ] }),
      nn.filter((j) => b.legendaries.includes(j.id)).map((j) => {
        const U = "boss" in j.source ? `Trophy of ${js[j.source.boss]?.name ?? j.source.boss}` : `Hidden reliquary, ${Ds[j.source.chamber]?.name ?? j.source.chamber}`;
        return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, borderColor: j.color }, children: [
          /* @__PURE__ */ e.jsx("strong", { children: j.name }),
          " ",
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: U }),
          /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
            j.power,
            " ",
            /* @__PURE__ */ e.jsxs("em", { children: [
              "Cost: ",
              j.cost
            ] })
          ] }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: /* @__PURE__ */ e.jsx("i", { children: j.lore }) })
        ] }, j.id);
      }),
      /* @__PURE__ */ e.jsx(Ar, { found: [...b.items, ...s.state.identifiedTemplates], heroClass: s.state.hero.heroClass }),
      /* @__PURE__ */ e.jsx("strong", { children: "Hidden chambers" }),
      b.chambers.length < Object.keys(an).length && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Look for a wall that breathes: water, moss or ash where none should be." }),
      Object.keys(an).filter((j) => b.chambers.includes(j)).map((j) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
        /* @__PURE__ */ e.jsx("strong", { children: an[j].name }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: an[j].enter })
      ] }, j)),
      /* @__PURE__ */ e.jsx("strong", { children: "Guardian records" }),
      !za.some((j) => b.bosses[j] || b.enemies.includes(j)) && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "No guardian met yet." }),
      za.filter((j) => b.bosses[j] || b.enemies.includes(j)).map((j) => {
        const U = b.bosses[j];
        return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
          /* @__PURE__ */ e.jsx("strong", { children: js[j]?.name ?? j }),
          " ",
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: U ? `Felled ${U.slain}× · ended ${U.fell} run${U.fell === 1 ? "" : "s"}` : "Met, never felled" })
        ] }, j);
      })
    ] }),
    c === "stats" && /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, "data-testid": "expedition-journal-summary", children: [
        /* @__PURE__ */ e.jsx("strong", { children: "Expedition Journal" }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: z.completedExpedition && z.discoveredMaxDepth != null ? `Expedition completed — charted depth: Floor ${z.discoveredMaxDepth}.` : `Deepest reached: Floor ${z.deepestReached}. The dungeon's true bottom remains uncharted.` })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-grid", children: [
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
          /* @__PURE__ */ e.jsx("span", { children: "Runs" }),
          /* @__PURE__ */ e.jsx("strong", { children: C.runs })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
          /* @__PURE__ */ e.jsx("span", { children: "Wins" }),
          /* @__PURE__ */ e.jsx("strong", { children: C.wins })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
          /* @__PURE__ */ e.jsx("span", { children: "Win rate" }),
          /* @__PURE__ */ e.jsxs("strong", { children: [
            C.runs ? Math.round(C.wins / C.runs * 100) : 0,
            "%"
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
          /* @__PURE__ */ e.jsx("span", { children: "Monsters slain" }),
          /* @__PURE__ */ e.jsx("strong", { children: C.kills.toLocaleString() })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
          /* @__PURE__ */ e.jsx("span", { children: "Turns played" }),
          /* @__PURE__ */ e.jsx("strong", { children: C.turns.toLocaleString() })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
          /* @__PURE__ */ e.jsx("span", { children: "Codex" }),
          /* @__PURE__ */ e.jsxs("strong", { children: [
            b.enemies.length,
            " foes · ",
            b.items.length,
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
          /* @__PURE__ */ e.jsx("tbody", { children: Object.keys(ie).map((j) => /* @__PURE__ */ e.jsxs("tr", { children: [
            /* @__PURE__ */ e.jsxs("td", { children: [
              ie[j].icon,
              " ",
              ie[j].name
            ] }),
            /* @__PURE__ */ e.jsx("td", { children: C.bestDepthByClass[j] ?? "—" }),
            /* @__PURE__ */ e.jsx("td", { children: C.winsByClass[j] ?? 0 })
          ] }, j)) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", children: [
        /* @__PURE__ */ e.jsx("h3", { children: "Deaths by cause" }),
        Object.keys(C.deathsByCause).length === 0 ? /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "No deaths recorded yet. Long may it last." }) : /* @__PURE__ */ e.jsx("ul", { className: "spd-dmg-list", children: Object.entries(C.deathsByCause).sort((j, U) => U[1] - j[1]).slice(0, 10).map(([j, U]) => {
          const he = Math.max(...Object.values(C.deathsByCause));
          return /* @__PURE__ */ e.jsxs("li", { children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-name", children: j }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-bar", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx("span", { style: { width: `${Math.round(U / he * 100)}%` } }) }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-val", children: U })
          ] }, j);
        }) })
      ] })
    ] }),
    c === "lore" && /* @__PURE__ */ e.jsx(Cr, { collectedLore: A, visitedRegions: s.state.visitedRegions }),
    c === "daily" && /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Daily Dungeon Scoreboard for ",
        /* @__PURE__ */ e.jsx("b", { children: R }),
        " (ranked by deepest floor, then fewest turns):"
      ] }),
      X.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "No Daily Dungeon runs completed today. Launch a Daily Run from Switch Class!" }) : X.map((j, U) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
        /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsxs("b", { children: [
            "#",
            U + 1
          ] }),
          " · ",
          j.outcome === "victory" ? "Won" : "Fell",
          " ",
          j.heroClass,
          " · ",
          /* @__PURE__ */ e.jsxs("b", { children: [
            "Floor ",
            j.depth
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          j.turns,
          " turns · ",
          j.score,
          " pts"
        ] })
      ] }, `${j.dateKey}-${U}`))
    ] }),
    c === "identified" && /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", children: s.state.identifiedTemplates.map((j) => /* @__PURE__ */ e.jsxs("div", { className: "spd-item-tile", children: [
      /* @__PURE__ */ e.jsx("strong", { children: Ke[j]?.name ?? j }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: Ke[j]?.description })
    ] }, j)) }),
    c === "achievements" && /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", children: Ma.filter((j) => !j.hidden || l.includes(j.id)).map((j) => {
      const U = l.includes(j.id), he = !!j.spoiler && !U && !V;
      return /* @__PURE__ */ e.jsxs(
        "div",
        {
          className: "spd-item-tile",
          style: { opacity: U ? 1 : 0.45, borderColor: U ? "var(--gold-hi)" : void 0 },
          children: [
            /* @__PURE__ */ e.jsx("strong", { children: he ? "Undiscovered deed" : `${j.icon} ${j.name}` }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: he ? "Continue descending to uncover this deed." : j.desc })
          ]
        },
        j.id
      );
    }) }),
    c === "endings" && /* @__PURE__ */ e.jsx(to, { profile: m }),
    c === "fieldcraft" && /* @__PURE__ */ e.jsx(lo, { profile: m, now: s.state.chronicle }),
    c === "history" && /* @__PURE__ */ e.jsx(Gr, { engine: s, history: a, onReplaySeed: t })
  ] }) });
}, Do = ({ bindings: s, onClose: a }) => {
  const l = Ni(s);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: a, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (i) => i.stopPropagation(), style: { maxWidth: 460 }, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsx("h3", { children: "⌨️ Keyboard & Camera Shortcuts" }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: a, children: [
        /* @__PURE__ */ e.jsx(w, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: l.map(([i, t]) => /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, fontSize: "var(--spd-fs-lg)", padding: "4px 6px", background: "rgba(28, 25, 23, 0.7)", borderRadius: 5 }, children: [
      /* @__PURE__ */ e.jsx("kbd", { style: { background: "#292524", border: "1px solid #57534e", borderRadius: 4, padding: "2px 6px", fontSize: "var(--spd-fs-sm)", color: "#fef08a", fontWeight: 700, whiteSpace: "nowrap" }, children: i }),
      /* @__PURE__ */ e.jsx("span", { style: { color: "var(--bone)", textAlign: "right" }, children: t })
    ] }, i)) })
  ] }) });
}, Eo = ({
  engine: s,
  onOpenTestMap: a,
  onConclude: l,
  coopState: i,
  coopDiag: t,
  showCoopDiagOverlay: d,
  onToggleCoopDiagOverlay: o,
  onRequestCoopSync: c,
  onClose: p,
  onRefresh: m
}) => {
  const [h, x] = k.useState("potion_healing"), [f, I] = k.useState("rat");
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: p, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (b) => b.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(w, { name: "debug", size: 20 }),
        " Developer Debug"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: p, children: [
        /* @__PURE__ */ e.jsx(w, { name: "close", size: 14 }),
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
    l && /* @__PURE__ */ e.jsx(Vr, { engine: s, onConclude: l, onRefresh: m }),
    i && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, marginBottom: 10, fontSize: "var(--spd-fs-md)" }, children: [
      /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 6 }, children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          "Multiplayer Diagnostics (Room ",
          i.roomCode,
          ")"
        ] }),
        /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", gap: 6 }, children: [
          o && /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${d ? "spd-btn-accent" : ""}`, onClick: o, children: d ? "Hide Live Overlay" : "Show Live Overlay" }),
          c && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: c, children: "↻ Force Sync" })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Mode: ",
        /* @__PURE__ */ e.jsx("b", { children: i.turnMode }),
        " · Turn: ",
        /* @__PURE__ */ e.jsx("b", { children: i.turnId }),
        " · Rev: ",
        /* @__PURE__ */ e.jsx("b", { children: i.stateRevision ?? 0 }),
        " · Status: ",
        /* @__PURE__ */ e.jsx("b", { children: i.status }),
        " · Eligible: ",
        /* @__PURE__ */ e.jsx("b", { children: (i.eligibleHeroIds ?? []).join(", ") || "none" })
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
      /* @__PURE__ */ e.jsx("div", { style: { marginTop: 6, display: "flex", flexDirection: "column", gap: 3 }, children: i.heroOrder.map((b) => {
        const u = i.heroes[b];
        if (!u) return null;
        const T = i.intents[b], F = u.botState;
        return /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-sm)", color: "#e2e8f0" }, children: [
          /* @__PURE__ */ e.jsx("b", { children: u.playerName }),
          " (",
          u.heroClass,
          u.isBot ? ", bot" : "",
          ") @(",
          u.x,
          ",",
          u.y,
          ") HP ",
          u.hp,
          "/",
          u.maxHp,
          " · ",
          u.dead ? "DEAD" : u.downed ? `DOWNED(${u.bleedoutTurns})` : u.connected ? "online" : "offline",
          u.readyForStairs ? " · STAIRS" : "",
          T ? ` · intent=${T.label}${T.confirmed ? "✓" : "?"}` : "",
          F ? ` · AI[${F.mode}] ${F.objective?.label ?? "idle"}${F.destination ? ` ->(${F.destination.x},${F.destination.y})` : ""} stuck=${F.stuckCount} (${F.lastDecisionReason})` : ""
        ] }, b);
      }) }),
      (i.diagnostics?.length ?? 0) > 0 && /* @__PURE__ */ e.jsx("div", { style: { marginTop: 6, maxHeight: 110, overflowY: "auto", fontFamily: "monospace", fontSize: "var(--spd-fs-sm)", background: "rgba(0,0,0,0.35)", padding: 6, borderRadius: 4 }, children: i.diagnostics.slice(-12).reverse().map((b) => /* @__PURE__ */ e.jsxs("div", { style: { color: b.accepted === !1 ? "var(--blood-hi)" : "#cbd5e1" }, children: [
        "[T",
        b.turnId,
        "/r",
        b.revision,
        "] [",
        b.category,
        "] ",
        b.message,
        b.reason ? ` — ${b.reason}` : ""
      ] }, b.seq)) })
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
      ].map(([b, u]) => /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn",
          onClick: () => {
            s.debugJumpFloor(b), m();
          },
          children: u
        },
        b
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
            /* @__PURE__ */ e.jsx(w, { name: "eye", size: 14 }),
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
            /* @__PURE__ */ e.jsx(w, { name: "heart", size: 14 }),
            " Full Heal"
          ]
        }
      ),
      a && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", onClick: a, children: [
        /* @__PURE__ */ e.jsx(w, { name: "potion", size: 14 }),
        " Test Map"
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginBottom: 10 }, children: [
      /* @__PURE__ */ e.jsx("select", { value: h, onChange: (b) => x(b.target.value), className: "spd-btn", children: Object.values(Ke).map((b) => /* @__PURE__ */ e.jsx("option", { value: b.templateId, children: b.name }, b.templateId)) }),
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
      /* @__PURE__ */ e.jsx("select", { value: f, onChange: (b) => I(b.target.value), className: "spd-btn", children: Object.keys(js).map((b) => /* @__PURE__ */ e.jsx("option", { value: b, children: js[b].name }, b)) }),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn",
          onClick: () => {
            s.debugSpawnEnemy(f), m();
          },
          children: "+ Spawn Enemy"
        }
      )
    ] })
  ] }) });
}, Ro = ({ engine: s, onChoose: a, onDismiss: l }) => {
  const i = s.state.hero, t = i.pendingLevelUpChoices ?? [];
  return k.useEffect(() => {
    const d = (o) => {
      o.key === "1" && t[0] ? a(t[0].talentId) : o.key === "2" && t[1] ? a(t[1].talentId) : o.key === "3" && t[2] ? a(t[2].talentId) : o.key === "Escape" && l();
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [t, a, l]), t.length === 0 ? null : /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-levelup-modal", role: "dialog", "aria-label": `Level ${i.level}: choose one`, onClick: (d) => d.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        "Level ",
        i.level
      ] }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: l, children: "Later" })
    ] }),
    /* @__PURE__ */ e.jsxs("p", { className: "tw-gains", children: [
      /* @__PURE__ */ e.jsxs("span", { children: [
        /* @__PURE__ */ e.jsx(w, { name: "heart", size: 16 }),
        " +5 max health"
      ] }),
      /* @__PURE__ */ e.jsxs("span", { children: [
        /* @__PURE__ */ e.jsx(w, { name: "target", size: 16 }),
        " +1 accuracy"
      ] }),
      /* @__PURE__ */ e.jsxs("span", { children: [
        /* @__PURE__ */ e.jsx(w, { name: "move", size: 16 }),
        " +1 evasion"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: t[0]?.talentId.startsWith("ks_") ? "Choose a keystone. The other closes for this run." : "Choose a talent." }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-levelup-grid", children: t.map((d, o) => /* @__PURE__ */ e.jsxs(
      "button",
      {
        className: "spd-levelup-card",
        onClick: () => a(d.talentId),
        children: [
          /* @__PURE__ */ e.jsxs("div", { className: "spd-levelup-card-head", children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-keycap", children: o + 1 }),
            /* @__PURE__ */ e.jsx("strong", { children: d.name }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-levelup-rank", children: vt(d.talentId) > 1 ? `Rank ${d.currentRank} → ${d.nextRank}` : "New" })
          ] }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-levelup-stat", children: d.statPreview }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: d.description })
        ]
      },
      d.talentId
    )) })
  ] }) });
};
function Bo({ offer: s, onPick: a }) {
  const l = s.kind === "antechamber", i = s.kind === "torch", t = l ? "Before the guardian" : i ? "You know this flame well" : `Ready yourself for ${Ds[s.region].name}`;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-boon-draft", role: "dialog", "aria-label": t, "data-testid": "prep-modal", children: [
    /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsxs("h3", { children: [
      /* @__PURE__ */ e.jsx(w, { name: l ? "shield" : "torch", size: 18 }),
      " ",
      t
    ] }) }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", style: { margin: "0 0 8px" }, children: l ? "The way ahead is quiet for a moment. Choose one." : i ? "Floors behind you, and it never went out. Improve your torch for the rest of the run." : "The road changes here. Choose one." }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))" }, children: Pi(s).map((d, o) => /* @__PURE__ */ e.jsxs("button", { autoFocus: o === 0, className: "spd-item-tile spd-boon-tile", "data-prep": d.id, onClick: () => a(d.id), children: [
      /* @__PURE__ */ e.jsx("span", { style: { fontSize: 28 }, "aria-hidden": "true", children: d.icon }),
      /* @__PURE__ */ e.jsx("strong", { children: d.label }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: d.summary })
    ] }, d.id)) }),
    /* @__PURE__ */ e.jsx("div", { style: { display: "flex", justifyContent: "flex-end", marginTop: 8 }, children: /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => a(""), children: l ? "Take none" : "Take neither" }) })
  ] }) });
}
function Fo(s) {
  const { offer: a, held: l, slots: i, onPick: t, onLater: d } = s, o = l.length >= i, [c, p] = k.useState(), m = (h) => Hs.get(h)?.name ?? h;
  return /* @__PURE__ */ e.jsx(
    At,
    {
      title: "Choose a relic",
      icon: "spark",
      testId: "relic-draft",
      intro: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        "You carry a relic for the rest of the run. Each one helps and costs.",
        o ? " Your relic slots are full, so a new one means giving one up." : ""
      ] }),
      options: a.flatMap((h) => {
        const x = Hs.get(h);
        return x ? [{ id: h, name: x.name, icon: x.icon, lines: [/* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-up", children: "▲" }),
          " ",
          x.up
        ] }), /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-down", children: "▼" }),
          " ",
          x.down
        ] })] }] : [];
      }),
      none: "Take none",
      verb: (h) => o && c ? `Take ${h}, give up ${m(c)}` : `Take ${h}`,
      also: o ? {
        answered: !!c,
        needs: "Choose what to give up",
        ask: /* @__PURE__ */ e.jsxs("div", { className: "tw-lasting-give", role: "radiogroup", "aria-label": "Relic to give up", children: [
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Give up:" }),
          l.map((h) => /* @__PURE__ */ e.jsxs("button", { type: "button", role: "radio", "aria-checked": c === h, className: `spd-btn ${c === h ? "spd-btn-accent" : ""}`, onClick: () => p(h), children: [
            Hs.get(h)?.icon,
            " ",
            m(h)
          ] }, h))
        ] })
      } : void 0,
      onChoose: (h) => t(h, h && o ? c : void 0),
      onLater: d
    }
  );
}
function Po({
  onClose: s,
  discoveredEnemies: a = [],
  chronicle: l
}) {
  const [i] = k.useState(Qn), [t, d] = k.useState(""), [o, c] = k.useState("all"), { rules: p, monsters: m } = Mr(t, a, (f, I) => Ct(f, I, i, l)), h = o === "all" || o === "rules", x = (o === "all" || o === "bestiary") && a.length > 0;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: s, children: /* @__PURE__ */ e.jsxs("section", { className: "spd-modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "spd-rules-title", onClick: (f) => f.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsx("h3", { id: "spd-rules-title", children: "Mechanics Codex & Bestiary" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: s, children: "Back to pause menu" })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginBottom: 6 }, role: "group", "aria-label": "Codex filter", children: [
      /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${o === "all" ? "spd-btn-accent" : ""}`, "aria-pressed": o === "all", onClick: () => c("all"), children: "All" }),
      /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${o === "rules" ? "spd-btn-accent" : ""}`, "aria-pressed": o === "rules", onClick: () => c("rules"), children: [
        "Rules (",
        p.length,
        ")"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${o === "bestiary" ? "spd-btn-accent" : ""}`, "aria-pressed": o === "bestiary", onClick: () => c("bestiary"), children: [
        "Bestiary (",
        m.length,
        ")"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("label", { htmlFor: "spd-rules-search", children: "Search rules or creatures met" }),
    /* @__PURE__ */ e.jsx("input", { id: "spd-rules-search", type: "search", value: t, onChange: (f) => d(f.target.value), autoFocus: !0 }),
    /* @__PURE__ */ e.jsxs("div", { "aria-live": "polite", children: [
      h && p.map((f) => /* @__PURE__ */ e.jsxs("article", { className: "spd-inspect-box", children: [
        /* @__PURE__ */ e.jsx("strong", { children: f.title }),
        " ",
        /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: f.category }),
        /* @__PURE__ */ e.jsx("p", { children: f.body })
      ] }, f.id)),
      x && m.map((f) => /* @__PURE__ */ e.jsxs("article", { className: "spd-inspect-box", children: [
        /* @__PURE__ */ e.jsx("strong", { children: f.name }),
        " ",
        f.known >= 2 && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          "HP ",
          f.hp,
          " · Dmg ",
          f.minDmg,
          "–",
          f.maxDmg,
          " · DR ",
          f.dr
        ] }),
        /* @__PURE__ */ e.jsx("p", { children: f.description }),
        f.known < 3 && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: f.known === 1 ? "Beat one to learn its measure." : "Fight more of them to learn their ways." }),
        f.known >= 3 && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          "Weak: ",
          f.weaknesses.join(", "),
          " · Resists: ",
          f.resistances.join(", ")
        ] }),
        f.known >= 3 && f.move && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          "Move: ",
          f.move.icon,
          " ",
          f.move.name,
          " — ",
          f.move.text
        ] })
      ] }, f.kind)),
      h && !p.length && (!x || !m.length) && /* @__PURE__ */ e.jsx("p", { children: "No matching entries." })
    ] })
  ] }) });
}
function Mt(s) {
  const a = k.useRef(s);
  a.current = s, k.useEffect(() => {
    const l = performance.now(), i = (t) => {
      t.repeat || t.ctrlKey || t.metaKey || t.altKey || performance.now() - l < 250 || t.code !== "Space" && t.code !== "Enter" && t.code !== "Escape" || (t.preventDefault(), t.stopPropagation(), a.current());
    };
    return window.addEventListener("keydown", i, !0), () => window.removeEventListener("keydown", i, !0);
  }, []);
}
const Ao = ({ offer: s, onChoose: a }) => /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end spd-crown", role: "dialog", "aria-label": "The Crown of the Shattered Heart", "data-testid": "crown-choice", children: [
  /* @__PURE__ */ e.jsxs("h2", { children: [
    /* @__PURE__ */ e.jsx(w, { name: "crown", size: 20 }),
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
] }) }), _o = 2800, Oo = ({ state: s, onDone: a }) => {
  const l = St(s), i = k.useRef(!1), t = () => {
    i.current || (i.current = !0, a());
  };
  return Mt(t), k.useEffect(() => {
    const d = window.setTimeout(t, _o);
    return () => window.clearTimeout(d);
  }, []), /* @__PURE__ */ e.jsxs("button", { type: "button", className: "spd-death-scene", "data-testid": "death-scene", onClick: t, "aria-label": "Skip to the run summary", children: [
    /* @__PURE__ */ e.jsx("span", { className: "spd-death-name", children: s.chronicle?.name ?? ie[s.hero.heroClass].name }),
    /* @__PURE__ */ e.jsx("span", { className: "spd-death-cause", children: l.cause }),
    l.conditions.slice(0, 2).map((d, o) => /* @__PURE__ */ e.jsx("span", { className: "spd-death-cond", style: { animationDelay: `${0.7 + o * 0.35}s` }, children: d }, d)),
    /* @__PURE__ */ e.jsx("span", { className: "spd-death-skip", children: "Tap or press Space" })
  ] });
}, Lo = 2.3, Mo = ({ state: s, still: a, onDone: l }) => {
  const i = Ys(s.ending, s.config.maxDepth), t = i.scene.length, [d, o] = k.useState(a ? t : 0), c = () => d >= t ? l() : o(t);
  return Mt(c), k.useEffect(() => {
    if (d >= t) return;
    const p = window.setTimeout(() => o((m) => Math.min(t, m + 1)), Lo * 1e3);
    return () => window.clearTimeout(p);
  }, [d, t]), /* @__PURE__ */ e.jsxs("div", { className: `spd-ending spd-ending-${i.mood}`, style: { "--ending": i.color }, role: "dialog", "aria-label": i.title, "data-testid": "ending-scene", "data-ending": i.id, onClick: c, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-ending-text", "aria-live": "polite", children: [
      i.scene.map((p, m) => m <= d ? /* @__PURE__ */ e.jsx("p", { children: p }, m) : null),
      d >= t && /* @__PURE__ */ e.jsxs("div", { className: "spd-ending-name", children: [
        /* @__PURE__ */ e.jsx("span", { className: "spd-ending-rule", "aria-hidden": "true" }),
        /* @__PURE__ */ e.jsx("h2", { children: i.title }),
        /* @__PURE__ */ e.jsx("em", { children: i.epigraph }),
        /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", autoFocus: !0, onClick: (p) => {
          p.stopPropagation(), l();
        }, "data-testid": "ending-continue", children: "Continue" })
      ] })
    ] }),
    d < t && /* @__PURE__ */ e.jsx("span", { className: "spd-death-skip", children: "Tap or press Space to skip" })
  ] });
};
function tt(s) {
  return s.status === "dead" ? `${s.chronicle?.name ?? "You"} fell on Floor ${Gs(s)}` : s.ending ? Ys(s.ending, s.config.maxDepth).title : "Victory";
}
const zo = ({ state: s, settlement: a }) => {
  const l = s.status === "dead" ? St(s) : null, i = s.ending ? Ys(s.ending, s.config.maxDepth) : null, t = a?.record ?? null, d = (a?.badges ?? []).map((p) => Ai.find((m) => m.id === p)).filter((p) => !!p), o = !!(a && (a.newEnding || d.length || a.opened.length || a.bests.length)), c = _i(s.config);
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    i && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section spd-conclusion", "data-testid": "summary-ending", children: [
      /* @__PURE__ */ e.jsx("p", { children: i.memory }),
      a?.newEnding && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Written in the journal, under Endings." })
    ] }),
    l && (l.conditions.length > 0 || l.lost > 0) && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section spd-conclusion", "data-testid": "summary-death", children: [
      /* @__PURE__ */ e.jsx("h3", { children: "How it stood" }),
      /* @__PURE__ */ e.jsxs("ul", { children: [
        l.conditions.map((p) => /* @__PURE__ */ e.jsx("li", { children: p }, p)),
        l.lost > 0 && /* @__PURE__ */ e.jsxs("li", { children: [
          l.lost,
          " health lost ",
          l.turns <= 1 ? "in one turn" : `over the last ${l.turns} turns`,
          l.worst ? `, ${l.worst.amount} of it at once to ${l.worst.source}` : ""
        ] })
      ] })
    ] }),
    o && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section spd-conclusion", "data-testid": "summary-brought", children: [
      /* @__PURE__ */ e.jsx("h3", { children: "What this run brought" }),
      /* @__PURE__ */ e.jsxs("ul", { className: "spd-brought", children: [
        a.newEnding && /* @__PURE__ */ e.jsxs("li", { children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: i?.icon }),
          " An ending you had not seen: ",
          /* @__PURE__ */ e.jsx("strong", { children: i?.title })
        ] }),
        a.opened.map((p) => /* @__PURE__ */ e.jsxs("li", { children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: p.icon }),
          " ",
          p.kind,
          ": ",
          /* @__PURE__ */ e.jsx("strong", { children: p.name })
        ] }, `${p.kind}${p.name}`)),
        d.map((p) => /* @__PURE__ */ e.jsxs("li", { children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: p.icon }),
          " ",
          /* @__PURE__ */ e.jsx("strong", { children: p.name }),
          ". ",
          p.desc
        ] }, p.id)),
        a.bests.length > 0 && /* @__PURE__ */ e.jsxs("li", { children: [
          "Your best yet: ",
          a.bests.join(", ").toLowerCase()
        ] })
      ] })
    ] }),
    t && /* @__PURE__ */ e.jsx(Ho, { record: t }),
    c === "seeded" && a?.record && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", "data-testid": "summary-seeded", children: "Played on a chosen seed: kept in the archive and the journal, with no embers or Ascension." }),
    a && !a.saved && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line spd-warn", role: "alert", children: "This browser would not store the result of this run. Its storage may be full or blocked." })
  ] });
}, Ho = ({ record: s }) => {
  const a = [
    ["Wore", s.finalGear?.join(", ")],
    ["Aids", on.filter((l) => s.aids?.includes(l.id)).map((l) => l.name).join(", ") || void 0],
    ["Origin", s.origin ? bs.get(s.origin)?.name : void 0],
    ["Omens", s.challenges?.map(ct).join(", ")],
    ["Finds", s.rareFinds?.slice(0, 4).join(", ")]
  ];
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section spd-conclusion", "data-testid": "summary-build", children: [
    /* @__PURE__ */ e.jsx("h3", { children: dt(s) }),
    /* @__PURE__ */ e.jsx("dl", { children: a.filter(([, l]) => l).map(([l, i]) => /* @__PURE__ */ e.jsxs(Ee.Fragment, { children: [
      /* @__PURE__ */ e.jsx("dt", { children: l }),
      /* @__PURE__ */ e.jsx("dd", { children: i })
    ] }, l)) })
  ] });
}, Wo = (s) => s?.focus({ preventScroll: !0 }), qo = ({ state: s, eng: a, settlement: l, bestItem: i, prefs: t, coopState: d, coopServerUrl: o, aside: c, onEndless: p, onAgain: m, onReplay: h, onPractice: x, onNewRun: f, onJournal: I, onOpenRoomResults: b, onToast: u }) => {
  const T = ie[s.hero.heroClass], F = Ds[a.getFloor().region], B = !d && mn(s.config) ? un(s.config) : null, O = B && Oi(B) ? jn(B) : null, y = d ? null : Li(s);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-run-summary", "aria-labelledby": "spd-run-outcome", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-body", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-head", children: [
        /* @__PURE__ */ e.jsxs("h2", { id: "spd-run-outcome", className: s.status === "victory" ? "tw-won" : "tw-fell", children: [
          /* @__PURE__ */ e.jsx(w, { name: s.status === "victory" ? "crown" : "skull", size: 22 }),
          " ",
          s.status === "victory" ? s.ending ? tt(s) : s.config.practice !== void 0 ? "Guardian Beaten" : s.config.scenario ? `${ds.title}: Complete` : "Dungeon Conquered!" : tt(s)
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-sub", children: [
          T.name,
          ", level ",
          s.hero.level,
          " · ",
          F.name,
          ", Floor ",
          Gs(s)
        ] }),
        /* @__PURE__ */ e.jsx("p", { className: "spd-summary-cause", children: s.status === "victory" ? s.ending ? Ys(s.ending, s.config.maxDepth).epigraph : s.config.practice !== void 0 ? "Practice only: nothing was added to your record." : s.config.scenario ? `You climbed out with ${Math.ceil(s.hero.torchFuel ?? 0)} oil left in the torch.` : s.config.bossRush ? "Five guardians, one after another." : "As far down as anyone has been." : s.causeOfDeath })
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
            s.config.endless ? ", endless" : $t(t) ? ` of ${s.config.maxDepth}` : ""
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
      /* @__PURE__ */ e.jsx(zo, { state: s, settlement: l }),
      d && /* @__PURE__ */ e.jsx(Ir, { state: d }),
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
            /* @__PURE__ */ e.jsx("dd", { children: T.subclasses.find((C) => C.id === s.hero.subclass)?.name })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "tw-keepsakes", children: [
        i && /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsx(Re, { item: i, displayColor: a.getItemDisplayColor(i), size: 26 }),
          " ",
          /* @__PURE__ */ e.jsxs("span", { children: [
            "Best find",
            /* @__PURE__ */ e.jsx("b", { children: a.getDisplayName(i) })
          ] })
        ] }),
        l?.embers != null && /* @__PURE__ */ e.jsxs("span", { "data-testid": "recap-embers", children: [
          /* @__PURE__ */ e.jsx(w, { name: "torch", size: 24 }),
          " ",
          /* @__PURE__ */ e.jsxs("span", { children: [
            "Embers earned",
            /* @__PURE__ */ e.jsxs("b", { children: [
              "+",
              l.embers
            ] }),
            (() => {
              const C = wt(), A = Mi(C);
              return A ? /* @__PURE__ */ e.jsx("small", { children: C.embers >= A.cost ? `Ready at the Hearth: ${A.name}` : `${A.cost - C.embers} more for ${A.name}` }) : null;
            })()
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsxs("span", { children: [
            "Seed",
            /* @__PURE__ */ e.jsx("b", { children: s.config.seed })
          ] }),
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-sm", onClick: () => void fn(B ? bn(B) : s.config.seed).then((C) => u({ text: C ? B ? "Run code copied: it can be pasted into New run" : `Seed ${s.config.seed} copied` : "Could not copy the seed", tone: "warn" })), children: "Copy" })
        ] })
      ] }),
      (() => {
        const C = $r(s);
        return !C.highlights.length && !C.epilogue && !C.awards.length ? null : /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", "data-testid": "expedition-highlights", style: { marginTop: 10 }, children: [
          C.epilogue && /* @__PURE__ */ e.jsx("p", { className: "spd-summary-cause", style: { fontStyle: "italic" }, children: C.epilogue }),
          C.awards.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-run-awards", "data-testid": "run-awards", style: { display: "flex", flexWrap: "wrap", gap: 6, margin: "6px 0" }, children: C.awards.map((A) => /* @__PURE__ */ e.jsxs("span", { className: "spd-run-award", title: A.detail, children: [
            /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: A.icon }),
            " ",
            /* @__PURE__ */ e.jsx("strong", { children: A.name }),
            " · ",
            A.detail
          ] }, A.name)) }),
          C.highlights.length > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx("h3", { children: "Expedition highlights" }),
            /* @__PURE__ */ e.jsx("ul", { className: "spd-highlight-list", style: { listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 4 }, children: C.highlights.map((A, R) => /* @__PURE__ */ e.jsxs("li", { children: [
              /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: A.icon }),
              " ",
              A.text
            ] }, R)) })
          ] })
        ] });
      })(),
      (() => {
        const C = zi(s), A = Hi(s), R = s.runStats?.tacticalHits, X = s.runStats?.telegraphsEvaded ?? 0, V = s.runStats?.recentHarm ?? [];
        return !C.length && A.length < 2 && !R && !X && !(s.status === "dead" && V.length) ? null : /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-extra", children: [
          s.status === "dead" && V.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", "data-testid": "death-recap-timeline", children: [
            /* @__PURE__ */ e.jsx("h3", { children: "Final moments" }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", style: { lineHeight: 1.5 }, children: V.map((z, J) => /* @__PURE__ */ e.jsxs("span", { children: [
              J > 0 ? " → " : "",
              "Turn ",
              z.turn,
              ": ",
              /* @__PURE__ */ e.jsx("strong", { children: z.source }),
              " (-",
              z.amount,
              ", ",
              z.hpAfter,
              " HP)"
            ] }, `${z.turn}-${J}`)) })
          ] }),
          X > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", children: [
            /* @__PURE__ */ e.jsx("h3", { children: "Attacks avoided" }),
            /* @__PURE__ */ e.jsxs("p", { children: [
              X,
              " marked ",
              X === 1 ? "attack" : "attacks",
              " escaped"
            ] })
          ] }),
          R && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", children: [
            /* @__PURE__ */ e.jsx("h3", { children: "Tactical hits" }),
            /* @__PURE__ */ e.jsxs("p", { children: [
              R.flanks,
              " flanks · ",
              R.openings,
              " openings · ",
              R.counters,
              " recovery counters"
            ] })
          ] }),
          C.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", children: [
            /* @__PURE__ */ e.jsxs("h3", { children: [
              "Damage taken · ",
              s.hero.damageTaken
            ] }),
            /* @__PURE__ */ e.jsx("ul", { className: "spd-dmg-list", children: C.map((z) => /* @__PURE__ */ e.jsxs("li", { children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-name", children: z.source }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-bar", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx("span", { style: { width: `${Math.max(3, Math.round(z.share * 100))}%` } }) }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-dmg-val", children: [
                z.amount,
                " · ",
                Math.round(z.share * 100),
                "%"
              ] })
            ] }, z.source)) })
          ] }),
          A.length > 0 && /* @__PURE__ */ e.jsxs("details", { className: "spd-summary-section", open: A.length <= 6, children: [
            /* @__PURE__ */ e.jsxs("summary", { children: [
              "Floor by floor · ",
              A.length,
              " ",
              A.length === 1 ? "visit" : "visits"
            ] }),
            /* @__PURE__ */ e.jsxs("table", { className: "spd-floor-table", children: [
              /* @__PURE__ */ e.jsx("thead", { children: /* @__PURE__ */ e.jsxs("tr", { children: [
                /* @__PURE__ */ e.jsx("th", { scope: "col", children: "Floor" }),
                /* @__PURE__ */ e.jsx("th", { scope: "col", children: "Turns" }),
                /* @__PURE__ */ e.jsx("th", { scope: "col", children: "Kills" }),
                /* @__PURE__ */ e.jsx("th", { scope: "col", children: "Hurt" }),
                /* @__PURE__ */ e.jsx("th", { scope: "col", children: "Gold" })
              ] }) }),
              /* @__PURE__ */ e.jsx("tbody", { children: A.map((z, J) => /* @__PURE__ */ e.jsxs("tr", { className: z.last ? "spd-floor-last" : void 0, children: [
                /* @__PURE__ */ e.jsxs("td", { children: [
                  z.depth,
                  z.levels > 0 ? /* @__PURE__ */ e.jsxs("span", { className: "spd-floor-lv", title: "Levels gained", children: [
                    "▲",
                    z.levels
                  ] }) : null
                ] }),
                /* @__PURE__ */ e.jsx("td", { children: z.turns }),
                /* @__PURE__ */ e.jsx("td", { children: z.kills }),
                /* @__PURE__ */ e.jsx("td", { children: z.damageTaken }),
                /* @__PURE__ */ e.jsx("td", { children: z.gold > 0 ? `+${z.gold}` : "—" })
              ] }, J)) })
            ] })
          ] })
        ] });
      })(),
      !d && It(s.config.seed) && /* @__PURE__ */ e.jsx(Wi, { engine: a, serverUrl: o }),
      s.config.endless && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 10 }, children: [
        /* @__PURE__ */ e.jsxs("strong", { style: { fontSize: "var(--spd-fs-lg)" }, children: [
          "Endless Depths: best on seed ",
          s.config.seed
        ] }),
        /* @__PURE__ */ e.jsx("ol", { className: "spd-endless-board", children: qi(s.config.seed).map((C, A) => /* @__PURE__ */ e.jsxs("li", { children: [
          "Floor ",
          C.depth,
          " · ",
          C.score.toLocaleString(),
          " pts · ",
          ie[C.heroClass]?.name ?? C.heroClass,
          " · ",
          C.date
        ] }, A)) })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row spd-summary-links", children: [
        y && x && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", "data-testid": "practise-guardian", title: "A fixed kit, and nothing counts toward your record.", onClick: () => x(y.stage), children: [
          "Practise against ",
          Wn(y)
        ] }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => I(), children: [
          /* @__PURE__ */ e.jsx(w, { name: "journal", size: 16 }),
          " Journal"
        ] }),
        b && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            onClick: () => {
              b();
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
          onClick: p,
          children: "Continue into the Endless Depths"
        }
      ),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", ref: Wo, "data-testid": "play-again", onClick: m, children: [
        /* @__PURE__ */ e.jsx(w, { name: "sword", size: 16 }),
        " Play Again (",
        T.name,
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
          title: O ?? "The same dungeon, omens and origin again. A chosen seed earns no embers or Ascension.",
          onClick: h,
          children: "Replay this seed"
        }
      ),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => f(), children: "New run…" })
    ] })
  ] }) });
}, fs = [
  { id: "longsword", name: "Iron Longsword", minDmg: 6, maxDmg: 10, critBonus: 1.5 },
  { id: "daggers", name: "Twin Daggers", minDmg: 4, maxDmg: 7, critBonus: 2 },
  { id: "warhammer", name: "War Hammer", minDmg: 8, maxDmg: 13, critBonus: 1.4, armorPierce: 3 },
  { id: "spear", name: "Runed Spear", minDmg: 5, maxDmg: 11, critBonus: 1.6, armorPierce: 1 }
], Uo = {
  straw: { kind: "straw", name: "Straw Target Dummy", maxHp: 60, dr: 0, statuses: [] },
  armored: { kind: "armored", name: "Ironclad Dummy", maxHp: 90, dr: 4, statuses: [] },
  wet: { kind: "wet", name: "Soaked Dummy", maxHp: 60, dr: 1, statuses: ["wet"] },
  oiled: { kind: "oiled", name: "Oiled Dummy", maxHp: 60, dr: 0, statuses: ["oiled"] }
};
function ea(s) {
  const a = Uo[s];
  return {
    ...a,
    hp: a.maxHp,
    statuses: [...a.statuses]
  };
}
function zt(s) {
  const a = s?.weaponId && fs.some((i) => i.id === s.weaponId) ? s.weaponId : fs[0].id, l = ea(s?.dummyKind ?? "straw");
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
function lt(s, a) {
  const l = a.weaponId && fs.some((t) => t.id === a.weaponId) ? a.weaponId : s.weaponId, i = a.dummyKind ? ea(a.dummyKind) : s.dummy;
  return {
    ...s,
    weaponId: l,
    dummy: i,
    log: [
      ...s.log.slice(-11),
      `Equipped ${fs.find((t) => t.id === l)?.name ?? l}; target: ${i.name}.`
    ]
  };
}
function Go(s) {
  return zt({
    heroClass: s.heroClass,
    weaponId: s.weaponId,
    dummyKind: s.dummy.kind
  });
}
function Yo(s, a) {
  const l = fs.find((f) => f.id === s.weaponId) ?? fs[0], i = new Set(s.dummy.statuses);
  let t = 0, d = null, o = s.dummy.dr;
  a === "melee" ? (t = Math.round((l.minDmg + l.maxDmg) / 2), i.has("frozen") && (t = Math.round(t * 1.35), d = "Shatter", i.delete("frozen")), o = Math.max(0, o - (l.armorPierce ?? 0))) : a === "fire" ? (t = 9, o = 0, i.has("oiled") ? (t = Math.round(t * 1.8), d = "Flash Ignition", i.delete("oiled"), i.add("burning")) : i.has("wet") ? (t = Math.max(2, Math.round(t * 0.6)), d = "Steam Extinguish", i.delete("wet")) : i.add("burning")) : a === "frost" ? (t = 8, o = 0, i.has("wet") ? (t = Math.round(t * 1.25), d = "Deep Freeze", i.delete("wet"), i.add("frozen")) : i.has("burning") ? (t = Math.round(t * 1.4), d = "Thermal Shock", i.delete("burning")) : i.add("chilled")) : a === "lightning" ? (t = 8, o = 0, i.has("wet") && (t = Math.round(t * 1.5), d = "Shock Chain"), i.add("shocked")) : a === "poison" && (t = 6, o = 0, i.add("poisoned"));
  const c = Math.max(1, t - o);
  let p = s.dummy.hp - c;
  const m = d ? `Turn ${s.turn + 1}: ${a.toUpperCase()} triggers ${d} for ${c} dmg!` : `Turn ${s.turn + 1}: ${a.toUpperCase()} deals ${c} dmg.`;
  let h = "";
  if (p <= 0) {
    const f = ea(s.dummy.kind);
    p = f.maxHp, i.clear(), f.statuses.forEach((I) => i.add(I)), h = " Dummy shattered and reset.";
  }
  const x = d && !s.combosTriggered.includes(d) ? [...s.combosTriggered, d] : s.combosTriggered;
  return {
    damage: c,
    combo: d,
    state: {
      ...s,
      turn: s.turn + 1,
      totalDamage: s.totalDamage + c,
      hits: s.hits + 1,
      combosTriggered: x,
      dummy: {
        ...s.dummy,
        hp: p,
        statuses: [...i]
      },
      log: [...s.log.slice(-11), `${m}${h}`]
    }
  };
}
const Ko = ({ mode: s }) => {
  const a = Object.values(Ki[s]), l = Tt.find((i) => i.id === s)?.label ?? "Off";
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "cvd-palette-preview", "aria-label": `Palette preview for ${l}`, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
      "Status colours (",
      l,
      ")"
    ] }),
    /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }, children: a.map((i) => /* @__PURE__ */ e.jsxs("span", { className: "spd-cvd-chip", style: { color: i.color, background: i.bg, borderColor: i.color }, children: [
      /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: i.shape }),
      " ",
      i.label
    ] }, i.label)) })
  ] });
}, Vo = ({ setup: s }) => {
  const [a, l] = k.useState(null), i = jn(s);
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "seed-share-panel", children: [
    /* @__PURE__ */ e.jsx("strong", { children: "Share this run" }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
      "Seed ",
      s.seed,
      " · ",
      Gn(s)
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginTop: 6 }, children: /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", "data-testid": "copy-run-code", onClick: () => void fn(bn(s)).then((t) => l(t ? "Copied. It can be pasted into New run." : "Could not copy.")), children: "Copy run code" }) }),
    i && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: i }),
    a && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", role: "status", style: { marginTop: 4 }, children: a })
  ] });
}, Qo = ({ heroClass: s, onClose: a }) => {
  const [l, i] = k.useState(() => zt({ heroClass: s })), t = Math.max(0, Math.min(100, Math.round(l.dummy.hp / l.dummy.maxHp * 100))), d = (o) => {
    i((c) => Yo(c, o).state);
  };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: a, children: /* @__PURE__ */ e.jsxs("section", { className: "spd-modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "spd-sandbox-title", onClick: (o) => o.stopPropagation(), "data-testid": "hearth-sandbox-modal", children: [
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
    /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: ["straw", "armored", "wet", "oiled"].map((o) => /* @__PURE__ */ e.jsx(
      "button",
      {
        className: `spd-btn ${l.dummy.kind === o ? "spd-btn-accent" : ""}`,
        "aria-pressed": l.dummy.kind === o,
        onClick: () => i((c) => lt(c, { dummyKind: o })),
        children: o[0].toUpperCase() + o.slice(1)
      },
      o
    )) }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", style: { marginTop: 8 }, children: "Weapon" }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: fs.map((o) => /* @__PURE__ */ e.jsx(
      "button",
      {
        className: `spd-btn ${l.weaponId === o.id ? "spd-btn-accent" : ""}`,
        "aria-pressed": l.weaponId === o.id,
        onClick: () => i((c) => lt(c, { weaponId: o.id })),
        children: o.name
      },
      o.id
    )) }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", style: { marginTop: 8 }, children: "Strike / Cast" }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: [
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", onClick: () => d("melee"), children: "Melee" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => d("fire"), children: "Firebolt" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => d("frost"), children: "Frost" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => d("lightning"), children: "Lightning" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => d("poison"), children: "Venom" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => i((o) => Go(o)), children: "↺ Reset" })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-inspect-box", style: { marginTop: 8 }, "aria-live": "polite", children: l.log.slice(-5).map((o, c) => /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: o }, c)) })
  ] }) });
}, Jo = ({ bundle: s, onClose: a }) => {
  const [l, i] = k.useState(s), [t, d] = k.useState(Math.max(0, s.frames.length - 1)), [o, c] = k.useState(!1), [p, m] = k.useState(0), [h, x] = k.useState(""), [f, I] = k.useState(null), b = l.frames, u = b[t] ?? b[0];
  k.useEffect(() => {
    if (!o) return;
    const B = window.setInterval(() => {
      d((O) => O >= b.length - 1 ? (c(!1), O) : O + 1);
    }, 450);
    return () => window.clearInterval(B);
  }, [o, b.length]);
  const T = 11, F = 5;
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
      p,
      "°"
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginTop: 6 }, children: [
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => d((B) => Wa(B, -1, b.length)), children: "◀ Step" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", onClick: () => c((B) => !B), children: o ? "⏸ Pause" : "▶ Play" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => d((B) => Wa(B, 1, b.length)), children: "Step ▶" }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => m((B) => (B + 90) % 360), children: [
        "↻ Rotate Camera (",
        p,
        "°)"
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("label", { style: { display: "block", marginTop: 6 }, children: [
      "Turn ",
      u?.turn ?? 0,
      " · Floor ",
      u?.depth ?? 1,
      " · HP ",
      u?.heroHp ?? 0,
      "/",
      u?.heroMaxHp ?? 0,
      " (Frame ",
      t + 1,
      "/",
      b.length,
      ")",
      /* @__PURE__ */ e.jsx(
        "input",
        {
          type: "range",
          min: 0,
          max: Math.max(0, b.length - 1),
          value: t,
          onChange: (B) => d(Number(B.target.value)),
          style: { width: "100%" }
        }
      )
    ] }),
    u && /* @__PURE__ */ e.jsx("div", { className: "spd-replay-grid", role: "img", "aria-label": `Replay frame at turn ${u.turn}, camera ${p} degrees`, children: Array.from({ length: T * T }, (B, O) => {
      const y = O % T - F, C = Math.floor(O / T) - F, A = y === 0 && C === 0, R = u.enemies.find((X) => {
        const V = Ui(X.x, X.y, u.heroX, u.heroY, p);
        return V.x === y && V.y === C;
      });
      return /* @__PURE__ */ e.jsx(
        "span",
        {
          className: `spd-replay-cell ${A ? "is-hero" : R ? "is-enemy" : ""}`,
          title: A ? "Hero" : R ? `${R.name} (${R.hp}/${R.maxHp})` : void 0,
          children: A ? "@" : R ? R.name[0]?.toUpperCase() ?? "E" : "·"
        },
        O
      );
    }) }),
    u?.event && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", style: { marginTop: 4 }, children: [
      "Event: ",
      u.event
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginTop: 8 }, children: /* @__PURE__ */ e.jsx(
      "button",
      {
        className: "spd-btn",
        onClick: () => void fn(Gi(l)).then((B) => I(B ? "Replay JSON copied!" : "Copy failed")),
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
          onChange: (B) => x(B.target.value),
          style: { flex: 1 }
        }
      ),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn",
          onClick: () => {
            const B = Yi(h);
            if (!B) {
              I("Invalid replay JSON");
              return;
            }
            i(B), d(0), x(""), I(`Loaded replay (${B.frames.length} frames)`);
          },
          children: "Import"
        }
      )
    ] }),
    f && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", role: "status", style: { marginTop: 4 }, children: f })
  ] }) });
}, Ht = 1, Wt = 12 * 1024 * 1024, xn = [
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
function it(s) {
  if (!s || Ji(s) || Xi(s) || s.status !== "playing") return !1;
  const a = s.floors;
  return !!(a && typeof a == "object" && Object.keys(a).length > 0 && a[s.currentDepth]);
}
async function Xo(s, a) {
  const l = {};
  for (const o of xn) {
    const c = dn.getItem(o);
    c !== null && (l[o] = c);
  }
  const i = await qa(s), t = await qa(Dt(s)), d = {
    app: "torchworn",
    v: Ht,
    build: a,
    made: (/* @__PURE__ */ new Date()).toISOString(),
    keys: l,
    ...it(i) ? { run: i } : {},
    ...it(t) ? { aside: t } : {}
  };
  return JSON.stringify(d);
}
const On = "This is not a Torchworn progress file.", rn = "This file is damaged. Nothing was changed.";
function Zo(s) {
  if (s.length > Wt) return { ok: !1, why: On };
  let a;
  try {
    a = JSON.parse(s);
  } catch {
    return { ok: !1, why: On };
  }
  if (!a || typeof a != "object" || a.app !== "torchworn" || typeof a.v != "number") return { ok: !1, why: On };
  if (a.v > Ht) return { ok: !1, why: "This file is from a newer version of the game. Update first, then try again." };
  if (!a.keys || typeof a.keys != "object" || Array.isArray(a.keys)) return { ok: !1, why: rn };
  const l = new Set(xn);
  for (const [d, o] of Object.entries(a.keys)) {
    if (!l.has(d) || typeof o != "string") return { ok: !1, why: rn };
    try {
      JSON.parse(o);
    } catch {
      return { ok: !1, why: rn };
    }
  }
  let i = 0;
  for (const d of ["aside", "run"]) {
    if (a[d] === void 0) continue;
    if (Number(a[d]?.version ?? 0) > Vi) return { ok: !1, why: "The run in this file is from a newer version of the game. Update first, then try again." };
    try {
      const c = Qi.fromState(structuredClone(a[d]));
      if (c.state.status !== "playing" || !c.getFloor()?.tiles?.length || !(c.state.hero.hp > 0)) throw new Error("not a run in progress");
      d === "run" && (i = Gs(c.state));
    } catch {
      return { ok: !1, why: rn };
    }
  }
  const t = typeof a.made == "string" && !Number.isNaN(Date.parse(a.made)) ? ` from ${new Date(a.made).toLocaleDateString()}` : "";
  return { ok: !0, file: a, what: `Progress${t}${i ? `, with a run on floor ${i}` : ", with no run under way"}${a.aside ? " and one set aside" : ""}` };
}
async function ed(s, a) {
  const l = new Map(xn.map((t) => [t, dn.getItem(t)])), i = (t) => Zi(() => {
    for (const d of xn) {
      const o = t(d);
      o == null ? dn.removeItem(d) : dn.setItem(d, o);
    }
  });
  return a.aside && !await Ua(Dt(s), a.aside) || a.run && !await Ua(s, a.run) ? !1 : i((t) => a.keys[t]) ? !0 : (i((t) => l.get(t)), !1);
}
function sd({ port: s }) {
  const a = k.useRef(null), [l, i] = k.useState(""), [t, d] = k.useState(null), o = async () => {
    try {
      await s.beforeExport();
      const m = URL.createObjectURL(new Blob([await Xo(s.slotKey, Zn)], { type: "application/json" })), h = document.createElement("a");
      h.href = m, h.download = `torchworn-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`, h.click(), window.setTimeout(() => URL.revokeObjectURL(m), 1e4), i("Saved to a file. Keep it somewhere other than this device.");
    } catch {
      i("The file could not be made.");
    }
  }, c = async (m) => {
    if (!m) return;
    if (d(null), m.size > Wt) {
      i("This is not a Torchworn progress file.");
      return;
    }
    const h = Zo(await m.text());
    h.ok ? (i(""), d(h)) : i(h.why);
  }, p = async () => {
    t && (s.beforeImport(), await ed(s.slotKey, t.file) ? s.onImported() : (s.onRefused(), d(null), i("There is not enough room on this device. Nothing was changed.")));
  };
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Your run, journal, unlocks and settings live only in this browser. A file moves them to another device. Scores stay behind." }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-set-options", children: [
      /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", "data-testid": "progress-save", onClick: () => void o(), children: "Save to a file" }),
      /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", "data-testid": "progress-load", onClick: () => a.current?.click(), children: "Bring back from a file" }),
      /* @__PURE__ */ e.jsx("input", { ref: a, type: "file", accept: "application/json,.json", hidden: !0, "data-testid": "progress-input", onChange: (m) => {
        c(m.target.files?.[0]), m.target.value = "";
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
        /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn spd-btn-ghost-danger", "data-testid": "progress-replace", onClick: () => void p(), children: "Replace it" })
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", role: "status", children: l })
  ] });
}
const nd = `Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`, ad = [
  ["three.js", "Copyright © 2010-2025 three.js authors"],
  ["React, React DOM and Scheduler", "Copyright (c) Meta Platforms, Inc. and affiliates."],
  ["Socket.IO client, Engine.IO client and their parsers", "Copyright (c) 2014-present Guillermo Rauch and Socket.IO contributors"],
  ["component-emitter", "Copyright (c) 2014 Component contributors <dev@component.io>"]
], td = "/games/shattered-LICENSE.txt", ld = "https://github.com/swena56/game-night/tree/main/shattered-dungeon", id = () => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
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
      /* @__PURE__ */ e.jsx("a", { href: td, target: "_blank", rel: "noopener noreferrer", children: "Read the licence" }),
      " or ",
      /* @__PURE__ */ e.jsx("a", { href: ld, target: "_blank", rel: "noopener noreferrer", children: "get the source code" }),
      "."
    ] }),
    /* @__PURE__ */ e.jsx("p", { children: "Lettering: Alegreya SC (Copyright 2011 The Alegreya Project Authors) and Barlow Semi Condensed (Copyright 2017 The Barlow Project Authors), under the SIL Open Font License 1.1. The licence comes with the fonts and is at openfontlicense.org." }),
    /* @__PURE__ */ e.jsx("p", { children: "Built with these, under the MIT License:" }),
    /* @__PURE__ */ e.jsx("ul", { children: ad.map(([s, a]) => /* @__PURE__ */ e.jsxs("li", { children: [
      /* @__PURE__ */ e.jsx("strong", { children: s }),
      /* @__PURE__ */ e.jsx("br", {}),
      a
    ] }, s)) }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-about-legal", children: nd })
  ] })
] }), rd = [
  ["display", "Display"],
  ["sound", "Sound"],
  ["gameplay", "Gameplay"],
  ["controls", "Controls"],
  ["access", "Accessibility"]
];
let rt = "display";
const od = [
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
], ot = (s) => `${Math.round(s * 100)}%`, Me = ({ title: s, children: a }) => /* @__PURE__ */ e.jsxs("section", { className: "spd-set-section", "aria-label": s, children: [
  /* @__PURE__ */ e.jsx("h4", { children: s }),
  a
] }), ce = ({
  label: s,
  hint: a,
  checked: l,
  onChange: i,
  disabled: t,
  testId: d
}) => /* @__PURE__ */ e.jsxs("label", { className: `spd-set-row ${t ? "is-disabled" : ""}`, children: [
  /* @__PURE__ */ e.jsxs("span", { className: "spd-set-label", children: [
    s,
    a && /* @__PURE__ */ e.jsx("small", { children: a })
  ] }),
  /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: l, disabled: t, onChange: (o) => i(o.target.checked), "data-testid": d })
] }), hs = ({
  label: s,
  hint: a,
  value: l,
  onChange: i,
  min: t = 0,
  max: d = 1,
  step: o = 0.05,
  testId: c
}) => /* @__PURE__ */ e.jsxs("label", { className: "spd-set-row", children: [
  /* @__PURE__ */ e.jsxs("span", { className: "spd-set-label", children: [
    s,
    a && /* @__PURE__ */ e.jsx("small", { children: a })
  ] }),
  /* @__PURE__ */ e.jsxs("span", { className: "spd-set-slider", children: [
    /* @__PURE__ */ e.jsx("input", { type: "range", min: t, max: d, step: o, value: l, "aria-valuetext": ot(l), onChange: (p) => i(parseFloat(p.target.value)), "data-testid": c }),
    /* @__PURE__ */ e.jsx("output", { children: ot(l) })
  ] })
] });
function gs({ label: s, hint: a, value: l, options: i, onChange: t, testId: d }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-set-row is-choice", children: [
    /* @__PURE__ */ e.jsxs("span", { className: "spd-set-label", children: [
      s,
      a && /* @__PURE__ */ e.jsx("small", { children: a })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-set-options", role: "group", "aria-label": s, children: i.map(([o, c]) => /* @__PURE__ */ e.jsx("button", { type: "button", className: `spd-btn ${l === o ? "spd-btn-accent" : ""}`, "aria-pressed": l === o, "data-testid": d && `${d}-${o}`, onClick: () => t(o), children: c }, o)) })
  ] });
}
const dd = ({ prefs: s, onChange: a, onClose: l, hudLayout: i, onHudLayoutChange: t, initialTab: d, progress: o }) => {
  const [c, p] = k.useState(d ?? rt), [m, h] = k.useState(!1), x = k.useRef(null), f = (T, F) => a({ ...s, [T]: F }), I = (T) => {
    rt = T, p(T), h(!1), x.current && (x.current.scrollTop = 0);
  }, b = () => {
    if (!m) return h(!0);
    h(!1), Ls.clear(), a({ ...tr(), heroTint: s.heroTint }), t({ ...lr });
  }, u = { prefs: s, onChange: a, set: f, hudLayout: i, onHudLayoutChange: t, progress: o };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-settings", "aria-labelledby": "spd-settings-heading", "data-testid": "settings", onClick: (T) => T.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { id: "spd-settings-heading", children: [
        /* @__PURE__ */ e.jsx(w, { name: "settings", size: 20 }),
        " Settings"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx(w, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-tabs spd-set-tabs", role: "group", "aria-label": "Settings section", children: rd.map(([T, F]) => /* @__PURE__ */ e.jsx("button", { type: "button", className: `tw-tab ${c === T ? "active" : ""}`, "aria-pressed": c === T, "data-testid": `settings-tab-${T}`, onClick: () => I(T), children: F }, T)) }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-set-body", ref: x, children: [
      c === "display" && /* @__PURE__ */ e.jsx(cd, { ...u }),
      c === "sound" && /* @__PURE__ */ e.jsx(hd, { ...u }),
      c === "gameplay" && /* @__PURE__ */ e.jsx(pd, { ...u }),
      c === "controls" && /* @__PURE__ */ e.jsx(md, { ...u }),
      c === "access" && /* @__PURE__ */ e.jsx(ud, { ...u }),
      /* @__PURE__ */ e.jsx(id, {}),
      /* @__PURE__ */ e.jsx("div", { className: "spd-set-foot", children: /* @__PURE__ */ e.jsx("button", { type: "button", className: `spd-btn ${m ? "spd-btn-danger" : ""}`, onClick: b, "data-testid": "settings-reset", children: m ? "Tap again to reset every tab" : "Reset all settings" }) })
    ] })
  ] }) });
}, cd = ({ prefs: s, onChange: a, set: l, hudLayout: i, onHudLayoutChange: t }) => {
  const d = s.gfxAuto !== !1, o = Va(s.graphicsOverrides), c = (h, x) => {
    const f = { ...o };
    x === "auto" ? delete f[h] : x === "true" || x === "false" ? f[h] = x === "true" : h === "particleQuality" || h === "textureDetail" || h === "modelDetail" ? f[h] = x : f[h] = Number(x), a({ ...s, gfxAuto: !1, graphicsOverrides: Va(f) });
  }, [p, m] = k.useState(() => typeof document < "u" && !!document.fullscreenElement);
  return k.useEffect(() => {
    const h = () => m(!!document.fullscreenElement);
    return document.addEventListener("fullscreenchange", h), () => document.removeEventListener("fullscreenchange", h);
  }, []), /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(Me, { title: "Graphics", children: [
      /* @__PURE__ */ e.jsx(
        gs,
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
        ". Auto steps down when play stutters and back up once it runs smoothly."
      ] }),
      /* @__PURE__ */ e.jsxs("details", { className: "spd-set-more", children: [
        /* @__PURE__ */ e.jsx("summary", { children: "Advanced graphics" }),
        /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Changing one of these turns Auto off. Picking a quality above clears them." }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-graphics-grid", children: od.map(({ key: h, label: x, options: f }) => /* @__PURE__ */ e.jsxs("label", { children: [
          /* @__PURE__ */ e.jsx("span", { children: x }),
          /* @__PURE__ */ e.jsxs("select", { value: String(o[h] ?? "auto"), onChange: (I) => c(h, I.target.value), children: [
            /* @__PURE__ */ e.jsx("option", { value: "auto", children: "Preset" }),
            f.map(([I, b]) => /* @__PURE__ */ e.jsx("option", { value: I, children: b }, I))
          ] })
        ] }, h)) }),
        /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Post-processing antialiasing needs bloom on. Your device may cap some of these." }),
        /* @__PURE__ */ e.jsx(ce, { label: "Performance panel", hint: "Frame time, draw calls and triangles", checked: !!s.showPerf, onChange: (h) => l("showPerf", h) })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs(Me, { title: "View", children: [
      /* @__PURE__ */ e.jsx(gs, { label: "Camera", value: s.cameraMode ?? "classic", options: [["classic", "Classic"], ["topdown", "Top-down"], ["close", "Close-up"]], onChange: (h) => l("cameraMode", h) }),
      /* @__PURE__ */ e.jsx(hs, { label: "Brightness", min: 0.7, max: 1.4, value: s.brightness ?? 1, onChange: (h) => l("brightness", h) }),
      /* @__PURE__ */ e.jsx(ce, { label: "Region colours", hint: "Each region has its own tint, and the view greys at low health", checked: s.colorGrade !== !1, onChange: (h) => l("colorGrade", h) }),
      /* @__PURE__ */ e.jsx(
        hs,
        {
          label: "Combat particles",
          hint: "0% turns them off",
          step: 0.1,
          value: s.combatParticles === !1 ? 0 : s.combatParticleIntensity ?? 1,
          onChange: (h) => a({ ...s, combatParticles: h > 0, combatParticleIntensity: h })
        }
      ),
      typeof document < "u" && document.fullscreenEnabled && /* @__PURE__ */ e.jsx(
        ce,
        {
          label: "Full screen",
          checked: p,
          onChange: (h) => {
            (h ? document.documentElement.requestFullscreen() : document.exitFullscreen()).catch(() => {
            });
          }
        }
      )
    ] }),
    /* @__PURE__ */ e.jsxs(Me, { title: "Interface", children: [
      /* @__PURE__ */ e.jsx(gs, { label: "Interface size", value: s.uiScale, options: [[90, "90%"], [100, "100%"], [115, "115%"], [130, "130%"]], onChange: (h) => l("uiScale", h) }),
      /* @__PURE__ */ e.jsx(ce, { label: "Larger text", hint: "Game log and item names", checked: s.largeText, onChange: (h) => l("largeText", h) }),
      /* @__PURE__ */ e.jsx(ce, { label: "Compact action bar", checked: i.actionBarMode === "compact", onChange: (h) => t({ ...i, actionBarMode: h ? "compact" : "standard" }) }),
      /* @__PURE__ */ e.jsx(ce, { label: "Corner map", hint: "On small screens the map button opens it", checked: !i.mapHidden, onChange: (h) => t({ ...i, mapHidden: !h }) }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-set-row is-choice", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "spd-set-label", children: [
          "Action bar buttons",
          /* @__PURE__ */ e.jsx("small", { children: "Anything left out stays in the Menu" })
        ] }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-set-options", role: "group", "aria-label": "Action bar buttons", children: er.map((h) => {
          const x = !i.dockHidden.includes(h);
          return /* @__PURE__ */ e.jsx("button", { type: "button", className: `spd-btn ${x ? "spd-btn-accent" : ""}`, "aria-pressed": x, "data-testid": `dock-${h}`, onClick: () => t({ ...i, dockHidden: x ? [...i.dockHidden, h] : i.dockHidden.filter((f) => f !== h) }), children: sr[h] }, h);
        }) })
      ] }),
      /* @__PURE__ */ e.jsx(gs, { label: "Controls held sideways", hint: "Which thumb gets the action bar on a phone turned on its side", value: i.dockSide, options: [["left", "Left"], ["right", "Right"]], onChange: (h) => t({ ...i, dockSide: h }) }),
      /* @__PURE__ */ e.jsx(ce, { label: "Collapse the game log", checked: i.logCollapsed, onChange: (h) => t({ ...i, logCollapsed: h }) }),
      Xn() && /* @__PURE__ */ e.jsx(ce, { label: "Show total floors", hint: "Floor 3/25 instead of Floor 3", checked: !!s.showConventionalDepth, onChange: (h) => l("showConventionalDepth", h) })
    ] })
  ] });
}, hd = ({ prefs: s, set: a }) => /* @__PURE__ */ e.jsxs(Me, { title: "Volume", children: [
  /* @__PURE__ */ e.jsx(hs, { label: "Master", value: s.masterVolume ?? 1, onChange: (l) => a("masterVolume", l) }),
  /* @__PURE__ */ e.jsx(hs, { label: "Effects", value: s.sfxVolume, onChange: (l) => a("sfxVolume", l) }),
  /* @__PURE__ */ e.jsx(hs, { label: "Music", value: s.musicVolume, onChange: (l) => a("musicVolume", l) }),
  /* @__PURE__ */ e.jsx(hs, { label: "Ambience", value: s.ambienceVolume, onChange: (l) => a("ambienceVolume", l) }),
  /* @__PURE__ */ e.jsx(hs, { label: "Interface", value: s.uiVolume, onChange: (l) => a("uiVolume", l) }),
  /* @__PURE__ */ e.jsx(hs, { label: "Unsettling sounds", hint: "Whispers, steps and breathing at low sanity", value: s.unsettlingVolume ?? 0.7, onChange: (l) => a("unsettlingVolume", l), testId: "pref-unsettling" })
] }), pd = ({ prefs: s, set: a, progress: l }) => {
  const [i, t] = k.useState(!1), [d, o] = k.useState(""), c = !!s.playNotes && Ls.any(), p = c ? nr(Ls.read(), Zn) : "", m = () => {
    const h = () => {
      t(!0), o("This browser blocks copying. Select the text instead.");
    }, x = navigator.clipboard?.writeText(p);
    x ? x.then(() => o("Copied. Paste it wherever you like."), h) : h();
  };
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(Me, { title: "Play", children: [
      /* @__PURE__ */ e.jsx(gs, { label: "Animation speed", value: s.animMode, options: [["normal", "Normal"], ["fast", "Fast"], ["instant", "Instant"]], onChange: (h) => a("animMode", h) }),
      /* @__PURE__ */ e.jsx(ce, { label: "Enemy intent markers", hint: "Show what each foe will do next", checked: s.intentPips !== !1, onChange: (h) => a("intentPips", h) }),
      /* @__PURE__ */ e.jsx(ce, { label: "Traces of earlier heroes", hint: "Your own fallen may be met again on later runs", checked: s.legacyTraces !== !1, onChange: (h) => a("legacyTraces", h), testId: "pref-traces" }),
      /* @__PURE__ */ e.jsx(ce, { label: "First-time tips", hint: "Explain new things as they appear", checked: s.contextTips !== !1, onChange: (h) => a("contextTips", h) }),
      /* @__PURE__ */ e.jsx(ce, { label: "Skip danger warnings", hint: "Step on traps and lava, drink unknown potions near foes, or use forge stations, without being asked", checked: !!s.skipConfirms, onChange: (h) => a("skipConfirms", h) })
    ] }),
    l && /* @__PURE__ */ e.jsx(Me, { title: "Your progress", children: /* @__PURE__ */ e.jsx(sd, { port: l }) }),
    /* @__PURE__ */ e.jsxs(Me, { title: "Play notes", children: [
      /* @__PURE__ */ e.jsx(
        ce,
        {
          label: "Keep play notes on this device",
          hint: "Your hero, path and what killed you, and totals of time per floor, healing, guardian fights, taps, offers turned down and deaths, in solo runs. Never sent anywhere. Dropped after 30 days; turning this off deletes them.",
          checked: !!s.playNotes,
          onChange: (h) => {
            Ls.clear(), t(!1), o(""), a("playNotes", h);
          },
          testId: "pref-play-notes"
        }
      ),
      c && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsxs("div", { className: "spd-set-options", children: [
          /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", onClick: m, "data-testid": "copy-play-notes", children: "Copy my play notes" }),
          /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", "aria-expanded": i, onClick: () => t(!i), children: i ? "Hide" : "Read them" }),
          /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", onClick: () => {
            Ls.clear(), t(!1), o("Deleted.");
          }, children: "Delete" })
        ] }),
        i && /* @__PURE__ */ e.jsx("pre", { className: "spd-report-preview", "data-testid": "play-notes-text", children: p })
      ] }),
      /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", role: "status", children: d })
    ] })
  ] });
}, md = ({ prefs: s, set: a, hudLayout: l, onHudLayoutChange: i }) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
  /* @__PURE__ */ e.jsxs(Me, { title: "Touch and mouse", children: [
    /* @__PURE__ */ e.jsx(
      ce,
      {
        label: "On-screen D-pad",
        hint: "Tapping the floor to move always works",
        checked: ar(l, s.showDpad, !1),
        onChange: (t) => {
          l.mobileInputMode !== "auto" && i({ ...l, mobileInputMode: "auto" }), a("showDpad", t);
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
  /* @__PURE__ */ e.jsxs(Me, { title: "Keyboard", children: [
    /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
      "Pick an action, then press its new key. ",
      cn("help", s.keyBindings).map(hn).join("/"),
      " lists every shortcut."
    ] }),
    /* @__PURE__ */ e.jsx(xd, { bindings: s.keyBindings ?? {}, onChange: (t) => a("keyBindings", t) })
  ] })
] }), ud = ({ prefs: s, onChange: a, set: l }) => {
  const i = s.mindEffects ?? "full", t = s.colorVision ?? "off", d = s.reduceMotion ? "Already off with reduced motion" : void 0;
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(Me, { title: "Motion and flashing", children: [
      /* @__PURE__ */ e.jsx(ce, { label: "Reduce motion", hint: "No screen shake, hit pauses or pulsing overlays", checked: s.reduceMotion, onChange: (o) => l("reduceMotion", o) }),
      /* @__PURE__ */ e.jsx(ce, { label: "Camera shake", hint: d, disabled: s.reduceMotion, checked: !s.reduceMotion && s.combatShake !== !1, onChange: (o) => l("combatShake", o) }),
      /* @__PURE__ */ e.jsx(ce, { label: "Pause on heavy hits", hint: d, disabled: s.reduceMotion, checked: !s.reduceMotion && s.combatHitStop !== !1, onChange: (o) => l("combatHitStop", o) }),
      /* @__PURE__ */ e.jsx(ce, { label: "Combat flashes", checked: s.combatFlashes !== !1, onChange: (o) => l("combatFlashes", o) }),
      /* @__PURE__ */ e.jsx(ce, { label: "Steady flame", hint: "Your torch never flickers", checked: !!s.steadyFlame, onChange: (o) => l("steadyFlame", o), testId: "pref-steady-flame" })
    ] }),
    /* @__PURE__ */ e.jsxs(Me, { title: "Low sanity", children: [
      /* @__PURE__ */ e.jsx(gs, { label: "Visions", hint: "Looks only; the rules stay the same", testId: "pref-mind", value: i, options: [["full", "Full"], ["reduced", "Reduced"], ["off", "Off"]], onChange: (o) => l("mindEffects", o) }),
      /* @__PURE__ */ e.jsx(ce, { label: "Blurred screen edges", disabled: i === "off", checked: i !== "off" && s.mindDistortion !== !1, onChange: (o) => l("mindDistortion", o), testId: "pref-distortion" })
    ] }),
    /* @__PURE__ */ e.jsxs(Me, { title: "Colour and shape", children: [
      /* @__PURE__ */ e.jsx(
        gs,
        {
          label: "Colour vision",
          value: t,
          options: Tt.map(({ id: o, label: c }) => [o, c]),
          onChange: (o) => a({ ...s, colorVision: o, shapeCues: o !== "off" ? !0 : s.shapeCues })
        }
      ),
      t !== "off" && /* @__PURE__ */ e.jsx(Ko, { mode: t }),
      /* @__PURE__ */ e.jsx(ce, { label: "Shape cues", hint: "Threat tiles show ✕ melee, ○ ranged, ◇ area", checked: !!s.shapeCues, onChange: (o) => l("shapeCues", o) })
    ] }),
    /* @__PURE__ */ e.jsxs(Me, { title: "Hearing and screen readers", children: [
      /* @__PURE__ */ e.jsx(ce, { label: "Sound captions", hint: "Important sounds in words, with their direction", checked: s.soundCaptions === !0, onChange: (o) => l("soundCaptions", o), testId: "pref-captions" }),
      /* @__PURE__ */ e.jsx(ce, { label: "Audio guide", hint: "Chimes from nearby doors, stairs, traps and lava", checked: !!s.audioCues, onChange: (o) => l("audioCues", o) }),
      /* @__PURE__ */ e.jsx(ce, { label: "Announce the game log", hint: "Screen readers speak danger, bosses and finds", checked: s.announceLog !== !1, onChange: (o) => l("announceLog", o) })
    ] })
  ] });
}, xd = ({ bindings: s, onChange: a }) => {
  const [l, i] = k.useState(null), [t, d] = k.useState("");
  return k.useEffect(() => {
    if (!l) return;
    const o = (c) => {
      if (c.preventDefault(), c.stopPropagation(), c.key === "Escape") {
        i(null);
        return;
      }
      if (ir(c.key) || /^Digit[1-4]$/.test(c.code)) {
        d(`${hn(c.key)} is already taken (movement, quickslots or pausing); pick another key.`);
        return;
      }
      const p = Ya(c.key), m = Ga.find((x) => x.id !== l && cn(x.id, s).includes(p)), h = { ...s, [l]: [p] };
      if (m) {
        const x = cn(m.id, s).filter((f) => f !== p);
        h[m.id] = x.length ? x : m.keys.filter((f) => Ya(f) !== p), d(`${hn(p)} moved from ${m.label}.`);
      } else
        d("");
      a(h), i(null);
    };
    return window.addEventListener("keydown", o, !0), () => window.removeEventListener("keydown", o, !0);
  }, [l, s, a]), /* @__PURE__ */ e.jsxs("div", { className: "spd-rebind", "data-testid": "key-rebind", children: [
    Ga.filter((o) => o.rebindable).map((o) => /* @__PURE__ */ e.jsxs("div", { className: "spd-rebind-row", children: [
      /* @__PURE__ */ e.jsx("span", { children: o.label }),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: `spd-btn ${l === o.id ? "spd-btn-accent" : ""}`,
          "aria-label": `Rebind ${o.label}`,
          onClick: () => i(l === o.id ? null : o.id),
          children: l === o.id ? "Press a key…" : cn(o.id, s).map(hn).join(" / ")
        }
      )
    ] }, o.id)),
    t && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: t }),
    /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => {
      a({}), d("");
    }, children: "Reset keys to defaults" })
  ] });
}, wd = ({
  eng: s,
  state: a,
  hero: l,
  floor: i,
  classDefName: t,
  ready: d,
  modal: o,
  setModal: c,
  setTargetMode: p,
  coopState: m,
  coopLobby: h,
  coopClient: x,
  coopServerUrl: f,
  setCoopServerUrl: I,
  coopConnected: b,
  autoCoopRoomCode: u,
  roomSlotKey: T,
  maxDepth: F,
  testMap: B,
  isDevDebug: O,
  prefs: y,
  setPrefs: C,
  hudLayout: A,
  onHudLayoutChange: R,
  achievements: X,
  history: V,
  journalTab: z,
  setJournalTab: J,
  abandonAsk: H,
  setAbandonAsk: q,
  asideMark: j,
  markText: U,
  onPutAside: he,
  onBackToAside: G,
  onConfirmAbandon: ae,
  onRestart: xe,
  onStartSetup: re,
  titleOpen: Ae,
  setTitleOpen: ze,
  onPlayUiSound: L,
  descent: Ie,
  onFinishDescent: de,
  arrival: He,
  lateRun: ue,
  backAfter: pe,
  setBackAfter: Ve,
  relicKey: Te,
  putOff: _e,
  setPutOff: as,
  edgeKey: Be,
  putOffEdge: Ne,
  setPutOffEdge: Ue,
  levelUpDismissed: Qe,
  setLevelUpDismissed: Fe,
  stationId: we,
  onStepPastStation: Ce,
  challengeId: ge,
  sandboxOpen: Oe,
  setSandboxOpen: ye,
  replayOpen: te,
  setReplayOpen: De,
  replayFrames: Ge,
  partyInspectId: Ye,
  isMate: Je,
  testPanel: rs,
  setTestPanel: $,
  testSpec: Y,
  setTestSpec: r,
  testPlacement: N,
  setTestPlacement: E,
  coopDiag: P,
  showCoopDiagOverlay: W,
  setShowCoopDiagOverlay: Z,
  onRequestCoopSync: D,
  chasmPrompt: Q,
  setChasmPrompt: ve,
  showEndModal: We,
  setShowEndModal: le,
  settlement: Pe,
  bestItem: ys,
  onEndless: yn,
  onOpenRoomResults: ts,
  onToast: vs,
  onConnectCoop: Es,
  onDispatchCoopOrLocal: je,
  onSyncAndSave: be,
  onForceRefresh: Se,
  onFlushSave: Rs,
  onSetSavesOpen: Bs,
  onTileClick: v,
  sanctuarySlot: oe
}) => {
  const Fs = i?.inscription;
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    s && o === "inventory" && /* @__PURE__ */ e.jsx(
      fo,
      {
        engine: s,
        onOpenSwap: () => c("swap"),
        onClose: () => c("none"),
        onStartThrow: (S) => p({ kind: "throw", itemId: S }),
        onStartZap: (S) => p({ kind: "zap", itemId: S }),
        onCoopCommand: m ? (S) => je(S, () => {
        }) : void 0,
        onRefresh: () => {
          be(), Se();
        }
      }
    ),
    s && o === "quest" && /* @__PURE__ */ e.jsx(
      Co,
      {
        engine: s,
        onCoopCommand: m ? (S) => je(S, () => {
        }) : void 0,
        onClose: () => c("none"),
        onRefresh: () => {
          be(), Se();
        }
      }
    ),
    l && o === "classSelect" && /* @__PURE__ */ e.jsx(
      Io,
      {
        current: l.heroClass,
        challenges: a && It(a.config.seed) ? [] : a?.config.challenges,
        difficulty: a?.config.difficulty,
        ascensionLevel: a?.config.ascensionLevel ?? 0,
        maxDepth: a?.config.maxDepth ?? F,
        origin: a?.config.origin,
        aids: a?.config.aids,
        cloak: {
          id: y.heroTint,
          onPick: (S) => C((_) => {
            const fe = { ..._, heroTint: S };
            return dr(fe), fe;
          })
        },
        achievements: X,
        onStartDaily: m ? void 0 : (S) => ae(() => xe(S, [], or(), "normal", 0, 25, !1, !1, {})),
        onStartCode: m ? void 0 : (S, _) => ae(() => re(S, _)),
        onStartWeekly: m ? void 0 : (S) => ae(
          () => xe(S, rr(Ka()), Ka(), "normal", 0, 25, !1, !1, {})
        ),
        classOnly: !!m,
        onSelect: (S, _, fe, se, K, ls, ks, ms, Ps) => {
          m ? je({ type: "switch_class", heroClass: S }, () => {
          }) : ae(
            () => xe(S, _, ms, fe, se, K, ls, ks, Ps)
          );
        },
        onClose: () => c("none")
      }
    ),
    H && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop spd-confirm-backdrop", "data-testid": "abandon-confirm", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-confirm", role: "alertdialog", "aria-modal": "true", "aria-labelledby": "spd-abandon-title", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsx("h3", { id: "spd-abandon-title", children: "Abandon this run?" }) }),
      /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
        "Your ",
        H.className,
        " on floor ",
        H.depth,
        " (level ",
        H.level,
        ") will be lost if you abandon it.",
        " ",
        j ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          "Another run is already set aside (",
          U(j),
          "), and there is room for one."
        ] }) : "Or set it aside, and come back to it from the main menu."
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-confirm-actions", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", autoFocus: !0, onClick: () => q(null), children: "Keep playing" }),
        !j && !m && !B && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-accent",
            "data-testid": "set-aside",
            onClick: () => {
              const S = H.onOk;
              q(null), he(S);
            },
            children: "Set it aside"
          }
        ),
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-danger",
            onClick: () => {
              const S = H.onOk;
              q(null), S();
            },
            children: "Abandon run"
          }
        )
      ] })
    ] }) }),
    m && m.status === "playing" && (() => {
      const S = x?.playerId ?? "", _ = m.rush?.drafts[S] ?? [], fe = m.rush ? m.heroOrder.filter((se) => (m.rush.drafts[se]?.length ?? 0) > 0 && !m.heroes[se]?.dead) : [];
      return !m.rush || _.length === 0 && fe.length === 0 ? null : /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-rush-draft", "data-testid": "coop-rush-draft", children: [
        /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsxs("h3", { children: [
          /* @__PURE__ */ e.jsx(w, { name: "sword", size: 20 }),
          " Party Boss Rush: pick your reward (",
          m.rush.stage + 1,
          " of 5)"
        ] }) }),
        _.length > 0 ? /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))" }, children: _.map((se) => {
          const K = Ke[se], ls = {
            id: `draft-${se}`,
            templateId: se,
            name: K.name,
            category: K.category,
            quantity: 1,
            level: 0,
            identified: !0,
            stackable: K.stackable,
            tier: K.tier
          };
          return /* @__PURE__ */ e.jsxs(
            "button",
            {
              className: "spd-item-tile",
              onClick: () => void je({ type: "rush_pick", templateId: se }, () => {
              }),
              children: [
                /* @__PURE__ */ e.jsx(Re, { item: ls, displayColor: K.color, size: 30 }),
                /* @__PURE__ */ e.jsxs("strong", { children: [
                  K.name,
                  se === "potion_healing" ? " ×3" : se === "scroll_upgrade" ? " ×2" : ""
                ] }),
                /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: K.description })
              ]
            },
            se
          );
        }) }) : /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
          "Waiting for ",
          fe.map((se) => m.heroes[se]?.playerName ?? "a teammate").join(", "),
          " to pick…"
        ] })
      ] }) });
    })(),
    oe,
    Ie && /* @__PURE__ */ e.jsx(cr, { region: Ie.region, depth: Ie.depth, onDone: de }),
    He && !Ie && a?.status === "playing" && /* @__PURE__ */ e.jsxs("div", { className: "spd-arrival", role: "status", "data-testid": "arrival-card", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-arrival-kicker", children: [
        "Floor 1 · ",
        He.region
      ] }),
      /* @__PURE__ */ e.jsx("strong", { className: "spd-arrival-line", children: hr[He.regionId] ?? "The dark goes on further than your light." }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-arrival-rule", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx(w, { name: "torch", size: 14 }) }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-arrival-goal", children: "Find the stairs down. Keep the flame fed: oil flasks, and the cold sconces on the walls." })
    ] }),
    d && ue && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-confirm", role: "alertdialog", "aria-modal": "true", "aria-label": "Your earlier run has loaded", "data-testid": "late-run", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsx("h3", { children: "Your earlier run has loaded" }) }),
      /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
        "It is on floor ",
        ue.floor,
        ", turn ",
        ue.turn,
        ". Only one of the two can go on. Nothing has been written over it."
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-confirm-actions", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: ue.drop, children: "Keep the new run" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", autoFocus: !0, onClick: ue.use, children: "Go back to it" })
      ] })
    ] }) }),
    d && pe && s && a?.status === "playing" && !Ae && o === "none" && /* @__PURE__ */ e.jsx(pr, { engine: s, mark: pe, onClose: () => Ve(null) }),
    s && a?.status === "playing" && o === "none" && Te && _e !== Te && /* @__PURE__ */ e.jsx(
      Fo,
      {
        offer: a.hero.relicOffer,
        held: a.hero.runRelics ?? [],
        slots: kt(a.hero),
        onPick: (S, _) => void je(
          { type: "choose_relic", relicId: S, replaceId: _ },
          () => s.chooseRelic(S, _)
        ),
        onLater: () => as(Te)
      }
    ),
    s && a?.status === "playing" && o === "none" && (!Te || _e === Te) && !a.boonOffer?.length && !Ie && a.hero.prepOffer && /* @__PURE__ */ e.jsx(
      Bo,
      {
        offer: a.hero.prepOffer,
        onPick: (S) => void je({ type: "choose_prep", choice: S }, () => s.choosePrep(S))
      }
    ),
    s && a?.status === "playing" && o === "none" && (!Te || _e === Te) && Be && Ne !== Be && (() => {
      const { itemId: S, options: _ } = a.hero.edgeOffer, fe = [a.hero.equipment.weapon, a.hero.equipment.armor, ...a.hero.inventory].find(
        (se) => se?.id === S
      );
      return /* @__PURE__ */ e.jsx(
        At,
        {
          title: "Choose an edge",
          icon: "spark",
          testId: "edge-draft",
          intro: fe ? `${s.getDisplayName(fe)} can take an edge. It keeps the one you choose for good.` : "Your gear keeps the edge you choose.",
          options: _.flatMap((se) => {
            const K = mr.get(se);
            return K ? [{ id: se, name: K.name, icon: K.icon, lines: [K.text] }] : [];
          }),
          verb: (se) => `Take ${se}`,
          onChoose: (se) => void je({ type: "choose_edge", itemId: S, edge: se }, () => s.chooseEdge(S, se)),
          onLater: () => Ue(Be)
        }
      );
    })(),
    s && !m && a?.status === "playing" && (a.rush?.draft.length ?? 0) > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-rush-draft", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(w, { name: "sword", size: 20 }),
        " Boss Rush: pick your reward (",
        (a.rush?.stage ?? 0) + 1,
        " of 5)"
      ] }) }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))" }, children: a.rush.draft.map((S) => {
        const _ = Ke[S], fe = {
          id: `draft-${S}`,
          templateId: S,
          name: _.name,
          category: _.category,
          quantity: 1,
          level: 0,
          identified: !0,
          stackable: _.stackable,
          tier: _.tier
        };
        return /* @__PURE__ */ e.jsxs(
          "button",
          {
            className: "spd-item-tile",
            onClick: () => {
              s.pickRushDraft(S), be();
            },
            children: [
              /* @__PURE__ */ e.jsx(Re, { item: fe, displayColor: _.color, size: 30 }),
              /* @__PURE__ */ e.jsxs("strong", { children: [
                _.name,
                S === "potion_healing" ? " ×3" : S === "scroll_upgrade" ? " ×2" : ""
              ] }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: _.description })
            ]
          },
          S
        );
      }) })
    ] }) }),
    s && o === "none" && !Qe && (l?.pendingLevelUpChoices?.length ?? 0) > 0 && a?.status === "playing" && /* @__PURE__ */ e.jsx(
      Ro,
      {
        engine: s,
        onChoose: (S) => {
          m ? je({ type: "spend_talent", talentId: S }, () => {
          }) : (s.chooseLevelUpTalent(S), be());
        },
        onDismiss: () => Fe(!0)
      }
    ),
    s && o === "alchemy" && /* @__PURE__ */ e.jsx(
      yo,
      {
        engine: s,
        onCoopCommand: m ? (S) => je(S, () => {
        }) : void 0,
        onClose: () => c("none"),
        onRefresh: () => {
          be(), Se();
        }
      }
    ),
    s && o === "shop" && /* @__PURE__ */ e.jsx(
      uo,
      {
        engine: s,
        onCoopCommand: m ? (S) => je(S, () => {
        }) : void 0,
        onClose: () => c("none"),
        onRefresh: () => {
          be(), Se();
        }
      }
    ),
    s && o === "station" && we && /* @__PURE__ */ e.jsx(
      ko,
      {
        offer: s.getStationOffer(we),
        onUse: () => void je(
          { type: "use_station", stationId: we },
          () => s.getFloor().campfires?.some((S) => S.id === we) ? s.tradeAtCampfire(we) : s.activateStation(we)
        ),
        onPast: () => Ce(we),
        onClose: () => c("none")
      }
    ),
    s && o === "challenge" && ge && /* @__PURE__ */ e.jsx(
      No,
      {
        engine: s,
        challengeId: ge,
        onClose: () => c("none"),
        onRefresh: () => {
          be(), Se();
        }
      }
    ),
    s && o === "meeting" && (() => {
      const S = s.getAdjacentMeeting();
      return S ? /* @__PURE__ */ e.jsx(
        Pr,
        {
          engine: s,
          meeting: S,
          onClose: () => c("none"),
          onAnswer: (_) => {
            je({ type: "meeting", choice: _ }, () => s.answerMeeting(_)), c("none"), m || (be(), Se());
          }
        }
      ) : null;
    })(),
    s && o === "shrine" && (() => {
      const S = s.getAdjacentShrine();
      return S ? /* @__PURE__ */ e.jsx(
        vo,
        {
          engine: s,
          shrine: S,
          onCoopAccept: m ? (_, fe) => void je({ type: "use_shrine", shrineId: _, grand: fe }, () => {
          }) : void 0,
          onClose: () => c("none"),
          onRefresh: () => {
            be(), Se();
          }
        }
      ) : null;
    })(),
    s && o === "hero" && /* @__PURE__ */ e.jsx(
      wo,
      {
        engine: s,
        onCoopCommand: m ? (S) => je(S, () => {
        }) : void 0,
        onClose: () => c("none"),
        onRefresh: () => {
          be(), Se();
        }
      }
    ),
    i && Fs?.read && o === "inscription" && /* @__PURE__ */ e.jsx(
      Sr,
      {
        floor: i,
        mark: Fs,
        onClose: () => c("none"),
        onCodex: () => c("inscriptionCodex")
      }
    ),
    s && (o === "journal" || o === "inscriptionCodex") && /* @__PURE__ */ e.jsx(
      To,
      {
        engine: s,
        openInscriptions: o === "inscriptionCodex",
        openTab: z,
        history: V,
        achievements: X,
        onClose: () => {
          J(void 0), c("none");
        },
        onReplaySeed: m ? void 0 : (S) => ae(() => {
          c("none"), re(S, l?.heroClass);
        })
      }
    ),
    o === "settings" && /* @__PURE__ */ e.jsx(
      dd,
      {
        prefs: y,
        onChange: C,
        onClose: () => c("none"),
        hudLayout: A,
        onHudLayoutChange: R,
        progress: m || B ? void 0 : {
          slotKey: T,
          beforeExport: Rs,
          beforeImport: () => {
            Bs(!1);
          },
          onImported: () => window.location.reload(),
          onRefused: () => {
            Bs(!0);
          }
        }
      }
    ),
    o === "shortcuts" && /* @__PURE__ */ e.jsx(Do, { bindings: y.keyBindings, onClose: () => c("none") }),
    o === "look" && a && s && /* @__PURE__ */ e.jsx(
      ur,
      {
        state: a,
        look: s,
        onClose: () => c("none"),
        onWalk: (S, _) => {
          c("none"), v(S, _);
        }
      }
    ),
    o === "report" && a && /* @__PURE__ */ e.jsx(xr, { state: a, build: Zn, onClose: () => c("pause") }),
    o === "rules" && /* @__PURE__ */ e.jsx(
      Po,
      {
        discoveredEnemies: a?.discoveredEnemies ?? [],
        chronicle: a?.chronicle,
        onClose: () => c("pause")
      }
    ),
    o === "pause" && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: () => c("none"), "data-testid": "pause-menu", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-pause", onClick: (S) => S.stopPropagation(), children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsx("h3", { children: "Paused" }) }),
      a && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line spd-pause-sub", children: [
        t,
        " · Level ",
        a.hero.level,
        " · Floor ",
        Gs(a),
        $t(y) ? `/${a.config.maxDepth}` : "",
        " · Turn ",
        a.turn,
        m ? " · Co-op keeps going while you are here" : ""
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-pause-list", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", autoFocus: !0, onClick: () => c("none"), children: "Resume" }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => c("settings"), children: [
          /* @__PURE__ */ e.jsx(w, { name: "settings" }),
          " Settings"
        ] }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => c("shortcuts"), children: "Controls & shortcuts" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => c("rules"), children: "Rules & bestiary codex" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => c("look"), children: "Look around" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => c("report"), children: "Report a problem" }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => c("journal"), children: [
          /* @__PURE__ */ e.jsx(w, { name: "journal" }),
          " Journal & bestiary"
        ] }),
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            onClick: () => {
              c("none"), ye(!0);
            },
            children: "Training courtyard"
          }
        ),
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            onClick: () => {
              c("none"), De(!0);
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
              Rs(), ze(!0), c("none");
            },
            children: "Main menu"
          }
        ),
        !m && a?.status === "playing" && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-danger",
            onClick: () => ae(() => {
              c("none"), xe();
            }),
            children: "Abandon run"
          }
        )
      ] }),
      a && !m && mn(a.config) && /* @__PURE__ */ e.jsx(Vo, { setup: un(a.config) }),
      /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Your run is saved as you play. Esc resumes." })
    ] }) }),
    Oe && /* @__PURE__ */ e.jsx(Qo, { heroClass: a?.hero.heroClass ?? "warrior", onClose: () => ye(!1) }),
    te && a && /* @__PURE__ */ e.jsx(Jo, { bundle: gr(a, Ge), onClose: () => De(!1) }),
    o === "coop" && x && /* @__PURE__ */ e.jsx(
      Br,
      {
        client: x,
        serverUrl: f,
        onServerUrlChange: I,
        connected: b,
        lobby: h,
        defaultRoomCode: u ?? (T.startsWith("room_") ? T.split("_")[1] : void 0),
        onConnect: Es,
        onClose: () => c("none")
      }
    ),
    o === "trade" && m && x && l && s && /* @__PURE__ */ e.jsx(
      Fr,
      {
        initialTargetId: Ye ?? void 0,
        allies: m.heroOrder.filter((S) => S !== x.playerId && Je(m, x.playerId, S)).map((S) => m.heroes[S]).filter((S) => S && !S.dead && Math.max(Math.abs(S.x - l.x), Math.abs(S.y - l.y)) <= 2),
        items: l.inventory,
        getDisplayName: (S) => s.getDisplayName(S),
        getDisplayColor: (S) => s.getItemDisplayColor(S),
        me: l,
        onHand: (S, _) => {
          const fe = !S.isBot && [0, 1, 2, 3].every((se) => S.quickslots[se] && S.inventory.some((K) => K.id === S.quickslots[se]));
          return je(
            fe ? { type: "party_ask", kind: "hand", targetHeroId: S.id, itemId: _ } : { type: "give_item", targetHeroId: S.id, itemId: _, quick: !0 },
            () => {
            }
          );
        },
        onGive: (S, _, fe) => je({ type: "give_item", targetHeroId: S, itemId: _, quantity: fe }, () => {
        }),
        onClose: () => c("none")
      }
    ),
    s && O && rs && !m && /* @__PURE__ */ e.jsx(
      Tr,
      {
        engine: s,
        spec: Y,
        onSpec: r,
        placement: N,
        onPlacement: E,
        onRefresh: () => {
          be(), Se();
        },
        onClose: () => {
          $(!1), E(null);
        }
      }
    ),
    s && o === "debug" && O && /* @__PURE__ */ e.jsx(
      Eo,
      {
        engine: s,
        onConclude: m ? void 0 : () => {
          c("none"), be(), Se();
        },
        onOpenTestMap: m ? void 0 : () => {
          s.debugLoadTestMap(s.state.currentDepth), $(!0), c("none"), be(), Se();
        },
        coopState: m,
        coopDiag: P,
        showCoopDiagOverlay: W,
        onToggleCoopDiagOverlay: () => Z((S) => !S),
        onRequestCoopSync: () => {
          D();
        },
        onClose: () => c("none"),
        onRefresh: () => {
          be(), Se();
        }
      }
    ),
    O && W && m && /* @__PURE__ */ e.jsxs(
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
                onClick: () => Z(!1),
                children: /* @__PURE__ */ e.jsx(w, { name: "close", size: 12 })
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
            P.packetsReceived,
            " eligible=[",
            (m.eligibleHeroIds ?? []).join(","),
            "]"
          ] }),
          m.heroOrder.map((S) => {
            const _ = m.heroes[S];
            return _ ? /* @__PURE__ */ e.jsxs("div", { style: { color: _.isBot ? "var(--frost-hi)" : "#f8fafc", marginTop: 2 }, children: [
              _.playerName.slice(0, 12),
              " @(",
              _.x,
              ",",
              _.y,
              ") ",
              _.hp,
              "/",
              _.maxHp,
              _.botState ? ` [${_.botState.mode}:${_.botState.objective?.kind ?? "none"} s=${_.botState.stuckCount} rej=${_.botState.rejects ?? 0} pf=${_.botState.pathFails ?? 0}${_.personality ? ` ${_.personality}` : ""}${_.botState.orderId ? " ord" : ""}]` : "",
              _.botState?.lastDecisionReason ? /* @__PURE__ */ e.jsx("div", { style: { opacity: 0.7, paddingLeft: 8 }, children: _.botState.lastDecisionReason.slice(0, 70) }) : null,
              m.intents[S] ? ` ->${m.intents[S].label}` : ""
            ] }, S) : null;
          })
        ]
      }
    ),
    s && Q && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: () => ve(!1), children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end", onClick: (S) => S.stopPropagation(), children: [
      /* @__PURE__ */ e.jsxs("h3", { style: { margin: 0, color: "var(--blood-hi)" }, children: [
        /* @__PURE__ */ e.jsx(w, { name: "warning", size: 20 }),
        " Jump into the Chasm?"
      ] }),
      /* @__PURE__ */ e.jsxs("p", { style: { margin: 0, fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: [
        "You are not levitating! Jumping drops you to Floor ",
        Gs(s.state) + 1,
        " for ~35% max HP fall damage and bleeding."
      ] }),
      /* @__PURE__ */ e.jsx("p", { style: { margin: 0, fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: s.previewFall() }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", children: [
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-danger",
            onClick: () => {
              ve(!1), s.fallIntoChasm(), be();
            },
            children: "Jump Down"
          }
        ),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => ve(!1), children: "Cancel" })
      ] })
    ] }) }),
    s && a && !m && a.status === "playing" && a.hasAmulet && !a.ascending && o === "none" && /* @__PURE__ */ e.jsx(
      Ao,
      {
        offer: s.crownOffer(),
        onChoose: (S) => {
          S === "climb" ? s.beginAmuletAscent() : s.claimAmuletVictory(S), be();
        }
      }
    ),
    a && s && a.status === "dead" && !We && !m?.match && !y.reduceMotion && y.animMode !== "instant" && /* @__PURE__ */ e.jsx(Oo, { state: a, onDone: () => le(!0) }),
    a && s && a.status === "victory" && a.ending && !We && !m?.match && /* @__PURE__ */ e.jsx(
      Mo,
      {
        state: a,
        still: y.reduceMotion || y.animMode === "instant",
        onDone: () => le(!0)
      }
    ),
    a && s && a.status !== "playing" && We && o === "none" && !m?.match && /* @__PURE__ */ e.jsx(
      qo,
      {
        state: a,
        eng: s,
        settlement: Pe,
        bestItem: ys,
        prefs: y,
        coopState: m,
        coopServerUrl: f,
        aside: j ? { what: U(j), onBack: () => void G() } : void 0,
        onEndless: yn,
        onAgain: () => xe(a.hero.heroClass),
        onReplay: () => mn(a.config) ? re(un(a.config)) : xe(a.hero.heroClass, a.config.challenges, a.config.seed),
        onPractice: (S) => xe(a.hero.heroClass, [], void 0, a.config.difficulty, 0, 25, !1, !1, {
          practice: S
        }),
        onNewRun: () => c("classSelect"),
        onJournal: () => c("journal"),
        onOpenRoomResults: ts ? () => {
          le(!1), ts();
        } : void 0,
        onToast: vs
      }
    )
  ] });
};
export {
  wd as PromptHost
};
