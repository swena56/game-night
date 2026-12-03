"""Feedback #2386: reveal-only score components match the existing double/streak rules."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
r = server.Room('TEST')
a, b = r.add_player('A'), r.add_player('B')
r.switch_game('trivia')
r.start()
g = r.game
g.double = g.n
g.q['right'] = 0
a.g.streak = 2
g.answers = {a.id: (0, g.s['secs'] / 2), b.id: (1, 1)}
assert g.view(b)['trivia']['reveal'] is None
assert g.view(b)['trivia']['mine'] == 1
g.reveal()
rv = g.view(b)['trivia']['reveal']
assert rv['breakdown'][a.id] == {'base': 100, 'speed': 50, 'multiplier': 2, 'streak': 50, 'total': 350}
assert rv['breakdown'][b.id] == {'base': 0, 'speed': 0, 'multiplier': 2, 'streak': 0, 'total': 0}
assert rv['gained'][a.id] == 350 and a.g.score == 350
print('Trivia score breakdown and privacy passed')
