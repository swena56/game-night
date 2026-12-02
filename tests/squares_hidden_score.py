"""A hidden current-roll square does not leak through scores or announcements (#601)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server

room = server.Room("TEST")
a, b = room.add_player("A"), room.add_player("B")
a.unlocked_games = ["squares"]
room.switch_game("squares")
room.start()
g = room.game
a.g.grid[:4] = [1, 1, 1, 0]
g.dice = [1]
before = len(room.log)
g.act(a, {"type": "place", "cell": 3})
view = g.view(b)["squares"]
assert view["rivals"][a.id][3] == 0 and view["scores"][a.id] == 0
assert g.meta(a) == "0 pts" and a.g.score == 0
assert not any("completes a line" in e["text"] for e in room.log[before:])
g.act(b, {"type": "place", "cell": 0})
view = g.view(b)["squares"]
assert view["rivals"][a.id][3] == 1 and view["scores"][a.id] == 20
assert any("completes a line: +20" in e["text"] for e in room.log[before:])
print("Dice Squares hidden-score checks passed")
