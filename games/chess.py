"""Chess with full rules: castling, en passant, promotion, check/mate, stalemate,
50-move rule, threefold repetition and insufficient material. White = seat 0."""
import datetime
import random
import threading
import time

from .base import Game, GameError
from .undo import Undo

VALUE = {"P": 100, "N": 320, "B": 330, "R": 500, "Q": 900, "K": 0}
GLYPH = {"K": "♔", "Q": "♕", "R": "♖", "B": "♗", "N": "♘", "P": ""}
KNIGHT = [(-2, -1), (-2, 1), (-1, -2), (-1, 2), (1, -2), (1, 2), (2, -1), (2, 1)]
KING = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]
ROOK_D = [(-1, 0), (1, 0), (0, -1), (0, 1)]
BISHOP_D = [(-1, -1), (-1, 1), (1, -1), (1, 1)]
SLIDES = {"R": ROOK_D, "B": BISHOP_D, "Q": ROOK_D + BISHOP_D}
FILES = "abcdefgh"
MATE = 100000


class Timeout(Exception):
    pass


def name(r, c):
    return f"{FILES[c]}{8 - r}"


def other(color):
    return "b" if color == "w" else "w"


class Pos:
    __slots__ = ("b", "turn", "castle", "ep", "half")

    def __init__(self, b, turn, castle, ep, half):
        self.b, self.turn, self.castle, self.ep, self.half = b, turn, castle, ep, half

    @classmethod
    def initial(cls):
        b = [[None] * 8 for _ in range(8)]
        for c, p in enumerate("RNBQKBNR"):
            b[0][c], b[7][c] = "b" + p, "w" + p
            b[1][c], b[6][c] = "bP", "wP"
        return cls(b, "w", {"wK", "wQ", "bK", "bQ"}, None, 0)

    def key(self):
        return (tuple(map(tuple, self.b)), self.turn, frozenset(self.castle), self.ep)


def from_fen(fen):
    """A position from the board, side-to-move and castling fields of a FEN (no en passant square)."""
    rows, turn, castle = fen.split()[:3]
    b = []
    for row in rows.split("/"):
        out = []
        for ch in row:
            if ch.isdigit():
                out += [None] * int(ch)
            else:
                out.append(("w" if ch.isupper() else "b") + ch.upper())
        b.append(out)
    rights = {{"K": "wK", "Q": "wQ", "k": "bK", "q": "bQ"}[ch] for ch in castle if ch in "KQkq"}
    return Pos(b, turn, rights, None, 0)


# #2189 more fun: mate-in-one puzzles (white to move), king-and-pawn endings, a shuffled back rank (castling off)
MATE1 = [
    "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1",                                   # the back rank
    "k7/8/1K6/8/8/8/8/7R w - - 0 1",                                           # the rook's ladder
    "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 1",      # the scholar's mate
    "6k1/5ppp/8/8/8/8/6PP/R5K1 w - - 0 1",
    "3k4/8/3K4/8/8/8/8/7Q w - - 0 1",                                          # queen and king
    "6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1",                                       # smothered
    "k7/pp6/8/8/8/8/8/1K4R1 w - - 0 1",
]
ENDINGS = [
    "8/8/8/4k3/8/8/4P3/4K3 w - - 0 1",
    "8/8/3k4/8/8/3K4/3P4/8 w - - 0 1",
    "8/4k3/8/8/2K5/2P5/8/8 w - - 0 1",
    "8/8/4k3/4p3/8/3P4/3PK3/8 w - - 0 1",
    "8/5k2/8/5K2/5P2/8/8/8 w - - 0 1",
]
ODDS = {"knight": (7, 1), "rook": (7, 0), "queen": (7, 3)}   # the White piece taken off for odds


def shuffled(rng):
    """A Chess960-style back rank: bishops on opposite colours, the king between the rooks (castling off here)."""
    rank = [None] * 8
    rank[rng.choice(range(0, 8, 2))] = "B"
    rank[rng.choice(range(1, 8, 2))] = "B"
    free = [i for i in range(8) if rank[i] is None]
    rank[free.pop(rng.randrange(len(free)))] = "Q"
    rank[free.pop(rng.randrange(len(free)))] = "N"
    rank[free.pop(rng.randrange(len(free)))] = "N"
    a, k, c = free   # the three left, in order: rook, king, rook
    rank[a], rank[k], rank[c] = "R", "K", "R"
    pos = Pos.initial()
    for col, piece in enumerate(rank):
        pos.b[0][col], pos.b[7][col] = "b" + piece, "w" + piece
    pos.castle = set()
    return pos


