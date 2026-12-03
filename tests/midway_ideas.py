"""Midway Night ideas #978–#997 (server side): ring hops stay on the table (#994), a dead-centre can hit can take
both neighbours (#995), the ring jackpot is a 50 or 80 bottle (#996), everyone can skip the standings (#997), and
the basketball cabinet is in the view (#993).

    python3 tests/midway_ideas.py
"""
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server  # noqa: E402
from games import midway as M  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


rng = random.Random(1)
edge = 2 * M.RT_GAP + M.RT_RING * 2
off = 0
for _ in range(3000):
    x, y = rng.uniform(-0.6, 0.6), rng.uniform(0, 1.0)
    _, nx, ny, bounced = M.ring_settle(x, y, rng)
    if bounced and (abs(nx) > edge + 1e-9 or ny > M.RT_Y0 + 4 * M.RT_DY + M.RT_RING * 2 + 1e-9 or ny < M.RT_Y0 - M.RT_RING * 2 - 1e-9):
        off += 1
check("a ring that hops off a rim stays on the table", off == 0, off)

both = 0
for k in range(400):
    up = [True] * len(M.CANS)
    hit = M.CAN_AT[(0, 1)]
    cx = M.CANS[hit][2]
    fell = M.can_knock(hit, cx, up, random.Random(k))
    if M.CAN_AT[(0, 0)] in fell and M.CAN_AT[(0, 2)] in fell:
        both += 1
check("a dead-centre hit sometimes takes both neighbours", both > 0, both)

bad = 0
for seed in range(40):
    r = server.Room("MW")
    a, b = r.add_player("A"), r.add_player("B")
    r.switch_game("midway")
    r.settings.update(booth_type="rings")
    r.rng = random.Random(seed)
    r.start()
    g = r.game
    if g.colours[g.jack] not in "br":
        bad += 1
check("the ring jackpot is always a 50 or 80 bottle", bad == 0, bad)

r = server.Room("MW2")
a, b = r.add_player("A"), r.add_player("B")
r.switch_game("midway")
r.start()
g = r.game
g.end_round()
rn = g.round_no
g.act(a, {"type": "next"})
check("one skip isn't enough", g.stage == "between")
g.act(b, {"type": "next"})
check("everyone skipping starts the next booth", g.round_no == rn + 1 and g.stage == "count")

r = server.Room("MW3")
a, b = r.add_player("A"), r.add_player("B")
r.switch_game("midway")
r.settings.update(booth_type="hoops")
r.start()
check("the basketball cabinet is in the view", "sim" in r.game.view(a)["midway"]["geo"])

# #651: spending tickets on a plush bear at the end of Midway Night
r = server.Room("MW4")
a, b = r.add_player("A"), r.add_player("B")
r.switch_game("midway")
r.start()
a.g.tickets = 300
r.phase = "over"
r.act(a, {"type": "buy_prize", "tier": "medium"})
v = r.game.view(a)["midway"]
check("bought medium bear and spent 250 tickets", v["booths"][a.id]["prize"] == "medium" and v["spent"] == 250)
try:
    r.act(a, {"type": "buy_prize", "tier": "small"})
    check("rejects prize when out of tickets", False)
except server.GameError:
    check("rejects prize when out of tickets", True)

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
