"""Feedback #2354–2355: accurate variant key and pile result without stack order."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
import testkit
testkit.seasoned_players()
r = server.Room('TEST')
players = [r.add_player(n) for n in ('A', 'B', 'C')]
r.switch_game('ratscrew')
r.start()
g = r.game
p = players[0]
def hint(): return g.view(p)['ratscrew']['scores']['hint']
r.settings.update(variant='ratscrew', slaps='both', marriage=True)
assert all(s in hint() for s in ('doubles', 'sandwiches', 'marriages', 'Face-card challenges'))
r.settings['slaps'] = 'doubles'
assert 'sandwiches' not in hint() and 'marriages' in hint()
for variant, expected in [('beggar', ('No slaps', 'Face-card challenges')), ('slapjack', ('Slap jacks', 'No face-card challenges')), ('snap', ('pairs', 'No face-card challenges'))]:
    r.settings['variant'] = variant
    assert all(s in hint() for s in expected)
    assert 'marriage' not in hint()
r.settings.update(variant='ratscrew', slaps='both', marriage=True)
g.pile = ['7S', '7H']; g.stage = 'window'
winner = g.seats.index(p.id)
g.slap(winner)
assert '2 cards — double slap' in hint()
assert '7S' not in hint() and '7H' not in hint()
g.pile = ['JC', '2D', '3D']; g.challenge = {'by': winner, 'left': 0}; g.pending_next = None
g.after_window()
assert '3 cards — unanswered face-card challenge' in hint()
assert 'JC' not in hint() and '2D' not in hint()
print('Ratscrew variant key and pile recap passed')
