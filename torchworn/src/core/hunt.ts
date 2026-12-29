/**
 * Phase 6, stage 8 — The Hollow Hunt (PvPvE over 3–5 floors).
 *
 * Every team starts in its own room on floor 1 of one shared, seeded dungeon. Each floor that has anyone on it is
 * run by its own CoopEngine (PvP rules), so teams on the same floor meet, fight, hide and share its monsters; a
 * team takes the stairs together and is handed to the floor below (built from the same seed the first time anyone
 * arrives). The last floor holds a guardian carrying the Hollow Crown; whoever lifts it lights up for everyone on
 * that floor, the escape gates open, and the carrier must reach one alive. All engines share one MatchState.
 *
 * HuntEngine offers the server the same surface as CoopEngine; each player is sent their own floor's engine state,
 * filtered for their team (filterStateFor), plus the public match.
 */
import { bfs } from './arena';
import { CoopEngine, type CoopRosterEntry } from './coopEngine';
import { emptyStats, filterEventsFor, filterStateFor, normalizeComp, teamMembers, teamOf, type ViewerInfo } from './competitive';
import { createEnemyFromTemplate } from './content';
import type { CompSettings, CoopGameState, CoopRoomSettings, MatchState } from './coopTypes';
import { TileType, type DungeonFloor, type SimEvent } from './types';

type DepthEvent = SimEvent & { depth?: number };

export class HuntEngine {
  /** depth → the engine running that floor (only floors with heroes on them, plus floor 1 at the start). */
  readonly floors = new Map<number, CoopEngine>();
  private match: MatchState;
  private comp: CompSettings;
  private settings: CoopRoomSettings;
  private status: CoopGameState['status'] = 'playing';
  private ownRev = 0;
  private roomCode: string;
  private teamCount: number;
  private lastCrown: MatchState['crown'];

  constructor(roomCode: string, settings: CoopRoomSettings, roster: CoopRosterEntry[], saved?: CoopGameState) {
    this.roomCode = roomCode;
    if (saved?.huntDepths && saved.match) {
      this.settings = saved.settings;
      this.comp = normalizeComp('hollow_hunt', saved.settings.comp);
      this.match = saved.match;
      this.status = saved.status;
      for (const st of saved.huntDepths) {
        const e = CoopEngine.fromState(st);
        e.state.match = this.match;
        e.recomputeAllFOV();
        this.floors.set(e.state.currentDepth, e);
      }
      this.teamCount = this.match.teams.length;
      return;
    }
    const first = new CoopEngine(roomCode, settings, roster);
    this.settings = first.state.settings;
    this.comp = normalizeComp('hollow_hunt', this.settings.comp);
    this.match = first.state.match!;
    this.teamCount = this.match.teams.length;
    // no limit set: the hunt still ends (a generous 300 turns a floor)
    if (this.match.turnLimit <= 0) this.match.turnLimit = 300 * this.comp.floors;
    this.floors.set(1, first);
    if (this.comp.floors <= 1) this.setupFinale(first);
    this.refresh();
  }

  static fromState(saved: CoopGameState): HuntEngine {
    return new HuntEngine(saved.roomCode, saved.settings, [], saved);
  }

  private engines(): CoopEngine[] {
    return [...this.floors.values()];
  }

  /** Public summary for the server (seats, teams, match). Never sent to a player as-is. */
  get state(): CoopGameState {
    const list = this.engines();
    const base = list[0].state;
    const heroes: CoopGameState['heroes'] = {};
    const heroOrder: string[] = [];
    let turnId = 0;
    let rev = this.ownRev;
    for (const e of list) {
      for (const id of e.state.heroOrder) {
        heroes[id] = e.state.heroes[id];
        heroOrder.push(id);
      }
      turnId = Math.max(turnId, e.state.turnId);
      rev += e.state.stateRevision ?? 0;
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
      currentDepth: Math.max(...list.map((e) => e.state.currentDepth)),
    };
  }

