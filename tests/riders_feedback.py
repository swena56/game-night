"""Verification tests for Light Riders / Orb Snakes feedback (#1938-#1948).

    python3 tests/riders_feedback.py
"""
import os
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import riders  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def arena(game="riders", n=2, **settings):
    r = server.Room("TEST")
    for x in ("Ann", "Bo", "Cy", "Di", "Ed", "Fay")[:n]:
        r.add_player(x)
    r.switch_game(game)
    r.settings.update(settings)
    r.start()
    r.push_fast = lambda d: None
    g = r.game
    return r, g


# #1938: countdown turn queue synced across fit() refits
r, g = arena()
p0 = r.players[g.seats[0]]
g.on_input(p0, {"dir": (g.dirs[0] + 1) % 4})
check("#1938 view exposes queued turns during countdown", len(g.view(p0)["riders"]["queue"]) == 1)
g.fit(1.8)
check("#1938 fit() clears stale queue and view reflects empty queue", g.view(p0)["riders"]["queue"] == [])

# #1939: turn_seen resets in new_round()
g.on_input(p0, {"turns": [[10, (g.dirs[0] + 1) % 4]]})
check("#1939 turn_seen recorded", g.turn_seen.get(0) == 10)
g.new_round(time.time())
check("#1939 turn_seen cleared on new_round", g.turn_seen == {})
g.on_input(p0, {"turns": [[1, (g.dirs[0] + 1) % 4]]})
check("#1939 lower monotonic turn number accepted in new round", len(g.queue[0]) == 1)

# #1941: kills reset per round
r, g = arena()
g.kills = [2, 1]
g.new_round(time.time())
check("#1941 kills reset in new_round", g.kills == [0, 0], g.kills)

# #1942: exclude extra 'life' pickups in 1-life classic mode
r, g = arena(lives=1, pickups=True)
g.stage, g.ride_at = "ride", time.time()
spawned = []
for _ in range(80):
    g.items.clear()
    if g.spawn_item(time.time()):
        spawned.extend(g.items.values())
check("#1942 no 'life' pickup in 1-life mode", "life" not in spawned and len(spawned) > 0, set(spawned))

# #1943: minimum spawn separation on Small fitted boards
r, g = arena(n=6, arena=32)
g.fit(riders.FIT_MIN)
heads = [(t[-1] % g.w, t[-1] // g.w) for t in g.trails]
min_dist = min(
    abs(x1 - x2) + abs(y1 - y2)
    for i, (x1, y1) in enumerate(heads)
    for j, (x2, y2) in enumerate(heads)
    if i < j
)
check("#1943 spawn separation >= 4 on small fitted 6p board", min_dist >= 4, min_dist)

# #1944: pause/refund snake boost ticks when last_moment() holds a human snake
r, g = arena(game="snake")
g.stage, g.ride_at = "ride", time.time()
g.grid[:] = bytes(len(g.grid))
g.own = [0] * (g.w * g.h)
g.orbs.clear()
g.trails = [[], []]
g.size = [16, 16]
for x in range(10, 26):
    g.occupy(0, x, 10)
g.dirs[0] = 1
for y in range(6, 16):
    g.occupy(1, 26, y)
g.dirs[1] = 2
g.start_boost(0)
b_before = g.boosting[0]
g.step(time.time())
check("#1944 boost tick not wasted when held by last_moment", g.held[0] and g.boosting[0] == b_before, (g.held[0], b_before, g.boosting[0]))

# #1945: ignore dropped boost orbs (DROP_GROW) in own_wall() tail-tip check
r, g = arena(game="snake", own="wall")
g.stage, g.ride_at = "ride", time.time()
g.grid[:] = bytes(len(g.grid))
g.own = [0] * (g.w * g.h)
g.orbs.clear()
g.trails = [[], []]
g.size = [4, 4]
for x, y in [(10, 10), (11, 10), (11, 11), (10, 11)]:
    g.occupy(0, x, y)
tail = g.trails[0][0]
g.orbs[tail - 1] = riders.DROP_GROW
check("#1945 DROP_GROW orb does not block chasing own tail tip", not g.own_wall(0, tail))
g.orbs[tail - 1] = riders.ORB_GROW
check("#1945 ORB_GROW orb still marks tail tip solid", g.own_wall(0, tail))

# #1946: territory() respects walled() cells
r, g = arena(shrink=True)
g.stage, g.ride_at = "ride", time.time()
g.grid[:] = bytes(len(g.grid))
g.ring = 5
t_score = g.territory(5 * g.w + 5, [6 * g.w + 6])
# Check no walled cells were counted by comparing against open ring=0
g.ring = 0
t_open = g.territory(5 * g.w + 5, [6 * g.w + 6])
check("#1946 territory() excludes walled Closing Arena cells", t_score != t_open, (t_score, t_open))

# #1947: easy and normal Light Riders bots notice nearby power-ups
r, g = arena(pickups=True)
g.stage, g.ride_at = "ride", time.time()
g.grid[:] = bytes(len(g.grid))
g.trails = [[], []]
g.dirs = [1, 3]
g.occupy(0, 10, 10)
g.occupy(1, 30, 30)
g.items = {9 * g.w + 10: "bolt"}  # 1 cell above head (dir 0)
g.queue[0].clear()
# Run a few attempts for easy (since easy has 12% skip chance)
turned = False
for _ in range(10):
    g.queue[0].clear()
    g.bot_steer(0, "easy")
    if list(g.queue[0]) == [0]:
        turned = True
        break
check("#1947 easy bot turns toward adjacent power-up", turned)

# #1948: races_for_gold() does not boost if rival is strictly closer (gap < k)
r, g = arena(game="snake")
g.stage, g.ride_at = "ride", time.time()
g.grid[:] = bytes(len(g.grid))
g.own = [0] * (g.w * g.h)
g.orbs.clear()
g.trails = [[], []]
g.size = [20, 20]
for x in range(5, 11):
    g.occupy(0, x, 10)
g.dirs[0] = 1
# Gold at (16, 10): k = 5 steps from nxt=(11,10)
g.orbs[10 * g.w + 16] = riders.GOLD_GROW
# Rival at (12, 10): gap = 4 < k=6 (rival is strictly closer, outside ORB_PICKUP radius 3)
g.occupy(1, 12, 10)
check("#1948 does not boost for gold when rival is closer", not g.races_for_gold(0, 10 * g.w + 11, 1))
# Rival at (16, 16): gap = 6 >= k=6 and <= k+3=9 (contested)
g.trails[1] = []
g.grid[:] = bytes(len(g.grid))
for x in range(5, 11):
    g.grid[10 * g.w + x] = 1
g.orbs[10 * g.w + 16] = riders.GOLD_GROW
g.occupy(1, 16, 16)
check("#1948 boosts for gold when rival is contesting (k <= gap <= k+3)", g.races_for_gold(0, 10 * g.w + 11, 1))

if fails:
    sys.exit(f"\nFailed: {', '.join(fails)}")
print("\nall ok")
