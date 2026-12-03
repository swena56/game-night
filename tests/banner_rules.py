#!/usr/bin/env python3
"""Hidden Banner (#544): fights, deploy checks, scouts, the shuttle rule, what each side may see, and the ends.

    python3 tests/banner_rules.py
"""
import json
import os
import random
import sys
from types import SimpleNamespace

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from games import banner as H  # noqa: E402
from games.base import GameError  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def raises(name, fn):
    try:
        fn()
        check(name, False, "no error")
    except GameError:
        check(name, True)


f = H.fight
check("higher rank wins", f("K", "G") == "win" and f("G", "K") == "lose")
check("equal ranks tie", f("P", "P") == "tie")
check("assassin slays the dragon when she strikes", f("A", "D") == "win")
check("the dragon still beats an assassin it attacks", f("D", "A") == "win")
check("a snare beats a dragon", f("D", "S") == "lose")
check("a sapper clears a snare", f("M", "S") == "win")
check("anything takes the banner", f("A", "B") == "win")


class Room:
    def __init__(self, **settings):
        self.settings = {"army": "full", "spyglass": 1, "timer": 0, **settings}
        self.players = {f"p{i}": SimpleNamespace(id=f"p{i}", name=f"P{i}", bot="hard", g=SimpleNamespace(),
                                                 spectator=False, eliminated=False) for i in range(2)}
        self.turn = None
        self.phase = "playing"
        self.result = None
        self.log = []
        self.deadline = None
        self.bot_at = 0

    def add_log(self, text, kind="info", **k): self.log.append((text, kind, k.get("to")))
    def begin_turn(self, pid): self.turn = pid
    def contenders(self): return list(self.players.values())
    def advance(self):
        ids = self.game.seats
        self.turn = ids[(ids.index(self.turn) + 1) % len(ids)]
    def finish(self, winner, text, **k): self.result = (winner, text); self.phase = "over"


def new(**settings):
    r = Room(**settings)
    g = H.HiddenBanner(r); r.game = g
    g.start(list(r.players.values()), random.Random(3))
    return r, g


r, g = new()
ps = [r.players[i] for i in g.seats]
check("10-row field for the full army", g.h == 10 and len(ps[0].g.suggest) == 24)
raises("deploy: wrong army rejected", lambda: g.act(ps[0], {"type": "deploy", "layout": ["D"] * 24}))
raises("deploy: junk rejected", lambda: g.act(ps[0], {"type": "deploy", "layout": "BBB"}))
raises("no moves before both deploy", lambda: g.act(ps[0], {"type": "move", "fr": 7, "fc": 0, "r": 6, "c": 0}))
g.act(ps[0], {"type": "deploy", "layout": ps[0].g.suggest})
v1 = g.view(ps[1])["banner"]
check("during setup the rival's pieces aren't sent", all(c["s"] == 1 for c in v1["cells"]), len(v1["cells"]))
g.act(ps[1], {"type": "deploy", "layout": ps[1].g.suggest})
check("battle starts once both deploy", g.stage == "battle" and r.turn == ps[0].id)
check("seat 0's back row is the bottom", g.board[(9, 0)]["seat"] == 0 and g.board[(0, 7)]["seat"] == 1)
check("seat 1's layout is mirrored to their left", g.board[(0, 7)]["k"] == ps[1].g.suggest[0])
v0 = g.view(ps[0])["banner"]
check("the rival's ranks are hidden", all(c["k"] is None for c in v0["cells"] if c["s"] == 1))
check("your own ranks are shown", all(c["k"] for c in v0["cells"] if c["s"] == 0))
check("the view never carries hidden kinds", '"k": null' in json.dumps(v0) and all(
    c["k"] is None for c in v0["cells"] if c["s"] == 1))
check("ruins split the middle", (4, 3) in g.ruins and (5, 4) in g.ruins and not g.inside(4, 3))
check("legal moves are offered on your turn", len(v0["moves"]) > 0)
check("no moves offered to the waiting side", g.view(ps[1])["banner"]["moves"] == [])

# a hand-made field for the fights
r, g = new()
ps = [r.players[i] for i in g.seats]
for p in ps:
    g.act(p, {"type": "deploy", "layout": p.g.suggest})
