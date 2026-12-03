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
            assert abs(g.draw_secs() - max(8, speed * (1 - .15 * (level - 1)), g.stroke_minimum_time)) < 1e-8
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

# No active picture accepts another active picture's exact answer or synonym; retired pictures stay indexed for saves.
from games.doodle_art import BASE_COUNT, RETIRED, RETIRED_INDICES
assert BASE_COUNT == 249 and len(DRAWINGS) >= BASE_COUNT  # generated pictures append after the hand-drawn ones
seen = {}
for idx, entry in enumerate(DRAWINGS):
    if entry[0] in RETIRED:
        continue
    for name in {norm(x) for x in (entry[0], *entry[2])}:
        if name in seen and (idx >= 199 or seen[name][0] >= 199):
            raise AssertionError((name, entry[0], seen[name][1][0]))
        seen[name] = (idx, entry)
# Active pools never select retired drawings.
from games import doodle as _D
assert not (set(_D._ACTIVE_INDICES) & RETIRED_INDICES)
assert all(not (set(grp) & RETIRED_INDICES) for grp in _D._BOARD_BY_GROUP)
print('ok: levels, speeds, private strokes, board, pause, old settings and new answers')

# Exercise whole matches using the same event scheduler used by bot simulation.
for mode in ('all', 'race', 'chime'):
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

# Board race: a right answer moves 6 spaces when quick down to 1 at the last second; landing on a space and
# solving a picture collect colors; the gate only lets you up a level with all four colors in hand.
from games import doodle as D
from games.base import GameError
room = server.Room('BOARD')
ann, bo = room.add_player('Ann'), room.add_player('Bo')
room.switch_game('doodle')
room.settings.update(progression='board', mode='all', drawtime=18)
room.start()
g = room.game
clock = [g.t0 + .1]
g.now = lambda: clock[0]
window = g.draw_secs() + D.GRACE_SECS
assert [D.board_steps(f) for f in (0, .1, .2, .4, .6, .8, .99, 1.2)] == [6, 6, 5, 4, 3, 2, 1, 1]
g.board_layouts = [[0, 1, 2, 3] * 4 for _ in range(3)]
# Landing on a space never collects it; you collect the space you stand on when you get the drawing.
g.guess(ann, g.pic[0])  # quick, from GO: nothing to collect, moves 6 onto space 6 (color 1)
assert ann.g.board_pos == 6 and ann.g.board_last == 6 and ann.g.board_colors == 0, (ann.g.board_pos, ann.g.board_colors)
clock[0] = g.t0 + window - .05
g.guess(bo, g.pic[0])  # the slowest right answer still moves one space
assert bo.g.board_pos == 1 and bo.g.board_last == 1 and bo.g.board_colors == 0
def next_picture():
    if g.stage != 'reveal':
        g.reveal(None)
    clock[0] = g.end + .01
    g.process()
    clock[0] = g.t0 + .1
