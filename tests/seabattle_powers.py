"""Sea Battle ⚓ ship powers (on by default): each ship has one power, once a game, gone when the ship is sunk.

    python3 tests/seabattle_powers.py
"""
import os
import pickle
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games.base import GameError  # noqa: E402
from games.seabattle import FLEET, FLEET_BIG  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail and not ok else ''}")
    if not ok:
        fails.append(name)


def battle(**settings):
    """Both fleets lie in rows A, C, E, G, I (and K) from column 1; Ann to fire."""
    r = server.Room("TEST")
    ann, bo = (r.add_player(n) for n in ("Ann", "Bo"))
    r.switch_game("seabattle")
    r.settings.update({"shots": "classic", "timer": 0, **settings})
    r.start()
    g = r.game
    for p in (ann, bo):
        p.g.ships = [{"name": n, "cells": [(2 * i, c) for c in range(size)], "hits": set()}
                     for i, (n, size) in enumerate(g.fleet_spec())]
    g.stage = "firing"
    g.begin(ann)
    return r, g, ann, bo


def refused(g, p, a):
    try:
        g.act(p, a)
    except GameError as e:
        return str(e)
    return None


def state(g, p, key):
    return [x["state"] for x in g.view(p)["sea"]["minePowers"] if x["key"] == key]


r, g, ann, bo = battle()
check("on by default, one power per ship", g.view(ann)["sea"]["powers"]
      and [x["key"] for x in g.view(ann)["sea"]["minePowers"]] == ["scout", "broadside", "rapid", "torpedo", "sonar"])
check("the older extras are put away", g.view(ann)["sea"]["sonar"] == 0 and g.view(ann)["sea"]["torpedo"] == 0)

g.act(ann, {"type": "scout", "dir": "h", "r": 0, "c": 7})
check("scout counts a row", ann.g.scouts == [["h", 0, 5]] and r.turn == bo.id, ann.g.scouts)
check("…and is spent", state(g, ann, "scout") == ["used"])
g.act(bo, {"type": "scout", "dir": "v", "r": 9, "c": 0})
check("scout counts a column", bo.g.scouts == [["v", 0, 5]], bo.g.scouts)
check("a second flight is refused", refused(g, ann, {"type": "scout", "dir": "h", "r": 1, "c": 1}) is not None)

g.act(ann, {"type": "broadside", "r": 0, "c": 0})
check("broadside hits a 2×2 as one shot", ann.g.shots == {(0, 0): "hit", (0, 1): "hit", (1, 0): "miss", (1, 1): "miss"}
      and r.turn == bo.id, ann.g.shots)
g.act(bo, {"type": "broadside", "r": 9, "c": 9})
check("at the far corner the 2×2 moves in", set(bo.g.shots) == {(8, 8), (8, 9), (9, 8), (9, 9)}, bo.g.shots)

g.act(ann, {"type": "rapid"})
check("rapid fire: two extra shots, same turn", g.shots_left == 3 and r.turn == ann.id, g.shots_left)
for c in (7, 8):
    g.act(ann, {"type": "fire", "r": 9, "c": c})
check("still Ann's turn after two of the three", r.turn == ann.id and g.shots_left == 1)
g.act(ann, {"type": "fire", "r": 9, "c": 9})
check("the turn passes after the third", r.turn == bo.id)

g.act(bo, {"type": "torpedo", "r": 6, "c": 1, "dir": "h"})
check("torpedo sinks a submarine", bo.g.shots[(6, 0)] == "sunk")
check("…whose unused power is lost", state(g, ann, "torpedo") == ["lost"])
check("…so Ann can't fire one", refused(g, ann, {"type": "torpedo", "r": 6, "c": 1, "dir": "h"}) is not None)
check("Bo sees Ann's power is lost", [x["state"] for x in g.view(bo)["sea"]["enemyPowers"] if x["key"] == "torpedo"] == ["lost"])
g.act(ann, {"type": "sonar", "r": 8, "c": 1})
check("sonar counts a 3×3", ann.g.scans == [[8, 1, 2]], ann.g.scans)

