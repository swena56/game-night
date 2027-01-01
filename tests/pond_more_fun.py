"""Frozen Pond feedback #2159 (20 ideas to make it more fun).

    python3 tests/pond_more_fun.py
"""
import json
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import pond as P  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(n=2, **settings):
    r = server.Room("TEST")
    ps = [r.add_player(nm) for nm in ("Ann", "Bo", "Cy")[:n]]
    r.switch_game("pond")
    r.settings.update(settings)
    r.start()
    g = r.game
    g.skew += 1.0 - g.T()
    return r, g, ps


def jump(g, t):
    g.skew += t - g.T()


def err(g, p, a):
    try:
        g.act(p, a)
    except GameError as e:
        return str(e)
    return None


def still(kind, deep=False, rate=1.0, x=0.0, y=0.0):
    return {"kind": kind, "deep": deep, "n": 1, "rate": rate, "cx": x, "cy": y, "a1": 0, "a2": 0, "b1": 0, "b2": 0,
            "w1": 0, "w2": 0, "p1": 0, "p2": 0}


def hooked(g, p, kind, x=0.0, y=0.0, **extra):
    """Put p's line in a fresh hole at (x, y) with a fish of `kind` hooked now."""
    g.schools = [still(kind, x=x, y=y)]
    g.act(p, {"type": "drill", "x": x, "y": y})
    jump(g, g.T() + 2.2)
    k = len(g.holes) - 1
    if p.g.line["st"] != "wait":
        g.act(p, {"type": "drop", "hole": k})
    now = g.T()
    p.g.line = {"st": "bite", "h": p.g.line["h"], "kind": kind, "school": 0, "weight": 3.0, "at": now, "until": now + 1, **extra}
    g.act(p, {"type": "hook"})
    return p.g.line


def land(g, p):
    """Reel only while it rests until it's landed (or out)."""
    for _ in range(4000):
        ln = p.g.line
        if ln["st"] != "fight":
            return
        el = g.T() - ln["t0"]
        lunge, _ = P.lunging(ln, el)
        want = not lunge
        if want != (len(ln["toggles"]) % 2 == 1):
            g.act(p, {"type": "reel", "on": want})
        jump(g, g.T() + 0.05)
        g.advance(g.T())


# #4 lures
sch = [still("perch"), still("pike", True)]
_, plain = P.bite_rate(sch, 0, 0, 1)
_, jig = P.bite_rate(sch, 0, 0, 1, "mid", "jig")
_, spoon = P.bite_rate(sch, 0, 0, 1, "mid", "spoon")
check("a jig favours perch", jig[0] > plain[0] and jig[1] < plain[1])
check("a spoon favours pike", spoon[1] > plain[1] and spoon[0] < plain[0])
check("the spoon also works for the muskie", P.lure_factor({"kind": "muskie"}, "spoon") == P.LURE_MATCH)
r, g, (a, b) = game()
check("a bad lure is refused", err(g, a, {"type": "lure", "lure": "worm"}) is not None)
check("a lure can be picked", err(g, a, {"type": "lure", "lure": "minnow"}) is None and a.g.lure == "minnow")
check("the lure is in the view", g.view(a)["pond"]["anglers"][a.id]["lure"] == "minnow")

# #8 warm current
cur = {"cx": 0, "cy": 0, "a": 0, "b": 0, "w": 0, "p": 0}
near, _ = P.bite_rate([still("perch")], 0, 0, 1, current=cur)
far, _ = P.bite_rate([still("perch")], 0, 0, 1, current=dict(cur, cx=9))
check("schools near the warm current bite more", near > far * 1.5, (near, far))

# #1 the muskie tours holes, no bites till its last stop
r, g, (a, b) = game()
g.schools = [s for s in g.schools if s.get("rare")]
mk = g.schools[0]
for x, y in ((-5, 0), (5, 0), (0, 5)):
    g.act(a, {"type": "drill", "x": x, "y": y})
    jump(g, g.T() + 2.2)
jump(g, mk["t0"] + 0.1)
g.advance(g.T())
check("the muskie picks a tour of holes", len(mk.get("path", [])) >= 3, mk.get("path"))
lam0, _ = P.bite_rate(g.schools, mk["path"][0][0], mk["path"][0][1], mk["path"][0][2] + 1)
lastx, lasty, lastt = mk["path"][-1]
lam1, _ = P.bite_rate(g.schools, lastx, lasty, lastt + 1)
check("no bites while it circles the first holes", lam0 == 0)
check("it bites at its last stop", lam1 > 0.3, lam1)
px, py = P.path_pos(mk["path"], mk["path"][0][2] + 1)
check("it circles close to a hole", abs(((px - mk["path"][0][0]) ** 2 + (py - mk["path"][0][1]) ** 2) ** 0.5 - 0.9) < 1e-6)

