"""Dead big-board lines end draw mode; most-boards mode plays on (#606)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games.ultimate import DRAWN, line_possible

boards = (None, 1, DRAWN, DRAWN, 0, None, 0, 0, 1)
assert not line_possible(boards)
assert line_possible((None, 0, 0, *boards[3:]))

for setting in ("draw", "boards"):
    room = server.Room("TEST")
    host = room.add_player("A")
    room.add_player("B")
    host.unlocked_games = ["ultimate"]
    room.switch_game("ultimate")
    room.settings.update(tiebreak=setting, star=False)
    room.start()
    g = room.game
    g.state = ((None,) * 81, boards, 0)
    player = room.players[room.turn]
    g.mark(player, 0)
    if setting == "draw":
        assert room.phase == "over" and room.history[-1].get("draw") is True
    else:
        assert room.phase == "playing" and g.view(player)["ultimate"]["open"]
print("Ultimate no-line checks passed")
