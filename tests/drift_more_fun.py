"""Sky Drift #2187 (20 ideas to make it more fun): the gold pennant, thermals, the anchor, the double-sweep point,
teams, the daily sky, the quick 6-turn game, the wind-shift countdown and the recap counters.

    python3 tests/drift_more_fun.py
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import drift as D  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(n=2, bots=0, **settings):
    r = server.Room("DMF")
    ps = [r.add_player(nm) for nm in ("Ann", "Bo", "Cy", "Di")[:n]]
    for k in range(bots):
        b = r.add_player(f"B{k}")
        b.bot = "hard"
        ps.append(b)
    r.switch_game("drift")
    r.settings.update(settings)
    r.start()
    return r, r.game, ps


def turn(r, g, picks):
    for p, (ch, burn) in picks.items():
        g.ready_at = 0
        with r.cond:
            g.act(p, {"type": "fly", "choice": ch, "burn": burn})


# --- thermals lift a balloon a layer
winds = [(0, 3)] * D.LAYERS          # everything blows east, 3 cells
p = D.step_path(2, 2, 0, "hold", False, winds, thermals=[[3, 2]])
check("a thermal lifts the rest of the drift a layer", p[-1][2] == 1 and p[1][2] == 1, p)
p = D.step_path(2, 2, 3, "hold", False, winds, thermals=[[3, 2]])
check("...not past the top layer", p[-1][2] == 3)
r, g, ps = game()
check("thermals on the map", 1 <= len(g.thermals) <= D.THERMALS)

# --- anchor
r, g, ps = game(storm=0)
a, b = ps
start = list(g.pos[a.id])
turn(r, g, {a: ("anchor", False), b: ("hold", False)})
check("anchored: stays put", g.pos[a.id] == start and g.anchors[a.id] == 0)
try:
    g.ready_at = 0
    g.act(a, {"type": "fly", "choice": "anchor"})
    check("one anchor a game", False)
except GameError:
    check("one anchor a game", True)

# --- gold pennant
r, g, ps = game(storm=0)
a, b = ps
g.winds = [(0, 2)] * D.LAYERS
x, y, z = g.pos[a.id]
g.pennants = [[0, g.h - 1]] * len(g.pennants)
g.gold = {"at": [min(g.w - 1, x + 2), y], "until": g.turn_no + 2}
sc = g.score[a.id]
turn(r, g, {a: ("hold", False), b: ("hold", False)})
check("the gold pennant pays more", g.score[a.id] - sc >= D.GOLD_PTS and g.gold is None, g.score[a.id] - sc)
g.gold = {"at": [0, 0], "until": g.turn_no - 1}
g.tick_gold()
check("an untaken gold pennant blows away", g.gold is None or g.gold["at"] != [0, 0])

# --- teams
r, g, ps = game(4, teams=True)
for k, p in enumerate(ps):
    g.score[p.id] = [3, 1, 3, 4][k]
with r.cond:
    g.end()
check("teams: pennants count together", r.phase == "over" and r.winner in (ps[0].id, ps[2].id))

# --- quick game, daily, view bits
r, g, ps = game(turns=6)
check("a quick 6-turn game", g.turns == 6)
a1, b1 = game(daily=True)[1], game(daily=True)[1]
check("daily: the same sky in two rooms", a1.winds == b1.winds and a1.pennants == b1.pennants and a1.day)
v = g.view(ps[0])["drift"]
check("view: shift countdown, thermals, anchors, recap", v["shiftIn"] >= 1 and "thermals" in v and v["anchors"][ps[0].id] == 1
      and "burns" in v and "throws" in v)

# --- bots play a whole game with the new bits
r, g, ps = game(1, bots=3, turns=10)
err = None
try:
    for _ in range(40):
        if r.phase != "playing":
            break
        g.ready_at = 0
        if g.waiting_on() and not g.waiting_on()[0].bot:
            g.act(g.waiting_on()[0], {"type": "fly", "choice": "hold"})
        with r.cond:
            g.bot_tick()
except Exception as e:  # noqa: BLE001
    err = repr(e)
check("bots finish a game", err is None and r.phase == "over", err or (r.phase, g.turn_no))

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
