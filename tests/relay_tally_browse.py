"""Scribble Relay (#672): a finished chain holds its hearts for a moment before the next one, and after the
game every chain (with its votes) is in the view to browse and save.

    python3 tests/relay_tally_browse.py
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
sys.path.insert(0, os.path.join(ROOT, "tests"))
import server  # noqa: E402
import testkit  # noqa: E402
testkit.seasoned_players()
from games import relay  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


r = server.Room("TEST")
ps = [r.add_player(n) for n in ("Ann", "Bo", "Cy")]
r.switch_game("relay")
r.start()
g = r.game
for _ in range(20):   # everyone's entries filled in by the clock
    if g.stage() != "play":
        break
    g.on_timeout()
check("the show starts", g.stage() == "show" and g.show == 0, g.stage())
for p in ps:
    chain = g.chains[g.show]
    i = next(k for k, e in enumerate(chain) if e["by"] != p.id)
    g.act(p, {"type": "vote", "i": i})
check("after the last vote, the chain holds with its hearts", g.tallying and g.show == 0 and g.view(ps[0])["relay"]["tally"])
try:
    g.act(ps[0], {"type": "vote", "i": 0})
    check("no votes during the tally pause", False)
except Exception:
    check("no votes during the tally pause", True)
g.on_timeout()
check("then the next chain comes up", not g.tallying and g.show == 1)
for _ in range(10):
    if r.phase != "playing":
        break
    g.on_timeout()
check("the game ends", r.phase == "over")
v = g.view(ps[0])["relay"]
check("every chain is in the final view", len(v.get("all", [])) == len(g.chains) and all(c["chain"] for c in v["all"]))
check("…with the first chain's votes", sum(v["all"][0]["tally"].values()) == 3, v["all"][0]["tally"])

print("all ok" if not fails else "FAILED")
sys.exit(1 if fails else 0)
