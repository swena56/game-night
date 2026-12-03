"""Departed card-game seats cannot win or end a score-target match (#2415)."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server


def room_for(gid):
    room = server.Room('TEST')
    players = [room.add_player(f'Player {i}') for i in range(3)]
    players[0].unlocked_games = [gid]
    room.switch_game(gid)
    room.start()
    game = room.game
    departed = game.seats[0]
    room.leave(room.players[departed])
    assert departed not in room.players and room.phase == 'playing'
    return room, game


# Fixed-length match: a departed low scorer cannot beat active players.
room, game = room_for('fantan')
game.round = game.s['rounds']
game.scores = [0, 4, 5]
game.hands = [['2S'], [], ['3S']]
game.end_round(1)
assert room.winner == game.seats[1], room.history[-1]
assert '?' not in room.history[-1]['text']

# The same selection handles high scores, ties, bots and a seat currently quitting.
room, game = room_for('gops')
game.win_by_score([99, 4, 4])
assert room.history[-1].get('draw') is True
assert '?' not in room.history[-1]['text']
room, game = room_for('gops')
room.players[game.seats[1]].bot = 'normal'
game.win_by_score([99, 7, 6])
assert room.winner == game.seats[1]
room, game = room_for('gops')
room.players[game.seats[1]].quitting = True
game.win_by_score([99, 7, 6])
assert room.winner == game.seats[2]

# Reaching the target only on the departed seat must not finish the game.
def resolve_score_round(gid, game):
    if gid == 'cassino':
        game.table_items, game.last_taker = [], None
        game.taken, game.sweeps = [[], [], []], [0, 0, 0]
        game.end_deal()
    elif gid == 'scopa':
        game.table_cards, game.last_taker = [], None
        game.taken, game.scopas = [[], [], []], [0, 0, 0]
        game.end_round()
    elif gid == 'nertz':
        game.played, game.nz = [0, 0, 0], [[], [], []]
        game.end_round()
    else:
        game.tricks, game.bids, game.bidcards, game.dbl = [0, 0, 0], [1, 1, 1], [[], [], []], set()
        game.end_hand()
for gid in ('cassino', 'scopa', 'nertz', 'ninetynine'):
    room, game = room_for(gid)
    game.scores = [game.s['target'], 0, 0]
    resolve_score_round(gid, game)
    assert room.phase == 'playing', (gid, room.history)
    assert game.stage == 'score', gid
    room, game = room_for(gid)
    game.scores = [game.s['target'] + 100, game.s['target'], 0]
    resolve_score_round(gid, game)
    assert room.phase == 'over' and room.winner == game.seats[1], gid
print('Card-game departed score checks passed')
