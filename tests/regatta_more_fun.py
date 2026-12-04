"""Regatta #2182 (20 ideas to make it more fun): the slalom, the drifting sandbar, boats that don't bump, the daily
race, the wind-shift countdown, the 🩹 patch, the peacemaker bonus, leg times and tacks in the results.

    python3 tests/regatta_more_fun.py
"""
import math
import os
import random
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import regatta as R  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(n=2, bots=0, **settings):
    r = server.Room("RMF")
    ps = [r.add_player(nm) for nm in ("Ann", "Bo", "Cy", "Di")[:n]]
    for k in range(bots):
        b = r.add_player(f"B{k}")
        b.bot = "hard"
        ps.append(b)
    r.switch_game("regatta")
    r.settings.update(settings)
    r.start()
    return r, r.game, ps


def run(g, r, secs, clock):
    for _ in range(int(secs * 60)):
        clock += 1 / 60
        with r.cond:
            g.frame(clock)
        if r.phase != "playing":
            break
    return clock


def go(g):
    t = g.go_at + 0.01
    with g.room.cond:
        g.frame(t)
    return t


# --- slalom
c = R.make_course(random.Random(3), 6)
check("slalom: six marks, alternating sides", len(c["marks"]) == 6 and all(
    (c["marks"][k][0] > 0) != (c["marks"][k + 1][0] > 0) for k in range(4)), c["marks"])

# --- sandbar slows a boat in the shallows
r, g, ps = game(sandbar=True, pirates="off")
t = go(g)
check("a sandbar this race", g.bar is not None)
bx = g.bar[0] + g.bar[4] * math.sin(math.tau * (t - g.go_at) / R.BAR_PERIOD + g.bar[5])
check("on_bar inside its middle", g.on_bar(bx, g.bar[1], t) and not g.on_bar(bx + g.bar[2] + 2, g.bar[1], t))
for b in g.boats:
    b.x, b.y, b.h, b.v = bx, g.bar[1], 0.0, 4.0
g.boats[1].x = bx + 60
t = run(g, r, 2, t)
check("slower in the shallows", g.boats[0].v < g.boats[1].v * 0.75, (g.boats[0].v, g.boats[1].v))

# --- no bumping
r, g, ps = game(bumps=False, pirates="off")
t = go(g)
g.boats[0].x, g.boats[0].y = 0.0, 40.0
g.boats[1].x, g.boats[1].y = 0.5, 40.0
g.collide(t)
check("bumps off: boats pass through", abs(g.boats[0].x - 0.0) < 1e-6 and abs(g.boats[1].x - 0.5) < 1e-6)

# --- wind shift countdown
r, g, ps = game()
t = go(g)
st = g.state(t)
check("the next wind shift is shown", st["ws"] > 0)

# --- patch absorbs a hit
r, g, ps = game(pirates="on")
t = go(g)
check("a patch on the lake", len(g.patches) == 1)
o = g.boats[1]
o.patch = 1
g.strike(0, 1, t)
check("the patch takes the hit", o.patch == 0 and o.stun < t + 0.1 and o.guard > t)
g.strike(0, 1, t + 10)
check("...once", o.stun > t + 10)
pk = g.patches[0]
b = g.boats[0]
b.patch = 0
b.x, b.y = pk[0], pk[1]
g.cannons(0.03, t + 0.1)
check("sail over a patch to pick it up", b.patch == 1 and pk[2] > t)

# --- peacemaker + legs/tacks
r, g, ps = game(pirates="on")
t = go(g)
for i, b in enumerate(g.boats):
    b.done_at, b.legs, b.tacks = t, [10.0, 20.0, 30.0, 40.0], 3 + i
g.finished = [0, 1]
g.boats[1].fired = 2
pts = [b.pts for b in g.boats]
with r.cond:
    g.end_race(t)
check("finished without firing: +2", g.boats[0].pts - pts[0] == R.POINTS[0] + R.PEACE_PTS and g.boats[1].pts - pts[1] == R.POINTS[1])
res = g.results[-1]
check("results carry legs, tacks, peace", res[0][2] == [10.0, 20.0, 30.0, 40.0] and res[0][3] == 3 and res[0][4] is True)

# --- daily
a, b2 = game(daily=True)[1], game(daily=True)[1]
check("daily: the same course in two rooms", a.course == b2.course and a.day)

# --- bots sail a slalom with a sandbar, pirates on
r, g, ps = game(1, bots=2, course="slalom", sandbar=True)
err = None
try:
    t = run(g, r, 200, go(g))
except Exception as e:  # noqa: BLE001
    err = repr(e)
check("bots finish a slalom", err is None and r.phase == "over", err or (r.phase, [b.mark for b in g.boats]))

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
