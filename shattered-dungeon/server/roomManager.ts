import fs from 'node:fs';
import { cleanUnlockList } from '../src/core/hearth';
import { BOON_DEFS } from '../src/core/boons';
import { RELIC_BY_ID } from '../src/core/relics';
import { ENCOUNTER_DEFS } from '../src/core/encounters';
import path from 'node:path';
import type { HeroClass } from '../src/core/types';
import type {
  ChatMessage,
  CoopGameState,
  CoopRoomSettings,
  LobbyPlayer,
  LobbyState,
  MapPing,
  PingKind,
  PlayerCommand,
  PublicRoomSummary,
  ServerStatePacket,
} from '../src/core/coopTypes';
import { createEngine, engineFromState, type MatchEngine } from '../src/core/matchEngine';
import { raceEventsFor, raceViewFor } from '../src/core/race';
import { huntEventsFor, huntViewFor } from '../src/core/hunt';
import { filterEventsFor, filterStateFor, isCompetitiveSettings, modeOf, MODE_META, normalizeComp, type ViewerInfo } from '../src/core/competitive';
import type { CompSettings, GameMode } from '../src/core/coopTypes';

const PLAYER_COLORS = ['#38bdf8', '#facc15', '#4ade80', '#f472b6'];

export interface ManagedRoom {
  code: string;
  phase: 'lobby' | 'playing' | 'over';
  hostId: string;
  settings: CoopRoomSettings;
  players: Map<string, LobbyPlayer>;
  sockets: Map<string, string>; // socketId -> playerId
  engine: MatchEngine | null;
  chat: ChatMessage[];
  pings: MapPing[];
  /** playerId -> secret handed to the first socket that took the seat; later claims must show it. */
  seatTokens?: Map<string, string>;
  /** Last time anyone joined, left or acted (ms), for idle-room eviction. */
  lastActivity?: number;
  /** Game Night's game number this room's match belongs to (a rematch on the same seed is a new number). */
  gnMatchNo?: number;
}

/** Idle rooms with nobody connected are dropped from memory after this long (their save stays on disk). */
export const ROOM_IDLE_MS = 30 * 60 * 1000;
/** Finished rooms with nobody connected go sooner. */
export const ROOM_OVER_IDLE_MS = 5 * 60 * 1000;
/** Campaign saves are written at most this often while a room is busy. */
export const SAVE_DEBOUNCE_MS = 1500;

const COMMAND_TYPES = new Set<PlayerCommand['type']>([
  'move', 'wait', 'search', 'stairs', 'use_item', 'equip_item', 'unequip_slot', 'drop_item', 'throw_item',
  'zap_item', 'activate_cloak', 'duelist_ability', 'drink_dew', 'revive', 'give_item', 'brew_recipe', 'buy_shop',
  'sell_item', 'quest_npc', 'choose_subclass', 'spend_talent', 'switch_class', 'kick', 'rush_pick', 'use_shrine', 'close_door', 'sneak', 'haggle', 'imbue_staff', 'render_food', 'choose_boon', 'weapon_art',
  'party_order', 'cancel_orders', 'bot_personality', 'torch', 'torch_stance', 'extract', 'choose_relic', 'choose_edge',
  // inventory overhaul
  'sell_items', 'buyback', 'salvage_items', 'item_mark', 'auto_salvage', 'swap_ground',
]);
/** Round 2 Hearth: the host's unlocks, known ids only. */
function cleanUnlocks(v: unknown): CoopRoomSettings['unlocks'] {
  if (!v || typeof v !== 'object') return undefined;
  const o = v as Record<string, unknown>;
  return {
    boons: cleanUnlockList(o.boons, (id) => BOON_DEFS.some((b) => b.id === id)),
    relics: cleanUnlockList(o.relics, (id) => RELIC_BY_ID.has(id)),
    encounters: cleanUnlockList(o.encounters, (id) => ENCOUNTER_DEFS.some((d) => d.id === id)),
  };
}
const NUMBER_FIELDS = ['dx', 'dy', 'tx', 'ty', 'index'];
const STRING_FIELDS = ['itemId', 'targetItemId', 'targetHeroId', 'recipeId', 'templateId', 'slot', 'rewardChoice', 'subclassId', 'talentId', 'heroClass', 'shrineId', 'boonId', 'kind', 'botId', 'personality', 'relicId', 'replaceId', 'edge', 'groundItemId', 'dropItemId'];

/**
 * Shape check for a command from the wire: known type, integer coordinates in a sane range, short id strings.
 * The engine still decides whether the move is legal; this only keeps junk from reaching it.
 */
