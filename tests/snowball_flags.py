"""Capture-the-flag is team-scored, server-authoritative and resets flags safely."""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games import snowball as W

room = server.Room('FLAG')
a, b = [room.add_player(n) for n in ('Ann', 'Bo')]
room.switch_game('snowball')
room.settings.update(mode='flags', teams=False, extras=True, map='meadow')
room.start()
g = room.game
g.stage = 'play'
assert g.teams and g.flag_mode and not g.extras
assert g.view(a)['snowball']['flagMode']
now = time.time() + 10
red, blue = g.kids
red.x, red.y = g.flag_homes[1]
blue.x, blue.y = (0, 6)
g.tick_flags(now)
assert g.flag_carriers == [-1, 0]
red.x, red.y = g.flag_homes[0]
g.tick_flags(now + 1)
assert g.flag_carriers == [-1, -1] and g.flag_scores == [1, 0]
assert g.team_points(0) == 1 and red.points == 1
# Team totals remain intact if the capturing player leaves.
a.eliminated = True
assert g.team_points(0) == 1
a.eliminated = False
# A capture is held until your own flag has returned.
red.x, red.y = g.flag_homes[1]
blue.x, blue.y = g.flag_homes[0]
g.tick_flags(now + 2)
assert g.flag_carriers == [1, 0]
red.x, red.y = g.flag_homes[0]
g.tick_flags(now + 3)
assert g.flag_scores == [1, 0] and g.flag_carriers == [1, 0]
blue.frozen_until = now + 10
g.tick_flags(now + 4)
assert g.flag_scores == [2, 0] and g.flag_carriers == [-1, -1]
# A knockdown returns the flag without granting a capture.
red.x, red.y = g.flag_homes[1]
g.tick_flags(now + 5)
assert g.flag_carriers[1] == 0
red.knock_until = now + 10
g.tick_flags(now + 6)
assert g.flag_carriers[1] == -1 and g.flag_scores == [2, 0]
# Snow-ins don't add match points; normal scoring still applies outside flag mode.
red.knock_until = 0
red.pips = 2
before = list(g.flag_scores)
g.hit(0, 1, 1, now + 12)
assert g.flag_scores == before and blue.points == 0
assert g.state(now + 12)['flags'] == [-1, -1]
print('snowball flags: pickup, capture, contested base, returns and scoring passed')

# Every human on the winning side receives a win and a history entry.
r = server.Room('TEAM')
players = [r.add_player(name) for name in ('Ann', 'Bo', 'Cy', 'Di')]
r.switch_game('snowball')
r.settings.update(mode='flags', map='meadow')
r.start()
g = r.game
g.flag_scores = [2, 1]
g.kids[0].points = 2
g.end()
assert [p.wins for p in players] == [1, 0, 1, 0]
assert [p['won'] for p in r.history[-1]['players']] == [True, False, True, False]
print('snowball flags: all winning teammates receive credit')
