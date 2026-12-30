import { dV as ct, fu as lt, d6 as ft, d_ as Z, fv as nt, fw as dt, l as ot, fx as ut, fy as ht, fz as Re, eK as E, fA as pt, fB as yt, fp as ne, fC as M, eO as fe, ei as U, fD as mt, e3 as Ee, f0 as xt, fE as gt, fF as wt, fG as vt, fH as Ze, fo as kt, eq as et, fI as _t, fJ as St, fK as It, fL as bt, fM as Ot, fN as Tt, fO as At, eF as Et, fP as Mt, fQ as Ht, fR as Pt, bb as qe, fS as Ft, fT as Ct, eE as Dt, af as Rt, fU as Ae, fV as Lt, fW as qt, fX as Gt, m as Bt, fY as Wt, fZ as Ut, M as zt, f_ as Nt, f$ as $t, g0 as Kt, bn as Vt, g1 as jt } from "./torchworn-chunk-gameNightEntry-BAXMuOJ2.js";
const Qt = ct.map((i) => i.id);
function Xt(i, d = -1) {
  const y = i.getFloor(), { x: l, y: v } = i.state.hero;
  let O = null;
  for (let u = 0; u < y.tiles.length; u++) {
    if (y.tiles[u].type !== U.DoorLocked || !y.tiles[u].explored) continue;
    const g = { x: u % y.width, y: u / y.width | 0 };
    for (const I of Gt(y, g.x, g.y)) {
      const n = M(y, I.x, I.y);
      if (!n?.explored || !fe(n.type, !1)) continue;
      const x = I.x === l && I.y === v, p = x ? [] : i.planPathTo(I.x, I.y);
      !x && !p.length || (!O || u === d && O.at !== d || (u === d || O.at !== d) && p.length < O.path.length) && (O = { at: u, next: x ? g : p[0], path: p });
    }
  }
  return O;
}
const Yt = /* @__PURE__ */ new Set([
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
]), Jt = /* @__PURE__ */ new Set(["seed_firebloom", "seed_icecap", "seed_sorrowmoss", "seed_earthroot", "seed_swiftthistle", "seed_dreamleaf", "seed_gritwort", "seed_hushbell"]), Zt = ["scroll_teleport", "potion_invisibility", "scroll_terror", "scroll_lullaby", "potion_shielding", "scroll_stillness"], en = /* @__PURE__ */ new Set(["potion_liquid_flame", "potion_frost", "potion_toxic_gas"]), tn = [[1, 0], [-1, 0], [0, 1], [0, -1]], J = (i, d) => d.identified || i.state.identifiedTemplates.includes(d.templateId), T = (i, d) => i[d] = (i[d] ?? 0) + 1, nn = (i) => i.heroClass === "cleric" && i.shield < 2 + i.level / 2;
function ge(i, d) {
  if (i.cursed && i.cursedKnown) return -99;
  const y = Math.max(0, (i.strReq ?? 10) - d) * 3;
  return i.category === "weapon" ? ((i.minDmg ?? 1) + (i.maxDmg ?? 4)) / 2 + i.level * 1.5 - y : i.category === "armor" ? (i.maxDr ?? 0) + i.level * (i.tier ?? 1) - y : 0;
}
function on(i, d, y, l) {
  const v = i.width, O = new Uint8Array(v * i.height), u = [y * v + d];
  O[u[0]] = 1;
  let g = null;
  for (; u.length; ) {
    const I = u.pop(), n = I % v, x = I / v | 0;
    if (!l.has(I)) {
      const p = Math.hypot(n - i.exit.x, x - i.exit.y);
      (!g || p < g.d) && (g = { x: n, y: x, d: p });
    }
    for (let p = -1; p <= 1; p++)
      for (let _ = -1; _ <= 1; _++) {
        const h = n + _, H = x + p;
        if (h < 0 || H < 0 || h >= v || H >= i.height) continue;
        const B = H * v + h;
        O[B] || !fe(i.tiles[B].type, !1) || (O[B] = 1, u.push(B));
      }
  }
  return g;
}
function* yn(i, d, y, l = {}) {
  const v = l.policy === "strong", O = l.maxDepth ?? 25, u = l.maxTurns ?? 2e4, g = l.floorTurns ?? 700, I = l.unlocks === "all" ? lt() : null, n = l.engine ?? new ft({
    seed: i,
    difficulty: y,
    heroClass: d,
    maxDepth: O,
    loreKnown: Qt,
    ascensionLevel: l.ascension ?? 0,
    ...I ? { unlockedBoons: I.boons, unlockedRelics: I.relics, unlockedEncounters: I.encounters, unlockedKits: I.kits, altKit: !0 } : {}
  });
  n.confirmDangers = !1;
  const x = {}, p = {}, _ = /* @__PURE__ */ new Set(), h = (k, e) => {
    const s = k.templateId, P = n.useItem(k.id, e);
    return P && T(p, s), P;
  }, H = (k, e, s) => {
    const P = k.templateId, S = n.zapItem(k.id, e, s);
    return S && T(p, P), S;
  }, B = (k, e, s) => {
    const P = k.templateId, S = n.throwItem(k.id, e, s);
    return S && T(p, P), S;
  };
  n.state.boonOffer?.length && n.chooseStartBoon(n.state.boonOffer[0]);
  const L = () => n.state.hero.inventory.filter((k) => k.templateId === "iron_key" && (k.keyDepth === void 0 || k.keyDepth === n.state.currentDepth)).reduce((k, e) => k + e.quantity, 0), z = /* @__PURE__ */ new Map();
  let ee = 0, we = 1;
  const ve = [];
  let oe = Z(n.state.hero), j = { dmg0: n.state.hero.damageTaken, oil: 0, heals0: 0, refills0: 0 };
  const re = (k) => Object.entries(p).reduce((e, [s, P]) => e + (k(s) ? P : 0), 0), c = (k) => {
    const e = n.state.hero, s = re((S) => S === "potion_healing"), P = re((S) => S.startsWith("oil_flask"));
    ve.push({
      depth: we,
      turns: n.state.turn - ee,
      damageTaken: e.damageTaken - j.dmg0,
      heals: s - j.heals0,
      oilBurned: Math.round(j.oil),
      refills: P - j.refills0,
      inventory: e.inventory.length,
      gear: Math.round((e.equipment.weapon ? ge(e.equipment.weapon, e.strength) : 0) + (e.equipment.armor ? ge(e.equipment.armor, e.strength) : 0)),
      hpPct: +(Math.max(0, e.hp) / Math.max(1, e.maxHp)).toFixed(2),
      level: e.level,
      died: k
    }), j = { dmg0: e.damageTaken, oil: 0, heals0: s, refills0: P };
  };
  let A = !1, N = 0, $ = /* @__PURE__ */ new Set(), q = null, Q = 0;
  const de = () => n.state.turn - ee > g * 4;
  let ce = [], Ge = 0, le = null;
  const ke = (k, e) => M(n.getFloor(), k, e)?.type === U.Lava && n.state.hero.equipment.armor?.glyph !== "brimstone", _e = (k) => k.some((e) => ke(e.x, e.y));
  let ie = null;
  const Be = (k, e) => (M(n.getFloor(), k, e)?.toxicGas ?? 0) > 0.35, ue = (k) => {
    Be(n.state.hero.x, n.state.hero.y) && (ie = { x: k.x, y: k.y });
  }, Se = (k) => {
    const e = n.getFloor();
    return k.filter((P) => (M(e, P.x, P.y)?.toxicGas ?? 0) > 0.8).length * Math.max(1, Math.round(1 + e.depth * 0.4)) >= n.state.hero.hp / 2;
  };
  let We = 0, Me, He = -1, Pe = 0;
  const Ie = /* @__PURE__ */ new Map(), Ue = /* @__PURE__ */ new Set(), he = [];
  let ze = 0;
  const pe = /* @__PURE__ */ new Map();
  for (let k = 0; k < u * 3 && n.state.status === "playing" && n.state.turn < u && (yield, n.state.status === "playing"); k++) {
    l.onStep?.(n);
    const e = n.state.hero, s = n.getFloor();
    if (n.freeSlots() <= 1) {
      const t = nt(e, n.evalCtx);
      t.length && n.salvageItems(t);
    }
    for (const t of n.groundItemsHere()) {
      if (n.freeSlots() > 0 || !dt(e, t, n.evalCtx)) continue;
      const a = ot(e, n.evalCtx);
      a && n.swapGroundItem(t.id, a.id, "salvage");
    }
    const P = Z(e);
    P < oe && (j.oil += oe - P), oe = P, s.depth !== we && (c(!1), we = s.depth, q = null, ie = null, He = -1, Pe = 0, Ie.clear(), ee = n.state.turn, $ = /* @__PURE__ */ new Set());
    for (const t of e.inventory)
      _.has(t.id) || (_.add(t.id), T(x, t.templateId));
    if (e.relicOffer?.length && n.chooseRelic(ut(e.relicOffer) ?? ""), e.prepOffer && n.choosePrep(ht(e)), e.edgeOffer) {
      const t = Re(e.edgeOffer.options);
      (!t || !n.chooseEdge(e.edgeOffer.itemId, t)) && n.declineEdge();
    }
    if (n.state.hasAmulet) {
      n.claimAmuletVictory();
      break;
    }
    const S = n.state.turn, Ne = L();
    let F = n.getVisibleEnemies().filter((t) => !t.isAlly && t.hp > 0);
    he.push(e.y * s.width + e.x), he.length > 24 && he.shift(), he.length === 24 && new Set(he).size <= 3 && F.length && F.every((t) => t.aiState === "sleeping") && (ze = n.state.turn + 40), ce = F.length ? [] : [...ce.slice(-39), { at: e.y * s.width + e.x, hp: e.hp }], ce.length === 40 && new Set(ce.map((t) => t.at)).size <= 3 && e.hp <= ce[0].hp && (Ge = n.state.turn + 60, ce = []);
    const ye = n.state.turn < Ge;
    n.state.turn < ze && (F = F.filter((t) => t.aiState !== "sleeping" || E(t.x, t.y, e.x, e.y) <= 1));
    const f = pt(F).filter((t) => (pe.get(t.id) ?? 0) < 12 || E(e.x, e.y, t.x, t.y) <= 1).sort((t, a) => Math.max(Math.abs(t.x - e.x), Math.abs(t.y - e.y)) - Math.max(Math.abs(a.x - e.x), Math.abs(a.y - e.y)))[0];
    if (l.policy === "rogue" && e.heroClass === "rogue" && Z(e) > 0) {
      const a = f && E(e.x, e.y, f.x, f.y) <= 1 && (f.aiState === "sleeping" || !f.alerted) && !yt(s, e.x, e.y) ? "doused" : "bright";
      (e.torchStance ?? "bright") !== a && n.setTorchStance(a) && T(p, `torch_${a}`);
    }
    if (ke(e.x, e.y) || (le = null), le) {
      const t = ne(s, e.x, e.y, le.x, le.y, { avoidHazards: !0, allowGoalOccupied: !0 });
      if (t.length > 0 && n.moveOrAct(t[0].x - e.x, t[0].y - e.y), n.state.turn !== S) continue;
    }
    if ((!Be(e.x, e.y) || M(s, e.x, e.y).fire > 0) && (ie = null), ie) {
      const t = e.hp < e.maxHp * 0.35 && e.inventory.find((r) => r.templateId === "potion_healing" && J(n, r));
      if (t && h(t)) continue;
      const a = n.planPathTo(ie.x, ie.y);
      if (a.length > 0 && n.moveOrAct(a[0].x - e.x, a[0].y - e.y), n.state.turn !== S) continue;
      ie = null;
    }
    if (n.isHeroInHazard() && n.escapeHazard() && n.state.turn !== S) continue;
    const me = M(s, e.x, e.y);
    if (me && (me.toxicGas > 0.2 || me.fire > 0)) {
      let t = null;
      for (let a = -1; a <= 1; a++)
        for (let r = -1; r <= 1; r++) {
          if (!r && !a) continue;
          const o = M(s, e.x + r, e.y + a);
          if (!o || !fe(o.type, !1) || o.type === U.Lava || o.type === U.Chasm || mt(s, e.x, e.y, r, a) || s.enemies.some((w) => w.hp > 0 && w.x === e.x + r && w.y === e.y + a)) continue;
          const m = o.toxicGas + (o.fire > 0 ? 5 : 0);
          (!t || m < t.v) && (t = { dx: r, dy: a, v: m });
        }
      if (t && t.v < me.toxicGas + (me.fire > 0 ? 5 : 0) && (n.moveOrAct(t.dx, t.dy), n.state.turn !== S))
        continue;
    }
    if (e.hp < e.maxHp * 0.35 || v && n.getDotForecast().lethal) {
      const t = e.inventory.find((a) => a.templateId === "potion_healing" && J(n, a));
      if (t && h(t)) continue;
      if (f) {
        const a = e.inventory.find((o) => Zt.includes(o.templateId) && J(n, o));
        if (a && h(a)) continue;
        const r = e.inventory.find((o) => o.category === "potion" && !J(n, o));
        if (r && h(r)) continue;
      }
    }
    if (f && !f.anchored && f.aiState === "hunting" && E(f.x, f.y, e.x, e.y) <= 2 && nn(e)) {
      const t = e.inventory.find((a) => a.templateId === "holy_tome" && (a.charges ?? 0) > 0);
      if (t && H(t, e.x, e.y)) continue;
    }
    if (Z(e) <= Ee) {
      const t = e.inventory.find((r) => r.category === "fuel");
      if (t && h(t)) continue;
      const a = e.inventory.find((r) => r.category === "food");
      if (!t && a && F.length === 0 && Z(e) <= xt && gt(e) < wt && n.renderFood(a.id)) continue;
      if (!t && F.length === 0 && !de() && !ye) {
        const r = (s.sconces ?? []).filter((o) => !o.lit && M(s, o.fx, o.fy)?.explored).sort((o, m) => +(m.id === Me) - +(o.id === Me) || E(e.x, e.y, o.fx, o.fy) - E(e.x, e.y, m.fx, m.fy)).find((o) => {
          if (e.x === o.fx && e.y === o.fy) return !0;
          const m = n.planPathTo(o.fx, o.fy);
          return m.length > 0 && !_e(m) && !Se(m);
        });
        if (Me = r?.id, r)
          if (e.x === r.fx && e.y === r.fy) {
            if (n.moveOrAct(r.x - e.x, r.y - e.y), n.state.turn !== S) continue;
          } else {
            const o = n.planPathTo(r.fx, r.fy);
            if (o.length > 0 && (n.moveOrAct(o[0].x - e.x, o[0].y - e.y), ue({ x: r.fx, y: r.fy }), n.state.turn !== S))
              continue;
          }
      }
    }
    if (F.length === 0 && e.hp < e.maxHp * 0.6) {
      const t = e.inventory.find((a) => a.category === "food" && a.templateId !== "mystery_meat");
      if (t && h(t)) continue;
    }
    if (F.length === 0 && vt(e)) {
      const t = e.inventory.find((a) => a.category === "food" && a.templateId !== "mystery_meat") ?? (Ze(e) ? e.inventory.find((a) => a.templateId === "mystery_meat") : void 0);
      if (t && h(t)) continue;
    }
    {
      const t = /* @__PURE__ */ new Set(), a = s.enemies.filter((r) => r.hp > 0 && !r.isAlly && r.windup && (F.includes(r) || r.isBoss));
      for (const r of a) for (const o of r.windup?.tiles ?? []) t.add(o.y * s.width + o.x);
      if (!l.ignoreMarks && t.has(e.y * s.width + e.x)) {
        const r = a.find((w) => w.windup?.tiles.some((C) => C.x === e.x && C.y === e.y));
        let o = null;
        for (let w = -1; w <= 1; w++)
          for (let C = -1; C <= 1; C++) {
            if (!C && !w) continue;
            const R = e.x + C, ae = e.y + w;
            if (t.has(ae * s.width + R)) continue;
            const b = M(s, R, ae);
            if (!b || !fe(b.type, !1) || b.type === U.Lava || b.type === U.Chasm || b.toxicGas > 0.2 || b.fire > 0 || s.enemies.some((V) => V.hp > 0 && V.x === R && V.y === ae)) continue;
            const Y = r ? E(R, ae, r.x, r.y) : 0;
            (!o || Y < o.d) && (o = { dx: C, dy: w, d: Y });
          }
        const m = o ? null : kt(s, e, a.flatMap((w) => w.windup?.tiles ?? []));
        if (m?.length && (o = { dx: m[0].x - e.x, dy: m[0].y - e.y, d: 0 }), o && (n.moveOrAct(o.dx, o.dy), n.state.turn !== S))
          continue;
        if (!o && !e.statuses.some((w) => w.kind === "braced") && n.brace()) {
          T(p, "brace");
          continue;
        }
      }
    }
    const Fe = (t) => t.kind === "evil_eye" || t.kind === "vaelor", te = F.find((t) => (t.isBoss || Fe(t)) && t.pumpedUp >= 1 && E(t.x, t.y, e.x, e.y) <= (Fe(t) ? 7 : 3));
    if (te) {
      let t = null;
      for (let a = -1; a <= 1; a++)
        for (let r = -1; r <= 1; r++) {
          if (!r && !a) continue;
          const o = M(s, e.x + r, e.y + a);
          if (!o || !fe(o.type, !1) || o.type === U.Lava || o.type === U.Chasm || o.toxicGas > 0.2 || o.fire > 0 || s.enemies.some((R) => R.hp > 0 && R.x === e.x + r && R.y === e.y + a)) continue;
          const m = E(e.x + r, e.y + a, te.x, te.y), w = Fe(te) && !et(s, te.x, te.y, e.x + r, e.y + a, 8), C = m + (w ? 100 : 0);
          (w || m > E(e.x, e.y, te.x, te.y)) && (!t || C > t.d) && (t = { dx: r, dy: a, d: C });
        }
      if (t && (n.moveOrAct(t.dx, t.dy), n.state.turn !== S))
        continue;
    }
    if (f?.kind === "ironclad_colossus") {
      const t = s.tiles.findIndex((a) => a.type === U.PylonActive);
      if (t >= 0) {
        const a = t % s.width, r = t / s.width | 0;
        if (E(e.x, e.y, a, r) <= 1) n.moveOrAct(a - e.x, r - e.y);
        else {
          const o = ne(s, e.x, e.y, a, r, { avoidHazards: !1, allowGoalOccupied: !0 });
          o.length > 0 && n.moveOrAct(o[0].x - e.x, o[0].y - e.y);
        }
        if (n.state.turn !== S) continue;
      }
    }
    if (f) {
      const t = E(e.x, e.y, f.x, f.y);
      if ((v || e.heroClass === "duelist" || l.policy === "rogue" && e.heroClass === "rogue") && e.weaponCharges > 0 && f.aiState === "hunting") {
        const o = n.getWeaponArtInfo().range, m = _t(s, e, o, F, {
          isSurprise: (C) => Dt(s, e, C)
        });
        if (m && n.useWeaponArt(m.x, m.y)) {
          T(p, "weapon_art");
          continue;
        }
        const w = e.hp / Math.max(1, e.maxHp);
        if (t <= o && (w < 0.65 || f.isBoss || f.eliteAffix || e.weaponCharges >= e.maxWeaponCharges) && n.useWeaponArt(f.x, f.y)) {
          T(p, "weapon_art");
          continue;
        }
      }
      if (t <= 2 && !e.statuses.some((o) => o.kind === "invisibility")) {
        const o = e.inventory.find((m) => m.templateId === "cloak_of_shadows" && (m.charges ?? 0) > 0);
        if (o && h(o)) continue;
      }
      const a = e.statuses.some((o) => o.kind === "invisibility" && o.source === "cloak");
      if (et(s, e.x, e.y, f.x, f.y) && St(s, e.x, e.y, f.x, f.y) && t <= 6 && !a) {
        const o = [
          ...e.inventory.filter((b) => (b.category === "wand" || b.templateId === "mages_staff") && (b.charges ?? 0) > 0),
          ...e.equipment.weapon?.templateId === "mages_staff" && (e.equipment.weapon.charges ?? 0) > 0 ? [e.equipment.weapon] : []
        ], m = o.find(
          (b) => Yt.has(b.templateId) && !(b.templateId === "wand_fireblast" && t <= 2) && !(b.templateId === "wand_lightning" && It(s, e.x, e.y, f.x, f.y))
        );
        if (m && H(m, f.x, f.y)) continue;
        const w = o.find((b) => b.templateId === "wand_warding"), C = s.enemies.some((b) => b.isAlly && b.kind === "arcane_ward" && b.hp > 0);
        if (w && t >= 2 && !C) {
          const b = e.x + Math.sign(f.x - e.x), Y = e.y + Math.sign(f.y - e.y), V = M(s, b, Y);
          if (V && fe(V.type, !1) && !n.getEnemyAt(b, Y) && H(w, b, Y)) continue;
        }
        const R = bt(s, e), ae = R && Ot(e);
        if (R && ae && B(ae, R.x, R.y)) {
          T(p, "keg");
          continue;
        }
        if (t >= 2) {
          const b = e.inventory.find((Te) => en.has(Te.templateId) && J(n, Te) && t >= 3);
          if (b && B(b, f.x, f.y)) continue;
          const Y = e.inventory.find((Te) => Jt.has(Te.templateId) && (v || t >= 3));
          if (Y && B(Y, f.x, f.y)) continue;
          const V = n.getQuickThrowOption();
          if (V && V.enemy.id === f.id && V.item.templateId !== "smoke_bomb" && B(V.item, f.x, f.y)) continue;
        }
      }
      if (e.statuses.some((o) => o.kind === "poison" || o.kind === "burning" || o.kind === "bleeding") && e.hp < e.maxHp * 0.6) {
        const o = e.inventory.find((m) => m.templateId === "seed_dreamleaf");
        if (o && h(o)) continue;
      }
      if (t <= 1 && e.hp < e.maxHp * 0.7) {
        const o = e.inventory.find((w) => w.templateId === "seed_earthroot");
        if (o && h(o)) continue;
        const m = !e.artifactBreath && Tt(e).find((w) => (w.templateId === "artifact_votive" && Z(e) > Ee * 2 || w.templateId === "artifact_tidestone") && (w.charges ?? 0) > 0);
        if (m && h(m)) continue;
      }
      if (e.statuses.some((o) => o.kind === "poison" || o.kind === "burning" || o.kind === "corrosion")) {
        const o = e.inventory.find((m) => m.templateId === "potion_undertow");
        if (o && h(o)) continue;
      }
    }
    if (f ? q = E(e.x, e.y, f.x, f.y) > 1 ? { x: f.x, y: f.y, ttl: 12 } : null : q && (q.ttl-- <= 0 || q.x === e.x && q.y === e.y) && (q = null), !f && q) {
      const t = n.planPathTo(q.x, q.y);
      if (t.length > 0 && t.length <= q.ttl + 1 && (n.moveOrAct(t[0].x - e.x, t[0].y - e.y), n.state.turn !== S))
        continue;
      q = null;
    }
    Q = f ? Q + 1 : 0;
    const xe = f && Q > 60 ? F.find((t) => F.some((a) => a.summonerId === t.id)) : void 0;
    if (xe && E(e.x, e.y, xe.x, xe.y) > 1) {
      const t = n.planPathTo(xe.x, xe.y);
      if (t.length > 0 && !n.getEnemyAt(t[0].x, t[0].y) && (n.moveOrAct(t[0].x - e.x, t[0].y - e.y), n.state.turn !== S))
        continue;
    }
    if (f) {
      const t = Math.sign(f.x - e.x), a = Math.sign(f.y - e.y);
      if (Math.max(Math.abs(f.x - e.x), Math.abs(f.y - e.y)) <= 1) {
        if (At(n.getFloor(), e.x, e.y, f, n.state.turn) && e.hp > e.maxHp * 0.3 && n.kickAt(f.x, f.y)) continue;
        const r = e.hp > e.maxHp * 0.4 && !Ue.has(f.id) ? Et(s, e, f) : null;
        if (r && !r.now && E(r.x, r.y, e.x, e.y) === 1 && !F.some((m) => m.windup?.tiles.some((w) => w.x === r.x && w.y === r.y)) && (Ue.add(f.id), n.moveOrAct(r.x - e.x, r.y - e.y), n.state.turn !== S))
          continue;
        const o = Mt(s, e.x, e.y, f, (m, w) => F.some((C) => C.windup?.tiles.some((R) => R.x === m && R.y === w)));
        if (o && (n.moveOrAct(o.x - e.x, o.y - e.y), n.state.turn !== S))
          continue;
        n.moveOrAct(t, a);
      } else {
        const r = n.planPathTo(f.x, f.y);
        r.length > 14 && pe.set(f.id, (pe.get(f.id) ?? 0) + 1), !l.ignoreMarks && r.length > 0 && F.some((m) => m.isBoss && m.windup?.tiles.some((w) => w.x === r[0].x && w.y === r[0].y)) ? n.waitTurn() : r.length > 0 ? n.moveOrAct(r[0].x - e.x, r[0].y - e.y) : (pe.set(f.id, (pe.get(f.id) ?? 0) + 1), n.waitTurn());
      }
      n.state.turn === S && n.waitTurn();
      continue;
    }
    if (!ye && un(n, p, l.shopPlan) || cn(n, h)) continue;
    const st = e.strength, be = Ht(e, { score: (t) => ge(t, st) });
    if (be && (T(p, be.templateId), n.equipItem(be.id, Pt(e, be))))
      continue;
    if (qe(e) < 60) {
      const t = e.inventory.find((a) => a.templateId === "seed_hushbell");
      if (t && h(t)) continue;
    }
    const $e = e.inventory.find((t) => t.templateId === "scroll_rekindling");
    if ($e && e.inventory.some((t) => t.category === "wand" && t.charges === 0) && h($e)) continue;
    const Ke = e.inventory.find((t) => t.templateId === "seed_lanternmoss");
    if (Ke && !s.enemies.some((t) => t.hp > 0 && !t.isAlly && s.tiles[t.y * s.width + t.x].visible) && h(Ke)) continue;
    const Ve = e.inventory.find((t) => t.templateId === "seed_sungrass");
    if (Ve && e.hp < e.maxHp * 0.6 && h(Ve)) continue;
    if (L() > 0 && !ye && !de() && Pe < 300) {
      const t = Xt(n, He);
      if (He = t?.at ?? -1, t && !_e(t.path) && !Se(t.path) && (Pe++, n.moveOrAct(t.next.x - e.x, t.next.y - e.y), t.path.length && ue(t.path[t.path.length - 1]), L() < Ne && T(p, "iron_key"), n.state.turn !== S))
        continue;
    }
    const je = e.inventory.find((t) => t.templateId === "potion_strength" && J(n, t));
    if (je && h(je)) continue;
    const Qe = e.inventory.find((t) => t.templateId === "scroll_enchantment" && J(n, t));
    if (Qe && e.equipment.weapon && !e.equipment.weapon.enchant && h(Qe)) continue;
    const Xe = e.inventory.find((t) => t.templateId === "scroll_upgrade" && J(n, t));
    if (Xe && e.equipment.weapon && h(Xe, (e.equipment.armor && e.equipment.armor.level < e.equipment.weapon.level ? e.equipment.armor : e.equipment.weapon).id)) continue;
    const Ye = e.inventory.find((t) => (t.category === "potion" || t.category === "scroll") && !J(n, t));
    if (Ye && e.hp > e.maxHp * 0.6 && h(Ye)) continue;
    if (!(s.breathing !== void 0 && M(s, e.x, e.y)?.roomId === s.breathing.roomId) && e.hp < e.maxHp * (v ? 1 : 0.9) && Z(e) > 70 && !Ze(e)) {
      const t = n.mendHere();
      if (e.hp < t.upTo && n.restUntilHealed(120) > 0) continue;
      if (e.hp < e.maxHp * 0.85 && t.held === "line" && Ft(s, e) > 0 && !de() && !ye && n.state.turn > We) {
        const a = sn(n, 24);
        if (a && an(n, a)) {
          ue(a);
          continue;
        }
        a || (We = n.state.turn + 60);
      }
    }
    const at = !!M(s, s.exit.x, s.exit.y)?.explored, G = l.heart && s.heart, Je = G ? M(s, G.x, G.y)?.roomId ?? -1 : -1;
    if (G && l.heart === "always" && (z.get(s.depth) ?? 0) < 90 && e.hp > e.maxHp * 0.6) {
      z.set(s.depth, (z.get(s.depth) ?? 0) + 1);
      const t = E(e.x, e.y, G.x, G.y), r = s.chests.find((o) => o.x === G.x && o.y === G.y) || G.kind === "strange" || G.kind === "altar" || G.kind === "meeting";
      if (t === 1 && r) {
        if (z.set(s.depth, (z.get(s.depth) ?? 0) + 30), n.moveOrAct(G.x - e.x, G.y - e.y), n.state.turn !== S) continue;
      } else if (t > 0) {
        const o = ne(s, e.x, e.y, G.x, G.y, { avoidHazards: !0, allowGoalOccupied: !0 });
        if (o.length > 0) {
          if (n.moveOrAct(o[0].x - e.x, o[0].y - e.y), n.state.turn !== S) continue;
        } else z.set(s.depth, 99);
      }
    }
    const rt = l.heart === "never" && Je >= 0 ? (t, a) => M(s, t, a)?.roomId !== Je : void 0, Oe = ye ? null : n.state.turn - ee < g || !at && !de() ? n.findAutoExploreTarget(rt) : null, Ce = M(s, e.x, e.y);
    if (!Oe && Ce?.type === U.StairsDown && !n.isOnPerilousStairs() && n.useStairs())
      continue;
    let K = Oe ?? s.exit, W = n.planPathTo(K.x, K.y);
    if (W.length === 0 && (W = ne(s, e.x, e.y, K.x, K.y, { avoidHazards: !1, allowGoalOccupied: !0 })), Oe && (_e(W) || Se(W))) {
      const t = ne(s, e.x, e.y, s.exit.x, s.exit.y, { avoidHazards: !0, allowGoalOccupied: !0 });
      if (Ce?.type === U.StairsDown && !n.isOnPerilousStairs() && n.useStairs()) continue;
      t.length > 0 && !_e(t) && !Se(t) && (K = s.exit, W = t);
    }
    const se = de() && s.breathing && s.rooms[s.breathing.roomId];
    if (se && W.length > 0) {
      const t = /* @__PURE__ */ new Map();
      for (let a = se.y; a < se.y + se.h; a++) for (let r = se.x; r < se.x + se.w; r++) t.set(a * s.width + r, 10);
      W = ne(s, e.x, e.y, K.x, K.y, { avoidHazards: !0, allowGoalOccupied: !0, extraCost: t });
    }
    const De = e.y * s.width + e.x;
    if (Ie.set(De, (Ie.get(De) ?? 0) + 1), Ie.get(De) > 40) {
      const t = ne(s, e.x, e.y, K.x, K.y, { avoidHazards: !0, allowGoalOccupied: !0 });
      t.length && (W = t);
    }
    if (W.length > 0)
      ke(W[0].x, W[0].y) && (le = K), n.moveOrAct(W[0].x - e.x, W[0].y - e.y), ue(K);
    else if (!Oe && Ce?.type === U.StairsDown)
      n.useStairs();
    else {
      if (tn.some(([r, o]) => M(s, e.x + r, e.y + o)?.type === U.Chasm) && !Ct(s, e.x, e.y) && n.fallIntoChasm()) continue;
      const a = on(s, e.x, e.y, $);
      if (a && (a.x !== e.x || a.y !== e.y)) {
        const r = ne(s, e.x, e.y, a.x, a.y, { avoidHazards: !1 });
        r.length > 0 && ke(r[0].x, r[0].y) && (le = a), r.length > 0 ? (n.moveOrAct(r[0].x - e.x, r[0].y - e.y), ue(a)) : $.add(a.y * s.width + a.x);
      } else {
        for (let r = -4; r <= 4; r++)
          for (let o = -4; o <= 4; o++) $.add((e.y + r) * s.width + e.x + o);
        n.searchArea();
      }
    }
    if (L() < Ne && T(p, "iron_key"), n.state.turn === S) {
      if (N++, n.waitTurn(), N > 400) {
        A = !0;
        break;
      }
    } else
      N = 0;
  }
  c(n.state.status === "dead");
  const D = n.state;
  return l.trace && console.log(D.log.slice(-25).map((k) => k.text).join(`
`)), {
    seed: i,
    heroClass: d,
    subclass: D.hero.subclass !== "none" ? D.hero.subclass : void 0,
    difficulty: y,
    won: D.status === "victory",
    deepest: D.hero.deepestFloor,
    diedOn: D.status === "dead" ? D.currentDepth : null,
    cause: D.status === "dead" ? D.causeOfDeath || "unknown" : null,
    turns: D.turn,
    stuck: A,
    damageDealt: D.hero.damageDealt,
    damageTaken: D.hero.damageTaken,
    healingConsumed: D.runStats?.healingConsumed ?? 0,
    torchOilUsed: D.runStats?.torchOilUsed ?? 0,
    relics: D.hero.runRelics ? [...D.hero.runRelics] : [],
    picked: x,
    used: p,
    floors: ve
  };
}
const Le = /* @__PURE__ */ new WeakMap(), it = (i, d, y) => Le.get(i)?.get(`${d},${y}`) ?? 0;
function sn(i, d) {
  const y = i.getFloor(), { x: l, y: v } = i.state.hero, O = [
    ...(y.sconces ?? []).filter((u) => u.lit || it(y, u.x, u.y) < 3).map((u) => ({ x: u.fx, y: u.fy, ...u.lit ? {} : { cold: { x: u.x, y: u.y } } })),
    ...(y.campfires ?? []).map((u) => ({ x: u.x, y: u.y }))
  ].filter((u) => M(y, u.x, u.y)?.explored && E(l, v, u.x, u.y) <= d).sort((u, g) => E(l, v, u.x, u.y) - E(l, v, g.x, g.y));
  for (const u of O.slice(0, 3)) {
    if (l === u.x && v === u.y) return u;
    const g = i.planPathTo(u.x, u.y);
    if (g.length > 0 && g.length <= d) return u;
  }
  return null;
}
function an(i, d) {
  const y = i.state.turn, l = i.state.hero;
  if (l.x === d.x && l.y === d.y) {
    if (!d.cold) return !1;
    const v = i.getFloor();
    Le.set(v, (Le.get(v) ?? /* @__PURE__ */ new Map()).set(`${d.cold.x},${d.cold.y}`, it(v, d.cold.x, d.cold.y) + 1)), i.moveOrAct(d.cold.x - l.x, d.cold.y - l.y);
  } else {
    const v = i.planPathTo(d.x, d.y);
    if (v.length === 0) return !1;
    i.moveOrAct(v[0].x - l.x, v[0].y - l.y);
  }
  return i.state.turn !== y;
}
const rn = 45;
function cn(i, d) {
  const y = i.state.hero;
  if (qe(y) >= rn || (y.sanityWard ?? 0) > 0) return !1;
  const l = y.inventory.find((O) => O.templateId === "wick_cordial");
  if (l) return d(l);
  const v = Z(y) < Ee ? y.inventory.find((O) => O.templateId === "vigil_candle") : void 0;
  return !!(v && !i.getFloor().flares?.some((O) => O.candle && E(O.x, O.y, y.x, y.y) <= 3) && d(v));
}
const ln = [
  [["potion_healing"], 4],
  [["oil_flask", "oil_flask_large"], 3],
  [["ration", "meat_pie", "honeyed_stew"], 3]
], fn = { balanced: 0, supplies: 2, forge: -1, wares: 0, hoard: 0 }, X = 110;
function dn(i, d, y = "balanced") {
  const l = i.state.hero, v = y === "balanced" || y === "forge" || y === "supplies", O = l.inventory.filter((x) => {
    if (x.category !== "weapon" && x.category !== "armor") return Bt(x) && !Wt(l, x);
    const p = l.equipment[x.category];
    return ge(x, l.strength) <= (p ? ge(p, l.strength) : -1);
  }), u = /* @__PURE__ */ new Set([...nt(l, i.evalCtx), ...O.filter((x) => !x.locked && !x.favorite).map((x) => x.id)]);
  for (const x of u) i.sellItems([x], !1).ok && T(d, "sold");
  const g = () => i.getFloor().shopItems, I = (x, p) => {
    const _ = g().findIndex((L) => x(L.item.templateId) && L.price <= l.gold - p);
    if (_ < 0) return !1;
    const { id: h, templateId: H } = g()[_].item, B = i.freeSlots() <= 0 ? ot(l, i.evalCtx)?.id : void 0;
    return !i.buyShopItem(_, h) && !(B && i.buyShopItem(_, h, B)) ? !1 : (T(d, `shop:${H}`), !0);
  }, n = (x, p, _ = 0) => {
    const h = p ? i.getShopServices().find((H) => H.id === x) : void 0;
    h && h.from !== null && !h.sanity && h.from <= l.gold - _ && i.useShopService({ service: x, price: h.from }) && T(d, `service:${x}`);
  };
  n("alms", !0), n("mend", l.hp < l.maxHp * 0.55), n("steady", qe(l) < 60), n("refuel", Z(l) < Ee * 1.5);
  for (const [x, p] of ln) {
    const _ = () => l.inventory.filter((h) => x.includes(h.templateId)).reduce((h, H) => h + H.quantity, 0);
    for (; _() < p + fn[y] && I((h) => x.includes(h), 0); ) ;
  }
  if (y !== "hoard") {
    if (y === "supplies") {
      const x = (p) => l.inventory.some((_) => _.templateId === p);
      for (const p of ["wick_cordial", "vigil_candle", "potion_shielding"]) x(p) || I((_) => _ === p, 0);
    }
    for (let x = 0; x < 24; x++) {
      const p = g().findIndex((c) => {
        const A = c.item.category;
        if (A !== "weapon" && A !== "armor" || c.price > l.gold - X) return !1;
        const N = i.evaluateItem(c.item);
        return !c.item.cursed && N.verdict === "upgrade" && N.ratio > 1.2;
      });
      if (p >= 0) {
        const c = g()[p].item;
        if (i.buyShopItem(p, c.id)) {
          i.equipItem(c.id), T(d, "shop:gear");
          return;
        }
      }
      if (I((c) => c === "potion_strength" || c === "scroll_upgrade" || c === "pack_strap", X)) continue;
      const _ = i.getShopServices(), h = _.find((c) => c.id === "identify")?.targets.find((c) => c.worn);
      if (h && h.price <= l.gold - X && i.useShopService({ service: "identify", itemId: h.item.id, price: h.price })) continue;
      const H = _.find((c) => c.id === "uncurse")?.targets.find((c) => c.worn);
      if (H && H.price <= l.gold && i.useShopService({ service: "uncurse", itemId: H.item.id, price: H.price })) continue;
      const B = /* @__PURE__ */ new Set(["spirit_bow", "holy_tome"]), L = _.find((c) => c.id === "temper")?.targets.filter((c) => !c.refusal && (c.worn || B.has(c.item.templateId))).sort((c, A) => c.price - A.price)[0], z = _.find((c) => c.id === "enchant")?.targets.find((c) => c.worn && !c.refusal && !(c.item.category === "armor" ? c.item.glyph : c.item.enchant));
      if (z && z.price <= l.gold - X) {
        const c = i.getFloor().merchant.enchants.find((A) => Ut(A) === (z.item.category === "armor"));
        if (c && i.useShopService({ service: "enchant", itemId: z.item.id, enchant: c, price: z.price })) {
          T(d, "service:enchant");
          continue;
        }
      }
      const ee = (c, A, N) => {
        const $ = _.find((Q) => Q.id === c)?.targets.find((Q) => Q.worn && !Q.refusal && !A(Q.item) && Q.price <= l.gold - X), q = $ && N($.item);
        return !$ || !q || !i.useShopService({ service: c, itemId: $.item.id, enchant: q, price: $.price }) ? !1 : (T(d, `service:${c}`), !0);
      };
      if (ee("imbue", (c) => !!c.imbued, (c) => {
        const A = Kt(i.getFloor()).filter((N) => Vt(c, N));
        return A.find((N) => jt(l).some(($) => $.theme === N)) ?? A[0];
      })) continue;
      const ve = () => ee("edge", (c) => !!c.honed, (c) => Re(Nt.filter((A) => A.slot === c.category && !c.edges?.includes(A.id)).map((A) => A.id)));
      if (ee("attune", (c) => !!c.socketedRune, () => $t(i.getFloor())[0]) || (!v || L && L.price > 260 || !L) && ve()) continue;
      if (v && L && L.price <= l.gold - X && i.useShopService({ service: "temper", itemId: L.item.id, price: L.price })) {
        T(d, "service:temper");
        const c = l.edgeOffer;
        c && i.chooseEdge(c.itemId, Re(c.options) ?? c.options[0]);
        continue;
      }
      const oe = l.gold > X * 3 && _.find((c) => c.id === "recast")?.targets.filter((c) => c.worn && !c.refusal && c.price <= l.gold - X * 2).sort((c, A) => c.price - A.price)[0];
      if (oe && i.useShopService({ service: "recast", itemId: oe.item.id, price: oe.price })) {
        T(d, "service:recast");
        continue;
      }
      if (I((c) => c === "potion_shielding" || c === "artifact_chalice" || c === "artifact_hourglass", X * 2)) continue;
      const j = _.find((c) => c.id === "charge")?.targets.filter((c) => !c.refusal && !zt(l, c.item) && (c.item.charges ?? 0) === 0 && c.price <= l.gold - X).sort((c, A) => A.item.level - c.item.level)[0];
      if (j && i.useShopService({ service: "charge", itemId: j.item.id, price: j.price })) {
        T(d, "service:charge");
        continue;
      }
      const re = _.find((c) => c.id === "restock");
      if (re?.from && re.from * 8 <= l.gold && i.getFloor().merchant.restocks < 2 && i.useShopService({ service: "restock", price: re.from })) {
        T(d, "service:restock");
        continue;
      }
      break;
    }
  }
}
const tt = /* @__PURE__ */ new WeakSet();
function un(i, d, y) {
  const l = i.state.hero;
  if (l.subclass === "none" && l.level >= 3) {
    const g = Rt[l.heroClass];
    g?.subclasses.length && i.chooseSubclass(g.subclasses[0].id);
  }
  if ((l.pendingLevelUpChoices?.length ?? 0) > 0) {
    const g = [...l.pendingLevelUpChoices].sort((I, n) => Ae(l, I.talentId) - Ae(l, n.talentId))[0];
    i.chooseLevelUpTalent(g.talentId) && T(d, `talent:${g.talentId.replace(/^[a-z]+_(?=arms|iron|hearty)/, "")}`);
  }
  for (; l.talentPoints > 0; ) {
    const g = Lt(l, qt.map((I) => I.id)).sort((I, n) => Ae(l, I) - Ae(l, n));
    if (!g.length || !i.spendTalentPoint(g[0])) break;
    T(d, `talent:${g[0].replace(/^[a-z]+_(?=arms|iron|hearty)/, "")}`);
  }
  const v = i.getFloor().merchant, O = M(i.getFloor(), l.x, l.y), u = v?.kind === "lampless" && y === "wares" && i.getFloor().rooms[O?.roomId ?? -1]?.kind === "shop" && !i.getVisibleEnemies().some((g) => !g.isAlly && g.hp > 0);
  if (u && !i.isInShop() && !tt.has(v) && i.setTorchStance("low") && tt.add(v), i.isInShop()) {
    const g = i.state.turn;
    if (dn(i, d, y), u && i.setTorchStance("bright"), i.state.turn !== g) return !0;
  }
  return i.isNearQuestNpc() && i.interactQuestNpc("armor") ? (T(d, "quest"), !0) : !1;
}
export {
  yn as botGameSteps,
  un as develop,
  ge as gearScore,
  nn as lowBarrier,
  cn as steadyMind,
  Xt as wayToLockedDoor
};
