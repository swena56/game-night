"""Sky Drop: a server-authoritative 3D descent race through a generated sky shaft.

Players steer on two axes to collect rings, draft through air streams, and dodge
moving hazards. The browser renders the shared course; the server owns scoring.
"""
import math
import random
import time

from . import skydrop_tube as tube
from .base import Game, GameError

LENGTH = 720.0
STEP = 1 / 30
SEND_EVERY = 2
REPLAY_STEP = 0.25   # seconds between server race-replay snapshots
# Immutable within a run; full room views carry these for joins and run changes.
COURSE_FIELDS = ("rings", "hazards", "streams", "gusts", "drifts", "dark", "alts", "tunnels", "bends", "finals")
COUNTDOWN = 3.0
INTRO = 6.0   # (#247) the first run counts down longer, so there is time to read the briefing card
FINISH_WINDOW = 20.0   # (#1252) finish countdown once the first diver crosses LENGTH
COIN_PTS, GEM_PTS, COIN_R = 2, 10, 1.8   # 🪙 coins and 💎 gems hang between the rings: fly through them for points
DRAFT_GAP, DRAFT_R, DRAFT_BOOST = 8.0, 2.0, 1.12   # 🌬️ tuck in close behind a rival and you ride their slipstream: a bit more speed
STREAK_EVERY, STREAK_PTS, STREAK_SURGE = 5, 10, 1.5   # 🔥 every 5th ring in a row: bonus points and a short free speed surge
MINE_PTS, MINE_STUN = 12, 2.2        # 💥 a mine is deadly: it blows you out of the dive for a couple of seconds and costs points
GRAZE, GRAZE_PTS = 0.8, 3   # skim a hazard within this much of its edge for a few points: risk for reward
LINE_GAP, LINE_SPAN = 0.35, 3.0   # #13 how far inside the graze band the ring/coin line passes a random hazard, and how much line around it is checked
PLACE_BONUS = (40, 26, 16, 10, 6, 2)   # 1st through 6th. Enough to swing a close run; a missed shaft still loses.
FORK_OFF = 3.8   # greed gem sits this far off the ring-to-ring line, past the coin grab radius
SHORTCUT_KIND, SHORTCUT_SPEED, SHORTCUT_TIME = 3, 5.0, 2.4   # off-line boost gem: time saved at the risk of missing the ring line
SHAFT_X, SHAFT_Z = 8.5, 5.5
STEER_X, STEER_Z = 10.8, 8.6   # the speed full stick asks for (#283: 8 and 6.6 took over two seconds to cross the shaft)
STEER_RESPONSE = 12.0           # how fast you reach it: about 80 ms
# 🎚️ Levels: 1 is the classic dive. Higher levels shrink the rings, crowd the dive with set pieces (corridor, pendulum,
# mine field: each one has a flyable line through it) and, at 5, ramp the speed up as you fall.
# ring_r, set-piece spacing in rings (0 = none), speed ramp at the bottom, stream strength, recovery window after a hit.
LEVELS = {
    1: {"name": "Open Sky", "ring_r": 2.05, "sets": 0, "ramp": 0.0, "streams": 1.0, "drift": 0, "amp": 0.0},
    2: {"name": "Crosswinds", "ring_r": 1.85, "sets": 0, "ramp": 0.0, "streams": 1.5, "drift": 0, "amp": 0.0},
    3: {"name": "Gauntlet", "ring_r": 1.85, "sets": 6, "ramp": 0.0, "streams": 1.2, "drift": 0, "amp": 0.0},
    4: {"name": "Needle Eye", "ring_r": 1.65, "sets": 4, "ramp": 0.0, "streams": 1.4, "drift": 3, "amp": 1.6},
    5: {"name": "Redline", "ring_r": 1.6, "sets": 3, "ramp": 0.28, "streams": 1.5, "drift": 2, "amp": 2.0},
    6: {"name": "Storm Front", "ring_r": 1.55, "sets": 5, "ramp": 0.15, "streams": 1.5, "drift": 3, "amp": 1.8, "gusts": True},
    7: {"name": "Shutters", "ring_r": 1.5, "sets": 3, "ramp": 0.2, "streams": 1.4, "drift": 3, "amp": 2.0, "gusts": True, "shutters": True},
    8: {"name": "Zero Hour", "ring_r": 1.4, "sets": 3, "ramp": 0.38, "streams": 1.5, "drift": 2, "amp": 2.2, "gusts": True, "shutters": True, "dark": 160, "pts": 1.25},
}
MAX_LEVEL = 8
CLIMB = (1, 4, 8)   # 📈 the Climb option's level for each run of a 3-run match
GUST_ACC, GUST_LEN, GUST_WARN = 14.0, 40.0, 30.0   # 💨 a gust shoves you sideways (units/s²) for 40 units of the dive; a warning call 30 units before
SHUT_KINDS, SHUT_AMP, SHUT_RATE = (5, 6), 2.4, 1.6   # 🪟 two jaws (left, right) that slide shut and open together; the gap is wide open every ~4 s
MEDAL_PERFECT, MEDAL_CLEAN = 15, 6
RECOVER = 2.0   # after a hit you get a short speed-up, so one mistake does not end the run
PENDULUM_KIND = 4
SLING = 1.25   # boost + current: +25% speed, but you steer at 60%
# 🎁 at every checkpoint you pick one perk for the next stretch (bots pick at random)
PERKS = ("magnet", "wide", "shield")   # 🧲 coins and gems pulled from twice as far · ⭕ rings 0.45 wider · 🛡️ blocks the next hit
MAGNET, WIDE = 1.9, 0.45
# #2164 more fun
ALT_EVERY, ALT_OFF, ALT_R, ALT_MULT = 7, 4.3, 0.75, 2.0   # 🔀 a risky twin ring off the line: smaller, double points, a mine beside it
TUNNEL_LEN, TUNNEL_FLIP, TUNNEL_ACC = 60.0, 12.0, 11.0   # 🌪️ a tunnel where the air shoves left, then right, every 12 units
BLADE_KINDS, BLADE_OFF, BLADE_RATE, BLADE_R = (7, 8, 9, 10), (-1.75, -0.95, 0.95, 1.75), 1.4, 0.5   # 🌀 a rotating blade gate
CHARM_PTS = 0          # 🔰 a charm: keeps your combo through one missed ring
FINAL_GATES = ((-3.6, 15), (0.0, 25), (3.6, 15))   # 🏁 three narrow bonus gates just before the finish
FINAL_R = 0.9
SLALOM_N, SLALOM_PTS = 4, 15   # 🔀 four rings in a row on alternate sides of the shaft
RELAY_HALF = LENGTH / 2
# 🐍 the winding shaft: its centre snakes left and right (and a little up and down) as you fall, so you steer to stay in it.
# Knots every BEND_SPAN units swing to alternate sides; BEND_AMP is the swing for each level. The walls scrape your hull.
BEND_SPAN, BEND_FLAT = (95.0, 130.0), 40.0
BEND_AMP = {1: 6.0, 2: 6.5, 3: 7.0, 4: 7.5, 5: 8.0, 6: 8.5, 7: 9.0, 8: 9.5}   # past the shaft's half-width (8.5): let go and a wall finds you
HULL, SCRAPE_DPS, IMPACT_DMG, IMPACT_FREE = 100.0, 14.0, 4.0, 1.0   # 🛠️ hull points; contact wear per second; per unit of wall-impact speed above IMPACT_FREE
WALL_BOUNCE, WALL_GRIP = 0.35, 2.2   # how much of the impact bounces back; how fast scraping along the wall slows your sideways slide
HIT_DMG = {0: 18.0, 1: 14.0, 2: 18.0, 3: 35.0}   # hazard hit damage by kind (others 20)
WRECK_TIME, WRECK_PTS, PATCH = 2.6, 15, 40.0   # 💥 hull gone: the ship blows up, you're out this long and lose points, then respawn whole; checkpoints patch the hull


def _bend(knots, d):
    """The shaft's centre (x, z) at this depth: a smooth cosine ease between the knots [depth, x, z]."""
    if not knots:
        return 0.0, 0.0
    if d <= knots[0][0]:
        return knots[0][1], knots[0][2]
    for a, b in zip(knots, knots[1:]):
        if d <= b[0]:
            t = (d - a[0]) / max(1e-9, b[0] - a[0])
            k = (1 - math.cos(math.pi * t)) / 2
            return a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k
    return knots[-1][1], knots[-1][2]


def _bend_knots(r, level):
    amp = BEND_AMP.get(level, 4.0)
    knots, d, side = [[0.0, 0.0, 0.0], [BEND_FLAT, 0.0, 0.0]], BEND_FLAT, r.choice((-1, 1))
    while d < LENGTH + 40:
        d += r.uniform(*BEND_SPAN)
        knots.append([round(d, 1), round(side * amp * r.uniform(0.65, 1.0), 2), round(r.uniform(-1, 1) * amp * 0.38, 2)])
        side = -side
    return knots


