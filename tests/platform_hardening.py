"""Platform hardening checks: SW versioning, security headers, token log redaction,
backup persistence recovery, rate-limit sweep, SSE gone event, and module re-exports.

    python3 tests/platform_hardening.py
"""
import contextlib
import http.client
import io
import json
import os
import pickle
import re
import stat
import sys
import tempfile
import threading
import time
from unittest import mock

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
TMP = tempfile.mkdtemp(prefix="gn-hardening-")
os.environ["ROOMS_FILE"] = os.path.join(TMP, "rooms.pickle")
os.environ["WORLD_FILE"] = os.path.join(TMP, "world.json")
os.environ["FEEDBACK_FILE"] = os.path.join(TMP, "feedback.jsonl")

import server  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


# 1. Re-exports from modularized server_profiles & server_feedback
for sym in ("merge_profile", "profile_get", "profile_put", "submit_feedback", "list_feedback", "FeedbackStorageError"):
    check(f"re-export: server.{sym}", hasattr(server, sym))

# 2. save_rooms 0o600 + .bak creation and load_rooms .bak recovery
server.ROOMS.clear()
r = server.Room("BAKT")
r.add_player("Ann")
with server.ROOMS_LOCK:
    server.ROOMS["BAKT"] = r
server.save_rooms()
mode = stat.S_IMODE(os.stat(server.SAVE_FILE).st_mode)
check("save_rooms: 0o600 permissions", mode == 0o600, oct(mode))

# Second save creates .bak
r.version += 1
server.save_rooms()
check("save_rooms: creates .bak", os.path.exists(server.SAVE_FILE + ".bak"))
with open(server.SAVE_FILE, "rb") as f:
    primary_before = f.read()
with open(server.SAVE_FILE + ".bak", "rb") as f:
    backup_before = f.read()
r.version += 1
with mock.patch.object(server.os, "replace", side_effect=OSError("interrupted write")):
    try:
        server.save_rooms()
    except OSError:
        pass
    else:
        check("interrupted save reports failure", False)
with open(server.SAVE_FILE, "rb") as f:
    check("interrupted save keeps primary", f.read() == primary_before)
with open(server.SAVE_FILE + ".bak", "rb") as f:
    check("interrupted save preserves backup", f.read() == backup_before)
before = server.health()["persistence"]["save_failures"]
r.version += 1
with mock.patch.object(server.pickle, "dumps", side_effect=ValueError("cannot serialize")), contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
    check_failed_save = not server.save_rooms()
check("a room serialization failure is retried and counted", check_failed_save and server.health()["persistence"]["save_failures"] == before + 1)
with open(server.SAVE_FILE + ".bak", "rb") as f:
    last_complete_backup = f.read()
with mock.patch.object(server.pickle, "dumps", side_effect=ValueError("cannot serialize")), contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
    server.save_rooms()
with open(server.SAVE_FILE + ".bak", "rb") as f:
    check("repeated partial saves do not replace the good backup", f.read() == last_complete_backup)
check("complete save recovers after serialization failure", server.save_rooms())
with open(server.SAVE_FILE, "rb") as f:
    complete_primary = f.read()
r.version += 1
with mock.patch.object(server.pickle, "dumps", side_effect=ValueError("cannot serialize")), mock.patch.object(server.shutil, "copy2", side_effect=OSError("backup failed")), contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
    incomplete_and_no_backup = not server.save_rooms()
with open(server.SAVE_FILE, "rb") as f:
    check("failed backup and partial snapshot preserve primary", incomplete_and_no_backup and f.read() == complete_primary)
check("complete save recovers after combined failure", server.save_rooms())
with open(server.SAVE_FILE + ".bak", "rb") as f:
    backup_before = f.read()
before = server.health()["persistence"]["backup_failures"]
with mock.patch.object(server.shutil, "copy2", side_effect=OSError("backup failed")), contextlib.redirect_stdout(io.StringIO()):
    failed_backup = not server.save_rooms()
with open(server.SAVE_FILE + ".bak", "rb") as f:
    check("backup copy failure is counted and preserves backup", failed_backup and f.read() == backup_before and server.health()["persistence"]["backup_failures"] == before + 1)

