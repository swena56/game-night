"""Orbit Golf ideas #1018–#1037 (server side): the view carries the stroke limit, the lip-out speed and the room
timer; bots look all the way round for slingshots and find the gap on ring holes (#1031).

    python3 tests/orbit_ideas.py
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server  # noqa: E402
from games import orbit as O  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


r = server.Room("OGI")
a, b = r.add_player("A"), r.add_player("B")
r.switch_game("orbit")
r.settings.update({"timer": 30})
r.start()
g = r.game
v = g.view(a)["orbit"]
check("view has the stroke limit, cup speed and timer", v["geo"]["maxStrokes"] == O.MAX_STROKES and v["geo"]["cupV"] == O.CUP_V and v["timer"] == 30)

# ring gap: on a ring hole, the gap point is on the ring and clear of rocks
found = 0
for seed in range(40):
    h = O.make_hole(random.Random(seed), "ring")
    g.hole = h
    gp = g.ring_gap(0.0)
    gp = tuple(gp)[:2] if gp else None
    if gp:
        rocks = [tuple(O.rock_at(rk, 0.0))[:2] for rk in h["rocks"]]
        if min(math.dist(gp, q) for q in rocks) > O.ROCK_R:
            found += 1
check("the ring gap is found clear of the asteroids", found >= 35, found)

# bots still plan and return sane launches on each feature
ok = 0
for f in O.FEATURES:
    g.hole = O.make_hole(random.Random(1), f)
    ang, pw, mag = g.plan(0, "hard")
    ok += -180 <= ang <= 180 and 0 < pw <= 1
check("hard bots plan a launch on every hole type", ok == len(O.FEATURES), ok)

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
