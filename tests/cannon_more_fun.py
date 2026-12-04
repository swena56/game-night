"""Cannon Hills, more fun round: 💨 knockback, 🌊 sudden death, ⛏️ driller, ✈️ air strike, ❄️/🌋 maps, 🏅 round recap,
and bots that finish games on every map with the new shells.

    python3 tests/cannon_more_fun.py
"""
import json
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import cannon as C  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(n=2, **settings):
    r = server.Room("TEST")
    ps = [r.add_player(nm) for nm in ("Ann", "Bo", "Cy", "Di")[:n]]
    r.switch_game("cannon")
    r.settings.update(settings)
    r.start()
    g = r.game
    g.wind = 0
    return r, g, ps


def flat(g, h=60):
    g.terrain = [h] * C.W
    for t in g.tanks:
        t[1] = float(h)


def dud(g, p):
    """A shot out over the near edge of the range: no blast, just a turn used."""
    t = g.tanks[g.seat(p)]
    g.act(p, {"type": "fire", "angle": 170 if t[0] < C.W / 2 else 10, "power": 1.0})


def boom(g, by, x, y, shell="shell", hit=None, tunnel=None):
    b = {"x": x, "y": y, "hit": hit, "kind": "ground"}
    if tunnel:
        b["tunnel"] = tunnel
    return g.blast(by, shell, b, 0)


# 💨 knockback: a blast beside a cannon shoves it away
r, g, ps = game()
flat(g)
g.tanks[0][0], g.tanks[1][0] = 60.0, 200.0
boom(g, 0, 194.0, 64.0)
check("a blast shoves a cannon away from it", g.tanks[1][0] > 200, f"x {g.tanks[1][0]}")
x_after = g.tanks[1][0]
check("not further than the knock", x_after - 200 <= C.KNOCK, f"{x_after}")

# ...and off a ledge into the sea
r, g, ps = game()
flat(g)
for c in range(205, C.W):
    g.terrain[c] = 2
g.tanks[0][0], g.tanks[1][0] = 60.0, 201.0
g.tanks[1][2] = 100
boom(g, 0, 195.0, 64.0, "big")
check("knocked off a ledge into the sea is out", g.tanks[1][2] == 0, f"hp {g.tanks[1][2]} x {g.tanks[1][0]}")

# a cliff stops the shove
r, g, ps = game()
flat(g)
for c in range(203, 215):
    g.terrain[c] = 90
g.tanks[0][0], g.tanks[1][0] = 60.0, 198.0
boom(g, 0, 192.0, 64.0)
check("a steep wall stops a shove", g.tanks[1][0] <= 200.0, f"x {g.tanks[1][0]}")

# ❄️ snow slides further
r, g, ps = game(terrain="snow")
flat(g)
g.tanks[0][0], g.tanks[1][0] = 60.0, 200.0
boom(g, 0, 194.0, 64.0)
check("snow shoves further", g.tanks[1][0] - 200 > x_after - 200, f"{g.tanks[1][0]} vs {x_after}")

# 🌊 sudden death: after 4 turns each the sea rises every turn
r, g, ps = game()
flat(g, 30)
g.tanks[0][1] = g.tanks[1][1] = 30.0
check("the sea starts low", g.view(ps[0])["cannon"]["water"] == C.WATER and not g.view(ps[0])["cannon"]["rising"])
seen = []
for k in range(2 * C.SUDDEN_AFTER + 2):
    if r.phase != "playing" or g.between:
        break
    me = next(p for p in ps if p.id == r.turn)
    dud(g, me)
    seen.append(g.water)
check("no rise before 4 turns each", seen[2 * C.SUDDEN_AFTER - 2] == C.WATER, str(seen))
check("then the sea rises each turn", seen[-1] > seen[-2] > C.WATER, str(seen))
check("the view says so", g.view(ps[0])["cannon"]["rising"] and g.view(ps[0])["cannon"]["riseIn"] == 0)
g.water = 28
g.tanks[0][2] = g.tanks[1][2] = 50
g.terrain = [30] * C.W
for c in range(150, C.W):
    g.terrain[c] = 80
