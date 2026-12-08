"""Seeded Sky Drop course/difficulty smoke playtest; run with python3 tests/skydrop_balance.py.

This exercises server-controlled hard pilots rather than replacing a human feel test.
"""
import random
import statistics
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server  # noqa: E402
from games import skydrop as M  # noqa: E402

clock = [3_000_000.0]
M.time.time = lambda: clock[0]

for theme in ("spire", "storm", "aurora"):
    averages = {}
    for level in (1, 4, 8):
        rings, hits, wrecks = [], [], []
        finished = 0
        for seed in range(10):
            room = server.Room("TEST")
            room.add_player("Pilot")
            room.switch_game("skydrop")
            room.add_bot("hard")
            room.add_bot("hard")
            room.settings.update(course=theme, level=level, hazards=True, walls="wind")
            room.start()
            game = room.game
            room.push_fast = lambda _: None
            room.players[game.seats[0]].bot = "hard"
            game.rng = random.Random(f"{theme}-{level}-{seed}")
            game.run = 0
            game.new_run(clock[0])
            end = game.go_at + 110
            while game.stage != "results" and clock[0] < end:
                clock[0] += 1 / 30
                game.frame(clock[0])
            assert game.stage == "results", (theme, level, seed, "race did not end")
            finished += sum(f.depth >= M.LENGTH for f in game.flyers)
            rings.extend(f.rings for f in game.flyers)
            hits.extend(f.hits for f in game.flyers)
            wrecks.extend(f.wrecks for f in game.flyers)
        averages[level] = statistics.mean(rings)
        assert finished >= 29, (theme, level, "finishers", finished)
        print(f"{theme:6} L{level}: {finished}/30 finish; rings {averages[level]:.1f}, "
              f"hits {statistics.mean(hits):.1f}, wrecks {statistics.mean(wrecks):.1f}")
    assert averages[1] > averages[8] + 2, (theme, "difficulty curve", averages)
print("Sky Drop seeded course balance smoke test passed")
