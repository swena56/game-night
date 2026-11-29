"""Doodle Dash configurable attempts and buzz-in answer windows."""
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games.base import GameError
from games import doodle as D


def game(mode, attempts=2, answer_time=7):
    room = server.Room('SETTINGS')
    a, b = room.add_player('Ann'), room.add_player('Bo')
    room.switch_game('doodle')
    room.settings.update(progression='classic', mode=mode, attempts=attempts, answer_time=answer_time)
    room.start()
    g = room.game
    clock = [g.t0 + 1]
    g.now = lambda: clock[0]
    return room, g, a, b, clock


for mode in ('all', 'race', 'chime'):
    for limit in (1, 2, 3):
        room, g, a, b, clock = game(mode, limit)
        assert g.view(a)['doodle']['max_tries'] == limit
        for n in range(limit):
            g.act(a, {'type': 'guess', 'text': 'zzzznotapicture'})
            assert g.tries_left(a) == limit - n - 1
        assert g.stage == 'draw'
        try:
            g.act(a, {'type': 'guess', 'text': g.pic[0]})
            raise AssertionError('allowed an extra guess')
        except GameError as exc:
            assert 'all your guesses' in str(exc)
        for _ in range(limit):
            g.act(b, {'type': 'guess', 'text': 'zzzznotapicture'})
        assert g.stage == 'reveal'
        clock[0] = g.end + 0.1
        g.process()
        assert g.tries_left(a) == limit

for seconds in (7, 12, 20):
    room, g, a, b, clock = game('chime', 3, seconds)
    start = g.t0
    g.act(a, {'type': 'chime'})
    v = g.view(a)['doodle']
    assert v['answer_time'] == seconds and v['chime']['secs'] == seconds
    clock[0] += seconds - 0.1
    g.process()
    assert g.chime and g.tries_left(a) == 3
    clock[0] += 0.2
    g.process()
    assert g.chime is None and g.tries_left(a) == 2
    assert abs(g.t0 - start - seconds - 0.1) < 1e-6
    g.act(b, {'type': 'guess', 'text': g.pic[0]})
    assert g.stage == 'reveal' and g.solvers[0][0] == b.id

# Actions at or after a deadline cannot beat the asynchronous ticker.
for mode in ('all', 'race', 'chime'):
    for action in ({'type': 'guess'}, {'type': 'chime'} if mode == 'chime' else None):
        if action is None:
            continue
        room, g, a, b, clock = game(mode)
        action = {**action, 'text': g.pic[0]}
        clock[0] = g.end
        try:
            g.act(a, action)
            raise AssertionError('accepted an action at the picture deadline')
        except GameError as exc:
            assert 'Time is up' in str(exc)
        assert not g.solvers and a.g.score == 0
        g.process()
        assert g.stage == 'reveal'

room, g, a, b, clock = game('chime')
g.act(a, {'type': 'chime'})
clock[0] = g.chime['until']
for player, action in ((a, {'type': 'guess', 'text': g.pic[0]}), (b, {'type': 'chime'})):
    try:
        g.act(player, action)
        raise AssertionError('accepted an action at the chime deadline')
    except GameError as exc:
        assert 'answer time is up' in str(exc)
assert not g.solvers and a.g.score == 0
g.process()
assert g.chime is None and g.tries_left(a) == 1
g.act(b, {'type': 'guess', 'text': g.pic[0]})
assert g.solvers[0][0] == b.id

# Bots use the same buzz duration and are barred once their configured tries are spent.
room = server.Room('BOTSETTINGS')
human = room.add_player('Ann')
room.add_bot('normal')
bot = next(p for p in room.players.values() if p.bot)
room.switch_game('doodle')
room.settings.update(progression='classic', mode='chime', attempts=1, answer_time=20)
room.start()
g = room.game
clock = [g.t0 + 1]; g.now = lambda: clock[0]
g.ring(bot, bot_text='zzzznotapicture')
assert g.chime['until'] - g.chime['at'] == 20
clock[0] = g.chime['bot_at'] + 0.01
g.process()
assert g.tries_left(bot) == 0 and g.chime is None

# Rooms saved before these settings and a buzz saved before its duration was recorded.
room, g, a, b, clock = game('chime')
g.s.pop('attempts'); g.s.pop('answer_time')
assert g.max_tries() == 2 and g.answer_time() == 7
g.act(a, {'type': 'chime'})
del g.chime['secs']
assert g.view(a)['doodle']['chime']['secs'] == 7
print('ok: configurable attempts, buzz windows, timeouts and old saved rooms')
