"""Feedback #2403: reveal-only Sudoku score breakdown reconciles to awarded points."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
import testkit
testkit.seasoned_players()
r = server.Room('TEST')
a, b = r.add_player('A'), r.add_player('B')
r.switch_game('sudoku')
r.settings['size'] = 6
r.start()
g = r.game
g.st[a.id].update(mine=8, wrong=2, hints=1)
g.st[b.id].update(mine=1, wrong=4, hints=2)
g.done = {a.id: 20}
g.first_bonus_id = a.id
assert 'breakdown' not in g.view(a)['sudoku']
g.reveal()
view = g.view(a)['sudoku']
rows = {row['id']: row for row in view['breakdown']}
assert rows[a.id] == {'id': a.id, 'correct': 8, 'wrong': 2, 'hints': 1, 'hintCost': 1, 'clear': 10, 'first': 5, 'floor': 0, 'total': 20}
assert rows[b.id] == {'id': b.id, 'correct': 1, 'wrong': 4, 'hints': 2, 'hintCost': 2, 'clear': 0, 'first': 0, 'floor': 5, 'total': 0}
assert rows[a.id]['total'] == g.gained[a.id] and rows[b.id]['total'] == g.gained[b.id]
assert g.view(b)['sudoku']['breakdown'] == view['breakdown']
print('Sudoku reveal score breakdown checks passed')
