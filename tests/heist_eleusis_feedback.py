"""Cash out only in Endless; one Eleusis rule attempt per player (#609–610)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games.base import GameError
from games.eleusis import RULE


def setup(gid, n=3):
    room = server.Room("TEST")
    players = [room.add_player(f"P{i}") for i in range(n)]
    players[0].unlocked_games = [gid]
    room.switch_game(gid)
    return room, players


room, players = setup("heist")
room.settings["rounds"] = -1
room.start()
try:
    room.game.act(players[0], {"type": "cashout"})
    raise AssertionError("Last Thief Standing allowed cash out")
except GameError:
    pass
assert room.phase == "playing"
room, players = setup("heist")
room.settings["rounds"] = 0
room.start()
room.game.act(players[0], {"type": "cashout"})
assert room.phase == "over"

room, players = setup("eleusis")
room.start()
g = room.game
i = g.seats.index(room.turn)
player = room.players[room.turn]
wrong = next(k for k in RULE if k != g.rule)
g.guess(i, wrong)
g.to(i)
assert not any(b["a"]["type"] == "guessmode" for b in g.table(player, i)["buttons"])
for action in ({"type": "guessmode"}, {"type": "guess", "rule": g.rule}):
    try:
        g.act(player, action)
        raise AssertionError("Second rule attempt allowed")
    except GameError:
        pass
print("Heist and Eleusis feedback checks passed")
