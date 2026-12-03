"""Chinese Checkers (the traditional star board, feedback #547): 2–6 players race their pegs from their own point of
the star into the opposite point. A move is one step to a neighbouring hole, or a chain of hops over single pegs
(anyone's, nothing is captured). Super hops (an option) jump a peg from afar: as far beyond it as you started before it.

The board is the 121-hole star in axial hex coordinates (q, r, s = -q - r): the union of the two big triangles
q, r, s <= 4 and q, r, s >= -4. A point of the star is a cell with one coordinate beyond ±4."""
import math
import random
import time

from .base import Game, GameError

R = 4                                   # half-width of the centre hexagon; each point has R rows (10 holes)
DIRS = ((1, 0), (-1, 0), (0, 1), (0, -1), (1, -1), (-1, 1))
TURN_CAP = 150                          # moves each; then the most pegs home wins
BLOCK_GRACE = 25                        # moves a player gets before pegs left at home stop blocking a rival's goal


def _build():
    cells = []
    for r in range(-2 * R, 2 * R + 1):
        for q in range(-2 * R, 2 * R + 1):
            s = -q - r
            if (q <= R and r <= R and s <= R) or (q >= -R and r >= -R and s >= -R):
                cells.append((q, r))
    return cells


CELLS = _build()                         # 121, row by row (r), left to right (q)
INDEX = {c: i for i, c in enumerate(CELLS)}


def coords(i):
    q, r = CELLS[i]
    return q, r, -q - r


def _tip(axis, sign):
    c = [-sign * R] * 3
    c[axis] = sign * 2 * R
    return c[0], c[1]


def _pixel(q, r):
    return q + r / 2, r * math.sqrt(3) / 2


# the six points of the star in order round the board, starting at the bottom (screen y grows downward)
CORNERS = sorted(((a, s) for a in range(3) for s in (1, -1)),
                 key=lambda k: (math.atan2(_pixel(*_tip(*k))[1], _pixel(*_tip(*k))[0]) - math.pi / 2) % (2 * math.pi))
SEAT_CORNERS = {2: (0, 3), 3: (0, 2, 4), 4: (0, 1, 3, 4), 5: (0, 1, 2, 3, 4), 6: (0, 1, 2, 3, 4, 5)}


def corner_of(i):
    """(corner index, depth 1..R) for a hole in a point of the star, else (None, 0)."""
    c = coords(i)
    for k, (axis, sign) in enumerate(CORNERS):
        if sign * c[axis] > R:
            return k, sign * c[axis] - R
    return None, 0


def corner_cells(k, pegs):
    """The holes of point k a set of `pegs` uses: 10 is the whole point, 6 its three outer rows."""
    min_depth = 1 if pegs >= 10 else 2
    return [i for i in range(len(CELLS)) if corner_of(i)[0] == k and corner_of(i)[1] >= min_depth]


def tip_cell(k):
    return INDEX[_tip(*CORNERS[k])]


ZONE = [corner_of(i)[0] if corner_of(i)[0] is not None else -1 for i in range(len(CELLS))]   # point of the star per hole
TIPS = [tip_cell(k) for k in range(6)]


def hex_dist(a, b):
    qa, ra, sa = coords(a)
    qb, rb, sb = coords(b)
    return max(abs(qa - qb), abs(ra - rb), abs(sa - sb))


def step(i, d, k=1):
    q, r = CELLS[i]
    return INDEX.get((q + d[0] * k, r + d[1] * k))


def destinations(board, src, super_hops=False, inside=None):
    """{destination: path} for the peg at src: single steps, and every hole a chain of hops reaches (shortest chain).
    With `inside` (a set of holes), every step and every hop of the chain must land inside it."""
    out = {}
    for d in DIRS:
        n = step(src, d)
        if n is not None and board[n] < 0 and (inside is None or n in inside):
            out[n] = [src, n]
    owner, board[src] = board[src], -1   # the moving peg has left its hole while it hops
    try:
        seen, frontier = {src: [src]}, [src]
        while frontier:
            nxt = []
            for at in frontier:
                for d in DIRS:
                    land = _hop(board, at, d, super_hops)
                    if land is not None and land not in seen and (inside is None or land in inside):
                        seen[land] = seen[at] + [land]
                        nxt.append(land)
            frontier = nxt
        for land, path in seen.items():
            if land != src and land not in out:
                out[land] = path
    finally:
        board[src] = owner
    return out


