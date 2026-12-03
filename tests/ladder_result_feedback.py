"""The finish log distinguishes under, on and over par (#2425)."""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server

for par, expected in ((0, '1 over par'), (1, 'on par!'), (2, '1 under par')):
    room = server.Room('TEST')
    player = room.add_player('Player')
    player.unlocked_games = ['ladder']
    room.switch_game('ladder')
    room.start()
    game = room.game
    game.par, game.target, game.paths[player.id] = par, 'CORD', ['COLD']
    game.add_step(player, 'CORD')
    line = next(e['text'] for e in room.log if 'reached CORD' in e['text'])
    assert 'in 1 step,' in line and expected in line, line
print('Word Ladder finish log checks passed')
