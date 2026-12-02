"""Departures do not skip remaining turns in Midnight and Ship, Captain & Crew (#573–574)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server


def game(gid, pot=False):
    room = server.Room("TEST")
    ps = [room.add_player(n) for n in "ABCD"]
    ps[0].unlocked_games = [gid]
    room.switch_game(gid)
    if gid == "shipcrew":
        room.settings["pot"] = pot
    room.start()
    g = room.game
    g.begin(ps[0].id)
    return room, g, ps


for gid, pot in (("midnight", False), ("shipcrew", False), ("shipcrew", True)):
    room, g, (a, b, c, d) = game(gid, pot)
    g.end_turn(a)
    room.leave(a)
    g.end_turn(b)
    g.end_turn(c)
    assert g.round == 1 and room.turn == d.id, (gid, pot, g.round, room.turn)
    g.end_turn(d)
    assert g.round == 2

    if gid == "shipcrew":
        room, g, (a, b, c, d) = game(gid, pot)
        g.end_turn(a)
        for player in (a, b, c, d):
            del player.g.round_played
        room.leave(a)
        g.end_turn(b)
        g.end_turn(c)
        assert g.round == 1 and room.turn == d.id

    room, g, (a, b, c, d) = game(gid, pot)
    g.end_turn(a)
    g.end_turn(b)
    g.end_turn(c)
    room.leave(d)  # last remaining turn is forfeited; the round closes now
    assert g.round == 2 and room.turn == a.id, (gid, pot, g.round, room.turn)

    room, g, (a, b, c, d) = game(gid, pot)
    g.end_turn(a)
    room.leave(b)  # current player leaves before acting
    assert g.round == 1 and room.turn == c.id
    g.end_turn(c)
    g.end_turn(d)
    assert g.round == 2
print("Dice round departure checks passed")
