"""Paper Planes #2180 (20 ideas to make it more fun): the drifting blanket, the Kite fold, still air, paperclips on
any throw, the daily park, the fixed challenge order, the breeze, the per-challenge breakdown.

    python3 tests/planes_more_fun.py
"""
import math
import os
import random
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import planes as P  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


class Still(random.Random):
    def gauss(self, mu=0.0, sigma=1.0):
        return mu


def game(n=2, **settings):
    r = server.Room("PMF")
    ps = [r.add_player(nm) for nm in ("Ann", "Bo", "Cy", "Di")[:n]]
    r.switch_game("planes")
    r.settings.update(settings)
    r.start()
    return r, r.game, ps


def goal(g, kind):
    g.order[g.round_no - 1] = kind
    g.round_no -= 1
    g.new_round()
    g.on_timeout()
    g.rng = Still()


def throw(g, p, fold="glider", pitch=10, yaw=0, power=0.6, clip=False):
    p.g.busy_until = 0
    g.act(p, {"type": "throw", "fold": fold, "pitch": pitch, "yaw": yaw, "power": power, "clip": clip})
    return p.g.shots[-1]


# --- fixed order includes the drifting blanket
r, g, ps = game(rounds=8, order="fixed")
check("fixed order: the six challenges in turn", g.order[:6] == ["far", "hoop", "blanket", "rings", "air", "drift"], g.order)

# --- drifting blanket: where it is when the plane lands
path, land, air = P.fly("glider", 10, 0, 0.6, (0, 0), [])
tg = {"blanket": (land[0], 0.0), "t": 0.0}
pts_at = []
for t in (0.0, P.DRIFT_PERIOD / 4 - air):
    pts_at.append(P.score("drift", {**tg, "t": t}, path, land, air)[0])
check("drift: on the spot when it's there, off when it's moved", pts_at[0] >= 35 and pts_at[1] < pts_at[0], pts_at)

# --- kite: steadier and shorter than a glider
dk = P.fly("kite", 15, 0, 0.7, (3.0, 3.0), [])[1]
dg = P.fly("glider", 15, 0, 0.7, (3.0, 3.0), [])[1]
check("kite: pushed sideways less than a glider", abs(dk[1]) < abs(dg[1]), (dk, dg))
r, g, ps = game()
goal(g, "far")
sh = throw(g, ps[0], fold="kite")
check("kite can be thrown", sh["fold"] == "kite")

# --- still air
r, g, ps = game(wind="still")
check("still: no wind, no breeze", g.wind == (0.0, 0.0) and g.breeze is None, (g.wind, g.breeze))

# --- paperclips on any throw
r, g, ps = game(clips="always")
goal(g, "far")
a = throw(g, ps[0], clip=True)
b_ = throw(g, ps[0], clip=True)
check("clips always: more than once", a["clip"] and b_["clip"])
r2, g2, ps2 = game(clips="always", wind="still")
goal(g2, "far")
g2.breeze = None
far_clip = throw(g2, ps2[0], clip=True)["far"]
far_free = throw(g2, ps2[0])["far"]
check("...but they cost some glide", far_clip < far_free, (far_clip, far_free))
r, g, ps = game()
goal(g, "far")
throw(g, ps[0], clip=True)
try:
    throw(g, ps[0], clip=True)
    check("once a game by default", False)
except GameError:
    check("once a game by default", True)

# --- breeze
r, g, ps = game(wind="calm")
goal(g, "far")
g.wind = (0.0, 0.0)
g.breeze = {"at": 0.0, "w": (0.0, 3.0)}
g.t0 = time.time() - 1.0
sh = throw(g, ps[0])
check("thrown in the breeze: pushed sideways", sh["breeze"] and abs(sh["land"][1]) > 1.0, sh["land"])
g.breeze = {"at": 100.0, "w": (0.0, 3.0)}
sh = throw(g, ps[0])
check("before it blows: no push", not sh["breeze"] and abs(sh["land"][1]) < 0.5, sh["land"])
v = g.view(ps[0])["planes"]
check("the view forecasts it", v["breeze"]["at"] == 100.0 and v["breeze"]["warn"] == P.BREEZE_WARN)

# --- daily
a, b = game(daily=True)[1], game(daily=True)[1]
check("daily: the same park in two rooms", a.order == b.order and a.wind == b.wind and a.day)

# --- per-challenge breakdown
r, g, ps = game(rounds=3)
goal(g, "far")
throw(g, ps[0])
g.end_round()
check("breakdown by challenge", ps[0].g.by_goal.get("far", 0) > 0 and g.view(ps[0])["planes"]["fliers"][ps[0].id]["byGoal"])

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
