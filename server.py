#!/usr/bin/env python3
"""Game night server: rooms, lobbies, bots and live updates for every game in games/.

Zero dependencies (Python 3 stdlib only). Run `python3 server.py` and open
http://localhost:8000. Friends on the same network join via your LAN IP.

Transport: clients POST actions to /api/action and receive their own
per-player view of the room over Server-Sent Events (/api/events).
"""
import base64
import binascii
import gc
import hashlib
import ipaddress
import json
import math
import os
import pickle
import random
import re
import secrets
import shutil
import signal
import socket
import ssl
import subprocess
import sys
import threading
import time
import traceback
import zlib
from collections import defaultdict, deque
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from types import SimpleNamespace
from urllib.parse import parse_qs, urlparse

from games import CATEGORIES, FAMILIES, GAME_INFO, GAME_LIST, GAMES, GameError
from games.bar_darts import AXES_PER_ROUND
from games.base import shift_times
from games.putt import DAILY_HOLES, course_preview, daily_course, parse_course_code
from games.klondike import parse_deal_code, parse_freecell_code
from games.lucky import read_pack
from games import admin_auth, garden, implement, release, server_feedback, server_profiles, wordbomb, doodle_edits
from games.wordsmith import warm_up, words

PORT = int(os.environ.get("PORT", 8000))
APP_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_DIR = os.path.join(APP_DIR, "static")
DATA_DIR = os.path.join(APP_DIR, "data")
CONTENT_TYPES = {".html": "text/html", ".js": "text/javascript", ".css": "text/css",
                 ".webmanifest": "application/manifest+json", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml",
                 ".woff2": "font/woff2", ".txt": "text/plain",  # licences
                 ".gz": "application/octet-stream"}  # .gz: the OCR model (static/vendor/tesseract)
MAX_PLAYERS = 6
# Overall points for the evening: a win, playing a game to the end, and walking out of a live game.
POINTS_WIN, POINTS_PLAYED, POINTS_QUIT = 3, 1, -2
ROOM_TTL = 3 * 3600
# Room-wide settings shown under every game's own settings in the lobby.
ROOM_SETTINGS = {
    "timer": ("Turn timer", [(0, "Off"), (30, "30s"), (60, "60s"), (90, "90s"), (120, "120s")], 0),
    "ghost_chat": ("Ghost & spectator chat", [("private", "👻 Ghosts only during play"), ("open", "💬 Everyone")], "private"),
    "locked": ("Room", [(False, "🔓 Open to join"), (True, "🔒 Locked")], False),
    # 💡 hint buttons and advisors (#32): by default only while no more than one person is playing
    "assist": ("💡 Hints", [("auto", "Only against bots"), ("on", "On for everyone"), ("off", "🚫 Off")], "auto"),
    # off: nothing moves for a person who drops out or sits idle (#31). The turn timer is its own setting.
    "autoplay": ("Idle auto-play", [(True, "🤖 Covers idle & dropped players"), (False, "✋ Off: wait for them")], True),
}
RECORD_SCORES = {"trivia": "points", "prism": "points", "yacht": "points", "lander": "points", "sheepdog": "points",
                 "shutbox": "lowPoints", "putt": "strokes", "marble": "time", "minesweeper": "time"}
ROOM_SETTINGS_INFO = [{"key": k, "label": lbl, "options": opts, "default": d} for k, (lbl, opts, d) in ROOM_SETTINGS.items()]
CHAT_KEEP = 100
BANTER = {
    "win": ["gg 😎", "beep boop, victory 🤖", "too easy", "I calculated that 0.3s ago"],
    "lose": ["gg!", "rematch? 🔁", "I demand a recount", "well played, human", "my circuits need a nap"],
}
# Ordered so the first seats stay far apart even with red-green or blue-yellow colour blindness (checked by
# simulating protanopia, deuteranopia and tritanopia); each colour also has its own shape in the client.
PLAYER_COLORS = ["#4dabf7", "#ff922b", "#ff6b6b", "#20c997", "#fcc419", "#cc5de8", "#f06595", "#51cf66"]
BOT_NAMES = ["Robo", "Beep", "Sprocket", "Nova", "Bolt", "Pixel"]
BOT_LEVELS = ("easy", "normal", "hard")
REACTIONS = ["😂", "😱", "🤔", "😏", "🔥", "👀", "🙈", "🎉"]
TAUNTS = ["Nice! 👏", "Nooo! 💀", "Rematch! ⚔️", "Lucky! 🍀", "GG! 🤝", "Panic! 🚨"]
# Pages send a presence heartbeat every 10s. Dead connections often look alive to the
# server for minutes, so presence is judged by heartbeats, not by open streams.
AWAY_AFTER = 20                                            # seconds of silence before "away"
OFFLINE_GRACE = int(os.environ.get("OFFLINE_GRACE", 45))   # seconds before autopilot / host handover
# A server on another port (e.g. a test server) keeps its own rooms and inbox, so it can't overwrite the live ones.
_SUFFIX = "" if PORT == 8000 else f"-{PORT}"
SAVE_FILE = os.environ.get("ROOMS_FILE") or os.path.join(DATA_DIR, f"rooms{_SUFFIX}.pickle")
# Bug reports & suggestions: one JSON object per line, plus a small status map.
FEEDBACK_FILE = os.environ.get("FEEDBACK_FILE") or os.path.join(DATA_DIR, f"feedback{_SUFFIX}.jsonl")
AXE_DEBUG_FILE = os.environ.get("AXE_DEBUG_FILE") or os.path.join(DATA_DIR, f"axe-debug{_SUFFIX}.jsonl")
AXE_DEBUG_LOCK = threading.Lock()
DOODLE_REVIEW_FILE = os.environ.get("DOODLE_REVIEW_FILE") or os.path.join(DATA_DIR, f"doodle-review{_SUFFIX}.json")
DOODLE_REVIEW_LOCK = threading.Lock()
FEEDBACK_STATUS = FEEDBACK_FILE.rsplit(".", 1)[0] + "-status.json"
FEEDBACK_KINDS = ("bug", "idea", "table", "play")      # "table" = a pinball table a player suggests for the curated list, "play" = how a run of Torchworn was
FEEDBACK_MAX_BYTES = 8 * 1024 * 1024
FEEDBACK_PRIORITIES = ("high", "", "low", "none")   # "" = normal, "none" = never work it; set in the admin tool
ADMIN_PORT = 8000                              # the feedback admin tool exists only on a server running on this port
ADMIN_COOKIE = "gn_admin"
# Screenshots pasted into the admin tool (#272): files beside the inbox, named by the server, listed on their report.
SHOT_DIR = FEEDBACK_FILE.rsplit(".", 1)[0] + "-shots"
# Runs of the admin tool's Implement button (games/implement.py): one pair of files per report.
IMPLEMENT_DIR = FEEDBACK_FILE.rsplit(".", 1)[0] + "-implement"
SHOT_TYPES = {"png": ("image/png", b"\x89PNG\r\n\x1a\n"), "jpg": ("image/jpeg", b"\xff\xd8\xff"), "webp": ("image/webp", b"RIFF")}
SHOT_NAME = re.compile(r"[0-9]{1,9}-[0-9a-f]{12}\.(?:png|jpg|webp)")
SHOT_MAX_BYTES, SHOTS_PER_REPORT = 2 * 1024 * 1024, 4
SHOT_TOTAL_BYTES = 100 * 1024 * 1024
ADMIN_FILES = ("/admin.html", "/doodle-review.html")
# where the developer tools may be reached from once switched on: home and office networks, never loopback (a tunnel on
# this machine arrives from there) and never a public address
LAN_NETWORKS = tuple(map(ipaddress.ip_network, ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16", "169.254.0.0/16",
                                                "fc00::/7", "fe80::/10")))
MAX_ROOMS = 32
MAX_STREAMS = 64
MAX_STREAMS_PER_CLIENT = 20
MAX_CONNECTIONS = 128
TRUST_CADDY = os.environ.get("TRUST_CADDY") == "1"
RELEASE = os.environ.get("GAME_NIGHT_RELEASE", "")
if len(RELEASE) != 16 or any(char not in "0123456789abcdef" for char in RELEASE):
    RELEASE = ""
REQUEST_LIMITS = {
    "/api/create": (6, 60),
    "/api/join": (40, 60),
    "/api/join-public": (40, 60),
    "/api/feedback": (5, 600),
    "/api/axe-debug": (180, 60),
    "/api/torchworn-diagnostics": (180, 60),
    "/api/profile/put": (60, 60),
    "/api/events": (60, 60),
    "/api/admin/login": (5, 300),
}


class CapacityError(GameError):
    pass


LIMIT_LOCK = threading.Lock()
REQUEST_HITS = {}
NEXT_LIMIT_CLEANUP = 0
STREAMS_PER_CLIENT = {}
STREAM_SLOTS = threading.BoundedSemaphore(MAX_STREAMS)


def allow_request(path, client):
    global NEXT_LIMIT_CLEANUP
    limit, window = REQUEST_LIMITS[path]
    now = time.monotonic()
    key = path, client
    with LIMIT_LOCK:
        if now >= NEXT_LIMIT_CLEANUP:
            for entry, hits in list(REQUEST_HITS.items()):
                if now - hits[-1] >= REQUEST_LIMITS[entry[0]][1]:
                    del REQUEST_HITS[entry]
            NEXT_LIMIT_CLEANUP = now + 10
        if key not in REQUEST_HITS and len(REQUEST_HITS) >= 4096:
            for entry, hits in list(REQUEST_HITS.items()):
                if now - hits[-1] >= REQUEST_LIMITS[entry[0]][1]:
                    del REQUEST_HITS[entry]
            NEXT_LIMIT_CLEANUP = now + 10
            if len(REQUEST_HITS) >= 4096:
                return 10
        hits = REQUEST_HITS.setdefault(key, deque())
        while hits and now - hits[0] >= window:
            hits.popleft()
        if len(hits) >= limit:
            return max(1, int(window - (now - hits[0])) + 1)
        hits.append(now)
        return 0
# HTTPS: on by default (SSL=0 turns it off). Without CERT_FILE/KEY_FILE a self-signed certificate is made in data/.
LOG_REQUESTS = os.environ.get("LOG_REQUESTS") == "1"
USE_SSL = os.environ.get("SSL", "1").lower() not in ("0", "off", "no", "false")
CERT_FILE = os.environ.get("CERT_FILE") or os.path.join(DATA_DIR, "cert.pem")
KEY_FILE = os.environ.get("KEY_FILE") or os.path.join(DATA_DIR, "key.pem")
# ✨ Lifetime records (static/profile.js), mirrored per device: data/profiles/<device id>.json
PROFILE_DIR = os.environ.get("PROFILE_DIR") or os.path.join(DATA_DIR, "profiles")
PROFILE_MAX = 64_000       # bytes of profile JSON
PROFILE_POST_MAX = 70_000
BENCHMARK_MAX = 160_000
PROFILE_WITH_BENCHMARKS_MAX = PROFILE_POST_MAX + BENCHMARK_MAX
# the looks a level opens (mirrors UNLOCKS in static/profile.js): id -> level
LOOK_FRAMES = {"bronze": 3, "silver": 6, "gold": 10, "frost": 15, "ember": 20, "rainbow": 30, "crown": 40, "legend": 50}
LOOK_TITLES = {"rookie": 2, "regular": 5, "shark": 8, "devil": 12, "owl": 18, "veteran": 25, "champion": 35, "legend": 50}


def static_files():
    files = {"/": ("index.html", "text/html")}
    for root, _, names in os.walk(STATIC_DIR):
        for n in names:
            ext = os.path.splitext(n)[1]
            if ext in CONTENT_TYPES:
                rel = os.path.relpath(os.path.join(root, n), STATIC_DIR).replace(os.sep, "/")
                files["/" + rel] = (rel, CONTENT_TYPES[ext])
    return files


# 🌍 World leaderboard (#548): the best scores from every room on this server, one board per record key
# (same game, settings and line-up as a room record), each name's best kept once; data/world_boards.json
WORLD_FILE = os.environ.get("WORLD_FILE") or os.path.join(DATA_DIR, "world_boards.json")
WORLD_TOP = 10
WORLD_KEYS_MAX = 2000
_world_lock = threading.Lock()
_world = None
WORLD_SAVE = os.environ.get("WORLD_FILE") is not None   # the running server turns this on; tests that import server leave the real file alone


def _read_world_file(path):
    with open(path) as f:
        data = json.load(f)
    if not isinstance(data, dict):
        raise ValueError("Invalid world board data")
    return data


def _world_boards():
    global _world
    if _world is None:
        try:
            _world = _read_world_file(WORLD_FILE)
        except FileNotFoundError:
            _world = {}
        except (OSError, ValueError):
            try:
                _world = _read_world_file(WORLD_FILE + ".bak")
            except (OSError, ValueError):
                _world = {}
        if not WORLD_SAVE and os.environ.get("WORLD_FILE") is None:
            _world = {}   # imported by a test: start empty, never read or write the server's boards
    return _world


def _write_world_file(boards):
    os.makedirs(os.path.dirname(WORLD_FILE), exist_ok=True)
    tmp = WORLD_FILE + ".tmp"
    with open(tmp, "w") as f:
        json.dump(boards, f, separators=(",", ":"))
    if os.path.exists(WORLD_FILE):
        try:
            shutil.copy2(WORLD_FILE, WORLD_FILE + ".bak")
        except OSError:
            pass
    os.replace(tmp, WORLD_FILE)


def flush_world():
    if not WORLD_SAVE:
        return
    with _world_lock:
        if _world is not None:
            try:
                _write_world_file(_world)
            except OSError as e:
                print("world board save failed:", e, file=sys.stderr)


def world_add(record, rows, at=None):
    """Put each human score from a finished game on its board; returns True if any board changed."""
    kind = record.get("kind")
    if kind in ("wins", "crew", "progress"):
        return False
    low = kind in ("lowPoints", "strokes", "time")
    changed = False
    with _world_lock:
        boards = _world_boards()
        board = boards.get(record["key"]) or {"label": record.get("label", ""), "kind": kind, "game": None, "rows": []}
        for row in rows:
            value = row.get("recordScore")
            if row.get("bot") or not isinstance(value, (int, float)) or isinstance(value, bool):
                continue
            name = str(row.get("name") or "")[:24]
            old = next((r for r in board["rows"] if r["name"].casefold() == name.casefold()), None)
            if old and (value >= old["value"] if low else value <= old["value"]):
                continue
            if old:
                board["rows"].remove(old)
            board["rows"].append({"name": name, "value": value, "at": round(at or time.time())})
            changed = True
        if not changed:
            return False
        board["rows"].sort(key=lambda r: (r["value"] if low else -r["value"], r["at"]))
        board["rows"] = board["rows"][:WORLD_TOP]
        board["game"] = record.get("game") or board.get("game")
        board["label"] = record.get("label", board["label"])
        board["updated"] = round(time.time())
        boards[record["key"]] = board
        if len(boards) > WORLD_KEYS_MAX:  # drop the boards nobody has added to for longest
            for key in sorted(boards, key=lambda k: boards[k].get("updated", 0))[:len(boards) - WORLD_KEYS_MAX]:
                del boards[key]
        if not WORLD_SAVE:
            return True
        try:
            _write_world_file(boards)
        except OSError as e:
            print("world board save failed:", e, file=sys.stderr)
    return True


def world_top(key):
    if not key:
        return None
    with _world_lock:
        board = _world_boards().get(key)
        return {"label": board["label"], "kind": board["kind"], "rows": list(board["rows"])} if board else None


RECORD = ("wins", "played", "streak", "best_streak", "by_game", "points", "quits", "badges")  # survives leave + rejoin


class Player:
    def __init__(self, name, color, spectator=False):
        self.id = secrets.token_hex(4)
        self.token = secrets.token_urlsafe(16)
        self.name = name
        self.color = color
        self.spectator = spectator
        self.watching = False  # chose to sit out: stays a spectator from game to game (#71)
        self.wish = None  # the game this player asked the host for, in the lobby (#70)
        self.streams = 0
        self.wins = 0
        self.bot = None  # difficulty level for computer players
        self.standin = False  # a bot is playing for this human while they're offline
        self.icon = None  # #144 a picked avatar: 'f:<n>' (a generated face) or an emoji; None = the face from the name
        self.look = None  # ✨ {lvl, frame, title} from the player's lifetime record (Room.set_look)
        self.last_seen = time.time()
        self.shown_away = False
        self.last_chat = 0
        # scoreboard for the evening
        self.played = 0
        self.streak = 0
        self.best_streak = 0
        self.by_game = {}
        self.points = 0
        self.quits = 0
        self.badges = {}  # "game:key" -> times earned this evening (🏅, see Room.award)
        self.reset()

    def __setstate__(self, state):  # rooms saved by older versions lack newer fields
        self.__dict__.update({"last_chat": 0, "played": 0, "streak": 0, "best_streak": 0, "by_game": {},
                              "points": 0, "quits": 0, "watching": False, "wish": None, "badges": {}, "look": None})
        self.__dict__.update(state)

    def human(self):
        return not self.bot or self.standin

    def silent_for(self, now):
        return now - self.last_seen if self.human() else 0

    def reset(self):
        self.eliminated = False
        self.g = SimpleNamespace()  # per-game state, owned by the current Game


def default_settings(game_id):
    return {"game": game_id, **{k: d for k, (_, _, d) in ROOM_SETTINGS.items()}, **GAMES[game_id].defaults()}


