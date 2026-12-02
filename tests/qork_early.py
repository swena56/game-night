"""A premature yank or slam keeps its penalty and is not a valid reaction (#604)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server


def game():
    room = server.Room("TEST")
    players = [room.add_player(x) for x in ("A", "B", "C")]
    players[0].unlocked_games = ["qork"]
    room.switch_game("qork")
    room.start()
    g = room.game
    cup = room.players[g.cupper]
    corkers = [p for p in players if p.id != cup.id]
    g.stage = "tumble"
    return room, g, cup, corkers


room, g, cup, (early, other) = game()
g.react(early, -1)
g.stage = "snap"
g.react(cup, 400)
g.react(other, 250)
assert early.g.score == -1 and early.g.escapes == 0 and early.g.streak == 0
assert early.id not in g.result["escaped"]

room, g, cup, corkers = game()
g.react(cup, -1)
g.stage = "snap"
for i, p in enumerate(corkers):
    g.react(p, 300 + i * 100)
assert cup.g.score == -1 and cup.g.traps == 0 and g.result["slam"] is None
assert set(g.result["escaped"]) == {p.id for p in corkers}
print("Qork early-reaction checks passed")
