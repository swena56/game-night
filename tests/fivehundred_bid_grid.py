"""Feedback #2440: Five Hundred exposes all legal bids including jumps and Misère."""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server


def table(n):
    room = server.Room('TEST')
    players = [room.add_player(str(i)) for i in range(n)]
    players[0].unlocked_games = ['fivehundred']
    room.switch_game('fivehundred')
    room.start()
    return room, room.game


def check(room, game):
    player = room.players[room.turn]
    view = game.table(player, game.seat(player))
    assert len(view['bidGrid']) == 25
    offered = {cell['a']['bid'] for cell in view['bidGrid'] if not cell['disabled']}
    specials = {b['a']['bid'] for b in view['buttons']}
    assert offered | (specials - {'pass'}) == set(game.bid_options())
    assert 'pass' in specials
    assert all(cell['aria'] and 'points' in cell['aria'] for cell in view['bidGrid'])
    return player, view

for n in (3, 4):
    room, game = table(n)
    player, view = check(room, game)
    assert next(c for c in view['bidGrid'] if c['a']['bid'] == '10N')['disabled'] is False
    game.act(player, {'type':'bid','bid':'7S'})
    player, view = check(room, game)
    assert any(b['a']['bid'] == 'M' for b in view['buttons'])
    assert next(c for c in view['bidGrid'] if c['a']['bid'] == '6S')['disabled'] is True
    game.act(player, {'type':'bid','bid':'10N'})
    assert game.contract == '10N' and game.stage == 'kitty'
    player = room.players[room.turn]
    assert 'only trump' in game.table(player, game.seat(player))['rankReference']
    game.contract, game.trump = '7H', 'H'
    ref = game.table(player, game.seat(player))['rankReference']
    assert 'Jack of hearts' in ref and 'Jack of diamonds' in ref and 'counts as hearts' in ref
    game.contract, game.trump = 'M', 'X'
    ref = game.table(player, game.seat(player))['rankReference']
    assert 'Misère' in ref and 'only trump' in ref and 'no tricks' in ref
print('Five Hundred legal bidding grid checks passed')
