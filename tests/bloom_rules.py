"""Planet Bloom rules: the globe, closing loops, cuts, bounces, items, wonders, meteors, teams, beetles, leaving and pausing.

    python3 tests/bloom_rules.py            (SEED=7 python3 tests/bloom_rules.py for other planets)
"""
import json
import math
import os
import pickle
import random
import shutil
import subprocess
import sys
import time
from unittest.mock import patch

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import bloom  # noqa: E402
from games.base import GameError  # noqa: E402
from games.bloom import angle, cross, dot, globe, go_from, heading, mix, unit  # noqa: E402

SEED = int(os.environ.get("SEED", 3))
Random = random.Random
fails = []


def check(name, ok, detail=""):
    print("ok  " if ok else "FAIL", name, detail)
    if not ok:
        fails.append(name)


def refuses(fn):
    try:
        fn()
        return False
    except GameError:
        return True


def table(n=2, bots=(), seed=0, **settings):
    """A room of n players just after the countdown. Nothing moves unless a test calls frame() or step()."""
    random.seed(SEED + seed)
    room = server.Room("TEST")
    ps = [room.add_player(f"P{k}") for k in range(n)]
    ps[0].unlocked_games = ["bloom"]
    room.switch_game("bloom")
    room.settings.update({"extras": "none", **settings})
    for level in bots:
        room.add_bot(level)
    with patch.object(random, "Random", lambda *_: Random(SEED + seed)):      # the same planet every time
        room.start()
    g = room.game
    g.stage, g.last = "play", g.go_at
    return room, ps, g


def ring(g, c, k):
    """The tiles k steps from tile c, in order round it."""
    G = globe(g.f)
    inner = set(G.ball(c, k - 1))
    p = G.pts[c]
    e = heading(p, G.pts[G.nb[c][0]])
    f = cross(p, e)
    return sorted((t for t in G.ball(c, k) if t not in inner), key=lambda t: math.atan2(dot(G.pts[t], f), dot(G.pts[t], e)))


def far_tile(g, *others, least=6):
    """A bare tile well away from every robot, wonder and the tiles given."""
    G = globe(g.f)
    away = [G.pts[t] for t in others] + [r.p for r in g.run] + [G.pts[t] for t, m in enumerate(g.land) if m]
    t = max(range(G.n), key=lambda x: min(angle(G.pts[x], q) for q in away))
    assert min(G.apart(G.pts[t], q) for q in away) > least, "no room for the test"
    return t


def straight(g, c, n):
    """n tiles in a line from tile c."""
    G, line = globe(g.f), [c]
    while len(line) < n:
        line.append(max(G.nb[line[-1]], key=lambda t: angle(G.pts[t], G.pts[c])))
    return line


def put(g, i, t):
    g.settle(i, t, 0.0)


def lay(g, i, tiles, now):
    """Drive robot i over these tiles."""
    for t in tiles:
        g.run[i].p = globe(g.f).pts[t]
        g.enter(i, t, now)


def tidy(g):
    """Every count matches the ground, and every ribbon tile is on somebody's list."""
    n = len(g.seats)
    return (g.count == [sum(1 for m in g.land if m == i + 1) for i in range(n)]
            and all((g.rib[t] == 0) == (not any(t in r.ribbon for r in g.run)) for t in range(len(g.rib)))
            and all(not (g.land[t] and g.sid[g.land[t]] == g.side[i]) for i, r in enumerate(g.run) for t in r.ribbon))


# ---------------------------------------------------------------- the globe
for f in bloom.SIZES.values():
    G = globe(f)
    check(f"globe {f}: {10 * f * f + 2} tiles, 12 of them pentagons", G.n == 10 * f * f + 2 and sum(len(s) == 5 for s in G.nb) == 12 and all(len(s) in (5, 6) for s in G.nb))
    check(f"globe {f}: neighbours are mutual and it's all one piece", all(t in G.nb[m] for t in range(G.n) for m in G.nb[t]) and len(G.ball(0, 99)) == G.n)
    gaps = [angle(G.pts[t], G.pts[m]) for t in range(G.n) for m in G.nb[t]]
    check(f"globe {f}: the tiles are nearly even", min(gaps) / max(gaps) > 0.8, round(min(gaps) / max(gaps), 2))
