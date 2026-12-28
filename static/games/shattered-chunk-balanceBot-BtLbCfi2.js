import { fa as it, cY as st, dK as Z, fb as Je, fc as at, l as Ze, fd as rt, fe as ct, ff as Ee, eq as T, fg as lt, fh as ft, f5 as ne, dP as C, eu as me, dQ as W, fi as dt, dO as Oe, eI as ut, fj as ht, fk as pt, fl as yt, fm as Qe, f4 as mt, eb as Ye, fn as xt, el as gt, fo as vt, fp as wt, fq as kt, fr as _t, fs as St, ft as It, fu as bt, fv as Ot, fw as Tt, fx as At, bb as Fe, fy as Ht, fz as Mt, af as Pt, fA as be, fB as Et, fC as Ct, m as Ft, fD as Dt, fE as qt, M as Rt, fF as Gt, fG as Lt, fH as Bt, bn as Wt, fI as Ut } from "./shattered-chunk-gameNightEntry-ymntmiGq.js";
const zt = /* @__PURE__ */ new Set([
  "wand_magic_missile",
  "wand_fireblast",
  "wand_frost",
  "wand_lightning",
  "wand_disintegration",
  "wand_blast_wave",
  "wand_corruption",
  "wand_regrowth",
  "wand_tides",
  "wand_dawn",
  "wand_hush",
  "mages_staff",
  // the Thornstalker's bow (endless arrows) and the Lampbearer's psalter bolt are their classes' ranged attacks: a
  // harness that never fires them measures those classes without their main weapon
  "spirit_bow",
  "holy_tome"
]), Nt = /* @__PURE__ */ new Set(["seed_firebloom", "seed_icecap", "seed_sorrowmoss", "seed_earthroot", "seed_swiftthistle", "seed_dreamleaf", "seed_gritwort", "seed_hushbell"]), $t = ["scroll_teleport", "potion_invisibility", "scroll_terror", "scroll_lullaby", "potion_shielding", "scroll_stillness"], jt = /* @__PURE__ */ new Set(["potion_liquid_flame", "potion_frost", "potion_toxic_gas"]), Kt = [[1, 0], [-1, 0], [0, 1], [0, -1]], J = (a, d) => d.identified || a.state.identifiedTemplates.includes(d.templateId), b = (a, d) => a[d] = (a[d] ?? 0) + 1, Vt = (a) => a.heroClass === "cleric" && a.shield < 2 + a.level / 2;
function xe(a, d) {
  if (a.cursed && a.cursedKnown) return -99;
  const x = Math.max(0, (a.strReq ?? 10) - d) * 3;
  return a.category === "weapon" ? ((a.minDmg ?? 1) + (a.maxDmg ?? 4)) / 2 + a.level * 1.5 - x : a.category === "armor" ? (a.maxDr ?? 0) + a.level * (a.tier ?? 1) - x : 0;
}
function Qt(a, d, x, l) {
  const g = a.width, H = new Uint8Array(g * a.height), p = [x * g + d];
  H[p[0]] = 1;
  let k = null;
  for (; p.length; ) {
    const A = p.pop(), n = A % g, v = A / g | 0;
    if (!l.has(A)) {
      const y = Math.hypot(n - a.exit.x, v - a.exit.y);
      (!k || y < k.d) && (k = { x: n, y: v, d: y });
    }
    for (let y = -1; y <= 1; y++)
      for (let _ = -1; _ <= 1; _++) {
        const u = n + _, M = v + y;
        if (u < 0 || M < 0 || u >= g || M >= a.height) continue;
        const B = M * g + u;
        H[B] || !me(a.tiles[B].type, !1) || (H[B] = 1, p.push(B));
      }
  }
  return k;
}
function* rn(a, d, x, l = {}) {
  const g = l.policy === "strong", H = l.maxDepth ?? 25, p = l.maxTurns ?? 2e4, k = l.floorTurns ?? 700, A = l.unlocks === "all" ? it() : null, n = l.engine ?? new st({
    seed: a,
    difficulty: x,
    heroClass: d,
    maxDepth: H,
    ascensionLevel: l.ascension ?? 0,
    ...A ? { unlockedBoons: A.boons, unlockedRelics: A.relics, unlockedEncounters: A.encounters, unlockedKits: A.kits, altKit: !0 } : {}
  });
  n.confirmDangers = !1;
  const v = {}, y = {}, _ = /* @__PURE__ */ new Set(), u = (w, e) => {
    const s = w.templateId, P = n.useItem(w.id, e);
    return P && b(y, s), P;
  }, M = (w, e, s) => {
    const P = w.templateId, S = n.zapItem(w.id, e, s);
    return S && b(y, P), S;
  }, B = (w, e, s) => {
    const P = w.templateId, S = n.throwItem(w.id, e, s);
    return S && b(y, P), S;
  };
  n.state.boonOffer?.length && n.chooseStartBoon(n.state.boonOffer[0]);
  const R = () => n.state.hero.inventory.filter((w) => w.templateId === "iron_key" && (w.keyDepth === void 0 || w.keyDepth === n.state.currentDepth)).reduce((w, e) => w + e.quantity, 0), U = /* @__PURE__ */ new Map();
  let ee = 0, ge = 1;
  const ve = [];
  let oe = Z(n.state.hero), K = { dmg0: n.state.hero.damageTaken, oil: 0, heals0: 0, refills0: 0 };
  const re = (w) => Object.entries(y).reduce((e, [s, P]) => e + (w(s) ? P : 0), 0), c = (w) => {
    const e = n.state.hero, s = re((S) => S === "potion_healing"), P = re((S) => S.startsWith("oil_flask"));
    ve.push({
      depth: ge,
      turns: n.state.turn - ee,
      damageTaken: e.damageTaken - K.dmg0,
      heals: s - K.heals0,
      oilBurned: Math.round(K.oil),
      refills: P - K.refills0,
      inventory: e.inventory.length,
      gear: Math.round((e.equipment.weapon ? xe(e.equipment.weapon, e.strength) : 0) + (e.equipment.armor ? xe(e.equipment.armor, e.strength) : 0)),
      hpPct: +(Math.max(0, e.hp) / Math.max(1, e.maxHp)).toFixed(2),
      level: e.level,
      died: w
    }), K = { dmg0: e.damageTaken, oil: 0, heals0: s, refills0: P };
  };
  let O = !1, z = 0, N = /* @__PURE__ */ new Set(), G = null, V = 0;
  const we = () => n.state.turn - ee > k * 4;
  let ce = [], De = 0, le = null;
  const ke = (w, e) => C(n.getFloor(), w, e)?.type === W.Lava && n.state.hero.equipment.armor?.glyph !== "brimstone", Te = (w) => w.some((e) => ke(e.x, e.y));
  let ie = null;
  const qe = (w, e) => (C(n.getFloor(), w, e)?.toxicGas ?? 0) > 0.35, fe = (w) => {
    qe(n.state.hero.x, n.state.hero.y) && (ie = { x: w.x, y: w.y });
  }, Ae = (w) => {
    const e = n.getFloor();
    return w.filter((P) => (C(e, P.x, P.y)?.toxicGas ?? 0) > 0.8).length * Math.max(1, Math.round(1 + e.depth * 0.4)) >= n.state.hero.hp / 2;
  };
  let Re = 0, He;
  const Ge = /* @__PURE__ */ new Set(), de = [];
  let Le = 0;
  const ue = /* @__PURE__ */ new Map();
  for (let w = 0; w < p * 3 && n.state.status === "playing" && n.state.turn < p && (yield, n.state.status === "playing"); w++) {
    l.onStep?.(n);
    const e = n.state.hero, s = n.getFloor();
    if (n.freeSlots() <= 1) {
      const t = Je(e, n.evalCtx);
      t.length && n.salvageItems(t);
    }
    for (const t of n.groundItemsHere()) {
      if (n.freeSlots() > 0 || !at(e, t, n.evalCtx)) continue;
      const i = Ze(e, n.evalCtx);
      i && n.swapGroundItem(t.id, i.id, "salvage");
    }
    const P = Z(e);
    P < oe && (K.oil += oe - P), oe = P, s.depth !== ge && (c(!1), ge = s.depth, G = null, ie = null, ee = n.state.turn, N = /* @__PURE__ */ new Set());
    for (const t of e.inventory)
      _.has(t.id) || (_.add(t.id), b(v, t.templateId));
    if (e.relicOffer?.length && n.chooseRelic(rt(e.relicOffer) ?? ""), e.prepOffer && n.choosePrep(ct(e)), e.edgeOffer) {
      const t = Ee(e.edgeOffer.options);
      (!t || !n.chooseEdge(e.edgeOffer.itemId, t)) && n.declineEdge();
    }
    if (n.state.hasAmulet) {
      n.claimAmuletVictory();
      break;
    }
    const S = n.state.turn, Be = R();
    let E = n.getVisibleEnemies().filter((t) => !t.isAlly && t.hp > 0);
    de.push(e.y * s.width + e.x), de.length > 24 && de.shift(), de.length === 24 && new Set(de).size <= 3 && E.length && E.every((t) => t.aiState === "sleeping") && (Le = n.state.turn + 40), ce = E.length ? [] : [...ce.slice(-39), { at: e.y * s.width + e.x, hp: e.hp }], ce.length === 40 && new Set(ce.map((t) => t.at)).size <= 3 && e.hp <= ce[0].hp && (De = n.state.turn + 60, ce = []);
    const he = n.state.turn < De;
    n.state.turn < Le && (E = E.filter((t) => t.aiState !== "sleeping" || T(t.x, t.y, e.x, e.y) <= 1));
    const f = lt(E).filter((t) => (ue.get(t.id) ?? 0) < 12 || T(e.x, e.y, t.x, t.y) <= 1).sort((t, i) => Math.max(Math.abs(t.x - e.x), Math.abs(t.y - e.y)) - Math.max(Math.abs(i.x - e.x), Math.abs(i.y - e.y)))[0];
    if (l.policy === "rogue" && e.heroClass === "rogue" && Z(e) > 0) {
      const i = f && T(e.x, e.y, f.x, f.y) <= 1 && (f.aiState === "sleeping" || !f.alerted) && !ft(s, e.x, e.y) ? "doused" : "bright";
      (e.torchStance ?? "bright") !== i && n.setTorchStance(i) && b(y, `torch_${i}`);
    }
    if (ke(e.x, e.y) || (le = null), le) {
      const t = ne(s, e.x, e.y, le.x, le.y, { avoidHazards: !0, allowGoalOccupied: !0 });
      if (t.length > 0 && n.moveOrAct(t[0].x - e.x, t[0].y - e.y), n.state.turn !== S) continue;
    }
    if ((!qe(e.x, e.y) || C(s, e.x, e.y).fire > 0) && (ie = null), ie) {
      const t = e.hp < e.maxHp * 0.35 && e.inventory.find((r) => r.templateId === "potion_healing" && J(n, r));
      if (t && u(t)) continue;
      const i = n.planPathTo(ie.x, ie.y);
      if (i.length > 0 && n.moveOrAct(i[0].x - e.x, i[0].y - e.y), n.state.turn !== S) continue;
      ie = null;
    }
    if (n.isHeroInHazard() && n.escapeHazard() && n.state.turn !== S) continue;
    const pe = C(s, e.x, e.y);
    if (pe && (pe.toxicGas > 0.2 || pe.fire > 0)) {
      let t = null;
      for (let i = -1; i <= 1; i++)
        for (let r = -1; r <= 1; r++) {
          if (!r && !i) continue;
          const o = C(s, e.x + r, e.y + i);
          if (!o || !me(o.type, !1) || o.type === W.Lava || o.type === W.Chasm || dt(s, e.x, e.y, r, i) || s.enemies.some((m) => m.hp > 0 && m.x === e.x + r && m.y === e.y + i)) continue;
          const h = o.toxicGas + (o.fire > 0 ? 5 : 0);
          (!t || h < t.v) && (t = { dx: r, dy: i, v: h });
        }
      if (t && t.v < pe.toxicGas + (pe.fire > 0 ? 5 : 0) && (n.moveOrAct(t.dx, t.dy), n.state.turn !== S))
        continue;
    }
    if (e.hp < e.maxHp * 0.35 || g && n.getDotForecast().lethal) {
      const t = e.inventory.find((i) => i.templateId === "potion_healing" && J(n, i));
      if (t && u(t)) continue;
      if (f) {
        const i = e.inventory.find((o) => $t.includes(o.templateId) && J(n, o));
        if (i && u(i)) continue;
        const r = e.inventory.find((o) => o.category === "potion" && !J(n, o));
        if (r && u(r)) continue;
      }
    }
    if (f && !f.anchored && f.aiState === "hunting" && T(f.x, f.y, e.x, e.y) <= 2 && Vt(e)) {
      const t = e.inventory.find((i) => i.templateId === "holy_tome" && (i.charges ?? 0) > 0);
      if (t && M(t, e.x, e.y)) continue;
    }
    if (Z(e) <= Oe) {
      const t = e.inventory.find((r) => r.category === "fuel");
      if (t && u(t)) continue;
      const i = e.inventory.find((r) => r.category === "food");
      if (!t && i && E.length === 0 && Z(e) <= ut && ht(e) < pt && n.renderFood(i.id)) continue;
      if (!t && E.length === 0 && !we() && !he) {
        const r = (s.sconces ?? []).filter((o) => !o.lit && C(s, o.fx, o.fy)?.explored).sort((o, h) => +(h.id === He) - +(o.id === He) || T(e.x, e.y, o.fx, o.fy) - T(e.x, e.y, h.fx, h.fy)).find((o) => {
          if (e.x === o.fx && e.y === o.fy) return !0;
          const h = n.planPathTo(o.fx, o.fy);
          return h.length > 0 && !Te(h) && !Ae(h);
        });
        if (He = r?.id, r)
          if (e.x === r.fx && e.y === r.fy) {
            if (n.moveOrAct(r.x - e.x, r.y - e.y), n.state.turn !== S) continue;
          } else {
            const o = n.planPathTo(r.fx, r.fy);
            if (o.length > 0 && (n.moveOrAct(o[0].x - e.x, o[0].y - e.y), fe({ x: r.fx, y: r.fy }), n.state.turn !== S))
              continue;
          }
      }
    }
    if (E.length === 0 && e.hp < e.maxHp * 0.6) {
      const t = e.inventory.find((i) => i.category === "food" && i.templateId !== "mystery_meat");
      if (t && u(t)) continue;
    }
    if (E.length === 0 && yt(e)) {
      const t = e.inventory.find((i) => i.category === "food" && i.templateId !== "mystery_meat") ?? (Qe(e) ? e.inventory.find((i) => i.templateId === "mystery_meat") : void 0);
      if (t && u(t)) continue;
    }
    {
      const t = /* @__PURE__ */ new Set(), i = s.enemies.filter((r) => r.hp > 0 && !r.isAlly && r.windup && (E.includes(r) || r.isBoss));
      for (const r of i) for (const o of r.windup?.tiles ?? []) t.add(o.y * s.width + o.x);
      if (!l.ignoreMarks && t.has(e.y * s.width + e.x)) {
        const r = i.find((m) => m.windup?.tiles.some((F) => F.x === e.x && F.y === e.y));
        let o = null;
        for (let m = -1; m <= 1; m++)
          for (let F = -1; F <= 1; F++) {
            if (!F && !m) continue;
            const q = e.x + F, ae = e.y + m;
            if (t.has(ae * s.width + q)) continue;
            const I = C(s, q, ae);
            if (!I || !me(I.type, !1) || I.type === W.Lava || I.type === W.Chasm || I.toxicGas > 0.2 || I.fire > 0 || s.enemies.some((j) => j.hp > 0 && j.x === q && j.y === ae)) continue;
            const X = r ? T(q, ae, r.x, r.y) : 0;
            (!o || X < o.d) && (o = { dx: F, dy: m, d: X });
          }
        const h = o ? null : mt(s, e, i.flatMap((m) => m.windup?.tiles ?? []));
        if (h?.length && (o = { dx: h[0].x - e.x, dy: h[0].y - e.y, d: 0 }), o && (n.moveOrAct(o.dx, o.dy), n.state.turn !== S))
          continue;
        if (!o && !e.statuses.some((m) => m.kind === "braced") && n.brace()) {
          b(y, "brace");
          continue;
        }
      }
    }
    const Me = (t) => t.kind === "evil_eye" || t.kind === "vaelor", te = E.find((t) => (t.isBoss || Me(t)) && t.pumpedUp >= 1 && T(t.x, t.y, e.x, e.y) <= (Me(t) ? 7 : 3));
    if (te) {
      let t = null;
      for (let i = -1; i <= 1; i++)
        for (let r = -1; r <= 1; r++) {
          if (!r && !i) continue;
          const o = C(s, e.x + r, e.y + i);
          if (!o || !me(o.type, !1) || o.type === W.Lava || o.type === W.Chasm || o.toxicGas > 0.2 || o.fire > 0 || s.enemies.some((q) => q.hp > 0 && q.x === e.x + r && q.y === e.y + i)) continue;
          const h = T(e.x + r, e.y + i, te.x, te.y), m = Me(te) && !Ye(s, te.x, te.y, e.x + r, e.y + i, 8), F = h + (m ? 100 : 0);
          (m || h > T(e.x, e.y, te.x, te.y)) && (!t || F > t.d) && (t = { dx: r, dy: i, d: F });
        }
      if (t && (n.moveOrAct(t.dx, t.dy), n.state.turn !== S))
        continue;
    }
    if (f?.kind === "ironclad_colossus") {
      const t = s.tiles.findIndex((i) => i.type === W.PylonActive);
      if (t >= 0) {
        const i = t % s.width, r = t / s.width | 0;
        if (T(e.x, e.y, i, r) <= 1) n.moveOrAct(i - e.x, r - e.y);
        else {
          const o = ne(s, e.x, e.y, i, r, { avoidHazards: !1, allowGoalOccupied: !0 });
          o.length > 0 && n.moveOrAct(o[0].x - e.x, o[0].y - e.y);
        }
        if (n.state.turn !== S) continue;
      }
    }
    if (f) {
      const t = T(e.x, e.y, f.x, f.y);
      if ((g || e.heroClass === "duelist" || l.policy === "rogue" && e.heroClass === "rogue") && e.weaponCharges > 0 && f.aiState === "hunting") {
        const o = n.getWeaponArtInfo().range, h = xt(s, e, o, E, {
          isSurprise: (F) => gt(s, e, F)
        });
        if (h && n.useWeaponArt(h.x, h.y)) {
          b(y, "weapon_art");
          continue;
        }
        const m = e.hp / Math.max(1, e.maxHp);
        if (t <= o && (m < 0.65 || f.isBoss || f.eliteAffix || e.weaponCharges >= e.maxWeaponCharges) && n.useWeaponArt(f.x, f.y)) {
          b(y, "weapon_art");
          continue;
        }
      }
      if (t <= 2 && !e.statuses.some((o) => o.kind === "invisibility")) {
        const o = e.inventory.find((h) => h.templateId === "cloak_of_shadows" && (h.charges ?? 0) > 0);
        if (o && u(o)) continue;
      }
      const i = e.statuses.some((o) => o.kind === "invisibility" && o.source === "cloak");
      if (Ye(s, e.x, e.y, f.x, f.y) && vt(s, e.x, e.y, f.x, f.y) && t <= 6 && !i) {
        const o = [
          ...e.inventory.filter((I) => (I.category === "wand" || I.templateId === "mages_staff") && (I.charges ?? 0) > 0),
          ...e.equipment.weapon?.templateId === "mages_staff" && (e.equipment.weapon.charges ?? 0) > 0 ? [e.equipment.weapon] : []
        ], h = o.find(
          (I) => zt.has(I.templateId) && !(I.templateId === "wand_fireblast" && t <= 2) && !(I.templateId === "wand_lightning" && wt(s, e.x, e.y, f.x, f.y))
        );
        if (h && M(h, f.x, f.y)) continue;
        const m = o.find((I) => I.templateId === "wand_warding"), F = s.enemies.some((I) => I.isAlly && I.kind === "arcane_ward" && I.hp > 0);
        if (m && t >= 2 && !F) {
          const I = e.x + Math.sign(f.x - e.x), X = e.y + Math.sign(f.y - e.y), j = C(s, I, X);
          if (j && me(j.type, !1) && !n.getEnemyAt(I, X) && M(m, I, X)) continue;
        }
        const q = kt(s, e), ae = q && _t(e);
        if (q && ae && B(ae, q.x, q.y)) {
          b(y, "keg");
          continue;
        }
        if (t >= 2) {
          const I = e.inventory.find((Ie) => jt.has(Ie.templateId) && J(n, Ie) && t >= 3);
          if (I && B(I, f.x, f.y)) continue;
          const X = e.inventory.find((Ie) => Nt.has(Ie.templateId) && (g || t >= 3));
          if (X && B(X, f.x, f.y)) continue;
          const j = n.getQuickThrowOption();
          if (j && j.enemy.id === f.id && j.item.templateId !== "smoke_bomb" && B(j.item, f.x, f.y)) continue;
        }
      }
      if (e.statuses.some((o) => o.kind === "poison" || o.kind === "burning" || o.kind === "bleeding") && e.hp < e.maxHp * 0.6) {
        const o = e.inventory.find((h) => h.templateId === "seed_dreamleaf");
        if (o && u(o)) continue;
      }
      if (t <= 1 && e.hp < e.maxHp * 0.7) {
        const o = e.inventory.find((m) => m.templateId === "seed_earthroot");
        if (o && u(o)) continue;
        const h = !e.artifactBreath && St(e).find((m) => (m.templateId === "artifact_votive" && Z(e) > Oe * 2 || m.templateId === "artifact_tidestone") && (m.charges ?? 0) > 0);
        if (h && u(h)) continue;
      }
      if (e.statuses.some((o) => o.kind === "poison" || o.kind === "burning" || o.kind === "corrosion")) {
        const o = e.inventory.find((h) => h.templateId === "potion_undertow");
        if (o && u(o)) continue;
      }
    }
    if (f ? G = T(e.x, e.y, f.x, f.y) > 1 ? { x: f.x, y: f.y, ttl: 12 } : null : G && (G.ttl-- <= 0 || G.x === e.x && G.y === e.y) && (G = null), !f && G) {
      const t = n.planPathTo(G.x, G.y);
      if (t.length > 0 && t.length <= G.ttl + 1 && (n.moveOrAct(t[0].x - e.x, t[0].y - e.y), n.state.turn !== S))
        continue;
      G = null;
    }
    V = f ? V + 1 : 0;
    const ye = f && V > 60 ? E.find((t) => E.some((i) => i.summonerId === t.id)) : void 0;
    if (ye && T(e.x, e.y, ye.x, ye.y) > 1) {
      const t = n.planPathTo(ye.x, ye.y);
      if (t.length > 0 && !n.getEnemyAt(t[0].x, t[0].y) && (n.moveOrAct(t[0].x - e.x, t[0].y - e.y), n.state.turn !== S))
        continue;
    }
    if (f) {
      const t = Math.sign(f.x - e.x), i = Math.sign(f.y - e.y);
      if (Math.max(Math.abs(f.x - e.x), Math.abs(f.y - e.y)) <= 1) {
        if (It(n.getFloor(), e.x, e.y, f, n.state.turn) && e.hp > e.maxHp * 0.3 && n.kickAt(f.x, f.y)) continue;
        const r = e.hp > e.maxHp * 0.4 && !Ge.has(f.id) ? bt(s, e, f) : null;
        if (r && !r.now && T(r.x, r.y, e.x, e.y) === 1 && !E.some((h) => h.windup?.tiles.some((m) => m.x === r.x && m.y === r.y)) && (Ge.add(f.id), n.moveOrAct(r.x - e.x, r.y - e.y), n.state.turn !== S))
          continue;
        const o = Ot(s, e.x, e.y, f, (h, m) => E.some((F) => F.windup?.tiles.some((q) => q.x === h && q.y === m)));
        if (o && (n.moveOrAct(o.x - e.x, o.y - e.y), n.state.turn !== S))
          continue;
        n.moveOrAct(t, i);
      } else {
        const r = n.planPathTo(f.x, f.y);
        r.length > 14 && ue.set(f.id, (ue.get(f.id) ?? 0) + 1), !l.ignoreMarks && r.length > 0 && E.some((h) => h.isBoss && h.windup?.tiles.some((m) => m.x === r[0].x && m.y === r[0].y)) ? n.waitTurn() : r.length > 0 ? n.moveOrAct(r[0].x - e.x, r[0].y - e.y) : (ue.set(f.id, (ue.get(f.id) ?? 0) + 1), n.waitTurn());
      }
      n.state.turn === S && n.waitTurn();
      continue;
    }
    if (!he && on(n, y, l.shopPlan) || Zt(n, u)) continue;
    const tt = e.strength, _e = Tt(e, { score: (t) => xe(t, tt) });
    if (_e && (b(y, _e.templateId), n.equipItem(_e.id, At(e, _e))))
      continue;
    if (Fe(e) < 60) {
      const t = e.inventory.find((i) => i.templateId === "seed_hushbell");
      if (t && u(t)) continue;
    }
    const We = e.inventory.find((t) => t.templateId === "scroll_rekindling");
    if (We && e.inventory.some((t) => t.category === "wand" && t.charges === 0) && u(We)) continue;
    const Ue = e.inventory.find((t) => t.templateId === "seed_lanternmoss");
    if (Ue && !s.enemies.some((t) => t.hp > 0 && !t.isAlly && s.tiles[t.y * s.width + t.x].visible) && u(Ue)) continue;
    const ze = e.inventory.find((t) => t.templateId === "seed_sungrass");
    if (ze && e.hp < e.maxHp * 0.6 && u(ze)) continue;
    if (R() > 0 && !he) {
      let t = null;
      for (let i = 0; i < s.tiles.length && !t; i++)
        s.tiles[i].type === W.DoorLocked && s.tiles[i].explored && (t = { x: i % s.width, y: i / s.width | 0 });
      if (t) {
        if (T(e.x, e.y, t.x, t.y) <= 1)
          n.moveOrAct(t.x - e.x, t.y - e.y);
        else {
          const i = ne(s, e.x, e.y, t.x, t.y, { avoidHazards: !0, allowGoalOccupied: !0 });
          i.length > 1 && (n.moveOrAct(i[0].x - e.x, i[0].y - e.y), fe(t));
        }
        if (R() < Be && b(y, "iron_key"), n.state.turn !== S) continue;
      }
    }
    const Ne = e.inventory.find((t) => t.templateId === "potion_strength" && J(n, t));
    if (Ne && u(Ne)) continue;
    const $e = e.inventory.find((t) => t.templateId === "scroll_enchantment" && J(n, t));
    if ($e && e.equipment.weapon && !e.equipment.weapon.enchant && u($e)) continue;
    const je = e.inventory.find((t) => t.templateId === "scroll_upgrade" && J(n, t));
    if (je && e.equipment.weapon && u(je, (e.equipment.armor && e.equipment.armor.level < e.equipment.weapon.level ? e.equipment.armor : e.equipment.weapon).id)) continue;
    const Ke = e.inventory.find((t) => (t.category === "potion" || t.category === "scroll") && !J(n, t));
    if (Ke && e.hp > e.maxHp * 0.6 && u(Ke)) continue;
    if (!(s.breathing !== void 0 && C(s, e.x, e.y)?.roomId === s.breathing.roomId) && e.hp < e.maxHp * (g ? 1 : 0.9) && Z(e) > 70 && !Qe(e)) {
      const t = n.mendHere();
      if (e.hp < t.upTo && n.restUntilHealed(120) > 0) continue;
      if (e.hp < e.maxHp * 0.85 && t.held === "line" && Ht(s, e) > 0 && !we() && !he && n.state.turn > Re) {
        const i = Yt(n, 24);
        if (i && Xt(n, i)) {
          fe(i);
          continue;
        }
        i || (Re = n.state.turn + 60);
      }
    }
    const nt = !!C(s, s.exit.x, s.exit.y)?.explored, L = l.heart && s.heart, Ve = L ? C(s, L.x, L.y)?.roomId ?? -1 : -1;
    if (L && l.heart === "always" && (U.get(s.depth) ?? 0) < 90 && e.hp > e.maxHp * 0.6) {
      U.set(s.depth, (U.get(s.depth) ?? 0) + 1);
      const t = T(e.x, e.y, L.x, L.y), r = s.chests.find((o) => o.x === L.x && o.y === L.y) || L.kind === "strange" || L.kind === "altar" || L.kind === "meeting";
      if (t === 1 && r) {
        if (U.set(s.depth, (U.get(s.depth) ?? 0) + 30), n.moveOrAct(L.x - e.x, L.y - e.y), n.state.turn !== S) continue;
      } else if (t > 0) {
        const o = ne(s, e.x, e.y, L.x, L.y, { avoidHazards: !0, allowGoalOccupied: !0 });
        if (o.length > 0) {
          if (n.moveOrAct(o[0].x - e.x, o[0].y - e.y), n.state.turn !== S) continue;
        } else U.set(s.depth, 99);
      }
    }
    const ot = l.heart === "never" && Ve >= 0 ? (t, i) => C(s, t, i)?.roomId !== Ve : void 0, Se = he ? null : n.state.turn - ee < k || !nt && !we() ? n.findAutoExploreTarget(ot) : null, Pe = C(s, e.x, e.y);
    if (!Se && Pe?.type === W.StairsDown && !n.isOnPerilousStairs() && n.useStairs())
      continue;
    let Y = Se ?? s.exit, $ = n.planPathTo(Y.x, Y.y);
    if ($.length === 0 && ($ = ne(s, e.x, e.y, Y.x, Y.y, { avoidHazards: !1, allowGoalOccupied: !0 })), Se && (Te($) || Ae($))) {
      const t = ne(s, e.x, e.y, s.exit.x, s.exit.y, { avoidHazards: !0, allowGoalOccupied: !0 });
      if (Pe?.type === W.StairsDown && !n.isOnPerilousStairs() && n.useStairs()) continue;
      t.length > 0 && !Te(t) && !Ae(t) && (Y = s.exit, $ = t);
    }
    const se = we() && s.breathing && s.rooms[s.breathing.roomId];
    if (se && $.length > 0) {
      const t = /* @__PURE__ */ new Map();
      for (let i = se.y; i < se.y + se.h; i++) for (let r = se.x; r < se.x + se.w; r++) t.set(i * s.width + r, 10);
      $ = ne(s, e.x, e.y, Y.x, Y.y, { avoidHazards: !0, allowGoalOccupied: !0, extraCost: t });
    }
    if ($.length > 0)
      ke($[0].x, $[0].y) && (le = Y), n.moveOrAct($[0].x - e.x, $[0].y - e.y), fe(Y);
    else if (!Se && Pe?.type === W.StairsDown)
      n.useStairs();
    else {
      if (Kt.some(([r, o]) => C(s, e.x + r, e.y + o)?.type === W.Chasm) && !Mt(s, e.x, e.y) && n.fallIntoChasm()) continue;
      const i = Qt(s, e.x, e.y, N);
      if (i && (i.x !== e.x || i.y !== e.y)) {
        const r = ne(s, e.x, e.y, i.x, i.y, { avoidHazards: !1 });
        r.length > 0 && ke(r[0].x, r[0].y) && (le = i), r.length > 0 ? (n.moveOrAct(r[0].x - e.x, r[0].y - e.y), fe(i)) : N.add(i.y * s.width + i.x);
      } else {
        for (let r = -4; r <= 4; r++)
          for (let o = -4; o <= 4; o++) N.add((e.y + r) * s.width + e.x + o);
        n.searchArea();
      }
    }
    if (R() < Be && b(y, "iron_key"), n.state.turn === S) {
      if (z++, n.waitTurn(), z > 400) {
        O = !0;
        break;
      }
    } else
      z = 0;
  }
  c(n.state.status === "dead");
  const D = n.state;
  return l.trace && console.log(D.log.slice(-25).map((w) => w.text).join(`
`)), {
    seed: a,
    heroClass: d,
    subclass: D.hero.subclass !== "none" ? D.hero.subclass : void 0,
    difficulty: x,
    won: D.status === "victory",
    deepest: D.hero.deepestFloor,
    diedOn: D.status === "dead" ? D.currentDepth : null,
    cause: D.status === "dead" ? D.causeOfDeath || "unknown" : null,
    turns: D.turn,
    stuck: O,
    damageDealt: D.hero.damageDealt,
    damageTaken: D.hero.damageTaken,
    healingConsumed: D.runStats?.healingConsumed ?? 0,
    torchOilUsed: D.runStats?.torchOilUsed ?? 0,
    relics: D.hero.runRelics ? [...D.hero.runRelics] : [],
    picked: v,
    used: y,
    floors: ve
  };
}
const Ce = /* @__PURE__ */ new WeakMap(), et = (a, d, x) => Ce.get(a)?.get(`${d},${x}`) ?? 0;
function Yt(a, d) {
  const x = a.getFloor(), { x: l, y: g } = a.state.hero, H = [
    ...(x.sconces ?? []).filter((p) => p.lit || et(x, p.x, p.y) < 3).map((p) => ({ x: p.fx, y: p.fy, ...p.lit ? {} : { cold: { x: p.x, y: p.y } } })),
    ...(x.campfires ?? []).map((p) => ({ x: p.x, y: p.y }))
  ].filter((p) => C(x, p.x, p.y)?.explored && T(l, g, p.x, p.y) <= d).sort((p, k) => T(l, g, p.x, p.y) - T(l, g, k.x, k.y));
  for (const p of H.slice(0, 3)) {
    if (l === p.x && g === p.y) return p;
    const k = a.planPathTo(p.x, p.y);
    if (k.length > 0 && k.length <= d) return p;
  }
  return null;
}
function Xt(a, d) {
  const x = a.state.turn, l = a.state.hero;
  if (l.x === d.x && l.y === d.y) {
    if (!d.cold) return !1;
    const g = a.getFloor();
    Ce.set(g, (Ce.get(g) ?? /* @__PURE__ */ new Map()).set(`${d.cold.x},${d.cold.y}`, et(g, d.cold.x, d.cold.y) + 1)), a.moveOrAct(d.cold.x - l.x, d.cold.y - l.y);
  } else {
    const g = a.planPathTo(d.x, d.y);
    if (g.length === 0) return !1;
    a.moveOrAct(g[0].x - l.x, g[0].y - l.y);
  }
  return a.state.turn !== x;
}
const Jt = 45;
function Zt(a, d) {
  const x = a.state.hero;
  if (Fe(x) >= Jt || (x.sanityWard ?? 0) > 0) return !1;
  const l = x.inventory.find((H) => H.templateId === "wick_cordial");
  if (l) return d(l);
  const g = Z(x) < Oe ? x.inventory.find((H) => H.templateId === "vigil_candle") : void 0;
  return !!(g && !a.getFloor().flares?.some((H) => H.candle && T(H.x, H.y, x.x, x.y) <= 3) && d(g));
}
const en = [
  [["potion_healing"], 4],
  [["oil_flask", "oil_flask_large"], 3],
  [["ration", "meat_pie", "honeyed_stew"], 3]
], tn = { balanced: 0, supplies: 2, forge: -1, wares: 0, hoard: 0 }, Q = 110;
function nn(a, d, x = "balanced") {
  const l = a.state.hero, g = x === "balanced" || x === "forge" || x === "supplies", H = l.inventory.filter((v) => {
    if (v.category !== "weapon" && v.category !== "armor") return Ft(v) && !Dt(l, v);
    const y = l.equipment[v.category];
    return xe(v, l.strength) <= (y ? xe(y, l.strength) : -1);
  }), p = /* @__PURE__ */ new Set([...Je(l, a.evalCtx), ...H.filter((v) => !v.locked && !v.favorite).map((v) => v.id)]);
  for (const v of p) a.sellItems([v], !1).ok && b(d, "sold");
  const k = () => a.getFloor().shopItems, A = (v, y) => {
    const _ = k().findIndex((R) => v(R.item.templateId) && R.price <= l.gold - y);
    if (_ < 0) return !1;
    const { id: u, templateId: M } = k()[_].item, B = a.freeSlots() <= 0 ? Ze(l, a.evalCtx)?.id : void 0;
    return !a.buyShopItem(_, u) && !(B && a.buyShopItem(_, u, B)) ? !1 : (b(d, `shop:${M}`), !0);
  }, n = (v, y, _ = 0) => {
    const u = y ? a.getShopServices().find((M) => M.id === v) : void 0;
    u && u.from !== null && !u.sanity && u.from <= l.gold - _ && a.useShopService({ service: v, price: u.from }) && b(d, `service:${v}`);
  };
  n("alms", !0), n("mend", l.hp < l.maxHp * 0.55), n("steady", Fe(l) < 60), n("refuel", Z(l) < Oe * 1.5);
  for (const [v, y] of en) {
    const _ = () => l.inventory.filter((u) => v.includes(u.templateId)).reduce((u, M) => u + M.quantity, 0);
    for (; _() < y + tn[x] && A((u) => v.includes(u), 0); ) ;
  }
  if (x !== "hoard") {
    if (x === "supplies") {
      const v = (y) => l.inventory.some((_) => _.templateId === y);
      for (const y of ["wick_cordial", "vigil_candle", "potion_shielding"]) v(y) || A((_) => _ === y, 0);
    }
    for (let v = 0; v < 24; v++) {
      const y = k().findIndex((c) => {
        const O = c.item.category;
        if (O !== "weapon" && O !== "armor" || c.price > l.gold - Q) return !1;
        const z = a.evaluateItem(c.item);
        return !c.item.cursed && z.verdict === "upgrade" && z.ratio > 1.2;
      });
      if (y >= 0) {
        const c = k()[y].item;
        if (a.buyShopItem(y, c.id)) {
          a.equipItem(c.id), b(d, "shop:gear");
          return;
        }
      }
      if (A((c) => c === "potion_strength" || c === "scroll_upgrade" || c === "pack_strap", Q)) continue;
      const _ = a.getShopServices(), u = _.find((c) => c.id === "identify")?.targets.find((c) => c.worn);
      if (u && u.price <= l.gold - Q && a.useShopService({ service: "identify", itemId: u.item.id, price: u.price })) continue;
      const M = _.find((c) => c.id === "uncurse")?.targets.find((c) => c.worn);
      if (M && M.price <= l.gold && a.useShopService({ service: "uncurse", itemId: M.item.id, price: M.price })) continue;
      const B = /* @__PURE__ */ new Set(["spirit_bow", "holy_tome"]), R = _.find((c) => c.id === "temper")?.targets.filter((c) => !c.refusal && (c.worn || B.has(c.item.templateId))).sort((c, O) => c.price - O.price)[0], U = _.find((c) => c.id === "enchant")?.targets.find((c) => c.worn && !c.refusal && !(c.item.category === "armor" ? c.item.glyph : c.item.enchant));
      if (U && U.price <= l.gold - Q) {
        const c = a.getFloor().merchant.enchants.find((O) => qt(O) === (U.item.category === "armor"));
        if (c && a.useShopService({ service: "enchant", itemId: U.item.id, enchant: c, price: U.price })) {
          b(d, "service:enchant");
          continue;
        }
      }
      const ee = (c, O, z) => {
        const N = _.find((V) => V.id === c)?.targets.find((V) => V.worn && !V.refusal && !O(V.item) && V.price <= l.gold - Q), G = N && z(N.item);
        return !N || !G || !a.useShopService({ service: c, itemId: N.item.id, enchant: G, price: N.price }) ? !1 : (b(d, `service:${c}`), !0);
      };
      if (ee("imbue", (c) => !!c.imbued, (c) => {
        const O = Bt(a.getFloor()).filter((z) => Wt(c, z));
        return O.find((z) => Ut(l).some((N) => N.theme === z)) ?? O[0];
      })) continue;
      const ve = () => ee("edge", (c) => !!c.honed, (c) => Ee(Gt.filter((O) => O.slot === c.category && !c.edges?.includes(O.id)).map((O) => O.id)));
      if (ee("attune", (c) => !!c.socketedRune, () => Lt(a.getFloor())[0]) || (!g || R && R.price > 260 || !R) && ve()) continue;
      if (g && R && R.price <= l.gold - Q && a.useShopService({ service: "temper", itemId: R.item.id, price: R.price })) {
        b(d, "service:temper");
        const c = l.edgeOffer;
        c && a.chooseEdge(c.itemId, Ee(c.options) ?? c.options[0]);
        continue;
      }
      const oe = l.gold > Q * 3 && _.find((c) => c.id === "recast")?.targets.filter((c) => c.worn && !c.refusal && c.price <= l.gold - Q * 2).sort((c, O) => c.price - O.price)[0];
      if (oe && a.useShopService({ service: "recast", itemId: oe.item.id, price: oe.price })) {
        b(d, "service:recast");
        continue;
      }
      if (A((c) => c === "potion_shielding" || c === "artifact_chalice" || c === "artifact_hourglass", Q * 2)) continue;
      const K = _.find((c) => c.id === "charge")?.targets.filter((c) => !c.refusal && !Rt(l, c.item) && (c.item.charges ?? 0) === 0 && c.price <= l.gold - Q).sort((c, O) => O.item.level - c.item.level)[0];
      if (K && a.useShopService({ service: "charge", itemId: K.item.id, price: K.price })) {
        b(d, "service:charge");
        continue;
      }
      const re = _.find((c) => c.id === "restock");
      if (re?.from && re.from * 8 <= l.gold && a.getFloor().merchant.restocks < 2 && a.useShopService({ service: "restock", price: re.from })) {
        b(d, "service:restock");
        continue;
      }
      break;
    }
  }
}
const Xe = /* @__PURE__ */ new WeakSet();
function on(a, d, x) {
  const l = a.state.hero;
  if (l.subclass === "none" && l.level >= 3) {
    const k = Pt[l.heroClass];
    k?.subclasses.length && a.chooseSubclass(k.subclasses[0].id);
  }
  if ((l.pendingLevelUpChoices?.length ?? 0) > 0) {
    const k = [...l.pendingLevelUpChoices].sort((A, n) => be(l, A.talentId) - be(l, n.talentId))[0];
    a.chooseLevelUpTalent(k.talentId) && b(d, `talent:${k.talentId.replace(/^[a-z]+_(?=arms|iron|hearty)/, "")}`);
  }
  for (; l.talentPoints > 0; ) {
    const k = Et(l, Ct.map((A) => A.id)).sort((A, n) => be(l, A) - be(l, n));
    if (!k.length || !a.spendTalentPoint(k[0])) break;
    b(d, `talent:${k[0].replace(/^[a-z]+_(?=arms|iron|hearty)/, "")}`);
  }
  const g = a.getFloor().merchant, H = C(a.getFloor(), l.x, l.y), p = g?.kind === "lampless" && x === "wares" && a.getFloor().rooms[H?.roomId ?? -1]?.kind === "shop" && !a.getVisibleEnemies().some((k) => !k.isAlly && k.hp > 0);
  if (p && !a.isInShop() && !Xe.has(g) && a.setTorchStance("low") && Xe.add(g), a.isInShop()) {
    const k = a.state.turn;
    if (nn(a, d, x), p && a.setTorchStance("bright"), a.state.turn !== k) return !0;
  }
  return a.isNearQuestNpc() && a.interactQuestNpc("armor") ? (b(d, "quest"), !0) : !1;
}
export {
  rn as botGameSteps,
  on as develop,
  xe as gearScore,
  Vt as lowBarrier,
  Zt as steadyMind
};
