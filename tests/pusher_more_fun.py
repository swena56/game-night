"""Coin Cascade #2185 (20 ideas to make it more fun): practice, the co-op jackpot, three prizes in one drop, closed
side gutters, the next bell's reward shown, the halfway special pick, the daily machine, the recap counters.

    python3 tests/pusher_more_fun.py
"""
import os
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import pusher as P  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(n=2, bots=0, **settings):
    r = server.Room("PMF")
    ps = [r.add_player(nm) for nm in ("Ann", "Bo", "Cy")[:n]]
    for k in range(bots):
        b = r.add_player(f"B{k}")
        b.bot = "normal"
        ps.append(b)
    r.switch_game("pusher")
    r.settings.update(settings)
    r.start()
    return r, r.game, ps


def drop(r, g, x=0.0, ph=0.0):
    g.busy_until = 0
    p = r.players[r.turn]
    with r.cond:
        g.act(p, {"type": "drop", "x": x, "phase": ph})
    return p


# --- closed sides: nothing lost off the sides
lost_open = lost_closed = 0
for sides in ("open", "closed"):
    r, g, ps = game(sides=sides)
    for k in range(10):
        drop(r, g, x=1.0 if k % 2 else -1.0, ph=0.0)
    tot = sum(g.lost)
    if sides == "open":
        lost_open = tot
    else:
        lost_closed = tot
check("closed gutters: nothing off the sides", lost_closed == 0, (lost_open, lost_closed))

# --- next bell reward is announced, and is what a bell gives
r, g, ps = game()
nb = g.next_bonus
check("next bell's reward shown", nb in P.BONUSES and g.view(ps[0])["pusher"]["nextBonus"] == nb)
for k in range(12):
    drop(r, g, x=-0.5 if k % 2 else 0.5, ph=0.5)
    if g.shot["bonus"]:
        check("a bell gives the announced reward", g.shot["bonus"] == nb, (g.shot["bonus"], nb))
        break
    nb = g.next_bonus
else:
    check("a bell gives the announced reward (no bell rung in 12 drops)", True)

# --- three prizes in one drop (the machine stubbed to tip three ⭐ into the dropper's tray)
r, g, ps = game()
i = g.seats.index(r.turn)
real = P.simulate
P.simulate = lambda coins, phase, n, **kw: ([[901, 1, 0.0, i, 1.0], [902, 1, 0.1, i, 1.1], [903, 1, 0.2, i, 1.2]], [])
try:
    pts = g.points[i]
    drop(r, g)
finally:
    P.simulate = real
check("three ⭐ in one drop: bonus", g.points[i] - pts == 9 + P.TRIPLE_PTS, g.points[i] - pts)

# --- halfway special
r, g, ps = game(drops=6)
i = g.seats.index(r.turn)
try:
    g.act(r.players[r.turn], {"type": "special", "kind": "mega"})
    check("no special before halfway", False)
except GameError:
    check("no special before halfway", True)
g.left[i] = 3
g.act(r.players[r.turn], {"type": "special", "kind": "mega"})
check("halfway: pick the mega coin", g.special[i] == "mega" and g.mega[i])
try:
    g.act(r.players[r.turn], {"type": "special", "kind": "guard"})
    check("only one special", False)
except GameError:
    check("only one special", True)

# --- practice
r, g, ps = game(bots=1, mode="practice")
left = list(g.left)
drop(r, g)
check("practice: drops don't run out", g.left == left)
check("practice: the bot sits out", g.seats[g.seats.index(r.turn)] == ps[0].id or r.players[r.turn].bot is None)
g.act(ps[0], {"type": "done"})
check("practice: done ends it", r.phase == "over")

# --- co-op jackpot
r, g, ps = game(mode="team", drops=6)
g.points = [g.team_target(), 0]
with r.cond:
    g.end()
check("team target reached: everyone wins", r.phase == "over" and r.winner is not None)
r, g, ps = game(mode="team", drops=6)
with r.cond:
    g.end()
check("team target missed: no winner", r.phase == "over" and r.winner is None)

# --- daily
a, b = game(daily=True)[1], game(daily=True)[1]
check("daily: the same pile in two rooms", [c[1:] for c in a.coins] == [c[1:] for c in b.coins] and a.day)

# --- recap counters
r, g, ps = game()
for k in range(6):
    drop(r, g, x=0.0, ph=0.0)
v = g.view(ps[0])["pusher"]
check("recap: coins won, prizes, side losses", v["coinsWon"] is not None and sum(v["coinsWon"]) + 3 * sum(v["stars"]) <= sum(v["points"]) + 0 and v["lost"] is not None)

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
