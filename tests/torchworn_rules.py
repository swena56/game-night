"""Unit tests for the Game Night Torchworn module (games/torchworn.py)."""
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from games import GAMES, FEATURED
from games.torchworn import TorchwornDungeon


class FakePlayer:
    def __init__(self, pid, name):
        self.id = pid
        self.name = name


class FakeRoom:
    def __init__(self, settings=None):
        self.settings = settings or TorchwornDungeon.defaults()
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
    assert "torchworn" in GAMES
    assert "torchworn" in FEATURED
    from games.torchworn import daily_seed
    assert daily_seed().startswith("DAILY-")

    p1 = FakePlayer("p1", "Alice")
    room = FakeRoom({"mode": "standard", "difficulty": "normal"})
    game = TorchwornDungeon(room)
    game.start([p1], random.Random(123))

    v = game.view(p1)
    assert "torchworn" in v
    assert "me" not in v or isinstance(v["me"], dict)
    assert v["torchworn"]["seed"]
    assert v["torchworn"]["difficulty"] == "normal"

    game.act(p1, {"type": "sync", "depth": 4, "level": 5, "hp": 30, "maxHp": 40, "gold": 80, "kills": 12, "turns": 200, "score": 1800})
    assert ("p1", "torchworn", "delver") in room.badges
    assert "F4" in game.meta(p1)

    game.act(p1, {"type": "finish", "outcome": "victory", "depth": 5, "level": 7, "hp": 38, "maxHp": 50, "gold": 250, "kills": 24, "turns": 420, "score": 4100})
    assert ("p1", "torchworn", "goo_slayer") in room.badges
    assert room.winner == "p1"
    assert game.final_scores() == {"p1": 4100}

    # Verify full server.Room integration with a Bot + Short Run setting
    import server
    # Without a choice, friends get five floors and somebody alone (bots don't count) the whole descent
    for people, bots, choice, floors in ((1, 0, None, 25), (1, 2, None, 25), (2, 0, None, 5), (3, 1, None, 5), (2, 0, "full", 25), (2, 0, "medium", 15), (1, 0, "quick", 5), (2, 0, "rush", 25)):
        r = server.Room("LEN")
        ps = [r.add_player(n) for n in ("Ada", "Bo", "Cy")[:people]]
        for _ in range(bots):
            r.add_bot("normal")
        r.change_settings(ps[0], {"game": "torchworn"})
        if choice:
            r.change_settings(ps[0], {"run_length": choice})
        r.start(check_unlock=False)
        v = r.view(ps[0])["torchworn"]
        assert (v["maxDepth"], v["bossRush"]) == (floors, choice == "rush"), (people, bots, choice, v["maxDepth"])

    r = server.Room("TEST")
    p = r.add_player("Alice")
    r.add_bot("normal")
    b = [pl for pl in r.players.values() if pl.bot][0]
    r.change_settings(p, {"game": "torchworn"})
    r.change_settings(p, {"run_length": "short"})
    r.start(check_unlock=False)
    state_view = r.view(p)
    assert state_view["gameId"] == "torchworn"
    assert state_view["phase"] == "playing"
    assert state_view["torchworn"]["seed"]
    assert state_view["torchworn"]["maxDepth"] == 10
    # A bot shows what the co-op server reported, and never anything made up
    before = dict(r.game.progress[b.id])
    assert r.game.bot_ready() is False
    r.game.bot_tick()
    assert r.game.progress[b.id] == before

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
    test_run_after_the_room_is_over()
    test_nobody_wins_when_everyone_falls()
    print("torchworn_rules.py: ALL PASSED")


