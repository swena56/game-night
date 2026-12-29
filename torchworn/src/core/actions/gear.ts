/**
 * The triggered half of gear: things that happen on a hit, a kill, a soaked blow, a step into the dark. Both engines
 * call `fireGear` at the moment itself and `tickGear` once per hero per world turn; competitive matches call neither.
 *
 * What keeps it in hand:
 *   - an effect never sets off another: while one is being played out, `fireGear` does nothing (so a burst that kills
 *     can't start the next burst)
 *   - TRIGGERS_PER_TURN for each hero, whatever is worn
 *   - worn gear answers in a fixed order: weapon, armor, ring, and each property's effects in the order written
 *   - a charge is one charge, whoever set it: the first property to spend it uses it up
 *   - rests, floor limits and every-nth counts are kept on the hero by property, not on the item, so taking a ring off
 *     and putting it back resets nothing
 *   - oil and sanity from gear share one allowance per floor
 *   - chances use the run's seeded generator, and only when a property that needs one is worn
 */
import { type AffixDef, type GearEffect, type GearEvent, type TriggerMod } from '../affixData';
import type { AttackOutcome } from '../combat';
import type { EventBus } from '../events';
import { freezeWater } from '../elements';
import { chebyshev, getTile } from '../fov';
import { condHolds, gearStat, lightAt, wornAffixes, type GearMoment } from '../gearMods';
import { addFuel, isGuttering, torchFuel } from '../light';
import type { SeededRNG } from '../rng';
import { restoreSanity, sanityOf, sanityTier } from '../sanity';
import { applyStatus, getStatus, STATUS_META } from '../status';
import { TileType, type DungeonFloor, type Enemy, type Hero, type StatusKind } from '../types';
import { placeFlare } from './delve';

export const TRIGGERS_PER_TURN = 4;
/** The most oil and sanity triggers can give one hero on one floor. */
export const GEAR_ALLOWANCE = { oil: 100, sanity: 30 } as const;

/** Kept on the hero and saved with it. */
export interface GearState {
  /** The floor the per-floor counts belong to. */
  depth: number;
  /** Turns left before a property can happen again. */
  rest: Record<string, number>;
  /** Times it has happened on this floor. */
  used: Record<string, number>;
  /** Progress towards every-nth properties. */
  count: Record<string, number>;
  /** Turns a charge has left. */
  charged?: number;
  /** Turns the hero's gear stays roused. */
  fervor?: number;
  /** Triggers so far this turn. */
  fired: number;
  oil: number;
  sanity: number;
  /** Last turn's light, mind and torch, to see them change. */
  lit?: 'lit' | 'dark' | 'between';
  mind?: number;
  out?: boolean;
}

export interface GearCtx {
  floor: DungeonFloor;
  rng: SeededRNG;
  events: EventBus;
  log: (text: string, tone: 'info' | 'positive' | 'danger' | 'combat') => void;
  hurtFoe: (e: Enemy, amount: number, source: string) => void;
}

export interface GearHappening extends Omit<GearMoment, 'floor' | 'foe'> {
  foe?: Enemy;
  /** The blow's damage, for shares of it. */
  damage?: number;
  soaked?: number;
}

export function gearState(hero: Hero, depth: number): GearState {
  const g = (hero.gear ??= { depth, rest: {}, used: {}, count: {}, fired: 0, oil: 0, sanity: 0 });
  if (g.depth !== depth) {
    g.depth = depth;
    g.used = {};
    g.oil = 0;
    g.sanity = 0;
  }
  return g;
}

let playing = false;

/** Something happened that gear may answer. Returns the ids of the properties that did. */
export function fireGear(ctx: GearCtx, hero: Hero, on: GearEvent, h: GearHappening = {}): string[] {
  if (playing || hero.hp <= 0) return [];
  const worn = wornAffixes(hero).filter((d) => d.triggers?.some((t) => t.on === on));
  if (!worn.length) return [];
  const g = gearState(hero, ctx.floor.depth);
  const did: string[] = [];
  playing = true;
  try {
    for (const d of worn) {
      for (const [i, t] of d.triggers!.entries()) {
        // each effect of a property keeps its own rest and count
        const id = i ? `${d.id}#${i}` : d.id;
        if (t.on !== on || g.fired >= TRIGGERS_PER_TURN) continue;
        if (!ready(ctx, hero, id, t, g, h)) continue;
        if (t.oil) addFuel(hero, -t.oil);
        if (t.spends) g.charged = undefined;
        if (t.rest) g.rest[id] = t.rest;
        if (t.perFloor) g.used[id] = (g.used[id] ?? 0) + 1;
        g.fired++;
        const told = t.do.map((e) => play(ctx, hero, d, e, g, h)).filter(Boolean);
        // charging up is shown by the weapon being ready, not announced
        if (!told.length) continue;
        did.push(d.id);
        const at = h.foe ?? hero;
        ctx.events.emit({ type: 'gear_trigger', heroId: hero.id, affix: d.id, theme: d.theme, x: at.x, y: at.y });
        // the first time on each floor it says so; after that the effect speaks for itself
        const key = `told:${d.id}`;
        if (!g.used[key]) {
          g.used[key] = 1;
          ctx.log(`${d.icon} ${d.name}: ${told.join(', ')}.`, 'positive');
        }
      }
    }
  } finally {
    playing = false;
  }
  return did;
}

