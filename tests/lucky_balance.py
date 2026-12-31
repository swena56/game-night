"""Whole shows between equal computer players, on a clock of their own: how long a show takes, what a round pays, how much
going first is worth, and how often somebody comes from behind. A change to the wheel, the bots or the rounds should leave
these inside their bands.
    python3 tests/lucky_balance.py [shows of each format, 150]"""
import collections
import os
import random
import statistics
import sys
import tempfile
import time
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
for name in ("ROOMS_FILE", "WORLD_FILE", "FEEDBACK_FILE"):   # nothing here may touch the real rooms and records
    os.environ[name] = os.path.join(tempfile.gettempdir(), f"lucky-balance-{os.getpid()}-{name}")
import server  # noqa: E402

KINDS = ("classic", "jackpot", "mystery", "prize", "speed", "stakes", "race", "tossup")


def show(job):
    """One show from start to finish. Waits are read from the room's own clocks and skipped, not guessed."""
    mode, seed = job
    random.seed(seed)
    r = server.Room(f"SIM{seed}")
    seats = [r.add_player(f"Player {i}") for i in range(3)]
    r.switch_game("lucky")
    r.settings["mode"] = mode
    r.start()
    g = r.game
    for q in seats:
        q.bot = "normal"
    out = {"mode": mode, "secs": 0.0, "won": [], "nobody": 0, "puzzles": 0, "bonus": None, "starter": False, "flip": False, "back": False}
    first = before = None
    for _ in range(3000):
        if r.phase != "playing":
            break
        ready, now = g.bot_ready(), time.time()
        dt = min(40, max(0, ((r.bot_at if ready else r.deadline) or now) - now))
        g.on_restore(-dt)   # every clock moves on by dt
        out["secs"] += dt
        if g.stage == "grand" and before is None:
            before = dict(g.total)
        if first is None and g.round == 1 and r.turn:
            first = r.turn
        seen = g.ev_seq
        g.bot_tick() if ready else g.on_timeout()
        for e in g.events:
            if e["id"] <= seen:
                continue
            if e["k"] == "round":
                out["puzzles"] += 1
            elif e["k"] == "solve":
                out["won"].append((e["kind"], e["n"]))
            elif e["k"] == "nobody":
                out["nobody"] += 1
            elif e["k"] == "bonus" and e["step"] in ("won", "lost"):
                out["bonus"] = e["step"] == "won"
            elif e["k"] == "over":
                out["back"] = bool(e["back"])
    assert r.phase == "over", f"seed {seed}: stuck in {g.stage}"
    out["starter"] = r.winner == first
    out["flip"] = bool(r.winner and before and before[r.winner] < max(before.values()))
    out["top"] = max(g.total.values())
    return out


def band(name, value, lo, hi):
    good = lo <= value <= hi
    print(f"{'ok  ' if good else 'FAIL'} {name}: {value:.3g} (wanted {lo} to {hi})")
    return good


if __name__ == "__main__":
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 150
    with ProcessPoolExecutor(3) as pool:
        rows = list(pool.map(show, [(m, s) for m in ("show", "classic") for s in range(n)], chunksize=5))
    good, mean = [], statistics.mean
    for mode in ("show", "classic"):
        R = [x for x in rows if x["mode"] == mode]
        print(f"-- {mode}: {len(R)} shows, top score {statistics.median(x['top'] for x in R):.0f} in the middle one")
        good.append(band("minutes a show", mean(x["secs"] for x in R) / 60, 2, 6))
        good.append(band("wins by whoever starts puzzle 1", mean(x["starter"] for x in R), .22, .5))
        good.append(band("puzzles nobody solved", sum(x["nobody"] for x in R) / max(1, sum(x["puzzles"] for x in R)), 0, .12))
        if mode == "show":
            good.append(band("Bonus Rounds won", mean(bool(x["bonus"]) for x in R if x["bonus"] is not None), .24, .6))
            good.append(band("the finale changes the leader", mean(x["flip"] for x in R), .04, .35))
            good.append(band("last before the last puzzle, first at the end", mean(x["back"] for x in R), .06, .35))
        paid = collections.defaultdict(list)
        for x in R:
            for kind, won in x["won"]:
                paid[kind].append(won)
        print("     " + ", ".join(f"{k} {statistics.median(paid[k]):.0f}" for k in KINDS if paid[k]) + "  (what the middle solve pays)")
    sys.exit(not all(good))
