"""Sky Drop report fixes: #1979 finish bonus table + mine count, #1980 no perk offer at the finish line,
#1981 no hazard on a greed gem, #1985 bots time things with their real speed, #1986 Tube Runner bots take gems
and buffer a jump while landing, #2538 one diver can play alone,
#13 no random hazard sits on the ring / coin line.

    python3 tests/skydrop_reports.py
"""
import math
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import skydrop as M  # noqa: E402
from games import skydrop_tube as TUBE  # noqa: E402

fails = []
CLOCK = [3_000_000.0]
M.time.time = lambda: CLOCK[0]


def check(name, ok, detail=""):
    print("ok  " if ok else "FAIL", name, detail)
    if not ok:
        fails.append(name)


def game(bots=3, bot="normal", **s):
    r = server.Room("TEST")
    r.add_player("Ann")
    r.switch_game("skydrop")
    for _ in range(bots):
        r.add_bot(bot)
    r.settings.update(s)
    CLOCK[0] += 1000
    r.start()
    return r, r.game


def race(g):
    CLOCK[0] = g.go_at + 0.01
    with g.room.cond:
        g.frame(CLOCK[0])
    assert g.stage == "race"


# #1979 the finish bonus is the PLACE_BONUS table, in order
r, g = game(bots=5)
race(g)
for k, f in enumerate(g.flyers):
    f.depth, f.done_at, f.score = M.LENGTH, CLOCK[0] + k, 0
g.finished = list(range(6))
g.end_run(CLOCK[0] + 10)
check("#1979 finish bonus follows PLACE_BONUS", [f.finish_pts for f in g.flyers] == list(M.PLACE_BONUS), [f.finish_pts for f in g.flyers])

# Two divers crossing in the same tick must be ordered by their actual crossing time,
# even when the later finisher is iterated first.
r, g = game(bots=1, hazards=False, walls="straight")
race(g)
a, b = g.flyers
a.depth, b.depth, a.x, b.x = M.LENGTH - 0.3, M.LENGTH - 0.1, -4.0, 4.0
now = CLOCK[0] + 0.05
g.simulate(0.05, now)
check("same-tick finish times retain crossing order", b.done_at < a.done_at <= now, (a.done_at, b.done_at))
g.end_run(now)
check("same-tick finish bonuses follow crossing order", g.finished == [1, 0] and b.finish_pts == M.PLACE_BONUS[0] and a.finish_pts == M.PLACE_BONUS[1], g.finished)

# #1979 a mine hit is counted
r, g = game()
race(g)
f = g.flyers[0]
g.hazards = [[f.depth + 0.3, f.x, f.z, 3, 0.0]]
g.simulate(1 / 30, CLOCK[0])
check("#1979 mine hits are counted", f.mines == 1 and f.hits == 1, (f.mines, f.hits))

# #1980 crossing the finish line opens no checkpoint perk offer
r, g = game()
race(g)
f = g.flyers[0]
f.checkpoint, f.depth = 3, M.LENGTH - 0.1
g.hazards = []
g.simulate(1 / 30, CLOCK[0])
check("#1980 no perk offer on the finish line", f.done_at and not f.offer and f.checkpoint == 3, (f.done_at, f.offer, f.checkpoint))

# #1981 no hazard sits on a greed gem, over many courses
bad = 0
for seed in range(25):
    r, g = game(level=8)
    for gd, gx, gz in g.forks.values():
        for h in g.hazards:
            if abs(h[0] - gd) < 5 and math.hypot(h[1] - gx, h[2] - gz) < 3.4:
                bad += 1
check("#1981 greed gems are clear of hazards", bad == 0, bad)

# #1985 bots lead with their real speed (boosting at the bottom of a ramped level is faster than 12.5)
r, g = game(level=5)
race(g)
f = g.flyers[1]
f.depth, f.boost_until = 600, CLOCK[0] + 1
check("#1985 speed_of includes ramp and boost", g.speed_of(f, CLOCK[0]) > 12.5 + 4, g.speed_of(f, CLOCK[0]))
f.stun_until = CLOCK[0] + 1
check("#1985 a stunned diver falls at 4.2", g.speed_of(f, CLOCK[0]) == 4.2)

# #1986 Tube Runner bots: hard ones take some greed gems, and a jump pressed while landing is buffered
gems = 0
for seed in range(6):
    r, g = game(bots=3, bot="hard", style="runner")
    g.flyers[0].done_at = -1
    race(g)
    end = CLOCK[0] + 120
    while CLOCK[0] < end and g.stage == "race":
        CLOCK[0] += 1 / 30
        with g.room.cond:
            g.frame(CLOCK[0])
    gems += sum(f.gems for f in g.flyers[1:])
check("#1986 hard Tube Runner bots grab greed gems", gems > 0, gems)

r, g = game(bots=1, bot="hard", style="runner")
race(g)
f = g.flyers[1]
f.height, f.rise = 0.15, -6.0
f.next_bot = 0
g.rings = [[f.depth + 6, *TUBE.spot(f.angle, TUBE.HIGH), 1.3]]
g.forks, g.hazards = {}, []
TUBE.bot_think(g, f, "hard", CLOCK[0], 12.5)
check("#1986 a bot presses jump while landing (buffered)", f.jump_at == CLOCK[0], f.jump_at)
TUBE.move(f, 1 / 30, CLOCK[0] + 1 / 30, False)
TUBE.move(f, 1 / 30, CLOCK[0] + 2 / 30, False)
check("#1986 ...and takes off on touchdown", f.rise > 0 or f.height > 0, (f.height, f.rise))

# #13 flying the line through a ring or along its coins never runs into a random turbine / drone / gate / mine
traps = total = 0
for lvl in (1, 3, 5, 8):
    for course in ("spire", "storm", "aurora"):
        for _ in range(3):
            r, g = game(bots=0, level=lvl, course=course)
            pts = [(d, x, z) for d, x, z, _ in g.rings] + [(d, x, z) for d, x, z, k in g.coins if k == 0]
            plain = [h for h in g.hazards if h[3] in (0, 1, 2, 3)]
            for pd, px, pz in pts:
                total += 1
                for d, x, z, kind, ph in plain:
                    if abs(d - pd) > 3:
                        continue
                    hr = 1.55 if kind == 0 else 1.15 if kind == 3 else 1.25
                    if any(math.hypot(*(a - b for a, b in zip(g.hazard_position(d, x, z, kind, ph, g.race_started + t / 10), (px, pz)))) < hr
                           for t in range(0, 60, 3)):
                        traps += 1
                        break
check("#13 rings and coins on the line are (almost) never under a plain hazard", traps <= total * 0.002, f"{traps}/{total}")

# #2538 a lone diver (no bots) can start and finish a dive
r, g = game(bots=0)
check("#2538 a solo room starts", r.phase == "playing" and len(g.flyers) == 1, r.phase)
race(g)
end = CLOCK[0] + 120
while r.phase == "playing" and CLOCK[0] < end:
    CLOCK[0] += 1 / 30
    with r.cond:
        if g.frame(CLOCK[0]):
            r.snap()
check("#2538 the solo dive reaches the end", r.phase == "over", r.phase)
check("#2538 the solo result line has no rivals in it", "solo dive" in str(r.log[-3:]), str(r.log[-3:])[:200])

print("all ok" if not fails else f"{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
