/**
 * Phase 6: competitive bot intelligence.
 *
 * Bots read a match only through their own team's eyes (the same sightings the clients get): a rival they cannot
 * see does not exist for them, except as the last place their team saw it. They use the same commands as people,
 * validated by the same engine. Difficulty changes decision quality only — how often a bot fumbles a choice,
 * whether it focuses fire, kites, retreats in time, or shoves a rival into a hazard — never stats or knowledge.
 *
 * `decideCompetitive` returns null when nothing competitive is at stake, and the engine falls back to the co-op
 * party AI run on the team-only view from `compBotFallbackView` (monsters, loot, revives, exploring).
 */
import { getWeaponFamilyArt } from './content';
import { weaponArtBlock } from './actions/heroActions';
import { hostile, isPvp, RIVAL_COMBAT_RANGE, seenByTeam, teamOf, teamVision } from './competitive';
import type { BotDecision } from './coopBotAI';
import type { BotSkill, CoopGameState, CoopHero, PlayerCommand } from './coopTypes';
import { bresenhamLine, chebyshev, getTile, isPassable, isSolid } from './fov';
import { diagonalBlocked, findPath } from './pathfinding';
import { TileType, type DungeonFloor } from './types';

export interface CompBotCtx {
  state: CoopGameState;
  floor: DungeonFloor;
  hero: CoopHero;
  /** Deterministic per-bot noise in [0, 1) for difficulty fumbles. */
  rng: () => number;
  reservedTiles?: Set<number>;
}

interface SkillProfile {
  /** Chance a decision is fumbled (a wasted or second-best move). */
  fumble: number;
  /** Heal below this fraction of max health (if it carries a draught). */
  healAt: number;
  /** Retreat below this fraction when a healthier rival is adjacent. */
  retreatAt: number;
  focusFire: boolean;
  useHazards: boolean;
  kite: boolean;
  douseToHunt: boolean;
}

export const SKILL: Record<BotSkill, SkillProfile> = {
  novice: { fumble: 0.3, healAt: 0.22, retreatAt: 0, focusFire: false, useHazards: false, kite: false, douseToHunt: false },
  skilled: { fumble: 0.1, healAt: 0.35, retreatAt: 0.25, focusFire: true, useHazards: false, kite: true, douseToHunt: false },
  veteran: { fumble: 0, healAt: 0.4, retreatAt: 0.3, focusFire: true, useHazards: true, kite: true, douseToHunt: true },
};

const DIRS: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

function decision(
  command: PlayerCommand,
  label: string,
  reason: string,
  mode: BotDecision['mode'] = 'combat',
  target?: { x: number; y: number }
): BotDecision {
  return {
    command,
    label: `Bot: ${label}`,
    mode,
    objective: target ? { kind: 'enemy', x: target.x, y: target.y, label } : { kind: 'wait', label },
    destination: target ?? null,
    targetX: command.type === 'move' ? undefined : target?.x,
    targetY: command.type === 'move' ? undefined : target?.y,
    reason,
  };
}

function moveDecision(hero: CoopHero, dx: number, dy: number, label: string, reason: string, mode: BotDecision['mode'] = 'combat'): BotDecision {
  const d = decision({ type: 'move', dx, dy }, label, reason, mode, { x: hero.x + dx, y: hero.y + dy });
  d.targetX = hero.x + dx;
  d.targetY = hero.y + dy;
  return d;
}

/** Rivals this bot's team can see right now (same rule as the clients' view). */
export function visibleRivals(state: CoopGameState, hero: CoopHero): CoopHero[] {
  const team = teamOf(hero);
  return state.heroOrder
    .map((id) => state.heroes[id])
    .filter((h): h is CoopHero => Boolean(h) && !h.dead && hostile(state, hero, h) && seenByTeam(state, h.id, team));
}

/**
 * The co-op AI's view for a competitive bot: only its own team in the party, and only what its team sees on the
 * floor (monsters outside its team's sight are not visible to it).
 */
