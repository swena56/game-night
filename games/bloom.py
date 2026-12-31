"""Planet Bloom: an original real-time loop-drawing game on a tiny 3D planet, for 1–6 players.

The planet is a globe of about a thousand hexagonal tiles, all bare rock at first. Each player drives a little garden
robot that never stops rolling: you only choose where it heads. Off your own land it lays a ribbon of seeds behind it.
Close a loop, by coming back to your land or by crossing your own ribbon round some ground (a knot), and the ribbon and
everything inside it bloom in your colour, rivals' land included. A globe has no outside, so the loop takes the smaller
of the two sides: drive right round the world and half of it is yours.

Until you close it, your ribbon is your weak spot. A rival who drives across it cuts it (its seeds bloom for them) and
you are sent back home. Loops also catch rivals: a ribbon that ends up inside someone's bloom is overgrown. Robots that
run into each other just bounce, harder off a dashing one. 💨 Dash is a short sprint on a 5 s recharge.

Extras (each can be switched off): seed pods with an item to keep for later (🌼 seed bomb, 🛡 thorns, 🍃 tailwind,
🌧 rain); three of four wonders that help whoever owns the ground they stand on (🌬 windmill, 🐝 beehive, ⛲ spring,
🌋 volcano); meteors that burn holes in the leader's land; and a spring rush, when everyone speeds up for the last 20 s.

🐞 Together: everyone gardens on one side against the clock and a planet of roaming beetles that cut ribbons too. Close a
loop round a beetle to catch it.

Server-owned like Snowball Scramble: frame(now) moves everyone 30 times a second, the heading and the buttons arrive
through on_input, and positions go out on the room's fast channel. What changes on the ground goes out as numbered
events, each repeated in a few updates; a browser that still misses one asks for the whole planet again (sync).
Tiles are numbered the same way here and in static/games/bloom.js (tests/bloom_rules.py compares the two)."""
import math
import random
import time

from .base import Game, GameError

STEP = 1 / 30
SEND_EVERY = 2              # steps between updates to the browsers
EVENT_SENDS = 4             # updates each event is repeated in
COUNTDOWN = 4.0
FINALE = 6.5                # the planet turns and the shares are counted before the results
SIZES = {"small": 10, "medium": 12, "large": 14}   # how many ways each face of the icosahedron is split
SPEED = 3.8                 # tiles a second
TURN = 6.2                  # radians a second
DASH_X, DASH_T, DASH_COOL = 2.1, 0.55, 5.0
WIND_X, WIND_T = 1.35, 5.0
RUSH_X, RUSH_T = 1.15, 20.0
THORN_T = 7.0
OUT_T = 2.2                 # seconds before a cut robot is back home
BONK_R = 0.9                # robots closer than this (in tiles) bounce
KNOCK_T, KNOCK_HARD, KNOCK_X = 0.35, 0.9, 1.25
KNOCK_FREE = 1.0            # no second bounce this soon
KNOT_MIN = 6                # a ribbon shorter than this can't be a knot
BASE_R = 2                  # the land you start with: this many rings of tiles
BIG = 0.08                  # a bloom of this share of the planet makes the log
ITEMS = ("bomb", "thorn", "wind", "rain")
POD_FIRST, POD_EVERY, POD_LIFE = 7.0, (6.0, 9.5), 26.0
BOMB_R, RAIN_R = 2, 8.5
WONDERS = ("mill", "hive", "spring", "volcano")
MILL_X, SPRING_X = 1.1, 0.5
HIVE_T, LAVA_T, LAVA_FLY, LAVA_R = 1.0, 11.0, 2.2, 1
METEORS_AT = (0.42, 0.76)   # shares of the match played when a shower comes
METEOR_N, METEOR_FLY, METEOR_R = 3, 3.4, 1
SECS = (90, 120, 180)
# 🐞 Together, per level: beetles (+ per player), tiles a second, share of the planet to bloom, and the time to do it, as a
# multiple of what players who bloom 7 tiles a second need. By the size of the group: the planet, the seconds a caught beetle
# adds, and how much of that time they get (they share their land, so each has less far to go home).
BLOOM_RATE = 7.0
WILD = {"calm": (3, 0.7, 1.5, 0.65, 1.6), "lively": (4, 1.0, 1.9, 0.75, 1.25), "fierce": (6, 1.4, 2.4, 0.85, 1.05)}
WILD_SIZE, WILD_BONUS, WILD_TIME = (10, 12, 14, 16, 18, 18), (4, 4, 3, 3, 2, 2), (1.0, 1.0, 0.92, 0.86, 0.82, 0.78)
# bots: seconds between thoughts, steering noise (rad), loop radius (tiles), loops weighed up, how far off they go for a
# ribbon (tiles) and how often they dare, how well they watch their own ribbon, and whether they dash
BOT = {
    "easy": {"every": 0.45, "noise": 0.42, "r": (1.7, 2.9), "tries": 3, "reach": 4.0, "nerve": 0.12, "care": 0.3, "dash": False},
    "normal": {"every": 0.26, "noise": 0.16, "r": (2.3, 4.4), "tries": 7, "reach": 7.5, "nerve": 0.45, "care": 0.75, "dash": True},
    "hard": {"every": 0.13, "noise": 0.04, "r": (2.9, 6.2), "tries": 14, "reach": 13.0, "nerve": 0.85, "care": 1.0, "dash": True},
}
LONG = 16                   # a ribbon longer than this draws every bot, from further off with each tile: without that,
LURE_REACH, LURE_NERVE = 0.9, 0.06     # holding one heading right round the planet beat easy bots nearly every time
TEAM_NAMES = ("🔴 Red", "🔵 Blue")


# ---------------------------------------------------------------- the globe

def dot(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def unit(a):
    m = math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) or 1.0
    return (a[0] / m, a[1] / m, a[2] / m)


def mix(a, ka, b, kb):
    return (a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb)


def angle(a, b):
    return math.acos(max(-1.0, min(1.0, dot(a, b))))


def heading(p, q):
    """The direction at p that leads straight to q (a unit tangent), or None when they are the same or opposite."""
    v = mix(q, 1.0, p, -dot(p, q))
    return unit(v) if dot(v, v) > 1e-10 else None


def go_from(p, h, a):
    """The point an angle `a` away from p in direction h."""
    return mix(p, math.cos(a), h, math.sin(a))


PHI = (1 + math.sqrt(5)) / 2
CORNERS = [unit(v) for v in ((-1, PHI, 0), (1, PHI, 0), (-1, -PHI, 0), (1, -PHI, 0), (0, -1, PHI), (0, 1, PHI),
                             (0, -1, -PHI), (0, 1, -PHI), (PHI, 0, -1), (PHI, 0, 1), (-PHI, 0, -1), (-PHI, 0, 1))]
FACES = ((0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8),
         (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1))
EDGE = math.acos(1 / math.sqrt(5))   # the angle between neighbouring corners


