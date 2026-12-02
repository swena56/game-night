"""The first horse to cross ends the roll before later jobs (#608)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games.derby import apply

pos = {h: 0 for h in range(1, 7)}
pos[1] = 10
assert apply(pos, [1, 2, 1], (0, 1, 2)) == {**pos, 1: 12}

room = server.Room("TEST")
host = room.add_player("A")
room.add_player("B")
host.unlocked_games = ["derby"]
room.switch_game("derby")
room.settings["races"] = 1
room.start()
g = room.game
p = room.players[room.turn]
g.pos, g.dice = pos.copy(), [1, 2, 1]
g.do_move(p, (0, 1, 2))
assert g.result["pos"][1] == 12 and g.result["pos"][2] == 0
assert g.trail == [[1, 2]] and p.g.pushed[1] == 2 and p.g.pushed[2] == 0
print("Derby finish-line checks passed")
