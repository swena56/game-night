/**
 * The Hollow: what comes to a mind left too long in the dark.
 *
 * Each hero has a notice meter (0..100) that rises in darkness, faster the lower their sanity, and falls in any real
 * light. It climbs through four stages, each said out loud before the next can start:
 *
 *   1 noticed     a warning
 *   2 watched     a shape at the edge of sight; harmless, and not there
 *   3 followed    a real creature on a real tile, keeping its distance; it fades in light and does not attack
 *   4 hunted      it comes for you
 *
 * Rules it always obeys: it appears only on dark, safe, reachable ground at least MIN_DIST tiles away, never in a
 * shop, a sanctuary, a sealed room or a boss fight; one at a time per hero, a set number per floor, and with a rest
 * between; it takes its turns in the normal order and moves by the normal rules. Real light frightens and weakens it,
 * and a few turns of it send it away. Nothing about it pays: no experience, gold, loot, kill count or kill effects,
 * so it can't be farmed.
 *
 * No random draws: everything is picked from the seed and the turn, so runs without darkness replay exactly as before.
 */
import { createEnemyFromTemplate } from './content';
import type { EventBus } from './events';
import { chebyshev, getTile, hasLineOfSight, isPassable } from './fov';
import { illuminationAt, isSafeGround, LIGHT_BANDS, type LightBand } from './illumination';
import { gearStat } from './gearMods';
import { hashSeed } from './rng';
import { darknessMult, darkProfile, restoreSanity, sanityOf, type SanityOutlook } from './sanity';
import { applyStatus } from './status';
import { TileType, type DungeonFloor, type Enemy, type Hero } from './types';

export const HOLLOW = {
  /** Notice at which each stage starts. */
  stages: [20, 45, 70, 90] as const,
  /** Per turn of darkness at full sanity; doubles as sanity runs out. */
  gain: { dark: 1.5, dim: 0.5 } as Partial<Record<LightBand | 'refuge', number>>,
  /** Per turn of better light. */
  loss: { weak: 0.5, steady: 3, warm: 6, refuge: 12 } as Partial<Record<LightBand | 'refuge', number>>,
  /** Sanity it takes before one will follow, and before one will hunt. */
  followBelow: 60,
  huntBelow: 40,
  /** It follows at least this long before it may turn. */
  followTurns: 8,
  /** It gives up after this long, following or hunting. */
  giveUp: 45,
  /** Turns in real light before it is gone. */
  litTurns: 3,
  /** Turns between one leaving and the next coming, on one floor. */
  rest: 60,
  minDist: 5,
  maxDist: 9,
  /** Sanity regained for beating one. */
  slainRestore: 10,
} as const;

/** The furthest stage the dark reaches at this depth: the first floors only warn. */
export function maxStage(depth: number): number {
  return depth <= 2 ? 1 : depth <= 5 ? 2 : depth <= 7 ? 3 : 4;
}
/** How many may come on one floor. */
export function floorBudget(depth: number): number {
  return depth <= 5 ? 0 : depth <= 10 ? 1 : depth <= 20 ? 2 : 3;
}

export interface HollowCtx {
  floor: DungeonFloor;
  turn: number;
  events: EventBus;
  difficulty: 'normal' | 'hard';
  log: (text: string, tone: 'info' | 'positive' | 'danger' | 'loot') => void;
  allocId: () => string;
  addEnemy: (e: Enemy) => void;
  /** Take it off the floor and out of the turn order, with no kill credited to anyone. */
  removeEnemy: (e: Enemy) => void;
  occupiedSet: () => Set<number>;
  heroes: () => Hero[];
  /** This hero found something hidden (gear may answer: actions/gear.ts). */
  onDiscover?: (hero: Hero) => void;
}

const isLitBand = (b: LightBand) => LIGHT_BANDS.indexOf(b) >= LIGHT_BANDS.indexOf('steady');

/** Real light on this tile, from anything at all. */
export function inRealLight(floor: DungeonFloor, x: number, y: number, heroes: readonly Hero[]): boolean {
  return isLitBand(illuminationAt(floor, x, y, { hero: heroes[0], allies: heroes.slice(1) }).band);
}

/** Set a new Hollow's strength from the depth. It is a match for a local foe, not a boss. */
export function scaleHollow(e: Enemy, depth: number): void {
  e.maxHp = e.hp = Math.round(e.maxHp + 1.4 * depth);
  e.attackSkill = Math.round(e.attackSkill + 0.85 * depth);
  e.defenseSkill = Math.round(e.defenseSkill + 0.55 * depth);
  e.minDmg = Math.round(e.minDmg + 0.28 * depth);
  e.maxDmg = Math.round(e.maxDmg + 0.45 * depth);
  e.dr = Math.floor(depth / 7);
}

