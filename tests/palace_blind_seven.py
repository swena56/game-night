"""Palace (#666): under the 🔻 7 rule the pile label says "7 or lower" after a 7, and a blind card that
doesn't go stays on the pile for a moment before its player takes the pile.

    python3 tests/palace_blind_seven.py
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
sys.path.insert(0, os.path.join(ROOT, "tests"))
import server  # noqa: E402
import testkit  # noqa: E402
testkit.seasoned_players()
from games import palace  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def table(seven):
    r = server.Room("TEST")
    ps = [r.add_player(n) for n in ("Ann", "Bo")]
    r.switch_game("palace")
    r.settings["seven"] = seven
    r.start()
    g = r.game
    g.stage = "play"
    g.waiting = set()
    g.after = None
    return r, g, ps


r, g, ps = table(True)
g.pile = ["7H"]
g.flash = None
label = g.view(ps[0])["palace"]["piles"][1]["label"]
check("7 rule: a 7 asks for 7 or lower", "7 or lower" in label and "or higher" not in label, label)
r, g, ps = table(False)
g.pile = ["7H"]
g.flash = None
check("normal: a 7 asks for 7 or higher", "7" in g.view(ps[0])["palace"]["piles"][1]["label"] and "or higher" in g.view(ps[0])["palace"]["piles"][1]["label"])

r, g, ps = table(False)
r.turn = g.seats[0]
i = 0
g.hands[i], g.up[i], g.stock = [], [], []
g.down[i] = ["3C", "4C"]
g.pile = ["KH", "AS"]
g.blind(i, 0)
check("a failed blind card shows on the pile first", g.pile[-1] == "3C" and g.flash == "🙈" and r.turn is None, g.pile)
label = g.view(ps[0])["palace"]["piles"][1]["label"]
check("…with a label saying what happened", "doesn't go" in label, label)
check("…and the turn waits", g.after is not None and r.deadline and abs(r.deadline - __import__("time").time() - palace.BLIND_PAUSE) < 0.3)
g.on_timeout()
check("then the player takes the pile and the card", sorted(g.hands[i]) == sorted(["KH", "AS", "3C"]) and g.pile == [], (g.hands[i], g.pile))

print("all ok" if not fails else "FAILED")
sys.exit(1 if fails else 0)
