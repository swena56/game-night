"""#589 Reversi: with 🌊 Tidal wave on, an endgame hint for a move that flips 8+ (and leaves the mover a move)
is marked `again`, so the page says the corner is only exposed if the board stayed as it is.

    python3 tests/reversi_tidal_hint.py
"""
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from games import reversi as R  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


found = None
for seed in range(400):
    rng = random.Random(seed)
    board = [None] * 64
    board[27] = board[36] = 1
    board[28] = board[35] = 0
    me = 0
    while True:
        moves = R.placements(board, me)
        if not moves:
            me = 1 - me
            if not R.placements(board, me):
                break
            continue
        if board.count(None) <= 16:
            for c in moves:
                n = len(R.flips(board, me, c))
                after = R.play(board, me, c)
                if n >= R.WAVE and R.placements(after, me):
                    found = (board[:], me, c)
                    break
        if found:
            break
        board = R.play(board, me, rng.choice(moves))
        me = 1 - me
    if found:
        break

check("found a wave move in an endgame", found is not None)
if found:
    board, me, c = found
    on, off = R.endgame_hints(board, me, True)[c], R.endgame_hints(board, me, False)[c]
    check("tidal on: hint says the mover goes again (#589)", on["again"] is True, on)
    check("tidal off: no extra turn", off["again"] is False, off)
    small = [m for m, h in R.endgame_hints(board, me, True).items() if h["flips"] < R.WAVE]
    check("small moves never claim another turn", all(not R.endgame_hints(board, me, True)[m]["again"] for m in small))
js = open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "static/games/reversi.js")).read()
check("page words the again case as conditional", "info.again" in js and "if the board stayed as it is" in js)

print("all ok" if not fails else "FAILED")
sys.exit(1 if fails else 0)
