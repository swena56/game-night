"""Lucky Letters (#671): once every consonant has been called there's no spinning. The view says so, a player may
pass, and computer players buy, guess or pass: they can't see the answer, so the host turns over a letter when the
turns go round without one.

    python3 tests/lucky_consonants.py
"""
import os
import random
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
r.settings["mode"] = "classic"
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
g.act(p, {"type": "pass"})
check("…so a player may pass", r.turn != p.id and g.stage == "spin", (r.turn, g.stage))

for seed in range(12):
    random.seed(seed)
    r = server.Room("TEST")
    for level in ("easy", "normal", "hard"):
        r.add_player(level.title()).bot = level
    r.switch_game("lucky")
    r.settings["mode"] = "classic"
    r.start()
    g, steps = r.game, 0
    g.called = set(lucky.CONSONANTS)
    while g.stage != "solved" and steps < 80:
        steps += 1
        assert g.stage in ("spin", "vowel"), g.stage   # never the wheel: there's nothing left to call
        g.bot_turn(r.players[r.turn])
    if g.stage != "solved":
        break
check("bots finish such a puzzle without a spin", g.stage == "solved", (seed, g.masked(), g.answer, steps))

print("all ok" if not fails else "FAILED")
sys.exit(1 if fails else 0)
