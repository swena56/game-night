/**
 * Co-op expedition simulator (phase 5: cooperative play). Plays a seeded party of bots, optionally with scripted
 * "humans" that play through the same authoritative command path a socket client uses, and measures what a real
 * session would feel: floors reached, downs, revives, deaths, stalled ticks (the server heartbeat did nothing while
 * the game was still on), rejected bot actions, stuck recoveries and the time each tick costs the server.
 *
 * Used by tests/coop_phase5.test.ts and `npx tsx scripts/coopSim.ts`.
 */
import { CoopEngine, type CoopRosterEntry } from '../core/coopEngine';
import { ensureBotState, evaluateBotDecision } from '../core/coopBotAI';
import type { CompSettings, CoopRoomSettings, GameMode } from '../core/coopTypes';
import type { HeroClass } from '../core/types';

export interface CoopSimOptions {
  seed: string;
  classes: HeroClass[];
  /** How many of the party (from the front of `classes`) are scripted humans; the rest are bots. */
  humans?: number;
  maxDepth?: number;
  /** Stop once the party reaches this floor. */
  targetDepth?: number;
  maxTicks?: number;
  hardcore?: boolean;
  difficulty?: 'normal' | 'hard';
  /** Disconnect the first human after this many ticks (and reconnect after `reconnectAfter` more). */
  disconnectAt?: number;
  reconnectAfter?: number;
  personalities?: string[];
  /** Game mode (default co-op) and competitive settings. */
  mode?: GameMode;
  comp?: Partial<CompSettings>;
  /** Stop condition override (e.g. a competitive match ended). */
  stopWhen?: (eng: CoopEngine) => boolean;
  /** Synthetic clock per tick in ms (competitive pacing uses wall time); default real time. */
  tickClockMs?: number;
  /** Play on from this dungeon (a loaded save) instead of starting one; its first `humans` heroes are scripted. */
  resume?: CoopEngine;
  /** Called after every tick (debugging and tests). */
  onTick?: (eng: CoopEngine, tick: number) => void;
}

export interface CoopSimResult {
  seed: string;
  classes: string;
  depth: number;
  status: string;
  ticks: number;
  stalls: number;
  longestStall: number;
  rejected: number;
  stuckRecoveries: number;
  downs: number;
  revives: number;
  deaths: number;
  overlaps: number;
  avgTickMs: number;
  maxTickMs: number;
  seconds: number;
  contributions?: unknown;
  cause?: string;
  log?: string[];
}

export function runCoopExpedition(opts: CoopSimOptions): CoopSimResult {
  const steps = coopExpeditionSteps(opts);
  for (;;) { const s = steps.next(); if (s.done) return s.value; }
}

