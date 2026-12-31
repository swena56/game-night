"""Compare equal-skill tables. Run with PYTHONHASHSEED=0 python3 tests/lucky_balance.py."""
import random
import statistics
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server
from games.lucky import Lucky


def match(mode, seed):
    random.seed(seed)
    r = server.Room("SIM")
    seats = [r.add_player(f"Player {i}") for i in range(3)]
    r.switch_game("lucky")
    r.settings["mode"] = mode
    for q in seats:
        q.bot = "normal"
    r.phase = "playing"
    g = r.game = Lucky(r)
    # Simulate timing without writing room records or waiting for animations.
    def finish(winner, text, **kwargs):
        r.phase = "over"
        r.winner = winner.id if winner else None
    r.finish = finish
    g.start(seats, random.Random(seed))
    elapsed = 0
    before = None
    for _ in range(800):
        if r.phase == "over":
            break
        if g.stage == "grand" and before is None:
            before = dict(g.total)
        if g.bot_ready():
            elapsed += 1.3
            g.bot_tick()
        else:
            elapsed += {"wheel": (g.spin or {}).get("secs", 0), "buzz": 6, "solved": 4.5, "grand": 3}[g.stage]
            g.on_timeout()
    assert r.phase == "over"
    return (elapsed, max(g.total.values()), r.winner == g.seats[g.starter],
            bool(r.winner and before and before[r.winner] < max(before.values())),
            sum(g.pick_total.values()) / max(1, sum(g.total.values())),
            bool(r.winner and g.round_start[r.winner] < max(g.round_start.values())))


if __name__ == "__main__":
    for mode in ("classic", "show"):
        rows = [match(mode, seed) for seed in range(1000)]
        for label, col in zip(("estimated seconds", "top score", "starter wins", "finale comeback",
                               "pick share", "last stage comeback"), zip(*rows)):
            print(mode, label, round(statistics.mean(col), 4), "median", statistics.median(col))