# ---------------------------------------------------------------- health
# Timing numbers for GET /api/health (localhost only) and the "[slow]" log lines, so a lag report can be
# matched to a cause: frame-clock gaps, room saves and garbage-collector pauses.
SLOW_FRAME, SLOW_SAVE, SLOW_GC, SLOW_BOT = 0.060, 0.040, 0.040, 0.100
STATS = {"frame_gaps": deque(maxlen=3600), "frame_late": 0, "saves": deque(maxlen=100), "gc": deque(maxlen=200), "bots": deque(maxlen=300),
         "streams": 0, "started": time.time(), "slow_logged": 0.0,
         "http_4xx": 0, "http_5xx": 0, "rate_limited": 0, "sse_connects": 0, "sse_disconnects": 0,
         "sse_auth_rejected": 0, "sse_rate_rejected": 0, "sse_capacity_rejected": 0,
         "save_failures": 0, "backup_failures": 0, "restore_backup": 0, "restore_failures": 0,
         "restore_room_failures": 0, "restore_incompatible": 0, "game_errors": 0}
_gc_t0 = [0.0]
STATS_LOCK = threading.Lock()


def slow(what):
    """One "[slow]" line, at most every 2 s (a stall shows several symptoms at once)."""
    now = time.time()
    if now - STATS["slow_logged"] > 2:
        STATS["slow_logged"] = now
        print(f"[slow] {time.strftime('%H:%M:%S')} {what}", flush=True)


def _gc_watch(phase, info):
    if phase == "start":
        _gc_t0[0] = time.perf_counter()
    else:
        dt = time.perf_counter() - _gc_t0[0]
        STATS["gc"].append((info.get("generation"), dt))
        if dt > SLOW_GC:
            slow(f"gc gen{info.get('generation')} {dt * 1000:.0f} ms")


gc.callbacks.append(_gc_watch)


def settle_gc():
    """Once the dictionary (and other start-up data) is loaded, move everything alive into the GC's permanent
    generation, so full collections skip the long-lived start-up objects (in tests/perf_bench.py the worst
    pause fell from ~24 ms to ~13 ms; every ms counts against the 16.7 ms frame clock)."""
    words()
    wordbomb.prepare()   # 💣 Word Bomb's chunk counts: also long-lived
    garden.bases()       # 🌻 Word Garden's letter rings
    gc.collect()
    gc.freeze()


def _pct(xs, q):
    xs = sorted(xs)
    return round(xs[min(len(xs) - 1, int(q * len(xs)))] * 1000, 1) if xs else None


def ping():
    """The public slice of health(): is the server up, and is its frame loop keeping time. No room or player data."""
    with STATS_LOCK:
        gaps, late = list(STATS["frame_gaps"]), STATS["frame_late"]
    return {"ok": True, "uptime": round(time.time() - STATS["started"]),
            "frameMs": {"p50": _pct(gaps, .5), "p95": _pct(gaps, .95), "max": _pct(gaps, 1), "n": len(gaps),
                        "late": late}}


def health():
    try:
        with open("/proc/self/statm") as f:
            rss = int(f.read().split()[1]) * os.sysconf("SC_PAGE_SIZE") // (1 << 20)
    except (OSError, ValueError):
        rss = None
    snap = rooms_snapshot()
    with STATS_LOCK:
        gaps, saves, gcs, bots = list(STATS["frame_gaps"]), list(STATS["saves"]), list(STATS["gc"]), list(STATS["bots"])
        streams, frame_late = STATS["streams"], STATS["frame_late"]
        http_4xx, http_5xx, rate_limited = STATS["http_4xx"], STATS["http_5xx"], STATS["rate_limited"]
        sse_connects, sse_disconnects = STATS["sse_connects"], STATS["sse_disconnects"]
        sse_rejected = {k: STATS["sse_" + k + "_rejected"] for k in ("auth", "rate", "capacity")}
        persistence = {k: STATS[k] for k in ("save_failures", "backup_failures", "restore_backup", "restore_failures", "restore_room_failures", "restore_incompatible")}
        game_errors = STATS["game_errors"]
    return {
        "uptime": round(time.time() - STATS["started"]),
        "rooms": len(snap), "playing": sum(1 for _, r in snap if r.phase == "playing"),
        "streams": streams, "threads": threading.active_count(), "rssMB": rss,
        "http": {"4xx": http_4xx, "5xx": http_5xx, "rateLimited": rate_limited},
        "sse": {"connects": sse_connects, "disconnects": sse_disconnects, "rejected": sse_rejected},
        "persistence": persistence, "gameErrors": game_errors,
        "frameMs": {"p50": _pct(gaps, .5), "p95": _pct(gaps, .95), "max": _pct(gaps, 1), "n": len(gaps),
                    "late": frame_late},
        "saveMs": {"last": round(saves[-1][0] * 1000, 1) if saves else None, "p95": _pct([s[0] for s in saves], .95),
                   "max": _pct([s[0] for s in saves], 1), "pickled": saves[-1][1] if saves else None,
                   "bytes": saves[-1][2] if saves else None},
        "botMs": {"p95": _pct([b[0] for b in bots], .95), "max": _pct([b[0] for b in bots], 1),
                  "slowest": max(bots, default=(0, None))[1]},
        "gcMs": {"p95": _pct([g[1] for g in gcs], .95), "max": _pct([g[1] for g in gcs], 1),
                 "gen2": sum(1 for g in gcs if g[0] == 2), "frozen": gc.get_freeze_count()},
    }


