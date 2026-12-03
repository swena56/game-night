"""Moon Lander ideas #878–#897 (server side): pad edges without spikes (#893), bots detour through a fuel
canister (#891), hops weighed against fuel (#892) and the streak/contract in the view (#897).

    python3 tests/lander_ideas.py
"""
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server  # noqa: E402
from games import lander as L  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


# #893
worst = 0.0
for seed in range(200):
    h, pads, _ = L.make_moon(random.Random(seed))
    for l, r, top, mult in pads:
        if mult == 3:
            continue
        i0, i1 = int(round(l / L.SEG)), int(round(r / L.SEG))
        for d in (1, 2, 3):
            for i in (i0 - d, i1 + d):
                if 0 <= i < L.NPTS:
                    worst = max(worst, abs(h[i] - top) / d)
check("no spike right beside a ×1 or ×2 pad (≤ 2.5 m a step)", worst <= 2.5 + 1e-6, round(worst, 2))

# #891: flying via a canister picks it up
hits = tries = 0
for seed in range(30):
    rng = random.Random(seed)
    h, pads, start = L.make_moon(rng)
    x0 = start[0]
    can = [round(min(L.W - 12, max(12, x0 + rng.uniform(-25, 25))), 2), 0, 1]
    can[1] = round(L.ground(h, can[0]) + 25, 2)
    log = L.autopilot(h, pads, start, 30 * 30, "hard", random.Random(seed), via=(can[0], can[1]))
    res = L.fly(h, pads, start, 30 * 30, log, picks=[can])
    tries += 1
    hits += 0 in res["got"]
check("a bot flying via a canister usually collects it", hits >= tries * 0.6, f"{hits}/{tries}")

# #891 bot_descent keeps the detour only when it lands with more fuel
r = server.Room("MLI")
a = r.add_player("Bot")
a.bot = "hard"
b = r.add_player("Hu")
r.switch_game("lander")
r.start()
g = r.game
a.g.tank = 10 * 30
res = g.bot_descent(a)
check("bot descent still returns a flight", res["how"] in ("land", "crash", "lost"))

# #897 streak + contract in the view
v = g.view(b)["lander"]
check("fliers carry streak and contract", all("streak" in f and "contract" in f for f in v["fliers"]))

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
