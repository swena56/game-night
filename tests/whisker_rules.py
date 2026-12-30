"""Whisker Run: maze sizes and themes, mouse holes (mice through, cats not, a paw reaches in), the glide
head start in fast updates, and whole bot games at every table size.

    python3 tests/whisker_rules.py
"""
import os
import random
import sys
import time
from collections import deque

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import whisker as wk  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def table(n, bot="normal", **settings):
    r = server.Room("TEST")
    ps = [r.add_player(x) for x in ("Ann", "Bo", "Cy", "Di", "Ed", "Flo")[:n]]
    for p in ps:
        p.bot = bot
    r.switch_game("whisker")
    r.settings.update(settings)
    r.start()
    sent = []
    r.push_fast = sent.append
    return r, r.game, sent


def reach(g, start, cats):
    nb = g.nbc if cats else g.nb
    seen, q = {start}, deque([start])
    while q:
        for n in nb[q.popleft()]:
            if n is not None and n not in seen:
                seen.add(n)
                q.append(n)
    return seen


# -- mazes
rng = random.Random(7)
bad = []
FITTED = sorted({wk.size_for(m, a) for m in (1, 2, 3, 4) for a in (0.3, 0.5, 0.7, 0.85, 1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 4.0)})
for size in list(wk.SIZES.values()) + [wk.BIG] + FITTED:
    for t in wk.THEMES:
        for _ in range(15):
            w, h = size
            cells, tunnel = wk.make_maze(rng, 0.3, w, h, t["bias"], t["holes"])
            grid = [cells[y * w:(y + 1) * w] for y in range(h)]
            if any(row[x] != row[w - 1 - x] for row in grid for x in range(w)):
                bad.append(("mirror", size, t["id"]))
            holes = sum(1 for v in cells if v == wk.HOLE)
            if holes != 2 * t["holes"]:
                bad.append(("holes", size, t["id"], holes))
            for y in range(1, h - 1):  # braided: no room is a dead end (counting holes as open, for mice)
                for x in range(1, w - 1, 2):
                    if y % 2 and not grid[y][x] and sum(1 for dx, dy in wk.DIRS if grid[y + dy][x + dx] != wk.HEDGE) < 2:
                        bad.append(("dead end", size, t["id"], x, y))
check("mazes: mirrored, the right number of holes, no dead ends", not bad, bad[:3])

for n, want in ((2, (21, 19)), (3, (25, 19)), (4, (25, 19)), (5, (25, 23)), (6, (29, 23))):
    r, g, _ = table(n)
    check(f"{n} players → a {want[0]}×{want[1]} maze", (g.w, g.h) == want, (g.w, g.h))
    open_cells = [c for c in range(g.w * g.h) if g.walls[c] == wk.OPEN]
    check(f"{n} players: cats can reach every open cell without the holes",
          set(open_cells) <= reach(g, g.ents[0]["spawn"], True))
    spawns = [e["spawn"] for e in g.ents]
    check(f"{n} players: every spawn is open and distinct", len(set(spawns)) == len(spawns)
          and all(g.walls[c] == wk.OPEN for c in spawns))
    v = g.view(r.players[g.seats[0]])["whisker"]
    check(f"{n} players: the view carries the size, theme and walls", v["w"] == g.w and v["h"] == g.h
          and len(v["walls"]) == 2 * g.w * g.h and v["theme"] == "garden" and v["themeName"])

r, duel, _ = table(2)
r, group, _ = table(3)
check("a duel gives the lone mouse a slower hunter", duel.pace == wk.DUEL_CAT_PACE < group.pace)
check("a duel cat can still outrun the mouse during a pounce", duel.pace * wk.POUNCE_PACE > 1)
check("one mouse gets half as much time again to clear the maze", duel.round_secs == round(75 * 1.5) and group.round_secs == 75)
r, g, sent = table(2, length=0)
g.frame(g.next_at)
g.broadcast(g.last_frame)
check("a no-clock duel hides the timer in both player and fast updates",
      g.stage == "play" and g.view(r.players[g.seats[0]])["whisker"]["timeLeft"] is None and sent[-1]["t"] is None)

