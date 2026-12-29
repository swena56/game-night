import { isWornSlot } from '../src/core/equipment';
import { canPartyGoOn } from '../src/core/runModes';
import fs from 'node:fs';
import { cleanUnlockList } from '../src/core/hearth';
import { SERVICE_META } from '../src/core/merchantServices';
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
import { isNewerCoopSave, type CoopEngine } from '../src/core/coopEngine';
import { createEngine, engineFromState, type MatchEngine } from '../src/core/matchEngine';
import { raceEventsFor, raceViewFor } from '../src/core/race';
import { huntEventsFor, huntViewFor } from '../src/core/hunt';
import { filterEventsFor, filterStateFor, isCompetitiveSettings, modeOf, MODE_META, normalizeComp, type ViewerInfo } from '../src/core/competitive';
import type { CompSettings, GameMode } from '../src/core/coopTypes';
import { sanitizeCompetitiveState } from './visibility';
import { PartyLog, WaitTally } from './partyLog';

const PLAYER_COLORS = ['#38bdf8', '#facc15', '#4ade80', '#f472b6'];

/** Server-only metadata is stored alongside the snapshot, never in state packets. */
interface SavedRoomMetadata {
  hostId: string;
  seatTokens: [string, string][];
  gnMatchNo?: number;
}
interface SavedCampaign {
  state: CoopGameState;
  room?: SavedRoomMetadata;
}

/** Restored sockets have new identities: only explicitly attached humans are connected. */
function setSavedConnections(state: CoopGameState, connectedIds: Set<string>): void {
  for (const hero of Object.values(state.heroes ?? {})) {
    hero.connected = Boolean(hero.isBot) || connectedIds.has(hero.id);
  }
  for (const lane of state.raceLanes ?? []) setSavedConnections(lane, connectedIds);
  for (const floor of state.huntDepths ?? []) setSavedConnections(floor, connectedIds);
}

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

