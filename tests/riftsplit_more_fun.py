"""Rift Split #2178 (20 ideas to make it more fun): practice, the splitter orb, the fast orb, the wall-speed pickup,
limited walls, the bonus pocket, every orb divided into its own pocket, the recap counters.

    python3 tests/riftsplit_more_fun.py
"""
import os
import random
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
os.environ.setdefault("RIFTSPLIT_DAILY_FILE", "/tmp/claude-1000/riftsplit-test-daily.json")
from games import riftsplit as RS  # noqa: E402
import server  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def board(level=1, mode="classic", timed=True, seed=1):
    b = RS.Board(random.Random(seed), level=level, timed=timed, mode=mode)
    b.hold = 0
    return b


def run(b, secs, now=1000.0):
    for _ in range(int(secs / RS.STEP)):
        now += RS.STEP
        b.step(RS.STEP, now)
    return now


# --- practice
b = board(5, "practice")
check("practice: one slow orb", len(b.balls) == 1 and abs(b.balls[0][2]) < 4 and abs(b.balls[0][3]) < 4)
lives = b.lives
b.hit()
check("practice: a broken wall costs nothing", b.lives == lives and b.event == "hit")

# --- splitter
b = board(RS.SPLIT_LEVEL)
check("a splitter from level 4", sum(x[4] == 1 for x in b.balls) == 1)
n = len(b.balls)
run(b, RS.SPLIT_WARN + 0.2)
check("splitter warns first", b.split_warned and len(b.balls) == n)
run(b, RS.SPLIT_AT - RS.SPLIT_WARN)
check("...then splits into two", len(b.balls) == n + 1 and not any(x[4] == 1 for x in b.balls))
check("orb kinds go out on the wire", len(b.public(0)["bk"]) == len(b.balls))

# --- fast orb
b = board(RS.FAST_LEVEL)
b.lives = 99
n = len(b.balls)
run(b, RS.FAST_WARN + 0.2)
check("fast orb warned", b.fast_warned and not b.fast_done)
run(b, RS.FAST_AT - RS.FAST_WARN + 1)
check("fast orb joins", b.fast_done and any(x[4] == 2 for x in b.balls))

# --- wall-speed pickup
b = board(2)
check("⚡ pickup from level 2", any(p[2] == "fast" for p in b.pickups))
p = next(p for p in b.pickups if p[2] == "fast")
b.grid[p[1]][p[0]] = 1
b.collect(500.0)
check("collected: walls grow faster", b.fast_until > 500.0 and b.event == "fast")

# --- limited walls
b = board(1, "walls")
wl = b.walls_left
check("limited walls: a budget", wl and wl >= 4)
b.place(5, 5, True)
check("a wall spends one", b.walls_left == wl - 1)
b.walls, b.walls_left = [], 0
check("none left: can't place", not b.can_place(10, 10))
b.step(RS.STEP, 2000.0)
check("out of walls short of the goal: over", b.state == "over")

# --- bonus pocket
b = board(3)
pk = b.pocket
check("a bonus pocket each level", pk is not None)
for dy in range(RS.POCKET):
    for dx in range(RS.POCKET):
        b.grid[pk[1] + dy][pk[0] + dx] = 1
score = b.score
b.extras_after_seal(set())
check("sealing it whole pays", b.pocket is None and b.score == score + RS.POCKET_PTS * 3 and b.event == "pocket")

# --- divide and conquer: a full-height wall between two orbs
b = board(1)
b.balls = [[5.5, 5.5, 3, 3, 0], [30.5, 10.5, 3, 3, 0]]
for y in range(RS.H):
    b.grid[y][20] = 1
score = b.score
b.extras_after_seal({(5, 5), (10, 30)})
check("every orb alone: divide bonus", b.divided and b.score >= score + RS.DIVIDE_PTS and b.divides == 1)
b.extras_after_seal({(5, 5), (10, 30)})
check("...once a level", b.divides == 1)

# --- recap counters + a full bot game in each mode
for mode in ("classic", "walls", "practice"):
    r = server.Room(f"R{mode}")
    q = r.add_player("Bot")
    q.bot = "hard"
    r.switch_game("riftsplit")
    r.settings.update(mode=mode, clock=1)
    r.start()
    g = r.game
    t = time.time()
    err = None
    try:
        with r.cond:
            for _ in range(60 * 60):
                t += 1 / 60
                g.frame(t)
                if r.phase != "playing":
                    break
    except Exception as e:  # noqa: BLE001
        err = repr(e)
    bd = next(iter(g.boards.values()))
    check(f"{mode}: a bot plays a minute clean", err is None and bd.public(t)["rc"][0] > 0, err or bd.public(t)["rc"])

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
