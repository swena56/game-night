"""Meteor Shot: arc a comet into a glowing ring; the server flies and scores each launch.

Each player fires `shots` comets, one each per round, in turn. A launch has an angle (up), a power and an aim
(left/right); wind bends the comet sideways the longer it flies. The ring drifts during flight, and the ring, wind
and gravity change every round. Each round also hangs ⭐ stars along one route to the ring (fly through them
for points; all of them and the ring is a constellation) and, from round 2, 🪨 asteroids that stop a comet.

Ideas #958–#977 (server): asteroids keep clear of every way to the drifting ring, the ring's drift starts with each
round, only a comet through the ring (1.45 + the comet) scores on it, a player leaving can end a round, no MVP bonus
when alone, easy bots aim sloppier and bots take their time, a gale never makes the ring unreachable, and the
host picks how much the ring moves; each shot reports its miss distance and how its points add up.
"""
import datetime
import math
import random
import time

from .base import Game, GameError

RING_Y = 2.2                      # the ring's height in the scene (the client draws it at the same height)
ANGLE, POWER, AIM = (18, 72), (8, 20), (-16, 16)
BOT_ERR = {"easy": (7.0, 2.2, 4.0), "normal": (3.5, 1.1, 2.0), "hard": (1.5, 0.45, 0.8)}  # σ angle°, power, aim°


def clamp(v, lo_hi):
    return max(lo_hi[0], min(lo_hi[1], v))


def fly(angle, power, aim, target, wind, gravity=4.9):
    """Where a launch crosses the ring's plane: (x, y). Same maths on the client for the flight path."""
    rad = math.radians(angle)
    vz, vy = power * math.cos(rad), power * math.sin(rad)
    t = target[1] / max(0.01, vz)
    x = math.tan(math.radians(aim)) * target[1] + wind * t * t * 0.8
    return x, vy * t - gravity * t * t


STAR_PTS, CONSTELLATION = 20, 40      # each star flown through; all of them in one shot that also scores on the ring
STAR_R, ROCK_R = 0.75, 0.8            # how close the comet has to pass to a star, or to hit an asteroid


def at(angle, power, aim, wind, gravity, t):
    """The comet t seconds after launch: (x, y, distance down-range)."""
    rad = math.radians(angle)
    vz, vy = power * math.cos(rad), power * math.sin(rad)
    return math.tan(math.radians(aim)) * vz * t + wind * t * t * 0.8, vy * t - gravity * t * t, vz * t


def along(shot, target, wind, gravity, stars, rocks, steps=90, shield=False):
    """What a shot meets on the way to the ring's plane: (stars flown through [[index, seconds]], when it hits an
    asteroid or None). Nothing past an asteroid counts. With a 🛡️ shield the first asteroid it meets is shrugged off
    (the third value: when, or None)."""
    angle, power, aim = shot
    total = target[1] / (power * math.cos(math.radians(angle)))
    got, saved, ignored = {}, None, None
    for k in range(1, steps + 1):
        t = total * k / steps
        p = at(angle, power, aim, wind, gravity, t)
        hit = next((j for j, rock in enumerate(rocks) if j != ignored and math.dist(p, rock) < ROCK_R), None)
        if hit is not None and shield and ignored is None:   # the shield takes this asteroid: the comet flies on through it
            saved, ignored, hit = round(t, 3), hit, None
        if hit is not None:
            res = [[i, s] for i, s in got.items()], round(t, 3)
            return (*res, saved) if shield else res
        for i, star in enumerate(stars):
            if i not in got and math.dist(p, star) < STAR_R:
                got[i] = round(t, 3)
    res = [[i, s] for i, s in got.items()], None
    return (*res, saved) if shield else res


RING_R, COMET_R = 1.45, 0.15          # #972: the ring as drawn, and how far a comet's edge reaches
# #2173 more fun: a pair of gates (through both), a small bonus ring beside the main one, grazing an asteroid
GATE_R, GATE_PTS = 0.7, 30
BONUS_R, BONUS_PTS = 0.55, 60
GRAZE, GRAZE_PTS = 0.5, 15            # passing within ROCK_R + GRAZE of an asteroid without hitting it
TEAM_PTS = 30                         # 🤝 every star of a round taken by the team, between them


def passes(shot, target, wind, gravity, points, radius, steps=90):
    """Indexes of `points` a shot passes within `radius` of before the ring's plane."""
    angle, power, aim = shot
    total = target[1] / (power * math.cos(math.radians(angle)))
    got = set()
    for k in range(1, steps + 1):
        p = at(angle, power, aim, wind, gravity, total * k / steps)
        got |= {i for i, q in enumerate(points) if math.dist(p, q) < radius}
    return got


