import fs from 'node:fs';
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
import { CoopEngine } from '../src/core/coopEngine';

const PLAYER_COLORS = ['#38bdf8', '#facc15', '#4ade80', '#f472b6'];

export interface ManagedRoom {
  code: string;
  phase: 'lobby' | 'playing' | 'over';
  hostId: string;
  settings: CoopRoomSettings;
  players: Map<string, LobbyPlayer>;
  sockets: Map<string, string>; // socketId -> playerId
  engine: CoopEngine | null;
  chat: ChatMessage[];
  pings: MapPing[];
}

export class CoopRoomManager {
  private rooms = new Map<string, ManagedRoom>();
  private saveDir: string;

  constructor(saveDir: string) {
    this.saveDir = saveDir;
    fs.mkdirSync(saveDir, { recursive: true });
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
      const data = room.engine.exportState();
      fs.writeFileSync(this.saveFilePath(room.code), JSON.stringify(data), 'utf-8');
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
      maxDepth: partialSettings.maxDepth === 5 ? 5 : 25,
      hardcore: Boolean(partialSettings.hardcore),
      lootMode: partialSettings.lootMode ?? 'free_for_all',
      turnTimerSec: partialSettings.turnTimerSec ?? 25,
      isPublic: partialSettings.isPublic ?? true,
      roomName: (partialSettings.roomName || `${name}'s Dungeon`).slice(0, 32),
      bossRush: Boolean(partialSettings.bossRush),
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
    };
    this.rooms.set(code, room);
    return room;
  }

  public joinRoom(
    code: string,
    socketId: string,
    playerId: string,
    name: string,
    asSpectator = false
  ): ManagedRoom {
    const room = this.rooms.get(code.toUpperCase());
    if (!room) throw new Error('Room not found.');

    // Reconnection check!
    const existing = room.players.get(playerId);
    if (existing) {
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

    room.players.set(playerId, player);
    room.sockets.set(socketId, playerId);
    return room;
  }

  public handleDisconnect(socketId: string): ManagedRoom | null {
    for (const room of this.rooms.values()) {
      const pid = room.sockets.get(socketId);
      if (!pid) continue;
      room.sockets.delete(socketId);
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
    room.settings = {
      ...room.settings,
      ...partial,
      bossRush: partial.bossRush === undefined ? room.settings.bossRush : Boolean(partial.bossRush),
      maxPlayers: Math.max(1, Math.min(4, partial.maxPlayers ?? room.settings.maxPlayers)),
      turnTimerSec: Math.max(0, Math.min(120, partial.turnTimerSec ?? room.settings.turnTimerSec)),
    };
  }

  public setPlayerHero(room: ManagedRoom, playerId: string, heroClass: HeroClass): void {
    const p = room.players.get(playerId);
    if (!p || room.phase !== 'lobby') return;
    p.heroClass = heroClass;
  }

  public setPlayerReady(room: ManagedRoom, playerId: string, ready: boolean): void {
    const p = room.players.get(playerId);
    if (!p || room.phase !== 'lobby') return;
    p.ready = ready;
  }

  public startGame(room: ManagedRoom, playerId: string, resumeSaved = false): ServerStatePacket {
    if (room.hostId !== playerId) throw new Error('Only the host can start the dungeon.');

    if (resumeSaved) {
      const saved = this.loadSavedCampaign(room.code);
      if (saved) {
        room.engine = CoopEngine.fromState(saved);
        room.phase = 'playing';
        return {
          turnId: room.engine.state.turnId,
          state: room.engine.exportState(),
          events: room.engine.drainEvents(),
        };
      }
    }

    const seated = [...room.players.values()].filter((p) => !p.spectator);
    if (seated.length === 0) throw new Error('Need at least 1 seated player.');

    room.engine = new CoopEngine(
      room.code,
      room.settings,
      seated.map((p) => ({
        playerId: p.playerId,
        name: p.name,
        heroClass: p.heroClass,
        color: p.color,
        isBot: Boolean(p.isBot),
      }))
    );
    room.phase = 'playing';
    this.persistCampaign(room);

    return {
      turnId: room.engine.state.turnId,
      state: room.engine.exportState(),
      events: room.engine.drainEvents(),
    };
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
      roster: { playerId: string; name: string; heroClass: HeroClass; isBot?: boolean }[];
      myPlayerId: string;
      myName: string;
      spectator?: boolean;
    }
  ): { room: ManagedRoom; packet: ServerStatePacket } {
    const code = payload.code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'GN01';
    let room = this.rooms.get(code);

    // If room doesn't exist yet OR has a different seed (rematch!), create and auto-start with full roster
    if (!room || room.settings.seed !== payload.seed || !room.engine || Boolean(room.settings.bossRush) !== Boolean(payload.bossRush)) {
      const roster = payload.roster.slice(0, 4);
      const hostId = roster[0]?.playerId ?? payload.myPlayerId;
      const settings: CoopRoomSettings = {
        seed: payload.seed,
        difficulty: payload.difficulty === 'hard' ? 'hard' : 'normal',
        maxPlayers: Math.max(2, Math.min(4, roster.length)),
        maxDepth: payload.bossRush ? 25 : payload.maxDepth === 5 ? 5 : payload.maxDepth === 10 ? 10 : 25,
        bossRush: Boolean(payload.bossRush),
        hardcore: false,
        lootMode: 'free_for_all',
        turnTimerSec: 25,
        isPublic: false,
        roomName: `Game Night ${code}`,
      };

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

      const engine = new CoopEngine(
        code,
        settings,
        roster.map((m, idx) => ({
          playerId: m.playerId,
          name: m.name.slice(0, 18) || `Player ${idx + 1}`,
          heroClass: m.heroClass || (['warrior', 'mage', 'rogue', 'huntress'] as HeroClass[])[idx % 4],
          color: PLAYER_COLORS[idx % PLAYER_COLORS.length],
          isBot: Boolean(m.isBot),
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
      };
      this.rooms.set(code, room);
    }

    // Attach this socket to their hero (or as spectator)
    room.sockets.set(socketId, payload.myPlayerId);
    const existing = room.players.get(payload.myPlayerId);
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
      packet: {
        turnId: room.engine!.state.turnId,
        state: room.engine!.exportState(),
        events: room.engine!.drainEvents(),
      },
    };
  }

  public handleCommand(
    room: ManagedRoom,
    playerId: string,
    command: PlayerCommand,
    opts: { confirm?: boolean; expectedTurnId?: number } = {}
  ): { ok: boolean; error?: string; packet?: ServerStatePacket } {
    if (!room.engine || room.phase !== 'playing') {
      return { ok: false, error: 'Game is not running.' };
    }
    const p = room.players.get(playerId);
    if (!p || p.spectator) {
      return { ok: false, error: 'Spectators cannot issue gameplay commands.' };
    }

    const res = room.engine.handlePlayerCommand(playerId, command, opts);
    if (!res.ok) return { ok: false, error: res.error };

    if (room.engine.state.status !== 'playing') {
      room.phase = 'over';
    }
    this.persistCampaign(room);

    return {
      ok: true,
      packet: {
        turnId: room.engine.state.turnId,
        state: room.engine.exportState(),
        events: room.engine.drainEvents(),
      },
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

  public tickTurnTimers(): { room: ManagedRoom; packet: ServerStatePacket }[] {
    const now = Date.now();
    const resolved: { room: ManagedRoom; packet: ServerStatePacket }[] = [];
    for (const room of this.rooms.values()) {
      if (room.phase !== 'playing' || !room.engine) continue;
      const st = room.engine.state;
      let changed = false;
      if (st.turnMode === 'combat' && st.combatDeadline !== null && now >= st.combatDeadline) {
        if (room.engine.forceResolveTimeout()) changed = true;
      } else if (room.engine.tickBots()) {
        changed = true;
      }
      if (changed) {
        if (room.engine.state.status !== 'playing') room.phase = 'over';
        this.persistCampaign(room);
        resolved.push({
          room,
          packet: {
            turnId: room.engine.state.turnId,
            state: room.engine.exportState(),
            events: room.engine.drainEvents(),
          },
        });
      }
    }
    return resolved;
  }
}