def _hop(board, at, d, super_hops):
    if not super_hops:
        mid, land = step(at, d), step(at, d, 2)
        return land if mid is not None and land is not None and board[mid] >= 0 and board[land] < 0 else None
    k = 1
    while True:                          # the first peg along this line, with empty holes before it
        cell = step(at, d, k)
        if cell is None:
            return None
        if board[cell] >= 0:
            break
        k += 1
    for j in range(k + 1, 2 * k + 1):    # as many empty holes beyond it, landing on the last
        cell = step(at, d, j)
        if cell is None or board[cell] >= 0:
            return None
    return step(at, d, 2 * k)


class ChineseCheckers(Game):
    id = "chinesecheckers"
    category = "strategy"
    name = "Chinese Checkers"
    icon = "🌟"
    blurb = "Race your pegs across the star. Hop over anyone's pegs and chain the hops for huge moves."
    howto = [
        "Everyone starts in one point of the star. Move all your pegs into the point opposite.",
        "A move is one step to a neighbouring hole, or a chain of hops: jump over one peg (anyone's) into the empty hole behind it, and keep hopping as long as you can.",
        "Nothing is captured. Pegs that reach the goal stay inside it.",
        "Pegs left at home can't block you forever: once the rest of your goal is full, you win.",
        "🤝 Partners (4 or 6 players): sit opposite your teammate; win together when both of you get every peg home.",
        "🚀 Super hops (an option): jump a peg from afar, landing as far past it as you started before it.",
    ]
    min_players, max_players = 2, 6
    badges = {**Game.badges, "chain": ("🦘", "Hopscotch", "Hop five times in one move")}
    settings_schema = {
        "pegs": ("Pegs", [(10, "10 (classic)"), (6, "6 (quick)")], 10),
        "hops": ("Hops", [("classic", "Over a neighbour"), ("super", "🚀 Super hops")], "classic"),
        "partners": ("Partners (4 or 6 players)", [(False, "Off"), (True, "On (opposite pairs)")], False),
    }

    def pegs(self):
        return 6 if str(self.s.get("pegs")) == "6" else 10

    def super_hops(self):
        return self.s.get("hops") == "super"

    def partners_on(self, n=None):
        count = len(self.seats) if n is None else n
        return bool(self.s.get("partners")) and count in (4, 6)

    def start(self, seated, rng):
        self.rng = rng
        rng.shuffle(seated)
        n = len(seated)
        self.seats = [p.id for p in seated]
        self.corners = list(SEAT_CORNERS[n])
        self.partners = self.partners_on(n)
        self.finished_seats = set()
        self.board = [-1] * len(CELLS)
        for i, k in enumerate(self.corners):
            for c in corner_cells(k, self.pegs()):
                self.board[c] = i
        self.moves = [0] * n
        self.last = None
        self.history = []
        note = " (partners: opposite pairs win together)" if self.partners else ""
        self.room.add_log(f"🌟 {seated[0].name} moves first{note}. Get every peg into the point opposite.", "big")
        self.room.begin_turn(seated[0].id)

    # ----- helpers
    def seat(self, p):
        pid = p if isinstance(p, str) else p.id
        return self.seats.index(pid) if pid in self.seats else None

    def partner(self, seat):
        return (seat + len(self.seats) // 2) % len(self.seats) if getattr(self, "partners", False) else None

    def target(self, seat):
        return (self.corners[seat] + 3) % 6

    def target_cells(self, seat):
        return corner_cells(self.target(seat), self.pegs())

    def home_count(self, seat):
        return sum(1 for c in self.target_cells(seat) if self.board[c] == seat)

    def legal(self, seat):
        """{src: {dest: path}}; a peg already in its goal must stay in it."""
        goal = set(self.target_cells(seat))
        sup = self.super_hops()
        out = {}
        for src, owner in enumerate(self.board):
            if owner != seat:
                continue
            dests = destinations(self.board, src, sup, goal if src in goal else None)
            if dests:
                out[src] = dests
        return out

    def won(self, seat):
        cells = self.target_cells(seat)
        mine = 0
        for c in cells:
            o = self.board[c]
            if o < 0:
                return False
            if o == seat:
                mine += 1
            elif not (corner_of(c)[0] == self.corners[o] and self.moves[o] >= BLOCK_GRACE):
                return False                 # a rival's peg that left home and is just passing through
        return mine > 0

    # ----- actions
    def act(self, p, a):
        seat = self.seat(p)
        if seat is None:
            raise GameError("You're not playing.")
        if a.get("type") != "move":
            raise GameError("Unknown action.")
        self.require_turn(p)
        src, dst = a.get("frm"), a.get("to")
        if not (isinstance(src, int) and isinstance(dst, int)) or isinstance(src, bool) or isinstance(dst, bool):
            raise GameError("Pick a peg and a hole.")
        if not (0 <= src < len(CELLS) and 0 <= dst < len(CELLS)) or self.board[src] != seat:
            raise GameError("That isn't one of your pegs.")
        path = self.legal(seat).get(src, {}).get(dst)
        if not path:
            raise GameError("That peg can't reach that hole.")
        self.play(p, path)

    def play(self, p, path):
        r = self.room
        seat = self.seat(p)
        src, dst = path[0], path[-1]
        self.board[dst], self.board[src] = seat, -1
        self.moves[seat] += 1
        hops = len(path) - 1 if hex_dist(src, path[1]) > 1 else 0
        self.last = {"seat": seat, "path": path}
        self.history = (self.history + [{"seat": seat, "path": path}])[-200:]
        home = self.home_count(seat)
        what = f"hops ×{hops}" if hops > 1 else "hops" if hops == 1 else "steps"
        r.add_log(f"{p.name} {what} · {home}/{self.pegs()} home", "question")
        if hops >= 5:
            self.award(p, "chain")
        if hops >= 4:
            self.moment(f"🦘 {p.name}: {hops} hops in one move!", "gold", "good")
        elif hops == 3:
            self.moment(f"🦘 {p.name}: triple hop!", "cool")
        if self.won(seat):
            if not getattr(self, "partners", False):
                return r.finish(p, f"🌟 {p.name} brought every peg home!")
            partner = self.partner(seat)
            partner_p = r.players.get(self.seats[partner])
            if partner_p is None or getattr(partner_p, "eliminated", False):
                return r.finish(p, f"🌟 {p.name} brought every peg home!", team_winner_ids=[self.seats[seat]])
            if self.won(partner):
                winners = [self.seats[seat], self.seats[partner]]
                return r.finish(p, f"🌟 {p.name} & {partner_p.name} brought all their pegs home!", team_winner_ids=winners)
            if seat not in getattr(self, "finished_seats", set()):
                self.finished_seats.add(seat)
                r.add_log(f"🌟 {p.name} has every peg home! Waiting on partner {partner_p.name}.", "big")
        active = [o for o in r.contenders() if self.seat(o) is not None and not (getattr(self, "partners", False) and self.won(self.seat(o)))]
        if active and min(self.moves[self.seat(o)] for o in active) >= TURN_CAP:
            return self.finish_by_count()
        r.advance()

    def finish_by_count(self):
        r = self.room
        if getattr(self, "partners", False):
            teams = len(self.seats) // 2
            best_i = max(range(teams), key=lambda i: (
                self.home_count(i) + self.home_count(self.partner(i)),
                -(self.distance(i) + self.distance(self.partner(i))),
            ))
            j = self.partner(best_i)
            p1, p2 = r.players.get(self.seats[best_i]), r.players.get(self.seats[j])
            n1, n2 = (p1.name if p1 else "Player"), (p2.name if p2 else "Player")
            return r.finish(p1 or p2, f"⏳ {TURN_CAP} moves each: {n1} & {n2} have the most pegs home.",
                            team_winner_ids=[self.seats[best_i], self.seats[j]])
        players = [o for o in r.contenders() if self.seat(o) is not None]
        best = max(players, key=lambda o: (self.home_count(self.seat(o)), -self.distance(self.seat(o))))
        r.finish(best, f"⏳ {TURN_CAP} moves each: {best.name} has the most pegs home.")

    def distance(self, seat):
        tip = tip_cell(self.target(seat))
        return sum(hex_dist(i, tip) for i, o in enumerate(self.board) if o == seat)

    def skip_turn(self, p):
        seat = self.seat(p)
        return seat is None or getattr(p, "eliminated", False) or (getattr(self, "partners", False) and self.won(seat))

    def on_timeout(self):
        r = self.room
        p = r.players.get(r.turn)
        if p and self.seat(p) is not None:
            r.add_log(f"⏰ {p.name} ran out of time, so a careful hand moves for them.", "power")
            return self.bot_move(p, "easy")
        r.advance()

    def on_leave(self, p):
        r = self.room
        seat = self.seat(p)
        r.add_log(f"{p.name} left the game; their pegs leave the board.")
        if seat is not None:
            self.board = [-1 if o == seat else o for o in self.board]
        p.eliminated = True
        left = [o for o in r.contenders() if o.id != p.id and self.seat(o) is not None]
        if len(left) == 1:
            r.finish(left[0], f"🏳️ {p.name} left — {left[0].name} wins!")
        elif not left:
            r.finish(None, "Everyone left.")
        elif r.turn == p.id:
            r.advance()

    # ----- view
    def meta(self, p):
        seat = self.seat(p)
        return "" if seat is None else f"🏁 {self.home_count(seat)}/{self.pegs()}"

    def final_scores(self):
        return {pid: self.home_count(i) for i, pid in enumerate(self.seats)}

    def view(self, p):
        seat = self.seat(p)
        moves = {}
        if seat is not None and self.room.turn == p.id and self.room.phase == "playing":
            moves = {str(s): {str(d): path for d, path in ds.items()} for s, ds in self.legal(seat).items()}
        return {"chinesecheckers": {
            "cells": CELLS, "zone": ZONE, "tips": TIPS, "board": self.board, "seats": self.seats, "corners": self.corners,
            "targets": [self.target(i) for i in range(len(self.seats))], "pegs": self.pegs(),
            "home": [self.home_count(i) for i in range(len(self.seats))], "moves": moves, "me": seat,
            "last": self.last, "count": self.moves, "cap": TURN_CAP, "super": self.super_hops(),
            "partners": getattr(self, "partners", False),
            "teams": len(self.seats) // 2 if getattr(self, "partners", False) else 0,
        }}

    # ----- bot
    def bot_turn(self, p):
        self.bot_move(p, p.bot or "normal")

    def score_move(self, seat, path, tip, goal):
        """How much nearer the goal a move takes the pegs: distance to the goal's tip, a nudge to stay near the
        middle line (that's where the hop ladders are), and to bring up the stragglers."""
        src, dst = path[0], path[-1]
        gain = hex_dist(src, tip) - hex_dist(dst, tip)
        axis, sign = CORNERS[self.target(seat)]
        def lateral(i):
            c = coords(i)
            a, b = [c[j] for j in range(3) if j != axis]
            return abs(a - b)
        gain += 0.12 * (lateral(src) - lateral(dst))
        if src in goal and dst in goal:
            gain += 0.05                   # shuffling deeper inside the goal makes room
        gain += 0.04 * hex_dist(src, tip)  # move the peg furthest back when it's a tie
        return gain

    def bot_move(self, p, level):
        seat = self.seat(p)
        legal = self.legal(seat)
        if not legal:
            self.room.add_log(f"{p.name} has no move and passes.")
            return self.room.advance()
        tip = tip_cell(self.target(seat))
        goal = set(self.target_cells(seat))
        options = [path for ds in legal.values() for path in ds.values()]
        rnd = self.rng if hasattr(self, "rng") else random
        if level == "easy":
            scored = [(self.score_move(seat, path, tip, goal) + rnd.uniform(0, 2.5), path) for path in options]
            if rnd.random() < 0.25:
                forward = [path for s, path in scored if hex_dist(path[-1], tip) < hex_dist(path[0], tip)]
                return self.play(p, rnd.choice(forward or options))
        elif level == "normal":
            scored = [(self.score_move(seat, path, tip, goal) + rnd.uniform(0, 0.6), path) for path in options]
        else:
            scored = self.lookahead(seat, options, tip, goal, rnd)
        scored.sort(key=lambda x: -x[0])
        self.play(p, scored[0][1])

    def lookahead(self, seat, options, tip, goal, rnd):
        """Hard: each move plus the best follow-up it sets up for this side's next turn (hop ladders)."""
        deadline = time.time() + 2.5
        first = sorted(((self.score_move(seat, path, tip, goal), path) for path in options), key=lambda x: -x[0])
        out = []
        for k, (s1, path) in enumerate(first):
            if k >= 24 or time.time() > deadline:
                out.append((s1 + rnd.uniform(0, 0.05), path))
                continue
            src, dst = path[0], path[-1]
            self.board[dst], self.board[src] = seat, -1
            try:
                follow = max((self.score_move(seat, q, tip, goal) for ds in self.legal(seat).values() for q in ds.values()),
                             default=0)
            finally:
                self.board[src], self.board[dst] = seat, -1
            out.append((s1 + 0.8 * follow + rnd.uniform(0, 0.05), path))
        return out
