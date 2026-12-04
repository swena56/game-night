"""Feedback #2438: the Bridge auction exposes every legal contract and special call."""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server

room = server.Room('TEST')
players = [room.add_player(name) for name in ('A', 'B', 'C', 'D')]
players[0].unlocked_games = ['bridge']
room.switch_game('bridge')
room.start()
game = room.game


def check_grid():
    player = room.players[room.turn]
    seat = game.seat(player)
    view = game.table(player, seat)
    cells = view['bidGrid']
    assert len(cells) == 35
    enabled = {cell['a']['call'] for cell in cells if not cell['disabled']}
    contracts = {o for o in game.options(seat) if o not in ('P', 'X', 'XX')}
    assert enabled == contracts
    special = {button['a']['call'] for button in view['buttons']}
    assert special == set(game.options(seat)) & {'P', 'X', 'XX'}
    assert all(cell['aria'] for cell in cells)
    return player

p = check_grid()
assert '7N' in game.options(game.seat(p))
game.act(p, {'type':'call', 'call':'4S'})
p = check_grid()
assert 'X' in game.options(game.seat(p))
game.act(p, {'type':'call', 'call':'X'})
p = check_grid()
assert 'XX' in game.options(game.seat(p))
game.act(p, {'type':'call', 'call':'XX'})
check_grid()
for _ in range(3):
    game.act(room.players[room.turn], {'type': 'call', 'call': 'P'})
assert game.stage == 'play'
for player in players:
    history = game.table(player, game.seat(player))['auctionHistory']
    assert [entry['call'] for entry in history] == ['4♠', 'Double', 'Redouble', 'Pass', 'Pass', 'Pass']
print('Bridge legal bidding grid and auction history checks passed')
