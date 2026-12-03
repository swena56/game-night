"""Hearts 🌙 Shooter's choice (off by default: everyone else +26). With it on, a moon shot takes −26 off the
shooter's score unless +26 to the rest ends the game with the shooter lowest, or the shooter already leads.
The view also says who holds the Q♠ (and the J♦) this hand.

    python3 tests/hearts_moon.py
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
import testkit  # noqa: E402
testkit.seasoned_players()  # these rules play a locked card game (#556)

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


ALL = ["QS"] + [r + "H" for r in "23456789TJQKA"]


def table(moon, scores, bot_shooter=True):
    r = server.Room("TEST")
    ps = [r.add_player(n) for n in ("Ann", "Bo", "Cy", "Di")]

    r.switch_game("hearts")
    if moon is not None:
        r.settings["moon"] = moon
    r.start()
    g = r.game
    ps = [r.players[pid] for pid in g.seats]   # in seat order: ps[0] takes everything
    if bot_shooter:
        ps[0].bot = "normal"   # a bot shooter's choice is made for it (a human picks: see #662 below)
    g.scores = list(scores)
    g.taken = [list(ALL), [], [], []]
    return r, g, ps


r, g, ps = table(None, [40, 30, 30, 30])
check("view: who holds the Q♠", g.view(ps[1])["hearts"]["queenAt"] == 0)
g.end_hand()
check("default: everyone else +26", g.scores == [40, 56, 56, 56], g.scores)

r, g, ps = table("choice", [40, 30, 30, 30])
g.end_hand()
check("choice, trailing: −26 for the shooter", g.scores == [14, 30, 30, 30], g.scores)

r, g, ps = table("choice", [20, 30, 40, 50])
g.end_hand()
check("choice, leading: +26 to the rest", g.scores == [20, 56, 66, 76], g.scores)

r, g, ps = table("choice", [60, 50, 80, 70])
g.end_hand()
check("choice: +26 ends the game with the shooter lowest", r.phase == "over" and r.winner == g.seats[0], (g.scores, r.phase))

r, g, ps = table("choice", [90, 50, 80, 70])
g.end_hand()
check("choice: never hands the game to someone else", r.phase == "playing" and g.scores[0] == 64, g.scores)

# #662: a human shooter chooses; the clock (or leaving) picks the better choice for them
r, g, ps = table("choice", [40, 30, 30, 30], bot_shooter=False)
g.end_hand()
check("a human shooter is asked", g.stage == "moon" and r.turn == ps[0].id and g.scores == [40, 30, 30, 30])
v = g.view(ps[0])["hearts"]["moon"]
check("the shooter sees both outcomes", v and v["others"] == [40, 56, 56, 56] and v["self"] == [14, 30, 30, 30] and v["best"] == "self", v)
check("nobody else gets the choice", g.view(ps[1])["hearts"]["moon"] is None and not g.bot_ready())
try:
    g.act(ps[1], {"type": "moon", "pick": "self"})
    check("only the shooter may choose", False)
except Exception:
    check("only the shooter may choose", True)
g.act(ps[0], {"type": "moon", "pick": "others"})
check("the shooter's own pick stands (even the weaker one)", g.scores == [40, 56, 56, 56] and g.stage == "score", g.scores)
r, g, ps = table("choice", [40, 30, 30, 30], bot_shooter=False)
g.end_hand()
g.on_timeout()
check("no answer: the better choice is taken", g.scores == [14, 30, 30, 30] and g.stage == "score", g.scores)
check("Hearts ranks low scores first", g.low_wins and g.standings()[0]["id"] == ps[0].id, g.standings())

print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