  exportState(): CoopGameState {
    return { ...this.state, floors: {}, huntDepths: this.engines().map((e) => ({ ...e.exportState(), match: undefined })) };
  }

  drainEvents(): DepthEvent[] {
    const out: DepthEvent[] = [];
    for (const e of this.engines()) for (const ev of e.drainEvents()) out.push({ ...ev, depth: e.state.currentDepth });
    return out;
  }

  private engineOf(heroId: string): CoopEngine | undefined {
    return this.engines().find((e) => Boolean(e.state.heroes[heroId]));
  }

  setPlayerConnected(heroId: string, connected: boolean): void {
    this.engineOf(heroId)?.setPlayerConnected(heroId, connected);
  }

  /** #2693: the hero may have changed floor since, so every floor is asked. */
  tookAction(actionId: string): boolean {
    return this.engines().some((e) => e.tookAction(actionId));
  }

  handlePlayerCommand(
    heroId: string,
    command: Parameters<CoopEngine['handlePlayerCommand']>[1],
    opts: Parameters<CoopEngine['handlePlayerCommand']>[2] = {}
  ): ReturnType<CoopEngine['handlePlayerCommand']> {
    const e = this.engineOf(heroId);
    if (!e) return { ok: false, error: 'You are not in this hunt.', resolved: false };
    if (this.match.winnerTeam !== null) return { ok: false, error: 'The hunt is over.', resolved: false };
    const res = e.handlePlayerCommand(heroId, command, opts);
    if (res.ok && !res.duplicate) this.afterStep();
    return res;
  }

  orderFromPing(heroId: string, kind: Parameters<CoopEngine['orderFromPing']>[1], x: number, y: number): boolean {
    return this.engineOf(heroId)?.orderFromPing(heroId, kind, x, y) ?? false;
  }

  /** Each floor keeps its own round timer (the server's check sees an "exploring" summary). */
  forceResolveTimeout(): boolean {
    return false;
  }

  tickBots(opts: { now?: number; force?: boolean; intervalMs?: number } = {}): boolean {
    if (this.match.winnerTeam !== null) return false;
    const now = opts.now ?? Date.now();
    let changed = false;
    for (const e of this.engines()) {
      const st = e.state;
      if (st.heroOrder.length === 0) continue;
      if (st.turnMode === 'combat' && st.combatDeadline !== null && now >= st.combatDeadline) {
        if (e.forceResolveTimeout()) changed = true;
      } else if (e.tickBots({ ...opts, now })) changed = true;
    }
    if (this.afterStep()) changed = true;
    return changed;
  }

  /** Move teams that gathered at the stairs, settle standings and the end. */
  private afterStep(): boolean {
    let changed = false;
    for (const e of this.engines()) {
      for (const team of e.takePendingDescents()) {
        this.descend(e, team);
        changed = true;
      }
    }
    // a floor nobody is on any more is gone (the way up has caved in)
    for (const [d, e] of [...this.floors]) {
      if (e.state.heroOrder.length === 0 && this.floors.size > 1) this.floors.delete(d);
    }
    if (this.refresh()) changed = true;
    return changed;
  }

  private descend(from: CoopEngine, team: number): void {
    const depth = from.state.currentDepth + 1;
    if (depth > this.comp.floors) return;
    const ids = from.state.heroOrder.filter((id) => teamOf(from.state.heroes[id]) === team);
    let to = this.floors.get(depth);
    if (!to) {
      to = CoopEngine.forkToDepth(from, depth);
      to.state.match = this.match;
      to.recomputeAllFOV();
      this.floors.set(depth, to);
      if (depth === this.comp.floors) this.setupFinale(to);
    }
    to.admitHeroes(from.releaseHeroes(ids));
    this.ownRev++;
  }

