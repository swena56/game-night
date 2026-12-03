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
for _ in range(122):
    game.flip(0)
assert room.phase == 'playing' and game.stage == 'play'
assert ('n', 'f', '→ the middle') in game.options(0)
game.move(0, 'n', 'f')
assert game.stage == 'score'

room = server.Room('TEST')
players = [room.add_player('Alice'), room.add_player('Bob')]
players[0].unlocked_games = ['nertz']
room.switch_game('nertz')
room.start()
game = room.game
game.on_timeout()
assert game.stage == 'score' or room.phase == 'over'
assert any('Time!' in line['text'] for line in room.log)
print('Nertz stock cycling and round timeout checks passed')