next_picture()
g.guess(ann, g.pic[0])  # standing on space 6 (color 1) and got the drawing: collects it, then moves on
assert ann.g.board_colors == 0b0010 and ann.g.board_got == 1 and ann.g.board_pos == 12
assert g.view(bo)['doodle']['board_race']['players'][0]['got'] == 1
assert g.view(ann)['doodle']['board_race']['players'][0]['last'] == 6
g.reveal(None)
result = g.view(ann)['doodle']
assert result['stage'] == 'reveal' and result['board_race']['players'][0]['got'] == 1
assert result['board_race']['players'][0]['position'] == 12 and result['solvers'][0][0] == ann.id
# Without every color the gate sends you round again.
next_picture()
ann.g.board_pos, ann.g.board_colors = 14, 0b0001
g.guess(ann, g.pic[0])  # collects space 14 (color 1), 14+6=20 passes the gate without all four: round to space 3
assert ann.g.board_level == 1 and ann.g.board_pos == 3 and ann.g.board_colors == 0b0011, (ann.g.board_pos, bin(ann.g.board_colors))
# The last color can be collected on the move that reaches the gate.
next_picture()
ann.g.board_pos, ann.g.board_colors = 15, 0b1011
g.guess(ann, g.pic[0])  # space 15 is color 2: all four, through the gate
assert ann.g.board_level == 2 and ann.g.board_pos == 0 and ann.g.board_colors == 0
next_picture()
assert g.board_levels() == 2, 'board races default to two levels'
ann.g.board_pos, ann.g.board_colors = 16, 0b0111
g.guess(ann, g.pic[0])  # level 2 is the last: through its gate wins
assert g.board_winner == ann.id and g.stage == 'reveal'
assert ann.g.board_pos == 17 and g.view(bo)['doodle']['board_race']['players'][0]['position'] == 17, 'the winner ends on the trophy, past the last gate'
assert g.end - g.now() >= D.BOARD_REVEAL_SECS + 2 - .01, 'time to watch the finale before the results'
view = g.view(bo)['doodle']['board_race']
assert view['spaces'] == 16 and len(view['layouts']) == 2 and view['players'][0]['id'] == ann.id
clock[0] = g.end + .01
g.process()
assert room.phase == 'over' and room.winner == ann.id
print('ok: board steps by speed, color collection, gate laps and level ups')
room = server.Room('BOARDREVEAL')
room.add_player('Ann'); room.add_player('Bo'); room.switch_game('doodle'); room.settings.update(progression='board'); room.start()
g = room.game; g.reveal(None)
assert abs((g.end - g.now()) - D.REVEAL_SECS) < .1, 'nobody moved: no wait for the 3D board'
assert D.board_reveal_secs(6) > D.board_reveal_secs(1) > D.REVEAL_SECS and D.board_reveal_secs(6, True) <= D.BOARD_REVEAL_SECS
clock = [g.end + .01]; g.now = lambda: clock[0]; g.process(); clock[0] = g.t0 + 1
ann = room.players[g.room.contenders()[0].id]
g.guess(ann, g.pic[0])
assert abs((g.end - g.now()) - D.board_reveal_secs(ann.g.board_last)) < .1, 'the board stays up for the hops'
del g.now

# 🧗 Board stages: the leader's level picks the picture's tier, each player's own level sets their help.
from games.doodle_art import TIERS
room = server.Room('STAGES')
ann, bo = room.add_player('Ann'), room.add_player('Bo')
room.switch_game('doodle'); room.settings.update(progression='board', board_levels=3); room.start()
g = room.game
assert g.stage_of(1) == 1 and g.stage_of(2) == 2 and g.stage_of(3) == 3
assert TIERS[g.queue[0]] == 1, 'everyone on level 1: warm-up pictures'
assert g.view(ann)['doodle']['board_race']['stage']['mine'] == 1
ann.g.board_level = 3
for _ in range(6):
    g.reveal(None); clock = [g.end + .01]; g.now = lambda: clock[0]; g.process(); del g.now
    assert TIERS[g.queue[-1]] in (2, 3) or not any(TIERS[i] in (2, 3) and i not in g.queue[:-1] and DRAWINGS[i][1] in D.BOARD_GROUPS[(g.round - 1) % 4] for i in range(len(DRAWINGS))), 'a leader on level 3: expert pictures'
assert len(set(g.queue)) == len(g.queue), 'no picture twice in a race'
assert g.view(bo)['doodle']['board_race']['stage'] == {'picture': 3, 'picture_name': 'Expert', 'mine': 1, 'name': 'Warm-up', 'note': D.STAGES[1]['note']}
clock = [g.t0 + .4 * g.draw_secs()]; g.now = lambda: clock[0]; g.draw_now = lambda: clock[0]
assert set(g.view(bo)['doodle']['hint']) <= {'_', ' '} and g.view(bo)['doodle']['hint'], 'level 1: blanks at 35% drawn'
assert g.view(ann)['doodle']['hint'] == '' and g.view(ann)['doodle']['category'], 'level 3: no blanks yet, category from 30%'
clock[0] = g.t0 + .2 * g.draw_secs()
assert g.view(ann)['doodle']['category'] is None, 'level 3: no category at first'
clock[0] = g.t0 + .4 * g.draw_secs()
assert g.view(bo)['doodle']['category'], 'level 1 always sees the category'
clock[0] = g.t0 + g.draw_secs() + D.GRACE_SECS - .1
assert g.view(ann)['doodle']['hint'][0] == '_' or g.pic[0][0] == ' ', 'level 3: never a first letter'
assert sum(c not in '_ ' for c in g.view(ann)['doodle']['hint']) == 0, 'level 3: no late letters'
assert sum(c not in '_ ' for c in g.view(bo)['doodle']['hint']) >= 1, 'level 1: letters by the end'
assert D.board_steps(.99, D.STAGES[3]['min_steps']) == 2 and D.board_steps(.99) == 1
clock[0] = g.t0 + .01
vb, va = g.view(bo)['doodle'], g.view(ann)['doodle']
assert 'dots' in vb and 'dots' not in va, 'only warm-up players get dots'
assert vb['dots'] == D.junction_dots(D.junctions(g.stroke_points), g.shown()) and len(vb['dots']) <= 6
del g.now, g.draw_now

