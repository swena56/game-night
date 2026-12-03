"""Feedback #2436: an accepted exchange reserves a stock card for each player."""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server
from games.base import GameError


def fixture():
    room = server.Room('TEST')
    players = [room.add_player('A'), room.add_player('B')]
    players[0].unlocked_games = ['ecarte']
    room.switch_game('ecarte')
    room.start()
    g = room.game
    dealer, nd = g.dealer, 1 - g.dealer
    g.hands[nd] = ['9C', 'TC', 'JC', 'QC', 'KC']
    g.hands[dealer] = ['9D', 'TD', 'JD', 'QD', 'KD']
    g.trump, g.turned = 'H', 'AH'
    g.stock, g.stage = ['7S', '8S'], 'discard'
    g.to(nd)
    return room, g, dealer, nd

room, g, dealer, nd = fixture()
player = room.players[g.seats[nd]]
assert g.table(player, nd)['pick']['max'] == 1
try:
    g.act(player, {'type': 'discard', 'cards': ['9C', 'TC']})
except GameError as e:
    assert 'dealer' in str(e).lower()
else:
    raise AssertionError('Non-dealer consumed the dealer’s reserved card')
assert len(g.stock) == 2 and g.stage == 'discard'
g.act(player, {'type': 'discard', 'cards': ['9C']})
assert room.turn == g.seats[dealer] and len(g.stock) == 1
g.act(room.players[g.seats[dealer]], {'type': 'discard', 'cards': ['9D']})
assert g.stage == 'play' and not g.stock

# Bots obey the same reservation and complete the exchange.
room, g, dealer, nd = fixture()
g.bot_other(nd, 'normal')
assert room.turn == g.seats[dealer] and len(g.stock) == 1
g.bot_other(dealer, 'normal')
assert g.stage == 'play' and not g.stock

# A legacy saved proposal with only one card cannot start an impossible exchange.
room, g, dealer, nd = fixture()
g.stock, g.stage = ['7S'], 'propose'
g.to(nd)
assert all(b['a']['type'] != 'propose' for b in g.table(room.players[g.seats[nd]], nd)['buttons'])
try:
    g.decide(nd, True)
except GameError:
    pass
else:
    raise AssertionError('Allowed an exchange with fewer than two stock cards')

# A saved exchange already in progress with one stock card still has a way forward.
room, g, dealer, nd = fixture()
g.stock = ['7S']
player = room.players[g.seats[nd]]
assert g.table(player, nd)['buttons'][0]['a']['type'] == 'skip_exchange'
g.act(player, {'type': 'skip_exchange'})
assert g.stage == 'play'

# Once an exchange has occurred, the prompt must not claim the as-dealt penalty applies.
room, g, dealer, nd = fixture()
g.stock, g.stage, g.proposed = ['7S', '8S'], 'propose', True
g.to(nd)
note = g.table(room.players[g.seats[nd]], nd)['note']
assert 'another exchange' in note and 'as dealt' not in note
g.proposed = False
assert 'as dealt' in g.table(room.players[g.seats[nd]], nd)['note']
print('Écarté exchange reservation checks passed')