G = globe(12)
rng = random.Random(1)
spots = [unit((rng.gauss(0, 1), rng.gauss(0, 1), rng.gauss(0, 1))) for _ in range(300)]
check("walking to a point ends on the nearest tile", all(G.tile_at(p) == max(range(G.n), key=lambda t: dot(G.pts[t], p)) for p in spots))
if shutil.which("node"):
    js = """const UI = {}; new Function('UI', 'window', 'motionOK', require('fs').readFileSync(process.argv[1], 'utf8'))(UI, {}, () => true);
      const g = UI.bloom.globe(12); console.log(JSON.stringify([g.pts, g.ring.map((r) => [...r].sort((a, b) => a - b)), g.w]));"""
    out = subprocess.run(["node", "-e", js, os.path.join(ROOT, "static", "games", "bloom.js")], capture_output=True, text=True)
    pts, nb, w = json.loads(out.stdout) if out.returncode == 0 else ([], [], 0)
    check("the browser numbers the tiles the same way", len(pts) == G.n and all(angle(unit(p), q) < 1e-6 for p, q in zip(pts, G.pts)) and [tuple(x) for x in nb] == G.nb and abs(w - G.w) < 1e-9, out.stderr[-200:])

# ---------------------------------------------------------------- setting up
for n in range(1, 7):
    room, ps, g = table(n, mode="wild" if n == 1 else "ffa")
    G = globe(g.f)
    apart = min([G.apart(a.p, b.p) for a in g.run for b in g.run if a is not b] or [99])
    check(f"{n} players start on 19 tiles each, well apart", g.count == [19] * n and tidy(g) and apart > 9, f"{G.n} tiles, {apart:.1f} apart")
check("a free for all needs a rival", refuses(lambda: table(1)))
check("teams must be even", refuses(lambda: table(3, mode="teams")))
room, ps, g = table(6, mode="teams")
check("six in two teams each start opposite a rival", all(angle(g.run[i].p, g.run[i + 1].p) > 2.9 for i in (0, 2, 4)))

# ---------------------------------------------------------------- closing a loop
room, ps, g = table(2)
G, now = globe(g.f), g.go_at + 1
home = g.run[0].tile
c = next(t for t in ring(g, home, 4) if not g.land[t])
loop = ring(g, c, 3)
k = next(i for i, t in enumerate(loop) if g.land[t] == 1)          # start on our own land, and go all the way round
loop = loop[k:] + loop[:k + 1]
lay(g, 0, loop[:12], now)
check("off your land you leave a ribbon", len(g.run[0].ribbon) >= 6 and all(g.rib[t] == 1 for t in g.run[0].ribbon) and g.count[0] == 19 and tidy(g))
lay(g, 0, loop[12:], now)
check("back on your land the loop blooms, inside and all", not g.run[0].ribbon and all(g.land[t] == 1 for t in G.ball(c, 3)) and tidy(g), f"{g.count[0]} tiles")
check("and nothing outside it", g.count[0] == len(set(G.ball(c, 3)) | set(G.ball(home, 2))))

room, ps, g = table(2)
G, r, at = globe(g.f), g.run[0], g.run[0].tile
axis = r.h                                                          # right round the world, back to where it began
for a in range(1, 700):
    p = go_from(G.pts[at], r.h, math.tau * a / 699)
    for t in G.path(p, r.tile):
        g.run[1].p = mix(p, -1.0, p, 0.0)
        g.enter(0, t, now)
half = g.count[0] / G.n
check("right round the world is worth about half of it, never more", 0.44 < half < 0.56, f"{half:.0%}")
check("and the badge for it", ps[0].id in str(room.__dict__.get("awards", "")) or any("Round the world" in e["text"] for e in room.log), [e["text"] for e in room.log][-3:])

# ---------------------------------------------------------------- knots
room, ps, g = table(2)
G = globe(g.f)
c = far_tile(g)
knot = ring(g, c, 2)
put(g, 0, knot[0])
lay(g, 0, knot + knot[:1], now)
check("crossing your own ribbon round some ground closes a knot", not g.run[0].ribbon and all(g.land[t] == 1 for t in G.ball(c, 2)) and tidy(g))
room, ps, g = table(2)
c = far_tile(g)
line = straight(g, c, 9)                                             # out, then back the same way
put(g, 0, c)
lay(g, 0, line + line[-2::-1][:6], now)
check("doubling back along your ribbon does nothing", g.run[0].ribbon == line and g.count[0] == 19 and tidy(g))

