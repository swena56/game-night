"""Whisker Run: an original real-time maze chase, mice against cats. Every round a fresh hedge maze is grown;
some players are 🐭 mice nibbling crumbs, the rest are 🐱 cats hunting them, and the roles rotate so everyone
hunts equally often. A caught mouse drops half the crumbs it has nibbled this round, straight into the cat's
score. Ring a 🔔 bell and every cat panics for a few seconds: bump one then and it's sent back to its basket.

Server-side and tick-based like Light Riders: frame(now) (called at 60 fps) runs the maze at TICK_HZ; each
critter has its own speed and moves a cell whenever its accumulator fills. Turns arrive through on_input and
are held until the turn is possible (so you can press early for a corner); positions stream to browsers over
the room's fast channel, with a full view every SYNC_EVERY seconds."""
import math
import time
from collections import deque

from .base import Game, GameError

W, H = 21, 19                     # the smallest maze (one mouse); see SIZES. Rooms sit on odd coordinates.
DIRS = [(0, -1), (1, 0), (0, 1), (-1, 0)]  # up, right, down, left
# The maze grows with the mice: one size for every crowd cleared the 6-player maze in ~20 s of a 75 s round.
# Widths are 1 mod 4 (so the centre column is a passage) and heights 3 mod 4 (so the den sits on a room row).
SIZES = {1: (21, 19), 2: (25, 19), 3: (25, 23)}   # by mice; 4+ → BIG
BIG = (29, 23)
# #46: the maze takes the shape of the host's screen (the browser sends {fit: width / height}): about as many
# cells as SIZES gives, laid out tall on a portrait phone and long on a wide landscape one, so it fills the stage
# instead of leaving bands empty.
FIT_CELLS = 0.15                  # a fitted maze has within this share of the usual cell count
FIT_MIN, FIT_MAX = (13, 11), (45, 35)
OPEN, HEDGE, HOLE = 0, 1, 2       # cell kinds; a 🕳️ mouse hole lets mice through and stops cats
# Each round has a theme: a look (the browser paints it) and a layout. bias favours long corridors one way;
# holes is how many mirrored pairs of mouse holes are cut.
THEMES = [
    {"id": "garden", "name": "🌿 The Hedge Garden", "bias": None, "holes": 1},
    {"id": "pantry", "name": "🫙 The Pantry", "bias": "h", "holes": 1},
    {"id": "cellar", "name": "🕯️ The Cellar", "bias": "v", "holes": 2},
]
TICK_HZ = 15                      # simulation ticks a second (a critter moves at most one cell a tick)
COUNTDOWN, ROUND_PAUSE = 3.0, 4.0
SYNC_EVERY = 3.0
LIVES = 3                         # per mouse per round
RESPAWN, GHOST = 2.0, 1.6         # a caught mouse's wait, then its untouchable blink
SPOOK, BONK_HOLD = 6.0, 3.0       # 🔔 panic time; how long a bumped cat sits in the basket
CAT_PACE, ALLEY_PACE, SPOOK_PACE = 1.0, 0.85, 0.6   # speeds relative to a mouse
DUEL_CAT_PACE = 0.9               # one mouse must gather the whole maze while avoiding its hunter
OUTNUMBERED = 0.03                # cats run this much faster per mouse more than them (2+ player cats; a lone cat
                                  # facing two mice gets an alley cat instead)
LATE_TURN = 0.22                  # a swipe this soon after passing a side opening still turns into it
NIBBLE = 0.25                     # a mouse loses this much of a step munching each crumb
SQUEEZE = 0.25                    # …and this much squeezing into a mouse hole
ZOOM_BACK = 18.0   # ⚡ an eaten zoomies pickup grows back this many seconds later, so the contest comes round again
ZOOM_SECS, ZOOM_PACE, ZOOM_PTS = 3.0, 1.35, 3   # ⚡ a zoomies pickup: a mouse runs this much faster for this long
POUNCE_RANGE, POUNCE_SECS, POUNCE_COOL, POUNCE_PACE = 5, 1.0, 8.0, 1.35   # 🐾 a cat with a clear run at a mouse lunges: faster for a second, then a wait
CRUMB, BELL, BONK, CATCH = 1, 5, 20, 8               # points
GOLDEN_PTS, GOLDEN_SECS = 20, 2.0                 # 🧀 golden cheese in the middle halfway through the round
CLEAR_BONUS, SWEEP_BONUS = 25, 25  # every crumb gone (each mouse still in) / every mouse out (each cat)
LONE_MOUSE = 1.5                  # a mouse with the whole maze to itself gets this much more time: even a perfect
                                  # path with no cat takes about two thirds of the normal round
NO_LIMIT_CAP = 600                # "No time limit" shows no clock, but a round nobody can finish (a mouse hiding for
                                  # good, or everyone gone quiet) still ends after ten minutes
INF = 10 ** 6


def size_for(mice, aspect=None):
    """The maze for this many mice: the usual size, or with aspect (width / height) the shape nearest it with
    about as many cells (widths 1 mod 4, heights 3 mod 4, see SIZES)."""
    w0, h0 = SIZES.get(max(1, mice), BIG)
    if not aspect:
        return w0, h0
    n = w0 * h0
    best, key = (w0, h0), None
    for w in range(FIT_MIN[0], FIT_MAX[0] + 1, 4):
        for h in range(FIT_MIN[1], FIT_MAX[1] + 1, 4):
            if abs(w * h - n) > FIT_CELLS * n:
                continue
            r = w / h
            k = (round(min(aspect / r, r / aspect), 2), -abs(w * h - n))   # fills the stage best, then the usual size
            if key is None or k > key:
                best, key = (w, h), k
    return best


def den_of(w, h):
    """The cats' basket, centred: x0, y0, x1, y1 (inclusive)."""
    cx, cy = w // 2, h // 2
    return (cx - 2, cy - 1, cx + 2, cy + 1)