export function isValidCommand(cmd: unknown): cmd is PlayerCommand {
  if (!cmd || typeof cmd !== 'object') return false;
  const c = cmd as Record<string, unknown>;
  if (typeof c.type !== 'string' || !COMMAND_TYPES.has(c.type as PlayerCommand['type'])) return false;
  for (const f of NUMBER_FIELDS) {
    if (c[f] === undefined) continue;
    if (typeof c[f] !== 'number' || !Number.isInteger(c[f]) || Math.abs(c[f] as number) > 512) return false;
  }
  for (const f of STRING_FIELDS) {
    if (c[f] === undefined) continue;
    if (typeof c[f] !== 'string' || (c[f] as string).length > 80) return false;
  }
  if (c.type === 'move' && (Math.abs(Number(c.dx)) > 1 || Math.abs(Number(c.dy)) > 1)) return false;
  if (c.lit !== undefined && typeof c.lit !== 'boolean') return false;
  // inventory overhaul: id lists, marks and salvage rules
  if (c.itemIds !== undefined && (!Array.isArray(c.itemIds) || c.itemIds.length > 200 || c.itemIds.some((v) => typeof v !== 'string' || v.length > 80))) return false;
  if (c.type === 'sell_items' || c.type === 'salvage_items') {
    if (!Array.isArray(c.itemIds)) return false;
    if (c.bulk !== undefined && typeof c.bulk !== 'boolean') return false;
  }
  if (c.type === 'item_mark' && ((c.mark !== 'junk' && c.mark !== 'locked' && c.mark !== 'favorite') || typeof c.on !== 'boolean')) return false;
  if (c.type === 'swap_ground' && c.mode !== undefined && c.mode !== 'drop' && c.mode !== 'salvage') return false;
  if (c.type === 'auto_salvage' && (!c.rules || typeof c.rules !== 'object')) return false;
  if (c.stance !== undefined && c.stance !== 'bright' && c.stance !== 'low' && c.stance !== 'doused') return false;
  return true;
}

/** Phase 6: mode and competitive rules from the wire, normalised (unknown modes become co-op). */
export function cleanMode(mode: unknown, comp: unknown): { mode: GameMode; comp?: CompSettings } {
  const m = modeOf({ mode: typeof mode === 'string' ? (mode as GameMode) : undefined });
  if (m === 'coop') return { mode: 'coop' };
  return { mode: m, comp: normalizeComp(m, comp && typeof comp === 'object' ? (comp as Partial<CompSettings>) : undefined) };
}

/**
 * Phase 7: what goes on the wire. The client only ever draws the floor being played, but every packet used to carry
 * every floor visited so far (~325 kB each as JSON), so a state update grew from ~0.4 MB on floor 1 to several MB
 * deep in a run. Saves keep every floor (persistCampaign exports the engine directly).
 */
import { packStateTiles } from '../src/core/wire';

export function wireState(s: CoopGameState): CoopGameState {
  const floors = s.floors;
  if (!floors) return s;
  const cur = floors[s.currentDepth];
  const one = !cur || Object.keys(floors).length <= 1 ? s : { ...s, floors: { [s.currentDepth]: cur } };
  // and its tile grid as flat arrays (src/core/wire.ts; the client unpacks it in CoopClient)
  return packStateTiles(one);
}

export class CoopRoomManager {
  private rooms = new Map<string, ManagedRoom>();
  private saveDir: string;
  private pendingSaves = new Map<string, ReturnType<typeof setTimeout>>();

  constructor(saveDir: string) {
    this.saveDir = saveDir;
    fs.mkdirSync(saveDir, { recursive: true });
  }

