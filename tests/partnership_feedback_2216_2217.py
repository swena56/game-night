"""Pitch and Canasta award wins to both partners, and only to the winning side."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server


def room_for(gid, teams=True):
    room = server.Room('TEST')
    players = [room.add_player(f'Player {i}') for i in range(4 if teams else 3)]
    players[0].unlocked_games = [gid]
    room.switch_game(gid)
    if gid == 'pitch':
        room.settings['teams'] = teams
    room.start()
    return room, room.game


def finish_pitch(game, winning_side):
    game.score = [0] * game.sides
    game.score[winning_side] = game.s['target'] - 1
    game.trump = 'S'
    game.dealt = [[] for _ in range(game.n)]
    game.dealt[winning_side] = ['AS', '2S']
    game.won = [[] for _ in range(game.n)]
    game.won[winning_side] = ['AS']
    game.bidder, game.bid = winning_side, 2
    game.end_hand()


def finish_canasta(game, winning_side):
    game.score = [0] * game.sides
    game.score[winning_side] = game.s['target']
    game.hands = [[] for _ in range(game.n)]
    game.melds = [{} for _ in range(game.sides)]
    game.red3s = [[] for _ in range(game.sides)]
    game.out_by = None
    game.end_hand()


for gid, finish in (('pitch', finish_pitch), ('canasta', finish_canasta)):
    for teams in (True, False):
        for side in (0, 1):
            room, game = room_for(gid, teams)
            finish(game, side)
            expected = {game.seats[k] for k in range(game.n) if game.side(k) == side}
            assert room.phase == 'over'
            assert {pid for pid in game.seats if room.players[pid].wins} == expected, (gid, teams, side)
            assert {row['id'] for row in room.history[-1]['players'] if row['won']} == expected
print('Pitch and Canasta partnership feedback checks passed')
