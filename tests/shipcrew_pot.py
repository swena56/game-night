"""The final pub pot reports any unawarded remainder (#620)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server


room = server.Room("TEST")
host = room.add_player("A")
room.add_player("B")
room.add_player("C")
host.unlocked_games = ["shipcrew"]
room.switch_game("shipcrew")
room.settings["pot"] = True
room.start()
g = room.game
players = g.players()
g.round, g.pot = g.s["rounds"], 3
for p, haul in zip(players, [8, 8, 4]):
    p.g.haul, p.g.coins = haul, 9
g.settle()
assert [p.g.coins for p in players] == [10, 10, 9]
assert g.pot == 1 and "receive 1 💰 each. 1 💰 remain unawarded" in room.log[-1]["text"]
g.pot = 3
for p in players:
    p.g.haul = 0
g.settle()
assert g.pot == 3 and "3 💰 remain unawarded" in room.log[-1]["text"]
print("Ship, Captain & Crew pot checks passed")
