"""Sky Drop #2164 (20 ideas to make it more fun): risky twin rings, the wind tunnel, the blade gate, charms, final
gates, slalom bonus, boost recovery, no-mines, practice, daily course, relay, photo finish, breakdown.

    python3 tests/skydrop_more_fun.py
"""
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import skydrop as M  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []
CLOCK = [2_000_000.0]
M.time.time = lambda: CLOCK[0]


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(n=2, **st):
    r = server.Room("SDT")
    ps = [r.add_player(nm) for nm in ("Ann", "Bo", "Cy", "Di")[:n]]
    r.switch_game("skydrop")
    r.settings.update(st)
    CLOCK[0] += 1000
    r.start()
    r.push_fast = lambda d: None
    return r, r.game, ps


def tick(g, secs, step=1 / 60, each=None):
    end = CLOCK[0] + secs
    while CLOCK[0] < end and g.room.phase == "playing":
        CLOCK[0] += step
        g.frame(CLOCK[0])
        if each:
            each()


r, g, ps = game(level=3)
check("risky twin rings on the course", len(g.alts) >= 4 and all(a[3] == M.ALT_MULT for a in g.alts))
check("charms hang between rings", any(c[3] == 2 for c in g.coins))
check("one wind tunnel", len(g.tunnels) == 1 and g.tunnels[0][1] - g.tunnels[0][0] == M.TUNNEL_LEN)
check("three final gates before the finish", len(g.finals) == 3)
x0 = g.hazard_position(100, 0, 0, M.BLADE_KINDS[0], 0, g.race_started)
x1 = g.hazard_position(100, 0, 0, M.BLADE_KINDS[0], 0, g.race_started + 1)
check("a blade turns round its centre", abs(x0[0] - x1[0]) > 0.1 and abs(abs(complex(*x0)) - 1.75) < 0.6)

tick(g, M.INTRO + 0.1)
f = g.flyers[0]
# fly through the first risky ring
alt = g.alts[0]
ri = alt[4]
d = g.rings[ri][0]
f.depth, f.x, f.z = d - 0.5, alt[1], alt[2]
f.combo = 3
tick(g, 0.1, each=lambda: setattr(f, "x", alt[1]) or setattr(f, "z", alt[2]))
check("a risky ring counts, keeps the combo and pays double", f.alts == 1 and f.combo == 4, (f.alts, f.combo))
# a charm saves the combo once
nxt = next(rr for rr in g.rings if rr[0] > f.depth + 2)
f.charm = 1
g.hazards = []
f.x, f.z = (nxt[1] + 4.5 if nxt[1] < 0 else nxt[1] - 4.5), nxt[2] + 3
g.alts = [a for a in g.alts if g.rings[a[4]][0] != nxt[0]]
c0 = f.combo
tick(g, (nxt[0] - f.depth) / 12.5 + 0.1, each=lambda: (setattr(f, "sx", 0), setattr(f, "sz", 0)))
check("🔰 the charm keeps the combo through a miss", f.charm == 0 and f.combo == c0, (f.charm, f.combo, c0))
# boost recovery
f.stun_until = CLOCK[0] + 2
b0 = f.boosts = 2
g.on_input(ps[0], {"boost": True})
check("a boost while stunned shakes it off", f.stun_until <= CLOCK[0] and f.boosts == b0 - 1 and f.recovers == 1)
# slalom: rings alternating sides
f.sides = [1, -1, 1]
nxt = next(rr for rr in g.rings if rr[0] > f.depth + 2)
side = -1
g.rings[g.rings.index(nxt)][1] = -3.0
f.score0 = f.score
tgt = g.rings[g.rings.index(nxt)]
tick(g, (tgt[0] - f.depth) / 12.5 + 0.1, each=lambda: (setattr(f, "x", tgt[1]), setattr(f, "z", tgt[2])))
check("four rings on alternating sides: slalom bonus", f.slaloms == 1, (f.slaloms, f.sides))
# final gate
fd, gx, gz, gp = g.finals[1]
f.depth, f.x, f.z = fd - 0.3, gx, gz
s0 = f.score
tick(g, 0.1, each=lambda: (setattr(f, "x", gx), setattr(f, "z", gz)))
check("a final bonus gate pays", f.finals == gp and f.score >= s0 + gp)