export function compBotFallbackView(state: CoopGameState, bot: CoopHero): CoopGameState {
  const team = teamOf(bot);
  const heroes: CoopGameState['heroes'] = {};
  const order: string[] = [];
  for (const id of state.heroOrder) {
    const h = state.heroes[id];
    if (h && teamOf(h) === team) {
      heroes[id] = h;
      order.push(id);
    }
  }
  return {
    ...state,
    heroes,
    heroOrder: order,
    intents: Object.fromEntries(Object.entries(state.intents).filter(([id]) => heroes[id])),
    visibleByHero: Object.fromEntries(Object.entries(state.visibleByHero).filter(([id]) => heroes[id])),
    orders: (state.orders ?? []).filter((o) => heroes[o.issuerId]),
  };
}

/** A floor copy whose visible/explored flags are this team's own (bots must not see through rivals' eyes). */
export function teamFloorView(state: CoopGameState, floor: DungeonFloor, team: number): DungeonFloor {
  const m = state.match;
  if (!m) return floor;
  const vis = teamVision(state, team);
  const explored = new Set(m.explored[team]?.[floor.depth] ?? []);
  return {
    ...floor,
    tiles: floor.tiles.map((t, i) => {
      const v = vis.has(i);
      const e = v || explored.has(i);
      return t.visible === v && t.explored === e ? t : { ...t, visible: v, explored: e };
    }),
  };
}

function hasLos(floor: DungeonFloor, ax: number, ay: number, bx: number, by: number): boolean {
  const line = bresenhamLine(ax, ay, bx, by);
  for (let i = 1; i < line.length - 1; i++) {
    const c = getTile(floor, line[i].x, line[i].y);
    if (!c || isSolid(c.type) || c.type === TileType.HighGrass || c.type === TileType.DoorClosed) return false;
  }
  return true;
}

function blockedByBody(state: CoopGameState, floor: DungeonFloor, ax: number, ay: number, bx: number, by: number): boolean {
  const line = bresenhamLine(ax, ay, bx, by);
  for (let i = 1; i < line.length - 1; i++) {
    const p = line[i];
    if (floor.enemies.some((e) => e.hp > 0 && e.x === p.x && e.y === p.y)) return true;
    if (state.heroOrder.some((id) => {
      const h = state.heroes[id];
      return h && !h.dead && h.x === p.x && h.y === p.y;
    })) return true;
  }
  return false;
}

function occupiedSet(state: CoopGameState, floor: DungeonFloor, self: CoopHero, reserved?: Set<number>): Set<number> {
  const occ = new Set<number>(reserved ?? []);
  for (const id of state.heroOrder) {
    const h = state.heroes[id];
    if (h && !h.dead && h.id !== self.id) occ.add(h.y * floor.width + h.x);
  }
  for (const e of floor.enemies) if (e.hp > 0) occ.add(e.y * floor.width + e.x);
  return occ;
}

/** First step toward (gx, gy) through tiles the team knows, or null. */
function stepToward(ctx: CompBotCtx, view: DungeonFloor, gx: number, gy: number, label: string, reason: string, mode: BotDecision['mode']): BotDecision | null {
  const { hero, state } = ctx;
  const occ = occupiedSet(state, view, hero, ctx.reservedTiles);
  const path = findPath(view, hero.x, hero.y, gx, gy, { occupied: occ, allowGoalOccupied: true, avoidHazards: true, maxSteps: 400 });
  const next = path[0];
  if (!next) return null;
  if (occ.has(next.y * view.width + next.x) && !(next.x === gx && next.y === gy)) return null;
  return moveDecision(hero, next.x - hero.x, next.y - hero.y, label, reason, mode);
}

/**
 * The Last Flame for a bot: the hearth and the ring are public (announced), and whether the bot's own tile is dark or
 * about to be is what a player sees marked under their hero. Heading in uses the team's map; with no known way, it
 * steps to whichever open neighbour is nearer the hearth. Later in the match it drifts in toward the hearth anyway.
 */
