"""Cannon Hills: an original artillery duel for 2–6 players.

🚶 Before firing on your turn you can walk a few steps; 📦 supply crates drop onto the hills.

Everyone has a cannon on a side-on range of generated hills. On your turn you set an angle and a power,
pick a shell and fire; the server flies the shell (gravity and that turn's wind), blows a crater (or
builds a mound), hurts every cannon near the blast, and drops cannons whose ground was blown away onto
the new surface (a long drop hurts). Last cannon standing takes the round; most rounds wins.

Physics runs on the server in 2D (x across, y up, one unit per terrain column) at 120 steps a second.
Each shot's path is sent to every browser to play back at 30 frames a second, like Putt Party.

⚡ All at once (an option): everyone aims in secret and all the shells fly together.

💨 Blasts knock cannons sideways (off ledges, into the sea). 🌊 Sudden death (an option, on by default): after a few
turns each the sea (or lava) rises every turn. ⛏️ The Driller tunnels through a hill; ✈️ an Air strike drops five bombs
in a line where its marker lands. Five maps: rolling hills, mountains, islands, ❄️ snow peaks (slippery) and 🌋 a volcano."""
import math
import random
import time

from .base import Game, GameError

W, H = 320, 180          # the range: terrain columns across, units high
WATER = 8                # the sea: ground below this is water, and a cannon that sinks into it is out
G = 60.0                 # gravity, units/s²
VMAX = 140.0             # muzzle speed at full power, units/s
WIND_K = 2.2             # wind 1 = this much sideways acceleration, units/s²
DT = 1 / 120
FRAME = 4                # record every 4th step (30 fps)
MAX_T = 12.0             # a shell flies at most this long
TANK_R = 6.0             # a cannon's hitbox radius, centred TANK_UP above its feet
TANK_UP = 4.0
BARREL = 8.0
HP = 100
FALL_FREE = 6            # a drop this high (units) is harmless; more costs FALL_K a unit, up to FALL_MAX
FALL_K, FALL_MAX = 1.2, 40
ROUND_PAUSE = 4.0        # seconds to read the round's result, after the last shell has landed
SHOTS_PER_ROUND = 14     # each, before the round goes to whoever has the most ❤️ (a stalemate guard; sudden death off)
SHOTS_CAP_SUDDEN = 30    # ...the same guard with sudden death on (the sea should settle it long before)
KNOCK = 10.0             # 💨 a full-damage blast shoves a cannon this far sideways (less for a glancing one)
SNOW_SLIP = 1.6          # ❄️ ...this much further on the snow
SUDDEN_AFTER = 4         # 🌊 sudden death: after this many turns each (volleys in ⚡ mode) the sea rises every turn
SEA_RISE = 5             # ...this much a turn
SEA_MAX = H - 30         # ...up to here: above every hill
DRILL_LEN = 26           # ⛏️ a driller bores this far through the ground before it goes off
DRILL_SLOW = 0.6         # ...at this much of the speed it struck the ground with
AIR_N, AIR_GAP = 5, 12   # ✈️ an air strike drops this many bombs, this far apart
AIR_DELAY, AIR_STAGGER = 12, 4  # ...the first this many frames after the marker lands, the rest this many apart
GRIT_HP = 30             # last stand: at or below this many ❤️ a cannon is handed a Big Bang
STREAK_HITS = 2          # this many direct hits in a row on your own shots hand you a Big Bang
SPLIT_SPREAD = 14.0      # a splitter's outer bomblets leave this much faster / slower sideways
WALK = 36                # 🚶 ground a cannon can cover on its turn
STRIDE = 4               # ...one step at a time
CLIMB = 6                # the tallest rise one step can take
GAP = 11                 # cannons can't stand closer than this
FUSE = 3.0               # 💣 a grenade goes off this long after leaving the barrel
BOUNCE, ROLL = 0.45, 0.75  # how much of its speed it keeps off the ground: bouncing back, and along it
GRENADE_WIND = 0.25      # ...and how much of the wind it feels
CRATE_EVERY = 3          # 📦 a supply crate drops every this many turns, if none is lying about
CRATE_HP = 25
CRATE_KINDS = ("health", "health", "big", "grenade", "warp", "drill", "air")

# key: (icon, name, blast radius, damage, per round (None = endless), what it does)
SHELLS = {
    "shell": ("🔵", "Shell", 16, 35, None, "A plain shell."),
    "big": ("💥", "Big Bang", 30, 55, 1, "A huge blast."),
    "split": ("✨", "Splitter", 12, 22, 1, "Splits into three at the top of its arc."),
    "dirt": ("🪨", "Dirt Bomb", 18, 0, 2, "Builds a mound instead of a crater: a wall, no damage."),
    "grenade": ("💣", "Grenade", 18, 45, 2, "Bounces off the hills and goes off after 3 seconds. The wind barely moves it."),
    "warp": ("🌀", "Warp", 6, 0, 1, "No blast: your cannon jumps to where it lands."),
    "drill": ("⛏️", "Driller", 14, 40, 1, "Bores through a hill before it goes off: reach cannons hiding behind a ridge."),
    "air": ("✈️", "Air strike", 4, 0, 1, "Marks a spot: five bombs drop in a line across it."),
    "airbomb": ("💣", "Air bomb", 10, 20, 0, "One of an air strike's bombs."),
}
HIDDEN = {"airbomb"}     # shells nobody picks: they come from another shell
WIND = {"off": 0, "light": 5, "wild": 10}


def ground_at(terrain, x):
    """The surface a cannon at x stands on: the highest column under its tracks."""
    c = int(x)
    return max(terrain[max(0, c - 2):min(W, c + 3)])


