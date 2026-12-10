/**
 * Phase 7 gameplay QA: invariant checks and a deterministic expedition sweep over many seeds, for the solo engine
 * (balance bot, every class) and the co-op / competitive engine (coopSim bots, every game mode).
 * Used by tests/phase7_sweep.test.ts and `npx tsx scripts/qaSweep.ts`.
 */
import { GameEngine } from '../core/engine';
import { CoopEngine } from '../core/coopEngine';
import { MODE_META } from '../core/competitive';
import type { CoopGameState, GameMode } from '../core/coopTypes';
import { TileType, type DungeonFloor, type HeroClass } from '../core/types';
import { isPassable } from '../core/fov';
import { ALL_CLASSES, runBotGame } from './balanceBot';
import { runCoopExpedition } from './coopSim';
import { createEngine } from '../core/matchEngine';
import { RaceEngine } from '../core/race';
import { HuntEngine } from '../core/hunt';
import type { CoopRosterEntry } from '../core/coopEngine';

export const ALL_MODES = Object.keys(MODE_META) as GameMode[];

interface Actor {
  id: string;
  x: number;
  y: number;
  hp: number;
  maxHp?: number;
  flying?: boolean;
}

/** Problems with one floor's actors: NaN/negative HP, out of bounds, inside walls, two actors on a tile. */
export function checkActors(floor: DungeonFloor, actors: Actor[], where: string): string[] {
  const errs: string[] = [];
  const seen = new Map<number, string>();
  for (const a of actors) {
    if (!Number.isFinite(a.hp) || a.hp < 0) errs.push(`${where}: ${a.id} bad hp ${a.hp}`);
    if (a.maxHp !== undefined && (!Number.isFinite(a.maxHp) || a.maxHp <= 0)) errs.push(`${where}: ${a.id} bad maxHp ${a.maxHp}`);
    if (!Number.isInteger(a.x) || !Number.isInteger(a.y) || a.x < 0 || a.y < 0 || a.x >= floor.width || a.y >= floor.height) {
      errs.push(`${where}: ${a.id} out of bounds (${a.x},${a.y})`);
      continue;
    }
    const i = a.y * floor.width + a.x;
    const t = floor.tiles[i].type;
    // levitation lets things hang over chasms, never inside rock
    if (!isPassable(t, true) && t !== TileType.DoorLocked) errs.push(`${where}: ${a.id} inside ${TileType[t]} at (${a.x},${a.y})`);
    const other = seen.get(i);
    if (other) errs.push(`${where}: ${a.id} stacked on ${other} at (${a.x},${a.y})`);
    seen.set(i, a.id);
  }
  return errs;
}

/** Stairs down are reachable from the entrance (locked/secret doors and barricades count as openable). */
export function stairsReachable(floor: DungeonFloor): boolean {
  const w = floor.width;
  const open = (t: TileType) =>
    isPassable(t, false) || t === TileType.DoorLocked || t === TileType.DoorSecret || t === TileType.Barricade || t === TileType.Chasm || t === TileType.BossExitLocked;
  const seen = new Uint8Array(w * floor.height);
  const start = floor.entrance.y * w + floor.entrance.x;
  const goal = floor.exit.y * w + floor.exit.x;
  const q = [start];
  seen[start] = 1;
  while (q.length) {
    const i = q.pop()!;
    if (i === goal) return true;
    const x = i % w;
    const y = (i / w) | 0;
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= floor.height) continue;
        const j = ny * w + nx;
        if (seen[j] || !open(floor.tiles[j].type)) continue;
        seen[j] = 1;
        q.push(j);
      }
  }
  return false;
}

export function hashString(s: string): string {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h.toString(16);
}

function itemCount(items: { quantity: number }[]): number {
  return items.reduce((n, i) => n + (i.quantity ?? 1), 0);
}

// ---------------------------------------------------------------- solo

export interface SoloCheck {
  seed: string;
  heroClass: HeroClass;
  errors: string[];
  turns: number;
  deepest: number;
  won: boolean;
  stuck: boolean;
  bossesKilled: number;
  ms: number;
  hash: string;
}

