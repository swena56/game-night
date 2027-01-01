"""Dice Brawl: picking fighters, each fighter's twist, the specials, and the classic rules with Fighters off.

    python3 tests/brawl_choices.py
"""
import os
import pickle
import sys
from unittest.mock import patch

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import brawl as B  # noqa: E402
from games.base import GameError  # noqa: E402

S, W, X, D, H = B.SKULL, B.SWORD, B.SMASH, B.SHIELD, B.HEART
fails = []


def check(name, ok, detail=""):
    print("ok  " if ok else "FAIL", name, detail if not ok else "")
    if not ok:
        fails.append(name)


def refused(g, p, a):
    try:
        g.act(p, a)
    except GameError:
        return True
    return False


def room(n=2, **settings):
    r = server.Room("TEST")
    ps = [r.add_player(x) for x in ("Ann", "Bo", "Cy", "Di")[:n]]
    r.switch_game("brawl")
    r.settings.update(settings)
    r.start()
    return r, r.game, ps


def duel(mine, theirs="gambler", n=2):
    """Everyone has picked; the player on turn fights as `mine`, the rest as `theirs`."""
    r, g, ps = room(n)
    for p in ps:
        g.act(p, {"type": "pick", "fighter": theirs})
    a = r.players[r.turn]
    a.g.fighter, a.g.gamble = mine, int(mine == "gambler")
    return r, g, a, [p for p in ps if p is not a]


# -- the pick
r, g, (ann, bo, cy) = room(3)
check("on by default: the match opens with a pick", g.stage == "pick" and r.turn is None and r.deadline)
check("no rolling before the pick", refused(g, ann, {"type": "roll"}))
check("unknown and malformed fighters are refused", all(refused(g, ann, {"type": "pick", "fighter": f}) for f in ("wizard", None, ["druid"], 3)))
g.act(ann, {"type": "pick", "fighter": "druid"})
v = g.view(bo)["brawl"]
check("a pick is secret, that you picked is not", v["fighter"] == {bo.id: None} and v["picked"] == [ann.id] and "druid" not in str({k: x for k, x in v.items() if k not in ("roster", "icons")}), v)
check("nor does the chip give it away", "🌿" not in g.meta(ann))
g.act(ann, {"type": "pick", "fighter": "duelist"})
check("you can change your mind", g.view(ann)["brawl"]["fighter"] == {ann.id: "duelist"})
g.act(bo, {"type": "pick", "fighter": "duelist"})
r.leave(cy)
check("someone leaving doesn't hold up the pick", g.stage == "play" and r.turn in (ann.id, bo.id))
check("then everyone sees who is who", g.view(bo)["brawl"]["fighter"][ann.id] == "duelist")
check("no picking once it has begun", refused(g, r.players[r.turn], {"type": "pick", "fighter": "druid"}))
r, g, ps = room(3)
g.on_timeout()
check("time up: fighters are dealt out", g.stage == "play" and all(p.g.fighter in B.FIGHTERS for p in ps) and r.turn)
r, g, ps = room(2)
r2 = pickle.loads(pickle.dumps(g.__dict__ | {"room": None}))
check("the pick can be saved", r2["stage"] == "pick")

