<<<<<<<< HEAD:static/games/torchworn-chunk-balanceBot-Bu-eQQ2Z.js
import { dQ as it, fo as st, d1 as at, dV as Z, fp as Ye, fq as rt, l as Ze, fr as ct, fs as lt, ft as Pe, eE as T, fu as ft, fv as dt, fj as ne, fw as C, eI as me, ec as B, fx as ut, dZ as Oe, eW as ht, fy as pt, fz as yt, fA as mt, fB as Qe, fi as xt, ek as Je, fC as gt, fD as vt, fE as wt, fF as kt, fG as _t, fH as St, fI as It, ez as bt, fJ as Ot, fK as Tt, fL as At, bb as Fe, fM as Et, fN as Ht, ey as Mt, af as Pt, fO as be, fP as Ct, fQ as Ft, m as Dt, fR as Rt, fS as Lt, M as qt, fT as Gt, fU as Wt, fV as Bt, bn as Ut, fW as zt } from "./torchworn-chunk-gameNightEntry-C2z0W-8K.js";
========
import { dQ as it, fo as st, d1 as at, dV as Z, fp as Ye, fq as rt, l as Ze, fr as ct, fs as lt, ft as Pe, eE as T, fu as ft, fv as dt, fj as ne, fw as C, eI as me, ec as B, fx as ut, dZ as Oe, eW as ht, fy as pt, fz as yt, fA as mt, fB as Qe, fi as xt, ek as Je, fC as gt, fD as vt, fE as wt, fF as kt, fG as _t, fH as St, fI as It, ez as bt, fJ as Ot, fK as Tt, fL as At, bb as Fe, fM as Et, fN as Ht, ey as Mt, af as Pt, fO as be, fP as Ct, fQ as Ft, m as Dt, fR as Rt, fS as Lt, M as qt, fT as Gt, fU as Wt, fV as Bt, bn as Ut, fW as zt } from "./shattered-chunk-gameNightEntry-DPpmR1q2.js";
>>>>>>>> origin/torchworn-1.11.1-proof:static/games/shattered-chunk-balanceBot-qBKMC0t1.js
const Nt = it.map((s) => s.id), $t = /* @__PURE__ */ new Set([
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
]), Kt = /* @__PURE__ */ new Set(["seed_firebloom", "seed_icecap", "seed_sorrowmoss", "seed_earthroot", "seed_swiftthistle", "seed_dreamleaf", "seed_gritwort", "seed_hushbell"]), Vt = ["scroll_teleport", "potion_invisibility", "scroll_terror", "scroll_lullaby", "potion_shielding", "scroll_stillness"], jt = /* @__PURE__ */ new Set(["potion_liquid_flame", "potion_frost", "potion_toxic_gas"]), Qt = [[1, 0], [-1, 0], [0, 1], [0, -1]], Y = (s, d) => d.identified || s.state.identifiedTemplates.includes(d.templateId), b = (s, d) => s[d] = (s[d] ?? 0) + 1, Jt = (s) => s.heroClass === "cleric" && s.shield < 2 + s.level / 2;
function xe(s, d) {
  if (s.cursed && s.cursedKnown) return -99;
  const x = Math.max(0, (s.strReq ?? 10) - d) * 3;
  return s.category === "weapon" ? ((s.minDmg ?? 1) + (s.maxDmg ?? 4)) / 2 + s.level * 1.5 - x : s.category === "armor" ? (s.maxDr ?? 0) + s.level * (s.tier ?? 1) - x : 0;
}
function Xt(s, d, x, l) {
  const g = s.width, E = new Uint8Array(g * s.height), p = [x * g + d];
  E[p[0]] = 1;
  let k = null;
  for (; p.length; ) {
    const A = p.pop(), n = A % g, v = A / g | 0;
    if (!l.has(A)) {
      const y = Math.hypot(n - s.exit.x, v - s.exit.y);
      (!k || y < k.d) && (k = { x: n, y: v, d: y });
    }
    for (let y = -1; y <= 1; y++)
      for (let _ = -1; _ <= 1; _++) {
        const u = n + _, H = v + y;
        if (u < 0 || H < 0 || u >= g || H >= s.height) continue;
        const W = H * g + u;
        E[W] || !me(s.tiles[W].type, !1) || (E[W] = 1, p.push(W));
      }
  }
  return k;
}
function* ln(s, d, x, l = {}) {
  const g = l.policy === "strong", E = l.maxDepth ?? 25, p = l.maxTurns ?? 2e4, k = l.floorTurns ?? 700, A = l.unlocks === "all" ? st() : null, n = l.engine ?? new at({
    seed: s,
    difficulty: x,
    heroClass: d,
    maxDepth: E,
    loreKnown: Nt,
    ascensionLevel: l.ascension ?? 0,
    ...A ? { unlockedBoons: A.boons, unlockedRelics: A.relics, unlockedEncounters: A.encounters, unlockedKits: A.kits, altKit: !0 } : {}
  });
  n.confirmDangers = !1;
  const v = {}, y = {}, _ = /* @__PURE__ */ new Set(), u = (w, e) => {
    const a = w.templateId, M = n.useItem(w.id, e);
    return M && b(y, a), M;
  }, H = (w, e, a) => {
    const M = w.templateId, S = n.zapItem(w.id, e, a);
    return S && b(y, M), S;
  }, W = (w, e, a) => {
    const M = w.templateId, S = n.throwItem(w.id, e, a);
    return S && b(y, M), S;
  };
  n.state.boonOffer?.length && n.chooseStartBoon(n.state.boonOffer[0]);
  const L = () => n.state.hero.inventory.filter((w) => w.templateId === "iron_key" && (w.keyDepth === void 0 || w.keyDepth === n.state.currentDepth)).reduce((w, e) => w + e.quantity, 0), U = /* @__PURE__ */ new Map();
  let ee = 0, ge = 1;
  const ve = [];
  let oe = Z(n.state.hero), V = { dmg0: n.state.hero.damageTaken, oil: 0, heals0: 0, refills0: 0 };
  const re = (w) => Object.entries(y).reduce((e, [a, M]) => e + (w(a) ? M : 0), 0), c = (w) => {
    const e = n.state.hero, a = re((S) => S === "potion_healing"), M = re((S) => S.startsWith("oil_flask"));
    ve.push({
      depth: ge,
      turns: n.state.turn - ee,
      damageTaken: e.damageTaken - V.dmg0,
      heals: a - V.heals0,
      oilBurned: Math.round(V.oil),
      refills: M - V.refills0,
      inventory: e.inventory.length,
      gear: Math.round((e.equipment.weapon ? xe(e.equipment.weapon, e.strength) : 0) + (e.equipment.armor ? xe(e.equipment.armor, e.strength) : 0)),
      hpPct: +(Math.max(0, e.hp) / Math.max(1, e.maxHp)).toFixed(2),
      level: e.level,
      died: w
    }), V = { dmg0: e.damageTaken, oil: 0, heals0: a, refills0: M };
  };
  let O = !1, z = 0, N = /* @__PURE__ */ new Set(), q = null, j = 0;
  const we = () => n.state.turn - ee > k * 4;
  let ce = [], De = 0, le = null;
  const ke = (w, e) => C(n.getFloor(), w, e)?.type === B.Lava && n.state.hero.equipment.armor?.glyph !== "brimstone", Te = (w) => w.some((e) => ke(e.x, e.y));
  let ie = null;
  const Re = (w, e) => (C(n.getFloor(), w, e)?.toxicGas ?? 0) > 0.35, fe = (w) => {
    Re(n.state.hero.x, n.state.hero.y) && (ie = { x: w.x, y: w.y });
  }, Ae = (w) => {
    const e = n.getFloor();
    return w.filter((M) => (C(e, M.x, M.y)?.toxicGas ?? 0) > 0.8).length * Math.max(1, Math.round(1 + e.depth * 0.4)) >= n.state.hero.hp / 2;
  };
  let Le = 0, Ee;
  const qe = /* @__PURE__ */ new Set(), de = [];
  let Ge = 0;
  const ue = /* @__PURE__ */ new Map();
  for (let w = 0; w < p * 3 && n.state.status === "playing" && n.state.turn < p && (yield, n.state.status === "playing"); w++) {
    l.onStep?.(n);
    const e = n.state.hero, a = n.getFloor();
    if (n.freeSlots() <= 1) {
      const t = Ye(e, n.evalCtx);
      t.length && n.salvageItems(t);
    }
    for (const t of n.groundItemsHere()) {
      if (n.freeSlots() > 0 || !rt(e, t, n.evalCtx)) continue;
      const i = Ze(e, n.evalCtx);
      i && n.swapGroundItem(t.id, i.id, "salvage");
    }
    const M = Z(e);
    M < oe && (V.oil += oe - M), oe = M, a.depth !== ge && (c(!1), ge = a.depth, q = null, ie = null, ee = n.state.turn, N = /* @__PURE__ */ new Set());
    for (const t of e.inventory)
      _.has(t.id) || (_.add(t.id), b(v, t.templateId));
    if (e.relicOffer?.length && n.chooseRelic(ct(e.relicOffer) ?? ""), e.prepOffer && n.choosePrep(lt(e)), e.edgeOffer) {
      const t = Pe(e.edgeOffer.options);
      (!t || !n.chooseEdge(e.edgeOffer.itemId, t)) && n.declineEdge();
    }
    if (n.state.hasAmulet) {
      n.claimAmuletVictory();
      break;
    }
    const S = n.state.turn, We = L();
    let P = n.getVisibleEnemies().filter((t) => !t.isAlly && t.hp > 0);
    de.push(e.y * a.width + e.x), de.length > 24 && de.shift(), de.length === 24 && new Set(de).size <= 3 && P.length && P.every((t) => t.aiState === "sleeping") && (Ge = n.state.turn + 40), ce = P.length ? [] : [...ce.slice(-39), { at: e.y * a.width + e.x, hp: e.hp }], ce.length === 40 && new Set(ce.map((t) => t.at)).size <= 3 && e.hp <= ce[0].hp && (De = n.state.turn + 60, ce = []);
    const he = n.state.turn < De;
    n.state.turn < Ge && (P = P.filter((t) => t.aiState !== "sleeping" || T(t.x, t.y, e.x, e.y) <= 1));
    const f = ft(P).filter((t) => (ue.get(t.id) ?? 0) < 12 || T(e.x, e.y, t.x, t.y) <= 1).sort((t, i) => Math.max(Math.abs(t.x - e.x), Math.abs(t.y - e.y)) - Math.max(Math.abs(i.x - e.x), Math.abs(i.y - e.y)))[0];
    if (l.policy === "rogue" && e.heroClass === "rogue" && Z(e) > 0) {
      const i = f && T(e.x, e.y, f.x, f.y) <= 1 && (f.aiState === "sleeping" || !f.alerted) && !dt(a, e.x, e.y) ? "doused" : "bright";
      (e.torchStance ?? "bright") !== i && n.setTorchStance(i) && b(y, `torch_${i}`);
    }
    if (ke(e.x, e.y) || (le = null), le) {
      const t = ne(a, e.x, e.y, le.x, le.y, { avoidHazards: !0, allowGoalOccupied: !0 });
      if (t.length > 0 && n.moveOrAct(t[0].x - e.x, t[0].y - e.y), n.state.turn !== S) continue;
    }
    if ((!Re(e.x, e.y) || C(a, e.x, e.y).fire > 0) && (ie = null), ie) {
      const t = e.hp < e.maxHp * 0.35 && e.inventory.find((r) => r.templateId === "potion_healing" && Y(n, r));
      if (t && u(t)) continue;
      const i = n.planPathTo(ie.x, ie.y);
      if (i.length > 0 && n.moveOrAct(i[0].x - e.x, i[0].y - e.y), n.state.turn !== S) continue;
      ie = null;
    }
    if (n.isHeroInHazard() && n.escapeHazard() && n.state.turn !== S) continue;
    const pe = C(a, e.x, e.y);
    if (pe && (pe.toxicGas > 0.2 || pe.fire > 0)) {
      let t = null;
      for (let i = -1; i <= 1; i++)
        for (let r = -1; r <= 1; r++) {
          if (!r && !i) continue;
          const o = C(a, e.x + r, e.y + i);
          if (!o || !me(o.type, !1) || o.type === B.Lava || o.type === B.Chasm || ut(a, e.x, e.y, r, i) || a.enemies.some((m) => m.hp > 0 && m.x === e.x + r && m.y === e.y + i)) continue;
          const h = o.toxicGas + (o.fire > 0 ? 5 : 0);
          (!t || h < t.v) && (t = { dx: r, dy: i, v: h });
        }
      if (t && t.v < pe.toxicGas + (pe.fire > 0 ? 5 : 0) && (n.moveOrAct(t.dx, t.dy), n.state.turn !== S))
        continue;
    }
    if (e.hp < e.maxHp * 0.35 || g && n.getDotForecast().lethal) {
      const t = e.inventory.find((i) => i.templateId === "potion_healing" && Y(n, i));
      if (t && u(t)) continue;
      if (f) {
        const i = e.inventory.find((o) => Vt.includes(o.templateId) && Y(n, o));
        if (i && u(i)) continue;
        const r = e.inventory.find((o) => o.category === "potion" && !Y(n, o));
        if (r && u(r)) continue;
      }
    }
    if (f && !f.anchored && f.aiState === "hunting" && T(f.x, f.y, e.x, e.y) <= 2 && Jt(e)) {
      const t = e.inventory.find((i) => i.templateId === "holy_tome" && (i.charges ?? 0) > 0);
      if (t && H(t, e.x, e.y)) continue;
    }
    if (Z(e) <= Oe) {
      const t = e.inventory.find((r) => r.category === "fuel");
      if (t && u(t)) continue;
      const i = e.inventory.find((r) => r.category === "food");
      if (!t && i && P.length === 0 && Z(e) <= ht && pt(e) < yt && n.renderFood(i.id)) continue;
      if (!t && P.length === 0 && !we() && !he) {
        const r = (a.sconces ?? []).filter((o) => !o.lit && C(a, o.fx, o.fy)?.explored).sort((o, h) => +(h.id === Ee) - +(o.id === Ee) || T(e.x, e.y, o.fx, o.fy) - T(e.x, e.y, h.fx, h.fy)).find((o) => {
          if (e.x === o.fx && e.y === o.fy) return !0;
          const h = n.planPathTo(o.fx, o.fy);
          return h.length > 0 && !Te(h) && !Ae(h);
        });
        if (Ee = r?.id, r)
          if (e.x === r.fx && e.y === r.fy) {
            if (n.moveOrAct(r.x - e.x, r.y - e.y), n.state.turn !== S) continue;
          } else {
            const o = n.planPathTo(r.fx, r.fy);
            if (o.length > 0 && (n.moveOrAct(o[0].x - e.x, o[0].y - e.y), fe({ x: r.fx, y: r.fy }), n.state.turn !== S))
              continue;
          }
      }
    }
    if (P.length === 0 && e.hp < e.maxHp * 0.6) {
      const t = e.inventory.find((i) => i.category === "food" && i.templateId !== "mystery_meat");
      if (t && u(t)) continue;
    }
    if (P.length === 0 && mt(e)) {
      const t = e.inventory.find((i) => i.category === "food" && i.templateId !== "mystery_meat") ?? (Qe(e) ? e.inventory.find((i) => i.templateId === "mystery_meat") : void 0);
      if (t && u(t)) continue;
    }
    {
      const t = /* @__PURE__ */ new Set(), i = a.enemies.filter((r) => r.hp > 0 && !r.isAlly && r.windup && (P.includes(r) || r.isBoss));
      for (const r of i) for (const o of r.windup?.tiles ?? []) t.add(o.y * a.width + o.x);
      if (!l.ignoreMarks && t.has(e.y * a.width + e.x)) {
        const r = i.find((m) => m.windup?.tiles.some((F) => F.x === e.x && F.y === e.y));
        let o = null;
        for (let m = -1; m <= 1; m++)
          for (let F = -1; F <= 1; F++) {
            if (!F && !m) continue;
            const R = e.x + F, ae = e.y + m;
            if (t.has(ae * a.width + R)) continue;
            const I = C(a, R, ae);
            if (!I || !me(I.type, !1) || I.type === B.Lava || I.type === B.Chasm || I.toxicGas > 0.2 || I.fire > 0 || a.enemies.some((K) => K.hp > 0 && K.x === R && K.y === ae)) continue;
            const X = r ? T(R, ae, r.x, r.y) : 0;
            (!o || X < o.d) && (o = { dx: F, dy: m, d: X });
          }
        const h = o ? null : xt(a, e, i.flatMap((m) => m.windup?.tiles ?? []));
        if (h?.length && (o = { dx: h[0].x - e.x, dy: h[0].y - e.y, d: 0 }), o && (n.moveOrAct(o.dx, o.dy), n.state.turn !== S))
          continue;
        if (!o && !e.statuses.some((m) => m.kind === "braced") && n.brace()) {
          b(y, "brace");
          continue;
        }
      }
    }
    const He = (t) => t.kind === "evil_eye" || t.kind === "vaelor", te = P.find((t) => (t.isBoss || He(t)) && t.pumpedUp >= 1 && T(t.x, t.y, e.x, e.y) <= (He(t) ? 7 : 3));
    if (te) {
      let t = null;
      for (let i = -1; i <= 1; i++)
        for (let r = -1; r <= 1; r++) {
          if (!r && !i) continue;
          const o = C(a, e.x + r, e.y + i);
          if (!o || !me(o.type, !1) || o.type === B.Lava || o.type === B.Chasm || o.toxicGas > 0.2 || o.fire > 0 || a.enemies.some((R) => R.hp > 0 && R.x === e.x + r && R.y === e.y + i)) continue;
          const h = T(e.x + r, e.y + i, te.x, te.y), m = He(te) && !Je(a, te.x, te.y, e.x + r, e.y + i, 8), F = h + (m ? 100 : 0);
          (m || h > T(e.x, e.y, te.x, te.y)) && (!t || F > t.d) && (t = { dx: r, dy: i, d: F });
        }
      if (t && (n.moveOrAct(t.dx, t.dy), n.state.turn !== S))
        continue;
    }
    if (f?.kind === "ironclad_colossus") {
      const t = a.tiles.findIndex((i) => i.type === B.PylonActive);
      if (t >= 0) {
        const i = t % a.width, r = t / a.width | 0;
        if (T(e.x, e.y, i, r) <= 1) n.moveOrAct(i - e.x, r - e.y);
        else {
          const o = ne(a, e.x, e.y, i, r, { avoidHazards: !1, allowGoalOccupied: !0 });
          o.length > 0 && n.moveOrAct(o[0].x - e.x, o[0].y - e.y);
        }
        if (n.state.turn !== S) continue;
      }
    }
    if (f) {
      const t = T(e.x, e.y, f.x, f.y);
      if ((g || e.heroClass === "duelist" || l.policy === "rogue" && e.heroClass === "rogue") && e.weaponCharges > 0 && f.aiState === "hunting") {
        const o = n.getWeaponArtInfo().range, h = gt(a, e, o, P, {
          isSurprise: (F) => Mt(a, e, F)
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
      if (Je(a, e.x, e.y, f.x, f.y) && vt(a, e.x, e.y, f.x, f.y) && t <= 6 && !i) {
        const o = [
          ...e.inventory.filter((I) => (I.category === "wand" || I.templateId === "mages_staff") && (I.charges ?? 0) > 0),
          ...e.equipment.weapon?.templateId === "mages_staff" && (e.equipment.weapon.charges ?? 0) > 0 ? [e.equipment.weapon] : []
        ], h = o.find(
          (I) => $t.has(I.templateId) && !(I.templateId === "wand_fireblast" && t <= 2) && !(I.templateId === "wand_lightning" && wt(a, e.x, e.y, f.x, f.y))
        );
        if (h && H(h, f.x, f.y)) continue;
        const m = o.find((I) => I.templateId === "wand_warding"), F = a.enemies.some((I) => I.isAlly && I.kind === "arcane_ward" && I.hp > 0);
        if (m && t >= 2 && !F) {
          const I = e.x + Math.sign(f.x - e.x), X = e.y + Math.sign(f.y - e.y), K = C(a, I, X);
          if (K && me(K.type, !1) && !n.getEnemyAt(I, X) && H(m, I, X)) continue;
        }
        const R = kt(a, e), ae = R && _t(e);
        if (R && ae && W(ae, R.x, R.y)) {
          b(y, "keg");
          continue;
        }
        if (t >= 2) {
          const I = e.inventory.find((Ie) => jt.has(Ie.templateId) && Y(n, Ie) && t >= 3);
          if (I && W(I, f.x, f.y)) continue;
          const X = e.inventory.find((Ie) => Kt.has(Ie.templateId) && (g || t >= 3));
          if (X && W(X, f.x, f.y)) continue;
          const K = n.getQuickThrowOption();
          if (K && K.enemy.id === f.id && K.item.templateId !== "smoke_bomb" && W(K.item, f.x, f.y)) continue;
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
    if (f ? q = T(e.x, e.y, f.x, f.y) > 1 ? { x: f.x, y: f.y, ttl: 12 } : null : q && (q.ttl-- <= 0 || q.x === e.x && q.y === e.y) && (q = null), !f && q) {
      const t = n.planPathTo(q.x, q.y);
      if (t.length > 0 && t.length <= q.ttl + 1 && (n.moveOrAct(t[0].x - e.x, t[0].y - e.y), n.state.turn !== S))
        continue;
      q = null;
    }
    j = f ? j + 1 : 0;
    const ye = f && j > 60 ? P.find((t) => P.some((i) => i.summonerId === t.id)) : void 0;
    if (ye && T(e.x, e.y, ye.x, ye.y) > 1) {
      const t = n.planPathTo(ye.x, ye.y);
      if (t.length > 0 && !n.getEnemyAt(t[0].x, t[0].y) && (n.moveOrAct(t[0].x - e.x, t[0].y - e.y), n.state.turn !== S))
        continue;
    }
    if (f) {
      const t = Math.sign(f.x - e.x), i = Math.sign(f.y - e.y);
      if (Math.max(Math.abs(f.x - e.x), Math.abs(f.y - e.y)) <= 1) {
        if (It(n.getFloor(), e.x, e.y, f, n.state.turn) && e.hp > e.maxHp * 0.3 && n.kickAt(f.x, f.y)) continue;
        const r = e.hp > e.maxHp * 0.4 && !qe.has(f.id) ? bt(a, e, f) : null;
        if (r && !r.now && T(r.x, r.y, e.x, e.y) === 1 && !P.some((h) => h.windup?.tiles.some((m) => m.x === r.x && m.y === r.y)) && (qe.add(f.id), n.moveOrAct(r.x - e.x, r.y - e.y), n.state.turn !== S))
          continue;
        const o = Ot(a, e.x, e.y, f, (h, m) => P.some((F) => F.windup?.tiles.some((R) => R.x === h && R.y === m)));
        if (o && (n.moveOrAct(o.x - e.x, o.y - e.y), n.state.turn !== S))
          continue;
        n.moveOrAct(t, i);
      } else {
        const r = n.planPathTo(f.x, f.y);
        r.length > 14 && ue.set(f.id, (ue.get(f.id) ?? 0) + 1), !l.ignoreMarks && r.length > 0 && P.some((h) => h.isBoss && h.windup?.tiles.some((m) => m.x === r[0].x && m.y === r[0].y)) ? n.waitTurn() : r.length > 0 ? n.moveOrAct(r[0].x - e.x, r[0].y - e.y) : (ue.set(f.id, (ue.get(f.id) ?? 0) + 1), n.waitTurn());
      }
      n.state.turn === S && n.waitTurn();
      continue;
    }
    if (!he && an(n, y, l.shopPlan) || tn(n, u)) continue;
    const tt = e.strength, _e = Tt(e, { score: (t) => xe(t, tt) });
    if (_e && (b(y, _e.templateId), n.equipItem(_e.id, At(e, _e))))
      continue;
    if (Fe(e) < 60) {
      const t = e.inventory.find((i) => i.templateId === "seed_hushbell");
      if (t && u(t)) continue;
    }
    const Be = e.inventory.find((t) => t.templateId === "scroll_rekindling");
    if (Be && e.inventory.some((t) => t.category === "wand" && t.charges === 0) && u(Be)) continue;
    const Ue = e.inventory.find((t) => t.templateId === "seed_lanternmoss");
    if (Ue && !a.enemies.some((t) => t.hp > 0 && !t.isAlly && a.tiles[t.y * a.width + t.x].visible) && u(Ue)) continue;
    const ze = e.inventory.find((t) => t.templateId === "seed_sungrass");
    if (ze && e.hp < e.maxHp * 0.6 && u(ze)) continue;
    if (L() > 0 && !he) {
      let t = null;
      for (let i = 0; i < a.tiles.length && !t; i++)
        a.tiles[i].type === B.DoorLocked && a.tiles[i].explored && (t = { x: i % a.width, y: i / a.width | 0 });
      if (t) {
        if (T(e.x, e.y, t.x, t.y) <= 1)
          n.moveOrAct(t.x - e.x, t.y - e.y);
        else {
          const i = ne(a, e.x, e.y, t.x, t.y, { avoidHazards: !0, allowGoalOccupied: !0 });
          i.length > 1 && (n.moveOrAct(i[0].x - e.x, i[0].y - e.y), fe(t));
        }
        if (L() < We && b(y, "iron_key"), n.state.turn !== S) continue;
      }
    }
    const Ne = e.inventory.find((t) => t.templateId === "potion_strength" && Y(n, t));
    if (Ne && u(Ne)) continue;
    const $e = e.inventory.find((t) => t.templateId === "scroll_enchantment" && Y(n, t));
    if ($e && e.equipment.weapon && !e.equipment.weapon.enchant && u($e)) continue;
    const Ke = e.inventory.find((t) => t.templateId === "scroll_upgrade" && Y(n, t));
    if (Ke && e.equipment.weapon && u(Ke, (e.equipment.armor && e.equipment.armor.level < e.equipment.weapon.level ? e.equipment.armor : e.equipment.weapon).id)) continue;
    const Ve = e.inventory.find((t) => (t.category === "potion" || t.category === "scroll") && !Y(n, t));
    if (Ve && e.hp > e.maxHp * 0.6 && u(Ve)) continue;
    if (!(a.breathing !== void 0 && C(a, e.x, e.y)?.roomId === a.breathing.roomId) && e.hp < e.maxHp * (g ? 1 : 0.9) && Z(e) > 70 && !Qe(e)) {
      const t = n.mendHere();
      if (e.hp < t.upTo && n.restUntilHealed(120) > 0) continue;
      if (e.hp < e.maxHp * 0.85 && t.held === "line" && Et(a, e) > 0 && !we() && !he && n.state.turn > Le) {
        const i = Yt(n, 24);
        if (i && Zt(n, i)) {
          fe(i);
          continue;
        }
        i || (Le = n.state.turn + 60);
      }
    }
    const nt = !!C(a, a.exit.x, a.exit.y)?.explored, G = l.heart && a.heart, je = G ? C(a, G.x, G.y)?.roomId ?? -1 : -1;
    if (G && l.heart === "always" && (U.get(a.depth) ?? 0) < 90 && e.hp > e.maxHp * 0.6) {
      U.set(a.depth, (U.get(a.depth) ?? 0) + 1);
      const t = T(e.x, e.y, G.x, G.y), r = a.chests.find((o) => o.x === G.x && o.y === G.y) || G.kind === "strange" || G.kind === "altar" || G.kind === "meeting";
      if (t === 1 && r) {
        if (U.set(a.depth, (U.get(a.depth) ?? 0) + 30), n.moveOrAct(G.x - e.x, G.y - e.y), n.state.turn !== S) continue;
      } else if (t > 0) {
        const o = ne(a, e.x, e.y, G.x, G.y, { avoidHazards: !0, allowGoalOccupied: !0 });
        if (o.length > 0) {
          if (n.moveOrAct(o[0].x - e.x, o[0].y - e.y), n.state.turn !== S) continue;
        } else U.set(a.depth, 99);
      }
    }
    const ot = l.heart === "never" && je >= 0 ? (t, i) => C(a, t, i)?.roomId !== je : void 0, Se = he ? null : n.state.turn - ee < k || !nt && !we() ? n.findAutoExploreTarget(ot) : null, Me = C(a, e.x, e.y);
    if (!Se && Me?.type === B.StairsDown && !n.isOnPerilousStairs() && n.useStairs())
      continue;
    let J = Se ?? a.exit, $ = n.planPathTo(J.x, J.y);
    if ($.length === 0 && ($ = ne(a, e.x, e.y, J.x, J.y, { avoidHazards: !1, allowGoalOccupied: !0 })), Se && (Te($) || Ae($))) {
      const t = ne(a, e.x, e.y, a.exit.x, a.exit.y, { avoidHazards: !0, allowGoalOccupied: !0 });
      if (Me?.type === B.StairsDown && !n.isOnPerilousStairs() && n.useStairs()) continue;
      t.length > 0 && !Te(t) && !Ae(t) && (J = a.exit, $ = t);
    }
    const se = we() && a.breathing && a.rooms[a.breathing.roomId];
    if (se && $.length > 0) {
      const t = /* @__PURE__ */ new Map();
      for (let i = se.y; i < se.y + se.h; i++) for (let r = se.x; r < se.x + se.w; r++) t.set(i * a.width + r, 10);
      $ = ne(a, e.x, e.y, J.x, J.y, { avoidHazards: !0, allowGoalOccupied: !0, extraCost: t });
    }
    if ($.length > 0)
      ke($[0].x, $[0].y) && (le = J), n.moveOrAct($[0].x - e.x, $[0].y - e.y), fe(J);
    else if (!Se && Me?.type === B.StairsDown)
      n.useStairs();
    else {
      if (Qt.some(([r, o]) => C(a, e.x + r, e.y + o)?.type === B.Chasm) && !Ht(a, e.x, e.y) && n.fallIntoChasm()) continue;
      const i = Xt(a, e.x, e.y, N);
      if (i && (i.x !== e.x || i.y !== e.y)) {
        const r = ne(a, e.x, e.y, i.x, i.y, { avoidHazards: !1 });
        r.length > 0 && ke(r[0].x, r[0].y) && (le = i), r.length > 0 ? (n.moveOrAct(r[0].x - e.x, r[0].y - e.y), fe(i)) : N.add(i.y * a.width + i.x);
      } else {
        for (let r = -4; r <= 4; r++)
          for (let o = -4; o <= 4; o++) N.add((e.y + r) * a.width + e.x + o);
        n.searchArea();
      }
    }
    if (L() < We && b(y, "iron_key"), n.state.turn === S) {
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
    seed: s,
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
const Ce = /* @__PURE__ */ new WeakMap(), et = (s, d, x) => Ce.get(s)?.get(`${d},${x}`) ?? 0;
function Yt(s, d) {
  const x = s.getFloor(), { x: l, y: g } = s.state.hero, E = [
    ...(x.sconces ?? []).filter((p) => p.lit || et(x, p.x, p.y) < 3).map((p) => ({ x: p.fx, y: p.fy, ...p.lit ? {} : { cold: { x: p.x, y: p.y } } })),
    ...(x.campfires ?? []).map((p) => ({ x: p.x, y: p.y }))
  ].filter((p) => C(x, p.x, p.y)?.explored && T(l, g, p.x, p.y) <= d).sort((p, k) => T(l, g, p.x, p.y) - T(l, g, k.x, k.y));
  for (const p of E.slice(0, 3)) {
    if (l === p.x && g === p.y) return p;
    const k = s.planPathTo(p.x, p.y);
    if (k.length > 0 && k.length <= d) return p;
  }
  return null;
}
function Zt(s, d) {
  const x = s.state.turn, l = s.state.hero;
  if (l.x === d.x && l.y === d.y) {
    if (!d.cold) return !1;
    const g = s.getFloor();
    Ce.set(g, (Ce.get(g) ?? /* @__PURE__ */ new Map()).set(`${d.cold.x},${d.cold.y}`, et(g, d.cold.x, d.cold.y) + 1)), s.moveOrAct(d.cold.x - l.x, d.cold.y - l.y);
  } else {
    const g = s.planPathTo(d.x, d.y);
    if (g.length === 0) return !1;
    s.moveOrAct(g[0].x - l.x, g[0].y - l.y);
  }
  return s.state.turn !== x;
}
const en = 45;
function tn(s, d) {
  const x = s.state.hero;
  if (Fe(x) >= en || (x.sanityWard ?? 0) > 0) return !1;
  const l = x.inventory.find((E) => E.templateId === "wick_cordial");
  if (l) return d(l);
  const g = Z(x) < Oe ? x.inventory.find((E) => E.templateId === "vigil_candle") : void 0;
  return !!(g && !s.getFloor().flares?.some((E) => E.candle && T(E.x, E.y, x.x, x.y) <= 3) && d(g));
}
const nn = [
  [["potion_healing"], 4],
  [["oil_flask", "oil_flask_large"], 3],
  [["ration", "meat_pie", "honeyed_stew"], 3]
], on = { balanced: 0, supplies: 2, forge: -1, wares: 0, hoard: 0 }, Q = 110;
function sn(s, d, x = "balanced") {
  const l = s.state.hero, g = x === "balanced" || x === "forge" || x === "supplies", E = l.inventory.filter((v) => {
    if (v.category !== "weapon" && v.category !== "armor") return Dt(v) && !Rt(l, v);
    const y = l.equipment[v.category];
    return xe(v, l.strength) <= (y ? xe(y, l.strength) : -1);
  }), p = /* @__PURE__ */ new Set([...Ye(l, s.evalCtx), ...E.filter((v) => !v.locked && !v.favorite).map((v) => v.id)]);
  for (const v of p) s.sellItems([v], !1).ok && b(d, "sold");
  const k = () => s.getFloor().shopItems, A = (v, y) => {
    const _ = k().findIndex((L) => v(L.item.templateId) && L.price <= l.gold - y);
    if (_ < 0) return !1;
    const { id: u, templateId: H } = k()[_].item, W = s.freeSlots() <= 0 ? Ze(l, s.evalCtx)?.id : void 0;
    return !s.buyShopItem(_, u) && !(W && s.buyShopItem(_, u, W)) ? !1 : (b(d, `shop:${H}`), !0);
  }, n = (v, y, _ = 0) => {
    const u = y ? s.getShopServices().find((H) => H.id === v) : void 0;
    u && u.from !== null && !u.sanity && u.from <= l.gold - _ && s.useShopService({ service: v, price: u.from }) && b(d, `service:${v}`);
  };
  n("alms", !0), n("mend", l.hp < l.maxHp * 0.55), n("steady", Fe(l) < 60), n("refuel", Z(l) < Oe * 1.5);
  for (const [v, y] of nn) {
    const _ = () => l.inventory.filter((u) => v.includes(u.templateId)).reduce((u, H) => u + H.quantity, 0);
    for (; _() < y + on[x] && A((u) => v.includes(u), 0); ) ;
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
        const z = s.evaluateItem(c.item);
        return !c.item.cursed && z.verdict === "upgrade" && z.ratio > 1.2;
      });
      if (y >= 0) {
        const c = k()[y].item;
        if (s.buyShopItem(y, c.id)) {
          s.equipItem(c.id), b(d, "shop:gear");
          return;
        }
      }
      if (A((c) => c === "potion_strength" || c === "scroll_upgrade" || c === "pack_strap", Q)) continue;
      const _ = s.getShopServices(), u = _.find((c) => c.id === "identify")?.targets.find((c) => c.worn);
      if (u && u.price <= l.gold - Q && s.useShopService({ service: "identify", itemId: u.item.id, price: u.price })) continue;
      const H = _.find((c) => c.id === "uncurse")?.targets.find((c) => c.worn);
      if (H && H.price <= l.gold && s.useShopService({ service: "uncurse", itemId: H.item.id, price: H.price })) continue;
      const W = /* @__PURE__ */ new Set(["spirit_bow", "holy_tome"]), L = _.find((c) => c.id === "temper")?.targets.filter((c) => !c.refusal && (c.worn || W.has(c.item.templateId))).sort((c, O) => c.price - O.price)[0], U = _.find((c) => c.id === "enchant")?.targets.find((c) => c.worn && !c.refusal && !(c.item.category === "armor" ? c.item.glyph : c.item.enchant));
      if (U && U.price <= l.gold - Q) {
        const c = s.getFloor().merchant.enchants.find((O) => Lt(O) === (U.item.category === "armor"));
        if (c && s.useShopService({ service: "enchant", itemId: U.item.id, enchant: c, price: U.price })) {
          b(d, "service:enchant");
          continue;
        }
      }
      const ee = (c, O, z) => {
        const N = _.find((j) => j.id === c)?.targets.find((j) => j.worn && !j.refusal && !O(j.item) && j.price <= l.gold - Q), q = N && z(N.item);
        return !N || !q || !s.useShopService({ service: c, itemId: N.item.id, enchant: q, price: N.price }) ? !1 : (b(d, `service:${c}`), !0);
      };
      if (ee("imbue", (c) => !!c.imbued, (c) => {
        const O = Bt(s.getFloor()).filter((z) => Ut(c, z));
        return O.find((z) => zt(l).some((N) => N.theme === z)) ?? O[0];
      })) continue;
      const ve = () => ee("edge", (c) => !!c.honed, (c) => Pe(Gt.filter((O) => O.slot === c.category && !c.edges?.includes(O.id)).map((O) => O.id)));
      if (ee("attune", (c) => !!c.socketedRune, () => Wt(s.getFloor())[0]) || (!g || L && L.price > 260 || !L) && ve()) continue;
      if (g && L && L.price <= l.gold - Q && s.useShopService({ service: "temper", itemId: L.item.id, price: L.price })) {
        b(d, "service:temper");
        const c = l.edgeOffer;
        c && s.chooseEdge(c.itemId, Pe(c.options) ?? c.options[0]);
        continue;
      }
      const oe = l.gold > Q * 3 && _.find((c) => c.id === "recast")?.targets.filter((c) => c.worn && !c.refusal && c.price <= l.gold - Q * 2).sort((c, O) => c.price - O.price)[0];
      if (oe && s.useShopService({ service: "recast", itemId: oe.item.id, price: oe.price })) {
        b(d, "service:recast");
        continue;
      }
      if (A((c) => c === "potion_shielding" || c === "artifact_chalice" || c === "artifact_hourglass", Q * 2)) continue;
      const V = _.find((c) => c.id === "charge")?.targets.filter((c) => !c.refusal && !qt(l, c.item) && (c.item.charges ?? 0) === 0 && c.price <= l.gold - Q).sort((c, O) => O.item.level - c.item.level)[0];
      if (V && s.useShopService({ service: "charge", itemId: V.item.id, price: V.price })) {
        b(d, "service:charge");
        continue;
      }
      const re = _.find((c) => c.id === "restock");
      if (re?.from && re.from * 8 <= l.gold && s.getFloor().merchant.restocks < 2 && s.useShopService({ service: "restock", price: re.from })) {
        b(d, "service:restock");
        continue;
      }
      break;
    }
  }
}
const Xe = /* @__PURE__ */ new WeakSet();
function an(s, d, x) {
  const l = s.state.hero;
  if (l.subclass === "none" && l.level >= 3) {
    const k = Pt[l.heroClass];
    k?.subclasses.length && s.chooseSubclass(k.subclasses[0].id);
  }
  if ((l.pendingLevelUpChoices?.length ?? 0) > 0) {
    const k = [...l.pendingLevelUpChoices].sort((A, n) => be(l, A.talentId) - be(l, n.talentId))[0];
    s.chooseLevelUpTalent(k.talentId) && b(d, `talent:${k.talentId.replace(/^[a-z]+_(?=arms|iron|hearty)/, "")}`);
  }
  for (; l.talentPoints > 0; ) {
    const k = Ct(l, Ft.map((A) => A.id)).sort((A, n) => be(l, A) - be(l, n));
    if (!k.length || !s.spendTalentPoint(k[0])) break;
    b(d, `talent:${k[0].replace(/^[a-z]+_(?=arms|iron|hearty)/, "")}`);
  }
  const g = s.getFloor().merchant, E = C(s.getFloor(), l.x, l.y), p = g?.kind === "lampless" && x === "wares" && s.getFloor().rooms[E?.roomId ?? -1]?.kind === "shop" && !s.getVisibleEnemies().some((k) => !k.isAlly && k.hp > 0);
  if (p && !s.isInShop() && !Xe.has(g) && s.setTorchStance("low") && Xe.add(g), s.isInShop()) {
    const k = s.state.turn;
    if (sn(s, d, x), p && s.setTorchStance("bright"), s.state.turn !== k) return !0;
  }
  return s.isNearQuestNpc() && s.interactQuestNpc("armor") ? (b(d, "quest"), !0) : !1;
}
export {
  ln as botGameSteps,
  an as develop,
  xe as gearScore,
  Jt as lowBarrier,
  tn as steadyMind
};
