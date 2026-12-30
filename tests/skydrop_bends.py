"""Sky Drop winding shaft: the shaft's centre snakes back and forth, the walls scrape the hull, and a wrecked ship
blows up, then respawns. The client's bendAt() must match the server's _bend().

    python3 tests/skydrop_bends.py
"""
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import skydrop as M  # noqa: E402

fails = []
CLOCK = [3_000_000.0]
M.time.time = lambda: CLOCK[0]


def check(name, ok, detail=""):
    print("ok  " if ok else "FAIL", name, detail)
    if not ok:
        fails.append(name)


def game(bots=0, **s):
    r = server.Room("TEST")
    r.add_player("Ann")
    r.switch_game("skydrop")
    for _ in range(bots):
        r.add_bot("hard")
    r.settings.update({"hazards": False, **s})
    CLOCK[0] += 1000
    r.start()
    g = r.game
    g.stage, g.race_started = "race", CLOCK[0]
    return r, g


def step(g, secs):
    end = CLOCK[0] + secs
    while CLOCK[0] < end and g.stage == "race":
        CLOCK[0] += 1 / 30
        g.simulate(1 / 30, CLOCK[0])


# the course
r, g = game()
check("winding is the default", g.winding() and len(g.bends) > 5, len(g.bends))
check("starts straight", g.bend_at(0) == (0.0, 0.0) and g.bend_at(M.BEND_FLAT) == (0.0, 0.0))
xs = [g.bend_at(d)[0] for d in range(0, int(M.LENGTH) + 1, 2)]
check("waves back and forth", sum(1 for a, b, c in zip(xs, xs[1:], xs[2:]) if (b - a) * (c - b) < 0) >= 5)
check("smooth: no jump between depths", max(abs(b - a) for a, b in zip(xs, xs[1:])) < 0.5)
check("swing stays inside the level's amplitude", max(abs(x) for x in xs) <= M.BEND_AMP[g.level] + 1e-6)
check("view carries the bends and the hull", g.fast_view(CLOCK[0])["bends"] == g.bends and len(g.fast_view(CLOCK[0])["flyers"][0]) >= 24)
for opt in ({"walls": "straight"}, {"style": "runner"}):
    _, g2 = game(**opt)
    check(f"no bends with {opt}", g2.bends == [] and g2.bend_at(300) == (0.0, 0.0))

# hands off the stick: the bend carries the walls into you, you scrape and the hull wears
scraped = 0
for _ in range(6):     # the shafts are random, and now and then one leaves a drifting diver alone
    r, g = game(level=6)
    f = g.flyers[0]
    f.x = f.z = 0.0
    lowest_hull = f.hull
    for _ in range(20 * 30):
        CLOCK[0] += 1 / 30
        g.simulate(1 / 30, CLOCK[0])
        lowest_hull = min(lowest_hull, f.hull)
    scraped += f.scrapes > 0 and lowest_hull < M.HULL
check("a diver who doesn't steer scrapes the wall", scraped >= 3, f"{scraped} of 6 shafts")
check("stays inside the shaft", (f.x / M.SHAFT_X) ** 2 + (f.z / M.SHAFT_Z) ** 2 <= 1.0001)

# steering with the bend keeps you off the walls (a simple follow-the-centre pilot)
r, g = game()
f = g.flyers[0]
for _ in range(int(40 * 30)):
    if g.stage != "race" or f.done_at:
        break
    spd = g.speed_of(f, CLOCK[0])
    b0, b1 = g.bend_at(f.depth), g.bend_at(f.depth + spd * 0.4)
    wx, wz = (b1[0] - b0[0]) / 0.4, (b1[1] - b0[1]) / 0.4
    f.sx = max(-1, min(1, (-f.x - (f.vx - wx) * 0.45) / 4 + wx / M.STEER_X))
    f.sz = max(-1, min(1, (-f.z - (f.vz - wz) * 0.45) / 3.5 + wz / M.STEER_Z))
    CLOCK[0] += 1 / 30
    g.simulate(1 / 30, CLOCK[0])
