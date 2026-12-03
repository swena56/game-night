"""Sky Drift ideas #858–#877 (server side): streaks + timer in the view (#869, #874), pennants out of corners
(#870), storm throws land clear of the storm (#871), bots value streak-finishing and drafting moves (#872) and
burn freely on the last turn (#873).

    python3 tests/drift_ideas.py
"""
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server  # noqa: E402
from games import drift as D  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def room(n=2, **st):
    r = server.Room("SKY")
    ps = [r.add_player(f"P{k}") for k in range(n)]
    r.switch_game("drift")
    r.settings.update(st)
    r.start()
    return r, r.game, ps


r, g, (a, b) = room(timer=30)
v = g.view(a)["drift"]
check("view has streaks and the timer", v["streaks"] == {a.id: 0, b.id: 0} and v["timer"] == 30 and v["streakEvery"] == 3)

# #870 corners
corner_hits = 0
for seed in range(30):
    r2, g2, _ = room(size="cosy")
    g2.rng = random.Random(seed)
    for _ in range(40):
        g2.pennants = g2.pennants[1:]
        g2.place_pennant()
        x, y = g2.pennants[-1]
        if min(x, g2.w - 1 - x) <= 1 and min(y, g2.h - 1 - y) <= 1:
            corner_hits += 1
check("pennants never spawn in a corner", corner_hits == 0, corner_hits)

# #871 storm throws
bad = flung = 0
for seed in range(60):
    r3, g3, (p, q) = room()
    g3.rng = random.Random(seed)
    g3.storm = {"x": 5, "y": 5, "d": 0}
    g3.pennants = [[0, 0]]
    g3.pos[p.id] = [6, 5, 0]       # where the storm is about to go
    g3.pos[q.id] = [0, g3.h - 1, 0]
    g3.winds = [(0, 0)] * 4
    g3.choices = {p.id: ("hold", False), q.id: ("hold", False)}
    g3.rng.random = lambda: 0.9     # the storm keeps going straight
    g3.resolve()
    if p.id in (g3.last or {}).get("flung", {}):
        flung += 1
        st = g3.storm
        if D.dist(g3.pos[p.id], (st["x"], st["y"])) < 2:
            bad += 1
check("a thrown balloon lands clear of the storm", bad == 0 and flung > 20, (bad, flung))

# #872 streak-finishing pennant worth more for a bot
r4, g4, (p, q) = room()
p.bot = "normal"
g4.streaks = {p.id: 2}
bonus = g4.burn_bonus(p.id, [[0, 0, 0], [1, 0, 0]], [[1, 0]], True)
g4.streaks = {p.id: 0}
plain = g4.burn_bonus(p.id, [[0, 0, 0], [1, 0, 0]], [[1, 0]], True)
check("finishing a streak is worth extra", bonus > plain, (bonus, plain))
x, y, z = g4.pos[q.id]
end = g4.path(x, y, z, "hold", False, g4.winds)[-1]
check("ending where a rival holds (a draft) is worth extra", g4.burn_bonus(p.id, [[0, 0, 0], end], [], False) >= 1.0)

# #873 last turn: a bot burns when the burn is only worth a little
r5, g5, (p, q) = room()
p.bot = "hard"
g5.turn_no = g5.turns
g5.pos[p.id] = [2, 4, 0]
g5.winds = [(0, 1)] * 4
g5.pennants = [[4, 4]]           # one more cell east (the burn) reaches it... and REACH 1 also counts
g5.pennants = [[5, 4]]
g5.storm = None
ch, burn = g5.bot_choice(p)
check("on the last turn a bot burns to reach a pennant", burn is True, (ch, burn))

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
