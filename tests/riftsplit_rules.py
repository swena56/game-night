"""Rift Split rules: two walls may grow at once but never cross, hearts give a life, orbs stay capped.

    python3 tests/riftsplit_rules.py
"""
import math
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
from games import riftsplit as R  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


b = R.Board(random.Random(3), 1)
b.sim = True
b.balls = [[1.5, 1.5, 0.0, 0.0]]
check("first wall placed", b.place(10, 10, True))
check("crossing horizontal refused", not b.can_place(10, 12))
check("cell on the live line refused", not b.can_place(10, 12))
check("parallel second wall allowed", b.place(20, 10, True))
check("third wall refused", not b.can_place(30, 10))
for _ in range(600):
    b.step(R.STEP, 0)
check("both walls finish", not b.walls)
# #558: when one half of a wall reaches its end the grid changes, so rev moves on and the grid is sent;
# otherwise the client drops the done half and it blinks out until the next full grid
b = R.Board(random.Random(3), 1)
b.sim = True
b.balls = [[30.5, 20.5, 0.0, 0.0]]
check("short-half wall placed", b.place(5, 2, True))
w = b.walls[0]
rev0, done = b.rev, False
for _ in range(600):
    b.step(R.STEP, 0)
    if b.walls and any(h["st"] == "done" and h["room"] for h in w["h"]) and any(h["st"] == "grow" for h in w["h"]):
        done = True
        break
check("one half done while the other grows", done)
check("a finished half bumps rev (#558)", b.rev > rev0, (rev0, b.rev))
grid = b.public(0, b.rev != rev0).get("g", "")
short = next(h for h in w["h"] if h["st"] == "done")
check("the sent grid holds the finished half", grid and all(grid[y * R.W + x] == "1" for x, y in b.half_cells(w, short)))

for level, speed in enumerate((4.9, 5.7, 6.5, 6.62), start=1):
    board = R.Board(random.Random(1), level)
    check(f"level {level} orb speed is {speed}", math.isclose(R.ball_speed(level), speed)
          and all(math.isclose(math.hypot(vx, vy), speed) for _, _, vx, vy, *_ in board.balls))

later_levels = range(4, R.MAX_LEVEL + 1)
check("level 4 onward retains the speed curve and cap",
      all(R.ball_speed(level) == min(11.0, 6.5 + 0.12 * (level - 3)) for level in later_levels))
