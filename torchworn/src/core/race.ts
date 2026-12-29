/**
 * Phase 6, stage 6 — Race to the Depths.
 *
 * Every team delves its own copy of the same seeded dungeon: one ordinary co-op engine per team ("lane"), all
 * built from the same seed and scaled for the same party size, so the floors, monsters and loot match. No team can
 * touch another. Rivals learn only public progress (floor reached, cleared, fallen) — never positions or maps.
 *
 * RaceEngine offers the server the same surface as CoopEngine (state, commands, bots, timers, saves). Its `state`
 * is a public summary; each player's packet is their own lane plus the public match (see laneViewFor).
 */
import { CoopEngine, type CoopRosterEntry } from './coopEngine';
import { dealTeams, emptyStats, filterStateFor, newMatch, normalizeComp } from './competitive';
import type { CompSettings, CoopGameState, CoopRoomSettings, MatchState, TeamInfo } from './coopTypes';
import type { SimEvent } from './types';

/** After the first team clears in a fewest-turns race, the others get this long (wall clock) to finish. */
export const RACE_GRACE_MS = 5 * 60_000;
/** With no turn limit set, a race still ends: this many turns per floor. */
export const RACE_TURNS_PER_FLOOR = 350;
/** A copy nobody is playing (every hero a disconnected human) is given up after this long. */
export const RACE_ABANDON_MS = 3 * 60_000;

export type LaneEvent = SimEvent & { lane?: number };

export class RaceEngine {
  readonly lanes: CoopEngine[];
  /** lane index → team id */
  readonly laneTeams: number[];
  private settings: CoopRoomSettings;
  private match: MatchState;
  private comp: CompSettings;
  private status: CoopGameState['status'] = 'playing';
  private ownRev = 0;
  private finishSeq = 0;
  private graceUntil: number | null = null;
  private roomCode: string;
  /** lane → [turnId, wall-clock time it last changed] */
  /** Per copy: when it was first seen with nobody playing it (null while someone is). */
  private emptySince: (number | null)[] = [];

  constructor(roomCode: string, settings: CoopRoomSettings, roster: CoopRosterEntry[], saved?: CoopGameState) {
    this.roomCode = roomCode;
    this.settings = settings;
    this.comp = normalizeComp('race', settings.comp);
    if (saved?.raceLanes && saved.match) {
      this.lanes = saved.raceLanes.map((l) => CoopEngine.fromState(l));
      this.laneTeams = this.lanes.map((l) => l.state.heroes[l.state.heroOrder[0]]?.team ?? 0);
      this.match = saved.match;
      this.status = saved.status;
      this.finishSeq = Math.max(0, ...this.match.teams.map((t) => t.finishOrder ?? 0));
      return;
    }
    const seats = roster.slice(0, 4);
    const teamIds = dealTeams(seats, this.comp);
    const teams = [...new Set(teamIds)].sort((a, b) => a - b);
    const biggest = Math.max(...teams.map((t) => teamIds.filter((x) => x === t).length));
    const timer = settings.turnTimerSec > 0 ? Math.max(10, Math.min(60, settings.turnTimerSec)) : 25;
    const laneSettings: CoopRoomSettings = {
      ...settings,
      mode: 'coop',
      comp: undefined,
      maxDepth: this.comp.floors,
      hardcore: false,
      bossRush: false,
      turnTimerSec: timer,
      scaleParty: biggest,
    };
    this.laneTeams = teams;
    this.lanes = teams.map((t) => {
      const eng = new CoopEngine(roomCode, laneSettings, seats.filter((_, i) => teamIds[i] === t));
      for (const id of eng.state.heroOrder) eng.state.heroes[id].team = t;
      return eng;
    });
    this.match = newMatch('race', teamIds, this.comp);
    this.match.turnLimit = this.turnCap();
    this.match.roster = this.lanes.flatMap((l) =>
      l.state.heroOrder.map((id) => ({ id, name: l.state.heroes[id].playerName, team: l.state.heroes[id].team ?? 0 }))
    );
    for (const t of this.match.teams) {
      t.depth = 1;
      t.depthTurn = 0;
      t.turns = 0;
      t.bosses = 0;
      t.raceStatus = 'delving';
    }
    const goal = this.comp.raceWin === 'turns' ? 'Fewest turns to clear wins' : 'First party to clear wins';
    const limit = ` Turn limit ${this.turnCap()}.`;
    for (const lane of this.lanes) {
      lane.announce(`🏁 Race to the Depths: ${this.lanes.length} parties, ${this.comp.floors} floors, the same dungeon. ${goal}.${limit}`, 'boss');
    }
    this.refresh(Date.now());
  }