  /** The last floor: no way further down, a guardian holding the crown in the far room, two sealed escape gates. */
  private setupFinale(e: CoopEngine): void {
    const floor = e.getFloor();
    for (const t of floor.tiles) if (t.type === TileType.StairsDown) t.type = TileType.Floor;
    const fromEntry = bfs(floor, floor.entrance);
    const centre = (r: DungeonFloor['rooms'][number]) => ({ x: r.x + Math.floor(r.w / 2), y: r.y + Math.floor(r.h / 2) });
    const rooms = floor.rooms
      .map((r) => ({ r, c: centre(r) }))
      .filter(({ c }) => fromEntry[c.y * floor.width + c.x] > 0)
      .sort((a, b) => fromEntry[b.c.y * floor.width + b.c.x] - fromEntry[a.c.y * floor.width + a.c.x]);
    const lair = rooms[0]?.c ?? floor.exit;
    // the floor's own boss guards it if there is one; otherwise a sovereign is called up
    let guardian = floor.enemies.find((en) => en.isBoss && en.hp > 0);
    if (!guardian) {
      guardian = createEnemyFromTemplate('mire_sovereign', e.huntAllocId(), lair.x, lair.y, this.settings.difficulty);
      const heroes = this.match.roster?.length ?? 4;
      guardian.maxHp = Math.round(guardian.maxHp * (0.55 + 0.12 * heroes));
      guardian.hp = guardian.maxHp;
      floor.enemies = floor.enemies.filter((en) => Math.max(Math.abs(en.x - lair.x), Math.abs(en.y - lair.y)) > 1);
      floor.enemies.push(guardian);
    }
    guardian.carriedItems = [];
    this.match.guardianId = guardian.id;
    // escape gates: two rooms far from the lair and from each other
    const fromLair = bfs(floor, { x: guardian.x, y: guardian.y });
    const far = rooms
      .map(({ c }) => c)
      .filter((c) => fromLair[c.y * floor.width + c.x] >= 10)
      .sort((a, b) => fromLair[b.y * floor.width + b.x] - fromLair[a.y * floor.width + a.x]);
    const gates: { x: number; y: number }[] = [];
    for (const c of far) {
      if (gates.length >= 2) break;
      if (gates.every((g) => Math.max(Math.abs(g.x - c.x), Math.abs(g.y - c.y)) >= 10)) gates.push(c);
    }
    if (gates.length === 0) gates.push(floor.entrance);
    this.match.extracts = gates.map((g) => ({ ...g, depth: floor.depth, open: false }));
    e.recomputeAllFOV();
  }

  /** Read standings across floors and settle the hunt once. Returns whether anything changed. */
  private refresh(): boolean {
    const m = this.match;
    let changed = false;
    // the crown's fortunes are public news on every floor (the floor where it happened has its own log line)
    if (m.crown && m.crown !== this.lastCrown) {
      const news: Record<string, string> = {
        loose: '👑 Far below, the guardian has fallen — the Hollow Crown lies loose!',
        carried: '👑 Someone has lifted the Hollow Crown — the escape gates are open!',
      };
      const finalDepth = this.comp.floors;
      if (this.lastCrown !== undefined && news[m.crown]) {
        for (const e of this.engines()) if (e.state.currentDepth !== finalDepth) e.announce(news[m.crown], 'boss');
      }
      this.lastCrown = m.crown;
      changed = true;
    }
    if (m.winnerTeam === null) {
      const all = this.engines();
      for (const t of m.teams) {
        const members = all.flatMap((e) => teamMembers(e.state, t.id));
        t.size = members.length;
        t.standing = members.filter((h) => !h.dead && !h.eliminated).length;
        t.depth = Math.max(t.depth ?? 1, ...members.map((h) => h.deepestFloor ?? 1));
        if (t.outTurn === null && members.length > 0 && t.standing === 0 && !members.some((h) => h.downed)) {
          t.outTurn = Math.max(...all.map((e) => e.state.turnId));
          m.outOrder.push(t.id);
          changed = true;
        }
      }
      const left = m.teams.filter((t) => t.outTurn === null);
      const turn = Math.max(...all.map((e) => e.state.turnId));
      if (this.teamCount > 1 && left.length === 1) this.end(left[0].id, `${this.label(left[0].id)} is the last party standing.`, turn);
      else if (left.length === 0) this.end(-1, 'Every party fell — the Hollow keeps its crown. A draw.', turn);
      else if (m.turnLimit > 0 && turn >= m.turnLimit) this.endOnPoints(turn);
    }
    if (m.winnerTeam !== null && this.status === 'playing') {
      this.status = 'victory';
      for (const e of this.engines()) e.concludeMatch();
      changed = true;
    }
    if (changed) this.ownRev++;
    return changed;
  }

