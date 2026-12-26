import { r as N, j as e, R as Ke } from "./shattered-chunk-react-XGxoARbO.js";
import { i as pt, s as ta, R as Da, O as ps, v as la, H as Z, C as Es, h as mt, U as w, r as va, m as _e, M as Je, n as ka, T as ut, a as xt, I as $e, b as gt, c as jt, w as bt, o as ft, d as yt, E as vt, e as kt, f as ks, g as Pa, u as Rs, j as Nt, k as wt, l as hs, p as Oa, q as Ct, t as St, x as La, W as $t, y as Bs, z as It, A as Tt, B as Dt, D as Et, F as Rt, G as ma, J as Bt, K as _t, L as Ma, N as In, P as Os, Q as Ft, S as At, V as Tn, X as Pt, Y as Ot, Z as ds, _ as Lt, $ as Ea, a0 as Mt, a1 as zt, a2 as qe, a3 as Ra, a4 as Na, a5 as Ht, a6 as Dn, a7 as En, a8 as Rn, a9 as Wt, aa as za, ab as Ha, ac as Bn, ad as qt, ae as Ut, af as Gt, ag as wa, ah as _n, ai as ys, aj as Yt, ak as Kt, al as Wa, am as Vt, an as qa, ao as Ua, ap as Hs, aq as Qt, ar as Jt, as as Ga, at as Xt, au as Ya, av as _s, aw as Ka, ax as Fs, ay as Zt, az as ls, aA as el, aB as Va, aC as sl, aD as es, aE as Fn, aF as An, aG as al, aH as Ws, aI as ua, aJ as nl, aK as vs, aL as Qa, aM as $s, aN as Ja, aO as tl, aP as Is, aQ as ll, aR as xa, aS as Xa, aT as Za, aU as fs, aV as il, aW as qs, aX as rl, aY as en, aZ as ol, a_ as dl, a$ as cl, b0 as sn, b1 as an, b2 as hl, b3 as pl, b4 as Pn, b5 as ml, b6 as ul, b7 as xl, b8 as gl, b9 as Ba, ba as On, bb as Ln, bc as jl, bd as bl, be as fl, bf as Ca, bg as as, bh as Qs, bi as yl, bj as vl, bk as kl, bl as Nl, bm as nn, bn as wl, bo as Cl, bp as Sl, bq as $l, br as tn, bs as Il, bt as Mn, bu as Tl, bv as ga, bw as zn, bx as js, by as Dl, bz as El, bA as Rl, bB as Bl, bC as _l, bD as ja, bE as Fl, bF as Al, bG as Pl, bH as Ol, bI as Us, bJ as ln, bK as Gs, bL as rn, bM as Ll, bN as Ml, bO as zl, bP as Hl, bQ as Hn, bR as Wn, bS as Wl, bT as ql, bU as Ul, bV as Gl, bW as Yl, bX as Kl, bY as Vl, bZ as qn, b_ as Ql, b$ as Un, c0 as Ps, c1 as Jl, c2 as Xl, c3 as Zl, c4 as ei, c5 as Gn, c6 as si, c7 as ai, c8 as ni, c9 as Yn, ca as ti, cb as li, cc as on, cd as ii, ce as ri, cf as oi, cg as di, ch as Kn, ci as Js, cj as dn, ck as ci, cl as hi, cm as cn, cn as Vn, co as pi, cp as mi, cq as ui, cr as _a, cs as xi, ct as gi, cu as Ds, cv as ji, cw as bi, cx as Xs, cy as Zs, cz as fi, cA as yi, cB as hn, cC as vi, cD as pn, cE as ki, cF as mn, cG as Ni, cH as wi, cI as Ci, cJ as Si, cK as $i, cL as Ii, cM as Ti, cN as Di, cO as Ei } from "./shattered-chunk-gameNightEntry-l-Ntkts-.js";
import { r as Ve, R as As, V as Sa, I as $a, a as ns, W as Ri, u as Qn, i as ye, b as Ye, p as Bi, B as _i, L as Fi, A as Ai, c as Pi } from "./shattered-chunk-ItemDetails-BZuXRF67.js";
import { Sigil as Oi, InscriptionText as Li, WorldJournal as Mi, InscriptionReader as zi } from "./shattered-chunk-WorldUi-C4oAZ4OH.js";
import { e as Hi } from "./shattered-chunk-expeditionSummary-5MQgFE4l.js";
import { CoopExpeditionSummary as Wi } from "./shattered-chunk-PartyCommand-Din1gZYR.js";
import { s as un } from "./shattered-chunk-graphicsQuality-Bi4RJu7i.js";
import { TestMapPanel as qi } from "./shattered-chunk-TestMapPanel-CogboiXw.js";
const Jn = (s) => s.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24), Xn = (s) => (mt(s) >>> 0).toString(16).padStart(8, "0").slice(-4);
function sa(s) {
  return !pt(s) && !/^(DAILY|WEEKLY)-/.test(s.seed);
}
function aa(s) {
  return {
    gen: s.gen,
    rules: s.rules,
    seed: s.seed,
    heroClass: s.heroClass,
    difficulty: s.difficulty,
    maxDepth: Da.includes(s.maxDepth) ? s.maxDepth : 25,
    challenges: ta(s.challenges ?? []),
    origin: s.origin,
    ascension: s.ascensionLevel ?? 0,
    heroic: !!s.heroic,
    bossRush: !!s.bossRush,
    mystery: !!s.mysteryConsumables
  };
}
function xn(s) {
  return {
    gen: s.gen,
    rules: s.rules,
    seed: s.seed,
    heroClass: s.heroClass,
    difficulty: s.difficulty === "hard" ? "hard" : "normal",
    maxDepth: Da.includes(s.maxDepth ?? 25) ? s.maxDepth ?? 25 : 25,
    challenges: ta(s.challenges ?? []),
    origin: s.origin && ps.has(s.origin) ? s.origin : void 0,
    ascension: s.ascension ?? 0,
    heroic: !!s.heroic,
    bossRush: !!s.bossRush,
    mystery: !!s.mystery
  };
}
function ia(s) {
  const a = [s.heroic && "heroic", s.bossRush && "rush", s.mystery && "unlabelled"].filter(Boolean).join(","), l = ["TW2"];
  s.gen !== void 0 && l.push(`g=${s.gen}`, `r=${s.rules ?? 0}`), l.push(`seed=${Jn(s.seed)}`), s.heroClass && l.push(`class=${s.heroClass}`), l.push(`diff=${s.difficulty}`, `depth=${s.maxDepth}`);
  const r = Es.filter((d) => s.challenges.includes(d.id)).map((d) => d.id);
  r.length && l.push(`omens=${r.join(",")}`), s.origin && l.push(`origin=${s.origin}`), s.ascension && l.push(`asc=${s.ascension}`), a && l.push(`opt=${a}`);
  const n = l.join("|");
  return `${n}|k=${Xn(n)}`;
}
const Ys = (s) => s !== void 0 && /^\d{1,6}$/.test(s) ? Number(s) : void 0;
function Zn(s) {
  const a = s.replace(/\s+/g, "");
  if (a.length > 600) return { ok: !1, why: "That is too long to be a run code." };
  const l = /^TW(\d+)\|/i.exec(a);
  if (!l) return { ok: !1, why: "That is not a run code." };
  const r = Number(l[1]);
  if (r > 2) return { ok: !1, why: "This code is from a newer version of the game." };
  if (r === 2) {
    const B = /^(.*)\|k=([0-9a-f]{4})$/.exec(a);
    if (!B || Xn(B[1]) !== B[2]) return { ok: !1, why: "Part of this code is missing or changed. Copy the whole line again." };
  }
  const n = new Map(a.split("|").slice(1).map((B) => [B.slice(0, B.indexOf("=")), B.slice(B.indexOf("=") + 1)])), d = Jn(n.get("seed") ?? "");
  if (!d) return { ok: !1, why: "This code names no seed." };
  if (/^(DAILY|WEEKLY)-/.test(d)) return { ok: !1, why: "That is a daily or weekly seed: start it with its own button." };
  const o = [], c = (B) => (n.get(B) ?? "").split(",").filter(Boolean), p = n.get("class"), m = p && Object.hasOwn(Z, p) ? p : void 0;
  p && !m && o.push("It names a hero this version does not have; choose your own.");
  const h = c(r === 1 ? "mut" : "omens"), x = ta(h);
  x.length < new Set(h).size && o.push("Some of its omens are unknown here or cannot be combined, and were left out.");
  const f = n.get("origin"), D = f && ps.has(f) ? f : void 0;
  f && !D && o.push("It names an origin this version does not have; it was left out.");
  const b = Ys(n.get("depth")), u = c("opt"), T = {
    gen: Ys(n.get("g")),
    rules: Ys(n.get("r")),
    seed: d,
    heroClass: m,
    difficulty: n.get("diff") === "hard" ? "hard" : "normal",
    maxDepth: Da.includes(b ?? 25) ? b ?? 25 : 25,
    challenges: x,
    origin: D,
    ascension: Math.min(5, Ys(n.get("asc")) ?? 0),
    heroic: u.includes("heroic"),
    bossRush: u.includes("rush"),
    mystery: u.includes("unlabelled")
  }, F = la(T);
  return F && o.unshift(F), { ok: !0, setup: T, notes: o };
}
function Ia(s) {
  return [
    s.heroClass && Z[s.heroClass].name,
    s.bossRush ? "Boss Rush" : s.maxDepth === 25 ? "Full descent" : `${s.maxDepth} floors`,
    `${s.difficulty === "hard" ? "Hard" : "Normal"}${s.ascension ? ` A${s.ascension}` : ""}`,
    s.heroic && "Heroic",
    s.origin && ps.get(s.origin)?.name,
    s.mystery && "Unlabelled",
    ...s.challenges.map((a) => Es.find((l) => l.id === a)?.name)
  ].filter(Boolean).join(" · ");
}
const Ui = {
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
}, Gi = {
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
}, Yi = ({ lobby: s, client: a }) => {
  const l = _e(s.settings), r = l === "coop" ? null : ka(l, s.settings.comp), n = (d, o) => {
    if (!r) return;
    const c = d === "friendlyFire" ? o === "true" : ["teamCount", "matchTurns", "floors"].includes(d) ? Number(o) : o;
    a.updateSettings({ comp: { ...r, [d]: c } });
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
          children: Object.keys(Je).map((d) => /* @__PURE__ */ e.jsxs("option", { value: d, children: [
            Je[d].icon,
            " ",
            Je[d].name
          ] }, d))
        }
      )
    ] }),
    /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", style: { flexBasis: "100%" }, children: Je[l].blurb }),
    r && Je[l].shows.filter((d) => d !== "teamCount" || r.layout === "teams").map((d) => /* @__PURE__ */ e.jsxs("label", { className: "spd-hint-line", children: [
      Ui[d],
      ":",
      /* @__PURE__ */ e.jsx("select", { className: "spd-btn", style: { marginLeft: 4 }, value: String(r[d]), onChange: (o) => n(d, o.target.value), children: Gi[d].map(([o, c]) => /* @__PURE__ */ e.jsx("option", { value: o, children: c }, o)) })
    ] }, d))
  ] });
}, Ki = ({
  client: s,
  serverUrl: a,
  onServerUrlChange: l,
  connected: r,
  lobby: n,
  defaultRoomCode: d,
  onConnect: o,
  onClose: c
}) => {
  const [p, m] = N.useState("Adventurer"), [h, x] = N.useState(d || ""), [f, D] = N.useState([]), [b, u] = N.useState("");
  N.useEffect(() => {
    r && s.listRooms().then(D).catch(() => {
    });
  }, [r, s]);
  const T = n?.players.find((y) => y.playerId === s.playerId), F = !!T?.isHost, B = async (y, $) => {
    u("");
    const A = await s.createRoom(
      p,
      { maxDepth: y, isPublic: $, maxPlayers: 4, turnTimerSec: 25, unlocks: gt() },
      d || void 0
    );
    A.ok || u(A.error || "Failed to create room.");
  }, O = async (y, $ = !1) => {
    u("");
    const A = await s.joinRoom(y.trim().toUpperCase(), p, $);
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
      /* @__PURE__ */ e.jsx("span", { style: { fontSize: "var(--spd-fs-md)", color: r ? "var(--venom-hi)" : "var(--blood-hi)", fontWeight: 700 }, children: r ? "● Connected" : "○ Disconnected" }),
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
    n ? /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
      /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsxs("strong", { children: [
            "Room ",
            n.roomCode
          ] }),
          " · ",
          /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
            n.settings.roomName,
            " · Seed ",
            n.settings.seed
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
                  await navigator.clipboard.writeText(n.roomCode), u(`Room code ${n.roomCode} copied. Share it with your party.`);
                } catch {
                  u(`Share this room code: ${n.roomCode}`);
                }
              },
              children: "Copy Room Code"
            }
          ),
          /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
            "Phase: ",
            n.phase
          ] })
        ] })
      ] }),
      n.phase === "lobby" && T && !T.spectator && /* @__PURE__ */ e.jsxs("div", { children: [
        /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", style: { marginBottom: 4 }, children: "Choose Your Hero Class:" }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: Object.keys(Z).map((y) => /* @__PURE__ */ e.jsxs(
          "button",
          {
            className: `spd-btn ${T.heroClass === y ? "spd-btn-accent" : ""}`,
            onClick: () => s.selectHero(y),
            children: [
              Z[y].icon,
              " ",
              Z[y].name
            ]
          },
          y
        )) })
      ] }),
      F && n.phase === "lobby" && /* @__PURE__ */ e.jsx(Yi, { lobby: n, client: s }),
      !F && _e(n.settings) !== "coop" && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        Je[_e(n.settings)].icon,
        " ",
        Je[_e(n.settings)].name,
        " — ",
        Je[_e(n.settings)].blurb
      ] }),
      _e(n.settings) === "coop" && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", style: { margin: 0 }, children: [
        "Gold and iron keys are shared. ",
        n.settings.lootMode === "round_robin" ? "Items go to the next living teammate with space; the order advances after a successful pickup." : "The player who collects an item keeps it and can share it with a nearby teammate."
      ] }),
      F && n.phase === "lobby" && _e(n.settings) === "coop" && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }, children: [
        /* @__PURE__ */ e.jsxs("label", { className: "spd-hint-line", children: [
          "Length:",
          /* @__PURE__ */ e.jsxs(
            "select",
            {
              className: "spd-btn",
              style: { marginLeft: 4 },
              value: n.settings.maxDepth,
              onChange: (y) => s.updateSettings({ maxDepth: Number(y.target.value) }),
              children: [
                /* @__PURE__ */ e.jsx("option", { value: 5, children: "5 (Sunken Cisterns)" }),
                /* @__PURE__ */ e.jsx("option", { value: 15, children: "15 (Medium · 3 regions)" }),
                /* @__PURE__ */ e.jsx("option", { value: 25, children: va(25) })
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
              value: n.settings.lootMode,
              onChange: (y) => s.updateSettings({ lootMode: y.target.value }),
              children: [
                /* @__PURE__ */ e.jsx("option", { value: "free_for_all", children: "Free for all" }),
                /* @__PURE__ */ e.jsx("option", { value: "round_robin", children: "Round robin" }),
                n.settings.lootMode === "shared_pool" && /* @__PURE__ */ e.jsx("option", { value: "shared_pool", children: "Free for all · shared resources" })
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
              value: n.settings.turnTimerSec,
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
              checked: n.settings.hardcore,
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
              checked: !!n.settings.bossRush,
              onChange: (y) => s.updateSettings({ bossRush: y.target.checked, maxDepth: 25 })
            }
          ),
          "Boss Rush (5 bosses, draft between)"
        ] })
      ] }),
      /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 4 }, children: n.players.map((y) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
        /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsx("span", { className: "spd-dot", style: { background: y.color, display: "inline-block", width: 9, height: 9, borderRadius: "50%", marginRight: 6 } }),
          /* @__PURE__ */ e.jsx("b", { children: y.name }),
          " ",
          y.isHost ? /* @__PURE__ */ e.jsx(w, { name: "crown", size: 13 }) : null,
          " ",
          y.spectator ? "(Spectator)" : `· ${Z[y.heroClass].icon} ${Z[y.heroClass].name}`,
          !y.spectator && _e(n.settings) !== "coop" && ka(_e(n.settings), n.settings.comp).layout === "teams" && /* @__PURE__ */ e.jsxs(
            "select",
            {
              className: "spd-btn",
              style: { marginLeft: 6, padding: "1px 4px", fontSize: "var(--spd-fs-sm)", borderColor: y.team !== void 0 ? ut[y.team] : void 0 },
              value: y.team === void 0 ? "" : String(y.team),
              disabled: n.phase !== "lobby" || !(F || y.playerId === s.playerId),
              "aria-label": `Team for ${y.name}`,
              onChange: ($) => s.setTeam($.target.value === "" ? null : Number($.target.value), y.playerId),
              children: [
                /* @__PURE__ */ e.jsx("option", { value: "", children: "Auto team" }),
                xt.slice(0, ka(_e(n.settings), n.settings.comp).teamCount).map(($, A) => /* @__PURE__ */ e.jsx("option", { value: A, children: $ }, $))
              ]
            }
          )
        ] }),
        /* @__PURE__ */ e.jsxs("span", { style: { fontSize: "var(--spd-fs-sm)", color: y.ready ? "var(--venom-hi)" : "#94a3b8", display: "inline-flex", alignItems: "center", gap: 6 }, children: [
          y.isBot ? "AI Ready" : y.connected ? y.spectator ? "Watching" : y.ready ? "Ready" : "Waiting…" : "Offline",
          F && n.phase === "lobby" && y.isBot && /* @__PURE__ */ e.jsx(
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
        T && !T.spectator && n.phase === "lobby" && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => s.setReady(!T.ready), children: T.ready ? "Cancel Ready" : "Ready Up" }),
        F && n.phase === "lobby" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          n.players.filter((y) => !y.spectator).length < n.settings.maxPlayers && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => s.addBot(), children: "Add Bot" }),
          /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn spd-btn-accent",
              onClick: async () => {
                const y = await s.startGame(!1);
                y.ok ? c() : u(y.error || "Could not start.");
              },
              children: _e(n.settings) === "coop" ? "Start Co-op Dungeon" : `${Je[_e(n.settings)].icon} Start ${Je[_e(n.settings)].name}`
            }
          ),
          n.hasSavedCampaign && /* @__PURE__ */ e.jsx(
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
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !r, onClick: () => B(5, !0), children: "Create Cisterns Co-op (5F)" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !r, onClick: () => B(25, !0), children: "Create Full Campaign (25F)" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", disabled: !r, onClick: () => B(25, !1), children: "Private Room" })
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
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !r || !h, onClick: () => O(h, !1), children: "Join Party" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", disabled: !r || !h, onClick: () => O(h, !0), children: "Spectate" })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { children: [
        /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }, children: [
          /* @__PURE__ */ e.jsx("strong", { style: { fontSize: "var(--spd-fs-lg)" }, children: "Public Rooms" }),
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => s.listRooms().then(D), children: "↻ Refresh" })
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
              va(y.maxDepth),
              " · ",
              y.phase
            ] })
          ] }),
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", onClick: () => O(y.roomCode, y.phase !== "lobby"), children: y.phase === "lobby" ? "Join" : "Spectate" })
        ] }, y.roomCode)) })
      ] })
    ] })
  ] }) });
}, Vi = ({ allies: s, initialTargetId: a, items: l, onGive: r, me: n, onHand: d, getDisplayName: o, getDisplayColor: c, onClose: p }) => {
  const [m, h] = N.useState(s.find((R) => R.id === a)?.id ?? s[0]?.id ?? ""), [x, f] = N.useState(null), [D, b] = N.useState(1), [u, T] = N.useState(!1), [F, B] = N.useState(""), O = l.filter((R) => R.templateId !== "amulet_of_yendor"), y = O.find((R) => R.id === x), $ = s.find((R) => R.id === m), A = y?.category === "weapon" ? $?.equipment.weapon : y?.category === "armor" ? $?.equipment.armor : void 0;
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
            Z[R.heroClass].icon,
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
          $?.playerName ?? "your teammate",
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
              value: D,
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
              disabled: u || !$ || !Number.isSafeInteger(D) || D < 1 || D > y.quantity,
              onClick: async () => {
                T(!0);
                try {
                  const R = await r(m, y.id, D);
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
          d && n && $ && y.category !== "armor" && Math.max(Math.abs($.x - n.x), Math.abs($.y - n.y)) <= 1 && /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn",
              disabled: u,
              title: "Put it in their quick slot, ready to use. If their slots are full they are asked first.",
              onClick: async () => {
                T(!0);
                const R = await d($, y.id).catch(() => ({ ok: !1, error: "Could not reach the party. Check your connection and try again." }));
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
              /* @__PURE__ */ e.jsx($e, { item: R, displayColor: c(R), size: 32 }),
              R.quantity > 1 && /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr spd-badge-qty", children: [
                "×",
                R.quantity
              ] })
            ] }),
            /* @__PURE__ */ e.jsx("strong", { children: o(R) }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", style: { fontSize: "var(--spd-fs-xs)" }, children: [
              "Give → ",
              s.find((J) => J.id === m)?.playerName
            ] })
          ]
        },
        R.id
      )) })
    ] })
  ] }) });
}, et = 400;
function st(s) {
  const { title: a, icon: l, intro: r, testId: n, options: d, verb: o, also: c, none: p, onChoose: m, onLater: h } = s, [x, f] = N.useState(null), D = N.useRef(performance.now()), b = N.useRef(!1), u = N.useRef(null), T = d.map(($) => $.id).join();
  N.useEffect(() => {
    D.current = performance.now(), b.current = !1, f(null), u.current?.focus({ preventScroll: !0 });
  }, [T]);
  const F = ($) => () => {
    const A = performance.now();
    if (!b.current && A - D.current < et) {
      D.current = A;
      return;
    }
    b.current = !0, $();
  }, B = p ? [...d, { id: "", name: p, icon: null, lines: [] }] : d, O = B.find(($) => $.id === x), y = !!(O?.id && c && !c.answered);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-boon-draft tw-lasting", "data-testid": n, role: "dialog", "aria-modal": "true", "aria-label": a, children: [
    /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsxs("h3", { children: [
      /* @__PURE__ */ e.jsx(w, { name: l, size: 18 }),
      " ",
      a
    ] }) }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line tw-lasting-intro", children: r }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-lasting-list", "data-count": d.length, role: "radiogroup", "aria-label": a, children: B.map(($) => /* @__PURE__ */ e.jsxs(
      "button",
      {
        type: "button",
        role: "radio",
        "aria-checked": x === $.id,
        "data-choice": $.id || "none",
        className: `spd-boon-tile tw-lasting-card ${$.id ? "" : "tw-lasting-none"} ${x === $.id ? "is-picked" : ""}`,
        onClick: F(() => f($.id)),
        children: [
          $.icon && /* @__PURE__ */ e.jsx("span", { className: "tw-lasting-icon", "aria-hidden": "true", children: $.icon }),
          /* @__PURE__ */ e.jsxs("span", { className: "tw-lasting-text", children: [
            /* @__PURE__ */ e.jsx("strong", { children: $.name }),
            $.lines.map((A, R) => /* @__PURE__ */ e.jsx("span", { className: "tw-lasting-line", children: A }, R))
          ] }),
          $.id && /* @__PURE__ */ e.jsx("span", { className: "tw-lasting-mark", "aria-hidden": "true", children: x === $.id ? "✓" : "" })
        ]
      },
      $.id || "none"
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
const Qi = ({ engine: s, meeting: a, onAnswer: l, onClose: r }) => {
  const n = jt(a.id), [d, o] = N.useState(null);
  if (!n) return null;
  const c = s.state.hero, p = s.getFloor().depth;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: r, "data-testid": "meeting", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end", role: "dialog", "aria-modal": "true", "aria-labelledby": "spd-meeting-title", onClick: (m) => m.stopPropagation(), style: { maxWidth: 460 }, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", style: { width: "100%" }, children: [
      /* @__PURE__ */ e.jsxs("h3", { id: "spd-meeting-title", style: { margin: 0 }, children: [
        n.icon,
        " ",
        n.name
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", autoFocus: !0, onClick: r, children: [
        /* @__PURE__ */ e.jsx(w, { name: "close", size: 14 }),
        " Leave"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { style: { margin: 0, fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: a.false && n.falseText ? n.falseText : n.text }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-meeting-options", role: "group", "aria-label": "Your answers", children: n.options.map((m) => {
      const h = bt(a.id, m.id, c, c.gold, p), x = d === m.id;
      return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box spd-meeting-option", "data-open": x || void 0, children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "aria-expanded": x, "data-testid": `meeting-${m.id}`, onClick: () => o(x ? null : m.id), children: m.label }),
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--blood-hi)" }, children: "Costs:" }),
          " ",
          ft(m, a.id, p, c)
        ] }),
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--venom-hi)" }, children: "Gives:" }),
          " ",
          yt(m, a.id, p, c)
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
async function ra(s) {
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
function Ts(s) {
  return s.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24);
}
const Ji = ({ found: s, heroClass: a }) => /* @__PURE__ */ e.jsxs("section", { "aria-label": "Relic exhibit", "data-testid": "relic-exhibit", className: "spd-exhibit", children: [
  /* @__PURE__ */ e.jsx("strong", { children: "Relic exhibit" }),
  /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", children: vt.map((l) => {
    const r = s.includes(l.id);
    return /* @__PURE__ */ e.jsxs("figure", { className: `spd-exhibit-card${r ? "" : " is-missing"}`, children: [
      r && /* @__PURE__ */ e.jsx($e, { item: kt(l.id, `exhibit_${l.id}`), displayColor: l.color, size: 56 }),
      /* @__PURE__ */ e.jsxs("figcaption", { children: [
        /* @__PURE__ */ e.jsx("strong", { children: r ? l.name : "Empty case" }),
        /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: r ? `${l.place}, ${ks[l.region].name}` : `Something is missing from ${ks[l.region].name}.` }),
        r && /* @__PURE__ */ e.jsx("span", { children: l.use }),
        r && Pa(l.id, a) && /* @__PURE__ */ e.jsxs("em", { className: "spd-hint-line", children: [
          Z[a].name,
          ": ",
          Pa(l.id, a)
        ] })
      ] })
    ] }, l.id);
  }) })
] });
function at(s, a) {
  return Rs(s, a);
}
function Xi(s, a) {
  const l = s.toLowerCase(), r = a.toLowerCase(), n = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set();
  return (/fire|ember|burning|cinder|brimstone|flame|blaze/.test(l) || /fire|flame|ember/.test(r)) && (n.add("Fire"), d.add("Frost"), d.add("Water")), (/frost|ice|chill/.test(l) || /frost|ice|frozen/.test(r)) && (n.add("Frost"), d.add("Fire")), (/skeleton|wraith|ghoul|necromancer|zombie|shade|spectral/.test(l) || /undead|bone|spectral/.test(r)) && (n.add("Poison"), n.add("Bleed"), d.add("Fire"), d.add("Arcane")), (/slime|ooze|bog|toxic|spider|scorpion|scorpio/.test(l) || /venom|toxic|acid/.test(r)) && (n.add("Poison"), d.add("Fire")), (/clockwork|golem|automaton|construct|repairer/.test(l) || /metal|stone|clockwork|armor/.test(r)) && (n.add("Bleed"), n.add("Poison"), d.add("Lightning")), (/crab|bog|marsh|water/.test(l) || /wet|water|swamp/.test(r)) && d.add("Lightning"), n.size === 0 && n.add("None"), d.size === 0 && d.add("Physical"), { resistances: [...n], weaknesses: [...d] };
}
const Zi = (s, a) => a ? 3 : 0;
function er(s, a = [], l = Zi) {
  const r = /* @__PURE__ */ new Set([...s, ...a]), n = new Set(a);
  return Object.keys(hs).map((d) => {
    const o = hs[d], c = Xi(d, o.description);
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
      move: St(d),
      temper: Oa[d] && Ct[Oa[d]],
      resistances: c.resistances,
      weaknesses: c.weaknesses,
      discovered: r.has(d),
      metThisRun: n.has(d),
      known: l(d, r.has(d))
    };
  });
}
function nt(s, a) {
  const l = er(a.discovered, a.thisRun, a.knowledge), r = s.trim().toLowerCase();
  return l.filter((n) => {
    if (a.onlyDiscovered && !n.discovered) return !1;
    if (!r) return !0;
    if (!n.discovered) return !1;
    const d = [
      n.name,
      n.kind,
      n.description,
      // a search finds nothing the page would not show
      ...n.known >= 3 ? [n.move?.name ?? "", n.move?.text ?? "", n.move?.counter ?? "", ...n.resistances, ...n.weaknesses] : []
    ].join(" ").toLowerCase();
    return r.split(/\s+/).every((o) => d.includes(o));
  });
}
function sr(s, a, l) {
  const r = s.trim() ? Nt(s) : wt, n = nt(s, { discovered: a, onlyDiscovered: !0, knowledge: l });
  return { rules: r, monsters: n };
}
const ar = ({ save: s }) => {
  const a = new Set(s.trophies ?? []), l = s.memorials ?? [];
  return /* @__PURE__ */ e.jsxs("section", { "aria-label": "Trophies and plaques", "data-testid": "hearth-honours", className: "spd-exhibit", style: { marginTop: 10 }, children: [
    /* @__PURE__ */ e.jsxs("strong", { children: [
      "Trophies (",
      a.size,
      "/",
      La.length,
      ")"
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }, children: La.map((r) => {
      const n = a.has(r.id);
      return /* @__PURE__ */ e.jsxs("figure", { className: `spd-exhibit-card${n ? "" : " is-missing"}`, "data-trophy": r.id, children: [
        /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", style: { fontSize: 26 }, children: n ? r.icon : "▫️" }),
        /* @__PURE__ */ e.jsxs("figcaption", { children: [
          /* @__PURE__ */ e.jsx("strong", { children: n ? r.name : r.pedestal }),
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: n ? r.lore : "Empty." })
        ] })
      ] }, r.id);
    }) }),
    /* @__PURE__ */ e.jsx("strong", { children: "Weapon feats" }),
    /* @__PURE__ */ e.jsx("ul", { style: { listStyle: "none", margin: 0, padding: 0 }, children: Object.values($t).map((r) => {
      const n = Math.min(r.target, s.weaponMastery?.[r.family] ?? 0);
      return /* @__PURE__ */ e.jsxs("li", { style: { marginTop: 4 }, children: [
        /* @__PURE__ */ e.jsxs("span", { style: { fontWeight: 700, color: n >= r.target ? "var(--venom-hi)" : void 0 }, children: [
          n >= r.target ? "✓ " : "",
          r.name
        ] }),
        " ",
        n,
        "/",
        r.target,
        /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", style: { display: "block" }, children: n >= r.target ? r.lore : r.goalText })
      ] }, r.id);
    }) }),
    /* @__PURE__ */ e.jsx("strong", { children: "Winning runs" }),
    l.length === 0 ? /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Win an expedition and its plaque hangs here." }) : /* @__PURE__ */ e.jsx("ol", { style: { margin: 0, paddingLeft: 20 }, children: l.map((r) => /* @__PURE__ */ e.jsxs("li", { style: { marginTop: 4 }, children: [
      /* @__PURE__ */ e.jsx("strong", { children: r.heroName }),
      r.heroName !== Z[r.heroClass]?.name && `, ${Z[r.heroClass]?.name ?? ""}`,
      " · level ",
      r.level,
      " · ",
      r.score,
      " points · ",
      r.turns,
      " turns",
      /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", style: { display: "block" }, children: [
        [r.weaponName, r.armorName, ...r.relics.map((n) => Bs.get(n)?.name)].filter(Boolean).join(", "),
        " (",
        r.date,
        ")"
      ] })
    ] }, r.id)) })
  ] });
};
function nr(s) {
  const a = s.code ? Zn(s.code) : null;
  return a?.ok ? a.setup : { seed: s.seed, heroClass: s.heroClass, difficulty: s.difficulty, maxDepth: s.maxDepth, challenges: ta(s.challenges), ascension: 0, heroic: !1, bossRush: !1, mystery: !1 };
}
function tr({ engine: s, onPlay: a }) {
  const [l, r] = N.useState(It), [n, d] = N.useState(""), o = s.state.config, c = l.find((p) => p.seed === o.seed && p.heroClass === o.heroClass);
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "seed-bookmarks", children: [
    /* @__PURE__ */ e.jsx("strong", { children: "Saved seeds" }),
    /* @__PURE__ */ e.jsxs(
      "form",
      {
        className: "spd-bookmark-form",
        onSubmit: (p) => {
          p.preventDefault(), r(Tt({ seed: o.seed, heroClass: o.heroClass, note: n, savedAt: (/* @__PURE__ */ new Date()).toISOString(), difficulty: o.difficulty, maxDepth: o.maxDepth, challenges: o.challenges ?? [], code: sa(o) ? ia(aa(o)) : void 0 })), d("");
        },
        children: [
          /* @__PURE__ */ e.jsx(
            "input",
            {
              type: "text",
              value: n,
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
          Z[p.heroClass]?.name ?? p.heroClass,
          " · ",
          va(p.maxDepth),
          p.difficulty === "hard" ? " · Hard" : "",
          p.challenges.length ? ` · ${p.challenges.length} ${p.challenges.length === 1 ? "omen" : "omens"}` : "",
          p.note ? ` · ${p.seed}` : ""
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", children: [
        a && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => a(nr(p)), children: "Play" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "aria-label": `Remove ${p.note || p.seed}`, onClick: () => r(Dt(p.seed, p.heroClass)), children: "Remove" })
      ] })
    ] }, `${p.seed}|${p.heroClass}`))
  ] });
}
const lr = (s) => s ? s.slice(0, 10) : "";
function ir(s) {
  return [
    ["Gear", s.finalGear?.join(", ")],
    ["Finds", (s.rareFinds ?? s.notable)?.join(", ")],
    ["Bosses", s.bosses?.map(Ft).join(", ")],
    ["Origin", s.origin ? ps.get(s.origin)?.name : void 0],
    ["Boon", s.boon ? At(s.boon)?.name ?? s.boon : void 0],
    ["Omens", [...(s.challenges ?? []).map(Tn), s.heroic ? "Heroic" : "", s.ascension ? `Ascension ${s.ascension}` : ""].filter(Boolean).join(", ")],
    ["Party", s.party?.join(", ")],
    ["Gold", s.goldFound !== void 0 ? `${s.goldFound} found, ${s.goldSpent ?? 0} spent` : void 0],
    ["Damage", s.damageDealt !== void 0 ? `${s.damageDealt} dealt, ${s.damageTaken ?? 0} taken` : void 0],
    ["Mind", s.sanityLow !== void 0 ? `lowest ${s.sanityLow}${s.darkTurns ? `, ${s.darkTurns} turns in the dark` : ""}` : void 0],
    ["At the end", s.conditions?.join(". ")],
    ["Seed", s.seed],
    ["Version", s.party ? void 0 : la(s) ?? void 0]
  ].filter((l) => !!l[1]);
}
const rr = ({ engine: s, history: a, onReplaySeed: l }) => {
  const [r, n] = N.useState({ outcome: "all", sortBy: "date", kind: "all", query: "" }), [d, o] = N.useState([]), [c, p] = N.useState(null), m = Et(a, r), h = Rt(a), x = [...new Set(a.map(ma))], f = d.map((u) => a.find((T) => T.id === u)), D = f[0] && f[1] ? Bt(f[0], f[1], _t()) : null, b = (u) => u >= 0 ? `+${u}` : `${u}`;
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-archive", "data-testid": "archive", children: [
    h.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-bests", "aria-label": "Personal records", children: h.map((u) => /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
      /* @__PURE__ */ e.jsx("span", { children: u.label }),
      /* @__PURE__ */ e.jsx("strong", { children: u.value }),
      /* @__PURE__ */ e.jsx("small", { className: "spd-hint-line", children: u.run.name ?? Z[u.run.heroClass]?.name ?? "" })
    ] }, u.label)) }),
    h.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Records count ordinary, daily and weekly runs. Challenge, seeded and party runs are listed below on their own." }),
    /* @__PURE__ */ e.jsx(tr, { engine: s, onPlay: l }),
    a.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-archive-bar", children: [
      /* @__PURE__ */ e.jsxs("select", { "aria-label": "Show runs by outcome", value: r.outcome, onChange: (u) => n({ ...r, outcome: u.target.value }), children: [
        /* @__PURE__ */ e.jsx("option", { value: "all", children: "Every outcome" }),
        /* @__PURE__ */ e.jsx("option", { value: "victory", children: "Ended well" }),
        /* @__PURE__ */ e.jsx("option", { value: "dead", children: "Deaths" })
      ] }),
      x.length > 1 && /* @__PURE__ */ e.jsxs("select", { "aria-label": "Show runs by kind", value: r.kind, onChange: (u) => n({ ...r, kind: u.target.value }), children: [
        /* @__PURE__ */ e.jsx("option", { value: "all", children: "Every kind" }),
        x.map((u) => /* @__PURE__ */ e.jsx("option", { value: u, children: Ma[u] }, u))
      ] }),
      /* @__PURE__ */ e.jsxs("select", { "aria-label": "Sort runs by", value: r.sortBy, onChange: (u) => n({ ...r, sortBy: u.target.value }), children: [
        /* @__PURE__ */ e.jsx("option", { value: "date", children: "Newest" }),
        /* @__PURE__ */ e.jsx("option", { value: "score", children: "Score" }),
        /* @__PURE__ */ e.jsx("option", { value: "depth", children: "Depth" }),
        /* @__PURE__ */ e.jsx("option", { value: "kills", children: "Kills" }),
        /* @__PURE__ */ e.jsx("option", { value: "turns", children: "Turns" })
      ] }),
      /* @__PURE__ */ e.jsx("input", { type: "search", "aria-label": "Search past runs", placeholder: "Name, foe, gear, seed…", value: r.query, onChange: (u) => n({ ...r, query: u.target.value }) })
    ] }),
    D && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "run-comparison-box", children: [
      /* @__PURE__ */ e.jsxs("strong", { children: [
        D.runA.name ?? "First",
        " beside ",
        D.runB.name ?? "second"
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Score ",
        b(D.scoreDelta),
        " · Depth ",
        b(D.depthDelta),
        " · Kills ",
        b(D.killsDelta),
        " · Turns ",
        b(D.turnsDelta)
      ] }),
      (D.onlyAGear.length > 0 || D.onlyBGear.length > 0) && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Gear: ",
        D.onlyAGear.join(", ") || "—",
        " against ",
        D.onlyBGear.join(", ") || "—"
      ] }),
      D.pacingRows.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Reached on turn: ",
        D.pacingRows.slice(0, 5).map((u) => `Floor ${u.depth}: ${u.turnA ?? "—"} and ${u.turnB ?? "—"}`).join(" · ")
      ] })
    ] }),
    m.length === 0 && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: a.length ? "No run matches." : "Nobody has gone down yet. Finished runs are written here." }),
    m.map((u) => /* @__PURE__ */ e.jsxs("details", { className: "spd-inspect-box spd-run", style: { marginTop: 0 }, children: [
      /* @__PURE__ */ e.jsxs("summary", { children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          u.name ?? Z[u.heroClass]?.name ?? "A delver",
          ma(u) !== "random" && /* @__PURE__ */ e.jsx("span", { className: "spd-run-tag", children: Ma[ma(u)] })
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          In(u),
          " · Level ",
          u.level
        ] }),
        /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          u.outcome === "victory" ? `${u.ending ? Os(u.ending, u.maxDepth ?? 25).title : "Victory"}, Floor ${u.depth}${u.endless ? " of the Endless Depths" : ""}` : u.cause || `Fell on Floor ${u.depth}`,
          " · ",
          u.score.toLocaleString("en-US"),
          " points",
          u.turns ? ` · ${u.turns.toLocaleString("en-US")} turns` : "",
          " · ",
          u.kills,
          " kills",
          u.date ? ` · ${lr(u.date)}` : ""
        ] })
      ] }),
      /* @__PURE__ */ e.jsx("dl", { children: ir(u).map(([T, F]) => /* @__PURE__ */ e.jsxs(Ke.Fragment, { children: [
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
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => void ra(u.party || /^(DAILY|WEEKLY)-/.test(u.seed) ? u.seed : ia(xn(u))).then((T) => p(T ? u.id : null)), children: c === u.id ? "✓ Copied" : u.party || /^(DAILY|WEEKLY)-/.test(u.seed) ? "Copy seed" : "Copy run code" }),
        l && !u.party && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", title: "The same seed, omens, origin and length again. A chosen seed earns no embers or Ascension.", onClick: () => l(xn(u)), children: "Replay seed" }),
        /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${d.includes(u.id) ? "spd-btn-accent" : ""}`, "aria-pressed": d.includes(u.id), onClick: () => o((T) => T.includes(u.id) ? T.filter((F) => F !== u.id) : [...T.slice(-1), u.id]), children: d.includes(u.id) ? "✓ Comparing" : "Compare" })
      ] })
    ] }, u.id))
  ] });
}, or = ["gnoll brute", "poison", "the dark", "Vaelor"];
function dr(s, a) {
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
const cr = ({ engine: s, onConclude: a, onRefresh: l }) => {
  const r = Pt(s.state), n = (o, c) => {
    s.debugLean(o), c === "climb" ? (s.beginAmuletAscent(), s.debugConcludeClimb()) : c !== "offer" && s.claimAmuletVictory(c), a();
  }, d = { display: "flex", flexWrap: "wrap", gap: 6, margin: "6px 0" };
  return /* @__PURE__ */ e.jsxs("details", { className: "spd-inspect-box", style: { marginTop: 0, marginBottom: 10 }, "data-testid": "conclusion-lab", children: [
    /* @__PURE__ */ e.jsx("summary", { children: /* @__PURE__ */ e.jsx("strong", { children: "Endings and deaths" }) }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
      "Flame ",
      r.flame.toFixed(1),
      " · dark ",
      r.dark.toFixed(1),
      " · rest ",
      r.rest.toFixed(1),
      " · leaning: ",
      Ot(s.state) ?? "none"
    ] }),
    /* @__PURE__ */ e.jsxs("div", { style: d, children: [
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => n("flame", "return"), children: ds.rekindled.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => n("dark", "return"), children: ds.long_dark.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => n("rest", "return"), children: ds.last_verse.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => n("balance", "return"), children: ds.tenth_watch.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => n("none", "climb"), children: ds.homecoming.title }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => n("none", "leave"), children: ds.daylight.title })
    ] }),
    /* @__PURE__ */ e.jsx("div", { style: d, children: ["flame", "dark", "rest", "balance", "none"].map((o) => /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => n(o, "offer"), children: [
      "Crown, ",
      o
    ] }, o)) }),
    /* @__PURE__ */ e.jsx("div", { style: d, children: or.map((o) => /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => {
      s.debugDie(o), a();
    }, children: [
      "Die: ",
      o
    ] }, o)) }),
    /* @__PURE__ */ e.jsxs("div", { style: d, children: [
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => {
        for (let o = 0; o < 6; o++) Lt(dr(o, 3 + o * 2));
        l();
      }, children: "Add six past runs" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => {
        s.debugTrace({ id: `dev-${Date.now()}`, name: "Berit Pike", heroClass: "huntress", depth: 1, slainBy: "gnoll brute" }), l();
      }, children: "Trace on this floor" }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => {
        Mt((o) => {
          o.met = [];
        }), l();
      }, children: [
        "Forget traces met (",
        Ea().met.length,
        ")"
      ] }),
      /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
        zt().length,
        " runs in the archive"
      ] })
    ] })
  ] });
}, hr = ["sewers", "prison", "caves", "metropolis", "halls"], gn = (s) => ks[s].name, ba = (s) => s.length < 2 ? s.join("") : `${s.slice(0, -1).join(", ")} and ${s[s.length - 1]}`;
function pr(s) {
  const a = Ra.get(s);
  return a ? [...a.sold] : Object.entries(Wt()).filter(([, l]) => l.has(s)).map(([l]) => l);
}
const mr = {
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
}, ur = {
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
function xr(s) {
  const a = qe[s], l = [], r = Ra.get(s), n = Ht.get(s), d = Na.get(s);
  r ? r.regions.length && l.push(`${ba(r.regions.map(gn))}: floors, chests, and what foes carry.`) : n ? l.push("boss" in n.source ? "A guardian’s trophy, once a run." : "A hidden reliquary, once a run.") : d ? l.push(`${gn(d.region)}: ${d.place}.`) : Dn.includes(s) ? l.push("Elites, and drawn out of a piece by an arcanist.") : l.push(mr[s] ?? ur[a.category] ?? "Somewhere below.");
  const o = pr(s);
  o.length && l.push(`${r && !r.regions.length ? "Only sold" : "Sold"} by the ${ba(o.map((c) => En[c].name.replace(/^The /, "")))}.`);
  for (const c of Rn.filter((p) => p.resultTemplateId === s)) l.push(`Alchemy pot: ${ba(c.ingredients.map((p) => qe[p]?.name ?? p))}.`);
  return r && (r.category === "weapon" || r.category === "armor") && r.regions.length && l.push("An armorer can recast a plain piece of its tier in this pattern."), l;
}
function gr() {
  return Object.values(qe).map((s) => ({
    id: s.templateId,
    name: s.name,
    category: s.category,
    tier: s.tier,
    color: s.color,
    text: s.description,
    where: xr(s.templateId),
    regions: Ra.get(s.templateId)?.regions ?? (Na.has(s.templateId) ? [Na.get(s.templateId).region] : hr)
  }));
}
const jr = {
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
}, br = [
  { asks: "gloam_mark", until: "dark_reading", text: "Whoever left the gloam marks wrote more than marks. How did they read it?" },
  { asks: "walked_dark", until: "hollow_met", text: "With the torch out, it felt as though something else had stopped to listen." },
  { asks: "hollow_met", until: "veiled_shrine", text: "The tall one looked at an empty corner before it looked at you. What stands there?" },
  { asks: "singing_stone", until: "choir_circle", text: "The stone knows half a tune. Somebody sat somewhere and sang the rest." },
  { asks: "veiled_door", until: "veiled_peddler", text: "Someone had swept the floor behind the door that was not there." },
  { asks: "secret_chamber", until: "lair_terror", text: "Some of the walls that breathe have claw marks on this side." },
  { asks: "vigil_lamp", until: "avenues_lit", text: "The vigil lamps were on somebody's round. Who is still waiting for them?" }
], fr = ({ profile: s }) => {
  const a = Ha.filter((l) => s.endings[l]);
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-archive", "data-testid": "journal-endings", children: [
    a.map((l) => {
      const r = ds[l], n = s.endings[l];
      return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, borderColor: r.color }, children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: r.icon }),
          " ",
          r.title
        ] }),
        /* @__PURE__ */ e.jsx("p", { style: { margin: "4px 0" }, children: r.memory }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          "First by ",
          n.name ? `${n.name}, ` : "",
          Z[n.heroClass]?.name ?? "a delver",
          n.first ? `, ${n.first}` : "",
          n.times > 1 ? ` · ${n.times} times since the first telling` : ""
        ] })
      ] }, l);
    }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: a.length === 0 ? "No descent has come to its end yet." : a.length < Ha.length ? "It could have gone another way. What you do on the way down is most of it." : "You have seen it end every way it can." })
  ] });
}, yr = ({ profile: s, now: a }) => {
  const [l, r] = N.useState(""), n = l.trim().toLowerCase(), d = (...x) => !n || x.join(" ").toLowerCase().includes(n), o = /* @__PURE__ */ new Set([...s.craft, ...Object.keys(a?.deeds ?? {})]), c = Object.entries(jr).filter(([x, f]) => o.has(x) && d(f.name, f.text)), p = [.../* @__PURE__ */ new Set([...s.gear, ...a?.gear ?? []])].map((x) => Bn.get(x) ?? qt.get(x)).filter((x) => !!x).filter((x) => d(x.name, x.text)), m = br.filter((x) => o.has(x.asks) && !o.has(x.until) && d(x.text)), h = o.size > 0 || s.gear.length > 0 || !!a?.gear.length;
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-archive", "data-testid": "journal-fieldcraft", children: [
    /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Written down once you have seen it for yourself." }),
    h && /* @__PURE__ */ e.jsx("div", { className: "spd-archive-bar", children: /* @__PURE__ */ e.jsx("input", { type: "search", "aria-label": "Search fieldcraft", placeholder: "Search…", value: l, onChange: (x) => r(x.target.value) }) }),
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
    !c.length && !p.length && !m.length && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: h && n ? "Nothing matches." : "Nothing yet." })
  ] });
}, fa = {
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
}, vr = ({ found: s }) => {
  const [a, l] = N.useState(""), [r, n] = N.useState("all"), d = N.useMemo(gr, []), o = new Set(s), c = a.trim().toLowerCase(), p = d.filter((h) => (r === "all" || h.category === r) && (!c || `${h.name} ${h.where.join(" ")} ${o.has(h.id) ? `${h.text} ${za.get(h.id)?.name ?? ""}` : ""}`.toLowerCase().includes(c))), m = Object.keys(fa).filter((h) => d.some((x) => x.category === h));
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-archive", "data-testid": "journal-compendium", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
      d.filter((h) => o.has(h.id)).length,
      " of ",
      d.length,
      " held. What an item does is written in once you have had one; where to look is not a secret."
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-archive-bar", children: [
      /* @__PURE__ */ e.jsx("input", { type: "search", "aria-label": "Search items", placeholder: "Name, place, merchant…", value: a, onChange: (h) => l(h.target.value) }),
      /* @__PURE__ */ e.jsxs("select", { "aria-label": "Kind of item", value: r, onChange: (h) => n(h.target.value), children: [
        /* @__PURE__ */ e.jsx("option", { value: "all", children: "Everything" }),
        m.map((h) => /* @__PURE__ */ e.jsx("option", { value: h, children: fa[h] }, h))
      ] })
    ] }),
    p.map((h) => {
      const x = o.has(h.id), f = za.get(h.id);
      return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, borderColor: x ? h.color : void 0 }, children: [
        /* @__PURE__ */ e.jsx("strong", { children: h.name }),
        " ",
        /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          fa[h.category],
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
        h.where.map((D) => /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: /* @__PURE__ */ e.jsx("i", { children: D }) }, D))
      ] }, h.id);
    }),
    !p.length && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Nothing matches." })
  ] });
}, kr = {
  quartermaster: "bag",
  armorer: "shield",
  alchemist: "potion",
  arcanist: "spark",
  curio: "crown",
  peddler: "trade",
  archivist: "journal",
  lampless: "eye"
}, Ks = {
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
}, Qe = {
  all: { label: "All", has: () => !0 },
  gear: { label: "Gear", has: (s) => s.category === "weapon" || s.category === "armor" || s.category === "ring" },
  magic: { label: "Magic", has: (s) => s.category === "wand" || s.category === "scroll" || s.category === "potion" },
  other: { label: "Supplies", has: (s) => !["weapon", "armor", "ring", "wand", "scroll", "potion"].includes(s.category) }
}, jn = 300, bn = 2, fn = ({ items: s, value: a, onPick: l, label: r }) => {
  const n = Object.keys(Qe).filter((d) => d === "all" || s.some(Qe[d].has));
  return n.length < 3 ? null : /* @__PURE__ */ e.jsx("div", { className: "spd-mk-chips", role: "group", "aria-label": r, children: n.map((d) => /* @__PURE__ */ e.jsxs("button", { className: `spd-chip-btn ${a === d ? "active" : ""}`, "aria-pressed": a === d, onClick: () => l(d), children: [
    Qe[d].label,
    " ",
    s.filter(Qe[d].has).length
  ] }, d)) });
}, Nr = ({ deltas: s }) => {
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
}, wr = ({ engine: s, onCoopCommand: a, onClose: l, onRefresh: r }) => {
  const [n, d] = N.useState("wares"), [o, c] = N.useState(null), [p, m] = N.useState(/* @__PURE__ */ new Set()), [h, x] = N.useState(null), [f, D] = N.useState(null), [b, u] = N.useState(null), [T, F] = N.useState(null), [B, O] = N.useState("all"), [y, $] = N.useState("all"), [A, R] = N.useState(""), [J, ne] = N.useState(null), q = N.useRef(null), K = s.getFloor(), L = s.state.hero, H = L.gold, j = Ut(K), W = En[j.kind], le = s.evalCtx, U = (i) => `${s.getDisplayName(i)}${i.quantity > 1 ? ` ×${i.quantity}` : ""}`, X = [...K.buyback ?? []].reverse(), me = s.getShopServices(), ee = K.shopHaggled ?? "none", M = Gt(L), Re = s.packCapacity() - wa(L.inventory), re = (i, k) => i ? ne(k) : k.go();
  N.useEffect(() => {
    const i = q.current;
    !i || i.gold === H || (q.current = null, u({ text: i.text, tone: "good", undo: i.undo }));
  }, [H]);
  const Ie = N.useRef(null);
  N.useEffect(() => {
    document.activeElement === document.body && Ie.current?.focus({ preventScroll: !0 });
  });
  const be = (i, k, E, _) => {
    if (q.current = { text: E, undo: _, gold: H }, u(null), a) a(i);
    else {
      const z = k();
      if (z === !1 || typeof z == "object" && z !== null && "ok" in z && !z.ok) {
        q.current = null;
        const se = s.state.log[s.state.log.length - 1];
        u({ text: se?.text ?? "That did not go through.", tone: "bad" });
      } else s.state.hero.gold === H && (q.current = null, u({ text: E, tone: "good", undo: _ }));
    }
    r();
  }, Te = _n(L, le), fe = (i, k) => {
    const E = K.shopItems.indexOf(i), _ = i.item.id, z = k ? Rs(k, j.kind) * Math.max(1, k.quantity) : 0;
    re(i.price >= jn || !!(k && ls(k) && ua(Ws(k)) >= bn), {
      title: `Buy ${U(i.item)}?`,
      lines: [`You pay ${i.price}g${z ? `, less ${z}g for ${U(k)}` : ""}.`, `Your purse: ${H}g → ${H - i.price + z}g.`, ...i.item.cursed ? ["It is cursed: once worn, it stays on until the curse is lifted."] : []],
      yes: `Buy · ${i.price - z}g`,
      go: () => be(
        { type: "buy_shop", index: E, itemId: _, ...k ? { tradeInId: k.id } : {} },
        () => s.buyShopItem(E, _, k?.id),
        `Bought ${U(i.item)} for ${i.price}g${k ? `, trading in ${U(k)}` : ""}.`
      )
    });
  }, oe = (i) => {
    const k = i.item, E = s.evaluateItem(k), _ = i.price - H, z = Va(L, K, i, H), se = sl(K, k.id), I = z !== null && _ <= 0, g = I && Te && !Va(L, K, i, H, Te) ? Te : null, Y = g ? Rs(g, j.kind) * Math.max(1, g.quantity) : 0, We = o === k.id || !!i.showpiece, ss = ns(k);
    return /* @__PURE__ */ e.jsxs(
      "li",
      {
        className: `spd-mk-ware ${i.showpiece ? "spd-mk-show" : ""} ${i.isDeal ? "spd-mk-deal" : ""} ${_ > 0 ? "spd-mk-short" : ""}`,
        style: Ve(k),
        children: [
          /* @__PURE__ */ e.jsxs("button", { className: "spd-mk-ware-main", "aria-expanded": We, disabled: i.showpiece, onClick: () => c(We ? null : k.id), children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-icon-well", style: { borderColor: ss ? es[ss].color : s.getItemDisplayColor(k) }, children: /* @__PURE__ */ e.jsx($e, { item: k, displayColor: s.getItemDisplayColor(k), size: i.showpiece ? 40 : 28 }) }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
              i.showpiece && /* @__PURE__ */ e.jsx("span", { className: "spd-mk-ribbon", children: "Showpiece · one of a kind" }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-shop-name", children: [
                /* @__PURE__ */ e.jsx("strong", { className: "spd-rar-name", children: U(k) }),
                " ",
                /* @__PURE__ */ e.jsx(As, { item: k, compact: !i.showpiece }),
                i.isDeal && /* @__PURE__ */ e.jsx("span", { className: "spd-deal-tag", children: "Marked down" }),
                k.cursed && /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-cursed", children: [
                  /* @__PURE__ */ e.jsx(w, { name: "skull", size: 12 }),
                  " Cursed"
                ] }),
                ls(k) && /* @__PURE__ */ e.jsx(Sa, { verdict: E.verdict }),
                ls(k) && /* @__PURE__ */ e.jsx(Ri, { mates: Fn(L, k) })
              ] }),
              !We && (E.deltas.some((Ze) => Ze.dir !== 0 && Ze.vs !== void 0) ? /* @__PURE__ */ e.jsx(Nr, { deltas: E.deltas }) : /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line spd-mk-one", children: k.description })),
              !i.showpiece && /* @__PURE__ */ e.jsx("span", { className: "spd-mk-cue", "aria-hidden": "true", children: We ? "Hide details ▴" : "Details ▾" })
            ] })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-buy", children: [
            /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: `spd-btn ${z && !g ? "" : "spd-btn-accent"}`,
                disabled: !!z && !g,
                "aria-label": g ? `Trade in ${U(g)} for ${U(k)}` : `Buy ${U(k)} for ${i.price} gold`,
                onClick: () => fe(i, g ?? void 0),
                children: [
                  i.originalPrice && i.originalPrice > i.price ? /* @__PURE__ */ e.jsxs("s", { children: [
                    i.originalPrice,
                    "g"
                  ] }) : null,
                  " ",
                  g ? `Trade · ${i.price - Y}g` : `${_ > 0 ? "" : "Buy · "}${i.price}g`
                ]
              }
            ),
            _ > 0 && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "Need ",
              _,
              "g more"
            ] }),
            i.held && /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Held for you" }),
            _ > 0 && se !== null && se <= H && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-sm", title: Hs.hold.text, onClick: () => be({ type: "shop_service", service: "hold", itemId: k.id, price: se }, () => s.useShopService({ service: "hold", itemId: k.id, price: se }), `${U(k)} is held for you.`), children: [
              "Hold · ",
              se,
              "g"
            ] }),
            g && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "Pack full: trades in ",
              U(g)
            ] }),
            I && !g && /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: k.templateId === "pack_strap" ? "Backpack is at its largest" : "Backpack full" })
          ] }),
          We && /* @__PURE__ */ e.jsx("div", { className: "spd-mk-detail", children: /* @__PURE__ */ e.jsx($a, { engine: s, item: k, evaluation: E, headless: !0, coop: !!a }) })
        ]
      },
      k.id
    );
  }, Ae = K.shopItems.some((i) => Qe[B].has(i.item)) ? Qe[B].has : Qe.all.has, ke = K.shopItems.filter((i) => Ae(i.item)), De = ke.filter((i) => i.showpiece), Me = ke.filter((i) => !i.showpiece && !i.staple), Pe = ke.filter((i) => i.staple), Ne = L.inventory.map((i) => {
    const k = ys(i), E = k ?? Yt(L, i, le), _ = s.evaluateItem(i), z = Rs(i, j.kind);
    return { it: i, refusal: k, guard: E, ev: _, unit: z, price: z * Math.max(1, i.quantity), extra: W.trade.includes(i.category), junk: !!i.junk || _.verdict === "junk" };
  }), Oe = (i, k, E) => {
    a ? a({ type: "item_mark", itemId: i.id, mark: k, on: E }) : s.setItemMark(i.id, k, E), r();
  }, Xe = (i) => i.junk && !i.guard ? 0 : ls(i.it) ? i.guard ? 2 : 1 : 3;
  Ne.sort((i, k) => Xe(i) - Xe(k) || k.price - i.price);
  const ue = Ne.filter((i) => i.junk && !i.guard), de = Ne.filter((i) => !i.guard && !i.junk && i.ev.verdict === "inferior" && !(i.it.affixes?.length || i.it.enchant || i.it.glyph || i.it.edges?.length || i.it.socketedRune)), we = Ne.some((i) => Qe[y].has(i.it)) ? Qe[y].has : Qe.all.has, ve = A.trim().toLowerCase(), Ce = Ne.filter((i) => we(i.it) && (!ve || U(i.it).toLowerCase().includes(ve))), ie = (i) => i.reduce((k, E) => k + E.price, 0), ce = Ne.filter((i) => p.has(i.it.id) && !i.guard), Be = (i, k) => {
    const E = i.map((I) => I.it.id), _ = i.filter((I) => ls(I.it) && ua(Ws(I.it)) >= bn && I.ev.verdict !== "junk"), z = i.filter((I) => I.ev.verdict === "upgrade" || I.ev.verdict === "potential"), se = i.filter((I) => I.it.favorite);
    re(_.length + z.length + se.length > 0, {
      title: i.length === 1 ? `Sell ${U(i[0].it)}?` : `Sell ${i.length} items?`,
      lines: [
        ..._.length ? [`${_.slice(0, 4).map((I) => `${es[Ws(I.it)].name}: ${U(I.it)}`).join(", ")}${_.length > 4 ? ` and ${_.length - 4} more` : ""}.`] : [],
        ...z.length ? [`${z.slice(0, 4).map((I) => U(I.it)).join(", ")}${z.length > 4 ? ` and ${z.length - 4} more` : ""} may be better than what you wear.`] : [],
        ...se.length ? ["It is one of your favourites."] : [],
        `You get ${ie(i)}g. It stays under Buy back at that price for as long as you are on this floor.`
      ],
      yes: `Sell · +${ie(i)}g`,
      go: () => is(i, E, k)
    });
  }, is = (i, k, E) => {
    m(/* @__PURE__ */ new Set()), be({ type: "sell_items", itemIds: k, bulk: E }, () => s.sellItems(k, E), `Sold ${i.length === 1 ? U(i[0].it) : `${i.length} items`} for ${ie(i)}g.`, k);
  }, Ue = (i, k) => {
    i.forEach((E, _) => {
      _ === i.length - 1 ? be({ type: "buyback", itemId: E }, () => s.buyBackItem(E), k) : a ? a({ type: "buyback", itemId: E }) : s.buyBackItem(E);
    });
  }, ze = (i, k, E, _, z = _?.sanity ?? 0) => {
    const I = Ga(i, K).find((Y) => Y.id === f), g = i === "transmute" || i === "barter";
    re(k >= jn || z > 0 || g, {
      title: `${Hs[i].name}${_ ? `: ${U(_.item)}` : ""}?`,
      lines: [
        Hs[i].text,
        ..._ && !g ? [He(i, _)] : [],
        ...I ? [`${I.name}. ${I.text}`] : [],
        ...k ? [`Your purse: ${H}g → ${H - k}g.`] : [],
        ...z ? [`Your sanity: ${Math.round(M)} → ${Math.round(M - z)}. No gold.`] : [],
        ...g ? ["There is no buying it back."] : []
      ].filter(Boolean),
      yes: z ? `Agree · −${z} sanity` : `Agree · ${k}g`,
      go: () => be(
        { type: "shop_service", service: i, price: k, ..._ ? { itemId: _.item.id } : {}, ...I ? { enchant: I.id } : {} },
        () => s.useShopService({ service: i, price: k, itemId: _?.item.id, enchant: I?.id }),
        E
      )
    });
  }, He = (i, k) => {
    const E = k.item;
    if (i === "temper") return s.isItemIdentified(E) ? [`+${E.level} → +${E.level + 1}`, ...Qn(s.state.hero, E)].join(" · ") : "one level better, whatever it is";
    if (i === "enchant") {
      const _ = E.category === "armor" ? E.glyph : E.enchant;
      return _ ? `replaces ${_}` : "plain";
    }
    if (i === "edge") return E.edges?.length ? `${E.edges.length} of ${Wa.services.edge.most} edges` : "no edge yet";
    if (i === "charge") return `${E.charges ?? 0} of ${E.maxCharges} charges${An(s.state.hero, E) ? ", and gathering" : ""}`;
    if (i === "imbue") {
      const _ = f ? Ya(E, f) : void 0;
      return _ ? `gains ${_.name}: ${_.text}${_.drawback ? ` Price: ${_.drawback}` : ""}` : "";
    }
    if (i === "extract") return `${E.socketedRune} rune`;
    if (i === "recast") {
      const _ = al(E, K);
      return _?.innate ? `becomes ${_.name}. ${_.innate.name}: ${_.innate.text}` : "";
    }
    if (i === "attune") return E.socketedRune ? `replaces the ${E.socketedRune} rune` : "no rune yet";
    if (i === "transmute" || i === "barter") {
      const _ = Ws(E), z = ["common", "uncommon", "rare", "epic", "legendary", "mythic"][ua(_) + 1];
      return i === "transmute" ? `for another ${es[_].name} ${E.category}` : `for ${z === "epic" ? "an" : "a"} ${es[z].name} ${E.category}`;
    }
    if (i === "rework") {
      const _ = nl(E);
      return _ ? `${_.icon} ${_.name}: ${_.text}` : "";
    }
    return i === "uncurse" || i === "bargain" || i === "unname" ? "cursed" : "unidentified";
  }, S = [
    ["wares", "Buy", String(K.shopItems.length)],
    ["services", "Services", null],
    ["sell", "Sell", ue.length ? `${ue.length} junk` : null],
    ["buyback", "Buy back", String(X.length)]
  ], G = (i) => {
    if (i.ctrlKey || i.metaKey || i.altKey) return;
    if (J) {
      if (i.key !== "Escape") return;
      ne(null), i.preventDefault(), i.stopPropagation();
      return;
    }
    if (i.target.tagName === "INPUT" && i.target.type === "search") {
      i.key !== "Escape" && i.stopPropagation();
      return;
    }
    const k = S.findIndex(([E]) => E === n);
    if (i.key === "ArrowDown" || i.key === "ArrowUp") el(i.currentTarget, i.key === "ArrowDown" ? 1 : -1);
    else if (i.key === "ArrowRight" || i.key === "ArrowLeft") {
      const E = S[(k + (i.key === "ArrowRight" ? 1 : S.length - 1)) % S.length][0];
      d(E), i.currentTarget.querySelector(`[data-tab="${E}"]`)?.focus();
    } else if (/^[1-4]$/.test(i.key)) d(S[Number(i.key) - 1][0]);
    else return;
    i.preventDefault(), i.stopPropagation();
  };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { ref: Ie, tabIndex: -1, className: "spd-modal spd-shop-modal spd-mk", style: { "--mk": W.tint }, onClick: (i) => i.stopPropagation(), onKeyDown: G, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(w, { name: kr[j.kind], size: 20 }),
        " ",
        W.name
      ] }),
      /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-purse", title: a ? "The party's purse" : "Your purse", children: [
        /* @__PURE__ */ e.jsx(w, { name: "gold", size: 16 }),
        " ",
        /* @__PURE__ */ e.jsx(Kt, { value: H })
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx(w, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-mk-greeting", children: W.greeting }),
    K.merchant?.word && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", "data-testid": "merchant-word", children: K.merchant.word === "bad" ? "📒 They have heard you take what is not yours: prices are a tenth higher." : "🤝 They have heard well of you: prices are a little lower." }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-tabs", role: "tablist", "aria-label": "Merchant", children: S.map(([i, k, E]) => /* @__PURE__ */ e.jsxs("button", { role: "tab", "data-tab": i, "aria-selected": n === i, tabIndex: n === i ? 0 : -1, className: `tw-tab ${n === i ? "active" : ""}`, onClick: () => d(i), children: [
      k,
      E !== null && /* @__PURE__ */ e.jsx("span", { className: "tw-tab-n", children: E })
    ] }, i)) }),
    /* @__PURE__ */ e.jsx("div", { className: `spd-mk-note ${b ? `spd-mk-note-${b.tone}` : ""}`, role: "status", children: b ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsxs("span", { children: [
        /* @__PURE__ */ e.jsx(w, { name: b.tone === "good" ? "check" : "warning", size: 14 }),
        " ",
        b.text
      ] }),
      b.undo && b.undo.every((i) => K.buyback?.some((k) => k.item.id === i)) && /* @__PURE__ */ e.jsx("button", { className: "spd-chip-btn", onClick: () => Ue(b.undo, "Sale undone."), children: "Undo" })
    ] }) : /* @__PURE__ */ e.jsxs("span", { children: [
      "Pack ",
      wa(L.inventory),
      "/",
      s.packCapacity(),
      Re <= 0 ? " · full" : "",
      W.tradeText ? ` · pays extra for ${W.tradeText}` : "",
      !a && s.getMerchantReputation().discountPct > 0 ? ` · Loyalty −${s.getMerchantReputation().discountPct}%` : ""
    ] }) }),
    J && /* @__PURE__ */ e.jsx("div", { className: "spd-mk-confirm", role: "alertdialog", "aria-label": J.title, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-confirm-card", children: [
      /* @__PURE__ */ e.jsx("h4", { children: J.title }),
      J.lines.map((i) => /* @__PURE__ */ e.jsx("p", { children: i }, i)),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-confirm-row", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => ne(null), children: "Cancel" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", autoFocus: !0, onClick: () => {
          ne(null), J.go();
        }, children: J.yes })
      ] })
    ] }) }),
    n === "wares" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsx(fn, { items: K.shopItems.map((i) => i.item), value: B, onPick: O, label: "Show wares" }),
      K.shopItems.length === 0 && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
        "The tables are bare. ",
        W.services.includes("restock") ? "Ask for new wares under Services." : ""
      ] }),
      De.length > 0 && /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-list", children: De.map(oe) }),
      Me.length > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("h4", { className: "spd-mk-h", children: "On the tables" }),
        /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-list", children: Me.map(oe) })
      ] }),
      Pe.length > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("h4", { className: "spd-mk-h", children: "Supplies" }),
        /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-list", children: Pe.map(oe) })
      ] }),
      K.shopItems.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-haggle", children: [
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            disabled: ee !== "none",
            onClick: () => {
              q.current = null, u(null), a ? a({ type: "haggle" }) : s.haggleShop(), r();
            },
            children: ee === "none" ? "Haggle" : ee === "success" ? "Prices down 20%" : "Prices up 10%"
          }
        ),
        ee === "none" && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          "One try. ",
          Math.round(Wa.buy.haggleChance * 100),
          "%: everything here 20% cheaper. Otherwise 10% dearer."
        ] })
      ] }),
      !a && Vt.has(j.kind) && /* @__PURE__ */ e.jsxs("section", { className: "spd-mk-service spd-mk-boxes", children: [
        /* @__PURE__ */ e.jsxs("header", { className: "spd-mk-service-head", children: [
          /* @__PURE__ */ e.jsx(w, { name: "help", size: 22 }),
          " ",
          /* @__PURE__ */ e.jsx("b", { children: "Sealed boxes" })
        ] }),
        /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Gear you can’t see until it is yours, or a Mythic Awakening Spark. One of each to a customer." }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-mk-row", children: Object.keys(qa).map((i) => {
          const k = qa[i];
          return /* @__PURE__ */ e.jsx(
            "button",
            {
              className: "spd-btn",
              disabled: Ua(L, K, i) !== null,
              title: Ua(L, K, i) ?? k.description,
              onClick: () => re(!0, {
                title: `Open the ${k.name}?`,
                lines: [k.description, `Your purse: ${H}g → ${H - k.cost}g.`, "What is inside is yours, wanted or not."],
                yes: `Open · ${k.cost}g`,
                go: () => {
                  const E = s.gambleCurioChest(i);
                  u(E.ok && E.item ? { text: E.isSpark ? `Jackpot! Won ${U(E.item)}!` : `Won ${U(E.item)}.`, tone: "good" } : { text: E.reason ?? "Could not open it.", tone: "bad" }), r();
                }
              }),
              children: j.wagers?.includes(i) ? `${k.name} · opened` : `${k.name} · ${k.cost}g`
            },
            i
          );
        }) })
      ] })
    ] }),
    n === "services" && /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-services", children: [
      L.edgeOffer && /* @__PURE__ */ e.jsxs("p", { className: "spd-mk-edge", children: [
        "Your gear is ready for a new edge. ",
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", onClick: l, children: "Choose it" })
      ] }),
      me.map((i) => {
        const k = Hs[i.id];
        if (Qt.has(i.id)) {
          const I = i.from ?? 0, g = i.refusal ?? (H < I ? `Need ${I - H}g more` : null);
          return /* @__PURE__ */ e.jsx("section", { className: "spd-mk-service", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-service-head", children: [
            /* @__PURE__ */ e.jsx(w, { name: Ks[i.id], size: 22 }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
              /* @__PURE__ */ e.jsx("strong", { children: k.name }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: g ?? k.text })
            ] }),
            /* @__PURE__ */ e.jsx(
              "button",
              {
                className: `spd-btn ${g ? "" : "spd-btn-accent"} ${i.sanity ? "spd-mk-mind" : ""}`,
                disabled: g !== null,
                "aria-label": `${k.name}${i.sanity ? ` for ${i.sanity} sanity` : I ? ` for ${I} gold` : ""}`,
                onClick: () => ze(i.id, I, `${k.name}: done.`, void 0, i.sanity),
                children: i.refusal ? "—" : i.sanity ? `−${i.sanity} sanity` : I ? `${I}g` : "Take it"
              }
            )
          ] }) }, i.id);
        }
        if (i.id === "restock") {
          const I = i.from ?? 0;
          return /* @__PURE__ */ e.jsxs("section", { className: "spd-mk-service", children: [
            /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-service-head", children: [
              /* @__PURE__ */ e.jsx(w, { name: Ks[i.id], size: 22 }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
                /* @__PURE__ */ e.jsx("strong", { children: k.name }),
                /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: k.text })
              ] }),
              /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${H >= I ? "spd-btn-accent" : ""}`, disabled: H < I, onClick: () => {
                ze("restock", I, `New wares on the tables for ${I}g.`), d("wares");
              }, children: [
                I,
                "g"
              ] })
            ] }),
            H < I && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "Need ",
              I - H,
              "g more"
            ] })
          ] }, i.id);
        }
        if (i.id === "scout") {
          const I = i.from ?? 0;
          return /* @__PURE__ */ e.jsxs("section", { className: "spd-mk-service", children: [
            /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-service-head", children: [
              /* @__PURE__ */ e.jsx(w, { name: Ks[i.id], size: 22 }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
                /* @__PURE__ */ e.jsx("strong", { children: k.name }),
                /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: k.text })
              ] })
            ] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-mk-scout", children: Jt.map((g) => j.scouted?.[g] ? /* @__PURE__ */ e.jsx("span", { className: "spd-mk-report", children: j.scouted[g] }, g) : /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: `spd-btn ${H >= I ? "spd-btn-accent" : ""}`,
                disabled: H < I,
                onClick: () => be({ type: "shop_service", service: "scout", enchant: g, price: I }, () => s.useShopService({ service: "scout", enchant: g, price: I }), "Report bought."),
                children: [
                  { danger: "Its dangers", prize: "Its prizes", way: "The way through" }[g],
                  " · ",
                  I,
                  "g"
                ]
              },
              g
            )) })
          ] }, i.id);
        }
        const E = h === i.id, _ = Ga(i.id, K), z = _.find((I) => I.id === f), se = _.length ? i.targets.filter((I) => z && (z.slot === "any" || z.slot === I.item.category)) : i.targets;
        return /* @__PURE__ */ e.jsxs("section", { className: `spd-mk-service ${E ? "active" : ""}`, children: [
          /* @__PURE__ */ e.jsxs("button", { className: "spd-mk-service-head", "aria-expanded": E, disabled: !i.targets.length, onClick: () => x(E ? null : i.id), children: [
            /* @__PURE__ */ e.jsx(w, { name: Ks[i.id], size: 22 }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
              /* @__PURE__ */ e.jsx("strong", { children: k.name }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: k.text })
            ] }),
            /* @__PURE__ */ e.jsx("span", { className: `spd-mk-from ${i.from !== null && i.from > H ? "spd-mk-poor" : ""}`, children: i.from === null ? i.targets[0]?.refusal ? "not now" : "nothing to do" : i.sanity ? `−${i.sanity} sanity` : i.from === 0 ? "no gold" : `from ${i.from}g` })
          ] }),
          E && _.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-mk-enchants", role: "group", "aria-label": `${k.name}: choose one`, children: _.map((I) => /* @__PURE__ */ e.jsxs("button", { className: `spd-mk-enchant ${f === I.id ? "active" : ""}`, "aria-pressed": f === I.id, onClick: () => D(I.id), children: [
            /* @__PURE__ */ e.jsx("strong", { children: I.name }),
            " ",
            /* @__PURE__ */ e.jsxs("span", { children: [
              I.slot === "any" ? "" : `${I.slot} · `,
              I.text
            ] })
          ] }, I.id)) }),
          E && se.length > 0 && /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-targets", children: se.map((I) => {
            const g = z !== void 0 && Xt(i.id, I.item, z.id), Y = I.refusal ?? (g ? "It already carries that." : i.id === "imbue" && z && !Ya(I.item, z.id) ? "Nothing of that kind fits it." : H < I.price ? `Need ${I.price - H}g more` : null);
            return /* @__PURE__ */ e.jsxs("li", { className: "spd-mk-target", style: Ve(I.item), children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx($e, { item: I.item, displayColor: s.getItemDisplayColor(I.item), size: 24 }) }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-mk-ware-text", children: [
                /* @__PURE__ */ e.jsxs("span", { className: "spd-rar-name", children: [
                  U(I.item),
                  I.worn ? " (worn)" : ""
                ] }),
                /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: Y ?? He(i.id, I) })
              ] }),
              /* @__PURE__ */ e.jsx(
                "button",
                {
                  className: `spd-btn ${Y ? "" : "spd-btn-accent"}`,
                  disabled: !!Y,
                  "aria-label": `${k.name} ${U(I.item)} for ${I.sanity ? `${I.sanity} sanity` : `${I.price} gold`}`,
                  onClick: () => ze(i.id, I.price, `${k.name}: ${U(I.item)}, ${I.price}g.`, I),
                  children: I.sanity ? `−${I.sanity} sanity` : I.price ? `${I.price}g` : "Agree"
                }
              )
            ] }, I.item.id);
          }) })
        ] }, i.id);
      }),
      !a && /* @__PURE__ */ e.jsxs("section", { className: "spd-mk-service", children: [
        /* @__PURE__ */ e.jsxs("header", { className: "spd-mk-service-head", children: [
          /* @__PURE__ */ e.jsx(w, { name: "salvage", size: 22 }),
          " ",
          /* @__PURE__ */ e.jsx("b", { children: "Salvage anvil" }),
          /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
            "Scrap: ",
            L.salvageMaterials?.scrap ?? 0,
            " · Arcane Dust: ",
            L.salvageMaterials?.arcaneDust ?? 0
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
          "Spend ",
          _s,
          " Scrap to reinforce gear (+1 up to +",
          Ka,
          "), or ",
          Fs,
          " Arcane Dust to change one property for another of its kind (twice an item at most)."
        ] }),
        /* @__PURE__ */ e.jsx("ul", { className: "spd-mk-targets", children: [L.equipment.weapon, L.equipment.armor, ...L.inventory.filter((i) => i.category === "weapon" || i.category === "armor")].filter((i) => !!i).slice(0, 6).map((i) => {
          const k = (L.salvageMaterials?.scrap ?? 0) >= _s && i.level < Ka, E = (L.salvageMaterials?.arcaneDust ?? 0) >= Fs && s.isItemIdentified(i) && Zt(i) === null;
          return /* @__PURE__ */ e.jsxs("li", { className: "spd-mk-target", children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx($e, { item: i, displayColor: s.getItemDisplayColor(i), size: 22 }) }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-mk-ware-text", children: U(i) }),
            /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: "spd-btn",
                disabled: !k,
                onClick: () => {
                  s.craftReinforceWithScrap(i.id), r();
                },
                children: [
                  "Reinforce · ",
                  _s,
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
                  s.craftRerollAffixes(i.id), r();
                },
                children: [
                  "Retune · ",
                  Fs,
                  " Dust"
                ]
              }
            )
          ] }, i.id);
        }) })
      ] })
    ] }),
    n === "buyback" && /* @__PURE__ */ e.jsxs("ul", { className: "spd-mk-list", children: [
      X.length === 0 && /* @__PURE__ */ e.jsx("li", { className: "spd-hint-line", children: "Nothing sold here yet. What you sell waits here at the price you got for it." }),
      X.map((i) => /* @__PURE__ */ e.jsxs("li", { className: "spd-mk-target", style: Ve(i.item), children: [
        /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx($e, { item: i.item, displayColor: s.getItemDisplayColor(i.item), size: 24 }) }),
        /* @__PURE__ */ e.jsx("span", { className: "spd-mk-ware-text", children: /* @__PURE__ */ e.jsxs("span", { className: "spd-rar-name", children: [
          U(i.item),
          " ",
          /* @__PURE__ */ e.jsx(As, { item: i.item, compact: !0 })
        ] }) }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: H < i.price, onClick: () => Ue([i.item.id], `Bought back ${U(i.item)} for ${i.price}g.`), children: [
          "Buy back · ",
          i.price,
          "g"
        ] })
      ] }, i.item.id))
    ] }),
    n === "sell" && (L.inventory.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Your backpack has nothing to sell." }) : /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-sell-tools", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !ue.length, onClick: () => Be(ue, !0), children: ue.length ? `Sell all junk (${ue.length}) · +${ie(ue)}g` : "No junk to sell" }),
        de.length > 0 && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", title: "Weaker than what you wear, and with no property of its own. Nothing is sold until you say so.", onClick: () => m(/* @__PURE__ */ new Set([...p, ...de.map((i) => i.it.id)])), children: [
          "Tick weaker gear (",
          de.length,
          ")"
        ] }),
        ce.length > 0 && /* @__PURE__ */ e.jsxs("button", { className: "spd-chip-btn", onClick: () => m(/* @__PURE__ */ new Set()), children: [
          "Clear (",
          ce.length,
          ")"
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-sift", children: [
        /* @__PURE__ */ e.jsx(fn, { items: L.inventory, value: y, onPick: $, label: "Show items" }),
        L.inventory.length > 8 && /* @__PURE__ */ e.jsx("input", { type: "search", className: "spd-mk-find", placeholder: "Find an item", "aria-label": "Find an item to sell", value: A, onChange: (i) => R(i.target.value) })
      ] }),
      Ce.length === 0 && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Nothing you carry matches." }),
      /* @__PURE__ */ e.jsx("ul", { className: "spd-sell-list", "aria-label": "Items to sell", children: Ce.map(({ it: i, refusal: k, guard: E, ev: _, unit: z, price: se, extra: I, junk: g }) => /* @__PURE__ */ e.jsxs("li", { className: `spd-sell-row ${p.has(i.id) ? "selected" : ""} ${E ? "spd-sell-guarded" : ""}`, style: Ve(i), children: [
        /* @__PURE__ */ e.jsx("label", { className: "spd-sell-pick", children: /* @__PURE__ */ e.jsx(
          "input",
          {
            type: "checkbox",
            checked: p.has(i.id) && !E,
            disabled: !!E,
            onChange: () => {
              const Y = new Set(p);
              Y.delete(i.id) || Y.add(i.id), m(Y);
            },
            "aria-label": `Select ${U(i)}`
          }
        ) }),
        /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx($e, { item: i, displayColor: s.getItemDisplayColor(i), size: 22 }) }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-row-main", "aria-expanded": T === i.id, "aria-label": `About ${U(i)}`, onClick: () => F(T === i.id ? null : i.id), children: [
          /* @__PURE__ */ e.jsx("span", { className: "spd-row-name spd-rar-name", children: U(i) }),
          /* @__PURE__ */ e.jsxs("span", { className: "spd-row-sub", children: [
            /* @__PURE__ */ e.jsx(As, { item: i, compact: !0 }),
            " ",
            /* @__PURE__ */ e.jsx(Sa, { verdict: g && _.verdict !== "junk" ? "junk" : _.verdict }),
            I ? /* @__PURE__ */ e.jsx("span", { className: "spd-mk-up", title: `${W.name}s pay extra for this`, children: "▲ pays extra" }) : null,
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
              className: `spd-chip-btn ${i.junk ? "active" : ""}`,
              "aria-pressed": !!i.junk,
              "aria-label": `Mark ${U(i)} for sale later`,
              title: i.locked ? "Take the protection off first" : 'Junk: goes with the next "Sell all junk"',
              disabled: !!i.locked || !!k,
              onClick: () => Oe(i, "junk", !i.junk),
              children: /* @__PURE__ */ e.jsx(w, { name: "trash", size: 15 })
            }
          ),
          /* @__PURE__ */ e.jsxs(
            "button",
            {
              className: "spd-btn spd-sell-one",
              disabled: !!k,
              title: k ?? `Sell ${i.quantity > 1 ? "the stack" : "it"} for ${se}g`,
              "aria-label": `Sell ${U(i)} for ${se} gold`,
              onClick: () => Be([Ne.find((Y) => Y.it.id === i.id)], !1),
              children: [
                "+",
                se,
                "g"
              ]
            }
          )
        ] }),
        T === i.id && /* @__PURE__ */ e.jsxs("div", { className: "spd-mk-detail", children: [
          /* @__PURE__ */ e.jsx($a, { engine: s, item: i, evaluation: _, headless: !0, brief: !0, coop: !!a }),
          /* @__PURE__ */ e.jsxs("div", { className: "tw-more-row", children: [
            /* @__PURE__ */ e.jsxs("button", { className: `spd-chip-btn ${i.locked ? "active" : ""}`, "aria-pressed": !!i.locked, title: "Protected items are never sold, dropped or salvaged.", onClick: () => Oe(i, "locked", !i.locked), children: [
              /* @__PURE__ */ e.jsx(w, { name: "lock", size: 13 }),
              " ",
              i.locked ? "Protected" : "Protect"
            ] }),
            /* @__PURE__ */ e.jsx("button", { className: `spd-chip-btn ${i.favorite ? "active" : ""}`, "aria-pressed": !!i.favorite, title: "Kept out of every bulk sale", onClick: () => Oe(i, "favorite", !i.favorite), children: "★ Favourite" }),
            i.quantity > 1 && /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: "spd-chip-btn",
                disabled: !!k,
                "aria-label": `Sell one ${s.getDisplayName(i)} for ${z} gold`,
                onClick: () => be({ type: "sell_item", itemId: i.id }, () => s.sellItem(i.id), `Sold one ${s.getDisplayName(i)} for ${z}g.`),
                children: [
                  "Sell one · +",
                  z,
                  "g"
                ]
              }
            )
          ] })
        ] })
      ] }, i.id)) }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-sell-footer", children: [
        /* @__PURE__ */ e.jsx("span", { children: ce.length ? `${ce.length} ticked. Purse: ${H}g → ${H + ie(ce)}g` : "Tick items to sell several at once." }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", disabled: !ce.length, onClick: () => Be(ce, !0), children: [
          "Sell ticked",
          ce.length ? ` · +${ie(ce)}g` : ""
        ] })
      ] })
    ] }))
  ] }) });
}, Cr = { warrior: "clsWarrior", mage: "clsMage", rogue: "clsRogue", huntress: "clsHuntress", duelist: "clsDuelist", cleric: "clsCleric" }, Ta = (s) => Cr[s], yn = {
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
function vn(s) {
  return s.category === "wand" || s.templateId.startsWith("artifact_") || s.templateId === "cloak_of_shadows" || s.templateId === "holy_tome" || s.templateId === "spirit_bow";
}
function kn(s, a) {
  switch (a) {
    case "all":
      return !0;
    case "weapons":
      return s.category === "weapon";
    case "armor":
      return s.category === "armor";
    case "trinkets":
      return s.category === "ring" || vn(s);
    case "potions":
      return s.category === "potion";
    case "scrolls":
      return s.category === "scroll";
    default:
      return !vn(s) && ["food", "fuel", "seed", "thrown", "key", "misc"].includes(s.category);
  }
}
const Sr = (s) => s.groundItemsHere().length > 0, $r = (s) => s.category === "weapon" || s.category === "armor" || s.category === "ring", bs = (s) => at(s) * Math.max(1, s.quantity);
function tt(s, a) {
  return s.category !== "key" ? "" : typeof s.keyDepth != "number" ? "Opens a lock on any floor." : s.keyDepth === a ? `For Floor ${s.keyDepth}: this floor.` : s.keyDepth < a ? `For Floor ${s.keyDepth}, behind you: it opens nothing here.` : `For Floor ${s.keyDepth}, further down.`;
}
const ea = (s) => !!s.questId && !vs(s), Ir = ({ items: s, engine: a, selectedId: l, onPick: r }) => {
  const n = a.state.currentDepth, d = s.filter((h) => vs(h) === "seeds").sort((h, x) => a.getDisplayName(h).localeCompare(a.getDisplayName(x))), o = s.filter((h) => vs(h) === "keys").sort((h, x) => +(x.keyDepth === n) - +(h.keyDepth === n) || (x.keyDepth ?? 0) - (h.keyDepth ?? 0) || h.templateId.localeCompare(x.templateId)), c = s.filter(ea), p = a.state.hero.salvageMaterials, m = (h) => {
    const x = a.getDisplayName(h), f = Kl(h), D = h.category === "key" && (h.keyDepth === void 0 || h.keyDepth === n), b = h.category === "key" && typeof h.keyDepth == "number" && h.keyDepth < n;
    return /* @__PURE__ */ e.jsxs(
      "button",
      {
        className: `spd-pouch-chip ${l === h.id ? "selected" : ""} ${D ? "spd-pouch-here" : ""} ${b ? "spd-pouch-stale" : ""}`,
        "aria-pressed": l === h.id,
        "aria-label": `${x}${h.quantity > 1 ? `, ${h.quantity}` : ""}${f ? `, ${f}${D ? ", this floor" : ""}` : ""}`,
        title: h.category === "key" ? `${x}: ${tt(h, n)}` : x,
        onClick: () => r(h.id),
        children: [
          /* @__PURE__ */ e.jsx($e, { item: h, displayColor: a.getItemDisplayColor(h), size: 18 }),
          /* @__PURE__ */ e.jsx("span", { className: "spd-pouch-name", children: x.replace(/ Seed$/, "") }),
          f && /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-floor", children: [
            "F",
            h.keyDepth
          ] }),
          h.quantity > 1 && /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-qty", children: [
            "×",
            h.quantity
          ] })
        ]
      },
      h.id
    );
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-pouch", role: "group", "aria-label": "Carried outside the backpack: no slots used", children: [
    d.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-pouch-row", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-label", children: [
        /* @__PURE__ */ e.jsx(w, { name: "seed", size: 14 }),
        " Seeds"
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-pouch-chips", children: d.map(m) })
    ] }),
    o.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-pouch-row", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-label", children: [
        /* @__PURE__ */ e.jsx(w, { name: "key", size: 14 }),
        " Keys"
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-pouch-chips", children: o.map(m) })
    ] }),
    c.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-pouch-row", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-label", children: [
        /* @__PURE__ */ e.jsx(w, { name: "chat", size: 14 }),
        " Quest"
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-pouch-chips", children: c.map(m) })
    ] }),
    p?.scrap || p?.arcaneDust ? /* @__PURE__ */ e.jsxs("div", { className: "spd-pouch-row", title: "Spent at a merchant's anvil", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-label", children: [
        /* @__PURE__ */ e.jsx(w, { name: "salvage", size: 14 }),
        " Materials"
      ] }),
      /* @__PURE__ */ e.jsxs("span", { className: "spd-pouch-mats", children: [
        p.scrap > 0 && /* @__PURE__ */ e.jsxs("span", { children: [
          "Scrap: ",
          p.scrap
        ] }),
        p.arcaneDust > 0 && /* @__PURE__ */ e.jsxs("span", { children: [
          "Arcane Dust: ",
          p.arcaneDust
        ] })
      ] })
    ] }) : null
  ] });
}, Tr = ({
  engine: s,
  onClose: a,
  onStartThrow: l,
  onStartZap: r,
  onCoopCommand: n,
  onRefresh: d,
  onOpenSwap: o
}) => {
  const c = s.state.hero, p = (ye.selectedId && [...c.inventory, c.equipment.weapon, c.equipment.armor, c.equipment.ring].some((t) => t?.id === ye.selectedId) ? ye.selectedId : null) ?? c.inventory[0]?.id ?? c.equipment.weapon?.id ?? null, [m, h] = N.useState(p), [x, f] = N.useState(ye.category), [D, b] = N.useState(ye.quick), [u, T] = N.useState(ye.rarity), [F, B] = N.useState(ye.sort), [O, y] = N.useState(ye.view), [$, A] = N.useState(ye.search), [R, J] = N.useState(ye.equipOpen), [ne, q] = N.useState(!1), [K, L] = N.useState(!1), [H, j] = N.useState(ye.quick !== "none" || ye.rarity !== "any"), [W, le] = N.useState(!1), [U, X] = N.useState(null), [me, ee] = N.useState(null), [M, Re] = N.useState(null), re = (t) => {
    h(t), X(null), Ye({ selectedId: t });
  }, Ie = (t) => {
    f(t), Ye({ category: t });
  }, be = (t) => {
    b(t), Ye({ quick: t });
  }, Te = (t) => {
    T(t), Ye({ rarity: t });
  }, fe = (t) => {
    B(t), Ye({ sort: t });
  }, oe = (t) => {
    y(t), Ye({ view: t });
  }, Ae = (t) => {
    A(t), Ye({ search: t });
  }, ke = (t) => {
    J(t), Ye({ equipOpen: t });
  }, De = Ke.useRef(null), Me = Ke.useRef(null);
  Ke.useLayoutEffect(() => {
    De.current && (De.current.scrollTop = ye.scrollTop), Me.current && (Me.current.scrollTop = ye.scrollTop);
  }, []);
  const [Pe] = N.useState(() => {
    const t = c.acquireSeq ?? 0;
    return ye.seenSeq === null || ye.seenSeq > t ? t : ye.seenSeq;
  });
  N.useEffect(() => () => Ye({ seenSeq: c.acquireSeq ?? 0 }), [c]);
  const Ne = (t) => (t.acquired ?? 0) > Pe, Oe = (t) => Ye({ scrollTop: t.currentTarget.scrollTop }), Xe = s.isInShop(), ue = (t) => s.isItemIdentified(t), de = s.packCapacity(), we = wa(c.inventory), ve = we > de, Ce = (t, v) => {
    n ? n(t) : v(), d();
  }, ie = /* @__PURE__ */ new Map();
  for (const t of c.inventory) ie.set(t.id, s.evaluateItem(t));
  const ce = (t) => ie.get(t.id)?.verdict ?? "none", Be = (t) => !!t.junk || ce(t) === "junk", is = (t) => !!(t.enchant || t.glyph || t.edges?.length || t.affixes?.some((v) => Bn.get(v)?.tier !== "minor")), Ue = (t) => t.category === "weapon" || t.category === "armor" ? c.strength >= $s(t) && !(t.cursed && t.cursedKnown) : t.maxCharges && t.templateId !== "spirit_bow" ? (t.charges ?? 0) > 0 : t.category !== "key" && t.category !== "misc", ze = (t, v) => v === "none" || v === "upgrades" && (ce(t) === "upgrade" || ce(t) === "potential") || v === "junk" && Be(t) || v === "enchanted" && is(t) || v === "works" && Fn(c, t, ue).length > 0 || v === "usable" && Ue(t), He = { all: 0, weapons: 0, armor: 0, trinkets: 0, potions: 0, scrolls: 0, supplies: 0 }, S = { none: 0, upgrades: 0, works: 0, junk: 0, enchanted: 0, usable: 0 };
  for (const t of c.inventory)
    if (!(vs(t) || ea(t))) {
      He.all++;
      for (const v of ["weapons", "armor", "trinkets", "potions", "scrolls", "supplies"]) kn(t, v) && He[v]++;
      for (const v of ["upgrades", "works", "junk", "enchanted", "usable"]) ze(t, v) && S[v]++;
    }
  const G = $.trim().toLocaleLowerCase(), i = c.inventory.filter((t) => vs(t) || ea(t)), k = c.inventory.filter((t) => vs(t) || ea(t) ? !1 : M ? !0 : !kn(t, x) || !ze(t, D) || u !== "any" && ns(t) !== u ? !1 : !G || `${s.getDisplayName(t)} ${Qa(t)} ${ns(t) ?? ""} ${ue(t) ? Bi(t) : ""}`.toLocaleLowerCase().includes(G)), E = [...k].sort((t, v) => {
    const Q = +!!v.favorite - +!!t.favorite;
    if (Q) return Q;
    const pe = s.getDisplayName(t).localeCompare(s.getDisplayName(v)), Le = (yn[t.category] ?? 99) - (yn[v.category] ?? 99), Ee = (ns(v) ? es[ns(v)].rank : -1) - (ns(t) ? es[ns(t)].rank : -1);
    switch (F) {
      case "name":
        return pe;
      case "value":
        return bs(v) - bs(t) || pe;
      case "rarity":
        return Ee || Le || pe;
      case "useful":
        return Ja(ie.get(v.id)) - Ja(ie.get(t.id)) || Ee || pe;
      case "strength":
        return ($s(t) || 99) - ($s(v) || 99) || Le || pe;
      case "newest":
        return (v.acquired ?? 0) - (t.acquired ?? 0);
      default:
        return Le || Ee || pe;
    }
  }), _ = [], z = /* @__PURE__ */ new Map();
  for (const t of E) {
    if (t.stackable || !ls(t) || M) {
      _.push({ item: t, count: 1, ids: [t.id] });
      continue;
    }
    const v = `${tl(t)}|${t.locked ? "L" : ""}${t.favorite ? "F" : ""}${t.junk ? "J" : ""}`, Q = z.get(v);
    if (Q)
      Q.count++, Q.ids.push(t.id);
    else {
      const pe = { item: t, count: 1, ids: [t.id] };
      z.set(v, pe), _.push(pe);
    }
  }
  const se = _.map((t) => t.item), I = [c.equipment.weapon, c.equipment.armor, c.equipment.ring], g = I.find((t) => t?.id === m) ?? c.inventory.find((t) => t.id === m) ?? (M ? void 0 : se[0]), Y = !!(g && I.some((t) => t?.id === g.id)), We = g ? _.find((t) => t.ids.includes(g.id)) : void 0, ss = g && !Y ? ie.get(g.id) ?? s.evaluateItem(g) : void 0, Ze = s.groundItemsHere(), [oa, da] = N.useState(null), te = Ze.find((t) => t.id === oa) ?? Ze[0], rs = c.inventory.filter((t) => Be(t) && !t.locked && !t.favorite && !Is(t)).sort((t, v) => bs(t) - bs(v))[0], Ns = !rs && Sr(s) ? _n(c, s.evalCtx) : null, xe = Ke.useRef(null), he = Ke.useRef(null), Se = Ke.useRef(null), us = Ke.useRef(!1), os = !!(ne && g && !M), Ls = () => {
    he.current = document.activeElement instanceof HTMLElement ? document.activeElement : null, q(!0);
  }, xs = (t) => {
    re(t), Ls();
  };
  Ke.useLayoutEffect(() => {
    if (os) {
      const t = xe.current;
      t?.getClientRects().length && (us.current = !0, t.focus({ preventScroll: !0 }));
    } else if (he.current) {
      const t = he.current;
      he.current = null, us.current && (us.current = !1, (t.getClientRects().length ? t : Se.current)?.focus({ preventScroll: !0 }));
    }
  }, [os]);
  const ws = () => {
    q(!1);
  }, C = (t) => M ? t.id === M.scrollId ? !1 : M.kind === "upgrade" ? t.category === "weapon" || t.category === "armor" || t.category === "ring" || t.category === "wand" : M.kind === "rune" ? Ml(t) === null : !s.isItemIdentified(t) : !0, P = (t) => {
    const v = c.equipment.weapon?.id === t.id ? "weapon" : c.equipment.armor?.id === t.id ? "armor" : "ring";
    if (n) {
      n({ type: "unequip_slot", slot: v });
      return;
    }
    s.unequipSlot(v), re(t.id), d();
  }, ge = (t) => {
    if (Dn.includes(t.templateId)) {
      Re({ scrollId: t.id, kind: "rune" }), q(!1);
      return;
    }
    if (t.category === "scroll" && (t.templateId === "scroll_upgrade" || t.templateId === "scroll_identify")) {
      Re({
        scrollId: t.id,
        kind: t.templateId === "scroll_upgrade" ? "upgrade" : "identify"
      }), q(!1);
      return;
    }
    const v = $r(t);
    if (n) {
      v ? n({ type: "equip_item", itemId: t.id }) : (n({ type: "use_item", itemId: t.id }), a());
      return;
    }
    s.useItem(t.id), d(), v ? re(t.id) : a();
  }, V = (t, v) => {
    const Q = xa(t, v);
    t.maxCharges && t.templateId !== "spirit_bow" && (Q.kind === "zap" || Q.kind === "cloak" || Xa.has(t.templateId)) && (t.charges ?? 0) <= 0 || Q.kind !== "none" && (Q.kind === "unequip" ? P(t) : Q.kind === "zap" ? (r(t.id), a()) : Q.kind === "throw" ? (l(t.id), a()) : Q.kind === "cloak" ? (n ? n({ type: "activate_cloak" }) : (s.activateCloak(), d()), a()) : ge(t));
  }, je = (t) => {
    if (!(!M || !C(t))) {
      if (n) {
        n({ type: "use_item", itemId: M.scrollId, targetItemId: t.id }), Re(null), a();
        return;
      }
      s.useItem(M.scrollId, t.id), Re(null), d(), a();
    }
  }, Cs = (t, v) => {
    const Q = c.quickslots[t];
    n && n({ type: "set_quickslot", index: t, itemId: Q === v ? "" : v }), Q === v ? s.setQuickslot(t, null) : (c.quickslots.forEach((pe, Le) => {
      pe === v && Le !== t && s.setQuickslot(Le, null);
    }), s.setQuickslot(t, v)), d();
  }, Ss = (t, v) => {
    const Q = !t[v];
    Ce({ type: "item_mark", itemId: t.id, mark: v, on: Q }, () => s.setItemMark(t.id, v, Q));
  }, ca = (t) => {
    Ce({ type: "salvage_items", itemIds: t }, () => s.salvageItems(t)), X(null), re(null);
  }, gs = (t, v) => {
    te && (Ce({ type: "swap_ground", groundItemId: te.id, dropItemId: t, mode: v }, () => s.swapGroundItem(te.id, t, v)), re(te.id));
  }, ha = g?.category === "wand" ? ll(c, g.id, s.getVisibleEnemies()) : null;
  N.useEffect(() => {
    const t = (v) => {
      v.key === "Enter" && g && !M && !v.defaultPrevented && !(v.target instanceof Element && v.target.closest('input, textarea, select, button, a, [contenteditable="true"]')) && (v.preventDefault(), V(g, Y));
    };
    return window.addEventListener("keydown", t), () => window.removeEventListener("keydown", t);
  }, [g, Y, M]);
  const Aa = (t) => {
    const v = c.quickslots.indexOf(t);
    return v >= 0 ? v + 1 : null;
  }, pa = (t) => {
    if (t.category === "weapon") {
      const v = zl(ue(t) ? t : { ...t, level: 0 });
      return `${v.min}–${v.max} dmg`;
    }
    if (t.category === "armor") {
      const v = Hl(ue(t) ? t : { ...t, level: 0 });
      return `${v.min}–${v.max} DR`;
    }
    return t.maxCharges ? `${t.charges ?? 0}/${t.maxCharges} charges` : t.quantity > 1 ? `×${t.quantity}` : Qa(t);
  }, Ge = g ? xa(g, Y) : null, Ms = !!(g && g.maxCharges && g.templateId !== "spirit_bow" && (Ge?.kind === "zap" || Ge?.kind === "cloak" || Xa.has(g.templateId)) && (g.charges ?? 0) <= 0), ct = typeof window < "u" && window.matchMedia?.("(pointer: coarse)").matches, ht = (t, v) => {
    const Q = ue(t), pe = t.category === "weapon" || t.category === "armor" ? $s(t) : null, Le = pe !== null && c.strength < pe, Ee = Aa(t.id);
    return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      Le ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tl spd-badge-heavy", title: `Needs ${pe} strength`, children: [
        /* @__PURE__ */ e.jsx(w, { name: "strength", size: 10 }),
        pe
      ] }) : Q ? Ne(t) ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-tl spd-badge-new", children: "New" }) : null : /* @__PURE__ */ e.jsx("span", { className: "spd-badge-tl spd-badge-unid", children: "?" }),
      v > 1 ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr", children: [
        "×",
        v
      ] }) : t.level > 0 && Q ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr spd-badge-lvl", children: [
        "+",
        t.level
      ] }) : t.quantity > 1 ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr", children: [
        "×",
        t.quantity
      ] }) : t.maxCharges ? /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr spd-badge-chg", children: [
        t.charges ?? 0,
        "/",
        t.maxCharges
      ] }) : null,
      t.cursed && t.cursedKnown ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-bl spd-badge-curse", children: /* @__PURE__ */ e.jsx(w, { name: "skull", size: 11 }) }) : Q && (t.enchant || t.glyph) ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-bl spd-badge-ench", children: "✦" }) : null,
      Ee !== null ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-br spd-badge-qs", children: Ee }) : t.locked ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-br spd-badge-mark", title: "Protected", children: /* @__PURE__ */ e.jsx(w, { name: "lock", size: 11 }) }) : t.favorite ? /* @__PURE__ */ e.jsx("span", { className: "spd-badge-br spd-badge-mark", title: "Favourite", children: "★" }) : null
    ] });
  };
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: a, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-inv-modal", onClick: (t) => t.stopPropagation(), onKeyDown: (t) => {
    t.key === "Escape" && os && xe.current?.getClientRects().length && (t.stopPropagation(), t.preventDefault(), ws());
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
            className: `spd-pack-meter ${ve ? "spd-pack-over" : we >= de - 2 ? "spd-pack-tight" : ""}`,
            role: "img",
            "aria-label": `Backpack ${we} of ${de} slots${ve ? ", over the limit: new pickups wait on the floor" : ""}`,
            title: "Worn gear, gold, seeds, keys, throwing items and quest items take no slot. A stack takes one.",
            children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-pack-track", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx("span", { className: "spd-pack-fill", style: { width: `${Math.min(100, we / de * 100)}%` } }) }),
              /* @__PURE__ */ e.jsxs("span", { "aria-hidden": "true", children: [
                we,
                "/",
                de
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
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", ref: Se, onClick: a, "aria-label": "Close backpack", children: [
        /* @__PURE__ */ e.jsx(w, { name: "close", size: 14 }),
        " ",
        /* @__PURE__ */ e.jsx("span", { className: "spd-hide-narrow", children: "Close" })
      ] })
    ] }),
    M && /* @__PURE__ */ e.jsxs("div", { className: "spd-scroll-banner", children: [
      /* @__PURE__ */ e.jsxs("span", { children: [
        /* @__PURE__ */ e.jsx(w, { name: "spark", size: 14 }),
        " ",
        /* @__PURE__ */ e.jsx("b", { children: M.kind === "upgrade" ? "Select a Weapon, Armor, Ring, or Wand to Upgrade (+1):" : M.kind === "rune" ? "Select a Weapon or Armor to set the rune into:" : "Select an Unidentified Item to Identify:" })
      ] }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => Re(null), children: "Cancel" })
    ] }),
    !M && te && /* @__PURE__ */ e.jsxs("div", { className: "spd-ground-banner", role: "status", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-ground-what", children: [
        /* @__PURE__ */ e.jsx(w, { name: "warning", size: 14 }),
        " ",
        Za(c) <= 0 ? "Pack full." : "On the floor here:",
        " ",
        Ze.length > 1 ? /* @__PURE__ */ e.jsx("select", { "aria-label": "Item on the floor", value: te.id, onChange: (t) => da(t.target.value), children: Ze.map((t) => /* @__PURE__ */ e.jsx("option", { value: t.id, children: s.getDisplayName(t) }, t.id)) }) : /* @__PURE__ */ e.jsx("b", { style: Ve(te), className: "spd-rar-name", children: s.getDisplayName(te) }),
        " ",
        /* @__PURE__ */ e.jsx(As, { item: te, compact: !0 })
      ] }),
      rs ? /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", onClick: () => gs(rs.id, "salvage"), children: [
        "Take it, salvage ",
        s.getDisplayName(rs),
        " (+",
        fs(rs),
        "g)"
      ] }) : Ns ? /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => gs(Ns.id, "drop"), children: [
        "Take it, leave ",
        s.getDisplayName(Ns),
        " here"
      ] }) : /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Pick an item below, then “Swap” in its details." }),
      !Is(te) && /* @__PURE__ */ e.jsxs(
        "button",
        {
          className: "spd-btn",
          "data-testid": "bag-salvage-ground",
          "aria-label": `Salvage ${s.getDisplayName(te)} from the floor for ${fs(te)} gold`,
          onClick: () => {
            if (me !== te.id) return ee(te.id);
            ee(null), Ce({ type: "salvage_ground", groundItemId: te.id }, () => s.salvageGroundItem(te.id));
          },
          children: [
            /* @__PURE__ */ e.jsx(w, { name: "salvage", size: 14 }),
            " ",
            me === te.id ? "Sure? " : "",
            "Salvage it (+",
            fs(te),
            "g)"
          ]
        }
      ),
      o && Za(c) <= 0 && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "data-testid": "open-swap", onClick: o, children: "Compare & swap…" })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-layout", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-left", ref: Me, onScroll: Oe, children: [
        /* @__PURE__ */ e.jsx("div", { className: "spd-equip-row", role: "group", "aria-label": "Equipped", children: ["weapon", "armor", "ring"].map((t) => {
          const v = c.equipment[t], Q = v ? C(v) : !1, pe = v && (t === "weapon" || t === "armor") && c.strength < $s(v);
          return /* @__PURE__ */ e.jsxs(
            "button",
            {
              "aria-pressed": !!(v && g?.id === v.id),
              "aria-label": v ? `Worn ${t}: ${s.getDisplayName(v)}` : `No ${t} worn`,
              disabled: !v || !!(M && !Q),
              style: v ? Ve(v) : void 0,
              className: `spd-equip-card ${v && g?.id === v.id ? "selected" : ""} ${M ? Q ? "spd-target-eligible" : "spd-target-dim" : ""} ${v?.cursed && v.cursedKnown ? "spd-cursed" : ""}`,
              onClick: () => {
                v && (M ? je(v) : xs(v.id));
              },
              onDoubleClick: () => {
                v && !M && V(v, !0);
              },
              children: [
                /* @__PURE__ */ e.jsxs("span", { className: "tw-slot", children: [
                  v ? /* @__PURE__ */ e.jsx($e, { item: v, displayColor: s.getItemDisplayColor(v), size: 32 }) : /* @__PURE__ */ e.jsx(w, { name: t === "weapon" ? "sword" : t === "armor" ? "shield" : "spark", size: 22, className: "tw-out" }),
                  v && v.level > 0 && /* @__PURE__ */ e.jsxs("span", { className: "spd-badge-tr spd-badge-lvl", children: [
                    "+",
                    v.level
                  ] })
                ] }),
                /* @__PURE__ */ e.jsxs("span", { className: "spd-equip-info", children: [
                  /* @__PURE__ */ e.jsx("span", { className: "spd-equip-name spd-rar-name", children: v ? s.getDisplayName(v) : `No ${t}` }),
                  /* @__PURE__ */ e.jsxs("span", { className: "spd-equip-sub", children: [
                    v ? M?.kind === "upgrade" && ue(v) ? Qn(c, v).join(" · ") : t === "ring" ? "Worn" : pa(v) : "Nothing worn",
                    pe && /* @__PURE__ */ e.jsx("span", { className: "tw-short", children: " Too heavy" })
                  ] })
                ] })
              ]
            },
            t
          );
        }) }),
        /* @__PURE__ */ e.jsx(_i, { hero: c }),
        /* @__PURE__ */ e.jsx("div", { className: "tw-tabs spd-filter-tabs", role: "group", "aria-label": "Show", children: [["all", "All"], ["weapons", "Weapons"], ["armor", "Armor"], ["trinkets", "Trinkets"], ["potions", "Potions"], ["scrolls", "Scrolls"], ["supplies", "Supplies"]].filter(([t]) => t === "all" || He[t] > 0 || x === t).map(([t, v]) => /* @__PURE__ */ e.jsxs("button", { "aria-pressed": x === t, disabled: !!M, className: `tw-tab ${x === t ? "active" : ""}`, onClick: () => Ie(t), children: [
          v,
          " ",
          /* @__PURE__ */ e.jsx("span", { className: "tw-tab-n", children: He[t] })
        ] }, t)) }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-tools", children: [
          /* @__PURE__ */ e.jsxs("label", { className: "spd-inv-search", children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-sr-only", children: "Search backpack" }),
            /* @__PURE__ */ e.jsx(
              "input",
              {
                type: "search",
                value: $,
                disabled: !!M,
                placeholder: "Search items, or fire, dark, crit…",
                onChange: (t) => Ae(t.target.value)
              }
            )
          ] }),
          /* @__PURE__ */ e.jsxs("button", { className: `spd-btn spd-mobile-tools-toggle ${W ? "active" : ""}`, "aria-expanded": W, "aria-controls": "spd-inv-tool-options", onClick: () => le(!W), children: [
            "Options",
            D !== "none" || u !== "any" ? " •" : "",
            " ",
            /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: W ? "▴" : "▾" })
          ] }),
          /* @__PURE__ */ e.jsxs("div", { id: "spd-inv-tool-options", className: `spd-inv-tool-options ${W ? "spd-mobile-tools-open" : ""}`, children: [
            /* @__PURE__ */ e.jsxs("label", { className: "spd-inv-sort", children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-sr-only", children: "Sort by" }),
              /* @__PURE__ */ e.jsxs("select", { value: F, onChange: (t) => fe(t.target.value), "aria-label": "Sort by", children: [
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
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-icon ${O === "grid" ? "active" : ""}`, "aria-pressed": O === "grid", "aria-label": "Grid view", onClick: () => oe("grid"), children: /* @__PURE__ */ e.jsx(w, { name: "grid", size: 16 }) }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-icon ${O === "list" ? "active" : ""}`, "aria-pressed": O === "list", "aria-label": "List view", onClick: () => oe("list"), children: /* @__PURE__ */ e.jsx(w, { name: "list", size: 16 }) })
            ] }),
            /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: `spd-btn spd-inv-filter-toggle ${D !== "none" || u !== "any" ? "active" : ""}`,
                "aria-expanded": H,
                "aria-controls": "spd-inv-more-filters",
                disabled: !!M,
                onClick: () => j(!H),
                children: [
                  "Filters",
                  D !== "none" || u !== "any" ? " •" : "",
                  " ",
                  /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: H ? "▴" : "▾" })
                ]
              }
            ),
            /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-icon ${c.autoSalvage?.enabled ? "active" : ""}`, "aria-expanded": K, "aria-label": "Auto-salvage and pickup rules", title: `Pickup rules · auto-salvage: ${c.autoSalvage?.enabled ? "on" : "off"}`, onClick: () => L(!K), children: /* @__PURE__ */ e.jsx(w, { name: "salvage", size: 16 }) }),
            !n && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "aria-expanded": R, "aria-pressed": R, disabled: !!M, onClick: () => ke(!R), children: "Sets" })
          ] })
        ] }),
        H && !M && /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-more-filters", id: "spd-inv-more-filters", children: [
          /* @__PURE__ */ e.jsx("div", { className: "spd-quick-filters", role: "group", "aria-label": "Quick filters", children: [
            ["upgrades", "Upgrades"],
            ["works", "Fits my gear"],
            ["junk", "Junk"],
            ["enchanted", "Special"],
            ["usable", "Usable now"]
          ].map(([t, v]) => /* @__PURE__ */ e.jsxs(
            "button",
            {
              "aria-pressed": D === t,
              disabled: !!M,
              className: `spd-chip-btn spd-quick ${D === t ? "active" : ""}`,
              onClick: () => be(D === t ? "none" : t),
              children: [
                v,
                " ",
                /* @__PURE__ */ e.jsx("span", { className: "spd-tab-count", children: S[t] })
              ]
            },
            t
          )) }),
          /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-filter-options", children: [
            /* @__PURE__ */ e.jsxs("label", { className: "spd-inv-sort", children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-sr-only", children: "Rarity" }),
              /* @__PURE__ */ e.jsxs("select", { value: u, disabled: !!M, onChange: (t) => Te(t.target.value), "aria-label": "Filter by rarity", children: [
                /* @__PURE__ */ e.jsx("option", { value: "any", children: "Any rarity" }),
                il.map((t) => /* @__PURE__ */ e.jsxs("option", { value: t, children: [
                  es[t].glyph,
                  " ",
                  es[t].name
                ] }, t))
              ] })
            ] }),
            (D !== "none" || u !== "any") && /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-inv-clear", onClick: () => {
              be("none"), Te("any");
            }, children: "Clear extra filters" })
          ] })
        ] }),
        R && !M && !n && /* @__PURE__ */ e.jsx(Fi, { engine: s, onChange: d }),
        K && /* @__PURE__ */ e.jsx(
          Ai,
          {
            rules: c.autoSalvage,
            onChange: (t) => Ce({ type: "auto_salvage", rules: t }, () => s.setAutoSalvage(t))
          }
        ),
        K && /* @__PURE__ */ e.jsx(
          Pi,
          {
            rules: c.autoPickup,
            onChange: (t) => Ce({ type: "auto_pickup", rules: t }, () => s.setAutoPickup(t))
          }
        ),
        !M && (x === "all" || x === "supplies") && (i.length > 0 || !!(c.salvageMaterials?.scrap || c.salvageMaterials?.arcaneDust)) && /* @__PURE__ */ e.jsx(Ir, { items: i, engine: s, selectedId: g?.id, onPick: xs }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-results", "aria-live": "polite", children: [
          /* @__PURE__ */ e.jsx("span", { children: M ? "Choose an item" : `${k.length} ${k.length === 1 ? "item" : "items"}` }),
          !M && ($ || x !== "all" || D !== "none" || u !== "any") && /* @__PURE__ */ e.jsx("button", { className: "spd-inv-clear", onClick: () => {
            Ae(""), Ie("all"), be("none"), Te("any");
          }, children: "Clear filters" })
        ] }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid-scroll", ref: De, onScroll: Oe, children: se.length === 0 ? /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-empty", children: [
          c.inventory.length - i.length === 0 ? "Your backpack is empty." : "No items match your search and filter.",
          " ",
          ($ || x !== "all" || D !== "none" || u !== "any") && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => {
            Ae(""), Ie("all"), be("none"), Te("any");
          }, children: "Clear filters" })
        ] }) : O === "list" && !M ? /* @__PURE__ */ e.jsx("ul", { className: "spd-inv-list", role: "listbox", "aria-label": "Backpack items", children: _.map(({ item: t, count: v }) => {
          const Q = ce(t);
          return /* @__PURE__ */ e.jsx("li", { role: "option", "aria-selected": g?.id === t.id, children: /* @__PURE__ */ e.jsxs(
            "button",
            {
              className: `spd-inv-row ${g?.id === t.id ? "selected" : ""} ${t.cursed && t.cursedKnown ? "spd-cursed" : ""}`,
              style: Ve(t),
              onClick: () => xs(t.id),
              onDoubleClick: () => V(t, !1),
              children: [
                /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx($e, { item: t, displayColor: s.getItemDisplayColor(t), size: 22 }) }),
                /* @__PURE__ */ e.jsxs("span", { className: "spd-row-main", children: [
                  /* @__PURE__ */ e.jsxs("span", { className: "spd-row-name spd-rar-name", children: [
                    s.getDisplayName(t),
                    v > 1 ? ` ×${v}` : t.quantity > 1 ? ` ×${t.quantity}` : ""
                  ] }),
                  /* @__PURE__ */ e.jsxs("span", { className: "spd-row-sub", children: [
                    /* @__PURE__ */ e.jsx(As, { item: t, compact: !0 }),
                    " ",
                    pa(t),
                    !ue(t) && ls(t) ? " · unidentified" : ""
                  ] })
                ] }),
                /* @__PURE__ */ e.jsxs("span", { className: "spd-row-side", children: [
                  t.locked && /* @__PURE__ */ e.jsx("span", { title: "Protected", "aria-label": "Protected", children: /* @__PURE__ */ e.jsx(w, { name: "lock", size: 13 }) }),
                  t.favorite && /* @__PURE__ */ e.jsx("span", { title: "Favourite", "aria-label": "Favourite", children: "★" }),
                  /* @__PURE__ */ e.jsx(Sa, { verdict: t.junk && Q !== "junk" ? "junk" : Q, compact: !0 }),
                  /* @__PURE__ */ e.jsxs("span", { className: "spd-row-val", children: [
                    bs(t),
                    "g"
                  ] })
                ] })
              ]
            }
          ) }, t.id);
        }) }) : /* @__PURE__ */ e.jsxs("div", { className: "spd-inv-grid", children: [
          _.map(({ item: t, count: v }) => {
            const Q = s.getItemDisplayColor(t), pe = C(t), Le = s.getDisplayName(t), Ee = t.junk ? "junk" : ce(t), zs = ns(t);
            return /* @__PURE__ */ e.jsxs(
              "button",
              {
                "aria-pressed": g?.id === t.id,
                disabled: !!(M && !pe),
                "aria-label": `${Le}${v > 1 ? `, ${v} identical` : ""}${zs ? `, ${es[zs].name}` : ""}${Ee !== "none" ? `, ${qs[Ee].label}` : ""}`,
                title: `${Le} — ${ct ? "Double-tap" : "Double-click"} to ${xa(t, !1).label}`,
                style: Ve(t),
                className: `spd-item-card ${ue(t) ? "" : "spd-card-unid"} ${zs ? `spd-has-rar spd-rar-card-${zs}` : ""} ${g?.id === t.id ? "selected" : ""} ${M ? pe ? "spd-target-eligible" : "spd-target-dim" : ""} ${t.cursed && t.cursedKnown ? "spd-cursed" : ""} ${Ee === "junk" ? "spd-card-junk" : ""}`,
                onClick: () => {
                  M ? je(t) : xs(t.id);
                },
                onDoubleClick: () => {
                  M || V(t, !1);
                },
                children: [
                  /* @__PURE__ */ e.jsxs("div", { className: "spd-card-visual", style: { "--item-col": Q }, children: [
                    /* @__PURE__ */ e.jsx($e, { item: t, displayColor: Q, size: 34 }),
                    ht(t, v)
                  ] }),
                  /* @__PURE__ */ e.jsx("span", { className: "spd-card-name", children: Le }),
                  Ee !== "none" && /* @__PURE__ */ e.jsx("span", { className: `spd-card-verdict spd-verdict-${qs[Ee].tone}`, "aria-hidden": "true", title: qs[Ee].label, children: qs[Ee].glyph })
                ]
              },
              t.id
            );
          }),
          !M && x === "all" && !G && D === "none" && u === "any" && Array.from({ length: Math.max(0, de - we) }, (t, v) => /* @__PURE__ */ e.jsx("span", { className: "tw-well", "aria-hidden": "true" }, `free-${v}`))
        ] }) })
      ] }),
      !M && g && /* @__PURE__ */ e.jsxs("div", { className: "spd-mobile-sel-bar", role: "region", "aria-label": `Selected item: ${s.getDisplayName(g)}`, children: [
        /* @__PURE__ */ e.jsxs("button", { type: "button", className: "spd-mobile-sel-info", onClick: Ls, "aria-label": `Show details for ${s.getDisplayName(g)}`, children: [
          /* @__PURE__ */ e.jsx("span", { className: "spd-row-icon", children: /* @__PURE__ */ e.jsx($e, { item: g, displayColor: s.getItemDisplayColor(g), size: 24 }) }),
          /* @__PURE__ */ e.jsxs("span", { className: "spd-mobile-sel-text", children: [
            /* @__PURE__ */ e.jsx("strong", { className: "spd-rar-name", style: Ve(g), children: s.getDisplayName(g) }),
            /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              pa(g),
              " · Details ▴"
            ] })
          ] })
        ] }),
        Ge && Ge.kind !== "none" && /* @__PURE__ */ e.jsxs(
          "button",
          {
            type: "button",
            className: "spd-btn spd-btn-accent",
            disabled: Ms,
            onClick: () => V(g, Y),
            children: [
              /* @__PURE__ */ e.jsx(w, { name: Ge.iconName, size: 14 }),
              " ",
              Ge.label
            ]
          }
        )
      ] }),
      /* @__PURE__ */ e.jsx("div", { className: `spd-inv-right ${os ? "spd-sheet-open" : "spd-sheet-closed"}`, children: g ? /* @__PURE__ */ e.jsxs("div", { className: "spd-inspector", style: Ve(g), children: [
        /* @__PURE__ */ e.jsxs("button", { type: "button", className: "spd-btn spd-sheet-close", ref: xe, onClick: ws, children: [
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: "←" }),
          " Back to backpack"
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "tw-inspect-scroll", children: [
          /* @__PURE__ */ e.jsx(
            $a,
            {
              engine: s,
              item: g,
              worn: Y,
              evaluation: ss,
              price: { label: "Worth", gold: bs(g) },
              copies: We?.count,
              quickslot: Aa(g.id),
              coop: !!n,
              showUpgrade: M?.kind === "upgrade" || c.inventory.some((t) => t.templateId === "scroll_upgrade"),
              keyNote: g.category === "key" ? tt(g, s.state.currentDepth) : ""
            }
          ),
          !s.isItemIdentified(g) && /* @__PURE__ */ e.jsxs("div", { className: "spd-id-note-box", children: [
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
                value: s.getItemNote(g.templateId),
                onChange: (t) => {
                  s.setItemNote(g.templateId, t.target.value), d();
                }
              }
            ),
            /* @__PURE__ */ e.jsx("div", { className: "spd-note-chips", children: ["Healing?", "Flame?", "Upgrade?", "Avoid!"].map((t) => /* @__PURE__ */ e.jsx(
              "button",
              {
                type: "button",
                className: "spd-chip-btn",
                onClick: () => {
                  s.setItemNote(g.templateId, t), d();
                },
                children: t
              },
              t
            )) })
          ] }),
          !M && /* @__PURE__ */ e.jsxs("div", { className: "tw-more", children: [
            !Y && te && /* @__PURE__ */ e.jsxs("div", { className: "tw-more-row", children: [
              /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", disabled: !!g.locked, onClick: () => gs(g.id, "drop"), children: [
                "Swap for ",
                s.getDisplayName(te)
              ] }),
              !Is(g) && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => gs(g.id, "salvage"), children: [
                "Swap, salvage this (+",
                fs(g),
                "g)"
              ] })
            ] }),
            /* @__PURE__ */ e.jsxs("div", { className: "tw-more-row has-ask", children: [
              !Y && U === g.id && !Is(g) && /* @__PURE__ */ e.jsxs("div", { className: "tw-ask-pop", role: "group", "aria-label": "Salvage this?", "data-testid": "salvage-ask", children: [
                /* @__PURE__ */ e.jsx(Pr, { item: g, hero: c, merchant: s.getFloor().merchant?.kind, coop: !!n }),
                /* @__PURE__ */ e.jsxs("div", { className: "tw-ask-acts", children: [
                  /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => X(null), children: "Keep it" }),
                  /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-ghost-danger", onClick: () => ca([g.id]), children: [
                    "Salvage (+",
                    fs(g),
                    "g",
                    lt(g),
                    ")"
                  ] })
                ] })
              ] }),
              Y && g.templateId === "mages_staff" && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => P(g), children: [
                /* @__PURE__ */ e.jsx(w, { name: "rotateLeft", size: 14 }),
                " Unequip"
              ] }),
              !Y && (g.category === "potion" || g.category === "seed") && /* @__PURE__ */ e.jsxs(
                "button",
                {
                  className: "spd-btn",
                  onClick: () => {
                    l(g.id), a();
                  },
                  children: [
                    /* @__PURE__ */ e.jsx(w, { name: "target", size: 14 }),
                    " Throw"
                  ]
                }
              ),
              !Y && g.category === "food" && /* @__PURE__ */ e.jsxs(
                "button",
                {
                  className: "spd-btn",
                  title: `Render it into lamp oil instead of eating it (+${en(g.templateId)} oil, ${rl} turns).`,
                  onClick: () => {
                    n ? n({ type: "render_food", itemId: g.id }) : s.renderFood(g.id), d();
                  },
                  children: [
                    /* @__PURE__ */ e.jsx(w, { name: "torch", size: 14 }),
                    " Render into oil (+",
                    en(g.templateId),
                    ")"
                  ]
                }
              ),
              !Y && g.category === "wand" && !!g.maxCharges && !s.getFloor().plainSenses && !An(c, g) && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsxs(
                  "button",
                  {
                    className: "spd-btn",
                    "data-testid": "attune-wand",
                    disabled: !!ha,
                    title: "Let this wand gather charge in place of another",
                    onClick: () => Ce({ type: "attune_wand", itemId: g.id }, () => s.attuneWand(g.id)),
                    children: [
                      /* @__PURE__ */ e.jsx(w, { name: "bolt", size: 14 }),
                      " Attune"
                    ]
                  }
                ),
                ha && /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: ha })
              ] }),
              !Y && g.category === "wand" && c.equipment.weapon?.templateId === "mages_staff" && g.templateId.startsWith("wand_") && /* @__PURE__ */ e.jsxs(
                "button",
                {
                  className: "spd-btn",
                  onClick: () => {
                    n ? n({ type: "imbue_staff", itemId: g.id }) : s.imbueStaff(g.id), re(c.equipment.weapon?.id ?? null), d();
                  },
                  children: [
                    /* @__PURE__ */ e.jsx(w, { name: "spark", size: 14 }),
                    " Imbue Staff"
                  ]
                }
              ),
              !Y && Xe && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
                /* @__PURE__ */ e.jsxs(
                  "button",
                  {
                    className: "spd-btn spd-btn-accent",
                    disabled: !!ys(g),
                    title: ys(g) ?? void 0,
                    onClick: () => {
                      n ? n({ type: "sell_item", itemId: g.id }) : (s.sellItem(g.id), d());
                    },
                    children: [
                      /* @__PURE__ */ e.jsx(w, { name: "gold", size: 14 }),
                      " Sell 1 (+",
                      at(g, s.getFloor().merchant?.kind),
                      "g)"
                    ]
                  }
                ),
                ys(g) && /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: ys(g) })
              ] }),
              !Y && g.stackable && g.category !== "key" && !g.locked && /* @__PURE__ */ e.jsx(
                "button",
                {
                  className: "spd-btn",
                  title: "Leave it here and mark the spot on your map, to come back for",
                  onClick: () => {
                    Ce({ type: "drop_item", itemId: g.id, cache: !0 }, () => s.dropItem(g.id, !0)), re(null);
                  },
                  children: "Stash here"
                }
              ),
              !Y && !Is(g) && /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${U === g.id ? "active" : ""}`, "aria-expanded": U === g.id, onClick: () => X(U === g.id ? null : g.id), title: "Break it down for 40% of its sale price. Works anywhere.", children: [
                /* @__PURE__ */ e.jsx(w, { name: "salvage", size: 14 }),
                " Salvage"
              ] })
            ] }),
            ls(g) || !g.stackable ? /* @__PURE__ */ e.jsxs("div", { className: "tw-more-row", role: "group", "aria-label": "Marks", children: [
              /* @__PURE__ */ e.jsxs("button", { className: `spd-chip-btn ${g.locked ? "active" : ""}`, "aria-pressed": !!g.locked, onClick: () => Ss(g, "locked"), title: "Protected items are never sold, dropped or salvaged.", children: [
                /* @__PURE__ */ e.jsx(w, { name: "lock", size: 13 }),
                " ",
                g.locked ? "Protected" : "Protect"
              ] }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-chip-btn ${g.favorite ? "active" : ""}`, "aria-pressed": !!g.favorite, onClick: () => Ss(g, "favorite"), title: "Favourites sort first and are kept out of bulk sales.", children: "★ Favourite" }),
              !Y && /* @__PURE__ */ e.jsxs("button", { className: `spd-chip-btn ${g.junk ? "active" : ""}`, "aria-pressed": !!g.junk, disabled: !!g.locked, onClick: () => Ss(g, "junk"), title: "Junk is offered by the merchant's Sell all junk.", children: [
                /* @__PURE__ */ e.jsx(w, { name: "trash", size: 13 }),
                " Junk"
              ] })
            ] }) : null,
            (!Y && g.category !== "armor" && g.category !== "ring" && g.category !== "key" || g.templateId === "mages_staff") && /* @__PURE__ */ e.jsxs("div", { className: "spd-qs-pin-bar", children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Quick slot" }),
              /* @__PURE__ */ e.jsx("div", { className: "spd-qs-pin-btns", children: [0, 1, 2, 3].map((t) => {
                const v = c.quickslots[t] === g.id;
                return /* @__PURE__ */ e.jsx(
                  "button",
                  {
                    className: `spd-qs-pin-btn ${v ? "active" : ""}`,
                    "aria-pressed": v,
                    "aria-label": v ? `Unpin from quickslot ${t + 1}` : `Pin to quickslot ${t + 1}`,
                    title: v ? `Unpin from Quickslot ${t + 1}` : `Pin to Quickslot ${t + 1} (Key ${t + 1})`,
                    onClick: () => Cs(t, g.id),
                    children: t + 1
                  },
                  t
                );
              }) })
            ] })
          ] })
        ] }),
        !M && /* @__PURE__ */ e.jsxs("div", { className: "tw-cta spd-inspector-actions", children: [
          Ge && Ge.kind !== "none" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsxs(
              "button",
              {
                className: "spd-btn spd-btn-accent spd-btn-primary-cta",
                disabled: Ms,
                "aria-describedby": Ms ? "spd-item-action-reason" : void 0,
                onClick: () => V(g, Y),
                children: [
                  /* @__PURE__ */ e.jsx(w, { name: Ge.iconName, size: 15 }),
                  /* @__PURE__ */ e.jsx("span", { children: Ge.label })
                ]
              }
            ),
            Ms && /* @__PURE__ */ e.jsx("span", { id: "spd-item-action-reason", className: "spd-hint-line", children: "No charges left" })
          ] }),
          !Y && /* @__PURE__ */ e.jsxs(
            "button",
            {
              className: "spd-btn",
              disabled: !!g.locked,
              title: g.locked ? "Protected: take the protection off to drop it." : void 0,
              onClick: () => {
                n ? n({ type: "drop_item", itemId: g.id }) : (s.dropItem(g.id), d()), re(null);
              },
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
}, Dr = ({ engine: s, onCoopCommand: a, onClose: l, onRefresh: r }) => {
  const n = (d) => s.state.hero.inventory.filter((o) => o.templateId === d).reduce((o, c) => o + c.quantity, 0);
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
    /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: Rn.map((d) => {
      const o = {};
      d.ingredients.forEach((p) => o[p] = (o[p] ?? 0) + 1);
      const c = Object.entries(o).every(([p, m]) => n(p) >= m);
      return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }, children: [
        /* @__PURE__ */ e.jsxs("div", { children: [
          /* @__PURE__ */ e.jsx("strong", { children: d.name }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: d.description }),
          /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
            "Needs: ",
            Object.entries(o).map(([p, m]) => `${qe[p]?.name ?? p} (${n(p)}/${m})`).join(", ")
          ] })
        ] }),
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-accent",
            disabled: !c,
            onClick: () => {
              a ? a({ type: "brew_recipe", recipeId: d.id }) : (s.brewRecipe(d.id), r());
            },
            children: "Brew"
          }
        )
      ] }, d.id);
    }) })
  ] }) });
}, Er = ({ engine: s, shrine: a, onClose: l, onRefresh: r, onCoopAccept: n }) => {
  const d = Tl[a.kind], o = s.state.hero, c = Math.max(4, Math.round(o.maxHp * 0.25)), p = a.kind === "blood" ? o.hp > c : a.kind === "greed" ? o.gold >= ga(s.getFloor().depth) : !0, m = ga(s.getFloor().depth), h = ga(s.getFloor().depth, !0), x = (f) => {
    n ? n(a.id, f) : s.activateShrine(a.id, f), r(), l();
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
}, Rr = ({ offer: s, onUse: a, onPast: l, onClose: r }) => s ? /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: r, "data-testid": "station-prompt", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end", role: "alertdialog", "aria-modal": "true", "aria-labelledby": "spd-station-title", onClick: (n) => n.stopPropagation(), style: { maxWidth: 440 }, children: [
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
    /* @__PURE__ */ e.jsx("button", { className: "spd-btn", autoFocus: !0, onClick: r, children: "Leave it" }),
    /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => {
      l(), r();
    }, children: "Step past" }),
    /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", disabled: !!s.short, title: s.short, onClick: () => {
      a(), r();
    }, children: s.short ?? s.action })
  ] })
] }) }) : null, Br = ({ engine: s, challengeId: a, onClose: l, onRefresh: r }) => {
  const n = s.getChallengeBargain(a);
  if (!n) return null;
  const d = s.state.hero, { champion: o, rewardItem: c } = n, p = c ? c.category === "weapon" ? d.equipment.weapon : d.equipment.armor : void 0, m = (h) => h.category === "weapon" ? `${h.minDmg ?? 0}-${h.maxDmg ?? 0} dmg, tier ${h.tier ?? 1}, +${h.level}` : `${h.minDr ?? 0}-${h.maxDr ?? 0} armor, tier ${h.tier ?? 1}, +${h.level}`;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end", onClick: (h) => h.stopPropagation(), style: { maxWidth: 440 }, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", style: { width: "100%" }, children: [
      /* @__PURE__ */ e.jsxs("h3", { style: { margin: 0, color: n.color }, children: [
        n.icon,
        " ",
        n.name,
        " ",
        /* @__PURE__ */ e.jsx("span", { style: { fontSize: "var(--spd-fs-md)", color: "var(--bone-2)" }, children: "(optional)" })
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx(w, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("p", { style: { margin: 0, fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: n.desc }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { width: "100%", textAlign: "left", borderColor: "var(--blood-hi)" }, children: [
      /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)", marginBottom: 4 }, children: [
        /* @__PURE__ */ e.jsx("strong", { style: { color: "var(--blood-hi)" }, children: "Risk:" }),
        " ",
        n.risk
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
        n.reward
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
            s.acceptChallenge(a), r(), l();
          },
          children: [
            n.icon,
            " Break the Seal"
          ]
        }
      ),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: l, children: "Not now" })
    ] })
  ] }) });
}, _r = ({ engine: s, onCoopCommand: a, onClose: l, onRefresh: r }) => {
  const n = s.state.hero, [d, o] = N.useState(null), c = N.useRef(0), p = Z[n.heroClass], m = p.subclasses.find((h) => h.id === n.subclass);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal tw-sheet", role: "dialog", "aria-label": "Character sheet", onClick: (h) => h.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(w, { name: Ta(n.heroClass), size: 22 }),
        " ",
        m ? m.name : p.name,
        ", level ",
        n.level
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx(w, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("dl", { className: "tw-statgrid", children: [
      ["heart", "Health", `${n.hp}/${n.maxHp}`],
      ["shield", "Shield", `${n.shield}/${n.maxShield}`],
      ["strength", "Strength", n.strength],
      ["target", "Accuracy", n.attackSkill],
      ["move", "Evasion", n.defenseSkill],
      ["skull", "Kills", n.kills]
    ].map(([h, x, f]) => /* @__PURE__ */ e.jsxs("div", { children: [
      /* @__PURE__ */ e.jsx(w, { name: h, size: 18 }),
      /* @__PURE__ */ e.jsx("dt", { children: x }),
      /* @__PURE__ */ e.jsx("dd", { children: f })
    ] }, x)) }),
    /* @__PURE__ */ e.jsxs("h4", { children: [
      "Subclass ",
      /* @__PURE__ */ e.jsx("small", { children: n.subclass !== "none" ? m?.name : n.level >= 3 ? "Choose one; it is for the whole run" : "You choose at level 3" })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-two", children: p.subclasses.map((h) => /* @__PURE__ */ e.jsxs("div", { className: `spd-inspect-box ${n.subclass === h.id ? "tw-chosen" : ""}`, children: [
      /* @__PURE__ */ e.jsx("strong", { children: h.name }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: h.desc }),
      n.subclass === "none" && n.level >= 3 && /* @__PURE__ */ e.jsx(
        "button",
        {
          className: `spd-btn ${d === h.id ? "spd-btn-accent" : ""}`,
          "data-path": h.id,
          onClick: () => {
            if (d !== h.id) {
              o(h.id), c.current = performance.now();
              return;
            }
            performance.now() - c.current < et || (a ? a({ type: "choose_subclass", subclassId: h.id }) : (s.chooseSubclass(h.id), r()));
          },
          children: d === h.id ? `Yes, ${h.name} for this run` : `Choose ${h.name}`
        }
      )
    ] }, h.id)) }),
    /* @__PURE__ */ e.jsxs("h4", { children: [
      "Relics ",
      /* @__PURE__ */ e.jsxs("small", { children: [
        (n.runRelics ?? []).length,
        " of ",
        zn(n),
        " carried"
      ] })
    ] }),
    (n.runRelics ?? []).length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", style: { margin: "0 0 8px" }, children: "Each boss you defeat offers a choice of three relics. Each one helps and costs." }) : /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 6, marginBottom: 8 }, "data-testid": "hero-relics", children: (n.runRelics ?? []).map((h) => {
      const x = Bs.get(h);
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
    n.bargain && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsxs("h4", { children: [
        "Bargain ",
        /* @__PURE__ */ e.jsx("small", { children: n.bargain.deep ? "for good" : "until the Lender comes back" })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-path-card", style: { marginBottom: 8 }, "data-testid": "hero-bargain", children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          js[n.bargain.id].icon,
          " ",
          js[n.bargain.id].name
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-up", children: "▲" }),
          " ",
          n.bargain.deep ? js[n.bargain.id].deepUp : js[n.bargain.id].up
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
          /* @__PURE__ */ e.jsx("b", { className: "spd-cmp-down", children: "▼" }),
          " ",
          n.bargain.deep ? js[n.bargain.id].deepDown : js[n.bargain.id].down
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("h4", { children: [
      "Talent paths ",
      /* @__PURE__ */ e.jsx("small", { children: n.talentPoints > 0 ? `${n.talentPoints} point${n.talentPoints === 1 ? "" : "s"} to spend` : "A point comes with each level" })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", style: { margin: "0 0 8px" }, children: "Each path opens tier by tier: one rank in a tier unlocks the next. You can finish only one path: its last tier closes the last tier of the others. Keystones come at levels 6 and 12: pick one of two." }),
    (() => {
      const h = (b) => {
        a ? a({ type: "spend_talent", talentId: b }) : (s.spendTalentPoint(b), r());
      }, x = (b, u, T, F, B) => {
        const O = n.talents[b] ?? 0, y = Mn(b), $ = Yl(n, b), A = O > 0;
        return /* @__PURE__ */ e.jsxs(
          "div",
          {
            className: `spd-path-node${A ? " is-owned" : ""}${!$ && !A ? " is-locked" : ""}`,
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
                !$ && !A && B && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line spd-path-lock", children: [
                  /* @__PURE__ */ e.jsx(w, { name: "lock", size: 12 }),
                  " ",
                  B
                ] })
              ] }),
              O < y && $ && n.talentPoints > 0 && /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", "aria-label": `Learn ${u}`, onClick: () => h(b), children: "Learn" })
            ]
          },
          b
        );
      }, f = Dl[n.heroClass] ?? [], D = El(n);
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
            x(b.tiers[2].id, b.tiers[2].name, b.tiers[2].desc, "III", D && D.id !== b.id ? `Closed: you finished ${D.name}` : `Needs ${b.tiers[1].name}`)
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
          Rl.filter((u) => u.level === b).map(
            (u) => x(u.id, u.name, u.desc, "★", n.level < b ? `Reach level ${b}` : "You chose the other keystone")
          )
        ] }, b))
      ] });
    })()
  ] }) });
}, Fr = ({ engine: s, onCoopCommand: a, onClose: l, onRefresh: r }) => {
  const n = s.getFloor().questNpc;
  if (!n) return null;
  const d = ol[n.npcName], o = s.state.hero, c = {
    torchFuel: o.torchFuel ?? 450,
    hpRatio: o.hp / Math.max(1, o.maxHp),
    bossDown: Object.values(s.state.floors).some((h) => h && h.bossDefeated && h.region === s.getFloor().region)
  }, p = dl(), m = d?.knows.find((h) => p.has(h.entry));
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (h) => h.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(w, { name: "chat", size: 20 }),
        " ",
        n.npcName
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: l, children: [
        /* @__PURE__ */ e.jsx(w, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    d && /* @__PURE__ */ e.jsxs("div", { className: "spd-npc-voice", "data-testid": "npc-voice", children: [
      /* @__PURE__ */ e.jsx(Oi, { id: d.sigil, size: 20 }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-npc-epithet", children: d.epithet }),
      /* @__PURE__ */ e.jsxs("p", { className: "spd-npc-remark", children: [
        '"',
        cl(d, c),
        '"'
      ] }),
      m && /* @__PURE__ */ e.jsxs("p", { className: "spd-npc-knows", children: [
        '"',
        m.line,
        '"'
      ] }),
      n.rewardClaimed && /* @__PURE__ */ e.jsx("p", { className: "spd-npc-secret", children: d.secret })
    ] }),
    n.accepted ? n.completed ? /* @__PURE__ */ e.jsxs("div", { children: [
      /* @__PURE__ */ e.jsx("p", { style: { fontSize: "var(--spd-fs-lg)", color: "var(--venom-hi)" }, children: an(n) === "flawless" && !n.flawlessBroken ? '"Not a scratch on you! Both treasures are yours:"' : '"Thank you! Please choose one of my treasures:"' }),
      /* @__PURE__ */ e.jsxs("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }, children: [
        /* @__PURE__ */ e.jsxs(
          "button",
          {
            className: "spd-item-tile",
            onClick: () => {
              a ? a({ type: "quest_npc", rewardChoice: "weapon" }) : (s.interactQuestNpc("weapon"), r()), l();
            },
            children: [
              /* @__PURE__ */ e.jsxs("strong", { children: [
                /* @__PURE__ */ e.jsx(w, { name: "sword", size: 14 }),
                " ",
                s.getDisplayName(n.rewardWeapon)
              ] }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: n.rewardWeapon.description })
            ]
          }
        ),
        /* @__PURE__ */ e.jsxs(
          "button",
          {
            className: "spd-item-tile",
            onClick: () => {
              a ? a({ type: "quest_npc", rewardChoice: "armor" }) : (s.interactQuestNpc("armor"), r()), l();
            },
            children: [
              /* @__PURE__ */ e.jsxs("strong", { children: [
                /* @__PURE__ */ e.jsx(w, { name: "shield", size: 14 }),
                " ",
                s.getDisplayName(n.rewardArmor)
              ] }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: n.rewardArmor.description })
            ]
          }
        )
      ] })
    ] }) : /* @__PURE__ */ e.jsxs("div", { style: { fontSize: "var(--spd-fs-lg)", color: "#cbd5e1" }, children: [
      /* @__PURE__ */ e.jsxs("p", { children: [
        '"Not yet? ',
        sn(n),
        '"'
      ] }),
      an(n) === "flawless" && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: n.flawlessBroken ? "The flawless prize is lost: slaying it still earns one reward." : "Untouched so far: both prizes are still on offer." })
    ] }) : /* @__PURE__ */ e.jsxs("div", { children: [
      /* @__PURE__ */ e.jsxs("p", { style: { fontSize: "var(--spd-fs-lg)", color: "#e2e8f0" }, children: [
        '"',
        n.prompt || "A foul creature stalks this floor... please slay it and I will reward you.",
        '"'
      ] }),
      /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", style: { fontSize: "var(--spd-fs-lg)" }, children: [
        "Goal: ",
        sn(n)
      ] }),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: "spd-btn spd-btn-accent",
          onClick: () => {
            a ? a({ type: "quest_npc" }) : (s.interactQuestNpc(), r());
          },
          children: "Accept Quest"
        }
      )
    ] })
  ] }) });
}, Ar = ({ picked: s }) => {
  const [a, l] = N.useState(() => Wn()), [r, n] = N.useState(!1), d = (p) => {
    Vl(p), l(p);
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
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "aria-expanded": r, onClick: () => n((p) => !p), "data-testid": "hearth-toggle", children: r ? "Close" : "Unlocks and trophies" })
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
        Wl.get(`kit_${s}`)?.desc.replace(/^Start with /, "")
      ] })
    ] }),
    r && /* @__PURE__ */ e.jsx("ul", { className: "tw-unlocks", children: ql.map((p) => {
      const m = a.unlocked.includes(p.id), h = p.cost - a.embers;
      return /* @__PURE__ */ e.jsxs("li", { className: m ? "owned" : "", children: [
        /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsx("strong", { children: p.name }),
          /* @__PURE__ */ e.jsx("small", { children: p.desc })
        ] }),
        m ? /* @__PURE__ */ e.jsxs("em", { children: [
          /* @__PURE__ */ e.jsx(w, { name: "check", size: 14 }),
          " Unlocked"
        ] }) : /* @__PURE__ */ e.jsx("button", { className: "spd-btn", "data-unlock": p.id, disabled: !Gl(a, p.id), onClick: () => d(Ul(a, p.id)), children: h > 0 ? `${h} embers short` : `Unlock, ${p.cost}` })
      ] }, p.id);
    }) }),
    r && /* @__PURE__ */ e.jsx(ar, { save: a })
  ] });
};
function lt(s) {
  const { scrap: a, arcaneDust: l } = Hn(s);
  return `${a ? `, ${a} scrap` : ""}${l ? `, ${l} dust` : ""}`;
}
const Pr = ({ item: s, hero: a, merchant: l, coop: r }) => {
  const n = r ? { scrap: 0, arcaneDust: 0 } : Hn(s), d = (a.salvageMaterials?.scrap ?? 0) + n.scrap, o = (a.salvageMaterials?.arcaneDust ?? 0) + n.arcaneDust;
  return /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", "data-testid": "salvage-compare", children: [
    "Salvage: ",
    fs(s),
    "g",
    r ? "" : lt(s),
    ". ",
    ys(s) ? "No merchant will take it." : `Sold to a merchant: ${Rs(s, l) * Math.max(1, s.quantity)}g.`,
    n.scrap > 0 && ` Scrap would stand at ${d}/${_s} toward +1 on a weapon or armor${d >= _s ? ": enough" : ""}.`,
    n.arcaneDust > 0 && ` Dust at ${o}/${Fs} toward new affixes${o >= Fs ? ": enough" : ""}.`
  ] });
}, Or = ({
  current: s,
  challenges: a = [],
  difficulty: l = "normal",
  ascensionLevel: r = 0,
  maxDepth: n = 25,
  achievements: d = [],
  origin: o,
  aids: c = [],
  cloak: p,
  onSelect: m,
  onStartDaily: h,
  onStartWeekly: x,
  onStartCode: f,
  classOnly: D = !1,
  onClose: b
}) => {
  const [u, T] = N.useState(s), [F, B] = N.useState(a), [O, y] = N.useState(l), [$, A] = N.useState(r), [R, J] = N.useState(hl(n)), ne = pl(), [q, K] = N.useState(!1), [L, H] = N.useState(!1), [j, W] = N.useState(!1), [le, U] = N.useState(c), [X, me] = N.useState({}), ee = X.practice !== void 0 || !!X.scenario, M = Pn().deepestReached, Re = ml(X.practice), [re, Ie] = N.useState(""), [be, Te] = N.useState(""), fe = be.trim() ? Zn(be) : null, oe = fe?.ok ? fe.setup : null, Ae = ul(xl(/* @__PURE__ */ new Date())), ke = gl(), De = Ba(), Me = On(), Pe = Ln(Me), Ne = N.useMemo(() => jl(), []), Oe = bl(Ne), Xe = fl(Ne), [ue, de] = N.useState(o && Xe.includes(o) ? o : void 0), we = !!Ts(re), ve = we || ee || L || F.includes("iron_expedition") ? void 0 : ue, Ce = (S) => {
    B((G) => G.includes(S) ? G.filter((i) => i !== S) : [...G, S]);
  }, ie = Math.round(
    F.reduce((S, G) => S + (Es.find((i) => i.id === G)?.scoreBonus ?? 0), 0) * 100
  ), ce = nn[Math.max(0, Math.min(5, $))], Be = Z[u], is = ne.includes(u), Ue = q && is, ze = () => {
    if (oe && f) {
      f(oe, u), b();
      return;
    }
    ee ? m(X.scenario ? as.heroClass : u, [], O, 0, 25, !1, !1, Ts(re) || void 0, X) : m(u, F, O, $, L ? 25 : R, Ue, L, Ts(re) || void 0, { ...j ? { mysteryConsumables: !0 } : {}, origin: ve, ...le.length ? { aids: le } : {} }), b();
  }, He = oe ? `${Ia({ ...oe, heroClass: void 0 })} · seed ${oe.seed}` : ee ? Re ? `Practice · ${Ca(Re)}` : as.title : [
    L ? "Boss Rush" : R === 5 ? "Quick run" : R === 10 ? "Short run" : R === 15 ? "Medium run" : "Full descent",
    `${O === "hard" ? "Hard" : "Normal"}${$ > 0 ? ` A${$}` : ""}`,
    Ue ? "Heroic" : "",
    ve ? ps.get(ve).name : "",
    j ? "Unlabelled" : "",
    ...Qs.filter((S) => le.includes(S.id)).map((S) => S.name),
    ie > 0 ? `+${ie}% score` : "",
    Ts(re) ? `seed ${Ts(re)}` : ""
  ].filter(Boolean).join(" · ");
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: b, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-hero-select", role: "dialog", "aria-label": "Choose your hero", onClick: (S) => S.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsx("h3", { children: D ? "Switch hero" : "New run" }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: b, children: [
        /* @__PURE__ */ e.jsx(w, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-body", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-hs-step", children: "Hero" }),
      /* @__PURE__ */ e.jsx("div", { className: "spd-hs-classes", role: "radiogroup", "aria-label": "Hero class", children: Object.keys(Z).map((S) => {
        const G = Z[S], i = ne.includes(S), k = ne.includes(`${S}:heroic`);
        return /* @__PURE__ */ e.jsxs(
          "button",
          {
            role: "radio",
            "aria-checked": S === u,
            "data-testid": `class-${S}`,
            className: `spd-item-tile ${S === u ? "selected" : ""}`,
            onClick: () => T(S),
            onDoubleClick: () => D ? null : ze(),
            children: [
              /* @__PURE__ */ e.jsx(w, { name: Ta(S), size: 28 }),
              /* @__PURE__ */ e.jsxs("strong", { children: [
                q && i ? `Heroic ${G.name}` : G.name,
                i && /* @__PURE__ */ e.jsx("small", { children: k ? "Won, and as Heroic" : "Won" })
              ] }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: q && !i ? "Win a run with this hero to open Heroic" : G.tagline })
            ]
          },
          S
        );
      }) }),
      !D && Oe && /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-origin", "data-testid": "origins", children: [
        /* @__PURE__ */ e.jsxs("summary", { children: [
          "Origin",
          ve ? ` · ${ps.get(ve).name}` : " · As you are"
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-challenges", role: "radiogroup", "aria-label": "Origin", children: [
          /* @__PURE__ */ e.jsxs("label", { className: "tw-option", children: [
            /* @__PURE__ */ e.jsx("input", { type: "radio", name: "origin", checked: !ve, onChange: () => de(void 0) }),
            /* @__PURE__ */ e.jsxs("span", { children: [
              /* @__PURE__ */ e.jsx("b", { children: "As you are" }),
              /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Your class's own kit, and nothing owed." })
            ] })
          ] }),
          yl.map((S) => {
            const G = Xe.includes(S.id);
            return /* @__PURE__ */ e.jsxs("label", { className: `tw-option ${G ? "" : "is-off"}`, children: [
              /* @__PURE__ */ e.jsx("input", { type: "radio", name: "origin", checked: ve === S.id, disabled: !G || we || ee || L || F.includes("iron_expedition"), onChange: () => de(S.id) }),
              /* @__PURE__ */ e.jsxs("span", { children: [
                /* @__PURE__ */ e.jsx("b", { children: G ? `${S.icon} ${S.name}` : "Not yet known" }),
                /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: G ? `${S.gives} ${S.takes}` : S.hint })
              ] })
            ] }, S.id);
          })
        ] }),
        (we || F.includes("iron_expedition")) && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: we ? "A chosen seed starts everyone the same way." : "The Iron Expedition leaves origins behind." })
      ] }),
      !D && /* @__PURE__ */ e.jsx(Ar, { picked: u }),
      !D && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("div", { className: "spd-hs-step", children: "The descent" }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-run", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", children: [
            /* @__PURE__ */ e.jsx("strong", { children: "Length" }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-seg", children: [
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${!L && !ee && R === 5 ? "spd-btn-accent" : ""}`, "aria-pressed": !L && !ee && R === 5, onClick: () => {
                me({}), H(!1), J(5);
              }, children: "Quick · 5 floors" }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${!L && !ee && R === 10 ? "spd-btn-accent" : ""}`, "aria-pressed": !L && !ee && R === 10, onClick: () => {
                me({}), H(!1), J(10);
              }, children: "Short · 10 floors" }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${!L && !ee && R === 15 ? "spd-btn-accent" : ""}`, "aria-pressed": !L && !ee && R === 15, onClick: () => {
                me({}), H(!1), J(15);
              }, children: "Medium · 15 floors" }),
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${!L && !ee && R === 25 ? "spd-btn-accent" : ""}`, "aria-pressed": !L && !ee && R === 25, onClick: () => {
                me({}), H(!1), J(25);
              }, children: De ? "Full · 25 floors" : "Full descent" }),
              /* @__PURE__ */ e.jsxs("button", { className: `spd-btn ${L ? "spd-btn-accent" : ""}`, "aria-pressed": L, onClick: () => {
                me({}), H(!0);
              }, children: [
                /* @__PURE__ */ e.jsx(w, { name: "sword", size: 14 }),
                " Boss Rush"
              ] })
            ] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: L ? De ? "The five bosses back to back, picking 1 of 3 items before each (~10–15 min)." : "Consecutive guardians, picking 1 of 3 items before each (~10–15 min)." : R === 5 ? "One region and one boss, ~10–15 min, +50% XP; the Crown waits on Floor 5." : R === 10 ? "3 bosses, ~20–30 min, +35% XP; the Crown waits on Floor 10." : R === 15 ? "3 regions, a boss every 5th floor, ~35–45 min, +15% XP; the Crown waits on Floor 15." : De ? "5 regions, a boss every 5th floor, ~55–75 min." : "Descend into the unknown depths until the expedition reaches its end (~55–75 min)." }),
            Oe && /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-trials", open: ee || void 0, children: [
              /* @__PURE__ */ e.jsx("summary", { children: "Practice and scenarios" }),
              /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-seg", role: "group", "aria-label": "Boss practice", children: [
                vl.map((S) => {
                  const G = kl(M, S.stage), i = X.practice === S.stage;
                  return /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-sm ${i ? "spd-btn-accent" : ""}`, "aria-pressed": i, disabled: !G, title: G ? void 0 : "Reach this guardian in a run to practise it", onClick: () => {
                    H(!1), me(i ? {} : { practice: S.stage });
                  }, children: G ? Ca(S) : "Not yet met" }, S.stage);
                }),
                /* @__PURE__ */ e.jsxs("button", { className: `spd-btn spd-btn-sm ${X.scenario ? "spd-btn-accent" : ""}`, "aria-pressed": !!X.scenario, onClick: () => {
                  H(!1), me(X.scenario ? {} : { scenario: "one_ember" });
                }, children: [
                  as.icon,
                  " ",
                  as.title
                ] })
              ] }),
              /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
                X.scenario ? `${as.goal} Sword and leather armor.` : Re ? "A fixed kit and level for this fight." : "Fight a guardian you have met, or play a one-idea challenge.",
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
            /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: Nl[O] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hs-seg", children: nn.map((S) => {
              const G = S.level > ke;
              return /* @__PURE__ */ e.jsxs(
                "button",
                {
                  disabled: G,
                  className: `spd-btn spd-btn-sm ${$ === S.level ? "spd-btn-accent" : ""}`,
                  onClick: () => A(S.level),
                  title: G ? `Win Ascension ${S.level - 1} to unlock` : S.rule,
                  children: [
                    G && /* @__PURE__ */ e.jsx(w, { name: "lock", size: 12 }),
                    S.level === 0 ? "Plain" : `A${S.level}`
                  ]
                },
                S.level
              );
            }) }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
              /* @__PURE__ */ e.jsx("strong", { children: ce.name }),
              ": ",
              ce.rule,
              " (score ×",
              ce.scoreMult.toFixed(2),
              ")"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-more", "data-testid": "run-aids", open: le.length > 0 || void 0, children: [
          /* @__PURE__ */ e.jsxs("summary", { children: [
            "Aids ",
            /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: le.length ? Qs.filter((S) => le.includes(S.id)).map((S) => S.name).join(", ") : "Make the dungeon gentler" })
          ] }),
          Qs.map((S) => /* @__PURE__ */ e.jsxs("label", { className: "tw-option", children: [
            /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: le.includes(S.id), onChange: (G) => U((i) => G.target.checked ? [...i, S.id] : i.filter((k) => k !== S.id)) }),
            /* @__PURE__ */ e.jsxs("span", { children: [
              /* @__PURE__ */ e.jsx("b", { children: S.name }),
              /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: S.desc })
            ] })
          ] }, S.id)),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Fixed for the whole run. It counts like any other, but opens no Ascension level." })
        ] }),
        Oe && /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-more", children: [
          /* @__PURE__ */ e.jsxs("summary", { children: [
            "Extras ",
            /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
              "Heroic, seed, challenges",
              ie > 0 ? ` · +${ie}% score` : ""
            ] })
          ] }),
          /* @__PURE__ */ e.jsxs("label", { className: "tw-option", children: [
            /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: q, disabled: ne.length === 0, onChange: (S) => K(S.target.checked) }),
            /* @__PURE__ */ e.jsxs("span", { children: [
              /* @__PURE__ */ e.jsx("b", { children: "Heroic" }),
              " 3/4 max HP and no starting potions, for ×1.5 score.",
              " ",
              ne.length === 0 ? "Win a run to open it, hero by hero." : "Only heroes you have won with can go Heroic."
            ] })
          ] }),
          /* @__PURE__ */ e.jsxs("label", { className: "tw-option", children: [
            /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: j, onChange: (S) => W(S.target.checked) }),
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
                value: re,
                onChange: (S) => Ie(S.target.value),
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
              /* @__PURE__ */ e.jsx("span", { style: { fontSize: "var(--spd-fs-sm)", color: "var(--gold-hi)", fontWeight: 700 }, children: ie > 0 ? `+${ie}% score · +${Math.round(F.length * wl * 100)}% embers` : "Standard Run" })
            ] }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hs-challenges", children: Es.map((S) => {
              if (!Cl(S.id, Ne))
                return /* @__PURE__ */ e.jsxs("div", { className: "tw-option is-off", children: [
                  /* @__PURE__ */ e.jsx(w, { name: "lock", size: 16 }),
                  /* @__PURE__ */ e.jsxs("span", { children: [
                    /* @__PURE__ */ e.jsx("b", { children: "An omen not yet read" }),
                    /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: Sl[S.id].hint })
                  ] })
                ] }, S.id);
              const G = F.includes(S.id) ? null : $l(F, S.id);
              return /* @__PURE__ */ e.jsxs("label", { title: G?.why, className: `tw-option ${G ? "is-off" : ""}`, children: [
                /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: F.includes(S.id), disabled: !!G, onChange: () => Ce(S.id) }),
                /* @__PURE__ */ e.jsxs("span", { children: [
                  /* @__PURE__ */ e.jsxs("b", { children: [
                    S.icon,
                    " ",
                    S.name
                  ] }),
                  /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: G ? `Can't combine with ${Es.find((i) => i.id === G.other)?.name}: ${G.why}` : S.desc })
                ] })
              ] }, S.id);
            }) })
          ] }),
          p && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 10 }, children: [
            /* @__PURE__ */ e.jsx("strong", { children: "Cloak" }),
            " ",
            /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Looks only." }),
            /* @__PURE__ */ e.jsxs("div", { className: "spd-cloaks", role: "group", "aria-label": "Cloak colour", style: { marginTop: 6 }, children: [
              /* @__PURE__ */ e.jsx("button", { className: `spd-btn spd-btn-sm ${tn(p.id, d) ? "" : "spd-btn-accent"}`, "aria-pressed": !tn(p.id, d), onClick: () => p.onPick("default"), children: "Plain" }),
              Il.filter((S) => d.includes(S.requiresAchievement)).map((S) => /* @__PURE__ */ e.jsxs("button", { className: `spd-btn spd-btn-sm ${p.id === S.id ? "spd-btn-accent" : ""}`, "aria-pressed": p.id === S.id, onClick: () => p.onPick(S.id), children: [
                /* @__PURE__ */ e.jsx("span", { className: "spd-cloak-dot", style: { background: S.tintHex } }),
                S.name
              ] }, S.id))
            ] })
          ] })
        ] })
      ] }),
      !D && f && /* @__PURE__ */ e.jsxs("details", { className: "spd-hs-more", "data-testid": "run-code", children: [
        /* @__PURE__ */ e.jsxs("summary", { children: [
          "Run code ",
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: "Play a run somebody shared" })
        ] }),
        /* @__PURE__ */ e.jsx(
          "input",
          {
            type: "text",
            value: be,
            onChange: (S) => Te(S.target.value),
            placeholder: "TW2|…",
            autoComplete: "off",
            spellCheck: !1,
            "aria-label": "Run code",
            style: { width: "100%", marginTop: 6 }
          }
        ),
        fe && !fe.ok && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line spd-warn", role: "alert", children: fe.why }),
        oe && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", role: "status", style: { marginTop: 6 }, children: [
          /* @__PURE__ */ e.jsxs("strong", { children: [
            "Seed ",
            oe.seed
          ] }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: Ia(oe) }),
          fe?.ok && fe.notes.map((S) => /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: S }, S)),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Start run plays exactly this, whatever is chosen above. It fills the journal and the archive but earns no embers or Ascension." })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-footer", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-summary", children: [
        /* @__PURE__ */ e.jsxs("b", { children: [
          /* @__PURE__ */ e.jsx(w, { name: Ta(oe?.heroClass ?? (X.scenario ? as.heroClass : u)), size: 16 }),
          " ",
          oe?.heroClass ? Z[oe.heroClass].name : X.scenario ? Z[as.heroClass].name : Ue && !ee ? `Heroic ${Be.name}` : Be.name
        ] }),
        !D && /* @__PURE__ */ e.jsxs("span", { className: "spd-hint-line", children: [
          " ",
          He
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hs-actions", children: [
        !D && h && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            title: `Daily Dungeon ${Me}: shared seed for everyone today. ${Pe.length > 0 ? `Best: Floor ${Pe[0].depth} in ${Pe[0].turns} turns` : "No attempts yet today."}`,
            onClick: () => {
              h(u), b();
            },
            children: "Daily"
          }
        ),
        !D && x && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            title: `Weekly Expedition: one shared seed all week, normal difficulty, no Hearth unlocks; verified board. This week: ${Ae.name}. ${Ae.line}`,
            onClick: () => {
              x(u), b();
            },
            children: Ae.omens.length ? `Weekly ${Ae.icon}` : "Weekly"
          }
        ),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", "data-testid": "start-run", onClick: ze, children: D ? `Switch to ${Be.name}` : "Start run" })
      ] })
    ] })
  ] }) });
}, Lr = ({ engine: s, history: a, achievements: l, onClose: r, onReplaySeed: n, openInscriptions: d = !1, openTab: o }) => {
  const [c, p] = N.useState(o ?? "bestiary"), [m] = N.useState(Ea), [h, x] = N.useState(d), [f, D] = N.useState(""), b = Bl(), u = _l(), T = s.getFloor(), F = T.inscription?.read ? T.inscription.entry : void 0, B = ja.filter((j) => u.includes(j.id)).sort((j, W) => +(W.id === F) - +(j.id === F)), O = (/* @__PURE__ */ new Set([...b.enemies, ...s.state.discoveredEnemies])).size, y = Object.keys(hs).length, $ = Fl(), A = Al(), R = On(), J = Ln(R), ne = Ba(), q = Pn(), K = u.filter((j) => Pl.some((W) => W.id === j)).length + A.length, L = [.../* @__PURE__ */ new Set([...b.items, ...b.legendaries, ...s.state.identifiedTemplates, ...Ol(s.state).items])], H = [
    { id: "bestiary", label: "Codex", count: `${O + B.length}/${y + ja.length}` },
    { id: "items", label: "Items", count: `${L.filter((j) => qe[j]).length}/${Object.keys(qe).length}` },
    { id: "relics", label: "Relics", count: `${b.legendaries.length}/${Us.length}` },
    { id: "lore", label: "World", count: `${K}`, icon: /* @__PURE__ */ e.jsx(w, { name: "journal", size: 14 }) },
    { id: "fieldcraft", label: "Fieldcraft" },
    { id: "endings", label: "Endings", count: Object.keys(m.endings).length || void 0 },
    { id: "daily", label: "Daily", count: J.length },
    { id: "identified", label: "Identified", count: s.state.identifiedTemplates.length },
    { id: "achievements", label: "Badges", count: `${l.length}/${ln.filter((j) => !j.hidden || l.includes(j.id)).length}`, icon: /* @__PURE__ */ e.jsx(w, { name: "crown", size: 14 }) },
    { id: "history", label: "Runs", count: a.length },
    { id: "stats", label: "Stats" }
  ];
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: r, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (j) => j.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        /* @__PURE__ */ e.jsx(w, { name: "journal", size: 20 }),
        " Dungeon Journal"
      ] }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: r, children: [
        /* @__PURE__ */ e.jsx(w, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "tw-tabs spd-journal-tabs", role: "group", "aria-label": "Journal section", children: H.map(({ id: j, label: W, count: le, icon: U }) => /* @__PURE__ */ e.jsxs("button", { className: `tw-tab ${c === j ? "active" : ""}`, "aria-pressed": c === j, onClick: () => p(j), children: [
      U && /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: U }),
      W,
      le !== void 0 && /* @__PURE__ */ e.jsx("span", { className: "tw-tab-n", children: le })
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
        ja.length
      ] })
    ] }),
    c === "bestiary" && h && /* @__PURE__ */ e.jsxs("div", { className: "spd-world-list", "data-testid": "codex-inscriptions", children: [
      !B.length && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Look for a relief or plaque on a dungeon wall. Stand before it and read it to keep a copy here." }),
      B.map((j) => /* @__PURE__ */ e.jsx(Li, { entry: j, floor: T }, j.id))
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
          onChange: (j) => D(j.target.value)
        }
      ),
      O < y && !f && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "There are more down there. Meet one and it is written in here." }),
      nt(f, { discovered: b.enemies, thisRun: s.state.discoveredEnemies, knowledge: (j, W) => qn(j, W, m, s.state.chronicle) }).filter((j) => j.discovered).map((j) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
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
    c === "items" && /* @__PURE__ */ e.jsx(vr, { found: L }),
    c === "relics" && /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, "data-testid": "codex-relics", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Every legendary you have carried, every hidden chamber you have read in a wall, and how the guardians have fared against you." }),
      /* @__PURE__ */ e.jsx("strong", { children: "Legendary artifacts" }),
      b.legendaries.length < Us.length && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        Us.length - b.legendaries.length,
        " still undiscovered. Carry one once to record it here."
      ] }),
      Us.filter((j) => b.legendaries.includes(j.id)).map((j) => {
        const W = "boss" in j.source ? `Trophy of ${hs[j.source.boss]?.name ?? j.source.boss}` : `Hidden reliquary, ${ks[j.source.chamber]?.name ?? j.source.chamber}`;
        return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, borderColor: j.color }, children: [
          /* @__PURE__ */ e.jsx("strong", { children: j.name }),
          " ",
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: W }),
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
      /* @__PURE__ */ e.jsx(Ji, { found: [...b.items, ...s.state.identifiedTemplates], heroClass: s.state.hero.heroClass }),
      /* @__PURE__ */ e.jsx("strong", { children: "Hidden chambers" }),
      b.chambers.length < Object.keys(Gs).length && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "Look for a wall that breathes: water, moss or ash where none should be." }),
      Object.keys(Gs).filter((j) => b.chambers.includes(j)).map((j) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
        /* @__PURE__ */ e.jsx("strong", { children: Gs[j].name }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: Gs[j].enter })
      ] }, j)),
      /* @__PURE__ */ e.jsx("strong", { children: "Guardian records" }),
      !rn.some((j) => b.bosses[j] || b.enemies.includes(j)) && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "No guardian met yet." }),
      rn.filter((j) => b.bosses[j] || b.enemies.includes(j)).map((j) => {
        const W = b.bosses[j];
        return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, children: [
          /* @__PURE__ */ e.jsx("strong", { children: hs[j]?.name ?? j }),
          " ",
          /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: W ? `Felled ${W.slain}× · ended ${W.fell} run${W.fell === 1 ? "" : "s"}` : "Met, never felled" })
        ] }, j);
      })
    ] }),
    c === "stats" && /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0 }, "data-testid": "expedition-journal-summary", children: [
        /* @__PURE__ */ e.jsx("strong", { children: "Expedition Journal" }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: q.completedExpedition && q.discoveredMaxDepth != null ? `Expedition completed — charted depth: Floor ${q.discoveredMaxDepth}.` : `Deepest reached: Floor ${q.deepestReached}. The dungeon's true bottom remains uncharted.` })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-grid", children: [
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
          /* @__PURE__ */ e.jsx("span", { children: "Runs" }),
          /* @__PURE__ */ e.jsx("strong", { children: $.runs })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
          /* @__PURE__ */ e.jsx("span", { children: "Wins" }),
          /* @__PURE__ */ e.jsx("strong", { children: $.wins })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
          /* @__PURE__ */ e.jsx("span", { children: "Win rate" }),
          /* @__PURE__ */ e.jsxs("strong", { children: [
            $.runs ? Math.round($.wins / $.runs * 100) : 0,
            "%"
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
          /* @__PURE__ */ e.jsx("span", { children: "Monsters slain" }),
          /* @__PURE__ */ e.jsx("strong", { children: $.kills.toLocaleString() })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-stat", children: [
          /* @__PURE__ */ e.jsx("span", { children: "Turns played" }),
          /* @__PURE__ */ e.jsx("strong", { children: $.turns.toLocaleString() })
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
          /* @__PURE__ */ e.jsx("tbody", { children: Object.keys(Z).map((j) => /* @__PURE__ */ e.jsxs("tr", { children: [
            /* @__PURE__ */ e.jsxs("td", { children: [
              Z[j].icon,
              " ",
              Z[j].name
            ] }),
            /* @__PURE__ */ e.jsx("td", { children: $.bestDepthByClass[j] ?? "—" }),
            /* @__PURE__ */ e.jsx("td", { children: $.winsByClass[j] ?? 0 })
          ] }, j)) })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", children: [
        /* @__PURE__ */ e.jsx("h3", { children: "Deaths by cause" }),
        Object.keys($.deathsByCause).length === 0 ? /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: "No deaths recorded yet. Long may it last." }) : /* @__PURE__ */ e.jsx("ul", { className: "spd-dmg-list", children: Object.entries($.deathsByCause).sort((j, W) => W[1] - j[1]).slice(0, 10).map(([j, W]) => {
          const le = Math.max(...Object.values($.deathsByCause));
          return /* @__PURE__ */ e.jsxs("li", { children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-name", children: j }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-bar", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx("span", { style: { width: `${Math.round(W / le * 100)}%` } }) }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-val", children: W })
          ] }, j);
        }) })
      ] })
    ] }),
    c === "lore" && /* @__PURE__ */ e.jsx(Mi, { collectedLore: A, visitedRegions: s.state.visitedRegions }),
    c === "daily" && /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Daily Dungeon Scoreboard for ",
        /* @__PURE__ */ e.jsx("b", { children: R }),
        " (ranked by deepest floor, then fewest turns):"
      ] }),
      J.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "No Daily Dungeon runs completed today. Launch a Daily Run from Switch Class!" }) : J.map((j, W) => /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
        /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsxs("b", { children: [
            "#",
            W + 1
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
      ] }, `${j.dateKey}-${W}`))
    ] }),
    c === "identified" && /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", children: s.state.identifiedTemplates.map((j) => /* @__PURE__ */ e.jsxs("div", { className: "spd-item-tile", children: [
      /* @__PURE__ */ e.jsx("strong", { children: qe[j]?.name ?? j }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: qe[j]?.description })
    ] }, j)) }),
    c === "achievements" && /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", children: ln.filter((j) => !j.hidden || l.includes(j.id)).map((j) => {
      const W = l.includes(j.id), le = !!j.spoiler && !W && !ne;
      return /* @__PURE__ */ e.jsxs(
        "div",
        {
          className: "spd-item-tile",
          style: { opacity: W ? 1 : 0.45, borderColor: W ? "var(--gold-hi)" : void 0 },
          children: [
            /* @__PURE__ */ e.jsx("strong", { children: le ? "Undiscovered deed" : `${j.icon} ${j.name}` }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: le ? "Continue descending to uncover this deed." : j.desc })
          ]
        },
        j.id
      );
    }) }),
    c === "endings" && /* @__PURE__ */ e.jsx(fr, { profile: m }),
    c === "fieldcraft" && /* @__PURE__ */ e.jsx(yr, { profile: m, now: s.state.chronicle }),
    c === "history" && /* @__PURE__ */ e.jsx(rr, { engine: s, history: a, onReplaySeed: n })
  ] }) });
}, Mr = ({ bindings: s, onClose: a }) => {
  const l = Ll(s);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: a, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal", onClick: (r) => r.stopPropagation(), style: { maxWidth: 460 }, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsx("h3", { children: "⌨️ Keyboard & Camera Shortcuts" }),
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: a, children: [
        /* @__PURE__ */ e.jsx(w, { name: "close", size: 14 }),
        " Close"
      ] })
    ] }),
    /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: l.map(([r, n]) => /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, fontSize: "var(--spd-fs-lg)", padding: "4px 6px", background: "rgba(28, 25, 23, 0.7)", borderRadius: 5 }, children: [
      /* @__PURE__ */ e.jsx("kbd", { style: { background: "#292524", border: "1px solid #57534e", borderRadius: 4, padding: "2px 6px", fontSize: "var(--spd-fs-sm)", color: "#fef08a", fontWeight: 700, whiteSpace: "nowrap" }, children: r }),
      /* @__PURE__ */ e.jsx("span", { style: { color: "var(--bone)", textAlign: "right" }, children: n })
    ] }, r)) })
  ] }) });
}, zr = ({
  engine: s,
  onOpenTestMap: a,
  onConclude: l,
  coopState: r,
  coopDiag: n,
  showCoopDiagOverlay: d,
  onToggleCoopDiagOverlay: o,
  onRequestCoopSync: c,
  onClose: p,
  onRefresh: m
}) => {
  const [h, x] = N.useState("potion_healing"), [f, D] = N.useState("rat");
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
    l && /* @__PURE__ */ e.jsx(cr, { engine: s, onConclude: l, onRefresh: m }),
    r && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 0, marginBottom: 10, fontSize: "var(--spd-fs-md)" }, children: [
      /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 6 }, children: [
        /* @__PURE__ */ e.jsxs("strong", { children: [
          "Multiplayer Diagnostics (Room ",
          r.roomCode,
          ")"
        ] }),
        /* @__PURE__ */ e.jsxs("div", { style: { display: "flex", gap: 6 }, children: [
          o && /* @__PURE__ */ e.jsx("button", { className: `spd-btn ${d ? "spd-btn-accent" : ""}`, onClick: o, children: d ? "Hide Live Overlay" : "Show Live Overlay" }),
          c && /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: c, children: "↻ Force Sync" })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
        "Mode: ",
        /* @__PURE__ */ e.jsx("b", { children: r.turnMode }),
        " · Turn: ",
        /* @__PURE__ */ e.jsx("b", { children: r.turnId }),
        " · Rev: ",
        /* @__PURE__ */ e.jsx("b", { children: r.stateRevision ?? 0 }),
        " · Status: ",
        /* @__PURE__ */ e.jsx("b", { children: r.status }),
        " · Eligible: ",
        /* @__PURE__ */ e.jsx("b", { children: (r.eligibleHeroIds ?? []).join(", ") || "none" })
      ] }),
      n && /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", style: { marginTop: 3 }, children: [
        "Socket: ",
        /* @__PURE__ */ e.jsx("b", { children: n.connected ? "connected" : "disconnected" }),
        " · Packets: ",
        /* @__PURE__ */ e.jsx("b", { children: n.packetsReceived }),
        " · Last Cmd: ",
        /* @__PURE__ */ e.jsx("b", { children: n.lastCommandLabel || "—" }),
        n.lastCommandOk === !1 && n.lastCommandError ? /* @__PURE__ */ e.jsxs("span", { style: { color: "var(--blood-hi)" }, children: [
          " (",
          n.lastCommandError,
          ")"
        ] }) : null
      ] }),
      /* @__PURE__ */ e.jsx("div", { style: { marginTop: 6, display: "flex", flexDirection: "column", gap: 3 }, children: r.heroOrder.map((b) => {
        const u = r.heroes[b];
        if (!u) return null;
        const T = r.intents[b], F = u.botState;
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
      (r.diagnostics?.length ?? 0) > 0 && /* @__PURE__ */ e.jsx("div", { style: { marginTop: 6, maxHeight: 110, overflowY: "auto", fontFamily: "monospace", fontSize: "var(--spd-fs-sm)", background: "rgba(0,0,0,0.35)", padding: 6, borderRadius: 4 }, children: r.diagnostics.slice(-12).reverse().map((b) => /* @__PURE__ */ e.jsxs("div", { style: { color: b.accepted === !1 ? "var(--blood-hi)" : "#cbd5e1" }, children: [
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
      /* @__PURE__ */ e.jsx("select", { value: h, onChange: (b) => x(b.target.value), className: "spd-btn", children: Object.values(qe).map((b) => /* @__PURE__ */ e.jsx("option", { value: b.templateId, children: b.name }, b.templateId)) }),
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
      /* @__PURE__ */ e.jsx("select", { value: f, onChange: (b) => D(b.target.value), className: "spd-btn", children: Object.keys(hs).map((b) => /* @__PURE__ */ e.jsx("option", { value: b, children: hs[b].name }, b)) }),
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
}, Hr = ({ engine: s, onChoose: a, onDismiss: l }) => {
  const r = s.state.hero, n = r.pendingLevelUpChoices ?? [];
  return N.useEffect(() => {
    const d = (o) => {
      o.key === "1" && n[0] ? a(n[0].talentId) : o.key === "2" && n[1] ? a(n[1].talentId) : o.key === "3" && n[2] ? a(n[2].talentId) : o.key === "Escape" && l();
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [n, a, l]), n.length === 0 ? null : /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: l, children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-levelup-modal", role: "dialog", "aria-label": `Level ${r.level}: choose one`, onClick: (d) => d.stopPropagation(), children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-modal-head", children: [
      /* @__PURE__ */ e.jsxs("h3", { children: [
        "Level ",
        r.level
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
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: n[0]?.talentId.startsWith("ks_") ? "Choose a keystone. The other closes for this run." : "Choose a talent." }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-levelup-grid", children: n.map((d, o) => /* @__PURE__ */ e.jsxs(
      "button",
      {
        className: "spd-levelup-card",
        onClick: () => a(d.talentId),
        children: [
          /* @__PURE__ */ e.jsxs("div", { className: "spd-levelup-card-head", children: [
            /* @__PURE__ */ e.jsx("span", { className: "spd-keycap", children: o + 1 }),
            /* @__PURE__ */ e.jsx("strong", { children: d.name }),
            /* @__PURE__ */ e.jsx("span", { className: "spd-levelup-rank", children: Mn(d.talentId) > 1 ? `Rank ${d.currentRank} → ${d.nextRank}` : "New" })
          ] }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-levelup-stat", children: d.statPreview }),
          /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: d.description })
        ]
      },
      d.talentId
    )) })
  ] }) });
};
function Wr({ offer: s, onPick: a }) {
  const l = s.kind === "antechamber", r = s.kind === "torch", n = l ? "Before the guardian" : r ? "You know this flame well" : `Ready yourself for ${ks[s.region].name}`;
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-boon-draft", role: "dialog", "aria-label": n, "data-testid": "prep-modal", children: [
    /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsxs("h3", { children: [
      /* @__PURE__ */ e.jsx(w, { name: l ? "shield" : "torch", size: 18 }),
      " ",
      n
    ] }) }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", style: { margin: "0 0 8px" }, children: l ? "The way ahead is quiet for a moment. Choose one." : r ? "Floors behind you, and it never went out. Improve your torch for the rest of the run." : "The road changes here. Choose one." }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))" }, children: Ql(s).map((d, o) => /* @__PURE__ */ e.jsxs("button", { autoFocus: o === 0, className: "spd-item-tile spd-boon-tile", "data-prep": d.id, onClick: () => a(d.id), children: [
      /* @__PURE__ */ e.jsx("span", { style: { fontSize: 28 }, "aria-hidden": "true", children: d.icon }),
      /* @__PURE__ */ e.jsx("strong", { children: d.label }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: d.summary })
    ] }, d.id)) }),
    /* @__PURE__ */ e.jsx("div", { style: { display: "flex", justifyContent: "flex-end", marginTop: 8 }, children: /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => a(""), children: l ? "Take none" : "Take neither" }) })
  ] }) });
}
function qr(s) {
  const { offer: a, held: l, slots: r, onPick: n, onLater: d } = s, o = l.length >= r, [c, p] = N.useState(), m = (h) => Bs.get(h)?.name ?? h;
  return /* @__PURE__ */ e.jsx(
    st,
    {
      title: "Choose a relic",
      icon: "spark",
      testId: "relic-draft",
      intro: /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        "You carry a relic for the rest of the run. Each one helps and costs.",
        o ? " Your relic slots are full, so a new one means giving one up." : ""
      ] }),
      options: a.flatMap((h) => {
        const x = Bs.get(h);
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
            Bs.get(h)?.icon,
            " ",
            m(h)
          ] }, h))
        ] })
      } : void 0,
      onChoose: (h) => n(h, h && o ? c : void 0),
      onLater: d
    }
  );
}
function Ur({
  onClose: s,
  discoveredEnemies: a = [],
  chronicle: l
}) {
  const [r] = N.useState(Ea), [n, d] = N.useState(""), [o, c] = N.useState("all"), { rules: p, monsters: m } = sr(n, a, (f, D) => qn(f, D, r, l)), h = o === "all" || o === "rules", x = (o === "all" || o === "bestiary") && a.length > 0;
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
    /* @__PURE__ */ e.jsx("input", { id: "spd-rules-search", type: "search", value: n, onChange: (f) => d(f.target.value), autoFocus: !0 }),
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
function it(s) {
  const a = N.useRef(s);
  a.current = s, N.useEffect(() => {
    const l = performance.now(), r = (n) => {
      n.repeat || n.ctrlKey || n.metaKey || n.altKey || performance.now() - l < 250 || n.code !== "Space" && n.code !== "Enter" && n.code !== "Escape" || (n.preventDefault(), n.stopPropagation(), a.current());
    };
    return window.addEventListener("keydown", r, !0), () => window.removeEventListener("keydown", r, !0);
  }, []);
}
const Gr = ({ offer: s, onChoose: a }) => /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end spd-crown", role: "dialog", "aria-label": "The Crown of the Shattered Heart", "data-testid": "crown-choice", children: [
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
] }) }), Yr = 2800, Kr = ({ state: s, onDone: a }) => {
  const l = Un(s), r = N.useRef(!1), n = () => {
    r.current || (r.current = !0, a());
  };
  return it(n), N.useEffect(() => {
    const d = window.setTimeout(n, Yr);
    return () => window.clearTimeout(d);
  }, []), /* @__PURE__ */ e.jsxs("button", { type: "button", className: "spd-death-scene", "data-testid": "death-scene", onClick: n, "aria-label": "Skip to the run summary", children: [
    /* @__PURE__ */ e.jsx("span", { className: "spd-death-name", children: s.chronicle?.name ?? Z[s.hero.heroClass].name }),
    /* @__PURE__ */ e.jsx("span", { className: "spd-death-cause", children: l.cause }),
    l.conditions.slice(0, 2).map((d, o) => /* @__PURE__ */ e.jsx("span", { className: "spd-death-cond", style: { animationDelay: `${0.7 + o * 0.35}s` }, children: d }, d)),
    /* @__PURE__ */ e.jsx("span", { className: "spd-death-skip", children: "Tap or press Space" })
  ] });
}, Vr = 2.3, Qr = ({ state: s, still: a, onDone: l }) => {
  const r = Os(s.ending, s.config.maxDepth), n = r.scene.length, [d, o] = N.useState(a ? n : 0), c = () => d >= n ? l() : o(n);
  return it(c), N.useEffect(() => {
    if (d >= n) return;
    const p = window.setTimeout(() => o((m) => Math.min(n, m + 1)), Vr * 1e3);
    return () => window.clearTimeout(p);
  }, [d, n]), /* @__PURE__ */ e.jsxs("div", { className: `spd-ending spd-ending-${r.mood}`, style: { "--ending": r.color }, role: "dialog", "aria-label": r.title, "data-testid": "ending-scene", "data-ending": r.id, onClick: c, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-ending-text", "aria-live": "polite", children: [
      r.scene.map((p, m) => m <= d ? /* @__PURE__ */ e.jsx("p", { children: p }, m) : null),
      d >= n && /* @__PURE__ */ e.jsxs("div", { className: "spd-ending-name", children: [
        /* @__PURE__ */ e.jsx("span", { className: "spd-ending-rule", "aria-hidden": "true" }),
        /* @__PURE__ */ e.jsx("h2", { children: r.title }),
        /* @__PURE__ */ e.jsx("em", { children: r.epigraph }),
        /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", autoFocus: !0, onClick: (p) => {
          p.stopPropagation(), l();
        }, "data-testid": "ending-continue", children: "Continue" })
      ] })
    ] }),
    d < n && /* @__PURE__ */ e.jsx("span", { className: "spd-death-skip", children: "Tap or press Space to skip" })
  ] });
};
function Nn(s) {
  return s.status === "dead" ? `${s.chronicle?.name ?? "You"} fell on Floor ${Ps(s)}` : s.ending ? Os(s.ending, s.config.maxDepth).title : "Victory";
}
const Jr = ({ state: s, settlement: a }) => {
  const l = s.status === "dead" ? Un(s) : null, r = s.ending ? Os(s.ending, s.config.maxDepth) : null, n = a?.record ?? null, d = (a?.badges ?? []).map((p) => Jl.find((m) => m.id === p)).filter((p) => !!p), o = !!(a && (a.newEnding || d.length || a.opened.length || a.bests.length)), c = Xl(s.config);
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    r && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section spd-conclusion", "data-testid": "summary-ending", children: [
      /* @__PURE__ */ e.jsx("p", { children: r.memory }),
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
          /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: r?.icon }),
          " An ending you had not seen: ",
          /* @__PURE__ */ e.jsx("strong", { children: r?.title })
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
    n && /* @__PURE__ */ e.jsx(Xr, { record: n }),
    c === "seeded" && a?.record && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", "data-testid": "summary-seeded", children: "Played on a chosen seed: kept in the archive and the journal, with no embers or Ascension." }),
    a && !a.saved && /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line spd-warn", role: "alert", children: "This browser would not store the result of this run. Its storage may be full or blocked." })
  ] });
}, Xr = ({ record: s }) => {
  const a = [
    ["Wore", s.finalGear?.join(", ")],
    ["Aids", Qs.filter((l) => s.aids?.includes(l.id)).map((l) => l.name).join(", ") || void 0],
    ["Origin", s.origin ? ps.get(s.origin)?.name : void 0],
    ["Omens", s.challenges?.map(Tn).join(", ")],
    ["Finds", s.rareFinds?.slice(0, 4).join(", ")]
  ];
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section spd-conclusion", "data-testid": "summary-build", children: [
    /* @__PURE__ */ e.jsx("h3", { children: In(s) }),
    /* @__PURE__ */ e.jsx("dl", { children: a.filter(([, l]) => l).map(([l, r]) => /* @__PURE__ */ e.jsxs(Ke.Fragment, { children: [
      /* @__PURE__ */ e.jsx("dt", { children: l }),
      /* @__PURE__ */ e.jsx("dd", { children: r })
    ] }, l)) })
  ] });
}, Zr = (s) => s?.focus({ preventScroll: !0 }), eo = ({ state: s, eng: a, settlement: l, bestItem: r, prefs: n, coopState: d, coopServerUrl: o, aside: c, onEndless: p, onAgain: m, onReplay: h, onPractice: x, onNewRun: f, onJournal: D, onOpenRoomResults: b, onToast: u }) => {
  const T = Z[s.hero.heroClass], F = ks[a.getFloor().region], B = !d && sa(s.config) ? aa(s.config) : null, O = B && Zl(B) ? la(B) : null, y = d ? null : ei(s);
  return /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-run-summary", "aria-labelledby": "spd-run-outcome", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-body", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-head", children: [
        /* @__PURE__ */ e.jsxs("h2", { id: "spd-run-outcome", className: s.status === "victory" ? "tw-won" : "tw-fell", children: [
          /* @__PURE__ */ e.jsx(w, { name: s.status === "victory" ? "crown" : "skull", size: 22 }),
          " ",
          s.status === "victory" ? s.ending ? Nn(s) : s.config.practice !== void 0 ? "Guardian Beaten" : s.config.scenario ? `${as.title}: Complete` : "Dungeon Conquered!" : Nn(s)
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-sub", children: [
          T.name,
          ", level ",
          s.hero.level,
          " · ",
          F.name,
          ", Floor ",
          Ps(s)
        ] }),
        /* @__PURE__ */ e.jsx("p", { className: "spd-summary-cause", children: s.status === "victory" ? s.ending ? Os(s.ending, s.config.maxDepth).epigraph : s.config.practice !== void 0 ? "Practice only: nothing was added to your record." : s.config.scenario ? `You climbed out with ${Math.ceil(s.hero.torchFuel ?? 0)} oil left in the torch.` : s.config.bossRush ? "Five guardians, one after another." : "As far down as anyone has been." : s.causeOfDeath })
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
            s.config.endless ? ", endless" : Gn(n) ? ` of ${s.config.maxDepth}` : ""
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
      /* @__PURE__ */ e.jsx(Jr, { state: s, settlement: l }),
      d && /* @__PURE__ */ e.jsx(Wi, { state: d }),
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
            /* @__PURE__ */ e.jsx("dd", { children: T.subclasses.find(($) => $.id === s.hero.subclass)?.name })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "tw-keepsakes", children: [
        r && /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsx($e, { item: r, displayColor: a.getItemDisplayColor(r), size: 26 }),
          " ",
          /* @__PURE__ */ e.jsxs("span", { children: [
            "Best find",
            /* @__PURE__ */ e.jsx("b", { children: a.getDisplayName(r) })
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
              const $ = Wn(), A = si($);
              return A ? /* @__PURE__ */ e.jsx("small", { children: $.embers >= A.cost ? `Ready at the Hearth: ${A.name}` : `${A.cost - $.embers} more for ${A.name}` }) : null;
            })()
          ] })
        ] }),
        /* @__PURE__ */ e.jsxs("span", { children: [
          /* @__PURE__ */ e.jsxs("span", { children: [
            "Seed",
            /* @__PURE__ */ e.jsx("b", { children: s.config.seed })
          ] }),
          /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-sm", onClick: () => void ra(B ? ia(B) : s.config.seed).then(($) => u({ text: $ ? B ? "Run code copied: it can be pasted into New run" : `Seed ${s.config.seed} copied` : "Could not copy the seed", tone: "warn" })), children: "Copy" })
        ] })
      ] }),
      (() => {
        const $ = Hi(s);
        return !$.highlights.length && !$.epilogue && !$.awards.length ? null : /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", "data-testid": "expedition-highlights", style: { marginTop: 10 }, children: [
          $.epilogue && /* @__PURE__ */ e.jsx("p", { className: "spd-summary-cause", style: { fontStyle: "italic" }, children: $.epilogue }),
          $.awards.length > 0 && /* @__PURE__ */ e.jsx("div", { className: "spd-run-awards", "data-testid": "run-awards", style: { display: "flex", flexWrap: "wrap", gap: 6, margin: "6px 0" }, children: $.awards.map((A) => /* @__PURE__ */ e.jsxs("span", { className: "spd-run-award", title: A.detail, children: [
            /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: A.icon }),
            " ",
            /* @__PURE__ */ e.jsx("strong", { children: A.name }),
            " · ",
            A.detail
          ] }, A.name)) }),
          $.highlights.length > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
            /* @__PURE__ */ e.jsx("h3", { children: "Expedition highlights" }),
            /* @__PURE__ */ e.jsx("ul", { className: "spd-highlight-list", style: { listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 4 }, children: $.highlights.map((A, R) => /* @__PURE__ */ e.jsxs("li", { children: [
              /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: A.icon }),
              " ",
              A.text
            ] }, R)) })
          ] })
        ] });
      })(),
      (() => {
        const $ = ai(s), A = ni(s), R = s.runStats?.tacticalHits, J = s.runStats?.telegraphsEvaded ?? 0, ne = s.runStats?.recentHarm ?? [];
        return !$.length && A.length < 2 && !R && !J && !(s.status === "dead" && ne.length) ? null : /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-extra", children: [
          s.status === "dead" && ne.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", "data-testid": "death-recap-timeline", children: [
            /* @__PURE__ */ e.jsx("h3", { children: "Final moments" }),
            /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", style: { lineHeight: 1.5 }, children: ne.map((q, K) => /* @__PURE__ */ e.jsxs("span", { children: [
              K > 0 ? " → " : "",
              "Turn ",
              q.turn,
              ": ",
              /* @__PURE__ */ e.jsx("strong", { children: q.source }),
              " (-",
              q.amount,
              ", ",
              q.hpAfter,
              " HP)"
            ] }, `${q.turn}-${K}`)) })
          ] }),
          J > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", children: [
            /* @__PURE__ */ e.jsx("h3", { children: "Attacks avoided" }),
            /* @__PURE__ */ e.jsxs("p", { children: [
              J,
              " marked ",
              J === 1 ? "attack" : "attacks",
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
          $.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "spd-summary-section", children: [
            /* @__PURE__ */ e.jsxs("h3", { children: [
              "Damage taken · ",
              s.hero.damageTaken
            ] }),
            /* @__PURE__ */ e.jsx("ul", { className: "spd-dmg-list", children: $.map((q) => /* @__PURE__ */ e.jsxs("li", { children: [
              /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-name", children: q.source }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-dmg-bar", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx("span", { style: { width: `${Math.max(3, Math.round(q.share * 100))}%` } }) }),
              /* @__PURE__ */ e.jsxs("span", { className: "spd-dmg-val", children: [
                q.amount,
                " · ",
                Math.round(q.share * 100),
                "%"
              ] })
            ] }, q.source)) })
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
              /* @__PURE__ */ e.jsx("tbody", { children: A.map((q, K) => /* @__PURE__ */ e.jsxs("tr", { className: q.last ? "spd-floor-last" : void 0, children: [
                /* @__PURE__ */ e.jsxs("td", { children: [
                  q.depth,
                  q.levels > 0 ? /* @__PURE__ */ e.jsxs("span", { className: "spd-floor-lv", title: "Levels gained", children: [
                    "▲",
                    q.levels
                  ] }) : null
                ] }),
                /* @__PURE__ */ e.jsx("td", { children: q.turns }),
                /* @__PURE__ */ e.jsx("td", { children: q.kills }),
                /* @__PURE__ */ e.jsx("td", { children: q.damageTaken }),
                /* @__PURE__ */ e.jsx("td", { children: q.gold > 0 ? `+${q.gold}` : "—" })
              ] }, K)) })
            ] })
          ] })
        ] });
      })(),
      !d && Yn(s.config.seed) && /* @__PURE__ */ e.jsx(ti, { engine: a, serverUrl: o }),
      s.config.endless && /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", style: { marginTop: 10 }, children: [
        /* @__PURE__ */ e.jsxs("strong", { style: { fontSize: "var(--spd-fs-lg)" }, children: [
          "Endless Depths: best on seed ",
          s.config.seed
        ] }),
        /* @__PURE__ */ e.jsx("ol", { className: "spd-endless-board", children: li(s.config.seed).map(($, A) => /* @__PURE__ */ e.jsxs("li", { children: [
          "Floor ",
          $.depth,
          " · ",
          $.score.toLocaleString(),
          " pts · ",
          Z[$.heroClass]?.name ?? $.heroClass,
          " · ",
          $.date
        ] }, A)) })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row spd-summary-links", children: [
        y && x && /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", "data-testid": "practise-guardian", title: "A fixed kit, and nothing counts toward your record.", onClick: () => x(y.stage), children: [
          "Practise against ",
          Ca(y)
        ] }),
        /* @__PURE__ */ e.jsxs("button", { className: "spd-btn", onClick: () => D(), children: [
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
      /* @__PURE__ */ e.jsxs("button", { className: "spd-btn spd-btn-accent", ref: Zr, "data-testid": "play-again", onClick: m, children: [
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
}, ms = [
  { id: "longsword", name: "Iron Longsword", minDmg: 6, maxDmg: 10, critBonus: 1.5 },
  { id: "daggers", name: "Twin Daggers", minDmg: 4, maxDmg: 7, critBonus: 2 },
  { id: "warhammer", name: "War Hammer", minDmg: 8, maxDmg: 13, critBonus: 1.4, armorPierce: 3 },
  { id: "spear", name: "Runed Spear", minDmg: 5, maxDmg: 11, critBonus: 1.6, armorPierce: 1 }
], so = {
  straw: { kind: "straw", name: "Straw Target Dummy", maxHp: 60, dr: 0, statuses: [] },
  armored: { kind: "armored", name: "Ironclad Dummy", maxHp: 90, dr: 4, statuses: [] },
  wet: { kind: "wet", name: "Soaked Dummy", maxHp: 60, dr: 1, statuses: ["wet"] },
  oiled: { kind: "oiled", name: "Oiled Dummy", maxHp: 60, dr: 0, statuses: ["oiled"] }
};
function Fa(s) {
  const a = so[s];
  return {
    ...a,
    hp: a.maxHp,
    statuses: [...a.statuses]
  };
}
function rt(s) {
  const a = s?.weaponId && ms.some((r) => r.id === s.weaponId) ? s.weaponId : ms[0].id, l = Fa(s?.dummyKind ?? "straw");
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
function wn(s, a) {
  const l = a.weaponId && ms.some((n) => n.id === a.weaponId) ? a.weaponId : s.weaponId, r = a.dummyKind ? Fa(a.dummyKind) : s.dummy;
  return {
    ...s,
    weaponId: l,
    dummy: r,
    log: [
      ...s.log.slice(-11),
      `Equipped ${ms.find((n) => n.id === l)?.name ?? l}; target: ${r.name}.`
    ]
  };
}
function ao(s) {
  return rt({
    heroClass: s.heroClass,
    weaponId: s.weaponId,
    dummyKind: s.dummy.kind
  });
}
function no(s, a) {
  const l = ms.find((f) => f.id === s.weaponId) ?? ms[0], r = new Set(s.dummy.statuses);
  let n = 0, d = null, o = s.dummy.dr;
  a === "melee" ? (n = Math.round((l.minDmg + l.maxDmg) / 2), r.has("frozen") && (n = Math.round(n * 1.35), d = "Shatter", r.delete("frozen")), o = Math.max(0, o - (l.armorPierce ?? 0))) : a === "fire" ? (n = 9, o = 0, r.has("oiled") ? (n = Math.round(n * 1.8), d = "Flash Ignition", r.delete("oiled"), r.add("burning")) : r.has("wet") ? (n = Math.max(2, Math.round(n * 0.6)), d = "Steam Extinguish", r.delete("wet")) : r.add("burning")) : a === "frost" ? (n = 8, o = 0, r.has("wet") ? (n = Math.round(n * 1.25), d = "Deep Freeze", r.delete("wet"), r.add("frozen")) : r.has("burning") ? (n = Math.round(n * 1.4), d = "Thermal Shock", r.delete("burning")) : r.add("chilled")) : a === "lightning" ? (n = 8, o = 0, r.has("wet") && (n = Math.round(n * 1.5), d = "Shock Chain"), r.add("shocked")) : a === "poison" && (n = 6, o = 0, r.add("poisoned"));
  const c = Math.max(1, n - o);
  let p = s.dummy.hp - c;
  const m = d ? `Turn ${s.turn + 1}: ${a.toUpperCase()} triggers ${d} for ${c} dmg!` : `Turn ${s.turn + 1}: ${a.toUpperCase()} deals ${c} dmg.`;
  let h = "";
  if (p <= 0) {
    const f = Fa(s.dummy.kind);
    p = f.maxHp, r.clear(), f.statuses.forEach((D) => r.add(D)), h = " Dummy shattered and reset.";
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
        statuses: [...r]
      },
      log: [...s.log.slice(-11), `${m}${h}`]
    }
  };
}
const to = ({ mode: s }) => {
  const a = Object.values(di[s]), l = Kn.find((r) => r.id === s)?.label ?? "Off";
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "cvd-palette-preview", "aria-label": `Palette preview for ${l}`, children: [
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
      "Status colours (",
      l,
      ")"
    ] }),
    /* @__PURE__ */ e.jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }, children: a.map((r) => /* @__PURE__ */ e.jsxs("span", { className: "spd-cvd-chip", style: { color: r.color, background: r.bg, borderColor: r.color }, children: [
      /* @__PURE__ */ e.jsx("span", { "aria-hidden": "true", children: r.shape }),
      " ",
      r.label
    ] }, r.label)) })
  ] });
}, lo = ({ setup: s }) => {
  const [a, l] = N.useState(null), r = la(s);
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-inspect-box", "data-testid": "seed-share-panel", children: [
    /* @__PURE__ */ e.jsx("strong", { children: "Share this run" }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-hint-line", children: [
      "Seed ",
      s.seed,
      " · ",
      Ia(s)
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start", marginTop: 6 }, children: /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", "data-testid": "copy-run-code", onClick: () => void ra(ia(s)).then((n) => l(n ? "Copied. It can be pasted into New run." : "Could not copy.")), children: "Copy run code" }) }),
    r && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: r }),
    a && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", role: "status", style: { marginTop: 4 }, children: a })
  ] });
}, io = ({ heroClass: s, onClose: a }) => {
  const [l, r] = N.useState(() => rt({ heroClass: s })), n = Math.max(0, Math.min(100, Math.round(l.dummy.hp / l.dummy.maxHp * 100))), d = (o) => {
    r((c) => no(c, o).state);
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
      /* @__PURE__ */ e.jsx("div", { className: "spd-sandbox-bar", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx("div", { className: "spd-sandbox-bar-fill", style: { width: `${n}%` } }) }),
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
        onClick: () => r((c) => wn(c, { dummyKind: o })),
        children: o[0].toUpperCase() + o.slice(1)
      },
      o
    )) }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", style: { marginTop: 8 }, children: "Weapon" }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-action-row", style: { justifyContent: "flex-start" }, children: ms.map((o) => /* @__PURE__ */ e.jsx(
      "button",
      {
        className: `spd-btn ${l.weaponId === o.id ? "spd-btn-accent" : ""}`,
        "aria-pressed": l.weaponId === o.id,
        onClick: () => r((c) => wn(c, { weaponId: o.id })),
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
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => r((o) => ao(o)), children: "↺ Reset" })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-inspect-box", style: { marginTop: 8 }, "aria-live": "polite", children: l.log.slice(-5).map((o, c) => /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: o }, c)) })
  ] }) });
}, ro = ({ bundle: s, onClose: a }) => {
  const [l, r] = N.useState(s), [n, d] = N.useState(Math.max(0, s.frames.length - 1)), [o, c] = N.useState(!1), [p, m] = N.useState(0), [h, x] = N.useState(""), [f, D] = N.useState(null), b = l.frames, u = b[n] ?? b[0];
  N.useEffect(() => {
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
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => d((B) => on(B, -1, b.length)), children: "◀ Step" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", onClick: () => c((B) => !B), children: o ? "⏸ Pause" : "▶ Play" }),
      /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => d((B) => on(B, 1, b.length)), children: "Step ▶" }),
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
      n + 1,
      "/",
      b.length,
      ")",
      /* @__PURE__ */ e.jsx(
        "input",
        {
          type: "range",
          min: 0,
          max: Math.max(0, b.length - 1),
          value: n,
          onChange: (B) => d(Number(B.target.value)),
          style: { width: "100%" }
        }
      )
    ] }),
    u && /* @__PURE__ */ e.jsx("div", { className: "spd-replay-grid", role: "img", "aria-label": `Replay frame at turn ${u.turn}, camera ${p} degrees`, children: Array.from({ length: T * T }, (B, O) => {
      const y = O % T - F, $ = Math.floor(O / T) - F, A = y === 0 && $ === 0, R = u.enemies.find((J) => {
        const ne = ii(J.x, J.y, u.heroX, u.heroY, p);
        return ne.x === y && ne.y === $;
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
        onClick: () => void ra(ri(l)).then((B) => D(B ? "Replay JSON copied!" : "Copy failed")),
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
            const B = oi(h);
            if (!B) {
              D("Invalid replay JSON");
              return;
            }
            r(B), d(0), x(""), D(`Loaded replay (${B.frames.length} frames)`);
          },
          children: "Import"
        }
      )
    ] }),
    f && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", role: "status", style: { marginTop: 4 }, children: f })
  ] }) });
}, ot = 1, dt = 12 * 1024 * 1024, na = [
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
function Cn(s) {
  if (!s || pi(s) || mi(s) || s.status !== "playing") return !1;
  const a = s.floors;
  return !!(a && typeof a == "object" && Object.keys(a).length > 0 && a[s.currentDepth]);
}
async function oo(s, a) {
  const l = {};
  for (const o of na) {
    const c = Js.getItem(o);
    c !== null && (l[o] = c);
  }
  const r = await dn(s), n = await dn(Vn(s)), d = {
    app: "torchworn",
    v: ot,
    build: a,
    made: (/* @__PURE__ */ new Date()).toISOString(),
    keys: l,
    ...Cn(r) ? { run: r } : {},
    ...Cn(n) ? { aside: n } : {}
  };
  return JSON.stringify(d);
}
const ya = "This is not a Torchworn progress file.", Vs = "This file is damaged. Nothing was changed.";
function co(s) {
  if (s.length > dt) return { ok: !1, why: ya };
  let a;
  try {
    a = JSON.parse(s);
  } catch {
    return { ok: !1, why: ya };
  }
  if (!a || typeof a != "object" || a.app !== "torchworn" || typeof a.v != "number") return { ok: !1, why: ya };
  if (a.v > ot) return { ok: !1, why: "This file is from a newer version of the game. Update first, then try again." };
  if (!a.keys || typeof a.keys != "object" || Array.isArray(a.keys)) return { ok: !1, why: Vs };
  const l = new Set(na);
  for (const [d, o] of Object.entries(a.keys)) {
    if (!l.has(d) || typeof o != "string") return { ok: !1, why: Vs };
    try {
      JSON.parse(o);
    } catch {
      return { ok: !1, why: Vs };
    }
  }
  let r = 0;
  for (const d of ["aside", "run"]) {
    if (a[d] === void 0) continue;
    if (Number(a[d]?.version ?? 0) > ci) return { ok: !1, why: "The run in this file is from a newer version of the game. Update first, then try again." };
    try {
      const c = hi.fromState(structuredClone(a[d]));
      if (c.state.status !== "playing" || !c.getFloor()?.tiles?.length || !(c.state.hero.hp > 0)) throw new Error("not a run in progress");
      d === "run" && (r = Ps(c.state));
    } catch {
      return { ok: !1, why: Vs };
    }
  }
  const n = typeof a.made == "string" && !Number.isNaN(Date.parse(a.made)) ? ` from ${new Date(a.made).toLocaleDateString()}` : "";
  return { ok: !0, file: a, what: `Progress${n}${r ? `, with a run on floor ${r}` : ", with no run under way"}${a.aside ? " and one set aside" : ""}` };
}
async function ho(s, a) {
  const l = new Map(na.map((n) => [n, Js.getItem(n)])), r = (n) => ui(() => {
    for (const d of na) {
      const o = n(d);
      o == null ? Js.removeItem(d) : Js.setItem(d, o);
    }
  });
  return a.aside && !await cn(Vn(s), a.aside) || a.run && !await cn(s, a.run) ? !1 : r((n) => a.keys[n]) ? !0 : (r((n) => l.get(n)), !1);
}
function po({ port: s }) {
  const a = N.useRef(null), [l, r] = N.useState(""), [n, d] = N.useState(null), o = async () => {
    try {
      await s.beforeExport();
      const m = URL.createObjectURL(new Blob([await oo(s.slotKey, _a)], { type: "application/json" })), h = document.createElement("a");
      h.href = m, h.download = `torchworn-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`, h.click(), window.setTimeout(() => URL.revokeObjectURL(m), 1e4), r("Saved to a file. Keep it somewhere other than this device.");
    } catch {
      r("The file could not be made.");
    }
  }, c = async (m) => {
    if (!m) return;
    if (d(null), m.size > dt) {
      r("This is not a Torchworn progress file.");
      return;
    }
    const h = co(await m.text());
    h.ok ? (r(""), d(h)) : r(h.why);
  }, p = async () => {
    n && (s.beforeImport(), await ho(s.slotKey, n.file) ? s.onImported() : (s.onRefused(), d(null), r("There is not enough room on this device. Nothing was changed.")));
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
    n && /* @__PURE__ */ e.jsxs("div", { className: "tw-progress-ask", role: "group", "aria-label": "Replace your progress?", "data-testid": "progress-ask", children: [
      /* @__PURE__ */ e.jsx("strong", { children: n.what }),
      /* @__PURE__ */ e.jsxs("span", { children: [
        "It replaces the journal, unlocks and settings here",
        n.file.run ? ", and the run under way" : "",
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
const mo = `Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`, uo = [
  ["three.js", "Copyright © 2010-2025 three.js authors"],
  ["React, React DOM and Scheduler", "Copyright (c) Meta Platforms, Inc. and affiliates."],
  ["Socket.IO client, Engine.IO client and their parsers", "Copyright (c) 2014-present Guillermo Rauch and Socket.IO contributors"],
  ["component-emitter", "Copyright (c) 2014 Component contributors <dev@component.io>"]
], xo = "/games/shattered-LICENSE.txt", go = "https://github.com/swena56/game-night/tree/main/shattered-dungeon", jo = () => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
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
      /* @__PURE__ */ e.jsx("a", { href: xo, target: "_blank", rel: "noopener noreferrer", children: "Read the licence" }),
      " or ",
      /* @__PURE__ */ e.jsx("a", { href: go, target: "_blank", rel: "noopener noreferrer", children: "get the source code" }),
      "."
    ] }),
    /* @__PURE__ */ e.jsx("p", { children: "Lettering: Alegreya SC (Copyright 2011 The Alegreya Project Authors) and Barlow Semi Condensed (Copyright 2017 The Barlow Project Authors), under the SIL Open Font License 1.1. The licence comes with the fonts and is at openfontlicense.org." }),
    /* @__PURE__ */ e.jsx("p", { children: "Built with these, under the MIT License:" }),
    /* @__PURE__ */ e.jsx("ul", { children: uo.map(([s, a]) => /* @__PURE__ */ e.jsxs("li", { children: [
      /* @__PURE__ */ e.jsx("strong", { children: s }),
      /* @__PURE__ */ e.jsx("br", {}),
      a
    ] }, s)) }),
    /* @__PURE__ */ e.jsx("p", { className: "spd-about-legal", children: mo })
  ] })
] }), bo = [
  ["display", "Display"],
  ["sound", "Sound"],
  ["gameplay", "Gameplay"],
  ["controls", "Controls"],
  ["access", "Accessibility"]
];
let Sn = "display";
const fo = [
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
], $n = (s) => `${Math.round(s * 100)}%`, Fe = ({ title: s, children: a }) => /* @__PURE__ */ e.jsxs("section", { className: "spd-set-section", "aria-label": s, children: [
  /* @__PURE__ */ e.jsx("h4", { children: s }),
  a
] }), ae = ({
  label: s,
  hint: a,
  checked: l,
  onChange: r,
  disabled: n,
  testId: d
}) => /* @__PURE__ */ e.jsxs("label", { className: `spd-set-row ${n ? "is-disabled" : ""}`, children: [
  /* @__PURE__ */ e.jsxs("span", { className: "spd-set-label", children: [
    s,
    a && /* @__PURE__ */ e.jsx("small", { children: a })
  ] }),
  /* @__PURE__ */ e.jsx("input", { type: "checkbox", checked: l, disabled: n, onChange: (o) => r(o.target.checked), "data-testid": d })
] }), ts = ({
  label: s,
  hint: a,
  value: l,
  onChange: r,
  min: n = 0,
  max: d = 1,
  step: o = 0.05,
  testId: c
}) => /* @__PURE__ */ e.jsxs("label", { className: "spd-set-row", children: [
  /* @__PURE__ */ e.jsxs("span", { className: "spd-set-label", children: [
    s,
    a && /* @__PURE__ */ e.jsx("small", { children: a })
  ] }),
  /* @__PURE__ */ e.jsxs("span", { className: "spd-set-slider", children: [
    /* @__PURE__ */ e.jsx("input", { type: "range", min: n, max: d, step: o, value: l, "aria-valuetext": $n(l), onChange: (p) => r(parseFloat(p.target.value)), "data-testid": c }),
    /* @__PURE__ */ e.jsx("output", { children: $n(l) })
  ] })
] });
function cs({ label: s, hint: a, value: l, options: r, onChange: n, testId: d }) {
  return /* @__PURE__ */ e.jsxs("div", { className: "spd-set-row is-choice", children: [
    /* @__PURE__ */ e.jsxs("span", { className: "spd-set-label", children: [
      s,
      a && /* @__PURE__ */ e.jsx("small", { children: a })
    ] }),
    /* @__PURE__ */ e.jsx("div", { className: "spd-set-options", role: "group", "aria-label": s, children: r.map(([o, c]) => /* @__PURE__ */ e.jsx("button", { type: "button", className: `spd-btn ${l === o ? "spd-btn-accent" : ""}`, "aria-pressed": l === o, "data-testid": d && `${d}-${o}`, onClick: () => n(o), children: c }, o)) })
  ] });
}
const yo = ({ prefs: s, onChange: a, onClose: l, hudLayout: r, onHudLayoutChange: n, initialTab: d, progress: o }) => {
  const [c, p] = N.useState(d ?? Sn), [m, h] = N.useState(!1), x = N.useRef(null), f = (T, F) => a({ ...s, [T]: F }), D = (T) => {
    Sn = T, p(T), h(!1), x.current && (x.current.scrollTop = 0);
  }, b = () => {
    if (!m) return h(!0);
    h(!1), Ds.clear(), a({ ...fi(), heroTint: s.heroTint }), n({ ...yi });
  }, u = { prefs: s, onChange: a, set: f, hudLayout: r, onHudLayoutChange: n, progress: o };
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
    /* @__PURE__ */ e.jsx("div", { className: "tw-tabs spd-set-tabs", role: "group", "aria-label": "Settings section", children: bo.map(([T, F]) => /* @__PURE__ */ e.jsx("button", { type: "button", className: `tw-tab ${c === T ? "active" : ""}`, "aria-pressed": c === T, "data-testid": `settings-tab-${T}`, onClick: () => D(T), children: F }, T)) }),
    /* @__PURE__ */ e.jsxs("div", { className: "spd-set-body", ref: x, children: [
      c === "display" && /* @__PURE__ */ e.jsx(vo, { ...u }),
      c === "sound" && /* @__PURE__ */ e.jsx(ko, { ...u }),
      c === "gameplay" && /* @__PURE__ */ e.jsx(No, { ...u }),
      c === "controls" && /* @__PURE__ */ e.jsx(wo, { ...u }),
      c === "access" && /* @__PURE__ */ e.jsx(Co, { ...u }),
      /* @__PURE__ */ e.jsx(jo, {}),
      /* @__PURE__ */ e.jsx("div", { className: "spd-set-foot", children: /* @__PURE__ */ e.jsx("button", { type: "button", className: `spd-btn ${m ? "spd-btn-danger" : ""}`, onClick: b, "data-testid": "settings-reset", children: m ? "Tap again to reset every tab" : "Reset all settings" }) })
    ] })
  ] }) });
}, vo = ({ prefs: s, onChange: a, set: l, hudLayout: r, onHudLayoutChange: n }) => {
  const d = s.gfxAuto !== !1, o = un(s.graphicsOverrides), c = (h, x) => {
    const f = { ...o };
    x === "auto" ? delete f[h] : x === "true" || x === "false" ? f[h] = x === "true" : h === "particleQuality" || h === "textureDetail" || h === "modelDetail" ? f[h] = x : f[h] = Number(x), a({ ...s, gfxAuto: !1, graphicsOverrides: un(f) });
  }, [p, m] = N.useState(() => typeof document < "u" && !!document.fullscreenElement);
  return N.useEffect(() => {
    const h = () => m(!!document.fullscreenElement);
    return document.addEventListener("fullscreenchange", h), () => document.removeEventListener("fullscreenchange", h);
  }, []), /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(Fe, { title: "Graphics", children: [
      /* @__PURE__ */ e.jsx(
        cs,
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
        /* @__PURE__ */ e.jsx("div", { className: "spd-graphics-grid", children: fo.map(({ key: h, label: x, options: f }) => /* @__PURE__ */ e.jsxs("label", { children: [
          /* @__PURE__ */ e.jsx("span", { children: x }),
          /* @__PURE__ */ e.jsxs("select", { value: String(o[h] ?? "auto"), onChange: (D) => c(h, D.target.value), children: [
            /* @__PURE__ */ e.jsx("option", { value: "auto", children: "Preset" }),
            f.map(([D, b]) => /* @__PURE__ */ e.jsx("option", { value: D, children: b }, D))
          ] })
        ] }, h)) }),
        /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Post-processing antialiasing needs bloom on. Your device may cap some of these." }),
        /* @__PURE__ */ e.jsx(ae, { label: "Performance panel", hint: "Frame time, draw calls and triangles", checked: !!s.showPerf, onChange: (h) => l("showPerf", h) })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs(Fe, { title: "View", children: [
      /* @__PURE__ */ e.jsx(cs, { label: "Camera", value: s.cameraMode ?? "classic", options: [["classic", "Classic"], ["topdown", "Top-down"], ["close", "Close-up"]], onChange: (h) => l("cameraMode", h) }),
      /* @__PURE__ */ e.jsx(ts, { label: "Brightness", min: 0.7, max: 1.4, value: s.brightness ?? 1, onChange: (h) => l("brightness", h) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Region colours", hint: "Each region has its own tint, and the view greys at low health", checked: s.colorGrade !== !1, onChange: (h) => l("colorGrade", h) }),
      /* @__PURE__ */ e.jsx(
        ts,
        {
          label: "Combat particles",
          hint: "0% turns them off",
          step: 0.1,
          value: s.combatParticles === !1 ? 0 : s.combatParticleIntensity ?? 1,
          onChange: (h) => a({ ...s, combatParticles: h > 0, combatParticleIntensity: h })
        }
      ),
      typeof document < "u" && document.fullscreenEnabled && /* @__PURE__ */ e.jsx(
        ae,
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
    /* @__PURE__ */ e.jsxs(Fe, { title: "Interface", children: [
      /* @__PURE__ */ e.jsx(cs, { label: "Interface size", value: s.uiScale, options: [[90, "90%"], [100, "100%"], [115, "115%"], [130, "130%"]], onChange: (h) => l("uiScale", h) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Larger text", hint: "Game log and item names", checked: s.largeText, onChange: (h) => l("largeText", h) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Compact action bar", checked: r.actionBarMode === "compact", onChange: (h) => n({ ...r, actionBarMode: h ? "compact" : "standard" }) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Corner map", hint: "On small screens the map button opens it", checked: !r.mapHidden, onChange: (h) => n({ ...r, mapHidden: !h }) }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-set-row is-choice", children: [
        /* @__PURE__ */ e.jsxs("span", { className: "spd-set-label", children: [
          "Action bar buttons",
          /* @__PURE__ */ e.jsx("small", { children: "Anything left out stays in the Menu" })
        ] }),
        /* @__PURE__ */ e.jsx("div", { className: "spd-set-options", role: "group", "aria-label": "Action bar buttons", children: xi.map((h) => {
          const x = !r.dockHidden.includes(h);
          return /* @__PURE__ */ e.jsx("button", { type: "button", className: `spd-btn ${x ? "spd-btn-accent" : ""}`, "aria-pressed": x, "data-testid": `dock-${h}`, onClick: () => n({ ...r, dockHidden: x ? [...r.dockHidden, h] : r.dockHidden.filter((f) => f !== h) }), children: gi[h] }, h);
        }) })
      ] }),
      /* @__PURE__ */ e.jsx(cs, { label: "Controls held sideways", hint: "Which thumb gets the action bar on a phone turned on its side", value: r.dockSide, options: [["left", "Left"], ["right", "Right"]], onChange: (h) => n({ ...r, dockSide: h }) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Collapse the game log", checked: r.logCollapsed, onChange: (h) => n({ ...r, logCollapsed: h }) }),
      Ba() && /* @__PURE__ */ e.jsx(ae, { label: "Show total floors", hint: "Floor 3/25 instead of Floor 3", checked: !!s.showConventionalDepth, onChange: (h) => l("showConventionalDepth", h) })
    ] })
  ] });
}, ko = ({ prefs: s, set: a }) => /* @__PURE__ */ e.jsxs(Fe, { title: "Volume", children: [
  /* @__PURE__ */ e.jsx(ts, { label: "Master", value: s.masterVolume ?? 1, onChange: (l) => a("masterVolume", l) }),
  /* @__PURE__ */ e.jsx(ts, { label: "Effects", value: s.sfxVolume, onChange: (l) => a("sfxVolume", l) }),
  /* @__PURE__ */ e.jsx(ts, { label: "Music", value: s.musicVolume, onChange: (l) => a("musicVolume", l) }),
  /* @__PURE__ */ e.jsx(ts, { label: "Ambience", value: s.ambienceVolume, onChange: (l) => a("ambienceVolume", l) }),
  /* @__PURE__ */ e.jsx(ts, { label: "Interface", value: s.uiVolume, onChange: (l) => a("uiVolume", l) }),
  /* @__PURE__ */ e.jsx(ts, { label: "Unsettling sounds", hint: "Whispers, steps and breathing at low sanity", value: s.unsettlingVolume ?? 0.7, onChange: (l) => a("unsettlingVolume", l), testId: "pref-unsettling" })
] }), No = ({ prefs: s, set: a, progress: l }) => {
  const [r, n] = N.useState(!1), [d, o] = N.useState(""), c = !!s.playNotes && Ds.any(), p = c ? ji(Ds.read(), _a) : "", m = () => {
    const h = () => {
      n(!0), o("This browser blocks copying. Select the text instead.");
    }, x = navigator.clipboard?.writeText(p);
    x ? x.then(() => o("Copied. Paste it wherever you like."), h) : h();
  };
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(Fe, { title: "Play", children: [
      /* @__PURE__ */ e.jsx(cs, { label: "Animation speed", value: s.animMode, options: [["normal", "Normal"], ["fast", "Fast"], ["instant", "Instant"]], onChange: (h) => a("animMode", h) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Enemy intent markers", hint: "Show what each foe will do next", checked: s.intentPips !== !1, onChange: (h) => a("intentPips", h) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Traces of earlier heroes", hint: "Your own fallen may be met again on later runs", checked: s.legacyTraces !== !1, onChange: (h) => a("legacyTraces", h), testId: "pref-traces" }),
      /* @__PURE__ */ e.jsx(ae, { label: "First-time tips", hint: "Explain new things as they appear", checked: s.contextTips !== !1, onChange: (h) => a("contextTips", h) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Skip danger warnings", hint: "Step on traps and lava, drink unknown potions near foes, or use forge stations, without being asked", checked: !!s.skipConfirms, onChange: (h) => a("skipConfirms", h) })
    ] }),
    l && /* @__PURE__ */ e.jsx(Fe, { title: "Your progress", children: /* @__PURE__ */ e.jsx(po, { port: l }) }),
    /* @__PURE__ */ e.jsxs(Fe, { title: "Play notes", children: [
      /* @__PURE__ */ e.jsx(
        ae,
        {
          label: "Keep play notes on this device",
          hint: "Your hero, path and what killed you, and totals of time per floor, healing, guardian fights, taps, offers turned down and deaths, in solo runs. Never sent anywhere. Dropped after 30 days; turning this off deletes them.",
          checked: !!s.playNotes,
          onChange: (h) => {
            Ds.clear(), n(!1), o(""), a("playNotes", h);
          },
          testId: "pref-play-notes"
        }
      ),
      c && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsxs("div", { className: "spd-set-options", children: [
          /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", onClick: m, "data-testid": "copy-play-notes", children: "Copy my play notes" }),
          /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", "aria-expanded": r, onClick: () => n(!r), children: r ? "Hide" : "Read them" }),
          /* @__PURE__ */ e.jsx("button", { type: "button", className: "spd-btn", onClick: () => {
            Ds.clear(), n(!1), o("Deleted.");
          }, children: "Delete" })
        ] }),
        r && /* @__PURE__ */ e.jsx("pre", { className: "spd-report-preview", "data-testid": "play-notes-text", children: p })
      ] }),
      /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", role: "status", children: d })
    ] })
  ] });
}, wo = ({ prefs: s, set: a, hudLayout: l, onHudLayoutChange: r }) => /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
  /* @__PURE__ */ e.jsxs(Fe, { title: "Touch and mouse", children: [
    /* @__PURE__ */ e.jsx(
      ae,
      {
        label: "On-screen D-pad",
        hint: "Tapping the floor to move always works",
        checked: bi(l, s.showDpad, !1),
        onChange: (n) => {
          l.mobileInputMode !== "auto" && r({ ...l, mobileInputMode: "auto" }), a("showDpad", n);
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
  /* @__PURE__ */ e.jsxs(Fe, { title: "Keyboard", children: [
    /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
      "Pick an action, then press its new key. ",
      Xs("help", s.keyBindings).map(Zs).join("/"),
      " lists every shortcut."
    ] }),
    /* @__PURE__ */ e.jsx(So, { bindings: s.keyBindings ?? {}, onChange: (n) => a("keyBindings", n) })
  ] })
] }), Co = ({ prefs: s, onChange: a, set: l }) => {
  const r = s.mindEffects ?? "full", n = s.colorVision ?? "off", d = s.reduceMotion ? "Already off with reduced motion" : void 0;
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    /* @__PURE__ */ e.jsxs(Fe, { title: "Motion and flashing", children: [
      /* @__PURE__ */ e.jsx(ae, { label: "Reduce motion", hint: "No screen shake, hit pauses or pulsing overlays", checked: s.reduceMotion, onChange: (o) => l("reduceMotion", o) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Camera shake", hint: d, disabled: s.reduceMotion, checked: !s.reduceMotion && s.combatShake !== !1, onChange: (o) => l("combatShake", o) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Pause on heavy hits", hint: d, disabled: s.reduceMotion, checked: !s.reduceMotion && s.combatHitStop !== !1, onChange: (o) => l("combatHitStop", o) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Combat flashes", checked: s.combatFlashes !== !1, onChange: (o) => l("combatFlashes", o) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Steady flame", hint: "Your torch never flickers", checked: !!s.steadyFlame, onChange: (o) => l("steadyFlame", o), testId: "pref-steady-flame" })
    ] }),
    /* @__PURE__ */ e.jsxs(Fe, { title: "Low sanity", children: [
      /* @__PURE__ */ e.jsx(cs, { label: "Visions", hint: "Looks only; the rules stay the same", testId: "pref-mind", value: r, options: [["full", "Full"], ["reduced", "Reduced"], ["off", "Off"]], onChange: (o) => l("mindEffects", o) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Blurred screen edges", disabled: r === "off", checked: r !== "off" && s.mindDistortion !== !1, onChange: (o) => l("mindDistortion", o), testId: "pref-distortion" })
    ] }),
    /* @__PURE__ */ e.jsxs(Fe, { title: "Colour and shape", children: [
      /* @__PURE__ */ e.jsx(
        cs,
        {
          label: "Colour vision",
          value: n,
          options: Kn.map(({ id: o, label: c }) => [o, c]),
          onChange: (o) => a({ ...s, colorVision: o, shapeCues: o !== "off" ? !0 : s.shapeCues })
        }
      ),
      n !== "off" && /* @__PURE__ */ e.jsx(to, { mode: n }),
      /* @__PURE__ */ e.jsx(ae, { label: "Shape cues", hint: "Threat tiles show ✕ melee, ○ ranged, ◇ area", checked: !!s.shapeCues, onChange: (o) => l("shapeCues", o) })
    ] }),
    /* @__PURE__ */ e.jsxs(Fe, { title: "Hearing and screen readers", children: [
      /* @__PURE__ */ e.jsx(ae, { label: "Sound captions", hint: "Important sounds in words, with their direction", checked: s.soundCaptions === !0, onChange: (o) => l("soundCaptions", o), testId: "pref-captions" }),
      /* @__PURE__ */ e.jsx(ae, { label: "Audio guide", hint: "Chimes from nearby doors, stairs, traps and lava", checked: !!s.audioCues, onChange: (o) => l("audioCues", o) }),
      /* @__PURE__ */ e.jsx(ae, { label: "Announce the game log", hint: "Screen readers speak danger, bosses and finds", checked: s.announceLog !== !1, onChange: (o) => l("announceLog", o) })
    ] })
  ] });
}, So = ({ bindings: s, onChange: a }) => {
  const [l, r] = N.useState(null), [n, d] = N.useState("");
  return N.useEffect(() => {
    if (!l) return;
    const o = (c) => {
      if (c.preventDefault(), c.stopPropagation(), c.key === "Escape") {
        r(null);
        return;
      }
      if (vi(c.key) || /^Digit[1-4]$/.test(c.code)) {
        d(`${Zs(c.key)} is already taken (movement, quickslots or pausing); pick another key.`);
        return;
      }
      const p = pn(c.key), m = hn.find((x) => x.id !== l && Xs(x.id, s).includes(p)), h = { ...s, [l]: [p] };
      if (m) {
        const x = Xs(m.id, s).filter((f) => f !== p);
        h[m.id] = x.length ? x : m.keys.filter((f) => pn(f) !== p), d(`${Zs(p)} moved from ${m.label}.`);
      } else
        d("");
      a(h), r(null);
    };
    return window.addEventListener("keydown", o, !0), () => window.removeEventListener("keydown", o, !0);
  }, [l, s, a]), /* @__PURE__ */ e.jsxs("div", { className: "spd-rebind", "data-testid": "key-rebind", children: [
    hn.filter((o) => o.rebindable).map((o) => /* @__PURE__ */ e.jsxs("div", { className: "spd-rebind-row", children: [
      /* @__PURE__ */ e.jsx("span", { children: o.label }),
      /* @__PURE__ */ e.jsx(
        "button",
        {
          className: `spd-btn ${l === o.id ? "spd-btn-accent" : ""}`,
          "aria-label": `Rebind ${o.label}`,
          onClick: () => r(l === o.id ? null : o.id),
          children: l === o.id ? "Press a key…" : Xs(o.id, s).map(Zs).join(" / ")
        }
      )
    ] }, o.id)),
    n && /* @__PURE__ */ e.jsx("div", { className: "spd-hint-line", children: n }),
    /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => {
      a({}), d("");
    }, children: "Reset keys to defaults" })
  ] });
}, Fo = ({
  eng: s,
  state: a,
  hero: l,
  floor: r,
  classDefName: n,
  ready: d,
  modal: o,
  setModal: c,
  setTargetMode: p,
  coopState: m,
  coopLobby: h,
  coopClient: x,
  coopServerUrl: f,
  setCoopServerUrl: D,
  coopConnected: b,
  autoCoopRoomCode: u,
  roomSlotKey: T,
  maxDepth: F,
  testMap: B,
  isDevDebug: O,
  prefs: y,
  setPrefs: $,
  hudLayout: A,
  onHudLayoutChange: R,
  achievements: J,
  history: ne,
  journalTab: q,
  setJournalTab: K,
  abandonAsk: L,
  setAbandonAsk: H,
  asideMark: j,
  markText: W,
  onPutAside: le,
  onBackToAside: U,
  onConfirmAbandon: X,
  onRestart: me,
  onStartSetup: ee,
  titleOpen: M,
  setTitleOpen: Re,
  onPlayUiSound: re,
  descent: Ie,
  onFinishDescent: be,
  arrival: Te,
  lateRun: fe,
  backAfter: oe,
  setBackAfter: Ae,
  relicKey: ke,
  putOff: De,
  setPutOff: Me,
  edgeKey: Pe,
  putOffEdge: Ne,
  setPutOffEdge: Oe,
  levelUpDismissed: Xe,
  setLevelUpDismissed: ue,
  stationId: de,
  onStepPastStation: we,
  challengeId: ve,
  sandboxOpen: Ce,
  setSandboxOpen: ie,
  replayOpen: ce,
  setReplayOpen: Be,
  replayFrames: is,
  partyInspectId: Ue,
  isMate: ze,
  testPanel: He,
  setTestPanel: S,
  testSpec: G,
  setTestSpec: i,
  testPlacement: k,
  setTestPlacement: E,
  coopDiag: _,
  showCoopDiagOverlay: z,
  setShowCoopDiagOverlay: se,
  onRequestCoopSync: I,
  chasmPrompt: g,
  setChasmPrompt: Y,
  showEndModal: We,
  setShowEndModal: ss,
  settlement: Ze,
  bestItem: oa,
  onEndless: da,
  onOpenRoomResults: te,
  onToast: rs,
  onConnectCoop: Ns,
  onDispatchCoopOrLocal: xe,
  onSyncAndSave: he,
  onForceRefresh: Se,
  onFlushSave: us,
  onSetSavesOpen: os,
  onTileClick: Ls,
  sanctuarySlot: xs
}) => {
  const ws = r?.inscription;
  return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
    s && o === "inventory" && /* @__PURE__ */ e.jsx(
      Tr,
      {
        engine: s,
        onOpenSwap: () => c("swap"),
        onClose: () => c("none"),
        onStartThrow: (C) => p({ kind: "throw", itemId: C }),
        onStartZap: (C) => p({ kind: "zap", itemId: C }),
        onCoopCommand: m ? (C) => xe(C, () => {
        }) : void 0,
        onRefresh: () => {
          he(), Se();
        }
      }
    ),
    s && o === "quest" && /* @__PURE__ */ e.jsx(
      Fr,
      {
        engine: s,
        onCoopCommand: m ? (C) => xe(C, () => {
        }) : void 0,
        onClose: () => c("none"),
        onRefresh: () => {
          he(), Se();
        }
      }
    ),
    l && o === "classSelect" && /* @__PURE__ */ e.jsx(
      Or,
      {
        current: l.heroClass,
        challenges: a && Yn(a.config.seed) ? [] : a?.config.challenges,
        difficulty: a?.config.difficulty,
        ascensionLevel: a?.config.ascensionLevel ?? 0,
        maxDepth: a?.config.maxDepth ?? F,
        origin: a?.config.origin,
        aids: a?.config.aids,
        cloak: {
          id: y.heroTint,
          onPick: (C) => $((P) => {
            const ge = { ...P, heroTint: C };
            return wi(ge), ge;
          })
        },
        achievements: J,
        onStartDaily: m ? void 0 : (C) => X(() => me(C, [], Ni(), "normal", 0, 25, !1, !1, {})),
        onStartCode: m ? void 0 : (C, P) => X(() => ee(C, P)),
        onStartWeekly: m ? void 0 : (C) => X(
          () => me(C, ki(mn()), mn(), "normal", 0, 25, !1, !1, {})
        ),
        classOnly: !!m,
        onSelect: (C, P, ge, V, je, Cs, Ss, ca, gs) => {
          m ? xe({ type: "switch_class", heroClass: C }, () => {
          }) : X(
            () => me(C, P, ca, ge, V, je, Cs, Ss, gs)
          );
        },
        onClose: () => c("none")
      }
    ),
    L && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop spd-confirm-backdrop", "data-testid": "abandon-confirm", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-confirm", role: "alertdialog", "aria-modal": "true", "aria-labelledby": "spd-abandon-title", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsx("h3", { id: "spd-abandon-title", children: "Abandon this run?" }) }),
      /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
        "Your ",
        L.className,
        " on floor ",
        L.depth,
        " (level ",
        L.level,
        ") will be lost if you abandon it.",
        " ",
        j ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          "Another run is already set aside (",
          W(j),
          "), and there is room for one."
        ] }) : "Or set it aside, and come back to it from the main menu."
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-confirm-actions", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", autoFocus: !0, onClick: () => H(null), children: "Keep playing" }),
        !j && !m && !B && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-accent",
            "data-testid": "set-aside",
            onClick: () => {
              const C = L.onOk;
              H(null), le(C);
            },
            children: "Set it aside"
          }
        ),
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-danger",
            onClick: () => {
              const C = L.onOk;
              H(null), C();
            },
            children: "Abandon run"
          }
        )
      ] })
    ] }) }),
    m && m.status === "playing" && (() => {
      const C = x?.playerId ?? "", P = m.rush?.drafts[C] ?? [], ge = m.rush ? m.heroOrder.filter((V) => (m.rush.drafts[V]?.length ?? 0) > 0 && !m.heroes[V]?.dead) : [];
      return !m.rush || P.length === 0 && ge.length === 0 ? null : /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-rush-draft", "data-testid": "coop-rush-draft", children: [
        /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsxs("h3", { children: [
          /* @__PURE__ */ e.jsx(w, { name: "sword", size: 20 }),
          " Party Boss Rush: pick your reward (",
          m.rush.stage + 1,
          " of 5)"
        ] }) }),
        P.length > 0 ? /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))" }, children: P.map((V) => {
          const je = qe[V], Cs = {
            id: `draft-${V}`,
            templateId: V,
            name: je.name,
            category: je.category,
            quantity: 1,
            level: 0,
            identified: !0,
            stackable: je.stackable,
            tier: je.tier
          };
          return /* @__PURE__ */ e.jsxs(
            "button",
            {
              className: "spd-item-tile",
              onClick: () => void xe({ type: "rush_pick", templateId: V }, () => {
              }),
              children: [
                /* @__PURE__ */ e.jsx($e, { item: Cs, displayColor: je.color, size: 30 }),
                /* @__PURE__ */ e.jsxs("strong", { children: [
                  je.name,
                  V === "potion_healing" ? " ×3" : V === "scroll_upgrade" ? " ×2" : ""
                ] }),
                /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: je.description })
              ]
            },
            V
          );
        }) }) : /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
          "Waiting for ",
          ge.map((V) => m.heroes[V]?.playerName ?? "a teammate").join(", "),
          " to pick…"
        ] })
      ] }) });
    })(),
    xs,
    Ie && /* @__PURE__ */ e.jsx(Ci, { region: Ie.region, depth: Ie.depth, onDone: be }),
    Te && !Ie && a?.status === "playing" && /* @__PURE__ */ e.jsxs("div", { className: "spd-arrival", role: "status", "data-testid": "arrival-card", children: [
      /* @__PURE__ */ e.jsxs("span", { className: "spd-arrival-kicker", children: [
        "Floor 1 · ",
        Te.region
      ] }),
      /* @__PURE__ */ e.jsx("strong", { className: "spd-arrival-line", children: Si[Te.regionId] ?? "The dark goes on further than your light." }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-arrival-rule", "aria-hidden": "true", children: /* @__PURE__ */ e.jsx(w, { name: "torch", size: 14 }) }),
      /* @__PURE__ */ e.jsx("span", { className: "spd-arrival-goal", children: "Find the stairs down. Keep the flame fed: oil flasks, and the cold sconces on the walls." })
    ] }),
    d && fe && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-confirm", role: "alertdialog", "aria-modal": "true", "aria-label": "Your earlier run has loaded", "data-testid": "late-run", children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsx("h3", { children: "Your earlier run has loaded" }) }),
      /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line", children: [
        "It is on floor ",
        fe.floor,
        ", turn ",
        fe.turn,
        ". Only one of the two can go on. Nothing has been written over it."
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-confirm-actions", children: [
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: fe.drop, children: "Keep the new run" }),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn spd-btn-accent", autoFocus: !0, onClick: fe.use, children: "Go back to it" })
      ] })
    ] }) }),
    d && oe && s && a?.status === "playing" && !M && o === "none" && /* @__PURE__ */ e.jsx($i, { engine: s, mark: oe, onClose: () => Ae(null) }),
    s && a?.status === "playing" && o === "none" && ke && De !== ke && /* @__PURE__ */ e.jsx(
      qr,
      {
        offer: a.hero.relicOffer,
        held: a.hero.runRelics ?? [],
        slots: zn(a.hero),
        onPick: (C, P) => void xe(
          { type: "choose_relic", relicId: C, replaceId: P },
          () => s.chooseRelic(C, P)
        ),
        onLater: () => Me(ke)
      }
    ),
    s && a?.status === "playing" && o === "none" && (!ke || De === ke) && !a.boonOffer?.length && !Ie && a.hero.prepOffer && /* @__PURE__ */ e.jsx(
      Wr,
      {
        offer: a.hero.prepOffer,
        onPick: (C) => void xe({ type: "choose_prep", choice: C }, () => s.choosePrep(C))
      }
    ),
    s && a?.status === "playing" && o === "none" && (!ke || De === ke) && Pe && Ne !== Pe && (() => {
      const { itemId: C, options: P } = a.hero.edgeOffer, ge = [a.hero.equipment.weapon, a.hero.equipment.armor, ...a.hero.inventory].find(
        (V) => V?.id === C
      );
      return /* @__PURE__ */ e.jsx(
        st,
        {
          title: "Choose an edge",
          icon: "spark",
          testId: "edge-draft",
          intro: ge ? `${s.getDisplayName(ge)} can take an edge. It keeps the one you choose for good.` : "Your gear keeps the edge you choose.",
          options: P.flatMap((V) => {
            const je = Ii.get(V);
            return je ? [{ id: V, name: je.name, icon: je.icon, lines: [je.text] }] : [];
          }),
          verb: (V) => `Take ${V}`,
          onChoose: (V) => void xe({ type: "choose_edge", itemId: C, edge: V }, () => s.chooseEdge(C, V)),
          onLater: () => Oe(Pe)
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
      /* @__PURE__ */ e.jsx("div", { className: "spd-inv-grid", style: { gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))" }, children: a.rush.draft.map((C) => {
        const P = qe[C], ge = {
          id: `draft-${C}`,
          templateId: C,
          name: P.name,
          category: P.category,
          quantity: 1,
          level: 0,
          identified: !0,
          stackable: P.stackable,
          tier: P.tier
        };
        return /* @__PURE__ */ e.jsxs(
          "button",
          {
            className: "spd-item-tile",
            onClick: () => {
              s.pickRushDraft(C), he();
            },
            children: [
              /* @__PURE__ */ e.jsx($e, { item: ge, displayColor: P.color, size: 30 }),
              /* @__PURE__ */ e.jsxs("strong", { children: [
                P.name,
                C === "potion_healing" ? " ×3" : C === "scroll_upgrade" ? " ×2" : ""
              ] }),
              /* @__PURE__ */ e.jsx("span", { className: "spd-hint-line", children: P.description })
            ]
          },
          C
        );
      }) })
    ] }) }),
    s && o === "none" && !Xe && (l?.pendingLevelUpChoices?.length ?? 0) > 0 && a?.status === "playing" && /* @__PURE__ */ e.jsx(
      Hr,
      {
        engine: s,
        onChoose: (C) => {
          m ? xe({ type: "spend_talent", talentId: C }, () => {
          }) : (s.chooseLevelUpTalent(C), he());
        },
        onDismiss: () => ue(!0)
      }
    ),
    s && o === "alchemy" && /* @__PURE__ */ e.jsx(
      Dr,
      {
        engine: s,
        onCoopCommand: m ? (C) => xe(C, () => {
        }) : void 0,
        onClose: () => c("none"),
        onRefresh: () => {
          he(), Se();
        }
      }
    ),
    s && o === "shop" && /* @__PURE__ */ e.jsx(
      wr,
      {
        engine: s,
        onCoopCommand: m ? (C) => xe(C, () => {
        }) : void 0,
        onClose: () => c("none"),
        onRefresh: () => {
          he(), Se();
        }
      }
    ),
    s && o === "station" && de && /* @__PURE__ */ e.jsx(
      Rr,
      {
        offer: s.getStationOffer(de),
        onUse: () => void xe(
          { type: "use_station", stationId: de },
          () => s.getFloor().campfires?.some((C) => C.id === de) ? s.tradeAtCampfire(de) : s.activateStation(de)
        ),
        onPast: () => we(de),
        onClose: () => c("none")
      }
    ),
    s && o === "challenge" && ve && /* @__PURE__ */ e.jsx(
      Br,
      {
        engine: s,
        challengeId: ve,
        onClose: () => c("none"),
        onRefresh: () => {
          he(), Se();
        }
      }
    ),
    s && o === "meeting" && (() => {
      const C = s.getAdjacentMeeting();
      return C ? /* @__PURE__ */ e.jsx(
        Qi,
        {
          engine: s,
          meeting: C,
          onClose: () => c("none"),
          onAnswer: (P) => {
            xe({ type: "meeting", choice: P }, () => s.answerMeeting(P)), c("none"), m || (he(), Se());
          }
        }
      ) : null;
    })(),
    s && o === "shrine" && (() => {
      const C = s.getAdjacentShrine();
      return C ? /* @__PURE__ */ e.jsx(
        Er,
        {
          engine: s,
          shrine: C,
          onCoopAccept: m ? (P, ge) => void xe({ type: "use_shrine", shrineId: P, grand: ge }, () => {
          }) : void 0,
          onClose: () => c("none"),
          onRefresh: () => {
            he(), Se();
          }
        }
      ) : null;
    })(),
    s && o === "hero" && /* @__PURE__ */ e.jsx(
      _r,
      {
        engine: s,
        onCoopCommand: m ? (C) => xe(C, () => {
        }) : void 0,
        onClose: () => c("none"),
        onRefresh: () => {
          he(), Se();
        }
      }
    ),
    r && ws?.read && o === "inscription" && /* @__PURE__ */ e.jsx(
      zi,
      {
        floor: r,
        mark: ws,
        onClose: () => c("none"),
        onCodex: () => c("inscriptionCodex")
      }
    ),
    s && (o === "journal" || o === "inscriptionCodex") && /* @__PURE__ */ e.jsx(
      Lr,
      {
        engine: s,
        openInscriptions: o === "inscriptionCodex",
        openTab: q,
        history: ne,
        achievements: J,
        onClose: () => {
          K(void 0), c("none");
        },
        onReplaySeed: m ? void 0 : (C) => X(() => {
          c("none"), ee(C, l?.heroClass);
        })
      }
    ),
    o === "settings" && /* @__PURE__ */ e.jsx(
      yo,
      {
        prefs: y,
        onChange: $,
        onClose: () => c("none"),
        hudLayout: A,
        onHudLayoutChange: R,
        progress: m || B ? void 0 : {
          slotKey: T,
          beforeExport: us,
          beforeImport: () => {
            os(!1);
          },
          onImported: () => window.location.reload(),
          onRefused: () => {
            os(!0);
          }
        }
      }
    ),
    o === "shortcuts" && /* @__PURE__ */ e.jsx(Mr, { bindings: y.keyBindings, onClose: () => c("none") }),
    o === "look" && a && s && /* @__PURE__ */ e.jsx(
      Ti,
      {
        state: a,
        look: s,
        onClose: () => c("none"),
        onWalk: (C, P) => {
          c("none"), Ls(C, P);
        }
      }
    ),
    o === "report" && a && /* @__PURE__ */ e.jsx(Di, { state: a, build: _a, onClose: () => c("pause") }),
    o === "rules" && /* @__PURE__ */ e.jsx(
      Ur,
      {
        discoveredEnemies: a?.discoveredEnemies ?? [],
        chronicle: a?.chronicle,
        onClose: () => c("pause")
      }
    ),
    o === "pause" && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: () => c("none"), "data-testid": "pause-menu", children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-pause", onClick: (C) => C.stopPropagation(), children: [
      /* @__PURE__ */ e.jsx("div", { className: "spd-modal-head", children: /* @__PURE__ */ e.jsx("h3", { children: "Paused" }) }),
      a && /* @__PURE__ */ e.jsxs("p", { className: "spd-hint-line spd-pause-sub", children: [
        n,
        " · Level ",
        a.hero.level,
        " · Floor ",
        Ps(a),
        Gn(y) ? `/${a.config.maxDepth}` : "",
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
              c("none"), ie(!0);
            },
            children: "Training courtyard"
          }
        ),
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn",
            onClick: () => {
              c("none"), Be(!0);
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
              us(), Re(!0), c("none");
            },
            children: "Main menu"
          }
        ),
        !m && a?.status === "playing" && /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-danger",
            onClick: () => X(() => {
              c("none"), me();
            }),
            children: "Abandon run"
          }
        )
      ] }),
      a && !m && sa(a.config) && /* @__PURE__ */ e.jsx(lo, { setup: aa(a.config) }),
      /* @__PURE__ */ e.jsx("p", { className: "spd-hint-line", children: "Your run is saved as you play. Esc resumes." })
    ] }) }),
    Ce && /* @__PURE__ */ e.jsx(io, { heroClass: a?.hero.heroClass ?? "warrior", onClose: () => ie(!1) }),
    ce && a && /* @__PURE__ */ e.jsx(ro, { bundle: Ei(a, is), onClose: () => Be(!1) }),
    o === "coop" && x && /* @__PURE__ */ e.jsx(
      Ki,
      {
        client: x,
        serverUrl: f,
        onServerUrlChange: D,
        connected: b,
        lobby: h,
        defaultRoomCode: u ?? (T.startsWith("room_") ? T.split("_")[1] : void 0),
        onConnect: Ns,
        onClose: () => c("none")
      }
    ),
    o === "trade" && m && x && l && s && /* @__PURE__ */ e.jsx(
      Vi,
      {
        initialTargetId: Ue ?? void 0,
        allies: m.heroOrder.filter((C) => C !== x.playerId && ze(m, x.playerId, C)).map((C) => m.heroes[C]).filter((C) => C && !C.dead && Math.max(Math.abs(C.x - l.x), Math.abs(C.y - l.y)) <= 2),
        items: l.inventory,
        getDisplayName: (C) => s.getDisplayName(C),
        getDisplayColor: (C) => s.getItemDisplayColor(C),
        me: l,
        onHand: (C, P) => {
          const ge = !C.isBot && [0, 1, 2, 3].every((V) => C.quickslots[V] && C.inventory.some((je) => je.id === C.quickslots[V]));
          return xe(
            ge ? { type: "party_ask", kind: "hand", targetHeroId: C.id, itemId: P } : { type: "give_item", targetHeroId: C.id, itemId: P, quick: !0 },
            () => {
            }
          );
        },
        onGive: (C, P, ge) => xe({ type: "give_item", targetHeroId: C, itemId: P, quantity: ge }, () => {
        }),
        onClose: () => c("none")
      }
    ),
    s && O && He && !m && /* @__PURE__ */ e.jsx(
      qi,
      {
        engine: s,
        spec: G,
        onSpec: i,
        placement: k,
        onPlacement: E,
        onRefresh: () => {
          he(), Se();
        },
        onClose: () => {
          S(!1), E(null);
        }
      }
    ),
    s && o === "debug" && O && /* @__PURE__ */ e.jsx(
      zr,
      {
        engine: s,
        onConclude: m ? void 0 : () => {
          c("none"), he(), Se();
        },
        onOpenTestMap: m ? void 0 : () => {
          s.debugLoadTestMap(s.state.currentDepth), S(!0), c("none"), he(), Se();
        },
        coopState: m,
        coopDiag: _,
        showCoopDiagOverlay: z,
        onToggleCoopDiagOverlay: () => se((C) => !C),
        onRequestCoopSync: () => {
          I();
        },
        onClose: () => c("none"),
        onRefresh: () => {
          he(), Se();
        }
      }
    ),
    O && z && m && /* @__PURE__ */ e.jsxs(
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
                onClick: () => se(!1),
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
            _.packetsReceived,
            " eligible=[",
            (m.eligibleHeroIds ?? []).join(","),
            "]"
          ] }),
          m.heroOrder.map((C) => {
            const P = m.heroes[C];
            return P ? /* @__PURE__ */ e.jsxs("div", { style: { color: P.isBot ? "var(--frost-hi)" : "#f8fafc", marginTop: 2 }, children: [
              P.playerName.slice(0, 12),
              " @(",
              P.x,
              ",",
              P.y,
              ") ",
              P.hp,
              "/",
              P.maxHp,
              P.botState ? ` [${P.botState.mode}:${P.botState.objective?.kind ?? "none"} s=${P.botState.stuckCount} rej=${P.botState.rejects ?? 0} pf=${P.botState.pathFails ?? 0}${P.personality ? ` ${P.personality}` : ""}${P.botState.orderId ? " ord" : ""}]` : "",
              P.botState?.lastDecisionReason ? /* @__PURE__ */ e.jsx("div", { style: { opacity: 0.7, paddingLeft: 8 }, children: P.botState.lastDecisionReason.slice(0, 70) }) : null,
              m.intents[C] ? ` ->${m.intents[C].label}` : ""
            ] }, C) : null;
          })
        ]
      }
    ),
    s && g && /* @__PURE__ */ e.jsx("div", { className: "spd-modal-backdrop", onClick: () => Y(!1), children: /* @__PURE__ */ e.jsxs("div", { className: "spd-modal spd-overlay-end", onClick: (C) => C.stopPropagation(), children: [
      /* @__PURE__ */ e.jsxs("h3", { style: { margin: 0, color: "var(--blood-hi)" }, children: [
        /* @__PURE__ */ e.jsx(w, { name: "warning", size: 20 }),
        " Jump into the Chasm?"
      ] }),
      /* @__PURE__ */ e.jsxs("p", { style: { margin: 0, fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: [
        "You are not levitating! Jumping drops you to Floor ",
        Ps(s.state) + 1,
        " for ~35% max HP fall damage and bleeding."
      ] }),
      /* @__PURE__ */ e.jsx("p", { style: { margin: 0, fontSize: "var(--spd-fs-lg)", color: "var(--bone)" }, children: s.previewFall() }),
      /* @__PURE__ */ e.jsxs("div", { className: "spd-action-row", children: [
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "spd-btn spd-btn-danger",
            onClick: () => {
              Y(!1), s.fallIntoChasm(), he();
            },
            children: "Jump Down"
          }
        ),
        /* @__PURE__ */ e.jsx("button", { className: "spd-btn", onClick: () => Y(!1), children: "Cancel" })
      ] })
    ] }) }),
    s && a && !m && a.status === "playing" && a.hasAmulet && !a.ascending && o === "none" && /* @__PURE__ */ e.jsx(
      Gr,
      {
        offer: s.crownOffer(),
        onChoose: (C) => {
          C === "climb" ? s.beginAmuletAscent() : s.claimAmuletVictory(C), he();
        }
      }
    ),
    a && s && a.status === "dead" && !We && !m?.match && !y.reduceMotion && y.animMode !== "instant" && /* @__PURE__ */ e.jsx(Kr, { state: a, onDone: () => ss(!0) }),
    a && s && a.status === "victory" && a.ending && !We && !m?.match && /* @__PURE__ */ e.jsx(
      Qr,
      {
        state: a,
        still: y.reduceMotion || y.animMode === "instant",
        onDone: () => ss(!0)
      }
    ),
    a && s && a.status !== "playing" && We && o === "none" && !m?.match && /* @__PURE__ */ e.jsx(
      eo,
      {
        state: a,
        eng: s,
        settlement: Ze,
        bestItem: oa,
        prefs: y,
        coopState: m,
        coopServerUrl: f,
        aside: j ? { what: W(j), onBack: () => void U() } : void 0,
        onEndless: da,
        onAgain: () => me(a.hero.heroClass),
        onReplay: () => sa(a.config) ? ee(aa(a.config)) : me(a.hero.heroClass, a.config.challenges, a.config.seed),
        onPractice: (C) => me(a.hero.heroClass, [], void 0, a.config.difficulty, 0, 25, !1, !1, {
          practice: C
        }),
        onNewRun: () => c("classSelect"),
        onJournal: () => c("journal"),
        onOpenRoomResults: te ? () => {
          ss(!1), te();
        } : void 0,
        onToast: rs
      }
    )
  ] });
};
export {
  Fo as PromptHost
};
