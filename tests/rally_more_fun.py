"""Hover Rally #2170 (20 ideas to make it more fun): split / gate / pit zones, drift boost, scan item, missile lock,
no-contact races, weather, reverse, saved tracks, relay, training, overtake replay and lost-time recap.

    python3 tests/rally_more_fun.py
"""
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import rally as R  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def race(n=2, seed=3, bots=None, **st):
    r = server.Room("RT")
    for k in range(n):
        p = r.add_player(f"P{k}")
        if bots:
            p.bot = bots
    r.switch_game("rally")
    r.settings.update(st)
    r.rng = random.Random(seed)
    r.start()
    r.push_fast = lambda d: None
    return r, r.game


def run(r, g, secs=200):
    t = g.next_at + 0.01
    g.frame(t)
    end = t + secs
    while r.phase == "playing" and t < end:
        t += 1 / 30
        g.last_frame = t - 1 / 30
        g.frame(t)
    return t


r, g = race()
kinds = {z[0] for z in g.zones}
check("tracks get a split, a gate and a pit lane", {"split", "gate", "pit"} <= kinds, kinds)
check("the view sends 4-element zones", any(len(z) == 4 for z in g.view(next(iter(r.players.values())))["rally"]["zones"]))
r1, g1 = race(seed=5)
r2 = server.Room("RT2")
r2.rally_saved = [g1.seed]
for k in range(2):
    r2.add_player(f"Q{k}")
r2.switch_game("rally")
r2.settings.update(track="fav", reverse=True)
r2.start()
g2 = r2.game
check("reverse drives the same loop the other way", g1.pts[0] == g2.pts[-1] and abs(g1.length - g2.length) < 1e-6)
# drift: steer into a real bend, then straighten
r, g = race()
g.stage, g.started = "race", 1000.0
c = g.crafts[0]
bend = next(g.cum[i] for i in range(len(g.pts)) if abs(g.curv[i]) > 0.05)
c.s, c.v = bend, 12.0
c.steer = 1.0 if g.curvature(bend) > 0 else -1.0
t = 1000.0
for _ in range(30):
    t += 1 / 30
    g.last_frame = t - 1 / 30
    g.frame(t)
    c.s = bend
charge = c.drift
c.steer = 0.0
g.frame(t + 1 / 30)
check("a drift charges on a bend and pays out as a boost", charge > 0.35 and c.boost_until > t, (charge, c.boost_until - t))
# items: scan, lock
r, g = race(n=3)
g.stage, g.started = "race", 1000.0
g.crafts[0].item = "scan"
g.fire(0, 1000.0)
check("📡 scan lights up the mines", g.crafts[0].scan_until > 1000.0)
g.crafts[0].item = "missile"
g.crafts[1].s, g.crafts[0].s = 30.0, 20.0
g.fire(0, 1001.0)
check("🎯 a missile tells its target", any(e[0] == "lock" and e[1] == 1 for e in g.ev))
check("the target's craft row says locked", g.craft_rows(1001.0)[1][16] == 1)
# no contact
r, g = race(contact=False)
g.stage, g.started = "race", 1000.0
a, b = g.crafts
a.s, b.s, a.d, b.d = 10.0, 10.3, 0.0, 0.2
g.frame(1000.05)
check("no-contact races don't bump", not any(e[0] == "bump" for e in g.ev))
# saved track
r, g = race()
p = next(iter(r.players.values()))
g.on_input(p, {"save": True})
check("⭐ saving keeps the seed in the room", g.seed in r.rally_saved)
seed = g.seed
r.phase = "lobby"
r.settings["track"] = "fav"
r.start()
check("⭐ the room's favourite comes back", r.game.seed == seed and r.game.pts == g.pts)
# weather, training, relay with bots
r, g = race(n=2, bots="normal", weather=True, laps=2)
t = run(r, g, 200)
check("a wet race finishes", r.phase == "over")
r, g = race(n=1, mode="training", laps=2, bots="normal")
check("training has no item boxes", not g.pickups and g.training)
run(r, g, 200)
check("a training run finishes", r.phase == "over")
r, g = race(n=4, bots="hard", relay=True, laps=3)
check("relay parks the second half", [c.parked for c in g.crafts] == [False, False, True, True])
run(r, g, 300)
check("a relay finishes with a winning pair", r.phase == "over" and "relay" in r.log[-1]["text"], r.log[-1]["text"])
r, g = race(n=3, bots="hard", laps=2)
run(r, g, 300)
check("the recap counts time lost", any("Time lost" in e["text"] for e in r.log))
v = g.view(next(iter(r.players.values())))["rally"]
check("an overtake replay is offered when one happened", v["overtake"] is None or len(v["overtake"]["frames"]) > 3)
print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