# ---------------------------------------------------------------- cuts
room, ps, g = table(2)
G = globe(g.f)
c = far_tile(g)
line = straight(g, c, 9)
put(g, 0, c)
lay(g, 0, line, now)
put(g, 1, G.nb[line[4]][0])
lay(g, 1, [line[4]], now)
check("a rival who crosses your ribbon cuts it", not g.run[0].ribbon and g.run[0].out > now and g.run[1].cuts == 1 and tidy(g))
check("and its seeds bloom for them", all(g.land[t] == 2 for t in line) and g.count[1] == 19 + 9)
g.last = now
g.step(1 / 30, now + bloom.OUT_T + 0.01)
check("then you're back on your own land", not g.run[0].out and g.land[g.run[0].tile] == 1)

room, ps, g = table(2, cuts="gentle")
G = globe(g.f)
c = far_tile(g)
line = straight(g, c, 9)
put(g, 0, c)
lay(g, 0, line, now)
lay(g, 1, [line[4]], now)
check("🧸 gentle: only the ribbon goes", not g.run[0].out and not any(t in g.run[0].ribbon for t in line[:-1]) and tidy(g))

room, ps, g = table(2)
G = globe(g.f)
c = far_tile(g)
put(g, 0, c)
lay(g, 0, [c, G.nb[c][0]], now)
g.grow(1, G.ball(c, 3), now, 0)
check("a ribbon inside a rival's bloom is overgrown", g.run[0].out > now and g.run[1].cuts == 1 and tidy(g))

room, ps, g = table(2)
G = globe(g.f)
c = far_tile(g)
line = straight(g, c, 9)
put(g, 0, c)
lay(g, 0, line, now)
g.run[0].item = "thorn"
g.use(0, now)
put(g, 1, G.nb[line[4]][0])
check("🛡 thorns turn a rival back", g.enter(1, line[4], now) is False and len(g.run[0].ribbon) == 9 and not g.run[0].out)
check("until they wear off", g.enter(1, line[4], now + bloom.THORN_T + 0.1) is True and g.run[0].out > 0)

room, ps, g = table(2)
G = globe(g.f)
a = far_tile(g)
b = G.nb[a][0]
put(g, 0, a)
put(g, 1, b)
g.run[0].p, g.run[1].p = G.pts[a], go_from(G.pts[a], heading(G.pts[a], G.pts[b]), 0.5 * G.w)
g.run[0].dash_to = now + 0.3
g.bonks(now)
check("robots that collide bounce apart", dot(g.run[0].h, heading(g.run[0].p, g.run[1].p)) < -0.99 and dot(g.run[1].h, heading(g.run[1].p, g.run[0].p)) < -0.99 and not g.run[0].out and not g.run[1].out)
check("harder off the one that's dashing", g.run[1].knock > g.run[0].knock)

# ---------------------------------------------------------------- driving
room, ps, g = table(2)
G, r = globe(g.f), g.run[0]
start, h0 = r.p, r.h
t = now
for _ in range(60):
    t += 1 / 30
    g.last = t
    g.move(0, 1 / 30, t)
check("a held heading drives a straight line at full speed", abs(G.apart(start, r.p) - 2 * bloom.SPEED) < 0.05 and abs(dot(r.p, cross(start, h0))) < 1e-6, round(G.apart(start, r.p), 2))
check("place, heading and wish stay unit and square", all(abs(dot(v, v) - 1) < 1e-9 for v in (r.p, r.h, r.d)) and abs(dot(r.p, r.h)) < 1e-9 and abs(dot(r.p, r.d)) < 1e-9)
g.on_input(ps[0], {"d": list(mix(r.h, -1.0, r.p, 0.3))})
check("a heading is laid flat on the ground", abs(dot(r.d, r.p)) < 1e-9 and dot(r.d, r.h) < -0.999)
for _ in range(20):
    g.turn(0, 1 / 30)
