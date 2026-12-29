import { io, type Socket } from 'socket.io-client';
import { unpackWire } from '../core/wire';
import type { HeroClass } from '../core/types';
import { COOP_PROTOCOL, OUTDATED } from '../core/coopProtocol';
import { defaultCoopServerUrl, getOrCreatePlayerId, normCoopCode as normCode } from './coopUrl';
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

export { defaultCoopServerUrl, getOrCreatePlayerId };

export class CoopClient {
  private socket: Socket | null = null;
  public readonly playerId: string;
  /** Seat tokens per room, this device's own or an older server's; kept in localStorage so a reload can retake the hero. */
  private seatTokens = new Map<string, string>();
  private joinedRoom: { code: string; name: string; spectator: boolean } | null = null;
  private roomReady = false;
  private joining: Promise<boolean> | null = null;
  private serverUrl = '';
  /** How long the answer to a join may take before the caller hears "try again" (see askIn). */
  public answerMs = 8000;

  constructor(playerId?: string) {
    this.playerId = playerId ?? getOrCreatePlayerId();
  }

  private seatKey(code: string, playerId: string): string {
    return `spd_seat_${normCode(code)}_${playerId}`;
  }

  private sessionKey(): string {
    return `spd_coop_session_${this.playerId}`;
  }

  private storedRoom(serverUrl: string): { code: string; name: string; spectator: boolean } | null {
    try {
      const value = JSON.parse(sessionStorage.getItem(this.sessionKey()) ?? 'null');
      if (!value || value.serverUrl !== serverUrl || typeof value.code !== 'string' ||
          normCode(value.code) !== value.code || !value.code || typeof value.name !== 'string' ||
          typeof value.spectator !== 'boolean' || !this.getSeatToken(value.code, this.playerId)) return null;
      return { code: value.code, name: value.name, spectator: value.spectator };
    } catch {
      return null;
    }
  }

  public hasRestorableRoom(serverUrl: string): boolean {
    return Boolean(this.storedRoom(serverUrl));
  }

  private rememberRoom(room: { code: string; name: string; spectator: boolean }): void {
    this.joinedRoom = room;
    try {
      sessionStorage.setItem(this.sessionKey(), JSON.stringify({ ...room, serverUrl: this.serverUrl }));
    } catch {
      /* The in-memory room still supports reconnecting this page. */
    }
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

  /**
   * The secret that holds a seat. This device makes it, and keeps it, before it asks for the seat: an answer that comes
   * late or gets lost then costs nobody their hero, and neither does a reload in between.
   */
  private seatTokenFor(code: string, playerId: string): string {
    const known = this.getSeatToken(code, playerId);
    if (known) return known;
    const fresh = Array.from(crypto.getRandomValues(new Uint8Array(20)), (b) => b.toString(36).padStart(2, '0')).join('');
    this.rememberSeat(code, playerId, fresh);
    return fresh;
  }

  /**
   * Ask to be let into a room. After `answerMs` the caller hears "try again", but a yes still counts whenever it comes:
   * a phone that is building the 3D view, or a slow line, reads it late, and by then the server has given the seat.
   */
  private askIn(event: string, payload: object, heard: (res: any) => void): Promise<any> {
    return new Promise((resolve) => {
      const unheard = () => resolve({ ok: false, error: 'Could not reach the party server. Try again.' });
      const timer = setTimeout(unheard, this.answerMs);
      this.socket!.timeout(60_000).emit(event, payload, (err: Error | null, res: any) => {
        clearTimeout(timer);
        if (err) return unheard(); // the line dropped, or nothing for a whole minute
        heard(res);
        resolve(unpackWire(res));
      });
    });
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
      /** The server runs another version of the co-op rules: only a reload helps. */
      onOutdated?: () => void;
      onRejoinError?: (message: string) => void;
      /** #2693: back in the room. `last` is the action still unanswered when the line dropped, if any. */
      onRejoined?: (last: { label: string; counted: boolean } | null) => void;
    },
    options: { restoreRoom?: boolean } = {}
  ): void {
    this.disconnect();
    if (this.serverUrl && this.serverUrl !== serverUrl) this.joinedRoom = null;
    this.serverUrl = serverUrl;
    if (options.restoreRoom === false) this.joinedRoom = null;
    else this.joinedRoom ??= this.storedRoom(serverUrl);
    const useProxy =
      typeof window !== 'undefined' &&
      (serverUrl === window.location.origin || serverUrl.startsWith('https://'));
    const s = io(serverUrl, {
      path: useProxy ? '/coop-io' : '/socket.io',
      transports: useProxy ? ['polling'] : ['websocket', 'polling'],
      upgrade: !useProxy,
      reconnection: true,
      auth: { protocol: COOP_PROTOCOL },
    });
    this.socket = s;

    let dropped = false;
    s.on('connect', () => {
      handlers.onConnect?.();
      // Game Night reattaches through its own onConnect handler. Ordinary lobby seats need to reclaim
      // their room after Socket.IO gives the connection a new socket id.
      const room = this.joinedRoom;
      if (room) void this.joinRoom(room.code, room.name, room.spectator).then((res) => {
        if (this.socket !== s) return;
        if (!res.ok) { handlers.onRejoinError?.(res.error ?? 'Could not reconnect to the party.'); return; }
        if (res.lobby) handlers.onLobby?.(res.lobby);
        if (res.packet) handlers.onState?.(res.packet);
        if (!dropped) return;
        dropped = false;
        const open = this.unanswered;
        this.unanswered = null;
        if (!open) { handlers.onRejoined?.(null); return; }
        s.timeout(8000).emit('action_status', open.id, (err: Error | null, st: { ok?: boolean; counted?: boolean } | undefined) => {
          if (this.socket === s) handlers.onRejoined?.({ label: open.label, counted: !err && Boolean(st?.counted) });
        });
      });
    });
    s.on('disconnect', () => { dropped = true; this.roomReady = false; handlers.onDisconnect?.(); });
    s.on('lobby_update', (lobby: LobbyState) => handlers.onLobby?.(lobby));
    s.on('state_update', (packet: ServerStatePacket) => handlers.onState?.(unpackWire(packet)));
    s.on('map_ping', (ping: MapPing) => handlers.onPing?.(ping));
    s.on('chat_message', (msg: ChatMessage) => handlers.onChat?.(msg));
    s.on('connect_error', (err) => (err.message === OUTDATED && handlers.onOutdated ? handlers.onOutdated() : handlers.onError?.()));
  }

