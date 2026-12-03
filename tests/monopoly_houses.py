"""#2202 'Houses' house rule (build on any street you own) and #2197 thousands separators."""
import random
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from monopoly_rules import Room, Monopoly, GameError  # noqa: E402  (runs the base checks too)


def setup(houses):
    r = Room(); r.settings = {'houses': houses}; g = Monopoly(r); r.game = g
    g.start(list(r.players.values()), random.Random(3)); return r, g


# classic: one street of a two-street set can't be built on
r, g = setup('set'); a = r.players['a']; r.turn = 'a'; g.stage = 'roll'
g.owners.update({6: 'a', 8: 'b'})
try: g.act(a, {'type': 'build', 'property': 6}); raise AssertionError('built without the set')
except GameError: pass

# any street: builds on the one owned street; evenness only among the owner's streets in the group
r, g = setup('any'); a = r.players['a']; b = r.players['b']; r.turn = 'a'; g.stage = 'roll'
g.owners.update({6: 'a', 8: 'a', 9: 'b'})
g.act(a, {'type': 'build', 'property': 6})
try: g.act(a, {'type': 'build', 'property': 6}); raise AssertionError('uneven building allowed')
except GameError: pass
g.act(a, {'type': 'build', 'property': 8}); g.act(a, {'type': 'build', 'property': 6})
assert g.buildings == {6: 2, 8: 1}, g.buildings
# the rival's own street in that group isn't blocked by a's houses: b can mortgage it
r.turn = 'b'; g.act(b, {'type': 'mortgage', 'property': 9}); assert 9 in g.mortgaged
assert g.view(a)['monopoly']['houses'] == 'any'
# bots in this mode still finish games
for seed in range(3):
    r, g = setup('any'); g.start(list(r.players.values()), random.Random(seed))
    for _ in range(20000):
        if r.phase == 'over': break
        g.bot_turn(r.players[r.turn])
    assert r.phase == 'over', seed

# money with commas in messages and the player meta
r, g = setup('set'); a = r.players['a']; a.g.money = 12500
assert g.meta(a) == '$12,500', g.meta(a)
print('monopoly houses OK')
