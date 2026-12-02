"""Old Maid remains distinct and opening outs share first place (#576–577)."""
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games import oldmaid

room = server.Room("TEST")
players = [room.add_player(f"P{i}") for i in range(6)]
players[0].unlocked_games = ["oldmaid"]
room.switch_game("oldmaid")
room.start()
g = room.game
for seed in range(200):
    g.start(list(players), random.Random(seed))
    assert sum(hand.count("QS") for hand in g.hands) == 1
    assert g.out == [i for i, hand in enumerate(g.hands) if not hand]

# Arrange two even-sized hands as pairs to exercise simultaneous opening outs.
cards = oldmaid.deck()
cards.remove("QC")
forced = [None] * len(cards)
for seat, ranks in ((4, "A234"), (5, "5678")):
    pairs = [rank + suit for rank in ranks for suit in "CD"]
    for pos, card in zip(range(seat, len(forced), 6), pairs):
        forced[pos] = card
        cards.remove(card)
for pos in range(len(forced)):
    if forced[pos] is None:
        forced[pos] = cards.pop()
class Fixed(random.Random):
    def shuffle(self, values):
        if len(values) == 51:
            values[:] = forced
    def choice(self, values):
        return values[0]
g.start(list(players), Fixed())
assert 4 in g.opening_out and 5 in g.opening_out
expected = {g.seats[i] for i in g.opening_out}
g.finish_game(next(i for i, hand in enumerate(g.hands) if "QS" in hand))
assert {p["id"] for p in room.history[-1]["players"] if p["won"]} == expected
print("Old Maid opening and queen checks passed")
