"""Puzzle races become multiplayer without changing a running Grab grid (#583)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games.puzzlerace import FIRST, CLEAR


def game(gid):
    room = server.Room("TEST")
    a = room.add_player("A")
    a.unlocked_games = [gid]
    room.switch_game(gid)
    room.settings["rounds"] = 3
    if gid == "wordsearch":
        room.settings["mode"] = "grab"
    room.start()
    b = room.add_player("B")
    room.join_game(b)
    return room, room.game, a, b


room, g, a, b = game("wordsearch")
assert not g.solo and not g.grab()  # the running solo grid remains a race
g.finished = lambda pid: pid == a.id
g.after_move(a)
g.bank(b)
assert g.gained[a.id] == CLEAR + FIRST
del g.finished
g.next_round()
assert g.grab() and not g.round_solo
w = g.words[0]
g.take(a, g.st[a.id], w, g.where[w])
assert g.claims[w] == a.id

for gid in ("sudoku", "minesweeper"):
    room, g, a, b = game(gid)
    assert not g.solo
    g.finished = lambda pid: pid == a.id
    g.after_move(a)
    g.bank(b)
    assert g.gained[a.id] == CLEAR + FIRST, (gid, g.gained[a.id])
print("Puzzle late-join checks passed")
