import { io, type Socket } from 'socket.io-client';
import { unpackWire } from '../core/wire';
import type { HeroClass } from '../core/types';
import type {
  ChatMessage,
  CoopGameState,
  CoopRoomSettings,
  LobbyState,
  MapPing,
  PingKind,
  PlayerCommand,
  PublicRoomSummary,
  ServerStatePacket,
} from '../core/coopTypes';

export function getOrCreatePlayerId(): string {
  try {
    let id = localStorage.getItem('spd_player_id');
    if (!id) {
      id = `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem('spd_player_id', id);
    }
    return id;
  } catch {
    return `p_${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function defaultCoopServerUrl(): string {
  if (typeof window === 'undefined') return 'http://localhost:8001';
  const override = (window as unknown as { __SPD_COOP_URL__?: string }).__SPD_COOP_URL__;
  if (typeof override === 'string' && override) return override;
  // When running inside Game Night (https://:8000 or http://:8000), use same-origin /coop-io proxy!
  if (window.location.protocol === 'https:' || window.location.port === '8000') {
    return window.location.origin;
  }
  const host = window.location.hostname || 'localhost';
  return `http://${host}:8001`;
}

/** Room codes as the server stores them. */
function normCode(code: string, max = 8): string {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, max);
}

export class CoopClient {
  private socket: Socket | null = null;
  public readonly playerId: string;
  /** Seat tokens the server handed us, per room; kept in localStorage so a reload can retake the hero. */
  private seatTokens = new Map<string, string>();

  constructor(playerId?: string) {
    this.playerId = playerId ?? getOrCreatePlayerId();
  }

  private seatKey(code: string, playerId: string): string {
    return `spd_seat_${normCode(code)}_${playerId}`;
  }

  private getSeatToken(code: string, playerId: string): string | undefined {
    const key = this.seatKey(code, playerId);
    const mem = this.seatTokens.get(key);
    if (mem) return mem;
    try {
      return localStorage.getItem(key) ?? undefined;
    } catch {
      return undefined;
    }
  }

  private rememberSeat(code: string | undefined, playerId: string, token: unknown): void {
    if (!code || typeof token !== 'string' || !token) return;
    const key = this.seatKey(code, playerId);
    this.seatTokens.set(key, token);
    try {
      localStorage.setItem(key, token);
    } catch {
      /* private mode: the in-memory copy still covers reconnects this session */
    }
  }

  public connect(
    serverUrl: string,
    handlers: {
      onConnect?: () => void;
      onDisconnect?: () => void;
      onLobby?: (lobby: LobbyState) => void;
      onState?: (packet: ServerStatePacket) => void;
      onPing?: (ping: MapPing) => void;
      onChat?: (msg: ChatMessage) => void;
      onError?: () => void;
    }
  ): void {
    this.disconnect();
    const useProxy =
      typeof window !== 'undefined' &&
      (serverUrl === window.location.origin || serverUrl.startsWith('https://'));
    const s = io(serverUrl, {
      path: useProxy ? '/coop-io' : '/socket.io',
      transports: useProxy ? ['polling'] : ['websocket', 'polling'],
      upgrade: !useProxy,
      reconnection: true,
    });
    this.socket = s;

    s.on('connect', () => handlers.onConnect?.());
    s.on('disconnect', () => handlers.onDisconnect?.());
    s.on('lobby_update', (lobby: LobbyState) => handlers.onLobby?.(lobby));
    s.on('state_update', (packet: ServerStatePacket) => handlers.onState?.(unpackWire(packet)));
    s.on('map_ping', (ping: MapPing) => handlers.onPing?.(ping));
    s.on('chat_message', (msg: ChatMessage) => handlers.onChat?.(msg));
    s.on('connect_error', () => handlers.onError?.());
  }

  public disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  public listRooms(): Promise<PublicRoomSummary[]> {
    return new Promise((resolve) => {
      if (!this.socket) return resolve([]);
      this.socket.emit('list_rooms', (rooms: PublicRoomSummary[]) => resolve(rooms ?? []));
    });
  }

  public createRoom(
    name: string,
    settings?: Partial<CoopRoomSettings>,
    code?: string
  ): Promise<{ ok: boolean; lobby?: LobbyState; state?: CoopGameState | null; error?: string }> {
    return new Promise((resolve) => {
      if (!this.socket) return resolve({ ok: false, error: 'Not connected.' });
      this.socket.emit('create_room', { playerId: this.playerId, name, settings, code }, (res: any) => {
        this.rememberSeat(res?.lobby?.roomCode, this.playerId, res?.seatToken);
        resolve(unpackWire(res));
      });
    });
  }

  public joinRoom(
    code: string,
    name: string,
    spectator = false
  ): Promise<{ ok: boolean; lobby?: LobbyState; state?: CoopGameState | null; chat?: ChatMessage[]; error?: string }> {
    return new Promise((resolve) => {
      if (!this.socket) return resolve({ ok: false, error: 'Not connected.' });
      const seatToken = this.getSeatToken(code, this.playerId);
      this.socket.emit('join_room', { code, playerId: this.playerId, name, spectator, seatToken }, (res: any) => {
        this.rememberSeat(res?.lobby?.roomCode, this.playerId, res?.seatToken);
        resolve(unpackWire(res));
      });
    });
  }

  /** Phase 7: the co-op server's own timing and traffic numbers (null when not connected or on an older server). */
  public serverStats(): Promise<Record<string, any> | null> {
    return new Promise((resolve) => {
      if (!this.socket?.connected) return resolve(null);
      const t = setTimeout(() => resolve(null), 2000);
      this.socket.emit('server_stats', (res: any) => {
        clearTimeout(t);
        resolve(res && typeof res === 'object' ? res : null);
      });
    });
  }

  public updateSettings(partial: Partial<CoopRoomSettings>): void {
    this.socket?.emit('update_settings', partial);
  }

  /** Phase 6: choose a team in a competitive lobby (the host may move anyone, bots included). */
  public setTeam(team: number | null, playerId?: string): void {
    this.socket?.emit('set_team', { team, playerId });
  }

  public selectHero(heroClass: HeroClass): void {
    this.socket?.emit('select_hero', heroClass);
  }

  public setReady(ready: boolean): void {
    this.socket?.emit('set_ready', ready);
  }

  public addBot(heroClass?: HeroClass): void {
    this.socket?.emit('add_bot', heroClass);
  }

  public removeBot(botId: string): void {
    this.socket?.emit('remove_bot', botId);
  }

  public ensureGameNightMatch(payload: {
    code: string;
    seed: string;
    difficulty: 'normal' | 'hard';
    maxDepth: number;
    bossRush?: boolean;
    /** Round 2 Hearth: this player's unlocked pools (the server uses the host's). */
    unlocks?: { boons: string[]; relics: string[]; encounters: string[] };
    roster: { playerId: string; name: string; heroClass: HeroClass; isBot?: boolean; team?: number }[];
    myPlayerId: string;
    myName: string;
    spectator?: boolean;
    mode?: string;
    comp?: Record<string, unknown>;
    /** Game Night's game number: a new one is a new match even on the same seed (Daily mode rematch). */
    matchNo?: number;
  }): Promise<{ ok: boolean; lobby?: LobbyState; packet?: ServerStatePacket; error?: string }> {
    return new Promise((resolve) => {
      if (!this.socket) return resolve({ ok: false, error: 'Not connected.' });
      const seatToken = this.getSeatToken(payload.code, payload.myPlayerId);
      this.socket.emit('ensure_game_night_match', { ...payload, seatToken }, (res: any) => {
        this.rememberSeat(res?.lobby?.roomCode, payload.myPlayerId, res?.seatToken);
        resolve(unpackWire(res));
      });
    });
  }

  public startGame(resumeSaved = false): Promise<{ ok: boolean; packet?: ServerStatePacket; error?: string }> {
    return new Promise((resolve) => {
      if (!this.socket) return resolve({ ok: false, error: 'Not connected.' });
      this.socket.emit('start_game', { resumeSaved }, (res: any) => resolve(unpackWire(res)));
    });
  }

  private actionSeq = 0;

  /** Host, once a match is over: play again on a fresh seed, or take everyone back to the lobby. */
  public afterMatch(choice: 'rematch' | 'lobby'): Promise<{ ok: boolean; error?: string }> {
    return new Promise((resolve) => {
      if (!this.socket) return resolve({ ok: false, error: 'Not connected.' });
      this.socket.emit('after_match', { choice }, (res: any) => resolve(unpackWire(res) ?? { ok: false }));
    });
  }

  public sendCommand(
    command: PlayerCommand,
    opts: { confirm?: boolean; expectedTurnId?: number; expectedDepth?: number; actionId?: string } = {}
  ): Promise<{ ok: boolean; error?: string; duplicate?: boolean; stateRevision?: number }> {
    return new Promise((resolve) => {
      if (!this.socket) return resolve({ ok: false, error: 'Not connected.' });
      const actionId = opts.actionId ?? `${this.playerId}_${Date.now().toString(36)}_${++this.actionSeq}`;
      this.socket.emit('command', { command, ...opts, actionId }, (res: any) => resolve(unpackWire(res)));
    });
  }

  public requestSync(): Promise<{ ok: boolean; lobby?: LobbyState; packet?: ServerStatePacket | null; error?: string }> {
    return new Promise((resolve) => {
      if (!this.socket) return resolve({ ok: false, error: 'Not connected.' });
      this.socket.emit('request_sync', (res: any) => resolve(unpackWire(res)));
    });
  }

  public sendPing(kind: PingKind, x: number, y: number): void {
    this.socket?.emit('ping_map', { kind, x, y });
  }

  public sendChat(text: string): void {
    this.socket?.emit('chat', text);
  }
}
