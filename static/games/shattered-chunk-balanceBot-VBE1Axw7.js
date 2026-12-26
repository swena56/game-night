import { dP as $e, cE as je, dJ as X, dQ as ze, dR as Ke, ah as Ne, dS as Ve, dT as Qe, dU as be, dV as Xe, dW as M, dX as Ye, dY as ne, dZ as C, dx as pe, db as B, d_ as Je, d$ as xe, dO as Ze, e0 as et, e1 as tt, e2 as nt, e3 as Le, e4 as ot, dj as Be, e5 as it, e6 as st, e7 as rt, af as Oe, e8 as at, e9 as ct, H as lt, ea as me, eb as dt, ec as ft, ed as ut, aM as pt, ee as ht, ef as yt, eg as mt, au as xt, eh as gt } from "./shattered-chunk-gameNightEntry-CPinhfWG.js";
const vt = /* @__PURE__ */ new Set([
  "wand_magic_missile",
  "wand_fireblast",
  "wand_frost",
  "wand_lightning",
  "wand_disintegration",
  "wand_blast_wave",
  "wand_corruption",
  "wand_regrowth",
  "wand_tides",
  "wand_briars",
  "wand_dawn",
  "wand_hush",
  "mages_staff",
  // the Thornstalker's bow (endless arrows) and the Lampbearer's psalter bolt are their classes' ranged attacks: a
  // harness that never fires them measures those classes without their main weapon
  "spirit_bow",
  "holy_tome"
]), wt = /* @__PURE__ */ new Set(["seed_firebloom", "seed_icecap", "seed_sorrowmoss", "seed_earthroot", "seed_swiftthistle", "seed_dreamleaf", "seed_gritwort", "seed_hushbell"]), _t = ["scroll_teleport", "potion_invisibility", "scroll_terror", "scroll_lullaby", "potion_shielding", "potion_dusk", "scroll_stillness", "potion_stoneblood"], kt = /* @__PURE__ */ new Set(["potion_liquid_flame", "potion_frost", "potion_toxic_gas"]), It = [[1, 0], [-1, 0], [0, 1], [0, -1]], Q = (i, u) => u.identified || i.state.identifiedTemplates.includes(u.templateId), O = (i, u) => i[u] = (i[u] ?? 0) + 1, St = (i) => i.heroClass === "cleric" && i.shield < 2 + i.level / 2;
function ae(i, u) {
  if (i.cursed && i.cursedKnown) return -99;
  const v = Math.max(0, (i.strReq ?? 10) - u) * 3;
  return i.category === "weapon" ? ((i.minDmg ?? 1) + (i.maxDmg ?? 4)) / 2 + i.level * 1.5 - v : i.category === "armor" ? (i.maxDr ?? 0) + i.level * (i.tier ?? 1) - v : 0;
}
function bt(i, u, v, l) {
  const w = i.width, P = new Uint8Array(w * i.height), p = [v * w + u];
  P[p[0]] = 1;
  let m = null;
  for (; p.length; ) {
    const T = p.pop(), n = T % w, h = T / w | 0;
    if (!l.has(T)) {
      const g = Math.hypot(n - i.exit.x, h - i.exit.y);
      (!m || g < m.d) && (m = { x: n, y: h, d: g });
    }
    for (let g = -1; g <= 1; g++)
      for (let k = -1; k <= 1; k++) {
        const f = n + k, E = h + g;
        if (f < 0 || E < 0 || f >= w || E >= i.height) continue;
        const R = E * w + f;
        P[R] || !pe(i.tiles[R].type, !1) || (P[R] = 1, p.push(R));
      }
  }
  return m;
}
function* Dt(i, u, v, l = {}) {
  const w = l.policy === "strong", P = l.maxDepth ?? 25, p = l.maxTurns ?? 2e4, m = l.floorTurns ?? 700, T = l.unlocks === "all" ? $e() : null, n = l.engine ?? new je({
    seed: i,
    difficulty: v,
    heroClass: u,
    maxDepth: P,
    ascensionLevel: l.ascension ?? 0,
    ...T ? { unlockedBoons: T.boons, unlockedRelics: T.relics, unlockedEncounters: T.encounters, unlockedKits: T.kits, altKit: !0 } : {}
  });
  n.confirmDangers = !1;
  const h = {}, g = {}, k = /* @__PURE__ */ new Set(), f = (y, e) => {
    const c = y.templateId, H = n.useItem(y.id, e);
    return H && O(g, c), H;
  }, E = (y, e, c) => {
    const H = y.templateId, b = n.zapItem(y.id, e, c);
    return b && O(g, H), b;
  }, R = (y, e, c) => {
    const H = y.templateId, b = n.throwItem(y.id, e, c);
    return b && O(g, H), b;
  };
  n.state.boonOffer?.length && n.chooseStartBoon(n.state.boonOffer[0]);
  const F = () => n.state.hero.inventory.filter((y) => y.templateId === "iron_key" && (y.keyDepth === void 0 || y.keyDepth === n.state.currentDepth)).reduce((y, e) => y + e.quantity, 0);
  let W = 0, J = 1;
  const ge = [];
  let ce = X(n.state.hero), $ = { dmg0: n.state.hero.damageTaken, oil: 0, heals0: 0, refills0: 0 };
  const oe = (y) => Object.entries(g).reduce((e, [c, H]) => e + (y(c) ? H : 0), 0), ie = (y) => {
    const e = n.state.hero, c = oe((b) => b === "potion_healing"), H = oe((b) => b.startsWith("oil_flask"));
    ge.push({
      depth: J,
      turns: n.state.turn - W,
      damageTaken: e.damageTaken - $.dmg0,
      heals: c - $.heals0,
      oilBurned: Math.round($.oil),
      refills: H - $.refills0,
      inventory: e.inventory.length,
      gear: Math.round((e.equipment.weapon ? ae(e.equipment.weapon, e.strength) : 0) + (e.equipment.armor ? ae(e.equipment.armor, e.strength) : 0)),
      hpPct: +(Math.max(0, e.hp) / Math.max(1, e.maxHp)).toFixed(2),
      level: e.level,
      died: y
    }), $ = { dmg0: e.damageTaken, oil: 0, heals0: c, refills0: H };
  };
  let r = !1, S = 0, G = /* @__PURE__ */ new Set(), A = null, se = 0;
  const z = () => n.state.turn - W > m * 4;
  let re = null;
  const he = (y, e) => C(n.getFloor(), y, e)?.type === B.Lava && n.state.hero.equipment.armor?.glyph !== "brimstone", ve = (y) => y.some((e) => he(e.x, e.y));
  let Z = null;
  const Te = (y, e) => (C(n.getFloor(), y, e)?.toxicGas ?? 0) > 0.35, le = (y) => {
    Te(n.state.hero.x, n.state.hero.y) && (Z = { x: y.x, y: y.y });
  }, we = (y) => {
    const e = n.getFloor();
    return y.filter((H) => (C(e, H.x, H.y)?.toxicGas ?? 0) > 0.8).length * Math.max(1, Math.round(1 + e.depth * 0.4)) >= n.state.hero.hp / 2;
  };
  let Ae = 0, _e;
  const de = /* @__PURE__ */ new Map();
  for (let y = 0; y < p * 3 && n.state.status === "playing" && n.state.turn < p && (yield, n.state.status === "playing"); y++) {
    l.onStep?.(n);
    const e = n.state.hero, c = n.getFloor();
    if (n.freeSlots() <= 1) {
      const t = ze(e, n.evalCtx);
      t.length && n.salvageItems(t);
    }
    for (const t of n.groundItemsHere()) {
      if (n.freeSlots() > 0 || !Ke(e, t, n.evalCtx)) continue;
      const o = Ne(e, n.evalCtx);
      o && n.swapGroundItem(t.id, o.id, "salvage");
    }
    const H = X(e);
    H < ce && ($.oil += ce - H), ce = H, c.depth !== J && (ie(!1), J = c.depth, A = null, Z = null, W = n.state.turn, G = /* @__PURE__ */ new Set());
    for (const t of e.inventory)
      k.has(t.id) || (k.add(t.id), O(h, t.templateId));
    if (e.relicOffer?.length && n.chooseRelic(Ve(e.relicOffer) ?? ""), e.prepOffer && n.choosePrep(Qe(e)), e.edgeOffer) {
      const t = be(e.edgeOffer.options);
      (!t || !n.chooseEdge(e.edgeOffer.itemId, t)) && n.declineEdge();
    }
    if (n.state.hasAmulet) {
      n.claimAmuletVictory();
      break;
    }
    const b = n.state.turn, Pe = F(), j = n.getVisibleEnemies().filter((t) => !t.isAlly && t.hp > 0), d = Xe(j).filter((t) => (de.get(t.id) ?? 0) < 12 || M(e.x, e.y, t.x, t.y) <= 1).sort((t, o) => Math.max(Math.abs(t.x - e.x), Math.abs(t.y - e.y)) - Math.max(Math.abs(o.x - e.x), Math.abs(o.y - e.y)))[0];
    if (l.policy === "rogue" && e.heroClass === "rogue" && X(e) > 0) {
      const o = d && M(e.x, e.y, d.x, d.y) <= 1 && (d.aiState === "sleeping" || !d.alerted) && !Ye(c, e.x, e.y) ? "doused" : "bright";
      (e.torchStance ?? "bright") !== o && n.setTorchStance(o) && O(g, `torch_${o}`);
    }
    if (he(e.x, e.y) || (re = null), re) {
      const t = ne(c, e.x, e.y, re.x, re.y, { avoidHazards: !0, allowGoalOccupied: !0 });
      if (t.length > 0 && n.moveOrAct(t[0].x - e.x, t[0].y - e.y), n.state.turn !== b) continue;
    }
    if ((!Te(e.x, e.y) || C(c, e.x, e.y).fire > 0) && (Z = null), Z) {
      const t = e.hp < e.maxHp * 0.35 && e.inventory.find((a) => a.templateId === "potion_healing" && Q(n, a));
      if (t && f(t)) continue;
      const o = n.planPathTo(Z.x, Z.y);
      if (o.length > 0 && n.moveOrAct(o[0].x - e.x, o[0].y - e.y), n.state.turn !== b) continue;
      Z = null;
    }
    if (n.isHeroInHazard() && n.escapeHazard() && n.state.turn !== b) continue;
    const fe = C(c, e.x, e.y);
    if (fe && (fe.toxicGas > 0.2 || fe.fire > 0)) {
      let t = null;
      for (let o = -1; o <= 1; o++)
        for (let a = -1; a <= 1; a++) {
          if (!a && !o) continue;
          const s = C(c, e.x + a, e.y + o);
          if (!s || !pe(s.type, !1) || s.type === B.Lava || s.type === B.Chasm || Je(c, e.x, e.y, a, o) || c.enemies.some((I) => I.hp > 0 && I.x === e.x + a && I.y === e.y + o)) continue;
          const x = s.toxicGas + (s.fire > 0 ? 5 : 0);
          (!t || x < t.v) && (t = { dx: a, dy: o, v: x });
        }
      if (t && t.v < fe.toxicGas + (fe.fire > 0 ? 5 : 0) && (n.moveOrAct(t.dx, t.dy), n.state.turn !== b))
        continue;
    }
    if (e.hp < e.maxHp * 0.35 || w && n.getDotForecast().lethal) {
      const t = e.inventory.find((o) => o.templateId === "potion_healing" && Q(n, o));
      if (t && f(t)) continue;
      if (d) {
        const o = e.inventory.find((s) => _t.includes(s.templateId) && Q(n, s));
        if (o && f(o)) continue;
        const a = e.inventory.find((s) => s.category === "potion" && !Q(n, s));
        if (a && f(a)) continue;
      }
    }
    if (d && !d.anchored && d.aiState === "hunting" && M(d.x, d.y, e.x, e.y) <= 2 && St(e)) {
      const t = e.inventory.find((o) => o.templateId === "holy_tome" && (o.charges ?? 0) > 0);
      if (t && E(t, e.x, e.y)) continue;
    }
    if (X(e) <= xe) {
      const t = e.inventory.find((a) => a.category === "fuel");
      if (t && f(t)) continue;
      const o = e.inventory.find((a) => a.category === "food");
      if (!t && o && j.length === 0 && X(e) <= Ze && et(e) < tt && n.renderFood(o.id)) continue;
      if (!t && j.length === 0 && !z()) {
        const a = (c.sconces ?? []).filter((s) => !s.lit && C(c, s.fx, s.fy)?.explored).sort((s, x) => +(x.id === _e) - +(s.id === _e) || M(e.x, e.y, s.fx, s.fy) - M(e.x, e.y, x.fx, x.fy)).find((s) => {
          if (e.x === s.fx && e.y === s.fy) return !0;
          const x = n.planPathTo(s.fx, s.fy);
          return x.length > 0 && !ve(x) && !we(x);
        });
        if (_e = a?.id, a)
          if (e.x === a.fx && e.y === a.fy) {
            if (n.moveOrAct(a.x - e.x, a.y - e.y), n.state.turn !== b) continue;
          } else {
            const s = n.planPathTo(a.fx, a.fy);
            if (s.length > 0 && (n.moveOrAct(s[0].x - e.x, s[0].y - e.y), le({ x: a.fx, y: a.fy }), n.state.turn !== b))
              continue;
          }
      }
    }
    if (j.length === 0 && e.hp < e.maxHp * 0.6) {
      const t = e.inventory.find((o) => o.category === "food" && o.templateId !== "mystery_meat");
      if (t && f(t)) continue;
    }
    if (j.length === 0 && nt(e)) {
      const t = e.inventory.find((o) => o.category === "food" && o.templateId !== "mystery_meat") ?? (Le(e) ? e.inventory.find((o) => o.templateId === "mystery_meat") : void 0);
      if (t && f(t)) continue;
    }
    {
      const t = /* @__PURE__ */ new Set(), o = c.enemies.filter((a) => a.hp > 0 && !a.isAlly && a.windup && (j.includes(a) || a.isBoss));
      for (const a of o) for (const s of a.windup?.tiles ?? []) t.add(s.y * c.width + s.x);
      if (!l.ignoreMarks && t.has(e.y * c.width + e.x)) {
        const a = o.find((I) => I.windup?.tiles.some((L) => L.x === e.x && L.y === e.y));
        let s = null;
        for (let I = -1; I <= 1; I++)
          for (let L = -1; L <= 1; L++) {
            if (!L && !I) continue;
            const _ = e.x + L, N = e.y + I;
            if (t.has(N * c.width + _)) continue;
            const D = C(c, _, N);
            if (!D || !pe(D.type, !1) || D.type === B.Lava || D.type === B.Chasm || D.toxicGas > 0.2 || D.fire > 0 || c.enemies.some((Se) => Se.hp > 0 && Se.x === _ && Se.y === N)) continue;
            const te = a ? M(_, N, a.x, a.y) : 0;
            (!s || te < s.d) && (s = { dx: L, dy: I, d: te });
          }
        const x = s ? null : ot(c, e, o.flatMap((I) => I.windup?.tiles ?? []));
        if (x?.length && (s = { dx: x[0].x - e.x, dy: x[0].y - e.y, d: 0 }), s && (n.moveOrAct(s.dx, s.dy), n.state.turn !== b))
          continue;
      }
    }
    const ke = (t) => t.kind === "evil_eye" || t.kind === "vaelor", Y = j.find((t) => (t.isBoss || ke(t)) && t.pumpedUp >= 1 && M(t.x, t.y, e.x, e.y) <= (ke(t) ? 7 : 3));
    if (Y) {
      let t = null;
      for (let o = -1; o <= 1; o++)
        for (let a = -1; a <= 1; a++) {
          if (!a && !o) continue;
          const s = C(c, e.x + a, e.y + o);
          if (!s || !pe(s.type, !1) || s.type === B.Lava || s.type === B.Chasm || s.toxicGas > 0.2 || s.fire > 0 || c.enemies.some((_) => _.hp > 0 && _.x === e.x + a && _.y === e.y + o)) continue;
          const x = M(e.x + a, e.y + o, Y.x, Y.y), I = ke(Y) && !Be(c, Y.x, Y.y, e.x + a, e.y + o, 8), L = x + (I ? 100 : 0);
          (I || x > M(e.x, e.y, Y.x, Y.y)) && (!t || L > t.d) && (t = { dx: a, dy: o, d: L });
        }
      if (t && (n.moveOrAct(t.dx, t.dy), n.state.turn !== b))
        continue;
    }
    if (d?.kind === "ironclad_colossus") {
      const t = c.tiles.findIndex((o) => o.type === B.PylonActive);
      if (t >= 0) {
        const o = t % c.width, a = t / c.width | 0;
        if (M(e.x, e.y, o, a) <= 1) n.moveOrAct(o - e.x, a - e.y);
        else {
          const s = ne(c, e.x, e.y, o, a, { avoidHazards: !1, allowGoalOccupied: !0 });
          s.length > 0 && n.moveOrAct(s[0].x - e.x, s[0].y - e.y);
        }
        if (n.state.turn !== b) continue;
      }
    }
    if (d) {
      const t = M(e.x, e.y, d.x, d.y);
      if ((w || e.heroClass === "duelist" || l.policy === "rogue" && e.heroClass === "rogue") && e.weaponCharges > 0 && d.aiState === "hunting" && t <= n.getWeaponArtInfo().range && n.useWeaponArt(d.x, d.y)) {
        O(g, "weapon_art");
        continue;
      }
      if (t <= 2 && !e.statuses.some((s) => s.kind === "invisibility")) {
        const s = e.inventory.find((x) => x.templateId === "cloak_of_shadows" && (x.charges ?? 0) > 0);
        if (s && f(s)) continue;
      }
      const o = e.statuses.some((s) => s.kind === "invisibility" && s.source === "cloak");
      if (Be(c, e.x, e.y, d.x, d.y) && it(c, e.x, e.y, d.x, d.y) && t <= 6 && !o) {
        const s = [
          ...e.inventory.filter((_) => (_.category === "wand" || _.templateId === "mages_staff") && (_.charges ?? 0) > 0),
          ...e.equipment.weapon?.templateId === "mages_staff" && (e.equipment.weapon.charges ?? 0) > 0 ? [e.equipment.weapon] : []
        ], x = s.find(
          (_) => vt.has(_.templateId) && !(_.templateId === "wand_fireblast" && t <= 2) && !(_.templateId === "wand_lightning" && st(c, e.x, e.y, d.x, d.y))
        );
        if (x && E(x, d.x, d.y)) continue;
        const I = s.find((_) => _.templateId === "wand_warding"), L = c.enemies.some((_) => _.isAlly && _.kind === "arcane_ward" && _.hp > 0);
        if (I && t >= 2 && !L) {
          const _ = e.x + Math.sign(d.x - e.x), N = e.y + Math.sign(d.y - e.y), D = C(c, _, N);
          if (D && pe(D.type, !1) && !n.getEnemyAt(_, N) && E(I, _, N)) continue;
        }
        if (t >= 2) {
          const _ = e.inventory.find((te) => kt.has(te.templateId) && Q(n, te) && t >= 3);
          if (_ && R(_, d.x, d.y)) continue;
          const N = e.inventory.find((te) => wt.has(te.templateId) && (w || t >= 3));
          if (N && R(N, d.x, d.y)) continue;
          const D = n.getQuickThrowOption();
          if (D && D.enemy.id === d.id && D.item.templateId !== "smoke_bomb" && R(D.item, d.x, d.y)) continue;
        }
      }
      if (e.statuses.some((s) => s.kind === "poison" || s.kind === "burning" || s.kind === "bleeding") && e.hp < e.maxHp * 0.6) {
        const s = e.inventory.find((x) => x.templateId === "seed_dreamleaf");
        if (s && f(s)) continue;
      }
      if (t <= 1 && e.hp < e.maxHp * 0.7) {
        const s = e.inventory.find((I) => I.templateId === "seed_earthroot");
        if (s && f(s)) continue;
        const x = !e.artifactBreath && e.inventory.find((I) => (I.templateId === "artifact_votive" && X(e) > xe * 2 || I.templateId === "artifact_tidestone") && (I.charges ?? 0) > 0);
        if (x && f(x)) continue;
      }
      if (e.statuses.some((s) => s.kind === "poison" || s.kind === "burning" || s.kind === "corrosion")) {
        const s = e.inventory.find((x) => x.templateId === "potion_undertow");
        if (s && f(s)) continue;
      }
    }
    if (d ? A = M(e.x, e.y, d.x, d.y) > 1 ? { x: d.x, y: d.y, ttl: 12 } : null : A && (A.ttl-- <= 0 || A.x === e.x && A.y === e.y) && (A = null), !d && A) {
      const t = n.planPathTo(A.x, A.y);
      if (t.length > 0 && t.length <= A.ttl + 1 && (n.moveOrAct(t[0].x - e.x, t[0].y - e.y), n.state.turn !== b))
        continue;
      A = null;
    }
    se = d ? se + 1 : 0;
    const ue = d && se > 60 ? j.find((t) => j.some((o) => o.summonerId === t.id)) : void 0;
    if (ue && M(e.x, e.y, ue.x, ue.y) > 1) {
      const t = n.planPathTo(ue.x, ue.y);
      if (t.length > 0 && !n.getEnemyAt(t[0].x, t[0].y) && (n.moveOrAct(t[0].x - e.x, t[0].y - e.y), n.state.turn !== b))
        continue;
    }
    if (d) {
      const t = Math.sign(d.x - e.x), o = Math.sign(d.y - e.y);
      if (Math.max(Math.abs(d.x - e.x), Math.abs(d.y - e.y)) <= 1) {
        if (rt(n.getFloor(), e.x, e.y, d, n.state.turn) && e.hp > e.maxHp * 0.3 && n.kickAt(d.x, d.y)) continue;
        n.moveOrAct(t, o);
      } else {
        const a = n.planPathTo(d.x, d.y);
        a.length > 14 && de.set(d.id, (de.get(d.id) ?? 0) + 1), !l.ignoreMarks && a.length > 0 && j.some((x) => x.isBoss && x.windup?.tiles.some((I) => I.x === a[0].x && I.y === a[0].y)) ? n.waitTurn() : a.length > 0 ? n.moveOrAct(a[0].x - e.x, a[0].y - e.y) : (de.set(d.id, (de.get(d.id) ?? 0) + 1), n.waitTurn());
      }
      n.state.turn === b && n.waitTurn();
      continue;
    }
    if (qt(n, g, l.shopPlan) || Pt(n, f)) continue;
    const Ee = e.strength, He = e.inventory.find(
      (t) => (t.category === "weapon" || t.category === "armor") && ae(t, Ee) > (e.equipment[t.category] ? ae(e.equipment[t.category], Ee) : -1) + 0.5
    );
    if (He && f(He)) continue;
    if (!e.equipment.ring) {
      const t = e.inventory.find((o) => o.category === "ring" && !(o.cursed && o.cursedKnown));
      if (t && f(t)) continue;
    }
    if (Oe(e) < 60) {
      const t = e.inventory.find((o) => o.templateId === "potion_lanternwine" || o.templateId === "seed_hushbell");
      if (t && f(t)) continue;
    }
    const Me = e.inventory.find((t) => t.templateId === "scroll_rekindling");
    if (Me && e.inventory.some((t) => t.category === "wand" && t.charges === 0) && f(Me)) continue;
    const qe = e.inventory.find((t) => t.templateId === "seed_lanternmoss");
    if (qe && !c.enemies.some((t) => t.hp > 0 && !t.isAlly && c.tiles[t.y * c.width + t.x].visible) && f(qe)) continue;
    const Ce = e.inventory.find((t) => t.templateId === "seed_sungrass");
    if (Ce && e.hp < e.maxHp * 0.6 && f(Ce)) continue;
    if (F() > 0) {
      let t = null;
      for (let o = 0; o < c.tiles.length && !t; o++)
        c.tiles[o].type === B.DoorLocked && c.tiles[o].explored && (t = { x: o % c.width, y: o / c.width | 0 });
      if (t) {
        if (M(e.x, e.y, t.x, t.y) <= 1)
          n.moveOrAct(t.x - e.x, t.y - e.y);
        else {
          const o = ne(c, e.x, e.y, t.x, t.y, { avoidHazards: !0, allowGoalOccupied: !0 });
          o.length > 1 && (n.moveOrAct(o[0].x - e.x, o[0].y - e.y), le(t));
        }
        if (F() < Pe && O(g, "iron_key"), n.state.turn !== b) continue;
      }
    }
    const Fe = e.inventory.find((t) => t.templateId === "potion_strength" && Q(n, t));
    if (Fe && f(Fe)) continue;
    const De = e.inventory.find((t) => t.templateId === "scroll_enchantment" && Q(n, t));
    if (De && e.equipment.weapon && !e.equipment.weapon.enchant && f(De)) continue;
    const Re = e.inventory.find((t) => t.templateId === "scroll_upgrade" && Q(n, t));
    if (Re && e.equipment.weapon && f(Re, (e.equipment.armor && e.equipment.armor.level < e.equipment.weapon.level ? e.equipment.armor : e.equipment.weapon).id)) continue;
    const Ge = e.inventory.find((t) => (t.category === "potion" || t.category === "scroll") && !Q(n, t));
    if (Ge && e.hp > e.maxHp * 0.6 && f(Ge)) continue;
    if (!(c.breathing !== void 0 && C(c, e.x, e.y)?.roomId === c.breathing.roomId) && e.hp < e.maxHp * (w ? 1 : 0.9) && X(e) > 70 && !Le(e)) {
      const t = n.mendHere();
      if (e.hp < t.upTo && n.restUntilHealed(120) > 0) continue;
      if (e.hp < e.maxHp * 0.85 && t.held === "line" && at(c, e) > 0 && !z() && n.state.turn > Ae) {
        const o = Ot(n, 24);
        if (o && Tt(n, o)) {
          le(o);
          continue;
        }
        o || (Ae = n.state.turn + 60);
      }
    }
    const We = !!C(c, c.exit.x, c.exit.y)?.explored, ye = n.state.turn - W < m || !We && !z() ? n.findAutoExploreTarget() : null, Ie = C(c, e.x, e.y);
    if (!ye && Ie?.type === B.StairsDown && !n.isOnPerilousStairs() && n.useStairs())
      continue;
    let V = ye ?? c.exit, U = n.planPathTo(V.x, V.y);
    if (U.length === 0 && (U = ne(c, e.x, e.y, V.x, V.y, { avoidHazards: !1, allowGoalOccupied: !0 })), ye && (ve(U) || we(U))) {
      const t = ne(c, e.x, e.y, c.exit.x, c.exit.y, { avoidHazards: !0, allowGoalOccupied: !0 });
      if (Ie?.type === B.StairsDown && !n.isOnPerilousStairs() && n.useStairs()) continue;
      t.length > 0 && !ve(t) && !we(t) && (V = c.exit, U = t);
    }
    const ee = z() && c.breathing && c.rooms[c.breathing.roomId];
    if (ee && U.length > 0) {
      const t = /* @__PURE__ */ new Map();
      for (let o = ee.y; o < ee.y + ee.h; o++) for (let a = ee.x; a < ee.x + ee.w; a++) t.set(o * c.width + a, 10);
      U = ne(c, e.x, e.y, V.x, V.y, { avoidHazards: !0, allowGoalOccupied: !0, extraCost: t });
    }
    if (U.length > 0)
      he(U[0].x, U[0].y) && (re = V), n.moveOrAct(U[0].x - e.x, U[0].y - e.y), le(V);
    else if (!ye && Ie?.type === B.StairsDown)
      n.useStairs();
    else {
      if (It.some(([a, s]) => C(c, e.x + a, e.y + s)?.type === B.Chasm) && !ct(c, e.x, e.y) && n.fallIntoChasm()) continue;
      const o = bt(c, e.x, e.y, G);
      if (o && (o.x !== e.x || o.y !== e.y)) {
        const a = ne(c, e.x, e.y, o.x, o.y, { avoidHazards: !1 });
        a.length > 0 && he(a[0].x, a[0].y) && (re = o), a.length > 0 ? (n.moveOrAct(a[0].x - e.x, a[0].y - e.y), le(o)) : G.add(o.y * c.width + o.x);
      } else {
        for (let a = -4; a <= 4; a++)
          for (let s = -4; s <= 4; s++) G.add((e.y + a) * c.width + e.x + s);
        n.searchArea();
      }
    }
    if (F() < Pe && O(g, "iron_key"), n.state.turn === b) {
      if (S++, n.waitTurn(), S > 400) {
        r = !0;
        break;
      }
    } else
      S = 0;
  }
  ie(n.state.status === "dead");
  const q = n.state;
  return l.trace && console.log(q.log.slice(-25).map((y) => y.text).join(`
`)), {
    seed: i,
    heroClass: u,
    subclass: q.hero.subclass !== "none" ? q.hero.subclass : void 0,
    difficulty: v,
    won: q.status === "victory",
    deepest: q.hero.deepestFloor,
    diedOn: q.status === "dead" ? q.currentDepth : null,
    cause: q.status === "dead" ? q.causeOfDeath || "unknown" : null,
    turns: q.turn,
    stuck: r,
    damageDealt: q.hero.damageDealt,
    damageTaken: q.hero.damageTaken,
    healingConsumed: q.runStats?.healingConsumed ?? 0,
    torchOilUsed: q.runStats?.torchOilUsed ?? 0,
    relics: q.hero.runRelics ? [...q.hero.runRelics] : [],
    picked: h,
    used: g,
    floors: ge
  };
}
function Ot(i, u) {
  const v = i.getFloor(), { x: l, y: w } = i.state.hero, P = [
    ...(v.sconces ?? []).map((p) => ({ x: p.fx, y: p.fy, ...p.lit ? {} : { cold: { x: p.x, y: p.y } } })),
    ...(v.campfires ?? []).map((p) => ({ x: p.x, y: p.y }))
  ].filter((p) => C(v, p.x, p.y)?.explored && M(l, w, p.x, p.y) <= u).sort((p, m) => M(l, w, p.x, p.y) - M(l, w, m.x, m.y));
  for (const p of P.slice(0, 3)) {
    if (l === p.x && w === p.y) return p;
    const m = i.planPathTo(p.x, p.y);
    if (m.length > 0 && m.length <= u) return p;
  }
  return null;
}
function Tt(i, u) {
  const v = i.state.turn, l = i.state.hero;
  if (l.x === u.x && l.y === u.y) {
    if (!u.cold) return !1;
    i.moveOrAct(u.cold.x - l.x, u.cold.y - l.y);
  } else {
    const w = i.planPathTo(u.x, u.y);
    if (w.length === 0) return !1;
    i.moveOrAct(w[0].x - l.x, w[0].y - l.y);
  }
  return i.state.turn !== v;
}
const At = 45;
function Pt(i, u) {
  const v = i.state.hero;
  if (Oe(v) >= At || (v.sanityWard ?? 0) > 0) return !1;
  const l = v.inventory.find((P) => P.templateId === "wick_cordial");
  if (l) return u(l);
  const w = X(v) < xe ? v.inventory.find((P) => P.templateId === "vigil_candle") : void 0;
  return !!(w && !i.getFloor().flares?.some((P) => P.candle && M(P.x, P.y, v.x, v.y) <= 3) && u(w));
}
const Et = [
  [["potion_healing"], 4],
  [["oil_flask", "oil_flask_large"], 3],
  [["ration", "meat_pie", "honeyed_stew"], 3]
], Ht = { balanced: 0, supplies: 2, forge: -1, wares: 0, hoard: 0 }, K = 110;
function Mt(i, u, v = "balanced") {
  const l = i.state.hero, w = v === "balanced" || v === "forge" || v === "supplies", P = l.inventory.filter((h) => (h.category === "weapon" || h.category === "armor" || h.category === "ring") && ae(h, l.strength) <= (l.equipment[h.category] ? ae(l.equipment[h.category], l.strength) : -1)), p = /* @__PURE__ */ new Set([...ze(l, i.evalCtx), ...P.filter((h) => !h.locked && !h.favorite && h.id !== l.equipment.ring?.id).map((h) => h.id)]);
  for (const h of p) i.sellItems([h], !1).ok && O(u, "sold");
  const m = () => i.getFloor().shopItems, T = (h, g) => {
    const k = m().findIndex((F) => h(F.item.templateId) && F.price <= l.gold - g);
    if (k < 0) return !1;
    const { id: f, templateId: E } = m()[k].item, R = i.freeSlots() <= 0 ? Ne(l, i.evalCtx)?.id : void 0;
    return !i.buyShopItem(k, f) && !(R && i.buyShopItem(k, f, R)) ? !1 : (O(u, `shop:${E}`), !0);
  }, n = (h, g, k = 0) => {
    const f = g ? i.getShopServices().find((E) => E.id === h) : void 0;
    f && f.from !== null && !f.sanity && f.from <= l.gold - k && i.useShopService({ service: h, price: f.from }) && O(u, `service:${h}`);
  };
  n("alms", !0), n("mend", l.hp < l.maxHp * 0.55), n("steady", Oe(l) < 60), n("refuel", X(l) < xe * 1.5);
  for (const [h, g] of Et) {
    const k = () => l.inventory.filter((f) => h.includes(f.templateId)).reduce((f, E) => f + E.quantity, 0);
    for (; k() < g + Ht[v] && T((f) => h.includes(f), 0); ) ;
  }
  if (v !== "hoard") {
    if (v === "supplies") {
      const h = (g) => l.inventory.some((k) => k.templateId === g);
      for (const g of ["wick_cordial", "vigil_candle", "potion_shielding"]) h(g) || T((k) => k === g, 0);
    }
    for (let h = 0; h < 24; h++) {
      const g = m().findIndex((r) => {
        const S = r.item.category;
        if (S !== "weapon" && S !== "armor" || r.price > l.gold - K) return !1;
        const G = i.evaluateItem(r.item);
        return !r.item.cursed && G.verdict === "upgrade" && G.ratio > 1.2;
      });
      if (g >= 0) {
        const r = m()[g].item;
        if (i.buyShopItem(g, r.id)) {
          i.equipItem(r.id), O(u, "shop:gear");
          return;
        }
      }
      if (T((r) => r === "potion_strength" || r === "scroll_upgrade" || r === "pack_strap", K)) continue;
      const k = i.getShopServices(), f = k.find((r) => r.id === "identify")?.targets.find((r) => r.worn);
      if (f && f.price <= l.gold - K && i.useShopService({ service: "identify", itemId: f.item.id, price: f.price })) continue;
      const E = k.find((r) => r.id === "uncurse")?.targets.find((r) => r.worn);
      if (E && E.price <= l.gold && i.useShopService({ service: "uncurse", itemId: E.item.id, price: E.price })) continue;
      const R = /* @__PURE__ */ new Set(["spirit_bow", "holy_tome"]), F = k.find((r) => r.id === "temper")?.targets.filter((r) => !r.refusal && (r.worn || R.has(r.item.templateId))).sort((r, S) => r.price - S.price)[0], W = k.find((r) => r.id === "enchant")?.targets.find((r) => r.worn && !r.refusal && !(r.item.category === "armor" ? r.item.glyph : r.item.enchant));
      if (W && W.price <= l.gold - K) {
        const r = i.getFloor().merchant.enchants.find((S) => ut(S) === (W.item.category === "armor"));
        if (r && i.useShopService({ service: "enchant", itemId: W.item.id, enchant: r, price: W.price })) {
          O(u, "service:enchant");
          continue;
        }
      }
      const J = (r, S, G) => {
        const A = k.find((z) => z.id === r)?.targets.find((z) => z.worn && !z.refusal && !S(z.item) && z.price <= l.gold - K), se = A && G(A.item);
        return !A || !se || !i.useShopService({ service: r, itemId: A.item.id, enchant: se, price: A.price }) ? !1 : (O(u, `service:${r}`), !0);
      };
      if (J("imbue", (r) => !!r.imbued, (r) => {
        const S = mt(i.getFloor()).filter((G) => xt(r, G));
        return S.find((G) => gt(l).some((A) => A.theme === G)) ?? S[0];
      })) continue;
      const ce = () => J("edge", (r) => !!r.honed, (r) => be(ht.filter((S) => S.slot === r.category && !r.edges?.includes(S.id)).map((S) => S.id)));
      if (J("attune", (r) => !!r.socketedRune, () => yt(i.getFloor())[0]) || (!w || F && F.price > 260 || !F) && ce()) continue;
      if (w && F && F.price <= l.gold - K && i.useShopService({ service: "temper", itemId: F.item.id, price: F.price })) {
        O(u, "service:temper");
        const r = l.edgeOffer;
        r && i.chooseEdge(r.itemId, be(r.options) ?? r.options[0]);
        continue;
      }
      const $ = l.gold > K * 3 && k.find((r) => r.id === "recast")?.targets.filter((r) => r.worn && !r.refusal && r.price <= l.gold - K * 2).sort((r, S) => r.price - S.price)[0];
      if ($ && i.useShopService({ service: "recast", itemId: $.item.id, price: $.price })) {
        O(u, "service:recast");
        continue;
      }
      if (T((r) => r === "potion_shielding" || r === "artifact_chalice" || r === "artifact_hourglass", K * 2)) continue;
      const oe = k.find((r) => r.id === "charge")?.targets.filter((r) => !r.refusal && !pt(l, r.item) && (r.item.charges ?? 0) === 0 && r.price <= l.gold - K).sort((r, S) => S.item.level - r.item.level)[0];
      if (oe && i.useShopService({ service: "charge", itemId: oe.item.id, price: oe.price })) {
        O(u, "service:charge");
        continue;
      }
      const ie = k.find((r) => r.id === "restock");
      if (ie?.from && ie.from * 8 <= l.gold && i.getFloor().merchant.restocks < 2 && i.useShopService({ service: "restock", price: ie.from })) {
        O(u, "service:restock");
        continue;
      }
      break;
    }
  }
}
const Ue = /* @__PURE__ */ new WeakSet();
function qt(i, u, v) {
  const l = i.state.hero;
  if (l.subclass === "none" && l.level >= 3) {
    const m = lt[l.heroClass];
    m?.subclasses.length && i.chooseSubclass(m.subclasses[0].id);
  }
  if ((l.pendingLevelUpChoices?.length ?? 0) > 0) {
    const m = [...l.pendingLevelUpChoices].sort((T, n) => me(l, T.talentId) - me(l, n.talentId))[0];
    i.chooseLevelUpTalent(m.talentId) && O(u, `talent:${m.talentId.replace(/^[a-z]+_(?=arms|iron|hearty)/, "")}`);
  }
  for (; l.talentPoints > 0; ) {
    const m = dt(l, ft.map((T) => T.id)).sort((T, n) => me(l, T) - me(l, n));
    if (!m.length || !i.spendTalentPoint(m[0])) break;
    O(u, `talent:${m[0].replace(/^[a-z]+_(?=arms|iron|hearty)/, "")}`);
  }
  const w = i.getFloor().merchant, P = C(i.getFloor(), l.x, l.y), p = w?.kind === "lampless" && v === "wares" && i.getFloor().rooms[P?.roomId ?? -1]?.kind === "shop" && !i.getVisibleEnemies().some((m) => !m.isAlly && m.hp > 0);
  if (p && !i.isInShop() && !Ue.has(w) && i.setTorchStance("low") && Ue.add(w), i.isInShop()) {
    const m = i.state.turn;
    if (Mt(i, u, v), p && i.setTorchStance("bright"), i.state.turn !== m) return !0;
  }
  return i.isNearQuestNpc() && i.interactQuestNpc("armor") ? (O(u, "quest"), !0) : !1;
}
export {
  Dt as botGameSteps,
  qt as develop,
  ae as gearScore,
  St as lowBarrier,
  Pt as steadyMind
};