/** Every command there is. A Record, so leaving a new one out is a type error: three were once refused here. */
const COMMANDS: Record<PlayerCommand['type'], true> = {
  move: true, wait: true, search: true, stairs: true, use_item: true, equip_item: true, unequip_slot: true,
  drop_item: true, throw_item: true, zap_item: true, activate_cloak: true, duelist_ability: true, drink_dew: true, revive: true,
  give_item: true, brew_recipe: true, buy_shop: true, shop_service: true, sell_item: true, quest_npc: true, choose_subclass: true,
  spend_talent: true, pin_talent: true, choose_expedition_upgrade: true, switch_class: true, choose_aids: true, kick: true, rush_pick: true, use_shrine: true, meeting: true, close_door: true, sneak: true,
  haggle: true, imbue_staff: true, render_food: true, choose_boon: true, weapon_art: true, party_order: true, cancel_orders: true,
  bot_personality: true, torch: true, torch_stance: true, extract: true, choose_relic: true, choose_cache: true, spirit_spark: true, continue_endless: true, choose_edge: true, map_note: true,
  crack_door: true, brace: true, choose_prep: true, sell_items: true, buyback: true, salvage_items: true, item_mark: true,
  auto_salvage: true, attune_wand: true, swap_ground: true, salvage_ground: true, set_quickslot: true, party_ask: true, party_answer: true, hand_turn: true, breach: true,
  pickup_ground: true, use_ground_item: true, auto_pickup: true, use_station: true,
};
const COMMAND_TYPES = new Set(Object.keys(COMMANDS) as PlayerCommand['type'][]);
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
const NUMBER_FIELDS = ['dx', 'dy', 'tx', 'ty', 'x', 'y', 'index'];
const STRING_FIELDS = ['itemId', 'targetItemId', 'targetHeroId', 'recipeId', 'templateId', 'slot', 'rewardChoice', 'subclassId', 'talentId', 'heroClass', 'shrineId', 'stationId', 'boonId', 'kind', 'botId', 'personality', 'relicId', 'replaceId', 'edge', 'groundItemId', 'dropItemId', 'label', 'tradeInId', 'service', 'enchant', 'choice'];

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
  if (c.type === 'move' && (typeof c.dx !== 'number' || typeof c.dy !== 'number' || Math.abs(c.dx) > 1 || Math.abs(c.dy) > 1)) return false;
  if (c.type === 'map_note' && (typeof c.x !== 'number' || typeof c.y !== 'number' || typeof c.label !== 'string')) return false;
  if (c.type === 'give_item' && c.quantity !== undefined && (!Number.isSafeInteger(c.quantity) || (c.quantity as number) < 1)) return false;
  if (c.type === 'set_quickslot' && (typeof c.index !== 'number' || typeof c.itemId !== 'string')) return false;
  if ((c.type === 'unequip_slot' || (c.type === 'equip_item' && c.slot !== undefined)) && !isWornSlot(c.slot)) return false;
  if (c.type === 'party_answer' && typeof c.yes !== 'boolean') return false;
  if (c.quick !== undefined && typeof c.quick !== 'boolean') return false;
  if (c.lit !== undefined && typeof c.lit !== 'boolean') return false;
  // inventory overhaul: id lists, marks and salvage rules
  if (c.itemIds !== undefined && (!Array.isArray(c.itemIds) || c.itemIds.length > 200 || c.itemIds.some((v) => typeof v !== 'string' || v.length > 80))) return false;
  if (c.type === 'sell_items' || c.type === 'salvage_items') {
    if (!Array.isArray(c.itemIds)) return false;
    if (c.bulk !== undefined && typeof c.bulk !== 'boolean') return false;
  }
  if (c.type === 'item_mark' && ((c.mark !== 'junk' && c.mark !== 'locked' && c.mark !== 'favorite') || typeof c.on !== 'boolean')) return false;
  // economy overhaul: a service needs a known name and the price the player agreed to
  if (c.type === 'shop_service' && (!Object.hasOwn(SERVICE_META, String(c.service)) || !Number.isSafeInteger(c.price) || (c.price as number) < 0)) return false;
  if (c.type === 'use_shrine' && c.grand !== undefined && typeof c.grand !== 'boolean') return false;
  if (c.type === 'swap_ground' && c.mode !== undefined && c.mode !== 'drop' && c.mode !== 'salvage') return false;
  if (c.type === 'use_station' && typeof c.stationId !== 'string') return false;
  if (c.type === 'choose_aids' && (!Array.isArray(c.aids) || c.aids.length > 8 || c.aids.some((v) => typeof v !== 'string' || v.length > 40))) return false;
  if ((c.type === 'auto_salvage' || c.type === 'auto_pickup') && (!c.rules || typeof c.rules !== 'object')) return false;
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
  // Action IDs are persistence metadata, not part of a player's view.
  const { recentActionIds: _recentActionIds, ...visible } = s;
  const floors = visible.floors;
  if (!floors) return visible;
  const cur = floors[s.currentDepth];
  const one = !cur || Object.keys(floors).length <= 1 ? visible : { ...visible, floors: { [s.currentDepth]: cur } };
  // and its tile grid as flat arrays (src/core/wire.ts; the client unpacks it in CoopClient)
  return packStateTiles(one);
}

/** Rooms held at once (COOP_MAX_ROOMS). Idle ones are dropped by the sweep, so this is a brake on floods, not on play. */
export const MAX_ROOMS = Math.max(1, Number(process.env.COOP_MAX_ROOMS) || 200);

export class CoopRoomManager {
  private rooms = new Map<string, ManagedRoom>();
  private saveDir: string;
  private strictProtocol: boolean;
  /** Rooms whose save was set aside because a newer build wrote it. */
  private newerSaves = new Set<string>();
  private pendingSaves = new Map<string, ReturnType<typeof setTimeout>>();
  /** How long the people in each run have waited; it goes with the engine, so a new run starts from nothing. */
  private waits = new WeakMap<MatchEngine, WaitTally>();
  private log: PartyLog;

  constructor(saveDir: string, opts: { strictProtocol?: boolean } = {}) {
    this.saveDir = saveDir;
    this.log = new PartyLog(saveDir);
    this.strictProtocol = opts.strictProtocol ?? process.env.COOP_STRICT_PROTOCOL === '1';
    fs.mkdirSync(saveDir, { recursive: true });
  }

