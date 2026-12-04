"""Marble Rush #2165 (20 ideas to make it more fun): set pieces, mirror, daily, falls limit, clean/greed bonuses, relay.

    python3 tests/marble_more_fun.py
"""
import os
import random
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import marble as M  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


feat = {k: 0 for k in ("seesaws", "spinners", "sticky", "magnets", "bumpers", "gates", "bridges")}
for seed in range(20):
    rng = random.Random(seed)
    c = M.gen_course(rng, "medium", "some")
    M.add_features(c, rng, "some")
    for k in feat:
        feat[k] += bool(c[k])
    taken = [(int(o["x"]), int(o["z"])) for k in ("seesaws", "spinners", "sticky", "magnets", "bridges") for o in c[k]]
    if len(taken) != len(set(taken)):
        check(f"set pieces don't share a cell (seed {seed})", False, taken)
check("every kind of set piece turns up", all(v >= 5 for v in feat.values()), feat)
rng = random.Random(3)
c = M.gen_course(rng, "medium", "some")
M.add_features(c, rng, "some", rails=True)
check("rails replace the bridge's holes", (not c["bridges"]) or (len(c["rails"]) == 2), c["rails"])
m = M.mirror_course(c)
check("the mirror flips start and goal", m["start"] == [c["w"] - 1, 0] and m["goal"] == [0, c["h"] - 1])
d = M.bfs([m["walls"][r * m["w"]:(r + 1) * m["w"]] for r in range(m["h"])], m["goal"])
check("the mirrored maze is still solvable from the start", d[m["start"][1]][m["start"][0]] == c["dist"][c["start"][1] * c["w"] + c["start"][0]])
check("a mirrored mirror is the original", M.mirror_course(m)["walls"] == c["walls"])


def game(n=1, **st):
    r = server.Room("MBT")
    ps = [r.add_player(nm) for nm in ("Ann", "Bo", "Cy", "Di")[:n]]
    r.switch_game("marble")
    r.settings.update(st)
    r.start()
    r.push_fast = lambda d: None
    g = r.game
    g.t0 = time.time() - 30
    return r, g, ps


r, g, (a,) = game(falls=1)
g.act(a, {"type": "fall", "r": g.round})
check("one fall is allowed", a.g.done is None)
g.act(a, {"type": "fall", "r": g.round})
check("a second fall ends the board (precision challenge)", a.g.done == g.limit() * 1000)
r, g, (a, b) = game(2)
ms = g.min_ms() + 9000
try:
    g.act(a, {"type": "finish", "r": g.round, "ms": ms, "gems": 0, "clean": 9})
    check("too many clean sections is refused", False)
except GameError:
    check("too many clean sections is refused", True)
g.act(a, {"type": "finish", "r": g.round, "ms": ms, "gems": 0, "clean": 2})
check("clean sections take time off", a.g.done == ms - 2 * M.CLEAN_BONUS)
try:
    g.act(b, {"type": "finish", "r": g.round, "ms": ms, "gems": 2, "bonus": 1000})
    check("a greed bonus needs the setting", False)
except GameError:
    check("a greed bonus needs the setting", True)
r, g, (a,) = game(greed=True)
n = min(2, len(g.course["gems"]))
g.act(a, {"type": "finish", "r": g.round, "ms": g.min_ms() + 9000, "gems": n, "bonus": 1000 if n == 2 else 0})
check("greedy gems pay extra", a.g.done == g.min_ms() + 9000 - n * M.GEM_BONUS - (1000 if n == 2 else 0))
r1, g1, _ = game(daily=True)
r2, g2, _ = game(daily=True)
check("the daily maze is the same everywhere", g1.course["walls"] == g2.course["walls"] and g1.day)
r, g, ps = game(4, relay=True)
sit = [p.g.sitting for p in ps]
check("relay: half the seats sit out each board", sit.count(True) == 2 and sit[0] != sit[2], sit)
roller = next(p for p in ps if not p.g.sitting)
g.act(roller, {"type": "finish", "r": g.round, "ms": g.min_ms() + 5000, "gems": 0})
for p in ps:
    if not p.g.sitting and p.g.done is None:
        g.act(p, {"type": "finish", "r": g.round, "ms": g.min_ms() + 7000, "gems": 0})
check("relay: the board ends when the rollers are in", g.stage in ("results", "over"))
mate = ps[(ps.index(roller) + 2) % 4]
check("relay: partners share the team time", mate.g.total == roller.g.total > 0)
print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
