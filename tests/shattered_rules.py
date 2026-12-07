"""Unit tests for the Game Night Shattered Dungeon module (games/shattered.py)."""
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from games import GAMES, FEATURED
from games.shattered import ShatteredDungeon


class FakePlayer:
    def __init__(self, pid, name):
        self.id = pid
        self.name = name


class FakeRoom:
    def __init__(self, settings=None):
        self.settings = settings or ShatteredDungeon.defaults()
        self.turn = None
        self.logs = []
        self.badges = []
        self.winner = None

    def add_log(self, text, kind="info"):
        self.logs.append((text, kind))

    def award(self, p, gid, key, **kw):
        self.badges.append((p.id, gid, key))

    def moment(self, text, tone="gold", sound=None, to=None, at=None):
        self.logs.append((text, tone))

    def finish(self, winner, text=""):
        self.winner = getattr(winner, "id", winner)


def test_registered_and_flow():
    assert "shattered" in GAMES
    assert "shattered" in FEATURED

    p1 = FakePlayer("p1", "Alice")
    room = FakeRoom({"mode": "standard", "difficulty": "normal"})
    game = ShatteredDungeon(room)
    game.start([p1], random.Random(123))

    v = game.view(p1)
    assert "shattered" in v
    assert "me" not in v or isinstance(v["me"], dict)
    assert v["shattered"]["seed"]
    assert v["shattered"]["difficulty"] == "normal"

    game.act(p1, {"type": "sync", "depth": 4, "level": 5, "hp": 30, "maxHp": 40, "gold": 80, "kills": 12, "turns": 200, "score": 1800})
    assert ("p1", "shattered", "delver") in room.badges
    assert "F4" in game.meta(p1)

    game.act(p1, {"type": "finish", "outcome": "victory", "depth": 5, "level": 7, "hp": 38, "maxHp": 50, "gold": 250, "kills": 24, "turns": 420, "score": 4100})
    assert ("p1", "shattered", "goo_slayer") in room.badges
    assert room.winner == "p1"
    assert game.final_scores() == {"p1": 4100}

    # Verify full server.Room integration with a Bot + Short Run setting
    import server
    r = server.Room("TEST")
    p = r.add_player("Alice")
    r.add_bot("normal")
    b = [pl for pl in r.players.values() if pl.bot][0]
    r.change_settings(p, {"game": "shattered"})
    r.change_settings(p, {"run_length": "short"})
    r.start(check_unlock=False)
    state_view = r.view(p)
    assert state_view["gameId"] == "shattered"
    assert state_view["phase"] == "playing"
    assert state_view["shattered"]["seed"]
    assert state_view["shattered"]["maxDepth"] == 10
    assert r.game.bot_ready() is True

    # Autonomous bot tick progresses bot stats
    r.game.bot_tick()
    assert r.game.progress[b.id]["turns"] > 0

    # Co-op party sync updates bot progress and finishes cleanly
    r.game.act(p, {
        "type": "finish",
        "outcome": "victory",
        "depth": 10,
        "level": 11,
        "hp": 60,
        "maxHp": 70,
        "gold": 400,
        "kills": 40,
        "turns": 350,
        "score": 5200,
        "party": {
            b.id: {"depth": 10, "level": 10, "hp": 45, "maxHp": 65, "gold": 400, "kills": 25, "score": 4800, "status": "victory"}
        },
    })
    assert r.phase == "over"
    assert r.game.progress[b.id]["status"] == "victory"
    assert r.game.progress[b.id]["score"] == 4800
    print("shattered_rules.py: ALL PASSED")


if __name__ == "__main__":
    test_registered_and_flow()