check("and turned to within half a second or so", dot(r.d, r.h) > 0.999)
bad = [[1, 2], [1, 2, "3"], [math.nan, 0, 0], [math.inf, 0, 1], "abc", [True, 0, 0], [1e9, 0, 0], {"x": 1}]
check("nonsense headings are refused", all(refuses(lambda d=d: g.on_input(ps[0], {"d": d})) for d in bad))
was = r.d
g.on_input(ps[0], {"d": [0, 0, 0]})
g.on_input(ps[0], {"d": list(r.p)})
check("a heading of nothing, or straight up, changes nothing", r.d == was)
g.go_at, g.end_at = time.time() - 5, time.time() + 60
g.on_input(ps[0], {"dash": True})
first = r.dash_to
g.on_input(ps[0], {"dash": 1})
check("a dash has to recharge", first > 0 and r.dash_to == first and r.dash_at > time.time() + 4)
check("a dash is faster", g.pace(0, time.time()) > 2 * bloom.SPEED)

# ---------------------------------------------------------------- pods and items
room, ps, g = table(2, extras="pods")
G = globe(g.f)
c = far_tile(g)
g.pods = [[1, c, "bomb", now + 9]]
put(g, 0, G.ball(c, 3)[-1])
lay(g, 0, [G.nb[c][0]], now)
check("driving past a pod picks it up", g.run[0].item == "bomb" and not g.pods)
before = g.count[0]
g.use(0, now)
check("🌼 a seed bomb blooms two rings and banks the ribbon", g.count[0] - before == len(G.ball(g.run[0].tile, 2)) and not g.run[0].ribbon and not g.run[0].item and tidy(g))
g.run[0].item = "rain"
before, edge = g.count[0], {m for x in range(G.n) if g.land[x] == 1 and G.apart(G.pts[x], g.run[0].p) <= bloom.RAIN_R for m in G.nb[x] if not g.land[m]}
g.use(0, now)
check("🌧 rain grows your land by one ring", g.count[0] - before == len(edge) and tidy(g))
g.run[0].item = "wind"
v = g.pace(0, now)
g.use(0, now)
check("🍃 a tailwind is faster", g.pace(0, now) > v * 1.3)
room, ps, g = table(2, extras="pods")
G = globe(g.f)
c = far_tile(g)
g.pods = [[1, c, "wind", now + 9]]
put(g, 0, ring(g, c, 3)[0])
lay(g, 0, ring(g, c, 3) + ring(g, c, 3)[:1], now)
check("looping a pod collects it too", g.run[0].item == "wind")

# ---------------------------------------------------------------- wonders, volcano, meteors
room, ps, g = table(2, extras="all")
G = globe(g.f)
c = far_tile(g, least=3)
line = straight(g, c, 9)
check("a small planet has two wonders, away from the starts", len(g.wonders) == 2 and all(min(G.apart(G.pts[w[1]], r.p) for r in g.run) > 5 for w in g.wonders))
g.wonders = [["mill", c, -1, 0.0], ["hive", line[-1], -1, 0.0]]
g.last = now
v = g.pace(0, now)
g.grow(0, G.ball(c, 1), now, 0)
check("own the ground and the windmill is yours", g.wonders[0][2] == 0 and g.pace(0, now) > v * 1.05 and g.perk("mill", 0) and not g.perk("mill", 1))
g.grow(0, G.ball(line[-1], 1), now, 0)
check("🏛 both wonders: a badge", g.keeper == [True, False])
before = g.count[0]
g.next_pod = now + 99
g.showers = []
for s in range(1, 6):
    g.last = now + s * bloom.HIVE_T
    g.extras(now + s * bloom.HIVE_T + 0.01)
check("🐝 a beehive grows your land", g.count[0] == before + 5 and tidy(g))
g.grow(1, G.ball(c, 1), now, 0)
check("a rival can take a wonder over", g.wonders[0][2] == 1)
g.wonders = [["volcano", c, 1, now]]
before = g.count[0]
g.grow(0, G.ball(g.run[0].tile, 6), now, 0)
g.last = now
g.extras(now + 0.01)
check("🌋 a volcano aims at the leading rival", len(g.falling) == 1 and g.falling[0][4] == 1 and g.land[g.falling[0][1]] == 1, (g.falling, g.wonders, g.count))
before = g.count[0]
g.extras(g.falling[0][2] + 0.01)
check("and burns seven tiles", before - g.count[0] == 7 and not g.falling and tidy(g))
g.wonders = []
put(g, 0, line[0])
g.land_on([9, line[0], now, 1, -1], now)
check("☄️ a meteor knocks you out", True if g.run[0].out else False)
check("and leaves a pod in its crater", any(p[1] == line[0] for p in g.pods))
g.showers = [now]
g.extras(now + 0.01)
check("showers fall on the leader's land", len(g.falling) == 3 and all(g.land[f[1]] == 1 for f in g.falling))