function flameGoal(ctx: CompBotCtx, view: DungeonFloor, rivals: CoopHero[]): BotDecision | null {
  const { state, hero, floor } = ctx;
  const fl = state.match?.flame;
  if (!fl || !floor.flameDist) return null;
  const d = floor.flameDist[hero.y * floor.width + hero.x];
  const inDark = d < 0 || d > fl.radius;
  const soonDark = fl.next !== null && d > fl.next;
  // with nothing pressing, drift in once the ring is small (the contest is at the hearth) — or when it is quiet
  const drift = rivals.length === 0 && fl.step >= 2 && d > Math.max(2, fl.radius - 4);
  if (!inDark && !soonDark && !drift) return null;
  if (chebyshev(fl.hx, fl.hy, hero.x, hero.y) <= 1) return null;
  const why = inDark ? 'competitive: in the dark' : soonDark ? 'competitive: the dark is coming' : 'competitive: closing on the hearth';
  const label = inDark || soonDark ? 'Flee the dark' : 'Head for the hearth';
  const step = stepToward(ctx, view, fl.hx, fl.hy, label, why, 'explore');
  if (step) return step;
  const occ = occupiedSet(state, view, hero, ctx.reservedTiles);
  let best: { dx: number; dy: number } | null = null;
  let bd = chebyshev(fl.hx, fl.hy, hero.x, hero.y);
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const x = hero.x + dx;
    const y = hero.y + dy;
    const t = view.tiles[y * view.width + x];
    if (!t || !isPassable(t.type, false) || occ.has(y * view.width + x) || diagonalBlocked(view, hero.x, hero.y, dx, dy)) continue;
    const nd = chebyshev(fl.hx, fl.hy, x, y);
    if (nd < bd) {
      bd = nd;
      best = { dx, dy };
    }
  }
  return best ? moveDecision(hero, best.dx, best.dy, label, why, 'explore') : null;
}

/**
 * Relic Rush objective for a bot: carry treasure home when it is worth the trip (or a rival closes in), else fetch
 * the nearest relic the TEAM knows of (seen now or remembered), else chase a visible rival bearing a prize.
 * Returns null to fight (a rival is upon us) or explore (nothing known).
 */
