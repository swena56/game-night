"""Billiards practice table and drills (#2188): every mode starts, plays through the real engine to its end, and
the match extras (call every shot, the recap, the best shot) behave. Run: python3 tests/billiards_drills.py"""
import math
import os
import random
import sys
import time
import types

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from games import billiards as b  # noqa: E402
from games import billiards_drills as dr  # noqa: E402
from games.base import GameError  # noqa: E402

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
        self.settings = dict(b.Billiards.defaults(), timer=0, **settings)
        self.players = {p.id: p for p in players}
        self.order = [p.id for p in players]
        self.turn = self.deadline = self.winner = None
        self.bot_at, self.phase, self.logs = 0.0, "playing", []
        self.started_at = time.time()

    def add_log(self, text, kind="info", **_):
        self.logs.append(text)

    def begin_turn(self, pid):
        self.turn = pid

    def advance(self):
        self.turn = self.order[(self.order.index(self.turn) + 1) % len(self.order)]

    def finish(self, winner, text):
        self.phase, self.winner, self.turn = "over", winner.id if winner else None, None
        self.logs.append(text)


def game(mode, people=1, bot=True, **settings):
    ps = [Player("a", "Ann"), Player("b", "Bo")][:people] + ([Player("z", "Robo", "normal")] if bot else [])
    room = Room({"mode": mode, **settings}, ps)
    g = b.Billiards(room)
    room.game = g
    g.check_players(ps)
    g.start(ps, random.Random(4))
    return g, room, {p.id: p for p in ps}


def play(g, room, ps, limit=80):
    """Shoot like a decent player: the best direct pot at the drill's targets, else a soft safety."""
    n = 0
    while room.phase == "playing" and n < limit:
        n += 1
        if g.ending:
            g.bot_tick()
            continue
        p = ps[room.turn]
        check_human = not p.bot
        if not check_human:
            raise AssertionError("a bot got a turn in a drill")
        targets = g.legal_targets(p.id)
        cue = None
        if g.in_hand:
            cue = g.place_cue(p, targets)
        cx, cy = cue or g.pos[0]
        shots = g.candidates(cx, cy, targets)
        if shots:
            _, ang, power, _ = shots[0]
        else:
            ang, power = g.safety(cx, cy, targets, "normal")
        g.busy_until = 0.0
        a = {"type": "shoot", "angle": ang, "power": power}
        if cue:
            a["cue"] = list(cue)
        g.act(p, a)
    if g.ending:
        g.bot_tick()
    return n


for mode in ("lesson", "clear", "bank", "position", "escape", "trick", "daily"):
    t0 = time.time()
    g, room, ps = game(mode)
    check(f"{mode}: starts with a person's turn and a goal", room.turn == "a" and bool(g.view(ps['a'])["billiards"]["drill"]["goal"]))
    n = play(g, room, ps, 70)
    v = g.view(ps["a"])["billiards"]["drill"]
    finite = mode != "lesson"
    check(f"{mode}: plays through to a result ({n} shots, {time.time() - t0:.1f}s)", room.phase == "over" or (mode == "lesson" and v["rack"] >= 0),
          room.logs[-1] if room.phase == "over" else v)

# the lesson's steps judge the cue ball, and a pot without the right finish doesn't pass
g, room, ps = game("lesson")
start = dict(g.pos)
ok, _ = dr.lesson_check(g, "draw", start, {0: start[0], 1: start[1]}, [])
check("lesson: no pot, no pass", not ok)
gx = start[1][0] - math.sqrt(0.5) * 2 * b.R
ok, _ = dr.lesson_check(g, "stun", start, {0: (gx, start[1][1] - math.sqrt(0.5) * 2 * b.R)}, [1])
check("lesson: a dead stop at the contact point passes stun", ok)
for kind in ("follow", "stun", "draw"):
    g.drill["rack"] = [k for k, _ in dr.LESSON].index(kind)
    dr.new_layout(g)
    ok = False
    for spin in ({"follow": 0.8, "stun": 0.0, "draw": -0.9}[kind],):
        for power in (0.25, 0.35, 0.45, 0.6, 0.75):
            pos = dict(g.pos)
            ang = math.atan2(pos[1][1] - pos[0][1], pos[1][0] - pos[0][0])
            final, sunk, _ = dr.sim(g, pos, ang, power, spin)
            ok = ok or dr.lesson_check(g, kind, pos, final, sunk)[0]
    check(f"lesson: {kind} can be done in the engine", ok)
