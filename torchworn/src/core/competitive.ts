/**
 * Phase 6: competitive play. Modes, teams and hostility, who can see whom, and the per-player view of the
 * authoritative state (a client is only ever sent what its team may legitimately know).
 *
 * Co-op stays the default: with no `settings.mode` (or 'coop') every helper here answers as before — one team,
 * nobody hostile, the full state to everyone.
 */
import { RELIC_GLOW_VALUE } from './relicRush';
import { isLit } from './actions/delve';
import { shadowcastTiles } from './fov';
import type {
  CompHeroStats,
  CompSettings,
  CoopGameState,
  CoopHero,
  CoopRoomSettings,
  GameMode,
  MatchState,
  TeamInfo,
} from './coopTypes';
import { TileType, type DungeonFloor, type SimEvent, type TileCell } from './types';

export const TEAM_COLORS = ['#38bdf8', '#f87171', '#4ade80', '#facc15'];
export const TEAM_NAMES = ['Azure', 'Crimson', 'Verdant', 'Gilded'];

/** How far a lit torch gives you away (line of sight still needed). */
export const TORCH_REVEAL = 12;
/** A doused hero is only noticed this close, unless they stand in a sconce's glow. */
export const DOUSED_REVEAL = 2;
/** Sight radius with the torch doused. */
export const DOUSED_SIGHT = 4;
/** Exploration slack: no hero may be more than this many turns ahead of the slowest rival (fair pacing). */
/** Lampbearer's Shield of Light against rivals (§10 balance: no near-unlimited barrier in a duel). */
export const PVP_SHIELD_MULT = 0.5;
/** Outside the arena, a rival this close (and seen) starts a turn-based round. */
export const RIVAL_COMBAT_RANGE = 7;
export const PACE_SLACK = 3;

export interface ModeMeta {
  id: GameMode;
  name: string;
  icon: string;
  blurb: string;
  /** Takes part in hostile play (heroes of other teams can be attacked). */
  pvp: boolean;
  preset: CompSettings;
  /** Settings the lobby shows for the mode. */
  shows: (keyof CompSettings)[];
}

const BASE: CompSettings = {
  layout: 'teams',
  teamCount: 2,
  friendlyFire: false,
  botSkill: 'skilled',
  matchTurns: 0,
  floors: 3,
  revive: 'downed',
  spectate: 'team',
  kit: 'class',
};

export const MODE_META: Record<GameMode, ModeMeta> = {
  coop: {
    id: 'coop',
    name: 'Expedition',
    icon: '🔥',
    blurb: 'The cooperative descent: one party, one dungeon.',
    pvp: false,
    preset: BASE,
    shows: [],
  },
  crucible: {
    id: 'crucible',
    name: 'The Crucible',
    icon: '⚔️',
    blurb: 'A compact arena. Even kits, pillars and hazards. Last team standing wins.',
    pvp: true,
    preset: { ...BASE, matchTurns: 150, revive: 'out', kit: 'even' },
    shows: ['layout', 'teamCount', 'friendlyFire', 'botSkill', 'matchTurns', 'revive', 'kit', 'spectate'],
  },
  race: {
    id: 'race',
    name: 'Race to the Depths',
    icon: '🏁',
    blurb: 'Every party gets the same dungeon in its own copy. First to clear it wins — no fighting each other.',
    pvp: false,
    preset: { ...BASE, floors: 3, matchTurns: 0, revive: 'downed' },
    shows: ['layout', 'teamCount', 'floors', 'raceWin', 'matchTurns'],
  },
  relic_rush: {
    id: 'relic_rush',
    name: 'Relic Rush',
    icon: '💎',
    blurb: 'Relics are scattered through one shared floor. Carry them out through an extraction gate; most value wins.',
    pvp: true,
    preset: { ...BASE, matchTurns: 260, revive: 'downed' },
    shows: ['layout', 'teamCount', 'friendlyFire', 'botSkill', 'matchTurns', 'revive', 'spectate'],
  },
  hollow_hunt: {
    id: 'hollow_hunt',
    name: 'The Hollow Hunt',
    icon: '👑',
    blurb: 'Rival parties delve the same dungeon. Slay the guardian, take the Hollow Crown, and get it out alive.',
    pvp: true,
    preset: { ...BASE, floors: 3, matchTurns: 0, revive: 'downed' },
    shows: ['layout', 'teamCount', 'friendlyFire', 'botSkill', 'floors', 'matchTurns', 'revive', 'spectate'],
  },
  last_flame: {
    id: 'last_flame',
    name: 'The Last Flame',
    icon: '🕯️',
    blurb: 'Darkness eats the dungeon from the edges in. Stay in the light; the last team standing wins.',
    pvp: true,
    preset: { ...BASE, matchTurns: 0, revive: 'out' },
    shows: ['layout', 'teamCount', 'friendlyFire', 'botSkill', 'revive', 'spectate'],
  },
};

