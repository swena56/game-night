"""Feedback #2359: only the active player sees the proposed words before submission."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
import testkit
testkit.seasoned_players()
r = server.Room('TEST')
a, b, c = [r.add_player(n) for n in ('A', 'B', 'C')]
r.switch_game('mao')
r.start()
g = r.game
p = r.players[r.turn]
i = g.seat(p)
if 'JS' not in g.hands[i]:
    g.hands[i].append('JS')
g.play(i, 'JS')
g.name_suit(i, 'H')
g.said = {'nice', 'mao'}
my = g.view(p)['mao']
other = g.view(next(q for q in (a, b, c) if q.id != p.id))['mao']
assert 'Played J♠; named hearts. Say: Mao, Have a nice day. Submit?' == my['phrasePreview']
assert 'phrasePreview' not in other and 'Have a nice day' not in str(other)
g.said.clear()
assert 'Say: nothing.' in g.view(p)['mao']['phrasePreview']
print('Mao phrase review privacy passed')
