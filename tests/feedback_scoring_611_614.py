"""Regression checks for feedback #611–614."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games import archery


def room_for(gid, n=2):
    room = server.Room("TEST")
    players = [room.add_player(f"P{i}") for i in range(n)]
    players[0].unlocked_games = [gid]
    room.switch_game(gid)
    if gid == "archery":
        room.settings["course"] = "archery"
    room.start()
    return room, room.game, players


for kind in ("apple", "balloon", "gold"):
    room, g, players = room_for("archery")
    x = 4.5 * archery.RING
    g.wind, g.bias, g.swing = (0, 0), 0, None
    g.gust = lambda: 0
    g.prizes = [{"k": kind, "x": x, "y": 0, "r": 0.05, "pts": 5, "id": 0}]
    i = g.seats.index(room.turn)
    g.shoot(i, x, 0, fire=True)
    assert g.shot["pts"] == 0 and g.shot["prizes"][0]["pts"] == 0 and not g.prizes, kind

room, g, players = room_for("planes")
g.round_no = g.total
g.order[g.round_no - 1] = "blanket"
awards = []
g.award = lambda p, badge, **kw: awards.append(badge)
g.tell(players[0], {"fold": "dart", "clip": False, "pts": 100, "off": 0}, 0)
assert "bull" in awards

room, g, (a, b, c) = room_for("lastcard", 3)
room.leave(c)
room.turn = a.id
a.g.hand = ["QH", "2C"]
g.play(a, "QH")
assert room.turn == a.id

room, g, players = room_for("basketball", 1)
g.round_no = g.total
g.after_round()
assert "wins Basketball" in room.history[-1]["text"]
print("Feedback scoring checks passed")
