"""Star Guard: a co-op arcade shooter. Everyone's ship slides along the bottom of one shared sky and
fires automatically; waves of aliens march down in formation, dive-bomb and shoot back, and every fifth
wave a boss arrives. Lives are shared, power-ups drop from aliens, and each player has one smart bomb.

Two styles. Classic is the original: one block of aliens a wave and one kind of boss. Arcade (the default) sends each
wave as a few squads that fly into named formations, adds wardens, splitters and snipers, three different bosses,
rescue pods (a teammate can catch a downed pilot and save the shared life) and a pick of three upgrades between waves.

The server owns the simulation (like Air Hockey): ships steer toward the finger's x at a capped speed,
frame(now) runs the world at 60 fps and the full snapshot streams ~20 times a second on the fast channel.
Sky: x 0..W, y 0..H (aliens at the top, ships at the bottom)."""
import math
import random
import time

from .base import Game, GameError

W, H = 1.0, 1.6
SHIP_Y = 1.5
SHIP_SPEED = 1.1
SHIP_R = 0.035
BULLET_SPEED = 1.9
ENEMY_BULLET = 0.62
FIRE_EVERY = 0.3
RAPID_EVERY = 0.17
POWER_SECS = 9.0
RESPAWN = 2.0
INVULN = 2.0
INTRO = 2.4
GRID_COLS, GRID_STEP_X, GRID_STEP_Y = 7, 0.105, 0.095
BOTTOM_LINE = 1.36           # an alien that gets this low ends the game
POINTS = {"grunt": 10, "tough": 20, "diver": 30}
UFO_Y, UFO_SPEED, UFO_POINTS = 0.065, 0.24, 100   # 🛸 a bonus saucer crosses the top now and then: shoot it for points and a power-up
UFO_EVERY = (14.0, 24.0)
GRAZE_R, GRAZE_PTS, GRAZE_CALL = 0.075, 3, 10   # 🌀 an enemy bullet slipping past a ship (not hitting) scores; a callout every 10
POINTS.update(warden=30, splitter=20, mini=5, sniper=30)
SUPPLY_SECS = 5.0                                # 🎁 a cleared wave arms every live ship with rapid fire or spread for this long

# -- Arcade
KINDS = ("grunt", "tough", "diver", "warden", "splitter", "mini", "sniper")   # the number a kind has in snapshots
HP = {"grunt": 1, "tough": 2, "diver": 1, "warden": 3, "splitter": 2, "mini": 1, "sniper": 2}   # times the crew's toughness
FORMATIONS = {"wall": "The Wall", "vee": "Arrowhead", "wings": "Twin Wings", "columns": "Pillars", "ring": "Pinwheel"}
NEW_KIND = {2: "warden", 3: "splitter", 4: "sniper"}    # the wave that introduces each one
FLY = 1.5                      # seconds an alien takes to swoop to its place
SPIN = 0.55                    # radians a second the pinwheel turns
DROP = 0.064                   # how far a formation comes down at each edge
WARD_R = 0.165                 # a warden shields everyone this close
AIM, BEAM = 1.15, 0.22         # a sniper marks its lane this long, then the beam burns this long
BEAM_R = 0.03                  # half the beam's width, at the ships' line
POD_UP, POD_G = 0.62, 0.62     # a pod's launch speed and the pull that brings it back (units/s, units/s²)
POD_REACH = 0.062
POD_POINTS = 50
DRAFT_SECS = 7.0
# how often aliens fire, by crew size: more ships are more targets on the same shared lives, so a big crew draws less
FIRE = {1: 0.8, 2: 0.66, 3: 0.64, 4: 0.45, 5: 0.42, 6: 0.38}
WARM_UP = {1: 0.6, 2: 0.8}     # the first waves shoot less while people find their feet
HIVE_SHUT, HIVE_OPEN, HIVE_WARN = 3.4, 2.4, 0.9
TWIN_WINDOW = 9.0              # both twins must be down within this long, or the first one gets up again
BOSS_NAMES = {"mothership": "Mothership", "hive": "The Hive", "twins": "The Twins"}
UPGRADES = {                   # key: (icon, name, what it does, how many times it can be taken)
    "guns": ("⚡", "Faster guns", "Fire 15% faster", 3),
    "heavy": ("💥", "Heavy shots", "Every third shot hits twice as hard", 3),
    "side": ("🔱", "Side guns", "Every third volley fans out", 2),
    "pierce": ("🎯", "Piercing shots", "Shots go through one alien", 1),
    "magnet": ("🧲", "Magnet", "Catch drops and pods from further away", 1),
    "bay": ("💣", "Bomb bay", "One more bomb now and after every wave", 1),
    "shield": ("🛡️", "Shield maker", "Start every wave with a shield", 1),
    "engine": ("🚀", "Thrusters", "Slide 25% faster", 1),
}


def formation(name, size):
    """The places of a squad: [(gx, gy, ring)], ring = (radius, angle) for the turning one, else None."""
    out = []
    if name == "wings":
        for k in range(size):
            row, c = divmod(k, 6)
            side = -1 if c < 3 else 1
            out.append((side * (0.14 + 0.095 * (c % 3)), row * 0.09, None))
    elif name == "columns":
        for k in range(size):
            row, c = divmod(k, 4)
            out.append(((c - 1.5) * 0.19, row * 0.08, None))
    elif name == "ring":
        outer = max(6, round(size * 0.68))
        for count, radius in ((outer, 0.24), (size - outer, 0.12)):
            for k in range(count):
                out.append((0.0, 0.24, (radius, math.tau * k / max(1, count))))
    else:
        for k in range(size):
            row, c = divmod(k, GRID_COLS)
            dip = (3 - abs(c - 3)) * 0.045 if name == "vee" else 0.0
            out.append(((c - 3) * GRID_STEP_X, row * 0.09 + dip, None))
    return out


BOT = {  # reaction interval (s), dodge radius, uses bombs
    "easy": (0.22, 0.05, False),
    "normal": (0.12, 0.08, False),
    "hard": (0.05, 0.11, True),
}


def shot_intersection(x0, y0, x1, y1, cx, cy, rx, ry):
    """First point where a shot segment enters a target rectangle, or None if it misses."""
    enter, leave = 0.0, 1.0
    for start, delta, low, high in ((x0, x1 - x0, cx - rx, cx + rx),
                                     (y0, y1 - y0, cy - ry, cy + ry)):
        if abs(delta) < 1e-12:
            if not low <= start <= high:
                return None
            continue
        a, b = (low - start) / delta, (high - start) / delta
        enter, leave = max(enter, min(a, b)), min(leave, max(a, b))
        if enter > leave:
            return None
    return enter


class Alien:
    # Arcade only; class defaults, so aliens in a game saved by an older version have them too
    max = 0
    fly = 0.0        # seconds until it reaches its place (more than FLY: still waiting its turn)
    side = 1         # the side it flies in from
    ring = None      # (radius, angle) on the pinwheel
    warded = False   # a warden is shielding it right now
    stray = False    # launched by the Hive: it leaves the sky instead of joining a formation

    def __init__(self, gx, gy, hp, kind, uid=None):
        self.gx, self.gy, self.hp, self.kind, self.dive = gx, gy, hp, kind, None  # dive: [x, y, vx]
        self.uid = uid


