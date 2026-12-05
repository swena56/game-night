"""Spire Siege feedback #2443 (flat well, no powers by default) and #2022/#2032/#2033/#2034/#2037."""
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import spire as Sp  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(n=2, seed=3, **st):
    r = server.Room(f"SPF{seed}")
    ps = [r.add_player(nm) for nm in ("Ann", "Bo", "Cy")[:n]]
    r.switch_game("spire")
    r.settings.update(st)
    r.rng = random.Random(seed)
    r.start()
    r.push_fast = lambda d: None
    return r, r.game, ps


# #2443 defaults
sch = Sp.Spire.settings_schema
check("board defaults to the flat well", sch["board"][2] == "flat")
check("power cells default to off", sch["powers"][2] is False)
r, g, (a, b) = game()
v = g.view(a)["spire"]
check("a new room plays flat with no powers", v["flat"] is True and v["powers"] is False)

# #2022 two shields in one clear give two shields; two surges send double the time
r, g, (a, b) = game()
g.act(a, {"type": "clear", "rings": 1, "combo": 0, "powers": ["surge", "surge"]})
ev = [e for e in b.g.events if e["kind"] == "surge"]
check("two surges add up", ev and ev[-1]["secs"] == 2 * Sp.SURGE_SECS, ev)

t = Sp.Tower(random.Random(1))
for x in range(Sp.W):
    t.grid[0][x] = "2" if x in (3, 7) else "h"
lines, powers = t.clear(t.grid)
check("clear reports both shield cells", powers.count("shield") == 2)

# #2037 a blast sets off the power cells in the rows it removes
t = Sp.Tower(random.Random(1))
t.grid[0][4] = "2"
t.grid[1][5] = "1"
t.grid[2][0] = "h"
got = t.blast()
check("blast returns the cells it removed", sorted(got) == ["shield", "surge"], got)
check("blast drops the rows above", t.grid[0][0] == "h")

# #2033 junk tops out on the same line as a locked piece (row H)
t = Sp.Tower(random.Random(1))
t.grid[Sp.H - 1][0] = "h"
t.add_junk(1)
check("junk pushing a block past row H knocks out", t.dead)
t = Sp.Tower(random.Random(1))
t.grid[Sp.H - 3][0] = "h"
t.add_junk(1)
check("junk below the top line is fine", not t.dead)

# #2034 seeded: two bot games from the same seed play the same
def run(seed):
    r = server.Room("SEED")
    p = r.add_player("Ann")
    r.switch_game("spire")
    r.add_bot("hard")
    real = server.random.Random
    server.random.Random = lambda *a: real(seed)   # the room hands start() a fresh Random(): seed it here
    try:
        r.start()
    finally:
        server.random.Random = real
    r.push_fast = lambda d: None
    g = r.game
    bots = [o for o in r.contenders() if o.bot]
    if not bots:
        return None
    o = bots[0]
    for i in range(30):
        if o.eliminated:
            break
        g.bot_step(o, g.t0 + i)
    return o.g.rows


x, y = run(7), run(7)
check("bot play is reproducible from the room seed", x is not None and x == y)

print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