  /**
   * Seat ownership: the first socket to sit in a seat gets a secret token; anyone later claiming that
   * playerId must send the same token (a reconnecting client keeps it). Returns the token, or throws.
   */
  public claimSeat(room: ManagedRoom, playerId: string, token: string | undefined): string {
    if (!room.seatTokens) room.seatTokens = new Map();
    const known = room.seatTokens.get(playerId);
    if (known) {
      if (token !== known) throw new Error('That hero is already taken by another device.');
      return known;
    }
    const fresh = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}${Math.random().toString(36).slice(2, 12)}`;
    room.seatTokens.set(playerId, fresh);
    return fresh;
  }

  public seatToken(room: ManagedRoom, playerId: string): string | undefined {
    return room.seatTokens?.get(playerId);
  }

  private touch(room: ManagedRoom): void {
    room.lastActivity = Date.now();
  }

  /** Coalesce saves for a busy room into one async write every SAVE_DEBOUNCE_MS. */
  public schedulePersist(room: ManagedRoom): void {
    if (this.pendingSaves.has(room.code)) return;
    const t = setTimeout(() => {
      this.pendingSaves.delete(room.code);
      this.persistCampaignAsync(room);
    }, SAVE_DEBOUNCE_MS);
    (t as { unref?: () => void }).unref?.();
    this.pendingSaves.set(room.code, t);
  }

  private persistCampaignAsync(room: ManagedRoom): void {
    if (!room.engine) return;
    let data: string;
    try {
      data = JSON.stringify(room.engine.exportState());
    } catch {
      return;
    }
    const fp = this.saveFilePath(room.code);
    const tmp = `${fp}.tmp`;
    fs.promises
      .writeFile(tmp, data, 'utf-8')
      .then(() => fs.promises.rename(tmp, fp))
      .catch(() => {
        /* disk errors: the next save retries */
      });
  }

  /** Write every room with a pending save now (server shutdown). */
  public flushAll(): void {
    for (const [code, t] of this.pendingSaves) {
      clearTimeout(t);
      const room = this.rooms.get(code);
      if (room) this.persistCampaign(room);
    }
    this.pendingSaves.clear();
  }

  /** Drop rooms nobody is connected to after a while; their campaign save stays on disk for a resume. */
  public evictIdleRooms(now = Date.now()): string[] {
    const gone: string[] = [];
    for (const room of this.rooms.values()) {
      if (room.sockets.size > 0) continue;
      const idle = now - (room.lastActivity ?? now);
      const limit = room.phase === 'over' ? ROOM_OVER_IDLE_MS : ROOM_IDLE_MS;
      if (idle < limit) continue;
      const pending = this.pendingSaves.get(room.code);
      if (pending) {
        clearTimeout(pending);
        this.pendingSaves.delete(room.code);
      }
      if (room.engine && room.phase === 'playing') this.persistCampaign(room);
      this.rooms.delete(room.code);
      gone.push(room.code);
    }
    return gone;
  }

  public roomCount(): number {
    return this.rooms.size;
  }

  private genCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    for (let tries = 0; tries < 50; tries++) {
      let code = '';
      for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
      if (!this.rooms.has(code)) return code;
    }
    return `R${Date.now().toString(36).slice(-3).toUpperCase()}`;
  }

  private saveFilePath(code: string): string {
    return path.join(this.saveDir, `${code.toUpperCase()}.json`);
  }

  public hasSavedCampaign(code: string): boolean {
    return fs.existsSync(this.saveFilePath(code));
  }

  public persistCampaign(room: ManagedRoom): void {
    if (!room.engine) return;
    try {
      const pending = this.pendingSaves.get(room.code);
      if (pending) {
        clearTimeout(pending);
        this.pendingSaves.delete(room.code);
      }
      const data = room.engine.exportState();
      const fp = this.saveFilePath(room.code);
      fs.writeFileSync(`${fp}.tmp`, JSON.stringify(data), 'utf-8');
      fs.renameSync(`${fp}.tmp`, fp);
    } catch {
      // ignore disk errors
    }
  }

  public loadSavedCampaign(code: string): CoopGameState | null {
    const fp = this.saveFilePath(code);
    if (!fs.existsSync(fp)) return null;
    try {
      return JSON.parse(fs.readFileSync(fp, 'utf-8')) as CoopGameState;
    } catch {
      return null;
    }
  }

  /**
   * Counts over every room in memory, public or not (phase 7: /health used to count only public rooms, so a
   * private Game Night match showed "0 rooms" while it was being played).
   */
  public roomStats(): { rooms: number; playing: number; over: number; lobby: number; players: number; connected: number; bots: number } {
    const s = { rooms: 0, playing: 0, over: 0, lobby: 0, players: 0, connected: 0, bots: 0 };
    for (const r of this.rooms.values()) {
      s.rooms++;
      s[r.phase]++;
      for (const p of r.players.values()) {
        if (p.spectator) continue;
        if (p.isBot) s.bots++;
        else s.players++;
      }
      s.connected += r.sockets.size;
    }
    return s;
  }

  public listPublicRooms(): PublicRoomSummary[] {
    const out: PublicRoomSummary[] = [];
    for (const r of this.rooms.values()) {
      if (!r.settings.isPublic) continue;
      const seated = [...r.players.values()].filter((p) => !p.spectator).length;
      out.push({
        roomCode: r.code,
        roomName: r.settings.roomName,
        phase: r.phase,
        playerCount: seated,
        maxPlayers: r.settings.maxPlayers,
        maxDepth: r.settings.maxDepth,
        difficulty: r.settings.difficulty,
      });
    }
    return out;
  }

  public getRoom(code: string): ManagedRoom | undefined {
    return this.rooms.get(code.toUpperCase());
  }

  public getLobbyState(room: ManagedRoom): LobbyState {
    return {
      roomCode: room.code,
      phase: room.phase,
      settings: { ...room.settings },
      players: [...room.players.values()],
      hasSavedCampaign: this.hasSavedCampaign(room.code),
    };
  }

  public createRoom(
    socketId: string,
    playerId: string,
    name: string,
    partialSettings: Partial<CoopRoomSettings> = {},
    requestedCode?: string
  ): ManagedRoom {
    const code = requestedCode
      ? requestedCode.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || this.genCode()
      : this.genCode();

    const existing = this.rooms.get(code);
    if (existing) {
      return this.joinRoom(code, socketId, playerId, name, false);
    }

    const settings: CoopRoomSettings = {
      seed: partialSettings.seed || `COOP-${code}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      difficulty: partialSettings.difficulty === 'hard' ? 'hard' : 'normal',
      maxPlayers: Math.max(1, Math.min(4, partialSettings.maxPlayers ?? 4)),
      maxDepth: partialSettings.maxDepth === 5 || partialSettings.maxDepth === 15 ? partialSettings.maxDepth : 25,
      hardcore: Boolean(partialSettings.hardcore),
      lootMode: partialSettings.lootMode ?? 'free_for_all',
      turnTimerSec: partialSettings.turnTimerSec ?? 25,
      isPublic: partialSettings.isPublic ?? true,
      roomName: (partialSettings.roomName || `${name}'s Dungeon`).slice(0, 32),
      bossRush: Boolean(partialSettings.bossRush),
      unlocks: cleanUnlocks(partialSettings.unlocks),
      ...cleanMode(partialSettings.mode, partialSettings.comp),
    };

    const host: LobbyPlayer = {
      playerId,
      name: name.slice(0, 18) || 'Adventurer',
      heroClass: 'warrior',
      ready: false,
      connected: true,
      spectator: false,
      isHost: true,
      color: PLAYER_COLORS[0],
    };

    const room: ManagedRoom = {
      code,
      phase: 'lobby',
      hostId: playerId,
      settings,
      players: new Map([[playerId, host]]),
      sockets: new Map([[socketId, playerId]]),
      engine: null,
      chat: [],
      pings: [],
      seatTokens: new Map(),
      lastActivity: Date.now(),
    };
    this.claimSeat(room, playerId, undefined);
    this.rooms.set(code, room);
    return room;
  }

  public joinRoom(
    code: string,
    socketId: string,
    playerId: string,
    name: string,
    asSpectator = false,
    seatToken?: string
  ): ManagedRoom {
    const room = this.rooms.get(code.toUpperCase());
    if (!room) throw new Error('Room not found.');
    this.touch(room);

    // Reconnection check! The seat token proves this is the same device that took the seat.
    const existing = room.players.get(playerId);
    if (existing) {
      if (!existing.isBot) this.claimSeat(room, playerId, seatToken);
      existing.connected = true;
      room.sockets.set(socketId, playerId);
      if (room.engine && !existing.spectator) {
        room.engine.setPlayerConnected(playerId, true);
      }
      return room;
    }

    const seatedCount = [...room.players.values()].filter((p) => !p.spectator).length;
    const mustSpectate = asSpectator || room.phase !== 'lobby' || seatedCount >= room.settings.maxPlayers;

    const player: LobbyPlayer = {
      playerId,
      name: name.slice(0, 18) || 'Adventurer',
      heroClass: (['warrior', 'mage', 'rogue', 'huntress'] as HeroClass[])[seatedCount % 4],
      ready: false,
      connected: true,
      spectator: mustSpectate,
      isHost: false,
      color: PLAYER_COLORS[seatedCount % PLAYER_COLORS.length],
    };

    this.claimSeat(room, playerId, seatToken);
    room.players.set(playerId, player);
    room.sockets.set(socketId, playerId);
    return room;
  }

  public handleDisconnect(socketId: string): ManagedRoom | null {
    for (const room of this.rooms.values()) {
      const pid = room.sockets.get(socketId);
      if (!pid) continue;
      room.sockets.delete(socketId);
      this.touch(room);
      const stillConnected = [...room.sockets.values()].includes(pid);
      if (!stillConnected) {
        const p = room.players.get(pid);
        if (p) p.connected = false;
        if (room.engine && p && !p.spectator) {
          room.engine.setPlayerConnected(pid, false);
          this.persistCampaign(room);
        }
      }
      return room;
    }
    return null;
  }

  public updateSettings(room: ManagedRoom, playerId: string, partial: Partial<CoopRoomSettings>): void {
    if (room.hostId !== playerId || room.phase !== 'lobby') return;
    const nextMode = partial.mode === undefined ? room.settings.mode : partial.mode;
    const modeFields = cleanMode(nextMode, partial.comp ?? (partial.mode && partial.mode !== room.settings.mode ? undefined : room.settings.comp));
    room.settings = {
      ...room.settings,
      ...partial,
      mode: modeFields.mode,
      comp: modeFields.comp,
      bossRush: partial.bossRush === undefined ? room.settings.bossRush : Boolean(partial.bossRush),
      unlocks: partial.unlocks === undefined ? room.settings.unlocks : cleanUnlocks(partial.unlocks),
      maxPlayers: Math.max(1, Math.min(4, partial.maxPlayers ?? room.settings.maxPlayers)),
      turnTimerSec: Math.max(0, Math.min(120, partial.turnTimerSec ?? room.settings.turnTimerSec)),
    };
  }

  public setPlayerHero(room: ManagedRoom, playerId: string, heroClass: HeroClass): void {
    const p = room.players.get(playerId);
    if (!p || room.phase !== 'lobby') return;
    p.heroClass = heroClass;
  }

  /** Phase 6: pick a team in a competitive lobby (yourself, or the host for anyone incl. bots). */
  public setPlayerTeam(room: ManagedRoom, actorId: string, playerId: string, team: number | null): boolean {
    const p = room.players.get(playerId);
    if (!p || room.phase !== 'lobby' || p.spectator) return false;
    if (actorId !== playerId && room.hostId !== actorId) return false;
    if (!isCompetitiveSettings(room.settings)) return false;
    if (team === null) p.team = undefined;
    else if (Number.isInteger(team) && team >= 0 && team < 4) p.team = team;
    else return false;
    return true;
  }

  /** Phase 6: the packet one viewer may see (competitive rooms hide what their team does not know). */
  public packetFor(room: ManagedRoom, packet: ServerStatePacket, playerId: string | undefined): ServerStatePacket {
    const p = this.viewPacket(room, packet, playerId);
    return { ...p, state: wireState(p.state) };
  }

  private viewPacket(room: ManagedRoom, packet: ServerStatePacket, playerId: string | undefined): ServerStatePacket {
    if (!isCompetitiveSettings(packet.state.settings)) return packet;
    const seat = playerId ? room.players.get(playerId) : undefined;
    const viewer: ViewerInfo = { playerId: seat && !seat.spectator ? seat.playerId : null };
    if (packet.state.huntDepths) {
      // the Hollow Hunt: your own floor, as your team sees it
      return { ...packet, state: huntViewFor(packet.state, viewer), events: huntEventsFor(packet.events, packet.state, viewer) };
    }
    if (packet.state.raceLanes) {
      // Race to the Depths: your own copy of the dungeon and the public scoreboard, nothing of the other parties'
      return { ...packet, state: raceViewFor(packet.state, viewer.playerId), events: raceEventsFor(packet.events, packet.state, viewer.playerId) };
    }
    return {
      ...packet,
      state: filterStateFor(packet.state, viewer),
      events: filterEventsFor(packet.events, packet.state, viewer),
    };
  }

  /** Phase 6: whether pings from this player may be shown to that one (team-only in competitive rooms). */
  public samePingTeam(room: ManagedRoom, from: string, to: string): boolean {
    if (!room.engine?.state.match) return true;
    const a = room.engine.state.heroes[from];
    const b = room.engine.state.heroes[to];
    if (!a) return false;
    if (!b) return room.settings.comp?.spectate === 'open';
    return (a.team ?? 0) === (b.team ?? 0);
  }

  public setPlayerReady(room: ManagedRoom, playerId: string, ready: boolean): void {
    const p = room.players.get(playerId);
    if (!p || room.phase !== 'lobby') return;
    p.ready = ready;
  }

  public makeStatePacket(room: ManagedRoom): ServerStatePacket {
    const eng = room.engine!;
    return {
      turnId: eng.state.turnId,
      stateRevision: eng.state.stateRevision,
      state: eng.exportState(),
      events: eng.drainEvents(),
    };
  }

  /**
   * After a finished match or run (phase 'over'), the host either plays again at once on a fresh seed with the same
   * roster and rules ('rematch'), or takes everyone back to the lobby to change classes, teams or the mode ('lobby').
   * Before this the lobby hid every action once a room was over, so nobody could start again.
   */
  public afterMatch(room: ManagedRoom, playerId: string, choice: 'rematch' | 'lobby'): ServerStatePacket | null {
    if (room.hostId !== playerId) throw new Error('Only the host can start the next match.');
    if (room.phase !== 'over') throw new Error('The match is still being played.');
    room.settings = { ...room.settings, seed: `COOP-${room.code}-${Math.random().toString(36).slice(2, 6).toUpperCase()}` };
    this.touch(room);
    if (choice === 'rematch') return this.startGame(room, playerId, false);
    room.phase = 'lobby';
    room.engine = null;
    for (const p of room.players.values()) if (!p.isBot) p.ready = false;
    return null;
  }

  public startGame(room: ManagedRoom, playerId: string, resumeSaved = false): ServerStatePacket {
    if (room.hostId !== playerId) throw new Error('Only the host can start the dungeon.');

    if (resumeSaved) {
      const saved = this.loadSavedCampaign(room.code);
      if (saved) {
        room.engine = engineFromState(saved);
        room.phase = 'playing';
        return this.makeStatePacket(room);
      }
    }

    const seated = [...room.players.values()].filter((p) => !p.spectator);
    if (seated.length === 0) throw new Error('Need at least 1 seated player.');

    room.engine = createEngine(
      room.code,
      room.settings,
      seated.map((p) => ({
        playerId: p.playerId,
        name: p.name,
        heroClass: p.heroClass,
        color: p.color,
        isBot: Boolean(p.isBot),
        team: p.team,
      }))
    );
    room.phase = 'playing';
    this.persistCampaign(room);

    return this.makeStatePacket(room);
  }

  public addBot(room: ManagedRoom, hostId: string, heroClass?: HeroClass): LobbyPlayer | null {
    if (room.hostId !== hostId || room.phase !== 'lobby') return null;
    const seated = [...room.players.values()].filter((p) => !p.spectator);
    if (seated.length >= room.settings.maxPlayers) return null;
    const botClasses: HeroClass[] = ['warrior', 'mage', 'rogue', 'huntress', 'duelist', 'cleric'];
    const botNames = ['Sir Ironclad', 'Lyra Spark', 'Vex Shadow', 'Sylva Arrow', 'Dante Blade', 'Orin Light'];
    const idx = seated.length;
    const botId = `bot_${Date.now().toString(36)}_${idx}`;
    const cls = heroClass ?? botClasses[idx % botClasses.length];
    const bot: LobbyPlayer = {
      playerId: botId,
      name: `${botNames[idx % botNames.length]} (Bot)`,
      heroClass: cls,
      ready: true,
      connected: true,
      spectator: false,
      isHost: false,
      color: PLAYER_COLORS[idx % PLAYER_COLORS.length],
      isBot: true,
    };
    room.players.set(botId, bot);
    return bot;
  }

  public removeBot(room: ManagedRoom, hostId: string, botId: string): boolean {
    if (room.hostId !== hostId || room.phase !== 'lobby') return false;
    const p = room.players.get(botId);
    if (!p || !p.isBot) return false;
    room.players.delete(botId);
    return true;
  }

  /**
   * Rebuild a Game Night room from its save on disk when the seed and mode match the match being
   * asked for and the campaign is still running. Every saved hero must still be on the roster.
   */
  private resumeGameNightRoom(
    code: string,
    payload: { seed: string; bossRush?: boolean; mode?: string; comp?: unknown; roster: { playerId: string; isBot?: boolean }[]; myPlayerId: string }
  ): ManagedRoom | null {
    const saved = this.loadSavedCampaign(code);
    if (!saved || saved.status !== 'playing') return null;
    if (saved.settings?.seed !== payload.seed || Boolean(saved.settings.bossRush) !== Boolean(payload.bossRush)) return null;
    if (modeOf(saved.settings) !== cleanMode(payload.mode, payload.comp).mode) return null;
    const rosterIds = new Set(payload.roster.map((r) => r.playerId));
    if (!saved.heroOrder?.length || !saved.heroOrder.every((id) => rosterIds.has(id))) return null;
    let engine: MatchEngine;
    try {
      engine = engineFromState(saved);
    } catch {
      return null;
    }
    const hostId = payload.roster[0]?.playerId ?? payload.myPlayerId;
    const players = new Map<string, LobbyPlayer>();
    for (const id of saved.heroOrder) {
      const h = saved.heroes[id];
      if (!h) return null;
      const live = Boolean(h.isBot) || id === payload.myPlayerId;
      players.set(id, {
        playerId: id,
        name: h.playerName,
        heroClass: h.heroClass,
        ready: true,
        connected: live,
        spectator: false,
        isHost: id === hostId,
        color: h.color,
        isBot: Boolean(h.isBot),
      });
      if (!h.isBot) engine.setPlayerConnected(id, live);
    }
    return {
      code,
      phase: 'playing',
      hostId,
      settings: engine.state.settings,
      players,
      sockets: new Map(),
      engine,
      chat: [],
      pings: [],
      seatTokens: new Map(),
      lastActivity: Date.now(),
    };
  }

  /**
   * Idempotently creates & starts a shared Co-op match for a 2-4 player Game Night room
   * so all seated players immediately spawn together on Floor 1 with zero double-lobby.
   */
  public ensureGameNightMatch(
    socketId: string,
    payload: {
      code: string;
      seed: string;
      difficulty: 'normal' | 'hard';
      maxDepth: number;
      bossRush?: boolean;
      /** Round 2 Hearth: the sender's unlocks; used only when the sender is the host (roster[0]). */
      unlocks?: unknown;
      /** Phase 6: competitive mode for the match (absent = co-op) and its rules. */
      mode?: string;
      comp?: unknown;
      roster: { playerId: string; name: string; heroClass: HeroClass; isBot?: boolean; team?: number }[];
      myPlayerId: string;
      myName: string;
      spectator?: boolean;
      seatToken?: string;
      matchNo?: number;
    }
  ): { room: ManagedRoom; packet: ServerStatePacket } {
    const matchNo = Number.isInteger(payload.matchNo) ? (payload.matchNo as number) : undefined;
    const wanted = cleanMode(payload.mode, payload.comp);
    const code = payload.code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'GN01';
    let room = this.rooms.get(code);

    // Not in memory (server restarted, or the room was evicted while idle): pick the campaign back up
    // from disk when it is the same match, instead of starting over and writing over the save.
    if (!room) {
      const resumed = this.resumeGameNightRoom(code, payload);
      if (resumed) {
        room = resumed;
        this.rooms.set(code, room);
      }
    }

    // If room doesn't exist yet OR has a different seed (rematch!), create and auto-start with full roster
    if (
      !room ||
      room.settings.seed !== payload.seed ||
      !room.engine ||
      Boolean(room.settings.bossRush) !== Boolean(payload.bossRush) ||
      modeOf(room.settings) !== wanted.mode ||
      // a finished match and a newer Game Night game: a rematch, even on the same (daily) seed
      (room.phase === 'over' && matchNo !== undefined && room.gnMatchNo !== matchNo)
    ) {
      const roster = payload.roster.slice(0, 4);
      const hostId = roster[0]?.playerId ?? payload.myPlayerId;
      const settings: CoopRoomSettings = {
        seed: payload.seed,
        difficulty: payload.difficulty === 'hard' ? 'hard' : 'normal',
        maxPlayers: Math.max(2, Math.min(4, roster.length)),
        maxDepth: payload.bossRush ? 25 : payload.maxDepth === 5 || payload.maxDepth === 10 || payload.maxDepth === 15 ? payload.maxDepth : 25,
        bossRush: Boolean(payload.bossRush),
        unlocks: payload.myPlayerId === hostId ? cleanUnlocks(payload.unlocks) : undefined,
        hardcore: false,
        lootMode: 'free_for_all',
        turnTimerSec: 25,
        isPublic: false,
        roomName: `Game Night ${code}`,
        ...wanted,
      };
      if (wanted.mode !== 'coop') settings.roomName = `${MODE_META[wanted.mode].name} ${code}`;

      const players = new Map<string, LobbyPlayer>();
      roster.forEach((m, idx) => {
        players.set(m.playerId, {
          playerId: m.playerId,
          name: m.name.slice(0, 18) || `Player ${idx + 1}`,
          heroClass: m.heroClass || (['warrior', 'mage', 'rogue', 'huntress'] as HeroClass[])[idx % 4],
          ready: true,
          connected: Boolean(m.isBot) || m.playerId === payload.myPlayerId,
          spectator: false,
          isHost: m.playerId === hostId,
          color: PLAYER_COLORS[idx % PLAYER_COLORS.length],
          isBot: Boolean(m.isBot),
        });
      });

      const engine = createEngine(
        code,
        settings,
        roster.map((m, idx) => ({
          playerId: m.playerId,
          name: m.name.slice(0, 18) || `Player ${idx + 1}`,
          heroClass: m.heroClass || (['warrior', 'mage', 'rogue', 'huntress'] as HeroClass[])[idx % 4],
          color: PLAYER_COLORS[idx % PLAYER_COLORS.length],
          isBot: Boolean(m.isBot),
          team: Number.isInteger(m.team) ? m.team : undefined,
        }))
      );

      room = {
        code,
        phase: 'playing',
        hostId,
        settings,
        players,
        sockets: new Map(),
        engine,
        chat: [],
        pings: [],
        seatTokens: new Map(),
        lastActivity: Date.now(),
        gnMatchNo: matchNo,
      };
      this.rooms.set(code, room);
    }
    // a match picked back up from disk learns its number while it is still running
    if (room.gnMatchNo === undefined && room.phase !== 'over') room.gnMatchNo = matchNo;

    // Attach this socket to their hero (or as spectator); the seat token stops another device driving it
    const existing = room.players.get(payload.myPlayerId);
    if (!existing?.isBot) this.claimSeat(room, payload.myPlayerId, payload.seatToken);
    this.touch(room);
    room.sockets.set(socketId, payload.myPlayerId);
    if (existing) {
      existing.connected = true;
      room.engine?.setPlayerConnected(payload.myPlayerId, true);
    } else {
      room.players.set(payload.myPlayerId, {
        playerId: payload.myPlayerId,
        name: payload.myName.slice(0, 18) || 'Spectator',
        heroClass: 'warrior',
        ready: true,
        connected: true,
        spectator: true,
        isHost: false,
        color: '#94a3b8',
      });
    }

    this.persistCampaign(room);
    return {
      room,
      packet: this.makeStatePacket(room),
    };
  }

  public handleCommand(
    room: ManagedRoom,
    playerId: string,
    command: PlayerCommand,
    opts: { confirm?: boolean; expectedTurnId?: number; expectedDepth?: number; actionId?: string } = {}
  ): { ok: boolean; error?: string; packet?: ServerStatePacket; duplicate?: boolean } {
    if (!room.engine || room.phase !== 'playing') {
      return { ok: false, error: 'Game is not running.' };
    }
    const p = room.players.get(playerId);
    if (!p || p.spectator) {
      return { ok: false, error: 'Spectators cannot issue gameplay commands.' };
    }

    const res = room.engine.handlePlayerCommand(playerId, command, opts);
    if (!res.ok) return { ok: false, error: res.error };
    if (res.duplicate) return { ok: true, duplicate: true };

    this.touch(room);
    if (room.engine.state.status !== 'playing') {
      room.phase = 'over';
      this.persistCampaign(room);
    } else {
      this.schedulePersist(room);
    }

    return {
      ok: true,
      packet: this.makeStatePacket(room),
    };
  }

  public addPing(room: ManagedRoom, playerId: string, kind: PingKind, x: number, y: number): MapPing | null {
    const p = room.players.get(playerId);
    if (!p || !room.engine) return null;
    const ping: MapPing = {
      id: `ping_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      senderId: playerId,
      senderName: p.name,
      kind,
      x,
      y,
      depth: room.engine.state.currentDepth,
      createdAt: Date.now(),
    };
    room.pings = [...room.pings.slice(-12), ping];
    // Phase 5: a ping doubles as a quick order to the party's bots (Danger = avoid, Loot = fetch, Gather, Help)
    if (room.engine.orderFromPing(playerId, kind, x, y)) this.schedulePersist(room);
    return ping;
  }

  public addChat(room: ManagedRoom, playerId: string, text: string): ChatMessage | null {
    const p = room.players.get(playerId);
    const clean = text.trim().slice(0, 200);
    if (!p || !clean) return null;
    const msg: ChatMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      senderId: playerId,
      senderName: p.name,
      text: clean,
      createdAt: Date.now(),
    };
    room.chat = [...room.chat.slice(-49), msg];
    return msg;
  }

  public tickTurnTimers(now = Date.now()): { room: ManagedRoom; packet: ServerStatePacket }[] {
    const resolved: { room: ManagedRoom; packet: ServerStatePacket }[] = [];
    for (const room of this.rooms.values()) {
      if (room.phase !== 'playing' || !room.engine) continue;
      const st = room.engine.state;
      let changed = false;
      if (st.turnMode === 'combat' && st.combatDeadline !== null && now >= st.combatDeadline) {
        if (room.engine.forceResolveTimeout()) changed = true;
      } else if (room.engine.tickBots({ now })) {
        changed = true;
      }
      if (changed) {
        if (room.engine.state.status !== 'playing') {
          room.phase = 'over';
          this.persistCampaign(room);
        } else {
          this.schedulePersist(room);
        }
        resolved.push({
          room,
          packet: this.makeStatePacket(room),
        });
      }
    }
    return resolved;
  }
}