class Room:
    custom_table = None    # a pinball table from the editor (see set_pinball_table); old saved rooms lack it

    def __init__(self, code):
        self.code = code
        self.cond = threading.Condition()
        self.version = 0
        self.fast, self.fast_ver = None, 0  # real-time side channel (see push_fast)
        self.no_bump = False  # a game sets this when an action only changed what push_fast already sent
        self.players = {}
        self.order = []
        self.host = None
        self.settings = default_settings("unmask")
        self.phase = "lobby"
        self.public = False
        self.game = None
        self.turn = None
        self.deadline = None
        self.winner = None
        self.log = []
        self.later = []  # log lines held until a time (add_log at=)
        self.paused = 0  # ⏸ when the only human paused a game against bots (#119): the time it was paused
        self.reactions = []
        self.bot_at = 0
        self.touched = time.time()
        self.aids = {}  # pid -> {action id: result}, so retried requests apply once
        self.chat = []
        self.ready = set()     # players asking for another round
        self.votes = {}        # player id -> game id: what to play next (game over only)
        self.ledger = {}       # name -> evening record of a human who left, restored if they rejoin
        self.history = []      # finished games, oldest first
        self.replay = []       # JSON frames of the current/last game
        self.replay_dropped = 0
        self._replay_key = None
        self.saved = {}        # game id -> that game's settings, restored when switching back
        self.game_no = 0       # counts games started; clients rebuild the game screen for each new one
        self.playlist = []
        self.playlist_index = None
        self.playlist_revision = 0
        self._eid = 0

    def __getstate__(self):
        state = self.__dict__.copy()
        del state["cond"]
        state.pop("_view_cache", None)
        state["_saved_at"] = time.time()
        return state

    def __setstate__(self, state):
        self.__dict__.update({"chat": [], "ready": set(), "votes": {}, "ledger": {}, "history": [], "replay": [],
                              "replay_dropped": 0, "_replay_key": None, "saved": {}, "fast": None, "fast_ver": 0, "game_no": 0, "no_bump": False,
                              "later": [], "paused": 0, "playlist": [], "playlist_index": None,
                              "playlist_revision": 0, "public": False})
        self.__dict__.update(state)
        for k, (_, _, d) in ROOM_SETTINGS.items():
            self.settings.setdefault(k, d)
        if self.settings["game"] == "archery":
            self.settings.setdefault("course", "301" if self.phase == "lobby" else "archery")
        if self.settings["game"] == "putt":
            self.settings.setdefault("drill", "full")
        for old in (self.settings if self.settings["game"] == "lucky" else {}, self.saved.get("lucky", {})):
            if old.pop("buzz", None) is not None and old.get("clock") == 15:   # from before the Buzz wedge went: 15 s was the default then, 30 s is now
                old["clock"] = 30
        if self.settings["game"] == "lucky":
            for k, (_, _, d) in GAMES["lucky"].settings_schema.items():
                self.settings.setdefault(k, d)
        self.cond = threading.Condition()
        now = time.time()
        for p in self.players.values():
            p.streams = 0
            p.last_seen = now
        # Time stood still while the server was down: shift deadlines (and the game's own clocks) forward,
        # and give a turn-timer turn its full time back.
        shift = max(0.0, now - self.__dict__.pop("_saved_at", now))
        if self.deadline:
            self.deadline = max(self.deadline + shift, now + self.settings["timer"])
        if self.paused:
            # Rebase the frozen game clock before starting a new pause interval.
            if self.game and self.phase == "playing":
                self.restore_clocks(max(0.0, now - self.paused), self.paused)
            self.paused = now
        elif self.game and self.phase == "playing":
            self.restore_clocks(shift, now - shift)
        darts = getattr(self.game, "darts", None)
        if self.phase == "playing" and darts and darts.grabbing is not None:
            self.deadline = darts.ready_at
        self.later = [(t + shift, e) for t, e in self.later]
        self.bot_at = now + 2

    # -- connection handling

    def seen(self, p):
        """Any sign of life from a player's page. Returns True if the view changed."""
        p.last_seen = time.time()
        changed = p.shown_away
        p.shown_away = False
        if p.standin:
            p.standin = False
            p.bot = None
            self.add_log(f"📡 {p.name} is back and takes over from autopilot.")
            changed = True
        return changed

    def connected(self, p):
        p.streams += 1
        self.seen(p)
        if self.phase == "playing" and hasattr(self.game, "on_connect"):
            self.game.on_connect(p)

    def disconnected(self, p):
        p.streams -= 1

    def check_offline(self, now):
        """Autopilot for players who dropped out mid-game; hand host to someone online."""
        changed = False
        for p in self.players.values():
            quiet = p.silent_for(now) > AWAY_AFTER
            if quiet != p.shown_away:
                p.shown_away = quiet
                changed = True
        away = lambda p: p.silent_for(now) > OFFLINE_GRACE
        # the only human in a game against bots went quiet: pause it for them instead of an autopilot (#119)
        if self.phase == "playing" and not self.paused:
            hs = self.humans()
            # (after the same grace as the autopilot: a busy page can miss a heartbeat or two; switching away is
            # caught by the page itself within seconds)
            if len(hs) == 1 and not hs[0].standin and hs[0].silent_for(now) > OFFLINE_GRACE and not getattr(self.game, "away_safe", False):
                self.pause(hs[0], auto=True)
                changed = True
        if self.phase == "playing" and not self.paused and self.settings["autoplay"] and not getattr(self.game, "away_safe", False):
            for p in self.contenders():
                if not p.bot and away(p):
                    self.record_interrupted = True
                    p.bot, p.standin = "normal", True
                    self.bot_at = max(self.bot_at, now + 1)
                    self.add_log(f"📡 {p.name} lost connection — 🤖 autopilot is covering until they're back.", "power")
                    changed = True
        host = self.players.get(self.host)
        if host and away(host):
            new = next((o for o in (self.players[i] for i in self.order)
                        if not o.bot and o.silent_for(now) < AWAY_AFTER), None)
            if new:
                self.host = new.id
                self.add_log(f"📡 {host.name} is away — {new.name} is now the host.")
                changed = True
        return changed

    # -- helpers

    def bump(self):
        self.version += 1
        self.touched = time.time()
        self.cond.notify_all()

    def push_fast(self, data):
        """Real-time games: send a small update to every stream without re-sending full views
        (no version bump, no replay frame). Browsers get it as an SSE "fast" event."""
        self.fast = json.dumps(data, separators=(",", ":"))
        self.fast_ver += 1
        self.cond.notify_all()

    def add_log(self, text, kind="info", to=None, check=None, helper=None, at=None, **extra):
        """A log line. at: a time.time() to hold it until (a game whose shot plays out on screen for a few
        seconds says its callouts when the animation lands, #129); the ticker lets it out (flush_later)."""
        entry = {"text": text, "kind": kind, "to": to, "check": check, "helper": helper, **extra}
        if at is not None and at > time.time():
            self.later.append((at, entry))
            return
        self._eid += 1
        self.log.append({"id": self._eid, **entry})
        self.log = self.log[-150:]

    def flush_later(self, now):
        """Let out held log lines whose time has come; True if any did (the room needs a bump)."""
        if not self.later:
            return False
        due = [e for e in self.later if e[0] <= now]
        if not due:
            return False
        self.later = [e for e in self.later if e[0] > now]
        for _, entry in sorted(due, key=lambda e: e[0]):
            self._eid += 1
            self.log.append({"id": self._eid, **entry})
        self.log = self.log[-150:]
        return True

    def moment(self, text, tone="gold", sound=None, to=None, at=None):
        """✨ A moment: logged like a big line and popped up as a callout across every screen that gets it
        (renderLog in app.js). tone: gold | good | bad | cool; sound: an SFX name or None. Keep the text short.
        at: hold it until then (see add_log)."""
        self.add_log(text, "moment", to=to, at=at, tone=tone, sound=sound)

    def seated(self):
        return [self.players[i] for i in self.order if not self.players[i].spectator]

    def contenders(self):
        return [p for p in self.seated() if not p.eliminated]

    def opponent(self, p):
        return next(o for o in self.seated() if o.id != p.id)

    def add_player(self, name):
        if any(p.name.casefold() == name.casefold() for p in self.players.values()):
            raise GameError("Someone here already has that name. Choose a different name.")
        used = {p.color for p in self.players.values()}
        color = next((c for c in PLAYER_COLORS if c not in used), PLAYER_COLORS[0])
        spectator = self.phase != "lobby" or len(self.seated()) >= MAX_PLAYERS
        p = Player(name, color, spectator)
        self.players[p.id] = p
        self.order.append(p.id)
        if self.host is None:
            self.host = p.id
        back = self.ledger.pop(name.casefold(), None)
        if back:  # a returning player keeps their evening (penalties included)
            p.__dict__.update(back)
        self.add_log(f"{name} {'is back' if back else 'joined'}{' as a spectator' if spectator else ''}.")
        return p

    def remove_player(self, p):
        if p.human() and (p.played or p.points or p.quits):
            self.ledger[p.name.casefold()] = {k: getattr(p, k) for k in RECORD}
        del self.players[p.id]
        self.order.remove(p.id)
        if self.host == p.id:
            self.host = next((i for i in self.order if self.players[i].human()), None)
            if self.host:
                self.add_log(f"{self.players[self.host].name} is now the host.")

    # -- turn flow (used by games)

    def begin_turn(self, pid):
        self.turn = pid
        t = self.settings["timer"]
        self.deadline = time.time() + t if t else None
        if self.players[pid].bot:
            self.bot_at = time.time() + random.uniform(1.0, 2.2)

    def advance(self):
        n = len(self.order)
        start = self.order.index(self.turn) if self.turn in self.order else -1
        for step in range(1, 2 * n + 1):
            cand = self.players[self.order[(start + step) % n]]
            if cand.spectator or cand.eliminated or self.game.skip_turn(cand):
                continue
            self.begin_turn(cand.id)
            return

    def finish(self, winner, text, *, team_winner_ids=None, draw=False):
        winners = set(team_winner_ids or ())
        if winner:
            winners.add(winner.id)
        self.phase = "over"
        self.winner = winner.id if winner else None
        self.turn = None
        self.deadline = None
        self.ready = set()
        self.votes = {}
        self.add_log(text, "big")
        gid = self.settings["game"]
        scores = self.game.final_scores() if self.game else {}
        seated = self.seated()
        if team_winner_ids is not None:
            winners.intersection_update(p.id for p in seated if p.human() and not getattr(p, "quitting", False))
        for p in seated:
            if getattr(p, "quitting", False):
                p.last_pts, p.streak = 0, 0
                continue
            p.played += 1
            p.last_pts = POINTS_WIN if p.id in winners else POINTS_PLAYED
            p.points += p.last_pts
            if p.id in winners:
                if any(o.bot == "hard" and not o.standin for o in seated):
                    self.award(p, gid, "giant")
                p.wins += 1
                p.streak += 1
                p.best_streak = max(p.best_streak, p.streak)
                p.by_game[gid] = p.by_game.get(gid, 0) + 1
            else:
                p.streak = 0
        info = GAMES[gid]
        self.history.append({
            "game": gid, "icon": info.icon, "name": info.name, "at": time.time(), "text": text, "no": self.game_no,
            "secs": round(time.time() - self.started_at) if getattr(self, "started_at", None) else None,
            "winner": winner.name if winner else None, "low": bool(getattr(info, "low_wins", False)),
            # id and bot level let each device keep its own lifetime record (static/profile.js)
            "players": [{"id": p.id, "bot": None if p.standin else p.bot,
                         "name": p.name, "color": p.color, "score": scores.get(p.id), "pts": p.last_pts,
                         "won": p.id in winners, "elo": getattr(p, "elo", None)} for p in seated],
        })
        record = getattr(self, "round_record", None)
        if record:
            self.history[-1]["recordExcluded"] = True
        if record and not getattr(self, "record_interrupted", False):
            entry = self.history[-1]
            entry.pop("recordExcluded", None)
            entry["record"] = record
            for row in entry["players"]:
                score = row["score"]
                if gid == "marble" and any(board.get(row["id"], {}).get("dnf", True)
                                           for board in self.game.results):
                    score = None
                if hasattr(self.game, "record_value"):  # a record that isn't the score, such as a clearing time
                    score = self.game.record_value(row["id"])
                if not row["bot"] and record["kind"] not in ("wins", "crew", "progress"):
                    row["recordScore"] = score
                    if record.get("daily") and row["id"] in self.game.seats:
                        card = self.game.cards[self.game.seats.index(row["id"])]
                        if len(card) == self.game.s["holes"]:
                            row["recordHoles"] = list(card)
            if record["kind"] not in ("wins", "crew", "progress"):
                room_records = self.room_records = getattr(self, "room_records", {})
                for row in entry["players"]:
                    value = row.get("recordScore")
                    if value is None:
                        continue
                    current = room_records.get(record["key"])
                    low = record["kind"] in ("lowPoints", "strokes", "time")
                    if current is None or (value < current["value"] if low else value > current["value"]):
                        room_records[record["key"]] = {
                            "value": value, "name": row["name"], "kind": record["kind"],
                            "label": record["label"], "game": gid, "id": row["id"], "at": entry["at"],
                        }
                world_add(dict(record, game=gid), entry["players"], entry["at"])
        if team_winner_ids is not None:
            self.history[-1]["teamWinnerIds"] = [p.id for p in seated if p.id in winners]
        if draw:
            self.history[-1]["draw"] = True
        self.history = self.history[-30:]
        for p in seated:
            if not draw and p.bot and not p.standin and random.random() < 0.6:
                lines = BANTER["win" if p.id in winners else "lose"]
                self.add_chat(p, random.choice(lines))

    def award(self, p, gid, key, at=None):
        """🏅 A badge for player `p` in game `gid` (key from that game's `badges`). Counted per evening;
        the first of each kind is announced in the log, and bots never earn them."""
        p = self.players.get(p) if isinstance(p, str) else p
        badge = GAMES[gid].badges.get(key) if gid in GAMES else None
        if not p or not badge or p.bot or p.standin:
            return
        k = f"{gid}:{key}"
        p.badges[k] = p.badges.get(k, 0) + 1
        if p.badges[k] == 1:
            self.add_log(f"🏅 {p.name} earned {badge[0]} {badge[1]}!", "badge", at=at)

    def add_chat(self, p, text, ghost=False):
        self._eid += 1
        self.chat.append({"id": self._eid, "pid": p.id, "name": p.name, "color": p.color,
                          "text": text, "ghost": ghost, "t": time.time()})
        self.chat = self.chat[-CHAT_KEEP:]

    def snap(self):
        """Record a replay frame: the full spectator view, if the game state changed."""
        if not self.game or not self.game.replayable:
            return
        v = self.view(REPLAY_VIEWER)
        for k in ("games", "roomSettings", "reactions", "chat", "ready", "votes", "history", "roomRecords", "hasReplay"):
            v.pop(k, None)
        v["log"] = v["log"][-2:]
        v["timeLeft"] = None
        key = json.dumps({k: x for k, x in v.items() if k not in ("players", "log")}, sort_keys=True)
        if key == self._replay_key:
            return
        self._replay_key = key
        # Kept compressed: a long game's 500 frames are mostly the same view again (~8x smaller).
        self.replay.append(zlib.compress(json.dumps(v, separators=(",", ":")).encode(), 6))
        if len(self.replay) > 500:
            self.replay_dropped += len(self.replay) - 500
            self.replay = self.replay[-500:]

    # -- actions

    def act(self, p, a):
        """Apply one action from player `p`: a room action from ACTIONS, otherwise a move in the running game."""
        handler = self.ACTIONS.get(a.get("type"))
        if handler:
            return handler(self, p, a)
        if self.phase == "over" and hasattr(self.game, "act_over"):
            return self.game.act_over(p, a)
        if self.phase != "playing":
            raise GameError("The game isn't running.")
        if self.paused:
            raise GameError("The game is paused.")
        if p.spectator:
            raise GameError("Spectators can't play.")
        self.game.act(p, a)

    def require_host(self, p, phase=None):
        if p.id != self.host:
            raise GameError("Only the host can do that.")
        if phase and self.phase != phase:
            raise GameError("Not right now.")

    def set_public(self, p, on):
        self.require_host(p, "lobby")
        if not isinstance(on, bool):
            raise GameError("Choose whether the room is public.")
        self.public = on

    def react(self, p, emoji):
        if emoji not in REACTIONS and emoji not in TAUNTS:
            raise GameError("Unknown reaction.")
        self._eid += 1
        self.reactions = self.reactions[-19:] + [{"id": self._eid, "pid": p.id, "emoji": emoji, "taunt": emoji in TAUNTS}]

    def toggle_ready(self, p):
        if self.phase != "over":
            raise GameError("Not right now.")
        self.ready ^= {p.id}

    def reset_scores(self, p):
        self.require_host(p)
        for o in self.players.values():
            o.wins = o.played = o.streak = o.best_streak = o.points = o.quits = 0
            o.by_game = {}
        self.history = []
        self.room_records = {}
        self.ledger = {}
        self.add_log(f"{p.name} reset the scoreboard.")

    def remove_bot(self, p, bot_id):
        self.require_host(p, "lobby")
        bot = self.players.get(bot_id)
        if not bot or not bot.bot or bot.standin:
            raise GameError("No such bot.")
        self.add_log(f"{bot.name} was unplugged.")
        self.remove_player(bot)

    def set_watching(self, p, on):
        """Sit the next games out, or take a seat again (#71)."""
        if self.phase != "lobby":
            raise GameError("Switch between playing and watching in the lobby.")
        if p.bot:
            raise GameError("Bots always play.")
        if on:
            if not p.spectator:
                self.add_log(f"👁 {p.name} will watch.")
            p.spectator = p.watching = True
            return
        if p.spectator and len(self.seated()) >= MAX_PLAYERS:
            raise GameError("The table is full.")
        if p.spectator:
            self.add_log(f"🙋 {p.name} will play.")
        p.spectator = p.watching = False

    def wish(self, p, gid):
        """Ask the host for a game; asking for it again takes the request back (#70)."""
        if self.phase != "lobby":
            raise GameError("Ask for a game in the lobby.")
        if gid not in GAMES:
            raise GameError("Unknown game.")
        if p.wish == gid:
            p.wish = None
            return
        p.wish = gid
        self.add_log(f"🙏 {p.name} would like to play {GAMES[gid].icon} {GAMES[gid].name}.")

    def set_category_progress(self, p, progress, unlocked=None):
        if progress is not None:
            if not isinstance(progress, dict):
                raise GameError("Bad category progress.")
            p.category_progress = {cat: min(50, max(1, value)) for cat, _ in CATEGORIES
                                   if isinstance((value := progress.get(cat)), int) and not isinstance(value, bool)}
        if unlocked is not None:
            if not isinstance(unlocked, list):
                raise GameError("Bad unlocked games list.")
            p.unlocked_games = sorted({gid for gid in unlocked if isinstance(gid, str) and gid in GAMES})

    def game_unlocked(self, gid):
        info = next((g for g in GAME_INFO if g["id"] == gid), None)
        host = self.players.get(self.host)
        if getattr(host, "admin", False):  # a signed-in admin sees every game
            return bool(info)
        if gid in (getattr(host, "unlocked_games", None) or ()):
            return bool(info)
        levels = getattr(host, "category_progress", {}) if host else {}
        return bool(info and levels.get(info.get("category"), 1) >= info.get("unlockLevel", 1))

    def require_unlocked(self, gid):
        if not self.game_unlocked(gid):
            info = next((g for g in GAME_INFO if g["id"] == gid), {})
            raise GameError(f"The host needs category level {info.get('unlockLevel', 1)} to play {info.get('name', 'that game')}.")

    def vote(self, p, gid):
        """Pick the next game (game over only); voting again for it takes the vote back, and a unanimous vote starts it."""
        if self.phase != "over":
            raise GameError("Voting opens when the game ends.")
        if self.playlist_index is not None:
            raise GameError("The playlist sets the next game.")
        if gid not in GAMES or not self.fits(gid):
            raise GameError("That game doesn't fit this many players.")
        self.require_unlocked(gid)
        if self.votes.get(p.id) == gid:
            del self.votes[p.id]
            return
        self.votes[p.id] = gid
        if all(self.votes.get(o.id) == gid for o in self.players.values() if o.human()):
            self.play_vote()

    def host_play_vote(self, p):
        self.require_host(p, "over")
        if self.playlist_index is not None:
            raise GameError("The playlist sets the next game.")
        if not self.votes:
            raise GameError("Nobody has voted yet.")
        self.play_vote()

    def join_game(self, p):
        """A spectator sits in mid-game, in games that allow it (Game.late_join)."""
        if self.phase != "playing":
            raise GameError("There's no game to join right now.")
        if not p.spectator:
            raise GameError("You're already in the game.")
        if len(self.seated()) >= min(MAX_PLAYERS, self.game.max_players):
            raise GameError("The table is full. You'll get a seat for the next game.")
        if not hasattr(self.game, "late_join"):
            raise GameError(f"{self.game.name} can't take new players mid-game. You'll get a seat for the next one.")
        p.reset()
        self.game.late_join(p)
        self.record_interrupted = True
        p.spectator = p.watching = False
        self.add_log(f"🙋 {p.name} joins the game!", "big")

    def end_game(self, p):
        """The host stops a running game for everyone; nobody gains or loses points."""
        self.require_host(p, "playing")
        self.add_log(f"🛑 {p.name} ended the game.", "big")
        self.to_lobby()

    def restart(self, p, agree):
        """🔁 Start the running game over (#17). Every seated person has to agree; one "no" drops the request."""
        if self.phase != "playing":
            raise GameError("There's no game to restart.")
        needs = self.restart_needs()
        if p.id not in needs:
            raise GameError("Only players in this game can ask for a restart.")
        votes = [i for i in getattr(self, "restart_votes", []) if i in needs]
        if not agree:
            if votes:
                self.restart_votes = []
                self.add_log(f"{p.name} said no to a restart.")
            return
        if p.id not in votes:
            votes.append(p.id)
        self.restart_votes = votes
        if len(votes) < len(needs):
            self.add_log(f"🔁 {p.name} agrees to restart ({len(votes)}/{len(needs)}).")
            return
        try:  # the game already passed the unlock check when it began; a new host's level doesn't block a replay (#555)
            self.start(check_unlock=False)
        except GameError:
            self.restart_votes = []  # don't leave everyone marked as agreed to a restart that can't happen
            raise
        self.add_log("🔁 The game starts over.", "big")

    def restart_needs(self):
        return [o.id for o in self.seated() if o.human() and not o.eliminated]

    def host_start(self, p, phase):
        self.require_host(p, phase)
        if self.playlist:
            raise GameError("Start or clear the playlist first." if phase == "lobby" else "The playlist sets the next game.")
        self.start()

    def set_playlist(self, p, a):
        self.require_host(p, "lobby")
        self.check_playlist_request(a, None)
        games = a.get("games")
        if not isinstance(games, list) or len(games) > 8 or any(
            not isinstance(gid, str) or gid not in GAMES for gid in games
        ):
            raise GameError("Choose up to 8 games from the catalog.")
        for gid in games:
            self.require_unlocked(gid)
        self.playlist = games.copy()
        self.playlist_revision += 1

    def check_playlist_request(self, a, index):
        if (a.get("gameNo") != self.game_no or a.get("revision") != self.playlist_revision
                or a.get("index") != index):
            raise GameError("The playlist has changed. Check the current lineup.")

    def playlist_block(self):
        if self.phase == "lobby":
            if len(self.playlist) < 2:
                return "Add at least 2 games to start."
            entries = enumerate(self.playlist)
        else:
            next_index = self.playlist_index + 1
            entries = enumerate(self.playlist[next_index:next_index + 1], next_index)
        for index, gid in entries:
            if not self.game_unlocked(gid):
                return f"Game {index + 1}, {GAMES[gid].name}: the host has not unlocked it."
            try:
                self.game_for(gid).check_players(self.seated())
            except GameError as e:
                return f"Game {index + 1}, {GAMES[gid].name}: {e}"
        return None

    def start_playlist_game(self, p, a, *, first):
        self.require_host(p, "lobby" if first else "over")
        if not first and self.playlist_index is None:
            raise GameError("There is no active playlist.")
        self.check_playlist_request(a, self.playlist_index)
        index = 0 if first else self.playlist_index + 1
        if not first and index >= len(self.playlist):
            raise GameError("The playlist is complete.")
        blocked = self.playlist_block()
        if blocked:
            raise GameError(blocked)
        self.switch_game(self.playlist[index])
        self.playlist_index = index
        self.start()

    def back_to_lobby(self, p, a):
        self.require_host(p, "over")
        if self.playlist_index is not None:
            self.check_playlist_request(a, self.playlist_index)
        self.to_lobby()

    def set_pinball_table(self, p, table):
        """A table built in the pinball editor: checked here, kept with the room, used when the table setting is 'custom'."""
        self.require_host(p, "lobby")
        from games.pinball_custom import build, decode_table
        self.custom_table = build(decode_table(table))[1]

    def host_add_bot(self, p, level):
        self.require_host(p, "lobby")
        if self.settings["game"] == "switchyard":
            raise GameError("Switchyard Scramble is for human players.")
        self.add_bot(level)

    # Room-level actions by type; anything else is a move in the current game.
    ACTIONS = {
        "react": lambda r, p, a: r.react(p, a.get("emoji")),
        "chat": lambda r, p, a: r.chat_message(p, a.get("text")),
        "profile": lambda r, p, a: r.set_profile(p, a.get("name"), a.get("color")),
        "icon": lambda r, p, a: r.set_icon(p, a.get("icon")),
        "elo": lambda r, p, a: r.set_elo(p, a.get("elo")),
        "look": lambda r, p, a: r.set_look(p, a),
        "category_progress": lambda r, p, a: r.set_category_progress(p, a.get("levels"), a.get("unlockedGames")),
        "ready": lambda r, p, a: r.toggle_ready(p),
        "kick": lambda r, p, a: r.kick(p, a.get("player")),
        "reset_scores": lambda r, p, a: r.reset_scores(p),
        "leave": lambda r, p, a: r.leave(p),
        "settings": lambda r, p, a: r.change_settings(p, a.get("settings") or {}),
        "set_public": lambda r, p, a: r.set_public(p, a.get("on")),
        "pinball_table": lambda r, p, a: r.set_pinball_table(p, a.get("table")),
        "add_bot": lambda r, p, a: r.host_add_bot(p, a.get("level")),
        "remove_bot": lambda r, p, a: r.remove_bot(p, a.get("bot")),
        "watch": lambda r, p, a: r.set_watching(p, a.get("on")),
        "wish": lambda r, p, a: r.wish(p, a.get("game")),
        "start": lambda r, p, a: r.host_start(p, "lobby"),
        "set_playlist": lambda r, p, a: r.set_playlist(p, a),
        "start_playlist": lambda r, p, a: r.start_playlist_game(p, a, first=True),
        "next_playlist": lambda r, p, a: r.start_playlist_game(p, a, first=False),
        "next_vote": lambda r, p, a: r.vote(p, a.get("game")),
        "play_vote": lambda r, p, a: r.host_play_vote(p),
        "join_game": lambda r, p, a: r.join_game(p),
        "rematch": lambda r, p, a: r.host_start(p, "over"),  # same game, same settings, straight back in
        "lobby": lambda r, p, a: r.back_to_lobby(p, a),
        "end_game": lambda r, p, a: r.end_game(p),
        "restart": lambda r, p, a: r.restart(p, a.get("agree")),
        "pause": lambda r, p, a: r.pause(p),
        "autopause": lambda r, p, a: r.pause(p, auto=True),
        "resume": lambda r, p, a: r.resume(p),
    }

    # -- ⏸ pause (#119): only in a game against bots, by its one human; everything stands still

    def humans(self):
        return [o for o in self.seated() if o.human()]

    def hints_ok(self):
        """May players ask for a hint? What each game's own hint settings allow still applies on top."""
        mode = self.settings["assist"]
        return mode == "on" or (mode == "auto" and len(self.humans()) <= 1)

    def can_pause(self, p):
        return self.phase == "playing" and p in self.seated() and p.human() and len(self.humans()) == 1

    def restore_clocks(self, shift, ref):
        """Time stood still for `shift` seconds from `ref` (a pause, or the server down): move the game's clocks on."""
        if hasattr(self.game, "on_restore"):
            self.game.on_restore(shift)
        else:
            shift_times(self.game, shift, ref)

    def pause(self, p, auto=False):
        """auto: the page went to the background, or the player went quiet (the ticker): paused for them."""
        if self.paused:
            return
        if auto and getattr(self.game, "away_safe", False):
            return  # nothing moves while they're away: no pause to undo when they come back
        if not self.can_pause(p):
            if auto:
                return
            raise GameError("Pause is for a game against bots, with nobody else playing.")
        self.paused = time.time()
        self.add_log(f"⏸ Paused while {p.name} is away." if auto else f"⏸ {p.name} paused the game.")

    def resume(self, p=None, why=None):
        if not self.paused:
            return
        now = time.time()
        shift, ref = now - self.paused, self.paused
        self.paused = 0
        if self.deadline:
            self.deadline += shift
        self.bot_at += shift
        self.later = [(t + shift, e) for t, e in self.later]
        if self.game and self.phase == "playing":
            self.restore_clocks(shift, ref)
        self.add_log(why or f"▶ {p.name if p else 'The game'} resumed.")

    def game_for(self, gid):
        game = GAMES[gid](self)
        game.s = self.settings if gid == self.settings["game"] else self.settings_for(gid)  # what it would start with
        return game

    def fits(self, gid):
        try:
            self.game_for(gid).check_players(self.seated())
            return True
        except GameError:
            return False

    def settings_for(self, gid):
        return {**default_settings(gid), **self.saved.get(gid, {}), **{k: self.settings[k] for k in ROOM_SETTINGS}}

    def play_vote(self):
        """Start the game with the most votes. A tie goes to the host's pick, then lobby order."""
        tally = {}
        for gid in self.votes.values():
            tally[gid] = tally.get(gid, 0) + 1
        tally = {gid: n for gid, n in tally.items() if self.game_unlocked(gid)}
        if not tally:
            raise GameError("No votes are for games unlocked by the host.")
        top = max(tally.values())
        tied = [g for g in GAMES if tally.get(g) == top]
        gid = self.votes.get(self.host) if self.votes.get(self.host) in tied else tied[0]
        info = GAMES[gid]
        self.add_log(f"🗳️ The vote picked {info.icon} {info.name} ({top} vote{'s' * (top > 1)})!", "big")
        self.switch_game(gid)
        self.start()

    def switch_game(self, gid):
        """Change the selected game, remembering each game's settings for next time."""
        if gid == self.settings["game"]:
            return
        old = self.settings
        self.saved[old["game"]] = {k: v for k, v in old.items() if k not in ROOM_SETTINGS}
        self.settings = self.settings_for(gid)

    def change_settings(self, p, s):
        self.require_host(p, "lobby")
        if "game" in s:
            if s["game"] not in GAMES:
                raise GameError("Unknown game.")
            self.require_unlocked(s["game"])
            if s["game"] != self.settings["game"]:
                return self.switch_game(s["game"])
        if self.settings["game"] == "keyclash" and self.settings.get("mode") == "tug" and "tug_team" in s:
            team = s["tug_team"]
            if not isinstance(team, dict) or "side" not in team:
                raise GameError("Choose a typist and a team.")
            self.game_for("keyclash").change_team(team.get("id"), team["side"])
            return
        if self.settings["game"] == "putt":
            if "course_code" in s:
                code = s["course_code"]
                if code == "":
                    self.settings.pop("course_code", None)
                    return
                style, holes, seed = parse_course_code(code)
                self.settings.update(course=style, holes=holes, course_code=f"P1-{style}-{holes}-{seed:08x}")
                return
        if self.settings["game"] == "klondike" and "deal_code" in s:
            code = s["deal_code"]
            if code == "":
                self.settings.pop("deal_code", None)
                return
            draw, deal = parse_deal_code(code)
            self.settings.update(draw=draw, daily=False, deal_code=f"K1-{draw}-{deal}")
            self.add_log(f"⚙️ Solitaire deal: K1-{draw}-{deal}")
            return
        if self.settings["game"] == "freecell" and "deal_code" in s:   # #2290
            code = s["deal_code"]
            if code == "":
                self.settings.pop("deal_code", None)
                return
            deal = parse_freecell_code(code)
            self.settings.update(daily=False, deal_code=f"F1-{deal}")
            self.add_log(f"⚙️ FreeCell deal: F1-{deal}")
            return
        if self.settings["game"] == "lucky" and "lucky_pack" in s:   # 📝 a list of your own phrases (or a friend's code)
            self.lucky_pack = read_pack(s["lucky_pack"], p) if s["lucky_pack"] else None
            self.settings["pack"] = "custom" if self.lucky_pack else "all"
            if self.lucky_pack:
                self.add_log(f"📝 {p.name} brings a pack of {len(self.lucky_pack['puzzles'])} puzzles.")
            return
        schema = {**GAMES[self.settings["game"]].settings_schema, **ROOM_SETTINGS}
        for k, v in s.items():
            if k == "game":
                continue
            if k not in schema or v not in [o for o, _ in schema[k][1]]:
                raise GameError(f"Bad setting: {k}")
            if self.settings.get(k) != v:
                label = dict(schema[k][1])[v]
                self.add_log(f"⚙️ {schema[k][0]}: {label}")
            if k in ("course", "holes") and self.settings.get(k) != v:
                self.settings.pop("course_code", None)
            if self.settings["game"] in ("klondike", "freecell") and k in ("draw", "daily") and self.settings.get(k) != v:
                self.settings.pop("deal_code", None)
            self.settings[k] = v

    def start(self, check_unlock=True):
        if check_unlock:
            self.require_unlocked(self.settings["game"])
        cls = GAMES[self.settings["game"]]
        game = cls(self)
        seated = self.seated()
        game.check_players(seated)
        self.restart_votes = []
        for p in self.players.values():
            p.reset()
            if p.wish == self.settings["game"]:
                p.wish = None  # granted
        self.log = []
        self.later = []
        self.paused = 0
        self.winner = None
        self.turn = None
        self.deadline = None
        self.game = game
        self.phase = "playing"
        if hasattr(game, "frame"):
            FRAME_WAKE.set()
        self.ready = set()
        self.votes = {}
        self.replay = []
        self.replay_dropped = 0
        self._replay_key = None
        self.game_no += 1
        self.started_at = time.time()
        gid = self.settings["game"]
        kind = RECORD_SCORES.get(gid, "wins")
        if gid == "switchyard":
            kind = "crew"
        elif gid == "prism" and self.settings.get("mode") == "levels":
            kind = "progress"
        elif gid == "shutbox" and self.settings.get("instant"):
            kind = "wins"
        elif gid == "lucky" and self.settings.get("mode") == "show" and self.settings.get("lineup") != "classic" and self.settings.get("pack") != "custom":
            kind = "points"   # a show keeps best scores (classic rounds keep the boards they had; anyone could win big with their own puzzles)
        elif gid == "starguard" and len(seated) > 1:
            kind = "progress"
        elif gid == "sheepdog" and self.settings.get("goal") == "clear" and len(seated) == 1:
            kind = "time"   # 🧹 solo Clear the meadow keeps a best time
        rules = {k: self.settings.get(k, schema[2]) for k, schema in cls.settings_schema.items()}
        # settings added after a game had records: left at their default, they don't split its leaderboard
        for k, d in getattr(cls, "record_defaults", {}).items():
            if k in rules and rules[k] == d:
                del rules[k]
        timer = self.settings["timer"]
        if gid == "putt":
            if rules["course"] == "practice":
                rules.update(game.PRACTICE_RULES)
            elif rules["course"] == "daily":
                rules.update(game.DAILY_RULES)
                timer = 0
            if rules["course"] != "practice" or rules["drill"] == "full":
                del rules["drill"]  # preserve existing full-course record groups
        if gid == "keyclash":
            del rules["round_ready"]
        if gid == "archery":
            if rules["course"] == "archery":
                del rules["course"]
                del rules["axe_scoring"]
            else:
                course = rules["course"]
                axe_scoring = rules["axe_scoring"]
                rules = {"course": course}
                if course == "axe":
                    rules["axes_per_round"] = AXES_PER_ROUND
                    if axe_scoring == "corner":
                        rules["axe_scoring"] = axe_scoring
        if gid == "lander" and rules["flight_rules"] == "classic":
            del rules["flight_rules"]  # Classic uses the original Moon Lander leaderboard.
        if gid == "skydrop" and rules["style"] == "dive":
            del rules["style"]  # the free dive keeps the leaderboard it had before there was a second play style
        if gid == "lucky":
            rules.pop("pace", None)      # only how long the show takes over things
            if rules.get("mode") == "classic":
                for k in ("lineup", "bonus", "daily"):   # (the Classic format has none of these)
                    rules.pop(k, None)
        if gid == "sheepdog":
            rules.pop("season", None)  # only the look of the meadow: every season shares one leaderboard
            if rules.get("goal") == "clear":
                rules.pop("cup", None)   # (the speedrun is always one round)
        if gid == "minesweeper" and not rules["death"]:
            del rules["death"]  # best times set before instant death existed keep their board
        labels = []
        for k, (name, options, _) in cls.settings_schema.items():
            if k not in rules:
                continue
            option = next((label for value, label in options if value == rules[k]), rules[k])
            labels.append(f"{name} – {option}")
        if "axes_per_round" in rules:
            labels.append(f"{AXES_PER_ROUND} axes per round")
        levels = sorted(p.bot or "human" for p in seated)
        humans = levels.count("human")
        labels.append(f"{humans} human" + ("s" if humans != 1 else ""))
        labels.extend(level.title() + " bot" for level in levels if level != "human")
        if timer:
            labels.append(f'{timer}s turn timer')
        # Torchworn's records were first kept under its old id: the same signature keeps them
        signature = json.dumps(["shattered" if gid == "torchworn" else gid, kind, rules, timer, levels], sort_keys=True)
        daily = None
        if gid == "lucky" and kind == "points" and rules.get("daily"):   # today's show has a board of its own
            today = time.strftime("%Y-%m-%d", time.gmtime(self.started_at))
            labels[:0] = [f"Today's show {today} UTC"]
            signature += today
        if gid == "putt" and rules["course"] == "daily":
            date, course_code = daily_course(self.started_at)
            assisted = bool(rules["preview"])
            labels = [f"Daily {date} UTC", "Preview-assisted" if assisted else "Competitive"]
            daily = {"date": date, "code": course_code, "assisted": assisted}
            signature += course_code
        self.round_record = {"key": hashlib.sha256(signature.encode()).hexdigest()[:24],
                             "label": " · ".join(labels), "kind": kind,
                             "roster": sorted(p.id for p in seated)}
        if daily:
            self.round_record["daily"] = daily
        self.record_interrupted = any(p.standin for p in seated)
        game.start(list(seated), random.Random())
        self.snap()

    def set_profile(self, p, name, color):
        """Rename yourself or pick a new colour, between games."""
        if self.phase == "playing":
            raise GameError("Change your name or colour between games.")
        name = clean_name(name if name is not None else p.name)
        if name.startswith("🤖"):
            raise GameError("That name is saved for bots.")
        if any(o is not p and o.name.casefold() == name.casefold() for o in self.players.values()):
            raise GameError("Someone here already has that name.")
        if name.casefold() != p.name.casefold() and name.casefold() in self.ledger:
            raise GameError("That name has a saved score in this room. Choose a different name.")
        color = color or p.color
        if color not in PLAYER_COLORS:
            raise GameError("Pick one of the colours.")
        if any(o is not p and o.color == color for o in self.players.values()):
            raise GameError("Someone else has that colour.")
        if name != p.name:
            self.add_log(f"✏️ {p.name} is now {name}.")
        p.name, p.color = name, color

    def set_elo(self, p, elo):
        """The player's chess rating, kept on their device (#25); the table only needs it to rate a game fairly."""
        if isinstance(elo, bool) or not isinstance(elo, int) or not 100 <= elo <= 4000:
            raise GameError("Bad rating.")
        p.elo = elo

    def set_icon(self, p, icon):
        """#144 pick your avatar: a generated face ('f:<0–9999>') or one emoji; empty goes back to the face from your name."""
        if icon in (None, ""):
            p.icon = None
            return
        ok = isinstance(icon, str) and (
            (icon.startswith("f:") and icon[2:].isdigit() and 1 <= len(icon) - 2 <= 4)
            or (len(icon) <= 8 and not any(c.isascii() or c.isspace() for c in icon)))
        if not ok:
            raise GameError("Pick one of the icons.")
        p.icon = icon

    def set_look(self, p, a):
        """✨ show your level, avatar frame and title at the table. XP is worked out on the device (an honour
        system on a home LAN); the server only keeps the values in range and to looks that level opens."""
        try:
            lvl = max(1, min(50, int(a.get("lvl") or 1)))
        except (TypeError, ValueError):
            raise GameError("Bad level.")
        frame, title = a.get("frame") or None, a.get("title") or None
        if frame is not None and LOOK_FRAMES.get(frame, 99) > lvl:
            frame = None
        if title is not None and LOOK_TITLES.get(title, 99) > lvl:
            title = None
        p.look = {"lvl": lvl, "frame": frame, "title": title}

    def chat_message(self, p, text):
        text = " ".join(str(text or "").split())[:200]
        if not text:
            raise GameError("Type a message.")
        now = time.time()
        if now - p.last_chat < 0.6:
            raise GameError("Slow down a little.")
        p.last_chat = now
        ghost = (self.phase == "playing" and (p.spectator or p.eliminated)
                 and self.settings["ghost_chat"] == "private")
        self.add_chat(p, text, ghost)

    def kick(self, p, pid):
        self.require_host(p)
        target = self.players.get(pid)
        if not target or target.id == p.id or (target.bot and not target.standin):
            raise GameError("You can't remove that player.")
        if self.phase == "playing" and not target.spectator and not target.eliminated:
            self.game.on_leave(target)
        self.add_log(f"{target.name} was removed by the host.")
        self.remove_player(target)

    def to_lobby(self):
        self.playlist = []
        self.playlist_index = None
        self.playlist_revision += 1
        self.phase = "lobby"
        self.game = None
        self.turn = None
        self.deadline = None
        self.votes = {}
        for p in self.players.values():
            p.reset()
        for p in [self.players[i] for i in self.order]:
            if p.spectator and not p.watching and len(self.seated()) < MAX_PLAYERS:
                p.spectator = False
        self.add_log("Back to the lobby for another round!", "big")

    def leave(self, p):
        if self.phase == "playing" and not p.spectator and not p.eliminated:
            p.points += POINTS_QUIT
            p.quits += 1
            self.add_log(f"🚪 {p.name} walked out mid-game ({POINTS_QUIT} ⭐).", "power")
            self.record_interrupted = True
            p.quitting = True  # if leaving ends the game, the walk-out doesn't count as playing it
            self.game.on_leave(p)
        else:
            self.add_log(f"{p.name} left.")
        self.remove_player(p)

    def add_bot(self, level):
        if level not in BOT_LEVELS:
            raise GameError("Unknown bot level.")
        if len(self.seated()) >= MAX_PLAYERS:
            raise GameError("The table is full.")
        used = {o.name.casefold() for o in self.players.values()}
        name = next((f"🤖 {n}" for n in BOT_NAMES if f"🤖 {n}".casefold() not in used), None)
        if name is None:
            number = 1
            while f"🤖 Bot {number}".casefold() in used:
                number += 1
            name = f"🤖 Bot {number}"
        self.add_player(name).bot = level

    # -- view

    def _shared_view(self):
        key = (self.version, len(self.players), self.phase, self.settings.get("game"))
        hit = getattr(self, "_view_cache", None)
        if hit and hit[0] == key:
            return hit[1]
        v = {
            "code": self.code,
            "lan": lan_url(),
            "palette": PLAYER_COLORS,
            "phase": self.phase,
            "public": self.public,
            "settings": self.settings,
            "gameId": self.settings["game"], "gameNo": self.game_no,
            "roomSettings": ROOM_SETTINGS_INFO,
            "host": self.host,
            "hostCategoryLevels": getattr(self.players.get(self.host), "category_progress", {}),
            "hostUnlockedGames": getattr(self.players.get(self.host), "unlocked_games", []),
            "hostAdmin": bool(getattr(self.players.get(self.host), "admin", False)),
            "turn": self.turn,
            "paused": bool(self.paused), "hintsOk": self.hints_ok(),
            "winner": self.winner,
            "reactions": self.reactions,
            "players": [{
                "id": o.id, "name": o.name, "color": o.color, "categoryLevels": getattr(o, "category_progress", {}), "icon": getattr(o, "icon", None), "look": getattr(o, "look", None), "elo": getattr(o, "elo", None), "spectator": o.spectator,
                "watching": o.watching, "wish": o.wish,
                "eliminated": o.eliminated, "online": not o.shown_away, "wins": o.wins,
                "bot": None if o.standin else o.bot, "meta": self.game.meta(o) if self.game else "",
                "standin": o.standin, "away": o.shown_away and not o.standin,
                "played": o.played, "streak": o.streak, "best": o.best_streak, "byGame": o.by_game,
                "points": o.points, "quits": o.quits, "badges": o.badges,
            } for o in (self.players[i] for i in self.order)],
            "ready": sorted(self.ready),
            "restart": getattr(self, "restart_votes", []) if self.phase == "playing" else [],
            "restartNeeds": self.restart_needs() if self.phase == "playing" else [],
            "votes": self.votes,
            "playlistRevision": self.playlist_revision,
            "playlist": {
                "games": self.playlist,
                "index": self.playlist_index,
                "blocked": self.playlist_block() if self.phase != "playing" else None,
            } if self.playlist else None,
            "history": self.history[-15:],
            "roomRecords": getattr(self, "room_records", {}),
            "roundRecord": getattr(self, "round_record", None),
            "hasReplay": len(self.replay) > 1,
        }
        v["worldBoard"] = world_top((v["roundRecord"] or {}).get("key"))
        if self.phase == "lobby" and v["gameId"] == "putt":
            v["puttCourseInfo"] = course_preview(self.settings)
            if self.settings["course"] == "daily":
                date, code = daily_course(time.time())
                v["puttDaily"] = {"date": date, "code": code}
        if self.phase == "lobby" and v["gameId"] == "lucky" and getattr(self, "lucky_pack", None):   # (never the phrases)
            v["luckyPack"] = {"n": len(self.lucky_pack["puzzles"]), "who": self.lucky_pack["who"], "by": self.lucky_pack["by"],
                              "cats": sorted({c for c, _ in self.lucky_pack["puzzles"]})}
        if self.phase == "lobby" and v["gameId"] == "keyclash" and self.settings["mode"] == "tug":
            v["keyclashTeams"] = self.game_for("keyclash").teams_for(self.seated())
        if self.version > 0:
            self._view_cache = (key, v)
        return v

    def view(self, p):
        ghost = p.spectator or p.eliminated
        see_all = ghost or self.phase == "over"
        hide_ghost_chat = self.phase == "playing" and not ghost
        v = {
            **self._shared_view(),
            "timeLeft": max(0.0, self.deadline - (self.paused or time.time())) if self.deadline else None,
            "canPause": self.can_pause(p),
            "log": [e for e in self.log if e["to"] is None or e["to"] == p.id or see_all][-80:],
            "chat": [m for m in self.chat if not (m["ghost"] and hide_ghost_chat)][-50:],
            "me": {"id": p.id, "name": p.name, "spectator": p.spectator,
                   "eliminated": p.eliminated, "ghost": ghost},
        }
        if self.game:
            gv = self.game.view(p)
            v["me"].update(gv.pop("me", {}))
            v.update(gv)
        return v


