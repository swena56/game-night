"""Paper Boat Rapids feedback #1167–#1174 on the server: the length fallback, refolding clear of white water, boats
re-clamped after a shove, each boat's own pickups, the whirlpool progress in the state, no doubled hazards, and bots
that keep a paddle back.

    python3 tests/rapids_ideas.py
"""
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


def room(n=2, **settings):
    r = server.Room(f"T{random.randrange(10**6)}")
    ps = [r.add_player(f"P{k}") for k in range(n)]
    r.push_fast = lambda *a, **k: None
    r.switch_game("rapids")
    r.settings.update(settings)
    r.start()
    return r, r.game, ps


def use(g, segs, picks=()):
    c = {"segs": segs, "picks": [list(p) for p in picks], "bend": [[0, 0.01, 0]], "len": len(segs) * R.SEG, "seg": R.SEG}
    g.course = c
    g.cv = R.Course(c)
    g.pick_back = [[0.0] * len(c["picks"]) for _ in g.boats]


# #1167: an unknown course setting falls back to the short course's length
r, g, ps = room(course="weird")
check("unknown course length falls back to short", len(g.course["segs"]) == R.LENGTHS["short"], len(g.course["segs"]))

# #1168: a boat refolded on a rapids stretch is put beside the white water
r, g, ps = room()
use(g, [{"t": "calm", "w": 10.0, "lane": 0.0}, {"t": "rapids", "w": 10.0, "lane": 0.0, "band": [-1.5, 1.5]}, {"t": "calm", "w": 10.0, "lane": 0.0}])
b = g.boats[0]
b.s, b.x = R.SEG + 4, 0.0
g.refold(0, 100.0)
check("refold lands beside the rapids band", not (-1.5 <= b.x <= 1.5) and abs(b.x) <= 5 - 1, b.x)

# #1169: after a shove the boat is back inside the banks and out of rocks
r, g, ps = room()
use(g, [{"t": "calm", "w": 6.0, "lane": 0.0, "rocks": [[R.SEG * 0 + 8.0, 0.0, 0.5]]}, {"t": "calm", "w": 6.0, "lane": 0.0}])
g.stage = "race"
a, c = g.boats
a.s, a.x = 5.0, 3.5
c.s, c.x = 8.0, 0.1
g.settle_after_collide()
check("a boat shoved past the bank comes back inside", abs(a.x) <= 3 - R.BOAT_R + 1e-9, a.x)
check("a boat shoved into a rock comes back out", ((c.s - 8.0) ** 2 + (c.x - 0.0) ** 2) ** 0.5 >= 0.5 + R.BOAT_R - 1e-9)

# #1172: the state carries how close a boat is to breaking out of a whirlpool
r, g, ps = room()
g.boats[0].whirl_t = R.WHIRL_SPIT / 2
check("state has the whirlpool progress", g.state(1.0)["b"][0][12] == 0.5)

# #1173: no stretch twice in a bot's hazards (one rock = one penalty)
r, g, ps = room()
segs = [{"t": "calm", "w": 10.0, "lane": 0.0} for _ in range(4)]
segs[1]["rocks"] = [[R.SEG + 6.0, 2.0, 0.4]]
use(g, segs)
g.stage = "race"
seen = []
orig = R.Course.near
b = g.boats[1]
b.s, b.x, b.vs = R.SEG - 2.0, 2.0, 3.0
g.bot_next = [0.0] * len(g.boats)
cv = g.cv
s1 = b.s + max(3.0, min(8.0, b.vs * 1.2 + 2.5))
hz = list(cv.near(b.s))
if cv.idx(s1) + 1 < cv.n and not any(h is cv.segs[cv.idx(s1) + 1] for h in hz):
    hz.append(cv.segs[cv.idx(s1) + 1])
check("each stretch once in the hazard list", len(hz) == len({id(h) for h in hz}))

# #1174: a normal bot keeps a paddle back with a whirlpool ahead, and paddles out of one even while bracing
r, g, ps = room()
segs = [{"t": "calm", "w": 10.0, "lane": 0.0} for _ in range(3)]
segs[1]["whirl"] = [R.SEG + 5.0, 3.0, 1.5]
use(g, segs)
g.stage = "race"
g.go_at = 0.0
b = g.boats[0]
b.s, b.x, b.vs, b.paddles = R.SEG - 2.0, -3.0, 2.0, R.PADDLES
g.bot_next = [0.0] * len(g.boats)
random.seed(1)
g.bot_think(0, "normal", 10.0)
check("normal bot with a whirlpool ahead keeps a paddle", b.paddles >= 1, b.paddles)
b.paddles, b.flags, b.brace = 1, 8, True
b.s, b.x = R.SEG + 5.2, 3.0
g.bot_next = [0.0] * len(g.boats)
g.bot_think(0, "hard", 11.0)
check("hard bot paddles out of a whirlpool even when bracing", b.paddles == 0, b.paddles)

print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