export function modeOf(settings: Pick<CoopRoomSettings, 'mode'> | undefined): GameMode {
  const m = settings?.mode;
  return m && m in MODE_META ? m : 'coop';
}

export function isCompetitiveSettings(settings: Pick<CoopRoomSettings, 'mode'> | undefined): boolean {
  return modeOf(settings) !== 'coop';
}

export function isCompetitive(state: Pick<CoopGameState, 'settings'>): boolean {
  return isCompetitiveSettings(state.settings);
}

/** Modes where rival heroes may strike each other. */
export function isPvp(state: Pick<CoopGameState, 'settings'>): boolean {
  return MODE_META[modeOf(state.settings)].pvp;
}

/** Fill in and clamp competitive settings for a mode (the server never trusts the lobby's numbers). */
export function normalizeComp(mode: GameMode, partial: Partial<CompSettings> | undefined): CompSettings {
  const preset = MODE_META[mode].preset;
  const p = partial ?? {};
  const pick = <T>(v: unknown, ok: readonly T[], d: T): T => (ok.includes(v as T) ? (v as T) : d);
  const int = (v: unknown, lo: number, hi: number, d: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : d;
  return {
    layout: pick(p.layout, ['ffa', 'teams'] as const, preset.layout),
    teamCount: int(p.teamCount, 2, 4, preset.teamCount),
    friendlyFire: typeof p.friendlyFire === 'boolean' ? p.friendlyFire : preset.friendlyFire,
    botSkill: pick(p.botSkill, ['novice', 'skilled', 'veteran'] as const, preset.botSkill),
    matchTurns: p.matchTurns === 0 ? 0 : int(p.matchTurns, 60, 2000, preset.matchTurns),
    floors: int(p.floors, 3, 5, preset.floors),
    revive: pick(p.revive, ['downed', 'out'] as const, preset.revive),
    spectate: pick(p.spectate, ['team', 'open'] as const, preset.spectate),
    kit: pick(p.kit, ['class', 'even'] as const, preset.kit),
    raceWin: pick(p.raceWin, ['first', 'turns'] as const, preset.raceWin ?? 'first'),
  };
}

/** Team per roster seat: free-for-all gives everyone their own; teams deal seats round-robin (1v1, 2v2, 2v2v...). */
export function assignTeams(count: number, comp: CompSettings): number[] {
  if (comp.layout === 'ffa') return Array.from({ length: count }, (_, i) => i);
  const teams = Math.max(2, Math.min(comp.teamCount, count));
  return Array.from({ length: count }, (_, i) => i % teams);
}

export function teamOf(h: Pick<CoopHero, 'team'> | undefined): number {
  return h?.team ?? 0;
}

/** Are these two heroes enemies in this match? Never in co-op, never yourself. */
export function hostile(state: Pick<CoopGameState, 'settings'>, a: CoopHero | undefined, b: CoopHero | undefined): boolean {
  if (!a || !b || a.id === b.id) return false;
  if (!isCompetitive(state)) return false;
  return teamOf(a) !== teamOf(b);
}

export function emptyStats(): CompHeroStats {
  return {
    rivalsDefeated: 0,
    monstersDefeated: 0,
    damageToRivals: 0,
    damageFromRivals: 0,
    damageTaken: 0,
    healing: 0,
    rescues: 0,
    relicsFound: 0,
    relicValueExtracted: 0,
    objectives: 0,
    survivedTurns: 0,
  };
}

export function stat(state: CoopGameState, heroId: string, key: keyof CompHeroStats, n = 1): void {
  const m = state.match;
  if (!m) return;
  const s = (m.stats[heroId] ??= emptyStats());
  s[key] += n;
}

export function newMatch(mode: GameMode, teamIds: number[], comp: CompSettings): MatchState {
  const ids = [...new Set(teamIds)].sort((a, b) => a - b);
  const teams: TeamInfo[] = ids.map((id) => ({
    id,
    name: comp.layout === 'ffa' ? '' : TEAM_NAMES[id % TEAM_NAMES.length],
    color: TEAM_COLORS[id % TEAM_COLORS.length],
    score: 0,
    outTurn: null,
  }));
  return {
    mode,
    teams,
    winnerTeam: null,
    endedTurn: null,
    endReason: '',
    outOrder: [],
    stats: {},
    explored: {},
    relics: [],
    extracts: [],
    turnLimit: comp.matchTurns,
    resolved: false,
  };
}

/**
 * Teams for a roster: chosen teams first and anyone left on Auto joins the smallest team; with no choices (or
 * everyone on one side) players are dealt out by the layout.
 */
export function dealTeams(roster: { team?: number }[], comp: CompSettings): number[] {
  const dealt = assignTeams(roster.length, comp);
  if (comp.layout !== 'teams' || !roster.some((m) => typeof m.team === 'number')) return dealt;
  const count = new Array(Math.max(2, comp.teamCount)).fill(0);
  const pick = roster.map((m) => (typeof m.team === 'number' && m.team >= 0 && m.team < count.length ? m.team : -1));
  pick.forEach((t) => t >= 0 && count[t]++);
  const ids = pick.map((t) => {
    if (t >= 0) return t;
    const small = count.indexOf(Math.min(...count));
    count[small]++;
    return small;
  });
  return new Set(ids).size < 2 ? dealt : ids;
}

/** Members of a team (any state). */
export function teamMembers(state: CoopGameState, team: number): CoopHero[] {
  return state.heroOrder.map((id) => state.heroes[id]).filter((h): h is CoopHero => Boolean(h) && teamOf(h) === team);
}

/** A team is in the match while one member stands (downed members alone cannot get each other up). */
export function teamStanding(state: CoopGameState, team: number): boolean {
  return teamMembers(state, team).some((h) => !h.dead && !h.downed && !h.eliminated);
}

/** Sight radius for a hero in a competitive match (dousing the torch trades sight for stealth). */
export function sightRadius(h: CoopHero, base: number): number {
  return h.torch === 'doused' ? Math.min(base, DOUSED_SIGHT) : base;
}

/**
 * Which teams can see each hero right now. A rival is seen when it is in your line of sight AND close enough for
 * how it is lit: a lit torch carries to TORCH_REVEAL, a doused one only DOUSED_REVEAL (or anywhere in a sconce's
 * glow), invisibility only when adjacent. Your own team always sees you. Pure rules, no randomness, so the UI can
 * explain them.
 */
/** Teams that can see one source now. With no precomputed LOS, only nearby eligible viewers
 * are shadowcast. This is used when a cosmetic event is emitted during an action. */
export function actorSightings(
  state: CoopGameState,
  floor: DungeonFloor,
  targetId: string,
  los?: Record<string, Set<number>>
): number[] {
  const target = state.heroes[targetId];
  if (!target) return [];
  const seenBy = new Set<number>([teamOf(target)]);
  const glow = (state.match?.relics ?? []).filter((r) => r.carrierId === target.id).reduce((s, r) => s + r.value, 0) >= RELIC_GLOW_VALUE;
  if (!target.dead && glow) for (const t of state.match?.teams ?? []) seenBy.add(t.id);
  if (!target.dead) {
    const idx = target.y * floor.width + target.x;
    const invisible = target.statuses?.some((s) => s.kind === 'invisibility');
    const range = invisible ? 1 : target.torch === 'doused' && !isLit(floor, target.x, target.y) ? DOUSED_REVEAL : TORCH_REVEAL;
    for (const id of state.heroOrder) {
      const viewer = state.heroes[id];
      if (!viewer || viewer.dead || viewer.eliminated || teamOf(viewer) === teamOf(target)) continue;
      if (seenBy.has(teamOf(viewer))) continue;
      const d = Math.max(Math.abs(viewer.x - target.x), Math.abs(viewer.y - target.y));
      if (d > range) continue;
      if (d <= 1 || (los ? los[viewer.id]?.has(idx) : shadowcastTiles(floor, viewer.x, viewer.y, TORCH_REVEAL).has(idx))) seenBy.add(teamOf(viewer));
    }
  }
  return [...seenBy];
}

export function computeSightings(
  state: CoopGameState,
  floor: DungeonFloor,
  los: Record<string, Set<number>>
): Record<string, number[]> {
  const out: Record<string, number[]> = {};
  for (const id of state.heroOrder) if (state.heroes[id]) out[id] = actorSightings(state, floor, id, los);
  return out;
}

/** Long line-of-sight sets for every standing hero (the torch-reveal range). */
export function longSight(state: CoopGameState, floor: DungeonFloor): Record<string, Set<number>> {
  const los: Record<string, Set<number>> = {};
  for (const id of state.heroOrder) {
    const h = state.heroes[id];
    if (!h || h.dead || h.eliminated) continue;
    los[id] = shadowcastTiles(floor, h.x, h.y, TORCH_REVEAL);
  }
  return los;
}

/** Union of the tiles a team sees this turn. */
export function teamVision(state: CoopGameState, team: number): Set<number> {
  const out = new Set<number>();
  for (const h of teamMembers(state, team)) {
    if (h.dead || h.eliminated) continue;
    for (const i of state.visibleByHero[h.id] ?? []) out.add(i);
  }
  return out;
}

/** Is hero `targetId` visible to `team` (per the engine's last sightings)? */
export function seenByTeam(state: CoopGameState, targetId: string, team: number): boolean {
  const h = state.heroes[targetId];
  if (!h) return false;
  if (teamOf(h) === team) return true;
  return (state.match?.seen?.[targetId] ?? []).includes(team);
}

export interface ViewerInfo {
  /** The viewer's player id (null = a room spectator who holds no seat). */
  playerId: string | null;
}

/** The team a viewer reads the match as; null = an outside spectator. */
export function viewerTeam(state: CoopGameState, viewer: ViewerInfo): number | null {
  if (!viewer.playerId) return null;
  const h = state.heroes[viewer.playerId];
  return h ? teamOf(h) : null;
}

/**
 * The state a client may see. In co-op this is the state itself. In a competitive match it strips:
 *  - rival heroes your team cannot see (and the private parts of those it can: pack, choices, bot thoughts),
 *  - rival intents (no peeking at uncommitted actions), rival vision sets and orders,
 *  - tiles your team never explored, monsters and items outside your sight, other floors,
 *  - log lines and alerts meant for other teams, the RNG state, and other teams' explored maps.
 * Outside spectators get the full picture only when the match allows it ('open'), otherwise a fog-only view.
 */
export function filterStateFor(state: CoopGameState, viewer: ViewerInfo): CoopGameState {
  const out = filterCore(state, viewer);
  // A seatless observer in a team-only match has no permitted perspective. Do not send the floor at all:
  // visibility flags alone would still disclose tile types, room geometry, stairs and hidden objects.
  if (isCompetitive(state) && state.match && viewerTeam(state, viewer) === null &&
      state.settings.comp?.spectate !== 'open' && state.match.winnerTeam === null) {
    return {
      ...out, floors: {}, heroes: {}, heroOrder: [], visibleByHero: {}, intents: {}, scheduler: [],
      eligibleHeroIds: [], log: [], alerts: [], orders: [], diagnostics: [], sharedGold: 0, sharedKeys: {},
      partyObjective: null, bounty: null, rush: undefined,
    };
  }
  return state.match?.flame ? withFlameView(state, out) : out;
}

/**
 * The Last Flame: the per-tile walk to the hearth stays on the server (it would map the unexplored halls); the client
 * gets the dark and soon-dark tiles among those it may see (its packet's explored tiles).
 */
function withFlameView(full: CoopGameState, view: CoopGameState): CoopGameState {
  const fl = full.match!.flame!;
  const floor = full.floors[full.currentDepth];
  const vf = view.floors[view.currentDepth];
  if (!floor?.flameDist || !vf) return view;
  const dist = floor.flameDist;
  const dark: number[] = [];
  const warn: number[] = [];
  vf.tiles.forEach((t, i) => {
    if (!t.explored || dist[i] < 0) return;
    if (dist[i] > fl.radius) dark.push(i);
    else if (fl.next !== null && dist[i] > fl.next) warn.push(i);
  });
  return {
    ...view,
    floors: { ...view.floors, [view.currentDepth]: { ...vf, flameDist: undefined } },
    match: { ...view.match!, flameView: { dark, warn } },
  };
}

function filterCore(state: CoopGameState, viewer: ViewerInfo): CoopGameState {
  if (!isCompetitive(state) || !state.match) return state;
  const comp = state.settings.comp;
  const team = viewerTeam(state, viewer);
  const open = team === null && comp?.spectate === 'open';
  const ended = state.match.winnerTeam !== null;
  if (open || ended) {
    const s = { ...state, rngState: 0 };
    return s;
  }
  const floor = state.floors[state.currentDepth];
  const vision = team === null ? new Set<number>() : teamVision(state, team);
  const explored = new Set<number>(team === null ? [] : state.match.explored[team]?.[state.currentDepth] ?? []);

  const heroes: Record<string, CoopHero> = {};
  const heroOrder: string[] = [];
  for (const id of state.heroOrder) {
    const h = state.heroes[id];
    if (!h) continue;
    const mine = team !== null && teamOf(h) === team;
    if (mine) {
      // A remembered target can be a rival who has since slipped out of sight: don't name them (privacy audit).
      const target = h.lastTargetEnemyId ? state.heroes[h.lastTargetEnemyId] : undefined;
      heroes[id] = target && teamOf(target) !== team && !seenByTeam(state, target.id, team!) ? { ...h, lastTargetEnemyId: undefined } : h;
      heroOrder.push(id);
      continue;
    }
    // rivals: only when seen (the fallen are shown where they fell only if your team saw it happen)
    if (team === null || h.dead || !seenByTeam(state, id, team)) continue;
    heroes[id] = {
      ...h,
      inventory: [],
      quickslots: [],
      pendingLevelUpChoices: undefined,
      boonOffer: undefined,
      botState: undefined,
      personality: undefined,
      readyForStairs: false,
      gold: 0,
      exp: 0,
      talentPoints: 0,
      lastTargetEnemyId: undefined,
    };
    heroOrder.push(id);
  }

  const visibleByHero: Record<string, number[]> = {};
  for (const id of heroOrder) if (team !== null && teamOf(state.heroes[id]) === team) visibleByHero[id] = state.visibleByHero[id] ?? [];

  const intents: CoopGameState['intents'] = {};
  for (const [id, it] of Object.entries(state.intents)) {
    if (team !== null && teamOf(state.heroes[id]) === team) intents[id] = it;
  }

  let floors: CoopGameState['floors'] = {};
  if (floor) {
    const at = (x: number, y: number) => y * floor.width + x;
    const isKnownXY = (x: number, y: number) => {
      if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= floor.width || y >= floor.height) return false;
      const idx = at(x, y);
      return vision.has(idx) || explored.has(idx);
    };
    const tiles: TileCell[] = floor.tiles.map((t, i) => {
      const vis = vision.has(i);
      const exp = vis || explored.has(i);
      if (!exp) {
        // #84: Never leak unexplored tile types, traps, gas, fire, or room ids to competitive clients.
        return {
          type: TileType.Void,
          visible: false,
          explored: false,
          fire: 0,
          toxicGas: 0,
          paralyticGas: 0,
          variant: 0,
          roomId: -1,
        };
      }
      const maskedType =
        t.type === TileType.DoorSecret ? TileType.Wall :
        t.type === TileType.TrapHidden ? TileType.Floor :
        t.type;
      const maskedTrap = t.type === TileType.TrapHidden ? undefined : t.trap;
      if (vis) {
        if (t.visible === vis && t.explored === exp && maskedType === t.type && maskedTrap === t.trap) return t;
        return { ...t, type: maskedType, trap: maskedTrap, visible: vis, explored: exp };
      }
      // Explored but currently out of sight: strip live transient hazards so fogged rooms aren't radar-scanned.
      return {
        ...t,
        type: maskedType,
        trap: maskedTrap,
        visible: false,
        explored: true,
        fire: 0,
        toxicGas: 0,
        paralyticGas: 0,
        steam: undefined,
        trail: undefined,
      };
    });
    const knownRoomIds = new Set<number>();
    for (let i = 0; i < tiles.length; i++) {
      if (tiles[i].explored && tiles[i].roomId >= 0) knownRoomIds.add(tiles[i].roomId);
    }
    const exitKnown = isKnownXY(floor.exit.x, floor.exit.y) || Boolean(floor.exitSensed);
    const perilousKnown = floor.perilousStairs ? isKnownXY(floor.perilousStairs.x, floor.perilousStairs.y) : false;
    floors = {
      [state.currentDepth]: {
        ...floor,
        seed: 0,
        flameDist: undefined,
        tiles,
        rooms: floor.rooms.filter((r) => knownRoomIds.has(r.id)),
        exit: exitKnown ? floor.exit : { x: -1, y: -1 },
        perilousStairs: perilousKnown ? floor.perilousStairs : undefined,
        descents: floor.descents?.filter((d) => isKnownXY(d.x, d.y)),
        enemies: floor.enemies.filter((e) => vision.has(at(e.x, e.y))),
        groundItems: floor.groundItems.filter((g) => isKnownXY(g.x, g.y)),
        chests: floor.chests.filter((c) => isKnownXY(c.x, c.y)),
        shrines: floor.shrines?.filter((s) => isKnownXY(s.x, s.y)),
        barrels: floor.barrels?.filter((b) => isKnownXY(b.x, b.y)),
        torches: floor.torches.filter((t) => isKnownXY(t.x, t.y)),
        sconces: floor.sconces?.filter((s) => isKnownXY(s.fx, s.fy) || isKnownXY(s.x, s.y)),
        flares: floor.flares?.filter((f) => isKnownXY(f.x, f.y)),
        crackingBridges: floor.crackingBridges?.filter((b) => isKnownXY(b.x, b.y)),
        treasuries: floor.treasuries?.filter((tr) => isKnownXY(tr.gateX, tr.gateY) || knownRoomIds.has(tr.roomId)),
        stations: floor.stations?.filter((st) => isKnownXY(st.x, st.y)),
        weakWalls: floor.weakWalls?.filter((w) => w.seen || isKnownXY(w.x, w.y)),
        campfires: floor.campfires?.filter((c) => isKnownXY(c.x, c.y)),
        echoRooms: floor.echoRooms?.filter((e) => knownRoomIds.has(e.roomId)),
        rituals: floor.rituals?.filter((r) => isKnownXY(r.x, r.y) || knownRoomIds.has(r.roomId)),
        stories: floor.stories?.filter((s) => isKnownXY(s.x, s.y)),
        mapNotes: floor.mapNotes?.filter((n) => isKnownXY(n.x, n.y)),
        mimicDisguises: floor.mimicDisguises?.filter((m) => isKnownXY(m.x, m.y)),
        ambushes: floor.ambushes?.filter((a) => a.sprung || a.clued || knownRoomIds.has(a.roomId)),
        encounters: floor.encounters?.filter((e) => e.clued || knownRoomIds.has(e.roomId)),
        vignettes: floor.vignettes?.filter((v) => v.clued || isKnownXY(v.x, v.y)),
        questNpc: floor.questNpc && isKnownXY(floor.questNpc.x, floor.questNpc.y) ? floor.questNpc : undefined,
        merchant: floor.merchant && floor.merchant.slots.some((s) => isKnownXY(s.x, s.y)) ? floor.merchant : undefined,
        explorer: floor.explorer && isKnownXY(floor.explorer.x, floor.explorer.y) ? floor.explorer : undefined,
        landmark: floor.landmark && knownRoomIds.has(floor.landmark.roomId) ? floor.landmark : undefined,
        wayside: floor.wayside && isKnownXY(floor.wayside.x, floor.wayside.y) ? floor.wayside : undefined,
        plan: undefined, works: undefined, odd: undefined,
        // discoveries are never placed in a match; dropped here as well so nothing could give one away
        signs: undefined, echoes: undefined, strange: undefined, veiled: undefined, ways: undefined, meeting: undefined,
        inscription: floor.inscription && isKnownXY(floor.inscription.x, floor.inscription.y) ? floor.inscription : undefined,
        branchStairs: floor.branchStairs && isKnownXY(floor.branchStairs.x, floor.branchStairs.y) ? floor.branchStairs : undefined,
        transitionRoom: floor.transitionRoom && knownRoomIds.has(floor.transitionRoom.roomId) ? floor.transitionRoom : undefined,
        chamber: floor.chamber && (floor.chamber.entered || isKnownXY(floor.chamber.door.x, floor.chamber.door.y)) ? floor.chamber : undefined,
        guttering: floor.guttering && knownRoomIds.has(floor.guttering.roomId) ? floor.guttering : undefined,
      },
    };
  }

  const canRead = (teams?: number[]) => !teams || (team !== null && teams.includes(team));
  const match: MatchState = {
    ...state.match,
    explored: team === null ? {} : { [team]: state.match.explored[team] ?? {} },
    seen: undefined,
    relicMemory: undefined,
    // relics: carried out (public), carried by someone you can see, or where your team last saw them — nothing more
    relics: state.match.relics.flatMap((r) => {
      if (r.extracted) return [r];
      if (r.carrierId) {
        const c = state.heroes[r.carrierId];
        if (c && (team === teamOf(c) || (team !== null && seenByTeam(state, c.id, team)))) return [r];
      } else if (r.depth === state.currentDepth && vision.has(at2(floor, r.x, r.y))) return [r];
      const mem = team === null ? undefined : state.match!.relicMemory?.[team]?.[r.id];
      if (mem === undefined || mem < 0) return [];
      return [{ ...r, carrierId: undefined, x: mem % floor.width, y: Math.floor(mem / floor.width) }];
    }),
  };

  return {
    ...state,
    rngState: 0,
    heroes,
    heroOrder,
    visibleByHero,
    intents,
    floors,
    scheduler: state.scheduler.filter((s) => !state.heroes[s.actorId] || heroes[s.actorId]),
    eligibleHeroIds: (state.eligibleHeroIds ?? []).filter((id) => heroes[id]),
    log: state.log.filter((l) => canRead(l.teams)),
    alerts: (state.alerts ?? []).filter((a) => !a.heroId || (team !== null && teamOf(state.heroes[a.heroId]) === team)),
    orders: (state.orders ?? []).filter((o) => team !== null && teamOf(state.heroes[o.issuerId]) === team),
    diagnostics: [],
    match,
  };
}

