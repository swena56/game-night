"""Co-op waves share lives and credit every surviving human on victory."""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games import snowball as W
from games.base import GameError


def setup():
    r = server.Room('WAVE')
    p = [r.add_player(n) for n in ('Ann', 'Bo', 'Creature')]
    p[2].bot = 'normal'
    r.switch_game('snowball')
    r.settings.update(mode='waves', map='meadow')
    r.start()
    g = r.game
    g.stage = 'play'
    return r, g, p

r, g, p = setup()
assert g.wave_mode and g.teams and g.team == [0, 0, 1] and not g.extras
now = time.time() + 20
# A teammate hit by a creature costs one shared life, not the creature team points.
g.kids[0].pips = 2
g.hit(0, 2, 1, now)
assert g.wave_lives == 4 and g.kids[2].points == 0
for wave in range(1, 4):
    assert g.wave == wave
    g.stage = 'play'
    for hit in range(g.wave_target):
        g.kids[2].pips = 2
        g.hit(2, hit % 2, 1, now + hit)
    with r.cond:
        assert g.tick_waves(now + 10)
    if wave < 3:
        assert r.phase == 'playing' and g.stage == 'countdown'
    else:
        assert r.phase == 'over'
assert [p.wins for p in p] == [1, 1, 0]
assert [x['won'] for x in r.history[-1]['players']] == [True, True, False]

r, g, p = setup()
g.wave_lives = 1
g.kids[0].pips = 2
g.hit(0, 2, 1, now)
with r.cond:
    assert g.tick_waves(now + 1)
assert r.phase == 'over' and not any(player.wins for player in p)

r = server.Room('NOBT')
r.add_player('Ann'); r.add_player('Bo'); r.switch_game('snowball'); r.settings['mode'] = 'waves'
try:
    r.start()
    raise AssertionError('wave mode accepted no bots')
except GameError:
    pass
print('snowball waves: team assignment, shared lives, three waves, victory, defeat and validation passed')

r, g, p = setup()
g.end_at = now + 1
with r.cond:
    assert g.tick_waves(now + 2)
assert r.phase == 'over' and 'Time ran out' in r.history[-1]['text']
assert not any(player.wins for player in p)
print('snowball waves: an unfinished wave ends at its time limit')

r, g, p = setup()
g.hit(2, 0, 1, now)
assert g.kids[2].pips == 1 and g.wave_kills == 0
g.hit(2, 0, 1, now + 1)
assert g.kids[2].pips == 0 and g.wave_kills == 1
print('snowball waves: creatures take two hits, while players take three')
