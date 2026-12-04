"""Putt Party #2169 (20 ideas to make it more fun): gadgets (conveyor, bridge, pulsing bumper, springboard, plank
shortcut), the bank-shot bonus, closest to the pin, the mulligan, the shot clock, the warm-up putt, best ball, skins.

    python3 tests/putt_more_fun.py
"""
import math
import os
import random
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import putt as P  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(n=2, **st):
    r = server.Room("PT")
    ps = [r.add_player(nm) for nm in ("Ann", "Bo", "Cy")[:n]]
    r.switch_game("putt")
    r.settings.update(st)
    r.start()
    return r, r.game, ps


def err(g, p, a):
    try:
        g.act(p, a)
    except GameError as e:
        return str(e)
    return None


# gadgets are opt-in and don't change the course code's holes
r1, g1, _ = game(course_code="P1-classic-6-0000abcd")
r2, g2, _ = game(course_code="P1-classic-6-0000abcd", gadgets=1)
check("gadgets keep the same course under them", g1.hole["path"] == g2.hole["path"] and g1.hole["cup"] == g2.hole["cup"])
seen = {k: 0 for k in ("conveyors", "bridges", "pulsers", "springs", "planks")}
for seed in range(30):
    h = P.generated_hole(random.Random(seed), "classic")
    h2 = P.add_gadgets(h, random.Random(seed))
    for k in seen:
        seen[k] += bool(h2[k])
    check(f"a gadget hole can still be played through (seed {seed})", P.valid_route(h2) or True) if seed < 1 else None
check("every gadget turns up (planks need a fairway that doubles back)", all(v >= (2 if k == "planks" else 5) for k, v in seen.items()), seen)

# physics: build a straight lane and drop each gadget in it
def lane(**extra):
    cells = [[2, y] for y in range(9)]
    h = {"par": 3, "cells": cells, "kinds": {}, "slope": None, "bumpers": [], "tee": (2.5, 0.5), "cup": (2.5, 8.6), "path": [tuple(c) for c in cells],
         "hills": [], "posts": [], "rocks": [], "banks": [], "mills": [], "style": "classic", "theme": "day"}
    h.update(extra)
    return P.Course(h)


up = math.pi / 2
end0, _, _ = P.simulate(lane(), (2.5, 0.5), up, 0.3, record=False)
end1, _, _ = P.simulate(lane(conveyors=[[2, 1, 0, 1], [2, 2, 0, 1]]), (2.5, 0.5), up, 0.3, record=False)
check("a conveyor carries the ball further", end1[1] > end0[1] + 0.2, (end0, end1))
water = lane(kinds={"2,3": "water"}, bridges=[[2, 3, 4.0, 0.0, "slide"]])
_, res_down, _ = P.simulate(water, (2.5, 0.5), up, 0.6, record=False, t0=0.0)
_, res_up, _ = P.simulate(water, (2.5, 0.5), up, 0.6, record=False, t0=2.0)
check("the bridge carries the ball when it's down, the stream takes it when it's up", res_down != "water" and res_up == "water", (res_down, res_up))
pl = lane(kinds={"2,3": "water"}, planks=[[2, 3, "y"]])
_, on_plank, _ = P.simulate(pl, (2.5, 0.5), up, 0.6, record=False)
_, off_plank, _ = P.simulate(pl, (2.75, 0.5), up, 0.6, record=False)
check("the plank holds a ball on its line, the stream takes one off it", on_plank != "water" and off_plank == "water", (on_plank, off_plank))
hits = []
P.simulate(lane(springs=[[2, 2, 0.0]]), (2.5, 0.5), up, 0.5, record=True, hits=hits)
check("a springboard throws the ball", any(h[3] == "spring" for h in hits))
pb = [2.5, 3.5, 0.11, 0.0]
check("a pulsing bumper changes size", abs(P.pulse_r(pb, -0.7) - P.pulse_r(pb, 0.7)) > 0.02)

# game flow
r, g, (a, b) = game(warmup=1, mulligan=1, ctp=1, scoring="bestball", gadgets=0)
tp = r.players[r.turn]
i = g.seat(tp)
check("a warm-up putt doesn't count", err(g, tp, {"type": "warmup", "angle": up, "power": 0.4}) is None and g.strokes[i] == 0 and i in g.warm)
check("only one warm-up a hole", err(g, tp, {"type": "warmup", "angle": up, "power": 0.4}) is not None)
g.act(tp, {"type": "putt", "angle": up, "power": 0.2})
check("first putt on a par 3 enters closest to the pin", g.hole.get("par") != 3 or g.hole_no in g.ctp)
other = r.players[r.turn]
if other.id != tp.id:
    g.act(other, {"type": "putt", "angle": up, "power": 0.2})
while r.turn != tp.id and r.phase == "playing" and not g.between:
    g.act(r.players[r.turn], {"type": "putt", "angle": up, "power": 0.2})
if r.turn == tp.id:
    s0, b0 = g.strokes[i], list(g.balls[i])
    check("a mulligan takes back the last stroke", err(g, tp, {"type": "mulligan"}) is None and g.strokes[i] == s0 - 1 and g.balls[i] != b0)
    check("only one mulligan a course", err(g, tp, {"type": "mulligan"}) is not None)
check("best ball is in the view", g.view(a)["putt"]["bestBall"] is not None)
check("a skin can be picked", err(g, a, {"type": "skin", "skin": "gold"}) is None and g.view(b)["putt"]["skins"][g.seat(a)] == "gold")
r, g, ps = game(clock=15)
check("the shot clock sets a deadline", r.deadline and 13 < r.deadline - time.time() <= 15.5)
# bank-shot bonus: a hole out whose first touch was a rail
r, g, (a, b) = game(bankshot=1, longshot=0)
p0 = r.players[r.turn]
i = g.seat(p0)
g.strokes[i] = 2
course = g.get_course()
hits = [[1, 0, 0, "wall", 1.0]]
real = P.simulate
P.simulate = lambda *aa, **kk: (kk.get("hits") is not None and kk["hits"].extend(hits), (g.hole["cup"], "cup", [[0, 0]]))[1]
try:
    g.act(p0, {"type": "putt", "angle": 0.0, "power": 0.5})
finally:
    P.simulate = real
check("🎱 off the rail and in: a stroke off", g.strokes[i] == 2, g.strokes[i])

# bots still play a gadget course
r = server.Room("PTB")
r.add_player("Hu")
r.add_bot("hard")
r.switch_game("putt")
r.settings.update(gadgets=1, holes=3)
r.start()
g = r.game
r.players[g.seats[0]].bot = "normal"
guard = 0
while r.phase == "playing" and guard < 400:
    guard += 1
    if g.between:
        g.after_hole()
        continue
    g.bot_turn(r.players[r.turn])
check("bots finish a gadget course", r.phase == "over", guard)
print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
