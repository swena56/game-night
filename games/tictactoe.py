"""Tic-Tac-Toe on 3×3 (three in a row) or 4×4 (four in a row), plus a Vanishing variant where you only keep
your newest marks (3, or 4 on the big board)."""
import random
from functools import lru_cache

from .base import Game, GameError

LINES = [(0, 1, 2), (3, 4, 5), (6, 7, 8), (0, 3, 6), (1, 4, 7), (2, 5, 8), (0, 4, 8), (2, 4, 6)]
MARKS = ["✖", "◯"]
MOVE_LIMIT = 60  # Vanishing games can't fill the board, so call a draw eventually


def lines_for(n):
    rows = [tuple(r * n + c for c in range(n)) for r in range(n)]
    cols = [tuple(r * n + c for r in range(n)) for c in range(n)]
    return rows + cols + [tuple(i * n + i for i in range(n)), tuple(i * n + n - 1 - i for i in range(n))]


LINES4 = lines_for(4)


def winner_of(cells):
    for line in (LINES if len(cells) == 9 else LINES4):
        v = cells[line[0]]
        if v is not None and all(cells[i] == v for i in line):
            return v, line
    return None, None


@lru_cache(maxsize=None)
def minimax(cells, me):
    """Classic perfect play: returns (score for `me`, best cell)."""
    w, _ = winner_of(cells)
    if w is not None:
        return (1 if w == me else -1), None
    free = [i for i, v in enumerate(cells) if v is None]
    if not free:
        return 0, None
    best = (-2, None)
    for i in free:
        nxt = list(cells)
        nxt[i] = me
        score = -minimax(tuple(nxt), 1 - me)[0]
        if score > best[0]:
            best = (score, i)
    return best


@lru_cache(maxsize=None)
def minimax_misere(cells, me):
    """🙃 Misère: whoever makes a line loses, so the scores are turned round."""
    w, _ = winner_of(cells)
    if w is not None:
        return (-1 if w == me else 1), None
    free = [i for i, v in enumerate(cells) if v is None]
    if not free:
        return 0, None
    best = (-2, None)
    for i in free:
        nxt = list(cells)
        nxt[i] = me
        score = -minimax_misere(tuple(nxt), 1 - me)[0]
        if score > best[0]:
            best = (score, i)
    return best