g.drill["rack"] = 3
dr.new_layout(g)
check("lesson: the side-spin step has a ring found in the engine on classic cloth", len(g.drill["zones"]) == 1 and g.drill["zones"][0][2] == dr.RING, (g.drill["zones"], g.drill.get("side")))
# The taught spin must work on fast cloth too, especially a centre-hit stun.
g, room, ps = game("lesson", cloth="fast")
for kind, spin, powers in (("follow", 0.8, (0.10, 0.15, 0.20)), ("stun", 0.0, (0.55, 0.70, 0.85)),
                           ("draw", -0.9, (0.35, 0.40, 0.45))):
    g.drill["rack"] = [k for k, _ in dr.LESSON].index(kind)
    dr.new_layout(g)
    pos = dict(g.pos)
    ang = math.atan2(pos[1][1] - pos[0][1], pos[1][0] - pos[0][0])
    results = [dr.sim(g, pos, ang, power, spin) for power in powers]
    check(f"lesson: {kind} works with the taught spin on fast cloth",
          any(dr.lesson_check(g, kind, pos, final, sunk)[0] for final, sunk, _ in results))
g.drill["rack"] = 3
dr.new_layout(g)
check("lesson: the side-spin step has a ring found in the engine on fast cloth", len(g.drill["zones"]) == 1 and g.drill["zones"][0][2] == dr.RING, (g.drill["zones"], g.drill.get("side")))
# Play a real side-spin shot into the generated ring, including the advertised cushion bounce.
for cloth in ("classic", "fast"):
    g, room, ps = game("lesson", cloth=cloth)
    g.drill["rack"] = 3
    dr.new_layout(g)
    pos = dict(g.pos)
    _, angle, power, _ = next(s for s in g.candidates(*pos[0], [1]) if s[3] == 5)
    side = 0.8 if g.drill["side"] == "right" else -0.8
    contacts = set()
    speed = b.MIN_SPEED + (g.table[1] - b.MIN_SPEED) * min(1.0, power * 1.3)
    final, sunk, _, _ = b.simulate(pos, angle + 0.02, speed, side=side, friction=g.table[0], after_contact=contacts)
    check(f"lesson: side-spin shot pots and reaches the ring off a cushion on {cloth} cloth",
          0 in contacts and dr.lesson_check(g, "side", pos, final, sunk, contacts)[0])
    check(f"lesson: a ring finish without a cushion doesn't pass on {cloth} cloth",
          not dr.lesson_check(g, "side", pos, final, sunk, set())[0])

# escapes are made so a kick reaches the ball, and the direct line is blocked
g, room, ps = game("escape")
pos = g.pos
check("escape: the straight line to the 1 is blocked", not b.seg_clear(*pos[0], *pos[1], pos, {0, 1}))
check("escape: a one-rail kick reaches it", dr.any_escape(g, pos))

# Force the position drill's fallback and replay its intended shot on both cloths.
for cloth in ("classic", "fast"):
    g, room, ps = game("position", cloth=cloth)
    g.candidates = lambda *_: []
    dr.position_layout(g, random.Random(1))
    final, sunk, _ = dr.sim(g, g.pos, math.pi / 4, 0.45, spin=-0.9)
    x, y, radius = g.drill["zones"][0]
    check(f"position: fallback is makeable on {cloth} cloth", 1 in sunk and 0 not in sunk and 0 in final
          and math.hypot(final[0][0] - x, final[0][1] - y) <= radius)

# Contact order matters: a cushion after the object ball is too late for an escape.
pos = {0: (50, 50), 1: (100, 50)}
before, after, contacts = set(), set(), set()
_, _, first, _ = b.simulate(pos, 0, 350, record=False, cushions=contacts, before_contact=before, after_contact=after)
check("escape: a later cushion is recorded after, not before, the first hit", first == 1 and 0 in contacts and 0 not in before and 0 in after)
before = set()
_, sunk, first, _ = b.simulate(pos, -1.05, 350, record=False, before_contact=before)
check("escape: a real kick records the cue cushion before the first hit", first == 1 and 0 not in sunk and 0 in before)