/** Dark, safe, reachable ground in the right ring round the hero; null if there is none (then nothing comes). */
export function hollowSpot(ctx: Pick<HollowCtx, 'floor' | 'turn' | 'occupiedSet' | 'heroes'>, hero: Hero): { x: number; y: number } | null {
  const { floor } = ctx;
  const w = floor.width;
  const occupied = ctx.occupiedSet();
  const heroes = [hero, ...ctx.heroes().filter((h) => h.id !== hero.id)];
  const dist = new Map<number, number>([[hero.y * w + hero.x, 0]]);
  const queue = [hero.y * w + hero.x];
  const spots: { x: number; y: number }[] = [];
  for (let qi = 0; qi < queue.length; qi++) {
    const i = queue[qi];
    const d = dist.get(i)!;
    if (d >= HOLLOW.maxDist + 5) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = (i % w) + dx, y = Math.floor(i / w) + dy;
      const j = y * w + x;
      const c = getTile(floor, x, y);
      if (!c || dist.has(j) || !isPassable(c.type) || c.type === TileType.Lava || c.type === TileType.Chasm) continue;
      dist.set(j, d + 1);
      queue.push(j);
      const cheb = chebyshev(x, y, hero.x, hero.y);
      if (cheb < HOLLOW.minDist || cheb > HOLLOW.maxDist || occupied.has(j) || !isSafeGround(floor, x, y)) continue;
      const room = floor.rooms[c.roomId];
      if (room && (room.kind === 'shop' || room.kind === 'boss' || room.kind === 'cursed_vault' || room.kind === 'timed_arena' || room.kind === 'elite_sanctum' || room.feature === 'sanctuary')) continue;
      if (heroes.some((h) => chebyshev(h.x, h.y, x, y) < HOLLOW.minDist)) continue;
      spots.push({ x, y });
    }
  }
  // start somewhere the seed and the turn choose, and take the first spot no light reaches
  const start = spots.length ? hashSeed(`${floor.seed}:hollow:${ctx.turn}`) % spots.length : 0;
  for (let k = 0; k < spots.length; k++) {
    const s = spots[(start + k * 7) % spots.length];
    if (!inRealLight(floor, s.x, s.y, heroes)) return s;
  }
  return null;
}

function busy(floor: DungeonFloor, hero: Hero): boolean {
  if (floor.enemies.some((e) => e.isBoss && e.hp > 0 && !e.isAlly && (floor.bossAwakened || e.aiState === 'hunting'))) return true;
  return floor.enemies.filter((e) => e.hp > 0 && !e.isAlly && e.kind !== 'hollow' && e.aiState === 'hunting' && chebyshev(e.x, e.y, hero.x, hero.y) <= 8).length >= 2;
}

function ownHollow(floor: DungeonFloor, hero: Hero): Enemy | undefined {
  return floor.enemies.find((e) => e.kind === 'hollow' && e.hp > 0 && !e.isAlly && e.hollow?.heroId === hero.id);
}

function leave(ctx: HollowCtx, e: Enemy, hero: Hero | undefined, text: string): void {
  ctx.events.emit({ type: 'hollow_stir', enemyId: e.id, phase: 'fade', x: e.x, y: e.y });
  ctx.removeEnemy(e);
  (ctx.floor.hollow ??= { count: 0, readyAt: 0 }).readyAt = ctx.turn + HOLLOW.rest;
  if (hero) {
    hero.hollowNotice = Math.min(hero.hollowNotice ?? 0, 30);
    hero.hollowStage = 1;
  }
  ctx.log(text, 'positive');
}

/** Send one after this hero now (also the developer panel's button). Returns it, or null when no spot fits. */
export function summonHollow(ctx: HollowCtx, hero: Hero, phase: 'stalk' | 'hunt' = 'stalk'): Enemy | null {
  const spot = hollowSpot(ctx, hero);
  if (!spot) return null;
  const e = createEnemyFromTemplate('hollow', ctx.allocId(), spot.x, spot.y, ctx.difficulty);
  scaleHollow(e, ctx.floor.depth);
  e.hollow = { phase, heroId: hero.id, age: 0, lit: 0 };
  e.aiState = phase === 'hunt' ? 'hunting' : 'wandering';
  e.alerted = true;
  e.targetX = hero.x;
  e.targetY = hero.y;
  const book = (ctx.floor.hollow ??= { count: 0, readyAt: 0 });
  book.count++;
  book.readyAt = ctx.turn + HOLLOW.rest;
  ctx.addEnemy(e);
  ctx.events.emit({ type: 'hollow_stir', enemyId: e.id, phase, x: e.x, y: e.y });
  return e;
}

