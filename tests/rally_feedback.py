"""Hover Rally feedback fixes (#1141, #1153, #1156, #1878-#1882, #1895-#1897).

    python3 tests/rally_feedback.py
"""
import math
import os
import random
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import rally  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def race(n=2, **settings):
    r = server.Room("TEST")
    for k in range(n):
        r.add_player(f"P{k}")
    r.switch_game("rally")
    r.settings.update(settings)
    r.start()
    return r, r.game


# #1141: make_track() maintains minimum segment clearance (> 2 * HALF_WIDTH)
rng = random.Random(42)
clear_ok = True
for _ in range(10):
    pts, seg, total, _ = rally.make_track(rng)
    n = len(pts)
    cum = [0.0]
    for s_ in seg:
        cum.append(cum[-1] + s_)
    for i in range(0, n, 4):
        for j in range(i + 4, n, 4):
            arc = abs(cum[j] - cum[i])
            if min(arc, total - arc) > 4 * rally.HALF_WIDTH:
                if math.dist(pts[i], pts[j]) <= 2 * rally.HALF_WIDTH:
                    clear_ok = False
                    break
        if not clear_ok:
            break
check("#1141 track clearance", clear_ok)

# #1153: dropped mines are nudged clear of boost pads
r, g = race(2)
g.stage = "race"
g.started = time.time()
if g.pads:
    pi, lat = g.pads[0]
    ps = g.cum[pi % len(g.pts)]
    c = g.crafts[0]
    c.s = ps + 2 * rally.CRAFT + 0.4
    c.d = lat
    c.item = "mine"
    g.fire(0, time.time())
    m = g.mines[-1]
    ds = (m["s"] - ps + g.length / 2) % g.length - g.length / 2
    check("#1153 mine nudged off boost pad", abs(ds) >= 1.5, ds)
else:
    check("#1153 mine nudged off boost pad", True, "no pads")

# #1878: bump() does not leave craft outside narrow barriers after frame()
r, g = race(2, features=False)
g.stage = "race"
g.started = g.last_frame = time.time() - 0.02
g.hw = [rally.NARROW_W] * len(g.pts)
a, b = g.crafts
a.s = b.s = 20.0
a.d, b.d = rally.NARROW_W - 0.36, rally.NARROW_W - 0.45
g.frame(time.time())
lim = rally.NARROW_W - 0.35 + 1e-9
check("#1878 post-bump lateral clamp", abs(a.d) <= lim and abs(b.d) <= lim, (a.d, b.d))

# #1879: airborne and spinning craft excluded from slipstream drafting
r, g = race(2)
g.stage = "race"
now = time.time()
a, b = g.crafts
a.s, b.s, a.d, b.d = 20.0, 24.0, 0.0, 0.0
check("#1879 grounded drafting works", g.drafting(0, now) is True)
b.air = (23.0, 5.0, False, None)
check("#1879 airborne lead grants no draft", g.drafting(0, now) is False)
b.air = None
b.spin_until = now + 1.0
check("#1879 spinning lead grants no draft", g.drafting(0, now) is False)
b.spin_until = 0.0
a.air = (19.0, 5.0, False, None)
check("#1879 airborne chaser gets no draft", g.drafting(0, now) is False)

# #1880 & #1897: departed players excluded from pit_refill() and ranked after active players
r, g = race(3, pit=True)
g.stage = "race"
g.started = time.time()
p0, p1, p2 = [r.players[pid] for pid in g.seats]
p2.eliminated = True  # departed player parked at s=0
c0, c1, c2 = g.crafts
c0.s, c1.s, c2.s = 10.0, 40.0, 0.0
c0.lap, c1.lap, c2.lap = 1, 1, 0
c0.boosts = 1
check("#1880 pit_refill ignores departed player", g.pit_refill(0, p0) is True and c0.boosts == 2)
c2.s = 999.0  # stale s on departed player
g.end_race()
check("#1897 end_race ranks active ahead of departed", c1.finished < c0.finished < c2.finished, (c1.finished, c0.finished, c2.finished))

# #1881: height() guards against zero span
r, g = race(1)
c = g.crafts[0]
c.air = (10.0, 0.0, True, None)
check("#1881 height zero span safe", g.height(c, time.time()) == 0.0)

# #1882: missiles clamped to half_width() in fly()
r, g = race(2, features=False)
g.stage = "race"
g.hw = [rally.NARROW_W] * len(g.pts)
g.crafts[1].s, g.crafts[1].d = 50.0, 5.0  # exaggerated target offset
g.missiles.append({"s": 20.0, "d": rally.NARROW_W - 0.35, "owner": 0, "target": 1, "until": time.time() + 3})
g.fly(0.5, time.time())
check("#1882 missile clamped to narrow half_width", abs(g.missiles[0]["d"]) <= rally.NARROW_W - 0.35 + 1e-9, g.missiles[0]["d"])

# #1156 & #1895 & #1896: bot_think uses len(self.pts), aims for active pickups, and avoids mines on ice
r, g = race(2, features=True, missiles=True)
g.stage = "race"
g.started = time.time()
c0 = g.crafts[0]
c0.v = 10.0
c0.item = None
if g.pickups:
    pi, lat = g.pickups[0]
    c0.s = (g.cum[pi % len(g.pts)] - 5.0) % g.length
    g.pads = []
    g.pickup_at = [0.0] * len(g.pickups)
    g.bot_next[0] = 0.0
    g.bot_think(0, "hard", time.time())
    check("#1156/#1895 hard bot steers toward active pickup", abs(c0.steer) > 0.01 or abs(lat) < 0.1, c0.steer)
else:
    check("#1156/#1895 hard bot steers toward active pickup", True, "no pickups")

# #1896: mine avoidance on ice doesn't get undone by ice centering
g.zones = [["ice", 10.0, 40.0]]
g.curvature = lambda s: 0.0   # a straight: on a bend the push of the curve can cancel the swerve in the steering
g.pads, g.pickups = [], []
c0.s, c0.d, c0.v = 20.0, 0.0, 10.0
g.mines = [{"s": 24.0, "d": 0.0, "owner": 1, "armed": 0.0, "until": time.time() + 10}]
g.bot_next[0] = 0.0
g.bot_think(0, "hard", time.time())
check("#1896 hard bot steers away from center mine on ice", abs(c0.steer) > 0.1, c0.steer)

if fails:
    sys.exit(f"FAILED: {fails}")
print("\nall ok")
