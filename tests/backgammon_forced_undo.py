"""Backgammon: #710 undo takes back one checker (or the whole turn with all), #709 the Forced turns option plays
a turn with only one possible outcome by itself and passes a turn with no move.

    python3 tests/backgammon_forced_undo.py
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import backgammon as bg  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def table(**settings):
    r = server.Room("TEST")
    ann, bo = (r.add_player(n) for n in ("Ann", "Bo"))
    r.switch_game("backgammon")
    r.settings.update(settings)
    r.start()
    g = r.game
    p = r.players[r.turn]
    return r, g, p


r, g, p = table()
start = g.pos
moves = list(g.legal())
g.act(p, {"type": "move", "from": moves[0][0], "to": moves[0][1]})
after_one = g.pos
g.act(p, {"type": "move", "from": g.legal()[0][0], "to": g.legal()[0][1]})
g.act(p, {"type": "undo"})
check("undo takes back only the last checker", g.pos == after_one and len(g.turn_moves) == 1 and len(g.dice) == len(g.rolled) - 1)
g.act(p, {"type": "undo", "all": True})
check("undo all takes back the turn", g.pos == start and not g.turn_moves and g.dice == g.rolled)

# a position with no legal move: White on the bar, Black holds every entry point
r, g, p = table(autoend=True)
side = g.turn_side
pos = [0] * 28
if side == bg.WHITE:
    pos[25] = 1                       # White on the bar, entering on 19-24…
    for i in range(19, 25):
        pos[i] = -2                   # …all held by Black
    pos[1] = -3
    pos[6] = 14
else:
    pos[26] = 1                       # Black on the bar, entering on 1-6…
    for i in range(1, 7):
        pos[i] = 2                    # …all held by White
    pos[24] = 3
    pos[19] = -14
g.pos = tuple(pos)
g.rolled, g.dice = [], []
g.act(p, {"type": "roll"})
check("forced turns: no move passes the turn by itself", r.turn != p.id, (g.rolled, r.turn == p.id))

r, g, p = table()
check("option off by default", not g.s.get("autoend"))

# #714: bots weigh the bar and primes, not only pips: same pips, but two checkers on the bar against a
# closed board is a drop
r, g, p = table()
base = [0] * 28
for i in range(19, 25):
    base[i] = -2            # Black's closed board (on White's entry points)
base[6], base[8] = 5, 8     # White
base[25] = 2                # White on the bar
base[1] = -3
g.pos = tuple(base)
heavy = g.cube_load(bg.WHITE)
check("checkers on the bar against a closed board weigh heavily", heavy > bg.pips(g.pos, bg.WHITE) + 40, (heavy, bg.pips(g.pos, bg.WHITE)))
check("so a hard bot drops a double there", g.cube_call(bg.WHITE, "hard", True) is False)

print("all ok" if not fails else "FAILED")
sys.exit(1 if fails else 0)
