"""A solo race becomes multiplayer when a second player joins (#591)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games.ladder import FIRST, FINISH, SPRINT_SECS
from games.patience import FIRST as CARD_FIRST, CLEAR


def joined(gid):
    room = server.Room("TEST")
    host = room.add_player("A")
    host.unlocked_games = [gid]
    room.switch_game(gid)
    if gid == "ladder":
        room.settings.update(sprint=True, clean=False)
    room.start()
    guest = room.add_player("B")
    room.join_game(guest)
    return room, room.game, host, guest


room, g, a, b = joined("ladder")
assert not g.solo and b.id in g.paths
g.par = 1
g.add_step(a, g.target)
assert a.g.score == FINISH + FIRST
assert 0 < g.end - g.now() <= SPRINT_SECS

for gid in ("freecell", "klondike"):
    room, g, a, b = joined(gid)
    assert not g.solo and b.id in g.boards
    g.boards[a.id]["f"] = {s: 13 for s in g.boards[a.id]["f"]}
    g.after_move(a)
    assert g.first_bonus_id == a.id
    g.bank(b)
    assert g.gained[a.id] == 52 + CLEAR + CARD_FIRST

print("Late-joining race checks passed")
