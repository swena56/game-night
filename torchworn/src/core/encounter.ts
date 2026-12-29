/**
 * The boss encounter framework. A guardian is data (bossScripts.ts): attacks, the order it uses them in, what makes it
 * weak or strong, and what each stage does to the arena. This module runs any such description, for both engines, through
 * `runEnemyTurn`. Competitive matches don't use it.
 *
 * One attack, start to finish:
 *
 *   choose     the next attack in the stage's rotation that is usable from here (`whyNot` says why the others aren't)
 *   announce   its exact tiles are marked and a number of boss turns is set aside for the heroes to answer
 *   hold       a longer attack counts down; the boss does nothing else while it winds up
 *   break      enough damage in that time (or a stun, or for some attacks a light) and it fails: the boss reels
 *   land       it strikes the marked tiles and nothing else, then what it does to the arena happens
 *   recover    a miss, or a heavy attack, leaves the boss open for a turn or more
 *
 * Rules every encounter gets for free, so no attack has to remember them:
 *
 * - **A mark can always be walked off.** The warning is as long as the attack asks for, or as long as the hero who needs
 *   the most steps needs, slowed or rooted heroes included (up to MAX_WARNING). An attack nobody could leave in time
 *   isn't used.
 * - Two attacks may land together from the second stage on (`pairs`). Their marks are judged as one: a pair that anybody
 *   couldn't walk clear of is dropped for the single attack, and nobody is struck by both.
 * - Marks are the strike. A hero off the marks is never hurt by the attack itself.
 * - Summoning is capped twice: how many stand at once, and how many come in a whole fight.
 * - Losses to the mind stop at MIND_FLOOR, so an attack can't push a hero down a spiral.
 * - Everything is plain data on the boss and the floor, so a save in the middle of a wind-up resumes there.
 */
import { applyStatus, getStatus } from './status';
import { chebyshev, getTile, isPassable } from './fov';
import { createEnemyFromTemplate } from './content';
import { getHeroMoveDelay } from './combat';
import { igniteArea, releaseGas } from './environment';
import { relicUnmovable } from './relics';
import { restoreSanity, sanityOf } from './sanity';
import { darknessMult } from './sanity';
import { stepsToSafety } from './bossMarks';
import { hasTie } from './encounterTies';
import { TileType, type DungeonFloor, type Enemy, type EnemyKind, type StatusKind } from './types';
import {
  anyHeroAt, isOut, knockBack, occupiedByFoe, onTiles, recordEvadedTelegraph, standable, strike, targets, threatenedHeroes,
  type MoveCtx, type Target,
} from './enemyMoves';
import { arenaSconces, arenaTiles, at, bossRoom, placeLit, shapeTiles, type ByStage, type Shape, type Tiles } from './encounterShapes';

/** The longest a wind-up is ever stretched for a hero who is slowed or deep in the marks. */
export const MAX_WARNING = 3;
/** Share of its health a boss must lose during a wind-up for the attack to break, unless the attack says otherwise. */
export const BREAK_SHARE = 0.1;
export const BREAK_REEL = 2;
/** A hero this many tiles off is keeping away, and a guardian stands for that many turns of it before it comes for them. */
export const FAR = 4;
export const FAR_PATIENCE = 3;
/** No boss attack takes a mind below this. */
export const MIND_FLOOR = 15;
/** Sanity for relighting an arena's sconce that a guardian put out. */
export const RELIGHT_COMFORT = 10;

/** How the boss holds itself while it winds up (render/bossPoses.ts) and which cue is heard (audio). */
export type BossPose = 'slam' | 'swell' | 'throw' | 'aim' | 'charge' | 'cast' | 'gaze' | 'snuff' | 'command' | 'vent';

