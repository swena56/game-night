"""Zero floods leave flagged squares closed, including incorrect flags (#590)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games.base import GameError
from games.minesweeper import counts

room = server.Room("TEST")
p = room.add_player("A")
p.unlocked_games = ["minesweeper"]
room.switch_game("minesweeper")
room.start()
g = room.game
st = g.st[p.id]
g.mine = [0] * (g.n * g.n)
g.mine[-1] = 1
g.cnt = counts(g.mine, g.nb)
st["o"] = [0] * len(g.mine)
st["f"] = [0] * len(g.mine)
st["f"][1] = 1
g.open(st, 0)
assert st["o"][1] == 0 and st["f"][1] == 1
assert st["o"][2] == 1  # the flood can reach beyond a flag by another route
try:
    g.open(st, 1)
    raise AssertionError("Flagged square opened directly")
except GameError:
    pass
st["f"][1] = 0
g.open(st, 1)
assert st["o"][1] == 1
print("Minesweeper flag-preserving flood checks passed")
