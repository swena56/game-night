var y = Object.defineProperty;
var p = (r, e, t) => e in r ? y(r, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : r[e] = t;
var a = (r, e, t) => p(r, typeof e != "symbol" ? e + "" : e, t);
import { l as R } from "./torchworn-chunk-socket-JQzarwh2.js";
import { ed as b, ee as l } from "./torchworn-chunk-gameNightEntry-DmOnE1OR.js";
import { ef as v } from "./torchworn-chunk-gameNightEntry-DmOnE1OR.js";
function g(r) {
  const e = new Array(r.t.length);
  for (let t = 0; t < r.t.length; t++) {
    const o = r.f[t], s = {
      type: r.t[t],
      visible: (o & 1) !== 0,
      explored: (o & 2) !== 0,
      fire: 0,
      toxicGas: 0,
      paralyticGas: 0,
      variant: o >> 2,
      roomId: r.r[t]
    }, n = r.x[t];
    n && Object.assign(s, n), e[t] = s;
  }
  return e;
}
function u(r) {
  if (r?.floors)
    for (const e of Object.values(r.floors))
      e && e.tilesPacked && !e.tiles && (e.tiles = g(e.tilesPacked), delete e.tilesPacked);
}
function m(r) {
  const e = r;
  return e && typeof e == "object" && (u(e.state), u(e.packet?.state)), r;
}
const _ = 4, w = "torchworn-outdated";
class S {
  constructor(e) {
    a(this, "socket", null);
    a(this, "playerId");
    /** Seat tokens per room, this device's own or an older server's; kept in localStorage so a reload can retake the hero. */
    a(this, "seatTokens", /* @__PURE__ */ new Map());
    a(this, "joinedRoom", null);
    a(this, "roomReady", !1);
    a(this, "joining", null);
    a(this, "serverUrl", "");
    /** How long the answer to a join may take before the caller hears "try again" (see askIn). */
    a(this, "answerMs", 8e3);
    a(this, "actionSeq", 0);
    /** The last action sent that the server has not answered yet. */
    a(this, "unanswered", null);
    this.playerId = e ?? b();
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
    const o = this.seatKey(e, t), s = this.seatTokens.get(o);
    if (s) return s;
    try {
      return localStorage.getItem(o) ?? void 0;
    } catch {
      return;
    }
  }
  rememberSeat(e, t, o) {
    if (!e || typeof o != "string" || !o) return;
    const s = this.seatKey(e, t);
    this.seatTokens.set(s, o);
    try {
      localStorage.setItem(s, o);
    } catch {
    }
  }
  /**
   * The secret that holds a seat. This device makes it, and keeps it, before it asks for the seat: an answer that comes
   * late or gets lost then costs nobody their hero, and neither does a reload in between.
   */
  seatTokenFor(e, t) {
    const o = this.getSeatToken(e, t);
    if (o) return o;
    const s = Array.from(crypto.getRandomValues(new Uint8Array(20)), (n) => n.toString(36).padStart(2, "0")).join("");
    return this.rememberSeat(e, t, s), s;
  }
  /**
   * Ask to be let into a room. After `answerMs` the caller hears "try again", but a yes still counts whenever it comes:
   * a phone that is building the 3D view, or a slow line, reads it late, and by then the server has given the seat.
   */
  askIn(e, t, o) {
    return new Promise((s) => {
      const n = () => s({ ok: !1, error: "Could not reach the party server. Try again." }), h = setTimeout(n, this.answerMs);
      this.socket.timeout(6e4).emit(e, t, (i, c) => {
        if (clearTimeout(h), i) return n();
        o(c), s(m(c));
      });
    });
  }
  connect(e, t, o = {}) {
    this.disconnect(), this.serverUrl && this.serverUrl !== e && (this.joinedRoom = null), this.serverUrl = e, o.restoreRoom === !1 ? this.joinedRoom = null : this.joinedRoom ?? (this.joinedRoom = this.storedRoom(e));
    const s = typeof window < "u" && (e === window.location.origin || e.startsWith("https://")), n = R(e, {
      path: s ? "/coop-io" : "/socket.io",
      transports: s ? ["polling"] : ["websocket", "polling"],
      upgrade: !s,
      reconnection: !0,
      auth: { protocol: _ }
    });
    this.socket = n;
    let h = !1;
    n.on("connect", () => {
      t.onConnect?.();
      const i = this.joinedRoom;
      i && this.joinRoom(i.code, i.name, i.spectator).then((c) => {
        if (this.socket !== n) return;
        if (!c.ok) {
          t.onRejoinError?.(c.error ?? "Could not reconnect to the party.");
          return;
        }
        if (c.lobby && t.onLobby?.(c.lobby), c.packet && t.onState?.(c.packet), !h) return;
        h = !1;
        const d = this.unanswered;
        if (this.unanswered = null, !d) {
          t.onRejoined?.(null);
          return;
        }
        n.timeout(8e3).emit("action_status", d.id, (f, k) => {
          this.socket === n && t.onRejoined?.({ label: d.label, counted: !f && !!k?.counted });
        });
      });
    }), n.on("disconnect", () => {
      h = !0, this.roomReady = !1, t.onDisconnect?.();
    }), n.on("lobby_update", (i) => t.onLobby?.(i)), n.on("state_update", (i) => t.onState?.(m(i))), n.on("map_ping", (i) => t.onPing?.(i)), n.on("chat_message", (i) => t.onChat?.(i)), n.on("connect_error", (i) => i.message === w && t.onOutdated ? t.onOutdated() : t.onError?.());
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
    if (!this.socket?.connected) return Promise.resolve({ ok: !1, error: "Not connected." });
    const s = o ? this.seatTokenFor(o, this.playerId) : void 0;
    return this.askIn("create_room", { playerId: this.playerId, name: e, settings: t, code: o, seatToken: s }, (n) => {
      this.rememberSeat(n?.lobby?.roomCode, this.playerId, n?.seatToken), n?.ok && n?.lobby?.roomCode && (this.rememberRoom({ code: n.lobby.roomCode, name: e, spectator: !1 }), this.roomReady = !0);
    });
  }
  joinRoom(e, t, o = !1) {
    if (!this.socket?.connected) return Promise.resolve({ ok: !1, error: "Not connected." });
    const s = this.seatTokenFor(e, this.playerId);
    return this.askIn("join_room", { code: e, playerId: this.playerId, name: t, spectator: o, seatToken: s }, (n) => {
      this.rememberSeat(n?.lobby?.roomCode, this.playerId, n?.seatToken), n?.ok && n?.lobby?.roomCode && (this.rememberRoom({ code: n.lobby.roomCode, name: t, spectator: o }), this.roomReady = !0);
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
    if (!this.socket?.connected) return Promise.resolve({ ok: !1, error: "Not connected." });
    const t = this.seatTokenFor(e.code, e.myPlayerId);
    return this.askIn("ensure_game_night_match", { ...e, seatToken: t }, (o) => {
      this.rememberSeat(o?.lobby?.roomCode, e.myPlayerId, o?.seatToken), o?.ok && (this.joinedRoom = null, this.roomReady = !0);
    });
  }
  startGame(e = !1) {
    return new Promise((t) => {
      if (!this.socket?.connected || !this.roomReady) return t({ ok: !1, error: "Not connected." });
      this.socket.timeout(8e3).emit("start_game", { resumeSaved: e }, (o, s) => t(o ? { ok: !1, error: "Could not reach the party server." } : m(s)));
    });
  }
  /** Host, once a match is over: play again on a fresh seed, or take everyone back to the lobby. */
  afterMatch(e) {
    return new Promise((t) => {
      if (!this.socket?.connected || !this.roomReady) return t({ ok: !1, error: "Not connected." });
      this.socket.timeout(8e3).emit("after_match", { choice: e }, (o, s) => t(o ? { ok: !1, error: "Could not reach the party server." } : m(s) ?? { ok: !1 }));
    });
  }
  /**
   * The dungeon can be on screen before the server's answer to the join: a phone that is still setting up the 3D view
   * reads it seconds late. What is pressed meanwhile waits for it, in order, and is not thrown away.
   */
  joined(e = 6e3) {
    return this.roomReady ? Promise.resolve(!0) : this.joining ?? (this.joining = new Promise((t) => {
      const o = Date.now() + e, s = () => {
        this.roomReady || !this.socket?.connected || Date.now() >= o ? t(this.roomReady) : setTimeout(s, 50);
      };
      s();
    }).finally(() => {
      this.joining = null;
    }));
  }
  async sendCommand(e, t = {}) {
    const o = this.socket?.connected && await this.joined();
    return new Promise((s) => {
      if (!o || !this.socket?.connected) return s({ ok: !1, error: "Reconnecting to the party. Try again shortly." });
      const n = t.actionId ?? `${this.playerId}_${Date.now().toString(36)}_${++this.actionSeq}`;
      this.unanswered = { id: n, label: e.type }, this.socket.timeout(8e3).emit("command", { command: e, ...t, actionId: n }, (h, i) => {
        if (!h && this.unanswered?.id === n && (this.unanswered = null), h) return s({ ok: !1, error: "Connection interrupted. Check the party state before trying again." });
        s(m(i));
      });
    });
  }
  requestSync() {
    return new Promise((e) => {
      if (!this.socket?.connected || !this.roomReady) return e({ ok: !1, error: "Not connected." });
      this.socket.timeout(8e3).emit("request_sync", (t, o) => e(t ? { ok: !1, error: "Unable to sync with the party." } : m(o)));
    });
  }
  takeoverHero(e) {
    return new Promise((t) => {
      if (!this.socket?.connected || !this.roomReady) return t({ ok: !1, error: "Not connected." });
      this.socket.timeout(8e3).emit(
        "takeover_hero",
        { targetHeroId: e },
        (o, s) => t(o ? { ok: !1, error: "Could not reach the party server." } : m(s) ?? { ok: !1 })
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
  S as CoopClient,
  v as defaultCoopServerUrl,
  b as getOrCreatePlayerId
};