g.board = {}
put = lambda sq, seat, k: g.board.__setitem__(sq, {"id": len(g.board) + 100 * seat, "seat": seat, "k": k, "known": False, "moved": False, "far": False})
put((9, 0), 0, "B"); put((0, 7), 1, "B")
put((6, 0), 0, "C"); put((2, 0), 1, "G")
put((6, 6), 0, "A"); put((5, 6), 1, "D")
put((7, 7), 0, "M"); put((6, 7), 1, "S")
put((8, 3), 0, "K")
r.turn = ps[0].id
mv = g.moves_for(0)
check("a scout runs a straight line", ((6, 0), (3, 0)) in mv and ((6, 0), (2, 0)) in mv)
check("a scout can't jump over a piece", ((6, 0), (1, 0)) not in mv)
check("a knight moves one square", ((8, 3), (7, 3)) in mv and ((8, 3), (6, 3)) not in mv)
check("banners never move", not any(s == (9, 0) for s, _ in mv))
raises("can't move the rival's piece", lambda: g.act(ps[0], {"type": "move", "fr": 2, "fc": 0, "r": 3, "c": 0}))
raises("can't move into the ruins", lambda: g.act(ps[0], {"type": "move", "fr": 6, "fc": 6, "r": 5, "c": 4}))
raises("junk squares rejected", lambda: g.act(ps[0], {"type": "move", "fr": True, "fc": 0, "r": 3, "c": 0}))
g.act(ps[0], {"type": "move", "fr": 6, "fc": 6, "r": 5, "c": 6})
check("the assassin slays the dragon", g.board[(5, 6)]["k"] == "A" and g.lost[1] == ["D"])
check("both fighters are now known", g.board[(5, 6)]["known"])
check("the fight is in last", g.last["fight"] == "win" and g.last["d"] == "D")
v1 = g.view(ps[1])["banner"]
check("a known piece shows to the rival", next(c for c in v1["cells"] if (c["r"], c["c"]) == (5, 6))["k"] == "A")
# peek
r.turn = ps[1].id
raises("peek at your own piece rejected", lambda: g.act(ps[1], {"type": "peek", "r": 2, "c": 0}))
g.act(ps[1], {"type": "peek", "r": 8, "c": 3})
check("the spyglass is used up", ps[1].g.spy == 0)
check("the peek is a private log line", any(k == "private" and to == ps[1].id and "Knight" in t for t, k, to in r.log))
check("the peeker sees the piece", next(c for c in g.view(ps[1])["banner"]["cells"] if (c["r"], c["c"]) == (8, 3))["k"] == "K")
check("the owner still has the turn after a peek", r.turn == ps[1].id)
check("others don't see the peeked piece", next(c for c in g.view(ps[0])["banner"]["cells"] if (c["r"], c["c"]) == (8, 3))["k"] == "K"
      and not next(c for c in g.view(ps[0])["banner"]["cells"] if (c["r"], c["c"]) == (8, 3))["peek"])
g.act(ps[1], {"type": "move", "fr": 2, "fc": 0, "r": 3, "c": 0})
g.act(ps[0], {"type": "move", "fr": 7, "fc": 7, "r": 6, "c": 7})
check("a sapper clears a snare", g.board[(6, 7)]["k"] == "M" and "S" in g.lost[1])
# the shuttle rule
g.act(ps[1], {"type": "move", "fr": 3, "fc": 0, "r": 3, "c": 1})
g.act(ps[0], {"type": "move", "fr": 8, "fc": 3, "r": 8, "c": 4})
g.act(ps[1], {"type": "move", "fr": 3, "fc": 1, "r": 3, "c": 2})
g.act(ps[0], {"type": "move", "fr": 8, "fc": 4, "r": 8, "c": 3})
g.act(ps[1], {"type": "move", "fr": 3, "fc": 2, "r": 3, "c": 1})
g.act(ps[0], {"type": "move", "fr": 8, "fc": 3, "r": 8, "c": 4})
g.act(ps[1], {"type": "move", "fr": 3, "fc": 1, "r": 3, "c": 2})
raises("no fourth shuttle between the same squares", lambda: g.act(ps[0], {"type": "move", "fr": 8, "fc": 4, "r": 8, "c": 3}))
# capture the banner
g.board.pop((0, 7), None)
put((0, 7), 1, "B")
g.board[(1, 7)] = g.board.pop((6, 7))
g.act(ps[0], {"type": "move", "fr": 1, "fc": 7, "r": 0, "c": 7})
check("taking the banner wins", r.result and r.result[0] is ps[0] and "banner" in r.result[1], r.result)
check("everything is shown at the end", all(c["k"] for c in g.view(ps[1])["banner"]["cells"]))

