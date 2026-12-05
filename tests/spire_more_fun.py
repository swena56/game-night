"""Spire Siege #2163 (20 ideas to make it more fun): modes, picked targets, delay upgrade, attack bonuses, the
biggest-clear record, the obstacle ring.

    python3 tests/spire_more_fun.py
"""
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import spire as SP  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(n=3, seed=1, **st):
    r = server.Room(f"SP{seed}")
    ps = [r.add_player(nm) for nm in ("Ann", "Bo", "Cy")[:n]]
    r.switch_game("spire")
    r.settings.update(st)
    r.rng = random.Random(seed)
    r.start()
    r.push_fast = lambda d: None
    return r, r.game, ps


def junk(p):
    return [e for e in p.g.events if e["kind"] == "junk"]


r, g, (a, b, c) = game(aim="choose")
g.act(a, {"type": "target", "pid": c.id})
g.act(a, {"type": "clear", "rings": 2, "combo": 1, "powers": []})
check("🎯 junk goes to the rival you picked", junk(c) and not junk(b))
try:
    g.act(a, {"type": "target", "pid": a.id})
    check("you can't target yourself", False)
except GameError:
    check("you can't target yourself", True)
r, g, (a, b, c) = game(aim="random")
try:
    g.act(a, {"type": "target", "pid": b.id})
    check("picking a target needs the setting", False)
except GameError:
    check("picking a target needs the setting", True)

r, g, (a, b) = game(n=2)
g.act(a, {"type": "clear", "rings": 2, "combo": 1, "powers": [], "held": True, "seam": True})
check("hold clear + seam clear add one junk each", junk(b)[-1]["n"] == SP.attack_for(2, 1) + 2, junk(b))
g.act(a, {"type": "clear", "rings": 2, "combo": 1, "powers": [], "gold": True})
check("the golden floor doubles the junk", junk(b)[-1]["n"] == 2 * SP.attack_for(2, 1), junk(b))
a.g.upgrade_tokens = 1
g.act(a, {"type": "upgrade", "choice": "delay"})
check("the delay upgrade spends a token", a.g.upgrade_tokens == 0)

before = "j" * 11 + "." + "." * (SP.W * (SP.H - 1))
g.act(a, {"type": "clear", "rings": 3, "combo": 2, "powers": [], "before": before, "cells": [[11, 0]], "kind": "w"})
g.act(b, {"type": "clear", "rings": 1, "combo": 1, "powers": [], "before": before, "cells": [[11, 0]], "kind": "w"})
check("the biggest clear is kept", g.best_chain["pid"] == a.id and g.best_chain["size"] == 6)
check("…and shown after the game only", g.view(a)["spire"]["best"] is None)

r, g, ps = game(n=2, mode="coop")
for p in ps:
    g.act(p, {"type": "clear", "rings": 3, "combo": 1, "powers": []})
check("co-op: no junk between partners", not junk(ps[0]) and not junk(ps[1]))
while r.phase == "playing":
    g.act(ps[0], {"type": "clear", "rings": 4, "combo": 1, "powers": []})
check("co-op: the shared target wins together", r.winner is None and r.phase == "over")

r, g, (a, b) = game(n=2, mode="marathon")
a.g.rings = 5
g.act(a, {"type": "topout"})
check("marathon: a fall rebuilds, −3 rings, no knock-out", not a.eliminated and a.g.rings == 2 and a.g.events[-1]["kind"] == "reset")
g.act(a, {"type": "clear", "rings": 4, "combo": 1, "powers": []})
g.act(a, {"type": "clear", "rings": 4, "combo": 1, "powers": []})
check("marathon goals count up", a.g.goal_i == 1)
g.on_timeout()
check("marathon ends on the clock", r.phase == "over")

r, g, (a,) = game(n=1, mode="puzzle")
check("puzzle: a preset tower", a.g.rows.count("j") > 0 and g.view(a)["spire"]["puzzle"]["pieces"] > 0)
try:
    g.act(a, {"type": "solved"})
    check("solved needs the rings", False)
except GameError:
    check("solved needs the rings", True)
g.act(a, {"type": "clear", "rings": g.puzzle["goal"], "combo": 1, "powers": []})
g.act(a, {"type": "solved"})
check("puzzle solved wins", r.phase == "over" and r.winner == a.id)

r, g, (a, b) = game(n=2, obstacle=True, board="tower")   # the ring needs the wrapping tower (flat is the default, #2443)
check("the obstacle ring starts on the tower", "q" in a.g.rows)
for seed in range(2):
    r, g, ps = game(n=3, seed=seed + 5, mode="marathon", obstacle=True)
    for p in ps:
        p.bot = "hard"
    import time as _t
    for _ in range(200):
        now = _t.time() + 100
        for o in r.contenders():
            if r.phase == "playing":
                g.bot_step(o, now)
    check(f"bots play a marathon with the obstacle ring (seed {seed})", r.phase == "playing" and sum(p.g.rings for p in ps) > 0, [p.g.rings for p in ps])
print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
