/**
 * What must be true of a solo run after every turn, whatever anyone does. A broken one is a defect, never "bad luck":
 * things the game allows on purpose (allies in lava, a pack over its size while slots are owed) are allowed here too.
 */
import { slotsFor, SLOTS } from '../core/equipment';
import type { GameEngine } from '../core/engine';
import { GameEngine as Engine } from '../core/engine';
import { packCapacity, slotsUsed } from '../core/inventoryRules';
import { HUNGER_MAX } from '../core/hunger';
import type { Item } from '../core/types';
import { soloInvariants, stairsReachable } from './qaSweep';

/** More living foes than any floor should ever hold: a summoner with no cap, or a spawn loop. */
export const MAX_LIVING_FOES = 60;

/** How far rewards may push a pack past its size before it counts as unlimited. */
export const PACK_OVERFLOW = 12;

/** The path of the first number in `v` that is NaN or infinite, or null. JSON would save either as null. */
export function badNumber(v: unknown, path = 'state', seen = new Set<object>()): string | null {
  if (typeof v === 'number') return Number.isFinite(v) ? null : `${path} is ${v}`;
  if (!v || typeof v !== 'object' || seen.has(v)) return null;
  seen.add(v);
  for (const [k, x] of Object.entries(v)) {
    const bad = badNumber(x, `${path}.${k}`, seen);
    if (bad) return bad;
  }
  return null;
}

/** Where two saves differ, as a path; null when they are the same. */
export function firstDifference(a: unknown, b: unknown, path = 'state'): string | null {
  if (Object.is(a, b)) return null;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return `${path}: ${short(a)} became ${short(b)}`;
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const d = firstDifference((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], `${path}.${k}`);
    if (d) return d;
  }
  return null;
}
const short = (v: unknown) => (JSON.stringify(v) ?? 'undefined').slice(0, 80);

export class InvariantWatch {
  private depth = 0;
  private turn = -1;
  private time = -1;
  private readonly phases = new Map<string, number>();
  private readonly floorsSeen = new Set<number>();
  private bounties = 0;
  private late: string[] = [];

  /**
   * What only shows as a sequence, so it has to be seen after every command: a strong hero can end a guardian's stage
   * in three steps, between two calls of `check`, which would then look like a skipped stage. `check` reports it.
   */
  follow(eng: GameEngine): void {
    const s = eng.state;
    const bad = (what: string) => this.late.push(`d${s.currentDepth} t${s.turn}: ${what}`);
    const done = s.bountiesDone ?? 0;
    if (done > this.bounties + 1) bad(`${done - this.bounties} bounties paid at once`);
    this.bounties = done;
    for (const e of eng.getFloor().enemies) {
      if (!e.isBoss || e.hp <= 0) continue;
      const phase = e.bossPhase ?? 1;
      const before = this.phases.get(e.id) ?? 1;
      if (phase < before) bad(`${e.kind} went back from stage ${before} to ${phase}`);
      if (phase > before + 1) bad(`${e.kind} skipped from stage ${before} to ${phase}`);
      this.phases.set(e.id, phase);
    }
  }