def make_terrain(rng, style, n):
    """A range of hills and the x of each cannon's pad (left to right)."""
    amps = {"rolling": (20, 9, 4), "mountains": (38, 15, 5), "islands": (16, 8, 3), "snow": (30, 16, 8), "volcano": (12, 6, 3)}[style]
    base = {"rolling": 48, "mountains": 42, "islands": 46, "snow": 52, "volcano": 40}[style]
    peaks = [W * rng.uniform(0.25, 0.35), W * rng.uniform(0.65, 0.75)]
    crater = W / 2 + rng.uniform(-12, 12)
    waves = [(a, rng.uniform(0.8, 1.6) * (k + 1) * math.pi / W * (2 + k), rng.uniform(0, 2 * math.pi))
             for k, a in enumerate(amps)]
    hs = []
    for c in range(W):
        h = base + sum(a * math.sin(f * c + ph) for a, f, ph in waves)
        if style == "mountains":  # one big ridge somewhere near the middle
            h += 45 * math.exp(-((c - W / 2 - rng.uniform(-1, 1)) / 34) ** 2)
        elif style == "snow":  # two jagged white peaks
            h += sum(32 * math.exp(-((c - px) / 24) ** 2) for px in peaks) + 3 * math.sin(c * 0.9)
        elif style == "volcano":  # a cone in the middle with a lava-filled crater
            h += 72 * math.exp(-((c - crater) / 42) ** 2)
            if abs(c - crater) < 15:
                h = min(h, 2 + (abs(c - crater) / 15) ** 2 * (h - 2))
        hs.append(h)
    margin = 22
    span = (W - 2 * margin) / max(1, n - 1) if n > 1 else 0
    xs = [margin + k * span + rng.uniform(-0.14, 0.14) * span for k in range(n)] if n > 1 else [W / 2]
    xs = [min(W - margin, max(margin, x)) for x in xs]
    if style == "mountains" and n == 2:  # two cannons each side of the ridge, not on it
        xs = [margin + rng.uniform(0, 30), W - margin - rng.uniform(0, 30)]
    if style == "volcano":  # nobody starts in (or on the lip of) the crater
        xs = sorted(x if abs(x - crater) >= 34 else crater + (34 if x >= crater else -34) for x in xs)
    if style == "islands":  # a channel of sea between each pair of neighbours
        for a, b in zip(xs, xs[1:]):
            m, half = (a + b) / 2 + rng.uniform(-6, 6), min(16.0, (b - a) / 4)
            for c in range(max(0, int(m - half)), min(W, int(m + half) + 1)):
                k = abs(c - m) / half
                hs[c] = min(hs[c], 2 + k * k * (hs[c] - 2))
    terrain = [int(round(min(H - 40, max(0, h)))) for h in hs]
    for x in xs:  # a flat pad for each cannon, safely above the sea
        c = int(x)
        top = max(WATER + 14, min(H - 50, terrain[c]))
        for k in range(max(0, c - 6), min(W, c + 7)):
            terrain[k] = top
    return terrain, xs


def bounce_off(terrain, x, vx, vy):
    """A grenade's velocity after it strikes the ground at x: reflected off the slope there, with some speed lost."""
    c = int(x)
    slope = (terrain[min(W - 1, c + 2)] - terrain[max(0, c - 2)]) / 4
    n = math.hypot(slope, 1.0)
    nx, ny = -slope / n, 1.0 / n
    into = vx * nx + vy * ny
    if into >= 0:
        return vx, vy
    return (vx - into * nx) * ROLL - into * nx * BOUNCE, (vy - into * ny) * ROLL - into * ny * BOUNCE


def fly(terrain, tanks, owner, x, y, vx, vy, ax, split=False, record=True, step0=0, at=0, by=None, shell="shell", water=WATER):
    """Fly one shell; returns a list of segments {f: frames, at: first frame's index, boom: {...} | None}.
    A splitter's segment ends at the top of its arc and three more segments carry on from there.
    `tanks` is [[x, y, hp], ...]; the shooter's own cannon can't stop the shell until it has left it."""
    frames, t, step = [], 0.0, step0
    armed = owner is None
    end = None
    bouncy = shell == "grenade"
    if bouncy:
        ax *= GRENADE_WIND
    drill = shell == "drill"
    dug, tunnel = None, []   # ⛏️ how far it has bored, and the tunnel's points
    while t < MAX_T:
        if bouncy and t >= FUSE:
            end = {"kind": "ground", "x": x, "y": y, "hit": None}
            break
        px, pvy = x, vy
        boring = dug is not None and drill
        if not boring:
            vx += ax * DT
            vy -= G * DT
        x += vx * DT
        y += vy * DT
        t += DT
        step += 1
        if boring:
            dug += math.hypot(vx, vy) * DT
            if step % 6 == 0:
                tunnel.append([round(x, 1), round(y, 1)])
        if record and step % FRAME == 0:
            frames.append([round(x, 1), round(y, 1)])
        if x < 0 or x >= W:
            end = {"kind": "off", "x": x, "y": y, "hit": None}
            break
        if split and pvy > 0 >= vy:
            seg = {"f": frames, "at": at, "boom": None, "by": by, "shell": shell, "t": t}
            out = [seg]
            for dvx in (-SPLIT_SPREAD, 0.0, SPLIT_SPREAD):
                for s in fly(terrain, tanks, owner, x, y, vx + dvx, vy, ax, False, record, step,
                             at + len(frames), by, shell, water):
                    s["t"] = s.get("t", 0) + t
                    out.append(s)
            return out
        hit = None
        for j, (tx, ty, hp) in enumerate([] if bouncy else tanks):
            if hp <= 0:
                continue
            d = math.hypot(x - tx, y - (ty + TANK_UP))
            if j == owner and not armed:
                if d > TANK_R + 3:
                    armed = True
                continue
            if d < TANK_R:
                hit = j
                break
        if hit is not None:
            end = {"kind": "tank", "x": x, "y": y, "hit": hit}
            break
        if boring:
            if y < 1 or dug >= DRILL_LEN:
                end = {"kind": "ground", "x": x, "y": max(1.0, y), "hit": None}
                break
            if y > terrain[int(x)] + 1:  # bored right through: it flies on as a plain shell
                drill = False
            continue
        surface = max(terrain[int(x)], water)
        if y <= surface and drill and terrain[int(x)] >= water:  # ⛏️ strikes the ground: start boring
            dug = 0.0
            vx, vy = vx * DRILL_SLOW, vy * DRILL_SLOW
            tunnel.append([round(x, 1), round(y, 1)])
            continue
        if y <= surface and bouncy and terrain[int(x)] >= water:
            if surface - y > 3 and terrain[int(px)] < y:  # ran into the side of a cliff: come back off it
                x, vx = px, -vx * BOUNCE
            else:
                y = float(surface)
                vx, vy = bounce_off(terrain, x, vx, vy)
            continue
        if y <= surface:
            end = {"kind": "water" if terrain[int(x)] < water else "ground", "x": x, "y": float(surface), "hit": None}
            break
    if end is None:
        end = {"kind": "lost", "x": x, "y": y, "hit": None}
    if record and (not frames or frames[-1] != [round(end["x"], 1), round(end["y"], 1)]):
        frames.append([round(end["x"], 1), round(end["y"], 1)])
    end["x"], end["y"] = round(end["x"], 1), round(end["y"], 1)
    if tunnel:
        end["tunnel"] = tunnel + [[end["x"], end["y"]]]
    return [{"f": frames, "at": at, "boom": end if end["kind"] not in ("off", "lost") else None, "end": end,
             "by": by, "shell": shell, "t": t, "n": step - step0}]


