"""Ties record draws across dice games, Word Ladder and puzzle races (#616, #621)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server


def room_for(gid):
    room = server.Room("TEST")
    host = room.add_player("A")
    room.add_player("B")
    host.unlocked_games = [gid]
    room.switch_game(gid)
    room.start()
    return room


for gid, method in [("farkle", "finish"), ("shipcrew", "finish"), ("ladder", "finish_game"),
                    ("wordsearch", "finish_game"), ("sudoku", "finish_game"), ("minesweeper", "finish_game")]:
    room = room_for(gid)
    for player in room.seated():
        player.g.score = 0
        if gid in ("wordsearch", "sudoku", "minesweeper"):
            player.g.secs = 0
    getattr(room.game, method)()
    assert room.phase == "over" and room.history[-1].get("draw") is True, gid
    assert not any(p["won"] for p in room.history[-1]["players"]), gid
    print(f"{gid}: draw recorded")