  /** Time: depth reached, the crown (held counts most), rivals defeated, the guardian's fall. */
  private points(team: number): number {
    const m = this.match;
    const ids = (m.roster ?? []).filter((r) => r.team === team).map((r) => r.id);
    let pts = (m.teams.find((t) => t.id === team)?.depth ?? 1) * 100;
    if (m.relics.some((r) => r.ultimate && r.carrierId && ids.includes(r.carrierId))) pts += 500;
    for (const id of ids) pts += (m.stats[id]?.rivalsDefeated ?? 0) * 60 + (m.stats[id]?.objectives ?? 0) * 80;
    return pts;
  }

  private endOnPoints(turn: number): void {
    const scored = this.match.teams.map((t) => ({ t, pts: this.points(t.id) })).sort((a, b) => b.pts - a.pts);
    for (const s of scored) s.t.score = s.pts;
    const tie = scored.length > 1 && scored[0].pts === scored[1].pts;
    this.end(tie ? -1 : scored[0].t.id, tie ? 'Time! The hunt ends level — a draw.' : `Time! ${this.label(scored[0].t.id)} leads the hunt.`, turn);
  }

  private end(winner: number, reason: string, turn: number): void {
    const m = this.match;
    if (m.winnerTeam !== null) return;
    m.winnerTeam = winner;
    m.endReason = reason;
    m.endedTurn = turn;
    for (const e of this.engines()) e.announce(`🏁 ${reason}`, 'boss');
  }

  private label(team: number): string {
    const t = this.match.teams.find((x) => x.id === team);
    if (t?.name) return `Team ${t.name}`;
    return this.match.roster?.find((r) => r.team === team)?.name ?? `Party ${team + 1}`;
  }

  /** The state one viewer gets: the engine of their own floor, filtered for their team, with the shared match. */
  viewFor(viewer: ViewerInfo): { state: CoopGameState; depth: number } {
    const e = (viewer.playerId && this.engineOf(viewer.playerId)) || this.engines()[0];
    const st = { ...e.state, match: this.match, settings: this.settings };
    return { state: filterStateFor(st, viewer), depth: e.state.currentDepth };
  }
}

/** Per-viewer packet pieces from a saved/exported hunt (the server works from packets). */
export function huntViewFor(state: CoopGameState, viewer: ViewerInfo): CoopGameState {
  const floors = state.huntDepths ?? [];
  const own = (viewer.playerId && floors.find((f) => f.heroes[viewer.playerId!])) || floors[0];
  if (!own) return { ...state, huntDepths: undefined, rngState: 0 };
  return filterStateFor({ ...own, match: state.match, settings: state.settings, huntDepths: undefined }, viewer);
}

export function huntEventsFor(events: SimEvent[], state: CoopGameState, viewer: ViewerInfo): SimEvent[] {
  const floors = state.huntDepths ?? [];
  const own = (viewer.playerId && floors.find((f) => f.heroes[viewer.playerId!])) || floors[0];
  if (!own) return [];
  const mine = (events as DepthEvent[]).filter((e) => (e.depth ?? own.currentDepth) === own.currentDepth).map(({ depth: _d, ...e }) => e as SimEvent);
  return filterEventsFor(mine, { ...own, match: state.match, settings: state.settings }, viewer);
}