def _unit_perp(dx, dz):
    h = math.hypot(dx, dz)
    if h < 1e-6:
        return 1.0, 0.0
    return -dz / h, dx / h


def _line_xz(a, b, depth):
    """Point on the ring-to-ring line at this depth. a and b are ring rows [depth, x, z, mult]."""
    span = b[0] - a[0]
    t = 0.0 if span == 0 else (depth - a[0]) / span
    return a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t


def _place_off(a, b, t, px, pz, dist, limit):
    """A point `dist` off the ring line, kept inside the shaft and clear of the line."""
    lx, lz = _line_xz(a, b, a[0] + (b[0] - a[0]) * t)
    x = min(7.4, max(-7.4, lx + px * dist))
    z = min(5.2, max(-5.2, lz + pz * dist))
    for _ in range(5):
        if math.hypot(x - lx, z - lz) > limit:
            break
        if abs(x) < 7.2:
            x += 0.55 if x >= lx else -0.55
        elif abs(z) < 5.0:
            z += 0.45 if z >= lz else -0.45
        else:
            break
    e = math.hypot(x / 7.4, z / 5.0)   # 🥚 the shaft is round: pull a corner gem back inside the ellipse
    if e > 1:
        x, z = x / e, z / e
    return round(x, 2), round(z, 2)
RX, RZ, STEP_X, STEP_Z = 4.8, 3.1, 8.0, 5.4   # ring field, and the most a ring may sit from the last one (so every line is flyable)
PATTERNS = {
    "scatter": 1.0,   # loose random
    "slalom": 1.0,    # hard left, hard right, hard left ...
    "spiral": 1.0,    # round and round the shaft
    "zigzag": 1.0,    # sweeping diagonals corner to corner
    "ramp": 0.8,      # one long drift across the shaft
    "straight": 0.6,  # a breather: rings stacked near the middle
}
THEME_PATTERN = {"storm": {"zigzag": 1.6, "slalom": 1.4}, "aurora": {"spiral": 1.8, "ramp": 1.3}, "spire": {"scatter": 1.3}}


def _ring_path(r, theme, count):
    """Ring positions [x, z] for the whole dive, built from short sections (4-7 rings) of different shapes, no shape twice
    in a row, so every run is a different course but always flyable: no ring is further from the last than STEP_X / STEP_Z."""
    weights = {k: w * THEME_PATTERN.get(theme, {}).get(k, 1.0) for k, w in PATTERNS.items()}
    out, last = [], None
    cx, cz = r.uniform(-1, 1), r.uniform(-1, 1)
    while len(out) < count:
        kind = r.choices([k for k in weights if k != last], [w for k, w in weights.items() if k != last])[0]
        last, n = kind, r.randint(4, 7)
        a0 = r.uniform(0, math.tau)
        spin = r.choice([-1, 1])
        tx, tz = r.choice([-1, 1]) * r.uniform(3.2, RX), r.choice([-1, 1]) * r.uniform(1.8, RZ)
        for i in range(n):
            u = i / max(1, n - 1)
            if kind == "scatter":
                x, z = r.uniform(-RX, RX), r.uniform(-RZ, RZ)
            elif kind == "slalom":
                x, z = (RX * 0.85 if (i + int(a0)) % 2 else -RX * 0.85), r.uniform(-1.2, 1.2)
            elif kind == "spiral":
                ang = a0 + spin * i * 1.15
                x, z = math.cos(ang) * RX * 0.9, math.sin(ang) * RZ * 0.9
            elif kind == "zigzag":
                x = (-1 if (i % 2) else 1) * tx * 0.9
                z = (1 if (i % 2) else -1) * tz * 0.9
            elif kind == "ramp":
                x, z = -tx + 2 * tx * u, -tz * 0.6 + tz * 1.2 * u
            else:   # straight
                x, z = r.uniform(-0.9, 0.9), r.uniform(-0.7, 0.7)
            # keep every hop flyable
            x = max(cx - STEP_X, min(cx + STEP_X, x))
            z = max(cz - STEP_Z, min(cz + STEP_Z, z))
            cx, cz = max(-RX, min(RX, x)), max(-RZ, min(RZ, z))
            out.append((round(cx, 2), round(cz, 2)))
    return out[:count]


# Bots: (seconds between steering decisions, steering noise, chance to line up each ring properly).
# A bot that loses focus on a ring aims for a spot beside it, so it usually misses that ring and
# then has to recover for the next one. Tuned for about 40% / 60% / 80% of the rings.
BOT = {"easy": (0.4, 0.8, 0.0), "normal": (0.25, 0.6, 0.35), "hard": (0.14, 0.4, 0.72)}


class Flyer:
    def __init__(self, lane):
        self.depth = 0.0
        self.x, self.z = lane, 0.0
        self.vx = self.vz = 0.0
        self.sx = self.sz = 0.0
        self.score = self.rings = self.combo = 0
        self.boosts = 3
        self.boost_until = self.boost_cool = 0.0
        self.stun_until = 0.0
        self.done_at = 0.0
        self.place = 0
        self.next_bot = 0.0
        self.last_ring = -1
        self.hits = 0
        self.grazes = 0
        self.hit_cool_until = 0.0
        self.coins = self.gems = self.mines = 0
        self.drafting = False
        self.surge_until = 0.0
        self.shortcut_until = 0.0
        self.shortcuts = 0
        self.splits = {}            # checkpoint number -> elapsed race seconds, independent of network latency
        self.aim_ring = -1          # bots: the ring they're lining up and their offset from it
        self.aim_dx = self.aim_dz = 0.0
        self.gust_warned = -1       # the last gust this diver was warned about
        self.tunnel_warned = -1     # independent: a tunnel must not suppress later gust warnings
        self.fork_go = False        # bots: this gap's gem is worth leaving the ring line for
        self.fork_x = self.fork_z = self.fork_d = 0.0
        self.perk = ""              # 🎁 this stretch's checkpoint perk; "shield" is spent by the next hit
        self.slinging = False
        self.offer = False          # a checkpoint perk choice is waiting
        self.offer_until = 0.0
        self.angle = self.spin = 0.0     # 🌀 Tube Runner: where on the wall, and how fast you're turning round it
        self.height = self.rise = 0.0    # how far above the wall, and how fast you're rising
        self.jump_at = -9.0
        self.charm = 0               # 🔰 combo protectors carried
        self.charms = self.alts = self.slaloms = self.finals = 0
        self.sides = []              # which side of the shaft the last rings were on (slalom bonus)
        self.finish_pts = 0
        self.wait = False            # 🏃 relay: waiting for the teammate to hand over
        self.track = []              # the last few seconds (depth, x, z) for a photo finish
        self.recovers = 0
        self.hull = HULL             # 🛠️ wall scrapes and hits wear it down; at 0 the ship blows up
        self.wreck_until = 0.0       # 💥 blown up: out of the dive until then
        self.wrecks = self.scrapes = 0
        self.scrape_at = -9.0        # the last scrape call
        self.scraping = False

    def score_breakdown(self):
        """Points actually applied, including a balance for runs restored from older saves."""
        parts = dict(getattr(self, "score_parts", {}))
        balance = self.score - sum(parts.values())
        if balance:
            parts["earlier"] = parts.get("earlier", 0) + balance
        return parts

    def add_score(self, kind, amount):
        parts = self.score_breakdown()
        new_score = max(0, self.score + amount)
        parts[kind] = parts.get(kind, 0) + new_score - self.score
        self.score, self.score_parts = new_score, parts