function relicGoal(ctx: CompBotCtx, view: DungeonFloor, rivals: CoopHero[], skill: SkillProfile): BotDecision | null {
  const { state, hero } = ctx;
  const m = state.match!;
  const team = teamOf(hero);
  const near = rivals.filter((r) => !r.downed && chebyshev(r.x, r.y, hero.x, hero.y) <= 2);
  const carried = m.relics.filter((r) => r.carrierId === hero.id).reduce((sum, r) => sum + r.value, 0);
  const gates = m.extracts.filter((g) => g.depth === state.currentDepth);
  const nearestGate = [...gates].sort((a, b) => chebyshev(a.x, a.y, hero.x, hero.y) - chebyshev(b.x, b.y, hero.x, hero.y))[0];
  const turnsLeft = m.turnLimit > 0 ? m.turnLimit - state.turnId : Infinity;
  // what the team knows: relics on tiles it sees now, or where it last saw them
  const W = view.width;
  const mem = m.relicMemory?.[team] ?? {};
  const known = m.relics
    .filter((r) => !r.extracted && !r.carrierId && r.depth === state.currentDepth)
    .map((r) => ({ r, at: view.tiles[r.y * W + r.x]?.visible ? r.y * W + r.x : mem[r.id] }))
    .filter((k): k is { r: (typeof m.relics)[number]; at: number } => k.at !== undefined && k.at >= 0)
    .map((k) => ({ ...k.r, x: k.at % W, y: Math.floor(k.at / W) }));
  const nextRelic = [...known].sort(
    (a, b) => chebyshev(a.x, a.y, hero.x, hero.y) - b.value * 2 - (chebyshev(b.x, b.y, hero.x, hero.y) - a.value * 2)
  )[0];
  const carryAt = skill.focusFire ? 3 : 4;
  const homeward =
    carried > 0 &&
    nearestGate &&
    (carried >= carryAt || near.length > 0 || !nextRelic || turnsLeft < chebyshev(nearestGate.x, nearestGate.y, hero.x, hero.y) * 2 + 15);
  if (homeward && nearestGate) {
    // with a rival on us and nothing big to lose, a skilled bot turns and fights instead of being cut down mid-run
    if (near.length > 0 && carried < carryAt && skill.retreatAt > 0 && hero.hp / hero.maxHp > 0.5) return null;
    if (hero.x === nearestGate.x && hero.y === nearestGate.y) return decision({ type: 'wait' }, 'Wait for the gate', 'relic rush: gate sealed', 'explore');
    const home = stepToward(ctx, view, nearestGate.x, nearestGate.y, `Carry ${carried} out`, 'relic rush: extract', 'explore');
    if (home) return home;
    // the gate is public but the way to it may not be mapped yet: push into the dark on the gate's side rather than
    // dropping back to wandering with the treasure (a floor where the gate sat behind unexplored rooms carried 0 out)
    const toward = frontierGoal(view, hero.x, hero.y, (x, y) => 2 * chebyshev(x, y, nearestGate.x, nearestGate.y));
    if (toward) {
      const step = stepToward(ctx, view, toward.x, toward.y, `Find the way out with ${carried}`, 'relic rush: scout to gate', 'explore');
      if (step) return step;
    }
  }
  if (near.length > 0) return null;
  // a rival in sight carrying a prize is worth intercepting (skilled bots only)
  const bearer = rivals.find((r) => !r.downed && m.relics.some((x) => x.carrierId === r.id) && chebyshev(r.x, r.y, hero.x, hero.y) <= 8);
  if (bearer && skill.focusFire) return stepToward(ctx, view, bearer.x, bearer.y, `Intercept ${bearer.playerName}`, 'relic rush: intercept', 'combat');
  if (nextRelic) return stepToward(ctx, view, nextRelic.x, nextRelic.y, `Fetch ${nextRelic.name}`, 'relic rush: fetch known relic', 'explore');
  // Phase 7 audit: with nothing known, bots used to drift into the middle and brawl all match, carrying nothing out
  // (2 games in 6). The treasure is out in the dark: head for the nearest edge of the team's map, away from rivals
  // and from teammates, unless a rival is already close enough for a turn-based round.
  if (m.mode === 'relic_rush' && !rivals.some((r) => !r.downed && chebyshev(r.x, r.y, hero.x, hero.y) <= 3)) {
    const mates = state.heroOrder
      .map((id) => state.heroes[id])
      .filter((h) => h && h.id !== hero.id && !h.dead && !h.downed && teamOf(h) === team);
    const goal = frontierGoal(view, hero.x, hero.y, (x, y) => {
      const dRival = rivals.length ? Math.min(...rivals.map((r) => chebyshev(r.x, r.y, x, y))) : 99;
      const dMate = mates.length ? Math.min(...mates.map((h) => chebyshev(h.x, h.y, x, y))) : 99;
      return (dRival < 5 ? 12 : 0) + (dMate < 4 ? 6 : 0);
    });
    if (goal) {
      const step = stepToward(ctx, view, goal.x, goal.y, 'Search for treasure', 'relic rush: explore for relics', 'explore');
      if (step) return step;
    }
  }
  return null;
}

/**
 * The nearest tile the team has mapped that borders unmapped ground (a frontier), by walking distance over known
 * passable tiles, plus a caller's penalty. Only tiles found within the first 400 steps are weighed.
 */
