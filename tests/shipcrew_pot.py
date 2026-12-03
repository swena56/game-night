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
recap = g.view(players[0])["shipcrew"]["potResult"]
assert recap["winners"] == [players[0].id, players[1].id]
assert recap["payouts"] == {players[0].id: 1, players[1].id: 1}
assert recap["remainder"] == 1 and not recap["carried"]
assert recap["cargo"][players[2].id] == 4 and recap["coins"][players[0].id] == 10
g.pot = 3
for p in players:
    p.g.haul = 0
g.settle()
assert g.pot == 3 and "3 💰 remain unawarded" in room.log[-1]["text"]
assert g.pot_result["winners"] == [] and g.pot_result["remainder"] == 3
g.round = 1
g.pot = 0
for p in players:
    p.g.coins = 10
g.ante()
assert g.pot_carry_in == 0 and all(v == 1 for v in g.pot_antes.values())
for p, haul in zip(players, [8, 8, 4]):
    p.g.haul = haul
g.settle()
assert g.pot_result["carried"] and g.pot_result["remainder"] == 3 and not g.pot_result["payouts"]
g.ante()
assert g.pot_carry_in == 3 and g.pot == 6
print("Ship, Captain & Crew pot checks passed")