  static fromState(saved: CoopGameState): RaceEngine {
    return new RaceEngine(saved.roomCode, saved.settings, [], saved);
  }

  /** Public summary: every hero (for seats and teams), the match, no maps. Never sent as-is to a player. */
  get state(): CoopGameState {
    const base = this.lanes[0].state;
    const heroes: CoopGameState['heroes'] = {};
    const heroOrder: string[] = [];
    let turnId = 0;
    let rev = this.ownRev;
    for (const lane of this.lanes) {
      for (const id of lane.state.heroOrder) {
        heroes[id] = lane.state.heroes[id];
        heroOrder.push(id);
      }
      turnId += lane.state.turnId;
      rev += lane.state.stateRevision ?? 0;
    }
    return {
      ...base,
      roomCode: this.roomCode,
      settings: this.settings,
      heroes,
      heroOrder,
      intents: {},
      turnMode: 'exploration',
      combatDeadline: null,
      turnId,
      stateRevision: rev,
      status: this.status,
      match: this.match,
    };
  }

  exportState(): CoopGameState {
    return { ...this.state, floors: {}, raceLanes: this.lanes.map((l) => l.exportState()) };
  }

  drainEvents(): LaneEvent[] {
    const out: LaneEvent[] = [];
    this.lanes.forEach((l, i) => {
      for (const e of l.drainEvents()) out.push({ ...e, lane: i });
    });
    return out;
  }

  private laneOf(heroId: string): number {
    return this.lanes.findIndex((l) => Boolean(l.state.heroes[heroId]));
  }

  private teamInfo(lane: number): TeamInfo | undefined {
    return this.match.teams.find((t) => t.id === this.laneTeams[lane]);
  }

  private laneOpen(lane: number): boolean {
    return this.match.winnerTeam === null && this.teamInfo(lane)?.raceStatus === 'delving';
  }

  setPlayerConnected(heroId: string, connected: boolean): void {
    const i = this.laneOf(heroId);
    if (i >= 0) this.lanes[i].setPlayerConnected(heroId, connected);
  }

  /** #2693: whichever lane it was sent to. */
  tookAction(actionId: string): boolean {
    return this.lanes.some((l) => l.tookAction(actionId));
  }

  handlePlayerCommand(
    heroId: string,
    command: Parameters<CoopEngine['handlePlayerCommand']>[1],
    opts: Parameters<CoopEngine['handlePlayerCommand']>[2] = {}
  ): ReturnType<CoopEngine['handlePlayerCommand']> {
    const i = this.laneOf(heroId);
    if (i < 0) return { ok: false, error: 'You are not in this race.', resolved: false };
    if (!this.laneOpen(i)) {
      return { ok: false, error: this.match.winnerTeam !== null ? 'The race is over.' : 'Your run is over — watch the others finish.', resolved: false };
    }
    const res = this.lanes[i].handlePlayerCommand(heroId, command, opts);
    if (res.ok && !res.duplicate) this.refresh(Date.now());
    return res;
  }

  orderFromPing(heroId: string, kind: Parameters<CoopEngine['orderFromPing']>[1], x: number, y: number): boolean {
    const i = this.laneOf(heroId);
    return i >= 0 && this.laneOpen(i) ? this.lanes[i].orderFromPing(heroId, kind, x, y) : false;
  }

  /** Timers are per lane: the server's own combat-deadline check never fires (the summary is always "exploring"). */
  forceResolveTimeout(): boolean {
    return false;
  }

  tickBots(opts: { now?: number; force?: boolean; intervalMs?: number } = {}): boolean {
    const now = opts.now ?? Date.now();
    let changed = false;
    this.lanes.forEach((lane, i) => {
      if (!this.laneOpen(i)) return;
      const st = lane.state;
      if (st.turnMode === 'combat' && st.combatDeadline !== null && now >= st.combatDeadline) {
        if (lane.forceResolveTimeout()) changed = true;
      } else if (lane.tickBots({ ...opts, now })) changed = true;
    });
    if (this.refresh(now)) changed = true;
    return changed;
  }

