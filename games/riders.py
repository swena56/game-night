"""Light Riders: an original light-cycle game. Every rider moves forward constantly and leaves a
solid wall of light behind them. Hit a wall, any trail, or another rider head-on and you're out;
the last rider riding wins the round. First to the target number of rounds wins.

🐍 The same grid also runs Orb Snakes (games/orbsnake.py, `snake = True`): every rider is a snake that eats orbs
to grow. Running into another snake kills it (its body spills into orbs), and it steers away from its own neck, the few cells
behind its head. Farther back its own body is safe to cross, and the arena edge turns it. A round ends with one snake left.

Server-side and tick-based: frame(now) (called at 60 fps) advances the grid at the arena's tick
rate. Turns arrive through on_input (queued, so quick double turns work) and positions stream to
browsers over the room's fast channel."""
import math
import random
import time
from collections import deque
from heapq import heappop, heappush

from .base import Game, GameError

DIRS = [(0, -1), (1, 0), (0, 1), (-1, 0)]  # up, right, down, left (screen directions)
COUNTDOWN, ROUND_PAUSE = 3.0, 2.8
BOOSTS, BOOST_TICKS = 3, 12
BRAKES, BRAKE_TICKS = 2, 10  # one-shot slow turn: move on alternate server ticks, then it ends
GRIND_FULL = 25    # ticks spent riding right beside a wall or trail that earn a boost back
RESPAWN = 1.5      # seconds between a crash and riding again, while lives remain
GHOST_TICKS = 2    # a respawned rider holds still this long so everyone sees it appear
SYNC_EVERY = 3.0   # seconds between full-view resyncs while riding
ORB_WINDOW = 12    # 🐍 ticks of orb changes each fast update repeats, so a browser that misses a few stays right
TAIL = 6           # recent cells per rider in each fast update (covers missed updates and boosts)


SHRINK_AFTER, SHRINK_EVERY = 60, 2.5  # 🧱 closing arena: seconds of riding before the walls move, then a ring this often
# 🎁 power-ups (#80): the first appears this long after GO, then one more every ITEM_EVERY s, up to ITEM_MAX on the grid
ITEM_FIRST, ITEM_EVERY, ITEM_MAX = 3.0, 4.0, 3
SLOW_TICKS = 40    # 🐌: rivals move every other tick for this many ticks (4 s at normal speed)
# 🐍 Snake mode
SNAKE_START = 8    # body length in cells at the start (and after a respawn); there is no longest
SNAKE_CAP = 600    # not shown (#345: no clock): only to end a round nobody can finish, when the longest snake takes it
NECK = 5           # 🐍 the body cells just behind a snake's head that trigger an avoidance turn
# Search closest first. The offsets also bound work when a crash spills many orbs.
ORB_PICKUP = sorted(
    ((dx, dy) for dx in range(-3, 4) for dy in range(-3, 4) if dx * dx + dy * dy <= 9),
    key=lambda offset: offset[0] ** 2 + offset[1] ** 2,
)
BOOST_COST = 4     # a snake's boost is paid in length, dropped behind it as white orbs (never below the start)
# pacing (measure a change with tests/riders_balance.py before keeping it)
CRASH_KEEP = 0     # 🐍 the share of its length a snake comes back with after a crash (never below the start); 0: off, untested
SHIELD = 1.2       # 🐍 seconds after respawning with no crashing for it or into it (#1267)
# hunting (#358): how far off a rival's head a bot will go after it, and in how many of every three spells it does
# Hard snakes still look for cutoffs, but only in fewer, closer hunting windows.
HUNT = {"normal": (14, 1), "hard": (18, 1)}
HUNT_SPELL, HUNT_LENGTH = 40, 18  # ticks a spell lasts; a bot eats until it's this long before it picks fights
HEAD_ON = {"hard": 160}           # how much a square a rival could also reach next puts a bot off (others: 40)
ROUTE_LOOK = {"normal": 350, "hard": 700}  # the most squares a bot's route search opens: enough to get round a body
EASY_SEEK = 0.2    # how often an easy snake heads for food instead of carrying on
HEAD_HISTORY = 24  # recent moves used to recognize repeated laps
SNAKE_PAUSE = 5.0  # 🐍 between rounds: long enough to read the recap
BOTS_ONLY = 15     # ...and sooner once only computer snakes have lives left: careful bots can circle for ever
ORB_GROW, DROP_GROW = 2, 1  # length gained: a scattered orb, an orb spilled by a dead snake
GOLD_GROW, GOLD_CHANCE, GOLD_MOST = 10, 0.08, 3  # the odd scattered orb is gold, a few on the board at most
ORB_AREA = 45      # one scattered orb is kept on the grid for every this many cells
FIT_MIN, FIT_MAX = 0.65, 2.5  # how tall or wide the board may get to match a screen
# #2166/#2167 more fun: neutral walls, portals, speed strips, a jump, fading trails, teams, recaps
NEUTRAL = 255      # grid value of a neutral wall (seats are 1..6)
PORTAL_CD = 12     # ticks after a warp before a rider can warp again
STRIP_TICKS = 6    # ⏩ boost ticks from riding along a speed strip
JUMPS = 1          # 🦘 hops over one cell per round
ESCAPE_TICKS = 6   # 🏃 ticks between two walls that count as a corridor
CUT_COOLDOWN = 80  # 🐍 ticks (~8 s) between two cut-off dashes by the same snake bot (#459)
RACE_SECS = 120    # 🐍 timed score race: the round's length
MIX_BONUS = 3      # 🐍 white, green, white (or green, white, green) in a row
LAYOUTS = ("open", "pillars", "maze")
ITEMS = {  # kind: (icon, what the log says it did)
    "bolt": ("⚡", "boosts refilled"),
    "slow": ("🐌", "everyone else crawls for a moment"),
    "life": ("❤️", "an extra life"),
    "cut": ("✂️", "half their trail vanishes"),
}

