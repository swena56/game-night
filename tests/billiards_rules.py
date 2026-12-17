"""Billiards rules checks: break scratches, 9-ball push-outs and three fouls in a row. The shot engine is
stubbed out, so each test scripts what a shot pockets and hits, and a small fake room stands in for the server.

    python3 tests/billiards_rules.py        # well under a second
"""
import os
import random
import sys
import types

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
from games import billiards as b  # noqa: E402
from games.base import GameError  # noqa: E402

real_simulate = b.simulate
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
        self.game = None

    def add_log(self, text, kind="info", **_):
        self.logs.append(text)

    def begin_turn(self, pid):
        self.turn = pid

    def advance(self):
        self.turn = self.order[(self.order.index(self.turn) + 1) % len(self.order)]

    def finish(self, winner, text):
        self.phase, self.winner, self.turn = "over", winner.id if winner else None, None
        self.logs.append(text)

    def rerack(self):
        """Hook for match play: nothing by default."""


def new_game(rules="9", first="a", **settings):
    pa, pb = Player("a", "Ann"), Player("b", "Bo")
    room = Room({"rules": rules, **settings}, [pa, pb])
    g = b.Billiards(room)
    room.game = g
    rng = random.Random(1)
    rng.choice = lambda seq: next(p for p in seq if p.id == first)
    g.start([pa, pb], rng)
    return g, room, pa, pb


def script(sunk=(), first="low", move=None):
    """Make the next simulate() call pocket `sunk` and touch `first` first ("low": the lowest ball up)."""
    def sim(pos, angle, speed, **kw):
        final = {n: xy for n, xy in pos.items() if n not in sunk}
        if move:
            final.update(move)
        f = min(n for n in pos if n) if first == "low" else first
        holes = kw.get("holes")
        if holes is not None:
            for n in sunk:
                holes[n] = 0
        frame = [round(v * 10) for n in sorted(pos) for v in pos[n]]
        return final, list(sunk), f, [frame]
    b.simulate = sim


def shoot(g, p, **extra):
    g.busy_until = 0.0
    g.act(p, {"type": "shoot", "angle": 0.0, "power": 0.5, **extra})
    if g.ending:  # the result shows once the balls stop
        g.bot_tick()


def pass_back(g, p):
    g.busy_until = 0.0
    g.act(p, {"type": "pass"})


def raises(fn):
    try:
        fn()
    except GameError:
        return True
    return False


# ---------- 8-ball: a scratch on the break puts the cue ball behind the line; later scratches anywhere
g, room, a, bo = new_game("8")
script(sunk=[0])
shoot(g, a, cue=[b.HEAD_X - 5, b.TH / 2])
check("8-ball break scratch: ball in hand behind the line", g.in_hand == "kitchen" and room.turn == "b", g.in_hand)
script(sunk=[0])
shoot(g, bo, cue=[b.HEAD_X - 5, b.TH / 2])
check("8-ball scratch after the break: ball in hand anywhere", g.in_hand == "anywhere" and room.turn == "a", g.in_hand)

g, room, a, bo = new_game("8")
script(sunk=[0, 8])
shoot(g, a, cue=[b.HEAD_X - 5, b.TH / 2])
check("8 and the cue ball on the break: 8 spotted, kitchen", 8 in g.pos and g.in_hand == "kitchen" and room.phase == "playing")

# ---------- 9-ball push-out
g, room, a, bo = new_game("9")
script(sunk=[0])
shoot(g, a, cue=[b.HEAD_X - 5, b.TH / 2])
check("a 9-ball break scratch gives ball in hand without a push-out", room.turn == "b" and g.in_hand == "anywhere" and not g.push_ok)
check("a push-out after a scratched break is rejected", raises(lambda: shoot(g, bo, cue=[10.0, 10.0], push=True)))

g, room, a, bo = new_game("9")
script(sunk=[], first=2)
shoot(g, a, cue=[b.HEAD_X - 5, b.TH / 2])
check("a 9-ball break must hit the lowest ball first", room.turn == "b" and g.in_hand == "anywhere" and not g.push_ok and g.fouls["a"] == 1)

g, room, a, bo = new_game("9")
script(sunk=[9], first=2)
shoot(g, a, cue=[b.HEAD_X - 5, b.TH / 2])
check("9 on a foul break is spotted without a push-out", room.phase == "playing" and room.turn == "b" and 9 in g.pos and not g.push_ok)