def attacked(b, r, c, by):
    d = 1 if by == "w" else -1  # a white pawn on (r+1, c±1) attacks (r, c)
    for dc in (-1, 1):
        rr, cc = r + d, c + dc
        if 0 <= rr < 8 and 0 <= cc < 8 and b[rr][cc] == by + "P":
            return True
    for steps, kind in ((KNIGHT, "N"), (KING, "K")):
        for dr, dc in steps:
            rr, cc = r + dr, c + dc
            if 0 <= rr < 8 and 0 <= cc < 8 and b[rr][cc] == by + kind:
                return True
    for dirs, kinds in ((ROOK_D, "RQ"), (BISHOP_D, "BQ")):
        for dr, dc in dirs:
            rr, cc = r + dr, c + dc
            while 0 <= rr < 8 and 0 <= cc < 8:
                t = b[rr][cc]
                if t:
                    if t[0] == by and t[1] in kinds:
                        return True
                    break
                rr, cc = rr + dr, cc + dc
    return False


def find_king(b, color):
    for r in range(8):
        for c in range(8):
            if b[r][c] == color + "K":
                return r, c
    return None


def pseudo(pos):
    b, me = pos.b, pos.turn
    opp = other(me)
    out = []
    for r in range(8):
        for c in range(8):
            p = b[r][c]
            if not p or p[0] != me:
                continue
            k = p[1]
            if k == "P":
                d, start, last = (-1, 6, 0) if me == "w" else (1, 1, 7)
                rr = r + d

                def add(tr, tc):
                    if tr == last:
                        out.extend((r, c, tr, tc, pr) for pr in "QRBN")
                    else:
                        out.append((r, c, tr, tc, None))

                if b[rr][c] is None:
                    add(rr, c)
                    if r == start and b[r + 2 * d][c] is None:
                        out.append((r, c, r + 2 * d, c, None))
                for cc in (c - 1, c + 1):
                    if 0 <= cc < 8:
                        t = b[rr][cc]
                        if (t and t[0] == opp) or pos.ep == (rr, cc):
                            add(rr, cc)
            elif k in "NK":
                for dr, dc in (KNIGHT if k == "N" else KING):
                    rr, cc = r + dr, c + dc
                    if 0 <= rr < 8 and 0 <= cc < 8 and (b[rr][cc] is None or b[rr][cc][0] == opp):
                        out.append((r, c, rr, cc, None))
                if k == "K":
                    home = 7 if me == "w" else 0
                    if (r, c) == (home, 4):
                        if me + "K" in pos.castle and b[home][5] is None and b[home][6] is None \
                                and b[home][7] == me + "R":
                            out.append((r, c, home, 6, None))
                        if me + "Q" in pos.castle and b[home][3] is None and b[home][2] is None \
                                and b[home][1] is None and b[home][0] == me + "R":
                            out.append((r, c, home, 2, None))
            else:
                for dr, dc in SLIDES[k]:
                    rr, cc = r + dr, c + dc
                    while 0 <= rr < 8 and 0 <= cc < 8:
                        t = b[rr][cc]
                        if t is None:
                            out.append((r, c, rr, cc, None))
                        else:
                            if t[0] == opp:
                                out.append((r, c, rr, cc, None))
                            break
                        rr, cc = rr + dr, cc + dc
    return out


