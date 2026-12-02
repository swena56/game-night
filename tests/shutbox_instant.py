"""Shut the Box 📦 Shut it, win it (off by default): shutting the box wins the game at once.

    python3 tests/shutbox_instant.py
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def box(instant):
    r = server.Room("TEST")
    ann, bo = (r.add_player(n) for n in ("Ann", "Bo"))
    r.switch_game("shutbox")
    if instant is not None:
        r.settings["instant"] = instant
    r.start()
    g = r.game
    me = r.players[r.turn]
    me.g.tiles = [4]
    g.dice, g.rolled = [1, 3], True
    return r, g, me


r, g, me = box(None)
g.shut(me, [4])
check("off by default: the game goes on", r.phase == "playing")
r, g, me = box(True)
g.shut(me, [4])
check("on: shutting the box wins at once", r.phase == "over" and r.winner == me.id)

for instant in (False, True):
    r = server.Room("SOLO")
    me = r.add_player("Ann")
    me.unlocked_games = ["shutbox"]
    r.switch_game("shutbox")
    r.settings.update(instant=instant, rounds=3)
    r.start()
    g = r.game
    me.g.tiles = [4]
    g.dice, g.rolled = [1, 3], True
    g.act(me, {"type": "shut", "tiles": [4]})
    check(f"solo instant={instant}: {'wins immediately' if instant else 'continues'}", (r.phase == "over" and r.winner == me.id) if instant else r.phase == "playing")
    check("solo shut recorded once", me.g.scores == [0], me.g.scores)

print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
