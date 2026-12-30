"""Tiến Lên turn guidance reflects the selected rules and legal bombs."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server

for rules in ('tienlen', 'bigtwo'):
    room = server.Room('TEST')
    players = [room.add_player('Alice'), room.add_player('Bob')]
    players[0].unlocked_games = ['bigtwo']
    room.switch_game('bigtwo')
    room.settings['rules'] = rules
    room.start()
    game = room.game
    try:
        game.act(room.players[room.turn], {'type': 'play', 'cards': []})
        raise AssertionError('an empty play was accepted')
    except server.GameError:
        pass
    player = room.players[room.turn]
    seat = game.seat(player)
    note = game.table(player, seat)['note']
    assert game.opening[0] in note
    if rules == 'tienlen':
        assert 'run of 3+' in note and '3+ consecutive pairs' in note
        game.first = False
        game.lastplay = [1 - seat, ['2S']]
        assert game.B(['3S', '3C', '3D', '3H'], ['2S'])
        assert 'four or 3+ consecutive pairs' in game.table(player, seat)['note']
        game.lastplay = [1 - seat, ['2S', '2C']]
        assert '4+ consecutive pairs' in game.table(player, seat)['note']
    else:
        assert 'five-card hand' in note and 'consecutive pairs' not in note
print('Big Two and Tiến Lên turn guidance checks passed')
