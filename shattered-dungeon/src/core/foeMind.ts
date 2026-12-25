/**
 * What kind of creature a foe is, and the choice it makes when it could simply walk up and swing.
 *
 * Senses, searching and going home are in awareness.ts; ecology in ecosystem.ts; stalking and refuge in foeTactics.ts;
 * marked blows in enemyMoves.ts. All of those are things a foe does when something happens to it. This is the one place
 * where it weighs options against each other:
 *
 *   rage     berserkers: hurt to half, they spend a turn roaring. They hit more often after it, and are easier to hurt.
 *   quail    foes with something to lose, whose company has all fallen: they break off once, then come back.
 *   screen   defenders: stand between you and whoever is shooting or mending behind them.
 *   trail    menders: keep three or four steps off while somebody else is there to do the fighting.
 *   hold     packs: won't follow you into a passage one at a time. They wait where there is room.
 *   press    everything else: come and get you.
 *
 * Each option has a score, the best one wins, and ties go to the order above. `decide` changes nothing and draws nothing,
 * so the intent label, the developer panel and the turn itself can't disagree. Every option but `press` runs out: none
 * can stall a fight, and hurting a foe that is waiting always ends the waiting.
 *
 * The first floors teach one thing at a time, so holding starts on floor 4 and screening on floor 6. Guardians, allies,
 * The Hollow and competitive matches don't use any of this.
 */
import { chebyshev, getTile, hasLineOfSight, isPassable } from './fov';
import { hasStatus } from './status';
import { DIRS_8, TileType, type DungeonFloor, type Enemy, type EnemyKind, type Hero } from './types';

export type Temper = 'defender' | 'ambusher' | 'pack' | 'coward' | 'berserker' | 'shooter' | 'support' | 'caster' | 'shade' | 'opportunist' | 'mindless';

export const TEMPERS: Partial<Record<EnemyKind, Temper>> = {
  rat: 'pack', albino_rat: 'berserker', gnoll: 'pack', crab: 'defender', swarm: 'mindless', slime: 'mindless', fetid_rat: 'coward', bog_chanter: 'caster',
  skeleton: 'mindless', thief: 'opportunist', prison_guard: 'defender', spark_automaton: 'mindless', gaol_bulwark: 'defender', bell_ringer: 'support', chain_binder: 'shooter',
  bat: 'opportunist', brute: 'berserker', shaman: 'support', spinner: 'ambusher', silt_lurker: 'ambusher', shard_caller: 'caster',
  dwarf_ghoul: 'pack', dwarf_warlock: 'caster', monk_enemy: 'defender', golem: 'mindless', gilded_chaplain: 'support',
  succubus: 'opportunist', evil_eye: 'shooter', scorpio: 'shooter', burning_fist: 'berserker', cinder_herald: 'caster', shade_duelist: 'shade', brimstone_warden: 'defender',
  cultist_acolyte: 'support', clockwork_repairer: 'support', scavenger: 'coward', necromancer: 'caster', mimic: 'ambusher',
};
export const temperOf = (kind: EnemyKind): Temper => TEMPERS[kind] ?? 'mindless';

/** What a player is told about each, on the inspect card. */
export const TEMPER_INFO: Record<Temper, { label: string; icon: string; reads: string; beat: string }> = {
  defender: { label: 'Defender', icon: '🛡️', reads: 'Stands between you and whoever it is guarding.', beat: 'Go round it, or kick it out of the way.' },
  ambusher: { label: 'Ambusher', icon: '🕸️', reads: 'Lets you come to it.', beat: 'Look before you step, and strike first.' },
  pack: { label: 'Pack hunter', icon: '🐾', reads: 'Wants you in the open, and will not follow you into a passage while it is unhurt.', beat: 'Hurt one from where you stand and they lose patience. Alone, they lose heart.' },
  coward: { label: 'Scavenger', icon: '🦴', reads: 'Bold in company, and first to run.', beat: 'Cut down its company.' },
  berserker: { label: 'Berserker', icon: '💢', reads: 'At half health it roars, then hits more often.', beat: 'The roar costs it a turn and leaves it open: that is when to finish it.' },
  shooter: { label: 'Shooter', icon: '🏹', reads: 'Keeps its distance, but only for two steps.', beat: 'Break its line, or run it down.' },
  support: { label: 'Helper', icon: '✨', reads: 'Makes the others worse to fight.', beat: 'Kill it first. Without company it breaks off.' },
  caster: { label: 'Caster', icon: '🔮', reads: 'Marks the ground before it strikes.', beat: 'Step off the marks and close in.' },
  shade: { label: 'Creature of the dark', icon: '🌑', reads: 'Bold when your light is low.', beat: 'Keep your torch bright, or fight by a lit sconce.' },
  opportunist: { label: 'Opportunist', icon: '🗡️', reads: 'Takes what it can and slips away. Loses heart alone.', beat: 'Corner it.' },
  mindless: { label: 'Mindless', icon: '⚙️', reads: 'Comes straight on, through anything.', beat: 'Make it walk through something bad.' },
};

