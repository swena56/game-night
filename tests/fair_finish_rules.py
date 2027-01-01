"""Rules from the 2027-01-01 round over the older reports: the last throw, bite or putt counts, and nobody gains or
loses by a tie, a clock or a player leaving.

    python3 tests/fair_finish_rules.py
"""
import math
import os
import random
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import meteorshot as M  # noqa: E402
from games import pond as P  # noqa: E402
from games import rapids as W  # noqa: E402
from games import regatta as R  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def room(gid, n=2, **settings):
    r = server.Room("FAIR")
    ps = [r.add_player(nm) for nm in ("Ann", "Bo", "Cy")[:n]]
    r.switch_game(gid)
    r.settings.update(settings)
    r.start()
    return r, r.game, ps


# --- Frozen Pond: a fish already on may be landed after the horn; the golden char is one fish
def bite(g, p, kind, school=0):
    now = g.T()
    k = len(g.holes)
    g.act(p, {"type": "drill", "x": 3.0 * k - 3, "y": 2.0})
    g.skew += 2.2
    if p.g.line["st"] != "wait":
        g.act(p, {"type": "drop", "hole": k})
    now = g.T()
    p.g.line = {"st": "bite", "h": p.g.line["h"], "kind": kind, "school": school, "weight": 3.0, "at": now, "until": now + 5}


def pond():
    r, g, ps = room("pond")
    g.skew += 1.0 - g.T()
    return r, g, ps


def horn(g, past):
    g.skew += g.t_end + past - g.T()
    with g.room.cond:
        g.advance(g.T())


r, g, (a, b) = pond()
horn(g, 0.05)
check("pond: no fish on, the horn ends it", r.phase == "over", r.phase)

r, g, (a, b) = pond()
g.skew += g.t_end - 4 - g.T()
bite(g, a, "pike")
g.act(a, {"type": "hook"})
a.g.line["t0"] = g.t_end - 0.1          # hooked a moment before the horn
horn(g, 0.05)
check("pond: a fish on at the horn is fought on", r.phase == "playing" and g.fighting_on(g.T()), r.phase)
horn(g, P.OVERTIME + 0.1)
check("pond: but not for ever", r.phase == "over", r.phase)
check("pond: a fish still on at the cutoff escapes", a.g.line["st"] == "idle" and a.g.history[-1]["result"] == "escaped")

r, g, (a, b) = pond()
bite(g, a, "perch")
g.act(a, {"type": "hook"})
bite(g, b, "pike", 1)
b.bot, b.g.act_at = "normal", g.t_end - 1
g.s["bait"], g.tin_at = True, g.t_end - 1
a.g.line.update(t0=g.t_end - 0.1, segs=[[20, False]], toggles=[])
horn(g, 0.05)
v = g.view(b)["pond"]
check("pond: overtime clears the unhooked bite", v["anglers"][b.id]["line"]["st"] == "idle" and not g.bot_ready())
check("pond: only the last fight runs the clock", v["overtimeEnd"] == g.t_end + P.OVERTIME)
g.schedule()
check("pond: overdue bait and idle bots cannot stall the clock", r.deadline == g.real(v["overtimeEnd"]))
try:
    g.act(b, {"type": "hook"})
except GameError:
    check("pond: no new hook after the horn", b.g.line["st"] == "idle")
else:
    check("pond: no new hook after the horn", False)
g.act(a, {"type": "reel", "on": True})
horn(g, P.OVERTIME + 0.25)
check("pond: a delayed tick still counts a timely landing", r.phase == "over" and r.winner == a.id and len(a.g.catches) == 1)

r, g, (a, b) = pond()
bite(g, a, "perch")
g.act(a, {"type": "hook"})
a.g.line.update(t0=g.t_end - 0.1, segs=[[20, False]], toggles=[0], L=P.REEL_V * (P.OVERTIME + 0.2))
horn(g, P.OVERTIME + 0.25)
check("pond: a delayed tick cannot extend the cutoff", r.phase == "over" and not a.g.catches)

r, g, (a, b) = pond()
bite(g, a, "char")
bite(g, b, "char")
for p in (a, b):
    p.g.line["until"] = g.T() + 5
    g.act(p, {"type": "hook"})
with r.cond:
    g.end_fight(a, "land", g.T())
check("pond: the golden char is landed once", g.char_by == a.id and b.g.line["st"] != "fight", b.g.line["st"])

# --- Paper Planes: a plane in the air at the whistle still lands
r, g, (a, b) = room("planes")
g.on_timeout()
g.act(a, {"type": "throw", "fold": "glider", "pitch": 10, "yaw": 0, "power": 0.8, "clip": False})
g.on_timeout()
check("planes: a flying plane holds the round open", g.stage == "settle" and r.deadline >= a.g.busy_until, g.stage)
g.on_timeout()
check("planes: then the round ends", g.stage == "between", g.stage)

# --- Paper Boat Rapids: two home in one step go by who crossed first, not by seat
r, g, ps = room("rapids")
c = {"segs": [{"t": "calm", "w": 10.0, "lane": 0.0} for _ in range(4)], "picks": [], "bend": [[0, 0.01, 0]], "len": 4 * W.SEG, "seg": W.SEG}
g.course, g.cv, g.pick_back = c, W.Course(c), [[] for _ in g.boats]
for bo, gap in zip(g.boats, (0.02, 0.002)):
    bo.s, bo.x, bo.vs, bo.vx, bo.sx, bo.spin = g.cv.L - gap, -2.0 if gap == 0.02 else 2.0, 3.0, 0.0, 0.0, 0.0