  private announceAll(text: string, except?: number): void {
    this.lanes.forEach((l, i) => i !== except && l.announce(text, 'info'));
  }

  private label(team: number): string {
    const t = this.match.teams.find((x) => x.id === team);
    if (t?.name) return `Team ${t.name}`;
    const lane = this.lanes[this.laneTeams.indexOf(team)];
    const first = lane?.state.heroes[lane.state.heroOrder[0]];
    return first?.playerName ?? `Party ${team + 1}`;
  }

  /** Read each lane's progress into the public match; settle the race once. Returns whether anything changed. */
  private refresh(now: number): boolean {
    if (this.match.winnerTeam !== null) return false;
    let changed = false;
    this.lanes.forEach((lane, i) => {
      const t = this.teamInfo(i);
      if (!t) return;
      const st = lane.state;
      const living = st.heroOrder.map((id) => st.heroes[id]).filter((h) => h && !h.dead);
      t.size = st.heroOrder.length;
      t.standing = living.length;
      if (t.raceStatus !== 'delving') return;
      if (st.currentDepth > (t.depth ?? 1)) {
        t.depth = st.currentDepth;
        t.depthTurn = st.turnId;
        changed = true;
        this.announceAll(`🏁 ${this.label(t.id)} reached floor ${st.currentDepth}.`, i);
      }
      t.turns = st.turnId;
      t.bosses = Object.values(st.floors).filter((f) => f?.bossDefeated).length;
      for (const id of st.heroOrder) {
        const h = st.heroes[id];
        const s = (this.match.stats[id] ??= emptyStats());
        s.monstersDefeated = h.kills;
        s.damageTaken = h.damageTaken ?? 0;
        s.survivedTurns = st.turnId;
        s.objectives = (t.depth ?? 1) - 1 + (t.bosses ?? 0);
      }
      if (st.status === 'victory') {
        t.raceStatus = 'cleared';
        t.finishOrder = ++this.finishSeq;
        changed = true;
        for (const id of st.heroOrder) this.match.stats[id].objectives += 3;
        lane.announce(`🏆 Your party cleared all ${this.comp.floors} floors in ${st.turnId} turns!`, 'boss');
        this.announceAll(`🏁 ${this.label(t.id)} cleared the dungeon in ${st.turnId} turns!`, i);
        if (this.comp.raceWin === 'turns' && this.graceUntil === null) this.graceUntil = now + RACE_GRACE_MS;
      } else if (st.status === 'dead') {
        t.raceStatus = 'fallen';
        t.outTurn = st.turnId;
        this.match.outOrder.push(t.id);
        changed = true;
        this.announceAll(`☠️ ${this.label(t.id)} fell on floor ${st.currentDepth}.`, i);
      } else if (st.turnId >= this.turnCap()) {
        t.raceStatus = 'timeout';
        changed = true;
        lane.announce(`⏳ Turn limit reached on floor ${st.currentDepth}.`, 'danger');
      } else if (this.abandoned(i, now)) {
        t.raceStatus = 'timeout';
        changed = true;
        this.announceAll(`🏁 ${this.label(t.id)} left the race.`, i);
      }
      t.score = (t.depth ?? 1) * 100 + (t.raceStatus === 'cleared' ? 1000 : 0);
    });
    // fewest turns: a party still going that has already used more turns than the best clear cannot win
    const best = this.bestClear();
    if (this.comp.raceWin === 'turns' && best) {
      for (const t of this.match.teams) {
        const late = (t.turns ?? 0) > (best.turns ?? 0) || (this.graceUntil !== null && now >= this.graceUntil);
        if (t.raceStatus === 'delving' && late) {
          t.raceStatus = 'timeout';
          changed = true;
        }
      }
    }
    this.decide(now);
    if (changed) this.ownRev++;
    return changed;
  }

  private turnCap(): number {
    return this.comp.matchTurns > 0 ? this.comp.matchTurns : RACE_TURNS_PER_FLOOR * this.comp.floors;
  }