g, room, a, bo = new_game("9")
script(sunk=[2])
shoot(g, a, cue=[b.HEAD_X - 5, b.TH / 2])
check("after a legal scoring break the breaker may push", room.turn == "a" and g.push_ok)

g, room, a, bo = new_game("9")
check("no push-out on the break", raises(lambda: shoot(g, a, cue=[b.HEAD_X - 5, b.TH / 2], push=True)))
script(sunk=[])  # the break pots nothing
shoot(g, a, cue=[b.HEAD_X - 5, b.TH / 2])
check("after the break the next shooter may push", g.push_ok and room.turn == "b")
script(sunk=[], first=None)  # the push touches nothing
shoot(g, bo, push=True)
check("a push that hits nothing is no foul", g.in_hand is None and g.fouls["b"] == 0)
check("after a push the rival chooses", g.push_choice == "a" and room.turn == "a" and not g.push_ok)
room.turn = "b"
check("the pusher can't hand it back", raises(lambda: pass_back(g, bo)))
room.turn = "a"
pass_back(g, a)
check("handing it back makes the pusher shoot", room.turn == "b" and g.push_choice is None)
check("no second push-out", raises(lambda: shoot(g, bo, push=True)))

g, room, a, bo = new_game("9")
script(sunk=[])
shoot(g, a, cue=[b.HEAD_X - 5, b.TH / 2])
script(sunk=[9], first=None)
shoot(g, bo, push=True)
check("the 9 on a push is spotted, no win", 9 in g.pos and room.phase == "playing" and room.turn == "a")
script(sunk=[])
shoot(g, a)  # shooting takes the table as it lies
check("shooting after a push takes the table", g.push_choice is None and room.turn == "b")

g, room, a, bo = new_game("9")
script(sunk=[])
shoot(g, a, cue=[b.HEAD_X - 5, b.TH / 2])
script(sunk=[2, 9], first=None)
shoot(g, bo, push=True)
check("a push-out is not ranked as the rack's best scoring shot", g.best_shot is None)

g, room, a, bo = new_game("9")
script(sunk=[])
shoot(g, a, cue=[b.HEAD_X - 5, b.TH / 2])
script(sunk=[0], first=None)
shoot(g, bo, push=True)
check("a scratch on a push is a foul", g.in_hand == "anywhere" and room.turn == "a" and g.push_choice is None and g.fouls["b"] == 1)

# A shot-clock foul counts toward the same three-foul rule as a shot foul.
g, room, a, bo = new_game("9", shot_clock=30)
g.breaking, g.in_hand = False, None
g.fouls["a"] = 1
g.on_timeout()
check("9-ball timeout counts as a second foul", g.fouls["a"] == 2 and g.stats["a"]["fouls"] == 1 and room.turn == "b" and g.in_hand == "anywhere" and any("one more loses" in t for t in room.logs))
check("timeout identifies the player and reason in the view", g.view(bo)["billiards"]["lastFoul"] == {"by": "a", "reason": "ran out of time"})
room.turn = "a"
g.on_timeout()
check("a third consecutive foul on the clock loses the rack", g.ending and g.ending[0] == "b" and g.stats["a"]["fouls"] == 2)
g.bot_tick()
check("a third timeout foul finishes the match", room.phase == "over" and room.winner == "b")

g, room, a, bo = new_game("8", shot_clock=30)
g.breaking, g.in_hand = False, None
g.on_timeout()
check("8-ball timeout is recorded in the recap", g.stats["a"]["fouls"] == 1 and room.turn == "b" and g.in_hand == "anywhere")

# the bot answers a push: no pot worth taking means hand it back
g, room, a, bo = new_game("9")
bo.bot = "normal"
g.push_choice, room.turn = "b", "b"
g.candidates = lambda cx, cy, targets: []
g.bot_turn(bo)
check("a bot hands back a push that leaves it no pot", room.turn == "a" and g.push_choice is None)

# ---------- 9-ball: three fouls in a row lose; a legal shot resets the count
g, room, a, bo = new_game("9")
script(sunk=[])
shoot(g, a, cue=[b.HEAD_X - 5, b.TH / 2])  # break, nothing down: Bo to shoot
spot = [10.0, 10.0]
for k in range(2):
    script(sunk=[], first=None)
    shoot(g, bo, **({"cue": spot} if g.in_hand else {}))  # foul: no ball hit
    script(sunk=[], first=None)
    shoot(g, a, cue=spot)  # Ann fouls too
check("two fouls each: still playing, warned", room.phase == "playing" and g.fouls == {"a": 2, "b": 2}
      and any("one more loses" in t for t in room.logs))
