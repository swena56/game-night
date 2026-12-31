"""Lucky Letters ideas #918–#937 (server side): wild letter in the view (#927), steal skips players who left
(#928), a timed-out bought vowel is refunded (#929), leaving mid-turn (#930), the solve breakdown (#931), the
jackpot rules in the view (#932), a repeated wrong solve doesn't cost the turn (#933), hard bots' vowels (#934),
cached candidates (#935), vowels-only warning (#936), more puzzles and tiers (#937).

    python3 tests/lucky_ideas.py
"""
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server  # noqa: E402
from games import lucky as L  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(n=3, **st):
    r = server.Room("LKI")
    ps = [r.add_player(f"P{k}") for k in range(n)]
    r.switch_game("lucky")
    r.settings.update({"lineup": "classic", "bonus": False, **st})   # one kind of round: the kinds have their own test
    r.start()
    return r, r.game, ps


r, g, ps = game(buy=True)
p = r.players[r.turn]
# #927
g.spin = {"id": 1, "wedge": L.WEDGES.index("wild"), "turns": 3, "end": 0, "by": p.id}
g.stage = "wheel"
g.resolve_spin()
v = g.view(p)["lucky"]
check("the wild letter is named in the view", v["wild"] and v["wild"] in g.called, v["wild"])
# #931/#933
g.stage = "spin"
try:
    g.act(p, {"type": "solve", "guess": "NOT THE ANSWER AT ALL"})
except GameError:
    pass
q = r.players[r.turn]
try:
    g.act(q, {"type": "solve", "guess": "not the answer, at all!"})
    check("a repeated wrong solve is refused without losing the turn", False)
except GameError as e:
    check("a repeated wrong solve is refused without losing the turn", r.turn == q.id, str(e))
g.bank[q.id] = 300
g.act(q, {"type": "solve", "guess": g.answer})
parts = g.last_answer["parts"]
check("the solve breakdown adds up", sum(x[1] for x in parts) == g.last_answer["won"], parts)

# #929 refund
r, g, ps = game(buy=True)
p = r.players[r.turn]
g.bank[p.id] = 400
g.act(p, {"type": "buy"})
g.on_timeout()
check("a timed-out bought vowel is refunded", g.bank[p.id] == 400)

# #928 steal skips someone who left
r, g, ps = game(n=4)
p = r.players[r.turn]
others = [x for x in ps if x.id != p.id]
g.total[others[0].id] = 5000
g.total[others[1].id] = 100
others[0].eliminated = True
g.wedge, g.value, g.stage = "steal", 300, "letter"
ch = next(c for c in g.answer if c in L.CONSONANTS)
g.call_letter(p, ch)
check("steal takes from the leader still playing", g.total[others[0].id] == 5000 and g.total[others[1].id] == 0)

# #930 leaving on your turn mid-wheel
r, g, ps = game(n=3)
p = r.players[r.turn]
g.do_spin(p)
g.on_leave(p)
check("a player leaving mid-spin passes the turn cleanly", r.turn != p.id and g.stage == "spin" and r.phase == "playing")
q = r.players[r.turn]
g.on_leave(q)
check("…and the last one left wins", r.phase == "over")

# #932 #936
r, g, ps = game()
v = g.view(ps[0])["lucky"]
check("view carries the jackpot rules", v["jackpotBase"] == 1000 and v["jackpotStep"] == 100)
g.called = set(L.CONSONANTS)
check("vowels-only flagged when only vowels are hidden", g.view(ps[0])["lucky"]["vowelsOnly"] == bool(g.hidden()))

# #934 #935
r, g, ps = game()
b = ps[0]; b.bot = "hard"
g.called = set("TNSR")
word = g.masked().split()[0]
c1, c2 = (L.bots.candidates(word, "NRST") for _ in range(2))
check("candidates are cached for the same board", c1 is c2)
g.stage, g.wedge, g.value = "vowel", "vowel", 100
r.turn = b.id
g.bot_turn(b)
check("a hard bot calls a vowel", any(v in g.called for v in L.VOWELS))

# #937
check("at least 140 puzzles", sum(len(x) for x in L.PUZZLES.values()) >= 140)
r, g, ps = game(level="easy", rounds=5)
check("easier puzzles when asked", all(L.difficulty(ph) <= 2 for _, ph in g.queue))

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
