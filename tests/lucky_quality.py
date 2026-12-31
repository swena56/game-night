"""Lucky Letters: the wheel and rules that came from the Wheel of Fortune round. 24 wedges, Bankrupt, vowels that are
only bought, the wheel that locks without consonants, vacation cards and the Classic format's Top Dollar.
    python3 tests/lucky_quality.py"""
import json
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server  # noqa: E402
from games import lucky as L  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail != '' else ''}")
    if not ok:
        fails.append(name)


def game(**settings):
    random.seed(4)
    r = server.Room("LQ")
    ps = [r.add_player("Ann"), r.add_player("Bo")]
    r.switch_game("lucky")
    r.settings.update({"mode": "classic", **settings})
    r.start()
    return r, r.game, ps


def err(g, p, **a):
    try:
        g.act(p, a)
    except GameError as e:
        return str(e)
    return ""


def land(g, wedge):
    p = g.room.players[g.room.turn]
    g.act(p, {"type": "spin"})
    g.spin["wedge"] = g.wedges.index(wedge)
    g.on_timeout()
    return p


def right(g):
    return next(c for c in g.answer if c in L.CONSONANTS and c not in g.called)


# -- the wheel
r, g, ps = game(rounds=5, stakes=False)
for n, top in enumerate((2500, 3500, 3500, 5000, 5000), 1):
    w = g.wedges
    check(f"puzzle {n}: 24 wedges, Top Dollar {top:,} beside a Bankrupt", len(w) == 24 and w[2:4] == ["bust", top] and w.count("bust") == 2
          and w.count("mystery") == (2 if n == 2 else 1), w)
    g.act(r.players[r.turn], {"type": "solve", "guess": g.answer})
    if n < 5:
        g.on_timeout()
r, g, ps = game()
labels = [w["label"] for w in g.view(ps[0])["lucky"]["wedges"]]
check("the wheel says BANKRUPT and VACATION, and has no vowels", "BANKRUPT" in labels and "🏝️ VACATION" in labels and "✨ VOWEL" not in labels, labels)

# -- 🏝️ a vacation: call right for the card, lose it to a Bankrupt, win it with a solve
p = land(g, "trip")
g.act(p, {"type": "letter", "letter": right(g)})
icon, name, value, note = L.TRIPS[g.trips[p.id]]
check("the view shows the card", g.view(p)["lucky"]["trips"][p.id][1:] == [name, icon, value, note])
g.tickets[p.id] = 1
land(g, "bust")
check("a Bankrupt takes the bank and the card, and a Free Spin ticket saves the turn", g.bank[p.id] == 0 and not g.trips and r.turn == p.id and not g.tickets)
p = land(g, "trip")
g.act(p, {"type": "letter", "letter": right(g)})
icon, name, value, note = L.TRIPS[g.trips[p.id]]
g.act(p, {"type": "solve", "guess": g.answer})
check("a solve pays the card's own value", [f"{icon} {name}", value] in g.last_answer["parts"], g.last_answer["parts"])

# -- the lock: other consonants are still unused, but none of them is in the phrase
r, g, ps = game()
p = r.players[r.turn]
g.called = {c for c in g.answer if c in L.CONSONANTS}
check("no consonant left in the phrase: the wheel is locked", not g.consonants_left() and "consonants" in err(g, p, type="spin"))
check("…with an empty bank there's still a way out", "costs" in err(g, p, type="buy") and not err(g, p, type="pass") and r.turn != p.id)
r, g, ps = game(buy=False)
check("vowels off: none to buy", "switched off" in err(g, r.players[r.turn], type="buy"))

# -- whole matches of computer players, with every view that goes out
for k, opts in enumerate(({"rounds": 3}, {"rounds": 3, "vote": True, "speed": True, "final": True}, {"rounds": 2, "teams": True, "bust": False},
                          {"rounds": 3, "buy": False}, {"mode": "show", "rounds": 5, "buy": False})):
    random.seed(k)
    r = server.Room(f"LQS{k}")
    ps = [r.add_player(f"B{i}") for i in range(4)]
    r.switch_game("lucky")
    r.settings.update({"mode": "classic", **opts})
    r.start()
    for i, p in enumerate(ps):
        p.bot = ("easy", "normal", "hard")[i % 3]
    steps = 0
    while r.phase == "playing" and steps < 1500:
        steps += 1
        r.game.bot_tick() if r.game.bot_ready() else r.game.on_timeout()
        json.dumps(r.view(ps[0]), default=str)
    check(f"computer players finish a match: {opts}", r.phase == "over", f"{steps} steps")

print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