check("following the bend: no scrapes", f.scrapes == 0 and f.hull == M.HULL, (f.scrapes, f.hull))

# a hard knock costs more than a brush
r, g = game()
f = g.flyers[0]
f.depth, f.x, f.z, f.vx, f.sx = 20.0, M.SHAFT_X - 0.1, 0.0, 10.0, 1.0
step(g, 0.1)
knock = M.HULL - f.hull
check("hard knock: big damage and a bump call", knock > 20 and any(e[1] == "bump" for e in g.events), round(knock, 1))
check("bounced back off the wall", f.vx < 0, round(f.vx, 2))

# wreck: hull to zero blows the ship up, costs points, then a fresh ship respawns in the middle
r, g = game()
f = g.flyers[0]
f.score, f.hull, f.depth, f.x, f.vx, f.sx = 50, 3.0, 20.0, M.SHAFT_X - 0.1, 10.0, 1.0
step(g, 0.1)
check("wrecked", f.wreck_until > CLOCK[0] and f.wrecks == 1 and f.hull == 0 and any(e[1] == "wreck" for e in g.events))
check("wreck costs points and the combo", f.score == 50 - M.WRECK_PTS and f.combo == 0, f.score)
g.on_input(r.players[g.seats[0]], {"boost": True})
check("a boost can't shake off a wreck", f.wreck_until > CLOCK[0])
step(g, M.WRECK_TIME + 0.04)
check("respawned whole, in the middle", f.wreck_until == 0 and f.hull == M.HULL and abs(f.x) < 2 and any(e[1] == "respawn" for e in g.events), (f.hull, round(f.x, 2)))

# straight shaft: soft walls, no damage
r, g = game(walls="straight")
f = g.flyers[0]
f.depth, f.x, f.vx, f.sx = 20.0, M.SHAFT_X - 0.1, 10.0, 1.0
step(g, 2)
check("straight shaft: walls don't hurt", f.hull == M.HULL and f.scrapes == 0)

# hazard hits wear the hull; checkpoints patch it
r, g = game(hazards=True)
f = g.flyers[0]
g.hazards = [[30.0, 0.0, 0.0, 1, 0.0]]
f.depth, f.x, f.z = 29.0, 0.0, 0.0
g.bends = []   # a straight stretch for this check, but still a winding-shaft match
step(g, 0.2)
check("a hazard hit costs hull", f.hull == M.HULL - M.HIT_DMG[1], f.hull)
f.hull, f.depth = 30.0, 179.5
step(g, 0.2)
check("checkpoint patches the hull", f.hull == 30.0 + M.PATCH, f.hull)

# bots on a winding shaft still fly it and mostly stay whole
r, g = game(bots=3, hazards=True)
g.flyers[0].done_at = -1
step(g, 120)
bots = g.flyers[1:]
check("bots finish the winding shaft", all(b.depth >= M.LENGTH for b in bots), [round(b.depth) for b in bots])
check("hard bots rarely wreck", sum(b.wrecks for b in bots) <= 1, [b.wrecks for b in bots])

# client bendAt matches the server
src = open(os.path.join(ROOT, "static/games/skydrop.js")).read()
fn = re.search(r"const B0 = \[0, 0\];\n(  function bendAt\(v, d\) \{.*?\n  \}\n)", src, re.S)
check("client has bendAt", fn is not None)
if fn:
    _, g = game()
    depths = [-5, 0, 13.3, 40, 41, 97.2, 250, 400.5, 719, 760, 900]
    js = "const B0=[0,0];" + fn.group(1) + f"console.log(JSON.stringify({json.dumps(depths)}.map(d=>bendAt({{bends:{json.dumps(g.bends)}}},d))))"
    out = json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, timeout=30).stdout)
    diff = max(abs(a - b) for d, o in zip(depths, out) for a, b in zip(o, g.bend_at(d)))
    check("client bendAt == server _bend", diff < 1e-9, diff)

print("\nFAILED:" if fails else "\nall passed", *fails)
sys.exit(1 if fails else 0)
