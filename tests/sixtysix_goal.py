"""Sixty-Six: the play note says how far you are from 66, or that a held marriage wins on the next trick.

    python3 tests/sixtysix_goal.py
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
import testkit  # noqa: E402
testkit.seasoned_players()  # these rules play a locked card game (#556)

room = server.Room("TEST")
ps = [room.add_player(f"P{k}") for k in range(2)]
room.switch_game("sixtysix")
room.start()
g = room.game
p = next(x for x in ps if x.id == room.turn)
i = g.seat(p)
g.stage = "play"
fails = []


def note():
    return g.table(p, i).get("note", "")


g.points[i], g.held[i] = 30, 0
n = note()
print(n)
if "36 to 66" not in n:
    fails.append("far")
g.points[i], g.held[i] = 50, 20
n = note()
print(n)
if "reach 66" not in n:
    fails.append("held")
g.stock = []; g.closed = None; g.trump = "S"
g.trick = [[1 - i, "QH"]]; g.hands[i] = ["AH", "JH", "AS"]
n = note()
if "beat Q♥" not in n or "A♥ (11 points)" not in n or "J♥" in n:
    fails.append("must beat")
g.hands[i] = ["JH", "AS"]
if "cannot beat" not in note() or "J♥ (2 points)" not in note():
    fails.append("follow without beating")
g.hands[i] = ["AS", "AC"]
if "must play a trump" not in note() or "A♣" in note():
    fails.append("must trump")
other = next(x for x in ps if x.id != p.id)
if "note" in g.table(other, g.seat(other)):
    fails.append("private cue")
if "Stock exhausted" not in g.table(other, g.seat(other))["scores"]["hint"]:
    fails.append("public phase")
print("FAIL" if fails else "ok", fails)
sys.exit(1 if fails else 0)
