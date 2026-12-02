"""Grab hint costs remain due when points are earned later (#584)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games.wordsearch import HINT_COST

room = server.Room("TEST")
a, b = room.add_player("A"), room.add_player("B")
a.unlocked_games = ["wordsearch"]
room.switch_game("wordsearch")
room.settings.update(mode="grab", rounds=3, assist="on")
room.start()
g = room.game
st = g.st[a.id]
a.g.score = 17  # score earned in previous grids
g.move(a, st, {"type": "hint"})
g.move(a, st, {"type": "hint"})
assert a.g.score == 17
w = next(w for w in g.words if len(w) > 2 * HINT_COST)
g.take(a, st, w, g.where[w])
assert a.g.score == 17 + len(w) - 2 * HINT_COST
assert g.points(a) == len(w) - 2 * HINT_COST
g.reveal()
assert g.gained[a.id] == len(w) - 2 * HINT_COST
assert a.g.score == 17 + g.gained[a.id]
room2 = server.Room("TEST2")
c, d = room2.add_player("C"), room2.add_player("D")
c.unlocked_games = ["wordsearch"]
room2.switch_game("wordsearch")
room2.settings.update(mode="grab", assist="on")
room2.start()
h = room2.game
cs = h.st[c.id]
h.move(c, cs, {"type": "hint"})
w = next(w for w in h.words if len(w) > HINT_COST)
h.take(c, cs, w, h.where[w])
assert c.g.score == len(w) - HINT_COST
print("Word Search Grab hint-cost checks passed")
