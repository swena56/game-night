"""Meteor Shot #2173 (20 ideas to make it more fun): the Plus sky (gate pairs, a bonus ring, grazes, the 🛡️ shield),
low gravity, practice orbit, team constellation, the daily sky, end-of-game stats, closest-to-centre shoot-offs.

    python3 tests/meteorshot_more_fun.py
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server  # noqa: E402
from games import meteorshot as M  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(n=2, bots=0, **st):
    r = server.Room("MSF")
    ps = [r.add_player(f"P{k}") for k in range(n)]
    for k in range(bots):
        b = r.add_player(f"B{k}")
        b.bot = "normal"
        ps.append(b)
    r.switch_game("meteorshot")
    r.settings.update(st)
    r.start()
    return r, r.game, ps


def aim_for(g, angle, power, target=None):
    """The aim that puts a launch at `target` x (default: the ring's middle) on arrival."""
    tx = g.target[0] if target is None else target
    t = g.target[1] / (power * math.cos(math.radians(angle)))
    return math.degrees(math.atan((tx - g.wind * t * t * 0.8) / g.target[1]))


# --- plus sky
r, g, ps = game(1, sky="plus")
check("plus: a bonus ring beside the main one", g.bonus_ring and abs(g.bonus_ring[0] - g.target[0]) > 2)
plus_gates = sum(bool(game(1, sky="plus")[1].gates) for _ in range(10))
check("plus: gate pairs most rounds", plus_gates >= 6, plus_gates)
check("plus: everyone has a shield", ps[0].g.shield is True)
r, g, ps = game(1)
check("classic: none of that", not g.gates and g.bonus_ring is None and ps[0].g.shield is False)

# gates: fly the exact gate arc
r, g, ps = game(1, sky="plus")
for _ in range(20):
    if g.gates:
        break
    g.new_target()
if g.gates:
    g.rocks = []
    best = None
    for a10 in range(200, 690, 5):
        for p10 in range(80, 201, 2):
            a, pw = a10 / 10, p10 / 10
            shot = (a, pw, aim_for(g, a, pw))
            if len(M.passes(shot, g.target, g.wind, g.gravity, g.gates, M.GATE_R)) == 2:
                best = shot
                break
        if best:
            break
    g.act(ps[0], {"type": "fire", "angle": best[0], "power": best[1], "aim": best[2]})
    check("through both gates: gate pair bonus", any(k == "🔗 Gate pair" for k, _ in g.last["parts"]), g.last["parts"])
else:
    check("gates found for the gate test", False)

# bonus ring
r, g, ps = game(1, sky="plus")
g.rocks, g.stars, g.gates = [], [], []
bx, by = g.bonus_ring
hit = None
for a10 in range(200, 690, 4):
    for p10 in range(80, 201, 1):
        a, pw = a10 / 10, p10 / 10
        aim = aim_for(g, a, pw, bx)
        x, y = M.fly(a, pw, aim, g.target, g.wind, g.gravity)
        if math.hypot(x - bx, y - by) < 0.2 and M.AIM[0] <= aim <= M.AIM[1]:
            hit = (a, pw, aim)
            break
    if hit:
        break
g.act(ps[0], {"type": "fire", "angle": hit[0], "power": hit[1], "aim": hit[2]})
check("bonus ring pays", any(k == "💫 Bonus ring" and v == M.BONUS_PTS for k, v in g.last["parts"]), g.last["parts"])

# shield + graze
r, g, ps = game(1, sky="plus")
g.stars, g.gates, g.bonus_ring = [], [], None
shot = (45, 14, aim_for(g, 45, 14))
sky = (list(g.target), g.wind, g.gravity)
mid = M.at(*shot, g.wind, g.gravity, g.target[1] / (14 * math.cos(math.radians(45))) * 0.5)
g.rocks = [list(mid)]
got, broke = M.along(shot, g.target, g.wind, g.gravity, [], g.rocks)
check("unshielded comet breaks on the rock", broke is not None)
got, broke, saved = M.along(shot, g.target, g.wind, g.gravity, [], g.rocks, shield=True)
check("shield shrugs it off", broke is None and saved is not None)
g.act(ps[0], {"type": "fire", "angle": shot[0], "power": shot[1], "aim": shot[2], "shield": True})
check("shield used up when it saves", ps[0].g.shield is False and g.last["saved"] is not None and g.last["broke"] is None)
r, g, ps = game(1, sky="plus")
g.stars, g.gates, g.bonus_ring = [], [], None
g.target, g.wind, g.gravity = sky   # the shot and the rock were worked out for this sky
g.rocks = [[mid[0] + M.ROCK_R + 0.2, mid[1], mid[2]]]
g.act(ps[0], {"type": "fire", "angle": shot[0], "power": shot[1], "aim": shot[2], "shield": True})
check("graze: near miss pays", any(k.startswith("😮 Graze") for k, _ in g.last["parts"]), g.last["parts"])
check("shield kept when not needed", ps[0].g.shield is True)

# --- low gravity
grav = {game(1, gravity="low")[1].gravity for _ in range(6)}
check("low-G every round", grav == {3.4}, grav)

# --- practice
r, g, ps = game(1, bots=2, mode="practice")
check("practice: plenty of shots", g.shots == 99)
g.act(ps[0], {"type": "tune", "wind": 1.0, "gravity": 6.4})
check("practice: tune sets wind and gravity", (g.wind, g.gravity) == (1.0, 6.4))
target = list(g.target)
g.act(ps[0], {"type": "fire", "angle": 45, "power": 14, "aim": 0})
check("practice: bots sit out, my turn again", r.turn == ps[0].id, r.turn)
check("practice: same ring to retry", g.target == target)
try:
    g.act(ps[0], {"type": "tune", "wind": 0.3, "gravity": 5})
    check("practice: bad gravity refused", False)
except Exception:
    check("practice: bad gravity refused", True)
g.act(ps[0], {"type": "done"})
check("practice: done ends it", r.phase != "playing")
r, g, ps = game(1)
try:
    g.act(ps[0], {"type": "tune", "wind": 0.3, "gravity": 4.9})
    check("tune only in practice", False)
except Exception:
    check("tune only in practice", True)

# --- team constellation
r, g, ps = game(2, mode="team")
g.rocks = []
route = g.route
g.team_got = {0, 1}
first = r.players[r.turn]
before = [p.g.score for p in ps]
g.stars = g.stars[:3]
g.act(first, {"type": "fire", "angle": route[0], "power": route[1], "aim": route[2]})
check("team: the last star lit pays everyone", any(k == "🤝 Team constellation" for k, _ in g.last["parts"])
      and all(p.g.score >= b + M.TEAM_PTS for p, b in zip(ps, before) if p is not first), g.last["parts"])
r, g, ps = game(2, mode="team", shots=3)
for _ in range(6):
    if r.phase != "playing":
        break
    g.act(r.players[r.turn], {"type": "fire", "angle": 45, "power": 14, "aim": 0})
check("team: a shared win", r.phase == "over" and "Team total" in r.log[-1]["text"] if hasattr(r, "log") else r.phase == "over")

# --- daily
a, b = game(1, daily=True)[1], game(1, daily=True)[1]
check("daily: same sky in two rooms", a.target == b.target and a.wind == b.wind and a.day)

# --- stats
r, g, ps = game(1, shots=3)
for _ in range(3):
    if r.phase != "playing":
        break
    g.act(ps[0], {"type": "fire", "angle": 45, "power": 14, "aim": aim_for(g, 45, 14)})
v = g.view(ps[0])["meteor"]
st = v["stats"] and v["stats"][ps[0].id]
check("end stats: hits, ring, stars, streak, nova, bonus", st and set(st) == {"hits", "ring", "stars", "streak", "nova", "bonus"}, st)

# --- closest-to-centre shoot-off
r, g, ps = game(2)
g.start_shoot_off(ps, 100)
g.sd_scores, g.sd_miss = {ps[0].id: 90, ps[1].id: 90}, {ps[0].id: 0.31, ps[1].id: 0.12}
g.sd_next()
check("shoot-off: equal points, closest wins", r.phase == "over" and r.winner == ps[1].id, r.winner)

# --- bots play the plus sky clean
for st in ({"sky": "plus"}, {"sky": "plus", "mode": "team"}, {"gravity": "low", "daily": True}):
    r, g, ps = game(0, bots=3, **st)
    err = None
    try:
        for _ in range(40):
            if r.phase != "playing":
                break
            g.bot_turn(r.players[r.turn])
    except Exception as e:  # noqa: BLE001
        err = repr(e)
    check(f"bots finish {st}", err is None and r.phase == "over", err)

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
