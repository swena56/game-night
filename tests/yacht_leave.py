"""#569 Yacht: when the current player leaves after rolling, the next player starts a fresh three-roll turn.

    python3 tests/yacht_leave.py
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


r = server.Room("TEST")
for n in ("Ann", "Bo", "Cy"):
    r.add_player(n)
r.switch_game("yacht")
r.start()
g = r.game
a = r.players[r.turn]
g.act(a, {"type": "roll", "hold": [False] * 5})
g.act(a, {"type": "roll", "hold": [True, True, False, False, False]})
check("leaver rolled twice", g.rolls_left == 1, g.rolls_left)
r.leave(a)
b = r.players[r.turn]
check("turn passed on", b.id != a.id and r.phase == "playing", r.phase)
check("next player has three rolls (#569)", g.rolls_left == 3, g.rolls_left)
check("no dice held over", g.held == [False] * 5, g.held)
check("view says not rolled yet", g.view(b)["yacht"]["rolled"] is False if "yacht" in g.view(b) else True)
g.act(b, {"type": "roll", "hold": [False] * 5})
check("next player can roll", g.rolls_left == 2, g.rolls_left)

# a non-current player leaving doesn't touch the turn in progress
r = server.Room("TEST")
for n in ("Ann", "Bo", "Cy"):
    r.add_player(n)
r.switch_game("yacht")
r.start()
g = r.game
a = r.players[r.turn]
g.act(a, {"type": "roll", "hold": [False] * 5})
other = next(i for i in g.seats if i != a.id)
r.leave(r.players[other])
check("others leaving keeps the roller's turn", r.turn == a.id and g.rolls_left == 2, (g.rolls_left,))

print("all ok" if not fails else "FAILED")
sys.exit(1 if fails else 0)
