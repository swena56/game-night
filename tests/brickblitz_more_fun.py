"""Brick Blitz #2162 server side: switches and boss cores, alt layouts, co-op wall, practice, daily levels.

    python3 tests/brickblitz_more_fun.py
"""
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import brickblitz as B  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(seed=1, **st):
    r = server.Room(f"BB{seed}")
    a, b = r.add_player("Ann"), r.add_player("Bo")
    r.switch_game("brickblitz")
    r.settings.update(st)
    r.rng = random.Random(seed)
    r.start()
    r.push_fast = lambda d: None
    return r, r.game, a, b


check("switches don't count toward clearing", B.needed(["1w1#"]) == 2 and B.hits_needed(["1w1#"]) == 2)
check("a boss core takes six hits", B.hits_needed(["b"]) == B.BOSS_HP)
check("boss levels have cores", all("b" in "".join(B.BOSS_LEVELS[n][1]) for n in (5, 10, 15)))
rng = random.Random(2)
lv = [B.make_level(rng, n) for n in range(1, 16)]
check("steel levels get a switch", any("w" in "".join(l) for l in lv if "#" in "".join(l)))
r, g, a, b = game()
check("every level has a second layout", len(g.levels_b) == 15 and g.levels_b[4] == g.levels[4])
g.act(a, {"type": "layout", "level": a.g.level, "pick": "b"})
check("picking layout B counts its bricks", a.g.left == B.needed(g.levels_b[0]))
r, g, a, b = game(mode="coop")
check("co-op has a shared target", g.view(a)["brickblitz"]["coop"]["target"] == g.coop_target())
a.g.broken = g.coop_target()
g.act(a, {"type": "progress", "score": 10, "level": a.g.level, "left": a.g.left, "chain": 1})
check("the wall coming down wins for everyone", r.phase == "over")
r, g, a, b = game(mode="practice")
g.on_timeout()
check("practice ends without a winner", r.phase == "over" and r.winner is None)
r1, g1, *_ = game(seed=3, daily=True)
r2, g2, *_ = game(seed=9, daily=True)
check("daily levels are the same for everyone today", g1.levels == g2.levels and g1.day)
print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
