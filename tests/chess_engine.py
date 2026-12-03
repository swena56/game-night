"""Chess ideas #811–#814: a paused clock stands still, same-colour bishops are a dead draw, the bot counts a trade
to the end (quiescence), Three-check counts inside the search, and the browser gets the moves played (#808).

    python3 tests/chess_engine.py
"""
import os
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import chess  # noqa: E402
from games.chess import Pos, insufficient, search, quiesce, MATE  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def board(pieces):
    b = [[None] * 8 for _ in range(8)]
    for sq, p in pieces.items():
        b[8 - int(sq[1])]["abcdefgh".index(sq[0])] = p
    return b


# #812
check("#812 K+B v K+B, bishops on one colour: draw", insufficient(board({"e1": "wK", "e8": "bK", "c1": "wB", "f8": "bB"})))
check("#812 K+B v K+B, bishops on both colours: play on", not insufficient(board({"e1": "wK", "e8": "bK", "c1": "wB", "c8": "bB"})))
check("#812 K+N+N v K still playable", not insufficient(board({"e1": "wK", "e8": "bK", "b1": "wN", "g1": "wN"})))
check("#812 K+N v K draw (unchanged)", insufficient(board({"e1": "wK", "e8": "bK", "b1": "wN"})))

# #813: white queen can take a pawn defended by a pawn; a depth-1 search without quiescence likes it, with it, not
b = board({"e1": "wK", "e8": "bK", "d1": "wQ", "d5": "bP", "e6": "bP"})
pos = Pos(b, "w", set(), None, 0)
qxd5 = (7, 3, 3, 3, None)
n, _ = chess.apply(pos, qxd5)
far = time.time() + 5
plain = -search(n, 0, -MATE * 2, MATE * 2, far, quiet=False)
deep = -search(n, 0, -MATE * 2, MATE * 2, far)
check("#813 quiescence sees the recapture", plain > 0 > deep, (plain, deep))

# #814: in Three-check with two checks given, a move that checks is worth a win inside the search
pos = Pos(board({"e1": "wK", "e8": "bK", "a1": "wR"}), "w", set(), None, 0)
v = search(pos, 1, -MATE * 2, MATE * 2, far, checks={"w": 2, "b": 0})
check("#814 the search sees the third check", v >= MATE // 2, v)

# #811: the clock stands still while the room is paused
r = server.Room("TEST")
for nm in ("Ann", "Bo"):
    r.add_player(nm)
r.switch_game("chess"); r.settings["clock"] = 180; r.start()
g = r.game
mover = r.turn
r.paused = time.time() - 30
g.turn_at = r.paused - 5
check("#811 a paused clock stands still", abs(g.left(mover) - 175) < 0.5, g.left(mover))
r.paused = 0

# #808: the view carries the moves played
r = server.Room("TEST")
for nm in ("Ann", "Bo"):
    r.add_player(nm)
r.switch_game("chess"); r.start()
g = r.game
p = r.players[r.turn]
g.act(p, {"type": "move", "move": [6, 4, 4, 4, None]})
check("#808 the moves played reach the browser", g.view(p)["chess"]["played"] == [[6, 4, 4, 4, None]])

print("all ok" if not fails else "FAILED")
sys.exit(1 if fails else 0)
