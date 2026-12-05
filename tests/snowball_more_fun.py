"""Snowball Scramble #2176 (20 ideas to make it more fun): the practice range, the Frozen Creek, the safety moment
after a snow-in, assists and dodges, the refill heap, the next gift shown early, forts that stay down, overtime.

    python3 tests/snowball_more_fun.py
"""
import math
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import snowball as SB  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def fresh(n=2, bots=0, **st):
    r = server.Room("SMF")
    ps = [r.add_player(x) for x in ("Ann", "Bo", "Cy", "Di")[:n]]
    for k in range(bots):
        b = r.add_player(f"B{k}")
        b.bot = "hard"
        ps.append(b)
    r.switch_game("snowball")
    r.settings.update({"map": "meadow", **st})
    r.start()
    g = r.game
    t = g.go_at + 0.01
    with r.cond:
        g.frame(t)
    return r, g, ps, t


def run(g, t0, secs):
    t = t0
    with g.room.cond:
        for _ in range(int(secs * 60)):
            t += 1 / 60
            g.frame(t)
            if g.room.phase != "playing":
                break
    return t


def place(k, x, y):
    k.x, k.y, k.vx, k.vy, k.sx, k.sy = x, y, 0.0, 0.0, 0.0, 0.0


# --- creek map
r, g, ps, t = fresh(map="creek")
check("creek: an icy stream across the middle", g.ice and g.ice[2] > 8 and g.on_ice(5, 0) and not g.on_ice(0, 2))

# --- practice range: bots never throw
def count_bot_throws(g, t):
    throws = []
    throw = g.throw
    def record_throw(i, *args, **kwargs):
        result = throw(i, *args, **kwargs)
        if result and i != 0:
            throws.append(i)
        return result
    g.throw = record_throw
    run(g, t, 8)
    return throws

r, g, ps, t = fresh(1, bots=2, foes="practice")
check("practice: no bot throws", not count_bot_throws(g, t))
r, g, ps, t = fresh(1, bots=2)
check("normal: bots do throw", bool(count_bot_throws(g, t)))

# --- safety after a snow-in
r, g, ps, t = fresh(2)
A, B = g.kids
place(A, -3, 0); place(B, 3, 0)
B.frozen_until = t - 0.5   # thawed half a second ago
g.balls.append([A.x, A.y, B.x, B.y, t - 0.5, t + 0.01, False, 0, -1, 999, 0])
t = run(g, t, 0.1)
check("just thawed: a hit doesn't count", B.pips == 0)
B.frozen_until = t - 5
g.balls.append([A.x, A.y, B.x, B.y, t - 0.5, t + 0.01, False, 0, -1, 998, 0])
t = run(g, t, 0.1)
check("later: it does", B.pips == 1)

# --- assists
r, g, ps, t = fresh(3)
A, B, C = g.kids
place(A, -3, 0); place(B, 3, 0); place(C, 0, 3)
g.hit(1, 2, 1, t)        # Cy hits Bo
g.hit(1, 0, 2, t + 0.5)  # Ann finishes Bo off
check("assist: Cy gets one, Ann the point", C.assists == 1 and A.points == 1 and A.assists == 0, (C.assists, A.points))
g.hit(1, 2, 1, t + 1)
g.hit(1, 0, 2, t + 1 + SB.ASSIST_T + 1)
check("no assist for an old hit", C.assists == 1)

# --- dodges
r, g, ps, t = fresh(2)
A, B = g.kids
place(A, -3, 0); place(B, 3, 0)
g.balls.append([A.x, A.y, B.x + 1.6, B.y, t - 0.5, t + 0.01, False, 0, -1, 997, 0])
t = run(g, t, 0.1)
check("a close miss is a dodge", B.dodges == 1 and B.pips == 0, (B.dodges, B.pips))

# --- refill heap
r, g, ps, t = fresh(2)
A = g.kids[0]
place(A, g.heap[0], g.heap[1])
A.ammo, A.reload_at = 0, t + 99
t = run(g, t, 1.0)
check("the heap refills fast", A.ammo == SB.AMMO, A.ammo)
r, g, ps, t = fresh(2, extras=False)
check("no heap in classic", g.heap is None)

# --- gift preview
r, g, ps, t = fresh(2)
t = run(g, t, SB.GIFT_FIRST - SB.GIFT_WARN + 0.3)
st = g.state(t)
check("the next gift shows before it lands", "gn" in st and st["gn"][2] > 0, st.get("gn"))
spot = tuple(st["gn"][:2]) if "gn" in st else None
t = run(g, t, SB.GIFT_WARN)
check("...and lands there", spot and any((gg[1], gg[2]) == spot for gg in g.gifts), (spot, g.gifts))

# --- forts stay down
r, g, ps, t = fresh(2, regrow=False)
g.forts[0], g.fort_down[0] = 0, t - SB.FORT_REGROW - 5
t = run(g, t, 0.5)
check("forts stay down", g.forts[0] == 0)
r, g, ps, t = fresh(2)
for k in g.kids:
    place(k, 9, 6)
g.forts[0], g.fort_down[0] = 0, t - SB.FORT_REGROW - 5
t = run(g, t, 0.5)
check("by default they grow back", g.forts[0] == SB.FORT_HP)

# --- overtime
r, g, ps, t = fresh(2)
g.end_at = t + 0.05
t = run(g, t, 0.3)
check("level at the bell: overtime", g.overtime and r.phase == "playing" and g.end_at > t)
g.kids[0].points += 1
t = run(g, t, 0.1)
check("next point wins", r.phase == "over" and r.winner == ps[0].id)
r, g, ps, t = fresh(2)
g.kids[1].points = 2
g.end_at = t + 0.05
t = run(g, t, 0.3)
check("not level: no overtime", r.phase == "over" and not g.overtime)

# --- state rows and a whole bot game with the new bits
st = g.state(t)
check("kid rows carry hits/assists/dodges", len(st["k"][0]) >= 22)
r, g, ps, t = fresh(0, bots=4, map="creek", teams=True)
err = None
try:
    t = run(g, t, 125)
except Exception as e:  # noqa: BLE001
    err = repr(e)
check("bots finish a team game on the creek", err is None and r.phase == "over", err or r.phase)

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