class SkyDrop(Game):
    id = "skydrop"
    solo_bots = 3
    category = "action"
    name = "Sky Drop"
    icon = "🪂"
    blurb = "Dive a sky shaft, thread the bright ring, or peel off for a gem."
    min_players, max_players = 1, 6   # #2538: a diver can fly the course alone
    replayable = False
    howto = [
        "Everyone dives the same course at once. Drag from anywhere to steer with the floating stick, or use WASD / arrow keys.",
        "Fly through glowing rings to score. Consecutive rings build a combo; missing one resets it. 🔥 Every 5th ring in a row pays +10 and a short speed surge.",
        "🔵 Blue and 🟡 gold rings are the ones to fly through. Spinning red ✴️ blades, orange gates and 💥 mines are hazards: stay away from those.",
        "Steering is stabilized, so you can make small corrections without drifting away. Avoid turbines and storm gates, and keep well clear of the red 💥 mines: they blow you out of the dive for two seconds. Checkpoints refill boosts.",
        "🌬️ Tuck in close behind a rival and you ride their slipstream: a little extra speed to slingshot past. Tap ⚡ or Space for one of three short boosts. The boost refills at the checkpoint.",
        "😮‍💨 Skim a hazard for +3. Most gaps pay a coin line (+2). About one gap in three is a 💎 greed fork off to the side (+10): take it and you can miss the next ring.",
        "🚀 Some off-line boost gems give +10 and a brief speed shortcut. Detour for them or stay on the ring line to protect your combo.",
        "🚀 Boost while inside an air stream and you slingshot: 25% more speed, but you steer at 60% until it ends.",
        "🎚️ Levels 2-5 add smaller rings, corridor / pendulum / mine-field set pieces, drifting gold rings (4+) and a dark, fast Redline (5). 6 Storm Front adds 💨 gusts (a warning shows first), 7 adds 🪟 shutters that slide shut and open (wait for the gap), 8 Zero Hour is all of it with tiny rings. 📈 Climb steps 1, 4, 8 over a 3-run match. 🏅 A dive with no hits (level 3+) pays +15. Pick a 🎁 perk at each checkpoint.",
        "Cloud Spire mixes varied routes. Stormwell favors zigzags, stronger currents and closer hazards; Aurora Shaft favors spirals and more rewarding gold rings.",
        "🧩 Every dive is a brand-new course built from sections (slalom, spiral, zigzag, drift, breather) and it gets busier the deeper you go.",
        "Finish order pays 40, 26, 16, 10, 6, then 2. Ring points still decide a messy dive.",
        "🐍 The shaft winds: it snakes left and right as you fall, so steer to stay with it. Scrape a wall and your 🛠️ hull wears down (a hard knock costs more, and so do hazard hits). At zero your ship blows up: you're out for a moment, lose 15 points and respawn in a fresh ship. Checkpoints patch the hull. Pick 'Straight' under Shaft for the old soft walls.",
        "🌀 Play style: Tube Runner is a different way to play. You ride the inside of a round tube: left and right turn you round the wall, all the way if you like. Jump (⤴️ button, tap, swipe up, Space or ↑) and you're pulled back to the wall. Jump for the floating rings and gems, and over hazards. Boost with ⚡, B or Shift. There are no air currents, gusts or dark stretches.",
    ]
    record_defaults = {"mode": "race", "daily": False, "walls": "wind"}   # #2164
    settings_schema = {
        "course": ("Course", [("spire", "🏙️ Cloud Spire"), ("storm", "⛈️ Stormwell"), ("aurora", "🌌 Aurora Shaft")], "spire"),
        "runs": ("Runs", [(1, "1 run"), (3, "3 runs")], 1),
        "level": ("Level", [(0, "📈 Climb each run"), (1, "1 · Open Sky"), (2, "2 · Crosswinds"), (3, "3 · Gauntlet"), (4, "4 · Needle Eye"), (5, "5 · Redline"), (6, "6 · Storm Front"), (7, "7 · Shutters"), (8, "8 · Zero Hour")], 1),
        "hazards": ("Hazards", [(True, "On"), ("nomines", "On, but no mines"), (False, "Off")], True),
        "mode": ("Play", [("race", "Race"), ("relay", "🏃 Team relay: partners take a half each (4 or 6 players)"), ("practice", "🧪 Practice: big rings, soft hazards, boosts refill")], "race"),
        "daily": ("📅 Daily shaft", [(False, "Off"), (True, "On: today's seeded course, the same everywhere")], False),
        "walls": ("Shaft", [("wind", "🐍 Winding: the shaft snakes, walls scrape your hull, and a wrecked ship blows up"), ("straight", "Straight, with soft walls")], "wind"),
        "style": ("Play style", [("dive", "🪂 Free dive: steer anywhere in the shaft"), ("runner", "🌀 Tube Runner: ride the wall and jump")], "dive"),
    }

    def runner(self):
        return self.s.get("style") == "runner"

    def winding(self):
        return self.s.get("walls", "wind") != "straight" and not self.runner()

    def bend_at(self, d):
        return _bend(getattr(self, "bends", None), d)

    def relay(self):
        return self.s.get("mode") == "relay" and len(getattr(self, "seats", [])) in (4, 6) and not self.runner()

    def team(self, i):
        return i % (len(self.seats) // 2) if self.relay() else i

    def start(self, seated, rng):
        self.rng = rng
        self.seats = [p.id for p in seated]
        self.runs = int(self.s.get("runs", 1))
        self.run = 0
        self.points = [0] * len(seated)
        self.ring_totals = [0] * len(seated)
        self.replay_history = []
        self.last = time.time()
        self.frames = 0
        self.room.turn = self.room.deadline = None
        self.new_run(self.last)
        self.room.add_log(f"🪂 Sky Drop: {self.runs} run{'s' if self.runs != 1 else ''} through the {self.s.get('course', 'spire')} course. Ring points plus finish bonus win.", "big")

    def new_run(self, now):
        self.run += 1
        self.seed = self.rng.randrange(1 << 30)
        r = self.rng
        if self.s.get("daily"):     # #2164.17 today's course: the same seed in every room
            import datetime
            day = datetime.date.today().isoformat()
            self.day = day
            r = random.Random(f"skydrop-{day}-{self.run}")
            self.seed = r.randrange(1 << 30)
        # Every course element is shared and immutable for the whole run.
        self.rings = []
        theme = self.s.get("course", "spire")
        chosen = int(self.s.get("level", 1) or 0)
        self.level = CLIMB[min(self.run, len(CLIMB)) - 1] if chosen == 0 else max(1, min(MAX_LEVEL, chosen))   # 📈 0 = climb: 1, 4, 8 over a 3-run match
        lv = LEVELS[self.level]
        self.ring_r = lv["ring_r"]
        practice = self.s.get("mode") == "practice"
        if practice:      # #2164.4 a forgiving course to learn tilt and boost on
            self.ring_r = round(self.ring_r + 0.6, 2)
        depths = list(range(28, int(LENGTH), 18))
        path = _ring_path(r, theme, len(depths))   # 🧩 every run is built from random sections: slalom, spiral, zigzag, ramp...
        for j, d in enumerate(depths):
            mult = (1.2 if j % 4 == 3 else 1.0) if theme == "aurora" else (0.85 if j % 4 == 3 else 1.0)
            self.rings.append([d, path[j][0], path[j][1], mult])
        # 🪙 a short arc of coins just past most rings, and now and then a 💎 gem off the line
        self.coins = []
        self.forks = {}   # ring index -> (depth, x, z) of the gem forked off the line after that ring
        for j, (d, rx, rz, _) in enumerate(self.rings[:-1]):
            nd, nx, nz, _ = self.rings[j + 1]
            if r.random() < 0.7:
                for k in (1, 2, 3):
                    t = k / 4
                    self.coins.append([round(d + (nd - d) * t, 2), round(rx + (nx - rx) * t, 2), round(rz + (nz - rz) * t, 2), 0])
            if j % 3 == 1 or (self.level >= 4 and j % 3 == 0):   # 💎 a greed fork: a gem well off the ring line. Grab it and you may miss the next ring.
                a, b = self.rings[j], self.rings[j + 1]
                px, pz = _unit_perp(b[1] - a[1], b[2] - a[2])
                side = r.choice([-1, 1])
                lx, lz = _line_xz(a, b, (d + nd) / 2)
                tries = [_place_off(a, b, 0.5, px * sd, pz * sd, FORK_OFF, FORK_OFF - 0.4) for sd in (side, -side)]
                gx, gz = max(tries, key=lambda q: (math.hypot(q[0] - lx, q[1] - lz) >= COIN_R + 1.05, tries.index(q) == 0, math.hypot(q[0] - lx, q[1] - lz)))
                gd = round((d + nd) / 2, 2)
                shortcut = not practice and not self.runner() and j >= 10 and j % 9 == 1 and gd < LENGTH - 70
                self.coins.append([gd, gx, gz, SHORTCUT_KIND if shortcut else 1])
                self.forks[j] = (gd, gx, gz)
        self.hazards = []
        if self.s.get("hazards", True) and not self.runner() and not practice:
            hazard_gap = 27 if theme == "storm" else 36
            d = 48
            while d < int(LENGTH) - 20:
                kind = 3 if r.random() < 0.22 else r.randrange(3)
                self.hazards.append([d, r.uniform(-5.4, 5.4), r.uniform(-3.4, 3.4), kind, r.uniform(0, math.tau)])
                d += round(hazard_gap * (1 - 0.4 * d / LENGTH))   # 📈 the dive gets busier the deeper you go
            self.hazards = self._clear_line(self.hazards)
            if lv["sets"]:
                self._set_pieces(r, lv["sets"], lv.get("shutters"))
            if self.s.get("hazards") == "nomines":    # #2164.10 relaxed: the mines become plain drones
                for h in self.hazards:
                    if h[3] == 3:
                        h[3] = 1
        # 💎 #1981 a greed gem is a reward for the detour, never a trap: no hazard sits on it
        if self.forks:
            gems = list(self.forks.values())
            def conflicts(h):
                return any(abs(h[0] - gd) < 5 and math.hypot(h[1] - gx, h[2] - gz) < 3.4 for gd, gx, gz in gems)
            # A shutter's two jaws form one obstacle; never leave a misleading
            # half-shutter when just one jaw is too close to a fork.
            blocked_shutters = {(h[0], h[4]) for h in self.hazards if h[3] in SHUT_KINDS and conflicts(h)}
            self.hazards = [h for h in self.hazards if not conflicts(h) and not (h[3] in SHUT_KINDS and (h[0], h[4]) in blocked_shutters)]
        # 🔀 #2164.1 risky twin rings, 🔰 #2164.7 charms, 🌪️ #2164.3 a tunnel, 🏁 #2164.13 the final gates
        self.alts = []
        if not self.runner():
            for j in range(ALT_EVERY - 1, len(self.rings) - 2, ALT_EVERY):
                d, x, z, _ = self.rings[j]
                side = 1 if x <= 0 else -1
                ax = round(max(-6.4, min(6.4, x + side * ALT_OFF)), 2)
                az = round(max(-3.8, min(3.8, z + r.uniform(-1, 1))), 2)
                self.alts.append([d, ax, az, ALT_MULT, j])
                if self.s.get("hazards", True) and not practice:
                    self.hazards.append([d - 3, round(ax + side * 1.9, 2), az, 1, r.uniform(0, math.tau)])
            self.hazards.sort(key=lambda h: h[0])
            for j in range(4, len(self.rings) - 1, 9):
                a, b = self.rings[j], self.rings[j + 1]
                self.coins.append([round((a[0] + b[0]) / 2 + 4, 2), round((a[1] + b[1]) / 2, 2), round((a[2] + b[2]) / 2, 2), 2])
        self.coins.sort(key=lambda c: c[0])
        t0 = round(LENGTH * r.uniform(0.42, 0.55), 1)
        self.tunnels = [] if self.runner() else [[t0, round(t0 + TUNNEL_LEN, 1), r.choice((-1, 1))]]
        self.finals = [] if self.runner() else [[LENGTH - 14, gx, 0.0, pts] for gx, pts in FINAL_GATES]
        self.bends = _bend_knots(r, self.level) if self.winding() else []   # 🐍
        if self.runner():   # 🌀 its own course, all on or just above the tube's wall
            tube.build(self, r, depths, self.level)
            self.ring_r = round(self.ring_r * tube.RING_SCALE, 2)
            lv = {**lv, "drift": 0, "gusts": False}
        # 🌀 level 4+: some rings drift on a slow orbit, so you lead the shot. They pay more. Rings with a set piece in front stay put.
        self.drifts = [None] * len(self.rings)
        if lv["drift"]:
            for j in range(1, len(self.rings) - 1):
                if j % lv["drift"] == 1 and not (lv["sets"] and j % lv["sets"] == lv["sets"] - 1):
                    self.drifts[j] = [lv["amp"], round(lv["amp"] * 0.55, 2), round(r.uniform(0, math.tau), 2), round(r.uniform(1.0, 1.4), 2)]
                    self.rings[j][3] = max(self.rings[j][3], 1.3)
        # 🌑 level 5: dark stretches where rings and coins only show up 25 units ahead (hazards still glow)
        self.dark = [[d, d + 90] for d in range(200, int(LENGTH) - 100, lv.get("dark", 220))] if self.level >= 5 and not self.runner() else []
        # 💨 level 6+: gusts, each a stretch of the dive where the wind shoves you sideways
        self.gusts = []
        if lv.get("gusts"):
            d = 110.0
            while d < LENGTH - 90:
                self.gusts.append([round(d, 1), round(d + GUST_LEN, 1), r.choice((-1, 1))])
                d += GUST_LEN + r.uniform(70, 110)
        self.streams = []
        for d in range(42, int(LENGTH) - 30, 54) if not self.runner() else ():
            self.streams.append([d, r.uniform(-5, 5), r.uniform(-3, 3), r.choice([-1, 1]), r.uniform(-1, 1)])
        lanes = [(-2.2 + i * 4.4 / max(1, len(self.seats) - 1)) for i in range(len(self.seats))]
        self.flyers = [Flyer(lanes[i]) for i in range(len(self.seats))]
        if self.relay():     # 🏃 #2164.6 the second half of each team waits at the handover
            half = len(self.seats) // 2
            for i in range(half, len(self.seats)):
                self.flyers[i].wait = True
                self.flyers[i].depth = RELAY_HALF
        self.photo = None
        for i, pid in enumerate(self.seats):
            p = self.room.players.get(pid)
            if not p or p.eliminated:
                self.flyers[i].done_at = -1
            if self.runner():   # side by side along the bottom of the tube
                f = self.flyers[i]
                f.angle = lanes[i] / tube.WALL
                f.x, f.z = tube.spot(f.angle)
        self.stage = "countdown"
        self.go_at = now + (INTRO if self.run == 1 else COUNTDOWN)
        self.last = now
        self.frames = 0
        self.finished = []
        self.finish_at = None
        self.events = []
        self.ev_seq = 0
        self.replay_snaps = []
        self.replay_events = []
        self.replay_next = 0.0
        self.race_started = self.go_at
        self.room.deadline = None
        self.chip_key, self.chip_at = None, 0.0

    def _line_at(self, depth):
        """The ring-to-ring line (where the rings and the coin arcs are) at this depth."""
        rings = self.rings
        if depth <= rings[0][0]:
            return rings[0][1], rings[0][2]
        for a, b in zip(rings, rings[1:]):
            if depth <= b[0]:
                return _line_xz(a, b, depth)
        return rings[-1][1], rings[-1][2]

    def _clear_line(self, hazards):
        """#13 a random turbine / drone / gate / mine never sits on the ring and coin line: flying the line
        through a ring or along its coins mustn't stun you. A hazard too close is moved off to the side, so the
        line passes just inside its graze band (a close call, +3). If there's no room inside the shaft, it goes."""
        out = []
        for h in hazards:
            d, x, z, kind = h[0], h[1], h[2], h[3]
            reach = (1.55 if kind == 0 else 1.15 if kind == 3 else 1.25) + LINE_GAP + (1.5 if kind == 2 else 0.0)
            near = [self._line_at(d + k) for k in (-LINE_SPAN, 0.0, LINE_SPAN)]
            if all(math.hypot(x - lx, z - lz) >= reach for lx, lz in near):
                out.append(h)
                continue
            lx, lz = near[1]
            dx, dz = x - lx, z - lz
            n = math.hypot(dx, dz)
            ux, uz = (dx / n, dz / n) if n > 1e-6 else (1.0 if lx <= 0 else -1.0, 0.0)
            for side in (1, -1):
                for extra in (0.0, 0.5, 1.0, 1.6):
                    nx, nz = lx + side * ux * (reach + extra), lz + side * uz * (reach + extra)
                    if math.hypot(nx / SHAFT_X, nz / SHAFT_Z) <= 0.9 and all(math.hypot(nx - px, nz - pz) >= reach for px, pz in near):
                        out.append([d, round(nx, 2), round(nz, 2), kind] + list(h[4:]))
                        break
                else:
                    continue
                break
        return out

    def _set_pieces(self, r, every, shutters=False):
        """Corridor / pendulum / mine field laid across the line into a ring. Each leaves a flyable lane through the ring,
        so a bot or player aiming at the ring finds the gap. Ordinary hazards near a set piece are cleared out."""
        for j in range(every - 1, len(self.rings) - 1, every):
            a, b = self.rings[j - 1], self.rings[j]
            # Shutter levels promise at least one complete shutter. Place the
            # first one five units past any preceding fork gem so the gem-clearance
            # pass cannot remove one of its jaws.
            guaranteed_shutter = shutters and j == every - 1
            d = b[0] - (4 if guaranteed_shutter else 6)
            lx, lz = _line_xz(a, b, d)
            kind = "shutter" if guaranteed_shutter else r.choice(("corridor", "pendulum", "field", "shutter", "rotor") if shutters else ("corridor", "pendulum", "field", "rotor"))
            self.hazards = [h for h in self.hazards if abs(h[0] - d) > 12]
            if kind == "corridor":
                for side in (-1, 1):
                    self.hazards.append([d, round(lx + side * 3.2, 2), round(lz, 2), 0, r.uniform(0, math.tau)])
            elif kind == "shutter":   # 🪟 two jaws that close over the ring line and open again: wait for the gap
                ph = r.uniform(0, math.tau)
                for side, k in ((-1, SHUT_KINDS[0]), (1, SHUT_KINDS[1])):
                    self.hazards.append([d, round(lx + side * 3.2, 2), round(lz, 2), k, ph])
            elif kind == "pendulum":
                self.hazards.append([d, round(lx, 2), round(lz, 2), PENDULUM_KIND, r.uniform(0, math.tau)])
            elif kind == "rotor":     # #2164.8 a spinning blade across the ring line; the open side turns round with it
                ph = r.uniform(0, math.tau)
                for k in BLADE_KINDS:
                    self.hazards.append([d, round(lx, 2), round(lz, 2), k, ph])
            else:
                for off in (-5.6, -3.0, 3.0, 5.6):
                    if abs(lx + off) <= 8.0:
                        self.hazards.append([d, round(lx + off, 2), round(lz, 2), 3, r.uniform(0, math.tau)])
        self.hazards.sort(key=lambda h: h[0])

    def seat(self, p):
        return self.seats.index(p.id) if p.id in self.seats else None

    def on_leave(self, p):
        i = self.seat(p)
        if i is not None and i < len(self.flyers) and not self.flyers[i].done_at:
            self.flyers[i].done_at = time.time()
        super().on_leave(p)

    def act(self, p, a):
        raise GameError("Steer by dragging and tap ⚡ to boost.")

    def on_input(self, p, a):
        i = self.seat(p)
        if i is None or p.eliminated:
            raise GameError("You're watching this run.")
        f = self.flyers[i]
        if f.wait:
            raise GameError("Your teammate is still diving: you take over halfway.")
        for key in ("sx", "sz"):
            value = a.get(key)
            if value is not None:
                if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value):
                    raise GameError("Bad steering input.")
                setattr(f, key, max(-1.0, min(1.0, float(value))))
        perk = a.get("perk")
        if perk is not None:
            if perk not in PERKS:
                raise GameError("Unknown perk.")
            if f.offer and self.stage == "race" and f.done_at == 0:
                f.perk, f.offer = perk, False
                self.event(time.time(), "perk", i)
        if a.get("jump") is True and self.runner() and self.stage == "race" and f.done_at == 0:
            tube.jump(f, time.time())
        if a.get("boost") is True:
            now = time.time()
            if self.stage == "race" and f.done_at == 0 and now < f.stun_until and now >= f.wreck_until and f.boosts:
                # #2164.14 a boost spent while knocked about: you shake it off at once
                f.boosts -= 1
                f.stun_until = now
                f.recovers += 1
                self.event(now, "recover", i)
                return
            if self.stage == "race" and f.done_at == 0 and now >= f.boost_cool and f.boosts:
                f.boosts -= 1
                f.boost_until = now + 1.25
                f.boost_cool = now + 2.5
                self.event(now, "boost", i)

    def event(self, now, kind, i):
        self.ev_seq += 1
        self.events.append([self.ev_seq, kind, i, now])
        self.events = self.events[-30:]
        if kind == "ring":
            self.record_replay_event(now, i, "ring")
        elif kind in ("hit", "boom"):
            self.record_replay_event(now, i, "hit")
        elif kind in ("boost", "recover"):
            self.record_replay_event(now, i, "boost")

    def record_replay_event(self, now, i, kind, depth=None):
        if self.stage != "race" or i < 0 or i >= len(self.flyers):
            return
        if not hasattr(self, "replay_events"):
            self.replay_events = []
        t = round(max(0.0, now - self.race_started), 2)
        d = round(self.flyers[i].depth if depth is None else depth, 1)
        self.replay_events.append([t, d, i, kind])

    def record_replay_snap(self, now, force=False):
        if not hasattr(self, "replay_snaps"):
            self.replay_snaps = []
            self.replay_next = 0.0
        elapsed = max(0.0, now - self.race_started)
        if not force and elapsed < self.replay_next:
            return
        if not force:
            self.replay_next = elapsed + REPLAY_STEP
        t = round(elapsed, 2)
        row = [t, [[round(f.depth, 1), round(f.x, 2), round(f.z, 2), f.score] for f in self.flyers]]
        if self.replay_snaps and self.replay_snaps[-1][0] == t:
            self.replay_snaps[-1] = row
        else:
            self.replay_snaps.append(row)

    def replay_data(self):
        snaps = getattr(self, "replay_snaps", None)
        if not snaps:
            return None
        return {
            "run": self.run,
            "length": LENGTH,
            "duration": snaps[-1][0],
            "snaps": snaps,
            "events": list(getattr(self, "replay_events", [])),
            "finished": list(self.finished),
            "scores": [f.score for f in self.flyers],
            "checkpoints": [180, 360, 540],
        }

    def ring_position(self, ri, at):
        """Where ring ri is at time `at`: drifting rings circle their base spot."""
        _, x, z, _ = self.rings[ri]
        dr = self.drifts[ri]
        if dr:
            e = max(0.0, at - self.race_started)
            x += math.sin(e * dr[3] + dr[2]) * dr[0]
            z += math.cos(e * dr[3] * 0.8 + dr[2]) * dr[1]
        return x, z

    def hazard_position(self, d, x, z, kind, phase, at):
        if kind == 2:
            elapsed = max(0.0, at - self.race_started)
            x += math.sin(elapsed * 1.5 + phase) * 1.5
            z += math.cos(elapsed * 1.1 + phase) * 1.1
        if kind in SHUT_KINDS:   # 🪟 both jaws share a phase: closed at s=1, wide open at s=0
            s = (1 + math.sin(max(0.0, at - self.race_started) * SHUT_RATE + phase)) / 2
            x += SHUT_AMP * s * (1 if kind == SHUT_KINDS[0] else -1)
        if kind == PENDULUM_KIND:   # 🕰️ swings right across the ring line: time your pass
            elapsed = max(0.0, at - self.race_started)
            x += math.sin(elapsed * 1.9 + phase) * 4.4
            z += math.cos(elapsed * 1.3 + phase) * 0.6
        if kind in BLADE_KINDS:     # 🌀 one blade of a rotating gate round the ring's centre
            a = max(0.0, at - self.race_started) * BLADE_RATE + phase
            off = BLADE_OFF[kind - BLADE_KINDS[0]]
            x += math.cos(a) * off
            z += math.sin(a) * off * 0.8
        return x, z

    def frame(self, now):
        if self.room.phase != "playing":
            return False
        if self.stage == "results":
            if now >= self.next_at:
                if self.run >= self.runs:
                    self.finish_match()
                else:
                    self.new_run(now)
                return True
            self.frames += 1
            if self.frames % 8 == 0:
                self.broadcast(now)
            return False
        if self.stage == "countdown":
            if now >= self.go_at:
                self.stage = "race"
                self.last = now
                self.race_started = now
                self.record_replay_snap(now, force=True)
                self.replay_next = REPLAY_STEP
                return True
            if int(now * 4) != int(self.last * 4):
                self.last = now
                self.broadcast(now)
            return False
        dt = min(0.05, max(0.0, now - self.last))
        self.last = now
        for i, pid in enumerate(self.seats):
            p = self.room.players.get(pid)
            if p and p.bot and not p.eliminated and not self.flyers[i].done_at:
                self.bot_think(i, p.bot, now)
        self.simulate(dt, now)
        self.record_replay_snap(now)
        self.frames += 1
        if self.frames % SEND_EVERY == 0:
            self.broadcast(now)
        if all(f.done_at or not self.active(i) for i, f in enumerate(self.flyers)) or (self.finish_at is not None and now >= self.finish_at) or now - self.race_started > 100:
            self.end_run(now)
            return True
        # The seat chips show live points (meta); refresh the full views when they change, at most once a second.
        key = [self.live_points(i) for i in range(len(self.seats))]
        if key != self.chip_key and now - self.chip_at >= 1.0:
            self.chip_key, self.chip_at = key, now
            return True
        return False

    def live_points(self, i):
        """Match points so far plus the run in progress (end_run adds the run to points, so not twice)."""
        return self.points[i] + (self.flyers[i].score if self.stage != "results" else 0)

    def active(self, i):
        p = self.room.players.get(self.seats[i])
        return bool(p and not p.eliminated)

    def simulate(self, dt, now):
        # All divers observe the same start-of-tick positions. Otherwise later
        # seats can draft a rival that only moved ahead earlier in this loop.
        draft_positions = [(f.depth, f.x, f.z) if self.active(i) and not f.done_at and not f.wait else None
                           for i, f in enumerate(self.flyers)]
        for i, f in enumerate(self.flyers):
            if not self.active(i) or f.done_at or f.wait:
                continue
            prev_depth, prev_x, prev_z = f.depth, f.x, f.z
            if self.s.get("mode") == "practice" and f.boosts < 3 and now >= f.boost_cool + 2:
                f.boosts = 3      # 🧪 practice: boosts come back
            if f.wreck_until and now >= f.wreck_until:   # 💥 back in one piece, in the middle of the shaft
                f.wreck_until = 0.0
                f.hull = HULL
                f.x = f.z = f.vx = f.vz = 0.0
                f.hit_cool_until = now + 1.5
                self.event(now, "respawn", i)
            if now < f.stun_until:
                next_depth = f.depth + 4.2 * dt
                f.depth = min(LENGTH, next_depth)
                if self.runner():   # stunned: still falls back to the wall
                    tube.move(f, dt, now, True)
            else:
                # Course currents are local force fields, with a small oscillation for movement.
                # Steering is a velocity target with gentle damping. This keeps a release or
                # direction change predictable on touch screens, while currents still matter.
                target_vx, target_vz = f.sx * STEER_X, f.sz * STEER_Z
                response = min(1.0, dt * STEER_RESPONSE) * (0.6 if f.slinging else 1.0)
                f.vx += (target_vx - f.vx) * response
                f.vz += (target_vz - f.vz) * response
                ax = az = 0.0
                current_scale = (1.45 if self.s.get("course") == "storm" else 1.0) * LEVELS[self.level]["streams"]
                in_stream = False
                for d, x, z, dx, dz in self.streams:
                    dd = abs(f.depth - d)
                    dist = math.hypot(f.x - x, f.z - z)
                    if dd < 9 and dist < 4:
                        in_stream = True
                        k = (1 - dd / 9) * (1 - dist / 4) * current_scale
                        ax += dx * 8 * k
                        az += dz * 8 * k
                # Older saved games used a shared counter, with 100+ indicating a tunnel warning.
                # Recover the already-passed gusts without repeating their warnings on resume.
                if not hasattr(f, "tunnel_warned"):
                    f.tunnel_warned = max(-1, f.gust_warned - 100) if f.gust_warned >= 100 else -1
                    if f.gust_warned >= 100:
                        f.gust_warned = max((gi for gi, (g0, _, _) in enumerate(self.gusts)
                                             if f.depth >= g0 - GUST_WARN), default=-1)
                for ti, (t0, t1, tdir) in enumerate(getattr(self, "tunnels", [])):   # 🌪️ #2164.3 / .12
                    if f.tunnel_warned < ti and f.depth >= t0 - GUST_WARN:
                        f.tunnel_warned = ti
                        self.event(now, "tunnel", i)
                    if t0 <= f.depth < t1:
                        ax += tdir * TUNNEL_ACC * (1 if int((f.depth - t0) // TUNNEL_FLIP) % 2 == 0 else -1)
                for gi, (g0, g1, gdir) in enumerate(self.gusts):   # 💨
                    if gi > f.gust_warned and f.depth >= g0 - GUST_WARN:
                        f.gust_warned = gi
                        self.event(now, "gustr" if gdir > 0 else "gustl", i)
                    if g0 <= f.depth < g1:
                        ax += gdir * GUST_ACC
                f.vx = max(-12, min(12, (f.vx + ax * dt) * (1 - 1.2 * dt)))
                f.vz = max(-10, min(10, (f.vz + az * dt) * (1 - 1.35 * dt)))
                speed = self.speed_of(f, now)
                tow = any(o is not None and 0 < o[0] - prev_depth < DRAFT_GAP and math.hypot(o[1] - prev_x, o[2] - prev_z) < DRAFT_R
                          for j, o in enumerate(draft_positions) if j != i)
                if tow:
                    speed *= DRAFT_BOOST
                slinging = in_stream and now < f.boost_until   # 🚀 boosting inside a current: a big speed kick, but it fights your steering
                if slinging:
                    speed *= SLING
                    if not f.slinging:
                        self.event(now, "sling", i)
                f.slinging = slinging
                if now < f.stun_until + RECOVER:   # recovering from a hit: a little extra speed
                    speed *= 1.12
                if tow != f.drafting:
                    f.drafting = tow
                    if tow:
                        self.event(now, "draft", i)
                bx0, bz0 = self.bend_at(f.depth)
                next_depth = f.depth + speed * dt
                f.depth = min(LENGTH, next_depth)
                if self.runner():
                    tube.move(f, dt, now, False)
                else:
                    # 🐍 x and z are measured from the shaft's centre: when it bends, the walls slide past you, so steer with it
                    bx1, bz1 = self.bend_at(f.depth)
                    wx, wz = (bx1 - bx0) / max(1e-9, dt), (bz1 - bz0) / max(1e-9, dt)
                    f.x += (f.vx - wx) * dt
                    f.z += (f.vz - wz) * dt
                    self.wall(f, i, dt, now, wx, wz)
            for ri, ring in enumerate(self.rings):
                d, x, z, mult = ring
                if f.last_ring < ri and prev_depth < d <= f.depth:
                    f.last_ring = ri
                    t = (d - prev_depth) / max(1e-9, f.depth - prev_depth)
                    x, z = self.ring_position(ri, now - dt + t * dt)
                    cross_x = prev_x + (f.x - prev_x) * t
                    cross_z = prev_z + (f.z - prev_z) * t
                    alt = next((q for q in getattr(self, "alts", []) if q[4] == ri), None)
                    hit_alt = alt is not None and math.hypot(cross_x - alt[1], cross_z - alt[2]) <= ALT_R + (WIDE if f.perk == "wide" else 0)
                    if hit_alt:
                        x, z, mult = alt[1], alt[2], alt[3]
                        f.alts += 1
                        self.event(now, "alt", i)
                    if hit_alt or math.hypot(cross_x - x, cross_z - z) <= self.ring_r + (WIDE if f.perk == "wide" else 0):
                        f.combo += 1
                        f.rings += 1
                        f.sides = (f.sides + [1 if x > 0.6 else -1 if x < -0.6 else 0])[-SLALOM_N:]
                        if len(f.sides) == SLALOM_N and 0 not in f.sides and all(f.sides[k] != f.sides[k + 1] for k in range(SLALOM_N - 1)):
                            f.add_score("slalom", SLALOM_PTS)     # 🔀 #2164.18
                            f.slaloms += 1
                            f.sides = []
                            self.event(now, "slalom", i)
                        pts = (10 + min(10, (f.combo - 1) * 2)) * mult * LEVELS[self.level].get("pts", 1.0)
                        if math.hypot(cross_x - x, cross_z - z) <= self.ring_r * 0.3:   # 🎯 dead centre pays half again
                            pts *= 1.5
                            self.event(now, "bullseye", i)
                        f.add_score("rings", round(pts))
                        self.event(now, "ring", i)
                        if f.combo % STREAK_EVERY == 0:
                            f.add_score("streak", STREAK_PTS)
                            f.surge_until = now + STREAK_SURGE
                            self.event(now, "streak", i)
                    elif f.charm and f.combo:
                        f.charm -= 1          # 🔰 the charm keeps the combo alive
                        self.event(now, "charmsave", i)
                    else:
                        f.combo = 0
                        f.sides = []
            for d, x, z, kind in self.coins:
                if prev_depth < d <= f.depth:
                    t = (d - prev_depth) / max(1e-9, f.depth - prev_depth)
                    if math.hypot(prev_x + (f.x - prev_x) * t - x, prev_z + (f.z - prev_z) * t - z) <= COIN_R * (MAGNET if f.perk == "magnet" else 1):
                        if kind == 2:
                            if f.charm < 1:
                                f.charm = 1
                                f.charms += 1
                                self.event(now, "charm", i)
                        elif kind:
                            f.gems += 1
                            f.add_score("gems", GEM_PTS)
                            self.event(now, "gem", i)
                            if kind == SHORTCUT_KIND:
                                f.shortcut_until = now + SHORTCUT_TIME
                                f.shortcuts = getattr(f, "shortcuts", 0) + 1
                                self.event(now, "shortcut", i)
                        else:
                            f.coins += 1
                            f.add_score("coins", COIN_PTS)
                            self.event(now, "coin", i)
            for d, x, z, kind, phase in self.hazards:
                crossed = prev_depth < d <= f.depth
                t = (d - prev_depth) / max(1e-9, f.depth - prev_depth) if crossed else 1.0
                hit_x = prev_x + (f.x - prev_x) * t
                hit_z = prev_z + (f.z - prev_z) * t
                hazard_x, hazard_z = self.hazard_position(d, x, z, kind, phase, now - dt + t * dt)
                hz_r = 1.55 if kind == 0 else 1.15 if kind == 3 else 1.3 if kind == PENDULUM_KIND else BLADE_R if kind in BLADE_KINDS else 1.25
                hz_d = math.hypot(hit_x - hazard_x, hit_z - hazard_z)
                if crossed and now >= f.stun_until and hz_r <= hz_d < hz_r + GRAZE:   # 😮‍💨 a close call pays
                    f.add_score("grazes", GRAZE_PTS)
                    f.grazes += 1
                    self.event(now, "graze", i)
                if now >= f.hit_cool_until and crossed and hz_d < hz_r and f.perk == "shield":
                    f.perk = ""   # 🛡️ the shield takes the hit: no stun, no lost points, but the combo survives too
                    f.hit_cool_until = now + 1.0
                    self.event(now, "shield", i)
                    break
                if now >= f.hit_cool_until and crossed and hz_d < hz_r:
                    f.stun_until = now + (MINE_STUN if kind == 3 else 0.55 if kind == 1 else 0.8)
                    f.hit_cool_until = now + 1.0
                    f.vx += (1 if f.x < x else -1) * 4.5
                    f.vz += (1 if f.z < z else -1) * 3.0
                    f.spin *= -0.5
                    f.combo = 0
                    f.add_score("hits", -(MINE_PTS if kind == 3 else 4))
                    f.hits += 1
                    if kind == 3:
                        f.mines += 1   # #1979
                    self.event(now, "boom" if kind == 3 else "hit", i)
                    self.damage(f, i, HIT_DMG.get(kind, 20.0), now)
                    break
            # Checkpoints restore the boost charges, while the finish registers exact time.
            if f.depth < LENGTH and int(f.depth // 180) > getattr(f, "checkpoint", 0):   # #1980 not on the finish line
                f.checkpoint = int(f.depth // 180)
                if not hasattr(f, "splits"):
                    f.splits = {}
                crossing = max(0.0, min(1.0, (f.checkpoint * 180 - prev_depth) / max(1e-9, f.depth - prev_depth)))
                f.splits[f.checkpoint] = round(max(0.0, now - dt + crossing * dt - self.race_started), 3)
                f.boosts = 3
                if not f.wreck_until:
                    f.hull = min(HULL, f.hull + PATCH)   # 🛠️ a quick patch
                f.perk = ""
                f.offer = True
                f.offer_until = now + 5.0
                p = self.room.players.get(self.seats[i])
                if not p or p.bot:
                    f.perk, f.offer = self.bot_perk(p.bot if p else "normal"), False
                self.event(now, "checkpoint", i)
            if f.offer and now >= getattr(f, "offer_until", 0):   # #1249: auto-pick perk if unchosen after 5s
                f.perk, f.offer = self.rng.choice(PERKS), False
                self.event(now, "perk", i)
            for fd, gx, gz, gp in getattr(self, "finals", []):     # 🏁 #2164.13 one of the narrow bonus gates
                if prev_depth < fd <= f.depth:
                    t = (fd - prev_depth) / max(1e-9, f.depth - prev_depth)
                    if math.hypot(prev_x + (f.x - prev_x) * t - gx, prev_z + (f.z - prev_z) * t - gz) <= FINAL_R:
                        f.add_score("finals", gp)
                        f.finals += gp
                        self.event(now, "finalgate", i)
            f.track = (f.track + [[round(f.depth, 2), round(f.x, 2), round(f.z, 2), round(now, 3)]])[-90:]
            if self.relay() and f.depth >= RELAY_HALF and i < len(self.seats) // 2 and not f.done_at:
                # 🏃 the handover: this half's diver is done, the partner takes over from here
                mate = self.flyers[i + len(self.seats) // 2]
                f.done_at = now
                mate.wait = False
                mate.x, mate.z, mate.vx, mate.vz = f.x, f.z, f.vx, f.vz
                mate.combo, mate.charm = f.combo, f.charm
                self.event(now, "handover", i + len(self.seats) // 2)
                continue
            if f.depth >= LENGTH:
                f.depth = LENGTH
                f.done_at = now - dt + max(0.0, LENGTH - prev_depth) / max(1e-9, next_depth - prev_depth) * dt
                self.finished.append(i)
                if self.finish_at is None:
                    self.finish_at = min(self.race_started + 100.0, now + FINISH_WINDOW)
                self.event(now, "finish", i)

    def wall(self, f, i, dt, now, wx, wz):
        """🥚 the round shaft wall. On a winding shaft it moves sideways (wx, wz) as it bends: hitting it, or letting it
        sweep into you, bounces you off and wears the hull. On a straight shaft it's the old soft bounce."""
        e = math.hypot(f.x / SHAFT_X, f.z / SHAFT_Z)
        if e <= 1:
            f.scraping = False
            return
        f.x, f.z = f.x / e, f.z / e
        if not self.winding():
            f.vx *= -0.45
            f.vz *= -0.45
            return
        nx, nz = f.x / SHAFT_X ** 2, f.z / SHAFT_Z ** 2   # outward normal of the ellipse
        h = math.hypot(nx, nz) or 1.0
        nx, nz = nx / h, nz / h
        ux, uz = f.vx - wx, f.vz - wz   # speed relative to the wall
        un = ux * nx + uz * nz
        if un > 0:
            ux -= (1 + WALL_BOUNCE) * un * nx
            uz -= (1 + WALL_BOUNCE) * un * nz
        grip = max(0.0, 1 - WALL_GRIP * dt)
        tn = ux * nx + uz * nz
        ux, uz = tn * nx + (ux - tn * nx) * grip, tn * nz + (uz - tn * nz) * grip
        f.vx, f.vz = ux + wx, uz + wz
        f.x -= nx * 0.05   # just inside, so the next tick doesn't count a fresh hit
        f.z -= nz * 0.05
        if now < f.stun_until:
            return
        dmg = SCRAPE_DPS * dt + IMPACT_DMG * max(0.0, un - IMPACT_FREE)
        if self.s.get("mode") == "practice":
            dmg *= 0.4
        if un > 4 or (not f.scraping and now - f.scrape_at > 0.7):
            f.scrape_at = now
            f.scrapes += 1
            self.event(now, "bump" if un > 4 else "scrape", i)
        f.scraping = True
        self.damage(f, i, dmg, now)

    def damage(self, f, i, dmg, now):
        """🛠️ wear the hull; at zero the ship blows up."""
        if not self.winding() or f.wreck_until or f.done_at:
            return
        f.hull = max(0.0, f.hull - dmg)
        if f.hull > 0:
            return
        f.wreck_until = f.stun_until = now + WRECK_TIME
        f.hit_cool_until = now + WRECK_TIME + 1.5
        f.combo = 0
        f.sides = []
        f.add_score("wrecks", -WRECK_PTS)
        f.wrecks += 1
        f.vx = f.vz = 0.0
        f.scraping = False
        self.event(now, "wreck", i)
        self.record_replay_event(now, i, "hit")

    def speed_of(self, f, now):
        """(#1985) How fast this diver is falling right now: the ramp, boost and streak surge (draft and sling left out)."""
        if now < f.stun_until:
            return 4.2
        return (12.5 * (1 + LEVELS[self.level]["ramp"] * f.depth / LENGTH)
                + (4.0 if now < f.boost_until else 0) + (3.0 if now < f.surge_until else 0)
                + (SHORTCUT_SPEED if now < getattr(f, "shortcut_until", 0) else 0))

    def bot_perk(self, level):
        """(#1255) Level-aware perk selection for bots: shield for dense hazards (5+), wide for tight rings (8), magnet early."""
        if level == "easy":
            return self.rng.choice(PERKS)
        if self.level >= 8:
            pool = ("wide", "wide", "wide", "shield") if level == "hard" else ("wide", "shield", "magnet")
        elif self.level >= 5:
            pool = ("shield", "shield", "wide") if level == "hard" else ("shield", "wide", "magnet")
        elif self.level >= 3:
            pool = ("wide", "shield", "magnet")
        else:
            pool = ("magnet", "magnet", "wide") if level == "hard" else PERKS
        return self.rng.choice(pool)

    def bot_think(self, i, level, now):
        f = self.flyers[i]
        if self.runner():
            was = f.boost_until
            res = tube.bot_think(self, f, level, now, self.speed_of(f, now))
            if f.boost_until > was:
                self.record_replay_event(now, i, "boost")
            return res
        interval, noise, focus = BOT.get(level, BOT["normal"])
        if now < f.next_bot:
            return
        f.next_bot = now + interval
        ri = next((j for j, ring in enumerate(self.rings) if ring[0] > f.depth), None)
        spd = self.speed_of(f, now)
        if ri is not None:
            x, z = self.ring_position(ri, now + max(0.0, self.rings[ri][0] - f.depth) / spd)   # lead a drifting ring
            if f.aim_ring != ri:
                f.aim_ring = ri
                if self.rng.random() < focus:
                    f.aim_dx = f.aim_dz = 0.0
                else:   # distracted: heads for a spot well beside the ring
                    a = self.rng.uniform(0, math.tau)
                    off = self.rng.uniform(2.2, 3.6)
                    f.aim_dx, f.aim_dz = math.cos(a) * off, math.sin(a) * off * 0.7
            fk = self.forks.get(ri - 1)
            if fk and fk[0] > f.depth:   # a greed fork ahead: some bots peel off for the gem, once per gap
                if f.fork_d != fk[0]:
                    f.fork_d = fk[0]
                    f.fork_go = self.rng.random() < {"easy": 0.0, "normal": 0.3, "hard": 0.5}.get(level, 0.3)
                if f.fork_go:
                    x, z = fk[1], fk[2]
                    f.aim_dx = f.aim_dz = 0.0
            if level != "easy":   # 🪟/🕰️/💥 dodge shutters, pendulums, and mines on our line ahead
                for h in self.hazards:
                    if not (0 < h[0] - f.depth < 18):
                        continue
                    if h[3] == SHUT_KINDS[0]:
                        at = now + (h[0] - f.depth) / spd
                        if self.hazard_position(*h[:3], h[3], h[4], at)[0] > h[1] + SHUT_AMP * 0.5 - 0.01:   # jaws more than half shut
                            cx = h[1] + 3.2
                            x = max(-7.4, min(7.4, cx + (5.6 if cx <= 0 else -5.6)))
                            f.aim_dx = 0.0
                        break
                    if h[3] in (3, PENDULUM_KIND):
                        at = now + (h[0] - f.depth) / spd
                        hx, hz = self.hazard_position(*h[:3], h[3], h[4], at)
                        clearance = 2.2 if h[3] == PENDULUM_KIND else 2.0
                        if math.hypot(x - hx, z - hz) < clearance:
                            side = 1 if (x > hx or (x == hx and hx <= 0)) else -1
                            x = max(-7.4, min(7.4, hx + side * (clearance + 0.8)))
                            f.aim_dx = 0.0
                            break
            x += f.aim_dx
            z += f.aim_dz
            # Lead toward ring to account for steering inertia.
            # (the divisors grow with the stick's speed, so a bot asks for the same speed for the same distance as it was tuned to)
            # 🐍 on a winding shaft the walls slide sideways at (wx, wz): fly with them, and aim from there
            b0, b1 = self.bend_at(f.depth), self.bend_at(f.depth + spd * 0.4)
            wx, wz = (b1[0] - b0[0]) / 0.4, (b1[1] - b0[1]) / 0.4
            f.sx = max(-1, min(1, (x - f.x - (f.vx - wx) * 0.45) / (3.0 * STEER_X / 8.0) + wx / STEER_X + self.rng.uniform(-noise, noise) * 8.0 / STEER_X))
            f.sz = max(-1, min(1, (z - f.z - (f.vz - wz) * 0.45) / (2.5 * STEER_Z / 6.6) + wz / STEER_Z + self.rng.uniform(-noise, noise) * 6.6 / STEER_Z))
        if f.boosts and now >= f.boost_cool and ri is not None and abs(self.rings[ri][0] - f.depth) < 14:
            f.boosts -= 1
            f.boost_until, f.boost_cool = now + 1.25, now + 2.5
            self.record_replay_event(now, i, "boost")

    def end_run(self, now):
        # Timeout finish order uses depth, then actual finish times.
        remaining = sorted((i for i, f in enumerate(self.flyers) if not f.done_at and self.active(i)),
                           key=lambda i: (-self.flyers[i].depth, self.seats[i]))
        for place, i in enumerate(remaining):
            f = self.flyers[i]
            f.done_at, f.place = now + place * 1e-4, len(self.finished) + place + 1
            self.finished.append(i)
        self.finished.sort(key=lambda i: (self.flyers[i].done_at, self.seats[i]))
        # 📸 #2164.16 the closest finish: the two finishers nearest in time, with their last seconds
        fin = [i for i in self.finished if self.flyers[i].depth >= LENGTH]
        best = None
        for a, b in zip(fin, fin[1:]):
            gap = self.flyers[b].done_at - self.flyers[a].done_at
            if best is None or gap < best[0]:
                best = (gap, a, b)
        if best and best[0] < 3:
            self.photo = {"gap": round(best[0], 3), "who": [best[1], best[2]],
                          "tracks": [[q for q in self.flyers[k].track if q[0] >= LENGTH - 60] for k in (best[1], best[2])]}
        for place, i in enumerate(self.finished, 1):
            f = self.flyers[i]
            f.place = place
            f.finish_pts = PLACE_BONUS[min(place, len(PLACE_BONUS)) - 1]   # #1979 the table the how-to shows
            f.add_score("finish", f.finish_pts)
            if self.level >= 3 and f.done_at and f.depth >= LENGTH:   # 🏅 a dive with no hits, 🥈 with one
                if f.hits == 0:
                    f.add_score("medal", MEDAL_PERFECT)
                    self.moment(f"🏅 {self.player_name(i)}: perfect line, no hits! +{MEDAL_PERFECT}", "gold", "fanfare")
                elif f.hits == 1:
                    f.add_score("medal", MEDAL_CLEAN)
                    self.room.add_log(f"🥈 {self.player_name(i)}: a clean dive, one hit. +{MEDAL_CLEAN}", "power")
        for i, f in enumerate(self.flyers):
            if not self.active(i):
                continue
            self.points[i] += f.score
            self.ring_totals[i] += f.rings
        self.stage = "results"
        self.record_replay_snap(now, force=True)
        if not hasattr(self, "replay_history"):
            self.replay_history = []
        self.replay_history.append(self.replay_data())
        self.next_at = now + 4.5
        order = ", ".join(self.player_name(i) for i in self.finished)
        self.room.add_log(f"🪂 Run {self.run}: {order}. Ring points and finish bonuses added.", "big")

    def player_name(self, i):
        p = self.room.players.get(self.seats[i])
        return p.name if p else "?"

    def finish_match(self):
        live = [i for i in range(len(self.seats)) if self.active(i)] or list(range(len(self.seats)))
        if self.relay():
            half = len(self.seats) // 2
            tot = {t: self.points[t] + self.points[t + half] for t in range(half)}
            top = max(tot.values())
            win = [t for t, v in tot.items() if v == top]
            if len(win) == 1:
                t = win[0]
                return self.room.finish(None, f"🏃 Team {self.player_name(t)} & {self.player_name(t + half)} win the relay with {top} points!",
                                        team_winner_ids=[self.seats[t], self.seats[t + half]])
            return self.room.finish(None, f"🏃 The relay ends in a tie at {top} points.", draw=True)
        top = max(self.points[i] for i in live)
        winners = [i for i in live if self.points[i] == top]
        winner = self.room.players.get(self.seats[winners[0]]) if len(winners) == 1 else None
        if len(self.seats) == 1:   # #2538 solo dive: no rivals to beat, just the score
            return self.room.finish(winner, f"🪂 {self.player_name(0)} lands the solo dive with {top} points!")
        self.room.finish(winner, f"🏆 {', '.join(self.player_name(i) for i in winners)} wins Sky Drop with {top} points!")

    def broadcast(self, now=None):
        view = self.fast_view(now or time.time())
        for key in COURSE_FIELDS:
            view.pop(key, None)
        if self.stage == "results":
            # Results arrive in the full state when the run ends; photo tracks can
            # otherwise dominate every repeated results update.
            view.pop("photo", None)
            view.pop("breakdown", None)
        self.room.push_fast({"skydrop": view})

    def fast_view(self, now, full=False):
        # Full room views can still be requested while paused (for example on
        # reconnect or chat). Their clock must remain at the pause instant.
        now = self.room.paused or now
        return {"stage": self.stage, "run": self.run, "runs": self.runs, "go": self.go_at,
                "time": now, "raceStarted": self.race_started, "style": "runner" if self.runner() else "dive", "wall": tube.WALL, "length": LENGTH, "seed": self.seed, "course": self.s.get("course", "spire"), "level": self.level, "levelName": LEVELS[self.level]["name"], "ringR": self.ring_r, "ramp": LEVELS[self.level]["ramp"], "steer": [STEER_X, STEER_Z, STEER_RESPONSE, tube.TURN], "drifts": self.drifts, "dark": self.dark,
                "rings": self.rings, "hazards": self.hazards, "streams": self.streams, "gusts": self.gusts, **({"coins": self.coins} if full else {}),
                "alts": getattr(self, "alts", []), "tunnels": getattr(self, "tunnels", []), "bends": getattr(self, "bends", []), "hullMax": HULL, "finals": getattr(self, "finals", []),
                "relay": self.relay(), "day": getattr(self, "day", None), "practice": self.s.get("mode") == "practice",
                "photo": getattr(self, "photo", None) if self.stage == "results" else None,
                **({"replay": self.replay_data()} if full and self.stage == "results" else {}),
                **({"replays": self.replay_history} if full and self.stage == "results" and getattr(self, "replay_history", None) else {}),
                "breakdown": [{"rings": f.rings, "coins": f.coins, "gems": f.gems, "alts": f.alts, "charms": f.charms, "slaloms": f.slaloms,
                               "finals": f.finals, "grazes": f.grazes, "hits": f.hits, "wrecks": f.wrecks, "scrapes": f.scrapes, "shortcuts": getattr(f, "shortcuts", 0), "finish": f.finish_pts, "score": f.score, "points": f.score_breakdown()}
                              for f in self.flyers] if self.stage == "results" else None,
                "finished": self.finished, "finishAt": self.finish_at, "events": self.events,
                "splitTimes": [getattr(f, "splits", {}) for f in self.flyers],
                "flyers": [[f.depth, f.x, f.z, f.vx, f.vz, f.score, f.rings, f.combo,
                            f.boosts, f.done_at, f.place, f.stun_until, f.hits, f.boost_until, f.perk, f.offer, round(f.surge_until, 2), int(f.drafting), int(f.slinging),
                            f.charm, int(f.wait), round(f.hull, 1), round(f.wreck_until, 2), int(f.scraping), round(getattr(f, "shortcut_until", 0), 2)] for f in self.flyers],
                "points": self.points, "ringTotals": self.ring_totals}

    def view(self, p):
        i = self.seat(p)
        return {"skydrop": {**self.fast_view(time.time(), True), "me": i, "seats": self.seats}}

    def meta(self, p):
        i = self.seat(p)
        return f"{self.live_points(i)} pts" if i is not None else "Watching"

    def final_scores(self):
        return {pid: self.points[i] for i, pid in enumerate(self.seats)}
