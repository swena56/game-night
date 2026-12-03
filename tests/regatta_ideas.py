"""Regatta feedback #1187 (finish only from the course side), #1191 (a failed broadside is reported), #1192 (finished
boats don't bump racers), #1193 (kegs clear of Black Jack's loop), #1190 (Black Jack follows the race), #1197 (hits
in the state), #1194/#1195 (bots keep clear of Black Jack and bear away out of irons).

    python3 tests/regatta_ideas.py
"""
import math
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import regatta as R  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def room(n=2, **settings):
    r = server.Room(f"T{random.randrange(10**6)}")
    ps = [r.add_player(f"P{k}") for k in range(n)]
    r.push_fast = lambda *a, **k: None
    r.switch_game("regatta")
    r.settings.update(settings)
    r.start()
    g = r.game
    g.stage = "race"
    return r, g, ps


# #1187
r, g, ps = room()
b = g.boats[0]
b.mark = len(g.course["marks"])
(ax, ay), (bx, by) = g.course["finish"]
b.x, b.y = 0.0, ay - 3          # below the line, never having crossed it
b.py = ay - 3.2
g.progress(0, b, 10.0)
check("coming up from behind the line doesn't finish", not b.done_at)
b.y = ay + 1; g.progress(0, b, 10.1)
b.y = ay - 0.1; g.progress(0, b, 10.2)
check("crossing it from the course side does", b.done_at == 10.2)

# #1192
r, g, ps = room()
a, c = g.boats
a.done_at = 5.0
a.x, a.y, c.x, c.y = 0.0, 0.0, 0.5, 0.0
v0 = c.v = 5.0
g.collide(6.0)
check("a finished boat doesn't bump a racer", c.v == v0 and c.x == 0.5)

# #1191
r, g, ps = room()
g.events = []
g.last = 20.0
g.boats[0].ammo = 0
g.on_input(ps[0], {"fire": True})
check("a fire with no ball reports why", any(e[2][0] == "nofire" and e[2][2] == "reload" for e in g.events), g.events[-1:])

# #1193 / #1190
r, g, ps = room()
for k in g.kegs:
    n = g.npc
    check("keg clear of Black Jack's loop", math.hypot(k[0] - n.cx, k[1] - n.cy) >= R.NPC_LOOP + R.NPC_R + R.KEG_R + 2 - 1e-6, (k, n.cx, n.cy))
    break
n = g.npc
c0 = (n.cx, n.cy)
for b in g.boats:
    b.mark = 2
for _ in range(600):
    g.pirate(0.05, 100.0)
check("Black Jack moves on to a later leg", math.hypot(n.cx - c0[0], n.cy - c0[1]) > 10, (c0, (n.cx, n.cy)))

# #1197
r, g, ps = room()
g.boats[1].hits = 2
check("hits are in the state", g.state(1.0)["b"][1][15] == 2)

# #1194 a bot near a firing Black Jack steers away from it
r, g, ps = room()
for p in ps:
    p.bot = "hard"
g.bot_next = [0.0] * len(g.boats)
b = g.boats[0]
n = g.npc
n.quiet = 0
b.x, b.y, b.h, b.v = n.x + 8, n.y, 0.0, 5.0
b.mark = 0
random.seed(2)
g.bot_think(0, "hard", 50.0)
check("a hard bot doesn't steer at Black Jack", b.steer == 0 or abs(R.wrap(b.h + b.steer * 0.5 - math.atan2(n.y - b.y, n.x - b.x))) > 0.3)

print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
