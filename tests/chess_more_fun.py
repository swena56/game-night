"""Chess #2189 (20 ideas to make it more fun): the shuffled back rank, the daily mate-in-one, king-and-pawn
endings, material odds.

    python3 tests/chess_more_fun.py
"""
import os
import random
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games import chess as C  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def game(bot=None, **settings):
    r = server.Room("CMF")
    a = r.add_player("Ann")
    if bot:
        r.add_bot(bot)
    else:
        r.add_player("Bo")
    r.switch_game("chess")
    r.settings.update(settings)
    r.start()
    return r, r.game, a


check("every puzzle is mate in one", all(C.mate_in_one(C.from_fen(f)) for f in C.MATE1))
for sd in range(30):
    p = C.shuffled(random.Random(sd))
    rank = "".join(x[1] for x in p.b[7])
    bs = [i for i, x in enumerate(rank) if x == "B"]
    rs = [i for i, x in enumerate(rank) if x == "R"]
    if not (bs[0] % 2 != bs[1] % 2 and rs[0] < rank.index("K") < rs[1] and p.b[0][rank.index("K")] == "bK" and not p.castle):
        check("shuffled back ranks are legal Chess960 starts", False, rank)
        break
else:
    check("shuffled back ranks are legal Chess960 starts", True)

r, g, a = game(variant="c960")
check("c960: a shuffled start, castling off", not g.pos.castle and len(C.legal(g.pos)) >= 16)

r, g, a = game(bot="normal", variant="mate1")
check("mate1: the person plays White, today's puzzle", g.seats[0] == a.id and C.mate_in_one(g.pos) and g.view(a)["chess"]["puzzle"] is not None)
mv = next(m for m in C.legal(g.pos) if (lambda after: C.in_check(after) and not C.legal(after))(C.apply(g.pos, m)[0]))
with r.cond:
    g.play(a, mv)
check("mate1: the mating move wins", r.phase == "over" and r.winner == a.id)

r, g, a = game(bot="normal", variant="endgame")
check("endgame: a king-and-pawn ending", sum(1 for row in g.pos.b for x in row if x) <= 5 and g.seats[0] == a.id)

r, g, a = game(odds="queen")
check("odds: White starts without its queen", not any(x == "wQ" for row in g.pos.b for x in row) and any(x == "bQ" for row in g.pos.b for x in row))
r, g, a = game(odds="rook")
check("odds: rook gone, queenside castling too", g.pos.b[7][0] is None and "wQ" not in g.pos.castle and "wK" in g.pos.castle)

print("\nall ok" if not fails else f"\n{len(fails)} FAILED: {fails}")
sys.exit(1 if fails else 0)
