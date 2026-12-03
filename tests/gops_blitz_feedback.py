"""Feedback #2284 and #2285: final ties must be represented accurately."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server


def room_for(gid):
    room = server.Room('TEST')
    players = [room.add_player('Alice'), room.add_player('Bob')]
    players[0].unlocked_games = [gid]
    room.switch_game(gid)
    room.start()
    return room, room.game, players


for final in (False, True):
    room, game, players = room_for('gops')
    game.prizes = [] if final else ['2D']
    game.pot = ['KD']
    game.hands = [['AC'], ['AS']]
    game.bids, game.waiting, game.armed, game.dbl = {}, {0, 1}, set(), set()
    game.stage = 'bid'
    game.bid(0, 'AC')
    game.bid(1, 'AS')
    banner = game.table(players[0], game.seat(players[0]))['banner']
    assert ('unawarded' in banner) == final, banner
    assert game.history[-1]['carry'] is not final

room, game, players = room_for('blitz')
game.lives = [1, 1]
game.hands = [['2C', '3D', '4H'], ['2D', '3H', '4S']]
game.knocker = 0
game.showdown()
assert room.phase == 'over' and room.winner is None
assert room.history[-1].get('draw') is True
assert all(room.players[pid].wins == 0 for pid in game.seats)

room, game, players = room_for('blitz')
game.lives = [1, 2]
game.hands = [['2C', '3D', '4H'], ['2D', '3H', '4S']]
game.knocker = 0
game.showdown()
assert room.winner == game.seats[1] and room.players[game.seats[1]].wins == 1
print('GOPS and Blitz tie feedback checks passed')
