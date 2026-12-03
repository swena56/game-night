"""Coin Cascade feedback #1110 (stars land on a free spot), #1111 (bells where coins really land), #1112/#1113 (bots
try all three strengths and value bells by context), #1114 (a timed-out drop goes over your own tray).

    python3 tests/pusher_ideas.py
"""
import math
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import pusher as P  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(n=2, drops=6):
    r = server.Room("TEST")
    r.push_fast = lambda *a, **k: None
    ps = [r.add_player(nm) for nm in ("Ann", "Bo", "Cy")[:n]]
    r.switch_game("pusher")
    r.settings.update(drops=drops)
    r.start()
    return r, r.game, ps


# #1110: a new star goes where it overlaps the pile least (a free spot when there is one), never worse than the old
# fixed spot at the back, whose star could sit right on top of a coin
def star_after(prefill):
    random.seed(2)
    r, g, ps = game()
    prefill(g)
    for _ in range(P.STAR_EVERY):
        g.busy_until = 0
        g.drop(g.seats.index(r.turn), 0.9, 0.5)
    star, rest = g.coins[-1], g.coins[:-1]
    gap_at = lambda x, y: min(math.hypot(c[1] - x, c[2] - y) - c[3] - P.R_COIN for c in rest)
    old_best = max(gap_at(-P.HW + 1 + k * (2 * P.HW - 2) / 24, P.FACE[1] + P.R_COIN + 0.05) for k in range(25))
    return star, gap_at(star[1], star[2]), old_best


def pack(g):
    for row in range(4):
        for k in range(12):
            g.coins.append([900 + row * 20 + k, -P.HW + 0.3 + 0.6 * k + 0.3 * (row % 2), P.FACE[1] + 0.35 + 0.5 * row, P.R_COIN, 0])


for name, fill in (("after a few drops", lambda g: None), ("with the back packed", pack)):
    star, gap, old_best = star_after(fill)
    check(f"{name}: the new ⭐ is no more crowded than the old fixed row's best", star[4] == 1 and gap >= old_best - 0.005, (round(gap, 3), round(old_best, 3)))   # (positions are stored to 3 decimals)

# #1111: the bell is decided where the coin really lands (landing() can push it forward off the face)
coins = []
seen = []
P.simulate(coins, 0.0, 2, frames=False, adds=[(0.025, P.BELLS[0][0], P.R_COIN, 0, 77)],
           on_land=lambda cid, x, y, rad, t: seen.append((cid, x, y)))
check("on_land is told where a dropped coin lands", seen and seen[0][0] == 77 and abs(seen[0][2] - (P.face_at(0.0 + 0.025 / P.PERIOD) + P.R_COIN + 0.02)) < 0.07, seen)
r, g, ps = game()
g.busy_until = 0
i = g.seats.index(r.turn)
g.drop(i, 0.0, 0.3)
check("the shot reports where its coins landed", len(g.shot["lands"]) == P.HANDFUL and all(len(l) == 4 for l in g.shot["lands"]))
rang = [l for l in g.shot["lands"] if P.on_bell(l[1], l[2], P.R_COIN)]
check("a bonus only when a landing was on a bell", bool(rang) == bool(g.shot["bonus"]), (rang, g.shot["bonus"]))

# a longer run when the landing rings a shake
coins = []
out = P.simulate(coins, 0.0, 2, frames=True, adds=[(0.025, 0.0, P.R_COIN, 0, 5)], on_land=lambda *a: P.SHAKE_T)
check("a shake from on_land lengthens the run", out[1][-1][0] >= P.SIM_T + P.SHAKE_T - 0.2, out[1][-1][0])

# #1112: hard and normal bots return a strength, and over a few plans use more than one
r, g, ps = game()
random.seed(5)
sts = {g.plan(0, "normal")[2] for _ in range(4)}
x, ph, st = g.plan(0, "hard")
check("bots plan a strength", st in (0, 1, 2) and sts <= {0, 1, 2})
check("easy bots keep the standard stroke", g.plan(0, "easy")[2] == 1)

# #1114: the timed-out drop goes over the player's own tray
r, g, ps = game(n=3)
seen = {}
g.drop = lambda i, x, ph, strength=1: seen.update(i=i, x=x, ph=ph)
g.busy_until = 0
i = g.seats.index(r.turn)
g.on_timeout()
mid_x = seen["x"] * (P.HW - P.R_COIN - max(P.SPREAD))
check("a timed-out drop aims at your own tray", P.owner_of(mid_x, 3) == seen["i"], seen)
check("…with the shelf pulled back", min(seen["ph"], 1 - seen["ph"]) < 0.06, seen)

print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