g.tanks[1][0], g.tanks[1][1] = 250.0, 80.0
g.tanks[0][0], g.tanks[0][1] = 60.0, 30.0
me = next(p for p in ps if p.id == r.turn)
dud(g, me)
check("the rising sea drowns a low cannon and ends the round", g.tanks[0][2] == 0 and g.between and g.round_winner == 1,
      f"hp {g.tanks[0][2]} between {g.between}")
recap = g.view(ps[0])["cannon"]["recap"]
check("the recap mentions the sea", any(line[0] == "🌊" for line in recap), str(recap))

# ...not with sudden death off
r, g, ps = game(sudden=0)
for k in range(2 * C.SUDDEN_AFTER + 4):
    if g.between:
        break
    dud(g, next(p for p in ps if p.id == r.turn))
check("sudden death off: the sea stays put", g.water == C.WATER and g.view(ps[0])["cannon"]["riseIn"] is None)

# ⛏️ driller: bores through a wall and blows the cannon behind it
terrain = [40] * C.W
for c in range(120, 140):
    terrain[c] = 75
tanks = [[60.0, 40.0, 100], [150.0, 40.0, 100]]
best = None
for ang in range(5, 60):
    for pw in [p / 100 for p in range(30, 100, 2)]:
        x, y, vx, vy = C.launch(tanks[0], ang, pw)
        seg = C.fly(terrain, tanks, 0, x, y, vx, vy, 0, shell="drill")[-1]
        e = seg["end"]
        if e.get("tunnel") and e["kind"] in ("ground", "tank") and e["x"] > 138:
            best = (ang, pw, seg)
            break
    if best:
        break
check("a driller can bore through a wall", best is not None)
if best:
    e = best[2]["end"]
    check("it leaves a tunnel", len(e["tunnel"]) >= 2 and e["tunnel"][0][0] < 140, str(e["tunnel"][:3]))
plain_reach = []
for ang in range(5, 60):
    for pw in [p / 100 for p in range(30, 100, 2)]:
        x, y, vx, vy = C.launch(tanks[0], ang, pw)
        e = C.fly(terrain, tanks, 0, x, y, vx, vy, 0)[-1]["end"]
        if e["kind"] == "ground" and 140 < e["x"] < 160 and e["y"] <= 41:
            plain_reach.append((ang, pw))
r, g, ps = game()
flat(g, 40)
g.terrain[120:140] = [75] * 20
g.tanks[0][0], g.tanks[1][0] = 60.0, 150.0
before = list(g.terrain)
boom(g, 0, 142.0, 41.0, "drill", tunnel=[[121.0, 74.0], [130.0, 60.0], [142.0, 41.0]])
check("the tunnel is carved through the hill", g.terrain[130] < before[130], f"{before[130]} -> {g.terrain[130]}")
check("and the blast hurts the cannon behind it", g.tanks[1][2] < C.HP)

# ✈️ air strike: the marker calls down five bombs in a line
r, g, ps = game()
flat(g)
me = next(p for p in ps if p.id == r.turn)
i = g.seat(me)
j = 1 - i
g.tanks[i][0], g.tanks[j][0] = 60.0, 200.0
a, pw = None, None
for ang in range(20, 80):
    for p100 in range(40, 101):
        x, y, vx, vy = C.launch(g.tanks[i], ang, p100 / 100)
        e = C.fly(g.terrain, g.tanks, i, x, y, vx, vy, 0)[-1]["end"]
        if e["kind"] == "ground" and abs(e["x"] - 180) < 3:
            a, pw = ang, p100 / 100
            break
    if a:
        break