function frontierGoal(view: DungeonFloor, sx: number, sy: number, penalty: (x: number, y: number) => number): { x: number; y: number } | null {
  const W = view.width;
  const H = view.height;
  const dist = new Int32Array(view.tiles.length).fill(-1);
  const start = sy * W + sx;
  dist[start] = 0;
  const q = [start];
  let best: { x: number; y: number; score: number } | null = null;
  for (let h = 0; h < q.length; h++) {
    const c = q[h];
    const x = c % W;
    const y = (c - x) / W;
    if (dist[c] > 400) break;
    if (best && dist[c] > best.score) break;
    let frontier = false;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const k = ny * W + nx;
      const t = view.tiles[k];
      if (!t.explored) {
        frontier = true;
        continue;
      }
      if (dist[k] >= 0 || !isPassable(t.type, false)) continue;
      if (dx && dy && (!isPassable(view.tiles[y * W + nx].type, false) || !isPassable(view.tiles[ny * W + x].type, false))) continue;
      dist[k] = dist[c] + 1;
      q.push(k);
    }
    if (frontier && c !== start) {
      const score = dist[c] + penalty(x, y);
      if (!best || score < best.score) best = { x, y, score };
    }
  }
  return best;
}

function rangedItem(hero: CoopHero) {
  const all = [hero.equipment.weapon, ...hero.inventory].filter(Boolean);
  return all.find(
    (i) =>
      i &&
      (i.templateId === 'spirit_bow' ||
        ((i.category === 'wand' || i.templateId === 'mages_staff') &&
          (i.charges ?? 0) > 0 &&
          !['wand_warding', 'wand_regrowth', 'holy_tome'].includes(i.templateId)))
  );
}

function throwable(hero: CoopHero) {
  return hero.inventory.find((i) => i.category === 'weapon' && (i.templateId === 'dart' || i.templateId === 'throwing_knife' || i.templateId.includes('dart')));
}

/** Free actions before the turn: veteran bots douse their torch to stalk unseen, and relight once in a fight. */
export function compBotFreeAction(state: CoopGameState, hero: CoopHero): PlayerCommand | null {
  if (!state.match || !isPvp(state)) return null;
  const skill = SKILL[state.settings.comp?.botSkill ?? 'skilled'];
  if (!skill.douseToHunt) return null;
  const seen = visibleRivals(state, hero).length > 0;
  if (!seen && hero.torch !== 'doused') return { type: 'torch', lit: false };
  if (seen && hero.torch === 'doused') return { type: 'torch', lit: true };
  return null;
}