/** Things a hero wants to reach and a defender wants to keep them from. */
const SOFT: ReadonlySet<Temper> = new Set<Temper>(['support', 'caster', 'shooter']);
const FAINT: ReadonlySet<Temper> = new Set<Temper>(['pack', 'coward', 'opportunist', 'support']);

/** Helpers with no shot of their own, who used to walk to the front with everybody else. */
const MENDERS: ReadonlySet<EnemyKind> = new Set<EnemyKind>(['gilded_chaplain', 'cultist_acolyte', 'clockwork_repairer']);

export const HOLD_FROM = 4;
export const SCREEN_FROM = 6;
export const HOLD_TURNS = 5;
export const SCREEN_TURNS = 5;
export const COMPANY = 6;
export const RAGE_TURNS = 5;
export const QUAIL_TURNS = 3;

export type Act = 'rage' | 'quail' | 'screen' | 'trail' | 'hold' | 'press';
const ORDER: readonly Act[] = ['rage', 'quail', 'screen', 'trail', 'hold', 'press'];

export interface Decision {
  act: Act;
  why: string;
  /** Where it would go for it, when that is anywhere. */
  to?: { x: number; y: number };
  scores: Partial<Record<Act, number>>;
}

/** What a foe carries from turn to turn. Saved with it. */
export interface FoeMind {
  /** The most awake company it has had at once in this fight. */
  company?: number;
  raged?: boolean;
  quailed?: boolean;
  held?: number;
  screened?: number;
  /** What it did last, so a change is said once. */
  last?: Act;
}

const usable = (floor: DungeonFloor, x: number, y: number) => {
  const c = getTile(floor, x, y);
  return !!c && isPassable(c.type, false) && c.type !== TileType.Lava && c.type !== TileType.Chasm && c.type !== TileType.TrapRevealed && c.fire <= 0;
};
const foeAt = (floor: DungeonFloor, x: number, y: number) => floor.enemies.find((e) => e.hp > 0 && e.x === x && e.y === y);
/** Ways onto a tile: two in a passage, eight in the open. */
export const waysOnto = (floor: DungeonFloor, x: number, y: number) => DIRS_8.reduce((n, d) => n + (usable(floor, x + d.dx, y + d.dy) ? 1 : 0), 0);

export const companyOf = (e: Enemy, floor: DungeonFloor): Enemy[] =>
  floor.enemies.filter((o) => o.id !== e.id && o.hp > 0 && !o.isAlly && o.aiState !== 'sleeping' && chebyshev(o.x, o.y, e.x, e.y) <= COMPANY);

/** The tile in front of whoever this defender is guarding, or null. One guard to a charge: the nearest. */
function postFor(e: Enemy, floor: DungeonFloor, hero: Hero): { x: number; y: number; name: string } | null {
  const mine = chebyshev(e.x, e.y, hero.x, hero.y);
  for (const o of companyOf(e, floor)) {
    if (!SOFT.has(temperOf(o.kind)) || o.isBoss) continue;
    const gap = chebyshev(o.x, o.y, hero.x, hero.y);
    if (gap < 3 || gap > 7 || mine > gap + 1) continue;
    const x = o.x + Math.sign(hero.x - o.x), y = o.y + Math.sign(hero.y - o.y);
    const there = foeAt(floor, x, y);
    if (!usable(floor, x, y) || (there && there.id !== e.id)) continue;
    const d = chebyshev(e.x, e.y, x, y);
    if (d > 4) continue;
    const rival = floor.enemies.some((r) => r.id !== e.id && r.hp > 0 && !r.isAlly && r.aiState === 'hunting' && temperOf(r.kind) === 'defender' && (chebyshev(r.x, r.y, x, y) < d || (chebyshev(r.x, r.y, x, y) === d && r.id < e.id)));
    if (!rival) return { x, y, name: o.name };
  }
  return null;
}

