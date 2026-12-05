"""Sheepdog Scramble: real-time herding on a shared meadow. Each player is a sheepdog; the sheep flock
(separation, cohesion, alignment, a lazy wander) and run from any dog that comes close. A sheep that
wanders into a pen scores for the pen's owner, whoever chased it there. 🗣️ Woof scatters every sheep
near you (cooldown). ✨ Golden sheep are worth 3 and skittish; at 🌙 dusk (the last 20 s) every sheep
counts double.

The server owns the physics (like Air Hockey): frame(now) runs at 60 fps, players send a target point
(where their finger is) and barks through on_input, and positions stream ~30/s over room.push_fast.

Meadow: x 0..W, y 0..H. Pens are half-discs of radius PEN centred on a point of the fence."""
import math
import time

from .base import Game, GameError

W, H = 1.0, 1.3
SHEEP_R, DOG_R, PEN = 0.02, 0.034, 0.13
DOG_SPEED = 0.62
CALM_SPEED, FLEE_SPEED, GOLD_FLEE = 0.1, 0.5, 0.66
FLEE_R, GOLD_FLEE_R = 0.2, 0.27
BARK_R, BARK_KICK, BARK_CD = 0.3, 0.85, 3.5
SEP_R, FLOCK_R = 0.055, 0.17
RESPAWN = 1.6           # s before a penned sheep is replaced by a new one in the middle
GOLD_EVERY = 16.0       # s between golden sheep (only one at a time) in a 90 s game; see gold_every()
GOLD_PACE = {60: 11.0, 90: 16.0, 150: 20.0}   # a quick game gets them sooner, so ✨ Gold rush (3) is in reach
BUMP_GAP = 0.6          # s between two "bump" events for the same pair of dogs
BARK_AIM = 0.45         # a woof is this much stronger straight ahead of the dog (and weaker behind it)
COUNTDOWN = 3.0
DASH_K, DASH_T, DASH_CD = 1.75, 0.6, 4.0   # 💨 dash: this much faster for DASH_T s, then a cooldown (#2463)
RAM_FLEE_R, RAM_SPEED = 0.1, 0.4         # 🐏 the stubborn ram only moves when a dog is right on it (or woofs)
BELL_R = 0.3                             # 🔔 sheep this close follow the bellwether
OBSTACLES = {  # meadow layouts (#2464): circles (x, y, r, kind) the sheep and dogs go round
    "open": [],
    "bales": [(0.5, 0.65, 0.065, "bale"), (0.24, 0.36, 0.05, "bale"), (0.76, 0.94, 0.05, "bale"),
              (0.24, 0.94, 0.05, "bale"), (0.76, 0.36, 0.05, "bale")],
    "pond": [(0.5, 0.65, 0.15, "pond")],
}
DUSK = 20.0             # the last seconds count double
CORNER = 0.15         # a chased sheep this close to a corner turns back out along the fence
FLOCK_WINDOW = 1.6      # sheep penned this close together by one pen count as one flock (a callout)
BOT = {  # reaction interval (s), speed, aim noise, barks?, chance per think to stop and sniff the grass (~1-2 s)
    "easy": (0.6, 0.36, 0.1, False, 0.1),
    "normal": (0.18, 0.52, 0.035, False, 0.0),
    "hard": (0.07, 0.62, 0.012, True, 0.0),
}


KIND = {"ram": 1, "bell": 2, "lamb": 3, "goat": 4, "mega": 5}
WORTH = {"ram": 2, "mega": 5, "goat": 0}   # points a sheep of that kind is worth (gold 3, the rest 1), ×2 at dusk
SIZE = {"mega": 1.9, "lamb": 0.6, "ram": 1.3}   # body size, × SHEEP_R
NAP_CHANCE, NAP_MAX = 0.012, 2       # 💤 per second a calm sheep may lie down (#2486); at most this many at once
LAMBS = 3                            # 🐑 spring lambs trailing their mothers (#2487)
STAMPEDE_N, STAMPEDE_T = 5, 1.4      # 🐂 this many fast sheep running together start a stampede (#2491)
EVENT_EVERY, EVENT_T = 25.0, 10.0    # 🎲 a meadow surprise every 25 s, for 10 s (#2492)
SPOT_EVERY, SPOT_WARN = 20.0, 3.0    # 🎵 the ×2 spotlight pen moves on every 20 s, warned 3 s ahead (#2494)
CLOVER_T, CLOVER_K, MUD_K = 3.0, 1.4, 0.55   # 🍀 clover speeds a dog up, 🟫 mud slows it (#2495)
OVERTIME = 15.0                      # ⚡ golden overtime when 1st place is tied (#2497)
MEGA_K, MEGA_CD = 1.5, 1.6           # 📣 a held woof: this much wider and stronger, with a longer rest (#2499)
WHISTLE_R, WHISTLE_CD, WHISTLE_T = 0.45, 5.0, 2.0   # 🎵 the shepherd's whistle lures calm sheep (#2500)
TREAT_EVERY, TREAT_T = 18.0, 5.0     # 🦴 a bone every 18 s; its power lasts 5 s (#2501)
RAID_CD = 8.0                        # 🦝 a raid on a rival's pen, then a rest (#2506)
CUP_ROUNDS, CUP_SECS, CUP_BREAK = 3, 45, 8.0   # 🏆 the 3-Pasture Cup (#2507): the break fits the round's show + standings
BREEDS = ("collie", "corgi", "golden", "husky", "aussie", "shiba")   # 🐕 coats (#2498)
PERSONAS = ("sweeper", "gold", "barker")   # 🤖 bot personalities (#2524)
ROUND_NAME = {1: "🌿 the open meadow", 2: "🌾 hay bales", 3: "🌙 the dusk frenzy — every sheep counts double!"}


def pen_slots(n):
    """Pen centres and their inward normals for n players, spread around the fence."""
    if n <= 4:
        slots = [(W / 2, H, 0, -1), (W / 2, 0, 0, 1), (0, H / 2, 1, 0), (W, H / 2, -1, 0)]
    else:
        slots = [(0.27, H, 0, -1), (0.73, 0, 0, 1), (0, H / 2, 1, 0), (W, H / 2, -1, 0), (0.73, H, 0, -1), (0.27, 0, 0, 1)]
    return slots[:n]


class Sheep:
    __slots__ = ("id", "x", "y", "vx", "vy", "gold", "wander", "scare", "kind", "chaser", "chaser_at", "nap", "stamp", "lure", "mum")

    def __init__(self, sid, x, y, gold, rng, kind=""):
        self.id, self.x, self.y, self.gold, self.kind = sid, x, y, gold, kind
        a = rng.uniform(0, 2 * math.pi)
        self.vx, self.vy = math.cos(a) * 0.03, math.sin(a) * 0.03
        self.wander = a
        self.scare = 0.0  # seconds of bark-panic left: runs flat out, ignores the flock
        self.chaser = None
        self.chaser_at = -99.0
        self.nap = 0.0     # 💤 seconds of nap left
        self.stamp = 0.0   # 🐂 seconds of stampede left
        self.lure = None   # 🎵 (dog, seconds left) while a whistle or a lantern draws it
        self.mum = None    # a lamb's mother (sheep id)