function ready(ctx: GearCtx, hero: Hero, id: string, t: TriggerMod, g: GearState, h: GearHappening): boolean {
  // the rest a charge set must not keep that charge from being spent
  if (!t.spends && (g.rest[id] ?? 0) > 0) return false;
  if (t.perFloor && (g.used[id] ?? 0) >= t.perFloor) return false;
  if (!condHolds(t.when, hero, { ...h, floor: ctx.floor })) return false;
  if (t.oil && torchFuel(hero) < t.oil) return false;
  if (t.every) {
    const n = (g.count[id] ?? 0) + 1;
    g.count[id] = n % t.every;
    if (n < t.every) return false;
  }
  return t.chance === undefined || ctx.rng.chance(t.chance);
}

/** Do one effect. Returns what to tell the player, or '' when nothing came of it. */
function play(ctx: GearCtx, hero: Hero, d: AffixDef, e: GearEffect, g: GearState, h: GearHappening): string {
  const { floor } = ctx;
  switch (e.kind) {
    case 'shield': {
      // never above its own cap, and never taking away a thicker shield from somewhere else
      const to = Math.max(hero.shield, Math.min(e.cap, hero.shield + e.n));
      const got = to - hero.shield;
      hero.shield = to;
      return got > 0 ? `+${got} shielding` : '';
    }
    case 'heal': {
      const got = Math.min(Math.round(e.n * gearStat(hero, 'mend')), hero.maxHp - hero.hp);
      if (got <= 0) return '';
      hero.hp += got;
      ctx.events.emit({ type: 'heal', targetId: hero.id, amount: got, x: hero.x, y: hero.y });
      return `+${got} health`;
    }
    case 'oil': {
      const got = Math.round(addFuel(hero, Math.min(e.n, GEAR_ALLOWANCE.oil - g.oil)));
      g.oil += Math.max(0, got);
      return got > 0 ? `+${got} oil` : '';
    }
    case 'sanity': {
      const got = Math.round(restoreSanity(hero, Math.min(e.n, GEAR_ALLOWANCE.sanity - g.sanity)));
      g.sanity += Math.max(0, got);
      return got > 0 ? `+${got} sanity` : '';
    }
    case 'charge':
      g.charged = e.turns;
      return '';
    case 'fervor':
      g.fervor = e.turns;
      return '';
    case 'deepen': {
      const s = h.foe && h.foe.hp > 0 ? getStatus(h.foe.statuses, e.status) : undefined;
      if (!s || s.power >= e.cap) return '';
      s.power = Math.min(e.cap, s.power + e.by);
      return `${h.foe!.name}'s ${e.status} deepens`;
    }
    case 'glow':
      if (!h.foe) return '';
      placeFlare(floor, h.foe.x, h.foe.y, e.turns, ctx.events);
      return `a light burns for ${e.turns} turns`;
    case 'freeze':
      return h.foe && freezeWater(floor, h.foe.x, h.foe.y, e.radius, [], ctx.events) ? 'the water freezes' : '';
    case 'self_status':
      applyStatus(hero.statuses, e.status, e.turns, e.power, d.name);
      ctx.events.emit({ type: 'status_applied', targetId: hero.id, kind: e.status, x: hero.x, y: hero.y });
      return e.status === 'invisibility' ? `hidden for ${e.turns} turns` : `${e.status} for ${e.turns} turns`;
    case 'foe_status':
      if (!h.foe || h.foe.hp <= 0) return '';
      // guardians shrug off being held (combatTactics.ts), whoever tries
      if (h.foe.isBoss && (e.status === 'rooted' || e.status === 'paralysis')) return '';
      afflict(ctx, h.foe, e.status, e.turns, e.power, d);
      return `${h.foe.name}: ${STATUS_META[e.status].label.toLowerCase()}`;
    case 'burst':
    case 'arc': {
      const at = h.foe;
      if (!at || (e.share > 0 && !h.damage)) return '';
      const reach = e.kind === 'arc' ? 2 : 1;
      const inWater = (o: Enemy) => getTile(floor, o.x, o.y)?.type === TileType.Water;
      // a flooded room carries lightning further
      const flooded = e.kind === 'arc' && inWater(at);
      const near = floor.enemies.filter((o) => o.id !== at.id && o.hp > 0 && !o.isAlly && chebyshev(o.x, o.y, at.x, at.y) <= (flooded && inWater(o) ? reach * 2 : reach));
      for (const o of near) {
        const wet = e.kind === 'arc' && inWater(o);
        if (e.kind === 'burst' && e.status) afflict(ctx, o, e.status, e.turns ?? 3, e.power ?? 1, d);
        if (e.kind === 'arc') ctx.events.emit({ type: 'lightning_arc', points: [{ x: at.x, y: at.y }, { x: o.x, y: o.y }], color: '#67d3e8' });
        if (e.share > 0) ctx.hurtFoe(o, Math.max(1, Math.round(h.damage! * e.share * (wet ? 1.5 : 1))), d.name);
      }
      return near.length ? (e.share > 0 ? `${near.length} more struck` : `it spreads to ${near.length} more`) : '';
    }
    case 'answer': {
      const at = h.foe;
      const n = Math.min(e.max, h.soaked ?? 0);
      if (!at || at.hp <= 0 || n <= 0 || chebyshev(at.x, at.y, hero.x, hero.y) > 1) return '';
      ctx.hurtFoe(at, n, d.name);
      return `${n} back at ${at.name}`;
    }
  }
}