class TicTacToe(Game):
    id = "tictactoe"
    category = "classic"
    howto = [
        'Take turns placing your mark.',
        'Three in a row wins (four in a row on the 4×4 board).',
        '👻 Vanishing: you keep only your 3 newest marks (4 on 4×4) — the faded one disappears next.',
        '🙃 Misère: everything turned round. Whoever completes a line loses.',
        '⭐ Lucky square: one square is marked at the start. Claim it and you move again straight away.',
        '🏁 Series: best of 3 or 5 with the first move alternating; the score is kept between games.',
    ]
    name = "Tic-Tac-Toe"
    icon = "❌"
    blurb = "Three in a row. Try Vanishing mode: only your 3 newest marks stay on the board."
    badges = {**Game.badges, "vanisher": ("👻", "Now you see me", "Win a Vanishing game")}
    settings_schema = {
        "variant": ("Variant", [("classic", "Classic"), ("vanishing", "👻 Vanishing"), ("misere", "🙃 Misère (a line loses)")], "classic"),
        "lucky": ("⭐ Lucky square", [(True, "On: claim it to move again"), (False, "Off")], True),
        "size": ("Board", [(3, "3×3"), (4, "4×4 (four in a row)")], 3),
        "series": ("Series", [(1, "Single game"), (3, "Best of 3"), (5, "Best of 5")], 1),
    }

    def start(self, seated, rng):
        rng.shuffle(seated)
        st = self.series_state([p.id for p in seated])
        if st:  # a series: the first move alternates, so each game starts the other way round
            seated.sort(key=lambda p: p.id != st["next"])
        self.seats = [p.id for p in seated]
        self.n = self.s.get("size", 3)
        self.cells = [None] * (self.n * self.n)
        self.history = [[], []]  # per seat, oldest first
        self.moves = 0
        self.trail = []   # #2215 every move in order: [seat, cell, the mark it made vanish or None], for the replay
        self.line = None
        self.bonus = rng.randrange(len(self.cells)) if self.lucky_on() else None
        if self.bonus is not None:
            self.room.add_log("⭐ One square is lucky: claim it to move again.", "power")
        self.room.add_log(f"{seated[0].name} plays {MARKS[0]} and goes first.", "big")
        self.room.begin_turn(seated[0].id)

    def series_len(self):
        return self.s.get("series", 1) or 1

    def series_state(self, ids=None):
        """The running series on the room (it outlives each game): wins per player, games played, who opens next.
        Returns None for single games. With `ids`, starts a fresh series if the players or length changed."""
        n = self.series_len()
        if n <= 1:
            self.room.ttt_series = None
            return None
        st = getattr(self.room, "ttt_series", None)
        if ids is not None and (not st or st.get("done") or st["n"] != n or sorted(st["ids"]) != sorted(ids)):
            st = self.room.ttt_series = {"n": n, "ids": list(ids), "wins": {i: 0 for i in ids}, "games": 0, "next": ids[0]}
        return st

    def end(self, winner, text):
        """Finish the game, keeping the series score (a draw replays the game: it doesn't count)."""
        st = self.series_state()
        r = self.room
        if st and sorted(st["ids"]) == sorted(self.seats):
            if winner:
                st["wins"][winner.id] += 1
                st["games"] += 1
            st["next"] = self.seats[1]  # the other player opens next
            need = st["n"] // 2 + 1
            top = max(st["wins"].values())
            if top >= need or st["games"] >= st["n"]:
                champ = max(st["wins"], key=st["wins"].get)
                names = {i: r.players[i].name for i in st["ids"] if i in r.players}
                score = " – ".join(str(st["wins"][i]) for i in st["ids"])
                text += f" 🏁 Series over ({score}): {names.get(champ, '?')} takes best of {st['n']}!"
                st["done"] = True
        return r.finish(winner, text, draw=winner is None)

    def seat(self, p):
        return self.seats.index(p.id) if p.id in self.seats else None

    n = 3  # games saved before the 4×4 board

    bonus = None  # the ⭐ lucky square, until someone claims it

    def lucky_on(self):
        return self.s.get("lucky", True) and self.s.get("variant") != "misere"

    def keep(self):
        return self.n

    def misere(self):
        return self.s["variant"] == "misere"

    def vanishing(self):
        return self.s["variant"] == "vanishing"

    def place(self, cells, history, seat, cell):
        """Apply a move to copies of the state; returns (cells, history)."""
        cells, history = list(cells), [list(h) for h in history]
        cells[cell] = seat
        history[seat].append(cell)
        if self.vanishing() and len(history[seat]) > self.keep():
            cells[history[seat].pop(0)] = None
        return cells, history

    def act(self, p, a):
        if a.get("type") != "move":
            raise GameError("Unknown action.")
        self.require_turn(p)
        cell = a.get("cell")
        if not isinstance(cell, int) or isinstance(cell, bool) or not 0 <= cell < len(self.cells) or self.cells[cell] is not None:
            raise GameError("Pick an empty square.")
        self.move(p, cell)

    def move(self, p, cell):
        r = self.room
        seat = self.seat(p)
        gone = self.history[seat][0] if self.vanishing() and len(self.history[seat]) >= self.keep() else None
        self.__dict__.setdefault("trail", []).append([seat, cell, gone])
        self.cells, self.history = self.place(self.cells, self.history, seat, cell)
        self.moves += 1
        w, line = winner_of(self.cells)
        if w is not None:
            self.line = line
            if self.misere():  # 🙃 the one who made the line loses
                o = r.players.get(self.seats[1 - seat])
                return self.end(o, f"🙃 {p.name} made {'three' if self.n == 3 else 'four'} in a row and loses — {o.name if o else '?'} wins!")
            if self.vanishing():
                self.award(p, "vanisher")
            self.end(p, f"🏆 {p.name} gets {'three' if self.n == 3 else 'four'} in a row!")
        elif None not in self.cells or self.moves >= MOVE_LIMIT:
            self.end(None, "🤝 It's a draw.")
        else:
            if cell == self.bonus:  # ⭐ claimed: same player moves again
                self.bonus = None
                self.moment(f"⭐ {p.name} takes the lucky square: moves again!", "gold", "fanfare")
                r.add_log(f"⭐ {p.name} claims the lucky square and moves again.", "power")
                return
            if not self.misere() and not self.vanishing():
                lines = LINES if self.n == 3 else LINES4
                forks = sum(1 for ln in lines if sum(self.cells[k] == seat for k in ln) == self.n - 1
                            and all(self.cells[k] in (seat, None) for k in ln))
                if forks >= 2:
                    self.moment(f"🍴 {p.name}: a fork!", "gold", "tag")
            r.advance()

    def meta(self, p):
        seat = self.seat(p)
        return "" if seat is None else MARKS[seat]

    def series_view(self):
        st = self.series_state()
        if not st or sorted(st["ids"]) != sorted(self.seats):
            return None
        return {"n": st["n"], "wins": [st["wins"][i] for i in self.seats], "games": st["games"], "done": bool(st.get("done"))}

    def view(self, p):
        fading = []
        if self.vanishing():
            fading = [h[0] for h in self.history if len(h) == self.keep()]
        return {"ttt": {"cells": self.cells, "seats": self.seats, "marks": MARKS, "n": self.n,
                        "fading": fading, "line": self.line, "bonus": self.bonus, "series": self.series_view(),
                        "trail": getattr(self, "trail", []) if self.room.phase == "over" else None}}

    # -- bot

    def bot_turn(self, p):
        seat = self.seat(p)
        free = [i for i, v in enumerate(self.cells) if v is None]
        if self.misere():  # make no line of your own; the hard bot plays it perfectly on 3×3
            if p.bot == "hard" and self.n == 3:
                return self.move(p, minimax_misere(tuple(self.cells), seat)[1])
            safe = [i for i in free if winner_of(self.place(self.cells, self.history, seat, i)[0])[0] is None] or free
            return self.move(p, random.choice(safe if p.bot != "easy" or random.random() < 0.7 else free))
        if p.bot == "hard" and not self.vanishing() and self.n == 3 and self.bonus is None:
            return self.move(p, minimax(tuple(self.cells), seat)[1])

        def wins_with(s, i, cells=None, history=None):
            cells, _ = self.place(cells or self.cells, history or self.history, s, i)
            return winner_of(cells)[0] == s

        def gives_away(i):
            cells, history = self.place(self.cells, self.history, seat, i)
            return any(wins_with(1 - seat, j, cells, history)
                       for j, v in enumerate(cells) if v is None)

        smart = {"easy": 0.35, "normal": 0.85, "hard": 1.0}[p.bot]
        if random.random() < smart:
            for s in (seat, 1 - seat):  # win if possible, otherwise block
                for i in free:
                    if wins_with(s, i):
                        return self.move(p, i)
            if p.bot != "easy":
                if self.bonus in free and not gives_away(self.bonus):
                    return self.move(p, self.bonus)
                safe = [i for i in free if not gives_away(i)] or free
                prefs = (4, 0, 2, 6, 8) if self.n == 3 else (5, 6, 9, 10, 0, 3, 12, 15)
                for pref in prefs:
                    if pref in safe:
                        return self.move(p, pref)
                if self.n == 4 and p.bot == "hard":  # build on my own open lines
                    def value(i):
                        cells, _ = self.place(self.cells, self.history, seat, i)
                        return sum(sum(cells[k] == seat for k in line) ** 2 for line in LINES4
                                   if all(cells[k] in (None, seat) for k in line))
                    return self.move(p, max(safe, key=value))
                return self.move(p, random.choice(safe))
        self.move(p, random.choice(free))