export function soloInvariants(eng: GameEngine): string[] {
  const s = eng.state;
  const floor = eng.getFloor();
  const where = `solo d${s.currentDepth} t${s.turn}`;
  const h = s.hero;
  const actors: Actor[] = [{ id: 'hero', x: h.x, y: h.y, hp: s.status === 'dead' ? Math.max(0, h.hp) : h.hp, maxHp: h.maxHp }];
  for (const e of floor.enemies) if (e.hp > 0) actors.push({ id: e.id, x: e.x, y: e.y, hp: e.hp, maxHp: e.maxHp });
  const errs = checkActors(floor, actors, where);
  if (!Number.isFinite(h.gold) || h.gold < 0) errs.push(`${where}: bad gold ${h.gold}`);
  for (const it of h.inventory) if (!Number.isFinite(it.quantity) || it.quantity < 1) errs.push(`${where}: item ${it.templateId} qty ${it.quantity}`);
  const ids = new Set<string>();
  for (const it of h.inventory) {
    if (ids.has(it.id)) errs.push(`${where}: duplicate item id ${it.id}`);
    ids.add(it.id);
  }
  return errs;
}

export function runSoloCheck(seed: string, heroClass: HeroClass, opts: { maxDepth?: number; maxTurns?: number; every?: number } = {}): SoloCheck {
  const t0 = performance.now();
  const errors: string[] = [];
  let checkedFloors = new Set<number>();
  let last: GameEngine | null = null;
  let step = 0;
  const every = opts.every ?? 1;
  let r;
  try {
    r = runBotGame(seed, heroClass, 'normal', {
      maxDepth: opts.maxDepth ?? 25,
      maxTurns: opts.maxTurns ?? 4000,
      policy: 'strong',
      onStep: (eng) => {
        last = eng;
        if (step++ % every === 0 && errors.length < 20) errors.push(...soloInvariants(eng));
        const f = eng.getFloor();
        if (!checkedFloors.has(f.depth)) {
          checkedFloors.add(f.depth);
          if (!stairsReachable(f) && f.depth < (eng.state.config.maxDepth ?? 25)) errors.push(`solo ${seed} d${f.depth}: stairs unreachable`);
        }
      },
    });
  } catch (e) {
    errors.push(`exception: ${(e as Error).stack?.split('\n').slice(0, 4).join(' | ')}`);
  }
  let bossesKilled = 0;
  let hash = '';
  const eng = last as GameEngine | null;
  if (eng) {
    bossesKilled = Object.values(eng.state.floors).filter((f) => f.bossDefeated).length;
    const st = eng.exportState();
    hash = hashString(JSON.stringify({ t: st.turn, d: st.currentDepth, h: st.hero, s: st.status, r: st.rngState }));
    // save round-trip: restoring and exporting again gives the same state
    try {
      const re = GameEngine.fromState(JSON.parse(JSON.stringify(st))).exportState();
      if (JSON.stringify(re.hero) !== JSON.stringify(st.hero) || re.turn !== st.turn || re.rngState !== st.rngState || re.currentDepth !== st.currentDepth)
        errors.push('save round-trip changed state');
    } catch (e) {
      errors.push(`restore exception: ${(e as Error).message}`);
    }
  }
  checkedFloors = new Set();
  return {
    seed,
    heroClass,
    errors,
    turns: r?.turns ?? 0,
    deepest: r?.deepest ?? 0,
    won: r?.won ?? false,
    stuck: r?.stuck ?? false,
    bossesKilled,
    ms: performance.now() - t0,
    hash,
  };
}

// ---------------------------------------------------------------- co-op / competitive

export interface CoopCheck {
  seed: string;
  mode: GameMode;
  party: number;
  errors: string[];
  ticks: number;
  depth: number;
  status: string;
  winner: number | null | undefined;
  avgTickMs: number;
  maxTickMs: number;
  stalls: number;
  longestStall: number;
  hash: string;
}