# Dots only mark where lines meet: a T joint and a crossing, never points along a line or a loose end.
lines = [D.stroke_points(p) for p in ('M0 0 L20 0', 'M10 0 L10 20', 'M0 15 L20 15', 'M40 40 L60 40')]
meets = D.junctions(lines)
assert sorted((round(x), round(y)) for x, y, _ in meets) == [(10, 0), (10, 15)], meets
assert D.junction_dots(meets, 0) and D.junction_dots(meets, 3) == [], 'once every line through a joint has started, its dot goes'
assert D.junction_dots(meets, 2) == [[10.0, 15.0, 2]], 'a joint stays while a line through it is still to come'
# expert pictures mix up their stroke order, the same way every time
g2 = room.game
picture_id = g2.queue[3]
g2.pick_board_picture = lambda: picture_id  # Replay the same picture in board mode.
import random as _r

def expert_picture():
    g2.round = 3
    g2.queue = g2.queue[:3]
    g2.rng = _r.Random(1)
    g2.new_picture()
    return list(g2.pic[3]), g2.scene

a1, scene1 = expert_picture()
a2, scene2 = expert_picture()
assert a1 == a2 and scene1 == scene2 and g2.pic_stage == 3
orig = [p for path in DRAWINGS[picture_id][3] for p in __import__('re').split(r'(?=M)', path) if p.strip()]
if not scene1 and len(orig) > 2:
    assert sorted(a1) == sorted(orig) and a1[-1] == orig[0], 'outline drawn last'
# classic rooms keep the usual hints
room = server.Room('CLASSIC'); ann = room.add_player('Ann'); room.add_player('Bo'); room.switch_game('doodle'); room.settings.update(progression='classic'); room.start()
assert room.game.help_for(ann) is D.CLASSIC_HELP and room.game.picture_stage() is None
print('ok: board stages pick harder pictures for the leader and give trailing players more help')

# New rooms default to one guess; older saves without the setting keep two.
room = server.Room('DEFAULTTRIES'); room.add_player('Ann'); room.add_player('Bo'); room.switch_game('doodle')
assert room.settings['attempts'] == 1
room.start(); assert room.game.max_tries() == 1
player = next(iter(room.players.values()))
room.game.stage = 'draw'; room.game.t0 = room.game.now() - 1
room.game.act(player, {'type': 'guess', 'text': 'zzzz'})
assert room.game.view(player)['doodle']['tries_left'] == 0
room.game.s.pop('attempts'); assert room.game.max_tries() == 2

# Two guesses per picture when selected, then you sit it out; when everyone is out the picture ends.
room = server.Room('TRIES')
ann, bo = room.add_player('Ann'), room.add_player('Bo')
room.switch_game('doodle'); room.settings['attempts'] = 2; room.start()
g = room.game
clock = [g.t0 + 1]; g.now = lambda: clock[0]
g.act(ann, {'type': 'guess', 'text': 'zzzz'})
assert g.view(ann)['doodle']['tries_left'] == 1

g.act(ann, {'type': 'guess', 'text': 'qqqq'})

try:
    g.act(ann, {'type': 'guess', 'text': g.pic[0]}); raise AssertionError('third guess allowed')
except GameError as e:
    assert 'all your guesses' in str(e)
