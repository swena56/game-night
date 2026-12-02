"""The next bomb follows the exploded player's seat if they leave during the pause (#575)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server

room = server.Room("TEST")
a, b, c, d = [room.add_player(n) for n in "ABCD"]
a.unlocked_games = ["wordbomb"]
room.switch_game("wordbomb")
room.start()
g = room.game
g.explode(b)
assert g.stage == "boom"
room.leave(b)
g.on_timeout()
assert room.turn == c.id and g.stage == "lit"

g.explode(c)
room.leave(c)
g.on_timeout()
assert room.turn == d.id
print("Word Bomb explosion-departure checks passed")
