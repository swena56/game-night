"""Feedback #2350: discard/deadwood/estimate are private and correspond to the selected card."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
import testkit
testkit.seasoned_players()
r = server.Room('TEST')
a, b = r.add_player('A'), r.add_player('B')
r.switch_game('gin'); r.start()
g = r.game
r.turn = a.id; g.stage = 'discard'; i = g.seat(a)
g.hands[i] = ['2C', '3C', '4C', '5D', '5H', '5S', '7C', '8C', '9C', 'AH', 'KD']
g.took = None
moves = g.view(a)['gin']['moves']
move = next(m for m in moves if m['card'] == 'KD' and m['a'].get('knock'))
assert move['review']['discard'] == 'K♦' and move['review']['deadwood'] == 1
assert move['review']['estimate'] == g.knock_label(g.hands[i], 'KD')
assert 'moves' not in g.view(b)['gin']
print('Gin knock review data and privacy passed')
