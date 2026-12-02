"""A solo player can earn the documented longest unique word bonus (#586)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games.gridhunt import LONGEST_BONUS, value

room = server.Room("TEST")
p = room.add_player("A")
p.unlocked_games = ["gridhunt"]
room.switch_game("gridhunt")
room.start()
g = room.game
g.n = 4
g.tiles = list("PLANAAATAAAAAAAA")
g.star = None
g.all = {"PLANT": False}
p.g.words = ["PLANT"]
g.reveal()
assert p.g.round_pts == value("PLANT") + LONGEST_BONUS
assert g.results["pts"][p.id] == p.g.round_pts
assert g.results["longest"] == [p.id, "PLANT"]
print("Grid Hunt solo longest-word bonus checks passed")
