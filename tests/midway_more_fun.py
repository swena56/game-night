"""Midway Night #2179 (20 ideas to make it more fun): three bottles in a row, the corner cups back to back, three
different zones in a row, the ×2 token, the fixed booth order, the team target, the daily night, ticket sources.

    python3 tests/midway_more_fun.py
"""
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import midway as M  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


class Still(random.Random):
    def gauss(self, mu=0.0, sigma=1.0):
        return mu

    def random(self):
        return 0.99


def game(n=2, **settings):
    r = server.Room("MMF")
    ps = [r.add_player(nm) for nm in ("Ann", "Bo", "Cy", "Di")[:n]]
    r.switch_game("midway")
    r.settings.update(settings)
    r.start()
    return r, r.game, ps


def booth(g, kind):
    g.order[g.round_no - 1] = kind
    g.round_no -= 1
    g.new_round()
    g.on_timeout()
    g.rng = Still()


def throw(g, p, x, y, **extra):
    p.g.last_at = 0
    aim, power = g.to_throw(x, y)
    g.act(p, {"type": "throw", "aim": aim, "power": power, **extra})
    return p.g.shots[-1]


# --- fixed order
r, g, ps = game(booths=4, booth_order="fixed")
check("fixed booth order", g.order == list(M.BOOTHS), g.order)

# --- rings: three side by side in a row
r, g, ps = game()
booth(g, "rings")
p = ps[0]
row = 2
for col in range(3):
    bx, by = M.BOTTLES[row * 5 + col]
    sh = throw(g, p, bx, by)
check("three bottles side by side: row bonus", sh.get("row") and p.g.booth_src.get("rows") == M.ROW_BONUS, (sh.get("b"), p.g.booth_src))

# --- skee: corner cups back to back
r, g, ps = game()
booth(g, "skee")
p = ps[0]
throw(g, p, *M.SK_CUPS[0])
sh = throw(g, p, *M.SK_CUPS[1])
check("left cup then right cup: cups bonus", sh.get("cups") and p.g.booth_src.get("cups") == M.CUPS_BONUS, (sh.get("where"), p.g.booth_src))
r, g, ps = game()
booth(g, "skee")
p = ps[0]
throw(g, p, *M.SK_CUPS[0])
throw(g, p, 0, M.SK_CY)
sh = throw(g, p, *M.SK_CUPS[1])
check("...not with a throw in between", not sh.get("cups"))

# --- skee: three different zones in a row
r, g, ps = game()
booth(g, "skee")
p = ps[0]
shots = [throw(g, p, 0, y) for _, _, y in M.SK_RINGS[:3]]
check("50, 40, 30 in a row: mix bonus", shots[-1].get("mix"), [s_.get("where") for s_ in shots])

# --- ×2 token
r, g, ps = game()
booth(g, "skee")
p = ps[0]
for _ in range(M.TOKEN_AT):
    sh = throw(g, p, 0, M.SK_CY)
check("a clean streak earns a token", p.g.tokens == 1 and sh.get("token"))
before = p.g.tickets
sh = throw(g, p, 0, M.SK_CY, double=True)
check("spending it doubles the throw", sh.get("double") and p.g.tokens == 0 and p.g.tickets - before == sh["pts"] and sh["pts"] >= 100, sh["pts"])
try:
    throw(g, p, 0, M.SK_CY, double=True)
    check("no token, no double", False)
except GameError:
    check("no token, no double", True)

# --- sources add up
src = p.g.sources
check("ticket sources add up to the tickets", sum(src.values()) == p.g.tickets, (src, p.g.tickets))

# --- team target
r, g, ps = game(2, goal="team", booths=3)
v = g.view(ps[0])["midway"]
check("team target shown", v["team"]["target"] == M.TEAM_PER * 3 * 2)
for p in ps:
    p.g.tickets = M.TEAM_PER * 3
g.round_no = g.total
g.after_round()
check("target reached: everyone wins", r.phase == "over" and r.winner is not None)
r, g, ps = game(2, goal="team", booths=3)
g.round_no = g.total
g.after_round()
check("target missed: no winner", r.phase == "over" and r.winner is None)

# --- daily
a, b = game(daily=True)[1], game(daily=True)[1]
check("daily: the same booths in two rooms", a.order == b.order and a.day)

# --- bots play a whole night with the new scoring
import time  # noqa: E402
r2 = server.Room("MMB")
r2.add_player("Ann")
for k in range(2):
    bt = r2.add_player(f"B{k}")
    bt.bot = "hard"
r2.switch_game("midway")
r2.settings.update(booths=3, clock=30)
r2.start()
g2 = r2.game
err = None
try:
    for _ in range(400):
        if r2.phase != "playing":
            break
        if g2.stage == "play":
            for _k in range(12):   # a few rounds of bot throws, then the booth closes
                for o in g2.present():
                    o.g.next_at = o.g.last_at = 0
                if g2.bot_ready():
                    g2.bot_tick()
            for o in g2.present():
                if o.g.left:
                    o.g.left = 0
        g2.on_timeout()
except Exception as e:  # noqa: BLE001
    err = repr(e)
check("bots get through a night", err is None and r2.phase == "over", err or (r2.phase, g2.stage, g2.round_no))

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