/** What an attack does when it lands. `on: 'hit'` effects apply to each hero caught; the rest happen to the arena. */
export type Effect =
  | { k: 'strike'; mult: ByStage; label?: string }
  /** On heroes the strike hurt. */
  | { k: 'status'; kind: StatusKind; turns: number; power: number; from?: 1 | 2 | 3 }
  /** Thrown back a tile; against something solid, crushed instead. */
  | { k: 'push' }
  /** Dragged to the marked tile in front of the boss. */
  | { k: 'pull' }
  /** Costs a hero who is caught this much sanity, softened by the same gear and talents as the dark, never past MIND_FLOOR. */
  | { k: 'mind'; loss: number }
  | { k: 'ignite'; where: 'all' | 'middle' }
  | { k: 'gas'; r: number; density: number }
  /** Pillars on the marks come down. */
  | { k: 'wreck' }
  /** Sconces whose light falls from a marked tile go out. */
  | { k: 'snuff' }
  /** The boss runs down its marks. A pillar at the end stops it, and stuns it for `stun` turns. */
  | { k: 'charge'; stun: number }
  | { k: 'burst'; color: string; r?: number; at?: 'self' | 'tiles' }
  | { k: 'beam'; color: string; style: 'lightning' | 'fire' | 'shadow' | 'arcane' }
  | { k: 'summon'; what: Summon }
  | { k: 'do'; run: (c: MoveCtx, tiles: Tiles, hit: Target[]) => void };

export interface Summon {
  kind: EnemyKind;
  name: string;
  color?: string;
  accent?: string;
  /** Most alive at once, and most in one fight. */
  alive: number;
  total: number;
  /** Shares of the boss's own numbers. */
  hp: number;
  dmg: number;
  /** It burns away in any light the place gives. */
  lightBane?: boolean;
}

export interface BossAttack {
  id: string;
  name: string;
  icon: string;
  /** How to answer it, in a few words: on the boss bar and the inspect card. */
  counter: string;
  pose: BossPose;
  shape?: Shape;
  /** Marks chosen by hand (a sconce, graves). */
  pick?: (c: MoveCtx) => Tiles | null;
  /** Boss turns between the marks and the blow. */
  warn: ByStage;
  /** Distance to the hero it can be used from. */
  range?: readonly [number, number];
  /** Usable when no hero stands on its marks (it is aimed at the arena). */
  arena?: boolean;
  /** Usable without a clear view of the hero. */
  blind?: boolean;
  when?: (c: MoveCtx) => boolean;
  /** Boss turns before this same attack can come again, on top of the stage's rhythm. */
  rest?: number;
  /** Share of max health that breaks it (BREAK_SHARE by default); 0 can't be broken by damage. */
  breakAt?: number;
  /** Pillars on its path fall. */
  wrecks?: boolean;
  effects?: readonly Effect[];
  /** Boss turns it is left open: after a blow that caught nobody (1 by default), and after any blow. */
  open?: { miss?: number; always?: number };
  missed?: string;
  /** Not a wind-up at all: done at once, and never harmful by itself. Returns false when it can't be done now. */
  now?: (c: MoveCtx) => boolean;
}

/** Something true about the boss or its ground that changes how much it can be hurt. */
export interface Condition {
  id: string;
  icon: string;
  label: string;
  /** What to do about it. */
  text: string;
  /** Damage it takes, as a share. */
  mult: number;
  when: (floor: DungeonFloor, boss: Enemy) => boolean;
}

export interface Pair {
  with: string;
  /** How to answer the two of them. */
  counter: string;
  /** From the third stage only. */
  late?: boolean;
}

export interface Encounter {
  attacks: readonly string[];
  /** Attack ids in order, per stage. */
  rotation: readonly [readonly string[], readonly string[], readonly string[]];
  /** Boss turns between attacks, per stage. */
  cooldown: readonly [number, number, number];
  /**
   * The stage from which it marks an attack and still fights that turn, and leaves itself open for less after a miss.
   * 4 is never (on Normal; on Hard they all press from the start). With its rhythm this is what a guardian's threat is
   * made of, and not health or heavier blows: set against the gear of real runs (scripts/guardianLab.ts) and shop gear
   * (scripts/bossLab.ts) together, since what a well-found hero barely feels can bury one who bought theirs.
   */
  presses: 2 | 3 | 4;
  /** Turns it puts up with a hero keeping away, if not FAR_PATIENCE. */
  patience?: number;
  /** What it does about a hero who keeps away (FAR): an attack id, tried ahead of the rotation after FAR_PATIENCE turns of it. */
  reach: string;
  /** Its ordinary blows and shots, as a share of what they were. */
  basic?: ByStage;
  /** Its marked attacks, on top of their own numbers: warned blows are where a guardian's weight belongs. */
  weight: number;
  conditions: readonly Condition[];
  /**
   * From the second stage: attacks that come together with another, landing on the same turn, so that the safe tile has to
   * be chosen and not only found. By the leading attack's id, the first partner that fits is taken.
   */
  pairs?: Readonly<Record<string, readonly Pair[]>>;
  /** What the arena does when a stage starts. */
  onPhase: (c: MoveCtx, stage: 2 | 3) => void;
  /** Each boss turn, before anything else. */
  everyTurn?: (c: MoveCtx) => void;
}

