"""Domino Run ideas #818–#837 (server side): undo within a turn, everyone-skips between tables, the tower log in
the view, targets spread over the quarters, gate mouths for bots, and forks worth a split.

    python3 tests/domino_ideas.py
"""
import os
import random
import sys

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


def refused(g, p, act):
    try:
        g.act(p, act)
    except GameError as e:
        return str(e)
    return None


r = server.Room("IDEA")
a, b = r.add_player("Ann"), r.add_player("Bo")
r.switch_game("domino")
r.settings.update(tables=2, turns=3)
r.start()
g = r.game
me = r.players[r.turn]
i = g.seat(me)
free = [(x, y) for x in range(g.size) for y in range(g.size) if g.cell_free((x, y))]

# #825 undo
check("nothing to undo at the start of a turn", refused(g, me, {"type": "undo"}) is not None)
g.act(me, {"type": "place", "x": free[0][0], "y": free[0][1], "axis": 0, "kind": "split"})
check("view offers one undo", g.view(me)["domino"]["undo"] == 1)
g.act(me, {"type": "undo"})
check("undo takes the domino back", free[0] not in g.pieces and g.placed == 0)
check("undo gives the split back", g.split[i])
g.act(me, {"type": "place", "x": free[0][0], "y": free[0][1], "axis": 0})
g.act(me, {"type": "place", "x": free[1][0], "y": free[1][1], "axis": 0, "kind": "pirate"})
g.act(me, {"type": "undo"})
check("undo gives the pirate back", g.pirate[i] and free[1] not in g.pieces and free[0] in g.pieces)
g.act(me, {"type": "place", "x": free[1][0], "y": free[1][1], "axis": 0})
g.act(me, {"type": "place", "x": free[2][0], "y": free[2][1], "axis": 0})
check("the third domino ends the turn", r.turn != me.id)
other = r.players[r.turn]
check("the next player can't undo my dominoes", refused(g, other, {"type": "undo"}) is not None and free[2] in g.pieces)

# #828 skip: both have to say so
check("can't skip while building", refused(g, me, {"type": "next"}) is not None)
g.push()
check("the topple logs who hit the tower", len(g.tower_log) == 1)
g.act(me, {"type": "next"})
check("one skip isn't enough", g.stage == "topple" and g.view(me)["domino"]["skip"] == [i])
g.act(other, {"type": "next"})
check("everyone skipping ends the topple", g.stage == "between")
g.act(me, {"type": "next"}); g.act(other, {"type": "next"})
check("everyone skipping the pause brings the next table", g.stage == "build" and g.table_no == 2)
v = g.view(me)["domino"]
check("view carries tower log and hits", v["towerLog"] == g.tower_log and v["towerHits"] == g.tower_hits)

# a bot doesn't hold the skip up
r2 = server.Room("IDE2")
h = r2.add_player("Hu")
r2.switch_game("domino")
bp = r2.add_player("Bot")
bp.bot = "easy"
r2.settings.update(tables=2, turns=3)
r2.start()
g2 = r2.game
g2.push()
g2.act(h, {"type": "next"})
check("with only bots left besides you, your skip is enough", g2.stage == "between")

# #836 targets spread over the quarters
worst = 0
for seed in range(40):
    r3 = server.Room(f"Q{seed}")
    for k in range(4):
        r3.add_player(f"P{k}")
    r3.switch_game("domino")
    r3.start()
    g3 = r3.game
    mid = (g3.size - 1) / 2
    load = [0] * 4
    for c, t in g3.targets.items():
        if t["kind"] != "tower":
            load[(c[0] > mid) + 2 * (c[1] > mid)] += D.TARGETS[t["kind"]]
    worst = max(worst, max(load) - min(load))
check("no quarter of the table is left bare", worst <= 30, f"worst spread {worst}")

# #834 gate mouths
gate = {"kind": "gate", "axis": 0}
along = D.Domino.reach_dist(2, 5, 0, 5, 5, gate)       # pushing east, three squares west of an east-west gate
side = D.Domino.reach_dist(5, 2, 2, 5, 5, gate)        # pushing north, below it: has to turn round to its mouth
check("a gate's mouth is nearer along its axis than from its side", along < side, f"{along} vs {side}")
check("bells use plain distance", D.Domino.reach_dist(2, 5, 0, 5, 5, {"kind": "bell", "axis": 0}) == 3)

# #835 split forks toward two targets
r4 = server.Room("FORK")
p4, q4 = r4.add_player("A"), r4.add_player("B")
r4.switch_game("domino")
r4.start()
g4 = r4.game
g4.starters = [(0, 6, 0, 0), (13 if g4.size > 12 else 11, 0, 4, 1)]
g4.targets = {(5, 3): {"kind": "bell", "axis": 0}, (5, 9): {"kind": "bell", "axis": 0}}
g4.pieces = {}
two = dict(g4.pieces); two[(1, 6)] = {"axis": 0, "kind": "split", "by": 0}
g4.targets = {(5, 3): {"kind": "bell", "axis": 0}, (5, 9): {"kind": "bell", "axis": 0}}
good = g4.fork_value(0, (1, 6), two)
g4.targets = {(5, 3): {"kind": "bell", "axis": 0}}
bad = g4.fork_value(0, (1, 6), two)
check("a split that forks toward two targets is worth more than one that doesn't", good > bad, f"{good} vs {bad}")

# bots still play whole games
random.seed(3)
r5 = server.Room("BOTS")
for k in range(3):
    pp = r5.add_player(f"B{k}"); pp.bot = ["easy", "normal", "hard"][k]
r5.switch_game("domino")
r5.settings.update(tables=1, turns=3)
r5.start()
g5 = r5.game
for _ in range(60):
    if g5.stage != "build":
        break
    g5.bot_turn(r5.players[r5.turn])
check("bots build a whole table", g5.stage == "topple")

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
