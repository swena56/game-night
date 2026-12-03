"""Backgammon match play (#657): a finished game holds its board for a few seconds before the next opening roll,
nobody can act meanwhile, bots wait too, and the clock then starts game 2.

    python3 tests/backgammon_between.py
"""
import os
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import backgammon as bg  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


r = server.Room("TEST")
ann, bo = (r.add_player(n) for n in ("Ann", "Bo"))
r.switch_game("backgammon")
r.settings["match"] = 3
r.start()
g = r.game
board = list(g.pos)
g.win(bg.WHITE, dropped=True)   # 1 point: a plain bear-off here would be a 3-point backgammon
check("game 1 scored, match goes on", r.phase == "playing" and g.points[bg.WHITE] >= 1 and g.game_no == 1)
check("the finished board stays up", list(g.pos) == board)
check("nobody's turn during the pause", r.turn is None and not g.bot_ready())
v = g.view(ann)["backgammon"]
check("the view counts down to the next game", 0 < v["between"] <= bg.BETWEEN_SECS, v["between"])
try:
    g.act(ann, {"type": "roll"})
    check("no rolling during the pause", False)
except GameError:
    check("no rolling during the pause", True)
check("the pause ends on the room clock", r.deadline and r.deadline - time.time() <= bg.BETWEEN_SECS + 0.1)
g.on_timeout()
check("then game 2 starts with an opening roll", g.game_no == 2 and r.turn in (ann.id, bo.id) and g.rolled and g.view(ann)["backgammon"]["between"] == 0)

print("all ok" if not fails else "FAILED")
sys.exit(1 if fails else 0)