/** Numbers an encounter keeps on its boss: summons so far, heat, and so on. */
export function tally(boss: Enemy, key: string, add = 0): number {
  const t = (boss.tally ??= {});
  return (t[key] = (t[key] ?? 0) + add);
}

// ------------------------------------------------------------------------------------------------ weak and strong

/** Everything that currently changes how much a boss is hurt (boss bar, inspect card, damage). */
export function activeConditions(floor: DungeonFloor, boss: Enemy, enc: Encounter): Condition[] {
  return enc.conditions.filter((k) => k.when(floor, boss));
}

/** Conditions never add up to more than this either way. */
const CONDITION_LIMITS = [0.6, 1.6] as const;
export function conditionMult(floor: DungeonFloor, boss: Enemy, enc: Encounter): number {
  const m = activeConditions(floor, boss, enc).reduce((n, k) => n * k.mult, 1);
  return Math.max(CONDITION_LIMITS[0], Math.min(CONDITION_LIMITS[1], m));
}

// ------------------------------------------------------------------------------------------------ choosing an attack

/** Boss turns the slowest hero on these marks needs to be off them: 0 when nobody is on them, Infinity when boxed in. */
export function turnsToLeave(c: MoveCtx, tiles: Tiles): number {
  let need = 0;
  for (const { hero } of targets(c)) {
    if (hero.hp <= 0 || isOut(hero) || !onTiles(tiles, hero.x, hero.y)) continue;
    const steps = stepsToSafety(c.floor, hero, tiles);
    if (!Number.isFinite(steps)) return Infinity;
    const held = Math.max(getStatus(hero.statuses, 'rooted')?.duration ?? 0, getStatus(hero.statuses, 'paralysis')?.duration ?? 0);
    // the hero acts once whatever they are doing now is done, then takes the rest of the steps one after the other
    need = Math.max(need, Math.ceil((c.readyIn?.(hero.id) ?? 0.5) + held + (steps - 1) * getHeroMoveDelay(hero) - 1e-6));
  }
  return need;
}

export interface Choice {
  id: string;
  name: string;
  /** null: usable now. Otherwise why it was passed over. */
  why: string | null;
  tiles: Tiles;
  turns: number;
}

/** Can this attack be used from here, and if so where and with how much warning? Changes nothing. */
export function consider(c: MoveCtx, a: BossAttack): Choice {
  const stage = c.enemy.bossPhase ?? 1;
  const out: Choice = { id: a.id, name: a.name, why: null, tiles: [], turns: 0 };
  const no = (why: string): Choice => ({ ...out, why });
  if ((c.enemy.tally?.[`rest_${a.id}`] ?? 0) > 0) return no(`resting (${c.enemy.tally![`rest_${a.id}`]})`);
  if (!a.blind && !c.canSeeHero) return no('no view of the hero');
  if (a.range && (c.dist < a.range[0] || c.dist > a.range[1])) return no(`range ${a.range[0]}-${a.range[1]}, hero at ${c.dist}`);
  if (a.when && !a.when(c)) return no('not now');
  if (a.now) return out;
  const tiles = a.pick ? a.pick(c) : a.shape ? shapeTiles(c, a.shape, a.wrecks) : null;
  if (!tiles?.length) return no('nothing to aim at');
  out.tiles = tiles;
  if (!a.arena && !targets(c).some((t) => !isOut(t.hero) && onTiles(tiles, t.hero.x, t.hero.y))) return { ...out, why: 'would catch nobody' };
  const need = turnsToLeave(c, tiles);
  out.turns = Math.max(at(a.warn, stage), need);
  if (need > MAX_WARNING) return { ...out, why: Number.isFinite(need) ? `takes ${need} turns to leave` : 'no way off the marks' };
  return out;
}

