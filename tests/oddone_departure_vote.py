"""Recount locked votes when someone leaves during defense (#595)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server


def game():
    room = server.Room("TEST")
    ps = [room.add_player(f"P{i}") for i in range(5)]
    ps[0].unlocked_games = ["oddone"]
    room.switch_game("oddone")
    room.start()
    g = room.game
    g.odd = ps[0].id
    g.votes = {ps[0].id: ps[1].id, ps[1].id: ps[0].id, ps[2].id: ps[0].id,
               ps[3].id: ps[0].id, ps[4].id: ps[1].id}
    g.count_votes()
    assert g.stage == "defense" and g.defender == ps[0].id
    return room, g, ps


room, g, ps = game()
room.leave(ps[3])
assert g.stage == "reveal" and not g.result["caught"]
assert g.result["votes"] == {ps[0].id: 2, ps[1].id: 2}
assert ps[0].g.score == 4

room, g, ps = game()
g.defense = "passed"
g.show_defense()
room.leave(ps[1])  # removes its vote and all votes for its own seat: odd remains the sole leader
assert g.stage == "defense_reveal" and g.pending_vote["tally"] == {ps[0].id: 2}
g.resolve_votes()
assert g.stage == "guess" and g.result["caught"]

room, g, ps = game()
room.leave(ps[0])
assert g.stage == "reveal" and not g.result["caught"]

room, g, ps = game()
g.votes = {ps[0].id: ps[1].id, ps[1].id: ps[0].id, ps[2].id: ps[0].id,
           ps[3].id: ps[1].id, ps[4].id: ps[1].id}
g.count_votes()
assert g.defender == ps[1].id
room.leave(ps[1])
assert g.stage == "defense" and g.defender == ps[0].id and room.turn == ps[0].id
print("Odd One Out departure-vote checks passed")