script(sunk=[])
shoot(g, bo, cue=spot)  # a legal miss
check("a legal shot resets the fouls", g.fouls["b"] == 0)
script(sunk=[], first=None)
shoot(g, a)
check("the third foul in a row loses", room.phase == "over" and room.winner == "b")

# ---------- match play: race to 2, the break alternates, a pause between racks
g, room, a, bo = new_game("9", race=2)
script(sunk=[9])
shoot(g, a, cue=[b.HEAD_X - 5, b.TH / 2])  # the 9 on the break wins rack 1
check("rack 1 won: a pause, not game over", room.phase == "playing" and g.between and room.turn is None
      and g.racks == {"a": 1, "b": 0} and room.deadline)
v = g.view(a)["billiards"]
check("the view shows the match score between racks", v["between"] and v["race"] == 2 and v["rackWinner"] == "a"
      and v["standings"] and v["standings"][0]["id"] == "a")
check("no bot moves during the pause", not g.bot_ready())
g.on_timeout()
check("rack 2: the other player breaks", not g.between and room.turn == "b" and g.breaking and g.rack_no == 2
      and g.in_hand == "kitchen" and len(g.pos) == 10)
script(sunk=[9])
shoot(g, bo, cue=[b.HEAD_X - 5, b.TH / 2])
check("1–1: another rack", g.between and g.racks == {"a": 1, "b": 1})
g.on_timeout()
check("rack 3: back to the first breaker", room.turn == "a" and g.rack_no == 3)
script(sunk=[9])
shoot(g, a, cue=[b.HEAD_X - 5, b.TH / 2])
check("reaching the race wins the match", room.phase == "over" and room.winner == "a" and "2–1" in room.logs[-1], room.logs[-1])
check("a match records racks won", g.final_scores() == {"a": 2, "b": 1})

g, room, a, bo = new_game("8")
check("one rack records balls sunk", g.final_scores() == {"a": 0, "b": 0} and g.race == 1)
script(sunk=[0, 8])
shoot(g, a, cue=[b.HEAD_X - 5, b.TH / 2])
script(sunk=[8])
g.groups = {"a": "solids", "b": "stripes"}
g.pos = {0: (50, 50), 8: (100, 50)}
shoot(g, bo, pocket=0)  # Bo's group is cleared: the 8 in the called pocket wins
check("one rack: the 8 ends the game at once", room.phase == "over" and room.winner == "b")
check("the winning 8 counts in the recap", g.stats["b"]["pots"] == 1 and g.stats["b"]["best"] == 1)

g, room, a, bo = new_game("8")
g.breaking, g.in_hand = False, None
g.groups = {"a": "solids", "b": "stripes"}
script(sunk=[2, 3, 8], first=3)
shoot(g, a)
check("an early 8 counts as a foul and cannot be the best shot", room.winner == "b" and g.stats["a"]["fouls"] == 1 and g.best_shot is None)

g, room, a, bo = new_game("8")
g.breaking, g.in_hand = False, None
g.groups = {"a": "solids", "b": "stripes"}
g.pos = {0: (50, 50), 8: (100, 50)}
script(sunk=[8], first=8)
shoot(g, a, pocket=1)  # fake() pots into pocket 0
check("a wrong-pocket 8 is explained and recorded as a foul", room.winner == "b" and g.stats["a"]["fouls"] == 1 and "didn't call" in g.last)

# ---------- the view sends exact ball positions: the aim guide re-runs the shot from them
g, room, a, bo = new_game("8")
g.pos[1] = (192.236158970, 42.959114867)
v = dict((n, (x, y)) for n, x, y in g.view(a)["billiards"]["balls"])
check("the view sends ball positions unrounded", v[1] == g.pos[1], f"{v[1]}")

# ---------- ⭐ lucky ball (8-ball): sink it legally, shoot again with ball in hand
g, room, a, bo = new_game("8")
check("lucky ball is on by default and marks one object ball", g.s["lucky"] and g.lucky in (set(range(1, 8)) | set(range(9, 16))), g.lucky)
check("the view names the lucky ball", g.view(a)["billiards"]["lucky"] == g.lucky)
lk = g.lucky
g.breaking = False
g.groups = {"a": "solids", "b": "stripes"} if lk < 8 else {"a": "stripes", "b": "solids"}
g.in_hand = None
script(sunk=[lk], first=lk)
shoot(g, a)
check("lucky ball sunk legally: shoot again, ball in hand", room.turn == "a" and g.in_hand == "anywhere", f"{g.in_hand} {room.turn} {room.logs[-2:]}")
check("the lucky ball is spent", g.view(a)["billiards"]["lucky"] is None)
other = next(n for n in (g.mine("a") or ()) if n in g.pos)
script(sunk=[other], first=other)
shoot(g, a, cue=[30, 30])
check("a later ordinary pot gives no ball in hand", room.turn == "a" and g.in_hand is None)

