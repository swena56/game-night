"""The guard preview uses the same shortest path as the committed patrol (#562)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server

room = server.Room("TEST")
a, b = room.add_player("A"), room.add_player("B")
a.unlocked_games = ["nightwatch"]
room.switch_game("nightwatch")
room.start()
g = room.game
guard = room.players[g.guards[0]]
room.turn = guard.id
view = g.view(guard)["nightwatch"]
assert view["routes"] and not g.view(room.players[g.thief])["nightwatch"]["routes"]
destination, path = next((key, path) for key, path in view["routes"].items() if len(path) > 1)
g.patrol(guard, list(map(int, destination.split(","))), "n")
assert g.trails[guard.id] == path
print("Night Watch patrol-preview checks passed")