assert g.stage == 'draw'
g.act(bo, {'type': 'guess', 'text': 'zzzz'}); 
g.act(bo, {'type': 'guess', 'text': 'qqqq'})
assert g.stage == 'reveal' and g.view(ann)['doodle']['answer'] == g.pic[0]
g.reveal(None); clock[0] = g.end + .01; g.process()
assert g.round == 2 and g.view(ann)['doodle']['tries_left'] == 2
print('ok: two guesses per picture, then locked out until the next one')

# 🔔 Chime in first: the first to chime holds the picture (it stops drawing) and only they may answer.
room = server.Room('CHIME')
ann, bo = room.add_player('Ann'), room.add_player('Bo')
room.switch_game('doodle')
room.settings.update(progression='board', mode='chime')
room.start()
g = room.game
clock = [g.t0 + 2]; g.now = lambda: clock[0]
t0 = g.t0
g.act(ann, {'type': 'chime'})
shown = g.shown(); view = g.view(bo)['doodle']
assert view['chime']['pid'] == ann.id
clock[0] += 5
assert g.shown() == shown and g.view(bo)['doodle']['drawn'] == view['drawn'], 'drawing must wait during a chime'
try:
    g.act(bo, {'type': 'guess', 'text': g.pic[0]}); raise AssertionError('rival answered during a chime')
except GameError as e:
    assert 'chimed in first' in str(e)
clock[0] += D.CHIME_SECS
g.process()  # ran out of time: a try spent, the drawing resumes where it stopped
assert g.chime is None and g.tries[ann.id] == 1 and abs(g.t0 - (t0 + D.CHIME_SECS + 5)) < 1e-6
g.act(bo, {'type': 'chime'})
clock[0] += 3
g.act(bo, {'type': 'guess', 'text': g.pic[0]})  # right: steps measured when Bo chimed (2 s in)
assert g.stage == 'reveal' and g.solvers[0][0] == bo.id and bo.g.board_last == D.board_steps(2 / (g.draw_secs() + D.GRACE_SECS))
# Sending a guess without chiming first chimes in for you.
g.reveal(None); clock[0] = g.end + .01; g.process(); clock[0] = g.t0 + 1
g.act(ann, {'type': 'guess', 'text': 'zzzz'})
assert g.chime is None and g.tries[ann.id] == 1 and g.stage == 'draw'
print('ok: chime in first holds the picture, stops the drawing and times out to a spent try')
del g.now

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

for mode in ('all', 'race', 'chime'):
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
    assert len(game.gallery) >= 6, mode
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
fast_before = room.fast_ver
clock[0] = 101
assert not g.frame(clock[0]) and room.fast_ver == fast_before + 1
import json as _json
delta = _json.loads(room.fast)
assert delta['i'] == 0 and delta['d'] == 'M0.000 0.000 L50.000 0.000'
assert g.view(b)['doodle']['strokes'] == ['M0.000 0.000 L50.000 0.000']
print('ok: only reached pen coordinates are sent and mid-stroke deltas use push_fast')

# New rooms default to a 🎲 board race with 🔔 chime in first.
room = server.Room('DEFAULTS')
room.add_player('Ann'); room.add_player('Bo'); room.switch_game('doodle')
assert room.settings['progression'] == 'board' and room.settings['mode'] == 'chime', (room.settings['progression'], room.settings['mode'])
print('ok: Doodle Dash defaults to a chime-in board race')

# Generated art (tools/doodle_gen.py): every extra drawing and scene passes the same checks the generator uses,
# and scenes come up in play with the answer unchanged and the phrase shown at the reveal.
import subprocess
assert subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), '..', 'tools', 'doodle_gen.py'), 'check'],
                      capture_output=True).returncode == 0, 'tools/doodle_gen.py check'