g.act(me, {"type": "fire", "angle": a, "power": pw, "shell": "air"})
booms = g.shot["booms"]
bombs = [b for b in booms if b["shell"] == "airbomb"]
check("an air strike drops five bombs", len(bombs) == C.AIR_N, f"{[b['shell'] for b in booms]}")
xs = sorted(b["x"] for b in bombs)
check("in a line round the marker", abs(xs[0] - 180 + 2 * C.AIR_GAP) < 4 and abs(xs[-1] - 180 - 2 * C.AIR_GAP) < 4, str(xs))
check("after it lands", booms[0]["shell"] == "air" and all(b["at"] > booms[0]["at"] for b in bombs))
check("and they hurt the cannon there", g.tanks[j][2] < C.HP, f"hp {g.tanks[j][2]}")
check("air strikes are used up", g.ammo[i]["air"] == 0)
check("you can't pick a bomblet", g.view(me)["cannon"]["shells"] and all(s[0] != "airbomb" for s in g.view(me)["cannon"]["shells"]))
try:
    g.act(next(p for p in ps if p.id == r.turn), {"type": "fire", "angle": 45, "power": 0.5, "shell": "airbomb"})
    check("airbomb refused", False)
except GameError:
    check("airbomb refused", True)

# ❄️ / 🌋 maps
for style in ("snow", "volcano"):
    for n in (2, 3, 6):
        for seed in range(6):
            terrain, xs = C.make_terrain(random.Random(seed), style, n)
            ok = all(C.ground_at(terrain, x) > C.WATER + 10 for x in xs) and all(b - a >= C.GAP for a, b in zip(xs, xs[1:]))
            if not ok:
                break
        check(f"{style} with {n}: every pad stands clear of the liquid and apart", ok, f"{[round(x) for x in xs]}")
terrain, xs = C.make_terrain(random.Random(1), "volcano", 2)
check("the volcano has a crater below the lava line", min(terrain[130:190]) < C.WATER, str(min(terrain[130:190])))
r, g, ps = game(terrain="volcano")
check("the volcano's liquid is lava", g.view(ps[0])["cannon"]["liquid"] == "lava")

# 🏅 recap: a knockout round reports best shot, damage and knockouts
r, g, ps = game()
flat(g)
me = next(p for p in ps if p.id == r.turn)
i = g.seat(me)
j = 1 - i
g.tanks[i][0], g.tanks[j][0] = 100.0, 140.0
g.tanks[j][2] = 30
shot = g.plan_shot(i, "hard")
g.act(me, {"type": "fire", "angle": shot[0], "power": shot[1], "shell": "shell"})
v = g.view(me)["cannon"]
icons = [line[0] for line in v["recap"] or []]
check("a knockout ends the round with a recap", g.between and "🎯" in icons and "💀" in icons, str(v["recap"]))
json.dumps(v)
check("the view serialises", True)

# old saves without the new state still work
r, g, ps = game()
for k in ("water", "stats", "round_stats"):
    g.__dict__.pop(k, None)
me = next(p for p in ps if p.id == r.turn)
g.act(me, {"type": "fire", "angle": 60, "power": 0.6})
json.dumps(g.view(me))
check("an old save plays on", True)

# bots finish games on every map, using the new shells now and then
used = set()
for style in ("rolling", "snow", "volcano", "islands"):
    for level in ("normal", "hard"):
        r = server.Room("TEST")
        r.add_player("Ann")
        r.switch_game("cannon")
        r.settings.update(terrain=style, rounds=1)
        r.add_bot(level) if hasattr(r, "add_bot") else None
        r.start() if r.phase != "playing" else None
        g = r.game
        steps = 0
        while r.phase == "playing" and not g.between and steps < 400:
            steps += 1
            p = r.players[r.turn]
            i = g.seat(p)
            a, pw, shell = g.plan_shot(i, level)
            used.add(shell)
            g.act(p, {"type": "fire", "angle": a, "power": pw, "shell": shell})
        check(f"{level} bots finish a round on {style}", g.between or r.phase == "over", f"{steps} shots")
check("bots use the driller or air strike", used & {"drill", "air"}, str(used))

print(f"\n{len(fails)} failed: {fails}" if fails else "\nall ok")
sys.exit(1 if fails else 0)
