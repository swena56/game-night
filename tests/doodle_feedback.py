"""Doodle feedback: progression, board, pause, picture privacy and answer collection."""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games.doodle import DRAWINGS, norm

for count in (6, 10, 15):
    for speed in (12, 18, 25):
        room = server.Room('TEST')
        ann, bo = room.add_player('Ann'), room.add_player('Bo')
        room.switch_game('doodle')
        room.settings.update(pictures=count, drawtime=speed, progression='levels')
        room.start()
        g = room.game
        for number in range(1, count + 1):
            g.round = number
            level = (number - 1) * 3 // count + 1
            assert g.level() == level
            assert abs(g.draw_secs() - max(8, speed * (1 - .15 * (level - 1)))) < 1e-8
        g.round = 1
        g.stage = 'draw'
        g.t0 = g.now() + 10
        g.per = g.draw_secs() / len(g.pic[3])
        g.solvers = []
        view = g.view(ann)['doodle']
        assert view['strokes'] == [] and view['answer'] is None
        assert view['board'] == {ann.id: 0, bo.id: 0}
        g.solvers = [(ann.id, 5)]
        assert g.view(bo)['doodle']['board'][ann.id] == 1
        assert g.view(bo)['doodle']['answer'] is None
        g.reveal(None)
        assert g.view(bo)['doodle']['board'][ann.id] == 1
        g.s.pop('progression')
        assert g.draw_secs() == speed and g.view(bo)['doodle']['board'] is None
        room.paused = time.time()
        assert g.now() == room.paused + g.skew

# No new picture accepts an existing picture's exact answer or synonym.
assert len(DRAWINGS) == 249
seen = {}
for entry in DRAWINGS:
    for name in {norm(x) for x in (entry[0], *entry[2])}:
        if name in seen and (entry in DRAWINGS[199:] or seen[name] in DRAWINGS[199:]):
            raise AssertionError((name, entry[0], seen[name][0]))
        seen[name] = entry
print('ok: levels, speeds, private strokes, board, pause, old settings and new answers')

# Exercise whole matches using the same event scheduler used by bot simulation.
for mode in ('all', 'race'):
    room = server.Room('MATCH')
    human = room.add_player('Ann')
    room.add_bot('normal')
    room.switch_game('doodle')
    room.settings.update(pictures=6, drawtime=12, progression='levels', mode=mode)
    room.start()
    game = room.game
    for _ in range(10000):
        if room.phase == 'over':
            break
        game.on_timeout()
    assert room.phase == 'over', f'{mode} match did not finish'
    assert len(game.gallery) == 6 and len(game.view(human)['doodle']['gallery']) == 6
    assert [e['round'] for e in game.gallery] == list(range(1, 7))
print('ok: full levels matches with bots in both scoring modes')

# Board race: points alone do not advance a level; four different colors do.
room = server.Room('BOARD')
ann, bo = room.add_player('Ann'), room.add_player('Bo')
room.switch_game('doodle')
room.settings.update(progression='board', mode='all', drawtime=18)
room.start()
g = room.game
clock = [g.t0 + 1]
g.now = lambda: clock[0]
for n in range(1, 13):
    assert g.round == n and g.pic[1] in __import__('games.doodle', fromlist=['BOARD_GROUPS']).BOARD_GROUPS[(n - 1) % 4]
    level = (n - 1) // 4 + 1
    g.guess(ann, g.pic[0])
    assert ann.g.board_level == (level + 1 if n % 4 == 0 and n < 12 else level)
    assert bo.g.board_level == 1 and bo.g.board_colors == 0
    if n < 12:
        g.reveal(None)
        clock[0] = g.end + .01
        g.process()
        clock[0] = g.t0 + 1
assert g.board_winner == ann.id and g.stage == 'reveal'
assert g.view(bo)['doodle']['board_race']['players'][0]['id'] == ann.id
clock[0] = g.end + .01
g.process()
assert room.phase == 'over' and room.winner == ann.id
print('ok: independent board levels, category collection and board-race winner')

# Check all drawing points and compound-path splitting, including later pen lifts.
import math, re
from doodle_sheet import points
for name, _, _, strokes in DRAWINGS:
    assert strokes, name
    for path in strokes:
        parts = [p for p in re.split(r'(?=M)', path) if p.strip()]
        assert [line for part in parts for line in points(part)] == points(path), name
        for line in points(path):
            assert len(line) >= 2 and sum(math.dist(a, b) for a, b in zip(line, line[1:])) > .01, name
            assert all(-4 <= x <= 104 and -4 <= y <= 104 for x, y in line), name
print('ok: all drawing points stay on the canvas and pen lifts preserve the art')

for mode in ('all', 'race'):
    room = server.Room('BOTS')
    human = room.add_player('Ann')
    room.add_bot('easy')
    room.add_bot('hard')
    room.switch_game('doodle')
    room.settings.update(progression='board', mode=mode, drawtime=12)
    room.start()
    game = room.game
    for _ in range(30000):
        if room.phase == 'over':
            break
        game.on_timeout()
    assert room.phase == 'over' and len(game.gallery) <= 60, mode
    assert len(game.gallery) >= 12, mode
print('ok: complete board races with bots and both scoring modes')

from games.doodle import stroke_length
for name, _, _, strokes in DRAWINGS:
    for path in strokes:
        measured = sum(math.dist(a, b) for line in points(path) for a, b in zip(line, line[1:]))
        assert abs(stroke_length(path) - measured) < max(.1, measured * .01), name
room = server.Room('PACE')
room.add_player('Ann'); room.add_player('Bo'); room.switch_game('doodle'); room.start()
g = room.game
assert len(g.stroke_starts) == len(g.pic[3]) == len(g.stroke_durations)
assert abs(sum(g.stroke_durations) - g.draw_secs()) < 1e-8
assert all(x > 0 for x in g.stroke_durations)
print('ok: every path has distance-based timing and the picture fits its clock')

# Restored games created before per-stroke timing use their original equal slots.
del g.stroke_starts, g.stroke_durations
assert g.view(room.players[room.order[0]])['doodle']['per'] == g.per
print('ok: older saved drawings retain their timing')

# The current path exposes only the piece the pen has reached, including on reconnect.
room = server.Room('INK')
a, b = room.add_player('Ann'), room.add_player('Bo')
room.switch_game('doodle'); room.start()
g = room.game
g.pic = ('secret', 'Thing', [], ['M0 0 L100 0'])
g.stroke_points = [[(0, 0), (100, 0)]]
g.stroke_starts = [0]; g.stroke_durations = [2]; g.t0 = 100; g.sent = 0
clock = [100.5]; g.now = lambda: clock[0]
ink = g.view(a)['doodle']
assert ink['partial_ink'] and ink['strokes'] == ['M0.000 0.000 L25.000 0.000'] and ink['answer'] is None
assert g.frame(clock[0]) and not g.frame(clock[0])
clock[0] = 101
assert g.frame(clock[0]) and g.view(b)['doodle']['strokes'] == ['M0.000 0.000 L50.000 0.000']
print('ok: only reached pen coordinates are sent and frame updates advance')
