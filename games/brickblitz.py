"""Brick Blitz (feedback #546): a brick-breaker race. Everyone plays the same brick levels at once, each on their own
3D field in their own browser, against one clock; the best score when it runs out wins.

The server makes the levels (so every field is the same), keeps the clock, routes pranks and shows everyone's
progress. Browsers report their score, level and bricks left. Bots play server-side on their own clock, breaking
bricks at a pace set by their level.

Bricks: '1' '2' '3' take that many hits, '#' is steel (never breaks, not needed to clear), 'r' regrows once after
breaking, 'g' a gift brick (drops a power-up), 'x' a prank brick (breaking it pranks the leader, or your closest
challenger when you lead)."""
import random
import time

from .base import Game, GameError

COLS, ROWS = 10, 8
LEVELS = 15
COUNTDOWN = 3.5
PRANKS = ("shrink", "fog", "rush")             # paddle shrinks, the top of the field fogs over, the ball speeds up
PRANK_SECS = 7.0
FINALE_SECS = 20.0
BOT_PACE = {"easy": 1.6, "normal": 1.05, "hard": 0.7}   # seconds a brick, roughly
BOT_MISS = {"easy": 0.07, "normal": 0.04, "hard": 0.02}  # chance a bot drops the ball on each brick


def points(level, chain, finale=False):
    """A brick broken: 10 a level, more for a chain of bricks between two paddle touches (up to triple)."""
    return round(10 * level * min(3.0, 1 + 0.25 * chain)) * (2 if finale else 1)


def clear_bonus(level):
    return 150 * level * (2 if level % 5 == 0 else 1)


LEVEL_TITLES = {
    "wall": "Wall",
    "diamond": "Diamond",
    "stripes": "Stripes",
    "checker": "Checker",
    "arch": "Arch",
    "pillars": "Pillars",
}

BOSS_LEVELS = {
    5: ("Steel Gate", [
        "2332222332",
        "1g23xx32g1",
        "2212222122",
        "..##..##..",
        "1112222111",
    ]),
    10: ("Regrowth Core", [
        "3333333333",
        "2g2r33r2g2",
        "2#22xx22#2",
        "22r2222r22",
        "1221111221",
        ".11....11.",
    ]),
    15: ("Grand Citadel", [
        "333g33g333",
        "3r33xx33r3",
        "22#3333#22",
        "..##..##..",
        "2r222222r2",
        "1221221221",
        ".111..111.",
    ]),
}