/** The floors a run's one harmless meeting may fall on, and how long the hero has been there first. */
export const GLIMPSE = { from: 4, to: 7, after: 40 } as const;

/**
 * Once a run, The Hollow is seen and does nothing (roadmap TW-401). A hero who keeps a torch lit never met it at all, so
 * the thing the dark is about stayed a rumour. It stands in the dark beyond the light, and is not there: no creature, no
 * sanity lost, no turn taken. Not while anything hunts, and not near a guardian.
 */
function firstGlimpse(ctx: HollowCtx, hero: Hero, who: string): boolean {
  const { floor } = ctx;
  if (hero.hollowSeen || (hero as { isBot?: boolean }).isBot || floor.branch || floor.depth < GLIMPSE.from || floor.depth > GLIMPSE.to) return false;
  if (hero.glimpseFloor !== floor.depth) {
    hero.glimpseFloor = floor.depth;
    hero.glimpseAt = ctx.turn + GLIMPSE.after;
  }
  if (ctx.turn < (hero.glimpseAt ?? 0) || (hero.hollowStage ?? 0) >= 2) return false;
  if (floor.enemies.some((e) => e.hp > 0 && !e.isAlly && (e.isBoss || e.aiState === 'hunting'))) return false;
  const spot = hollowSpot(ctx, hero);
  if (!spot || !hasLineOfSight(floor, hero.x, hero.y, spot.x, spot.y, HOLLOW.maxDist)) return false;
  hero.hollowSeen = true;
  ctx.log(`🌑 Past the edge of ${who === 'You' ? 'your' : `${who}'s`} light, something stands where nothing should. It comes no closer while the flame burns.`, 'info');
  ctx.events.emit({ type: 'psyche', heroId: hero.id, cue: 'silhouette', tier: 2, x: spot.x, y: spot.y });
  return true;
}

/** One world turn for this hero, straight after tickSanity. `who` is 'You' or a co-op player's name. */
export function tickHollow(ctx: HollowCtx, hero: Hero, outlook: SanityOutlook, who = 'You'): void {
  const { floor } = ctx;
  const you = who === 'You';
  const sanity = sanityOf(hero);
  const gain = (HOLLOW.gain[outlook.band] ?? 0) * darkProfile(floor).hollow * darknessMult(hero, floor) * gearStat(hero, 'hollow', { floor }) * (hero.trial?.hollow ?? 1) * (2 - sanity / 100);
  const inGrace = outlook.grace > 0;
  const before = hero.hollowNotice ?? 0;
  const notice = Math.max(0, Math.min(100, before + (inGrace ? 0 : gain) - (HOLLOW.loss[outlook.band] ?? 0)));
  hero.hollowNotice = Math.round(notice * 100) / 100;

  // one already here
  const mine = ownHollow(floor, hero);
  if (mine) {
    tickPresence(ctx, mine, hero, who);
    return;
  }

  if (firstGlimpse(ctx, hero, who)) return;

  // the stage falls back quietly once the meter does, so a later trip into the dark warns again from there
  const reached = HOLLOW.stages.filter((s) => notice >= s).length;
  let stage = hero.hollowStage ?? 0;
  // left behind on another floor: it has to find them again
  if (stage > 2) stage = hero.hollowStage = 2;
  if (reached < stage && notice < HOLLOW.stages[stage - 1] - 15) stage = hero.hollowStage = reached;
  if (reached <= stage || stage >= Math.min(maxStage(floor.depth), 3)) return;
  const next = stage + 1;
  if (next === 1) {
    hero.hollowStage = 1;
    ctx.log(`🌑 The dark has noticed ${you ? 'you' : who}. It will lose interest in the light.`, 'info');
    ctx.events.emit({ type: 'psyche', heroId: hero.id, cue: 'breath', tier: 2, x: hero.x, y: hero.y });
  } else if (next === 2) {
    hero.hollowStage = 2;
    hero.hollowSeen = true;
    ctx.log(`🌑 Something stands watching ${you ? 'you' : who} from where the light used to be. It has no weight, not yet.`, 'danger');
    const spot = hollowSpot(ctx, hero);
    ctx.events.emit({ type: 'psyche', heroId: hero.id, cue: 'silhouette', tier: 3, x: spot?.x ?? hero.x, y: spot?.y ?? hero.y });
  } else {
    const book = floor.hollow;
    if (sanity >= HOLLOW.followBelow || busy(floor, hero) || (book?.count ?? 0) >= floorBudget(floor.depth) || (book && ctx.turn < book.readyAt)) return;
    if (!summonHollow(ctx, hero)) return;
    hero.hollowStage = 3;
    ctx.log(`🌑 The Hollow is following ${you ? 'you' : who}. It will not cross real light: a torch, a fire, a candle.`, 'danger');
  }
}

/** The creature's own upkeep: light, age, and whether following turns to hunting. */
function tickPresence(ctx: HollowCtx, e: Enemy, hero: Hero, who: string): void {
  const { floor } = ctx;
  const you = who === 'You';
  const st = e.hollow!;
  st.age++;
  const heroes = [hero, ...ctx.heroes().filter((h) => h.id !== hero.id)];
  if (inRealLight(floor, e.x, e.y, heroes)) {
    st.lit++;
    applyStatus(e.statuses, 'terror', 2, 1, 'light');
    applyStatus(e.statuses, 'weakness', 3, 1, 'light');
    if (st.lit >= HOLLOW.litTurns) return leave(ctx, e, hero, '✨ The light finds The Hollow, and there is nothing there to light.');
  } else st.lit = Math.max(0, st.lit - 1);

  const d = chebyshev(e.x, e.y, hero.x, hero.y);
  const heroSafe = inRealLight(floor, hero.x, hero.y, heroes);
  if (d > 14 || st.age > HOLLOW.giveUp || (st.phase === 'stalk' && heroSafe && st.age > 2)) {
    return leave(ctx, e, hero, `✨ The Hollow loses ${you ? 'you' : who}, and lets go.`);
  }
  if (st.phase !== 'stalk') return;
  const struck = e.hp < e.maxHp;
  const ready = st.age >= HOLLOW.followTurns && sanityOf(hero) < HOLLOW.huntBelow && (hero.hollowNotice ?? 0) >= HOLLOW.stages[3] && maxStage(floor.depth) >= 4 && !busy(floor, hero);
  if (!struck && !ready) return;
  st.phase = 'hunt';
  st.age = 0;
  hero.hollowStage = 4;
  e.aiState = 'hunting';
  e.targetX = hero.x;
  e.targetY = hero.y;
  // it gathers itself for a turn first: the player hears about it before it moves
  e.recoveryTurns = 1;
  ctx.events.emit({ type: 'hollow_stir', enemyId: e.id, phase: 'hunt', x: e.x, y: e.y });
  ctx.log(`⚠️ The Hollow stops following, and comes for ${you ? 'you' : who}! Get into firelight, light a torch, or stand and fight.`, 'danger');
}

/** Hollows whose hero is gone from the floor go too (a co-op hero who died or left). Once per world turn. */
export function sweepHollows(ctx: HollowCtx): void {
  const here = new Set(ctx.heroes().map((h) => h.id));
  for (const e of ctx.floor.enemies.filter((o) => o.kind === 'hollow' && o.hollow && !here.has(o.hollow.heroId))) {
    leave(ctx, e, undefined, '✨ The Hollow has no one left to follow.');
  }
}

/** One was beaten: it leaves nothing, but the one who did it breathes easier. */
export function hollowSlain(floor: DungeonFloor, e: Enemy, killer: Hero, turn: number): string {
  (floor.hollow ??= { count: 0, readyAt: 0 }).readyAt = turn + HOLLOW.rest;
  killer.hollowNotice = Math.min(killer.hollowNotice ?? 0, 20);
  killer.hollowStage = 1;
  const got = Math.round(restoreSanity(killer, HOLLOW.slainRestore));
  return `✨ ${e.name} comes apart like smoke. It leaves nothing behind${got > 0 ? ` but quiet (+${got} sanity)` : ''}.`;
}

/** What a following Hollow does with its turn: hold the ring between 4 and 6 tiles, in the dark. */
export function hollowStep(e: Enemy, floor: DungeonFloor, hero: Hero): 'hold' | 'closer' | 'away' {
  const d = chebyshev(e.x, e.y, hero.x, hero.y);
  if (d < 4) return 'away';
  return d > 6 ? 'closer' : 'hold';
}
