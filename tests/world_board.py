#!/usr/bin/env python3
"""🌍 World leaderboard (#548): each finished game's human scores go on a server-wide board per record key,
best per name, top 10, bots left out; the room view carries the board for the game being played.

    python3 tests/world_board.py
"""
import json
import os
import sys
import tempfile

tmp = tempfile.mkdtemp()
os.environ["WORLD_FILE"] = os.path.join(tmp, "world.json")
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


rec = {"key": "k1", "kind": "strokes", "label": "Classic · 1 human", "game": "putt"}
server.world_add(rec, [{"name": "Ann", "recordScore": 40, "bot": None}, {"name": "🤖 Bo", "recordScore": 20, "bot": "easy"}])
server.world_add(rec, [{"name": "ann", "recordScore": 44, "bot": None}, {"name": "Cy", "recordScore": 38, "bot": None}])
rows = server.world_top("k1")["rows"]
check("bots stay off the board", all(not r["name"].startswith("🤖") for r in rows), rows)
check("a worse round keeps the name's best", [r["value"] for r in rows if r["name"].lower() == "ann"] == [40], rows)
check("fewest strokes first", [r["name"] for r in rows] == ["Cy", "Ann"], rows)
server.world_add(rec, [{"name": "Ann", "recordScore": 35, "bot": None}])
check("a better round replaces it", server.world_top("k1")["rows"][0] == {**server.world_top("k1")["rows"][0], "name": "Ann", "value": 35})
for i in range(15):
    server.world_add(rec, [{"name": f"P{i}", "recordScore": 50 + i, "bot": None}])
check("top 10 only", len(server.world_top("k1")["rows"]) == server.WORLD_TOP)
pts = {"key": "k2", "kind": "points", "label": "", "game": "trivia"}
server.world_add(pts, [{"name": "A", "recordScore": 5}, {"name": "B", "recordScore": 9}])
check("most points first", [r["name"] for r in server.world_top("k2")["rows"]] == ["B", "A"])
check("win records have no board", not server.world_add({"key": "k3", "kind": "wins"}, [{"name": "A", "recordScore": 1}]))
check("saved to the file", json.load(open(os.environ["WORLD_FILE"]))["k1"]["rows"][0]["value"] == 35)

# a real finished game (Minesweeper keeps a time record) lands on its board and in the room view
r = server.Room("TEST")
p = r.add_player("Dee")
if hasattr(r, "set_category_progress"):   # games can be locked behind category levels: open them all
    r.set_category_progress(p, {cat: 50 for cat, _ in server.CATEGORIES})
r.switch_game("minesweeper")
r.start()
g = r.game
g.t0 -= 30
for i in range(g.n * g.n):
    if not g.mine[i] and not g.st[p.id]["o"][i]:
        g.act(p, {"type": "open", "cell": i})
while r.phase == "playing":
    g.on_timeout()
key = r.history[-1]["record"]["key"]
board = server.world_top(key)
check("a finished game reaches the world board", board and board["rows"][0]["name"] == "Dee", board)
check("the room view carries it", r.view(p).get("worldBoard") == board)

print("all ok" if not fails else "FAILED")
sys.exit(1 if fails else 0)
