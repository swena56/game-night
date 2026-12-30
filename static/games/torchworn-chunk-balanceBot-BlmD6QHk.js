import { dX as ct, fw as lt, d8 as ft, e0 as J, fx as nt, fy as dt, l as ot, fz as ut, fA as ht, fB as Re, eM as H, fC as pt, fD as yt, fr as te, fE as E, eQ as de, ek as z, fF as mt, e5 as Me, f2 as xt, fG as gt, fH as vt, fI as wt, fJ as Ze, fq as kt, es as et, fK as St, fL as _t, fM as It, fN as bt, fO as Ot, fP as Tt, fQ as At, eH as Mt, fR as Ht, fS as Et, fT as Pt, bd as qe, fU as Ft, fV as Ct, eG as Dt, ag as Rt, fW as Ae, fX as Lt, fY as qt, fZ as Gt, m as Bt, f_ as Wt, f$ as Ut, M as zt, g0 as Nt, g1 as $t, g2 as Kt, bp as Vt, g3 as jt } from "./torchworn-chunk-gameNightEntry-oDEbPb9C.js";
const Qt = ct.map((o) => o.id);
function Xt(o, d = -1) {
  const y = o.getFloor(), { x: l, y: w } = o.state.hero;
  let O = null;
  for (let u = 0; u < y.tiles.length; u++) {
    if (y.tiles[u].type !== z.DoorLocked || !y.tiles[u].explored) continue;
    const g = { x: u % y.width, y: u / y.width | 0 };
    for (const I of Gt(y, g.x, g.y)) {
      const n = E(y, I.x, I.y);
      if (!n?.explored || !de(n.type, !1)) continue;
      const x = I.x === l && I.y === w, p = x ? [] : o.planPathTo(I.x, I.y);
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
]), Jt = /* @__PURE__ */ new Set(["seed_firebloom", "seed_icecap", "seed_sorrowmoss", "seed_earthroot", "seed_swiftthistle", "seed_dreamleaf", "seed_gritwort", "seed_hushbell"]), Zt = ["scroll_teleport", "potion_invisibility", "scroll_terror", "scroll_lullaby", "potion_shielding", "scroll_stillness"], en = /* @__PURE__ */ new Set(["potion_liquid_flame", "potion_frost", "potion_toxic_gas"]), tn = [[1, 0], [-1, 0], [0, 1], [0, -1]], Y = (o, d) => d.identified || o.state.identifiedTemplates.includes(d.templateId), T = (o, d) => o[d] = (o[d] ?? 0) + 1, nn = (o) => o.heroClass === "cleric" && o.shield < 2 + o.level / 2;
function ge(o, d) {
  if (o.cursed && o.cursedKnown) return -99;
  const y = Math.max(0, (o.strReq ?? 10) - d) * 3;
  return o.category === "weapon" ? ((o.minDmg ?? 1) + (o.maxDmg ?? 4)) / 2 + o.level * 1.5 - y : o.category === "armor" ? (o.maxDr ?? 0) + o.level * (o.tier ?? 1) - y : 0;
}
function on(o, d, y, l) {
  const w = o.width, O = new Uint8Array(w * o.height), u = [y * w + d];
  O[u[0]] = 1;
  let g = null;
  for (; u.length; ) {
    const I = u.pop(), n = I % w, x = I / w | 0;
    if (!l.has(I)) {
      const p = Math.hypot(n - o.exit.x, x - o.exit.y);
      (!g || p < g.d) && (g = { x: n, y: x, d: p });
    }
    for (let p = -1; p <= 1; p++)
      for (let S = -1; S <= 1; S++) {
        const h = n + S, P = x + p;
        if (h < 0 || P < 0 || h >= w || P >= o.height) continue;
        const B = P * w + h;
        O[B] || !de(o.tiles[B].type, !1) || (O[B] = 1, u.push(B));
      }
  }
  return g;
}
function* yn(o, d, y, l = {}) {
  const w = l.policy === "strong", O = l.maxDepth ?? 25, u = l.maxTurns ?? 2e4, g = l.floorTurns ?? 700, I = l.unlocks === "all" ? lt() : null, n = l.engine ?? new ft({
    seed: o,
    difficulty: y,
    heroClass: d,
    maxDepth: O,
    loreKnown: Qt,
    ascensionLevel: l.ascension ?? 0,
    ...I ? { unlockedBoons: I.boons, unlockedRelics: I.relics, unlockedEncounters: I.encounters, unlockedKits: I.kits, altKit: !0 } : {}
  });
  n.confirmDangers = !1;
  const x = {}, p = {}, S = /* @__PURE__ */ new Set(), h = (k, e) => {
    const s = k.templateId, F = n.useItem(k.id, e);
    return F && T(p, s), F;
  }, P = (k, e, s) => {
    const F = k.templateId, _ = n.zapItem(k.id, e, s);
    return _ && T(p, F), _;
  }, B = (k, e, s) => {
    const F = k.templateId, _ = n.throwItem(k.id, e, s);
    return _ && T(p, F), _;
  };
  n.state.boonOffer?.length && n.chooseStartBoon(n.state.boonOffer[0]);
  const q = () => n.state.hero.inventory.filter((k) => k.templateId === "iron_key" && (k.keyDepth === void 0 || k.keyDepth === n.state.currentDepth)).reduce((k, e) => k + e.quantity, 0), N = /* @__PURE__ */ new Map();
  let Z = 0, ve = 1;
  const we = [];
  let ne = J(n.state.hero), Q = { dmg0: n.state.hero.damageTaken, oil: 0, heals0: 0, refills0: 0 };
  const ae = (k) => Object.entries(p).reduce((e, [s, F]) => e + (k(s) ? F : 0), 0), re = (k) => {
    const e = n.state.hero, s = ae((_) => _ === "potion_healing"), F = ae((_) => _.startsWith("oil_flask"));
    we.push({
      depth: ve,
      turns: n.state.turn - Z,
      damageTaken: e.damageTaken - Q.dmg0,
      heals: s - Q.heals0,
      oilBurned: Math.round(Q.oil),
      refills: F - Q.refills0,
      inventory: e.inventory.length,
      gear: Math.round((e.equipment.weapon ? ge(e.equipment.weapon, e.strength) : 0) + (e.equipment.armor ? ge(e.equipment.armor, e.strength) : 0)),
      hpPct: +(Math.max(0, e.hp) / Math.max(1, e.maxHp)).toFixed(2),
      level: e.level,
      died: k
    }), Q = { dmg0: e.damageTaken, oil: 0, heals0: s, refills0: F };
  };
  let c = !1, A = 0, W = /* @__PURE__ */ new Set(), M = null, ce = 0;
  const $ = () => n.state.turn - Z > g * 4;
  let le = [], Ge = 0, fe = null;
  const ke = (k, e) => E(n.getFloor(), k, e)?.type === z.Lava && n.state.hero.equipment.armor?.glyph !== "brimstone", Se = (k) => k.some((e) => ke(e.x, e.y));
  let oe = null;
  const Be = (k, e) => (E(n.getFloor(), k, e)?.toxicGas ?? 0) > 0.35, ue = (k) => {
    Be(n.state.hero.x, n.state.hero.y) && (oe = { x: k.x, y: k.y });
  }, _e = (k) => {
    const e = n.getFloor();
    return k.filter((F) => (E(e, F.x, F.y)?.toxicGas ?? 0) > 0.8).length * Math.max(1, Math.round(1 + e.depth * 0.4)) >= n.state.hero.hp / 2;
  };
  let We = 0, He, Ee = -1, Pe = 0;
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
    const F = J(e);
    F < ne && (Q.oil += ne - F), ne = F, s.depth !== ve && (re(!1), ve = s.depth, M = null, oe = null, Ee = -1, Pe = 0, Ie.clear(), Z = n.state.turn, W = /* @__PURE__ */ new Set());
    for (const t of e.inventory)
      S.has(t.id) || (S.add(t.id), T(x, t.templateId));
    if (e.relicOffer?.length && n.chooseRelic(ut(e.relicOffer) ?? ""), e.prepOffer && n.choosePrep(ht(e)), e.edgeOffer) {
      const t = Re(e.edgeOffer.options);
      (!t || !n.chooseEdge(e.edgeOffer.itemId, t)) && n.declineEdge();
    }
    if (n.state.hasAmulet) {
      n.claimAmuletVictory();
      break;
    }
    const _ = n.state.turn, Ne = q();
    let C = n.getVisibleEnemies().filter((t) => !t.isAlly && t.hp > 0);
    he.push(e.y * s.width + e.x), he.length > 24 && he.shift(), he.length === 24 && new Set(he).size <= 3 && C.length && C.every((t) => t.aiState === "sleeping") && (ze = n.state.turn + 40), le = C.length ? [] : [...le.slice(-39), { at: e.y * s.width + e.x, hp: e.hp }], le.length === 40 && new Set(le.map((t) => t.at)).size <= 3 && e.hp <= le[0].hp && (Ge = n.state.turn + 60, le = []);
    const ye = n.state.turn < Ge;
    n.state.turn < ze && (C = C.filter((t) => t.aiState !== "sleeping" || H(t.x, t.y, e.x, e.y) <= 1));
    const f = pt(C).filter((t) => (pe.get(t.id) ?? 0) < 12 || H(e.x, e.y, t.x, t.y) <= 1).sort((t, a) => Math.max(Math.abs(t.x - e.x), Math.abs(t.y - e.y)) - Math.max(Math.abs(a.x - e.x), Math.abs(a.y - e.y)))[0];
    if (l.policy === "rogue" && e.heroClass === "rogue" && J(e) > 0) {
      const a = f && H(e.x, e.y, f.x, f.y) <= 1 && (f.aiState === "sleeping" || !f.alerted) && !yt(s, e.x, e.y) ? "doused" : "bright";
      (e.torchStance ?? "bright") !== a && n.setTorchStance(a) && T(p, `torch_${a}`);
    }
    if (ke(e.x, e.y) || (fe = null), fe) {
      const t = te(s, e.x, e.y, fe.x, fe.y, { avoidHazards: !0, allowGoalOccupied: !0 });
      if (t.length > 0 && n.moveOrAct(t[0].x - e.x, t[0].y - e.y), n.state.turn !== _) continue;
    }
    if ((!Be(e.x, e.y) || E(s, e.x, e.y).fire > 0) && (oe = null), oe) {
      const t = e.hp < e.maxHp * 0.35 && e.inventory.find((r) => r.templateId === "potion_healing" && Y(n, r));
      if (t && h(t)) continue;
      const a = n.planPathTo(oe.x, oe.y);
      if (a.length > 0 && n.moveOrAct(a[0].x - e.x, a[0].y - e.y), n.state.turn !== _) continue;
      oe = null;
    }
    if (n.isHeroInHazard() && n.escapeHazard() && n.state.turn !== _) continue;
    const me = E(s, e.x, e.y);
    if (me && (me.toxicGas > 0.2 || me.fire > 0)) {
      let t = null;
      for (let a = -1; a <= 1; a++)
        for (let r = -1; r <= 1; r++) {
          if (!r && !a) continue;
          const i = E(s, e.x + r, e.y + a);
          if (!i || !de(i.type, !1) || i.type === z.Lava || i.type === z.Chasm || mt(s, e.x, e.y, r, a) || s.enemies.some((v) => v.hp > 0 && v.x === e.x + r && v.y === e.y + a)) continue;
          const m = i.toxicGas + (i.fire > 0 ? 5 : 0);
          (!t || m < t.v) && (t = { dx: r, dy: a, v: m });
        }
      if (t && t.v < me.toxicGas + (me.fire > 0 ? 5 : 0) && (n.moveOrAct(t.dx, t.dy), n.state.turn !== _))
        continue;
    }
    if (e.hp < e.maxHp * 0.35 || w && n.getDotForecast().lethal) {
      const t = e.inventory.find((a) => a.templateId === "potion_healing" && Y(n, a));
      if (t && h(t)) continue;
      if (f) {
        const a = e.inventory.find((i) => Zt.includes(i.templateId) && Y(n, i));
        if (a && h(a)) continue;
        const r = e.inventory.find((i) => i.category === "potion" && !Y(n, i));
        if (r && h(r)) continue;
      }
    }
    if (f && !f.anchored && f.aiState === "hunting" && H(f.x, f.y, e.x, e.y) <= 2 && nn(e)) {
      const t = e.inventory.find((a) => a.templateId === "holy_tome" && (a.charges ?? 0) > 0);
      if (t && P(t, e.x, e.y)) continue;
    }
    if (J(e) <= Me) {
      const t = e.inventory.find((r) => r.category === "fuel");
      if (t && h(t)) continue;
      const a = e.inventory.find((r) => r.category === "food");
      if (!t && a && C.length === 0 && J(e) <= xt && gt(e) < vt && n.renderFood(a.id)) continue;
      if (!t && C.length === 0 && !$() && !ye) {
        const r = (s.sconces ?? []).filter((i) => !i.lit && E(s, i.fx, i.fy)?.explored).sort((i, m) => +(m.id === He) - +(i.id === He) || H(e.x, e.y, i.fx, i.fy) - H(e.x, e.y, m.fx, m.fy)).find((i) => {
          if (e.x === i.fx && e.y === i.fy) return !0;
          const m = n.planPathTo(i.fx, i.fy);
          return m.length > 0 && !Se(m) && !_e(m);
        });
        if (He = r?.id, r)
          if (e.x === r.fx && e.y === r.fy) {
            if (n.moveOrAct(r.x - e.x, r.y - e.y), n.state.turn !== _) continue;
          } else {
            const i = n.planPathTo(r.fx, r.fy);
            if (i.length > 0 && (n.moveOrAct(i[0].x - e.x, i[0].y - e.y), ue({ x: r.fx, y: r.fy }), n.state.turn !== _))
              continue;
          }
      }
    }
    if (C.length === 0 && e.hp < e.maxHp * 0.6) {
      const t = e.inventory.find((a) => a.category === "food" && a.templateId !== "mystery_meat");
      if (t && h(t)) continue;
    }
    if (C.length === 0 && wt(e)) {
      const t = e.inventory.find((a) => a.category === "food" && a.templateId !== "mystery_meat") ?? (Ze(e) ? e.inventory.find((a) => a.templateId === "mystery_meat") : void 0);
      if (t && h(t)) continue;
    }
    {
      const t = /* @__PURE__ */ new Set(), a = s.enemies.filter((r) => r.hp > 0 && !r.isAlly && r.windup && (C.includes(r) || r.isBoss));
      for (const r of a) for (const i of r.windup?.tiles ?? []) t.add(i.y * s.width + i.x);
      if (!l.ignoreMarks && t.has(e.y * s.width + e.x)) {
        const r = a.find((v) => v.windup?.tiles.some((D) => D.x === e.x && D.y === e.y));
        let i = null;
        for (let v = -1; v <= 1; v++)
          for (let D = -1; D <= 1; D++) {
            if (!D && !v) continue;
            const L = e.x + D, se = e.y + v;
            if (t.has(se * s.width + L)) continue;
            const b = E(s, L, se);
            if (!b || !de(b.type, !1) || b.type === z.Lava || b.type === z.Chasm || b.toxicGas > 0.2 || b.fire > 0 || s.enemies.some((V) => V.hp > 0 && V.x === L && V.y === se)) continue;
            const X = r ? H(L, se, r.x, r.y) : 0;
            (!i || X < i.d) && (i = { dx: D, dy: v, d: X });
          }
        const m = i ? null : kt(s, e, a.flatMap((v) => v.windup?.tiles ?? []));
        if (m?.length && (i = { dx: m[0].x - e.x, dy: m[0].y - e.y, d: 0 }), i && (n.moveOrAct(i.dx, i.dy), n.state.turn !== _))
          continue;
        if (!i && !e.statuses.some((v) => v.kind === "braced") && n.brace()) {
          T(p, "brace");
          continue;
        }
      }
    }
    const Fe = (t) => t.kind === "evil_eye" || t.kind === "vaelor", ee = C.find((t) => (t.isBoss || Fe(t)) && t.pumpedUp >= 1 && H(t.x, t.y, e.x, e.y) <= (Fe(t) ? 7 : 3));
    if (ee) {
      let t = null;
      for (let a = -1; a <= 1; a++)
        for (let r = -1; r <= 1; r++) {
          if (!r && !a) continue;
          const i = E(s, e.x + r, e.y + a);
          if (!i || !de(i.type, !1) || i.type === z.Lava || i.type === z.Chasm || i.toxicGas > 0.2 || i.fire > 0 || s.enemies.some((L) => L.hp > 0 && L.x === e.x + r && L.y === e.y + a)) continue;
          const m = H(e.x + r, e.y + a, ee.x, ee.y), v = Fe(ee) && !et(s, ee.x, ee.y, e.x + r, e.y + a, 8), D = m + (v ? 100 : 0);
          (v || m > H(e.x, e.y, ee.x, ee.y)) && (!t || D > t.d) && (t = { dx: r, dy: a, d: D });
        }
      if (t && (n.moveOrAct(t.dx, t.dy), n.state.turn !== _))
        continue;
    }
    if (f?.kind === "ironclad_colossus") {
      const t = s.tiles.findIndex((a) => a.type === z.PylonActive);
      if (t >= 0) {
        const a = t % s.width, r = t / s.width | 0;
        if (H(e.x, e.y, a, r) <= 1) n.moveOrAct(a - e.x, r - e.y);
        else {
          const i = te(s, e.x, e.y, a, r, { avoidHazards: !1, allowGoalOccupied: !0 });
          i.length > 0 && n.moveOrAct(i[0].x - e.x, i[0].y - e.y);
        }
        if (n.state.turn !== _) continue;
      }
    }
    if (f) {
      const t = H(e.x, e.y, f.x, f.y);
      if ((w || e.heroClass === "duelist" || l.policy === "rogue" && e.heroClass === "rogue") && e.weaponCharges > 0 && f.aiState === "hunting") {
        const i = n.getWeaponArtInfo().range, m = St(s, e, i, C, {
          isSurprise: (D) => Dt(s, e, D)
        });
        if (m && n.useWeaponArt(m.x, m.y)) {
          T(p, "weapon_art");
          continue;
        }
        const v = e.hp / Math.max(1, e.maxHp);
        if (t <= i && (v < 0.65 || f.isBoss || f.eliteAffix || e.weaponCharges >= e.maxWeaponCharges) && n.useWeaponArt(f.x, f.y)) {
          T(p, "weapon_art");
          continue;
        }
      }
      if (t <= 2 && !e.statuses.some((i) => i.kind === "invisibility")) {
        const i = e.inventory.find((m) => m.templateId === "cloak_of_shadows" && (m.charges ?? 0) > 0);
        if (i && h(i)) continue;
      }
      const a = e.statuses.some((i) => i.kind === "invisibility" && i.source === "cloak");
      if (et(s, e.x, e.y, f.x, f.y) && _t(s, e.x, e.y, f.x, f.y) && t <= 6 && !a) {
        const i = [
          ...e.inventory.filter((b) => (b.category === "wand" || b.templateId === "mages_staff") && (b.charges ?? 0) > 0),
          ...e.equipment.weapon?.templateId === "mages_staff" && (e.equipment.weapon.charges ?? 0) > 0 ? [e.equipment.weapon] : []
        ], m = i.find(
          (b) => Yt.has(b.templateId) && !(b.templateId === "wand_fireblast" && t <= 2) && !(b.templateId === "wand_lightning" && It(s, e.x, e.y, f.x, f.y))
        );
        if (m && P(m, f.x, f.y)) continue;
        const v = i.find((b) => b.templateId === "wand_warding"), D = s.enemies.some((b) => b.isAlly && b.kind === "arcane_ward" && b.hp > 0);
        if (v && t >= 2 && !D) {
          const b = e.x + Math.sign(f.x - e.x), X = e.y + Math.sign(f.y - e.y), V = E(s, b, X);
          if (V && de(V.type, !1) && !n.getEnemyAt(b, X) && P(v, b, X)) continue;
        }
        const L = bt(s, e), se = L && Ot(e);
        if (L && se && B(se, L.x, L.y)) {
          T(p, "keg");
          continue;
        }
        if (t >= 2) {
          const b = e.inventory.find((Te) => en.has(Te.templateId) && Y(n, Te) && t >= 3);
          if (b && B(b, f.x, f.y)) continue;
          const X = e.inventory.find((Te) => Jt.has(Te.templateId) && (w || t >= 3));
          if (X && B(X, f.x, f.y)) continue;
          const V = n.getQuickThrowOption();
          if (V && V.enemy.id === f.id && V.item.templateId !== "smoke_bomb" && B(V.item, f.x, f.y)) continue;
        }
      }
      if (e.statuses.some((i) => i.kind === "poison" || i.kind === "burning" || i.kind === "bleeding") && e.hp < e.maxHp * 0.6) {
        const i = e.inventory.find((m) => m.templateId === "seed_dreamleaf");
        if (i && h(i)) continue;
      }
      if (t <= 1 && e.hp < e.maxHp * 0.7) {
        const i = e.inventory.find((v) => v.templateId === "seed_earthroot");
        if (i && h(i)) continue;
        const m = !e.artifactBreath && Tt(e).find((v) => (v.templateId === "artifact_votive" && J(e) > Me * 2 || v.templateId === "artifact_tidestone") && (v.charges ?? 0) > 0);
        if (m && h(m)) continue;
      }
      if (e.statuses.some((i) => i.kind === "poison" || i.kind === "burning" || i.kind === "corrosion")) {
        const i = e.inventory.find((m) => m.templateId === "potion_undertow");
        if (i && h(i)) continue;
      }
    }
    if (f ? M = H(e.x, e.y, f.x, f.y) > 1 ? { x: f.x, y: f.y, ttl: 12 } : null : M && (M.ttl-- <= 0 || M.x === e.x && M.y === e.y) && (M = null), !f && M) {
      const t = n.planPathTo(M.x, M.y);
      if (t.length > 0 && t.length <= M.ttl + 1 && (n.moveOrAct(t[0].x - e.x, t[0].y - e.y), n.state.turn !== _))
        continue;
      M = null;
    }
    ce = f ? ce + 1 : 0;
    const xe = f && ce > 60 ? C.find((t) => C.some((a) => a.summonerId === t.id)) : void 0;
    if (xe && H(e.x, e.y, xe.x, xe.y) > 1) {
      const t = n.planPathTo(xe.x, xe.y);
      if (t.length > 0 && !n.getEnemyAt(t[0].x, t[0].y) && (n.moveOrAct(t[0].x - e.x, t[0].y - e.y), n.state.turn !== _))
        continue;
    }
    if (f) {
      const t = Math.sign(f.x - e.x), a = Math.sign(f.y - e.y);
      if (Math.max(Math.abs(f.x - e.x), Math.abs(f.y - e.y)) <= 1) {
        if (At(n.getFloor(), e.x, e.y, f, n.state.turn) && e.hp > e.maxHp * 0.3 && n.kickAt(f.x, f.y)) continue;
        const r = e.hp > e.maxHp * 0.4 && !Ue.has(f.id) ? Mt(s, e, f) : null;
        if (r && !r.now && H(r.x, r.y, e.x, e.y) === 1 && !C.some((m) => m.windup?.tiles.some((v) => v.x === r.x && v.y === r.y)) && (Ue.add(f.id), n.moveOrAct(r.x - e.x, r.y - e.y), n.state.turn !== _))
          continue;
        const i = Ht(s, e.x, e.y, f, (m, v) => C.some((D) => D.windup?.tiles.some((L) => L.x === m && L.y === v)));
        if (i && (n.moveOrAct(i.x - e.x, i.y - e.y), n.state.turn !== _))
          continue;
        n.moveOrAct(t, a);
      } else {
        const r = n.planPathTo(f.x, f.y);
        r.length > 14 && pe.set(f.id, (pe.get(f.id) ?? 0) + 1), !l.ignoreMarks && r.length > 0 && C.some((m) => m.isBoss && m.windup?.tiles.some((v) => v.x === r[0].x && v.y === r[0].y)) ? n.waitTurn() : r.length > 0 ? n.moveOrAct(r[0].x - e.x, r[0].y - e.y) : (pe.set(f.id, (pe.get(f.id) ?? 0) + 1), n.waitTurn());
      }
      n.state.turn === _ && n.waitTurn();
      continue;
    }
    if (!ye && un(n, p, l.shopPlan) || cn(n, h)) continue;
    const st = e.strength, be = Et(e, { score: (t) => ge(t, st) });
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
    if (q() > 0 && !ye && !$() && Pe < 300) {
      const t = Xt(n, Ee);
      if (Ee = t?.at ?? -1, t && !Se(t.path) && !_e(t.path) && (Pe++, n.moveOrAct(t.next.x - e.x, t.next.y - e.y), t.path.length && ue(t.path[t.path.length - 1]), q() < Ne && T(p, "iron_key"), n.state.turn !== _))
        continue;
    }
    const je = e.inventory.find((t) => t.templateId === "potion_strength" && Y(n, t));
    if (je && h(je)) continue;
    const Qe = e.inventory.find((t) => t.templateId === "scroll_enchantment" && Y(n, t));
    if (Qe && e.equipment.weapon && !e.equipment.weapon.enchant && h(Qe)) continue;
    const Xe = e.inventory.find((t) => t.templateId === "scroll_upgrade" && Y(n, t));
    if (Xe && e.equipment.weapon && h(Xe, (e.equipment.armor && e.equipment.armor.level < e.equipment.weapon.level ? e.equipment.armor : e.equipment.weapon).id)) continue;
    const Ye = e.inventory.find((t) => (t.category === "potion" || t.category === "scroll") && !Y(n, t));
    if (Ye && e.hp > e.maxHp * 0.6 && h(Ye)) continue;
    if (!(s.breathing !== void 0 && E(s, e.x, e.y)?.roomId === s.breathing.roomId) && e.hp < e.maxHp * (w ? 1 : 0.9) && J(e) > 70 && !Ze(e)) {
      const t = n.mendHere();
      if (e.hp < t.upTo && n.restUntilHealed(120) > 0) continue;
      if (e.hp < e.maxHp * 0.85 && t.held === "line" && Ft(s, e) > 0 && !$() && !ye && n.state.turn > We) {
        const a = sn(n, 24);
        if (a && an(n, a)) {
          ue(a);
          continue;
        }
        a || (We = n.state.turn + 60);
      }
    }
    const at = !!E(s, s.exit.x, s.exit.y)?.explored, G = l.heart && s.heart, Je = G ? E(s, G.x, G.y)?.roomId ?? -1 : -1;
    if (G && l.heart === "always" && (N.get(s.depth) ?? 0) < 90 && e.hp > e.maxHp * 0.6) {
      N.set(s.depth, (N.get(s.depth) ?? 0) + 1);
      const t = H(e.x, e.y, G.x, G.y), r = s.chests.find((i) => i.x === G.x && i.y === G.y) || G.kind === "strange" || G.kind === "altar" || G.kind === "meeting";
      if (t === 1 && r) {
        if (N.set(s.depth, (N.get(s.depth) ?? 0) + 30), n.moveOrAct(G.x - e.x, G.y - e.y), n.state.turn !== _) continue;
      } else if (t > 0) {
        const i = te(s, e.x, e.y, G.x, G.y, { avoidHazards: !0, allowGoalOccupied: !0 });
        if (i.length > 0) {
          if (n.moveOrAct(i[0].x - e.x, i[0].y - e.y), n.state.turn !== _) continue;
        } else N.set(s.depth, 99);
      }
    }
    const rt = l.heart === "never" && Je >= 0 ? (t, a) => E(s, t, a)?.roomId !== Je : void 0, Oe = ye ? null : n.state.turn - Z < g || !at && !$() ? n.findAutoExploreTarget(rt) : null, Ce = E(s, e.x, e.y);
    if (!Oe && Ce?.type === z.StairsDown && !n.isOnPerilousStairs() && n.useStairs())
      continue;
    let K = Oe ?? s.exit, U = n.planPathTo(K.x, K.y);
    if (U.length === 0 && (U = te(s, e.x, e.y, K.x, K.y, { avoidHazards: !1, allowGoalOccupied: !0 })), Oe && (Se(U) || _e(U))) {
      const t = te(s, e.x, e.y, s.exit.x, s.exit.y, { avoidHazards: !0, allowGoalOccupied: !0 });
      if (Ce?.type === z.StairsDown && !n.isOnPerilousStairs() && n.useStairs()) continue;
      t.length > 0 && !Se(t) && !_e(t) && (K = s.exit, U = t);
    }
    const ie = $() && s.breathing && s.rooms[s.breathing.roomId];
    if (ie && U.length > 0) {
      const t = /* @__PURE__ */ new Map();
      for (let a = ie.y; a < ie.y + ie.h; a++) for (let r = ie.x; r < ie.x + ie.w; r++) t.set(a * s.width + r, 10);
      U = te(s, e.x, e.y, K.x, K.y, { avoidHazards: !0, allowGoalOccupied: !0, extraCost: t });
    }
    const De = e.y * s.width + e.x;
    if (Ie.set(De, (Ie.get(De) ?? 0) + 1), Ie.get(De) > 40) {
      const t = te(s, e.x, e.y, K.x, K.y, { avoidHazards: !0, allowGoalOccupied: !0 });
      t.length && (U = t);
    }
    if (U.length > 0)
      ke(U[0].x, U[0].y) && (fe = K), n.moveOrAct(U[0].x - e.x, U[0].y - e.y), ue(K);
    else if (!Oe && Ce?.type === z.StairsDown)
      n.useStairs();
    else {
      if (tn.some(([r, i]) => E(s, e.x + r, e.y + i)?.type === z.Chasm) && !Ct(s, e.x, e.y) && n.fallIntoChasm()) continue;
      const a = on(s, e.x, e.y, W);
      if (a && (a.x !== e.x || a.y !== e.y)) {
        const r = te(s, e.x, e.y, a.x, a.y, { avoidHazards: !1 });
        r.length > 0 && ke(r[0].x, r[0].y) && (fe = a), r.length > 0 ? (n.moveOrAct(r[0].x - e.x, r[0].y - e.y), ue(a)) : W.add(a.y * s.width + a.x);
      } else {
        for (let r = -4; r <= 4; r++)
          for (let i = -4; i <= 4; i++) W.add((e.y + r) * s.width + e.x + i);
        n.searchArea();
      }
    }
    if (q() < Ne && T(p, "iron_key"), n.state.turn === _) {
      if (A++, n.waitTurn(), A > 400) {
        c = !0;
        break;
      }
    } else
      A = 0;
  }
  re(n.state.status === "dead");
  const R = n.state;
  return l.trace && console.log(R.log.slice(-25).map((k) => k.text).join(`
`)), {
    seed: o,
    heroClass: d,
    subclass: R.hero.subclass !== "none" ? R.hero.subclass : void 0,
    difficulty: y,
    won: R.status === "victory",
    deepest: R.hero.deepestFloor,
    diedOn: R.status === "dead" ? R.currentDepth : null,
    cause: R.status === "dead" ? R.causeOfDeath || "unknown" : null,
    turns: R.turn,
    stuck: c,
    damageDealt: R.hero.damageDealt,
    damageTaken: R.hero.damageTaken,
    healingConsumed: R.runStats?.healingConsumed ?? 0,
    torchOilUsed: R.runStats?.torchOilUsed ?? 0,
    relics: R.hero.runRelics ? [...R.hero.runRelics] : [],
    picked: x,
    used: p,
    floors: we
  };
}
const Le = /* @__PURE__ */ new WeakMap(), it = (o, d, y) => Le.get(o)?.get(`${d},${y}`) ?? 0;
function sn(o, d) {
  const y = o.getFloor(), { x: l, y: w } = o.state.hero, O = [
    ...(y.sconces ?? []).filter((u) => u.lit || it(y, u.x, u.y) < 3).map((u) => ({ x: u.fx, y: u.fy, ...u.lit ? {} : { cold: { x: u.x, y: u.y } } })),
    ...(y.campfires ?? []).map((u) => ({ x: u.x, y: u.y }))
  ].filter((u) => E(y, u.x, u.y)?.explored && H(l, w, u.x, u.y) <= d).sort((u, g) => H(l, w, u.x, u.y) - H(l, w, g.x, g.y));
  for (const u of O.slice(0, 3)) {
    if (l === u.x && w === u.y) return u;
    const g = o.planPathTo(u.x, u.y);
    if (g.length > 0 && g.length <= d) return u;
  }
  return null;
}
function an(o, d) {
  const y = o.state.turn, l = o.state.hero;
  if (l.x === d.x && l.y === d.y) {
    if (!d.cold) return !1;
    const w = o.getFloor();
    Le.set(w, (Le.get(w) ?? /* @__PURE__ */ new Map()).set(`${d.cold.x},${d.cold.y}`, it(w, d.cold.x, d.cold.y) + 1)), o.moveOrAct(d.cold.x - l.x, d.cold.y - l.y);
  } else {
    const w = o.planPathTo(d.x, d.y);
    if (w.length === 0) return !1;
    o.moveOrAct(w[0].x - l.x, w[0].y - l.y);
  }
  return o.state.turn !== y;
}
const rn = 45;
function cn(o, d) {
  const y = o.state.hero;
  if (qe(y) >= rn || (y.sanityWard ?? 0) > 0) return !1;
  const l = y.inventory.find((O) => O.templateId === "wick_cordial");
  if (l) return d(l);
  const w = J(y) < Me ? y.inventory.find((O) => O.templateId === "vigil_candle") : void 0;
  return !!(w && !o.getFloor().flares?.some((O) => O.candle && H(O.x, O.y, y.x, y.y) <= 3) && d(w));
}
const ln = [
  [["potion_healing"], 4],
  [["oil_flask", "oil_flask_large"], 3],
  [["ration", "meat_pie", "honeyed_stew"], 3]
], fn = { balanced: 0, supplies: 2, forge: -1, wares: 0, hoard: 0 }, j = 110;
function dn(o, d, y = "balanced") {
  const l = o.state.hero, w = y === "balanced" || y === "forge" || y === "supplies", O = l.inventory.filter((x) => {
    if (x.category !== "weapon" && x.category !== "armor") return Bt(x) && !Wt(l, x);
    const p = l.equipment[x.category];
    return ge(x, l.strength) <= (p ? ge(p, l.strength) : -1);
  }), u = /* @__PURE__ */ new Set([...nt(l, o.evalCtx), ...O.filter((x) => !x.locked && !x.favorite).map((x) => x.id)]);
  for (const x of u) o.sellItems([x], !1).ok && T(d, "sold");
  const g = () => o.getFloor().shopItems, I = (x, p) => {
    const S = g().findIndex((q) => x(q.item.templateId) && q.price <= l.gold - p);
    if (S < 0) return !1;
    const { id: h, templateId: P } = g()[S].item, B = o.freeSlots() <= 0 ? ot(l, o.evalCtx)?.id : void 0;
    return !o.buyShopItem(S, h) && !(B && o.buyShopItem(S, h, B)) ? !1 : (T(d, `shop:${P}`), !0);
  }, n = (x, p, S = 0) => {
    const h = p ? o.getShopServices().find((P) => P.id === x) : void 0;
    h && h.from !== null && !h.sanity && h.from <= l.gold - S && o.useShopService({ service: x, price: h.from }) && T(d, `service:${x}`);
  };
  n("alms", !0), n("mend", l.hp < l.maxHp * 0.55), n("steady", qe(l) < 60), n("refuel", J(l) < Me * 1.5);
  for (const [x, p] of ln) {
    const S = () => l.inventory.filter((h) => x.includes(h.templateId)).reduce((h, P) => h + P.quantity, 0);
    for (; S() < p + fn[y] && I((h) => x.includes(h), 0); ) ;
  }
  if (y !== "hoard") {
    if (y === "supplies") {
      const x = (p) => l.inventory.some((S) => S.templateId === p);
      for (const p of ["wick_cordial", "vigil_candle", "potion_shielding"]) x(p) || I((S) => S === p, 0);
    }
    for (let x = 0; x < 24; x++) {
      const p = g().findIndex((c) => {
        const A = c.item.category;
        if (A !== "weapon" && A !== "armor" || c.price > l.gold - j) return !1;
        const W = o.evaluateItem(c.item);
        return !c.item.cursed && W.verdict === "upgrade" && W.ratio > 1.2;
      });
      if (p >= 0) {
        const c = g()[p].item;
        if (o.buyShopItem(p, c.id)) {
          o.equipItem(c.id), T(d, "shop:gear");
          return;
        }
      }
      if (I((c) => c === "potion_strength" || c === "scroll_upgrade" || c === "pack_strap", j)) continue;
      const S = o.getShopServices(), h = S.find((c) => c.id === "identify")?.targets.find((c) => c.worn);
      if (h && h.price <= l.gold - j && o.useShopService({ service: "identify", itemId: h.item.id, price: h.price })) continue;
      const P = S.find((c) => c.id === "uncurse")?.targets.find((c) => c.worn);
      if (P && P.price <= l.gold && o.useShopService({ service: "uncurse", itemId: P.item.id, price: P.price })) continue;
      const B = /* @__PURE__ */ new Set(["spirit_bow", "holy_tome"]), q = S.find((c) => c.id === "temper")?.targets.filter((c) => !c.refusal && (c.worn || B.has(c.item.templateId))).sort((c, A) => c.price - A.price)[0], N = S.find((c) => c.id === "enchant")?.targets.find((c) => c.worn && !c.refusal && !(c.item.category === "armor" ? c.item.glyph : c.item.enchant));
      if (N && N.price <= l.gold - j) {
        const c = o.getFloor().merchant.enchants.find((A) => Ut(A) === (N.item.category === "armor"));
        if (c && o.useShopService({ service: "enchant", itemId: N.item.id, enchant: c, price: N.price })) {
          T(d, "service:enchant");
          continue;
        }
      }
      const Z = (c, A, W) => {
        const M = S.find(($) => $.id === c)?.targets.find(($) => $.worn && !$.refusal && !A($.item) && $.price <= l.gold - j), ce = M && W(M.item);
        return !M || !ce || !o.useShopService({ service: c, itemId: M.item.id, enchant: ce, price: M.price }) ? !1 : (T(d, `service:${c}`), !0);
      };
      if (Z("imbue", (c) => !!c.imbued, (c) => {
        const A = Kt(o.getFloor()).filter((W) => Vt(c, W));
        return A.find((W) => jt(l).some((M) => M.theme === W)) ?? A[0];
      })) continue;
      const we = () => Z("edge", (c) => !!c.honed, (c) => Re(Nt.filter((A) => A.slot === c.category && !c.edges?.includes(A.id)).map((A) => A.id)));
      if (Z("attune", (c) => !!c.socketedRune, () => $t(o.getFloor())[0]) || (!w || q && q.price > 260 || !q) && we()) continue;
      if (w && q && q.price <= l.gold - j && o.useShopService({ service: "temper", itemId: q.item.id, price: q.price })) {
        T(d, "service:temper");
        const c = l.edgeOffer;
        c && o.chooseEdge(c.itemId, Re(c.options) ?? c.options[0]);
        continue;
      }
      const ne = l.gold > j * 3 && S.find((c) => c.id === "recast")?.targets.filter((c) => c.worn && !c.refusal && c.price <= l.gold - j * 2).sort((c, A) => c.price - A.price)[0];
      if (ne && o.useShopService({ service: "recast", itemId: ne.item.id, price: ne.price })) {
        T(d, "service:recast");
        continue;
      }
      if (I((c) => c === "potion_shielding" || c === "artifact_chalice" || c === "artifact_hourglass", j * 2)) continue;
      const Q = S.find((c) => c.id === "charge")?.targets.filter((c) => !c.refusal && !zt(l, c.item) && (c.item.charges ?? 0) === 0 && c.price <= l.gold - j).sort((c, A) => A.item.level - c.item.level)[0];
      if (Q && o.useShopService({ service: "charge", itemId: Q.item.id, price: Q.price })) {
        T(d, "service:charge");
        continue;
      }
      const ae = S.find((c) => c.id === "scout");
      if (ae?.from && !o.getFloor().merchant?.scouted?.danger && o.getFloor().depth >= 6 && ae.from <= l.gold - j && o.useShopService({ service: "scout", enchant: "danger", price: ae.from })) {
        T(d, "service:scout");
        continue;
      }
      const re = S.find((c) => c.id === "restock");
      if (re?.from && re.from * 8 <= l.gold && o.getFloor().merchant.restocks < 2 && o.useShopService({ service: "restock", price: re.from })) {
        T(d, "service:restock");
        continue;
      }
      break;
    }
  }
}
const tt = /* @__PURE__ */ new WeakSet();
function un(o, d, y) {
  const l = o.state.hero;
  if (l.subclass === "none" && l.level >= 3) {
    const g = Rt[l.heroClass];
    g?.subclasses.length && o.chooseSubclass(g.subclasses[0].id);
  }
  if ((l.pendingLevelUpChoices?.length ?? 0) > 0) {
    const g = [...l.pendingLevelUpChoices].sort((I, n) => Ae(l, I.talentId) - Ae(l, n.talentId))[0];
    o.chooseLevelUpTalent(g.talentId) && T(d, `talent:${g.talentId.replace(/^[a-z]+_(?=arms|iron|hearty)/, "")}`);
  }
  for (; l.talentPoints > 0; ) {
    const g = Lt(l, qt.map((I) => I.id)).sort((I, n) => Ae(l, I) - Ae(l, n));
    if (!g.length || !o.spendTalentPoint(g[0])) break;
    T(d, `talent:${g[0].replace(/^[a-z]+_(?=arms|iron|hearty)/, "")}`);
  }
  const w = o.getFloor().merchant, O = E(o.getFloor(), l.x, l.y), u = w?.kind === "lampless" && y === "wares" && o.getFloor().rooms[O?.roomId ?? -1]?.kind === "shop" && !o.getVisibleEnemies().some((g) => !g.isAlly && g.hp > 0);
  if (u && !o.isInShop() && !tt.has(w) && o.setTorchStance("low") && tt.add(w), o.isInShop()) {
    const g = o.state.turn;
    if (dn(o, d, y), u && o.setTorchStance("bright"), o.state.turn !== g) return !0;
  }
  return o.isNearQuestNpc() && o.interactQuestNpc("armor") ? (T(d, "quest"), !0) : !1;
}
export {
  yn as botGameSteps,
  un as develop,
  ge as gearScore,
  nn as lowBarrier,
  cn as steadyMind,
  Xt as wayToLockedDoor
};
