"""Untimed puzzle races and chords beside exploded mines (#617, #615)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server


def room_for(gid):
    room = server.Room("TEST")
    player = room.add_player("A")
    player.unlocked_games = [gid]
    room.switch_game(gid)
    room.settings["secs"] = 0
    room.start()
    return room, room.game, player


for gid in ("minesweeper", "sudoku", "wordsearch"):
    room, g, p = room_for(gid)
    assert g.end is None and room.deadline is None
    g.skew += 7 * 3600
    g.process()
    assert g.stage == "play" and not g.bot_ready()
    # Old persisted games have a numeric six-hour deadline.
    g.end = g.t0 + 6 * 3600
    g.sync()
    assert room.deadline is None and g.view(p)[gid]["clock"] is False
    g.act(p, {"type": "bank"})
    assert g.stage == "reveal" and p.g.secs >= 7 * 3600

room, g, p = room_for("minesweeper")
st = g.st[p.id]
g.mine = [0] * (g.n * g.n)
g.mine[0] = 1
from games.minesweeper import counts
g.cnt = counts(g.mine, g.nb)
st["o"] = [0] * (g.n * g.n)
st["f"] = [0] * (g.n * g.n)
st["o"][0], st["o"][1] = 2, 1
g.move(p, st, {"type": "chord", "cell": 1})
assert st["o"][2] == 1
print("Untimed puzzle and revealed-mine chord checks passed")