real_simulate = b.simulate
for kicked in (False, True):
    g, room, ps = game("escape", people=1, bot=False)
    def escape_shot(pos, angle, speed, **kw):
        b.simulate = real_simulate  # the next layout uses the real engine
        kw["cushions"].add(0)  # even a cushion after contact must not count
        if kicked:
            kw["before_contact"].add(0)
        return dict(pos), [], 1, [[0] * (2 * len(pos))]
    b.simulate = escape_shot
    g.act(ps["a"], {"type": "shoot", "angle": 0, "power": 0.5})
    check(f"escape: {'a kick scores' if kicked else 'a direct hit does not score'}",
          g.drill["score"] == (2 if kicked else 0) and g.drill["rack"] == int(kicked)
          and (kicked or "cushion" in g.last))
    b.simulate = real_simulate

# Cushion contacts come from the physics engine, even between animation frames.
contacts = set()
b.simulate({0: (60, 50), 1: (100, 50)}, 0, 400, cushions=contacts)
check("bank detection records the object ball's cushion contact", 1 in contacts)
contacts = set()
b.simulate({0: (60, b.R + 0.5)}, 0, 100, cushions=contacts)
check("bank detection ignores a ball travelling close to a cushion", not contacts)

# Score the actual contact, even when the playback frames don't show the bounce.
real_simulate = b.simulate
for bounced in (True, False):
    g, room, ps = game("bank", people=1, bot=False)
    target = g.drill["marks"][0]
    g.pos[0] = (50, 50)
    def bank_shot(pos, angle, speed, **kw):
        if bounced:
            kw["cushions"].add(target)
        return {0: (50, 50)}, [target], target, [[500, 500, 1000, 30], [500, 500, -1, -1]]
    b.simulate = bank_shot
    g.act(ps["a"], {"type": "shoot", "angle": 0, "power": 0.5})
    check(f"bank challenge {'credits a real bounce' if bounced else 'rejects a near miss'}", g.drill["score"] == int(bounced))
b.simulate = real_simulate

# practice: place, undo, rerack, end; two people take turns
g, room, ps = game("practice", people=2, bot=False)
g.act(ps["a"], {"type": "place", "n": 1, "x": 30.0, "y": 80.0})
check("practice: a ball goes where it's put", g.pos[1] == (30.0, 80.0))
try:
    g.act(ps["a"], {"type": "place", "n": 2, "x": 30.0, "y": 80.0})
    check("practice: two balls can't share a spot", False)
except GameError:
    check("practice: two balls can't share a spot", True)
before = dict(g.pos)
g.busy_until = 0.0
g.act(ps["a"], {"type": "shoot", "angle": 0.0, "power": 0.6, "cue": [40.0, 50.0]})
check("practice: two players take turns", room.turn == "b")
g.busy_until = 0.0
g.act(ps["b"], {"type": "undo"})
check("practice: undo puts the last shot back with ball in hand", g.pos[1] == before[1] and g.in_hand == "anywhere")
g.act(ps["b"], {"type": "rerack", "style": "nine"})
check("practice: re-rack nine clears ball in hand and the previous shot", len([n for n in g.pos if n]) == 9 and g.in_hand is None and g.shot is None)
g.act(ps["b"], {"type": "end"})
g.bot_tick()
check("practice: Finish ends it", room.phase == "over", room.logs[-1])
check("practice: finishing does not award a room win", room.winner is None)

# Exercise the real room accounting as well as the drill's fake room above.
import server  # noqa: E402
real_room = server.Room("PRACTICE")
player = real_room.add_player("Ann")
real_room.switch_game("billiards")
real_room.settings["mode"] = "practice"
real_room.start()
real_room.game.act(player, {"type": "end"})
real_room.game.bot_tick()
check("practice: room history records no winner or win", real_room.phase == "over" and player.wins == 0
      and real_room.history[-1]["winner"] is None and not real_room.history[-1]["players"][0]["won"])
check("practice: room history does not record shots as a competitive score", real_room.history[-1]["players"][0]["score"] is None)

g, room, ps = game("practice", people=1, bot=False)
g.pos = {0: (50.0, 50.0), 1: (100.0, 50.0)}
g.in_hand = None
real_simulate = b.simulate
def scratch(pos, angle, speed, **kw):
    return {}, [0, 1], 1, [[500, 500, 1000, 500], [-1, -1, -1, -1]]
b.simulate = scratch
try:
    g.act(ps["a"], {"type": "shoot", "angle": 0, "power": 0.5})
finally:
    b.simulate = real_simulate
