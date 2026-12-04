"""Stock cycling must not end Nertz while legal moves remain (#2406)."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server

room = server.Room('TEST')
players = [room.add_player('Alice'), room.add_player('Bob')]
players[0].unlocked_games = ['nertz']
room.switch_game('nertz')
room.start()
game = room.game
game.nz[0], game.stock[0], game.waste[0] = ['AC'], ['2C'], []
view = game.table(game.pl(0), 0)
assert view['stockCount'] == 1 and view['nertzRemaining'] == 1
assert 'stockCount' not in game.table(None, None)
assert any('1 left' in tag for tag in game.table(game.pl(1), 1)['info'][0]['tags'])
game.found = [[(rank + suit, 0)] for suit in 'CDHS' for rank in 'A23456']
groups = game.table(None, None)['piles']
assert len(groups) == 4 and sum(len(group['cards']) for group in groups) == 24
assert all(len(group['cards']) == 6 and 'Shared' in group['label'] and 'A, 2, 3, 4, 5, 6' in group['label'] for group in groups)
game.found = []
for _ in range(122):
    game.flip(0)
assert room.phase == 'playing' and game.stage == 'play'
assert ('n', 'f', '→ the middle') in game.options(0)
game.move(0, 'n', 'f')
assert game.stage == 'score'
assert game.round_recap['reason'] == 'nertz'
assert all(row['gain'] == row['played'] - 2 * row['remaining'] for row in game.round_recap['rows'])

room = server.Room('TEST')
players = [room.add_player('Alice'), room.add_player('Bob')]
players[0].unlocked_games = ['nertz']
room.switch_game('nertz')
room.start()
game = room.game
game.on_timeout()
assert game.stage == 'score' or room.phase == 'over'
assert any('Time!' in line['text'] for line in room.log)
assert game.round_recap['reason'] == 'time'
assert game.table(game.pl(0), 0)['roundRecap'] == game.round_recap
print('Nertz stock cycling and round timeout checks passed')
