"""Paper Boat Rapids #2177 (20 ideas to make it more fun): the fork, drifting logs, a paddle back for a clean stretch,
the whirlpool paddle escape, wax, boats that don't bump, the last boat's current, the daily river, splits.

    python3 tests/rapids_more_fun.py
"""
import math
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import rapids as R  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def run(g, t0, secs):
    t = t0
    with g.room.cond:
        for _ in range(int(secs * 60)):
            t += 1 / 60
            g.frame(t)
            if g.room.phase != "playing":
                break
    return t


def room(n=2, bots=0, **settings):
    r = server.Room(f"F{random.randrange(10**6)}")
    ps = [r.add_player(f"P{k}") for k in range(n)]
    for k in range(bots):
        b = r.add_player(f"B{k}")
        b.bot = "normal"
        ps.append(b)
    r.switch_game("rapids")
    r.settings.update(settings)
    r.start()
    return r, r.game, ps


def use(g, segs, picks=()):
    c = {"segs": segs, "picks": [list(p) for p in picks], "bend": [[0, 0.01, 0]], "len": len(segs) * R.SEG, "seg": R.SEG}
    g.course = c
    g.cv = R.Course(c)
    g.pick_back = [[0.0] * len(c["picks"]) for _ in g.boats]


def calm(w=10.0, lane=0.0, **extra):
    return {"t": "calm", "w": w, "lane": lane, **extra}


def place(b, s, x):
    b.s, b.x, b.vs, b.vx, b.sx, b.spin = s, x, 0.0, 0.0, 0.0, 0.0


def go(g):
    for k, b in enumerate(g.boats[1:], 1):   # a second boat parked out of the way unless a test places it
        b.done_at = 1.0
    t = g.go_at + 0.01
    with g.room.cond:
        g.frame(t)
    return t


# --- course: forks and logs show up, and stay deterministic
cs = [R.make_course(sd, 18) for sd in range(30)]
forks = [g for c in cs for g in c["segs"] if g["t"] == "fork"]
logs = [g for c in cs for g in c["segs"] if g.get("logs")]
check("forks in some rivers", forks and all(len(g["rocks"]) >= 10 and g["band"][0] < g["band"][1] for g in forks))
check("logs on some calm stretches", logs and all(g["t"] == "calm" for g in logs))
check("wax among the pickups", any(p[2] == "wax" for c in cs for p in c["picks"]))
f = forks[0]
cv = R.Course({"segs": [f], "picks": [], "bend": [], "len": R.SEG, "seg": R.SEG})
wet = (f["band"][0] + f["band"][1]) / 2
check("fork: the white side is faster than the calm side", cv.current(12, wet) > cv.current(12, f["lane"]) and cv.white(12, wet) and not cv.white(12, f["lane"]))

# --- logs stop and soak
r, g, ps = room(2, comeback=False)
t = go(g)
use(g, [calm(), calm(logs=[[30.0, 0.0, 0.0, 5.0, 0.0]]), calm(), calm()])
b = g.boats[0]
place(b, 28.5, 0.0)
b.vs = 4.0
t = run(g, t, 0.6)
check("a log stops a boat and soaks it", b.s < 30.0 and b.sog >= R.BUMP_SOAK * 2 - 0.5, (b.s, b.sog))

# --- clean stretch: a paddle back
r, g, ps = room(2, comeback=False)
t = go(g)
use(g, [calm(), calm(), calm(), calm()])
b = g.boats[0]
place(b, 23.0, 0.0)
b.seg_at, b.seg_sog = 0, 0.0
t = run(g, t, 1.0)          # into stretch 1
b.paddles = 1
b.seg_sog = 0.0
place(b, 47.5, 0.0)
t = run(g, t, 0.5)          # and out of it clean
check("a clean stretch gives a paddle back", b.cleans >= 1 and b.paddles >= 2, (b.cleans, b.paddles))
check("splits are kept", len(b.splits) >= 2 and all(len(x) == 2 for x in b.splits), b.splits)

# --- wax
r, g, ps = room(2)
t = go(g)
use(g, [calm(), calm(), calm(), calm()], picks=[(30.0, 0.0, "wax")])
b = g.boats[0]
place(b, 29.5, 0.0)
t = run(g, t, 0.3)
check("wax: slowed for a moment, then waterproofed", b.wax_until > t and b.slow_until > 0)
before = b.sog
g.soak(0, 10.0, t + 2)
check("wax halves a soak", abs(b.sog - before - 10.0 * R.WAX_SOAK) < 1e-6)

# --- whirlpool escape
r, g, ps = room(2)
t = go(g)
use(g, [calm(), {"t": "whirl", "w": 11.0, "lane": -3.0, "whirl": [36.0, 2.0, 2.6]}, calm(), calm()])
b = g.boats[0]
place(b, 36.0, 3.0)
b.whirl_t, b.paddles = 1.0, 3
g.paddle(0, t)
check("a paddle at the right moment escapes the whirlpool", b.whirl_t == 0 and b.s > 36.0 + 2.6, (b.s, b.whirl_t))

# --- no bumping
r, g, ps = room(2, bumps=False)
t = go(g)
use(g, [calm(), calm(), calm()])
g.boats[1].done_at = 0.0
place(g.boats[0], 10.0, 0.0)
place(g.boats[1], 10.1, 0.1)
t = run(g, t, 0.1)
check("bumps off: no shove, no soak", g.boats[0].sog < 1 and g.boats[1].sog < 1 and abs(g.boats[0].x - g.boats[1].x) < 0.6)

# --- comeback current
r, g, ps = room(2)
t = go(g)
use(g, [calm()] * 6)
g.boats[1].done_at = 0.0
place(g.boats[0], 70.0, 0.0)
place(g.boats[1], 20.0, 0.0)
t = run(g, t, 0.2)
check("the last boat far behind gets the current", g.comeback_i == 1 and g.state(t)["b"][1][15] == 1)
r, g, ps = room(2, comeback=False)
t = go(g)
use(g, [calm()] * 6)
g.boats[1].done_at = 0.0
place(g.boats[0], 70.0, 0.0)
place(g.boats[1], 20.0, 0.0)
v1 = None
t = run(g, t, 1.0)
check("comeback off: nothing extra", g.comeback_i in (None, 1))

# --- daily
a, b2 = room(2, daily=True)[1], room(2, daily=True)[1]
check("daily: the same river in two rooms", a.seed == b2.seed and a.day)

# --- bots race with everything on
r, g, ps = room(0, bots=3, course="medium", bumps=False)
err = None
try:
    t = run(g, go(g), 140)
except Exception as e:  # noqa: BLE001
    err = repr(e)
check("bots finish a medium river", err is None and r.phase == "over", err or r.phase)

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
