"""The looks back and looks ahead of the action games: they must show what the server did or will do, and nothing hidden.

  Cannon Hills  the full aim preview against the server's own flight, for every shell
  Meteor Shot   the preview's verdict (through the ring, a miss and by how much, an asteroid) against the server's
  Hover Rally   the lap trace's gains and losses add up to the difference between the two lap times
  Sumo          the last bump: practice only, recorded positions only, the hit marked at the moment it happened
  Air Hockey    who touched the puck last before a goal
  Ice Stones    the end replay's stones, distances and score are the end's own
  Wind Archery  the shot history has the scored numbers, and hides a covered shoot-off arrow

    python3 tests/action_looks.py
"""
import json
import math
import os
import pickle
import random
import subprocess
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
sys.path.insert(0, os.path.join(ROOT, "tests"))
import server  # noqa: E402
import testkit  # noqa: E402
testkit.seasoned_players()
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, got=""):
    print("ok  " if ok else "FAIL", name, "" if ok else f"-> {got}")
    if not ok:
        fails.append(name)


def table(game, n=2, **settings):
    room = server.Room("TEST")
    for nm in ("Ann", "Bo", "Cy", "Di")[:n]:
        room.add_player(nm)
    room.switch_game(game)
    room.settings.update(settings)
    room.start()
    g = room.game
    return room, g, [room.players[x] for x in g.seats] if hasattr(g, "seats") else list(room.players.values())


def refused(f):
    try:
        f()
    except GameError as e:
        return str(e)
    return None


def node(game, body, data):
    """Run `body` (JS, with G = UI.<game> and D = data; prints JSON) against the game's real browser module."""
    js = """const fs = require('fs'), vm = require('vm');
const ctx = { UI: {}, window: {}, document: {}, performance, console, Date, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx); vm.runInContext(fs.readFileSync(process.argv[1], 'utf8'), ctx);
const G = ctx.UI[process.argv[2]], D = JSON.parse(fs.readFileSync(0, 'utf8'));
""" + body
    r = subprocess.run(["node", "-e", js, os.path.join(ROOT, f"static/games/{game}.js"), game], input=json.dumps(data), capture_output=True, text=True)
    if r.returncode:
        print(r.stderr[-1500:])
        return []
    return json.loads(r.stdout)


# ---------- Cannon Hills
from games import cannon as C  # noqa: E402
rng = random.Random(5)
shells = [k for k in C.SHELLS if k != "airbomb"]
cases = []
for k in range(420):
    room, g, _ = table("cannon", 3) if k % 30 == 0 else (room, g, _)
    shell, wind = shells[k % len(shells)], rng.uniform(-10, 10)
    x, y, vx, vy = C.launch(g.tanks[0], rng.uniform(10, 170), rng.uniform(0.25, 1))
    segs = C.fly(g.terrain, g.tanks, 0, x, y, vx, vy, wind * C.WIND_K, split=shell == "split", by=0, shell=shell, water=g.water)
    cases.append({"f": {"terrain": list(g.terrain), "tanks": [list(t) for t in g.tanks], "W": C.W, "water": g.water}, "x": x, "y": y, "vx": vx, "vy": vy,
                  "ax": wind * C.WIND_K, "shell": shell, "want": [[s["end"]["kind"], s["end"]["x"], s["end"]["y"]] if s.get("end") else None for s in segs]})
got = node("cannon", """console.log(JSON.stringify(D.map((c) => G.flyShell(c.f, 0, c.x, c.y, c.vx, c.vy, c.ax, c.shell).map((s) => s.end && [s.end.kind, s.end.x, s.end.y]))));""", cases)
off = {}
for c, r in zip(cases, got):
    same = len(r) == len(c["want"]) and all((a is None) == (b is None) and (a is None or (a[0] == b[0] and math.dist(a[1:], b[1:]) < 0.25)) for a, b in zip(r, c["want"]))
    if not same:
        off.setdefault(c["shell"], []).append((c["want"], r))
kinds = {w[0] for c in cases for w in c["want"] if w}
check(f"cannon: the preview lands every shell where the server does ({len(cases)} shots, ends: {', '.join(sorted(kinds))})", len(got) == len(cases) and not off, {k: (len(v), v[0]) for k, v in off.items()})

