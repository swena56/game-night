"""Auto-foundation moves account for safe cards that fly home along the way (#587)."""
import copy
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server

room = server.Room("TEST")
p = room.add_player("A")
p.unlocked_games = ["freecell"]
room.switch_game("freecell")
room.start()
g = room.game
g.s["automove"] = True
b = {"t": [["2H", "3S"]] + [[] for _ in range(7)], "c": [None] * 4,
     "f": {"S": 2, "H": 1, "D": 0, "C": 0}}
g.boards[p.id] = b
before = copy.deepcopy(b)
g.act(p, {"type": "auto"})
assert b["f"]["S"] == 3 and b["f"]["H"] == 2 and not b["t"][0]
assert g.moves[p.id] == 1
g.act(p, {"type": "undo"})
assert g.boards[p.id] == before
print("FreeCell atomic auto-foundation checks passed")
