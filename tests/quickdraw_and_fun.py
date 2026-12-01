import random
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import server
from games import GAMES


class FakePlayer:
    def __init__(self, pid, name, bot=None):
        self.id = pid
        self.name = name
        self.bot = bot
        self.eliminated = False


class FakeRoom:
    def __init__(self, settings=None):
        self.settings = settings or {"lives": 2, "fakeouts": "off"}
        self.players = {}
        self.logs = []
        self.awarded = []
        self.finished = None
        self.deadline = None
        self.bot_at = 0

    def add_log(self, text, kind=""):
        self.logs.append((text, kind))

    def award(self, p, gid, key, at=None):
        pid = p.id if hasattr(p, "id") else p
        self.awarded.append((pid, gid, key))

    def finish(self, winner, text):
        self.finished = (winner.id if winner else None, text)


def test_quickdraw_rules():
    r = FakeRoom({"lives": 2, "fakeouts": "off"})
    p1 = FakePlayer("p1", "Alice")
    p2 = FakePlayer("p2", "Bob")
    r.players = {"p1": p1, "p2": p2}
    g = GAMES["quickdraw"](r)
    g.start([p1, p2], random.Random(42))
    assert g.stage == "wait"

    # Misfire during wait costs a life and resolves the round
    g.act(p1, {"action": "draw"})
    assert g.stage == "reveal"
    assert g.lives["p1"] == 1
    assert g.lives["p2"] == 2

    # Advance to next round
    g.on_timeout()
    assert g.stage == "wait"
    assert g.round == 2

    # Transition to go, p1 draws faster than p2
    g.on_timeout()
    assert g.stage == "go"
    g.go_at = time.time() - 0.12
    g.act(p1, {"action": "draw"})
    g.go_at = time.time() - 0.35
    g.act(p2, {"action": "draw"})
    assert g.stage == "reveal"
    assert g.round_winner == "p1"
    assert g.lives["p2"] == 1
    assert ("p1", "quickdraw", "lightning") in r.awarded

    # Round 3: p1 misfires and gets eliminated -> p2 wins
    g.on_timeout()
    g.act(p1, {"action": "draw"})
    assert g.lives["p1"] == 0
    g.on_timeout()
    assert r.finished is not None
    assert r.finished[0] == "p2"
    print("ok   quickdraw rules & badges")


def test_taunt_reactions():
    room = server.Room("TEST")
    p = server.Player("p1", "Alice", "#4dabf7")
    room.players["p1"] = p
    for emoji in server.REACTIONS + server.TAUNTS:
        room.react(p, emoji)
    assert room.reactions[-1]["emoji"] == server.TAUNTS[-1]
    assert room.reactions[-1]["taunt"] is True
    try:
        room.react(p, "not-a-reaction")
        assert False, "should reject unknown reaction"
    except server.GameError:
        pass
    print("ok   reactions & taunts")


if __name__ == "__main__":
    test_quickdraw_rules()
    test_taunt_reactions()
    print("all ok")