export function coopInvariants(eng: CoopEngine, rosterIds: string[]): string[] {
  const s = eng.state;
  const errs: string[] = [];
  const where = `${s.settings.mode ?? 'coop'} d${s.currentDepth} turn${s.turnId}`;
  // party intact: every seat still exists
  for (const id of rosterIds) if (!s.heroes[id]) errs.push(`${where}: hero ${id} vanished`);
  const byFloor = new Map<number, Actor[]>();
  const add = (d: number, a: Actor) => {
    if (!byFloor.has(d)) byFloor.set(d, []);
    byFloor.get(d)!.push(a);
  };
  for (const id of s.heroOrder) {
    const h = s.heroes[id];
    if (!h || h.dead) continue;
    const d = s.currentDepth;
    if (!s.floors[d]) {
      errs.push(`${where}: hero ${id} on missing floor ${d}`);
      continue;
    }
    // downed heroes stay on their tile: others may not stand on them, but they keep a position
    add(d, { id, x: h.x, y: h.y, hp: Math.max(0, h.hp), maxHp: h.maxHp });
    if (!Number.isFinite(h.hp)) errs.push(`${where}: hero ${id} hp ${h.hp}`);
    if (!Number.isFinite(h.gold ?? 0) || (h.gold ?? 0) < 0) errs.push(`${where}: hero ${id} gold ${h.gold}`);
  }
  for (const [d, actors] of byFloor) {
    const f = s.floors[d];
    for (const e of f.enemies) if (e.hp > 0) actors.push({ id: e.id, x: e.x, y: e.y, hp: e.hp, maxHp: e.maxHp });
    errs.push(...checkActors(f, actors, `${where} f${d}`));
  }
  return errs;
}

function coopHash(st: CoopGameState): string {
  const heroes = st.heroOrder.map((id) => {
    const h = st.heroes[id];
    return [id, h.x, h.y, h.hp, h.dead, h.downed, h.inventory?.length, h.gold];
  });
  return hashString(JSON.stringify({ d: st.currentDepth, t: st.turnId, s: st.status, heroes, m: st.match?.winnerTeam ?? null }));
}

export function runCoopCheck(
  seed: string,
  mode: GameMode,
  classes: HeroClass[],
  opts: { targetDepth?: number; maxTicks?: number; humans?: number; disconnectAt?: number; reconnectAfter?: number; roundTripAt?: number; comp?: Record<string, unknown> } = {}
): CoopCheck {
  const errors: string[] = [];
  const rosterIds = classes.map((_, i) => (i < (opts.humans ?? 0) ? `h${i + 1}` : `b${i + 1}`));
  let lastEng: CoopEngine | null = null;
  let snap = '[]';
  let res;
  const competitive = mode !== 'coop';
  try {
    res = runCoopExpedition({
      seed,
      classes,
      humans: opts.humans ?? 0,
      mode: competitive ? mode : undefined,
      comp: (opts.comp ?? (competitive ? { layout: 'ffa' } : undefined)) as never,
      targetDepth: opts.targetDepth ?? 3,
      maxTicks: opts.maxTicks ?? 1500,
      disconnectAt: opts.disconnectAt,
      reconnectAfter: opts.reconnectAfter,
      tickClockMs: competitive ? 700 : undefined,
      stopWhen: competitive ? (e) => e.state.match?.winnerTeam != null : undefined,
      onTick: (eng, tick) => {
        lastEng = eng;
        if (errors.length < 20) errors.push(...coopInvariants(eng, rosterIds).map((m) => `t${tick} ${m}`));
        if (opts.roundTripAt === tick) {
          const st = eng.exportState();
          const re = CoopEngine.fromState(JSON.parse(JSON.stringify(st))).exportState();
          if (coopHash(re) !== coopHash(st)) errors.push(`t${tick} co-op save round-trip changed state`);
        }
        if (opts.disconnectAt !== undefined && rosterIds[0].startsWith('h')) {
          const h = eng.state.heroes[rosterIds[0]];
          if (tick === opts.disconnectAt - 1) snap = JSON.stringify([h.heroClass, h.level, h.maxHp, h.inventory.map((i) => i.id).sort()]);
          if (tick === opts.disconnectAt + (opts.reconnectAfter ?? 60) + 1 && !h.dead) {
            if (!h.connected) errors.push('reconnected hero still marked disconnected');
            if (h.heroClass !== JSON.parse(snap)[0]) errors.push('reconnected hero changed class');
          }
        }
      },
    });
  } catch (e) {
    errors.push(`exception: ${(e as Error).stack?.split('\n').slice(0, 4).join(' | ')}`);
  }
  const eng = lastEng as CoopEngine | null;
  return {
    seed,
    mode,
    party: classes.length,
    errors,
    ticks: res?.ticks ?? 0,
    depth: res?.depth ?? 0,
    status: res?.status ?? 'error',
    winner: eng?.state.match?.winnerTeam,
    avgTickMs: res?.avgTickMs ?? 0,
    maxTickMs: res?.maxTickMs ?? 0,
    stalls: res?.stalls ?? 0,
    longestStall: res?.longestStall ?? 0,
    hash: eng ? coopHash(eng.exportState()) : '',
  };
}