  /** Cheap checks, for after every command. `full` adds the ones that walk the whole state. */
  check(eng: GameEngine, full = false): string[] {
    const s = eng.state;
    const h = s.hero;
    const floor = eng.getFloor();
    const at = `d${s.currentDepth} t${s.turn}`;
    this.follow(eng);
    const errs = [...this.late.splice(0), ...soloInvariants(eng)];
    const bad = (what: string) => errs.push(`${at}: ${what}`);
    const within = (name: string, v: number | undefined, lo: number, hi: number) => {
      if (v !== undefined && !(v >= lo && v <= hi)) bad(`${name} is ${v}, outside ${lo}-${hi}`);
    };

    if (s.status === 'playing' && !(h.hp > 0)) bad(`the run goes on at ${h.hp} health`);
    if (s.status === 'dead' && h.hp > 0) bad(`the run is lost at ${h.hp} health`);
    if (h.hp > h.maxHp) bad(`health ${h.hp} is over the maximum of ${h.maxHp}`);
    within('sanity', h.sanity, 0, 100);
    within('hunger', h.hunger, 0, HUNGER_MAX);
    within('torch oil', h.torchFuel, 0, 5000);
    within('shield', h.shield, 0, 10000);
    within('weapon charges', h.weaponCharges, 0, 50);
    within('talent points', h.talentPoints, 0, 200);
    if (s.turn < this.turn) bad(`the turn went back from ${this.turn}`);
    if (s.time < this.time) bad(`the clock went back from ${this.time}`);
    this.turn = s.turn;
    this.time = s.time;

    // the pack: never over its size, no item in two places
    const used = slotsUsed(h.inventory);
    // rewards, distilling and unequipping go in past the limit by design (addToPack `force`); a pack that keeps growing does not
    if (used > packCapacity(h) + (h.packDebt?.slots ?? 0) + PACK_OVERFLOW) bad(`${used} slots used of ${packCapacity(h)}`);
    const places = new Map<string, string>();
    const place = (it: Item | null | undefined, where: string) => {
      if (!it) return;
      const other = places.get(it.id);
      if (other) bad(`${it.templateId} (${it.id}) is in ${other} and ${where}`);
      places.set(it.id, where);
    };
    for (const slot of SLOTS) {
      const it = h.equipment[slot];
      if (it && !slotsFor(it).includes(slot) && !(slot === 'weapon' && it.templateId === 'mages_staff')) bad(`${it.templateId} is worn as ${slot}`);
      place(it, `the ${slot} slot`);
    }
    for (const it of h.inventory) place(it, 'the pack');
    for (const g of floor.groundItems) place(g.item, 'the ground');
    for (const w of floor.shopItems) {
      place(w.item, 'the shop');
      if (!(w.price >= 0)) bad(`${w.item.templateId} is priced ${w.price}`);
    }

    // progress and rewards
    const relics = h.runRelics ?? [];
    if (new Set(relics).size !== relics.length) bad(`a relic is held twice: ${relics.join(', ')}`);

    // foes and guardians
    let living = 0;
    for (const e of floor.enemies) {
      if (e.hp <= 0) continue;
      if (!e.isAlly) living++;
      if (e.hp > e.maxHp) bad(`${e.kind} has ${e.hp} health of ${e.maxHp}`);
    }
    if (living > MAX_LIVING_FOES) bad(`${living} living foes`);
    if (new Set(floor.enemies.map((e) => e.id)).size !== floor.enemies.length) bad('two creatures share an id');
    for (const q of s.scheduler) if (!Number.isFinite(q.nextTime)) bad(`${q.actorId} is due at ${q.nextTime}`);

    const arrived = s.currentDepth !== this.depth;
    this.depth = s.currentDepth;
    if (arrived && !this.floorsSeen.has(s.currentDepth)) {
      this.floorsSeen.add(s.currentDepth);
      if (!stairsReachable(floor)) bad('the way down cannot be reached');
    }
    if (arrived || full) {
      const nan = badNumber(s);
      if (nan) bad(nan);
      errs.push(...this.roundTrip(eng).map((e) => `${at}: ${e}`));
    }
    return errs;
  }

  /** Saving and loading changes nothing, and saving again gives the same file. */
  roundTrip(eng: GameEngine): string[] {
    try {
      const saved = JSON.parse(JSON.stringify(eng.exportState()));
      const again = JSON.parse(JSON.stringify(Engine.fromState(JSON.parse(JSON.stringify(saved))).exportState()));
      const d = firstDifference(saved, again);
      return d ? [`a save changed when loaded: ${d}`] : [];
    } catch (e) {
      return [`a save would not load: ${(e as Error).message}`];
    }
  }
}