class Sheepdog(Game):
    id = "sheepdog"
    category = "action"
    solo_bots = 2
    howto = [
        "You're a sheepdog. Drag (or hold) where you want to run; WASD / arrows work too.",
        "Sheep run away from dogs. Get BEHIND them and push them into your pen (the one in your colour).",
        "A sheep that wanders into a pen scores for that pen's owner — even if a rival chased it there!",
        "🗣️ Woof (button or Space) scatters every sheep near you. ✨ Golden sheep are worth 3.",
        "🌙 Dusk: in the last 20 seconds every sheep counts double. Most sheep penned wins.",
    ]
    name = "Sheepdog Scramble"
    icon = "🐑"
    blurb = "Real-time herding: chase a flocking crowd of sheep into your pen before dusk."
    min_players = 1
    max_players = 6
    replayable = False
    badges = {**Game.badges, "flock": ("🐑", "Whole flock", "Pen 4 sheep in one rush"),
              "goldrush": ("✨", "Gold rush", "Pen 3 golden sheep in one game"),
              "buzzer": ("⏰", "Buzzer beater", "Pen a sheep in the final 2 seconds"),
              "pickpocket": ("🦊", "Pickpocket", "Score a sheep a rival just chased"),
              "silent": ("🤐", "Silent shepherd", "Win a match without using Woof"),
              "nightowl": ("🦉", "Night owl", "Pen 6 sheep during Dusk")}
    settings_schema = {
        "secs": ("Length", [(90, "90 s"), (60, "60 s (quick)"), (150, "150 s (long)")], 90),
        "flock": ("Sheep", [(1, "🐑 Normal flock"), (0, "Small flock"), (2, "🐑🐑 Huge flock")], 1),
        "gold": ("✨ Golden sheep", [(True, "On"), (False, "Off")], True),
        "bark": ("🗣️ Woof", [(True, "On"), (False, "Off")], True),
        "dash": ("💨 Dash", [(True, "On"), (False, "Off")], True),
        "meadow": ("Meadow", [("open", "🌿 Open meadow"), ("bales", "🌾 Hay bales"), ("pond", "💧 Duck pond"), ("mud", "🟫 Mud & 🍀 clover")], "open"),
        "season": ("Season", [("summer", "☀️ Summer"), ("spring", "🌸 Spring"), ("autumn", "🍂 Autumn"), ("winter", "❄️ Winter")], "summer"),
        "special": ("Special sheep", [("none", "None"), ("ram", "🐏 Stubborn ram (worth 2)"), ("bell", "🔔 Bellwether (the flock follows it)"),
                                      ("lambs", "🐑 Spring lambs (they follow their mums)"), ("goat", "🐐 Barn goat (butts sheep out of a pen)")], "none"),
        "teams": ("👥 Teams", [(False, "Off"), (True, "2 teams (with 4 or 6 players)")], False),
        "goal": ("Goal", [("points", "🏆 Most points"), ("clear", "🧹 Clear the meadow (no new sheep, fastest wins)")], "points"),
        "events": ("🎲 Meadow events", [("off", "Off"), ("surprise", "🎲 Surprises every 25 s"), ("spotlight", "🎵 ×2 spotlight pen moves every 20 s")], "off"),
        "whistle": ("🎵 Whistle", [(False, "Off"), (True, "On: lure calm sheep to you")], False),
        "treats": ("🦴 Dog treats", [(False, "Off"), (True, "On: a power-up bone every 18 s")], False),
        "thief": ("🦝 Pen raids", [(False, "Off"), (True, "On: woof at a rival's gate to scare sheep out")], False),
        "underdog": ("🏮 Underdog boost", [(False, "Off"), (True, "On: trailing by 4+ at dusk, woof recharges faster")], False),
        "cup": ("🏆 Match", [(True, "3-Pasture Cup (3 × 45 s rounds)"), (False, "One game")], True),
        "chaos": ("🎉 Chaos party", [(False, "Off"), (True, "On: huge flock, quick woofs, 2 golds, stampedes")], False),
    }
    # settings added after the first records: left at their default they don't split the leaderboard
    record_defaults = {"dash": True, "meadow": "open", "special": "none", "teams": False, "goal": "points", "events": "off",
                       "whistle": False, "treats": False, "thief": False, "underdog": False, "cup": False, "chaos": False, "season": "summer"}

    # -- setup

    def start(self, seated, rng):
        self.rng = rng
        rng.shuffle(seated)
        self.seats = [p.id for p in seated]
        n = len(seated)
        self.team = [i % 2 for i in range(n)] if self.s.get("teams") and n in (4, 6) else None
        self.chaos = bool(self.s.get("chaos"))
        self.cup = bool(self.s.get("cup", True)) and self.s.get("goal") != "clear"   # (clearing the meadow is one speedrun)
        self.clear = self.s.get("goal") == "clear"
        self.round = 1
        self.cup_score = [0] * n          # 🏆 cup totals from the rounds before this one
        self.stats = [{"barks": 0, "scared": 0, "rush": 0, "steals": 0, "own": 0, "run": 0.0, "raids": 0, "whistles": 0}
                      for _ in range(n)]  # 📊 shown after the game (the whole cup)
        self.breed = [None] * n           # 🐕 each player's coat (#2498); bots get one at random
        self.persona = [None] * n         # 🤖 a bot's herding style (#2524)
        for i, p in enumerate(seated):
            if p.bot:
                self.breed[i] = rng.choice(BREEDS)
                self.persona[i] = rng.choice(PERSONAS)
        self.events, self.ev_seq = [], 0
        self.between = None               # 🏆 the cup's break between rounds: the time the next round starts
        self.room.turn = None
        self.room.deadline = None
        self.begin_round()
        names = ", ".join(p.name for p in seated)
        if self.cup:
            self.room.add_log(f"🏆 The 3-Pasture Cup! {names} — 3 rounds of {CUP_SECS} s.", "big")
        elif self.clear:
            self.room.add_log(f"🧹 Clear the meadow! {names} — pen every sheep; no new ones come.", "big")
        else:
            self.room.add_log(f"🐑 Sheepdog Scramble! {names} — {self.secs()} s to pen the most sheep.", "big")

    def begin_round(self):
        """A fresh meadow: the whole game, or one round of the cup (pens move round one place each round)."""
        rng = self.rng
        n = len(self.seats)
        slots = pen_slots(n)
        shift = (self.round - 1) % n if self.cup else 0
        self.pens = [slots[(i + shift) % n] for i in range(n)]
        meadow = self.s.get("meadow", "open")
        if self.cup:  # Round 1 open, Round 2 hay bales, Round 3 the dusk frenzy (every sheep doubles)
            meadow = {1: "open", 2: "bales", 3: meadow if meadow != "open" else "pond"}[self.round]
        self.meadow = meadow
        self.score = [0] * n
        self.penned = [0] * n
        self.golds = [0] * n
        self.head = [math.atan2(ny, nx) for _, _, nx, ny in self.pens]  # where each dog faces (radians, field x/y)
        self.dusk_penned = [0] * n
        self.frenzy_until = [0.0] * n
        self.steal_at = -99.0
        self.buzzer_said = set()
        self.bumped = {}
        self.dogs = [[px + nx * 0.2, py + ny * 0.2] for px, py, nx, ny in self.pens]
        self.home = [list(d) for d in self.dogs]   # where each dog waits for the gate (pre-match zoomies, #2522)
        self.targets = [list(d) for d in self.dogs]
        self.dvel = [[0.0, 0.0] for _ in range(n)]
        self.caps = [DOG_SPEED] * n
        self.bark_ready = [0.0] * n
        self.bot_next = [0.0] * n
        self.bot_aim = [None] * n
        self.rush = [[0.0, 0] for _ in range(n)]  # per pen: last pen time, sheep in the current rush
        self.obs = [(x, y * H / 1.3, r, k) for x, y, r, k in OBSTACLES.get(meadow, [])]
        # 🟫 mud puddles slow dogs; 🍀 clover patches give a burst of speed, then grow back elsewhere (#2495)
        self.patches = []
        if meadow == "mud":
            self.patches = [[0.5, 0.65, 0.09, "mud", 1], [0.22, 0.4, 0.07, "mud", 1], [0.78, 0.9, 0.07, "mud", 1],
                            [0.25, 0.9, 0.04, "clover", 1], [0.75, 0.4, 0.04, "clover", 1]]
        self.dash_until = [0.0] * n
        self.dash_ready = [0.0] * n
        self.special_due = None
        self.mega_done = False             # 🐑 the mega-sheep comes once, halfway (#2488)
        self.stamp_at = -99.0
        self.evt = None                     # 🎲 [name, until, data] of the surprise going on (#2492)
        self.evt_at = None
        self.spot = None                    # 🎵 the ×2 spotlight pen (#2494)
        self.spot_at = None
        self.ot = None                      # ⚡ golden overtime: the tied seats (#2497)
        self.extra = 0.0
        self.whistle_ready = [0.0] * n
        self.raid_ready = [0.0] * n
        self.mega_ready = [0.0] * n         # (a held woof shares the woof cooldown; this is only for the bots)
        self.bone = None                    # 🦴 [x, y] (#2501)
        self.bone_at = None
        self.power = [[None, 0.0] for _ in range(n)]   # (kind, until)
        self.lamb_due = None
        flock = 2 if self.chaos else self.s["flock"]
        self.size = 20 if self.clear else {0: 12, 1: 16, 2: 24}[flock] + 2 * n
        self.sheep, self.next_id = [], 0
        for _ in range(self.size):
            self.spawn(False, spread=True)
        sp = self.s.get("special", "none")
        if sp in ("ram", "bell", "goat") and not self.clear:
            self.sheep[0].kind = sp
        if sp == "lambs":
            for _ in range(LAMBS):
                self.add_lamb()
        self.pending = []   # times new sheep are due
        self.last_frame = None
        self.frames = 0
        self.t0 = None      # set on the first frame: the countdown starts then
        self.dusk_said = False
        self.gold_at = None
        self.mark_round()

    def secs(self):
        return CUP_SECS if getattr(self, "cup", False) else self.s.get("secs", 90)

    def bark_cd(self):
        return 2.0 if getattr(self, "chaos", False) else BARK_CD

    def dusk_now(self, now):
        """Every sheep counts double: the last 20 s, and the whole of the cup's last round."""
        return self.left(now) <= DUSK or (getattr(self, "cup", False) and self.round == CUP_ROUNDS)

    def add_lamb(self):
        mums = [s for s in self.sheep if not s.kind and not s.gold and not any(o.mum == s.id for o in self.sheep)]
        if not mums:
            return None
        m = self.rng.choice(mums)
        lamb = self.spawn(False)
        lamb.kind, lamb.mum = "lamb", m.id
        lamb.x, lamb.y = min(W - 0.03, max(0.03, m.x - 0.04)), min(H - 0.03, max(0.03, m.y + 0.03))
        return lamb

    def seat(self, p):
        return self.seats.index(p.id) if p.id in self.seats else None

    def active(self, i):
        p = self.room.players.get(self.seats[i])
        return bool(p) and not p.eliminated

    def spawn(self, gold, spread=False):
        rng = self.rng
        for _ in range(20):  # a spot in the middle, away from dogs
            if spread:
                x, y = rng.uniform(0.18, W - 0.18), rng.uniform(0.25, H - 0.25)
            else:
                x, y = rng.uniform(0.3, W - 0.3), rng.uniform(H * 0.36, H * 0.64)
            if all(math.hypot(x - dx, y - dy) > 0.22 for dx, dy in getattr(self, "dogs", [])) and \
                    all(math.hypot(x - ox, y - oy) > r + 0.05 for ox, oy, r, _ in getattr(self, "obs", [])):
                break
        else:  # nowhere clear: a spot beside the middle, off any pond or bale
            x, y = W * 0.2, H * 0.5
        self.next_id += 1
        s = Sheep(self.next_id, x, y, gold, rng)
        self.sheep.append(s)
        return s

    def event(self, *ev):
        self.ev_seq += 1
        self.events.append([self.ev_seq, *ev])
        self.events = self.events[-12:]

    # -- input

    def act(self, p, a):
        raise GameError("Drag to run your dog.")

    def on_input(self, p, a):
        i = self.seat(p)
        if i is None or p.eliminated:
            raise GameError("You're watching this game.")
        now = self.last_frame or time.time()
        if "breed" in a:  # 🐕 a coat for my dog (any time; it's only looks)
            if a["breed"] not in BREEDS:
                raise GameError("Unknown breed.")
            self.breed[i] = a["breed"]
            self.event("breed", i, a["breed"])
            return
        if a.get("emote"):  # 🎉 a play-bow / zoomie hop (#2503): just for show
            if now >= getattr(self, "emote_ready", {}).get(i, 0.0):
                self.emote_ready = {**getattr(self, "emote_ready", {}), i: now + 1.2}
                self.event("emote", i, str(a.get("emote"))[:8])
            return
        if a.get("bark"):
            self.bark(i, now, mega=bool(a.get("mega")))
            return
        if a.get("dash"):
            self.dash(i, now)
            return
        if a.get("whistle"):
            self.whistle(i, now)
            return
        x, y = a.get("x"), a.get("y")
        if not all(isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v) for v in (x, y)):
            raise GameError("Bad position.")
        self.targets[i] = [min(W - DOG_R, max(DOG_R, x)), min(H - DOG_R, max(DOG_R, y))]
        self.caps[i] = DOG_SPEED

    def gold_every(self):
        secs = self.secs()
        return GOLD_PACE.get(secs, GOLD_EVERY * secs / 90) * (0.6 if self.chaos else 1)

    def dash(self, i, now):
        """💨 a burst of speed (#2463): cut off a runaway, or get round the flock in time."""
        if not self.s.get("dash", True) or now < self.dash_ready[i] or not self.live(now):
            return False
        self.dash_until[i] = now + DASH_T
        self.dash_ready[i] = now + DASH_CD
        self.event("dash", i, round(self.dogs[i][0], 3), round(self.dogs[i][1], 3))
        return True

    def bark(self, i, now, mega=False):
        if not self.s.get("bark", True):
            return False
        if self.t0 is not None and now < self.t0 + COUNTDOWN:  # 🐕 pre-match zoomies (#2522): a woof for show
            if now >= self.bark_ready[i]:
                self.bark_ready[i] = now + 0.6
                self.event("bark", i, round(self.dogs[i][0], 3), round(self.dogs[i][1], 3), 0, round(self.head[i], 2))
            return False
        if now < self.bark_ready[i] or not self.live(now):
            return False
        cd = self.bark_cd() * (0.5 if now < self.frenzy_until[i] else 1.0)
        if self.underdog(i, now):
            cd *= 0.6
        boom = self.power[i][0] == "boom" and now < self.power[i][1]
        if boom:
            self.power[i] = [None, 0.0]
        R, kick = BARK_R, BARK_KICK
        if mega:  # 📣 held woof: wider and stronger, and a longer rest after it (#2499)
            R, kick, cd = R * MEGA_K, kick * 1.4, cd * MEGA_CD
        if boom:
            R *= 1.5
        self.bark_ready[i] = now + cd
        dx, dy = self.dogs[i]
        hx, hy = math.cos(self.head[i]), math.sin(self.head[i])
        hit = 0
        for s in self.sheep:
            ox, oy = s.x - dx, s.y - dy
            d = math.hypot(ox, oy)
            if d < R:
                # aimed: sheep ahead of the dog get the full blast, the ones behind it a gentler shove
                ahead = (ox * hx + oy * hy) / (d or 1)
                k = kick * (1 - d / R * 0.5) * (1 + BARK_AIM * ahead) * (0.5 if s.kind == "mega" else 1)
                s.vx += ox / (d or 1) * k
                s.vy += oy / (d or 1) * k
                s.scare = 0.7
                s.nap = 0.0   # 💤 a woof wakes a napping sheep and it bolts
                s.chaser, s.chaser_at = i, now
                hit += 1
        self.stats[i]["barks"] += 1
        self.stats[i]["scared"] += hit
        self.event("bark", i, round(dx, 3), round(dy, 3), hit, round(self.head[i], 2), 1 if mega else 0, round(R, 3))
        if self.s.get("thief"):
            self.raid(i, now)
        return True

    def raid(self, i, now):
        """🦝 a woof right at a rival's gate scares sheep back out of their pen (#2506)."""
        if now < self.raid_ready[i]:
            return
        dx, dy = self.dogs[i]
        for k, (px, py, nx, ny) in enumerate(self.pens):
            if k == i or (self.team and self.team[k] == self.team[i]) or self.penned[k] <= 0:
                continue
            if math.hypot(dx - (px + nx * 0.05), dy - (py + ny * 0.05)) < 0.2:
                self.raid_ready[i] = now + RAID_CD
                n = self.pop_out(k, 2 if self.dusk_now(now) else 1, i)
                if n:
                    self.stats[i]["raids"] += n
                    a = self.room.players.get(self.seats[i]); b = self.room.players.get(self.seats[k])
                    self.moment(f"🦝 {a.name if a else '?'} raids {b.name if b else '?'}'s pen: {n} sheep out!", "bad", None)
                return

    def pop_out(self, k, n, by=None):
        """n sheep jump back out of pen k onto the grass (a raid or the goat). Each takes a point off."""
        n = min(n, self.penned[k])
        px, py, nx, ny = self.pens[k]
        for j in range(n):
            s = self.spawn(False)
            a = (j - (n - 1) / 2) * 0.6
            ox, oy = nx * math.cos(a) - ny * math.sin(a), ny * math.cos(a) + nx * math.sin(a)
            s.x, s.y = px + ox * (PEN + 0.05), py + oy * (PEN + 0.05)
            s.vx, s.vy = ox * 0.6, oy * 0.6
            s.scare = 0.8
            self.penned[k] -= 1
            self.score[k] = max(0, self.score[k] - 1)
            if self.pending:   # the flock doesn't grow: one replacement on its way is called off
                self.pending.pop()
            else:
                self.skip_spawn = getattr(self, "skip_spawn", 0) + 1
        if n:
            self.event("out", k, n, -1 if by is None else by)
        return n

    def whistle(self, i, now):
        """🎵 calm sheep near me turn and wander my way for a moment (#2500)."""
        if not self.s.get("whistle") or now < self.whistle_ready[i] or not self.live(now):
            return False
        self.whistle_ready[i] = now + WHISTLE_CD
        dx, dy = self.dogs[i]
        n = 0
        for s in self.sheep:
            if s.scare <= 0 and s.kind != "goat" and math.hypot(s.x - dx, s.y - dy) < WHISTLE_R:
                s.lure = (i, WHISTLE_T)
                s.nap = 0.0
                n += 1
        self.stats[i]["whistles"] += 1
        self.event("whistle", i, round(dx, 3), round(dy, 3), n)
        return True

    def underdog(self, i, now):
        """🏮 trailing the leader by 4 or more at dusk, with 3+ players (#2508)."""
        return bool(self.s.get("underdog")) and len(self.seats) >= 3 and self.left(now) <= DUSK and max(self.score) - self.score[i] >= 4

    # -- clock

    def left(self, now):
        if self.t0 is None:
            return self.secs()
        return max(0.0, self.t0 + COUNTDOWN + self.secs() + self.extra - now)

    def live(self, now):
        return self.t0 is not None and now >= self.t0 + COUNTDOWN and self.left(now) > 0

    # -- physics

    def __setstate__(self, st):   # a room restored from older code gets the new fields before anything reads it
        self.__dict__.update(st)
        try:
            self.compat()
        except Exception:
            pass   # (check_restored sends a game that still doesn't fit back to the lobby)

    def compat(self):
        """A game saved before these fields existed (rooms survive a server restart) gets them now."""
        n = len(self.seats)
        if not hasattr(self, "head"):
            self.head = [math.atan2(ny, nx) for _, _, nx, ny in self.pens]
        if not hasattr(self, "stats"):
            self.stats = [{"barks": 0, "scared": 0, "rush": 0, "steals": 0, "own": 0} for _ in range(n)]
        else:
            for st in self.stats:
                st.setdefault("steals", 0)
                st.setdefault("own", 0)
        if not hasattr(self, "dusk_penned"):
            self.dusk_penned = [0] * n
        if not hasattr(self, "frenzy_until"):
            self.frenzy_until = [0.0] * n
        if not hasattr(self, "steal_at"):
            self.steal_at = -99.0
        if not hasattr(self, "buzzer_said"):
            self.buzzer_said = set()
        if not hasattr(self, "bumped"):
            self.bumped = {}
        if not hasattr(self, "obs"):
            self.obs, self.team, self.special_due = [], None, None
            self.dash_until, self.dash_ready = [0.0] * n, [0.0] * n
        if not hasattr(self, "cup_score"):  # (saved before the twists round, #2486–#2525)
            for k, v in {"round_won": [], "cup_score": [0] * n, "round": 1, "cup": False, "clear": False, "chaos": False, "between": None,
                         "breed": [None] * n, "persona": [None] * n, "home": [list(d) for d in self.dogs],
                         "patches": [], "mega_done": True, "stamp_at": -99.0, "evt": None, "evt_at": 0.0, "spot": None,
                         "spot_at": 0.0, "ot": None, "extra": 0.0, "whistle_ready": [0.0] * n, "raid_ready": [0.0] * n,
                         "mega_ready": [0.0] * n, "bone": None, "bone_at": 0.0, "power": [[None, 0.0] for _ in range(n)],
                         "lamb_due": None, "meadow": self.s.get("meadow", "open")}.items():
                if not hasattr(self, k):
                    setattr(self, k, v)
            for st in self.stats:
                for k in ("run", "raids", "whistles"):
                    st.setdefault(k, 0)
        for sh in self.sheep:
            if not hasattr(sh, "nap"):
                sh.nap, sh.stamp, sh.lure, sh.mum = 0.0, 0.0, None, None
            if not hasattr(sh, "chaser"):
                sh.chaser, sh.chaser_at = None, -99.0

    def frame(self, now):
        self.compat()
        if self.between is not None:  # 🏆 the cup's break between rounds: the standings card shows
            if now < self.between:
                if self.frames % 10 == 0:
                    self.broadcast(now)
                self.frames += 1
                return False
            self.between = None
            self.round += 1
            self.begin_round()
            self.room.add_log(f"🏆 Round {self.round} of {CUP_ROUNDS}: {ROUND_NAME[self.round]}", "big")
            return True
        if self.last_frame is None:
            self.last_frame = self.t0 = now
            self.gold_at = now + COUNTDOWN + self.gold_every() * 0.6
            self.evt_at = now + COUNTDOWN + EVENT_EVERY * 0.8
            self.spot_at = now + COUNTDOWN
            self.bone_at = now + COUNTDOWN + TREAT_EVERY * 0.5
            return False
        dt = min(0.05, max(0.0, now - self.last_frame))
        self.last_frame = now
        self.frames += 1
        changed = False
        live = self.live(now)
        for i, pid in enumerate(self.seats):
            p = self.room.players.get(pid)
            if p and p.bot and not p.eliminated:
                self.bot_think(i, p.bot, now)
        if live:
            self.move_dogs(dt)
            changed |= self.move_sheep(dt, now)
            self.respawns(now)
            self.twists(now)
            if not self.dusk_said and self.left(now) <= DUSK and not self.ot:
                self.dusk_said = True
                self.moment("🌙 Dusk! Every sheep counts double now.", "cool", None)  # (the page rings its own dusk bell)
                changed = True
            if self.clear and not self.sheep and not self.pending:
                self.end()
                return True
        elif self.t0 is not None and now < self.t0 + COUNTDOWN:
            self.move_dogs(dt, warmup=True)   # 🐕 pre-match zoomies round the pen mouth (#2522)
        elif self.t0 is not None and now >= self.t0 + COUNTDOWN:
            if self.overtime(now):
                return True
            self.end()
            return True
        if self.frames % 2 == 0:
            self.broadcast(now)
        return changed

    def respawns(self, now):
        """New sheep for penned ones, the special sheep and lambs coming back, golden sheep, the mega-sheep."""
        clear = self.clear
        while self.pending and self.pending[0] <= now:
            self.pending.pop(0)
            if getattr(self, "skip_spawn", 0):
                self.skip_spawn -= 1
            elif not clear:
                self.spawn(False)
        sp = self.s.get("special", "none")
        if self.special_due is not None and now >= self.special_due:
            self.special_due = None
            if sp in ("ram", "bell", "goat"):
                self.spawn(False).kind = sp
                self.event("special", sp)
        if sp == "lambs" and not clear:
            if sum(s.kind == "lamb" for s in self.sheep) < LAMBS:
                if self.lamb_due is None:
                    self.lamb_due = now + RESPAWN * 2
                elif now >= self.lamb_due:
                    self.lamb_due = None
                    self.add_lamb()
        if self.ot or clear:
            return
        golds = sum(1 for s in self.sheep if s.gold)
        if self.s.get("gold", True) and now >= self.gold_at and golds < (2 if self.chaos else 1):
            self.spawn(True)
            self.gold_at = now + self.gold_every()
            self.event("gold")
        elif golds >= (2 if self.chaos else 1):
            self.gold_at = now + self.gold_every()
        # 🐑 the woolly mega-sheep: one, halfway through (#2488)
        if self.s.get("gold", True) and not self.mega_done and self.left(now) <= self.secs() / 2:
            self.mega_done = True
            m = self.spawn(False)
            m.kind, m.x, m.y = "mega", W / 2, H / 2
            for ox, oy, r, _ in self.obs:  # (not in the pond)
                if math.hypot(m.x - ox, m.y - oy) < r + 0.06:
                    m.y = oy + r + 0.08
            self.event("mega")
            self.moment("🐑 A woolly MEGA-SHEEP! Worth 5 — it takes a team effort to shift.", "gold", None)

    def twists(self, now):
        """🎲 meadow surprises, 🎵 the spotlight pen, 🦴 treats, 🍀 clover growing back."""
        ev = self.s.get("events", "off")
        if ev == "surprise":
            if self.evt and now >= self.evt[1]:
                self.evt = None
                self.event("evt", "")
            if self.evt is None and now >= self.evt_at and self.left(now) > EVENT_T:
                self.evt_at = now + EVENT_EVERY
                kind = self.rng.choice(["clover", "wind", "hot"])
                if kind == "clover":
                    data = [round(self.rng.uniform(0.3, 0.7), 3), round(self.rng.uniform(H * 0.35, H * 0.65), 3)]
                    msg = "🍀 Clover bloom! The sheep wander to the sweet patch."
                elif kind == "wind":
                    a = self.rng.uniform(0, 2 * math.pi)
                    data = [round(math.cos(a), 3), round(math.sin(a), 3)]
                    msg = "🌬️ Gusty wind! The flock drifts with it."
                else:
                    data = [self.rng.randrange(len(self.pens))]
                    who = self.room.players.get(self.seats[data[0]])
                    msg = f"🔥 Hot pen! {who.name if who else '?'}'s pen gets +1 for every sheep."
                self.evt = [kind, now + EVENT_T, data]
                self.event("evt", kind)
                self.moment(msg, "cool", None)
        elif ev == "spotlight":
            if now >= self.spot_at:
                n = len(self.pens)
                self.spot = (self.rng.randrange(n) if self.spot is None or n == 1 else (self.spot + 1 + self.rng.randrange(n - 1)) % n)
                self.spot_at = now + SPOT_EVERY
                self.spot_warned = False
                self.event("spot", self.spot)
            elif not getattr(self, "spot_warned", False) and now >= self.spot_at - SPOT_WARN:
                self.spot_warned = True
                self.event("spotwarn", self.spot)
        if self.s.get("treats"):
            if self.bone is None and now >= self.bone_at:
                for _ in range(20):
                    x, y = self.rng.uniform(0.15, W - 0.15), self.rng.uniform(0.2, H - 0.2)
                    if all(math.hypot(x - ox, y - oy) > r + 0.05 for ox, oy, r, _ in self.obs):
                        break
                self.bone = [round(x, 3), round(y, 3)]
                self.event("bone", *self.bone)
            if self.bone:
                for i, (dx, dy) in enumerate(self.dogs):
                    if self.active(i) and math.hypot(dx - self.bone[0], dy - self.bone[1]) < DOG_R + 0.03:
                        kind = self.rng.choice(["turbo", "boom", "tight"])
                        self.power[i] = [kind, now + TREAT_T]
                        if kind == "boom":
                            self.bark_ready[i] = min(self.bark_ready[i], now)
                        self.bone = None
                        self.bone_at = now + TREAT_EVERY
                        self.event("treat", i, kind)
                        break
        for pt in self.patches:  # 🍀 eaten clover grows back after a while
            if pt[3] == "clover" and pt[4] == 0 and now >= pt[5]:
                pt[0], pt[1], pt[4] = round(self.rng.uniform(0.15, 0.85), 3), round(self.rng.uniform(0.25, H - 0.25), 3), 1
                self.event("patch")

    def overtime(self, now):
        """⚡ tied for 1st when the clock runs out: one golden sheep in the middle, first of them to pen it wins (#2497).
        True while it's going on."""
        if self.ot is not None or self.team or len(self.seats) < 2 or self.clear or (self.cup and self.round < CUP_ROUNDS):
            return False
        total = [self.score[i] + self.cup_score[i] for i in range(len(self.seats))]
        here = [i for i in range(len(self.seats)) if self.active(i)]
        if not here:
            return False
        best = max(total[i] for i in here)
        tied = [i for i in here if total[i] == best]
        if len(tied) < 2:
            return False
        self.ot = tied
        self.extra += OVERTIME
        self.sheep = [s for s in self.sheep if s.kind in ("goat",)]
        self.pending = []
        g = self.spawn(True)
        g.x, g.y = W / 2, H / 2
        for ox, oy, r, _ in self.obs:
            if math.hypot(g.x - ox, g.y - oy) < r + 0.06:
                g.y = oy + r + 0.08
        nm = " vs ".join(self.room.players.get(self.seats[i]).name for i in tied if self.room.players.get(self.seats[i]))
        self.moment(f"⚡ GOLDEN OVERTIME! {nm}: first to pen the golden sheep wins!", "gold", "cheer")
        self.event("ot", *tied)
        self.broadcast(now)
        return True

    def move_dogs(self, dt, warmup=False):
        n = len(self.dogs)
        now = self.last_frame or 0.0
        for i in range(n):
            p = self.room.players.get(self.seats[i])
            if not p or p.eliminated:
                continue
            (x, y), (tx, ty) = self.dogs[i], self.targets[i]
            if warmup:  # 🐕 before the gate drops: free to run, but only round my own pen mouth
                hx, hy = self.home[i]
                e = math.hypot(tx - hx, ty - hy)
                if e > 0.1:
                    tx, ty = hx + (tx - hx) / e * 0.1, hy + (ty - hy) / e * 0.1
            dx, dy = tx - x, ty - y
            d = math.hypot(dx, dy)
            cap = self.caps[i] * (DASH_K if now < self.dash_until[i] else 1)
            pw, pw_until = self.power[i]
            if now < pw_until and pw in ("turbo", "clover"):  # 🦴 Turbo Paws / 🍀 clover burst
                cap *= 1.3 if pw == "turbo" else CLOVER_K
            for pt in self.patches:
                if pt[4] and math.hypot(x - pt[0], y - pt[1]) < pt[2]:
                    if pt[3] == "mud":   # 🟫 mud: slow going
                        cap *= MUD_K
                        if self.frames % 12 == 0 and d > 0.01:
                            self.event("mud", i, round(x, 3), round(y, 3))
                    elif not warmup:     # 🍀 a dog crossing the clover eats it: a burst of speed
                        pt[4] = 0
                        pt[5:] = [now + 8.0]
                        self.power[i] = ["clover", now + CLOVER_T]
                        self.event("clover", i, round(pt[0], 3), round(pt[1], 3))
            step = min(d, cap * dt)
            self.stats[i]["run"] += step
            nx, ny = (x + dx / d * step, y + dy / d * step) if d > 1e-9 else (x, y)
            for ox, oy, r, _ in self.obs:  # a bale or the pond: run round it, toward the side the target is on
                ex, ey = nx - ox, ny - oy
                e = math.hypot(ex, ey)
                if e < r + DOG_R:
                    e = e or 1e-6
                    tx_, ty_ = -ey / e, ex / e
                    if tx_ * dx + ty_ * dy < 0:
                        tx_, ty_ = -tx_, -ty_
                    nx, ny = ox + ex / e * (r + DOG_R) + tx_ * step * 0.5, oy + ey / e * (r + DOG_R) + ty_ * step * 0.5
            if warmup:
                hx, hy = self.home[i]
                e = math.hypot(nx - hx, ny - hy)
                if e > 0.1:
                    nx, ny = hx + (nx - hx) / e * 0.1, hy + (ny - hy) / e * 0.1
            self.dvel[i] = [(nx - x) / dt if dt else 0, (ny - y) / dt if dt else 0]
            if step > 0.05 * dt:
                self.head[i] = math.atan2(ny - y, nx - x)
            self.dogs[i] = [nx, ny]
        active = [self.active(i) for i in range(n)]
        for i in range(n):  # dogs shove each other (a dog whose player left is gone from the meadow)
            if not active[i]:
                continue
            for j in range(i + 1, n):
                if not active[j]:
                    continue
                a, b = self.dogs[i], self.dogs[j]
                ox, oy = b[0] - a[0], b[1] - a[1]
                d = math.hypot(ox, oy)
                if 0 < d < 2 * DOG_R:
                    push = (2 * DOG_R - d) / 2
                    a[0] -= ox / d * push; a[1] -= oy / d * push
                    b[0] += ox / d * push; b[1] += oy / d * push
                    now = self.last_frame or 0.0
                    if now - self.bumped.get((i, j), -9.0) > BUMP_GAP:  # 💥 two dogs jostle: a puff and a bump on screen
                        self.bumped[(i, j)] = now
                        self.event("bump", i, j, round((a[0] + b[0]) / 2, 3), round((a[1] + b[1]) / 2, 3))
        for dgx in self.dogs:
            dgx[0] = min(W - DOG_R, max(DOG_R, dgx[0]))
            dgx[1] = min(H - DOG_R, max(DOG_R, dgx[1]))

    def move_sheep(self, dt, now):
        rng = self.rng
        sheep = self.sheep
        active_dogs = [(i, d) for i, d in enumerate(self.dogs) if (p := self.room.players.get(self.seats[i])) and not p.eliminated]
        dogs = [d for _, d in active_dogs]
        changed = False
        bell = next((s for s in sheep if getattr(s, "kind", "") == "bell"), None)
        byid = {s.id: s for s in sheep}
        nappers = sum(1 for s in sheep if s.nap > 0)
        evt = self.evt if self.evt and now < self.evt[1] else None
        tight = [self.dogs[i] for i in range(len(self.dogs)) if self.power[i][0] == "tight" and now < self.power[i][1]]
        lanterns = [self.dogs[i] for i in range(len(self.dogs)) if self.underdog(i, now)]
        if self.frames % 6 == 0:
            self.stampede(now)
        stampers = [s for s in sheep if s.stamp > 0]
        for s in sheep:
            ax = ay = 0.0
            fear = 0.0
            kind = getattr(s, "kind", "")
            sr = SHEEP_R * SIZE.get(kind, 1)
            if s.nap > 0:  # 💤 asleep: a dog has to bump it (or woof) to wake it, then it bolts
                near = min(((math.hypot(s.x - dx, s.y - dy), dx, dy) for dx, dy in dogs), default=None)
                if near and near[0] < DOG_R + sr + 0.025:
                    s.nap = 0.0
                    s.scare = 0.7
                    d0 = near[0] or 1e-6
                    s.vx, s.vy = (s.x - near[1]) / d0 * 0.6, (s.y - near[2]) / d0 * 0.6
                    self.event("wake", s.id)
                else:
                    s.nap = max(0.0, s.nap - dt)
                    s.vx = s.vy = 0.0
                    continue
            fr = GOLD_FLEE_R if s.gold else RAM_FLEE_R if kind == "ram" else 0.22 if kind == "mega" else FLEE_R
            best_k, chaser = 0.0, None
            for di, (dx, dy) in active_dogs:
                ox, oy = s.x - dx, s.y - dy
                d = math.hypot(ox, oy)
                if d < fr and d > 1e-6:
                    k = (fr - d) / fr
                    fear = max(fear, k)
                    if k > best_k:
                        best_k, chaser = k, di
                    ax += ox / d * k * 4.0
                    ay += oy / d * k * 4.0
            if chaser is not None:
                s.chaser, s.chaser_at = chaser, now
            cx = cy = vx = vy = 0.0
            nb = 0
            for o in sheep:
                if o is s:
                    continue
                ox, oy = s.x - o.x, s.y - o.y
                d2 = ox * ox + oy * oy
                if d2 < FLOCK_R * FLOCK_R:
                    nb += 1
                    cx += o.x; cy += o.y; vx += o.vx; vy += o.vy
                    if d2 < SEP_R * SEP_R and d2 > 1e-10:
                        d = math.sqrt(d2)
                        ax += ox / d * (SEP_R - d) / SEP_R * 2.2
                        ay += oy / d * (SEP_R - d) / SEP_R * 2.2
            if kind == "lamb":  # 🐑 a spring lamb keeps close behind its mum
                mum = byid.get(s.mum)
                if mum is None:
                    free = [o for o in sheep if not o.kind and not o.gold and not any(q.mum == o.id for q in sheep)]
                    mum = min(free, key=lambda o: (o.x - s.x) ** 2 + (o.y - s.y) ** 2, default=None)
                    s.mum = mum.id if mum else None
                if mum is not None:
                    sp_m = math.hypot(mum.vx, mum.vy) or 1
                    gx, gy = mum.x - mum.vx / sp_m * 0.04, mum.y - mum.vy / sp_m * 0.04
                    ax += (gx - s.x) * 9 - s.vx * 1.2
                    ay += (gy - s.y) * 9 - s.vy * 1.2
            if s.lure and fear == 0 and s.scare <= 0:  # 🎵 a whistle draws it to the dog
                li, lt = s.lure
                ldx, ldy = self.dogs[li]
                ld = math.hypot(ldx - s.x, ldy - s.y)
                if ld > 0.08:
                    ax += (ldx - s.x) / ld * 0.6
                    ay += (ldy - s.y) / ld * 0.6
                s.lure = (li, lt - dt) if lt - dt > 0 else None
            elif s.lure and fear > 0:
                s.lure = None
            if fear == 0 and lanterns:  # 🏮 an underdog's lantern draws calm sheep near it
                for ldx, ldy in lanterns:
                    ld = math.hypot(ldx - s.x, ldy - s.y)
                    if 0.06 < ld < 0.22:
                        ax += (ldx - s.x) / ld * 0.2
                        ay += (ldy - s.y) / ld * 0.2
            if evt and evt[0] == "clover" and fear == 0:  # 🍀 the sweet patch
                cdx, cdy = evt[2][0] - s.x, evt[2][1] - s.y
                cd_ = math.hypot(cdx, cdy)
                if cd_ > 0.05:
                    ax += cdx / cd_ * 0.18
                    ay += cdy / cd_ * 0.18
            elif evt and evt[0] == "wind":  # 🌬️ the whole flock drifts
                ax += evt[2][0] * 0.22
                ay += evt[2][1] * 0.22
            for tdx, tdy in tight:  # 🦴 Tight Flock: sheep round that dog bunch up neatly
                if math.hypot(s.x - tdx, s.y - tdy) < 0.25 and nb:
                    ax += (cx / nb - s.x) * 2.0
                    ay += (cy / nb - s.y) * 2.0
            if s.stamp <= 0 and stampers:  # 🐂 a stampede sweeps calm sheep along with it
                for o in stampers:
                    if abs(o.x - s.x) < 0.08 and abs(o.y - s.y) < 0.08:
                        ax += (o.vx - s.vx) * 2.5
                        ay += (o.vy - s.vy) * 2.5
                        break
            if bell is not None and s is not bell and kind not in ("ram", "lamb", "goat", "mega"):  # 🔔 the flock round the bellwether follows it
                bx, by = bell.x - s.x, bell.y - s.y
                bd = math.hypot(bx, by)
                if 0.04 < bd < BELL_R:
                    ax += bx / bd * 0.35 + (bell.vx - s.vx) * 0.8
                    ay += by / bd * 0.35 + (bell.vy - s.vy) * 0.8
            if nb and s.scare <= 0:
                ax += (cx / nb - s.x) * (0.6 + fear * 1.4)   # huddle up, more when scared
                ay += (cy / nb - s.y) * (0.6 + fear * 1.4)
                ax += (vx / nb - s.vx) * (0.5 + fear)
                ay += (vy / nb - s.vy) * (0.5 + fear)
            s.wander += rng.uniform(-2.5, 2.5) * dt * (2 if kind == "goat" else 1)
            calm = 1 - min(1.0, fear * 2)
            ax += math.cos(s.wander) * (0.3 if kind == "goat" else 0.12) * calm
            ay += math.sin(s.wander) * (0.3 if kind == "goat" else 0.12) * calm
            m = 0.06  # shy of the fence (but pens are on the fence, so a chased sheep still goes in)
            if s.x < m: ax += (m - s.x) * 8 * calm
            if s.x > W - m: ax -= (s.x - (W - m)) * 8 * calm
            if s.y < m: ay += (m - s.y) * 8 * calm
            if s.y > H - m: ay -= (s.y - (H - m)) * 8 * calm
            for ox, oy, r, _ in self.obs:  # shy of bales and the pond; chased, they stream round it
                ex, ey = s.x - ox, s.y - oy
                e = math.hypot(ex, ey) or 1e-6
                if e < r + 0.07:
                    k = (r + 0.07 - e) / 0.07
                    ax += ex / e * k * 3.0
                    ay += ey / e * k * 3.0
                    tg = (-ey * s.vx + ex * s.vy) / e
                    side = 1 if tg >= 0 else -1
                    ax += -ey / e * side * k * 1.5 * max(fear, 0.2)
                    ay += ex / e * side * k * 1.5 * max(fear, 0.2)
            if fear > 0:  # chased against the fence: slide along it instead of pinning flat
                nearest = min(dogs, key=lambda q: (s.x - q[0]) ** 2 + (s.y - q[1]) ** 2)
                on_side, on_end = min(s.x, W - s.x) < m, min(s.y, H - s.y) < m
                if on_side and on_end:  # cornered: bolt out along the wall where the dog is less in the way
                    on_side = abs(s.x - nearest[0]) > abs(s.y - nearest[1])
                    on_end = not on_side
                if on_side:
                    ay += self.slide(s.y, ay, s.y - nearest[1], H, fear)
                elif on_end:
                    ax += self.slide(s.x, ax, s.x - nearest[0], W, fear)
            heavy = 0.45 if kind == "mega" else 1.0   # the mega-sheep is slow to get going
            s.vx += ax * dt * heavy
            s.vy += ay * dt * heavy
            flee = GOLD_FLEE if s.gold else RAM_SPEED if kind == "ram" else 0.3 if kind == "mega" else 0.62 if kind == "lamb" else FLEE_SPEED
            top = flee if (fear > 0 or s.scare > 0) else CALM_SPEED * (2.5 if kind == "lamb" else 1)
            top = (CALM_SPEED + (top - CALM_SPEED) * max(min(1.0, fear * 1.6), 1.0 if s.scare > 0 else 0.0)) if top > CALM_SPEED else top
            if s.stamp > 0:
                top = max(top, FLEE_SPEED * 1.1)
                s.stamp = max(0.0, s.stamp - dt)
            if s.lure:
                top = max(top, 0.2)
            sp = math.hypot(s.vx, s.vy)
            if sp > top:
                f = max(top / sp, 1 - 3 * dt)  # ease down to the cap, don't snap
                s.vx *= f; s.vy *= f
            drag = 1 - (0.8 if fear == 0 and s.scare <= 0 else 0.15) * dt
            s.vx *= drag; s.vy *= drag
            s.scare = max(0.0, s.scare - dt)
            # 💤 now and then a calm sheep lies down for a nap (#2486)
            if (fear == 0 and s.scare <= 0 and not kind and not s.gold and not s.lure and nappers < NAP_MAX
                    and not self.ot and rng.random() < NAP_CHANCE * dt):
                s.nap = rng.uniform(5.0, 10.0)
                s.vx = s.vy = 0.0
                nappers += 1
        for s in sheep:
            s.x += s.vx * dt
            s.y += s.vy * dt
            sr = SHEEP_R * SIZE.get(s.kind, 1)
            for dx, dy in dogs:  # a dog is solid
                ox, oy = s.x - dx, s.y - dy
                d = math.hypot(ox, oy)
                if d < 1e-9:  # right on top of the dog: step out toward the middle of the meadow
                    ox, oy = (W / 2 - s.x) or 1e-3, (H / 2 - s.y) or 1e-3
                    d = math.hypot(ox, oy)
                    s.x, s.y = dx + ox / d * (DOG_R + sr), dy + oy / d * (DOG_R + sr)
                elif d < DOG_R + sr:
                    s.x, s.y = dx + ox / d * (DOG_R + sr), dy + oy / d * (DOG_R + sr)
            for ox, oy, r, _ in self.obs:  # nobody goes through a bale or swims the pond
                ex, ey = s.x - ox, s.y - oy
                e = math.hypot(ex, ey)
                if e < r + sr:
                    e = e or 1e-6
                    s.x, s.y = ox + ex / e * (r + sr), oy + ey / e * (r + sr)
                    vn = (s.vx * ex + s.vy * ey) / e
                    if vn < 0:
                        s.vx -= ex / e * vn; s.vy -= ey / e * vn
            # the fence holds (two dogs pinching a sheep can't squeeze it out), then the pen check
            if s.x < SHEEP_R: s.x, s.vx = SHEEP_R, abs(s.vx) * 0.3
            if s.x > W - SHEEP_R: s.x, s.vx = W - SHEEP_R, -abs(s.vx) * 0.3
            if s.y < SHEEP_R: s.y, s.vy = SHEEP_R, abs(s.vy) * 0.3
            if s.y > H - SHEEP_R: s.y, s.vy = H - SHEEP_R, -abs(s.vy) * 0.3
        gone = set()
        for s in sheep:
            if s not in self.sheep:  # (a lamb that followed its mum in this frame)
                continue
            pen = next((k for k, (px, py, _, _) in enumerate(self.pens) if math.hypot(s.x - px, s.y - py) < PEN - SHEEP_R * SIZE.get(s.kind, 1) * 0.5), None)
            if pen is not None:
                gone.add(s)
                self.pen_sheep(s, pen, now)
                changed = True
        if gone:  # (sheep spawned meanwhile, by the goat or a raid, stay)
            self.sheep = [s for s in self.sheep if s not in gone]
        return changed

    def stampede(self, now):
        """🐂 five or more sheep running flat out the same way together become a stampede (#2491)."""
        need = (STAMPEDE_N - 1) if self.chaos else STAMPEDE_N
        fast = [s for s in self.sheep if s.nap <= 0 and s.kind not in ("mega", "goat") and s.vx * s.vx + s.vy * s.vy > 0.09]
        if len(fast) < need:
            return
        fresh = 0
        for s in fast:
            sp = math.hypot(s.vx, s.vy)
            pack = [o for o in fast if abs(o.x - s.x) < 0.13 and abs(o.y - s.y) < 0.13
                    and (o.vx * s.vx + o.vy * s.vy) > 0.75 * sp * math.hypot(o.vx, o.vy)]
            if len(pack) >= need:
                for o in pack:
                    if o.stamp <= 0:
                        fresh += 1
                    o.stamp = STAMPEDE_T
        if fresh >= need and now - self.stamp_at > 8.0:
            self.stamp_at = now
            st = [s for s in self.sheep if s.stamp > 0]
            self.event("stampede", round(sum(s.x for s in st) / len(st), 3), round(sum(s.y for s in st) / len(st), 3), len(st))

    @staticmethod
    def slide(pos, push, away, length, fear):
        """Along-the-fence push for a chased sheep at `pos` (0..length): with the dog's push, or away from the dog,
        but never on into a corner close by: there it turns and dashes past the dog, out to open ground."""
        d = math.copysign(1, push if abs(push) > 0.05 else (away or 1))
        if (d > 0 and length - pos < CORNER) or (d < 0 and pos < CORNER):
            return -d * 4.5 * fear
        return d * 1.2 * fear

    def pen_sheep(self, s, k, now):
        rem = self.left(now)
        dusk = self.dusk_now(now)
        kind = getattr(s, "kind", "")
        who = self.room.players.get(self.seats[k])
        name = who.name if who else "?"
        code = 1 if s.gold else {"ram": 2, "bell": 3, "lamb": 4, "goat": 5, "mega": 6}.get(kind, 0)
        if self.ot is not None:  # ⚡ golden overtime: only the golden sheep matters, and only for the tied players
            if s.gold and k in self.ot:
                self.score[k] += 3
                self.penned[k] += 1
                self.golds[k] += 1
                self.event("pen", k, round(s.x, 3), round(s.y, 3), 3, code)
                self.moment(f"⚡ {name} pens the golden sheep and wins it!", "gold", "cheer")
                self.ot_winner = k
                self.extra = -999.0   # the clock runs out: frame() ends the game
            elif s.gold:  # a dog that wasn't tied penned it: back to the middle it goes
                g = self.spawn(True)
                g.x, g.y = W / 2, H / 2
                self.event("pen", k, round(s.x, 3), round(s.y, 3), 0, code)
            else:
                self.event("pen", k, round(s.x, 3), round(s.y, 3), 0, code)
            return
        if kind == "goat":  # 🐐 the goat scores nothing and butts sheep back out (#2489)
            self.event("pen", k, round(s.x, 3), round(s.y, 3), 0, code)
            n = self.pop_out(k, self.rng.choice([1, 2]))
            self.special_due = now + RESPAWN * 2
            if n:
                self.moment(f"🐐 The goat barges into {name}'s pen and butts {n} sheep out!", "bad", None)
            return
        worth = (3 if s.gold else WORTH.get(kind, 1)) * (2 if dusk else 1)
        if self.spot == k and self.s.get("events") == "spotlight":
            worth *= 2   # 🎵 the spotlight pen counts double
        evt = self.evt if self.evt and now < self.evt[1] else None
        if evt and evt[0] == "hot" and evt[2][0] == k:
            worth += 1   # 🔥 hot pen
        self.score[k] += worth
        self.penned[k] += 1
        if dusk:
            self.dusk_penned[k] += 1
        if kind in ("ram", "bell"):  # the ram or the bellwether comes back (as itself) a little later
            self.special_due = now + RESPAWN * 3
        elif kind == "lamb":
            pass  # (respawns() brings a new lamb along)
        elif not s.gold and kind != "mega":  # golden and mega sheep are bonuses on top of the flock: no replacement
            self.pending.append(now + RESPAWN)
            self.pending.sort()
        self.event("pen", k, round(s.x, 3), round(s.y, 3), worth, code)
        if kind == "mega":
            self.moment(f"🐑 {name} wrestles the MEGA-SHEEP home! +{worth}", "gold", "cheer")
        # 🐑 her lamb trots in right behind her: a 2-for-1 (#2487)
        lamb = next((o for o in self.sheep if o.kind == "lamb" and o.mum == s.id), None)
        if lamb is not None and math.hypot(lamb.x - s.x, lamb.y - s.y) < 0.2:
            lamb.x, lamb.y = s.x, s.y
            lamb.mum = None
            self.sheep.remove(lamb)
            self.pen_sheep(lamb, k, now)
            if now - getattr(self, "lamb_said", -99.0) > 10:
                self.lamb_said = now
                self.moment(f"🐑 {name}'s ewe brings her lamb in too: 2 for 1!", "cool", None)
        if kind == "ram":
            self.moment(f"🐏 {name} pens the stubborn ram! +{worth}", "cool", None)
        elif kind == "bell":
            self.moment(f"🔔 {name} pens the bellwether!", "cool", None)
        if s.gold:
            self.golds[k] += 1
            if dusk:  # 🌟 Starlight Dusk Sheep (#2490): instant woof + 4 s half-cooldown frenzy
                self.frenzy_until[k] = now + 4.0
                self.bark_ready[k] = min(self.bark_ready[k], now)
                self.moment(f"🌟 Starlight frenzy! {name} pens a dusk gold sheep! +{worth}", "gold", None)
            else:
                self.moment(f"✨ {name} pens a golden sheep! +{worth}", "gold", None)
            if self.golds[k] == 3 and who:
                self.award(who, "goldrush")
        # ⏰ Buzzer beater (#2515, #2519): announce once per player so multiple sheep don't spam cheer
        if 0 < rem <= 2.0:
            if k not in self.buzzer_said:
                self.buzzer_said.add(k)
                self.moment(f"⏰ BUZZER BEATER! {name} scores at the wire! +{worth}", "gold", None)
            if who:
                self.award(who, "buzzer")
        # 🦉 Night owl (#2519)
        if dusk and self.dusk_penned[k] == 6 and who:
            self.award(who, "nightowl")
        # 🦊 Poach / accidental helper (#2504, #2519): only when the pen owner wasn't right next to the sheep
        ch = getattr(s, "chaser", None)
        owner_far = math.hypot(s.x - self.dogs[k][0], s.y - self.dogs[k][1]) > 0.24
        if ch is not None and ch != k and now - getattr(s, "chaser_at", -99.0) < 1.8 and owner_far and not (self.team and self.team[ch] == self.team[k]):
            self.stats[ch]["own"] += 1
            self.stats[k]["steals"] += 1
            if who:
                self.award(who, "pickpocket")
            if now - self.steal_at > 12.0:
                self.steal_at = now
                cp = self.room.players.get(self.seats[ch])
                cname = cp.name if cp else "?"
                self.moment(f"🙈 Oops! {cname} herded one straight into {name}'s pen!", "cool", None)
        self.lead_check(now)
        r = self.rush[k]
        r[1] = r[1] + 1 if now - r[0] < FLOCK_WINDOW else 1
        r[0] = now
        self.stats[k]["rush"] = max(self.stats[k]["rush"], r[1])
        if r[1] == 4:
            self.moment(f"🐑🐑🐑🐑 {name} pens a whole flock!", "gold", "cheer" if (who and not who.bot) else None, to=who.id if (who and not who.bot) else None)
            if who:
                self.award(who, "flock")
        elif r[1] == 8:
            self.moment(f"🌪️ {name}: EIGHT in one rush!", "gold", "cheer" if (who and not who.bot) else None, to=who.id if (who and not who.bot) else None)

    def lead_check(self, now):
        """👑 a new sole leader (not in the first 15 s, and at most every 8 s, so it doesn't chatter)."""
        if len(self.score) < 2:
            return
        if self.team:
            ts = self.team_scores()
            lead = None if ts[0] == ts[1] else (0 if ts[0] > ts[1] else 1)
            if lead is not None and lead != getattr(self, "leader", None):
                if now - self.t0 > 15 + COUNTDOWN and now - getattr(self, "lead_at", -99.0) > 8:
                    self.lead_at = now
                    self.moment(f"👑 Team {'AB'[lead]} takes the lead!", "cool", None)
                self.leader = lead
            return
        tot = self.totals()
        best = max(tot)
        top = [i for i, v in enumerate(tot) if v == best]
        lead = top[0] if len(top) == 1 else None
        if lead is not None and lead != getattr(self, "leader", None):
            if now - self.t0 > 15 + COUNTDOWN and now - getattr(self, "lead_at", -99.0) > 8:
                self.lead_at = now
                who = self.room.players.get(self.seats[lead])
                if who:
                    self.moment(f"👑 {who.name} takes the lead!", "cool", None)
            self.leader = lead

    def totals(self):
        """Points so far: this game, plus the earlier rounds of a cup."""
        cup = getattr(self, "cup_score", None) or [0] * len(self.seats)   # (a room restored from before the cup)
        return [self.score[i] + cup[i] for i in range(len(self.seats))]

    def team_scores(self):
        if not self.team:
            return None
        tot = self.totals()
        return [sum(v for i, v in enumerate(tot) if self.team[i] == t) for t in (0, 1)]

    def end(self):
        r = self.room
        if r.phase != "playing":
            return
        now = self.last_frame or time.time()
        if self.cup and self.round < CUP_ROUNDS:  # 🏆 the cup goes on: standings, a short break, the next pasture
            gains = ", ".join(f"{(r.players.get(pid).name if r.players.get(pid) else '?')} +{self.score[i]}" for i, pid in enumerate(self.seats))
            top = max(self.score) if self.score else 0
            self.round_won = [i for i, v in enumerate(self.score) if v == top and top > 0]   # 🏆 the round's show (and late joiners) know who took it
            for i in range(len(self.seats)):
                self.cup_score[i] += self.score[i]
            self.score = [0] * len(self.seats)
            self.between = now + CUP_BREAK
            self.sheep = []
            self.dvel = [[0.0, 0.0] for _ in self.dogs]
            self.event("round", self.round, self.round_won)
            r.add_log(f"🏆 Round {self.round} done: {gains}.", "info")
            self.broadcast(now)
            return
        tot = self.totals()
        here = [i for i in range(len(self.seats)) if self.active(i)] or list(range(len(self.seats)))
        best = max(tot[i] for i in here)
        top = [i for i in here if tot[i] == best]  # a player who went home can't win
        if getattr(self, "ot_winner", None) is not None:
            top = [self.ot_winner]
        board = ", ".join(f"{(r.players.get(pid).name if r.players.get(pid) else '?')} {tot[i]}" for i, pid in enumerate(self.seats))
        r.add_log(f"🌙 Night falls. {board}.", "info")
        nm = lambda i: r.players.get(self.seats[i]).name if r.players.get(self.seats[i]) else "?"
        rush = max(range(len(self.seats)), key=lambda i: self.stats[i]["rush"])
        loud = max(range(len(self.seats)), key=lambda i: self.stats[i]["scared"])
        bits = []
        if self.stats[rush]["rush"] >= 2:
            bits.append(f"best rush {nm(rush)} ×{self.stats[rush]['rush']}")
        if self.stats[loud]["scared"]:
            bits.append(f"loudest woof {nm(loud)} ({self.stats[loud]['scared']} sheep scattered)")
        if any(self.golds):
            g = max(range(len(self.seats)), key=lambda i: self.golds[i])
            bits.append(f"most gold {nm(g)} ✨×{self.golds[g]}")
        if bits:
            r.add_log("📊 " + " · ".join(bits) + ".", "info")
        self.clear_ms = None
        if self.clear and not self.sheep and self.t0 is not None:
            self.clear_ms = int(round((now - self.t0 - COUNTDOWN) * 1000))
        if self.team:
            ts = self.team_scores()
            if ts[0] == ts[1]:
                r.finish(None, f"🤝 The teams tie at {ts[0]} points — the sheep win this one.")
            else:
                t = 0 if ts[0] > ts[1] else 1
                ids = [pid for i, pid in enumerate(self.seats) if self.team[i] == t]
                names = " & ".join(r.players.get(pid).name for pid in ids if r.players.get(pid))
                r.finish(None, f"🏆 Team {'AB'[t]} ({names}) wins, {ts[t]} to {ts[1 - t]}!", team_winner_ids=ids)
            return
        if len(top) == 1 and len(self.seats) > 1 or len(self.seats) == 1:
            who = r.players.get(self.seats[top[0]])
            if who and len(self.seats) > 1 and self.s.get("bark", True) and self.stats[top[0]]["barks"] == 0:
                self.award(who, "silent")
            name = who.name if who else "?"
            if len(self.seats) == 1 and self.clear:
                if self.clear_ms is not None:
                    r.finish(who, f"🧹 {name} cleared the meadow in {self.clear_ms / 1000:.1f} s!")
                else:
                    r.finish(None, f"🌙 Night fell with {len(self.sheep)} sheep still out. {name} penned {self.penned[0]}.")
            elif len(self.seats) == 1:
                r.finish(who, f"🐑 {name} penned {self.penned[0]} sheep for {best} points!")
            elif self.cup:
                r.finish(who, f"🏆 {name} wins the 3-Pasture Cup with {best} points!")
            else:
                r.finish(who, f"🏆 {name} wins with {best} points!")
        else:
            r.finish(None, f"🤝 A tie at {best} points — the sheep win this one.")

    def record_value(self, pid):
        """Solo 🧹 Clear the meadow keeps a best time (ms); otherwise the record is the points."""
        if self.clear and len(self.seats) == 1:
            return getattr(self, "clear_ms", None)
        i = self.seats.index(pid) if pid in self.seats else None
        return None if i is None else self.totals()[i]

    def broadcast(self, now):
        r3 = lambda v: round(v, 3)
        self.room.push_fast({
            "sh": [[s.id, r3(s.x), r3(s.y), r3(s.vx), r3(s.vy), 1 if s.gold else 0, self.flags(s), KIND.get(getattr(s, "kind", ""), 0)] for s in self.sheep],
            "dg": [[r3(x), r3(y)] for x, y in self.dogs],
            "dv": [[r3(vx), r3(vy)] for vx, vy in self.dvel],   # dog velocities: the page carries them on between packets
            "sc": self.score, "pn": self.penned, "gd": self.golds, "left": round(self.left(now), 2),
            "cd": round(max(0.0, self.t0 + COUNTDOWN - now), 2) if self.t0 is not None else COUNTDOWN,
            "bk": [round(max(0.0, b - now), 2) for b in self.bark_ready],
            "ds": [round(max(0.0, b - now), 2) for b in self.dash_ready],
            "dx": [round(max(0.0, b - now), 2) for b in self.dash_until],
            "ev": self.events,
            **self.extras(now),
        })

    @staticmethod
    def flags(s):
        """Bits for the page: 1 scared by a woof, 2 napping, 4 in a stampede, 8 lured by a whistle."""
        return (1 if s.scare > 0 else 0) | (2 if s.nap > 0 else 0) | (4 if s.stamp > 0 else 0) | (8 if s.lure else 0)

    def extras(self, now):
        """The state both channels carry besides positions: twists, powers, the cup, overtime."""
        evt = self.evt if self.evt and now < self.evt[1] else None
        return {
            "tot": self.totals() if self.cup else None, "round": self.round if self.cup else None,
            "between": round(max(0.0, self.between - now), 2) if self.between is not None else None,
            "evt": [evt[0], round(evt[1] - now, 1), evt[2]] if evt else None,
            "spot": self.spot, "spotIn": round(max(0.0, self.spot_at - now), 1) if self.spot is not None and self.spot_at else None,
            "bone": self.bone, "pt": [p[:5] for p in self.patches],
            "pw": [[k, round(max(0.0, u - now), 1)] if k and u > now else None for k, u in self.power],
            "wh": [round(max(0.0, b - now), 2) for b in self.whistle_ready],
            "br": self.breed, "ot": self.ot, "fz": [1 if now < f else 0 for f in self.frenzy_until],
            "ud": [1 if self.underdog(i, now) else 0 for i in range(len(self.seats))],
        }

    # -- bots: pick a sheep, get round behind it (seen from our pen), and push it home

    def bot_think(self, i, level, now):
        react, speed, noise, barks, sniff = BOT[level]
        if now < self.bot_next[i] or not self.sheep:
            return
        self.bot_next[i] = now + react
        self.caps[i] = speed
        rng = self.rng
        if sniff and rng.random() < sniff:  # an easy dog gets distracted: it stops where it is for a moment
            self.targets[i] = list(self.dogs[i])
            self.bot_next[i] = now + rng.uniform(1.0, 2.0)
            return
        dx, dy = self.dogs[i]
        persona = self.persona[i] if level != "easy" else None   # 🤖 how this bot likes to herd (#2524)
        # what's worth chasing: never the goat (it would butt our own sheep out), not a napper, in overtime only gold
        pool = [s for s in self.sheep if s.kind != "goat" and (s.nap <= 0 or level == "easy") and (s.gold or self.ot is None)]
        if not pool:
            return
        mine = [k for k in range(len(self.pens)) if k == i or (self.team and self.team[k] == self.team[i])]
        def home_of(s):  # in teams, whichever of our pens is nearest
            return min(mine, key=lambda k: math.hypot(s.x - self.pens[k][0], s.y - self.pens[k][1]))
        def cost(s):
            q = self.pens[home_of(s)]
            home = math.hypot(s.x - q[0], s.y - q[1])
            reach = math.hypot(s.x - dx, s.y - dy)
            rival = min((math.hypot(s.x - q[0], s.y - q[1]) for k, q in enumerate(self.pens) if k not in mine), default=9)
            worth = 3 if s.gold else WORTH.get(s.kind, 1) or 1
            if persona == "gold" and (s.gold or s.kind == "mega"):
                worth *= 2.5          # 🎯 Gold hunter: anything shiny or big
            if s.kind == "lamb" or any(o.mum == s.id for o in self.sheep if o.kind == "lamb"):
                worth *= 1.5          # a ewe brings her lamb along
            c = (home + reach * 0.6 + (0.25 if rival < 0.3 else 0)) / worth
            if persona == "sweeper":  # 🧹 Flock sweeper: big bunches first
                c /= 1 + 0.12 * sum(1 for o in pool if abs(o.x - s.x) < 0.12 and abs(o.y - s.y) < 0.12)
            return c
        if level == "hard" and self.contest(i, now):
            return
        aim = next((s for s in pool if s.id == self.bot_aim[i]), None)
        if level == "easy":
            if aim is None or rng.random() < 0.08:
                aim = min(pool, key=lambda s: math.hypot(s.x - dx, s.y - dy) + rng.random() * 0.3)
        else:
            best = min(pool, key=cost)
            if aim is None or cost(best) < cost(aim) * 0.7:
                aim = best
        self.bot_aim[i] = aim.id
        px, py, nx, ny = self.pens[home_of(aim) if level != "easy" else i]
        # the cluster round the chosen sheep: push its centre, so the dog drives a group, not one sheep
        group = [s for s in pool if math.hypot(s.x - aim.x, s.y - aim.y) < 0.12] if level != "easy" else [aim]
        gx = sum(s.x for s in group) / len(group)
        gy = sum(s.y for s in group) / len(group)
        hx, hy = px + nx * 0.02, py + ny * 0.02  # a point just inside the pen mouth
        ux, uy = gx - hx, gy - hy
        d = math.hypot(ux, uy) or 1
        ux, uy = ux / d, uy / d
        behind = (gx + ux * 0.11, gy + uy * 0.11)
        side = (dx - gx) * ux + (dy - gy) * uy   # >0: the dog is already on the far side of the sheep from the pen
        if side < 0.03:   # loop round the flock, not through it
            perp = (-uy, ux)
            if (dx - gx) * perp[0] + (dy - gy) * perp[1] < 0:
                perp = (uy, -ux)
            target = (gx + perp[0] * 0.2 + ux * 0.1, gy + perp[1] * 0.2 + uy * 0.1)
        elif math.hypot(dx - behind[0], dy - behind[1]) < 0.05:
            target = (gx - ux * 0.04, gy - uy * 0.04)   # in position: walk them in
        else:
            target = behind
        if barks and side > 0.05 and d < 0.32 and len(group) >= 2 and math.hypot(dx - gx, dy - gy) < 0.16:
            self.bark(i, now, mega=len(group) >= 5 and d < 0.25)
        elif persona == "barker" and level != "easy" and side > 0.0 and len(group) >= 1 and math.hypot(dx - gx, dy - gy) < 0.2 \
                and rng.random() < 0.3:
            self.bark(i, now)   # 📣 Chaos barker: woofs at anything
        if barks and side < 0.03 and math.hypot(dx - target[0], dy - target[1]) > 0.35:  # far round the flock: 💨
            self.dash(i, now)
        tx = target[0] + rng.gauss(0, noise)
        ty = target[1] + rng.gauss(0, noise)
        self.targets[i] = [min(W - DOG_R, max(DOG_R, tx)), min(H - DOG_R, max(DOG_R, ty))]

    def contest(self, i, now):
        """Hard bots: a rival driving a golden sheep home gets cut off: stand in the sheep's path to the rival's pen
        and woof it away once close. True when the bot is busy doing that."""
        gold = next((s for s in self.sheep if s.gold), None)
        if gold is None:
            return False
        dx, dy = self.dogs[i]
        if math.hypot(gold.x - dx, gold.y - dy) > 0.45:
            return False
        for j, (px, py, _, _) in enumerate(self.pens):
            if j == i or not self.active(j) or (self.team and self.team[j] == self.team[i]):
                continue
            rx, ry = self.dogs[j]
            if math.hypot(gold.x - rx, gold.y - ry) < 0.2 and math.hypot(gold.x - px, gold.y - py) < 0.45:
                bx, by = gold.x + (px - gold.x) * 0.35, gold.y + (py - gold.y) * 0.35   # in the lane to the rival's pen
                self.targets[i] = [min(W - DOG_R, max(DOG_R, bx)), min(H - DOG_R, max(DOG_R, by))]
                if math.hypot(gold.x - dx, gold.y - dy) < 0.14:
                    self.bark(i, now)
                return True
        return False

    # -- the rest of the game contract

    def bot_ready(self):
        return False  # bots play inside frame()

    def on_leave(self, p):
        r = self.room
        p.eliminated = True
        if not any((q := r.players.get(pid)) and not q.eliminated for pid in self.seats):
            r.finish(None, "Everyone left the meadow.")
        else:
            r.add_log(f"🐕 {p.name} heads home. Their pen stays open.")

    def meta(self, p):
        i = self.seat(p)
        return "" if i is None else f"🐑 {self.totals()[i]}"

    def final_scores(self):
        tot = self.totals()
        return {pid: tot[i] for i, pid in enumerate(self.seats)}

    def view(self, p):
        self.compat()
        now = self.last_frame or time.time()
        return {"sheepdog": {
            "W": W, "H": H, "sr": SHEEP_R, "dr": DOG_R, "pen": PEN, "pens": self.pens, "seats": self.seats,
            "me": self.seat(p), "score": self.score, "pn": self.penned, "gd": self.golds,
            "stats": [{**st, "penned": self.penned[k], "golds": self.golds[k]} for k, st in enumerate(self.stats)], "secs": self.secs(), "dusk": DUSK, "speed": DOG_SPEED,
            "barkOn": bool(self.s.get("bark", True)), "barkR": BARK_R, "barkCd": self.bark_cd(),
            "left": round(self.left(now), 2),
            "cd": round(max(0.0, self.t0 + COUNTDOWN - now), 2) if self.t0 is not None else COUNTDOWN,
            "bk": [round(max(0.0, b - now), 2) for b in self.bark_ready],
            "ds": [round(max(0.0, b - now), 2) for b in self.dash_ready],
            "dashOn": bool(self.s.get("dash", True)), "dashCd": DASH_CD, "dashK": DASH_K,
            "obs": [[x, y, r, k] for x, y, r, k in self.obs], "team": self.team,
            "season": self.s.get("season", "summer"), "meadow": self.meadow, "persona": self.persona,
            "whistleOn": bool(self.s.get("whistle")), "whistleCd": WHISTLE_CD, "megaK": MEGA_K, "thief": bool(self.s.get("thief")),
            "events": self.s.get("events", "off"), "clear": self.clear, "cup": self.cup, "rounds": CUP_ROUNDS, "breeds": list(BREEDS),
            "standings": self.standings() if self.between is not None else None,
            "roundWon": getattr(self, "round_won", []) if self.between is not None else None,
            "roundNames": ROUND_NAME, "cupBreak": CUP_BREAK,
            **self.extras(now),
            "sh": [[s.id, s.x, s.y, s.vx, s.vy, 1 if s.gold else 0, self.flags(s), KIND.get(getattr(s, "kind", ""), 0)] for s in self.sheep], "dg": self.dogs,
        }}
