"""Hidden Banner #2190 (20 ideas to make it more fun): sample formations, the scout flare, the recap.

    python3 tests/banner_more_fun.py
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import banner as B  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(**settings):
    r = server.Room("BMF")
    ps = [r.add_player(nm) for nm in ("Ann", "Bo")]
    r.switch_game("banner")
    r.settings.update(settings)
    r.start()
    return r, r.game, ps


def counts(layout):
    out = {}
    for k in layout:
        out[k] = out.get(k, 0) + 1
    return out


r, g, ps = game()
for style in ("fortress", "rush", "balanced"):
    g.act(ps[0], {"type": "formation", "style": style})
    lay = ps[0].g.suggest
    check(f"{style}: the whole army, nothing more", counts(lay) == g.roster, counts(lay))
lay = None
g.act(ps[0], {"type": "formation", "style": "fortress"})
lay = ps[0].g.suggest
bi = lay.index("B")
check("fortress: the banner in a back corner with a snare beside", bi in (0, g.zw - 1) and lay[1 if bi == 0 else bi - 1] == "S")
g.act(ps[0], {"type": "formation", "style": "rush"})
front = ps[0].g.suggest[(g.depth - 1) * g.zw:]
check("rush: the dragon up front", "D" in front)

# --- flare
r, g, ps = game(flare=1)
for p in ps:
    g.act(p, {"type": "deploy", "layout": p.g.suggest})
check("battle on", g.stage == "battle")
me = r.players[r.turn]
foe_sq = next(sq for sq, pc in g.board.items() if pc["seat"] != me.g.seat)
hidden_before = sum(1 for c in g.view(me)["banner"]["cells"] if c["s"] != me.g.seat and c["k"])
g.act(me, {"type": "flare", "r": foe_sq[0], "c": foe_sq[1]})
lit = sum(1 for c in g.view(me)["banner"]["cells"] if c["s"] != me.g.seat and c["k"])
check("a flare lights up enemy pieces", lit > hidden_before, (hidden_before, lit))
try:
    g.act(me, {"type": "flare", "r": foe_sq[0], "c": foe_sq[1]})
    check("one flare each", False)
except GameError:
    check("one flare each", True)
mv = g.moves_for(me.g.seat)[0]
with r.cond:
    g.act(me, {"type": "move", "fr": mv[0][0], "fc": mv[0][1], "r": mv[1][0], "c": mv[1][1]})
other = r.players[r.turn]
mv2 = g.moves_for(other.g.seat)[0]
with r.cond:
    g.act(other, {"type": "move", "fr": mv2[0][0], "fc": mv2[0][1], "r": mv2[1][0], "c": mv2[1][1]})
after = sum(1 for c in g.view(me)["banner"]["cells"] if c["s"] != me.g.seat and c["k"] and not c["known"])
check("...and goes dark after a turn round", after == 0, after)
r2, g2, ps2 = game()
for p in ps2:
    g2.act(p, {"type": "deploy", "layout": p.g.suggest})
try:
    g2.act(r2.players[r2.turn], {"type": "flare", "r": 0, "c": 0})
    check("no flare by default", False)
except GameError:
    check("no flare by default", True)

# --- recap at the end
r, g, ps = game()
for p in ps:
    g.act(p, {"type": "deploy", "layout": p.g.suggest})
with r.cond:
    r.finish(ps[0], "test")
check("recap at the end", g.view(ps[0])["banner"]["recap"] and set(g.view(ps[0])["banner"]["recap"][0]) == {"scouted", "defused", "banners"})

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
