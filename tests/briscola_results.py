"""Team ties and winner accounting in Briscola (feedback #629 and #630)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server


def game():
    room = server.Room("TEST")
    players = [room.add_player(f"P{i}") for i in range(4)]
    players[0].unlocked_games = ["briscola"]
    room.switch_game("briscola")
    room.start()
    return room, room.game


room, g = game()
g.side_scores = lambda: [60, 60, 60, 60]
g.end_hand()
assert g.wins == [0, 0, 0, 0]
assert room.phase != "over"
assert "tie" in room.log[-1]["text"].lower()

# The extra-hand cap must end a still-tied match as a draw, not pick a seat.
g.hand_no = g.s["hands"] + 2
g.end_hand()
assert room.phase == "over" and room.winner is None
assert room.history[-1].get("draw") is True
assert not any(row["won"] for row in room.history[-1]["players"])

room, g = game()
g.side_scores = lambda: [70, 50, 70, 50]
g.end_hand()
winning_ids = {g.seats[0], g.seats[2]}
assert room.phase == "over"
assert {row["id"] for row in room.history[-1]["players"] if row["won"]} == winning_ids
assert all(room.players[pid].wins == 1 for pid in winning_ids)
print("Briscola team result checks passed")
