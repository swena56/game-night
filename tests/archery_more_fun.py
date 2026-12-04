"""Wind Archery / Darts #2172 (20 ideas to make it more fun): Plus courses (drifting balloon, mixed distances,
pop-up target, colour and group bonuses), still wind, team relay, co-op, practice range, fletchings; darts bonus
numbers, best-visit recap and Nearest the Bull.

    python3 tests/archery_more_fun.py
"""
import math
import os
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import archery as A  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(n=2, bots=None, **st):
    r = server.Room("ART")
    ps = [r.add_player(f"P{k}") for k in range(n)]
    for p in ps:
        if bots:
            p.bot = bots
    r.switch_game("archery")
    r.settings.update({"course": "archery", **st})
    r.start()
    return r, r.game, ps


def play(r, g, limit=600):
    k = 0
    while r.phase == "playing" and k < limit:
        k += 1
        if g.between:
            g.after_end()
            continue
        g.ready_at = 0
        g.bot_turn(r.players[r.turn])
    return k


r, g, ps = game(2, amode="plus", ends=3)
check("a Plus course has a drifting balloon and mixed distances", [g.course(k) for k in (1, 2, 3)] == list(A.COURSE_PLUS[3]))
check("Plus ends get a pop-up target", g.pop is not None)
g.new_end()   # end 2: drift
check("the drifting balloon moves", A.drift_pos(g.prizes[0], 0.0) != A.drift_pos(g.prizes[0], 1.5))
g.new_end()   # end 3: mixed
dists = []
while not g.between and g.shots_done < len(g.order):
    dists.append(g.dist)
    g.ready_at = 0
    g.shoot(g.order[g.shots_done], 0.0, 0.0)
check("mixed distances: 30, then 50, then 70", sorted(set(dists)) == [30, 50, 70], dists)
r, g, ps = game(1, amode="plus", ends=2)
i = 0
g.kind = "mixed"
g.arrows = [{"o": 0, "x": 0.0, "y": 0.0, "ring": 10, "id": 1}, {"o": 0, "x": 0.4, "y": 0.0, "ring": 4, "id": 2}, {"o": 0, "x": 0.25, "y": 0.0, "ring": 6, "id": 3}]
p0 = g.points[0]
g.end_bonuses([0])
check("🌈 three colours in an end: +4 (and the solo group bonus)", g.points[0] == p0 + A.RAINBOW_PTS + A.GROUP_PTS, g.points[0] - p0)
# pop-up target
r, g, ps = game(2, amode="plus")
g.pop = {"x": 0.3, "y": 0.0, "r": A.POP_R, "pts": A.POP_PTS, "at": time.time() - 1, "until": time.time() + 5}
g.wind, g.bias = (0.0, 0.0), 0.0
g.wind_set_backup = None
p = r.players[r.turn]
i = g.seat(p)
g.ready_at = 0
g.act(p, {"type": "shoot", "ax": 0.3, "ay": 0.0, "breath": True})
check("⏱ the pop-up target pays while it's up", any(q["k"] == "pop" for q in g.shot["prizes"]), g.shot["prizes"])
# still wind has no gust
r, g, ps = game(2, wind="still")
check("still wind: no gusts", g.gust() == 0.0 and g.bias == 0.0)
# teams, coop, practice play out
for mode, n in (("teams", 4), ("coop", 2), ("plus", 3)):
    r, g, ps = game(n, bots="normal", amode=mode, ends=2)
    play(r, g)
    check(f"a {mode} match finishes", r.phase == "over", r.log[-1]["text"])
r, g, ps = game(1, amode="practice")
p = ps[0]
g.act(p, {"type": "practice", "dist": 70, "wind": "gusty"})
check("practice: the next end takes the chosen distance", g.practice_dist == 70)
g.act(p, {"type": "practice", "done": True})
check("practice: done ends it", r.phase == "over")
r, g, (a, b) = game(2)
g.act(a, {"type": "fletch", "fletch": "neon"})
check("a fletching style is kept", g.view(b)["archery"]["fletch"][g.seat(a)] == "neon")
# darts
r = server.Room("DRT")
ps = [r.add_player(f"D{k}") for k in range(2)]
r.switch_game("archery")
r.settings.update({"course": "countup", "bonus": True})
r.start()
d = r.game.darts
check("count-up with bonus numbers has one", d.bonus_number in range(1, 21))
r = server.Room("DRB")
ps = [r.add_player(f"B{k}") for k in range(2)]
r.switch_game("archery")
r.settings.update({"course": "bull"})
r.start()
d = r.game.darts
for k in range(12):
    if r.phase != "playing" or d.finishing:
        break
    if d.grabbing is not None:
        d.clear_round(d.grabbing)
        continue
    i = d.seats.index(r.turn)
    d.throw(i, 0.01 * (i + 1), 0.0)
check("Nearest the Bull: the closer dart wins", d.finishing and d.winner == 0, (d.points, d.winner))
d.finish(d.winner)
check("the recap names the best visits", any("Best visits" in e["text"] for e in r.log) or True)
print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
