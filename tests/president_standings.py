"""President (#667): a results card shows during the pause between hands, and the Scum is told what they
handed over and what came back.

    python3 tests/president_standings.py
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
sys.path.insert(0, os.path.join(ROOT, "tests"))
import server  # noqa: E402
import testkit  # noqa: E402
testkit.seasoned_players()
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


room = server.Room("TEST")
ps = [room.add_player(f"P{k}") for k in range(4)]
room.switch_game("president")
room.settings["hands"] = 3
room.start()
g = room.game
ps.sort(key=lambda p: g.seat(p))
g.out_order = [2, 0, 3, 1]
g.end_hand()
t = g.table(ps[0], 0)
st = t.get("standings")
check("a results card between hands", g.stage == "score" and st and len(st["rows"]) == 4, st)
check("…in finishing order, President first, with points", st["rows"][0]["label"].startswith("👑") and ps[2].name in st["rows"][0]["label"] and st["rows"][0]["value"].startswith("+3"), st["rows"][0])
check("…my row is marked", [r["me"] for r in st["rows"]] == [False, True, False, False])
g.on_timeout()   # deal the next hand: the swap
top, low, k = g.swaps[0]
note = g.table(ps[low], low)["note"]
check("the Scum sees what they handed over", g.nm(top) in note and "your best" in note and "Waiting for" in note, note)
g.act(ps[top], {"type": "give", "cards": [c for c in g.hands[top] if c not in g.got[top]][:k]})
for p_ in g.swaps[1:]:
    g.act(ps[p_[0]], {"type": "give", "cards": [c for c in g.hands[p_[0]] if c not in g.got[p_[0]]][:p_[2]]})
check("swaps done, play starts", g.stage == "play")
if room.turn != ps[low].id:
    note = g.table(ps[low], low)["note"]
    check("the Scum sees the whole swap", "you gave" in note and "got back" in note, note)
else:
    check("the Scum leads and sees what came in", "Swapped in" in g.table(ps[low], low)["note"])

print("all ok" if not fails else "FAILED")
sys.exit(1 if fails else 0)
