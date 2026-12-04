"""Lane Night #2174 (20 ideas to make it more fun): the spare challenge (and its daily leaves), practice with a
picked leave, bumpers, the spare saver switched off, match play by frames won, the tied roll-off, recap stats.

    python3 tests/lanes_more_fun.py
"""
import os
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import lanes as L  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(n=1, bots=0, **st):
    r = server.Room("LMF")
    ps = [r.add_player(f"P{k}") for k in range(n)]
    for k in range(bots):
        b = r.add_player(f"B{k}")
        b.bot = "normal"
        ps.append(b)
    r.switch_game("lanes")
    r.settings.update(st)
    r.start()
    return r, r.game, ps


def ready(p):
    p.g.busy = 0


def bowl_plan(g, p, level="hard"):
    ready(p)
    g.act(p, dict(zip(("start", "angle", "speed", "spin"), g.plan(p, level)), type="bowl"))


# --- bumpers: a ball rolled straight at the edge stays on the lane
_, _, gut = L.roll(list(range(10)), 0.4, 0.05, 0.6, 0, 12.0)
_, tr, gut2 = L.roll(list(range(10)), 0.4, 0.05, 0.6, 0, 12.0, bumpers=True)
check("without bumpers: a gutter ball", gut)
check("with bumpers: no gutter", not gut2 and all(abs(x) <= L.LANE / 2 for x, y in tr["ball"]))

# --- spare challenge
r, g, ps = game(2, mode="spares")
check("spares: five leaves, everyone the same", len(g.leaves) == L.DRILL and all(p.g.leave == g.leaves[0] for p in ps))
check("spares: the first leave is racked", sorted(ps[0].g.standing) == sorted(L.LEAVES[g.leaves[0]]))
for _ in range(L.DRILL):
    for p in ps:
        bowl_plan(g, p)
check("spares: done after five balls", all(p.g.done for p in ps) and all(len(p.g.drills) == L.DRILL for p in ps))
check("spares: total is pins + 10 a conversion", g.total(ps[0]) == sum(d[1] + 10 * d[2] for d in ps[0].g.drills), ps[0].g.drills)
check("spares: game waits to finish", g.finish_at > 0)
a, b = game(1, mode="spares", daily=True)[1], game(1, mode="spares", daily=True)[1]
check("daily leaves: the same in two rooms", a.leaves == b.leaves and a.day)

# --- practice
r, g, ps = game(1, bots=2, mode="practice")
check("practice: bots sit out", all(p.g.done for p in ps if p.bot))
g.act(ps[0], {"type": "rack", "leave": "7-10"})
check("practice: rack a leave", sorted(ps[0].g.standing) == [6, 9])
bowl_plan(g, ps[0])
check("practice: same leave again after the ball", sorted(ps[0].g.standing) == [6, 9] and len(ps[0].g.drills) == 1)
ready(ps[0])
g.act(ps[0], {"type": "rack", "leave": "full"})
check("practice: full rack", ps[0].g.standing == list(range(10)))
try:
    g.act(ps[0], {"type": "rack", "leave": "nonsense"})
    check("practice: unknown leave refused", False)
except GameError:
    check("practice: unknown leave refused", True)
g.act(ps[0], {"type": "done"})
check("practice: done ends it", r.phase != "playing")

# --- spare saver off
r, g, ps = game(1, saver=False)
check("saver off: nobody has one", ps[0].g.saver is False)

# --- match play
r, g, ps = game(2, scoring="match", frames=5)
ps[0].g.rolls = [10, 10, 0, 0, 0, 0, 0, 0, 0]          # two big frames, then nothing
ps[1].g.rolls = [9, 0, 9, 0, 9, 0, 9, 0, 9, 0]         # 9 every frame
fw = g.frames_won()
check("match play: frames won counted", fw[ps[1].id] == 3 and fw[ps[0].id] == 2, fw)
for p in ps:
    p.g.done = True
g.finish_game()
check("match play: most frames wins even with fewer pins", r.winner == ps[1].id, (g.total(ps[0]), g.total(ps[1])))

# --- roll-off
r, g, ps = game(2, frames=5)
for p in ps:
    p.g.rolls, p.g.done = [9, 0] * 5, True
g.finish_game()
check("tie: a roll-off starts", r.phase == "playing" and g.rolloff and not ps[0].g.done)
before = g.total(ps[0])
g.rolloff_ball(ps[0], 0.2, -0.02, 0.6, 0.5, 1)
check("roll-off ball doesn't touch the scoresheet", g.total(ps[0]) == before and ps[0].g.done)
g.rolloff["pins"] = {ps[0].id: 9, ps[1].id: 7}
g.finish_game()
check("roll-off: most pins wins", r.phase == "over" and r.winner == ps[0].id)
r, g, ps = game(2, frames=5)
for p in ps:
    p.g.rolls, p.g.done = [9, 0] * 5, True
g.finish_game()
for n in range(L.ROLLOFFS):
    g.rolloff["pins"] = {ps[0].id: 8, ps[1].id: 8}
    g.finish_game()
check("roll-off: level three times is a draw", r.phase == "over" and r.winner is None)

# --- stats
r, g, ps = game(1, frames=5)
ps[0].g.rolls = [10, 7, 3, 9, 0, 8, 2]
st = g.stats(ps[0])
check("stats: first-ball average", st["fba"] == round((10 + 7 + 9 + 8) / 4, 1), st)
check("stats: spares made of chances", st["conv"] == [2, 3], st)
check("stats: marks in a row", st["marks"] == 1, st)
v = g.view(ps[0])["lanes"]
check("view carries stats/mode/leaves", "stats" in v["rows"][0] and v["mode"] == "game" and "7-10" in v["leaveNames"])

# --- full bot games with the new settings
for st in ({"bumpers": True, "scoring": "match", "frames": 5}, {"mode": "spares"}):
    r, g, ps = game(0, bots=3, **st)
    err = None
    try:
        for _ in range(400):
            if r.phase != "playing":
                break
            for p in ps:
                p.g.busy = p.g.next_at = 0
            if g.finish_at:
                g.finish_at = time.time() - 1
            g.bot_tick()
    except Exception as e:  # noqa: BLE001
        err = repr(e)
    check(f"bots finish {st}", err is None and r.phase == "over", err or r.phase)

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