class Globe:
    """A sphere cut into 10·f² + 2 tiles, hexagons but for 12 pentagons: the faces of an icosahedron split f ways. The
    sine weights keep the tiles nearly the same size (the smallest hexagon has 85 % of the area of the biggest)."""

    def __init__(self, f):
        self.f = f
        ids, self.pts, nb = {}, [], []

        def tile(corners, weights):
            key = tuple(sorted((c, w) for c, w in zip(corners, weights) if w))
            t = ids.get(key)
            if t is None:
                t = ids[key] = len(self.pts)
                p = (0.0, 0.0, 0.0)
                for c, w in zip(corners, weights):
                    p = mix(p, 1.0, CORNERS[c], math.sin(w / f * EDGE))
                self.pts.append(unit(p))
                nb.append(set())
            return t

        def join(*ts):
            for a, b in zip(ts, ts[1:] + ts[:1]):
                nb[a].add(b)
                nb[b].add(a)

        for face in FACES:
            for i in range(f):
                for j in range(f - i):
                    k = f - i - j
                    a, b, c = tile(face, (i, j, k)), tile(face, (i + 1, j, k - 1)), tile(face, (i, j + 1, k - 1))
                    join(a, b, c)
                    if k >= 2:
                        join(b, c, tile(face, (i + 1, j + 1, k - 2)))
        self.nb = [tuple(sorted(s)) for s in nb]
        self.n = len(self.pts)
        self.w = sum(angle(self.pts[t], self.pts[m]) for t in range(self.n) for m in self.nb[t]) / sum(map(len, self.nb))

    def path(self, p, t):
        """The tiles crossed on the way from tile t to the one under p (empty when p is still on t)."""
        out = []
        d = dot(self.pts[t], p)
        while True:
            best = t
            for m in self.nb[t]:
                q = self.pts[m]
                e = q[0] * p[0] + q[1] * p[1] + q[2] * p[2]
                if e > d:
                    d, best = e, m
            if best == t:
                return out
            t = best
            out.append(t)

    def tile_at(self, p):
        path = self.path(p, 0)
        return path[-1] if path else 0

    def ball(self, t, r):
        """Tile t and everything within r steps of it, nearest first."""
        seen, ring, out = {t}, [t], [t]
        for _ in range(r):
            nxt = []
            for x in ring:
                for m in self.nb[x]:
                    if m not in seen:
                        seen.add(m)
                        nxt.append(m)
            ring = nxt
            out += ring
        return out

    def apart(self, a, b):
        """The distance between two points of the sphere, in tiles."""
        return angle(a, b) / self.w


_GLOBES = {}


def globe(f):
    if f not in _GLOBES:
        _GLOBES[f] = Globe(f)
    return _GLOBES[f]


def turned(points, rng):
    """The points under one random rotation."""
    z = unit((rng.gauss(0, 1), rng.gauss(0, 1), rng.gauss(0, 1)))
    x = unit(cross(z, (1.0, 0.0, 0.0) if abs(z[0]) < 0.9 else (0.0, 1.0, 0.0)))
    a = rng.random() * math.tau
    y = cross(z, x)
    x, y = mix(x, math.cos(a), y, math.sin(a)), mix(y, math.cos(a), x, -math.sin(a))
    return [unit(mix(mix(x, p[0], y, p[1]), 1.0, z, p[2])) for p in points]


def starts(n, rng):
    """n directions as far apart as they go. For six, neighbours in the list are opposite each other, so the two teams
    (which alternate) each start on their own side of the planet."""
    s, c = math.sqrt(3) / 2, 1 / math.sqrt(3)
    pts = {1: [(0, 0, 1)], 2: [(0, 0, 1), (0, 0, -1)], 3: [(1, 0, 0), (-0.5, s, 0), (-0.5, -s, 0)],
           4: [(c, c, c), (-c, -c, c), (c, -c, -c), (-c, c, -c)],
           5: [(0, 0, 1), (0, 0, -1), (1, 0, 0), (-0.5, s, 0), (-0.5, -s, 0)],
           6: [(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)]}[n]
    return turned(pts, rng)


def deltas(tiles):
    """Sorted tile numbers as steps, which are mostly small: 40 % fewer characters on the wire."""
    out, last = [], 0
    for x in sorted(tiles):
        out.append(x - last)
        last = x
    return out


# ---------------------------------------------------------------- players

class Runner:
    """One garden robot."""

    streak = best_streak = 0   # also the defaults for matches saved before streaks

    def __init__(self):
        self.p, self.h, self.d = (0.0, 0.0, 1.0), (1.0, 0.0, 0.0), (1.0, 0.0, 0.0)   # place, heading, wanted heading
        self.tile = 0
        self.ribbon = []            # the tiles seeded since it left its land, in order
        self.out = 0.0              # off the planet until this
        self.knock = 0.0            # bounced: no steering until this
        self.free = 0.0             # no more bounces until this
        self.dash_to, self.dash_at = 0.0, 0.0        # dashing until; the dash is ready at
        self.thorn, self.wind = 0.0, 0.0             # 🛡 and 🍃 last until these
        self.item = None
        self.cuts = self.lost = self.best = self.stolen = self.longest = self.loops = self.bugs = 0


class Brain:
    """What a bot is up to."""

    def __init__(self):
        self.next = 0.0             # next thought
        self.mode = None            # None | "loop" | "home" | "hunt" | "fetch"
        self.c, self.rho, self.spin = None, 0.0, 1   # the loop's middle, its angular radius, and which way round
        self.to = None              # the tile it is making for
        self.since = 0.0
        self.nerve_at, self.brave = 0.0, False
        self.drift = 0.0            # slowly changing steering error
        self.held = 0.0             # when it got the item it holds


