"""Blackjack leaving checks (#598, #599): a player who leaves mid-hand is skipped, never handed the
turn, and can't win the final result. A small fake room stands in for the server.

    python3 tests/blackjack_leave.py        # well under a second
"""
import os
import random
import sys
import types

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
from games import twentyone as t  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


class Player:
    def __init__(self, pid, name):
        self.id, self.name, self.bot = pid, name, None
        self.g = types.SimpleNamespace()
        self.spectator = self.eliminated = False


class Room:
    def __init__(self, players):
        self.settings = dict(t.TwentyOne.defaults(), timer=0, insurance=False)
        self.players = {p.id: p for p in players}
        self.turn = self.deadline = self.winner = None
        self.bot_at, self.phase, self.logs, self.text = 0.0, "playing", [], ""

    def add_log(self, text, kind="info", **_):
        self.logs.append(text)

    def begin_turn(self, pid):
        self.players[pid]  # the real room raises KeyError for a removed player
        self.turn = pid

    def contenders(self):
        return [p for p in self.players.values() if not p.eliminated]

    def finish(self, winner, text):
        self.phase, self.winner, self.turn, self.text = "over", winner.id if winner else None, None, text

    def leave(self, game, pid):
        p = self.players[pid]
        game.on_leave(p)
        del self.players[pid]  # the room drops the seat after the game hears of it


def table(seed):
    ps = [Player("a", "Ann"), Player("b", "Bea"), Player("c", "Cy")]
    room = Room(ps)
    g = t.TwentyOne(room)
    g.start(ps, random.Random(seed))
    return g, room, ps


def bet_all(g, ps):
    for p in ps:
        if g.stage == "bet":
            g.act(p, {"type": "bet", "amount": t.MIN_BET})


# #598: B leaves while A plays; A stands → C (or the dealer) is next, never B.
crashed = played = 0
for seed in range(60):
    g, room, ps = table(seed)
    bet_all(g, ps)
    if g.stage != "play" or room.turn != "a":
        continue
    played += 1
    room.leave(g, "b")
    try:
        g.act(ps[0], {"type": "stand"})
    except KeyError:
        crashed += 1
        continue
    check(f"seed {seed}: turn skips the leaver", room.turn in ("c", None), room.turn)
check("some deals reached A's turn", played > 5, played)
check("no crash when the next seat has left", crashed == 0, crashed)

# B leaves before the deal (bet placed): never gets a turn either.
for seed in range(20):
    g, room, ps = table(seed)
    g.act(ps[1], {"type": "bet", "amount": t.MIN_BET})
    room.leave(g, "b")
    try:
        g.act(ps[0], {"type": "bet", "amount": t.MIN_BET})
        g.act(ps[2], {"type": "bet", "amount": t.MIN_BET})
        while g.stage == "play":
            check(f"seed {seed}: leaver never on turn", room.turn != "b")
            g.act(room.players[room.turn], {"type": "stand"})
    except KeyError:
        check(f"seed {seed}: bet-then-leave", False, "KeyError")

# #599: the chip leader leaves during settle; the winner is a player still seated.
g, room, ps = table(1)
g.chips = [90, 300, 120]
g.hand_no = g.s["hands"]
g.stage = "settle"
room.leave(g, "b")
g.on_timeout()
check("leaver can't win", room.winner == "c", room.winner)
check("no '?' in the result", "?" not in room.text, room.text)

# Only one player left at the end: they take it.
g, room, ps = table(2)
g.chips = [50, 300, 400]
g.hand_no = g.s["hands"]
g.stage = "settle"
room.leave(g, "b")
room.leave(g, "c")
if room.phase != "over":
    g.on_timeout()
check("last one seated wins", room.winner == "a", (room.winner, room.text))

print("ALL OK" if not fails else f"{len(fails)} FAILED")
sys.exit(1 if fails else 0)
