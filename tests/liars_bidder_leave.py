"""A departed bidder's claim is cancelled rather than punishing a correct caller (#578)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games.base import GameError

room = server.Room("TEST")
a, b, c = [room.add_player(n) for n in ("A", "B", "C")]
a.unlocked_games = ["liars"]
room.switch_game("liars")
room.settings["wild"] = False
room.start()
g = room.game
g.bid = [5, 6, a.id]
g.bids = [[5, 6, a.id]]
room.turn = b.id
before = b.g.count
room.leave(a)
assert g.bid is None and not g.bids and room.turn == b.id
try:
    g.act(b, {"type": "liar"})
    raise AssertionError("Calling a cancelled bid was allowed")
except GameError:
    pass
assert b.g.count == before
g.act(b, {"type": "bid", "qty": 1, "face": 2})
assert g.bid[:2] == [1, 2]
print("Liar's Dice departed-bidder checks passed")
