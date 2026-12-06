"""Wobble Tower #2175 (20 ideas to make it more fun): the bridge and the counterweight, the veto, the two-gust
forecast, co-op to a target height, teams with shared lives, practice, quick games, the daily block order, the calm
hands and weathered-the-storm stars.

    python3 tests/wobble_more_fun.py
"""
import os
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import wobble as W  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(n=2, bots=0, **st):
    r = server.Room("WMF")
    ps = [r.add_player(f"P{k}") for k in range(n)]
    for k in range(bots):
        b = r.add_player(f"B{k}")
        b.bot = "normal"
        ps.append(b)
    r.switch_game("wobble")
    r.settings.update({"mode": "build", **st})   # Pull & Stack is the default (#2535); these test Build
    r.start()
    return r, r.game, ps


def cur(r):
    return r.players[r.turn]


def place(g, r, x, z, rot=0, shape=None):
    if shape:
        g.current = shape
    g.ready_at = 0
    g.rng.gauss = lambda *a: 0.0   # steady hands for the test
    g.act(cur(r), {"type": "place", "x": x, "z": z, "rot": rot})
    if g.phase == "gift" and r.phase == "playing":
        g.act(cur(r), {"type": "gift", "pick": 0})


# --- the bridge spans a gap and carries on its whole deck
tower = [{"id": 1, "s": "cube", "x": -1.25, "z": 0, "y": 0, "r": 0, "sup": [[-1, []]]},
         {"id": 2, "s": "cube", "x": 1.25, "z": 0, "y": 0, "r": 0, "sup": [[-1, []]]}]
tower[0]["sup"] = W.land([], "cube", -1.25, 0, 0)[1]
tower[1]["sup"] = W.land([], "cube", 1.25, 0, 0)[1]
y, sup = W.land(tower, "bridge", 0, 0, 0)
check("a bridge lands on two cubes across a gap", abs(y - 1.0) < 1e-6 and {k for k, _ in sup} == {0, 1}, (y, sup))
bridged = tower + [{"id": 3, "s": "bridge", "x": 0, "z": 0, "y": y, "r": 0, "sup": sup}]
check("...and holds", not W.check(bridged)["fail"])
y2, sup2 = W.land(bridged, "cube", 0, 0, 0)
check("a cube in the middle of the deck rests on the bridge", abs(y2 - 2.0) < 1e-6 and sup2 and sup2[0][0] == 2, (y2, sup2))
m_b = W.centroid("bridge", 0, 0, 0)[0]
check("the bridge is heavier than its footprint", m_b > 2 * 0.5 * 1 * 1.0)
check("the counterweight is heavy", W.centroid("weight", 0, 0, 0)[0] > W.centroid("cube", 0, 0, 0)[0])

# --- tools
r, g, ps = game(2, special=True)
check("special: one veto and one counterweight each", g.vetoes == [1, 1] and g.counters == [1, 1])
i = g.seat(cur(r))
g.act(cur(r), {"type": "counter"})
check("counterweight replaces the block", g.current == "weight" and g.counters[i] == 0)
try:
    g.act(cur(r), {"type": "counter"})
    check("only once", False)
except GameError:
    check("only once", True)
g.act(cur(r), {"type": "veto"})
check("veto draws another", g.vetoes[i] == 0)
r, g, ps = game(2)
try:
    g.act(cur(r), {"type": "veto"})
    check("no tools without the setting", False)
except GameError:
    check("no tools without the setting", True)
bags = [game(2, special=True)[1] for _ in range(4)]
check("special: bridges in the bag", any("bridge" in g.bag + g.next3 + [g.current] for g in bags))

# --- gust forecast
r, g, ps = game(2)
v = g.view(ps[0])["wobble"]
check("two gusts forecast", v["gust"] and v["gust2"] and v["gust2"]["in"] == v["gust"]["in"] + W.GUST_EVERY, (v["gust"], v["gust2"]))
for _ in range(W.GUST_EVERY + 1):
    place(g, r, 0, 0, 0, "slab")
v = g.view(ps[0])["wobble"]
check("forecast rolls on", v["gust"]["in"] >= 0 and v["gust2"]["in"] > v["gust"]["in"], (v["gust"], v["gust2"]))

# --- practice: topple costs nothing
r, g, ps = game(2, play="practice", lives=1)
place(g, r, 2.9, 0, 0, "beam")
check("practice: topple, lives kept", g.towers == 2 and g.lives == [1, 1] and r.phase == "playing", (g.towers, g.lives))
g.act(ps[0], {"type": "done"})
check("practice: done ends it", r.phase == "over")

# --- co-op
r, g, ps = game(2, play="coop", lives=2, gusts="off")
place(g, r, 2.9, 0, 0, "beam")
check("co-op: a topple costs everyone", g.lives == [1, 1])
for _ in range(4):
    place(g, r, 0, 0, 0, "pillar")
check("co-op: reaching the goal height wins together", r.phase == "over" and r.winner is not None, (r.phase, W.height(g.tower)))
r, g, ps = game(2, play="coop", lives=1)
place(g, r, 2.9, 0, 0, "beam")
if g.phase == "ending":   # (#2138 the fall plays out first)
    g.on_timeout()
check("co-op: out of shared lives ends it", r.phase == "over" and r.winner is None)

# --- teams
r, g, ps = game(4, play="teams", lives=1)
i = g.seat(cur(r))
place(g, r, 2.9, 0, 0, "beam")
if g.phase == "ending":   # (#2138 the fall plays out first)
    g.on_timeout()
check("teams: a topple costs the whole team", r.phase == "over" and all(g.lives[k] == 0 for k in range(4) if k % 2 == i % 2)
      and all(g.lives[k] == 1 for k in range(4) if k % 2 != i % 2), g.lives)
check("teams: the other side wins", r.winner == g.seats[1 - i % 2] or r.winner in [g.seats[k] for k in range(4) if k % 2 != i % 2])

# --- quick
r, g, ps = game(2, length="quick", gusts="off")
check("quick: 8 blocks each", g.view(ps[0])["wobble"]["most"] == 16)

# --- daily order
a, b = game(2, order="daily")[1], game(2, order="daily")[1]
check("daily: the same blocks in two rooms", [a.current] + a.next3 == [b.current] + b.next3)

# --- calm hands: on a shaky tower, a block that makes it no shakier earns a star
r, g, ps = game(2, gusts="off")
place(g, r, 1.5, 1.5, 0, "cube")
place(g, r, 1.5, -1.5, 0, "cube")
place(g, r, 0, 0, 0, "cube")
place(g, r, 0.3, 0, 0, "cube")            # leans: margin about 0.2
m0 = W.check(g.tower)["margin"]
i = g.seat(cur(r))
s0 = g.stars[i]
place(g, r, -1.5, 1.5, 0, "cube")         # out on the plinth: no shakier
check("calm hands: +1 star on a shaky tower", m0 < 0.3 and g.calm[i] == 1 and g.stars[i] >= s0 + 1, (m0, g.calm, g.stars))

# --- bots play every new mode
for st in ({"special": True}, {"play": "teams"}, {"play": "coop"}, {"length": "quick", "order": "daily"}):
    r, g, ps = game(0, bots=4 if st.get("play") == "teams" else 3, **st)
    err = None
    try:
        for _ in range(300):
            if r.phase != "playing":
                break
            g.ready_at = 0
            r.bot_at = 0
            g.bot_tick() if hasattr(g, "bot_tick") else g.bot_turn(cur(r))
    except Exception as e:  # noqa: BLE001
        err = repr(e)
    check(f"bots run {st}", err is None, err or f"{r.phase} after {g.places} places")

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
