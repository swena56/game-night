"""Feedback #2351: deal ledger reconciles gin, knocks, undercuts and draws."""
import os, sys
from unittest.mock import patch
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
import testkit
testkit.seasoned_players()

def game():
    r = server.Room('TEST')
    a, b = r.add_player('A'), r.add_player('B')
    r.switch_game('gin'); r.start()
    return r, r.game, a

for kind, knock_dw, rival_dw, expected_diff, expected_bonus, winner in [
    ('gin', 0, 17, 17, 25, 0), ('knock', 4, 11, 7, 0, 0), ('undercut', 8, 5, 3, 25, 1), ('undercut', 8, 8, 0, 25, 1),
]:
    r, g, p = game()
    with patch('games.gin.best', side_effect=[(knock_dw, [], []), (rival_dw, [], [])]), patch('games.gin.lay_off', return_value=([], [])), patch('games.gin.dw', return_value=rival_dw):
        g.do_knock(0)
    entry = g.ledger[-1]
    assert (entry['kind'], entry['difference'], entry['bonus'], entry['winner']) == (kind, expected_diff, expected_bonus, winner)
    assert entry['points'] == expected_diff + expected_bonus and entry['totals'] == g.scores
    hint = g.view(p)['gin']['scores']['hint']
    assert kind in hint and f'deadwood difference {expected_diff}' in hint
    if expected_bonus: assert f'bonus {expected_bonus}' in hint
    g.deal()
    assert g.ledger[-1] == entry
r, g, p = game()
g.stock = []
card = g.hands[0][0]
g.throw(0, card)
assert g.ledger[-1]['kind'] == 'draw' and g.ledger[-1]['totals'] == [0, 0]
assert 'draw, +0' in g.view(p)['gin']['scores']['hint']
print('Gin score ledger passed')
