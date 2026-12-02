"""Partnership card games record both winners (#582)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server


def game(gid, n=4):
    room = server.Room("TEST")
    players = [room.add_player(f"P{i}") for i in range(n)]
    players[0].unlocked_games = [gid]
    room.switch_game(gid)
    room.start()
    return room, room.game


def check_winners(room, ids):
    assert {p["id"] for p in room.history[-1]["players"] if p["won"]} == set(ids)
    assert all(room.players[pid].wins == 1 for pid in ids)


for gid in ("fivehundred", "spades", "euchre", "belote", "whist", "bridge", "pinochle"):
    room, g = game(gid)
    g.finish_side(1, "Team wins")
    check_winners(room, [g.seats[1], g.seats[3]])

room, g = game("fivehundred")
g.bidder, g.contract, g.doubled = 0, "6S", None
g.tricks = [6, 0, 0, 4]
g.score = [g.s["target"] - 40, 0]
g.end_hand()
assert room.phase == "over"
check_winners(room, [g.seats[0], g.seats[2]])

room, g = game("spades")
g.bids, g.tricks, g.bags = [1, 1, 1, 1], [4, 2, 4, 3], [0, 0]
g.team_score = [g.s["target"] - 1, 0]
g.end_hand()
check_winners(room, [g.seats[0], g.seats[2]])

room, g = game("bridge")
g.deal_no, g.score = g.s["deals"], [100, 200]
g.next_deal()
check_winners(room, [g.seats[1], g.seats[3]])

room, g = game("fivehundred", 3)
g.finish_side(1, "One player wins")
check_winners(room, [g.seats[1]])
print("Partnership winner checks passed")
