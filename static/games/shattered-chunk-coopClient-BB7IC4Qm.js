var y = Object.defineProperty;
var p = (i, e, t) => e in i ? y(i, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : i[e] = t;
var a = (i, e, t) => p(i, typeof e != "symbol" ? e + "" : e, t);
import { l as b } from "./shattered-chunk-socket-JQzarwh2.js";
import { dJ as R, dK as l } from "./shattered-chunk-gameNightEntry-Bn9YP1vx.js";
import { dL as O } from "./shattered-chunk-gameNightEntry-Bn9YP1vx.js";
function g(i) {
  const e = new Array(i.t.length);
  for (let t = 0; t < i.t.length; t++) {
    const o = i.f[t], r = {
      type: i.t[t],
      visible: (o & 1) !== 0,
      explored: (o & 2) !== 0,
      fire: 0,
      toxicGas: 0,
      paralyticGas: 0,
      variant: o >> 2,
      roomId: i.r[t]
    }, n = i.x[t];
    n && Object.assign(r, n), e[t] = r;
  }
  return e;
}
function u(i) {
  if (i?.floors)
    for (const e of Object.values(i.floors))
      e && e.tilesPacked && !e.tiles && (e.tiles = g(e.tilesPacked), delete e.tilesPacked);
}
function d(i) {
  const e = i;
  return e && typeof e == "object" && (u(e.state), u(e.packet?.state)), i;
}
const _ = 2, C = "torchworn-outdated";
class I {
  constructor(e) {
    a(this, "socket", null);
    a(this, "playerId");
    /** Seat tokens the server handed us, per room; kept in localStorage so a reload can retake the hero. */
    a(this, "seatTokens", /* @__PURE__ */ new Map());
    a(this, "joinedRoom", null);
    a(this, "roomReady", !1);
    a(this, "serverUrl", "");
    a(this, "actionSeq", 0);
    /** The last action sent that the server has not answered yet. */
    a(this, "unanswered", null);
    this.playerId = e ?? R();
  }
  seatKey(e, t) {
    return `spd_seat_${l(e)}_${t}`;
  }
  sessionKey() {
    return `spd_coop_session_${this.playerId}`;
  }
  storedRoom(e) {
    try {
      const t = JSON.parse(sessionStorage.getItem(this.sessionKey()) ?? "null");
      return !t || t.serverUrl !== e || typeof t.code != "string" || l(t.code) !== t.code || !t.code || typeof t.name != "string" || typeof t.spectator != "boolean" || !this.getSeatToken(t.code, this.playerId) ? null : { code: t.code, name: t.name, spectator: t.spectator };
    } catch {
      return null;
    }
  }
  hasRestorableRoom(e) {
    return !!this.storedRoom(e);
  }
  rememberRoom(e) {
    this.joinedRoom = e;
    try {
      sessionStorage.setItem(this.sessionKey(), JSON.stringify({ ...e, serverUrl: this.serverUrl }));
    } catch {
    }
  }
  getSeatToken(e, t) {
    const o = this.seatKey(e, t), r = this.seatTokens.get(o);
    if (r) return r;
    try {
      return localStorage.getItem(o) ?? void 0;
    } catch {
      return;
    }
  }
  rememberSeat(e, t, o) {
    if (!e || typeof o != "string" || !o) return;
    const r = this.seatKey(e, t);
    this.seatTokens.set(r, o);
    try {
      localStorage.setItem(r, o);
    } catch {
    }
  }
  connect(e, t, o = {}) {
    this.disconnect(), this.serverUrl && this.serverUrl !== e && (this.joinedRoom = null), this.serverUrl = e, o.restoreRoom === !1 ? this.joinedRoom = null : this.joinedRoom ?? (this.joinedRoom = this.storedRoom(e));
    const r = typeof window < "u" && (e === window.location.origin || e.startsWith("https://")), n = b(e, {
      path: r ? "/coop-io" : "/socket.io",
      transports: r ? ["polling"] : ["websocket", "polling"],
      upgrade: !r,
      reconnection: !0,
      auth: { protocol: _ }
    });
    this.socket = n;
    let c = !1;
    n.on("connect", () => {
      t.onConnect?.();
      const s = this.joinedRoom;
      s && this.joinRoom(s.code, s.name, s.spectator).then((h) => {
        if (this.socket !== n) return;
        if (!h.ok) {
          t.onRejoinError?.(h.error ?? "Could not reconnect to the party.");
          return;
        }
        if (h.lobby && t.onLobby?.(h.lobby), h.packet && t.onState?.(h.packet), !c) return;
        c = !1;
        const m = this.unanswered;
        if (this.unanswered = null, !m) {
          t.onRejoined?.(null);
          return;
        }
        n.timeout(8e3).emit("action_status", m.id, (f, k) => {
          this.socket === n && t.onRejoined?.({ label: m.label, counted: !f && !!k?.counted });
        });
      });
    }), n.on("disconnect", () => {
      c = !0, this.roomReady = !1, t.onDisconnect?.();
    }), n.on("lobby_update", (s) => t.onLobby?.(s)), n.on("state_update", (s) => t.onState?.(d(s))), n.on("map_ping", (s) => t.onPing?.(s)), n.on("chat_message", (s) => t.onChat?.(s)), n.on("connect_error", (s) => s.message === C && t.onOutdated ? t.onOutdated() : t.onError?.());
  }
  disconnect() {
    this.socket && (this.socket.disconnect(), this.socket = null), this.roomReady = !1;
  }
  listRooms() {
    return new Promise((e) => {
      if (!this.socket) return e([]);
      this.socket.emit("list_rooms", (t) => e(t ?? []));
    });
  }
  createRoom(e, t, o) {
    return new Promise((r) => {
      if (!this.socket?.connected) return r({ ok: !1, error: "Not connected." });
      const n = o ? this.getSeatToken(o, this.playerId) : void 0;
      this.socket.timeout(8e3).emit("create_room", { playerId: this.playerId, name: e, settings: t, code: o, seatToken: n }, (c, s) => {
        if (c) return r({ ok: !1, error: "Could not reach the party server. Try again." });
        this.rememberSeat(s?.lobby?.roomCode, this.playerId, s?.seatToken), s?.ok && s?.lobby?.roomCode && (this.rememberRoom({ code: s.lobby.roomCode, name: e, spectator: !1 }), this.roomReady = !0), r(d(s));
      });
    });
  }
  joinRoom(e, t, o = !1) {
    return new Promise((r) => {
      if (!this.socket?.connected) return r({ ok: !1, error: "Not connected." });
      const n = this.getSeatToken(e, this.playerId);
      this.socket.timeout(8e3).emit("join_room", { code: e, playerId: this.playerId, name: t, spectator: o, seatToken: n }, (c, s) => {
        if (c) return r({ ok: !1, error: "Could not reach the party server. Try again." });
        this.rememberSeat(s?.lobby?.roomCode, this.playerId, s?.seatToken), s?.ok && s?.lobby?.roomCode && (this.rememberRoom({ code: s.lobby.roomCode, name: t, spectator: o }), this.roomReady = !0), r(d(s));
      });
    });
  }
  /** Phase 7: the co-op server's own timing and traffic numbers (null when not connected or on an older server). */
  serverStats() {
    return new Promise((e) => {
      if (!this.socket?.connected) return e(null);
      const t = setTimeout(() => e(null), 2e3);
      this.socket.emit("server_stats", (o) => {
        clearTimeout(t), e(o && typeof o == "object" ? o : null);
      });
    });
  }
  updateSettings(e) {
    this.socket?.connected && this.roomReady && this.socket.emit("update_settings", e);
  }
  /** Phase 6: choose a team in a competitive lobby (the host may move anyone, bots included). */
  setTeam(e, t) {
    this.socket?.connected && this.roomReady && this.socket.emit("set_team", { team: e, playerId: t });
  }
  selectHero(e) {
    this.socket?.connected && this.roomReady && this.socket.emit("select_hero", e);
  }
  setReady(e) {
    this.socket?.connected && this.roomReady && this.socket.emit("set_ready", e);
  }
  addBot(e) {
    this.socket?.connected && this.roomReady && this.socket.emit("add_bot", e);
  }
  removeBot(e) {
    this.socket?.connected && this.roomReady && this.socket.emit("remove_bot", e);
  }
  ensureGameNightMatch(e) {
    return new Promise((t) => {
      if (!this.socket?.connected) return t({ ok: !1, error: "Not connected." });
      const o = this.getSeatToken(e.code, e.myPlayerId);
      this.socket.timeout(8e3).emit("ensure_game_night_match", { ...e, seatToken: o }, (r, n) => {
        if (r) return t({ ok: !1, error: "Could not reach the party server. Try again." });
        this.rememberSeat(n?.lobby?.roomCode, e.myPlayerId, n?.seatToken), n?.ok && (this.joinedRoom = null, this.roomReady = !0), t(d(n));
      });
    });
  }
  startGame(e = !1) {
    return new Promise((t) => {
      if (!this.socket?.connected || !this.roomReady) return t({ ok: !1, error: "Not connected." });
      this.socket.timeout(8e3).emit("start_game", { resumeSaved: e }, (o, r) => t(o ? { ok: !1, error: "Could not reach the party server." } : d(r)));
    });
  }
  /** Host, once a match is over: play again on a fresh seed, or take everyone back to the lobby. */
  afterMatch(e) {
    return new Promise((t) => {
      if (!this.socket?.connected || !this.roomReady) return t({ ok: !1, error: "Not connected." });
      this.socket.timeout(8e3).emit("after_match", { choice: e }, (o, r) => t(o ? { ok: !1, error: "Could not reach the party server." } : d(r) ?? { ok: !1 }));
    });
  }
  sendCommand(e, t = {}) {
    return new Promise((o) => {
      if (!this.socket?.connected || !this.roomReady) return o({ ok: !1, error: "Reconnecting to the party. Try again shortly." });
      const r = t.actionId ?? `${this.playerId}_${Date.now().toString(36)}_${++this.actionSeq}`;
      this.unanswered = { id: r, label: e.type }, this.socket.timeout(8e3).emit("command", { command: e, ...t, actionId: r }, (n, c) => {
        if (!n && this.unanswered?.id === r && (this.unanswered = null), n) return o({ ok: !1, error: "Connection interrupted. Check the party state before trying again." });
        o(d(c));
      });
    });
  }
  requestSync() {
    return new Promise((e) => {
      if (!this.socket?.connected || !this.roomReady) return e({ ok: !1, error: "Not connected." });
      this.socket.timeout(8e3).emit("request_sync", (t, o) => e(t ? { ok: !1, error: "Unable to sync with the party." } : d(o)));
    });
  }
  takeoverHero(e) {
    return new Promise((t) => {
      if (!this.socket?.connected || !this.roomReady) return t({ ok: !1, error: "Not connected." });
      this.socket.timeout(8e3).emit(
        "takeover_hero",
        { targetHeroId: e },
        (o, r) => t(o ? { ok: !1, error: "Could not reach the party server." } : d(r) ?? { ok: !1 })
      );
    });
  }
  sendPing(e, t, o) {
    this.socket?.connected && this.roomReady && this.socket.emit("ping_map", { kind: e, x: t, y: o });
  }
  sendChat(e) {
    this.socket?.connected && this.roomReady && this.socket.emit("chat", e);
  }
}
export {
  I as CoopClient,
  O as defaultCoopServerUrl,
  R as getOrCreatePlayerId
};