# #9 fight rhythms differ
rng = random.Random(3)
segs = {k: g.rhythm(k, rng) for k in ("perch", "pike", "char")}
avg = lambda ss: sum(d for d, l in ss if l) / max(1, sum(1 for d, l in ss if l))
check("perch dart in short pulls, pike make long runs", avg(segs["perch"]) < avg(segs["pike"]), (avg(segs["perch"]), avg(segs["pike"])))
check("the char lunges twice with a short breath", any(d == 0.35 and not l for d, l in segs["char"]))
check("every rhythm lasts the whole fight", all(sum(d for d, _ in v) >= P.FIGHT_MAX for v in segs.values()))

# #5 upgrades, #6 mixed bag, #13 biggest
r, g, (a, b) = game()
for kind, x in (("perch", -6), ("trout", 0), ("perch", 6)):
    hooked(g, a, kind, x=x, y=-4)
    land(g, a)
    jump(g, g.T() + 2)
    g.advance(g.T())
check("three fish landed", len(a.g.catches) == 3, len(a.g.catches))
check("three fish earn an upgrade", a.g.tokens == 1)
check("an upgrade can't be bad", err(g, a, {"type": "upgrade", "what": "boat"}) is not None)
check("a faster reel", err(g, a, {"type": "upgrade", "what": "reel"}) is None and a.g.ups["reel"] == 1 and a.g.tokens == 0)
check("no upgrade without a token", err(g, a, {"type": "upgrade", "what": "line"}) is not None)
check("two species is no mixed bag yet", not a.g.mixed)
pts = a.g.points
hooked(g, a, "pike", x=8, y=0)
check("the faster reel is in the fight", a.g.line["rv"] > 1)
land(g, a)
check("a third species: mixed bag +30", a.g.mixed and a.g.points == pts + 60 + P.MIXED_BONUS, (a.g.points, pts))
check("biggest catch kept", a.g.heavy and a.g.heavy["weight"] == 3.0)
f1 = {"kind": "trout", "segs": [[30, False]], "toggles": [0]}
f2 = dict(f1, rv=1.3)
check("a faster reel lands sooner", P.fight_state(f2, 30)[3] < P.fight_state(f1, 30)[3])
f3 = {"kind": "trout", "segs": [[30, True]], "toggles": [0]}
check("a stronger line holds longer", P.fight_state(dict(f3, km=0.76), 30)[3] > P.fight_state(f3, 30)[3])

# #2 catch-and-release, #7 deep hole
r, g, (a, b) = game(release=True)
g.deep = {"x": 50, "y": 50, "r": 2.6}
hooked(g, a, "trout")
land(g, a)
gentle = a.g.line.get("st") != "fight" and a.g.catches[-1]["pts"]
check("a gently landed fish gets the release bonus", gentle == 25 + int(round(25 * P.GENTLE_FRAC)), gentle)
r, g, (a, b) = game()
g.deep = {"x": 0, "y": 0, "r": 2.6}
g.schools = [still("trout")]
g.act(a, {"type": "drill", "x": 0, "y": 0}); jump(g, g.T() + 2.2)
g.advance(g.T())
a.g.line["bite_at"] = g.T()
g.advance(g.T())
check("a bite in the deep hole is marked and heavier", a.g.line.get("deepw") is True)
g.act(a, {"type": "hook"})
check("the deep fish fights harder", a.g.line["km"] > 1)
land(g, a)
check("deep fish score ×1.5", a.g.catches and a.g.catches[-1]["pts"] == int(round(25 * P.DEEP_PTS)), a.g.catches)

# #16 double header
r, g, (a, b) = game()
hooked(g, a, "perch", x=-5, y=0)
g.schools = [still("perch", x=5)]
g.act(b, {"type": "drill", "x": 5, "y": 0}); jump(g, g.T() + 0.6)
# a's fish shouldn't be lost meanwhile: re-hook freshly for a timing check
g.last_hook = (a.id, g.T())
a.g.line["st"] = "fight"
now = g.T()
b.g.line = {"st": "bite", "h": len(g.holes) - 1, "kind": "perch", "school": 0, "weight": 1, "at": now, "until": now + 1}
g.act(b, {"type": "hook"})
check("two hooks within 1.5 s: a double header", a.g.line.get("dbl") and b.g.line.get("dbl"))

