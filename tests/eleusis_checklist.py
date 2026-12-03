"""Feedback #2357: candidates are public, checklist identity is private, no secret marker."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
import testkit
testkit.seasoned_players()
r = server.Room('TEST')
a, b = r.add_player('A'), r.add_player('B')
r.switch_game('eleusis')
r.start()
g = r.game
g.crossed = ['up']
va = g.view(a)['eleusis']; vb = g.view(b)['eleusis']
assert va['candidates'] == vb['candidates'] and len(va['candidates']) == 20
assert all(set(x) == {'id', 'label', 'crossed'} for x in va['candidates'])
assert [x['id'] for x in va['candidates'] if x['crossed']] == ['up']
assert va['checklistKey'] != vb['checklistKey']
print('Eleusis checklist data privacy passed')