def launch(tank, angle, power):
    """Where the shell leaves the barrel, and its velocity: angle in degrees (0 = right, 90 = straight up)."""
    a = math.radians(angle)
    x, y = tank[0] + BARREL * math.cos(a), tank[1] + TANK_UP + BARREL * math.sin(a)
    v = VMAX * power
    return x, y, v * math.cos(a), v * math.sin(a)


def carve(terrain, x, y, r):
    """Blow a circle out of the ground; earth above the hole slumps down into it."""
    for c in range(max(0, int(x - r)), min(W, int(x + r) + 1)):
        dx = c + 0.5 - x
        if abs(dx) >= r:
            continue
        dy = math.sqrt(r * r - dx * dx)
        h = terrain[c]
        removed = max(0.0, min(h, y + dy) - max(0.0, y - dy))
        terrain[c] = max(0, int(round(h - removed)))


def mound(terrain, x, y, r):
    """Heap a circle of earth up where the dirt bomb landed."""
    for c in range(max(0, int(x - r)), min(W, int(x + r) + 1)):
        dx = c + 0.5 - x
        if abs(dx) >= r:
            continue
        top = y + math.sqrt(r * r - dx * dx) * 0.9
        terrain[c] = max(terrain[c], int(round(min(H - 12, top))))


def blast_damage(dmg, r, d):
    """Damage at distance d from a blast's centre (to a cannon's centre): full near the middle, none past r + TANK_R."""
    reach = r + TANK_R
    if d >= reach:
        return 0
    return int(round(dmg * min(1.0, 1.25 * (1 - d / reach))))


