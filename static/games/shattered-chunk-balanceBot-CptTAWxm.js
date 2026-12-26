import { eU as $e, cr as Ke, dy as X, eV as We, eW as Ve, ah as ze, eX as je, eY as Qe, eZ as be, e_ as Xe, e$ as M, f0 as Ye, eP as ne, dD as q, ec as pe, dE as L, f1 as Ze, dC as xe, eq as Je, f2 as et, f3 as tt, f4 as nt, f5 as Ge, eO as ot, dZ as Le, f6 as it, e5 as st, f7 as rt, f8 as at, f9 as ct, af as Oe, fa as lt, fb as ft, H as dt, fc as me, fd as ut, fe as pt, ff as ht, aF as yt, fg as mt, fh as xt, fi as gt, au as vt, d7 as wt } from "./shattered-chunk-gameNightEntry-CtCiIW9O.js";
const _t = /* @__PURE__ */ new Set([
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
]), kt = /* @__PURE__ */ new Set(["seed_firebloom", "seed_icecap", "seed_sorrowmoss", "seed_earthroot", "seed_swiftthistle", "seed_dreamleaf", "seed_gritwort", "seed_hushbell"]), St = ["scroll_teleport", "potion_invisibility", "scroll_terror", "scroll_lullaby", "potion_shielding", "potion_dusk", "scroll_stillness", "potion_stoneblood"], It = /* @__PURE__ */ new Set(["potion_liquid_flame", "potion_frost", "potion_toxic_gas"]), bt = [[1, 0], [-1, 0], [0, 1], [0, -1]], Q = (i, u) => u.identified || i.state.identifiedTemplates.includes(u.templateId), O = (i, u) => i[u] = (i[u] ?? 0) + 1, Ot = (i) => i.heroClass === "cleric" && i.shield < 2 + i.level / 2;
function ae(i, u) {
  if (i.cursed && i.cursedKnown) return -99;
  const v = Math.max(0, (i.strReq ?? 10) - u) * 3;
  return i.category === "weapon" ? ((i.minDmg ?? 1) + (i.maxDmg ?? 4)) / 2 + i.level * 1.5 - v : i.category === "armor" ? (i.maxDr ?? 0) + i.level * (i.tier ?? 1) - v : 0;
}
function Tt(i, u, v, l) {
  const w = i.width, H = new Uint8Array(w * i.height), h = [v * w + u];
  H[h[0]] = 1;
  let x = null;
  for (; h.length; ) {
    const T = h.pop(), n = T % w, y = T / w | 0;
    if (!l.has(T)) {
      const g = Math.hypot(n - i.exit.x, y - i.exit.y);
      (!x || g < x.d) && (x = { x: n, y, d: g });
    }
    for (let g = -1; g <= 1; g++)
      for (let S = -1; S <= 1; S++) {
        const d = n + S, P = y + g;
        if (d < 0 || P < 0 || d >= w || P >= i.height) continue;
        const B = P * w + d;
        H[B] || !pe(i.tiles[B].type, !1) || (H[B] = 1, h.push(B));
      }
  }
  return x;
}
function* Bt(i, u, v, l = {}) {
  const w = l.policy === "strong", H = l.maxDepth ?? 25, h = l.maxTurns ?? 2e4, x = l.floorTurns ?? 700, T = l.unlocks === "all" ? $e() : null, n = l.engine ?? new Ke({
    seed: i,
    difficulty: v,
    heroClass: u,
    maxDepth: H,
    ascensionLevel: l.ascension ?? 0,
    ...T ? { unlockedBoons: T.boons, unlockedRelics: T.relics, unlockedEncounters: T.encounters, unlockedKits: T.kits, altKit: !0 } : {}
  });
  n.confirmDangers = !1;
  const y = {}, g = {}, S = /* @__PURE__ */ new Set(), d = (m, e) => {
    const c = m.templateId, E = n.useItem(m.id, e);
    return E && O(g, c), E;
  }, P = (m, e, c) => {
    const E = m.templateId, b = n.zapItem(m.id, e, c);
    return b && O(g, E), b;
  }, B = (m, e, c) => {
    const E = m.templateId, b = n.throwItem(m.id, e, c);
    return b && O(g, E), b;
  };
  n.state.boonOffer?.length && n.chooseStartBoon(n.state.boonOffer[0]);
  const F = () => n.state.hero.inventory.filter((m) => m.templateId === "iron_key" && (m.keyDepth === void 0 || m.keyDepth === n.state.currentDepth)).reduce((m, e) => m + e.quantity, 0);
  let $ = 0, Z = 1;
  const ge = [];
  let ce = X(n.state.hero), K = { dmg0: n.state.hero.damageTaken, oil: 0, heals0: 0, refills0: 0 };
  const oe = (m) => Object.entries(g).reduce((e, [c, E]) => e + (m(c) ? E : 0), 0), ie = (m) => {
    const e = n.state.hero, c = oe((b) => b === "potion_healing"), E = oe((b) => b.startsWith("oil_flask"));
    ge.push({
      depth: Z,
      turns: n.state.turn - $,
      damageTaken: e.damageTaken - K.dmg0,
      heals: c - K.heals0,
      oilBurned: Math.round(K.oil),
      refills: E - K.refills0,
      inventory: e.inventory.length,
      gear: Math.round((e.equipment.weapon ? ae(e.equipment.weapon, e.strength) : 0) + (e.equipment.armor ? ae(e.equipment.armor, e.strength) : 0)),
      hpPct: +(Math.max(0, e.hp) / Math.max(1, e.maxHp)).toFixed(2),
      level: e.level,
      died: m
    }), K = { dmg0: e.damageTaken, oil: 0, heals0: c, refills0: E };
  };
  let r = !1, I = 0, G = /* @__PURE__ */ new Set(), A = null, se = 0;
  const W = () => n.state.turn - $ > x * 4;
  let re = null;
  const he = (m, e) => q(n.getFloor(), m, e)?.type === L.Lava && n.state.hero.equipment.armor?.glyph !== "brimstone", ve = (m) => m.some((e) => he(e.x, e.y));
  let J = null;
  const Te = (m, e) => (q(n.getFloor(), m, e)?.toxicGas ?? 0) > 0.35, le = (m) => {
    Te(n.state.hero.x, n.state.hero.y) && (J = { x: m.x, y: m.y });
  }, we = (m) => {
    const e = n.getFloor();
    return m.filter((E) => (q(e, E.x, E.y)?.toxicGas ?? 0) > 0.8).length * Math.max(1, Math.round(1 + e.depth * 0.4)) >= n.state.hero.hp / 2;
  };
  let Ae = 0, _e;
  const fe = /* @__PURE__ */ new Map();
  for (let m = 0; m < h * 3 && n.state.status === "playing" && n.state.turn < h && (yield, n.state.status === "playing"); m++) {
    l.onStep?.(n);
    const e = n.state.hero, c = n.getFloor();
    if (n.freeSlots() <= 1) {
      const t = We(e, n.evalCtx);
      t.length && n.salvageItems(t);
    }
    for (const t of n.groundItemsHere()) {
      if (n.freeSlots() > 0 || !Ve(e, t, n.evalCtx)) continue;
      const o = ze(e, n.evalCtx);
      o && n.swapGroundItem(t.id, o.id, "salvage");
    }
    const E = X(e);
    E < ce && (K.oil += ce - E), ce = E, c.depth !== Z && (ie(!1), Z = c.depth, A = null, J = null, $ = n.state.turn, G = /* @__PURE__ */ new Set());
    for (const t of e.inventory)
      S.has(t.id) || (S.add(t.id), O(y, t.templateId));
    if (e.relicOffer?.length && n.chooseRelic(je(e.relicOffer) ?? ""), e.prepOffer && n.choosePrep(Qe(e)), e.edgeOffer) {
      const t = be(e.edgeOffer.options);
      (!t || !n.chooseEdge(e.edgeOffer.itemId, t)) && n.declineEdge();
    }
    if (n.state.hasAmulet) {
      n.claimAmuletVictory();
      break;
    }
    const b = n.state.turn, He = F(), z = n.getVisibleEnemies().filter((t) => !t.isAlly && t.hp > 0), f = Xe(z).filter((t) => (fe.get(t.id) ?? 0) < 12 || M(e.x, e.y, t.x, t.y) <= 1).sort((t, o) => Math.max(Math.abs(t.x - e.x), Math.abs(t.y - e.y)) - Math.max(Math.abs(o.x - e.x), Math.abs(o.y - e.y)))[0];
    if (l.policy === "rogue" && e.heroClass === "rogue" && X(e) > 0) {
      const o = f && M(e.x, e.y, f.x, f.y) <= 1 && (f.aiState === "sleeping" || !f.alerted) && !Ye(c, e.x, e.y) ? "doused" : "bright";
      (e.torchStance ?? "bright") !== o && n.setTorchStance(o) && O(g, `torch_${o}`);
    }
    if (he(e.x, e.y) || (re = null), re) {
      const t = ne(c, e.x, e.y, re.x, re.y, { avoidHazards: !0, allowGoalOccupied: !0 });
      if (t.length > 0 && n.moveOrAct(t[0].x - e.x, t[0].y - e.y), n.state.turn !== b) continue;
    }
    if ((!Te(e.x, e.y) || q(c, e.x, e.y).fire > 0) && (J = null), J) {
      const t = e.hp < e.maxHp * 0.35 && e.inventory.find((a) => a.templateId === "potion_healing" && Q(n, a));
      if (t && d(t)) continue;
      const o = n.planPathTo(J.x, J.y);
      if (o.length > 0 && n.moveOrAct(o[0].x - e.x, o[0].y - e.y), n.state.turn !== b) continue;
      J = null;
    }
    if (n.isHeroInHazard() && n.escapeHazard() && n.state.turn !== b) continue;
    const de = q(c, e.x, e.y);
    if (de && (de.toxicGas > 0.2 || de.fire > 0)) {
      let t = null;
      for (let o = -1; o <= 1; o++)
        for (let a = -1; a <= 1; a++) {
          if (!a && !o) continue;
          const s = q(c, e.x + a, e.y + o);
          if (!s || !pe(s.type, !1) || s.type === L.Lava || s.type === L.Chasm || Ze(c, e.x, e.y, a, o) || c.enemies.some((_) => _.hp > 0 && _.x === e.x + a && _.y === e.y + o)) continue;
          const p = s.toxicGas + (s.fire > 0 ? 5 : 0);
          (!t || p < t.v) && (t = { dx: a, dy: o, v: p });
        }
      if (t && t.v < de.toxicGas + (de.fire > 0 ? 5 : 0) && (n.moveOrAct(t.dx, t.dy), n.state.turn !== b))
        continue;
    }
    if (e.hp < e.maxHp * 0.35 || w && n.getDotForecast().lethal) {
      const t = e.inventory.find((o) => o.templateId === "potion_healing" && Q(n, o));
      if (t && d(t)) continue;
      if (f) {
        const o = e.inventory.find((s) => St.includes(s.templateId) && Q(n, s));
        if (o && d(o)) continue;
        const a = e.inventory.find((s) => s.category === "potion" && !Q(n, s));
        if (a && d(a)) continue;
      }
    }
    if (f && !f.anchored && f.aiState === "hunting" && M(f.x, f.y, e.x, e.y) <= 2 && Ot(e)) {
      const t = e.inventory.find((o) => o.templateId === "holy_tome" && (o.charges ?? 0) > 0);
      if (t && P(t, e.x, e.y)) continue;
    }
    if (X(e) <= xe) {
      const t = e.inventory.find((a) => a.category === "fuel");
      if (t && d(t)) continue;
      const o = e.inventory.find((a) => a.category === "food");
      if (!t && o && z.length === 0 && X(e) <= Je && et(e) < tt && n.renderFood(o.id)) continue;
      if (!t && z.length === 0 && !W()) {
        const a = (c.sconces ?? []).filter((s) => !s.lit && q(c, s.fx, s.fy)?.explored).sort((s, p) => +(p.id === _e) - +(s.id === _e) || M(e.x, e.y, s.fx, s.fy) - M(e.x, e.y, p.fx, p.fy)).find((s) => {
          if (e.x === s.fx && e.y === s.fy) return !0;
          const p = n.planPathTo(s.fx, s.fy);
          return p.length > 0 && !ve(p) && !we(p);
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
    if (z.length === 0 && e.hp < e.maxHp * 0.6) {
      const t = e.inventory.find((o) => o.category === "food" && o.templateId !== "mystery_meat");
      if (t && d(t)) continue;
    }
    if (z.length === 0 && nt(e)) {
      const t = e.inventory.find((o) => o.category === "food" && o.templateId !== "mystery_meat") ?? (Ge(e) ? e.inventory.find((o) => o.templateId === "mystery_meat") : void 0);
      if (t && d(t)) continue;
    }
    {
      const t = /* @__PURE__ */ new Set(), o = c.enemies.filter((a) => a.hp > 0 && !a.isAlly && a.windup && (z.includes(a) || a.isBoss));
      for (const a of o) for (const s of a.windup?.tiles ?? []) t.add(s.y * c.width + s.x);
      if (!l.ignoreMarks && t.has(e.y * c.width + e.x)) {
        const a = o.find((_) => _.windup?.tiles.some((D) => D.x === e.x && D.y === e.y));
        let s = null;
        for (let _ = -1; _ <= 1; _++)
          for (let D = -1; D <= 1; D++) {
            if (!D && !_) continue;
            const k = e.x + D, N = e.y + _;
            if (t.has(N * c.width + k)) continue;
            const R = q(c, k, N);
            if (!R || !pe(R.type, !1) || R.type === L.Lava || R.type === L.Chasm || R.toxicGas > 0.2 || R.fire > 0 || c.enemies.some((Ie) => Ie.hp > 0 && Ie.x === k && Ie.y === N)) continue;
            const te = a ? M(k, N, a.x, a.y) : 0;
            (!s || te < s.d) && (s = { dx: D, dy: _, d: te });
          }
        const p = s ? null : ot(c, e, o.flatMap((_) => _.windup?.tiles ?? []));
        if (p?.length && (s = { dx: p[0].x - e.x, dy: p[0].y - e.y, d: 0 }), s && (n.moveOrAct(s.dx, s.dy), n.state.turn !== b))
          continue;
      }
    }
    const ke = (t) => t.kind === "evil_eye" || t.kind === "vaelor", Y = z.find((t) => (t.isBoss || ke(t)) && t.pumpedUp >= 1 && M(t.x, t.y, e.x, e.y) <= (ke(t) ? 7 : 3));
    if (Y) {
      let t = null;
      for (let o = -1; o <= 1; o++)
        for (let a = -1; a <= 1; a++) {
          if (!a && !o) continue;
          const s = q(c, e.x + a, e.y + o);
          if (!s || !pe(s.type, !1) || s.type === L.Lava || s.type === L.Chasm || s.toxicGas > 0.2 || s.fire > 0 || c.enemies.some((k) => k.hp > 0 && k.x === e.x + a && k.y === e.y + o)) continue;
          const p = M(e.x + a, e.y + o, Y.x, Y.y), _ = ke(Y) && !Le(c, Y.x, Y.y, e.x + a, e.y + o, 8), D = p + (_ ? 100 : 0);
          (_ || p > M(e.x, e.y, Y.x, Y.y)) && (!t || D > t.d) && (t = { dx: a, dy: o, d: D });
        }
      if (t && (n.moveOrAct(t.dx, t.dy), n.state.turn !== b))
        continue;
    }
    if (f?.kind === "ironclad_colossus") {
      const t = c.tiles.findIndex((o) => o.type === L.PylonActive);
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
    if (f) {
      const t = M(e.x, e.y, f.x, f.y);
      if ((w || e.heroClass === "duelist" || l.policy === "rogue" && e.heroClass === "rogue") && e.weaponCharges > 0 && f.aiState === "hunting") {
        const s = n.getWeaponArtInfo().range, p = it(c, e, s, z, {
          isSurprise: (D) => st(c, e, D)
        });
        if (p && n.useWeaponArt(p.x, p.y)) {
          O(g, "weapon_art");
          continue;
        }
        const _ = e.hp / Math.max(1, e.maxHp);
        if (t <= s && (_ < 0.65 || f.isBoss || f.eliteAffix || e.weaponCharges >= e.maxWeaponCharges) && n.useWeaponArt(f.x, f.y)) {
          O(g, "weapon_art");
          continue;
        }
      }
      if (t <= 2 && !e.statuses.some((s) => s.kind === "invisibility")) {
        const s = e.inventory.find((p) => p.templateId === "cloak_of_shadows" && (p.charges ?? 0) > 0);
        if (s && d(s)) continue;
      }
      const o = e.statuses.some((s) => s.kind === "invisibility" && s.source === "cloak");
      if (Le(c, e.x, e.y, f.x, f.y) && rt(c, e.x, e.y, f.x, f.y) && t <= 6 && !o) {
        const s = [
          ...e.inventory.filter((k) => (k.category === "wand" || k.templateId === "mages_staff") && (k.charges ?? 0) > 0),
          ...e.equipment.weapon?.templateId === "mages_staff" && (e.equipment.weapon.charges ?? 0) > 0 ? [e.equipment.weapon] : []
        ], p = s.find(
          (k) => _t.has(k.templateId) && !(k.templateId === "wand_fireblast" && t <= 2) && !(k.templateId === "wand_lightning" && at(c, e.x, e.y, f.x, f.y))
        );
        if (p && P(p, f.x, f.y)) continue;
        const _ = s.find((k) => k.templateId === "wand_warding"), D = c.enemies.some((k) => k.isAlly && k.kind === "arcane_ward" && k.hp > 0);
        if (_ && t >= 2 && !D) {
          const k = e.x + Math.sign(f.x - e.x), N = e.y + Math.sign(f.y - e.y), R = q(c, k, N);
          if (R && pe(R.type, !1) && !n.getEnemyAt(k, N) && P(_, k, N)) continue;
        }
        if (t >= 2) {
          const k = e.inventory.find((te) => It.has(te.templateId) && Q(n, te) && t >= 3);
          if (k && B(k, f.x, f.y)) continue;
          const N = e.inventory.find((te) => kt.has(te.templateId) && (w || t >= 3));
          if (N && B(N, f.x, f.y)) continue;
          const R = n.getQuickThrowOption();
          if (R && R.enemy.id === f.id && R.item.templateId !== "smoke_bomb" && B(R.item, f.x, f.y)) continue;
        }
      }
      if (e.statuses.some((s) => s.kind === "poison" || s.kind === "burning" || s.kind === "bleeding") && e.hp < e.maxHp * 0.6) {
        const s = e.inventory.find((p) => p.templateId === "seed_dreamleaf");
        if (s && d(s)) continue;
      }
      if (t <= 1 && e.hp < e.maxHp * 0.7) {
        const s = e.inventory.find((_) => _.templateId === "seed_earthroot");
        if (s && d(s)) continue;
        const p = !e.artifactBreath && e.inventory.find((_) => (_.templateId === "artifact_votive" && X(e) > xe * 2 || _.templateId === "artifact_tidestone") && (_.charges ?? 0) > 0);
        if (p && d(p)) continue;
      }
      if (e.statuses.some((s) => s.kind === "poison" || s.kind === "burning" || s.kind === "corrosion")) {
        const s = e.inventory.find((p) => p.templateId === "potion_undertow");
        if (s && d(s)) continue;
      }
    }
    if (f ? A = M(e.x, e.y, f.x, f.y) > 1 ? { x: f.x, y: f.y, ttl: 12 } : null : A && (A.ttl-- <= 0 || A.x === e.x && A.y === e.y) && (A = null), !f && A) {
      const t = n.planPathTo(A.x, A.y);
      if (t.length > 0 && t.length <= A.ttl + 1 && (n.moveOrAct(t[0].x - e.x, t[0].y - e.y), n.state.turn !== b))
        continue;
      A = null;
    }
    se = f ? se + 1 : 0;
    const ue = f && se > 60 ? z.find((t) => z.some((o) => o.summonerId === t.id)) : void 0;
    if (ue && M(e.x, e.y, ue.x, ue.y) > 1) {
      const t = n.planPathTo(ue.x, ue.y);
      if (t.length > 0 && !n.getEnemyAt(t[0].x, t[0].y) && (n.moveOrAct(t[0].x - e.x, t[0].y - e.y), n.state.turn !== b))
        continue;
    }
    if (f) {
      const t = Math.sign(f.x - e.x), o = Math.sign(f.y - e.y);
      if (Math.max(Math.abs(f.x - e.x), Math.abs(f.y - e.y)) <= 1) {
        if (ct(n.getFloor(), e.x, e.y, f, n.state.turn) && e.hp > e.maxHp * 0.3 && n.kickAt(f.x, f.y)) continue;
        n.moveOrAct(t, o);
      } else {
        const a = n.planPathTo(f.x, f.y);
        a.length > 14 && fe.set(f.id, (fe.get(f.id) ?? 0) + 1), !l.ignoreMarks && a.length > 0 && z.some((p) => p.isBoss && p.windup?.tiles.some((_) => _.x === a[0].x && _.y === a[0].y)) ? n.waitTurn() : a.length > 0 ? n.moveOrAct(a[0].x - e.x, a[0].y - e.y) : (fe.set(f.id, (fe.get(f.id) ?? 0) + 1), n.waitTurn());
      }
      n.state.turn === b && n.waitTurn();
      continue;
    }
    if (Ft(n, g, l.shopPlan) || Et(n, d)) continue;
    const Pe = e.strength, Ee = e.inventory.find(
      (t) => (t.category === "weapon" || t.category === "armor") && ae(t, Pe) > (e.equipment[t.category] ? ae(e.equipment[t.category], Pe) : -1) + 0.5
    );
    if (Ee && d(Ee)) continue;
    if (!e.equipment.ring) {
      const t = e.inventory.find((o) => o.category === "ring" && !(o.cursed && o.cursedKnown));
      if (t && d(t)) continue;
    }
    if (Oe(e) < 60) {
      const t = e.inventory.find((o) => o.templateId === "potion_lanternwine" || o.templateId === "seed_hushbell");
      if (t && d(t)) continue;
    }
    const Me = e.inventory.find((t) => t.templateId === "scroll_rekindling");
    if (Me && e.inventory.some((t) => t.category === "wand" && t.charges === 0) && d(Me)) continue;
    const Ce = e.inventory.find((t) => t.templateId === "seed_lanternmoss");
    if (Ce && !c.enemies.some((t) => t.hp > 0 && !t.isAlly && c.tiles[t.y * c.width + t.x].visible) && d(Ce)) continue;
    const qe = e.inventory.find((t) => t.templateId === "seed_sungrass");
    if (qe && e.hp < e.maxHp * 0.6 && d(qe)) continue;
    if (F() > 0) {
      let t = null;
      for (let o = 0; o < c.tiles.length && !t; o++)
        c.tiles[o].type === L.DoorLocked && c.tiles[o].explored && (t = { x: o % c.width, y: o / c.width | 0 });
      if (t) {
        if (M(e.x, e.y, t.x, t.y) <= 1)
          n.moveOrAct(t.x - e.x, t.y - e.y);
        else {
          const o = ne(c, e.x, e.y, t.x, t.y, { avoidHazards: !0, allowGoalOccupied: !0 });
          o.length > 1 && (n.moveOrAct(o[0].x - e.x, o[0].y - e.y), le(t));
        }
        if (F() < He && O(g, "iron_key"), n.state.turn !== b) continue;
      }
    }
    const Fe = e.inventory.find((t) => t.templateId === "potion_strength" && Q(n, t));
    if (Fe && d(Fe)) continue;
    const De = e.inventory.find((t) => t.templateId === "scroll_enchantment" && Q(n, t));
    if (De && e.equipment.weapon && !e.equipment.weapon.enchant && d(De)) continue;
    const Re = e.inventory.find((t) => t.templateId === "scroll_upgrade" && Q(n, t));
    if (Re && e.equipment.weapon && d(Re, (e.equipment.armor && e.equipment.armor.level < e.equipment.weapon.level ? e.equipment.armor : e.equipment.weapon).id)) continue;
    const Be = e.inventory.find((t) => (t.category === "potion" || t.category === "scroll") && !Q(n, t));
    if (Be && e.hp > e.maxHp * 0.6 && d(Be)) continue;
    if (!(c.breathing !== void 0 && q(c, e.x, e.y)?.roomId === c.breathing.roomId) && e.hp < e.maxHp * (w ? 1 : 0.9) && X(e) > 70 && !Ge(e)) {
      const t = n.mendHere();
      if (e.hp < t.upTo && n.restUntilHealed(120) > 0) continue;
      if (e.hp < e.maxHp * 0.85 && t.held === "line" && lt(c, e) > 0 && !W() && n.state.turn > Ae) {
        const o = At(n, 24);
        if (o && Ht(n, o)) {
          le(o);
          continue;
        }
        o || (Ae = n.state.turn + 60);
      }
    }
    const Ne = !!q(c, c.exit.x, c.exit.y)?.explored, ye = n.state.turn - $ < x || !Ne && !W() ? n.findAutoExploreTarget() : null, Se = q(c, e.x, e.y);
    if (!ye && Se?.type === L.StairsDown && !n.isOnPerilousStairs() && n.useStairs())
      continue;
    let j = ye ?? c.exit, U = n.planPathTo(j.x, j.y);
    if (U.length === 0 && (U = ne(c, e.x, e.y, j.x, j.y, { avoidHazards: !1, allowGoalOccupied: !0 })), ye && (ve(U) || we(U))) {
      const t = ne(c, e.x, e.y, c.exit.x, c.exit.y, { avoidHazards: !0, allowGoalOccupied: !0 });
      if (Se?.type === L.StairsDown && !n.isOnPerilousStairs() && n.useStairs()) continue;
      t.length > 0 && !ve(t) && !we(t) && (j = c.exit, U = t);
    }
    const ee = W() && c.breathing && c.rooms[c.breathing.roomId];
    if (ee && U.length > 0) {
      const t = /* @__PURE__ */ new Map();
      for (let o = ee.y; o < ee.y + ee.h; o++) for (let a = ee.x; a < ee.x + ee.w; a++) t.set(o * c.width + a, 10);
      U = ne(c, e.x, e.y, j.x, j.y, { avoidHazards: !0, allowGoalOccupied: !0, extraCost: t });
    }
    if (U.length > 0)
      he(U[0].x, U[0].y) && (re = j), n.moveOrAct(U[0].x - e.x, U[0].y - e.y), le(j);
    else if (!ye && Se?.type === L.StairsDown)
      n.useStairs();
    else {
      if (bt.some(([a, s]) => q(c, e.x + a, e.y + s)?.type === L.Chasm) && !ft(c, e.x, e.y) && n.fallIntoChasm()) continue;
      const o = Tt(c, e.x, e.y, G);
      if (o && (o.x !== e.x || o.y !== e.y)) {
        const a = ne(c, e.x, e.y, o.x, o.y, { avoidHazards: !1 });
        a.length > 0 && he(a[0].x, a[0].y) && (re = o), a.length > 0 ? (n.moveOrAct(a[0].x - e.x, a[0].y - e.y), le(o)) : G.add(o.y * c.width + o.x);
      } else {
        for (let a = -4; a <= 4; a++)
          for (let s = -4; s <= 4; s++) G.add((e.y + a) * c.width + e.x + s);
        n.searchArea();
      }
    }
    if (F() < He && O(g, "iron_key"), n.state.turn === b) {
      if (I++, n.waitTurn(), I > 400) {
        r = !0;
        break;
      }
    } else
      I = 0;
  }
  ie(n.state.status === "dead");
  const C = n.state;
  return l.trace && console.log(C.log.slice(-25).map((m) => m.text).join(`
`)), {
    seed: i,
    heroClass: u,
    subclass: C.hero.subclass !== "none" ? C.hero.subclass : void 0,
    difficulty: v,
    won: C.status === "victory",
    deepest: C.hero.deepestFloor,
    diedOn: C.status === "dead" ? C.currentDepth : null,
    cause: C.status === "dead" ? C.causeOfDeath || "unknown" : null,
    turns: C.turn,
    stuck: r,
    damageDealt: C.hero.damageDealt,
    damageTaken: C.hero.damageTaken,
    healingConsumed: C.runStats?.healingConsumed ?? 0,
    torchOilUsed: C.runStats?.torchOilUsed ?? 0,
    relics: C.hero.runRelics ? [...C.hero.runRelics] : [],
    picked: y,
    used: g,
    floors: ge
  };
}
function At(i, u) {
  const v = i.getFloor(), { x: l, y: w } = i.state.hero, H = [
    ...(v.sconces ?? []).map((h) => ({ x: h.fx, y: h.fy, ...h.lit ? {} : { cold: { x: h.x, y: h.y } } })),
    ...(v.campfires ?? []).map((h) => ({ x: h.x, y: h.y }))
  ].filter((h) => q(v, h.x, h.y)?.explored && M(l, w, h.x, h.y) <= u).sort((h, x) => M(l, w, h.x, h.y) - M(l, w, x.x, x.y));
  for (const h of H.slice(0, 3)) {
    if (l === h.x && w === h.y) return h;
    const x = i.planPathTo(h.x, h.y);
    if (x.length > 0 && x.length <= u) return h;
  }
  return null;
}
function Ht(i, u) {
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
const Pt = 45;
function Et(i, u) {
  const v = i.state.hero;
  if (Oe(v) >= Pt || (v.sanityWard ?? 0) > 0) return !1;
  const l = v.inventory.find((H) => H.templateId === "wick_cordial");
  if (l) return u(l);
  const w = X(v) < xe ? v.inventory.find((H) => H.templateId === "vigil_candle") : void 0;
  return !!(w && !i.getFloor().flares?.some((H) => H.candle && M(H.x, H.y, v.x, v.y) <= 3) && u(w));
}
const Mt = [
  [["potion_healing"], 4],
  [["oil_flask", "oil_flask_large"], 3],
  [["ration", "meat_pie", "honeyed_stew"], 3]
], Ct = { balanced: 0, supplies: 2, forge: -1, wares: 0, hoard: 0 }, V = 110;
function qt(i, u, v = "balanced") {
  const l = i.state.hero, w = v === "balanced" || v === "forge" || v === "supplies", H = l.inventory.filter((y) => (y.category === "weapon" || y.category === "armor" || y.category === "ring") && ae(y, l.strength) <= (l.equipment[y.category] ? ae(l.equipment[y.category], l.strength) : -1)), h = /* @__PURE__ */ new Set([...We(l, i.evalCtx), ...H.filter((y) => !y.locked && !y.favorite && y.id !== l.equipment.ring?.id).map((y) => y.id)]);
  for (const y of h) i.sellItems([y], !1).ok && O(u, "sold");
  const x = () => i.getFloor().shopItems, T = (y, g) => {
    const S = x().findIndex((F) => y(F.item.templateId) && F.price <= l.gold - g);
    if (S < 0) return !1;
    const { id: d, templateId: P } = x()[S].item, B = i.freeSlots() <= 0 ? ze(l, i.evalCtx)?.id : void 0;
    return !i.buyShopItem(S, d) && !(B && i.buyShopItem(S, d, B)) ? !1 : (O(u, `shop:${P}`), !0);
  }, n = (y, g, S = 0) => {
    const d = g ? i.getShopServices().find((P) => P.id === y) : void 0;
    d && d.from !== null && !d.sanity && d.from <= l.gold - S && i.useShopService({ service: y, price: d.from }) && O(u, `service:${y}`);
  };
  n("alms", !0), n("mend", l.hp < l.maxHp * 0.55), n("steady", Oe(l) < 60), n("refuel", X(l) < xe * 1.5);
  for (const [y, g] of Mt) {
    const S = () => l.inventory.filter((d) => y.includes(d.templateId)).reduce((d, P) => d + P.quantity, 0);
    for (; S() < g + Ct[v] && T((d) => y.includes(d), 0); ) ;
  }
  if (v !== "hoard") {
    if (v === "supplies") {
      const y = (g) => l.inventory.some((S) => S.templateId === g);
      for (const g of ["wick_cordial", "vigil_candle", "potion_shielding"]) y(g) || T((S) => S === g, 0);
    }
    for (let y = 0; y < 24; y++) {
      const g = x().findIndex((r) => {
        const I = r.item.category;
        if (I !== "weapon" && I !== "armor" || r.price > l.gold - V) return !1;
        const G = i.evaluateItem(r.item);
        return !r.item.cursed && G.verdict === "upgrade" && G.ratio > 1.2;
      });
      if (g >= 0) {
        const r = x()[g].item;
        if (i.buyShopItem(g, r.id)) {
          i.equipItem(r.id), O(u, "shop:gear");
          return;
        }
      }
      if (T((r) => r === "potion_strength" || r === "scroll_upgrade" || r === "pack_strap", V)) continue;
      const S = i.getShopServices(), d = S.find((r) => r.id === "identify")?.targets.find((r) => r.worn);
      if (d && d.price <= l.gold - V && i.useShopService({ service: "identify", itemId: d.item.id, price: d.price })) continue;
      const P = S.find((r) => r.id === "uncurse")?.targets.find((r) => r.worn);
      if (P && P.price <= l.gold && i.useShopService({ service: "uncurse", itemId: P.item.id, price: P.price })) continue;
      const B = /* @__PURE__ */ new Set(["spirit_bow", "holy_tome"]), F = S.find((r) => r.id === "temper")?.targets.filter((r) => !r.refusal && (r.worn || B.has(r.item.templateId))).sort((r, I) => r.price - I.price)[0], $ = S.find((r) => r.id === "enchant")?.targets.find((r) => r.worn && !r.refusal && !(r.item.category === "armor" ? r.item.glyph : r.item.enchant));
      if ($ && $.price <= l.gold - V) {
        const r = i.getFloor().merchant.enchants.find((I) => ht(I) === ($.item.category === "armor"));
        if (r && i.useShopService({ service: "enchant", itemId: $.item.id, enchant: r, price: $.price })) {
          O(u, "service:enchant");
          continue;
        }
      }
      const Z = (r, I, G) => {
        const A = S.find((W) => W.id === r)?.targets.find((W) => W.worn && !W.refusal && !I(W.item) && W.price <= l.gold - V), se = A && G(A.item);
        return !A || !se || !i.useShopService({ service: r, itemId: A.item.id, enchant: se, price: A.price }) ? !1 : (O(u, `service:${r}`), !0);
      };
      if (Z("imbue", (r) => !!r.imbued, (r) => {
        const I = gt(i.getFloor()).filter((G) => vt(r, G));
        return I.find((G) => wt(l).some((A) => A.theme === G)) ?? I[0];
      })) continue;
      const ce = () => Z("edge", (r) => !!r.honed, (r) => be(mt.filter((I) => I.slot === r.category && !r.edges?.includes(I.id)).map((I) => I.id)));
      if (Z("attune", (r) => !!r.socketedRune, () => xt(i.getFloor())[0]) || (!w || F && F.price > 260 || !F) && ce()) continue;
      if (w && F && F.price <= l.gold - V && i.useShopService({ service: "temper", itemId: F.item.id, price: F.price })) {
        O(u, "service:temper");
        const r = l.edgeOffer;
        r && i.chooseEdge(r.itemId, be(r.options) ?? r.options[0]);
        continue;
      }
      const K = l.gold > V * 3 && S.find((r) => r.id === "recast")?.targets.filter((r) => r.worn && !r.refusal && r.price <= l.gold - V * 2).sort((r, I) => r.price - I.price)[0];
      if (K && i.useShopService({ service: "recast", itemId: K.item.id, price: K.price })) {
        O(u, "service:recast");
        continue;
      }
      if (T((r) => r === "potion_shielding" || r === "artifact_chalice" || r === "artifact_hourglass", V * 2)) continue;
      const oe = S.find((r) => r.id === "charge")?.targets.filter((r) => !r.refusal && !yt(l, r.item) && (r.item.charges ?? 0) === 0 && r.price <= l.gold - V).sort((r, I) => I.item.level - r.item.level)[0];
      if (oe && i.useShopService({ service: "charge", itemId: oe.item.id, price: oe.price })) {
        O(u, "service:charge");
        continue;
      }
      const ie = S.find((r) => r.id === "restock");
      if (ie?.from && ie.from * 8 <= l.gold && i.getFloor().merchant.restocks < 2 && i.useShopService({ service: "restock", price: ie.from })) {
        O(u, "service:restock");
        continue;
      }
      break;
    }
  }
}
const Ue = /* @__PURE__ */ new WeakSet();
function Ft(i, u, v) {
  const l = i.state.hero;
  if (l.subclass === "none" && l.level >= 3) {
    const x = dt[l.heroClass];
    x?.subclasses.length && i.chooseSubclass(x.subclasses[0].id);
  }
  if ((l.pendingLevelUpChoices?.length ?? 0) > 0) {
    const x = [...l.pendingLevelUpChoices].sort((T, n) => me(l, T.talentId) - me(l, n.talentId))[0];
    i.chooseLevelUpTalent(x.talentId) && O(u, `talent:${x.talentId.replace(/^[a-z]+_(?=arms|iron|hearty)/, "")}`);
  }
  for (; l.talentPoints > 0; ) {
    const x = ut(l, pt.map((T) => T.id)).sort((T, n) => me(l, T) - me(l, n));
    if (!x.length || !i.spendTalentPoint(x[0])) break;
    O(u, `talent:${x[0].replace(/^[a-z]+_(?=arms|iron|hearty)/, "")}`);
  }
  const w = i.getFloor().merchant, H = q(i.getFloor(), l.x, l.y), h = w?.kind === "lampless" && v === "wares" && i.getFloor().rooms[H?.roomId ?? -1]?.kind === "shop" && !i.getVisibleEnemies().some((x) => !x.isAlly && x.hp > 0);
  if (h && !i.isInShop() && !Ue.has(w) && i.setTorchStance("low") && Ue.add(w), i.isInShop()) {
    const x = i.state.turn;
    if (qt(i, u, v), h && i.setTorchStance("bright"), i.state.turn !== x) return !0;
  }
  return i.isNearQuestNpc() && i.interactQuestNpc("armor") ? (O(u, "quest"), !0) : !1;
}
export {
  Bt as botGameSteps,
  Ft as develop,
  ae as gearScore,
  Ot as lowBarrier,
  Et as steadyMind
};
