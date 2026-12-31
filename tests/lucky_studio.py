"""Lucky Letters, the studio round: 📈 rising stakes, ❓ take or flip, 🔒 locking in while you wait (and that nothing
gives the guess away), and a flick's power never choosing the wedge.

    python3 tests/lucky_studio.py
"""
import json
import os
import pickle
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import lucky as L  # noqa: E402
from games.base import GameError  # noqa: E402
from testkit import seasoned_players  # noqa: E402

seasoned_players()
fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail != '' else ''}")
    if not ok:
        fails.append(name)


def game(n=3, seed=1, **settings):
    r = server.Room(f"LS{seed}")
    ps = [r.add_player(nm) for nm in ("Ann", "Bo", "Cy", "Di")[:n]]
    r.switch_game("lucky")
    r.settings.update({"lineup": "classic", "bonus": False, **settings})   # one kind of round: the kinds have their own test
    r.start()
    r.lucky_seen = set()
    L.RECENT.clear()                        # (…nor may it depend on what these names have already met)
    r.game.start(ps, random.Random(seed))   # again, from a known seed (the room's own start isn't repeatable)
    return r, r.game, ps


def err(g, p, a):
    try:
        g.act(p, a)
    except GameError as e:
        return str(e)
    return None


def land(g, wedge):
    p = g.room.players[g.room.turn]
    g.act(p, {"type": "spin"})
    g.spin["wedge"] = g.wedges.index(wedge)
    g.on_timeout()
    return p


def waiting(r, ps):
    return [p for p in ps if p.id != r.turn]


# -- 📈 stakes
for rounds, want in ((2, [1, 2]), (3, [1, 1.5, 2]), (5, [1, 1, 1.5, 1.5, 2])):
    r, g, ps = game(rounds=rounds)
    got = []
    for k in range(rounds):
        got.append(g.stake())
        vals = [w["value"] for w in g.view(ps[0])["lucky"]["wedges"]]
        if vals != [int(w * want[k]) if isinstance(w, int) else w for w in g.wedges]:
            fails.append(f"wheel {rounds}/{k}")
        if k < rounds - 1:
            g.act(r.players[r.turn], {"type": "solve", "guess": g.answer})
            g.on_timeout()
    check(f"{rounds} puzzles: the cash wedges rise {want}", got == want, got)
p = land(g, 900)
n = g.answer.count(ch := next(c for c in g.answer if c in L.CONSONANTS))
g.act(p, {"type": "letter", "letter": ch})
check("the last puzzle pays double", g.bank[p.id] == 1800 * n, g.bank[p.id])
check("the spin is remembered as it read then", g.spin_log[-1]["label"] == "1800")
r, g, ps = game(stakes=False, rounds=2)
g.act(r.players[r.turn], {"type": "solve", "guess": g.answer})
g.on_timeout()
check("stakes off: nothing changes", g.stake() == 1 and g.view(ps[0])["lucky"]["stakes"] is None)
check("vowels are on sale by default", game()[1].view(ps[0])["lucky"]["buy"] == L.VOWEL_COST)

# -- ❓ mystery
seen = set()
for seed in range(12):
    r, g, ps = game(seed=seed)
    p = land(g, "mystery")
    g.bank[p.id] = 200
    g.act(p, {"type": "letter", "letter": next(c for c in g.answer if c in L.CONSONANTS)})
    if seed == 0:
        check("other actions wait for the choice", err(g, p, {"type": "spin"}) is not None and g.stage == "mystery")
        check("only the spinner chooses", err(g, waiting(r, ps)[0], {"type": "flip"}) is not None)
    g.act(p, {"type": "flip"})
    seen.add(g.bank[p.id])
check("a flip wins 1,500 or loses up to 500 (never below 0)", seen == {1700, 0}, seen)
for how in ("take", "timeout"):
    r, g, ps = game(seed=3)
    p = land(g, "mystery")
    g.act(p, {"type": "letter", "letter": next(c for c in g.answer if c in L.CONSONANTS)})
    g.act(p, {"type": "take"}) if how == "take" else g.on_timeout()
    check(f"{how}: the safe 500, and still your turn", g.bank[p.id] == 500 and g.stage == "spin" and r.turn == p.id)

# -- 🔒 locking in
r, g, ps = game(seed=4)
p = r.players[r.turn]
o, q = waiting(r, ps)
wrong = "".join("Q" if c.isalpha() else c for c in g.answer)
check("not on your own turn", err(g, p, {"type": "lock", "guess": g.answer}) is not None)
check("the word lengths must fit", err(g, o, {"type": "lock", "guess": "NO"}) is not None and o.id not in g.locks)
spect = server.Player("Watcher", "#fff", spectator=True)
people = {"rival": q, "spinner": p, "spectator": spect, "replay": server.REPLAY_VIEWER}


def seen_by(who):
    v = json.loads(json.dumps(r.view(who), default=str))
    return v