/** The competitive decision, or null to let the co-op party AI handle the turn. */
export function decideCompetitive(ctx: CompBotCtx): BotDecision | null {
  const { state, hero, floor } = ctx;
  const m = state.match;
  if (!m || m.winnerTeam !== null || !isPvp(state)) return null;
  const skill = SKILL[state.settings.comp?.botSkill ?? 'skilled'];
  const team = teamOf(hero);
  const view = teamFloorView(state, floor, team);
  const rivals = visibleRivals(state, hero);
  const bs = hero.botState;

  // remember where the team last saw a rival (a memory of something legitimately seen, nothing more)
  if (bs && rivals.length > 0) {
    const r = rivals[0];
    (bs as typeof bs & { rivalSeen?: { x: number; y: number; turn: number } }).rivalSeen = { x: r.x, y: r.y, turn: state.turnId };
  }
  const memory = (bs as (typeof bs & { rivalSeen?: { x: number; y: number; turn: number } }) | undefined)?.rivalSeen;

  const hpFrac = hero.hp / Math.max(1, hero.maxHp);
  const fumble = ctx.rng() < skill.fumble;

  // 1. drink a draught when it matters
  const draught = hero.inventory.find((i) => i.templateId === 'potion_healing');
  if (draught && hpFrac <= skill.healAt && (rivals.length > 0 || hpFrac < 0.25)) {
    return decision({ type: 'use_item', itemId: draught.id }, 'Drink healing', 'competitive: low health', 'heal');
  }

  // 1b. the Last Flame: out of the dark (or the soon-dark, which the bot sees marked under its feet like anyone)
  const flee = flameGoal(ctx, view, rivals);
  if (flee) return flee;

  // monsters adjacent and no rival close: the party AI knows how to fight those
  const adjMonster = floor.enemies.some((e) => e.hp > 0 && !e.isAlly && chebyshev(e.x, e.y, hero.x, hero.y) <= 1);
  const nearRival = rivals.some((r) => chebyshev(r.x, r.y, hero.x, hero.y) <= 2);
  if (adjMonster && !nearRival) return null;

  // Relic Rush: the treasure first — fights only when a rival is close or carries a prize
  if (m.mode === 'relic_rush' || (m.mode === 'hollow_hunt' && m.relics.length > 0)) {
    const goal = relicGoal(ctx, view, rivals, skill);
    if (goal) return goal;
    if (rivals.length === 0) return null;
  }
  // the Hollow Hunt is won by the crown, not by kills: rivals at a distance are left alone (unless they bear it),
  // and the party AI gets on with exploring, the monsters and the stairs
  if (m.mode === 'hollow_hunt') {
    // (a rival close enough to start a turn-based round is close enough to deal with)
    const close = rivals.some((r) => !r.downed && chebyshev(r.x, r.y, hero.x, hero.y) <= RIVAL_COMBAT_RANGE);
    const bearer = rivals.some((r) => m.relics.some((x) => x.carrierId === r.id));
    if (!close && !bearer) return null;
    // not cornered and no crown at stake: the race is downward — break off toward the stairs (or just away),
    // unless the rival is already on top of us or we clearly outnumber them here
    const nearest = Math.min(...rivals.filter((r) => !r.downed).map((r) => chebyshev(r.x, r.y, hero.x, hero.y)));
    const ours = state.heroOrder.map((id) => state.heroes[id]).filter((h) => h && !h.dead && !h.downed && teamOf(h) === team && chebyshev(h.x, h.y, hero.x, hero.y) <= RIVAL_COMBAT_RANGE).length;
    const theirs = rivals.filter((r) => !r.downed).length;
    if (!bearer && nearest >= 3 && ours <= theirs && !fumble) {
      const exitKnown = view.tiles[floor.exit.y * floor.width + floor.exit.x]?.explored && floor.tiles[floor.exit.y * floor.width + floor.exit.x]?.type === TileType.StairsDown;
      const toStairs = exitKnown ? stepToward(ctx, view, floor.exit.x, floor.exit.y, 'Break off for the stairs', 'competitive: hunt — the crown is below', 'explore') : null;
      if (toStairs) return toStairs;
      // stairs not found yet: slip away from the rivals (with the team) rather than walk into them. Phase 7 audit:
      // every bot hunt ended in a floor-1 brawl because an unexplored exit meant falling through to the duel logic.
      const standingRivals = rivals.filter((r) => !r.downed);
      const mates = state.heroOrder.map((id) => state.heroes[id]).filter((h) => h && h.id !== hero.id && !h.dead && !h.downed && teamOf(h) === team);
      // Phase 7: only stepping away let two bots back off from each other for a whole 600-turn hunt on floor 1.
      // Search on instead, toward an edge of the map that does not lead back past them (the stairs are somewhere).
      const frontier = frontierGoal(view, hero.x, hero.y, (x, y) => {
        const dRival = Math.min(...standingRivals.map((r) => chebyshev(r.x, r.y, x, y)));
        return dRival < nearest + 2 ? 30 : 0;
      });
      const searchOn = frontier ? stepToward(ctx, view, frontier.x, frontier.y, 'Search away from them', 'competitive: hunt — find the stairs, not a fight', 'explore') : null;
      if (searchOn) return searchOn;
      const away = bestStep(ctx, view, (x, y) => {
        const dRival = Math.min(...standingRivals.map((r) => chebyshev(r.x, r.y, x, y)));
        const dMate = mates.length ? Math.min(...mates.map((mt) => chebyshev(mt.x, mt.y, x, y))) : 0;
        return dRival * 3 - dMate;
      });
      if (away) return moveDecision(hero, away.dx, away.dy, 'Slip away', 'competitive: hunt — no fight for the crown up here', 'retreat');
    }
  }

  if (rivals.length === 0) {
    // no rival in sight: hunt (arena) — go where they were last seen, else take the centre
    if (m.mode === 'last_flame') return null;
    if (m.mode !== 'crucible') return null;
    const goal = memory && state.turnId - memory.turn < 25 && chebyshev(memory.x, memory.y, hero.x, hero.y) > 1 ? memory : floor.exit;
    if (chebyshev(goal.x, goal.y, hero.x, hero.y) <= 1 && goal === floor.exit) {
      // at the centre: sweep toward the far side
      const far = { x: floor.width - 1 - hero.x, y: floor.height - 1 - hero.y };
      return stepToward(ctx, view, far.x, far.y, 'Sweep the arena', 'competitive: hunting unseen rivals', 'explore');
    }
    return stepToward(ctx, view, goal.x, goal.y, memory ? 'Hunt last sighting' : 'Take the centre', 'competitive: hunting', 'explore');
  }

  // 2. a downed rival next to us: finish it (ends their revive)
  const downedAdj = rivals.find((r) => r.downed && chebyshev(r.x, r.y, hero.x, hero.y) === 1 && !diagonalBlocked(floor, hero.x, hero.y, r.x - hero.x, r.y - hero.y));
  if (downedAdj && !fumble) return moveDecision(hero, downedAdj.x - hero.x, downedAdj.y - hero.y, `Finish ${downedAdj.playerName}`, 'competitive: finish downed rival');

  // 3. revive a downed teammate if no rival stands next to us
  const downedMate = state.heroOrder
    .map((id) => state.heroes[id])
    .find((h) => h && h.downed && teamOf(h) === team && chebyshev(h.x, h.y, hero.x, hero.y) === 1);
  const adjRivals = rivals.filter((r) => !r.downed && chebyshev(r.x, r.y, hero.x, hero.y) === 1);
  if (downedMate && adjRivals.length === 0) {
    return moveDecision(hero, downedMate.x - hero.x, downedMate.y - hero.y, `Revive ${downedMate.playerName}`, 'competitive: rescue', 'rescue');
  }

  // choose a target: focus the weakest (or the one a teammate is already on), novice takes the nearest
  const standing = rivals.filter((r) => !r.downed);
  if (standing.length === 0) {
    const d = rivals[0];
    return stepToward(ctx, view, d.x, d.y, `Close on ${d.playerName}`, 'competitive: reach downed rival', 'combat');
  }
  const mates = state.heroOrder.map((id) => state.heroes[id]).filter((h) => h && !h.dead && !h.downed && teamOf(h) === team && h.id !== hero.id);
  const scoreTarget = (r: CoopHero) => {
    const dist = chebyshev(r.x, r.y, hero.x, hero.y);
    if (!skill.focusFire) return dist;
    const engaged = mates.some((mt) => chebyshev(mt.x, mt.y, r.x, r.y) <= 1) ? -3 : 0;
    return r.hp / Math.max(1, r.maxHp) * 6 + dist * 0.6 + engaged;
  };
  const target = [...standing].sort((a, b) => scoreTarget(a) - scoreTarget(b))[0];
  const dist = chebyshev(target.x, target.y, hero.x, hero.y);

  // 4. retreat from a losing exchange (toward teammates), if the bot is wise enough to
  if (skill.retreatAt > 0 && hpFrac <= skill.retreatAt && adjRivals.length > 0 && adjRivals.some((r) => r.hp / r.maxHp > hpFrac + 0.15)) {
    const step = bestStep(ctx, view, (x, y) => {
      const dRival = Math.min(...standing.map((r) => chebyshev(r.x, r.y, x, y)));
      const dMate = mates.length ? Math.min(...mates.map((mt) => chebyshev(mt.x, mt.y, x, y))) : 0;
      return dRival * 3 - dMate;
    });
    if (step) return moveDecision(hero, step.dx, step.dy, 'Fall back', 'competitive: retreat from a losing exchange', 'retreat');
  }

  if (fumble) {
    // a novice's wasted turn: hesitate
    return decision({ type: 'wait' }, 'Hesitate', 'competitive: fumbled the decision', 'wait');
  }

  // 5. shove an adjacent rival into a hazard
  if (skill.useHazards) {
    for (const r of adjRivals) {
      const bx = r.x + Math.sign(r.x - hero.x);
      const by = r.y + Math.sign(r.y - hero.y);
      const t = getTile(floor, bx, by)?.type;
      if (t === TileType.Lava || t === TileType.Chasm) {
        return decision({ type: 'kick', tx: r.x, ty: r.y }, `Kick ${r.playerName} into the ${t === TileType.Lava ? 'lava' : 'chasm'}`, 'competitive: hazard shove', 'combat', r);
      }
    }
  }

  // 6. weapon art when in its reach
  const art = getWeaponFamilyArt(hero.equipment.weapon);
  if (hero.weaponCharges > 0 && hasLos(floor, hero.x, hero.y, target.x, target.y) && weaponArtBlock(floor, hero, art.range, target.x, target.y) === null) {
    return decision({ type: 'weapon_art', tx: target.x, ty: target.y }, `${art.name} on ${target.playerName}`, 'competitive: weapon art', 'combat', target);
  }

  // 7. ranged: wand / bow / thrown weapon with a clear line
  const ranged = rangedItem(hero);
  const clear = dist >= 2 && dist <= 8 && hasLos(floor, hero.x, hero.y, target.x, target.y) && !blockedByBody(state, floor, hero.x, hero.y, target.x, target.y);
  if (ranged && clear) {
    return decision({ type: 'zap_item', itemId: ranged.id, tx: target.x, ty: target.y }, `Shoot ${target.playerName}`, 'competitive: ranged attack', 'combat', target);
  }
  const thrown = throwable(hero);
  if (thrown && clear && dist <= 6) {
    return decision({ type: 'throw_item', itemId: thrown.id, tx: target.x, ty: target.y }, `Throw at ${target.playerName}`, 'competitive: thrown weapon', 'combat', target);
  }

  // 8. melee an adjacent rival
  const adjTarget = adjRivals.find((r) => r.id === target.id) ?? adjRivals[0];
  if (adjTarget && !diagonalBlocked(floor, hero.x, hero.y, adjTarget.x - hero.x, adjTarget.y - hero.y)) {
    return moveDecision(hero, adjTarget.x - hero.x, adjTarget.y - hero.y, `Strike ${adjTarget.playerName}`, 'competitive: melee');
  }

  // 9. ranged heroes keep their distance (kite) when a rival closes in
  if (skill.kite && ranged && dist <= 2) {
    const step = bestStep(ctx, view, (x, y) => {
      const d = chebyshev(target.x, target.y, x, y);
      return d >= 2 && d <= 5 && hasLos(floor, x, y, target.x, target.y) ? 10 - Math.abs(d - 3) : d;
    });
    if (step) return moveDecision(hero, step.dx, step.dy, 'Keep range', 'competitive: kite', 'combat');
  }

  // 10. close in
  return (
    stepToward(ctx, view, target.x, target.y, `Close on ${target.playerName}`, 'competitive: approach', 'combat') ??
    decision({ type: 'wait' }, 'Hold position', 'competitive: no path', 'wait')
  );
}

/** The best single step by a score (higher is better); null if staying put is as good. */
function bestStep(ctx: CompBotCtx, floor: DungeonFloor, score: (x: number, y: number) => number): { dx: number; dy: number } | null {
  const { hero, state } = ctx;
  const occ = occupiedSet(state, floor, hero, ctx.reservedTiles);
  let best: { dx: number; dy: number } | null = null;
  let bestScore = score(hero.x, hero.y);
  for (const [dx, dy] of DIRS) {
    const x = hero.x + dx;
    const y = hero.y + dy;
    const t = getTile(floor, x, y);
    if (!t || !isPassable(t.type, false) || t.type === TileType.Lava || t.type === TileType.TrapRevealed) continue;
    if (occ.has(y * floor.width + x) || diagonalBlocked(floor, hero.x, hero.y, dx, dy)) continue;
    const sc = score(x, y);
    if (sc > bestScore) {
      bestScore = sc;
      best = { dx, dy };
    }
  }
  return best;
}
