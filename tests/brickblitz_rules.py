#!/usr/bin/env python3
"""Brick Blitz (#546): shared levels, progress checks, pranks aimed at the leader, the clock deciding the winner.

    python3 tests/brickblitz_rules.py
"""
import os
import random
import sys
import time
from types import SimpleNamespace

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from games import brickblitz as B  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


rng = random.Random(4)
levels = [B.make_level(rng, n) for n in range(1, B.LEVELS + 1)]
check("every level has bricks to break", all(B.needed(l) >= 10 for l in levels), [B.needed(l) for l in levels])
check("levels are mirror images", all(row == row[::-1] or set(row) & set("gxw") for l in levels for row in l))
check("one gift and one prank brick on level 1", "".join(levels[0]).count("g") == 2 and "".join(levels[0]).count("x") == 1)
check("steel turns up later", "#" not in "".join(levels[0]) and any("#" in "".join(l) for l in levels[4:]))
check("chains pay up to triple", B.points(2, 0) == 20 and B.points(2, 4) == 40 and B.points(2, 99) == 60)


class Room:
    def __init__(self, n, bots=()):
        self.settings = {"time": 90, "pranks": True, "speed": "normal"}
        self.players = {}
        for i in range(n):
            self.players[f"p{i}"] = SimpleNamespace(id=f"p{i}", name=f"P{i}", bot=bots[i] if i < len(bots) else None,
                                                    g=SimpleNamespace(), eliminated=False)
        self.phase = "playing"
        self.result = None
        self.log, self.fast = [], []

    def add_log(self, text, kind="info", **k): self.log.append(text)
    def push_fast(self, d): self.fast.append(d)
    def contenders(self): return list(self.players.values())
    def finish(self, winner, text): self.result = (winner, text); self.phase = "over"


r = Room(3)
g = B.BrickBlitz(r)
g.start(list(r.players.values()), random.Random(1))
p0, p1, p2 = r.players["p0"], r.players["p1"], r.players["p2"]
check("the clock is the game's length plus the countdown", abs(r.deadline - (time.time() + B.COUNTDOWN + 90)) < 1)
g.act(p0, {"type": "progress", "score": 300, "level": 1, "left": 20, "chain": 4})
check("progress is recorded and goes out on the fast channel", p0.g.score == 300 and r.fast and r.fast[-1]["blitz"][0]["score"] == 300)
for bad in ({"score": "x", "level": 1, "left": 1}, {"score": 1, "level": 5, "left": 1}, {"score": 1, "level": 1, "left": 999},
            {"score": True, "level": 1, "left": 1}):
    try:
        g.act(p0, {"type": "progress", "chain": 0, **bad})
        check(f"rejects {bad}", False)
    except GameError:
        check(f"rejects {bad}", True)
g.act(p0, {"type": "progress", "score": 900, "level": 2, "left": 30, "chain": 4})
check("a level clear moves you on", p0.g.level == 2 and p0.g.cleared == 1)
g.act(p1, {"type": "progress", "score": 100, "level": 1, "left": 25, "chain": 0})
g.act(p1, {"type": "prank"})
check("a prank goes to the leader", len(p0.g.events) == 1 and p0.g.events[0]["kind"] in B.PRANKS and not p2.g.events)
g.act(p0, {"type": "prank"})
check("the leader's prank goes to someone else", len(p1.g.events) + len(p2.g.events) == 1)
for _ in range(2):
    g.act(p1, {"type": "prank"})
try:
    g.act(p1, {"type": "prank"})
    check("pranks are limited per level", False)
except GameError:
    check("pranks are limited per level", True)
r.settings["pranks"] = False
before = len(p0.g.events)
g.act(p2, {"type": "prank"})
check("pranks off: nothing sent", len(p0.g.events) == before)
# The final board must be awarded once, rather than repeating level 15 forever.
p2.g.level = B.LEVELS
p2.g.cleared = B.LEVELS - 1
p2.g.left = 1
g.act(p2, {"type": "progress", "score": 1200, "level": B.LEVELS, "left": 0, "chain": 3})
g.act(p2, {"type": "progress", "score": 1200, "level": B.LEVELS, "left": 0, "chain": 3})
check("last level clears exactly once", p2.g.finished and p2.g.cleared == B.LEVELS and p2.g.left == 0)
# Keep the earlier winner assertion independent of the final-level scenario.
p2.g.score = 0
g.on_timeout()
check("time: the best score wins", r.result and r.result[0] is p0, r.result)

# bots: they play until their share of the clock is used, then the clock ends it; hard scores more than easy
wins = {"hard": 0, "easy": 0}
for seed in range(6):
    r = Room(2, ("hard", "easy"))
    g = B.BrickBlitz(r)
    g.start(list(r.players.values()), random.Random(seed))
    for _ in range(5000):
        for o in r.players.values():
            o.g.next_at = 0
        if not g.bot_ready():
            break
        g.bot_tick()
    g.on_timeout()
    if r.result[0]:
        wins[r.result[0].bot] += 1
check("bots stop when their time is up", all(o.g.vt >= 90 for o in r.players.values()))
check("hard bots beat easy ones", wins["hard"] >= 5, wins)