# Corrupt primary SAVE_FILE and verify load_rooms recovers from .bak
with open(server.SAVE_FILE, "wb") as f:
    f.write(b"corrupted-pickle-bytes")
server.ROOMS.clear()
with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
    server.load_rooms()
check("load_rooms: recovers from .bak", "BAKT" in server.ROOMS and "Ann" in [p.name for p in server.ROOMS["BAKT"].players.values()])
with open(server.SAVE_FILE + ".bak", "rb") as f:
    good_backup = f.read()
server.save_rooms()
with open(server.SAVE_FILE + ".bak", "rb") as f:
    check("save after recovery preserves good backup", f.read() == good_backup)
check("health reports backup recovery", server.health()["persistence"]["restore_backup"] >= 1)
os.unlink(server.SAVE_FILE)
server.ROOMS.clear()
with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
    server.load_rooms()
check("missing primary recovers from backup", "BAKT" in server.ROOMS)
server.save_rooms()
old = server.Room("OLD1")
old_player = old.add_player("Restored")
old_player.points = 42
old.history = [{"game": "old"}]
old.phase, old.game = "playing", object()
before = server.health()["persistence"]["restore_incompatible"]
with mock.patch.object(old, "view", side_effect=AttributeError("old game state")), contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
    server.check_restored(old)
check("incompatible restored game returns to lobby and preserves scores and history",
      old.phase == "lobby" and old.game is None and old_player.points == 42 and old.history == [{"game": "old"}]
      and server.health()["persistence"]["restore_incompatible"] == before + 1)

# 3. world_top & world_add .bak recovery
server.WORLD_SAVE = True
rec = {"key": "test:board", "label": "Test", "kind": "points", "game": "trivia"}
server.world_add(rec, [{"name": "Ann", "bot": False, "recordScore": 42}])
server.world_add(rec, [{"name": "Bob", "bot": False, "recordScore": 55}])
check("world_top: returns top rows", server.world_top("test:board")["rows"][0]["name"] == "Bob")
with open(server.WORLD_FILE, "w") as f:
    f.write("{corrupt json")
server._world = None
check("world_top: recovers from .bak", server.world_top("test:board")["rows"][0]["name"] == "Ann")

# 4. allow_request sweeps expired entries at 4096 cap instead of false 429
with server.LIMIT_LOCK:
    server.REQUEST_HITS.clear()
    for i in range(4096):
        server.REQUEST_HITS[("/api/create", f"10.0.{i // 256}.{i % 256}")] = server.deque([-1000.0])
    server.NEXT_LIMIT_CLEANUP = time.monotonic() + 3600
check("allow_request: sweeps expired entries at cap", server.allow_request("/api/create", "192.0.2.1") == 0)
with server.LIMIT_LOCK:
    server.REQUEST_HITS.clear()

