"""A rejected move to a full free cell does not disqualify Cold cells (#588)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games.base import GameError

room = server.Room("TEST")
p = room.add_player("A")
p.unlocked_games = ["freecell"]
room.switch_game("freecell")
room.start()
g = room.game
b = g.boards[p.id]
b["c"] = ["2C", "3C", "4C", "5C"]
b["t"][0] = ["KH"]
try:
    g.do(p, {"type": "move", "src": "t0", "dst": "c"})
    raise AssertionError("Full free cells accepted a move")
except GameError:
    pass
assert p.id not in g.cell_used and b["t"][0] == ["KH"]
b["c"][0] = None
g.do(p, {"type": "move", "src": "t0", "dst": "c"})
assert p.id in g.cell_used and b["c"][0] == "KH"
print("FreeCell badge checks passed")