def test_run_after_the_room_is_over():
    """"Play again" on the death screen starts a run while the room is over: the player must not stay "fallen"."""
    import server
    r = server.Room("AGAIN")
    p = r.add_player("Alice")
    r.change_settings(p, {"game": "torchworn"})
    r.start(check_unlock=False)
    r.act(p, {"type": "finish", "outcome": "dead", "depth": 2, "score": 1933, "cause": "Slain by a rat"})
    assert r.phase == "over"
    assert "💀" in r.game.meta(p)
    played, points, history = p.played, p.points, len(r.history)

    r.act(p, {"type": "sync", "depth": 3, "level": 5, "hp": 40, "maxHp": 40, "score": 700})
    assert r.phase == "over"
    assert r.game.progress[p.id]["status"] == "playing"
    assert "💀" not in r.game.meta(p) and "F3" in r.game.meta(p)

    r.act(p, {"type": "finish", "outcome": "victory", "depth": 25, "score": 90000})
    assert "🏆" in r.game.meta(p)
    # the later run changes the status only, never the room's recorded result
    assert (p.played, p.points, len(r.history)) == (played, points, history)
    for bad in ({"type": "nonsense"}, {"type": "finish", "outcome": "cheated"}):
        try:
            r.act(p, bad)
        except server.GameError:
            continue
        raise AssertionError(f"accepted {bad}")


def test_nobody_wins_when_everyone_falls():
    """Dying used to crown the best score, so a solo death said "You win!" and paid win XP."""
    import server
    r = server.Room("FALL1")
    p = r.add_player("Alice")
    r.change_settings(p, {"game": "torchworn"})
    r.start(check_unlock=False)
    r.act(p, {"type": "finish", "outcome": "dead", "depth": 2, "score": 370})
    assert r.phase == "over" and r.winner is None
    assert p.wins == 0 and p.streak == 0 and p.played == 1
    last = r.history[-1]
    assert not any(row["won"] for row in last["players"]) and not last.get("draw")
    assert "Alice reached Floor 2" in last["text"]

    r = server.Room("FALL2")
    a, b = r.add_player("Alice"), r.add_player("Bob")
    r.change_settings(a, {"game": "torchworn"})
    r.start(check_unlock=False)
    r.act(a, {"type": "finish", "outcome": "dead", "depth": 3, "score": 2000})
    assert r.phase == "playing"
    r.act(b, {"type": "finish", "outcome": "dead", "depth": 5, "score": 900})
    assert r.phase == "over" and r.winner is None and a.wins == b.wins == 0
    assert "Bob got furthest: Floor 5" in r.history[-1]["text"]

    # one survivor still wins, whatever the others scored
    r = server.Room("FALL3")
    a, b = r.add_player("Alice"), r.add_player("Bob")
    r.change_settings(a, {"game": "torchworn"})
    r.start(check_unlock=False)
    r.act(a, {"type": "finish", "outcome": "dead", "depth": 9, "score": 9000})
    r.act(b, {"type": "finish", "outcome": "victory", "depth": 25, "score": 100})
    assert r.winner == b.id and b.wins == 1 and a.wins == 0


def test_competitive_flow():
    """Phase 6: match settings show only for their modes; the room ends once, from the server's verified result."""
    import server
    import games.torchworn as sh

    info = TorchwornDungeon.info()
    when = {f["key"]: f.get("when") for f in info["settings"]} if isinstance(info.get("settings"), list) else None
    if when is not None:
        assert when.get("race_win") == {"match": ["race"]}
        assert when.get("kit") == {"match": ["crucible"]}

    r = server.Room("PVPT")
    p = r.add_player("Alice")
    r.change_settings(p, {"game": "torchworn"})
    r.change_settings(p, {"match": "race", "race_win": "turns", "floors": 4})
    try:
        r.start(check_unlock=False)
        raise AssertionError("a race needs two seats")
    except Exception as e:  # GameError surfaces as a refusal
        assert "2 seats" in str(e) or "at least 2" in str(e), e
    r.add_bot("normal")
    bot = [pl for pl in r.players.values() if pl.bot][0]
    r.start(check_unlock=False)
    comp = r.view(p)["torchworn"]["comp"]
    assert comp["mode"] == "race"
    assert comp["comp"]["raceWin"] == "turns"
    assert comp["comp"]["floors"] == 4

    # not confirmed by the co-op server yet: no finish, however the client insists
    calls = []
    sh.coop_match_result = lambda code: calls.append(code) or None
    try:
        r.game.act(p, {"type": "finish", "outcome": "victory"})
    except Exception:
        pass
    assert r.phase == "playing"

    sh.coop_match_result = lambda code: {
        "ended": True, "mode": "race", "modeName": "Race to the Depths", "winnerTeam": 1,
        "endReason": "Bot cleared the dungeon first.",
        "heroes": [{"id": p.id, "team": 0, "score": 200, "monstersDefeated": 4},
                   {"id": bot.id, "team": 1, "score": 1300, "monstersDefeated": 9}],
    }
    r.game.act(p, {"type": "finish", "outcome": "victory"})
    assert r.phase == "over"
    assert r.game.progress[bot.id]["status"] == "victory"
    assert r.game.progress[p.id]["status"] == "dead"
    first = r.game.match_result
    r.game._finish_competitive()  # a second report changes nothing
    assert r.game.match_result is first
    print("torchworn_rules.py competitive: ALL PASSED")


