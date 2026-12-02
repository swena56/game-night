"""The no-capture limit is visible and explained (#565)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games.oware import QUIET_LIMIT

room = server.Room("TEST")
a, b = room.add_player("A"), room.add_player("B")
a.unlocked_games = ["oware"]
room.switch_game("oware")
room.start()
g = room.game
pits, stores, _ = g.state
g.state = (pits, stores, QUIET_LIMIT - 1)
view = g.view(a)["oware"]
assert view["quiet"] == QUIET_LIMIT - 1 and view["quietLimit"] == QUIET_LIMIT
g.state = (pits, stores, QUIET_LIMIT)
g.end(0)
assert any("80 moves without a capture" in x["text"] for x in room.log)
assert room.phase == "over"
print("Oware no-capture limit checks passed")
