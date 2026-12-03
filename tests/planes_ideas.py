"""Paper Planes feedback #1069: bots aim at the hoop, rings, blanket and grills (and beat blind sampling).

    python3 tests/planes_ideas.py
"""
import json
import math
import os
import random
import sys
import types

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import planes as P  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(kind, seed=1):
    r = server.Room("TEST")
    ps = [r.add_player(nm) for nm in ("Ann", "Bo")]
    r.switch_game("planes")
    r.start()
    g = r.game
    g.rng = random.Random(seed)
    g.order[g.round_no - 1] = kind
    g.round_no -= 1
    g.new_round()
    g.on_timeout()
    return g, ps


g, ps = game("hoop")
x, y, z = g.targets["hoop"]
g.wind = (0.0, 0.0)
aims = g.aim_yaws(g.wind)
check("hoop: aims straight at it in still air", len(aims) == 1 and abs(aims[0][0] - math.degrees(math.atan2(z, x))) < 0.01, aims)
g.wind = (0.0, 3.0)
check("a wind blowing to the right makes it aim left of the hoop", g.aim_yaws(g.wind)[0][0] < math.degrees(math.atan2(z, x)))
g, _ = game("rings")
check("rings: aims at the first and last ring", len(g.aim_yaws((0, 0))) == 2)
g, _ = game("air")
check("air: aims at each grill", len(g.aim_yaws((0, 0))) == len(g.vents) == 2)
g, _ = game("far")
check("far: nothing to aim at", g.aim_yaws((0, 0)) == [])


def avg_points(kind, aimed, n=20):
    total = 0
    for seed in range(n):
        g, ps = game(kind, seed)
        if not aimed:
            g.aim_yaws = lambda w: []
        random.seed(seed)
        o = types.SimpleNamespace(bot="hard", g=types.SimpleNamespace(clip=False))
        fold, pi, ya, po, _ = g.plan(o)
        path, land, air = P.fly(fold, pi, ya, po, g.wind, g.vents)
        total += P.score(g.goal, g.targets, path, land, air)[0]
    return total / n


for kind in ("hoop", "rings"):
    old, new = avg_points(kind, False), avg_points(kind, True)
    check(f"{kind}: an aimed hard bot scores at least as well", new >= old, f"{old:.1f} -> {new:.1f}")

g, ps = game("hoop")
check("view still serialises", bool(json.dumps(g.view(ps[0]))))
print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
