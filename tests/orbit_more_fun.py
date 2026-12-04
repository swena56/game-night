"""Orbit Golf #2181 (20 ideas to make it more fun): gravity assists and their bonus, the black-hole shield, practice
(no stroke cap, set your own gravity), the daily course, penalty strokes on the card.

    python3 tests/orbit_more_fun.py
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import orbit as O  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def hole(**kw):
    h = {"planets": [], "blacks": [], "rocks": [], "worms": [], "cup": (0.0, 99.0), "feature": "twin"}
    h.update(kw)
    return h


def game(n=2, **settings):
    r = server.Room("OMF")
    ps = [r.add_player(nm) for nm in ("Ann", "Bo", "Cy", "Di")[:n]]
    r.switch_game("orbit")
    r.settings.update(settings)
    r.start()
    return r, r.game, ps


# --- a gravity assist: a fast pass close by a big planet swings the probe round
found = None
for ang10 in range(-300, 301, 15):
    for pw in (0.55, 0.65, 0.75, 0.85, 0.95):
        _, ev, res, _ = O.simulate(hole(planets=[(3.0, -10.0, 2.2, 0)]), O.TEE, ang10 / 10, pw)
        if any(e[1] == "assist" for e in ev) and not any(e[1] == "bump" for e in ev):
            found = (ang10 / 10, pw)
            break
    if found:
        break
check("some launch past a planet counts as an assist", found is not None, found)
_, ev, _, _ = O.simulate(hole(), O.TEE, 0, 0.6)
check("open space: no assist", not any(e[1] == "assist" for e in ev))

# --- gravity scale
_, _, _, e1 = O.simulate(hole(planets=[(4.0, -6.0, 2.0, 0)]), O.TEE, 0, 0.6)
_, _, _, e2 = O.simulate(hole(planets=[(4.0, -6.0, 2.0, 0)], gk=1.5), O.TEE, 0, 0.6)
check("stronger gravity bends it more", e2[0] > e1[0], (e1, e2))

# --- shield
bh = hole(blacks=[(0.0, -14.0)])
_, ev, res, _ = O.simulate(bh, O.TEE, 0, 0.6)
check("unshielded: swallowed", res == "black")
_, ev, res, _ = O.simulate(bh, O.TEE, 0, 0.6, shield=True)
check("shielded: thrown back out", res != "black" and any(e[1] == "shield" for e in ev), res)
r, g, ps = game()
g.hole.update(planets=[], rocks=[], worms=[], comets=[], stars=[], blacks=[(0.0, -14.0)])
i = g.seats.index(r.turn)
g.ready_at = 0
g.act(r.players[r.turn], {"type": "launch", "angle": 0, "power": 0.6, "shield": True})
check("the shield is spent when it saves", g.shields[i] == 0 and g.strokes[i] == 1, (g.shields, g.strokes))
j = g.seats.index(r.turn)
if j == i:
    g.ready_at = 0
    try:
        g.act(r.players[r.turn], {"type": "launch", "angle": 0, "power": 0.6, "shield": True})
        check("...and only once", False)
    except GameError:
        check("...and only once", True)
else:
    g.shields[j] = 0
    g.ready_at = 0
    try:
        g.act(r.players[r.turn], {"type": "launch", "angle": 0, "power": 0.6, "shield": True})
        check("...and only once", False)
    except GameError:
        check("...and only once", True)

# --- penalties on the card
r, g, ps = game()
g.hole.update(planets=[], rocks=[], worms=[], comets=[], stars=[], blacks=[(0.0, -14.0)])
i = g.seats.index(r.turn)
g.ready_at = 0
g.act(r.players[r.turn], {"type": "launch", "angle": 0, "power": 0.6})
check("a black hole: +1 stroke, kept as a penalty", g.pen_now[i] == 1 and g.strokes[i] == 2)
g.end_hole(0)
check("penalties go on the card", g.pens[i][-1] == 1 and g.view(ps[0])["orbit"]["pens"][i] == [1])

# --- practice
r, g, ps = game(mode="practice")
g.act(r.players[r.turn], {"type": "tune", "gravity": 1.5})
check("practice: tune gravity", g.hole["gk"] == 1.5 and g.view(ps[0])["orbit"]["geo"]["mass"] == O.MASS_K * 1.5)
i = g.seats.index(r.turn)
g.strokes[i] = O.MAX_STROKES + 2
g.hole.update(planets=[], rocks=[], worms=[], comets=[], stars=[], blacks=[])
g.ready_at = 0
g.act(r.players[r.turn], {"type": "launch", "angle": 0, "power": 0.3})
check("practice: no stroke limit", not g.done[i])
try:
    g.act(r.players[r.turn], {"type": "tune", "gravity": 7})
    check("bad gravity refused", False)
except GameError:
    check("bad gravity refused", True)
g.act(ps[0], {"type": "done"})
check("practice: done ends it", r.phase == "over")
r, g, ps = game()
try:
    g.act(r.players[r.turn], {"type": "tune", "gravity": 1.0})
    check("tune only in practice", False)
except GameError:
    check("tune only in practice", True)

# --- daily
a, b = game(daily=True)[1], game(daily=True)[1]
check("daily: the same holes in two rooms", a.features == b.features and a.hole["cup"] == b.hole["cup"] and a.day)

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
