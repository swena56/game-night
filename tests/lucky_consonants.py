"""Lucky Letters (#671): once every consonant has been called there's no spinning (the view says so, and
bots solve instead).

    python3 tests/lucky_consonants.py
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
sys.path.insert(0, os.path.join(ROOT, "tests"))
import server  # noqa: E402
import testkit  # noqa: E402
testkit.seasoned_players()
from games import lucky  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


r = server.Room("TEST")
ann, bo = r.add_player("Ann"), r.add_player("Bo")
r.switch_game("lucky")
r.start()
g = r.game
p = r.players[r.turn]
check("consonants left at the start", g.view(p)["lucky"]["consLeft"] is True)
g.stage = "spin"
g.called = set(lucky.CONSONANTS)
check("the view says none are left", g.view(p)["lucky"]["consLeft"] is False)
try:
    g.act(p, {"type": "spin"})
    check("spinning is refused", False)
except GameError as e:
    check("spinning is refused", "consonant" in str(e), str(e))
p.bot = "easy"
before = r.phase, g.round
g.bot_turn(p)
check("a bot solves instead of spinning", g.stage in ("solved",) or r.phase == "over" or g.round != before[1], (g.stage, r.phase))

print("all ok" if not fails else "FAILED")
sys.exit(1 if fails else 0)
