"""Lane Night ideas #898–#917 (server side): kickback rebounds (#911), a ball that dies in the channel stops
(#912), hard bots pick a ball for the oil (#913), all due bots bowl in one tick (#914).

    python3 tests/lanes_ideas.py
"""
import math
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server  # noqa: E402
from games import lanes as L  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


# #911: a hard, wide hit on the 10 pin sends it into the kickback; its track comes back in, never past it
bounced = beyond = 0
for start in (-0.3, -0.2, 0.2, 0.3):
    for ang in (0.0, 0.01, -0.01):
        knocked, tr, _ = L.roll(list(range(10)), start, ang, 1.0, 0.0, 12.0)
        for t in tr["pins"]:
            xs = [abs(x) for x, y in t["f"] if y > L.DECK]
            if any(x > L.KICK + 1e-6 for x in xs):
                beyond += 1
            if any(abs(x - L.KICK) < 0.02 for x in xs):
                bounced += 1
check("no pin goes through a kickback", beyond == 0, beyond)
check("some pins bounce off the kickbacks", bounced > 0, bounced)

# #912: a slow ball in the gutter stops in the channel, short of the pit
knocked, tr, gutter = L.roll(list(range(10)), 0.45, 0.12, 0.0, 0.0, 12.0)
end = tr["ball"][-1]
check("a gutter ball", gutter)
check("a ball crawling in the channel stops before the pit", end[1] < L.PIT, end)

# #913
r = server.Room("LNI")
a = r.add_player("Bot"); a.bot = "hard"
b = r.add_player("Bot2"); b.bot = "hard"
r.switch_game("lanes")
r.start()
g = r.game
a.g.oil = 9.0
check("hard bot on a dry lane takes the heavy ball", g.bot_weight(a, "hard") == 2)
a.g.oil = 14.5
check("…and the light one on a slick lane", g.bot_weight(a, "hard") == 0)
check("other bots keep the medium", g.bot_weight(a, "normal") == 1)

# #914: two bots due together both bowl in one tick (time allowing)
now = time.time()
a.bot = b.bot = "easy"          # light planning: both fit in one tick
for p in (a, b):
    p.g.next_at = now - 1
rolls0 = [len(a.g.rolls), len(b.g.rolls)]
g.bot_tick()
if [len(a.g.rolls) - rolls0[0], len(b.g.rolls) - rolls0[1]] != [1, 1]:
    g.bot_tick()                # a long tick hands the rest to the very next one
rolled = [len(a.g.rolls) - rolls0[0], len(b.g.rolls) - rolls0[1]]
check("both due bots bowl by the next tick", rolled == [1, 1], rolled)

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