def test_bots_share_the_partys_end():
    """No person left standing and no last word about the bot: it fell with them, and nobody is given a win."""
    import server
    for outcome in ("dead", "victory"):
        r = server.Room("TEST")
        p = r.add_player("Alice")
        r.add_bot("normal")
        b = [pl for pl in r.players.values() if pl.bot][0]
        r.change_settings(p, {"game": "torchworn"})
        r.start(check_unlock=False)
        r.game.act(p, {"type": "finish", "outcome": outcome, "depth": 6, "score": 900})
        assert r.phase == "playing" and r.game.bot_ready() is True
        r.game.bot_tick()
        st = r.game.progress[b.id]
        assert r.phase == "over" and st["status"] == outcome
        assert (st["depth"], st["kills"], st["score"]) == (1, 0, 0), st


def test_carries_over_the_old_id():
    """Rooms, records and reports kept while the game's id was "shattered" come back as Torchworn's."""
    import json
    import pickle
    import pickletools
    import server
    from games import server_feedback, server_profiles
    r = server.Room("TEST")
    p = r.add_player("Alice")
    r.change_settings(p, {"game": "torchworn"})
    r.start(check_unlock=False)
    r.award(p, "torchworn", "delver")
    saved = pickle.dumps(r)
    for new, old in ((b"games.torchworn", b"games.shattered"), (b"TorchwornDungeon", b"ShatteredDungeon"),
                     (b"\x8c\x09torchworn", b"\x8c\x09shattered"), (b"torchworn:delver", b"shattered:delver")):
        assert new in saved
        saved = saved.replace(new, old)
    pickletools.dis(saved, out=open("/dev/null", "w"))
    back = pickle.loads(server.current_ids(saved))
    assert back.settings["game"] == "torchworn" and type(back.game) is TorchwornDungeon
    assert b"shattered" not in pickle.dumps(back) and back.view(back.players[p.id])["torchworn"]["seed"] == r.game.seed

    old = {"games": {"shattered": {"played": 3, "wins": 1}}, "badges": {"shattered:delver": {"n": 2}}, "xp": 5}
    new = {"games": {"torchworn": {"played": 4}}, "badges": {}, "xp": 7}
    merged = server_profiles.merge_profile(server_profiles.current_ids(old), server_profiles.current_ids(new))
    assert merged["games"] == {"torchworn": {"played": 4, "wins": 1}} and merged["badges"]["torchworn:delver"]["n"] == 2

    line = json.dumps({"id": 1, "context": {"game": "shattered"}}) + "\n"
    assert server_feedback.parse_feedback_line(line, 1, set())["context"]["game"] == "torchworn"


if __name__ == "__main__":
    test_carries_over_the_old_id()
    test_registered_and_flow()
    test_competitive_flow()
    test_bots_share_the_partys_end()