r, g, _ = table(2, laps=2)
seen = []
for _ in range(3):
    seen.append(g.theme["id"])
    g.end_round(time.time(), "time")
    g.new_round(time.time())
check("themes take turns round by round", seen == ["garden", "pantry", "cellar"], seen)

# -- mouse holes
r, g, sent = table(2)
hole = next(c for c in range(g.w * g.h) if g.walls[c] == wk.HOLE)
sides = [n for n in g.nb[hole] if n is not None]
check("a hole joins two open cells for mice", len(sides) == 2 and all(g.walls[s] == wk.OPEN for s in sides))
check("cats can't step into a hole", all(hole not in g.nbc[s] for s in sides) and hole in g.nb[sides[0]])
mouse = next(e for e in g.ents if e["role"] == "m")
cat = next(e for e in g.ents if e["role"] == "c")
now = time.time()
g.stage, g.end_at = "play", now + 60
mouse["cell"] = mouse["prev"] = hole
cat["cell"] = cat["prev"] = sides[0]
mouse["ghost_until"] = 0
g.catches(now)
check("a cat at the mouth reaches in and catches a mouse in the hole", mouse["lives"] == wk.LIVES - 1)

r, g, sent = table(2)
hole = next(c for c in range(g.w * g.h) if g.walls[c] == wk.HOLE)
side = next(n for n in g.nb[hole] if n is not None)
mouse = next(e for e in g.ents if e["role"] == "m")
r.players[g.seats[mouse["seat"]]].bot = None  # steered by the test, not a bot brain
for e in g.ents:
    e["frozen_until"] = 1e18 if e is not mouse else 0  # only the mouse moves
d = next(d for d in range(4) if g.nb[side][d] == hole)
mouse["cell"] = mouse["prev"] = side
mouse["dir"], mouse["acc"] = d, 0.99
g.stage, g.end_at = "play", time.time() + 60
g.step(time.time())
check("a mouse steps into a hole, and squeezing costs it", mouse["cell"] == hole and mouse["acc"] < 0.99 + 7 / 15 - 1 - wk.SQUEEZE + 0.01,
      round(mouse["acc"], 2))

# -- fast updates carry the head start
r, g, sent = table(2)
now = time.time()
g.last_frame = now
g.next_at = now
for _ in range(60):
    now += 1 / 60
    g.frame(now)
p = sent[-1]["p"][0]
check("fast updates send 7 fields per critter, the last the step's head start", len(p) == 7 and -100 <= p[6] <= 100, p)

# -- ⚡ a zoomies pickup grows back after ZOOM_BACK seconds
r, g, _ = table(2)
now = time.time()
g.last_frame, g.next_at = now, now
g.frame(now + 0.01)
zc = next(c for c, k in g.food.items() if k == "z")
mouse = next(e for e in g.ents if e["role"] == "m")
g.nibble(mouse, zc, now)
check("eaten zoomies is gone at first", zc not in g.food)
mouse["cell"] = g.ents[0]["spawn"] if g.ents[0] is not mouse else g.ents[1]["spawn"]
g.step(now + wk.ZOOM_BACK + 1)
check("zoomies grows back later", g.food.get(zc) == "z")

# A pickup due under a player must wait, not silently disappear forever.
r, g, _ = table(2)
now = time.time()
zc = next(c for c, k in g.food.items() if k == "z")
mouse = next(e for e in g.ents if e["role"] == "m")
g.stage = "play"
g.nibble(mouse, zc, now)
mouse["cell"] = zc
for e in g.ents:
    e["frozen_until"] = now + wk.ZOOM_BACK + 10
g.step(now + wk.ZOOM_BACK + 1)
check("occupied zoomies waits to return", zc not in g.food and any(c == zc for _, c in g.zoom_back))
mouse["cell"] = mouse["spawn"]
g.step(now + wk.ZOOM_BACK + 2)
check("zoomies returns when its cell is free", g.food.get(zc) == "z" and not any(c == zc for _, c in g.zoom_back))

