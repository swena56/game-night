"""Sumo Saucers #2168 (20 ideas to make it more fun): the spinner and twin-isle arenas, points / practice / boss
modes, teams, sticky patches, anchor and mirror pickups, saves, low gravity, the safe zone, the next-shrink line.

    python3 tests/sumo_more_fun.py
"""
import os
import random
import sys
import types

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
from games import sumo as m  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


class Player:
    def __init__(self, pid, name, bot=None):
        self.id, self.name, self.bot = pid, name, bot
        self.g = types.SimpleNamespace()
        self.spectator = self.eliminated = False


class Room:
    def __init__(self, settings, players):
        self.settings = dict(m.Sumo.defaults(), **settings)
        self.players = {p.id: p for p in players}
        self.order = [p.id for p in players]
        self.turn = self.deadline = self.winner = None
        self.phase, self.logs, self.fast, self.team = "playing", [], None, None
        self.game = None

    def add_log(self, text, kind="info", **_):
        self.logs.append(text)

    def moment(self, text, *a, **k):
        self.logs.append(text)

    def push_fast(self, data):
        self.fast = data

    def seated(self):
        return [self.players[i] for i in self.order if not self.players[i].spectator]

    def contenders(self):
        return [p for p in self.seated() if not p.eliminated]

    def finish(self, winner, text, team_winner_ids=None, draw=False):
        self.phase, self.winner, self.team = "over", winner, team_winner_ids
        self.add_log(text)


def match(levels, seed, secs=1800, **settings):
    random.seed(seed)
    players = [Player(f"p{k}", f"{lv}{k}", lv) for k, lv in enumerate(levels)]
    room = Room(settings, players)
    g = m.Sumo(room)
    room.game = g
    t = 1000.0
    g.start(list(players), random.Random(seed))
    g.last_frame = t
    g.next_at = t + m.COUNTDOWN
    kinds = {}
    while room.phase == "playing" and t < 1000 + secs:
        t += 1 / 60
        g.frame(t)
        for e in (room.fast or {}).get("ev", []):
            kinds.setdefault(e[1], set()).add(e[0])
    return room, g, {k: len(v) for k, v in kinds.items()}


for arena in ("spinner", "isles"):
    room, g, ev = match(["normal", "hard", "normal"], 11, arena=arena)
    check(f"{arena} arena: a bot match finishes", room.phase == "over", ev)
room, g, ev = match(["normal", "normal"], 3, mode="points")
check("points mode finishes", room.phase == "over", room.logs[-3:])
check("points: ring-outs score and saucers respawn", ev.get("n", 0) > 0, ev)
room, g, ev = match(["normal", "normal"], 4, mode="practice")
check("practice ends with a recap", room.phase == "over" and "📊" in room.logs[-1] or "📊" in " ".join(room.logs[-3:]))
room, g, ev = match(["hard", "hard", "hard"], 5, mode="boss")
check("boss mode: the giant is in the arena", len(g.saucers) == 4 and g.saucers[-1].boss)
check("boss mode finishes one way or the other", room.phase == "over", room.logs[-1])
room, g, ev = match(["normal"] * 4, 6, teams=True)
check("teams: the match is won by a pair", room.phase == "over" and room.team and len(room.team) == 2, room.logs[-1])
room, g, ev = match(["normal", "normal", "normal"], 8, lowgrav=True, secs=200)
check("low gravity is warned, then starts", ev.get("l", 0) > 0 and ev.get("L", 0) > 0, ev)

# unit checks
players = [Player("a", "A"), Player("b", "B")]
room = Room({}, players)
g = m.Sumo(room)
room.game = g
g.start(list(players), random.Random(1))
t = g.next_at + 0.01
g.frame(t)
a, b = g.saucers
a.anchor = True
a.vx, a.vy = 6.0, 0.0
g.dash(0, t)
check("⚓ anchor: the dash is a hard stop", abs(a.vx) < 1 and a.anchor_until > t)
a.x, a.y, a.vx, a.vy = -1.0, 0.0, 8.0, 0.0
b.x, b.y, b.vx, b.vy = 0.5, 0.0, 0.0, 0.0
b.mirror = True
g.collide(t)
check("🪞 mirror: the shove bounces back", a.vx < 0 and abs(b.vx) < 0.01 and not b.mirror, (a.vx, b.vx))
a.x, a.y, a.vx, a.vy = g.radius + 0.1, 0.0, -2.0, 0.0
a.over_rim = False
g.bumpers = [False] * m.BUMPERS
g.edges(t)
a.x = g.radius - 1.0
g.edges(t)
check("🛟 back from over the rim: a save", g.stats[0]["saves"] == 1 and a.turbo_until > t)
g.goo = [[0.0, 0.0, t + 5]]
b.x, b.y, b.vx, b.vy = 0.0, 0.0, 5.0, 0.0
b.sx = b.sy = 0.0
g.integrate(0.1, t)
check("🍯 sticky ground slows you hard", b.vx < 5.0 * (1 - m.DRAG * 0.1) - 0.5, b.vx)
g.shrunk_at = t - (m.SHRINK_EVERY - 2)
st = g.state(t)
check("the next shrink line is shown during the warning", st["nx"] > 0 and st["nx"] < g.target)
g.squeeze = True
g.extras(t + 1)
check("sudden death has a moving safe zone", g.safe and g.safe[2] == m.SAFE_R)
print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
