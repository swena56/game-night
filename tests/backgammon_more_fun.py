"""Backgammon #2191 (20 ideas to make it more fun): the bear-off race, the larger-die note, the stakes, the recap.

    python3 tests/backgammon_more_fun.py
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import backgammon as G  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(**settings):
    r = server.Room("GMF")
    ps = [r.add_player(nm) for nm in ("Ann", "Bo")]
    r.switch_game("backgammon")
    r.settings.update(settings)
    r.start()
    return r, r.game, ps


r, g, ps = game(variant="bearoff")
check("bear-off race: everyone home", G.all_home(g.pos, G.WHITE) and G.all_home(g.pos, G.BLACK))
v = g.view(r.players[r.turn])["backgammon"]
check("stakes shown: single, gammon, backgammon at the cube", v["stakes"] == [1, 2, 3])

# the larger-die rule: White can play either die alone but not both; it must be the 6
r, g, ps = game()
pos = [0] * 28
pos[8] = 1          # one White checker on 8
pos[2] = pos[1] = -2   # Black blocks 2 and 1 (8-6 = 2 blocked, 8-7=1 blocked: so only one die playable at a time)
pos[25 - 0] = 0
pos[5] = 0
g.pos = tuple(pos)
g.turn_side = G.WHITE
g.rolled, g.dice, g.turn_moves = [6, 1], [6, 1], []
lo = G.legal_moves(g.pos, G.WHITE, [6, 1], must_use_larger=False)
hi = G.legal_moves(g.pos, G.WHITE, [6, 1], must_use_larger=True)
check("a position where only the larger die may go", g.larger_only() == (set(map(tuple, [(f, t) for f, t, _ in hi])) != set((f, t) for f, t, _ in lo) and bool(hi)), (lo, hi))

# recap counts doubles and hits
r, g, ps = game()
g.rng.randint = lambda a, b: 3
side = g.turn_side
g.rolled, g.dice = [], []
g.roll()
check("doubles counted", g.stats[side]["doubles"] >= 1)
v = g.view(ps[0])["backgammon"]
check("recap in the view", v["recap"] and set(v["recap"]["w"]) == {"hits", "doubles", "prime"})

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
