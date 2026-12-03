"""Mia: leaving + elimination turn handoff and life-loss rules.

    python3 tests/mia_rules.py
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def table(n=4):
    room = server.Room("MIA")
    ps = [room.add_player(f"P{k}") for k in range(n)]
    room.switch_game("mia")
    room.start()
    by_id = {p.id: p for p in ps}
    ordered = [by_id[pid] for pid in room.game.seats]
    return room, ordered, room.game


# 1. Missing player immediately after eliminated player: A, B, C, D -> B leaves & is removed -> A loses last life -> C starts next round
room, ps, g = table(4)
a, b, c, d = ps
room.turn = a.id
room.remove_player(b)
g.lose(a, a.g.lives)
check("skip missing seat after elimination without KeyError",
      room.phase == "playing" and room.turn == c.id and a.eliminated,
      f"turn={room.turn}, c={c.id}")

# 2. Skip both eliminated and missing seats to find the next living seat
room, ps, g = table(5)
a, b, c, d, e = ps
room.turn = a.id
room.remove_player(b)
c.eliminated = True
c.g.lives = 0
g.lose(a, a.g.lives)
check("skip missing and eliminated seats to reach D",
      room.phase == "playing" and room.turn == d.id,
      f"turn={room.turn}, d={d.id}")

# 3. Loser with remaining lives opens the next round; last survivor finishes the game
room, ps, g = table(3)
a, b, c = ps
a.g.lives = 2
g.lose(a, 1)
check("loser with lives left opens next round", room.turn == a.id and a.g.lives == 1)
g.lose(a, 1)
check("eliminated seat advances to B", room.turn == b.id and a.eliminated)
g.lose(b, b.g.lives)
check("last living player wins", room.phase == "over" and room.winner == c.id)

# 4. #649: bluff report card tracks lies, bluffs got through, lies caught, wrong lifts
room, ps, g = table(2)
a, b = ps
room.turn = a.id
g.dice = [3, 1]
g.do_claim(a, 65)  # lie
assert g.view(a)["mia"]["report"] is None  # hidden during play
room.turn = b.id
g.do_roll(b)       # believes A's lie -> A gets bluff through
g.dice = [6, 5]
g.do_claim(b, 66)  # lie
room.turn = a.id
g.do_lift(a)       # A catches B's lie -> B loses 1 life
# round 2: A tells truth, B wrong-lifts A
room.turn = b.id
g.dice = [4, 2]
g.do_claim(b, 42)  # truth
room.turn = a.id
g.do_lift(a)       # A wrong-lifts B
room.phase = "over"
rep = g.view(a)["mia"]["report"]
check("bluff report card counts",
      rep[a.id] == {"lies": 1, "caught": 1, "through": 1, "wrong": 1}
      and rep[b.id] == {"lies": 1, "caught": 0, "through": 0, "wrong": 0},
      rep)

print("all ok" if not fails else f"{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
