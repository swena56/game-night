"""Frozen Pond feedback #1079 (oldest spare hole freezes to make room), #1081 (lure depth), #1091 (smarter bots).

    python3 tests/pond_ideas.py
"""
import json
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import pond as P  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(n=2):
    r = server.Room("TEST")
    ps = [r.add_player(nm) for nm in ("Ann", "Bo", "Cy")[:n]]
    r.switch_game("pond")
    r.start()
    g = r.game
    g.skew += 1.0 - g.T()
    return r, g, ps


def jump(g, t):
    g.skew += t - g.T()


def err(g, p, a):
    try:
        g.act(p, a)
    except GameError as e:
        return str(e)
    return None


# -- #1079 (no fish, so no bites interrupt)
r, g, (a, b) = game()
g.schools = []
for k, (x, y) in enumerate([(-6, 0), (0, 0), (6, 0)]):
    g.act(a, {"type": "drill", "x": x, "y": y})
    jump(g, g.T() + 2.2)
g.act(a, {"type": "drop", "hole": 2})
check("three holes cut", sum(1 for h in g.holes if not h.get("frozen")) == 3)
check("a fourth hole is allowed", err(g, a, {"type": "drill", "x": 0, "y": 6}) is None)
check("the oldest spare hole froze over", g.holes[0].get("frozen") and not g.holes[2].get("frozen"))
check("the line stays where it was", a.g.line.get("h") == 2)
jump(g, g.T() + 2.2)
check("a frozen hole cannot take the line", "frozen" in (err(g, a, {"type": "drop", "hole": 0}) or ""))
check("a frozen hole doesn't block drilling near it", err(g, b, {"type": "drill", "x": -6, "y": 0.5}) is None)
check("frozen holes are in the view", json.loads(json.dumps(g.view(a)))["pond"]["holes"][0]["frozen"] is True)

# -- #1081
sch = [{"kind": "perch", "deep": False, "rate": 1.0, "cx": 0, "cy": 0, "a1": 0, "a2": 0, "b1": 0, "b2": 0, "w1": 0, "w2": 0, "p1": 0, "p2": 0},
       {"kind": "pike", "deep": True, "rate": 1.0, "cx": 0, "cy": 0, "a1": 0, "a2": 0, "b1": 0, "b2": 0, "w1": 0, "w2": 0, "p1": 0, "p2": 0}]
mid, _ = P.bite_rate(sch, 0, 0, 1)
sh, parts_s = P.bite_rate(sch, 0, 0, 1, "shallow")
dp, parts_d = P.bite_rate(sch, 0, 0, 1, "deep")
check("mid depth fishes both layers as before", abs(mid - 2.0) < 1e-9)
check("shallow favours the shallow school", parts_s[0] > parts_s[1], parts_s)
check("deep favours the deep school", parts_d[1] > parts_d[0], parts_d)
r, g, (a, b) = game()
g.schools = []
check("a bad depth is refused", err(g, a, {"type": "depth", "depth": "bottom"}) is not None)
g.act(a, {"type": "drill", "x": 0, "y": 0}); jump(g, g.T() + 2.2); g.act(a, {"type": "drop", "hole": 0})
before = a.g.line.get("since")
jump(g, g.T() + 1)
g.act(a, {"type": "depth", "depth": "deep"})
check("changing depth re-baits the waiting line", a.g.depth == "deep" and a.g.line["since"] != before and a.g.line["st"] == "wait")
check("the angler's depth is in the view", g.view(a)["pond"]["anglers"][a.id]["depth"] == "deep")

# -- #1091: bots play a whole pond, catch fish, and never break the rules
random.seed(4)
r = server.Room("TEST")
h = r.add_player("Hu")
for lv in ("easy", "normal", "hard"):
    r.add_bot(lv)
r.switch_game("pond")
bots = [p for p in r.players.values() if p.bot]
if bots:
    r.start()
    g = r.game
    t = 0.0
    while r.phase == "playing" and t < g.t_end:
        t += 0.25
        jump(g, t)
        if g.bot_ready():
            g.bot_tick()
        g.advance(g.T())
    caught = {p.bot: len(p.g.catches) for p in bots}
    check("bots catch fish over a whole pond", sum(caught.values()) > 5, caught)
    check("bots' depths are valid", all(getattr(p.g, "depth", "mid") in P.DEPTHS for p in bots))
else:
    check("room can add bots", False)

print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
