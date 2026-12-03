"""Meteor Shot ideas #958–#977 (server side).

    python3 tests/meteorshot_ideas.py
"""
import math
import os
import random
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server  # noqa: E402
from games import meteorshot as M  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(n=2, bots=0, **st):
    r = server.Room("MSI")
    ps = [r.add_player(f"P{k}") for k in range(n)]
    for k in range(bots):
        b = r.add_player(f"B{k}"); b.bot = "normal"; ps.append(b)
    r.switch_game("meteorshot")
    r.settings.update(st)
    r.start()
    return r, r.game, ps


# #972
check("a comet through the ring scores", M.points_for(0.5, M.RING_Y, [0, 10]) > 0)
check("a comet outside the ring scores nothing", M.points_for(2.0, M.RING_Y, [0, 10]) == 0)

# #974 solo: no MVP
r, g, ps = game(1, shots=3)
p = ps[0]
g.act(p, {"type": "fire", "angle": 45, "power": 11.2, "aim": 0})
check("no Round MVP bonus when alone", g.mvp is None and p.g.score == g.last["points"], (g.mvp, p.g.score))
check("each shot reports its miss distance and parts", "miss" in g.last and g.last["parts"][0][0] == "Ring")

# #973 leaving ends the round when the rest have shot
r, g, ps = game(3, shots=3)
a = r.players[r.turn]
g.act(a, {"type": "fire", "angle": 45, "power": 11.2, "aim": 0})
b = r.players[r.turn]
g.act(b, {"type": "fire", "angle": 45, "power": 11.2, "aim": 0})
c = r.players[r.turn]
rnd = g.round
g.on_leave(c)
check("the last shooter leaving moves the game to the next round", g.round == rnd + 1 and r.phase == "playing", (g.round, r.phase))

# #976 gales stay reachable
unreach = 0
for seed in range(80):
    r, g, ps = game(2)
    g.rng = random.Random(seed)
    g.round = 1
    for _ in range(3):
        g.new_target()
        if g.twist == "gale" and g.route is None:
            unreach += 1
check("a gale never leaves the ring unreachable", unreach == 0, unreach)

# #977 motion setting
r, g, ps = game(2, motion="calm")
calm = g.target_drift
r, g, ps = game(2, motion="wild")
check("calm drifts less than wild", calm < g.target_drift, (calm, g.target_drift))

# #971 the drift starts with each round
r, g, ps = game(2)
g.started_at = time.time() - 500
check("drift is timed from the round, not the game", g.round_elapsed() < 5)

# #970 rocks clear of the drift envelope
hits = 0
for seed in range(40):
    r, g, ps = game(2, shots=3)
    g.rng = random.Random(seed)
    g.round = 2
    g.new_target()
    if g.route and g.rocks:
        ang, pw, aim = g.route
        total = g.target[1] / (pw * math.cos(math.radians(ang)))
        for off in (-g.target_drift, g.target_drift):
            a2 = math.degrees(math.atan((g.target[0] + off - g.wind * total * total * 0.8) / g.target[1]))
            way = [M.at(ang, pw, a2, g.wind, g.gravity, total * k / 40) for k in range(41)]
            if any(math.dist(rk, q) <= M.ROCK_R + 0.8 for rk in g.rocks for q in way):
                hits += 1
check("asteroids clear the way to the drifted ring", hits == 0, hits)

# #975 easy bots worse than hard on average; bots pace themselves
tot = {"easy": 0, "hard": 0}
for lvl in tot:
    for seed in range(12):
        r, g, ps = game(1)
        b = r.add_player("Bot"); b.bot = lvl
        g.seats.append(b.id); b.g.score = b.g.shots = 0; b.g.nova = False
        g.rng = random.Random(seed)
        r.turn = b.id
        g.round = 0
        g.bot_turn(b)
        tot[lvl] += g.last["base"]
check("easy bots score less than hard ones", tot["easy"] < tot["hard"], tot)

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