  private abandoned(lane: number, now: number): boolean {
    const st = this.lanes[lane].state;
    // counted from when they left, not from the last turn: with a foe in view the engine keeps playing an absent hero's
    // turns, and those must not keep the copy open
    if (st.heroOrder.some((id) => st.heroes[id].isBot || st.heroes[id].connected)) {
      this.emptySince[lane] = null;
      return false;
    }
    const since = (this.emptySince[lane] ??= now);
    return now - since >= RACE_ABANDON_MS;
  }

  private bestClear(): TeamInfo | undefined {
    return this.match.teams
      .filter((t) => t.raceStatus === 'cleared')
      .sort((a, b) => (a.turns ?? 0) - (b.turns ?? 0) || (a.finishOrder ?? 0) - (b.finishOrder ?? 0))[0];
  }

  private decide(now: number): void {
    const m = this.match;
    if (m.winnerTeam !== null) return;
    const open = m.teams.filter((t) => t.raceStatus === 'delving');
    const cleared = m.teams.filter((t) => t.raceStatus === 'cleared');
    if (this.comp.raceWin === 'first' && cleared.length) {
      const first = cleared.sort((a, b) => (a.finishOrder ?? 0) - (b.finishOrder ?? 0))[0];
      return this.end(first.id, `${this.label(first.id)} cleared the dungeon first.`, now);
    }
    if (open.length) return;
    if (cleared.length) {
      const sorted = [...cleared].sort((a, b) => (a.turns ?? 0) - (b.turns ?? 0));
      if (sorted.length > 1 && sorted[0].turns === sorted[1].turns) return this.end(-1, `A dead heat — cleared in ${sorted[0].turns} turns each.`, now);
      return this.end(sorted[0].id, `${this.label(sorted[0].id)} cleared it in the fewest turns (${sorted[0].turns}).`, now);
    }
    // nobody cleared: the deepest party wins, earliest to get there breaks a tie, survivors beat the fallen
    const rank = [...m.teams].sort(
      (a, b) =>
        (b.depth ?? 1) - (a.depth ?? 1) ||
        Number(a.raceStatus === 'fallen') - Number(b.raceStatus === 'fallen') ||
        (a.depthTurn ?? 0) - (b.depthTurn ?? 0)
    );
    const [a, b] = rank;
    const tie =
      b && a.depth === b.depth && (a.raceStatus === 'fallen') === (b.raceStatus === 'fallen') && a.depthTurn === b.depthTurn;
    if (tie) return this.end(-1, `Nobody cleared it, and the deepest parties are level — a draw.`, now);
    this.end(a.id, `Nobody cleared it — ${this.label(a.id)} got deepest (floor ${a.depth}).`, now);
  }

  private end(winner: number, reason: string, _now: number): void {
    const m = this.match;
    m.winnerTeam = winner;
    m.endReason = reason;
    m.endedTurn = Math.max(...this.lanes.map((l) => l.state.turnId));
    m.resolved = true;
    this.status = 'victory';
    this.ownRev++;
    for (const lane of this.lanes) lane.announce(`🏁 ${reason}`, 'boss');
  }

}

/** Which copy of the dungeon a viewer watches: their own party's, or (spectators) the first. */
function laneIndex(state: CoopGameState, playerId: string | null): number {
  const lanes = state.raceLanes ?? [];
  const i = playerId ? lanes.findIndex((l) => Boolean(l.heroes[playerId])) : -1;
  return i >= 0 ? i : 0;
}

/** The state one player gets in a race: their own lane plus the public match — never another party's dungeon. */
export function raceViewFor(state: CoopGameState, playerId: string | null): CoopGameState {
  const lane = state.raceLanes?.[laneIndex(state, playerId)];
  if (!lane) return { ...state, raceLanes: undefined, rngState: 0 };
  const view = { ...lane, settings: state.settings, match: state.match, status: lane.status, raceLanes: undefined, rngState: 0, diagnostics: [] };
  // A seatless spectator is subject to the same policy as other competitive modes.
  return playerId === null ? filterStateFor(view, { playerId: null }) : view;
}

export function raceEventsFor(events: SimEvent[], state: CoopGameState, playerId: string | null): SimEvent[] {
  if (playerId === null && state.settings.comp?.spectate !== 'open' && state.match?.winnerTeam === null) return [];
  const mine = laneIndex(state, playerId);
  return (events as LaneEvent[]).filter((e) => (e.lane ?? 0) === mine).map(({ lane: _lane, ...e }) => e as SimEvent);
}