# no movable pieces left loses
r, g = new(army="quick")
ps = [r.players[i] for i in g.seats]
check("quick army: 8×8, 16 pieces", g.h == 8 and len(ps[0].g.suggest) == 16)
for p in ps:
    g.act(p, {"type": "deploy", "layout": p.g.suggest})
g.board = {}
put((7, 0), 0, "B"); put((6, 0), 0, "G")
put((0, 7), 1, "B"); put((0, 6), 1, "S"); put((5, 0), 1, "C")
r.turn = ps[0].id
g.act(ps[0], {"type": "move", "fr": 6, "fc": 0, "r": 5, "c": 0})
check("a side with nothing that moves loses", r.result and r.result[0] is ps[0] and "nothing left" in r.result[1], r.result)

# timeout during setup deploys the suggestion; bots deploy and play from any state
r, g = new()
g.on_timeout()
check("setup timeout deploys both armies", g.stage == "battle")
for _ in range(60):
    if r.phase != "playing":
        break
    g.bot_turn(r.players[r.turn])
check("hard bots play on without errors", True)

# 3–4 players: a free-for-all on the 11×11 cross
class Room4(Room):
    def __init__(self, n, **settings):
        super().__init__(**settings)
        self.players = {f"p{i}": SimpleNamespace(id=f"p{i}", name=f"P{i}", bot="hard", g=SimpleNamespace(),
                                                 spectator=False, eliminated=False) for i in range(n)}

    def advance(self):
        ids = [i for i in self.game.seats if not self.players[i].eliminated]
        cur = self.game.seats.index(self.turn)
        for k in range(1, len(self.game.seats) + 1):
            nxt = self.game.seats[(cur + k) % len(self.game.seats)]
            if nxt in ids:
                self.turn = nxt
                return


for n in (3, 4):
    r = Room4(n)
    g = H.HiddenBanner(r); r.game = g
    g.start(list(r.players.values()), random.Random(n))
    ps = [r.players[i] for i in g.seats]
    check(f"{n} players: 11×11 field, 14 pieces each", g.h == g.w == 11 and all(len(p.g.suggest) == 14 for p in ps))
    for p in ps:
        g.act(p, {"type": "deploy", "layout": p.g.suggest})
    check(f"{n} players: every army on the field", len(g.board) == 14 * n and g.stage == "battle")
    check(f"{n} players: no piece on a cut-off corner or the ruins", all(g.inside(*sq) for sq in g.board))
    homes = {g.sides[pc["seat"]] for pc in g.board.values()}
    check(f"{n} players: armies on their own edges", homes == set(H.SIDES[n]))
    check(f"{n} players: banners on their back edge", all(g.is_back(pc["seat"], sq) for sq, pc in g.board.items() if pc["k"] == "B"))
    v = g.view(ps[1])["banner"]
    check(f"{n} players: other armies stay hidden", all(c["k"] is None for c in v["cells"] if c["s"] != 1))

r = Room4(4)
g = H.HiddenBanner(r); r.game = g
g.start(list(r.players.values()), random.Random(9))
ps = [r.players[i] for i in g.seats]
for p in ps:
    g.act(p, {"type": "deploy", "layout": p.g.suggest})
g.board = {}
for seat in range(4):
    sq = g.to_board(seat, 0)
    put(sq, seat, "B")
    put(g.to_board(seat, 1), seat, "G")
