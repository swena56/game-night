"""Sumo Saucers (#675): in the 🍩 ring arena a bot won't steer straight across the pit for an orb, and the view
carries the meteor's real blast radius for the ghost's aiming ring.

    python3 tests/sumo_ring_orbs.py
"""
import math
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
sys.path.insert(0, os.path.join(ROOT, "tests"))
from games import sumo as m  # noqa: E402
import types  # noqa: E402


class Player:
    def __init__(self, pid, bot=None):
        self.id, self.name, self.bot = pid, pid, bot
        self.g = types.SimpleNamespace()
        self.spectator = self.eliminated = False


class Room:
    def __init__(self, settings, players):
        self.settings = dict(m.Sumo.defaults(), **settings)
        self.players = {p.id: p for p in players}
        self.turn = self.deadline = self.winner = None
        self.phase, self.logs = "playing", []

    def add_log(self, text, kind="info", **_):
        self.logs.append(text)

    def push_fast(self, data):
        pass

    def contenders(self):
        return [p for p in self.players.values() if not p.eliminated]

    def finish(self, winner, text):
        self.phase, self.winner = "over", winner

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


players = [Player("b0", "hard"), Player("b1", "hard")]
room = Room({"arena": "ring"}, players)
g = m.Sumo(room)
g.start(list(players), random.Random(3))
g.new_round(1000.0)
now = 1000.0 + m.COUNTDOWN + 1
g.stage = "play"
check("ring arena has a pit", g.pit > 0)
me, rival = g.saucers
# in the ring's safe band (so the bot isn't busy backing off an edge), with an orb in reach whose straight
# path passes 3.0 from the centre: over the pit's rim (2.2 + a saucer's 0.85)
me.x, me.y = -3.75, 3.0
rival.x, rival.y = 0.0, -7.0         # far away: the bot is free to fetch orbs
g.orbs = [[2.17, 3.0, "heavy"]]
check("that path crosses the pit", g.crosses_pit(me.x, me.y, 2.17, 3.0))
g.bot_next = [0.0, 0.0]
g.bot_think(0, "hard", now)
heading = math.atan2(me.sy, me.sx)
check("the bot doesn't head across the pit for it", not (abs(heading) < 0.2 and math.hypot(me.sx, me.sy) > 0), (me.sx, me.sy))
check("a path round the ring doesn't count as crossing", not g.crosses_pit(-4.0, 0.0, -3.0, 3.0))
g.shrunk_at = now
check("the view has the meteor blast radius", g.view(players[0])["sumo"]["meteorR"] == m.METEOR_R)

print("all ok" if not fails else f"FAILED: {fails}")
sys.exit(1 if fails else 0)