ROOMS = {}
ROOMS_LOCK = threading.Lock()
SHUTDOWN = threading.Event()
FRAME_WAKE = threading.Event()
REPLAY_VIEWER = Player("Replay", "#888", spectator=True)


def rooms_snapshot():
    """Return a consistent snapshot of (code, room) pairs under ROOMS_LOCK."""
    with ROOMS_LOCK:
        return list(ROOMS.items())


def clean_name(name):
    name = " ".join(str(name or "").split())[:16]
    if not name:
        raise GameError("Enter a name.")
    return name


def room_player_name(name):
    cleaned = " ".join(str(name or "").split())[:16]
    return cleaned or f"Player{random.randint(1000, 9999)}"


def create_room(body):
    name = room_player_name(body.get("name"))
    with ROOMS_LOCK:
        if len(ROOMS) >= MAX_ROOMS:
            raise CapacityError("The server has reached its room limit. Try again later.")
        while True:
            code = "".join(random.choices("ABCDEFGHJKLMNPQRSTUVWXYZ", k=4))
            if code not in ROOMS:
                break
        room = ROOMS[code] = Room(code)
    with room.cond:
        if body.get("game") in GAMES:
            room.settings = default_settings(body["game"])
        p = room.add_player(name)
        p.admin = body.get("_admin") is True
        room.set_category_progress(p, body.get("categoryLevels", {}), body.get("unlockedGames"))
        if body.get("game") == "putt" and body.get("course_code"):
            room.change_settings(p, {"course_code": str(body["course_code"]).strip()})
        room.bump()
    return {"code": code, "pid": p.id, "token": p.token}