def apply(pos, m):
    """Return (new position, captured piece or None)."""
    fr, fc, tr, tc, promo = m
    b = [row[:] for row in pos.b]
    p = b[fr][fc]
    me, k = p[0], p[1]
    captured = b[tr][tc]
    if k == "P" and fc != tc and captured is None:  # en passant
        captured = b[fr][tc]
        b[fr][tc] = None
    b[tr][tc] = me + promo if promo else p
    b[fr][fc] = None
    if k == "K" and abs(tc - fc) == 2:  # castle: bring the rook across
        rook_from, rook_to = (7, 5) if tc == 6 else (0, 3)
        b[fr][rook_to], b[fr][rook_from] = b[fr][rook_from], None
    castle = set(pos.castle)
    if k == "K":
        castle -= {me + "K", me + "Q"}
    for rr, cc, right in ((7, 0, "wQ"), (7, 7, "wK"), (0, 0, "bQ"), (0, 7, "bK")):
        if (fr, fc) == (rr, cc) or (tr, tc) == (rr, cc):
            castle.discard(right)
    ep = ((fr + tr) // 2, fc) if k == "P" and abs(tr - fr) == 2 else None
    half = 0 if k == "P" or captured else pos.half + 1
    return Pos(b, other(me), castle, ep, half), captured


def legal(pos):
    me, opp = pos.turn, other(pos.turn)
    res = []
    for m in pseudo(pos):
        fr, fc, tr, tc, _ = m
        if pos.b[fr][fc][1] == "K" and abs(tc - fc) == 2:
            if attacked(pos.b, fr, fc, opp) or attacked(pos.b, fr, (fc + tc) // 2, opp):
                continue
        n, _ = apply(pos, m)
        kr, kc = find_king(n.b, me)
        if not attacked(n.b, kr, kc, opp):
            res.append(m)
    return res


def in_check(pos):
    k = find_king(pos.b, pos.turn)
    return k is not None and attacked(pos.b, *k, other(pos.turn))


def insufficient(b):
    """No sequence of legal moves can mate: a bare king v king and at most one minor piece, or only bishops left
    and every one of them on the same colour of square (#812). K+N+N v K stays playable: a mate exists there."""
    minors = []
    for r, row in enumerate(b):
        for c, p in enumerate(row):
            if p and p[1] != "K":
                if p[1] in "PRQ":
                    return False
                minors.append((p[1], (r + c) % 2))
    if len(minors) <= 1:
        return True
    return all(k == "B" for k, _ in minors) and len({sq for _, sq in minors}) == 1


HILL = {(3, 3), (3, 4), (4, 3), (4, 4)}  # d5 e5 d4 e4: King of the Hill's centre


def on_hill(b, color):
    return find_king(b, color) in HILL


def evaluate(b, me, hill=False, checks=None):
    score = 0
    if checks is not None:  # 3️⃣ Three-check: each check given is worth most of a minor piece, the second far more
        for side, sign in ((me, 1), (other(me), -1)):
            score += sign * (0, 220, 700, MATE)[min(3, checks[side])]
    if hill:  # 👑 King of the Hill: a king nearer the centre is worth a lot more
        for side, sign in ((me, 1), (other(me), -1)):
            k = find_king(b, side)
            if k:
                score += sign * int(90 * (3.5 - (abs(3.5 - k[0]) + abs(3.5 - k[1])) / 2))   # #1549 a step to the centre ≈ a pawn
                # one king step from a hill square nobody guards: that walk wins next move (#814)
                for hr, hc in HILL:
                    if max(abs(hr - k[0]), abs(hc - k[1])) == 1 and not (b[hr][hc] and b[hr][hc][0] == side) \
                            and not attacked(b, hr, hc, other(side)):
                        score += sign * (900 if side != me else 300)
                        break
    kings, pieces = {}, {"w": 0, "b": 0}
    for r in range(8):
        for c in range(8):
            p = b[r][c]
            if not p:
                continue
            if p[1] == "K":
                kings[p[0]] = (r, c)
            else:
                pieces[p[0]] += 1
            v = VALUE[p[1]]
            if p[1] == "P":
                v += (6 - r if p[0] == "w" else r - 1) * 6 + (8 if 2 <= c <= 5 else 0)
            elif p[1] in "NB":
                v += 12 - 3 * (abs(3.5 - r) + abs(3.5 - c))
            score += v if p[0] == me else -v
    # #1551 pawn structure: passed pawns (more the further on), doubled pawns; and a castled king's pawn shield
    files = {"w": [[] for _ in range(8)], "b": [[] for _ in range(8)]}
    queens = False
    for r in range(8):
        for c in range(8):
            p = b[r][c]
            if p and p[1] == "P":
                files[p[0]][c].append(r)
            elif p and p[1] == "Q":
                queens = True
    for side, sign in ((me, 1), (other(me), -1)):
        foe = other(side)
        for c in range(8):
            mine_f = files[side][c]
            if len(mine_f) > 1:
                score -= sign * 18 * (len(mine_f) - 1)
            for r in mine_f:
                ahead = (lambda rr: rr < r) if side == "w" else (lambda rr: rr > r)
                if not any(ahead(rr) for cc in (c - 1, c, c + 1) if 0 <= cc < 8 for rr in files[foe][cc]):
                    adv = (6 - r) if side == "w" else (r - 1)
                    score += sign * (12 + 10 * adv)
        if queens and side in kings:
            kr, kc = kings[side]
            if kc in (0, 1, 2, 5, 6, 7) and kr == (7 if side == "w" else 0):
                front = kr - 1 if side == "w" else kr + 1
                shield = sum(1 for cc in (kc - 1, kc, kc + 1) if 0 <= cc < 8 and b[front][cc] == side + "P")
                score += sign * 10 * shield
    # Mop-up: with the enemy down to a bare king, drive it to the edge and walk ours closer.
    for side, sign in ((me, 1), (other(me), -1)):
        foe = other(side)
        if pieces[side] and not pieces[foe] and side in kings and foe in kings:
            (kr, kc), (fr, fc) = kings[side], kings[foe]
            edge = abs(3.5 - fr) + abs(3.5 - fc)
            score += sign * (10 * edge + 4 * (14 - abs(kr - fr) - abs(kc - fc)))
    return score


QDEPTH = 4  # plies of captures searched past the horizon (#813)


def quiesce(pos, alpha, beta, deadline, hill=False, depth=QDEPTH, checks=None):
    """#813: past the horizon, keep playing captures (best victim first) until the position is quiet, so a bot
    doesn't stop counting halfway through a trade. 'Stand pat' lets the side to move decline every capture."""
    if time.time() > deadline:
        raise Timeout
    # #1538 the last (pseudo-legal) move left its own king capturable: that line is lost for it, whatever stand-pat says
    k = find_king(pos.b, other(pos.turn))
    if k is None or attacked(pos.b, *k, pos.turn):
        return MATE
    stand = evaluate(pos.b, pos.turn, hill, checks)
    if stand >= beta or depth == 0:
        return stand
    alpha = max(alpha, stand)
    caps = [m for m in pseudo(pos) if pos.b[m[2]][m[3]] or m[4]]
    caps.sort(key=lambda m: -(VALUE[pos.b[m[2]][m[3]][1]] if pos.b[m[2]][m[3]] else 800) * 10 + VALUE[pos.b[m[0]][m[1]][1]] // 10)
    for m in caps:
        target = pos.b[m[2]][m[3]]
        if target and target[1] == "K":
            return MATE
        n, _ = apply(pos, m)
        val = -quiesce(n, -beta, -alpha, deadline, hill, depth - 1, checks)
        if val >= beta:
            return val
        alpha = max(alpha, val)
    return alpha


def search(pos, depth, alpha, beta, deadline, hill=False, checks=None, quiet=True, rep=None):
    """Negamax with alpha-beta. checks: Three-check counts {"w": n, "b": n} so the search itself sees a third check
    coming (#814); quiet=False skips the capture search at the leaves (the review keeps its old, quick count)."""
    if time.time() > deadline:
        raise Timeout
    if hill and on_hill(pos.b, other(pos.turn)):
        return -MATE  # the side that just moved has climbed the hill
    if checks is not None and checks[other(pos.turn)] >= 3:
        return -MATE  # the side that just moved gave its third check
    if depth == 0:
        if not quiet:
            k = find_king(pos.b, other(pos.turn))
            if k is None or attacked(pos.b, *k, pos.turn):
                return MATE   # (#1538)
        return quiesce(pos, alpha, beta, deadline, hill, QDEPTH, checks) if quiet else evaluate(pos.b, pos.turn, hill, checks)
    moves = pseudo(pos)
    moves.sort(key=lambda m: -VALUE[pos.b[m[2]][m[3]][1]] if pos.b[m[2]][m[3]] else 0)
    best = -MATE * 2
    for m in moves:
        target = pos.b[m[2]][m[3]]
        if target and target[1] == "K":
            return MATE  # the previous move left a king en prise
        n, _ = apply(pos, m)
        after = checks
        if checks is not None and in_check(n):
            after = {**checks, pos.turn: checks[pos.turn] + 1}
        # #1550 a position already seen (in the game or on this line) counts as a draw: a losing side can steer into
        # a repetition (perpetual check) and a winning one steers round it
        key = n.key() if rep is not None else None
        if key is not None and key in rep:
            val = 0
        else:
            if key is not None:
                rep.add(key)
            try:
                val = -search(n, depth - 1, -beta, -alpha, deadline, hill, after, quiet, rep)
            finally:
                if key is not None:
                    rep.discard(key)
        if val > best:
            best = val
        alpha = max(alpha, val)
        if alpha >= beta:
            break
    return best if moves else 0


def move_text(pos, m, captured):
    fr, fc, tr, tc, promo = m
    k = pos.b[fr][fc][1]
    if k == "K" and abs(tc - fc) == 2:
        return "O-O" if tc == 6 else "O-O-O"
    sep = "×" if captured else "→"
    text = f"{GLYPH[k]}{name(fr, fc)}{sep}{name(tr, tc)}"
    if promo:
        text += f"={GLYPH[promo]}"
    return text


def san(pos, m, after, replies):
    """Standard algebraic notation (Nf3, exd5, O-O, e8=Q+), from the position before the move."""
    fr, fc, tr, tc, promo = m
    k = pos.b[fr][fc][1]
    if k == "K" and abs(tc - fc) == 2:
        text = "O-O" if tc == 6 else "O-O-O"
    else:
        takes = pos.b[tr][tc] is not None or (k == "P" and fc != tc)
        if k == "P":
            text = (FILES[fc] + "x" if takes else "") + name(tr, tc) + (f"={promo}" if promo else "")
        else:
            rivals = [o for o in legal(pos) if o[2:4] == (tr, tc) and o[:2] != (fr, fc)
                      and pos.b[o[0]][o[1]][1] == k]
            hint = ""
            if rivals:
                if all(o[1] != fc for o in rivals):
                    hint = FILES[fc]
                elif all(o[0] != fr for o in rivals):
                    hint = str(8 - fr)
                else:
                    hint = name(fr, fc)
            text = k + hint + ("x" if takes else "") + name(tr, tc)
    if in_check(after):
        text += "+" if replies else "#"
    return text


REVIEW_DEPTH = 2        # plies searched past each candidate move
REVIEW_SWING = 150      # centipawns lost against the best move before a move counts as a turning point
REVIEW_KEEP = 5         # the biggest swings shown
_reviewing = set()      # (id(game)) while a review thread runs; not saved with the room


def mate_in_one(pos):
    """Can the side to move checkmate right now? (A plain search this shallow can't see mates.)"""
    for m in legal(pos):
        after, _ = apply(pos, m)
        if in_check(after) and not legal(after):
            return True
    return False


def review_trail(trail, hill=False, pause=0.01):
    """🔎 Post-game review: for each move played, search every legal alternative and report the moves that gave up the
    most against the best one. trail = [(position before, move played), …]. Returns the list, biggest swing first."""
    out = []
    for ply, (pos, played) in enumerate(trail):
        moves = legal(pos)
        if len(moves) < 2:
            continue
        deadline = time.time() + 5
        scored = []
        try:
            for m in moves:
                n, _ = apply(pos, m)
                if not legal(n):  # the move ends the game: mate is as good as it gets, stalemate is level
                    v = 2000 if in_check(n) else 0
                elif mate_in_one(n):  # …or lets the rival mate straight away
                    v = -2000
                else:
                    v = -search(n, REVIEW_DEPTH - 1, -MATE * 2, MATE * 2, deadline, hill, quiet=False)
                scored.append((max(-2000, min(2000, v)), m))
        except Timeout:
            continue
        best_v, best = max(scored, key=lambda x: x[0])
        got = next(v for v, m in scored if m == played)
        if best_v - got >= REVIEW_SWING and best != played:
            n, _ = apply(pos, best)
            out.append({"ply": ply, "color": pos.turn, "loss": best_v - got,
                        "played": san(pos, played, apply(pos, played)[0], legal(apply(pos, played)[0])),
                        "best": san(pos, best, n, legal(n)), "bestMove": list(best[:4])})
        time.sleep(pause)  # leave the CPU to live games
    out.sort(key=lambda r: -r["loss"])
    return out


class Chess(Undo, Game):
    id = "chess"
    category = "strategy"
    howto = [
        'Tap a piece to see where it can go, then tap the destination.',
        'Checkmate the enemy king to win. Stalemate, repetition and the 50-move rule are draws.',
        'Castling, en passant and promotion all work — you pick the promotion piece.',
        'You can offer a draw or resign from the side panel.',
        '♟ Your Elo rating (starting at 1000) moves after each two-player game; bots are rated 700, 1100 and 1500. In untimed games the clocks show the time each side has used.',
        'With a clock, your time runs only on your turn; run out and you lose (a draw if your opponent has only a king).',
        '👑 King of the Hill (an option): walk your king onto one of the four centre squares (d4, e4, d5, e5) to win at once.',
        '3️⃣ Three-check (an option): give check three times to win at once. Checkmate still wins too.',
        '♜ Castling: king two squares toward a rook that has never moved, the rook hops over (not out of, through or into check). En passant: a pawn that just jumped two squares past yours can be taken as if it had moved one. Promotion: a pawn reaching the far rank becomes any piece you pick.',
        '🧩 Mate in one: White to move has a checkmate right now (a new puzzle each day). 🔀 Shuffled back rank: Chess960 starting squares, with castling switched off.',
        '↶ In an untimed game, Undo asks your rival to take back your last move.',
    ]
    name = "Chess"
    icon = "♟️"
    blurb = "The classic, with every rule: castling, en passant, promotion, and draws by stalemate or repetition."
    badges = {**Game.badges, "sneaky": ("🤫", "Sneaky", "Capture en passant"),
              "quickmate": ("⚡", "Quick mate", "Checkmate within your first 20 moves"),
              "pawnmate": ("♟", "Humble hero", "Deliver checkmate with a pawn")}
    settings_schema = {
        "clock": ("Clock", [(0, "Untimed"), (180, "⚡ 3 min + 2s"), (300, "5 min"), (600, "10 min + 5s")], 0),
        "variant": ("Variant", [("standard", "Standard"), ("hill", "👑 King of the Hill"), ("threecheck", "3️⃣ Three-check"),
                                ("c960", "🔀 Shuffled back rank (Chess960 start, no castling)"), ("mate1", "🧩 Mate in one: today's puzzle, then play on"),
                                ("endgame", "♟ King-and-pawn endings (practice)")], "standard"),
        "odds": ("Odds", [("none", "None"), ("knight", "White gives a knight"), ("rook", "White gives a rook"), ("queen", "White gives the queen")], "none"),
        "colors": ("Colours", [("random", "Random"), ("host_white", "Host plays White"), ("host_black", "Host plays Black"), ("swap", "Swap each rematch")], "random"),
    }
    record_defaults = {"odds": "none", "colors": "random"}   # #2189 (new variants are new games on the board anyway)
    INCREMENT = {180: 2, 300: 0, 600: 5}
    clock, inc, turn_at = None, 0, 0.0  # games saved before clocks existed have none
    used = None  # nor a count of thinking time
    sans = ()  # nor a move list
    trail = ()  # (position before, move) for each ply, for the post-game review
    review = None  # None until the game is over; then {"done": bool, "swings": [...]}
    checks = {"w": 0, "b": 0}  # checks given so far (Three-check); older games have none
    CHECKS_TO_WIN = 3

    def start(self, seated, rng):
        rng.shuffle(seated)
        # #1555 who plays White: random, the host on a chosen side, or the other way round from last game
        how = self.s.get("colors", "random")
        host = self.room.host
        if how in ("host_white", "host_black") and any(p.id == host for p in seated):
            seated.sort(key=lambda p: (p.id != host) if how == "host_white" else (p.id == host))
        elif how == "swap":
            prev = getattr(self.room, "chess_white", None)
            if prev and any(p.id == prev for p in seated):
                seated.sort(key=lambda p: p.id == prev)
        self.room.chess_white = seated[0].id
        v = self.s.get("variant")
        if v in ("mate1", "endgame") and seated[0].bot and not seated[1].bot:
            seated.reverse()   # 🧩 the person solves (as White) against a bot
        self.seats = [p.id for p in seated]  # seat 0 = white
        self.pos = Pos.initial()
        if v == "c960":   # 🔀 #2189.3
            self.pos = shuffled(rng)
        elif v == "mate1":   # 🧩 #2189.2/.12 today's puzzle
            self.day = datetime.date.today().isoformat()
            self.puzzle = random.Random(f"chess-mate1-{self.day}").randrange(len(MATE1))
            self.pos = from_fen(MATE1[self.puzzle])
        elif v == "endgame":   # ♟ #2189.16
            self.pos = from_fen(rng.choice(ENDINGS))
        odds = ODDS.get(self.s.get("odds", "none"))
        if odds and self.pos.b[odds[0]][odds[1]] and self.pos.b[odds[0]][odds[1]][0] == "w" and self.pos.b[odds[0]][odds[1]][1] != "K":
            self.pos.b[odds[0]][odds[1]] = None   # #2189.7 material odds
            self.pos.castle = {c for c in self.pos.castle if not (c == "wQ" and odds[1] == 0)}
        self.seen = {self.pos.key(): 1}
        self.last = None
        self.sans = []
        self.trail = []
        self.review = None
        self.checks = {"w": 0, "b": 0}
        self.captured = {"w": [], "b": []}  # pieces each side has lost
        self.draw_offer = None
        base = self.s.get("clock", 0)
        self.clock = {pid: float(base) for pid in self.seats} if base else None
        self.inc = self.INCREMENT.get(base, 0)
        self.used = {pid: 0.0 for pid in self.seats}  # thinking time per player, shown when there's no clock (#27)
        self.room.add_log(f"♔ {seated[0].name} plays White, ♚ {seated[1].name} plays Black.", "big")
        self.room.begin_turn(seated[0].id)
        self.start_clock()

    # -- clock: the mover's time runs from turn_at; the room deadline is their flag-fall

    def start_clock(self):
        if self.room.phase != "playing":
            return
        self.turn_at = time.time()
        if self.clock:
            self.room.deadline = self.turn_at + self.clock[self.room.turn]

    def left(self, pid):
        t = self.clock[pid]
        if pid == self.room.turn and self.room.phase == "playing":
            t -= (getattr(self.room, "paused", 0) or time.time()) - self.turn_at  # #811: paused, the clock stands still
        return max(0.0, t)

    def spent(self, pid):
        t = self.used[pid]
        if pid == self.room.turn and self.room.phase == "playing" and self.turn_at:
            t += (self.room.paused or time.time()) - self.turn_at
        return max(0.0, t)

    def on_restore(self, shift):
        self.turn_at += shift  # downtime doesn't count against the mover
        if self.clock:
            self.room.deadline = self.turn_at + self.clock[self.room.turn]

    def bank_time(self, pid):
        if self.used is not None and self.turn_at:
            self.used = {**self.used, pid: self.used[pid] + max(0.0, time.time() - self.turn_at)}
            self.turn_at = 0.0  # banked: don't count this stretch again

    def on_timeout(self):
        if not self.clock:
            return super().on_timeout()
        r = self.room
        p = r.players[r.turn]
        opp = r.players.get(self.seats[1 - self.seats.index(p.id)])
        self.clock[p.id] = 0.0
        foe = "wb"[self.seats.index(opp.id)]
        if all(not x or x[0] != foe or x[1] == "K" for row in self.pos.b for x in row):
            return r.finish(None, f"⏰ {p.name} ran out of time, but {opp.name} can't checkmate — draw.", draw=True)
        r.finish(opp, f"⏰ {p.name} ran out of time — {opp.name} wins!")

    def hill(self):
        return self.s.get("variant") == "hill"

    def three(self):
        return self.s.get("variant") == "threecheck"

    def undo_state(self):
        return (self.pos, dict(self.seen), self.last, list(self.sans), {k: list(v) for k, v in self.captured.items()},
                dict(self.checks), list(self.trail))

    def undo_restore(self, state):
        self.pos, self.seen, self.last, self.sans, self.captured, self.checks, self.trail = state
        self.draw_offer = None
        self.start_clock()   # #1552 the restored mover's thinking time starts now

    def color(self, p):
        return "wb"[self.seats.index(p.id)] if p.id in self.seats else None

    def act(self, p, a):
        t = a.get("type")
        if p.id not in self.seats:
            raise GameError("You're not playing.")
        opp = self.room.players.get(self.seats[1 - self.seats.index(p.id)])
        if t == "resign":
            self.bank_time(self.room.turn)
            return self.room.finish(opp, f"🏳️ {p.name} resigned — {opp.name} wins!")
        if t == "draw_offer":
            if self.draw_offer:
                raise GameError("A draw offer is already on the table.")
            self.draw_offer = p.id
            return self.room.add_log(f"🤝 {p.name} offers a draw.", "power")
        if t in ("draw_accept", "draw_decline"):
            if not self.draw_offer or self.draw_offer == p.id:
                raise GameError("There's no draw offer to answer.")
            return self.answer_draw(p, t == "draw_accept")
        if not self.clock and self.undo_act(p, t):  # take-backs only without a clock
            return
        if t != "move":
            raise GameError("Unknown action.")
        self.require_turn(p)
        m = a.get("move") or []
        if len(m) != 5:
            raise GameError("Bad move.")
        move = (m[0], m[1], m[2], m[3], m[4] or None)
        if move not in legal(self.pos):
            raise GameError("That move isn't legal.")
        self.play(p, move)

    def answer_draw(self, p, accept):
        self.draw_offer = None
        if accept:
            self.bank_time(self.room.turn)   # #1553 the last turn's thinking counts, as on a resignation
            return self.room.finish(None, f"🤝 {p.name} accepted the draw.", draw=True)
        self.room.add_log(f"{p.name} declined the draw.")

    def play(self, p, move):
        r = self.room
        if self.draw_offer and self.draw_offer != p.id:
            self.draw_offer = None  # moving on counts as declining
        if self.clock:
            self.clock[p.id] = self.left(p.id) + self.inc
        else:
            self.snapshot(p)
        self.bank_time(p.id)
        before = self.pos
        self.trail = [*self.trail, (before, move)]
        self.pos, captured = apply(before, move)
        text = move_text(before, move, captured)
        if captured:
            self.captured[captured[0]].append(captured[1])
            if before.b[move[2]][move[3]] is None:  # 🤫 a pawn took a pawn that had just passed it
                self.award(p, "sneaky")
                self.moment(f"🤫 {p.name}: en passant!", "cool", "capture")
            elif captured[1] == "Q":
                self.moment(f"👑 {p.name} takes the queen!", "gold", "capture")
        self.last = list(move[:4])
        key = self.pos.key()
        self.seen[key] = self.seen.get(key, 0) + 1
        replies = legal(self.pos)
        check = in_check(self.pos)
        self.sans = [*self.sans, san(before, move, self.pos, replies)]
        text = f"{(len(self.sans) + 1) // 2}.{'' if len(self.sans) % 2 else '..'} {GLYPH[before.b[move[0]][move[1]][1]]}{self.sans[-1]}"   # #1554 the log reads like the move list
        opp = r.players.get(self.seats[1 - self.seats.index(p.id)])
        if not replies:
            r.add_log(f"{p.name}: {text}", "question")
            if check:
                if len(self.sans) <= 40:
                    self.award(p, "quickmate")
                if before.b[move[0]][move[1]][1] == "P":
                    self.award(p, "pawnmate")
                return r.finish(p, f"♚ Checkmate! {p.name} wins.")
            return r.finish(None, "🤝 Stalemate — it's a draw.", draw=True)
        r.add_log(f"{p.name}: {text}", "question")
        if self.three() and check:
            self.checks = {**self.checks, before.turn: self.checks[before.turn] + 1}
            n = self.checks[before.turn]
            if n >= self.CHECKS_TO_WIN:
                return r.finish(p, f"3️⃣ {p.name} gives check for the third time — {p.name} wins!")
            self.moment(f"3️⃣ {p.name}: check {n} of {self.CHECKS_TO_WIN}", "gold" if n == self.CHECKS_TO_WIN - 1 else "cool", "capture")
        if self.hill() and on_hill(self.pos.b, before.turn):
            return r.finish(p, f"👑 {p.name}'s king takes the hill — {p.name} wins!")
        if self.pos.half >= 100:
            return r.finish(None, "🤝 Draw by the 50-move rule.", draw=True)
        if self.seen[key] >= 3:
            return r.finish(None, "🤝 Draw by threefold repetition.", draw=True)
        if insufficient(self.pos.b):
            return r.finish(None, "🤝 Draw — not enough material to checkmate.", draw=True)
        r.advance()
        self.start_clock()

    def meta(self, p):
        c = self.color(p)
        elo = getattr(p, "elo", None)
        return {"w": "♔ White", "b": "♚ Black"}.get(c, "") + (f" · {elo}" if c and elo else "")

    def review_view(self):
        """Start the review (once, in a background thread) when the game is over, and report where it is."""
        if self.room.phase != "over" or not self.trail:
            return None
        if self.review is None or (not self.review["done"] and id(self) not in _reviewing):
            self.review = {"done": False, "swings": []}
            trail, hill = list(self.trail)[-120:], self.hill()
            offset = len(self.trail) - len(trail)
            _reviewing.add(id(self))

            def work():
                try:
                    swings = review_trail(trail, hill)
                    for sw in swings:
                        sw["ply"] += offset
                    self.review = {"done": True, "swings": swings[:REVIEW_KEEP]}
                except Exception:
                    self.review = {"done": True, "swings": []}
                finally:
                    _reviewing.discard(id(self))
                    with self.room.cond:
                        self.room.bump()
            threading.Thread(target=work, daemon=True).start()
        return {"done": self.review["done"], "swings": [dict(sw, move=self.sans[sw["ply"]] if sw["ply"] < len(self.sans) else "")
                                                         for sw in self.review["swings"]]}

    def view(self, p):
        mine = self.color(p)
        moves = legal(self.pos) if mine == self.pos.turn and self.room.turn == p.id else []
        check = find_king(self.pos.b, self.pos.turn) if in_check(self.pos) else None
        return {"chess": {
            "board": self.pos.b, "seats": self.seats, "turnColor": self.pos.turn, "me": mine,
            "moves": [list(m) for m in moves], "last": self.last, "check": check,
            "captured": self.captured, "drawOffer": self.draw_offer, "sans": list(self.sans),
            "clock": {pid: round(self.left(pid), 1) for pid in self.seats} if self.clock else None, "inc": self.inc,
            "used": {pid: round(self.spent(pid), 1) for pid in self.seats} if self.used and not self.clock else None,
            "hill": self.hill(), "checks": dict(self.checks) if self.three() else None, "undo": None if self.clock else self.undo_view(p),
            "review": self.review_view(),
            "played": [list(m[:4]) + [m[4]] for _, m in self.trail],
            "variant": self.s.get("variant", "standard"), "puzzle": getattr(self, "puzzle", None), "day": getattr(self, "day", None),
        }}

    # -- bot

    def bot_turn(self, p):
        if self.draw_offer and self.draw_offer != p.id:
            accept = evaluate(self.pos.b, self.pos.turn, self.hill()) < -250
            self.answer_draw(p, accept)
            if accept:
                return
        moves = legal(self.pos)
        if p.bot == "easy" and random.random() < 0.3:
            return self.play(p, random.choice(moves))
        budget, max_depth = {"easy": (0.5, 1), "normal": (1.5, 2), "hard": (4.0, 4)}[p.bot]
        if self.clock:
            budget = min(budget, max(0.2, self.left(p.id) / 25))  # don't flag while thinking
        deadline = time.time() + budget
        best = random.choice(moves)
        noise = 60 if p.bot == "easy" else 8
        for depth in range(1, max_depth + 1):
            try:
                scored = []
                ahead = evaluate(self.pos.b, self.pos.turn, self.hill()) > 50
                for m in moves:
                    n, _ = apply(self.pos, m)
                    repeat = 150 if ahead and n.key() in self.seen else 0  # don't drift into a draw
                    gives, counts = 0, None
                    if self.three():  # 3️⃣ the search counts checks itself (#814); the third wins on the spot
                        counts = dict(self.checks)
                        if in_check(n):
                            counts[self.pos.turn] += 1
                            gives = 5000 if counts[self.pos.turn] >= self.CHECKS_TO_WIN else 0
                    reps = set(self.seen) | {n.key()} if p.bot != "easy" else None
                    scored.append((-search(n, depth - 1, -MATE * 2, MATE * 2, deadline, self.hill(), counts, p.bot != "easy", reps)
                                   - repeat + gives + random.uniform(0, noise), m))
                scored.sort(key=lambda x: -x[0])
                best = scored[0][1]
                moves = [m for _, m in scored]  # best-first ordering for the next depth
            except Timeout:
                break
        self.play(p, best)
