"""Word Ladder #2423: 💡 and 🔎 still cost points when the ladder isn't finished (never below zero).

    python3 tests/ladder_help_cost.py
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import ladder  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


r = server.Room("TEST")
ann, bo = (r.add_player(n) for n in ("Ann", "Bo"))
r.switch_game("ladder")
r.settings["assist"] = "on"
r.start()
g = r.game
ann.g.score, bo.g.score = 10, 1
g.act(ann, {"type": "peek"})
g.act(ann, {"type": "hint"})
g.act(bo, {"type": "hint"})
if g.paths[ann.id][-1] == g.target or g.paths[bo.id][-1] == g.target:
    print("skip: a hint finished the ladder")
else:
    g.reveal()
    check("unfinished climber pays for hint + peek", ann.g.score == 10 - ladder.HINT - ladder.PEEK, ann.g.score)
    check("round result shows the charge", g.gained[ann.id] == -(ladder.HINT + ladder.PEEK), g.gained[ann.id])
    check("charge stops at zero", bo.g.score == 0 and g.gained[bo.id] == -1, (bo.g.score, g.gained[bo.id]))
# #2288 practice: untimed, nothing scores, help is free, and it records apart
def practice_check():
    import server as _s
    r = _s.Room("PRAC")
    a = r.add_player("Ann")
    r.switch_game("ladder")
    r.change_settings(a, {"practice": True})
    r.start()
    g = r.game
    assert g.end - g.t0 > 600, "practice has no real clock"
    g.act(a, {"type": "hint"})
    while r.phase == "playing" and g.stage == "climb" and a.id not in g.done:
        g.act(a, {"type": "hint"})
    assert a.g.score == 0 and g.gained.get(a.id, 0) == 0, (a.g.score, g.gained)
    assert g.view(a)["ladder"]["practice"] is True
    print("practice ok")


practice_check()

sys.exit(1 if fails else 0)