/** Every attack of the current stage with the reason it is or isn't available (developer overlay, tests). */
export function considerAll(c: MoveCtx, enc: Encounter, attacks: Record<string, BossAttack>): Choice[] {
  return enc.rotation[(c.enemy.bossPhase ?? 1) - 1].map((id) => consider(c, attacks[id]));
}

// ------------------------------------------------------------------------------------------------ announcing and landing

/** The attack that can come together with this one now, with both sets of marks and the time it takes to leave them. */
export function partnerFor(c: MoveCtx, enc: Encounter, a: BossAttack, choice: Pick<Choice, 'tiles' | 'turns'>, attacks: Readonly<Record<string, BossAttack>>): { a: BossAttack; tiles: Tiles; all: Tiles; turns: number; counter: string } | null {
  const stage = c.enemy.bossPhase ?? 1;
  if (stage < 2) return null;
  const w = c.floor.width;
  for (const p of enc.pairs?.[a.id] ?? []) {
    const b = attacks[p.with];
    if (!b || b.now || (p.late && stage < 3)) continue;
    const second = consider(c, { ...b, arena: true });
    if (second.why !== null) continue;
    const all = [...new Map([...choice.tiles, ...second.tiles].map((t) => [t.y * w + t.x, t])).values()];
    if (all.length === choice.tiles.length) continue;
    const need = turnsToLeave(c, all);
    if (need > MAX_WARNING) continue;
    return { a: b, tiles: second.tiles, all, turns: Math.max(choice.turns, second.turns, need), counter: p.counter };
  }
  return null;
}

export function announce(c: MoveCtx, a: BossAttack, choice: Pick<Choice, 'tiles' | 'turns'>, also?: ReturnType<typeof partnerFor>): void {
  const e = c.enemy;
  if (a.rest) tally(e, `rest_${a.id}`, a.rest);
  if (also?.a.rest) tally(e, `rest_${also.a.id}`, also.a.rest);
  const tiles = also?.all ?? choice.tiles;
  const turns = also?.turns ?? choice.turns;
  const name = also ? `${a.name} and ${also.a.name}` : a.name;
  const counter = also?.counter ?? a.counter;
  e.windup = {
    moveId: a.id, tiles, fromX: e.x, fromY: e.y, name, icon: a.icon, hpAt: e.hp,
    threatenedHeroIds: threatenedHeroes(c, tiles), turns, total: turns, pose: a.pose, counter,
  };
  if (also) Object.assign(e.windup, { own: choice.tiles, also: { moveId: also.a.id, tiles: also.tiles } });
  c.events.emit({ type: 'boss_telegraph', kind: e.kind, enemyId: e.id, x: e.x, y: e.y, stage: 1, label: name, pose: a.pose, turns });
  c.cb.addLog(`${a.icon} ${e.name} winds up ${name}${turns > 1 ? ` (${turns} turns)` : ''}! ${counter}`, 'boss');
}

/** Health still to be taken off to break the current wind-up, or null when it can't be broken that way. */
export function breakLeft(e: Enemy, a: BossAttack | undefined): number | null {
  const share = a?.breakAt ?? BREAK_SHARE;
  if (!e.windup || e.windup.hpAt === undefined || share <= 0) return null;
  return Math.max(0, Math.ceil(e.maxHp * share - (e.windup.hpAt - e.hp)));
}