class Riders(Game):
    id = "riders"
    solo_bots = 3
    category = "action"
    howto = [
        "Your light bike never stops, and leaves a wall of light behind it.",
        "Swipe, use the arrows or the arrow keys to turn. Don't hit any wall — yours included.",
        "⚡ Boost (3 per round) doubles your speed for a moment. Ride right beside a wall or trail to grind a boost back.",
        f"🛑 Brake ({BRAKES} per round) moves you at half speed for {BRAKE_TICKS} ticks; tap it before a tight turn. It can't be held on.",
        "Crash with lives left and your trail vanishes — you respawn in open space a moment later.",
        "Last rider with lives left wins the round. First to the target wins the match.",
    ]
    name = "Light Riders"
    icon = "🏍️"
    blurb = "Neon light-bike duels. Box your rivals in and grind trails for boosts."
    min_players = 2
    max_players = 6
    replayable = False
    settings_schema = {
        "target": ("Rounds to win", [(3, "3"), (2, "2"), (5, "5")], 3),
        "arena": ("Arena", [(44, "Medium"), (32, "Small"), (60, "Large")], 44),
        "speed": ("Speed", [(10, "Normal"), (7, "Chill"), (14, "Fast")], 10),
        "lives": ("Lives", [(3, "3"), (1, "1 (classic)"), (5, "5")], 3),
        "shrink": ("🧱 Closing arena", [(False, "Off"), (True, f"On: after {SHRINK_AFTER} s the walls close in")], False),
        "catchup": ("👑 Leader's cost", [(True, "On: leader starts 1 ⚡ short"), (False, "Off")], True),
        "pickups": ("🎁 Power-ups", [(False, "Off"), (True, "On: grab ⚡ boosts, 🐌 slow-mo, ❤️ lives and ✂️ trail cuts")], False),
        "layout": ("🧱 Arena walls", [("open", "Open"), ("pillars", "Pillars: neutral walls make early routes"), ("maze", "Maze: more walls, tighter lanes")], "open"),
        "portals": ("🌀 Portals", [(False, "Off"), (True, "On: paired portals, marked exits, a short cooldown")], False),
        "strips": ("⏩ Speed strips", [(False, "Off"), (True, "On: ride along a strip's arrows for a free boost")], False),
        "fade": ("👻 Fading trails", [(0, "Off: trails stay"), (60, "Trails fade after 60 cells"), (30, "Short: 30 cells")], 0),
        "jump": ("🦘 Jump", [(False, "Off"), (True, "On: one hop over a trail per round")], False),
        "teams": ("🤝 Teams", [(False, "Off"), (True, "On: odd seats vs even seats")], False),
        "seed": ("🎲 Wall layout", [("match", "The same for the whole match (rematch fair)"), ("daily", "Today's daily layout"), ("fresh", "New every round")], "match"),
    }
    record_defaults = {"layout": "open", "portals": False, "strips": False, "fade": 0, "jump": False, "teams": False, "seed": "match"}   # #2166

    snake = False  # 🐍 True in Orb Snakes
    shape = None   # (columns, rows) once the board is fitted to the host's screen; square until then (#345)
    refit = False  # the board changed shape: everyone needs a full view

    def __setstate__(self, state):
        self.__dict__.update(state)
        if self.snake and "eaten_orbs" not in state:
            self.eaten_orbs = deque(maxlen=48)
        if self.snake and "recent_heads" not in state:
            self.recent_heads = [deque(trail, maxlen=HEAD_HISTORY) for trail in self.trails]

    @property
    def w(self):
        return self.shape[0] if self.shape else self.n

    @property
    def h(self):
        return self.shape[1] if self.shape else self.n

    def fit(self, aspect):
        """Reshape the board to `aspect` (width / height), keeping about n × n cells, and lay the round out again.
        Only while counting down, so nothing moves under a rider."""
        if self.stage != "countdown":
            return
        a = math.sqrt(min(FIT_MAX, max(FIT_MIN, aspect)))
        shape = (round(self.n * a), round(self.n / a))
        if shape == (self.w, self.h) or max(abs(shape[0] - self.w), abs(shape[1] - self.h)) < 2:
            return
        self.shape = shape
        self.new_round(time.time(), again=True)
        self.refit = True

    def walled(self, x, y):
        """Inside the band the 🧱 closing arena has already walled off."""
        ring = getattr(self, "ring", 0)
        return ring > 0 and min(x, y, self.w - 1 - x, self.h - 1 - y) < ring

    # -- setup

    def start(self, seated, rng):
        self.rng = rng
        rng.shuffle(seated)
        self.seats = [p.id for p in seated]
        self.n = self.s["arena"]
        self.shape = None
        self.wins = [0] * len(seated)
        self.round = 0
        self.layout_seed = rng.randrange(1 << 30)   # #2166.20 the same walls every round of this match
        self.stage = "countdown"
        self.room.turn = None
        self.room.deadline = None
        who = f"🐍 {len(seated)} snakes" if self.snake else f"🏍️ {len(seated)} riders"
        self.room.add_log(f"{who} enter the grid. First to {self.s['target']} rounds wins.", "big")
        self.new_round(time.time())

    def new_round(self, now, again=False):
        """Lay out a round. again: the same round on a reshaped board, with the countdown left running."""
        w, h, k = self.w, self.h, len(self.seats)
        starts = self.next_at if again else now + COUNTDOWN
        if not again:
            self.round += 1
        self.grid = bytearray(w * h)  # 0 empty, else seat + 1
        self.trails = [[] for _ in range(k)]
        self.alive = [True] * k
        self.dirs, self.queue = [0] * k, [deque() for _ in range(k)]
        if not again:
            self.turn_seen = {}   # (#1939) clear per-round turn sequence tracking
        self.kills = [0] * k      # (#1941) reset kills per round
        self.boosts, self.boosting = [BOOSTS] * k, [0] * k
        self.brakes, self.braking = [BRAKES] * k, [0] * k
        self.lives = [self.s.get("lives", 3)] * k
        if self.s.get("catchup", True) and not self.snake:
            top = max(self.wins)
            if top > 0 and self.wins.count(top) == 1:  # 👑 a lone leader pays a boost for the crown
                i = self.wins.index(top)
                self.boosts[i] = BOOSTS - 1
                p = self.room.players.get(self.seats[i])
                if p and not again:
                    self.moment(f"👑 {p.name} leads and starts round {self.round} one boost short", "cool")
        self.respawn_at, self.ghost, self.grind = [None] * k, [0] * k, [0] * k
        self.held = [False] * k  # 🐍 a person's snake that has used its last moment on this approach
        self.shield = [0] * k  # 🐍 ticks of protection left after a respawn
        self.routes = {}  # 🐍 bots: seat -> (goal, the squares still to go), kept while it stays good
        if self.snake:
            self.recent_heads = [deque(maxlen=HEAD_HISTORY) for _ in range(k)]
        self.prior = [None] * k  # 🐍 each snake's heading before its latest turn (the way it'll go at a wall)
        self.comeback = [SNAKE_START] * k  # 🐍 the length each snake respawns with
        self.best, self.traps = [SNAKE_START] * k, [0] * k  # 🐍 this round's recap: longest length, snakes trapped
        self.tick = 0
        self.ring, self.ride_at = 0, None
        self.bots_since = None
        self.items, self.item_at, self.slow, self.grabs = {}, None, [0] * k, []
        self.won = None  # who took the round once it's over (-1: a draw)
        self.orbs = {}  # 🐍 cell -> length it's worth
        self.orb_seen, self.orb_tick, self.orb_news = {}, 0, []  # what updates have told: see orb_changes
        self.size = [SNAKE_START] * k  # 🐍 how long each snake is allowed to be
        self.own = [0] * (w * h)  # 🐍 body segments on each cell: a snake can lie across itself
        self.eaten_orbs = deque(maxlen=48)
        self.seq = [0] * k  # 🐍 cells ever added per snake, so browsers can follow a body that repeats cells
        self.jumps, self.hop = [JUMPS if self.s.get("jump") and not self.snake else 0] * k, [False] * k
        self.portal_cd, self.corridor, self.escapes = [0] * k, [0] * k, []
        self.survived, self.mix = [0] * k, [[] for _ in range(k)]
        self.shaves = {}
        self.lay_out()
        # spread riders round a circle, each facing the nearest axis toward the centre
        offset = self.rng.random() * 6.283
        placed = []
        min_sep = 4
        for i in range(k):
            a = offset + 6.283 * i / k
            x = max(2, min(w - 3, int(w / 2 + math.cos(a) * w * 0.36)))
            y = max(2, min(h - 3, int(h / 2 + math.sin(a) * h * 0.36)))
            # (#1943) enforce minimum spawn separation on Small fitted boards
            if any(abs(x - ox) + abs(y - oy) < min_sep for ox, oy in placed):
                best_pos = None
                for req in (min_sep, 2, 1):
                    candidates = []
                    for r_off in range(1, max(w, h)):
                        for dx in range(-r_off, r_off + 1):
                            for dy in (-r_off, r_off) if abs(dx) < r_off else range(-r_off, r_off + 1):
                                cx, cy = x + dx, y + dy
                                if 2 <= cx <= w - 3 and 2 <= cy <= h - 3 and not self.grid[cy * w + cx]:
                                    if all(abs(cx - ox) + abs(cy - oy) >= req for ox, oy in placed):
                                        candidates.append((abs(dx) + abs(dy), cx, cy))
                        if candidates:
                            break
                    if candidates:
                        candidates.sort()
                        _, x, y = candidates[0]
                        best_pos = (x, y)
                        break
            placed.append((x, y))
            dx, dy = w / 2 - x, h / 2 - y
            self.dirs[i] = (1 if dx > 0 else 3) if abs(dx) > abs(dy) else (2 if dy > 0 else 0)
            self.clear_start(x, y, self.dirs[i])
            self.occupy(i, x, y)
        if self.snake:
            self.spawn_orbs(self.orb_target())
        self.stage = "countdown"
        self.next_at = starts
        self.synced = now
        self.last_frame = now
        self.acc = 0.0
        self.sent = None
        if not again:
            self.room.add_log(f"🔵 Round {self.round} — get ready!")

    def occupy(self, i, x, y):
        c = y * self.w + x
        self.grid[c] = i + 1
        self.trails[i].append(c)
        if self.snake:
            self.recent_heads[i].append(c)
            return self.slither(i, c)
        kind = self.items.pop(c, None) if getattr(self, "items", None) else None
        if kind:
            self.grab(i, kind)
        fade = self.s.get("fade") or 0
        t = self.trails[i]
        while fade and len(t) > fade:   # #2166.2 👻 the oldest cells fade away
            self.grid[t.pop(0)] = 0
        strip = self.__dict__.get("strips", {}).get(c)
        if strip is not None and strip == self.dirs[i] and self.alive[i]:   # #2166.14 ⏩ along the arrows
            self.boosting[i] = max(self.boosting[i], STRIP_TICKS + 1)

    # -- #2166/#2167 arena features

    def lay_out(self):
        """Neutral walls, portals and speed strips for this round, from the match's (or today's) seed."""
        self.portals, self.strips, self.blocks = {}, {}, []
        layout = self.s.get("layout", "open")
        if layout not in LAYOUTS:
            layout = "open"
        want_portals = bool(self.s.get("portals")) and not self.snake
        want_strips = bool(self.s.get("strips")) and not self.snake
        if layout == "open" and not want_portals and not want_strips:
            return
        seed = self.s.get("seed", "match")
        if seed == "daily":
            import datetime
            rng = random.Random(f"riders-{self.id}-{datetime.date.today().isoformat()}-{self.w}x{self.h}")
        elif seed == "fresh":
            rng = random.Random(self.rng.randrange(1 << 30))
        else:
            rng = random.Random(f"{getattr(self, 'layout_seed', 0)}-{self.w}x{self.h}")
        w, h = self.w, self.h

        def mirrored(x, y):
            return {(x, y), (w - 1 - x, y), (x, h - 1 - y), (w - 1 - x, h - 1 - y)}

        def near_start(x, y):   # the ring the riders start on stays clear
            rx, ry = (x + 0.5 - w / 2) / (w * 0.36), (y + 0.5 - h / 2) / (h * 0.36)
            return abs(math.hypot(rx, ry) - 1) < 0.22

        if layout != "open":
            count = max(2, (w * h) // (420 if layout == "pillars" else 190))
            for _ in range(count):
                horiz = rng.random() < 0.5
                ln = rng.randint(2, 4 if layout == "pillars" else 6)
                x, y = rng.randrange(3, max(4, w // 2 - 1)), rng.randrange(3, max(4, h // 2 - 1))
                cells = [(x + k, y) if horiz else (x, y + k) for k in range(ln)]
                if any(near_start(cx, cy) for cx, cy in cells):
                    continue
                for cx, cy in cells:
                    for mx, my in mirrored(cx, cy):
                        if 2 <= mx < w - 2 and 2 <= my < h - 2:
                            self.grid[my * w + mx] = NEUTRAL
            self.blocks = [c for c in range(w * h) if self.grid[c] == NEUTRAL]
        if want_portals:   # #2166.4 two pairs, each a mirror of the other across the centre
            for _ in range(60):
                if len(self.portals) >= 4:
                    break
                x, y = rng.randrange(3, w - 3), rng.randrange(3, h - 3)
                a, b = y * w + x, (h - 1 - y) * w + (w - 1 - x)
                if a == b or near_start(x, y) or abs(x - (w - 1 - x)) + abs(y - (h - 1 - y)) < min(w, h) // 2:
                    continue
                if any(self.grid[c] or c in self.portals or any(abs(c % w - p % w) + abs(c // w - p // w) < 5 for p in self.portals) for c in (a, b)):
                    continue
                self.portals[a], self.portals[b] = b, a
        if want_strips:   # #2166.14 short runs of arrows
            for _ in range(40):
                if len(self.strips) >= 4 * 4:
                    break
                d = rng.randrange(4)
                x, y = rng.randrange(4, w - 4), rng.randrange(4, h - 4)
                cells = [(x + DIRS[d][0] * k, y + DIRS[d][1] * k) for k in range(4)]
                if any(not self.inside(cx, cy) or self.grid[cy * w + cx] or cy * w + cx in self.portals or cy * w + cx in self.strips
                       or near_start(cx, cy) for cx, cy in cells):
                    continue
                for cx, cy in cells:
                    self.strips[cy * w + cx] = d

    def clear_start(self, x, y, d):
        """Keep a start cell and the run ahead of it open, whatever the layout put there."""
        for k in range(6):
            cx, cy = x + DIRS[d][0] * k, y + DIRS[d][1] * k
            if self.inside(cx, cy) and self.grid[cy * self.w + cx] == NEUTRAL:
                self.grid[cy * self.w + cx] = 0
        self.blocks = [c for c in self.__dict__.get("blocks", []) if self.grid[c] == NEUTRAL]

    def warp(self, i, c):
        """🌀 Riding onto a portal comes out beside its partner, the same way on (if the cooldown allows)."""
        portals = self.__dict__.get("portals")
        if not portals or c not in portals or self.__dict__.get("portal_cd", [0] * len(self.seats))[i]:
            return c
        out = portals[c]
        dx, dy = DIRS[self.dirs[i]]
        x, y = out % self.w + dx, out // self.w + dy
        if not self.inside(x, y):
            return c
        self.portal_cd[i] = PORTAL_CD
        return y * self.w + x

    def team(self, i):
        return i % 2 if self.s.get("teams") and not self.snake else i

    def wall_owner(self, c):
        """The seat whose trail is on c, or None (empty, a neutral wall)."""
        v = self.grid[c]
        return v - 1 if 0 < v <= len(self.seats) else None

    # -- 🐍 Snake mode

    def slither(self, i, c):
        """The head has just moved onto c: eat an orb there or within reach, then draw the tail."""
        self.own[c] += 1
        self.seq[i] += 1
        orb = self.orb_at(c)
        if orb is not None:
            worth = self.orbs.pop(orb)
            self.size[i] += worth
            self.eaten_orbs.append((self.tick, i, self.seq[i], orb, worth))
            self.mixed(i, worth)
        best = self.__dict__.get("best")
        if best:
            best[i] = max(best[i], self.size[i])
        t = self.trails[i]
        while len(t) > self.size[i]:
            old = t.pop(0)
            self.own[old] -= 1
            if not self.own[old]:
                self.grid[old] = 0

    def mixed(self, i, worth):
        """#2167.4 🌈 three different-looking orbs in a row (white, green, white; or any with a gold) pay a bonus."""
        mix = self.__dict__.setdefault("mix", [[] for _ in self.seats])
        last = (mix[i] + [worth])[-3:]
        mix[i] = last
        if len(last) == 3 and last[0] != last[1] and last[1] != last[2]:
            bonus = MIX_BONUS * (2 if GOLD_GROW in last else 1)
            self.size[i] += bonus
            mix[i] = []
            self.room.add_log(f"🌈 {self.name_of(i)} mixed their orbs: +{bonus}", "power")
            self.__dict__.setdefault("mixes", []).append([self.tick, i, bonus])
            self.mixes = self.mixes[-6:]

    @property
    def racing(self):
        """🐍 #2167.10 a timed score race: crashes cost length, never a life; the longest at the bell wins."""
        return self.snake and self.s.get("rounds") == "race"

    def orb_at(self, c):
        """Return the nearest collectible orb to cell c."""
        if self.orbs:
            y, x = divmod(c, self.w)
            for dx, dy in ORB_PICKUP:
                if self.inside(x + dx, y + dy):
                    orb = (y + dy) * self.w + x + dx
                    if orb in self.orbs:
                        return orb
        return None

    def orb_target(self):
        return self.w * self.h // ORB_AREA

    def spawn_orbs(self, most):
        """Scatter up to `most` orbs on open cells, while the grid has fewer than its share."""
        cells = self.w * self.h
        most = min(most, self.orb_target() - len(self.orbs))
        for _ in range(max(0, most) * 4):
            if most <= 0:
                break
            c = self.rng.randrange(cells)
            if not self.grid[c] and c not in self.orbs:
                golds = sum(v == GOLD_GROW for v in self.orbs.values())
                self.orbs[c] = GOLD_GROW if golds < GOLD_MOST and self.rng.random() < GOLD_CHANCE else ORB_GROW
                most -= 1

    def spill(self, i):
        """A dead snake leaves the grid, and every other cell of its body turns into an orb."""
        body = list(dict.fromkeys(self.trails[i]))
        for c in body:
            self.grid[c] = 0
            self.own[c] = 0
        spots = body[::2]
        room = max(0, 2 * self.orb_target() - len(self.orbs))
        if room and len(spots) > room:   # (#1268) spread orbs evenly along the whole body near the cap
            spots = [spots[(k * len(spots)) // room] for k in range(room)]
        for c in spots:
            if len(self.orbs) >= 2 * self.orb_target() and c not in self.orbs:
                break
            self.orbs[c] = max(DROP_GROW, self.orbs.get(c, 0))
        self.trails[i] = []

    def inside(self, x, y):
        return 0 <= x < self.w and 0 <= y < self.h

    def blocked(self, c, i):
        """🐍 True if c is occupied by a body segment snake i must avoid."""
        owner = self.grid[c]
        if owner == i + 1 and self.solid:
            return self.own_wall(i, c)
        return owner != 0 and (owner != i + 1 or c in self.trails[i][-NECK - 1:-1])

    @property
    def solid(self):
        """🐍 Is a snake's own body a wall to it (#359)? Then it's turned away like at the edge, never over it."""
        return self.snake and self.s.get("own") == "wall"

    def own_wall(self, i, c):
        """🐍 Solid bodies: is cell c snake i's own body, still there when its head would arrive? (The tip of a
        full-grown tail moves off in the same step, so a snake can chase it.)"""
        if not self.solid or self.grid[c] != i + 1:
            return False
        t = self.trails[i]
        orb = self.orb_at(c)
        # (#1945) ignore dropped boost orbs (DROP_GROW) when checking if the tail tip will vacate
        grows = orb is not None and self.orbs.get(orb, 0) != DROP_GROW
        tail_moves = c == t[0] and len(t) >= self.size[i] and self.own[c] == 1 and not grows
        return not tail_moves

    def open_way(self, i, d):
        """🐍 May snake i head d without meeting the edge or (solid bodies) itself?"""
        head = self.trails[i][-1]
        x, y = head % self.w + DIRS[d][0], head // self.w + DIRS[d][1]
        return self.inside(x, y) and not self.own_wall(i, y * self.w + x)

    def heading(self, i, d):
        if d != self.dirs[i]:
            self.__dict__.setdefault("prior", [None] * len(self.seats))[i] = self.dirs[i]
            self.dirs[i] = d

    def edge_turn(self, i, was):
        """🐍 The edge doesn't kill. A snake about to leave the grid keeps its old heading if that's still inside;
        failing that it carries on the way it was going before its last turn (#349: up after going right means right
        at the wall), and only then takes the roomier side. Other snakes in the way are avoided first of all."""
        prior = (self.__dict__.get("prior") or [None] * len(self.seats))[i]
        head, d = self.trails[i][-1], self.dirs[i]
        x, y = head % self.w, head // self.w
        if self.open_way(i, d):
            return d
        options = []
        back = (d + 2) % 4
        for o in dict.fromkeys((was, (was + 1) % 4, (was + 3) % 4, (d + 1) % 4, (d + 3) % 4)):
            xx, yy = x + DIRS[o][0], y + DIRS[o][1]
            if o != back and self.open_way(i, o):
                ahead = sum(self.inside(x + DIRS[o][0] * k, y + DIRS[o][1] * k) for k in range(1, max(self.w, self.h)))
                options.append((not self.blocked(yy * self.w + xx, i), o == was, o == prior, ahead, o))
        return max(options)[-1] if options else d  # (boxed in: it carries on into whatever it was going to hit)

    def avoid_body(self, i, x, y):
        """Choose the side with more clear cells when a snake approaches its own body."""
        d = self.dirs[i]

        def clearance(side):
            dx, dy = DIRS[side]
            xx, yy = x + dx, y + dy
            count = 0
            while self.inside(xx, yy) and not self.blocked(yy * self.w + xx, i):
                count += 1
                xx, yy = xx + dx, yy + dy
            return count

        sides = ((d + 1) % 4, (d + 3) % 4)
        room, side = max(((clearance(side), side) for side in sides), key=lambda option: option[0])
        return side if room else None

    def time_up(self, now):
        """🐍 A round that has run far too long goes to the longest living snake (lives break a tie)."""
        ranked = sorted(((self.size[i], self.lives[i], i) for i in range(len(self.seats)) if self.alive[i]), reverse=True)
        best = ranked[0][2] if ranked and (len(ranked) == 1 or ranked[0][:2] != ranked[1][:2]) else None
        self.room.add_log("⏱️ Time! The longest snake takes it." if self.racing else "🐍 Calling this round: it has gone on long enough.", "power")
        self.end_round(best, now, f" with a length of {self.size[best]}" if best is not None else "")

    def only_bots_left(self, now):
        """🐍 True once no person has had a life left in this round for BOTS_ONLY seconds. (A table of nothing but
        bots from the start counts too.)"""
        players = (self.room.players.get(pid) for pid in self.seats)
        if any(p and not p.bot and self.lives[i] > 0 for i, p in enumerate(players)):
            self.bots_since = None
        elif getattr(self, "bots_since", None) is None:
            self.bots_since = now
        return getattr(self, "bots_since", None) is not None and now - self.bots_since >= BOTS_ONLY

    def snake_left(self, now):
        """(#1270) Warning countdown in seconds before SNAKE_CAP or BOTS_ONLY calls the round."""
        if not self.snake or self.stage != "ride" or getattr(self, "ride_at", None) is None:
            return None
        if self.racing:
            return math.ceil(max(0.0, RACE_SECS - (now - self.ride_at)))
        left = max(0.0, SNAKE_CAP - (now - self.ride_at))
        if getattr(self, "bots_since", None) is not None:
            left = min(left, max(0.0, BOTS_ONLY - (now - self.bots_since)))
        return math.ceil(left) if left <= 15 else None

    # -- 🎁 power-ups

    def grab(self, i, kind):
        if kind == "bolt":
            self.boosts[i] = BOOSTS
        elif kind == "slow":
            for j in range(len(self.seats)):
                if j != i and self.alive[j]:
                    self.slow[j] = SLOW_TICKS
        elif kind == "life":
            self.lives[i] = min(self.lives[i] + 1, self.s.get("lives", 3) + 2)
        elif kind == "cut":
            t = self.trails[i]
            k = len(t) // 2 if len(t) >= 8 else 0
            for c in t[:k]:
                self.grid[c] = 0
            self.trails[i] = t[k:]
        self.grabs = (self.grabs + [[self.tick, i, kind]])[-6:]
        p = self.room.players.get(self.seats[i])
        icon, what = ITEMS[kind]
        self.room.add_log(f"{icon} {p.name if p else '?'} grabbed {icon}: {what}!", "power")

    def spawn_item(self, now):
        """Drop a power-up on an open cell away from every rider's head."""
        w, high = self.w, self.h
        heads = [self.trails[j][-1] for j in range(len(self.seats)) if self.alive[j] and self.trails[j]]
        for _ in range(40):
            x, y = self.rng.randrange(2, w - 2), self.rng.randrange(2, high - 2)
            c = y * w + x
            if self.grid[c] or c in self.items or self.walled(x, y) or min(x, y, w - 1 - x, high - 1 - y) < self.ring + 2:
                continue
            if any(abs(h % w - x) + abs(h // w - y) < 6 for h in heads):
                continue
            # boosts and slow-mo turn up most; lives only matter with lives to lose (#1942)
            kinds = ["bolt", "bolt", "slow", "slow", "cut", "cut"]
            if self.s.get("lives", 3) > 1:
                kinds.append("life")
            self.items[c] = self.rng.choice(kinds)
            return True
        return False

    def seat(self, p):
        return self.seats.index(p.id) if p.id in self.seats else None

    # -- input

    def act(self, p, a):
        raise GameError("Steer with swipes, the arrows or the arrow keys.")

    def on_input(self, p, a):
        if "fit" in a:  # the host's browser asks for a board shaped like its screen; anyone else's wish is ignored
            if p.id == self.room.host and isinstance(a["fit"], (int, float)) and math.isfinite(a["fit"]) and a["fit"] > 0:
                self.fit(a["fit"])
            return
        i = self.seat(p)
        if i is None or p.eliminated:
            raise GameError("You're watching this game.")
        if a.get("boost") is True:
            self.start_boost(i)
        if a.get("brake") is True:
            self.start_brake(i)
        if a.get("jump") is True:
            self.start_jump(i)
        turns = a.get("turns")
        if turns is not None:
            self.numbered_turns(i, turns)
        elif a.get("dir") is not None:
            self.queue_turn(i, a["dir"])

    def numbered_turns(self, i, turns):
        """[[number, direction], ...], oldest first. A browser sends each turn at once, with the few before it, so
        requests can cross or get lost: each number is acted on once, and an older one arriving late is ignored."""
        if not (isinstance(turns, list) and len(turns) <= 6 and all(
                isinstance(t, list) and len(t) == 2 and type(t[0]) is int and t[1] in (0, 1, 2, 3) for t in turns)):
            raise GameError("Bad direction.")
        seen = self.__dict__.setdefault("turn_seen", {})
        for number, d in turns:
            if number > seen.get(i, 0):
                seen[i] = number
                self.queue_turn(i, d)

    def queue_turn(self, i, d):
        if d not in (0, 1, 2, 3):
            raise GameError("Bad direction.")
        q = self.queue[i]
        last = q[-1] if q else self.dirs[i]
        if d != last and d != (last + 2) % 4 and len(q) < 3:  # no U-turns into your own trail
            q.append(d)

    def can_boost(self, i):
        if self.stage != "ride" or not self.alive[i] or self.boosting[i] or self.braking[i]:
            return False
        return self.size[i] - BOOST_COST >= SNAKE_START if self.snake else self.boosts[i] > 0

    def shed(self, i):
        """🐍 Pay for a boost: shorten the snake and leave what it gave up behind as white orbs."""
        self.size[i] -= BOOST_COST
        t = self.trails[i]
        while len(t) > self.size[i]:
            old = t.pop(0)
            self.own[old] -= 1
            if not self.own[old]:
                self.grid[old] = 0
            if old not in self.orbs and len(self.orbs) < 2 * self.orb_target():
                self.orbs[old] = DROP_GROW

    def start_boost(self, i):
        if self.can_boost(i):
            if self.snake:
                self.shed(i)
            else:
                self.boosts[i] -= 1
            self.boosting[i] = BOOST_TICKS

    def start_jump(self, i):
        """#2166.3 🦘 the next move hops two cells, clearing one trail cell between."""
        jumps = self.__dict__.get("jumps")
        if jumps and jumps[i] > 0 and self.stage == "ride" and self.alive[i] and not self.hop[i]:
            jumps[i] -= 1
            self.hop[i] = True

    def start_brake(self, i):
        # (#1211) not while a 🐌 already holds the bike to every other tick: the brake would do nothing and waste a charge
        if getattr(self, "slow", None) and self.slow[i] > 0:
            return
        if not self.snake and self.stage == "ride" and self.alive[i] and self.brakes[i] > 0 and not self.braking[i]:
            self.brakes[i] -= 1
            self.braking[i] = BRAKE_TICKS
            self.boosting[i] = 0

    # -- simulation

    def frame(self, now):
        """Advance to `now`. Returns True when every viewer needs a full view (round changes, crashes)."""
        dt = min(0.25, max(0.0, now - self.last_frame))
        self.last_frame = now
        if self.refit:
            self.refit = False
            return True
        if self.stage == "countdown":
            if now >= self.next_at:
                self.stage = "ride"
                self.acc = 0.0
                self.ride_at = now
                return True
            return False
        if self.stage == "over":
            if now >= self.next_at:
                self.new_round(now)
                return True
            return False
        changed = False
        for i, at in enumerate(self.respawn_at):
            if at is not None and now >= at:
                changed |= self.respawn(i)
        if self.s.get("shrink") and not self.snake and getattr(self, "ride_at", None):  # 🧱 a ring closes every few seconds
            ring = min(min(self.w, self.h) // 2 - 4, max(0, int((now - self.ride_at - SHRINK_AFTER) // SHRINK_EVERY) + 1))
            if ring > self.ring:
                if not self.ring:
                    self.room.add_log("🧱 The arena is closing in!", "power")
                self.ring = ring
                changed = True
                for i in range(len(self.seats)):   # #2166.5 riding the danger edge as it moves: a brake back
                    t = self.trails[i]
                    if self.alive[i] and t and min(t[-1] % self.w, t[-1] // self.w, self.w - 1 - t[-1] % self.w, self.h - 1 - t[-1] // self.w) < ring + 3 \
                            and self.brakes[i] < BRAKES:
                        self.brakes[i] += 1
                        self.room.add_log(f"🛑 {self.name_of(i)} rode the closing edge: +1 brake", "power")
        if self.s.get("pickups") and not self.snake and self.ride_at:
            if self.item_at is None:
                self.item_at = self.ride_at + ITEM_FIRST
            if now >= self.item_at:
                self.item_at = now + ITEM_EVERY
                if len(self.items) < ITEM_MAX and self.spawn_item(now):
                    changed = True
            for c in [c for c in self.items if self.walled(c % self.w, c // self.w)]:
                del self.items[c]
        self.acc += dt * self.s["speed"]
        while self.acc >= 1 and self.stage == "ride":
            self.acc -= 1
            changed |= self.step(now)
            if self.snake and self.stage == "ride":
                changed |= self.check_goal(now)
        if self.snake and self.stage == "ride" and (now - self.ride_at >= (RACE_SECS if self.racing else SNAKE_CAP)
                                                    or (not self.racing and self.only_bots_left(now))):
            self.time_up(now)
            changed = True
        if self.stage == "ride" and now - self.synced > SYNC_EVERY:
            self.synced = now
            changed = True
        # only when the grid moved: sending every 60 fps frame flooded each browser with ~50 updates a
        # second at 6 riders, each one redrawing the side panel and re-uploading every trail (#32)
        if (self.tick, self.stage) != self.sent:
            self.sent = (self.tick, self.stage)
            self.broadcast(now)
        return changed

    def step(self, now):
        """One tick: bots decide, turns apply, riders move (boosts can move twice; braking skips alternate ticks)."""
        self.tick += 1
        braking = {i for i in range(len(self.seats)) if self.braking[i] > 0}
        for i in braking:
            self.braking[i] -= 1
        for i, pid in enumerate(self.seats):
            p = self.room.players.get(pid)
            if self.alive[i] and p and p.bot:
                (self.snake_steer if self.snake else self.bot_steer)(i, p.bot)
        was = list(self.dirs)
        for i in range(len(self.seats)):
            if self.queue[i]:
                d = self.queue[i].popleft()
                if not (self.snake and d == (self.dirs[i] + 2) % 4):  # an edge turn can make a queued turn a reversal
                    self.heading(i, d)
        crashed = set()
        cutter = {}  # crashed rider -> whose trail they hit (✂️ credit)
        holding = {i for i in range(len(self.seats)) if self.ghost[i]}
        for i in holding:
            self.ghost[i] -= 1
        grabbed = len(self.grabs)
        if self.snake:
            self.shield = [max(0, t - 1) for t in self.shields()]
        for i in range(len(self.seats)):  # 🐌 slowed riders move on even ticks only
            if self.slow[i]:
                self.slow[i] -= 1
                if self.tick % 2 and self.alive[i]:
                    holding.add(i)
        fresh = {}   # (#1207) cells a rider took in the first half of this tick: running into one in the second half is head-on
        for sub in range(2):
            movers = [i for i in range(len(self.seats))
                      if self.alive[i] and i not in crashed and i not in holding
                      and ((sub == 0 and (i not in braking or self.tick % 2 == 0))
                           or (sub == 1 and self.boosting[i]))]
            if not movers:
                continue
            targets = {}
            for i in movers:
                hy, hx = divmod(self.trails[i][-1], self.w)
                if self.snake:
                    self.heading(i, self.edge_turn(i, was[i] if sub == 0 else self.dirs[i]))
                    dx, dy = DIRS[self.dirs[i]]
                    c = (hy + dy) * self.w + hx + dx
                    if not self.inside(hx + dx, hy + dy):  # no way to turn at all: boxed in against the edge
                        crashed.add(i)
                        continue
                    if self.grid[c] in (i + 1, NEUTRAL) and self.blocked(c, i):
                        turn = self.avoid_body(i, hx, hy)
                        if turn is not None:
                            self.heading(i, turn)
                            dx, dy = DIRS[turn]
                            c = (hy + dy) * self.w + hx + dx
                    if self.blocked(c, i):
                        owner = self.wall_owner(c)
                        if self.shields()[i] or (owner is not None and self.shields()[owner]):  # protected: whoever's in the way, nobody crashes
                            holding.add(i)
                            continue
                        if self.last_moment(i):  # held for this tick: a turn that is on its way still counts
                            holding.add(i)
                            continue
                        crashed.add(i)
                        if owner is not None and owner != i:  # (biting your own neck, or a rock, is nobody's trap)
                            cutter[i] = owner
                    else:
                        targets.setdefault(c, []).append(i)
                    continue
                dx, dy = DIRS[self.dirs[i]]
                x, y = hx + dx, hy + dy
                hop = self.__dict__.get("hop")
                if sub == 0 and hop and hop[i]:   # 🦘 over the next cell, if the one beyond is open
                    hop[i] = False
                    jx, jy = hx + 2 * dx, hy + 2 * dy
                    if self.inside(jx, jy) and not self.grid[jy * self.w + jx] and not self.walled(jx, jy):
                        x, y = jx, jy
                        self.room.add_log(f"🦘 {self.name_of(i)} jumped!", "power")
                if self.inside(x, y):
                    c = self.warp(i, y * self.w + x)
                    x, y = c % self.w, c // self.w
                if sub == 1 and self.inside(x, y) and fresh.get(y * self.w + x, i) != i:
                    j = fresh[y * self.w + x]   # two boosting riders crossing in the same tick: a head-on, both go
                    crashed.add(i)
                    if self.alive[j]:
                        crashed.add(j)
                    continue
                if not self.inside(x, y) or self.grid[y * self.w + x] or self.walled(x, y):
                    crashed.add(i)
                    owner = self.wall_owner(y * self.w + x) if self.inside(x, y) else None
                    if owner is not None and owner != i:
                        cutter[i] = owner
                else:
                    targets.setdefault(y * self.w + x, []).append(i)
            for c, who in targets.items():
                if len(who) > 1:  # head-on into the same cell
                    if self.snake and any(self.shields()[i] for i in who):
                        continue  # protected: they both wait
                    crashed.update(who)
                    continue
                i = who[0]
                if i not in crashed:
                    self.occupy(i, c % self.w, c // self.w)
                    if sub == 0 and not self.snake:
                        fresh[c] = i
                    if self.snake:
                        self.held[i] = False
        for i in range(len(self.seats)):
            if self.boosting[i]:
                # (#1944) pause/refund snake boost ticks when last_moment() or shield holds the snake
                if not (self.snake and i in holding):
                    self.boosting[i] -= 1
            elif not self.snake and self.alive[i] and i not in crashed and i not in holding and self.grinding(i):
                self.grind[i] += 1
                if self.grind[i] >= GRIND_FULL:
                    self.grind[i] = 0
                    self.boosts[i] = min(BOOSTS, self.boosts[i] + 1)
        self.after_moves(crashed, holding, now)
        if self.snake:
            self.spawn_orbs(1)
        if not crashed:
            return len(self.grabs) != grabbed  # a grab (✂️ a cut trail): everyone gets a full view
        names = []
        for i in crashed:
            self.alive[i] = False
            self.boosting[i] = self.grind[i] = self.slow[i] = 0
            self.braking[i] = 0
            self.queue[i].clear()
            if not self.racing:
                self.lives[i] -= 1
            p = self.room.players.get(self.seats[i])
            name = p.name if p else "?"
            if self.snake:
                self.__dict__.setdefault("comeback", [SNAKE_START] * len(self.seats))[i] = max(SNAKE_START, int(self.size[i] * CRASH_KEEP))
                self.spill(i)
            if self.lives[i] > 0:
                for c in self.trails[i]:  # the wreck clears away, freeing its space
                    self.grid[c] = 0
                self.trails[i] = []
                self.respawn_at[i] = now + RESPAWN
                name += f" ({self.lives[i]} ♥ left)"
            else:
                name += " (out)"
            names.append(name)
        self.room.add_log(f"💥 {' and '.join(names)} crashed!", "power")
        for i, k in cutter.items():  # ✂️ whose wall did it
            kp = self.room.players.get(self.seats[k])
            vp = self.room.players.get(self.seats[i])
            if kp and vp and self.alive[k]:
                self.kills = getattr(self, "kills", None) or [0] * len(self.seats)
                self.kills[k] += 1
                if self.__dict__.get("traps"):
                    self.traps[k] += 1
                self.moment(f"🪤 {kp.name} trapped {vp.name}!" if self.snake else f"✂️ {kp.name} cut {vp.name} off!", "cool", "crack")
        self.check_round(now)
        return True

    def name_of(self, i):
        p = self.room.players.get(self.seats[i])
        return p.name if p else "?"

    def boxed(self, i):
        """True when the head has a wall or trail on both sides (a corridor)."""
        t = self.trails[i]
        if not t:
            return False
        x, y = t[-1] % self.w, t[-1] // self.w
        sides = []
        for d in ((self.dirs[i] + 1) % 4, (self.dirs[i] + 3) % 4):
            xx, yy = x + DIRS[d][0], y + DIRS[d][1]
            sides.append(not self.inside(xx, yy) or bool(self.grid[yy * self.w + xx]) or self.walled(xx, yy))
        return all(sides)

    def after_moves(self, crashed, holding, now):
        """#2166/#2167 per-tick extras: portal cooldowns, survival time, corridor escapes, close shaves."""
        k = len(self.seats)
        if "portal_cd" not in self.__dict__:   # a room saved before these
            self.portal_cd, self.corridor, self.escapes, self.survived, self.shaves = [0] * k, [0] * k, [], [0] * k, {}
        self.portal_cd = [max(0, t - 1) for t in self.portal_cd]
        for i in range(k):
            if not self.alive[i] or i in crashed:
                self.corridor[i] = 0
                continue
            self.survived[i] += 1
            if self.snake:
                continue
            if self.boxed(i):
                self.corridor[i] += 1
            else:
                if self.corridor[i] >= ESCAPE_TICKS:   # #2166.13 🏃 out of a corridor alive: a boost back
                    self.boosts[i] = min(BOOSTS, self.boosts[i] + 1)
                    self.escapes = (self.escapes + [[self.tick, i]])[-6:]
                    self.room.add_log(f"🏃 {self.name_of(i)} escaped a {self.corridor[i]}-cell corridor: +1 ⚡", "power")
                self.corridor[i] = 0
        if self.snake and self.stage == "ride":   # #2167.19 😅 two heads brushing past each other, nobody hurt
            heads = {i: self.trails[i][-1] for i in range(k) if self.alive[i] and i not in crashed and self.trails[i]}
            for a in heads:
                for b in heads:
                    if a < b and max(abs(heads[a] % self.w - heads[b] % self.w), abs(heads[a] // self.w - heads[b] // self.w)) <= 1:
                        if self.tick - self.shaves.get((a, b), -999) > 3 * self.s["speed"]:
                            self.shaves[(a, b)] = self.tick
                            for j in (a, b):
                                self.size[j] += 1
                            self.room.add_log(f"😅 {self.name_of(a)} and {self.name_of(b)}: close shave! +1 each", "power")

    def shields(self):
        """🐍 Ticks of respawn protection left for each seat (a room saved before this has none)."""
        return self.__dict__.setdefault("shield", [0] * len(self.seats))

    def last_moment(self, i):
        """🐍 A person about to run into a snake waits one tick, once, before it counts. Computer snakes don't."""
        held = self.__dict__.get("held")
        if held is None:
            held = self.held = [False] * len(self.seats)
        p = self.room.players.get(self.seats[i])
        if not p or p.bot or held[i]:
            return False
        held[i] = True
        self.__dict__.setdefault("saves", []).append([i, self.tick])   # (#1212) shown on the page: a flash and a warning tick
        return True

    def grinding(self, i):
        """True when the rider's head is right beside a wall or any trail other than the cell it came from.
        🐍 A snake only grinds off other snakes: neither the edge nor its own body can hurt it."""
        t = self.trails[i]
        head, prev = t[-1], (t[-2] if len(t) > 1 else None)
        mine = set(t[-6:-1])   # (#1208) your own trail just behind you (a zig-zag) doesn't count as a wall to grind
        x, y = head % self.w, head // self.w
        for dx, dy in DIRS:
            xx, yy = x + dx, y + dy
            if not self.inside(xx, yy):
                if self.snake:
                    continue
                return True
            c = yy * self.w + xx
            if self.blocked(c, i) if self.snake else c != prev and c not in mine and self.grid[c]:
                return True
        return False

    def run(self, c, d):
        """How many empty cells lie straight ahead of c in direction d."""
        k = 0
        while k < max(self.w, self.h) and (c := self.free(c, *DIRS[d])) is not None:
            k += 1
        return k

    def respawn(self, i):
        """Bring a crashed rider back in the most open spot away from everyone else. True if it worked."""
        w, cells = self.w, self.w * self.h
        self.respawn_at[i] = None
        heads = [self.trails[j][-1] for j in range(len(self.seats)) if self.alive[j] and self.trails[j]]
        # (#1209) the lane a rival is riding down is no place to appear: as far ahead as it can go before you can move
        lanes = set()
        for j in range(len(self.seats)):
            if j == i or not self.alive[j] or not self.trails[j]:
                continue
            hx, hy = self.trails[j][-1] % w, self.trails[j][-1] // w
            dx, dy = DIRS[self.dirs[j]]
            reach = 6 + (2 * GHOST_TICKS + 4 if self.boosting[j] else GHOST_TICKS + 2)
            for k in range(1, reach + 1):
                for side in (-1, 0, 1):
                    lanes.add((hx + dx * k - dy * side, hy + dy * k + dx * side))
        ring = getattr(self, "ring", 0)
        margin = 2 if ring else 0   # (#1210) clear of the next ring of 🧱 walls coming in
        best, best_score = None, -1
        for _ in range(60):
            c = self.rng.randrange(cells)
            cx, cy = c % w, c // w
            if self.grid[c] or self.walled(cx, cy) or any(abs(h % w - cx) + abs(h // w - cy) < 4 for h in heads):
                continue
            if (cx, cy) in lanes or (margin and min(cx, cy, self.w - 1 - cx, self.h - 1 - cy) < ring + margin):
                continue
            score = self.space(c, 200) * 10 + max(self.run(c, d) for d in range(4))
            if score > best_score:
                best, best_score = c, score
        if best is None:  # nowhere open: try any empty cell at all
            empty = [c for c in range(cells) if not self.grid[c] and not self.walled(c % w, c // w)]
            if not empty:
                self.lives[i] = 0
                self.check_round(time.time())
                return True
            best = self.rng.choice(empty)
        self.dirs[i] = max(range(4), key=lambda d: self.run(best, d))
        self.trails[i] = []
        comeback = self.__dict__.get("comeback")
        self.size[i] = comeback[i] if comeback else SNAKE_START
        if self.snake:
            self.recent_heads[i].clear()
        self.occupy(i, best % w, best // w)
        if self.snake:
            self.shields()[i] = round(SHIELD * self.s["speed"])
        self.alive[i] = True
        self.queue[i].clear()
        self.ghost[i] = GHOST_TICKS
        return True

    def check_round(self, now):
        left = [i for i in range(len(self.seats)) if self.alive[i] or self.respawn_at[i] is not None]
        if len({self.team(i) for i in left}) > 1:
            return
        self.end_round(left[0] if left else None, now)

    @property
    def goal(self):
        """🐍 The length that takes a round at once (0: only being the last one left does)."""
        return self.s.get("goal", 0) if self.snake else 0

    def check_goal(self, now):
        """🐍 True if someone reached the goal length and the round is over. If two get there on the same tick the
        longer one wins; equal lengths are a draw."""
        there = sorted(((self.size[i], i) for i in range(len(self.seats)) if self.alive[i] and self.size[i] >= self.goal), reverse=True)
        if not self.goal or not there:
            return False
        winner = there[0][1] if len(there) == 1 or there[0][0] > there[1][0] else None
        self.end_round(winner, now, f" by reaching length {there[0][0]}")
        return True

    def end_round(self, i, now, how=""):
        """Seat i takes the round (None: a draw)."""
        r = self.room
        self.won = -1 if i is None else i
        if i is not None:
            side = [j for j in range(len(self.seats)) if self.team(j) == self.team(i)]
            for j in side:   # 🤝 a team round counts for every rider on the team
                self.wins[j] += 1
            p = r.players.get(self.seats[i])
            name = p.name if p else "?"
            if len(side) > 1:
                name = " & ".join(self.name_of(j) for j in side)
            if self.wins[i] >= self.s["target"]:
                self.stage = "done"
                if len(side) > 1:
                    return r.finish(p, f"🏆 Team {name} wins the match!", team_winner_ids=[self.seats[j] for j in side])
                return r.finish(p, f"🏆 {name} wins the match, {self.wins[i]} rounds to {max([w for j, w in enumerate(self.wins) if j != i] or [0])}!")
            r.add_log(f"🏁 {name} win{'' if len(side) > 1 else 's'} round {self.round}{how}!", "big")
        else:
            r.add_log(f"🤝 Round {self.round} is a draw{'' if any(self.alive) else ' — everyone crashed'}.", "big")
        self.respawn_at = [None] * len(self.seats)
        self.stage = "over"
        self.next_at = now + (SNAKE_PAUSE if self.snake else ROUND_PAUSE)

    def broadcast(self, now):
        if self.__dict__.get("saves"):
            self.saves = [s for s in self.saves if self.tick - s[1] <= 3]
        tl = self.snake_left(now)
        self.room.push_fast({
            "k": self.tick, "st": self.stage, "w": getattr(self, "ring", 0),
            "it": [[c, k] for c, k in getattr(self, "items", {}).items()],
            "sl": [int(x > 0) for x in getattr(self, "slow", [])], "gr": getattr(self, "grabs", []),
            "gh": [int(x > 0) for x in getattr(self, "ghost", [])],
            "sh": list(self.shields()),
            "hd": [i for i, t in self.__dict__.get("saves", []) if self.tick - t <= 3],
            "kl": getattr(self, "kills", None) or [0] * len(self.seats),
            "jp": list(self.__dict__.get("jumps", [])), "es": self.__dict__.get("escapes", []), "mx": self.__dict__.get("mixes", []),
            **({"sq": list(self.seq), "sz": list(self.size), "oc": self.orb_changes(),
                "wn": self.won, "eat": self.meal_events(), **({"tl": tl} if tl is not None else {})} if self.snake else {}),
            "p": [[len(t), int(self.alive[i]), self.dirs[i], self.boosts[i], int(self.boosting[i] > 0),
                   self.lives[i], self.grind[i], int(self.braking[i] > 0), self.brakes[i], *t[-TAIL:]]
                  for i, t in enumerate(self.trails)],
        })

    # -- bots: steer toward the most open space

    def free(self, c, dx, dy):
        """Cell index one step from c, or None if that's a wall or a trail."""
        x, y = c % self.w + dx, c // self.w + dy
        if self.inside(x, y) and not self.grid[y * self.w + x] and not self.walled(x, y):
            return y * self.w + x
        return None

    def space(self, start, limit):
        """Flood-fill count of empty cells reachable from start (capped)."""
        seen, todo = {start}, [start]
        while todo and len(seen) < limit:
            c = todo.pop()
            for dx, dy in DIRS:
                nxt = self.free(c, dx, dy)
                if nxt is not None and nxt not in seen:
                    seen.add(nxt)
                    todo.append(nxt)
        return len(seen)

    def territory(self, start, rivals):
        """Cells this rider reaches strictly before every rival (simultaneous flood fill from all heads),
        minus the cells rivals reach first. Rivals start a step ahead, which keeps the bot careful."""
        n, grid = self.w, self.grid
        owner = {h: 2 for h in rivals}
        owner[start] = 1
        frontier = [(start, 1)] + [(h, 2) for h in rivals]
        mine = theirs = 0
        while frontier:
            nxt = []
            claim = {}
            for c, who in frontier:
                x, y = c % n, c // n
                for dx, dy in DIRS:
                    xx, yy = x + dx, y + dy
                    if self.inside(xx, yy) and not self.walled(xx, yy):
                        cc = yy * n + xx
                        if not grid[cc] and cc not in owner:
                            claim[cc] = who if claim.get(cc, who) == who else 0  # 0 = reached at the same time
            for cc, who in claim.items():
                owner[cc] = who
                if who == 1:
                    mine += 1
                elif who == 2:
                    theirs += 1
                if who:
                    nxt.append((cc, who))
            frontier = nxt
        return mine - theirs

    def bot_steer(self, i, level):
        head, d = self.trails[i][-1], self.dirs[i]
        options = [d, (d + 1) % 4, (d + 3) % 4]
        if level == "easy":
            if random.random() < 0.12:  # easy riders sometimes don't look
                return
            safe = [o for o in options if self.free(head, *DIRS[o]) is not None]
            # (#1947) notice adjacent or 2-step power-ups
            if self.items and safe:
                for o in safe:
                    c1 = self.free(head, *DIRS[o])
                    c2 = self.free(c1, *DIRS[o]) if c1 is not None else None
                    if c1 in self.items or (c2 is not None and c2 in self.items):
                        if o != d:
                            self.queue[i].append(o)
                        return
            turns = [o for o in safe if o != d]
            if turns and (d not in safe or random.random() < 0.08):
                self.queue[i].append(random.choice(turns))
            return
        limit = 120 if level == "normal" else 500
        others = [self.trails[j][-1] for j in range(len(self.seats)) if j != i and self.alive[j]]
        best, best_score = d, -1
        two = self.boosting[i] > 0  # boosting covers two cells per tick: both must be free
        for o in options:
            nxt = self.free(head, *DIRS[o])
            if nxt is not None and two:
                nxt = self.free(nxt, *DIRS[o])
            if nxt is None:
                continue
            if level == "hard" and 0 < len(others) <= 2:  # few riders left: fight for territory
                score = self.territory(nxt, others) * 10 + min(self.space(nxt, 40), 40)
            else:
                score = self.space(nxt, limit) * 10
            # don't drive into a cell a rival could also reach next tick (head-on risk)
            for h in others:
                if abs(h % self.w - nxt % self.w) + abs(h // self.w - nxt // self.w) <= 1:
                    score -= 40 if level == "normal" else 100000
            if o == d:
                score += 3  # a little preference for going straight
            # (#1214) riding beside a wall or a trail (not your own just behind) builds a boost: worth a little
            if level == "hard" or level == "normal":
                x2, y2 = nxt % self.w, nxt // self.w
                near_own = set(self.trails[i][-6:])
                for ddx, ddy in DIRS:
                    xx, yy = x2 + ddx, y2 + ddy
                    if not self.inside(xx, yy) or (self.grid[yy * self.w + xx] and yy * self.w + xx not in near_own):
                        score += 6 if level == "hard" else 3
                        break
            if self.items:  # 🎁 a power-up straight ahead or nearby is worth a small detour (#1947)
                c, k = nxt, 0
                while c is not None and k < 10:
                    if c in self.items:
                        score += (30 if level == "normal" else 60) - 2 * k
                        break
                    c, k = self.free(c, *DIRS[o]), k + 1
                hx0, hy0 = head % self.w, head // self.w
                nx0, ny0 = nxt % self.w, nxt // self.w
                for ic, ikind in self.items.items():
                    ix, iy = ic % self.w, ic // self.w
                    dist_nxt = abs(ix - nx0) + abs(iy - ny0)
                    dist_head = abs(ix - hx0) + abs(iy - hy0)
                    if dist_nxt <= 4 and dist_nxt < dist_head:
                        val = 28 if ikind in ("bolt", "life") else 16
                        score += val + (4 - dist_nxt) * 4
            if level == "hard" and len(others) == 1:  # in a duel, crowd the rival a bit
                near = min(others, key=lambda h: abs(h % self.w - nxt % self.w) + abs(h // self.w - nxt // self.w))
                score -= (abs(near % self.w - nxt % self.w) + abs(near // self.w - nxt // self.w)) * 0.3
            score += random.uniform(0, 4 if level == "normal" else 1)
            if score > best_score:
                best, best_score = o, score
        if best != d:
            self.queue[i].clear()
            self.queue[i].append(best)
        if level == "hard" and self.boosts[i] and not self.boosting[i] and best_score > 3000 and random.random() < 0.03:
            c, clear, end = head, 0, None
            while clear < 8 and (c := self.free(c, *DIRS[best])) is not None:
                clear += 1
                end = c
            # only boost onto an open straight that opens out at its end (#1213: not into a pocket)
            if clear == 8 and end is not None and self.space(end, 80) >= 60:
                self.start_boost(i)
        # (#1214) heading into a tight spot with no way out yet: brake, to buy time to turn
        if level != "easy" and self.brakes[i] and not self.braking[i] and not self.boosting[i]:
            ahead = self.run(head, best)
            if ahead <= 2 and best_score < 400:
                self.start_brake(i)

    # -- 🐍 snake bots: stay off other snakes and go for orbs by a route round whatever's in the way; normal and hard ones cut in front of rivals (#358), and hard ones also go out of their way for richer orbs

    def open_to(self, i, start, limit, scores):
        """Flood-fill count of cells snake i could move through from start (its own body included), capped."""
        if scores[start] is not None:
            return scores[start]
        n, h, grid = self.w, self.h, self.grid
        seen, todo = {start}, [start]
        while todo and len(seen) < limit:
            c = todo.pop()
            x, y = c % n, c // n
            for dx, dy in DIRS:
                if 0 <= x + dx < n and 0 <= y + dy < h:
                    cc = (y + dy) * n + x + dx
                    if cc not in seen and (not grid[cc] or not self.blocked(cc, i)):
                        seen.add(cc)
                        todo.append(cc)
        score = min(len(seen), limit)
        # Reached candidates share this component and therefore the same capped count.
        for cell in scores.keys() & seen:
            scores[cell] = score
        return score

    def beside(self, a, b):
        w = self.w
        return abs(a % w - b % w) + abs(a // w - b // w) == 1

    def search(self, i, goal, limit):
        """A* from snake i's head toward `goal`, round every body: the squares to go, first one first. If the goal
        isn't reached within `limit` squares opened, the way to the closest one found ([] if boxed in)."""
        w, h, grid = self.w, self.h, self.grid
        head, back = self.trails[i][-1], (self.dirs[i] + 2) % 4
        gx, gy = goal % w, goal // w
        hx, hy = head % w, head // w
        came = {head: None}
        reach = abs(hx - gx) + abs(hy - gy)
        frontier = [(reach, 0, head)]
        best, nearest, opened = head, reach, 0
        while frontier and opened < limit:
            _, steps, c = heappop(frontier)
            opened += 1
            if c == goal:
                best = c
                break
            x, y = c % w, c // w
            for d, (dx, dy) in enumerate(DIRS):
                xx, yy = x + dx, y + dy
                if not (0 <= xx < w and 0 <= yy < h) or (c == head and d == back):
                    continue
                cc = yy * w + xx
                if cc in came or (grid[cc] and self.blocked(cc, i)):
                    continue
                came[cc] = c
                far = abs(xx - gx) + abs(yy - gy)
                if far < nearest or cc == goal:
                    best, nearest = cc, far
                # (the 1.001 breaks ties toward the goal, so open ground is crossed without exploring all of it)
                heappush(frontier, (steps + 1 + far * 1.001, steps + 1, cc))
        path = []
        while best != head:
            path.append(best)
            best = came[best]
        return path[::-1]

    def route(self, i, goal, level):
        """The next square on snake i's way to `goal` (None if boxed in). A route is searched once and followed for
        as long as it leads to the same place and its next squares stay clear, which is most ticks."""
        routes = self.__dict__.setdefault("routes", {})
        head = self.trails[i][-1]
        old_goal, path = routes.get(i, (None, []))
        if path and path[0] == head:
            path = path[1:]
        if (old_goal != goal or not path or not self.beside(head, path[0])
                or any(self.grid[c] and self.blocked(c, i) for c in path[:4])):
            path = self.search(i, goal, ROUTE_LOOK.get(level, 350))
        routes[i] = (goal, path)
        return path[0] if path else None

    def ambush(self, i, level):
        """A square just ahead of a nearby rival that snake i can reach first: crossing there puts a body across the
        rival's path. None when nobody is near enough, or there's no safe way in front."""
        far, spells = HUNT.get(level, (0, 0))
        goal = getattr(self, "goal", 0)
        min_len = min(HUNT_LENGTH, max(SNAKE_START + 4, goal // 4)) if goal else HUNT_LENGTH
        if not far or self.size[i] < min_len or (goal and self.size[i] >= goal * 0.7) or (self.tick // HUNT_SPELL + i) % 3 >= spells:
            return None
        w = self.w
        x, y = self.trails[i][-1] % w, self.trails[i][-1] // w
        best = None
        for j in range(len(self.seats)):
            if j == i or not self.alive[j] or not self.trails[j] or self.shields()[j]:
                continue
            hx, hy = self.trails[j][-1] % w, self.trails[j][-1] // w
            if abs(hx - x) + abs(hy - y) > far:
                continue
            dx, dy = DIRS[self.dirs[j]]
            for k in range(2, 10):  # the tightest cut there's time for: the sooner it comes, the less room to dodge
                ax, ay = hx + dx * k, hy + dy * k
                if not self.inside(ax, ay) or self.blocked(ay * w + ax, i):
                    break
                mine = abs(ax - x) + abs(ay - y)
                if mine < k:  # I get there with a square or more to spare
                    # which side of its line I'm on (dead ahead of it: whichever way I'm already turning)
                    side = (x - ax) * -dy + (y - ay) * dx
                    sx, sy = (-dy, dx) if side > 0 else (dy, -dx)
                    if not side:
                        sx, sy = DIRS[self.dirs[i]]
                        if sx * dx + sy * dy:
                            sx, sy = -dy, dx
                    if side:
                        sx, sy = -sx, -sy  # carry on past, to the far side, so the body lies right across the way
                    past = 0
                    while past < 5 and self.inside(ax + sx * (past + 1), ay + sy * (past + 1)) and not self.blocked((ay + sy * (past + 1)) * w + ax + sx * (past + 1), i):
                        past += 1
                    if abs(x - ax) + abs(y - ay) <= 1:  # at the crossing: now it's the far side I want
                        goal = (ay + sy * past) * w + ax + sx * past
                    else:
                        goal = ay * w + ax
                    if best is None or k < best[0]:
                        best = (k, goal)
                    break
        if best is not None:
            return best[1]
        return self.stalk(i, far)

    def stalk(self, i, far):
        """No cut to be had yet: head for the space in front of the nearest rival, leading it by more the farther off
        it is, so as to get there ahead of it. A gold orb close by comes first. (#1215) A chosen spot is kept for a few
        ticks while it stays open, so the route isn't searched again every tick and the snake commits to its cut."""
        locks = self.__dict__.setdefault("stalk_lock", {})
        held = locks.get(i)
        if held and self.tick < held[1] and not self.blocked(held[0], i) and held[0] != self.trails[i][-1]:
            return held[0]
        goal = self.stalk_spot(i, far)
        if goal is not None:
            locks[i] = (goal, self.tick + 6)
        else:
            locks.pop(i, None)
        return goal

    def stalk_spot(self, i, far):
        w = self.w
        head = self.trails[i][-1]
        x, y = head % w, head // w
        if any(v == GOLD_GROW and abs(c % w - x) + abs(c // w - y) <= 8 for c, v in self.orbs.items()):
            return None
        near = None
        for j in range(len(self.seats)):
            if j == i or not self.alive[j] or not self.trails[j] or self.shields()[j]:
                continue
            hx, hy = self.trails[j][-1] % w, self.trails[j][-1] // w
            gap = abs(hx - x) + abs(hy - y)
            if gap <= far and (near is None or gap < near[0]):
                near = (gap, j, hx, hy)
        if near is None:
            return None
        gap, j, hx, hy = near
        dx, dy = DIRS[self.dirs[j]]
        for lead in range(max(3, min(10, gap // 2 + 2)), 0, -1):
            ax, ay = hx + dx * lead, hy + dy * lead
            if self.inside(ax, ay) and not self.blocked(ay * w + ax, i):
                return ay * w + ax
        return None

    def snake_steer(self, i, level):
        n, head, d = self.w, self.trails[i][-1], self.dirs[i]
        x, y = head % n, head // n
        reach = 2 if self.boosting[i] else 1  # boosting covers two cells per tick: both must be safe

        def gap(a, b):
            return abs(a % n - b % n) + abs(a // n - b // n)

        safe = {}  # heading -> the cell it leads to
        for o in (d, (d + 1) % 4, (d + 3) % 4):
            path = [(x + DIRS[o][0] * k, y + DIRS[o][1] * k) for k in range(1, reach + 1)]
            if self.inside(*path[0]) and not any(self.inside(a, b) and self.blocked(b * n + a, i) for a, b in path):
                safe[o] = path[0][1] * n + path[0][0]
        if not safe:
            return
        revisit_penalty = {}
        if not self.solid:
            history = self.recent_heads[i]
            visited = set(history)
            # Tight laps repeat more cells within the same window. Cap their influence on the score.
            weight = 3 + min(15, 2 * (len(history) - len(visited)))
            revisit_penalty = {o: weight for o, c in safe.items() if c in visited}
        if level == "easy":
            if random.random() < 0.12:  # easy snakes sometimes don't look
                return
            if self.orbs and random.random() < EASY_SEEK:
                food = min(self.orbs, key=lambda c: gap(head, c))
                best = min(safe, key=lambda o: gap(safe[o], food) + revisit_penalty.get(o, 0) / 10)
            elif d not in safe or random.random() < 0.08:
                least = min(revisit_penalty.get(o, 0) for o in safe)
                best = random.choice([o for o in safe if revisit_penalty.get(o, 0) == least])
            elif d in revisit_penalty:
                best = min(safe, key=lambda o: revisit_penalty.get(o, 0))
            else:
                return
        else:
            hard = level == "hard"
            # rival heads, with how far each can get in one tick
            rivals = [(self.trails[j][-1], 2 if self.boosting[j] else 1) for j in range(len(self.seats))
                      if j != i and self.alive[j]]
            if hard:  # a richer orb is worth a few cells' detour
                food = min(self.orbs, key=lambda c: gap(head, c) - 2 * (self.orbs[c] - ORB_GROW), default=None)
            else:
                food = min(self.orbs, key=lambda c: gap(head, c), default=None)

            overlap_penalty = {}
            for o, c in safe.items():
                cx, cy = c % n, c // n
                nearby = 0
                for oy in range(max(0, cy - 3), min(self.h, cy + 4)):
                    for ox in range(max(0, cx - 3), min(self.w, cx + 4)):
                        distance = abs(ox - cx) + abs(oy - cy)
                        if distance <= 3 and self.own[oy * n + ox] > 1:
                            nearby += 4 - distance
                overlap_penalty[o] = min(24, nearby * 2)
            space_scores = dict.fromkeys(safe.values())

            prey = self.ambush(i, level)
            goal = prey if prey is not None else food
            near_orb = food is not None and gap(head, food) <= 15
            center = (self.h // 2) * n + (self.w // 2)
            step_to = self.route(i, goal, level) if goal is not None else None
            # Food behind can't be reached by going on (a snake can't reverse): straight must not win a tie then, or
            # the snake rides away from its meal for as long as nothing else tips the choice.
            behind = goal is not None and (goal % n - x) * DIRS[d][0] + (goal // n - y) * DIRS[d][1] <= 0

            def score(o):
                c = safe[o]
                v = (self.open_to(i, c, 150 if hard else 60, space_scores) * 10
                     - revisit_penalty.get(o, 0) - overlap_penalty.get(o, 0))
                if any(gap(h, c) <= far for h, far in rivals):  # a rival could reach that cell too
                    v -= HEAD_ON.get(level, 40)
                if goal is not None:
                    v -= gap(c, goal) * 2
                if c == step_to:  # the way round whatever lies between (worth more than any straight-line pull)
                    v += 14 if prey is None else 22
                if c in self.orbs:
                    v += 12 * self.orbs[c] if hard else 25
                if not near_orb and not self.solid:   # (#1272) gentle center-arena bias when no orb is within 15 cells
                    v -= gap(c, center) * 0.5
                return v + (3 if o == d and not behind else 0) + random.uniform(0, 1 if hard else 6)

            best = max(safe, key=score)
        if best != d:
            self.queue[i].clear()
            self.queue[i].append(best)
        if level != "easy" and (self.races_for_gold(i, safe.get(best), best)
                                or (level == "hard" and self.tactical_boost(i, safe.get(best), best, len(safe)))):
            self.start_boost(i)

    def races_for_gold(self, i, nxt, d):
        """🐍 Worth paying for a boost: gold dead ahead down a clear straight that a rival could get to first."""
        if nxt is None or not self.can_boost(i) or self.size[i] < SNAKE_START + 2 * BOOST_COST:
            return False
        w = self.w
        rivals = [self.trails[j][-1] for j in range(len(self.seats)) if j != i and self.alive[j] and self.trails[j]]
        x, y = nxt % w, nxt // w
        for k in range(1, 13):
            if not self.inside(x, y) or self.blocked(y * w + x, i):
                return False
            if self.orbs.get(y * w + x) == GOLD_GROW:
                # (#1948) only boost if a rival is close enough to contest (<= k + 3) and not already strictly closer (< k)
                return k >= 4 and any(k <= abs(h % w - x) + abs(h // w - y) <= k + 3 for h in rivals)
            x, y = x + DIRS[d][0], y + DIRS[d][1]
        return False

    def tactical_boost(self, i, nxt, d, safe_count):
        """(#1273) Hard bots boost to escape a tight pocket or cut across a nearby rival's path when clear ahead."""
        if nxt is None or not self.can_boost(i) or self.size[i] < SNAKE_START + 2 * BOOST_COST:
            return False
        w, x, y = self.w, nxt % self.w, nxt // self.w
        ahead = []
        for _ in range(4):
            if not self.inside(x, y) or self.blocked(y * w + x, i):
                return False
            ahead.append((x, y))
            x, y = x + DIRS[d][0], y + DIRS[d][1]
        if safe_count == 1:
            return True
        rivals = [self.trails[j][-1] for j in range(len(self.seats)) if j != i and self.alive[j] and self.trails[j]]
        cut = any(abs(h % w - ax) + abs(h // w - ay) <= 5 for h in rivals for ax, ay in ahead[1:])
        if cut and self.snake:
            # #459 a snake dashes to cut you off at most once every CUT_COOLDOWN ticks (escapes above aren't limited)
            last = self.__dict__.setdefault("cut_at", {})
            if self.tick - last.get(i, -CUT_COOLDOWN) < CUT_COOLDOWN:
                return False
            last[i] = self.tick
        return cut

    # -- the rest of the contract

    def bot_ready(self):
        return False  # bots steer inside frame()

    def on_leave(self, p):
        i = self.seat(p)
        p.eliminated = True
        r = self.room
        r.add_log(f"{p.name} left the grid.")
        if i is not None:
            self.lives[i] = 0
            self.respawn_at[i] = None
            self.alive[i] = False
            if self.snake:
                self.spill(i)
            if self.stage == "ride":
                self.check_round(time.time())
        left = [q for q in r.contenders()]
        if len(left) == 1 and r.phase == "playing":
            r.finish(left[0], f"🏳️ Everyone else left — {left[0].name} wins!")
        elif not left and r.phase == "playing":
            r.finish(None, "Everyone left.")

    def meta(self, p):
        i = self.seat(p)
        return "" if i is None else f"🏁 {self.wins[i]}"

    def orb_changes(self):
        """🐍 [tick, [[cell, worth], ...]]: every orb cell that has changed since that tick, with what's there now
        (0: nothing). Sending only changes halves each update; repeating the last ORB_WINDOW ticks of them covers a
        browser that skips some (push_fast keeps just the newest), and full views carry every orb."""
        seen = getattr(self, "orb_seen", None)
        if seen is None:  # a room saved before this: start from here, and let the next full view fill it in
            self.orb_seen, self.orb_tick, self.orb_news = dict(self.orbs), self.tick, []
            return [self.tick, []]
        changed = {c for c, v in self.orbs.items() if seen.get(c) != v} | {c for c in seen if c not in self.orbs}
        self.orb_news.append((self.orb_tick, changed))
        self.orb_seen, self.orb_tick = dict(self.orbs), self.tick
        while len(self.orb_news) > 1 and self.orb_news[0][0] < self.tick - ORB_WINDOW:
            self.orb_news.pop(0)
        cells = set().union(*(c for _, c in self.orb_news))
        return [self.orb_news[0][0], [[c, self.orbs.get(c, 0)] for c in sorted(cells)]]

    def meal_events(self):
        while self.eaten_orbs and self.eaten_orbs[0][0] < self.tick - ORB_WINDOW:
            self.eaten_orbs.popleft()
        return [event[1:] for event in self.eaten_orbs]

    def final_scores(self):
        return {pid: self.wins[i] for i, pid in enumerate(self.seats)}

    def view(self, p):
        now = time.time()
        tl = self.snake_left(now)
        me = self.seat(p)
        return {"riders": {
            "n": self.n, "w": self.w, "h": self.h, "seats": self.seats, "me": me, "stage": self.stage, "round": self.round,
            "queue": list(self.queue[me]) if me is not None else [],
            "mode": "snake" if self.snake else "cycles", "won": getattr(self, "won", None),
            **({"orbs": [[c, v] for c, v in self.orbs.items()], "sq": self.seq, "size": self.size, "goal": self.goal, "solid": self.solid,
                "boostCost": BOOST_COST, "boostMin": SNAKE_START + BOOST_COST, "eat": self.meal_events(),
                "race": self.racing,
                **({"timeLeft": tl} if tl is not None else {})}
               if self.snake else {}),
            "recap": {"best": self.__dict__.get("best") if self.snake else None, "traps": self.__dict__.get("traps"),
                      "survived": [round(t / self.s["speed"], 1) for t in self.__dict__.get("survived", [])]} if self.stage in ("over", "done") else None,
            "blocks": self.__dict__.get("blocks", []), "portals": sorted(self.__dict__.get("portals", {}).items()),
            "strips": sorted(self.__dict__.get("strips", {}).items()), "fade": self.s.get("fade") or 0,
            "jumps": list(self.__dict__.get("jumps", [])), "jumpOn": bool(self.s.get("jump")) and not self.snake, "teams": bool(self.s.get("teams")) and not self.snake,
            "ring": getattr(self, "ring", 0), "kills": getattr(self, "kills", None) or [0] * len(self.seats),
            "items": [[c, k] for c, k in getattr(self, "items", {}).items()], "pickups": bool(self.s.get("pickups")) and not self.snake,
            "slow": [int(x > 0) for x in getattr(self, "slow", [0] * len(self.seats))], "grabs": getattr(self, "grabs", []),
            "ghost": [int(x > 0) for x in getattr(self, "ghost", [0] * len(self.seats))],
            "shield": list(self.shields()),
            "wins": self.wins, "target": self.s["target"], "speed": self.s["speed"], "tick": self.tick,
            "trails": self.trails, "alive": self.alive, "dirs": self.dirs, "boosts": self.boosts,
            "brakes": self.brakes, "braking": [int(x > 0) for x in self.braking],
            "lives": self.lives, "maxLives": self.s.get("lives", 3), "grind": self.grind, "grindFull": GRIND_FULL,
            "respawning": [None if at is None else max(0.0, at - time.time()) for at in self.respawn_at],
            "countdown": max(0.0, self.next_at - time.time()) if self.stage in ("countdown", "over") else 0,
        }}
