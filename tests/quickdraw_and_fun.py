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

    def finish(self, winner, text, **kw):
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


def test_quickdraw_browser_draws():
    """The browser sends {type: "draw", ms}: it must count, and its own (lag-free) time is used, clamped."""
    r = FakeRoom({"lives": 2, "fakeouts": "off"})
    p1, p2 = FakePlayer("p1", "Ann"), FakePlayer("p2", "Bob")
    r.players = {"p1": p1, "p2": p2}
    g = GAMES["quickdraw"](r)
    g.start([p1, p2], random.Random(3))
    g.on_timeout()                              # → go
    g.go_at -= 0.6                              # the server saw 600 ms (lag included)
    g.act(p1, {"type": "draw", "ms": 240})
    assert g.times["p1"] == 240, g.times
    g.act(p2, {"type": "draw", "ms": 5})        # impossible: clamped to the human floor
    assert g.times["p2"] == 100, g.times
    v = g.view(p1)
    assert set(v) == {"quickdraw"} and v["quickdraw"]["order"] == ["p1", "p2"], v   # static/games/quickdraw.js reads state.quickdraw
    print("ok   quickdraw browser draws use the browser's reaction time; view under state.quickdraw")


def test_quickdraw_ends_when_people_are_out():
    r = FakeRoom({"lives": 1, "fakeouts": "off"})
    p1, b1, b2 = FakePlayer("p1", "Ann"), FakePlayer("b1", "Robo", "normal"), FakePlayer("b2", "Beep", "normal")
    r.players = {"p1": p1, "b1": b1, "b2": b2}
    g = GAMES["quickdraw"](r)
    g.start([p1, b1, b2], random.Random(4))
    g.act(p1, {"type": "draw"})                # misfire in the standoff: Ann's only life
    g.on_timeout()                             # → go
    g._record_draw("b1"); g._record_draw("b2") # the bots draw → reveal
    assert g.lives["p1"] == 0 and g.stage == "reveal", (g.stage, g.lives)
    if not r.finished:
        g.on_timeout()                         # reveal → ends instead of another bots-only round
    assert r.finished and r.finished[0] in ("b1", "b2"), (r.finished, g.stage, g.lives)
    print("ok   quickdraw ends once every person is out")

    r = FakeRoom({"lives": 1, "fakeouts": "off"})        # everyone out in the same round, level on wins: a draw
    a, b = FakePlayer("p1", "Ann"), FakePlayer("p2", "Bob")
    r.players = {"p1": a, "p2": b}
    g = GAMES["quickdraw"](r)
    g.start([a, b], random.Random(5))
    g.on_timeout(); g.on_timeout()             # → go; nobody draws → both lose their only life
    g.on_timeout()
    assert r.finished and r.finished[0] is None, r.finished
    print("ok   quickdraw: everyone out at once and level is a draw")

    r = FakeRoom({"lives": 3, "fakeouts": "off"})        # DRAW! fires late (busy server): bots react from then on
    a, b = FakePlayer("p1", "Ann"), FakePlayer("b1", "Robo", "hard")
    r.players = {"p1": a, "b1": b}
    g = GAMES["quickdraw"](r)
    g.start([a, b], random.Random(6))
    react = g.bot_times["b1"] - g.go_at
    g.go_at -= 1.0                              # the scheduled moment passed a second ago
    g.bot_times["b1"] -= 1.0
    g.on_timeout()
    assert abs((g.bot_times["b1"] - g.go_at) - react) < 0.05, (g.bot_times["b1"] - g.go_at, react)
    print("ok   quickdraw: bot reactions count from the real DRAW! moment")

    # #648: personal best and room record persist across matches
    r = FakeRoom({"lives": 3, "fakeouts": "off"})
    a, b = FakePlayer("p1", "Andy"), FakePlayer("p2", "Bo")
    r.players = {"p1": a, "p2": b}
    g = GAMES["quickdraw"](r)
    g.start([a, b], random.Random(7))
    g.on_timeout()  # -> go
    g.go_at = time.time() - 0.5
    g.act(a, {"type": "draw", "ms": 213})
    g.act(b, {"type": "draw", "ms": 198})
    v1 = g.view(a)["quickdraw"]
    assert v1["newPb"] == 213 and v1["record"] == {"pid": "p2", "name": "Bo", "ms": 198}, v1
    g2 = GAMES["quickdraw"](r)
    g2.start([a, b], random.Random(8))
    g2.on_timeout()
    g2.go_at = time.time() - 0.5
    g2.act(a, {"type": "draw", "ms": 250})
    v2 = g2.view(a)["quickdraw"]
    assert v2["newPb"] is None and v2["pb"]["p1"] == 213 and v2["record"]["ms"] == 198, v2
    print("ok   quickdraw: personal best & room record")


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
    test_quickdraw_browser_draws()
    test_quickdraw_ends_when_people_are_out()
    test_taunt_reactions()
    print("all ok")
