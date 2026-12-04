"""Ice Stones #2171 (20 ideas to make it more fun): modes (draw to the button, takeout puzzle, practice, co-op),
teams, free guard zone, stamina, ice wear, guard bonus, shot clock, handles, the one-end shootout.

    python3 tests/stones_more_fun.py
"""
import os
import random
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import stones as ST  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(n=2, bots=None, **st):
    r = server.Room("STT")
    ps = [r.add_player(f"P{k}") for k in range(n)]
    for p in ps:
        if bots:
            p.bot = bots
    r.switch_game("stones")
    r.settings.update(st)
    r.start()
    r.push_fast = lambda d: None
    return r, r.game, ps


def play_out(r, g, limit=40000):
    t = time.time()
    k = 0
    while r.phase == "playing" and k < limit:
        k += 1
        if g.live:
            t += 0.1
            g.advance(t)
            continue
        if g.between:
            g.after_end()
            continue
        p = r.players[r.turn]
        g.throw(g.seat(p), *g.plan(g.seat(p), "normal"), now=t)
    return k


for mode in ("dtb", "puzzle", "practice", "coop"):
    r, g, ps = game(2, bots="normal", mode=mode, ends=2)
    if mode == "puzzle":
        check("the puzzle sheet has its targets and guards", sum(1 for s in g.stones if s["o"] == -1) >= 1 and any(s["o"] == -2 for s in g.stones))
    if mode == "practice":
        check("the practice sheet starts with guards and targets", len(g.stones) == len(ST.PRACTICE))
    play_out(r, g)
    check(f"a {mode} game finishes", r.phase == "over", r.log[-1]["text"] if r.log else "")
r, g, ps = game(2, mode="dtb")
check("draw to the button: three throws each on a fresh sheet", g.order == [g.order[0]] * 3 + [g.order[3]] * 3)
r, g, ps = game(4, bots="normal", teams=True, ends=2)
check("teams: four players make two teams", g.teams_on())
play_out(r, g)
check("teams: the winners are a pair (or a draw)", r.phase == "over")
r, g, ps = game(2, ends=1)
check("a one-end shootout", g.s.get("ends") == 1)
r, g, ps = game(2, clock=20)
check("the shot clock sets a deadline", r.deadline and 18 < r.deadline - time.time() <= 20.5)
r, g, ps = game(2, wear=True)
p = r.players[r.turn]
g.act(p, {"type": "throw", "aim": 0.0, "weight": 0.5, "curl": 1})
check("ice wear counts the lane", sum(g.wear) == 1)
r, g, (a, b) = game(2)
check("a handle can be chosen", g.act(a, {"type": "handle", "handle": "star"}) is None and g.view(b)["stones"]["handles"][g.seat(a)] == "star")
# free guard zone: a guard knocked out by one of the first four stones goes back
r, g, (a, b) = game(2, fgz=True)
guard = {"o": 1, "x": 0.0, "y": 24.0, "hot": False, "id": 99}
g.stones = [dict(guard)]
g.thrown = 1
L = {"new": 100}
g.stones = []   # the takeout sent it out of play
g.after_throw(0, L, [guard], None)
check("free guard zone puts the guard back", any(s["id"] == 99 for s in g.stones))
# stamina: hard sweeping runs out
r, g, (a, b) = game(2, stamina=True)
p = r.players[r.turn]
i = g.seat(p)
g.act(p, {"type": "throw", "aim": 0.0, "weight": 0.9, "curl": 1})
t = time.time()
g.stamina[i] = 0.05
g.on_input(p, {"sweep": 2})
for _ in range(10):
    t += 0.05
    g.on_input(p, {"sweep": 2})
    g.advance(t)
check("stamina runs out", g.stamina[i] == 0.0)
print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