g.seat_order = None
with r.cond:
    g.move(1 / 60, g.go_at + 20)
check("rapids: the boat that crossed first wins the tie", g.finished == [1, 0], g.finished)

# --- Regatta: an even start, and the wind-shadow badge can be earned
r, g, ps = room("regatta")
check("regatta: every boat starts on one heading", len({round(bo.h, 4) for bo in g.boats}) == 1, [bo.h for bo in g.boats])
with r.cond:
    g.frame(g.go_at + 0.01)
won = []
g.award = lambda p, badge: won.append((p.name, badge))
to, one, two = g.wind_to(), g.boats[0], g.boats[1]
order = {"left": {0: 50.0, 1: 40.0}}
g.left_to_sail = lambda i: order["left"][i]
two.x, two.y = one.x + 10 * math.cos(to), one.y + 10 * math.sin(to)      # Bo is downwind of Ann, in her lee
g.behind, g.shaded = {}, {}
g.wind_thieves(100.0)
check("regatta: no badge before the pass", not won, won)
order["left"] = {0: 39.0, 1: 40.0}
g.wind_thieves(100.1)
check("regatta: passing a boat in your lee earns it", won == [("Ann", "shadow")], won)

# --- Ice Stones: a hot stone nobody throws passes its heat on
r, g, ps = room("stones")
g.hot, first = g.thrown, g.thrown
g.on_timeout()
check("stones: an unthrown hot stone heats a later one", g.hot > first and g.hot < len(g.order), (first, g.hot))

# --- Midway: basketball without a clock can be finished, by everyone together
r, g, (a, b) = room("midway")
g.order[0], g.round_no = "hoops", 0
g.new_round()
g.s["clock"] = 0
g.on_timeout()
check("midway: basketball is open", g.stage == "play", g.stage)
g.act(a, {"type": "next"})
check("midway: one vote doesn't close the booth", g.stage == "play", g.stage)
g.act(b, {"type": "next"})
check("midway: both do", g.stage == "between", g.stage)

r, g, (a, b, c) = room("midway", 3, booth_type="hoops", clock=0)
g.on_timeout()
g.act(a, {"type": "next"})
g.act(b, {"type": "next"})
g.act(b, {"type": "next"})
check("midway: Finish toggles a vote", g.ready == {a.id})
g.act(b, {"type": "throw", "power": 0.5, "aim": 0})
g.act(b, {"type": "next"})
r.leave(c)
check("midway: when the holdout leaves, the last shot plays out", g.stage == "settle" and r.deadline > b.g.last_at)
g.on_timeout()
g.act(a, {"type": "next"})
g.on_timeout()
g.on_timeout()
check("midway: Ready at the standings never counts as Finish", g.stage == "play" and not g.view(a)["midway"]["ready"])
g.act(b, {"type": "next"})
check("midway: the next booth still needs both votes", g.stage == "play")

r, g, (a, b, c) = room("midway", 3, booth_type="hoops", clock=0)
g.on_timeout()
g.act(a, {"type": "next"})
r.leave(a)
v = g.view(b)["midway"]
check("midway: a departed vote leaves the tally", v["ready"] == [])
check("midway: every scoreboard seat has a booth", v["seats"] == [b.id, c.id] and set(v["seats"]) == set(v["booths"]))
g.end_round()
g.act(b, {"type": "next"})
g.act(c, {"type": "next"})
check("midway: only the remaining players vote", g.stage == "count")

r, g, (a, b) = room("midway")
g.order[0], g.round_no = "hoops", 0
g.new_round()
g.s["clock"] = 45
g.on_timeout()
try:
    g.act(a, {"type": "next"})
    said = None
except GameError as e:
    said = str(e)
check("midway: a booth with a clock can't be voted shut", said and g.stage == "play", said)

# --- Putt Party: the safety stop is counted the same way however it was reached (it crashed the next putt before)
r, g, ps = room("putt", strokes=0, timeout_mode="penalty")

g.strokes[0] = 19
g.on_timeout()
g.mark_auto_pick(1)
check("putt: a stop by the clock, then one by a putt", [sorted(q) for q in g.auto_picked] == [[1], [1]], g.auto_picked)
g.auto_picked = [{1}, set()]            # as an older save holds them
g.mark_auto_pick(1)
check("putt: older saves are read too", [sorted(q) for q in g.auto_picked] == [[1], [1]], g.auto_picked)

# --- Meteor Shot: every bonus ring can be hit
random.seed(5)
far, t0, n = [], time.time(), 0
while n < 40 and time.time() - t0 < 25:
    r, g, ps = room("meteorshot", 1, sky="plus")
    if not g.bonus_ring:
        far.append("no ring")
        n += 1
        continue
    (bx, by), best = g.bonus_ring, 9.0
    for a10 in range(200, 690, 10):
        for p10 in range(80, 201, 2):
            ang, pw = a10 / 10, p10 / 10
            t = g.target[1] / (pw * math.cos(math.radians(ang)))
            aim = math.degrees(math.atan((bx - g.wind * t * t * 0.8) / g.target[1]))
            if M.AIM[0] <= aim <= M.AIM[1]:
                x, y = M.fly(ang, pw, aim, g.target, g.wind, g.gravity)
                best = min(best, math.hypot(x - bx, y - by))
    n += 1
    if best > 0.6:
        far.append((round(best, 2), g.bonus_ring))
check(f"meteorshot: {n} bonus rings, all within reach", not far, far[:4])

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
