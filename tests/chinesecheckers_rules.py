#!/usr/bin/env python3
"""Chinese Checkers (#547): the star, steps, hop chains, super hops, goal lock, the anti-blocking win.

    python3 tests/chinesecheckers_rules.py
"""
import os
import random
import sys
from types import SimpleNamespace

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from games import chinesecheckers as C  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


I = C.INDEX
check("121 holes", len(C.CELLS) == 121)
check("six points of 10 holes", [len(C.corner_cells(k, 10)) for k in range(6)] == [10] * 6)
check("quick game uses 6", [len(C.corner_cells(k, 6)) for k in range(6)] == [6] * 6)
check("first point is at the bottom", C.CELLS[C.TIPS[0]] == (-4, 8))

b = [-1] * 121
a, m1, m2 = I[(0, 0)], I[(1, 0)], I[(3, 0)]
b[a] = 0; b[m1] = 1; b[m2] = 1
d = C.destinations(b, a)
check("a hop chain reaches two hops away", d.get(I[(4, 0)]) == [a, I[(2, 0)], I[(4, 0)]], d.get(I[(4, 0)]))
check("steps to empty neighbours", I[(0, 1)] in d and len(d[I[(0, 1)]]) == 2)
check("no landing on a peg", m2 not in d)
b = [-1] * 121
b[a] = 0; b[I[(2, 0)]] = 1
check("classic: no hop from afar", I[(4, 0)] not in C.destinations(b, a))
check("super: hop from afar lands as far beyond", C.destinations(b, a, True).get(I[(4, 0)]) == [a, I[(4, 0)]])
b[I[(3, 0)]] = 1
check("super: blocked when the far side isn't empty", I[(4, 0)] not in C.destinations(b, a, True))


class Room:
    def __init__(self, n):
        self.settings = {"pegs": 10, "hops": "classic"}
        self.players = {f"p{i}": SimpleNamespace(id=f"p{i}", name=f"P{i}", bot="hard", g=SimpleNamespace()) for i in range(n)}
        self.turn = None
        self.phase = "playing"
        self.result = None
        self.log = []

    def add_log(self, text, kind="info", **k): self.log.append(text)
    def begin_turn(self, pid): self.turn = pid
    def contenders(self): return list(self.players.values())
    def advance(self):
        ids = self.game.seats
        self.turn = ids[(ids.index(self.turn) + 1) % len(ids)]
    def finish(self, winner, text): self.result = (winner, text); self.phase = "over"


for n in (2, 3, 4, 5, 6):
    r = Room(n)
    g = C.ChineseCheckers(r); r.game = g
    g.start(list(r.players.values()), random.Random(n))
    targets = [g.target(i) for i in range(n)]
    check(f"{n} players: everyone's goal is the point opposite", all(t == (c + 3) % 6 for t, c in zip(targets, g.corners)))
    check(f"{n} players: 10 pegs each", all(g.board.count(i) == 10 for i in range(n)))

r = Room(2)
g = C.ChineseCheckers(r); r.game = g
g.start(list(r.players.values()), random.Random(1))
p = r.players[r.turn]
seat = g.seat(p)
try:
    g.act(p, {"type": "move", "frm": g.board.index(1 - seat), "to": 60})
    check("can't move a rival's peg", False)
except GameError:
    check("can't move a rival's peg", True)
try:
    g.act(p, {"type": "move", "frm": True, "to": 60})
    check("rejects junk", False)
except GameError:
    check("rejects junk", True)

# goal lock: a peg inside its goal only moves within it
r = Room(2)
g = C.ChineseCheckers(r); r.game = g
g.start(list(r.players.values()), random.Random(1))
g.board = [-1] * 121
goal = g.target_cells(0)
g.board[goal[5]] = 0
check("a peg in its goal stays in it", all(d in goal for d in g.legal(0)[goal[5]]))
# #560: a goal-locked peg can't hop out and back in during one move — every landing stays in the goal
seat = next(s for s in range(2) if 112 in g.target_cells(s))
g.board = [-1] * 121
g.board[112] = seat; g.board[104] = 1 - seat; g.board[105] = 1 - seat
check("free peg could route 112 → 92 → 114", C.destinations(g.board, 112).get(114) == [112, 92, 114])
lock = set(g.target_cells(seat))
paths = g.legal(seat).get(112, {})
check("goal-locked hop chain never leaves the goal (#560)", all(c in lock for p in paths.values() for c in p), paths)

# win: the whole goal filled; a rival's pegs that never left home don't block after the grace moves
g.board = [-1] * 121
for c in goal:
    g.board[c] = 0
check("a full goal wins", g.won(0))
g.board[goal[0]] = 1   # seat 1's home is seat 0's goal
g.moves = [30, 5]
check("a rival peg at home blocks early on", not g.won(0))
g.moves = [30, C.BLOCK_GRACE]
check("but not after the grace moves", g.won(0))

# hard bots finish a two-player race in a sensible number of moves
r = Room(2)
g = C.ChineseCheckers(r); r.game = g
g.start(list(r.players.values()), random.Random(5))
for _ in range(400):
    if r.phase == "over":
        break
    g.bot_turn(r.players[r.turn])
check("hard bots finish a game", r.phase == "over" and max(g.moves) < 60, (r.phase, g.moves))

print("all ok" if not fails else "FAILED")
sys.exit(1 if fails else 0)