for shots in ("chain", "salvo"):
    r, g, ann, bo = battle(shots=shots)
    before = g.shots_left
    g.act(ann, {"type": "rapid"})
    g.act(ann, {"type": "fire", "r": 0, "c": 0})
    want = before + 2 - (shots == "salvo")
    check(f"rapid fire with {shots}: a hit leaves {want}", g.shots_left == want and r.turn == ann.id, g.shots_left)

for shots, want in (("salvo", 3), ("classic", 1)):
    r, g, ann, bo = battle(shots=shots)
    g.opening = True
    g.begin(ann)
    check(f"opening turn with {shots}: {want} shot(s), no powers", g.shots_left == want
          and all(refused(g, ann, a) for a in ({"type": "rapid"}, {"type": "sonar", "r": 1, "c": 1})) and g.view(ann)["sea"]["opening"])
    for c in range(want):
        g.act(ann, {"type": "fire", "r": 9, "c": c})
    check("…then the reply is a full turn", r.turn == bo.id and g.shots_left == (5 if shots == "salvo" else 1) and not g.opening)
    g.act(bo, {"type": "sonar", "r": 5, "c": 5})

r, g, ann, bo = battle(size=12)
check("12×12: two sonars", state(g, ann, "sonar") == ["ready", "ready"])
for p, other in ((ann, bo), (ann, bo)):
    g.act(p, {"type": "sonar", "r": 5, "c": 5})
    g.act(other, {"type": "fire", "r": 11, "c": len(other.g.shots)})
check("12×12: both spent, a third is refused", state(g, ann, "sonar") == ["used", "used"]
      and refused(g, ann, {"type": "sonar", "r": 5, "c": 5}) is not None)

r, g, ann, bo = battle(powers=False)
v = g.view(ann)["sea"]
check("off: no powers, one classic sonar", not v["powers"] and v["minePowers"] == [] and v["sonar"] == 1)
check("off: powers are refused", all(refused(g, ann, a) for a in (
    {"type": "rapid"}, {"type": "scout", "dir": "h", "r": 0, "c": 0}, {"type": "broadside", "r": 0, "c": 0})))
check("refusals cost nothing", r.turn == ann.id and not ann.g.shots)

# a game saved before ship powers and volleys: the new fields are missing
r, g, ann, bo = battle(powers=False)
for k in ("powers", "volleys", "volley_no", "lands"):
    g.__dict__.pop(k, None)
r.settings.pop("powers")
for p in (ann, bo):
    for k in ("scouts", "used", "best"):
        p.g.__dict__.pop(k, None)
g.last = [0, 0]
g2 = pickle.loads(pickle.dumps(g.__dict__ | {"room": None, "rng": None, "s": None}))
check("an old save's fields still pickle", g2["last"] == [0, 0])
g.view(ann)
g.act(ann, {"type": "fire", "r": 0, "c": 0})
check("an old save plays on", ann.g.shots == {(0, 0): "hit"} and len(g.view(bo)["sea"]["volleys"]) == 1)

# bots: every level finishes, and normal and hard ones use what they have
for level in ("easy", "normal", "hard"):
    for size, fleet in ((10, FLEET), (12, FLEET_BIG)):
        random.seed(5)
        used = 0
        for _ in range(4):
            r = server.Room("TEST")
            ann, bo = (r.add_player(n) for n in ("Ann", "Bo"))
            r.switch_game("seabattle")
            r.settings.update({"size": size, "timer": 0})
            r.start()
            ann.bot = bo.bot = level
            for _ in range(900):
                if r.phase != "playing":
                    break
                if r.game.bot_ready():
                    r.game.bot_tick()
            check(f"{level} bots finish on {size}×{size}", r.phase == "over")
            used += sum(len(p.g.used) for p in (ann, bo))
        if level != "easy":
            check(f"{level} bots use most of their powers on {size}×{size}", used >= 0.6 * 8 * len(fleet), used)

print("\nall passed" if not fails else f"\n{len(fails)} FAILED: {', '.join(fails)}")
sys.exit(1 if fails else 0)