r, g, ps = game(hazards="nomines", level=3)
check("no-mines: no mines on the course", not any(h[3] == 3 for h in g.hazards))
r, g, ps = game(mode="practice")
check("practice: no hazards and bigger rings", not g.hazards and g.ring_r > M.LEVELS[1]["ring_r"])
r1, g1, _ = game(daily=True)
r2, g2, _ = game(daily=True)
check("the daily course is the same in every room", g1.rings == g2.rings and g1.seed == g2.seed)

# relay with 4: the second half waits, takes over at halfway
r, g, ps = game(n=4, mode="relay")
check("relay: two teams, partners wait at halfway", g.relay() and g.flyers[2].wait and g.flyers[2].depth == M.RELAY_HALF)
try:
    g.on_input(ps[2], {"sx": 1})
    check("a waiting partner can't steer yet", False)
except GameError:
    check("a waiting partner can't steer yet", True)
tick(g, M.INTRO + 0.1)
g.flyers[0].depth = M.RELAY_HALF - 0.2
tick(g, 0.1)
check("the handover starts the partner", g.flyers[0].done_at and not g.flyers[2].wait)

# a whole run with bots: breakdown + photo finish data
r = server.Room("SDB")
r.add_player("Hu")
for lv in ("hard", "hard", "normal"):
    r.add_bot(lv)
r.switch_game("skydrop")
r.settings.update(level=3)
CLOCK[0] += 1000
r.start()
r.push_fast = lambda d: None
g = r.game
r.players[g.seats[0]].bot = "hard"
tick(g, 120, step=1 / 30)
v = g.fast_view(CLOCK[0])
check("the results carry a breakdown for everyone", g.stage == "results" and v["breakdown"] and all("finish" in b for b in v["breakdown"]), g.stage)
check("scoring categories reconcile with every diver's final score",
      all(sum(b["points"].values()) == b["score"]
          and b["points"].get("coins", 0) == b["coins"] * M.COIN_PTS
          and b["points"].get("gems", 0) == b["gems"] * M.GEM_PTS
          and b["points"].get("grazes", 0) == b["grazes"] * M.GRAZE_PTS
          and b["points"].get("slalom", 0) == b["slaloms"] * M.SLALOM_PTS
          and b["points"].get("finish", 0) == b["finish"] for b in v["breakdown"]))
check("photo finish data is well formed (when it was close)", g.photo is None or (len(g.photo["tracks"]) == 2 and g.photo["gap"] < 3))

r, g, _ = game()
g.stage = "race"
for i, f in enumerate(g.flyers):
    f.depth, f.done_at = M.LENGTH, CLOCK[0] - 1 + i * 0.6
    f.track = [[650, i, 0, CLOCK[0] - 4], [680, i, 0, CLOCK[0] - 2], [720, i, 0, f.done_at]]
g.finished = [0, 1]
g.end_run(CLOCK[0])
check("close finish records both final approaches", g.photo is not None and g.photo["who"] == [0, 1]
      and abs(g.photo["gap"] - 0.6) < 0.001 and all(len(track) == 2 for track in g.photo["tracks"]))

# Score floors and saves created before the breakdown was introduced.
f = M.Flyer(0)
f.score = 5
f.add_score("hits", -M.MINE_PTS)
check("penalties record only points actually lost", f.score == 0 and f.score_breakdown() == {"earlier": 5, "hits": -5})
f.add_score("coins", M.COIN_PTS)
check("older score balance remains reconciled", sum(f.score_breakdown().values()) == f.score == M.COIN_PTS)

rotor_found = False
for seed in range(10):
    _, course, _ = game(level=5)
    course.rng = random.Random(seed)
    course.run = 0
    course.new_run(CLOCK[0])
    groups = {}
    for h in course.hazards:
        if h[3] in M.BLADE_KINDS:
            groups.setdefault((h[0], h[4]), set()).add(h[3])
    rotor_found |= any(kinds == set(M.BLADE_KINDS) for kinds in groups.values())
check("generated courses include a complete rotating gate", rotor_found)
print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