def spawns_of(w, h):
    """(cat spawns, mouse spawns, bells) for a w×h maze; every one is a room cell, so always open."""
    cx, cy, mid, b = w // 2, h // 2, w // 2, h - 2
    cats = [(cx, cy), (cx - 1, cy), (cx + 1, cy), (cx - 2, cy), (cx + 2, cy), (cx, cy - 1)]
    mice = [(mid - 3, b), (mid + 3, b), (3, b), (w - 4, b), (mid - 1, b), (mid + 1, b)]
    bells = [(1, 1), (w - 2, 1), (1, h - 2), (w - 2, h - 2)]
    if w * h >= 500:  # big mazes get a bell on each side too, level with the den
        bells += [(1, cy), (w - 2, cy)]
    return cats, mice, bells


def make_maze(rng, loops, w=W, h=H, bias=None, holes=0):
    """A left-right symmetric hedge maze with no dead ends. bias "h"/"v" grows long corridors that way;
    holes mirrored pairs of 🕳️ mouse holes are cut where they save mice the longest walk round.
    Returns (cells bytearray of OPEN/HEDGE/HOLE, tunnel row)."""
    g = [[HEDGE] * w for _ in range(h)]
    mid = w // 2
    rooms = [(x, y) for y in range(1, h, 2) for x in range(1, mid, 2)]
    start = rng.choice(rooms)
    g[start[1]][start[0]] = OPEN
    seen, stack = {start}, [start]
    while stack:  # a random spanning tree over the left half's rooms
        x, y = stack[-1]
        nb = [(x + dx * 2, y + dy * 2) for dx, dy in DIRS
              if 1 <= x + dx * 2 < mid and 1 <= y + dy * 2 <= h - 2 and (x + dx * 2, y + dy * 2) not in seen]
        if not nb:
            stack.pop()
            continue
        if bias:  # keep going the favoured way when it can: shelves (pantry) or shafts (cellar)
            pref = [(nx, ny) for nx, ny in nb if (ny == y if bias == "h" else nx == x)]
            if pref and rng.random() < 0.7:
                nb = pref
        nx, ny = rng.choice(nb)
        g[(y + ny) // 2][(x + nx) // 2] = g[ny][nx] = OPEN
        seen.add((nx, ny))
        stack.append((nx, ny))

    def mirror():
        for row in g:
            for x in range(mid + 1, w):
                row[x] = row[w - 1 - x]

    def walls_of(x, y):  # passage cells from a left-half room (the centre column joins the halves)
        out = []
        for dx, dy in DIRS:
            px, py, rx, ry = x + dx, y + dy, x + dx * 2, y + dy * 2
            if 1 <= rx <= w - 2 and 1 <= ry <= h - 2 and px <= mid:
                out.append((px, py))
        return out

    centre = list(range(1, h, 2))
    rng.shuffle(centre)
    for y in centre[:3 + (h > 19)]:  # a few doors straight across the middle
        g[y][mid] = OPEN
    for (x, y) in rooms:  # extra loops make it a chase, not a labyrinth
        for px, py in walls_of(x, y):
            if g[py][px] and rng.random() < loops:
                g[py][px] = OPEN
    mirror()
    for _ in range(2):  # braid: knock through every dead end (twice: a knock can't make a new one, but be sure)
        for (x, y) in rooms:
            ws = walls_of(x, y)
            if sum(1 for px, py in ws if not g[py][px]) <= 1:
                shut = [p for p in ws if g[p[1]][p[0]]]
                if shut:
                    px, py = rng.choice(shut)
                    g[py][px] = OPEN
        mirror()
    x0, y0, x1, y1 = den_of(w, h)
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            g[y][x] = OPEN
    if holes:
        cut_holes(g, w, h, holes, rng)
    tunnel = rng.choice([h // 4 | 1, h - 1 - (h // 4 | 1)])
    g[tunnel][0] = g[tunnel][w - 1] = OPEN
    return bytearray(v for row in g for v in row), tunnel


def cut_holes(g, w, h, pairs, rng):
    """Turn hedge cells between two open rooms into mouse holes (mirrored), picking ones that save the
    longest walk round: a hole next to an existing gap is pointless, one through a long wall is an escape."""
    mid = w // 2
    x0, y0, x1, y1 = den_of(w, h)

    def walk(a, b):  # steps from room a to room b through open cells, capped
        seen, q, k = {a}, [a], 0
        while q and k < 40:
            k += 1
            nq = []
            for x, y in q:
                for dx, dy in DIRS:
                    n = (x + dx, y + dy)
                    if 0 <= n[0] < w and 0 <= n[1] < h and n not in seen and g[n[1]][n[0]] == OPEN:
                        if n == b:
                            return k
                        seen.add(n)
                        nq.append(n)
            q = nq
        return 40

    cands = []
    for y in range(1, h - 1):
        for x in range(1, mid):
            if g[y][x] != HEDGE or (x % 2) == (y % 2):
                continue  # only a hedge between two rooms (one coordinate odd, one even)
            a, b = ((x - 1, y), (x + 1, y)) if x % 2 == 0 else ((x, y - 1), (x, y + 1))
            if g[a[1]][a[0]] or g[b[1]][b[0]]:
                continue
            if x0 - 1 <= x <= x1 + 1 and y0 - 1 <= y <= y1 + 1:
                continue  # not into the cats' basket
            cands.append((walk(a, b) + rng.random() * 3, x, y))
    cands.sort(reverse=True)
    used = []
    for _, x, y in cands:
        if len(used) >= pairs:
            break
        if all(abs(x - ux) + abs(y - uy) >= 6 for ux, uy in used):  # spread them out
            used.append((x, y))
            g[y][x] = g[y][w - 1 - x] = HOLE


class Whisker(Game):
    id = "whisker"
    solo_bots = 2
    category = "action"
    howto = [
        "Each round some players are 🐭 mice and the rest are 🐱 cats — the roles rotate, so everyone hunts.",
        "Mice: nibble crumbs for points. Swipe, use the arrows or the arrow keys — press early to take a corner.",
        "Eat every crumb for +25 per surviving mouse. Bells, zoomies and golden cheese are optional.",
        "Cats: catch a mouse and you snatch half the crumbs it nibbled this round. Mice slow down a little as they eat.",
        "🐾 A cat with a mouse in its straight run ahead lunges: a one-second burst of speed (a ring shows where), then an 8-second wait. Turn a corner before it gets you!",
        "⚡ Grab a zoomies pickup and your mouse runs a third faster for 3 seconds. It returns after 18 seconds, once its space is clear.",
        "🔔 A mouse that rings a bell makes every cat panic: bump one then to send it back to its basket.",
        "🕳️ Mouse holes let mice through the walls but not cats — though a cat at either end can reach in.",
        "Every round is a new maze: the 🌿 garden, the 🫙 pantry, the 🕯️ cellar. More mice, bigger maze.",
        "⏱ A lone mouse has the whole maze to clear, so that round runs half as long again.",
        "In a two-player duel the cat runs a little slower, but can still pounce when the mouse is in its path.",
        "With No time limit, a round ends when every crumb is eaten or every mouse is out (or after 10 minutes).",
        "Most points after every round wins. Run off one side of the tunnel and you pop out the other.",
    ]
    name = "Whisker Run"
    icon = "🐭"
    blurb = "Mice nibble, cats pounce, roles swap every round. Ring the bell and the hunters run."
    min_players = 2
    max_players = 6
    replayable = False
    settings_schema = {
        "speed": ("Speed", [(7.0, "Normal"), (5.5, "Chill"), (8.5, "Fast")], 7.0),
        "length": ("Round length", [(75, "75 s"), (50, "50 s"), (100, "100 s"), (0, "No time limit")], 75),
        "laps": ("Rounds", [(1, "Everyone hunts once"), (2, "Everyone hunts twice")], 1),
        "alley": ("🐈‍⬛ Alley cats", [(-1, "Auto: one when mice outnumber cats"), (0, "None"), (1, "1"), (2, "2")], -1),
        "maze": ("Maze", [(0.3, "Roomy"), (0.15, "Twisty"), (0.45, "Wide open")], 0.3),
    }

    # -- setup

    def start(self, seated, rng):
        self.rng = rng
        rng.shuffle(seated)
        self.seats = [p.id for p in seated]
        self.score = [0] * len(seated)
        self.round = 0
        self.rounds = len(seated) * self.s.get("laps", 1)
        self.room.turn = None
        self.room.deadline = None
        self.tick = 0
        self.events, self.eid = [], 0
        self.room.add_log(f"🐭 {len(seated)} players, {self.rounds} rounds: everyone takes a turn as a 🐱 cat.", "big")
        self.new_round(time.time())

    def __setstate__(self, state):
        """A game saved before mazes had sizes, themes and holes carries on in its 21×19 garden."""
        self.__dict__.update(state)
        if "w" not in state and "walls" in state:
            self.w, self.h = W, H
            self.den, self.theme, self.pace = den_of(W, H), THEMES[0], CAT_PACE
            n = W * H
            self.nbc = [[self.step_cell(c, d, True) for d in range(4)] for c in range(n)]

    def hunters(self, r):
        """Seat indexes that are cats in round r (0-based): spread evenly so everyone hunts as often."""
        n = len(self.seats)
        c = 1 if n <= 3 else 2
        return {(r + j * (n // c)) % n for j in range(c)}

    def new_round(self, now, again=False):
        """Lay out the next round; again=True lays the same round out afresh (a reshaped maze) without a new
        countdown, log line or callouts."""
        if not again:
            self.round += 1
        cats = self.hunters(self.round - 1)
        here = [i for i, pid in enumerate(self.seats)
                if (p := self.room.players.get(pid)) and not p.eliminated]
        self.mice_here = sum(1 for i in here if i not in cats)
        # the host's screen shape: this game's, else the last game's in this room (a rematch fits from round 1)
        aspect = getattr(self, "aspect", None) or getattr(self.room, "whisker_aspect", None)
        self.w, self.h = size_for(self.mice_here, aspect)
        self.den = den_of(self.w, self.h)
        self.theme = THEMES[(self.round - 1) % len(THEMES)]
        self.walls, self.tunnel = make_maze(self.rng, self.s.get("maze", 0.3), self.w, self.h,
                                            self.theme["bias"], self.theme["holes"])
        n = self.w * self.h
        self.nb = [[self.step_cell(c, d, False) for d in range(4)] for c in range(n)]   # mice: holes are open
        self.nbc = [[self.step_cell(c, d, True) for d in range(4)] for c in range(n)]   # cats: holes are hedge
        cat_spawns, mouse_spawns, bell_cells = spawns_of(self.w, self.h)
        self.ents = []
        ci = mi = 0
        for i in here:
            if i in cats:
                self.ents.append(self.critter("c", i, cat_spawns[ci]))
                ci += 1
            else:
                self.ents.append(self.critter("m", i, mouse_spawns[mi]))
                mi += 1
        alley = self.s.get("alley", -1)
        if alley < 0:  # a hunter for nobody, when the mice would otherwise run riot
            alley = 1 if mi > ci else 0
        length = self.s.get("length", 75)
        self.round_secs = round(length * (LONE_MOUSE if mi == 1 else 1)) if length else NO_LIMIT_CAP
        self.pace = (DUEL_CAT_PACE if mi == 1 and ci == 1 else CAT_PACE
                     + (OUTNUMBERED * (mi - ci) if ci >= 2 and mi > ci else 0))
        for _ in range(alley):
            self.ents.append(self.critter("a", None, cat_spawns[ci]))
            ci += 1
        spawns = {e["spawn"] for e in self.ents}
        bells = {y * self.w + x for x, y in bell_cells}
        zooms = {(self.h // 2) * self.w + x for x in (3, self.w - 4)}   # ⚡ one each side, level with the den
        self.food = {}
        for c in range(n):
            if self.walls[c] == OPEN and not self.in_den(c) and c not in spawns:
                self.food[c] = "b" if c in bells else "z" if c in zooms else "c"
        self.crumbs_at_start = self.crumbs_left()
        self.zoom_back = []
        self.cheese_at = None
        self.cheese_dropped = False
        self.cheese_prog = 0.0
        self.eaten = []  # [tick, cell] lately eaten, for the fast channel
        self.stage = "countdown"
        if again:
            return
        self.next_at = now + COUNTDOWN
        self.end_at = None
        self.synced = self.last_frame = now
        self.acc = 0.0
        self.sent = None
        self.mark_round()
        names = lambda role: ", ".join(self.name_of(e) for e in self.ents if e["role"] == role) or "nobody"
        self.room.add_log(f"🔵 Round {self.round} of {self.rounds}, {self.theme['name']} — 🐱 cats: {names('c')} · 🐭 mice: {names('m')}")
        for e in self.ents:
            p = self.room.players.get(self.seats[e["seat"]]) if e["seat"] is not None else None
            if p and not p.bot:
                self.moment("🐱 You're a CAT — catch the mice!" if e["role"] == "c" else "🐭 You're a MOUSE — nibble crumbs, dodge cats!",
                            "cool" if e["role"] == "c" else "gold", None, to=p.id)

    def critter(self, role, seat, xy):
        c = xy[1] * self.w + xy[0]
        return {"role": role, "seat": seat, "cell": c, "prev": c, "spawn": c, "dir": 0 if role == "m" else 2,
                "pend": None, "acc": 0.0, "lives": LIVES if role == "m" else 0, "out_until": None, "done": False,
                "ghost_until": 0.0, "spook_until": 0.0, "zoom_until": 0.0, "frozen_until": 0.0, "pouch": 0}

    def step_cell(self, c, d, cat):
        """The cell one step from c in direction d (wrapping through the tunnel), or None for a hedge
        (and, for a cat, a mouse hole)."""
        w = self.w
        dx, dy = DIRS[d]
        x, y = c % w + dx, c // w + dy
        if not 0 <= y < self.h:
            return None
        x %= w
        n = y * w + x
        k = self.walls[n]
        return None if k == HEDGE or (cat and k == HOLE) else n

    def in_den(self, c):
        x, y = c % self.w, c // self.w
        x0, y0, x1, y1 = self.den
        return x0 <= x <= x1 and y0 <= y <= y1

    def nbs(self, e):
        return self.nbc if e["role"] != "m" else self.nb

    def seat(self, p):
        return self.seats.index(p.id) if p.id in self.seats else None

    def ent_of(self, i):
        for e in self.ents:
            if e["seat"] == i:
                return e
        return None

    def name_of(self, e):
        if e["seat"] is None:
            return "Alley cat"
        p = self.room.players.get(self.seats[e["seat"]])
        return p.name if p else "?"

    def level_of(self, e):
        if e["seat"] is None:
            return "normal"
        p = self.room.players.get(self.seats[e["seat"]])
        return p.bot if p and p.bot else None

    def is_cat(self, e):
        return e["role"] != "m"

    def speed_of(self, e, now):
        v = self.s.get("speed", 7.0)
        if e["role"] == "m":
            return v * ZOOM_PACE if e["zoom_until"] > now else v
        if e["spook_until"] > now:
            return v * SPOOK_PACE
        pace = ALLEY_PACE if e["role"] == "a" else self.pace
        return v * pace * (POUNCE_PACE if e.get("pounce_until", 0.0) > now else 1.0)

    def pounce_target(self, cat, now):
        """A mouse (not blinking, not out) in the straight run ahead of this cat, if any."""
        c, d = cat["cell"], cat["dir"]
        nb = self.nbs(cat)
        for _ in range(POUNCE_RANGE):
            n = nb[c][d]
            if n is None:
                return None
            c = n
            for m in self.ents:
                if m["role"] == "m" and not m["done"] and m["out_until"] is None and m["ghost_until"] <= now and m["cell"] == c:
                    return m
        return None

    def state_of(self, e, now):
        """0 running · 1 caught, waiting · 2 panicking cat · 3 cat in the basket · 4 blinking mouse · 5 out."""
        if e["done"]:
            return 5
        if e["out_until"] is not None:
            return 1
        if e["frozen_until"] > now:
            return 3
        if e["spook_until"] > now:
            return 2
        if e["ghost_until"] > now:
            return 4
        return 0

    # -- input

    def act(self, p, a):
        raise GameError("Steer with swipes, the arrows or the arrow keys.")

    def fit(self, aspect):
        """#46: the host's screen is `aspect` wide per unit high; reshape the maze to fill it. Only while counting
        down, so nothing moves under a critter (later, it shapes the next round's maze)."""
        if not math.isfinite(aspect) or aspect <= 0:
            return
        # kept for later rounds: a shape that settles only after the countdown still shapes the next maze
        self.aspect = aspect = min(4.0, max(0.25, aspect))
        self.room.whisker_aspect = aspect
        if self.stage != "countdown" or size_for(getattr(self, "mice_here", 1), aspect) == (self.w, self.h):
            return
        self.new_round(time.time(), again=True)
        self.refit = True

    def on_input(self, p, a):
        if "fit" in a:  # the host's browser asks for a maze shaped like its screen; anyone else's wish is ignored
            if p.id == self.room.host and isinstance(a["fit"], (int, float)) and not isinstance(a["fit"], bool):
                self.fit(float(a["fit"]))
            return
        i = self.seat(p)
        if i is None or p.eliminated:
            raise GameError("You're watching this game.")
        d = a.get("dir")
        if d not in (0, 1, 2, 3) or isinstance(d, bool):
            raise GameError("Bad direction.")
        e = self.ent_of(i)
        if e:
            e["pend"] = d
            e["nibbling"] = False
            self.late_turn(e, d, time.time())

    def late_turn(self, e, d, now):
        """Corner forgiveness: a swipe that lands just after you've passed an opening still takes it (you step
        back one cell), so a slightly late thumb doesn't cost a whole lap."""
        back = e.get("from")
        if (back is None or now - e.get("moved_at", -9) > LATE_TURN or self.stage != "play" or e["out_until"] is not None
                or e["frozen_until"] > now or d in (e["dir"], (e["dir"] + 2) % 4)):
            return
        if self.nbs(e)[e["cell"]][d] is not None or self.nbs(e)[back][d] is None:
            return   # the turn is open right here (the tick takes it), or there was never a turn to miss
        e["prev"], e["cell"] = e["cell"], back
        e["dir"], e["pend"], e["from"] = d, None, None

    # -- simulation

    def crumbs_left(self):
        # #36: zoomies respawn and golden cheese appears mid-round.
        # Only the original crumbs count towards clearing the maze.
        return sum(kind == "c" for kind in self.food.values())

    def frame(self, now):
        dt = min(0.25, max(0.0, now - self.last_frame))
        self.last_frame = now
        if getattr(self, "refit", False):
            self.refit = False
            return True
        if self.stage == "countdown":
            if now >= self.next_at:
                self.stage = "play"
                secs = getattr(self, "round_secs", self.s.get("length", 75))
                self.end_at = now + secs
                self.cheese_at = now + (secs / 2 if self.timed() else 40.0)
                self.acc = 0.0
                return True
            return False
        if self.stage == "over":
            if now >= self.next_at:
                self.new_round(now)
                return True
            return False
        if self.stage != "play":
            return False
        changed = False
        for e in self.ents:
            if e["out_until"] is not None and now >= e["out_until"]:
                e["out_until"] = None
                e["cell"] = e["prev"] = e["spawn"]
                e["ghost_until"] = now + GHOST
                e["pend"], e["acc"] = None, 0.0
                changed = True
        self.acc += dt * TICK_HZ
        while self.acc >= 1 and self.stage == "play":
            self.acc -= 1
            changed |= self.step(now)
        if self.stage == "play" and now >= self.end_at:
            self.end_round(now, "time")
            changed = True
        if self.stage == "play" and now - self.synced > SYNC_EVERY:
            self.synced = now
            changed = True
        if (self.tick, self.stage) != self.sent:
            self.sent = (self.tick, self.stage)
            self.broadcast(now)
        return changed

    def step(self, now):
        """One tick: critters whose turn it is to move decide (bots) and move; then catches. True if anything big happened."""
        self.tick += 1
        big = False
        center = (self.h // 2) * self.w + (self.w // 2)
        if self.stage == "play" and not getattr(self, "cheese_dropped", False) and getattr(self, "cheese_at", None) is not None and now >= self.cheese_at:
            self.cheese_dropped = True
            self.food[center] = "g"
            self.cheese_prog = 0.0
            self.event("cheese", center, None)
            self.room.add_log("🧀 A golden cheese dropped in the middle of the maze!", "power")
            self.moment("🧀 Golden cheese in the middle!", "gold", "bell")
            big = True
        for t, c in list(getattr(self, "zoom_back", [])):
            if now >= t:
                if c not in self.food and not any(e["cell"] == c for e in self.ents):
                    self.zoom_back.remove((t, c))
                    self.food[c] = "z"
                    big = True
        for e in self.ents:
            e["prev"] = e["cell"]
        for cat in self.ents:   # 🐾 a cat with a mouse in its sights lunges (every cat, human or bot)
            if (self.is_cat(cat) and not cat["done"] and cat["out_until"] is None and cat["frozen_until"] <= now
                    and cat["spook_until"] <= now and cat.get("pounce_cool", 0.0) <= now):
                m = self.pounce_target(cat, now)
                if m:
                    cat["pounce_until"], cat["pounce_cool"] = now + POUNCE_SECS, now + POUNCE_COOL
                    self.event("pounce", cat["cell"], cat["seat"])
        for e in self.ents:
            if e["done"] or e["out_until"] is not None or e["frozen_until"] > now:
                continue
            if e["role"] == "m" and e.get("nibbling"):
                if self.food.get(center) == "g" and e["cell"] == center:
                    e["acc"] = 0.0
                    continue
                e["nibbling"] = False
            e["acc"] += self.speed_of(e, now) / TICK_HZ
            if e["acc"] < 1:
                continue
            e["acc"] -= 1
            lvl = self.level_of(e)
            if lvl:
                self.brain(e, lvl, now)
            nb = self.nbs(e)[e["cell"]]
            if e["pend"] is not None and nb[e["pend"]] is not None:
                e["dir"], e["pend"] = e["pend"], None
            n = nb[e["dir"]]
            if n is None:  # nose against a hedge: wait there (no banking moves)
                e["acc"] = 0.0
                continue
            e["from"], e["moved_at"] = e["cell"], now
            e["cell"] = n
            if e["role"] == "m":
                if self.walls[n] == HOLE:
                    e["acc"] -= SQUEEZE
                big |= self.nibble(e, n, now)
        if self.food.get(center) == "g":
            eater = next((e for e in self.ents if e["role"] == "m" and not e["done"] and e["out_until"] is None and e["cell"] == center), None)
            if eater:
                self.cheese_prog = min(GOLDEN_SECS, getattr(self, "cheese_prog", 0.0) + 1.0 / TICK_HZ)
                if self.cheese_prog >= GOLDEN_SECS - 1e-6:
                    self.food.pop(center, None)
                    eater["nibbling"] = False
                    self.eaten = (self.eaten + [[self.tick, center]])[-16:]
                    self.score[eater["seat"]] += GOLDEN_PTS
                    eater["pouch"] += GOLDEN_PTS
                    self.event("golden", center, eater["seat"])
                    self.room.add_log(f"🧀 {self.name_of(eater)} nibbled the golden cheese! +{GOLDEN_PTS}", "power")
                    self.moment(f"🧀 {self.name_of(eater)} got the golden cheese! +{GOLDEN_PTS}", "gold", "fanfare")
                    big = True
            else:
                self.cheese_prog = max(0.0, getattr(self, "cheese_prog", 0.0) - 0.5 / TICK_HZ)
        big |= self.catches(now)
        if self.stage == "play":
            if "c" not in self.food.values():
                self.end_round(now, "clear")
                big = True
            elif not any(e["role"] == "m" and not e["done"] for e in self.ents):
                self.end_round(now, "sweep")
                big = True
        return big

    def nibble(self, e, c, now):
        kind = self.food.pop(c, None)
        if not kind:
            return False
        if kind == "g":
            self.food[c] = "g"
            e["nibbling"] = True
            e["acc"] = 0.0
            return False
        self.eaten = (self.eaten + [[self.tick, c]])[-16:]
        pts = BELL if kind == "b" else ZOOM_PTS if kind == "z" else CRUMB
        e["acc"] -= NIBBLE
        self.score[e["seat"]] += pts
        e["pouch"] += pts
        if kind == "z":
            e["zoom_until"] = now + ZOOM_SECS
            self.zoom_back = getattr(self, "zoom_back", []) + [(now + ZOOM_BACK, c)]
            self.event("zoom", c, e["seat"])
            return False
        if kind == "b":
            for o in self.ents:
                if self.is_cat(o) and o["frozen_until"] <= now:
                    o["spook_until"] = now + SPOOK
                    o["dir"] = (o["dir"] + 2) % 4  # startled: they turn tail
            self.event("bell", c, e["seat"])
            self.room.add_log(f"🔔 {self.name_of(e)} rang a bell — the cats panic!", "power")
            return True
        return False

    def catches(self, now):
        big = False
        mice = [e for e in self.ents if e["role"] == "m" and not e["done"] and e["out_until"] is None]
        for cat in self.ents:
            if not self.is_cat(cat) or cat["frozen_until"] > now:
                continue
            for m in mice:
                if m["out_until"] is not None:
                    continue
                met = cat["cell"] == m["cell"] or (cat["prev"] == m["cell"] and m["prev"] == cat["cell"])
                if not met and self.walls[m["cell"]] == HOLE:  # a paw through the hedge: a hole is no hiding place
                    met = cat["cell"] in self.nb[m["cell"]]
                if not met:
                    continue
                if cat["spook_until"] > now:
                    self.bonk(m, cat, now)
                    big = True
                    break
                if m["ghost_until"] > now:
                    continue
                self.catch(cat, m, now)
                big = True
        return big

    def bonk(self, m, cat, now):
        self.score[m["seat"]] += BONK
        m["pouch"] += BONK
        self.event("bonk", cat["cell"], m["seat"])
        cat["cell"] = cat["prev"] = cat["spawn"]
        cat["spook_until"], cat["frozen_until"], cat["acc"], cat["pend"] = 0.0, now + BONK_HOLD, 0.0, None
        self.room.add_log(f"🧹 {self.name_of(m)} bumped {self.name_of(cat)} back to the basket! +{BONK}", "power")
        mb = getattr(self, "bonks", None) or {}
        mb[m["seat"]] = mb.get(m["seat"], 0) + 1
        self.bonks = mb
        if mb[m["seat"]] == 3:
            self.moment(f"🧹 {self.name_of(m)} has sent three cats packing!", "gold", "fanfare")

    def catch(self, cat, m, now):
        lost = m["pouch"] // 2 if cat["role"] == "c" else m["pouch"] // 4
        m["pouch"] -= lost
        self.score[m["seat"]] -= lost
        m["lives"] -= 1
        if cat["role"] == "c":
            self.score[cat["seat"]] += lost + CATCH
            cat["pouch"] += lost + CATCH
        self.event("catch", m["cell"], m["seat"])
        m["pend"], m["acc"] = None, 0.0
        left = f" ({m['lives']} ♥ left)" if m["lives"] else " — out for the round"
        if m["lives"] > 0:
            m["out_until"] = now + RESPAWN
        else:
            m["done"] = True
        gain = f", snatching {lost + CATCH}" if cat["role"] == "c" else f" and scattered {lost} crumbs"
        self.room.add_log(f"🐾 {self.name_of(cat)} caught {self.name_of(m)}{gain}!{left}", "power")
        if cat["role"] == "c" and lost >= 30:
            self.moment(f"🐾 {self.name_of(cat)} snatched {lost + CATCH} from {self.name_of(m)}!", "cool", "crack")

    def event(self, kind, cell, seat):
        self.eid += 1
        self.events = (self.events + [[self.eid, kind, cell, -1 if seat is None else seat]])[-8:]

    def end_round(self, now, why):
        r = self.room
        mice = [e for e in self.ents if e["role"] == "m"]
        cats = [e for e in self.ents if e["role"] == "c"]
        if why == "clear":
            for e in mice:
                if not e["done"]:
                    self.score[e["seat"]] += CLEAR_BONUS
            self.moment(f"🧀 Every crumb nibbled! Mice still running get +{CLEAR_BONUS}.", "gold", "fanfare")
        elif why == "sweep":
            for e in cats:
                self.score[e["seat"]] += SWEEP_BONUS
            self.moment(f"🐾 Every mouse caught! The cats get +{SWEEP_BONUS} each.", "cool", "fanfare")
        else:
            r.add_log(f"⏰ Time! {self.crumbs_left()} crumbs left uneaten.", "big")
        if self.round >= self.rounds:
            self.stage = "done"
            best = max(self.score)
            top = [i for i, s in enumerate(self.score) if s == best]
            p = r.players.get(self.seats[top[0]]) if len(top) == 1 else None
            text = (f"🏆 {p.name} wins with {best} points!" if p else f"🤝 A tie on {best} points!")
            return r.finish(p, text)
        lead = max(range(len(self.seats)), key=lambda i: self.score[i])
        lp = r.players.get(self.seats[lead])
        r.add_log(f"🏁 Round {self.round} done. {lp.name if lp else '?'} leads with {self.score[lead]}.", "big")
        self.stage = "over"
        self.next_at = now + ROUND_PAUSE

    def timed(self):
        return bool(self.s.get("length", 75))

    def broadcast(self, now):
        center = (self.h // 2) * self.w + (self.w // 2)
        has_g = self.food.get(center) == "g"
        self.room.push_fast({
            "k": self.tick, "st": self.stage, "left": self.crumbs_left(), "e": self.eaten, "ev": self.events,
            "gc": center if has_g else None,
            "ch": round(getattr(self, "cheese_prog", 0.0) / GOLDEN_SECS, 2) if has_g else 0,
            "t": round(max(0.0, (self.end_at or now) - now), 1) if self.stage == "play" and self.timed() else None,
            "sc": self.score,
            # the last field is the move's head start: how far into its next step the critter already is
            # (in hundredths), so browsers glide at an even pace instead of in 15 Hz jumps
            "p": [[e["cell"], e["dir"], self.state_of(e, now), round(self.speed_of(e, now) * 10), e["lives"],
                   max(0, round((e["spook_until"] - now) * 10)), round(e["acc"] * 100)] for e in self.ents],
        })

    # -- bots

    def bfs(self, sources, parents=False, cats=False):
        """Steps from the nearest source to every cell, walking as a cat (no holes) or as a mouse."""
        n = self.w * self.h
        dist = [-1] * n
        par = [-1] * n if parents else None
        q = deque()
        for s in sources:
            if dist[s] < 0:
                dist[s] = 0
                q.append(s)
        nb = self.nbc if cats else self.nb
        while q:
            c = q.popleft()
            dc = dist[c] + 1
            for n in nb[c]:
                if n is not None and dist[n] < 0:
                    dist[n] = dc
                    if parents:
                        par[n] = c
                    q.append(n)
        return dist, par

    def options(self, e):
        """Directions open from e's cell, without turning back unless it's the only way."""
        nb = self.nbs(e)[e["cell"]]
        opts = [d for d in range(4) if nb[d] is not None and d != (e["dir"] + 2) % 4]
        return opts or [d for d in range(4) if nb[d] is not None]

    def steer_to(self, e, field, maximise=False):
        nb = self.nbs(e)[e["cell"]]
        opts = self.options(e)
        def val(d):
            v = field[nb[d]]
            v = INF if v < 0 else v
            return (-v if maximise else v) + self.rng.random() * 0.1
        e["dir"] = min(opts, key=val)
        e["pend"] = None

    def brain(self, e, level, now):
        if self.is_cat(e):
            self.cat_brain(e, level, now)
        else:
            self.mouse_brain(e, level, now)

    def ahead(self, c, d, k):
        """Up to k cells straight on from c heading d (stops at a hedge)."""
        for _ in range(k):
            n = self.nb[c][d]
            if n is None:
                break
            c = n
        return c

    def cat_brain(self, e, level, now):
        opts = self.options(e)
        if len(opts) == 1:
            e["dir"] = opts[0]
            return
        mice = [m for m in self.ents if m["role"] == "m" and not m["done"] and m["out_until"] is None]
        if level == "easy" and self.rng.random() < 0.3:
            e["dir"] = self.rng.choice(opts)
            return
        if e["spook_until"] > now:  # panicking: get away from the mice
            if mice:
                self.steer_to(e, self.bfs([m["cell"] for m in mice], cats=True)[0], maximise=True)
            return
        catchable = [m for m in mice if m["ghost_until"] <= now + 0.3] or mice
        if not catchable:
            e["dir"] = self.rng.choice(opts)
            return
        if level == "easy":  # chases the closest mouse as the crow flies
            w = self.w
            m = min(catchable, key=lambda m: abs(m["cell"] % w - e["cell"] % w) + abs(m["cell"] // w - e["cell"] // w))
            self.steer_to(e, self.bfs([m["cell"]], cats=True)[0])
            return
        mine = self.bfs([e["cell"]], cats=True)[0]
        m = min(catchable, key=lambda m: mine[m["cell"]] if mine[m["cell"]] >= 0 else INF)
        d = mine[m["cell"]]
        target = m["cell"]
        if level == "hard" and d > 2:
            # cut it off: race for the junction it's heading to; if the mouse gets there first, close in directly
            j, k = m["cell"], 0
            while k < 12:
                n = self.nb[j][m["dir"]]
                if n is None:
                    break
                j, k = n, k + 1
                if sum(1 for x in self.nb[j] if x is not None) > 2:
                    break
            target = j if 0 <= mine[j] <= k + 1 else m["cell"]
        elif level == "normal" and d > 4 and self.rng.random() < 0.5:
            target = self.ahead(m["cell"], m["dir"], 2)
        if level == "normal" and self.rng.random() < 0.08:
            e["dir"] = self.rng.choice(opts)
            return
        self.steer_to(e, self.bfs([target], cats=True)[0])

    def mouse_brain(self, e, level, now):
        cats = [c for c in self.ents if self.is_cat(c) and c["frozen_until"] <= now]
        threats = [c for c in cats if c["spook_until"] <= now + 0.8]
        panicky = [c for c in cats if c["spook_until"] > now + 1.0]
        dc = self.bfs([c["cell"] for c in threats], cats=True)[0] if threats else None
        dm, par = self.bfs([e["cell"]], parents=True)
        pace = self.s.get("speed", 7.0)
        margin = {"easy": 0, "normal": 2, "hard": 2}[level]
        ghost = e["ghost_until"] > now

        def safe(c):
            if dc is None or ghost and dm[c] < 3:
                return True
            k = dc[c]
            if self.walls[c] == HOLE:  # a cat at either mouth can reach in
                ks = [dc[n] for n in self.nb[c] if n is not None and dc[n] >= 0]
                k = min(ks) if ks else -1
            return k < 0 or k > dm[c] * (1 + NIBBLE) * self.pace + margin

        def path(t):
            out = []
            while t != e["cell"] and t >= 0:
                out.append(t)
                t = par[t]
            return out[::-1]

        def go(t):
            p = path(t)
            if p:
                n = p[0]
                for d in range(4):
                    if self.nb[e["cell"]][d] == n:
                        e["dir"], e["pend"] = d, None
                        return True
            return False

        # a panicking cat close by is worth chasing
        if level != "easy" and panicky:
            for c in sorted(panicky, key=lambda c: dm[c["cell"]] if dm[c["cell"]] >= 0 else INF):
                d = dm[c["cell"]]
                if 0 < d <= 9 and (c["spook_until"] - now) * pace * 0.8 > d and (level == "hard" or d <= 5):
                    if all(safe(x) for x in path(c["cell"])) and go(c["cell"]):
                        return
        here = dc[e["cell"]] if dc else -1
        if level != "easy" and 0 <= here <= 5:  # trouble close by: a bell nearby turns it around
            bells = [c for c, k in self.food.items() if k == "b" and 0 < dm[c] <= 7]
            for b in sorted(bells, key=lambda c: dm[c]):
                if all(safe(x) for x in path(b)[:-1]) and go(b):
                    return
        if level == "easy" and 0 <= here <= 2:
            self.steer_to(e, dc, maximise=True)
            return
        food = sorted((c for c in self.food if dm[c] > 0), key=lambda c: dm[c])
        tries = 3 if level == "easy" else 10
        for c in food[:tries]:
            if level == "easy" or all(safe(x) for x in path(c)):
                if go(c):
                    return
        if dc is not None:  # nowhere safe to eat: run for the most room away from the cats
            nb = self.nb[e["cell"]]
            def room_after(d):
                n = nb[d]
                v = dc[n] if dc[n] >= 0 else INF
                return v * 10 + sum(1 for x in self.nb[n] if x is not None) + self.rng.random()
            e["dir"] = max([d for d in range(4) if nb[d] is not None], key=room_after)
            e["pend"] = None
        elif food and go(food[0]):
            return

    # -- the rest of the contract

    def bot_ready(self):
        return False  # bots steer inside frame()

    def on_leave(self, p):
        i = self.seat(p)
        p.eliminated = True
        r = self.room
        r.add_log(f"{p.name} left the maze.")
        if i is not None:
            self.ents = [e for e in self.ents if e["seat"] != i]
        left = list(r.contenders())
        if len(left) == 1 and r.phase == "playing":
            r.finish(left[0], f"🏳️ Everyone else left — {left[0].name} wins!")
        elif not left and r.phase == "playing":
            r.finish(None, "Everyone left.")
        elif self.stage == "play" and not any(e["role"] == "m" and not e["done"] for e in self.ents):
            self.end_round(self.last_frame, "time")

    def meta(self, p):
        i = self.seat(p)
        if i is None:
            return ""
        e = self.ent_of(i)
        icon = "" if not e else ("🐱 " if e["role"] == "c" else "🐭 ")
        return f"{icon}{self.score[i]}"

    def final_scores(self):
        return {pid: self.score[i] for i, pid in enumerate(self.seats)}

    def view(self, p):
        now = self.last_frame
        me = self.seat(p)
        mine = next((k for k, e in enumerate(self.ents) if me is not None and e["seat"] == me), None)
        return {"whisker": {
            "w": self.w, "h": self.h, "walls": self.walls.hex(), "tunnel": self.tunnel, "den": self.den,
            "theme": self.theme["id"], "themeName": self.theme["name"],
            "seats": self.seats, "me": me, "mine": mine, "stage": self.stage, "round": self.round, "rounds": self.rounds,
            "food": [[c, k] for c, k in self.food.items()], "total": self.crumbs_at_start,
            "left": self.crumbs_left(), "tick": self.tick,
            "score": self.score, "ev": self.events, "lives": LIVES, "spook": SPOOK,
            "ents": [{"role": e["role"], "seat": e["seat"], "cell": e["cell"], "dir": e["dir"], "st": self.state_of(e, now),
                      "v": round(self.speed_of(e, now) * 10), "lives": e["lives"], "pouch": e["pouch"],
                      "back": max(0.0, (e["out_until"] or 0) - now), "spook": max(0.0, e["spook_until"] - now)} for e in self.ents],
            "timeLeft": max(0.0, self.end_at - now) if self.stage == "play" and self.end_at and self.timed() else None,
            "countdown": max(0.0, self.next_at - now) if self.stage in ("countdown", "over") else 0,
            "next": [("c" if i in self.hunters(self.round) else "m") for i in range(len(self.seats))] if self.round < self.rounds else None,
        }}