def get_room(code):
    with ROOMS_LOCK:
        room = ROOMS.get(str(code or "").upper())
    if not room:
        raise GameError("Room not found.")
    return room


def public_room_open(room):
    return (room.public and not room.settings["locked"]
            and len(room.players) < 16 and room.host in room.players)


def public_rooms():
    rooms = []
    for _, room in rooms_snapshot():
        with room.cond:
            if not public_room_open(room):
                continue
            info = GAMES[room.settings["game"]]
            rooms.append({"code": room.code, "host": room.players[room.host].name,
                          "game": info.name, "icon": info.icon, "players": len(room.seated()),
                          "phase": room.phase, "spectator": room.phase != "lobby" or len(room.seated()) >= MAX_PLAYERS})
    return rooms


def join_room(body, public_only=False):
    name = room_player_name(body.get("name"))
    room = get_room(body.get("code"))
    with room.cond:
        if public_only and not public_room_open(room):
            raise GameError("This public room is no longer available.")
        if room.settings["locked"]:
            raise GameError("This room is locked.")
        if len(room.players) >= 16:
            raise GameError("Room is full.")
        p = room.add_player(name)
        p.admin = body.get("_admin") is True
        room.bump()
    return {"code": room.code, "pid": p.id, "token": p.token}


def auth(room, pid, token):
    p = room.players.get(pid)
    if not p or not p.human() or not secrets.compare_digest(p.token, str(token or "")):
        raise GameError("Not in this room.")
    return p


@contextmanager
def player_session(body):
    """Find the room, hold its lock and check the player's token: `with player_session(body) as (room, p):`."""
    room = get_room(body.get("code"))
    with room.cond:
        yield room, auth(room, body.get("pid"), body.get("token"))


def do_action(body):
    with player_session(body) as (room, p):
        if "_admin" in body:
            p.admin = body["_admin"] is True
        back = room.seen(p)
        aid = str(body.get("aid") or "")[:40]
        seen = room.aids.setdefault(p.id, {})
        if aid in seen:  # a retry of a request we already handled
            if seen[aid]:
                raise GameError(seen[aid])
            return {"ok": True, "repeat": True}
        try:
            if (room.game and room.game.id == "holdem" and body.get("type") not in room.ACTIONS
                    and body.get("pokerTurn") != room.game.token()):
                raise GameError("The table has moved on. Try again.")
            room.act(p, body)
        except GameError as e:
            if aid:
                seen[aid] = str(e)
            raise
        room.snap()
        if aid:
            seen[aid] = None
            while len(seen) > 30:
                seen.pop(next(iter(seen)))
        if not any(o.human() for o in room.players.values()):
            with ROOMS_LOCK:
                ROOMS.pop(room.code, None)
        if back or not room.no_bump:
            room.bump()
        room.no_bump = False
    return {"ok": True}


def log_axe_debug(body):
    shot_id = body.get("shotId")
    trace = body.get("trace")
    swipe = body.get("swipe")
    if (type(shot_id) is not int or not isinstance(swipe, dict) or not isinstance(trace, dict)
            or not isinstance(trace.get("rows"), list) or len(trace["rows"]) not in (7, 9)
            or any(not isinstance(row, list) or len(row) != 10 for row in trace["rows"])):
        raise GameError("Bad axe debug record.")
    with player_session(body) as (room, player):
        match = getattr(room.game, "darts", None)
        if not match or match.mode != "axe" or player.id not in match.seats:
            raise GameError("No axe throw to record.")
        shot = next((shot for shot in [match.shot, *match.darts, *match.last_darts]
                     if shot and shot["id"] == shot_id and match.seats[shot["o"]] == player.id), None)
        if not shot:
            raise GameError("Axe throw is no longer available.")
        logged = getattr(match, "debug_logged", None)
        if logged is None:
            match.debug_logged = logged = set()
        if shot_id in logged:
            return {"ok": True}
        entry = {
            "at": time.time(), "room": room.code, "matchStartedAt": getattr(room, "started_at", None),
            "shot": shot, "swipe": swipe, "trace": trace,
        }
        try:
            line = json.dumps(entry, allow_nan=False, separators=(",", ":"))
        except (ValueError, RecursionError):
            raise GameError("Bad axe debug values.") from None
        with AXE_DEBUG_LOCK, open(AXE_DEBUG_FILE, "a", encoding="utf-8") as log:
            log.write(line + "\n")
        logged.add(shot_id)
    return {"ok": True}


def log_torchworn_diagnostic(body):
    """Bounded browser diagnostics from the development game, never a player save or input."""
    kind = body.get("type")
    if kind not in ("error", "rejection", "console_error", "inventory", "shop", "browser_start", "heartbeat", "pagehide", "webgl_lost", "webgl_restored", "soak"):
        raise GameError("Bad diagnostic event.")
    entry = {"at": time.time(), "type": kind}
    for key, limit in (("message", 8000), ("stack", 8000), ("source", 1000), ("action", 200), ("visibility", 20), ("session", 40), ("build", 60)):
        value = body.get(key)
        if isinstance(value, str):
            entry[key] = value[:limit]
    for key in ("line", "column", "heapUsed", "heapLimit"):
        if type(body.get(key)) is int and 0 <= body[key] <= 2**53:
            entry[key] = body[key]
    # GPU-side numbers (heartbeat trend before a context loss) and soak-test runs: small plain objects only
    for key in ("gpu", "soak"):
        value = body.get(key)
        if isinstance(value, dict) and len(json.dumps(value)) <= 3000:
            entry[key] = value
    with AXE_DEBUG_LOCK:
        with open(os.path.join(DATA_DIR, f"torchworn-dev{_SUFFIX}.jsonl"), "a", encoding="utf-8") as log:
            log.write(json.dumps(entry, ensure_ascii=False) + "\n")
    return {"ok": True}


def peek(body):
    """A read-only question for the current game (e.g. what a half-placed word would score): no state
    changes, no broadcast."""
    with player_session(body) as (room, p):
        game = room.game if room.phase == "playing" else None
        if game is None or not hasattr(game, "peek"):
            raise GameError("Nothing to check right now.")
        return game.peek(p, body)


def realtime_input(body):
    """High-rate input for real-time games (paddle positions): no replay frame, no full broadcast."""
    with player_session(body) as (room, p):
        p.last_seen = time.time()
        game = room.game if room.phase == "playing" else None
        if not game or not hasattr(game, "on_input"):
            raise GameError("Not right now.")
        if room.paused:
            return {"ok": True, "paused": True}
        game.on_input(p, body)
    return {"ok": True}


def status(body):
    with player_session(body) as (room, p):
        if room.seen(p):
            room.bump()
    return {"ok": True}


def replay(body):
    with player_session(body) as (room, _):
        if room.phase == "playing":
            raise GameError("Replays unlock when the game ends.")
        # rooms saved before frames were compressed hold plain JSON strings
        frames = [json.loads(zlib.decompress(f) if isinstance(f, bytes) else f) for f in room.replay]
        for frame in frames:
            if "holdem" in frame:
                frame["holdem"].pop("reveal", None)
        return {"frames": frames, "dropped": getattr(room, "replay_dropped", 0)}


server_profiles.configure(sys.modules[__name__])
PROFILE_LOCK = server_profiles.PROFILE_LOCK
_profile_path = server_profiles._profile_path
_profile_read = server_profiles._profile_read
_seen_time = server_profiles._seen_time
merge_profile = server_profiles.merge_profile
profile_get = server_profiles.profile_get
profile_fits = server_profiles.profile_fits
profile_put = server_profiles.profile_put


server_feedback.configure(sys.modules[__name__])
FeedbackStorageError = server_feedback.FeedbackStorageError
FEEDBACK_LOCK = server_feedback.FEEDBACK_LOCK
DOODLE_REVIEW_LOCK = server_feedback.DOODLE_REVIEW_LOCK
doodle_review_catalog = server_feedback.doodle_review_catalog
doodle_review_marks = server_feedback.doodle_review_marks
list_doodle_review = server_feedback.list_doodle_review
set_doodle_review = server_feedback.set_doodle_review
validate_doodle_path = server_feedback.validate_doodle_path
save_doodle_edit = server_feedback.save_doodle_edit
submit_feedback = server_feedback.submit_feedback
clean_feedback_name = server_feedback.clean_feedback_name
parse_feedback_line = server_feedback.parse_feedback_line
append_feedback = server_feedback.append_feedback
feedback_status = server_feedback.feedback_status
list_feedback = server_feedback.list_feedback


def save_listed_table(body):
    """Localhost only: write or overwrite one table of the curated list (games/pinball_tables) from the editor."""
    from games import pinball, pinball_tables
    slug = body.get("slug")
    slug = pinball_tables.save(body.get("name"), body.get("blurb"), body.get("author"), body.get("spec"), slug if isinstance(slug, str) else None)
    pinball.refresh_curated()
    return {"ok": True, "slug": slug, "id": "t_" + slug}


def check_table(body):
    """Localhost only: play the table with the test bot (a few games) and report how it plays, for the editor's Check table button."""
    from games.pinball_tables import check
    spec = body.get("table")
    if not isinstance(spec, dict):
        raise GameError("Bad table.")
    return check.check(spec, games=3)


def delete_listed_table(body):
    from games import pinball, pinball_tables
    pinball_tables.delete(body.get("slug"))
    pinball.refresh_curated()
    return {"ok": True}


set_feedback_status = server_feedback.set_feedback_status
write_feedback_status = server_feedback.write_feedback_status
admin_fields = server_feedback.admin_fields
decode_shots = server_feedback.decode_shots
save_shots = server_feedback.save_shots
delete_shots = server_feedback.delete_shots
admin_add_feedback = server_feedback.admin_add_feedback
import_feedback = server_feedback.import_feedback
admin_update_feedback = server_feedback.admin_update_feedback


def implement_feedback(body):
    """Developer tools only (Handler.dev_tools): run Claude Code on one report, in this repository."""
    report_id = body.get("id")
    report = next((i for i in list_feedback()["items"] if type(report_id) is int and i["id"] == report_id), None)
    if not report:
        raise GameError("Unknown report.")
    if report["status"] != "open":
        raise GameError("Reopen the report first.")
    if report["kind"] == "table":
        raise GameError("Table suggestions are added by hand (docs/pinball-tables.md).")
    if report["kind"] == "play":
        raise GameError("Answers after a run are read, not implemented.")
    implement.start(IMPLEMENT_DIR, report, APP_DIR, SHOT_DIR)
    return {"ok": True}


def _run_files(body):
    if type(body.get("id")) is not int:
        raise GameError("Unknown report.")
    files = body.get("files")
    if files is not None and not (isinstance(files, list) and all(isinstance(f, str) for f in files)):
        raise GameError("Bad file list.")
    return body["id"], files


def review_implement(body):
    report_id, files = _run_files(body)
    return {"ok": True, **implement.review(IMPLEMENT_DIR, report_id, APP_DIR, files)}


def ship_implement(body):
    """The admin page's "Commit, push & resolve". The report is resolved only once the push has gone through."""
    report_id, files = _run_files(body)
    message = str(body.get("message") or "").strip()
    if not any(i["id"] == report_id for i in list_feedback()["items"]):
        raise GameError("Unknown report.")
    if not 5 <= len(message) <= 4000:
        raise GameError("Write a commit message.")
    sha = implement.ship(IMPLEMENT_DIR, report_id, APP_DIR, files, body.get("token"), message + "\n")
    admin_update_feedback({"ids": [report_id], "status": "done"})
    return {"ok": True, "commit": sha}


def restart_server(body):
    busy = next((i for i, job in implement.jobs(IMPLEMENT_DIR, APP_DIR).items() if job["state"] == "running"), None)
    if busy is not None:
        raise GameError(f"Claude is working on #{busy}: the code may be half written. Wait for it or stop it.")
    release.restart(APP_DIR)
    return {"ok": True}


def in_container():
    return os.path.exists("/.dockerenv") or os.path.exists("/run/.containerenv")


def dev_server():
    return {"boot": release.BOOT, "stale": release.stale_code(APP_DIR), "cant": release.cant_restart(APP_DIR),
            "players": health()["streams"]}


def stop_implement(body):
    if type(body.get("id")) is not int:
        raise GameError("Unknown report.")
    implement.stop(IMPLEMENT_DIR, body["id"])
    return {"ok": True}


_SAVED = {}   # code -> (room version, pickled room): an unchanged room isn't pickled again
_PRESERVE_BACKUP = False  # the primary failed to load; do not replace the last known good backup


def save_rooms():
    global _PRESERVE_BACKUP
    t0 = time.perf_counter()
    data, fresh, failed, incomplete = {}, 0, False, False
    for code, room in rooms_snapshot():
        hit = _SAVED.get(code)
        if hit and hit[0] == room.version:
            data[code] = hit[1]
            continue
        try:
            with room.cond:
                ver, blob = room.version, pickle.dumps(room)
        except Exception:
            # One room that can't be saved mustn't stop the others being saved: keep its last good copy.
            failed = incomplete = True
            with STATS_LOCK:
                STATS["save_failures"] += 1
            traceback.print_exc()
            print(f"Could not save room {code} ({room.settings.get('game')}); keeping its last saved copy.")
            if hit:
                data[code] = hit[1]
            continue
        _SAVED[code] = (ver, blob)
        data[code] = blob
        fresh += 1
    for code in set(_SAVED) - set(data):
        del _SAVED[code]
    tmp = SAVE_FILE + ".tmp"
    os.makedirs(os.path.dirname(os.path.abspath(SAVE_FILE)), exist_ok=True)
    with open(os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), "wb") as f:
        pickle.dump(data, f)
    if os.path.exists(SAVE_FILE) and not _PRESERVE_BACKUP:
        try:
            shutil.copy2(SAVE_FILE, SAVE_FILE + ".bak.tmp")
            os.replace(SAVE_FILE + ".bak.tmp", SAVE_FILE + ".bak")
        except OSError:
            failed = True
            with STATS_LOCK:
                STATS["backup_failures"] += 1
            print("WARNING: Could not update the room backup; the previous backup is preserved.", flush=True)
            try:
                os.unlink(SAVE_FILE + ".bak.tmp")
            except OSError:
                pass
            if incomplete:
                # Neither a complete new snapshot nor an updated backup exists. Keep the primary.
                return False
    os.replace(tmp, SAVE_FILE)
    # A partial snapshot must not become the backup on the next retry.
    _PRESERVE_BACKUP = incomplete
    dt = time.perf_counter() - t0
    STATS["saves"].append((dt, fresh, sum(map(len, data.values()))))
    if dt > SLOW_SAVE:
        slow(f"save {dt * 1000:.0f} ms ({len(data)} rooms)")
    return not failed


def check_restored(room):
    """A game saved by older code can lack state the new code expects. Try every player's view now: if the game
    can't show itself, send the room back to the lobby (players, scores and history stay) instead of letting it
    crash every update."""
    if room.phase != "playing" or not room.game:
        return
    try:
        match = getattr(room.game, "darts", None)
        if match is not None:
            match.upgrade_axe_round()
        for p in [*room.players.values(), REPLAY_VIEWER]:
            room.view(p)
    except Exception:
        with STATS_LOCK:
            STATS["restore_incompatible"] += 1
        traceback.print_exc()
        print(f"Room {room.code}: its {room.settings.get('game')} game doesn't fit the new code; back to the lobby.")
        room.to_lobby()
        room.add_log("♻️ Game Night was updated, so this game couldn't carry on. Start a new one!", "big")
        room.version += 1


def current_ids(blob):
    """A room saved while Torchworn was games/shattered.py: point its pickle at the new names. Each pair has the same
    length and only whole strings match (0x8c, length, text), so the pickle stays valid and chat is left alone."""
    for old, new in ((b"games.shattered", b"games.torchworn"), (b"ShatteredDungeon", b"TorchwornDungeon"), (b"shattered", b"torchworn")):
        prefix = b"\x8c" + bytes([len(old)])
        blob = blob.replace(prefix + old, prefix + new)
    return re.sub(rb"(\x8c.)shattered:", rb"\1torchworn:", blob, flags=re.S)  # its badges: "shattered:delver"


