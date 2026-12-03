"""Marble Rush ideas #938–#957 (server side): carved loops keep off the flags (#953), no boost pad right before
a hole (#954), ghost pushes throttled (#955), bots pick perks for the board and use pads (#956), seed in the view
and a solo retry of the same board (#957).

    python3 tests/marble_ideas.py
"""
import os
import random
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server  # noqa: E402
from games import marble as M  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


# #954
bad = 0
for seed in range(120):
    c = M.gen_course(random.Random(seed), random.choice(["small", "medium", "large"]), "lots")
    path = [tuple(q) for q in c["path"]]
    holes = {(int(h["x"]), int(h["z"])) for h in c["holes"]}
    for b in c["boosts"]:
        cell = (int(b["x"]), int(b["z"]))
        if cell in path:
            i = path.index(cell)
            if any(path[k] in holes for k in (i + 1, i + 2) if k < len(path)) and not c["fork"]:
                bad += 1
check("no plain boost pad right before a hole", bad == 0, bad)

# #953 the course still generates with loops and flags
ok = 0
for seed in range(60):
    c = M.gen_course(random.Random(seed), "medium", "some")
    if c["fork"] and len(c["flags"]) == 2:
        ok += 1
check("courses keep a fork and two flags as often as before (48/60 before #953)", ok >= 44, ok)

# #955
r = server.Room("MBI")
a = r.add_player("Ann")
b = r.add_player("Bot"); b.bot = "hard"
r.switch_game("marble")
r.start()
g = r.game
g.t0 = time.time() - 1
pushes = []
r.push_fast = lambda m: pushes.append(m)
for k in range(10):
    g.act(a, {"type": "pos", "r": g.round, "x": 0.5 + k * 0.01, "z": 0.5, "cp": 0})
check("ten quick reports make one ghost push", len(pushes) == 1, len(pushes))
check("and a held-back push goes out on a later tick", g._ghost_dirty is True)
time.sleep(0.09)
check("bot_ready wakes for it", g.bot_ready() is True)

# #957
v = g.view(a)["marble"]
check("seed and solo in the view", "seed" in v and v["solo"] is True)
c0 = g.course
g.act(a, {"type": "retry"})
check("retry replays the same maze", g.course["walls"] == c0["walls"] and g.round == 0)

# #956
b.g.falls = 0
b.bot = "normal"
g.course["holes"] = [{"x": 1.5, "z": 1.5, "r": 0.2}] * 8
check("a normal bot takes a shield on a holey board", g.bot_perks(b)[0] == "shield", g.bot_perks(b))
b.bot = "hard"
g.course["holes"] = []
check("…and a hard bot on a hole-free board doesn't", g.bot_perks(b)[0] != "shield", g.bot_perks(b))
plan = g.bot_plan(b)
check("bot plan knows the boost pads on its path", isinstance(plan["boosts"], set))

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
