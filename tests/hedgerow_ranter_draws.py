"""Equal final outcomes are draws in Hedgerow and Ranter (#602–603)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games.hedgerow import PLY_CAP


def game(gid, n=2):
    room = server.Room("TEST")
    players = [room.add_player(f"P{i}") for i in range(n)]
    players[0].unlocked_games = [gid]
    room.switch_game(gid)
    room.start()
    return room, room.game


room, g = game("hedgerow")
g.ply = PLY_CAP - 1
g.next_turn()
assert room.history[-1].get("draw") and room.winner is None
assert "8 steps" in room.history[-1]["text"]

room, g = game("hedgerow")
g.ply = PLY_CAP - 1
winner = g.racers()[0]
winner.g.pos = (7, 4)
g.next_turn()
assert room.winner == winner.id

for doom in (0, 1):
    room, g = game("ranter", 3)
    g.s["doom"] = doom
    g.lives, g.card = [1, 1, 0], ["AS", "AH", "KC"]
    g.showdown()
    assert room.history[-1].get("draw") and room.winner is None
    assert not any(row["won"] for row in room.history[-1]["players"])
print("Hedgerow and Ranter draw checks passed")
