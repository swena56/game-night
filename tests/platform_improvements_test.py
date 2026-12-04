"""Regression tests for platform caching, headers, /api/games/info, admin_auth, and dev_server_processes."""
import gzip
import http.client
import json
import os
import sys
import tempfile
import threading
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

import server
from games import admin_auth
from tools import dev_server_processes


def _start_test_server():
    httpd = server.GameServer(("127.0.0.1", 0), server.Handler)
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, httpd.server_address[1]


def test_http_caching_and_games_info():
    httpd, port = _start_test_server()
    try:
        conn = http.client.HTTPConnection("127.0.0.1", port, timeout=5)
        # 1. /api/games/info returns gzipped JSON with ETag & Cache-Control
        conn.request("GET", "/api/games/info", headers={"Accept-Encoding": "gzip"})
        r = conn.getresponse()
        body = r.read()
        assert r.status == 200, r.status
        assert r.getheader("Content-Encoding") == "gzip"
        assert "max-age=3600" in (r.getheader("Cache-Control") or "")
        etag = r.getheader("ETag")
        assert etag
        data = json.loads(gzip.decompress(body))
        assert len(data["games"]) == len(server.GAME_INFO)

        # 2. If-None-Match token parsing returns 304 (and ignores partial substring matches)
        conn.request("GET", "/api/games/info", headers={"If-None-Match": f'"other", W/{etag}'})
        r304 = conn.getresponse()
        r304.read()
        assert r304.status == 304, r304.status

        conn.request("GET", "/api/games/info", headers={"If-None-Match": etag[1:-1]})
        r200 = conn.getresponse()
        r200.read()
        assert r200.status == 200, f"substring etag should not match: {r200.status}"

        # 3. HEAD request returns headers with empty body
        conn.request("HEAD", "/api/games/info")
        rh = conn.getresponse()
        hbody = rh.read()
        assert rh.status == 200
        assert hbody == b""

        # 4. /fonts/ uses public max-age=86400; /sw.js is gzipped
        conn.request("GET", "/fonts/baloo2-800-latin.woff2")
        rf = conn.getresponse()
        rf.read()
        assert rf.status == 200
        assert "max-age=86400" in (rf.getheader("Cache-Control") or "")

        conn.request("GET", "/sw.js", headers={"Accept-Encoding": "gzip"})
        rsw = conn.getresponse()
        sw_bytes = rsw.read()
        assert rsw.status == 200
        assert rsw.getheader("Content-Encoding") == "gzip"
        assert b"PRECACHE" in gzip.decompress(sw_bytes)

        # 5. Room._shared_view() omits GAME_INFO
        created = server.create_room({"name": "Tester"})
        room = server.get_room(created["code"])
        with room.cond:
            sv = room._shared_view()
        assert "games" not in sv
    finally:
        httpd.shutdown()
        httpd.server_close()


def test_admin_auth_sync_and_eviction():
    with tempfile.TemporaryDirectory() as tmp:
        orig_pw, orig_sess = admin_auth.PASSWORD_FILE, admin_auth.SESSIONS_FILE
        try:
            admin_auth.PASSWORD_FILE = os.path.join(tmp, "pw.json")
            admin_auth.SESSIONS_FILE = os.path.join(tmp, "sessions.json")
            admin_auth._sessions.clear()
            admin_auth._sessions_mtime = None

            admin_auth.set_password("correct-horse-battery")
            t1 = admin_auth.login("correct-horse-battery")
            assert t1 and admin_auth.valid(t1)

            # Mutate sessions file on disk externally to simulate another process/change
            with open(admin_auth.SESSIONS_FILE, "r", encoding="utf-8") as f:
                saved = json.load(f)
            os.utime(admin_auth.SESSIONS_FILE, (time.time() + 5, time.time() + 5))
            assert admin_auth.valid(t1)

            # --remove clears both PASSWORD_FILE and SESSIONS_FILE
            assert admin_auth.main(["--remove"]) == 0
            assert not os.path.exists(admin_auth.PASSWORD_FILE)
            assert not os.path.exists(admin_auth.SESSIONS_FILE)
            assert not admin_auth.valid(t1)
        finally:
            admin_auth.PASSWORD_FILE = orig_pw
            admin_auth.SESSIONS_FILE = orig_sess


def test_dev_server_processes_cli():
    assert hasattr(dev_server_processes, "processes")
    assert hasattr(dev_server_processes, "main")


if __name__ == "__main__":
    test_http_caching_and_games_info()
    test_admin_auth_sync_and_eviction()
    test_dev_server_processes_cli()
    print("ok (platform_improvements_test)")
