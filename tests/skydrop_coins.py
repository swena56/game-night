"""Sky Drop 🪙 coins, 💎 gems and 💥 mines: coins and gems sit on the course and pay when flown through,
mines are lethal (a long stun and a bigger penalty), and the full view carries the coins.

    python3 tests/skydrop_coins.py
"""
import json
import math
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import skydrop as M  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []
CLOCK = [1_000_000.0]
M.time.time = lambda: CLOCK[0]   # the game reads time.time() for boosts and views; drive it by hand


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(n=2, bots=0, level="normal", **settings):
    r = server.Room("TEST")
    ps = [r.add_player(nm) for nm in ("Ann", "Bo", "Cy", "Di")[:n]]
    r.switch_game("skydrop")
    for _ in range(bots):
        r.add_bot(level)
    r.settings.update(settings)
    CLOCK[0] += 1000
    r.start()
    return r, r.game, [p for p in r.players.values() if not p.spectator]


r, g, ps = game(2)
check("the course has coins and some gems", len(g.coins) > 40 and any(c[3] for c in g.coins) and any(not c[3] for c in g.coins), len(g.coins))
check("the full view carries the coins", len(r.game.view(ps[0])["skydrop"].get("coins", [])) == len(g.coins))
check("the fast view leaves them out", "coins" not in g.fast_view(CLOCK[0]))
f = g.flyers[0]
g.stage = "race"
g.race_started = CLOCK[0]
c = next(c for c in g.coins if not c[3])
f.depth, f.x, f.z = c[0] - 0.1, c[1], c[2]
before = f.score
g.simulate(0.05, CLOCK[0])
check("a coin on the line pays 2", f.score == before + M.COIN_PTS and f.coins == 1, (before, f.score))
gm = next(c for c in g.coins if c[3])
f.depth, f.x, f.z, f.last_ring = gm[0] - 0.1, gm[1], gm[2], 10**6
before = f.score
g.simulate(0.05, CLOCK[0])
check("a gem pays 10", f.score >= before + M.GEM_PTS and f.gems == 1, (before, f.score))
boost_gems = [c for c in g.coins if c[3] == M.SHORTCUT_KIND]
check("boost gems offer a few off-line shortcuts", len(boost_gems) == 3 and all(tuple(c[:3]) in g.forks.values() for c in boost_gems), len(boost_gems))
bg = boost_gems[0]
f.depth, f.x, f.z, f.vx, f.vz, f.last_ring = bg[0] - 0.1, bg[1], bg[2], 0, 0, 10**6
g.hazards, g.coins, g.streams, g.gusts, g.tunnels, g.bends = [], [bg], [], [], [], []
f.boost_until = f.surge_until = f.stun_until = 0
before = f.score
g.simulate(0.05, CLOCK[0])
check("boost gem scores and starts a shortcut", f.score == before + M.GEM_PTS and f.shortcuts == 1 and f.shortcut_until == CLOCK[0] + M.SHORTCUT_TIME and any(e[1] == "shortcut" for e in g.events))
check("shortcut speed expires and cannot override a stun", abs(g.speed_of(f, CLOCK[0]) - (12.5 + M.SHORTCUT_SPEED)) < 1e-6 and g.speed_of(f, f.shortcut_until + 0.01) == 12.5)
depth_before = f.depth
g.simulate(0.05, CLOCK[0] + 0.05)
check("shortcut actually speeds the simulated dive", abs(f.depth - depth_before - (12.5 + M.SHORTCUT_SPEED) * 0.05) < 1e-6, f.depth - depth_before)
f.stun_until = CLOCK[0] + 1
check("stun overrides shortcut speed", g.speed_of(f, CLOCK[0]) == 4.2)
f.stun_until = 0
del f.shortcut_until
check("older saves without shortcut state are supported", g.speed_of(f, CLOCK[0]) == 12.5 and g.fast_view(CLOCK[0])["flyers"][0][24] == 0)
f.depth, f.x, f.z = gm[0] + 5, gm[1] + 6, gm[2]
f.score = 50
g.hazards = []
g.coins = [[f.depth + 0.05, f.x + 4, f.z, 0]]
g.simulate(0.05, CLOCK[0])
check("a coin well off the line is missed", f.score == 50 and f.coins == 1)
g.coins = []
g.hazards = [[f.depth + 0.4, f.x, f.z, 3, 0.0]]
f.stun_until = f.hit_cool_until = 0.0
f.score = 50
g.simulate(0.1, CLOCK[0])
check("a mine costs 12 points", f.score == 50 - M.MINE_PTS, f.score)
check("a mine stuns for over two seconds", f.stun_until - CLOCK[0] >= M.MINE_STUN - 0.01, f.stun_until - CLOCK[0])
check("a mine is its own event", any(e[1] == "boom" for e in g.events))

# The shortcut remains a visible detour, inside the shaft and clear of hazards,
# across themes and difficulty levels. Practice stays a simpler learning course.
bad = []
for theme in ("spire", "storm", "aurora"):
    for level in (1, 4, 8):
        for seed in range(8):
            _, course, _ = game(1, course=theme, level=level)
            course.rng = random.Random(f"{theme}-{level}-{seed}")
            course.run = 0
            course.new_run(CLOCK[0])
            boosts = [c for c in course.coins if c[3] == M.SHORTCUT_KIND]
            if len(boosts) != 3:
                bad.append((theme, level, "count"))
            for d, x, z, _ in boosts:
                j = next(j for j, fork in course.forks.items() if fork == (d, x, z))
                lx, lz = M._line_xz(course.rings[j], course.rings[j + 1], d)
                if (math.hypot(x / M.SHAFT_X, z / M.SHAFT_Z) > 1
                        or math.hypot(x - lx, z - lz) <= M.COIN_R
                        or any(abs(h[0] - d) < 5 and math.hypot(h[1] - x, h[2] - z) < 3.4 for h in course.hazards)):
                    bad.append((theme, level, d))
check("shortcut placements stay off the ring line and clear of hazards", not bad, bad[:3])
_, practice, _ = game(1, mode="practice")
check("practice has no shortcut gems", not any(c[3] == M.SHORTCUT_KIND for c in practice.coins))
print("all ok" if not fails else f"FAILED: {fails}")
sys.exit(1 if fails else 0)