# #633: start at a later level; a level race ends the moment someone clears enough levels
r = Room(2)
r.settings.update(start=5, goal=3)
g = B.BrickBlitz(r)
g.start(list(r.players.values()), random.Random(2))
p0, p1 = r.players["p0"], r.players["p1"]
check("start level: everyone begins on level 5", p0.g.level == 5 and p0.g.left == B.needed(g.levels[4]), p0.g.level)
check("the view carries start and goal", g.view(p0)["brickblitz"]["start"] == 5 and g.view(p0)["brickblitz"]["goal"] == 3)
for lv in (6, 7):
    g.act(p0, {"type": "progress", "score": 500 * lv, "level": lv, "left": 20, "chain": 1})
check("two levels cleared: still racing", r.phase == "playing" and p0.g.cleared == 2)
g.act(p0, {"type": "progress", "score": 4000, "level": 8, "left": 20, "chain": 1})
check("third clear wins the race at once", r.phase == "over" and r.result[0] is p0, r.result)
r = Room(2)
r.settings.update(start=99, goal=7)
g = B.BrickBlitz(r)
g.start(list(r.players.values()), random.Random(2))
check("bad settings fall back to level 1 and the clock", r.players["p0"].g.level == 1 and g.goal() == 0)
r = Room(2, ("hard", "easy"))
r.settings.update(goal=3, time=240)
g = B.BrickBlitz(r)
g.start(list(r.players.values()), random.Random(3))
for _ in range(5000):
    for o in r.players.values():
        o.g.next_at = 0
    if r.phase != "playing" or not g.bot_ready():
        break
    g.bot_tick()
check("bots can win a level race", r.phase == "over" and r.result[0] and r.result[0].g.cleared >= 3, r.result)

# #792: when you lead, the prank goes to your closest challenger, every time
r = Room(3)
g = B.BrickBlitz(r)
g.start(list(r.players.values()), random.Random(4))
a, b, c = r.players["p0"], r.players["p1"], r.players["p2"]
a.g.score, b.g.score, c.g.score = 900, 600, 100
for _ in range(3):
    g.act(a, {"type": "prank"})
check("#792 the leader's pranks hit the runner-up", len(b.g.events) == 3 and not c.g.events)
# #796: best chain and balls lost reach the board and the result log
g.act(b, {"type": "miss"}); g.act(b, {"type": "progress", "score": 650, "level": 1, "left": 20, "chain": 9})
row = next(x for x in g.board() if x["id"] == "p1")
check("#796 the board carries best chain and misses", row["chain"] == 9 and row["misses"] == 1)
g.on_timeout()
check("#796 the finish logs everyone's stats", any(t.startswith("📊") and "P1 🔗9 · 💥1" in t for t in r.log), r.log[-2:])
# #793: steel slows a bot down
r = Room(1, ("normal",))
g = B.BrickBlitz(r)
g.start(list(r.players.values()), random.Random(5))
bot = r.players["p0"]
random.seed(7); bot.g.level = 1; t0 = bot.g.vt; g.bot_step(bot, 0); plain = bot.g.vt - t0
g.levels[0] = ["#" * 10] * 3 + list(g.levels[0][3:])
bot.g.burst = 0; random.seed(7); t0 = bot.g.vt; g.bot_step(bot, 0); steel = bot.g.vt - t0
check("#793 a steel-heavy level slows a bot", steel > plain * 2, (plain, steel))
# #636: named levels and boss boards on 5, 10, 15 with 2x clear bonus
v = g.view(bot)["brickblitz"]
check("#636 view carries 15 level names", len(v["levelNames"]) == B.LEVELS and v["levelNames"][0] == "Wall", v["levelNames"][:3])
check("#636 boss level names on 5, 10, 15", (v["levelNames"][4], v["levelNames"][9], v["levelNames"][14]) == ("Steel Gate", "Regrowth Core", "Grand Citadel"))
check("#636 boss levels pay double clear bonus", B.clear_bonus(5) == 1500 and B.clear_bonus(10) == 3000 and B.clear_bonus(4) == 600)
check("#636 boss levels 10 and 15 have regrowing bricks", any("r" in row for row in g.levels[9]) and any("r" in row for row in g.levels[14]))
# #637: shield power-up blocks the next prank and logs it
r = Room(2)
g = B.BrickBlitz(r)
g.start(list(r.players.values()), random.Random(3))
a, b = r.players["p0"], r.players["p1"]
a.g.score, b.g.score = 1000, 200
g.act(a, {"type": "shield"})
check("#637 shield stored on player and view", g.view(a)["brickblitz"]["me"]["shield"] is True)
g.act(b, {"type": "prank"})
check("#637 shield blocks the prank and consumes itself", a.g.shield is False and a.g.events[-1]["kind"] == "blocked")
check("#637 shield block is logged", any("shield blocked" in t for t in r.log), r.log[-2:])
g.act(b, {"type": "prank"})
check("#637 next prank lands once shield is gone", a.g.events[-1]["kind"] in B.PRANKS)
# #638: Blitz finale doubles brick points in the final 20 seconds
check("#638 finale doubles brick points", B.points(2, 1, finale=True) == 2 * B.points(2, 1))
check("#638 view exposes finaleSecs", g.view(a)["brickblitz"]["finaleSecs"] == B.FINALE_SECS)

print("all ok" if not fails else "FAILED")
sys.exit(1 if fails else 0)