class Bloom(Game):
    id = "bloom"
    name = "Planet Bloom"
    icon = "🌍"
    blurb = "Loop a ribbon round a tiny 3D planet and everything inside blooms in your colour. Don't let anyone cross it first."
    category = "action"
    family = None
    min_players = 1
    max_players = 6
    solo_bots = 3
    replayable = False
    tip_lines = 1  # the in-game coach walks through the first loop
    howto = [
        "Drag anywhere to steer your garden robot (or the mouse, or WASD / arrows). It never stops, and off your own land it leaves a ribbon.",
        "Close a loop, back at your land or across your own ribbon, and everything inside blooms in your colour, rivals' land too. A loop takes the smaller side of the planet: right round the world is worth half of it.",
        "Drive across a rival's ribbon to cut it: its seeds bloom for you and they start again from home. The house points home. A red ! marks a threatened ribbon and leaves show protection. Robots that collide just bounce.",
        "💨 Dash (Space) sprints for half a second. Pick up or loop a seed pod for an item, and use it with its button (or E): 🌼 blooms a patch round you, 🛡 thorns protect your ribbon, 🍃 is a tailwind, 🌧 makes your land grow.",
        "Wonders help whoever owns the ground under them: 🌬 windmill (faster), 🐝 beehive (land grows by itself), ⛲ spring (quicker dashes), 🌋 volcano (burns the leading rival's land).",
        "☄️ Meteors hit the leader's land. Spring Rush speeds everyone up for the last 20 seconds and shows the gap in tiles. The biggest share of the planet wins.",
        "🌸 Close three loops without a cut to start a combo. Garden Awards celebrate your best plays. Neither changes your score.",
        "🐞 Together: bloom the planet up to the mark on the bar (65, 75 or 85% of it) before time runs out; the planet and the clock fit your group. Beetles cut ribbons too; close a loop round one to catch it for extra time.",
    ]
    badges = {**Game.badges,
              "world": ("🌍", "Round the world", "Bloom a quarter of the planet with one loop"),
              "snip": ("✂️", "Snip snip", "Cut four ribbons in one game"),
              "whole": ("🕊", "Uncut", "Win without your ribbon ever being cut"),
              "wonders": ("🏛", "Wonder keeper", "Own every wonder at once"),
              "half": ("👑", "Landslide", "Finish with half the planet or more")}
    settings_schema = {
        "mode": ("Mode", [("ffa", "🌍 Free for all"), ("teams", "🔴🔵 Two teams"), ("wild", "🐞 Together, against beetles")], "ffa"),
        "secs": ("Length", [(90, "1½ minutes"), (120, "2 minutes"), (180, "3 minutes")], 120),
        "size": ("Planet", [("auto", "To fit the players"), ("small", "Small"), ("medium", "Medium"), ("large", "Large")], "auto"),
        "extras": ("Extras", [("all", "Pods, wonders & meteors"), ("pods", "Seed pods only"), ("none", "None: just ribbons")], "all"),
        "cuts": ("A cut ribbon", [("home", "Back to your land"), ("gentle", "🧸 Gentle: you only lose the ribbon")], "home"),
        "level": ("Beetles", [("calm", "🐞 Calm: bloom 65%"), ("lively", "🐞🐞 Lively: bloom 75%"), ("fierce", "🐞🐞🐞 Fierce: bloom 85%")], "lively"),
    }
    settings_when = {"level": {"mode": ["wild"]}, "secs": {"mode": ["ffa", "teams"]}}
    setting_notes = {"mode": {
        "ffa": "Everyone for themselves: the biggest share of the planet wins.",
        "teams": "Teammates share their land and can't cut each other. For 2, 4 or 6 players.",
        "wild": "All on one side: bloom the planet up to the mark before time runs out. One player is enough."}}

    def check_players(self, seated):
        super().check_players(seated)
        n, mode = len(seated), self.s.get("mode", "ffa")
        if mode == "ffa" and n < 2:
            raise GameError("Free for all needs a rival: add a bot, or choose 🐞 Together to play alone.")
        if mode == "teams" and n % 2:
            raise GameError("Two teams need 2, 4 or 6 players: add a bot to even them up.")

    # ------------------------------------------------------------ setting up

    def start(self, seated, rng):
        self.rng = rng
        n = len(seated)
        self.seats = [p.id for p in seated]
        self.mode = self.s.get("mode", "ffa")
        self.gentle = self.s.get("cuts") == "gentle"
        self.side = [i % 2 if self.mode == "teams" else 0 if self.mode == "wild" else i for i in range(n)]
        self.sid = [-1] + self.side                      # side by land mark (0 is bare ground)
        size = self.s.get("size", "auto")
        self.f = SIZES.get(size) or (WILD_SIZE[n - 1] if self.mode == "wild" else 10 if n <= 2 else 12 if n <= 4 else 14)
        g = globe(self.f)
        self.land = bytearray(g.n)                       # 0, or 1 + the seat that bloomed the tile
        self.rib = bytearray(g.n)                        # 0, or 1 + the seat whose ribbon lies on it
        self.count = [0] * n
        self.run = [Runner() for _ in seated]
        self.brain = [Brain() for _ in seated]
        self.gone = [False] * n
        self.events, self.ev_seq = [], 0
        self.pods, self.pod_id = [], 0                   # [id, tile, item, until]
        self.wonders = []                                # [kind, tile, side, next]
        self.falling, self.fall_id = [], 0               # [id, tile, lands at, radius, whose (-1: a meteor)]
        self.bugs, self.bug_id = [], 0                   # [id, place, heading, tile, turn]
        self.caught, self.bonus = 0, WILD_BONUS[n - 1]
        self.keeper = [False] * n
        self.resync = False
        self.said = {}
        self.final = None
        for i, q in enumerate(starts(n, rng)):
            t = next(x for x in g.ball(g.tile_at(q), 4) if len(g.ball(x, BASE_R)) == 19)    # (not beside a pentagon)
            self.settle(i, t, rng.random() * math.tau)
            for x in g.ball(t, BASE_R):
                self.land[x] = i + 1
                self.count[i] += 1
        extras = self.s.get("extras", "all")
        self.has_pods, self.has_all = extras != "none", extras == "all"
        if self.has_all:
            self.place_wonders(2 if g.n < 1100 else 3)
        base, per, self.crawl, self.goal, slack = WILD.get(self.s.get("level"), WILD["lively"])
        if self.mode == "wild":
            for _ in range(round(base + per * n)):
                self.hatch()
        now = time.time()
        self.stage = "count"
        self.secs = self.s.get("secs") if self.s.get("secs") in SECS else 120
        if self.mode == "wild":
            self.secs = 5 * round(g.n * self.goal * slack * WILD_TIME[n - 1] / (BLOOM_RATE * n) / 5)
        self.go_at, self.end_at = now + COUNTDOWN, now + COUNTDOWN + self.secs
        self.next_at = 0.0
        self.next_pod = self.go_at + POD_FIRST
        self.showers = [self.go_at + self.secs * k for k in METEORS_AT] if self.has_all and self.mode != "wild" else []
        self.rushing = False
        self.last, self.acc, self.steps, self.planned = now, 0.0, 0, -1
        r = self.room
        r.turn = r.deadline = None
        what = {"ffa": "Biggest share of the planet wins.",
                "teams": "🔴 Red against 🔵 Blue: teammates share their land.",
                "wild": f"Bloom {self.goal:.0%} of it together, and mind the {len(self.bugs)} beetles."}[self.mode]
        r.add_log(f"🌍 Planet Bloom: loop your ribbon and watch it bloom. {what}", "big")

    def settle(self, i, t, turn):
        """Put robot i on tile t, facing any way."""
        g, r = globe(self.f), self.run[i]
        r.p, r.tile = g.pts[t], t
        a = heading(r.p, g.pts[g.nb[t][0]])
        r.h = r.d = unit(mix(a, math.cos(turn), cross(r.p, a), math.sin(turn)))
        r.ribbon = []

    def place_wonders(self, n):
        """Spread the wonders out, away from every start and from each other."""
        g = globe(self.f)
        kinds = [k for k in WONDERS if k != "volcano" or self.mode != "wild"]     # (nobody for it to aim at)
        self.rng.shuffle(kinds)
        taken = [r.p for r in self.run]
        for kind in kinds[:n]:
            spots = self.rng.sample(range(g.n), 60)
            t = max(spots, key=lambda x: min(angle(g.pts[x], q) for q in taken))
            taken.append(g.pts[t])
            self.wonders.append([kind, t, -1, 0.0])

    # ------------------------------------------------------------ who's who

    def seat(self, p):
        return self.seats.index(p.id) if p.id in self.seats else None

    def pl(self, i):
        return self.room.players.get(self.seats[i])

    def name_of(self, i):
        p = self.pl(i)
        return p.name if p else "?"

    def active(self, i):
        p = self.pl(i)
        return bool(p and not p.eliminated and not self.gone[i])

    def here(self, i):
        """Is robot i on the planet right now?"""
        return self.active(i) and not self.run[i].out

    def ours(self, t, side):
        m = self.land[t]
        return bool(m) and self.sid[m] == side

    def total(self, side):
        return sum(c for i, c in enumerate(self.count) if self.side[i] == side)

    def share(self, side):
        return self.total(side) / globe(self.f).n

    def sides(self):
        return sorted({self.side[i] for i in range(len(self.seats)) if self.active(i)})

    def leader(self, but=None):
        """The side with the most land (other than `but`), or None while nobody is ahead."""
        tot = {s: self.total(s) for s in self.sides() if s != but}
        if not tot:
            return None
        top = max(tot.values())
        best = [s for s in tot if tot[s] == top]
        return best[0] if len(best) == 1 and top else None

    def perk(self, kind, side):
        return any(w[0] == kind and w[2] == side for w in self.wonders)

    def side_name(self, side):
        if self.mode == "teams":
            return TEAM_NAMES[side]
        return self.name_of(self.side.index(side))

    def event(self, *e):
        self.ev_seq += 1
        self.events.append([self.ev_seq, EVENT_SENDS, *e])

    def note(self, text, kind="info"):
        """A log line, with the full view everyone needs to see it."""
        self.room.add_log(text, kind)
        self.resync = True

    # ------------------------------------------------------------ input

    def act(self, p, a):
        raise GameError("Drag to steer, and tap 💨 to dash.")

    def on_input(self, p, a):
        i = self.seat(p)
        if a.get("sync"):
            self.resync = True
            return
        if i is None or p.eliminated:
            raise GameError("You're watching this game.")
        r = self.run[i]
        d = a.get("d")
        if d is not None:
            if not (isinstance(d, list) and len(d) == 3
                    and all(isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v) and abs(v) < 1e6 for v in d)):
                raise GameError("Bad heading.")
            v = mix(d, 1.0, r.p, -dot(r.p, d))
            m = math.sqrt(dot(d, d))
            if m > 1e-9 and math.sqrt(dot(v, v)) > 0.05 * m:     # (a heading straight up or down says nothing)
                r.d = unit(v)
        now = time.time()
        if a.get("dash"):
            self.dash(i, now)
        if a.get("use"):
            self.use(i, now)

    def dash(self, i, now):
        r = self.run[i]
        if self.stage != "play" or not self.here(i) or now < r.dash_at or now < r.knock:
            return False
        r.dash_to = now + DASH_T
        r.dash_at = now + DASH_COOL * (SPRING_X if self.perk("spring", self.side[i]) else 1.0)
        self.event("d", i)
        return True

    # ------------------------------------------------------------ the clock

    def frame(self, now):
        """Advance to `now`. Returns True when every viewer needs a full view."""
        if self.room.phase != "playing":
            return False
        if self.stage == "count" and now >= self.go_at:
            self.stage, self.last = "play", now
            self.event("go")
            return True
        if self.stage == "final":
            if now >= self.next_at:
                self.end()
                return True
            return self.wants_view()
        self.acc += max(0.0, min(0.1, now - self.last))
        self.last = now
        if self.acc < STEP:
            return False
        dt, self.acc = min(0.05, self.acc), 0.0
        self.steps += 1
        if self.stage == "count":           # nobody drives yet, but they turn on the spot: the controls answer at once
            for i in range(len(self.run)):
                self.turn(i, dt)
        elif self.stage == "play":
            self.step(dt, now)
            if self.stage == "final":
                self.broadcast(now)
                return True
        if self.steps % SEND_EVERY == 0:
            self.broadcast(now)
        return self.wants_view()

    def wants_view(self):
        want, self.resync = self.resync, False
        return want

    def step(self, dt, now):
        left = self.end_at - now
        if not self.rushing and left <= RUSH_T and self.mode != "wild":
            self.rushing = True
            self.event("rush")
        for i, r in enumerate(self.run):
            if not self.active(i):
                continue
            if r.out:
                if now >= r.out:
                    self.back(i, now)
                continue
            p = self.pl(i)
            if p.bot:
                self.think(i, BOT.get(p.bot, BOT["normal"]), now)
        self.bonks(now)
        for i in range(len(self.run)):
            if self.here(i):
                self.move(i, dt, now)
        if self.bugs:
            self.creep(dt, now)
        self.extras(now)
        if self.mode == "wild":
            if self.share(0) >= self.goal:
                return self.finale(now, won=True)
        elif len(self.sides()) == 1 or max(self.share(s) for s in self.sides()) >= 0.98:
            return self.finale(now)
        if now >= self.end_at:
            self.finale(now, won=False)

    # ------------------------------------------------------------ driving

    def pace(self, i, now):
        """Robot i's speed right now, in tiles a second."""
        r = self.run[i]
        if now < r.knock:
            return SPEED * KNOCK_X
        v = SPEED * (RUSH_X if self.rushing else 1.0)
        if self.perk("mill", self.side[i]):
            v *= MILL_X
        if now < r.wind:
            v *= WIND_X
        if now < r.dash_to:
            v *= DASH_X
        return v

    def turn(self, i, dt):
        """Toward the wanted heading, as fast as the wheels allow."""
        r = self.run[i]
        a = math.atan2(dot(r.p, cross(r.h, r.d)), dot(r.h, r.d))
        a = max(-TURN * dt, min(TURN * dt, a))
        r.h = mix(r.h, math.cos(a), cross(r.p, r.h), math.sin(a))

    def move(self, i, dt, now):
        r, g = self.run[i], globe(self.f)
        if now >= r.knock:
            self.turn(i, dt)
        a = self.pace(i, now) * g.w * dt
        c, s = math.cos(a), math.sin(a)
        axis = cross(r.p, r.h)
        fwd, across = dot(r.d, r.h), dot(r.d, axis)
        p, h = unit(mix(r.p, c, r.h, s)), mix(r.h, c, r.p, -s)
        h = unit(mix(h, 1.0, p, -dot(p, h)))
        for t in g.path(p, r.tile):
            if not self.enter(i, t, now):
                r.h = r.d = mix(r.h, -1.0, r.p, 0.0)     # thorns: back the way it came
                r.knock = now + KNOCK_T
                return
            if r.out:
                return
        r.p, r.h, r.d = p, h, unit(mix(h, fwd, axis, across))   # the wanted heading rolls along with the robot

    def enter(self, i, t, now):
        """Robot i drives onto tile t. False when thorns turn it back."""
        r = self.run[i]
        o = self.rib[t]
        if o and o != i + 1 and self.side[o - 1] != self.side[i]:
            if now < self.run[o - 1].thorn:
                self.event("t", i, o - 1)
                return False
            self.cut(o - 1, now, by=i)
        r.tile = t
        if self.ours(t, self.side[i]):
            if r.ribbon:
                self.close(i, now)
        elif t in r.ribbon:
            if len(r.ribbon) >= KNOT_MIN and t not in r.ribbon[-4:]:
                self.close(i, now, knot=True)
        else:
            self.seed(i, t)
        for pod in self.pods[:]:
            if pod[1] == t or t in globe(self.f).nb[pod[1]]:
                self.pick(i, pod, now)
        return True

    def seed(self, i, t):
        r = self.run[i]
        r.ribbon.append(t)
        r.longest = max(r.longest, len(r.ribbon))
        self.rib[t] = i + 1
        self.event("r", i, t)

    def unseed(self, i, tiles):
        """Take robot i's ribbon off these tiles (a teammate's ribbon may lie under it)."""
        for x in tiles:
            if self.rib[x] == i + 1:
                self.rib[x] = next((j + 1 for j, o in enumerate(self.run) if j != i and x in o.ribbon), 0) if self.mode != "ffa" else 0

    def bonks(self, now):
        """Robots that run into each other bounce apart; one that is dashing hardly notices."""
        g = globe(self.f)
        for i in range(len(self.run)):
            for j in range(i):
                a, b = self.run[i], self.run[j]
                if self.side[i] == self.side[j] or not (self.here(i) and self.here(j)) or now < max(a.free, b.free):
                    continue
                if g.apart(a.p, b.p) >= BONK_R:
                    continue
                away = heading(a.p, b.p)
                if away is None:
                    away = b.h
                back = heading(b.p, a.p) or mix(away, -1.0, a.p, 0.0)
                da, db = now < a.dash_to, now < b.dash_to
                for me, foe_way, mine, theirs in ((a, away, da, db), (b, back, db, da)):
                    me.h = me.d = mix(foe_way, -1.0, me.p, 0.0)
                    me.knock = now + (KNOCK_HARD if theirs and not mine else KNOCK_T * 0.5 if mine and not theirs else KNOCK_T)
                    me.free = now + KNOCK_FREE
                    me.dash_to = 0.0
                self.event("b", i, j)

    # ------------------------------------------------------------ ribbons and land

    def parts(self, i):
        """What isn't ours beside robot i's ribbon, as the separate pieces the ribbon leaves it in, smallest first."""
        g, land, sid, side = globe(self.f), self.land, self.sid, self.side[i]
        wall = set(self.run[i].ribbon)
        seen, out = set(wall), []
        for x in self.run[i].ribbon:
            for m in g.nb[x]:
                if m in seen or sid[land[m]] == side:
                    continue
                seen.add(m)
                part = [m]
                for y in part:          # (grows while we walk it)
                    for z in g.nb[y]:
                        if z not in seen and sid[land[z]] != side:
                            seen.add(z)
                            part.append(z)
                out.append(part)
        return sorted(out, key=len)

    def close(self, i, now, knot=False):
        """The loop is closed: the ribbon and what it cut off bloom. The biggest piece is the rest of the world."""
        inside = [x for part in self.parts(i)[:-1] for x in part]
        if knot and not inside:
            return False
        r = self.run[i]
        tiles = r.ribbon + inside
        self.unseed(i, r.ribbon)
        r.ribbon = []
        r.loops += 1
        r.streak += 1
        r.best_streak = max(r.best_streak, r.streak)
        record = len(tiles) > r.best
        r.best = max(r.best, len(tiles))
        self.brain[i].mode = None
        self.grow(i, tiles, now, 1 if knot else 0, [r.streak, record])
        n = len(tiles) / globe(self.f).n
        if n >= 0.25:
            self.award(self.seats[i], "world")
        if n >= 0.18:
            self.moment(f"🌍 {self.name_of(i)} blooms {n:.0%} of the planet!", "gold")
            self.resync = True
        elif n >= BIG:
            self.note(f"🌸 {self.name_of(i)} closes a loop: {n:.0%} of the planet blooms.")
        for pod in self.pods[:]:
            if pod[1] in inside:
                self.pick(i, pod, now)
        return True

    def grow(self, i, tiles, now, kind, loop=None):
        """These tiles bloom for seat i. Rivals' ribbons among them are overgrown, beetles are caught.
        kind: 0 a loop, 1 a knot, 2 seed bomb, 3 rain, 4 bees, 5 a new home, 6 a cut ribbon."""
        side, got, stolen, hit = self.side[i], [], 0, []
        for x in tiles:
            o, was = self.rib[x], self.land[x]
            if o and self.side[o - 1] != side and o - 1 not in hit and now >= self.run[o - 1].thorn:
                hit.append(o - 1)
            if was and self.sid[was] == side:
                continue
            if was:
                self.count[was - 1] -= 1
                stolen += 1
            self.land[x] = i + 1
            got.append(x)
        self.count[i] += len(got)
        self.run[i].stolen += stolen
        self.event("g", i, self.run[i].tile, kind, stolen, deltas(got), loop)
        for j in hit:
            self.cut(j, now, by=i, how=1)
        fresh = set(got)
        for j, o in enumerate(self.run):
            if not self.here(j):
                continue
            if self.side[j] == side:        # ribbon of ours that now lies on our land is done
                over = [x for x in o.ribbon if x in fresh]
                if over:
                    o.ribbon = [x for x in o.ribbon if x not in fresh]
                    self.unseed(j, over)
                    self.event("z", j, deltas(over))
                    if o.tile in fresh and o.ribbon:
                        self.close(j, now)
            elif o.tile in fresh and not o.ribbon:      # the ground bloomed away under a rival at home
                self.seed(j, o.tile)
        caught = [b for b in self.bugs if b[3] in fresh]
        if caught:
            self.bugs = [b for b in self.bugs if b[3] not in fresh]
            self.caught += len(caught)
            self.run[i].bugs += len(caught)
            self.end_at += self.bonus * len(caught)
            for b in caught:
                self.event("c", i, b[0])
            self.note(f"🐞 {self.name_of(i)} catches {'a beetle' if len(caught) == 1 else f'{len(caught)} beetles'}: +{self.bonus * len(caught)} s!", "power")
        self.check_wonders(now)

    def cut(self, j, now, by=None, how=0):
        """Robot j loses its ribbon. how: 0 driven across, 1 overgrown, 2 struck from above, 3 a beetle."""
        v = self.run[j]
        tiles, v.ribbon = v.ribbon, []
        self.unseed(j, tiles)
        self.brain[j].mode = None
        v.lost += 1
        v.streak = 0
        self.event("x", j, -1 if by is None else by, how, len(tiles))
        if by is not None:
            self.run[by].cuts += 1
            if self.run[by].cuts == 4:
                self.award(self.seats[by], "snip")
        if by is not None and how == 0:
            got = [x for x in tiles if not self.land[x]]
            for x in got:
                self.land[x] = by + 1
            self.count[by] += len(got)
            self.event("g", by, self.run[by].tile, 6, 0, deltas(got))
            self.check_wonders(now)
        if self.gentle:
            if not self.ours(v.tile, self.side[j]):
                self.seed(j, v.tile)
        else:
            v.out = now + OUT_T
            v.knock = v.dash_to = v.thorn = v.wind = 0.0
        human = [k for k in (j, by) if k is not None and self.pl(k) and not self.pl(k).bot]
        if human and len(tiles) >= 5:
            who = self.name_of(j)
            self.note({0: f"✂️ {self.name_of(by)} cuts {who}'s ribbon." if by is not None else "",
                       1: f"🌺 {self.name_of(by)}'s bloom overgrows {who}'s ribbon." if by is not None else "",
                       2: f"☄️ {who} is struck from above.",
                       3: f"🐞 A beetle chews through {who}'s ribbon."}[how])

    def home(self, side, near=None):
        """The safest tile of a side's land (the deepest inside; the nearest to `near` of those), or None."""
        g = globe(self.f)
        layer = [x for x in range(g.n) if self.ours(x, side)]
        if not layer:
            return None
        while True:
            inner = set(layer)
            deeper = [x for x in layer if all(m in inner for m in g.nb[x])]
            if not deeper:
                return max(layer, key=lambda x: dot(g.pts[x], near)) if near else layer[0]
            layer = deeper

    def back(self, i, now):
        """A robot that was cut starts again at home, or on a new patch when it has none left."""
        g, r = globe(self.f), self.run[i]
        r.out = 0.0
        r.free = now + KNOCK_FREE
        t = self.home(self.side[i], r.p)
        if t is None:
            others = [o.p for j, o in enumerate(self.run) if j != i and self.here(j)]
            spots = self.rng.sample(range(g.n), min(g.n, 50))
            t = max(spots, key=lambda x: (min([g.apart(g.pts[x], q) for q in others] or [9.0])
                                          + sum(0.5 for m in g.ball(x, 1) if not self.land[m]) - 4 * sum(1 for m in g.ball(x, 1) if self.rib[m])))
            self.settle(i, t, self.rng.random() * math.tau)
            self.event("s", i)
            self.grow(i, g.ball(t, 1), now, 5)
        else:
            self.settle(i, t, self.rng.random() * math.tau)
            self.event("s", i)
        self.brain[i] = Brain()

    # ------------------------------------------------------------ pods and items

    def extras(self, now):
        g = globe(self.f)
        left = self.end_at - now
        if self.has_pods:
            for pod in [p for p in self.pods if now >= p[3]]:
                self.pods.remove(pod)
            if now >= self.next_pod:
                self.next_pod = now + self.rng.uniform(*POD_EVERY)
                if len(self.pods) < 2 + len(self.run) // 2 and left > 6:
                    who = [r.p for i, r in enumerate(self.run) if self.here(i)]
                    spots = [x for x in self.rng.sample(range(g.n), 30) if all(g.apart(g.pts[x], q) > 4 for q in who)
                             and all(x != w[1] for w in self.wonders)]
                    if spots:
                        self.pod_id += 1
                        t = next((x for x in spots if not self.land[x]), spots[0])
                        self.pods.append([self.pod_id, t, self.rng.choice(ITEMS), now + POD_LIFE])
        for w in self.wonders:
            if w[2] < 0 or now < w[3]:
                continue
            if w[0] == "hive":
                w[3] = now + HIVE_T
                self.bees(w)
            elif w[0] == "volcano":
                w[3] = now + LAVA_T
                foe = self.leader(but=w[2]) if self.mode != "wild" else None
                spot = self.soft_spot(foe) if foe is not None else None
                if spot is not None:
                    self.drop(spot, now + LAVA_FLY, LAVA_R, self.land[w[1]] - 1, w[1])
        while self.showers and now >= self.showers[0]:
            self.showers.pop(0)
            self.shower(now)
        for f in [f for f in self.falling if now >= f[2]]:
            self.falling.remove(f)
            self.land_on(f, now)

    def pick(self, i, pod, now):
        self.pods.remove(pod)
        self.run[i].item = pod[2]
        self.brain[i].held = now
        self.event("p", i, ITEMS.index(pod[2]), pod[1])

    def use(self, i, now):
        r = self.run[i]
        if self.stage != "play" or not self.here(i) or not r.item:
            return False
        g, item, r.item = globe(self.f), r.item, None
        self.event("u", i, ITEMS.index(item))
        if item == "thorn":
            r.thorn = now + THORN_T
        elif item == "wind":
            r.wind = now + WIND_T
        elif item == "bomb":
            self.grow(i, g.ball(r.tile, BOMB_R), now, 2)
            if r.ribbon and self.ours(r.tile, self.side[i]):
                self.close(i, now)
        elif item == "rain":
            side = self.side[i]
            wet = {m for x in range(g.n) if self.ours(x, side) and g.apart(g.pts[x], r.p) <= RAIN_R
                   for m in g.nb[x] if not self.land[m] and not self.rib[m]}
            self.grow(i, sorted(wet), now, 3)
        return True

    # ------------------------------------------------------------ wonders, lava and meteors

    def check_wonders(self, now):
        for k, w in enumerate(self.wonders):
            m = self.land[w[1]]
            side = self.sid[m]
            if side == w[2]:
                continue
            w[2], w[3] = side, now + (3.0 if w[0] == "volcano" else HIVE_T)
            self.event("w", k, side)
            if side >= 0 and all(x[2] == side for x in self.wonders) and len(self.wonders) > 1:
                for i in range(len(self.seats)):
                    if self.side[i] == side and not self.keeper[i]:
                        self.keeper[i] = True
                        self.award(self.seats[i], "wonders")

    def bees(self, w):
        """🐝 The bees plant the nearest bare tile that touches their owner's land."""
        g, side = globe(self.f), w[2]
        i = self.land[w[1]] - 1
        seen, line = {w[1]}, [w[1]]
        for x in line:
            for m in g.nb[x]:
                if m in seen:
                    continue
                seen.add(m)
                if self.ours(m, side):
                    line.append(m)
                elif not self.land[m] and not self.rib[m]:
                    return self.grow(i, [m], self.last, 4)
        return None

    def soft_spot(self, side):
        """A tile well inside a side's land."""
        g = globe(self.f)
        own = [x for x in range(g.n) if self.ours(x, side)]
        if not own:
            return None
        spots = self.rng.sample(own, min(len(own), 10))
        return max(spots, key=lambda x: sum(1 for m in g.ball(x, 2) if self.ours(m, side)))

    def drop(self, t, at, radius, by, start=-1):
        self.fall_id += 1
        self.falling.append([self.fall_id, t, at, radius, by])
        self.event("m", self.fall_id, t, radius, round(at - self.last, 2), by, start)

    def shower(self, now):
        """☄️ A few meteors head for the leader's land (anyone's, while nobody leads)."""
        side = self.leader()
        if side is None:
            side = self.rng.choice(self.sides())
        spots = [s for s in (self.soft_spot(side) for _ in range(METEOR_N)) if s is not None]
        for k, t in enumerate(spots):
            self.drop(t, now + METEOR_FLY + k * 0.45, METEOR_R, -1)
        if spots:
            self.moment(f"☄️ Meteors over {self.side_name(side)}'s land!", "bad")
            self.resync = True

    def land_on(self, f, now):
        """A meteor or a lump of lava lands: bare rock again, and nobody's ribbon or robot survives it."""
        g = globe(self.f)
        _, t, _, radius, by = f
        burnt = []
        area = g.ball(t, radius)
        for x in area:
            if self.land[x]:
                self.count[self.land[x] - 1] -= 1
                self.land[x] = 0
                burnt.append(x)
        self.event("i", f[0], t, radius, deltas(burnt))
        safe = self.side[by] if by >= 0 else None
        for j, r in enumerate(self.run):
            if not self.here(j) or self.side[j] == safe or now < r.thorn:
                continue
            if r.tile in area or any(x in area for x in r.ribbon):
                self.cut(j, now, how=2)
        for j, r in enumerate(self.run):        # whoever is left standing on bare rock starts a ribbon there
            if self.here(j) and r.tile in burnt and not r.ribbon:
                self.seed(j, r.tile)
        if by < 0 and self.has_pods:            # a fallen star leaves something behind
            self.pod_id += 1
            self.pods.append([self.pod_id, t, self.rng.choice(ITEMS), now + POD_LIFE])
        self.check_wonders(now)

    # ------------------------------------------------------------ 🐞 beetles

    def hatch(self):
        g = globe(self.f)
        spots = [x for x in self.rng.sample(range(g.n), 40) if not self.land[x]]
        t = max(spots, key=lambda x: min(g.apart(g.pts[x], r.p) for r in self.run))
        t = self.rng.choice([x for x in spots if min(g.apart(g.pts[x], r.p) for r in self.run) > 5] or [t])
        a = heading(g.pts[t], g.pts[self.rng.choice(g.nb[t])])
        self.bug_id += 1
        self.bugs.append([self.bug_id, g.pts[t], a, t, 0.0])

    def creep(self, dt, now):
        """Beetles wander over the bare ground. They turn back at flowers, and chew through any ribbon they cross."""
        g = globe(self.f)
        step = self.crawl * g.w * dt
        for b in self.bugs[:]:
            if b not in self.bugs:
                continue
            _, p, h, t, turn = b
            turn = max(-1.6, min(1.6, turn + self.rng.uniform(-6, 6) * dt))
            h = unit(mix(h, math.cos(turn * dt), cross(p, h), math.sin(turn * dt)))
            q = unit(mix(p, math.cos(step), h, math.sin(step)))
            h2 = unit(mix(mix(h, math.cos(step), p, -math.sin(step)), 1.0, q, 0.0))
            stop = False
            for x in g.path(q, t):
                o = self.rib[x]
                if self.land[x] or (o and now < self.run[o - 1].thorn):
                    stop = True
                    break
                if o:
                    self.cut(o - 1, now, how=3)
                t = x
            if stop:        # turn away, not quite back the way it came
                a = math.pi + self.rng.uniform(-0.9, 0.9)
                h2, q = unit(mix(h, math.cos(a), cross(p, h), math.sin(a))), p
            b[1], b[2], b[3], b[4] = q, h2, t, turn

    # ------------------------------------------------------------ bots

    def think(self, i, lv, now):
        """Point robot i somewhere sensible. Bots see what a player sees: the ground, the ribbons and the robots."""
        r, b, g = self.run[i], self.brain[i], globe(self.f)
        if b.mode == "loop":
            self.aim(i, self.along(r, b), b)
        if now < b.next:
            return
        b.next = now + lv["every"] * random.uniform(0.8, 1.2)
        b.drift = max(-1.0, min(1.0, b.drift * 0.7 + random.uniform(-0.6, 0.6))) * lv["noise"]
        side, left = self.side[i], self.end_at - now
        if now >= b.nerve_at:       # brave for a few seconds at a time
            longest = max((len(o.ribbon) for j, o in enumerate(self.run) if self.side[j] != side and self.here(j)), default=0)
            b.nerve_at, b.brave = now + random.uniform(3, 5), random.random() < lv["nerve"] + LURE_NERVE * max(0, longest - LONG)
        steps, way = self.way_home(i) if r.ribbon else (0, r.tile)
        danger = self.danger(i) if r.ribbon and random.random() < 0.4 + lv["care"] * 0.6 else 99.0
        if r.item:
            self.bot_item(i, lv, now, danger, steps)
        if r.out or (r.ribbon and (danger < steps + 1.0 + lv["care"] * 1.5 or left < steps / SPEED + 1.2)):
            b.mode, b.to = "home", way
            if lv["dash"] and danger < 5 and steps > 1:
                self.dash(i, now)
        elif b.brave or b.mode == "hunt":
            prey = self.prey(i, lv, steps)
            if prey is not None:
                b.mode, b.to = "hunt", prey
                away = g.apart(r.p, g.pts[prey])
                if lv["dash"] and 1.0 < away < 4.5 and angle(r.h, heading(r.p, g.pts[prey]) or r.h) < 0.5:
                    self.dash(i, now)
            elif b.mode == "hunt":
                b.mode = "home" if r.ribbon else None
                b.to = way
        if b.mode == "home" and not r.ribbon:
            b.mode = None
        if b.mode == "loop" and now - b.since > 3 + 2.4 * math.tau * b.rho / g.w / SPEED:   # it never closed: go back
            b.mode, b.to = "home", way
        if b.mode is None:
            if self.planned == self.steps:      # one plan a step: six at once would hold up the whole room
                b.next = 0.0
                return
            self.planned = self.steps
            self.plan(i, lv, now, left)
        if b.mode in ("home", "hunt"):
            self.aim(i, g.pts[b.to], b)

    def aim(self, i, q, b):
        r = self.run[i]
        h = heading(r.p, q)
        if h is not None:
            a = b.drift
            r.d = mix(h, math.cos(a), cross(r.p, h), math.sin(a))

    def along(self, r, b):
        """The point of the planned circle a little ahead of the robot."""
        e = heading(b.c, r.p) or heading(b.c, go_from(r.p, r.h, 0.1))
        a = b.spin * min(1.2, 1.7 * globe(self.f).w / max(0.05, math.sin(b.rho)))
        return go_from(b.c, mix(e, math.cos(a), cross(b.c, e), math.sin(a)), b.rho)

    def way_home(self, i):
        """How many tiles away our nearest land is, and which tile that is (its own when there is none)."""
        g, side, start = globe(self.f), self.side[i], self.run[i].tile
        seen, ring, k = {start}, [start], 0
        while ring:
            nxt = []
            for x in ring:
                if self.ours(x, side):
                    return k, x
                for m in g.nb[x]:
                    if m not in seen:
                        seen.add(m)
                        nxt.append(m)
            ring, k = nxt, k + 1
        first = self.run[i].ribbon
        return 30, first[0] if first else start

    def danger(self, i):
        """How far (in tiles) the nearest rival heading for robot i's ribbon is from it."""
        g, r = globe(self.f), self.run[i]
        best = 99.0
        foes = [(o.p, o.h) for j, o in enumerate(self.run) if self.side[j] != self.side[i] and self.here(j)]
        for p, h in foes + [(b[1], b[2]) for b in self.bugs]:
            x = max(r.ribbon, key=lambda y: dot(g.pts[y], p))
            d = g.apart(g.pts[x], p)
            if d < best and d < 10:
                to = heading(p, g.pts[x])
                if to is None or dot(to, h) > 0.35 or d < 1.6:
                    best = d
        return best

    def prey(self, i, lv, steps):
        """The nearest tile of a rival's ribbon worth going for, or None."""
        g, r = globe(self.f), self.run[i]
        best, score = None, 0.0
        for j, o in enumerate(self.run):
            if self.side[j] == self.side[i] or not self.here(j) or len(o.ribbon) < 4 or self.last < o.thorn:
                continue
            tiles = [x for x in o.ribbon if g.apart(g.pts[x], o.p) > 1.4]
            if not tiles:
                continue
            x = max(tiles, key=lambda y: dot(g.pts[y], r.p))
            d = g.apart(g.pts[x], r.p)
            lure = LURE_REACH * max(0, len(o.ribbon) - LONG)
            if d > lv["reach"] + lure or (len(r.ribbon) > 5 and d > 3 + lure / 2):
                continue
            closing = g.apart(o.p, g.pts[o.ribbon[0]])      # about how far they still have to go
            s = (len(o.ribbon) + 6) / (d + 2)
            if d < closing * 0.95 + 1 and s > score:
                best, score = x, s
        return best

    def bot_item(self, i, lv, now, danger, steps):
        r, b = self.run[i], self.brain[i]
        on = self.land[r.tile]
        if r.item == "wind":
            go = bool(r.ribbon) or b.mode == "hunt"
        elif r.item == "thorn":
            go = len(r.ribbon) >= 7 or danger < 5
        elif r.item == "rain":
            go = self.count[i] >= 25
        else:
            go = (danger < 3 and steps > 1) or (bool(on) and self.sid[on] != self.side[i] and len(r.ribbon) >= 4) or now - b.held > 9
        if go and random.random() < 0.35 + 0.5 * lv["care"]:
            self.use(i, now)

    def plan(self, i, lv, now, left):
        """Weigh up a few loops near here and take the one that pays best for the time and the risk."""
        r, b, g, side = self.run[i], self.brain[i], globe(self.f), self.side[i]
        land, sid, pts = self.land, self.sid, g.pts
        worth = [0.0 if sid[m] == side else 1.25 if m else 1.0 for m in land]
        for pod in self.pods:
            worth[pod[1]] += 7.0
        for w in self.wonders:
            if w[2] != side:
                worth[w[1]] += 12.0
        for bug in self.bugs:
            worth[bug[3]] += 14.0
        near = [x for x in g.ball(r.tile, 9) if sid[land[x]] == side and any(sid[land[m]] != side for m in g.nb[x])]
        if not near:
            near = [x for x in range(g.n) if sid[land[x]] == side and any(sid[land[m]] != side for m in g.nb[x])] or [r.tile]
        foes = [o.p for j, o in enumerate(self.run) if self.side[j] != side and self.here(j)] + [q[1] for q in self.bugs]
        lo, hi = lv["r"]
        pace = self.pace(i, now)
        best, score = None, -1.0
        for _ in range(lv["tries"]):
            x = min(random.sample(near, min(len(near), 3)), key=lambda y: -dot(pts[y], r.p) + random.random() * 0.1)
            out = [heading(pts[x], pts[m]) for m in g.nb[x] if sid[land[m]] != side] or [r.h]
            way = (sum(v[0] for v in out), sum(v[1] for v in out), sum(v[2] for v in out))
            a = random.uniform(-0.7, 0.7)
            way = unit(way) if dot(way, way) > 1e-6 else r.h
            way = mix(way, math.cos(a), cross(pts[x], way), math.sin(a))
            size = random.uniform(lo, hi)
            size = min(size, max(1.4, (left - 1.5) * pace / math.tau * 0.85))
            rho = size * g.w
            c = go_from(pts[x], way, rho * 0.82)
            k = math.cos(rho)
            cx, cy, cz = c
            gain = sum(v for v, q in zip(worth, pts) if v and q[0] * cx + q[1] * cy + q[2] * cz > k)
            secs = (g.apart(r.p, pts[x]) + math.tau * math.sin(rho) / g.w * 0.85) / pace
            risk = sum(max(0.0, 1 - abs(g.apart(p, c) - size) / 7.0) for p in foes) * lv["care"] * (0.25 + secs / 25)
            s = gain / (secs + 1.5) * max(0.1, 1 - risk)
            if s > score:
                best, score = (c, rho), s
        b.c, b.rho = best
        b.mode, b.since = "loop", now
        e = heading(b.c, r.p) or r.h        # go round the way that leads away from the nearest rival first
        near_foe = max(foes, key=lambda p: dot(p, r.p), default=None)
        spin = random.choice((-1, 1))
        if near_foe is not None and random.random() < lv["care"]:
            spin = -1 if dot(cross(b.c, e), near_foe) > 0 else 1
        b.spin = spin
        self.aim(i, self.along(r, b), b)

    # ------------------------------------------------------------ the end

    def finale(self, now, won=None):
        self.stage, self.next_at = "final", now + FINALE
        self.won = won
        for i, r in enumerate(self.run):
            self.unseed(i, r.ribbon)
            r.ribbon = []
        self.pods, self.falling = [], []
        self.event("end")
        self.resync = True

    def end(self):
        r = self.room
        here = [i for i in range(len(self.seats)) if self.active(i)]
        if not here:
            return r.finish(None, "Everyone left.")
        pct = lambda side: f"{self.share(side) * 100:.0f}%"
        if self.mode == "wild":
            if self.won:
                left = max(0, round(self.end_at - (self.next_at - FINALE)))
                return r.finish(None, f"🌸 The whole garden is in bloom, with {left} s to spare!", team_winner_ids=[self.seats[i] for i in here])
            return r.finish(None, f"🐞 Time's up: {pct(0)} in bloom, and it takes {self.goal:.0%}." + (" So close!" if self.share(0) > self.goal - 0.12 else ""))
        sides = self.sides()
        rank = sorted(sides, key=self.total, reverse=True)
        top = rank[0]
        team = [i for i in here if self.side[i] == top]
        if len(rank) > 1 and self.total(rank[1]) == self.total(top):
            return r.finish(None, f"🤝 A tie: {self.side_name(top)} and {self.side_name(rank[1])} each hold {pct(top)} of the planet.", draw=True)
        margin = ""
        if len(rank) > 1:
            gap = self.total(top) - self.total(rank[1])
            margin = f" by {gap} tile{'s' if gap != 1 else ''}"
        for i in team:
            if self.share(top) >= 0.5:
                self.award(self.seats[i], "half")
            if not self.run[i].lost:
                self.award(self.seats[i], "whole")
        if self.mode == "teams":
            names = " & ".join(self.name_of(i) for i in team)
            return r.finish(self.pl(team[0]), f"🏆 {TEAM_NAMES[top]} ({names}) wins{margin} with {pct(top)} of the planet!",
                            team_winner_ids=[self.seats[i] for i in team])
        return r.finish(self.pl(team[0]), f"🏆 {self.name_of(team[0])} wins{margin} with {pct(top)} of the planet in bloom!")

    def garden_awards(self):
        """All active players sharing a positive high score win the award."""
        here = [i for i in range(len(self.run)) if self.active(i)]
        awards = {}
        for stat in ("best", "cuts", "stolen", "best_streak", "bugs"):
            high = max((getattr(self.run[i], stat) for i in here), default=0)
            if high:
                awards[stat] = [high, [i for i in here if getattr(self.run[i], stat) == high]]
        return awards

    def final_scores(self):
        n = globe(self.f).n         # percent of the planet, as the game shows it
        return {pid: round(100 * self.count[i] / n, 1) for i, pid in enumerate(self.seats) if self.active(i)}

    def on_leave(self, p):
        r, i = self.room, self.seat(p)
        r.add_log(f"{p.name} left the planet.")
        p.eliminated = True
        if i is None or r.phase != "playing":
            return
        run = self.run[i]
        self.unseed(i, run.ribbon)
        run.ribbon, self.gone[i] = [], True
        if self.mode == "ffa":          # their flowers wilt; a team keeps what its player planted
            for x, m in enumerate(self.land):
                if m == i + 1:
                    self.land[x] = 0
            self.count[i] = 0
            self.check_wonders(self.last)
        self.resync = True
        left = r.contenders()
        if not left:
            r.finish(None, "Everyone left.")
        elif self.mode != "wild" and len(self.sides()) == 1:
            if self.mode == "teams":
                r.finish(left[0], f"🏳️ {TEAM_NAMES[self.sides()[0]]} has the planet to itself and wins!", team_winner_ids=[o.id for o in left])
            else:
                r.finish(left[0], f"🏳️ Everyone else left — {left[0].name} wins!")

    # ------------------------------------------------------------ what the browsers see

    def row(self, i, now):
        r = self.run[i]
        state = 4 if not self.active(i) else 1 if r.out else 2 if now < r.knock else 3 if now < r.dash_to else 0
        tenths = lambda t: max(0, math.ceil((t - now) * 10))
        return [*(round(v * 10000) for v in r.p), *(round(v * 1000) for v in r.h), state,
                ITEMS.index(r.item) + 1 if r.item else 0, tenths(r.dash_at), tenths(r.thorn), tenths(r.wind),
                tenths(r.out) if r.out else 0, len(r.ribbon)]

    def moving(self, now):
        """The parts that change all the time: in every update, and in the full view."""
        clock = self.next_at - FINALE if self.stage == "final" else now     # (it stops when the match does)
        return {"st": self.stage, "l": round(max(0.0, (self.go_at if self.stage == "count" else self.end_at) - clock), 2),
                "k": [self.row(i, now) for i in range(len(self.run))], "c": self.count,
                "pods": [[q[0], q[1], ITEMS.index(q[2])] for q in self.pods],
                **({"bugs": [[b[0], *(round(v * 10000) for v in b[1]), *(round(v * 1000) for v in b[2])] for b in self.bugs]}
                   if self.mode == "wild" else {})}

    def broadcast(self, now):
        self.room.push_fast({**self.moving(now), "e": [[e[0], *e[2:]] for e in self.events]})
        for e in self.events:
            e[1] -= 1
        self.events = [e for e in self.events if e[1] > 0]

    def view(self, p):
        now = self.room.paused or time.time()
        i = self.seat(p)
        out = {
            **self.moving(now), "f": self.f, "seats": self.seats, "side": self.side, "mode": self.mode, "secs": self.secs,
            "land": "".join(chr(48 + m) for m in self.land), "rib": [r.ribbon for r in self.run], "seq": self.ev_seq,
            "e": [[e[0], *e[2:]] for e in self.events],     # (so a full view never swallows an effect)
            "won": [w[:3] for w in self.wonders], "rush": self.rushing, "gentle": self.gentle, "goal": self.goal if self.mode == "wild" else 0, "bonus": self.bonus,
            "fall": [[f[0], f[1], f[3], round(f[2] - now, 2), f[4]] for f in self.falling],
            "stats": [[r.cuts, r.lost, r.best, r.stolen, r.longest, r.loops, r.bugs, r.streak, r.best_streak] for r in self.run],
            "v": [SPEED, TURN, DASH_X, DASH_T, WIND_X, MILL_X, RUSH_X, KNOCK_X, DASH_COOL],
            "me": i if i is not None and not self.gone[i] else None,
        }
        if self.stage == "final":
            out["ok"] = self.won
        if self.stage == "final" or self.room.phase == "over":
            out["awards"] = self.garden_awards()
        return {"bloom": out}

    def meta(self, p):
        i = self.seat(p)
        if i is None or self.gone[i]:
            return ""
        return f"🌸 {self.count[i] * 100 / globe(self.f).n:.0f}%"
