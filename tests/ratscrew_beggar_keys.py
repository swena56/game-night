"""Egyptian Ratscrew (#668): Beggar My Neighbour (no slaps) only pauses a beat after a flip; in slap games the
centre pile is tappable and Space slaps (Space flips on your turn in Beggar).

    python3 tests/ratscrew_beggar_keys.py
"""
import os
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
sys.path.insert(0, os.path.join(ROOT, "tests"))
import server  # noqa: E402
import testkit  # noqa: E402
testkit.seasoned_players()
from games import ratscrew  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def table(variant):
    r = server.Room("TEST")
    ps = [r.add_player(n) for n in ("Ann", "Bo")]
    r.switch_game("ratscrew")
    r.settings["variant"] = variant
    r.start()
    return r, r.game, ps


r, g, ps = table("beggar")
p = r.players[r.turn]
i = g.seat(p)
check("Beggar: Space flips on your turn", g.view(p)["ratscrew"].get("keys") == {" ": {"type": "flip"}})
g.piles[i].insert(0, "5H")
g.act(p, {"type": "flip"})
check("Beggar: only a short beat after a plain flip", r.deadline - time.time() <= ratscrew.BEGGAR_BEAT + 0.05, r.deadline - time.time())
check("Beggar: no slap target on the pile", "act" not in g.view(ps[0])["ratscrew"]["piles"][1])

r, g, ps = table("ratscrew")
p = r.players[r.turn]
i = g.seat(p)
g.piles[i].insert(0, "5H")
g.act(p, {"type": "flip"})
check("Ratscrew keeps the full slap window", abs(r.deadline - time.time() - ratscrew.WINDOW) < 0.1)
t = g.view(ps[0])["ratscrew"]
centre = next(pl for pl in t["piles"] if not pl.get("corner"))
check("the centre pile slaps when tapped", centre.get("act") == {"type": "slap"})
check("Space slaps", t.get("keys") == {" ": {"type": "slap"}})

print("all ok" if not fails else "FAILED")
sys.exit(1 if fails else 0)