/** The boss's part of a turn while an attack is stored: hold, break or land it. */
export function continueWindup(c: MoveCtx, a: BossAttack | undefined, weight = 1, presses = 2, b?: BossAttack): void {
  const e = c.enemy;
  const w = e.windup!;
  if (breakLeft(e, a) === 0) {
    e.windup = undefined;
    e.recoveryTurns = Math.max(e.recoveryTurns ?? 0, BREAK_REEL);
    tally(e, 'broken', 1);
    e.wise = undefined;
    c.events.emit({ type: 'boss_attack', kind: e.kind, enemyId: e.id, x: e.x, y: e.y, move: w.moveId, pose: w.pose, result: 'broken', tiles: [] });
    c.cb.addLog(`💥 You broke ${e.name}'s ${w.name ?? a?.name ?? 'attack'}! It reels for ${BREAK_REEL} turns.`, 'positive');
    return;
  }
  const left = (w.turns ?? 1) - 1;
  if (left > 0) {
    e.windup = { ...w, turns: left };
    c.events.emit({ type: 'boss_telegraph', kind: e.kind, enemyId: e.id, x: e.x, y: e.y, stage: 2, label: w.name ?? a?.name, pose: w.pose, turns: left });
    return;
  }
  e.windup = undefined;
  if (!a) return;
  recordEvadedTelegraph(c, w);
  const hit = targets(c).filter((t) => !isOut(t.hero) && t.hero.hp > 0 && onTiles(w.tiles, t.hero.x, t.hero.y));
  c.events.emit({ type: 'boss_attack', kind: e.kind, enemyId: e.id, x: e.x, y: e.y, move: a.id, pose: a.pose, result: hit.length ? 'hit' : 'missed', tiles: w.tiles });
  const own = w.own ?? w.tiles;
  const first = w.own ? hit.filter((t) => onTiles(own, t.hero.x, t.hero.y)) : hit;
  // whoever the second attack catches is settled before the first one moves anybody
  const second = w.also ? hit.filter((t) => !first.includes(t) && onTiles(w.also!.tiles, t.hero.x, t.hero.y)) : [];
  land(c, a, own, first, weight);
  if (b && w.also && e.hp > 0) land(c, b, w.also.tiles, second.filter((t) => t.hero.hp > 0), weight);
  // a miss leaves it open for less as the fight goes on (all of it, one turn, none): attacks come quicker by then, and a
  // hero who only walked off marks would get more free blows than one who was never attacked. Breaking an attack always pays.
  const slip = Math.min(a.open?.miss ?? 1, (e.bossPhase ?? 1) >= presses ? 3 - (e.bossPhase ?? 1) : 9);
  const open = Math.max(a.open?.always ?? 0, hit.length || a.arena ? 0 : slip);
  if (open) e.recoveryTurns = Math.max(e.recoveryTurns ?? 0, open);
  if (!hit.length && a.missed) c.cb.addLog(a.missed, 'positive');
}

/** Sanity an attack costs, after the hero's own steadiness. Returns what was lost. */
export function shakeMind(hero: Target['hero'], loss: number): number {
  const before = sanityOf(hero);
  hero.sanity = Math.min(before, Math.max(MIND_FLOOR, before - loss * Math.max(0.4, darknessMult(hero))));
  return before - hero.sanity;
}