/** Put an affliction on a foe. Chills count as frost, so fire on them still cracks (elements.ts thermalShock). */
function afflict(ctx: GearCtx, foe: Enemy, status: StatusKind, turns: number, power: number, d: AffixDef): void {
  applyStatus(foe.statuses, status, turns, power, status === 'slow' ? 'frost' : d.name);
  ctx.events.emit({ type: 'status_applied', targetId: foe.id, kind: status, x: foe.x, y: foe.y });
}

/** One of the hero's own blows landed (its damage already dealt). */
export function gearOnBlow(ctx: GearCtx, hero: Hero, foe: Enemy, o: AttackOutcome): void {
  if (!o.hit || o.graze) return;
  const h: GearHappening = { foe, damage: o.damage, surprise: o.surprise };
  fireGear(ctx, hero, 'hit', h);
  if (o.crit) fireGear(ctx, hero, 'crit', h);
  if (o.afflicted && foe.hp > 0) fireGear(ctx, hero, 'afflict', h);
}

/** A foe's blow at the hero has been played out. */
export function gearOnStruck(ctx: GearCtx, hero: Hero, foe: Enemy, o: AttackOutcome): void {
  const h: GearHappening = { foe, damage: o.damage, fromAfar: chebyshev(foe.x, foe.y, hero.x, hero.y) > 1 };
  if (!o.hit) return void fireGear(ctx, hero, 'dodge', h);
  if (o.blockedByShield > 0) fireGear(ctx, hero, 'soaked', { ...h, soaked: o.blockedByShield });
  if (foe.hp > 0 && !o.graze) fireGear(ctx, hero, 'struck', h);
}

/** Once per hero per world turn: rests run down, and gear hears about light, mind and torch changing. */
export function tickGear(ctx: GearCtx, hero: Hero): void {
  const worn = wornAffixes(hero);
  if (!hero.gear && !worn.some((d) => d.triggers)) return;
  const g = gearState(hero, ctx.floor.depth);
  g.fired = 0;
  for (const id of Object.keys(g.rest)) if (--g.rest[id] <= 0) delete g.rest[id];
  if (g.charged) g.charged = g.charged > 1 ? g.charged - 1 : undefined;
  if (g.fervor) g.fervor = g.fervor > 1 ? g.fervor - 1 : undefined;

  const watches = (on: GearEvent) => worn.some((d) => d.triggers?.some((t) => t.on === on));
  const mind = sanityTier(sanityOf(hero));
  const out = isGuttering(hero);
  // light takes working out, so only for those who care
  const lit = watches('enter_dark') ? lightAt(ctx.floor, hero) : undefined;
  const was = { mind: g.mind, out: g.out, lit: g.lit };
  g.mind = mind;
  g.out = out;
  // between counts as neither, so a slow walk out of the light still ends as one step into the dark
  g.lit = lit === 'between' ? was.lit : lit;
  if (was.mind !== undefined && mind !== was.mind) fireGear(ctx, hero, mind > was.mind ? 'mind_worse' : 'mind_better');
  if (was.out === false && out) fireGear(ctx, hero, 'torch_out');
  if (was.lit === 'lit' && lit === 'dark') fireGear(ctx, hero, 'enter_dark');
}

/**
 * Gear softens the dungeon itself: fire, gas, poison, shock, traps. Blows from foes are not hazards, nor are their
 * named moves, which come as "Foe (move)".
 */
const HAZARD = /fire|burn|flame|lava|poison|venom|toxic|gas|caustic|acid|ooze|shock|lightning|charged water|spark|trap|frost|explo|scald|steam/i;
export function hazardDamage(hero: Hero, amount: number, source: string, byFoe: boolean): number {
  if (byFoe || amount <= 0 || source.includes('(') || !HAZARD.test(source)) return amount;
  const m = gearStat(hero, 'hazard');
  return m === 1 ? amount : Math.max(1, Math.round(amount * m));
}

