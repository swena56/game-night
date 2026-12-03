"""Feedback #2375: a Mia lift records its assessed cost and actual lives lost."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
r = server.Room('MIA')
a, b, c = [r.add_player(name) for name in ('A', 'B', 'C')]
r.switch_game('mia')
r.start()
g = r.game
g.claimer, g.claim, g.truth = a.id, 21, [2, 1]
b.g.lives = 1
g.do_lift(b)
assert g.reveal['cost'] == 2 and g.reveal['lost'] == 1 and g.reveal['dice'] == [2, 1]
r = server.Room('MIA2')
a, b, c = [r.add_player(name) for name in ('A', 'B', 'C')]
r.switch_game('mia')
r.start()
g = r.game
g.claimer, g.claim, g.truth = a.id, 21, [5, 4]
g.do_concede(b)
assert g.reveal['dice'] is None and g.reveal['lost'] == 1 and g.reveal['honest'] is None
print('Mia outcome costs and concession privacy passed')
