#!/usr/bin/env python3
"""#579: in every shared card game, a player leaving mid-game leaves a seat that plays itself, never a crash.
Three people (four for four-seat games) start; one leaves at once and the rest are made auto too, then the
game runs on its own clock until it ends or a step budget runs out."""
import os, sys, random, time
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server
from games import GAMES
from games.cardbase import CardGame

only = sys.argv[1:]
bad = []
for gid, cls in sorted(GAMES.items()):
    if not issubclass(cls, CardGame) or (only and gid not in only):
        continue
    n = 3 if cls.min_players <= 3 <= cls.max_players else cls.min_players
    random.seed(gid)
    r = server.Room("TEST")
    people = [r.add_player(f"P{k}") for k in range(n)]
    for q in people:
        q.category_progress = {"cards": 50}
    r.settings = server.default_settings(gid)
    r.settings["timer"] = 0
    try:
        r.start()
        g = r.game
        # the one who leaves is the seat right after whoever moves now, so play reaches the empty seat soon
        cur = g.pending()[0] if g.pending() else 0
        gone = r.players[g.seats[(cur + 1) % g.n]]
        r.leave(gone)
        for q in r.players.values():
            q.bot = "easy"  # the rest play themselves too, so the test can run the game unattended
        for step in range(3000):
            if r.phase != "playing":
                break
            if g.bot_ready():
                g.bot_tick()
            elif r.deadline:
                g.on_timeout()
            else:
                g.bot_tick()
            for q in list(r.players.values()):
                r.view(q)
    except Exception as e:
        bad.append(f"{gid}: {type(e).__name__}: {e}")
        print("FAIL", gid, type(e).__name__, e)
print(f"{len(bad)} failures" if bad else "cards leave seat OK")
sys.exit(1 if bad else 0)
