"""Run seeded Star Guard matches through their actual endings.

    python3 tests/starguard_simulation.py

These bot matches are a stability check, not a substitute for human balance testing.
"""
import math
import os
import random
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server  # noqa: E402
from games.starguard import SHIP_R, W  # noqa: E402


def play(crew_size, difficulty, waves, seed):
    room = server.Room("TEST")
    players = [room.add_player(f"Pilot {i + 1}") for i in range(crew_size)]
    room.switch_game("starguard")
    room.settings.update(waves=waves, style="classic")
    room.start()
    game = room.game
    game.rng = random.Random(seed)
    for player in players:
        player.bot = difficulty
    # Seed the opening wave as well as later waves; room.start uses a fresh RNG.
    start = time.time()
    game.wave = 0
    game.next_wave(start)
    now = start
    with room.cond:
        for frame in range(30 * 300):
            now += 1 / 30
            game.frame(now)
            if frame % 30 == 0:
                assert 1 <= game.wave <= waves
                assert game.lives >= 0
                for ship in game.ships:
                    assert SHIP_R - 1e-9 <= ship.x <= W - SHIP_R + 1e-9
                    assert 0 <= ship.bombs <= 3
                    assert math.isfinite(ship.x) and ship.rapid >= 0 and ship.spread >= 0
                for bullet in game.pbul + game.ebul:
                    assert all(math.isfinite(value) for value in bullet[:4])
            if game.over:
                break
        else:
            raise AssertionError(f"match did not end: {crew_size} ships, {waves} waves, seed {seed}")
    assert room.phase == "over" and len(room.history) == 1
    assert len(room.history[-1]["players"]) == crew_size
    return game.wave, round(now - start), room.winner is not None


for config in ((1, "easy", 5, 11), (2, "normal", 5, 12),
               (4, "normal", 10, 13), (6, "hard", 15, 14)):
    wave, seconds, won = play(*config)
    print(f"{config[0]} {config[1]} ships: {'won' if won else 'lost'} on wave {wave} after {seconds}s")
print("Star Guard seeded matches OK")
