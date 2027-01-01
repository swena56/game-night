"""Game Show scoring, privacy, clocks and saved rooms. Run python3 tests/lucky_show.py."""
import pickle
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server
from games import lucky as L
from games.base import GameError


def game(n=3, **settings):
    r = server.Room("SHOW")
    seats = [r.add_player(name) for name in ("Ada", "Ben", "Cam", "Dan", "Eve", "Fin")[:n]]
    r.switch_game("lucky")
    r.settings.update({"lineup": "classic", "bonus": False, **settings})   # one kind of round: the kinds have their own test
    r.start()
    g = r.game
    g.start(seats, random.Random(17))
    return r, g, sorted(seats, key=lambda q: q.id != r.turn)


def refused(g, q, **action):
    try:
        g.act(q, action)
    except GameError:
        return
    raise AssertionError(action)


def pick(g, q, ch):
    g.act(q, {"type": "pick", "letter": ch, "turn": g.room.turn, "round": g.round, "calls": len(g.called)})


def call(g, q, ch, wedge=500):
    g.act(q, {"type": "spin", "power": 0})
    assert g.spin["secs"] == 2.2
    g.spin["wedge"] = g.wedges.index(wedge)
    g.on_timeout()
    g.act(q, {"type": "letter", "letter": ch})


phrases = [x for deck in L.PUZZLES.values() for x in deck]
assert len(phrases) == len(set(phrases)) >= 350 and len(L.PUZZLES) >= 16
assert all(4 <= len(x) <= 40 and x == L.tidy(x) and L.difficulty(x) in (1, 2, 3) for x in phrases)
assert all(max(map(len, x.split())) <= 16 for x in phrases)   # (more about them in lucky_puzzles.py)

r, g, (a, b, c) = game()
assert g.show
g.answer = "BOARD GAME NIGHT"
pick(g, b, "T")
pick(g, b, "B")
assert g.view(b)["lucky"]["pick"]["mine"] == "B"
assert all(g.view(q)["lucky"]["pick"]["mine"] is None for q in (a, c, server.REPLAY_VIEWER))
assert not g.can_pick(a) and not g.can_pick(server.REPLAY_VIEWER)
call(g, a, "B")
refused(g, b, type="pick", letter="D", calls=0, turn=a.id, round=g.round)
for ch in "RD":
    pick(g, b, ch)
    call(g, a, ch)
assert g.total[b.id] == 450 and not g.can_pick(b)
assert g.hits == 3 and g.total[a.id] == 250 and g.bank[a.id] == 1500
call(g, a, "G")
assert g.total[a.id] == 250
pick(g, c, "N")
g.next_player()
assert g.hits == 0 and not g.picks

for n in (4, 6):
    r, g, seats = game(n, teams=True)
    assert sum(map(g.can_pick, seats)) == n - 2
    g.category = "📝 Room puzzle"
    author = next(q for q in seats if g.can_pick(q))
    r.lucky_custom = [{"phrase": g.answer, "by": author.id}]
    assert not g.can_pick(author)

r, g, (a, b) = game(2)
g.answer = "CAT"
g.total[b.id] = 500
call(g, a, "Z")
assert r.turn == b.id   # a wrong letter ends the turn, in last place too
g.called = set("CA")
call(g, b, "T", "mystery")
assert g.stage == "mystery"
g.act(b, {"type": "take"})
assert g.stage == "solved" and g.last_answer["by"] == b.name and g.bank[b.id] == 500

for wedge in ("peek", "wild", 500):
    r, g, (a, b) = game(2)
    g.answer, g.called = "CAT", set("CA")
    if wedge == 500:
        call(g, a, "T")
    else:
        g.wedges[0] = wedge   # (peek is only on wheels saved before the 24-wedge one)
        g.do_spin(a)
        g.spin["wedge"] = 0
        g.on_timeout()
    assert g.stage == "solved" and g.last_answer["by"] == a.name

r, g, (a, b, c) = game(rounds=2)
for _ in range(2):
    g.solve(r.players[r.turn], g.answer)
    g.on_timeout()
assert g.stage == "grand" and g.answer not in [x[1] for x in g.queue]
assert g.answer in r.lucky_seen and r.turn is None
before = dict(g.total)
refused(g, a, type="grand", guess="!")
g.act(a, {"type": "grand", "guess": g.answer})
refused(g, a, type="grand", guess=g.answer)
assert g.view(a)["lucky"]["grand"]["mine"] == (g.answer, 3000)
for q in (b, c, server.REPLAY_VIEWER):
    v = g.view(q)["lucky"]
    assert v["grand"]["mine"] is None and v["results"] is None and g.answer not in repr(v)
assert g.answer not in repr(r.log) and g.total == before
saved = pickle.loads(pickle.dumps(r))
end, due = saved.game.grand_end, saved.deadline
saved.game.on_restore(20)
assert saved.game.grand_end == end + 20 and saved.deadline == due + 20
assert saved.game.final_guess == g.final_guess
g.on_timeout()
assert len(g.called) == 1 and g.grand_value() == 2750
g.act(b, {"type": "grand", "guess": g.answer})
assert r.phase == "playing"
g.on_leave(c)
assert r.phase == "over" and g.total[a.id] == before[a.id] + 3000 and g.total[b.id] == before[b.id] + 2750
assert len(g.grand_results) == 2 and g.archive()[-1]["answer"] == g.answer
assert len(g.view(a)["lucky"]["standings"]) == 2

