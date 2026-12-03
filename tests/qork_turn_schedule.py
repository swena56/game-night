"""Feedback #2417: departures do not give remaining players extra Cupper turns."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server


def game(laps=1):
    room = server.Room('TEST')
    players = [room.add_player(name) for name in ('A', 'B', 'C', 'D')]
    players[0].unlocked_games = ['qork']
    room.switch_game('qork')
    room.settings['laps'] = laps
    room.start()
    return room, room.game


def finish_round(game):
    game.stage = 'result'
    game.end = game.now() - 1
    game.plans = []
    game.process()


# Leaving before the first turn, after a completed turn, and during the current turn.
for laps in (1, 2, 3):
    for previous_rounds in (0, 1, 2):
        for departing_current in (False, True):
            room, g = game(laps)
            for _ in range(previous_rounds):
                finish_round(g)
            departing = g.cupper if departing_current else next(pid for pid in g.seats if pid != g.cupper)
            room.leave(room.players[departing])
            while room.phase == 'playing':
                finish_round(g)
            counts = [g.cup_turns[pid] for pid in g.seats if pid != departing]
            assert counts == [laps] * 3, (laps, previous_rounds, departing_current, counts)
            assert g.round == g.rounds

# Recalculate again if another player leaves later in the same match.
room, g = game(2)
room.leave(room.players[next(pid for pid in g.seats if pid != g.cupper)])
finish_round(g)
remaining = [pid for pid in g.seats if pid in room.players and pid != g.cupper]
room.leave(room.players[remaining[0]])
while room.phase == 'playing':
    finish_round(g)
assert [g.cup_turns[pid] for pid in g.seats if pid in room.players] == [2, 2]

# A save made before turn tracking keeps its original schedule and can still finish.
room, g = game(1)
del g.cup_turns
room.leave(room.players[next(pid for pid in g.seats if pid != g.cupper)])
while room.phase == 'playing':
    finish_round(g)
print('Qork departure scheduling and legacy-save checks passed')
