"""⚡ Quick Draw: a tense multiplayer reflex showdown. Wait for the flash, tap first — don't jump the gun!"""
import time
from .base import Game, GameError


MIN_MS = 100                     # a reported reaction faster than this is clamped (humans can't beat ~100 ms)
FAKES = ["STEADY...", "DON'T BLINK...", "HOLD IT...", "WAIT FOR IT..."]


class QuickDraw(Game):
    id = "quickdraw"
    category = "party"
    name = "Quick Draw"
    icon = "⚡"
    blurb = "Wait for the flash, tap first — don't jump the gun!"
    howto = [
        "Hold your nerve during the standoff — tapping before ⚡ DRAW! is a 💥 misfire.",
        "When the screen flashes ⚡ DRAW!, tap as fast as you can!",
        "Slowest valid draw (or anyone who misfires) loses a life. Last sheriff standing wins!",
    ]
    min_players = 2
    max_players = 8
    solo_bots = 3
    replayable = False
    settings_schema = {
        "lives": ("Lives", [(3, "3 lives"), (5, "5 lives"), (1, "Sudden death (1)")], 3),
        "fakeouts": ("Fake-outs", [("on", "With fake-outs"), ("off", "Pure reflex")], "on"),
    }
    badges = {
        **Game.badges,
        "lightning": ("⚡", "Lightning", "Draw in under 200 ms"),
        "deadeye": ("🎯", "Deadeye", "Win 3 rounds in a row"),
        "survivor": ("🌵", "Last Sheriff", "Win a match with 1 life left"),
    }

    def start(self, seated, rng):
        self.rng = rng
        self.order = [p.id for p in seated]
        lives0 = int(self.s.get("lives", 3))
        self.lives = {pid: lives0 for pid in self.order}
        self.wins = {pid: 0 for pid in self.order}
        self.streak = {pid: 0 for pid in self.order}
        self.round = 0
        self.stage = "wait"
        self.go_at = 0.0
        self.fake_at = 0.0
        self.fake_text = ""
        self.times = {}      # pid -> ms (float) or None for misfire
        self.misfires = set()
        self.bot_times = {}  # pid -> timestamp when bot will draw
        self.bot_fake_misfire = set()
        self.last_note = ""
        self.round_winner = None
        self.losers = []
        self.best_match = {}
        self.new_pb = {}
        self._begin_round()

    def on_leave(self, p):
        """A departed player leaves Quick Draw's own roster too, so a round never times them out or looks them up (#594)."""
        if p.id in self.order:
            self.order.remove(p.id)
        self.lives.pop(p.id, None)
        self.times.pop(p.id, None)
        self.misfires.discard(p.id)
        self.bot_times.pop(p.id, None)
        self.bot_fake_misfire.discard(p.id)
        super().on_leave(p)

    def alive(self):
        return [pid for pid in self.order if self.lives.get(pid, 0) > 0]

    def _begin_round(self):
        self.round += 1
        self.stage = "wait"
        self.times = {}
        self.misfires = set()
        self.round_winner = None
        self.losers = []
        self.last_note = ""
        now = time.time()
        wait = self.rng.uniform(1.9, 4.6)
        self.go_at = now + wait
        self.room.deadline = self.go_at
        if self.s.get("fakeouts", "on") == "on" and wait > 2.4:
            self.fake_at = now + self.rng.uniform(0.9, wait - 0.9)
            self.fake_text = self.rng.choice(FAKES)
        else:
            self.fake_at = 0.0
            self.fake_text = ""
        self.bot_times = {}
        self.bot_fake_misfire = set()
        for pid in self.alive():
            p = self.room.players.get(pid)
            if p and p.bot:
                lvl = p.bot if isinstance(p.bot, str) else "normal"
                if self.fake_at and lvl == "easy" and self.rng.random() < 0.12:
                    self.bot_fake_misfire.add(pid)
                    self.bot_times[pid] = self.fake_at + self.rng.uniform(0.15, 0.4)
                else:
                    lo, hi = {"easy": (0.42, 0.72), "normal": (0.28, 0.48), "hard": (0.19, 0.32)}.get(lvl, (0.28, 0.48))
                    self.bot_times[pid] = self.go_at + self.rng.uniform(lo, hi)
        self._sync_bot_at()

    def _sync_bot_at(self):
        pending = [t for pid, t in self.bot_times.items() if pid not in self.times and pid not in self.misfires]
        self.room.bot_at = min(pending) if pending else time.time() + 10

    def act(self, p, a):
        if (a.get("type") or a.get("action")) != "draw":   # the browser's act() sends {type: "draw"}
            raise GameError("Unknown action.")
        if p.id not in self.lives or self.lives[p.id] <= 0:
            raise GameError("You're out!")
        if self.stage == "reveal":
            raise GameError("Wait for the next round.")
        if p.id in self.times or p.id in self.misfires:
            raise GameError("Already drew this round.")
        cms = a.get("ms")   # the browser's own reaction time, from when it showed DRAW! (no network lag in it)
        self._record_draw(p.id, cms if isinstance(cms, (int, float)) and not isinstance(cms, bool) else None)

    def _record_draw(self, pid, client_ms=None):
        p = self.room.players[pid]
        if self.stage == "wait":
            self.misfires.add(pid)
            self.room.add_log(f"💥 {p.name} jumped the gun!", "power")
            alive = self.alive()
            if len(alive) - len(self.misfires) <= 1:
                self._resolve_round()
            else:
                self._sync_bot_at()
            return
        if self.stage == "go":
            ms = max(1, round((time.time() - self.go_at) * 1000))
            planned = self.bot_times.get(pid)
            if p.bot and planned and planned >= self.go_at:   # a late server tick mustn't slow a bot (or tie them all)
                ms = min(ms, max(1, round((planned - self.go_at) * 1000)))
            if client_ms is not None:   # never slower than the server saw, never faster than a human can be
                ms = min(ms, max(MIN_MS, round(client_ms)))
            self.times[pid] = ms
            self.best_match[pid] = min(self.best_match.get(pid, 10**9), ms)
            room_best = getattr(self.room, "qd_best", None)
            if room_best is None:
                self.room.qd_best = room_best = {}
            if pid not in room_best or ms < room_best[pid]:
                room_best[pid] = ms
                self.new_pb[pid] = ms
            rec = getattr(self.room, "qd_record", None)
            if rec is None or ms < rec["ms"]:
                self.room.qd_record = {"pid": pid, "name": p.name, "ms": ms}
            if ms < 200 and not p.bot:
                self.award(p, "lightning")
            alive = self.alive()
            done = set(self.times) | self.misfires
            if all(k in done for k in alive):
                self._resolve_round()
            else:
                self._sync_bot_at()

    def _resolve_round(self):
        was_wait = self.stage == "wait"
        self.stage = "reveal"
        alive = self.alive()
        valid = {pid: ms for pid, ms in self.times.items() if pid in alive}
        if not was_wait:
            for pid in alive:
                if pid not in valid and pid not in self.misfires:
                    self.times[pid] = None  # timed out

        survivors = [pid for pid in alive if pid not in self.misfires]
        if valid:
            winner_id = min(valid, key=lambda pid: valid[pid])
            self.round_winner = winner_id
            self.wins[winner_id] += 1
            for pid in alive:
                self.streak[pid] = (self.streak[pid] + 1) if pid == winner_id else 0
            wp = self.room.players[winner_id]
            if self.streak[winner_id] >= 3 and not wp.bot:
                self.award(wp, "deadeye")
        elif was_wait and len(survivors) == 1:
            winner_id = survivors[0]
            self.round_winner = winner_id
            self.wins[winner_id] += 1
            for pid in alive:
                self.streak[pid] = (self.streak[pid] + 1) if pid == winner_id else 0
        else:
            winner_id = None
            for pid in alive:
                self.streak[pid] = 0

        losers = []
        if self.misfires:
            losers.extend([pid for pid in alive if pid in self.misfires])
        # Anyone who timed out also loses a life; otherwise the slowest valid draw loses a life
        timed_out = [] if was_wait else [pid for pid in alive if pid not in valid and pid not in self.misfires]
        if timed_out:
            losers.extend(timed_out)
        elif not self.misfires and len(valid) > 1:
            slowest = max(valid, key=lambda pid: valid[pid])
            losers.append(slowest)

        self.losers = losers
        for pid in losers:
            self.lives[pid] = max(0, self.lives[pid] - 1)
            if self.lives[pid] <= 0:
                self.room.players[pid].eliminated = True

        if winner_id and valid:
            wn = self.room.players[winner_id].name
            self.last_note = f"⚡ {wn} won in {valid[winner_id]} ms!"
            self.room.add_log(self.last_note, "big")
        elif winner_id and was_wait:
            wn = self.room.players[winner_id].name
            self.last_note = f"🤠 {wn} held steady!"
            self.room.add_log(self.last_note, "big")
        else:
            self.last_note = "💥 Everyone misfired!"
            self.room.add_log(self.last_note, "power")

        for pid in losers:
            lp = self.room.players[pid]
            if self.lives[pid] <= 0:
                self.room.add_log(f"💀 {lp.name} is eliminated!")

        self.room.deadline = time.time() + 2.3
        self.room.bot_at = time.time() + 10

    def on_timeout(self):
        if self.stage == "wait":
            self.stage = "go"
            now = time.time()
            shift = now - self.go_at        # DRAW! came early or late (a busy tick): the bots' reactions move with it
            self.bot_times = {pid: t + shift if t >= self.go_at else t for pid, t in self.bot_times.items()}
            self.go_at = now
            self.room.deadline = self.go_at + 3.0
            self._sync_bot_at()
        elif self.stage == "go":
            self._resolve_round()
        elif self.stage == "reveal":
            alive = self.alive()
            if len(alive) <= 1:
                if len(alive) == 1:
                    w = self.room.players[alive[0]]
                    if self.lives[w.id] == 1 and not w.bot:
                        self.award(w, "survivor")
                    self.room.finish(w, f"⚡ {w.name} is the fastest draw in the west!")
                else:
                    best = max(self.order, key=lambda pid: self.wins[pid])
                    if sum(1 for pid in self.order if self.wins[pid] == self.wins[best]) > 1:
                        return self.room.finish(None, "💥 Everyone's out at once, level on round wins: a draw!", draw=True)
                    w = self.room.players[best]
                    self.room.finish(w, f"⚡ {w.name} wins on round wins!")
            elif not any(not self.room.players[pid].bot for pid in alive) and any(not self.room.players[pid].bot for pid in self.order):
                # every person is out: don't make them watch the bots shoot it out
                best = max(alive, key=lambda pid: (self.lives[pid], self.wins[pid]))
                w = self.room.players[best]
                self.room.finish(w, f"⚡ {w.name} outlasts the table!")
            else:
                self._begin_round()

    def bot_ready(self):
        if self.stage == "wait":
            return any(pid in self.bot_fake_misfire and pid not in self.misfires and time.time() >= self.bot_times.get(pid, 1e18) for pid in self.alive())
        if self.stage == "go":
            return any(pid in self.bot_times and pid not in self.times and pid not in self.misfires and time.time() >= self.bot_times[pid] for pid in self.alive())
        return False

    def bot_tick(self):
        now = time.time()
        for pid in list(self.alive()):
            if pid in self.times or pid in self.misfires:
                continue
            t = self.bot_times.get(pid)
            if t and now >= t:
                if self.stage == "wait" and pid in self.bot_fake_misfire:
                    self._record_draw(pid)
                elif self.stage == "go":
                    self._record_draw(pid)

    def meta(self, p):
        n = self.lives.get(p.id, 0)
        return "❤️" * n if n > 0 else "💀 Out"

    def final_scores(self):
        return {pid: self.lives.get(pid, 0) * 100 + self.wins.get(pid, 0) * 10 for pid in self.order}

    def view(self, p):
        now = time.time()
        fake_showing = self.stage == "wait" and self.fake_at and now >= self.fake_at
        return {"quickdraw": {   # the browser reads state.quickdraw
            "round": self.round,
            "stage": self.stage,
            "fakeText": self.fake_text if fake_showing else "",
            # the fake-out comes at a moment no update marks, so the browser gets its time and words ahead
            "fakeIn": max(0.0, self.fake_at - now) if self.stage == "wait" and self.fake_at and not fake_showing else None,
            "fakeSoon": self.fake_text if self.stage == "wait" and self.fake_at and not fake_showing else "",
            "lives": self.lives,
            "wins": self.wins,
            "times": self.times,
            "misfires": list(self.misfires),
            "roundWinner": self.round_winner,
            "losers": self.losers,
            "lastNote": self.last_note,
            "order": self.order,
            "best": getattr(self, "best_match", {}),
            "pb": getattr(self.room, "qd_best", {}),
            "newPb": getattr(self, "new_pb", {}).get(p.id),
            "record": getattr(self.room, "qd_record", None),
        }}