# 5. Live HTTP server checks (security headers, /sw.js, /api/health, log redaction, SSE gone)
httpd = server.GameServer(("127.0.0.1", 0), server.Handler)
port = httpd.server_address[1]
t = threading.Thread(target=httpd.serve_forever, daemon=True)
t.start()
try:
    conn = http.client.HTTPConnection("127.0.0.1", port, timeout=5)
    conn.request("GET", "/")
    res = conn.getresponse()
    res.read()
    check("HTTP /: 200", res.status == 200)
    check("HTTP /: X-Content-Type-Options", res.getheader("X-Content-Type-Options") == "nosniff")
    check("HTTP /: X-Frame-Options", res.getheader("X-Frame-Options") == "SAMEORIGIN")
    check("HTTP /: Referrer-Policy", res.getheader("Referrer-Policy") == "same-origin")
    check("HTTP /: Content-Security-Policy", "default-src 'self'" in (res.getheader("Content-Security-Policy") or ""))

    conn.request("GET", "/sw.js")
    sw_res = conn.getresponse()
    sw_body = sw_res.read().decode()
    check("HTTP /sw.js: 200", sw_res.status == 200)
    check("HTTP /sw.js: dynamic CACHE hash", bool(re.search(r"const CACHE = 'game-night-[0-9a-f]{12}';", sw_body)))
    check("HTTP /sw.js: no-cache", sw_res.getheader("Cache-Control") == "no-cache")

    for path in ("/api/games", "/games/list.js", "/games/css.js", "/shell/bundle.js"):
        conn.request("GET", path, headers={"Accept-Encoding": "gzip"})
        c_res = conn.getresponse()
        c_res.read()
        etag = c_res.getheader("ETag")
        check(f"HTTP {path}: 200 + gzip + ETag", c_res.status == 200 and c_res.getheader("Content-Encoding") == "gzip" and bool(etag))
        conn.request("GET", path, headers={"If-None-Match": etag})
        n_res = conn.getresponse()
        n_res.read()
        check(f"HTTP {path}: 304 on ETag", n_res.status == 304)

    # Shared view cache preserves per-player fields
    vr = server.Room("VIEW")
    with vr.cond:
        p1 = vr.add_player("Alice")
        p2 = vr.add_player("Bob")
        vr.bump()
        v1, v2 = vr.view(p1), vr.view(p2)
    check("Room.view: caches shared view + keeps per-player me", v1["me"]["id"] == p1.id and v2["me"]["id"] == p2.id and v1["players"] is v2["players"])

    conn.request("GET", "/api/health")
    h_res = conn.getresponse()
    h_data = json.loads(h_res.read().decode())
    check("HTTP /api/health: 200 + no-store", h_res.status == 200 and h_res.getheader("Cache-Control") == "no-store")
    check("HTTP /api/health: has http & sse keys", "http" in h_data and "sse" in h_data)

    conn.request("GET", "/api/ping")
    p_res = conn.getresponse()
    p_data = json.loads(p_res.read().decode())
    check("HTTP /api/ping: 200 + no-store", p_res.status == 200 and p_res.getheader("Cache-Control") == "no-store")
    check("HTTP /api/ping: ok + frame loop, no room data",
          p_data.get("ok") is True and "frameMs" in p_data and "late" in p_data["frameMs"]
          and not {"rooms", "http", "sse", "rssMB", "persistence"} & set(p_data))

    conn.request("GET", "/api/admin/health")
    ah_res = conn.getresponse()
    ah_res.read()
    check("HTTP /api/admin/health: 404 when PORT != ADMIN_PORT", ah_res.status == 404)

    conn.request("GET", "/nonexistent-404-path")
    nf_res = conn.getresponse()
    nf_res.read()
    check("STATS http_4xx incremented", server.health()["http"]["4xx"] >= 1)

    # Token redaction in log_message
    old_log = server.LOG_REQUESTS
    server.LOG_REQUESTS = True
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        conn.request("GET", "/api/events?code=NOPE&pid=p1&token=supersecrettoken123")
        conn.getresponse().read()
    server.LOG_REQUESTS = old_log
    logged = buf.getvalue()
    check("LOG_REQUESTS: redacts token=", "supersecrettoken123" not in logged and "token=REDACTED" in logged, logged.strip())
    check("health counts rejected stream credentials", server.health()["sse"]["rejected"]["auth"] >= 1)

    # SSE event: gone when room closes mid-stream
    created = server.create_room({"name": "StreamTester"})
    sse = http.client.HTTPConnection("127.0.0.1", port, timeout=5)
    sse.request("GET", f"/api/events?code={created['code']}&pid={created['pid']}&token={created['token']}")
    s_res = sse.getresponse()
    first_chunk = s_res.fp.readline()
    while first_chunk and not first_chunk.startswith(b"data:"):
        first_chunk = s_res.fp.readline()
    with server.ROOMS_LOCK:
        room = server.ROOMS.pop(created["code"], None)
    if room:
        with room.cond:
            room.bump()
    rest = s_res.read().decode("utf-8", "replace")
    sse.close()
    check("SSE: emits event: gone on room close", "event: gone" in rest, rest[:120])
    conn.close()
finally:
    httpd.shutdown()
    httpd.server_close()

if fails:
    print(f"\n{len(fails)} check(s) failed: {', '.join(fails)}")
    sys.exit(1)
print("\nAll platform hardening checks passed.")
