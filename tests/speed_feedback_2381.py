"""Recycling Speed's center piles conserves cards, including odd splits."""
from collections import Counter
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server

room = server.Room('TEST')
players = [room.add_player('Alice'), room.add_player('Bob')]
players[0].unlocked_games = ['speed']
room.switch_game('speed')
room.start()
game = room.game
game.side = [[], []]
game.piles = [['2C', '3C', '4C'], ['6C', '7C']]
game.hand = [['AS'], ['AH']]
game.stock = [[], []]

def available():
    return Counter(c for pile in game.piles + game.side for c in pile)

original = available()
game.flip()
assert available() == original
assert sum(map(len, game.side)) == 1
# One card remains between the side piles. A second flip must not pop an empty pile.
game.flip()
assert available() == original
assert sum(map(len, game.side)) == 0
print('Speed odd recycle conserves cards across both flips')