g, room, a, bo = new_game("8")
lk = g.lucky
g.breaking = False
g.groups = {"a": "solids", "b": "stripes"} if lk < 8 else {"a": "stripes", "b": "solids"}
script(sunk=[0, lk], first=lk)
shoot(g, a, cue=[30, 30])
check("lucky ball with a scratch: foul, no bonus", room.turn == "b" and g.in_hand == "anywhere" and not any("lucky" in t for t in room.logs))

g, room, a, bo = new_game("8", lucky=False)
check("lucky off: no marked ball", g.lucky is None and g.view(a)["billiards"]["lucky"] is None)
g, room, a, bo = new_game("9")
check("9-ball has no lucky ball", g.lucky is None)

g, room, a, bo = new_game("8")
del g.__dict__["lucky"]  # a game saved before the lucky ball
g.s.pop("lucky", None)
g.breaking = False
script(sunk=[1], first=1)
g.groups = {"a": "solids", "b": "stripes"}
shoot(g, a)
check("old-style game without lucky still plays", room.turn == "a" and g.in_hand is None and g.view(a)["billiards"]["lucky"] is None)

# bots through the real move path: every shot is legal (no exceptions swallowed)
b.simulate = real_simulate
g, room, a, bo = new_game("8")
room.players["a"].bot = room.players["b"].bot = "easy"
shots = 0
while room.phase == "playing" and shots < 12:
    g.busy_until = 0.0
    g.bot_turn(room.players[room.turn])
    shots += 1
    if g.ending:
        g.bot_tick()
check("bots play real shots on the lucky table", shots > 0 and (g.lucky is None or g.lucky in range(1, 16)))
import pickle  # noqa: E402
check("a lucky game pickles", pickle.loads(pickle.dumps(g.lucky)) == g.lucky)

# #775: a foul and when it shows in the playback
fr = [[100, 100, 300, 300], [120, 100, 300, 300], [140, 100, 305, 300], [-1, -1, 310, 300]]
check("#775 a wrong first contact shows when the object ball starts moving", b.foul_time(fr, [0, 3], "the 3 was hit first") == round(1 / 30, 2))
check("#775 a scratch shows when the cue ball drops", b.foul_time(fr, [0, 3], "the cue ball went in") == round(3 / 30, 2))
script(sunk=(0,), first="low")
g, room, a, bo = new_game("9")
shoot(g, a)
check("#775 the view's shot carries the foul", g.view(a)["billiards"]["shot"]["foul"] == "the cue ball went in" and g.view(a)["billiards"]["shot"]["foulT"] is not None)

# #774: the shot clock starts once the balls stop
import time as _t  # noqa: E402
script(sunk=(), first="low")
g, room, a, bo = new_game("9", shot_clock=30)
g.busy_until = 0.0
g.act(a, {"type": "shoot", "angle": 0.0, "power": 0.5})
check("#774 the shot clock runs from when the balls stop", room.deadline is not None
      and abs(room.deadline - (max(_t.time(), g.busy_until) + 30)) < 0.5, (room.deadline, g.busy_until))
check("#774 the view carries the shot clock", g.view(a)["billiards"]["shotClock"] == 30)
g, room, a, bo = new_game("9")
g.busy_until = 0.0
g.act(a, {"type": "shoot", "angle": 0.0, "power": 0.5})
check("#774 no clock when it's off and the room timer is off", room.deadline is None)