check("practice: a scratch gives ball in hand", g.in_hand == "anywhere" and 0 not in g.pos)
g.busy_until = 0.0
g.act(ps["a"], {"type": "undo"})
check("practice: undo after a scratch restores the cue without ball in hand", g.pos == {0: (50.0, 50.0), 1: (100.0, 50.0)} and g.in_hand is None)
check("practice: undo retains the shot and pot counters", g.drill["shots"] == 1 and g.drill["pots"] == 1)
g.drill["undo"] = {0: (40.0, 40.0), 1: (100.0, 50.0)}  # a room saved before ball-in-hand was recorded
g.in_hand = "anywhere"
g.act(ps["a"], {"type": "undo"})
check("practice: an older saved undo still works", g.pos[0] == (40.0, 40.0) and g.in_hand is None)

g, room, ps = game("practice", people=2, bot=False)
g.pos = {0: (50.0, 50.0)}
g.in_hand = None
ps["a"].bot = ps["b"].bot = "normal"  # both players disconnected and have stand-ins
check("practice: autopilots wait without object balls", not g.bot_ready())
g.bot_turn(ps["a"])
check("practice: an empty table is safe even if a bot turn is requested", room.turn == "a" and g.pos == {0: (50.0, 50.0)})
ps["b"].bot = None  # Bo reconnects while Ann's stand-in has the turn
check("practice: an empty table can hand control to a returning player", g.bot_ready())
g.bot_tick()
check("practice: a returning player can set up the empty table", room.turn == "b" and "Re-rack" in g.last and g.pos == {0: (50.0, 50.0)})
g.act(ps["b"], {"type": "rerack", "style": "empty"})
check("practice: the returning player can re-rack", 1 in g.pos)

# drills are for one person, a match for two
try:
    game("clear", people=2, bot=False)
    check("a solo drill refuses two people", False)
except GameError:
    check("a solo drill refuses two people", True)
try:
    game("match", people=1, bot=False)
    check("a match needs two", False)
except GameError:
    check("a match needs two", True)

# daily: the same table for everyone today
g1, _, _ = game("daily")
g2, _, _ = game("daily")
check("daily: the same layout for everyone", g1.pos == g2.pos and len(g1.pos) == 9, g1.drill.get("date"))

# match extras: call every shot, recap, best shot
g, room, ps = game("match", people=2, bot=False, call8="all", lucky=False)
g.breaking, g.in_hand = False, None
check("call every shot: calling on any shot", g.calling("a"))
real = b.simulate


def fake(pos, angle, speed, **kw):
    final = {n: xy for n, xy in pos.items() if n not in (3, 4)}
    if kw.get("holes") is not None:
        kw["holes"].update({3: 2, 4: 2})
    return final, [3, 4], 3, [[0] * (2 * len(pos))]


b.simulate = fake
g.busy_until = 0.0
g.act(ps["a"], {"type": "shoot", "angle": 0.0, "power": 0.5, "pocket": 4})
check("call every shot: a ball in another pocket passes the turn and leaves the table open", room.turn == "b" and not g.groups, room.logs[-2:])
check("call every shot: the status explains the missed call", "called pocket" in g.last)
check("call every shot: missed calls do not count as pots or best shots", g.stats["a"]["pots"] == 0 and g.best_shot is None)
g, room, ps = game("match", people=2, bot=False, call8="all", lucky=False)
g.breaking, g.in_hand = False, None
def mixed(pos, angle, speed, **kw):
    kw["holes"].update({3: 2, 11: 4})
    return {n: xy for n, xy in pos.items() if n not in (3, 11)}, [3, 11], 3, [[0] * (2 * len(pos))]
b.simulate = mixed
g.act(ps["a"], {"type": "shoot", "angle": 0.0, "power": 0.5, "pocket": 4})
check("call every shot: the called pocket decides the group on an open table", g.groups.get("a") == "stripes" and room.turn == "a", g.groups)
b.simulate = real
check("recap: pots and runs counted", g.stats["a"]["pots"] == 1 and g.stats["b"]["run"] == 0)
g.tally("b", 2, False); g.tally("b", 1, False); g.tally("a", 0, True)
check("recap: best run kept, fouls counted", g.stats["b"]["best"] == 3 and g.stats["a"]["fouls"] == 1, g.recap())
print(f"\n{len(fails)} failed" if fails else "\nall passed")
sys.exit(1 if fails else 0)
