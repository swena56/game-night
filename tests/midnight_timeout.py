"""Midnight counts the visible roll on timeout, even on the first roll (#623)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server


def game():
    room = server.Room("TEST")
    host = room.add_player("A")
    room.add_player("B")
    host.unlocked_games = ["midnight"]
    room.switch_game("midnight")
    room.start()
    return room, room.game, room.players[room.turn]


room, g, player = game()
g.kept, g.dice = [], [6, 6, 6, 6, 4, 1]
g.on_timeout()
assert player.g.score == 24 and g.last["ok"] and g.last["kept"] == [6, 6, 6, 6, 4, 1]
assert any("keeps the dice on the table" in entry["text"] for entry in room.log)

room, g, player = game()
g.kept, g.dice = [6, 4], [6, 6, 6, 1]
g.on_timeout()
assert player.g.score == 24 and g.last["ok"]

room, g, player = game()
g.on_timeout()
assert player.g.score == 0 and not g.last["ok"]
assert any("did not roll all six dice" in entry["text"] for entry in room.log)
print("Midnight timeout checks passed")