# #36: special pickups can appear or return mid-round. They must never
# move the finish line, even on the tick when the last crumb is eaten.
r, g, sent = table(2)
mouse = next(e for e in g.ents if e["role"] == "m")
g.frame(g.next_at)
now = g.last_frame
for e in g.ents:
    e["frozen_until"] = now + 60
crumbs = [c for c, kind in g.food.items() if kind == "c"]
zoom = next(c for c, kind in g.food.items() if kind == "z")
g.nibble(mouse, zoom, now)
for c in crumbs[:-1]:
    g.nibble(mouse, c, now)
g.cheese_at = now
g.step(now)
g.broadcast(now)
v = g.view(r.players[r.host])["whisker"]
check("the full and fast views count only crumbs", v["total"] == len(crumbs)
      and v["left"] == sent[-1]["left"] == 1 and g.stage == "play")
before = g.score[mouse["seat"]]
g.nibble(mouse, crumbs[-1], now + wk.ZOOM_BACK)
g.step(now + wk.ZOOM_BACK)
g.broadcast(now + wk.ZOOM_BACK)
check("the last crumb clears the maze despite bells, golden cheese and a returning boost",
      g.food.get(zoom) == "z" and set(g.food.values()) == {"z", "g", "b"}
      and g.stage == "over" and sent[-1]["left"] == 0
      and g.score[mouse["seat"]] == before + wk.CRUMB + wk.CLEAR_BONUS)

# -- whole games at every size, every bot level
for n in (2, 3, 4, 5, 6):
    for bot in ("easy", "normal", "hard"):
        r, g, _ = table(n, bot)
        now = time.time()
        g.last_frame, g.next_at = now, now
        t0 = time.perf_counter()
        steps = 0
        while r.phase == "playing" and steps < 60 * 60 * 12:
            now += 1 / 30
            g.frame(now)
            steps += 1
        cpu = (time.perf_counter() - t0) / max(1, steps) * 1000
        check(f"{n}p {bot}: the game ends ({g.round} rounds), {cpu:.2f} ms a frame", r.phase != "playing" and cpu < 2)

# late turns: a swipe just after passing a side opening steps back into it
r, g, _ = table(2)
m = next(e for e in g.ents if e["role"] == "m")
now = time.time(); g.stage = "play"; m["out_until"] = None; m["frozen_until"] = 0
cell = next(c for c, nb in enumerate(g.nb) if nb and nb[0] is not None and nb[1] is not None and g.nb[nb[0]] and g.nb[nb[0]][1] is None)
fwd = g.nb[cell][0]
m["cell"], m["from"], m["dir"], m["moved_at"] = fwd, cell, 0, now
g.late_turn(m, 1, now + 0.1)
check("a late swipe turns back into the missed opening", m["cell"] == cell and m["dir"] == 1, (m["cell"], cell, m["dir"]))
m["cell"], m["from"], m["dir"], m["moved_at"] = fwd, cell, 0, now
g.late_turn(m, 1, now + 1.0)
check("a swipe far too late is left alone", m["cell"] == fwd and m["dir"] == 0)

# -- ⚡ zoomies
r, g, _ = table(2)
mz = next(e for e in g.ents if e["role"] == "m")
zc = next((c for c, k in g.food.items() if k == "z"), None)
check("the maze has zoomies pickups", zc is not None and sum(1 for k in g.food.values() if k == "z") == 2)
now = time.time()
base = g.speed_of(mz, now)
g.nibble(mz, zc, now)
check("zoomies makes a mouse faster", g.speed_of(mz, now) > base * 1.3 and mz["zoom_until"] > now)
check("and wears off", g.speed_of(mz, now + wk.ZOOM_SECS + 0.1) == base)

