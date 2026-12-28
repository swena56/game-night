"""Static files go out packed: Brotli when a fresh packed copy lies beside the file, gzip otherwise, as they are for a
client that asks for neither. Run: python3 tests/static_packed.py"""
import gzip
import os
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.request

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
os.environ.setdefault("ROOMS_FILE", os.path.join(tempfile.mkdtemp(), "rooms.pickle"))
import server  # noqa: E402

BIG = b"const torch = 'lit';\n" * 60000  # over a megabyte: larger than the cache once took
PACKED = b"stands for the Brotli copy"


def main():
    with tempfile.TemporaryDirectory() as box:
        path = os.path.join(box, "big.js")
        with open(path, "wb") as f:
            f.write(BIG)
        server.STATIC_DIR = box
        etag, raw, gz, br = server.static_body("big.js", "text/javascript")
        assert raw == BIG and gzip.decompress(gz) == BIG and br is None
        assert server.static_body("big.js", "text/javascript")[2] is gz, "a large script is packed once, not on every visit"
        # a packed copy older than its source would serve the last version: it is left alone
        with open(path + ".br", "wb") as f:
            f.write(PACKED)
        os.utime(path + ".br", (1, 1))
        server._STATIC_CACHE.clear()
        assert server.static_body("big.js", "text/javascript")[3] is None
        os.utime(path + ".br")
        server._STATIC_CACHE.clear()
        assert server.static_body("big.js", "text/javascript")[3] == PACKED
    print("packed copies: ok")


main()


def over_http():
    """The same through a real request, on the server's own files."""
    server.STATIC_DIR = os.path.join(os.path.dirname(os.path.abspath(server.__file__)), "static")
    server._STATIC_CACHE.clear()
    httpd = server.GameServer(("127.0.0.1", 0), server.Handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{httpd.server_address[1]}"

    def get(path, **headers):
        try:
            return urllib.request.urlopen(urllib.request.Request(base + path, headers=headers), timeout=10)
        except urllib.error.HTTPError as e:
            return e

    try:
        with open(os.path.join(server.STATIC_DIR, "games", "shattered-three.js"), "rb") as f:
            want = f.read()
        plain = get("/games/shattered-three.js")
        assert plain.status == 200 and plain.headers.get("Content-Encoding") is None and plain.read() == want
        packed = get("/games/shattered-three.js", **{"Accept-Encoding": "gzip, deflate"})
        assert packed.headers["Content-Encoding"] == "gzip" and gzip.decompress(packed.read()) == want
        assert packed.headers["Vary"] == "Accept-Encoding"
        again = get("/games/shattered-three.js", **{"If-None-Match": packed.headers["ETag"]})
        assert again.status == 304 and again.read() == b""
        worker = get("/sw.js")
        assert worker.status == 200 and b"const CACHE = 'game-night-" in worker.read()
        assert get("/").status == 200
        # a file that an update took away since the server last looked round: a plain 404, not a dropped connection
        server.Handler.files["/games/gone.js"] = ("games/gone.js", "text/javascript")
        server.Handler.scanned = time.time()
        assert get("/games/gone.js").status == 404
        assert "/games/gone.js" not in server.Handler.files
    finally:
        httpd.shutdown()
    print("over http: ok")


over_http()