a_right = err(g, o, {"type": "lock", "guess": g.answer.lower()})
right = {k: seen_by(w) for k, w in people.items()}
own = seen_by(o)["lucky"]["locks"]["mine"]
check("the owner sees their guess and its bonus", own == {"guess": g.answer, "bonus": 750}, own)
check("nobody else sees the guess", all(g.answer not in json.dumps(v) for v in right.values()))
check("everyone sees who locked in", all(v["lucky"]["locks"]["in"] == [o.id] for v in right.values()))
check("once a puzzle", err(g, o, {"type": "lock", "guess": wrong}) is not None)
log_right = r.log[-1]["text"]
# the same with a wrong answer: identical reply, log and views apart from the guess itself
r2, g2, ps2 = game(seed=4)
o2 = waiting(r2, ps2)[0]
b_wrong = err(g2, o2, {"type": "lock", "guess": wrong})
check("right and wrong get the same reply and log", a_right is None and b_wrong is None and log_right == r2.log[-1]["text"].replace(o2.name, o.name))
m2 = g2.view(o2)["lucky"]["locks"]["mine"]
check("…and the same view, to the owner too", set(m2) == {"guess", "bonus"} and m2["bonus"] == own["bonus"])
# Bo's right lock pays when the spinner solves; an unlocked player gets nothing
g.act(p, {"type": "solve", "guess": g.answer})
check("a right lock pays when someone else solves", g.total[o.id] == 750 and g.total[q.id] == 0, g.total)
check("…and is named in the result", g.last_answer["locks"] == [{"id": o.id, "name": o.name, "won": 750}])
p2 = r2.players[r2.turn]
g2.act(p2, {"type": "solve", "guess": g2.answer})
check("a wrong lock costs nothing", g2.total[o2.id] == 0 and g2.last_answer["locks"] == [])
check("no locking while the answer is up", err(g, q, {"type": "lock", "guess": g.answer}) is not None)
g.on_timeout()
check("a new puzzle clears the locks", g.locks == {})
# later is worth less; solving it yourself pays the solve, not the lock
r, g, ps = game(seed=5)
o = waiting(r, ps)[0]
early = g.lock_bonus()
g.called |= set("RSTLNE")
check("a later lock is worth less", 250 <= g.lock_bonus() < early == 750, g.lock_bonus())
g.act(o, {"type": "lock", "guess": g.answer})
while r.turn != o.id:
    g.next_player(risk=False)
g.act(o, {"type": "solve", "guess": g.answer})
check("your own solve pays no lock bonus", g.total[o.id] == g.last_answer["won"] and not g.last_answer["locks"])
r, g, ps = game(seed=6)
land(g, "buzz")
check("no locking during a buzz", err(g, waiting(r, ps)[0], {"type": "lock", "guess": g.answer}) is not None)
r, g, ps = game(seed=6, vote=True)
check("no locking during a vote", err(g, ps[0], {"type": "lock", "guess": "X"}) is not None and not g.view(ps[0])["lucky"]["locks"]["can"])
r, g, ps = game(seed=7)
o = waiting(r, ps)[0]
g.category = "📝 Room puzzle"
r.lucky_custom = [{"phrase": g.answer, "by": o.id, "name": o.name, "used": True}]
check("the author of a room puzzle can't lock it in", "wrote" in (err(g, o, {"type": "lock", "guess": g.answer}) or ""))

# -- the flick
spins = []
for power in (None, 0, 0.25, 0.5, 1):
    r, g, ps = game(seed=8, mode="classic")
    out = []
    for _ in range(12):
        g.stage = "spin"
        g.act(r.players[r.turn], {"type": "spin", **({} if power is None else {"power": power})})
        out.append(g.spin["wedge"])
    spins.append((out, g.spin["secs"], g.spin["turns"]))
check("power never changes the wedge", all(s[0] == spins[0][0] for s in spins))
check("a harder flick turns longer", spins[1][1] == 3.2 and spins[4][1] == 4.8 and spins[1][2] < spins[4][2], [s[1:] for s in spins])
for bad in (-0.1, 1.01, float("nan"), float("inf"), "1", True, [], {}):
    r, g, ps = game(seed=8, mode="classic")
    check(f"power {bad!r} is refused", err(g, r.players[r.turn], {"type": "spin", "power": bad}) is not None and g.stage == "spin")

# -- a game saved before all this
r, g, ps = game(seed=9)
g.act(r.players[r.turn], {"type": "spin"})
st = dict(g.__dict__)
for k in ("stakes", "locks"):
    del st[k]
del st["spin"]["secs"]
old = L.Lucky.__new__(L.Lucky)
old.__setstate__(st)
v = old.view(ps[0])["lucky"]
check("an old save loads, unscaled", old.stake() == 1 and v["spin"]["secs"] == L.SPIN_SECS and v["locks"]["in"] == [])
old.on_timeout()
check("…and plays on", old.stage != "wheel")
check("a room with locks pickles", pickle.loads(pickle.dumps(g.locks)) == g.locks)

print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
