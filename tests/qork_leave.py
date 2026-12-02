"""#605 Qork: a Corker leaving (and being removed from the room) doesn't crash the next round, and the cup
keeps passing round the table in seat order among those left; games with a leaver run to the end.

    python3 tests/qork_leave.py
"""
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print("ok  " if ok else "FAIL", name, detail)
    if not ok:
        fails.append(name)


def table(n=4, seed=1):
    random.seed(seed)
    r = server.Room("TEST")
    ps = [r.add_player(x) for x in ("Ann", "Bo", "Cy", "Di")[:n]]
    r.switch_game("qork")
    r.start()
    return r, r.game


# no one leaves: the cup goes round in seat order
r, g = table()
cups = [g.cupper]
for _ in range(5):
    g.new_round()
    cups.append(g.cupper)
check("cup rotates in seat order", cups == (g.seats * 2)[:6], "")

# three players, a Corker leaves, the next round starts
r, g = table(3)
corker = next(i for i in g.seats if i != g.cupper)
try:
    r.leave(r.players[corker])
    g.new_round()
    ok = True
except Exception as e:  # noqa: BLE001
    ok = False
    print("   ", type(e).__name__, e)
check("next round after a Corker leaves", ok)
check("the departed never holds the cup", g.cupper != corker and g.cupper in r.players)

# four players: the cup carries on to the next one still here, nobody skipped or doubled
r, g = table(4)
a, b, c, d = g.seats
check("round 1: first seat holds the cup", g.cupper == a)
r.leave(r.players[b])  # the next Cupper in line leaves
seq = []
for _ in range(4):
    g.new_round()
    seq.append(g.cupper)
check("cup skips the leaver and keeps the order", seq == [c, d, a, c], str(seq == [c, d, a, c]))

# whole games with someone leaving at a random moment finish
done = 0
for seed in range(10):
    r, g = table(3 + seed % 2, seed)
    rng = random.Random(seed)
    when = rng.randrange(1, 60)
    try:
        for step in range(4000):
            if r.phase != "playing":
                break
            if step == when:
                r.leave(r.players[rng.choice([q.id for q in r.contenders()])])
                continue
            g.on_timeout()
        done += r.phase != "playing"
    except Exception as e:  # noqa: BLE001
        print("    seed", seed, type(e).__name__, e)
check("games with a leaver all finish", done == 10, f"{done}/10")

print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
