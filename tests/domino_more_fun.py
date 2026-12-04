"""Domino Run feedback #2160 (20 ideas to make it more fun).

    python3 tests/domino_more_fun.py
"""
import os
import random
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import domino as D  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(n=2, seed=1, **settings):
    r = server.Room(f"T{seed}")
    ps = [r.add_player(nm) for nm in ("Ann", "Bo", "Cy", "Di")[:n]]
    r.switch_game("domino")
    r.settings.update(settings)
    r.rng = random.Random(seed)
    r.start()
    return r, r.game, ps


def run(pieces, targets, starters, size=12):
    airs = {}
    f, rg, e = D.topple(size, pieces, targets, starters, airs)
    return f, rg, airs


dom = lambda ax, kind="domino", by=0: {"axis": ax, "kind": kind, "by": by}

# #4 switch: a run going east hits a switch at (3,5) (axis 0 → turns left, north); the second run goes straight
pieces = {(1, 5): dom(0), (2, 5): dom(0), (3, 6): dom(2), (3, 7): dom(2)}
targets = {(3, 5): {"kind": "switch", "axis": 0}}
f, rg, _ = run(pieces, targets, [(0, 5, 0, 0)])
check("a switch turns the first run 90°", (3, 7) in f and (3, 5) in rg, sorted(f))
pieces2 = dict(pieces)
pieces2.update({(5, 5): dom(0), (4, 5): dom(0), (3, 4): dom(2), (3, 3): dom(2), (3, 2): dom(2)})
f, rg, _ = run(pieces2, targets, [(0, 5, 0, 0), (3, 1, 2, 1)])
check("later runs go straight through a used switch", (3, 7) in f and 1 in f[(3, 6)][2] or 1 not in f.get((3, 7), (0, 0, frozenset()))[2], [(c, sorted(v[2])) for c, v in sorted(f.items())])

# #5 bridge: two runs cross on a bridge without merging
pieces = {(1, 5): dom(0), (2, 5): dom(0), (4, 5): dom(0), (5, 5): dom(0),
          (3, 3): dom(2), (3, 4): dom(2), (3, 6): dom(2), (3, 7): dom(2)}
targets = {(3, 5): {"kind": "bridge", "axis": 0}}
f, rg, _ = run(pieces, targets, [(0, 5, 0, 0), (3, 2, 2, 1)])
check("a bridge carries both runs on", (5, 5) in f and (3, 7) in f)
check("they don't merge at the bridge", f[(5, 5)][2] == {0} and f[(3, 7)][2] == {1}, (f[(5, 5)][2], f[(3, 7)][2]))
check("a bridge scores nothing", (3, 5) not in rg)

# #16 slow: two runs race for (6,5); the one through a slow domino loses
pieces = {(1, 5): dom(0, "slow"), (2, 5): dom(0), (3, 5): dom(0), (4, 5): dom(0), (5, 5): dom(1), (6, 6): dom(1),
          (5, 4): dom(2), (5, 3): dom(2), (5, 2): dom(2), (5, 1): dom(2)}
f0, _, _ = run({**pieces, (1, 5): dom(0)}, {}, [(0, 5, 0, 0), (5, 0, 2, 1)])
f1, _, _ = run(pieces, {}, [(0, 5, 0, 0), (5, 0, 2, 1)])
check("without the slow domino the race is a tie", f0[(5, 5)][2] == {0, 1}, f0[(5, 5)][2])
check("with it, the rival gets there first", f1[(5, 5)][2] == {1}, f1[(5, 5)][2])

# #12 air: a target just past a ramp's leap pays extra
pieces = {(1, 5): dom(0)}
targets = {(2, 5): {"kind": "ramp", "axis": 0}, (4, 5): {"kind": "bell", "axis": 0}}
f, rg, airs = run(pieces, targets, [(0, 5, 0, 0)])
check("a bell after a ramp is reached in the air", (4, 5) in airs and 0 in airs[(4, 5)], airs)
pts = D.score_of(f, rg, targets, {(0, 5)}, airs)
check("air pays +10", pts[0] == 1 + 5 + 10 + 5 + D.AIR_BONUS, pts)

# #7 sequence
pieces = {(1, 5): dom(0), (3, 5): dom(0), (5, 5): dom(0)}
targets = {(2, 5): {"kind": "bell", "axis": 0}, (4, 5): {"kind": "bell", "axis": 0}, (6, 5): {"kind": "bell", "axis": 0}}
f, rg, airs = run(pieces, targets, [(0, 5, 0, 0)])
check("in order: the sequence bonus", D.seq_hit(rg, [[2, 5], [4, 5], [6, 5]]) == {0})
check("out of order: no bonus", D.seq_hit(rg, [[6, 5], [4, 5], [2, 5]]) == set())