from games.doodle_art import SCENES
import games.doodle as DD
if SCENES:
    old, DD.SCENE_CHANCE = DD.SCENE_CHANCE, 1.0
    room = server.Room('SCENE'); room.add_player('Ann'); room.add_player('Bo'); room.switch_game('doodle'); room.settings.update(progression='classic'); room.start()
    g = room.game
    if g.pic[0] not in SCENES:  # redraw this round as a picture that has scenes
        g.queue[g.round - 1] = next(i for i, d in enumerate(DRAWINGS) if d[0] in SCENES)
        g.round -= 1; g.new_picture()
    assert g.scene and g.scene in g.pic[2], g.scene
    look = next(v for v in SCENES[g.pic[0]] if v['phrase'] == g.scene)
    assert g.pic[3] == [p for path in look['strokes'] for p in re.split(r'(?=M)', path) if p.strip()]
    g.reveal(None)
    assert g.view(room.players[room.order[0]])['doodle']['scene'] == g.scene
    DD.SCENE_CHANCE = old
print(f'ok: generated art checks out and {sum(map(len, SCENES.values()))} scenes play')

# Bots don't always try: now and then each one is stumped and sits a picture out (easy bots more often).
import random as _skip_r
room = server.Room('STUMP'); room.add_player('Ann'); room.add_bot('easy'); room.add_bot('hard')
easy, hard = [q for q in room.players.values() if q.bot]
room.switch_game('doodle'); room.settings.update(progression='classic'); room.start()
g = room.game
g.pic_stage = None
_skip_r.seed(7)
tries = {easy.id: 0, hard.id: 0}
for _ in range(600):
    g.plan_bots()
    for pid in {pid for _, pid, _ in g.plans}:
        tries[pid] += 1
sat_out = {pid: 1 - n / 600 for pid, n in tries.items()}
assert 0.18 < sat_out[easy.id] < 0.40 and 0.03 < sat_out[hard.id] < 0.15 and sat_out[easy.id] > sat_out[hard.id], sat_out
print(f'ok: bots sometimes sit a picture out (easy {sat_out[easy.id]:.0%}, hard {sat_out[hard.id]:.0%})')

# Irregular English plurals match without letting one picture steal another's name.
for ans, guess in (('fox', 'foxes'), ('butterfly', 'butterflies'), ('leaf', 'leaves'), ('city', 'cities'),
                   ('volcano', 'volcanoes'), ('scarf', 'scarves'), ('trophy', 'trophies'), ('wrench', 'wrenches')):
    assert D.is_answer(D.norm(guess), {D.norm(ans)}), (ans, guess)
assert not D.is_answer(D.norm('mouse'), {D.norm('house')}) and not D.is_answer(D.norm('lock'), {D.norm('clock')})

# Consecutive matches in the same room remember recently drawn pictures and avoid repeats.
room = server.Room('RECENT')
room.add_player('Ann'); room.add_player('Bo')
room.switch_game('doodle'); room.settings.update(progression='classic', pictures=10)
room.start()
for _ in range(9):
    room.game.new_picture()
first = set(room.game.queue)
room.game.finish_game()
room.start(); second = set(room.game.queue)
assert first.isdisjoint(second), (first, second)