def closest(shot, target, wind, gravity, rocks, until=None, steps=90):
    """How close a shot comes to each asteroid (before `until` seconds, if it broke up)."""
    angle, power, aim = shot
    total = target[1] / (power * math.cos(math.radians(angle)))
    near = [99.0] * len(rocks)
    for k in range(1, steps + 1):
        t = total * k / steps
        if until is not None and t > until:
            break
        p = at(angle, power, aim, wind, gravity, t)
        for i, r in enumerate(rocks):
            near[i] = min(near[i], math.dist(p, r))
    return near


def points_for(x, y, target, center_y=RING_Y, center_x=None):
    """100 dead centre, falling off with distance; nothing unless the comet passes through the ring (#972)."""
    center_x = target[0] if center_x is None else center_x
    d = math.hypot(x - center_x, y - center_y)
    if d > RING_R + COMET_R:
        return 0
    return max(1, 100 - int(d * 22))


class MeteorShot(Game):
    id = "meteorshot"
    solo_bots = 2
    category = "action"
    name = "Meteor Shot"
    icon = "☄️"
    blurb = "Shape a comet's arc and thread it through a 3D cosmic target."
    min_players = 1
    max_players = 6
    howto = [
        "Set the angle (how high), power (how far) and aim (left or right), then lead the drifting ring. The guide shows only the first part of the arc.",
        "⭐ Fly through stars on the way: +20 each. All three in a shot that also scores on the ring is a 🌌 constellation: +40 more. One arc can take them all.",
        "🪨 From round 2, asteroids hang in the way: a comet that hits one breaks up and misses the ring (stars it already took still count).",
        "Wind pushes the comet sideways, more the longer it flies. Aim into the wind.",
        "The ring drifts while your comet is in flight, so time your shot.",
        "The ring and wind change every round. Score 80+ to build a streak: each follow-up streak hit adds 15 points (up to +45).",
        "Once per game, fire a Nova shot for 1.5× points. Save it for your best aim—or use it to catch the leader.",
        "🏁 The final round is the Finale: every shot scores double, so nobody is out of it until the last comet.",
        "⚔️ Tied at the top? The tied players get a sudden-death shoot-off: one shot each at a fresh ring, best shot wins (up to three tries).",
        "Gravity shifts between rounds, changing the comet's arc. The current gravity is shown in the HUD and shot preview.",
        "🌀 Some rounds have a twist: a 🌪️ gale doubles the wind, a 🍀 lucky ring pays ×1.5.",
        "The best-scoring shot each round earns a 25-point Round MVP bonus. Tied best shots all earn it.",
        "With full aim help, a line shows how near the comet passes the ring's centre: ✅ through, ❌ past it, or 🪨 into an asteroid.",
    ]
    settings_schema = {"shots": ("Shots", [(3, "3 shots"), (5, "5 shots")], 3),
                       "guide": ("Aim help", [("part", "Start of the arc"), ("full", "Whole path and score estimate (easy)")], "part"),
                       "motion": ("Ring motion", [("normal", "🌀 Drifts"), ("calm", "😌 Calm"), ("wild", "🌪️ Wild")], "normal"),   # #977
                       # #2173
                       "mode": ("Mode", [("match", "Match: most points wins"), ("team", "🤝 Team constellation: stars count together"),
                                         ("practice", "🧪 Practice orbit: set your own wind and gravity")], "match"),
                       "sky": ("Sky", [("classic", "Stars and asteroids"), ("plus", "➕ Plus: gate pairs, a bonus ring, asteroid grazes, a 🛡️ shield")], "classic"),
                       "gravity": ("Gravity", [("mixed", "Changes each round"), ("low", "🌕 Low-G every round: long, floaty arcs")], "mixed"),
                       "daily": ("📅 Daily sky", [(False, "Off"), (True, "On: today's rings and winds, the same everywhere")], False)}
    record_defaults = {"mode": "match", "sky": "classic", "gravity": "mixed", "daily": False}   # #2173
    gates, bonus_ring = (), None
    MOTION = {"calm": (0.35, 0.6), "normal": (1.0, 1.0), "wild": (1.6, 1.4)}
    stars, rocks, route = (), (), None  # games saved before the star field have none

    def start(self, seated, rng):
        if self.s.get("daily"):     # #2173.14 today's sky: the same seed in every room
            self.day = datetime.date.today().isoformat()
            rng = random.Random(f"meteorshot-{self.day}-{self.s.get('shots', 3)}-{self.s.get('sky')}-{self.s.get('gravity')}")
        self.rng = rng
        self.started_at = time.time()
        self.seats = [p.id for p in seated]
        self.shots = int(self.s.get("shots", 3))
        if self.s.get("mode") == "practice":
            self.shots = 99
        self.team_got = set()
        self.round = 0
        self.fired = 0                # launches this round
        self.round_scores = {}
        self.mvp = None
        self.last = None
        self.new_target()
        self.room.turn = self.seats[0]
        timer = self.room.settings.get("timer")
        self.room.deadline = time.time() + timer if timer else None
        for p in seated:
            p.g.score = 0
            p.g.shots = 0
            p.g.best = 0
            p.g.nova = True
            p.g.shield = self.s.get("sky") == "plus"
            p.g.stats = {"hits": 0, "ring": 0, "stars": 0, "streak": 0, "nova": 0, "bonus": 0}
        self.room.add_log(f"☄️ Meteor Shot! {self.shots} launches each: lead the drifting ring. {self.gravity_text()} this round.", "big")

    def new_target(self):
        self.target = [round(self.rng.uniform(-2.45, 2.45), 2), round(self.rng.uniform(8.5, 12.0), 2)]
        self.target_phase = self.rng.uniform(0, math.tau)
        md, ms = self.MOTION.get(self.s.get("motion", "normal"), (1.0, 1.0))
        self.target_drift = self.rng.uniform(0.35, 0.7) * md
        self.target_speed = self.rng.uniform(0.75, 1.05) * ms
        self.round_at = time.time()          # #971: the drift starts with the round
        self.wind = round(self.rng.uniform(-0.7, 0.7), 2)
        self.gravity = 3.4 if self.s.get("gravity") == "low" else self.rng.choice((3.4, 4.9, 6.4))
        if getattr(self, "tuned", None):   # 🧪 practice: the wind and gravity you set
            self.wind, self.gravity = self.tuned
        # 🌀 from round 2 a twist changes the rules of the round: a gale doubles the wind, a lucky ring pays half again
        self.twist = None if getattr(self, "round", 0) == 0 else self.rng.choice((None, "gale", "lucky"))
        if self.s.get("mode") == "practice":
            self.twist = None
        if self.twist == "gale":
            self.wind = round(math.copysign(max(0.9, min(1.4, abs(self.wind) * 2)), self.wind or 1), 2)
        self.new_field()
        # #976: a gale that left no launch able to reach the ring is eased off until one can
        for _ in range(8):
            if self.route is not None or abs(self.wind) < 0.2:
                break
            self.wind = round(self.wind * 0.85, 2)
            self.new_field()

    def new_field(self):
        """Hang this round's stars along one shot that reaches the ring, and asteroids clear of that route."""
        routes = []
        for _ in range(60):
            angle, power = self.rng.uniform(28, 66), self.rng.uniform(10, 19)
            t = self.target[1] / (power * math.cos(math.radians(angle)))
            drift = self.wind * t * t * 0.8
            aim = math.degrees(math.atan((self.target[0] - drift) / self.target[1]))
            x, y = fly(angle, power, aim, self.target, self.wind, self.gravity)
            if AIM[0] <= aim <= AIM[1]:
                routes.append((abs(y - RING_Y), angle, power, aim))
            if routes and routes[-1][0] < 0.5:
                break
        self.stars, self.rocks, self.route = [], [], None
        # #1708: only a route that really reaches the ring (within a metre of its plane) can carry the stars
        routes = [r for r in routes if r[0] < 1.0]
        if not routes:   # a strong crosswind or odd gravity can beat the lucky dip: look through every launch in turn
            for a2 in range(20, 70, 2):
                for p2 in range(32, 81):
                    t = self.target[1] / (p2 / 4 * math.cos(math.radians(a2)))
                    aim = math.degrees(math.atan((self.target[0] - self.wind * t * t * 0.8) / self.target[1]))
                    miss = abs(fly(a2, p2 / 4, aim, self.target, self.wind, self.gravity)[1] - RING_Y)
                    if AIM[0] <= aim <= AIM[1] and miss < 1.0:
                        routes.append((miss, float(a2), p2 / 4, aim))
        self.gates, self.bonus_ring = [], None   # never the last round's
        if not routes:
            return
        _, angle, power, aim = min(routes)
        self.route = [round(angle, 1), round(power, 1), round(aim, 1)]
        total = self.target[1] / (power * math.cos(math.radians(angle)))
        self.stars = [[round(v, 2) for v in at(angle, power, aim, self.wind, self.gravity, total * f)] for f in (0.3, 0.52, 0.74)]
        want = 0 if getattr(self, "round", 0) == 0 else 2 if self.round >= getattr(self, "shots", 3) - 1 else 1
        way = [at(angle, power, aim, self.wind, self.gravity, total * k / 40) for k in range(41)]
        # #970: and the ways to where the drifting ring may be (either side of its middle), so no rock sits
        # across a shot at the ring wherever it has drifted to
        dr = getattr(self, "target_drift", 0)
        for off in (-dr, dr):
            a2 = math.degrees(math.atan((self.target[0] + off - self.wind * total * total * 0.8) / self.target[1]))
            way += [at(angle, power, a2, self.wind, self.gravity, total * k / 40) for k in range(41)]
        for _ in range(80):
            if len(self.rocks) >= want:
                break
            rock = [round(self.rng.uniform(-2.2, 2.2), 2), round(self.rng.uniform(1.2, 4.8), 2),
                    round(self.target[1] * self.rng.uniform(0.35, 0.75), 2)]
            if all(math.dist(rock, p) > ROCK_R + 0.8 for p in way) and all(math.dist(rock, o) > 1.8 for o in self.rocks):
                self.rocks.append(rock)
        self.gates, self.bonus_ring = [], None
        if self.s.get("sky") == "plus":
            # 🔗 two gates on another arc (a flatter or a loftier one than the stars'), and a small ring off to one side
            for _ in range(30):
                a2 = angle + self.rng.choice((-1, 1)) * self.rng.uniform(9, 16)
                if not 20 <= a2 <= 68:
                    continue
                # the power that still reaches the ring's height at that angle
                rad = math.radians(a2)
                best = min((abs(fly(a2, pw / 4, aim, self.target, self.wind, self.gravity)[1] - RING_Y), pw / 4) for pw in range(32, 81))
                if best[0] > 0.6:
                    continue
                p2 = best[1]
                t2 = self.target[1] / (p2 * math.cos(rad))
                gates = [[round(v, 2) for v in at(a2, p2, aim, self.wind, self.gravity, t2 * f)] for f in (0.4, 0.66)]
                if all(math.dist(g, r) > ROCK_R + GATE_R + 0.3 for g in gates for r in self.rocks):
                    self.gates = gates
                    break
            side = self.rng.choice((-1, 1))
            bx = self.target[0] + side * self.rng.uniform(2.6, 3.2)
            # it must hang where the launcher can still turn to, wind and all: otherwise, the other side
            def turn(x):
                return min(abs(math.degrees(math.atan((x - self.wind * k * k * 0.8) / self.target[1]))) for k in (0.8, 1.1, 1.5))
            if abs(bx) > 4.2 or turn(bx) > AIM[1] - 2:
                other = self.target[0] - side * self.rng.uniform(2.6, 3.2)
                bx = min((bx, other), key=turn)
                if turn(bx) > AIM[1] - 2:      # close in with the main ring off to one side: bring it in to the edge of the turn
                    bx = math.copysign(self.target[1] * math.tan(math.radians(AIM[1] - 2)), bx)
            self.bonus_ring = [round(bx, 2), round(RING_Y + self.rng.uniform(-0.6, 0.9), 2)]

    def round_elapsed(self):
        return time.time() - getattr(self, "round_at", getattr(self, "started_at", time.time()))

    def target_at(self, elapsed):
        phase = getattr(self, "target_phase", 0) + elapsed * getattr(self, "target_speed", 0)
        drift = getattr(self, "target_drift", 0)
        return (self.target[0] + drift * math.sin(phase), RING_Y + drift * 0.2 * math.cos(phase * 0.8))

    def live_seats(self):
        return [i for i in self.seats if i in self.room.players and not self.room.players[i].spectator and not self.room.players[i].eliminated]

    def act(self, p, a):
        self.require_turn(p)
        if a.get("type") in ("tune", "done"):
            return self.practice(p, a)
        if a.get("type") != "fire":
            raise GameError("Unknown action.")
        angle, power, aim = a.get("angle"), a.get("power"), a.get("aim", 0)
        nums = (angle, power, aim)
        if not all(isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v) for v in nums):
            raise GameError("Set an angle and power first.")
        nova = a.get("nova", False)
        if not isinstance(nova, bool):
            raise GameError("Invalid Nova shot.")
        if nova and not getattr(p.g, "nova", True):
            raise GameError("Your Nova shot has already been used.")
        angle, power, aim = round(clamp(angle, ANGLE), 1), round(clamp(power, POWER), 1), round(clamp(aim, AIM), 1)
        elapsed = self.round_elapsed()
        flight = self.target[1] / (power * math.cos(math.radians(angle)))
        impact_target = self.target_at(elapsed + flight)
        x, y = fly(angle, power, aim, self.target, self.wind, self.gravity)
        pts = points_for(x, y, self.target, impact_target[1], impact_target[0])
        if getattr(self, "sd", None):
            return self.shoot_off_shot(p, angle, power, aim, x, y, pts, impact_target, elapsed)
        shield = a.get("shield") is True and getattr(p.g, "shield", False) and bool(self.rocks)
        saved = None
        if shield:   # 🛡️ armed: the first asteroid in the way is shrugged off (used up only if it is)
            got, broke, saved = along((angle, power, aim), self.target, self.wind, self.gravity, self.stars, self.rocks, shield=True)
            if saved is not None:
                p.g.shield = False
        else:
            got, broke = along((angle, power, aim), self.target, self.wind, self.gravity, self.stars, self.rocks)
        if broke is not None:
            pts = 0
        constellation = len(got) >= 3 and pts > 0
        star_pts = STAR_PTS * len(got) + (CONSTELLATION if constellation else 0)
        # ➕ Plus sky: through both gates, the small bonus ring, a near miss on an asteroid
        shot = (angle, power, aim)
        gate_pts = GATE_PTS if self.gates and broke is None and len(passes(shot, self.target, self.wind, self.gravity, self.gates, GATE_R)) == len(self.gates) else 0
        br = self.bonus_ring
        ring2 = BONUS_PTS if br and broke is None and math.hypot(x - br[0], y - br[1]) <= BONUS_R + COMET_R else 0
        grazes = 0
        if self.s.get("sky") == "plus" and self.rocks:
            grazes = sum(ROCK_R <= d < ROCK_R + GRAZE for d in closest(shot, self.target, self.wind, self.gravity, self.rocks, broke))
        extra = gate_pts + ring2 + grazes * GRAZE_PTS
        team = 0
        if self.s.get("mode") == "team" and self.stars:   # 🤝 the round's stars, lit by anyone on the team
            before = len(self.team_got)
            self.team_got |= {i for i, _ in got}
            if before < len(self.stars) <= len(self.team_got):
                team = TEAM_PTS
                for i in self.live_seats():
                    self.room.players[i].g.score += TEAM_PTS
                self.moment(f"🤝 Team constellation! Every star lit: +{TEAM_PTS} each", "gold", "fanfare")
        star_pts += extra
        finale = self.round == self.shots - 1     # 🏁 the last round counts double: a trailing player can still catch up
        lucky = getattr(self, "twist", None) == "lucky"
        scored = int(pts * (1.5 if nova else 1.0) * (2 if finale else 1) * (1.5 if lucky else 1)) + star_pts
        p.g.score += scored
        p.g.shots += 1
        p.g.best = max(getattr(p.g, "best", 0), scored)
        p.g.streak = getattr(p.g, "streak", 0) + 1 if pts >= 80 else 0
        bonus = min(45, max(0, p.g.streak - 1) * 15)
        p.g.score += bonus
        p.g.last_pts = scored + bonus   # #1714: this round's points, shown beside the player's score
        st = getattr(p.g, "stats", None)
        if st is None:
            st = p.g.stats = {"hits": 0, "ring": 0, "stars": 0, "streak": 0, "nova": 0, "bonus": 0}
        st["hits"] += pts > 0
        st["ring"] += pts
        st["stars"] += len(got)
        st["streak"] = max(st["streak"], p.g.streak)
        st["nova"] += int(pts * 0.5 * (2 if finale else 1) * (1.5 if lucky else 1)) if nova else 0
        st["bonus"] += extra + bonus + team
        if nova:
            p.g.nova = False
        miss = round(math.hypot(x - impact_target[0], y - impact_target[1]), 2)
        parts = [["Ring", pts]] + ([["🌟 Nova ×1.5", None]] if nova else []) + ([["🏁 Finale ×2", None]] if finale else []) \
            + ([["🍀 Lucky ×1.5", None]] if lucky else []) + ([[f"⭐ Stars ×{len(got)}", STAR_PTS * len(got)]] if got else []) \
            + ([["🌌 Constellation", CONSTELLATION]] if constellation else []) + ([[f"🔥 Streak {p.g.streak}", bonus]] if bonus else []) \
            + ([["🔗 Gate pair", gate_pts]] if gate_pts else []) + ([["💫 Bonus ring", ring2]] if ring2 else []) \
            + ([[f"😮 Graze ×{grazes}", grazes * GRAZE_PTS]] if grazes else []) + ([["🛡️ Shield saved it", None]] if saved is not None else []) \
            + ([["🤝 Team constellation", team]] if team else [])
        self.last = {"pid": p.id, "angle": angle, "power": power, "aim": aim, "landing": [round(x, 3), round(y, 3)],
                     "miss": miss, "parts": parts,                                                  # #968 #977
                     "points": scored + bonus, "base": pts, "nova": nova, "finale": finale, "bonus": bonus, "streak": p.g.streak,
                     "target": list(self.target), "targetImpact": [round(impact_target[0], 3), round(impact_target[1], 3)],
                     "elapsed": elapsed, "wind": self.wind, "gravity": self.gravity,
                     "stars": [list(s) for s in self.stars], "rocks": [list(r) for r in self.rocks],
                     "got": got, "broke": broke, "starPts": star_pts, "saved": saved,
                     "gates": [list(g) for g in self.gates], "bonusRing": self.bonus_ring,
                     "n": getattr(self, "fired_total", 0) + 1}
        self.fired_total = self.last["n"]
        tag = " 🎯 Bullseye!" if pts >= 90 else ""
        combo = f" (+{bonus} streak bonus!)" if bonus else ""
        mult = (" 🌟 NOVA ×1.5!" if nova else "") + (" 🏁 FINALE ×2!" if finale else "")
        extra = (" 🪨 broke up on an asteroid!" if broke is not None else "") + (f" ⭐×{len(got)}" if got else "")
        self.room.add_log(f"☄️ {p.name} scores {scored + bonus}{mult}{combo}{tag}{extra} ({p.g.shots}/{self.shots}).", "info")
        if constellation:
            self.moment(f"🌌 {p.name}: CONSTELLATION!", "gold", "fanfare")
        if pts >= 90:
            self.moment(f"🎯 {p.name}: {scored + bonus}!", "gold", "fanfare")
        self.fired = getattr(self, "fired", 0) + 1
        self.round_scores = getattr(self, "round_scores", {})
        self.round_scores[p.id] = scored + bonus
        return self.after_shot()

    def after_shot(self):
        """When everyone still playing has shot this round: the MVP, then the next round (or the end)."""
        if self.s.get("mode") == "practice":   # 🧪 the same ring until you set a new one; bots sit practice out
            self.round_scores = {}
            self.room.advance()
            return None
        live = self.live_seats()
        shot = [i for i in getattr(self, "round_scores", {}) if i in live]
        if live and len(shot) >= len(live):   # everyone's shot is in: award the round's best hit
            top = max(self.round_scores[i] for i in shot)
            winners = [i for i in shot if self.round_scores[i] == top]
            if len(live) > 1:                 # #974: no MVP bonus when you're the only one shooting
                for pid in winners:
                    self.room.players[pid].g.score += 25
                self.mvp = {"round": self.round + 1, "pids": winners, "points": top, "bonus": 25}
                names = [self.room.players[i].name for i in winners]
                if len(names) == 1:
                    self.room.add_log(f"🏅 {names[0]} wins Round MVP (+25)!", "big")
                    self.moment(f"🏅 Round MVP: {names[0]} +25", "gold", "fanfare")
                else:
                    self.room.add_log(f"🏅 Round MVP tie: {', '.join(names)} each earn +25!", "big")
            self.fired = 0
            self.round_scores = {}
            self.team_got = set()
            if all(self.room.players[i].g.shots >= self.shots for i in live):
                return self.end()
            self.round += 1
            self.new_target()
            if self.round == self.shots - 1:
                self.moment("🏁 FINALE: every point counts double!", "gold", "fanfare")
            self.room.add_log(f"🌠 Round {self.round + 1}: the ring moves; wind {self.wind_text()}, gravity {self.gravity_text()}.", "info")
            if self.twist:
                self.moment("🌪️ GALE: the wind is doubled this round!" if self.twist == "gale" else "🍀 LUCKY RING: every hit pays ×1.5 this round!", "gold", "fanfare")
        elif live and all(self.room.players[i].g.shots >= self.shots for i in live):
            return self.end()
        self.room.advance()
        self.pace_bot()

    def practice(self, p, a):
        """🧪 Practice orbit (#2173.2): set the wind and gravity for a fresh ring, or finish."""
        if self.s.get("mode") != "practice":
            raise GameError("Only in practice.")
        if a["type"] == "done":
            return self.room.finish(p, f"🧪 Practice over: {p.g.score} points in {p.g.shots} shots.")
        wind, gravity = a.get("wind"), a.get("gravity")
        if not isinstance(wind, (int, float)) or isinstance(wind, bool) or not math.isfinite(wind) or gravity not in (3.4, 4.9, 6.4):
            raise GameError("Pick a wind and a gravity.")
        self.tuned = (round(max(-1.4, min(1.4, wind)), 2), gravity)
        self.round += 1
        self.new_target()
        self.room.add_log(f"🧪 {p.name} sets wind {self.wind_text()}, gravity {self.gravity_text()}.")

    def pace_bot(self):
        """#975: a bot takes a moment to line up its shot (easy ones dither longer), so turns don't snap past."""
        r = self.room
        q = r.players.get(r.turn)
        if q and q.bot:
            lo, hi = {"easy": (2.2, 4.0), "normal": (1.6, 3.0), "hard": (1.1, 2.2)}.get(q.bot, (1.6, 3.0))
            r.bot_at = time.time() + self.rng.uniform(lo, hi)

    def on_leave(self, p):
        """#973: a player leaving mid-round: if everyone left has shot, the round ends now; a shoot-off loses them."""
        r = self.room
        was_turn = r.turn == p.id
        p.eliminated = True
        r.add_log(f"{p.name} left the game.")
        left = r.contenders()
        if r.phase != "playing":
            return
        if not left:
            return r.finish(None, "Everyone left.")
        if len(left) == 1 and len(self.seats) > 1:
            return r.finish(left[0], f"🏳️ {p.name} left — {left[0].name} wins!")
        if getattr(self, "sd", None):
            if p.id in self.sd and p.id not in self.sd_scores:
                self.sd_scores[p.id] = -1
            return self.sd_next() if was_turn or len(self.sd_scores) >= len(self.sd) else None
        getattr(self, "round_scores", {}).pop(p.id, None)
        if was_turn or all(i in self.round_scores for i in self.live_seats()):
            res = self.after_shot()
            return res

    def wind_text(self):
        w = self.wind
        return "calm" if abs(w) < 0.1 else f"{'→' if w > 0 else '←'} {abs(w):.1f}"

    def gravity_text(self):
        return {3.4: "🌕 low-G", 4.9: "🪐 standard-G", 6.4: "🪨 heavy-G"}.get(self.gravity, "🪐 standard-G")

    SHOOT_OFFS = 3   # ⚔️ a tie at the top is settled by up to this many one-shot shoot-offs between the tied players

    def end(self):
        scores = self.final_scores()
        top = max(scores.values())
        if self.s.get("mode") == "team" and len(scores) > 1:   # 🤝 everyone wins or loses together
            best = self.room.players[max(scores, key=scores.get)]
            return self.room.finish(best, f"🤝 Team total: {sum(scores.values())} points (top shot: {best.name}, {top}).",
                                    team_winner_ids=list(scores))
        winners = [self.room.players[i] for i, s in scores.items() if s == top]
        if len(winners) == 1:
            return self.room.finish(winners[0], f"🏆 {winners[0].name} wins Meteor Shot with {top} points!")
        if getattr(self, "shootoffs", 0) < self.SHOOT_OFFS:
            return self.start_shoot_off(winners, top)
        return self.room.finish(None, f"🤝 Meteor Shot tied at {top} points!", draw=True)

    def start_shoot_off(self, tied, top):
        """⚔️ Sudden death: each tied player takes one more shot at a fresh ring; the best shot wins."""
        self.shootoffs = getattr(self, "shootoffs", 0) + 1
        self.sd = [p.id for p in tied]
        self.sd_scores = {}
        self.round += 1
        self.started_at = time.time()
        self.new_target()
        self.twist = None
        self.stars, self.rocks, self.route = [], [], None  # a shoot-off is about the ring alone
        self.last = None
        self.moment(f"⚔️ SHOOT-OFF! {' vs '.join(p.name for p in tied)} tied on {top}: one shot each.", "gold", "alarm")
        self.room.begin_turn(self.sd[0])

    def shoot_off_shot(self, p, angle, power, aim, x, y, pts, impact_target, elapsed):
        self.sd_scores[p.id] = pts
        # #2173.20 closest to the centre settles it (equal points are rare once it's measured, not rounded)
        self.__dict__.setdefault("sd_miss", {})[p.id] = round(math.hypot(x - impact_target[0], y - impact_target[1]), 3)
        self.fired_total = getattr(self, "fired_total", 0) + 1
        self.last = {"pid": p.id, "angle": angle, "power": power, "aim": aim, "landing": [round(x, 3), round(y, 3)],
                     "points": pts, "base": pts, "nova": False, "finale": False, "bonus": 0, "streak": 0,
                     "target": list(self.target), "targetImpact": [round(impact_target[0], 3), round(impact_target[1], 3)],
                     "elapsed": elapsed, "wind": self.wind, "gravity": self.gravity, "n": self.fired_total}
        self.room.add_log(f"⚔️ {p.name} shoots off: {pts}.", "info")
        return self.sd_next()

    def sd_next(self):
        if len(self.sd_scores) < len(self.sd):
            return self.room.advance()
        best = max(self.sd_scores.values())
        top = [pid for pid, v in self.sd_scores.items() if v == best]
        miss = self.__dict__.get("sd_miss", {})
        if len(top) > 1 and best > 0 and all(pid in miss for pid in top):
            near = min(miss[pid] for pid in top)
            if sum(miss[pid] == near for pid in top) == 1:
                w = self.room.players[next(pid for pid in top if miss[pid] == near)]
                self.sd = None
                return self.room.finish(w, f"🎯 {w.name} wins the shoot-off: closest to the centre ({near:.2f} off) and Meteor Shot!")
        if len(top) == 1:
            w = self.room.players[top[0]]
            self.sd = None
            return self.room.finish(w, f"🏆 {w.name} wins the shoot-off ({best} to {max([v for k, v in self.sd_scores.items() if k != top[0]] or [0])}) and Meteor Shot!")
        tied = [self.room.players[i] for i in top]
        self.sd = None
        self.moment("⚔️ Still level!", "gold", None)
        return self.end_tied(tied)

    def end_tied(self, tied):
        if self.shootoffs < self.SHOOT_OFFS:
            return self.start_shoot_off(tied, max(self.final_scores().values()))
        self.sd = None
        return self.room.finish(None, f"🤝 Meteor Shot tied at {max(self.final_scores().values())} points, even after {self.SHOOT_OFFS} shoot-offs!", draw=True)

    def on_timeout(self):
        r = self.room
        if getattr(self, "sd", None):   # ⚔️ a shoot-off shot that never came scores nothing
            self.sd_scores[r.turn] = 0
            r.add_log(f"⏰ {r.players[r.turn].name} ran out of time in the shoot-off!", "power")
            return self.sd_next()
        super().on_timeout()

    def skip_turn(self, p):
        if self.s.get("mode") == "practice" and p.bot and any(not self.room.players[i].bot for i in self.live_seats()):
            return True
        if getattr(self, "sd", None):
            return p.id not in self.sd or p.id in self.sd_scores
        return p.id not in self.seats or getattr(p.g, "shots", 0) >= self.shots

    def view(self, p):
        g = p.g
        seated = p.id in getattr(self, "seats", [])
        return {"meteor": {"score": getattr(g, "score", 0) if seated else None, "shots": getattr(g, "shots", 0) if seated else 0,
                "shotsMax": self.shots, "finale": getattr(self, "round", 0) == self.shots - 1, "round": getattr(self, "round", 0) + 1,
                "shootOff": bool(getattr(self, "sd", None)),   # #1701: the sudden-death round is labelled as one
                "target": self.target, "wind": self.wind, "twist": getattr(self, "twist", None),
                "stars": [list(s) for s in self.stars], "rocks": [list(r) for r in self.rocks], "guide": self.s.get("guide", "part"),
                "gravity": getattr(self, "gravity", 4.9), "elapsed": self.round_elapsed(), "motionLevel": self.s.get("motion", "normal"),
                "motion": {"phase": getattr(self, "target_phase", 0), "drift": getattr(self, "target_drift", 0),
                           "speed": getattr(self, "target_speed", 0)},
                "mode": self.s.get("mode", "match"), "sky": self.s.get("sky", "classic"), "day": getattr(self, "day", None),
                "gates": [list(x) for x in self.gates], "bonusRing": self.bonus_ring, "shield": bool(getattr(g, "shield", False)) if seated else False,
                "teamGot": sorted(getattr(self, "team_got", ())), "over": self.room.phase != "playing",
                "stats": {i: getattr(self.room.players[i].g, "stats", None) for i in self.seats if i in self.room.players}
                if self.room.phase != "playing" or getattr(self, "round", 0) >= self.shots - 1 else None,
                "last": self.last, "board": [{"id": i, "name": self.room.players[i].name, "score": self.room.players[i].g.score,
                                              "shots": self.room.players[i].g.shots, "streak": getattr(self.room.players[i].g, "streak", 0),
                                              "nova": getattr(self.room.players[i].g, "nova", True),
                                              "lastPts": getattr(self.room.players[i].g, "last_pts", None)}
                                             for i in self.seats if i in self.room.players], "mvp": getattr(self, "mvp", None)}}

    def meta(self, p):
        return f"☄️{p.g.score}" if hasattr(p.g, "score") else ""

    def final_scores(self):
        return {i: self.room.players[i].g.score for i in self.seats if i in self.room.players}

    def worth(self, angle, power, aim, elapsed):
        """What a launch would score from the ring and the star field, for the bots."""
        gravity = getattr(self, "gravity", 4.9)
        impact = self.target_at(elapsed + self.target[1] / (power * math.cos(math.radians(angle))))
        x, y = fly(angle, power, aim, self.target, self.wind, gravity)
        pts = points_for(x, y, self.target, impact[1], impact[0])
        if not self.stars and not self.rocks:
            return pts
        got, broke = along((angle, power, aim), self.target, self.wind, gravity, self.stars, self.rocks)   # #1710: the same 90 steps the real shot is scored on
        if broke is not None:
            pts = 0
        return pts + STAR_PTS * len(got) + (CONSTELLATION if len(got) >= 3 and pts else 0)

    def bot_turn(self, p):
        # the best launch on a coarse grid, then a level-sized wobble in the hand
        best = (-1, 45, 14, 0)
        elapsed = self.round_elapsed()
        easy = (p.bot or "normal") == "easy"
        # #975: an easy bot looks on a coarser grid and half the time forgets the wind and the ring's drift
        sloppy = easy and self.rng.random() < 0.5
        for angle in range(18, 73, 6 if easy else 2):
            for power in range(8, 21, 2 if easy else 1):
                rad = math.radians(angle)
                t = self.target[1] / (power * math.cos(rad))
                drift = 0 if sloppy else self.wind * t * t * 0.8
                impact = (self.target[0], RING_Y) if sloppy else self.target_at(elapsed + t)
                aim = clamp(math.degrees(math.atan((impact[0] - drift) / self.target[1])), AIM)
                value = self.worth(angle, power, aim, elapsed)
                if value > best[0]:
                    best = (value, angle, power, aim)
        if self.route and (p.bot or "normal") != "easy":   # the starry route, for a bot good enough to spot it
            value = self.worth(*self.route, elapsed)
            if value > best[0]:
                best = (value, *self.route)
        sa, sp, sm = BOT_ERR.get(p.bot or "normal", BOT_ERR["normal"])
        g = self.rng.gauss
        # Bots hold their one Nova for halfway through, unless they are chasing the leader.
        scores = [self.room.players[i].g.score for i in self.live_seats()]
        trailing = p.g.score < max(scores, default=0)
        # #1709: the Nova is spent on a good shot (70+ on the ring), or on the finale whatever the shot is worth
        finale = getattr(self, "round", 0) == self.shots - 1
        use_nova = getattr(p.g, "nova", True) and (p.g.shots >= self.shots // 2 or trailing) and (best[0] >= 70 or finale)
        self.act(p, {"type": "fire", "angle": best[1] + g(0, sa), "power": best[2] + g(0, sp), "aim": best[3] + g(0, sm), "nova": use_nova})