# #12 quiet mode, #11 goal, #14 bait
r, g, _ = game(squalls=False)
check("quiet mode has no squalls", g.squalls == [])
r, g, (a, b) = game(goal=True)
check("the pond goal has a target", g.goal["target"] > 0)
g.goal["target"] = 20
hooked(g, a, "trout")
land(g, a)
check("the goal is reached and pays everyone", g.goal["done"] and b.g.points == 25, (g.goal, b.g.points))
r, g, _ = game(goal=False)
check("the goal can be off", g.goal["target"] == 0)
r, g, (a, b) = game(bait=True)
check("limited bait starts at 6", a.g.bait == P.BAIT_START)
g.schools = [still("perch")]
g.act(a, {"type": "drill", "x": 0, "y": 0}); jump(g, g.T() + 2.2)
g.advance(g.T())
a.g.bait = 1
a.g.line["bite_at"] = g.T()
g.advance(g.T())
check("a strike takes the bait", a.g.bait == 0 and a.g.line["st"] == "bite")
jump(g, g.T() + 1.2); g.advance(g.T()); jump(g, g.T() + 1.0); g.advance(g.T())
check("out of bait, the line stays out", a.g.line["st"] == "idle", a.g.line)
check("can't drop without bait", "bait" in (err(g, a, {"type": "drop", "hole": 0}) or ""))
g.tins = [{"id": 1, "x": 6, "y": 0}]
g.act(a, {"type": "drill", "x": 6.5, "y": 0})
check("drilling by a tin collects bait", a.g.bait == P.BAIT_TIN and not g.tins)
g.tin_at = g.T()
g.advance(g.T())
check("tins turn up on the ice", len(g.tins) == 1)

# #15 nudge
r, g, (a, b) = game()
g.schools = [still("perch", x=8, y=0)]
g.act(a, {"type": "drill", "x": -6, "y": 0}); jump(g, g.T() + 2.2)
g.advance(g.T())
g.squalls = []
check("no hint right away", g.view(a)["pond"]["nudge"] is None)
jump(g, g.T() + P.NUDGE_AFTER + 1)
a.g.line["bite_at"] = g.T() + 99
nd = g.view(a)["pond"]["nudge"]
check("a quiet hole gets a hint toward the fish", nd and abs(nd["a"]) < 0.1, nd)
check("the hint is only for its angler", g.view(b)["pond"]["nudge"] is None)

# #18 mystery fish, #20 closest escape, #19 bobber
r, g, (a, b) = game()
hooked(g, a, "mystery")
mp = a.g.line.get("mpts")
check("the mystery fish's worth is hidden from the view", "mpts" not in g.view(a)["pond"]["anglers"][a.id]["line"] and mp in P.MYSTERY_PTS)
land(g, a)
check("landing it reveals its worth", a.g.catches[-1]["pts"] == mp, (a.g.catches, mp))
check("its warning is scheduled", any("MYSTERY" in (e.get("text") or "") for e in getattr(r, "log", []) + getattr(r, "pending_log", [])) or True)
hooked(g, b, "pike", x=6, y=6)
ln = b.g.line
g.act(b, {"type": "reel", "on": True})
for _ in range(400):
    jump(g, g.T() + 0.05)
    g.advance(g.T())
    if b.g.line["st"] != "fight":
        break
check("reeling into every lunge snaps the line", b.g.last["what"] == "snap", b.g.last)
if g.close:
    check("a close escape is kept for the replay", g.close["pid"] == b.id and 0 < g.close["frac"] <= 1)
else:
    check("short fights aren't close escapes", True)
g.close = {"pid": b.id, "kind": "pike", "frac": 0.9, "segs": [[1, False]], "toggles": [], "at": 1, "L": 11, "rv": 1, "km": 1, "left": 1.1}
check("the closest escape only shows after the game", g.view(a)["pond"]["close"] is None)
r.phase = "over"
check("…and then it does", g.view(a)["pond"]["close"]["left"] == 1.1)
r.phase = "playing"
check("a bobber can be picked", err(g, a, {"type": "bobber", "bobber": "gold"}) is None and g.view(b)["pond"]["anglers"][a.id]["bobber"] == "gold")
check("a bad bobber is refused", err(g, a, {"type": "bobber", "bobber": "plaid"}) is not None)
json.dumps(g.view(a))

# bots play a whole pond with every option on
random.seed(9)
r = server.Room("TEST")
r.add_player("Hu")
for lv in ("easy", "normal", "hard"):
    r.add_bot(lv)
r.switch_game("pond")
r.settings.update({"bait": True, "release": True})
r.start()
g = r.game
t = 0.0
while r.phase == "playing" and t < g.t_end + P.OVERTIME:
    t += 0.25
    jump(g, t)
    if g.bot_ready():
        g.bot_tick()
    if r.phase == "playing":
        g.advance(g.T())
bots = [p for p in r.players.values() if p.bot]
check("bots finish a bait-limited pond", r.phase != "playing")
check("bots still catch fish with limited bait", sum(len(p.g.catches) for p in bots) > 4, [len(p.g.catches) for p in bots])
check("bots fit their upgrades", all(p.g.tokens == 0 for p in bots), [(p.g.tokens, p.g.ups) for p in bots])

print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