def _load_rooms_file(path):
    with open(path, "rb") as f:
        data = pickle.load(f)
    if not isinstance(data, dict):
        raise ValueError("Invalid rooms save format")
    return data


def load_rooms():
    """Restore rooms saved by a previous run (our own file, written by save_rooms)."""
    global _PRESERVE_BACKUP
    data = None
    try:
        data = _load_rooms_file(SAVE_FILE)
    except Exception as error:
        if not isinstance(error, FileNotFoundError):
            traceback.print_exc()
        if isinstance(error, FileNotFoundError) and not os.path.exists(SAVE_FILE + ".bak"):
            return
        _PRESERVE_BACKUP = True
        try:
            data = _load_rooms_file(SAVE_FILE + ".bak")
            with STATS_LOCK:
                STATS["restore_backup"] += 1
            print("Restored rooms from backup save file.")
        except Exception:
            traceback.print_exc()
            with STATS_LOCK:
                STATS["restore_failures"] += 1
            print("WARNING: Could not restore saved rooms; starting fresh. Preserve the save files for investigation.", flush=True)
            return
    for code, blob in data.items():
        try:
            room = pickle.loads(current_ids(blob))
        except Exception:
            with STATS_LOCK:
                STATS["restore_room_failures"] += 1
            traceback.print_exc()
            print(f"Could not restore room {code}; skipping it.")
            continue
        with ROOMS_LOCK:
            ROOMS[code] = room
        check_restored(room)


def ticker():
    last_saved, last_save_at = None, 0
    while not SHUTDOWN.is_set():
        SHUTDOWN.wait(0.25)
        if SHUTDOWN.is_set():
            break
        now = time.time()
        snap = rooms_snapshot()
        if now - last_save_at > 3:
            snapshot = sorted((c, r.version) for c, r in snap)
            if snapshot != last_saved:
                try:
                    if save_rooms():
                        last_saved = snapshot
                except Exception:
                    with STATS_LOCK:
                        STATS["save_failures"] += 1
                    print("WARNING: Room save failed; the server will retry.", flush=True)
                    traceback.print_exc()
            last_save_at = now
        for _, room in snap:
            with room.cond:
                if room.check_offline(now):
                    room.bump()
                if room.paused and (room.phase != "playing" or len(room.humans()) != 1):
                    if room.phase == "playing":
                        room.resume(why="▶ Someone joined: the game goes on.")
                    else:
                        room.paused = 0
                    room.bump()
                if not room.paused and room.flush_later(now):
                    room.bump()
                game = room.game if room.phase == "playing" and not room.paused else None
                if game:
                    try:
                        if now >= room.bot_at and game.bot_ready():
                            t0 = time.perf_counter()
                            game.bot_tick()
                            dt = time.perf_counter() - t0
                            STATS["bots"].append((dt, game.id))
                            if dt > SLOW_BOT:
                                slow(f"bot move {game.id} {dt * 1000:.0f} ms")
                            room.snap()
                            if not room.no_bump:
                                room.bump()
                            room.no_bump = False
                        elif room.deadline and now > room.deadline:
                            game.on_timeout()
                            room.snap()
                            room.bump()
                    except Exception:
                        # Never let one broken move freeze the room: skip the turn.
                        traceback.print_exc()
                        room.add_log("⚠️ Something went wrong — skipping that move.", "power")
                        if room.turn:
                            room.advance()
                        room.bot_at = now + 1
                        room.bump()
                idle = now - room.touched > ROOM_TTL
                if idle and not any(p.streams for p in room.players.values()):
                    with ROOMS_LOCK:
                        ROOMS.pop(room.code, None)
                    room.bump()


def frame_ticker():
    """60 fps for real-time games that define frame(now) (server-side physics, e.g. Air Hockey)."""
    step = 1 / 60
    last = due = time.time()
    while not SHUTDOWN.is_set():
        snap = rooms_snapshot()
        active = [r for _, r in snap if r.phase == "playing" and not r.paused and hasattr(r.game, "frame")]
        if not active:
            FRAME_WAKE.clear()
            # Re-check once after clearing so a game started concurrently isn't missed.
            snap = rooms_snapshot()
            active = [r for _, r in snap if r.phase == "playing" and not r.paused and hasattr(r.game, "frame")]
            if not active:
                FRAME_WAKE.wait(0.25)
                last = due = time.time()
                continue
        # Sleep to an absolute schedule: time spent on frames doesn't push every later frame back. After a
        # long stall, start the schedule again from now rather than running the missed frames in a burst.
        due += step
        now = time.time()
        if due < now - 0.1:
            due = now
        if due > now:
            time.sleep(due - now)
        if SHUTDOWN.is_set():
            break
        now = time.time()
        gap, last = now - last, now
        STATS["frame_gaps"].append(gap)
        if gap > SLOW_FRAME:
            STATS["frame_late"] += 1
            slow(f"frame gap {gap * 1000:.0f} ms")
        for room in active:
            game = room.game
            with room.cond:
                try:
                    if room.phase == "playing" and not room.paused and room.game is game and game.frame(now):
                        if not getattr(game, "skip_frame_snap", False):
                            room.snap()
                        room.bump()
                except Exception:
                    traceback.print_exc()


# ---------------------------------------------------------------- http

# Text files are worth gzipping (three.min.js: 600 KB → ~150 KB); images are already compressed.
COMPRESSIBLE = ("text/", "application/json", "application/javascript", "application/manifest+json", "image/svg+xml")
_STATIC_CACHE = {}  # path → (mtime, size, etag, raw bytes, gzipped bytes or None, Brotli bytes or None)
_STATIC_CACHE_MAX = 3 * 1024 * 1024  # Torchworn's scripts reach 2 MB: compressing them again for every visit took most of a second
_CACHE_LOCK = threading.Lock()
_FINGERPRINT_SKIP_PREFIXES = ("/vendor/tesseract/",)
_FINGERPRINT_SKIP_EXACT = {"/admin.html", "/feedback.html", "/pinball-editor.html", "/doodle-review.html"}


_STATIC_FINGERPRINT = ("", 0.0)


def _etag_match(header_val, etag):
    if not header_val:
        return False
    return any(t.strip().removeprefix("W/") == etag for t in header_val.split(","))


def static_fingerprint():
    """Content/mtime hash of static/ (and RELEASE) for automatic Service Worker cache invalidation."""
    global _STATIC_FINGERPRINT
    now = time.time()
    with _CACHE_LOCK:
        fp, scanned = _STATIC_FINGERPRINT
        if fp and now - scanned < 5:
            return fp
        files_snapshot = sorted(Handler.files.items())
    h = hashlib.sha256()
    if RELEASE:
        h.update(RELEASE.encode())
    for url_path, (fname, _) in files_snapshot:
        if url_path in _FINGERPRINT_SKIP_EXACT or url_path.startswith(_FINGERPRINT_SKIP_PREFIXES):
            continue
        try:
            st = os.stat(os.path.join(STATIC_DIR, fname))
            h.update(f"{url_path}:{st.st_mtime_ns}:{st.st_size}\n".encode())
        except OSError:
            pass
    fp = h.hexdigest()[:12]
    with _CACHE_LOCK:
        _STATIC_FINGERPRINT = (fp, now)
    return fp


def _make_cached_payload(raw, ctype):
    etag = f'"{hashlib.sha256(raw).hexdigest()[:16]}"'
    gz = zlib.compress(raw, 9, wbits=31) if ctype.startswith(COMPRESSIBLE) and len(raw) > 512 else None
    return etag, raw, gz


_GAMES_API_PAYLOAD = _make_cached_payload(
    json.dumps({"games": GAME_LIST, "families": {c: [f for f, _ in fs] for c, fs in FAMILIES.items()}},
               separators=(",", ":")).encode("utf-8"),
    "application/json",
)
_GAMES_INFO_PAYLOAD = _make_cached_payload(
    json.dumps({"games": GAME_INFO}, separators=(",", ":")).encode("utf-8"),
    "application/json",
)
_GAMES_LIST_JS_PAYLOAD = _make_cached_payload(
    ("window.GAME_CATALOG=" + json.dumps({
        "categories": CATEGORIES,
        "families": {c: [f for f, _ in fs] for c, fs in FAMILIES.items()},
        "games": [{k: g[k] for k in ("id", "name", "icon", "soloBots", "category", "family", "min", "max", "unlockLevel", "daily", "dailyBots") if k in g}
                  for g in GAME_LIST],
    }, ensure_ascii=False, separators=(",", ":")) + ";").encode("utf-8"),
    "text/javascript",
)
_GAMES_CSS_CACHE = [0.0, None]
_SHELL_BUNDLE_FILES = (
    "kit.js", "sfx.js", "fx2d.js", "patience.js", "gl3.js", "faces.js", "qr.js", "profile.js",
    "shell/audio.js", "shell/feedback.js", "shell/lobby.js", "shell/over.js", "shell/probe.js", "shell/prefs.js", "app.js",
)
_SHELL_BUNDLE_CACHE = [None, None]  # (key, (etag, raw, gz))


def shell_bundle():
    stats = tuple((f, st.st_mtime_ns, st.st_size)
                  for f in _SHELL_BUNDLE_FILES
                  for st in (os.stat(os.path.join(STATIC_DIR, f)),))
    with _CACHE_LOCK:
        if _SHELL_BUNDLE_CACHE[0] == stats and _SHELL_BUNDLE_CACHE[1] is not None:
            return _SHELL_BUNDLE_CACHE[1]
    parts = [static_body(f, "text/javascript")[1] for f in _SHELL_BUNDLE_FILES]
    payload = _make_cached_payload(b";\n".join(parts) + b"\n", "text/javascript")
    with _CACHE_LOCK:
        _SHELL_BUNDLE_CACHE[:] = [stats, payload]
    return payload


def static_body(fname, ctype):
    """A static file's bytes, ETag and compressed copies, read and compressed once per change of the file.

    The Brotli copy is a file beside it (x.js.br) that only the server's image has (Dockerfile); one older than its source is ignored."""
    path = os.path.join(STATIC_DIR, fname)
    st = os.stat(path)
    with _CACHE_LOCK:
        hit = _STATIC_CACHE.get(path)
        if hit and hit[0] == st.st_mtime_ns and hit[1] == st.st_size:
            return hit[2:]
    with open(path, "rb") as f:
        raw = f.read()
    gz = zlib.compress(raw, 9, wbits=31) if ctype.startswith(COMPRESSIBLE) and len(raw) > 512 else None
    br = None
    try:
        if os.stat(path + ".br").st_mtime_ns >= st.st_mtime_ns:
            with open(path + ".br", "rb") as f:
                br = f.read()
    except OSError:
        pass
    entry = (st.st_mtime_ns, st.st_size, f'"{st.st_mtime_ns:x}-{st.st_size:x}"', raw, gz, br)
    if st.st_size <= _STATIC_CACHE_MAX:
        with _CACHE_LOCK:
            _STATIC_CACHE[path] = entry
    return entry[2:]