  /**
   * Seat ownership: whoever first sits in a seat holds its secret token; anyone later claiming that playerId must send
   * the same one (a reconnecting client keeps it). The device makes it before it asks, so an answer that gets lost costs
   * nobody their seat; a page from before 2.0.1 sends none and is told the one made here. Returns the token, or throws.
   */
  public claimSeat(room: ManagedRoom, playerId: string, token: string | undefined): string {
    if (!room.seatTokens) room.seatTokens = new Map();
    const known = room.seatTokens.get(playerId);
    if (known) {
      if (token !== known) throw new Error('That hero is already taken by another device.');
      return known;
    }
    const fresh = typeof token === 'string' && /^[a-z0-9]{20,64}$/.test(token)
      ? token
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}${Math.random().toString(36).slice(2, 12)}`;
    room.seatTokens.set(playerId, fresh);
    return fresh;
  }

  public seatToken(room: ManagedRoom, playerId: string): string | undefined {
    return room.seatTokens?.get(playerId);
  }

  private waitsOf(engine: MatchEngine): WaitTally {
    let t = this.waits.get(engine);
    if (!t) this.waits.set(engine, (t = new WaitTally()));
    return t;
  }

  /** The run is over, or nobody is coming back to it: write down how long its people waited. */
  private closeWaits(room: ManagedRoom): void {
    const engine = room.engine;
    if (!engine || !this.waits.has(engine)) return;
    const w = this.log.run(engine.state, this.waits.get(engine));
    this.waits.delete(engine);
    if (w && engine.state.status !== 'playing') engine.state.waited = w;
  }

  private countStart(settings: CoopRoomSettings, roster: { isBot?: boolean }[]): void {
    this.log.started(settings.bossRush ? 'boss_rush' : settings.mode ?? 'coop', roster.filter((r) => !r.isBot).length);
  }

  private touch(room: ManagedRoom): void {
    room.lastActivity = Date.now();
  }

  /** A connected human can keep the party moving when its host leaves. */
  private ensureConnectedHost(room: ManagedRoom): void {
    const host = room.players.get(room.hostId);
    if (host?.connected && !host.spectator && !host.isBot) return;
    const next = [...room.players.values()].find((p) => p.connected && !p.spectator && !p.isBot);
    if (!next) return; // Keep the existing host identity until a human returns.
    for (const p of room.players.values()) p.isHost = p.playerId === next.playerId;
    room.hostId = next.playerId;
  }

  /** Coalesce saves for a busy room; serialize writes so an older snapshot cannot replace a newer one. */
  public schedulePersist(room: ManagedRoom): void {
    if (this.pendingSaves.has(room.code)) return;
    const t = setTimeout(() => {
      this.pendingSaves.delete(room.code);
      this.persistCampaign(room);
    }, SAVE_DEBOUNCE_MS);
    (t as { unref?: () => void }).unref?.();
    this.pendingSaves.set(room.code, t);
  }

  /** Write every room with a pending save now (server shutdown). */
  public flushAll(): void {
    for (const [code, t] of this.pendingSaves) {
      clearTimeout(t);
      const room = this.rooms.get(code);
      if (room) this.persistCampaign(room);
    }
    this.pendingSaves.clear();
    for (const room of this.rooms.values()) if (room.phase === 'playing') this.closeWaits(room);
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
      if (room.engine && room.phase === 'playing') {
        this.closeWaits(room);
        this.persistCampaign(room);
      }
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
    this.newerSaves.delete(room.code.toUpperCase()); // a fresh dungeon under this code
    try {
      const pending = this.pendingSaves.get(room.code);
      if (pending) {
        clearTimeout(pending);
        this.pendingSaves.delete(room.code);
      }
      const data: SavedCampaign & { format: number } = {
        format: 2,
        state: room.engine.exportState(),
        room: { hostId: room.hostId, seatTokens: [...(room.seatTokens ?? new Map())], gnMatchNo: room.gnMatchNo },
      };
      const fp = this.saveFilePath(room.code);
      fs.writeFileSync(`${fp}.tmp`, JSON.stringify(data), 'utf-8');
      fs.renameSync(`${fp}.tmp`, fp);
    } catch {
      // ignore disk errors
    }
  }

  private readSavedCampaign(code: string): SavedCampaign | null {
    if (!/^[A-Z0-9]{1,8}$/.test(code.toUpperCase())) return null;
    const fp = this.saveFilePath(code);
    if (!fs.existsSync(fp)) return null;
    try {
      const data = JSON.parse(fs.readFileSync(fp, 'utf-8')) as Record<string, unknown>;
      const inner = data?.format === 2 && data.state && typeof data.state === 'object' ? (data.state as { version?: unknown }) : data;
      if (inner && isNewerCoopSave(inner)) {
        // written by a newer Torchworn (this one was rolled back): keep the file, but never load or overwrite it
        fs.renameSync(fp, `${fp}.newer-v${inner.version}`);
        this.newerSaves.add(code.toUpperCase());
        return null;
      }
      if (data?.format === 2 && data.state && typeof data.state === 'object') {
        const room = data.room as SavedRoomMetadata | undefined;
        return { state: data.state as CoopGameState, room };
      }
      // Campaigns saved before room metadata was introduced remain loadable.
      return { state: data as unknown as CoopGameState };
    } catch {
      return null;
    }
  }

  /** Say so when this room's save was set aside, rather than "not found" or a silent fresh start. */
  private refuseNewerSave(code: string): void {
    if (this.newerSaves.has(code.toUpperCase())) throw new Error('This saved dungeon is from a newer version of Torchworn. It was kept, but this version cannot open it.');
  }

  public loadSavedCampaign(code: string): CoopGameState | null {
    return this.readSavedCampaign(code)?.state ?? null;
  }

  private savedPlayers(state: CoopGameState, hostId: string, connectedIds: Set<string>): Map<string, LobbyPlayer> {
    const players = new Map<string, LobbyPlayer>();
    state.heroOrder.forEach((id, idx) => {
      const h = state.heroes[id];
      if (!h) return;
      players.set(id, {
        playerId: id, name: h.playerName, heroClass: h.heroClass, ready: true,
        connected: Boolean(h.isBot) || connectedIds.has(id), spectator: false,
        isHost: id === hostId, color: h.color || PLAYER_COLORS[idx % PLAYER_COLORS.length],
        isBot: Boolean(h.isBot), team: h.team,
      });
    });
    return players;
  }

  /** An existing player can reattach directly to a saved manual room after a server restart. */
  private resumeSavedRoom(code: string, playerId: string, seatToken?: string): ManagedRoom | null {
    const saved = this.readSavedCampaign(code);
    this.refuseNewerSave(code);
    if (!saved?.room || saved.state?.status !== 'playing' || !Array.isArray(saved.room.seatTokens)) return null;
    const token = saved.room.seatTokens.find(([id]) => id === playerId)?.[1];
    if (!token || token !== seatToken || !saved.state.heroes?.[playerId] || saved.state.heroes[playerId].isBot) {
      throw new Error('Use the original party seat to restore this dungeon.');
    }
    setSavedConnections(saved.state, new Set());
    const engine = engineFromState(saved.state);
    const hostId = saved.room.hostId;
    const room: ManagedRoom = {
      code, phase: 'playing', hostId, settings: engine.state.settings,
      players: this.savedPlayers(saved.state, hostId, new Set()), sockets: new Map(), engine,
      chat: [], pings: [], seatTokens: new Map(saved.room.seatTokens), lastActivity: Date.now(),
      gnMatchNo: saved.room.gnMatchNo,
    };
    this.rooms.set(code, room);
    return room;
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
    requestedCode?: string,
    seatToken?: string
  ): ManagedRoom {
    const code = requestedCode
      ? requestedCode.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || this.genCode()
      : this.genCode();

    const existing = this.rooms.get(code);
    if (existing) {
      return this.joinRoom(code, socketId, playerId, name, false, seatToken);
    }
    // joining always works; only one more room than the machine is meant to carry is refused
    if (this.rooms.size >= MAX_ROOMS) throw new Error('The server is full. Try again in a few minutes.');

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
    // Recreating a lobby for an existing save must not replace this device's saved seat token.
    if (requestedCode && seatToken) {
      const savedSeats = this.readSavedCampaign(code)?.room?.seatTokens;
      if (Array.isArray(savedSeats) && savedSeats.some(([id, token]) => id === playerId && token === seatToken)) {
        room.seatTokens = new Map(savedSeats);
      }
    }
    this.claimSeat(room, playerId, seatToken);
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
    const normalizedCode = code.toUpperCase();
    const room = this.rooms.get(normalizedCode) ?? this.resumeSavedRoom(normalizedCode, playerId, seatToken);
    if (!room) throw new Error('Room not found.');
    this.touch(room);

    // Reconnection check! The seat token proves this is the same device that took the seat.
    const existing = room.players.get(playerId);
    if (existing) {
      if (existing.isBot) throw new Error('Bot seats cannot be joined.');
      this.claimSeat(room, playerId, seatToken);
      existing.connected = true;
      room.sockets.set(socketId, playerId);
      if (room.engine && !existing.spectator) {
        room.engine.setPlayerConnected(playerId, true);
      }
      this.ensureConnectedHost(room);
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
    this.ensureConnectedHost(room);
    return room;
  }

  public handleDisconnect(socketId: string): ManagedRoom | null {
    for (const room of this.rooms.values()) {
      if (this.detachSocket(room, socketId)) return room;
    }
    return null;
  }

  /** Remove exactly one room membership, including when a live socket switches rooms. */
  public detachSocket(room: ManagedRoom, socketId: string): boolean {
    const pid = room.sockets.get(socketId);
    if (!pid) return false;
    room.sockets.delete(socketId);
    this.touch(room);
    if (![...room.sockets.values()].includes(pid)) {
      const p = room.players.get(pid);
      if (p) p.connected = false;
      this.ensureConnectedHost(room);
      if (room.engine && p && !p.spectator) {
        room.engine.setPlayerConnected(pid, false);
        this.persistCampaign(room);
      }
    }
    return true;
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
    const safe = sanitizeCompetitiveState(p.state, playerId);
    return { ...p, state: wireState(safe) };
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
    if (room.phase === 'playing') throw new Error('The dungeon is already running.');

    if (resumeSaved) {
      const campaign = this.readSavedCampaign(room.code);
      this.refuseNewerSave(room.code);
      const saved = campaign?.state;
      if (saved?.status === 'playing') {
        if (!saved.heroes?.[playerId] || saved.heroes[playerId].isBot) throw new Error('Your saved hero is not in this dungeon.');
        const tokens = new Map(campaign?.room?.seatTokens ?? []);
        const connectedIds = new Set([...room.sockets.values()].filter((id) => Boolean(saved.heroes[id] && !saved.heroes[id].isBot)));
        for (const id of connectedIds) {
          const known = tokens.get(id);
          if (known && room.seatTokens?.get(id) !== known) throw new Error('Join with your original party seat to restore this dungeon.');
        }
        setSavedConnections(saved, connectedIds);
        const spectators = [...room.players.values()].filter((p) => !saved.heroes[p.playerId]);
        room.engine = engineFromState(saved);
        room.settings = room.engine.state.settings;
        room.players = this.savedPlayers(saved, room.hostId, connectedIds);
        for (const p of spectators) room.players.set(p.playerId, { ...p, spectator: true, isHost: false });
        for (const [id, token] of room.seatTokens ?? []) if (!tokens.has(id)) tokens.set(id, token);
        room.seatTokens = tokens;
        room.phase = 'playing';
        this.ensureConnectedHost(room);
        this.persistCampaign(room);
        return this.makeStatePacket(room);
      }
      throw new Error('No active saved dungeon is available for this room.');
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
        connected: Boolean(p.isBot) || p.connected,
        team: p.team,
      }))
    );
    this.countStart(room.settings, seated);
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
    payload: { seed: string; bossRush?: boolean; mode?: string; comp?: unknown; roster: { playerId: string; isBot?: boolean }[]; myPlayerId: string; seatToken?: string }
  ): ManagedRoom | null {
    const campaign = this.readSavedCampaign(code);
    const saved = campaign?.state;
    if (!saved || saved.status !== 'playing') return null;
    if (saved.settings?.seed !== payload.seed || Boolean(saved.settings.bossRush) !== Boolean(payload.bossRush)) return null;
    if (modeOf(saved.settings) !== cleanMode(payload.mode, payload.comp).mode) return null;
    const rosterIds = new Set(payload.roster.map((r) => r.playerId));
    if (!saved.heroOrder?.length || !saved.heroOrder.every((id) => rosterIds.has(id))) return null;
    const knownTokens = new Map(campaign?.room?.seatTokens ?? []);
    const knownToken = knownTokens.get(payload.myPlayerId);
    if (knownToken && knownToken !== payload.seatToken) throw new Error('That hero is already taken by another device.');
    const connectedIds = new Set([payload.myPlayerId]);
    setSavedConnections(saved, connectedIds);
    let engine: MatchEngine;
    try {
      engine = engineFromState(saved);
    } catch {
      return null;
    }
    const hostId = campaign?.room?.hostId ?? payload.roster[0]?.playerId ?? payload.myPlayerId;
    const players = this.savedPlayers(saved, hostId, connectedIds);
    if (players.size !== saved.heroOrder.length) return null;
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
      seatTokens: knownTokens,
      lastActivity: Date.now(),
      gnMatchNo: campaign?.room?.gnMatchNo,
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
    if (payload.roster.slice(0, 4).some((entry) => entry.playerId === payload.myPlayerId && entry.isBot)) {
      throw new Error('Bot seats cannot be joined.');
    }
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
      if (room?.phase === 'playing') this.closeWaits(room); // left for another dungeon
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
          connected: Boolean(m.isBot) || m.playerId === payload.myPlayerId,
          team: Number.isInteger(m.team) ? m.team : undefined,
        }))
      );
      this.countStart(settings, roster);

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
    if (existing?.isBot) throw new Error('Bot seats cannot be joined.');
    this.claimSeat(room, payload.myPlayerId, payload.seatToken);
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

    this.ensureConnectedHost(room);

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
    opts: {
      confirm?: boolean;
      expectedTurnId?: number;
      expectedDepth?: number;
      expectedTurnMode?: 'combat' | 'exploration';
      actionId?: string;
      asHeroId?: string;
      strictProtocol?: boolean;
    } = {}
  ): { ok: boolean; error?: string; packet?: ServerStatePacket; duplicate?: boolean } {
    if (!room.engine) {
      return { ok: false, error: 'Game is not running.' };
    }
    const p = room.players.get(playerId);
    if (!p || p.spectator || p.isBot) {
      return { ok: false, error: 'Spectators cannot issue gameplay commands.' };
    }

    this.waitsOf(room.engine).act(playerId, Date.now());
    const actionId = typeof opts.actionId === 'string' ? opts.actionId.trim() : undefined;
    if (opts.actionId !== undefined && (!actionId || actionId.length > 64)) {
      return { ok: false, error: 'Invalid actionId.' };
    }
    if (opts.expectedTurnId !== undefined && (!Number.isInteger(opts.expectedTurnId) || opts.expectedTurnId < 0)) {
      return { ok: false, error: 'Invalid expectedTurnId.' };
    }
    if (opts.expectedDepth !== undefined && (!Number.isInteger(opts.expectedDepth) || opts.expectedDepth < 1)) {
      return { ok: false, error: 'Invalid expectedDepth.' };
    }
    if (opts.expectedTurnMode !== undefined && opts.expectedTurnMode !== 'combat' && opts.expectedTurnMode !== 'exploration') {
      return { ok: false, error: 'Invalid expectedTurnMode.' };
    }
    // Idempotently acknowledge retries even if the previous execution ended the match.
    if (actionId && room.engine.tookAction(actionId)) {
      return { ok: true, duplicate: true };
    }
    // a party that has won may still go on below: the only thing said to a room that is over
    const goesOn = room.phase === 'over' && command.type === 'continue_endless' && canPartyGoOn(room.engine.state);
    if (room.phase !== 'playing' && !goesOn) {
      return { ok: false, error: 'Game is not running.' };
    }

    let actorId = playerId;
    if (opts.asHeroId && opts.asHeroId !== playerId) {
      if (room.engine.state.match) {
        return { ok: false, error: 'Hero takeover is only available in co-op.' };
      }
      const targetHero = room.engine.state.heroes[opts.asHeroId];
      if (!targetHero || targetHero.isBot || targetHero.connected || targetHero.pilotedBy !== playerId) {
        return { ok: false, error: 'You are not piloting that hero.' };
      }
      actorId = opts.asHeroId;
    }

    const strictProtocol = opts.strictProtocol ?? this.strictProtocol;
    const res = room.engine.handlePlayerCommand(actorId, command, {
      ...opts,
      actionId,
      strictProtocol,
    });
    if (!res.ok) return { ok: false, error: res.error };
    if (res.duplicate) return { ok: true, duplicate: true };

    this.touch(room);
    if (room.engine.state.status !== 'playing') {
      room.phase = 'over';
      this.closeWaits(room);
      this.persistCampaign(room);
    } else {
      if (goesOn) room.engine.state.waited = undefined;
      room.phase = 'playing';
      this.schedulePersist(room);
    }

    return {
      ok: true,
      packet: this.makeStatePacket(room),
    };
  }

  /** #85: Allow a connected co-op party member to temporarily pilot a disconnected friend's hero. */
  public takeoverDisconnectedHero(
    room: ManagedRoom,
    actorId: string,
    targetHeroId: string | null
  ): { ok: boolean; error?: string; packet?: ServerStatePacket } {
    if (!room.engine || room.phase !== 'playing') return { ok: false, error: 'Game is not running.' };
    if (room.engine.state.match) return { ok: false, error: 'Hero takeover is only available in co-op.' };
    const actor = room.players.get(actorId);
    if (!actor || actor.spectator || actor.isBot || !actor.connected) {
      return { ok: false, error: 'Only connected party members can pilot a hero.' };
    }
    if (!targetHeroId) {
      let changed = false;
      for (const h of Object.values(room.engine.state.heroes)) {
        if (h.pilotedBy === actorId) {
          h.pilotedBy = undefined;
          changed = true;
        }
      }
      if (!changed) return { ok: true };
      room.engine.state.stateRevision = (room.engine.state.stateRevision ?? 0) + 1;
      this.schedulePersist(room);
      return { ok: true, packet: this.makeStatePacket(room) };
    }
    const target = room.engine.state.heroes[targetHeroId];
    if (!target) return { ok: false, error: 'Hero not found.' };
    if (target.isBot) return { ok: false, error: 'Bot seats cannot be taken over.' };
    if (target.connected) return { ok: false, error: 'That hero is currently connected.' };
    if (target.pilotedBy && target.pilotedBy !== actorId && actorId !== room.hostId) {
      return { ok: false, error: 'Another party member is already piloting that hero.' };
    }
    target.pilotedBy = actorId;
    room.engine.state.stateRevision = (room.engine.state.stateRevision ?? 0) + 1;
    this.schedulePersist(room);
    return { ok: true, packet: this.makeStatePacket(room) };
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
      if (!st.match) {
        const e = room.engine as CoopEngine;
        this.waitsOf(e).look(st, now, (id) => e.getEncounterHeroIds().length > 0 && !e.isHeroInLocalEncounter(st.heroes[id]));
      }
      let changed = false;
      if (st.turnMode === 'combat' && st.combatDeadline !== null && now >= st.combatDeadline) {
        if (room.engine.forceResolveTimeout()) changed = true;
      } else if (room.engine.tickBots({ now })) {
        changed = true;
      }
      if (changed) {
        if (room.engine.state.status !== 'playing') {
          room.phase = 'over';
          this.closeWaits(room);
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
