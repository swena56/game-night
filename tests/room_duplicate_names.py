"""Feedback #449: case-insensitive duplicate seats cannot overwrite the return ledger."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server
from games.base import GameError

created = server.create_room({'name': ' Alex '})
room = server.get_room(created['code'])
try:
    alex = room.players[created['pid']]
    alex.points, alex.played = 12, 3
    for name in ('alex', ' ALEX  '):
        try:
            server.join_room({'code': room.code, 'name': name})
        except GameError as error:
            assert 'name' in str(error).lower()
        else:
            raise AssertionError(f'Allowed duplicate name {name!r}')
    assert len(room.players) == 1
    bob = server.join_room({'code': room.code, 'name': 'Bob'})
    room.leave(alex)
    returned = server.join_room({'code': room.code, 'name': 'aLeX'})
    assert room.players[returned['pid']].points == 12
    assert room.players[returned['pid']].played == 3
    assert room.players[bob['pid']].name == 'Bob'
finally:
    server.ROOMS.pop(created['code'], None)

room = server.Room('TEST')
room.add_player('🤖 robo')
room.add_bot('easy')
assert any(p.name == '🤖 Beep' and p.bot == 'easy' for p in room.players.values())

room = server.Room('TEST')
for name in server.BOT_NAMES:
    room.add_player('🤖 ' + name.lower()).spectator = True
room.add_player('🤖 bot 1').spectator = True
room.add_bot('easy')
assert any(p.name == '🤖 Bot 2' and p.bot == 'easy' for p in room.players.values())
print('Duplicate names and returned scores checks passed')