class Ship:
    ups = ()         # upgrades taken, in order (Arcade)
    rescues = 0
    ejected = 0      # the last wave this pilot ejected in: one pod a wave

    def level(self, key):
        return self.ups.count(key)

    def __init__(self, x):
        self.x = self.tx = x
        self.alive = True
        self.respawn = 0.0
        self.invuln = 0.0
        self.shield = False
        self.rapid = 0.0
        self.spread = 0.0
        self.fire_at = 0.0
        self.shots_fired = 0
        self.score = 0
        self.bombs = 1
        self.kills = 0
        self.deaths = 0
        self.grazes = 0
        self.bot_at = 0.0
        self.bot_x = x
        self.combo = 0
        self.combo_at = 0.0


class StarGuard(Game):
    id = "starguard"
    solo_bots = 2
    category = "action"
    howto = [
        "Drag left and right to slide your ship along the bottom. It fires on its own.",
        "Shoot the alien waves before they reach the dashed breach line, and dodge their shots. A breakthrough or running out of shared lives ends the game.",
        "🧑‍🚀 When a ship is hit its pilot ejects (once a wave). Catch the pod before it falls past you and the crew keeps that life.",
        "🔧 After each wave pick one of three upgrades. They last for the whole run.",
        "🔮 A warden shields the aliens around it: shoot it first. 🟣 A splitter breaks in two. 🎯 A sniper marks a lane before it fires: leave the lane, or shoot the sniper.",
        "Catch falling power-ups: ⚡ rapid fire, 🔱 spread shot, 🛡️ shield, ❤️ extra life, and 💣 spare bomb.",
        "🔥 Quick kills build a combo (x2 at 10, x3 at 20). A wave with no ship lost is Flawless: +50 each.",
        "🌀 Let an enemy shot pass close by without hitting you for +3. Shoot the occasional 🛸 saucer for +100 and a power-up.",
        "💣 Tap Bomb to wipe the shots and hurt every alien: you start with one, and a dropped 💣 gives a spare (up to 3). Every 5th wave is a boss: the Mothership, then the Hive (hit it while it is open), then the Twins (down both close together).",
        "The Style setting has Classic: plain blocks of aliens, one boss, no pods and no upgrades.",
    ]
    name = "Star Guard"
    icon = "⭐"
    blurb = "Co-op arcade shooter. Defend the sky together against alien waves, power-ups and bosses."
    min_players = 1
    max_players = 6
    replayable = False
    badges = {**Game.badges, "boss": ("👾", "Boss slayer", "Land the finishing shot on a boss"),
              "untouched": ("🛡️", "Untouched", "Win without losing a ship")}
    record_defaults = {"style": "classic"}   # records from before Arcade belong to Classic
    settings_schema = {
        "style": ("Style", [("arcade", "🚀 Arcade: squads, rescues, upgrades, three bosses"), ("classic", "👾 Classic: the original waves")], "arcade"),
        "waves": ("Waves", [(5, "5 waves (one boss)"), (10, "10 waves"), (15, "15 waves")], 5),
        "lives": ("Shared lives", [(5, "5 lives"), (3, "3 lives (hard)"), (8, "8 lives (easy)")], 5),
    }

    # Arcade state: class defaults, so a game saved by an older version carries on as the Classic game it is
    arcade = False
    squads_left = 0
    squad_size = 0
    formation = None      # the name of the squad that came last
    news = None           # the new kind of alien this wave introduces
    spin = 0.0
    next_uid = 0
    beams = ()            # [sniper's uid, lane x, seconds left, 0 aiming | 1 firing, x, y]
    beam_at = 0.0
    pods = ()             # [x, y, vx, vy, seat]
    draft_until = 0.0
    offers = ()           # per seat: the three upgrades on offer
    picks = ()            # per seat: the one taken, or None
    won = False

    # -- setup

    def start(self, seated, rng):
        self.rng = rng
        self.seats = [p.id for p in seated]
        n = len(self.seats)
        self.ships = [Ship(W * (k + 1) / (n + 1)) for k in range(n)]
        self.lives = self.s["lives"]
        self.wave = 0
        self.aliens = []
        self.boss = None
        self.ufo = None     # [x, direction] while a bonus saucer is crossing
        self.ufo_at = 0.0
        self.pbul = []      # [x, y, seat, vx, dmg]
        self.ebul = []      # [x, y, vx, vy]
        self.pups = []      # [x, y, kind]
        self.pickup_seq = 0
        self.pickup_events = []  # recent [sequence, seat, kind, x, time], for reliable client feedback
        self.fx = self.fy = 0.0
        self.fdir = 1
        self.fspeed = 0.1
        self.stage = "intro"
        self.stage_until = 0.0
        self.alien_fire = 0.0
        self.dive_at = 0.0
        self.dry = 0          # kills since the last power-up drop (a pity timer)
        self.clean = True     # no ship lost this wave
        self.last_frame = None
        self.frames = 0
        self.over = False
        self.arcade = self.s.get("style", "classic") == "arcade"
        self.beams, self.pods, self.offers, self.picks = [], [], [], []
        self.room.turn = None
        self.room.deadline = None
        names = " & ".join(p.name for p in seated[:3]) + ("…" if n > 3 else "")
        self.room.add_log(f"🛸 Star Guard: {names} defend the sky. {self.s['waves']} waves, {self.lives} shared lives.", "big")
        self.next_wave(time.time())

    def seat(self, p):
        return self.seats.index(p.id) if p.id in self.seats else None

    def players_alive(self):
        return sum(1 for s in self.ships if s.alive)

    # -- waves

    def next_wave(self, now):
        self.wave += 1
        self.aliens = []
        self.boss = None
        self.pbul.clear()
        self.ebul.clear()
        self.ufo = None
        self.ufo_at = now + INTRO + self.rng.uniform(*UFO_EVERY)
        n = len(self.seats)
        w = self.wave
        self.news = None
        if self.arcade:
            self.arcade_wave(now)
        elif w % 5 == 0:
            hp = 30 + 10 * n + 4 * w
            self.boss = {"x": W / 2, "y": 0.28, "hp": hp, "max": hp, "dir": 1, "fire": 0.0, "phase": 0.0}
            self.lives += 1
            self.moment(f"👾 BOSS INCOMING — wave {w}! (+1 life)", "bad", "alarm")
        else:
            rows = min(5, 2 + w // 2) + (1 if n >= 4 else -1 if n == 1 and w > 2 else 0)
            for r in range(rows):
                for c in range(GRID_COLS):
                    tough = w >= 3 and r == 0
                    kind = "tough" if tough else "diver" if (w >= 4 and r == rows - 1 and c % 3 == 1) else "grunt"
                    self.aliens.append(Alien((c - (GRID_COLS - 1) / 2) * GRID_STEP_X, r * GRID_STEP_Y,
                                             2 if tough else 1, kind, r * GRID_COLS + c))
            self.room.add_log(f"🛸 Wave {w} of {self.s['waves']}: {len(self.aliens)} aliens!", "power")
        self.total = len(self.aliens)
        self.clean = True
        self.fx, self.fy, self.fdir = W / 2, 0.16, 1
        self.fspeed = (0.09 + (0.006 if self.arcade else 0.012) * w) * (0.8 if n == 1 else 1.0)
        self.stage = "intro"
        self.stage_until = now + INTRO
        self.alien_fire = now + INTRO + 0.8
        self.dive_at = now + INTRO + 4.0
        for s in self.ships:
            if s.alive:
                s.invuln = max(s.invuln, 1.0)

    def slot(self, a):
        """An alien's place in the formation."""
        if a.ring:
            r, angle = a.ring
            return self.fx + r * math.cos(angle + self.spin), self.fy + a.gy + r * math.sin(angle + self.spin)
        return self.fx + a.gx, self.fy + a.gy

    def apos(self, a):
        if a.dive:
            return a.dive[0], a.dive[1]
        x, y = self.slot(a)
        if a.fly > 0:  # in from the side, down through the middle of the sky and up into place
            k = 1 - min(1.0, a.fly / FLY)
            k = k * k * (3 - 2 * k)
            x0, x1 = W / 2 + a.side * 0.72, W / 2 - a.side * 0.12
            x = (1 - k) ** 2 * x0 + 2 * k * (1 - k) * x1 + k * k * x
            y = (1 - k) ** 2 * 0.42 + 2 * k * (1 - k) * 0.78 + k * k * y
        return x, y

    # -- Arcade: squads, new aliens, bosses

    def toughness(self):
        """How many hits a grunt takes: more for a bigger crew, and more after each boss (the crew's guns grow too)."""
        return min(3.0, 0.5 + 0.5 * self.crew()) + 0.7 * ((self.wave - 1) // 5)

    def crew(self):
        """How many pilots are still in the game (their ships may be down)."""
        return max(1, sum(1 for pid in self.seats if (p := self.room.players.get(pid)) and not p.eliminated))

    def arcade_wave(self, now):
        w, n = self.wave, self.crew()
        self.beams, self.pods = [], []
        self.beam_at = now + INTRO + 3.0
        self.spin = 0.0
        self.squads_left = 0
        for s in self.ships:
            if s.level("shield"):
                s.shield = True
        if w % 5 == 0:
            self.make_boss(n, w)
            return
        self.next_uid = 0
        self.squads_left = 2 if n == 1 and w < 5 else 3
        self.news = NEW_KIND.get(w)
        self.fx, self.fy = W / 2, 0.16
        self.squad()
        self.room.add_log(f"🛸 Wave {w} of {self.s['waves']}: {FORMATIONS[self.formation]}!", "power")

    def squad(self):
        """The next squad flies in. Anyone left from the last one keeps their place in the sky."""
        w, n = self.wave, self.crew()
        for a in self.aliens:
            if not a.dive:
                x, y = self.slot(a)
                a.gx, a.gy, a.ring = x - W / 2, y - 0.16, None
        self.fx, self.fy = W / 2, 0.16
        self.squads_left -= 1
        self.formation = self.rng.choice([f for f in FORMATIONS if f != self.formation])
        size = min(26, 10 + 2 * min(w, 4) + 2 * min(n, 4)) if n > 1 else min(18, 10 + 2 * min(w, 4))
        spots = formation(self.formation, size)
        kinds = ["grunt"] * size
        front = sorted(range(size), key=lambda k: (-spots[k][1], abs(spots[k][0])))   # lowest and most central first
        if spots[0][2]:
            front = [k for k in range(size)]   # a turning ring has no front
        back = front[::-1]
        def put(kind, order, count):
            for k in order:
                if count <= 0:
                    return
                if kinds[k] == "grunt":
                    kinds[k] = kind
                    count -= 1
        if w >= 2:
            put("warden", front, 2 if w >= 6 else 1)
        if w >= 4:
            put("sniper", back, 2 if w >= 8 else 1)
        if w >= 3:
            put("splitter", front[2::3], 3 if w < 8 else 4)
            put("tough", back, 3 + w // 4)
        if w >= 4:
            put("diver", front[1::3], 2 + (w >= 8))
        for k, (gx, gy, ring) in enumerate(spots):
            a = self.make(kinds[k], gx, gy)
            a.ring = ring
            a.side = -1 if (gx if ring is None else k % 2 - 0.5) < 0 else 1
            a.fly = FLY + 0.045 * (k // 2)
            self.aliens.append(a)
        self.total = len(self.aliens)
        self.squad_size = size

    def make(self, kind, gx, gy):
        # half a hit left over goes to every other alien
        hp = 1 if kind == "mini" else int(HP[kind] * self.toughness() + 0.5 * (self.next_uid % 2))
        a = Alien(gx, gy, hp, kind, self.next_uid)
        a.max = hp
        self.next_uid += 1
        return a

    def make_boss(self, n, w):
        kind = ("mothership", "hive", "twins")[(w // 5 - 1) % 3]
        hp = round((42 + 38 * n) * {"mothership": 1.0, "hive": 1.05, "twins": 1.25}[kind] * (1 + 0.04 * (w - 5)))
        self.boss = {"kind": kind, "x": W / 2, "y": 0.28, "hp": hp, "max": hp, "dir": 1, "fire": 0.0, "phase": 0.0}
        if kind == "hive":
            self.boss.update(open=0.0, shut=HIVE_SHUT)
        if kind == "twins":
            half = hp // 2
            self.boss.update(hp=half * 2, max=half * 2,
                             parts=[{"x": x, "y": 0.34, "hp": half, "max": half, "down": 0.0} for x in (0.26, 0.74)])
        gift = 1 + (n - 1) // 2
        self.lives += gift
        self.moment(f"👾 {BOSS_NAMES[kind].upper()} — wave {w}! (+{gift} {'life' if gift == 1 else 'lives'})", "bad", "alarm")

    def boss_parts(self):
        """What can be hit of the boss: the Twins are two, the others one."""
        if not self.boss:
            return []
        return [part for part in self.boss["parts"] if part["hp"] > 0] if self.boss.get("parts") else [self.boss]

    def hit_boss(self, part, dmg, seat, now):
        """Damage to the boss. True if that finished it."""
        b = self.boss
        if b.get("kind") == "hive" and b["open"] <= 0:
            dmg *= 0.4   # its shell is shut
        part["hp"] -= dmg
        if part is not b:
            if part["hp"] <= 0:
                part["hp"], part["down"] = 0, TWIN_WINDOW
                if any(q["hp"] > 0 for q in b["parts"]):
                    self.moment(f"👾 One twin is down! {TWIN_WINDOW:.0f} seconds to get the other", "gold", "pop")
            b["hp"] = sum(q["hp"] for q in b["parts"])
        if b["hp"] <= 0:
            self.kill_boss(seat, now)
            return True
        return False

    def arcade_step(self, dt, now):
        """Everything Arcade adds to a moment of the fight. True if it ended the game."""
        self.spin += SPIN * dt
        for a in self.aliens:
            a.fly = max(0.0, a.fly - dt)
        wardens = [self.apos(a) for a in self.aliens if a.kind == "warden" and not a.fly]
        for a in self.aliens:
            a.warded = False
            if wardens and a.kind != "warden" and not a.dive:
                x, y = self.apos(a)
                a.warded = any(math.hypot(x - wx, y - wy) < WARD_R for wx, wy in wardens)
        if self.stage != "fight":
            return False
        if self.squads_left > 0 and len(self.aliens) <= max(2, self.squad_size // 4):
            self.squad()
        # snipers
        snipers = {a.uid: a for a in self.aliens if a.kind == "sniper"}
        for beam in list(self.beams):
            if beam[3] == 0 and beam[0] not in snipers:
                self.beams.remove(beam)   # shot in time
                continue
            beam[2] -= dt
            if beam[0] in snipers:
                beam[4], beam[5] = self.apos(snipers[beam[0]])
            if beam[2] <= 0:
                if beam[3]:
                    self.beams.remove(beam)
                    continue
                beam[2], beam[3] = BEAM, 1
            if beam[3]:
                for i, s in enumerate(self.ships):
                    if s.alive and s.invuln <= 0 and abs(s.x - beam[1]) < BEAM_R + SHIP_R * 0.5 and self.ship_hit(i, now):
                        return True
        ready = [a for a in snipers.values() if not a.fly and all(beam[0] != a.uid for beam in self.beams)]
        targets = [s for s in self.ships if s.alive]
        if now >= self.beam_at and ready and targets:
            a = self.rng.choice(ready)
            self.beam_at = now + max(2.2, 4.6 - 0.15 * self.wave)
            x, y = self.apos(a)
            self.beams.append([a.uid, self.rng.choice(targets).x, AIM, 0, x, y])
        return self.pod_step(dt, now)

    def pod_step(self, dt, now):
        for pod in list(self.pods):
            pod[3] += POD_G * dt
            pod[0] += pod[2] * dt
            pod[1] += pod[3] * dt
            if not 0.06 < pod[0] < W - 0.06:
                pod[2] = -pod[2]
                pod[0] = min(W - 0.06, max(0.06, pod[0]))
            if pod[3] > 0 and abs(pod[1] - SHIP_Y) < 0.06:
                near = [(abs(s.x - pod[0]), i) for i, s in enumerate(self.ships)
                        if s.alive and abs(s.x - pod[0]) < POD_REACH * (1.8 if s.level("magnet") else 1)]
                if near:
                    self.rescue(pod, min(near)[1], now)
                    continue
            if pod[1] > H + 0.02:
                self.pods.remove(pod)
                if self.lose_life(pod[4], now):
                    return True
                self.ships[pod[4]].respawn = now + 0.6
        return False

    def rescue(self, pod, by, now):
        self.pods.remove(pod)
        s = self.ships[pod[4]]
        s.respawn = now   # straight back in, beside the rescuer
        if by is not None:
            r = self.ships[by]
            r.rescues += 1
            r.score += POD_POINTS
            self.pickup_event(by, "pod", now)
            # (the screen shows it at the ship; a callout only for someone's first, or it would never stop)
            text = f"🧑‍🚀 {self.name_of(by)} catches {self.name_of(pod[4])}: life saved!"
            self.moment(text, "good", "tag") if r.rescues == 1 else self.room.add_log(text, "power")

    def pickup_event(self, i, kind, now):
        self.pickup_seq = getattr(self, "pickup_seq", 0) + 1
        self.pickup_events = (getattr(self, "pickup_events", []) + [[self.pickup_seq, i, kind, round(self.ships[i].x, 3), now]])[-16:]

    # -- Arcade: upgrades between waves

    def start_draft(self, now):
        self.stage = "draft"
        self.draft_until = now + DRAFT_SECS
        self.pbul.clear()
        self.ebul.clear()
        self.beams = []
        self.offers, self.picks = [], [None] * len(self.seats)
        for s in self.ships:
            pool = [k for k, u in UPGRADES.items() if s.level(k) < u[3]]
            self.offers.append(self.rng.sample(pool, min(3, len(pool))))

    def pick(self, i, k):
        """Seat i takes the k-th of its three."""
        key = self.offers[i][k]
        self.picks[i] = key
        s = self.ships[i]
        s.ups = (*s.ups, key)
        if key == "bay":
            s.bombs = min(3, s.bombs + 1)

    def draft_step(self, now):
        """Bots, empty seats and, at the end, everyone who hasn't picked. True when the next wave begins."""
        late = now >= self.draft_until
        for i, pid in enumerate(self.seats):
            p = self.room.players.get(pid)
            if self.picks[i] is None and self.offers[i] and (late or not p or p.eliminated or p.bot):
                self.pick(i, self.rng.randrange(len(self.offers[i])))
        if all(k is not None or not self.offers[i] for i, k in enumerate(self.picks)):
            self.next_wave(now)
            return True
        return False

    # -- input

    def on_input(self, p, a):
        i = self.seat(p)
        x = a.get("x")
        if i is None or p.eliminated:
            raise GameError("You're watching this game.")
        if not isinstance(x, (int, float)) or not math.isfinite(x):
            raise GameError("Bad position.")
        self.ships[i].tx = min(W - SHIP_R, max(SHIP_R, float(x)))

    def act(self, p, a):
        i = self.seat(p)
        if i is None or p.eliminated:
            raise GameError("You're watching this game.")
        if a.get("type") == "pick":
            k = a.get("k")
            if self.stage != "draft" or self.picks[i] is not None:
                return   # the pick had just closed: nothing to complain about
            if type(k) is not int or not 0 <= k < len(self.offers[i]):
                raise GameError("Pick one of your three upgrades.")
            self.pick(i, k)
            return
        if a.get("type") != "bomb":
            raise GameError("Drag to move; tap Bomb to use your bomb.")
        self.bomb(i, time.time())

    def bomb(self, i, now):
        s = self.ships[i]
        if not s.alive or s.bombs <= 0 or self.stage != "fight":
            return
        s.bombs -= 1
        self.ebul.clear()
        for a in list(self.aliens):
            self.hurt(a, math.ceil(2 * self.toughness()) if self.arcade else 2, i, True)
        self.beams = []
        for part in self.boss_parts():
            if self.hit_boss(part, max(8, part["max"] * 0.12), i, now):
                break
        self.room.add_log(f"💣 {self.name_of(i)} drops the smart bomb!", "power")
        self.moment(f"💣 {self.name_of(i)}: BOMB!", "gold", "boom")

    def name_of(self, i):
        p = self.room.players.get(self.seats[i])
        return p.name if p else "?"

    # -- the world

    def frame(self, now):
        if self.over:
            return False
        if self.last_frame is None:
            self.last_frame = now
            return False
        dt = min(0.05, max(0.0, now - self.last_frame))
        self.last_frame = now
        self.frames += 1
        changed = False
        for i, pid in enumerate(self.seats):
            p = self.room.players.get(pid)
            if p and p.bot:
                self.bot_think(i, p.bot, now)
        self.move_ships(dt, now)
        if self.stage == "draft":
            changed = self.draft_step(now)
        elif self.stage == "intro":
            if self.arcade:
                self.arcade_step(dt, now)
            if now >= self.stage_until:
                self.stage = "fight"
                changed = True
        else:
            changed = self.fight(dt, now)
        if self.frames % 3 == 0 and not self.over:
            self.broadcast(now)
        return changed

    def move_ships(self, dt, now):
        for s in self.ships:
            if not s.alive:
                continue
            d = s.tx - s.x
            step = min(abs(d), SHIP_SPEED * (1.25 if s.level("engine") else 1.0) * dt)
            s.x += math.copysign(step, d) if d else 0
            s.invuln = max(0.0, s.invuln - dt)
            s.rapid = max(0.0, s.rapid - dt)
            s.spread = max(0.0, s.spread - dt)
            if self.stage == "fight" and now >= s.fire_at:
                s.fire_at = now + (RAPID_EVERY if s.rapid else FIRE_EVERY) * 0.85 ** s.level("guns")
                s.shots_fired = getattr(s, "shots_fired", 0) + 1
                i = self.ships.index(s)
                dmg = 2 if s.shots_fired % 3 < s.level("heavy") else 1
                through = s.level("pierce")
                self.pbul.append([s.x, SHIP_Y - 0.04, i, 0.0, dmg, through, None])
                if s.spread or s.shots_fired % 3 < s.level("side"):
                    self.pbul.append([s.x - 0.02, SHIP_Y - 0.04, i, -0.22, 1, through, None])
                    self.pbul.append([s.x + 0.02, SHIP_Y - 0.04, i, 0.22, 1, through, None])

    def fight(self, dt, now):
        changed = False
        # ships that were hit come back after a pause
        for i, s in enumerate(self.ships):
            if not s.alive and s.respawn and now >= s.respawn and self.lives > 0:
                s.alive, s.respawn, s.invuln = True, 0.0, INVULN
                s.x = s.tx = W * (i + 1) / (len(self.ships) + 1)
        if self.arcade and self.arcade_step(dt, now):
            return True
        # my bullets
        paths = []
        for b in self.pbul:
            start = (b[0], b[1])
            b[1] -= BULLET_SPEED * dt
            b[0] += b[3] * dt
            paths.append((b, start))
        # formation
        if self.aliens:
            # (a pinwheel counts as its whole circle, so its turning doesn't bump the edge)
            xs = [x for a in self.aliens if not a.dive
                  for x in ((self.fx - a.ring[0], self.fx + a.ring[0]) if a.ring else (self.fx + a.gx,))]
            if xs and not any(a.fly > 0 for a in self.aliens):   # a squad starts to march once it has formed up
                speed = self.fspeed * (1 + 1.6 * (1 - len(self.aliens) / max(1, self.total)))
                self.fx += self.fdir * speed * dt
                left, right = min(xs), max(xs)
                if right + self.fdir * speed * dt > W - 0.06 if self.fdir > 0 else left + self.fdir * speed * dt < 0.06:
                    self.fdir = -self.fdir
                    # a wide squad reaches the edges more often: it comes down less each time
                    self.fy += DROP * min(1.4, max(0.35, (W - 0.12 - (right - left)) / 0.25)) * (0.85 if len(self.seats) == 1 else 1) if self.arcade else 0.034
            for a in list(self.aliens):
                if a.dive:
                    a.dive[1] += 0.5 * dt
                    a.dive[0] += a.dive[2] * dt
                    if a.dive[1] > H + 0.05:
                        if a.stray:
                            self.aliens.remove(a)
                            continue
                        a.dive = None  # it flew past: back to formation, up top
                        a.gy = -0.1
                        a.ring = None
            if now >= self.dive_at and self.wave >= 4:
                self.dive_at = now + max(2.0, 6.0 - 0.3 * self.wave)
                divers = [a for a in self.aliens if a.kind == "diver" and not a.dive and not a.fly]
                if divers:
                    a = self.rng.choice(divers)
                    x, y = self.apos(a)
                    tgt = [s for s in self.ships if s.alive]
                    tx = self.rng.choice(tgt).x if tgt else W / 2
                    a.dive = [x, y, (tx - x) * 0.45]
            if now >= self.alien_fire and not self.boss:
                self.alien_fire = now + max(0.35, 1.3 - 0.07 * self.wave) * self.rng.uniform(0.6, 1.2) / (
                    FIRE[min(self.crew(), 6)] * WARM_UP.get(self.wave, 1) if self.arcade else 1)
                front = {}
                for a in self.aliens:
                    if a.fly:
                        continue
                    x, y = self.apos(a)
                    k = round(x / 0.08)
                    if k not in front or y > front[k][1]:
                        front[k] = (x, y)
                if front:
                    x, y = self.rng.choice(list(front.values()))
                    self.ebul.append([x, y + 0.03, 0.0, ENEMY_BULLET])
            low = max((self.apos(a)[1] for a in self.aliens if not a.dive and not a.fly), default=0)
            if low >= BOTTOM_LINE:
                return self.lose("👽 The aliens broke through!")
        if self.boss:
            changed = (self.arcade_boss if self.boss.get("kind", "mothership") != "mothership" else self.boss_step)(dt, now) or changed
        # 🛸 the bonus saucer
        if getattr(self, "ufo", None):
            self.ufo[0] += self.ufo[1] * UFO_SPEED * dt
            if not -0.08 < self.ufo[0] < W + 0.08:
                self.ufo = None
                self.ufo_at = now + self.rng.uniform(*UFO_EVERY)
        elif self.aliens and not self.boss and now >= getattr(self, "ufo_at", 1e18):
            d = self.rng.choice((-1, 1))
            self.ufo = [-0.07 if d > 0 else W + 0.07, d]
        # enemy bullets and pickups
        for b in self.ebul:
            b[0] += b[2] * dt
            b[1] += b[3] * dt
        self.ebul = [b for b in self.ebul if b[1] < H + 0.05 and -0.1 < b[0] < W + 0.1]
        for u in self.pups:
            u[1] += 0.32 * dt
            pull = [s.x for s in self.ships if s.alive and s.level("magnet") and abs(s.x - u[0]) < 0.3] if u[1] > 0.9 else []
            if pull:
                x = min(pull, key=lambda x: abs(x - u[0]))
                u[0] += max(-0.25 * dt, min(0.25 * dt, x - u[0]))
        self.pups = [u for u in self.pups if u[1] < H + 0.05]
        # hits: my bullets on aliens / boss
        keep = []
        for b, (x0, y0) in paths:
            hits = []
            min_x, max_x = min(x0, b[0]), max(x0, b[0])
            min_y, max_y = min(y0, b[1]), max(y0, b[1])
            def candidate(kind, target, x, y, rx, ry):
                # Most shots are far from most targets. Reject those pairs before
                # the more expensive segment intersection, including spread shots.
                if max_x < x - rx or min_x > x + rx or max_y < y - ry or min_y > y + ry:
                    return
                t = shot_intersection(x0, y0, b[0], b[1], x, y, rx, ry)
                if t is not None:
                    hits.append((t, kind, target))
            if getattr(self, "ufo", None):
                candidate("ufo", None, self.ufo[0], UFO_Y, 0.06, 0.045)
            for part in self.boss_parts():
                candidate("boss", part, part["x"], part["y"], 0.14 if part is self.boss else 0.1, 0.07)
            for a in self.aliens:
                if len(b) > 6 and b[6] is not None and b[6] == a.uid:
                    continue   # it has gone through this one already
                x, y = self.apos(a)
                candidate("alien", a, x, y, *((0.028, 0.026) if a.kind == "mini" else (0.04, 0.036)))
            if not hits:
                if b[1] > -0.05 and -0.05 < b[0] < W + 0.05:
                    keep.append(b)
                continue
            _, kind, target = min(hits, key=lambda hit: hit[0])
            if kind == "ufo":
                self.ufo_down(b[2], now)
                changed = True
            elif kind == "boss":
                if self.hit_boss(target, b[4], b[2], now):
                    changed = True
            else:
                self.hurt(target, b[4], b[2])
                if len(b) > 6 and b[5] > 0 and not target.warded:
                    b[5], b[6] = b[5] - 1, target.uid
                    keep.append(b)
        self.pbul = keep
        # A drop within reach of overlapping ships belongs to the closest one,
        # rather than always favouring the first seat in the room.
        for u in list(self.pups):
            if abs(u[1] - SHIP_Y) >= 0.06:
                continue
            eligible = [(abs(u[0] - s.x), i) for i, s in enumerate(self.ships)
                        if s.alive and abs(u[0] - s.x) < (0.1 if s.level("magnet") else 0.06)]
            if eligible:
                _, i = min(eligible)
                self.pups.remove(u)
                self.take(i, u[2], now)
        # A shot can graze more than one ship, even if it hits another.
        for i, s in enumerate(self.ships):
            if not s.alive or s.invuln > 0:
                continue
            for b in self.ebul:
                grazed = b[4] if len(b) > 4 else 0  # bit per seat: each player can graze the same shot once
                if not grazed & (1 << i) and SHIP_R <= abs(b[0] - s.x) < GRAZE_R and abs(b[1] - SHIP_Y) < 0.04:
                    if len(b) == 4:
                        b.append(0)
                    b[4] |= 1 << i
                    s.score += GRAZE_PTS
                    s.grazes += 1
                    if s.grazes % GRAZE_CALL == 0:
                        self.moment(f"🌀 {self.name_of(i)}: close shave x{s.grazes}", "good", "pop")
        # Resolve each shot against the closest eligible ship. A ship can take
        # at most one hit in a frame, including a hit absorbed by a shield.
        hit_ships = set()
        for b in list(self.ebul):
            if abs(b[1] - SHIP_Y) >= 0.04:
                continue
            eligible = [(abs(b[0] - s.x), i) for i, s in enumerate(self.ships)
                        if s.alive and s.invuln <= 0 and i not in hit_ships and abs(b[0] - s.x) < SHIP_R]
            if eligible:
                _, i = min(eligible)
                self.ebul.remove(b)
                hit_ships.add(i)
                if self.ship_hit(i, now):
                    return True
                changed = True
        for a in list(self.aliens):
            if not a.dive or abs(a.dive[1] - SHIP_Y) >= 0.05:
                continue
            eligible = [(abs(a.dive[0] - s.x), i) for i, s in enumerate(self.ships)
                        if s.alive and s.invuln <= 0 and i not in hit_ships and abs(a.dive[0] - s.x) < 0.05]
            if eligible:
                _, i = min(eligible)
                self.hurt(a, 99, i, True)
                hit_ships.add(i)
                if self.ship_hit(i, now):
                    return True
                changed = True
        if not self.aliens and not self.boss and not self.squads_left and self.stage == "fight":
            return self.wave_clear(now)
        return changed

    def hurt(self, a, dmg, seat, through=False):
        """through: a bomb or a collision, which a warden's shield doesn't stop."""
        if a.warded and not through:
            return
        x, y = self.apos(a)
        a.hp -= dmg
        if a.hp > 0:
            return
        if a in self.aliens:
            self.aliens.remove(a)
        if a.kind == "splitter" and not through:
            for side in (-1, 1):
                mini = self.make("mini", x + side * 0.045 - self.fx, y - self.fy)
                self.aliens.append(mini)
        s = self.ships[seat]
        # 🔥 combo: kills in quick succession build a multiplier (x2 at 10, x3 at 20); a pause or a hit resets it
        now = self.last_frame or 0.0
        s.combo = s.combo + 1 if now - s.combo_at < 2.0 else 1
        s.combo_at = now
        s.score += POINTS[a.kind] * (1 + min(2, s.combo // 10))
        if s.combo in (10, 20):
            self.moment(f"🔥 {self.name_of(seat)}: x{1 + s.combo // 10} combo!", "gold", "pop")
        s.kills += 1
        self.dry += 1
        # (Arcade has several times the aliens, so each drops less often)
        if self.rng.random() < (0.05 if self.arcade else 0.12) or self.dry >= (26 if self.arcade else 18):
            self.dry = 0
            self.pups.append([x, y, self.rng.choice(["rapid", "spread", "shield", "shield", "life", "bomb"])])

    def ufo_down(self, seat, now):
        x = self.ufo[0]
        self.ufo = None
        self.ufo_at = now + self.rng.uniform(*UFO_EVERY)
        self.ships[seat].score += UFO_POINTS
        self.pups.append([max(0.06, min(W - 0.06, x)), UFO_Y + 0.03, self.rng.choice(["rapid", "spread", "shield", "bomb"])])
        self.moment(f"🛸 {self.name_of(seat)} downs the bonus saucer! +{UFO_POINTS}", "gold", "pop")

    def take(self, i, kind, now=None):
        s = self.ships[i]
        if kind == "rapid":
            s.rapid = POWER_SECS
        elif kind == "spread":
            s.spread = POWER_SECS
        elif kind == "shield":
            s.shield = True
        elif kind == "bomb":
            s.bombs = min(3, s.bombs + 1)
            self.room.add_log(f"💣 {self.name_of(i)} picks up a spare smart bomb.", "power")
        elif kind == "life":
            self.lives += 1
            self.room.add_log(f"❤️ {self.name_of(i)} grabs an extra life: {self.lives} left.", "power")
        s.score += 5
        self.pickup_event(i, kind, time.time() if now is None else now)

    def ship_hit(self, i, now):
        """A ship is hit. Returns True if that ended the game."""
        s = self.ships[i]
        if s.shield:
            s.shield = False
            s.invuln = 1.0
            return False
        s.alive = False
        s.combo = 0
        s.rapid = s.spread = 0.0
        if self.arcade and s.ejected != self.wave and any(q.alive for q in self.ships):
            s.ejected = self.wave
            # the pilot ejects: the life is only lost if nobody catches the pod
            s.respawn = 0.0
            self.pods.append([s.x, SHIP_Y - 0.05, (0.5 - s.x) * 0.15 + self.rng.uniform(-0.12, 0.12), -POD_UP, i])
            return False
        if self.lose_life(i, now):
            return True
        s.respawn = now + RESPAWN
        return False

    def lose_life(self, i, now):
        """Seat i's ship is lost for good. Returns True if that ended the game."""
        self.clean = False
        self.ships[i].deaths += 1
        self.lives -= 1
        self.lives_lost = getattr(self, "lives_lost", 0) + 1
        self.room.add_log(f"💥 {self.name_of(i)}'s ship is hit! {max(0, self.lives)} {'life' if self.lives == 1 else 'lives'} left.", "power")
        if self.lives <= 0:
            return self.lose("💥 The team ran out of lives.")
        return False

    def kill_boss(self, seat, now):
        self.boss = None
        self.boss_kills = getattr(self, "boss_kills", 0) + 1
        self.ebul.clear()
        s = self.ships[seat]
        s.score += 200
        s.bombs = min(3, s.bombs + 1)
        p = self.room.players.get(self.seats[seat])
        if p:
            self.award(p, "boss")
        self.moment(f"👾 BOSS DOWN — {self.name_of(seat)} lands the shot!", "gold", "fanfare")
        for k in range(3):
            self.pups.append([self.rng.uniform(0.2, 0.8), 0.3 + 0.05 * k, self.rng.choice(["rapid", "spread", "life", "shield"])])

    def boss_step(self, dt, now):
        b = self.boss
        b["phase"] += dt
        if b["hp"] <= b["max"] / 2 and not b.get("rage"):
            b["rage"] = True  # 😡 the second half of the fight: faster, and everyone is told
            self.moment("😡 The boss is enraged!", "bad", "alarm")
        b["x"] += b["dir"] * (0.25 + 0.15 * (1 - b["hp"] / b["max"])) * (1.25 if b.get("rage") else 1.0) * dt
        if b["x"] > W - 0.16 or b["x"] < 0.16:
            b["dir"] = -b["dir"]
        b["y"] = 0.28 + 0.03 * math.sin(b["phase"] * 1.3)
        if now >= self.alien_fire:
            frac = b["hp"] / b["max"]
            self.alien_fire = now + (2.0 if frac > 0.5 else 1.3)
            n = 3 if frac > 0.5 else 4
            tgt = [s for s in self.ships if s.alive]
            aim = self.rng.choice(tgt).x if tgt else W / 2
            for k in range(n):
                spread = (k - (n - 1) / 2) * 0.16
                vx = (aim - b["x"]) * 0.12 + spread
                self.ebul.append([b["x"], b["y"] + 0.07, vx, ENEMY_BULLET * 0.58])
        return False

    def arcade_boss(self, dt, now):
        """The Hive and the Twins (the Mothership is boss_step)."""
        b = self.boss
        b["phase"] += dt
        if b["hp"] <= b["max"] / 2 and not b.get("rage"):
            b["rage"] = True
            self.moment(f"😡 {BOSS_NAMES[b['kind']]} {'is' if b['kind'] == 'hive' else 'are'} enraged!", "bad", "alarm")
        rage = bool(b.get("rage"))
        targets = [s for s in self.ships if s.alive]
        aim = self.rng.choice(targets).x if targets else W / 2
        if b["kind"] == "hive":
            b["x"] = W / 2 + 0.26 * math.sin(b["phase"] * 0.6)
            b["y"] = 0.27 + 0.02 * math.sin(b["phase"] * 1.7)
            if b["open"] > 0:
                b["open"] = max(0.0, b["open"] - dt)
                if not b["open"]:
                    b["shut"] = HIVE_SHUT * (0.75 if rage else 1.0)
            else:
                b["shut"] -= dt
                if b["shut"] <= 0:   # it opens: divers pour out, and it can be hurt properly
                    b["open"] = HIVE_OPEN
                    count = 2 + self.crew() // 2 + rage
                    for k in range(count):
                        a = self.make("diver", 0, 0)
                        x = b["x"] + (k - (count - 1) / 2) * 0.09
                        a.dive, a.stray = [x, b["y"] + 0.05 - 0.05 * (k % 2), (aim - x) * 0.45 + self.rng.uniform(-0.1, 0.1)], True
                        self.aliens.append(a)
                    for k in range(4 + rage):
                        self.ebul.append([b["x"], b["y"] + 0.07, (k - (3 + rage) / 2) * 0.17, ENEMY_BULLET * 0.6])
            return False
        for k, part in enumerate(b["parts"]):
            side = 1 if k else -1
            part["x"] = W / 2 + side * (0.24 + 0.1 * math.sin(b["phase"] * 0.9))
            part["y"] = 0.34 + side * 0.05 * math.sin(b["phase"] * 1.4)
            if part["hp"] <= 0:
                part["down"] -= dt
                if part["down"] <= 0:
                    part["hp"], part["down"] = round(part["max"] * 0.35), 0.0
                    b["hp"] = sum(q["hp"] for q in b["parts"])
                    self.moment("👾 The fallen twin is back up!", "bad", "alarm")
        b["x"], b["y"] = W / 2, 0.34
        up = self.boss_parts()
        if now >= self.alien_fire and up:
            b["turn"] = b.get("turn", 0) + 1
            part = up[b["turn"] % len(up)]
            self.alien_fire = now + (0.95 if rage else 1.25)
            for k in range(3):
                self.ebul.append([part["x"], part["y"] + 0.06, (aim - part["x"]) * 0.3 + (k - 1) * 0.13, ENEMY_BULLET * 0.6])
        return False

    def wave_clear(self, now):
        w = self.wave
        for pod in list(self.pods):   # nothing left to fall to: every pilot comes home
            self.rescue(pod, None, now)
        for i, s in enumerate(self.ships):
            p = self.room.players.get(self.seats[i])
            if p and not p.eliminated:
                s.score += 25 * w + (50 if self.clean else 0)
        if self.clean:
            self.moment("✨ Flawless wave! +50 each", "gold", "pop")
            self.flawless = getattr(self, "flawless", 0) + 1   # #2379 for the run summary
        if w >= self.s["waves"]:
            return self.win()
        self.moment(f"✅ Wave {w} cleared!", "good", "fanfare")
        if self.arcade:
            for s in self.ships:
                if s.level("bay"):
                    s.bombs = min(3, s.bombs + 1)
            self.start_draft(now)
            return True
        self.next_wave(now)
        kind = self.rng.choice(("rapid", "spread"))
        for i, s in enumerate(self.ships):
            p = self.room.players.get(self.seats[i])
            if p and not p.eliminated:
                setattr(s, kind, max(getattr(s, kind), SUPPLY_SECS))
        self.room.add_log(f"🎁 Supply drop: {'rapid fire' if kind == 'rapid' else 'spread shot'} for everyone.", "power")
        return True

    def win(self):
        self.over = self.won = True
        eligible = [i for i, pid in enumerate(self.seats)
                    if (p := self.room.players.get(pid)) and not p.eliminated]
        if not eligible:
            self.room.finish(None, "🏆 The sky is saved!")
            return True
        best = max(eligible, key=lambda k: self.ships[k].score)
        p = self.room.players.get(self.seats[best])
        if all(s.deaths == 0 for s in self.ships):
            for pid in self.seats:
                q = self.room.players.get(pid)
                if q and q.human() and not q.eliminated:
                    self.award(q, "untouched")
        self.room.finish(p, f"🏆 The sky is saved! MVP {self.name_of(best)} with {self.ships[best].score}.",
                         team_winner_ids=[self.seats[i] for i in eligible])
        return True

    def lose(self, why):
        self.over = True
        self.room.finish(None, f"{why} Reached wave {self.wave} of {self.s['waves']}.")
        return True

    # -- bots: line up under a target, dodge shots, grab pickups

    def bot_think(self, i, level, now):
        s = self.ships[i]
        react, dodge, bombs = BOT[level]
        if not s.alive or now < s.bot_at:
            return
        s.bot_at = now + react
        if self.stage != "fight":
            s.tx = s.bot_x = W * (i + 1) / (len(self.ships) + 1)
            return
        def lands(b):  # where a shot will cross the ships' line, and how soon
            t = (SHIP_Y - b[1]) / b[3]
            return b[0] + b[2] * t, t
        coming = [lands(b) for b in self.ebul if b[1] < SHIP_Y]
        if self.arcade:
            # a sniper's lane, and a diver on its way down
            coming += [(beam[1], 0.0 if beam[3] else beam[2]) for beam in self.beams]
            coming += [(a.dive[0] + a.dive[2] * t, t) for a in self.aliens if a.dive and (t := (SHIP_Y - a.dive[1]) / 0.5) > 0]
        threats = [c for c in coming if c[1] < 1.3 and abs(c[0] - s.x) < dodge]
        goal = None
        near = [u for u in self.pups if abs(u[0] - s.x) < 0.3 and u[1] > 0.9]
        # a pod is worth more than a power-up: the nearest pilot goes for it
        pods = [pod for pod in self.pods if pod[3] > 0 and
                min((q for q in self.ships if q.alive), key=lambda q: abs(q.x - pod[0])) is s]
        if pods and not threats:
            goal = max(pods, key=lambda pod: pod[1])[0]
        elif near and not threats:
            goal = min(near, key=lambda u: abs(u[0] - s.x))[0]
        elif self.boss and self.boss.get("parts"):
            up = self.boss_parts()
            goal = up[i % len(up)]["x"] + (i // 2) * 0.05
        elif self.boss:
            goal = self.boss["x"] + (i - (len(self.ships) - 1) / 2) * 0.2 + 0.1
        elif self.aliens:
            # (not at what a warden is shielding, unless there is nothing else)
            xs = [self.apos(a)[0] for a in self.aliens if not a.warded] or [self.apos(a)[0] for a in self.aliens]
            # spread the team out: each bot favours the targets nearest its own lane
            lane = W * (i + 1) / (len(self.ships) + 1)
            goal = min(xs, key=lambda x: abs(x - lane) + 0.25 * abs(x - s.x))
            if level != "easy":
                goal += self.fdir * self.fspeed * 0.7
        if threats:
            # Score each destination against where the ship can actually be when each shot arrives.
            # A distant safe-looking destination may require crossing the path of an earlier shot.
            incoming = [c for c in coming if c[1] < 1.6]
            want = goal if goal is not None else s.x
            best = None
            for k in range(21):
                x = SHIP_R + (W - 2 * SHIP_R) * k / 20
                direction = 1 if x > s.x else -1
                danger = sum(1 for lx, t in incoming
                             if abs(lx - (s.x + direction * min(abs(x - s.x), SHIP_SPEED * t))) < dodge + 0.02)
                cost = danger * 10 + abs(x - want) + 0.6 * abs(x - s.x)
                if best is None or cost < best[0]:
                    best = (cost, x)
            goal = best[1]
        if goal is not None:
            goal += self.rng.gauss(0, 0.012 if level == "hard" else 0.03)
            s.tx = min(W - SHIP_R, max(SHIP_R, goal))
        if bombs and s.bombs and (len(self.ebul) > 9 or (self.boss and self.boss["hp"] < self.boss["max"] * 0.2)):
            self.bomb(i, now)

    # -- the rest of the game contract

    def bot_ready(self):
        return False  # bots play inside frame()

    def on_leave(self, p):
        i = self.seat(p)
        p.eliminated = True
        if i is not None:
            self.ships[i].alive = False
            self.ships[i].respawn = 0.0
            self.pods = [pod for pod in self.pods if pod[4] != i]   # nobody pays a life for a pilot who has left
        if not any((q := self.room.players.get(pid)) and q.human() and not q.eliminated for pid in self.seats):
            self.over = True
            self.room.finish(None, "Everyone left.")

    def meta(self, p):
        i = self.seat(p)
        return "" if i is None else f"{self.ships[i].score} pts"

    def final_scores(self):
        return {pid: self.ships[i].score for i, pid in enumerate(self.seats)}

    def ship_data(self):
        return [[round(s.x, 3), int(s.alive), round(s.invuln, 1), int(s.shield), int(s.rapid > 0), int(s.spread > 0), s.score, s.bombs, s.combo if self.last_frame and self.last_frame - s.combo_at < 2.0 else 0, round(s.rapid, 1), round(s.spread, 1), getattr(s, "shots_fired", 0), 1.25 if s.level("engine") else 1]
                for s in self.ships]

    def snapshot(self, now=None):
        r = lambda v: round(v, 3)
        t = time.time() if now is None else now
        return {
            "sh": self.ship_data(),
            "al": [[r(self.apos(a)[0]), r(self.apos(a)[1]), a.hp, KINDS.index(a.kind), getattr(a, "uid", None),
                    # 1 shielded by a warden, 2 worn down, 4 out of formation (diving, or still flying in)
                    int(a.warded) + 2 * (a.hp <= (a.max or HP[a.kind]) / 2) + 4 * bool(a.dive or a.fly)] for a in self.aliens],
            "pb": [[r(b[0]), r(b[1]), b[2], r(b[3])] for b in self.pbul],
            "eb": [[r(b[0]), r(b[1]), r(b[2]), r(b[3])] for b in self.ebul],
            "pu": [[r(u[0]), r(u[1]), u[2]] for u in self.pups],
            "ev": [event[:4] for event in getattr(self, "pickup_events", []) if t - event[4] <= 2.0],
            "uf": r(self.ufo[0]) if getattr(self, "ufo", None) else None,
            # the 6th number: seconds to the boss's next spread, so screens can show it winding up (#674)
            "bo": [r(self.boss["x"]), r(self.boss["y"]), round(self.boss["hp"]), self.boss["max"], int(bool(self.boss.get("rage"))),
                   round(self.boss_warning(t), 2), self.boss.get("kind", "mothership"),
                   [[r(q["x"]), r(q["y"]), round(q["hp"]), q["max"], round(q["down"], 1)] for q in self.boss.get("parts", [])],
                   round(self.boss.get("open", 0.0), 1), self.gunner()] if self.boss else None,
            "la": [[r(b[4]), r(b[5]), r(b[1]), b[3], round(b[2], 2)] for b in self.beams],
            "po": [[r(q[0]), r(q[1]), q[4], r(q[2]), r(q[3])] for q in self.pods],
            "dr": [round(max(0.0, self.draft_until - t), 1), self.offers, self.picks] if self.stage == "draft" else None,
            "lv": self.lives, "wv": self.wave, "st": self.stage, "intro": round(max(0.0, self.stage_until - t), 1) if self.stage == "intro" else 0,
        }

    def gunner(self):
        """Which twin fires next (its place in the pair)."""
        up = self.boss_parts()
        return self.boss["parts"].index(up[(self.boss.get("turn", 0) + 1) % len(up)]) if self.boss.get("parts") and up else 0

    def boss_warning(self, t):
        """Seconds until the boss's next attack; a big number when nothing is coming."""
        if self.boss.get("kind") == "hive":
            return 9.0 if self.boss["open"] > 0 else self.boss["shut"]
        return max(0.0, self.alien_fire - t)

    def broadcast(self, now):
        self.room.push_fast(self.snapshot(now))

    def view(self, p):
        out = {"W": W, "H": H, "shipY": SHIP_Y, "bottomY": BOTTOM_LINE, "seats": self.seats, "me": self.seat(p), "waves": self.s["waves"],
               "style": "arcade" if self.arcade else "classic", "ups": [list(s.ups) for s in self.ships],
               "formation": FORMATIONS.get(self.formation) if self.arcade and self.wave % 5 else None, "news": self.news,
               **self.snapshot()}
        if self.arcade:
            out["upgrades"] = {k: list(u[:3]) for k, u in UPGRADES.items()}
        if self.room.phase != "playing":   # #2379 the run, explained
            out["summary"] = {"won": self.won, "wave": self.wave, "waves": self.s["waves"], "livesLost": getattr(self, "lives_lost", 0),
                              "bosses": getattr(self, "boss_kills", 0), "flawless": getattr(self, "flawless", 0),
                              "ships": [{"pid": pid, "score": sh.score, "kills": sh.kills, "deaths": sh.deaths, "grazes": sh.grazes, "rescues": sh.rescues, "ups": list(sh.ups)}
                                        for pid, sh in zip(self.seats, self.ships)]}
        return {"starguard": out}