export function partyFor(i: number, size: number): HeroClass[] {
  return Array.from({ length: size }, (_, k) => ALL_CLASSES[(i + k) % ALL_CLASSES.length]);
}

/**
 * Race and Hollow Hunt run a wrapper over several CoopEngines (one per lane / per occupied depth); the bots-only
 * sweep drives the wrapper the way the server does and checks each inner engine's invariants.
 */
export function runWrapperCheck(seed: string, mode: 'race' | 'hollow_hunt', classes: HeroClass[], opts: { maxTicks?: number; roundTripAt?: number } = {}): CoopCheck {
  const errors: string[] = [];
  const roster: CoopRosterEntry[] = classes.map((c, i) => ({ playerId: `b${i + 1}`, name: `Bot ${i + 1}`, heroClass: c, isBot: true }));
  const settings = {
    seed,
    difficulty: 'normal',
    maxPlayers: 4,
    maxDepth: 25,
    hardcore: false,
    lootMode: 'free_for_all',
    turnTimerSec: 0,
    isPublic: false,
    roomName: 'sim',
    mode,
    comp: { layout: 'ffa' },
  } as unknown as Parameters<typeof createEngine>[1];
  let eng: RaceEngine | HuntEngine | null = null;
  let ticks = 0;
  let stalls = 0;
  let run = 0;
  let longest = 0;
  let total = 0;
  let maxMs = 0;
  const maxTicks = opts.maxTicks ?? 1500;
  let clock = 1_000_000;
  try {
    eng = createEngine('SIM', settings, roster) as RaceEngine | HuntEngine;
    while (eng.state.status === 'playing' && eng.state.match?.winnerTeam == null && ticks < maxTicks) {
      ticks++;
      const t0 = performance.now();
      const changed = eng.tickBots({ force: true, now: (clock += 700) });
      eng.drainEvents();
      const ms = performance.now() - t0;
      total += ms;
      maxMs = Math.max(maxMs, ms);
      if (!changed) {
        stalls++;
        run++;
        longest = Math.max(longest, run);
      } else run = 0;
      if (errors.length < 20) {
        const inner = eng instanceof RaceEngine ? eng.lanes : [...eng.floors.values()];
        for (const e of inner) {
          const ids = e.state.heroOrder;
          errors.push(...coopInvariants(e, ids).map((m) => `t${ticks} ${m}`));
        }
      }
      if (opts.roundTripAt === ticks) {
        const st = eng.exportState();
        const Cls = eng instanceof RaceEngine ? RaceEngine : HuntEngine;
        const re = Cls.fromState(JSON.parse(JSON.stringify(st))).exportState();
        if (coopHash(re) !== coopHash(st)) errors.push(`t${ticks} ${mode} save round-trip changed state`);
      }
    }
  } catch (e) {
    errors.push(`exception: ${(e as Error).stack?.split('\n').slice(0, 4).join(' | ')}`);
  }
  return {
    seed,
    mode,
    party: classes.length,
    errors,
    ticks,
    depth: eng?.state.currentDepth ?? 0,
    status: eng?.state.status ?? 'error',
    winner: eng?.state.match?.winnerTeam,
    avgTickMs: Math.round((total / Math.max(1, ticks)) * 100) / 100,
    maxTickMs: Math.round(maxMs * 10) / 10,
    stalls,
    longestStall: longest,
    hash: eng ? coopHash(eng.exportState()) : '',
  };
}

/** Any mode: wrapper modes go through runWrapperCheck, the rest through the co-op sim. */
export function runModeCheck(seed: string, mode: GameMode, classes: HeroClass[], opts: { maxTicks?: number; roundTripAt?: number } = {}): CoopCheck {
  if (mode === 'race' || mode === 'hollow_hunt') return runWrapperCheck(seed, mode, classes, opts);
  return runCoopCheck(seed, mode, classes, opts);
}