bsq = g.to_board(2, 0)
put((bsq[0] + 1, bsq[1]), 0, "C")
r.turn = ps[0].id
g.act(ps[0], {"type": "move", "fr": bsq[0] + 1, "fc": bsq[1], "r": bsq[0], "c": bsq[1]})
check("4 players: a captured banner knocks that army out", ps[2].eliminated and not any(pc["seat"] == 2 for pc in g.board.values()))
check("4 players: the game goes on", r.phase == "playing" and r.result is None)
check("4 players: the turn passes to the next army still in", r.turn == ps[1].id, r.turn)
g.on_leave(ps[1])
g.on_leave(ps[3])
check("4 players: last army standing wins", r.result and r.result[0] is ps[0], r.result)

# #733: the move cap is in the view (half as many again for 3–4 players)
r, g = new()
ps = [r.players[i] for i in g.seats]
check("#733 the view carries the move cap", g.view(ps[0])["banner"]["cap"] == H.PLY_CAP)
r4 = Room4(3); g4 = H.HiddenBanner(r4); r4.game = g4; g4.start(list(r4.players.values()), random.Random(1))
check("#733 3 players: the cap is 1.5×", g4.view(r4.players[g4.seats[0]])["banner"]["cap"] == int(H.PLY_CAP * 1.5))

# #735/#736: bots keep their last sapper for the snares, and big pieces leave still pieces to a nearby sapper
r, g = new()
ps = [r.players[i] for i in g.seats]
for p in ps:
    g.act(p, {"type": "deploy", "layout": p.g.suggest})
g.board = {}
put((9, 0), 0, "B"); put((0, 7), 1, "B"); put((0, 6), 1, "S")
put((5, 1), 0, "M"); put((4, 1), 1, "G")
g.board[(4, 1)]["moved"] = True; g.board[(4, 1)]["known"] = True
r.turn = ps[0].id
g.lost[1] = []
check("#735 enemy snares are counted", g.snares_left(0) == 4)
s_last = g.score(0, (5, 1), (4, 1), set(), "hard")
put((8, 5), 0, "M")
s_two = g.score(0, (5, 1), (4, 1), set(), "hard")
check("#735 the last sapper won't trade into a known guard", s_last < s_two - 1.5, f"{s_last:.2f} vs {s_two:.2f}")
g.board = {}
put((9, 0), 0, "B"); put((0, 7), 1, "B")
put((2, 2), 0, "D"); put((1, 2), 1, "G")     # a still, hidden piece one row from the enemy back
s_alone = g.score(0, (2, 2), (1, 2), set(), "hard")
put((3, 3), 0, "M")
s_near = g.score(0, (2, 2), (1, 2), set(), "hard")
check("#736 the dragon leaves a still piece to a nearby sapper", s_near < s_alone - 2.5, f"{s_near:.2f} vs {s_alone:.2f}")
# #735: with no big piece in danger the spyglass looks at a still piece by the enemy back row
g.ply = 30
ps[0].g.spy = 1; ps[0].g.peeked = []
ok = g.try_peek(ps[0], set(), random.Random(2))
check("#735 the spyglass looks at a still back-row piece", ok and ps[0].g.peeked[0] in (g.board[(1, 2)]["id"], g.board[(0, 7)]["id"]), ps[0].g.peeked)

# #732: the view names the square the back-and-forth rule rules out
r, g = new()
ps = [r.players[i] for i in g.seats]
for p in ps:
    g.act(p, {"type": "deploy", "layout": p.g.suggest})
g.board = {}
put((9, 0), 0, "B"); put((0, 7), 1, "B"); put((8, 3), 0, "K"); put((3, 0), 1, "G")
r.turn = ps[0].id
for a, b in [((8, 3), (8, 4)), ((3, 0), (3, 1)), ((8, 4), (8, 3)), ((3, 1), (3, 0)), ((8, 3), (8, 4)), ((3, 0), (3, 1))]:
    g.act(r.players[r.turn], {"type": "move", "fr": a[0], "fc": a[1], "r": b[0], "c": b[1]})
check("#732 the shuttle square is in the view", g.view(ps[0])["banner"]["shuttle"] == [8, 4, 8, 3], g.view(ps[0])["banner"]["shuttle"])

print("\n" + ("ALL OK" if not fails else f"{len(fails)} FAILED: {fails}"))
sys.exit(1 if fails else 0)