function at2(floor: DungeonFloor | undefined, x: number, y: number): number {
  return floor ? y * floor.width + x : -1;
}

/**
 * The events a client may see: anything that happens on a tile its team can see, anything its own heroes do or
 * suffer, and floor-wide announcements. Rival footsteps out of sight are dropped.
 */
export function filterEventsFor(events: SimEvent[], state: CoopGameState, viewer: ViewerInfo): SimEvent[] {
  const stripAudience = (event: SimEvent): SimEvent => { const { effectAudience: _audience, sourceAudience: _sourceAudience, ...publicEvent } = event; return publicEvent; };
  if (!isCompetitive(state) || !state.match) return events.map(stripAudience);
  const team = viewerTeam(state, viewer);
  if ((team === null && state.settings.comp?.spectate === 'open') || state.match.winnerTeam !== null) return events.map(stripAudience);
  if (team === null) return [];
  const floor = state.floors[state.currentDepth];
  if (!floor) return events.map(stripAudience);
  const vision = team === null ? new Set<number>() : teamVision(state, team);
  const sees = (x: number, y: number) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < floor.width && y < floor.height && vision.has(y * floor.width + x);
  // A path event exposes every coordinate it carries, including the segment between its endpoints.
  // Suppress the complete event when any part crosses fog; delivering just the visible endpoint
  // would disclose where an unseen projectile originated or landed.
  const seesPath = (x0: number, y0: number, x1: number, y1: number): boolean => {
    if (!sees(x0, y0) || !sees(x1, y1)) return false;
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let error = dx - dy;
    while (x0 !== x1 || y0 !== y1) {
      const twice = 2 * error;
      if (twice > -dy) { error -= dy; x0 += sx; }
      if (twice < dx) { error += dx; y0 += sy; }
      if (!sees(x0, y0)) return false;
    }
    return true;
  };
  const mine = (id?: string) => Boolean(id && team !== null && state.heroes[id] && teamOf(state.heroes[id]) === team);
  // Tile vision alone does not reveal a stealthed hero standing on that tile.
  const hiddenRival = (id?: string) => Boolean(id && state.heroes[id] && !mine(id) && (team === null || !seenByTeam(state, id, team)));
  const hiddenAt = (x: number, y: number) => state.heroOrder.some((id) => {
    const h = state.heroes[id];
    return h && h.x === x && h.y === y && hiddenRival(id);
  });
  return events.filter((ev) => {
    // A source-less effect emitted during an action carries a snapshot, not a guess based on the
    // actor's current position. No team outside that snapshot may receive its coordinates.
    if (ev.effectAudience && (team === null || !ev.effectAudience.includes(team))) return false;
    switch (ev.type) {
      case 'floor_changed':
      case 'region_enter':
      case 'state_updated':
      case 'challenge_prompt':
      case 'achievement':
        return true;
      case 'log':
        return !ev.entry.teams || (team !== null && ev.entry.teams.includes(team));
      case 'actor_moved':
        return !hiddenRival(ev.actorId) && (mine(ev.actorId) || seesPath(ev.fromX, ev.fromY, ev.toX, ev.toY));
      case 'telegraph_evaded':
        return mine(ev.heroId);
      case 'attack':
        return !hiddenRival(ev.defenderId) && (mine(ev.attackerId) || mine(ev.defenderId) || sees(ev.x, ev.y)) && (!hiddenRival(ev.attackerId) || mine(ev.defenderId));
      case 'kick':
        return !hiddenRival(ev.targetId) && (mine(ev.actorId) || (!hiddenRival(ev.actorId) && (mine(ev.targetId) || sees(ev.x, ev.y))));
      case 'damage':
      case 'heal':
      case 'status_applied':
        return !hiddenRival(ev.targetId) && (mine(ev.targetId) || sees(ev.x, ev.y));
      case 'death':
        return !hiddenRival(ev.actorId) && (mine(ev.actorId) || sees(ev.x, ev.y));
      case 'transaction':
      case 'merchant_met':
        return mine(ev.actorId);
      case 'level_up':
        return mine(ev.actorId) || (!ev.actorId && sees(ev.x, ev.y));
      case 'projectile':
      case 'zap_fx':
        return !hiddenAt(ev.fromX, ev.fromY) && seesPath(ev.fromX, ev.fromY, ev.toX, ev.toY);
      case 'barrel_rolled': // where it came from and where it went
        return seesPath(ev.fromX, ev.fromY, ev.toX, ev.toY);
      case 'lightning_arc':
        return ev.points.length > 0 && !hiddenAt(ev.points[0].x, ev.points[0].y) &&
          sees(ev.points[0].x, ev.points[0].y) && ev.points.slice(1).every((p, i) => seesPath(ev.points[i].x, ev.points[i].y, p.x, p.y));
      case 'sconce_lit':
        return !hiddenAt(ev.x, ev.y) && sees(ev.x, ev.y) && sees(ev.wx, ev.wy);
      default:
        return 'x' in ev && 'y' in ev ? !hiddenAt(ev.x, ev.y) && sees(ev.x, ev.y) : true;
    }
  }).map((ev) => {
    const publicEvent = stripAudience(ev);
    const hiddenSource = ev.sourceAudience ? team === null || !ev.sourceAudience.includes(team) : false;
    if (publicEvent.type === 'attack' && (hiddenSource || hiddenRival(publicEvent.attackerId))) return { ...publicEvent, attackerId: 'hidden' };
    if (publicEvent.type === 'damage' && hiddenSource) return { ...publicEvent, source: 'unknown attacker' };
    return publicEvent;
  });
}