# -- fighters
r, g, a, (b,) = duel("berserker")
g.dice, g.rolls = [W, W, S, S, D], 1
g.act(a, {"type": "fight", "target": b.id})
check("berserker: 2 swords and 2 skulls hit for 4", b.g.hp == 8, b.g.hp)
check("berserker: skulls alone do nothing", B.outcome([S, S, D, D, H], {"x": 0}, "x", 5, "berserker")["dmg"] == 0)
r, g, a, (b,) = duel("duelist")
b.g.guard = 2
g.dice, g.rolls = [W, W, S, S, H], 1
g.act(a, {"type": "fight", "target": b.id})
check("duelist: ignores one guard", b.g.hp == 11 and g.last["hits"][b.id] == [1, 1], g.last)
r, g, a, (b,) = duel("druid")
g.dice, g.rolls = [H, H, S, S, D], 1
g.act(a, {"type": "fight"})
check("druid: hearts at full health become guard", a.g.hp == 12 and a.g.guard == 3, a.g.guard)
r, g, a, (b,) = duel("guardian")
g.dice, g.rolls = [D, D, D, S, S], 1
g.act(a, {"type": "fight"})
up = a.g.guard
g.begin(a.id)
check("guardian: 4 guard up, 2 of it lasts into the next turn", up == 4 and a.g.guard == 2, (up, a.g.guard))
g.dice, g.rolls = [D, W, S, S, H], 1
g.act(a, {"type": "fight", "target": b.id})
check("guardian: what was kept adds to the new shield", a.g.guard == 3, a.g.guard)
r, g, a, (b,) = duel("gambler")
a.g.gamble = 1
check("gambler: nothing to gamble before a skull", refused(g, a, {"type": "gamble"}))
g.dice, g.held, g.rolls = [S, S, W, W, H], [True, True, False, False, False], 1
g.act(a, {"type": "gamble"})
check("gambler: only one skull is rerolled and no roll is spent", g.dice[1:] == [S, W, W, H] and g.rolls == 1 and r.turn == a.id)
check("gambler: the rest stay unlocked", g.held == [d == S for d in g.dice])
g.dice[0] = S
check("gambler: once a game", refused(g, a, {"type": "gamble"}) and a.g.gamble == 0)
r, g, a, (b,) = duel("druid")
g.dice, g.rolls = [S, S, W, W, H], 1
check("nobody else can gamble", refused(g, a, {"type": "gamble"}))

# -- specials
r, g, a, (b,) = duel("druid")
b.g.guard = 9
g.dice, g.rolls = [W, W, B.SWORD2, W, S], 1
g.act(a, {"type": "fight", "target": b.id})
check("flurry: 4 swords go through 9 guard", b.g.hp == 8 and g.last["specials"] == ["flurry"], b.g.hp)
r, g, a, (b,) = duel("berserker")
a.g.hp = 11
g.dice, g.rolls = [H, H, H, S, S], 1
g.act(a, {"type": "fight"})
check("second wind: heals past full", a.g.hp == 14, a.g.hp)
g.begin(a.id)
g.dice, g.rolls = [H, H, S, S, D], 1
g.act(a, {"type": "fight"})
check("ordinary hearts never lower health that is over full", a.g.hp == 14, a.g.hp)
r, g, a, (b,) = duel("berserker", "berserker")
g.dice, g.rolls = [D, D, D, S, S], 1
g.act(a, {"type": "fight"})
g.dice, g.rolls = [W, W, D, D, H], 1
g.act(b, {"type": "fight", "target": a.id})
check("fortress: 4 guard, and the parry costs 2", g.last["parried"] == {a.id: 2} and b.g.hp == 11, (a.g.guard, b.g.hp, g.last))
r, g, a, (b,) = duel("duelist")
b.g.hp = 1
g.dice, g.rolls = [W, S, S, H, H], 1
g.act(a, {"type": "fight", "target": b.id})
check("a knockout is marked for the screen", g.last["ko"] == [b.id] and r.phase == "over")

# -- off, and matches saved before fighters existed
r, g, ps = room(2, fighters=False)
a, b = r.players[r.turn], next(p for p in ps if p.id != r.turn)
b.g.guard = 9
g.dice, g.rolls = [W, W, W, W, S], 1
g.act(a, {"type": "fight", "target": b.id})
check("off: no pick, no specials", b.g.hp == 12 and a.g.hp == 11 and not g.last["specials"])
r, g, ps = room(2, fighters=False)
for k in ("fighters", "stage"):
    g.__dict__.pop(k, None)
for p in ps:
    for k in ("fighter", "fort", "gamble"):
        p.g.__dict__.pop(k, None)
del r.settings["fighters"]
a = r.players[r.turn]
g.view(a)
g.meta(a)
with patch.object(g.rng, "randint", side_effect=[W, D, D, D, S]):
    g.act(a, {"type": "roll"})
g.act(a, {"type": "fight", "target": next(p.id for p in ps if p is not a)})
check("a match saved before fighters plays on as classic", a.g.guard == 3)

sys.exit(1 if fails else 0)
