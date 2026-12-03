"""Go ⚔️ Atari Go (off by default): the first capture wins; in normal Go a capture just counts.

    python3 tests/go_atari.py
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402
from games.go import unsettled_stones  # noqa: E402

fails = []


def check(name, ok, detail=""):
    print(f"{'ok  ' if ok else 'FAIL'} {name}{f'  ({detail})' if detail else ''}")
    if not ok:
        fails.append(name)


def corner(variant):
    """White stone in the corner, black on one side: black captures with the other."""
    r = server.Room("TEST")
    ann, bo = (r.add_player(n) for n in ("Ann", "Bo"))
    r.switch_game("go")
    if variant:
        r.settings["variant"] = variant
    r.start()
    g = r.game
    black, white = (r.players[i] for i in g.seats)
    g.act(black, {"type": "move", "r": 0, "c": 1})
    g.act(white, {"type": "move", "r": 0, "c": 0})
    g.act(black, {"type": "move", "r": 1, "c": 0})
    return r, g, black


r, g, black = corner(None)
check("normal Go: a capture plays on", r.phase == "playing" and g.board[0][0] is None)
r, g, black = corner("atari")
check("Atari Go: the first capture wins", r.phase == "over" and r.winner == black.id)

board = [["b", "b", "b"], ["b", "w", "b"], ["b", None, "b"]]
check("advisory marks a group in atari", [1, 1] in unsettled_stones(board))

# #658: the ko point is marked for the player who can't retake there
from games.go import key  # noqa: E402
r = server.Room("TEST")
ann, bo = (r.add_player(n) for n in ("Ann", "Bo"))
r.switch_game("go")
r.start()
g = r.game
black, white = (r.players[i] for i in g.seats)
n = len(g.board)
g.board = [[None] * n for _ in range(n)]
for y, x in ((0, 1), (1, 0), (2, 1)):
    g.board[y][x] = "b"
for y, x in ((0, 2), (1, 3), (2, 2), (1, 1)):
    g.board[y][x] = "w"
g.history = {key(g.board)}
r.turn = black.id
check("no ko point before the capture", g.view(white)["go"]["ko"] == [])
g.act(black, {"type": "move", "r": 1, "c": 2})
check("black's capture leaves a ko point for white", g.view(white)["go"]["ko"] == [[1, 1]], g.view(white)["go"]["ko"])
try:
    g.act(white, {"type": "move", "r": 1, "c": 1})
    check("the ko point really is illegal", False)
except Exception:
    check("the ko point really is illegal", True)

# #658: Atari Go bots take a capture at once, never pass while a move is left, and skip area playouts
for level in ("easy", "hard"):
    r = server.Room("TEST")
    ann, bo = (r.add_player(n) for n in ("Ann", "Bo"))
    r.switch_game("go")
    r.settings["variant"] = "atari"
    r.start()
    g = r.game
    black, white = (r.players[i] for i in g.seats)
    g.act(black, {"type": "move", "r": 0, "c": 1})
    g.act(white, {"type": "move", "r": 0, "c": 0})
    black.bot = level
    g.bot_turn(black)
    check(f"{level} Atari bot captures at once", r.phase == "over" and r.winner == black.id, g.board[1][0])
r = server.Room("TEST")
ann, bo = (r.add_player(n) for n in ("Ann", "Bo"))
r.switch_game("go")
r.settings["variant"] = "atari"
r.start()
g = r.game
for p in r.players.values():
    p.bot = "easy"
passes = 0
for _ in range(200):
    if r.phase != "playing":
        break
    before = g.passes
    g.bot_turn(r.players[r.turn])
    passes += g.passes > before
check("Atari bots play to a capture without passing", r.phase == "over" and passes == 0, passes)

print("\nall ok" if not fails else f"\n{len(fails)} failed: {fails}")
sys.exit(1 if fails else 0)
