"""Sea Battle volleys: every shot, scan and flight is one numbered event for the browsers to play, and neither the
events nor the rest of a player's view gives away what the rival hasn't found.

    python3 tests/seabattle_volleys.py
"""
import json
import os
import random
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games.seabattle import LAUNCH, PLAY  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail and not ok else ''}")
    if not ok:
        fails.append(name)


def room(**settings):
    r = server.Room("TEST")
    ann, bo = (r.add_player(n) for n in ("Ann", "Bo"))
    r.switch_game("seabattle")
    r.settings.update({"timer": 0, **settings})
    r.start()
    return r, r.game, ann, bo


r, g, ann, bo = room(shots="classic")
for p in (ann, bo):
    g.set_fleet(p, [[2 * i, 0, size, True] for i, (_, size) in enumerate(g.fleet_spec())])
g.stage = "firing"
g.begin(ann)
g.act(ann, {"type": "broadside", "r": 0, "c": 0})
g.act(bo, {"type": "fire", "r": 9, "c": 9})
g.act(ann, {"type": "sonar", "r": 4, "c": 4})
g.act(bo, {"type": "scout", "dir": "h", "r": 0, "c": 0})
vs = g.view(ann)["sea"]["volleys"]
check("numbered in order", [v["n"] for v in vs] == [1, 2, 3, 4], vs)
check("each says who and what", [(v["by"], v["kind"]) for v in vs]
      == [(ann.id, "broadside"), (bo.id, "shot"), (ann.id, "sonar"), (bo.id, "scout")])
check("a broadside is one volley of four results", vs[0]["cells"] == [[0, 0, "hit"], [0, 1, "hit"], [1, 0, "miss"], [1, 1, "miss"]])
check("a scan gives its area", (vs[2]["r"], vs[2]["c"]) == (4, 4) and vs[3]["i"] == 0)
check("…but not its count", all("count" not in v and not v["cells"] for v in vs[2:]))
check("both players get the same volleys", vs == g.view(bo)["sea"]["volleys"])
check("Bo can't see Ann's scan results, nor she his flight", g.view(bo)["sea"]["scans"] == [] and g.view(ann)["sea"]["scouts"] == [])
g.act(ann, {"type": "torpedo", "r": 8, "c": 1, "dir": "h"})
last = g.view(bo)["sea"]["volleys"][-1]
check("a sinking names the ship", last["sunk"] == ["Destroyer"] and [c[2] for c in last["cells"]] == ["hit", "sunk", "miss"], last)
check("callouts wait for the landing", any(at > time.time() for at, _ in r.later))
check("each says how long it plays", all(v["secs"] == PLAY[v["kind"]] + LAUNCH * v["launch"] for v in g.volleys))
check("the first missile of a turn shows its launch, a scan has none", [v["launch"] for v in g.volleys] == [True, True, False, False, False], g.volleys)
g.stage = "firing"
g.volleys = []
for c in (5, 6):
    g.volley(ann, "shot")
g.volley(bo, "shot")
check("only the first of a run", [v["launch"] for v in g.volleys] == [True, False, True])
check("volleys queue up rather than overlap", g.lands > time.time() + 3)

# whole games: a player's view never shows an unsunk enemy ship, or a private count, until the game is over
random.seed(11)
leaks = 0
for n in range(6):
    r, g, ann, bo = room(shots=("classic", "chain", "salvo")[n % 3], size=(10, 12)[n % 2])
    ann.bot = bo.bot = "normal"
    seen = 0
    for _ in range(900):
        if r.phase != "playing":
            break
        if g.bot_ready():
            g.bot_tick()
        if r.phase != "playing":
            break
        for p in (ann, bo):
            sea = r.view(p)["sea"]
            json.dumps(sea)
            leaks += any(s["cells"] and not s["sunk"] for s in sea["enemy"])
            leaks += sea["scans"] != p.g.scans or sea["scouts"] != p.g.scouts
            leaks += sea["postScans"] is not None or sea["postScouts"] is not None or sea["best"] is not None
        nums = [v["n"] for v in g.volleys]
        leaks += nums != list(range(g.volley_no - len(nums) + 1, g.volley_no + 1))
        seen = max(seen, len(nums))
    check(f"game {n + 1} ends with at most 8 volleys sent", r.phase == "over" and seen <= 8)
    private = [e for e in r.log + [e for _, e in r.later] if e["kind"] == "private"]
    leaks += any(e["to"] is None for e in private)
check("no leaks and no gaps in the numbers", leaks == 0, leaks)
v = r.view(ann)["sea"]
check("after the game both sides' scans, flights and best runs are shown", len(v["postScans"]) == len(v["postScouts"]) == len(v["best"]) == 2)

print("\nall passed" if not fails else f"\n{len(fails)} FAILED: {', '.join(fails)}")
sys.exit(1 if fails else 0)