# -- #46: a tall maze for a portrait host screen
r, g, _ = table(3)
host = r.players[r.host]
wide = (g.w, g.h)
g.on_input(host, {"fit": 485 / 600})
check("a portrait host screen during the countdown gets a tall maze", g.h > g.w and (g.w, g.h) == wk.size_for(2, 485 / 600), (wide, g.w, g.h))
check("the reshape keeps the round and its countdown", g.round == 1 and g.stage == "countdown")
check("and asks for a full view", g.frame(time.time()) is True)
open_cells = [c for c in range(g.w * g.h) if g.walls[c] == wk.OPEN]
check("tall maze: cats reach every open cell", set(open_cells) <= reach(g, g.ents[0]["spawn"], True))
check("tall maze: every critter starts on an open cell", all(g.walls[e["cell"]] == wk.OPEN for e in g.ents))
other = next(p for p in r.players.values() if p.id != r.host)
g.on_input(other, {"fit": 2.0})
check("a guest's screen shape is ignored", g.h > g.w)
g.on_input(host, {"fit": 1.9})
check("a wide landscape host screen gets a long maze", g.w / g.h > 1.7 and g.w > wide[0], (g.w, g.h))
cells = wk.SIZES[2][0] * wk.SIZES[2][1]
check("a fitted maze keeps about the usual number of cells", abs(g.w * g.h - cells) <= wk.FIT_CELLS * cells, (g.w, g.h))
g.on_input(host, {"fit": 1.3})
check("a 4:3 host screen gets the usual maze", (g.w, g.h) == wide, (g.w, g.h))
g.on_input(host, {"fit": float("nan")})
check("a broken shape changes nothing", (g.w, g.h) == wide)
for m in (1, 2, 3, 4):
    for a in (0.3, 0.5, 0.85, 1.3, 1.8, 2.7, 4.0):
        w, h = wk.size_for(m, a)
        if w % 4 != 1 or h % 4 != 3:
            check(f"fitted maze {w}×{h} keeps the parity rules", False)
g.on_input(host, {"fit": 0.8})
g.frame(time.time()); g.frame(g.next_at + 0.01)
g.on_input(host, {"fit": 2.0})
check("no reshape once the round is running", g.h > g.w and g.stage == "play")
g.end_round(time.time(), "test")
g.new_round(time.time())
check("a shape sent mid-round shapes the next maze", g.w / g.h > 1.7, (g.w, g.h))
r.finish(None, "test")
r.start()
check("a rematch in the room starts with the host's shape", r.game is not g and r.game.w / r.game.h > 1.7, (r.game.w, r.game.h))
for n in (2, 3, 5, 6):
    r, g, _ = table(n)
    g.on_input(r.players[r.host], {"fit": 0.8 if n % 2 else 2.4})
    t = 0
    while r.game is g and t < 4000 and g.round == 1:
        g.frame(time.time() + t * 0.05); t += 1
    check(f"{n} players: a fitted-maze round plays out with bots", g.round >= 1 and (g.h > g.w) == bool(n % 2))

# #647: golden cheese drops halfway through the round and takes 2 seconds of sitting on it
r3, g3, _ = table(2)
g3.stage = "play"
center = (g3.h // 2) * g3.w + (g3.w // 2)
g3.cheese_at = 100.0
g3.step(100.0)
check("golden cheese drops in the middle", g3.food.get(center) == "g")
mouse = next(e for e in g3.ents if e["role"] == "m")
cat = next(e for e in g3.ents if e["role"] == "c")
cat["frozen_until"] = 999.0  # keep cat out of the way
mouse["cell"] = mouse["prev"] = center
mouse["nibbling"] = True
s0 = g3.score[mouse["seat"]]
for k in range(int(wk.TICK_HZ * wk.GOLDEN_SECS) - 1):
    g3.step(100.0 + (k + 1) / wk.TICK_HZ)
check("golden cheese not eaten before 2s", g3.food.get(center) == "g" and g3.score[mouse["seat"]] == s0)
g3.step(102.5)
check("golden cheese awarded after 2s", center not in g3.food and g3.score[mouse["seat"]] == s0 + wk.GOLDEN_PTS)

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