/** The same, one tick at a time, for a caller that has to do something in between (answer its test runner, for one). */
export function* coopExpeditionSteps(opts: CoopSimOptions): Generator<void, CoopSimResult> {
  const t0 = Date.now();
  const humans = opts.humans ?? 0;
  const roster: CoopRosterEntry[] = opts.resume ? opts.resume.state.heroOrder.map((id, i) => {
    const h = opts.resume!.state.heroes[id];
    h.isBot = i >= humans;
    return { playerId: id, name: h.playerName, heroClass: h.heroClass, isBot: h.isBot };
  }) : opts.classes.map((c, i) => ({
    playerId: i < humans ? `h${i + 1}` : `b${i + 1}`,
    name: i < humans ? `Human ${i + 1}` : `Bot ${i + 1}`,
    heroClass: c,
    isBot: i >= humans,
    ...(opts.personalities?.[i] ? { personality: opts.personalities[i] } : {}),
  }));
  const settings: CoopRoomSettings = {
    seed: opts.seed,
    difficulty: opts.difficulty ?? 'normal',
    maxPlayers: 4,
    maxDepth: opts.maxDepth ?? 25,
    hardcore: opts.hardcore ?? false,
    lootMode: 'free_for_all',
    turnTimerSec: 0,
    isPublic: false,
    roomName: 'sim',
    ...(opts.mode ? { mode: opts.mode, comp: (opts.comp ?? {}) as CompSettings } : {}),
  };
  const eng = opts.resume ?? new CoopEngine('SIM', settings, roster);
  const target = opts.targetDepth ?? 4;
  const maxTicks = opts.maxTicks ?? 2500;

  let rejected = 0;
  let stuck = 0;
  let downs = 0;
  let revives = 0;
  let deaths = 0;
  const rd = (eng as unknown as { recordDiagnostic: (...a: unknown[]) => void }).recordDiagnostic.bind(eng);
  (eng as unknown as { recordDiagnostic: (...a: unknown[]) => void }).recordDiagnostic = (cat, msg, o) => {
    const m = String(msg);
    const op = (o ?? {}) as { accepted?: boolean };
    if (cat === 'bot' && op.accepted === false) rejected++;
    if (/stuck recovery/.test(m)) stuck++;
    rd(cat, msg, o);
  };

  let ticks = 0;
  let stalls = 0;
  let stallRun = 0;
  let longestStall = 0;
  let overlaps = 0;
  let tickMsTotal = 0;
  let maxTickMs = 0;
  let disconnectedAt = -1;
  const downedSeen = new Set<string>();
  const deadSeen = new Set<string>();

  const humanIds = roster.filter((r) => !r.isBot).map((r) => r.playerId);

  let clock = 1_000_000;
  while (eng.state.status === 'playing' && ticks < maxTicks && (opts.stopWhen ? !opts.stopWhen(eng) : eng.state.currentDepth < target)) {
    ticks++;
    const s0 = performance.now();
    let changed = false;

    if (opts.disconnectAt !== undefined && humanIds[0]) {
      if (ticks === opts.disconnectAt) {
        eng.setPlayerConnected(humanIds[0], false);
        disconnectedAt = ticks;
      } else if (disconnectedAt > 0 && ticks === disconnectedAt + (opts.reconnectAfter ?? 60)) {
        eng.setPlayerConnected(humanIds[0], true);
      }
    }

    // Scripted humans play the bot policy for themselves, through the socket command path. They talk to each other,
    // so two of them don't chase the same frontier (without this they swap places in a 1-tile gap forever).
    const humanClaims = new Set<string>();
    for (const hid of humanIds) {
      const h = eng.state.heroes[hid];
      if (!h || h.dead || h.downed || !h.connected || eng.state.status !== 'playing') continue;
      if (eng.state.turnMode === 'combat' && !eng.getEligibleHeroIds().includes(hid)) continue;
      if (eng.state.turnMode === 'combat' && eng.state.intents[hid]?.confirmed) continue;
      // The first player leads (explores, then heads down); other players keep with the group the way a follower
      // would, which is what the bot policy models when it sees itself as one of the party's followers.
      ensureBotState(h, eng.state.currentDepth);
      const actor = hid === humanIds[0] ? h : ({ ...h, isBot: true } as typeof h);
      const d = evaluateBotDecision({ state: eng.state, floor: eng.getFloor(), hero: actor, claimedTargets: humanClaims });
      // people walk round each other instead of trading places back and forth in a doorway
      let cmd = d.command;
      if (cmd.type === 'move') {
        const tx = h.x + cmd.dx;
        const ty = h.y + cmd.dy;
        // (the first player has right of way and may squeeze past; the others wait their turn)
        const blocker = humanIds.find((o) => o !== hid && eng.state.heroes[o].x === tx && eng.state.heroes[o].y === ty);
        if (blocker && !eng.state.heroes[blocker].downed && hid !== humanIds[0]) cmd = { type: 'wait' };
      }
      const res = eng.handlePlayerCommand(hid, cmd, { confirm: true, expectedTurnId: eng.state.turnId });
      if (res.ok) changed = true;
      else if (eng.handlePlayerCommand(hid, { type: 'wait' }, { confirm: true }).ok) changed = true;
    }
    if (eng.tickBots(opts.tickClockMs ? { force: true, now: (clock += opts.tickClockMs) } : { force: true })) changed = true;

    opts.onTick?.(eng, ticks);
    const ms = performance.now() - s0;
    tickMsTotal += ms;
    maxTickMs = Math.max(maxTickMs, ms);

    if (!changed && eng.state.status === 'playing') {
      stalls++;
      stallRun++;
      longestStall = Math.max(longestStall, stallRun);
    } else stallRun = 0;

    const seen = new Set<string>();
    for (const h of eng.getAliveHeroes()) {
      const k = `${h.x},${h.y}`;
      if (seen.has(k)) overlaps++;
      seen.add(k);
    }
    for (const id of eng.state.heroOrder) {
      const h = eng.state.heroes[id];
      if (h.dead && !deadSeen.has(id)) {
        deadSeen.add(id);
        deaths++;
      }
      if (h.downed && !downedSeen.has(id)) {
        downs++;
        downedSeen.add(id);
      } else if (!h.downed && downedSeen.has(id)) {
        downedSeen.delete(id);
        if (!h.dead) revives++;
      }
    }
    yield;
  }

  return {
    seed: opts.seed,
    classes: opts.classes.join('+'),
    depth: eng.state.currentDepth,
    status: eng.state.status,
    ticks,
    stalls,
    longestStall,
    rejected,
    stuckRecoveries: stuck,
    downs,
    revives,
    deaths,
    overlaps,
    avgTickMs: Math.round((tickMsTotal / Math.max(1, ticks)) * 100) / 100,
    maxTickMs: Math.round(maxTickMs * 10) / 10,
    seconds: Math.round((Date.now() - t0) / 100) / 10,
    contributions: eng.state.contributions,
    cause: eng.state.causeOfDeath,
    log: eng.state.log.slice(-30).map((l) => l.text),
  };
}
