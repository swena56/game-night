"""Putt Party feedback #1122 (the windmill's drawn blades match the server's doorway), #1133 (hole generation always
ends), #1134 (posts and rocks keep clear of windmill and ramp approaches), #1135 (a ball pinned to a wall settles
sooner), #1136 (bots wait for an open doorway and hold the planned putt).

    python3 tests/putt_ideas.py
"""
import math
import os
import random
import sys
import types

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
from games import putt  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


# #1122: static/games/putt.js turns the hub to millSpeed·t with its four arms at i·π/2 from +x, so an arm points straight
# down whenever millSpeed·t is a multiple of π/2; the server blocks the doorway exactly then
def drawn_blade_down(t):
    a = (putt.MILL_OMEGA * t) % (math.pi / 2)
    return min(a, math.pi / 2 - a)


ok = all((drawn_blade_down(t) < putt.MILL_BLOCK) == putt.mill_blocked(t) or abs(drawn_blade_down(t) - putt.MILL_BLOCK) < 1e-9
         for t in [k * 0.013 for k in range(2000)])
check("the drawn blade is down exactly when the server blocks the doorway", ok)
check("…including at t = 0", putt.mill_blocked(0.0) and drawn_blade_down(0.0) == 0)

# #1133: bounded generation
class Stuck(random.Random):
    def random(self):
        return 0.0


p = putt.walk_path(random.Random(1), tries=0)
check("walk_path falls back to a path when every walk fails", len(p) >= 8 and p[0][1] == 0 and p[-1][1] == putt.ROWS - 1, p)
check("…a connected one", all(abs(a[0] - b[0]) + abs(a[1] - b[1]) == 1 for a, b in zip(p, p[1:])))
orig = putt.valid_route
putt.valid_route = lambda hole: False
h = putt.generated_hole(random.Random(3), "water", tries=5)
putt.valid_route = orig
check("generated_hole gives up after its tries with the jump filled in",
      not any(v == "ramp" for v in h["kinds"].values()) and not any(h["kinds"].get(f"{x},{y}") == "water" for x, y in h["path"]))

# #1134: approaches stay clear
bad = 0
for s in range(150):
    h = putt.make_hole(random.Random(s), "obstacles")
    path = [tuple(c) for c in h["path"]]
    mills = [tuple(m) for m in h["mills"]]
    near = set()
    for k, c in enumerate(path):
        if c in mills or h["kinds"].get(c) == "ramp" or h["kinds"].get(f"{c[0]},{c[1]}") == "ramp":
            near |= {path[j] for j in (k - 1, k + 1) if 0 <= j < len(path)}
    for ox, oy, *_ in list(h["posts"]) + list(h["rocks"]):
        if (math.floor(ox), math.floor(oy)) in near:
            bad += 1
check("no post or rock in front of a windmill or a ramp", bad == 0, bad)

# #1135: pinned to the wall on a slope, the shot ends sooner than the 3/4 s settle test alone allowed
c = putt.Course({"cells": [[0, y] for y in range(2)], "kinds": {f"0,{y}": "slope" for y in range(2)}, "slope": [0, -1],
                 "bumpers": [], "cup": [0.5, 1.55], "hills": [], "posts": [], "rocks": [], "mills": [], "banks": [],
                 "path": [[0, y] for y in range(2)], "tee": [0.5, 0.35]})
end, _, frames = putt.simulate(c, (0.5, 0.5), -math.pi / 2, 0.04)
check("a pinned ball settles against the wall quickly", len(frames) < 90 and abs(end[1] - putt.BALL) < 0.01, (len(frames), end))

# #1136: a bot that planned to wait holds that putt and plays it on the next call
g = putt.Putt.__new__(putt.Putt)
g.hole_no, g.balls, g.room = 1, [[2.5, 0.4]], types.SimpleNamespace(bot_at=0)
played = []
g.seat = lambda p: 0
g.putt = lambda i, a, pw: played.append((i, a, pw))
g.plan_shot = lambda i, level, allow_wait=False: (0.5, 0.6, 1.2)
g.bot_turn(types.SimpleNamespace(bot="hard"))
check("a bot that wants an open doorway waits first", not played and g.room.bot_at > 0 and g.bot_wait)
g.bot_turn(types.SimpleNamespace(bot="hard"))
check("…then putts the shot it planned", played == [(0, 0.5, 0.6)] and g.bot_wait is None, played)
g.plan_shot = lambda i, level, allow_wait=False: (0.1, 0.2, 0.0)
g.bot_turn(types.SimpleNamespace(bot="hard"))
check("no wait needed: it putts at once", played[-1] == (0, 0.1, 0.2))

print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