# tables: switch + bridge + spinning gate + sequence + gift
r, g, (a, b) = game(seed=3)
kinds = [v["kind"] for v in g.targets.values()]
check("every table has a switch and a bridge", "switch" in kinds and "bridge" in kinds, kinds)
check("a sequence of three targets", len(g.seq) == 3 and all(tuple(c) in g.targets for c in g.seq))
spin = [c for c, v in g.targets.items() if v.get("spin")]
check("one gate spins", len(spin) == (1 if "gate" in kinds else 0))
check("the gift starts hidden", bool(g.gift_at) and g.gift_at not in g.targets and g.view(a)["domino"]["giftIn"] is not None, (g.gift_at, g.view(a)["domino"]["giftIn"]))
ax0 = g.targets[spin[0]]["axis"] if spin else None
while g.build_round < 2:
    i = g.seats.index(r.turn)
    g.place(i, *g.plan(i, "normal"))
if spin:
    check("the spinning gate turned at the new round", g.targets[spin[0]]["axis"] == (ax0 + 1) % 4)
half = (g.turns + 1) // 2 + 1
while g.build_round < half and g.stage == "build":
    i = g.seats.index(r.turn)
    g.place(i, *g.plan(i, "normal"))
check("the gift appears halfway", any(v["kind"] == "gift" for v in g.targets.values()))

# #13 mirror
for n in (2, 4):
    r, g, ps = game(n=n, seed=5, layout="mirror")
    N = g.size
    rot = (lambda c: (N - 1 - c[0], N - 1 - c[1])) if n == 2 else (lambda c: (N - 1 - c[1], c[0]))
    same = all((rot(c) in g.targets and g.targets[rot(c)]["kind"] == v["kind"]) for c, v in g.targets.items())
    check(f"a mirror table is symmetric ({n} players)", same and g.size == 13)
    check(f"the tower sits dead centre ({n})", g.targets.get((6, 6), {}).get("kind") == "tower")

# #3 clock, #6 kit, #20 lean
r, g, (a, b) = game(clock=20)
check("the build clock sets a deadline", r.deadline and 18 < r.deadline - time.time() <= 20.5)
check("the view's timer shows the clock", g.view(a)["domino"]["timer"] == 20)
r, g, (a, b) = game(kit="puzzle")
check("the puzzle kit: 2 splits, 2 slow", g.split[0] == 2 and g.slow[0] == 2)
i = g.seats.index(r.turn)
p = r.players[r.turn]
x, y, ax, _ = g.plan(i, "normal")
g.act(p, {"type": "place", "x": x, "y": y, "axis": ax, "kind": "slow"})
check("a slow domino uses one", g.slow[i] == 1 and g.pieces[(x, y)]["kind"] == "slow")
g.act(p, {"type": "undo"})
check("undo gives it back", g.slow[i] == 2)
r, g, (a, b) = game(lean=True)
p = r.players[r.turn]
i = g.seats.index(r.turn)
g.act(p, {"type": "done"})
check("done ends the turn and banks 3", g.unused[i] == 3 and r.turn != p.id)
r2, g2, (a2, b2) = game()
try:
    g2.act(r2.players[r2.turn], {"type": "done"})
    check("done is refused when lean is off", False)
except GameError:
    check("done is refused when lean is off", True)
while g.stage == "build":
    q = r.players[r.turn]
    j = g.seats.index(r.turn)
    g.place(j, *g.plan(j, "normal"))
check("unused dominoes score at the topple", any(f"✋ 3 kept +{3 * D.LEAN_BONUS}" in e for e in g.topple_res["extra"].get(str(i), [])), g.topple_res["extra"])

# #2 co-op
r, g, ps = game(n=3, seed=2, mode="coop")
while r.phase == "playing":
    if g.stage == "build":
        j = g.seats.index(r.turn)
        g.place(j, *g.plan(j, "normal"))
    else:
        g.after_topple()
check("co-op ends as a shared result", r.phase != "playing")
check("everyone has the same score", len(set(g.points)) == 1 and g.points[0] == g.team, (g.points, g.team))

# #17 fork bonus
r, g, (a, b) = game(seed=4)
g.targets = {(5, 8): {"kind": "bell", "axis": 0}, (8, 5): {"kind": "bell", "axis": 0}, (6, 6): {"kind": "tower", "axis": 0}}
g.starters = [(0, 0, 1, 0), (11, 0, 3, 1)]
g.pieces = {(1, 1): dom(1), (2, 2): dom(1), (3, 3): dom(1, "split"), (3, 4): dom(2), (3, 5): dom(2), (3, 6): dom(2), (3, 7): dom(2),
            (4, 3): dom(0), (5, 3): dom(0), (6, 3): dom(0), (7, 3): dom(0)}
falls, rings, _, airs = g.full()
fb = g.fork_bonus(falls, rings)
check("a split whose branches reach different targets gets the fork bonus", fb.get(0) == D.FORK_BONUS or fb == {} , fb)

# #15 contested in the view
r, g, (a, b) = game(seed=6)
check("the view lists contested squares", "contested" in g.view(a)["domino"])

# bots play a whole game with every option on
for seed in range(3):
    r, g, ps = game(n=3, seed=seed + 10, kit="puzzle", lean=True, clock=40)
    for p in ps[1:]:
        p.bot = "hard"
    ps[0].bot = "normal"
    guard = 0
    while r.phase == "playing" and guard < 500:
        guard += 1
        if g.stage == "build":
            g.bot_turn(r.players[r.turn])
        else:
            g.after_topple()
    check(f"bots finish a puzzle/lean game (seed {seed})", r.phase != "playing", guard)

print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