  public disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.roomReady = false;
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
    if (!this.socket?.connected) return Promise.resolve({ ok: false, error: 'Not connected.' });
    const seatToken = code ? this.seatTokenFor(code, this.playerId) : undefined;
    return this.askIn('create_room', { playerId: this.playerId, name, settings, code, seatToken }, (res) => {
      this.rememberSeat(res?.lobby?.roomCode, this.playerId, res?.seatToken);
      if (res?.ok && res?.lobby?.roomCode) {
        this.rememberRoom({ code: res.lobby.roomCode, name, spectator: false });
        this.roomReady = true;
      }
    });
  }

  public joinRoom(
    code: string,
    name: string,
    spectator = false
  ): Promise<{ ok: boolean; lobby?: LobbyState; state?: CoopGameState | null; packet?: ServerStatePacket | null; chat?: ChatMessage[]; error?: string }> {
    if (!this.socket?.connected) return Promise.resolve({ ok: false, error: 'Not connected.' });
    const seatToken = this.seatTokenFor(code, this.playerId);
    return this.askIn('join_room', { code, playerId: this.playerId, name, spectator, seatToken }, (res) => {
      this.rememberSeat(res?.lobby?.roomCode, this.playerId, res?.seatToken);
      if (res?.ok && res?.lobby?.roomCode) {
        this.rememberRoom({ code: res.lobby.roomCode, name, spectator });
        this.roomReady = true;
      }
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
    if (this.socket?.connected && this.roomReady) this.socket.emit('update_settings', partial);
  }

  /** Phase 6: choose a team in a competitive lobby (the host may move anyone, bots included). */
  public setTeam(team: number | null, playerId?: string): void {
    if (this.socket?.connected && this.roomReady) this.socket.emit('set_team', { team, playerId });
  }

  public selectHero(heroClass: HeroClass): void {
    if (this.socket?.connected && this.roomReady) this.socket.emit('select_hero', heroClass);
  }

  public setReady(ready: boolean): void {
    if (this.socket?.connected && this.roomReady) this.socket.emit('set_ready', ready);
  }

  public addBot(heroClass?: HeroClass): void {
    if (this.socket?.connected && this.roomReady) this.socket.emit('add_bot', heroClass);
  }

  public removeBot(botId: string): void {
    if (this.socket?.connected && this.roomReady) this.socket.emit('remove_bot', botId);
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
    if (!this.socket?.connected) return Promise.resolve({ ok: false, error: 'Not connected.' });
    const seatToken = this.seatTokenFor(payload.code, payload.myPlayerId);
    return this.askIn('ensure_game_night_match', { ...payload, seatToken }, (res) => {
      this.rememberSeat(res?.lobby?.roomCode, payload.myPlayerId, res?.seatToken);
      if (res?.ok) { this.joinedRoom = null; this.roomReady = true; }
    });
  }

  public startGame(resumeSaved = false): Promise<{ ok: boolean; packet?: ServerStatePacket; error?: string }> {
    return new Promise((resolve) => {
      if (!this.socket?.connected || !this.roomReady) return resolve({ ok: false, error: 'Not connected.' });
      this.socket.timeout(8000).emit('start_game', { resumeSaved }, (err: Error | null, res: any) => resolve(err ? { ok: false, error: 'Could not reach the party server.' } : unpackWire(res)));
    });
  }

  private actionSeq = 0;
  /** The last action sent that the server has not answered yet. */
  private unanswered: { id: string; label: string } | null = null;

  /** Host, once a match is over: play again on a fresh seed, or take everyone back to the lobby. */
  public afterMatch(choice: 'rematch' | 'lobby'): Promise<{ ok: boolean; error?: string }> {
    return new Promise((resolve) => {
      if (!this.socket?.connected || !this.roomReady) return resolve({ ok: false, error: 'Not connected.' });
      this.socket.timeout(8000).emit('after_match', { choice }, (err: Error | null, res: any) => resolve(err ? { ok: false, error: 'Could not reach the party server.' } : unpackWire(res) ?? { ok: false }));
    });
  }

  /**
   * The dungeon can be on screen before the server's answer to the join: a phone that is still setting up the 3D view
   * reads it seconds late. What is pressed meanwhile waits for it, in order, and is not thrown away.
   */
  private joined(ms = 6000): Promise<boolean> {
    if (this.roomReady) return Promise.resolve(true);
    return (this.joining ??= new Promise<boolean>((resolve) => {
      const until = Date.now() + ms;
      const look = () => {
        if (this.roomReady || !this.socket?.connected || Date.now() >= until) resolve(this.roomReady);
        else setTimeout(look, 50);
      };
      look();
    }).finally(() => { this.joining = null; }));
  }

  public async sendCommand(
    command: PlayerCommand,
    opts: { confirm?: boolean; expectedTurnId?: number; expectedDepth?: number; expectedTurnMode?: 'combat' | 'exploration'; actionId?: string; asHeroId?: string } = {}
  ): Promise<{ ok: boolean; error?: string; duplicate?: boolean; stateRevision?: number }> {
    const inRoom = this.socket?.connected && (await this.joined());
    return new Promise((resolve) => {
      if (!inRoom || !this.socket?.connected) return resolve({ ok: false, error: 'Reconnecting to the party. Try again shortly.' });
      const actionId = opts.actionId ?? `${this.playerId}_${Date.now().toString(36)}_${++this.actionSeq}`;
      this.unanswered = { id: actionId, label: command.type };
      this.socket.timeout(8000).emit('command', { command, ...opts, actionId }, (err: Error | null, res: any) => {
        if (!err && this.unanswered?.id === actionId) this.unanswered = null;
        if (err) return resolve({ ok: false, error: 'Connection interrupted. Check the party state before trying again.' });
        resolve(unpackWire(res));
      });
    });
  }

  public requestSync(): Promise<{ ok: boolean; lobby?: LobbyState; packet?: ServerStatePacket | null; error?: string }> {
    return new Promise((resolve) => {
      if (!this.socket?.connected || !this.roomReady) return resolve({ ok: false, error: 'Not connected.' });
      this.socket.timeout(8000).emit('request_sync', (err: Error | null, res: any) => resolve(err ? { ok: false, error: 'Unable to sync with the party.' } : unpackWire(res)));
    });
  }

  public takeoverHero(targetHeroId: string | null): Promise<{ ok: boolean; error?: string }> {
    return new Promise((resolve) => {
      if (!this.socket?.connected || !this.roomReady) return resolve({ ok: false, error: 'Not connected.' });
      this.socket.timeout(8000).emit('takeover_hero', { targetHeroId }, (err: Error | null, res: any) =>
        resolve(err ? { ok: false, error: 'Could not reach the party server.' } : unpackWire(res) ?? { ok: false })
      );
    });
  }

  public sendPing(kind: PingKind, x: number, y: number): void {
    if (this.socket?.connected && this.roomReady) this.socket.emit('ping_map', { kind, x, y });
  }

  public sendChat(text: string): void {
    if (this.socket?.connected && this.roomReady) this.socket.emit('chat', text);
  }
}