/** Weigh it up. Only for a foe that is hunting a hero it can see. */
export function decide(e: Enemy, floor: DungeonFloor, hero: Hero, dist: number): Decision {
  const t = temperOf(e.kind);
  const m = e.mind ?? {};
  const scores: Decision['scores'] = { press: 40 };
  const why: Partial<Record<Act, string>> = { press: 'nothing better to do' };
  let post: Decision['to'];
  const hurt = e.hp / Math.max(1, e.maxHp);
  const free = !hasStatus(e.statuses, 'rooted') && !e.windup;
  const company = companyOf(e, floor);

  if (t === 'berserker' && !m.raged && hurt <= 0.5 && dist <= 5) {
    scores.rage = 90;
    why.rage = 'hurt to half';
  }
  if (FAINT.has(t) && !m.quailed && !e.isElite && (e.fleeTurns ?? 0) === 0 && (m.company ?? 0) >= 2 && company.length === 0 && hurt <= 0.6) {
    scores.quail = 80;
    why.quail = 'the others are gone';
  }
  if (free && dist > 1 && t === 'defender' && floor.depth >= SCREEN_FROM && (m.screened ?? 0) < SCREEN_TURNS && !(e.kind === 'prison_guard' && dist <= 4 && e.oozeCooldown <= 0)) {
    const p = postFor(e, floor, hero);
    if (p) {
      scores.screen = 60 - (m.screened ?? 0) * 3;
      why.screen = `covering ${p.name}`;
      post = { x: p.x, y: p.y };
    }
  }
  if (MENDERS.has(e.kind) && dist >= 3 && dist <= 4 && company.some((o) => !SOFT.has(temperOf(o.kind)) && o.aiState === 'hunting')) {
    scores.trail = 55;
    why.trail = 'others are fighting for it';
  }
  if (free && t === 'pack' && floor.depth >= HOLD_FROM && e.hp >= e.maxHp && dist >= 2 && dist <= 6 && (m.held ?? 0) < HOLD_TURNS) {
    const others = company.filter((o) => temperOf(o.kind) === 'pack' && o.aiState === 'hunting');
    const engaged = floor.enemies.some((o) => o.id !== e.id && o.hp > 0 && !o.isAlly && chebyshev(o.x, o.y, hero.x, hero.y) === 1);
    if (others.length && !engaged && waysOnto(floor, hero.x, hero.y) <= 3 && waysOnto(floor, e.x, e.y) >= 5) {
      scores.hold = 58 - (m.held ?? 0) * 3;
      why.hold = 'you are in a passage';
    }
  }
  let act: Act = 'press';
  for (const a of ORDER) if ((scores[a] ?? -1) > (scores[act] ?? -1) || ((scores[a] ?? -1) === (scores[act] ?? -1) && ORDER.indexOf(a) < ORDER.indexOf(act))) act = a;
  return { act, why: why[act]!, scores, ...(act === 'screen' && post ? { to: post } : {}) };
}

/** Where a waiting packmate shifts to: still in the open, two or three off, and not shoulder to shoulder. Null to stay put. */
export function holdStep(e: Enemy, floor: DungeonFloor, hero: Hero): { x: number; y: number } | null {
  const score = (x: number, y: number) => {
    const d = chebyshev(x, y, hero.x, hero.y);
    const crowd = floor.enemies.filter((o) => o.id !== e.id && o.hp > 0 && chebyshev(o.x, o.y, x, y) <= 1).length;
    return (d < 2 ? 9 : d > 3 ? d - 3 : 0) + crowd * 0.6 + (waysOnto(floor, x, y) < 5 ? 3 : 0);
  };
  let best: { x: number; y: number } | null = null;
  let s = score(e.x, e.y) - 0.5; // worth moving for, or it would shuffle about for ever
  for (const d of DIRS_8) {
    const x = e.x + d.dx, y = e.y + d.dy;
    if (!usable(floor, x, y) || foeAt(floor, x, y) || (x === hero.x && y === hero.y)) continue;
    const n = score(x, y);
    if (n < s) {
      s = n;
      best = { x, y };
    }
  }
  return best;
}

/** One step to somewhere the hero can't see, or failing that further off. Null when there is nowhere better. */
export function coverStep(e: Enemy, floor: DungeonFloor, hero: Hero): { x: number; y: number } | null {
  let best: { x: number; y: number } | null = null;
  let s = chebyshev(e.x, e.y, hero.x, hero.y);
  for (const d of DIRS_8) {
    const x = e.x + d.dx, y = e.y + d.dy;
    if (!usable(floor, x, y) || foeAt(floor, x, y)) continue;
    const n = chebyshev(x, y, hero.x, hero.y) + (hasLineOfSight(floor, x, y, hero.x, hero.y, 12) ? 0 : 20);
    if (n > s) {
      s = n;
      best = { x, y };
    }
  }
  return best;
}

/** Keep count of its company while it fights; forget it once the fight is over. */
export function tickMind(e: Enemy, floor: DungeonFloor): void {
  if (e.aiState !== 'hunting' && e.aiState !== 'fleeing') {
    if (e.mind && e.aiState === 'sleeping') e.mind = undefined;
    return;
  }
  const n = companyOf(e, floor).length;
  if (n > (e.mind?.company ?? 0)) e.mind = { ...e.mind, company: n };
}

/** The last choice each foe made, for the developer panel only: never read by the rules, never saved. */
const lastChoice = new WeakMap<Enemy, Decision>();
export const noteChoice = (e: Enemy, d: Decision): void => void lastChoice.set(e, d);
export const choiceOf = (e: Enemy): Decision | undefined => lastChoice.get(e);