class Handler(BaseHTTPRequestHandler):
    files, scanned = static_files(), 0.0
    # Keep-alive: a phone reuses one TLS connection for its requests instead of a fresh handshake each time.
    protocol_version = "HTTP/1.1"
    disable_nagle_algorithm = True   # small live updates go out at once instead of waiting to batch
    timeout = 75                     # an idle keep-alive connection is closed after this many seconds

    def gzip_ok(self):
        return "gzip" in (self.headers.get("Accept-Encoding") or "").lower()

    def brotli_ok(self):
        """Browsers name Brotli only over https (or on localhost)."""
        return any(e.strip() == "br" for e in (self.headers.get("Accept-Encoding") or "").lower().split(","))

    _CSP = ("default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; "
            "style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; "
            "connect-src 'self'; media-src 'self' blob:; frame-ancestors 'self'")

    def send_security_headers(self, *, csp=True, referrer="same-origin"):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "SAMEORIGIN")
        self.send_header("Referrer-Policy", referrer)
        if csp:
            self.send_header("Content-Security-Policy", self._CSP)

    def log_message(self, fmt, *args):
        if LOG_REQUESTS:
            tls = "tls" if isinstance(self.connection, ssl.SSLSocket) else "plain"
            msg = re.sub(r"([?&]token=)[^&\s]+", r"\1REDACTED", fmt % args)
            print(f"{self.client_address[0]} {tls} {msg} host={self.headers.get('Host') if self.headers else None}")

    def _write_body(self, body):
        if self.command != "HEAD":
            self.wfile.write(body)

    def send_cached(self, etag, raw, gz, ctype, *, cache_control="no-cache"):
        if _etag_match(self.headers.get("If-None-Match"), etag):
            self.send_response(304)
            self.send_header("ETag", etag)
            self.send_header("Cache-Control", cache_control)
            self.send_security_headers(csp=False)
            self.end_headers()
            return
        body = gz if (gz is not None and self.gzip_ok()) else raw
        self.send_response(200)
        self.send_header("Content-Type", ctype if ctype.startswith(("image/", "font/")) else ctype + "; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", cache_control)
        self.send_header("ETag", etag)
        self.send_header("Vary", "Accept-Encoding")
        if body is gz:
            self.send_header("Content-Encoding", "gzip")
        self.send_security_headers(csp=False)
        self.end_headers()
        self._write_body(body)

    def send_script(self, text):
        """A script made on the spot: the page's lists that only the server knows."""
        raw = text.encode()
        gz = zlib.compress(raw, 6, wbits=31) if len(raw) > 512 and self.gzip_ok() else None
        body = gz if gz is not None else raw
        self.send_response(200)
        self.send_header("Content-Type", "text/javascript; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-cache")
        self.send_header("Vary", "Accept-Encoding")
        if gz is not None:
            self.send_header("Content-Encoding", "gzip")
        self.send_security_headers(csp=False)
        self.end_headers()
        self._write_body(body)

    def send_json(self, status, data, *, retry_after=None, headers=()):
        if status == 429:
            with STATS_LOCK:
                STATS["rate_limited"] += 1
        elif 400 <= status < 500:
            with STATS_LOCK:
                STATS["http_4xx"] += 1
        elif status >= 500:
            with STATS_LOCK:
                STATS["http_5xx"] += 1
        raw = json.dumps(data).encode()
        gz = zlib.compress(raw, 6, wbits=31) if len(raw) > 512 and self.gzip_ok() else None
        body = gz if gz is not None else raw
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        if not any(name.lower() == "cache-control" for name, _ in headers):
            self.send_header("Cache-Control", "no-store")
        for name, value in headers:
            self.send_header(name, value)
        if gz is not None:
            self.send_header("Content-Encoding", "gzip")
            self.send_header("Vary", "Accept-Encoding")
        if retry_after is not None:
            self.send_header("Retry-After", str(retry_after))
        if self.close_connection:
            self.send_header("Connection", "close")
        self.send_security_headers(csp=False)
        self.end_headers()
        self._write_body(body)

    def rate_limit_client(self):
        peer = ipaddress.ip_address(self.client_address[0])
        if TRUST_CADDY and not peer.is_loopback:
            try:
                peer = ipaddress.ip_address(self.headers.get("X-Game-Night-Client", ""))
            except ValueError:
                pass
        if isinstance(peer, ipaddress.IPv6Address):
            peer = peer.ipv4_mapped or ipaddress.ip_network((peer, 64), strict=False).network_address
        return str(peer)

    def parse_request(self):
        """Plain HTTP from another device is sent to HTTPS on the same port (old invite links and QR codes keep working).
        Localhost may stay on plain HTTP: it is already a secure context, and start.sh and the tests use it."""
        if not super().parse_request():
            return False
        # A proxy or tunnel that handles HTTPS itself forwards plain HTTP, and says so in X-Forwarded-Proto.
        proxied_https = (self.headers.get("X-Forwarded-Proto") or "").split(",")[0].strip().lower() == "https"
        if self.server.ssl_context and not isinstance(self.connection, ssl.SSLSocket) and not self.local() and not proxied_https:
            host = self.headers.get("Host") or f"{lan_ip()}:{PORT}"
            print(f"↪ https redirect: {self.client_address[0]} {self.command} {host}{self.path} "
                  f"via={self.headers.get('Via')} fwd={self.headers.get('X-Forwarded-For')} ua={self.headers.get('User-Agent')}")
            self.send_response(301 if self.command in ("GET", "HEAD") else 308)
            self.send_header("Location", f"https://{host}{self.path}")
            self.send_header("Content-Length", "0")
            self.end_headers()
            self.close_connection = True
            return False
        return True

    def local(self):
        """The feedback inbox is only for whoever runs the server, on that device."""
        return self.client_address[0] in ("127.0.0.1", "::1", "::ffff:127.0.0.1")

    def dev_local(self):
        """Writing to the repo is for someone sitting at the server: loopback, and not through a reverse proxy on the same machine."""
        return self.local() and not any(self.headers.get(h) for h in ("X-Forwarded-For", "X-Real-IP", "Forwarded"))

    def admin_ok(self):
        """May this request read and change the inbox: from the server's own device, or signed in from elsewhere (#271)."""
        return self.admin_local() or self.admin_remote() and admin_auth.valid(self.admin_token())

    def admin_remote(self):
        """May this request use the password sign-in: only on port 8000, once a password is set, over HTTPS (here or at a
        proxy in front), and never on behalf of another website."""
        https = isinstance(self.connection, ssl.SSLSocket) or (self.headers.get("X-Forwarded-Proto") or "").strip().lower() == "https"
        if PORT != ADMIN_PORT or not https or not admin_auth.stored():
            return False
        origin = self.headers.get("Origin")
        return origin is None or origin.lower() == f"https://{(self.headers.get('Host') or '').lower()}"

    def network_device(self):
        """Is this a device on the development server's own network, with the developer tools switched on? It says nothing
        about being signed in. Never in production: that runs in a container, behind a proxy that does the HTTPS, and any
        one of those is enough to say no."""
        if TRUST_CADDY or RELEASE or in_container() or not admin_auth.network_tools() or PORT != ADMIN_PORT:
            return False
        if not isinstance(self.connection, ssl.SSLSocket):   # this server's own HTTPS, not a proxy's word for it
            return False
        if any(self.headers.get(h) for h in ("X-Forwarded-For", "X-Real-IP", "Forwarded", "X-Forwarded-Proto", "X-Forwarded-Host")):
            return False
        try:
            peer = ipaddress.ip_address(self.client_address[0].split("%")[0])
        except ValueError:
            return False
        peer = getattr(peer, "ipv4_mapped", None) or peer
        return any(peer in net for net in LAN_NETWORKS)

    def inbox_link(self):
        """Should the home screen link to the feedback admin: "open", "password" (one has to be set first) or None."""
        if self.admin_local():
            return "open"
        if not self.network_device():
            return None
        return "open" if admin_auth.stored() else "password"

    def admin_network(self):
        """May a signed-in device on this network use the developer tools (Implement, review/push, restart)? Only on a
        development server where `python3 -m games.admin_auth --network-tools on` was run (see network_device)."""
        return self.network_device() and self.admin_remote() and admin_auth.valid(self.admin_token())

    def dev_tools(self):
        """May this request run code on this machine: at localhost on it, or from the network where that was switched on."""
        return self.admin_local() or self.admin_network()

    def diagnostic_device(self):
        """A same-origin browser directly connected to the local development server."""
        if PORT != ADMIN_PORT or RELEASE or TRUST_CADDY or in_container():
            return False
        if any(self.headers.get(h) for h in ("X-Forwarded-For", "X-Real-IP", "Forwarded", "X-Forwarded-Proto", "X-Forwarded-Host")):
            return False
        host, origin = self.headers.get("Host", "").lower(), self.headers.get("Origin", "").lower()
        if not origin or origin not in (f"http://{host}", f"https://{host}"):
            return False
        if self.admin_local():
            return True
        if not isinstance(self.connection, ssl.SSLSocket):
            return False
        try:
            peer = ipaddress.ip_address(self.client_address[0].split("%")[0])
            peer = getattr(peer, "ipv4_mapped", None) or peer
            return any(peer in net for net in LAN_NETWORKS)
        except ValueError:
            return False

    def admin_token(self):
        for part in (self.headers.get("Cookie") or "").split(";"):
            name, _, value = part.strip().partition("=")
            if name == ADMIN_COOKIE:
                return value
        return ""

    def admin_cookie(self, value, max_age):
        # Path=/ so game requests carry it too: a signed-in admin sees every game unlocked (Room.game_unlocked)
        return ("Set-Cookie", f"{ADMIN_COOKIE}={value}; Path=/; Max-Age={max_age}; HttpOnly; Secure; SameSite=Strict")

    def admin_sign_in(self, body):
        token = admin_auth.login(body.get("password"))
        if not token:
            return self.send_json(401, {"error": "Wrong password."})
        self.send_json(200, {"ok": True}, headers=[self.admin_cookie(token, admin_auth.SESSION_SECONDS)])

    def admin_sign_out(self, body):
        admin_auth.logout(self.admin_token())
        old_path = ("Set-Cookie", f"{ADMIN_COOKIE}=; Path=/api/admin; Max-Age=0; HttpOnly; Secure; SameSite=Strict")  # sign-ins before Path=/
        self.send_json(200, {"ok": True}, headers=[self.admin_cookie("", 0), old_path])

    def admin_local(self):
        """No password needed: only a server on port 8000, opened as localhost on the device running it. The Host check
        stops tunnels and DNS rebinding; the Origin check stops other web pages in this browser from writing to the inbox."""
        if PORT != ADMIN_PORT or not self.dev_local() or any(self.headers.get(h) for h in ("X-Forwarded-Proto", "X-Forwarded-Host")):
            return False
        host = (self.headers.get("Host") or "").lower()
        if host not in {f"{name}:{PORT}" for name in ("localhost", "127.0.0.1", "[::1]")}:
            return False
        origin = self.headers.get("Origin")
        return origin is None or origin.lower() in (f"http://{host}", f"https://{host}")

    EDITOR_FILES = ("/pinball-editor.html", "/pinball-editor.js", "/pinball-editor.css")

    def editor_ok(self):
        """The pinball table editor is part of the site. Everything it sends is checked and clamped on the server, uploads need a
        room's player token, and a table only ever affects the room that uploaded it. GAME_NIGHT_EDITOR=0 switches it off."""
        return os.environ.get("GAME_NIGHT_EDITOR") != "0"

    def do_HEAD(self):
        return self.do_GET()

    def proxy_coop_io(self, method, target=None, max_body=512 * 1024, timeout=35):
        """Forward /coop-io/... (Socket.IO long-polling) to the local Node.js Torchworn co-op server."""
        import http.client
        coop_port = int(os.environ.get("COOP_PORT", "8001"))
        if target is None:
            suffix = self.path[len("/coop-io"):] or "/"
            target = "/socket.io" + (suffix if suffix.startswith("/") else "/" + suffix)
        body = None
        if method == "POST":
            try:
                length = int(self.headers.get("Content-Length", "0"))
            except ValueError:
                length = 0
            body = self.rfile.read(max(0, min(length, max_body)))
        headers = {}
        if self.headers.get("Content-Type"):
            headers["Content-Type"] = self.headers["Content-Type"]
        conn = None
        try:
            # COOP_HOST: the co-op container's name under Docker Compose ("coop"); the same machine when run by start.sh
            conn = http.client.HTTPConnection(os.environ.get("COOP_HOST") or "127.0.0.1", coop_port, timeout=timeout)
            conn.request(method, target, body=body, headers=headers)
            resp = conn.getresponse()
            data = resp.read()
            self.send_response(resp.status)
            ct = resp.getheader("Content-Type")
            if ct:
                self.send_header("Content-Type", ct)
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(data)
        except Exception:
            self.send_json(502, {"error": "Co-op server unavailable on port " + str(coop_port)})
        finally:
            if conn:
                conn.close()

    BOTWATCH_PORT = int(os.environ.get("BOTWATCH_PORT", "5180"))

    def proxy_botwatch(self, method):
        """/botwatch/...: the Torchworn bot watch review page (torchworn/tools/botwatch/review.py, localhost:5180),
        so the admin page's link works from any device that can use the developer tools. It starts bot runs (processes on
        this machine), so it has the same gate as Implement; the review server is started on first use."""
        import http.client
        import subprocess
        if not self.dev_tools():
            return self.send_json(404, {"error": "Not found"})
        path = self.path[len("/botwatch"):]
        if not path.startswith("/"):
            self.send_response(301)
            self.send_header("Location", "/botwatch/")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return
        body = None
        if method == "POST":
            try:
                length = int(self.headers.get("Content-Length", "0"))
            except ValueError:
                length = 0
            body = self.rfile.read(max(0, min(length, 64 * 1024)))
        headers = {"Content-Type": self.headers["Content-Type"]} if self.headers.get("Content-Type") else {}
        started = False
        for attempt in range(30):
            conn = http.client.HTTPConnection("127.0.0.1", self.BOTWATCH_PORT, timeout=120)
            try:
                conn.request(method, path, body=body, headers=headers)
                resp = conn.getresponse()
                data = resp.read()
            except ConnectionRefusedError:
                conn.close()
                if not started:
                    script = os.path.join(APP_DIR, "torchworn", "tools", "botwatch", "review.py")
                    log = open(os.path.join(APP_DIR, "data", "botwatch-review.log"), "ab")
                    subprocess.Popen([sys.executable, script, "--port", str(self.BOTWATCH_PORT)], stdout=log, stderr=log,
                                     stdin=subprocess.DEVNULL, start_new_session=True, cwd=APP_DIR)
                    log.close()
                    started = True
                time.sleep(0.25)
                continue
            except Exception:
                conn.close()
                break
            conn.close()
            self.send_response(resp.status)
            for h in ("Content-Type", "Content-Disposition", "Cache-Control"):
                if resp.getheader(h):
                    self.send_header(h, resp.getheader(h))
            self.send_header("Content-Length", str(len(data)))
            self.send_security_headers(csp=False)
            self.end_headers()
            self.wfile.write(data)
            return
        return self.send_json(502, {"error": f"Bot watch review server unavailable on port {self.BOTWATCH_PORT}"})

    GALLERY_DIR = os.path.join(APP_DIR, "torchworn", "dist", "gallery")
    gallery_build = None   # the running `npm run build:gallery` (subprocess.Popen), shared by every request

    def model_gallery(self):
        """/model-gallery/...: the Torchworn model gallery (torchworn/dev/gallery.*), built to dist/gallery/ by
        `npm run build:gallery`. Developer-tools gate like /botwatch/. When a model source is newer than the build (or
        there is none), a build starts in the background and the page says so and reloads itself."""
        import subprocess
        if not self.dev_tools():
            return self.send_json(404, {"error": "Not found"})
        path = urlparse(self.path).path[len("/model-gallery"):]
        if not path.startswith("/"):
            self.send_response(301)
            self.send_header("Location", "/model-gallery/")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return
        root = os.path.join(APP_DIR, "torchworn")
        page = os.path.join(self.GALLERY_DIR, "gallery.html")
        building = Handler.gallery_build is not None and Handler.gallery_build.poll() is None
        if path == "/":
            newest = 0.0
            for sub in ("src/render", "src/core", "dev"):
                for dirpath, _, files in os.walk(os.path.join(root, sub)):
                    for f in files:
                        if f.endswith((".ts", ".tsx", ".html")):
                            newest = max(newest, os.path.getmtime(os.path.join(dirpath, f)))
            stale = not os.path.exists(page) or os.path.getmtime(page) < newest
            if stale and not building:
                log = open(os.path.join(APP_DIR, "data", "model-gallery-build.log"), "ab")
                Handler.gallery_build = subprocess.Popen(["nice", "npm", "run", "build:gallery"], cwd=root, stdout=log, stderr=log,
                                                         stdin=subprocess.DEVNULL, start_new_session=True)
                log.close()
                building = True
            if building:
                msg = ("<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'>"
                       "<meta http-equiv=refresh content=5><title>Model gallery</title>"
                       "<body style='background:#0b0f16;color:#cbd5e1;font:16px system-ui;padding:24px'>"
                       "<p>🧸 Building the Torchworn model gallery from the current sources… this page reloads by itself"
                       " (about a minute on this machine).</p>").encode()
                self.send_response(200)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Cache-Control", "no-store")
                self.send_header("Content-Length", str(len(msg)))
                self.send_security_headers(csp=False)
                self.end_headers()
                self.wfile.write(msg)
                return
            path = "/gallery.html"
        file = os.path.realpath(os.path.join(self.GALLERY_DIR, path.lstrip("/")))
        if not file.startswith(os.path.realpath(self.GALLERY_DIR) + os.sep) or not os.path.isfile(file):
            return self.send_json(404, {"error": "Not found"})
        with open(file, "rb") as fh:
            data = fh.read()
        ctype = {".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css"}.get(os.path.splitext(file)[1], "application/octet-stream")
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Cache-Control", "no-store" if file.endswith(".html") else "max-age=86400")
        self.send_header("Content-Length", str(len(data)))
        self.send_security_headers(csp=False)
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        url = urlparse(self.path)
        if url.path == "/model-gallery" or url.path.startswith("/model-gallery/"):
            return self.model_gallery()
        if url.path == "/coop-io" or url.path.startswith("/coop-io/"):
            return self.proxy_coop_io("GET")
        if url.path == "/coop-leaderboard":
            # Torchworn verified daily/weekly boards (torchworn/server/leaderboard.ts)
            return self.proxy_coop_io("GET", target="/leaderboard" + ("?" + url.query if url.query else ""))
        if url.path == "/botwatch" or url.path.startswith("/botwatch/"):
            return self.proxy_botwatch("GET")
        if url.path in self.EDITOR_FILES and not self.editor_ok():
            return self.send_json(404, {"error": "Not found"})
        if url.path in ADMIN_FILES:   # the page holds no data; from elsewhere it opens on its sign-in form
            if not (self.admin_local() or self.admin_remote()):
                return self.send_json(404, {"error": "Not found"})
        if url.path in ("/api/admin/implement", "/api/admin/implement/log"):   # it runs code on this machine: see dev_tools
            if not self.dev_tools():
                return self.send_json(404, {"error": "Not found"})
            if url.path == "/api/admin/implement":
                return self.send_json(200, {"jobs": implement.jobs(IMPLEMENT_DIR, APP_DIR), "server": dev_server()})
            query = parse_qs(url.query)
            try:
                report_id, offset = (int(query.get(k, [""])[0]) for k in ("id", "from"))
                return self.send_json(200, implement.log_since(IMPLEMENT_DIR, report_id, offset))
            except (ValueError, OverflowError):
                return self.send_json(400, {"error": "Bad request."})
            except GameError as e:
                return self.send_json(400, {"error": str(e)})
        if url.path in ("/api/admin/feedback", "/api/admin/image", "/api/admin/doodle-review", "/api/admin/health"):
            if not self.admin_ok():
                if self.admin_remote():
                    return self.send_json(401, {"error": "Sign in first."})
                return self.send_json(404, {"error": "Not found"})
            if url.path == "/api/admin/health":
                return self.send_json(200, health())
            if url.path == "/api/admin/feedback":
                try:
                    return self.send_json(200, {**list_feedback(), "remote": not self.admin_local()})
                except FeedbackStorageError as error:
                    return self.send_json(503, {"error": str(error)})
            if url.path == "/api/admin/doodle-review":
                return self.send_json(200, list_doodle_review())
            return self.send_shot((parse_qs(url.query).get("name") or [""])[0])
        if url.path == "/api/pinball-clones":   # Golden Hour and Neon Arcade as editor tables, derived from the live production layouts
            from games.pinball_clone import BLURBS, clone_specs
            names = {"golden": "Golden Hour", "neon": "Neon Arcade", "star": "Star Cadet"}
            return self.send_json(200, {"tables": [{"id": k, "name": names[k], "blurb": BLURBS[k], "spec": v} for k, v in clone_specs().items()]})
        if url.path == "/api/pinball-tables":   # the curated tables, for the editor's gallery
            from games.pinball import CURATED
            return self.send_json(200, {"tables": [{"id": i, "name": e["name"], "slug": e["slug"], "blurb": e["blurb"], "author": e["author"], "spec": e["spec"]}
                                                   for i, e in CURATED.items()]})
        if url.path == "/api/dev":
            return self.send_json(200, {"editor": self.editor_ok(), "local": self.dev_local() and self.editor_ok(),
                                        "inbox": self.inbox_link(), "admin": self.admin_ok()})
        if url.path == "/api/feedback":
            if not self.local():
                return self.send_json(403, {"error": "Open the feedback inbox on the device running the server."})
            try:
                return self.send_json(200, list_feedback())
            except FeedbackStorageError as error:
                return self.send_json(503, {"error": str(error)})
        if url.path == "/api/ping":  # public: liveness for uptime checks + the server frame loop for the 🔬 probe
            return self.send_json(200, ping(), headers=(("Cache-Control", "no-store"),))
        if url.path == "/api/health":
            if not self.local():
                return self.send_json(403, {"error": "Health numbers are for the device running the server."})
            return self.send_json(200, health())
        if url.path == "/api/games":  # the catalogue for the home screen's game picker (#98)
            return self.send_cached(*_GAMES_API_PAYLOAD, "application/json")
        if url.path == "/api/games/info":  # full per-game rules/settings, fetched once instead of over SSE
            return self.send_cached(*_GAMES_INFO_PAYLOAD, "application/json", cache_control="public, max-age=3600")
        if url.path == "/api/public-rooms":
            return self.send_json(200, {"rooms": public_rooms()}, headers=(("Cache-Control", "no-store"),))
        if url.path == "/games/list.js":  # the games and their groups, loaded before app.js so the page never keeps its own copy
            return self.send_cached(*_GAMES_LIST_JS_PAYLOAD, "text/javascript")
        if url.path == "/games/css.js":  # which games have their own stylesheet (static/games/*.css): app.js needUI loads only those
            with _CACHE_LOCK:
                if time.time() - Handler.scanned > 5 or _GAMES_CSS_CACHE[1] is None:
                    Handler.files, Handler.scanned = static_files(), time.time()
                    names = sorted(p[7:-4] for p in Handler.files if p.startswith("/games/") and p.endswith(".css"))
                    _GAMES_CSS_CACHE[:] = [Handler.scanned, _make_cached_payload(
                        ("window.GAME_CSS = " + json.dumps(names) + ";\n").encode("utf-8"), "text/javascript")]
                css_payload = _GAMES_CSS_CACHE[1]
            return self.send_cached(*css_payload, "text/javascript")
        if url.path == "/shell/bundle.js":
            return self.send_cached(*shell_bundle(), "text/javascript")
        if url.path == "/api/events":
            return self.events(parse_qs(url.query))
        with _CACHE_LOCK:
            if url.path not in Handler.files and time.time() - Handler.scanned > 5:
                Handler.files, Handler.scanned = static_files(), time.time()
            file_entry = Handler.files.get(url.path)
        if not file_entry:
            return self.send_json(404, {"error": "Not found"})
        if url.path == "/sw.js":
            with _CACHE_LOCK:
                if time.time() - Handler.scanned > 5:
                    Handler.files, Handler.scanned = static_files(), time.time()
            fp = static_fingerprint()
            etag = f'"sw-{fp}"'
            if _etag_match(self.headers.get("If-None-Match"), etag):
                self.send_response(304)
                self.send_header("ETag", etag)
                self.send_header("Cache-Control", "no-cache")
                self.send_security_headers(csp=False)
                self.end_headers()
                return
            raw = static_body("sw.js", "text/javascript")[1]
            sw_raw = re.sub(rb"const CACHE = '[^']*';", f"const CACHE = 'game-night-{fp}';".encode(), raw, count=1)
            sw_gz = zlib.compress(sw_raw, 6, wbits=31) if len(sw_raw) > 512 and self.gzip_ok() else None
            sw_body = sw_gz if sw_gz is not None else sw_raw
            self.send_response(200)
            self.send_header("Content-Type", "text/javascript; charset=utf-8")
            self.send_header("Content-Length", str(len(sw_body)))
            self.send_header("Cache-Control", "no-cache")
            self.send_header("ETag", etag)
            self.send_header("Vary", "Accept-Encoding")
            if sw_gz is not None:
                self.send_header("Content-Encoding", "gzip")
            self.send_security_headers(csp=False)
            self.end_headers()
            self._write_body(sw_body)
            return
        fname, ctype = file_entry
        try:
            etag, body, gz, br = static_body(fname, ctype)
        except FileNotFoundError:  # an update took it away since the last look round
            with _CACHE_LOCK:
                Handler.files.pop(url.path, None)
            return self.send_json(404, {"error": "Not found"})
        encoding = None
        cache_control = ("public, max-age=86400"
                         if url.path.startswith(("/vendor/", "/fonts/", "/icons/")) or url.path == "/tabletop-home.webp"
                         else "no-cache")
        if _etag_match(self.headers.get("If-None-Match"), etag):
            self.send_response(304)
            self.send_header("ETag", etag)
            self.send_header("Cache-Control", cache_control)
            self.send_security_headers(csp=ctype == "text/html")
            self.end_headers()
            return
        if br is not None and self.brotli_ok():
            body, encoding = br, "br"
        elif gz is not None and self.gzip_ok():
            body, encoding = gz, "gzip"
        self.send_response(200)
        self.send_header("Content-Type", ctype if ctype.startswith(("image/", "font/")) else ctype + "; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", cache_control)
        self.send_header("ETag", etag)
        if RELEASE and url.path == "/":
            self.send_header("X-Game-Night-Release", RELEASE)
        self.send_header("Vary", "Accept-Encoding")
        if encoding:
            self.send_header("Content-Encoding", encoding)
        self.send_security_headers(csp=ctype == "text/html")
        self.end_headers()
        self._write_body(body)

    def send_shot(self, name):
        try:
            if not SHOT_NAME.fullmatch(name):
                raise FileNotFoundError(name)
            with open(os.path.join(SHOT_DIR, name), "rb") as f:
                body = f.read()
        except FileNotFoundError:
            return self.send_json(404, {"error": "Not found"})
        self.send_response(200)
        self.send_header("Content-Type", SHOT_TYPES[name.rsplit(".", 1)[1]][0])
        self.send_header("Content-Length", str(len(body)))
        self.send_security_headers(csp=False)
        self.send_header("Cache-Control", "private, no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        url = urlparse(self.path)
        if url.path == "/coop-io" or url.path.startswith("/coop-io/"):
            return self.proxy_coop_io("POST")
        if url.path == "/coop-leaderboard":
            # a ranked run's recorded calls: replayed on the co-op server, which can take a while for a long run
            return self.proxy_coop_io("POST", target="/leaderboard", max_body=8 * 1024 * 1024, timeout=120)
        if url.path.startswith("/botwatch/"):
            return self.proxy_botwatch("POST")
        routes = {"/api/create": create_room, "/api/join": join_room, "/api/join-public": lambda body: join_room(body, public_only=True), "/api/action": do_action, "/api/input": realtime_input,
                  "/api/status": status, "/api/replay": replay, "/api/peek": peek,
                  "/api/profile/get": profile_get, "/api/profile/put": profile_put,
                  "/api/feedback": submit_feedback, "/api/axe-debug": log_axe_debug}
        if self.local():
            routes["/api/feedback/status"] = set_feedback_status
        if self.dev_local():   # on this machine and not through a proxy
            routes["/api/feedback/import"] = import_feedback
        if self.admin_ok():
            routes["/api/admin/doodle-review"] = set_doodle_review
            routes["/api/admin/doodle-edit"] = save_doodle_edit
            routes["/api/admin/feedback/add"] = admin_add_feedback
            routes["/api/admin/feedback/update"] = admin_update_feedback
        if self.dev_tools():   # not admin_ok: a sign-in alone (as in production) must never start Claude here
            routes["/api/admin/feedback/implement"] = implement_feedback
            routes["/api/admin/feedback/implement/stop"] = stop_implement
            routes["/api/admin/feedback/implement/review"] = review_implement
            routes["/api/admin/feedback/implement/ship"] = ship_implement
            routes["/api/admin/restart"] = restart_server
        if self.diagnostic_device():
            routes["/api/torchworn-diagnostics"] = log_torchworn_diagnostic
        if self.dev_local() and self.editor_ok():
            routes["/api/pinball-tables/save"] = save_listed_table
            routes["/api/pinball-tables/delete"] = delete_listed_table
            routes["/api/pinball-check"] = check_table
        sign_in = {}
        if self.admin_remote():
            sign_in = {"/api/admin/login": self.admin_sign_in, "/api/admin/logout": self.admin_sign_out}
        path = urlparse(self.path).path
        route = routes.get(path) or sign_in.get(path)
        try:
            length = int(self.headers.get("Content-Length") or 0)
            if length < 0 or self.headers.get("Transfer-Encoding"):
                raise ValueError
        except ValueError:
            self.close_connection = True
            return self.send_json(400, {"error": "Invalid request body length."})
        if not route or length > (PROFILE_WITH_BENCHMARKS_MAX if path == "/api/profile/put" else 200_000 if path in ("/api/pinball-tables/save", "/api/pinball-check")
                                  else 120_000 if path == "/api/admin/doodle-edit"
                                  else 12_000_000 if path in ("/api/admin/feedback/add", "/api/admin/feedback/update", "/api/feedback/import")
                                  else 10_000):
            self.close_connection = True   # the unread body would otherwise be parsed as the next request
            return self.send_json(404 if not route else 413, {"error": "Not found" if not route else "Too large"})
        if path in REQUEST_LIMITS:
            retry_after = allow_request(path, self.rate_limit_client())
            if retry_after:
                self.close_connection = True
                return self.send_json(429, {"error": "Too many requests. Try again shortly."},
                                      retry_after=retry_after)
        body = None
        try:
            body = json.loads(self.rfile.read(length) or b"{}")
            if not isinstance(body, dict):
                raise GameError("Bad request.")
            if path == "/api/profile/put" and length > PROFILE_POST_MAX:
                profile = body.get("profile")
                if not isinstance(profile, dict) or not isinstance(profile.get("benchmarks"), dict) or not profile_fits(profile):
                    return self.send_json(413, {"error": "Too large"})
            if path == "/api/action" and body.get("type") == "pinball_table" and not self.editor_ok():
                raise GameError("The table editor is switched off on this server.")
            if path in sign_in:
                return route(body)
            if path in ("/api/create", "/api/join", "/api/join-public", "/api/action"):
                body["_admin"] = self.admin_ok()  # never the client's word: an admin sees every game unlocked
            self.send_json(200, route(body))
        except CapacityError as e:
            self.send_json(503, {"error": str(e)}, retry_after=30)
        except FeedbackStorageError as e:
            message = "Feedback is temporarily unavailable. Please try again later." if path == "/api/feedback" else str(e)
            self.send_json(503, {"error": message})
        except GameError as e:
            self.send_json(400, {"error": str(e)})
        except json.JSONDecodeError:
            self.send_json(400, {"error": "Bad JSON."})
        except (ConnectionError, TimeoutError):
            raise
        except Exception:
            # A bug in a game: say so (the page shows the message) rather than dropping the connection.
            report_bug(f"POST {urlparse(self.path).path} code={body.get('code') if isinstance(body, dict) else None}")
            self.send_json(500, {"error": "Something went wrong — try again.", "bug": True})

    def events(self, q):
        client = self.rate_limit_client()
        retry_after = allow_request("/api/events", client)
        if retry_after:
            with STATS_LOCK:
                STATS["sse_rate_rejected"] += 1
            return self.send_json(429, {"error": "Too many stream attempts."}, retry_after=retry_after)
        first = lambda k: (q.get(k) or [""])[0]
        try:
            room = get_room(first("code"))
            with room.cond:
                p = auth(room, first("pid"), first("token"))
        except GameError as e:
            with STATS_LOCK:
                STATS["sse_auth_rejected"] += 1
            return self.send_json(403, {"error": str(e)})
        with LIMIT_LOCK:
            count = STREAMS_PER_CLIENT.get(client, 0)
            if count < MAX_STREAMS_PER_CLIENT and STREAM_SLOTS.acquire(blocking=False):
                STREAMS_PER_CLIENT[client] = count + 1
            else:
                count = None
        if count is None:
            with STATS_LOCK:
                STATS["sse_capacity_rejected"] += 1
            return self.send_json(503, {"error": "Too many live streams. Try again shortly."}, retry_after=5)
        try:
            return self.stream_events(room, p)
        finally:
            with LIMIT_LOCK:
                STREAMS_PER_CLIENT[client] -= 1
                if not STREAMS_PER_CLIENT[client]:
                    del STREAMS_PER_CLIENT[client]
                STREAM_SLOTS.release()

    def stream_events(self, room, p):
        # The stream has no length: it ends when the connection closes.
        self.close_connection = True
        try:
            self.connection.settimeout(15)
        except OSError:
            pass
        # One gzip stream for the whole connection, flushed after every event: each view is mostly the same
        # as the one before, so after the first one an update costs a few dozen bytes instead of kilobytes.
        gz = zlib.compressobj(6, zlib.DEFLATED, 31) if self.gzip_ok() else None
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream")
        self.send_header("Cache-Control", "no-cache")
        self.send_header("Connection", "close")
        self.send_header("X-Accel-Buffering", "no")   # a reverse proxy must pass events through as they come
        self.send_security_headers(csp=False, referrer="no-referrer")
        if gz:
            self.send_header("Content-Encoding", "gzip")
        self.end_headers()
        with room.cond:
            room.connected(p)
        with STATS_LOCK:
            STATS["streams"] += 1
            STATS["sse_connects"] += 1
        last, last_fast = -1, room.fast_ver
        try:
            while not SHUTDOWN.is_set():
                with room.cond:
                    if room.version == last and room.fast_ver == last_fast:
                        room.cond.wait(10)
                    if SHUTDOWN.is_set():
                        break
                    with ROOMS_LOCK:
                        active = room.code in ROOMS
                    if not active or p.id not in room.players:
                        gone = b'event: gone\ndata: {"reason":"closed"}\n\n'
                        if gz:
                            gone = gz.compress(gone) + gz.flush(zlib.Z_SYNC_FLUSH)
                        self.wfile.write(gone)
                        self.wfile.flush()
                        break
                    payload = None
                    if room.version != last:
                        try:
                            v = room.view(p)
                        except Exception:
                            # A game's view is broken (e.g. a room saved by older code): keep the stream open and
                            # wait for the next version instead of dying and being reopened into the same crash.
                            report_bug(f"view room={room.code} game={room.settings.get('game')}")
                            last = room.version
                            continue
                        payload = json.dumps(v, separators=(",", ":"))
                    fast = room.fast if room.fast_ver != last_fast and room.phase == "playing" else None
                    last, last_fast = room.version, room.fast_ver
                out = b""
                if payload:
                    out += f"data: {payload}\n\n".encode()
                if fast:
                    out += f"event: fast\ndata: {fast}\n\n".encode()
                # Named heartbeat so the page can tell a live connection from a dead one.
                out = out or b"event: ping\ndata: {}\n\n"
                if gz:
                    out = gz.compress(out) + gz.flush(zlib.Z_SYNC_FLUSH)
                self.wfile.write(out)
                self.wfile.flush()
        except OSError:
            pass
        finally:
            with STATS_LOCK:
                STATS["streams"] -= 1
                STATS["sse_disconnects"] += 1
            with room.cond:
                room.disconnected(p)


def lan_ip():
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("10.255.255.255", 1))
            return s.getsockname()[0]
    except OSError:
        return "localhost"


