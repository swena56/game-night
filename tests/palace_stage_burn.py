"""Feedback #2352–2353: stage, blind failure, burn cause and private face-down cards."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
import testkit
testkit.seasoned_players()
r = server.Room('TEST')
a, b = r.add_player('A'), r.add_player('B')
r.switch_game('palace')
r.start()
g = r.game
a, b = (r.players[pid] for pid in g.seats)
i = g.seat(a)
assert 'Setup' in g.view(a)['palace']['stageLabel']
g.stage = 'play'; g.to(i); g.stock = []
g.hands[i] = ['TC', '3C']; g.up[i] = ['4C']; g.down[i] = ['5C']
assert g.view(a)['palace']['stageLabel'] == 'Stage: hand'
g.pile = ['6C', '8C']; g.play(i, ['TC'])
v = g.view(a)['palace']
assert 'ten; 3 cards removed' in v['scores']['hint'] and 'another turn' in v['scores']['hint']
assert r.turn == a.id and '5C' not in str(g.view(b)['palace']['info'][i])
g.hands[i] = []; g.up[i] = ['4C']; g.down[i] = ['5C']
assert g.view(a)['palace']['stageLabel'] == 'Stage: face-up cards'
g.up[i] = []; g.down[i] = ['3C']; g.pile = ['AS']; g.blind(i, 0)
v = g.view(a)['palace']
assert "doesn't go" in v['piles'][1]['label'] and 'A♠ or higher' in v['piles'][1]['label']
g.hands[i] = ['7C', '4C']; g.up[i] = ['5C']; g.down[i] = ['6C']; g.pile = ['7S', '7H', '7D']
g.play(i, ['7C'])
assert 'four equal ranks; 4 cards removed' in g.view(a)['palace']['scores']['hint']
print('Palace stage, burn and blind privacy checks passed')
