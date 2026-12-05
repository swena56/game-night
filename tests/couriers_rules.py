"""Bridge building, echo replay, scoring, and full-match checks."""
import math
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games.base import GameError
from games.couriers import LOOP_TICKS


def game():
    r = server.Room('TEST')
    a = r.add_player('Ann')
    r.add_bot('normal')
    r.switch_game('couriers')
    r.start()
    return r, r.game, a

r, g, a = game()
for bad in ({'sx': math.nan, 'sy': 0}, {'sx': True, 'sy': 0}, {'sx': 0}):
    try:
        g.on_input(a, bad)
        raise AssertionError('invalid input accepted')
    except GameError:
        pass
p = g.players[0]
g.on_input(a, {'sx': 5, 'sy': 0})
assert p['sx'] == 1
p.update(x=-6.1, y=p['home'], carrying=False)
g.step()
assert p['carrying']
assert not g.build(0)  # A block must reach the edge.
p.update(x=-1.81, y=0, sx=1, sy=0, input_at=time.time())
g.step()
assert p['x'] <= -1.8  # The unfinished bridge cannot be crossed.
assert g.build(0) and len(g.bridge) == 1 and not p['carrying']
assert g.builds[-1][1] == 0 and p['score'] == 1
for _ in range(2):
    p['carrying'] = True
    assert g.build(0)
assert len(g.bridge) == 3
p.update(x=6.1, y=0, sx=0, sy=0, carrying=True, input_at=time.time())
g.step()
assert p['score'] == 4
# A recorded placement returns at its original time and rewards its owner.
g.bridge = []
g.placements = [[(g.tick + 1, 0)]]
g.step()
assert not g.bridge
g.step()
assert g.bridge == [(0, True)]
g.bridge.extend([(1, False), (1, False)])
p.update(x=6.1, y=0, carrying=True)
g.step()
assert p['score'] == 6
# A different player's echo does not award this player a bonus.
g.bridge = [(1, True), (1, False), (1, False)]
p.update(x=6.1, y=0, carrying=True)
g.step()
assert p['score'] == 7
# Dash requires movement, boosts speed, and cannot be reused until recharged.
p.update(x=-5., y=0., sx=1., sy=0., input_at=time.time(), dash_until=0, dash_ready=0)
g.on_input(a, {'dash': True})
assert p['dash_until'] > g.tick and p['dash_ready'] > g.tick
ready = p['dash_ready']
g.on_input(a, {'dash': True})
assert p['dash_ready'] == ready
before = p['x']
g.step()
assert p['x'] - before > 3.8 / 30
# Echo placements do not score again.
assert p['score'] == 7
# Real frame-driven match, including loop resets and a bot that builds and delivers.
r, g, a = game()
clock = g.last
for n in range(6000):
    clock += 1 / 30
    with r.cond:
        g.frame(clock)
    if r.phase != 'playing':
        break
assert r.phase != 'playing' and g.loop == 3 and len(g.paths) == 3
assert all(len(path) == LOOP_TICKS for loop in g.paths for path in loop)
assert g.placements[0] and g.players[1]['score'] > 0
assert g.final_scores()[g.seats[1]] == g.players[1]['score']
print('Couriers bridge, echoes, and full match passed')