# ---------------------------------------------------------------- bots and long ribbons
room, ps, g = table(1, ("easy",), size="large")
G = globe(g.f)
lv, me, line = bloom.BOT["easy"], g.run[1], straight(g, g.run[0].tile, 34)[3:]


def tempts(n):
    """Would an easy bot nine tiles from the middle of the ribbon go for it, when it is n tiles long?"""
    r = g.run[0]
    for x in r.ribbon:
        g.rib[x] = 0
    r.ribbon = line[:n]
    for x in r.ribbon:
        g.rib[x] = 1
    r.tile, r.p, mid = r.ribbon[-1], G.pts[r.ribbon[-1]], G.pts[line[n // 2]]
    me.p = go_from(mid, unit(cross(mid, heading(mid, r.p))), 9 * G.w)
    me.tile = G.tile_at(me.p)
    return g.prey(1, lv, 0) is not None


check("an easy bot leaves a short ribbon alone from nine tiles off", not tempts(12))
check("but can't resist a long one", tempts(30))
check("🌋 no volcano when there are no rivals", all("volcano" not in [w[0] for w in table(3, mode="wild", extras="all", seed=k)[2].wonders] for k in range(12)))

# ---------------------------------------------------------------- nothing left
room, ps, g = table(2)
G = globe(g.f)
g.grow(1, [t for t in range(G.n) if g.land[t] == 1], now, 0)
g.cut(0, now, by=1)
g.last = now
g.back(0, now + 3)
check("with no land left you get a new patch, away from rivals", g.count[0] in (6, 7) and g.land[g.run[0].tile] == 1 and G.apart(g.run[0].p, g.run[1].p) > 5 and tidy(g), g.count[0])

# ---------------------------------------------------------------- teams
room, ps, g = table(4, mode="teams")
G = globe(g.f)
check("seats alternate sides", g.side == [0, 1, 0, 1])
mate = g.run[2].tile
c = next(t for t in ring(g, mate, 4) if not g.land[t])
put(g, 0, c)
lay(g, 0, G.path(G.pts[mate], c), now)
check("a teammate's land closes your loop", not g.run[0].ribbon and g.count[0] > 19 and tidy(g))
line = straight(g, far_tile(g, least=4), 7)
put(g, 2, line[0])
lay(g, 2, line, now)
put(g, 0, G.nb[line[3]][0])
lay(g, 0, [line[3]], now)
check("teammates don't cut each other", len(g.run[2].ribbon) == len(line) and not g.run[2].out)
g.run[0].p = g.run[2].p
g.bonks(now)
check("or bounce", not g.run[0].knock and not g.run[2].knock)
g.end_at = now
g.step(1 / 30, now)
check("time up: the count, then the result", g.stage == "final" and room.phase == "playing")
g.end()
check("the whole team wins", room.phase == "over" and "Red" in room.log[-1]["text"] or "Red" in str([e["text"] for e in room.log[-4:]]), [e["text"] for e in room.log[-3:]])

# ---------------------------------------------------------------- together
room, ps, g = table(1, mode="wild", level="lively")
G = globe(g.f)
check("🐞 one player can play alone, against beetles", len(g.bugs) == 5 and all(not g.land[b[3]] for b in g.bugs))
c = far_tile(g, least=3)
bug = g.bugs[0]
bug[1], bug[3] = G.pts[c], c
end = g.end_at
put(g, 0, ring(g, c, 2)[0])
others = g.bugs[1:]
for b in others:
    b[1], b[3] = g.run[0].p, 0
g.bugs = [bug]
lay(g, 0, ring(g, c, 2) + ring(g, c, 2)[:1], now)
check("a loop round a beetle catches it, for extra time", not g.bugs and g.caught == 1 and g.end_at == end + 4)
line = straight(g, far_tile(g, least=3), 9)
put(g, 0, line[0])
lay(g, 0, line, now)
b = [99, G.pts[G.nb[line[4]][0]], None, G.nb[line[4]][0], 0.0]
b[2] = heading(b[1], G.pts[line[4]])
g.bugs, g.rng = [b], random.Random(4)
t = now
for _ in range(60):
    t += 1 / 30
    g.creep(1 / 30, t)
check("beetles chew through ribbons", g.run[0].out > 0 and not g.run[0].ribbon and tidy(g))
g.grow(0, list(range(int(G.n * 0.77))), now, 0)
g.bugs = []
g.step(1 / 30, now)
check("three quarters in bloom wins", g.stage == "final" and g.won is True)
left = g.view(ps[0])["bloom"]["l"]
check("and the clock stops with the time they had to spare", left == g.moving(now + 5)["l"] == round(g.end_at - now, 2) > 0, left)
g.end()
check("and says so", "whole garden" in room.log[-1]["text"] or any("whole garden" in e["text"] for e in room.log), room.log[-1]["text"])
clocks = [(g.f, g.secs) for g in (table(n, mode="wild", level=lv)[2] for lv in bloom.WILD for n in range(1, 7))]
check("the planet and the clock fit the group", all(a[0] <= b[0] and a[1] >= b[1] for k in (0, 6, 12) for a, b in zip(clocks[k:k + 5], clocks[k + 1:k + 6])) and all(45 <= s <= 160 for _, s in clocks), clocks)
room, ps, g = table(1, mode="wild")
g.end_at = now
g.step(1 / 30, now)
g.end()
check("time up is a loss", room.phase == "over" and room.winner is None and any("Time's up" in e["text"] for e in room.log))

# ---------------------------------------------------------------- Garden Awards, streaks and margins
room, ps, g = table(2)
home = g.run[0].tile
check("no awards for zero scores", g.garden_awards() == {})
for n in range(1, 4):
    bare = next(t for t in ring(g, home, 3) if not g.land[t])
    lay(g, 0, [bare, home], now)
    check(f"loop {n} carries its streak and record flag", g.events[-1][-1] == [n, n == 1])
g.grow(0, [far_tile(g)], now, 2)
check("items do not advance streaks", g.run[0].streak == 3)
lay(g, 0, straight(g, far_tile(g), 3), now)
g.cut(0, now, by=1)
check("cut reports exposed tiles and resets only the current streak",
      next(e for e in g.events if e[2] == "x")[-1] == 3 and g.view(ps[0])["bloom"]["stats"][0][-2:] == [0, 3])
g.run[1].best = g.run[0].best
g.finale(now)
awards = g.view(ps[0])["bloom"]["awards"]
check("ties share the award, unearned awards stay hidden",
      awards == {"best": [1, [0, 1]], "cuts": [1, [1]], "best_streak": [3, [0]]}, awards)
check("a watcher joining the finale gets identical awards", g.view(room.add_player("Watcher"))["bloom"]["awards"] == awards)
room, ps, g = table(1, mode="wild")
g.run[0].bugs = 2
check("beetles earn Bug Catcher", g.garden_awards() == {"bugs": [2, [0]]})
for mode, n in (("ffa", 2), ("teams", 4)):
    room, ps, g = table(n, mode=mode)
    g.grow(n - 1, [far_tile(g)], now, 2)
    g.finale(now)
    g.end()
    check(f"{mode} reports a one-tile victory even with matching rounded shares",
          room.winner == ps[1].id and "by 1 tile with" in room.log[-1]["text"], room.log[-1]["text"])

# ---------------------------------------------------------------- ties, leaving
room, ps, g = table(2)
g.finale(now)
g.end()
check("scores are the percentages the game shows", list(g.final_scores().values()) == [1.9, 1.9], g.final_scores())
check("level at the end is a tie", room.phase == "over" and room.winner is None and any("tie" in e["text"] for e in room.log))
room, ps, g = table(3)
g.on_leave(ps[0])
check("whoever leaves, their flowers wilt", room.phase == "playing" and g.count[0] == 0 and 1 not in g.land and tidy(g))
view = g.view(ps[1])["bloom"]
check("and the others play on", view["k"][0][6] == 4 and view["me"] == 1)
g.on_leave(ps[1])
check("the last one left wins", room.phase == "over" and room.winner == ps[2].id)
room, ps, g = table(4, mode="teams")
g.on_leave(ps[0])
check("a team keeps what its player planted", g.count[0] == 19 and room.phase == "playing")

# ---------------------------------------------------------------- a whole match, seen from a browser
class Mirror:
    """The ground as a browser keeps it: one full view, then only the numbered events."""

    def __init__(self, v):
        self.land, self.rib, self.seq = [ord(c) - 48 for c in v["land"]], [list(r) for r in v["rib"]], v["seq"]
        self.missed = 0

    def take(self, d):
        for e in d["e"]:
            if e[0] <= self.seq:
                continue
            self.missed += e[0] != self.seq + 1
            self.seq = e[0]
            kind, a = e[1], e[2:]
            if kind == "r":
                self.rib[a[0]].append(a[1])
            elif kind == "g":
                if a[2] <= 1:
                    self.rib[a[0]] = []
                for t in undelta(a[4]):
                    self.land[t] = a[0] + 1
            elif kind == "z":
                gone = set(undelta(a[1]))
                self.rib[a[0]] = [t for t in self.rib[a[0]] if t not in gone]
            elif kind == "x":
                self.rib[a[0]] = []
            elif kind == "i":
                for t in undelta(a[3]):
                    self.land[t] = 0
            elif kind == "end":
                self.rib = [[] for _ in self.rib]


def undelta(steps):
    out, x = [], 0
    for d in steps:
        x += d
        out.append(x)
    return out


for name, n, bots, settings in (("free for all", 1, ("hard", "normal", "normal", "easy", "normal"), {"secs": 90}), ("teams", 1, ("hard", "normal", "normal"), {"secs": 90, "mode": "teams"}),
                                ("together", 1, ("normal",), {"secs": 90, "mode": "wild", "level": "fierce"})):
    room, ps, g = table(n, bots, seed=8, extras="all", **settings)
    ps[0].bot = "normal"
    g.stage = "count"
    clock, sent = g.last, []
    room.push_fast = lambda d: sent.append(json.dumps(d, separators=(",", ":")))
    mirror, wrong, untidy, biggest, sizes = Mirror(json.loads(json.dumps(g.view(ps[0])["bloom"]))), 0, 0, 0, []
    with room.cond:
        while room.phase == "playing" and clock < g.go_at + 400:
            clock += 1 / 60
            g.frame(clock)
            for m in sent:
                mirror.take(json.loads(m))
                sizes.append(len(m))
                wrong += mirror.land != list(g.land) or mirror.rib != [r.ribbon for r in g.run]
                untidy += not tidy(g)
            sent.clear()
    check(f"{name}: a match runs to its end", room.phase == "over", room.log[-1]["text"])
    check(f"{name}: the events alone tell a browser everything", not wrong and not mirror.missed, f"{len(sizes)} updates, {wrong} wrong, {mirror.missed} missed")
    check(f"{name}: the ground always adds up", not untidy)
    check(f"{name}: updates stay small", sum(sizes) / len(sizes) < 1400, f"{sum(sizes) / len(sizes):.0f} bytes on average, {max(sizes)} at most")

# ---------------------------------------------------------------- saving and pausing
room, ps, g = table(2, extras="all")
g.pods = [[1, 5, "wind", now + 20]]
g.use(0, now)
copy = pickle.loads(pickle.dumps({k: v for k, v in vars(g).items() if k != "room"}))
check("a game can be saved and restored", copy["land"] == g.land and copy["run"][1].p == g.run[1].p)
room, ps, g = table(1, ("easy",), extras="all")
now = time.time()
g.go_at, g.end_at, g.last = now - 10, now + 60, now
g.run[0].dash_at, g.run[0].out, g.brain[1].next = now + 4, now + 2, now + 1
g.pods, g.falling = [[1, 5, "wind", now + 20]], [[1, 9, now + 3, 1, -1]]
room.paused = now
room.resume()
room.paused = now - 30         # paused for half a minute
room.resume()
check("a pause holds every clock", all(29 < x - y < 31 for x, y in ((g.end_at, now + 60), (g.run[0].dash_at, now + 4), (g.run[0].out, now + 2), (g.brain[1].next, now + 1), (g.pods[0][3], now + 20), (g.falling[0][2], now + 3))),
      [round(g.end_at - now - 60), round(g.pods[0][3] - now - 20)])
check("the view is plain JSON for players and watchers", all(json.dumps(g.view(p)) for p in ps + [room.add_player("Watcher")]))

print("\nall good" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
