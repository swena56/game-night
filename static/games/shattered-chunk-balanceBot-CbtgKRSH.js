import { f2 as it, cz as st, dH as J, f3 as Je, f4 as at, ai as et, f5 as rt, f6 as ct, f7 as Pe, f8 as T, f9 as lt, fa as dt, eZ as ne, dM as C, em as xe, dN as U, fb as ft, dL as be, eA as ut, fc as pt, fd as ht, fe as yt, ff as Ye, eY as mt, e6 as Xe, fg as xt, ef as gt, fh as vt, fi as wt, fj as kt, fk as _t, fl as St, fm as It, fn as bt, ag as Ce, fo as Ot, fp as Tt, H as At, fq as Ie, fr as Ht, fs as Mt, ft as Pt, aG as Et, fu as Ct, fv as Ft, fw as qt, av as Dt, dg as Rt } from "./shattered-chunk-gameNightEntry-Dh9JOYot.js";
const Lt = /* @__PURE__ */ new Set([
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
]), Gt = /* @__PURE__ */ new Set(["seed_firebloom", "seed_icecap", "seed_sorrowmoss", "seed_earthroot", "seed_swiftthistle", "seed_dreamleaf", "seed_gritwort", "seed_hushbell"]), Bt = ["scroll_teleport", "potion_invisibility", "scroll_terror", "scroll_lullaby", "potion_shielding", "potion_dusk", "scroll_stillness", "potion_stoneblood", "scroll_way_back"], Ut = /* @__PURE__ */ new Set(["potion_liquid_flame", "potion_frost", "potion_toxic_gas"]), zt = [[1, 0], [-1, 0], [0, 1], [0, -1]], Z = (a, f) => f.identified || a.state.identifiedTemplates.includes(f.templateId), b = (a, f) => a[f] = (a[f] ?? 0) + 1, Wt = (a) => a.heroClass === "cleric" && a.shield < 2 + a.level / 2;
function de(a, f) {
  if (a.cursed && a.cursedKnown) return -99;
  const g = Math.max(0, (a.strReq ?? 10) - f) * 3;
  return a.category === "weapon" ? ((a.minDmg ?? 1) + (a.maxDmg ?? 4)) / 2 + a.level * 1.5 - g : a.category === "armor" ? (a.maxDr ?? 0) + a.level * (a.tier ?? 1) - g : 0;
}
function Nt(a, f, g, l) {
  const v = a.width, H = new Uint8Array(v * a.height), h = [g * v + f];
  H[h[0]] = 1;
  let k = null;
  for (; h.length; ) {
    const A = h.pop(), n = A % v, m = A / v | 0;
    if (!l.has(A)) {
      const x = Math.hypot(n - a.exit.x, m - a.exit.y);
      (!k || x < k.d) && (k = { x: n, y: m, d: x });
    }
    for (let x = -1; x <= 1; x++)
      for (let _ = -1; _ <= 1; _++) {
        const u = n + _, M = m + x;
        if (u < 0 || M < 0 || u >= v || M >= a.height) continue;
        const B = M * v + u;
        H[B] || !xe(a.tiles[B].type, !1) || (H[B] = 1, h.push(B));
      }
  }
  return k;
}
function* tn(a, f, g, l = {}) {
  const v = l.policy === "strong", H = l.maxDepth ?? 25, h = l.maxTurns ?? 2e4, k = l.floorTurns ?? 700, A = l.unlocks === "all" ? it() : null, n = l.engine ?? new st({
    seed: a,
    difficulty: g,
    heroClass: f,
    maxDepth: H,
    ascensionLevel: l.ascension ?? 0,
    ...A ? { unlockedBoons: A.boons, unlockedRelics: A.relics, unlockedEncounters: A.encounters, unlockedKits: A.kits, altKit: !0 } : {}
  });
  n.confirmDangers = !1;
  const m = {}, x = {}, _ = /* @__PURE__ */ new Set(), u = (w, e) => {
    const s = w.templateId, P = n.useItem(w.id, e);
    return P && b(x, s), P;
  }, M = (w, e, s) => {
    const P = w.templateId, S = n.zapItem(w.id, e, s);
    return S && b(x, P), S;
  }, B = (w, e, s) => {
    const P = w.templateId, S = n.throwItem(w.id, e, s);
    return S && b(x, P), S;
  };
  n.state.boonOffer?.length && n.chooseStartBoon(n.state.boonOffer[0]);
  const R = () => n.state.hero.inventory.filter((w) => w.templateId === "iron_key" && (w.keyDepth === void 0 || w.keyDepth === n.state.currentDepth)).reduce((w, e) => w + e.quantity, 0), z = /* @__PURE__ */ new Map();
  let ee = 0, ge = 1;
  const ve = [];
  let oe = J(n.state.hero), K = { dmg0: n.state.hero.damageTaken, oil: 0, heals0: 0, refills0: 0 };
  const re = (w) => Object.entries(x).reduce((e, [s, P]) => e + (w(s) ? P : 0), 0), c = (w) => {
    const e = n.state.hero, s = re((S) => S === "potion_healing"), P = re((S) => S.startsWith("oil_flask"));
    ve.push({
      depth: ge,
      turns: n.state.turn - ee,
      damageTaken: e.damageTaken - K.dmg0,
      heals: s - K.heals0,
      oilBurned: Math.round(K.oil),
      refills: P - K.refills0,
      inventory: e.inventory.length,
      gear: Math.round((e.equipment.weapon ? de(e.equipment.weapon, e.strength) : 0) + (e.equipment.armor ? de(e.equipment.armor, e.strength) : 0)),
      hpPct: +(Math.max(0, e.hp) / Math.max(1, e.maxHp)).toFixed(2),
      level: e.level,
      died: w
    }), K = { dmg0: e.damageTaken, oil: 0, heals0: s, refills0: P };
  };
  let O = !1, W = 0, N = /* @__PURE__ */ new Set(), L = null, V = 0;
  const we = () => n.state.turn - ee > k * 4;
  let ce = [], Fe = 0, le = null;
  const ke = (w, e) => C(n.getFloor(), w, e)?.type === U.Lava && n.state.hero.equipment.armor?.glyph !== "brimstone", Oe = (w) => w.some((e) => ke(e.x, e.y));
  let ie = null;
  const qe = (w, e) => (C(n.getFloor(), w, e)?.toxicGas ?? 0) > 0.35, fe = (w) => {
    qe(n.state.hero.x, n.state.hero.y) && (ie = { x: w.x, y: w.y });
  }, Te = (w) => {
    const e = n.getFloor();
    return w.filter((P) => (C(e, P.x, P.y)?.toxicGas ?? 0) > 0.8).length * Math.max(1, Math.round(1 + e.depth * 0.4)) >= n.state.hero.hp / 2;
  };
  let De = 0, Ae;
  const Re = /* @__PURE__ */ new Set(), ue = [];
  let Le = 0;
  const pe = /* @__PURE__ */ new Map();
  for (let w = 0; w < h * 3 && n.state.status === "playing" && n.state.turn < h && (yield, n.state.status === "playing"); w++) {
    l.onStep?.(n);
    const e = n.state.hero, s = n.getFloor();
    if (n.freeSlots() <= 1) {
      const t = Je(e, n.evalCtx);
      t.length && n.salvageItems(t);
    }
    for (const t of n.groundItemsHere()) {
      if (n.freeSlots() > 0 || !at(e, t, n.evalCtx)) continue;
      const o = et(e, n.evalCtx);
      o && n.swapGroundItem(t.id, o.id, "salvage");
    }
    const P = J(e);
    P < oe && (K.oil += oe - P), oe = P, s.depth !== ge && (c(!1), ge = s.depth, L = null, ie = null, ee = n.state.turn, N = /* @__PURE__ */ new Set());
    for (const t of e.inventory)
      _.has(t.id) || (_.add(t.id), b(m, t.templateId));
    if (e.relicOffer?.length && n.chooseRelic(rt(e.relicOffer) ?? ""), e.prepOffer && n.choosePrep(ct(e)), e.edgeOffer) {
      const t = Pe(e.edgeOffer.options);
      (!t || !n.chooseEdge(e.edgeOffer.itemId, t)) && n.declineEdge();
    }
    if (n.state.hasAmulet) {
      n.claimAmuletVictory();
      break;
    }
    const S = n.state.turn, Ge = R();
    let E = n.getVisibleEnemies().filter((t) => !t.isAlly && t.hp > 0);
    ue.push(e.y * s.width + e.x), ue.length > 24 && ue.shift(), ue.length === 24 && new Set(ue).size <= 3 && E.length && E.every((t) => t.aiState === "sleeping") && (Le = n.state.turn + 40), ce = E.length ? [] : [...ce.slice(-39), { at: e.y * s.width + e.x, hp: e.hp }], ce.length === 40 && new Set(ce.map((t) => t.at)).size <= 3 && e.hp <= ce[0].hp && (Fe = n.state.turn + 60, ce = []);
    const he = n.state.turn < Fe;
    n.state.turn < Le && (E = E.filter((t) => t.aiState !== "sleeping" || T(t.x, t.y, e.x, e.y) <= 1));
    const d = lt(E).filter((t) => (pe.get(t.id) ?? 0) < 12 || T(e.x, e.y, t.x, t.y) <= 1).sort((t, o) => Math.max(Math.abs(t.x - e.x), Math.abs(t.y - e.y)) - Math.max(Math.abs(o.x - e.x), Math.abs(o.y - e.y)))[0];
    if (l.policy === "rogue" && e.heroClass === "rogue" && J(e) > 0) {
      const o = d && T(e.x, e.y, d.x, d.y) <= 1 && (d.aiState === "sleeping" || !d.alerted) && !dt(s, e.x, e.y) ? "doused" : "bright";
      (e.torchStance ?? "bright") !== o && n.setTorchStance(o) && b(x, `torch_${o}`);
    }
    if (ke(e.x, e.y) || (le = null), le) {
      const t = ne(s, e.x, e.y, le.x, le.y, { avoidHazards: !0, allowGoalOccupied: !0 });
      if (t.length > 0 && n.moveOrAct(t[0].x - e.x, t[0].y - e.y), n.state.turn !== S) continue;
    }
    if ((!qe(e.x, e.y) || C(s, e.x, e.y).fire > 0) && (ie = null), ie) {
      const t = e.hp < e.maxHp * 0.35 && e.inventory.find((r) => r.templateId === "potion_healing" && Z(n, r));
      if (t && u(t)) continue;
      const o = n.planPathTo(ie.x, ie.y);
      if (o.length > 0 && n.moveOrAct(o[0].x - e.x, o[0].y - e.y), n.state.turn !== S) continue;
      ie = null;
    }
    if (n.isHeroInHazard() && n.escapeHazard() && n.state.turn !== S) continue;
    const ye = C(s, e.x, e.y);
    if (ye && (ye.toxicGas > 0.2 || ye.fire > 0)) {
      let t = null;
      for (let o = -1; o <= 1; o++)
        for (let r = -1; r <= 1; r++) {
          if (!r && !o) continue;
          const i = C(s, e.x + r, e.y + o);
          if (!i || !xe(i.type, !1) || i.type === U.Lava || i.type === U.Chasm || ft(s, e.x, e.y, r, o) || s.enemies.some((y) => y.hp > 0 && y.x === e.x + r && y.y === e.y + o)) continue;
          const p = i.toxicGas + (i.fire > 0 ? 5 : 0);
          (!t || p < t.v) && (t = { dx: r, dy: o, v: p });
        }
      if (t && t.v < ye.toxicGas + (ye.fire > 0 ? 5 : 0) && (n.moveOrAct(t.dx, t.dy), n.state.turn !== S))
        continue;
    }
    if (e.hp < e.maxHp * 0.35 || v && n.getDotForecast().lethal) {
      const t = e.inventory.find((o) => o.templateId === "potion_healing" && Z(n, o));
      if (t && u(t)) continue;
      if (d) {
        const o = e.inventory.find((i) => Bt.includes(i.templateId) && Z(n, i));
        if (o && u(o)) continue;
        const r = e.inventory.find((i) => i.category === "potion" && !Z(n, i));
        if (r && u(r)) continue;
      }
    }
    if (d && !d.anchored && d.aiState === "hunting" && T(d.x, d.y, e.x, e.y) <= 2 && Wt(e)) {
      const t = e.inventory.find((o) => o.templateId === "holy_tome" && (o.charges ?? 0) > 0);
      if (t && M(t, e.x, e.y)) continue;
    }
    if (J(e) <= be) {
      const t = e.inventory.find((r) => r.category === "fuel");
      if (t && u(t)) continue;
      const o = e.inventory.find((r) => r.category === "food");
      if (!t && o && E.length === 0 && J(e) <= ut && pt(e) < ht && n.renderFood(o.id)) continue;
      if (!t && E.length === 0 && !we() && !he) {
        const r = (s.sconces ?? []).filter((i) => !i.lit && C(s, i.fx, i.fy)?.explored).sort((i, p) => +(p.id === Ae) - +(i.id === Ae) || T(e.x, e.y, i.fx, i.fy) - T(e.x, e.y, p.fx, p.fy)).find((i) => {
          if (e.x === i.fx && e.y === i.fy) return !0;
          const p = n.planPathTo(i.fx, i.fy);
          return p.length > 0 && !Oe(p) && !Te(p);
        });
        if (Ae = r?.id, r)
          if (e.x === r.fx && e.y === r.fy) {
            if (n.moveOrAct(r.x - e.x, r.y - e.y), n.state.turn !== S) continue;
          } else {
            const i = n.planPathTo(r.fx, r.fy);
            if (i.length > 0 && (n.moveOrAct(i[0].x - e.x, i[0].y - e.y), fe({ x: r.fx, y: r.fy }), n.state.turn !== S))
              continue;
          }
      }
    }
    if (E.length === 0 && e.hp < e.maxHp * 0.6) {
      const t = e.inventory.find((o) => o.category === "food" && o.templateId !== "mystery_meat");
      if (t && u(t)) continue;
    }
    if (E.length === 0 && yt(e)) {
      const t = e.inventory.find((o) => o.category === "food" && o.templateId !== "mystery_meat") ?? (Ye(e) ? e.inventory.find((o) => o.templateId === "mystery_meat") : void 0);
      if (t && u(t)) continue;
    }
    {
      const t = /* @__PURE__ */ new Set(), o = s.enemies.filter((r) => r.hp > 0 && !r.isAlly && r.windup && (E.includes(r) || r.isBoss));
      for (const r of o) for (const i of r.windup?.tiles ?? []) t.add(i.y * s.width + i.x);
      if (!l.ignoreMarks && t.has(e.y * s.width + e.x)) {
        const r = o.find((y) => y.windup?.tiles.some((F) => F.x === e.x && F.y === e.y));
        let i = null;
        for (let y = -1; y <= 1; y++)
          for (let F = -1; F <= 1; F++) {
            if (!F && !y) continue;
            const D = e.x + F, ae = e.y + y;
            if (t.has(ae * s.width + D)) continue;
            const I = C(s, D, ae);
            if (!I || !xe(I.type, !1) || I.type === U.Lava || I.type === U.Chasm || I.toxicGas > 0.2 || I.fire > 0 || s.enemies.some((j) => j.hp > 0 && j.x === D && j.y === ae)) continue;
            const X = r ? T(D, ae, r.x, r.y) : 0;
            (!i || X < i.d) && (i = { dx: F, dy: y, d: X });
          }
        const p = i ? null : mt(s, e, o.flatMap((y) => y.windup?.tiles ?? []));
        if (p?.length && (i = { dx: p[0].x - e.x, dy: p[0].y - e.y, d: 0 }), i && (n.moveOrAct(i.dx, i.dy), n.state.turn !== S))
          continue;
        if (!i && !e.statuses.some((y) => y.kind === "braced") && n.brace()) {
          b(x, "brace");
          continue;
        }
      }
    }
    const He = (t) => t.kind === "evil_eye" || t.kind === "vaelor", te = E.find((t) => (t.isBoss || He(t)) && t.pumpedUp >= 1 && T(t.x, t.y, e.x, e.y) <= (He(t) ? 7 : 3));
    if (te) {
      let t = null;
      for (let o = -1; o <= 1; o++)
        for (let r = -1; r <= 1; r++) {
          if (!r && !o) continue;
          const i = C(s, e.x + r, e.y + o);
          if (!i || !xe(i.type, !1) || i.type === U.Lava || i.type === U.Chasm || i.toxicGas > 0.2 || i.fire > 0 || s.enemies.some((D) => D.hp > 0 && D.x === e.x + r && D.y === e.y + o)) continue;
          const p = T(e.x + r, e.y + o, te.x, te.y), y = He(te) && !Xe(s, te.x, te.y, e.x + r, e.y + o, 8), F = p + (y ? 100 : 0);
          (y || p > T(e.x, e.y, te.x, te.y)) && (!t || F > t.d) && (t = { dx: r, dy: o, d: F });
        }
      if (t && (n.moveOrAct(t.dx, t.dy), n.state.turn !== S))
        continue;
    }
    if (d?.kind === "ironclad_colossus") {
      const t = s.tiles.findIndex((o) => o.type === U.PylonActive);
      if (t >= 0) {
        const o = t % s.width, r = t / s.width | 0;
        if (T(e.x, e.y, o, r) <= 1) n.moveOrAct(o - e.x, r - e.y);
        else {
          const i = ne(s, e.x, e.y, o, r, { avoidHazards: !1, allowGoalOccupied: !0 });
          i.length > 0 && n.moveOrAct(i[0].x - e.x, i[0].y - e.y);
        }
        if (n.state.turn !== S) continue;
      }
    }
    if (d) {
      const t = T(e.x, e.y, d.x, d.y);
      if ((v || e.heroClass === "duelist" || l.policy === "rogue" && e.heroClass === "rogue") && e.weaponCharges > 0 && d.aiState === "hunting") {
        const i = n.getWeaponArtInfo().range, p = xt(s, e, i, E, {
          isSurprise: (F) => gt(s, e, F)
        });
        if (p && n.useWeaponArt(p.x, p.y)) {
          b(x, "weapon_art");
          continue;
        }
        const y = e.hp / Math.max(1, e.maxHp);
        if (t <= i && (y < 0.65 || d.isBoss || d.eliteAffix || e.weaponCharges >= e.maxWeaponCharges) && n.useWeaponArt(d.x, d.y)) {
          b(x, "weapon_art");
          continue;
        }
      }
      if (t <= 2 && !e.statuses.some((i) => i.kind === "invisibility")) {
        const i = e.inventory.find((p) => p.templateId === "cloak_of_shadows" && (p.charges ?? 0) > 0);
        if (i && u(i)) continue;
      }
      const o = e.statuses.some((i) => i.kind === "invisibility" && i.source === "cloak");
      if (Xe(s, e.x, e.y, d.x, d.y) && vt(s, e.x, e.y, d.x, d.y) && t <= 6 && !o) {
        const i = [
          ...e.inventory.filter((I) => (I.category === "wand" || I.templateId === "mages_staff") && (I.charges ?? 0) > 0),
          ...e.equipment.weapon?.templateId === "mages_staff" && (e.equipment.weapon.charges ?? 0) > 0 ? [e.equipment.weapon] : []
        ], p = i.find(
          (I) => Lt.has(I.templateId) && !(I.templateId === "wand_fireblast" && t <= 2) && !(I.templateId === "wand_lightning" && wt(s, e.x, e.y, d.x, d.y))
        );
        if (p && M(p, d.x, d.y)) continue;
        const y = i.find((I) => I.templateId === "wand_warding"), F = s.enemies.some((I) => I.isAlly && I.kind === "arcane_ward" && I.hp > 0);
        if (y && t >= 2 && !F) {
          const I = e.x + Math.sign(d.x - e.x), X = e.y + Math.sign(d.y - e.y), j = C(s, I, X);
          if (j && xe(j.type, !1) && !n.getEnemyAt(I, X) && M(y, I, X)) continue;
        }
        const D = kt(s, e), ae = D && _t(e);
        if (D && ae && B(ae, D.x, D.y)) {
          b(x, "keg");
          continue;
        }
        if (t >= 2) {
          const I = e.inventory.find((Se) => Ut.has(Se.templateId) && Z(n, Se) && t >= 3);
          if (I && B(I, d.x, d.y)) continue;
          const X = e.inventory.find((Se) => Gt.has(Se.templateId) && (v || t >= 3));
          if (X && B(X, d.x, d.y)) continue;
          const j = n.getQuickThrowOption();
          if (j && j.enemy.id === d.id && j.item.templateId !== "smoke_bomb" && B(j.item, d.x, d.y)) continue;
        }
      }
      if (e.statuses.some((i) => i.kind === "poison" || i.kind === "burning" || i.kind === "bleeding") && e.hp < e.maxHp * 0.6) {
        const i = e.inventory.find((p) => p.templateId === "seed_dreamleaf");
        if (i && u(i)) continue;
      }
      if (t <= 1 && e.hp < e.maxHp * 0.7) {
        const i = e.inventory.find((y) => y.templateId === "seed_earthroot");
        if (i && u(i)) continue;
        const p = !e.artifactBreath && e.inventory.find((y) => (y.templateId === "artifact_votive" && J(e) > be * 2 || y.templateId === "artifact_tidestone") && (y.charges ?? 0) > 0);
        if (p && u(p)) continue;
      }
      if (e.statuses.some((i) => i.kind === "poison" || i.kind === "burning" || i.kind === "corrosion")) {
        const i = e.inventory.find((p) => p.templateId === "potion_undertow");
        if (i && u(i)) continue;
      }
    }
    if (d ? L = T(e.x, e.y, d.x, d.y) > 1 ? { x: d.x, y: d.y, ttl: 12 } : null : L && (L.ttl-- <= 0 || L.x === e.x && L.y === e.y) && (L = null), !d && L) {
      const t = n.planPathTo(L.x, L.y);
      if (t.length > 0 && t.length <= L.ttl + 1 && (n.moveOrAct(t[0].x - e.x, t[0].y - e.y), n.state.turn !== S))
        continue;
      L = null;
    }
    V = d ? V + 1 : 0;
    const me = d && V > 60 ? E.find((t) => E.some((o) => o.summonerId === t.id)) : void 0;
    if (me && T(e.x, e.y, me.x, me.y) > 1) {
      const t = n.planPathTo(me.x, me.y);
      if (t.length > 0 && !n.getEnemyAt(t[0].x, t[0].y) && (n.moveOrAct(t[0].x - e.x, t[0].y - e.y), n.state.turn !== S))
        continue;
    }
    if (d) {
      const t = Math.sign(d.x - e.x), o = Math.sign(d.y - e.y);
      if (Math.max(Math.abs(d.x - e.x), Math.abs(d.y - e.y)) <= 1) {
        if (St(n.getFloor(), e.x, e.y, d, n.state.turn) && e.hp > e.maxHp * 0.3 && n.kickAt(d.x, d.y)) continue;
        const r = e.hp > e.maxHp * 0.4 && !Re.has(d.id) ? It(s, e, d) : null;
        if (r && !r.now && T(r.x, r.y, e.x, e.y) === 1 && !E.some((p) => p.windup?.tiles.some((y) => y.x === r.x && y.y === r.y)) && (Re.add(d.id), n.moveOrAct(r.x - e.x, r.y - e.y), n.state.turn !== S))
          continue;
        const i = bt(s, e.x, e.y, d, (p, y) => E.some((F) => F.windup?.tiles.some((D) => D.x === p && D.y === y)));
        if (i && (n.moveOrAct(i.x - e.x, i.y - e.y), n.state.turn !== S))
          continue;
        n.moveOrAct(t, o);
      } else {
        const r = n.planPathTo(d.x, d.y);
        r.length > 14 && pe.set(d.id, (pe.get(d.id) ?? 0) + 1), !l.ignoreMarks && r.length > 0 && E.some((p) => p.isBoss && p.windup?.tiles.some((y) => y.x === r[0].x && y.y === r[0].y)) ? n.waitTurn() : r.length > 0 ? n.moveOrAct(r[0].x - e.x, r[0].y - e.y) : (pe.set(d.id, (pe.get(d.id) ?? 0) + 1), n.waitTurn());
      }
      n.state.turn === S && n.waitTurn();
      continue;
    }
    if (!he && Zt(n, x, l.shopPlan) || Vt(n, u)) continue;
    const Be = e.strength, Ue = e.inventory.find(
      (t) => (t.category === "weapon" || t.category === "armor") && de(t, Be) > (e.equipment[t.category] ? de(e.equipment[t.category], Be) : -1) + 0.5
    );
    if (Ue && u(Ue)) continue;
    if (!e.equipment.ring) {
      const t = e.inventory.find((o) => o.category === "ring" && !(o.cursed && o.cursedKnown));
      if (t && u(t)) continue;
    }
    if (Ce(e) < 60) {
      const t = e.inventory.find((o) => o.templateId === "potion_lanternwine" || o.templateId === "seed_hushbell");
      if (t && u(t)) continue;
    }
    const ze = e.inventory.find((t) => t.templateId === "scroll_rekindling");
    if (ze && e.inventory.some((t) => t.category === "wand" && t.charges === 0) && u(ze)) continue;
    const We = e.inventory.find((t) => t.templateId === "seed_lanternmoss");
    if (We && !s.enemies.some((t) => t.hp > 0 && !t.isAlly && s.tiles[t.y * s.width + t.x].visible) && u(We)) continue;
    const Ne = e.inventory.find((t) => t.templateId === "seed_sungrass");
    if (Ne && e.hp < e.maxHp * 0.6 && u(Ne)) continue;
    if (R() > 0 && !he) {
      let t = null;
      for (let o = 0; o < s.tiles.length && !t; o++)
        s.tiles[o].type === U.DoorLocked && s.tiles[o].explored && (t = { x: o % s.width, y: o / s.width | 0 });
      if (t) {
        if (T(e.x, e.y, t.x, t.y) <= 1)
          n.moveOrAct(t.x - e.x, t.y - e.y);
        else {
          const o = ne(s, e.x, e.y, t.x, t.y, { avoidHazards: !0, allowGoalOccupied: !0 });
          o.length > 1 && (n.moveOrAct(o[0].x - e.x, o[0].y - e.y), fe(t));
        }
        if (R() < Ge && b(x, "iron_key"), n.state.turn !== S) continue;
      }
    }
    const $e = e.inventory.find((t) => t.templateId === "potion_strength" && Z(n, t));
    if ($e && u($e)) continue;
    const je = e.inventory.find((t) => t.templateId === "scroll_enchantment" && Z(n, t));
    if (je && e.equipment.weapon && !e.equipment.weapon.enchant && u(je)) continue;
    const Ke = e.inventory.find((t) => t.templateId === "scroll_upgrade" && Z(n, t));
    if (Ke && e.equipment.weapon && u(Ke, (e.equipment.armor && e.equipment.armor.level < e.equipment.weapon.level ? e.equipment.armor : e.equipment.weapon).id)) continue;
    const Ve = e.inventory.find((t) => (t.category === "potion" || t.category === "scroll") && !Z(n, t));
    if (Ve && e.hp > e.maxHp * 0.6 && u(Ve)) continue;
    if (!(s.breathing !== void 0 && C(s, e.x, e.y)?.roomId === s.breathing.roomId) && e.hp < e.maxHp * (v ? 1 : 0.9) && J(e) > 70 && !Ye(e)) {
      const t = n.mendHere();
      if (e.hp < t.upTo && n.restUntilHealed(120) > 0) continue;
      if (e.hp < e.maxHp * 0.85 && t.held === "line" && Ot(s, e) > 0 && !we() && !he && n.state.turn > De) {
        const o = $t(n, 24);
        if (o && jt(n, o)) {
          fe(o);
          continue;
        }
        o || (De = n.state.turn + 60);
      }
    }
    const nt = !!C(s, s.exit.x, s.exit.y)?.explored, G = l.heart && s.heart, Qe = G ? C(s, G.x, G.y)?.roomId ?? -1 : -1;
    if (G && l.heart === "always" && (z.get(s.depth) ?? 0) < 90 && e.hp > e.maxHp * 0.6) {
      z.set(s.depth, (z.get(s.depth) ?? 0) + 1);
      const t = T(e.x, e.y, G.x, G.y), r = s.chests.find((i) => i.x === G.x && i.y === G.y) || G.kind === "strange" || G.kind === "altar" || G.kind === "meeting";
      if (t === 1 && r) {
        if (z.set(s.depth, (z.get(s.depth) ?? 0) + 30), n.moveOrAct(G.x - e.x, G.y - e.y), n.state.turn !== S) continue;
      } else if (t > 0) {
        const i = ne(s, e.x, e.y, G.x, G.y, { avoidHazards: !0, allowGoalOccupied: !0 });
        if (i.length > 0) {
          if (n.moveOrAct(i[0].x - e.x, i[0].y - e.y), n.state.turn !== S) continue;
        } else z.set(s.depth, 99);
      }
    }
    const ot = l.heart === "never" && Qe >= 0 ? (t, o) => C(s, t, o)?.roomId !== Qe : void 0, _e = he ? null : n.state.turn - ee < k || !nt && !we() ? n.findAutoExploreTarget(ot) : null, Me = C(s, e.x, e.y);
    if (!_e && Me?.type === U.StairsDown && !n.isOnPerilousStairs() && n.useStairs())
      continue;
    let Y = _e ?? s.exit, $ = n.planPathTo(Y.x, Y.y);
    if ($.length === 0 && ($ = ne(s, e.x, e.y, Y.x, Y.y, { avoidHazards: !1, allowGoalOccupied: !0 })), _e && (Oe($) || Te($))) {
      const t = ne(s, e.x, e.y, s.exit.x, s.exit.y, { avoidHazards: !0, allowGoalOccupied: !0 });
      if (Me?.type === U.StairsDown && !n.isOnPerilousStairs() && n.useStairs()) continue;
      t.length > 0 && !Oe(t) && !Te(t) && (Y = s.exit, $ = t);
    }
    const se = we() && s.breathing && s.rooms[s.breathing.roomId];
    if (se && $.length > 0) {
      const t = /* @__PURE__ */ new Map();
      for (let o = se.y; o < se.y + se.h; o++) for (let r = se.x; r < se.x + se.w; r++) t.set(o * s.width + r, 10);
      $ = ne(s, e.x, e.y, Y.x, Y.y, { avoidHazards: !0, allowGoalOccupied: !0, extraCost: t });
    }
    if ($.length > 0)
      ke($[0].x, $[0].y) && (le = Y), n.moveOrAct($[0].x - e.x, $[0].y - e.y), fe(Y);
    else if (!_e && Me?.type === U.StairsDown)
      n.useStairs();
    else {
      if (zt.some(([r, i]) => C(s, e.x + r, e.y + i)?.type === U.Chasm) && !Tt(s, e.x, e.y) && n.fallIntoChasm()) continue;
      const o = Nt(s, e.x, e.y, N);
      if (o && (o.x !== e.x || o.y !== e.y)) {
        const r = ne(s, e.x, e.y, o.x, o.y, { avoidHazards: !1 });
        r.length > 0 && ke(r[0].x, r[0].y) && (le = o), r.length > 0 ? (n.moveOrAct(r[0].x - e.x, r[0].y - e.y), fe(o)) : N.add(o.y * s.width + o.x);
      } else {
        for (let r = -4; r <= 4; r++)
          for (let i = -4; i <= 4; i++) N.add((e.y + r) * s.width + e.x + i);
        n.searchArea();
      }
    }
    if (R() < Ge && b(x, "iron_key"), n.state.turn === S) {
      if (W++, n.waitTurn(), W > 400) {
        O = !0;
        break;
      }
    } else
      W = 0;
  }
  c(n.state.status === "dead");
  const q = n.state;
  return l.trace && console.log(q.log.slice(-25).map((w) => w.text).join(`
`)), {
    seed: a,
    heroClass: f,
    subclass: q.hero.subclass !== "none" ? q.hero.subclass : void 0,
    difficulty: g,
    won: q.status === "victory",
    deepest: q.hero.deepestFloor,
    diedOn: q.status === "dead" ? q.currentDepth : null,
    cause: q.status === "dead" ? q.causeOfDeath || "unknown" : null,
    turns: q.turn,
    stuck: O,
    damageDealt: q.hero.damageDealt,
    damageTaken: q.hero.damageTaken,
    healingConsumed: q.runStats?.healingConsumed ?? 0,
    torchOilUsed: q.runStats?.torchOilUsed ?? 0,
    relics: q.hero.runRelics ? [...q.hero.runRelics] : [],
    picked: m,
    used: x,
    floors: ve
  };
}
const Ee = /* @__PURE__ */ new WeakMap(), tt = (a, f, g) => Ee.get(a)?.get(`${f},${g}`) ?? 0;
function $t(a, f) {
  const g = a.getFloor(), { x: l, y: v } = a.state.hero, H = [
    ...(g.sconces ?? []).filter((h) => h.lit || tt(g, h.x, h.y) < 3).map((h) => ({ x: h.fx, y: h.fy, ...h.lit ? {} : { cold: { x: h.x, y: h.y } } })),
    ...(g.campfires ?? []).map((h) => ({ x: h.x, y: h.y }))
  ].filter((h) => C(g, h.x, h.y)?.explored && T(l, v, h.x, h.y) <= f).sort((h, k) => T(l, v, h.x, h.y) - T(l, v, k.x, k.y));
  for (const h of H.slice(0, 3)) {
    if (l === h.x && v === h.y) return h;
    const k = a.planPathTo(h.x, h.y);
    if (k.length > 0 && k.length <= f) return h;
  }
  return null;
}
function jt(a, f) {
  const g = a.state.turn, l = a.state.hero;
  if (l.x === f.x && l.y === f.y) {
    if (!f.cold) return !1;
    const v = a.getFloor();
    Ee.set(v, (Ee.get(v) ?? /* @__PURE__ */ new Map()).set(`${f.cold.x},${f.cold.y}`, tt(v, f.cold.x, f.cold.y) + 1)), a.moveOrAct(f.cold.x - l.x, f.cold.y - l.y);
  } else {
    const v = a.planPathTo(f.x, f.y);
    if (v.length === 0) return !1;
    a.moveOrAct(v[0].x - l.x, v[0].y - l.y);
  }
  return a.state.turn !== g;
}
const Kt = 45;
function Vt(a, f) {
  const g = a.state.hero;
  if (Ce(g) >= Kt || (g.sanityWard ?? 0) > 0) return !1;
  const l = g.inventory.find((H) => H.templateId === "wick_cordial");
  if (l) return f(l);
  const v = J(g) < be ? g.inventory.find((H) => H.templateId === "vigil_candle") : void 0;
  return !!(v && !a.getFloor().flares?.some((H) => H.candle && T(H.x, H.y, g.x, g.y) <= 3) && f(v));
}
const Qt = [
  [["potion_healing"], 4],
  [["oil_flask", "oil_flask_large"], 3],
  [["ration", "meat_pie", "honeyed_stew"], 3]
], Yt = { balanced: 0, supplies: 2, forge: -1, wares: 0, hoard: 0 }, Q = 110;
function Xt(a, f, g = "balanced") {
  const l = a.state.hero, v = g === "balanced" || g === "forge" || g === "supplies", H = l.inventory.filter((m) => (m.category === "weapon" || m.category === "armor" || m.category === "ring") && de(m, l.strength) <= (l.equipment[m.category] ? de(l.equipment[m.category], l.strength) : -1)), h = /* @__PURE__ */ new Set([...Je(l, a.evalCtx), ...H.filter((m) => !m.locked && !m.favorite && m.id !== l.equipment.ring?.id).map((m) => m.id)]);
  for (const m of h) a.sellItems([m], !1).ok && b(f, "sold");
  const k = () => a.getFloor().shopItems, A = (m, x) => {
    const _ = k().findIndex((R) => m(R.item.templateId) && R.price <= l.gold - x);
    if (_ < 0) return !1;
    const { id: u, templateId: M } = k()[_].item, B = a.freeSlots() <= 0 ? et(l, a.evalCtx)?.id : void 0;
    return !a.buyShopItem(_, u) && !(B && a.buyShopItem(_, u, B)) ? !1 : (b(f, `shop:${M}`), !0);
  }, n = (m, x, _ = 0) => {
    const u = x ? a.getShopServices().find((M) => M.id === m) : void 0;
    u && u.from !== null && !u.sanity && u.from <= l.gold - _ && a.useShopService({ service: m, price: u.from }) && b(f, `service:${m}`);
  };
  n("alms", !0), n("mend", l.hp < l.maxHp * 0.55), n("steady", Ce(l) < 60), n("refuel", J(l) < be * 1.5);
  for (const [m, x] of Qt) {
    const _ = () => l.inventory.filter((u) => m.includes(u.templateId)).reduce((u, M) => u + M.quantity, 0);
    for (; _() < x + Yt[g] && A((u) => m.includes(u), 0); ) ;
  }
  if (g !== "hoard") {
    if (g === "supplies") {
      const m = (x) => l.inventory.some((_) => _.templateId === x);
      for (const x of ["wick_cordial", "vigil_candle", "potion_shielding"]) m(x) || A((_) => _ === x, 0);
    }
    for (let m = 0; m < 24; m++) {
      const x = k().findIndex((c) => {
        const O = c.item.category;
        if (O !== "weapon" && O !== "armor" || c.price > l.gold - Q) return !1;
        const W = a.evaluateItem(c.item);
        return !c.item.cursed && W.verdict === "upgrade" && W.ratio > 1.2;
      });
      if (x >= 0) {
        const c = k()[x].item;
        if (a.buyShopItem(x, c.id)) {
          a.equipItem(c.id), b(f, "shop:gear");
          return;
        }
      }
      if (A((c) => c === "potion_strength" || c === "scroll_upgrade" || c === "pack_strap", Q)) continue;
      const _ = a.getShopServices(), u = _.find((c) => c.id === "identify")?.targets.find((c) => c.worn);
      if (u && u.price <= l.gold - Q && a.useShopService({ service: "identify", itemId: u.item.id, price: u.price })) continue;
      const M = _.find((c) => c.id === "uncurse")?.targets.find((c) => c.worn);
      if (M && M.price <= l.gold && a.useShopService({ service: "uncurse", itemId: M.item.id, price: M.price })) continue;
      const B = /* @__PURE__ */ new Set(["spirit_bow", "holy_tome"]), R = _.find((c) => c.id === "temper")?.targets.filter((c) => !c.refusal && (c.worn || B.has(c.item.templateId))).sort((c, O) => c.price - O.price)[0], z = _.find((c) => c.id === "enchant")?.targets.find((c) => c.worn && !c.refusal && !(c.item.category === "armor" ? c.item.glyph : c.item.enchant));
      if (z && z.price <= l.gold - Q) {
        const c = a.getFloor().merchant.enchants.find((O) => Pt(O) === (z.item.category === "armor"));
        if (c && a.useShopService({ service: "enchant", itemId: z.item.id, enchant: c, price: z.price })) {
          b(f, "service:enchant");
          continue;
        }
      }
      const ee = (c, O, W) => {
        const N = _.find((V) => V.id === c)?.targets.find((V) => V.worn && !V.refusal && !O(V.item) && V.price <= l.gold - Q), L = N && W(N.item);
        return !N || !L || !a.useShopService({ service: c, itemId: N.item.id, enchant: L, price: N.price }) ? !1 : (b(f, `service:${c}`), !0);
      };
      if (ee("imbue", (c) => !!c.imbued, (c) => {
        const O = qt(a.getFloor()).filter((W) => Dt(c, W));
        return O.find((W) => Rt(l).some((N) => N.theme === W)) ?? O[0];
      })) continue;
      const ve = () => ee("edge", (c) => !!c.honed, (c) => Pe(Ct.filter((O) => O.slot === c.category && !c.edges?.includes(O.id)).map((O) => O.id)));
      if (ee("attune", (c) => !!c.socketedRune, () => Ft(a.getFloor())[0]) || (!v || R && R.price > 260 || !R) && ve()) continue;
      if (v && R && R.price <= l.gold - Q && a.useShopService({ service: "temper", itemId: R.item.id, price: R.price })) {
        b(f, "service:temper");
        const c = l.edgeOffer;
        c && a.chooseEdge(c.itemId, Pe(c.options) ?? c.options[0]);
        continue;
      }
      const oe = l.gold > Q * 3 && _.find((c) => c.id === "recast")?.targets.filter((c) => c.worn && !c.refusal && c.price <= l.gold - Q * 2).sort((c, O) => c.price - O.price)[0];
      if (oe && a.useShopService({ service: "recast", itemId: oe.item.id, price: oe.price })) {
        b(f, "service:recast");
        continue;
      }
      if (A((c) => c === "potion_shielding" || c === "artifact_chalice" || c === "artifact_hourglass", Q * 2)) continue;
      const K = _.find((c) => c.id === "charge")?.targets.filter((c) => !c.refusal && !Et(l, c.item) && (c.item.charges ?? 0) === 0 && c.price <= l.gold - Q).sort((c, O) => O.item.level - c.item.level)[0];
      if (K && a.useShopService({ service: "charge", itemId: K.item.id, price: K.price })) {
        b(f, "service:charge");
        continue;
      }
      const re = _.find((c) => c.id === "restock");
      if (re?.from && re.from * 8 <= l.gold && a.getFloor().merchant.restocks < 2 && a.useShopService({ service: "restock", price: re.from })) {
        b(f, "service:restock");
        continue;
      }
      break;
    }
  }
}
const Ze = /* @__PURE__ */ new WeakSet();
function Zt(a, f, g) {
  const l = a.state.hero;
  if (l.subclass === "none" && l.level >= 3) {
    const k = At[l.heroClass];
    k?.subclasses.length && a.chooseSubclass(k.subclasses[0].id);
  }
  if ((l.pendingLevelUpChoices?.length ?? 0) > 0) {
    const k = [...l.pendingLevelUpChoices].sort((A, n) => Ie(l, A.talentId) - Ie(l, n.talentId))[0];
    a.chooseLevelUpTalent(k.talentId) && b(f, `talent:${k.talentId.replace(/^[a-z]+_(?=arms|iron|hearty)/, "")}`);
  }
  for (; l.talentPoints > 0; ) {
    const k = Ht(l, Mt.map((A) => A.id)).sort((A, n) => Ie(l, A) - Ie(l, n));
    if (!k.length || !a.spendTalentPoint(k[0])) break;
    b(f, `talent:${k[0].replace(/^[a-z]+_(?=arms|iron|hearty)/, "")}`);
  }
  const v = a.getFloor().merchant, H = C(a.getFloor(), l.x, l.y), h = v?.kind === "lampless" && g === "wares" && a.getFloor().rooms[H?.roomId ?? -1]?.kind === "shop" && !a.getVisibleEnemies().some((k) => !k.isAlly && k.hp > 0);
  if (h && !a.isInShop() && !Ze.has(v) && a.setTorchStance("low") && Ze.add(v), a.isInShop()) {
    const k = a.state.turn;
    if (Xt(a, f, g), h && a.setTorchStance("bright"), a.state.turn !== k) return !0;
  }
  return a.isNearQuestNpc() && a.interactQuestNpc("armor") ? (b(f, "quest"), !0) : !1;
}
export {
  tn as botGameSteps,
  Zt as develop,
  de as gearScore,
  Wt as lowBarrier,
  Vt as steadyMind
};
