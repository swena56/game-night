"""Play complete bot matches through the real room and shot engine.

Run: python3 tests/billiards_match_play.py
"""
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import server  # noqa: E402


for rules, cloth, race, level, calling, seed, rack_seed in (
        ("8", "classic", 1, "easy", True, 53, 100), ("8", "fast", 2, "easy", True, 54, 101),
        ("9", "classic", 2, "easy", True, 55, 102), ("9", "fast", 1, "easy", True, 56, 103),
        ("8", "classic", 1, "normal", "all", 260, 520), ("8", "fast", 1, "hard", "all", 261, 521),
        ("9", "classic", 1, "normal", True, 262, 522), ("9", "fast", 1, "hard", True, 263, 523)):
    random.seed(seed)
    room = server.Room("AUDT")
    players = [room.add_player("Ann"), room.add_player("Bo")]
    for player in players:
        player.bot = level
    room.switch_game("billiards")
    room.settings.update(rules=rules, cloth=cloth, race=race, call8=calling, lucky=False)
    room.start(check_unlock=False)
    game = room.game
    # Room.start uses system entropy. Fix the rack and breaker for a repeatable test.
    game.rng = random.Random(rack_seed)
    game.breaker = players[0].id
    game.rack_no = 0
    game.new_rack()
    shots = 0
    while room.phase == "playing" and shots < 300:
        if game.ending:
            game.bot_tick()
        elif game.between:
            game.on_timeout()
        else:
            game.busy_until = 0  # skip the playback delay, but run the real shot
            game.bot_tick()
            shots += 1
    assert room.phase == "over", f"{rules}-ball {cloth} race to {race} did not finish in {shots} shots"
    assert room.winner in {p.id for p in players}
    assert room.history[-1]["winner"] == room.players[room.winner].name
    if race > 1:
        assert game.racks[room.winner] == race
    print(f"{rules}-ball, {cloth}, {level}, race to {race}: finished in {shots} shots")
