"""Feedback #2412 and #2413: suit runs and hold-back confirmation facts."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
import testkit
testkit.seasoned_players()
r = server.Room('TEST')
ps = [r.add_player(f'P{i}') for i in range(3)]
r.switch_game('fantan')
r.start()
g = r.game
opening = {run['suit']: run for run in g.view(ps[0])['fantan']['runs']}
assert opening['D']['next'] == [6] and all(not opening[s]['next'] for s in 'SHC')
g.lo = {'S': 5, 'H': 0, 'D': 0}
g.hi = {'S': 7, 'H': 12, 'D': 6}
i = 0
g.hands[i] = ['5S', '9S', '7C']
g.to(i)
p = r.players[g.seats[i]]
r.settings['pay'] = True
view = g.view(p)['fantan']
runs = {run['suit']: run for run in view['runs']}
assert runs['S']['next'] == [4, 8]
assert runs['H']['lo'] == 0 and runs['H']['hi'] == 12 and runs['H']['next'] == []
assert runs['D']['next'] == [7] and runs['C']['next'] == [6]
assert '2 penalty points' in view['holdConfirm'] and 'once per round' in view['holdConfirm'] and 'one chip' in view['holdConfirm']
r.settings['pay'] = False
assert 'no chip is added' in g.view(p)['fantan']['holdConfirm']
print('Fan Tan runs and hold facts passed')
