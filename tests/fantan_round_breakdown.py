"""Feedback #2414: score breakdown, no double-counting, final round, and private hands."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
import testkit
testkit.seasoned_players()

def setup(rounds):
    room = server.Room('TEST')
    ps = [room.add_player(f'P{i}') for i in range(3)]
    room.switch_game('fantan')
    room.settings['rounds'] = rounds
    room.settings['pay'] = True
    room.start()
    g = room.game
    ps.sort(key=g.seat)
    return room, ps, g

room, ps, g = setup(3)
g.lo = {'D': 6}; g.hi = {'D': 6}; g.hands = [[], ['AS', 'KS'], ['2C']]
g.scores = [8, 4, 5]; g.hold_costs = [2, 0, 2]; g.pot = 3
g.end_round(0)
view = g.view(ps[0])['fantan']
rows = {row['seat']: row for row in view['scores']['rows']}
assert g.scores == [5, 6, 6]
assert rows[0]['value'] == 5 and 'Cards +0' in rows[0]['sub'] and 'holds +2 (already charged)' in rows[0]['sub'] and 'pot −3' in rows[0]['sub']
assert rows[1]['value'] == 6 and 'Cards +2' in rows[1]['sub'] and 'holds +0' in rows[1]['sub']
assert 'AS' not in str(view) and 'KS' not in str(view) and '2C' not in str(view)
g.deal()
assert 'sub' not in g.view(ps[0])['fantan']['scores']['rows'][0]
room, ps, g = setup(1)
g.hands = [[], ['AS'], ['2C', '3C']]
g.hold_costs = [0, 2, 0]; g.scores = [0, 2, 0]; g.pot = 1
g.end_round(0)
assert room.phase == 'over'
assert g.view(ps[0])['fantan']['scores']['title'] == 'Round breakdown & totals'
room, ps, g = setup(3)
del g.hold_costs
g.hands = [[], ['AS'], ['2C']]
g.end_round(0)
assert all('hold penalties unavailable' in row['sub'] for row in g.view(ps[0])['fantan']['scores']['rows'])
print('Fan Tan round breakdown checks passed')