function land(c: MoveCtx, a: BossAttack, tiles: Tiles, hit: Target[], weight: number): void {
  const { floor, enemy: e, events } = c;
  const stage = e.bossPhase ?? 1;
  const hurt = new Map<Target, number>();
  const label = a.name.toLowerCase();
  const ox = e.x;
  const oy = e.y;
  for (const f of a.effects ?? []) {
    switch (f.k) {
      case 'strike':
        for (const t of hit) hurt.set(t, (hurt.get(t) ?? 0) + strike(c, t, at(f.mult, stage) * weight, f.label ?? label, true));
        break;
      case 'status':
        if (stage >= (f.from ?? 1)) for (const [t, d] of hurt) if (d > 0) applyStatus(t.hero.statuses, f.kind, f.turns, f.power, e.name);
        break;
      case 'push':
        for (const [t, d] of hurt) if (d > 0) knockBack(c, t, ox, oy, Math.min(d, t.hero.maxHp * 0.3)); // slam and crush together stay under 3/4
        break;
      case 'pull': {
        const front = tiles.find((p) => chebyshev(p.x, p.y, e.x, e.y) === 1);
        for (const t of hit) {
          if (!front || relicUnmovable(t.hero) || !standable(floor, front.x, front.y) || occupiedByFoe(floor, front.x, front.y) || anyHeroAt(c, front.x, front.y)) continue;
          events.emit({ type: 'actor_moved', actorId: t.hero.id, fromX: t.hero.x, fromY: t.hero.y, toX: front.x, toY: front.y });
          t.hero.x = front.x;
          t.hero.y = front.y;
        }
        break;
      }
      case 'mind':
        for (const t of hit) {
          const lost = shakeMind(t.hero, f.loss * (hasTie(floor, 'lean_dark') || hasTie(floor, 'lean_balance') ? 0.5 : 1));
          if (lost >= 1) c.cb.addLog(`🌑 It gets into your head (−${Math.round(lost)} sanity).`, 'danger');
        }
        break;
      case 'ignite': {
        const on = f.where === 'all' ? tiles : [tiles[Math.floor(tiles.length / 2)]];
        for (const p of on) if (p && getTile(floor, p.x, p.y)?.type !== TileType.Water) igniteArea(floor, p.x, p.y, 0);
        break;
      }
      case 'gas':
        releaseGas(floor, e.x, e.y, f.r, f.density);
        break;
      case 'wreck': {
        let n = 0;
        for (const p of tiles) if (fell(c, p.x, p.y)) n++;
        if (n) c.cb.addLog(`🪨 ${n === 1 ? 'A pillar comes' : `${n} pillars come`} down. That cover is gone.`, 'danger');
        break;
      }
      case 'snuff': {
        const out = arenaSconces(floor).filter((s) => s.lit && onTiles(tiles, s.fx, s.fy));
        for (const s of out) snuff(c, s);
        if (out.length) c.cb.addLog(`🌑 ${e.name} puts out ${out.length === 1 ? 'a sconce' : `${out.length} sconces`}. Touch the wall there to light it again.`, 'danger');
        break;
      }
      case 'charge': {
        let last: Tiles[number] | undefined;
        for (const p of tiles) {
          last = p;
          if (anyHeroAt(c, p.x, p.y) || occupiedByFoe(floor, p.x, p.y, e.id) || !standable(floor, p.x, p.y)) break;
          e.x = p.x;
          e.y = p.y;
        }
        if (e.x !== ox || e.y !== oy) events.emit({ type: 'actor_moved', actorId: e.id, fromX: ox, fromY: oy, toX: e.x, toY: e.y });
        if (last && getTile(floor, last.x, last.y)?.type === TileType.Pillar && chebyshev(e.x, e.y, last.x, last.y) <= 1) {
          fell(c, last.x, last.y);
          e.recoveryTurns = Math.max(e.recoveryTurns ?? 0, f.stun);
          tally(e, 'crashed', 1);
          c.cb.addLog(`🪨 ${e.name} runs headlong into the pillar! It is stunned for ${f.stun} turns.`, 'positive');
        }
        break;
      }
      case 'burst':
        if (f.at === 'tiles') for (const p of tiles) events.emit({ type: 'explosion', x: p.x, y: p.y, radius: 0, color: f.color });
        else events.emit({ type: 'explosion', x: ox, y: oy, radius: f.r ?? 2, color: f.color });
        break;
      case 'beam': {
        const end = tiles[tiles.length - 1];
        if (end) events.emit({ type: 'projectile', fromX: ox, fromY: oy, toX: end.x, toY: end.y, color: f.color, style: f.style });
        break;
      }
      case 'summon': {
        const free = tiles.filter((p) => !anyHeroAt(c, p.x, p.y));
        const made = summon(c, f.what, free);
        const held = tiles.length - free.length;
        if (made) c.cb.addLog(`${a.icon} ${made === 1 ? `A ${f.what.name} answers` : `${made} answer`} ${e.name}. They fall when it does.`, 'boss');
        if (held) c.cb.addLog('You hold your ground, and nothing can rise where you stand.', 'positive');
        break;
      }
      case 'do':
        f.run(c, tiles, hit);
        break;
    }
  }
}

// ------------------------------------------------------------------------------------------------ the arena

/** Bring down one pillar. False when there is none. */
export function fell(c: MoveCtx, x: number, y: number): boolean {
  const t = getTile(c.floor, x, y);
  if (t?.type !== TileType.Pillar) return false;
  t.type = TileType.Floor;
  c.events.emit({ type: 'explosion', x, y, radius: 1, color: '#a8a29e' });
  return true;
}

/** Bring down up to `n` pillars, the ones nearest the boss first. */
export function fellPillars(c: MoveCtx, n: number): number {
  const all = arenaTiles(c.floor, [TileType.Pillar]).sort((a, b) => chebyshev(a.x, a.y, c.enemy.x, c.enemy.y) - chebyshev(b.x, b.y, c.enemy.x, c.enemy.y) || a.y - b.y || a.x - b.x);
  return all.slice(0, n).filter((p) => fell(c, p.x, p.y)).length;
}