later_boards = (R.Board(random.Random(1), level) for level in later_levels)
check("level 4 onward retains orb counts, lives, and seal goals",
      all(len(board.balls) == min(11, 2 + (board.level - 1) // 4)
          and board.lives == min(6, 3 + (board.level - 1) // 4)
          and math.isclose(R.level_goal(board.level), min(0.85, 0.51 + 0.01 * board.level))
          for board in later_boards))
check("early goals are gentle", abs(R.level_goal(1) - 0.52) < 1e-9 and R.level_goal(5) < 0.6)
check("walls slow down gently with level, floor 12", R.grow_speed(1) == 15.0 and R.grow_speed(31) == 12.0 and R.grow_speed(50) == 12.0)
check("fewer power-ups from level 9", len([q for q in R.Board(random.Random(1), 10).pickups if q[2] != "heart"]) == 1)
_s = R.Board(random.Random(1), 1)
_s.slow_until = 10 ** 12
_s.next_level()
check("a slow power-up does not carry into the next level (#545)", _s.slow_until == 0.0)
check("orbs capped", len(R.Board(random.Random(1), 40).balls) <= R.MAX_ORBS)
check("lives capped", R.Board(random.Random(1), 40).lives <= R.MAX_LIVES)
check("speed capped", R.ball_speed(99) <= 11.0)
c = R.Board(random.Random(3), 1)
c.balls = [[3 + 1 + R.RADIUS + 0.4, 15.0, 0.0, 0.0]]
c.place(3, 15, True)
sc = c.score
for _ in range(900):
    c.step(R.STEP, 0)
check("near miss that still seals: close call + bonus", c.event == "close" and c.score >= sc + R.CLOSE_BONUS, f"{c.event} {c.score}")
d = R.Board(random.Random(3), 1)
d.balls = [[20.5, 15.0, 0.0, 0.0]]
d.place(3, 15, True)
for _ in range(900):
    d.step(R.STEP, 0)
check("clear sweep is a plain seal", d.event == "seal", d.event)
# ⏱ the level clock: tighter as levels climb, then the orbs speed up in steps; beating it pays
check("the time limit tightens with the level", R.level_time(1) == 90 and R.level_time(10) < R.level_time(1) and R.level_time(60) == 45)
check("no rush inside the limit, then capped steps", R.rush_at(0) == 1 and R.rush_at(1) == 1.08 and R.rush_at(11) == 1.16 and R.rush_at(999) == 1.6)
e = R.Board(random.Random(4), 1)
e.balls = [[20.5, 12.0, 0.0, 0.0]]
e.elapsed = R.level_time(1) - R.STEP / 2
e.step(R.STEP, 10.0)
check("running out of time starts the rush", e.rush == 1.08 and e.event == "rush" and e.public(10.0)["tl"] <= 0, f"{e.rush} {e.event}")
e.next_level(10.0)
check("a new level resets the clock", e.rush == 1 and e.public(10.0)["tl"] == R.level_time(2))
f = R.Board(random.Random(4), 1, timed=False)
f.elapsed = 500
f.step(R.STEP, 10.0)
check("the clock can be switched off", f.rush == 1 and f.public(10.0)["tl"] is None)
# #677: a clear lists its bonuses for the level-clear card, and they add up to the score it earned
h = R.Board(random.Random(5), 2)
h.balls = [[20.5, 12.0, 0.0, 0.0]]
h.elapsed = 10.0
h.filled = int((R.level_goal(2) + 0.05) * R.W * R.H) + 1
before = h.score
h.step(R.STEP, 20.0)
cb = h.public(20.0).get("cb")
check("a clear sends its bonus lines", h.state == "clear" and cb and cb[0][0] == "Level 2", cb)
check("…which add up to the points it earned", sum(v for _, v in cb) == h.score - before, (cb, h.score - before))
check("…including time to spare and overshoot", any("to spare" in k for k, _ in cb) and any("past the goal" in k for k, _ in cb), cb)
h.next_level(25.0)
check("no bonus lines once the next level starts", "cb" not in h.public(25.0))

# #1228 & #1960: stuck orb does not tunnel, and high-speed rush orb sub-steps instead of tunneling 1-cell wall
t1 = R.Board(random.Random(6), 1)
for y in range(R.H):
    t1.grid[y][20] = 1
t1.balls = [[19.5, 12.0, 17.6, 0.0]]   # MAX_SPEED * 1.6 = 17.6; dt=0.05 -> 0.88 cells > 2*RADIUS
t1.move_ball(t1.balls[0], 0.05)
check("high-speed rush orb cannot tunnel through 1-cell wall (#1960)", t1.balls[0][0] < 20.0 and t1.balls[0][2] < 0, t1.balls[0])

t2 = R.Board(random.Random(6), 1)
t2.grid[10][10] = 1
t2.balls = [[10.5, 10.5, 5.0, 0.0]]   # center inside solid cell
t2.move_ball(t2.balls[0], 0.016)
check("stuck orb is nudged out to a free cell (#1228)", not t2.solid(t2.balls[0][0], t2.balls[0][1]), t2.balls[0])

# #1229 & #1976: pickups and orbs spawn on distinct non-overlapping cells
overlap_ok = True
for lv in (5, 7, 15, 25):
    bd = R.Board(random.Random(lv), lv)
    p_cells = [(p[0], p[1]) for p in bd.pickups]
    b_cells = [(int(b[0] // 1), int(b[1] // 1)) for b in bd.balls]
    if len(p_cells) != len(set(p_cells)) or any(pc in b_cells for pc in p_cells):
        overlap_ok = False
check("pickups and orbs spawn on distinct cells (#1229, #1976)", overlap_ok)

# #1230: shattered dead half does not block line_cells()
dw = R.Board(random.Random(7), 1)
dw.place(10, 10, True)
dw.walls[0]["h"][0]["st"] = "dead"
check("dead wall half excluded from line_cells (#1230)", (10, 5) not in dw.line_cells() and (10, 15) in dw.line_cells())

# #1959: growing wall stops at newly sealed cells ahead of it
rw = R.Board(random.Random(8), 1)
rw.sim = True
rw.balls = [[30.5, 20.5, 0.0, 0.0]]
rw.place(10, 10, False)
rw.grid[10][15] = 1   # another wall sealed cell (15, 10)
rw.step_wall(rw.walls[0], R.STEP, 1.0)
check("growing wall clamps room when cells ahead are sealed (#1959)", rw.walls[0]["h"][1]["room"] <= 4, rw.walls[0]["h"][1]["room"])

# #1231: collect() uses passed now timestamp
cl = R.Board(random.Random(9), 1)
cl.pickups = [[5, 5, "slow"]]
cl.grid[5][5] = 1
cl.collect(123.0)
check("collect uses passed now timestamp for slow_until (#1231)", abs(cl.slow_until - (123.0 + R.SLOW_SECS)) < 1e-9, cl.slow_until)

# #1232: giant seal at MAX_LIVES awards score bonus
gs = R.Board(random.Random(10), 1)
gs.lives = R.MAX_LIVES
gs.balls = [[1.5, 1.5, 0.0, 0.0]]
for y in range(R.H):
    gs.grid[y][10] = 1
sc_before = gs.score
sealed_n = gs.seal(1.0)
check("giant seal at MAX_LIVES awards bonus score (#1232)", sealed_n >= 150 and gs.lives == R.MAX_LIVES and gs.score > sc_before + sealed_n * 10, (sealed_n, gs.score - sc_before))

# #1235 & #1964: probe values pickups and bot_move samples free cells
pb = R.Board(random.Random(11), 5)
pb.lives = 1
pb.balls = [[2.5, 2.5, 0.0, 0.0]]
pb.pickups = [[35, 12, "heart"]]
for y in range(R.H):
    pb.grid[y][20] = 1
val_with = pb.probe(30, 12, True)
pb.pickups = []
val_without = pb.probe(30, 12, True)
check("probe values sealing a needed heart (#1235)", val_with > val_without, (val_with, val_without))
check("public wire includes streak sk (#1972)", "sk" in pb.public(0.0))

# #1958: RiftSplit.on_input validates phase, bounds, and hold
class _DummyRoom:
    phase = "paused"
    players = {}
    settings = {}
    turn = deadline = None
class _DummyPlayer:
    id = "p1"
    name = "Tester"
    bot = False
    eliminated = False
game = R.RiftSplit(_DummyRoom())
game.start([_DummyPlayer()], random.Random(1))
err_phase = False
try:
    game.on_input(_DummyPlayer(), {"x": 5, "y": 5, "v": True})
except R.GameError:
    err_phase = True
check("on_input rejects non-playing phase (#1958)", err_phase)
game.room.phase = "playing"
err_bounds = False
try:
    game.on_input(_DummyPlayer(), {"x": 99, "y": 5, "v": True})
except R.GameError:
    err_bounds = True
check("on_input rejects out-of-bounds (#1958)", err_bounds)
err_hold = False
try:
    game.on_input(_DummyPlayer(), {"x": 5, "y": 5, "v": True})
except R.GameError:
    err_hold = True
check("on_input rejects during hold (#1958)", err_hold)

# #655: daily field uses deterministic seed
g1 = R.RiftSplit(_DummyRoom())
g1.s = {"daily": 1}
g1.start([_DummyPlayer()], random.Random(1))
g2 = R.RiftSplit(_DummyRoom())
g2.s = {"daily": 1}
g2.start([_DummyPlayer()], random.Random(999))
check("daily field gives identical orb layout regardless of room rng (#655)", g1.boards["p1"].balls == g2.boards["p1"].balls)

print("FAILED" if fails else "all ok")
sys.exit(1 if fails else 0)