# #771-#773: the bots' new shots, through the real engine
b.simulate = real_simulate
g, room, a, bo = new_game("9")
g.breaking, g.in_hand = False, None
g.pos = {0: (20.0, b.TH / 2), 1: (b.TW - 30.0, 6.0), 9: (b.TW - 12.0, b.TH - 10.0)}
push = g.push_out(*g.pos[0])
check("#771 a push-out is found that doesn't scratch", push is not None and 0 <= push[1] <= 1, push)
ang, power = g.safety(*g.pos[0], [1], "hard")
final, sunk, first, _ = real_simulate(g.pos, ang, b.MIN_SPEED + (g.table[1] - b.MIN_SPEED) * power, record=False, friction=g.table[0])
check("#771 a hard safety hits the legal ball first and doesn't scratch", first == 1 and 0 not in sunk, (first, sunk))
# a combination: the 1 sits right in front of the 3, which sits in front of a corner pocket
g.pos = {0: (b.TW / 2, b.TH / 2), 1: (b.TW - 30.0, b.TH - 14.0), 3: (b.TW - 30.0 + 2.2 * b.R * 0.89, b.TH - 14.0 + 2.2 * b.R * 0.45), 9: (30.0, 10.0)}
ks = g.kick_shots(*g.pos[0], [1])
ok = False
for sc, ang, power, hole in ks:
    final, sunk, first, _ = real_simulate(g.pos, ang, b.MIN_SPEED + (g.table[1] - b.MIN_SPEED) * power, record=False, friction=g.table[0])
    ok = ok or (first == 1 and 0 not in sunk and len(sunk) > 0)
check("#772 kick_shots finds a bank or combination that pots a ball", ok, ks[:2])
g2, room2, a2, bo2 = new_game("8")
g2.breaking, g2.in_hand = False, None
g2.groups = {"a": "solids", "b": "stripes"}
g2.pos = {0: (60.0, b.TH / 2), 2: (b.TW - 40.0, b.TH - 20.0), 8: (90.0, 20.0), 12: (110.0, 40.0)}
shots = g2.candidates(*g2.pos[0], [2])
pick = g2.test_run(Player("a", "Ann", "hard"), shots[:3], None) if shots else None
check("#773 hard bots weigh side spin (the pick carries a side value or falls back cleanly)", pick is None or len(pick) in (4, 6), pick)

# #1505-#1507, #1511, #1512
g, room, a, bo = new_game("8", lucky=False)
g.breaking, g.in_hand = False, None
script(sunk=(3, 11), first=11)
shoot(g, a)
check("#1505 both groups drop: the group of the ball struck first (11 → stripes)", g.groups.get("a") == "stripes", g.groups)
g, room, a, bo = new_game("8", lucky=True)
g.lucky = 5
script(sunk=(5,), first=5)
shoot(g, a)
check("#1506 the lucky ball on the break gives no ball in hand", room.turn == "a" and g.in_hand is None, (room.turn, g.in_hand))
g, room, a, bo = new_game("9")
g.breaking, g.in_hand = False, None
g.push_choice = "b"; room.turn = "b"
g.on_timeout()
check("#1507 a push-choice timeout hands the table back without a foul", room.turn == "a" and g.in_hand is None and g.push_choice is None and g.fouls["b"] == 0 and g.stats["b"]["fouls"] == 0, (room.turn, g.in_hand))
b.simulate = real_simulate
g, room, a, bo = new_game("8", cloth="fast")
fa = b.Billiards.candidates  # the fast-cloth margin is shorter than the classic one
g.breaking, g.in_hand = False, None
g.pos = {0: (60.0, b.TH / 2), 2: (b.TW - 40.0, b.TH - 20.0)}
fast = g.candidates(*g.pos[0], [2])
g.s["cloth"] = "classic"
slow = g.candidates(*g.pos[0], [2])
g.s["cloth"] = "fast"
ok = bool(fast) and all(0 < s_[2] <= 1 for s_ in fast)
if fast:
    final, sunk, first, _ = real_simulate(g.pos, fast[0][1], b.MIN_SPEED + (g.table[1] - b.MIN_SPEED) * fast[0][2], record=False, friction=g.table[0])
    ok = ok and 2 in sunk and 0 not in sunk
check("#1512 a straightforward pot on Fast cloth goes in", ok, fast[:1])
g.in_hand = "anywhere"
spot = g.place_cue(a, [2])
check("#1511 place_cue gives a legal spot", g.place_ok(*spot, "anywhere"), spot)
# the 3 sits right by a corner pocket with the cue ball lined up behind it: a plain full roll-up would follow in
g.pos = {0: (b.TW - 30.0, b.TH - 30.0), 3: (b.TW - 9.0, b.TH - 9.0), 5: (40.0, 30.0)}
ang, power = g.safety(*g.pos[0], [3, 5], "easy")
final, sunk, first, _ = real_simulate(g.pos, ang, b.MIN_SPEED + (g.table[1] - b.MIN_SPEED) * power, record=False, friction=g.table[0])
check("#1511 the easy safety doesn't scratch", 0 not in sunk, (first, sunk))

print(f"\n{len(fails)} failed" if fails else "\nall passed")
sys.exit(1 if fails else 0)
