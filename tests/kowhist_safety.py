"""Knock Out Whist: the play note tells you whether you've dodged the knock-out yet.

    python3 tests/kowhist_safety.py
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
import testkit  # noqa: E402
testkit.seasoned_players()  # these rules play a locked card game (#556)

room = server.Room("TEST")
ps = [room.add_player(f"P{k}") for k in range(3)]
room.switch_game("kowhist")
room.start()
g = room.game
ps.sort(key=lambda p: g.seat(p))
g.stage = "play"
fails = []


def check(name, ok, detail=""):
    print("ok  " if ok else "FAIL", name, detail)
    if not ok:
        fails.append(name)


g.tricks = [0, 1, 0]
g.hands[0] = ["2C", "3C", "4C"]
g.hands[1] = ["2D", "3D", "4D"]
n0 = g.table(ps[0], 0).get("note", "")
n1 = g.table(ps[1], 1).get("note", "")
check("no trick yet", "No trick yet" in n0, n0)
check("safe once won", "Safe" in n1, n1)
g.hands[0] = ["2C"]
check("last card", "Last card" in g.table(ps[0], 0).get("note", ""))
g.stage = "trump"
g.chooser = 0
room.turn = ps[0].id
g.hands[0] = ["AS", "KS", "2H"]
chooser_note = g.table(ps[0], 0)["note"]
check("trump chooser sees private suit counts and high cards", "♠ 2 (A K)" in chooser_note and "♥ 1" in chooser_note, chooser_note)
check("other players do not see chooser's hand summary", "Your new hand" not in g.table(ps[1], 1)["note"])
g.knocked = [False, False, False]
g.size = 3; g.tricks = [2, 1, 0]
g.end_hand()
recap = g.table(ps[0], 0)["handRecap"]
check("hand recap shows tricks, elimination and next chooser", recap["rows"] == [
    {"seat": 0, "tricks": 2, "knocked": False}, {"seat": 1, "tricks": 1, "knocked": False},
    {"seat": 2, "tricks": 0, "knocked": True}] and recap["chooser"] == 0 and recap["nextSize"] == 2)
g.deal()
check("recap remains available through the next setup", g.table(ps[0], 0)["handRecap"] == recap)
sys.exit(1 if fails else 0)
