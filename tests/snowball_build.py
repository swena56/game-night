"""Buildable banks are bounded, shared, destructible and never regrow."""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games import snowball as W
from games.base import GameError

r = server.Room('BANK')
a, b = [r.add_player(n) for n in ('Ann', 'Bo')]
r.switch_game('snowball')
r.settings.update(build=True, map='meadow', extras=False)
r.start()
g = r.game
g.stage = 'play'
t = time.time() + 10
A, B = g.kids
A.x, A.y, A.fx, A.fy = -7, 0, 1, 0
B.x, B.y = 0, 6
assert g.build_bank(0, t)
fi = g.bank_start
assert g.bank_built == [True, False] and g.forts[fi] == W.FORT_HP
assert not g.build_bank(0, t)
view = g.view(a)['snowball']
assert view['fortXY'][fi] == g.fort_xy[fi] and view['bankBuilt'] == [True, False]
# It blocks a throw using the same authoritative fort collision as map cover.
B.x, B.y = -4.9, 0
assert g.throw(0, t + 1, False, at=(B.x, B.y))
assert g.balls[-1][8] == fi
g.land(t + 3)
assert g.forts[fi] == W.FORT_HP - 1
# Destroyed banks stay down even when map forts are set to regrow.
g.forts[fi] = 0
g.fort_down[fi] = t
g.tick_world(.1, t + W.FORT_REGROW + 1)
assert g.forts[fi] == 0
# Invalid or obstructed placement doesn't consume another player's charge.
B.x, B.y, B.fx, B.fy = g.aw - W.BODY, 0, 1, 0
assert not g.build_bank(1, t) and not g.bank_built[1]
try:
    g.on_input(b, {'build': 'yes'})
    raise AssertionError('invalid build accepted')
except GameError:
    pass
print('snowball build: placement, shared collision, destruction and limits passed')

# A practice-to-match transition retains the same scene slot count so a
# connected 3D client can render the new bank without rebuilding the scene.
r2 = server.Room('DRBL')
p1, p2 = [r2.add_player(n) for n in ('Ann', 'Bo')]
r2.switch_game('snowball')
r2.settings.update(build=True, drill='aim', map='meadow')
r2.start()
g2 = r2.game
before = g2.view(p1)['snowball']
assert not before['build'] and len(before['forts']) == before['bankStart'] + 2
g2.finish_drill(g2.go_at)
with r2.cond:
    g2.frame(g2.drill_result_at + .01)
after = g2.view(p1)['snowball']
assert after['build'] and len(after['forts']) == len(before['forts'])
print('snowball build: practice transition preserves renderer slots')
