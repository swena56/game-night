"""Practice drills use live throws, report progress and reset before the scored match."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games import snowball as W
from games.base import GameError


def setup(kind):
    room = server.Room('DRIL')
    a, b = [room.add_player(name) for name in ('Ann', 'Bo')]
    room.switch_game('snowball')
    room.settings.update(drill=kind, map='meadow', extras=True)
    room.start()
    game = room.game
    game.stage = 'play'
    return room, game, a, b


for kind in W.DRILL_GOALS:
    room, g, ann, bo = setup(kind)
    t = g.go_at + 1
    a, b = g.kids
    a.x, a.y, b.x, b.y = -2, 6, 2, 6
    assert g.throw(0, t, False)
    if kind == 'dodge':
        b.x += 4.0
    g.land(t + 2)
    if kind == 'aim':
        assert g.drill_progress == [1, 0]
    if kind == 'dodge':
        assert g.drill_progress == [0, 1]
    assert all(k.points == 0 for k in g.kids)
    assert g.view(ann)['snowball']['drill']['kind'] == kind
    if kind == 'cover':
        # Meadow's vertical fort at x=-2.4 intercepts a shot at a nearby kid.
        a.x, a.y, b.x, b.y = -5, 0, -1.7, 0
        assert g.throw(0, t + 3, False)
        assert g.balls[-1][8] >= 0
        g.land(t + 5)
        assert g.drill_progress == [0, 1]
    try:
        g.on_input(bo, {'skip_drill': True})
        raise AssertionError('non-host skipped drill')
    except GameError:
        pass
    g.on_input(ann, {'skip_drill': True})
    assert g.stage == 'result' and room.phase == 'playing'
    assert g.view(ann)['snowball']['drill']['progress'] == g.drill_progress
    with room.cond:
        assert g.frame(g.drill_result_at + 0.01)
    assert g.drill == 'off' and g.stage == 'countdown' and g.extras
    assert all(k.points == k.hits == k.pips == 0 for k in g.kids)
    assert not g.balls and room.phase == 'playing'

print('snowball drills: aiming, cover, dodging, skip authorization and clean match reset passed')

# Keep the same field and seat/team indices when a player leaves a team warm-up.
room = server.Room('TEAM')
players = [room.add_player(name) for name in ('Ann', 'Bo', 'Cy', 'Di')]
room.switch_game('snowball')
room.settings.update(drill='aim', map='mix', teams=True)
room.start()
g = room.game
old_map, old_seats, old_teams = g.map, list(g.seats), list(g.team)
with room.cond:
    room.leave(players[1])
    g.finish_drill(g.go_at)
    g.frame(g.drill_result_at + 0.01)
assert (g.map, g.seats, g.team) == (old_map, old_seats, old_teams)
assert not g.active(1) and g.active(2) and g.side(2) == 0
print('snowball drills: field and team seats preserved after a departure')

# A wide throw that misses a stationary target is not a dodge; an actual dodge
# counts even if the target moves far away from the landing shadow.
room, g, ann, bo = setup('dodge')
t = g.go_at + 1
a, b = g.kids
a.x, a.y, b.x, b.y = -2, 6, 2, 6
assert g.throw(0, t, False, (3.5, 6))
g.land(t + 2)
assert g.drill_progress[1] == 0
assert g.throw(0, t + 3, False, (2, 6))
b.x = 7
g.land(t + 5)
assert g.drill_progress[1] == 1

# The clock ends practice without ending or scoring the room, including after
# serializing and restoring the live game state.
import pickle
room, g, ann, bo = setup('aim')
room = pickle.loads(pickle.dumps(room))
g = room.game
g.stage = 'play'
g.last = g.end_at - 0.05
with room.cond:
    assert g.frame(g.end_at + 0.01)
    assert g.stage == 'result' and room.phase == 'playing'
    assert g.frame(g.drill_result_at + 0.01)
assert g.drill == 'off' and g.stage == 'countdown' and room.phase == 'playing'
assert all(k.points == 0 for k in g.kids)
print('snowball drills: dodge accuracy and timed transition after save passed')
