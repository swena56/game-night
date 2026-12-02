"""A departing Farkle final-round trigger does not grant extra turns (#619)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server


def game():
    room = server.Room("TEST")
    players = [room.add_player(n) for n in "ABCD"]
    players[0].unlocked_games = ["farkle"]
    room.switch_game("farkle")
    room.settings["opening"] = 0
    room.start()
    g = room.game
    g.begin(players[0].id)
    players[0].g.score = room.settings["target"] - 100
    g.roll, g.rolled, g.dice_left = [1, 2, 3, 4, 6, 6], True, 6
    g.bank(players[0], [0])
    assert room.turn == players[1].id
    return room, g, players


room, g, (a, b, c, d) = game()
b.g.score = room.settings["target"] + 500
g.end_turn(b)
assert room.turn == c.id
room.leave(a)
g.end_turn(c)
assert room.phase == "playing" and room.turn == d.id
g.end_turn(d)
assert room.phase == "over" and room.winner == b.id

room, g, (a, b, c, d) = game()
room.leave(a)
room.leave(b)  # current final player leaves before taking their turn
assert room.phase == "playing" and room.turn == c.id
g.end_turn(c)
g.end_turn(d)
assert room.phase == "over"

room, g, (a, b, c, d) = game()
g.end_turn(b)
del g.final_pending  # old saved game: infer the remaining turns from the current seat
room.leave(a)
g.end_turn(c)
g.end_turn(d)
assert room.phase == "over"
print("Farkle final-round departure checks passed")
