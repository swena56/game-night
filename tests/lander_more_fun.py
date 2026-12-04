"""Moon Lander #2184 (20 ideas to make it more fun): gravities shared by server and browser, practice (full tank,
set your gravity), the daily moon, the thrifty landing bonus, the per-round flight recap.

    python3 tests/lander_more_fun.py
"""
import os
import random
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import lander as L  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(n=2, **settings):
    r = server.Room("LMF")
    ps = [r.add_player(nm) for nm in ("Ann", "Bo", "Cy")[:n]]
    r.switch_game("lander")
    r.settings.update(settings)
    r.start()
    return r, r.game, ps


def fly_now(r, g):
    with r.cond:
        g.on_timeout(g.t0 + 0.01)


# --- low gravity falls slower, and the browser is told
r, g, ps = game(gravity="low")
check("low gravity this round, and in geo", g.grav == L.GRAVS["low"] and g.view(ps[0])["lander"]["geo"]["g"] == L.GRAVS["low"])
h, pads, start = g.h, g.pads, g.start_xv
free = [[0, 2]]   # no thrust, no lean
a = L.fly(h, pads, start, 600, free, g=L.GRAVS["moon"])
b = L.fly(h, pads, start, 600, free, g=L.GRAVS["low"])
check("lower gravity: a slower fall", b["ticks"] > a["ticks"] and -b["vy"] < -a["vy"], (a["ticks"], b["ticks"]))
r, g, ps = game(gravity="mixed", rounds=7)
seen = set()
for _ in range(6):
    seen.add(g.grav)
    g.new_round(time.time())
check("mixed: gravity changes between rounds", len(seen) >= 2, seen)

# --- a hard bot lands under each gravity (the autopilot knows the gravity; in low gravity it falls back to the wide pad)
for name, gv in L.GRAVS.items():
    ok = 0
    for sd in range(6):
        hh, pp, st = L.make_moon(random.Random(sd))
        res = L.fly(hh, pp, st, L.TANK0, L.autopilot(hh, pp, st, L.TANK0, "hard", random.Random(sd), g=gv), g=gv)
        if res["how"] != "land" and gv < L.G:
            res = L.fly(hh, pp, st, L.TANK0, L.autopilot(hh, pp, st, L.TANK0, "hard", random.Random(sd), target=0, g=gv), g=gv)
        ok += res["how"] == "land"
    check(f"hard bot lands in {name} gravity", ok >= 4, ok)

# --- the server judges a flight with the round's gravity
r, g, ps = game(gravity="low", flight_rules="classic")
fly_now(r, g)
a = ps[0]
log = L.autopilot(g.h, g.pads, g.start_xv, a.g.tank, "hard", random.Random(1), g=g.grav)
res = L.fly(g.h, g.pads, g.start_xv, a.g.tank, log, g=g.grav)
g.t0 = time.time() - res["ticks"] * L.DT - 2
g.act(a, {"type": "land", "log": log})
check("a low-gravity flight judged the same on the server", a.g.res["how"] == res["how"] and a.g.res["ticks"] == res["ticks"])
fl = a.g.flights[-1]
check("flight recap kept", fl["round"] == 1 and set(fl) >= {"how", "vy", "vx", "tilt", "burn"} and fl["g"] == L.GRAVS["low"], fl)
r, g, ps = game(flight_rules="classic")
fly_now(r, g)
a = ps[1]
with r.cond:
    g.done(a, {"how": "land", "pad": 0, "pts": 75, "ticks": 400, "fuel": a.g.tank - 30, "got": [], "prec": 0, "soft": 0,
               "vy": -1, "vx": 0, "k": 0, "x": 1, "words": []}, time.time())
check("thrifty landing bonus (classic)", any("thrifty" in w for w in a.g.res.get("words", [])) and a.g.res["pts"] >= 75 + L.THRIFTY_PTS, a.g.res)

# --- practice
r, g, ps = game(mode="practice")
check("practice: a full tank", all(p.g.fuel == L.TANK_MAX for p in ps))
g.act(ps[0], {"type": "tune", "gravity": "heavy"})
g.new_round(time.time())
check("practice: tune sets the next round's gravity", g.grav == L.GRAVS["heavy"])
try:
    g.act(ps[0], {"type": "tune", "gravity": "jupiter"})
    check("bad gravity refused", False)
except GameError:
    check("bad gravity refused", True)
g.act(ps[0], {"type": "done"})
check("practice: done ends it", r.phase == "over")

# --- daily
a1, b1 = game(daily=True)[1], game(daily=True)[1]
check("daily: the same moon in two rooms", a1.h == b1.h and a1.pads == b1.pads and a1.day)

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
