"""Domino Run explains tower-hit tiebreaks and records tied results (#622)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server


def game(hits):
    room = server.Room("TEST")
    host = room.add_player("A")
    room.add_player("B")
    host.unlocked_games = ["domino"]
    room.switch_game("domino")
    room.start()
    g = room.game
    g.points, g.tower_hits = [100, 100], hits
    g.stage, g.table_no = "between", g.total
    g.after_topple()
    return room, g


room, g = game([2, 1])
assert room.winner == g.seats[0]
assert "2 tower hits breaks the points tie" in room.history[-1]["text"]
room, g = game([1, 1])
assert room.winner is None and room.history[-1].get("draw") is True
assert "1 tower hit between" in room.history[-1]["text"]
assert any("reached the tower more often" in text for text in g.howto)
print("Domino tiebreak checks passed")