for n in range(2, 7):
    r, g, seats = game(n)
    r.turn = None
    g.start_grand()
    g.answer = "THE QUICK BROWN FOX"
    for _ in range(9):
        g.on_timeout()
        assert g.hidden()
    assert g.grand_value() == 750
    g.on_timeout()
    assert r.phase == "over" and not r.winner and not any(g.total.values())

r, g, (a, b) = game(2)
r.turn = None
g.start_grand()
g.answer = "CAT"
g.act(a, {"type": "grand", "guess": "DOG"})
for _ in range(9):
    g.on_timeout()
assert len(g.hidden()) == 1 and g.grand_value() == 2500
g.act(b, {"type": "grand", "guess": "CAT"})
assert r.winner == b.id and g.total[a.id] == 0

# Filling the author's board hands the solve to the next contestant exactly once,
# even when that solve also ends the match and clears the turn.
for rounds in (1, 2):
    r, g, (author, other) = game(2, rounds=rounds, final="none")
    g.category, g.answer, g.called = "📝 Room puzzle", "CATS", set("CAT")
    r.lucky_custom = [{"phrase": g.answer, "by": author.id}]
    call(g, author, "S")
    assert len(g.archive()) == len(g.played) == 1
    assert g.total == {author.id: 0, other.id: L.SOLVE_MIN + L.PURE_BONUS}
    assert (r.phase == "over") == (rounds == 1)

# The author must be able to take part in every finale. A coded pack can
# still supply those puzzles, provided the given letters leave a blank.
r, g, (a, b) = game(2, rounds=1, pack="custom")
r.lucky_pack = L.read_pack("Nest\nRest\nTest\nSent\nRent", a)
for kind in ("grand", "wager", "bonus"):
    g.category, g.answer = g.finale_puzzle(kind)
    assert not g.wrote_it(a)
r.lucky_pack["by"] = None
for kind in ("wager", "bonus"):
    _, phrase = g.finale_puzzle(kind)
    assert any(ch.isalpha() and ch not in L.FINAL_GIVEN for ch in phrase)

# A private wager stays put. Losing money, solving for zero and timing out
# are different outcomes, even after the winner has played a bonus puzzle.
r, g, (a, b, c, d) = game(4, rounds=1, final=True, bonus=True)
g.total = {p.id: 1000 for p in (a, b, c, d)}
g.start_wager()
assert g.view(a)["lucky"]["category"] == g.final_cat and not g.view(a)["lucky"]["board"]
g.wager(a, 700)
refused(g, a, type="wager", amount=500)
assert g.view(b)["lucky"]["final"]["mine"] is None
g.wager(b, 0)
g.wager(c, 400)
g.wager(d, 200)
answer = g.answer
g.final_solve(a, answer)
g.final_solve(b, answer)
g.final_solve(c, "WRONG")
assert answer not in repr(g.view(d)) and not g.archive()
g.on_timeout()
assert g.stage == "results" and g.bonus["p"] == a.id
rows = {row["id"]: (row["correct"], row["won"]) for row in g.grand_results}
assert rows == {a.id: (True, 700), b.id: (True, 0), c.id: (False, -400), d.id: (False, -200)}
assert g.total == {a.id: 1700, b.id: 1000, c.id: 600, d.id: 800}
assert g.archive()[-1]["wager"] and g.archive()[-1]["won"] == 700
before_bonus = g.view(a)["lucky"]["standings"]
g.open_bonus()
g.bonus["prize"] = 10000
g.bonus_end(True)
report = g.view(a)["lucky"]["report"]
assert g.total[a.id] == 11700 and g.view(a)["lucky"]["standings"] == before_bonus
assert report["played"][-2]["answer"] == answer and report["played"][-2]["won"] == 700
assert set(report["played"][-2]["by"]) == {a.id, b.id}

# The winning pair includes the computer partner, even though only humans
# receive room points. The highest individual score belongs to another team.
r, g, seats = game(4, rounds=1, final="none", teams=True, bonus=True)
g.total = dict(zip(g.seats, (1100, 1900, 1200, 100)))
r.players[g.seats[0]].bot = "normal"
g.end_show()
assert g.bonus["p"] == g.seats[2] and g.bonus["team"] == g.seats[::2]
g.open_bonus()
g.bonus_end(False)
report = g.view(seats[0])["lucky"]["report"]
assert report["winners"] == g.seats[::2]
assert [row["score"] for row in report["teams"]] == [2300, 2000]

r, g, seats = game(mode="classic")
g.do_spin(seats[0], 1)
assert g.spin["secs"] == 4.8
state = vars(g).copy()
for name in ("show", "grand_results", "pick_total", "hot_total", "picks", "pick_won", "hits"):
    del state[name]
legacy = L.Lucky.__new__(L.Lucky)
legacy.__setstate__(state)
assert legacy.view(seats[0])["lucky"]["mode"] == "classic"
print("Game Show rules, privacy, timing, archives, teams and compatibility all ok")