class Cannon(Game):
    id = "cannon"
    solo_bots = 2
    category = "action"
    howto = [
        "On your turn, aim your cannon: drag back from it like a slingshot, or use ◀ ▶ for the angle and − + for the power. Pick a shell and 🔥 Fire. The aim guide shows only the start of the arc.",
        "🚶 Before you fire you can walk a little way: find a better angle or get out of a hole. Steep walls stop you, long drops hurt and the sea sinks you. (Not in ⚡ All at once.)",
        "📦 Supply crates drop onto the hills: walk (or warp) into one for ❤️ or extra shells. A blast destroys it.",
        "The wind (top corner) changes every turn and pushes shells sideways. Your last shot's trail stays as a dashed line, to help you adjust.",
        "🎯 Two direct hits in a row earn a free Big Bang.",
        "Blasts hurt every cannon nearby (yours too) and blow craters. A cannon whose ground is blown away drops, and a long drop hurts. Sink into the sea and you're out.",
        "Shells: 🔵 plain (endless), 💥 Big Bang (huge blast), ✨ Splitter (splits in three at the top of its arc), 🪨 Dirt Bomb (builds a wall), 💣 Grenade (bounces, 3-second fuse), 🌀 Warp (jump to where it lands), ⛏️ Driller (bores through a hill, then blows), ✈️ Air strike (five bombs drop in a line where it lands). Dirt Bomb and Grenade twice a round, the rest once.",
        "💨 Blasts shove cannons sideways: a big hit can push you off a ledge or into the sea. On ❄️ Snow peaks you slide further.",
        "🌊 Sudden death (an option, on by default): after four turns each, the sea (or 🌋 lava) rises every turn. Get to high ground!",
        "🔥 Last stand (an option, on by default): the first time a cannon drops to 30 ❤️ or less in a round, it is handed a free Big Bang.",
        "Last cannon standing wins the round; most rounds wins. ⚡ All at once (an option): everyone aims in secret and the shells fly together.",
        "With the full aim guide, the preview follows bounces, splits, drills and air strikes, with a ring as big as each blast.",
    ]
    name = "Cannon Hills"
    icon = "💥"
    blurb = "Lob shells over 3D hills: allow for the wind, blow craters, knock rivals into the rising sea. Last cannon standing wins."
    min_players = 2
    max_players = 6
    badges = {**Game.badges,
              "direct": ("🎯", "Direct hit", "Land a shell right on a rival's cannon"),
              "comeback": ("🪃", "Comeback", "Win a round on under 20 ❤️")}
    settings_schema = {
        "rounds": ("Rounds", [(3, "3"), (1, "1"), (5, "5")], 3),
        "wind": ("Wind", [("light", "🍃 Light"), ("wild", "🌪️ Wild"), ("off", "Off")], "light"),
        "terrain": ("Terrain", [("rolling", "🎲 Rolling hills"), ("mountains", "⛰️ Mountains"), ("islands", "🏝️ Islands"), ("snow", "❄️ Snow peaks"), ("volcano", "🌋 Volcano")], "rolling"),
        "sudden": ("🌊 Sudden death", [(1, "On: the sea rises after 4 turns each"), (0, "Off")], 1),
        "grit": ("🔥 Last stand", [(1, "On: a free Big Bang at 30 ❤️"), (0, "Off")], 1),
        "volley": ("Firing", [(0, "Take turns"), (1, "⚡ All at once")], 0),
        "guide": ("Aim guide", [("short", "Short: the first bit of the arc"), ("none", "None"), ("full", "Full preview (easy)")], "short"),
    }
    # games saved before walking and crates have none of these
    fuel, crate, turns = WALK, None, 0
    # ...nor sudden death, knockback stats or the recap
    water, stats, round_stats = WATER, None, None

    # -- setup

    def start(self, seated, rng):
        self.rng = rng
        self.seats = [p.id for p in seated]
        n = len(self.seats)
        self.wins = [0] * n
        self.dealt = [0] * n
        self.round_no = 0
        self.shot, self.shot_id = None, 0
        self.between = False
        style = {"rolling": "Rolling hills", "mountains": "Mountains", "islands": "Islands", "snow": "Snow peaks", "volcano": "a Volcano"}[self.s.get("terrain", "rolling")]
        rounds = self.s.get("rounds", 3)
        self.room.add_log(f"💥 Cannon Hills: {rounds} round{'s' if rounds != 1 else ''} on {style}. Last cannon standing takes each round.", "big")
        self.new_round()

    @property
    def volley(self):
        return bool(self.s.get("volley"))

    def pl(self, i):
        return self.room.players.get(self.seats[i])

    def seat(self, p):
        return self.seats.index(p.id) if p.id in self.seats else None

    def name_of(self, i):
        p = self.pl(i)
        return p.name if p else "?"

    def present(self, i):
        p = self.pl(i)
        return bool(p and not p.eliminated)

    def alive(self):
        return [i for i in range(len(self.seats)) if self.tanks[i][2] > 0 and self.present(i)]

    def new_round(self):
        self.between = False
        self.streak = {}
        self.hit_now = set()
        self.mark_round()
        self.round_no += 1
        n = len(self.seats)
        self.terrain, xs = make_terrain(self.rng, self.s.get("terrain", "rolling"), n)
        order = list(range(n))
        self.rng.shuffle(order)
        self.tanks = [None] * n
        for slot, i in enumerate(order):
            x = xs[slot]
            self.tanks[i] = [round(x, 1), float(ground_at(self.terrain, x)), HP if self.present(i) else 0]
        self.ammo = [{k: v[4] for k, v in SHELLS.items() if v[4] is not None and k not in HIDDEN} for _ in range(n)]
        self.trails = [None] * n
        self.grit = set()  # cannons that have already had their last-stand Big Bang this round
        self.fired = [0] * n
        self.crate, self.turns, self.fuel = None, 0, WALK
        self.water = WATER
        self.stats = {"dealt": [0] * n, "ko": [0] * n, "own": [0] * n, "best": None, "drop": None, "knock": None}
        self.round_stats = None
        self.shot = None
        self.locked = {}
        self.ready_at = 0.0
        self.new_wind()
        self.room.add_log(f"🏔️ Round {self.round_no} of {self.s.get('rounds', 3)}.")
        if self.volley:
            self.open_volley(0.0, fresh=True)
        else:
            # who starts moves round the table each round
            self.next_turn((self.round_no - 2) % n)

    def new_wind(self):
        top = WIND.get(self.s.get("wind", "light"), 5)
        self.wind = self.rng.randint(-top, top) if top else 0

    # -- 🌊 sudden death

    @property
    def liquid(self):
        return "lava" if self.s.get("terrain") == "volcano" else "sea"

    def rise_after(self):
        """Turns played (volleys in ⚡ mode) before the sea starts rising."""
        return SUDDEN_AFTER * (1 if self.volley else len(self.seats))

    def rise(self):
        """A new turn: once sudden death is on, the sea (or lava) comes up and takes whoever it covers.
        True when that ended the round."""
        if not self.s.get("sudden", 1) or self.turns < self.rise_after() or self.water >= SEA_MAX:
            return False
        first = self.water == WATER
        self.water = min(SEA_MAX, self.water + SEA_RISE)
        what = "lava" if self.liquid == "lava" else "sea"
        if first:
            self.moment(f"🌊 Sudden death: the {what} is rising!", "bad", "alarm")
            self.room.add_log(f"🌊 Sudden death: the {what} rises {SEA_RISE} every turn from now on.", "big")
        for j, n, drown in self.settle():
            if drown:
                self.room.add_log(f"🌊 The {what} swallows {self.name_of(j)}'s cannon!", "big")
        self.settle_crate()
        return self.round_over()

    # -- turns

    def next_turn(self, after, wait=0.0):
        n = len(self.seats)
        if self.rise():
            return
        for k in range(1, n + 1):
            i = (after + k) % n
            if self.tanks[i][2] > 0 and self.present(i):
                self.room.begin_turn(self.seats[i])
                self.fuel = WALK
                self.turns += 1
                if self.turns % CRATE_EVERY == 0 and not self.crate:
                    self.drop_crate()
                r = self.room
                if wait:  # nobody fires again until this shell has landed on screen
                    if self.pl(i).bot:
                        r.bot_at = max(r.bot_at, time.time() + wait + 0.6)
                    if r.deadline:
                        r.deadline += wait
                return
        self.end_round()

    # -- 🚶 walking and 📦 crates

    def drop_crate(self):
        for _ in range(12):
            x = self.rng.uniform(10, W - 10)
            y = ground_at(self.terrain, x)
            if y > self.water and all(t[2] <= 0 or abs(t[0] - x) > 22 for t in self.tanks):
                self.crate = [round(x, 1), float(y), self.rng.choice(CRATE_KINDS)]
                self.room.add_log("📦 A supply crate drops onto the hills.", "info")
                return

    def take_crate(self):
        """Whoever is standing on the crate gets what's in it."""
        if not self.crate:
            return
        x, y, kind = self.crate
        for i, t in enumerate(self.tanks):
            if t[2] > 0 and abs(t[0] - x) <= 7 and abs(t[1] - y) <= 9:
                self.crate = None
                if kind == "health":
                    got = min(CRATE_HP, HP - t[2])
                    t[2] += got
                    text = f"❤️ +{got}"
                else:
                    self.ammo[i][kind] = self.ammo[i].get(kind, 0) + 1
                    text = f"{SHELLS[kind][0]} {SHELLS[kind][1]}"
                self.moment(f"📦 {self.name_of(i)} grabs a crate: {text}", "gold", "fanfare")
                self.room.add_log(f"📦 {self.name_of(i)} opens a crate: {text}.", "power")
                return

    def settle_crate(self):
        if self.crate:
            y = ground_at(self.terrain, self.crate[0])
            if y < self.water:
                self.crate = None
            else:
                self.crate = [self.crate[0], float(y), self.crate[2]]

    def walk_to(self, i, direction):
        """The spot one step away in `direction`, or why the cannon can't go there."""
        t = self.tanks[i]
        x = t[0] + direction * STRIDE
        if not 4 <= x <= W - 4:
            return None, "That's the edge of the range."
        if ground_at(self.terrain, x) - t[1] > CLIMB:
            return None, "Too steep to climb."
        if any(j != i and o[2] > 0 and abs(o[0] - x) < GAP and abs(o[0] - x) < abs(o[0] - t[0]) for j, o in enumerate(self.tanks)):
            return None, "Another cannon is in the way."
        return x, None

    def walk(self, i, direction):
        if self.fuel < STRIDE:
            raise GameError("No steps left this turn.")
        x, why = self.walk_to(i, direction)
        if why:
            raise GameError(why)
        self.fuel -= STRIDE
        self.tanks[i][0] = round(x, 1)
        for j, n, drown in self.settle():
            if drown:
                self.room.add_log(f"🌊 {self.name_of(j)} walks into the sea!", "power")
            elif n:
                self.room.add_log(f"🪂 {self.name_of(j)} drops and takes {n}.", "power")
        self.take_crate()
        if self.tanks[i][2] <= 0 and not self.round_over():
            self.next_turn(i)

    def open_volley(self, wait, fresh=False):
        """⚡ All at once: everyone still standing aims in secret; the shells fly when all are locked in."""
        r = self.room
        if not fresh and self.rise():
            return
        self.turns += 1
        r.turn = None
        self.locked = {}
        self.ready_at = time.time() + wait
        t = r.settings.get("timer")
        r.deadline = self.ready_at + t if t else None
        r.bot_at = max(r.bot_at, self.ready_at + random.uniform(0.6, 1.4))

    def waiting_on(self):
        return [i for i in self.alive() if i not in self.locked]

    # -- actions

    def act(self, p, a):
        if a.get("type") not in ("fire", "walk"):
            raise GameError("Unknown action.")
        i = self.seat(p)
        if i is None:
            raise GameError("You're not in this game.")
        if self.between:
            raise GameError("The next round is coming up.")
        if a["type"] == "walk":
            if self.volley:
                raise GameError("No walking when everyone fires at once.")
            self.require_turn(p)
            if self.tanks[i][2] <= 0:
                raise GameError("Your cannon is out this round.")
            if type(a.get("dir")) is not int or a["dir"] not in (-1, 1):
                raise GameError("Walk left or right.")
            return self.walk(i, a["dir"])
        ang, pw, shell = a.get("angle"), a.get("power"), a.get("shell", "shell")
        if not all(isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v) for v in (ang, pw)):
            raise GameError("Bad shot.")
        if not 0 <= ang <= 180 or not 0 <= pw <= 1:
            raise GameError("Bad shot.")
        if shell not in SHELLS or shell in HIDDEN:
            raise GameError("Unknown shell.")
        if self.tanks[i][2] <= 0:
            raise GameError("Your cannon is out this round.")
        if SHELLS[shell][4] is not None and self.ammo[i].get(shell, 0) <= 0:
            raise GameError(f"No {SHELLS[shell][1]} left this round.")
        if self.volley:
            if i in self.locked:
                raise GameError("You've already locked in.")
            if time.time() < self.ready_at - 0.3:
                raise GameError("Wait for the shells to land.")
            self.locked[i] = (float(ang), float(pw), shell)
            if not self.waiting_on():
                self.volley_fire()
            return
        self.require_turn(p)
        self.fire_turn(i, float(ang), float(pw), shell)

    def fire_turn(self, i, ang, pw, shell):
        wait = self.resolve([(i, ang, pw, shell)])
        self.new_wind()
        if not self.round_over():
            self.next_turn(i, wait)

    def volley_fire(self):
        shots = [(i, *self.locked[i]) for i in sorted(self.locked)]
        wait = self.resolve(shots) if shots else 0.0
        self.locked = {}
        self.new_wind()
        if not self.round_over():
            self.open_volley(wait)

    def resolve(self, shots):
        """Fly every shot against the ground as it is now, then set off the blasts in the order they land.
        Returns how long the shot takes to play back in the browsers."""
        before = list(self.terrain)
        tanks_before = [list(t) for t in self.tanks]
        segs = []
        for i, ang, pw, shell in shots:
            if SHELLS[shell][4] is not None:
                self.ammo[i][shell] -= 1
            self.fired[i] += 1
            x, y, vx, vy = launch(self.tanks[i], ang, pw)
            path = fly(self.terrain, self.tanks, i, x, y, vx, vy, self.wind * WIND_K, split=shell == "split", by=i, shell=shell, water=self.water)
            segs.extend(path)
            if shell == "air" and path[-1]["boom"]:
                segs.extend(self.air_strike(i, path[-1]))
            first = path[0]["f"]
            self.trails[i] = [[round(x, 1), round(y, 1)]] + first[::2] + ([first[-1]] if first and len(first) % 2 == 0 else [])
            icon, nm = SHELLS[shell][0], SHELLS[shell][1]
            if shell != "shell":
                self.room.add_log(f"{icon} {self.name_of(i)} fires a {nm}.", "question")
            if not any(s["boom"] for s in path):
                end = path[-1].get("end") or {}
                self.room.add_log(f"💨 {self.name_of(i)}'s shell sails {'off the range' if end.get('kind') == 'off' else 'away'}.", "info")
        booms = []
        self.hit_now = set()
        self.shot_dmg = {}
        water0 = self.water
        for s in sorted((s for s in segs if s["boom"]), key=lambda s: s["t"]):
            b = s["boom"]
            booms.append(self.blast(s["by"], s["shell"], b, s["at"] + len(s["f"]) - 1))
        st = self.stats
        if st is not None:  # 🏅 the round's best shot: the most damage one shot (all its bomblets) did to others
            for i, n in self.shot_dmg.items():
                if n > 0 and (not st["best"] or n > st["best"][0]):
                    st["best"] = [n, i, next(sh[3] for sh in shots if sh[0] == i)]
        streak = getattr(self, "streak", None)
        if streak is None:
            streak = self.streak = {}
        for i in {sh[0] for sh in shots}:   # 🎯 two direct hits in a row on your own shots earns a free Big Bang
            streak[i] = streak.get(i, 0) + 1 if i in self.hit_now else 0
            if streak[i] >= STREAK_HITS and self.present(i):
                streak[i] = 0
                self.ammo[i]["big"] = self.ammo[i].get("big", 0) + 1
                self.moment(f"🎯🎯 {self.name_of(i)}: back-to-back direct hits, a free Big Bang!", "gold", "fanfare")
        self.shot_id += 1
        self.shot = {
            "id": self.shot_id, "by": [sh[0] for sh in shots], "wind": self.wind,
            "paths": [{"f": s["f"], "at": s["at"], "by": s["by"], "shell": s["shell"]} for s in segs],
            "booms": booms, "before": before, "tanksBefore": tanks_before, "t0": round(time.time(), 3), "water": water0,
        }
        last = max([s["at"] + len(s["f"]) for s in segs] + [0])
        return last / 30 + (1.0 if booms else 0.3)

    def air_strike(self, i, marker):
        """✈️ The bombs an air strike's marker calls in: a line of them dropping across where it landed."""
        land = marker["boom"]
        mark_at = marker["at"] + len(marker["f"]) - 1
        out = []
        for k in range(AIR_N):
            bx = land["x"] + (k - AIR_N // 2) * AIR_GAP
            if not 1 <= bx <= W - 2:
                continue
            at = mark_at + AIR_DELAY + k * AIR_STAGGER
            for seg in fly(self.terrain, self.tanks, None, bx, H + 12.0, 0.0, -45.0, self.wind * WIND_K, by=i, shell="airbomb",
                           at=at, water=self.water):
                seg["t"] = at / 30 + seg["t"]
                out.append(seg)
        return out

    def slide(self, j, dist, direction):
        """💨 Shove a cannon sideways, a column at a time: a steep rise or another cannon stops it, a ledge doesn't."""
        t = self.tanks[j]
        moved = 0.0
        while moved + 1 <= dist:
            x = t[0] + direction
            if not 4 <= x <= W - 4:
                break
            if ground_at(self.terrain, x) - ground_at(self.terrain, t[0]) > CLIMB:
                break
            if any(k != j and o[2] > 0 and abs(o[0] - x) < GAP and abs(o[0] - x) < abs(o[0] - t[0]) for k, o in enumerate(self.tanks)):
                break
            t[0] = round(x, 1)
            moved += 1
        return moved

    def blast(self, by, shell, b, at):
        icon, nm, r, dmg, _, _ = SHELLS[shell]
        x, y = b["x"], b["y"]
        hurt = []
        if shell == "warp":
            return self.warp(by, b, at)
        if shell == "air":
            self.room.add_log(f"✈️ {self.name_of(by)} calls in an air strike!", "power")
            return self.boom_view(by, "air", b, at, [])
        for tx, ty in b.get("tunnel") or []:  # ⛏️ the driller's tunnel
            carve(self.terrain, tx, ty, 3)
        if self.crate and shell != "dirt" and math.hypot(x - self.crate[0], y - self.crate[1]) < r:
            self.crate = None
            self.room.add_log("📦 The crate is blown to bits.", "info")
        if shell == "dirt":
            mound(self.terrain, x, y, r)
        else:
            carve(self.terrain, x, y, r)
            for j, t in enumerate(self.tanks):
                if t[2] <= 0:
                    continue
                n = dmg if b["hit"] == j else blast_damage(dmg, r, math.hypot(x - t[0], y - (t[1] + TANK_UP)))
                if n <= 0:
                    continue
                n = min(n, t[2])
                t[2] -= n
                hurt.append([j, n])
                st = self.stats
                if j != by:
                    self.dealt[by] += n
                    if st is not None:
                        st["dealt"][by] += n
                    sd = getattr(self, "shot_dmg", None)
                    if sd is not None:
                        sd[by] = sd.get(by, 0) + n
                elif st is not None:
                    st["own"][by] += n
            if b["hit"] is not None and b["hit"] != by and self.present(by):
                self.award(self.seats[by], "direct")
                self.hit_now.add(by)
            # 💨 knockback: whoever the blast hurt is shoved away from it
            slip = SNOW_SLIP if self.s.get("terrain") == "snow" else 1.0
            for j, n in hurt:
                t = self.tanks[j]
                if t[2] <= 0 or not dmg or abs(t[0] - x) < 2:  # straight down on top of it: it just drops into the hole
                    continue
                direction = 1 if t[0] > x or (t[0] == x and t[0] < W / 2) else -1
                moved = self.slide(j, KNOCK * slip * min(1.0, n / dmg), direction)
                st = self.stats
                if st is not None and moved >= 3 and (not st["knock"] or moved > st["knock"][0]):
                    st["knock"] = [int(moved), j]
        falls = self.settle()
        self.settle_crate()
        self.take_crate()
        names = []
        for j, n in hurt:
            names.append(f"{'themselves' if j == by else self.name_of(j)} −{n}")
        if hurt:
            self.room.add_log(f"💥 {self.name_of(by)} hits " + ", ".join(names) + ("  🎯 Direct hit!" if b["hit"] is not None and b["hit"] != by else ""), "power")
            others = [j for j, n in hurt if j != by]
            if len(others) >= 2:
                self.moment(f"💥 {self.name_of(by)}: DOUBLE HIT", "gold", "boom")
            elif b["hit"] is not None and b["hit"] != by:
                self.moment(f"🎯 {self.name_of(by)}: DIRECT HIT", "gold", "boom")
            elif not others:
                self.moment(f"🤕 {self.name_of(by)} shelled themselves", "bad", None)
        elif shell == "dirt":
            self.room.add_log(f"🪨 {self.name_of(by)} heaps up a mound.", "info")
        elif b["kind"] == "water":
            self.room.add_log(f"🌊 {self.name_of(by)}'s shell splashes into the sea.", "info")
        else:
            self.room.add_log(f"🕳️ {self.name_of(by)} blows a crater.", "info")
        if self.s.get("grit", 1):
            for j, t in enumerate(self.tanks):
                if 0 < t[2] <= GRIT_HP and j not in getattr(self, "grit", set()) and self.present(j):
                    self.grit = getattr(self, "grit", set()) | {j}
                    self.ammo[j]["big"] = self.ammo[j].get("big", 0) + 1
                    self.moment(f"🔥 {self.name_of(j)}: last stand, a free Big Bang!", "gold", "fanfare")
        for j, n, drown in falls:
            if drown:
                self.room.add_log(f"🌊 {self.name_of(j)} slides into the sea!", "power")
            elif n:
                self.room.add_log(f"🪂 {self.name_of(j)} drops and takes {n}.", "power")
        for j, t in enumerate(self.tanks):
            if t[2] <= 0 and any(h[0] == j for h in hurt + [[f[0]] for f in falls]):
                self.room.add_log(f"💀 {self.name_of(j)}'s cannon is out!", "big")
                if j != by and self.stats is not None:
                    self.stats["ko"][by] += 1
        return self.boom_view(by, shell, b, at, hurt + [[j, n] for j, n, _ in falls if n])

    def boom_view(self, by, shell, b, at, hurt):
        return {"at": at, "x": b["x"], "y": b["y"], "r": SHELLS[shell][2], "shell": shell, "by": by, "kind": b["kind"],
                "hit": b["hit"], "dmg": hurt, "terrain": list(self.terrain), "tanks": [list(t) for t in self.tanks]}

    def warp(self, by, b, at):
        """🌀 The shooter's cannon jumps to where the warp shell came down (beside any cannon already there)."""
        t = self.tanks[by]
        x = min(W - 4.0, max(4.0, b["x"]))
        for o in self.tanks:
            if o is not t and o[2] > 0 and abs(o[0] - x) < GAP:
                x = min(W - 4.0, max(4.0, o[0] + (GAP if x >= o[0] else -GAP)))
        if t[2] > 0 and b["kind"] != "water" and ground_at(self.terrain, x) >= self.water:
            t[0], t[1] = round(x, 1), float(ground_at(self.terrain, x))
            self.room.add_log(f"🌀 {self.name_of(by)} warps across the hills.", "power")
            self.take_crate()
        else:
            self.room.add_log(f"🌀 {self.name_of(by)}'s warp fizzles.", "info")
        return self.boom_view(by, "warp", b, at, [])

    def settle(self):
        """Drop cannons whose ground has gone onto the new surface (and lift any a mound has covered)."""
        falls = []
        for j, t in enumerate(self.tanks):
            if t[2] <= 0:
                continue
            g = ground_at(self.terrain, t[0])
            if g < self.water:
                t[1] = float(self.water - 3)
                falls.append((j, t[2], True))
                t[2] = 0
                continue
            drop = t[1] - g
            t[1] = float(g)
            st = self.stats
            if st is not None and drop > FALL_FREE and (not st["drop"] or drop > st["drop"][0]):
                st["drop"] = [round(drop), j]
            if drop > FALL_FREE:
                n = min(t[2], FALL_MAX, int(round((drop - FALL_FREE) * FALL_K)))
                if n:
                    t[2] -= n
                    falls.append((j, n, False))
        return falls

    # -- rounds

    def round_over(self):
        alive = self.alive()
        cap = SHOTS_CAP_SUDDEN if self.s.get("sudden", 1) else SHOTS_PER_ROUND
        capped = self.volley and max(self.fired) >= cap or not self.volley and sum(self.fired) >= cap * len(self.seats)
        if len(alive) <= 1 or capped:
            self.end_round(alive)
            return True
        return False

    def end_round(self, alive=None):
        r = self.room
        alive = self.alive() if alive is None else alive
        win = None
        if len(alive) == 1:
            win = alive[0]
        elif alive:
            top = max(self.tanks[i][2] for i in alive)
            best = [i for i in alive if self.tanks[i][2] == top]
            if len(best) == 1:
                win = best[0]
            r.add_log("⏳ Out of shells for this round: the most ❤️ takes it.", "info")
        if win is not None:
            self.wins[win] += 1
            hp = self.tanks[win][2]
            r.add_log(f"🏆 {self.name_of(win)} takes round {self.round_no} with ❤️ {hp} left.", "big")
            if hp < 20 and self.present(win):
                self.award(self.seats[win], "comeback")
        else:
            r.add_log(f"🤝 Round {self.round_no} is a draw: no cannon left standing.", "big")
        self.round_winner = win
        self.round_stats = self.recap()
        self.between = True
        r.turn = None
        wait = self.play_time()
        r.deadline = time.time() + wait + ROUND_PAUSE

    def recap(self):
        """🏅 The round's highlights, as lines for the between-rounds card."""
        st = self.stats
        if not st:
            return []
        nm = self.name_of
        out = []
        if st["best"]:
            n, i, shell = st["best"]
            out.append(["🎯", f"Best shot: {nm(i)}'s {SHELLS[shell][1]}, {n} damage"])
        top = max(range(len(self.seats)), key=lambda i: st["dealt"][i])
        if st["dealt"][top] > 0:
            out.append(["💥", f"Most damage: {nm(top)}, {st['dealt'][top]}"])
        ko = max(range(len(self.seats)), key=lambda i: st["ko"][i])
        if st["ko"][ko] > 0:
            out.append(["💀", f"Knockouts: {nm(ko)} ×{st['ko'][ko]}"])
        if st["knock"]:
            out.append(["💨", f"Furthest shoved: {nm(st['knock'][1])}, {st['knock'][0]} m"])
        if st["drop"]:
            out.append(["🪂", f"Longest drop: {nm(st['drop'][1])}, {st['drop'][0]} m"])
        own = max(range(len(self.seats)), key=lambda i: st["own"][i])
        if st["own"][own] > 0:
            out.append(["🙃", f"Own goals: {nm(own)} hit themselves for {st['own'][own]}"])
        if self.water > WATER:
            out.append(["🌊", f"The {'lava' if self.liquid == 'lava' else 'sea'} rose {self.water - WATER} m"])
        return out

    def play_time(self):
        if not self.shot:
            return 0.0
        last = max([p["at"] + len(p["f"]) for p in self.shot["paths"]] + [0])
        return last / 30 + 1.0

    def after_round(self):
        r = self.room
        self.between = False
        total = self.s.get("rounds", 3)
        left = total - self.round_no
        here = [i for i in range(len(self.seats)) if self.present(i)]
        ranked = sorted(here, key=lambda i: (self.wins[i], self.dealt[i]), reverse=True)
        clinched = len(ranked) > 1 and self.wins[ranked[0]] > self.wins[ranked[1]] + left
        if left <= 0 or clinched or len(here) <= 1:
            if not ranked:
                return r.finish(None, "Everyone left.")
            top = ranked[0]
            tied = [i for i in ranked if (self.wins[i], self.dealt[i]) == (self.wins[top], self.dealt[top])]
            if len(tied) > 1:
                return r.finish(None, f"🤝 A tie between {' & '.join(self.name_of(i) for i in tied)}.", draw=True)
            w = self.wins[top]
            extra = "" if len(ranked) < 2 or w > self.wins[ranked[1]] else f" (most damage dealt: {self.dealt[top]})"
            return r.finish(self.pl(top), f"🏆 {self.name_of(top)} wins Cannon Hills with {w} round{'s' if w != 1 else ''}{extra}!")
        self.new_round()

    def on_timeout(self):
        r = self.room
        if self.between:
            return self.after_round()
        if self.volley:
            for i in self.waiting_on():
                r.add_log(f"⏰ {self.name_of(i)} holds fire.", "power")
            return self.volley_fire()
        i = self.seats.index(r.turn)
        r.add_log(f"⏰ {self.name_of(i)} holds fire.", "power")
        self.fired[i] += 1  # a turn used, so a table of sleepers still reaches the round's end
        self.new_wind()
        if not self.round_over():
            self.next_turn(i)

    def on_leave(self, p):
        r = self.room
        p.eliminated = True
        r.add_log(f"{p.name} left the hills.")
        i = self.seat(p)
        if i is not None:
            self.locked.pop(i, None)
        left = r.contenders()
        if len(left) == 1 and r.phase == "playing":
            return r.finish(left[0], f"🏳️ Everyone else left — {left[0].name} wins!")
        if not left:
            return r.finish(None, "Everyone left.")
        if self.between:
            return
        if self.round_over():
            return
        if self.volley:
            if not self.waiting_on():
                self.volley_fire()
        elif r.turn == p.id:
            self.next_turn(i)

    # -- view

    def meta(self, p):
        i = self.seat(p)
        if i is None or not hasattr(self, "tanks"):
            return ""
        hp = self.tanks[i][2]
        lock = " · ✅" if self.volley and i in getattr(self, "locked", {}) and not self.between else ""
        return f"{'❤️ ' + str(hp) if hp > 0 else '💀'} · 🏆{self.wins[i]}{lock}"

    def final_scores(self):
        return {pid: self.wins[i] for i, pid in enumerate(self.seats)}

    def view(self, p):
        between = self.between
        return {"cannon": {
            "seats": self.seats, "me": self.seat(p), "w": W, "h": H, "water": self.water, "liquid": self.liquid,
            "sudden": bool(self.s.get("sudden", 1)), "rising": self.water > WATER,
            "riseIn": max(0, self.rise_after() - self.turns) if self.s.get("sudden", 1) else None,
            "recap": (self.round_stats or []) if between else None,
            "round": self.round_no, "rounds": self.s.get("rounds", 3), "style": self.s.get("terrain", "rolling"),
            "terrain": self.terrain, "tanks": self.tanks, "ammo": self.ammo, "wind": self.wind, "windMax": WIND.get(self.s.get("wind", "light"), 5),
            "wins": self.wins, "dealt": self.dealt, "shot": self.shot, "trails": self.trails,
            "fuel": self.fuel, "walk": WALK, "crate": self.crate, "guide": self.s.get("guide", "short"),
            "between": between, "roundWinner": getattr(self, "round_winner", None) if between else None,
            "volley": self.volley, "locked": sorted(self.locked) if self.volley else [],
            "readyIn": max(0.0, round(self.ready_at - time.time(), 2)) if self.volley else 0,
            "shells": [[k, v[0], v[1], v[4], v[5], v[2]] for k, v in SHELLS.items() if k not in HIDDEN],
            "standings": self.standings() if between and len(self.seats) > 1 else None,
        }}

    # -- bots: try lots of shots in the real physics (the wind is on screen for everyone), keep the best

    def plan_shot(self, i, level):
        me = self.tanks[i]
        rivals = [j for j in self.alive() if j != i]
        if not rivals:
            return 60.0, 0.5, "shell"
        rng = random
        ammo = self.ammo[i]
        ax = self.wind * WIND_K

        def aim_at(tx, ty, tries, kind="shell"):
            right = tx >= me[0]
            best, best_d = None, float("inf")
            cands = []
            for _ in range(tries):
                a = rng.uniform(12, 84) if rng.random() < 0.7 else rng.uniform(50, 88)
                cands.append((a if right else 180 - a, rng.uniform(0.25, 1.0)))
            def score(c):
                x, y, vx, vy = launch(me, *c)
                seg = fly(self.terrain, self.tanks, i, x, y, vx, vy, ax, record=False, shell=kind, water=self.water)[-1]
                e = seg["end"]
                if e["kind"] in ("off", "lost"):
                    return 400.0
                d = math.hypot(e["x"] - tx, e["y"] - ty)
                if math.hypot(e["x"] - me[0], e["y"] - me[1]) < 30:
                    d += 120  # don't blow yourself up
                return d
            for c in cands:
                d = score(c)
                if d < best_d:
                    best, best_d = c, d
            if level == "hard" or level == "normal":  # polish the best one
                for _ in range(tries // 3):
                    c = (min(180.0, max(0.0, best[0] + rng.gauss(0, 2.5))), min(1.0, max(0.1, best[1] + rng.gauss(0, 0.04))))
                    d = score(c)
                    if d < best_d:
                        best, best_d = c, d
            return best, best_d

        tries = {"easy": 25, "normal": 60, "hard": 120}.get(level, 60)
        # a hard bot low on ❤️ walls itself off with a dirt bomb now and then
        if level == "hard" and me[2] <= 30 and ammo.get("dirt", 0) and random.random() < 0.35:
            near = min(rivals, key=lambda j: abs(self.tanks[j][0] - me[0]))
            side = 1 if self.tanks[near][0] > me[0] else -1
            wx = min(W - 2, max(1, me[0] + side * 18))
            (a, pw), d = aim_at(wx, ground_at(self.terrain, wx), tries // 2)
            if d < 12:
                return a, pw, "dirt"
        if level == "easy":
            targets = [min(rivals, key=lambda j: abs(self.tanks[j][0] - me[0]))]
        elif level == "normal":
            targets = [min(rivals, key=lambda j: (self.tanks[j][2], abs(self.tanks[j][0] - me[0])))]
        else:
            targets = rivals
        best = None
        for j in targets:
            tx, ty, thp = self.tanks[j]
            shot, d = aim_at(tx, ty + TANK_UP, tries if len(targets) == 1 else max(30, tries * 2 // len(targets)))
            value = d - (100 - thp) * 0.15  # finish off the wounded
            if best is None or value < best[0]:
                best = (value, shot, d, j)
        _, (a, pw), d, j = best
        shell = "shell"
        thp = self.tanks[j][2]
        if level == "easy":
            if random.random() < 0.2:
                shell = random.choice([k for k in ("big", "split") if ammo.get(k, 0)] or ["shell"])
        elif d < 14:
            if ammo.get("big", 0) and (thp > 35 or level == "normal"):
                shell = "big"
            elif ammo.get("split", 0) and level == "hard" and d > 6:
                shell = "split"
        tx, ty = self.tanks[j][0], self.tanks[j][1] + TANK_UP
        if level != "easy" and shell == "shell" and d > 12 and ammo.get("drill", 0):  # ⛏️ bore through the ridge in the way
            bore, near = aim_at(tx, ty, tries, "drill")
            if near < min(10, d):
                (a, pw), shell, d = bore, "drill", near
        if level != "easy" and shell == "shell" and d > 10 and ammo.get("air", 0):  # ✈️ call bombs down on them
            mark, near = aim_at(tx, self.tanks[j][1], tries)
            if near < 16:
                (a, pw), shell, d = mark, "air", near
        if level != "easy" and shell == "shell" and d > 12 and ammo.get("grenade", 0):  # a lob round the hill
            lob, near = aim_at(self.tanks[j][0], self.tanks[j][1] + TANK_UP, tries, "grenade")
            if near < min(14, d):
                (a, pw), shell = lob, "grenade"
        noise_a, noise_p = {"easy": (4.0, 0.07), "normal": (1.4, 0.025), "hard": (0.5, 0.01)}.get(level, (1.4, 0.025))
        a = min(180.0, max(0.0, a + random.gauss(0, noise_a)))
        pw = min(1.0, max(0.05, pw * (1 + random.gauss(0, noise_p))))
        return round(a, 1), round(pw, 3), shell

    def bot_ready(self):
        if self.between:
            return False  # the pause between rounds runs on the clock
        if self.volley:
            return any(self.pl(i).bot for i in self.waiting_on())  # open_volley holds room.bot_at back until the shells land
        p = self.room.players.get(self.room.turn)
        return bool(p and p.bot)

    def bot_tick(self):
        if self.volley:
            for i in [i for i in self.waiting_on() if self.pl(i).bot]:
                self.locked[i] = self.plan_shot(i, self.pl(i).bot)
            if not self.waiting_on():
                self.volley_fire()
            return
        self.bot_turn(self.room.players[self.room.turn])

    def bot_walk(self, i, level):
        """Walk to a crate within reach, if the way there is safe: no drop and no sea."""
        if level == "easy" or self.volley or not self.crate or abs(self.crate[0] - self.tanks[i][0]) > self.fuel + 5:
            return
        direction = 1 if self.crate[0] > self.tanks[i][0] else -1
        while self.crate and self.fuel >= STRIDE and abs(self.crate[0] - self.tanks[i][0]) > 5:
            x, why = self.walk_to(i, direction)
            if why:
                return
            g = ground_at(self.terrain, x)
            if g < self.water + 2 or self.tanks[i][1] - g > FALL_FREE:
                return
            self.walk(i, direction)

    def bot_turn(self, p):
        i = self.seat(p)
        self.bot_walk(i, p.bot)
        self.fire_turn(i, *self.plan_shot(i, p.bot))