export function snuff(c: MoveCtx, s: { fx: number; fy: number; lit: boolean; snuffed?: boolean }): void {
  s.lit = false;
  s.snuffed = true;
  c.events.emit({ type: 'sconce_snuffed', x: s.fx, y: s.fy });
}

/** Steadying: a hero who relights a sconce a guardian put out. Called by both engines' sconce rule (actions/delve.ts). */
export function relitInBattle(floor: DungeonFloor, s: { snuffed?: boolean }, hero: Target['hero'] | undefined): number {
  if (!s.snuffed) return 0;
  s.snuffed = undefined;
  return hero && !floor.bossDefeated ? restoreSanity(hero, RELIGHT_COMFORT) : 0;
}

/** Call up to one foe per tile, inside both caps. */
export function summon(c: MoveCtx, s: Summon, spots: Tiles): number {
  const { floor, enemy: boss } = c;
  const alive = floor.enemies.filter((e) => e.hp > 0 && e.summonerId === boss.id && !e.wardFor).length;
  const key = `summoned_${s.name}`;
  const room = Math.min(s.alive - alive, s.total - tally(boss, key));
  let made = 0;
  for (const p of spots) {
    if (made >= room) break;
    const cell = getTile(floor, p.x, p.y);
    if (!cell || !isPassable(cell.type, false) || occupiedByFoe(floor, p.x, p.y) || anyHeroAt(c, p.x, p.y)) continue;
    const e = createEnemyFromTemplate(s.kind, c.allocId?.() ?? `call_${Math.floor(c.rng.next() * 1e9)}`, p.x, p.y, 'normal');
    e.name = s.name;
    if (s.color) e.color = s.color;
    if (s.accent) e.accentColor = s.accent;
    e.maxHp = e.hp = Math.max(4, Math.round(boss.maxHp * s.hp));
    e.minDmg = Math.max(1, Math.round(boss.minDmg * s.dmg));
    e.maxDmg = Math.max(2, Math.round(boss.maxDmg * s.dmg));
    e.attackSkill = Math.round(boss.attackSkill * 0.8);
    e.defenseSkill = Math.round(boss.defenseSkill * 0.6);
    e.dr = Math.round(boss.dr * 0.3);
    e.exp = 1;
    e.aiState = 'hunting';
    e.alerted = true;
    e.targetX = c.hero.x;
    e.targetY = c.hero.y;
    e.summonerId = boss.id;
    if (s.lightBane) e.lightBane = true;
    floor.enemies.push(e);
    c.events.emit({ type: 'explosion', x: p.x, y: p.y, radius: 0, color: s.accent ?? boss.accentColor });
    made++;
  }
  tally(boss, key, made);
  return made;
}

/** Share of its health a thing of shadow loses each boss turn in the place's own light. */
export const LIGHT_BURN = 0.4;

/** Once per boss turn: cooldowns, and what light does to things made of shadow. */
export function tickEncounter(c: MoveCtx): void {
  const t = c.enemy.tally;
  if (t) for (const k of Object.keys(t)) if (k.startsWith('rest_') && t[k] > 0) t[k]--;
  for (const e of [...c.floor.enemies]) {
    if (!e.lightBane || e.hp <= 0 || e.isAlly || !placeLit(c.floor, e.x, e.y)) continue;
    c.events.emit({ type: 'explosion', x: e.x, y: e.y, radius: 0, color: '#fde68a' });
    c.cb.damageEnemy(e, Math.max(1, Math.ceil(e.maxHp * LIGHT_BURN)), 'light');
    if (e.hp <= 0) c.cb.addLog(`🕯️ ${e.name} burns away in the light.`, 'positive');
  }
}

/** Open arena tiles, nearest first or farthest first from a point, clear of heroes and foes. */
export function openSpots(c: MoveCtx, keep: (p: Tiles[number]) => boolean): Tiles {
  return arenaTiles(c.floor).filter((p) => !anyHeroAt(c, p.x, p.y) && !occupiedByFoe(c.floor, p.x, p.y) && (getTile(c.floor, p.x, p.y)?.fire ?? 0) <= 0 && keep(p));
}

export { bossRoom };