# ---------- Meteor Shot
from games import meteorshot as M  # noqa: E402
cases = []
for k in range(400):
    d = rng.uniform(14, 26)
    target = [rng.uniform(-3, 3), d]
    wind, grav = rng.uniform(-1.4, 1.4), rng.choice([3.4, 4.9, 6.4])
    aim = {"angle": rng.randint(18, 72), "power": rng.randint(16, 40) / 2, "aim": rng.randint(-32, 32) / 2, "shield": k % 3 == 0}
    if k % 2:      # half of them close to the ring: search a shot that gets near
        aim.update(min(({"angle": a, "power": p / 2, "aim": b / 2} for a in range(20, 72, 4) for p in range(16, 41, 2) for b in range(-16, 17, 4)),
                       key=lambda s: math.dist(M.fly(s["angle"], s["power"], s["aim"], target, wind, grav), (target[0], M.RING_Y))))
    shot = (aim["angle"], aim["power"], aim["aim"])
    T = d / (aim["power"] * math.cos(math.radians(aim["angle"])))
    rocks = [list(M.at(*shot, wind, grav, T * rng.uniform(0.3, 0.9)))] if k % 4 == 0 else []
    rocks += [[rng.uniform(-5, 5), rng.uniform(0, 8), rng.uniform(5, d - 1)] for _ in range(3)]
    broke = M.along(shot, target, wind, grav, [], rocks, shield=aim["shield"])[1]
    x, y = M.fly(*shot, target, wind, grav)
    cases.append({"state": {"target": target, "wind": wind, "gravity": grav, "motion": {}, "elapsed": 0, "rocks": rocks, "stars": [], "guide": "full", "shield": True}, "aim": aim,
                  "want": "rock" if broke is not None else "hit" if M.points_for(x, y, target, M.RING_Y, target[0]) else "miss", "miss": math.dist((x, y), (target[0], M.RING_Y))})
got = node("meteorshot", "console.log(JSON.stringify(D.map((c) => { const p = G.testPreview(c.state, c.aim); return [p.verdict, p.miss, p.says, p.points]; })));", cases)
bad = [(c["want"], round(c["miss"], 2), r) for c, r in zip(cases, got) if r[0] != c["want"] or abs(r[1] - c["miss"]) > 0.02 or (r[3] > 0) != (c["want"] == "hit")]
tally = {w: sum(1 for c in cases if c["want"] == w) for w in ("hit", "miss", "rock")}
check(f"meteor: the preview's verdict is the server's {tally}", len(got) == len(cases) and not bad and min(tally.values()) > 20, bad[:3])

# ---------- Hover Rally
laps = []
for total in (30000, 32500):
    t, s, pts = 0, 1000.0, []
    while s < 1500:
        pts.append([round(t), round(s, 2), 0])
        step = rng.uniform(3, 9)
        s += step
        t += step / 500 * total * rng.uniform(0.8, 1.2)
    laps.append({"ms": round(t), "pts": pts})
got = node("rally", "G.trace.load({ rally: { length: 500 } }, D); console.log(JSON.stringify([G.trace.compareLaps(D[1], D[0]), G.trace.compareLaps(D[0], D[0])]));", laps)
check("rally: the gains and losses along the lap add up to the difference in lap time", got and abs(sum(got[0]) - (laps[1]["ms"] - laps[0]["ms"]) / 1000) < 1e-6, got and sum(got[0]))
check("rally: a lap against itself gains and loses nothing", got and not any(got[1]), got and got[1])

# ---------- Sumo
from games import sumo as S  # noqa: E402


def bout(mode):
    room, g, ps = table("sumo", 2, mode=mode)
    now = time.time() + 60       # past the countdown: the first frame starts the round
    for q in range(200):
        now += 1 / 30
        for k, s in enumerate(g.saucers[:2]):
            if q == 60:
                s.x, s.y, s.vx, s.vy = (-1.3, 0, 8, 0) if k == 0 else (0.6, 0, -1, 0)   # nearly touching: a sticky patch can slow a longer run-up
        with room.cond:
            g.frame(now)
    return room, g, ps


room, g, ps = bout("practice")
bump = None if refused(lambda: g.peek(ps[0], {"what": "bump"})) else g.peek(ps[0], {"what": "bump"})
check("sumo: practice keeps the last bump", bump is not None)
if bump:
    ts = [f[0] for f in bump["frames"]]
    check("sumo: it runs from before the hit to after it", ts[0] < -0.3 and ts[-1] > 0.3 and ts == sorted(ts), (ts[0], ts[-1]))
    x = [f[1][bump["by"]][0] for f in bump["frames"]]
    check("sumo: the arrow points from the one who hit to the one who was hit", abs(math.hypot(*bump["dir"]) - 1) < 0.01 and set(bump["hit"]) == {0, 1}, bump["dir"])
    was = [(s.x, s.y, s.vx, s.vy) for s in g.saucers]
    g.peek(ps[0], {"what": "bump"})
    check("sumo: looking at it moves nothing", was == [(s.x, s.y, s.vx, s.vy) for s in g.saucers])
    json.dumps(bump)
    pickle.loads(pickle.dumps(g.bump_last))