def make_level_named(rng, n):
    """Level n (1-based): returns (rows, title). Levels 5, 10, 15 are hand-designed boss boards."""
    if n in BOSS_LEVELS:
        name, head = BOSS_LEVELS[n]
        rows = list(head) + ["." * COLS for _ in range(ROWS - len(head))]
        return rows, name
    rows = min(ROWS, 4 + n // 2)
    grid = [["." for _ in range(COLS)] for _ in range(ROWS)]
    style = rng.choice(("wall", "diamond", "stripes", "checker", "arch", "pillars")) if n > 1 else "wall"
    half = COLS // 2
    for r in range(rows):
        for c in range(half):
            on = {
                "wall": True,
                "diamond": abs(c - (half - 1)) + abs(r - rows // 2) <= max(3, rows // 2 + 1),
                "stripes": r % 2 == 0 or c == half - 1,
                "checker": (r + c) % 2 == 0 or r == 0,
                "arch": r <= 1 or c <= 1,
                "pillars": c % 2 == 1 or r == 0,
            }[style]
            if not on:
                continue
            hp = 1
            if n >= 2 and r < rows // 3:
                hp = 2
            if n >= 5 and r == 0:
                hp = 3
            if n >= 3 and rng.random() < min(0.25, 0.04 * n):
                hp = min(3, hp + 1)
            grid[r][c] = grid[r][COLS - 1 - c] = str(hp)
    if n >= 4:   # steel: a few blocks that never break, in mirrored pairs, never a whole row
        for _ in range(min(4, (n - 2) // 2)):
            r, c = rng.randrange(1, rows), rng.randrange(half)
            grid[r][c] = grid[r][COLS - 1 - c] = "#"
    breakable = [(r, c) for r in range(rows) for c in range(COLS) if grid[r][c] in "123"]
    rng.shuffle(breakable)
    for r, c in breakable[:2]:
        grid[r][c] = "g"
    for r, c in breakable[2:2 + (1 if n == 1 else 2)]:
        grid[r][c] = "x"
    return ["".join(row) for row in grid], LEVEL_TITLES[style]


def make_level(rng, n):
    """Level n (1-based): a symmetric pattern, tougher bricks and more steel as the levels go on."""
    return make_level_named(rng, n)[0]


def needed(level_rows):
    """Bricks that must break to clear a level (steel doesn't count)."""
    return sum(1 for row in level_rows for ch in row if ch != "." and ch != "#")


def hits_needed(level_rows):
    return sum(int(ch) if ch in "123" else (2 if ch == "r" else 1) for row in level_rows for ch in row if ch not in ".#")


class BrickBlitz(Game):
    id = "brickblitz"
    category = "action"
    name = "Brick Blitz"
    icon = "🧱"
    blurb = "A 3D brick-breaker race: everyone smashes the same levels against one clock, and prank bricks hit the leader."
    howto = [
        "Drag (or use ← →) to slide your paddle; tap to launch the ball. Break every brick to reach the next level.",
        "Everyone plays the same levels at once. The best score when the clock runs out wins.",
        "Chain bricks between paddle touches for up to triple points. Clearing a level pays a big bonus.",
        "🎁 Gift bricks drop a power-up: wide paddle, multi-ball, fireball or slow ball. Catch it with your paddle.",
        "🃏 Prank bricks hit the leader (or your closest challenger when you lead): a small paddle, fog or a fast ball for a few seconds.",
        "Dropping the ball costs 50 points and your chain; a new ball waits on your paddle.",
        "Settings: start at a later level, or play a 🏁 Level race where the first to clear 3 or 5 levels wins on the spot.",
    ]
    min_players, max_players = 1, 6
    solo_bots = 1
    replayable = False
    badges = {**Game.badges, "clear5": ("🧱", "Demolition", "Clear five levels in one game")}
    settings_schema = {
        "time": ("Time", [(90, "1½ minutes"), (150, "2½ minutes"), (240, "4 minutes")], 150),
        "pranks": ("Prank bricks", [(True, "On"), (False, "Off")], True),
        "speed": ("Ball speed", [("chill", "🐢 Chill"), ("normal", "Normal"), ("fast", "🔥 Fast")], "normal"),
        # #633: pick where to start and race through the levels themselves
        "start": ("Start at level", [(1, "1"), (3, "3"), (5, "5"), (8, "8")], 1),
        "goal": ("Win by", [(0, "⏱️ Best score at the bell"), (3, "🏁 First to clear 3 levels"), (5, "🏁 First to clear 5 levels")], 0),
    }

    def start_level(self):
        v = self.s.get("start", 1)
        return v if v in (1, 3, 5, 8) else 1

    def goal(self):
        v = self.s.get("goal", 0)
        return v if v in (3, 5) else 0

    def start(self, seated, rng):
        self.rng = rng
        self.seats = [p.id for p in seated]
        made = [make_level_named(rng, n) for n in range(1, LEVELS + 1)]
        self.levels = [rows for rows, _ in made]
        self.level_names = [title for _, title in made]
        secs = int(self.s.get("time", 150)) if str(self.s.get("time", 150)).isdigit() else 150
        self.secs = secs if secs in (90, 150, 240) else 150
        self.t0 = time.time() + COUNTDOWN
        self.end = self.t0 + self.secs
        self.eid = 0
        r = self.room
        r.turn = None
        r.deadline = self.end
        r.bot_at = 0
        for p in seated:
            g = p.g
            lv = self.start_level()
            g.score, g.level, g.left, g.cleared, g.misses, g.best_chain = 0, lv, needed(self.levels[lv - 1]), 0, 0, 0
            g.events = []
            g.finished = False
            g.shield = False
            g.hp = hits_needed(self.levels[lv - 1])
            g.next_at = self.t0 + random.uniform(0.8, 1.6)
            g.chain = 0
            g.vt = 0.0   # a bot's own play time: it stops at the clock's length (live, that's the real clock too)
        r.add_log(f"🧱 Brick Blitz! {self.secs // 60}:{self.secs % 60:02d} on the clock: everyone gets the same bricks.", "big")
        if self.goal():
            r.add_log(f"🏁 Level race: the first to clear {self.goal()} levels wins.", "info")
        if self.start_level() > 1:
            r.add_log(f"Starting at level {self.start_level()}.", "info")

    # ----- helpers
    def players(self):
        return [self.room.players[i] for i in self.seats if i in self.room.players]

    def leader(self, exclude=None):
        rivals = [o for o in self.players() if o.id != exclude and not o.eliminated]
        return max(rivals, key=lambda o: o.g.score) if rivals else None

    def prank(self, p):
        if not self.s.get("pranks", True):
            return
        rivals = [o for o in self.players() if o.id != p.id and not o.eliminated]
        if not rivals:
            return
        # #792: the leader; or, when you lead, whoever is closest behind you (the best-scoring rival)
        target = max(rivals, key=lambda o: (o.g.score, o.g.level))
        self.eid += 1
        if getattr(target.g, "shield", False):
            target.g.shield = False
            target.g.events = (target.g.events + [{"id": self.eid, "kind": "blocked", "secs": 2.5, "from": p.name}])[-20:]
            self.room.add_log(f"🛡️ {target.name}'s shield blocked {p.name}'s prank!", "good")
            self.moment(f"🛡️ {target.name} blocked {p.name}'s prank!", "good", "tag")
            return
        kind = self.rng.choice(PRANKS)
        target.g.events = (target.g.events + [{"id": self.eid, "kind": kind, "secs": PRANK_SECS, "from": p.name}])[-20:]
        if target.bot:
            target.g.next_at += 0.8   # a prank slows a bot down too
        label = {"shrink": "🤏 a tiny paddle", "fog": "🌫️ fog", "rush": "⚡ a fast ball"}[kind]
        self.room.add_log(f"🃏 {p.name} pranks {target.name}: {label}!", "power")

    def stats_line(self):
        """#796: the run's numbers for everyone, logged with the result."""
        parts = [f"{o.name} 🔗{o.g.best_chain} · 💥{o.g.misses} · 🧱{o.g.cleared}" for o in sorted(self.players(), key=lambda o: -o.g.score)]
        return "📊 Best chain · balls lost · levels cleared: " + " | ".join(parts)

    def finish(self, winner, text):
        self.room.add_log(self.stats_line(), "info")
        self.room.finish(winner, text)

    def level_up(self, p):
        g = p.g
        g.score += clear_bonus(g.level)
        g.cleared += 1
        if g.cleared == 5:
            self.award(p, "clear5")
        tag = f"👑 {p.name} cleared Boss Level {g.level}!" if g.level % 5 == 0 else f"🧱 {p.name} cleared level {g.level}!"
        self.room.add_log(f"{tag} +{clear_bonus(g.level)}", "info")
        if g.cleared in (3, 6, 10):
            self.moment(f"🧱 {p.name}: {g.cleared} levels down!", "gold", "good")
        if g.level == LEVELS:
            g.finished = True
            g.left = 0
        else:
            g.level += 1
            g.left = needed(self.levels[g.level - 1])
            g.hp = hits_needed(self.levels[g.level - 1])
        goal = self.goal()
        if goal and g.cleared >= goal and self.room.phase == "playing":
            self.finish(p, f"🏁 {p.name} clears {goal} levels first and wins the race! ({g.score:,} points)")

    # ----- actions from the browsers
    def act(self, p, a):
        if p.id not in self.seats or p.eliminated:
            raise GameError("You're watching this one.")
        if time.time() > self.end + 2:
            raise GameError("Time's up.")
        t = a.get("type")
        g = p.g
        if t == "progress":
            score, level, left, chain = a.get("score"), a.get("level"), a.get("left"), a.get("chain", 0)
            if not all(isinstance(v, int) and not isinstance(v, bool) for v in (score, level, left, chain)):
                raise GameError("Bad progress.")
            if not (1 <= level <= LEVELS and 0 <= left <= COLS * ROWS and 0 <= chain <= 500 and 0 <= score <= 10 ** 7):
                raise GameError("Bad progress.")
            if level < g.level or level > g.level + 1:
                raise GameError("Bad level.")
            while g.level < level and self.room.phase == "playing":
                self.level_up(p)   # logs it; the browser's score already has the bonus in it
            if level == LEVELS and left == 0 and not g.finished and self.room.phase == "playing":
                self.level_up(p)
            g.score, g.left, g.best_chain = max(0, score), left, max(g.best_chain, chain)
            return self.quiet()
        if t == "miss":
            g.misses += 1
            return self.quiet()
        if t == "shield":
            g.shield = True
            return self.quiet()
        if t == "prank":
            sent = getattr(g, "pranked", {})
            if sent.get(g.level, 0) >= 3:      # a level has two prank bricks; a little slack for a level change in flight
                raise GameError("No prank brick left.")
            sent[g.level] = sent.get(g.level, 0) + 1
            g.pranked = sent
            return self.prank(p)
        raise GameError("Unknown action.")

    def quiet(self):
        """Score ticks go out on the fast channel; the full views only change for levels, pranks and the end."""
        self.room.push_fast({"blitz": self.board()})
        self.room.no_bump = True

    def board(self):
        return [{"id": o.id, "score": o.g.score, "level": o.g.level, "left": o.g.left,
                 "of": needed(self.levels[o.g.level - 1]), "chain": o.g.best_chain, "misses": o.g.misses,
                 "cleared": o.g.cleared, "done": o.g.finished} for o in self.players()]

    # ----- the clock
    def on_timeout(self):
        r = self.room
        if r.phase != "playing":
            return
        # a level race that runs out of time goes to the most levels cleared, then the score
        key = (lambda o: (o.g.cleared, o.g.score)) if self.goal() else (lambda o: (o.g.score, o.g.cleared))
        ranked = sorted(self.players(), key=key, reverse=True)
        if not ranked:
            return r.finish(None, "Nobody left.")
        best = ranked[0]
        tie = len(ranked) > 1 and key(ranked[1]) == key(best)
        if tie:
            return self.finish(None, f"⏱️ Time! A dead heat at {best.g.score:,} points.")
        self.finish(best, f"⏱️ Time! {best.name} wins with {best.g.score:,} points (level {best.g.level}).")

    def on_leave(self, p):
        p.eliminated = True
        self.room.add_log(f"{p.name} left the game.")
        if not [o for o in self.players() if not o.eliminated]:
            self.room.finish(None, "Everyone left.")

    # ----- bots
    def bot_ready(self):
        now = time.time()
        return now < self.end and any(self.bot_can(o, now) for o in self.players())

    def bot_can(self, o, now):
        return o.bot and not o.eliminated and not o.g.finished and now >= o.g.next_at and getattr(o.g, "vt", 0.0) < self.secs

    def bot_tick(self):
        now = time.time()
        changed = False
        for o in self.players():
            if self.bot_can(o, now) and now < self.end:
                changed |= self.bot_step(o, now)
        if self.room.phase == "playing" and not changed:
            self.quiet()

    def bot_step(self, o, now):
        """One brick (or one drop of the ball). Returns True when something everyone should see happened."""
        g, lvl = o.g, o.bot or "normal"
        rows = self.levels[g.level - 1]
        steel = sum(row.count("#") for row in rows)
        # #793: steel walls make the ball wander (slower), and a gift brick's multi-ball breaks a few bricks in a burst
        pace = BOT_PACE[lvl] * (1 + 0.04 * (g.level - 1)) * (1 + 0.05 * steel)
        burst = getattr(g, "burst", 0)
        if burst:
            g.burst = burst - 1
            pace *= 0.35
        wait = pace * random.uniform(0.6, 1.4)
        g.next_at = now + wait
        g.vt = getattr(g, "vt", 0.0) + wait
        if random.random() < BOT_MISS[lvl]:
            g.misses += 1
            g.score = max(0, g.score - 50)
            g.chain = 0
            g.next_at += 1.5
            g.vt += 1.5
            return False
        g.hp -= 1
        g.chain += 1
        # a hit on a tough brick may not break it; bricks still to break follow the hits still needed
        total_hits, total = hits_needed(self.levels[g.level - 1]), needed(self.levels[g.level - 1])
        broke = round(total * g.hp / max(1, total_hits)) < g.left
        if broke:
            g.left -= 1
            in_finale = (self.end - now) <= FINALE_SECS or g.vt >= max(0.0, self.secs - FINALE_SECS)
            g.score += points(g.level, g.chain, finale=in_finale)
            gifts = sum(row.count("g") for row in rows)
            if random.random() < gifts / max(1, total) * 0.5:
                if self.s.get("pranks", True) and not getattr(g, "shield", False) and random.random() < 0.2:
                    g.shield = True
                elif not getattr(g, "burst", 0):
                    g.burst = random.randint(2, 4)
            if random.random() < 2 / max(1, total) * (3 if lvl == "hard" else 1):
                self.prank(o)
                return True
        else:
            g.score += 5
        if random.random() < 0.3:
            g.chain = 0   # back to the paddle
        if g.left <= 0 or g.hp <= 0:
            self.level_up(o)
            g.next_at += 1.2
            g.vt += 1.2
            return True
        return False

    # ----- views
    def meta(self, p):
        return f"🧱 {p.g.score:,}" if hasattr(p.g, "score") else ""

    def final_scores(self):
        return {o.id: o.g.score for o in self.players()}

    def view(self, p):
        now = time.time()
        mine = p.id in self.seats and not p.eliminated
        return {"brickblitz": {
            "levels": self.levels, "levelNames": getattr(self, "level_names", [f"Level {i}" for i in range(1, LEVELS + 1)]),
            "cols": COLS, "rows": ROWS,
            "startIn": max(0.0, self.t0 - now), "left": max(0.0, self.end - now), "secs": self.secs, "finaleSecs": FINALE_SECS,
            "speed": self.s.get("speed", "normal"), "pranks": bool(self.s.get("pranks", True)),
            "start": self.start_level(), "goal": self.goal(),
            "board": self.board(), "events": p.g.events if mine else [], "playing": mine,
            "me": {"score": p.g.score, "level": p.g.level, "shield": bool(getattr(p.g, "shield", False))} if mine else None,
        }}