_LAN = [0.0, ""]


def lan_url():
    """The address friends on the same Wi-Fi use, rechecked every minute (the phone may change networks)."""
    if time.time() - _LAN[0] > 60:
        _LAN[:] = [time.time(), f"{SCHEME}://{lan_ip()}:{PORT}"]
    return _LAN[1]


_BUGS = {}   # where a bug was raised -> last time its traceback was printed


def report_bug(where):
    """Print the current exception's traceback, at most once a minute per spot (a broken view is hit by every
    update to every player, and the log must stay readable)."""
    with STATS_LOCK:
        STATS["game_errors"] += 1
    tb = traceback.extract_tb(sys.exc_info()[2])
    key = (where.split(" ")[0], tb[-1].filename, tb[-1].lineno) if tb else where
    now = time.time()
    if now - _BUGS.get(key, 0) > 60:
        _BUGS[key] = now
        print(f"⚠️  {time.strftime('%H:%M:%S')} bug in {where}:", flush=True)
        traceback.print_exc()


# A visitor closing the tab or losing signal mid-request: routine, not worth a traceback in the log.
CLIENT_GONE = (ConnectionError, TimeoutError, ssl.SSLError)


class GameServer(ThreadingHTTPServer):
    """Serves HTTPS and plain HTTP on one port: each connection's first byte says which (0x16 starts a TLS handshake)."""
    daemon_threads = True
    ssl_context = None

    def __init__(self, *args, **kwargs):
        self.connection_slots = threading.BoundedSemaphore(MAX_CONNECTIONS)
        super().__init__(*args, **kwargs)

    def process_request(self, request, client_address):
        if not self.connection_slots.acquire(blocking=False):
            self.shutdown_request(request)
            return
        try:
            super().process_request(request, client_address)
        except BaseException:
            self.connection_slots.release()
            raise

    def process_request_thread(self, request, client_address):
        try:
            super().process_request_thread(request, client_address)
        finally:
            self.connection_slots.release()

    def handle_error(self, request, client_address):
        if isinstance(sys.exc_info()[1], CLIENT_GONE):
            return
        super().handle_error(request, client_address)

    def finish_request(self, request, client_address):
        if not self.ssl_context:
            return super().finish_request(request, client_address)
        try:
            request.settimeout(10)   # a silent client mustn't hold its thread forever
            if request.recv(1, socket.MSG_PEEK) == b"\x16":
                request = self.ssl_context.wrap_socket(request, server_side=True)
            request.settimeout(None)
        except (OSError, ssl.SSLError) as e:
            if LOG_REQUESTS:
                print(f"{client_address[0]} TLS handshake failed: {e!r}")
            return   # handshake failed, e.g. the visitor declined the certificate warning
        try:
            super().finish_request(request, client_address)
        finally:
            if isinstance(request, ssl.SSLSocket):
                request.close()


def make_ssl_context():
    """A TLS context from CERT_FILE/KEY_FILE, making a self-signed pair with openssl the first time. None → plain HTTP."""
    if not USE_SSL:
        return None
    if not (os.path.exists(CERT_FILE) and os.path.exists(KEY_FILE)):
        os.makedirs(os.path.dirname(KEY_FILE), exist_ok=True)
        names = ",".join(["DNS:localhost", "IP:127.0.0.1"] + ([f"IP:{lan_ip()}"] if lan_ip() != "localhost" else []))
        try:
            subprocess.run(["openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-sha256", "-days", "3650",
                            "-subj", "/CN=Game Night", "-addext", f"subjectAltName={names}",
                            "-keyout", KEY_FILE, "-out", CERT_FILE], check=True, capture_output=True)
            os.chmod(KEY_FILE, 0o600)
            print(f"Made a self-signed certificate: {CERT_FILE}")
        except (OSError, subprocess.CalledProcessError) as e:
            print(f"⚠️  No certificate and couldn't make one ({e}); serving plain HTTP. "
                  "Install openssl (Termux: pkg install openssl-tool) or set CERT_FILE and KEY_FILE.")
            return None
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    ctx.load_cert_chain(CERT_FILE, KEY_FILE)
    return ctx


SSL_CONTEXT = make_ssl_context() if __name__ == "__main__" else None
SCHEME = "https" if SSL_CONTEXT else "http"


if __name__ == "__main__":
    WORLD_SAVE = True
    warm_up()
    threading.Thread(target=settle_gc, daemon=True).start()
    load_rooms()
    if ROOMS:
        print(f"Restored {len(ROOMS)} room(s) from the last run.")
    threading.Thread(target=ticker, daemon=True).start()
    threading.Thread(target=frame_ticker, daemon=True).start()
    server = GameServer(("0.0.0.0", PORT), Handler)
    server.ssl_context = SSL_CONTEXT

    def _request_shutdown(signum, _frame):
        if not SHUTDOWN.is_set():
            SHUTDOWN.set()
            threading.Thread(target=server.shutdown, daemon=True).start()

    for _sig in (signal.SIGINT, signal.SIGTERM):
        signal.signal(_sig, _request_shutdown)

    print(f"Game night running → {SCHEME}://localhost:{PORT}  (friends: {SCHEME}://{lan_ip()}:{PORT})")
    try:
        server.serve_forever()
    finally:
        SHUTDOWN.set()
        try:
            save_rooms()
            flush_world()
        except Exception:
            traceback.print_exc()
        server.server_close()
