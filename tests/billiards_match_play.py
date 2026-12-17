"""Play complete bot matches through the real room and shot engine.

Run: python3 tests/billiards_match_play.py
"""
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import server  # noqa: E402


for index, (rules, cloth, race) in enumerate((
        ("8", "classic", 1), ("8", "fast", 2), ("9", "classic", 2), ("9", "fast", 1))):
    random.seed(53 + index)
    room = server.Room("AUDT")
    players = [room.add_player("Ann"), room.add_player("Bo")]
    for player in players:
        player.bot = "easy"
    room.switch_game("billiards")
    room.settings.update(rules=rules, cloth=cloth, race=race, call8=True, lucky=False)
    room.start(check_unlock=False)
    game = room.game
    # Room.start uses system entropy. Fix the rack and breaker for a repeatable test.
    game.rng = random.Random(100 + index)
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
    print(f"{rules}-ball, {cloth}, race to {race}: finished in {shots} shots")