other = next(k for k, _ in S.Sumo.settings_schema["mode"][1] if k != "practice")
room, g, ps = bout(other)
check("sumo: a real round records nothing and says so", "practice" in (refused(lambda: g.peek(ps[0], {"what": "bump"})) or "") and not getattr(g, "tape", None))

# ---------- Air Hockey
from games import hockey as H  # noqa: E402
room, g, ps = table("hockey", 2)
check("hockey: a goal nobody touched has no name on it", getattr(g.pucks[0], "touch", None) is None)
now, seen = time.time() + 10, None
for p in ps:
    p.bot = "hard"
for q in range(30000):
    now += 1 / 60
    room.bot_at = 0
    before = getattr(g.pucks[0], "touch", None) if g.pucks else None
    with room.cond:
        g.frame(now)
    if getattr(g, "last_goal", None):
        seen = (before, g.last_goal)
        break
    if room.phase != "playing":
        break
check("hockey: a goal carries the last mallet to touch the puck", seen and seen[1]["touch"] and seen[1]["touch"][0] in (0, 1) and 0 <= seen[1]["touch"][1] <= 1.01, seen)

# ---------- Ice Stones
from games import stones as I  # noqa: E402
room, g, ps = table("stones", 2)
now = time.time()
shown_early, ends = False, 0
for q in range(400):
    if room.phase != "playing" or ends >= 2:
        break
    if g.live:
        while g.live:
            now += 1 / 60
            with room.cond:
                g.frame(now)
        g.ready_at = 0
    if g.between:
        d = g.view(ps[0])["stones"]["endReplay"]
        n = len(g.order) if g.order else 0
        ends += 1
        check(f"stones: end {ends}'s replay has every throw, in order", len(d["throws"]) == n and [t["by"] for t in d["throws"]] == list(g.order), (len(d["throws"]), n))
        check(f"stones: end {ends}'s stones are the sheet's own", [(s["o"], s["x"], s["y"]) for s in d["stones"]] == [(s["o"], round(s["x"], 3), round(s["y"], 3)) for s in g.stones])
        check(f"stones: end {ends}'s distances are measured to the button", all(s["d"] is None or abs(s["d"] - math.hypot(s["x"], s["y"] - I.TEE)) < 0.011 for s in d["stones"]), d["stones"])
        scored = [s for s in d["stones"] if s["counts"]]
        rivals = [s["d"] for s in d["stones"] if scored and s["o"] != scored[0]["o"] and s["d"] is not None]
        check(f"stones: end {ends}'s ringed stones are the scoring side's, nearer than any rival", len({s["o"] for s in scored}) <= 1 and all(s["d"] <= min(rivals, default=9) for s in scored), scored)
        size = len(json.dumps(d))
        check(f"stones: the replay is small ({size} bytes)", size < 30000)
        g.on_timeout()
        continue
    shown_early |= g.view(ps[0])["stones"].get("endReplay") is not None
    p = room.players[room.turn]
    p.bot = "hard"
    g.ready_at = 0
    with room.cond:
        g.bot_tick()
check("stones: two ends were played through", ends == 2, ends)
check("stones: no replay while an end is on", not shown_early)

# ---------- Wind Archery
from games import archery as A  # noqa: E402
room, g, ps = table("archery", 2, course="archery")
g.shoot(0, 0.1, -0.05)
h = g.view(ps[1])["archery"]["history"]
a = g.arrows[-1]
check("archery: the history has the arrow as it was scored", len(h) == 1 and (h[0]["x"], h[0]["y"], h[0]["ax"], h[0]["ay"]) == (a["x"], a["y"], a["ax"], a["ay"]) and h[0]["dist"] == g.dist, (h, a))
check("archery: and what it was worth", h[0]["pts"] == (g.end_pts[0] if isinstance(g.end_pts, list) else h[0]["pts"]) and h[0]["kmh"] == A.kmh(g.wind), (h, g.end_pts))
g.kind = "shootoff"
g.covered = lambda: True
g.shoot(0, 0.0, 0.0)
mine, theirs = g.view(ps[0])["archery"]["history"], g.view(ps[1])["archery"]["history"]
check("archery: a covered shoot-off arrow is only in its archer's history", len(mine) == 2 and len(theirs) == 1, (len(mine), len(theirs)))
g.covered = lambda: False
check("archery: and in everyone's once it is uncovered", len(g.view(ps[1])["archery"]["history"]) == 2)

print(f"\n{len(fails)} failed: {fails}" if fails else "\nall passed")
sys.exit(1 if fails else 0)
