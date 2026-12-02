"""#563 Night Watch: when the thief leaves an everyone-is-thief match, the leaver is not put into the next heist.

    python3 tests/nightwatch_leave.py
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


def table(n, seed=1):
    random.seed(seed)
    r = server.Room("TEST")
    for x in ("Ann", "Bo", "Cy")[:n]:
        r.add_player(x)
    r.switch_game("nightwatch")
    r.start()
    return r, r.game


# two players: the first thief leaves -> one player left, the match ends (no heist with a ghost guard)
r, g = table(2)
thief = g.thief
other = next(i for i in g.seats if i != thief)
r.leave(r.players[thief])
check("match ends when only one player is left", r.phase == "over", r.phase)
check("the leaver isn't on the map", thief not in getattr(g, "gpos", {}), g.gpos)

# three players: the first thief leaves -> the next heist has the two still here, leaver not a guard
r, g = table(3)
thief = g.thief
r.leave(r.players[thief])
check("next heist starts", r.phase != "over" and g.heist_no == 2, (r.phase, g.heist_no))
check("leaver is neither thief nor guard", g.thief != thief and thief not in g.guards and thief not in g.gpos,
      (g.thief, g.guards))
check("everyone in the heist is still here", all(i in r.players for i in [g.thief] + g.guards))

# a guard leaves mid-heist: the heist carries on without them
r, g = table(3)
guard = g.guards[0]
r.leave(r.players[guard])
check("guard leaving keeps the heist", g.heist_no == 1 and guard not in g.guards and r.phase != "over")

print("all ok" if not fails else "FAILED")
sys.exit(1 if fails else 0)