# Close misses give private feedback without giving away the answer.
assert D.is_close_miss('sandwich', 'club sandwich', [])
assert D.is_close_miss('elefant', 'elephant', [])
assert D.is_close_miss('pine', 'pineapple', [])
assert not D.is_close_miss('dog', 'cat', []) and not D.is_close_miss('hat', 'cat', [])
room = server.Room('CLOSE'); a, b = room.add_player('Ann'), room.add_player('Bo')
room.switch_game('doodle'); room.settings.update(progression='classic', mode='all', attempts=2); room.start()
g = room.game; g.pic = ('club sandwich', 'Food', [], ['M0 0 L50 50']); g.t0 = g.now() - 2
g.act(a, {'type': 'guess', 'text': 'sandwich'})
assert g.view(a)['doodle']['close_miss'] is True and g.view(b)['doodle']['close_miss'] is False
# Post-game highlights include quickest draw, best streak, and most solved.
g.act(a, {'type': 'guess', 'text': 'club sandwich'})
g.reveal(a)
g.new_picture()
g.t0 = g.now() - 4
g.act(a, {'type': 'guess', 'text': g.pic[0]})
g.reveal(a)
g.finish_game()
over = g.view(a)['doodle']
assert over['highlights']['quickest']['pid'] == a.id and over['highlights']['quickest']['answer'] == 'club sandwich'
assert over['highlights']['streak'] == {'pid': a.id, 'count': 2}
assert over['highlights']['most'] == {'pid': a.id, 'count': 2, 'total': 2}
assert over['gallery'][0]['fastest']['pid'] == a.id
# Hyphenated answers keep their hyphen in hints and never waste late-letter reveals on punctuation.
room = server.Room('HYPHEN'); a, b = room.add_player('Ann'), room.add_player('Bo')
room.switch_game('doodle'); room.settings.update(progression='classic', mode='all'); room.start()
g = room.game; g.pic = ('yo-yo', 'Thing', ['yoyo'], ['M0 0 L50 50']); g._extra_spots = None
assert g.hint(0.6) == '__-__' and g.hint(0.9) == 'Y_-__'
g.t0 = g.now() - g.draw_secs() - D.GRACE_SECS + 0.1
assert 2 not in g.extra_letters() and g.hint(1.0)[2] == '-'
# Picture twists (Golden 2x, Rainbow +2), streak tracking, and streak breaker.
room = server.Room('FUN'); a, b = room.add_player('Ann'), room.add_player('Bo')
room.switch_game('doodle'); room.settings.update(progression='classic', mode='race', twists=True); room.start()
g = room.game
assert g.twist is None, 'round 1 stays twist-free'
g.twist = 'golden'; g.t0 = g.now() - 2
g.act(a, {'type': 'guess', 'text': g.pic[0]})
assert g.solvers[0][1] >= 10 and g.gallery[-1]['twist'] == 'golden', (g.solvers, g.gallery[-1]['twist'])
assert g.view(a)['doodle']['twist']['id'] == 'golden'
# Breaking a rival's 3-streak logs a Streak Breaker moment and exposes live runs.
a.g.run = 3
g.new_picture(); g.twist = 'rainbow'; g.t0 = g.now() - 2
assert g.view(b)['doodle']['runs'] == {a.id: 3}
g.act(b, {'type': 'guess', 'text': g.pic[0]})
assert a.g.run == 0 and any(m['kind'] == 'moment' and 'broke' in m['text'] for m in room.log)
# Twists can be turned off in room settings.
room = server.Room('NOTWIST'); room.add_player('Ann'); room.add_player('Bo')
room.switch_game('doodle'); room.settings.update(progression='classic', pictures=15, twists=False); room.start()
for _ in range(14):
    assert room.game.twist is None
    room.game.new_picture()
print('ok: plural matching, room-level repeat avoidance, close-miss, hyphen hints, twists, streaks, and match highlights')

# Optional collisions affect every other piece on the same colored space and level, preserving colors.
room = server.Room('BUMP')
a, b, c, d = [room.add_player(name) for name in ('A', 'B', 'C', 'D')]
room.switch_game('doodle'); room.settings.update(progression='board', send_back=True, catch_up=False); room.start()
g = room.game
a.g.board_pos = 0
b.g.board_pos, b.g.board_colors = 6, 15
c.g.board_pos, c.g.board_colors = 6, 15
d.g.board_pos, d.g.board_level = 6, 2
g.board_move(a, 0, first=True)
assert (b.g.board_pos, b.g.board_colors, c.g.board_pos, c.g.board_colors) == (6, 15, 6, 15)
assert d.g.board_pos == 6 and len(g.board_challenges) == 2
g.round += 1
g.resolve_challenges(a)
assert (b.g.board_pos, b.g.board_colors, c.g.board_pos, c.g.board_colors) == (0, 15, 0, 15)
assert next(q for q in g.view(b)['doodle']['board_race']['players'] if q['id'] == b.id)['sent_back']
g.round += 1
assert not next(q for q in g.view(b)['doodle']['board_race']['players'] if q['id'] == b.id)['sent_back']
# GO is safe, including when a move wraps around to it.
a.g.board_pos, a.g.board_colors = 16, 0
b.g.board_pos = 0
g.board_move(a, 1)
assert a.g.board_pos == 0 and b.g.board_pos == 0
# The rule defaults off, including for old saved settings.
g.s.pop('send_back', None)
a.g.board_pos, b.g.board_pos = 0, 6
g.board_move(a, 0)
assert b.g.board_pos == 6
print('ok: optional board send-back, safe GO, retained colors and level isolation')
